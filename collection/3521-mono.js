window.pixelBatch("3521-mono",[
function(){
const mirror_salt_flat_mono = (() => {
  // 天空を映す塩湖　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function ell(cx, cy, rx, ry, v, tone) {
    const x0 = Math.max(16, Math.floor(cx - rx)), x1 = Math.min(139, Math.ceil(cx + rx));
    const y0 = Math.max(26, Math.floor(cy - ry)), y1 = Math.min(129, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) {
          g[y * S + x] = tone === undefined ? v : bayer(x, y, tone);
        }
      }
    }
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.72);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11, HZ = 78;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= Y1 - 4; y++) {
    const dist = Math.abs(y - HZ);
    const v = Math.min(1, dist / 52);
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = y === HZ ? 1 : bayer(x, y, 0.54 * v + (y > HZ ? 0.04 : 0));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    g.set(bg);

    // Clouds moving right in BOTH sky and exact vertical reflection
    const span = 140;
    const shift = (t / N) * span;
    const clouds = [[29, 50, 21, 9], [92, 42, 17, 7.5]];
    for (const [bx, by, rw, rh] of clouds) {
      const cx = 14 + ((bx + shift) % span) - 10;
      for (const ox of [cx, cx - span, cx + span]) {
        // Sky cloud
        ell(ox + 3, by + 3.5, rw, rh, 2, 0.28);
        ell(ox, by, rw, rh, 1);
        // Mirror reflection below horizon
        const ry = HZ + (HZ - by);
        ell(ox + 3, ry - 3.5, rw, rh, 2, 0.34);
        ell(ox, ry, rw, rh, 1);
      }
    }
    // Delicate horizon line break
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if ((x & 3) !== 0) g[HZ * S + x] = 1;
      else g[HZ * S + x] = bayer(x, HZ, 0.25);
    }

    // Expanding shallow water ripple rings in foreground
    const rr = ((t % 24) / 24) * 23;
    const rr2 = (((t + 12) % 24) / 24) * 23;
    for (let y = 98; y <= 125; y++) {
      for (let x = 44; x <= 112; x++) {
        const d = Math.hypot((x - 78) / 1.85, y - 112);
        if ((rr > 2 && Math.abs(d - rr) < 1.15) || (rr2 > 2 && Math.abs(d - rr2) < 0.9)) {
          g[y * S + x] = d < (Math.abs(d - rr) < 1.15 ? rr : rr2) ? 1 : 2;
        }
      }
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return mirror_salt_flat_mono;
},
function(){
const tropical_lagoon_noon_mono = (() => {
  // 南国ラグーンの昼下がり　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function ell(cx, cy, rx, ry, v, tone) {
    const x0 = Math.max(16, Math.floor(cx - rx)), x1 = Math.min(139, Math.ceil(cx + rx));
    const y0 = Math.max(26, Math.floor(cy - ry)), y1 = Math.min(75, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) {
          g[y * S + x] = tone === undefined ? v : bayer(x, y, tone);
        }
      }
    }
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.72);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= 75; y++) {
    const sv = (y - (Y0 + 4)) / 49;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.48 * (1 - sv * 0.9));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.set(bg);

    // Towering sunlit cumulus clouds on horizon
    ell(117, 67, 13, 9, 2, 0.35);
    ell(101, 59, 21, 15, 1);
    ell(84, 65, 13, 9.5, 1);
    ell(115, 65, 12, 8.5, 1);
    ell(48, 67, 10.5, 6.5, 2, 0.32);
    ell(38, 63, 15, 8.5, 1);

    // Lagoon water with animated shimmering caustic light web
    const tide = Math.sin(ph) * 4.6;
    for (let y = 76; y <= Y1 - 4; y++) {
      const v = (y - 76) / 54;
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        if (y === 76) { g[y * S + x] = 2; continue; }
        const edge = 109 + Math.sin(x * 0.038 + 0.5) * 7.5 + tide;
        if (y >= edge + 4.5) {
          // Warm sunlit white-sand beach
          const grain = bayer(x, y, y > edge + 11 ? 0.06 : 0.16);
          g[y * S + x] = grain;
        } else if (y >= edge) {
          // Lapping white surf foam line
          g[y * S + x] = y < edge + 1.1 ? 2 : 1;
        } else {
          let val = bayer(x, y, 0.82 * (1 - v * 0.62));
          if (y >= 88 && v < 0.72) {
            const ca = Math.sin(x * 0.21 + ph) * Math.cos(y * 0.26 - ph);
            if (ca > 0.62) val = 1;
          }
          if (y >= edge - 3.2 && ((x + y) & 1) === 0) val = 1;
          g[y * S + x] = val;
        }
      }
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return tropical_lagoon_noon_mono;
},
function(){
const autumn_maple_lake_mono = (() => {
  // 紅葉と静かな湖畔　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 16 && x <= 139 && y >= 26 && y <= 129) g[y * S + x] = v;
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.72);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= 76; y++) {
    const sv = (y - (Y0 + 4)) / 50;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.36 * (1 - sv * 0.9));
    }
  }
  // Misty distant mountains
  for (let x = X0 + 4; x <= X1 - 4; x++) {
    const sx = x / 2.1;
    const mh = Math.round((34 - (5 * Math.sin(sx * 0.09) + 3 * Math.cos(sx * 0.2))) * 2.1);
    for (let y = mh; y <= 86; y++) {
      bg[y * S + x] = y === mh ? 2 : bayer(x, y, 0.42);
    }
  }

  // Sculptural autumn maple tree canopies framing lake
  const groves = new Uint8Array(S * S);
  const trees = [
    [23, 65, 19, 0.72], [42, 71, 17, 0.42], [29, 82, 15, 0.58],
    [118, 63, 21, 0.72], [101, 74, 17, 0.42], [128, 80, 17, 0.58]
  ];
  for (const [cx, cy, r, baseTone] of trees) {
    const ry = r * 0.78;
    for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - r - 3); x <= Math.ceil(cx + r + 3); x++) {
        if (x < X0 + 4 || x > X1 - 4 || y < Y0 + 4 || y > Y1 - 4) continue;
        const dx = (x - cx) / r, dy = (y - cy) / ry;
        const ang = Math.atan2(dy, dx);
        const rad = 1 + Math.sin(ang * 7 + cx * 0.2) * 0.08 + Math.cos(ang * 4) * 0.05;
        const d = Math.hypot(dx, dy) / rad;
        if (d > 1) continue;
        if (d > 0.87) groves[y * S + x] = 2;
        else {
          const lit = (-dx * 0.5 - dy * 0.65);
          const leaf = Math.sin(x * 0.72) * Math.cos(y * 0.68) * 0.16;
          const tone = lit > 0.24 ? Math.max(0.04, baseTone - 0.54) : lit > -0.15 ? baseTone - 0.08 : Math.min(0.95, baseTone + 0.24);
          groves[y * S + x] = bayer(x, y, tone + leaf);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.set(bg);

    // Quiet lake with rippling maple grove reflections
    for (let y = 86; y <= Y1 - 4; y++) {
      const v = (y - 86) / 44;
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        const rip = Math.sin(y * 0.76 + ph * 2 + x * 0.095);
        let val = bayer(x, y, 0.52 + v * 0.36);
        if ((x < 50 || x > 105) && y < 118 && rip > -0.22) {
          val = bayer(x, y, ((x + y) & 2) ? 0.28 : 0.65);
        } else if (rip > 0.72) {
          val = 1;
        }
        g[y * S + x] = val;
      }
    }

    for (let i = 0; i < S * S; i++) {
      if (groves[i]) g[i] = groves[i];
    }

    // Two fluttering falling autumn leaves
    for (let i = 0; i < 2; i++) {
      const prog = ((t + i * 24) % 48) / 47;
      const ly = 42 + Math.floor(prog * 76);
      const lx = (i === 0 ? 63 : 92) + Math.round(Math.sin(prog * Math.PI * 3 + i) * 10.5);
      plot(lx - 1, ly + 1, 2); plot(lx, ly + 1, 2); plot(lx + 1, ly + 1, 2); plot(lx + 2, ly + 1, 2);
      plot(lx, ly, 1); plot(lx + 1, ly, 1);
      plot(lx, ly - 1, 2); plot(lx + 1, ly - 1, 2);
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return autumn_maple_lake_mono;
},
function(){
const golden_wheat_field_mono = (() => {
  // 黄金の麦畑と青空　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 16 && x <= 139 && y >= 26 && y <= 129) g[y * S + x] = v;
  }
  function line(x0, y0, x1, y1, v) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      plot(x0, y0, v);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.72);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= 72; y++) {
    const sv = (y - (Y0 + 4)) / 46;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.56 * (1 - sv * 0.88));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    g.set(bg);

    // White contrail stretching slowly left -> right across summer sky
    const tip = 30 + Math.floor((t / N) * 105);
    for (let x = 16; x <= Math.min(139, tip); x++) {
      const cy = Math.round(50 - (x - 16) * 0.16);
      plot(x, cy, 1);
      if (x < tip - 16) plot(x, cy + 1, 1);
      if (x < tip - 34) plot(x, cy + 2, bayer(x, cy + 2, 0.35));
    }

    // Golden wheat sea rolling left -> right in broad wind waves
    for (let y = 72; y <= Y1 - 4; y++) {
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        if (y === 72) { g[y * S + x] = 2; continue; }
        const wave = Math.sin(x * 0.105 - ph * 2 + y * 0.15);
        const tone = wave > 0.52 ? 0.08 : wave > -0.1 ? 0.34 : wave > -0.6 ? 0.62 : 0.86;
        let val = bayer(x, y, tone);
        if (y < 78 && ((x + t) & 3) < 2) val = 1;
        g[y * S + x] = val;
      }
    }

    // Foreground swaying wheat stalks with crisp golden heads
    for (let x = 18; x <= 138; x += 6) {
      const sw = Math.round(Math.sin(ph * 2 - x * 0.095) * 3.4);
      line(x, 129, x + sw, 108, 2);
      plot(x + sw - 1, 108, 2); plot(x + sw + 2, 108, 2);
      plot(x + sw, 105, 1); plot(x + sw + 1, 106, 1);
      plot(x + sw, 106, 1); plot(x + sw, 107, 1);
      plot(x + sw - 1, 105, 2); plot(x + sw + 1, 105, 2);
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return golden_wheat_field_mono;
},
function(){
const tuscan_cypress_hills_mono = (() => {
  // 糸杉の丘の夕景　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 16 && x <= 139 && y >= 26 && y <= 129) g[y * S + x] = v;
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.72);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= 72; y++) {
    const sv = (y - (Y0 + 4)) / 46;
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.76 * (1 - sv * 0.92));
    }
  }
  for (let x = X0 + 4; x <= X1 - 4; x++) {
    const sx = x / 2.1;
    const h1 = Math.round((33 - 4.5 * Math.sin(sx * 0.08 + 0.2)) * 2.1);
    for (let y = h1; y <= 102; y++) {
      const d = y - h1;
      bg[y * S + x] = d <= 1 ? 2 : d <= 4 ? 1 : bayer(x, y, Math.min(0.66, 0.16 + d * 0.016));
    }
    const h2 = Math.round((42 - 4.5 * Math.cos(sx * 0.075 - 0.6)) * 2.1);
    for (let y = h2; y <= Y1 - 4; y++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      const d = y - h2;
      const road = 76 + Math.sin((y - 88) * 0.105) * 17;
      const isRoad = Math.abs(x - road) < (y - 80) * 0.12 + 1.8;
      bg[y * S + x] = d <= 1 ? 2 : isRoad ? (Math.abs(x - road) < 1.2 ? 1 : bayer(x, y, 0.18)) : d <= 4 ? 1 : bayer(x, y, Math.min(0.88, 0.28 + d * 0.018));
    }
  }

  const trees = [
    [32, 71, 23], [44, 76, 21], [59, 82, 19],
    [88, 86, 21], [103, 90, 25], [118, 97, 27], [71, 101, 25]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const sw = Math.sin(ph) * 2.0;
    g.set(bg);

    // Slender flame-shaped Tuscan cypress trees swaying softly
    for (const [bx, by, h] of trees) {
      for (let i = 0; i <= h; i++) {
        const k = i / h;
        const r = i === h ? 0 : Math.pow(1 - k * 0.88, 0.72) * Math.sin(Math.min(1, k * 3.8) * Math.PI * 0.5) * 4.5;
        const cx = bx + Math.round(sw * k);
        const ri = Math.floor(r);
        for (let dx = -ri; dx <= ri; dx++) {
          plot(cx + dx, by - i, dx === -ri && i > 4 && i < h - 3 ? bayer(cx + dx, by - i, 0.32) : 2);
        }
      }
      plot(bx, by + 1, 2);
      plot(bx, by + 2, 2);
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return tuscan_cypress_hills_mono;
},
function(){
const thunderstorm_horizon_mono = (() => {
  // 稲光る嵐の水平線　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 16 && x <= 139 && y >= 26 && y <= 129) g[y * S + x] = v;
  }
  function lineW(x0, y0, x1, y1, w, v) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      for (let i = 0; i < w; i++) plot(x0 + i, y0, v);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.8);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const flash = (t <= 4) || (t >= 18 && t <= 22) || (t >= 38 && t <= 40);
    const xOff = t >= 38 ? -21 : t >= 18 ? 15 : 0;
    g.fill(0);

    // Brooding thundercloud anvil canopy
    for (let y = Y0 + 4; y <= 92; y++) {
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        let tone = y < 50 ? 0.94 : 0.78;
        const rim = Math.sin(x * 0.08) * 6.5 + Math.cos(x * 0.038) * 4.2;
        if (y > 69 + rim) tone = 0.92;
        if (y > 34 && y < 63 && Math.sin(x * 0.062 + y * 0.12) > 0.35) tone = 0.56;
        if (flash) {
          const d = Math.hypot(x - (80 + xOff), y - 59);
          if (d < 40 && tone < 0.85) tone = Math.max(0.08, tone - 0.52);
          else if (d < 26) tone = Math.max(0.18, tone - 0.38);
        }
        g[y * S + x] = bayer(x, y, tone);
      }
    }

    // Crisp white lightning fork flashing in distance
    if (flash) {
      const pts = [[84 + xOff, 50], [76 + xOff, 65], [86 + xOff, 69], [74 + xOff, 92]];
      for (let i = 0; i < pts.length - 1; i++) {
        lineW(pts[i][0] - 1, pts[i][1], pts[i + 1][0] - 1, pts[i + 1][1], 5, 2);
      }
      for (let i = 0; i < pts.length - 1; i++) {
        lineW(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 3, 1);
      }
      lineW(80 + xOff, 67, 92 + xOff, 82, 2, 1);
    }

    // Choppy dark stormy ocean
    for (let y = 92; y <= Y1 - 4; y++) {
      const v = (y - 92) / 38;
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        const w = Math.sin(x * 0.15 + ph * 2 + y * 0.66);
        let val = bayer(x, y, 0.72 + v * 0.25);
        if ((y & 3) < 2 && w > 0.64) {
          val = (flash && x > 54 + xOff && x < 105 + xOff) ? 1 : bayer(x, y, 0.22);
        }
        g[y * S + x] = val;
      }
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return thunderstorm_horizon_mono;
},
function(){
const summer_cumulus_sky_mono = (() => {
  // 入道雲の夏空　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function ell(cx, cy, rx, ry, v, tone) {
    const x0 = Math.max(16, Math.floor(cx - rx)), x1 = Math.min(139, Math.ceil(cx + rx));
    const y0 = Math.max(26, Math.floor(cy - ry)), y1 = Math.min(129, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, 15, 25, 140, 130, 8)) continue;
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) {
          g[y * S + x] = tone === undefined ? v : bayer(x, y, tone);
        }
      }
    }
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 16 && x <= 139 && y >= 26 && y <= 129) g[y * S + x] = v;
  }
  function line(x0, y0, x1, y1, v) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      plot(x0, y0, v);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.72);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= Y1 - 4; y++) {
    const sv = (y - (Y0 + 4)) / (Y1 - Y0 - 8);
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.8 * (1 - sv * 0.84));
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const puff = Math.round(Math.sin(ph) * 2.4);
    g.set(bg);

    // High thin cirrus wisp drifting right
    const span = 142;
    const cx = 16 + ((t / N) * span);
    for (const ox of [cx, cx - span]) {
      line(ox, 36, ox + 28, 34, 1);
      line(ox, 37, ox + 24, 35, 1);
      line(ox + 8, 41, ox + 30, 39, 1);
    }

    // Monumental towering cumulus cloud with etched slate shadow undersides
    const blobs = [
      [78, 56 - puff, 20, 18],
      [57, 76, 20, 17], [97, 74, 21, 17],
      [40, 97, 19, 16], [76, 92, 28, 19], [109, 99, 20, 16],
      [55, 116, 27, 16], [97, 118, 26, 16]
    ];
    // Thin ink outer base rim for unmistakable figure-ground pop
    for (const [bx, by, rx, ry] of blobs) ell(bx + 2.5, by + 5.5, rx + 1.5, ry + 1.5, 2);
    // Shaded cool slate underside
    for (const [bx, by, rx, ry] of blobs) ell(bx + 2.5, by + 5.5, rx, ry, 2, 0.56);
    // Mid-tone beveled lobes
    for (const [bx, by, rx, ry] of blobs) ell(bx + 1, by + 1, rx - 1, ry - 1, 2, 0.22);
    // Dazzling sunlit white puff domes on upper-left
    for (const [bx, by, rx, ry] of blobs) ell(bx - 3.8, by - 4.6, Math.max(4, rx - 4.5), Math.max(4, ry - 4.5), 1);

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return summer_cumulus_sky_mono;
},
function(){
const purple_twilight_sky_mono = (() => {
  // 紫紺のマジックアワー　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 16 && x <= 139 && y >= 26 && y <= 129) g[y * S + x] = v;
  }
  function glint(cx, cy, r) {
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 1); plot(cx, cy + i, 1); }
    if (r >= 3) {
      plot(cx - 1, cy - 1, 1); plot(cx + 1, cy - 1, 1);
      plot(cx - 1, cy + 1, 1); plot(cx + 1, cy + 1, 1);
    }
  }
  function ell(cx, cy, rx, ry, v) {
    const x0 = Math.max(16, Math.floor(cx - rx)), x1 = Math.min(139, Math.ceil(cx + rx));
    const y0 = Math.max(26, Math.floor(cy - ry)), y1 = Math.min(129, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, 15, 25, 140, 130, 8)) continue;
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) g[y * S + x] = v;
      }
    }
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.72);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= Y1 - 4; y++) {
    const sv = (y - (Y0 + 4)) / (Y1 - Y0 - 8);
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.98 * Math.pow(1 - sv, 1.05));
    }
  }
  // Thin crescent moon on upper-left
  for (let y = 36; y <= 65; y++) {
    for (let x = 36; x <= 68; x++) {
      if (Math.hypot(x - 50, y - 50) <= 11.6 && Math.hypot(x - 56, y - 47.5) > 10.5) {
        bg[y * S + x] = 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    g.set(bg);

    // Evening star gently twinkling beside the moon
    glint(101, 46, (t % 24) < 8 ? 4 : 2);
    glint(80, 32, (t % 16) < 8 ? 2 : 1);
    plot(120, 63, 1); plot(121, 63, 1);

    // Silhouetted thin cloud wisps drifting slowly right across magic hour glow
    const span = 144;
    const off = (t / N) * span;
    for (const [bx, by, len] of [[17, 90, 46], [80, 103, 50], [42, 118, 38]]) {
      const cx = 16 + ((bx + off) % span) - 16;
      for (const ox of [cx, cx - span, cx + span]) {
        ell(ox, by, len * 0.5, 3.8, 2);
      }
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return purple_twilight_sky_mono;
},
function(){
const blizzard_whiteout_mono = (() => {
  // 吹雪の白銀山嶺　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 16 && x <= 139 && y >= 26 && y <= 129) g[y * S + x] = v;
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.72);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const crag = new Int16Array(S);
  for (let x = X0 + 4; x <= X1 - 4; x++) {
    const sx = x / 2.1;
    crag[x] = Math.round((42 - (Math.max(0, 18 - Math.abs(sx - 31) * 0.9) + Math.max(0, 11 - Math.abs(sx - 54) * 0.8))) * 2.1);
  }
  const flakes = [];
  for (let i = 0; i < 52; i++) {
    flakes.push([
      Math.floor(h2(i, 2) * 124),
      Math.floor(h2(i, 11) * 104),
      2 + (i % 3),
      i % 3 === 0
    ]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const haze = Math.sin(ph) * 0.5 + 0.5;
    g.fill(0);

    // Swirling whiteout sky gradient
    for (let y = Y0 + 4; y <= Y1 - 4; y++) {
      const sv = (y - (Y0 + 4)) / (Y1 - Y0 - 8);
      for (let x = X0 + 4; x <= X1 - 4; x++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        g[y * S + x] = bayer(x, y, 0.34 * (1 - sv * 0.72));
      }
    }

    // Faint jagged mountain crag emerging & fading inside storm mist
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      const top = crag[x];
      for (let y = top; y <= Y1 - 4; y++) {
        if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
        const dy = y - top;
        const vis = 0.25 + haze * 0.38;
        const tone = dy < 16 ? vis : vis + 0.22;
        if (bayer(x, y, tone) === 2) g[y * S + x] = 2;
      }
    }

    // Faint foreground spruce silhouettes in blizzard fog
    for (const [fx, top] of [[32, 76], [118, 82]]) {
      for (let dy = 0; dy < 54; dy++) {
        const hw = Math.round(dy * 0.35 + ((dy % 10 < 4) ? 4 : 0));
        const y = top + dy;
        if (y > Y1 - 4) continue;
        for (let dx = -hw; dx <= hw; dx++) {
          const x = fx + dx;
          if (x < X0 + 4 || x > X1 - 4) continue;
          if (bayer(x, y, 0.62) === 2) g[y * S + x] = 2;
        }
      }
    }

    // Fierce diagonal rushing blizzard snow streaks (top-left -> bottom-right)
    for (let i = 0; i < flakes.length; i++) {
      const [bx, by, sp, streak] = flakes[i];
      const sx = X0 + 4 + ((bx + t * sp * 4) % 124);
      const sy = Y0 + 4 + ((by + Math.round(t * sp * 2.2)) % 104);
      plot(sx, sy, 1);
      plot(sx + 1, sy, 1);
      if (streak) {
        plot(sx + 2, sy + 1, 1);
        plot(sx + 3, sy + 1, 1);
      }
    }

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return blizzard_whiteout_mono;
},
function(){
const jungle_rain_canopy_mono = (() => {
  // 熱帯雨林のスコール　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const g = new Uint8Array(S * S);

  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function bayer(x, y, t) {
    return t * 16 > B4[((y & 3) << 2) | (x & 3)] ? 2 : 1;
  }
  function rrect(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - (x1 - r) : 0;
    const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - (y1 - r) : 0;
    return dx * dx + dy * dy <= r * r + 0.25;
  }
  function plot(x, y, v) {
    x |= 0; y |= 0;
    if (x >= 16 && x <= 139 && y >= 26 && y <= 129) g[y * S + x] = v;
  }
  function line(x0, y0, x1, y1, v) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      plot(x0, y0, v);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err << 1;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function cardBorder(x0, y0, x1, y1, r) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!rrect(x, y, x0, y0, x1, y1, r)) continue;
        if (!rrect(x, y, x0 + 3, y0 + 3, x1 - 3, y1 - 3, Math.max(0, r - 3))) g[y * S + x] = 2;
        else if (!rrect(x, y, x0 + 5, y0 + 5, x1 - 5, y1 - 5, Math.max(0, r - 5))) {
          g[y * S + x] = (y <= y0 + 5 || x <= x0 + 5) ? 1 : bayer(x, y, 0.85);
        }
      }
    }
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const v = g[i];
      px[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  const X0 = 12, Y0 = 22, X1 = 143, Y1 = 133, R = 11;
  const bg = new Uint8Array(S * S);
  for (let y = Y0 + 4; y <= Y1 - 4; y++) {
    const sv = (y - (Y0 + 4)) / (Y1 - Y0 - 8);
    for (let x = X0 + 4; x <= X1 - 4; x++) {
      if (!rrect(x, y, X0 + 3, Y0 + 3, X1 - 3, Y1 - 3, R - 3)) continue;
      bg[y * S + x] = bayer(x, y, 0.72 + sv * 0.25);
    }
  }
  // Distant vertical jungle tree trunks
  for (const tx of [46, 72, 97, 114]) {
    for (let y = Y0 + 4; y <= Y1 - 4; y++) {
      for (let x = tx; x < tx + 6; x++) bg[y * S + x] = 2;
    }
  }
  const drops = [];
  for (let i = 0; i < 40; i++) {
    drops.push([Math.floor(h2(i, 5) * 124), Math.floor(h2(i, 13) * 104), i % 2 === 0]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    const nod = Math.sin(ph * 2) * 3.4;
    g.set(bg);

    // Dense diagonal jungle downpour (top-right -> bottom-left)
    for (let i = 0; i < drops.length; i++) {
      const [bx, by, bright] = drops[i];
      const rx = X0 + 4 + ((bx - t * 4 + 1240) % 124);
      const ry = Y0 + 4 + ((by + t * 8) % 104);
      if (bright) {
        line(rx, ry, rx - 3, ry + 7, 1);
      } else {
        line(rx, ry, rx - 2, ry + 6, bayer(rx, ry, 0.35));
      }
    }

    // Broad serrated tropical fern fronds bobbing under rain
    const drawFrond = (bx, by, dx, dy, tone) => {
      for (let s = 0; s <= 40; s++) {
        const k = s / 40;
        const fx = bx + Math.round(dx * k);
        const fy = by + Math.round(dy * k + k * k * (7.5 + nod));
        const notch = (s % 5 < 3) ? 1.0 : 0.65;
        const hw = Math.max(1, Math.round(Math.sin(k * Math.PI) * 10.5 * notch));
        for (let w = -hw; w <= hw; w++) {
          const isRim = w === -hw || (w === -hw + 1 && s % 2 === 0);
          const isEdge = w === hw;
          plot(fx, fy + w, isEdge ? 2 : isRim ? 1 : (Math.abs(w) < 1 && s < 34 ? 1 : bayer(fx, fy + w, tone)));
        }
      }
    };
    drawFrond(16, 46, 50, 12, 0.62);
    drawFrond(16, 109, 46, -12, 0.78);
    drawFrond(139, 42, -50, 17, 0.62);
    drawFrond(139, 105, -50, -8, 0.78);
    drawFrond(30, 26, 34, 29, 0.72);
    drawFrond(126, 26, -34, 27, 0.72);

    cardBorder(X0, Y0, X1, Y1, R);
    flush();
    return canvas;
  };
})();
return jungle_rain_canopy_mono;
}
]);
