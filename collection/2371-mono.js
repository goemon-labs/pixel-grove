window.pixelBatch("2371-mono",[
function(){
const modalpopup_mono = (() => {
  // ポップアップ窓　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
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

  function roundRectD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  // Static dimmed rear backdrop frame (x=16..139, y=20..135 -> 124px = 79.5% occ)
  const bx0 = 16, by0 = 20, bx1 = 139, by1 = 135;
  const base = new Uint8Array(S * S);
  for (let y = by0; y <= by1; y++) {
    for (let x = bx0; x <= bx1; x++) {
      const d = roundRectD(x, y, bx0, by0, bx1, by1, 11);
      if (d > 0) continue;
      const bv = bayer[y & 3][x & 3];
      let v = bv < 4.5 ? 2 : 1; // airy dimmed backdrop
      if (d > -2.5) v = 2;
      else if (y >= by0 + 4 && y <= by0 + 14 && x >= bx0 + 4 && x <= bx1 - 4) v = bv < 8 ? 2 : 1;
      else if ((y >= 46 && y <= 50 || y >= 112 && y <= 116) && x >= 27 && x <= 74) v = 1;
      base[y * S + x] = v;
    }
  }

  const buf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pop = 0.5 + 0.5 * Math.cos(ph);
    buf.set(base);

    const hw = Math.round(37 + pop * 10); // width 74..94
    const hh = Math.round(28 + pop * 8);  // height 56..72
    const mx0 = 78 - hw, mx1 = 77 + hw;
    const my0 = 78 - hh, my1 = 77 + hh;

    // Bold Mac-style offset drop shadow beneath modal
    const sh = Math.round(5 + pop * 5);
    for (let y = my0 + sh; y <= my1 + sh; y++) {
      for (let x = mx0 + sh; x <= mx1 + sh; x++) {
        if (x <= bx0 + 2 || x >= bx1 - 2 || y <= by0 + 2 || y >= by1 - 2) continue;
        if (roundRectD(x, y, mx0 + sh, my0 + sh, mx1 + sh, my1 + sh, 9) <= 0) {
          buf[y * S + x] = bayer[y & 3][x & 3] < 13 ? 2 : 1;
        }
      }
    }

    // Crisp foreground white modal with Classic Mac engraved title bar
    const hdrBot = my0 + 18;
    for (let y = my0; y <= my1; y++) {
      for (let x = mx0; x <= mx1; x++) {
        const d = roundRectD(x, y, mx0, my0, mx1, my1, 9);
        if (d > 0) continue;
        const bv = bayer[y & 3][x & 3];
        if (d > -2.8) {
          buf[y * S + x] = 2;
          continue;
        }
        let v = 1;
        if (y <= hdrBot) {
          if (y === hdrBot || y === hdrBot - 1) v = 2;
          else if (y <= my0 + 4) v = 1;
          else v = ((y & 1) === 0) ? 1 : (bv < 11 ? 2 : 1); // Classic Mac horizontal pinstripe header
          if (y <= my0 + 6 && y >= my0 + 4) v = 2;
        } else {
          if (y >= my1 - 5) v = bv < 8 ? 2 : 1;
          else if (x >= mx1 - 3) v = bv < 4 ? 2 : 1;
          // Abstract horizontal content lines + bottom action button pill (no text)
          const rY = y - hdrBot;
          if (rY >= 9 && rY <= 14 && x >= mx0 + 12 && x <= mx1 - 14) v = bv < 7 ? 2 : 1;
          else if (rY >= 20 && rY <= 25 && x >= mx0 + 12 && x <= mx1 - 28) v = bv < 5 ? 2 : 1;
          else if (roundRectD(x, y, mx1 - 32, my1 - 18, mx1 - 12, my1 - 10, 3) <= 0) {
            v = (y <= my1 - 16 || x <= mx1 - 30) ? 2 : (bv < 11 ? 2 : 1);
          }
        }
        buf[y * S + x] = v;
      }
    }

    // Small glowing dot at upper-right of modal header
    const dxC = mx1 - 10, dyC = my0 + 10;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.0) buf[(dyC + dy) * S + (dxC + dx)] = d > 2.6 ? 2 : 1;
      }
    }
    if (pop > 0.65) {
      buf[(dyC - 5) * S + dxC] = 1;
      buf[dyC * S + (dxC + 5)] = 1;
    }

    for (let i = 0; i < S * S; i++) {
      const p = buf[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return modalpopup_mono;
},
function(){
const tooltipbubble_mono = (() => {
  // 補足ツールチップ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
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

  function roundRectD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }

  const buf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.56) % 1;
    buf.fill(0);

    let flt = 0, bar1 = 0, bar2 = 0;
    if (u < 0.25) {
      flt = ease(u / 0.25);
      bar1 = ease((u - 0.08) / 0.16);
    } else if (u < 0.72) {
      flt = 1 + Math.sin(((u - 0.25) / 0.47) * Math.PI) * 0.2;
      bar1 = 1;
      bar2 = ease((u - 0.26) / 0.18);
    } else {
      const k = 1 - ease((u - 0.72) / 0.28);
      flt = k; bar1 = k; bar2 = k;
    }

    const lift = Math.round(flt * 12.5);
    const x0 = 18, x1 = 137; // 120px = 76.9% occ
    const y0 = 41 - lift;
    const y1 = 96 - lift;

    // Ground contact shadow ellipse below tail tip
    const shRx = Math.round(21 - flt * 5.5);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -shRx; dx <= shRx; dx++) {
        const nd = Math.hypot(dx / shRx, dy / 3.4);
        if (nd <= 1.0 && bayer[(125 + dy) & 3][(78 + dx) & 3] < (nd < 0.6 ? 9 : 4)) {
          buf[(125 + dy) * S + (78 + dx)] = 2;
        }
      }
    }

    // Main horizontal rounded bubble
    for (let y = y0 - 3; y <= y1 + 3; y++) {
      for (let x = x0 - 3; x <= x1 + 3; x++) {
        const d = roundRectD(x, y, x0, y0, x1, y1, 13.5);
        if (d > 2.8) continue;
        if (d > -0.2) { buf[y * S + x] = 2; continue; }
        const bv = bayer[y & 3][x & 3];
        let v = bv < 12 ? 2 : 1; // dark engraved navy tooltip
        if (d > -5.2 && (y < y0 + 20 || x < x0 + 20)) v = 1; // crisp white inner highlight
        else if (y >= y1 - 7) v = 2;
        else if (y >= y1 - 9 && x >= x0 + 14 && x <= x1 - 14) v = 1;
        buf[y * S + x] = v;
      }
    }

    // Centered downward triangular tail foot seamlessly joined
    for (let dy = -2; dy <= 18; dy++) {
      const hw = Math.max(0, Math.round((18 - dy) * 0.90));
      const py = y1 + dy;
      for (let dx = -hw - 2; dx <= hw + 2; dx++) {
        if (dy < 0 && Math.abs(dx) > hw) continue;
        const border = Math.abs(dx) >= hw - 1 || dy >= 16;
        if (border) buf[py * S + (78 + dx)] = 2;
        else buf[py * S + (78 + dx)] = bayer[py & 3][(78 + dx) & 3] < (dx > 0 ? 14 : 11) ? 2 : 1;
      }
    }

    // Two crisp white horizontal bars wiping left -> right
    const w1 = Math.round(82 * bar1);
    if (w1 >= 7) {
      const b1y = y0 + 16;
      for (let y = b1y; y <= b1y + 8; y++) {
        for (let x = 37; x < 37 + w1; x++) {
          if (roundRectD(x, y, 37, b1y, 37 + w1 - 1, b1y + 8, 3.2) <= 0) {
            buf[y * S + x] = y >= b1y + 7 ? (bayer[y & 3][x & 3] < 7 ? 2 : 1) : 1;
          }
        }
      }
    }
    const w2 = Math.round(55 * bar2);
    if (w2 >= 7) {
      const b2y = y0 + 32;
      for (let y = b2y; y <= b2y + 8; y++) {
        for (let x = 37; x < 37 + w2; x++) {
          if (roundRectD(x, y, 37, b2y, 37 + w2 - 1, b2y + 8, 3.2) <= 0) {
            buf[y * S + x] = y >= b2y + 7 ? (bayer[y & 3][x & 3] < 8 ? 2 : 1) : 1;
          }
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const p = buf[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tooltipbubble_mono;
},
function(){
const chipbadge_mono = (() => {
  // タグチップ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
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

  function capsuleD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  // Wide aqua capsule (x=16..139, y=50..105 -> 124px = 79.5% occ)
  const x0 = 16, y0 = 50, x1 = 139, y1 = 105, rad = 27.5;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweep = -26 + (((t / N) + 0.35) % 1) * 218;
    data.fill(0);

    for (let y = y0 - 3; y <= y1 + 3; y++) {
      for (let x = x0 - 3; x <= x1 + 3; x++) {
        const d = capsuleD(x, y, x0, y0, x1, y1, rad);
        if (d > 2.8) continue;
        const idx = y * S + x;
        if (d > -0.2) {
          data[idx] = BLACK;
          continue;
        }
        const bv = bayer[y & 3][x & 3];
        let v = bv < 7.5 ? 2 : 1; // crisp mid-tone engraved capsule
        if (y >= y1 - 8) v = 2; // bold bottom lip shadow
        else if (y <= y0 + 5) v = 1; // crisp white top specular rim
        else if (y <= y0 + 8 && x >= x0 + 18 && x <= x1 - 18) v = bv < 2.2 ? 2 : 1;

        // Subtle blank label stripe in middle
        if (y >= 73 && y <= 82 && x >= 60 && x <= 95) {
          v = (y === 82 || y === 73) ? 2 : 1;
        }

        // Diagonal white light streak gliding left -> right
        const sd = Math.abs((x + (y - 77) * 0.45) - sweep);
        if (sd < 7.0) {
          v = 1;
        } else if (sd < 14.0 && bv < 2.0) {
          v = 1;
        }

        // Left-end round dot indicator
        const dd = Math.hypot(x - 42, y - 77.5);
        if (dd <= 12.2) {
          v = dd > 8.6 ? 2 : 1;
        }

        // Right-end crisp white × button with dark ink halo
        const rx = x - 112, ry = y - 77.5;
        if (Math.abs(rx) <= 11.5 && Math.abs(ry) <= 11.5) {
          const d1 = Math.abs(rx - ry);
          const d2 = Math.abs(rx + ry);
          if (d1 < 3.0 || d2 < 3.0) v = 1;
          else if (d1 < 5.2 || d2 < 5.2) v = 2;
        }

        data[idx] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chipbadge_mono;
},
function(){
const stepperbar_mono = (() => {
  // ステップ進行　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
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

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  const cxList = [32, 78, 124]; // r=17.5 -> 14..141 = 128px (82.1% occ)
  const cy = 78;
  const rad = 17.5;
  const buf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.44) % 1;
    buf.fill(0);

    const done0 = u >= 0.08 && u < 0.90;
    const bar0 = Math.max(0, Math.min(1, (u - 0.16) / 0.16));
    const done1 = u >= 0.34 && u < 0.90;
    const bar1 = Math.max(0, Math.min(1, (u - 0.42) / 0.16));
    const done2 = u >= 0.60 && u < 0.90;
    const clear = u >= 0.90;
    const allFlash = u >= 0.64 && u <= 0.80;

    // Connecting horizontal tracks
    const links = [
      { x0: 47, x1: 63, p: clear ? 0 : bar0 },
      { x0: 93, x1: 109, p: clear ? 0 : bar1 }
    ];
    for (const lk of links) {
      const litEnd = lk.x0 + lk.p * (lk.x1 - lk.x0);
      for (let y = cy - 7; y <= cy + 7; y++) {
        for (let x = lk.x0; x <= lk.x1; x++) {
          if (y <= cy - 5 || y >= cy + 5) { buf[y * S + x] = 2; continue; }
          const lit = x <= litEnd && lk.p > 0.02;
          buf[y * S + x] = lit ? 1 : (bayer[y & 3][x & 3] < 10 ? 2 : 1);
        }
      }
    }

    // Three circular step badges (no digits!)
    const states = [done0, done1, done2];
    for (let i = 0; i < 3; i++) {
      const cx = cxList[i];
      const ok = states[i];
      for (let dy = -21; dy <= 21; dy++) {
        for (let dx = -21; dx <= 21; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad + 2.8) continue;
          const px = cx + dx, py = cy + dy;
          if (d > rad) {
            buf[py * S + px] = 2;
            continue;
          }
          const bv = bayer[py & 3][px & 3];
          if (ok) {
            // Completed: crisp bright white circle with thick border + bold black checkmark
            let v = allFlash ? 1 : ((dx > 4 || dy > 5) ? (bv < 4 ? 2 : 1) : 1);
            if (d > rad - 2.6 && !allFlash) v = 2;
            const ck = Math.min(
              distSeg(px, py, cx - 8.2, cy + 0.5, cx - 2.2, cy + 6.5),
              distSeg(px, py, cx - 2.2, cy + 6.5, cx + 8.8, cy - 5.5)
            );
            if (ck <= 3.0 && d <= rad - 3.5) v = 2;
            buf[py * S + px] = v;
          } else {
            // Pending: rich dark engraved orb with crisp white top-left glint & center pip
            let v = bv < 10.5 ? 2 : 1;
            if (dx < -4 && dy < -4) v = bv < 4 ? 2 : 1;
            if (d <= 5.2) v = d > 3.2 ? 2 : 1;
            buf[py * S + px] = v;
          }
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const p = buf[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stepperbar_mono;
},
function(){
const dragcard_mono = (() => {
  // カード移動　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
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

  function roundRectD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const lift = 0.5 + 0.5 * Math.cos(ph);
    data.fill(0);

    const w = 101, h = 64;
    const baseX = 21, baseY = 53;
    const ox = baseX + Math.round(lift * 14);
    const oy = baseY - Math.round(lift * 14);

    // 1. Anchored drop shadow that darkens as the card floats up-right
    const sx0 = baseX + Math.round(lift * 5);
    const sy0 = baseY + Math.round(5 + lift * 5);
    const sx1 = sx0 + w - 1, sy1 = sy0 + h - 1;
    const shDensity = 6.5 + lift * 8.5;
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        if (roundRectD(x, y, sx0, sy0, sx1, sy1, 13) <= 0) {
          if (bayer[y & 3][x & 3] < shDensity) data[y * S + x] = BLACK;
        }
      }
    }

    // 2. Crisp floating white rounded card (loop bbox ~21..136 = 74.4% occ)
    const cx1 = ox + w - 1, cy1 = oy + h - 1;
    for (let y = oy - 3; y <= cy1 + 3; y++) {
      for (let x = ox - 3; x <= cx1 + 3; x++) {
        const d = roundRectD(x, y, ox, oy, cx1, cy1, 13);
        if (d > 2.8) continue;
        const idx = y * S + x;
        if (d > -0.2) { data[idx] = BLACK; continue; }
        const bv = bayer[y & 3][x & 3];
        let v = 1;
        if (y >= cy1 - 5) v = bv < 9 ? 2 : 1;
        else if (x >= cx1 - 3) v = bv < 4 ? 2 : 1;

        // Engraved accent header bar + lighter secondary placeholder bar
        if (roundRectD(x, y, ox + 37, oy + 16, ox + 85, oy + 26, 3.5) <= 0) {
          v = (y <= oy + 18) ? 2 : (bv < 11 ? 2 : 1);
          if (y === oy + 20) v = 1;
        } else if (roundRectD(x, y, ox + 37, oy + 34, ox + 71, oy + 42, 3.5) <= 0) {
          v = bv < 5.5 ? 2 : 1;
        }

        // Left 6-dot drag grip handle (2 cols x 3 rows)
        for (let r = 0; r < 3; r++) {
          for (let cCol = 0; cCol < 2; cCol++) {
            const gx = ox + 16 + cCol * 11;
            const gy = oy + 18 + r * 14;
            if (Math.hypot(x - gx, y - gy) <= 3.6) v = 2;
          }
        }

        data[idx] = v === 2 ? BLACK : WHITE;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dragcard_mono;
},
function(){
const minipc_mono = (() => {
  // ミニPC　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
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

  function roundRectD(x, y, x0, y0, x1, y1, r) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const hw = (x1 - x0) * 0.5, hh = (y1 - y0) * 0.5;
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  // Static anodized aluminum mini desktop PC (x=18..137 -> 120px = 76.9% occ)
  const base = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const x0 = 18, x1 = 137;
  const topY0 = 41, topY1 = 83, topR = 18;
  const wallH = 28;

  // Rubber foot bottom skirt
  for (let y = topY1 + wallH - 5; y <= topY1 + wallH + 4; y++) {
    for (let x = x0 + 7; x <= x1 - 7; x++) {
      if (roundRectD(x, y, x0 + 7, topY0 + wallH - 5, x1 - 7, topY1 + wallH + 3, 14) <= 0) {
        base[y * S + x] = 2;
      }
    }
  }
  // Vertical brushed silver front & side wall (single clean pass, no outline overwrite!)
  for (let y = topY0 + 14; y <= topY1 + wallH; y++) {
    for (let x = x0; x <= x1; x++) {
      if (roundRectD(x, y, x0, topY0 + wallH, x1, topY1 + wallH, topR) > 0 &&
          roundRectD(x, y, x0, topY0 + 14, x1, topY1 + 14, topR) > 0 &&
          y > topY1 + 14 && y < topY0 + wallH) {
        continue;
      }
      const inBottom = roundRectD(x, y, x0, topY0 + wallH, x1, topY1 + wallH, topR) <= 0;
      const inMid = (y >= topY0 + topR && y <= topY1 + wallH - topR);
      if (!inBottom && !inMid) continue;
      const bv = bayer[y & 3][x & 3];
      let density = 4.5;
      if (y >= topY1 + wallH - 4) density = 8.5; // crisp lower aluminum lip
      else if (x < x0 + 18) density = 2.0; // bright left curve highlight
      else if (x > x1 - 20) density = 7.8; // shaded right side curve
      else if (y > topY1 + 12) density = 5.4;
      base[y * S + x] = bv < density ? 2 : 1;
    }
  }
  // Top crisp brushed aluminum lid
  for (let y = topY0; y <= topY1; y++) {
    for (let x = x0; x <= x1; x++) {
      const d = roundRectD(x, y, x0, topY0, x1, topY1, topR);
      if (d > 0) continue;
      if (d > -2.6) {
        base[y * S + x] = y > 62 ? 1 : 2; // bright crisp front edge catch-light, dark rear lip
      } else {
        const bv = bayer[y & 3][x & 3];
        const diag = (x - x0) + (y - topY0) * 1.5;
        let density = 1.6;
        if (diag > 58 && diag < 86) density = 0.0; // diagonal specular sweep
        else if (diag > 125) density = 3.8;
        base[y * S + x] = bv < density ? 2 : 1;
      }
    }
  }
  // Crisp thin bevel line under top front edge
  for (let x = x0 + topR; x <= x1 - topR; x++) {
    base[(topY1 + 1) * S + x] = 1;
    base[(topY1 + 2) * S + x] = 2;
  }
  // Front crisp horizontal cooling vent slot
  for (let x = 34; x <= 101; x++) {
    base[94 * S + x] = 2;
    base[95 * S + x] = 2;
    base[96 * S + x] = 2;
    base[97 * S + x] = 2;
    base[98 * S + x] = 2;
    base[99 * S + x] = 1;
  }

  const buf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const breath = 0.5 + 0.5 * Math.cos((t / N) * Math.PI * 2);
    buf.set(base);

    // Breathing pulsing LED indicator beside vent slot (cx=115, cy=96)
    const cx = 115, cy = 96;
    const r = 3.2 + breath * 2.2;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r + 1.8) {
          buf[(cy + dy) * S + (cx + dx)] = d > r - 0.5 ? 2 : 1;
        }
      }
    }
    if (breath > 0.55) {
      const sr = breath > 0.8 ? 8 : 6;
      buf[cy * S + cx - sr] = 1; buf[cy * S + cx + sr] = 1;
      buf[(cy - sr) * S + cx] = 1; buf[(cy + sr) * S + cx] = 1;
    }

    // Crisp 3px outer silhouette outline
    out.set(buf);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (buf[idx]) continue;
        if (buf[idx - 1] || buf[idx + 1] || buf[idx - S] || buf[idx + S] ||
            buf[idx - 2] || buf[idx + 2] || buf[idx - S * 2] || buf[idx + S * 2]) {
          out[idx] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const p = out[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return minipc_mono;
},
function(){
const dualmonitor_mono = (() => {
  // デュアルモニター　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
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

  // Two inward-angled wide dark-bezel monitors + silver central stand (x=14..141 -> 128px = 82.1% occ)
  const buf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const leftAct = Math.cos(ph) >= 0;
    const rightAct = !leftAct;
    buf.fill(0);

    // 1. Silver stand column & pedestal foot
    for (let y = 85; y <= 119; y++) {
      for (let x = 71; x <= 84; x++) {
        buf[y * S + x] = (x <= 73 || x >= 82) ? 2 : (x <= 76 ? 1 : (bayer[y & 3][x & 3] < 6 ? 2 : 1));
      }
    }
    for (let y = 115; y <= 125; y++) {
      const hw = y <= 118 ? 23 : 28;
      for (let x = 78 - hw; x <= 77 + hw; x++) {
        const border = y <= 116 || y >= 124 || Math.abs(x - 77.5) >= hw - 2;
        buf[y * S + x] = border ? 2 : (y <= 119 ? 1 : (bayer[y & 3][x & 3] < 8 ? 2 : 1));
      }
    }
    // Cross-bar behind seam
    for (let y = 66; y <= 76; y++) {
      for (let x = 64; x <= 91; x++) buf[y * S + x] = 2;
    }

    // 2. Left angled monitor (x=14..74)
    for (let x = 14; x <= 74; x++) {
      const f = (x - 14) / 60;
      const yTop = Math.round(39 + f * 7);
      const yBot = Math.round(97 - f * 3.5);
      for (let y = yTop - 2; y <= yBot + 2; y++) {
        const onBezel = x <= 16 || x >= 72 || y <= yTop || y >= yBot;
        if (onBezel) {
          buf[y * S + x] = (y === yTop + 1 && x > 16 && x < 72) ? 1 : 2;
          continue;
        }
        const sx0 = 21, sx1 = 67, sy0 = yTop + 7, sy1 = yBot - 9;
        if (x >= sx0 && x <= sx1 && y >= sy0 && y <= sy1) {
          const bv = bayer[y & 3][x & 3];
          let v = 2; // crisp deep black screen glass
          const lx = x - sx0, ly = y - sy0;
          // Crisp wireframe workspace panes (white when active, stippled gray when idle)
          const paneV = leftAct ? 1 : (bv < 9 ? 2 : 1);
          if (lx >= 4 && lx <= 40 && ly >= 4 && ly <= 32) {
            if (ly <= 10) v = paneV;
            else if (lx === 4 || lx === 5 || lx === 39 || lx === 40 || ly === 31 || ly === 32) v = paneV;
            else if (ly >= 15 && ly <= 17 && lx >= 9 && lx <= 31) v = paneV;
            else if (ly >= 22 && ly <= 24 && lx >= 9 && lx <= 24) v = paneV;
          }
          if (lx >= 28 && lx <= 43 && ly >= 18 && ly <= 34) {
            if (ly <= 21 || lx === 28 || lx === 43 || ly === 34) v = leftAct ? 1 : paneV;
          }
          buf[y * S + x] = v;
        } else {
          buf[y * S + x] = 2;
        }
      }
    }

    // 3. Right angled monitor (x=81..141)
    for (let x = 81; x <= 141; x++) {
      const f = (141 - x) / 60;
      const yTop = Math.round(39 + f * 7);
      const yBot = Math.round(97 - f * 3.5);
      for (let y = yTop - 2; y <= yBot + 2; y++) {
        const onBezel = x <= 83 || x >= 139 || y <= yTop || y >= yBot;
        if (onBezel) {
          buf[y * S + x] = (y === yTop + 1 && x > 83 && x < 139) ? 1 : 2;
          continue;
        }
        const sx0 = 88, sx1 = 134, sy0 = yTop + 7, sy1 = yBot - 9;
        if (x >= sx0 && x <= sx1 && y >= sy0 && y <= sy1) {
          const bv = bayer[y & 3][x & 3];
          let v = 2;
          const rx = x - sx0;
          const midY = (sy0 + sy1) * 0.5;
          const wY = midY + Math.sin(rx * 0.23 - ph * 2) * (rightAct ? 11.5 : 8.0);
          const dist = Math.abs(y - wY);
          if (dist < (rightAct ? 2.4 : 1.9)) v = rightAct ? 1 : (bv < 2.5 ? 2 : 1);
          else if (Math.abs(y - midY) < 0.8 && (rx % 4 < 2)) v = 1;
          buf[y * S + x] = v;
        } else {
          buf[y * S + x] = 2;
        }
      }
    }

    // Power LEDs on bottom bezels
    for (let dx = -1; dx <= 1; dx++) {
      buf[93 * S + 44 + dx] = leftAct ? 1 : 2;
      buf[93 * S + 111 + dx] = rightAct ? 1 : 2;
    }

    for (let i = 0; i < S * S; i++) {
      const p = buf[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dualmonitor_mono;
},
function(){
const mechkeyboard_mono = (() => {
  // メカニカルキーボード　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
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

  // Compact oblique mechanical keyboard (y=41..115, bottom width 14..141 = 128px = 82.1% occ)
  function rowSpan(y) {
    const f = Math.max(0, Math.min(1, (y - 44) / 57));
    return [Math.round(23 - f * 9), Math.round(132 + f * 9)];
  }

  const rows = [
    [49, 58, [[0, 0.14, 2], [0.16, 0.27, 0], [0.29, 0.40, 0], [0.42, 0.53, 0], [0.55, 0.66, 0], [0.68, 0.79, 0], [0.81, 1.0, 1]]],
    [62, 71, [[0, 0.16, 1], [0.18, 0.29, 0], [0.31, 0.42, 0], [0.44, 0.55, 0], [0.57, 0.68, 0], [0.70, 0.81, 0], [0.83, 1.0, 2]]],
    [75, 84, [[0, 0.20, 1], [0.22, 0.33, 0], [0.35, 0.46, 0], [0.48, 0.59, 0], [0.61, 0.72, 0], [0.74, 1.0, 2]]],
    [88, 97, [[0, 0.16, 1], [0.18, 0.30, 1], [0.32, 0.70, 0], [0.72, 0.85, 1], [0.87, 1.0, 1]]]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const waveX = 14 + (t / N) * 128;
    data.fill(0);

    // 1. Dark beveled casing deck + animated backlight wave peeking through key gaps
    for (let y = 41; y <= 115; y++) {
      const [lx, rx] = rowSpan(Math.min(y, 101));
      for (let x = lx - 3; x <= rx + 3; x++) {
        const idx = y * S + x;
        const bv = bayer[y & 3][x & 3];
        if (y <= 43 || y >= 113 || x <= lx - 1 || x >= rx + 1) {
          data[idx] = BLACK;
        } else if (y >= 102) {
          data[idx] = (y === 103) ? WHITE : (bv < (y >= 108 ? 14 : 11) ? BLACK : WHITE);
        } else if (y === 44) {
          data[idx] = WHITE;
        } else {
          // Animated glowing backlight ribbon passing horizontally across deck plate
          let dist = Math.abs(x - waveX);
          dist = Math.min(dist, 128 - dist);
          const lit = dist < 18;
          const border = x < lx + 4 || x > rx - 4 || y === 45 || y === 101;
          if (border) data[idx] = bv < 12 ? BLACK : WHITE;
          else data[idx] = lit ? WHITE : (bv < 13 ? BLACK : WHITE);
        }
      }
    }

    // 2. Sculpted 3D color-coded keycaps (0=gray/white, 1=navy/dark, 2=orange/striped)
    for (const [ky0, ky1, keys] of rows) {
      for (const [fs, fe, theme] of keys) {
        for (let y = ky0; y <= ky1; y++) {
          const [rl, rr] = rowSpan(y);
          const span = (rr - rl) - 10;
          const kx0 = Math.round(rl + 5 + fs * span);
          const kx1 = Math.round(rl + 5 + fe * span);
          for (let x = kx0; x <= kx1; x++) {
            const idx = y * S + x;
            const bv = bayer[y & 3][x & 3];
            if (y === ky1 || x === kx1) {
              data[idx] = BLACK;
            } else if (y === ky0 || x === kx0) {
              data[idx] = WHITE;
            } else if (theme === 0) {
              // Classic crisp pale gray/white alpha keycaps
              data[idx] = bv < 2.2 ? BLACK : WHITE;
            } else if (theme === 1) {
              // Deep dark navy modifier keycaps
              data[idx] = bv < 11.5 ? BLACK : WHITE;
            } else {
              // Accent orange keycaps (crisp diagonal woodcut hatch)
              data[idx] = (((x + y) & 2) === 0) ? WHITE : BLACK;
            }
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mechkeyboard_mono;
},
function(){
const trackball_mono = (() => {
  // トラックボール　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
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

  // Static sculpted dark ergonomic body + socket bezel (x=18..137 -> 120px = 76.9% occ)
  const base = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  for (let y = 55; y <= 122; y++) {
    for (let x = 18; x <= 137; x++) {
      const nx = (x - 78) / 59.5;
      const ny = (y - 91) / 32;
      const arch = ny + (nx > 0 ? nx * nx * 0.28 : nx * nx * 0.14);
      const flatBot = y <= 116 - Math.max(0, Math.abs(x - 78) - 46) * 0.5;
      if (!flatBot) continue;
      const topCurve = 57 + Math.pow((x - 66) / 64, 2) * 32 + (x > 91 ? (x - 91) * 0.35 : 0);
      if (y < topCurve) continue;
      if (Math.hypot(nx, arch) > 1.04 && y > 80) continue;

      const bv = bayer[y & 3][x & 3];
      let v = bv < 11.5 ? 2 : 1; // matte-black ergonomic housing
      if (y >= 110) v = 2;
      else if (y < topCurve + 5.0) v = 1; // crisp white curved rim specular
      else if (y < topCurve + 10.0) v = bv < 6.5 ? 2 : 1;
      else if (x > 119) v = 2;
      // Split front button seam
      if (x >= 100 && x <= 128 && Math.abs(y - (91 + (x - 100) * 0.32)) < 1.6) v = 2;
      base[y * S + x] = v;
    }
  }

  // Dark socket bezel cradling the big rotating trackball
  const bx = 64, by = 66, br = 28.0;
  for (let dy = -32; dy <= 32; dy++) {
    for (let dx = -32; dx <= 32; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= br + 3.6 && d >= br - 1.0) {
        base[(by + dy) * S + (bx + dx)] = 2;
      }
    }
  }

  const buf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const ledPulse = Math.max(0, Math.sin(ph - 0.8));
    buf.set(base);

    // Large glossy rotating sphere with engraved moving meridian bands
    for (let dy = -29; dy <= 29; dy++) {
      for (let dx = -29; dx <= 29; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > br) continue;
        const px = bx + dx, py = by + dy;
        const nx = dx / br, ny = dy / br;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const bv = bayer[py & 3][px & 3];

        // 3D sphere shading from upper-left
        const lit = -(nx * 0.55 + ny * 0.65) + nz * 0.45;
        let density = 10.5 - lit * 8.5;

        // Rotating bold meridian/glint pattern so spin is super crisp & readable in 1-bit!
        const ang = Math.atan2(nx, nz) + ph;
        const lat = Math.asin(Math.max(-1, Math.min(1, ny)));
        const band = Math.sin(ang * 2) * Math.cos(lat * 2.2);
        if (band > 0.62) density -= 4.8;
        else if (band < -0.68) density += 4.8;

        // Crisp fixed curved specular highlight top-left
        if (Math.hypot(nx + 0.36, ny + 0.38) < 0.24 || Math.hypot(nx + 0.20, ny + 0.54) < 0.14) {
          buf[py * S + px] = 1;
        } else {
          buf[py * S + px] = bv < density ? 2 : 1;
        }
      }
    }

    // Small front nose LED indicator blinking brightly pure white
    const lx = 115, ly = 101;
    const lr = ledPulse > 0.45 ? 4.2 : 2.6;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= lr + 1.4) {
          buf[(ly + dy) * S + (lx + dx)] = d > lr ? 2 : 1;
        }
      }
    }

    // Crisp 3px outer silhouette outline
    out.set(buf);
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const idx = y * S + x;
        if (buf[idx]) continue;
        if (buf[idx - 1] || buf[idx + 1] || buf[idx - S] || buf[idx + S] ||
            buf[idx - 2] || buf[idx + 2] || buf[idx - S * 2] || buf[idx + S * 2]) {
          out[idx] = 2;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const p = out[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return trackball_mono;
},
function(){
const macropad_mono = (() => {
  // ショートカットパッド　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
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

  // Slanted trapezoid control pad (y=39..118, x=16..139 -> 124px = 79.5% occ)
  function span(y) {
    const f = Math.max(0, Math.min(1, (y - 39) / 64));
    return [Math.round(28 - f * 12), Math.round(127 + f * 12)];
  }

  const base = new Uint8Array(S * S);
  for (let y = 36; y <= 120; y++) {
    const [lx, rx] = span(Math.min(y, 103));
    for (let x = lx - 3; x <= rx + 3; x++) {
      const bv = bayer[y & 3][x & 3];
      if (y <= 38 || y >= 118 || x <= lx - 1 || x >= rx + 1) {
        base[y * S + x] = 2;
      } else if (y >= 105) {
        base[y * S + x] = y >= 111 ? 2 : (bv < 12 ? 2 : 1);
      } else if (y === 39 || y === 40 || y === 103) {
        base[y * S + x] = 1; // crisp white bevel edges
      } else if (x <= lx + 2) {
        base[y * S + x] = 1;
      } else {
        base[y * S + x] = bv < 12.5 ? 2 : 1;
      }
    }
  }

  const buf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.set(base);

    const activeIdx = Math.floor((t / N) * 15) % 15;
    const waveShift = Math.floor((t / N) * 3);

    for (let r = 0; r < 3; r++) {
      const ky0 = 48 + r * 18;
      const ky1 = ky0 + 12;
      const [rl0, rr0] = span(ky0);
      const [rl1, rr1] = span(ky1);

      for (let col = 0; col < 5; col++) {
        const idx = r * 5 + col;
        const pressed = idx === activeIdx;
        const theme = (r + col + waveShift) % 3;
        const sink = pressed ? 3 : 0;

        for (let y = ky0; y <= ky1; y++) {
          const f = (y - ky0) / 12;
          const rl = Math.round(rl0 + (rl1 - rl0) * f) + 7;
          const rr = Math.round(rr0 + (rr1 - rr0) * f) - 7;
          const w = (rr - rl + 1) / 5;
          const kx0 = Math.round(rl + col * w) + 2;
          const kx1 = Math.round(rl + (col + 1) * w) - 2;

          for (let x = kx0; x <= kx1; x++) {
            const bv = bayer[y & 3][x & 3];
            if (y < ky0 + sink) {
              buf[y * S + x] = 2; // dark socket exposed behind depressed key
              continue;
            }
            const sy = y - sink;
            if (pressed) {
              // Pressed active key gleams pure white with crisp dark rim
              buf[y * S + x] = (x === kx0 || x === kx1 || y === ky1) ? 2 : 1;
            } else if (sy === ky1 || x === kx1) {
              buf[y * S + x] = 2;
            } else if (sy === ky0 || x === kx0) {
              buf[y * S + x] = 1;
            } else if (theme === 0) {
              // Clean bright key
              buf[y * S + x] = bv < 1.5 ? 2 : 1;
            } else if (theme === 1) {
              // Light diagonal hatch key
              buf[y * S + x] = (((x + y) & 3) === 0) ? 2 : 1;
            } else {
              // Medium dot stipple key
              buf[y * S + x] = bv < 7.0 ? 2 : 1;
            }
          }
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const p = buf[i];
      data[i] = p === 2 ? BLACK : (p === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return macropad_mono;
}
]);
