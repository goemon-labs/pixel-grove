window.pixelBatch("1891-hi",[
function(){
const usergroup_hi = (() => {
  // グループ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#1a152e"),
    b: [hex("#132869"), hex("#1850b0"), hex("#1c88eb"), hex("#59c9ff"), hex("#bff5ff"), hex("#ffffff")],
    g: [hex("#0a3d2d"), hex("#127d47"), hex("#2ec474"), hex("#8df0a0"), hex("#dbffe0"), hex("#ffffff")],
    p: [hex("#381859"), hex("#632db0"), hex("#9c6cf7"), hex("#d5a8ff"), hex("#f2deff"), hex("#ffffff")]
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Pre-render one smooth glossy 3D person icon (head + rounded shoulders)
  function makePerson(headR, bodyRx, bodyRy, ramp) {
    const w = bodyRx * 2 + 10;
    const h = headR * 2 + bodyRy + 14;
    const cx = Math.floor(w / 2);
    const hy = headR + 4;
    const by = headR * 2 + 10 + bodyRy * 0.65;
    const buf = new Uint32Array(w * h);
    const occ = new Uint8Array(w * h);

    for (let j = 2; j < h - 2; j++) {
      for (let i = 2; i < w - 2; i++) {
        const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.06;
        // Head sphere
        const hx = (i - cx) / headR, dyh = (j - hy) / headR;
        const dh = Math.hypot(hx, dyh);
        if (dh <= 1.0) {
          const idx = j * w + i;
          occ[idx] = 1;
          const nz = Math.sqrt(Math.max(0, 1 - dh * dh));
          const diff = clamp(hx * -0.46 + dyh * -0.56 + nz * 0.69, 0, 1);
          const hLen = Math.hypot(-0.34, -0.46, 0.82);
          const spec = Math.pow(clamp((hx * -0.34 + dyh * -0.46 + nz * 0.82) / hLen, 0, 1), 20);
          if (spec > 0.72) buf[idx] = ramp[5];
          else if (spec > 0.48) buf[idx] = ramp[4];
          else {
            const val = clamp(0.14 + diff * 0.66 - (dh > 0.85 ? 0.16 : 0) + dither, 0, 1);
            buf[idx] = ramp[clamp(Math.floor(val * (ramp.length - 2)), 0, ramp.length - 2)];
          }
          continue;
        }
        // Rounded torso shoulders bust (flat bottom)
        if (j <= by + 6) {
          const bx = (i - cx) / bodyRx;
          const dyb = (j - by) / bodyRy;
          const db = Math.hypot(bx, Math.min(0, dyb));
          if (db <= 1.0) {
            const idx = j * w + i;
            occ[idx] = 1;
            const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, db * db)));
            let val = 0.18 + clamp(bx * -0.40 + dyb * -0.48 + nz * 0.74, 0, 1) * 0.58 + dither;
            if (j > by) val -= 0.16;
            if (bx < -0.32 && dyb < -0.25 && db > 0.55 && db < 0.88) val += 0.22;
            buf[idx] = ramp[clamp(Math.floor(val * (ramp.length - 2)), 0, ramp.length - 2)];
          }
        }
      }
    }

    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) {
      for (let i = 1; i < w - 1; i++) {
        const idx = j * w + i;
        if (occ[idx]) { out[idx] = buf[idx]; continue; }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
          out[idx] = P.outD;
        }
      }
    }
    return { w, h, cx, out };
  }

  const leftGreen = makePerson(18, 28, 30, P.g);
  const rightPurple = makePerson(18, 28, 30, P.p);
  const centerBlue = makePerson(23, 38, 38, P.b);

  function stamp(spr, cx0, topY) {
    const ox = Math.round(cx0 - spr.cx);
    for (let j = 0; j < spr.h; j++) {
      const ty = Math.round(topY + j);
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < spr.w; i++) {
        const col = spr.out[j * spr.w + i];
        if (!col) continue;
        const tx = ox + i;
        if (tx >= 0 && tx < size) data[ty * size + tx] = col;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const a = pulse(t, 3, 15, 25, 43);
    const b = pulse(t, 10, 22, 32, 50);

    // Back green (left) and purple (right) users peek outward in sequence!
    stamp(leftGreen, 49 - Math.round(8 * a), 46 - Math.round(7 * a));
    stamp(rightPurple, 115 + Math.round(8 * b), 46 - Math.round(7 * b));
    // Larger glossy blue foreground user
    stamp(centerBlue, 82, 36 + Math.round(Math.sin(t * Math.PI / 30) * 2));

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return usergroup_hi;
},
function(){
const hashtag_hi = (() => {
  // ハッシュタグ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#17152e"),
    b0: hex("#132569"), b1: hex("#184eb0"), b2: hex("#1987f2"),
    b3: hex("#52c7ff"), b4: hex("#b8f5ff"), w: hex("#fffdf5")
  };
  const ramp = [P.b0, P.b1, P.b2, P.b3, P.b4, P.w];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Capsule helper drawing rounded glossy slanted bars
  function drawBar(ax, ay, bx, by, r) {
    const vx = bx - ax, vy = by - ay;
    const l2 = vx * vx + vy * vy || 1;
    const x0 = Math.max(2, Math.floor(Math.min(ax, bx) - r - 4));
    const x1 = Math.min(size - 3, Math.ceil(Math.max(ax, bx) + r + 4));
    const y0 = Math.max(2, Math.floor(Math.min(ay, by) - r - 4));
    const y1 = Math.min(size - 3, Math.ceil(Math.max(ay, by) + r + 4));

    const rOut2 = (r + 2.5) * (r + 2.5);
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const pax = x - ax, pay = y - ay;
        const h = clamp((pax * vx + pay * vy) / l2, 0, 1);
        const dx = pax - vx * h, dy = pay - vy * h;
        const d2 = dx * dx + dy * dy;
        if (d2 > rOut2) continue;
        if (d2 > r2) { data[y * size + x] = P.outD; continue; }
        const nx = dx / r, ny = dy / r;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
        let val = 0.54 - ny * 0.36 - nx * 0.22 + dither;
        if (d2 > (r - 3.2) * (r - 3.2) && nx + ny < -0.2) val += 0.28;
        if (d2 > (r - 2.6) * (r - 2.6) && nx + ny > 0.35) val -= 0.22;
        data[y * size + x] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
      }
    }
  }

  function shine(cx0, cy0, r) {
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) <= Math.ceil(r * 0.5) ? P.w : P.b4;
      if (cx0 + i >= 0 && cx0 + i < size) data[cy0 * size + cx0 + i] = col;
      if (cy0 + i >= 0 && cy0 + i < size) data[(cy0 + i) * size + cx0] = col;
    }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const slide = Math.round(6 * (1 - pulse(t, 3, 14, 26, 42)));

    // Two slightly slanted upright bars
    drawBar(71, 28, 53, 136, 10.0);
    drawBar(111, 28, 93, 136, 10.0);

    // Two sleek horizontal crossbars sliding in from left & right!
    drawBar(32 - slide, 61, 132 - slide, 61, 10.0);
    drawBar(32 + slide, 103, 132 + slide, 103, 10.0);

    // Sequential crisp gleam across the four hash intersections
    const pts = [[64, 58, 0], [106, 58, 3], [99, 102, 6], [57, 102, 9]];
    for (const [jx, jy, wait] of pts) {
      const r = Math.round(7.5 * pulse(t - wait, 11, 15, 16, 21));
      if (r >= 2) shine(jx, jy, r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hashtag_hi;
},
function(){
const atsign_hi = (() => {
  // アットマーク　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#15192b"),
    t0: hex("#08334a"), t1: hex("#0a6478"), t2: hex("#0c9aa3"),
    t3: hex("#26d1c6"), t4: hex("#85fff0"), w: hex("#fffdf5")
  };
  const ramp = [P.t0, P.t1, P.t2, P.t3, P.t4, P.w];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 82, cy = 82;
  const outerR = 54, innerR = 23, rTube = 9.0;

  function segDist(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay;
    const t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
    const qx = ax + vx * t, qy = ay + vy * t;
    return [Math.hypot(px - qx, py - qy), px - qx, py - qy];
  }

  function shadeTube(x, y, minD, nX, nY) {
    if (minD > rTube) return P.outD;
    const nt = minD / rTube;
    const nz = Math.sqrt(Math.max(0, 1 - nt * nt));
    const nx = nX * nt, ny = nY * nt;
    const diff = clamp(nx * -0.45 + ny * -0.58 + nz * 0.68, 0, 1);
    const hLen = Math.hypot(-0.34, -0.48, 0.81);
    const spec = Math.pow(clamp((nx * -0.34 + ny * -0.48 + nz * 0.81) / hLen, 0, 1), 16);
    const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
    let val = 0.22 + diff * 0.58 + spec * 0.34 + dither;
    if (spec > 0.72) val = 1.0;
    return ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
  }

  // Precompute static "@" body (~95% of pixels) so each frame only updates the small animated lower-right tail (~0.2ms/frame!)
  const baseBuf = new Uint32Array(size * size);
  for (let y = 14; y < size - 14; y++) {
    for (let x = 14; x < size - 14; x++) {
      const dx = x - cx, dy = y - cy;
      let minD = Infinity, nX = 0, nY = 0;

      const ang = Math.atan2(dy, dx);
      const normA = ang < 0 ? ang + Math.PI * 2 : ang;
      // Right side of outer ring meets hook tangentially at y = cy + 16 (atan2(16, 54) ≈ 0.288 rad)
      if (normA >= 1.24 || normA <= 0.289) {
        const rad = Math.hypot(dx, dy);
        const rd = Math.abs(rad - outerR);
        if (rd < minD) {
          minD = rd;
          const s = rad >= outerR ? 1 : -1;
          nX = (dx / (rad || 1)) * s; nY = (dy / (rad || 1)) * s;
        }
      }

      const rIn = Math.hypot(dx + 3, dy);
      const rdIn = Math.abs(rIn - innerR);
      if (rdIn < minD) {
        minD = rdIn;
        const s = rIn >= innerR ? 1 : -1;
        nX = ((dx + 3) / (rIn || 1)) * s; nY = (dy / (rIn || 1)) * s;
      }

      const [sd1, sdx1, sdy1] = segDist(x, y, cx + 21, cy - 22, cx + 21, cy + 17);
      if (sd1 < minD) { minD = sd1; nX = sdx1 / (sd1 || 1); nY = sdy1 / (sd1 || 1); }
      // Hook center (37.5, 16), radius 16.5 -> tangent to stem (x=21) and outer ring (x=54) at dy=16!
      const hookD = Math.abs(Math.hypot(dx - 37.5, dy - 16) - 16.5);
      if (dy >= 15.5 && dy <= 42 && dx >= 12 && dx <= 64 && hookD < minD) {
        minD = hookD;
        const hr = Math.hypot(dx - 37.5, dy - 16) || 1;
        const s = hr >= 16.5 ? 1 : -1;
        nX = ((dx - 37.5) / hr) * s; nY = ((dy - 16) / hr) * s;
      }

      if (minD <= rTube + 2.5) baseBuf[y * size + x] = shadeTube(x, y, minD, nX, nY);
    }
  }

  function drawTailArc(endAng) {
    // Pass 1: crisp outer outline around dynamic lower-right curl (zero interior seam!)
    const rOut = rTube + 2.5;
    const riO = Math.ceil(rOut);
    for (let k = 0; k <= 24; k++) {
      const a = 1.24 + (endAng - 1.24) * (k / 24);
      const px = cx + Math.cos(a) * outerR;
      const py = cy + Math.sin(a) * outerR;
      for (let dy = -riO; dy <= riO; dy++) {
        for (let dx = -riO; dx <= riO; dx++) {
          if (dx * dx + dy * dy <= rOut * rOut) {
            const wx = Math.round(px + dx), wy = Math.round(py + dy);
            if (!data[wy * size + wx]) data[wy * size + wx] = P.outD;
          }
        }
      }
    }
    // Pass 2: smooth inner shaded teal tube matching static ring seamlessly
    const ri = Math.ceil(rTube);
    for (let k = 0; k <= 24; k++) {
      const a = 1.24 + (endAng - 1.24) * (k / 24);
      const px = cx + Math.cos(a) * outerR;
      const py = cy + Math.sin(a) * outerR;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= rTube) {
            const wx = Math.round(px + dx), wy = Math.round(py + dy);
            data[wy * size + wx] = shadeTube(wx, wy, d, dx / (d || 1), dy / (d || 1));
          }
        }
      }
    }
  }

  function shine(cx0, cy0, r) {
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) <= Math.ceil(r * 0.5) ? P.w : P.t4;
      if (cx0 + i >= 0 && cx0 + i < size) data[cy0 * size + cx0 + i] = col;
      if (cy0 + i >= 0 && cy0 + i < size) data[(cy0 + i) * size + cx0] = col;
    }
  }

  return function(frame = 0) {
    data.set(baseBuf);
    const t = frame % 64;
    const curl = 0.3 + 0.7 * Math.sin(t * Math.PI / 32);
    const endAng = 0.90 + 0.24 * curl;
    drawTailArc(endAng);

    if (t < 46) {
      const a = 1.56 + t * 0.11;
      shine(Math.round(cx + Math.cos(a) * outerR), Math.round(cy + Math.sin(a) * outerR), 7);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return atsign_hi;
},
function(){
const subtitles_hi = (() => {
  // 字幕　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#151324"),
    f0: hex("#282138"), f1: hex("#494f69"), f2: hex("#7c94bd"), f3: hex("#b8d4f5"), f4: hex("#e6f2ff"),
    s0: hex("#1a2047"), s1: hex("#263366"), s2: hex("#354582"), s3: hex("#4d62a3"),
    t0: hex("#8ea8d4"), t1: hex("#dceaff"), w: hex("#fffcf5"),
    led: hex("#24d4bd"), ledHi: hex("#9effeb")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function rrectSDF(x, y, hx, hy, r) {
    const qx = Math.max(Math.abs(x) - (hx - r), 0);
    const qy = Math.max(Math.abs(y) - (hy - r), 0);
    return Math.hypot(qx, qy) + Math.min(Math.max(Math.abs(x) - (hx - r), Math.abs(y) - (hy - r)), 0) - r;
  }

  const cx = 82, cy = 82;
  const hw = 66, hh = 48;
  const baseBuf = new Uint32Array(size * size);

  for (let y = 26; y <= 138; y++) {
    for (let x = 10; x <= 154; x++) {
      const dx = x - cx, dy = y - cy;
      const d = rrectSDF(dx, dy, hw, hh, 11);
      if (d > 2.4) continue;
      if (d > 0) { baseBuf[y * size + x] = P.outD; continue; }

      const isScreen = rrectSDF(dx, dy + 2, hw - 8, hh - 10, 6) < 0;
      if (!isScreen) {
        // Metallic anodized display bezel
        const u = (dx + hw) / (hw * 2), v = (dy + hh) / (hh * 2);
        let col;
        if (dy < -hh + 4) col = P.f4;
        else if (dx < -hw + 4) col = P.f3;
        else if (dy > hh - 6) col = P.f0;
        else if (dx > hw - 5) col = P.f1;
        else col = u + v < 1.0 ? P.f2 : P.f1;
        // Subtle teal power LED dot centered along bottom chin (NO play button!)
        if (Math.abs(dx) <= 6 && dy >= hh - 8 && dy <= hh - 4) {
          col = dy < hh - 6 ? P.ledHi : P.led;
        }
        baseBuf[y * size + x] = col;
      } else {
        // Deep navy video viewport with crisp diagonal subtle glass reflections
        const su = (dx + (hw - 8)) / ((hw - 8) * 2);
        const sv = (dy + 2 + (hh - 10)) / ((hh - 10) * 2);
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.08;
        const g1 = su * 0.8 + sv * 0.45;
        let col = P.s0;
        if (sv + dither < 0.48) col = P.s1;
        if (g1 > 0.24 && g1 < 0.36) col = P.s2;
        else if (g1 > 0.40 && g1 < 0.45) col = P.s3;
        if (Math.abs(dx) > hw - 10 || dy < -hh + 10 || dy > hh - 14) col = P.outD;
        baseBuf[y * size + x] = col;
      }
    }
  }

  function drawCaptionBar(x0, y0, width) {
    const w = Math.round(width);
    if (w < 4) return;
    const h = 9;
    const x1 = x0 + w;
    for (let j = 0; j < h; j++) {
      const ty = y0 + j;
      if (ty < 42 || ty > 114) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 28 || x > 136) continue;
        // Rounded pill ends
        if ((x === x0 || x === x1) && (j === 0 || j === h - 1)) continue;
        data[ty * size + x] = j >= h - 2 ? P.t0 : j <= 1 ? P.t1 : P.w;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(baseBuf);
    const t = frame % 72;
    const cycle = (t + 24) % 72;
    const progress = cycle % 36;
    const slide = Math.round(pulse(progress, 29, 35, 36, 38) * 16);

    const a = [[38, 26], [70, 34], [110, 18]];
    const b = [[38, 38], [82, 18], [106, 20]];
    const active = cycle < 36 ? a : b;
    const next = cycle < 36 ? b : a;

    // Two crisp abstract white subtitle bars scrolling & swapping smoothly (NO readable letters!)
    for (const [bx, bw] of active) {
      if (slide < 10) drawCaptionBar(bx, 84 - slide, bw);
    }
    for (const [bx, bw] of next) {
      const curW = Math.min(bw, (progress - 1) * 4.5 - (bx - 38));
      if (curW > 4) drawCaptionBar(bx, 100 - slide, curW);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return subtitles_hi;
},
function(){
const accessibility_hi = (() => {
  // アクセシビリティ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#17152e"),
    b0: hex("#0e2b6e"), b1: hex("#1352bf"), b2: hex("#1885e6"),
    b3: hex("#3eb0ff"), b4: hex("#94e8ff"),
    w0: hex("#b8d4f2"), w1: hex("#e4f0ff"), w2: hex("#fffcf5"), w: hex("#ffffff")
  };
  const ramp = [P.b0, P.b1, P.b2, P.b3, P.b4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 82, cy = 82, R = 64;
  const baseBuf = new Uint32Array(size * size);

  // Pre-render sleek glossy 3D blue circular badge
  for (let y = 14; y < size - 14; y++) {
    for (let x = 14; x < size - 14; x++) {
      const dx = (x - cx) / R, dy = (y - cy) / R;
      const d = Math.hypot(dx, dy);
      if (d > 1 + 2.4 / R) continue;
      if (d > 1.0) { baseBuf[y * size + x] = P.outD; continue; }

      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
      const diff = clamp(dx * -0.38 + dy * -0.52 + nz * 0.76, 0, 1);
      let val = 0.22 + diff * 0.56 + dither;
      if (d > 0.88) val -= 0.26 * ((d - 0.88) / 0.12);
      // Soft glossy crescent sheen along upper-left rim
      if (d > 0.72 && d < 0.86 && dx < -0.1 && dy < -0.25) val += 0.28;
      if (d > 0.74 && d < 0.82 && dx < -0.32 && dy < -0.35) val = 1.0;
      baseBuf[y * size + x] = val > 0.94 ? P.w : ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
    }
  }

  function capsule(ax, ay, bx, by, r) {
    const vx = bx - ax, vy = by - ay;
    const l2 = vx * vx + vy * vy || 1;
    const x0 = Math.max(2, Math.floor(Math.min(ax, bx) - r - 3));
    const x1 = Math.min(size - 3, Math.ceil(Math.max(ax, bx) + r + 3));
    const y0 = Math.max(2, Math.floor(Math.min(ay, by) - r - 3));
    const y1 = Math.min(size - 3, Math.ceil(Math.max(ay, by) + r + 3));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const h = clamp(((x - ax) * vx + (y - ay) * vy) / l2, 0, 1);
        const d = Math.hypot(x - (ax + vx * h), y - (ay + vy * h));
        if (d > r + 1.8) continue;
        if (d > r) data[y * size + x] = P.b0;
        else data[y * size + x] = (y - (ay + vy * h) > r * 0.35) ? P.w0 : P.w2;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(baseBuf);
    const t = frame % 72;
    const lift = pulse(t, 5, 23, 32, 57);

    // Shimmering white light arc gliding along outer perimeter of the blue badge
    const a0 = t * Math.PI / 36 - 2.0;
    for (let j = 0; j < 14; j++) {
      const a = a0 - j * 0.055;
      const gx = Math.round(cx + Math.cos(a) * 53);
      const gy = Math.round(cy + Math.sin(a) * 53);
      const rad = j < 5 ? 3 : 2;
      const col = j < 6 ? P.w : P.b4;
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          if (Math.hypot(dx, dy) <= rad) data[(gy + dy) * size + (gx + dx)] = col;
        }
      }
    }

    // Crisp white Vitruvian accessibility human figure (arms raising gently outward & back!)
    const armLiftY = Math.round(11 * lift);
    capsule(82, 68, 42, 68 - armLiftY, 6.2); // left arm
    capsule(82, 68, 122, 68 - armLiftY, 6.2); // right arm
    capsule(82, 66, 82, 92, 9.5);             // torso
    capsule(80, 90, 62, 122, 6.5);            // left leg
    capsule(84, 90, 102, 122, 6.5);           // right leg

    // Crisp white round head with soft lower shading
    const hcx = 82, hcy = 44, hr = 11.5;
    for (let y = hcy - 14; y <= hcy + 14; y++) {
      for (let x = hcx - 14; x <= hcx + 14; x++) {
        const d = Math.hypot(x - hcx, y - hcy);
        if (d > hr + 1.8) continue;
        if (d > hr) data[y * size + x] = P.b0;
        else if (d > hr * 0.72 && (x - hcx) + (y - hcy) > 3) data[y * size + x] = P.w0;
        else data[y * size + x] = P.w;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return accessibility_hi;
},
function(){
const qrcode_hi = (() => {
  // QRコード　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#171629"),
    f0: hex("#495171"), f1: hex("#b3c3db"), f2: hex("#deeafa"), w: hex("#fffdf8"),
    n0: hex("#172043"), n1: hex("#263466"),
    a0: hex("#1048ab"), a1: hex("#128bef"), a2: hex("#4ec4ff"), a3: hex("#b5f2ff")
  };

  function rrectSDF(x, y, hx, hy, r) {
    const qx = Math.max(Math.abs(x) - (hx - r), 0);
    const qy = Math.max(Math.abs(y) - (hy - r), 0);
    return Math.hypot(qx, qy) + Math.min(Math.max(Math.abs(x) - (hx - r), Math.abs(y) - (hy - r)), 0) - r;
  }

  // White rounded QR tile card with crisp beveled frame
  const baseBuf = new Uint32Array(size * size);
  const cx = 82, cy = 82, hw = 64;
  for (let y = 14; y < size - 14; y++) {
    for (let x = 14; x < size - 14; x++) {
      const dx = x - cx, dy = y - cy;
      const d = rrectSDF(dx, dy, hw, hw, 10);
      if (d > 2.4) continue;
      if (d > 0) { baseBuf[y * size + x] = P.outD; continue; }
      if (dy > hw - 6) baseBuf[y * size + x] = P.f0;
      else if (dy > hw - 10 || dx > hw - 6) baseBuf[y * size + x] = P.f1;
      else if (dx < -hw + 5 || dy < -hw + 5) baseBuf[y * size + x] = P.f2;
      else baseBuf[y * size + x] = P.w;
    }
  }

  // Crisp QR module grid (21 x 21 modules @ 5px each = 105px centered at 82 -> origin 29, 29)
  const mod = 5;
  const gx0 = 29, gy0 = 29;
  function fillMod(mx, my, col) {
    for (let j = 0; j < mod; j++) {
      for (let i = 0; i < mod; i++) {
        data[(gy0 + my * mod + j) * size + (gx0 + mx * mod + i)] = col;
      }
    }
  }
  function fillModBase(mx, my, col) {
    for (let j = 0; j < mod; j++) {
      for (let i = 0; i < mod; i++) {
        baseBuf[(gy0 + my * mod + j) * size + (gx0 + mx * mod + i)] = col;
      }
    }
  }

  // Deterministic pseudo-QR data dot pattern (NO finder zones, clean whitespace borders!)
  const bits = [
    [9,0],[11,0],[10,1],[12,1],[8,2],[9,2],[11,2],[12,3],[9,4],[10,4],[12,4],[8,5],[11,5],[10,6],[12,6],
    [8,7],[9,8],[11,8],[12,8],[14,8],[16,8],[18,8],[20,8],
    [0,8],[2,8],[4,8],[6,8],[3,9],[5,9],[8,9],[11,9],[13,9],[15,9],[17,9],[19,9],
    [1,10],[3,10],[6,10],[8,10],[10,10],[12,10],[16,10],[18,10],[20,10],
    [0,11],[4,11],[5,11],[7,11],[9,11],[12,11],[14,11],[15,11],[19,11],
    [2,12],[3,12],[6,12],[10,12],[11,12],[13,12],[17,12],[18,12],[20,12],
    [8,13],[10,13],[12,13],[15,13],[16,13],[19,13],
    [9,14],[11,14],[14,14],[17,14],[20,14],
    [8,15],[12,15],[13,15],[16,15],[18,15],[19,15],
    [10,16],[11,16],[15,16],[17,16],[20,16],
    [8,17],[9,17],[13,17],[14,17],[18,17],
    [10,18],[12,18],[15,18],[16,18],[19,18],[20,18],
    [8,19],[11,19],[14,19],[17,19],[18,19],
    [9,20],[10,20],[13,20],[16,20],[20,20]
  ];
  for (const [mx, my] of bits) {
    fillModBase(mx, my, (mx + my) % 3 === 0 ? P.n1 : P.n0);
  }

  // Helper draws one 7x7 finder corner square (dark navy or glowing blue!)
  function drawFinder(fx, fy, active, scanRow) {
    for (let j = 0; j < 7; j++) {
      for (let i = 0; i < 7; i++) {
        const edge = i === 0 || i === 6 || j === 0 || j === 6;
        const core = i >= 2 && i <= 4 && j >= 2 && j <= 4;
        if (!edge && !core) {
          fillMod(fx + i, fy + j, P.w);
          continue;
        }
        if (!active) {
          fillMod(fx + i, fy + j, (j === 0 && i < 5) ? P.n1 : P.n0);
        } else {
          let col = edge ? (j < 2 ? P.a2 : j > 5 ? P.a0 : P.a1) : (j === scanRow ? P.a3 : P.a2);
          fillMod(fx + i, fy + j, col);
        }
      }
    }
  }

  const finders = [[0, 0], [14, 0], [0, 14]];

  return function(frame = 0) {
    data.set(baseBuf);
    const t = frame % 60;
    finders.forEach(([fx, fy], idx) => {
      const age = t - idx * 14;
      const active = age >= 5 && age < 17;
      const scanRow = (age >= 7 && age < 13) ? 2 + Math.floor((age - 7) / 2) : -1;
      drawFinder(fx, fy, active, scanRow);
    });
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return qrcode_hi;
},
function(){
const edit_hi = (() => {
  // 編集　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#211624"),
    y0: hex("#7c3e18"), y1: hex("#c46a1a"), y2: hex("#f5a618"), y3: hex("#ffda47"), y4: hex("#fff59e"),
    w0: hex("#8f502a"), w1: hex("#cf8f54"), w2: hex("#f7d294"), w3: hex("#ffeed0"),
    e0: hex("#6e142e"), e1: hex("#bd2244"), e2: hex("#f74f63"), e3: hex("#ffa6a8"),
    f0: hex("#3b3a54"), f1: hex("#7382a6"), f2: hex("#b8ccf0"), f3: hex("#eef7ff"),
    b0: hex("#132869"), b1: hex("#1856bd"), b2: hex("#1a92f5"), b3: hex("#66d4ff"), b4: hex("#c4f7ff")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Pre-render sleek diagonal yellow wooden pencil pointing cleanly down-left (sized cleanly to fit whole eraser!)
  const pw = 104, ph = 104;
  const penBuf = new Uint32Array(pw * ph);
  const penOcc = new Uint8Array(pw * ph);
  const invS = 1 / Math.SQRT2;
  const tipX = 12, tipY = 92;

  for (let j = 2; j < ph - 2; j++) {
    for (let i = 2; i < pw - 2; i++) {
      const dx = i - tipX, dy = j - tipY;
      // u along pencil shaft from tip (0) to eraser end (100), v perpendicular across width
      const u = (dx - dy) * invS;
      const v = (dx + dy) * invS;
      if (u < 0 || u > 100) continue;
      let halfW = 11.5;
      if (u < 23) halfW = 11.5 * (u / 23);
      if (u > 89) {
        const cap = (u - 89) / 11;
        halfW = 11.5 * Math.sqrt(Math.max(0, 1 - cap * cap));
      }
      if (Math.abs(v) > halfW) continue;
      const idx = j * pw + i;
      penOcc[idx] = 1;
      const vn = v / Math.max(1, halfW);

      if (u < 7.5) {
        penBuf[idx] = vn < -0.2 ? P.f1 : P.outD;
      } else if (u < 23) {
        penBuf[idx] = vn < -0.35 ? P.w3 : vn < 0.2 ? P.w2 : vn < 0.65 ? P.w1 : P.w0;
      } else if (u < 76) {
        if (vn < -0.33) penBuf[idx] = vn < -0.78 ? P.y2 : P.y4;
        else if (vn < 0.35) penBuf[idx] = P.y3;
        else penBuf[idx] = vn < 0.78 ? P.y2 : P.y1;
      } else if (u < 88) {
        const ridge = (Math.round(u) % 4 === 0) ? -1 : 0;
        let col = vn < -0.45 ? P.f3 : vn < 0.15 ? P.f2 : vn < 0.65 ? P.f1 : P.f0;
        if (ridge) col = vn < 0 ? P.f2 : P.f0;
        penBuf[idx] = col;
      } else {
        penBuf[idx] = vn < -0.35 ? P.e3 : vn < 0.25 ? P.e2 : vn < 0.7 ? P.e1 : P.e0;
      }
    }
  }
  const penSprite = new Uint32Array(pw * ph);
  for (let j = 1; j < ph - 1; j++) {
    for (let i = 1; i < pw - 1; i++) {
      const idx = j * pw + i;
      if (penOcc[idx]) { penSprite[idx] = penBuf[idx]; continue; }
      if (penOcc[idx - 1] || penOcc[idx + 1] || penOcc[idx - pw] || penOcc[idx + pw]) {
        penSprite[idx] = P.outD;
      }
    }
  }

  function drawUnderline(x0, x1, y0) {
    const h = 14;
    const r = 7;
    const len = x1 - x0;
    if (len < 6) return;
    for (let j = 0; j < h; j++) {
      const ty = y0 + j;
      for (let tx = x0; tx <= x1; tx++) {
        const cx0 = tx < x0 + r ? x0 + r : tx > x1 - r ? x1 - r : tx;
        const d = Math.hypot(tx - cx0, j - (r - 0.5));
        if (d > r) continue;
        if (d > r - 2.2) { data[ty * size + tx] = P.outD; continue; }
        if (j < 4) data[ty * size + tx] = tx - x0 < len * 0.4 ? P.b4 : P.b3;
        else if (j < 8) data[ty * size + tx] = P.b2;
        else if (j < 10) data[ty * size + tx] = P.b1;
        else data[ty * size + tx] = P.b0;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const h = (t + 29) % 60;
    const write = pulse(h, 6, 28, 36, 52);
    const raise = 1 - pulse(h, 1, 6, 28, 37);

    // Blue underline drawn dynamically beneath pencil tip (safe margins so full eraser stays inside canvas!)
    const tipWorldX = 36 + Math.round(40 * write);
    const tipWorldY = 122 - Math.round(8 * raise);
    drawUnderline(20, Math.max(44, tipWorldX + 4), 121);

    // Subtle rock & lift animation of pencil
    const ang = -0.04 + 0.08 * raise - 0.08 * write;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 12; y < 146; y++) {
      const dy = y - tipWorldY;
      for (let x = 14; x < 156; x++) {
        const dx = x - tipWorldX;
        const sx = Math.round(tipX + ca * dx + sa * dy);
        const sy = Math.round(tipY + (-sa * dx + ca * dy));
        if (sx < 0 || sx >= pw || sy < 0 || sy >= ph) continue;
        const col = penSprite[sy * pw + sx];
        if (col) data[y * size + x] = col;
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return edit_hi;
},
function(){
const applause_hi = (() => {
  // 拍手　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#2d1522"), outM: hex("#632b18"),
    g0: hex("#702d16"), g1: hex("#ab5218"), g2: hex("#de7d1e"),
    g3: hex("#ffaa2e"), g4: hex("#ffd452"), g5: hex("#fff29e"),
    s0: hex("#6e2214"), s1: hex("#ff7724"), s2: hex("#ffde59")
  };
  const goldR = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Build one stylized rounded golden clapping hand pointing upper-right (no sleeve!)
  function makeHand(darkShift) {
    const w = 104, h = 112;
    const hBuf = new Float32Array(w * h);
    const occ = new Uint8Array(w * h);

    function cap(ax, ay, bx, by, r, weight) {
      const vx = bx - ax, vy = by - ay;
      const l2 = vx * vx + vy * vy || 1;
      const x0 = Math.max(2, Math.floor(Math.min(ax, bx) - r - 1));
      const x1 = Math.min(w - 3, Math.ceil(Math.max(ax, bx) + r + 1));
      const y0 = Math.max(2, Math.floor(Math.min(ay, by) - r - 1));
      const y1 = Math.min(h - 3, Math.ceil(Math.max(ay, by) + r + 1));
      for (let j = y0; j <= y1; j++) {
        for (let i = x0; i <= x1; i++) {
          const t = clamp(((i - ax) * vx + (j - ay) * vy) / l2, 0, 1);
          const d = Math.hypot(i - (ax + vx * t), j - (ay + vy * t));
          if (d <= r) {
            const idx = j * w + i;
            occ[idx] = 1;
            const z = Math.sqrt(Math.max(0, 1 - (d / r) * (d / r))) * weight;
            if (z > hBuf[idx]) hBuf[idx] = z;
          }
        }
      }
    }

    // Plump rounded palm
    cap(42, 74, 52, 62, 22, 1.0);
    // Thumb angled up-left
    cap(28, 66, 22, 42, 7.5, 0.9);
    // Four warm rounded fingers fanning gracefully toward upper-right
    cap(40, 52, 46, 22, 7.0, 0.92);
    cap(50, 54, 62, 19, 7.2, 0.96);
    cap(59, 60, 74, 28, 6.8, 0.92);
    cap(66, 68, 82, 46, 6.0, 0.85);

    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) {
      for (let i = 1; i < w - 1; i++) {
        const idx = j * w + i;
        if (occ[idx]) {
          const hx = (hBuf[idx + 1] - hBuf[idx - 1]) * 4.5;
          const hy = (hBuf[idx + w] - hBuf[idx - w]) * 4.5;
          const nl = Math.hypot(-hx, -hy, 1.0) || 1;
          const diff = clamp((-hx * -0.45 - hy * -0.58 + 0.68) / nl, 0, 1);
          const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.06;
          const val = clamp(0.18 + diff * 0.72 + darkShift + dither, 0, 1);
          out[idx] = goldR[clamp(Math.floor(val * (goldR.length - 1)), 0, goldR.length - 1)];
          continue;
        }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
          out[idx] = j > 72 ? P.outD : P.outM;
        }
      }
    }
    return { w, h, pivX: 38, pivY: 82, out };
  }

  const backHand = makeHand(-0.18);
  const frontHand = makeHand(0.06);

  function stampRot(spr, worldPivX, worldPivY, ang, ox, oy) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 12; y < 152; y++) {
      const dy = y - (worldPivY + oy);
      for (let x = 12; x < 152; x++) {
        const dx = x - (worldPivX + ox);
        const sx = Math.round(spr.pivX + ca * dx + sa * dy);
        const sy = Math.round(spr.pivY + (-sa * dx + ca * dy));
        if (sx < 0 || sx >= spr.w || sy < 0 || sy >= spr.h) continue;
        const col = spr.out[sy * spr.w + sx];
        if (col) data[y * size + x] = col;
      }
    }
  }

  function drawSpark(ax, ay, bx, by) {
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
    for (const [r, col] of [[4.2, P.s0], [2.6, P.s1], [1.1, P.s2]]) {
      const ri = Math.ceil(r);
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const px0 = ax + (bx - ax) * f, py0 = ay + (by - ay) * f;
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (Math.hypot(dx, dy) <= r) {
              const px = Math.round(px0 + dx), py = Math.round(py0 + dy);
              if (px >= 2 && px < size - 2 && py >= 2 && py < size - 2) data[py * size + px] = col;
            }
          }
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 54;
    const clap = Math.max(pulse(t, 2, 8, 10, 16), pulse(t, 16, 21, 23, 32));
    const space = 1 - clap;

    stampRot(backHand, 64, 122, -0.24 * space, -Math.round(12 * space), -8);
    stampRot(frontHand, 68, 126, 0.16 * space, Math.round(6 * space), Math.round(4 * space));

    // Snappy orange clap bursts popping above fingertips on each impact!
    const pop = Math.max(pulse(t, 7, 9, 10, 14), pulse(t, 20, 22, 23, 28));
    if (pop > 0.05) {
      for (const [x, y, dx, dy] of [[44, 42, -10, -14], [76, 26, 0, -14], [116, 40, 11, -12]]) {
        drawSpark(x, y, x + dx * pop, y + dy * pop);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return applause_hi;
},
function(){
const quotation_hi = (() => {
  // 引用　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#211230"),
    p0: hex("#3b1a59"), p1: hex("#632ab0"), p2: hex("#9452f0"),
    p3: hex("#c99eff"), p4: hex("#ecd6ff"), w: hex("#fffdf5")
  };
  const ramp = [P.p0, P.p1, P.p2, P.p3, P.p4, P.w];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Pre-render one plump glossy purple closing quotation mark comma shape
  const qw = 62, qh = 98;
  const qBuf = new Uint32Array(qw * qh);
  const qOcc = new Uint8Array(qw * qh);
  const hBuf = new Float32Array(qw * qh);

  for (let j = 2; j < qh - 2; j++) {
    for (let i = 2; i < qw - 2; i++) {
      // Round plump upper ball + curving tapered tail sweeping downward-left!
      const headD = Math.hypot((i - 32) / 23, (j - 30) / 23);
      let hit = headD <= 1.0;
      let z = hit ? Math.sqrt(Math.max(0, 1 - headD * headD)) : 0;

      // Sweeping curved lower comma tail
      if (j >= 28 && j <= 90) {
        const t = (j - 28) / 62;
        const cxTail = 52 - Math.pow(t, 1.45) * 38;
        const rTail = 14.5 * (1 - t * 0.72) + 2.5;
        const dxT = (i - cxTail) / rTail;
        if (Math.abs(dxT) <= 1.0 && i <= 54) {
          hit = true;
          const tz = Math.sqrt(Math.max(0, 1 - dxT * dxT)) * (1 - t * 0.35);
          if (tz > z) z = tz;
        }
      }
      if (!hit) continue;
      const idx = j * qw + i;
      qOcc[idx] = 1;
      hBuf[idx] = z;
    }
  }

  for (let j = 2; j < qh - 2; j++) {
    for (let i = 2; i < qw - 2; i++) {
      const idx = j * qw + i;
      if (!qOcc[idx]) continue;
      const hx = (hBuf[idx + 1] - hBuf[idx - 1]) * 4.5;
      const hy = (hBuf[idx + qw] - hBuf[idx - qw]) * 4.5;
      const nl = Math.hypot(-hx, -hy, 1.0) || 1;
      const nx = -hx / nl, ny = -hy / nl, nz = 1.0 / nl;
      const diff = clamp(nx * -0.45 + ny * -0.58 + nz * 0.68, 0, 1);
      const hLen = Math.hypot(-0.34, -0.46, 0.82);
      const spec = Math.pow(clamp((nx * -0.34 + ny * -0.46 + nz * 0.82) / hLen, 0, 1), 18);
      const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.06;
      if (spec > 0.70) qBuf[idx] = P.w;
      else if (spec > 0.45) qBuf[idx] = P.p4;
      else {
        const val = clamp(0.14 + diff * 0.68 + dither, 0, 1);
        qBuf[idx] = ramp[clamp(Math.floor(val * (ramp.length - 2)), 0, ramp.length - 2)];
      }
    }
  }

  const qSprite = new Uint32Array(qw * qh);
  for (let j = 1; j < qh - 1; j++) {
    for (let i = 1; i < qw - 1; i++) {
      const idx = j * qw + i;
      if (qOcc[idx]) { qSprite[idx] = qBuf[idx]; continue; }
      if (qOcc[idx - 1] || qOcc[idx + 1] || qOcc[idx - qw] || qOcc[idx + qw]) {
        qSprite[idx] = P.outD;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;

    // Pair of glossy purple closing quotes hopping with playful squash & stretch!
    for (let k = 0; k < 2; k++) {
      const h = t - k * 7;
      const up = pulse(h, 1, 9, 10, 18);
      const lift = Math.round(Math.sin(up * Math.PI / 2) * 14);
      const sq = pulse(h, 17, 19, 20, 24);
      const sx = 1 + 0.05 * sq;
      const sy = 1 - 0.10 * sq;
      const cx0 = k === 0 ? 50 : 114;
      const botY = 132 - lift;
      const dw = Math.round(qw * sx), dh = Math.round(qh * sy);
      const ox = Math.round(cx0 - dw / 2), oy = botY - dh;

      for (let j = 0; j < dh; j++) {
        const sj = Math.min(qh - 1, Math.floor(j * qh / dh));
        const ty = oy + j;
        if (ty < 0 || ty >= size) continue;
        for (let i = 0; i < dw; i++) {
          const si = Math.min(qw - 1, Math.floor(i * qw / dw));
          const col = qSprite[sj * qw + si];
          if (!col) continue;
          const tx = ox + i;
          if (tx >= 0 && tx < size) data[ty * size + tx] = col;
        }
      }

      // Glossy traveling sheen flash across rounded upper dome!
      if (h >= 23 && h <= 33) {
        const gx = Math.round(cx0 - 10 + (h - 27) * 2.0);
        const gy = oy + 20;
        for (let i = -5; i <= 5; i++) {
          data[gy * size + gx + i] = P.w;
          data[(gy + 1) * size + gx + i] = P.p4;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return quotation_hi;
},
function(){
const speedometer_hi = (() => {
  // 速度計　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 164;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const P = {
    outD: hex("#151224"),
    m0: hex("#26243c"), m1: hex("#495070"), m2: hex("#7c91b2"), m3: hex("#b8d0e8"), m4: hex("#ebf4ff"), w: hex("#fffcf5"),
    d0: hex("#142245"), d1: hex("#1e3666"), d2: hex("#2b4d8a"),
    g0: hex("#0e7d4a"), g1: hex("#1ec96b"), g2: hex("#94f58a"),
    y0: hex("#d98014"), y1: hex("#ffb81c"), y2: hex("#fff07a"),
    r0: hex("#6e142c"), r1: hex("#cc1c36"), r2: hex("#fa3945"), r3: hex("#ff8f8a")
  };
  const metalR = [P.m0, P.m1, P.m2, P.m3, P.m4, P.w];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 82, cy = 104;
  const outerR = 66, dialR = 54;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  // Open-bottom semicircular speedometer housing (deep blue face + metallic bezel + green/yellow/red gauge arcs, NO numbers!)
  for (let y = 26; y <= 130; y++) {
    for (let x = 10; x <= 154; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx); // -PI (left) .. 0 (top) .. PI (bottom)
      if (dy > 20 || d > outerR) continue;
      // Clean flat angled bevel along open bottom lip
      if (dy > 16 && d < outerR - 8) continue;

      const idx = y * size + x;
      occ[idx] = 1;
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;

      if (d > dialR || dy > 10) {
        // Thick brushed silver metallic bezel ring
        const t = clamp((d - dialR) / (outerR - dialR), 0, 1);
        let val = 0.34 + 0.48 * Math.sin(t * Math.PI) - (dy / outerR) * 0.22 - (dx / outerR) * 0.14 + dither;
        if (dx < -8 && dy < -18 && t > 0.25 && t < 0.65) val = 1.0;
        if (dy > 10 && d <= dialR) val = 0.18 + (dx < 0 ? 0.12 : 0);
        baseBuf[idx] = metalR[clamp(Math.floor(val * (metalR.length - 1)), 0, metalR.length - 1)];
      } else {
        // Deep navy glossy speedometer dial face
        const u = dx / dialR, v = dy / dialR;
        let col = (Math.hypot(u + 0.2, v + 0.3) < 0.72) ? P.d2 : (d > dialR - 6 ? P.d0 : P.d1);

        // Color-coded performance arc band (green left, yellow middle, red right)
        if (d >= 36 && d <= 48 && dy <= 6) {
          const arcT = (ang + Math.PI) / Math.PI; // ~0 left -> 1 right
          if (arcT >= 0.04 && arcT <= 0.96) {
            if (arcT < 0.36) col = d > 44 ? P.g2 : d > 39 ? P.g1 : P.g0;
            else if (arcT < 0.67) col = d > 44 ? P.y2 : d > 39 ? P.y1 : P.y0;
            else col = d > 44 ? P.r3 : d > 39 ? P.r2 : P.r1;
          }
          // Crisp dark radial tick divider gaps (NO numbers!)
          const tick = ((arcT * 10) % 1);
          if (tick < 0.09 && arcT > 0.06 && arcT < 0.94) col = P.d0;
        }
        // Subtle inner white gauge tick notches
        if (d >= 30 && d <= 34 && dy <= 4) {
          const arcT = (ang + Math.PI) / Math.PI;
          if (Math.abs(((arcT * 8) % 1) - 0.5) < 0.06 && arcT > 0.08 && arcT < 0.92) col = P.m4;
        }
        baseBuf[idx] = col;
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = P.outD;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = frame % 72;
    const rate = pulse(t, 4, 27, 39, 64);
    const settle = pulse(t, 26, 29, 30, 33) - 0.6 * pulse(t, 33, 36, 37, 40);
    // Needle sweeps smoothly from green left all the way to red right with a tiny bounce!
    const a = -2.86 + 2.58 * (rate * rate * (3 - 2 * rate)) + 0.16 * settle;
    const ca = Math.cos(a), sa = Math.sin(a);
    const nx = -sa, ny = ca;

    // Tapered glossy crimson needle pointing outward along angle a
    for (let y = 40; y <= 122; y++) {
      for (let x = 22; x <= 142; x++) {
        const dx = x - cx, dy = y - cy;
        const along = dx * ca + dy * sa;
        const across = dx * nx + dy * ny;
        if (along < -8 || along > 48) continue;
        const halfW = along < 0 ? 5.2 : 5.2 * (1 - (along / 48) * 0.78);
        if (Math.abs(across) > halfW + 1.8) continue;
        if (Math.abs(across) > halfW) { data[y * size + x] = P.outD; continue; }
        data[y * size + x] = across < -halfW * 0.2 ? P.r3 : across < halfW * 0.35 ? P.r2 : P.r0;
      }
    }

    // Polished silver central pivot hub cap
    const hubR = 12;
    for (let dy = -hubR - 2; dy <= hubR + 2; dy++) {
      for (let dx = -hubR - 2; dx <= hubR + 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > hubR + 2.0) continue;
        const px = cx + dx, py = cy + dy;
        if (d > hubR) { data[py * size + px] = P.outD; continue; }
        if (Math.hypot(dx + 3.5, dy + 3.5) < 3.5) data[py * size + px] = P.w;
        else if (dx + dy < 0) data[py * size + px] = P.m3;
        else if (d > hubR - 2.5) data[py * size + px] = P.m0;
        else data[py * size + px] = P.m2;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return speedometer_hi;
}
]);
