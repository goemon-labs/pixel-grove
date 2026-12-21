window.pixelBatch("1991-hi",[
function(){
const cryingface_hi = (() => {
  // 泣き顔　12fps・44コマ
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
    outD: hex("#261428"), outM: hex("#592722"), outL: hex("#87481f"),
    y0: hex("#6e3018"), y1: hex("#9e4e18"), y2: hex("#cf7315"),
    y3: hex("#f0981b"), y4: hex("#ffbc24"), y5: hex("#ffda4a"),
    y6: hex("#ffed85"), y7: hex("#fff8c2"), y8: hex("#ffffff"),
    blush0: hex("#ff7f68"), blush1: hex("#ffa992"),
    brow0: hex("#3b1a29"), brow1: hex("#5e2934"), brow2: hex("#853f2f"),
    eyeD: hex("#17132b"), eyeM: hex("#34244a"),
    w0: hex("#c6dcf5"), w1: hex("#ebf6ff"), w2: hex("#ffffff"),
    t0: hex("#0e3875"), t1: hex("#115ec4"), t2: hex("#1492f5"),
    t3: hex("#4cd2ff"), t4: hex("#aaf6ff"), t5: hex("#e6fcff"),
    mouth0: hex("#3c1726"), mouth1: hex("#6e2932"), mouth2: hex("#a64430")
  };
  const yRamp = [P.y0, P.y1, P.y2, P.y3, P.y4, P.y5, P.y6, P.y7, P.y8];
  const tearRamp = [P.t0, P.t1, P.t2, P.t3, P.t4, P.t5, P.w2];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function distSeg(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay;
    const h = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * h), py - (ay + vy * h));
  }

  const cx = 82, cy = 80, rad = 60;
  const baseBuf = new Uint32Array(size * size);
  const occ = new Uint8Array(size * size);

  for (let y = 16; y < 144; y++) {
    for (let x = 18; x < 146; x++) {
      const dx = (x - cx) / rad, dy = (y - cy) / rad;
      const d = Math.hypot(dx, dy);
      if (d > 1.0) continue;
      const idx = y * size + x;
      occ[idx] = 1;
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      const diff = clamp(dx * -0.40 + dy * -0.56 + nz * 0.72, 0, 1);
      const ndh = clamp((dx * -0.32 + dy * -0.46 + nz * 0.83) / 0.999, 0, 1);
      const spec = Math.pow(ndh, 24);
      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.05;
      let val = 0.20 + diff * 0.63 + (d > 0.85 ? -0.24 * ((d - 0.85) / 0.15) : 0) + dither;
      let col;
      if (spec > 0.74) col = P.y8;
      else if (spec > 0.46) col = P.y7;
      else col = yRamp[clamp(Math.floor(val * (yRamp.length - 1)), 0, yRamp.length - 1)];

      for (const chx of [cx - 32, cx + 32]) {
        const cd = Math.hypot((x - chx) / 13, (y - (cy + 14)) / 8);
        if (cd < 0.70) col = P.blush0;
        else if (cd < 1.0 && (bayer[y & 3][x & 3] & 1)) col = P.blush1;
      }
      baseBuf[idx] = col;
    }
  }

  const sprite = new Uint32Array(size * size);
  for (let y = 14; y < 146; y++) {
    for (let x = 16; x < 148; x++) {
      const i = y * size + x;
      if (occ[i]) { sprite[i] = baseBuf[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        sprite[i] = y > 113 ? P.outD : y < 48 ? P.outL : P.outM;
      }
    }
  }
  for (let y = 16; y < 146; y++) {
    for (let x = 16; x < 148; x++) {
      const i = y * size + x;
      if (!sprite[i] && y > 110 && occ[i - size] && !occ[i + size]) sprite[i] = P.outD;
    }
  }

  function drawBrow(side, oy, tiltExtra) {
    const ax = cx + side * 12;
    const ay = cy - 29 + oy - tiltExtra * 1.5;
    const mx = cx + side * 24;
    const my = cy - 24 + oy;
    const bx = cx + side * 36;
    const by = cy - 15 + oy + tiltExtra;
    const x0 = Math.max(10, Math.floor(Math.min(ax, bx) - 8));
    const x1 = Math.min(size - 10, Math.ceil(Math.max(ax, bx) + 8));
    const y0 = Math.max(10, Math.floor(Math.min(ay, by) - 8));
    const y1 = Math.min(size - 10, Math.ceil(Math.max(ay, by) + 8));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = Math.min(distSeg(x, y, ax, ay, mx, my), distSeg(x, y, mx, my, bx, by));
        if (d > 4.6) continue;
        const idx = y * size + x;
        if (d > 3.1) data[idx] = y < my ? P.brow2 : P.brow0;
        else if (d < 1.8 && y < my + 1) data[idx] = P.brow2;
        else data[idx] = P.brow1;
      }
    }
  }

  function drawEye(ex, ey, wellShift) {
    const rx = 13.5, ry = 16.0;
    const x0 = Math.floor(ex - rx - 3), x1 = Math.ceil(ex + rx + 3);
    const y0 = Math.floor(ey - ry - 3), y1 = Math.ceil(ey + ry + 3);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - ex) / rx, dy = (y - ey) / ry;
        const d = Math.hypot(dx, dy);
        if (d > 1 + 1.8 / rx) continue;
        const idx = y * size + x;
        if (d > 1) {
          data[idx] = dy < -0.2 ? P.brow2 : dy > 0.45 ? P.t1 : P.brow0;
          continue;
        }
        const tearLine = 0.22 - Math.sin((dx + 1) * Math.PI * 0.5) * 0.08 + wellShift * 0.07;
        if (dy > tearLine) {
          const td = clamp((dy - tearLine) / (1 - tearLine), 0, 1);
          const col = td < 0.22 ? P.t5 : td < 0.55 ? P.t3 : td < 0.84 ? P.t2 : P.t1;
          const glint = Math.hypot(dx + 0.36, dy - 0.56) < 0.16 || Math.hypot(dx - 0.25, dy - 0.62) < 0.10;
          data[idx] = glint ? P.w2 : col;
          continue;
        }
        const h1 = Math.hypot((dx + 0.34) * 1.0, (dy + 0.28) * 0.85);
        const h2 = Math.hypot((dx - 0.30) * 1.1, (dy + 0.02) * 1.0);
        if (h1 < 0.30 || h2 < 0.16) data[idx] = P.w2;
        else if (h1 < 0.38) data[idx] = P.w1;
        else if (d < 0.58) data[idx] = P.eyeD;
        else data[idx] = dy < 0 ? P.eyeM : P.eyeD;
      }
    }
    const wy = Math.round(ey + ry + 1);
    for (let dx = -7; dx <= 7; dx++) {
      const px = ex + dx;
      const curve = wy - Math.round((dx * dx) / 26);
      data[curve * size + px] = Math.abs(dx) <= 4 ? P.t4 : P.t3;
    }
  }

  function drawMouth(mx, my, sob) {
    const hw = 14;
    const x0 = Math.floor(mx - hw - 5), x1 = Math.ceil(mx + hw + 5);
    const y0 = Math.floor(my - 8), y1 = Math.ceil(my + 16);
    const dip = 7.5 + sob * 1.5;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - mx) / hw;
        if (Math.abs(u) > 1.25) continue;
        const cu = clamp(u, -1, 1);
        const arcY = my + cu * cu * dip;
        const d = Math.abs(y - arcY);
        const cap = Math.abs(u) > 1 ? Math.hypot((Math.abs(u) - 1) * hw, y - arcY) : d;
        if (cap <= 2.9) {
          data[y * size + x] = y > arcY + 1.5 ? P.mouth0 : P.mouth1;
        } else if (cap <= 4.3 && y > arcY) {
          data[y * size + x] = P.mouth2;
        }
      }
    }
  }

  function drawTear(tx, ty, s) {
    if (s <= 0.08) return;
    const rx = 10.5 * s, ry = 14.2 * s;
    const x0 = Math.max(2, Math.floor(tx - rx - 4));
    const x1 = Math.min(size - 3, Math.ceil(tx + rx + 4));
    const y0 = Math.max(2, Math.floor(ty - ry - 4));
    const y1 = Math.min(size - 3, Math.ceil(ty + ry + 4));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const ny = (y - ty) / ry;
        if (ny < -1.2 || ny > 1.25) continue;
        const t = clamp((ny + 1) * 0.5, 0, 1);
        const widthMul = Math.sin(Math.pow(t, 0.72) * Math.PI * 0.92 + 0.08);
        const nx = (x - tx) / (rx * Math.max(0.14, widthMul));
        const d = Math.hypot(nx, ny < 0 ? ny * 0.92 : ny);
        if (ny < -1.0 || d > 1 + 2.0 / Math.max(4, rx)) continue;
        const idx = y * size + x;
        if (d > 1.0) {
          data[idx] = ny > 0.25 ? P.outD : P.t0;
          continue;
        }
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
        const h = Math.hypot((nx + 0.34) * 0.9, (ny - 0.12) * 1.1);
        const rimGlow = Math.hypot(nx - 0.28, ny - 0.52);
        let col;
        if (h < 0.26) col = P.w2;
        else if (h < 0.44) col = P.t5;
        else if (rimGlow < 0.38 && d > 0.45) col = P.t4;
        else {
          const val = clamp(0.62 - nx * 0.22 - ny * 0.16 + (d > 0.80 ? -0.32 : 0) + dither, 0, 1);
          col = tearRamp[clamp(Math.floor(val * (tearRamp.length - 1)), 0, tearRamp.length - 1)];
        }
        data[idx] = col;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(sprite);
    const t = ((frame % 44) + 44) % 44;
    const sob = pulse(t, 1, 12, 21, 38);
    const oy = Math.round(sob * 3);

    drawBrow(-1, oy, sob * 3);
    drawBrow(1, oy, sob * 3);

    const wellShift = Math.sin(t * Math.PI / 11);
    drawEye(cx - 22, cy - 2 + oy, wellShift);
    drawEye(cx + 22, cy - 2 + oy, -wellShift);

    const tremble = Math.round(sob * 2.5 * Math.sin(t * Math.PI / 2));
    drawMouth(cx + tremble, cy + 25 + oy, sob);

    const td = (t + 7) % 44;
    const fall = pulse(td, 0, 26, 32, 41);
    if (td < 34) {
      const sz = 0.48 + 0.56 * pulse(td, 0, 12, 25, 34);
      const tx = cx + 25 + Math.round(Math.sin(fall * Math.PI) * 2.5);
      const ty = cy + 22 + Math.round(33 * fall * fall);
      drawTear(tx, ty, sz);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cryingface_hi;
},
function(){
const angryface_hi = (() => {
  // 怒り顔　12fps・42コマ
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
    outD: hex("#2b0d24"), outM: hex("#631428"), outL: hex("#8f1a32"),
    r0: hex("#7d122e"), r1: hex("#b51430"), r2: hex("#e62430"),
    r3: hex("#ff4a36"), r4: hex("#ff7b4a"), r5: hex("#ffa95c"),
    r6: hex("#ffcc78"), r7: hex("#ffe6ab"), r8: hex("#ffffff"),
    b0: hex("#17152e"), b1: hex("#2c2a54"), b2: hex("#4d558c"), b3: hex("#7c91c7"),
    w0: hex("#a8c2e8"), w1: hex("#e4f3ff"), w2: hex("#ffffff"),
    m0: hex("#520d26"), m1: hex("#941936"),
    a0: hex("#5c0b22"), a1: hex("#bb1332"), a2: hex("#fa343a"), a3: hex("#ff9e3d"), a4: hex("#fff18b")
  };
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const redRamp = [P.r0, P.r1, P.r2, P.r3, P.r4, P.r5, P.r6];
  const cheekRamp = [P.r2, P.r3, P.r4, P.r5, P.r6, P.r7];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function distSeg(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay;
    const h = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * h), py - (ay + vy * h));
  }

  const cx = 80, cy = 85;
  // Pre-render 7 width levels of puffed angry face using crisp indexed palette
  const faceCache = [];
  for (let lv = 0; lv <= 6; lv++) {
    const f = lv / 6;
    const rx = 59 + 7 * f;
    const ry = 58 - 1 * f;
    const buf = new Uint32Array(size * size);
    const x0 = Math.max(4, Math.floor(cx - rx - 4));
    const x1 = Math.min(size - 5, Math.ceil(cx + rx + 4));
    const y0 = Math.max(4, Math.floor(cy - ry - 4));
    const y1 = Math.min(size - 5, Math.ceil(cy + ry + 4));
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const d = Math.hypot(dx, dy);
        if (d > 1 + 2.2 / rx) continue;
        const idx = y * size + x;
        if (d > 1) {
          buf[idx] = dy > 0.35 ? P.outD : dy < -0.4 ? P.outL : P.outM;
          continue;
        }
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        const diff = clamp(dx * -0.40 + dy * -0.56 + nz * 0.72, 0, 1);
        const ndh = clamp(dx * -0.32 + dy * -0.48 + nz * 0.82, 0, 1);
        const n2 = ndh * ndh, n4 = n2 * n2, n8 = n4 * n4, spec = n8 * n8 * n4;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;

        // Strong warm orange-amber glow across lower half matching 16bit angryface!
        const warmZone = dy + 0.12 - Math.abs(dx) * 0.25;
        let col;
        if (spec > 0.68) col = P.r8;
        else if (spec > 0.42) col = P.r7;
        else if (warmZone > 0.16 && d < 0.88) {
          const val = clamp(0.18 + warmZone * 0.62 + diff * 0.34 - (d > 0.74 ? (d - 0.74) * 1.6 : 0) + dither, 0, 1);
          col = cheekRamp[clamp(Math.floor(val * (cheekRamp.length - 1)), 0, cheekRamp.length - 1)];
        } else {
          const val = clamp(0.18 + diff * 0.68 + (d > 0.84 ? -0.30 * ((d - 0.84) / 0.16) : 0) + dither, 0, 1);
          col = redRamp[clamp(Math.floor(val * 4.9), 0, 5)];
        }
        buf[idx] = col;
      }
    }
    faceCache.push(buf);
  }

  function drawEye(ex, ey, side) {
    const rx = 12, ry = 13;
    const x0 = Math.floor(ex - rx - 3), x1 = Math.ceil(ex + rx + 3);
    const y0 = Math.floor(ey - ry - 3), y1 = Math.ceil(ey + ry + 3);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - ex) / rx, dy = (y - ey) / ry;
        const d = Math.hypot(dx, dy);
        if (d > 1 + 2.0 / rx) continue;
        const lidCut = -0.35 + (-side * dx) * 0.42;
        if (dy < lidCut - 0.15) continue;
        const idx = y * size + x;
        if (d > 1 || dy < lidCut + 0.08) { data[idx] = P.m0; continue; }
        const px = dx + side * 0.08;
        const py = dy - 0.02;
        if (Math.hypot(px, py) < 0.62) {
          data[idx] = Math.hypot(px + 0.22, py - 0.05) < 0.20 ? P.w2 : P.b0;
        } else {
          data[idx] = dy > 0.45 ? P.w1 : P.w2;
        }
      }
    }
  }

  function drawBrow(side, move) {
    const ix = cx + side * (11 - move);
    const iy = cy - 4 + move * 1.4;
    const ox = cx + side * (41 - move * 0.4);
    const oy = cy - 22 + move * 0.5;
    const x0 = Math.max(6, Math.floor(Math.min(ix, ox) - 10));
    const x1 = Math.min(size - 7, Math.ceil(Math.max(ix, ox) + 10));
    const y0 = Math.max(6, Math.floor(Math.min(iy, oy) - 10));
    const y1 = Math.min(size - 7, Math.ceil(Math.max(iy, oy) + 10));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = distSeg(x, y, ox, oy, ix, iy);
        if (d > 6.8) continue;
        const idx = y * size + x;
        const lineY = oy + (x - ox) * (iy - oy) / (ix - ox);
        if (d > 4.9) data[idx] = y < lineY ? P.b2 : P.b0;
        else if (d < 2.2 && y < lineY) data[idx] = P.b3;
        else if (d < 3.6 && y < lineY + 2) data[idx] = P.b2;
        else data[idx] = P.b1;
      }
    }
  }

  function drawClenchedMouth(mx, my, hw, hh) {
    const r = Math.min(6, hh - 1);
    const x0 = Math.floor(mx - hw - 4), x1 = Math.ceil(mx + hw + 4);
    const y0 = Math.floor(my - hh - 4), y1 = Math.ceil(my + hh + 4);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = Math.max(Math.abs(x - mx) - (hw - r), 0);
        const qy = Math.max(Math.abs(y - my) - (hh - r), 0);
        const d = Math.hypot(qx, qy) + Math.min(Math.max(Math.abs(x - mx) - (hw - r), Math.abs(y - my) - (hh - r)), 0) - r;
        if (d > 2.6) continue;
        const idx = y * size + x;
        if (d > 0) { data[idx] = y > my + 2 ? P.m0 : P.m1; continue; }
        const lx = x - mx, ly = y - my;
        if (Math.abs(ly) <= 1.1) data[idx] = P.b1;
        else if ((lx === 0 || Math.abs(lx) === Math.round(hw * 0.48)) && Math.abs(ly) < hh - 1) data[idx] = P.w0;
        else if (ly < 0) data[idx] = ly < -hh + 3 ? P.w1 : P.w2;
        else data[idx] = ly > hh - 3 ? P.w0 : (ly < 3 ? P.w1 : P.w2);
      }
    }
  }

  // Tighter, bolder 4-arc popping anger mark for unmistakable readability
  function drawAngerMark(ax, ay, sc) {
    const off = 8.4 * sc;
    const rad = 5.4 * sc;
    const x0 = Math.max(2, Math.floor(ax - off - rad - 4));
    const x1 = Math.min(size - 3, Math.ceil(ax + off + rad + 4));
    const y0 = Math.max(2, Math.floor(ay - off - rad - 4));
    const y1 = Math.min(size - 3, Math.ceil(ay + off + rad + 4));
    const centers = [
      [ax - off, ay - off], [ax + off, ay - off],
      [ax - off, ay + off], [ax + off, ay + off]
    ];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let minD = 99;
        for (let k = 0; k < 4; k++) {
          const dx = x - centers[k][0], dy = y - centers[k][1];
          const sx = k & 1 ? -1 : 1, sy = k & 2 ? -1 : 1;
          if (dx * sx < -1.8 * sc || dy * sy < -1.8 * sc) continue;
          const ring = Math.abs(Math.hypot(dx, dy) - rad);
          if (ring < minD) minD = ring;
        }
        const thick = 4.3 * sc;
        if (minD > thick + 2.0) continue;
        const idx = y * size + x;
        if (minD > thick) data[idx] = P.a0;
        else if (minD > thick * 0.62) data[idx] = P.a1;
        else if (minD > thick * 0.30) data[idx] = P.a2;
        else data[idx] = Math.hypot(x - ax, y - ay) < 11 * sc ? P.a4 : P.a3;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 42) + 42) % 42;
    const flare = pulse(t, 2, 14, 18, 32);
    data.set(faceCache[Math.round(flare * 6)]);

    const move = 4.5 * flare;
    drawEye(cx - 22 + move * 0.35, cy + 1, -1);
    drawEye(cx + 22 - move * 0.35, cy + 1, 1);
    drawBrow(-1, move);
    drawBrow(1, move);

    drawClenchedMouth(cx, cy + 28, 24 + 5 * flare, 10 - 1.5 * flare);
    drawAngerMark(cx + 31, cy - 34, 0.94 + 0.28 * flare);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return angryface_hi;
},
function(){
const surprisedface_hi = (() => {
  // 驚き顔　12fps・44コマ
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
    outB: hex("#1a224d"), outM: hex("#4d3230"), outD: hex("#261428"),
    b0: hex("#2870d4"), b1: hex("#4ea4f5"), b2: hex("#82ceff"), b3: hex("#b8ebff"),
    mid: hex("#e4f6ff"),
    c0: hex("#fff7d6"), c1: hex("#ffe89e"), c2: hex("#ffcf58"), c3: hex("#f7a42e"), c4: hex("#d97422"), c5: hex("#99461e"),
    blush0: hex("#ff886a"), blush1: hex("#ffb49a"),
    brow0: hex("#1f2247"), brow1: hex("#404878"),
    eyeO: hex("#191837"), w0: hex("#bfd4f0"), w1: hex("#e8f4ff"), w2: hex("#ffffff"),
    mouthO: hex("#4f1330"), mouthIn: hex("#1e122b"),
    tg0: hex("#cf203e"), tg1: hex("#fa4b58"), tg2: hex("#ffa89c")
  };
  // Smooth 11-step vertical ramp (sky blue -> icy white -> pale cream -> warm yellow -> amber)
  const faceRamp = [P.b0, P.b1, P.b2, P.b3, P.mid, P.c0, P.c1, P.c2, P.c3, P.c4, P.c5];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function distSeg(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay;
    const h = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
    return Math.hypot(px - (ax + vx * h), py - (ay + vy * h));
  }

  const cx = 82, cy = 82;
  const headCache = [];
  for (let lv = 0; lv <= 6; lv++) {
    const sc = 1 - 0.06 * (lv / 6);
    const rx = 50 * sc, ry = 63 * sc;
    const buf = new Uint32Array(size * size);
    const x0 = Math.max(4, Math.floor(cx - rx - 4));
    const x1 = Math.min(size - 5, Math.ceil(cx + rx + 4));
    const y0 = Math.max(4, Math.floor(cy - ry - 4));
    const y1 = Math.min(size - 5, Math.ceil(cy + ry + 4));
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const wide = 1 + 0.06 * Math.sin(dy * 1.4);
        const d = Math.hypot(dx / wide, dy);
        if (d > 1 + 2.2 / rx) continue;
        const idx = y * size + x;
        if (d > 1) {
          buf[idx] = dy < 0.05 ? P.outB : dy > 0.55 ? P.outD : P.outM;
          continue;
        }
        const nz = Math.sqrt(Math.max(0, 1 - d * d));
        const diff = clamp((dx / wide) * -0.40 + dy * -0.52 + nz * 0.75, 0, 1);
        const ndh = clamp((dx / wide) * -0.30 + dy * -0.46 + nz * 0.84, 0, 1);
        const n2 = ndh * ndh, n4 = n2 * n2, n8 = n4 * n4, spec = n8 * n8 * n4;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.11;

        let col;
        if (spec > 0.70) col = P.w2;
        else if (spec > 0.44) col = P.mid;
        else {
          // Soft continuous sky-blue forehead fading gently through icy cream into golden chin
          const grad = (dy + 1) * 0.5; // 0 top .. 1 bottom
          const rimDark = d > 0.82 ? ((d - 0.82) / 0.18) * 0.16 : 0;
          const litShift = (0.62 - diff) * 0.14;
          const idxF = (grad * 0.86 + litShift + rimDark + dither) * (faceRamp.length - 1);
          let ri = clamp(Math.round(idxF), 1, faceRamp.length - 1);
          // Only deepest outer blue edge gets darkest blue tone so forehead stays bright & friendly
          if (ri === 1 && dy < -0.55 && d > 0.72 && dx > -0.1) ri = 0;
          if (ri === 5 && dy < -0.15) ri = 4;
          col = faceRamp[ri];
        }

        for (const chx of [cx - rx * 0.56, cx + rx * 0.56]) {
          const cd = Math.hypot((x - chx) / 11.5, (y - (cy + ry * 0.22)) / 7.5);
          if (cd < 0.62) col = P.blush0;
          else if (cd < 0.98 && (bayer[y & 3][x & 3] & 1)) col = P.blush1;
        }
        buf[idx] = col;
      }
    }
    headCache.push(buf);
  }

  function drawBrow(side, oy) {
    const ax = cx + side * 11;
    const ay = cy - 41 + oy;
    const mx = cx + side * 20;
    const my = cy - 46 + oy;
    const bx = cx + side * 29;
    const by = cy - 38 + oy;
    const x0 = Math.max(8, Math.floor(Math.min(ax, bx) - 6));
    const x1 = Math.min(size - 9, Math.ceil(Math.max(ax, bx) + 6));
    const y0 = Math.max(8, Math.floor(Math.min(ay, by, my) - 6));
    const y1 = Math.min(size - 9, Math.ceil(Math.max(ay, by) + 6));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = Math.min(distSeg(x, y, ax, ay, mx, my), distSeg(x, y, mx, my, bx, by));
        if (d > 4.2) continue;
        data[y * size + x] = d > 2.6 ? P.brow0 : P.brow1;
      }
    }
  }

  function drawEye(ex, ey, rx, ry, pupilR) {
    const x0 = Math.floor(ex - rx - 3), x1 = Math.ceil(ex + rx + 3);
    const y0 = Math.floor(ey - ry - 3), y1 = Math.ceil(ey + ry + 3);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - ex) / rx, dy = (y - ey) / ry;
        const d = Math.hypot(dx, dy);
        if (d > 1 + 2.0 / rx) continue;
        const idx = y * size + x;
        if (d > 1) { data[idx] = P.eyeO; continue; }
        const pd = Math.hypot(x - ex, y - (ey - 1));
        if (pd <= pupilR) {
          data[idx] = Math.hypot(x - (ex - 2), y - (ey - 3)) < 1.8 ? P.w2 : P.eyeO;
        } else if (dy > 0.62) {
          data[idx] = P.w0;
        } else if (dy > 0.35 || d > 0.86) {
          data[idx] = P.w1;
        } else {
          data[idx] = P.w2;
        }
      }
    }
  }

  function drawMouth(mx, my, rx, ry) {
    const x0 = Math.floor(mx - rx - 3), x1 = Math.ceil(mx + rx + 3);
    const y0 = Math.floor(my - ry - 3), y1 = Math.ceil(my + ry + 3);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - mx) / rx, dy = (y - my) / ry;
        const d = Math.hypot(dx, dy);
        if (d > 1 + 2.2 / Math.max(8, rx)) continue;
        const idx = y * size + x;
        if (d > 1) { data[idx] = dy > 0.3 ? P.mouthO : P.eyeO; continue; }
        const tgD = Math.hypot(dx * 0.92, (dy - 0.60) * 1.45);
        if (tgD < 0.74) {
          data[idx] = Math.hypot(dx + 0.18, dy - 0.44) < 0.24 ? P.tg2 : tgD > 0.56 ? P.tg0 : P.tg1;
        } else {
          data[idx] = P.mouthIn;
        }
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 44) + 44) % 44;
    const sp = pulse(t, 3, 11, 16, 31);
    data.set(headCache[Math.round(sp * 6)]);

    const browLift = 6 * sp;
    drawBrow(-1, -browLift + 3);
    drawBrow(1, -browLift + 3);

    const erx = 15.5 + 3.5 * sp;
    const ery = 18.0 + 4.5 * sp;
    const pupilR = 5.4 - 0.9 * sp;
    drawEye(cx - 19, cy - 8 - sp * 1.5, erx, ery, pupilR);
    drawEye(cx + 19, cy - 8 - sp * 1.5, erx, ery, pupilR);

    drawMouth(cx, cy + 31 + sp * 2, 13.5 + 5.0 * sp, 12.5 + 10.5 * sp);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return surprisedface_hi;
},
function(){
const peacehand_hi = (() => {
  // ピースサイン　12fps・44コマ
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
    g3: hex("#ffaa2e"), g4: hex("#ffd452"), g5: hex("#fff096"), g6: hex("#fffbe0")
  };
  const goldR = [P.g0, P.g1, P.g2, P.g3, P.g4, P.g5, P.g6];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function makeLayer(w, h, pivX, pivY, drawFn, darkBias = 0) {
    const occ = new Uint8Array(w * h);
    const hBuf = new Float32Array(w * h);
    const crease = new Uint8Array(w * h);

    function cap(ax, ay, bx, by, r, weight = 1.0, rEnd = r) {
      const vx = bx - ax, vy = by - ay;
      const l2 = vx * vx + vy * vy || 1;
      const maxR = Math.max(r, rEnd);
      const x0 = Math.max(2, Math.floor(Math.min(ax, bx) - maxR - 2));
      const x1 = Math.min(w - 3, Math.ceil(Math.max(ax, bx) + maxR + 2));
      const y0 = Math.max(2, Math.floor(Math.min(ay, by) - maxR - 2));
      const y1 = Math.min(h - 3, Math.ceil(Math.max(ay, by) + maxR + 2));
      for (let j = y0; j <= y1; j++) {
        for (let i = x0; i <= x1; i++) {
          const t = clamp(((i - ax) * vx + (j - ay) * vy) / l2, 0, 1);
          const rr = r + (rEnd - r) * t;
          const d = Math.hypot(i - (ax + vx * t), j - (ay + vy * t));
          if (d <= rr) {
            const idx = j * w + i;
            occ[idx] = 1;
            const z = Math.sqrt(Math.max(0, 1 - (d / rr) * (d / rr))) * weight;
            if (z > hBuf[idx]) hBuf[idx] = z;
          }
        }
      }
    }

    function lineCrease(ax, ay, bx, by, thick = 1.6) {
      const vx = bx - ax, vy = by - ay;
      const l2 = vx * vx + vy * vy || 1;
      const x0 = Math.max(2, Math.floor(Math.min(ax, bx) - 3));
      const x1 = Math.min(w - 3, Math.ceil(Math.max(ax, bx) + 3));
      const y0 = Math.max(2, Math.floor(Math.min(ay, by) - 3));
      const y1 = Math.min(h - 3, Math.ceil(Math.max(ay, by) + 3));
      for (let j = y0; j <= y1; j++) {
        for (let i = x0; i <= x1; i++) {
          const idx = j * w + i;
          if (!occ[idx]) continue;
          const t = clamp(((i - ax) * vx + (j - ay) * vy) / l2, 0, 1);
          if (Math.hypot(i - (ax + vx * t), j - (ay + vy * t)) <= thick) crease[idx] = 1;
        }
      }
    }

    drawFn(cap, lineCrease);

    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) {
      for (let i = 1; i < w - 1; i++) {
        const idx = j * w + i;
        if (occ[idx]) {
          const hx = (hBuf[idx + 1] - hBuf[idx - 1]) * 4.2;
          const hy = (hBuf[idx + w] - hBuf[idx - w]) * 4.2;
          const nl = Math.hypot(-hx, -hy, 1.0) || 1;
          const nx = -hx / nl, ny = -hy / nl, nz = 1.0 / nl;
          const diff = clamp(nx * -0.44 + ny * -0.56 + nz * 0.70, 0, 1);
          const ndh = clamp(nx * -0.34 + ny * -0.46 + nz * 0.82, 0, 1);
          const n2 = ndh * ndh, n4 = n2 * n2, n8 = n4 * n4, spec = n8 * n8 * n4;
          const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.05;
          let val = 0.22 + diff * 0.64 + darkBias + dither;
          if (crease[idx]) val = Math.min(val, 0.20);
          out[idx] = (spec > 0.78 && !crease[idx]) ? P.g6 : goldR[clamp(Math.floor(val * (goldR.length - 1)), 0, goldR.length - 1)];
          continue;
        }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
          out[idx] = j > pivY + 12 ? P.outD : P.outM;
        }
      }
    }
    // Exact bounding radius around pivot so rotated fingertips never clip!
    const rad = Math.ceil(Math.hypot(Math.max(pivX, w - pivX), Math.max(pivY, h - pivY))) + 2;
    return { w, h, pivX, pivY, rad, out };
  }

  // Right hand palm facing viewer: middle finger (viewer-left, slightly longer), index finger (viewer-right)
  const middleFinger = makeLayer(44, 92, 22, 78, (cap, cr) => {
    cap(22, 78, 22, 16, 12.2, 1.0, 10.6);
    cr(14, 37, 30, 37, 1.4);
    cr(13, 57, 31, 57, 1.4);
  }, 0.02);

  const indexFinger = makeLayer(44, 88, 22, 74, (cap, cr) => {
    cap(22, 74, 22, 16, 11.8, 1.0, 10.4);
    cr(14, 36, 30, 36, 1.4);
    cr(13, 55, 31, 55, 1.4);
  }, 0.06);

  const palmBase = makeLayer(112, 108, 56, 86, (cap, cr) => {
    cap(56, 72, 56, 44, 30, 1.0, 29);
    cap(46, 82, 66, 82, 14, 0.88);
    cap(76, 66, 84, 52, 17, 0.96, 15);
    cr(66, 76, 56, 56, 1.3);
  }, -0.02);

  const frontFolds = makeLayer(112, 108, 56, 86, (cap, cr) => {
    // Curled pinky (leftmost) & ring finger (inner left) tucked down onto palm
    cap(28, 34, 32, 60, 10.5, 0.92, 10.0);
    cap(46, 30, 48, 58, 11.2, 0.96, 10.6);
    cr(38, 30, 39, 62, 2.0);
    // Thumb crossing from viewer-right across curled ring & pinky fingers
    cap(82, 58, 42, 46, 12.2, 1.06, 10.6);
    cr(60, 44, 62, 60, 1.4);
  }, 0.05);

  function stampRot(spr, wx, wy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = spr.rad;
    const x0 = Math.max(2, Math.floor(wx - pad));
    const x1 = Math.min(size - 3, Math.ceil(wx + pad));
    const y0 = Math.max(2, Math.floor(wy - pad));
    const y1 = Math.min(size - 3, Math.ceil(wy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - wy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - wx;
        const sx = Math.round(spr.pivX + ca * dx + sa * dy);
        const sy = Math.round(spr.pivY + (-sa * dx + ca * dy));
        if (sx < 0 || sx >= spr.w || sy < 0 || sy >= spr.h) continue;
        const col = spr.out[sy * spr.w + sx];
        if (col) data[y * size + x] = col;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 44) + 44) % 44;
    const gather = pulse(t, 3, 13, 16, 23);
    const spring = pulse(t, 23, 26, 27, 35);
    const spread = 0.34 - 0.30 * gather + 0.09 * spring;
    const wrist = -0.11 * gather + 0.06 * spring;

    const px = 82, py = 135;
    const c = Math.cos(wrist), s = Math.sin(wrist);
    const mx = px + c * -11 - s * -48;
    const my = py + s * -11 + c * -48;
    const ix = px + c * 11 - s * -46;
    const iy = py + s * 11 + c * -46;

    stampRot(palmBase, px, py, wrist);
    stampRot(middleFinger, mx, my, wrist - spread);
    stampRot(indexFinger, ix, iy, wrist + spread);
    stampRot(frontFolds, px, py, wrist);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return peacehand_hi;
},
function(){
const handshake_hi = (() => {
  // 握手　12fps・32コマ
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
    outD: hex("#261426"),
    l0: hex("#70302b"), l1: hex("#a85234"), l2: hex("#d9804a"),
    l3: hex("#f5ab72"), l4: hex("#ffd09c"), l5: hex("#ffebc4"), l6: hex("#fff8e6"),
    d0: hex("#3b1720"), d1: hex("#662a26"), d2: hex("#94452b"),
    d3: hex("#bf683b"), d4: hex("#de8b55"), d5: hex("#f5b682"),
    n0: hex("#0e173d"), n1: hex("#182c6e"), n2: hex("#28489c"), n3: hex("#4d76c9"), n4: hex("#9cc2ff"),
    b0: hex("#0d286e"), b1: hex("#1258c2"), b2: hex("#1692f5"), b3: hex("#4cd2ff"), b4: hex("#c4f6ff"),
    cuffW: hex("#eef7ff"), cuffS: hex("#b4cef0")
  };
  const lightR = [P.l0, P.l1, P.l2, P.l3, P.l4, P.l5, P.l6];
  const darkR = [P.d0, P.d1, P.d2, P.d3, P.d4, P.d5];
  const navyR = [P.n0, P.n1, P.n2, P.n3, P.n4];
  const blueR = [P.b0, P.b1, P.b2, P.b3, P.b4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function makeLayer(w, h, pivX, pivY, ramp, drawFn) {
    const occ = new Uint8Array(w * h);
    const hBuf = new Float32Array(w * h);
    const crease = new Uint8Array(w * h);

    function cap(ax, ay, bx, by, r, weight = 1.0, rEnd = r) {
      const vx = bx - ax, vy = by - ay;
      const l2 = vx * vx + vy * vy || 1;
      const maxR = Math.max(r, rEnd);
      const x0 = Math.max(2, Math.floor(Math.min(ax, bx) - maxR - 2));
      const x1 = Math.min(w - 3, Math.ceil(Math.max(ax, bx) + maxR + 2));
      const y0 = Math.max(2, Math.floor(Math.min(ay, by) - maxR - 2));
      const y1 = Math.min(h - 3, Math.ceil(Math.max(ay, by) + maxR + 2));
      for (let j = y0; j <= y1; j++) {
        for (let i = x0; i <= x1; i++) {
          const t = clamp(((i - ax) * vx + (j - ay) * vy) / l2, 0, 1);
          const rr = r + (rEnd - r) * t;
          const d = Math.hypot(i - (ax + vx * t), j - (ay + vy * t));
          if (d <= rr) {
            const idx = j * w + i;
            occ[idx] = 1;
            const z = Math.sqrt(Math.max(0, 1 - (d / rr) * (d / rr))) * weight;
            if (z > hBuf[idx]) hBuf[idx] = z;
          }
        }
      }
    }

    function lineCrease(ax, ay, bx, by, thick = 1.7) {
      const vx = bx - ax, vy = by - ay;
      const l2 = vx * vx + vy * vy || 1;
      const x0 = Math.max(2, Math.floor(Math.min(ax, bx) - 3));
      const x1 = Math.min(w - 3, Math.ceil(Math.max(ax, bx) + 3));
      const y0 = Math.max(2, Math.floor(Math.min(ay, by) - 3));
      const y1 = Math.min(h - 3, Math.ceil(Math.max(ay, by) + 3));
      for (let j = y0; j <= y1; j++) {
        for (let i = x0; i <= x1; i++) {
          const idx = j * w + i;
          if (!occ[idx]) continue;
          const t = clamp(((i - ax) * vx + (j - ay) * vy) / l2, 0, 1);
          if (Math.hypot(i - (ax + vx * t), j - (ay + vy * t)) <= thick) crease[idx] = 1;
        }
      }
    }

    drawFn(cap, lineCrease);

    const out = new Uint32Array(w * h);
    for (let j = 1; j < h - 1; j++) {
      for (let i = 1; i < w - 1; i++) {
        const idx = j * w + i;
        if (occ[idx]) {
          const hx = (hBuf[idx + 1] - hBuf[idx - 1]) * 4.4;
          const hy = (hBuf[idx + w] - hBuf[idx - w]) * 4.4;
          const nl = Math.hypot(-hx, -hy, 1.0) || 1;
          const nx = -hx / nl, ny = -hy / nl, nz = 1.0 / nl;
          const diff = clamp(nx * -0.38 + ny * -0.60 + nz * 0.70, 0, 1);
          const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.06;
          let val = 0.22 + diff * 0.68 + dither;
          if (crease[idx]) val = Math.min(val, 0.16);
          out[idx] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
          continue;
        }
        if (occ[idx - 1] || occ[idx + 1] || occ[idx - w] || occ[idx + w]) {
          out[idx] = P.outD;
        }
      }
    }
    const rad = Math.ceil(Math.hypot(Math.max(pivX, w - pivX), Math.max(pivY, h - pivY))) + 2;
    return { w, h, pivX, pivY, rad, out };
  }

  // Crisp flat-ended rounded-rect jacket sleeve with clean inner white cuff band!
  function makeSleeve(side, ramp) {
    const w = 52, h = 64;
    const pivX = side < 0 ? 36 : 16;
    const pivY = 34;
    const out = new Uint32Array(w * h);
    const baseTilt = side < 0 ? 0.56 : -0.56;
    const ca = Math.cos(baseTilt), sa = Math.sin(baseTilt);
    const hx = 13.5, hy = 22.0, r = 5.0;
    for (let j = 2; j < h - 2; j++) {
      for (let i = 2; i < w - 2; i++) {
        const dx = i - 26, dy = j - 32;
        const lx = ca * dx + sa * dy;
        const ly = -sa * dx + ca * dy;
        const qx = Math.max(Math.abs(lx) - (hx - r), 0);
        const qy = Math.max(Math.abs(ly) - (hy - r), 0);
        const d = Math.hypot(qx, qy) + Math.min(Math.max(Math.abs(lx) - (hx - r), Math.abs(ly) - (hy - r)), 0) - r;
        if (d > 2.2) continue;
        const idx = j * w + i;
        if (d > 0) { out[idx] = P.outD; continue; }
        // Crisp narrow white shirt cuff peeking out at the wrist edge (facing inward toward hands)
        const wristEdge = side < 0 ? lx > hx - 5.2 : lx < -hx + 5.2;
        if (wristEdge) {
          out[idx] = ly < 0 ? P.cuffW : P.cuffS;
          continue;
        }
        const v = (ly + hy) / (hy * 2);
        const u = (lx + hx) / (hx * 2);
        const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.06;
        let val = 0.78 - v * 0.52 + (side < 0 ? -u * 0.14 : u * 0.14) + dither;
        if (v < 0.24) val += 0.20;
        if (v > 0.78) val -= 0.18;
        out[idx] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
      }
    }
    const rad = Math.ceil(Math.hypot(Math.max(pivX, w - pivX), Math.max(pivY, h - pivY))) + 2;
    return { w, h, pivX, pivY, rad, out };
  }

  const brownBack = makeLayer(98, 86, 49, 43, darkR, (cap, cr) => {
    cap(76, 25, 52, 39, 15, 0.96, 16);
    cap(52, 39, 36, 51, 16, 0.94, 14);
    cap(58, 25, 42, 18, 9.2, 1.04, 8.0);
    cr(52, 26, 55, 41, 1.4);
  });

  const lightHand = makeLayer(98, 86, 49, 43, lightR, (cap, cr) => {
    cap(22, 25, 48, 40, 15, 0.96, 18);
    cap(48, 40, 68, 54, 17.5, 1.0, 15);
    cap(38, 30, 56, 24, 9.2, 1.08, 8.2);
    cr(50, 35, 63, 47, 1.3);
  });

  const brownFingers = makeLayer(68, 58, 34, 29, darkR, (cap, cr) => {
    cap(15, 16, 21, 23, 7.2, 1.00, 6.8);
    cap(24, 24, 31, 31, 7.2, 1.02, 6.8);
    cap(33, 32, 40, 39, 6.8, 0.98, 6.4);
    cap(42, 39, 48, 45, 6.2, 0.92, 5.8);
    cr(22, 17, 16, 28, 1.6);
    cr(31, 25, 25, 36, 1.6);
    cr(40, 33, 34, 43, 1.6);
  });

  const sleeveL = makeSleeve(-1, navyR);
  const sleeveR = makeSleeve(1, blueR);

  function stamp(spr, ox, oy) {
    const x0 = Math.round(ox), y0 = Math.round(oy);
    for (let j = 0; j < spr.h; j++) {
      const ty = y0 + j;
      if (ty < 1 || ty >= size - 1) continue;
      for (let i = 0; i < spr.w; i++) {
        const col = spr.out[j * spr.w + i];
        if (!col) continue;
        const tx = x0 + i;
        if (tx >= 1 && tx < size - 1) data[ty * size + tx] = col;
      }
    }
  }

  function stampRot(spr, wx, wy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pad = spr.rad;
    const x0 = Math.max(1, Math.floor(wx - pad));
    const x1 = Math.min(size - 2, Math.ceil(wx + pad));
    const y0 = Math.max(1, Math.floor(wy - pad));
    const y1 = Math.min(size - 2, Math.ceil(wy + pad));
    for (let y = y0; y <= y1; y++) {
      const dy = y - wy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - wx;
        const sx = Math.round(spr.pivX + ca * dx + sa * dy);
        const sy = Math.round(spr.pivY + (-sa * dx + ca * dy));
        if (sx < 0 || sx >= spr.w || sy < 0 || sy >= spr.h) continue;
        const col = spr.out[sy * spr.w + sx];
        if (col) data[y * size + x] = col;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 32) + 32) % 32;
    const wave = Math.sin(t * Math.PI / 8) * Math.sin(t * Math.PI / 32);
    const dy = Math.round(-7.5 * wave);
    const grip = Math.round(2.0 * Math.abs(wave));

    stamp(brownBack, 35, 39 + dy);
    stamp(lightHand, 32, 39 + dy);
    stamp(brownFingers, 42 + grip, 62 + dy - grip);

    const ang = dy * 0.028;
    stampRot(sleeveL, 46 + grip, 69 + Math.round(dy * 0.45), ang);
    stampRot(sleeveR, 118 - grip, 69 + Math.round(dy * 0.45), -ang);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return handshake_hi;
},
function(){
const autoplay_hi = (() => {
  // 自動再生　12fps・40コマ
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
    outD: hex("#171530"),
    b0: hex("#0e205e"), b1: hex("#1246a8"), b2: hex("#1478e6"),
    b3: hex("#2fb0fa"), b4: hex("#76e0ff"), b5: hex("#ccf7ff"),
    w0: hex("#7890c4"), w1: hex("#b8d2f2"), w2: hex("#e4f3ff"), w3: hex("#ffffff")
  };
  const blueR = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5, P.w3];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const cx = 82, cy = 82;
  const rMid = 48.0, halfThick = 10.0;
  const rInner2 = (rMid - halfThick - 12) * (rMid - halfThick - 12);
  const rOuter2 = (rMid + halfThick + 12) * (rMid + halfThick + 12);
  const arcSpan = Math.PI * 1.62;

  function sdTri(px, py, ax, ay, bx, by, cx0, cy0) {
    const e1x = bx - ax, e1y = by - ay, v1x = px - ax, v1y = py - ay;
    const t1 = clamp((v1x * e1x + v1y * e1y) / (e1x * e1x + e1y * e1y), 0, 1);
    let d = Math.hypot(v1x - e1x * t1, v1y - e1y * t1);
    let inside = (e1x * v1y - e1y * v1x >= 0) ? 1 : -1;

    const e2x = cx0 - bx, e2y = cy0 - by, v2x = px - bx, v2y = py - by;
    const t2 = clamp((v2x * e2x + v2y * e2y) / (e2x * e2x + e2y * e2y), 0, 1);
    d = Math.min(d, Math.hypot(v2x - e2x * t2, v2y - e2y * t2));
    if (e2x * v2y - e2y * v2x < 0) inside = -1;

    const e3x = ax - cx0, e3y = ay - cy0, v3x = px - cx0, v3y = py - cy0;
    const t3 = clamp((v3x * e3x + v3y * e3y) / (e3x * e3x + e3y * e3y), 0, 1);
    d = Math.min(d, Math.hypot(v3x - e3x * t3, v3y - e3y * t3));
    if (e3x * v3y - e3y * v3x < 0) inside = -1;

    return inside > 0 ? -d : d;
  }

  function normAngleDiff(a, start) {
    let d = (a - start) % (Math.PI * 2);
    if (d < 0) d += Math.PI * 2;
    return d;
  }

  function drawArcWithArrow(angle) {
    const startAng = angle + 0.55;
    const endAng = startAng + arcSpan;
    const headBaseX = cx + Math.cos(endAng) * rMid;
    const headBaseY = cy + Math.sin(endAng) * rMid;
    const tx = -Math.sin(endAng), ty = Math.cos(endAng);
    const nx = Math.cos(endAng), ny = Math.sin(endAng);
    const tipX = headBaseX + tx * 19;
    const tipY = headBaseY + ty * 19;
    const leftX = headBaseX - tx * 5 + nx * 18;
    const leftY = headBaseY - ty * 5 + ny * 18;
    const rightX = headBaseX - tx * 5 - nx * 18;
    const rightY = headBaseY - ty * 5 - ny * 18;

    const startCapX = cx + Math.cos(startAng) * rMid;
    const startCapY = cy + Math.sin(startAng) * rMid;

    const cross = (leftX - tipX) * (rightY - tipY) - (leftY - tipY) * (rightX - tipX);
    const tB = cross > 0 ? [leftX, leftY] : [rightX, rightY];
    const tC = cross > 0 ? [rightX, rightY] : [leftX, leftY];

    const hMinX = Math.floor(Math.min(tipX, leftX, rightX) - 5);
    const hMaxX = Math.ceil(Math.max(tipX, leftX, rightX) + 5);
    const hMinY = Math.floor(Math.min(tipY, leftY, rightY) - 5);
    const hMaxY = Math.ceil(Math.max(tipY, leftY, rightY) + 5);

    const bound = Math.ceil(rMid + halfThick + 12);
    const y0 = Math.max(10, cy - bound), y1 = Math.min(size - 11, cy + bound);
    const x0 = Math.max(10, cx - bound), x1 = Math.min(size - 11, cx + bound);

    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const dy2 = dy * dy;
      const inHeadY = y >= hMinY && y <= hMaxY;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const r2 = dx * dx + dy2;
        const inHead = inHeadY && x >= hMinX && x <= hMaxX;
        if (!inHead && (r2 < rInner2 || r2 > rOuter2)) continue;

        let d = 999;
        const r = Math.sqrt(r2);
        if (r2 >= rInner2 && r2 <= rOuter2) {
          const da = normAngleDiff(Math.atan2(dy, dx), startAng);
          if (da <= arcSpan) {
            d = Math.abs(r - rMid) - halfThick;
          } else {
            d = Math.min(Math.hypot(x - startCapX, y - startCapY), Math.hypot(x - headBaseX, y - headBaseY)) - halfThick;
          }
        }
        if (inHead) {
          const dt = sdTri(x, y, tipX, tipY, tB[0], tB[1], tC[0], tC[1]) - 1.6;
          if (dt < d) d = dt;
        }
        if (d > 2.3) continue;
        const idx = y * size + x;
        if (d > 0) { data[idx] = P.outD; continue; }

        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
        const invR = 1 / Math.max(1, r);
        const lx = dx * invR, ly = dy * invR;
        const rim = clamp((d + halfThick) / halfThick, 0, 1);
        let val = 0.58 - ly * 0.24 - lx * 0.16 + dither;
        if (d > -3.4 && (lx + ly < 0.2)) val += 0.26;
        if (d > -3.2 && (lx + ly > 0.35)) val -= 0.22;
        if (rim > 0.72 && ly < 0.2) val += 0.16;
        data[idx] = blueR[clamp(Math.floor(val * (blueR.length - 1)), 0, blueR.length - 1)];
      }
    }
  }

  function drawPlayTriangle(sc) {
    const ax = cx - 16 * sc;
    const ay1 = cy - 23 * sc;
    const ay2 = cy + 23 * sc;
    const tipX = cx + 23 * sc;
    const tipY = cy;
    const x0 = Math.floor(ax - 6), x1 = Math.ceil(tipX + 6);
    const y0 = Math.floor(ay1 - 6), y1 = Math.ceil(ay2 + 6);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = sdTri(x, y, ax, ay1, tipX, tipY, ax, ay2) - 2.6;
        if (d > 2.4) continue;
        const idx = y * size + x;
        if (d > 0) { data[idx] = P.outD; continue; }
        const v = (y - ay1) / Math.max(1, ay2 - ay1);
        const u = (x - ax) / Math.max(1, tipX - ax);
        if (d > -3.2 && v > 0.56) data[idx] = P.w0;
        else if (d > -4.6 && v > 0.5) data[idx] = P.w1;
        else if (v < 0.42 && u < 0.72) data[idx] = P.w3;
        else data[idx] = v < 0.65 ? P.w2 : P.w1;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 40) + 40) % 40;
    const turn = pulse(t, 2, 29, 31, 39);
    const angle = t <= 29 ? turn * Math.PI * 2 : 0;
    const beat = 1 + 0.16 * pulse(t, 27, 31, 33, 38);

    drawArcWithArrow(angle);
    drawPlayTriangle(beat);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return autoplay_hi;
},
function(){
const swipe_hi = (() => {
  // 横スワイプ　12fps・48コマ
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
    outD: hex("#171530"),
    b0: hex("#0e205e"), b1: hex("#1248ab"), b2: hex("#147ce8"),
    b3: hex("#32b4fc"), b4: hex("#7ce2ff"), b5: hex("#d2f8ff"),
    h0: hex("#52689c"), h1: hex("#85a0d1"), h2: hex("#bdd4f2"), h3: hex("#e4f2ff"), h4: hex("#ffffff"),
    cuff0: hex("#6c90c9"), cuff1: hex("#a8cef5"), cuff2: hex("#dcf0ff")
  };
  const blueR = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5, P.h4];
  const handR = [P.h0, P.h1, P.h2, P.h3, P.h4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function sdTri(px, py, ax, ay, bx, by, cx0, cy0) {
    const pts = [[ax, ay], [bx, by], [cx0, cy0]];
    let d = Infinity, inside = 1;
    for (let i = 0; i < 3; i++) {
      const p1 = pts[i], p2 = pts[(i + 1) % 3];
      const ex = p2[0] - p1[0], ey = p2[1] - p1[1];
      const vx = px - p1[0], vy = py - p1[1];
      const t = clamp((vx * ex + vy * ey) / (ex * ex + ey * ey), 0, 1);
      d = Math.min(d, Math.hypot(vx - ex * t, vy - ey * t));
      if (ex * vy - ey * vx < 0) inside = -1;
    }
    return inside > 0 ? -d : d;
  }

  // Precompute crisp left & right arrowheads + vertical shaft slice LUT for ultra-fast drawing
  const headW = 27, headH = 44; // full arrowhead sprite
  function makeHead(dir) {
    const buf = new Uint32Array(headW * headH);
    const cy = headH * 0.5;
    const tipX = dir < 0 ? 3 : headW - 4;
    const baseX = dir < 0 ? 24 : headW - 25;
    const p1 = [tipX, cy], p2 = [baseX, cy - 18], p3 = [baseX, cy + 18];
    const tB = dir < 0 ? p2 : p3, tC = dir < 0 ? p3 : p2;
    for (let y = 0; y < headH; y++) {
      for (let x = 0; x < headW; x++) {
        const d = sdTri(x, y, p1[0], p1[1], tB[0], tB[1], tC[0], tC[1]) - 1.5;
        if (d > 2.3) continue;
        if (d > 0) { buf[y * headW + x] = P.outD; continue; }
        const v = (y - (cy - 18)) / 36;
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
        let val = 0.72 - v * 0.44 + dither;
        if (y < cy - 2 && d > -3.2) val += 0.25;
        if (y > cy + 3 && d > -3.0) val -= 0.18;
        buf[y * headW + x] = blueR[clamp(Math.floor(val * (blueR.length - 1)), 0, blueR.length - 1)];
      }
    }
    return buf;
  }
  const headL = makeHead(-1);
  const headR = makeHead(1);

  const ayTop = 36 - 22;
  function stampHead(buf, ox) {
    for (let j = 0; j < headH; j++) {
      const ty = ayTop + j;
      for (let i = 0; i < headW; i++) {
        const col = buf[j * headW + i];
        if (col) data[ty * size + ox + i] = col;
      }
    }
  }

  function drawDoubleArrow(lx, rx) {
    const ay = 36;
    const sx0 = lx + 22, sx1 = rx - 22;
    // Fast horizontal glossy shaft bar drawn before arrowheads overlap cleanly
    for (let y = ay - 10; y <= ay + 10; y++) {
      const dy = Math.abs(y - ay);
      const isOut = dy >= 8;
      const v = (y - (ay - 8)) / 16;
      const rowOff = y * size;
      for (let x = sx0; x <= sx1; x++) {
        if (isOut) { data[rowOff + x] = P.outD; continue; }
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
        let val = 0.78 - v * 0.48 + dither;
        if (y <= ay - 4) val += 0.20;
        if (y >= ay + 5) val -= 0.16;
        data[rowOff + x] = blueR[clamp(Math.floor(val * (blueR.length - 1)), 0, blueR.length - 1)];
      }
    }
    stampHead(headL, lx);
    stampHead(headR, rx - headW + 1);
  }

  // Precompute crisp glossy white pointing hand sprite with subtle pale blue wrist cuff
  const hw = 94, hh = 104;
  const hOcc = new Uint8Array(hw * hh);
  const hBuf = new Float32Array(hw * hh);
  const hCrease = new Uint8Array(hw * hh);

  function cap(ax, ay, bx, by, r, weight = 1.0, rEnd = r) {
    const vx = bx - ax, vy = by - ay;
    const l2 = vx * vx + vy * vy || 1;
    const mr = Math.max(r, rEnd);
    const x0 = Math.max(2, Math.floor(Math.min(ax, bx) - mr - 2));
    const x1 = Math.min(hw - 3, Math.ceil(Math.max(ax, bx) + mr + 2));
    const y0 = Math.max(2, Math.floor(Math.min(ay, by) - mr - 2));
    const y1 = Math.min(hh - 3, Math.ceil(Math.max(ay, by) + mr + 2));
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const t = clamp(((i - ax) * vx + (j - ay) * vy) / l2, 0, 1);
        const rr = r + (rEnd - r) * t;
        const d = Math.hypot(i - (ax + vx * t), j - (ay + vy * t));
        if (d <= rr) {
          const idx = j * hw + i;
          hOcc[idx] = 1;
          const z = Math.sqrt(Math.max(0, 1 - (d / rr) * (d / rr))) * weight;
          if (z > hBuf[idx]) hBuf[idx] = z;
        }
      }
    }
  }
  function crease(ax, ay, bx, by, thick = 1.6) {
    const vx = bx - ax, vy = by - ay;
    const l2 = vx * vx + vy * vy || 1;
    const x0 = Math.max(2, Math.floor(Math.min(ax, bx) - 3));
    const x1 = Math.min(hw - 3, Math.ceil(Math.max(ax, bx) + 3));
    const y0 = Math.max(2, Math.floor(Math.min(ay, by) - 3));
    const y1 = Math.min(hh - 3, Math.ceil(Math.max(ay, by) + 3));
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const idx = j * hw + i;
        if (!hOcc[idx]) continue;
        const t = clamp(((i - ax) * vx + (j - ay) * vy) / l2, 0, 1);
        if (Math.hypot(i - (ax + vx * t), j - (ay + vy * t)) <= thick) hCrease[idx] = 1;
      }
    }
  }

  cap(38, 60, 38, 16, 10.5, 1.0, 9.6);
  cap(46, 62, 54, 72, 23, 0.96, 20);
  cap(30, 74, 21, 56, 9.8, 0.98, 8.6);
  cap(52, 46, 52, 62, 9.5, 1.04, 9.0);
  cap(65, 50, 65, 65, 9.0, 1.00, 8.6);
  cap(77, 56, 77, 70, 8.0, 0.94, 7.6);
  cap(38, 88, 68, 88, 8.5, 0.92);

  crease(46, 44, 46, 64, 1.5);
  crease(59, 46, 59, 67, 1.5);
  crease(71, 52, 71, 70, 1.5);
  crease(44, 65, 79, 68, 1.4);
  crease(30, 81, 76, 81, 1.6);

  const handSpr = new Uint32Array(hw * hh);
  for (let j = 1; j < hh - 1; j++) {
    for (let i = 1; i < hw - 1; i++) {
      const idx = j * hw + i;
      if (hOcc[idx]) {
        const hx = (hBuf[idx + 1] - hBuf[idx - 1]) * 4.2;
        const hy = (hBuf[idx + hw] - hBuf[idx - hw]) * 4.2;
        const nl = Math.hypot(-hx, -hy, 1.0) || 1;
        const nx = -hx / nl, ny = -hy / nl, nz = 1.0 / nl;
        const diff = clamp(nx * -0.44 + ny * -0.58 + nz * 0.68, 0, 1);
        const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.05;
        if (j > 82) {
          handSpr[idx] = diff > 0.62 ? P.cuff2 : diff > 0.34 ? P.cuff1 : P.cuff0;
          continue;
        }
        let val = 0.28 + diff * 0.72 + dither;
        if (hCrease[idx]) val = Math.min(val, 0.16);
        handSpr[idx] = handR[clamp(Math.floor(val * (handR.length - 1)), 0, handR.length - 1)];
        continue;
      }
      if (hOcc[idx - 1] || hOcc[idx + 1] || hOcc[idx - hw] || hOcc[idx + hw]) {
        handSpr[idx] = P.outD;
      }
    }
  }

  function stampHand(ox, oy) {
    for (let j = 0; j < hh; j++) {
      const ty = oy + j;
      if (ty < 1 || ty >= size - 1) continue;
      const rowOff = ty * size;
      for (let i = 0; i < hw; i++) {
        const col = handSpr[j * hw + i];
        if (col) data[rowOff + ox + i] = col;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 48) + 48) % 48;
    const dir = pulse(t, 2, 16, 21, 39);

    drawDoubleArrow(22, 128 + Math.round(22 * dir));
    stampHand(22 + Math.round(30 * dir), 49);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return swipe_hi;
},
function(){
const pinch_hi = (() => {
  // ピンチ操作　12fps・44コマ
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
    outD: hex("#121126"), outM: hex("#1d2045"),
    // Bold royal-to-cyan blue ramp matching swipe_hi for strong contrast
    b0: hex("#0c205e"), b1: hex("#0f3f9e"), b2: hex("#1268db"),
    b3: hex("#1b98f7"), b4: hex("#5cd4ff"), b5: hex("#ccf6ff"),
    // Clean crisp white glove hand ramp matching swipe_hi
    h0: hex("#4d6296"), h1: hex("#7e98cc"), h2: hex("#b8d0f0"), h3: hex("#e2f0ff"), h4: hex("#ffffff")
  };
  const blueR = [P.b0, P.b1, P.b2, P.b3, P.b4, P.b5, P.h4];
  const handR = [P.h0, P.h1, P.h2, P.h3, P.h4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function sdTri(px, py, ax, ay, bx, by, cx0, cy0) {
    const e1x = bx - ax, e1y = by - ay, v1x = px - ax, v1y = py - ay;
    const t1 = clamp((v1x * e1x + v1y * e1y) / (e1x * e1x + e1y * e1y), 0, 1);
    let d = Math.hypot(v1x - e1x * t1, v1y - e1y * t1);
    let inside = (e1x * v1y - e1y * v1x >= 0) ? 1 : -1;

    const e2x = cx0 - bx, e2y = cy0 - by, v2x = px - bx, v2y = py - by;
    const t2 = clamp((v2x * e2x + v2y * e2y) / (e2x * e2x + e2y * e2y), 0, 1);
    d = Math.min(d, Math.hypot(v2x - e2x * t2, v2y - e2y * t2));
    if (e2x * v2y - e2y * v2x < 0) inside = -1;

    const e3x = ax - cx0, e3y = ay - cy0, v3x = px - cx0, v3y = py - cy0;
    const t3 = clamp((v3x * e3x + v3y * e3y) / (e3x * e3x + e3y * e3y), 0, 1);
    d = Math.min(d, Math.hypot(v3x - e3x * t3, v3y - e3y * t3));
    if (e3x * v3y - e3y * v3x < 0) inside = -1;

    return inside > 0 ? -d : d;
  }

  const handCache = [];
  const tipCache = [];
  for (let lv = 0; lv <= 8; lv++) {
    const p = lv / 8;
    const occ = new Uint8Array(size * size);
    const hBuf = new Float32Array(size * size);
    const crease = new Uint8Array(size * size);

    function cap(ax, ay, bx, by, r, weight = 1.0, rEnd = r) {
      const vx = bx - ax, vy = by - ay;
      const l2 = vx * vx + vy * vy || 1;
      const mr = Math.max(r, rEnd);
      const x0 = Math.max(4, Math.floor(Math.min(ax, bx) - mr - 2));
      const x1 = Math.min(size - 5, Math.ceil(Math.max(ax, bx) + mr + 2));
      const y0 = Math.max(4, Math.floor(Math.min(ay, by) - mr - 2));
      const y1 = Math.min(size - 5, Math.ceil(Math.max(ay, by) + mr + 2));
      for (let j = y0; j <= y1; j++) {
        for (let i = x0; i <= x1; i++) {
          const t = clamp(((i - ax) * vx + (j - ay) * vy) / l2, 0, 1);
          const rr = r + (rEnd - r) * t;
          const d = Math.hypot(i - (ax + vx * t), j - (ay + vy * t));
          if (d <= rr) {
            const idx = j * size + i;
            occ[idx] = 1;
            const z = Math.sqrt(Math.max(0, 1 - (d / rr) * (d / rr))) * weight;
            if (z > hBuf[idx]) hBuf[idx] = z;
          }
        }
      }
    }
    function cr(ax, ay, bx, by, thick = 1.7) {
      const vx = bx - ax, vy = by - ay;
      const l2 = vx * vx + vy * vy || 1;
      const x0 = Math.max(4, Math.floor(Math.min(ax, bx) - 3));
      const x1 = Math.min(size - 5, Math.ceil(Math.max(ax, bx) + 3));
      const y0 = Math.max(4, Math.floor(Math.min(ay, by) - 3));
      const y1 = Math.min(size - 5, Math.ceil(Math.max(ay, by) + 3));
      for (let j = y0; j <= y1; j++) {
        for (let i = x0; i <= x1; i++) {
          const idx = j * size + i;
          if (!occ[idx]) continue;
          const t = clamp(((i - ax) * vx + (j - ay) * vy) / l2, 0, 1);
          if (Math.hypot(i - (ax + vx * t), j - (ay + vy * t)) <= thick) crease[idx] = 1;
        }
      }
    }

    // Fuller, plumper rounded palm & folded fingers matching swipe_hi / peacehand_hi volume
    cap(88, 92, 105, 116, 27, 1.0, 23);
    cap(81, 97, 96, 111, 26, 0.98, 22);
    cap(106, 77, 115, 96, 10.6, 1.02, 9.8);
    cap(116, 89, 123, 106, 9.6, 0.96, 9.0);
    cap(121, 102, 126, 116, 8.2, 0.90, 7.6);

    // Shorter, meatier index finger rising cleanly & pinching down-left
    const idxAng = -Math.PI * 0.44 - 0.34 * p;
    const ix0 = 86, iy0 = 84;
    const ix1 = ix0 + Math.cos(idxAng) * 35;
    const iy1 = iy0 + Math.sin(idxAng) * 35;
    cap(ix0, iy0, ix1, iy1, 14.0, 1.05, 12.2);

    // Shorter, meatier thumb opening left-down & pinching up toward index
    const thmAng = Math.PI * 0.90 + 0.39 * p;
    const tx0 = 76, ty0 = 104;
    const tx1 = tx0 + Math.cos(thmAng) * 30;
    const ty1 = ty0 + Math.sin(thmAng) * 30;
    cap(tx0, ty0, tx1, ty1, 14.4, 1.05, 12.4);

    // Crisp anatomical seams between folded fingers
    cr(102, 77, 107, 99, 1.6);
    cr(112, 90, 117, 108, 1.5);

    const buf = new Uint32Array(size * size);
    for (let j = 3; j < size - 3; j++) {
      for (let i = 3; i < size - 3; i++) {
        const idx = j * size + i;
        if (occ[idx]) {
          const hx = (hBuf[idx + 1] - hBuf[idx - 1]) * 4.2;
          const hy = (hBuf[idx + size] - hBuf[idx - size]) * 4.2;
          const nl = Math.hypot(-hx, -hy, 1.0) || 1;
          const nx = -hx / nl, ny = -hy / nl, nz = 1.0 / nl;
          const diff = clamp(nx * -0.44 + ny * -0.58 + nz * 0.68, 0, 1);
          const dither = (bayer[j & 3][i & 3] / 16 - 0.5) * 0.05;
          let val = 0.28 + diff * 0.72 + dither;
          if (crease[idx]) val = Math.min(val, 0.14);
          buf[idx] = handR[clamp(Math.floor(val * (handR.length - 1)), 0, handR.length - 1)];
          continue;
        }
        // Bold ~2px selective dark-navy outline matching swipe_hi & peacehand_hi!
        const near1 = occ[idx - 1] || occ[idx + 1] || occ[idx - size] || occ[idx + size];
        const nearDiag = occ[idx - size - 1] || occ[idx - size + 1] || occ[idx + size - 1] || occ[idx + size + 1];
        const near2 = occ[idx - 2] || occ[idx + 2] || occ[idx - size * 2] || occ[idx + size * 2];
        if (near1 || nearDiag || near2) {
          buf[idx] = (j > 96 || near1) ? P.outD : P.outM;
        }
      }
    }
    handCache.push(buf);
    tipCache.push([ix1, iy1, tx1, ty1]);
  }

    // Larger, bolder royal-blue diagonal outward arrows with crisp dark-navy border
  function drawDiagArrow(tipX, tipY, ang) {
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const nx = -uy, ny = ux;
    const bx = tipX - ux * 20, by = tipY - uy * 20;
    const sEndX = tipX - ux * 25, sEndY = tipY - uy * 25;
    const p1 = [tipX, tipY];
    const p2 = [bx + nx * 14, by + ny * 14];
    const p3 = [bx - nx * 14, by - ny * 14];
    const cross = (p2[0] - p1[0]) * (p3[1] - p1[1]) - (p2[1] - p1[1]) * (p3[0] - p1[0]);
    const tB = cross > 0 ? p2 : p3, tC = cross > 0 ? p3 : p2;

    const x0 = Math.max(6, Math.floor(Math.min(tipX, sEndX, p2[0], p3[0]) - 4));
    const x1 = Math.min(size - 7, Math.ceil(Math.max(tipX, sEndX, p2[0], p3[0]) + 4));
    const y0 = Math.max(6, Math.floor(Math.min(tipY, sEndY, p2[1], p3[1]) - 4));
    const y1 = Math.min(size - 7, Math.ceil(Math.max(tipY, sEndY, p2[1], p3[1]) + 4));

    const vx = bx - sEndX, vy = by - sEndY;
    const l2 = vx * vx + vy * vy || 1;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const h = clamp(((x - sEndX) * vx + (y - sEndY) * vy) / l2, 0, 1);
        const dShaft = Math.hypot(x - (sEndX + vx * h), y - (sEndY + vy * h)) - 5.4;
        const dHead = sdTri(x, y, p1[0], p1[1], tB[0], tB[1], tC[0], tC[1]) - 1.3;
        const d = Math.min(dShaft, dHead);
        if (d > 2.6) continue;
        const idx = y * size + x;
        if (d > 0) { data[idx] = P.outD; continue; }
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
        const sideN = (x - bx) * nx + (y - by) * ny;
        const isLitSide = (uy < 0 ? sideN < 0 : sideN > 0);
        let val = (isLitSide ? 0.68 : 0.44) + (y < (tipY + sEndY) * 0.5 ? 0.14 : -0.06) + dither;
        if (d > -2.8 && y < (tipY + sEndY) * 0.55) val += 0.22;
        if (d > -2.6 && y > (tipY + sEndY) * 0.55) val -= 0.16;
        data[idx] = blueR[clamp(Math.floor(val * (blueR.length - 1)), 0, blueR.length - 1)];
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    const t = ((frame % 44) + 44) % 44;
    const pinch = pulse(t, 3, 14, 19, 34);
    const lv = Math.round(pinch * 8);
    const p = lv / 8;
    data.set(handCache[lv]);

    const [ix, iy, tx, ty] = tipCache[lv];
    // Generous breathing gap between plump fingertips & enlarged blue outward arrows (0 edge touch!)
    drawDiagArrow(ix + 42 - p * 3, iy - 33 + p * 6, -0.68);
    drawDiagArrow(tx - 35 + p * 4, ty + 28 - p * 6, Math.PI - 0.68);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pinch_hi;
},
function(){
const guidesnap_hi = (() => {
  // ガイドに吸着　12fps・42コマ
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
    outD: hex("#171530"),
    c0: hex("#102c70"), c1: hex("#115ec4"), c2: hex("#18a0f5"),
    c3: hex("#52d8ff"), c4: hex("#bbf7ff"), w: hex("#ffffff"),
    o0: hex("#5e2418"), o1: hex("#9e431a"), o2: hex("#de7620"),
    o3: hex("#ffa92e"), o4: hex("#ffd859"), o5: hex("#fff4ad"),
    r0: hex("#6e102c"), r1: hex("#c41936"), r2: hex("#fa3447"), r3: hex("#ffa0a8"),
    yS: hex("#fff18b")
  };
  const cyanR = [P.c0, P.c1, P.c2, P.c3, P.c4, P.w];
  const orangeR = [P.o0, P.o1, P.o2, P.o3, P.o4, P.o5, P.w];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function makeBox(w, h, r, ramp) {
    const buf = new Uint32Array(w * h);
    const hw = w * 0.5, hh = h * 0.5;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const qx = Math.max(Math.abs(x - hw + 0.5) - (hw - r - 2.4), 0);
        const qy = Math.max(Math.abs(y - hh + 0.5) - (hh - r - 2.4), 0);
        const d = Math.hypot(qx, qy) + Math.min(Math.max(Math.abs(x - hw + 0.5) - (hw - r - 2.4), Math.abs(y - hh + 0.5) - (hh - r - 2.4)), 0) - r;
        if (d > 2.3) continue;
        if (d > 0) { buf[y * w + x] = P.outD; continue; }
        const u = x / Math.max(1, w - 1);
        const v = y / Math.max(1, h - 1);
        const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
        let val = 0.72 - v * 0.44 - u * 0.14 + dither;
        if (d > -3.5 && v < 0.35) val += 0.25;
        if (d > -3.5 && v > 0.72) val -= 0.22;
        if (y >= 8 && y <= 14 && x >= 9 && x <= Math.min(34, w - 12)) val = 0.96;
        buf[y * w + x] = ramp[clamp(Math.floor(val * (ramp.length - 1)), 0, ramp.length - 1)];
      }
    }
    return { w, h, buf };
  }

  const square = makeBox(60, 56, 8, cyanR);
  const bar = makeBox(98, 48, 8, orangeR);

  function stamp(spr, ox, oy) {
    for (let j = 0; j < spr.h; j++) {
      const ty = oy + j;
      if (ty < 0 || ty >= size) continue;
      for (let i = 0; i < spr.w; i++) {
        const col = spr.buf[j * spr.w + i];
        if (!col) continue;
        const tx = ox + i;
        if (tx >= 0 && tx < size) data[ty * size + tx] = col;
      }
    }
  }

  function drawDash(cx, yStart, dashH) {
    for (let y = yStart; y < yStart + dashH; y++) {
      if (y < 2 || y >= size - 2) continue;
      const tip = y === yStart || y === yStart + dashH - 1;
      for (let dx = -3; dx <= 3; dx++) {
        if (tip && Math.abs(dx) === 3) continue;
        const col = (Math.abs(dx) >= 2 || tip) ? P.r0 : (dx === 0 && y > yStart + 1 && y < yStart + dashH - 2) ? P.r3 : P.r2;
        data[y * size + cx + dx] = col;
      }
    }
  }

  function drawSpark(cx, cy, rad) {
    for (let i = -rad; i <= rad; i++) {
      const col = Math.abs(i) <= Math.ceil(rad * 0.45) ? P.w : P.yS;
      if (cx + i >= 2 && cx + i < size - 2) data[cy * size + cx + i] = col;
      if (cy + i >= 2 && cy + i < size - 2) data[(cy + i) * size + cx] = col;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % 42) + 42) % 42;
    const snap = pulse(t, 1, 14, 24, 39);

    const barX = 48;
    const sqX = 18 + Math.round(30 * snap);

    stamp(bar, barX, 90);
    stamp(square, sqX, 24);

    if (sqX === barX) {
      for (let y = 14; y <= 138; y += 20) drawDash(barX, y, 13);
      if (t >= 14 && t < 22) drawSpark(barX, 85, 8);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return guidesnap_hi;
},
function(){
const sidebar_hi = (() => {
  // サイドバー　12fps・44コマ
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
    outD: hex("#171530"),
    f0: hex("#1c2042"), f1: hex("#2d3561"), f2: hex("#45548c"), f3: hex("#7288bf"),
    h0: hex("#0e2566"), h1: hex("#124eb0"), h2: hex("#1684ed"), h3: hex("#46c8ff"), h4: hex("#bbf4ff"),
    w0: hex("#c2d7f2"), w1: hex("#e4f0fc"), w2: hex("#ffffff"),
    s0: hex("#0f368c"), s1: hex("#136de0"), s2: hex("#2cb2fc"), s3: hex("#7ee3ff"), s4: hex("#d2f8ff")
  };
  const topR = [P.h0, P.h1, P.h2, P.h3, P.h4, P.w2];
  const sideR = [P.s0, P.s1, P.s2, P.s3, P.s4];
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function rrectSDF(px, py, hx, hy, r) {
    const qx = Math.max(Math.abs(px) - (hx - r), 0);
    const qy = Math.max(Math.abs(py) - (hy - r), 0);
    return Math.hypot(qx, qy) + Math.min(Math.max(Math.abs(px) - (hx - r), Math.abs(py) - (hy - r)), 0) - r;
  }

  // Sleek dark navy window frame
  const wx = 14, wy = 24, ww = 136, wh = 116;
  const cx = wx + ww * 0.5, cy = wy + wh * 0.5;
  const pad = 7;
  const inX0 = wx + pad, inX1 = wx + ww - pad;
  const titleY0 = wy + pad, titleY1 = titleY0 + 22;
  const bodyY0 = titleY1 + 4, bodyY1 = wy + wh - pad;

  const baseBuf = new Uint32Array(size * size);
  const inBodyMask = new Uint8Array(size * size);

  for (let y = wy - 4; y < wy + wh + 4; y++) {
    for (let x = wx - 4; x < wx + ww + 4; x++) {
      const d = rrectSDF(x - cx + 0.5, y - cy + 0.5, ww * 0.5, wh * 0.5, 11);
      if (d > 2.3) continue;
      const idx = y * size + x;
      if (d > 0) { baseBuf[idx] = P.outD; continue; }

      const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
      const inInnerX = x >= inX0 && x < inX1;
      const inTitle = inInnerX && y >= titleY0 && y < titleY1;
      const inBody = inInnerX && y >= bodyY0 && y < bodyY1;

      if (inTitle) {
        const v = (y - titleY0) / (titleY1 - titleY0);
        const u = (x - inX0) / (inX1 - inX0);
        let val = 0.72 - v * 0.45 - u * 0.14 + dither;
        if (y < titleY0 + 3) val += 0.24;
        let col = topR[clamp(Math.floor(val * (topR.length - 1)), 0, topR.length - 1)];
        // Three glossy round window dots at top-left (no text!)
        for (let k = 0; k < 3; k++) {
          const dx = x - (inX0 + 13 + k * 14);
          const dy = y - (titleY0 + 11);
          const dd = Math.hypot(dx, dy);
          if (dd <= 4.3) col = dd > 3.2 ? P.h1 : dy < 0 ? P.w2 : P.h4;
        }
        baseBuf[idx] = col;
      } else if (inBody) {
        // Clip cleanly at bottom rounded inner corners
        const di = rrectSDF(x - cx + 0.5, y - (bodyY0 + bodyY1) * 0.5 + 0.5, (inX1 - inX0) * 0.5, (bodyY1 - bodyY0) * 0.5, 5);
        if (di > 0) { baseBuf[idx] = P.f0; continue; }
        inBodyMask[idx] = 1;
        // Bright clean white content pane with subtle top drop shadow
        baseBuf[idx] = y < bodyY0 + 3 ? P.w0 : y < bodyY0 + 6 ? P.w1 : y > bodyY1 - 4 ? P.w1 : P.w2;
      } else {
        // Deep navy rounded bezel frame with top-left specular bevel
        if (y < wy + 3) baseBuf[idx] = P.f3;
        else if (x < wx + 3) baseBuf[idx] = P.f2;
        else if (y > wy + wh - 4) baseBuf[idx] = P.f0;
        else if (x > wx + ww - 4) baseBuf[idx] = P.f0;
        else baseBuf[idx] = (y < titleY1 + 4) ? P.f1 : P.f0;
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    data.set(baseBuf);
    const t = ((frame % 44) + 44) % 44;
    const fold = pulse(t, 1, 15, 22, 39);
    const scale = 1 - 0.78 * fold;

    const panelW = Math.round(44 * scale);
    const divX = inX0 + panelW;

    // Render collapsible glossy blue left sidebar panel inside window mask
    for (let y = bodyY0; y < bodyY1; y++) {
      for (let x = inX0; x <= Math.min(inX1 - 1, divX + 5); x++) {
        const idx = y * size + x;
        if (!inBodyMask[idx]) continue;
        if (x < divX) {
          const u = (x - inX0) / Math.max(1, panelW);
          const v = (y - bodyY0) / Math.max(1, bodyY1 - bodyY0);
          const dither = (bayer[y & 3][x & 3] / 16 - 0.5) * 0.06;
          let val = 0.78 - u * 0.36 - v * 0.24 + dither;
          if (x < inX0 + 3) val += 0.22;
          if (x >= divX - 2) val = 0.08;
          data[idx] = sideR[clamp(Math.floor(val * (sideR.length - 1)), 0, sideR.length - 1)];
        } else if (x < divX + 2) {
          data[idx] = P.f0;
        } else if (x < divX + 5) {
          data[idx] = P.w0;
        }
      }
    }

    // Three clean white horizontal bar items inside sidebar; disappear neatly when folded narrow!
    if (scale > 0.50 && panelW >= 22) {
      const lx0 = inX0 + 7;
      const lx1 = divX - 8;
      const barW = lx1 - lx0;
      if (barW >= 8) {
        const r = 3.5;
        for (const barCY of [bodyY0 + 18, bodyY0 + 38, bodyY0 + 58]) {
          for (let y = Math.floor(barCY - r - 1); y <= Math.ceil(barCY + r + 2); y++) {
            for (let x = lx0; x <= lx1; x++) {
              const cx0 = x < lx0 + r ? lx0 + r : x > lx1 - r ? lx1 - r : x;
              const d = Math.hypot(x - cx0, y - barCY);
              if (d <= r) data[y * size + x] = y > barCY + 1.4 ? P.h4 : P.w2;
              else if (d <= r + 1.4 && y > barCY + 1) data[y * size + x] = P.s0;
            }
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sidebar_hi;
}
]);
