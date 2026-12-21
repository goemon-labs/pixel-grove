window.pixelBatch("2301-hi",[
function(){
const aisparkle_hi = (() => {
  // AIスパークル　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    const r2 = c2 & 255, g2 = (c2 >> 8) & 255, b2 = (c2 >> 16) & 255;
    return rgb(
      Math.round(r1 + (r2 - r1) * k),
      Math.round(g1 + (g2 - g1) * k),
      Math.round(b1 + (b2 - b1) * k)
    );
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const a = Math.floor(f);
      const b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const ICE = hex("#dff7ff");
  const VIOLET_LIGHT = makeRamp([hex("#312188"), hex("#503cd6"), hex("#7865f4"), hex("#aa9aff"), hex("#ebe6ff")], 16);
  const VIOLET_DARK = makeRamp([hex("#1f1656"), hex("#32248f"), hex("#4d39c2"), hex("#6d57df"), hex("#9c8cff")], 16);
  const CYAN_LIGHT = makeRamp([hex("#1a5ab8"), hex("#2698ec"), hex("#4cc8ff"), hex("#9be9ff"), hex("#f2fcff")], 16);
  const CYAN_DARK = makeRamp([hex("#14398a"), hex("#1f64c2"), hex("#3294e6"), hex("#66c6ff"), hex("#b9eeff")], 16);
  const OUT_V = hex("#181242");
  const OUT_VL = hex("#3b2f8f");
  const OUT_B = hex("#122d6e");
  const OUT_BL = hex("#2878c4");

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);
  const gradBuf = new Uint8Array(S * S); // 0=violet side, 255=cyan side

  function drawStar4(cx, cy, rx, ry, pinch, flash, tiltBias) {
    const x0 = Math.max(4, Math.floor(cx - rx - 2));
    const x1 = Math.min(S - 5, Math.ceil(cx + rx + 2));
    const y0 = Math.max(4, Math.floor(cy - ry - 2));
    const y1 = Math.min(S - 5, Math.ceil(cy + ry + 2));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const ax = Math.abs(dx);
        const ay = Math.abs(dy);
        const d = Math.pow(ax, pinch) + Math.pow(ay, pinch);
        if (d > 1.0) continue;

        const r = Math.hypot(dx, dy);
        // Gradient from bottom-left blue-violet (0) to top-right cyan (1)
        const gBase = clamp(0.48 + dx * 0.44 - dy * 0.48 + (tiltBias ? 0.16 : 0), 0, 1);
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;

        // Sharp faceted crystal bevels: 8 triangular facets split by axes & diagonals
        const inUpper = dy < 0;
        const inLeft = dx < 0;
        const moreHoriz = ax > ay;
        let facetLit = 0.5;
        if (inUpper && inLeft) facetLit = moreHoriz ? 0.90 : 0.78;
        else if (inUpper && !inLeft) facetLit = moreHoriz ? 0.64 : 0.86;
        else if (!inUpper && inLeft) facetLit = moreHoriz ? 0.68 : 0.34;
        else facetLit = moreHoriz ? 0.20 : 0.38;

        // Smooth ridge bevel rounding inside each facet
        const distDiag = Math.abs(ax - ay);
        const ridgeAxis = Math.min(ax, ay);
        const edgeFade = 1 - Math.pow(d, 1.8) * 0.42;
        let shade = facetLit * edgeFade + (1 - r) * 0.24 + dither;
        if (distDiag < 0.055 && r > 0.12 && r < 0.72) shade += (inUpper || inLeft) ? 0.10 : -0.10;

        // Flash boosts brightness across star core & rays
        shade += flash * 0.26 * (1 - r * 0.6);

        const idx = y * S + x;
        const isLitSide = facetLit >= 0.55;
        let col;
        if (r < 0.18 + flash * 0.16 && d < 0.65) {
          col = WHITE;
        } else if (ridgeAxis < 0.055 + flash * 0.04 && r < 0.82) {
          col = (inUpper || inLeft || flash > 0.45) ? (r < 0.45 + flash * 0.25 ? WHITE : ICE) : mixCol(CYAN_LIGHT[11], WHITE, 0.45);
        } else if (d > 0.84 && !isLitSide) {
          col = gBase > 0.5 ? CYAN_DARK[1] : VIOLET_DARK[1];
        } else {
          const si = clamp(Math.floor(shade * 15), 0, 15);
          const vCol = isLitSide ? VIOLET_LIGHT[si] : VIOLET_DARK[si];
          const cCol = isLitSide ? CYAN_LIGHT[si] : CYAN_DARK[si];
          const gMix = clamp(gBase + (flash > 0.4 ? 0.18 * flash : 0) + dither * 0.8, 0, 1);
          col = mixCol(vCol, cCol, gMix);
        }

        // Crisp specular glint near upper-left bevel shoulder
        if (inUpper && inLeft && d > 0.25 && d < 0.60 && ridgeAxis > 0.06 && ridgeAxis < 0.16 && r < 0.52) {
          col = mixCol(col, WHITE, 0.55);
        }
        // Soft bloom flash wash at peak
        if (flash > 0.52 && d < 0.42) {
          col = r < 0.28 + flash * 0.12 ? WHITE : mixCol(col, ICE, 0.65);
        }
        if (flash > 0.65 && ridgeAxis < 0.075 && r < 0.90) {
          col = WHITE;
        }

        occ[idx] = 1;
        colBuf[idx] = col;
        gradBuf[idx] = Math.round(gBase * 255);
      }
    }
  }

  function plotDiamondGlint(cx, cy, r, cCore, cEdge) {
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let d = -r; d <= r; d++) {
      const col = Math.abs(d) <= Math.ceil(r * 0.45) ? cCore : cEdge;
      if (ix + d >= 3 && ix + d < S - 3 && iy >= 3 && iy < S - 3) {
        const i = iy * S + ix + d;
        if (!occ[i]) { occ[i] = 2; colBuf[i] = col; }
      }
      if (iy + d >= 3 && iy + d < S - 3 && ix >= 3 && ix < S - 3) {
        const i = (iy + d) * S + ix;
        if (!occ[i]) { occ[i] = 2; colBuf[i] = col; }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    occ.fill(0);
    colBuf.fill(0);
    data.fill(0);

    const swell = 0.5 + 0.5 * Math.sin(u + 0.9);
    const bigFlash = Math.pow(Math.max(0, Math.sin(u * 2 + 0.7)), 3);
    const bigRx = 48.0 + swell * 5.2;
    const bigRy = 52.0 + swell * 5.8;

    const s1Flash = Math.pow(Math.max(0, Math.cos(u * 2)), 2);
    const s2Flash = Math.pow(Math.max(0, -Math.cos(u * 2)), 2);
    const s1R = 19.5 + s1Flash * 5.0;
    const s2R = 12.8 + s2Flash * 4.4;

    drawStar4(65, 91, bigRx, bigRy, 0.57, bigFlash, false);
    drawStar4(122, 53, s1R, s1R + 2.2, 0.55, s1Flash, true);
    drawStar4(101, 29, s2R, s2R + 1.8, 0.55, s2Flash, true);

    // Subtle crisp sparkle dust around peak flashes
    if (bigFlash > 0.35) {
      plotDiamondGlint(34, 49, Math.round(3 + bigFlash * 3), WHITE, CYAN_LIGHT[11]);
      plotDiamondGlint(97, 128, Math.round(2 + bigFlash * 2), WHITE, CYAN_LIGHT[10]);
    }
    if (s1Flash > 0.55) {
      plotDiamondGlint(142, 34, 3, WHITE, CYAN_LIGHT[12]);
    }
    if (s2Flash > 0.55) {
      plotDiamondGlint(82, 18, 2, WHITE, CYAN_LIGHT[12]);
    }

    // Selective colored outline (violet on lower-left, sapphire-cyan on upper-right)
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) {
          data[i] = colBuf[i];
          continue;
        }
        let n = 0;
        if (occ[i - 1] === 1) n = i - 1;
        else if (occ[i + 1] === 1) n = i + 1;
        else if (occ[i - S] === 1) n = i - S;
        else if (occ[i + S] === 1) n = i + S;
        if (!n) continue;
        const g = gradBuf[n] / 255;
        const litEdge = (occ[i + 1] === 1 || occ[i + S] === 1) && (x + y < 185);
        data[i] = g > 0.52 ? (litEdge ? OUT_BL : OUT_B) : (litEdge ? OUT_VL : OUT_V);
      }
    }

    // Slightly firmer 1px outer shadow line underneath bottom-right slopes
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (!data[i] && y > 88 && occ[i - S] === 1 && !occ[i + S]) {
          data[i] = gradBuf[i - S] > 140 ? OUT_B : OUT_V;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return aisparkle_hi;
},
function(){
const aiagent_hi = (() => {
  // AIエージェント　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    const r2 = c2 & 255, g2 = (c2 >> 8) & 255, b2 = (c2 >> 16) & 255;
    return rgb(Math.round(r1 + (r2 - r1) * k), Math.round(g1 + (g2 - g1) * k), Math.round(b1 + (b2 - b1) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const a = Math.floor(f);
      const b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#111938");
  const OUT_M = hex("#26386c");
  const OUT_L = hex("#4d69a8");
  const OUT_BL = hex("#183c8a");
  const SHELL = makeRamp([hex("#6e84b0"), hex("#96aad0"), hex("#becee8"), hex("#dde7f8"), hex("#f3f7ff"), hex("#ffffff")], 16);
  const BLUE = makeRamp([hex("#123a9c"), hex("#1c62cc"), hex("#2e92f2"), hex("#62c4ff"), hex("#b6ecff"), hex("#ffffff")], 16);
  const VISOR = makeRamp([hex("#0b1128"), hex("#121d42"), hex("#1c2e60"), hex("#2a4482"), hex("#4769ad")], 12);
  const EYE = makeRamp([hex("#1068b8"), hex("#18a6eb"), hex("#48d4ff"), hex("#a2f2ff"), hex("#ffffff")], 12);

  // Pre-bake sculpted glossy robot head centered at (80, 96)
  const headW = 132, headH = 104, hCx = 66, hCy = 52;
  const headBuf = new Uint32Array(headW * headH);
  const headOcc = new Uint8Array(headW * headH);
  const earBuf = new Uint32Array(headW * headH);

  for (let y = 0; y < headH; y++) {
    for (let x = 0; x < headW; x++) {
      const i = y * headW + x;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;

      // Ear pods protruding left/right behind head
      const dEarL = rrSDF(x, y, 4, 37, 22, 68, 7);
      const dEarR = rrSDF(x, y, 110, 37, 128, 68, 7);
      const dEar = Math.min(dEarL, dEarR);
      if (dEar <= 0) {
        const ey = (y - 52) / 15.5;
        const ex = dEarL < dEarR ? (x - 13) / 9 : (x - 119) / 9;
        const lit = clamp(0.55 - ey * 0.52 - ex * 0.25 + dither, 0, 1);
        let c = BLUE[clamp(Math.floor(lit * 13), 0, 13)];
        if (Math.abs(y - 43) <= 2 && Math.abs(dEar) > 1.8) c = mixCol(c, WHITE, 0.45);
        if (dEar > -1.8) c = y < 52 ? BLUE[10] : BLUE[1];
        // Metallic collar ring right next to head
        if (dEarL < dEarR ? x >= 17 : x <= 115) c = mixCol(SHELL[ey < 0 ? 11 : 4], BLUE[8], 0.25);
        earBuf[i] = c;
      }

      // Main ceramic spherical-pill head
      const dx = (x - hCx) / 51.5;
      const dy = (y - hCy) / 43.0;
      const r = Math.hypot(dx, dy);
      if (r <= 1.0) {
        headOcc[i] = 1;
        const nz = Math.sqrt(Math.max(0.01, 1 - r * r * 0.94));
        const nx = dx * 0.97, ny = dy * 0.97;
        const diff = clamp(nx * -0.45 + ny * -0.60 + nz * 0.66, 0, 1);
        const rim = r > 0.80 && dy > 0.2 ? (r - 0.80) / 0.20 * 0.22 : 0; // cool sky bounce under chin
        const spec = Math.pow(clamp(nx * -0.35 + ny * -0.48 + nz * 0.80, 0, 1), 18);
        let val = 0.22 + diff * 0.68 + spec * 0.24 - (r > 0.88 ? (r - 0.88) * 1.4 : 0) + rim * 0.35 + dither;
        let col = SHELL[clamp(Math.floor(val * 15), 0, 15)];

        // Crisp glossy forehead oval reflection
        const hx = (x - 45) / 14.5, hy = (y - 25) / 6.8;
        const hd = Math.hypot(hx * 0.95 + hy * 0.3, hy * 1.05 - hx * 0.2);
        if (hd < 0.72) col = WHITE;
        else if (hd < 1.0) col = mixCol(col, WHITE, 0.55);

        // Recessed dark-navy rounded glass visor screen
        const dVis = rrSDF(x, y, 27, 30, 105, 72, 17);
        if (dVis <= 1.5 && dVis > 0) {
          col = y < 52 ? SHELL[2] : WHITE; // bright chin bevel right below visor!
        } else if (dVis <= 0) {
          if (dVis > -2.0) col = OUT_D;
          else {
            const vy = (y - 30) / 42;
            const vx = (x - 27) / 78;
            let vVal = 0.20 + (1 - vy) * 0.28 + Math.max(0, 1 - Math.abs(vx + vy - 0.65) * 4.5) * 0.22 + dither * 0.7;
            if (vy < 0.14) vVal -= 0.16; // top recessed shadow
            col = VISOR[clamp(Math.floor(vVal * 11), 0, 11)];
            // Subtle curved glass sheen streak across visor upper-left
            const gl = (x - 35) * 0.55 + (y - 35);
            if (gl > 6 && gl < 15 && y < 49 && x < 72 && dVis < -2.6) {
              col = mixCol(col, VISOR[11], 0.45);
            }
          }
        }
        headBuf[i] = col;
      }
    }
  }

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);
  const partBuf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    occ.fill(0);
    colBuf.fill(0);
    partBuf.fill(0);
    data.fill(0);

    const bob = Math.round(Math.sin(u) * 2.5);
    const hBob = Math.round(Math.sin(u + 0.6) * 2.0);
    const cx = 80;

    // 1. Floating blue glass halo ring above head (back half first)
    const haloCy = 31 + hBob;
    const hRx = 43.5, hRy = 12.2;
    const sparkAng = u + 2.2;
    const sc1 = Math.cos(sparkAng), ss1 = Math.sin(sparkAng);

    for (let y = haloCy - 18; y <= haloCy + 18; y++) {
      for (let x = 28; x <= 132; x++) {
        const dx = (x - cx) / hRx;
        const dy = (y - haloCy) / hRy;
        const ell = Math.hypot(dx, dy);
        if (ell < 0.72 || ell > 1.18) continue;
        const ang = Math.atan2(dy, dx);
        const dot1 = Math.cos(ang) * sc1 + Math.sin(ang) * ss1;
        const dot2 = -dot1;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
        // Tubular cross-section shading
        const tube = (ell - 0.95) / 0.23;
        const front = dy > 0;
        let val = (front ? 0.56 : 0.34) + (1 - Math.abs(tube)) * 0.28 - tube * 0.14 + dither;
        if (dot1 > 0.72) val += (dot1 - 0.72) / 0.28 * 0.45;
        else if (dot2 > 0.80) val += (dot2 - 0.80) / 0.20 * 0.24;
        const col = dot1 > 0.90 && Math.abs(tube) < 0.55 ? WHITE : BLUE[clamp(Math.floor(val * 15), 0, 15)];
        const idx = y * S + x;
        occ[idx] = 1;
        colBuf[idx] = col;
        partBuf[idx] = 2; // halo
      }
    }

    // 2. Stamp baked ears and ceramic head
    const ox = Math.round(cx - hCx);
    const oy = Math.round(95 + bob - hCy);
    for (let y = 0; y < headH; y++) {
      const ty = oy + y;
      if (ty < 2 || ty >= S - 2) continue;
      for (let x = 0; x < headW; x++) {
        const tx = ox + x;
        if (tx < 2 || tx >= S - 2) continue;
        const si = y * headW + x;
        const ti = ty * S + tx;
        if (earBuf[si]) {
          occ[ti] = 1;
          colBuf[ti] = earBuf[si];
          partBuf[ti] = 2;
        }
        if (headOcc[si]) {
          occ[ti] = 1;
          colBuf[ti] = headBuf[si];
          partBuf[ti] = 1;
        }
      }
    }

    // 3. Glowing cyan spherical orb eyes with blink & brighten pulse
    let eyeScaleY = 1.0;
    let eyeBright = 0;
    if (t >= 18 && t <= 23) {
      const bp = Math.abs(t - 20.5) / 2.5;
      eyeScaleY = 0.20 + 0.80 * bp;
    } else if (t >= 24 && t <= 34) {
      eyeBright = Math.sin(((t - 24) / 10) * Math.PI);
    }

    const eyeY = oy + 51;
    for (const ex of [ox + 48, ox + 84]) {
      const rx = 11.4, ry = 12.2 * eyeScaleY;
      for (let y = Math.floor(eyeY - ry - 5); y <= Math.ceil(eyeY + ry + 5); y++) {
        if (y < oy + 32 || y > oy + 70) continue;
        for (let x = Math.floor(ex - rx - 5); x <= Math.ceil(ex + rx + 5); x++) {
          const dx = (x - ex) / rx;
          const dy = (y - eyeY) / ry;
          const d = Math.hypot(dx, dy);
          const idx = y * S + x;
          if (d > 1.38) continue;
          if (d > 1.0) {
            // Subtle crisp radial cyan screen glow on dark visor
            const g = clamp(1 - (d - 1.0) / 0.38, 0, 1) * (0.45 + eyeBright * 0.35);
            if (g > 0.16 && partBuf[idx] === 1) {
              colBuf[idx] = mixCol(colBuf[idx], EYE[4], g * 0.55);
            }
            continue;
          }
          const val = clamp(0.95 - d * 0.62 + eyeBright * 0.45 + (-(dx + dy) * 0.18), 0, 1);
          let col = EYE[clamp(Math.floor(val * 11), 0, 11)];
          if (eyeBright > 0.3 && d < 0.72) col = WHITE;
          else if (d < 0.52) col = mixCol(EYE[9], WHITE, 0.7);
          if (eyeScaleY > 0.45 && Math.hypot(dx + 0.30, dy + 0.34) < 0.24) col = WHITE;
          colBuf[idx] = col;
        }
      }
    }

    // 4. Selective colored outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) {
          data[i] = colBuf[i];
          continue;
        }
        let n = 0;
        if (occ[i - 1]) n = i - 1;
        else if (occ[i + 1]) n = i + 1;
        else if (occ[i - S]) n = i - S;
        else if (occ[i + S]) n = i + S;
        if (!n) continue;
        if (partBuf[n] === 2) data[i] = y < 40 ? OUT_BL : OUT_D;
        else data[i] = y > oy + 78 ? OUT_D : (y < oy + 20 && x < cx + 20 ? OUT_L : OUT_M);
      }
    }
    // Slightly thicker bottom chin shadow edge
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (!data[i] && y > oy + 75 && occ[i - S] && !occ[i + S]) data[i] = OUT_D;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return aiagent_hi;
},
function(){
const chatbot_hi = (() => {
  // チャットボット　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    const r2 = c2 & 255, g2 = (c2 >> 8) & 255, b2 = (c2 >> 16) & 255;
    return rgb(Math.round(r1 + (r2 - r1) * k), Math.round(g1 + (g2 - g1) * k), Math.round(b1 + (b2 - b1) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const a = Math.floor(f);
      const b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function triDist(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    return !(((d1 < 0) || (d2 < 0) || (d3 < 0)) && ((d1 > 0) || (d2 > 0) || (d3 > 0)));
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0f1a42");
  const OUT_M = hex("#183278");
  const OUT_L = hex("#2f68c4");
  const BUBBLE = makeRamp([hex("#123694"), hex("#1c5bc2"), hex("#2c88ee"), hex("#54b8ff"), hex("#9ce0ff"), hex("#e4f7ff")], 16);
  const SHELL = makeRamp([hex("#7a90ba"), hex("#a4b6d8"), hex("#cbd8ee"), hex("#e6eefb"), hex("#f6f9ff"), hex("#ffffff")], 12);
  const VISOR = makeRamp([hex("#0e1836"), hex("#15244e"), hex("#20366c"), hex("#345394")], 8);
  const CYAN = makeRamp([hex("#1874c4"), hex("#2cb4f8"), hex("#6ce0ff"), hex("#c6f8ff"), hex("#ffffff")], 10);
  const DOT_OFF = hex("#475a86");

  // Pre-bake bubble body + mini white bot shell (relative to bob=0)
  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);
  const bodyBuf = new Uint32Array(S * S);
  const bodyOcc = new Uint8Array(S * S);

  const bx0 = 19, by0 = 26, bx1 = 140, by1 = 112, br = 26;
  const fx0 = 40, fy0 = 42, fx1 = 119, fy1 = 97, fr = 16;

  for (let y = by0 - 2; y <= by1 + 2; y++) {
    for (let x = bx0 - 2; x <= bx1 + 2; x++) {
      const i = y * S + x;
      const d = rrSDF(x, y, bx0, by0, bx1, by1, br);
      if (d > 0) continue;
      bodyOcc[i] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
      const nx = (x - 79) / 60, ny = (y - 69) / 43;
      let val = 0.56 - ny * 0.34 - nx * 0.14 + dither;
      if (d > -7.5) {
        if (y < 60) val += 0.24;
        else if (y > 96) val -= 0.30;
      }
      if (y > by1 - 10) val = 0.12 + (by1 - y) * 0.015;
      else if (y > by1 - 13) val += 0.20; // crisp lower lip highlight
      let col = BUBBLE[clamp(Math.floor(val * 15), 0, 15)];
      // Glossy top-left glass rim highlight
      if (y >= by0 + 3 && y <= by0 + 7 && x >= bx0 + 24 && x <= bx1 - 30) {
        col = mixCol(col, WHITE, y <= by0 + 5 ? 0.58 : 0.28);
      }

      // Soft contact shadow around mini bot face on bubble interior
      const df = rrSDF(x, y, fx0, fy0, fx1, fy1, fr);
      if (df > 0 && df < 5.5) col = mixCol(col, BUBBLE[0], (1 - df / 5.5) * 0.50);
      if (df <= 2.0 && df > 0) col = OUT_D;
      else if (df <= 0) {
        const fy = (y - fy0) / (fy1 - fy0);
        const fx = (x - fx0) / (fx1 - fx0);
        let fVal = 0.80 - fy * 0.36 - fx * 0.12 + dither * 0.7;
        if (df > -5 && fy > 0.65) fVal -= 0.26;
        if (y <= fy0 + 4 && x <= fx1 - 18) fVal = 1.0;
        col = SHELL[clamp(Math.floor(fVal * 11), 0, 11)];

        // Recessed dark electronic visor bar
        const dv = rrSDF(x, y, 49, 52, 110, 74, 8);
        if (dv <= 1.2 && dv > 0) col = fy < 0.4 ? SHELL[2] : WHITE;
        else if (dv <= 0) {
          if (dv > -1.6) col = OUT_D;
          else {
            const vVal = 0.25 + (1 - (y - 52) / 22) * 0.40 + dither * 0.5;
            col = VISOR[clamp(Math.floor(vVal * 7), 0, 7)];
          }
        }
      }
      // Small glowing antenna stub on top of mini face
      if (x >= 77 && x <= 82 && y >= fy0 - 8 && y <= fy0 + 1) {
        col = y <= fy0 - 4 ? (x <= 79 ? WHITE : CYAN[6]) : (x <= 79 ? CYAN[5] : CYAN[2]);
        if (x === 77 && y === fy0 - 8 || x === 82 && y === fy0 - 8) col = OUT_D;
      }
      bodyBuf[i] = col;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    const sway = Math.sin(u) * 4.2;
    const bob = Math.round(Math.sin(u * 2) * 1.6);

    occ.fill(0);
    colBuf.fill(0);
    data.fill(0);

    // 1. Speech bubble tail at lower-left pointing gently down-left
    const tipX = 34 + sway, tipY = 138 + bob;
    const tyStart = by1 - 12 + bob;
    for (let y = tyStart; y <= Math.ceil(tipY); y++) {
      for (let x = 22; x <= 74; x++) {
        if (!triDist(x, y, 38, tyStart, 68, tyStart, tipX, tipY)) continue;
        const p = (y - tyStart) / Math.max(1, tipY - tyStart);
        let val = 0.50 - p * 0.36;
        if (x < 45 + sway * 0.4) val += 0.20;
        const idx = y * S + x;
        occ[idx] = 1;
        colBuf[idx] = BUBBLE[clamp(Math.floor(val * 15), 0, 15)];
      }
    }

    // 2. Stamp main bubble + bot face with bob offset
    for (let y = by0 - 2; y <= by1 + 2; y++) {
      const ty = y + bob;
      if (ty < 2 || ty >= S - 2) continue;
      for (let x = bx0 - 2; x <= bx1 + 2; x++) {
        const si = y * S + x;
        if (!bodyOcc[si]) continue;
        const ti = ty * S + x;
        occ[ti] = 1;
        colBuf[ti] = bodyBuf[si];
      }
    }
    // Smoothly blend tail junction without flat dark bottom lip
    for (let y = by1 - 10 + bob; y <= by1 + 2 + bob; y++) {
      for (let x = 39; x <= 63; x++) {
        if (triDist(x, y, 39, tyStart, 65, tyStart, tipX, tipY)) {
          colBuf[y * S + x] = BUBBLE[y >= by1 - 2 + bob ? 2 : (x < 48 ? 6 : 4)];
        }
      }
    }

    // 3. Two bright cyan eyes inside visor
    const eyeBlink = (t >= 38 && t <= 41);
    const ey = 63 + bob;
    for (const ex of [64, 95]) {
      const ry = eyeBlink ? 1.8 : 5.8;
      for (let y = ey - 8; y <= ey + 8; y++) {
        for (let x = ex - 8; x <= ex + 8; x++) {
          const d = Math.hypot((x - ex) / 5.4, (y - ey) / ry);
          if (d > 1.35) continue;
          const idx = y * S + x;
          if (d > 1.0) {
            colBuf[idx] = mixCol(colBuf[idx], CYAN[4], (1 - (d - 1.0) / 0.35) * 0.45);
          } else {
            let col = d < 0.55 ? CYAN[8] : CYAN[5];
            if (!eyeBlink && Math.hypot(x - (ex - 1.6), y - (ey - 1.8)) < 1.8) col = WHITE;
            colBuf[idx] = col;
          }
        }
      }
    }

    // 4. Three mouth typing dots: light left -> center -> right, then clear
    const phase = (t + 14) % N;
    const dotY = 85 + bob;
    const dotXs = [61, 79, 97];
    for (let i = 0; i < 3; i++) {
      const start = i * 9;
      const lit = phase >= start && phase < 36;
      const peak = phase >= start && phase < start + 6;
      for (let y = dotY - 7; y <= dotY + 7; y++) {
        for (let x = dotXs[i] - 7; x <= dotXs[i] + 7; x++) {
          const d = Math.hypot(x - dotXs[i], y - dotY);
          if (d > 5.4) continue;
          let col;
          if (!lit) {
            col = d < 4.3 ? (y < dotY ? mixCol(DOT_OFF, WHITE, 0.22) : DOT_OFF) : mixCol(DOT_OFF, OUT_D, 0.35);
          } else if (peak) {
            col = d < 2.3 ? WHITE : (d < 4.1 ? CYAN[6] : CYAN[2]);
          } else {
            col = d < 2.1 ? CYAN[7] : (d < 4.0 ? CYAN[4] : CYAN[1]);
          }
          colBuf[y * S + x] = col;
        }
      }
    }

    // 5. Selective colored outline
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = colBuf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > by1 - 6 + bob ? OUT_D : (y < by0 + 28 + bob && x < 110 ? OUT_L : OUT_M);
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (!data[i] && y > by1 - 4 + bob && occ[i - S] && !occ[i + S]) data[i] = OUT_D;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chatbot_hi;
},
function(){
const promptbox_hi = (() => {
  // プロンプト入力　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    const r2 = c2 & 255, g2 = (c2 >> 8) & 255, b2 = (c2 >> 16) & 255;
    return rgb(Math.round(r1 + (r2 - r1) * k), Math.round(g1 + (g2 - g1) * k), Math.round(b1 + (b2 - b1) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const a = Math.floor(f);
      const b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#090d1f");
  const OUT_M = hex("#182144");
  const OUT_L = hex("#3a4c84");
  const CASING = makeRamp([hex("#121833"), hex("#1c264c"), hex("#2c3c72"), hex("#4860a0"), hex("#748ec8"), hex("#b2c8f0")], 14);
  const SCREEN = makeRamp([hex("#0a1026"), hex("#101938"), hex("#16234c"), hex("#203266")], 8);
  const CYAN = makeRamp([hex("#1462bc"), hex("#24a8f2"), hex("#62d8ff"), hex("#c2f6ff"), hex("#ffffff")], 12);
  const BLUE = makeRamp([hex("#123a98"), hex("#1e62cc"), hex("#3294f4"), hex("#68c4ff"), hex("#c4edff"), hex("#ffffff")], 14);
  const LINE_DIM = hex("#22345f");

  // Pre-bake machined dark-navy prompt box & inner recessed obsidian glass screen
  const baseBuf = new Uint32Array(S * S);
  const occ = new Uint8Array(S * S);
  const x0 = 12, y0 = 42, x1 = 148, y1 = 117, r = 24;
  const ix0 = 21, iy0 = 51, ix1 = 138, iy1 = 105, ir = 16;

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const d = rrSDF(x, y, x0, y0, x1, y1, r);
      if (d > 0) continue;
      const i = y * S + x;
      occ[i] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
      let val = 0.44 - ((y - y0) / (y1 - y0)) * 0.30 + dither;
      if (d > -6.5) {
        if (y < 64) val = 0.72 + (1 - Math.abs(d + 2.5) / 4) * 0.20;
        else if (y > 96) val = 0.08 + (y1 - y) * 0.008;
      }
      if (y >= y0 + 2 && y <= y0 + 4 && x >= x0 + 22 && x <= x1 - 28) val = 0.94;
      if (y >= y1 - 8 && y <= y1 - 6 && x >= x0 + 20 && x <= x1 - 20) val = 0.62;
      let col = CASING[clamp(Math.floor(val * 13), 0, 13)];

      // Recessed inner screen
      const di = rrSDF(x, y, ix0, iy0, ix1, iy1, ir);
      if (di <= 1.6 && di > 0) col = y < 78 ? OUT_D : CASING[9];
      else if (di <= 0) {
        if (di > -1.8) col = OUT_D;
        else {
          const sv = 0.28 + ((y - iy0) / (iy1 - iy0)) * 0.38 - (y < iy0 + 8 ? 0.20 : 0) - (x < ix0 + 8 ? 0.14 : 0) + dither * 0.6;
          col = SCREEN[clamp(Math.floor(sv * 7), 0, 7)];
          // Diagonal subtle glass sheen
          const gl = (x - 32) * 0.42 + (y - 52);
          if (gl > 10 && gl < 22 && di < -2.2) col = mixCol(col, CASING[7], 0.22);
        }
      }
      baseBuf[i] = col;
    }
  }

  // Add subtle faint horizontal placeholder line in center screen
  for (let y = 76; y <= 79; y++) {
    for (let x = 66; x <= 93; x++) {
      baseBuf[y * S + x] = y === 76 ? mixCol(LINE_DIM, CASING[6], 0.25) : LINE_DIM;
    }
  }

  // Apply selective outline around baked casing
  const outlineBuf = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (occ[i]) { outlineBuf[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        outlineBuf[i] = y > 95 ? OUT_D : (y < 60 ? OUT_L : OUT_M);
      }
    }
  }
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      if (!outlineBuf[i] && y > 98 && occ[i - S] && !occ[i + S]) outlineBuf[i] = OUT_D;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    data.set(outlineBuf);

    // 1. Left glowing cyan 4-point sparkle star
    const stPulse = 0.5 + 0.5 * Math.sin(u * 2 + 0.5);
    const stCx = 43.5, stCy = 78.0;
    const stR = 16.0 + stPulse * 2.6;
    for (let y = 58; y <= 98; y++) {
      for (let x = 24; x <= 63; x++) {
        const dx = (x - stCx) / stR;
        const dy = (y - stCy) / (stR + 1.5);
        const d = Math.pow(Math.abs(dx), 0.56) + Math.pow(Math.abs(dy), 0.56);
        if (d > 1.35) continue;
        const i = y * S + x;
        if (d > 1.0) {
          const g = clamp(1 - (d - 1.0) / 0.35, 0, 1) * (0.35 + stPulse * 0.25);
          data[i] = mixCol(data[i], CYAN[5], g * 0.45);
          continue;
        }
        const rNorm = Math.hypot(dx, dy);
        if (rNorm < 0.25 + stPulse * 0.14) data[i] = WHITE;
        else {
          const lit = clamp(0.65 - (dx * 0.38 + dy * 0.45) + stPulse * 0.18, 0, 1);
          data[i] = CYAN[clamp(Math.floor(lit * 11), 0, 11)];
        }
      }
    }

    // 2. Crisp blinking white vertical text caret
    const caretOn = (t < 17) || (t >= 25 && t < 41);
    const caretDim = (t === 16 || t === 40);
    if (caretOn) {
      const cx = 73;
      const cMain = caretDim ? CASING[10] : WHITE;
      const cEdge = caretDim ? CASING[8] : CYAN[7];
      for (let y = 61; y <= 95; y++) {
        data[y * S + cx] = cMain;
        data[y * S + cx + 1] = cMain;
        data[y * S + cx + 2] = cMain;
        data[y * S + cx + 3] = y > 90 ? cEdge : cMain;
      }
      // Subtle crisp thin caret tip ticks so it reads as a text cursor, not letter "I"
      for (let x = cx - 1; x <= cx + 4; x++) {
        data[61 * S + x] = cEdge;
        data[95 * S + x] = cEdge;
      }
    }

    // 3. Right glossy blue send button with bouncing white arrow
    let pushX = 0;
    let btnFlash = 0;
    if (t >= 10 && t <= 19) {
      const p = Math.sin(((t - 10) / 9) * Math.PI);
      pushX = Math.round(p * 5.2);
      btnFlash = p;
    }
    const bx0 = 98, by0 = 56, bx1 = 133, by1 = 100;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const d = rrSDF(x, y, bx0, by0, bx1, by1, 10);
        if (d > 1.2) continue;
        const i = y * S + x;
        if (d > 0) { data[i] = OUT_D; continue; }
        let val = 0.52 - ((y - by0) / (by1 - by0)) * 0.34 + btnFlash * 0.22;
        if (y <= by0 + 4) val += 0.24;
        if (y >= by1 - 6) val -= 0.28;
        data[i] = BLUE[clamp(Math.floor(val * 13), 0, 13)];
      }
    }

    // Crisp beveled right-pointing arrow bouncing right
    const ax = 107 + pushX;
    const ay = 78;
    for (let y = ay - 11; y <= ay + 11; y++) {
      for (let x = ax; x <= Math.min(135, ax + 18); x++) {
        const rx = x - ax, ry = Math.abs(y - ay);
        const inShaft = rx >= 0 && rx <= 11 && ry <= 3;
        const inHead = rx >= 7 && rx <= 17 && ry <= Math.max(0, 17 - rx);
        if (!inShaft && !inHead) continue;
        const col = y > ay + 2 ? mixCol(WHITE, BLUE[9], 0.55) : WHITE;
        data[y * S + x] = col;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return promptbox_hi;
},
function(){
const workflowbranch_hi = (() => {
  // ワークフロー分岐　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    const r2 = c2 & 255, g2 = (c2 >> 8) & 255, b2 = (c2 >> 16) & 255;
    return rgb(Math.round(r1 + (r2 - r1) * k), Math.round(g1 + (g2 - g1) * k), Math.round(b1 + (b2 - b1) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const a = Math.floor(f);
      const b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0c1a2e");
  const OUT_B = hex("#183c82");
  const OUT_G = hex("#0d4628");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const GREEN = makeRamp([hex("#0b4626"), hex("#157e44"), hex("#24b862"), hex("#54e488"), hex("#aefac2"), hex("#ffffff")], 16);
  const CYAN_HALO = hex("#8cf2ff");

  function sampleBranch(u, topSign) {
    if (u <= 0.42) {
      const p = u / 0.42;
      return [40 + p * 38, 79];
    }
    const p = (u - 0.42) / 0.58;
    const x0 = 78, y0 = 79;
    const x1 = 96, y1 = 79;
    const x2 = 94, y2 = 79 + topSign * 39;
    const x3 = 120, y3 = 79 + topSign * 39;
    const ip = 1 - p;
    return [
      ip * ip * ip * x0 + 3 * ip * ip * p * x1 + 3 * ip * p * p * x2 + p * p * p * x3,
      ip * ip * ip * y0 + 3 * ip * ip * p * y1 + 3 * ip * p * p * y2 + p * p * p * y3
    ];
  }

  // Pre-bake base cylindrical emerald pipes + collar
  const pipeOcc = new Uint8Array(S * S);
  const pipeCol = new Uint32Array(S * S);
  const pipePart = new Uint8Array(S * S); // 1=blue, 2=green

  function bakePipe(topSign) {
    const r = 7.4;
    for (let i = 0; i <= 180; i++) {
      const [px, py] = sampleBranch(i / 180, topSign);
      for (let y = Math.floor(py - r); y <= Math.ceil(py + r); y++) {
        for (let x = Math.floor(px - r); x <= Math.ceil(px + r); x++) {
          const dy = y - py, d = Math.hypot(x - px, dy);
          if (d > r) continue;
          const idx = y * S + x;
          const val = clamp(0.56 - (dy / r) * 0.44 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05, 0, 1);
          pipeOcc[idx] = 1;
          pipeCol[idx] = GREEN[clamp(Math.floor(val * 13), 0, 13)];
          pipePart[idx] = 2;
        }
      }
    }
  }
  bakePipe(-1);
  bakePipe(1);
  // Metallic-emerald junction collar at split point
  for (let y = 68; y <= 90; y++) {
    for (let x = 66; x <= 88; x++) {
      const dx = x - 77, dy = y - 79, d = Math.hypot(dx, dy);
      if (d > 10.6) continue;
      const i = y * S + x;
      const lit = clamp(0.52 - (dx * 0.35 + dy * 0.65) / 10.6, 0, 1);
      pipeOcc[i] = 1;
      pipeCol[i] = GREEN[clamp(Math.floor(lit * 14), 0, 14)];
      pipePart[i] = 2;
    }
  }

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);
  const partBuf = new Uint8Array(S * S);

  function stampNode(cx, cy, rad, ramp, part, glow) {
    for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) {
      for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
        const dx = (x - cx) / rad, dy = (y - cy) / rad;
        const r = Math.hypot(dx, dy);
        if (r > 1.0) continue;
        const i = y * S + x;
        const nz = Math.sqrt(Math.max(0.01, 1 - r * r * 0.94));
        const diff = clamp(dx * -0.45 + dy * -0.60 + nz * 0.66, 0, 1);
        const spec = Math.pow(clamp(dx * -0.35 + dy * -0.48 + nz * 0.80, 0, 1), 16);
        let val = 0.14 + diff * 0.66 + spec * 0.30 + (r > 0.85 ? -0.18 : 0) + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
        let col = ramp[clamp(Math.floor(val * 15), 0, 15)];
        if (glow > 0.18) {
          if (r < 0.35 + glow * 0.28) col = WHITE;
          else if (r < 0.78) col = mixCol(col, ramp[13], glow * 0.85);
        } else if (Math.hypot(dx + 0.34, dy + 0.36) < 0.20) {
          col = WHITE;
        }
        occ[i] = 1;
        colBuf[i] = col;
        partBuf[i] = part;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 26) % N) / N;
    occ.set(pipeOcc);
    colBuf.set(pipeCol);
    partBuf.set(pipePart);
    data.fill(0);

    let leftGlow = 0, rightGlow = 0;
    if (p < 0.16) leftGlow = 1 - p / 0.16;
    if (p >= 0.70 && p < 0.96) rightGlow = Math.sin(((p - 0.70) / 0.26) * Math.PI);

    // Traveling glowing white energy comet splitting cleanly down both branches
    if (p >= 0.04 && p <= 0.76) {
      const u = Math.min(1, (p - 0.04) / 0.70);
      const signs = u > 0.42 ? [-1, 1] : [-1];
      for (const sgn of signs) {
        for (let lag = 0; lag < 16; lag++) {
          const lu = Math.max(0, u - lag * 0.011);
          const [px, py] = sampleBranch(lu, sgn);
          const rad = lag < 4 ? 5.8 : lag < 9 ? 4.4 : 3.2;
          const col = lag < 5 ? WHITE : lag < 10 ? GREEN[12] : CYAN_HALO;
          for (let y = Math.floor(py - rad); y <= Math.ceil(py + rad); y++) {
            for (let x = Math.floor(px - rad); x <= Math.ceil(px + rad); x++) {
              const i = y * S + x;
              if (Math.hypot(x - px, y - py) <= rad && occ[i]) colBuf[i] = col;
            }
          }
        }
      }
    }

    // Crisp sparkle ring ticks expanding around both right nodes upon arrival
    if (rightGlow > 0.30) {
      for (const cy of [40, 118]) {
        const rr = 23 + (1 - rightGlow) * 7.5;
        for (let a = 0; a < 12; a++) {
          const ang = (a / 12) * Math.PI * 2;
          const rx = Math.round(122 + Math.cos(ang) * rr);
          const ry = Math.round(cy + Math.sin(ang) * rr);
          if (rx >= 4 && rx < S - 4 && ry >= 4 && ry < S - 4) {
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
              if (Math.abs(dx) + Math.abs(dy) <= 1) {
                const i = (ry + dy) * S + rx + dx;
                if (!occ[i]) { occ[i] = 2; colBuf[i] = dx === 0 && dy === 0 ? WHITE : GREEN[11]; }
              }
            }
          }
        }
      }
    }

    stampNode(37, 79, 22.5, BLUE, 1, leftGlow);
    stampNode(122, 40, 19.5, GREEN, 2, rightGlow);
    stampNode(122, 118, 19.5, GREEN, 2, rightGlow);

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = colBuf[i]; continue; }
        let n = 0;
        if (occ[i - 1] === 1) n = i - 1;
        else if (occ[i + 1] === 1) n = i + 1;
        else if (occ[i - S] === 1) n = i - S;
        else if (occ[i + S] === 1) n = i + S;
        if (!n) continue;
        data[i] = y > 100 ? OUT_D : (partBuf[n] === 1 ? OUT_B : OUT_G);
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!data[i] && y > 86 && occ[i - S] === 1 && !occ[i + S]) data[i] = OUT_D;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return workflowbranch_hi;
},
function(){
const workflowloop_hi = (() => {
  // 自動ループ処理　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    const r2 = c2 & 255, g2 = (c2 >> 8) & 255, b2 = (c2 >> 16) & 255;
    return rgb(Math.round(r1 + (r2 - r1) * k), Math.round(g1 + (g2 - g1) * k), Math.round(b1 + (b2 - b1) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const a = Math.floor(f);
      const b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0c1836");
  const OUT_M = hex("#163478");
  const OUT_L = hex("#2f68c8");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const CYAN = makeRamp([hex("#125ca6"), hex("#1e98dc"), hex("#54d0ff"), hex("#b6f2ff"), hex("#ffffff")], 12);

  function topArc(u) {
    const ang = Math.PI + u * Math.PI;
    return [79 + Math.cos(ang) * 45, 65 + Math.sin(ang) * 35];
  }
  function botArc(u) {
    const ang = u * Math.PI;
    return [79 + Math.cos(ang) * 45, 93 + Math.sin(ang) * 35];
  }

  // Pre-bake both glossy tubular arc arrows
  const arcOcc = new Uint8Array(S * S);
  const arcCol = new Uint32Array(S * S);

  function bakeArc(isTop) {
    const fn = isTop ? topArc : botArc;
    const r = 7.2;
    for (let i = 0; i <= 160; i++) {
      const u = (i / 160) * 0.80;
      const [px, py] = fn(u);
      for (let y = Math.floor(py - r); y <= Math.ceil(py + r); y++) {
        for (let x = Math.floor(px - r); x <= Math.ceil(px + r); x++) {
          const dy = y - py, d = Math.hypot(x - px, dy);
          if (d > r) continue;
          const idx = y * S + x;
          const val = clamp(0.55 - (dy / r) * 0.44 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05, 0, 1);
          arcOcc[idx] = 1;
          arcCol[idx] = CYAN[clamp(Math.floor(val * 10), 0, 10)];
        }
      }
    }
    const tip = fn(0.95), prev = fn(0.74);
    const vx = tip[0] - prev[0], vy = tip[1] - prev[1];
    const len = Math.hypot(vx, vy) || 1;
    const ux = vx / len, uy = vy / len, nx = -uy, ny = ux;
    for (let dy = -22; dy <= 22; dy++) {
      for (let dx = -22; dx <= 22; dx++) {
        const px = Math.round(prev[0] + dx), py = Math.round(prev[1] + dy);
        const along = (px - prev[0]) * ux + (py - prev[1]) * uy;
        const perp = (px - prev[0]) * nx + (py - prev[1]) * ny;
        if (along < 0 || along > len) continue;
        const hw = (1 - along / len) * 15.2;
        if (Math.abs(perp) <= hw) {
          const idx = py * S + px;
          const val = clamp(0.56 - (perp / 14) * 0.42 + (bayer[py & 3][px & 3] / 16 - 0.5) * 0.05, 0, 1);
          arcOcc[idx] = 1;
          arcCol[idx] = BLUE[clamp(Math.floor(val * 14), 0, 14)];
        }
      }
    }
  }
  bakeArc(true);
  bakeArc(false);

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);

  function stampNode(cx, cy, rad, glow) {
    for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) {
      for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
        const dx = (x - cx) / rad, dy = (y - cy) / rad;
        const r = Math.hypot(dx, dy);
        if (r > 1.0) continue;
        const i = y * S + x;
        const nz = Math.sqrt(Math.max(0.01, 1 - r * r * 0.94));
        const diff = clamp(dx * -0.45 + dy * -0.60 + nz * 0.66, 0, 1);
        const spec = Math.pow(clamp(dx * -0.35 + dy * -0.48 + nz * 0.80, 0, 1), 16);
        let val = 0.14 + diff * 0.66 + spec * 0.30 + (r > 0.86 ? -0.18 : 0) + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
        let col = BLUE[clamp(Math.floor(val * 15), 0, 15)];
        if (glow > 0.18) {
          if (r < 0.36 + glow * 0.28) col = WHITE;
          else if (r < 0.78) col = mixCol(col, CYAN[9], glow * 0.85);
        } else if (Math.hypot(dx + 0.32, dy + 0.34) < 0.22) {
          col = WHITE;
        }
        occ[i] = 1;
        colBuf[i] = col;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 10) % N) / N;
    occ.set(arcOcc);
    colBuf.set(arcCol);
    data.fill(0);

    // Orbiting white energy comet with glowing cyan trail
    for (let lag = 0; lag < 22; lag++) {
      const lp = (p - lag * 0.010 + 1) % 1;
      const pt = lp < 0.5 ? topArc(lp * 2) : botArc((lp - 0.5) * 2);
      const rad = lag < 5 ? 6.0 : lag < 12 ? 4.6 : 3.2;
      const col = lag < 6 ? WHITE : lag < 13 ? CYAN[9] : CYAN[6];
      for (let y = Math.floor(pt[1] - rad); y <= Math.ceil(pt[1] + rad); y++) {
        for (let x = Math.floor(pt[0] - rad); x <= Math.ceil(pt[0] + rad); x++) {
          const i = y * S + x;
          if (Math.hypot(x - pt[0], y - pt[1]) <= rad && occ[i]) colBuf[i] = col;
        }
      }
    }

    const dRight = Math.min(Math.abs(p - 0.5), 1 - Math.abs(p - 0.5));
    const dLeft = Math.min(p, 1 - p);
    stampNode(34, 79, 21.8, dLeft < 0.14 ? 1 - dLeft / 0.14 : 0);
    stampNode(124, 79, 21.8, dRight < 0.14 ? 1 - dRight / 0.14 : 0);

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = colBuf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 96 ? OUT_D : (y < 52 ? OUT_L : OUT_M);
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!data[i] && y > 94 && occ[i - S] && !occ[i + S]) data[i] = OUT_D;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return workflowloop_hi;
},
function(){
const apiconnect_hi = (() => {
  // API接続　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    const r2 = c2 & 255, g2 = (c2 >> 8) & 255, b2 = (c2 >> 16) & 255;
    return rgb(Math.round(r1 + (r2 - r1) * k), Math.round(g1 + (g2 - g1) * k), Math.round(b1 + (b2 - b1) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const a = Math.floor(f);
      const b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const GOLD = hex("#ffda58");
  const GOLD_L = hex("#fff5b8");
  const OUT_D = hex("#0f1930");
  const OUT_B = hex("#183c82");
  const OUT_G = hex("#0d4628");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const GREEN = makeRamp([hex("#0b4626"), hex("#157e44"), hex("#24b862"), hex("#54e488"), hex("#aefac2"), hex("#ffffff")], 16);
  const METAL = makeRamp([hex("#46536e"), hex("#6e7e9e"), hex("#9cacca"), hex("#cbd6ea"), hex("#eef4ff"), hex("#ffffff")], 12);

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);
  const partBuf = new Uint8Array(S * S);

  function fillMetal(x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const v = clamp(0.75 - ((y - y0) / Math.max(1, y1 - y0)) * 0.62, 0, 1);
        const i = y * S + x;
        occ[i] = 1; colBuf[i] = METAL[Math.floor(v * 11)]; partBuf[i] = 3;
      }
    }
  }

  function plotSpark(x0, y0, x1, y1, thick, col) {
    const steps = 16;
    for (let k = 0; k <= steps; k++) {
      const px = Math.round(x0 + (x1 - x0) * k / steps);
      const py = Math.round(y0 + (y1 - y0) * k / steps);
      for (let dy = -thick; dy <= thick; dy++) {
        for (let dx = -thick; dx <= thick; dx++) {
          const tx = px + dx, ty = py + dy;
          if (tx >= 4 && tx < S - 4 && ty >= 4 && ty < S - 4 && Math.abs(dx) + Math.abs(dy) <= thick) {
            const i = ty * S + tx;
            occ[i] = 2; colBuf[i] = dx === 0 && dy === 0 ? WHITE : col;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;
    occ.fill(0); colBuf.fill(0); partBuf.fill(0); data.fill(0);

    let gap = 0, spark = 0;
    if (p < 0.30) gap = 10;
    else if (p < 0.42) gap = Math.round(10 * (1 - (p - 0.30) / 0.12));
    else if (p < 0.72) {
      gap = 0;
      if (p < 0.62) spark = Math.sin(((p - 0.42) / 0.20) * Math.PI);
    } else gap = Math.round(10 * Math.min(1, (p - 0.72) / 0.18));

    const midX = 79, cy = 80;

    // 1. Left blue plug + cord + prongs
    const px1 = midX - gap - 4;
    const px0 = px1 - 38;
    const cLeft = Math.max(15, px0 - 17);
    for (let y = cy - 8; y <= cy + 8; y++) {
      for (let x = cLeft; x <= px0 + 3; x++) {
        const v = clamp(0.68 - ((y - (cy - 8)) / 16) * 0.56, 0, 1);
        const i = y * S + x; occ[i] = 1; colBuf[i] = BLUE[Math.floor(v * 13)]; partBuf[i] = 1;
      }
    }
    for (let y = cy - 26; y <= cy + 26; y++) {
      for (let x = px0; x <= px1; x++) {
        const d = rrSDF(x, y, px0, cy - 26, px1 + 12, cy + 26, 16);
        if (d > 0) continue;
        const i = y * S + x;
        const ny = (y - cy) / 26;
        let v = 0.54 - ny * 0.36 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
        if (y <= cy - 19) v += 0.26;
        if (y >= cy + 17) v -= 0.28;
        let col = BLUE[clamp(Math.floor(v * 15), 0, 15)];
        if (y >= cy - 22 && y <= cy - 18 && x >= px0 + 14 && x <= px1 - 6) col = mixCol(col, WHITE, 0.52);
        occ[i] = 1; colBuf[i] = col; partBuf[i] = 1;
      }
    }
    fillMetal(px1 + 1, cy - 26, px1 + 5, cy + 26);
    const prongLen = gap > 0 ? 12 : 4;
    for (const py of [cy - 14, cy + 7]) fillMetal(px1 + 5, py, px1 + 5 + prongLen, py + 7);

    // 2. Right green socket + cord + collar
    const sx0 = midX + gap + 6;
    const sx1 = sx0 + 38;
    const cRight = Math.min(S - 16, sx1 + 16);
    for (let y = cy - 8; y <= cy + 8; y++) {
      for (let x = sx1 - 3; x <= cRight; x++) {
        const v = clamp(0.68 - ((y - (cy - 8)) / 16) * 0.56, 0, 1);
        const i = y * S + x; occ[i] = 1; colBuf[i] = GREEN[Math.floor(v * 13)]; partBuf[i] = 2;
      }
    }
    for (let y = cy - 28; y <= cy + 28; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const d = rrSDF(x, y, sx0 - 12, cy - 28, sx1, cy + 28, 16);
        if (d > 0) continue;
        const i = y * S + x;
        const ny = (y - cy) / 28;
        let v = 0.54 - ny * 0.36 + (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
        if (y <= cy - 21) v += 0.26;
        if (y >= cy + 19) v -= 0.28;
        let col = GREEN[clamp(Math.floor(v * 15), 0, 15)];
        if (y >= cy - 24 && y <= cy - 20 && x >= sx0 + 6 && x <= sx1 - 14) col = mixCol(col, WHITE, 0.52);
        occ[i] = 1; colBuf[i] = col; partBuf[i] = 2;
      }
    }
    fillMetal(sx0 - 4, cy - 28, sx0, cy + 28);
    if (gap > 0) {
      for (const py of [cy - 14, cy + 7]) {
        for (let y = py; y <= py + 7; y++) for (let x = sx0 - 4; x <= sx0 + 2; x++) colBuf[y * S + x] = OUT_D;
      }
    }

    // 3. Snap energy seam & radiating electric sparks up and down
    if (gap === 0 && spark > 0.08) {
      for (let y = cy - 29; y <= cy + 29; y++) {
        for (let x = midX - 2; x <= midX + 3; x++) {
          const d = Math.abs(x - (midX + 0.5));
          const i = y * S + x;
          occ[i] = 2;
          colBuf[i] = d <= 1.0 ? WHITE : (spark > 0.45 ? GOLD_L : GOLD);
        }
      }
      const dist = 36 + Math.round((1 - spark) * 14);
      for (const sgn of [-1, 1]) {
        const sy = cy + sgn * dist;
        if (sy > 12 && sy < S - 12) {
          plotSpark(midX, sy - sgn * 4, midX, sy + sgn * 9, 2, GOLD);
          plotSpark(midX - 10, sy + sgn * 1, midX - 20, sy + sgn * 8, 1, GOLD_L);
          plotSpark(midX + 10, sy + sgn * 1, midX + 20, sy + sgn * 8, 1, GOLD_L);
        }
      }
    } else if (gap > 0) {
      plotSpark(midX, cy - 3, midX, cy + 3, 1, GOLD);
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = colBuf[i]; continue; }
        let n = 0;
        if (occ[i - 1] === 1) n = i - 1;
        else if (occ[i + 1] === 1) n = i + 1;
        else if (occ[i - S] === 1) n = i - S;
        else if (occ[i + S] === 1) n = i + S;
        if (!n) continue;
        data[i] = y > 95 ? OUT_D : (partBuf[n] === 1 ? OUT_B : partBuf[n] === 2 ? OUT_G : OUT_D);
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!data[i] && y > 98 && occ[i - S] === 1 && !occ[i + S]) data[i] = OUT_D;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return apiconnect_hi;
},
function(){
const pluginmodule_hi = (() => {
  // プラグイン拡張　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    const r2 = c2 & 255, g2 = (c2 >> 8) & 255, b2 = (c2 >> 16) & 255;
    return rgb(Math.round(r1 + (r2 - r1) * k), Math.round(g1 + (g2 - g1) * k), Math.round(b1 + (b2 - b1) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const a = Math.floor(f);
      const b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rrSDF(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const bx = (x1 - x0) * 0.5 - r, by = (y1 - y0) * 0.5 - r;
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0d1628");
  const OUT_B = hex("#183c82");
  const OUT_G = hex("#0d4628");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const GREEN = makeRamp([hex("#0b4626"), hex("#157e44"), hex("#24b862"), hex("#54e488"), hex("#aefac2"), hex("#ffffff")], 16);
  const METAL = makeRamp([hex("#323e58"), hex("#5b6b8c"), hex("#8c9eba"), hex("#c4d0e4"), hex("#eef4ff")], 10);
  const LED_OFF = makeRamp([hex("#0d3624"), hex("#185a3a"), hex("#2d8658"), hex("#66bc86")], 8);
  const LED_ON = makeRamp([hex("#168e4a"), hex("#38e47c"), hex("#9cffb8"), hex("#f2fff4"), hex("#ffffff")], 10);

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);
  const partBuf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 22) % N) / N;
    occ.fill(0); colBuf.fill(0); partBuf.fill(0); data.fill(0);

    let gap = 0, ledGlow = 0;
    if (p < 0.24) gap = 12;
    else if (p < 0.38) gap = Math.round(12 * (1 - (p - 0.24) / 0.14));
    else if (p < 0.72) {
      gap = 0;
      ledGlow = Math.sin(((p - 0.38) / 0.34) * Math.PI);
    } else gap = Math.round(12 * Math.min(1, (p - 0.72) / 0.18));

    const cy = 92;
    const y0 = 52, y1 = 130;

    // 1. Top status LED lamp on chrome pedestal
    const lampCx = 80, lampCy = 35;
    for (let y = 41; y <= 53; y++) {
      for (let x = 68; x <= 92; x++) {
        const v = clamp(0.75 - Math.abs(x - 75) / 22, 0, 1);
        const i = y * S + x;
        occ[i] = 1; colBuf[i] = METAL[Math.floor(v * 9)]; partBuf[i] = 3;
      }
    }
    for (let y = 18; y <= 44; y++) {
      for (let x = 64; x <= 96; x++) {
        const dx = (x - lampCx) / 13.0, dy = (y - lampCy) / 13.8;
        const r = Math.hypot(dx, dy);
        if (r > 1.0) continue;
        const i = y * S + x;
        occ[i] = 1; partBuf[i] = 2;
        if (ledGlow > 0.18) {
          const val = clamp(1.0 - r * 0.72 + ledGlow * 0.35, 0, 1);
          colBuf[i] = r < 0.40 + ledGlow * 0.24 ? WHITE : LED_ON[clamp(Math.floor(val * 9), 0, 9)];
        } else {
          const val = clamp(0.62 - (dx * 0.35 + dy * 0.65) * 0.48, 0, 1);
          colBuf[i] = Math.hypot(dx + 0.32, dy + 0.34) < 0.22 ? WHITE : LED_OFF[clamp(Math.floor(val * 7), 0, 7)];
        }
      }
    }
    // Crisp light rays around active LED
    if (ledGlow > 0.32) {
      const rays = [[-1, 0], [1, 0], [0, -1], [-0.72, -0.70], [0.72, -0.70]];
      for (const [rx, ry] of rays) {
        const r0 = 18, r1 = 23 + Math.round(ledGlow * 4);
        for (let rr = r0; rr <= r1; rr++) {
          const px = Math.round(lampCx + rx * rr), py = Math.round(lampCy + ry * rr);
          if (px >= 4 && px < S - 4 && py >= 4 && py < S - 4) {
            const i = py * S + px;
            occ[i] = 2; colBuf[i] = rr < r0 + 3 ? WHITE : LED_ON[5];
            if (rr < r0 + 4 && py + 1 < S - 4) { occ[i + S] = 2; colBuf[i + S] = LED_ON[4]; }
          }
        }
      }
    }

    // 2. Right green female puzzle block with circular left notch cutout
    const gx0 = 78 + Math.ceil(gap * 0.5);
    const gx1 = gx0 + 54;
    const notchCx = gx0 + 6, notchR = 17.5;
    for (let y = y0; y <= y1; y++) {
      for (let x = gx0; x <= gx1; x++) {
        const d = rrSDF(x, y, gx0, y0, gx1, y1, 12);
        if (d > 0) continue;
        const dn = Math.hypot(x - notchCx, y - cy);
        if (dn < notchR && x < gx0 + 22) continue;
        const i = y * S + x;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
        let v = 0.54 - ((y - y0) / (y1 - y0)) * 0.36 + dither;
        if (y <= y0 + 6) v += 0.24;
        if (y >= y1 - 8) v -= 0.26;
        if (x >= gx1 - 6) v -= 0.18;
        if (dn < notchR + 3.8 && x < gx0 + 24) v += y < cy ? -0.26 : 0.22;
        let col = GREEN[clamp(Math.floor(v * 15), 0, 15)];
        if (y >= y0 + 3 && y <= y0 + 6 && x >= gx0 + 10 && x <= gx1 - 14) col = mixCol(col, WHITE, 0.45);
        occ[i] = 1; colBuf[i] = col; partBuf[i] = 2;
      }
    }

    // 3. Left blue male puzzle block with circular right knob tab
    const bx1 = 73 - Math.floor(gap * 0.5);
    const bx0 = bx1 - 50;
    const tabCx = bx1 + 8.5, tabR = 14.6;
    for (let y = y0; y <= y1; y++) {
      for (let x = bx0; x <= bx1 + 26; x++) {
        const dBody = rrSDF(x, y, bx0, y0, bx1, y1, 12);
        const inNeck = x >= bx1 - 4 && x <= bx1 + 6 && Math.abs(y - cy) <= 8.5;
        const dKnob = Math.hypot(x - tabCx, y - cy) - tabR;
        if (dBody > 0 && !inNeck && dKnob > 0) continue;
        const i = y * S + x;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
        let v = 0.56 - ((y - y0) / (y1 - y0)) * 0.36 + dither;
        if (dBody <= 0) {
          if (y <= y0 + 6) v += 0.24;
          if (x <= bx0 + 5) v += 0.14;
          if (y >= y1 - 8) v -= 0.26;
        }
        if (dKnob <= 0 && dBody > 0) {
          const lit = -((x - tabCx) * 0.38 + (y - cy) * 0.72) / tabR;
          v = 0.48 + lit * 0.42 + dither;
        }
        let col = BLUE[clamp(Math.floor(v * 15), 0, 15)];
        if (dBody <= 0 && y >= y0 + 3 && y <= y0 + 6 && x >= bx0 + 12 && x <= bx1 - 10) col = mixCol(col, WHITE, 0.48);
        occ[i] = 1; colBuf[i] = col; partBuf[i] = 1;

        // Crisp dark inner seam when interlocked
        if (gap === 0 && dBody > 0 && (dKnob <= 0 || inNeck)) {
          if (Math.hypot(x + 1 - tabCx, y - cy) > tabR && x > bx1 + 2) colBuf[i + 1] = OUT_D;
          if (Math.hypot(x + 2 - tabCx, y - cy) > tabR && x > bx1 + 3) colBuf[i + 2] = OUT_D;
        }
      }
    }
    if (gap === 0) {
      for (let y = y0 + 2; y <= y1 - 2; y++) {
        if (Math.abs(y - cy) > 15.5) {
          colBuf[y * S + bx1 + 1] = OUT_D;
          colBuf[y * S + bx1 + 2] = OUT_D;
        }
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = colBuf[i]; continue; }
        let n = 0;
        if (occ[i - 1] === 1) n = i - 1;
        else if (occ[i + 1] === 1) n = i + 1;
        else if (occ[i - S] === 1) n = i - S;
        else if (occ[i + S] === 1) n = i + S;
        if (!n) continue;
        data[i] = y > 112 ? OUT_D : (partBuf[n] === 1 ? OUT_B : partBuf[n] === 2 ? OUT_G : OUT_D);
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!data[i] && y > 118 && occ[i - S] === 1 && !occ[i + S]) data[i] = OUT_D;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pluginmodule_hi;
},
function(){
const toolbridge_hi = (() => {
  // ツール連携　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    const r2 = c2 & 255, g2 = (c2 >> 8) & 255, b2 = (c2 >> 16) & 255;
    return rgb(Math.round(r1 + (r2 - r1) * k), Math.round(g1 + (g2 - g1) * k), Math.round(b1 + (b2 - b1) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const a = Math.floor(f);
      const b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#0d172c");
  const OUT_B = hex("#183c82");
  const OUT_G = hex("#0d4628");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const GREEN = makeRamp([hex("#0b4626"), hex("#157e44"), hex("#24b862"), hex("#54e488"), hex("#aefac2"), hex("#ffffff")], 16);
  const CYAN = makeRamp([hex("#105ea8"), hex("#24a8ee"), hex("#62dcff"), hex("#ccf8ff"), hex("#ffffff")], 12);

  function arcPt(u) {
    return [47 + u * 66, 61 - Math.sin(u * Math.PI) * 34];
  }

  // Pre-bake cyan arc bridge + right green spanner wrench
  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const basePart = new Uint8Array(S * S);

  for (let i = 0; i <= 140; i++) {
    const [px, py] = arcPt(i / 140);
    for (let y = Math.floor(py - 5.5); y <= Math.ceil(py + 5.5); y++) {
      for (let x = Math.floor(px - 5.5); x <= Math.ceil(px + 5.5); x++) {
        const dy = y - py, d = Math.hypot(x - px, dy);
        if (d > 5.5) continue;
        const idx = y * S + x;
        const v = clamp(0.54 - (dy / 5.5) * 0.44, 0, 1);
        baseOcc[idx] = 1; baseCol[idx] = CYAN[clamp(Math.floor(v * 9), 0, 9)]; basePart[idx] = 3;
      }
    }
  }
  for (const eu of [0, 1]) {
    const [ax, ay] = arcPt(eu);
    for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) {
      const r = Math.hypot(dx, dy) / 7.4;
      if (r > 1.0) continue;
      const i = Math.round(ay + dy) * S + Math.round(ax + dx);
      const lit = clamp(0.58 - (dx * 0.4 + dy * 0.6) / 7.4, 0, 1);
      baseOcc[i] = 1;
      baseCol[i] = Math.hypot(dx + 2.2, dy + 2.2) < 2 ? WHITE : CYAN[clamp(Math.floor(lit * 10), 0, 10)];
      basePart[i] = 3;
    }
  }

  // Sculpted angled green open-end spanner centered at (113, 99)
  const wCx = 113, wCy = 99;
  const ca = Math.cos(0.72), sa = Math.sin(0.72);
  for (let y = wCy - 40; y <= wCy + 40; y++) {
    for (let x = wCx - 38; x <= wCx + 38; x++) {
      const rx = x - wCx, ry = y - wCy;
      const lx = rx * ca - ry * sa;
      const ly = rx * sa + ry * ca;
      const inShaft = Math.abs(ly) <= 8.8 && lx >= -24 && lx <= 28;
      const inEndCap = Math.hypot(lx - 27, ly) <= 10.2;
      const inHead = Math.hypot(lx + 22.5, ly) <= 19.8;
      const inJaw = lx < -23.5 && Math.abs(ly) <= 7.8;
      const inJawBase = Math.hypot(lx + 24.5, ly) <= 7.8;
      if ((!inShaft && !inEndCap && !inHead) || inJaw || inJawBase) continue;
      const i = y * S + x;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
      let v = 0.54 - (rx * 0.35 + ry * 0.62) / 34 + dither;
      if (ly < -3.5) v += 0.22;
      else if (ly > 4.5) v -= 0.24;
      if (inShaft && Math.abs(ly) <= 2.8 && lx > -10 && lx < 19) v = 0.16; // recessed wrench groove
      if (inShaft && Math.abs(ly + 2.8) <= 0.9 && lx > -10 && lx < 19) v = 0.72;
      baseOcc[i] = 1; baseCol[i] = GREEN[clamp(Math.floor(v * 15), 0, 15)]; basePart[i] = 2;
    }
  }

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);
  const partBuf = new Uint8Array(S * S);

  function drawGear(cx, cy, ang) {
    const outerR = 32.5, innerR = 23.0, holeR = 9.8;
    for (let y = Math.floor(cy - 35); y <= Math.ceil(cy + 35); y++) {
      for (let x = Math.floor(cx - 35); x <= Math.ceil(cx + 35); x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r < holeR || r > outerR) continue;
        const a = Math.atan2(dy, dx) + ang;
        const wave = Math.cos(a * 8);
        const toothR = wave > 0.08 ? outerR : (wave < -0.15 ? innerR : innerR + ((wave + 0.15) / 0.23) * (outerR - innerR));
        if (r > toothR) continue;
        const i = y * S + x;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
        let v = 0.52 - (dx * 0.42 + dy * 0.68) / outerR * 0.48 + dither;
        // Machined inner recessed ring track
        if (r > 13.8 && r < 19.2) v -= 0.16;
        else if (r >= 19.2 && r < 21.0) v += 0.18;
        // Inner axle hole rim bevel
        if (r < holeR + 2.6) v = dy < 0 ? 0.12 : 0.72;
        if (r > toothR - 2.0 && dy < 0) v += 0.18;
        occ[i] = 1; colBuf[i] = BLUE[clamp(Math.floor(v * 15), 0, 15)]; partBuf[i] = 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    occ.set(baseOcc); colBuf.set(baseCol); partBuf.set(basePart); data.fill(0);

    // Traveling glowing white energy bead gliding back and forth along cyan arc
    const beadU = 0.5 + 0.45 * Math.sin(u);
    const dir = Math.cos(u) >= 0 ? -1 : 1;
    for (let lag = 0; lag < 14; lag++) {
      const lu = Math.max(0.02, Math.min(0.98, beadU + dir * lag * 0.014));
      const [px, py] = arcPt(lu);
      const rad = lag < 4 ? 6.5 : lag < 8 ? 5.0 : 3.4;
      const col = lag < 5 ? WHITE : lag < 9 ? CYAN[9] : CYAN[6];
      for (let y = Math.floor(py - rad); y <= Math.ceil(py + rad); y++) {
        for (let x = Math.floor(px - rad); x <= Math.ceil(px + rad); x++) {
          if (Math.hypot(x - px, y - py) <= rad) {
            const i = y * S + x;
            occ[i] = 1; colBuf[i] = col; partBuf[i] = 3;
          }
        }
      }
    }

    drawGear(47, 99, Math.sin(u) * 0.45);

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = colBuf[i]; continue; }
        let n = 0;
        if (occ[i - 1]) n = i - 1;
        else if (occ[i + 1]) n = i + 1;
        else if (occ[i - S]) n = i - S;
        else if (occ[i + S]) n = i + S;
        if (!n) continue;
        data[i] = y > 106 ? OUT_D : (partBuf[n] === 1 ? OUT_B : partBuf[n] === 2 ? OUT_G : OUT_B);
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!data[i] && y > 108 && occ[i - S] && !occ[i + S]) data[i] = OUT_D;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toolbridge_hi;
},
function(){
const eventhook_hi = (() => {
  // イベント通知連携　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixCol(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    const r2 = c2 & 255, g2 = (c2 >> 8) & 255, b2 = (c2 >> 16) & 255;
    return rgb(Math.round(r1 + (r2 - r1) * k), Math.round(g1 + (g2 - g1) * k), Math.round(b1 + (b2 - b1) * k));
  }
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const a = Math.floor(f);
      const b = Math.min(stops.length - 1, a + 1);
      out[i] = mixCol(stops[a], stops[b], f - a);
    }
    return out;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const WHITE = hex("#ffffff");
  const OUT_D = hex("#10142a");
  const OUT_B = hex("#183c82");
  const BLUE = makeRamp([hex("#123694"), hex("#1c5fc8"), hex("#2e92f2"), hex("#66c2ff"), hex("#c2edff"), hex("#ffffff")], 16);
  const GOLD = makeRamp([hex("#7a3a08"), hex("#be6c10"), hex("#eeaa20"), hex("#ffda4a"), hex("#fff2a2"), hex("#ffffff")], 14);
  const WIRE_OFF = hex("#36486c");
  const WIRE_ON = hex("#58c6ff");

  const boltPts = [[52, 33], [71, 33], [56, 71], [80, 71], [38, 127], [52, 87], [31, 87]];
  const boltMask = new Uint8Array(S * S);
  for (let y = 28; y <= 132; y++) {
    for (let x = 26; x <= 86; x++) {
      if (pointInPoly(x, y, boltPts)) boltMask[y * S + x] = 1;
    }
  }

  // Pre-bake base blue ring + geometry masks
  const cx = 55.5, cy = 80.0, rOut = 37.2, rIn = 24.0;
  const ringOcc = new Uint8Array(S * S);
  const ringCol = new Uint32Array(S * S);
  for (let y = 40; y <= 120; y++) {
    for (let x = 16; x <= 95; x++) {
      const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
      if (r < rIn || r > rOut) continue;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
      const tube = (r - (rOut + rIn) * 0.5) / ((rOut - rIn) * 0.5);
      const lit = clamp(0.50 - (dx * 0.38 + dy * 0.62) / rOut * 0.52 + (1 - tube * tube) * 0.22 + dither, 0, 1);
      ringOcc[y * S + x] = 1;
      ringCol[y * S + x] = BLUE[clamp(Math.floor(lit * 15), 0, 15)];
    }
  }

  const occ = new Uint8Array(S * S);
  const colBuf = new Uint32Array(S * S);

  function stampLine(x0, y0, x1, y1, r, col) {
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps, px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u;
      for (let y = Math.floor(py - r); y <= Math.ceil(py + r); y++) {
        for (let x = Math.floor(px - r); x <= Math.ceil(px + r); x++) {
          const d = Math.hypot(x - px, y - py);
          if (d <= r) {
            const idx = y * S + x;
            occ[idx] = 1;
            colBuf[idx] = y < py - 1 ? mixCol(col, WHITE, 0.32) : (y > py + 1.5 ? mixCol(col, OUT_D, 0.30) : col);
          }
        }
      }
    }
  }

  const dotPos = [[127, 40], [134, 80], [127, 120]];
  const dotStarts = [0.16, 0.28, 0.40];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = ((t + 8) % N) / N;
    occ.fill(0); colBuf.fill(0); data.fill(0);

    const boltFlash = p < 0.25 ? Math.sin((p / 0.25) * Math.PI) : 0;

    // 1. Fan-out wires to three output nodes
    for (let i = 0; i < 3; i++) {
      const lit = p >= dotStarts[i] && p < 0.78;
      stampLine(80, 80, dotPos[i][0], dotPos[i][1], 4.2, lit ? WIRE_ON : WIRE_OFF);
    }

    // 2. Blue torus ring (back half)
    for (let i = 0; i < S * S; i++) {
      if (ringOcc[i]) { occ[i] = 1; colBuf[i] = ringCol[i]; }
    }

    // 3. Sculpted golden lightning bolt threading through ring
    for (let y = 28; y <= 132; y++) {
      for (let x = 26; x <= 86; x++) {
        const i = y * S + x;
        if (!boltMask[i]) continue;
        // Thin dark separation border where bolt crosses ring
        for (const off of [-1, 1, -S, S, -2, 2]) {
          const ni = i + off;
          if (!boltMask[ni] && ringOcc[ni]) colBuf[ni] = OUT_D;
        }
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.04;
        let v = 0.72 - ((y - 33) / 94) * 0.42 - ((x - 52) / 60) * 0.24 + dither;
        if (boltFlash > 0.35 && y < 78) v += 0.32 * boltFlash;
        if (y > 106) v -= 0.22;
        if (x > 68 && y < 78) v -= 0.25;
        let col = GOLD[clamp(Math.floor(v * 13), 0, 13)];
        if (boltFlash > 0.55 && x >= 44 && x <= 63 && y >= 50 && y <= 90) col = WHITE;
        else if (y < 48 && x < 60 && v > 0.78) col = mixCol(col, WHITE, 0.55);
        occ[i] = 1; colBuf[i] = col;
      }
    }

    // 4. Lower-right front arc overlap so bolt truly threads INSIDE the ring
    for (let y = 92; y <= 118; y++) {
      for (let x = 52; x <= 91; x++) {
        const i = y * S + x;
        if (!ringOcc[i]) continue;
        if (x - cx > 0 && y - cy > 14) colBuf[i] = ringCol[i];
      }
    }

    // 5. Three glossy spherical output nodes lighting top -> middle -> bottom
    for (let k = 0; k < 3; k++) {
      const [dxC, dyC] = dotPos[k];
      const st = dotStarts[k];
      const lit = p >= st && p < 0.78;
      const peak = p >= st && p < st + 0.14;
      const rad = 13.4;
      for (let y = Math.floor(dyC - rad); y <= Math.ceil(dyC + rad); y++) {
        for (let x = Math.floor(dxC - rad); x <= Math.ceil(dxC + rad); x++) {
          const dx = (x - dxC) / rad, dy = (y - dyC) / rad, r = Math.hypot(dx, dy);
          if (r > 1.0) continue;
          const i = y * S + x;
          let col;
          if (lit) {
            if (peak) col = r < 0.50 ? WHITE : (r < 0.78 ? GOLD[11] : GOLD[7]);
            else col = r < 0.42 ? WHITE : (r < 0.72 ? WIRE_ON : BLUE[9]);
          } else {
            const nz = Math.sqrt(Math.max(0.01, 1 - r * r * 0.94));
            const diff = clamp(dx * -0.45 + dy * -0.60 + nz * 0.66, 0, 1);
            col = BLUE[clamp(Math.floor((0.18 + diff * 0.72) * 14), 0, 14)];
            if (Math.hypot(dx + 0.32, dy + 0.34) < 0.22) col = WHITE;
          }
          occ[i] = 1; colBuf[i] = col;
        }
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = colBuf[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = y > 98 ? OUT_D : OUT_B;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!data[i] && y > 105 && occ[i - S] && !occ[i + S]) data[i] = OUT_D;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return eventhook_hi;
}
]);
