window.pixelBatch("2661-iso",[
function(){
const warp_floor_iso = (() => {
  // ワープの魔法床（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const OUT = pack(22, 22, 36);
  const ST_D = pack(64, 66, 84);
  const ST_M = pack(98, 102, 122);
  const ST_L = pack(138, 144, 166);
  const SL_D = pack(50, 52, 70);
  const SL_M = pack(80, 84, 106);
  const SR_D = pack(38, 40, 56);
  const SR_M = pack(62, 66, 84);
  const RUNE_D = pack(44, 92, 152);
  const RUNE_M = pack(78, 174, 232);
  const RUNE_L = pack(148, 226, 255);
  const RUNE_W = pack(240, 252, 255);

  const cx = 39.5, cy = 38.5;
  const H = 15.8, THICK = 11;
  const NN = S * S;
  const kind = new Uint8Array(NN);
  const rune = new Uint8Array(NN);
  const uMap = new Float32Array(NN);
  const vMap = new Float32Array(NN);
  const zMap = new Float32Array(NN);

  function isRune(u, v) {
    const r = Math.hypot(u, v);
    if (r < 2.2) return 2;
    const outer = Math.abs(r - 11.4) < 0.72;
    const inner = Math.abs(r - 8.1) < 0.68;
    const au = Math.abs(u), av = Math.abs(v);
    const star = Math.abs(au * 0.7 + av * 0.7 - 5.65) < 0.62 && r <= 8.2;
    const cross = (au < 0.75 || av < 0.75) && r > 2.4 && r <= 8.1;
    return (outer || inner || star || cross) ? 1 : 0;
  }

  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      const dx = x - cx, dy = y - cy;
      const u = dy + dx * 0.5, v = dy - dx * 0.5;
      if (Math.abs(u) <= H && Math.abs(v) <= H) {
        kind[i] = 1; uMap[i] = u; vMap[i] = v;
        rune[i] = isRune(u, v);
        continue;
      }
      if (dx <= 0 && dx >= -2 * H - 0.5) {
        const uw = dx + H;
        if (Math.abs(uw) <= H + 0.4) {
          const dz = y - (cy + (uw + H) * 0.5);
          if (dz > 0 && dz <= THICK) { kind[i] = 2; uMap[i] = uw; zMap[i] = dz; continue; }
        }
      }
      if (dx > 0 && dx <= 2 * H + 0.5) {
        const vw = H - dx;
        if (Math.abs(vw) <= H + 0.4) {
          const dz = y - (cy + (H + vw) * 0.5);
          if (dz > 0 && dz <= THICK) { kind[i] = 3; vMap[i] = vw; zMap[i] = dz; }
        }
      }
    }
  }

  const motes = [[-4.5, 0], [0.5, 8], [5.0, 16], [-2.0, 24], [3.5, 32], [-0.5, 40]];
  const colBuf = new Uint32Array(NN);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweep = (t / N) * TAU;
    colBuf.fill(0);
    data.fill(0);

    for (let i = 0; i < NN; i++) {
      const k = kind[i];
      if (!k) continue;
      const x = i % S, y = (i / S) | 0;
      if (k === 1) {
        const u = uMap[i], v = vMap[i];
        const rn = rune[i];
        if (rn) {
          const ang = Math.atan2(v, u);
          const diff = ((ang - sweep) % TAU + TAU) % TAU;
          const bright = diff < 1.3 || rn === 2;
          const sup = diff < 0.5 || (rn === 2 && (t % 12 < 6));
          colBuf[i] = sup ? RUNE_W : bright ? RUNE_L : diff < 2.6 ? RUNE_M : RUNE_D;
        } else {
          const r = Math.hypot(u, v);
          const border = Math.abs(u) > H - 2.0 && Math.abs(u) < H - 1.0 || Math.abs(v) > H - 2.0 && Math.abs(v) < H - 1.0;
          const rim = u > H - 1.0 || v > H - 1.0 || u < -H + 1.0 || v < -H + 1.0;
          let c = border ? ST_D : rim ? ST_L : ST_M;
          if (r < 4.5 && ((x + y) & 1)) c = RUNE_D;
          if (((x * 7 + y * 13) % 19 === 0) && !border) c = ST_D;
          colBuf[i] = c;
        }
      } else if (k === 2) {
        const dz = zMap[i], u = uMap[i];
        const notch = (Math.abs(u + 6) < 0.9 || Math.abs(u - 6) < 0.9) && dz >= 3.2 && dz <= 7.2;
        colBuf[i] = notch ? RUNE_M : (dz < 1.3 || dz > THICK - 2 ? SL_D : SL_M);
      } else {
        const dz = zMap[i], v = vMap[i];
        const notch = (Math.abs(v + 6) < 0.9 || Math.abs(v - 6) < 0.9) && dz >= 3.2 && dz <= 7.2;
        colBuf[i] = notch ? RUNE_D : (dz < 1.3 || dz > THICK - 2 ? SR_D : SR_M);
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }

    // Soft rising cyan warp light particles (drawn cleanly without dark halo!)
    for (const [mu, delay] of motes) {
      const mt = (t + delay) % N;
      if (mt >= 42) continue;
      const py = Math.round(37 - (mt / N) * 26);
      const px = Math.round(cx + mu + Math.sin(mt * 0.28 + mu) * 1.3);
      if (px >= 3 && px < S - 3 && py >= 4 && py < S - 3) {
        const c = mt < 14 ? RUNE_W : mt < 28 ? RUNE_L : RUNE_M;
        data[py * S + px] = c;
        if (mt < 20 && py + 1 < S - 3) data[(py + 1) * S + px] = RUNE_M;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return warp_floor_iso;
},
function(){
const ancient_ruin_floor_iso = (() => {
  // 古代遺跡の床（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const OUT = pack(50, 38, 28);
  const ST_D = pack(122, 100, 74);
  const ST_M = pack(166, 138, 102);
  const ST_L = pack(206, 178, 132);
  const ST_HI = pack(232, 212, 170);
  const GROOVE = pack(78, 62, 46);
  const SL_D = pack(98, 78, 58);
  const SL_M = pack(140, 114, 84);
  const SR_D = pack(78, 62, 46);
  const SR_M = pack(114, 92, 68);
  const GOLD_M = pack(234, 186, 62);
  const GOLD_H = pack(255, 232, 118);
  const GOLD_W = pack(255, 252, 214);

  const cx = 39.5, cy = 35.5;
  const H = 15.8, THICK = 11;
  const NN = S * S;

  // Ordered meander groove path in iso (u, v) space
  const waypoints = [
    [-11.2, -11.2], [11.2, -11.2], [11.2, 11.2], [-11.2, 11.2],
    [-11.2, -6.2], [6.2, -6.2], [6.2, 6.2], [-6.2, 6.2],
    [-6.2, -1.2], [1.6, -1.2]
  ];
  const segLens = [];
  let totalLen = 0;
  for (let s = 0; s < waypoints.length - 1; s++) {
    const l = Math.hypot(waypoints[s + 1][0] - waypoints[s][0], waypoints[s + 1][1] - waypoints[s][1]);
    segLens.push(l);
    totalLen += l;
  }

  function grooveDist(u, v) {
    let bestD = 999, bestS = -1, acc = 0;
    for (let s = 0; s < waypoints.length - 1; s++) {
      const [x0, y0] = waypoints[s], [x1, y1] = waypoints[s + 1];
      const vx = x1 - x0, vy = y1 - y0;
      const l2 = vx * vx + vy * vy;
      const p = Math.max(0, Math.min(1, ((u - x0) * vx + (v - y0) * vy) / l2));
      const d = Math.hypot(u - (x0 + vx * p), v - (y0 + vy * p));
      if (d < bestD) { bestD = d; bestS = acc + p * segLens[s]; }
      acc += segLens[s];
    }
    return bestD < 0.8 ? bestS : -1;
  }

  function insideTop(u, v) {
    if (Math.abs(u) > H || Math.abs(v) > H) return false;
    // Chipped corner on back-right (u near +H, v near -H) and small front-left notch
    if (u > H - 4.2 && v < -H + 4.2 && (u - (H - 4.2)) + (-H + 4.2 - v) > 4.0) return false;
    if (u < -H + 3.2 && v > H - 3.2 && (-H + 3.2 - u) + (v - (H - 3.2)) > 3.2) return false;
    return true;
  }

  const kind = new Uint8Array(NN);
  const gPos = new Float32Array(NN);
  gPos.fill(-1);
  const zMap = new Float32Array(NN);
  const uvMap = new Float32Array(NN);

  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      const dx = x - cx, dy = y - cy;
      const u = dy + dx * 0.5, v = dy - dx * 0.5;
      if (insideTop(u, v)) {
        kind[i] = 1;
        gPos[i] = grooveDist(u, v);
        uvMap[i] = (u > H - 1.1 || v > H - 1.1 || u < -H + 1.1 || v < -H + 1.1) ? 2 : (grooveDist(u - 0.9, v - 0.9) >= 0 ? 1 : 0);
        continue;
      }
      if (dx <= 0 && dx >= -2 * H - 0.5) {
        const uw = dx + H;
        if (Math.abs(uw) <= H + 0.3 && insideTop(uw, H - 0.5)) {
          const dz = y - (cy + (uw + H) * 0.5);
          if (dz > 0 && dz <= THICK) { kind[i] = 2; uvMap[i] = uw; zMap[i] = dz; continue; }
        }
      }
      if (dx > 0 && dx <= 2 * H + 0.5) {
        const vw = H - dx;
        if (Math.abs(vw) <= H + 0.3 && insideTop(H - 0.5, vw)) {
          const dz = y - (cy + (H + vw) * 0.5);
          if (dz > 0 && dz <= THICK) { kind[i] = 3; uvMap[i] = vw; zMap[i] = dz; }
        }
      }
    }
  }

  const colBuf = new Uint32Array(NN);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const head = ((t + 16) % N) / N * (totalLen + 28) - 8;
    colBuf.fill(0);
    data.fill(0);

    for (let i = 0; i < NN; i++) {
      const k = kind[i];
      if (!k) continue;
      const x = i % S, y = (i / S) | 0;
      if (k === 1) {
        const gp = gPos[i];
        if (gp >= 0) {
          const d = head - gp;
          if (d >= 0 && d < 6) colBuf[i] = GOLD_W;
          else if (d >= 6 && d < 16) colBuf[i] = GOLD_H;
          else if (d >= 16 && d < 28) colBuf[i] = GOLD_M;
          else colBuf[i] = GROOVE;
        } else {
          const grit = (x * 7 + y * 11) % 19;
          colBuf[i] = uvMap[i] === 1 ? ST_HI : uvMap[i] === 2 ? ST_L : (grit === 0 ? ST_D : grit > 15 ? ST_L : ST_M);
        }
      } else if (k === 2) {
        const dz = zMap[i], u = uvMap[i];
        const crack = Math.abs(u + 4) < 0.7 && dz > 3;
        colBuf[i] = (crack || dz < 1.3 || dz > THICK - 2) ? SL_D : SL_M;
      } else {
        const dz = zMap[i], v = uvMap[i];
        const crack = Math.abs(v - 3) < 0.7 && dz < 7;
        colBuf[i] = (crack || dz < 1.3 || dz > THICK - 2) ? SR_D : SR_M;
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ancient_ruin_floor_iso;
},
function(){
const coral_reef_bed_iso = (() => {
  // サンゴ礁の海底（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const OUT = pack(26, 46, 68);
  const SAND_D = pack(142, 178, 176);
  const SAND_M = pack(194, 212, 186);
  const SAND_L = pack(234, 232, 198);
  const CAUS = pack(120, 224, 246);
  const CAUS_W = pack(208, 250, 255);
  const SL_D = pack(88, 122, 138);
  const SL_M = pack(130, 162, 166);
  const SR_D = pack(66, 96, 114);
  const SR_M = pack(102, 134, 140);
  const ROCK_D = pack(64, 78, 104);
  const ROCK_M = pack(96, 114, 138);
  const ROCK_H = pack(138, 158, 178);
  const PK_D = pack(164, 54, 102);
  const PK_M = pack(234, 102, 148);
  const PK_H = pack(255, 178, 204);
  const OR_D = pack(166, 68, 36);
  const OR_M = pack(238, 122, 54);
  const OR_H = pack(255, 198, 118);
  const WHITE = pack(255, 255, 255);

  const cx = 39.5, cy = 47.5;
  const H = 15.2, THICK = 9;
  const NN = S * S;
  const kind = new Uint8Array(NN);
  const uMap = new Float32Array(NN);
  const vMap = new Float32Array(NN);
  const zMap = new Float32Array(NN);

  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      const dx = x - cx, dy = y - cy;
      const u = dy + dx * 0.5, v = dy - dx * 0.5;
      if (Math.abs(u) <= H && Math.abs(v) <= H) { kind[i] = 1; uMap[i] = u; vMap[i] = v; continue; }
      if (dx <= 0 && dx >= -2 * H - 0.5) {
        const uw = dx + H;
        if (Math.abs(uw) <= H + 0.4) {
          const dz = y - (cy + (uw + H) * 0.5);
          if (dz > 0 && dz <= THICK) { kind[i] = 2; zMap[i] = dz; continue; }
        }
      }
      if (dx > 0 && dx <= 2 * H + 0.5) {
        const vw = H - dx;
        if (Math.abs(vw) <= H + 0.4) {
          const dz = y - (cy + (H + vw) * 0.5);
          if (dz > 0 && dz <= THICK) { kind[i] = 3; zMap[i] = dz; }
        }
      }
    }
  }

  const colBuf = new Uint32Array(NN);
  const cBuf = new Uint32Array(NN);

  function stampCoral(segs, cols) {
    cBuf.fill(0);
    for (const [x0, y0, x1, y1, r] of segs) {
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
      for (let s = 0; s <= steps; s++) {
        const fx = x0 + (x1 - x0) * s / steps;
        const fy = y0 + (y1 - y0) * s / steps;
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r * r + 0.1) {
              const px = Math.round(fx + dx), py = Math.round(fy + dy);
              if (px >= 3 && px < S - 3 && py >= 3 && py < S - 3) {
                cBuf[py * S + px] = (dx < 0 && dy < 0) ? cols[2] : (dx > 0 || dy > 0) ? cols[0] : cols[1];
              }
            }
          }
        }
      }
    }
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (cBuf[i]) colBuf[i] = cBuf[i];
        else if (cBuf[i - 1] || cBuf[i + 1] || cBuf[i - S] || cBuf[i + S]) colBuf[i] = OUT;
      }
    }
  }

  const pinkCoral = [
    [29, 44, 28, 30, 2.5], [28, 35, 20, 25, 1.9], [20, 25, 18, 19, 1.6],
    [28, 32, 34, 21, 1.8], [34, 21, 35, 16, 1.5], [28, 31, 25, 21, 1.6]
  ];
  const orangeCoral = [
    [51, 46, 52, 32, 2.3], [52, 37, 59, 27, 1.8], [52, 34, 46, 25, 1.7],
    [46, 25, 45, 20, 1.4], [59, 27, 61, 22, 1.4]
  ];
  const bubbles = [[38, 0], [32, 12], [46, 24], [40, 36], [53, 18]];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    colBuf.fill(0);
    data.fill(0);

    for (let i = 0; i < NN; i++) {
      const k = kind[i];
      if (!k) continue;
      const x = i % S, y = (i / S) | 0;
      if (k === 1) {
        const u = uMap[i], v = vMap[i];
        const w1 = Math.sin(u * 0.36 + v * 0.32 + ph);
        const w2 = Math.cos(u * 0.3 - v * 0.44 - ph);
        const net = Math.abs(w1 + w2);
        let c = (u > H - 1.1 || v > H - 1.1) ? SAND_L : ((x + y) % 7 === 0 ? SAND_D : SAND_M);
        if (net < 0.24) c = CAUS_W;
        else if (net < 0.46) c = ((x + y) & 1) ? CAUS : SAND_L;
        colBuf[i] = c;
      } else if (k === 2) {
        const dz = zMap[i];
        colBuf[i] = (dz < 1.3 || dz > THICK - 2) ? SL_D : SL_M;
      } else {
        const dz = zMap[i];
        colBuf[i] = (dz < 1.3 || dz > THICK - 2) ? SR_D : SR_M;
      }
    }

    // Small reef rocks tucked beneath coral roots
    const rocks = [[29, 46, 8.5, 4.5], [50, 47, 7.5, 4.2], [40, 52, 6.2, 3.6]];
    for (const [rx, ry, rw, rh] of rocks) {
      for (let dy = -Math.ceil(rh); dy <= Math.ceil(rh); dy++) {
        for (let dx = -Math.ceil(rw); dx <= Math.ceil(rw); dx++) {
          const dist = Math.hypot(dx / rw, dy / rh);
          if (dist > 1.0) continue;
          const px = Math.round(rx + dx), py = Math.round(ry + dy);
          if (px >= 3 && px < S - 3 && py >= 3 && py < S - 3) {
            colBuf[py * S + px] = dist > 0.82 ? OUT : (dy < -1 ? ROCK_H : dy > 1 ? ROCK_D : ROCK_M);
          }
        }
      }
    }

    stampCoral(pinkCoral, [PK_D, PK_M, PK_H]);
    stampCoral(orangeCoral, [OR_D, OR_M, OR_H]);

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }

    // Fine rising white underwater bubbles
    for (const [bx0, delay] of bubbles) {
      const bt = (t + delay) % N;
      if (bt >= 44) continue;
      const by = Math.round(44 - (bt / N) * 30);
      const bx = Math.round(bx0 + Math.sin(ph * 2 + delay) * 1.5);
      if (bx >= 3 && bx < S - 3 && by >= 6 && by < S - 3) {
        data[by * S + bx] = WHITE;
        if (bt % 24 < 12) {
          data[by * S + bx + 1] = CAUS_W;
          data[(by + 1) * S + bx] = CAUS;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_reef_bed_iso;
},
function(){
const waterfall_basin_iso = (() => {
  // 滝つぼ（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const OUT = pack(20, 26, 38);
  const ROCK_D = pack(64, 70, 84);
  const ROCK_M = pack(104, 112, 126);
  const ROCK_H = pack(152, 160, 174);
  const SL_M = pack(86, 94, 108);
  const SR_M = pack(68, 74, 88);
  const SR_D = pack(48, 54, 66);
  const W_DEEP = pack(14, 72, 108);
  const W_MID = pack(26, 128, 158);
  const W_LIGHT = pack(68, 188, 206);
  const FOAM = pack(212, 246, 255);
  const WHITE = pack(255, 255, 255);

  const cx = 39.5, cy = 35.5;
  const THICK = 12;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);

  function inOuterUV(u, v) {
    const bump = Math.sin(u * 0.36 + 0.4) * 0.07 + Math.cos(v * 0.38 - 0.3) * 0.07;
    return (u * u + v * v) / (21.6 * 21.6) + bump < 1.0;
  }
  function inPoolUV(u, v) {
    const bump = Math.sin(u * 0.34) * 0.05 + Math.cos(v * 0.36) * 0.05;
    return (u * u + v * v) / (15.0 * 15.0) + bump < 1.0;
  }

  // Precompute rocky basin rim + extruded rocky sides
  const kind = new Uint8Array(NN); // 0=empty,1=rockTop,2=pool,3=sideL,4=sideR,5=innerLip
  const uMap = new Float32Array(NN);
  const vMap = new Float32Array(NN);
  const zMap = new Float32Array(NN);

  // Extruded bottom-to-top scan so silhouette has thick organic iso cliff wall
  for (let dz = THICK; dz >= 0; dz--) {
    for (let y = 10; y < S - 4; y++) {
      const dy = y - (cy + dz);
      for (let x = 4; x < S - 4; x++) {
        const dx = x - cx;
        const u = dy + dx * 0.5, v = dy - dx * 0.5;
        if (!inOuterUV(u, v)) continue;
        const i = y * S + x;
        if (dz === 0) {
          uMap[i] = u; vMap[i] = v;
          if (inPoolUV(u, v)) {
            kind[i] = 2;
          } else {
            const inner = inPoolUV(u - 1.1, v - 1.1) || inPoolUV(u + 1.1, v - 1.1) || inPoolUV(u - 1.1, v + 1.1);
            kind[i] = inner ? 5 : 1;
          }
        } else {
          if (!kind[i]) {
            kind[i] = dx < 0 ? 3 : 4;
            zMap[i] = dz;
            uMap[i] = u; vMap[i] = v;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    colBuf.fill(0);
    data.fill(0);

    for (let i = 0; i < NN; i++) {
      const k = kind[i];
      if (!k) continue;
      const x = i % S, y = (i / S) | 0;
      if (k === 2) {
        const u = uMap[i], v = vMap[i];
        const pd = Math.hypot(u, v) / 12.6;
        let c = pd < 0.44 ? W_DEEP : pd < 0.78 ? W_MID : W_LIGHT;
        if (!inPoolUV(u - 1.2, v - 1.2)) c = W_DEEP;
        for (const off of [0, 24]) {
          const rp = ((t + off) % N) / N;
          const rr = 0.2 + rp * 0.74;
          if (Math.abs(pd - rr) < 0.085 && rp < 0.94) c = rp < 0.48 ? WHITE : FOAM;
        }
        const churn = Math.sin(Math.atan2(v, u) * 6 + ph * 2) * 0.04;
        if (pd < 0.25 + churn) c = ((x + y + (t >> 2)) & 1) ? WHITE : FOAM;
        colBuf[i] = c;
      } else if (k === 5) {
        colBuf[i] = OUT;
      } else if (k === 1) {
        const u = uMap[i], v = vMap[i];
        const strata = Math.sin(u * 0.4 + v * 0.5);
        colBuf[i] = (u < -4 || v < -4 || strata > 0.48) ? ROCK_H : ((x * 5 + y * 11) % 13 === 0 ? ROCK_D : ROCK_M);
      } else if (k === 3) {
        const dz = zMap[i];
        colBuf[i] = dz < 1.5 ? ROCK_D : (dz > THICK - 2 ? SR_D : ((x * 5 + y * 11) % 13 === 0 ? ROCK_D : SL_M));
      } else {
        const dz = zMap[i];
        colBuf[i] = dz < 1.5 ? SR_D : (dz > THICK - 2 ? SR_D : SR_M);
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }

    // Active jumping white splash droplets popping around the plunge center
    for (let j = 0; j < 6; j++) {
      const ang = (j / 6) * TAU + t * 0.05;
      const dt = (t + j * 8) % 16;
      const dist = 3.2 + dt * 0.52;
      const sx = Math.round(cx + Math.cos(ang) * dist * 1.15);
      const sy = Math.round(cy + Math.sin(ang) * dist * 0.58 - (dt * 1.0 - dt * dt * 0.072));
      if (sx >= 3 && sx < S - 3 && sy >= 3 && sy < S - 3) {
        data[sy * S + sx] = WHITE;
        if (dt < 8) data[(sy + 1) * S + sx] = FOAM;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return waterfall_basin_iso;
},
function(){
const hot_spring_pool_iso = (() => {
  // 露天の岩湯（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const OUT = pack(30, 32, 42);
  const ROCK_D = pack(74, 72, 80);
  const ROCK_M = pack(114, 112, 120);
  const ROCK_H = pack(162, 160, 166);
  const W_D = pack(146, 194, 206);
  const W_M = pack(194, 226, 232);
  const W_L = pack(228, 244, 246);
  const WHITE = pack(255, 255, 255);
  const STEAM_EDGE = pack(194, 212, 232);

  const cx = 39.5, cy = 47.5;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);

  // Back-to-front boulders arranged around an isometric oval rock bath
  const backBoulders = [
    [22, 43, 8.2, 6.8], [32, 36, 9.5, 7.2], [47, 36, 9.5, 7.2], [58, 43, 8.2, 6.8]
  ];
  const frontBoulders = [
    [16, 49, 7.8, 6.8], [63, 49, 7.6, 6.8],
    [24, 57, 9.2, 7.2], [55, 57, 9.2, 7.2], [39.5, 60, 10.5, 7.0]
  ];

  function paintBoulder(bx, by, rx, ry) {
    const x0 = Math.floor(bx - rx - 1), x1 = Math.ceil(bx + rx + 1);
    const y0 = Math.floor(by - ry - 1), y1 = Math.ceil(by + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x - bx) / rx, ny = (y - by) / ry;
        const dist = nx * nx + ny * ny;
        if (dist > 1.0) continue;
        if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) continue;
        if (dist > 0.72) colBuf[y * S + x] = OUT;
        else {
          const lit = -nx * 0.38 - ny * 0.72;
          colBuf[y * S + x] = lit > 0.25 ? ROCK_H : lit < -0.2 ? ROCK_D : ROCK_M;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    colBuf.fill(0);
    data.fill(0);

    // 1. Back rim boulders
    for (const [bx, by, rx, ry] of backBoulders) paintBoulder(bx, by, rx, ry);

    // 2. Milky-white steaming isometric pool surface
    for (let y = 34; y <= 62; y++) {
      for (let x = 16; x <= 63; x++) {
        if (Math.hypot((x - cx) / 21.5, (y - cy) / 12.2) >= 1.0) continue;
        const w = Math.sin(x * 0.25 + ph) * 0.5 + Math.cos(y * 0.44 - ph) * 0.5;
        let c = w > 0.45 ? WHITE : w > -0.15 ? W_L : w > -0.55 ? W_M : W_D;
        if (y < 40) c = W_D;
        colBuf[y * S + x] = c;
      }
    }

    // 3. Front boulders cradling pool
    for (const [bx, by, rx, ry] of frontBoulders) paintBoulder(bx, by, rx, ry);

    // 4. Outer crisp outline on rocks
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }

    // 5. Two curling white steam ribbons rising lazily upward (soft blue-slate edge, NO black outline!)
    const ribbons = [[32, 0], [48, 2.2]];
    for (const [rx, off] of ribbons) {
      for (let s = 0; s < 30; s++) {
        const y = 44 - s;
        if (y < 12) continue;
        const sway = Math.sin(ph - s * 0.2 + off) * (2.0 + s * 0.14);
        const cxS = Math.round(rx + sway);
        const hw = s < 5 ? 1 : s < 20 ? 2 : 1;
        const keep = s < 23 || ((cxS + y + (t >> 2)) & 1) === 0;
        if (!keep) continue;
        for (let dx = -hw; dx <= hw; dx++) {
          const px = cxS + dx;
          if (px < 4 || px >= S - 4) continue;
          if (Math.abs(dx) === hw && s > 14 && ((dx + y) & 1) !== 0) continue;
          data[y * S + px] = Math.abs(dx) === hw ? STEAM_EDGE : WHITE;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hot_spring_pool_iso;
},
function(){
const spike_floor_iso = (() => {
  // とげの罠床（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const OUT = pack(22, 20, 30);
  const ST_D = pack(56, 56, 70);
  const ST_M = pack(88, 90, 106);
  const ST_L = pack(124, 128, 144);
  const SL_D = pack(46, 46, 58);
  const SL_M = pack(74, 76, 92);
  const SR_D = pack(34, 34, 46);
  const SR_M = pack(56, 58, 72);
  const HOLE_D = pack(14, 12, 20);
  const HOLE_RIM = pack(44, 42, 56);
  const SP_D = pack(104, 118, 142);
  const SP_M = pack(166, 182, 206);
  const SP_L = pack(222, 236, 250);
  const WHITE = pack(255, 255, 255);

  const cx = 39.5, cy = 38.5;
  const H = 15.8, THICK = 11;
  const NN = S * S;
  const baseBuf = new Uint32Array(NN);

  // 3x3 hole grid in iso (u, v), sorted back -> front by u + v
  const holes = [];
  for (let r = -1; r <= 1; r++) {
    for (let c = -1; c <= 1; c++) {
      holes.push([r * 8.6, c * 8.6]);
    }
  }
  holes.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));

  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      const dx = x - cx, dy = y - cy;
      const u = dy + dx * 0.5, v = dy - dx * 0.5;
      if (Math.abs(u) <= H && Math.abs(v) <= H) {
        let hit = 0;
        for (const [hu, hv] of holes) {
          const dist = Math.hypot(u - hu, v - hv);
          if (dist < 2.2) { hit = 2; break; }
          if (dist < 2.9) { hit = 1; break; }
        }
        if (hit === 2) baseBuf[i] = HOLE_D;
        else if (hit === 1) baseBuf[i] = HOLE_RIM;
        else {
          const border = (Math.abs(u) > H - 2.0 && Math.abs(u) < H - 1.0) || (Math.abs(v) > H - 2.0 && Math.abs(v) < H - 1.0);
          const rim = u > H - 1.0 || v > H - 1.0 || u < -H + 1.0 || v < -H + 1.0;
          baseBuf[i] = border ? ST_D : rim ? ST_L : (((x * 5 + y * 9) % 17 === 0) ? ST_D : ST_M);
        }
        continue;
      }
      if (dx <= 0 && dx >= -2 * H - 0.5) {
        const uw = dx + H;
        if (Math.abs(uw) <= H + 0.4) {
          const dz = y - (cy + (uw + H) * 0.5);
          if (dz > 0 && dz <= THICK) {
            const seam = ((Math.floor(uw + 20) % 8) === 0);
            baseBuf[i] = (dz < 1.3 || dz > THICK - 2 || seam) ? SL_D : SL_M;
            continue;
          }
        }
      }
      if (dx > 0 && dx <= 2 * H + 0.5) {
        const vw = H - dx;
        if (Math.abs(vw) <= H + 0.4) {
          const dz = y - (cy + (H + vw) * 0.5);
          if (dz > 0 && dz <= THICK) {
            const seam = ((Math.floor(vw + 20) % 8) === 0);
            baseBuf[i] = (dz < 1.3 || dz > THICK - 2 || seam) ? SR_D : SR_M;
          }
        }
      }
    }
  }

  const colBuf = new Uint32Array(NN);
  function pset(x, y, c) {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) colBuf[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const kt = (t + 14) % N; // frame 0 shows spikes sharply extended!
    let ext = 0;
    if (kt < 6) ext = kt / 6;
    else if (kt < 24) ext = 1.0;
    else if (kt < 32) ext = 1 - (kt - 24) / 8;

    colBuf.set(baseBuf);
    data.fill(0);

    const spikeH = Math.round(ext * 13);
    if (spikeH > 0) {
      for (const [hu, hv] of holes) {
        const hx = Math.round(cx + (hu - hv));
        const hy = Math.round(cy + (hu + hv) * 0.5);
        for (let h = 0; h < spikeH; h++) {
          const py = hy - h;
          const hw = Math.floor((1 - h / (spikeH + 0.5)) * 2.5);
          pset(hx - hw - 1, py, OUT);
          pset(hx + hw + 1, py, OUT);
          for (let dx = -hw; dx <= hw; dx++) {
            pset(hx + dx, py, h === spikeH - 1 ? WHITE : dx < 0 ? SP_L : dx > 0 ? SP_D : SP_M);
          }
        }
        pset(hx, hy - spikeH, OUT);
        if (ext >= 0.99 && kt >= 10 && kt <= 20) {
          const tipY = hy - spikeH + 1;
          const f = kt - 10;
          if (f >= 2 && f <= 8) {
            pset(hx, tipY - 1, WHITE);
            if (f >= 4 && f <= 6) { pset(hx - 1, tipY, WHITE); pset(hx + 1, tipY, WHITE); }
          }
        }
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spike_floor_iso;
},
function(){
const crumbling_floor_iso = (() => {
  // 崩れる石床（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const OUT = pack(24, 22, 32);
  const CRACK = pack(18, 16, 24);
  const ST_D = pack(68, 66, 78);
  const ST_M = pack(108, 106, 118);
  const ST_L = pack(152, 150, 162);
  const SL_D = pack(54, 52, 64);
  const SL_M = pack(86, 84, 98);
  const SR_D = pack(38, 36, 48);
  const SR_M = pack(62, 60, 74);

  const cx = 39.5, cy = 34.5;
  const H = 15.6, THICK = 10;
  const NN = S * S;
  const baseBuf = new Uint32Array(NN);

  const crackSegs = [
    [-12, -10, -2, -1, 0.9], [-2, -1, 3, 6, 0.9], [3, 6, -4, 15, 0.85],
    [-2, -1, 10, -5, 0.85], [10, -5, 15, 1, 0.7],
    [-2, -1, -14, 3, 0.7], [3, 6, 13, 10, 0.8], [-6, -15, -4, -3, 0.65]
  ];
  function onCrack(u, v) {
    for (const [x0, y0, x1, y1, w] of crackSegs) {
      const vx = x1 - x0, vy = y1 - y0;
      const p = Math.max(0, Math.min(1, ((u - x0) * vx + (v - y0) * vy) / (vx * vx + vy * vy)));
      if (Math.hypot(u - (x0 + vx * p), v - (y0 + vy * p)) < w) return 1;
    }
    return 0;
  }

  for (let y = 4; y < S - 6; y++) {
    for (let x = 4; x < S - 4; x++) {
      const i = y * S + x;
      const dx = x - cx, dy = y - cy;
      const u = dy + dx * 0.5, v = dy - dx * 0.5;
      // Jagged chipped diamond edge
      const chip = (Math.abs(u) > H - 2.6 && Math.abs(v) > H - 2.6 && (u < 0 || v < 0));
      const notch = (u > H - 1.5 && Math.abs(v - 4) < 1.6) || (v > H - 1.5 && Math.abs(u + 5) < 1.5);
      if (Math.abs(u) <= H && Math.abs(v) <= H && !chip && !notch) {
        if (onCrack(u, v)) baseBuf[i] = CRACK;
        else {
          const lit = u < -H + 1.2 || v < -H + 1.2 || onCrack(u - 1.0, v - 1.0);
          baseBuf[i] = lit ? ST_L : (((x * 7 + y * 13) % 15 === 0) ? ST_D : ST_M);
        }
        continue;
      }
      if (dx <= 0 && dx >= -2 * H - 0.5) {
        const uw = dx + H;
        if (Math.abs(uw) <= H + 0.3 && !(Math.abs(uw + 5) < 1.5)) {
          const dz = y - (cy + (uw + H) * 0.5);
          if (dz > 0 && dz <= THICK) {
            const cCrack = Math.abs(uw + 1.5) < 0.7 && dz > 1;
            baseBuf[i] = cCrack ? CRACK : (dz < 1.3 || dz > THICK - 2 ? SL_D : SL_M);
            continue;
          }
        }
      }
      if (dx > 0 && dx <= 2 * H + 0.5) {
        const vw = H - dx;
        if (Math.abs(vw) <= H + 0.3 && !(Math.abs(vw - 4) < 1.6)) {
          const dz = y - (cy + (H + vw) * 0.5);
          if (dz > 0 && dz <= THICK) {
            const cCrack = Math.abs(vw - 1.0) < 0.7 && dz > 2;
            baseBuf[i] = cCrack ? CRACK : (dz < 1.3 || dz > THICK - 2 ? SR_D : SR_M);
          }
        }
      }
    }
  }

  const pebbles = [[22, 52, 0, 2], [35, 58, 8, 3], [48, 56, 18, 2], [60, 48, 26, 2], [29, 56, 34, 2]];
  const colBuf = new Uint32Array(NN);
  function pset(x, y, c) {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) colBuf[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sx = (t % 4 === 1) ? -1 : (t % 4 === 3) ? 1 : 0;
    let sy = 0;
    if (t >= 26 && t <= 30) sy = 3;
    else if (t === 25 || t === 31 || t === 32) sy = 1;
    else if (t >= 18 && t < 25 && (t & 1)) sy = 1;
    const ox = t < 33 ? sx : 0;

    colBuf.fill(0);
    data.fill(0);

    for (let y = 3; y < S - 5; y++) {
      const ty = y + sy;
      if (ty < 2 || ty >= S - 2) continue;
      for (let x = 3; x < S - 3; x++) {
        const c = baseBuf[y * S + x];
        if (!c) continue;
        const tx = x + ox;
        if (tx >= 2 && tx < S - 2) colBuf[ty * S + tx] = c;
      }
    }

    // Falling debris pebbles tumbling off chipped edges
    for (const [bx, by, delay, sz] of pebbles) {
      const pt = (t + delay) % 24;
      if (pt > 14) continue;
      const py = Math.round(by + pt * pt * 0.08);
      if (py >= S - 5) continue;
      const px = bx + ((delay & 1) ? -1 : 1) * Math.floor(pt * 0.14);
      pset(px, py, ST_M);
      pset(px + 1, py, ST_L);
      if (sz >= 2) { pset(px, py + 1, ST_D); pset(px + 1, py + 1, OUT); }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crumbling_floor_iso;
},
function(){
const mossy_brick_wall_iso = (() => {
  // 苔むす石レンガ壁（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const OUT = pack(24, 24, 30);
  const MORTAR = pack(48, 50, 56);
  const BR_LD = pack(90, 92, 102);
  const BR_LM = pack(128, 132, 142);
  const BR_LL = pack(168, 172, 182);
  const BR_RD = pack(66, 68, 78);
  const BR_RM = pack(98, 102, 112);
  const BR_RL = pack(134, 138, 148);
  const MOSS_D = pack(26, 76, 38);
  const MOSS_M = pack(52, 132, 52);
  const MOSS_H = pack(118, 196, 76);
  const DROP_M = pack(116, 212, 248);
  const DROP_W = pack(238, 252, 255);

  const cx = 39.5, cy = 52.5;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);
  const baseCol = new Uint32Array(NN);

  function psetWorld(u, v, z, c) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      baseCol[i] = c;
    }
  }

  // Thick angled isometric stone brick wall slab (L along u in [-17, 17], thickness v in [-7, 7], height z in [0, 36])
  zBuf.fill(-999);
  const U = 17.2, V = 6.8, Z = 36;
  // Top cap with moss overhang
  for (let u = -U; u <= U; u += 0.55) {
    for (let v = -V; v <= V; v += 0.55) {
      const m = Math.sin(u * 0.45 + v * 0.7) + Math.cos(u * 0.8);
      const isMoss = m > -0.25 || v > V - 2.6 || u > U - 2.2;
      if (isMoss) psetWorld(u, v, Z, m > 0.75 ? MOSS_H : m < 0.05 ? MOSS_D : MOSS_M);
      else {
        const seam = ((Math.floor(u + 20) % 7) === 0);
        psetWorld(u, v, Z, seam ? MORTAR : BR_LL);
      }
    }
  }
  // Front-left wide brick face (v = +V)
  for (let z = 0; z <= Z; z += 0.55) {
    const row = Math.floor(z / 5.4);
    const off = (row & 1) ? 4.2 : 0;
    for (let u = -U; u <= U; u += 0.55) {
      const localZ = z % 5.4;
      const localU = ((u + U + off) % 8.4 + 8.4) % 8.4;
      const mortar = localZ < 0.8 || localU < 0.85;
      const shade = mortar ? MORTAR : (localZ > 4.2 || localU < 1.7) ? BR_LL : (localZ < 1.6 ? BR_LD : BR_LM);
      psetWorld(u, V, z, shade);
    }
  }
  // Front-right brick end wall (u = +U)
  for (let z = 0; z <= Z; z += 0.55) {
    const row = Math.floor(z / 5.4);
    const off = (row & 1) ? 3.2 : 0;
    for (let v = -V; v <= V; v += 0.55) {
      const localZ = z % 5.4;
      const localV = ((v + V + off) % 6.4 + 6.4) % 6.4;
      const mortar = localZ < 0.8 || localV < 0.85;
      const shade = mortar ? MORTAR : (localZ > 4.2 || localV < 1.6) ? BR_RL : (localZ < 1.6 ? BR_RD : BR_RM);
      psetWorld(U, v, z, shade);
    }
  }

  // Hanging moss curtains spilling down front-left & right brick mortar seams
  const vinesL = [[-12, 13], [-7, 9], [-1, 18], [5, 11], [11, 15]];
  const vinesR = [[-3, 12], [2, 8]];
  for (const [vu, len] of vinesL) {
    for (let dz = 0; dz < len; dz += 0.55) {
      const hw = dz < len * 0.55 ? 1.15 : 0.65;
      for (let du = -hw; du <= hw; du += 0.5) {
        const c = (du < -0.5 && Math.floor(dz) % 3 === 0) ? MOSS_H : (dz > len - 3 || du > 0.5 ? MOSS_D : MOSS_M);
        psetWorld(vu + du, V + 0.15, Z - dz, c);
      }
    }
  }
  for (const [vv, len] of vinesR) {
    for (let dz = 0; dz < len; dz += 0.55) {
      const hw = dz < len * 0.5 ? 1.0 : 0.6;
      for (let dv = -hw; dv <= hw; dv += 0.5) {
        psetWorld(U + 0.15, vv + dv, Z - dz, dv > 0.4 || dz > len - 2.5 ? MOSS_D : MOSS_M);
      }
    }
  }

  // Extra drip moss tufts tucked inside mid mortar joints
  for (const [vu, vz, len] of [[-9, 16, 7], [7, 11, 6]]) {
    for (let dz = 0; dz < len; dz += 0.55) {
      psetWorld(vu, V + 0.15, vz - dz, dz < 2 ? MOSS_H : MOSS_M);
      if (dz < 3) psetWorld(vu + 0.6, V + 0.15, vz - dz, MOSS_D);
    }
  }

  // Tip position of longest moss vine (vu=-1, v=V, z=Z-18)
  const tipX = Math.round(cx + (-1 - V));
  const tipY = Math.round(cy + (-1 + V) * 0.5 - (Z - 18));

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    colBuf.set(baseCol);
    data.fill(0);

    // Sparkling water droplet swelling & falling from moss tip!
    const dt = (t + 16) % N;
    const pset = (px, py, c) => { if (px >= 2 && px < S - 2 && py >= 2 && py < S - 2) colBuf[py * S + px] = c; };
    if (dt < 14) {
      pset(tipX, tipY + 1, DROP_W);
      if (dt > 5) { pset(tipX, tipY + 2, DROP_M); pset(tipX - 1, tipY + 2, OUT); pset(tipX + 1, tipY + 2, OUT); }
    } else if (dt < 38) {
      const k = dt - 14;
      const py = Math.min(tipY + 16, Math.round(tipY + 2 + k * k * 0.042));
      if (py < tipY + 15) {
        pset(tipX, py - 1, DROP_W); pset(tipX, py, DROP_M);
        pset(tipX - 1, py, DROP_W); pset(tipX + 1, py, OUT); pset(tipX, py + 1, OUT);
      } else {
        pset(tipX - 2, tipY + 16, DROP_W); pset(tipX + 2, tipY + 16, DROP_W);
        pset(tipX, tipY + 15, DROP_M);
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mossy_brick_wall_iso;
},
function(){
const wooden_floor_tile_iso = (() => {
  // 木の板張り床（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const OUT = pack(46, 26, 16);
  const SEAM = [72, 42, 24];
  const WD_D = [122, 74, 40];
  const WD_M = [164, 106, 58];
  const WD_L = [198, 138, 82];
  const SUN_L = [255, 232, 178];
  const SL_D = pack(98, 58, 32);
  const SL_M = pack(140, 88, 48);
  const SR_D = pack(74, 42, 24);
  const SR_M = pack(108, 66, 36);
  const NAIL = [58, 54, 62];
  const NAIL_HI = [162, 164, 174];

  function warmMix(rgb, amt) {
    return pack(
      Math.round(rgb[0] + (SUN_L[0] - rgb[0]) * amt),
      Math.round(rgb[1] + (SUN_L[1] - rgb[1]) * amt),
      Math.round(rgb[2] + (SUN_L[2] - rgb[2]) * amt)
    );
  }

  const cx = 39.5, cy = 35.5;
  const H = 15.8, THICK = 11;
  const NN = S * S;
  const kind = new Uint8Array(NN);
  const uMap = new Float32Array(NN);
  const vMap = new Float32Array(NN);
  const zMap = new Float32Array(NN);
  const rowJoints = [[0.5], [-6.2, 8.2], [3.5], [-8.2, 5.8], [-1.5]];

  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      const dx = x - cx, dy = y - cy;
      const u = dy + dx * 0.5, v = dy - dx * 0.5;
      if (Math.abs(u) <= H && Math.abs(v) <= H) { kind[i] = 1; uMap[i] = u; vMap[i] = v; continue; }
      if (dx <= 0 && dx >= -2 * H - 0.5) {
        const uw = dx + H;
        if (Math.abs(uw) <= H + 0.4) {
          const dz = y - (cy + (uw + H) * 0.5);
          if (dz > 0 && dz <= THICK) { kind[i] = 2; uMap[i] = uw; zMap[i] = dz; continue; }
        }
      }
      if (dx > 0 && dx <= 2 * H + 0.5) {
        const vw = H - dx;
        if (Math.abs(vw) <= H + 0.4) {
          const dz = y - (cy + (H + vw) * 0.5);
          if (dz > 0 && dz <= THICK) { kind[i] = 3; vMap[i] = vw; zMap[i] = dz; }
        }
      }
    }
  }

  const colBuf = new Uint32Array(NN);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const band = Math.sin(ph) * 10.5;
    colBuf.fill(0);
    data.fill(0);

    for (let i = 0; i < NN; i++) {
      const k = kind[i];
      if (!k) continue;
      const x = i % S, y = (i / S) | 0;
      if (k === 1) {
        const u = uMap[i], v = vMap[i];
        const vNorm = (v + H) / (2 * H) * 5;
        const row = Math.min(4, Math.floor(vNorm));
        const lv = vNorm - row;
        const joints = rowJoints[row];
        const isVSeam = (lv < 0.14 && row > 0);
        const isUSeam = joints.some(j => Math.abs(u - j) < 0.55);
        let rgb;
        if (isVSeam || isUSeam) rgb = SEAM;
        else {
          const grain = Math.sin(u * 0.42 + row * 2.1 + Math.sin(lv * 5.0) * 1.1);
          rgb = lv > 0.84 ? WD_L : grain > 0.72 ? WD_L : grain < -0.68 ? WD_D : WD_M;
          const nearNail = joints.some(j => Math.abs(Math.abs(u - j) - 1.7) < 0.55);
          if (nearNail && (Math.abs(lv - 0.34) < 0.13 || Math.abs(lv - 0.72) < 0.13)) {
            rgb = lv < 0.5 ? NAIL_HI : NAIL;
          }
        }
        const diag = ((x - cx) * 0.5 + (y - cy) * 0.85) - band;
        if (Math.abs(diag) < 7.5) {
          const amt = (1 - Math.abs(diag) / 7.5) * 0.48;
          if (amt > 0.16 || ((x + y) & 1) === 0) colBuf[i] = warmMix(rgb, amt);
          else colBuf[i] = pack(rgb[0], rgb[1], rgb[2]);
        } else {
          colBuf[i] = pack(rgb[0], rgb[1], rgb[2]);
        }
      } else if (k === 2) {
        const dz = zMap[i], u = uMap[i];
        const j = Math.abs(u + 1.5) < 0.65;
        colBuf[i] = (j || dz < 1.3 || dz > THICK - 2) ? SL_D : (dz < 2.8 ? pack(WD_L[0], WD_L[1], WD_L[2]) : SL_M);
      } else {
        const dz = zMap[i], v = vMap[i];
        const vNorm = (v + H) / (2 * H) * 5;
        const seam = (vNorm - Math.floor(vNorm)) < 0.14;
        colBuf[i] = (seam || dz < 1.3 || dz > THICK - 2) ? SR_D : SR_M;
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_floor_tile_iso;
},
function(){
const checker_tile_floor_iso = (() => {
  // 市松模様の床（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function pack(r, g, b) {
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }

  const OUT = pack(24, 30, 48);
  const WH_D = pack(184, 198, 218);
  const WH_M = pack(228, 236, 246);
  const WH_HI = pack(255, 255, 255);
  const BL_D = pack(34, 46, 74);
  const BL_M = pack(52, 68, 102);
  const BL_L = pack(78, 98, 136);
  const SHEEN_B = pack(164, 194, 232);
  const SL_W = pack(176, 188, 210);
  const SL_B = pack(44, 58, 90);
  const SR_W = pack(144, 158, 180);
  const SR_B = pack(30, 42, 68);

  const cx = 39.5, cy = 35.5;
  const H = 15.8, THICK = 11;
  const NN = S * S;
  const kind = new Uint8Array(NN);
  const isWh = new Uint8Array(NN);
  const edgeMark = new Uint8Array(NN); // 1=hi bevel, 2=vein, 3=trim
  const xMap = new Float32Array(NN);
  const yMap = new Float32Array(NN);
  const zMap = new Float32Array(NN);

  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      const dx = x - cx, dy = y - cy;
      const u = dy + dx * 0.5, v = dy - dx * 0.5;
      if (Math.abs(u) <= H && Math.abs(v) <= H) {
        kind[i] = 1; xMap[i] = dx; yMap[i] = dy;
        const nu = (u + H) / (2 * H) * 4;
        const nv = (v + H) / (2 * H) * 4;
        const cu = Math.min(3, Math.floor(nu));
        const cv = Math.min(3, Math.floor(nv));
        isWh[i] = ((cu + cv) & 1) === 0 ? 1 : 0;
        const lu = nu - cu, lv = nv - cv;
        const rim = Math.abs(u) > H - 1.0 || Math.abs(v) > H - 1.0;
        const vein = Math.sin(u * 0.65 + v * 0.8 + Math.sin(u * 0.3) * 2) > 0.88;
        if (rim) edgeMark[i] = 3;
        else if (lu < 0.12 || lv < 0.12) edgeMark[i] = 1;
        else if (vein) edgeMark[i] = 2;
        continue;
      }
      if (dx <= 0 && dx >= -2 * H - 0.5) {
        const uw = dx + H;
        if (Math.abs(uw) <= H + 0.4) {
          const dz = y - (cy + (uw + H) * 0.5);
          if (dz > 0 && dz <= THICK) {
            kind[i] = 2; zMap[i] = dz;
            const cu = Math.min(3, Math.floor((uw + H) / (2 * H) * 4));
            isWh[i] = ((cu + 3) & 1) === 0 ? 1 : 0;
            continue;
          }
        }
      }
      if (dx > 0 && dx <= 2 * H + 0.5) {
        const vw = H - dx;
        if (Math.abs(vw) <= H + 0.4) {
          const dz = y - (cy + (H + vw) * 0.5);
          if (dz > 0 && dz <= THICK) {
            kind[i] = 3; zMap[i] = dz;
            const cv = Math.min(3, Math.floor((vw + H) / (2 * H) * 4));
            isWh[i] = ((3 + cv) & 1) === 0 ? 1 : 0;
          }
        }
      }
    }
  }

  const colBuf = new Uint32Array(NN);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = t < 24 ? t / 24 : (48 - t) / 24;
    const sheenPos = -32 + p * 64;
    colBuf.fill(0);
    data.fill(0);

    for (let i = 0; i < NN; i++) {
      const k = kind[i];
      if (!k) continue;
      const wh = isWh[i];
      if (k === 1) {
        const em = edgeMark[i];
        let c;
        if (em === 3) c = wh ? WH_D : BL_D;
        else if (wh) c = em === 1 ? WH_HI : em === 2 ? WH_D : WH_M;
        else c = em === 1 ? BL_L : em === 2 ? BL_D : BL_M;

        const dp = (xMap[i] * 0.55 + yMap[i] * 0.85) - sheenPos;
        if (Math.abs(dp) < 3.2) {
          c = wh ? WH_HI : (Math.abs(dp) < 1.3 ? WH_M : SHEEN_B);
        } else if (Math.abs(dp - 5.0) < 1.2) {
          c = wh ? WH_HI : BL_L;
        }
        colBuf[i] = c;
      } else if (k === 2) {
        const dz = zMap[i];
        colBuf[i] = dz < 1.3 ? (wh ? WH_D : OUT) : dz > THICK - 1.8 ? OUT : (wh ? SL_W : SL_B);
      } else {
        const dz = zMap[i];
        colBuf[i] = dz < 1.3 ? OUT : dz > THICK - 1.8 ? OUT : (wh ? SR_W : SR_B);
      }
    }

    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (colBuf[i]) data[i] = colBuf[i];
        else if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) data[i] = OUT;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return checker_tile_floor_iso;
}
]);
