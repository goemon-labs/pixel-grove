window.pixelBatch("2651-iso",[
function(){
const lava_floor_iso = (() => {
  // 溶岩の床（iso） 12fps・48コマ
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

  const OUT = pack(30, 14, 22);
  const ROCK_D = pack(56, 30, 34);
  const ROCK_M = pack(82, 42, 42);
  const ROCK_H = pack(110, 58, 50);
  const ROCK_RIM = pack(144, 72, 46);
  const SIDE_LD = pack(48, 22, 28);
  const SIDE_LM = pack(74, 34, 36);
  const SIDE_RD = pack(34, 16, 22);
  const SIDE_RM = pack(54, 24, 30);
  const LAVA_D = pack(184, 52, 22);
  const LAVA_M = pack(238, 108, 28);
  const LAVA_H = pack(255, 186, 56);
  const LAVA_W = pack(255, 240, 152);

  const cx = 39.5, cy = 35.5;
  const H = 15.8, THICK = 11;

  // Voronoi seeds in iso (u, v) plane
  const seeds = [
    [-11, -11], [-1, -12], [10, -10],
    [-12, -1], [-1, 0], [11, 1],
    [-10, 10], [1, 11], [11, 10],
    [-6, -6], [6, -5], [5, 6]
  ];

  // Precompute static geometry classification
  const NN = S * S;
  const kind = new Uint8Array(NN); // 0=empty, 1=topRock, 2=topLava, 3=topRim, 4=leftWall, 5=rightWall, 6=leftLava, 7=rightLava
  const uMap = new Float32Array(NN);
  const vMap = new Float32Array(NN);
  const zMap = new Float32Array(NN);
  const varMap = new Uint8Array(NN);

  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const idx = y * S + x;
      const dx = x - cx;
      const dyTop = y - cy;
      const u = dyTop + dx * 0.5;
      const v = dyTop - dx * 0.5;
      if (Math.abs(u) <= H && Math.abs(v) <= H) {
        uMap[idx] = u; vMap[idx] = v;
        let d1 = 999, d2 = 999, id1 = 0;
        const warp = Math.sin(u * 0.42 + v * 0.28) * 1.1;
        for (let i = 0; i < seeds.length; i++) {
          const dist = Math.hypot(u - seeds[i][0], v - seeds[i][1]) + warp * 0.32;
          if (dist < d1) { d2 = d1; d1 = dist; id1 = i; }
          else if (dist < d2) d2 = dist;
        }
        const gap = d2 - d1;
        const cDist = Math.hypot(u, v);
        if (cDist < 4.7 || gap < 1.55) {
          kind[idx] = 2;
          const heat = cDist < 4.7 ? (4.7 - cDist) * 0.65 : (1.55 - gap) * 1.8;
          varMap[idx] = Math.min(3, Math.floor(heat));
        } else if (gap < 2.45 || cDist < 5.7) {
          kind[idx] = 3;
        } else {
          kind[idx] = 1;
          const h = ((Math.floor(u + 20) * 13 + Math.floor(v + 20) * 7 + id1 * 17) & 15);
          if (u < -H + 1.4 || v < -H + 1.4 || h > 11) varMap[idx] = 2;
          else if (u > H - 1.4 || v > H - 1.4) varMap[idx] = 2;
          else if (h < 4) varMap[idx] = 0;
          else varMap[idx] = 1;
        }
        continue;
      }
      // Front-left face (v = +H, dx < 0)
      if (dx <= 0 && dx >= -2 * H - 0.5) {
        const uw = dx + H;
        if (Math.abs(uw) <= H + 0.4) {
          const yTop = cy + (uw + H) * 0.5;
          const dz = y - yTop;
          if (dz > 0 && dz <= THICK) {
            uMap[idx] = uw; zMap[idx] = dz;
            const vein = Math.abs(uw - (-2.5 + Math.sin(dz * 0.7) * 1.1)) < 0.95 && dz < THICK - 1.5;
            kind[idx] = vein ? 6 : 4;
            continue;
          }
        }
      }
      // Front-right face (u = +H, dx > 0)
      if (dx > 0 && dx <= 2 * H + 0.5) {
        const vw = H - dx;
        if (Math.abs(vw) <= H + 0.4) {
          const yTop = cy + (H + vw) * 0.5;
          const dz = y - yTop;
          if (dz > 0 && dz <= THICK) {
            vMap[idx] = vw; zMap[idx] = dz;
            const vein = Math.abs(vw - (2.0 - Math.cos(dz * 0.65) * 1.1)) < 0.9 && dz < THICK - 2.0;
            kind[idx] = vein ? 7 : 5;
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
    const ph = (t / N) * TAU;
    const pulse = 0.5 + 0.5 * Math.sin(ph);
    const pulse2 = 0.5 + 0.5 * Math.sin(ph * 2 - 0.8);
    colBuf.fill(0);
    data.fill(0);

    for (let i = 0; i < NN; i++) {
      const k = kind[i];
      if (!k) continue;
      if (k === 1) {
        const v = varMap[i];
        colBuf[i] = v === 0 ? ROCK_D : v === 2 ? ROCK_H : ROCK_M;
      } else if (k === 3) {
        const x = i % S, y = (i / S) | 0;
        colBuf[i] = (pulse > 0.35 || ((x + y) & 1) === 0) ? ROCK_RIM : ROCK_H;
      } else if (k === 2) {
        const u = uMap[i], v = vMap[i];
        const wave = Math.sin(u * 0.55 + v * 0.38 - ph) * 0.5 + 0.5;
        const hot = (varMap[i] / 3) * 0.52 + pulse * 0.3 + wave * 0.18;
        colBuf[i] = hot > 0.78 ? LAVA_W : hot > 0.52 ? LAVA_H : hot > 0.25 ? LAVA_M : LAVA_D;
      } else if (k === 4) {
        const dz = zMap[i], u = uMap[i];
        const crack = (Math.floor(u * 2.1 + dz * 3.7) % 11) === 0;
        colBuf[i] = dz < 1.3 ? ROCK_D : (dz > THICK - 2 || crack ? SIDE_LD : SIDE_LM);
      } else if (k === 5) {
        const dz = zMap[i], v = vMap[i];
        const crack = (Math.floor(v * 2.3 + dz * 3.1) % 11) === 0;
        colBuf[i] = dz < 1.3 ? SIDE_RD : (dz > THICK - 2 || crack ? SIDE_RD : SIDE_RM);
      } else if (k === 6 || k === 7) {
        const dz = Math.floor(zMap[i]);
        colBuf[i] = ((dz + Math.floor(t / 6)) % 3 === 0) ? LAVA_H : LAVA_M;
      }
    }

    // Center swelling & popping molten lava bubble in iso perspective (frame 0 mid-swell)
    const bt = (t + 18) % N;
    const bcx = 39.5, bcy = 35.0;
    if (bt < 30) {
      const r = bt < 22 ? 1.4 + (bt / 22) * 3.8 : 5.2 + (bt - 22) * 0.22;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri - 1; dx <= ri + 1; dx++) {
          const dist = Math.hypot(dx / 1.15, dy * 1.1);
          if (dist <= r) {
            let c;
            if (dist >= r - 0.95) c = LAVA_D;
            else if (dx < 0 && dy < 0 && dist < r * 0.65) c = LAVA_W;
            else c = dist < r * 0.5 ? LAVA_H : LAVA_M;
            pset(Math.round(bcx + dx), Math.round(bcy + dy - r * 0.35), c);
          }
        }
      }
    } else if (bt < 42) {
      const pt = bt - 30;
      const rr = 3.2 + pt * 0.58;
      for (let dy = -8; dy <= 8; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          const dist = Math.hypot(dx / 1.45, dy * 1.25);
          if (Math.abs(dist - rr) < 0.75) pset(Math.round(bcx + dx), Math.round(bcy + dy), pt < 5 ? LAVA_W : LAVA_H);
        }
      }
      if (pt < 10) {
        const dropOff = Math.round(pt * 0.85);
        const dropUp = Math.round(pt * 1.35 - pt * pt * 0.13);
        pset(40 - 2 - dropOff, 34 - dropUp, LAVA_W);
        pset(40 + 2 + dropOff, 33 - dropUp, LAVA_H);
        pset(40, 32 - dropUp, LAVA_W);
      }
    }

    // Small fissure sparks floating briefly above cracks
    if (pulse2 > 0.58) {
      const sy = Math.round(pulse2 * 3);
      pset(27, 30 - sy, LAVA_W);
      pset(52, 37 - Math.round(pulse * 3), LAVA_H);
    }

    // Dripping hot bead down front-left vein
    const et = (t + 8) % 24;
    if (et < 9) {
      pset(Math.round(cx - 2.5 - H), Math.round(cy + (H - 2.5) * 0.5 + 1 + et), LAVA_W);
    }

    // 1px crisp dark outline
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
return lava_floor_iso;
},
function(){
const poison_swamp_iso = (() => {
  // 毒沼の床（iso） 12fps・48コマ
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

  const OUT = pack(26, 14, 34);
  const BANK_D = pack(52, 34, 62);
  const BANK_M = pack(76, 52, 74);
  const BANK_H = pack(106, 76, 92);
  const SIDE_LD = pack(46, 30, 56);
  const SIDE_LM = pack(68, 46, 70);
  const SIDE_RD = pack(34, 22, 44);
  const SIDE_RM = pack(52, 34, 56);
  const PURP_D = pack(58, 22, 92);
  const PURP_M = pack(96, 36, 138);
  const PURP_L = pack(148, 66, 194);
  const BUB_HI = pack(226, 168, 255);
  const TOX_D = pack(46, 108, 48);
  const TOX_M = pack(88, 178, 62);
  const TOX_H = pack(156, 232, 94);
  const MIST_L = pack(182, 236, 154);
  const MIST_D = pack(118, 178, 114);

  const cx = 39.5, cy = 37.5;
  const H = 15.8, THICK = 11;
  const NN = S * S;
  const kind = new Uint8Array(NN); // 0=empty,1=bank,2=sludge,3=leftWall,4=rightWall,5=lDrip,6=rDrip
  const uMap = new Float32Array(NN);
  const vMap = new Float32Array(NN);
  const zMap = new Float32Array(NN);

  function isBank(u, v) {
    const wave = Math.sin(u * 0.4) * 1.1 + Math.cos(v * 0.45) * 1.0;
    const dEdge = Math.min(H - Math.abs(u), H - Math.abs(v));
    return dEdge + wave * 0.55 < 2.8;
  }

  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      const dx = x - cx, dy = y - cy;
      const u = dy + dx * 0.5, v = dy - dx * 0.5;
      if (Math.abs(u) <= H && Math.abs(v) <= H) {
        uMap[i] = u; vMap[i] = v;
        kind[i] = isBank(u, v) ? 1 : 2;
        continue;
      }
      if (dx <= 0 && dx >= -2 * H - 0.5) {
        const uw = dx + H;
        if (Math.abs(uw) <= H + 0.4) {
          const dz = y - (cy + (uw + H) * 0.5);
          if (dz > 0 && dz <= THICK) {
            uMap[i] = uw; zMap[i] = dz;
            const drip = (Math.abs(uw + 7) < 0.85 && dz < 7) || (Math.abs(uw - 5) < 0.85 && dz < 5.5);
            kind[i] = drip ? 5 : 3;
            continue;
          }
        }
      }
      if (dx > 0 && dx <= 2 * H + 0.5) {
        const vw = H - dx;
        if (Math.abs(vw) <= H + 0.4) {
          const dz = y - (cy + (H + vw) * 0.5);
          if (dz > 0 && dz <= THICK) {
            vMap[i] = vw; zMap[i] = dz;
            const drip = (Math.abs(vw + 4) < 0.85 && dz < 6.5) || (Math.abs(vw - 8) < 0.85 && dz < 4.5);
            kind[i] = drip ? 6 : 4;
          }
        }
      }
    }
  }

  // Three bubbles in iso (u,v) coordinates
  const bubbles = [
    [-5.5, -3.5, 0],
    [5.5, -2.0, 16],
    [-0.5, 6.0, 32]
  ];
  const colBuf = new Uint32Array(NN);

  function pset(x, y, c) {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) colBuf[y * S + x] = c;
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
      if (k === 1) {
        const u = uMap[i], v = vMap[i];
        const edgeRim = u > H - 1.1 || v > H - 1.1 || u < -H + 1.1 || v < -H + 1.1;
        colBuf[i] = edgeRim ? BANK_H : ((x * 3 + y * 5) % 9 === 0 ? BANK_D : BANK_M);
      } else if (k === 2) {
        const u = uMap[i], v = vMap[i];
        const s1 = Math.sin(u * 0.36 + v * 0.22 + ph);
        const s2 = Math.cos(u * 0.25 - v * 0.42 - ph);
        const val = s1 + s2;
        let c;
        if (val > 0.95) c = TOX_H;
        else if (val > 0.32) c = TOX_M;
        else if (val > -0.15) c = ((x + y) & 1) ? TOX_D : PURP_L;
        else if (val > -0.85) c = PURP_M;
        else c = PURP_D;
        if (isBank(u - 1, v - 1)) c = PURP_D;
        colBuf[i] = c;
      } else if (k === 3) {
        const dz = zMap[i];
        colBuf[i] = dz < 1.3 ? OUT : dz > THICK - 2 ? SIDE_LD : ((x * 5 + y * 3) % 9 === 0 ? SIDE_LD : SIDE_LM);
      } else if (k === 4) {
        const dz = zMap[i];
        colBuf[i] = dz < 1.3 ? OUT : dz > THICK - 2 ? SIDE_RD : ((x * 7 + y * 3) % 9 === 0 ? SIDE_RD : SIDE_RM);
      } else {
        colBuf[i] = ((Math.floor(zMap[i]) + (t >> 3)) & 1) ? TOX_M : TOX_H;
      }
    }

    // Sequential 3 purple swamp bubbles rising & popping
    for (const [bu, bv, delay] of bubbles) {
      const bt = (t + N - delay + 8) % N;
      const bx = cx + (bu - bv);
      const by = cy + (bu + bv) * 0.5;
      if (bt < 20) {
        const grow = bt < 14 ? bt / 14 : 1 + (bt - 14) * 0.08;
        const r = 1.4 + grow * 3.1;
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const dist = Math.hypot(dx, dy * 1.1);
            if (dist <= r) {
              const px = Math.round(bx + dx), py = Math.round(by + dy - r * 0.45);
              if (dist >= r - 0.9) pset(px, py, OUT);
              else if (dx <= -0.4 && dy <= -0.4 && dist < r * 0.65) pset(px, py, BUB_HI);
              else pset(px, py, dist < r * 0.6 ? PURP_L : PURP_M);
            }
          }
        }
      } else if (bt < 29) {
        const pt = bt - 20;
        const rr = 2.6 + pt * 0.58;
        for (let dy = -6; dy <= 6; dy++) {
          for (let dx = -9; dx <= 9; dx++) {
            const dist = Math.hypot(dx / 1.4, dy * 1.3);
            if (Math.abs(dist - rr) < 0.72) pset(Math.round(bx + dx), Math.round(by + dy), pt < 4 ? BUB_HI : TOX_H);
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

    // Pale green opaque dithered mist drifting up (no heavy dark outline crust!)
    for (let m = 0; m < 3; m++) {
      const mt = (t + m * 16) % N;
      const my = Math.round(40 - (mt / N) * 24);
      const mx = Math.round(28 + m * 11 + Math.sin(ph + m * 2.1) * 3);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const w = 1 - (dx * dx) / 26 - (dy * dy) / 6;
          if (w <= 0) continue;
          const px = mx + dx, py = my + dy;
          if (px >= 3 && px < S - 3 && py >= 3 && py < S - 3 && ((px + py) & 1) === 0 && (w > 0.36 || (px & 1) === 0)) {
            if (mt < 38 || ((px + py * 3) & 3) === 0) data[py * S + px] = w > 0.62 ? MIST_L : MIST_D;
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return poison_swamp_iso;
},
function(){
const ice_floor_iso = (() => {
  // 氷の床（iso） 12fps・48コマ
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

  const OUT = pack(24, 46, 86);
  const DEEP = pack(52, 114, 184);
  const MID = pack(96, 178, 232);
  const LIGHT = pack(152, 224, 250);
  const PALE = pack(206, 244, 255);
  const WHITE = pack(255, 255, 255);
  const SL_D = pack(46, 98, 168);
  const SL_M = pack(74, 148, 212);
  const SL_H = pack(132, 206, 246);
  const SR_D = pack(34, 76, 138);
  const SR_M = pack(58, 120, 184);
  const SR_H = pack(106, 184, 230);

  const cx = 39.5, cy = 35.5;
  const H = 15.8, THICK = 11;
  const NN = S * S;
  const kind = new Uint8Array(NN);
  const uMap = new Float32Array(NN);
  const vMap = new Float32Array(NN);
  const zMap = new Float32Array(NN);
  const crack = new Uint8Array(NN);

  // Surface cracks in iso (u,v)
  const segs = [
    [-10, -4, -3, 1], [-3, 1, 2, 5], [-3, 1, 4, -5],
    [5, -9, 8, -2], [8, -2, 13, 1], [8, -2, 2, 3],
    [-8, 8, -2, 11], [2, 8, 9, 10]
  ];
  function onCrack(u, v) {
    for (const [x0, y0, x1, y1] of segs) {
      const vx = x1 - x0, vy = y1 - y0;
      const l2 = vx * vx + vy * vy;
      const p = Math.max(0, Math.min(1, ((u - x0) * vx + (v - y0) * vy) / l2));
      if (Math.hypot(u - (x0 + vx * p), v - (y0 + vy * p)) < 0.55) return 1;
    }
    return 0;
  }

  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      const dx = x - cx, dy = y - cy;
      const u = dy + dx * 0.5, v = dy - dx * 0.5;
      if (Math.abs(u) <= H && Math.abs(v) <= H) {
        kind[i] = 1; uMap[i] = u; vMap[i] = v;
        crack[i] = onCrack(u, v);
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

  const crystals = [[-6, -3], [4, 2], [-2, 7]];
  const colBuf = new Uint32Array(NN);

  function sparkle(px, py, r, col) {
    for (let k = -r; k <= r; k++) {
      if (px + k >= 2 && px + k < S - 2 && py >= 2 && py < S - 2) colBuf[py * S + (px + k)] = col;
      if (px >= 2 && px < S - 2 && py + k >= 2 && py + k < S - 2) colBuf[(py + k) * S + px] = col;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = ((t + 16) % N) / N * 66 - 33;
    colBuf.fill(0);
    data.fill(0);

    for (let i = 0; i < NN; i++) {
      const k = kind[i];
      if (!k) continue;
      const x = i % S, y = (i / S) | 0;
      if (k === 1) {
        const u = uMap[i], v = vMap[i];
        const diag = (u + v + 2 * H) / (4 * H);
        let c = diag < 0.28 ? LIGHT : diag < 0.65 ? MID : DEEP;
        if (Math.abs(diag - 0.28) < 0.06 && ((x + y) & 1)) c = MID;
        if (Math.abs(diag - 0.65) < 0.06 && ((x + y) & 1)) c = DEEP;

        for (const [cu, cv] of crystals) {
          const d = Math.abs(u - cu) + Math.abs(v - cv);
          if (d < 3.2) c = diag < 0.5 ? LIGHT : MID;
          else if (d < 4.8 && ((x + y) & 1)) c = DEEP;
        }
        if (u > H - 1.1 || v > H - 1.1 || u < -H + 1.1 || v < -H + 1.1) c = PALE;
        const dp = ((x - cx) * 0.52 + (y - cy) * 0.85) - sheenPos;
        if (Math.abs(dp) < 2.6) c = WHITE;
        else if (Math.abs(dp - 4.8) < 1.2) c = PALE;
        if (crack[i]) c = Math.abs(dp) < 4 ? WHITE : PALE;
        colBuf[i] = c;
      } else if (k === 2) {
        const dz = zMap[i], u = uMap[i];
        const stripe = ((u + H + dz * 1.4) % 9.5 + 9.5) % 9.5;
        let c = dz < 1.3 ? WHITE : dz < 3.2 ? SL_H : dz > THICK - 2.5 ? SL_D : SL_M;
        if (stripe < 1.5 && dz > 1.3) c = LIGHT;
        else if (stripe < 2.2 && dz > 1.3) c = PALE;
        colBuf[i] = c;
      } else {
        const dz = zMap[i], v = vMap[i];
        const stripe = ((v + H + dz * 1.4) % 9.5 + 9.5) % 9.5;
        let c = dz < 1.3 ? PALE : dz < 3.2 ? SR_H : dz > THICK - 2.5 ? SR_D : SR_M;
        if (stripe < 1.5 && dz > 1.3) c = MID;
        colBuf[i] = c;
      }
    }

    // Embedded crystals flash when sheen crosses
    for (const [cu, cv] of crystals) {
      const sx = Math.round(cx + (cu - cv));
      const sy = Math.round(cy + (cu + cv) * 0.5);
      const hitPos = (sx - cx) * 0.52 + (sy - cy) * 0.85;
      const delta = Math.abs(sheenPos - hitPos);
      if (delta < 12) {
        sparkle(sx, sy, delta < 3.5 ? 3 : delta < 7.5 ? 2 : 1, delta < 6 ? WHITE : PALE);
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
return ice_floor_iso;
},
function(){
const snowfield_tile_iso = (() => {
  // 雪原のタイル（iso） 12fps・48コマ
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

  const OUT = pack(48, 70, 110);
  const SIDE_LD = pack(98, 128, 174);
  const SIDE_LM = pack(136, 168, 208);
  const SIDE_RD = pack(78, 108, 152);
  const SIDE_RM = pack(112, 144, 184);
  const SHAD_D = pack(148, 178, 214);
  const SHAD_M = pack(184, 210, 238);
  const SHAD_L = pack(218, 236, 250);
  const SNOW_W = pack(255, 255, 255);
  const GLINT_C = pack(166, 232, 255);

  const cx = 39.5, cy = 36.5;
  const H = 15.6, THICK = 11;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const baseBuf = new Uint32Array(NN);

  function driftH(u, v) {
    const m1 = Math.exp(-(((u + 5.5) ** 2) / 55 + ((v + 4.5) ** 2) / 48));
    const m2 = Math.exp(-(((u - 6.0) ** 2) / 52 + ((v + 1.5) ** 2) / 55));
    const m3 = Math.exp(-(((u + 0.5) ** 2) / 68 + ((v - 6.5) ** 2) / 44));
    const edge = Math.min(H - Math.abs(u), H - Math.abs(v)) / 4.2;
    return (m1 * 0.9 + m2 * 0.78 + m3 * 0.85) * Math.min(1, Math.max(0, edge));
  }

  // Static plump rounded snowdrift iso slab
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      const dx = x - cx, dy = y - cy;
      const u = dy + dx * 0.5, v = dy - dx * 0.5;
      // Soft slightly rounded diamond corners
      const cornerCut = Math.max(0, Math.abs(u) - (H - 2.2)) + Math.max(0, Math.abs(v) - (H - 2.2));
      if (Math.abs(u) <= H && Math.abs(v) <= H && cornerCut <= 2.3) {
        const h = driftH(u, v);
        const hx = driftH(u + 0.8, v - 0.8) - h;
        const hy = driftH(u + 0.8, v + 0.8) - h;
        const lit = h * 0.68 - hx * 1.4 - hy * 2.2;
        const edgeRim = Math.min(H - Math.abs(u), H - Math.abs(v)) < 1.3;
        let c;
        if (edgeRim && (u > 0 || v > 0)) c = SHAD_D;
        else if (lit > 0.34) c = SNOW_W;
        else if (lit > 0.14) c = SHAD_L;
        else if (lit > -0.02) c = ((x + y) & 1) ? SHAD_L : SHAD_M;
        else c = SHAD_M;
        if (u < -H + 1.3 || v < -H + 1.3) c = SHAD_L;
        baseBuf[i] = c;
        continue;
      }
      if (dx <= 0 && dx >= -2 * H - 0.5) {
        const uw = dx + H;
        if (Math.abs(uw) <= H + 0.2) {
          const dz = y - (cy + (uw + H) * 0.5);
          const droop = Math.round(Math.sin(uw * 0.55) * 1.2 + Math.cos(uw * 0.3) * 0.8) + 2.5;
          if (dz > -0.5 && dz <= THICK) {
            baseBuf[i] = dz < droop ? (dz < droop - 1.1 ? SNOW_W : SHAD_L) : (dz < droop + 1.1 ? SIDE_LD : (dz > THICK - 2 ? SIDE_LD : SIDE_LM));
            continue;
          }
        }
      }
      if (dx > 0 && dx <= 2 * H + 0.5) {
        const vw = H - dx;
        if (Math.abs(vw) <= H + 0.2) {
          const dz = y - (cy + (H + vw) * 0.5);
          const droop = Math.round(Math.cos(vw * 0.5) * 1.1 + Math.sin(vw * 0.33) * 0.8) + 2.5;
          if (dz > -0.5 && dz <= THICK) {
            baseBuf[i] = dz < droop ? (dz < droop - 1.1 ? SHAD_L : SHAD_M) : (dz < droop + 1.1 ? SIDE_RD : (dz > THICK - 2 ? SIDE_RD : SIDE_RM));
          }
        }
      }
    }
  }

  const sparkles = [[-6.5, -3.5, 0], [6.5, -1.5, 16], [-1.0, 6.0, 32]];

  function pset(x, y, c) {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) colBuf[y * S + x] = c;
  }
  function drawStar(px, py, r, ph) {
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= Math.max(0, r - 1) ? SNOW_W : (r === 1 ? SHAD_D : GLINT_C);
      pset(px + k, py, col);
      pset(px, py + k, col);
    }
    if (r >= 2) {
      const dc = ph ? GLINT_C : SHAD_D;
      pset(px - 1, py - 1, dc); pset(px + 1, py - 1, dc);
      pset(px - 1, py + 1, SHAD_D); pset(px + 1, py + 1, SHAD_D);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    colBuf.set(baseBuf);
    data.fill(0);

    for (const [su, sv, delay] of sparkles) {
      const st = (t + 6 + N - delay) % N;
      const sx = Math.round(cx + (su - sv));
      const sy = Math.round(cy + (su + sv) * 0.5);
      if (st < 14) {
        drawStar(sx, sy, st < 4 ? 1 : st < 9 ? 3 : 2, st & 1);
      } else if (st < 18) {
        pset(sx, sy, GLINT_C);
      }
    }
    const gt = t % 24;
    if (gt < 10) pset(28, 37, GLINT_C);
    if (gt >= 12 && gt < 22) pset(50, 32, GLINT_C);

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
return snowfield_tile_iso;
},
function(){
const cobblestone_tile_iso = (() => {
  // 石畳のタイル（iso） 12fps・48コマ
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

  const OUT = pack(34, 28, 32);
  const MORTAR = pack(60, 52, 50);
  const MOSS_D = pack(44, 88, 46);
  const MOSS_H = pack(88, 152, 68);
  const ST_D = pack(92, 82, 74);
  const ST_M = pack(126, 114, 102);
  const ST_L = pack(158, 146, 132);
  const ST_HI = pack(208, 200, 188);
  const WET_HI = pack(242, 246, 250);
  const SL_D = pack(64, 54, 52);
  const SL_M = pack(94, 82, 74);
  const SR_D = pack(46, 40, 38);
  const SR_M = pack(72, 62, 58);

  const cx = 39.5, cy = 35.5;
  const H = 15.8, THICK = 11;
  const NN = S * S;
  const cls = new Uint8Array(NN); // 0=empty,1=mortar,2=moss,3=stoneD,4=stoneM,5=stoneL,6=leftWall,7=rightWall
  const uMap = new Float32Array(NN);
  const vMap = new Float32Array(NN);
  const zMap = new Float32Array(NN);

  // Uneven cut stones in iso (u, v) plane
  const stones = [];
  const rowDiv = [-15.2, -7.5, 0.2, 7.8, 15.2];
  const splits = [
    [-15.2, -4.5, 5.2, 15.2],
    [-15.2, -8.2, 1.8, 9.8, 15.2],
    [-15.2, -3.5, 6.8, 15.2],
    [-15.2, -7.2, 3.0, 15.2]
  ];
  for (let r = 0; r < 4; r++) {
    const v0 = rowDiv[r], v1 = rowDiv[r + 1];
    const sp = splits[r];
    for (let c = 0; c < sp.length - 1; c++) {
      stones.push([sp[c], v0, sp[c + 1], v1, ((r * 3 + c * 5) % 3) - 1]);
    }
  }

  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      const dx = x - cx, dy = y - cy;
      const u = dy + dx * 0.5, v = dy - dx * 0.5;
      if (Math.abs(u) <= H && Math.abs(v) <= H) {
        uMap[i] = u; vMap[i] = v;
        cls[i] = 1;
        for (const [u0, v0, u1, v1, ts] of stones) {
          if (u > u0 + 0.55 && u < u1 - 0.55 && v > v0 + 0.55 && v < v1 - 0.55) {
            // Rounded chamfered corners
            const cU = Math.min(u - (u0 + 0.55), (u1 - 0.55) - u);
            const cV = Math.min(v - (v0 + 0.55), (v1 - 0.55) - v);
            if (cU + cV < 1.1) continue;
            if (u < u0 + 1.35 || v < v0 + 1.35) cls[i] = 5;
            else if (u > u1 - 1.35 || v > v1 - 1.35) cls[i] = 3;
            else cls[i] = ((Math.floor(u + 20) * 11 + Math.floor(v + 20) * 5) % 17 === 0) ? 3 : (ts > 0 ? 5 : 4);
            break;
          }
        }
        // Mortar moss tufts
        if (cls[i] === 1) {
          const mossHit = Math.sin(u * 0.72 + v * 0.51) > 0.72 || Math.cos(u * 0.43 - v * 0.88) > 0.78;
          if (mossHit) cls[i] = 2;
        }
        continue;
      }
      if (dx <= 0 && dx >= -2 * H - 0.5) {
        const uw = dx + H;
        if (Math.abs(uw) <= H + 0.4) {
          const dz = y - (cy + (uw + H) * 0.5);
          if (dz > 0 && dz <= THICK) { cls[i] = 6; uMap[i] = uw; zMap[i] = dz; continue; }
        }
      }
      if (dx > 0 && dx <= 2 * H + 0.5) {
        const vw = H - dx;
        if (Math.abs(vw) <= H + 0.4) {
          const dz = y - (cy + (H + vw) * 0.5);
          if (dz > 0 && dz <= THICK) { cls[i] = 7; vMap[i] = vw; zMap[i] = dz; }
        }
      }
    }
  }

  const colBuf = new Uint32Array(NN);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheen = ((t + 16) % N) / N * 74 - 37;
    colBuf.fill(0);
    data.fill(0);

    for (let i = 0; i < NN; i++) {
      const k = cls[i];
      if (!k) continue;
      const x = i % S, y = (i / S) | 0;
      if (k === 1) colBuf[i] = MORTAR;
      else if (k === 2) colBuf[i] = ((x + y) & 1) ? MOSS_H : MOSS_D;
      else if (k === 6) {
        const dz = zMap[i], u = uMap[i];
        const row = dz > 5.5 ? 1 : 0;
        const seam = Math.abs(dz - 5.5) < 0.65 || ((u + H + row * 4.5) % 9.0) < 0.9;
        colBuf[i] = dz < 1.2 ? ST_D : seam ? SL_D : (dz > THICK - 2 ? SL_D : SL_M);
        if (dz > 1.2 && dz < 3.0 && Math.sin(u * 1.1) > 0.78) colBuf[i] = MOSS_D;
      } else if (k === 7) {
        const dz = zMap[i], v = vMap[i];
        const row = dz > 5.5 ? 1 : 0;
        const seam = Math.abs(dz - 5.5) < 0.65 || ((v + H + row * 4.5) % 9.0) < 0.9;
        colBuf[i] = dz < 1.2 ? SR_D : seam ? SR_D : (dz > THICK - 2 ? SR_D : SR_M);
      } else {
        let c = k === 5 ? ST_L : k === 3 ? ST_D : ST_M;
        const dp = ((x - cx) * 0.55 + (y - cy) * 0.82) - sheen;
        if (Math.abs(dp) < 2.2) c = k === 5 ? WET_HI : ST_HI;
        else if (Math.abs(dp - 4.2) < 1.1 && k !== 3) c = ST_L;
        colBuf[i] = c;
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
return cobblestone_tile_iso;
},
function(){
const sand_ripple_tile_iso = (() => {
  // 砂紋の砂地（iso） 12fps・48コマ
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

  const OUT = pack(72, 42, 24);
  const SL_D = pack(142, 92, 48);
  const SL_M = pack(182, 126, 66);
  const SL_H = pack(214, 162, 90);
  const SR_D = pack(116, 72, 36);
  const SR_M = pack(154, 102, 52);
  const SR_H = pack(186, 134, 72);
  const SAND_D = pack(182, 128, 64);
  const SAND_M = pack(220, 168, 88);
  const SAND_L = pack(244, 206, 126);
  const SAND_HI = pack(255, 240, 182);
  const SPARK = pack(255, 255, 232);

  const cx = 39.5, cy = 35.5;
  const H = 15.8, THICK = 11;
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
      if (Math.abs(u) <= H && Math.abs(v) <= H) {
        kind[i] = 1; uMap[i] = u; vMap[i] = v; continue;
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

  const grains = [
    [-12, -9, 0], [-6, -2, 1], [-10, 4, 2], [-2, 8, 0],
    [-11, 0, 1], [-4, -10, 2], [-8, -6, 1], [1, 2, 0]
  ];
  const colBuf = new Uint32Array(NN);
  function pset(x, y, c) {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) colBuf[y * S + x] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    colBuf.fill(0);
    data.fill(0);

    for (let i = 0; i < NN; i++) {
      const k = kind[i];
      if (!k) continue;
      const x = i % S, y = (i / S) | 0;
      if (k === 1) {
        const u = uMap[i], v = vMap[i];
        const crest = Math.sin((u + v * 0.6) * 1.18 + Math.sin(u * 0.25 - v * 0.22) * 1.5);
        const glint = Math.sin((u - v) * 0.22 - ph * 2);
        let c;
        if (crest > 0.62) c = glint > 0.8 ? SPARK : SAND_HI;
        else if (crest > 0.14) c = SAND_L;
        else if (crest > -0.45) c = (((x + y) & 1) && crest > -0.15) ? SAND_L : SAND_M;
        else c = SAND_D;
        if (u > H - 1.0 || v > H - 1.0) c = SAND_L;
        colBuf[i] = c;
      } else if (k === 2) {
        const dz = zMap[i], u = uMap[i];
        const strata = Math.sin(u * 0.4 + dz * 1.1) > 0.3;
        colBuf[i] = dz < 1.2 ? SAND_D : dz < 3.0 ? SL_H : dz > THICK - 2 ? SL_D : (strata ? SL_D : SL_M);
      } else {
        const dz = zMap[i], v = vMap[i];
        const strata = Math.sin(v * 0.4 + dz * 1.1) > 0.3;
        colBuf[i] = dz < 1.2 ? SAND_D : dz < 3.0 ? SR_H : dz > THICK - 2 ? SR_D : (strata ? SR_D : SR_M);
      }
    }

    // Wind-blown sand grains skimming rightward across iso top surface
    const span = H * 1.65;
    for (const [gu0, gv0, sp] of grains) {
      const spd = sp === 1 ? 2 : 1;
      const p = ((t * spd) % N) / N;
      const off = ((p * span * 2) % span) - span * 0.5;
      const u = gu0 + off;
      const v = gv0 - off * 0.2;
      if (Math.abs(u) <= H - 1.5 && Math.abs(v) <= H - 1.5) {
        const gx = Math.round(cx + (u - v));
        const gy = Math.round(cy + (u + v) * 0.5 - Math.abs(Math.sin(ph * 2 + gu0)));
        pset(gx, gy, SPARK);
        pset(gx - 1, gy, SAND_HI);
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
return sand_ripple_tile_iso;
},
function(){
const oasis_spring_iso = (() => {
  // 砂漠のオアシス（iso） 12fps・48コマ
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

  const OUT = pack(44, 30, 22);
  const SAND_D = pack(176, 122, 60);
  const SAND_M = pack(218, 166, 86);
  const SAND_H = pack(246, 212, 134);
  const SL_D = pack(132, 86, 42);
  const SL_M = pack(174, 120, 62);
  const SR_D = pack(108, 68, 34);
  const SR_M = pack(146, 98, 48);
  const WATER_D = pack(18, 108, 134);
  const WATER_M = pack(36, 168, 186);
  const WATER_L = pack(92, 222, 228);
  const FOAM = pack(232, 252, 255);
  const GRASS_D = pack(36, 108, 44);
  const GRASS_M = pack(72, 166, 62);
  const GRASS_H = pack(144, 214, 78);
  const TRUNK_D = pack(86, 52, 30);
  const TRUNK_M = pack(132, 82, 46);
  const TRUNK_H = pack(174, 116, 66);
  const LEAF_D = pack(24, 96, 48);
  const LEAF_M = pack(56, 154, 62);
  const LEAF_H = pack(126, 206, 80);

  const cx = 38.5, cy = 47.5;
  const H = 15.2, THICK = 9;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const pBuf = new Uint32Array(NN);

  const kind = new Uint8Array(NN);
  const uMap = new Float32Array(NN);
  const vMap = new Float32Array(NN);
  const zMap = new Float32Array(NN);
  const pu = -1.5, pv = 1.5; // slight offset pool center leaving right bank for palm

  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      const dx = x - cx, dy = y - cy;
      const u = dy + dx * 0.5, v = dy - dx * 0.5;
      if (Math.abs(u) <= H && Math.abs(v) <= H) {
        kind[i] = 1; uMap[i] = u; vMap[i] = v; continue;
      }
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

  function stamp(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) buf[yi * S + xi] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const sway = Math.sin(ph) * 1.4;
    colBuf.fill(0);
    pBuf.fill(0);
    data.fill(0);

    // 1. Desert iso slab with turquoise spring pool and lush rim grass
    for (let i = 0; i < NN; i++) {
      const k = kind[i];
      if (!k) continue;
      const x = i % S, y = (i / S) | 0;
      if (k === 1) {
        const u = uMap[i], v = vMap[i];
        const pd = Math.hypot((u - pu) / 8.8, (v - pv) / 8.2) + Math.sin(u * 0.55 + v * 0.45) * 0.06;
        if (pd < 1.0) {
          let c = pd < 0.42 ? WATER_D : pd < 0.78 ? WATER_M : WATER_L;
          if (pd > 0.86 && u + v < pu + pv + 2) c = SAND_D;
          for (const off of [0, 24]) {
            const rp = ((t + off) % N) / N;
            const rr = rp * 0.9;
            if (Math.abs(pd - rr) < 0.095 && rp < 0.92) c = rp < 0.5 ? FOAM : WATER_L;
          }
          colBuf[i] = c;
        } else if (pd < 1.28) {
          const g = (x * 5 + y * 7) % 7;
          colBuf[i] = g === 0 ? GRASS_D : g > 4 ? GRASS_H : GRASS_M;
        } else {
          const dune = Math.sin(u * 0.65 + v * 0.25);
          colBuf[i] = (u > H - 1.1 || v > H - 1.1) ? SAND_H : (dune > 0.45 ? SAND_H : dune < -0.5 ? SAND_D : SAND_M);
        }
      } else if (k === 2) {
        const dz = zMap[i];
        colBuf[i] = dz < 1.2 ? SAND_D : dz > THICK - 2 ? SL_D : SL_M;
      } else {
        const dz = zMap[i];
        colBuf[i] = dz < 1.2 ? SR_D : dz > THICK - 2 ? SR_D : SR_M;
      }
    }

    // Extra crisp sparkles on spring surface
    const wx = Math.round(cx + (pu - pv)), wy = Math.round(cy + (pu + pv) * 0.5);
    if ((t % 12) < 5) stamp(colBuf, wx - 4, wy - 1, FOAM);
    if (((t + 6) % 12) < 5) stamp(colBuf, wx + 5, wy + 1, FOAM);

    // 2. Small palm tree rising from the right desert bank (u=+4, v=-7) in own buffer for crisp outline
    const bx = cx + (4 - (-7.2));
    const by = cy + (4 + (-7.2)) * 0.5;
    let topX = bx, topY = by;
    for (let s = 0; s <= 24; s++) {
      const f = s / 24;
      const px = Math.round(bx + Math.sin(f * 1.45) * 4.5 + sway * f * 0.65);
      const py = Math.round(by - s * 1.18);
      topX = px; topY = py;
      const hw = f < 0.3 ? 2 : 1;
      for (let dx = -hw; dx <= hw; dx++) {
        stamp(pBuf, px + dx, py, dx === -hw ? TRUNK_H : dx === hw ? TRUNK_D : ((s % 3 === 0) ? TRUNK_D : TRUNK_M));
      }
    }
    stamp(pBuf, topX - 2, topY + 2, TRUNK_D);
    stamp(pBuf, topX + 2, topY + 2, TRUNK_M);

    // 5 lush curved palm fronds swaying in wind
    const fronds = [
      [-14, -2, -2], [-10, -9, -1], [1, -11, 0], [11, -7, 1], [13, 0, 2]
    ];
    for (const [fx, fy, side] of fronds) {
      const sx = fx + sway * 1.15;
      const sy = fy + Math.sin(ph + side) * 1.0;
      for (let s = 0; s <= 15; s++) {
        const f = s / 15;
        const px = Math.round(topX + sx * f);
        const py = Math.round(topY + sy * f + f * f * 8.0);
        stamp(pBuf, px, py, f < 0.5 ? LEAF_H : LEAF_M);
        if (f > 0.14 && f < 0.82) {
          stamp(pBuf, px, py + 1, LEAF_D);
          stamp(pBuf, px, py - 1, f < 0.48 ? LEAF_H : LEAF_M);
        }
      }
    }

    // Composite palm tree with crisp 1px dark outline onto slab
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (pBuf[i]) colBuf[i] = pBuf[i];
        else if (pBuf[i - 1] || pBuf[i + 1] || pBuf[i - S] || pBuf[i + S]) colBuf[i] = OUT;
      }
    }

    // Final outer 1px outline around entire diorama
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
return oasis_spring_iso;
},
function(){
const crystal_cave_iso = (() => {
  // 水晶の洞窟（iso） 12fps・48コマ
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

  const OUT = pack(18, 12, 28);
  const ROCK_D = pack(42, 34, 58);
  const ROCK_M = pack(66, 54, 86);
  const ROCK_H = pack(96, 82, 118);
  const ROCK_R = pack(54, 42, 72);
  const CAVE_BG = pack(14, 14, 34);
  const CAVE_G1 = pack(24, 36, 78);
  const CAVE_G2 = pack(44, 78, 134);
  const CAVE_G3 = pack(86, 152, 210);
  const BL_D = pack(26, 72, 166);
  const BL_M = pack(58, 148, 236);
  const BL_L = pack(126, 218, 255);
  const PU_D = pack(78, 34, 146);
  const PU_M = pack(142, 74, 224);
  const PU_L = pack(212, 148, 255);
  const WHITE = pack(255, 255, 255);

  const cx = 39.5, cy = 49.5;
  const H = 15.2, THICK = 8;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const pBuf = new Uint32Array(NN);
  const baseBuf = new Uint32Array(NN);

  // Build isometric rocky cave base + rocky arch back dome
  for (let y = 2; y < S - 2; y++) {
    for (let x = 2; x < S - 2; x++) {
      const i = y * S + x;
      const dx = x - cx, dy = y - cy;
      const u = dy + dx * 0.5, v = dy - dx * 0.5;
      if (Math.abs(u) <= H && Math.abs(v) <= H) {
        const edge = u > H - 1.2 || v > H - 1.2;
        const n = Math.sin(u * 0.45 + v * 0.35);
        baseBuf[i] = edge ? ROCK_H : (n > 0.35 ? ROCK_M : ROCK_D);
        continue;
      }
      if (dx <= 0 && dx >= -2 * H - 0.5) {
        const uw = dx + H;
        if (Math.abs(uw) <= H + 0.4) {
          const dz = y - (cy + (uw + H) * 0.5);
          if (dz > 0 && dz <= THICK) { baseBuf[i] = dz < 1.3 ? ROCK_D : (dz > THICK - 2 ? ROCK_D : ROCK_M); continue; }
        }
      }
      if (dx > 0 && dx <= 2 * H + 0.5) {
        const vw = H - dx;
        if (Math.abs(vw) <= H + 0.4) {
          const dz = y - (cy + (H + vw) * 0.5);
          if (dz > 0 && dz <= THICK) { baseBuf[i] = dz < 1.3 ? ROCK_D : ROCK_R; }
        }
      }
    }
  }

  function inRock(x, y) {
    const nx = (x - cx) / 26.5;
    const ny = (y - 36.5) / 22.5;
    if (y > 53) return false;
    const bump = Math.sin(x * 0.28) * 0.08 + Math.cos(y * 0.32) * 0.07;
    return nx * nx + ny * ny + bump < 1.0 && y >= 13;
  }
  function inOpening(x, y) {
    if (y > 52) return false;
    const nx = (x - cx) / 15.8;
    const ny = (y - 40.5) / 15.5;
    return nx * nx + ny * ny < 1.0;
  }

  // Faceted crystal pillars sticking out in 3D from cave mouth
  const crystals = [
    [24, 51, 14, 24, 4.2, false, 0],
    [27, 52, 21, 35, 3.2, true, 1],
    [54, 51, 63, 25, 4.2, true, 2],
    [50, 52, 56, 36, 3.2, false, 3],
    [32, 22, 35, 33, 3.0, false, 4],
    [47, 22, 43, 32, 3.0, true, 5],
    [18, 43, 27, 40, 2.8, true, 6],
    [59, 44, 51, 41, 2.6, false, 7]
  ];

  function stampCrystal(bx, by, tx, ty, hw, isPurp, pulseT) {
    const vx = tx - bx, vy = ty - by;
    const len = Math.hypot(vx, vy);
    const nx = -vy / len, ny = vx / len;
    const cD = isPurp ? PU_D : BL_D;
    const cM = isPurp ? PU_M : BL_M;
    const cL = isPurp ? PU_L : BL_L;
    const minX = Math.max(3, Math.floor(Math.min(bx, tx) - hw - 1));
    const maxX = Math.min(S - 4, Math.ceil(Math.max(bx, tx) + hw + 1));
    const minY = Math.max(3, Math.floor(Math.min(by, ty) - hw - 1));
    const maxY = Math.min(S - 4, Math.ceil(Math.max(by, ty) + hw + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x - bx, py = y - by;
        const along = (px * vx + py * vy) / len;
        if (along < 0 || along > len) continue;
        const side = px * nx + py * ny;
        const tA = along / len;
        const wHere = tA < 0.7 ? hw : hw * (1 - (tA - 0.7) / 0.3);
        if (Math.abs(side) > wHere) continue;
        let c = side < -0.45 ? cL : side > 0.65 ? cD : cM;
        if (Math.abs(side) < 0.8) c = Math.abs(tA - pulseT) < 0.17 ? WHITE : cL;
        pBuf[y * S + x] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const glow = 0.5 + 0.5 * Math.sin(ph);
    colBuf.set(baseBuf);
    data.fill(0);

    // 1. Cutaway cave rock dome & glowing interior pulse
    for (let y = 12; y <= 53; y++) {
      for (let x = 11; x <= 68; x++) {
        if (!inRock(x, y)) continue;
        const i = y * S + x;
        if (inOpening(x, y)) {
          const dist = Math.hypot((x - cx) / 15.8, (y - 42) / 15);
          const val = (1 - dist) * (0.55 + glow * 0.45);
          let c = CAVE_BG;
          if (val > 0.72) c = CAVE_G3;
          else if (val > 0.45) c = CAVE_G2;
          else if (val > 0.22) c = ((x + y) & 1) ? CAVE_G1 : CAVE_BG;
          colBuf[i] = c;
        } else {
          const nearHole = inOpening(x - 1, y) || inOpening(x + 1, y) || inOpening(x, y - 1) || inOpening(x, y + 1);
          if (nearHole) { colBuf[i] = OUT; continue; }
          const strata = Math.sin(x * 0.25 + y * 0.35);
          const rightShade = x > cx + 7;
          colBuf[i] = y > 49 ? ROCK_D : (strata > 0.55 || y < 22) ? (rightShade ? ROCK_M : ROCK_H) : (rightShade ? ROCK_R : ((x * 3 + y * 5) % 9 === 0 ? ROCK_D : ROCK_M));
        }
      }
    }

    // 2. Floor glow reflection inside cave opening
    const floorLit = glow > 0.4 ? CAVE_G3 : CAVE_G2;
    colBuf[49 * S + 37] = floorLit;
    colBuf[49 * S + 38] = WHITE;
    colBuf[50 * S + 42] = floorLit;

    // 3. Faceted crystals with crisp 1px dark outlines & running white gleams
    for (const [bx, by, tx, ty, hw, isPurp, order] of crystals) {
      pBuf.fill(0);
      const localT = ((t + order * 7) % N) / N;
      const pulseT = localT < 0.42 ? localT / 0.42 : -1;
      stampCrystal(bx, by, tx, ty, hw, isPurp, pulseT);
      for (let y = 1; y < S - 1; y++) {
        const row = y * S;
        for (let x = 1; x < S - 1; x++) {
          const i = row + x;
          if (pBuf[i]) colBuf[i] = pBuf[i];
          else if (pBuf[i - 1] || pBuf[i + 1] || pBuf[i - S] || pBuf[i + S]) colBuf[i] = OUT;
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
return crystal_cave_iso;
},
function(){
const dungeon_stairs_down_iso = (() => {
  // ダンジョンの下り階段（iso） 12fps・48コマ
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

  const OUT = pack(22, 18, 28);
  const ST_D = [64, 62, 74];
  const ST_M = [104, 102, 114];
  const ST_L = [148, 146, 156];
  const SL_D = [52, 50, 62];
  const SL_M = [82, 80, 94];
  const SR_D = [38, 36, 48];
  const SR_M = [64, 62, 74];
  const PIT_0 = [16, 12, 22];
  const PIT_1 = [36, 30, 42];
  const PIT_2 = [62, 54, 68];
  const PIT_3 = [98, 88, 102];
  const TORCH_R = pack(208, 72, 24);
  const TORCH_O = pack(248, 144, 42);
  const TORCH_Y = pack(255, 224, 96);
  const TORCH_W = pack(255, 250, 200);

  function warmMix(rgb, amt) {
    if (amt <= 0.01) return pack(rgb[0], rgb[1], rgb[2]);
    const r = Math.min(255, Math.round(rgb[0] + amt * 135));
    const g = Math.min(255, Math.round(rgb[1] + amt * 70));
    const b = Math.max(0, Math.round(rgb[2] - amt * 16));
    return pack(r, g, b);
  }

  const cx = 39.5, cy = 40.5;
  const H = 15.8, THICK = 11;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  // Torch position in iso world coordinates on the back-left edge of stairwell
  const TU = -9.5, TV = -8.5, TZ = 4.5;

  function psetWorld(u, v, z, rgb, warmAmt) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      colBuf[i] = warmMix(rgb, warmAmt);
    }
  }

  // Draw solid stone block slab with stairwell cut out for u in [-9, 9], v in [-7, 7]
  const HU = 8.6, HV = 6.6;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const flick = 0.8 + Math.sin(ph * 3) * 0.14 + Math.cos(ph * 5) * 0.08;
    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. Stone floor slab with square stairwell opening
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        const dx = x - cx, dy = y - cy;
        const u = dy + dx * 0.5, v = dy - dx * 0.5;
        if (Math.abs(u) <= H && Math.abs(v) <= H) {
          if (Math.abs(u) <= HU && Math.abs(v) <= HV) {
            colBuf[i] = pack(PIT_0[0], PIT_0[1], PIT_0[2]);
            zBuf[i] = -300;
            continue;
          }
          const seam = ((Math.floor(u + 20) % 7) === 0) || ((Math.floor(v + 20) % 7) === 0);
          const rim = Math.abs(u) > H - 1.1 || Math.abs(v) > H - 1.1 || (Math.abs(u) < HU + 1.0 && Math.abs(v) < HV + 1.0);
          const base = seam ? ST_D : rim ? ST_L : ST_M;
          const dist = Math.hypot(u - TU, v - TV);
          colBuf[i] = warmMix(base, Math.max(0, 1 - dist / 15) * 0.58 * flick);
          zBuf[i] = u + v;
          continue;
        }
        if (dx <= 0 && dx >= -2 * H - 0.5) {
          const uw = dx + H;
          if (Math.abs(uw) <= H + 0.4) {
            const dz = y - (cy + (uw + H) * 0.5);
            if (dz > 0 && dz <= THICK) {
              const seam = ((Math.floor(uw + 20) % 7) === 0) || Math.abs(dz - 5.5) < 0.65;
              colBuf[i] = warmMix(seam || dz > THICK - 2 ? SL_D : SL_M, 0);
              zBuf[i] = uw + H - dz;
              continue;
            }
          }
        }
        if (dx > 0 && dx <= 2 * H + 0.5) {
          const vw = H - dx;
          if (Math.abs(vw) <= H + 0.4) {
            const dz = y - (cy + (H + vw) * 0.5);
            if (dz > 0 && dz <= THICK) {
              const seam = ((Math.floor(vw + 20) % 7) === 0) || Math.abs(dz - 5.5) < 0.65;
              colBuf[i] = warmMix(seam || dz > THICK - 2 ? SR_D : SR_M, 0);
              zBuf[i] = H + vw - dz;
            }
          }
        }
      }
    }

    // 2. Inner recessed masonry stairwell side wall (u=-HU & v=-HV visible descending)
    for (let z = -10; z <= 0; z += 0.55) {
      for (let v = -HV; v <= HV; v += 0.55) {
        const brick = Math.abs(Math.floor(z) % 3) === 0 || (Math.floor(v + 20) % 5 === 0);
        const shade = z > -3 ? PIT_3 : z > -6 ? PIT_2 : z > -8 ? PIT_1 : PIT_0;
        const dist = Math.hypot(-HU - TU, v - TV, z - TZ);
        psetWorld(-HU, v, z, brick ? PIT_0 : shade, Math.max(0, 1 - dist / 14) * 0.55 * flick);
      }
      for (let u = -HU; u <= HU; u += 0.55) {
        const brick = Math.abs(Math.floor(z) % 3) === 0 || (Math.floor(u + 20) % 5 === 0);
        const shade = z > -3 ? PIT_2 : z > -6 ? PIT_1 : PIT_0;
        const dist = Math.hypot(u - TU, -HV - TV, z - TZ);
        psetWorld(u, -HV, z, brick ? PIT_0 : shade, Math.max(0, 1 - dist / 15) * 0.68 * flick);
      }
    }

    // 3. Five 3D descending stone steps stepping down along +u into pitch darkness!
    for (let st = 0; st < 5; st++) {
      const u0 = -HU + st * 3.45;
      const u1 = u0 + 3.45;
      const zTop = -st * 2.1;
      const zBot = zTop - 2.1;
      const treadCol = st === 0 ? PIT_3 : st === 1 ? PIT_2 : st === 2 ? PIT_1 : PIT_0;
      const riserCol = st <= 1 ? PIT_1 : PIT_0;
      for (let v = -HV + 0.4; v <= HV - 0.4; v += 0.5) {
        for (let u = u0; u <= u1; u += 0.5) {
          const dist = Math.hypot(u - TU, v - TV, zTop - TZ);
          const warm = st < 3 ? Math.max(0, 1 - dist / 15) * (0.78 - st * 0.2) * flick : 0;
          psetWorld(u, v, zTop, treadCol, warm);
        }
        for (let z = zBot; z <= zTop; z += 0.5) {
          const dist = Math.hypot(u1 - TU, v - TV, z - TZ);
          const warm = st < 2 ? Math.max(0, 1 - dist / 14) * 0.4 * flick : 0;
          psetWorld(u1, v, z, riserCol, warm);
        }
      }
    }

    // 4. Small wall-mounted iron sconce & flickering orange torch on back-left rim
    const tx = Math.round(cx + (TU - TV));
    const ty = Math.round(cy + (TU + TV) * 0.5 - 2);
    const pset = (px, py, c) => { if (px >= 2 && px < S - 2 && py >= 2 && py < S - 2) colBuf[py * S + px] = c; };
    for (let dy = 0; dy <= 5; dy++) pset(tx, ty + dy, OUT);
    pset(tx, ty + 1, pack(90, 82, 92)); pset(tx - 1, ty, OUT); pset(tx + 1, ty, OUT);
    const sway = Math.round(Math.sin(ph * 4) * 0.8);
    pset(tx, ty - 1, TORCH_Y); pset(tx - 1, ty - 1, TORCH_O); pset(tx + 1, ty - 1, TORCH_O);
    pset(tx, ty - 2, TORCH_W); pset(tx + sway, ty - 3, TORCH_O);
    pset(tx + sway, ty - 4, TORCH_R);
    if ((t % 12) < 6) pset(tx - sway, ty - 5, TORCH_O);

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
return dungeon_stairs_down_iso;
},
function(){
const dungeon_stairs_up_iso = (() => {
  // ダンジョンの上り階段（iso） 12fps・48コマ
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

  const OUT = pack(24, 24, 34);
  const WALL_D = [64, 66, 78];
  const WALL_M = [102, 104, 118];
  const WALL_H = [142, 146, 158];
  const ST_D = [74, 78, 92];
  const ST_M = [118, 124, 138];
  const ST_L = [170, 176, 190];
  const SUN_L = [226, 236, 246];
  const SUN_W = [255, 254, 242];

  function blendLight(rgb, amt) {
    const a = Math.max(0, Math.min(1, amt));
    const r = Math.round(rgb[0] + (SUN_W[0] - rgb[0]) * a);
    const g = Math.round(rgb[1] + (SUN_W[1] - rgb[1]) * a);
    const b = Math.round(rgb[2] + (SUN_W[2] - rgb[2]) * a);
    return pack(r, g, b);
  }

  const cx = 39.5, cy = 48.5;
  const H = 15.0, THICK = 7;
  const NN = S * S;
  const colBuf = new Uint32Array(NN);
  const zBuf = new Float32Array(NN);

  function psetWorld(u, v, z, rgb, lightAmt) {
    const x = Math.round(cx + (u - v));
    const y = Math.round(cy + (u + v) * 0.5 - z);
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    const i = y * S + x;
    const d = u + v + z;
    if (d >= zBuf[i]) {
      zBuf[i] = d;
      colBuf[i] = blendLight(rgb, lightAmt);
    }
  }

  const motes = [
    [-4, -2, 0], [0, 1, 10], [-2, 4, 22], [3, -1, 32], [1, 3, 40], [-6, 0, 16], [4, 4, 6]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    const pulse = 0.85 + Math.sin(ph) * 0.15;
    colBuf.fill(0);
    zBuf.fill(-999);
    data.fill(0);

    // 1. Stone cutaway floor slab base
    for (let u = -H; u <= H; u += 0.55) {
      for (let v = -H; v <= H; v += 0.55) {
        const seam = ((Math.floor(u + 20) % 6) === 0) || ((Math.floor(v + 20) % 6) === 0);
        const lit = Math.max(0, 1 - Math.hypot(u - 2, v - 2) / 22) * 0.35 * pulse;
        psetWorld(u, v, 0, seam ? ST_D : ST_M, lit);
      }
    }
    for (let z = -THICK; z < 0; z += 0.6) {
      for (let u = -H; u <= H; u += 0.6) {
        const seam = (Math.floor(u + 20) % 7) === 0 || Math.abs(z + 3.5) < 0.5;
        psetWorld(u, H, z, seam || z < -THICK + 1.5 ? WALL_D : ST_M, 0);
      }
      for (let v = -H; v <= H; v += 0.6) {
        const seam = (Math.floor(v + 20) % 7) === 0 || Math.abs(z + 3.5) < 0.5;
        psetWorld(H, v, z, seam || z < -THICK + 1.5 ? WALL_D : WALL_D, 0);
      }
    }

    // 2. Back-left stone brick wall (u = -H) with bright glowing exit gap at top!
    for (let z = 0; z <= 22; z += 0.55) {
      for (let v = -H; v <= H; v += 0.55) {
        const inDoor = v > -7.5 && v < 6.5 && z >= 10 && z <= 20.5;
        if (inDoor) {
          psetWorld(-H, v, z, z > 17 ? SUN_W : SUN_L, 0.75 * pulse);
          continue;
        }
        const row = Math.floor(z / 4.2);
        const mortar = (z % 4.2 < 0.55) || (((v + H + (row & 1) * 3.5) % 7) < 0.6);
        const col = z > 20.8 ? WALL_H : mortar ? WALL_D : WALL_M;
        psetWorld(-H, v, z, col, 0.08 * pulse);
      }
    }

    // 3. Back-right flanking stone brick wall (v = -H)
    for (let z = 0; z <= 22; z += 0.55) {
      for (let u = -H; u <= H; u += 0.55) {
        const row = Math.floor(z / 4.2);
        const mortar = (z % 4.2 < 0.55) || (((u + H + (row & 1) * 3.5) % 7) < 0.6);
        const col = z > 20.8 ? WALL_H : mortar ? WALL_D : (u < -4 ? WALL_M : WALL_D);
        // Diagonal sunlit shaft splashed onto back-right wall!
        const beamU = -H + (20 - z) * 0.85;
        const beamLit = Math.abs(u - beamU) < 5.5 && z < 20 ? (1 - Math.abs(u - beamU) / 5.5) * 0.42 * pulse : 0;
        psetWorld(u, -H, z, col, beamLit);
      }
    }

    // 4. Five ascending stone steps climbing toward the bright top-back exit!
    for (let st = 0; st < 5; st++) {
      const zTop = (5 - st) * 2.15;
      const u0 = -H + st * 4.4;
      const u1 = u0 + 4.4;
      const v0 = -8.5, v1 = 7.5;
      const topAmt = (1 - st / 5.2) * 0.68 * pulse;
      for (let v = v0; v <= v1; v += 0.5) {
        for (let u = u0; u <= u1; u += 0.5) {
          psetWorld(u, v, zTop, st < 2 ? ST_L : ST_M, topAmt);
        }
        // Step riser facing +u
        for (let z = 0; z <= zTop; z += 0.55) {
          psetWorld(u1, v, z, z > zTop - 1.2 ? ST_L : ST_D, topAmt * 0.25);
        }
      }
      // Visible step flank facing +v
      for (let u = u0; u <= u1; u += 0.55) {
        for (let z = 0; z <= zTop; z += 0.55) {
          psetWorld(u, v1, z, z > zTop - 1.2 ? ST_M : ST_D, topAmt * 0.2);
        }
      }
    }

    // 5. Crisp diagonal floating dust motes rising inside sunlit beam
    for (const [mu, mv, delay] of motes) {
      const mt = (t + delay) % N;
      const mz = 4 + (mt / N) * 14;
      const u = mu + Math.sin(ph + delay) * 1.2;
      const v = mv + Math.cos(ph + delay) * 0.8;
      const bright = (mt % 16) < 10;
      const px = Math.round(cx + (u - v));
      const py = Math.round(cy + (u + v) * 0.5 - mz);
      if (px >= 3 && px < S - 3 && py >= 3 && py < S - 3) {
        colBuf[py * S + px] = bright ? pack(255, 254, 242) : pack(226, 236, 246);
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
return dungeon_stairs_up_iso;
}
]);
