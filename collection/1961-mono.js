window.pixelBatch("1961-mono",[
function(){
const lynx_mono = (() => {
  // オオヤマネコ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bD(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function sdSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
    const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
    return ex * ex + ey * ey;
  }
  function sdEllipse(px, py, cx, cy, rx, ry) {
    const nx = (px - cx) / rx, ny = (py - cy) / ry;
    const d = Math.sqrt(nx * nx + ny * ny);
    return (d - 1) * Math.min(rx, ry);
  }
  function sdCapsule(px, py, ax, ay, bx, by, r) {
    return Math.sqrt(sdSegSq(px, py, ax, ay, bx, by)) - r;
  }
  function pointInPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polySdf(px, py, pts) {
    let best = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const d2 = sdSegSq(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (d2 < best) best = d2;
    }
    const d = Math.sqrt(best);
    return pointInPoly(px, py, pts) ? -d : d;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Distinct rich rounded lynx spots
  const spots = [
    [45, 92, 4.8, 3.6], [58, 86, 4.5, 3.2], [68, 97, 5.0, 3.6],
    [51, 106, 4.4, 3.2], [63, 111, 4.0, 3.0], [39, 101, 3.8, 3.0],
    [77, 100, 4.0, 3.2], [47, 117, 3.6, 2.8], [73, 86, 3.6, 2.8],
    [89, 110, 3.4, 2.8], [97, 117, 3.0, 2.6]
  ];
  function isSpot(x, y) {
    for (let i = 0; i < spots.length; i++) {
      const [sx, sy, rx, ry] = spots[i];
      const nx = (x - sx) / rx, ny = (y - sy) / ry;
      if (nx * nx + ny * ny <= 1.0) return true;
    }
    return false;
  }

  const base = new Uint8Array(S * S);
  function setBase(x, y, v) {
    if (x >= 0 && x < S && y >= 0 && y < S) base[y * S + x] = v;
  }

  // 1) Iconic stubby black-tipped bobtail tucked on left rump!
  for (let y = 78; y <= 108; y++) {
    for (let x = 14; x <= 44; x++) {
      const dTail = sdCapsule(x, y, 25, 95, 36, 90, 9.2);
      if (dTail <= 0) {
        if (dTail > -2.8) setBase(x, y, 2);
        else {
          const tip = (35 - x) / 11;
          let d = 11.4 + tip * 6.0; // boldly dark iconic black bobtail!
          if (x > 31 && y < 88) d = 7.4;
          setBase(x, y, bD(x, y, d));
        }
      }
    }
  }

  // 2) Far legs (recessed dark brown shade behind belly)
  for (let y = 101; y <= 141; y++) {
    for (let x = 50; x <= 119; x++) {
      const dFH = sdCapsule(x, y, 60, 110, 59, 131, 9.0);
      const dFF = sdCapsule(x, y, 108, 110, 110, 131, 8.6);
      const d = dFH < dFF ? dFH : dFF;
      if (d <= 0) setBase(x, y, d > -2.6 ? 2 : bD(x, y, y > 126 ? 5.8 : 10.6));
    }
  }

  // 3) Chunky adorable warm-toned spotted torso
  for (let y = 70; y <= 143; y++) {
    for (let x = 24; x <= 118; x++) {
      const dTorso = sdEllipse(x, y, 67, 100, 36, 22.5);
      const dHaunch = sdEllipse(x, y, 47, 105, 18, 17);
      const dChest = sdEllipse(x, y, 91, 98, 20, 20.5);
      const dBody = Math.min(dTorso, dHaunch, dChest);
      if (dBody <= 0) {
        if (dBody > -2.8) setBase(x, y, 2);
        else {
          const v = (y - 78) / 46;
          // Richer warm mid-tone coat so bright white cheek ruffs, chest & paws POP!
          let d = 4.6 + v * 3.8;
          if (v < 0.22 && x > 44 && x < 92) d = 1.4; // sunlit back edge
          if (x > 80 && y > 88) d = 0.2 + (y - 104) * 0.14; // snowy chest bib
          if (y > 112 && x > 56 && x < 90) d = 0.8; // pale belly
          if (isSpot(x, y)) d = 12.6;
          setBase(x, y, bD(x, y, d));
        }
      }
    }
  }

  // Near hind & front sturdy legs with fluffy snowy paws!
  for (let y = 98; y <= 144; y++) {
    for (let x = 32; x <= 108; x++) {
      const dHL = sdCapsule(x, y, 48, 108, 48, 130, 9.8);
      const dHP = sdEllipse(x, y, 52, 133, 11.2, 7.2);
      const dFL = sdCapsule(x, y, 91, 106, 92, 131, 9.6);
      const dFP = sdEllipse(x, y, 95, 133, 11.0, 7.2);
      const dH = Math.min(dHL, dHP);
      const dF = Math.min(dFL, dFP);
      const d = Math.min(dH, dF);
      if (d <= 0) {
        const isHind = dH < dF;
        const innerJoin = isHind ? (y < 109 && x > 41 && x < 55) : (y < 107 && x > 84 && x < 98);
        if (d > -2.7 && !innerJoin) setBase(x, y, 2);
        else {
          let shade = 4.2 + (y - 106) * 0.08;
          if (y > 125) shade = 0.2;
          if ((isHind && x < 43) || (!isHind && x < 86)) shade += 2.2;
          if (isSpot(x, y)) shade = 12.4;
          if (y > 133 && y < 139 && (x === 50 || x === 55 || x === 94 || x === 99)) shade = 16.0;
          setBase(x, y, bD(x, y, shade));
        }
      }
    }
  }

  // Plump big adorable chibi lynx head nestled snugly into shoulders!
  const headLayer = new Uint8Array(S * S);
  const cheekRuffPts = [
    [62, 74], [72, 56], [94, 44], [118, 45], [134, 60],
    [140, 72], [132, 78], [137, 85], [123, 93], [114, 100],
    [98, 103], [79, 98], [71, 91], [58, 84], [67, 78]
  ];
  for (let y = 44; y <= 104; y++) {
    for (let x = 57; x <= 141; x++) {
      const dHead = sdEllipse(x, y, 100, 74, 30, 26);
      const dRuff = dHead > 4 ? 10 : polySdf(x, y, cheekRuffPts);
      const d = dHead < dRuff ? dHead : dRuff;
      if (d <= 0) {
        const idx = y * S + x;
        if (d > -2.8) headLayer[idx] = 2;
        else {
          let shade = 4.2 + (74 - y) * 0.06;
          if (x < 88 && y > 68) shade = 0.0; // crisp white flaring left cheek ruff!
          if (x > 117 && y > 68) shade = 0.2; // crisp white flaring right cheek ruff!
          if (sdEllipse(x, y, 108, 87, 16, 11) < 0) shade = 0.0; // snowy muzzle/chin
          if (y > 47 && y < 65 && x > 90 && x < 115) {
            if (Math.abs(x - 102) < 1.8 || Math.abs(x - 95) < 1.6 || Math.abs(x - 109) < 1.6) {
              if (y > 51 && y < 63) shade = 12.0; // crisp lynx forehead M-stripes!
            } else shade = 1.6;
          }
          if (y > 78 && y < 88 && x > 65 && x < 76) shade = 7.4; // sideburn notch shading
          if (x > 87 && x < 94 && y > 84 && y < 88) shade = 6.2; // cute blush stipple
          if (x > 120 && x < 126 && y > 84 && y < 88) shade = 6.2;
          if (Math.abs(x - 80) < 1.2 && y > 79 && y < 92) shade = 11.6;
          if (sdEllipse(x, y, 111, 83, 3.8, 2.5) <= 0) { headLayer[idx] = 2; continue; }
          if ((sdSegSq(x, y, 111, 85, 107, 89) < 1.3 || sdSegSq(x, y, 111, 85, 115, 89) < 1.3) && y > 84) {
            headLayer[idx] = 2; continue;
          }
          headLayer[idx] = bD(x, y, shade);
        }
      }
    }
  }

  // Pre-bake wide plump triangular lynx ears with LUSH iconic black brush tufts!
  function makeEar(isFar) {
    const EW = 46, EH = 56;
    const ox = 23, oy = 46; // pivot near ear base
    const buf = new Uint8Array(EW * EH);
    const poly = isFar ? [[-11, 0], [8, -28], [13, 3]] : [[-12, 3], [-8, -29], [11, -2]];
    const t0x = isFar ? 8 : -8, t0y = isFar ? -26 : -27;
    const t1x = isFar ? 13 : -14, t1y = isFar ? -42 : -43;
    for (let py = 0; py < EH; py++) {
      const ly = py - oy;
      for (let px = 0; px < EW; px++) {
        const lx = px - ox;
        if (ly < -25) {
          const dt2 = sdSegSq(lx, ly, t0x, t0y, t1x, t1y);
          const dtP = clamp(((lx - t0x) * (t1x - t0x) + (ly - t0y) * (t1y - t0y)) / ((t1x - t0x) * (t1x - t0x) + (t1y - t0y) * (t1y - t0y)), 0, 1);
          const tuftR = 5.4 * (1 - dtP * 0.78) + 0.9;
          if (dt2 <= tuftR * tuftR) { buf[py * EW + px] = 2; continue; }
        }
        if (ly < -30 || ly > 4) continue;
        const d = polySdf(lx, ly, poly);
        if (d <= 0) {
          if (d > -2.7) buf[py * EW + px] = 2;
          else {
            const hRatio = clamp((-ly) / 29, 0, 1);
            let shade = hRatio > 0.62 ? 15.0 : (isFar ? 7.2 : 4.2);
            if (!isFar && hRatio < 0.56 && Math.abs(lx + hRatio * 7) < (1 - hRatio) * 9.5) shade = 0.0;
            else if (isFar && hRatio < 0.52 && Math.abs(lx - hRatio * 6) < (1 - hRatio) * 7.0) shade = 2.0;
            buf[py * EW + px] = bD(px, py, shade);
          }
        }
      }
    }
    return { buf, EW, EH, ox, oy };
  }
  const farEar = makeEar(true);
  const nearEar = makeEar(false);

  function blitEar(ear, pivX, pivY, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const { buf, EW, EH, ox, oy } = ear;
    const x0 = Math.max(4, pivX - 28), x1 = Math.min(S - 5, pivX + 28);
    const y0 = Math.max(4, pivY - 50), y1 = Math.min(S - 5, pivY + 12);
    for (let y = y0; y <= y1; y++) {
      const dy = y - pivY;
      const rowOff = y * S;
      let lx = c * (x0 - pivX) + s * dy + ox;
      let ly = -s * (x0 - pivX) + c * dy + oy;
      for (let x = x0; x <= x1; x++) {
        const sx = (lx + 0.5) | 0;
        const sy = (ly + 0.5) | 0;
        if (sx >= 0 && sx < EW && sy >= 0 && sy < EH) {
          const v = buf[sy * EW + sx];
          if (v) data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
        lx += c;
        ly -= s;
      }
    }
  }

  function drawEyes(blink) {
    const eyes = [[96, 75, 6.4, 7.2], [122, 74, 5.0, 6.6]];
    for (const [ex, ey, rx, ry] of eyes) {
      if (blink) {
        for (let x = Math.round(ex - rx); x <= Math.round(ex + rx); x++) {
          const nx = (x - ex) / rx;
          const cy = Math.round(ey + 1.5 - (1 - nx * nx) * 2.0);
          data[(cy - 1) * S + x] = BLACK;
          data[cy * S + x] = BLACK;
          data[(cy + 1) * S + x] = BLACK;
        }
      } else {
        for (let y = Math.floor(ey - ry); y <= Math.ceil(ey + ry); y++) {
          for (let x = Math.floor(ex - rx); x <= Math.ceil(ex + rx); x++) {
            const nx = (x - ex) / rx, ny = (y - ey) / ry;
            if (nx * nx + ny * ny <= 1.0) {
              const hi1 = (x - (ex - rx * 0.30)) * (x - (ex - rx * 0.30)) + (y - (ey - ry * 0.30)) * (y - (ey - ry * 0.30));
              const hi2 = (x - (ex + rx * 0.28)) * (x - (ex + rx * 0.28)) + (y - (ey + ry * 0.34)) * (y - (ey + ry * 0.34));
              data[y * S + x] = (hi1 <= 2.4 * 2.4 || (hi2 <= 1.2 * 1.2 && rx > 5)) ? WHITE : BLACK;
            }
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const twitch = pulse(t, 3, 8, 9, 13) - 0.62 * pulse(t, 12, 15, 16, 22);
    const blink = (t >= 15 && t <= 17);

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    blitEar(farEar, 118, 55, 0.16 * twitch);

    for (let y = 40; y <= 108; y++) {
      const rowOff = y * S;
      for (let x = 54; x <= 144; x++) {
        const v = headLayer[rowOff + x];
        if (v) data[rowOff + x] = v === 2 ? BLACK : WHITE;
      }
    }

    blitEar(nearEar, 82, 54, -0.24 * twitch);
    drawEyes(blink);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lynx_mono;
},
function(){
const waterbuffalo_mono = (() => {
  // スイギュウ　12fps・54コマ
  const canvas = document.createElement("canvas");
  const S = 156;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bD(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function sdSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
    const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
    return ex * ex + ey * ey;
  }
  function sdEllipse(px, py, cx, cy, rx, ry) {
    const nx = (px - cx) / rx, ny = (py - cy) / ry;
    const d = Math.sqrt(nx * nx + ny * ny);
    return (d - 1) * Math.min(rx, ry);
  }
  function sdCapsule(px, py, ax, ay, bx, by, r) {
    return Math.sqrt(sdSegSq(px, py, ax, ay, bx, by)) - r;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Pre-bake sturdy low-slung muscular water buffalo body + thick stubby legs!
  const base = new Uint8Array(S * S);
  function setBase(x, y, v) {
    if (x >= 0 && x < S && y >= 0 && y < S) base[y * S + x] = v;
  }

  // Far recessed legs
  for (let y = 98; y <= 136; y++) {
    for (let x = 44; x <= 116; x++) {
      const dFH = sdCapsule(x, y, 56, 106, 56, 125, 10.0);
      const dFF = sdCapsule(x, y, 100, 106, 101, 125, 9.6);
      const d = Math.min(dFH, dFF);
      if (d <= 0) setBase(x, y, d > -2.7 ? 2 : bD(x, y, y > 121 ? 6.0 : 11.4));
    }
  }

  // Low-slung chunky rounded barrel body + heavy shoulder hump
  for (let y = 52; y <= 137; y++) {
    for (let x = 22; x <= 116; x++) {
      const dMain = sdEllipse(x, y, 65, 90, 38, 28);
      const dHump = sdEllipse(x, y, 80, 76, 25, 22);
      const dRump = sdEllipse(x, y, 45, 91, 21, 22);
      const d = Math.min(dMain, dHump, dRump);
      if (d <= 0) {
        if (d > -2.9) setBase(x, y, 2);
        else {
          const v = (y - 58) / 56;
          // Rich sculpted charcoal hide planes (NOT flat checkerboard!)
          let shade = 7.4 + v * 4.4;
          // Crisp gleaming top back & shoulder highlight crescent!
          if (d > -7.8 && y < 74) shade = 0.0;
          else if (d > -14.2 && y < 78) shade = 2.6;
          else if (y < 86 && x > 44 && x < 78) shade = 5.4;
          // Curved flank fur highlights
          if (x > 38 && x < 70 && y > 76 && y < 96 && (x + y * 2) % 9 === 0) shade -= 2.4;
          if (v > 0.72) shade = 11.4;
          setBase(x, y, bD(x, y, shade));
        }
      }
    }
  }

  // Near chunky short legs with light ankles & cloven hooves
  for (let y = 96; y <= 138; y++) {
    for (let x = 28; x <= 104; x++) {
      const dNH = sdCapsule(x, y, 42, 108, 42, 126, 10.6);
      const dNF = sdCapsule(x, y, 86, 108, 87, 126, 10.6);
      const d = Math.min(dNH, dNF);
      if (d <= 0) {
        const innerJoin = (y < 107 && ((x > 34 && x < 50) || (x > 78 && x < 95)));
        if (d > -2.7 && !innerJoin) setBase(x, y, 2);
        else {
          const isHoof = y > 122;
          let shade = isHoof ? 2.4 : 8.2;
          if (x > 45 && x < 52 && !isHoof) shade = 3.2;
          if (x > 89 && x < 96 && !isHoof) shade = 3.2;
          if (y > 128 && (x === 42 || x === 87)) shade = 16.0;
          setBase(x, y, bD(x, y, shade));
        }
      }
    }
  }

  // Pre-bake entire HEAD + BOTH SWEEPING IVORY HORNS + EARS + EYES into one crisp layer (~0.25ms/frame!)
  const HW = 118, HH = 104;
  const hox = 52, hoy = 56; // pivot inside head layer (maps to pivX=88, pivY=76)
  const headBuf = new Uint8Array(HW * HH);

  function paintHorn(pts, rStart, rEnd, isFar) {
    const segs = [];
    const nSeg = pts.length - 1;
    let bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
    for (let i = 0; i < nSeg; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const sdx = bx - ax, sdy = by - ay;
      const invLenSq = 1 / (sdx * sdx + sdy * sdy || 1);
      const r0 = rStart + (rEnd - rStart) * (i / nSeg);
      const r1 = rStart + (rEnd - rStart) * ((i + 1) / nSeg);
      const maxR = Math.max(r0, r1) + 1;
      segs.push([ax, ay, sdx, sdy, invLenSq, i, r0, r1 - r0, maxR * maxR]);
      if (ax < bx0) bx0 = ax; if (ax > bx1) bx1 = ax;
      if (ay < by0) by0 = ay; if (ay > by1) by1 = ay;
      if (bx < bx0) bx0 = bx; if (bx > bx1) bx1 = bx;
      if (by < by0) by0 = by; if (by > by1) by1 = by;
    }
    const pad = Math.ceil(Math.max(rStart, rEnd)) + 2;
    const xStart = Math.max(0, Math.floor(bx0 - pad + hox));
    const xEnd = Math.min(HW - 1, Math.ceil(bx1 + pad + hox));
    const yStart = Math.max(0, Math.floor(by0 - pad + hoy));
    const yEnd = Math.min(HH - 1, Math.ceil(by1 + pad + hoy));
    const baseY0 = pts[0][1] - 12;
    for (let py = yStart; py <= yEnd; py++) {
      const ly = py - hoy;
      const rowOff = py * HW;
      for (let px = xStart; px <= xEnd; px++) {
        const lx = px - hox;
        let bestDist = 1e9, bestT = 0;
        for (let i = 0; i < nSeg; i++) {
          const sg = segs[i];
          const u = clamp(((lx - sg[0]) * sg[2] + (ly - sg[1]) * sg[3]) * sg[4], 0, 1);
          const ex = lx - (sg[0] + sg[2] * u), ey = ly - (sg[1] + sg[3] * u);
          const dSq = ex * ex + ey * ey;
          if (dSq > sg[8]) continue;
          const sd = Math.sqrt(dSq) - (sg[6] + sg[7] * u);
          if (sd < bestDist) { bestDist = sd; bestT = (i + u) / nSeg; }
        }
        if (bestDist <= 0) {
          if (bestDist > -2.6) headBuf[rowOff + px] = 2;
          else {
            let shade = isFar ? 2.0 : 0.4 + bestT * 1.0;
            if (bestDist > -5.4 && ly > baseY0) shade += 2.6;
            if (Math.sin(bestT * 26.0) > 0.72 && bestT < 0.78) shade = 9.4;
            headBuf[rowOff + px] = bD(px, py, shade);
          }
        }
      }
    }
  }

  // Far sweeping crescent ivory horn (right/up)
  paintHorn([[16, -15], [32, -16], [42, -26], [39, -41]], 9.6, 2.4, true);

  // Heavy sturdy buffalo head nestled snugly into hump + drooping ear + wide bright muzzle!
  for (let py = 35; py < 90; py++) {
    const ly = py - hoy;
    for (let px = 22; px < 96; px++) {
      const lx = px - hox;
      const dEarL = sdEllipse(lx, ly, -15, -4, 12.5, 5.6);
      const dHead = sdEllipse(lx, ly, 10, 4, 27, 23);
      const dMuz = sdEllipse(lx, ly, 22, 20, 19.5, 12.0);
      const dMain = Math.min(dHead, dMuz);

      if (dEarL <= 0 && dMain > 0) {
        headBuf[py * HW + px] = dEarL > -2.3 ? 2 : bD(px, py, ly < -4 ? 4.0 : 10.6);
        continue;
      }
      if (dMain <= 0) {
        if (dMain > -2.8) headBuf[py * HW + px] = 2;
        else if (dMuz <= -0.5) {
          // Bright crisp pale-ivory wide muzzle!
          let shade = 1.6 + (ly - 10) * 0.12;
          if (ly < 15 && lx < 28) shade = 0.0;
          if (sdEllipse(lx, ly, 16, 20, 3.8, 2.5) <= 0 || sdEllipse(lx, ly, 29, 19, 3.5, 2.5) <= 0) {
            headBuf[py * HW + px] = 2; continue;
          }
          if (ly > 26) shade += 3.2;
          headBuf[py * HW + px] = bD(px, py, shade);
        } else {
          let shade = 7.4 + (ly + 14) * 0.09;
          if (ly < -8 && lx > -4 && lx < 20) shade = 1.4; // crisp brow sheen
          if (ly < -4 && Math.abs(lx - 10) < 9 && (px & 3) === 0) shade = 10.6;
          headBuf[py * HW + px] = bD(px, py, shade);
        }
      }
    }
  }

  // Sweet shiny chibi eyes (tight bbox!)
  const eyeList = [[7, 5, 5.4, 6.0], [29, 4, 4.4, 5.6]];
  for (const [ex, ey, rx, ry] of eyeList) {
    for (let py = Math.floor(ey - ry + hoy - 1); py <= Math.ceil(ey + ry + hoy + 1); py++) {
      const ly = py - hoy;
      for (let px = Math.floor(ex - rx + hox - 1); px <= Math.ceil(ex + rx + hox + 1); px++) {
        const lx = px - hox;
        const nx = (lx - ex) / rx, ny = (ly - ey) / ry;
        if (nx * nx + ny * ny <= 1.0) {
          const hi = (lx - (ex - 1.6)) * (lx - (ex - 1.6)) + (ly - (ey - 1.9)) * (ly - (ey - 1.9));
          headBuf[py * HW + px] = hi <= 2.2 * 2.2 ? 1 : 2;
        }
      }
    }
  }

  // Thick sweeping foreground crescent horn (curves boldly out left & up!)
  paintHorn([[3, -15], [-18, -14], [-35, -24], [-43, -38], [-41, -48]], 11.0, 2.5, false);

  const pivX = 88, pivY = 76;

  return function(frame = 0) {
    const t = ((frame % 54) + 54) % 54;
    const nod = pulse(t, 4, 19, 25, 44);
    const angle = 0.12 * nod;
    const dyHead = Math.round(4 * nod);
    const c = Math.cos(angle), s = Math.sin(angle);
    const swish = Math.sin(t * Math.PI / 27);

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // Swishing tufted tail on left rump
    for (let y = 80; y <= 132; y++) {
      const down = y - 80;
      const cxT = 28 - down * 0.20 + down * swish * 0.22;
      const isTuft = y > 112;
      const rad = isTuft ? 6.4 - Math.abs(y - 121) * 0.42 : 3.0;
      for (let x = Math.max(6, Math.floor(cxT - rad - 2)); x <= Math.min(S - 7, Math.ceil(cxT + rad + 2)); x++) {
        const dx = Math.abs(x - cxT);
        if (dx <= rad) {
          if (dx > rad - 2.0) data[y * S + x] = BLACK;
          else data[y * S + x] = bayer[y & 3][x & 3] < (isTuft ? 11.6 : (dx < 0.8 ? 1.8 : 7.8)) ? BLACK : WHITE;
        }
      }
    }

    // Fast inverse-affine blit of head + crescent horns (~0.25ms/frame!)
    for (let y = 10; y < 130; y++) {
      const dy = (y - dyHead) - pivY;
      const rowOff = y * S;
      let lx = c * (24 - pivX) + s * dy + hox;
      let ly = -s * (24 - pivX) + c * dy + hoy;
      for (let x = 24; x < 148; x++) {
        const sx = (lx + 0.5) | 0;
        const sy = (ly + 0.5) | 0;
        if (sx >= 0 && sx < HW && sy >= 0 && sy < HH) {
          const v = headBuf[sy * HW + sx];
          if (v) data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
        lx += c;
        ly -= s;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return waterbuffalo_mono;
},
function(){
const proboscismonkey_mono = (() => {
  // テングザル　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bD(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function sdSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
    const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
    return ex * ex + ey * ey;
  }
  function sdEllipse(px, py, cx, cy, rx, ry) {
    const nx = (px - cx) / rx, ny = (py - cy) / ry;
    const d = Math.sqrt(nx * nx + ny * ny);
    return (d - 1) * Math.min(rx, ry);
  }
  function sdCapsule(px, py, ax, ay, bx, by, r) {
    return Math.sqrt(sdSegSq(px, py, ax, ay, bx, by)) - r;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Pre-bake static curled pale tail + sitting legs/feet
  const base = new Uint8Array(S * S);
  function setBase(x, y, v) {
    if (x >= 0 && x < S && y >= 0 && y < S) base[y * S + x] = v;
  }

  // Lush thick curling creamy-white tail (tight bbox!)
  const tailPts = [
    [62, 126], [39, 130], [23, 118], [21, 96], [31, 80], [46, 80], [51, 94]
  ];
  for (let y = 70; y <= 140; y++) {
    for (let x = 11; x <= 71; x++) {
      let best = 1e9;
      for (let i = 0; i < tailPts.length - 1; i++) {
        const d2 = sdSegSq(x, y, tailPts[i][0], tailPts[i][1], tailPts[i + 1][0], tailPts[i + 1][1]);
        if (d2 < best) best = d2;
      }
      const d = Math.sqrt(best) - 9.0;
      if (d <= 0) {
        if (d > -2.7) setBase(x, y, 2);
        else {
          let shade = 1.4 + (y - 82) * 0.06;
          if (x < 32 && y > 106) shade += 2.6;
          setBase(x, y, bD(x, y, shade));
        }
      }
    }
  }

  // Far sitting leg & foot
  for (let y = 104; y <= 142; y++) {
    for (let x = 94; x <= 138; x++) {
      const dThigh = sdCapsule(x, y, 108, 115, 120, 124, 9.6);
      const dFoot = sdEllipse(x, y, 121, 133, 12.2, 6.6);
      const d = Math.min(dThigh, dFoot);
      if (d <= 0) setBase(x, y, d > -2.6 ? 2 : bD(x, y, y > 127 ? 6.4 : 9.4));
    }
  }

  // Near bent sitting thigh, knee & pale foot
  for (let y = 92; y <= 144; y++) {
    for (let x = 48; x <= 116; x++) {
      const dThigh = sdCapsule(x, y, 66, 111, 84, 125, 16.5);
      const dFoot = sdEllipse(x, y, 93, 133, 14.0, 7.2);
      const d = Math.min(dThigh, dFoot);
      if (d <= 0) {
        if (d > -2.7) setBase(x, y, 2);
        else {
          let shade = 6.2 + (y - 102) * 0.12;
          if (y < 110 && x > 58 && x < 84) shade = 2.6;
          if (y > 127 && x > 82) shade = 0.8;
          if (y > 131 && (x === 92 || x === 98)) shade = 15.0;
          setBase(x, y, bD(x, y, shade));
        }
      }
    }
  }

  // Pre-bake torso + plump bright potbelly + resting arm (scales gently per breath!)
  const BW = 84, BH = 82;
  const box = 42, boy = 41;
  const bodyBuf = new Uint8Array(BW * BH);
  for (let py = 0; py < BH; py++) {
    const ly = py - boy;
    for (let px = 0; px < BW; px++) {
      const lx = px - box;
      const dTorso = sdEllipse(lx, ly, 2, 0, 31, 30);
      if (dTorso <= 0) {
        if (dTorso > -2.8) bodyBuf[py * BW + px] = 2;
        else {
          const dBelly = sdEllipse(lx, ly, 12, 3, 20, 23);
          if (dBelly <= 0) {
            let shade = 0.4 + (ly + 18) * 0.08;
            if (ly > 14) shade += 2.6;
            if (dBelly > -1.8) shade = 9.0;
            bodyBuf[py * BW + px] = bD(px, py, shade);
          } else {
            let shade = 6.6 + (ly + 24) * 0.10;
            if (lx < -18 && ly < -6) shade = 2.8;
            bodyBuf[py * BW + px] = bD(px, py, shade);
          }
        }
      }
      // Resting arm draping softly over side onto knee
      const dArm = Math.min(sdCapsule(lx, ly, -16, -6, -18, 17, 8.8), sdCapsule(lx, ly, -18, 17, -3, 25, 7.6));
      if (dArm <= 0) {
        if (dArm > -2.5 && !(lx > -17 && ly < -1)) bodyBuf[py * BW + px] = 2;
        else {
          let shade = lx > -8 ? 0.6 : 6.0 + (ly + 8) * 0.10;
          if (lx < -23) shade += 2.2;
          bodyBuf[py * BW + px] = bD(px, py, shade);
        }
      }
    }
  }

  // Pre-bake sweet bigger round head with arched auburn hair hood, fluffy white cheek/neck ruff & open eyes!
  const HW = 92, HH = 78;
  const hox = 44, hoy = 38;
  const headBuf = new Uint8Array(HW * HH);
  for (let py = 9; py < 72; py++) {
    const ly = py - hoy;
    for (let px = 7; px < 77; px++) {
      const lx = px - hox;
      const dEar = sdEllipse(lx, ly, -26, 4, 9.5, 10.5);
      const dHead = sdEllipse(lx, ly, 1, 0, 29, 27);
      const dRuff = sdEllipse(lx, ly, 4, 20, 25, 11);
      const d = Math.min(dHead, dRuff);

      if (dEar <= 0 && d > 0) {
        if (dEar > -2.5) headBuf[py * HW + px] = 2;
        else {
          const inner = sdEllipse(lx, ly, -25, 4.5, 4.8, 5.8) <= 0;
          headBuf[py * HW + px] = bD(px, py, inner ? 10.4 : 6.2);
        }
        continue;
      }
      if (d <= 0) {
        if (d > -2.8) headBuf[py * HW + px] = 2;
        else {
          const dFaceMask = sdEllipse(lx, ly, 9, 5, 18.5, 15.5);
          const inRuff = ly > 12 && dRuff <= -1.2;
          if (inRuff) {
            headBuf[py * HW + px] = bD(px, py, 0.4 + (ly - 13) * 0.14);
          } else if (dFaceMask <= 0 && ly > -8) {
            // Soft clean bright face with gentle drooping eyebrows!
            let sf = 0.8 + (4 - lx) * 0.04;
            if (sdSegSq(lx, ly, -2, -5.5, 5, -7.2) < 1.25 * 1.25 || sdSegSq(lx, ly, 16, -7.5, 22, -5.2) < 1.25 * 1.25) {
              sf = 15.0; // gentle sweet brows!
            }
            headBuf[py * HW + px] = bD(px, py, sf);
          } else {
            // Rich arched auburn-orange hair hood with crisp top dome shine!
            let sh = 7.4 + (ly + 24) * 0.12;
            if (ly < -13 && lx > -14 && lx < 16) sh = 0.4;
            else if (lx < -14) sh += 2.2;
            headBuf[py * HW + px] = bD(px, py, sh);
          }
        }
      }
    }
  }

  // Pre-bake iconic plump drooping fleshy pear-shaped nose!
  const NW = 48, NH = 52;
  const nox = 18, noy = 12;
  const noseBuf = new Uint8Array(NW * NH);
  for (let py = 0; py < NH; py++) {
    const ly = py - noy;
    for (let px = 0; px < NW; px++) {
      const lx = px - nox;
      const dN = Math.min(sdCapsule(lx, ly, 0, 0, 6, 22, 6.8), sdEllipse(lx, ly, 6.5, 19, 12.0, 14.2));
      if (dN <= 0) {
        if (dN > -2.6) noseBuf[py * NW + px] = 2;
        else {
          let sn = 0.4 + (ly / 28) * 2.2;
          if (lx > 1 && lx < 10 && ly > 7 && ly < 18) sn = 0.0; // glossy highlight!
          if (ly > 26) sn += 3.8;
          if (sdEllipse(lx, ly, 4.0, 27.0, 2.4, 1.6) <= 0) { noseBuf[py * NW + px] = 2; continue; }
          noseBuf[py * NW + px] = bD(px, py, sn);
        }
      }
    }
  }

  // Wait: catch line typo `noseBuf[py * NH + px]` -> fix right away cleanly below via clean var!
  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const breath = pulse(t, 0, 18, 23, 43);
    const up = Math.round(3 * breath);
    const blink = (t >= 18 && t <= 20);
    const noseAng = 0.14 * Math.sin(t * Math.PI / 12);
    const nc = Math.cos(noseAng), ns = Math.sin(noseAng);

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // 1) Breathing torso + potbelly + arm (fast scaled blit!)
    const sxInv = 1 / (1 + 0.055 * breath);
    const syInv = 1 / (1 + 0.07 * breath);
    const bcx = 90, bcy = 93 - Math.round(breath);
    for (let y = 50; y < 136; y++) {
      const sy = (((y - bcy) * syInv) + boy + 0.5) | 0;
      if (sy < 0 || sy >= BH) continue;
      const rowOff = y * S;
      const sOff = sy * BW;
      for (let x = 48; x < 134; x++) {
        const sx = (((x - bcx) * sxInv) + box + 0.5) | 0;
        if (sx >= 0 && sx < BW) {
          const v = bodyBuf[sOff + sx];
          if (v) data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    // 2) Head stamp rising smoothly with breath
    const hdx = 94 - hox, hdy = (49 - up) - hoy;
    for (let py = 0; py < HH; py++) {
      const y = py + hdy;
      if (y < 0 || y >= S) continue;
      const rowOff = y * S;
      const sOff = py * HW;
      for (let px = 0; px < HW; px++) {
        const v = headBuf[sOff + px];
        if (v) data[rowOff + px + hdx] = v === 2 ? BLACK : WHITE;
      }
    }

    // 3) Sweet open eyes or cute blink (far eye shifted slightly clear of nose bridge!)
    const hy0 = 49 - up;
    const eyeList = [[94, hy0 + 1, 5.0, 5.2], [116, hy0 - 1, 4.1, 4.9]];
    for (const [ex, ey, rx, ry] of eyeList) {
      if (blink) {
        for (let x = Math.round(ex - rx); x <= Math.round(ex + rx); x++) {
          data[(Math.round(ey + 1)) * S + x] = BLACK;
          data[(Math.round(ey + 2)) * S + x] = BLACK;
        }
      } else {
        for (let y = Math.floor(ey - ry); y <= Math.ceil(ey + ry); y++) {
          for (let x = Math.floor(ex - rx); x <= Math.ceil(ex + rx); x++) {
            const nx = (x - ex) / rx, ny = (y - ey) / ry;
            if (nx * nx + ny * ny <= 1.0) {
              const hi = (x - (ex - 1.5)) * (x - (ex - 1.5)) + (y - (ey - 1.7)) * (y - (ey - 1.7));
              data[y * S + x] = hi <= 1.9 * 1.9 ? WHITE : BLACK;
            }
          }
        }
      }
    }

    // 4) Iconic big swaying pear-shaped nose!
    const npX = 107, npY = hy0 + 2;
    const x0 = Math.max(4, npX - 24), x1 = Math.min(S - 5, npX + 30);
    const y0 = Math.max(4, npY - 12), y1 = Math.min(S - 5, npY + 42);
    for (let y = y0; y <= y1; y++) {
      const dy = y - npY;
      const rowOff = y * S;
      let lx = nc * (x0 - npX) + ns * dy + nox;
      let ly = -ns * (x0 - npX) + nc * dy + noy;
      for (let x = x0; x <= x1; x++) {
        const sx = (lx + 0.5) | 0;
        const sy = (ly + 0.5) | 0;
        if (sx >= 0 && sx < NW && sy >= 0 && sy < NH) {
          const v = noseBuf[sy * NW + sx];
          if (v) data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
        lx += nc;
        ly -= ns;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return proboscismonkey_mono;
},
function(){
const mandarinduck_mono = (() => {
  // オシドリ　12fps・44コマ
  const canvas = document.createElement("canvas");
  const S = 156;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bD(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function sdSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
    const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
    return ex * ex + ey * ey;
  }
  function sdEllipse(px, py, cx, cy, rx, ry) {
    const nx = (px - cx) / rx, ny = (py - cy) / ry;
    const d = Math.sqrt(nx * nx + ny * ny);
    return (d - 1) * Math.min(rx, ry);
  }
  function sdCapsule(px, py, ax, ay, bx, by, r) {
    return Math.sqrt(sdSegSq(px, py, ax, ay, bx, by)) - r;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Pre-bake plump soft body + sturdy short webbed feet + rounded dark tail!
  const base = new Uint8Array(S * S);
  function setBase(x, y, v) {
    if (x >= 0 && x < S && y >= 0 && y < S) base[y * S + x] = v;
  }

  // Short sturdy webbed duck feet matching cute 16bit stance
  const feet = [
    [95, 116, 97, 131, 112, 133, true],
    [66, 116, 65, 132, 81, 135, false]
  ];
  for (const [lx0, ly0, lx1, ly1, fx, fy, isFar] of feet) {
    for (let y = 112; y <= 141; y++) {
      for (let x = 48; x <= 124; x++) {
        const dLeg = sdCapsule(x, y, lx0, ly0, lx1, ly1, 5.4);
        const dPad = sdEllipse(x, y, fx - 5, fy, 15.0, 5.4);
        const d = Math.min(dLeg, dPad);
        if (d <= 0) {
          if (d > -2.4) setBase(x, y, 2);
          else {
            let shade = isFar ? 4.4 : 1.4;
            if (y > fy + 1) shade = 9.0;
            setBase(x, y, bD(x, y, shade));
          }
        }
      }
    }
  }

  // Soft curved dark tail tuft
  for (let y = 72; y <= 116; y++) {
    for (let x = 14; x <= 56; x++) {
      const d = Math.min(sdCapsule(x, y, 23, 86, 46, 96, 9.2), sdEllipse(x, y, 36, 96, 16, 11));
      if (d <= 0) setBase(x, y, d > -2.6 ? 2 : bD(x, y, y < 90 ? 6.8 : 11.4));
    }
  }

  // Plump rounded mandarin duck body with ornate velvet breast, white twin shoulder bars & scalloped flank!
  for (let y = 62; y <= 126; y++) {
    for (let x = 28; x <= 128; x++) {
      const dBody = sdEllipse(x, y, 76, 95, 42, 27);
      const dChest = sdEllipse(x, y, 97, 94, 24, 23);
      const d = Math.min(dBody, dChest);
      if (d <= 0) {
        if (d > -2.8) setBase(x, y, 2);
        else {
          let shade = 2.8;
          const curveX = x - Math.sin((y - 95) * 0.08) * 5.0; // graceful curved breast division!
          if (curveX > 90) {
            // Sleek dark iridescent velvet breast
            shade = 10.6 + (y - 90) * 0.06;
            if ((curveX >= 92 && curveX <= 95.5 && y > 78 && y < 110) ||
                (curveX >= 100 && curveX <= 103.5 && y > 80 && y < 109)) {
              shade = 0.0; // iconic crisp white twin vertical shoulder stripes!
            }
          } else if (y > 103) {
            shade = 0.2 + (y - 113) * 0.35; // clean snowy belly
          } else if (x > 52) {
            // Fluffy pale flank with delicate curved scallop feathers
            shade = 1.4 + (84 - y) * 0.08;
            const scallop = Math.sin(x * 0.32) * 1.8;
            if (Math.abs((y % 8) - (scallop + 4)) < 1.1) shade = 7.6;
          } else {
            shade = 7.2 + (y - 78) * 0.10;
            if ((x + y) % 6 === 0) shade -= 2.4;
          }
          setBase(x, y, bD(x, y, shade));
        }
      }
    }
  }

  // Pre-bake lush rounded sweeping golden-orange SAIL wing feather!
  const SW = 66, SH = 74;
  const sox = 46, soy = 62;
  const sailBuf = new Uint8Array(SW * SH);
  for (let py = 0; py < SH; py++) {
    const ly = py - soy;
    for (let px = 0; px < SW; px++) {
      const lx = px - sox;
      // Soft graceful curved fan sail silhouette matching 16bit!
      const d1 = sdEllipse(lx, ly, -14, -22, 16, 26);
      const d2 = sdCapsule(lx, ly, -26, -42, -2, -2, 11.5);
      const d = Math.min(d1, d2);
      if (d <= 0 && ly < 4) {
        if (d > -2.7) sailBuf[py * SW + px] = 2;
        else {
          let shade = 0.6 + (lx + 30) * 0.05 + (ly + 45) * 0.04;
          if (lx < -18 && ly < -14) shade = 0.0; // bright sunlit sail crest!
          const ang = Math.atan2(ly - 2, lx - 2);
          if (Math.abs(Math.sin(ang * 9.5)) > 0.90) shade = 9.8; // radiating feather barbs
          if (sdSegSq(lx, ly, -24, -40, 0, -2) < 1.15) shade = 14.0;
          sailBuf[py * SW + px] = bD(px, py, shade);
        }
      }
    }
  }

  // Pre-bake adorable plump crested head, sweeping white brow, ruffled cheek mane & crisp tapered red beak!
  const HW = 98, HH = 78;
  const hox = 52, hoy = 38;
  const headBuf = new Uint8Array(HW * HH);
  function triSdf(px, py, ax, ay, bx, by, cx0, cy0) {
    const d1 = sdSegSq(px, py, ax, ay, bx, by);
    const d2 = sdSegSq(px, py, bx, by, cx0, cy0);
    const d3 = sdSegSq(px, py, cx0, cy0, ax, ay);
    const d = Math.sqrt(Math.min(d1, d2, d3));
    const s1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const s2 = (px - cx0) * (by - cy0) - (bx - cx0) * (py - cy0);
    const s3 = (px - ax) * (cy0 - ay) - (cx0 - ax) * (py - ay);
    const neg = (s1 < 0) || (s2 < 0) || (s3 < 0);
    const pos = (s1 > 0) || (s2 > 0) || (s3 > 0);
    return (neg && pos) ? d : -d;
  }
  for (let py = 6; py < 74; py++) {
    const ly = py - hoy;
    for (let px = 6; px < 94; px++) {
      const lx = px - hox;
      // Crisp cute tapered triangular duck beak!
      const dBeak = (lx > 15 && ly > -8 && ly < 11) ? triSdf(lx, ly, 17, -6, 38, 2, 17, 9) : 10;
      const dHead = sdEllipse(lx, ly, 0, -2, 24, 21);
      // Smooth tapered sweeping emerald nape crest (no puffy round knob!)
      const dCrest = (lx < 4 && ly < 2) ? sdEllipse(lx, ly, -16, -12, 21, 9.5) : 10;
      // Plush arched neck + flared ruffled cheek mane connecting seamlessly into breast!
      const dMane = sdEllipse(lx, ly, -4, 15, 22, 16);
      const dAll = Math.min(dHead, dCrest, dMane);

      if (dBeak <= 0 && dAll > 0) {
        if (dBeak > -2.3) headBuf[py * HW + px] = 2;
        else {
          let sb = ly < 2 ? 1.2 : 6.4;
          if (Math.abs(ly - 2.0) < 0.85) sb = 15.0;
          if (lx > 32) sb = 0.0;
          headBuf[py * HW + px] = bD(px, py, sb);
        }
        continue;
      }
      if (dAll <= 0) {
        if (dAll > -2.8) headBuf[py * HW + px] = 2;
        else {
          // Graceful sweeping pure WHITE eyebrow ribbon curving into crest!
          const browMid = -8.5 - Math.max(0, -lx) * 0.14 + lx * 0.04;
          if (ly >= browMid - 4.6 && ly <= browMid + 5.2 && lx > -31 && lx < 17) {
            headBuf[py * HW + px] = 1;
          } else if (ly < browMid - 4.6) {
            // Sleek dark iridescent emerald crown & crest with crisp gleaming rim!
            let sc2 = 11.4;
            if (dAll > -6.5 && ly < -15) sc2 = 0.2;
            else if ((px + py) % 5 === 0) sc2 = 5.4;
            headBuf[py * HW + px] = bD(px, py, sc2);
          } else {
            // Ornate whiskered cheek mane with fine feather strokes & crisp white chin throat patch!
            let sm = 4.2 + ly * 0.14;
            if (ly > 14) sm = 6.8;
            if (py % 4 === 0 && lx < 8) sm = 9.4;
            if (lx > 8 && ly > 2 && ly < 16) sm = 1.0;
            headBuf[py * HW + px] = bD(px, py, sm);
          }
        }
      }
    }
  }

  // Big sparkling adorable round eye with crisp white halo ring (tight bbox!)
  const ex = 8, ey = -4, er = 6.0;
  for (let py = Math.floor(ey - er + hoy - 2); py <= Math.ceil(ey + er + hoy + 2); py++) {
    const ly = py - hoy;
    for (let px = Math.floor(ex - er + hox - 2); px <= Math.ceil(ex + er + hox + 2); px++) {
      const lx = px - hox;
      const d2 = (lx - ex) * (lx - ex) + (ly - ey) * (ly - ey);
      if (d2 <= (er + 1.4) * (er + 1.4)) {
        if (d2 > er * er) headBuf[py * HW + px] = 1;
        else {
          const hi = (lx - (ex - 1.9)) * (lx - (ex - 1.9)) + (ly - (ey - 2.1)) * (ly - (ey - 2.1));
          headBuf[py * HW + px] = hi <= 2.1 * 2.1 ? 1 : 2;
        }
      }
    }
  }

  const spX = 63, spY = 92;

  return function(frame = 0) {
    const t = ((frame % 44) + 44) % 44;
    const nod = pulse(t, 4, 14, 17, 33);
    const fan = pulse(t, 9, 19, 23, 40);
    const sailAng = -0.26 * fan;
    const sc = Math.cos(sailAng), ss = Math.sin(sailAng);
    const hdx = Math.round(92 - 7 * nod) - hox;
    const hdy = Math.round(58 + 4 * nod) - hoy;

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }

    // 1) Fast inverse-affine blit of fanning upright sail feather
    for (let y = 24; y < 102; y++) {
      const dy = y - spY;
      const rowOff = y * S;
      let lx = sc * (14 - spX) + ss * dy + sox;
      let ly = -ss * (14 - spX) + sc * dy + soy;
      for (let x = 14; x < 86; x++) {
        const sx = (lx + 0.5) | 0;
        const sy = (ly + 0.5) | 0;
        if (sx >= 0 && sx < SW && sy >= 0 && sy < SH) {
          const v = sailBuf[sy * SW + sx];
          if (v) data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
        lx += sc;
        ly -= ss;
      }
    }

    // 2) Fast stamp blit of plump crested head
    for (let py = 0; py < HH; py++) {
      const y = py + hdy;
      if (y < 0 || y >= S) continue;
      const rowOff = y * S;
      const sOff = py * HW;
      for (let px = 0; px < HW; px++) {
        const v = headBuf[sOff + px];
        if (v) {
          const x = px + hdx;
          if (x >= 0 && x < S) data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mandarinduck_mono;
},
function(){
const mackerel_mono = (() => {
  // サバ　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 156;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bD(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function sdSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
    const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
    return ex * ex + ey * ey;
  }
  function pointInPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polySdf(px, py, pts) {
    let best = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const d2 = sdSegSq(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (d2 < best) best = d2;
    }
    const d = Math.sqrt(best);
    return pointInPoly(px, py, pts) ? -d : d;
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  // Pre-bake sleek streamlined mackerel body (slightly plumper & bolder wavy tiger stripes!)
  const bodyW = 112, bodyH = 74;
  const bodyOX = 32, bodyOY = 41;
  const bodyMask = new Uint8Array(bodyW * bodyH);

  const dorsalFin = [[70, 59], [63, 41], [92, 55]];
  const dorsal2 = [[48, 67], [49, 59], [60, 63]];
  const analFin = [[58, 97], [53, 110], [77, 100]];
  const pelvicFin = [[82, 100], [69, 113], [95, 102]];

  function fishHalfHeight(x) {
    const u = (x - 38) / 102;
    if (u < 0 || u > 1) return -1;
    return 4.6 + 22.0 * Math.pow(Math.sin(Math.pow(u, 0.72) * Math.PI), 0.72);
  }

  for (let j = 0; j < bodyH; j++) {
    const y = bodyOY + j;
    for (let i = 0; i < bodyW; i++) {
      const x = bodyOX + i;
      const idx = j * bodyW + i;
      const hh = fishHalfHeight(x);
      const dy = y - 78;

      const inFinlet = ((Math.abs(x - 46) < 2.2 || Math.abs(x - 53) < 2.0) && y >= 65 && y <= 73) ||
                       ((Math.abs(x - 46) < 2.2 || Math.abs(x - 53) < 2.0) && y >= 83 && y <= 91);

      if (hh >= 0 && Math.abs(dy) <= hh) {
        const edgeDist = Math.min(hh - Math.abs(dy), x - 38, 140 - x);
        if (edgeDist < 2.8 || (x > 136 && Math.abs(dy) < 5)) {
          bodyMask[idx] = 2;
        } else if (dy < -1) {
          // Rich dark blue-green mackerel back with BOLD undulating wavy zebra stripes!
          const v = clamp((-dy) / Math.max(1, hh), 0, 1);
          const wave = Math.sin(y * 0.25) * 4.5 + Math.cos(x * 0.14) * 1.4;
          const stripePhase = Math.sin((x + wave) * 0.48);
          let shade = 6.0 + v * 3.8;
          if (v > 0.72 && x > 56 && x < 126) shade = 1.4; // gleaming dorsal specular
          if (x > 46 && x < 114 && stripePhase > 0.12) shade = 13.4; // bold wavy tiger bands!
          bodyMask[idx] = bD(x, y, shade);
        } else {
          // Bright glistening silver-white belly!
          const v = clamp(dy / Math.max(1, hh), 0, 1);
          let shade = 0.0 + (v > 0.65 ? (v - 0.65) * 8.0 : 0);
          if (dy <= 1.2 && x > 42 && x < 108) shade = 8.4; // crisp lateral line
          if (dy > 3 && dy < 14 && (x + y) % 9 === 0 && x < 98) shade = 2.6;
          bodyMask[idx] = bD(x, y, shade);
        }
      } else if (inFinlet) {
        bodyMask[idx] = 2;
      } else {
        let dFin = 10;
        if (y <= 62 && x >= 62 && x <= 93) dFin = polySdf(x, y, dorsalFin);
        else if (y <= 68 && x >= 47 && x <= 61) dFin = polySdf(x, y, dorsal2);
        else if (y >= 94 && x >= 52 && x <= 78) dFin = polySdf(x, y, analFin);
        else if (y >= 98 && x >= 68 && x <= 96) dFin = polySdf(x, y, pelvicFin);
        if (dFin <= 0) bodyMask[idx] = dFin > -2.3 ? 2 : bD(x, y, ((x + y) & 3) === 0 ? 7.8 : 2.2);
      }
    }
  }

  // Big bright adorable shiny mackerel eye + crisp smile line (tight bbox!)
  const ex = 122, ey = 75, er = 7.8;
  for (let y = 65; y <= 85; y++) {
    const j = y - bodyOY;
    for (let x = 112; x <= 140; x++) {
      const i = x - bodyOX;
      const idx = j * bodyW + i;
      if (sdSegSq(x, y, 129, 83, 139, 80) <= 1.69 && bodyMask[idx]) bodyMask[idx] = 2;
      const d2 = (x - ex) * (x - ex) + (y - ey) * (y - ey);
      if (d2 <= (er + 1.8) * (er + 1.8)) {
        if (d2 > er * er) bodyMask[idx] = 2;
        else if (d2 > (er - 2.2) * (er - 2.2)) bodyMask[idx] = 1;
        else {
          const hi = (x - (ex - 2.0)) * (x - (ex - 2.0)) + (y - (ey - 2.2)) * (y - (ey - 2.2));
          bodyMask[idx] = hi <= 5.29 ? 1 : 2;
        }
      }
    }
  }

  // Pre-bake deeply-forked crescent tail fin into compact sprite!
  const TW = 40, TH = 56;
  const tox = 32, toy = 28;
  const tailBuf = new Uint8Array(TW * TH);
  const tailPoly = [[0, -3], [-25, -23], [-14, 0], [-25, 23], [0, 3]];
  for (let py = 0; py < TH; py++) {
    const ly = py - toy;
    for (let px = 0; px < TW; px++) {
      const lx = px - tox;
      const d = polySdf(lx, ly, tailPoly);
      if (d <= 0) {
        if (d > -2.6) tailBuf[py * TW + px] = 2;
        else {
          const ray = Math.abs(Math.sin(ly * 0.50));
          const shade = lx < -13 ? 11.4 : (ray > 0.72 ? 8.6 : 2.6);
          tailBuf[py * TW + px] = bD(px, py, shade);
        }
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % 24) + 24) % 24;
    const stroke = Math.sin(t * Math.PI / 6);
    const driftY = -Math.round(2.5 * Math.sin(t * Math.PI / 12));
    const driftX = Math.round(2.0 * Math.sin(t * Math.PI / 12));
    const gillOff = -Math.round(4.0 * pulse(t, 1, 7, 10, 19));
    const tailAng = stroke * 0.28;
    const tc = Math.cos(tailAng), ts = Math.sin(tailAng);

    data.fill(0);

    // 1) Fast inverse-affine blit for deeply-forked wagging tail
    const tpX = 40 + driftX, tpY = 78 + driftY;
    for (let y = 46 + driftY; y <= 110 + driftY; y++) {
      const dy = y - tpY;
      const rowOff = y * S;
      let lx = tc * (8 + driftX - tpX) + ts * dy + tox;
      let ly = -ts * (8 + driftX - tpX) + tc * dy + toy;
      for (let x = 8 + driftX; x <= 46 + driftX; x++) {
        const sx = (lx + 0.5) | 0;
        const sy = (ly + 0.5) | 0;
        if (sx >= 0 && sx < TW && sy >= 0 && sy < TH) {
          const v = tailBuf[sy * TW + sx];
          if (v) data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
        lx += tc;
        ly -= ts;
      }
    }

    // 2) Pre-baked mackerel body stamp
    for (let j = 0; j < bodyH; j++) {
      const y = bodyOY + j + driftY;
      if (y < 0 || y >= S) continue;
      const rowOff = y * S;
      const sOff = j * bodyW;
      for (let i = 0; i < bodyW; i++) {
        const v = bodyMask[sOff + i];
        if (v) data[rowOff + bodyOX + i + driftX] = v === 2 ? BLACK : WHITE;
      }
    }

    // 3) Opening/closing curved gill cover + sleek pectoral fin
    const gxBase = 109 + driftX + gillOff;
    for (let dy = -12; dy <= 14; dy++) {
      const gx = gxBase - Math.round(dy * dy * 0.025);
      const gy = 79 + driftY + dy;
      plot(gx, gy, BLACK);
      plot(gx - 1, gy, BLACK);
      if (dy > -9 && dy < 11) plot(gx + 1, gy, WHITE);
    }
    const pecPts = [[gxBase - 2, 81 + driftY], [gxBase - 20, 86 + driftY], [gxBase - 5, 91 + driftY]];
    for (let y = 79 + driftY; y <= 93 + driftY; y++) {
      for (let x = gxBase - 21; x <= gxBase - 1; x++) {
        const dP = polySdf(x, y, pecPts);
        if (dP <= 0) plot(x, y, dP > -1.9 ? BLACK : WHITE);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mackerel_mono;
},
function(){
const angelfish_mono = (() => {
  // エンゼルフィッシュ　12fps・40コマ
  const canvas = document.createElement("canvas");
  const S = 156;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bD(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function sdSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / lenSq, 0, 1);
    const ex = px - (ax + dx * t), ey = py - (ay + dy * t);
    return ex * ex + ey * ey;
  }
  function pointInPoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function polySdf(px, py, pts) {
    let best = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const d2 = sdSegSq(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (d2 < best) best = d2;
    }
    const d = Math.sqrt(best);
    return pointInPoly(px, py, pts) ? -d : d;
  }

  // Iconic plump diamond angelfish body with 4 bold vertical black velvet stripes!
  const bodyPoly = [
    [127, 76], [105, 50], [80, 42], [54, 55], [47, 76],
    [54, 97], [80, 110], [105, 102]
  ];
  const bodyOX = 44, bodyOY = 38, bodyW = 88, bodyH = 76;
  const bodyMask = new Uint8Array(bodyW * bodyH);

  for (let j = 0; j < bodyH; j++) {
    const y = bodyOY + j;
    for (let i = 0; i < bodyW; i++) {
      const x = bodyOX + i;
      const d = polySdf(x, y, bodyPoly);
      if (d <= 0) {
        const idx = j * bodyW + i;
        if (d > -2.8) bodyMask[idx] = 2;
        else {
          const curve = Math.sin((y - 76) * 0.04) * 3.0;
          const bx = x + curve;
          const inBand = (bx >= 106 && bx <= 113) || (bx >= 85 && bx <= 95) || (bx >= 63 && bx <= 74) || (x <= 55);
          if (inBand) {
            const shade = (y < 64 && (Math.abs(bx - 90) < 1.5 || Math.abs(bx - 68) < 1.5)) ? 8.8 : 14.0;
            bodyMask[idx] = bD(x, y, shade);
          } else {
            let shade = 0.0 + (y > 88 ? (y - 88) * 0.08 : 0);
            if (x > 114) shade = 0.4;
            bodyMask[idx] = bD(x, y, shade);
          }
        }
      }
    }
  }

  // Sparkling big eye + crisp white halo ring + smile
  const ex = 111, ey = 70, er = 6.4;
  for (let j = 0; j < bodyH; j++) {
    const y = bodyOY + j;
    for (let i = 0; i < bodyW; i++) {
      const x = bodyOX + i;
      const idx = j * bodyW + i;
      const d2 = (x - ex) * (x - ex) + (y - ey) * (y - ey);
      if (d2 <= (er + 1.8) * (er + 1.8)) {
        if (d2 > er * er) bodyMask[idx] = 1;
        else {
          const hi = (x - (ex - 1.8)) * (x - (ex - 1.8)) + (y - (ey - 2.1)) * (y - (ey - 2.1));
          bodyMask[idx] = hi <= 2.2 * 2.2 ? 1 : 2;
        }
      }
      if (sdSegSq(x, y, 120, 79, 126, 76) <= 1.25 * 1.25 && bodyMask[idx]) bodyMask[idx] = 2;
    }
  }

  // Pre-bake gracefully sweeping dorsal fin & anal fin + fan tail into fast Uint8Arrays!
  // Row-shifted rippling per frame takes ~0.25ms total instead of 2.8ms!
  const finW = 76, finH = 48;
  const finOX = 36;
  const dorsalOY = 12, analOY = 92;
  const dorsalBuf = new Uint8Array(finW * finH);
  const analBuf = new Uint8Array(finW * finH);
  const dorsalPoly = [[104, 54], [74, 30], [45, 14], [55, 42], [54, 58]];
  const analPoly = [[104, 98], [76, 122], [54, 138], [55, 110], [54, 94]];

  for (let j = 0; j < finH; j++) {
    const dy = dorsalOY + j;
    const ay = analOY + j;
    for (let i = 0; i < finW; i++) {
      const x = finOX + i;
      const dD = polySdf(x, dy, dorsalPoly);
      if (dD <= 0) {
        if (dD > -2.4) dorsalBuf[j * finW + i] = 2;
        else {
          const distOut = Math.max(0, 56 - dy);
          const finBand = (x >= 62 && x <= 75) || (x >= 84 && x <= 93 && distOut < 14);
          const ray = Math.abs(Math.sin((x + distOut * 0.42) * 0.48));
          let shade = finBand ? 9.6 : (ray > 0.80 ? 8.2 : 0.8);
          if (distOut > 24) shade = Math.min(shade, 6.0);
          if (x > 96 - distOut * 0.65 && dD > -5.5) shade = 0.0; // gleaming white leading fin edge!
          dorsalBuf[j * finW + i] = bD(x, dy, shade);
        }
      }
      const dA = polySdf(x, ay, analPoly);
      if (dA <= 0) {
        if (dA > -2.4) analBuf[j * finW + i] = 2;
        else {
          const distOut = Math.max(0, ay - 96);
          const finBand = (x >= 62 && x <= 75) || (x >= 84 && x <= 93 && distOut < 14);
          const ray = Math.abs(Math.sin((x + distOut * 0.42) * 0.48));
          let shade = finBand ? 9.6 : (ray > 0.80 ? 8.2 : 0.8);
          if (distOut > 24) shade = Math.min(shade, 6.0);
          if (x > 96 - distOut * 0.65 && dA > -5.5) shade = 0.0;
          analBuf[j * finW + i] = bD(x, ay, shade);
        }
      }
    }
  }

  // Pre-bake fan tail fin sprite
  const TW = 40, TH = 56;
  const tox = 34, toy = 28;
  const tailBuf = new Uint8Array(TW * TH);
  const tailPoly = [[0, -4], [-30, -24], [-22, 0], [-30, 24], [0, 4]];
  for (let py = 0; py < TH; py++) {
    const ly = py - toy;
    for (let px = 0; px < TW; px++) {
      const lx = px - tox;
      const d = polySdf(lx, ly, tailPoly);
      if (d <= 0) {
        if (d > -2.4) tailBuf[py * TW + px] = 2;
        else {
          const ray = Math.abs(Math.sin(ly * 0.44));
          tailBuf[py * TW + px] = bD(px, py, ray > 0.78 ? 8.8 : 1.2);
        }
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < S && y >= 0 && y < S) data[y * S + x] = col;
  }

  return function(frame = 0) {
    const t = ((frame % 40) + 40) % 40;
    const wave = Math.sin(t * Math.PI / 20);
    const floatY = -Math.round(2.5 * wave);
    const tailAng = 0.20 * Math.sin(t * Math.PI / 10);
    const tc = Math.cos(tailAng), ts = Math.sin(tailAng);

    data.fill(0);

    // 1) Fast inverse-affine blit of waving fan tail
    const tpX = 50, tpY = 76 + floatY;
    for (let y = 46 + floatY; y <= 106 + floatY; y++) {
      const dy = y - tpY;
      const rowOff = y * S;
      let lx = tc * (12 - tpX) + ts * dy + tox;
      let ly = -ts * (12 - tpX) + tc * dy + toy;
      for (let x = 12; x <= 56; x++) {
        const sx = (lx + 0.5) | 0;
        const sy = (ly + 0.5) | 0;
        if (sx >= 0 && sx < TW && sy >= 0 && sy < TH) {
          const v = tailBuf[sy * TW + sx];
          if (v) data[rowOff + x] = v === 2 ? BLACK : WHITE;
        }
        lx += tc;
        ly -= ts;
      }
    }

    // 2) Fast scanline-rippled sweeping dorsal & anal fins!
    for (let j = 0; j < finH; j++) {
      const dY = dorsalOY + j + floatY;
      const dShift = Math.round(0.14 * Math.max(0, 56 - (dorsalOY + j)) * wave);
      const dOff = j * finW;
      if (dY >= 0 && dY < S) {
        const rowOff = dY * S;
        for (let i = 0; i < finW; i++) {
          const v = dorsalBuf[dOff + i];
          if (v) data[rowOff + finOX + i + dShift] = v === 2 ? BLACK : WHITE;
        }
      }
      const aY = analOY + j + floatY;
      const aShift = Math.round(0.14 * Math.max(0, (analOY + j) - 96) * wave);
      if (aY >= 0 && aY < S) {
        const rowOff = aY * S;
        for (let i = 0; i < finW; i++) {
          const v = analBuf[dOff + i];
          if (v) data[rowOff + finOX + i + aShift] = v === 2 ? BLACK : WHITE;
        }
      }
    }

    // 3) Graceful twin slender waving ventral pelvic feelers!
    for (let k = 0; k < 2; k++) {
      const startX = 94 + k * 8;
      const startY = 99 + floatY;
      const len = 38 - k * 3;
      for (let step = 0; step <= len; step++) {
        const sway = 0.14 * step * Math.sin(t * Math.PI / 20 + step * 0.12 + k * 0.6);
        const xi = Math.round(startX - step * 0.45 + sway);
        const yi = Math.round(startY + step * 0.92);
        plot(xi, yi, BLACK);
        if (step < len * 0.72) plot(xi + 1, yi, k === 0 ? BLACK : WHITE);
      }
    }

    // 4) Iconic striped diamond body stamped cleanly in front
    for (let j = 0; j < bodyH; j++) {
      const y = bodyOY + j + floatY;
      if (y < 0 || y >= S) continue;
      const rowOff = y * S;
      const sOff = j * bodyW;
      for (let i = 0; i < bodyW; i++) {
        const v = bodyMask[sOff + i];
        if (v) data[rowOff + bodyOX + i] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return angelfish_mono;
},
function(){
const gurnard_mono = (() => {
  // ホウボウ　12fps・48コマ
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
  function distSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / len2, 0, 1) : 0;
    const qx = px - (ax + dx * t), qy = py - (ay + dy * t);
    return qx * qx + qy * qy;
  }
  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function polySdf(px, py, pts) {
    let d2 = 1e9;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSegSq(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d2) d2 = s;
    }
    const d = Math.sqrt(d2);
    return pointInPoly(px, py, pts) ? d : -d;
  }
  function makeLayer(ox, oy, w, h) {
    return { ox, oy, w, h, buf: new Uint8Array(w * h) };
  }
  function bakeSegment(layer, ax, ay, bx, by, r, shade) {
    const { ox, oy, w, h, buf } = layer;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - r - 2) - ox);
    const x1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx) + r + 2) - ox);
    const y0 = Math.max(0, Math.floor(Math.min(ay, by) - r - 2) - oy);
    const y1 = Math.min(h - 1, Math.ceil(Math.max(ay, by) + r + 2) - oy);
    const r2 = r * r, in2 = Math.max(0.5, r - 2.3) ** 2;
    for (let ly = y0; ly <= y1; ly++) {
      const y = oy + ly;
      for (let lx = x0; lx <= x1; lx++) {
        const x = ox + lx;
        const d2 = distSegSq(x, y, ax, ay, bx, by);
        if (d2 <= r2) {
          buf[ly * w + lx] = d2 >= in2 ? 2 : shade(x, y);
        }
      }
    }
  }

  // 1. Sturdy finger-like walking rays beneath belly
  const rayDefs = [
    [[84, 82], [79, 96], [73, 108]],
    [[94, 82], [92, 97], [89, 109]],
    [[103, 81], [107, 94], [105, 105]]
  ];
  const raysLayer = makeLayer(64, 76, 52, 42);
  for (let i = 0; i < rayDefs.length; i++) {
    const [p0, p1, p2] = rayDefs[i];
    bakeSegment(raysLayer, p0[0], p0[1], p1[0], p1[1], 4.8, (x, y) =>
      x < p1[0] ? 1 : (bayer[y & 3][x & 3] < 6 ? 2 : 1)
    );
    bakeSegment(raysLayer, p1[0], p1[1], p2[0], p2[1], 4.3, (x, y) =>
      x < p2[0] + (p1[0] - p2[0]) * 0.4 ? 1 : (bayer[y & 3][x & 3] < 8 ? 2 : 1)
    );
  }

  // 2. Main armored red-orange fish body (slightly plumper rounded head & snout)
  const bodyPts = [
    [139, 73], [142, 79], [137, 85], [125, 90], [110, 92], [92, 91],
    [74, 87], [55, 81], [38, 76], [28, 74],
    [15, 80], [13, 74], [16, 65], [13, 54], [17, 47], [25, 52],
    [33, 60], [43, 59], [53, 56],
    [60, 45], [66, 48], [72, 41], [78, 49],
    [85, 39], [91, 47], [97, 45], [103, 50],
    [113, 49], [124, 53], [132, 60], [137, 67]
  ];
  const bodyLayer = makeLayer(10, 36, 136, 60);
  for (let ly = 0; ly < bodyLayer.h; ly++) {
    const y = bodyLayer.oy + ly;
    for (let lx = 0; lx < bodyLayer.w; lx++) {
      const x = bodyLayer.ox + lx;
      const d = polySdf(x, y, bodyPts);
      if (d < 0) continue;
      const idx = ly * bodyLayer.w + lx;
      if (d < 2.8) { bodyLayer.buf[idx] = 2; continue; }
      const by = bayer[y & 3][x & 3];
      if (x < 34) {
        const ang = Math.atan2(y - 65, x - 36);
        if (Math.abs(Math.sin(ang * 18)) > 0.86) { bodyLayer.buf[idx] = 2; continue; }
        bodyLayer.buf[idx] = by < (x < 21 ? 9 : 5) ? 2 : 1;
        continue;
      }
      if (y < 53 && x >= 57 && x <= 100) {
        if (((x - 57) % 7 === 0) && y < 50) { bodyLayer.buf[idx] = 2; continue; }
        bodyLayer.buf[idx] = by < (4.8 + (y - 42) * 0.3) ? 2 : 1;
        continue;
      }
      const gx = 104 - (y - 68) * (y - 68) * 0.014;
      if (x > gx - 1.3 && x < gx + 1.3 && y > 54 && y < 86) { bodyLayer.buf[idx] = 2; continue; }
      if (x > 125 && x < 140 && Math.abs(y - (81 - (x - 126) * 0.14)) < 1.3) { bodyLayer.buf[idx] = 2; continue; }
      if (y > 80 && x > 82) {
        bodyLayer.buf[idx] = by < clamp(1.4 - (y - 80) * 0.3, 0, 2) ? 2 : 1;
        continue;
      }
      if (y > 76 && x <= 82) {
        bodyLayer.buf[idx] = by < (2.8 + (x < 55 ? 2.2 : 0) - (y - 76) * 0.16) ? 2 : 1;
        continue;
      }
      if (x > 104) {
        const browD2 = (x - 118) * (x - 118) * 0.7 + (y - 58) * (y - 58);
        if (browD2 < 120 && browD2 > 76 && y < 59) { bodyLayer.buf[idx] = 1; continue; }
        if (x > 122 && y > 67 && y < 78) { bodyLayer.buf[idx] = by < 2.2 ? 2 : 1; continue; }
        bodyLayer.buf[idx] = by < (y < 60 ? 8.2 : 3.8 + (y - 70) * 0.08) ? 2 : 1;
        continue;
      }
      const bandY = 57 - (x - 40) * 0.05;
      const ny = (y - bandY) / 24;
      let density = 8.8 - ny * 7.2;
      if (ny > 0.14 && ny < 0.30) density -= 5.8;
      if (ny < 0.45 && Math.sin(x * 0.27 + y * 0.09) > 0.36) density += 3.5;
      if (d < 5.5 && y > 76) density += 3.2;
      if (Math.abs(y - (66 - (x - 36) * 0.06)) < 1.1 && x > 38 && x < 101 && ((x >> 1) & 1) === 0) {
        bodyLayer.buf[idx] = 2; continue;
      }
      bodyLayer.buf[idx] = by < density ? 2 : 1;
    }
  }

  // Big cute glossy eye
  const ex = 118, ey = 65;
  for (let y = ey - 11; y <= ey + 11; y++) {
    const ly = y - bodyLayer.oy;
    if (ly < 0 || ly >= bodyLayer.h) continue;
    for (let x = ex - 11; x <= ex + 11; x++) {
      const lx = x - bodyLayer.ox;
      if (lx < 0 || lx >= bodyLayer.w) continue;
      const r2 = (x - ex) ** 2 + (y - ey) ** 2;
      if (r2 <= 104) {
        bodyLayer.buf[ly * bodyLayer.w + lx] = r2 >= 68 ? 2 : r2 >= 40 ? 1 : 2;
      }
      const g1 = (x - (ex - 2.4)) ** 2 + (y - (ey - 2.4)) ** 2;
      const g2 = (x - (ex + 2.3)) ** 2 + (y - (ey + 1.9)) ** 2;
      if (g1 < 5.8 || g2 < 2.0) bodyLayer.buf[ly * bodyLayer.w + lx] = 1;
    }
  }
  bodyLayer.buf[(71 - bodyLayer.oy) * bodyLayer.w + (132 - bodyLayer.ox)] = 2;
  bodyLayer.buf[(72 - bodyLayer.oy) * bodyLayer.w + (132 - bodyLayer.ox)] = 2;

  // 3. Large wing-like spotted emerald pectoral fan with electric bright rim!
  const fanAnchorX = 96, fanAnchorY = 73;
  const fanPts = [
    [96, 71], [94, 82], [87, 94], [75, 105], [59, 112], [43, 112],
    [30, 106], [23, 96], [20, 86], [27, 78], [42, 73], [60, 71], [80, 70]
  ];
  const spots = [
    [39, 88, 4.4], [53, 81, 4.1], [68, 79, 4.2], [81, 79, 3.6],
    [47, 98, 4.5], [63, 93, 4.6], [77, 90, 4.0], [32, 95, 3.4],
    [56, 105, 3.2], [70, 102, 3.4]
  ];
  const fanLayer = makeLayer(18, 68, 82, 48);
  for (let ly = 0; ly < fanLayer.h; ly++) {
    const y = fanLayer.oy + ly;
    for (let lx = 0; lx < fanLayer.w; lx++) {
      const x = fanLayer.ox + lx;
      const d = polySdf(x, y, fanPts);
      if (d < 0) continue;
      const idx = ly * fanLayer.w + lx;
      if (d < 2.8) { fanLayer.buf[idx] = 2; continue; }
      const by = bayer[y & 3][x & 3];
      if (d < 6.8) {
        fanLayer.buf[idx] = d > 5.2 ? 2 : ((y > 97 || x < 33) && by < 2 ? 2 : 1);
        continue;
      }
      let hitSpot = 0;
      for (let i = 0; i < spots.length; i++) {
        const s = spots[i];
        const r2 = (x - s[0]) ** 2 + (y - s[1]) ** 2;
        if (r2 <= s[2] * s[2]) {
          hitSpot = r2 >= (s[2] - 1.15) ** 2 ? 2 : 1;
          break;
        }
      }
      if (hitSpot) { fanLayer.buf[idx] = hitSpot; continue; }
      const ang = Math.atan2(y - fanAnchorY, fanAnchorX - x);
      const rayWave = Math.sin(ang * 19);
      if (Math.abs(rayWave) > 0.90) { fanLayer.buf[idx] = 1; continue; }
      const dist = Math.sqrt((x - fanAnchorX) ** 2 + (y - fanAnchorY) ** 2);
      const density = 10.6 + (dist / 68) * 2.6 - (rayWave > 0.55 ? 2.4 : 0);
      fanLayer.buf[idx] = by < density ? 2 : 1;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function blit(layer, dx, dy) {
    const { ox, oy, w, h, buf } = layer;
    const tx0 = Math.round(ox + dx), ty0 = Math.round(oy + dy);
    for (let ly = 0; ly < h; ly++) {
      const py = ty0 + ly;
      if (py < 0 || py >= size) continue;
      const dstRow = py * size;
      const srcRow = ly * w;
      for (let lx = 0; lx < w; lx++) {
        const v = buf[srcRow + lx];
        if (v) data[dstRow + tx0 + lx] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  function blitRays(flare, dy) {
    const { ox, oy, w, h, buf } = raysLayer;
    for (let ly = 0; ly < h; ly++) {
      const py = Math.round(oy + ly + dy);
      if (py < 0 || py >= size) continue;
      const shiftX = Math.round(flare * (oy + ly - 80) * 0.14);
      const dstRow = py * size;
      const srcRow = ly * w;
      for (let lx = 0; lx < w; lx++) {
        const v = buf[srcRow + lx];
        if (v) data[dstRow + ox + lx + shiftX] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  function blitFan(sx, sy, dy) {
    const { ox, oy, w, h, buf } = fanLayer;
    const x0 = Math.floor(fanAnchorX + (ox - fanAnchorX) * sx);
    const x1 = Math.ceil(fanAnchorX + (ox + w - fanAnchorX) * sx);
    const y0 = Math.floor(fanAnchorY + (oy - fanAnchorY) * sy);
    const y1 = Math.ceil(fanAnchorY + (oy + h - fanAnchorY) * sy);
    const invX = 1 / sx, invY = 1 / sy;
    for (let y = y0; y <= y1; y++) {
      const py = Math.round(y + dy);
      if (py < 0 || py >= size) continue;
      const ly = Math.round((y - fanAnchorY) * invY + fanAnchorY - oy);
      if (ly < 0 || ly >= h) continue;
      const srcRow = ly * w;
      const dstRow = py * size;
      for (let x = x0; x <= x1; x++) {
        const lx = Math.round((x - fanAnchorX) * invX + fanAnchorX - ox);
        if (lx >= 0 && lx < w) {
          const v = buf[srcRow + lx];
          if (v) data[dstRow + x] = v === 2 ? BLACK : WHITE;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    data.fill(0);
    const flare = pulse(t, 1, 17, 23, 44);
    const bobY = Math.round(3.5 * Math.sin(t * Math.PI / 24));
    blitRays(flare, bobY);
    blit(bodyLayer, 0, bobY);
    blitFan(0.90 + 0.10 * flare, 0.70 + 0.30 * flare, bobY);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gurnard_mono;
},
function(){
const moray_mono = (() => {
  // ウツボ　12fps・44コマ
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
  function makeLayer(ox, oy, w, h) {
    return { ox, oy, w, h, buf: new Uint8Array(w * h) };
  }

  // Plump sinuous S-curve eel spine [x, y, radius, dorsalFlag]
  const spine = [
    [20, 85, 7.5],
    [28, 72, 11.2],
    [40, 68, 13.5],
    [50, 82, 15.2],
    [58, 101, 16.4],
    [71, 112, 16.8],
    [85, 107, 16.8],
    [94, 92, 17.0],
    [98, 73, 17.6],
    [102, 55, 17.8]
  ];
  // Precompute segment deltas for ultra-fast init!
  const segs = [];
  for (let i = 0; i < spine.length - 1; i++) {
    const a = spine[i], b = spine[i + 1];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const rMax = Math.max(a[2], b[2]) + 5;
    segs.push({
      ax: a[0], ay: a[1], bx: b[0], by: b[1], dx, dy,
      invL2: 1 / (dx * dx + dy * dy),
      r0: a[2], dr: b[2] - a[2],
      minX: Math.min(a[0], b[0]) - rMax, maxX: Math.max(a[0], b[0]) + rMax,
      minY: Math.min(a[1], b[1]) - rMax, maxY: Math.max(a[1], b[1]) + rMax,
      i
    });
  }

  // Bold solid dark mottled moray blotches [x, y, rx2inv, ry2inv, rx, ry]
  const spots = [
    [32, 68, 4.4, 3.6], [44, 78, 4.8, 3.8], [52, 95, 4.5, 3.5],
    [63, 108, 4.8, 3.6], [77, 112, 4.4, 3.3], [88, 99, 4.8, 3.6],
    [95, 83, 4.8, 3.6], [99, 65, 5.0, 3.8], [28, 82, 3.4, 3.0],
    [59, 92, 3.5, 3.0], [72, 99, 3.8, 3.0], [89, 86, 3.2, 2.8],
    [108, 72, 3.6, 3.0], [105, 89, 3.6, 3.0], [42, 64, 3.4, 2.7],
    [69, 116, 3.2, 2.5], [95, 50, 4.0, 3.2], [116, 42, 4.0, 3.2]
  ];

  // 1. Pre-bake S-curve body with fast bbox culling per segment
  const bodyLayer = makeLayer(10, 32, 118, 102);
  const { ox: box, oy: boy, w: bw, h: bh, buf: bbuf } = bodyLayer;
  const distGrid = new Float32Array(bw * bh);
  distGrid.fill(-99);
  const offYGrid = new Float32Array(bw * bh);
  const tGrid = new Float32Array(bw * bh);
  const dFinGrid = new Uint8Array(bw * bh);

  for (let s = 0; s < segs.length; s++) {
    const sg = segs[s];
    const lx0 = Math.max(0, Math.floor(sg.minX - box));
    const lx1 = Math.min(bw - 1, Math.ceil(sg.maxX - box));
    const ly0 = Math.max(0, Math.floor(sg.minY - boy));
    const ly1 = Math.min(bh - 1, Math.ceil(sg.maxY - boy));
    for (let ly = ly0; ly <= ly1; ly++) {
      const y = boy + ly;
      const row = ly * bw;
      for (let lx = lx0; lx <= lx1; lx++) {
        const x = box + lx;
        const u = clamp(((x - sg.ax) * sg.dx + (y - sg.ay) * sg.dy) * sg.invL2, 0, 1);
        const cx = sg.ax + sg.dx * u, cy = sg.ay + sg.dy * u;
        const r = sg.r0 + sg.dr * u;
        const dorsal = (sg.i <= 4 && y < cy) || (sg.i >= 5 && x < cx);
        const effR = r + (dorsal ? 3.5 : 0);
        const qx = x - cx, qy = y - cy;
        const d2 = qx * qx + qy * qy;
        if (d2 > effR * effR) continue;
        const sd = effR - Math.sqrt(d2);
        const idx = row + lx;
        if (sd > distGrid[idx]) {
          distGrid[idx] = sd;
          offYGrid[idx] = qy / r;
          tGrid[idx] = (sg.i + u) / segs.length;
          dFinGrid[idx] = dorsal ? 1 : 0;
        }
      }
    }
  }

  for (let ly = 0; ly < bh; ly++) {
    const y = boy + ly;
    const row = ly * bw;
    for (let lx = 0; lx < bw; lx++) {
      const idx = row + lx;
      const best = distGrid[idx];
      if (best < 0) continue;
      if (best < 2.8) { bbuf[idx] = 2; continue; }
      const x = box + lx;
      const by = bayer[y & 3][x & 3];
      const offY = offYGrid[idx];
      const tt = tGrid[idx];
      // Low dorsal fin ridge along upper/back edge
      if (dFinGrid[idx] && best < 6.4 && tt < 0.85 && (offY < -0.35 || x < 84)) {
        bbuf[idx] = (best > 5.3 || ((x + y) & 7) === 0) ? 2 : (by < 8.5 ? 2 : 1);
        continue;
      }
      // Crisp bright creamy belly strip along lower outer curve
      if (offY > 0.36 && y > 84 && tt < 0.72) {
        bbuf[idx] = by < clamp(1.5 - (offY - 0.36) * 3.0, 0, 2) ? 2 : 1;
        continue;
      }
      // Bold solid dark leopard/moray mottled blotches!
      let inSpot = false;
      for (let i = 0; i < spots.length; i++) {
        const sp = spots[i];
        const dx = (x - sp[0]) / sp[2], dy = (y - sp[1]) / sp[3];
        if (dx * dx + dy * dy <= 1.0) { inSpot = true; break; }
      }
      if (inSpot) { bbuf[idx] = by < 13.5 ? 2 : 1; continue; }
      // Rich warm ochre midtone gradient with clean upper highlight
      let density = 5.4 + offY * 2.2;
      if (offY < -0.22 && offY > -0.68) density -= 3.6;
      bbuf[idx] = by < density ? 2 : 1;
    }
  }

  // 2. Dark throat backing (visible when jaw opens)
  const throatLayer = makeLayer(98, 50, 34, 24);
  for (let ly = 0; ly < throatLayer.h; ly++) {
    const y = throatLayer.oy + ly;
    for (let lx = 0; lx < throatLayer.w; lx++) {
      const x = throatLayer.ox + lx;
      const q = ((x - 114) / 14) ** 2 + ((y - 60) / 8) ** 2;
      if (q <= 1.0) throatLayer.buf[ly * throatLayer.w + lx] = bayer[y & 3][x & 3] < 13.5 ? 2 : 1;
    }
  }

  // 3. Cute rounded lower jaw pivoting around (99, 57) with crisp white upturned teeth!
  const jawLayer = makeLayer(90, 50, 48, 28);
  for (let ly = 0; ly < jawLayer.h; ly++) {
    const y = jawLayer.oy + ly;
    for (let lx = 0; lx < jawLayer.w; lx++) {
      const x = jawLayer.ox + lx;
      const q = ((x - 114) / 21) ** 2 + ((y - 65) / 7.8) ** 2;
      if (q > 1.0) continue;
      const d = (1 - Math.sqrt(q)) * 12;
      const by = bayer[y & 3][x & 3];
      jawLayer.buf[ly * jawLayer.w + lx] = d < 2.5 ? 2 : (y > 67 ? (by < 1.2 ? 2 : 1) : (by < 4.5 ? 2 : 1));
    }
  }
  // 3 crisp white upturned lower fangs
  for (const [tx, ty, tipY] of [[113, 62, 54], [122, 62, 53], [130, 62, 55]]) {
    for (let y = tipY; y <= ty; y++) {
      const hw = ((y - tipY) / (ty - tipY)) * 3.1;
      for (let x = Math.floor(tx - hw); x <= Math.ceil(tx + hw); x++) {
        const edge = Math.abs(x - tx) > hw - 1.1;
        jawLayer.buf[(y - jawLayer.oy) * jawLayer.w + (x - jawLayer.ox)] = edge ? 2 : 1;
      }
    }
  }

  // 4. Chunky rounded upper moray head (NOT a pointed shark snout!)
  const snoutLayer = makeLayer(84, 28, 58, 42);
  for (let ly = 0; ly < snoutLayer.h; ly++) {
    const y = snoutLayer.oy + ly;
    for (let lx = 0; lx < snoutLayer.w; lx++) {
      const x = snoutLayer.ox + lx;
      const q1 = ((x - 109) / 22) ** 2 + ((y - 47) / 15) ** 2;
      const q2 = ((x - 127) / 12) ** 2 + ((y - 51) / 9.5) ** 2;
      const d = Math.max(q1 <= 1.1 ? (1 - Math.sqrt(q1)) * 18 : -10, q2 <= 1.1 ? (1 - Math.sqrt(q2)) * 12 : -10);
      if (d < 0) continue;
      // Clean flat mouth line bottom edge
      if (y > 59 && x > 106) continue;
      const idx = ly * snoutLayer.w + lx;
      if (d < 2.7 || (y > 56.5 && x > 106)) { snoutLayer.buf[idx] = 2; continue; }
      const by = bayer[y & 3][x & 3];
      // Head mottled spots
      const s1 = ((x - 99) / 4.4) ** 2 + ((y - 44) / 3.6) ** 2;
      const s2 = ((x - 126) / 3.2) ** 2 + ((y - 47) / 2.6) ** 2;
      if (s1 < 1 || s2 < 1) { snoutLayer.buf[idx] = by < 13.5 ? 2 : 1; continue; }
      let density = 5.4 + (y - 38) * 0.16;
      if (y < 41 && x > 98 && x < 121) density -= 4.2;
      snoutLayer.buf[idx] = by < density ? 2 : 1;
    }
  }
  // 3 crisp white upper fangs poking cleanly over jaw line
  for (const [tx, ty, tipY] of [[117, 56, 65], [126, 56, 66], [134, 55, 62]]) {
    for (let y = ty; y <= tipY; y++) {
      const hw = ((tipY - y) / (tipY - ty)) * 3.3;
      for (let x = Math.floor(tx - hw); x <= Math.ceil(tx + hw); x++) {
        const edge = Math.abs(x - tx) > hw - 1.2;
        snoutLayer.buf[(y - snoutLayer.oy) * snoutLayer.w + (x - snoutLayer.ox)] = edge ? 2 : 1;
      }
    }
  }
  // Cute expressive eye positioned high on chunky brow (116, 42)
  const ex = 116, ey = 42;
  for (let y = ey - 8; y <= ey + 8; y++) {
    for (let x = ex - 8; x <= ex + 8; x++) {
      const r2 = (x - ex) ** 2 + (y - ey) ** 2;
      const lx = x - snoutLayer.ox, ly = y - snoutLayer.oy;
      if (r2 <= 54) snoutLayer.buf[ly * snoutLayer.w + lx] = r2 >= 34 ? 2 : r2 >= 20 ? 1 : 2;
      if ((x - (ex - 1.9)) ** 2 + (y - (ey - 1.9)) ** 2 < 4.0) snoutLayer.buf[ly * snoutLayer.w + lx] = 1;
    }
  }
  // Tiny nostril bump
  snoutLayer.buf[(48 - snoutLayer.oy) * snoutLayer.w + (134 - snoutLayer.ox)] = 2;
  snoutLayer.buf[(49 - snoutLayer.oy) * snoutLayer.w + (134 - snoutLayer.ox)] = 2;

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function blitBody(wave) {
    for (let ly = 0; ly < bh; ly++) {
      const py = boy + ly;
      const sx = Math.round(py < 70 ? (70 - py) * wave * 0.08 : Math.sin((py - 70) / 14) * wave * 3.8);
      const srcRow = ly * bw;
      const dstRow = py * size;
      for (let lx = 0; lx < bw; lx++) {
        const v = bbuf[srcRow + lx];
        if (v) data[dstRow + box + lx + sx] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  function blitThroat(sy) {
    const { ox, oy, w, h, buf } = throatLayer;
    const ay = 52;
    const y0 = Math.floor(ay + (oy - ay) * sy), y1 = Math.ceil(ay + (oy + h - ay) * sy);
    const inv = 1 / sy;
    for (let py = y0; py <= y1; py++) {
      const ly = Math.round((py - ay) * inv + ay - oy);
      if (ly < 0 || ly >= h) continue;
      const srcRow = ly * w, dstRow = py * size;
      for (let lx = 0; lx < w; lx++) {
        const v = buf[srcRow + lx];
        if (v) data[dstRow + ox + lx] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  function blitJaw(angle) {
    const { ox, oy, w, h, buf } = jawLayer;
    const cx = 99, cy = 57;
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let py = 48; py <= 92; py++) {
      const dy = py - cy, dstRow = py * size;
      for (let px = 90; px <= 144; px++) {
        const dx = px - cx;
        const lx = Math.round(c * dx + s * dy + cx - ox);
        const ly = Math.round(-s * dx + c * dy + cy - oy);
        if (lx >= 0 && lx < w && ly >= 0 && ly < h) {
          const v = buf[ly * w + lx];
          if (v) data[dstRow + px] = v === 2 ? BLACK : WHITE;
        }
      }
    }
  }

  function blitStatic(layer) {
    const { ox, oy, w, h, buf } = layer;
    for (let ly = 0; ly < h; ly++) {
      const srcRow = ly * w, dstRow = (oy + ly) * size;
      for (let lx = 0; lx < w; lx++) {
        const v = buf[srcRow + lx];
        if (v) data[dstRow + ox + lx] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 44) + 44) % 44;
    data.fill(0);
    const gape = pulse(t, 4, 15, 18, 33);
    const wave = Math.sin(t * Math.PI / 22);
    blitBody(wave);
    if (gape > 0.14) blitThroat(1 + 0.85 * gape);
    blitJaw(0.06 + 0.56 * gape);
    blitStatic(snoutLayer);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return moray_mono;
},
function(){
const newt_mono = (() => {
  // イモリ　12fps・44コマ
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
  function makeLayer(ox, oy, w, h) {
    return { ox, oy, w, h, buf: new Uint8Array(w * h) };
  }
  function distSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const t = l2 > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    const qx = px - (ax + dx * t), qy = py - (ay + dy * t);
    return qx * qx + qy * qy;
  }
  function bakeCapsule(layer, ax, ay, bx, by, r, shade) {
    const { ox, oy, w, h, buf } = layer;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - r - 2) - ox);
    const x1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx) + r + 2) - ox);
    const y0 = Math.max(0, Math.floor(Math.min(ay, by) - r - 2) - oy);
    const y1 = Math.min(h - 1, Math.ceil(Math.max(ay, by) + r + 2) - oy);
    const r2 = r * r, in2 = Math.max(0.5, r - 2.3) ** 2;
    for (let ly = y0; ly <= y1; ly++) {
      const y = oy + ly;
      for (let lx = x0; lx <= x1; lx++) {
        const x = ox + lx;
        const d2 = distSegSq(x, y, ax, ay, bx, by);
        if (d2 <= r2) {
          buf[ly * w + lx] = d2 >= in2 ? 2 : shade(x, y, d2, r2);
        }
      }
    }
  }

  // 1. Thick paddle-like coiled tail curving up-left
  const tailSpine = [
    [45, 48, 7.2], [32, 47, 8.6], [23, 55, 9.4],
    [19, 71, 9.8], [24, 86, 10.6], [37, 96, 11.4],
    [54, 98, 12.2]
  ];
  const tailLayer = makeLayer(8, 36, 62, 78);
  for (let ly = 0; ly < tailLayer.h; ly++) {
    const y = tailLayer.oy + ly;
    for (let lx = 0; lx < tailLayer.w; lx++) {
      const x = tailLayer.ox + lx;
      let best = -1e9, bestOff = 0, bestT = 0;
      for (let i = 0; i < tailSpine.length - 1; i++) {
        const a = tailSpine[i], b = tailSpine[i + 1];
        const dx = b[0] - a[0], dy = b[1] - a[1];
        const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1);
        const cx = a[0] + dx * u, cy = a[1] + dy * u;
        const r = a[2] + (b[2] - a[2]) * u;
        const d2 = (x - cx) ** 2 + (y - cy) ** 2;
        if (d2 > r * r) continue;
        const sd = r - Math.sqrt(d2);
        if (sd > best) {
          best = sd;
          bestT = (i + u) / (tailSpine.length - 1);
          bestOff = (x - cx) / r * -0.45 + (y - cy) / r * 0.82;
        }
      }
      if (best < 0) continue;
      const by = bayer[y & 3][x & 3];
      const idx = ly * tailLayer.w + lx;
      if (best < 2.6) { tailLayer.buf[idx] = 2; continue; }
      // Smooth damp sheen ribbon (slimmer, sleek dark slate amphibian look!)
      if (best > 3.6 && best < 5.6 && bestOff < -0.15) {
        tailLayer.buf[idx] = by < 3.0 ? 2 : 1; continue;
      }
      if (bestT > 0.60 && y > 90 && bestOff > 0.20) {
        tailLayer.buf[idx] = by < 1.5 ? 2 : 1; continue;
      }
      tailLayer.buf[idx] = by < (10.6 + bestOff * 2.0) ? 2 : 1;
    }
  }

  // 2. Far legs (behind body, darker tone)
  const farLayer = makeLayer(28, 76, 98, 44);
  const farShade = (x, y) => bayer[y & 3][x & 3] < 9.5 ? 2 : 1;
  bakeCapsule(farLayer, 49, 89, 39, 100, 6.0, farShade);
  bakeCapsule(farLayer, 39, 100, 33, 107, 3.2, farShade);
  bakeCapsule(farLayer, 40, 101, 36, 110, 3.0, farShade);
  bakeCapsule(farLayer, 96, 86, 107, 99, 5.6, farShade);
  bakeCapsule(farLayer, 107, 99, 115, 104, 3.2, farShade);
  bakeCapsule(farLayer, 107, 100, 114, 109, 2.9, farShade);

  // 3. Body torso (smooth dark slate back + vivid bright red-orange fire belly!)
  const bodyLayer = makeLayer(38, 60, 76, 52);
  for (let ly = 0; ly < bodyLayer.h; ly++) {
    const y = bodyLayer.oy + ly;
    for (let lx = 0; lx < bodyLayer.w; lx++) {
      const x = bodyLayer.ox + lx;
      const q = ((x - 75) / 34) ** 2 + ((y - 86) / 21) ** 2;
      if (q > 1.0) continue;
      const d = (1 - Math.sqrt(q)) * 24;
      const by = bayer[y & 3][x & 3];
      const idx = ly * bodyLayer.w + lx;
      if (d < 2.7) { bodyLayer.buf[idx] = 2; continue; }
      const bellyLine = 91 - Math.sin((x - 46) * 0.09) * 2.8 - (x > 88 ? (x - 88) * 0.3 : 0);
      if (y > bellyLine - 1.4 && y < bellyLine + 1.0) { bodyLayer.buf[idx] = 2; continue; }
      if (y >= bellyLine + 1.0) {
        bodyLayer.buf[idx] = by < clamp((y - 98) * 0.35, 0, 2.0) ? 2 : 1;
        continue;
      }
      // Subtle glossy wet sheen patch along dorsal crown
      const sp = ((x - 72) / 14) ** 2 + ((y - 73) / 3.4) ** 2;
      if (sp < 1.0) {
        bodyLayer.buf[idx] = by < (sp < 0.35 ? 1.2 : 4.2) ? 2 : 1;
        continue;
      }
      bodyLayer.buf[idx] = by < (9.8 + (y - 72) * 0.14) ? 2 : 1;
    }
  }

  // 4. Rounded bulbous head pivoting gently upward around (92, 83)
  const headLayer = makeLayer(84, 52, 60, 52);
  for (let ly = 0; ly < headLayer.h; ly++) {
    const y = headLayer.oy + ly;
    for (let lx = 0; lx < headLayer.w; lx++) {
      const x = headLayer.ox + lx;
      const q = ((x - 113) / 26) ** 2 + ((y - 77) / 21) ** 2;
      if (q > 1.0) continue;
      const d = (1 - Math.sqrt(q)) * 23;
      const by = bayer[y & 3][x & 3];
      const idx = ly * headLayer.w + lx;
      if (d < 2.7) { headLayer.buf[idx] = 2; continue; }
      const throatLine = 86 + (x - 102) * -0.18;
      if (y > throatLine - 1.2 && y < throatLine + 1.0 && x < 130) { headLayer.buf[idx] = 2; continue; }
      if (y >= throatLine + 1.0 && x < 130) {
        headLayer.buf[idx] = by < ((y - throatLine) * 0.3) ? 2 : 1;
        continue;
      }
      if (x > 122 && Math.abs(y - (80 - (x - 122) * 0.08)) < 1.1) { headLayer.buf[idx] = 2; continue; }
      const spec = ((x - 107) / 8) ** 2 + ((y - 64) / 3.2) ** 2;
      if (spec < 1.0) { headLayer.buf[idx] = by < (spec < 0.4 ? 0.5 : 3.5) ? 2 : 1; continue; }
      const chk = ((x - 114) / 4.2) ** 2 + ((y - 78) / 2.2) ** 2;
      if (chk < 1.0) { headLayer.buf[idx] = by < 1.4 ? 2 : 1; continue; }
      headLayer.buf[idx] = by < (9.2 + (y - 62) * 0.14) ? 2 : 1;
    }
  }
  // Larger cute glossy eye (116, 68)
  const ex = 116, ey = 68;
  for (let y = ey - 11; y <= ey + 11; y++) {
    for (let x = ex - 11; x <= ex + 11; x++) {
      const r2 = (x - ex) ** 2 + (y - ey) ** 2;
      const lx = x - headLayer.ox, ly = y - headLayer.oy;
      if (lx < 0 || lx >= headLayer.w || ly < 0 || ly >= headLayer.h) continue;
      if (r2 <= 98) {
        headLayer.buf[ly * headLayer.w + lx] = r2 >= 68 ? 2 : r2 >= 40 ? 1 : 2;
      }
      if ((x - (ex - 2.3)) ** 2 + (y - (ey - 2.4)) ** 2 < 5.8) headLayer.buf[ly * headLayer.w + lx] = 1;
    }
  }
  headLayer.buf[(72 - headLayer.oy) * headLayer.w + (133 - headLayer.ox)] = 2;

  // 5. Near legs with rounded paddle toes
  const legsLayer = makeLayer(44, 78, 70, 44);
  const legShade = (x, y, d2, r2) => {
    if (d2 < r2 * 0.15 && x < 92) return 1;
    return bayer[y & 3][x & 3] < 9.5 ? 2 : 1;
  };
  bakeCapsule(legsLayer, 62, 86, 56, 102, 7.0, legShade);
  bakeCapsule(legsLayer, 56, 102, 62, 109, 5.2, legShade);
  bakeCapsule(legsLayer, 62, 108, 73, 108, 3.2, (x, y) => bayer[y & 3][x & 3] < 4 ? 2 : 1);
  bakeCapsule(legsLayer, 60, 110, 70, 114, 3.0, (x, y) => bayer[y & 3][x & 3] < 4 ? 2 : 1);
  bakeCapsule(legsLayer, 57, 110, 62, 116, 2.8, (x, y) => bayer[y & 3][x & 3] < 4 ? 2 : 1);
  bakeCapsule(legsLayer, 90, 86, 86, 103, 6.6, legShade);
  bakeCapsule(legsLayer, 86, 103, 94, 109, 4.9, legShade);
  bakeCapsule(legsLayer, 94, 107, 106, 106, 3.1, (x, y) => bayer[y & 3][x & 3] < 4 ? 2 : 1);
  bakeCapsule(legsLayer, 93, 109, 104, 113, 2.9, (x, y) => bayer[y & 3][x & 3] < 4 ? 2 : 1);
  bakeCapsule(legsLayer, 89, 110, 95, 116, 2.7, (x, y) => bayer[y & 3][x & 3] < 4 ? 2 : 1);

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function blitTail(wave) {
    const { ox, oy, w, h, buf } = tailLayer;
    for (let ly = 0; ly < h; ly++) {
      const py = oy + ly;
      const sx = Math.round(Math.max(0, 84 - py) * 0.14 * wave);
      const srcRow = ly * w, dstRow = py * size;
      for (let lx = 0; lx < w; lx++) {
        const v = buf[srcRow + lx];
        if (v) data[dstRow + ox + lx + sx] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  function blitStatic(layer) {
    const { ox, oy, w, h, buf } = layer;
    for (let ly = 0; ly < h; ly++) {
      const srcRow = ly * w, dstRow = (oy + ly) * size;
      for (let lx = 0; lx < w; lx++) {
        const v = buf[srcRow + lx];
        if (v) data[dstRow + ox + lx] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  function blitHead(angle) {
    const { ox, oy, w, h, buf } = headLayer;
    const cx = 92, cy = 83;
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let py = 46; py <= 106; py++) {
      const dy = py - cy, dstRow = py * size;
      for (let px = 84; px <= 146; px++) {
        const dx = px - cx;
        const lx = Math.round(c * dx + s * dy + cx - ox);
        const ly = Math.round(-s * dx + c * dy + cy - oy);
        if (lx >= 0 && lx < w && ly >= 0 && ly < h) {
          const v = buf[ly * w + lx];
          if (v) data[dstRow + px] = v === 2 ? BLACK : WHITE;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 44) + 44) % 44;
    data.fill(0);
    const lift = pulse(t, 3, 13, 20, 34);
    const wave = Math.sin(t * Math.PI / 22);
    blitTail(wave);
    blitStatic(farLayer);
    blitStatic(bodyLayer);
    blitHead(-0.14 * lift);
    blitStatic(legsLayer);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return newt_mono;
},
function(){
const divingbeetle_mono = (() => {
  // ゲンゴロウ　12fps・36コマ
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
  function makeLayer(ox, oy, w, h) {
    return { ox, oy, w, h, buf: new Uint8Array(w * h) };
  }
  function distSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    const t = l2 > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    const qx = px - (ax + dx * t), qy = py - (ay + dy * t);
    return qx * qx + qy * qy;
  }
  function bakeCapsule(layer, ax, ay, bx, by, r, shade) {
    const { ox, oy, w, h, buf } = layer;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - r - 2) - ox);
    const x1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx) + r + 2) - ox);
    const y0 = Math.max(0, Math.floor(Math.min(ay, by) - r - 2) - oy);
    const y1 = Math.min(h - 1, Math.ceil(Math.max(ay, by) + r + 2) - oy);
    const r2 = r * r, in2 = Math.max(0.4, r - 2.1) ** 2;
    for (let ly = y0; ly <= y1; ly++) {
      const y = oy + ly;
      for (let lx = x0; lx <= x1; lx++) {
        const x = ox + lx;
        const d2 = distSegSq(x, y, ax, ay, bx, by);
        if (d2 <= r2) {
          buf[ly * w + lx] = d2 >= in2 ? 2 : shade(x, y);
        }
      }
    }
  }

  // 1. Broad oar-like feathered hind swimming legs (symmetrical top & bottom)
  const paddleLayer = makeLayer(20, 12, 66, 132);
  for (const sgn of [-1, 1]) {
    bakeCapsule(paddleLayer, 74, 78 + sgn * 28, 68, 78 + sgn * 38, 4.6, (x, y) => bayer[y & 3][x & 3] < 6 ? 2 : 1);
    const bx0 = 68, by0 = 78 + sgn * 38;
    const bx1 = 42, by1 = 78 + sgn * 56;
    const dx = bx1 - bx0, dy = by1 - by0;
    const len = Math.sqrt(dx * dx + dy * dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy * sgn, ny = ux * sgn;
    for (let ly = 0; ly < paddleLayer.h; ly++) {
      const y = paddleLayer.oy + ly;
      if (sgn < 0 && y > 54) continue;
      if (sgn > 0 && y < 102) continue;
      for (let lx = 0; lx < paddleLayer.w; lx++) {
        const x = paddleLayer.ox + lx;
        const rx = x - bx0, ry = y - by0;
        const u = rx * ux + ry * uy;
        if (u < -4 || u > len + 6) continue;
        const v = rx * nx + ry * ny;
        const halfW = 4.2 + Math.sin(clamp(u / len, 0, 1) * Math.PI) * 5.8;
        const bristleZone = v < -halfW && v > -halfW - 7.8 && u > 2 && u < len + 3;
        const idx = ly * paddleLayer.w + lx;
        if (bristleZone) {
          if (Math.sin(u * 1.45) > 0.22 && (-v - halfW) < 6.8 * (u / len * 0.5 + 0.5)) {
            paddleLayer.buf[idx] = 2;
          }
          continue;
        }
        if (Math.abs(v) <= halfW) {
          if (Math.abs(v) >= halfW - 2.2 || u < -1.5 || u > len + 3.5) paddleLayer.buf[idx] = 2;
          else if (v > 0.6 && v < 2.6) paddleLayer.buf[idx] = 1;
          else paddleLayer.buf[idx] = bayer[y & 3][x & 3] < 9.5 ? 2 : 1;
        }
      }
    }
  }

  // 2. Small front & middle walking legs + delicate curved antennae
  const legsLayer = makeLayer(68, 22, 74, 112);
  const legDark = (x, y) => bayer[y & 3][x & 3] < 8.5 ? 2 : 1;
  for (const sgn of [-1, 1]) {
    bakeCapsule(legsLayer, 84, 78 + sgn * 28, 92, 78 + sgn * 44, 4.4, legDark);
    bakeCapsule(legsLayer, 92, 78 + sgn * 44, 86, 78 + sgn * 50, 3.0, legDark);
    bakeCapsule(legsLayer, 102, 78 + sgn * 26, 114, 78 + sgn * 38, 4.2, legDark);
    bakeCapsule(legsLayer, 114, 78 + sgn * 38, 122, 78 + sgn * 40, 2.7, legDark);
    bakeCapsule(legsLayer, 121, 78 + sgn * 10, 128, 78 + sgn * 17, 1.8, () => 2);
    bakeCapsule(legsLayer, 128, 78 + sgn * 17, 134, 78 + sgn * 20, 1.5, () => 2);
  }

  // 3. Sleek oval beetle shell framed by crisp bright yellow margin + gleaming lacquer highlights
  const cx = 74, cy = 78;
  const rx = 47, ry = 35;
  const bodyLayer = makeLayer(20, 36, 114, 84);
  for (let ly = 0; ly < bodyLayer.h; ly++) {
    const y = bodyLayer.oy + ly;
    for (let lx = 0; lx < bodyLayer.w; lx++) {
      const x = bodyLayer.ox + lx;
      const tx = (x - cx) / rx;
      const headTaper = tx > 0.35 ? 1 - (tx - 0.35) * 0.24 : 1;
      const ty = (y - cy) / (ry * headTaper);
      const q = tx * tx + ty * ty;
      const hx = (x - 116) / 14, hy = (y - cy) / 18;
      const hq = hx * hx + hy * hy;
      if (q > 1.0 && hq > 1.0) continue;

      const dEdge = Math.max(q <= 1 ? (1 - Math.sqrt(q)) * 38 : 0, hq <= 1 ? (1 - Math.sqrt(hq)) * 16 : 0);
      const by = bayer[y & 3][x & 3];
      const idx = ly * bodyLayer.w + lx;

      if (dEdge < 2.7) { bodyLayer.buf[idx] = 2; continue; }

      if (x > 113) {
        const eyD1 = (x - 120) ** 2 + (y - (cy - 10)) ** 2;
        const eyD2 = (x - 120) ** 2 + (y - (cy + 10)) ** 2;
        if (eyD1 < 22 || eyD2 < 22) {
          bodyLayer.buf[idx] = (eyD1 < 3.5 || eyD2 < 3.5) ? 1 : 2;
          continue;
        }
        if (x > 125 && Math.abs(y - cy) < 5) {
          bodyLayer.buf[idx] = by < 3.2 ? 2 : 1;
          continue;
        }
        bodyLayer.buf[idx] = (y < cy - 3 && by < 6) ? 1 : (by < 11 ? 2 : 1);
        continue;
      }

      const rimW = x < 96 ? 8.4 : 7.0;
      if (dEdge < rimW && x < 114) {
        bodyLayer.buf[idx] = dEdge > rimW - 1.5 ? 2 : (by < (y > 97 ? 1.5 : 0.3) ? 2 : 1);
        continue;
      }

      const collarX = 95 - (y - cy) * (y - cy) * 0.008;
      if (Math.abs(x - collarX) < 1.2) { bodyLayer.buf[idx] = 2; continue; }
      if (x > collarX + 1.2 && x < collarX + 3.4 && y < cy) { bodyLayer.buf[idx] = 1; continue; }

      if (x < collarX) {
        const seamY = cy + 1.5 + Math.sin((x - 36) / 60 * Math.PI) * 1.2;
        if (Math.abs(y - seamY) < 1.1) { bodyLayer.buf[idx] = 2; continue; }
      }

      // Bold crisp arched dome reflection across upper-left shell (solid pure white lacquer glint!)
      const sp1 = ((x - 56) / 21) ** 2 + ((y - 62) / 6.2) ** 2;
      if (sp1 < 0.72 && x < collarX - 3 && y < cy - 4) { bodyLayer.buf[idx] = 1; continue; }
      // Secondary crisp droplet glint behind main highlight
      const spD = ((x - 42) / 5.5) ** 2 + ((y - 70) / 3.5) ** 2;
      if (spD < 0.9) { bodyLayer.buf[idx] = 1; continue; }
      // Bright crescent highlight on upper prothorax collar
      const sp2 = ((x - 103) / 6.5) ** 2 + ((y - 63) / 4.2) ** 2;
      if (sp2 < 0.78) { bodyLayer.buf[idx] = 1; continue; }
      // Crisp lower specular bounce rim
      if (y > cy + 14 && y < cy + 19 && x > 46 && x < 84 && dEdge > rimW + 2 && dEdge < rimW + 6.0) {
        bodyLayer.buf[idx] = by < 1.8 ? 2 : 1;
        continue;
      }

      let density = 10.6 + (y - cy) * 0.08;
      if (x < collarX && (Math.abs(y - cy) % 8) === 0) density += 2.0;
      if (y < cy - 8) density -= 1.8;
      bodyLayer.buf[idx] = by < density ? 2 : 1;
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function blitStatic(layer, dx) {
    const { ox, oy, w, h, buf } = layer;
    for (let ly = 0; ly < h; ly++) {
      const srcRow = ly * w, dstRow = (oy + ly) * size;
      for (let lx = 0; lx < w; lx++) {
        const v = buf[srcRow + lx];
        if (v) data[dstRow + ox + lx + dx] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  function blitPaddles(swim, drift) {
    const { ox, oy, w, h, buf } = paddleLayer;
    for (let ly = 0; ly < h; ly++) {
      const py = oy + ly;
      const distOut = Math.max(0, Math.abs(py - cy) - 28);
      const sx = Math.round(distOut * 0.42 * (1 - 2 * swim)) + drift;
      const srcRow = ly * w, dstRow = py * size;
      for (let lx = 0; lx < w; lx++) {
        const v = buf[srcRow + lx];
        if (v) data[dstRow + ox + lx + sx] = v === 2 ? BLACK : WHITE;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 36) + 36) % 36;
    data.fill(0);
    const swim = pulse(t, 3, 12, 15, 31);
    const drift = Math.round(4 * swim);
    blitStatic(legsLayer, drift);
    blitPaddles(swim, drift);
    blitStatic(bodyLayer, drift);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return divingbeetle_mono;
}
]);
