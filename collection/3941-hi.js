window.pixelBatch("3941-hi",[
function(){
const copy_clipboard_hi = (() => {
  // コピー・複製 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(S * S);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.35) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function sdSeg(px, py, ax, ay, bx, by) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h);
  }

  const rBack = makeRamp([[124,142,178],[162,178,208],[194,210,232],[226,236,248],[246,250,255]], 9);
  const rFront = makeRamp([[142,160,194],[182,198,224],[222,232,246],[244,248,255],[255,255,255]], 9);
  const rBar = makeRamp([[88,106,144],[118,136,174],[152,170,202]], 5);
  const rGreen = makeRamp([[10,74,48],[18,122,74],[34,186,106],[82,226,148],[156,252,196],[228,255,240]], 10);
  const outD = pack(20, 22, 42), outL = pack(66, 80, 118), outG = pack(16, 86, 54);
  const white = pack(255, 255, 255), sparkC = pack(144, 250, 184), sparkHi = pack(224, 255, 236);

  function outlineMask(x0, y0, x1, y1, colorLo, colorHi, midY) {
    for (let y = Math.max(1, y0); y <= Math.min(S - 2, y1); y++) {
      const row = y * S;
      for (let x = Math.max(1, x0); x <= Math.min(S - 2, x1); x++) {
        const i = row + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = y > midY ? colorLo : colorHi;
        }
      }
    }
  }

  function drawSheet(x0, y0, w, h, ramp, isFront, showCheck) {
    const cx = x0 + w * 0.5, cy = y0 + h * 0.5;
    const bx0 = x0 - 2, by0 = y0 - 2, bx1 = x0 + w + 2, by1 = y0 + h + 2;
    mask.fill(0);
    for (let y = y0; y <= y0 + h; y++) {
      const row = y * S;
      for (let x = x0; x <= x0 + w; x++) {
        const d = sdRRect(x, y, cx, cy, w * 0.5, h * 0.5, 13);
        if (d > 0) continue;
        mask[row + x] = 1;
        const tx = (x - x0) / w, ty = (y - y0) / h;
        let v = (isFront ? 0.90 : 0.74) - ty * 0.28 - tx * 0.14;
        if (y < y0 + 5) v += 0.18;
        if (x < x0 + 4 && y < y0 + h - 8) v += 0.10;
        if (y > y0 + h - 6) v -= 0.24;
        else if (x > x0 + w - 5) v -= 0.14;
        buf[row + x] = sample(ramp, clamp(v, 0.05, 1), x, y, 0.34);
      }
    }
    // Crisp top bevel glint
    for (let x = x0 + 12; x < x0 + w - 12; x++) {
      buf[(y0 + 2) * S + x] = isFront ? white : rBack[8];
      buf[(y0 + 3) * S + x] = isFront ? white : rBack[7];
    }
    outlineMask(bx0, by0, bx1, by1, outD, isFront ? outL : pack(50, 62, 96), cy + h * 0.12);

    if (!isFront) {
      // Two slate placeholder bars on back sheet
      for (const [by, bw] of [[y0 + 22, 46], [y0 + 38, 34]]) {
        for (let y = by; y < by + 7; y++) {
          for (let x = x0 + 15; x < x0 + 15 + bw; x++) {
            if (sdRRect(x, y, x0 + 15 + bw * 0.5, by + 3.5, bw * 0.5, 3.5, 3) <= 0) {
              buf[y * S + x] = sample(rBar, 0.55 - (y - by) * 0.06, x, y, 0.25);
            }
          }
        }
      }
      return;
    }

    if (showCheck) {
      // Glossy emerald circle badge + crisp bold white checkmark
      const gcx = cx, gcy = cy + 2, gr = 25;
      for (let y = Math.floor(gcy - gr - 2); y <= Math.ceil(gcy + gr + 2); y++) {
        const row = y * S;
        for (let x = Math.floor(gcx - gr - 2); x <= Math.ceil(gcx + gr + 2); x++) {
          const dx = (x - gcx) / gr, dy = (y - gcy) / gr;
          const d2 = dx * dx + dy * dy;
          if (d2 > 1.18) continue;
          if (d2 > 1.0) { buf[row + x] = outG; continue; }
          const l = clamp(0.68 - (dx * 0.36 + dy * 0.44) - d2 * 0.24, 0.05, 1);
          buf[row + x] = sample(rGreen, l, x, y, 0.34);
          // Crisp checkmark stroke
          const dc = Math.min(
            sdSeg(x, y, gcx - 12, gcy, gcx - 3, gcy + 9),
            sdSeg(x, y, gcx - 3, gcy + 9, gcx + 14, gcy - 10)
          );
          if (dc <= 4.0) buf[row + x] = white;
          else if (dc <= 5.4 && y > gcy - 6) buf[row + x] = rGreen[1];
        }
      }
      // Small bright specular arc glint on upper-left rim
      for (let a = -2.55; a <= -1.75; a += 0.04) {
        const gx = Math.round(gcx + Math.cos(a) * (gr - 4.5));
        const gy = Math.round(gcy + Math.sin(a) * (gr - 4.5));
        buf[gy * S + gx] = sparkHi;
      }
      // Subtle copy-success sparkle dots in upper-right corner
      for (const [sx, sy, sr, col] of [[x0 + w - 14, y0 + 18, 3, sparkC], [x0 + w - 20, y0 + 12, 2, sparkHi]]) {
        for (let dy = -sr; dy <= sr; dy++) {
          for (let dx = -sr; dx <= sr; dx++) {
            if (Math.abs(dx) + Math.abs(dy) <= sr) buf[(sy + dy) * S + (sx + dx)] = col;
          }
        }
      }
    } else {
      // Three slate text bars + faint lower bar
      const bars = [[25, 48, 8], [44, 52, 8], [63, 38, 8], [82, 42, 6]];
      for (let bi = 0; bi < bars.length; bi++) {
        const [offY, bw, bh] = bars[bi];
        const by = y0 + offY;
        const barRamp = bi < 3 ? rBar : rBack;
        for (let y = by; y < by + bh; y++) {
          for (let x = x0 + 15; x < x0 + 15 + bw; x++) {
            if (sdRRect(x, y, x0 + 15 + bw * 0.5, by + bh * 0.5, bw * 0.5, bh * 0.5, 3) <= 0) {
              const v = bi < 3 ? (0.72 - (y - by) / bh * 0.36) : 0.32;
              buf[y * S + x] = sample(barRamp, v, x, y, 0.2);
            }
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    let dx = 0, dy = 0, showCheck = false;
    if (u >= 0.16 && u < 0.34) {
      const k = ease((u - 0.16) / 0.18);
      dx = Math.round(k * 11);
      dy = -Math.round(Math.sin(k * Math.PI) * 5);
    } else if (u >= 0.34 && u < 0.68) {
      dx = 11; showCheck = true;
    } else if (u >= 0.68 && u < 0.88) {
      dx = Math.round((1 - ease((u - 0.68) / 0.20)) * 11);
    }

    // Back overlapping white rounded sheet (upper-left)
    drawSheet(20, 18, 86, 106, rBack, false, false);
    // Front overlapping white rounded sheet (lower-right, nudges right on copy)
    drawSheet(48 + dx, 36 + dy, 84, 106, rFront, true, showCheck);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return copy_clipboard_hi;
},
function(){
const markdown_doc_hi = (() => {
  // マークダウン文書 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(S * S);
  const baseBuf = new Uint32Array(S * S);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.34) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const rPaper = makeRamp([[142,160,194],[182,198,224],[220,232,248],[242,248,255],[255,255,255]], 9);
  const rFold = makeRamp([[124,142,178],[162,180,210],[196,212,236],[226,236,248]], 7);
  const rBlue = makeRamp([[14,50,136],[24,84,188],[48,142,244],[116,204,255],[194,238,255],[255,255,255]], 10);
  const rGray = makeRamp([[88,104,140],[124,142,178],[164,180,210]], 6);
  const outD = pack(20, 22, 42), outL = pack(66, 80, 118), outB = pack(16, 56, 138), white = pack(255, 255, 255);

  // Precompute tall white dog-eared document sheet (x:32..132, y:18..146)
  const X0 = 32, Y0 = 18, W = 100, H = 128, FOLD = 24;
  for (let y = Y0; y <= Y0 + H; y++) {
    const row = y * S;
    for (let x = X0; x <= X0 + W; x++) {
      // Clip dog-ear corner diagonally
      if ((x - (X0 + W - FOLD)) + ((Y0 + FOLD) - y) > FOLD) continue;
      const d = sdRRect(x, y, X0 + W * 0.5, Y0 + H * 0.5, W * 0.5, H * 0.5, 11);
      if (d > 0) continue;
      mask[row + x] = 1;
      const tx = (x - X0) / W, ty = (y - Y0) / H;
      let v = 0.90 - ty * 0.26 - tx * 0.14;
      if (y < Y0 + 5) v += 0.16;
      if (y > Y0 + H - 7) v -= 0.24;
      else if (x > X0 + W - 6) v -= 0.12;
      // Soft shadow cast below dog-ear flap
      if (x >= X0 + W - FOLD - 4 && y >= Y0 + FOLD && y <= Y0 + FOLD + 8) {
        const s = 1 - (y - (Y0 + FOLD)) / 8;
        v -= s * 0.22;
      }
      baseBuf[row + x] = sample(rPaper, clamp(v, 0.06, 1), x, y, 0.34);
    }
  }
  // Top highlight strip on document
  for (let x = X0 + 10; x < X0 + W - FOLD - 2; x++) {
    baseBuf[(Y0 + 2) * S + x] = white;
    baseBuf[(Y0 + 3) * S + x] = white;
  }
  // Folded top-right dog-ear flap tucked inside corner
  for (let y = Y0; y <= Y0 + FOLD; y++) {
    const row = y * S;
    for (let x = X0 + W - FOLD; x <= X0 + W; x++) {
      const fx = x - (X0 + W - FOLD), fy = y - Y0;
      if (fx <= fy && fy <= FOLD && fx >= 0) {
        mask[row + x] = 1;
        if (fx === fy || fx === 0 || fy === FOLD) {
          baseBuf[row + x] = outL;
        } else {
          const fv = 0.85 - (fx / FOLD) * 0.25 - (1 - fy / FOLD) * 0.22;
          baseBuf[row + x] = sample(rFold, clamp(fv, 0.08, 1), x, y, 0.3);
        }
      }
    }
  }
  // Document outer chromatic outline
  for (let y = Y0 - 2; y <= Y0 + H + 2; y++) {
    const row = y * S;
    for (let x = X0 - 2; x <= X0 + W + 2; x++) {
      const i = row + x;
      if (mask[i]) continue;
      if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
        baseBuf[i] = y > Y0 + H * 0.55 ? outD : outL;
      }
    }
  }

  function drawBar(x0, y0, w, h, lit) {
    const cx = x0 + w * 0.5, cy = y0 + h * 0.5;
    const ramp = lit ? rBlue : rGray;
    for (let y = y0 - 1; y <= y0 + h + 1; y++) {
      const row = y * S;
      for (let x = x0 - 1; x <= x0 + w + 1; x++) {
        const d = sdRRect(x, y, cx, cy, w * 0.5, h * 0.5, 4);
        if (d > 1.2) continue;
        if (d > 0) {
          buf[row + x] = lit ? outB : outL;
        } else {
          let v = 0.72 - ((y - y0) / h) * 0.44;
          if (y < y0 + 2) v += 0.22;
          buf[row + x] = sample(ramp, clamp(v, 0.08, 1), x, y, 0.28);
        }
      }
    }
  }

  function drawDownArrow(ay) {
    const cx = 82, sy0 = 42 + ay, sy1 = 72 + ay, hw = 10;
    const hy0 = 67 + ay, hy1 = 98 + ay, hhw = 28;
    // Clear mask inside arrow bbox
    const bx0 = cx - hhw - 3, bx1 = cx + hhw + 3, by0 = sy0 - 3, by1 = hy1 + 3;
    for (let y = by0; y <= by1; y++) {
      const row = y * S;
      for (let x = bx0; x <= bx1; x++) mask[row + x] = 0;
    }
    for (let y = sy0; y <= hy1; y++) {
      const row = y * S;
      for (let x = cx - hhw; x <= cx + hhw; x++) {
        const inShaft = y >= sy0 && y <= sy1 && Math.abs(x - cx) <= hw;
        let inHead = false;
        if (y >= hy0 && y <= hy1) {
          const t = (y - hy0) / (hy1 - hy0);
          inHead = Math.abs(x - cx) <= hhw * (1 - t);
        }
        if (!inShaft && !inHead) continue;
        mask[row + x] = 1;
        const ty = (y - sy0) / (hy1 - sy0);
        const tx = (x - (cx - hhw)) / (hhw * 2);
        let v = 0.78 - ty * 0.36 - (tx - 0.35) * 0.24;
        if (inShaft && y < sy0 + 3) v += 0.26;
        if (inHead && y < hy0 + 3 && Math.abs(x - cx) > hw - 1) v += 0.28;
        if (inHead && (hy1 - y) < 5) v -= 0.18;
        buf[row + x] = sample(rBlue, clamp(v, 0.06, 1), x, y, 0.34);
      }
    }
    // Selective chromatic outline around arrow
    for (let y = by0 + 1; y < by1; y++) {
      const row = y * S;
      for (let x = bx0 + 1; x < bx1; x++) {
        const i = row + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = y > hy0 + 8 ? outD : outB;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.set(baseBuf);

    let ay = 0, lit = false;
    if (u >= 0.18 && u < 0.44) {
      ay = Math.round(Math.sin(((u - 0.18) / 0.26) * Math.PI) * 10);
      lit = u >= 0.28;
    } else if (u >= 0.44 && u < 0.68) {
      lit = true;
    }

    drawDownArrow(ay);
    drawBar(50, 110, 64, 10, lit);
    drawBar(58, 125, 48, 10, lit);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return markdown_doc_hi;
},
function(){
const json_braces_hi = (() => {
  // JSON中括弧 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(S * S);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.35) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function ptInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  const rTeal = makeRamp([[10,66,76],[18,112,118],[34,182,178],[92,226,216],[168,248,240],[238,255,254]], 10);
  const rOrange = makeRamp([[136,44,10],[194,82,22],[246,132,36],[255,186,88],[255,232,168],[255,255,255]], 9);
  const rBlue = makeRamp([[14,48,134],[24,84,188],[48,142,244],[126,208,255],[206,242,255],[255,255,255]], 9);
  const rYellow = makeRamp([[148,88,10],[208,142,18],[255,208,42],[255,236,118],[255,250,188],[255,255,255]], 9);
  const outD = pack(18, 26, 42), outT = pack(14, 82, 88);
  const outO = pack(124, 48, 12), outB = pack(16, 56, 136), outY = pack(134, 84, 12);

  const leftPtsBase = [
    [28, 20], [18, 20], [10, 28], [10, 68],
    [0, 79], [0, 85], [10, 96], [10, 136],
    [18, 144], [28, 144], [28, 131], [23, 131],
    [23, 93], [12, 82], [23, 71], [23, 33], [28, 33]
  ];
  const rightPtsBase = leftPtsBase.map(([x, y]) => [-x, y]);

  function drawBrace(ox, basePts, isLeft) {
    const pts = basePts.map(([x, y]) => [x + ox, y]);
    const bx0 = (isLeft ? ox - 3 : ox - 31), bx1 = (isLeft ? ox + 31 : ox + 3);
    const by0 = 17, by1 = 147;
    mask.fill(0);
    for (let y = 20; y <= 144; y++) {
      const row = y * S;
      for (let x = bx0 + 2; x <= bx1 - 2; x++) {
        if (!ptInPoly(x, y, pts)) continue;
        mask[row + x] = 1;
        const ty = (y - 20) / 124;
        const lx = isLeft ? (x - ox) / 28 : (ox - x) / 28;
        let v = 0.78 - ty * 0.34 - (lx - 0.3) * 0.16;
        if (y < 24 || (isLeft && x < ox + 14 && Math.abs(y - 82) > 14)) v += 0.18;
        if (!isLeft && x > ox - 14 && Math.abs(y - 82) > 14) v += 0.14;
        if (y > 138) v -= 0.24;
        buf[row + x] = sample(rTeal, clamp(v, 0.08, 1), x, y, 0.34);
      }
    }
    for (let y = by0 + 1; y < by1; y++) {
      const row = y * S;
      for (let x = bx0 + 1; x < bx1; x++) {
        const i = row + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = y > 96 ? outD : outT;
        }
      }
    }
  }

  function drawOrb(cx, cy, r, ramp, outCol, lit) {
    const pad = Math.ceil(r + 2);
    for (let dy = -pad; dy <= pad; dy++) {
      const y = cy + dy, row = y * S;
      for (let dx = -pad; dx <= pad; dx++) {
        const x = cx + dx;
        const nx = dx / r, ny = dy / r;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.24) continue;
        if (d2 > 1.0) {
          buf[row + x] = ny > 0.25 ? outD : outCol;
          continue;
        }
        const sp = Math.hypot(nx + 0.34, ny + 0.38);
        let v = (lit ? 0.80 : 0.62) - (nx * 0.28 + ny * 0.36) - d2 * 0.22;
        if (sp < 0.30) v = 1.0;
        else if (sp < 0.50) v += 0.22;
        buf[row + x] = sample(ramp, clamp(v, 0.06, 1), x, y, 0.32);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    let spread = 0;
    if (u < 0.35) spread = Math.round(ease(u / 0.35) * 7);
    else if (u < 0.65) spread = 7;
    else spread = Math.round((1 - ease((u - 0.65) / 0.35)) * 7);
    const activeDot = Math.floor(u * 3) % 3;

    drawBrace(26 - spread, leftPtsBase, true);
    drawBrace(138 + spread, rightPtsBase, false);

    drawOrb(82, 46, activeDot === 0 ? 15.6 : 13.0, rOrange, outO, activeDot === 0);
    drawOrb(82, 82, activeDot === 1 ? 15.6 : 13.0, rBlue, outB, activeDot === 1);
    drawOrb(82, 118, activeDot === 2 ? 15.6 : 13.0, rYellow, outY, activeDot === 2);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return json_braces_hi;
},
function(){
const csv_export_hi = (() => {
  // CSV書き出し 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(S * S);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.34) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function sdSeg(px, py, ax, ay, bx, by) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h);
  }
  function ptInTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const hasNeg = (d1 < 0) || (d2 < 0) || (d3 < 0);
    const hasPos = (d1 > 0) || (d2 > 0) || (d3 > 0);
    return !(hasNeg && hasPos);
  }

  const rSheet = makeRamp([[162,182,196],[202,220,224],[232,244,238],[246,252,248],[255,255,255]], 8);
  const rMint = makeRamp([[142,214,168],[178,236,196],[210,248,220]], 6);
  const rGreen = makeRamp([[12,78,50],[20,126,76],[42,196,112],[96,232,154],[158,252,198],[230,255,240]], 10);
  const gridCol = pack(124, 194, 152), pillCol = pack(18, 126, 76), white = pack(255, 255, 255);
  const outD = pack(20, 26, 40), outL = pack(66, 98, 86), outG = pack(14, 82, 52);

  function drawTable(activeRow) {
    const x0 = 16, y0 = 20, w = 110, h = 124;
    const cx = x0 + w * 0.5, cy = y0 + h * 0.5;
    for (let y = y0 - 2; y <= y0 + h + 2; y++) {
      const row = y * S;
      for (let x = x0 - 2; x <= x0 + w + 2; x++) mask[row + x] = 0;
    }
    for (let y = y0; y <= y0 + h; y++) {
      const row = y * S;
      for (let x = x0; x <= x0 + w; x++) {
        const d = sdRRect(x, y, cx, cy, w * 0.5, h * 0.5, 11);
        if (d > 0) continue;
        mask[row + x] = 1;
        const ty = (y - y0) / h;
        let v = 0.90 - ty * 0.24;
        if (y < y0 + 5) v += 0.16;
        if (y > y0 + h - 7) v -= 0.24;
        else if (x > x0 + w - 5) v -= 0.14;
        buf[row + x] = sample(rSheet, clamp(v, 0.06, 1), x, y, 0.3);
      }
    }
    // Header strip + active data row tint
    const rowY = [y0 + 7, y0 + 34, y0 + 62, y0 + 90];
    const rowH = 26;
    for (let r = 0; r < 4; r++) {
      if (r !== 0 && r !== activeRow) continue;
      const ry = rowY[r];
      for (let y = ry; y < ry + rowH; y++) {
        const row = y * S;
        for (let x = x0 + 6; x < x0 + w - 6; x++) {
          if (r === 0 && sdRRect(x, y, x0 + w * 0.5, ry + rowH * 0.5, (w - 12) * 0.5, rowH * 0.5, 5) > 0) continue;
          const v = (r === 0 ? 0.55 : 0.78) - ((y - ry) / rowH) * 0.22;
          buf[row + x] = sample(rMint, clamp(v, 0.1, 1), x, y, 0.28);
        }
      }
    }
    // Crisp green grid lines
    for (const gy of [y0 + 33, y0 + 61, y0 + 89, y0 + 117]) {
      for (let x = x0 + 6; x < x0 + w - 6; x++) {
        buf[gy * S + x] = gridCol;
        buf[(gy + 1) * S + x] = gridCol;
      }
    }
    for (const gx of [x0 + 36, x0 + 72]) {
      for (let y = y0 + 7; y < y0 + 118; y++) {
        buf[y * S + gx] = gridCol;
        buf[y * S + gx + 1] = gridCol;
      }
    }
    // Subtle pill labels inside header cells
    for (const [px0, pw] of [[x0 + 11, 18], [x0 + 42, 24], [x0 + 78, 22]]) {
      for (let y = y0 + 17; y < y0 + 23; y++) {
        for (let x = px0; x < px0 + pw; x++) buf[y * S + x] = pillCol;
      }
    }
    // Faint neutral data bars in rows
    const colBars = [[x0 + 11, 17], [x0 + 42, 22], [x0 + 78, 18]];
    for (let r = 1; r <= 3; r++) {
      const by = rowY[r] + 11;
      for (let c = 0; c < 3; c++) {
        const [bx, bw] = colBars[c];
        const col = r === activeRow ? pack(66, 152, 102) : pack(172, 194, 184);
        for (let y = by; y < by + 5; y++) {
          for (let x = bx; x < bx + bw; x++) buf[y * S + x] = col;
        }
      }
    }
    for (let x = x0 + 10; x < x0 + w - 10; x++) buf[(y0 + 2) * S + x] = white;
    // Outer chromatic outline
    for (let y = y0 - 1; y <= y0 + h + 1; y++) {
      const row = y * S;
      for (let x = x0 - 1; x <= x0 + w + 1; x++) {
        const i = row + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = y > cy + 28 ? outD : outL;
        }
      }
    }
  }

  function drawExportArrow(ad) {
    const sx = 96 + ad, sy = 92 - ad;
    const tx0 = sx - 12, ty0 = sy + 12;
    const tx1 = sx + 28, ty1 = sy - 28;
    const h0x = sx + 10, h0y = sy - 38;
    const h1x = sx + 44, h1y = sy - 44;
    const h2x = sx + 38, h2y = sy - 10;
    const bx0 = sx - 22, bx1 = sx + 47, by0 = sy - 47, by1 = sy + 22;
    for (let y = by0; y <= by1; y++) {
      const row = y * S;
      for (let x = bx0; x <= bx1; x++) mask[row + x] = 0;
    }
    for (let y = by0 + 2; y <= by1 - 2; y++) {
      const row = y * S;
      for (let x = bx0 + 2; x <= bx1 - 2; x++) {
        const dS = sdSeg(x, y, tx0, ty0, tx1, ty1);
        const inHead = ptInTri(x, y, h0x, h0y, h1x, h1y, h2x, h2y);
        if (dS > 8.2 && !inHead) continue;
        mask[row + x] = 1;
        let v = 0.64;
        if (!inHead) {
          // Cross-section sheen across diagonal shaft
          const perp = ((x - tx0) + (y - ty0)) * 0.707;
          v = 0.62 - perp * 0.055;
        } else {
          v = 0.72 + ((sx + 26 - x) * 0.008) + ((sy - 26 - y) * 0.015);
          if (y < h0y + 6) v += 0.20;
        }
        buf[row + x] = sample(rGreen, clamp(v, 0.06, 1), x, y, 0.34);
      }
    }
    for (let y = by0 + 1; y < by1; y++) {
      const row = y * S;
      for (let x = bx0 + 1; x < bx1; x++) {
        const i = row + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = y > sy - 10 ? outD : outG;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    const dart = u < 0.36 ? ease(u / 0.36) : u < 0.60 ? 1 : 1 - ease((u - 0.60) / 0.40);
    const ad = Math.round(dart * 12);
    const activeRow = Math.floor(u * 4) % 4;

    drawTable(activeRow);
    drawExportArrow(ad);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return csv_export_hi;
},
function(){
const thread_reply_hi = (() => {
  // スレッド返信 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(S * S);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.34) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function sdSeg(px, py, ax, ay, bx, by) {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
    return Math.hypot(pax - bax * h, pay - bay * h);
  }
  function ptInTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const hasNeg = (d1 < 0) || (d2 < 0) || (d3 < 0);
    const hasPos = (d1 > 0) || (d2 > 0) || (d3 > 0);
    return !(hasNeg && hasPos);
  }

  const rBlue = makeRamp([[14,48,134],[24,84,188],[48,142,244],[114,202,255],[192,238,255],[255,255,255]], 10);
  const rCyan = makeRamp([[14,96,144],[26,148,204],[68,204,248],[146,232,255],[212,248,255],[255,255,255]], 10);
  const rRail = makeRamp([[98,116,152],[148,164,194],[196,210,232],[242,248,255]], 6);
  const outD = pack(20, 22, 42), outB = pack(18, 60, 140), outC = pack(20, 102, 152), outR = pack(74, 88, 124), white = pack(255, 255, 255);

  function drawRail() {
    const bx0 = 32, bx1 = 76, by0 = 70, by1 = 124;
    for (let y = by0; y <= by1; y++) {
      const row = y * S;
      for (let x = bx0; x <= bx1; x++) mask[row + x] = 0;
    }
    for (let y = by0 + 2; y <= by1 - 2; y++) {
      const row = y * S;
      for (let x = bx0 + 2; x <= bx1 - 2; x++) {
        const d = Math.min(sdSeg(x, y, 40, 74, 40, 116), sdSeg(x, y, 40, 116, 72, 116));
        if (d > 3.6) continue;
        mask[row + x] = 1;
        const v = (x <= 39 || y <= 115) ? 0.85 : 0.45;
        buf[row + x] = sample(rRail, v, x, y, 0.25);
      }
    }
    for (let y = by0 + 1; y < by1; y++) {
      const row = y * S;
      for (let x = bx0 + 1; x < bx1; x++) {
        const i = row + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) buf[i] = outR;
      }
    }
  }

  function drawBubble(x0, y0, w, h, rad, ramp, outCol, withTail, bars) {
    const cx = x0 + w * 0.5, cy = y0 + h * 0.5;
    const bx0 = x0 - 4, bx1 = x0 + w + 4, by0 = y0 - 4, by1 = y0 + h + 14;
    for (let y = by0; y <= by1; y++) {
      const row = y * S;
      for (let x = bx0; x <= bx1; x++) mask[row + x] = 0;
    }
    const tx0 = x0 + Math.round(w * 0.14), ty0 = y0 + h - 8;
    const tx1 = x0 + Math.round(w * 0.08), ty1 = y0 + h + 10;
    const tx2 = x0 + Math.round(w * 0.30), ty2 = y0 + h - 4;

    for (let y = y0; y <= y0 + h + 11; y++) {
      const row = y * S;
      for (let x = x0; x <= x0 + w; x++) {
        const inBody = sdRRect(x, y, cx, cy, w * 0.5, h * 0.5, rad) <= 0;
        const inTail = withTail && y >= ty0 && ptInTri(x, y, tx0, ty0, tx1, ty1, tx2, ty2);
        if (!inBody && !inTail) continue;
        mask[row + x] = 1;
        const ty = (y - y0) / (h + 6);
        let v = 0.76 - ty * 0.42;
        if (y < y0 + 5) v += 0.24;
        if (y > y0 + h - 7) v -= 0.20;
        buf[row + x] = sample(ramp, clamp(v, 0.06, 1), x, y, 0.34);
      }
    }
    // Crisp top specular strip
    if (w >= 48) {
      for (let x = x0 + rad; x < x0 + w - rad; x++) {
        buf[(y0 + 3) * S + x] = white;
      }
    }
    // Message text bars
    if (bars) {
      for (const [bxOff, byOff, bw, bh, bc] of bars) {
        const mx = x0 + bxOff, my = y0 + byOff;
        for (let y = my; y < my + bh; y++) {
          for (let x = mx; x < mx + bw; x++) {
            if (sdRRect(x, y, mx + bw * 0.5, my + bh * 0.5, bw * 0.5, bh * 0.5, bh * 0.42) <= 0) {
              buf[y * S + x] = bc;
            }
          }
        }
      }
    }
    for (let y = Math.max(1, by0 + 1); y < Math.min(S - 1, by1); y++) {
      const row = y * S;
      for (let x = Math.max(1, bx0 + 1); x < Math.min(S - 1, bx1); x++) {
        const i = row + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = y > cy + h * 0.16 ? outD : outCol;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    const up = (u + 0.48) % 1;
    let sc = 1, bounce = 0;
    if (up < 0.22) {
      const k = ease(up / 0.22);
      sc = 0.2 + 0.8 * k;
      bounce = -Math.round(Math.sin(k * Math.PI) * 8);
    } else if (up < 0.72) {
      sc = 1;
    } else {
      sc = 1 - ease((up - 0.72) / 0.28) * 0.8;
    }

    drawRail();
    drawBubble(18, 18, 114, 58, 18, rBlue, outB, true, [
      [18, 16, 70, 9, white],
      [18, 32, 48, 8, rBlue[7]]
    ]);

    if (sc > 0.28) {
      const bw = Math.round(80 * sc), bh = Math.round(44 * sc);
      const bx = 106 - Math.round(bw / 2);
      const by = 114 - Math.round(bh / 2) + bounce;
      const bars = sc > 0.72 ? [
        [15, 13, Math.max(10, bw - 32), 7, white],
        [15, 25, Math.max(8, bw - 46), 6, rCyan[8]]
      ] : null;
      drawBubble(bx, by, bw, bh, Math.max(5, Math.round(14 * sc)), rCyan, outC, sc > 0.55, bars);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return thread_reply_hi;
},
function(){
const emoji_react_hi = (() => {
  // 絵文字リアクション 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(S * S);
  const mask = new Uint8Array(S * S);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.34) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function sdRRect(px, py, cx, cy, hw, hh, r) {
    const qx = Math.abs(px - cx) - hw + r, qy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  const rYellow = makeRamp([[168,86,10],[212,134,20],[255,204,36],[255,228,88],[255,242,148],[255,255,228]], 11);
  const rBlue = makeRamp([[14,48,134],[24,84,188],[48,142,244],[126,208,255],[206,242,255],[255,255,255]], 10);
  const rHeart = makeRamp([[132,14,34],[182,24,48],[236,44,70],[255,88,108],[255,168,180],[255,255,255]], 10);
  const brown = pack(78, 42, 24), brownDk = pack(54, 28, 16), blush = pack(255, 146, 114);
  const outFace = pack(112, 58, 14), outD = pack(38, 22, 28), outB = pack(16, 56, 138), outH = pack(124, 16, 34), white = pack(255, 255, 255);

  // Precompute bright yellow round smiley face (cx=62, cy=95, rx=47, ry=45)
  const FCX = 62, FCY = 95, FRX = 47, FRY = 45;
  for (let y = FCY - FRY - 3; y <= FCY + FRY + 4; y++) {
    const row = y * S;
    for (let x = FCX - FRX - 3; x <= FCX + FRX + 3; x++) {
      const dx = (x - FCX) / FRX, dy = (y - FCY) / FRY;
      const d = Math.hypot(dx, dy);
      if (d > 1.045) continue;
      if (d > 1.0) {
        baseBuf[row + x] = dy > 0.25 ? outD : outFace;
        continue;
      }
      // 3D rim shading + glossy top crescent
      const l = 0.68 - (dx * 0.24 + dy * 0.36) - d * d * 0.28;
      let v = l;
      if (d > 0.86 && dy > 0.22) v -= 0.28;
      if (d >= 0.72 && d <= 0.90 && dy < -0.25) v += 0.24;
      baseBuf[row + x] = sample(rYellow, clamp(v, 0.04, 1), x, y, 0.32);
    }
  }
  // White crescent glint top-left
  for (let a = -2.52; a <= -1.96; a += 0.03) {
    const gx = Math.round(FCX + Math.cos(a) * (FRX - 8));
    const gy = Math.round(FCY + Math.sin(a) * (FRY - 8));
    baseBuf[gy * S + gx] = white;
    baseBuf[(gy + 1) * S + gx] = white;
  }
  // Rosy warm blush cheeks
  for (const bx of [FCX - 30, FCX + 30]) {
    const by = FCY + 4;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        if ((dx * dx) / 72 + (dy * dy) / 28 <= 1.0) {
          baseBuf[(by + dy) * S + (bx + dx)] = blush;
        }
      }
    }
  }
  // Cute dark brown oval eyes + white glints
  for (const ex of [FCX - 18, FCX + 18]) {
    const ey = FCY - 9;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const ed = (dx * dx) / 38 + (dy * dy) / 68;
        if (ed <= 1.0) baseBuf[(ey + dy) * S + (ex + dx)] = dy > 2 ? brownDk : brown;
      }
    }
    for (let dy = -1; dy <= 2; dy++) {
      for (let dx = -1; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 3) baseBuf[(ey - 3 + dy) * S + (ex - 2 + dx)] = white;
      }
    }
  }
  // Cheerful curved thick smile
  for (let a = 0.28; a <= Math.PI - 0.28; a += 0.025) {
    const sx = FCX + Math.cos(a) * 21.5;
    const sy = FCY + 5 + Math.sin(a) * 17.5;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx + dy * dy <= 13.5) {
          baseBuf[(Math.round(sy) + dy) * S + (Math.round(sx) + dx)] = dy > 1 ? brownDk : brown;
        }
      }
    }
  }

  function drawPlusBadge(cx, cy, r) {
    const pad = Math.ceil(r + 2);
    for (let dy = -pad; dy <= pad; dy++) {
      const y = cy + dy, row = y * S;
      for (let dx = -pad; dx <= pad; dx++) {
        const x = cx + dx;
        const nx = dx / r, ny = dy / r, d2 = nx * nx + ny * ny;
        if (d2 > 1.2) continue;
        if (d2 > 1.0) { buf[row + x] = ny > 0.25 ? outD : outB; continue; }
        const sp = Math.hypot(nx + 0.35, ny + 0.38);
        let v = 0.68 - (nx * 0.28 + ny * 0.36) - d2 * 0.22;
        if (sp < 0.28) v = 1.0;
        else if (sp < 0.48) v += 0.20;
        buf[row + x] = sample(rBlue, clamp(v, 0.06, 1), x, y, 0.3);
      }
    }
    // Bold crisp white plus symbol
    const arm = Math.round(r * 0.48), th = Math.max(3, Math.round(r * 0.16));
    for (let dy = -arm; dy <= arm; dy++) {
      for (let dx = -arm; dx <= arm; dx++) {
        if (sdRRect(dx, dy, 0, 0, arm, th, 2) <= 0 || sdRRect(dx, dy, 0, 0, th, arm, 2) <= 0) {
          buf[(cy + dy) * S + (cx + dx)] = white;
        }
      }
    }
  }

  function drawHeart(cx, cy, s) {
    const rad = Math.ceil(16 * s);
    const bx0 = cx - rad - 2, bx1 = cx + rad + 2, by0 = cy - rad - 2, by1 = cy + rad + 2;
    mask.fill(0);
    for (let y = by0 + 2; y <= by1 - 2; y++) {
      const row = y * S;
      for (let x = bx0 + 2; x <= bx1 - 2; x++) {
        // Classic plump heart equation in normalized coords
        const nx = (x - cx) / (13.5 * s);
        const ny = -(y - cy) / (12.5 * s) + 0.18;
        const a = nx * nx + ny * ny - 1.0;
        if (a * a * a - nx * nx * ny * ny * ny > 0) continue;
        mask[row + x] = 1;
        let v = 0.48 - nx * 0.16 + ny * 0.22;
        const sp = Math.hypot(nx + 0.40, ny - 0.34);
        if (sp < 0.16) v = 0.98;
        else if (sp < 0.30) v += 0.18;
        buf[row + x] = sample(rHeart, clamp(v, 0.06, 1), x, y, 0.30);
      }
    }
    for (let y = Math.max(1, by0 + 1); y < Math.min(S - 1, by1); y++) {
      const row = y * S;
      for (let x = Math.max(1, bx0 + 1); x < Math.min(S - 1, bx1); x++) {
        const i = row + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = y > cy + 2 ? outD : outH;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.set(baseBuf);

    const pop = u >= 0.14 && u < 0.36 ? Math.sin(((u - 0.14) / 0.22) * Math.PI) : 0;
    const hT = u >= 0.22 && u < 0.86 ? (u - 0.22) / 0.64 : -1;

    drawPlusBadge(101, Math.round(42 - pop * 6), 21.5 + pop * 2.5);

    if (hT >= 0 && hT < 0.92) {
      const hx = Math.round(134 + Math.sin(hT * Math.PI * 2) * 3.5);
      const hy = Math.round(112 - hT * 58);
      const s = hT > 0.72 ? 0.78 : 1.0;
      drawHeart(hx, hy, s);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return emoji_react_hi;
},
function(){
const live_presence_hi = (() => {
  // オンライン表示 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.34) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const rGreen = makeRamp([[10,68,46],[16,118,72],[28,196,112],[92,236,158],[158,252,198],[236,255,244]], 10);
  const rRing = makeRamp([[48,184,116],[98,232,158],[158,248,196],[204,252,224]], 6);
  const outD = pack(16, 30, 34), outG = pack(14, 88, 56), outSoft = pack(78, 174, 122), white = pack(255, 255, 255);

  function drawRipple(rr, th, p) {
    const pad = Math.ceil(rr + 2);
    const dashed = p >= 0.62;
    const tone = p < 0.30 ? 0.52 : p < 0.62 ? 0.72 : 0.90;
    for (let dy = -pad; dy <= pad; dy++) {
      const y = 82 + dy, row = y * S;
      for (let dx = -pad; dx <= pad; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rr + 1.1 || d < rr - th - 1.1) continue;
        if (dashed) {
          let a = Math.atan2(dy, dx);
          if (a < 0) a += Math.PI * 2;
          const seg = a % (Math.PI * 0.25);
          if (seg < 0.12 || seg > 0.48) continue;
        }
        const x = 82 + dx;
        if (d > rr || d < rr - th) {
          if (!dashed) buf[row + x] = outSoft;
        } else {
          buf[row + x] = sample(rRing, clamp(tone - dy / rr * 0.14, 0.12, 1), x, y, 0.28);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    const pulse = 0.5 + 0.5 * Math.sin(u * Math.PI * 2);
    const coreR = 25.5 + pulse * 3.6;

    // Two staggered expanding concentric pale-green ripple rings
    for (let k = 0; k < 2; k++) {
      const p = (u + k * 0.5) % 1;
      const rr = 34 + p * 33;
      const th = p < 0.48 ? 6.2 : 4.0;
      drawRipple(rr, th, p);
    }

    // Crisp glossy emerald pulsing core sphere
    const pad = Math.ceil(coreR + 2);
    for (let dy = -pad; dy <= pad; dy++) {
      const y = 82 + dy, row = y * S;
      for (let dx = -pad; dx <= pad; dx++) {
        const nx = dx / coreR, ny = dy / coreR;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.18) continue;
        const x = 82 + dx;
        if (d2 > 1.0) {
          buf[row + x] = ny > 0.25 ? outD : outG;
          continue;
        }
        const sp = Math.hypot(nx + 0.34, ny + 0.38);
        let v = 0.68 - (nx * 0.26 + ny * 0.34) - d2 * 0.22;
        if (sp < 0.26) v = 1.0;
        else if (sp < 0.46) v += 0.22;
        buf[row + x] = sample(rGreen, clamp(v, 0.06, 1), x, y, 0.34);
      }
    }
    // Crisp specular crescent highlight
    for (let a = -2.42; a <= -1.82; a += 0.04) {
      const gx = Math.round(82 + Math.cos(a) * (coreR - 6.5));
      const gy = Math.round(82 + Math.sin(a) * (coreR - 6.5));
      buf[gy * S + gx] = white;
      buf[gy * S + gx + 1] = white;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return live_presence_hi;
},
function(){
const multi_cursor_hi = (() => {
  // マルチカーソル 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(S * S);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.34) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function ptInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  const rBlue = makeRamp([[14,48,134],[24,84,188],[48,142,244],[126,208,255],[206,242,255],[255,255,255]], 10);
  const rOrange = makeRamp([[136,44,10],[194,82,22],[246,132,36],[255,190,94],[255,232,168],[255,255,255]], 10);
  const outD = pack(22, 20, 42), outB = pack(18, 56, 134), outO = pack(124, 48, 12), white = pack(255, 255, 255);

  const bluePoly = [[23,-28],[8,20],[-3,3],[-18,18],[-26,10],[-10,-5],[-28,-13]];
  const orangePoly = [[-23,28],[-8,-20],[3,-3],[18,-18],[26,-10],[10,5],[28,13]];

  function drawDot(x, y, r, col, outCol) {
    const pad = Math.ceil(r + 1);
    for (let dy = -pad; dy <= pad; dy++) {
      for (let dx = -pad; dx <= pad; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 1.0) continue;
        buf[(y + dy) * S + (x + dx)] = d > r ? outCol : col;
      }
    }
  }

  function drawCursor(cx, cy, basePts, ramp, outCol, isBlue) {
    const pts = basePts.map(([x, y]) => [cx + x, cy + y]);
    const bx0 = cx - 32, bx1 = cx + 32, by0 = cy - 32, by1 = cy + 32;
    for (let y = by0; y <= by1; y++) {
      const row = y * S;
      for (let x = bx0; x <= bx1; x++) mask[row + x] = 0;
    }
    for (let y = by0 + 2; y <= by1 - 2; y++) {
      const row = y * S;
      for (let x = bx0 + 2; x <= bx1 - 2; x++) {
        if (!ptInPoly(x, y, pts)) continue;
        mask[row + x] = 1;
        const nx = (x - cx) / 28, ny = (y - cy) / 28;
        let v = 0.68 - ny * 0.30 + (isBlue ? nx * 0.14 : -nx * 0.14);
        // Glossy leading highlight rim
        if (isBlue && nx + ny < -0.15 && y < cy + 2) v += 0.20;
        if (!isBlue && nx < 0.0 && y < cy + 8) v += 0.18;
        buf[row + x] = sample(ramp, clamp(v, 0.06, 1), x, y, 0.34);
      }
    }
    // Bright crisp tip glint
    const tipX = isBlue ? cx + 19 : cx - 19;
    const tipY = isBlue ? cy - 22 : cy + 22;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 3) buf[(tipY + dy) * S + (tipX + dx)] = white;
      }
    }
    for (let y = Math.max(1, by0 + 1); y < Math.min(S - 1, by1); y++) {
      const row = y * S;
      for (let x = Math.max(1, bx0 + 1); x < Math.min(S - 1, bx1); x++) {
        const i = row + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = y > cy + 4 ? outD : outCol;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    let k = 0;
    if (u < 0.42) k = ease(u / 0.42);
    else if (u < 0.56) k = 1;
    else if (u < 0.96) k = 1 - ease((u - 0.56) / 0.40);

    const bx = Math.round(48 + k * 34);
    const by = Math.round(114 - k * 42);
    const ox = Math.round(116 - k * 34);
    const oy = Math.round(50 + k * 42);

    if (k > 0.08 && k < 0.94) {
      drawDot(bx - 16, by + 13, 3.2, rBlue[7], outB);
      drawDot(bx - 26, by + 23, 2.2, rBlue[6], outB);
      drawDot(ox + 16, oy - 13, 3.2, rOrange[7], outO);
      drawDot(ox + 26, oy - 23, 2.2, rOrange[6], outO);
    }

    drawCursor(bx, by, bluePoly, rBlue, outB, true);
    drawCursor(ox, oy, orangePoly, rOrange, outO, false);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return multi_cursor_hi;
},
function(){
const empty_state_box_hi = (() => {
  // 空の箱 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(S * S);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.34) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function ptInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  const rBox = makeRamp([[96,110,140],[134,152,182],[174,192,218],[212,226,244],[238,244,252],[255,255,255]], 10);
  const rMouth = makeRamp([[34,42,64],[52,62,88],[78,92,122]], 6);
  const rPuff = makeRamp([[168,186,216],[208,224,244],[238,246,255],[255,255,255]], 6);
  const outD = pack(24, 24, 44), outL = pack(78, 92, 126), outPuff = pack(118, 134, 168), white = pack(255, 255, 255);

  function fillQuad(pts, ramp, vFn, bx0, by0, bx1, by1) {
    for (let y = by0; y <= by1; y++) {
      const row = y * S;
      for (let x = bx0; x <= bx1; x++) {
        if (!ptInPoly(x, y, pts)) continue;
        mask[row + x] = 1;
        buf[row + x] = sample(ramp, clamp(vFn(x, y), 0.04, 1), x, y, 0.32);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);
    mask.fill(0);

    const rx = Math.round(Math.sin(u * Math.PI * 2) * 3.5);

    // 3 small pale dotted puff circles rising gently from box mouth
    for (let i = 0; i < 3; i++) {
      const p = (u + i * 0.33) % 1;
      if (p >= 0.90) continue;
      const fx = Math.round(58 + i * 24 + Math.sin(p * Math.PI * 2) * 5);
      const fy = Math.round(70 - p * 46);
      const r = p > 0.72 ? 4.8 : 7.4;
      const pad = Math.ceil(r + 1.5);
      for (let dy = -pad; dy <= pad; dy++) {
        for (let dx = -pad; dx <= pad; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r + 1.1) continue;
          const x = fx + dx, y = fy + dy;
          if (d > r) { buf[y * S + x] = outPuff; continue; }
          const v = 0.76 - (dx + dy) / (r * 3.0);
          buf[y * S + x] = sample(rPuff, clamp(v, 0.15, 1), x, y, 0.25);
        }
      }
    }

    const cx = 82 + rx;
    // Back open flaps
    fillQuad([[cx - 44, 78], [cx, 62], [cx - 16, 48], [cx - 58, 64]], rBox, (x, y) => 0.72 - (y - 48) * 0.008, cx - 60, 46, cx + 2, 80);
    fillQuad([[cx + 44, 78], [cx, 62], [cx + 16, 48], [cx + 58, 64]], rBox, (x, y) => 0.56 - (y - 48) * 0.008, cx - 2, 46, cx + 60, 80);
    // Dark empty recessed mouth cavity
    fillQuad([[cx - 44, 78], [cx, 62], [cx + 44, 78], [cx, 94]], rMouth, (x, y) => 0.22 + (y - 62) * 0.015, cx - 46, 60, cx + 46, 96);
    // Front-left lit face
    fillQuad([[cx - 44, 92], [cx, 108], [cx, 142], [cx - 44, 124]], rBox, (x, y) => 0.68 - (y - 92) * 0.009 - (x - (cx - 44)) * 0.003, cx - 46, 90, cx + 2, 144);
    // Front-right cool-shaded face
    fillQuad([[cx, 108], [cx + 44, 92], [cx + 44, 124], [cx, 142]], rBox, (x, y) => 0.42 - (y - 92) * 0.007, cx - 2, 90, cx + 46, 144);
    // Vertical crease shadow on center ridge
    for (let y = 108; y <= 141; y++) {
      buf[y * S + cx] = rBox[1];
      buf[y * S + cx - 1] = rBox[2];
    }
    // Folded outward front flaps
    fillQuad([[cx - 44, 78], [cx, 94], [cx - 16, 112], [cx - 60, 94]], rBox, (x, y) => 0.88 - (y - 78) * 0.007, cx - 62, 76, cx + 2, 114);
    fillQuad([[cx + 44, 78], [cx, 94], [cx + 16, 112], [cx + 60, 94]], rBox, (x, y) => 0.72 - (y - 78) * 0.007, cx - 2, 76, cx + 62, 114);
    // Crisp top bevel highlights on front flaps
    for (let i = 0; i <= 40; i++) {
      const lx = cx - 58 + i, ly = Math.round(94 + i * 0.42);
      buf[ly * S + lx] = white;
      const rxp = cx + 18 + i, ryp = Math.round(110 - i * 0.42);
      buf[ryp * S + rxp] = rBox[8];
    }

    // Selective chromatic outer outline around the entire box silhouette
    for (let y = 46; y <= 145; y++) {
      const row = y * S;
      for (let x = 16; x <= 148; x++) {
        const i = row + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = y > 96 ? outD : outL;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return empty_state_box_hi;
},
function(){
const onboarding_tour_hi = (() => {
  // オンボーディング案内 12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const buf = new Uint32Array(img.data.buffer);
  const mask = new Uint8Array(S * S);
  const BAYER = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const pack = (r, g, b) => (0xff000000 | (clamp(b | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(r | 0, 0, 255)) >>> 0;
  function makeRamp(stops, steps) {
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (stops.length - 1);
      const j = Math.min(stops.length - 2, f | 0), t = f - j;
      const a = stops[j], b = stops[j + 1];
      out[i] = pack(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t));
    }
    return out;
  }
  function sample(ramp, v, x, y, dith = 0.34) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * dith;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }
  function ptInTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const hasNeg = (d1 < 0) || (d2 < 0) || (d3 < 0);
    const hasPos = (d1 > 0) || (d2 > 0) || (d3 > 0);
    return !(hasNeg && hasPos);
  }

  const rRail = makeRamp([[104,122,158],[148,164,194],[196,210,234],[238,244,255]], 7);
  const rDot = makeRamp([[138,156,192],[192,208,232],[232,240,252],[255,255,255]], 8);
  const rPole = makeRamp([[124,140,174],[176,192,220],[226,236,248],[255,255,255]], 7);
  const rRed = makeRamp([[132,18,32],[178,28,46],[234,48,66],[255,108,118],[255,176,184]], 9);
  const rCyan = makeRamp([[14,96,154],[24,132,196],[68,204,248],[156,236,255],[226,250,255]], 9);
  const outD = pack(22, 22, 42), outL = pack(74, 88, 126), outC = pack(16, 92, 146), outR = pack(124, 22, 34), white = pack(255, 255, 255);

  const CY = 108;
  const dots = [42, 82, 122];

  function drawOrb(cx, cy, r, ramp, outCol) {
    const pad = Math.ceil(r + 2);
    for (let dy = -pad; dy <= pad; dy++) {
      const y = cy + dy, row = y * S;
      for (let dx = -pad; dx <= pad; dx++) {
        const nx = dx / r, ny = dy / r, d2 = nx * nx + ny * ny;
        if (d2 > 1.2) continue;
        const x = cx + dx;
        if (d2 > 1.0) { buf[row + x] = ny > 0.25 ? outD : outCol; continue; }
        const sp = Math.hypot(nx + 0.34, ny + 0.38);
        let v = 0.86 - (nx * 0.16 + ny * 0.26) - d2 * 0.16;
        if (sp < 0.34) v = 1.0;
        buf[row + x] = sample(ramp, clamp(v, 0.1, 1), x, y, 0.26);
      }
    }
  }

  function drawFlag(fy, wave) {
    const poleX = 119;
    const bx0 = 76, bx1 = 128, by0 = fy - 8, by1 = 104;
    for (let y = by0; y <= by1; y++) {
      const row = y * S;
      for (let x = bx0; x <= bx1; x++) mask[row + x] = 0;
    }
    // Pole shaft
    for (let y = fy + 4; y <= 102; y++) {
      const row = y * S;
      for (let x = poleX - 3; x <= poleX + 3; x++) {
        mask[row + x] = 1;
        buf[row + x] = sample(rPole, clamp(0.92 - ((x - (poleX - 3)) / 6) * 0.65, 0.1, 1), x, y, 0.2);
      }
    }
    // Waving red pennant cloth pointing left
    const ax = poleX - 2, ay = fy + 2;
    const bx = 81, by = fy + 16 + wave;
    const cx = poleX - 2, cy = fy + 34;
    for (let y = Math.min(ay, by); y <= Math.max(by, cy); y++) {
      const row = y * S;
      for (let x = bx; x <= ax; x++) {
        if (!ptInTri(x, y, ax, ay, bx, by, cx, cy)) continue;
        mask[row + x] = 1;
        const ty = (y - ay) / (cy - ay);
        const ripple = Math.sin((x - bx) * 0.22 + wave * 0.5) * 0.10;
        let v = 0.72 - ty * 0.34 + ripple;
        if (y < ay + 4 + (ax - x) * 0.35) v += 0.18;
        buf[row + x] = sample(rRed, clamp(v, 0.08, 1), x, y, 0.32);
      }
    }
    // Outline pole & pennant
    for (let y = Math.max(1, by0 + 1); y < by1; y++) {
      const row = y * S;
      for (let x = bx0 + 1; x < bx1; x++) {
        const i = row + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S]) {
          buf[i] = x < poleX - 2 ? outR : outL;
        }
      }
    }
    // Glossy finial ball on top of pole
    drawOrb(poleX, fy + 2, 5.2, rRed, outR);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    buf.fill(0);

    let sx = 42, flagPop = 0;
    if (u < 0.25) sx = 42;
    else if (u < 0.42) sx = Math.round(42 + ease((u - 0.25) / 0.17) * 40);
    else if (u < 0.56) sx = 82;
    else if (u < 0.72) sx = Math.round(82 + ease((u - 0.56) / 0.16) * 40);
    else if (u < 0.90) {
      sx = 122;
      flagPop = Math.sin(((u - 0.72) / 0.18) * Math.PI);
    } else {
      sx = Math.round(122 - ease((u - 0.90) / 0.10) * 80);
    }

    // Connecting horizontal beveled rail bar
    for (let y = CY - 6; y <= CY + 6; y++) {
      const row = y * S;
      for (let x = 42; x <= 122; x++) {
        if (y === CY - 6 || y === CY + 6) buf[row + x] = y === CY + 6 ? outD : outL;
        else buf[row + x] = sample(rRail, clamp(0.84 - ((y - (CY - 5)) / 10) * 0.62, 0.1, 1), x, y, 0.25);
      }
    }

    // Three glossy white circular step dots
    for (const dx of dots) drawOrb(dx, CY, 11.8, rDot, outL);

    // Waving red pennant flag planted cleanly above right dot
    const fy = 36 - Math.round(flagPop * 10);
    const wave = Math.round(Math.sin(u * Math.PI * 6) * (flagPop > 0.1 ? 3.5 : 1.5));
    drawFlag(fy, wave);

    // Glowing cyan spotlight ring sliding smoothly across the 3 step dots
    const rOut = 23.0, rIn = 15.8, pad = 25;
    for (let dy = -pad; dy <= pad; dy++) {
      const y = CY + dy, row = y * S;
      for (let dx = -pad; dx <= pad; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rOut + 1.5 || d < rIn - 1.5) continue;
        const x = sx + dx;
        if (d > rOut || d < rIn) {
          buf[row + x] = dy > 6 ? outD : outC;
          continue;
        }
        const v = 0.72 - dy / rOut * 0.34 - dx / rOut * 0.16;
        buf[row + x] = sample(rCyan, clamp(v, 0.08, 1), x, y, 0.3);
      }
    }
    // Crisp ice-white arc glint upper-left of ring
    for (let a = -2.55; a <= -1.05; a += 0.03) {
      const gx = Math.round(sx + Math.cos(a) * 19.6);
      const gy = Math.round(CY + Math.sin(a) * 19.6);
      buf[gy * S + gx] = white;
    }
    if (flagPop > 0.25) {
      for (const [px, py] of [[sx, CY - 28], [sx + 22, CY - 22]]) {
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (Math.abs(dx) + Math.abs(dy) <= 3) buf[(py + dy) * S + (px + dx)] = rCyan[8];
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return onboarding_tour_hi;
}
]);
