window.pixelBatch("2901-mono",[
function(){
const spacebattleship_mono = (() => {
  // 宇宙戦艦　12fps・48コマ
  const S = 160, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0]; if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1]; if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let ins = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) ins = !ins;
        }
        if (ins) {
          const v = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = Math.max(0, y0); j <= Math.min(S - 1, y1); j++) {
      for (let i = Math.max(0, x0); i <= Math.min(S - 1, x1); i++) {
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < y0 + rd ? y0 + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const v = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const xE = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const yE = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = y0; j <= yE; j++) {
      for (let i = x0; i <= xE; i++) {
        const u = l2 > 0 ? clamp(((i - x1) * bx + (j - y1) * by) / l2, 0, 1) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u);
        if (dx * dx + dy * dy <= rad * rad) {
          const v = typeof fn === "function" ? fn(u, dx, dy, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2, col = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    if (r > 0) {
      const r2 = r === 2 ? 5 : r * r;
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) {
          const idx = ro + i;
          if (buf[idx]) { out[idx] = buf[idx]; continue; }
          let hit = false;
          for (let oy = -r; oy <= r && !hit; oy++) {
            const sr = (j + oy) * S;
            for (let ox = -r; ox <= r; ox++) {
              if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
            }
          }
          if (hit) out[idx] = col;
        }
      }
    } else {
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) {
          if (buf[ro + i]) out[ro + i] = buf[ro + i];
        }
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  // Pre-build static battleship hull into base buffer (vertical centered around y=80)
  const cy = 82;
  // Dorsal & ventral stabilizer fins
  poly([[36, cy - 12], [58, cy - 12], [44, cy - 35], [32, cy - 35]], (vx, vy, px, py) => {
    if (vx > 0.65 && vy < 0.8) return tone(px, py, 2.0);
    if (vy < 0.16) return 1;
    if (py % 4 === 0) return tone(px, py, 10.5);
    return tone(px, py, 5.5 + vy * 3.5);
  });
  commit(2);
  poly([[40, cy + 16], [72, cy + 16], [60, cy + 38], [38, cy + 38]], (vx, vy, px, py) => {
    if (vy > 0.72) return tone(px, py, 12.2);
    if ((px + py) % 5 === 0) return tone(px, py, 11.0);
    return tone(px, py, 7.2 + vy * 3.2);
  });
  commit(2);

  // Lower armored keel fin
  poly([[68, cy + 20], [124, cy + 20], [112, cy + 32], [76, cy + 32]], (vx, vy, px, py) => {
    if (px % 10 === 0) return 2;
    return tone(px, py, 8.0 + vy * 4.5);
  });
  commit(2);

  // Rear engine nacelle housings
  rbox(32, cy - 17, 15, 10, 2, (vx, vy, px, py) => {
    if (vx < 0.25) return 1;
    if (py % 3 === 0 && vx > 0.35) return 2;
    return tone(px, py, 3.0 + vy * 7.5);
  });
  rbox(30, cy - 7, 16, 18, 2, (vx, vy, px, py) => {
    if (vx < 0.22) return 1;
    if (py % 3 === 0 && vx > 0.32) return 2;
    if (vy < 0.22) return tone(px, py, 1.5);
    return tone(px, py, 4.0 + vy * 7.5);
  });
  rbox(32, cy + 11, 15, 10, 2, (vx, vy, px, py) => {
    if (vx < 0.25) return 1;
    if (py % 3 === 0 && vx > 0.35) return 2;
    return tone(px, py, 5.5 + vy * 7.5);
  });
  commit(2);

  // Main heavy armored hull pointing right to x=144
  poly([
    [42, cy - 14], [88, cy - 18], [120, cy - 12], [144, cy + 2],
    [138, cy + 10], [114, cy + 22], [58, cy + 24], [42, cy + 14]
  ], (vx, vy, px, py) => {
    // Crisp white sunlit upper bevel rim
    if (vy < 0.14) return tone(px, py, 0.5);
    if (vy < 0.3) return tone(px, py, 2.2);
    // Bold dark engraved stripe with rivet breaks (replaces red hull stripe)
    if (py >= cy + 4 && py <= cy + 7 && px >= 48 && px <= 132) {
      if (px % 14 === 0) return 1;
      return py === cy + 4 ? 2 : tone(px, py, 11.8);
    }
    if (py === cy + 8 && px >= 48 && px <= 128) return 1; // crisp white lower bevel edge
    // Armor plate panel seams
    if ((px === 66 || px === 90 || px === 112) && py > cy - 14 && py < cy + 20) return 2;
    if (px === 67 || px === 91 || px === 113) return 1;
    // Lower shaded underbelly with diagonal engraving hatch
    if (vy > 0.78) return (px + py) % 3 === 0 ? 2 : tone(px, py, 11.6);
    if (vy > 0.58) return tone(px, py, 7.6);
    // Rivet line along mid armor band
    if (py === cy - 1 && (px % 8 === 0) && px > 48 && px < 130) return 2;
    return tone(px, py, 4.4);
  });
  commit(2);

  // Bright forward armored beak deck plate
  poly([[94, cy - 13], [126, cy - 9], [140, cy + 1], [120, cy - 2], [94, cy - 2]], (vx, vy, px, py) => {
    if (py === cy - 5 && px > 98 && px < 126) return tone(px, py, 5.0);
    return tone(px, py, vy < 0.45 ? 0.3 : 2.0);
  });
  commit(2);

  // Command bridge tower with crisp visor & radar mast
  poly([[54, cy - 16], [82, cy - 16], [78, cy - 39], [62, cy - 39]], (vx, vy, px, py) => {
    if (vy < 0.16) return 1;
    if (vx < 0.22) return tone(px, py, 9.5);
    if (vx > 0.72) return tone(px, py, 1.8);
    if (py === cy - 25) return 2;
    return tone(px, py, 4.2 + vy * 2.4);
  });
  rbox(64, cy - 33, 13, 6, 1, 2);
  rbox(65, cy - 32, 11, 2, 0, (vx) => vx > 0.2 && vx < 0.85 ? 1 : 2);
  cap(70, cy - 39, 70, cy - 49, 1.3, 2);
  cap(66, cy - 44, 74, cy - 44, 0.9, 2);
  commit(2);

  // Three twin-barrel armored deck turrets pointing right
  const turrets = [[88, cy - 20], [104, cy - 18], [120, cy - 14]];
  for (const [tx, ty] of turrets) {
    cap(tx + 6, ty - 1, tx + 16, ty - 4, 1.2, (u, dx, dy) => dy < 0 ? 1 : 2);
    cap(tx + 6, ty + 2, tx + 15, ty + 0, 1.1, 2);
    rbox(tx, ty - 5, 11, 9, 2, (vx, vy, px, py) => vy < 0.35 ? 1 : tone(px, py, 6.2 + vy * 3.5));
    commit(2);
  }

  const hullBase = out.slice();

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = t * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(ph) * 3.0);
    const f1 = 0.5 + 0.5 * Math.sin(ph * 6);
    const f2 = 0.5 + 0.5 * Math.cos(ph * 8 + 1.1);
    const lenMain = 20 + Math.round(f1 * 7);
    const lenSub = 12 + Math.round(f2 * 5);

    out.fill(0);
    // Pulsing thruster plumes on rear (left), always safely >= x=6
    const drawPlume = (nx, ny, len, h) => {
      poly([[nx, ny - h], [nx - len, ny], [nx, ny + h]], (vx, vy, px, py) => {
        const d = Math.abs(py - ny) / Math.max(1, h);
        if (vx > 0.65 && d < 0.55) return 1;
        if (vx > 0.35 && d < 0.72) return (px + py + t) % 2 === 0 ? 1 : 2;
        return tone(px, py, (1 - vx) * 10 + d * 4);
      });
      commit(2);
    };
    drawPlume(34, cy - 12 + bob, lenSub, 4.5);
    drawPlume(32, cy + 2 + bob, lenMain, 8.5);
    drawPlume(34, cy + 16 + bob, lenSub, 4.5);

    // Blit precomputed engraved hull with vertical bob
    for (let y = 0; y < S; y++) {
      const sy = y - bob;
      if (sy < 0 || sy >= S) continue;
      const sr = sy * S, dr = y * S;
      for (let x = 0; x < S; x++) {
        const v = hullBase[sr + x];
        if (v) out[dr + x] = v;
      }
    }

    // Animated porthole gleams & beacon blinker
    const ports = [56, 72, 84, 100, 116];
    for (let k = 0; k < ports.length; k++) {
      const lit = ((k + (t >> 2)) % 3) !== 0;
      const px = ports[k], py = cy - 4 + bob;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 2; ox++) out[(py + oy) * S + (px + ox)] = (oy === 0 && (ox === 0 || ox === 1) && lit) ? 1 : 2;
      }
    }
    const bx = 70, by = cy - 50 + bob;
    const beacon = t % 12 < 6;
    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        if (Math.abs(ox) + Math.abs(oy) <= 1) out[(by + oy) * S + (bx + ox)] = (beacon && ox === 0 && oy === 0) ? 1 : 2;
      }
    }
    if (beacon) {
      out[by * S + (bx - 3)] = 2; out[by * S + (bx + 3)] = 2;
      out[(by - 3) * S + bx] = 2;
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return spacebattleship_mono;
},
function(){
const starfighter_mono = (() => {
  // スターファイター　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const src = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0]; if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1]; if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let ins = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) ins = !ins;
        }
        if (ins) {
          const v = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = Math.max(0, y0); j <= Math.min(S - 1, y1); j++) {
      for (let i = Math.max(0, x0); i <= Math.min(S - 1, x1); i++) {
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < y0 + rd ? y0 + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const v = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(dst, r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    const r2 = r === 2 ? 5 : r * r;
    for (let j = y0; j <= y1; j++) {
      const ro = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = ro + i;
        if (buf[idx]) { dst[idx] = buf[idx]; continue; }
        let hit = false;
        for (let oy = -r; oy <= r && !hit; oy++) {
          const sr = (j + oy) * S;
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
          }
        }
        if (hit) dst[idx] = 2;
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  // Pre-build canonical sleek right-facing starfighter centered at (78, 78)
  const cx = 78, cy = 78;
  // Far upper delta wing
  poly([[46, cy - 4], [96, cy - 4], [42, cy - 41], [35, cy - 34]], (vx, vy, px, py) => {
    if (vy < 0.24) return tone(px, py, 10.5);
    if (vy < 0.42) return 1; // crisp blue-stripe contrast band
    if (py % 8 === 0 && vx > 0.25) return 2;
    return tone(px, py, vx > 0.55 ? 2.0 : 4.6);
  });
  commit(src, 2);

  // Lower ventral fin
  poly([[46, cy + 10], [82, cy + 10], [44, cy + 32], [38, cy + 26]], (vx, vy, px, py) => {
    return tone(px, py, vy > 0.65 ? 11.8 : 8.2);
  });
  commit(src, 2);

  // Engine nozzle housing
  rbox(42, cy - 9, 15, 19, 2, (vx, vy, px, py) => {
    if (vx < 0.22) return 1;
    if (py % 4 === 0 && vx > 0.25) return 2;
    return tone(px, py, vy < 0.3 ? 3.0 : (vy > 0.7 ? 10.8 : 6.4));
  });
  commit(src, 2);

  // Sleek main fuselage pointing right to x=140
  poly([
    [50, cy - 11], [86, cy - 11], [123, cy - 2], [140, cy + 2],
    [134, cy + 7], [99, cy + 13], [50, cy + 13]
  ], (vx, vy, px, py) => {
    if (vy < 0.2) return 1;
    // Bold racing stripe (blue in 16bit -> crisp dark hatched band)
    if (py >= cy + 4 && py <= cy + 7 && px >= 54 && px <= 116) return tone(px, py, py === cy + 4 ? 11.5 : 9.0);
    // Nose cone accent cap
    if (px > 122) return tone(px, py, vy < 0.45 ? 5.5 : 11.2);
    // Panel seams
    if ((px === 72 || px === 96) && py > cy - 9 && py < cy + 11) return 2;
    if (vy > 0.75) return tone(px, py, 6.2);
    return tone(px, py, 1.4);
  });
  commit(src, 2);

  // Translucent cockpit canopy with diagonal engraved reflection streaks
  poly([[71, cy - 9], [106, cy - 5], [95, cy - 20], [78, cy - 20]], (vx, vy, px, py) => {
    const streak = Math.abs((px - 80) + (py - (cy - 18)) * 0.7);
    if (streak < 2.2) return 1;
    if (vy > 0.72) return 2;
    if (vy < 0.26) return 1;
    return tone(px, py, 8.8);
  });
  commit(src, 2);

  // Near foreground sharp delta wing + blaster cannon
  poly([[44, cy + 4], [104, cy + 4], [38, cy + 28], [33, cy + 20]], (vx, vy, px, py) => {
    if (py <= cy + 8) return 1;
    if (py >= cy + 17) return tone(px, py, 10.6);
    if (py === cy + 16) return 1;
    if (px % 10 === 0 && py > cy + 8) return 2;
    return tone(px, py, 2.2);
  });
  rbox(69, cy + 2, 28, 6, 1, (vx, vy, px, py) => vy < 0.35 ? 1 : tone(px, py, 10.5));
  rbox(97, cy + 3, 4, 4, 1, 1);
  commit(src, 2);

  const shipBase = src.slice();

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = t * Math.PI * 2 / N;
    const jetLen = 20 + Math.round((0.5 + 0.5 * Math.sin(ph * 4)) * 11);
    const angle = 0.09 * Math.sin(ph);
    const bob = Math.round(Math.cos(ph) * 3.0);
    const cs = Math.cos(angle), sn = Math.sin(angle);

    src.set(shipBase);
    // Animated exhaust jet flame drawn into src behind ship nozzle so it rotates seamlessly
    const jx = 42, jy = cy + 2;
    poly([[jx, jy - 6], [jx - jetLen, jy], [jx, jy + 6]], (vx, vy, px, py) => {
      const d = Math.abs(py - jy) / 6;
      if (vx > 0.65 && d < 0.5) return 1;
      if (vx > 0.35 && d < 0.72) return (px + py + t) % 2 === 0 ? 1 : 2;
      return tone(px, py, (1 - vx) * 10 + 3);
    });
    // Overlay plume behind nozzle (only where src empty or overwrite? keep hull on top!)
    if (lx1 >= lx0) {
      const r = 2;
      const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
      const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) {
          const idx = ro + i;
          if (src[idx]) continue;
          if (buf[idx]) { src[idx] = buf[idx]; continue; }
          let hit = false;
          for (let oy = -r; oy <= r && !hit; oy++) {
            for (let ox = -r; ox <= r; ox++) {
              if (ox * ox + oy * oy <= 5 && buf[(j + oy) * S + i + ox]) { hit = true; break; }
            }
          }
          if (hit) src[idx] = 2;
        }
      }
      for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
        buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
      }
      lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
    }

    // Rotate & blit to output
    data.fill(0);
    for (let j = 4; j < S - 4; j++) {
      const dy = j - (cy + bob);
      const ro = j * S;
      for (let i = 4; i < S - 4; i++) {
        const dx = i - cx;
        const sx = Math.round(cs * dx + sn * dy + cx);
        const sy = Math.round(-sn * dx + cs * dy + cy);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S) {
          const v = src[sy * S + sx];
          if (v) data[ro + i] = v === 2 ? BLACK : WHITE;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return starfighter_mono;
},
function(){
const mechsuit_mono = (() => {
  // メカスーツ　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0]; if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1]; if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let ins = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) ins = !ins;
        }
        if (ins) {
          const v = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = Math.max(0, y0); j <= Math.min(S - 1, y1); j++) {
      for (let i = Math.max(0, x0); i <= Math.min(S - 1, x1); i++) {
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < y0 + rd ? y0 + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const v = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const xE = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const yE = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = y0; j <= yE; j++) {
      for (let i = x0; i <= xE; i++) {
        const u = l2 > 0 ? clamp(((i - x1) * bx + (j - y1) * by) / l2, 0, 1) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u);
        if (dx * dx + dy * dy <= rad * rad) {
          const v = typeof fn === "function" ? fn(u, dx, dy, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    const r2 = r === 2 ? 5 : r * r;
    for (let j = y0; j <= y1; j++) {
      const ro = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = ro + i;
        if (buf[idx]) { out[idx] = buf[idx]; continue; }
        let hit = false;
        for (let oy = -r; oy <= r && !hit; oy++) {
          const sr = (j + oy) * S;
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
          }
        }
        if (hit) out[idx] = 2;
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = t * Math.PI * 2 / N;
    const step = Math.sin(ph);
    const bob = Math.round(Math.abs(step) * 4);
    const visorPulse = 0.5 + 0.5 * Math.sin(ph * 4);
    const jetOn = 0.5 + 0.5 * Math.sin(ph * 8);
    const cx = 82, ty = 67 - bob;
    out.fill(0);

    // Far navy arm swinging opposite
    cap(cx + 19, ty - 4, cx + 29 + step * 5, ty + 21, 7.6, (u, dx, dy, px, py) => tone(px, py, dx < 0 ? 7.5 : 12.2));
    rbox(cx + 25 + Math.round(step * 5), ty + 19, 17, 15, 4, (vx, vy, px, py) => vy < 0.35 ? tone(px, py, 7.5) : tone(px, py, 12.0));
    commit(2);

    // Backpack thruster flame puff shooting left-down
    const puff = 7 + Math.round(jetOn * 9);
    poly([[cx - 41, ty - 2], [cx - 41 - puff, ty + 9 + puff], [cx - 28, ty + 9]], (vx, vy, px, py) => {
      if (vx > 0.5 && vy < 0.55) return 1;
      return tone(px, py, (1 - vx) * 8 + 2);
    });
    commit(2);

    // Backpack jetpack unit (left/back)
    rbox(cx - 45, ty - 23, 25, 34, 4, (vx, vy, px, py) => {
      if (vy < 0.22) return tone(px, py, 5.5);
      if (py % 6 === 0 && vx > 0.2) return 2;
      return tone(px, py, vx < 0.35 ? 11.8 : 9.2);
    });
    rbox(cx - 43, ty + 2, 15, 11, 2, (vx, vy, px, py) => vy > 0.55 ? 1 : tone(px, py, 9.0));
    commit(2);

    // Far stepping navy leg
    const fLift = Math.max(0, -step) * 8;
    const fX = cx + 13 + step * 10;
    cap(cx + 6, ty + 28, fX, ty + 49 - fLift, 8.5, (u, dx, dy, px, py) => tone(px, py, dx < -1 ? 8.2 : 12.6));
    rbox(fX - 9, ty + 47 - fLift, 23, 13, 4, (vx, vy, px, py) => vy < 0.28 ? tone(px, py, 7.2) : tone(px, py, 12.2));
    commit(2);

    // Pelvis / waist core block
    rbox(cx - 17, ty + 21, 36, 15, 4, (vx, vy, px, py) => vy < 0.32 ? tone(px, py, 7.0) : tone(px, py, 11.8));
    commit(2);

    // Near thick white armored leg stepping opposite
    const nLift = Math.max(0, step) * 8;
    const nX = cx - 8 - step * 10;
    cap(cx - 8, ty + 28, nX - 2, ty + 51 - nLift, 9.8, (u, dx, dy, px, py) => {
      if (dx < -3) return 1;
      if (dx > 2) return tone(px, py, 6.4);
      return tone(px, py, 2.0);
    });
    rbox(nX - 13, ty + 34 - Math.round(nLift * 0.6), 19, 10, 2, (vx, vy, px, py) => vy < 0.3 ? tone(px, py, 6.0) : tone(px, py, 11.2));
    rbox(nX - 13, ty + 49 - nLift, 28, 15, 4, (vx, vy, px, py) => {
      if (vy < 0.25) return 1;
      if (vy > 0.72) return tone(px, py, 11.0);
      return tone(px, py, 2.4);
    });
    commit(2);

    // Heavy armored white & navy chest torso
    poly([
      [cx - 26, ty - 23], [cx + 21, ty - 23], [cx + 30, ty - 2],
      [cx + 23, ty + 23], [cx - 21, ty + 23], [cx - 28, ty + 2]
    ], (vx, vy, px, py) => {
      if (vy < 0.18) return 1;
      if (vy > 0.72) return tone(px, py, 10.6);
      if (vx > 0.74) return tone(px, py, 6.0);
      if (py >= ty - 5 && py <= ty + 11 && px >= cx - 5 && px <= cx + 22) return tone(px, py, 7.2);
      if (px === cx - 10 && py > ty - 14 && py < ty + 12) return 2;
      return tone(px, py, 1.8);
    });
    // Glowing chest vent core
    rbox(cx + 4, ty - 2, 15, 11, 2, 2);
    rbox(cx + 6, ty, 11, 7, 1, (vx, vy, px, py) => visorPulse > 0.45 ? 1 : tone(px, py, 4.5));
    commit(2);

    // Head dome & bright blinking visor facing right
    rbox(cx - 13, ty - 42, 36, 23, 8, (vx, vy, px, py) => {
      if (vy < 0.25) return 1;
      if (vy > 0.78) return tone(px, py, 5.8);
      return tone(px, py, 1.6);
    });
    rbox(cx + 2, ty - 36, 19, 11, 2, 2);
    rbox(cx + 4, ty - 34, 15, 7, 1, (vx, vy, px, py) => {
      if (visorPulse > 0.5) return (vy < 0.55 && vx > 0.15) ? 1 : tone(px, py, 5.0);
      return tone(px, py, 8.5);
    });
    // Crest antenna
    poly([[cx - 4, ty - 42], [cx - 13, ty - 53], [cx, ty - 47]], (vx, vy, px, py) => tone(px, py, 7.5));
    commit(2);

    // Near shoulder pauldron & heavy gauntlet arm
    rbox(cx - 30, ty - 21, 26, 21, 6, (vx, vy, px, py) => {
      if (vy < 0.25) return 1;
      if (vy > 0.76) return tone(px, py, 10.6);
      if (py >= ty - 14 && py <= ty - 10 && px >= cx - 23 && px <= cx - 12) return 2;
      return tone(px, py, 2.0);
    });
    cap(cx - 19, ty, cx - 5 - step * 6, ty + 23, 8.2, (u, dx, dy, px, py) => tone(px, py, dx < -2 ? 7.0 : (dx > 2 ? 12.2 : 9.6)));
    rbox(cx - 11 - Math.round(step * 6), ty + 19, 21, 15, 4, (vx, vy, px, py) => vy < 0.3 ? 1 : tone(px, py, vy > 0.7 ? 7.6 : 2.2));
    commit(2);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mechsuit_mono;
},
function(){
const hoverboard_mono = (() => {
  // ホバーボード　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const v = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0]; if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1]; if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let ins = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) ins = !ins;
        }
        if (ins) {
          const v = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    if (r > 0) {
      const r2 = r === 2 ? 5 : r * r;
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) {
          const idx = ro + i;
          if (buf[idx]) { out[idx] = buf[idx]; continue; }
          let hit = false;
          for (let oy = -r; oy <= r && !hit; oy++) {
            const sr = (j + oy) * S;
            for (let ox = -r; ox <= r; ox++) {
              if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
            }
          }
          if (hit) out[idx] = 2;
        }
      }
    } else {
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) if (buf[ro + i]) out[ro + i] = buf[ro + i];
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = t * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(ph) * 8.0);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 4);
    const cy = 76 + bob;
    out.fill(0);

    // Floating pulse glow arcs beneath both repulsor rings
    const drawPod = (px, py, offset) => {
      const p = 0.5 + 0.5 * Math.sin(ph * 4 + offset);
      const drop = Math.round(p * 8);
      const rad = 19 + Math.round(p * 5);
      ell(px, py + 13 + drop, rad, 6.5, (nx, ny, nd, x, y) => {
        if (nd < 0.58) return 0;
        return ((x + y) % 3 === 0) ? 2 : (p > 0.5 ? 1 : 0);
      });
      commit(0);

      // Outer luminous ring halo
      ell(px, py + 4, 22, 10, (nx, ny, nd, x, y) => {
        if (nd > 0.72) return p > 0.45 ? 1 : 2;
        if (nd > 0.35) return 1;
        return tone(x, y, 10.0);
      });
      commit(1);
      // Dark metallic pod housing
      ell(px, py - 2, 24, 9.5, (nx, ny, nd, x, y) => tone(x, y, ny > 0.3 ? 12.2 : 8.0));
      commit(2);
      // Bright glowing repulsor core disc
      ell(px, py + 3.5, 20, 7.2, (nx, ny, nd, x, y) => {
        if (nd < 0.46) return p > 0.35 ? 1 : tone(x, y, 3.0);
        if (nd < 0.76) return tone(x, y, p > 0.5 ? 2.5 : 6.0);
        return tone(x, y, 10.0);
      });
      commit(1);
    };
    drawPod(47, cy + 16, 0);
    drawPod(107, cy + 2, 1.2);

    // Side edge wall of streamlined silver deck
    poly([
      [14, cy + 2], [40, cy + 11], [118, cy - 4], [141, cy - 20],
      [141, cy - 9], [116, cy + 9], [38, cy + 22], [14, cy + 13]
    ], (vx, vy, px, py) => {
      if (vy < 0.32) return tone(px, py, 8.2);
      if (px % 6 === 0 && vy > 0.45) return 2;
      return tone(px, py, 5.8 + vy * 3.8);
    });
    commit(2);

    // Sleek silver top deck angled toward upper-right
    poly([
      [14, cy + 2], [38, cy - 16], [114, cy - 29], [141, cy - 20],
      [118, cy - 4], [40, cy + 11]
    ], (vx, vy, px, py) => {
      if (vy < 0.24 || (vx > 0.76 && vy < 0.65)) return 1;
      // Glowing racing stripe along board
      const stripe = py + px * 0.2;
      if (px > 38 && px < 114 && stripe >= cy - 2 && stripe <= cy + 2) {
        return pulse > 0.5 ? 1 : tone(px, py, 7.5);
      }
      // Subtle grip pad texture along middle
      if (px > 36 && px < 108 && vy > 0.3 && vy < 0.75) {
        if ((px + py) % 6 === 0) return tone(px, py, 6.0);
      }
      if (px > 26 && px < 42 && vy > 0.42 && vy < 0.78) return tone(px, py, 10.5); // tail accent patch
      return tone(px, py, vy > 0.74 ? 4.4 : 1.4);
    });
    // Crisp dark engraved grip chevrons
    for (const gx of [56, 74, 92]) {
      const gy = cy - Math.round((gx - 56) * 0.22) - 9;
      for (let d = 0; d < 5; d++) {
        setL(gx + d, gy + d, 2);
        setL(gx + d + 1, gy + d, 2);
        setL(gx + d, gy + 8 - d, 2);
        setL(gx + d + 1, gy + 8 - d, 2);
      }
    }
    commit(2);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hoverboard_mono;
},
function(){
const hoverbike_mono = (() => {
  // ホバーバイク　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const v = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = Math.max(0, y0); j <= Math.min(S - 1, y1); j++) {
      for (let i = Math.max(0, x0); i <= Math.min(S - 1, x1); i++) {
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < y0 + rd ? y0 + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const v = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0]; if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1]; if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let ins = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) ins = !ins;
        }
        if (ins) {
          const v = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    if (r > 0) {
      const r2 = r === 2 ? 5 : r * r;
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) {
          const idx = ro + i;
          if (buf[idx]) { out[idx] = buf[idx]; continue; }
          let hit = false;
          for (let oy = -r; oy <= r && !hit; oy++) {
            const sr = (j + oy) * S;
            for (let ox = -r; ox <= r; ox++) {
              if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
            }
          }
          if (hit) out[idx] = 2;
        }
      }
    } else {
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) if (buf[ro + i]) out[ro + i] = buf[ro + i];
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = t * Math.PI * 2 / N;
    const rearBob = Math.round(Math.sin(ph) * 3.0);
    const frontBob = Math.round(Math.sin(ph + 0.9) * 6.0);
    const p1 = 0.5 + 0.5 * Math.sin(ph * 4);
    const p2 = 0.5 + 0.5 * Math.cos(ph * 4);
    const cy = 83;
    out.fill(0);

    // Wheelless glowing hover engine pods (front & rear)
    const drawTurbine = (tx, ty, pulse) => {
      ell(tx, ty + 13 + Math.round(pulse * 4), 19, 5.5, (nx, ny, nd, px, py) => (nd > 0.45 && (px + py) % 3 === 0) ? 2 : 0);
      commit(0);
      ell(tx, ty, 22, 11.5, (nx, ny, nd, px, py) => tone(px, py, ny < -0.25 ? 4.2 : (ny > 0.4 ? 12.2 : 8.4)));
      commit(2);
      ell(tx, ty + 4.5, 18, 7.2, (nx, ny, nd, px, py) => {
        if (nd < 0.36) return pulse > 0.35 ? 1 : tone(px, py, 3.5);
        if (nd < 0.7) return tone(px, py, pulse > 0.5 ? 2.5 : 6.5);
        return tone(px, py, 11.2);
      });
      commit(1);
    };
    drawTurbine(39, cy + 11 + rearBob, p1);
    drawTurbine(115, cy + 11 + frontBob, p2);

    // Mechanical lower frame beam connecting pods
    poly([
      [39, cy - 2 + rearBob], [115, cy - 2 + frontBob],
      [110, cy + 9 + frontBob], [43, cy + 9 + rearBob]
    ], (vx, vy, px, py) => {
      if (px % 8 === 0) return 2;
      return tone(px, py, vy < 0.4 ? 7.8 : 11.8);
    });
    commit(2);

    // Rear exhaust jet flicker
    poly([[22, cy - 6 + rearBob], [13 - Math.round(p1 * 5), cy - 2 + rearBob], [22, cy + 2 + rearBob]], (vx, vy, px, py) => vx > 0.45 ? 1 : tone(px, py, 7.0));
    commit(1);

    // Sleek red streamlined cowling & tail fin (rich engraved crimson-tone + white specular crest)
    const midBob = Math.round((rearBob + frontBob) * 0.5);
    poly([
      [20, cy - 11 + rearBob], [41, cy - 24 + rearBob], [63, cy - 13 + rearBob],
      [85, cy - 13 + frontBob], [104, cy - 26 + frontBob], [132, cy - 9 + frontBob],
      [139, cy + 0 + frontBob], [117, cy + 4 + frontBob], [30, cy + 4 + rearBob]
    ], (vx, vy, px, py) => {
      if (vy < 0.16) return 1;
      if (vy < 0.3) return tone(px, py, 3.0);
      if (px > 48 && px < 105 && Math.abs(py - (cy - 4 + midBob)) <= 1.5) return 1;
      if (vy > 0.76) return (px + py) % 3 === 0 ? 2 : tone(px, py, 11.2);
      if (px === 74) return 2;
      return tone(px, py, 7.6);
    });
    // Headlight & crisp white specular oval on front cowling
    ell(131, cy - 4 + frontBob, 4, 3, 1);
    ell(112, cy - 14 + frontBob, 6, 2.5, 1);
    commit(2);

    // Dark rider saddle seat
    poly([[45, cy - 17 + rearBob], [78, cy - 15 + frontBob], [76, cy - 6 + frontBob], [47, cy - 6 + rearBob]], (vx, vy, px, py) => {
      if (vy < 0.25) return tone(px, py, 6.2);
      if (px % 5 === 0) return 2;
      return tone(px, py, 12.2);
    });
    commit(2);

    // Tinted windscreen & silver handlebar
    poly([[95, cy - 24 + frontBob], [110, cy - 37 + frontBob], [119, cy - 28 + frontBob], [106, cy - 17 + frontBob]], (vx, vy, px, py) => {
      const streak = Math.abs((px - 103) + (py - (cy - 28 + frontBob)) * 0.7);
      if (streak < 2.2) return 1;
      return tone(px, py, 6.5 + vy * 3.5);
    });
    commit(2);
    rbox(86, cy - 28 + frontBob, 14, 7, 2, (vx, vy, px, py) => vy < 0.4 ? 1 : tone(px, py, 10.5));
    commit(2);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hoverbike_mono;
},
function(){
const deepseasub_mono = (() => {
  // 深海探査艇　12fps・48コマ
  const S = 160, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const v = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = Math.max(0, y0); j <= Math.min(S - 1, y1); j++) {
      for (let i = Math.max(0, x0); i <= Math.min(S - 1, x1); i++) {
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < y0 + rd ? y0 + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const v = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const xE = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const yE = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = y0; j <= yE; j++) {
      for (let i = x0; i <= xE; i++) {
        const u = l2 > 0 ? clamp(((i - x1) * bx + (j - y1) * by) / l2, 0, 1) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u);
        if (dx * dx + dy * dy <= rad * rad) {
          const v = typeof fn === "function" ? fn(u, dx, dy, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0]; if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1]; if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let ins = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) ins = !ins;
        }
        if (ins) {
          const v = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    if (r > 0) {
      const r2 = r === 2 ? 5 : r * r;
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) {
          const idx = ro + i;
          if (buf[idx]) { out[idx] = buf[idx]; continue; }
          let hit = false;
          for (let oy = -r; oy <= r && !hit; oy++) {
            const sr = (j + oy) * S;
            for (let ox = -r; ox <= r; ox++) {
              if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
            }
          }
          if (hit) out[idx] = 2;
        }
      }
    } else {
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) if (buf[ro + i]) out[ro + i] = buf[ro + i];
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = t * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(ph) * 3.0);
    const cy = 84 + bob;
    const flicker = 0.5 + 0.5 * Math.sin(ph * 6);
    const grip = 0.5 + 0.5 * Math.sin(ph * 2);
    out.fill(0);

    // Bright yellow headlight beam rendered as delicate stippled light cone pointing right
    const reach = 38 + Math.round(flicker * 6);
    poly([[98, cy - 23], [98 + reach, cy - 41], [98 + reach, cy + 2], [98, cy - 15]], (vx, vy, px, py) => {
      const ray = Math.abs(vy - 0.5) < 0.08 || Math.abs(vy - 0.22) < 0.05 || Math.abs(vy - 0.78) < 0.05;
      if (vx < 0.28) return (px + py) % 4 === 0 ? 2 : 1;
      if (vx < 0.68) return ray ? ((px + py) % 2 === 0 ? 2 : 1) : ((px + py) % 3 === 0 ? 1 : 0);
      return ((px + py) % 4 === 0) ? 2 : 0;
    });
    commit(0);

    // Rear tail housing, rudder fin & spinning shrouded propeller
    poly([[18, cy - 13], [51, cy - 20], [51, cy + 17], [22, cy + 11]], (vx, vy, px, py) => {
      if (vy < 0.24) return 1;
      if (px % 10 === 0) return 2;
      return tone(px, py, vy > 0.72 ? 6.8 : 2.8);
    });
    poly([[22, cy - 13], [35, cy - 33], [49, cy - 33], [42, cy - 13]], (vx, vy, px, py) => tone(px, py, vy < 0.3 ? 3.5 : 7.8));
    commit(2);
    const spinH = 7 + Math.round(Math.abs(Math.sin(ph * 8)) * 9);
    rbox(14, cy - spinH, 7, spinH * 2, 2, (vx, vy, px, py) => tone(px, py, vy < 0.4 ? 3.2 : 10.6));
    commit(2);

    // Far robotic arm
    const jaw1 = Math.round(grip * 4.5);
    cap(88, cy + 13, 111, cy + 6, 3.8, (u, dx, dy, px, py) => tone(px, py, dy < 0 ? 5.5 : 9.8));
    cap(111, cy + 6, 126, cy + 11, 3.4, (u, dx, dy, px, py) => tone(px, py, dy < 0 ? 2.5 : 7.2));
    cap(126, cy + 11, 134, cy + 4 - jaw1, 2.4, 2);
    cap(126, cy + 11, 134, cy + 16 + jaw1, 2.4, 2);
    commit(2);

    // Bottom landing skid bar
    rbox(39, cy + 32, 54, 7, 2, (vx, vy, px, py) => tone(px, py, vy < 0.3 ? 7.5 : 12.2));
    rbox(48, cy + 23, 7, 11, 1, (vx, vy, px, py) => tone(px, py, 6.2));
    rbox(76, cy + 23, 7, 11, 1, (vx, vy, px, py) => tone(px, py, 6.2));
    commit(2);

    // Top hatch tower & lamp housing
    rbox(58, cy - 44, 27, 18, 4, (vx, vy, px, py) => tone(px, py, vy < 0.28 ? 3.0 : (vy > 0.7 ? 9.5 : 6.0)));
    rbox(84, cy - 28, 17, 15, 4, (vx, vy, px, py) => vx > 0.65 ? (flicker > 0.35 ? 1 : tone(px, py, 3.0)) : tone(px, py, 11.4));
    commit(2);

    // Main white round pressure sphere with engraved rivets & accent band
    ell(72, cy, 35, 33, (nx, ny, nd, px, py) => {
      if (ny > 0.08 && ny < 0.26) return (px % 10 === 0) ? 2 : tone(px, py, 7.6);
      const dist = Math.hypot(nx + 0.34, ny + 0.38);
      if (dist < 0.36) return 1;
      if (dist < 0.7) return tone(px, py, 1.4);
      if (ny > 0.45 || nx < -0.45) return tone(px, py, 6.2);
      return tone(px, py, 3.2);
    });
    // Spherical observation viewport dome on right front
    ell(90, cy - 4, 16.5, 15, (nx, ny, nd, px, py) => {
      if (nd > 0.78) return 2;
      const d = Math.hypot(nx + 0.3, ny + 0.3);
      if (d < 0.34) return 1;
      if (d < 0.66) return tone(px, py, 3.0);
      return tone(px, py, ny > 0.3 ? 11.0 : 7.8);
    });
    commit(2);

    // Near robotic manipulator arm with opening/closing pincer
    const jaw2 = Math.round(grip * 5.2);
    cap(77, cy + 22, 105, cy + 26, 4.5, (u, dx, dy, px, py) => tone(px, py, dy < 0 ? 3.2 : 10.6));
    cap(105, cy + 26, 125, cy + 22, 3.8, (u, dx, dy, px, py) => tone(px, py, dy < 0 ? 1.5 : 7.0));
    ell(105, cy + 26, 5.8, 5.8, (nx, ny, nd, px, py) => nd > 0.65 ? 2 : tone(px, py, ny < 0 ? 2.2 : 7.8));
    cap(125, cy + 22, 137, cy + 13 - jaw2, 2.8, (u, dx, dy, px, py) => tone(px, py, dy < 0 ? 3.0 : 9.0));
    cap(125, cy + 22, 137, cy + 29 + jaw2, 2.8, (u, dx, dy, px, py) => tone(px, py, dy < 0 ? 3.0 : 9.0));
    commit(2);

    // Rising crisp bubbles floating upward ahead of arms
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 48;
      const bx = 128 + k * 10 + Math.round(Math.sin(u * Math.PI * 2) * 3.0);
      const by = 88 - Math.round(u * 66);
      if (by >= 14 && by <= 96) {
        const br = k === 0 ? 5.6 : 4.2;
        ell(bx, by, br, br, (nx, ny, nd) => {
          if (nd > 0.65) return 2;
          return (nx < -0.1 && ny < -0.1) ? 1 : tone(Math.round(bx + nx * br), Math.round(by + ny * br), 2.5);
        });
        commit(1);
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return deepseasub_mono;
},
function(){
const balloonship_mono = (() => {
  // 気球船　12fps・48コマ
  const S = 160, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const v = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const xE = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const yE = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = y0; j <= yE; j++) {
      for (let i = x0; i <= xE; i++) {
        const u = l2 > 0 ? clamp(((i - x1) * bx + (j - y1) * by) / l2, 0, 1) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u);
        if (dx * dx + dy * dy <= rad * rad) {
          const v = typeof fn === "function" ? fn(u, dx, dy, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0]; if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1]; if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let ins = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) ins = !ins;
        }
        if (ins) {
          const v = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    const r2 = r === 2 ? 5 : r * r;
    for (let j = y0; j <= y1; j++) {
      const ro = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = ro + i;
        if (buf[idx]) { out[idx] = buf[idx]; continue; }
        let hit = false;
        for (let oy = -r; oy <= r && !hit; oy++) {
          const sr = (j + oy) * S;
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
          }
        }
        if (hit) out[idx] = 2;
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = t * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(ph) * 5.0);
    const swell = Math.sin(ph * 2);
    const bx = 79, by = 52 + bob;
    const sy = 113 + bob;
    out.fill(0);

    // Suspension ropes from balloon harness down to wooden ship hull
    cap(48, by + 24, 58, sy - 4, 1.0, 2);
    cap(67, by + 31, 71, sy - 4, 1.0, 2);
    cap(93, by + 31, 89, sy - 4, 1.0, 2);
    cap(111, by + 24, 102, sy - 4, 1.0, 2);
    commit(0);

    // Rear tail rudder fin behind balloon
    poly([[21, by - 9], [37, by - 4], [37, by + 11], [21, by + 17]], (vx, vy, px, py) => {
      if (py % 5 === 0) return 2;
      return tone(px, py, vy < 0.4 ? 8.2 : 11.4);
    });
    commit(2);

    // Large cream oval gasbag with longitudinal engraved seams & harness straps
    ell(bx, by, 56, 32, (nx, ny, nd, px, py) => {
      // Leather harness equatorial & cross bands
      if (Math.abs(ny) < 0.14) return (px % 10 === 0) ? 1 : tone(px, py, 9.2);
      if (Math.abs(nx - 0.5) < 0.08 || Math.abs(nx + 0.46) < 0.08) return tone(px, py, 10.2);
      // Curved seam lines along gasbag gore panels
      const curve = Math.abs(ny - 0.42 * (1 - nx * nx * 0.65)) < 0.038
        || Math.abs(ny + 0.42 * (1 - nx * nx * 0.65)) < 0.038;
      if (curve) return 2;
      const lit = Math.hypot(nx + 0.25, ny + 0.35);
      if (lit < 0.45) return 1;
      if (lit < 0.85) return tone(px, py, 1.6);
      if (ny > 0.45) return tone(px, py, 5.4);
      return tone(px, py, 3.0);
    });
    // Brass nose cap on right
    ell(bx + 52, by, 6.5, 8.5, (nx, ny, nd, px, py) => tone(px, py, ny < 0 ? 3.5 : 10.2));
    commit(2);

    // Small mast & billowing white sail between balloon & hull
    cap(80, sy - 30, 80, sy - 2, 1.4, 2);
    const bulge = 5 + Math.round((swell * 0.5 + 0.5) * 7.5);
    const pts = [];
    for (let k = 0; k <= 10; k++) {
      const u = k / 10;
      const c = Math.sin(u * Math.PI);
      pts.push([82 + Math.round(c * (15 + bulge)), sy - 28 + Math.round(u * 22)]);
    }
    for (let k = 10; k >= 0; k--) {
      const u = k / 10;
      pts.push([80 + Math.round(Math.sin(u * Math.PI) * 4), sy - 28 + Math.round(u * 22)]);
    }
    poly(pts, (vx, vy, px, py) => {
      if (vy > 0.78 || vx < 0.28) return tone(px, py, 3.4);
      return 1;
    });
    commit(2);

    // Flapping rear pennant flag
    const fw = Math.round(Math.sin(ph * 4) * 3.2);
    cap(48, sy - 20, 48, sy - 2, 1.2, 2);
    poly([[48, sy - 20], [48, sy - 7], [30, sy - 11 + fw]], (vx, vy, px, py) => tone(px, py, 9.6));
    commit(2);

    // Wooden ship hull with bowsprit & woodcut plank lines
    cap(108, sy - 4, 130, sy - 15, 1.8, 2);
    commit(1);
    poly([
      [45, sy - 7], [106, sy - 7], [122, sy - 11], [111, sy + 11],
      [94, sy + 18], [56, sy + 18], [43, sy + 4]
    ], (vx, vy, px, py) => {
      if (vy < 0.2) return tone(px, py, 2.5);
      // Engraved portholes with bright white rings
      for (const hx of [60, 76, 92]) {
        if (Math.hypot(px - hx, py - (sy + 2)) < 3.4) return Math.hypot(px - hx, py - (sy + 2)) < 1.8 ? 1 : 2;
      }
      if (py === sy + 8 || py === sy + 13) return 2; // wood plank seams
      if (vy > 0.72) return tone(px, py, 11.4);
      return tone(px, py, 7.2);
    });
    commit(2);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return balloonship_mono;
},
function(){
const steamship_mono = (() => {
  // 蒸気船　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const v = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function rbox(x, y, w, h, rad, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w) - 1, y1 = y0 + Math.round(h) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    for (let j = Math.max(0, y0); j <= Math.min(S - 1, y1); j++) {
      for (let i = Math.max(0, x0); i <= Math.min(S - 1, x1); i++) {
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < y0 + rd ? y0 + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const v = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - y0) / Math.max(1, y1 - y0), i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const xE = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const yE = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = y0; j <= yE; j++) {
      for (let i = x0; i <= xE; i++) {
        const u = l2 > 0 ? clamp(((i - x1) * bx + (j - y1) * by) / l2, 0, 1) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u);
        if (dx * dx + dy * dy <= rad * rad) {
          const v = typeof fn === "function" ? fn(u, dx, dy, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0]; if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1]; if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let ins = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) ins = !ins;
        }
        if (ins) {
          const v = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    const r2 = r === 2 ? 5 : r * r;
    for (let j = y0; j <= y1; j++) {
      const ro = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = ro + i;
        if (buf[idx]) { out[idx] = buf[idx]; continue; }
        let hit = false;
        for (let oy = -r; oy <= r && !hit; oy++) {
          const sr = (j + oy) * S;
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
          }
        }
        if (hit) out[idx] = 2;
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = t * Math.PI * 2 / N;
    const bowBob = Math.round(Math.sin(ph) * 3.0);
    const sy = 96 + Math.round(Math.sin(ph - 0.5) * 2.0);
    out.fill(0);

    // Alternating round white steam puffs rising from twin funnels
    const puff = (fx, fy, offset) => {
      for (let k = 0; k < 2; k++) {
        const u = ((t + offset + k * 24) % 48) / 48;
        if (u > 0.85) continue;
        const p = u / 0.85;
        const px = fx - Math.round(p * 15) + Math.round(Math.sin(p * Math.PI * 2) * 2);
        const py = fy - Math.round(p * 34);
        const rad = 6 + p * 6.5;
        if (py - rad < 11) continue;
        ell(px, py, rad, rad * 0.82, (nx, ny, nd, x, y) => {
          if (ny > 0.4) return tone(x, y, 4.0);
          return 1;
        });
        commit(1);
      }
    };
    puff(56, sy - 41, 0);
    puff(82, sy - 41, 24);

    // Bow mast & rigging cable
    cap(117, sy - 4 + bowBob, 117, sy - 38 + bowBob, 1.4, 2);
    cap(117, sy - 36 + bowBob, 134, sy - 2 + bowBob, 0.9, 2);
    commit(0);

    // Twin red-and-black funnels (crisp black caps, engraved lower band with specular line)
    for (const fx of [52, 78]) {
      poly([
        [fx, sy - 37], [fx + 15, sy - 37], [fx + 13, sy - 13], [fx - 2, sy - 13]
      ], (vx, vy, px, py) => {
        if (vy < 0.34) return vx < 0.28 ? tone(px, py, 5.5) : tone(px, py, 12.8);
        if (vy >= 0.34 && vy < 0.42) return 1; // crisp white band separator
        if (vx < 0.28) return 1;
        if (vx > 0.72) return tone(px, py, 11.4);
        return tone(px, py, 7.6);
      });
      commit(2);
    }

    // White upper superstructure cabin
    rbox(39, sy - 20, 63, 15, 2, (vx, vy, px, py) => {
      if (vy < 0.24) return 1;
      if (vy > 0.8) return tone(px, py, 4.5);
      return tone(px, py, 1.2);
    });
    for (const px of [46, 57, 68, 79, 90]) {
      rbox(px, sy - 15, 6, 5, 0, 2);
      setL(px + 1, sy - 14, 1);
    }
    commit(2);

    // White lower main deck cabin
    rbox(30, sy - 7, 84, 15, 2, (vx, vy, px, py) => {
      if (vy < 0.22) return 1;
      if (vy > 0.8) return tone(px, py, 5.0);
      return tone(px, py, 1.4);
    });
    for (const px of [37, 48, 59, 70, 81, 92, 103]) {
      rbox(px, sy - 2, 5, 5, 0, 2);
      setL(px + 1, sy - 1, 1);
    }
    commit(2);

    // Black ocean liner hull with sharp right bow, engraved sheen & waterline stripe
    poly([
      [17, sy + 4], [126, sy + 2 + bowBob], [139, sy + 0 + bowBob],
      [126, sy + 30 + bowBob * 0.5], [28, sy + 30], [19, sy + 17]
    ], (vx, vy, px, py) => {
      if (vy < 0.14) return 1; // crisp white gunwale rail highlight
      if (vy > 0.72) return tone(px, py, 12.6); // deep dark lower hull
      if (vy > 0.58 && vy <= 0.72) return (px % 4 === 0) ? 1 : tone(px, py, 8.6); // lighter red-boot stripe
      if (vy > 0.53 && vy <= 0.58) return 1; // crisp waterline divider
      // Dark lacquered hull with horizontal engraved sheen
      return (py % 4 === 0 && vx > 0.15 && vx < 0.85) ? tone(px, py, 9.2) : tone(px, py, 12.6);
    });
    // Row of bright glowing hull portholes
    for (let px = 34; px <= 114; px += 13) {
      ell(px, sy + 12, 2.8, 2.6, 1);
    }
    commit(2);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return steamship_mono;
},
function(){
const yacht_mono = (() => {
  // ヨット　12fps・48コマ
  const S = 160, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const src = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const xE = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const yE = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = y0; j <= yE; j++) {
      for (let i = x0; i <= xE; i++) {
        const u = l2 > 0 ? clamp(((i - x1) * bx + (j - y1) * by) / l2, 0, 1) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u);
        if (dx * dx + dy * dy <= rad * rad) {
          const v = typeof fn === "function" ? fn(u, dx, dy, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0]; if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1]; if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let ins = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) ins = !ins;
        }
        if (ins) {
          const v = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    const r2 = r === 2 ? 5 : r * r;
    for (let j = y0; j <= y1; j++) {
      const ro = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = ro + i;
        if (buf[idx]) { src[idx] = buf[idx]; continue; }
        let hit = false;
        for (let oy = -r; oy <= r && !hit; oy++) {
          const sr = (j + oy) * S;
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
          }
        }
        if (hit) src[idx] = 2;
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = t * Math.PI * 2 / N;
    const billow = Math.sin(ph * 2);
    const b1 = 6 + Math.round((billow * 0.5 + 0.5) * 9);
    const b2 = 4 + Math.round((billow * 0.5 + 0.5) * 7);
    const mx = 75, topY = 20, deckY = 108;
    src.fill(0);

    // Pennant flag at masthead
    poly([[mx, topY], [mx, topY + 7], [mx - 16, topY + 2 + Math.round(billow * 2)]], (vx, vy, px, py) => tone(px, py, 9.5));
    commit(2);

    // Blue-and-white billowing mainsail (left triangle)
    const mPts = [];
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      const sx = mx - Math.round(45 * u - Math.sin(u * Math.PI) * b1 * 0.65);
      mPts.push([sx, topY + 6 + Math.round(u * (deckY - topY - 17))]);
    }
    mPts.push([mx - 2, deckY - 11]);
    poly(mPts, (vx, vy, px, py) => {
      if (vy > 0.36 && vy < 0.52) return tone(px, py, vx > 0.65 ? 6.0 : 9.4);
      if (vy > 0.66 && vy < 0.78) return tone(px, py, 10.6);
      if (py % 10 === 0) return tone(px, py, 4.5); // subtle sail batten stitch
      if (vx < 0.28) return tone(px, py, 3.0);
      return 1;
    });
    commit(2);

    // White billowing jib sail (right triangle)
    const jPts = [];
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      const jx = mx + 5 + Math.round(49 * u + Math.sin(u * Math.PI) * b2 * 0.85);
      jPts.push([jx, topY + 13 + Math.round(u * (deckY - topY - 19))]);
    }
    jPts.push([mx + 4, deckY - 9]);
    poly(jPts, (vx, vy, px, py) => {
      if (vx < 0.32) return tone(px, py, 8.2);
      if (vy > 0.75) return tone(px, py, 3.2);
      if (py % 12 === 0) return tone(px, py, 3.0);
      return 1;
    });
    commit(2);

    // Tall mast & boom
    cap(mx, topY, mx, deckY, 2.2, (u, dx, dy, px, py) => dx < 0 ? 1 : 2);
    cap(mx - 48, deckY - 11, mx + 2, deckY - 11, 2.0, 2);
    commit(2);

    // Slender white yacht hull facing right with crisp dark racing stripe
    poly([
      [24, deckY - 2], [74, deckY - 9], [104, deckY - 2], [136, deckY - 7],
      [125, deckY + 13], [106, deckY + 22], [39, deckY + 22], [26, deckY + 13]
    ], (vx, vy, px, py) => {
      if (vy < 0.22) return 1;
      if (py >= deckY + 6 && py <= deckY + 9) return 2;
      if (py >= deckY + 10 && py <= deckY + 11) return tone(px, py, 9.0);
      if (vy > 0.75) return tone(px, py, 5.2);
      return tone(px, py, 1.2);
    });
    // Dark cabin pane strip on hull
    poly([[66, deckY - 5], [95, deckY - 5], [93, deckY + 2], [69, deckY + 2]], 2);
    setL(75, deckY - 2, 1); setL(76, deckY - 2, 1); setL(86, deckY - 2, 1); setL(87, deckY - 2, 1);
    commit(2);

    // Rotate gently with rolling wave tilt
    const angle = 0.055 * Math.sin(ph);
    const bob = Math.round(Math.cos(ph) * 3.0);
    const cx = 80, cy = 82;
    const cs = Math.cos(angle), sn = Math.sin(angle);
    data.fill(0);
    for (let j = 4; j < S - 4; j++) {
      const dy = j - (cy + bob);
      const ro = j * S;
      for (let i = 4; i < S - 4; i++) {
        const dx = i - cx;
        const sx = Math.round(cs * dx + sn * dy + cx);
        const sy = Math.round(-sn * dx + cs * dy + cy);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S) {
          const v = src[sy * S + sx];
          if (v) data[ro + i] = v === 2 ? BLACK : WHITE;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return yacht_mono;
},
function(){
const kayak_mono = (() => {
  // カヤック　12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  let lx0 = S, ly0 = S, lx1 = -1, ly1 = -1;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, d) { return bayer[y & 3][x & 3] < d ? 2 : 1; }
  function setL(x, y, v) {
    if (x < 0 || y < 0 || x >= S || y >= S || !v) return;
    buf[y * S + x] = v;
    if (x < lx0) lx0 = x; if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y; if (y > ly1) ly1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const v = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const xE = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const yE = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = y0; j <= yE; j++) {
      for (let i = x0; i <= xE; i++) {
        const u = l2 > 0 ? clamp(((i - x1) * bx + (j - y1) * by) / l2, 0, 1) : 0;
        const dx = i - (x1 + bx * u), dy = j - (y1 + by * u);
        if (dx * dx + dy * dy <= rad * rad) {
          const v = typeof fn === "function" ? fn(u, dx, dy, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0]; if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1]; if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let ins = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) ins = !ins;
        }
        if (ins) {
          const v = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (v) setL(i, j, v);
        }
      }
    }
  }
  function commit(r = 2) {
    if (lx1 < lx0) return;
    const x0 = Math.max(r, lx0 - r), x1 = Math.min(S - 1 - r, lx1 + r);
    const y0 = Math.max(r, ly0 - r), y1 = Math.min(S - 1 - r, ly1 + r);
    const r2 = r === 2 ? 5 : r * r;
    for (let j = y0; j <= y1; j++) {
      const ro = j * S;
      for (let i = x0; i <= x1; i++) {
        const idx = ro + i;
        if (buf[idx]) { out[idx] = buf[idx]; continue; }
        let hit = false;
        for (let oy = -r; oy <= r && !hit; oy++) {
          const sr = (j + oy) * S;
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r2 && buf[sr + i + ox]) { hit = true; break; }
          }
        }
        if (hit) out[idx] = 2;
      }
    }
    for (let j = Math.max(0, ly0); j <= Math.min(S - 1, ly1); j++) {
      buf.fill(0, j * S + Math.max(0, lx0), j * S + Math.min(S, lx1 + 1));
    }
    lx0 = S; ly0 = S; lx1 = -1; ly1 = -1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = t * Math.PI * 2 / N;
    const bowLift = Math.round(Math.sin(ph) * 4.2);
    const cy = 89;
    out.fill(0);

    // Slender pointed orange kayak hull (crisp highlight ridge, engraved mid-tone, dark bottom chine)
    poly([
      [12, cy - 2 - bowLift * 0.4], [39, cy - 15], [115, cy - 15 + bowLift * 0.4],
      [143, cy - 4 + bowLift], [121, cy + 15 + bowLift * 0.4],
      [95, cy + 22], [56, cy + 22], [28, cy + 13]
    ], (vx, vy, px, py) => {
      if (vy < 0.24) return 1;
      if (vy < 0.46) return tone(px, py, 2.8);
      if (vy > 0.78) return tone(px, py, 11.4);
      if (py === cy + 8 && px > 34 && px < 120) return 2; // side chine line
      if (px === 104 || px === 46) return tone(px, py, 10.0); // deck hatch seam
      return tone(px, py, 6.2);
    });
    // Crisp deck bungee cord zigzags on bow and stern
    cap(102, cy - 4, 114, cy - 6, 0.9, 2);
    cap(102, cy - 6, 114, cy - 4, 0.9, 2);
    cap(38, cy - 4, 50, cy - 6, 0.9, 2);
    commit(2);

    // Open dark cockpit coaming rim
    ell(76, cy - 4, 25, 10.5, (nx, ny, nd, px, py) => tone(px, py, ny < -0.3 ? 4.8 : 11.8));
    ell(76, cy - 2, 20, 7.0, (nx, ny, nd, px, py) => ny > 0.25 ? 2 : tone(px, py, 9.8));
    commit(2);

    // Rocking double-bladed paddle across cockpit
    const tilt = 0.54 * Math.sin(ph * 2 + 0.85);
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    const px0 = 76, py0 = 73 + Math.round(Math.sin(ph) * 2.0);
    const half = 34;
    const x1 = px0 - cs * half, y1 = py0 - sn * half;
    const x2 = px0 + cs * half, y2 = py0 + sn * half;
    cap(x1, y1, x2, y2, 2.8, (u, dx, dy) => dy < 0 ? 1 : 2);
    commit(2);

    const drawBlade = (bx, by, sign) => {
      const ex = bx + sign * cs * 15;
      const ey = by + sign * sn * 15;
      cap(bx, by, ex, ey, 8.2, (u, dx, dy, px, py) => {
        if (Math.abs(dy) < 1.2) return 2; // center blade spine rib
        if (dy < -2) return 1;
        return tone(px, py, 3.6 + (dy > 2 ? 3.5 : 0));
      });
      commit(2);
    };
    drawBlade(x1, y1, -1);
    drawBlade(x2, y2, 1);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kayak_mono;
}
]);
