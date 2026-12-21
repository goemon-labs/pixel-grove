window.pixelBatch("2081-mono",[
function(){
const kalimba_mono = (() => {
  // カリンバ　12fps・66コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  const cx = 78;
  const base = new Uint8Array(size * size);

  // Rounded wooden kalimba sound box
  for (let y = 14; y <= 142; y++) {
    for (let x = 22; x <= 134; x++) {
      const idx = y * size + x;
      const dBox = sdRoundBox(x, y, cx, 78, 49, 59, 13);
      if (dBox > 0) continue;
      if (dBox > -2.8) { base[idx] = 2; continue; }

      // Bottom edge bevel thickness shadow
      if (y > 128) {
        base[idx] = bayer[y & 3][x & 3] < (y < 130 ? 13 : 9.8) ? 2 : 1;
        continue;
      }

      // Circular recessed sound hole centered at bottom half (78, 102)
      const dHole = Math.hypot(x - cx, y - 101);
      if (dHole < 19.5) {
        if (dHole > 16.5) base[idx] = (x + y < 179) ? 2 : 1; // crisp beveled ring rim
        else if (dHole > 13.0) base[idx] = 2;
        else base[idx] = bayer[y & 3][x & 3] < (13.8 - dHole * 0.25) ? 2 : 1; // deep dark interior
        continue;
      }

      // Warm engraved wood grain lines curving vertically along soundbox
      const grain = Math.sin(x * 0.65 + Math.sin(y * 0.08) * 1.4);
      const u = (x - 29) / 98;
      let d = 2.6 + u * 3.8 + (grain > 0.72 ? 3.2 : (grain < -0.78 ? -1.4 : 0));
      if (y < 29) d -= 1.8; // top sunlit rim
      // Upper wood bolster cushion ridge behind metal tines
      if (y > 29 && y < 37) d = 8.2;
      base[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
    }
  }

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  function drawTine(tx, len, buzz) {
    const w = 6.2;
    const y0 = 27;
    const y1 = Math.round(y0 + len);
    for (let y = y0; y <= y1; y++) {
      for (let x = Math.floor(tx - w / 2); x <= Math.ceil(tx + w / 2); x++) {
        const dx = Math.abs(x - tx);
        const isTip = y > y1 - 3 && dx > 2.2;
        if (isTip) continue;
        if (dx > w / 2 - 1.2 || y === y0 || y === y1) { setPx(x, y, BLACK); continue; }
        // Gleaming brushed silver metal key
        const lit = x < tx || Math.abs(buzz) > 0.35;
        setPx(x, y, lit ? WHITE : (bayer[y & 3][x & 3] < 4.5 ? BLACK : WHITE));
      }
    }
    if (Math.abs(buzz) > 0.3) {
      // Crisp white vibration motion tick at tip
      for (let x = Math.floor(tx - 2); x <= Math.ceil(tx + 2); x++) setPx(x, y1 - 5, WHITE);
    }
  }

  function drawBridge() {
    for (let y = 39; y <= 49; y++) {
      for (let x = 32; x <= 124; x++) {
        const d = sdRoundBox(x, y, cx, 44, 44, 4.2, 2.0);
        if (d > 0) continue;
        if (d > -1.8) { setPx(x, y, BLACK); continue; }
        setPx(x, y, y < 43 ? WHITE : (bayer[y & 3][x & 3] < 8.5 ? BLACK : WHITE));
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 66;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // 11 fan-arranged metal tines (longest in center!)
    for (let i = 0; i < 11; i++) {
      const n = (t + 66 - i * 6) % 66;
      const buzz = n < 13 ? Math.sin(2.53 * n) * (13 - n) / 13 : 0;
      const len = 54 - Math.abs(i - 5) * 4.4 + buzz * 4.0;
      drawTine(38 + i * 8, len, buzz);
    }

    drawBridge();

    // Orbiting bright glint arc on sound hole bevel rim
    const phase = t * Math.PI / 33;
    const gx = cx + Math.round(17 * Math.cos(phase));
    const gy = 101 + Math.round(17 * Math.sin(phase));
    for (let j = -1; j <= 1; j++) {
      for (let i = -2; i <= 2; i++) setPx(gx + i, gy + j, WHITE);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kalimba_mono;
},
function(){
const conga_mono = (() => {
  // コンガ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  const cx = 78;
  const base = new Uint8Array(size * size);

  function drumHalfW(y) {
    // Tall plump barrel tapering down smoothly toward foot (y=36..138)
    const v = clamp((y - 36) / 102, 0, 1);
    if (v < 0.25) return 44 + Math.sin((v / 0.25) * Math.PI * 0.5) * 4.5;
    return 48.5 - Math.pow((v - 0.25) / 0.75, 1.35) * 20.5;
  }

  for (let y = 18; y <= 142; y++) {
    for (let x = 22; x <= 134; x++) {
      const idx = y * size + x;

      // Wooden barrel drum body below rim collar
      if (y >= 36 && y <= 136) {
        const hw = drumHalfW(y);
        const footDrop = Math.sqrt(Math.max(0, 1 - Math.pow(clamp((x - cx) / hw, -1, 1), 2))) * 6.5;
        if (Math.abs(x - cx) <= hw && y <= 130 + footDrop) {
          const edge = Math.min(hw - Math.abs(x - cx), 130 + footDrop - y);
          if (edge < 2.8) { base[idx] = 2; continue; }

          const w = (x - cx) / hw;
          // Lower silver protective base band
          if (y > 119 + footDrop * 0.5) {
            const d = y < 121 + footDrop * 0.5 ? 13 : (w < -0.2 ? 0.4 : (w > 0.35 ? 8.5 : 3.2));
            base[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
            continue;
          }

          // Vertical curved barrel stave seams!
          const stave = Math.abs((w * 3.5) - Math.round(w * 3.5));
          let d = 3.6 + (w + 0.5) * 5.2;
          if (stave < 0.055 && Math.abs(w) < 0.90) d = 13.0;
          // Warm glossy highlight arc on left wooden curve
          if (w > -0.68 && w < -0.34) d = 0.0;
          // Chrome side tension hoop band + vertical lug hooks
          if (y >= 42 && y <= 52) {
            d = (y < 44 || y > 50) ? 13.5 : (w < -0.15 ? 0.5 : (w > 0.4 ? 8.5 : 3.0));
          }
          base[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
        }
      }

      // Chrome vertical tuning lug rods + bolts descending from collar rim
      for (const lugW of [-0.78, -0.38, 0.0, 0.38, 0.78]) {
        if (y >= 46 && y <= 76) {
          const lx = cx + lugW * 45;
          const dist = Math.abs(x - lx);
          const isLugPlate = y >= 62 && y <= 74 && dist <= 4.2;
          const isRod = y < 64 && dist <= 2.4;
          if (isLugPlate || isRod) {
            const edge = isLugPlate ? (dist > 2.5 || y === 62 || y === 74) : (dist > 1.2);
            base[idx] = edge ? 2 : (x < lx ? 1 : (bayer[y & 3][x & 3] < 6.5 ? 2 : 1));
          }
        }
      }

      // Thick rounded metal rim hoop surrounding drumhead oval
      const dOuter = Math.hypot((x - cx) / 46, (y - 34) / 16.5);
      const dInner = Math.hypot((x - cx) / 38.5, (y - 33) / 12.2);
      if (dOuter <= 1.0 && dInner > 1.0) {
        if (dOuter > 0.92 || dInner < 1.09) base[idx] = 2;
        else {
          const lit = (y - 34) < 0 && (x - cx) < 12;
          base[idx] = lit ? 1 : (bayer[y & 3][x & 3] < ((x - cx) > 10 ? 8.5 : 3.4) ? 2 : 1);
        }
      }
    }
  }

  // Crisp bright taut animal-skin drumhead oval sprite
  const headW = 79, headH = 26;
  const headBuf = new Uint8Array(headW * headH);
  for (let y = 0; y < headH; y++) {
    for (let x = 0; x < headW; x++) {
      const dx = (x - 39) / 38.5, dy = (y - 12.5) / 12.0;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1.0) continue;
      const idx = y * headW + x;
      if (d2 > 0.86) { headBuf[idx] = 2; continue; }
      const d = dy > 0.35 ? 2.4 : (dx > 0.5 ? 1.8 : 0.0);
      headBuf[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    const hit = pulse(t, 9, 11, 12, 16) + 0.75 * pulse(t, 24, 26, 27, 31);
    const ring = t > 12 && t < 40 ? 1.4 * Math.sin(t * 2.6) : 0;
    const hitX = t < 20 ? 32 : 54;

    // Draw flexing drumhead skin ripple
    for (let x = 0; x < headW; x++) {
      const d = x - hitX;
      const dyOff = Math.round(3.8 * hit * Math.exp(-d * d / 240) + ring * Math.cos(d / 8));
      for (let y = 0; y < headH; y++) {
        const v = headBuf[y * headW + x];
        if (!v) continue;
        const ty = 20 + y + dyOff;
        if (ty >= 1 && ty < size - 1) data[ty * size + (39 + x)] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return conga_mono;
},
function(){
const bassclef_mono = (() => {
  // ヘ音記号　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Smooth calligraphic tapered bass clef curve points (x, y, radius)
  const curvePts = [];
  const steps = 120;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    // Cubic Bezier starting inside left bulb curling up-over right and sweeping down-left to tail tip!
    const p0 = [39, 55], p1 = [24, 6], p2 = [116, 12], p3 = [96, 82];
    const p4 = [82, 116], p5 = [52, 128], p6 = [29, 134];
    let px, py, r;
    if (u < 0.52) {
      const t = u / 0.52, it = 1 - t;
      px = it ** 3 * p0[0] + 3 * it * it * t * p1[0] + 3 * it * t * t * p2[0] + t ** 3 * p3[0];
      py = it ** 3 * p0[1] + 3 * it * it * t * p1[1] + 3 * it * t * t * p2[1] + t ** 3 * p3[1];
      r = 7.0 + Math.sin(t * Math.PI) * 5.8;
    } else {
      const t = (u - 0.52) / 0.48, it = 1 - t;
      px = it * it * p3[0] + 2 * it * t * p4[0] + t * t * p6[0];
      py = it * it * p3[1] + 2 * it * t * p4[1] + t * t * p6[1];
      r = 10.6 * (1 - t * 0.72);
    }
    curvePts.push([px, py, r]);
  }

  // Precompute crisp F-clef main body sprite
  const clefBuf = new Uint8Array(size * size);
  for (let y = 14; y <= 144; y++) {
    for (let x = 14; x <= 118; x++) {
      let best = -99, bestDx = 0, bestDy = 0, bestR = 1;
      // Starting left rounded bulb
      const db = 17.5 - Math.hypot(x - 45, y - 55);
      if (db > best) { best = db; bestDx = x - 45; bestDy = y - 55; bestR = 17.5; }
      for (const [px, py, pr] of curvePts) {
        const d = pr - Math.hypot(x - px, y - py);
        if (d > best) { best = d; bestDx = x - px; bestDy = y - py; bestR = pr; }
      }
      if (best < 0) continue;
      const idx = y * size + x;
      if (best < 2.8) { clefBuf[idx] = 2; continue; }

      // Rich deep navy engraved tone with sculpted bright white specular highlight crescent!
      const lit = (bestDx * (-0.55) + bestDy * (-0.8)) / Math.max(1, bestR);
      let d = 11.2 - lit * 4.2;
      if (lit > 0.42) d = 1.6;
      // Classic bright specular spot on starting round bulb
      if (Math.hypot(x - 40, y - 49) < 5.5) d = 0.0;
      clefBuf[idx] = bayer[y & 3][x & 3] < d ? 2 : 1;
    }
  }

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  function drawDot(cx, cy, r) {
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const dx = (x - cx) / r, dy = (y - cy) / r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        if (d2 > 0.62) { setPx(x, y, BLACK); continue; }
        if (Math.hypot(dx + 0.3, dy + 0.3) < 0.30) { setPx(x, y, WHITE); continue; }
        setPx(x, y, bayer[y & 3][x & 3] < (10.5 - (dx * (-0.5) + dy * (-0.5)) * 4.5) ? BLACK : WHITE);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 54;
    data.fill(0);

    const a = t * Math.PI / 27;
    const flex = Math.sin(a);

    for (let y = 14; y <= 144; y++) {
      const dxOff = y > 68 ? Math.round((y - 68) * 0.14 * flex) : 0;
      for (let x = 14; x <= 118; x++) {
        const v = clefBuf[y * size + x];
        if (!v) continue;
        const tx = x + dxOff;
        if (tx >= 2 && tx < size - 2) data[y * size + tx] = v === 2 ? BLACK : WHITE;
      }
    }

    const dTopY = 44 - Math.round(9 * pulse(t, 5, 13, 15, 23));
    const dBotY = 79 - Math.round(9 * pulse(t, 17, 23, 25, 33));
    drawDot(121, dTopY, 12.2);
    drawDot(121, dBotY, 12.2);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bassclef_mono;
},
function(){
const shinai_mono = (() => {
  // 竹刀　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Diagonal shinai running bottom-left (26, 130) to upper-right (130, 26)
  const sw = 156, sh = 156;
  const buf = new Uint8Array(sw * sh);
  const ux = Math.SQRT1_2, uy = -Math.SQRT1_2; // pointing upper-right
  const nx = -Math.SQRT1_2, ny = -Math.SQRT1_2; // perpendicular upper-left
  const ax = 26, ay = 130;
  const totalLen = 148;

  for (let y = 8; y < size - 8; y++) {
    for (let x = 8; x < size - 8; x++) {
      const rx = x - ax, ry = y - ay;
      const s = rx * ux + ry * uy; // 0 = butt cap, 148 = leather tip
      const d = rx * nx + ry * ny; // + = upper-left (tsuru side)
      const idx = y * size + x;

      // Thin taut white bamboo tension cord (tsuru) along upper-left edge
      if (s >= 38 && s <= 135 && Math.abs(d - 8.8) <= 1.8) {
        buf[idx] = Math.abs(d - 8.8) > 0.7 ? 2 : 1;
      }

      // Circular dark tsuba handguard disc perpendicular at s=38
      if (Math.abs(s - 38) <= 4.8 && Math.abs(d) <= 21.5) {
        const edge = Math.abs(s - 38) > 2.6 || Math.abs(d) > 18.8;
        buf[idx] = edge ? 2 : (d > 4 ? (bayer[y & 3][x & 3] < 5.5 ? 2 : 1) : (bayer[y & 3][x & 3] < 11.2 ? 2 : 1));
        continue;
      }

      if (s < 0 || s > totalLen) continue;
      // Width tapering from leather hilt (8.8) -> slim leather tip cap (5.2)
      let hw = s < 38 ? 8.2 : (8.0 - ((s - 38) / 110) * 3.0);
      if (s > totalLen - 6) hw *= Math.sqrt(Math.max(0, 1 - Math.pow((s - (totalLen - 6)) / 6, 2)));
      if (Math.abs(d) > hw) continue;

      if (Math.abs(d) > hw - 2.4 || s < 2.5 || s > totalLen - 2.5) { buf[idx] = 2; continue; }

      if (s < 35) {
        // White diamond-wrapped leather tsuka grip hilt
        const diam = Math.abs((((s + d) % 8) + 8) % 8 - 4) < 1.2 || Math.abs((((s - d) % 8) + 8) % 8 - 4) < 1.2;
        buf[idx] = diam ? 2 : (d < -3 ? (bayer[y & 3][x & 3] < 4.5 ? 2 : 1) : 1);
      } else if (s > 134 || (s > 96 && s < 103)) {
        // White leather tip cap (sakigawa) and leather middle tie band (nakayui)
        if (s > 96 && s < 103) buf[idx] = (s < 97.6 || s > 101.4) ? 2 : (bayer[y & 3][x & 3] < 9.5 ? 2 : 1);
        else buf[idx] = d < -1.5 ? (bayer[y & 3][x & 3] < 3.0 ? 2 : 1) : 1;
      } else {
        // Four-slat bamboo blade stave with crisp slat groove line down center
        const slat = Math.abs(d) < 0.85;
        buf[idx] = slat ? 2 : (d > 1.2 ? 1 : (bayer[y & 3][x & 3] < 5.2 ? 2 : 1));
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 54;
    data.fill(0);

    const swing = pulse(t, 6, 15, 17, 30);
    const recoil = pulse(t, 30, 34, 35, 46);
    const bendTip = 4.2 * Math.sin((t - 15) * 0.93) * pulse(t, 14, 17, 19, 26);
    const angle = 0.13 * swing - 0.04 * recoil;
    const c = Math.cos(angle), s = Math.sin(angle);
    const pivX = 48, pivY = 108;

    for (let y = 8; y < size - 8; y++) {
      for (let x = 8; x < size - 8; x++) {
        const dx = x - pivX, dy = y - pivY;
        const along = Math.max(0, dx * ux + dy * uy - 45);
        const flex = (along / 60) * bendTip;
        const sx = Math.round(pivX + dx * c + (dy - flex) * s);
        const sy = Math.round(pivY - dx * s + (dy - flex) * c);
        if (sx < 0 || sx >= sw || sy < 0 || sy >= sh) continue;
        const v = buf[sy * sw + sx];
        if (v) data[y * size + x] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shinai_mono;
},
function(){
const barbell_mono = (() => {
  // バーベル　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }
  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  const cx = 78, baseY = 82;

  function drawPlate(px, py, hw, hh, tone) {
    for (let y = Math.floor(py - hh - 1); y <= Math.ceil(py + hh + 1); y++) {
      for (let x = Math.floor(px - hw - 1); x <= Math.ceil(px + hw + 1); x++) {
        const d = sdRoundBox(x, y, px, py, hw, hh, 4.5);
        if (d > 0) continue;
        if (d > -2.6) { setPx(x, y, BLACK); continue; }
        const v = (y - (py - hh)) / (hh * 2);
        // Glossy bumper plate highlight strip + curved cylindrical rim
        if (v < 0.24) setPx(x, y, WHITE);
        else if (v > 0.78) setPx(x, y, bayer[y & 3][x & 3] < (tone + 4.0) ? BLACK : WHITE);
        else setPx(x, y, bayer[y & 3][x & 3] < tone ? BLACK : WHITE);
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 60;
    data.fill(0);

    const lift = pulse(t, 7, 19, 34, 47);
    const lag = pulse(t, 9, 22, 32, 45);
    const dip = pulse(t, 44, 47, 48, 52);
    const center = -15 * lift + 3 * dip;
    const ends = -13 * lag;

    // Chrome barbell shaft with slight bending deflection under heavy plates!
    for (let x = 13; x <= 142; x++) {
      const u = Math.min(1, Math.pow((x - cx) / 52, 2));
      const yMid = Math.round(baseY + center + (ends - center) * u);
      const isCollar = Math.abs(x - cx) > 38 && Math.abs(x - cx) < 44;
      const isKnurl = (Math.abs(x - cx) > 9 && Math.abs(x - cx) < 33);
      const hwY = isCollar ? 6.5 : 5.0;

      for (let y = Math.floor(yMid - hwY - 1); y <= Math.ceil(yMid + hwY + 1); y++) {
        const dy = Math.abs(y - yMid);
        if (dy > hwY) continue;
        if (dy > hwY - 2.1 || x <= 14 || x >= 141) { setPx(x, y, BLACK); continue; }
        if (isKnurl && dy < 3.0) {
          // Fine diagonal knurling crosshatch grip
          setPx(x, y, ((x + y) & 1) === 0 ? BLACK : WHITE);
        } else {
          setPx(x, y, y < yMid ? WHITE : (bayer[y & 3][x & 3] < 7.5 ? BLACK : WHITE));
        }
      }
    }

    // Symmetrical stacked weight plates (inner large thick red bumper, outer smaller blue bumper)
    const endY = Math.round(baseY + ends);
    drawPlate(32, endY, 7.2, 27.5, 6.2);  // Left large red plate
    drawPlate(21, endY, 5.6, 18.5, 9.6);  // Left smaller blue plate
    drawPlate(124, endY, 7.2, 27.5, 6.2); // Right large red plate
    drawPlate(135, endY, 5.6, 18.5, 9.6); // Right smaller blue plate

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return barbell_mono;
},
function(){
const exercisebike_mono = (() => {
  // フィットネスバイク　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }
  function sdSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  const base = new Uint8Array(size * size);

  function paintBar(buf, x0, y0, x1, y1, r, dark) {
    const ax0 = Math.max(1, Math.floor(Math.min(x0, x1) - r - 2));
    const ax1 = Math.min(size - 2, Math.ceil(Math.max(x0, x1) + r + 2));
    const ay0 = Math.max(1, Math.floor(Math.min(y0, y1) - r - 2));
    const ay1 = Math.min(size - 2, Math.ceil(Math.max(y0, y1) + r + 2));
    for (let y = ay0; y <= ay1; y++) {
      for (let x = ax0; x <= ax1; x++) {
        const d = sdSeg(x, y, x0, y0, x1, y1);
        if (d > r) continue;
        const idx = y * size + x;
        if (d > r - 2.3) buf[idx] = 2;
        else buf[idx] = dark ? (bayer[y & 3][x & 3] < 10.5 ? 2 : 1) : (y < (y0 + y1) * 0.5 ? 1 : (bayer[y & 3][x & 3] < 4.5 ? 2 : 1));
      }
    }
  }

  // Silver stabilizer legs & frame beams
  paintBar(base, 24, 128, 66, 128, 7.5, false);
  paintBar(base, 92, 128, 134, 128, 7.5, false);
  paintBar(base, 40, 124, 114, 124, 6.2, false);
  // Diagonal seat post & front stem post
  paintBar(base, 64, 114, 44, 68, 6.2, false);
  paintBar(base, 110, 118, 122, 42, 6.4, false);
  paintBar(base, 64, 110, 108, 102, 7.5, false);

  // Handlebar riser + curved black handlebar grip
  paintBar(base, 122, 42, 130, 26, 5.2, true);
  paintBar(base, 122, 42, 106, 36, 5.2, true);

  // Tilted digital monitor console box
  for (let y = 26; y <= 50; y++) {
    for (let x = 90; x <= 118; x++) {
      const dx = (x - 104) * 0.90 + (y - 38) * 0.43;
      const dy = -(x - 104) * 0.43 + (y - 38) * 0.90;
      const d = sdRoundBox(dx, dy, 0, 0, 12, 7.5, 2.5);
      if (d > 0) continue;
      base[y * size + x] = d > -2.2 ? 2 : (Math.abs(dx) < 8 && Math.abs(dy) < 4.2 ? 2 : 1);
    }
  }

  // Chunky black saddle seat on left post
  for (let y = 52; y <= 76; y++) {
    for (let x = 22; x <= 68; x++) {
      const dx = (x - 45) / 21, dy = (y - 63) / 9.5;
      const shape = dy < 0 ? (dx * dx * 0.8 + dy * dy * 1.4) : (dx * dx * 1.15 + dy * dy * 0.8);
      if (shape > 1.0) continue;
      base[y * size + x] = shape > 0.65 ? 2 : (y < 59 ? 1 : (bayer[y & 3][x & 3] < 12.2 ? 2 : 1));
    }
  }

  // Large iconic white circular flywheel housing & inner resistance hub
  const wx = 89, wy = 98;
  for (let y = 66; y <= 130; y++) {
    for (let x = 57; x <= 121; x++) {
      const r = Math.hypot(x - wx, y - wy);
      if (r > 29.5) continue;
      const idx = y * size + x;
      if (r > 26.8) { base[idx] = 2; continue; }
      if (r > 18.0) {
        // Pure crisp white outer wheel shroud
        base[idx] = bayer[y & 3][x & 3] < (x > wx + 8 && y > wy + 6 ? 2.8 : 0.0) ? 2 : 1;
      } else if (r > 15.2) {
        base[idx] = 2;
      } else {
        // Shaded inner flywheel hub disc
        base[idx] = bayer[y & 3][x & 3] < (y < wy - 2 ? 4.2 : 9.5) ? 2 : 1;
      }
    }
  }

  // Rear black belt shroud extending left to pedal crank hub
  const pxAxle = 62, pyAxle = 104;
  for (let y = 84; y <= 122; y++) {
    for (let x = 44; x <= 84; x++) {
      const d = sdRoundBox(x, y, 63, 102, 16, 15, 11);
      if (d > 0) continue;
      base[y * size + x] = d > -2.4 ? 2 : (bayer[y & 3][x & 3] < (y < 98 ? 6.5 : 11.5) ? 2 : 1);
    }
  }

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  function drawCrank(x1, y1, front) {
    const steps = 32;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = pxAxle + (x1 - pxAxle) * u;
      const cy = pyAxle + (y1 - pyAxle) * u;
      const r = front ? 4.4 : 3.6;
      for (let j = -5; j <= 5; j++) {
        for (let k = -5; k <= 5; k++) {
          const dist = Math.hypot(k, j);
          if (dist > r) continue;
          setPx(Math.round(cx + k), Math.round(cy + j), dist > r - 1.8 ? BLACK : WHITE);
        }
      }
    }
    // Horizontal pedal block attached to crank tip
    for (let py = Math.floor(y1 - 5); py <= Math.ceil(y1 + 5); py++) {
      for (let px = Math.floor(x1 - 12); px <= Math.ceil(x1 + 12); px++) {
        const d = sdRoundBox(px, py, x1, y1, 11, 4.2, 1.8);
        if (d > 0) continue;
        setPx(px, py, d > -1.9 ? BLACK : (py < y1 ? WHITE : (bayer[py & 3][px & 3] < 8.5 ? BLACK : WHITE)));
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    const a = t * Math.PI / 12;
    const dx = Math.round(18 * Math.cos(a));
    const dy = Math.round(18 * Math.sin(a));

    data.fill(0);
    // Rear crank arm behind frame
    drawCrank(pxAxle - dx, pyAxle - dy, false);

    // Overlay static bike frame
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }

    // Front crank arm & pedal + axle nut cap
    drawCrank(pxAxle + dx, pyAxle + dy, true);
    for (let j = -6; j <= 6; j++) {
      for (let k = -6; k <= 6; k++) {
        const d = Math.hypot(k, j);
        if (d <= 5.5) setPx(pxAxle + k, pyAxle + j, d > 3.2 ? BLACK : WHITE);
      }
    }

    // Blinking digital monitor screen readout glow
    if (t > 5 && t < 44) {
      for (let i = 0; i < 6; i++) setPx(100 + i, 37 + Math.round(i * 0.4), WHITE);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return exercisebike_mono;
},
function(){
const treadmill_mono = (() => {
  // ランニングマシン　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }
  function sdSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  const base = new Uint8Array(size * size);

  function paintBar(buf, x0, y0, x1, y1, r, shade) {
    const ax0 = Math.max(1, Math.floor(Math.min(x0, x1) - r - 2));
    const ax1 = Math.min(size - 2, Math.ceil(Math.max(x0, x1) + r + 2));
    const ay0 = Math.max(1, Math.floor(Math.min(y0, y1) - r - 2));
    const ay1 = Math.min(size - 2, Math.ceil(Math.max(y0, y1) + r + 2));
    for (let y = ay0; y <= ay1; y++) {
      for (let x = ax0; x <= ax1; x++) {
        const d = sdSeg(x, y, x0, y0, x1, y1);
        if (d > r) continue;
        const idx = y * size + x;
        if (d > r - 2.4) buf[idx] = 2;
        else buf[idx] = y < (y0 + y1) * 0.5 ? 1 : (bayer[y & 3][x & 3] < shade ? 2 : 1);
      }
    }
  }

  // Long front angled steel upright mast + ergonomic side grab handrail
  paintBar(base, 118, 108, 104, 46, 6.2, 4.5);
  paintBar(base, 102, 72, 72, 72, 4.8, 5.2);
  paintBar(base, 72, 72, 72, 76, 4.5, 9.5); // dark grip tip

  // Tilted digital monitor console housing with dark screen panel
  for (let y = 18; y <= 60; y++) {
    for (let x = 66; x <= 134; x++) {
      const dx = (x - 100) * 0.96 - (y - 38) * 0.28;
      const dy = (x - 100) * 0.28 + (y - 38) * 0.96;
      const d = sdRoundBox(dx, dy, 0, 0, 26, 12.5, 3.8);
      if (d > 0) continue;
      const idx = y * size + x;
      if (d > -2.5) { base[idx] = 2; continue; }
      const dScr = sdRoundBox(dx, dy, 0, -1, 19, 7.2, 1.5);
      if (dScr <= 0) base[idx] = bayer[y & 3][x & 3] < 13.0 ? 2 : 1; // dark LED display panel
      else base[idx] = bayer[y & 3][x & 3] < (dy < 0 ? 1.5 : 5.5) ? 2 : 1;
    }
  }

  // Running deck base frame + wide black belt surface + rear & front motor hood feet
  for (let y = 92; y <= 134; y++) {
    for (let x = 14; x <= 142; x++) {
      const idx = y * size + x;
      // Wide slanted oblique running belt deck (y=94..116)
      if (y >= 94 && y <= 116) {
        const slopeOff = (116 - y) * 0.72;
        const xL = 18 + slopeOff;
        const xR = 114 + slopeOff * 0.85;
        if (x >= xL && x <= xR) {
          if (x < xL + 2.6 || x > xR - 2.6 || y < 96.4) { base[idx] = 2; continue; }
          if (x < xL + 9.0 || x > xR - 9.0) {
            // Light silver side safety foot rails
            base[idx] = bayer[y & 3][x & 3] < 3.0 ? 2 : 1;
          } else {
            // Dark textured rubber running belt
            base[idx] = bayer[y & 3][x & 3] < 11.8 ? 2 : 1;
          }
        }
      }

      // Lower front plastic chassis apron & front/rear rubber foot pads
      const dApron = sdRoundBox(x, y, 76, 121, 56, 7.2, 3.0);
      if (dApron <= 0) {
        base[idx] = dApron > -2.5 ? 2 : (y < 118 ? (bayer[y & 3][x & 3] < 4.5 ? 2 : 1) : (bayer[y & 3][x & 3] < 10.5 ? 2 : 1));
      }
      // Small bold front motor cowl rounding over right front corner
      const dMotor = sdRoundBox(x, y, 124, 114, 16, 12.5, 6.0);
      if (dMotor <= 0) {
        base[idx] = dMotor > -2.6 ? 2 : (y < 108 ? 1 : (bayer[y & 3][x & 3] < (x > 128 ? 9.5 : 4.5) ? 2 : 1));
      }
      // Foot pads
      if (y >= 126 && y <= 133 && ((x >= 20 && x <= 42) || (x >= 112 && x <= 134))) {
        base[idx] = (y > 130.5 || x === 20 || x === 42 || x === 112 || x === 134) ? 2 : (bayer[y & 3][x & 3] < 12 ? 2 : 1);
      }
    }
  }

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  return function(frame = 0) {
    const t = frame % 48;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Crisp moving belt tread stripes gliding steadily leftward!
    const offset = (48 - t) % 16;
    for (let y = 97; y <= 114; y++) {
      const slopeOff = Math.round((116 - y) * 0.72);
      const xMin = 28 + slopeOff;
      const xMax = 104 + Math.round(slopeOff * 0.85);
      for (let x = xMin + offset; x <= xMax; x += 16) {
        for (let k = 0; k < 3; k++) {
          if (x + k <= xMax) setPx(x + k, y, WHITE);
        }
      }
    }

    // Animated rising/falling LED intensity bar graph on console screen
    const bars = Math.round(5 + 3 * Math.sin(t * Math.PI / 24));
    for (let i = 0; i < bars; i++) {
      const bx = 86 + i * 4;
      const bh = 3 + i;
      for (let k = 0; k < bh; k++) {
        const by = 40 + Math.round(i * 1.1) - k;
        setPx(bx, by, WHITE); setPx(bx + 1, by, WHITE);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return treadmill_mono;
},
function(){
const poolcue_mono = (() => {
  // ビリヤードのキュー　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Diagonal billiard cue sprite from bottom-left (26, 130) to upper-right (130, 26)
  const ux = Math.SQRT1_2, uy = -Math.SQRT1_2;
  const nx = -Math.SQRT1_2, ny = -Math.SQRT1_2;
  const len = 148;
  const cueBuf = new Uint8Array(size * size);

  for (let y = 10; y < size - 10; y++) {
    for (let x = 10; x < size - 10; x++) {
      const rx = x - 26, ry = y - 130;
      const s = rx * ux + ry * uy;
      const d = rx * nx + ry * ny;
      if (s < -1 || s > len + 1) continue;
      const u = s / len;
      // Smooth continuous taper: chunky butt handle (8.8) -> crisp narrow ferrule tip (3.5)
      let hw = 9.0 * (1 - u * 0.60);
      if (s < 3) hw *= Math.sqrt(Math.max(0, s / 3));
      if (s > len - 3) hw *= Math.sqrt(Math.max(0, (len - s) / 3));
      if (Math.abs(d) > hw) continue;

      const idx = y * size + x;
      if (Math.abs(d) > hw - 2.3 || s < 1.8 || s > len - 1.8) { cueBuf[idx] = 2; continue; }

      if (s < 8) {
        // Rubber butt cap
        cueBuf[idx] = 2;
      } else if (s < 42) {
        // Black Irish linen wrap grip with decorative white speckle + crisp specular line
        const spec = d > hw * 0.25 && d < hw * 0.58;
        cueBuf[idx] = spec ? 1 : (bayer[y & 3][x & 3] < 12.6 ? 2 : 1);
      } else if (s < 49 || (s > 55 && s < 61)) {
        // Decorative maple/ivory joint collar rings
        cueBuf[idx] = (s < 43.8 || s > 47.2 && s < 49.0 || s > 59.4) ? 2 : (d < -1.5 ? (bayer[y & 3][x & 3] < 3.5 ? 2 : 1) : 1);
      } else if (s < 131) {
        // Warm maple wooden shaft with fine woodgrain engraving + crisp top sheen
        const w = d / hw;
        const grain = Math.sin(d * 1.15) > 0.72 ? 2.5 : 0;
        cueBuf[idx] = w > 0.15 ? 1 : (bayer[y & 3][x & 3] < (3.2 + (0.2 - w) * 5.0 + grain) ? 2 : 1);
      } else if (s < 141) {
        // Crisp pure white ivory ferrule collar
        cueBuf[idx] = s < 132.5 ? 2 : 1;
      } else {
        // Chalked blue leather cue tip (distinct dark crosshatch)
        cueBuf[idx] = bayer[y & 3][x & 3] < (d > 0.2 ? 6.5 : 11.2) ? 2 : 1;
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 60;
    data.fill(0);

    const pull = pulse(t, 5, 22, 25, 30);
    const push = pulse(t, 25, 30, 32, 45);
    const slide = Math.round(-8 * pull + 8 * push);

    for (let y = 10; y < size - 10; y++) {
      for (let x = 10; x < size - 10; x++) {
        const v = cueBuf[y * size + x];
        if (!v) continue;
        const tx = x + slide, ty = y - slide;
        if (tx >= 2 && tx < size - 2 && ty >= 2 && ty < size - 2) {
          data[ty * size + tx] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return poolcue_mono;
},
function(){
const balancebeam_mono = (() => {
  // 平均台　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function sdRoundBox(px, py, cx, cy, hw, hh, r) {
    const dx = Math.abs(px - cx) - hw + r;
    const dy = Math.abs(py - cy) - hh + r;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  }

  function setPx(x, y, c) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c;
  }

  function flexAt(t) {
    if (t < 4 || t > 44) return 0;
    const u = (t - 4) / 40;
    return 7.5 * Math.sin(u * Math.PI * 3.0) * Math.sin(u * Math.PI) * Math.pow(1 - u * 0.55, 1.2);
  }

  function beamY(s, sag) {
    const base = 74 - 28 * s;
    const s0 = 0.20, s1 = 0.80;
    let d = 0;
    if (s >= s0 && s <= s1) d = sag * Math.sin(((s - s0) / (s1 - s0)) * Math.PI);
    else if (s < s0) d = -sag * 0.14 * ((s0 - s) / s0);
    else d = -sag * 0.12 * ((s - s1) / (1 - s1));
    return base + d;
  }

  function drawLeg(cx, baseY, topY, scale) {
    const footHW = Math.round(18 * scale);
    const footH = Math.round(9 * scale);
    const postHW = Math.round(6 * scale);
    const crdHW = Math.round(10 * scale);

    // Wide sturdy metal base foot stabilizer with dark rubber end caps
    for (let y = baseY - footH; y <= baseY; y++) {
      for (let x = cx - footHW; x <= cx + footHW; x++) {
        const d = sdRoundBox(x, y, cx, baseY - footH / 2, footHW, footH / 2, 2.5);
        if (d > 0) continue;
        if (d > -2.3) { setPx(x, y, BLACK); continue; }
        const isCap = Math.abs(x - cx) > footHW - 6;
        if (isCap) setPx(x, y, bayer[y & 3][x & 3] < 12.2 ? BLACK : WHITE);
        else setPx(x, y, y < baseY - footH + 3.0 ? WHITE : (bayer[y & 3][x & 3] < 6.8 ? BLACK : WHITE));
      }
    }

    // Vertical blue steel post column with pin adjustment dots
    for (let y = topY; y <= baseY - footH + 2; y++) {
      for (let x = cx - postHW; x <= cx + postHW; x++) {
        const dx = Math.abs(x - cx);
        if (dx > postHW) continue;
        if (dx > postHW - 2.3) { setPx(x, y, BLACK); continue; }
        const isPin = Math.abs(x - cx) < 1.3 && ((y - topY) % 10 === 4);
        if (isPin) setPx(x, y, BLACK);
        else setPx(x, y, x < cx - 0.5 ? WHITE : (bayer[y & 3][x & 3] < 7.5 ? BLACK : WHITE));
      }
    }

    // Top mounting cradle bracket gripping underside of suede beam
    for (let y = topY - 4; y <= topY + 6; y++) {
      for (let x = cx - crdHW; x <= cx + crdHW; x++) {
        const d = sdRoundBox(x, y, cx, topY + 1, crdHW, 4.5, 1.5);
        if (d > 0) continue;
        if (d > -2.2) { setPx(x, y, BLACK); continue; }
        setPx(x, y, y < topY ? WHITE : (bayer[y & 3][x & 3] < 8.5 ? BLACK : WHITE));
      }
    }
  }

  function drawBeam(sag) {
    const xStart = 20, xEnd = 136;
    const span = xEnd - xStart;

    for (let i = span; i >= 0; i--) {
      const s = i / span;
      const x = xStart + i;
      const cy = beamY(s, sag);
      const topH = 10.5 - 2.8 * s;
      const sideH = 13.5 - 3.2 * s;
      const yTop = Math.round(cy - topH);
      const yMid = Math.round(cy);
      const yBot = Math.round(cy + sideH);

      for (let y = yTop; y <= yBot; y++) {
        const isOut = (y < yTop + 2.6) || (y > yBot - 2.6) || (i > span - 3);
        if (isOut) { setPx(x, y, BLACK); continue; }
        if (Math.abs(y - yMid) < 1.2) { setPx(x, y, BLACK); continue; }

        if (y < yMid) {
          // Crisp bright light-tan suede walking surface (airy white!)
          const grain = (((x * 5 + y * 3) & 15) === 0) ? 1.8 : 0.0;
          setPx(x, y, bayer[y & 3][x & 3] < grain ? BLACK : WHITE);
        } else {
          // Shaded front vertical beam wall
          const v = (y - yMid) / (yBot - yMid);
          const d = 3.2 + v * 3.8 + (Math.sin(y * 1.1) > 0.7 ? 1.5 : 0);
          setPx(x, y, bayer[y & 3][x & 3] < d ? BLACK : WHITE);
        }
      }
    }

    // Left front rectangular suede end-cap face
    const yTopL = Math.round(beamY(0, sag) - 10.5);
    const yBotL = Math.round(beamY(0, sag) + 13.5);
    for (let x = xStart - 7; x <= xStart; x++) {
      const lift = (xStart - x) * 0.45;
      const yt = Math.round(yTopL + lift + 1);
      const yb = Math.round(yBotL + lift);
      for (let y = yt; y <= yb; y++) {
        const edge = x <= xStart - 5 || x === xStart || y <= yt + 2 || y >= yb - 2;
        setPx(x, y, edge ? BLACK : (bayer[y & 3][x & 3] < 7.8 ? BLACK : WHITE));
      }
    }
  }

  return function(frame = 0) {
    const t = frame % 48;
    data.fill(0);

    const sag = flexAt(t);
    drawLeg(112, 108, Math.round(beamY(0.80, sag) + 10), 0.88);
    drawLeg(44, 128, Math.round(beamY(0.20, sag) + 11), 1.0);
    drawBeam(sag);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return balancebeam_mono;
},
function(){
const lacrossestick_mono = (() => {
  // ラクロスのクロス　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function halfWidthAt(a) {
    if (a < 0 || a > 68) return 0;
    if (a <= 45) {
      const u = a / 45;
      return 6.8 + 21.8 * (0.45 * u + 0.55 * u * u);
    }
    const v = (a - 45) / 23;
    return 28.6 * Math.sqrt(Math.max(0, 1 - v * v));
  }

  const buf = new Uint8Array(size * size);

  function setBuf(x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && ix < size - 2 && iy >= 2 && iy < size - 2) buf[iy * size + ix] = v;
  }

  return function(frame = 0) {
    const t = frame % 48;
    buf.fill(0);

    const ph = (t / 48) * Math.PI * 2;
    const twist = Math.sin(ph) * 0.40;
    const lagWave = Math.sin(ph - 1.05);
    const rock = Math.sin(ph) * 0.032;

    const ox = 70, oy = 84;
    const baseAngle = -Math.PI / 4 + rock;
    const dxA = Math.cos(baseAngle), dyA = Math.sin(baseAngle);
    const dxB = -dyA, dyB = dxA;
    const cb = Math.cos(twist), sb = Math.sin(twist);

    function toXY(a, b, depth) {
      const lb = b * cb + depth * (0.62 + 0.38 * sb);
      return [ox + a * dxA + lb * dxB + depth * 0.38, oy + a * dyA + lb * dyB + depth * 0.44];
    }

    // 1. Deep diamond-woven blue mesh pocket billowing behind frame
    for (let ai = 4; ai <= 62; ai += 1.0) {
      const u = (ai - 4) / 58;
      const maxB = Math.max(1, halfWidthAt(ai) - 5.2);
      const belly = Math.sin(Math.pow(u, 0.82) * Math.PI);
      const maxDepth = 31 * belly + 4.5;
      const lagSwing = lagWave * 10.0 * belly;

      for (let v = -1; v <= 1; v += 0.04) {
        const b = v * maxB;
        const arch = Math.sqrt(Math.max(0, 1 - v * v));
        const depth = maxDepth * arch * 0.88 + 2.4;
        const [px, py] = toXY(ai, b + lagSwing * arch, depth);

        const m1 = Math.abs(((ai * 0.85 + v * maxB * 0.90) % 9.2 + 9.2) % 9.2 - 4.6);
        const m2 = Math.abs(((ai * 0.85 - v * maxB * 0.90) % 9.2 + 9.2) % 9.2 - 4.6);
        const isStrand = m1 < 1.9 || m2 < 1.9;
        const isShoot = (Math.abs(ai - 42) < 1.6 || Math.abs(ai - 51) < 1.6) && Math.abs(v) < 0.90;

        if (isShoot) {
          setBuf(px, py, 1); // crisp white shooting laces
        } else if (isStrand) {
          const ix = Math.round(px), iy = Math.round(py);
          setBuf(ix, iy, depth > 22 ? (bayer[iy & 3][ix & 3] < 9.0 ? 2 : 1) : 1);
        } else if (depth > 4.5) {
          setBuf(px, py, 2); // crisp dark diamond mesh open holes
        }
      }
    }

    // 2. Slender silver cylindrical shaft extending bottom-left
    for (let ai = -62; ai <= 1; ai += 0.8) {
      const isCap = ai < -52;
      const isCollar = ai > -7;
      const hw = isCap ? 5.6 : isCollar ? 6.0 : 4.4;
      for (let b = -hw; b <= hw; b += 0.8) {
        const [px, py] = toXY(ai, b, 0);
        if (isCap) setBuf(px, py, b < -1.0 ? 1 : 2);
        else if (isCollar) setBuf(px, py, bayer[(Math.round(py)) & 3][(Math.round(px)) & 3] < 9.5 ? 2 : 1);
        else setBuf(px, py, b < -0.5 ? 1 : (bayer[(Math.round(py)) & 3][(Math.round(px)) & 3] < 6.8 ? 2 : 1));
      }
    }

    // 3. Bright white plastic scoop head frame with sidewall stringing holes
    for (let ai = 0; ai <= 69; ai += 0.8) {
      const outer = halfWidthAt(ai);
      const inner = ai < 6 ? 0 : Math.max(0, outer - (ai > 54 ? 7.2 : 6.4));
      for (let b = -outer; b <= outer; b += 0.8) {
        const ab = Math.abs(b);
        if (ab < inner && ai >= 6 && ai <= 61) continue;
        const [px, py] = toXY(ai, b, -0.5);
        // Sidewall eyelet holes
        const isHole = ai > 8 && ai < 55 && Math.abs((ai % 9.2) - 4.6) < 1.1 && ab > outer - 4.4 && ab < outer - 2.0;
        if (isHole) setBuf(px, py, 2);
        else setBuf(px, py, b > 1.5 && ab > outer - 2.4 ? 2 : 1);
      }
    }

    // Stamp bold 2px crisp black ink contour around entire stick & pocket
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const idx = row + x;
        const v = buf[idx];
        if (v) {
          data[idx] = v === 2 ? BLACK : WHITE;
        } else {
          if (buf[idx - 1] || buf[idx + 1] || buf[idx - size] || buf[idx + size] ||
              buf[idx - 2] || buf[idx + 2] || buf[idx - size * 2] || buf[idx + size * 2]) {
            data[idx] = BLACK;
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lacrossestick_mono;
}
]);
