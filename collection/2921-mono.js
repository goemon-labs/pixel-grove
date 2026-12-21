window.pixelBatch("2921-mono",[
function(){
const doubledecker_mono = (() => {
  // 二階建てバス　12fps・48コマ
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
    const bounce = Math.round(Math.sin(ph * 4) * 2.4);
    const by = 29 + bounce;
    const spin = ph * 4;
    out.fill(0);

    // Tall classic red double-decker bus body (no text!)
    rbox(19, by, 117, 89, 9, (vx, vy, px, py) => {
      if (vy < 0.08) return 1;
      if (vy < 0.14) return tone(px, py, 3.0);
      if (py >= by + 41 && py <= by + 45) return 1; // crisp cream beltline
      if (py === by + 40 || py === by + 46) return 2;
      if (vy > 0.88) return tone(px, py, 11.4);
      return tone(px, py, px > 122 && vy < 0.5 ? 5.6 : 8.0);
    });

    // Upper-deck row of 5 panes
    for (let k = 0; k < 5; k++) {
      const wx = 26 + k * 22;
      const w = k === 4 ? 15 : 17;
      rbox(wx, by + 13, w, 22, 2, 2);
      rbox(wx + 2, by + 15, w - 4, 18, 1, (vx, vy, px, py) => {
        if (Math.abs((vx * 1.1 + vy * 0.8) - 0.55) < 0.22) return 1;
        return tone(px, py, vy > 0.7 ? 11.2 : 4.2);
      });
    }

    // Lower-deck open rear boarding entrance + vertical chrome pole
    rbox(24, by + 50, 18, 37, 2, 2);
    rbox(26, by + 52, 14, 34, 1, (vx, vy, px, py) => (px >= 31 && px <= 33) ? 1 : tone(px, py, 12.6));

    // Lower-deck passenger panes & driver windscreen
    for (let k = 0; k < 3; k++) {
      const wx = 48 + k * 22;
      rbox(wx, by + 52, 17, 20, 2, 2);
      rbox(wx + 2, by + 54, 13, 16, 1, (vx, vy, px, py) => {
        if (Math.abs((vx * 1.1 + vy * 0.8) - 0.55) < 0.22) return 1;
        return tone(px, py, vy > 0.7 ? 11.2 : 4.2);
      });
    }
    rbox(114, by + 52, 20, 22, 2, 2);
    rbox(116, by + 54, 16, 18, 1, (vx, vy, px, py) => {
      if (Math.abs((vx * 1.1 + vy * 0.8) - 0.55) < 0.22) return 1;
      return tone(px, py, vy > 0.7 ? 11.2 : 4.2);
    });

    // Radiator grille, chrome bumper & headlight
    rbox(128, by + 76, 11, 9, 2, 2);
    rbox(130, by + 78, 7, 5, 1, 1);
    rbox(119, by + 87, 22, 5, 2, (vx, vy, px, py) => vy < 0.45 ? 1 : tone(px, py, 6.5));
    commit(2);

    // Spinning front & rear tires with crisp rims
    for (const wx of [48, 111]) {
      ell(wx, 117, 15.8, 15.8, (nx, ny, nd, px, py) => {
        const ang = Math.atan2(ny, nx) - spin;
        if (nd > 0.72) return Math.sin(ang * 6) > 0.3 ? tone(px, py, 6.0) : 2;
        if (nd > 0.38) return tone(px, py, 13.0);
        if (nd > 0.32) return 1;
        if (nd > 0.14) return Math.cos(ang * 4) > 0.15 ? 1 : tone(px, py, 7.2);
        return 2;
      });
      commit(2);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return doubledecker_mono;
},
function(){
const limousine_mono = (() => {
  // リムジン　12fps・48コマ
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
    const cy = 84;
    const spin = ph * 4;
    const shineX = 160 - (t * 4.6) % 176;
    out.fill(0);

    // Extremely long glossy black limousine body facing right
    poly([
      [13, cy + 0], [23, cy - 2], [32, cy - 17], [103, cy - 17],
      [118, cy - 2], [145, cy + 0], [147, cy + 15], [139, cy + 17], [15, cy + 17]
    ], (vx, vy, px, py) => {
      // Sweeping diagonal white gloss shine band moving front -> back
      const dist = Math.abs((px + (py - cy) * 1.1) - shineX);
      if (dist < 4.5) return 1;
      if (dist < 8.5 && py <= cy - 11) return tone(px, py, 3.0);
      // Bright silver chrome beltline trim
      if (py >= cy + 4 && py <= cy + 6 && px >= 17 && px <= 141) return 1;
      if (py === cy + 7 && px >= 17 && px <= 141) return tone(px, py, 8.0);
      // Long tinted side windows with vertical pillars
      if (py >= cy - 13 && py <= cy - 2 && px >= 34 && px <= 107) {
        if (Math.abs(px - 55) <= 1 || Math.abs(px - 80) <= 1 || Math.abs(px - 95) <= 1) return 2;
        return dist < 12 ? 1 : tone(px, py, 8.8);
      }
      // Subtle glossy horizontal highlight along roof edge
      if (py >= cy - 15 && py <= cy - 14 && px >= 34 && px <= 102) return 1;
      // Sleek engraved glossy dark lacquer body
      return (py % 5 === 0 && py > cy - 1 && py < cy + 13) ? tone(px, py, 9.6) : tone(px, py, 13.0);
    });
    // Tail lamp, front headlight & gleaming bumpers
    for (let oy = 4; oy <= 8; oy++) {
      setL(15, cy + oy, oy === 6 ? 2 : 1);
      setL(16, cy + oy, 1);
      setL(143, cy + oy, 1);
      setL(144, cy + oy, 1);
    }
    for (let x = 13; x <= 23; x++) { setL(x, cy + 14, 1); setL(x, cy + 15, 1); }
    for (let x = 134; x <= 146; x++) { setL(x, cy + 14, 1); setL(x, cy + 15, 1); }
    commit(2);

    // Gleaming silver spoked alloy wheels (stretched wheelbase)
    for (const wx of [32, 122]) {
      ell(wx, cy + 17, 13.2, 13.2, (nx, ny, nd, px, py) => {
        if (nd > 0.56) return tone(px, py, 13.4);
        if (nd > 0.48) return 1;
        const ang = Math.atan2(ny, nx) - spin;
        if (nd < 0.14) return 2;
        return Math.cos(ang * 5) > 0.2 ? 1 : tone(px, py, 9.0);
      });
      commit(2);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return limousine_mono;
},
function(){
const sidecar_mono = (() => {
  // サイドカー付きバイク　12fps・48コマ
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
    const bob = Math.round(Math.sin(ph * 4) * 1.6);
    const spin = ph * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    out.fill(0);

    const drawWheel = (wx, wy, rad) => {
      ell(wx, wy, rad, rad, (nx, ny, nd, px, py) => {
        if (nd > 0.6) return tone(px, py, 13.0);
        if (nd > 0.52) return 1;
        const ang = Math.atan2(ny, nx) - spin;
        if (nd < 0.16) return tone(px, py, 5.2);
        return Math.abs(Math.sin(ang * 4)) < 0.25 ? 1 : 2;
      });
      commit(2);
    };

    // Far-side motorcycle rear & front wheels
    drawWheel(35, 100, 17.5);
    drawWheel(119, 100, 17.5);

    // Frame, engine block & exhaust pipe
    cap(35, 91 + bob, 102, 78 + bob, 4.6, 2);
    ell(67, 89 + bob, 13, 9.6, (nx, ny, nd, px, py) => {
      if (py % 4 === 0) return 2; // cooling fins!
      return tone(px, py, ny < 0 ? 3.0 : 8.5);
    });
    cap(43, 95 + bob, 95, 95 + bob, 3.8, (u, dx, dy) => dy < 0 ? 1 : 2);
    commit(2);

    // Forest-green fuel tank, brown leather saddle, fork, handlebar, round headlight
    ell(82, 63 + bob, 18.5, 10.4, (nx, ny, nd, px, py) => ny < -0.25 ? tone(px, py, 2.2) : tone(px, py, ny > 0.4 ? 11.4 : 7.8));
    ell(52, 65 + bob, 15.5, 6.5, (nx, ny, nd, px, py) => ny < 0 ? tone(px, py, 4.8) : tone(px, py, 11.6));
    cap(100, 54 + bob, 119, 97 + bob, 3.8, (u, dx, dy) => dx < 0 ? 1 : 2);
    cap(91, 46 + bob, 104, 56 + bob, 3.4, (u, dx, dy, px, py) => tone(px, py, 8.8));
    ell(121, 63 + bob, 9.0, 9.0, (nx, ny, nd, px, py) => nx > 0.15 ? (glow > 0.35 ? 1 : tone(px, py, 3.0)) : tone(px, py, 9.8));
    commit(2);
    if (glow > 0.35) {
      ell(134, 63 + bob, 7.5, 6.8, (nx, ny, nd, px, py) => (px + py) % 3 === 0 ? 2 : 0);
      commit(0);
    }

    // Streamlined canoe-shaped classic sidecar tub mounted on near side
    cap(63, 104 + bob, 91, 104 + bob, 3.0, 2);
    poly([
      [30, 80 + bob], [67, 80 + bob], [74, 87 + bob], [110, 89 + bob],
      [121, 97 + bob], [112, 106 + bob], [35, 106 + bob], [26, 95 + bob]
    ], (vx, vy, px, py) => {
      if (vy < 0.24) return 1;
      if (py >= 90 + bob && py <= 92 + bob && px >= 32 && px <= 108) return 2; // crisp dark pinstripe
      if (vy > 0.74) return tone(px, py, 9.2);
      return tone(px, py, 4.4);
    });
    // Seat edge & tiny clear windscreen
    poly([[45, 80 + bob], [63, 80 + bob], [61, 74 + bob], [48, 74 + bob]], (vx, vy, px, py) => tone(px, py, vy < 0.4 ? 5.2 : 11.4));
    poly([[74, 84 + bob], [82, 72 + bob], [91, 78 + bob], [84, 87 + bob]], (vx, vy, px, py) => vy < 0.4 ? 1 : tone(px, py, 6.2));
    commit(2);

    // Near-side sidecar wheel
    drawWheel(74, 113, 15.6);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return sidecar_mono;
},
function(){
const cruiseship_mono = (() => {
  // 豪華客船　12fps・48コマ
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
    const bob = Math.round(Math.sin(ph) * 2.0);
    const sy = 102 + bob;
    out.fill(0);

    // Gentle rising pale white steam puffs from the large funnel
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 48;
      if (u > 0.85) continue;
      const p = u / 0.85;
      const px = 61 - Math.round(p * 22);
      const py = sy - 57 - Math.round(p * 26);
      const rad = 5.5 + p * 6.5;
      if (py - rad >= 10) {
        ell(px, py, rad, rad * 0.78, (nx, ny, nd, x, y) => ny > 0.35 ? tone(x, y, 4.0) : 1);
        commit(1);
      }
    }

    // Large red cruise ship funnel with white band & dark cap
    poly([[55, sy - 53], [78, sy - 53], [82, sy - 34], [51, sy - 34]], (vx, vy, px, py) => {
      if (vy < 0.24) return tone(px, py, 12.6);
      if (vy > 0.34 && vy < 0.5) return 1;
      if (vx < 0.25) return tone(px, py, 3.0);
      if (vx > 0.75) return tone(px, py, 11.4);
      return tone(px, py, 7.6);
    });
    commit(2);

    // Multi-tier stacked white passenger decks
    rbox(34, sy - 38, 63, 13, 2, (vx, vy, px, py) => vy < 0.25 ? 1 : tone(px, py, vy > 0.8 ? 4.8 : 1.0));
    rbox(27, sy - 27, 82, 13, 2, (vx, vy, px, py) => vy < 0.25 ? 1 : tone(px, py, vy > 0.8 ? 4.8 : 1.0));
    rbox(21, sy - 17, 103, 15, 2, (vx, vy, px, py) => vy < 0.22 ? 1 : tone(px, py, vy > 0.8 ? 4.8 : 1.0));
    commit(2);

    // Twinkling rows of cabin windows on all tiers
    const drawPanes = (x0, x1, py, step, seed) => {
      for (let x = x0; x <= x1; x += step) {
        const blink = Math.sin(ph * 2 + x * 0.4 + seed);
        const lit = blink > 0.2;
        for (let oy = 0; oy < 5; oy++) {
          for (let ox = 0; ox < 4; ox++) {
            const edge = ox === 0 || ox === 3 || oy === 0 || oy === 4;
            out[(py + oy) * S + (x + ox)] = edge ? 2 : (lit ? 1 : 2);
          }
        }
      }
    };
    drawPanes(40, 88, sy - 34, 9, 0.2);
    drawPanes(33, 86, sy - 23, 9, 1.4);
    drawPanes(27, 112, sy - 12, 9, 2.7);
    // Bridge visor pane on upper front tier
    rbox(92, sy - 24, 14, 6, 1, 2);
    rbox(94, sy - 22, 10, 2, 0, 1);
    commit(0);

    // Blue lower hull curving to sharp right bow
    poly([
      [17, sy - 4], [137, sy - 6], [145, sy - 2],
      [128, sy + 21], [25, sy + 21], [19, sy + 11]
    ], (vx, vy, px, py) => {
      if (vy < 0.16) return 1;
      if (vy > 0.72) return tone(px, py, 12.2);
      if (py === sy + 11) return 1;
      return tone(px, py, 8.6);
    });
    // Row of glowing hull portholes
    for (let x = 32; x <= 118; x += 13) {
      const lit = Math.sin(ph * 2 + x * 0.3) > -0.1;
      ell(x, sy + 6, 2.8, 2.8, (nx, ny, nd) => nd > 0.55 ? 2 : (lit ? 1 : 2));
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
return cruiseship_mono;
},
function(){
const icebreaker_mono = (() => {
  // 砕氷船　12fps・48コマ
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
    const sy = 91;
    src.fill(0);

    // Single rising white puff from funnel
    const u = (t % N) / N;
    if (u < 0.85) {
      const p = u / 0.85;
      const sx = 69 - Math.round(p * 17);
      const py = sy - 43 - Math.round(p * 27);
      const rad = 6 + p * 5.2;
      if (py - rad >= 12) {
        ell(sx, py, rad, rad * 0.8, (nx, ny, nd, x, y) => ny > 0.35 ? tone(x, y, 4.0) : 1);
        commit(1);
      }
    }

    // Rear red cargo crane
    rbox(32, sy - 13, 9, 17, 2, (vx, vy, px, py) => tone(px, py, 8.2));
    cap(37, sy - 13, 20, sy - 30, 3.2, (u0, dx, dy, px, py) => tone(px, py, dy < 0 ? 3.5 : 10.6));
    commit(2);

    // Funnel & mast with beacon
    rbox(65, sy - 41, 13, 17, 2, (vx, vy, px, py) => vy < 0.3 ? tone(px, py, 12.6) : tone(px, py, vx > 0.65 ? 11.4 : 7.6));
    cap(91, sy - 34, 91, sy - 54, 1.8, 2);
    ell(91, sy - 55, 3.2, 3.2, t % 12 < 6 ? 1 : 2);
    commit(2);

    // White blocky superstructure bridge cabin
    rbox(58, sy - 22, 48, 26, 2, (vx, vy, px, py) => vy < 0.22 ? 1 : tone(px, py, vy > 0.78 ? 4.8 : 1.0));
    rbox(69, sy - 37, 32, 17, 2, (vx, vy, px, py) => vy < 0.24 ? 1 : tone(px, py, 1.0));
    rbox(76, sy - 32, 23, 8, 1, 2);
    rbox(78, sy - 30, 19, 3, 0, 1);
    for (const px of [67, 78, 89, 98]) { rbox(px, sy - 13, 6, 5, 0, 2); setL(px + 1, sy - 12, 1); }
    commit(2);

    // Thick rounded heavy red icebreaking bow hull
    poly([
      [24, sy + 0], [108, sy + 0], [136, sy - 4], [140, sy + 6],
      [130, sy + 24], [112, sy + 32], [30, sy + 32], [22, sy + 17]
    ], (vx, vy, px, py) => {
      if (vy > 0.76) return tone(px, py, 13.0);
      if (vy > 0.72) return 1; // crisp dark waterline divider
      if (vy < 0.16) return 1;
      if (vx > 0.78 && vy < 0.45) return tone(px, py, 3.5);
      if (vy > 0.54) return tone(px, py, 10.6);
      return tone(px, py, 7.6);
    });
    commit(2);

    // Pitch upward decisively so thick bow heaves up and dips
    const angle = -0.1 * Math.sin(ph);
    const bob = Math.round(Math.sin(ph) * 3.0);
    const cx = 78, cy = 86;
    const cs = Math.cos(angle), sn = Math.sin(angle);
    data.fill(0);
    for (let j = 4; j < S - 4; j++) {
      const dy = j - (cy + bob);
      const ro = j * S;
      for (let i = 4; i < S - 4; i++) {
        const dx = i - cx;
        const sx = Math.round(cs * dx + sn * dy + cx);
        const sy0 = Math.round(-sn * dx + cs * dy + cy);
        if (sx >= 0 && sy0 >= 0 && sx < S && sy0 < S) {
          const v = src[sy0 * S + sx];
          if (v) data[ro + i] = v === 2 ? BLACK : WHITE;
        }
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return icebreaker_mono;
},
function(){
const venetiangondola_mono = (() => {
  // ゴンドラ舟　12fps・48コマ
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
    } else {
      for (let j = y0; j <= y1; j++) {
        const ro = j * S;
        for (let i = x0; i <= x1; i++) if (buf[ro + i]) src[ro + i] = buf[ro + i];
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
    const cy = 92;
    src.fill(0);

    // Plush crimson velvet passenger seat with tufted cushion & bright armrest seahorses
    poly([
      [58, cy - 24], [76, cy - 24], [82, cy - 9], [100, cy - 9],
      [102, cy + 4], [61, cy + 4]
    ], (vx, vy, px, py) => {
      if (vy < 0.22) return 1;
      if (vy > 0.72) return tone(px, py, 10.6);
      return tone(px, py, 6.4);
    });
    ell(89, cy - 8, 4.8, 4.8, 1);
    ell(63, cy - 4, 4.4, 4.4, 1);
    commit(2);

    // Long slender curved black lacquered Venetian gondola hull with glossy highlight ribbon
    const hull = [];
    for (let k = 0; k <= 18; k++) {
      const u = k / 18;
      const x = 19 + u * 116;
      const curve = Math.pow((u - 0.5) * 2, 2);
      hull.push([x, cy + 0 - curve * 24]);
    }
    for (let k = 18; k >= 0; k--) {
      const u = k / 18;
      const x = 21 + u * 112;
      const curve = Math.pow((u - 0.5) * 2, 2);
      hull.push([x, cy + 19 - curve * 28]);
    }
    poly(hull, (vx, vy, px, py) => {
      if (vy < 0.22) return tone(px, py, 6.0);
      if (py >= cy + 3 && py <= cy + 5 && px > 46 && px < 112) return 1; // crisp gold trim stripe
      if (py % 6 === 0 && vx > 0.2 && vx < 0.8 && vy < 0.65) return tone(px, py, 9.6);
      return tone(px, py, 13.0);
    });
    commit(2);

    // Iconic tall silver ferro prow ornament at right bow tip
    poly([
      [129, cy - 19], [138, cy - 19], [140, cy - 41], [147, cy - 45],
      [145, cy - 54], [131, cy - 52], [131, cy - 41], [134, cy - 30]
    ], (vx, vy, px, py) => vx > 0.55 ? 1 : tone(px, py, vy > 0.7 ? 5.6 : 2.2));
    for (const ty of [cy - 39, cy - 32, cy - 26]) {
      setL(141, ty, 1); setL(142, ty, 1); setL(143, ty, 1);
      setL(141, ty + 1, 1); setL(142, ty + 1, 1); setL(143, ty + 1, 1);
    }
    commit(2);

    // Animated sparkling glint atop silver ferro
    const glint = 0.5 + 0.5 * Math.sin(ph * 4);
    if (glint > 0.45) {
      const gx = 140, gy = cy - 48;
      const rad = glint > 0.75 ? 6 : 4;
      for (let i = -rad; i <= rad; i++) {
        setL(gx + i, gy, 1); setL(gx, gy + i, 1);
      }
      commit(1);
    }

    // Gentle wave-ride bob & tilt
    const angle = 0.055 * Math.sin(ph);
    const bob = Math.round(Math.cos(ph) * 5.2);
    const cx = 80, centerY = 82;
    const cs = Math.cos(angle), sn = Math.sin(angle);
    data.fill(0);
    for (let j = 4; j < S - 4; j++) {
      const dy = j - (centerY + bob);
      const ro = j * S;
      for (let i = 4; i < S - 4; i++) {
        const dx = i - cx;
        const sx = Math.round(cs * dx + sn * dy + cx);
        const sy = Math.round(-sn * dx + cs * dy + centerY);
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
return venetiangondola_mono;
},
function(){
const funicular_mono = (() => {
  // 登山ケーブルカー　12fps・48コマ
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
    const climb = Math.round(Math.sin(ph) * 4.2);
    const ox = climb, oy = -climb;
    const spin = ph * 4;
    const lamp = 0.5 + 0.5 * Math.sin(ph * 4);
    out.fill(0);

    // Sloped dark steel undercarriage truss (no rails!)
    cap(34 + ox, 117 + oy, 117 + ox, 71 + oy, 5.4, (u, dx, dy, px, py) => tone(px, py, dy < 0 ? 6.0 : 12.6));
    commit(2);

    // Two spinning flanged steel wheels
    for (const [wx, wy] of [[48 + ox, 121 + oy], [106 + ox, 87 + oy]]) {
      ell(wx, wy, 10, 10, (nx, ny, nd, px, py) => {
        if (nd > 0.65) return tone(px, py, 6.2);
        const ang = Math.atan2(ny, nx) - spin;
        return Math.cos(ang * 4) > 0.15 ? 1 : 2;
      });
      commit(2);
    }

    // 3 stepped blue-and-white compartments rising sharply lower-left -> upper-right
    const steps = [
      [24 + ox, 72 + oy],
      [56 + ox, 52 + oy],
      [89 + ox, 32 + oy]
    ];
    for (let k = 0; k < 3; k++) {
      const [sx, sy] = steps[k];
      rbox(sx, sy, 41, 43, 4, (vx, vy, px, py) => {
        if (vy < 0.16) return 1;
        if (vy < 0.45) return tone(px, py, 1.2);
        if (vy >= 0.45 && vy < 0.51) return 2;
        if (vy > 0.85) return tone(px, py, 11.4);
        return tone(px, py, 8.0);
      });
      // Wide panoramic alpine glass pane
      rbox(sx + 6, sy + 11, 29, 17, 2, 2);
      rbox(sx + 8, sy + 13, 25, 13, 1, (vx, vy, px, py) => {
        if (Math.abs((vx - 0.3) + (vy - 0.2) * 0.6) < 0.18) return 1;
        return tone(px, py, vy < 0.5 ? 5.2 : 10.6);
      });
    }
    commit(2);

    // Bright front round headlight on upper-right nose
    const lx = 130 + ox, ly = 63 + oy;
    ell(lx, ly, 6.5, 6.5, (nx, ny, nd) => nd > 0.68 ? 2 : 1);
    commit(2);
    if (lamp > 0.3) {
      ell(lx + 9, ly - 2, 5.2, 5.2, (nx, ny, nd, px, py) => (px + py) % 3 === 0 ? 2 : 0);
      commit(0);
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return funicular_mono;
},
function(){
const snowcat_mono = (() => {
  // 雪上車　12fps・48コマ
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
    const rumble = (t % 12 < 6) ? 0 : -2;
    const by = 48 + rumble;
    const spin = ph * 4;
    const flash = 0.5 + 0.5 * Math.sin(ph * 4);
    out.fill(0);

    // Rear slatted cargo bed & cargo crate
    rbox(22, by + 24, 52, 20, 2, (vx, vy, px, py) => {
      if (vy < 0.24) return tone(px, py, 3.0);
      if (px % 10 === 0) return 2;
      return tone(px, py, 9.6);
    });
    rbox(28, by + 13, 26, 13, 2, (vx, vy, px, py) => vy < 0.3 ? 1 : tone(px, py, 6.2));
    commit(2);

    // Angular orange forward cab facing right
    poly([
      [67, by], [108, by], [126, by + 22], [130, by + 46], [67, by + 46]
    ], (vx, vy, px, py) => {
      if (vy < 0.14) return 1;
      if (vy < 0.28) return tone(px, py, 2.5);
      if (py >= by + 30 && py <= by + 32) return 1; // crisp side trim stripe
      if (vy > 0.8) return tone(px, py, 10.6);
      return tone(px, py, 6.2);
    });
    // Sloped cab windshield & side glass pane
    poly([[99, by + 6], [110, by + 6], [121, by + 24], [99, by + 24]], 2);
    poly([[102, by + 9], [108, by + 9], [117, by + 21], [102, by + 21]], (vx, vy, px, py) => {
      if (vy < 0.32) return 1;
      return tone(px, py, 8.8);
    });
    rbox(76, by + 6, 19, 17, 2, 2);
    rbox(78, by + 8, 15, 13, 1, (vx, vy, px, py) => vy < 0.32 ? 1 : tone(px, py, 8.5));
    commit(2);

    // Roof rotating yellow warning beacon light
    rbox(85, by - 11, 13, 11, 2, (vx, vy, px, py) => {
      if (flash > 0.6 && vx > 0.2 && vx < 0.8) return 1;
      return tone(px, py, flash > 0.35 ? 3.5 : 8.5);
    });
    commit(2);
    if (flash > 0.5) {
      const bx = 91, by0 = by - 6;
      const rays = [[-13, 0], [13, 0], [0, -11], [-10, -8], [10, -8]];
      for (const [dx, dy] of rays) {
        for (let s = 0; s < 5; s++) {
          setL(Math.round(bx + dx * (0.7 + s * 0.1)), Math.round(by0 + dy * (0.7 + s * 0.1)), 2);
        }
      }
      commit(0);
    }

    // Large thick black continuous rubber caterpillar track wrapping around 4 bogie rollers
    const lugOff = Math.floor(t * 1.6) % 12;
    rbox(17, 89, 120, 35, 15, (vx, vy, px, py) => {
      const rim = vy < 0.18 || vy > 0.82 || vx < 0.08 || vx > 0.92;
      if (rim) {
        const edgeIdx = (px + py + (vy < 0.5 ? -lugOff : lugOff) + 240) % 12;
        return edgeIdx < 5 ? tone(px, py, 5.8) : 2;
      }
      return tone(px, py, 13.0);
    });
    // 4 spinning inner steel bogie wheels
    for (const wx of [35, 61, 91, 117]) {
      ell(wx, 106, 10.2, 10.2, (nx, ny, nd, px, py) => {
        if (nd > 0.78) return 1;
        const ang = Math.atan2(ny, nx) - spin;
        if (nd < 0.22) return 2;
        return Math.cos(ang * 4) > 0.2 ? 1 : tone(px, py, 7.6);
      });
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
return snowcat_mono;
},
function(){
const paraglider_mono = (() => {
  // パラグライダー　12fps・48コマ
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
    const swell = Math.sin(ph * 2) * 4.5;
    const swing = Math.sin(ph) * 13.0;
    const cx = 80, topY = 50;
    const seatX = Math.round(cx + swing);
    const seatY = 125 - Math.round(Math.abs(swing) * 0.2);
    out.fill(0);

    // Thin crisp suspension lines connecting rainbow canopy down to swinging seat pod
    for (const u of [0.12, 0.28, 0.44, 0.56, 0.72, 0.88]) {
      const ang = (u - 0.5) * 2.1;
      const wx = cx + Math.sin(ang) * 63;
      const wy = topY + (1 - Math.cos(ang)) * 28 + 17 + swell * 0.3;
      cap(wx, wy, seatX, seatY - 7, 0.8, 2);
    }
    commit(0);

    // Large half-moon canopy wing with 7 distinct rainbow engraving bands & seam ribs
    const outer = [], inner = [];
    for (let k = 0; k <= 24; k++) {
      const u = k / 24;
      const ang = (u - 0.5) * 2.28;
      const radOut = 69 + Math.cos(ang) * (swell * 0.65);
      const radIn = 46 - Math.cos(ang) * (2.6 + swell * 0.2);
      outer.push([cx + Math.sin(ang) * radOut, topY + (1 - Math.cos(ang)) * 47 - 28 - swell * 0.4]);
      inner.unshift([cx + Math.sin(ang) * radIn, topY + (1 - Math.cos(ang)) * 32 - 6 + swell * 0.3]);
    }
    const cellTones = [10.8, 5.2, 1.0, 7.6, 3.0, 9.8, 12.2];
    poly(outer.concat(inner), (vx, vy, px, py) => {
      const pos = clamp(vx, 0, 0.999) * 7;
      const idx = Math.floor(pos);
      const frac = pos - idx;
      if (vy < 0.16) return 1;
      if (frac < 0.08 || frac > 0.92) return 2; // crisp fabric cell seam rib
      if (idx === 1 && py % 4 === 0) return 2;
      if (idx === 4 && (px + py) % 5 === 0) return 2;
      return tone(px, py, cellTones[idx]);
    });
    commit(2);

    // Compact hanging harness seat pod facing right (no person!)
    ell(seatX, seatY, 12, 8.6, (nx, ny, nd, px, py) => tone(px, py, ny < -0.25 ? 5.8 : 12.6));
    poly([[seatX - 4, seatY - 7], [seatX + 6, seatY - 7], [seatX + 2, seatY - 17], [seatX - 9, seatY - 17]], (vx, vy, px, py) => tone(px, py, vy < 0.32 ? 6.0 : 12.2));
    commit(2);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return paraglider_mono;
},
function(){
const balancewheel_mono = (() => {
  // 立ち乗り二輪車　12fps・48コマ
  const S = 152, N = 48;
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
    const lean = 0.14 * (0.5 - 0.5 * Math.cos(ph));
    const spin = ph * 4;
    out.fill(0);

    const drawWheel = (wx, wy, rad) => {
      ell(wx, wy, rad, rad, (nx, ny, nd, px, py) => {
        const ang = Math.atan2(ny, nx) - spin;
        if (nd > 0.6) return Math.sin(ang * 8) > 0.3 ? tone(px, py, 6.2) : tone(px, py, 13.0);
        if (nd > 0.48) return 1; // crisp accent rim ring
        if (nd > 0.42) return 2;
        if (nd < 0.16) return tone(px, py, 6.0);
        return Math.cos(ang * 5) > 0.25 ? 1 : tone(px, py, 5.2);
      });
      commit(2);
    };

    // Far-side big black tire (3/4 view showing both wheels clearly)
    drawWheel(100, 100, 24.4);

    // Standing footplate deck between the wheels
    poly([[54, 98], [102, 91], [106, 106], [59, 113]], (vx, vy, px, py) => {
      if (vy < 0.28) return tone(px, py, 5.8);
      if ((px + py) % 6 === 0 && vy < 0.65) return 1; // non-slip tread diamond
      return tone(px, py, 12.6);
    });
    commit(2);

    // Long silver handlebar column leaning gently forward & returning upright
    const bx = 80, by = 98;
    const tx = bx + Math.sin(lean) * 74;
    const ty = by - Math.cos(lean) * 74;
    cap(bx, by, tx, ty, 4.6, (u, dx, dy, px, py) => dx < -1.2 ? 1 : (dx > 1.5 ? tone(px, py, 7.6) : tone(px, py, 2.2)));
    // T-handlebar grip
    cap(tx - 22, ty + 4, tx + 20, ty - 4, 4.2, (u, dx, dy, px, py) => (u < 0.26 || u > 0.74) ? tone(px, py, 12.6) : (dy < 0 ? 1 : tone(px, py, 4.2)));
    // Blinking battery LED on stem base
    ell(bx + 2, by - 11, 3.6, 3.6, t % 12 < 6 ? 1 : 2);
    commit(2);

    // Near-side big black tire
    drawWheel(56, 111, 26.5);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return balancewheel_mono;
}
]);
