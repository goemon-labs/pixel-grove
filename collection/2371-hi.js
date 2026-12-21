window.pixelBatch("2371-hi",[
function(){
const modalpopup_hi = (() => {
  // ポップアップ窓　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#10162b"), outL: hex("#354a7e"), white: hex("#ffffff"),
    bkOut: hex("#6c7a98"), bkLo: hex("#8f9fba"), bkMid: hex("#b2bfd6"), bkHi: hex("#cdd7e8"),
    shad: hex("#49587a"),
    mFaceLo: hex("#b4c5de"), mFaceMid: hex("#e0eaf8"), mFaceHi: hex("#f7faff"),
    hdr: [hex("#133586"), hex("#1f5cc8"), hex("#3a8ef2"), hex("#8ad0ff")],
    barD: hex("#94a9cc"), barL: hex("#bccce6"),
    dotD: hex("#d98b14"), dotM: hex("#ffcb48"), dotHi: hex("#fff7ba")
  };

  function sdfRR(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const qy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }

  // Pre-render pale-gray dimmed rear backdrop frame (x=16..143, y=20..138 -> 128px = 80.0% occ)
  const bx0 = 16, by0 = 20, bx1 = 143, by1 = 138;
  const bgBuf = new Uint32Array(size * size);
  for (let y = by0 - 2; y <= by1 + 2; y++) {
    for (let x = bx0 - 2; x <= bx1 + 2; x++) {
      const d = sdfRR(x, y, bx0, by0, bx1, by1, 11.5);
      if (d > 1.4) continue;
      const idx = y * size + x;
      if (d > 0) {
        bgBuf[idx] = y < 60 ? P.bkLo : P.bkOut;
        continue;
      }
      const dither = bayer[y & 3][x & 3] / 16;
      let col = y <= by0 + 16 ? P.bkLo : (y >= by1 - 6 ? P.bkLo : (y <= by0 + 2 || x <= bx0 + 2 ? P.bkHi : P.bkMid));
      if (y === by0 + 17) col = P.bkOut;
      // Subtle dimmed top bar pips & background skeleton rows
      if (Math.hypot(x - 28, y - 28) < 3.0 || Math.hypot(x - 39, y - 28) < 3.0) col = P.bkHi;
      if (sdfRR(x, y, 28, 46, 78, 52, 2.2) <= 0 || sdfRR(x, y, 28, 114, 86, 120, 2.2) <= 0) {
        col = dither > 0.3 ? P.bkHi : P.bkMid;
      }
      bgBuf[idx] = col;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pop = 0.5 + 0.5 * Math.cos(ph); // frame=0 proudly popped forward!
    data.set(bgBuf);

    const hw = Math.round(38 + pop * 11); // width 77..99
    const hh = Math.round(28 + pop * 8.5); // height 57..74
    const mx0 = 80 - hw, mx1 = 79 + hw;
    const my0 = 80 - hh, my1 = 79 + hh;
    const hdrBot = my0 + 19;

    // Soft cast drop shadow beneath modal on rear backdrop
    const sh = Math.round(5 + pop * 5);
    for (let y = my0 + sh; y <= my1 + sh; y++) {
      for (let x = mx0 + sh; x <= mx1 + sh; x++) {
        if (x < bx0 + 3 || x > bx1 - 3 || y < by0 + 3 || y > by1 - 3) continue;
        const d = sdfRR(x, y, mx0 + sh, my0 + sh, mx1 + sh, my1 + sh, 9.5);
        if (d <= 0) {
          const dither = bayer[y & 3][x & 3] / 16;
          if (d < -3.0 || dither > 0.4) {
            data[y * size + x] = mixC(data[y * size + x], P.shad, d < -3.5 ? 0.68 : 0.42);
          }
        }
      }
    }

    // Foreground glossy white popup panel with blue header band
    for (let y = my0 - 2; y <= my1 + 2; y++) {
      for (let x = mx0 - 2; x <= mx1 + 2; x++) {
        const d = sdfRR(x, y, mx0, my0, mx1, my1, 9.5);
        if (d > 1.55) continue;
        const idx = y * size + x;
        if (d > 0) {
          data[idx] = y < my0 + 24 ? P.outL : P.outD;
          continue;
        }
        const dither = bayer[y & 3][x & 3] / 16;
        let col;
        if (y <= hdrBot) {
          const hv = clamp(0.75 - ((y - my0) / 19) * 0.56 - ((x - mx0) / (mx1 - mx0)) * 0.14, 0, 1);
          col = P.hdr[clamp(Math.round((hv + (dither - 0.5) * 0.12) * 3), 0, 3)];
          if (y <= my0 + 2) col = P.hdr[3];
          else if (y === hdrBot) col = P.outD;
          else if (y === hdrBot - 1) col = P.hdr[0];
          // Glossy diagonal sheen stripe across blue header
          const st = (x - mx0) + (y - my0) * 1.4;
          if (st > 20 && st < 36 && y < hdrBot - 1) col = mixC(col, P.white, 0.35);
        } else {
          const fv = clamp((y - hdrBot) / Math.max(1, my1 - hdrBot), 0, 1);
          col = fv < 0.25 ? P.mFaceHi : (fv > 0.85 + (dither - 0.5) * 0.12 ? P.mFaceLo : P.mFaceMid);
          if (y >= my1 - 5.5) col = P.mFaceLo;
          else if (x <= mx0 + 2.5) col = P.white;
          else if (x >= mx1 - 2.5) col = P.mFaceLo;

          // Abstract horizontal bars + bottom-right blue action pill (no text)
          const rY = y - hdrBot;
          if (sdfRR(x, y, mx0 + 12, hdrBot + 10, mx1 - 16, hdrBot + 16, 2.8) <= 0) {
            col = rY <= 12 ? P.barL : P.barD;
          } else if (sdfRR(x, y, mx0 + 12, hdrBot + 22, mx1 - 28, hdrBot + 28, 2.8) <= 0) {
            col = rY <= 24 ? P.barL : P.barD;
          } else if (sdfRR(x, y, mx1 - 34, my1 - 20, mx1 - 11, my1 - 10, 4.2) <= 0) {
            col = y <= my1 - 18 ? P.hdr[3] : (y >= my1 - 12 ? P.hdr[0] : P.hdr[2]);
          }
        }
        data[idx] = col;
      }
    }

    // Glowing small dot at upper-right of blue header band
    const dxC = mx1 - 11, dyC = my0 + 9;
    const dotR = 3.6 + pop * 1.1;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= dotR) {
          data[(dyC + dy) * size + (dxC + dx)] = pop > 0.55 || d < 1.8 ? P.white : (d < dotR - 1 ? P.dotHi : P.dotM);
        }
      }
    }
    if (pop > 0.65) {
      const sp = Math.round(3 + (pop - 0.65) * 10);
      for (let i = -sp; i <= sp; i++) {
        const c = Math.abs(i) <= 2 ? P.white : P.dotHi;
        if (dxC + i < size - 8) data[dyC * size + dxC + i] = c;
        if (dyC + i > 8) data[(dyC + i) * size + dxC] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return modalpopup_hi;
},
function(){
const tooltipbubble_hi = (() => {
  // 補足ツールチップ　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(u) { const c = clamp(u, 0, 1); return c * c * (3 - 2 * c); }

  const P = {
    outD: hex("#0c1020"), outL: hex("#354776"), white: hex("#ffffff"),
    n: [hex("#10162d"), hex("#172145"), hex("#22305e"), hex("#324580"), hex("#4c65ab"), hex("#7c96d8")],
    barD: hex("#8fa4c8"), barM: hex("#cbd9ef"), barL: hex("#f0f5fc"),
    shRim: hex("#94a9cc"), shCore: hex("#6179a6")
  };

  function sdfRR(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const qy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }

  function sdfTri(px, py, ax, ay, bx, by, cx, cy) {
    const e0x = bx - ax, e0y = by - ay, e1x = cx - bx, e1y = cy - by, e2x = ax - cx, e2y = ay - cy;
    const v0x = px - ax, v0y = py - ay, v1x = px - bx, v1y = py - by, v2x = px - cx, v2y = py - cy;
    const t0 = clamp((v0x * e0x + v0y * e0y) / (e0x * e0x + e0y * e0y), 0, 1);
    const t1 = clamp((v1x * e1x + v1y * e1y) / (e1x * e1x + e1y * e1y), 0, 1);
    const t2 = clamp((v2x * e2x + v2y * e2y) / (e2x * e2x + e2y * e2y), 0, 1);
    const d0 = Math.hypot(v0x - e0x * t0, v0y - e0y * t0);
    const d1 = Math.hypot(v1x - e1x * t1, v1y - e1y * t1);
    const d2 = Math.hypot(v2x - e2x * t2, v2y - e2y * t2);
    const s = Math.sign(e0x * e2y - e0y * e2x);
    const o = Math.min(
      Math.min(d0, d1, d2),
      Infinity
    );
    const inside = s * (v0x * e0y - v0y * e0x) >= 0 &&
                   s * (v1x * e1y - v1y * e1x) >= 0 &&
                   s * (v2x * e2y - v2y * e2x) >= 0;
    return inside ? -o : o;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Frame 0 shows bubble lifted with both crisp white bars fully visible!
    const u = ((t / N) + 0.56) % 1;
    data.fill(0);

    let flt = 0, bar1 = 0, bar2 = 0;
    if (u < 0.25) {
      flt = ease(u / 0.25);
      bar1 = ease((u - 0.08) / 0.16);
    } else if (u < 0.72) {
      flt = 1 + Math.sin((u - 0.25) / 0.47 * Math.PI) * 0.18;
      bar1 = 1;
      bar2 = ease((u - 0.26) / 0.18);
    } else {
      const k = 1 - ease((u - 0.72) / 0.28);
      flt = k; bar1 = k; bar2 = k;
    }

    const lift = Math.round(flt * 13);
    const x0 = 18, x1 = 141; // 124px wide = 77.5% occ
    const y0 = 42 - lift;
    const y1 = 98 - lift;

    // Subtle ground contact ellipse shadow below pointer tail
    const shRx = Math.round(22 - flt * 5.5);
    const shRy = 4.2;
    for (let y = 124; y <= 134; y++) {
      for (let x = 80 - shRx; x <= 80 + shRx; x++) {
        const nd = Math.hypot((x - 80) / shRx, (y - 129) / shRy);
        if (nd <= 1.0) {
          const dither = bayer[y & 3][x & 3] / 16;
          if (nd < 0.55) data[y * size + x] = P.shCore;
          else if (nd < 0.85 || dither > 0.45) data[y * size + x] = P.shRim;
        }
      }
    }

    // Main horizontal deep-navy bubble + downward centered triangular foot (smooth union SDF!)
    for (let y = y0 - 2; y <= y1 + 20; y++) {
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        const dBox = sdfRR(x, y, x0, y0, x1, y1, 13.5);
        const dTri = sdfTri(x, y, 64, y1 - 3, 96, y1 - 3, 80, y1 + 16);
        const d = Math.min(dBox, dTri);
        if (d > 1.55) continue;
        const idx = y * size + x;
        if (d > 0) {
          data[idx] = y < y0 + 18 ? P.outL : P.outD;
          continue;
        }
        const dither = bayer[y & 3][x & 3] / 16;
        const v = clamp(0.66 - ((y - y0) / (y1 + 16 - y0)) * 0.58 - ((x - x0) / (x1 - x0)) * 0.14, 0, 1);
        let col = P.n[clamp(Math.round((v + (dither - 0.5) * 0.12) * 5), 0, 5)];
        if (dBox <= 0) {
          if (y >= y1 - 6.5 && Math.abs(x - 80) > 16) col = mixC(P.n[0], P.n[1], dither > 0.5 ? 0.5 : 0);
          else if (y >= y1 - 8.5 && y < y1 - 6.5 && x >= x0 + 14 && x <= x1 - 14 && Math.abs(x - 80) > 18) col = P.n[4];
          if (y <= y0 + 2.5) col = P.n[4];
          if (y <= y0 + 4.5 && y > y0 + 2.5 && x >= x0 + 14 && x <= x1 - 16) col = P.n[5];
          if (x <= x0 + 2.5 && y < y1 - 8) col = P.n[3];
        } else {
          col = x < 80 ? P.n[2] : P.n[0];
          if (y > y1 + 8) col = P.n[0];
        }
        data[idx] = col;
      }
    }

    // Two crisp white horizontal bars revealing left -> right (no text)
    const w1 = Math.round(85 * bar1);
    if (w1 >= 8) {
      const b1y = y0 + 17;
      for (let y = b1y; y <= b1y + 8; y++) {
        for (let x = 37; x < 37 + w1; x++) {
          if (sdfRR(x, y, 37, b1y, 37 + w1 - 1, b1y + 8, 3.2) <= 0) {
            data[y * size + x] = y <= b1y + 2 ? P.white : (y >= b1y + 7 ? P.barD : P.barM);
          }
        }
      }
    }
    const w2 = Math.round(58 * bar2);
    if (w2 >= 8) {
      const b2y = y0 + 32;
      for (let y = b2y; y <= b2y + 8; y++) {
        for (let x = 37; x < 37 + w2; x++) {
          if (sdfRR(x, y, 37, b2y, 37 + w2 - 1, b2y + 8, 3.2) <= 0) {
            data[y * size + x] = y <= b2y + 2 ? P.barL : (y >= b2y + 7 ? P.barD : P.barM);
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tooltipbubble_hi;
},
function(){
const chipbadge_hi = (() => {
  // タグチップ　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixRGB(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return [
      Math.round(a[0] + (b[0] - a[0]) * k),
      Math.round(a[1] + (b[1] - a[1]) * k),
      Math.round(a[2] + (b[2] - a[2]) * k)
    ];
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_D = [14, 24, 52], OUT_L = [54, 114, 178];
  const LIP = [18, 86, 152], MID = [42, 168, 236], HI = [118, 218, 255], SHEEN = [212, 246, 255];
  const WHITE = [255, 255, 255];
  const X_SHAD = [18, 72, 128], DOT_RING = [16, 76, 136], BAR_SHAD = [24, 118, 186];

  function sdfCapsule(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const qy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const ex = bx - ax, ey = by - ay;
    const k = clamp(((px - ax) * ex + (py - ay) * ey) / (ex * ex + ey * ey), 0, 1);
    return Math.hypot(px - (ax + ex * k), py - (ay + ey * k));
  }

  // Precompute wide glossy aqua capsule (x=15..144 -> 130px = 81.3% occ, y=52..107)
  const x0 = 15, y0 = 52, x1 = 144, y1 = 107, rad = 27.5;
  const pxIdx = [], pxRGB = [], pxMode = [];
  for (let y = y0 - 2; y <= y1 + 2; y++) {
    for (let x = x0 - 2; x <= x1 + 2; x++) {
      const d = sdfCapsule(x, y, x0, y0, x1, y1, rad);
      if (d > 1.55) continue;
      let rgb, mode = 0; // -1 outline, 0 capsule body, 1 overlay dot/x
      if (d > 0.05) {
        rgb = y < 80 ? OUT_L : OUT_D;
        mode = -1;
      } else {
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.1;
        const vt = clamp((y - y0) / (y1 - y0) + dither, 0, 1);
        if (vt > 0.80) rgb = LIP;
        else if (vt < 0.14) rgb = HI;
        else if (vt < 0.24 && x >= x0 + 20 && x <= x1 - 20) rgb = SHEEN;
        else rgb = mixRGB(HI, MID, clamp((vt - 0.14) / 0.66, 0, 1));

        // Glossy inner top rim catchlight
        if (d > -3.0 && y < 74) rgb = mixRGB(rgb, WHITE, 0.55);
        else if (d > -3.8 && y > 88) rgb = LIP;

        // Subtle blank pill bar in middle (no text)
        const bd = sdfCapsule(x, y, 62, 75, 97, 84, 4.2);
        if (bd <= 0) rgb = y >= 82 ? BAR_SHAD : WHITE;

        // Left-end round dot indicator (cx=42, cy=79.5)
        const dd = Math.hypot(x - 42, y - 79.5);
        if (dd <= 11.4) {
          mode = 1;
          if (dd > 8.6) rgb = DOT_RING;
          else if (dd < 4.5 && x <= 42 && y <= 79) rgb = WHITE;
          else rgb = y > 85 ? SHEEN : WHITE;
        }

        // Right-end crisp white × dismiss mark (cx=117, cy=79.5)
        const rx = x - 117, ry = y - 79.5;
        if (Math.abs(rx) <= 12 && Math.abs(ry) <= 12) {
          const dX = Math.min(distSeg(rx, ry, -8, -8, 8, 8), distSeg(rx, ry, 8, -8, -8, 8));
          const dXs = Math.min(distSeg(rx, ry - 2.6, -8, -8, 8, 8), distSeg(rx, ry - 2.6, 8, -8, -8, 8));
          if (dX <= 2.9) { rgb = WHITE; mode = 1; }
          else if (dXs <= 2.9) { rgb = X_SHAD; mode = 1; }
        }
      }
      pxIdx.push(y * size + x);
      pxRGB.push(rgb[0], rgb[1], rgb[2]);
      pxMode.push(mode);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweep = -26 + ((t / N) + 0.35) % 1 * 230;
    data.fill(0);

    for (let i = 0; i < pxIdx.length; i++) {
      const idx = pxIdx[i];
      const mode = pxMode[i];
      let r = pxRGB[i * 3], g = pxRGB[i * 3 + 1], b = pxRGB[i * 3 + 2];

      if (mode === 0) {
        const x = idx % size, y = (idx / size) | 0;
        const d = Math.abs((x + (y - 80) * 0.45) - sweep);
        if (d < 6.5) {
          const k = 0.88;
          r = Math.round(r + (255 - r) * k);
          g = Math.round(g + (255 - g) * k);
          b = Math.round(b + (255 - b) * k);
        } else if (d < 15.0) {
          const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.14;
          const k = clamp(((15.0 - d) / 8.5) * 0.62 + dither, 0, 1);
          r = Math.round(r + (SHEEN[0] - r) * k);
          g = Math.round(g + (SHEEN[1] - g) * k);
          b = Math.round(b + (SHEEN[2] - b) * k);
        }
      }
      data[idx] = pack(r, g, b);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chipbadge_hi;
},
function(){
const stepperbar_hi = (() => {
  // ステップ進行　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#0e162e"), outL: hex("#314a85"), white: hex("#ffffff"),
    bl: [hex("#113278"), hex("#1b56b8"), hex("#2e84ec"), hex("#6bbaff"), hex("#ccf0ff")],
    gr: [hex("#0e4e28"), hex("#188644"), hex("#2ec468"), hex("#72f09a"), hex("#d0ffde")],
    tkD: hex("#26355a"), tkM: hex("#40568a"), tkL: hex("#7e96c6")
  };

  function distSeg(px, py, ax, ay, bx, by) {
    const ex = bx - ax, ey = by - ay;
    const k = clamp(((px - ax) * ex + (py - ay) * ey) / (ex * ex + ey * ey), 0, 1);
    return Math.hypot(px - (ax + ex * k), py - (ay + ey * k));
  }

  // 3 circle centers spanning x=16..144 (129px = 80.6% occ), NO numbers!
  const cxList = [34, 80, 126];
  const cy = 80;
  const rad = 17.5;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Frame 0 shows Steps 1 & 2 checked green while connector 2 charges!
    const u = ((t / N) + 0.44) % 1;
    data.fill(0);

    const done0 = u >= 0.08 && u < 0.90;
    const bar0 = clamp((u - 0.16) / 0.16, 0, 1);
    const done1 = u >= 0.34 && u < 0.90;
    const bar1 = clamp((u - 0.42) / 0.16, 0, 1);
    const done2 = u >= 0.60 && u < 0.90;
    const clear = u >= 0.90;
    const allFlash = u >= 0.64 && u <= 0.80;

    // 1. Connecting horizontal beveled bars
    const links = [
      { x0: 50, x1: 64, p: clear ? 0 : bar0 },
      { x0: 96, x1: 110, p: clear ? 0 : bar1 }
    ];
    for (const lk of links) {
      const litEnd = lk.x0 + lk.p * (lk.x1 - lk.x0);
      for (let y = cy - 6; y <= cy + 6; y++) {
        for (let x = lk.x0; x <= lk.x1; x++) {
          const idx = y * size + x;
          if (y === cy - 6 || y === cy + 6) {
            data[idx] = y < cy ? P.outL : P.outD;
            continue;
          }
          const lit = x <= litEnd && lk.p > 0.02;
          if (lit) {
            data[idx] = y <= cy - 3 ? P.white : (y >= cy + 3 ? P.gr[0] : (allFlash ? P.gr[4] : P.gr[3]));
          } else {
            data[idx] = y <= cy - 3 ? P.tkL : (y >= cy + 3 ? P.tkD : P.tkM);
          }
        }
      }
    }

    // 2. Three glossy circular step badges (zero digits!)
    const states = [done0, done1, done2];
    for (let i = 0; i < 3; i++) {
      const cx = cxList[i];
      const ok = states[i];
      const ramp = ok ? P.gr : P.bl;

      for (let dy = -20; dy <= 20; dy++) {
        for (let dx = -20; dx <= 20; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad + 1.55) continue;
          const px = cx + dx, py = cy + dy;
          const idx = py * size + px;
          if (d > rad) {
            data[idx] = (dx + dy < -6) ? P.outL : P.outD;
            continue;
          }
          const nx = dx / rad, ny = dy / rad;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          const dither = bayer[py & 3][px & 3] / 16;
          let v = clamp(0.36 - nx * 0.34 - ny * 0.42 + nz * 0.34 + (ok && allFlash ? 0.36 : 0), 0, 1);
          let col = ramp[clamp(Math.round((v + (dither - 0.5) * 0.12) * 4), 0, 4)];
          if (d > rad - 2.6 && nx + ny > 0.35) col = ramp[0];
          if (Math.hypot(nx + 0.36, ny + 0.38) < 0.24) col = P.white;

          if (ok) {
            const dC = Math.min(distSeg(dx, dy, -7, 0, -2, 6), distSeg(dx, dy, -2, 6, 8, -5));
            const dSh = Math.min(distSeg(dx, dy - 2.6, -7, 0, -2, 6), distSeg(dx, dy - 2.6, -2, 6, 8, -5));
            if (dC <= 2.9) col = P.white;
            else if (dSh <= 2.9 && d < rad - 2.8) col = P.gr[0];
          } else {
            // Simple glossy circular pip inside unchecked blue badge
            if (d <= 5.2) {
              col = (d <= 4.0 && dx <= 1 && dy <= 1) ? P.white : P.bl[4];
            } else if (d <= 6.2) {
              col = P.bl[0];
            }
          }
          data[idx] = col;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return stepperbar_hi;
},
function(){
const dragcard_hi = (() => {
  // カード移動　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#12182c"), outL: hex("#4d628c"), white: hex("#ffffff"),
    shRim: hex("#7687a8"), shCore: hex("#324266"),
    faceLo: hex("#a5b8d4"), faceMid: hex("#dee8f7"), faceHi: hex("#f7faff"),
    gripD: hex("#26355a"), gripM: hex("#4d6391"), gripL: hex("#8aa0c9"),
    accD: hex("#1a52b0"), accM: hex("#2f82eb"), accL: hex("#80c6ff"),
    barD: hex("#94a9cc"), barL: hex("#bccce6")
  };

  function sdfRR(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const qy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const lift = 0.5 + 0.5 * Math.cos(ph); // frame=0 floating diagonally up-right!
    data.fill(0);

    const w = 104, h = 68;
    const baseX = 20, baseY = 54; // bbox across loop x=20..140 -> 121px = 75.6% occ
    const ox = baseX + Math.round(lift * 15);
    const oy = baseY - Math.round(lift * 14);

    // 1. Anchored cast shadow darkening & expanding softly under lifted card
    const sx0 = baseX + Math.round(lift * 4);
    const sy0 = baseY + Math.round(6 + lift * 6);
    const sx1 = sx0 + w - 1, sy1 = sy0 + h - 1;
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        const d = sdfRR(x, y, sx0, sy0, sx1, sy1, 13.5);
        if (d > 0) continue;
        const dither = bayer[y & 3][x & 3] / 16;
        if (d < -4.5 && lift > 0.30) data[y * size + x] = P.shCore;
        else if (d < -1.5 || dither > 0.45) data[y * size + x] = lift > 0.65 && d < -3.0 ? P.shCore : P.shRim;
      }
    }

    // 2. Glossy white rounded drag card
    const cx1 = ox + w - 1, cy1 = oy + h - 1;
    for (let y = oy - 2; y <= cy1 + 2; y++) {
      for (let x = ox - 2; x <= cx1 + 2; x++) {
        const d = sdfRR(x, y, ox, oy, cx1, cy1, 13.5);
        if (d > 1.55) continue;
        const idx = y * size + x;
        if (d > 0) {
          data[idx] = y < oy + 22 ? P.outL : P.outD;
          continue;
        }
        const dither = bayer[y & 3][x & 3] / 16;
        const fv = clamp((y - oy) / h, 0, 1);
        let col = fv < 0.24 ? P.white : (fv > 0.85 + (dither - 0.5) * 0.12 ? P.faceLo : (fv < 0.56 ? P.faceHi : P.faceMid));
        if (y >= cy1 - 5.5) col = P.faceLo;
        else if (x <= ox + 2.5) col = P.white;
        else if (x >= cx1 - 2.5) col = P.faceLo;

        // Subtle recessed divider separating grip handle from card content
        if (x === ox + 30 && y >= oy + 10 && y <= cy1 - 12) col = P.faceLo;

        // Abstract blue accent pill + gray blank bar inside card (no text!)
        const aD = sdfRR(x, y, ox + 39, oy + 17, ox + 88, oy + 28, 4.2);
        const bD = sdfRR(x, y, ox + 39, oy + 36, ox + 75, oy + 45, 3.8);
        if (aD <= 0) col = y <= oy + 19 ? P.accL : (y >= oy + 26 ? P.accD : P.accM);
        else if (bD <= 0) col = y <= oy + 38 ? P.barL : P.barD;

        data[idx] = col;
      }
    }

    // 3. Left 6-dot tactile grip handle (2 cols x 3 rows sculpted recessed studs!)
    for (let r = 0; r < 3; r++) {
      for (let cCol = 0; cCol < 2; cCol++) {
        const dx = ox + 12 + cCol * 11;
        const dy = oy + 17 + r * 16;
        for (let py = -4; py <= 4; py++) {
          for (let px = -4; px <= 4; px++) {
            const dd = Math.hypot(px, py);
            if (dd <= 3.6) {
              data[(dy + py) * size + (dx + px)] = dd > 2.6 && py < 0 ? P.gripL : (px <= -1 && py <= -1 ? P.gripM : P.gripD);
            }
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dragcard_hi;
},
function(){
const minipc_hi = (() => {
  // ミニPC　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#131828"), outM: hex("#2d3954"), outL: hex("#495b7d"),
    al: [hex("#4d5c78"), hex("#6a7b99"), hex("#889ab8"), hex("#a8b9d4"), hex("#c7d6eb"), hex("#e2ecfa"), hex("#f5f9ff"), hex("#ffffff")],
    baseD: hex("#111522"), baseM: hex("#283044"), ventD: hex("#0c101a"), ventL: hex("#3b4661"),
    led0: hex("#143f82"), led1: hex("#2275d8"), led2: hex("#57bcff"), led3: hex("#c4eeff"), white: hex("#ffffff")
  };

  function sdfRR(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.max(0, Math.abs(x - cx) - (hw - r));
    const qy = Math.max(0, Math.abs(y - cy) - (hh - r));
    return Math.hypot(qx, qy) - r;
  }

  // Pre-render sleek brushed anodized silver mini desktop PC (x=16..143 -> 128px = 80.0% occ)
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const x0 = 16, x1 = 143;
  const topY0 = 38, topY1 = 83, topR = 20.0;
  const wallH = 31;

  // 1. Recessed matte-black rubber foot pad
  for (let y = topY1 + wallH - 3; y <= topY1 + wallH + 6; y++) {
    for (let x = x0 + 9; x <= x1 - 9; x++) {
      const d = sdfRR(x, y, x0 + 9, topY0 + wallH - 2, x1 - 9, topY1 + wallH + 5, 14.0);
      if (d <= 0) {
        occ[y * size + x] = 1;
        baseBuf[y * size + x] = y > topY1 + wallH + 2 ? P.baseD : P.baseM;
      }
    }
  }

  // 2. Vertical chamfered anodized aluminum skirt wall (front & curved corners)
  for (let h = wallH; h >= 1; h--) {
    const ly0 = topY0 + h, ly1 = topY1 + h;
    for (let y = Math.max(topY1 - 6, ly0); y <= ly1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = sdfRR(x, y, x0, ly0, x1, ly1, topR);
        if (d > 0) continue;
        const idx = y * size + x;
        occ[idx] = 1;
        const u = (x - x0) / (x1 - x0);
        const brush = (hash2(x >> 2, y) - 0.5) * 0.08;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
        // Wrap-around specular studio highlight band left of center + darker right edge
        const cyl = Math.cos((u - 0.28) * Math.PI * 1.15) * 0.34;
        const vDrop = clamp(1 - (h / wallH) * 0.42, 0.45, 1);
        let v = clamp(0.32 + cyl + vDrop * 0.26 + brush + dither, 0, 1);
        if (h >= wallH - 3) v *= 0.62;
        else if (h <= 2) v = clamp(v + 0.24, 0, 1);
        baseBuf[idx] = P.al[clamp(Math.round(v * 7), 0, 7)];
      }
    }
  }

  // 3. Brushed anodized aluminum top lid with CNC diamond-cut chamfered rim
  for (let y = topY0; y <= topY1; y++) {
    for (let x = x0; x <= x1; x++) {
      const d = sdfRR(x, y, x0, topY0, x1, topY1, topR);
      if (d > 0) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.07;
      const grain = (hash2(Math.floor(x * 0.35 + y * 0.5), y) - 0.5) * 0.06;
      const diag = ((x - x0) + (y - topY0) * 1.55) / 195;
      let v = 0.68 - Math.abs(diag - 0.44) * 0.58 + grain + dither;
      if (diag > 0.39 && diag < 0.49) v += 0.14;
      if (diag > 0.72) v -= 0.12;
      // Sharp diamond-cut chamfer bevel edge around entire top rim!
      if (d > -2.6) {
        v = (y > (topY0 + topY1) * 0.5 || x < (x0 + x1) * 0.35) ? 0.98 : 0.80;
      } else if (d > -4.2) {
        v -= 0.08;
      }
      // Subtle minimalist embossed emblem circle in center (no logos/text!)
      const cd = Math.hypot((x - 79.5) * 1.0, (y - 60.5) * 1.55);
      if (cd < 6.8 && cd > 4.6) v = 0.88;
      else if (cd <= 4.6) v = 0.56 - (y - 60.5) * 0.04;
      baseBuf[idx] = P.al[clamp(Math.round(clamp(v, 0, 1) * 7), 0, 7)];
    }
  }

  // 4. Front recessed horizontal cooling vent slot with tiny inner fin louvers
  for (let y = 96; y <= 105; y++) {
    for (let x = 35; x <= 106; x++) {
      const idx = y * size + x;
      if (y === 96) baseBuf[idx] = P.ventL;
      else if (y === 105) baseBuf[idx] = P.al[6];
      else if (y === 97 || y === 104) baseBuf[idx] = P.baseD;
      else {
        baseBuf[idx] = ((x % 4 === 0) && y > 98 && y < 103) ? P.ventL : P.ventD;
      }
    }
  }

  // 5. Tiny subtle I/O seam dots next to vent (no text)
  for (let y = 98; y <= 102; y++) {
    baseBuf[y * size + 27] = P.ventD;
    baseBuf[y * size + 28] = P.ventD;
  }

  // Selective colored outline (1px lit top, 1-2px deeper shadow bottom)
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 98 || x > 125 ? P.outD : (y < 60 ? P.outL : P.outM);
      }
    }
  }

  const lx = 120, ly = 100;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const breath = 0.5 + 0.5 * Math.cos((t / N) * Math.PI * 2);
    data.set(sprite);

    // Breathing blue power LED + soft dithered halo cast onto brushed silver fascia
    const haloR = 4.2 + breath * 5.2;
    const hr = Math.ceil(haloR);
    for (let dy = -hr; dy <= hr; dy++) {
      for (let dx = -hr; dx <= hr; dx++) {
        const d = Math.hypot(dx * 0.72, dy);
        if (d > haloR) continue;
        const px = lx + dx, py = ly + dy;
        const idx = py * size + px;
        if (!occ[idx]) continue;
        const dither = bayer[py & 3][px & 3] / 16;
        const k = clamp((1 - d / haloR) * (0.28 + breath * 0.56), 0, 1);
        if (d < 2.2) {
          data[idx] = breath > 0.52 ? P.white : (breath > 0.22 ? P.led3 : P.led2);
        } else if (d < 3.6 && Math.abs(dy) <= 2) {
          data[idx] = breath > 0.65 ? P.led3 : (breath > 0.25 ? P.led2 : P.led1);
        } else if (k > 0.14 && dither < k * 1.1) {
          data[idx] = mixC(sprite[idx], P.led2, k * 0.72);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return minipc_hi;
},
function(){
const dualmonitor_hi = (() => {
  // デュアルモニター　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#0c0e18"), outL: hex("#3b4461"), white: hex("#ffffff"),
    bz: [hex("#161926"), hex("#222738"), hex("#343c54"), hex("#546080"), hex("#7e8fb2")],
    sv: [hex("#4d5a75"), hex("#7484a3"), hex("#a2b3cf"), hex("#cddaf0"), hex("#f0f6ff")],
    scD: hex("#0b1122"), scM: hex("#111b36"), scL: hex("#19294f"),
    blD: hex("#16469c"), blM: hex("#2878e0"), blL: hex("#5ab8ff"), blHot: hex("#b8e8ff"),
    grD: hex("#125a32"), grM: hex("#22a858"), grL: hex("#4ee68c"), grHot: hex("#c4ffda")
  };

  // Pre-render dual inward-angled matte-black monitors + brushed silver central stand (x=14..145 -> 132px = 82.5% occ)
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // Silver arm crossbar behind seam
  for (let y = 66; y <= 78; y++) {
    for (let x = 66; x <= 93; x++) {
      occ[y * size + x] = 1;
      baseBuf[y * size + x] = y < 70 ? P.sv[1] : P.sv[0];
    }
  }
  // Brushed silver central column shaft
  for (let y = 89; y <= 122; y++) {
    for (let x = 75; x <= 84; x++) {
      occ[y * size + x] = 1;
      const u = (x - 75) / 9;
      baseBuf[y * size + x] = P.sv[clamp(Math.round((0.82 - u * 0.72) * 4), 0, 4)];
    }
  }
  // Wide weighted brushed aluminum foot plate
  for (let y = 119; y <= 128; y++) {
    const f = (y - 119) / 9;
    const hw = Math.round(23 + f * 7);
    for (let x = 80 - hw; x <= 79 + hw; x++) {
      occ[y * size + x] = 1;
      let col = y <= 121 ? P.sv[4] : (y >= 126 ? P.sv[0] : P.sv[2]);
      if (y === 122 && Math.abs(x - 70) < 18) col = P.sv[3];
      baseBuf[y * size + x] = col;
    }
  }

  // Monitor screen rects stored per column for ultra-fast animation
  const leftCols = [], rightCols = [];
  // Left monitor x=14..76
  for (let x = 14; x <= 76; x++) {
    const f = (x - 14) / 62;
    const yTop = Math.round(39 + f * 7.5);
    const yBot = Math.round(99 - f * 3.5);
    leftCols.push([x, yTop, yBot]);
    for (let y = yTop; y <= yBot; y++) {
      occ[y * size + x] = 1;
      let col = P.bz[1];
      if (y <= yTop + 1) col = P.bz[4];
      else if (y === yTop + 2) col = P.bz[2];
      else if (y >= yBot - 2) col = P.bz[0];
      else if (x <= 15) col = P.bz[3];
      else if (x >= 75) col = P.bz[0];
      else if (x >= 20 && x <= 70 && y >= yTop + 7 && y <= yBot - 8) {
        col = y > (yTop + yBot) * 0.5 ? P.scM : P.scD;
      }
      baseBuf[y * size + x] = col;
    }
  }
  // Right monitor x=83..145
  for (let x = 83; x <= 145; x++) {
    const f = (145 - x) / 62;
    const yTop = Math.round(39 + f * 7.5);
    const yBot = Math.round(99 - f * 3.5);
    rightCols.push([x, yTop, yBot]);
    for (let y = yTop; y <= yBot; y++) {
      occ[y * size + x] = 1;
      let col = P.bz[1];
      if (y <= yTop + 1) col = P.bz[4];
      else if (y === yTop + 2) col = P.bz[2];
      else if (y >= yBot - 2) col = P.bz[0];
      else if (x >= 144) col = P.bz[2];
      else if (x <= 84) col = P.bz[3];
      else if (x >= 89 && x <= 139 && y >= yTop + 7 && y <= yBot - 8) {
        col = y > (yTop + yBot) * 0.5 ? P.scM : P.scD;
      }
      baseBuf[y * size + x] = col;
    }
  }

  // Selective outline
  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y < 70 ? P.outL : P.outD;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const leftAct = Math.cos(ph) >= 0;
    const rightAct = !leftAct;
    const lGlow = Math.max(0, Math.cos(ph));
    const rGlow = Math.max(0, -Math.cos(ph));
    data.set(sprite);

    // Left screen: blue workspace pane layout (no text!)
    for (const [x, yTop, yBot] of leftCols) {
      if (x < 20 || x > 70) continue;
      const sy0 = yTop + 7, sy1 = yBot - 8;
      const lx = x - 20;
      for (let y = sy0; y <= sy1; y++) {
        const ly = y - sy0;
        const dither = bayer[y & 3][x & 3] / 16;
        let col = ly > 20 ? P.scM : P.scD;
        // Subtle diagonal screen glass sheen
        if (lx + ly > 16 && lx + ly < 28 && dither > 0.35) col = P.scL;

        // Main blue pane box
        if (lx >= 4 && lx <= 41 && ly >= 4 && ly <= 32) {
          if (ly <= 9) col = leftAct ? (ly <= 6 ? P.blHot : P.blL) : P.blM;
          else if (lx === 4 || lx === 41 || ly === 32) col = leftAct ? P.blL : P.blD;
          else {
            col = leftAct ? mixC(P.scM, P.blD, 0.55) : mixC(P.scD, P.blD, 0.25);
            if ((ly >= 14 && ly <= 16 && lx >= 9 && lx <= 33) || (ly >= 20 && ly <= 22 && lx >= 9 && lx <= 25)) {
              col = leftAct ? P.blHot : P.blM;
            }
          }
        }
        // Secondary overlapping side pane box
        if (lx >= 29 && lx <= 46 && ly >= 18 && ly <= 36) {
          if (ly <= 22) col = leftAct ? P.blHot : P.blL;
          else if (lx === 29 || lx === 46 || ly === 36) col = leftAct ? P.blL : P.blD;
          else col = leftAct ? mixC(P.scM, P.blM, 0.45 + lGlow * 0.25) : P.scD;
        }
        data[y * size + x] = col;
      }
    }

    // Right screen: green live waveform display
    for (const [x, yTop, yBot] of rightCols) {
      if (x < 89 || x > 139) continue;
      const sy0 = yTop + 7, sy1 = yBot - 8;
      const rx = x - 89;
      const midY = (sy0 + sy1) * 0.5;
      const wY = midY + Math.sin(rx * 0.23 - ph * 2) * (rightAct ? 12.2 : 8.0) + Math.cos(rx * 0.11 + ph) * 2.5;
      for (let y = sy0; y <= sy1; y++) {
        const dither = bayer[y & 3][x & 3] / 16;
        let col = y > midY ? P.scM : P.scD;
        // Faint oscilloscope grid dots
        if ((Math.abs(y - midY) < 0.8 && (rx % 5) === 0) || (rx % 10 === 0 && Math.abs(y - midY) % 8 < 1)) {
          col = P.grD;
        }
        const dist = Math.abs(y - wY);
        if (dist < 2.1) col = rightAct ? P.grHot : P.grL;
        else if (dist < 4.2) col = rightAct ? P.grL : P.grM;
        else if (dist < 7.5 && rightAct && dither > 0.48) col = P.grD;
        // Subtle glow fill beneath wave
        if (y > wY + 2 && y < midY + 1 && rightAct && dither > 0.65) {
          col = mixC(col, P.grM, 0.35 + rGlow * 0.2);
        }
        data[y * size + x] = col;
      }
    }

    // Bottom bezel power indicator LEDs
    data[95 * size + 44] = leftAct ? P.white : P.blL;
    data[95 * size + 45] = leftAct ? P.blHot : P.blD;
    data[95 * size + 115] = rightAct ? P.white : P.grL;
    data[95 * size + 116] = rightAct ? P.grHot : P.grD;

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dualmonitor_hi;
},
function(){
const mechkeyboard_hi = (() => {
  // メカニカルキーボード　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixRGB(a, b, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(
      Math.round(a[0] + (b[0] - a[0]) * k),
      Math.round(a[1] + (b[1] - a[1]) * k),
      Math.round(a[2] + (b[2] - a[2]) * k)
    );
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const OUT_D = hex("#0d0f1a"), OUT_L = hex("#455070");
  const CASE_TOP = hex("#586485"), CASE_MID = hex("#2e354a"), CASE_LO = hex("#181c2b"), CASE_RIM = hex("#7e8db5");

  // Sculpted matte PBT keycap themes: 0=gray, 1=navy, 2=orange (NO printed letters!)
  const KEY_SETS = [
    { lip: [110, 124, 150], side: [142, 156, 182], top: [198, 212, 232], rim: [236, 244, 255] },
    { lip: [22, 32, 62],    side: [34, 48, 86],    top: [56, 76, 128],   rim: [104, 130, 188] },
    { lip: [130, 50, 12],   side: [176, 72, 18],   top: [238, 122, 32],  rim: [255, 192, 108] }
  ];

  // Fast rainbow RGB lookup table (256 entries)
  const RB_LUT = new Array(256);
  for (let idx = 0; idx < 256; idx++) {
    const h = (idx / 256) * 6;
    const i = Math.floor(h), f = h - i, q = 1 - f;
    let r = 0, g = 0, b = 0;
    if (i === 0) { r = 1; g = f; b = 0.14; }
    else if (i === 1) { r = q; g = 1; b = 0.14; }
    else if (i === 2) { r = 0.14; g = 1; b = f; }
    else if (i === 3) { r = 0.14; g = q; b = 1; }
    else if (i === 4) { r = f; g = 0.16; b = 1; }
    else { r = 1; g = 0.16; b = q; }
    RB_LUT[idx] = [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
  }

  // Oblique trapezoid compact mechanical keyboard (y=42..118, x=14..145 -> 132px = 82.5% occ)
  function rowSpan(y) {
    const f = clamp((y - 44) / 60, 0, 1);
    return [Math.round(24 - f * 10), Math.round(135 + f * 10)];
  }

  // Precompute casing mask & sculpted keycap geometry map (zero per-frame key math!)
  const modeMap = new Int8Array(size * size); // 0 empty, 1 outline, 2 case, 3 backlit gap, 4 keycap
  const baseBuf = new Uint32Array(size * size);
  const keyTheme = new Int8Array(size * size);
  const keyRGBBuf = new Uint32Array(size * size);

  for (let y = 41; y <= 119; y++) {
    const [lx, rx] = rowSpan(Math.min(y, 104));
    for (let x = lx - 2; x <= rx + 2; x++) {
      const idx = y * size + x;
      if (y <= 42 || y >= 118 || x <= lx - 1 || x >= rx + 1) {
        modeMap[idx] = 1;
        baseBuf[idx] = y < 65 ? OUT_L : OUT_D;
      } else if (y >= 106) {
        modeMap[idx] = 2;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.1;
        baseBuf[idx] = y === 106 ? CASE_RIM : (y >= 114 + dither * 2 ? CASE_LO : CASE_MID);
      } else if (y <= 45) {
        modeMap[idx] = 2;
        baseBuf[idx] = y === 43 ? CASE_RIM : CASE_TOP;
      } else if (x < lx + 5 || x > rx - 5 || y >= 103) {
        modeMap[idx] = 2;
        baseBuf[idx] = x < lx + 3 ? CASE_TOP : (x > rx - 3 ? CASE_LO : CASE_MID);
      } else {
        modeMap[idx] = 3; // glowing RGB backplate visible between sculpted keycaps!
      }
    }
  }

  // Sculpted 3D cylindrical-dish keycap rows (no text/legends!)
  const rows = [
    [48, 59, [[0, 0.14, 2], [0.16, 0.27, 0], [0.29, 0.40, 0], [0.42, 0.53, 0], [0.55, 0.66, 0], [0.68, 0.79, 0], [0.81, 1.0, 1]]],
    [62, 73, [[0, 0.16, 1], [0.18, 0.29, 0], [0.31, 0.42, 0], [0.44, 0.55, 0], [0.57, 0.68, 0], [0.70, 0.81, 0], [0.83, 1.0, 2]]],
    [76, 87, [[0, 0.20, 1], [0.22, 0.33, 0], [0.35, 0.46, 0], [0.48, 0.59, 0], [0.61, 0.72, 0], [0.74, 1.0, 2]]],
    [90, 101, [[0, 0.16, 1], [0.18, 0.30, 1], [0.32, 0.70, 0], [0.72, 0.85, 1], [0.87, 1.0, 1]]]
  ];

  const keySkirts = []; // indices of key lower lips that catch subtle RGB bounce!
  for (const [ky0, ky1, keys] of rows) {
    for (const [fs, fe, theme] of keys) {
      const pal = KEY_SETS[theme];
      for (let y = ky0; y <= ky1; y++) {
        const [rl, rr] = rowSpan(y);
        const span = (rr - rl) - 10;
        const kx0 = Math.round(rl + 5 + fs * span);
        const kx1 = Math.round(rl + 5 + fe * span);
        const vy = (y - ky0) / (ky1 - ky0);
        for (let x = kx0; x <= kx1; x++) {
          const idx = y * size + x;
          const vx = (x - kx0) / Math.max(1, kx1 - kx0);
          modeMap[idx] = 4;
          keyTheme[idx] = theme;
          let rgb;
          // 3D sculpted front lip skirt + curved concave top face
          if (y >= ky1 - 2) {
            rgb = pal.lip;
            if (y === ky1) keySkirts.push(idx);
          } else if (x === kx0 || x === kx1) {
            rgb = x === kx0 ? pal.top : pal.side;
          } else if (y === ky0) {
            rgb = pal.rim;
          } else {
            // Subtle concave keycap dish shading
            const dish = Math.sin(vx * Math.PI) * 0.18;
            rgb = vy < 0.25 ? pal.rim : (vy < 0.65 - dish ? pal.top : pal.side);
          }
          keyRGBBuf[idx] = pack(rgb[0], rgb[1], rgb[2]);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const shift = Math.floor((t / N) * 256);
    data.fill(0);

    for (let y = 41; y <= 119; y++) {
      for (let x = 12; x <= 147; x++) {
        const idx = y * size + x;
        const m = modeMap[idx];
        if (!m) continue;
        if (m === 1 || m === 2) {
          data[idx] = baseBuf[idx];
        } else if (m === 3) {
          // Vivid rainbow RGB plate glowing between key gaps
          const ri = (((Math.floor((x - 14) / 132 * 256) - shift) % 256) + 256) % 256;
          const c = RB_LUT[ri];
          const dither = bayer[y & 3][x & 3] / 16;
          const dim = (dither > 0.62) ? 0.85 : 1.0;
          data[idx] = pack(Math.round(c[0] * dim), Math.round(c[1] * dim), Math.round(c[2] * dim));
        } else {
          data[idx] = keyRGBBuf[idx];
        }
      }
    }

    // Subtle colored RGB bounce reflecting onto bottom edge of each sculpted keycap!
    for (let i = 0; i < keySkirts.length; i++) {
      const idx = keySkirts[i];
      const x = idx % size;
      const ri = (((Math.floor((x - 14) / 132 * 256) - shift) % 256) + 256) % 256;
      const c = RB_LUT[ri];
      const kCol = keyRGBBuf[idx];
      data[idx] = mixRGB([kCol & 255, (kCol >> 8) & 255, (kCol >> 16) & 255], c, 0.28);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mechkeyboard_hi;
},
function(){
const trackball_hi = (() => {
  // トラックボール　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function mixC(c1, c2, t) {
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return pack(
      Math.round((c1 & 255) + ((c2 & 255) - (c1 & 255)) * k),
      Math.round(((c1 >> 8) & 255) + (((c2 >> 8) & 255) - ((c1 >> 8) & 255)) * k),
      Math.round(((c1 >> 16) & 255) + (((c2 >> 16) & 255) - ((c1 >> 16) & 255)) * k)
    );
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#0c0e18"), outL: hex("#455070"), white: hex("#ffffff"),
    body: [hex("#131724"), hex("#1c2132"), hex("#283046"), hex("#3a4563"), hex("#546287"), hex("#7c8db5")],
    sock: hex("#0e111c"), sockRim: hex("#4b587a"),
    ball: [hex("#4d0812"), hex("#780e1a"), hex("#a81422"), hex("#d4222c"), hex("#f23c42"), hex("#ff6866"), hex("#ff9e96"), hex("#ffd8d2")],
    led0: hex("#14448c"), led1: hex("#2c8ef0"), led2: hex("#72ccff"), led3: hex("#d4f6ff")
  };

  // Pre-render matte-black ergonomic right-facing body + dark recessed socket (x=16..143 -> 128px = 80.0% occ)
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  const bx = 66, by = 68, br = 29.2;

  for (let y = 52; y <= 126; y++) {
    for (let x = 16; x <= 143; x++) {
      const nx = (x - 80) / 62;
      const ny = (y - 94) / 33;
      const arch = ny + (nx > 0 ? nx * nx * 0.28 : nx * nx * 0.14);
      const flatBot = y <= 121 - Math.max(0, Math.abs(x - 80) - 46) * 0.55;
      if (!flatBot) continue;
      const topCurve = 58 + Math.pow((x - 68) / 66, 2) * 33 + (x > 94 ? (x - 94) * 0.36 : 0);
      if (y < topCurve) continue;
      if (Math.hypot(nx, arch) > 1.04 && y > 82) continue;

      const idx = y * size + x;
      occ[idx] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
      const grain = (hash2(x, y) - 0.5) * 0.05;
      let v = 0.44 + (1 - (y - topCurve) / 64) * 0.42 - nx * 0.22 + dither + grain;
      if (y >= 113) v *= 0.42;
      else if (y < topCurve + 4.5) v = x < 98 ? 0.94 : 0.72;
      // Smooth recessed ergonomic button split seam toward front nose
      if (x >= 104 && x <= 136 && Math.abs(y - (92 + (x - 104) * 0.34)) < 1.2) v = 0.02;
      baseBuf[idx] = P.body[clamp(Math.round(clamp(v, 0, 1) * 5), 0, 5)];
    }
  }

  // Dark socket cradle bezel around red trackball
  const ballPixels = [];
  for (let dy = -34; dy <= 34; dy++) {
    for (let dx = -34; dx <= 34; dx++) {
      const d = Math.hypot(dx, dy);
      const px = bx + dx, py = by + dy;
      const idx = py * size + px;
      if (d <= br + 4.2 && d >= br - 0.8) {
        occ[idx] = 1;
        baseBuf[idx] = d > br + 2.5 && dy < 0 ? P.sockRim : P.sock;
      }
      if (d <= br) {
        occ[idx] = 1;
        const nx = dx / br, ny = dy / br;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        ballPixels.push(idx, nx, ny, nz, px, py);
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y < 80 ? P.outL : P.outD;
      }
    }
  }

  const lx = 119, ly = 104;
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const ledPulse = Math.max(0, Math.sin(ph - 0.8));
    data.set(sprite);

    // Rotating glossy ruby-red trackball sphere with pearlescent swirl highlights!
    for (let i = 0; i < ballPixels.length; i += 6) {
      const idx = ballPixels[i], nx = ballPixels[i + 1], ny = ballPixels[i + 2], nz = ballPixels[i + 3];
      const px = ballPixels[i + 4], py = ballPixels[i + 5];
      const dither = (bayer[py & 3][px & 3] / 16 - 0.5) * 0.09;

      const lit = -(nx * 0.48 + ny * 0.56) + nz * 0.62;
      const bounce = Math.hypot(nx - 0.55, ny - 0.55) < 0.42 ? 0.16 : 0;
      let v = clamp(0.18 + lit * 0.68 + bounce + dither, 0, 1);

      // Rotating organic subtle sheen swirls across sphere surface
      const ang = Math.atan2(nx, nz) + ph;
      const lat = Math.asin(clamp(ny, -1, 1));
      const swirl = Math.sin(ang * 2.0 + lat * 1.4) * Math.cos(lat * 2.3);
      if (swirl > 0.55) v = clamp(v + 0.22 * (swirl - 0.55) / 0.45, 0, 1);
      else if (swirl < -0.58) v = clamp(v - 0.20, 0, 1);

      let col = P.ball[clamp(Math.round(v * 7), 0, 7)];
      // Studio softbox reflection highlight curved upper-left
      const spec = Math.hypot((nx + 0.34) * 1.15, (ny + 0.38) * 1.45);
      if (spec < 0.20) col = P.white;
      else if (spec < 0.31) col = P.ball[7];
      else if (Math.hypot(nx + 0.15, ny + 0.56) < 0.11) col = P.white;
      // Subtle cool rim reflection at bottom-right
      if (Math.hypot(nx - 0.62, ny - 0.46) < 0.13) col = P.ball[6];
      data[idx] = col;
    }

    // Small front blue indicator LED blinking brightly near nose
    const hr = 5;
    for (let dy = -hr; dy <= hr; dy++) {
      for (let dx = -hr; dx <= hr; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > hr) continue;
        const px = lx + dx, py = ly + dy;
        const idx = py * size + px;
        if (!occ[idx]) continue;
        if (d < 2.2) data[idx] = ledPulse > 0.5 ? P.white : (ledPulse > 0.15 ? P.led3 : P.led0);
        else if (d < 3.4) data[idx] = ledPulse > 0.35 ? P.led2 : P.led0;
        else if (ledPulse > 0.4 && ((px + py) & 1) === 0) data[idx] = mixC(sprite[idx], P.led2, ledPulse * 0.55);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return trackball_hi;
},
function(){
const macropad_hi = (() => {
  // ショートカットパッド　12fps・48コマ
  const size = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const P = {
    outD: hex("#0c0e18"), outL: hex("#455070"), white: hex("#ffffff"),
    body: [hex("#121624"), hex("#1c2236"), hex("#28314c"), hex("#3a4668"), hex("#54648e"), hex("#7c8db8")],
    well: hex("#0b0f1c"),
    themes: [
      [hex("#123686"), hex("#1d5cc2"), hex("#3896f2"), hex("#80d0ff"), hex("#dcf6ff")], // blue
      [hex("#0d4e2a"), hex("#198544"), hex("#32c96c"), hex("#82f5a6"), hex("#e0ffe8")], // green
      [hex("#802e0a"), hex("#bd4d14"), hex("#f28222"), hex("#ffc266"), hex("#fff2d4")]  // orange
    ]
  };

  // Slanted trapezoid matte-black tabletop console body (x=15..144 -> 130px = 81.3% occ)
  function span(y) {
    const f = clamp((y - 38) / 68, 0, 1);
    return [Math.round(28 - f * 12), Math.round(131 + f * 12)];
  }

  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);
  for (let y = 38; y <= 122; y++) {
    const [lx, rx] = span(Math.min(y, 106));
    for (let x = lx; x <= rx; x++) {
      const idx = y * size + x;
      occ[idx] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
      let v;
      if (y >= 107) {
        v = y === 107 ? 0.85 : (y >= 115 ? 0.14 : 0.34);
      } else if (y <= 41) {
        v = x < 80 ? 0.94 : 0.72;
      } else if (x <= lx + 3) {
        v = 0.70;
      } else if (x >= rx - 3) {
        v = 0.18;
      } else {
        v = 0.44 - ((y - 38) / 68) * 0.18 + dither;
      }
      baseBuf[idx] = P.body[clamp(Math.round(clamp(v, 0, 1) * 5), 0, 5)];
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y < 78 ? P.outL : P.outD;
      }
    }
  }

  // Precompute 15 backlit square key bounds (3 rows x 5 cols) in perspective!
  const keys = [];
  for (let r = 0; r < 3; r++) {
    const ky0 = 49 + r * 19;
    const ky1 = ky0 + 14;
    const [rl0, rr0] = span(ky0);
    const [rl1, rr1] = span(ky1);
    for (let col = 0; col < 5; col++) {
      const pts = [];
      for (let y = ky0; y <= ky1; y++) {
        const f = (y - ky0) / (ky1 - ky0);
        const rl = Math.round(rl0 + (rl1 - rl0) * f) + 7;
        const rr = Math.round(rr0 + (rr1 - rr0) * f) - 7;
        const kw = (rr - rl + 1) / 5;
        const kx0 = Math.round(rl + col * kw) + 2;
        const kx1 = Math.round(rl + (col + 1) * kw) - 2;
        pts.push([y, kx0, kx1]);
      }
      keys.push({ r, col, ky0, ky1, pts });
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const activeIdx = Math.floor((t / N) * 15) % 15;
    const waveShift = Math.floor((t / N) * 3);
    data.set(sprite);

    for (let k = 0; k < keys.length; k++) {
      const key = keys[k];
      const pressed = k === activeIdx;
      const themeIdx = (key.r + key.col + waveShift) % 3;
      const ramp = P.themes[themeIdx];
      const sink = pressed ? 2 : 0;

      for (const [y, kx0, kx1] of key.pts) {
        const kw = kx1 - kx0;
        const kh = key.ky1 - key.ky0;
        for (let x = kx0; x <= kx1; x++) {
          const idx = y * size + x;
          // Recessed dark socket revealed when key presses down!
          if (y < key.ky0 + sink) {
            data[idx] = P.well;
            continue;
          }
          const sy = y - sink;
          const u = (x - kx0) / Math.max(1, kw);
          const v = (sy - key.ky0) / Math.max(1, kh);
          const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
          let col;
          if (pressed) {
            // Glowing diffused translucent backlit flash from center!
            const cd = Math.hypot((u - 0.5) * 1.4, (v - 0.5) * 1.4);
            col = cd < 0.35 ? P.white : (cd < 0.65 ? ramp[4] : (y === key.ky1 ? ramp[1] : ramp[3]));
          } else {
            if (sy >= key.ky1 - 2) col = ramp[0];
            else if (sy === key.ky0) col = ramp[3];
            else if (x === kx0) col = ramp[3];
            else if (x === kx1) col = ramp[0];
            else {
              const glow = clamp(0.75 - Math.hypot(u - 0.5, v - 0.42) * 0.72 + dither, 0, 1);
              col = ramp[clamp(Math.round(glow * 4), 1, 3)];
              if (u < 0.3 && v < 0.35 && sy > key.ky0) col = ramp[3];
            }
          }
          data[idx] = col;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return macropad_hi;
}
]);
