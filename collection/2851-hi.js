window.pixelBatch("2851-hi",[
function(){
const canbadge_hi = (() => {
  // 缶バッジ　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const skyR = makeRamp(["#09326b", "#0e5ca8", "#1d90db", "#3bc1fa", "#7de0ff", "#ccf5ff", "#ffffff"], 18);
  const starR = makeRamp(["#6e3208", "#b3620d", "#e8a117", "#ffd230", "#ffea70", "#fff8bd", "#ffffff"], 16);
  const metalR = makeRamp(["#222c45", "#44587d", "#7289b0", "#a7bdd9", "#dbe7f5", "#ffffff"], 14);
  const outD = hex("#121a33"), outM = hex("#1d335e"), outL = hex("#365d8f"), white = hex("#ffffff"), starInk = hex("#5c2e0e");
  const cyanGl = hex("#c8f5ff"), starGl = hex("#fff9cc");

  function starSignedDist(px, py, rOut, rIn) {
    const a = Math.atan2(py, px) + Math.PI * 0.5;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg * 0.5) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg * 0.5) * rIn, p2y = Math.sin(seg * 0.5) * rIn;
    const r = Math.hypot(px, py);
    const vx = Math.cos(t) * r, vy = Math.sin(t) * r;
    const ex = p2x - p1x, ey = p2y - p1y;
    const elen = Math.hypot(ex, ey) || 1;
    return ((vx - p1x) * ey - (vy - p1y) * ex) / elen;
  }

  // Pre-bake base dome & rim sprite (rx=57, ry=55 -> ~124px wide x 124px tall)
  const rx0 = 56, ry0 = 55;
  const cx0 = 79, cy0 = 80;
  const baseBuf = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const baseIsStar = new Uint8Array(S * S);

  // Back metallic crimped rim (shifted bottom-right for physical pin depth)
  for (let y = 16; y <= 146; y++) {
    for (let x = 16; x <= 146; x++) {
      const nx = (x - (cx0 + 3.5)) / rx0;
      const ny = (y - (cy0 + 5.8)) / ry0;
      const d2 = nx * nx + ny * ny;
      if (d2 > 1.0) continue;
      const ang = Math.atan2(ny, nx);
      const crimp = Math.sin(ang * 38) * 0.06;
      const v = clamp(0.45 - nx * 0.25 - ny * 0.35 + crimp + (d2 > 0.90 ? -0.18 : 0.06), 0, 1);
      const i = y * S + x;
      baseBuf[i] = sample(metalR, v, x, y, 0.07);
      baseOcc[i] = 1;
    }
  }

  // Front enameled dome with smooth spherical lighting + embossed yellow star
  for (let y = 16; y <= 144; y++) {
    for (let x = 16; x <= 144; x++) {
      const dx = x - cx0, dy = y - cy0;
      const nx = dx / rx0, ny = dy / ry0;
      const d2 = nx * nx + ny * ny;
      if (d2 > 1.0) continue;
      const r = Math.sqrt(d2);
      const nz = Math.sqrt(Math.max(0, 1 - d2));
      const diff = clamp(-nx * 0.48 - ny * 0.56 + nz * 0.68, 0, 1);
      const spec = Math.pow(clamp(-nx * 0.36 - ny * 0.44 + nz * 0.82, 0, 1), 14);
      let v = 0.08 + diff * 0.70 + spec * 0.24;

      // Subtle glossy crimped bezel wrap groove around outer perimeter
      if (r > 0.875 && r <= 0.915) v -= 0.16;
      else if (r > 0.915 && r < 0.965) v += (nx + ny < 0 ? 0.16 : -0.18);
      else if (r >= 0.965) v = nx + ny < -0.15 ? 0.88 : 0.12;

      const i = y * S + x;
      baseOcc[i] = 2;

      // Embossed golden 5-point star centered on the curved enamel dome
      const sd = starSignedDist(dx, dy + 1, 35.5, 15.2);
      if (sd <= 2.0) {
        // Subtle cast drop shadow under lower-right edge of star
        const sdSh = starSignedDist(dx - 2.0, dy - 1.5, 35.5, 15.2);
        if (sd > 0.2) {
          if (sdSh < 0.8) baseBuf[i] = sample(skyR, v * 0.48, x, y, 0.06);
          else baseBuf[i] = lerpC(sample(skyR, v, x, y, 0.06), starInk, sd < 1.1 ? 0.65 : 0.0);
          continue;
        }
        // Rich faceted embossed golden star shading (angle crest bevels)
        const ang = Math.atan2(dy + 1, dx) + Math.PI * 0.5;
        const seg = TAU / 5;
        const localA = ((ang % seg) + seg) % seg;
        const ridge = localA < seg * 0.5 ? 1 : -1;
        let sv = 0.38 - dx * 0.008 - dy * 0.010 + ridge * 0.09 + nz * 0.16;
        if (sd > -2.6) sv += (dx + dy < 0 ? 0.22 : -0.26);
        else if (sd > -4.0 && dx + dy > 0) sv -= 0.12;
        baseBuf[i] = sample(starR, clamp(sv, 0.05, 0.98), x, y, 0.07);
        baseIsStar[i] = 1;
      } else {
        // Soft shadow ring around star cast onto enamel
        const sdSh = starSignedDist(dx - 2.2, dy - 2.0, 36.2, 15.8);
        if (sdSh < 0) v *= 0.68;
        baseBuf[i] = sample(skyR, clamp(v, 0, 1), x, y, 0.08);
      }
    }
  }

  // Crisp upper-left enamel dome specular spot
  for (let y = 30; y <= 62; y++) {
    for (let x = 30; x <= 68; x++) {
      const dx = (x - cx0) / rx0 + 0.43;
      const dy = (y - cy0) / ry0 + 0.47;
      const e = dx * 0.72 - dy * 0.68;
      const f = dx * 0.68 + dy * 0.72;
      const d = Math.hypot(e * 0.95, f * 1.9);
      const i = y * S + x;
      if (baseOcc[i] === 2 && !baseIsStar[i]) {
        if (d < 0.12) baseBuf[i] = white;
        else if (d < 0.165) baseBuf[i] = cyanGl;
      }
    }
  }

  // Selective colored outline around pre-baked badge
  const sprite = new Uint32Array(S * S);
  const starMask = new Uint8Array(S * S);
  const domeMask = new Uint8Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) {
        sprite[i] = baseBuf[i];
        if (baseOcc[i] === 2) domeMask[i] = 1;
        if (baseIsStar[i]) starMask[i] = 1;
      } else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        const upLeft = x < cx0 && y < cy0;
        sprite[i] = (y > cy0 + 28 || x > cx0 + 28) ? outD : upLeft ? outL : outM;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const bounce = Math.round(Math.sin(ph) * 5.2);
    const sx = 1 + Math.sin(ph * 2) * 0.025;
    const sy = 1 / sx;
    const glossPos = -86 + ((t + 16) % N) / N * 184;
    const spark = Math.pow(Math.max(0, Math.sin(ph + 0.55)), 3.2);

    data.fill(0);
    const minY = Math.max(2, cy0 - 66 + Math.min(0, -bounce));
    const maxY = Math.min(S - 3, cy0 + 68 + Math.max(0, -bounce));
    const minX = 12, maxX = S - 13;

    for (let y = minY; y <= maxY; y++) {
      const srcYf = (y - (cy0 - bounce)) / sy + cy0;
      const srcYi = Math.round(srcYf);
      if (srcYi < 0 || srcYi >= S) continue;
      const row = y * S, sRow = srcYi * S;
      for (let x = minX; x <= maxX; x++) {
        const srcXi = Math.round((x - cx0) / sx + cx0);
        if (srcXi < 0 || srcXi >= S) continue;
        const si = sRow + srcXi;
        let col = sprite[si];
        if (!col) continue;

        if (domeMask[si]) {
          const dx = srcXi - cx0, dy = srcYi - cy0;
          const nx = dx / rx0, ny = dy / ry0;
          const rr = nx * nx + ny * ny;
          if (rr < 0.85) {
            const diag = dx * 0.76 + dy * 0.65 + (nx * nx - ny * ny) * 6.5;
            const band = diag - glossPos;
            const isSt = starMask[si];
            if (Math.abs(band) < 4.5) {
              col = white;
            } else if (Math.abs(band) < 7.8) {
              col = isSt ? starGl : cyanGl;
            } else if (Math.abs(band - 14.5) < 2.6) {
              col = isSt ? starGl : white;
            } else if (Math.abs(band - 17.8) < 1.2) {
              col = isSt ? starGl : cyanGl;
            }
          }
        }
        data[row + x] = col;
      }
    }

    // Crisp twinkling sparkle glint on upper-right rim
    if (spark > 0.25) {
      const gx = 123, gy = 36 - bounce;
      const arm = spark > 0.68 ? 9 : 5;
      const px = (x, y, c) => {
        if (x > 2 && x < S - 2 && y > 2 && y < S - 2) data[y * S + x] = c;
      };
      px(gx, gy, white);
      for (let k = 1; k <= arm; k++) {
        const c = k <= 3 ? white : cyanGl;
        px(gx - k, gy, c); px(gx + k, gy, c);
        px(gx, gy - k, c); px(gx, gy + k, c);
      }
      if (spark > 0.6) {
        for (let k = 1; k <= 3; k++) {
          px(gx - k, gy - k, cyanGl); px(gx + k, gy - k, cyanGl);
          px(gx - k, gy + k, cyanGl); px(gx + k, gy + k, cyanGl);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return canbadge_hi;
},
function(){
const acrylicstand_hi = (() => {
  // アクリルスタンド　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const acrR = makeRamp(["#496f9e", "#6d98c9", "#9ec8ed", "#cce8fa", "#eaf6ff", "#ffffff"], 14);
  const starR = makeRamp(["#7a3c0c", "#c97914", "#f2b71f", "#ffde42", "#fff39c", "#ffffff"], 14);
  const noteR = makeRamp(["#0c2e75", "#1453ba", "#2782eb", "#66bcff", "#b8e6ff"], 14);
  const outD = hex("#18203b"), outM = hex("#2f426b"), slotD = hex("#1c243d"), slotM = hex("#4c6a96"), white = hex("#ffffff");
  const starGl = hex("#fff9cc"), iceGl = hex("#e3f4ff");

  function starCheck(px, py, rOut, rIn) {
    const a = Math.atan2(py, px) + Math.PI * 0.5;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg * 0.5) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg * 0.5) * rIn, p2y = Math.sin(seg * 0.5) * rIn;
    const d = Math.hypot(px, py);
    return (Math.cos(t) * d - p1x) * (p2y - p1y) - (Math.sin(t) * d - p1y) * (p2x - p1x) < 0;
  }

  // Pre-bake standing die-cut acrylic plate + star + music note in local upright buffer (fast rotation per frame!)
  const plateCol = new Uint32Array(S * S);
  const plateKind = new Uint8Array(S * S); // 1=acrylic, 2=star, 3=note
  const motif = new Uint8Array(S * S);
  const pShape = new Uint8Array(S * S);

  const px0 = 80, py0 = 122; // base slot pivot

  for (let y = 14; y <= 126; y++) {
    for (let x = 20; x <= 140; x++) {
      // Mounting tab entering base slot
      if (Math.abs(x - px0) <= 22 && y >= 104 && y <= 124) {
        motif[y * S + x] = 1;
      }
      // Yellow 5-point star (upper-left)
      const sx = x - 61, sy = y - 60;
      if (starCheck(sx, sy, 31.5, 13.6)) {
        motif[y * S + x] = 2;
      }
      // Royal-blue eighth note (right side)
      const hx = (x - 93) * 0.88 + (y - 97) * 0.45;
      const hy = -(x - 93) * 0.45 + (y - 97) * 0.88;
      const inHead = (hx * hx) / (15.5 * 15.5) + (hy * hy) / (11.5 * 11.5) <= 1.0;
      const inStem = x >= 99 && x <= 108 && y >= 47 && y <= 98;
      const fy = y - 47;
      const inFlag = fy >= 0 && fy <= 37 && x >= 103 + Math.sin(fy * 0.088) * 10.5 && x <= 118 + Math.sin(fy * 0.083) * 12.0 - fy * 0.16;
      if (inHead || inStem || inFlag) {
        motif[y * S + x] = 3;
      }
    }
  }

  // Dilate motif with radius R=9 to create die-cut clear acrylic halo
  const R = 9;
  for (let y = 10; y <= 128; y++) {
    for (let x = 14; x <= 146; x++) {
      let minD = 999;
      for (let oy = -R; oy <= R; oy++) {
        const ny = y + oy;
        if (ny < 0 || ny >= S) continue;
        const maxOx = Math.floor(Math.sqrt(R * R - oy * oy));
        for (let ox = -maxOx; ox <= maxOx; ox++) {
          const nx = x + ox;
          if (nx >= 0 && nx < S && motif[ny * S + nx]) {
            const d = Math.hypot(ox, oy);
            if (d < minD) minD = d;
          }
        }
      }
      if (minD <= R) pShape[y * S + x] = Math.round(minD) + 1;
    }
  }

  // Shade pre-baked plate
  for (let y = 10; y <= 128; y++) {
    const r = y * S;
    for (let x = 14; x <= 146; x++) {
      const i = r + x;
      if (!pShape[i]) continue;
      const m = motif[i];
      if (m === 2) {
        const sx = x - 61, sy = y - 60;
        const v = clamp(0.60 - sx * 0.011 - sy * 0.012 + (pShape[i] === 1 && !motif[i + 1] ? -0.1 : 0), 0.10, 0.96);
        plateCol[i] = sample(starR, v, x, y, 0.06);
        plateKind[i] = 2;
      } else if (m === 3) {
        const hx = (x - 93) * 0.88 + (y - 97) * 0.45;
        const hy = -(x - 93) * 0.45 + (y - 97) * 0.88;
        let v = 0.48 - (x - 102) * 0.015 - (y - 72) * 0.008;
        if ((hx * hx) / (15.5 * 15.5) + (hy * hy) / (11.5 * 11.5) <= 1.0 && hx + hy < -6) v += 0.25;
        plateCol[i] = sample(noteR, clamp(v, 0.08, 0.95), x, y, 0.06);
        plateKind[i] = 3;
      } else {
        // Check ink border right around star & note inside clear acrylic
        const nearM = motif[i - 1] >= 2 || motif[i + 1] >= 2 || motif[i - S] >= 2 || motif[i + S] >= 2;
        if (nearM) {
          plateCol[i] = outD;
          plateKind[i] = 1;
          continue;
        }
        // Clear acrylic beveled rim lighting (bright left/top, deep icy-blue right/bottom thickness)
        const rightGap = !pShape[i + 1] || !pShape[i + 2] || !pShape[i + 3];
        const botGap = !pShape[i + S] || !pShape[i + S * 2] || !pShape[i + S * 3];
        const leftGap = !pShape[i - 1] || !pShape[i - 2];
        const topGap = !pShape[i - S] || !pShape[i - S * 2];
        let v = 0.72 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
        if (rightGap || botGap) v = 0.18 + (pShape[i + 1] ? 0.18 : 0);
        else if (leftGap || topGap) v = 0.96;
        else if (pShape[i] >= 7) v = 0.56 - (x > 95 ? 0.14 : 0);
        else if (y > 106) v = 0.54;
        plateCol[i] = sample(acrR, clamp(v, 0.06, 0.98), x, y, 0.06);
        plateKind[i] = 1;
      }
    }
  }

  // Pre-bake round transparent pedestal base (stationary)
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const frontLipCol = new Uint32Array(S * S);
  const frontLipOcc = new Uint8Array(S * S);
  const bcx = 80, bcy = 127, brx = 53, bry = 17.5;

  for (let y = 108; y <= 154; y++) {
    for (let x = 22; x <= 138; x++) {
      const i = y * S + x;
      const nx = (x - bcx) / brx;
      const nyB = (y - (bcy + 8.5)) / bry;
      if (nx * nx + nyB * nyB <= 1.0) {
        let v = 0.22 - nx * 0.18 - nyB * 0.20;
        if (Math.abs(nyB - 0.22) < 0.25 && Math.abs(nx) < 0.7) v += 0.20;
        if (nx < -0.42 && nyB < 0.4) v += 0.34;
        baseCol[i] = sample(acrR, clamp(v, 0.05, 0.95), x, y, 0.08);
        baseOcc[i] = 1;
      }
      const nyT = (y - bcy) / bry;
      const d2 = nx * nx + nyT * nyT;
      if (d2 <= 1.0) {
        let col = sample(acrR, clamp(0.70 - nx * 0.16 - nyT * 0.14, 0.35, 0.95), x, y, 0.07);
        if (d2 > 0.80) col = sample(acrR, nyT < 0 ? 0.96 : 0.42, x, y, 0.04);
        // Subtle reflected yellow/blue caustics from standing motifs onto pedestal surface
        if (nyT < 0.25 && nx < -0.08 && nx > -0.68 && d2 < 0.65) {
          col = lerpC(col, starGl, 0.45);
        } else if (nyT < 0.32 && nx > 0.08 && nx < 0.68 && d2 < 0.65) {
          col = lerpC(col, hex("#a8dcff"), 0.45);
        }
        if (Math.abs((x - bcx) + (y - bcy) * 2.5 - 12) < 4.5) col = white;
        baseCol[i] = col;
        baseOcc[i] = 1;
      }
    }
  }
  // Recessed base mounting slot + front lip overlay
  for (let y = 122; y <= 130; y++) {
    for (let x = 54; x <= 106; x++) {
      const i = y * S + x;
      if (y <= 125) {
        baseCol[i] = y === 124 ? slotD : slotM;
        baseOcc[i] = 1;
      }
      if (y >= 125 && y <= 129) {
        frontLipCol[i] = y === 125 ? slotD : y <= 127 ? sample(acrR, 0.68, x, y, 0.04) : white;
        frontLipOcc[i] = 1;
      }
    }
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph) * 0.075;
    const ca = Math.cos(sway), sa = Math.sin(sway);
    const sheen = -82 + ((t + 10) % N) / N * 176;

    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Rotate pre-baked acrylic standing plate cleanly around base slot pivot
    for (let y = 6; y <= 128; y++) {
      const dy = y - py0;
      const row = y * S;
      for (let x = 10; x <= 150; x++) {
        const dx = x - px0;
        const sx = Math.round(px0 + dx * ca + dy * sa);
        const sy = Math.round(py0 - dx * sa + dy * ca);
        if (sx < 0 || sx >= S || sy < 0 || sy >= S) continue;
        const si = sy * S + sx;
        const k = plateKind[si];
        if (!k) continue;
        let col = plateCol[si];
        // Diagonal glossy white sheen sweeping across plate
        const diag = dx * 0.72 + (y - 74) * 0.68 - sheen;
        if (Math.abs(diag) < 4.5) col = k === 2 ? starGl : white;
        else if (Math.abs(diag - 10.5) < 1.8 && k === 1) col = white;
        else if (Math.abs(diag) < 6.8 && k === 1) col = iceGl;
        const di = row + x;
        workCol[di] = col;
        workOcc[di] = 1;
      }
    }

    // Re-apply front clear lip of base slot so stand truly sits inside pedestal
    for (let y = 125; y <= 129; y++) {
      const row = y * S;
      for (let x = 54; x <= 106; x++) {
        const i = row + x;
        if (frontLipOcc[i]) {
          workCol[i] = frontLipCol[i];
          workOcc[i] = 1;
        }
      }
    }

    // Selective dark indigo/slate outline
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) {
          data[i] = workCol[i];
        } else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = (x > 96 || y > 118) ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return acrylicstand_hi;
},
function(){
const instantphotoframe_hi = (() => {
  // ミニ写真立て　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const acrR = makeRamp(["#496f9e", "#6d98c9", "#9cc7eb", "#cde8fa", "#e9f6ff", "#ffffff"], 14);
  const skyR = makeRamp(["#227bd4", "#3d9ee8", "#7ccdfa", "#c2ecff"], 14);
  const mtnR = makeRamp(["#10453c", "#1d6b5b", "#2f9978", "#65c795", "#a3e6be"], 12);
  const snowR = makeRamp(["#9ad4ed", "#cbeeff", "#f0fbff", "#ffffff"], 8);
  const cardR = makeRamp(["#b4c2d4", "#d6dfeb", "#edf2f8", "#ffffff"], 8);
  const metalR = makeRamp(["#465878", "#8098bd", "#c2d4eb", "#ffffff"], 8);
  const outD = hex("#181f38"), outM = hex("#324266"), sunGold = hex("#ffd447"), white = hex("#ffffff"), iceGl = hex("#e5f5ff");

  const baseBuf = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const glassMask = new Uint8Array(S * S); // 1=frame rim, 2=photo card area
  const edgeGlowMask = new Uint8Array(S * S);

  // Dimensions: tall mini instant frame ~106x130px centered (81% height!)
  const xL = 31, xR = 123, yT = 15, yB = 139;

  // 1. Rear support acrylic strut extending at bottom-right
  for (let y = 116; y <= 142; y++) {
    for (let x = xR - 1; x <= xR + 13; x++) {
      if (y >= 129 || (x - xR) <= (y - 115) * 0.9) {
        const i = y * S + x;
        baseBuf[i] = sample(acrR, y >= 137 ? 0.16 : x > xR + 8 ? 0.25 : 0.45, x, y, 0.08);
        baseOcc[i] = 1;
      }
    }
  }
  // 2. Right 3D thick acrylic slab
  for (let y = yT + 4; y <= yB + 4; y++) {
    for (let x = xR + 1; x <= xR + 10; x++) {
      const i = y * S + x;
      let v = x >= xR + 8 ? 0.18 : 0.42 + (y < yT + 38 ? 0.25 : 0);
      if (y >= yB) v *= 0.65;
      baseBuf[i] = sample(acrR, v, x, y, 0.08);
      baseOcc[i] = 1;
      if (x >= xR + 3 && x <= xR + 7 && y % 38 > 8 && y % 38 < 22) edgeGlowMask[i] = 1;
    }
  }
  // 3. Bottom thick acrylic slab edge
  for (let y = yB + 1; y <= yB + 5; y++) {
    for (let x = xL + 3; x <= xR + 10; x++) {
      const i = y * S + x;
      baseBuf[i] = sample(acrR, y >= yB + 4 ? 0.16 : 0.34, x, y, 0.06);
      baseOcc[i] = 1;
    }
  }

  // 4. Main transparent acrylic front panel with rounded corners
  const cx0 = xL + 10, cx1 = xR - 10, cy0 = yT + 10, cy1 = yB - 10;
  const px0 = cx0 + 7, px1 = cx1 - 7, py0 = cy0 + 7, py1 = cy1 - 28; // wide instant bottom white margin!
  const rivets = [[xL + 5, yT + 5], [xR - 5, yT + 5], [xL + 5, yB - 5], [xR - 5, yB - 5]];

  for (let y = yT; y <= yB; y++) {
    for (let x = xL; x <= xR; x++) {
      // Rounded corner clipping (r=3)
      const dxC = Math.max(0, xL + 3 - x, x - (xR - 3));
      const dyC = Math.max(0, yT + 3 - y, y - (yB - 3));
      if (dxC * dxC + dyC * dyC > 9.5) continue;

      const i = y * S + x;
      baseOcc[i] = 1;
      if (x < cx0 || x > cx1 || y < cy0 || y > cy1) {
        // Beveled clear acrylic frame border
        let v = 0.72;
        if (x === xL || y === yT) v = 0.98;
        else if (x === xR || y === yB) v = 0.22;
        else if (x <= xL + 3 || y <= yT + 3) v = 0.85;
        else if (x >= xR - 3 || y >= yB - 3) v = 0.38;
        else v = 0.58 - (x - xL) * 0.0012 - (y - yT) * 0.0012;
        baseBuf[i] = sample(acrR, clamp(v, 0.08, 0.98), x, y, 0.06);
        glassMask[i] = 1;
        if (x === xL + 2 || y === yT + 2 || x === xR - 2) edgeGlowMask[i] = 1;
      } else if (x === cx0 || x === cx1 || y === cy0 || y === cy1) {
        baseBuf[i] = outM;
      } else if (x < px0 || x > px1 || y < py0 || y > py1) {
        // Instant photo card off-white paper border
        let v = 0.92;
        if (x === cx1 - 1 || y === cy1 - 1) v = 0.25;
        else if (y >= cy1 - 6 || x >= cx1 - 3) v = 0.58;
        else if (x <= cx0 + 2 || y <= cy0 + 2) v = 1.0;
        baseBuf[i] = sample(cardR, v, x, y, 0.05);
        // Inner dark photo aperture frame
        if ((x === px0 - 1 || x === px1 + 1) && y >= py0 - 1 && y <= py1 + 1) baseBuf[i] = outD;
        if ((y === py0 - 1 || y === py1 + 1) && x >= px0 - 1 && x <= px1 + 1) baseBuf[i] = outD;
        glassMask[i] = 2;
      } else {
        // Painterly miniature sky + sun + cloud + snow-capped mountains photo!
        const u = (x - px0) / (px1 - px0);
        const v = (y - py0) / (py1 - py0);
        let col = sample(skyR, clamp(v * 0.95 + 0.04, 0, 1), x, y, 0.09);

        // Warm golden sun upper-right
        const sd = Math.hypot(x - (px1 - 14), y - (py0 + 14));
        if (sd <= 6.8) col = sd < 3.6 ? white : sunGold;
        else if (sd <= 9.5 && ((x + y) & 1) === 0) col = hex("#fff1b8");

        // Fluffy white cumulus cloud upper-left
        const cl = Math.hypot((x - (px0 + 13)) / 7.5, (y - (py0 + 16)) / 5.6) < 1 ||
                   Math.hypot((x - (px0 + 22)) / 8.8, (y - (py0 + 13.5)) / 6.8) < 1 ||
                   Math.hypot((x - (px0 + 30)) / 6.5, (y - (py0 + 16.5)) / 4.8) < 1;
        if (cl && y <= py0 + 20) {
          col = y >= py0 + 18 ? sample(snowR, 0.15, x, y, 0.05) : white;
        }

        // Back left mountain peak
        const m1H = y - (py0 + 27);
        if (m1H >= 0 && Math.abs(x - (px0 + 19)) <= m1H * 0.94) {
          const leftSlope = x < px0 + 19;
          const snowLine = 11.5 + Math.sin(x * 0.5) * 1.8;
          col = m1H < snowLine
            ? sample(snowR, leftSlope ? 0.95 : 0.25, x, y, 0.06)
            : sample(mtnR, leftSlope ? 0.58 : 0.18, x, y, 0.08);
        }

        // Front taller right mountain peak
        const m2H = y - (py0 + 20);
        if (m2H >= 0 && Math.abs(x - (px0 + 40)) <= m2H * 0.86) {
          const leftSlope = x < px0 + 40;
          const snowLine = 14.0 + Math.cos(x * 0.45) * 2.0;
          col = m2H < snowLine
            ? sample(snowR, leftSlope ? 0.98 : 0.30, x, y, 0.06)
            : sample(mtnR, leftSlope ? 0.72 : (x < px0 + 46 ? 0.36 : 0.10), x, y, 0.09);
        }

        // Soft rolling green foreground meadow
        const meadowY = py1 - 10 + Math.sin(u * 5.2) * 2.2;
        if (y >= meadowY) {
          col = sample(mtnR, clamp(0.84 - (y - meadowY) * 0.045 - u * 0.12, 0.2, 0.95), x, y, 0.08);
        }

        baseBuf[i] = col;
        glassMask[i] = 2;
      }
    }
  }

  // Metallic corner standoffs/rivets
  for (const [rx, ry] of rivets) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.2) continue;
        const i = (ry + dy) * S + (rx + dx);
        baseBuf[i] = d > 2.4 ? outD : sample(metalR, clamp(0.70 - dx * 0.18 - dy * 0.18, 0.15, 1), rx + dx, ry + dy, 0.04);
      }
    }
  }

  // Selective outline pass baked once
  const sprite = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) sprite[i] = baseBuf[i];
      else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        sprite[i] = (x > xR || y > yB - 10) ? outD : outM;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sheen = -98 + ((t + 12) % N) / N * 218;
    const glow = Math.pow(Math.max(0, Math.sin(ph)), 2);

    data.set(sprite);

    for (let y = yT; y <= yB + 4; y++) {
      const row = y * S;
      for (let x = xL; x <= xR + 10; x++) {
        const i = row + x;
        if (glow > 0.45 && edgeGlowMask[i]) {
          data[i] = white;
        }
        const gm = glassMask[i];
        if (!gm) continue;
        const diag = (x - 77) * 0.78 + (y - 77) * 0.62 - sheen;
        if (Math.abs(diag) < 5.5) {
          data[i] = Math.abs(diag) < 3.6 ? white : lerpC(data[i], white, 0.55);
        } else if (Math.abs(diag - 13.0) < 2.2) {
          data[i] = lerpC(data[i], iceGl, 0.75);
        }
      }
    }

    // Crisp corner sparkle glints
    const glA = Math.pow(Math.max(0, Math.sin(ph - 0.8)), 4);
    const glB = Math.pow(Math.max(0, Math.sin(ph + 1.8)), 4);
    const drawSpark = (gx, gy, len) => {
      for (let k = -len; k <= len; k++) {
        const c = Math.abs(k) <= 2 ? white : iceGl;
        if (gx + k > 1 && gx + k < S - 1) data[gy * S + gx + k] = c;
        if (gy + k > 1 && gy + k < S - 1) data[(gy + k) * S + gx] = c;
      }
    };
    if (glA > 0.3) drawSpark(xL + 3, yT + 3, glA > 0.65 ? 7 : 4);
    if (glB > 0.3) drawSpark(xR + 5, yB - 14, glB > 0.65 ? 6 : 4);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return instantphotoframe_hi;
},
function(){
const charmkeychain_hi = (() => {
  // チャームキーホルダー　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const goldR = makeRamp(["#5c2f0c", "#9e5c14", "#d99220", "#fccb44", "#ffec94", "#ffffff"], 14);
  const acrR = makeRamp(["#496f9e", "#6d98c9", "#9ec9ee", "#cce8fa", "#eaf6ff", "#ffffff"], 14);
  const tasR = makeRamp(["#0b2466", "#1543a3", "#266cd9", "#52a5fa", "#a3d8ff"], 14);
  const outD = hex("#1b1730"), outM = hex("#362f52"), white = hex("#ffffff"), iceGl = hex("#e3f5ff");

  function starCheck(px, py, rOut, rIn) {
    const a = Math.atan2(py, px) + Math.PI * 0.5;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg * 0.5) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg * 0.5) * rIn, p2y = Math.sin(seg * 0.5) * rIn;
    const d = Math.hypot(px, py);
    return (Math.cos(t) * d - p1x) * (p2y - p1y) - (Math.sin(t) * d - p1y) * (p2x - p1x) < 0;
  }

  // Pre-bake top gold split ring & bail collar
  const ringCol = new Uint32Array(S * S);
  const ringOcc = new Uint8Array(S * S);
  const rx = 80, ry = 34;
  for (let y = 10; y <= 60; y++) {
    for (let x = 52; x <= 108; x++) {
      const d = Math.hypot(x - rx, y - ry);
      if (d >= 12.2 && d <= 20.8) {
        const u = (d - 16.5) / 4.3;
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        let v = 0.25 + nz * 0.50 - (x - rx) * 0.012 - (y - ry) * 0.014;
        if (Math.abs(d - 16.5) < 0.9 && y > ry + 5 && x < rx + 10) v = 0.08; // split seam groove
        ringCol[y * S + x] = sample(goldR, clamp(v, 0.05, 0.98), x, y, 0.05);
        ringOcc[y * S + x] = 1;
      }
    }
  }
  for (let y = 50; y <= 64; y++) {
    for (let x = 73; x <= 87; x++) {
      const d = Math.hypot(x - rx, y - 57);
      if (d >= 2.8 && d <= 6.8) {
        ringCol[y * S + x] = sample(goldR, x < rx ? 0.78 : 0.24, x, y, 0.04);
        ringOcc[y * S + x] = 1;
      }
    }
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function setPx(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    workCol[i] = col;
    workOcc[i] = 1;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    workCol.set(ringCol);
    workOcc.set(ringOcc);

    // 1. Blue silky tassel (right side, swinging with phase lag)
    const tasAng = Math.sin(ph - 0.65) * 0.17;
    const tca = Math.cos(tasAng), tsa = Math.sin(tasAng);
    const tPivotX = 94, tPivotY = 51;
    const tChainLen = 19;
    const tx0 = tPivotX + Math.sin(tasAng) * tChainLen + 6;
    const ty0 = tPivotY + Math.cos(tasAng) * tChainLen;
    // Gold chain connecting ring to tassel ferrule
    const cSteps = 20;
    for (let k = 0; k <= cSteps; k++) {
      const u = k / cSteps;
      const lx = tPivotX + (tx0 - tPivotX) * u;
      const ly = tPivotY + (ty0 - tPivotY) * u;
      for (let w = -2; w <= 2; w++) {
        setPx(lx + w, ly, sample(goldR, 0.55 - w * 0.18, Math.round(lx + w), Math.round(ly), 0.04));
      }
    }
    // Ornate turned gold ferrule cap
    for (let j = 0; j <= 13; j++) {
      const w = 6.2 + j * 0.62 + (j === 6 || j === 7 ? 0.9 : 0);
      for (let i = -Math.ceil(w); i <= Math.ceil(w); i++) {
        const px = tx0 + i * tca + j * tsa;
        const py = ty0 - i * tsa + j * tca;
        const u = i / w;
        let v = 0.25 + Math.sqrt(Math.max(0, 1 - u * u)) * 0.55 - u * 0.18;
        if (j === 0 || j === 13 || j === 4) v *= 0.45;
        if (j === 6) v += 0.18;
        setPx(px, py, sample(goldR, clamp(v, 0.05, 0.98), Math.round(px), Math.round(py), 0.05));
      }
    }
    // Flowing royal-blue silk tassel strands
    for (let j = 14; j <= 66; j++) {
      const u = (j - 14) / 52;
      const w = 10.2 + u * 14.5;
      const wave = Math.sin(ph - u * 1.4 - 0.5) * u * 5.8;
      for (let i = -Math.ceil(w); i <= Math.ceil(w); i++) {
        const px = tx0 + (i + wave) * tca + j * tsa;
        const py = ty0 - (i + wave) * tsa + j * tca;
        const un = i / w;
        const strand = Math.sin(i * 1.42) * 0.5 + 0.5;
        let v = 0.14 + strand * 0.44 - un * 0.24 + (u > 0.72 ? (u - 0.72) * 0.45 : 0);
        if (j < 17) v *= 0.42;
        setPx(px, py, sample(tasR, clamp(v, 0.04, 0.96), Math.round(px), Math.round(py), 0.06));
      }
    }

    // 2. Clear faceted acrylic star charm plate (left side, gently turning on vertical axis)
    const spin = Math.cos(ph) * 0.22;
    const starScaleX = 0.85 + Math.abs(Math.cos(ph)) * 0.17;
    const swingAng = Math.sin(ph) * 0.08;
    const scx = 54 + Math.sin(swingAng) * 16;
    const scy = 99;
    // Gold chain connecting ring to star eyelet
    for (let k = 0; k <= 20; k++) {
      const u = k / 20;
      const lx = 70 + (scx - 70) * u;
      const ly = 51 + (74 - 51) * u;
      for (let w = -1; w <= 2; w++) {
        setPx(lx + w, ly, sample(goldR, 0.55 - w * 0.2, Math.round(lx + w), Math.round(ly), 0.04));
      }
    }

    // Thick 3D side edge of clear star plate
    const depth = (spin >= 0 ? 1 : -1) * 5.0;
    for (let dy = -36; dy <= 36; dy++) {
      for (let dx = -38; dx <= 38; dx++) {
        if (starCheck(dx / starScaleX, dy, 34.5, 14.8)) {
          const px = Math.round(scx + dx + depth), py = Math.round(scy + dy + 2.5);
          setPx(px, py, sample(acrR, 0.24 + (dx < 0 ? 0.16 : -0.06), px, py, 0.06));
        }
      }
    }
    // Front clear holographic acrylic star face
    const sheen = -36 + ((t + 8) % N) / N * 78;
    for (let dy = -36; dy <= 36; dy++) {
      for (let dx = -38; dx <= 38; dx++) {
        const sx = dx / starScaleX, sy = dy;
        if (!starCheck(sx, sy, 34.5, 14.8)) continue;
        const inInner = starCheck(sx, sy, 25.5, 10.6);
        const px = Math.round(scx + dx), py = Math.round(scy + dy);
        const ang = Math.atan2(sy, sx) + Math.PI * 0.5;
        const seg = TAU / 5;
        const localA = ((ang % seg) + seg) % seg;
        const facet = localA < seg * 0.5 ? 0.16 : -0.10;
        let v = inInner ? 0.66 + facet - dy * 0.005 : (dx + dy < 0 ? 0.90 : 0.42);
        if (dy > 14 && dx > 4) v -= 0.18;
        let col = sample(acrR, clamp(v, 0.10, 0.98), px, py, 0.06);

        // Gold mounting eyelet at top star tip
        const ed = Math.hypot(dx, dy + 24);
        if (ed < 3.6) col = outD;
        else if (ed < 6.8) col = sample(goldR, ed < 5.0 ? 0.85 : 0.35, px, py, 0.04);

        // Crisp diagonal glossy reflection band
        const diag = dx * 0.72 + dy * 0.68 - sheen;
        if (Math.abs(diag) < 4.5 && ed >= 3.6) col = white;
        else if (Math.abs(diag) < 6.5 && ed >= 3.6) col = iceGl;

        setPx(px, py, col);
      }
    }

    // Crisp sparkle glint on star edge
    if (Math.sin(ph + 1.2) > 0.50) {
      const gx = Math.round(scx - 21 * starScaleX), gy = scy - 14;
      for (let k = -6; k <= 6; k++) {
        setPx(gx + k, gy, Math.abs(k) <= 2 ? white : iceGl);
        setPx(gx, gy + k, Math.abs(k) <= 2 ? white : iceGl);
      }
    }

    // Selective colored outline
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 96 || x > 92 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return charmkeychain_hi;
},
function(){
const garland_hi = (() => {
  // 三角ガーランド　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const twineR = makeRamp(["#59341d", "#8c5933", "#c48e5b", "#e6c08a"], 10);
  const redR = makeRamp(["#691022", "#b31e31", "#e63b45", "#ff8078", "#ffc2ba"], 14);
  const yelR = makeRamp(["#7a420c", "#c97b14", "#f5be22", "#ffe054", "#fff5a8"], 14);
  const bluR = makeRamp(["#0c3b75", "#186ec2", "#2ea9f0", "#7cd4ff", "#c7eeff"], 14);
  const stitch = hex("#fff8e6"), outD = hex("#241724"), outM = hex("#452b34");

  const flagRamps = [redR, yelR, bluR, redR, yelR];
  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function setPx(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    workCol[i] = col;
    workOcc[i] = 1;
  }

  function ropeY(x) {
    const u = (x - 80) / 58;
    return 44 + (1 - u * u) * 24;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    workCol.fill(0);
    workOcc.fill(0);

    // 1. Draped braided hemp twine cord spanning x=21..139 (~78% width!)
    for (let x = 21; x <= 139; x += 0.5) {
      const y = ropeY(x);
      const twist = Math.sin(x * 0.72) * 0.22;
      setPx(x, y - 1.5, sample(twineR, 0.78 + twist * 0.4, Math.round(x), Math.round(y), 0.04));
      setPx(x, y, sample(twineR, 0.52 - twist * 0.3, Math.round(x), Math.round(y), 0.04));
      setPx(x, y + 1.5, sample(twineR, 0.22, Math.round(x), Math.round(y), 0.04));
    }
    // End hanging knot loops
    for (const ex of [21, 139]) {
      const ey = ropeY(ex);
      for (let a = 0; a < TAU; a += 0.3) {
        const kx = ex + (ex < 80 ? -3.2 : 3.2) + Math.cos(a) * 3.4;
        const ky = ey + Math.sin(a) * 3.4;
        setPx(kx, ky, sample(twineR, Math.sin(a) < 0 ? 0.8 : 0.25, Math.round(kx), Math.round(ky), 0.04));
      }
    }

    // 2. Five woven triangular cloth pennants swaying left -> right in breeze wave
    for (let f = 0; f < 5; f++) {
      const cx = 36 + f * 22.0;
      const hw = 10.2;
      const xL = cx - hw, xR = cx + hw;
      const yL = ropeY(xL) + 2.5;
      const yR = ropeY(xR) + 2.5;
      const yTopMid = (yL + yR) * 0.5;
      const len = 54;

      const wave = Math.sin(ph - f * 0.85);
      const gust = Math.max(0, wave);
      const tipX = cx + wave * 7.8 + gust * 4.5;
      const tipY = yTopMid + len - gust * 10.5;
      const ramp = flagRamps[f];

      const rows = 96;
      for (let r = 0; r <= rows; r++) {
        const v = r / rows;
        const curve = Math.sin(v * Math.PI) * gust * 6.0;
        const leftX = xL + (tipX - xL) * v + curve;
        const rightX = xR + (tipX - xR) * v + curve;
        const leftY = yL + (tipY - yL) * v;
        const rightY = yR + (tipY - yR) * v;
        const span = Math.max(1, Math.ceil(Math.abs(rightX - leftX) * 1.6));
        for (let k = 0; k <= span; k++) {
          const u = k / span;
          const px = leftX + (rightX - leftX) * u;
          const py = leftY + (rightY - leftY) * u;
          const ix = Math.round(px), iy = Math.round(py);

          // Woven cloth subtle crosshatch + billowing fold shading
          const weave = (((ix + iy) & 1) ? 0.035 : -0.035);
          const fold = Math.sin((u - 0.5) * 4.2 + gust * 1.5) * (0.08 + gust * 0.14);
          let val = 0.56 - u * 0.30 - v * 0.10 + fold + weave;
          if (v < 0.085) val = 0.22; // folded top seam shadow under twine
          else if (u < 0.08 || u > 0.92) val -= 0.10;
          if (v > 0.85 && u < 0.6) val += 0.08;

          let col = sample(ramp, clamp(val, 0.05, 0.96), ix, iy, 0.06);
          // Cream dashed decorative stitching along top hem
          if (v > 0.13 && v < 0.185 && (Math.floor(u * 14) % 2 === 0) && u > 0.11 && u < 0.89) {
            col = stitch;
          }
          setPx(ix, iy, col);
        }
      }
      // Re-cap twine over pennant top attachment fold
      for (let u = 0; u <= 1; u += 0.04) {
        const px = xL + (xR - xL) * u;
        const py = ropeY(px);
        setPx(px, py - 1.5, sample(twineR, 0.82, Math.round(px), Math.round(py), 0.04));
        setPx(px, py, sample(twineR, 0.55, Math.round(px), Math.round(py), 0.04));
      }
    }

    // Selective dark plum-brown outline
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 76 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return garland_hi;
},
function(){
const wreath_hi = (() => {
  // 花輪リース　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const leafR = makeRamp(["#0b2919", "#164f2d", "#267d3d", "#4fb34f", "#8fde66", "#d4f7a6"], 16);
  const redR = makeRamp(["#4f081a", "#991227", "#d92434", "#ff605e", "#ffaba6"], 14);
  const petalR = makeRamp(["#9ab0cc", "#d3e0f0", "#f2f7fc", "#ffffff"], 8);
  const outD = hex("#1a141c"), outM = hex("#263024"), pollen = hex("#f7c832"), pollenD = hex("#ba7d14"), white = hex("#ffffff");

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const cx = 80, cy = 71, R = 43;

  function putB(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 6 || ix >= S - 6 || iy < 6 || iy >= S - 6) return;
    const i = iy * S + ix;
    baseCol[i] = col;
    baseOcc[i] = 1;
  }

  function drawLeaf(lx, ly, ang, len, wid, tint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= len; i += 0.6) {
      const u = i / len;
      const hw = wid * Math.sin(Math.pow(u, 0.85) * Math.PI);
      for (let s = -hw; s <= hw; s += 0.6) {
        const px = lx + ca * i + nx * s;
        const py = ly + sa * i + ny * s;
        const sn = hw > 0.1 ? s / hw : 0;
        let v = 0.44 + tint - sn * 0.22 + u * 0.18;
        if (Math.abs(sn) < 0.11 && u > 0.12 && u < 0.86) v -= 0.26; // crisp central vein
        else if (u < 0.15) v -= 0.16;
        else if (sn > 0.55) v -= 0.18;
        putB(px, py, sample(leafR, clamp(v, 0.04, 0.96), Math.round(px), Math.round(py), 0.07));
      }
    }
  }

  function drawFlower(fx, fy) {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU - Math.PI * 0.5;
      const px = fx + Math.cos(a) * 6.0;
      const py = fy + Math.sin(a) * 6.0;
      for (let dy = -4.5; dy <= 4.5; dy += 0.6) {
        for (let dx = -4.5; dx <= 4.5; dx += 0.6) {
          const d = Math.hypot(dx, dy);
          if (d <= 4.0) {
            const v = 0.82 - dy * 0.08 - (k === 2 || k === 3 ? 0.22 : 0) - (d > 3.2 ? 0.18 : 0);
            putB(px + dx, py + dy, sample(petalR, clamp(v, 0.08, 1), Math.round(px + dx), Math.round(py + dy), 0.06));
          }
        }
      }
    }
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7.5) putB(fx + dx, fy + dy, dx + dy > 1 ? pollenD : pollen);
      }
    }
  }

  // 1. Braided dark evergreen core ring
  for (let y = 14; y <= 130; y++) {
    for (let x = 20; x <= 140; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d >= R - 11 && d <= R + 12) {
        const a = Math.atan2(y - cy, x - cx);
        const weave = Math.sin(a * 16 + d * 0.5) * 0.1;
        putB(x, y, sample(leafR, clamp(0.18 + weave + (d < R ? 0.10 : -0.06), 0.03, 0.45), x, y, 0.08));
      }
    }
  }

  // 2. Layered lush evergreen foliage (back dark ring + bright outer ring!)
  for (let k = 0; k < 22; k++) {
    const a = (k / 22) * TAU;
    const bx = cx + Math.cos(a) * R, by = cy + Math.sin(a) * R;
    drawLeaf(bx, by, a + 0.90, 22, 7.6, -0.08);
    drawLeaf(bx, by, a + 1.98, 19, 6.8, 0.08);
  }

  // 3. White 5-petal mini flowers
  const flowerSpots = [[-2.05, 0.25], [-0.95, -0.30], [0.05, 0.35], [1.10, -0.30], [2.95, 0.20]];
  for (const [a, ro] of flowerSpots) {
    drawFlower(cx + Math.cos(a) * (R + ro * 6.0), cy + Math.sin(a) * (R + ro * 6.0));
  }

  // Berry cluster positions (animated shine applied per frame!)
  const berrySpots = [
    [-1.48, -0.40], [-0.45, 0.40], [0.55, -0.35],
    [1.62, 0.30], [2.42, -0.35], [3.55, 0.35]
  ];
  const berries = [];
  for (let i = 0; i < berrySpots.length; i++) {
    const [a, ro] = berrySpots[i];
    const bx = cx + Math.cos(a) * (R + ro * 7.2);
    const by = cy + Math.sin(a) * (R + ro * 7.2);
    berries.push([bx - 3.8, by + 2.4, i], [bx + 3.8, by + 2.4, i], [bx, by - 3.4, i]);
  }
  // Bake berry bodies into baseBuf
  for (const [bx, by] of berries) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.4) continue;
        const u = dx / 5.4, v = dy / 5.4;
        const nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = clamp(0.18 + (-u * 0.45 - v * 0.52 + nz * 0.72) * 0.72, 0.04, 0.96);
        putB(bx + dx, by + dy, d > 4.6 ? sample(redR, 0.14, Math.round(bx + dx), Math.round(by + dy), 0.04) : sample(redR, lit, Math.round(bx + dx), Math.round(by + dy), 0.06));
      }
    }
  }

  // Bake plump red ribbon bow loops & knot into baseBuf (tails animate dynamically!)
  const by0 = 117;
  const bowCol = new Uint32Array(S * S);
  const bowOcc = new Uint8Array(S * S);
  function putBow(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    bowCol[iy * S + ix] = col;
    bowOcc[iy * S + ix] = 1;
  }
  for (const side of [-1, 1]) {
    for (let dy = -12; dy <= 12; dy += 0.6) {
      for (let dx = 0; dx <= 28; dx += 0.6) {
        const u = dx / 28;
        const maxH = 12.2 * Math.sin(u * Math.PI * 0.85 + 0.15);
        if (Math.abs(dy) <= maxH) {
          const px = cx + side * (5 + dx);
          const py = by0 - 1 + dy - u * 3.5;
          let v = 0.56 - (dy / Math.max(1, maxH)) * 0.28 + (u < 0.25 ? -0.14 : 0.05);
          if (Math.abs(dy) < 2.2 && dx > 7 && dx < 18) v = 0.18; // inner satin fold crease
          putBow(px, py, sample(redR, clamp(v, 0.06, 0.96), Math.round(px), Math.round(py), 0.06));
        }
      }
    }
  }
  for (let dy = -8; dy <= 8; dy++) {
    for (let dx = -8; dx <= 8; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 7.8) {
        const v = clamp(0.62 - dx * 0.04 - dy * 0.05, 0.12, 0.95);
        putBow(cx + dx, by0 - 1 + dy, sample(redR, v, cx + dx, by0 - 1 + dy, 0.06));
      }
    }
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Animated berry gloss sparkles pulsing around wreath
    for (const [bx, by, idx] of berries) {
      const shine = Math.sin(ph - idx * 1.1);
      if (shine > 0.20) {
        const px = Math.round(bx - 1.8), py = Math.round(by - 1.8);
        workCol[py * S + px] = white;
        if (shine > 0.55) {
          workCol[py * S + px + 1] = white;
          workCol[(py + 1) * S + px] = white;
        }
      }
    }

    // Swaying notched satin ribbon tails at bottom
    const swayL = Math.sin(ph) * 5.8;
    const swayR = Math.sin(ph - 0.5) * 5.8;
    for (const side of [-1, 1]) {
      const sway = side < 0 ? swayL : swayR;
      for (let j = 0; j <= 26; j++) {
        const u = j / 26;
        const tcx = cx + side * (8 + u * 11) + sway * u;
        const tcy = by0 + 2 + j;
        const hw = 6.5 + u * 2.8;
        for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
          if (j > 19 && Math.abs(i) < (j - 19) * 1.15) continue; // V-notch cut
          const px = Math.round(tcx + i), py = Math.round(tcy);
          if (px < 4 || px >= S - 4 || py < 4 || py >= S - 4) continue;
          const un = i / hw;
          let v = 0.54 - un * 0.24 + (Math.sin(u * 4.5) * 0.10);
          if (j < 5) v *= 0.55;
          workCol[py * S + px] = sample(redR, clamp(v, 0.06, 0.95), px, py, 0.05);
          workOcc[py * S + px] = 1;
        }
      }
    }

    // Composite pre-baked bow loops & center knot over tails
    for (let y = 98; y <= 132; y++) {
      const row = y * S;
      for (let x = 42; x <= 118; x++) {
        const i = row + x;
        if (bowOcc[i]) { workCol[i] = bowCol[i]; workOcc[i] = 1; }
      }
    }

    // Selective dark outline
    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 106 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wreath_hi;
},
function(){
const dreamcatcher_hi = (() => {
  // ドリームキャッチャー　12fps・54コマ
  const S = 160, N = 54, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const woodR = makeRamp(["#4a220e", "#7d3e1c", "#b86b32", "#e39f59", "#f7cc8f"], 12);
  const thrR = makeRamp(["#9ab0cc", "#d3e0f0", "#eef4fa", "#ffffff"], 8);
  const fthR = makeRamp(["#0c3370", "#1966bf", "#2e9ff0", "#7ad1ff", "#cceeff"], 14);
  const beadW = makeRamp(["#7d3e14", "#cc7928", "#f7b24a", "#ffe08c"], 8);
  const outD = hex("#1f1624"), outM = hex("#3b2833"), white = hex("#ffffff");

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const cx = 80, cy = 58, R = 32.5;

  function putPx(colBuf, occBuf, x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    colBuf[i] = col;
    occBuf[i] = 1;
  }
  function line(colBuf, occBuf, x0, y0, x1, y1, col, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u;
      putPx(colBuf, occBuf, px, py, col);
      if (w > 1) { putPx(colBuf, occBuf, px + 0.7, py, col); putPx(colBuf, occBuf, px, py + 0.7, col); }
    }
  }
  function bead(colBuf, occBuf, bx, by, rad, ramp) {
    for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
      for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad) continue;
        const u = dx / rad, v = dy / rad;
        const nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = clamp(0.18 + (-u * 0.45 - v * 0.55 + nz * 0.70) * 0.78, 0.05, 0.98);
        putPx(colBuf, occBuf, bx + dx, by + dy, sample(ramp, lit, Math.round(bx + dx), Math.round(by + dy), 0.05));
      }
    }
  }

  // Pre-bake hanging top loop + woven geometric white spiderweb + wood hoop
  for (let a = 0; a <= TAU; a += 0.12) {
    putPx(baseCol, baseOcc, cx + Math.cos(a) * 6.0, 19.5 + Math.sin(a) * 6.8, sample(woodR, Math.sin(a) < 0 ? 0.78 : 0.30, cx, 20, 0.04));
    putPx(baseCol, baseOcc, cx + Math.cos(a) * 4.8, 19.5 + Math.sin(a) * 5.6, sample(woodR, 0.52, cx, 20, 0.04));
  }

  // Woven 8-spoke ivory thread web
  const spokes = 8;
  const rings = [0.35, 0.67, 0.94];
  for (let r = 0; r < rings.length; r++) {
    const rad = R * rings[r];
    const off = r * (TAU / (spokes * 2));
    for (let i = 0; i < spokes; i++) {
      const a0 = (i / spokes) * TAU + off;
      const a1 = ((i + 1) / spokes) * TAU + off;
      line(baseCol, baseOcc, cx + Math.cos(a0) * rad, cy + Math.sin(a0) * rad, cx + Math.cos(a1) * rad, cy + Math.sin(a1) * rad, r === 1 ? thrR[7] : thrR[5], 2);
      if (r > 0) {
        const pr = R * rings[r - 1];
        const ap = a0 - TAU / (spokes * 2);
        line(baseCol, baseOcc, cx + Math.cos(ap) * pr, cy + Math.sin(ap) * pr, cx + Math.cos(a0) * rad, cy + Math.sin(a0) * rad, thrR[3], 1);
      }
    }
  }
  bead(baseCol, baseOcc, cx, cy, 4.8, fthR);

  // Chunky wooden circular hoop with wrapped twine bands
  for (let y = 20; y <= 98; y++) {
    for (let x = 42; x <= 118; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d < R - 5.2 || d > R + 5.2) continue;
      const u = (d - R) / 5.2;
      const nz = Math.sqrt(Math.max(0, 1 - u * u));
      const ang = Math.atan2(y - cy, x - cx);
      let v = 0.25 + nz * 0.45 - Math.cos(ang + 0.7) * 0.18;
      if (Math.abs((ang * 6) % 1.5) < 0.22) {
        putPx(baseCol, baseOcc, x, y, sample(thrR, 0.42 + nz * 0.48, x, y, 0.05));
      } else {
        putPx(baseCol, baseOcc, x, y, sample(woodR, clamp(v, 0.06, 0.96), x, y, 0.07));
      }
    }
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function drawFeather(topX, topY, angle, len, wid) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= len; i += 0.6) {
      const u = i / len;
      const env = Math.sin(Math.pow(u, 0.72) * Math.PI);
      const hw = wid * env;
      const notch = (Math.abs((i % 9.5) - 4.7) < 1.1 && u > 0.24 && u < 0.86) ? 0.72 : 1.0;
      for (let s = -hw * notch; s <= hw * notch; s += 0.6) {
        const px = topX + ca * i + nx * s;
        const py = topY + sa * i + ny * s;
        const sn = hw > 0.1 ? s / hw : 0;
        const barb = Math.sin((i - Math.abs(s) * 0.7) * 1.15) * 0.08;
        let v = 0.45 - sn * 0.24 + u * 0.34 + barb;
        if (u < 0.14) v -= 0.18;
        putPx(workCol, workOcc, px, py, sample(fthR, clamp(v, 0.05, 0.98), Math.round(px), Math.round(py), 0.06));
      }
      putPx(workCol, workOcc, topX + ca * i, topY + sa * i, white);
    }
  }

  const configs = [
    { ax: cx - 22, ay: cy + 28, cord: 15, flen: 32, fwid: 9.2, phase: 0.0 },
    { ax: cx,      ay: cy + 34, cord: 17, flen: 37, fwid: 10.6, phase: -0.95 },
    { ax: cx + 22, ay: cy + 28, cord: 15, flen: 32, fwid: 9.2, phase: -1.9 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    for (const cfg of configs) {
      const sway = Math.sin(ph + cfg.phase) * 0.15;
      const tipX = cfg.ax + Math.sin(sway) * cfg.cord;
      const tipY = cfg.ay + Math.cos(sway) * cfg.cord;
      line(workCol, workOcc, cfg.ax, cfg.ay, tipX, tipY, thrR[4], 2);
      bead(workCol, workOcc, cfg.ax + (tipX - cfg.ax) * 0.36, cfg.ay + (tipY - cfg.ay) * 0.36, 4.4, beadW);
      bead(workCol, workOcc, tipX, tipY, 4.8, fthR);
      drawFeather(tipX, tipY + 3.2, Math.PI * 0.5 - sway * 1.55, cfg.flen, cfg.fwid);
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 92 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dreamcatcher_hi;
},
function(){
const hangingmobile_hi = (() => {
  // 星と月のモビール　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const woodR = makeRamp(["#4f270f", "#8a4b21", "#c77d3b", "#ebae68"], 10);
  const goldR = makeRamp(["#7a410b", "#c97d14", "#f5bd22", "#ffe359", "#fff7a8", "#ffffff"], 16);
  const cordR = makeRamp(["#63789c", "#a3b9d6", "#dce8f7"], 6);
  const outD = hex("#1f172b"), outM = hex("#40314a"), white = hex("#ffffff"), paleY = hex("#fff9cc");

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function setPx(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    workCol[i] = col;
    workOcc[i] = 1;
  }
  function line(x0, y0, x1, y1, col) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u;
      setPx(px, py, col);
      setPx(px + 0.7, py, col);
    }
  }

  function drawStar(cx, cy, rOut, rIn, sxScale, twinkle) {
    const rx = Math.ceil(rOut) + 1;
    for (let dy = -rx; dy <= rx; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const px = dx / Math.max(0.32, sxScale);
        const py = dy;
        const a = Math.atan2(py, px) + Math.PI * 0.5;
        const seg = TAU / 5;
        let t = ((a % seg) + seg) % seg;
        if (t > seg * 0.5) t = seg - t;
        const p1x = rOut, p1y = 0;
        const p2x = Math.cos(seg * 0.5) * rIn, p2y = Math.sin(seg * 0.5) * rIn;
        const d = Math.hypot(px, py);
        if ((Math.cos(t) * d - p1x) * (p2y - p1y) - (Math.sin(t) * d - p1y) * (p2x - p1x) < 0) {
          const localA = ((a % seg) + seg) % seg;
          const ridge = localA < seg * 0.5 ? 0.12 : -0.10;
          let v = 0.54 + ridge - py / rOut * 0.25 - px / rOut * 0.18;
          if (twinkle) v += 0.34;
          setPx(cx + dx, cy + dy, sample(goldR, clamp(v, 0.08, 0.99), Math.round(cx + dx), Math.round(cy + dy), 0.06));
        }
      }
    }
  }

  function drawMoon(cx, cy, R, sxScale, twinkle) {
    const ri = Math.ceil(R) + 1;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const px = dx / Math.max(0.38, sxScale);
        const py = dy;
        const dOuter = Math.hypot(px, py);
        const dInner = Math.hypot(px - R * 0.44, py + R * 0.10);
        if (dOuter <= R && dInner >= R * 0.78) {
          let v = 0.56 - px / R * 0.22 - py / R * 0.24;
          if (dOuter > R - 2.6 || dInner < R * 0.88) v += (px + py < 0 ? 0.20 : -0.22);
          if (twinkle && px < -R * 0.15) v += 0.32;
          setPx(cx + dx, cy + dy, sample(goldR, clamp(v, 0.06, 0.99), Math.round(cx + dx), Math.round(cy + dy), 0.06));
        }
      }
    }
  }

  const pos = [
    { s: -48, cord: 44, kind: "moon", phase: 0.0 },
    { s: -14, cord: 70, kind: "star", r: 14.5, phase: 1.4 },
    { s:  21, cord: 38, kind: "star", r: 13.5, phase: 2.7 },
    { s:  50, cord: 60, kind: "star", r: 16.0, phase: 4.1 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    workCol.fill(0);
    workOcc.fill(0);

    const pivotX = 80, pivotY = 40;
    // Top ceiling loop & center cord
    for (let a = 0; a <= TAU; a += 0.18) {
      setPx(pivotX + Math.cos(a) * 5.2, 19 + Math.sin(a) * 5.2, sample(goldR, Math.sin(a) < 0 ? 0.85 : 0.32, pivotX, 19, 0.04));
      setPx(pivotX + Math.cos(a) * 4.0, 19 + Math.sin(a) * 4.0, goldR[9]);
    }
    line(pivotX, 24, pivotX, pivotY, cordR[3]);

    // Tilting slender wooden crossbar
    const tilt = Math.sin(ph) * 0.125;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const barHalf = 58;
    for (let s = -barHalf; s <= barHalf; s += 0.6) {
      const bx = pivotX + s * ca;
      const by = pivotY + s * sa;
      for (let w = -3; w <= 3; w++) {
        const u = w / 3;
        const grain = Math.sin(s * 0.25) * 0.08;
        setPx(bx - w * sa, by + w * ca, sample(woodR, clamp(0.54 - u * 0.35 + grain, 0.08, 0.96), Math.round(bx), Math.round(by), 0.05));
      }
    }
    // Rounded brass end caps & center hanger collar
    for (const side of [-1, 1]) {
      const ex = pivotX + side * barHalf * ca, ey = pivotY + side * barHalf * sa;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx + dy * dy <= 16) setPx(ex + dx, ey + dy, sample(goldR, 0.62 - dx * 0.08 - dy * 0.08, Math.round(ex + dx), Math.round(ey + dy), 0.04));
        }
      }
    }
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) <= 3.5) setPx(pivotX + dx, pivotY + dy, sample(goldR, 0.65 - dx * 0.1 - dy * 0.08, pivotX + dx, pivotY + dy, 0.04));
      }
    }

    // Hanging crescent moon & 3 stars
    for (const p of pos) {
      const ax = pivotX + p.s * ca;
      const ay = pivotY + p.s * sa + 3;
      const swayX = Math.sin(ph - p.phase * 0.4) * 3.5;
      const bx = ax + swayX;
      const by = ay + p.cord;
      line(ax, ay, bx, by, cordR[3]);

      const spinScale = 0.56 + 0.44 * Math.abs(Math.cos(ph + p.phase));
      const twinkle = Math.sin(ph * 2 + p.phase) > 0.70;
      if (p.kind === "moon") {
        drawMoon(bx, by + 16, 23, spinScale, twinkle);
      } else {
        drawStar(bx, by + p.r * 0.45, p.r, p.r * 0.44, spinScale, twinkle);
      }
      if (twinkle) {
        const sx = Math.round(bx + (p.kind === "moon" ? 18 : 11));
        const sy = Math.round(by - 4);
        for (let k = -6; k <= 6; k++) {
          setPx(sx + k, sy, Math.abs(k) <= 2 ? white : paleY);
          setPx(sx, sy + k, Math.abs(k) <= 2 ? white : paleY);
        }
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 92 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hangingmobile_hi;
},
function(){
const incenseholder_hi = (() => {
  // お香立て　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const jadeR = makeRamp(["#173a3a", "#2b635e", "#4e998b", "#86ccb8", "#c9f0e2", "#f5fffb"], 16);
  const stickR = makeRamp(["#3e2012", "#6e3e23", "#a86b3e", "#d49b66"], 8);
  const emberR = makeRamp(["#8c1714", "#d9321e", "#ff7721", "#ffd252", "#fff6b0"], 10);
  const smokeR = makeRamp(["#9ab0c7", "#c4d4e6", "#e6eef7", "#ffffff"], 10);
  const outD = hex("#182029"), outM = hex("#293d42"), outSmoke = hex("#5c6e85");

  // Pre-bake sculpted celadon boat dish, ash mound, holder boss, and diagonal incense stick
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  function putPx(colBuf, occBuf, x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    colBuf[i] = col;
    occBuf[i] = 1;
  }

  // 1. Celadon ceramic elongated boat dish (spanning x=16..142 -> 126px = 79%!)
  const yBase = 128;
  for (let x = 17; x <= 142; x++) {
    const u = (x - 17) / 125;
    const lift = Math.pow((u - 0.45) * 1.9, 2) * 9.5;
    const tTop = yBase - 10.5 - lift;
    const tBot = yBase + 8.5 - lift * 0.65;
    const thick = tBot - tTop;
    for (let y = Math.floor(tTop); y <= Math.ceil(tBot); y++) {
      const v = (y - tTop) / Math.max(1, thick);
      // Taper dish tips softly
      const endFade = Math.min(u, 1 - u);
      if (endFade < 0.05 && (v < 0.25 || v > 0.72)) continue;
      let lit = 0.50 - v * 0.36 + (u < 0.65 ? 0.14 : -0.06);
      if (v < 0.22) lit = u < 0.65 ? 0.90 : 0.74;
      else if (v > 0.20 && v < 0.42 && u > 0.14 && u < 0.75) lit = 0.22; // carved groove channel
      else if (v > 0.78) lit = 0.14;
      putPx(baseCol, baseOcc, x, y, sample(jadeR, clamp(lit, 0.05, 0.98), x, y, 0.06));
    }
    // Glossy ceramic rim highlight strip
    if (u > 0.11 && u < 0.46) putPx(baseCol, baseOcc, x, Math.round(tTop + 2), jadeR[15]);
  }
  // Ceramic foot rim under center
  for (let x = 42; x <= 114; x++) {
    putPx(baseCol, baseOcc, x, yBase + 9, jadeR[2]);
    putPx(baseCol, baseOcc, x, yBase + 10, jadeR[1]);
  }
  // Soft pale incense ash mound resting in groove
  for (let x = 51; x <= 77; x++) {
    const h = (1 - Math.abs(x - 64) / 13.5) * 6.0;
    for (let j = 0; j < h; j++) {
      putPx(baseCol, baseOcc, x, 118 - j, sample(smokeR, clamp(0.28 + j * 0.12, 0.1, 0.9), x, Math.round(118 - j), 0.08));
    }
  }
  // Raised celadon ceramic holder boss at right end
  const bx = 120, by = 109;
  for (let dy = -7.5; dy <= 7.5; dy++) {
    for (let dx = -10.5; dx <= 10.5; dx++) {
      const d = (dx * dx) / 110 + (dy * dy) / 56;
      if (d <= 1.0) {
        const nz = Math.sqrt(Math.max(0, 1 - d));
        const lit = clamp(0.22 + (-dx * 0.04 - dy * 0.08 + nz * 0.65), 0.06, 0.98);
        putPx(baseCol, baseOcc, bx + dx, by + dy, sample(jadeR, lit, Math.round(bx + dx), Math.round(by + dy), 0.06));
      }
    }
  }

  // Diagonal incense stick rising left-up
  const sx0 = 117, sy0 = 108;
  const sx1 = 54, sy1 = 80;
  const stSteps = 84;
  for (let k = 0; k <= stSteps; k++) {
    const u = k / stSteps;
    const px = sx0 + (sx1 - sx0) * u;
    const py = sy0 + (sy1 - sy0) * u;
    const isAsh = u > 0.85;
    for (let w = -1.8; w <= 1.8; w += 0.9) {
      const col = isAsh ? sample(smokeR, clamp(0.55 - w * 0.15, 0.15, 0.9), Math.round(px), Math.round(py + w), 0.05)
                        : sample(stickR, clamp(0.62 - w * 0.22, 0.1, 0.95), Math.round(px), Math.round(py + w), 0.05);
      putPx(baseCol, baseOcc, px, py + w, col);
    }
  }
  putPx(baseCol, baseOcc, sx0, sy0, outD);

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Breathing glowing ember tip
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const eRad = 4.2 + pulse * 1.1;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= eRad) {
          const v = clamp(1.0 - d / eRad * 0.85 + pulse * 0.16, 0.08, 0.99);
          putPx(workCol, workOcc, sx1 + dx, sy1 + dy, sample(emberR, v, sx1 + dx, sy1 + dy, 0.05));
        }
      }
    }

    // Graceful curling opaque white incense smoke wisps rising upward & fading into puffs
    for (let i = 0; i < 66; i++) {
      const u = i / 65;
      const wy = sy1 - 5 - u * 60;
      const curl = Math.sin(u * 6.8 - ph * 2.0) * (3.0 + u * 16.0) + u * 12.0;
      const wx = sx1 + curl;
      if (u > 0.72 && Math.sin(i * 1.35 + ph * 2) > 0.25) continue;
      const rad = u < 0.22 ? 2.4 + u * 4 : (u < 0.72 ? 4.4 + Math.sin(u * 8) * 1.1 : 2.8);
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
        for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= rad) {
            const v = clamp(0.88 - (dx + dy) / rad * 0.24 - u * 0.16, 0.18, 0.99);
            putPx(workCol, workOcc, wx + dx, wy + dy, sample(smokeR, v, Math.round(wx + dx), Math.round(wy + dy), 0.07));
          }
        }
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y < 74 ? outSmoke : (y > 96 ? outD : outM);
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return incenseholder_hi;
},
function(){
const suncatcher_hi = (() => {
  // サンキャッチャー　12fps・48コマ
  const S = 160, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpC(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpC(src[k], src[k + 1], f - k);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sample(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const silverR = makeRamp(["#384666", "#6f86ad", "#afc2de", "#e6eef7", "#ffffff"], 12);
  const cryR = makeRamp(["#4972ab", "#7ab6e8", "#b3e1fa", "#def4ff", "#ffffff"], 14);
  const pink = hex("#ff88c4"), gold = hex("#ffe054"), mint = hex("#62f0d1"), white = hex("#ffffff");
  const outD = hex("#181f38"), outM = hex("#35476e");

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function setPx(x, y, col) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    workCol[i] = col;
    workOcc[i] = 1;
  }

  function drawBead(cx, cy, R, tint) {
    const ri = Math.ceil(R);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const u = dx / R, v = dy / R;
        const nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        let col = sample(cryR, clamp(0.28 + (-u * 0.45 - v * 0.5 + nz * 0.72) * 0.72, 0.08, 0.99), Math.round(cx + dx), Math.round(cy + dy), 0.05);
        if (dx > 0.5 && dy < 1.5 && d < R * 0.75) col = lerpC(col, tint, 0.58);
        if (dx < -1.5 && dy < -1.5 && d < R * 0.6) col = white;
        setPx(cx + dx, cy + dy, col);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    workCol.fill(0);
    workOcc.fill(0);

    const pivotX = 80, pivotY = 18;
    const swing = Math.sin(ph) * 0.125;
    const sx = Math.sin(swing), sy = Math.cos(swing);

    // Top silver jump ring
    for (let a = 0; a <= TAU; a += 0.2) {
      setPx(pivotX + Math.cos(a) * 5.0, pivotY + Math.sin(a) * 5.0, sample(silverR, Math.sin(a) < 0 ? 0.85 : 0.3, pivotX, pivotY, 0.04));
      setPx(pivotX + Math.cos(a) * 3.8, pivotY + Math.sin(a) * 3.8, silverR[9]);
    }

    // Fine silver chain descending smoothly
    for (let i = 5.5; i <= 68; i += 4.2) {
      const lx = pivotX + sx * i, ly = pivotY + sy * i;
      setPx(lx - 1.6, ly, silverR[7]);
      setPx(lx, ly - 1.0, silverR[10]);
      setPx(lx + 1.6, ly, silverR[3]);
      setPx(lx, ly + 1.0, silverR[5]);
    }

    // Two faceted crystal beads along chain
    drawBead(pivotX + sx * 33, pivotY + sy * 33, 8.2, gold);
    drawBead(pivotX + sx * 53, pivotY + sy * 53, 10.0, pink);

    // Ornate silver bail cap above crystal teardrop
    const capX = pivotX + sx * 68, capY = pivotY + sy * 68;
    for (let dy = 0; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        setPx(capX + dx, capY + dy, sample(silverR, 0.65 - dx * 0.09 - dy * 0.06, Math.round(capX + dx), Math.round(capY + dy), 0.04));
      }
    }

    // Large multi-faceted diamond-cut clear crystal teardrop prism (~62px tall)
    const dropCx = pivotX + sx * 101;
    const dropCy = pivotY + sy * 101;
    const ca = Math.cos(swing * 1.1), sa = Math.sin(swing * 1.1);
    const glintShift = Math.sin(ph * 2.0);

    for (let j = -31; j <= 31; j++) {
      const u = (j + 31) / 62;
      const hw = u < 0.62 ? (u / 0.62) * 24.5 : Math.cos(((u - 0.62) / 0.38) * Math.PI * 0.48) * 24.5;
      for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
        const px = dropCx + i * ca - j * sa;
        const py = dropCy + i * sa + j * ca;
        const ni = i / Math.max(1, hw);
        let v = 0.56;
        let tint = 0, ta = 0;
        // Bold crystalline diamond facet planes
        if (Math.abs(ni) > 0.78 || u > 0.90) {
          v = (ni > 0.2 || u > 0.85) ? 0.22 : 0.82;
        } else if (j > -16 && j < 14 && Math.abs(ni) < 0.44) {
          v = (ni < 0 && j < 0) ? 0.96 : 0.76;
          if (glintShift > 0.15 && ni > 0.04 && j > -6 && j < 8) { tint = pink; ta = 0.62; }
          else if (glintShift < -0.15 && ni < -0.04 && j > 2 && j < 13) { tint = mint; ta = 0.62; }
        } else if (ni < -0.22) {
          v = u < 0.55 ? 0.92 : 0.66;
          if (u >= 0.55) { tint = gold; ta = 0.55; }
        } else if (ni > 0.24) {
          v = u < 0.68 ? 0.28 : 0.58;
          if (u >= 0.68) { tint = mint; ta = 0.58; }
        }
        // Crisp internal facet ridge lines
        if (Math.abs(j - 5) < 1.3 && Math.abs(ni) < 0.76) v = 1.0;
        if (Math.abs(i + 0.5) < 1.0 && j > -24 && j < 24 && Math.abs(j - 5) >= 1.3) v = 0.26;
        let col = sample(cryR, v, Math.round(px), Math.round(py), 0.05);
        if (ta > 0) col = lerpC(col, tint, ta);
        setPx(px, py, col);
      }
    }

    // Two rainbow prism light motes popping smoothly outward & fading
    const motes = [
      { start: 38, dirX: -1, dirY: -0.35, color: pink, sub: gold },
      { start: 14, dirX:  1, dirY: -0.25, color: mint, sub: white },
    ];
    for (const m of motes) {
      const local = (t - m.start + N) % N;
      if (local < 22) {
        const u = local / 22;
        const dist = 28 + u * 26;
        const mx = Math.round(dropCx + m.dirX * dist);
        const my = Math.round(dropCy + m.dirY * dist - Math.sin(u * Math.PI) * 8.5);
        setPx(mx, my, white);
        if (u > 0.10 && u < 0.80) {
          for (let k = 1; k <= 3; k++) {
            setPx(mx - k, my, k === 1 ? white : m.color);
            setPx(mx + k, my, k === 1 ? white : m.color);
            setPx(mx, my - k, k === 1 ? white : m.sub);
            setPx(mx, my + k, k === 1 ? white : m.sub);
          }
        }
      }
    }

    // Secondary crisp sparkle glint on side of crystal
    if (Math.sin(ph) > 0.42) {
      const sx0 = Math.round(dropCx - 24), sy0 = Math.round(dropCy + 2);
      for (let k = -4; k <= 4; k++) {
        setPx(sx0 + k, sy0, Math.abs(k) <= 1 ? white : cryR[10]);
        setPx(sx0, sy0 + k, Math.abs(k) <= 1 ? white : cryR[10]);
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 98 ? outD : outM;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return suncatcher_hi;
}
]);
