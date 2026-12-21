window.pixelBatch("2911-mono",[
function(){
const waterskis_mono = (() => {
  // 水上スキー　12fps・48コマ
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
    const bob1 = Math.round(Math.sin(ph) * 4.5);
    const bob2 = Math.round(Math.sin(ph + Math.PI) * 4.5);
    const sway = Math.sin(ph * 2) * 3.0;
    out.fill(0);

    const drawSki = (ox, oy, darkTone) => {
      // Upturned water ski pointing right
      poly([
        [ox, oy + 9], [ox + 74, oy + 9], [ox + 95, oy + 0], [ox + 104, oy - 15],
        [ox + 95, oy - 17], [ox + 85, oy - 4], [ox + 67, oy - 2], [ox, oy - 2]
      ], (vx, vy, px, py) => {
        if (vy < 0.28) return 1;
        if (vy > 0.78) return tone(px, py, darkTone + 3.2);
        return tone(px, py, darkTone);
      });
      // Bright center racing stripe
      poly([[ox + 8, oy + 2], [ox + 75, oy + 2], [ox + 73, oy + 5], [ox + 8, oy + 5]], 1);
      commit(2);
      // Black rubber foot binding
      poly([
        [ox + 26, oy - 2], [ox + 56, oy - 2], [ox + 54, oy - 15], [ox + 41, oy - 17], [ox + 28, oy - 13]
      ], (vx, vy, px, py) => {
        if (vy < 0.28) return tone(px, py, 5.2);
        if (Math.abs(vx - 0.5) < 0.08) return 1; // lace groove highlight
        return tone(px, py, 12.2);
      });
      commit(2);
    };

    // Taut tow rope stretching diagonally up-right to T-bar handle
    const hx = 121, hy = 35 + Math.round(sway);
    const rx0 = 71, ry0 = 83 + Math.round((bob1 + bob2) * 0.3);
    const midX = 97, midY = 54 + Math.round(sway * 0.8);
    for (let k = 0; k <= 52; k++) {
      const u = k / 52, v = 1 - u;
      const px = Math.round(v * v * rx0 + 2 * v * u * midX + u * u * hx);
      const py = Math.round(v * v * ry0 + 2 * v * u * midY + u * u * hy);
      setL(px, py, (k % 6 < 3) ? 1 : 2);
      setL(px, py + 1, 2);
    }
    commit(1);

    // Bridle V-lines to handle grip
    cap(hx, hy, hx + 13, hy - 11, 1.4, (u, dx, dy) => (Math.floor(u * 10) % 2 === 0) ? 1 : 2);
    cap(hx, hy, hx + 17, hy + 4, 1.4, 2);
    commit(1);

    // T-bar tow handle grip
    cap(hx + 13, hy - 13, hx + 19, hy + 6, 4.6, (u, dx, dy, px, py) => {
      if (dx < -1.5) return 1;
      if (py % 4 === 0) return 2; // rubber grip ridges
      return tone(px, py, 11.4);
    });
    commit(2);

    // Far yellow ski (brighter light Bayer tone)
    drawSki(17, 84 + bob1, 2.8);
    // Near blue ski (richer mid-dark Bayer tone)
    drawSki(30, 113 + bob2, 8.2);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return waterskis_mono;
},
function(){
const hydrofoil_mono = (() => {
  // 水中翼船　12fps・48コマ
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
    const lift = Math.round(Math.sin(ph) * 6.0);
    const cy = 74 - lift;
    out.fill(0);

    // Flying crisp white water spray droplets shooting off rear left
    for (let k = 0; k < 5; k++) {
      const u = ((t + k * 9.6) % 48) / 48;
      const sx = 52 - Math.round(u * 36);
      const sy = cy + 41 - Math.round(Math.sin(u * Math.PI) * (11 + (k % 2) * 6));
      const sr = 5.4 - u * 2.8;
      if (sr > 1.7 && sx >= 10 && sy <= 134) {
        ell(sx, sy, sr, sr * 0.85, 1);
      }
    }
    commit(1);

    // Rear thin hydrofoil strut & wing
    cap(56, cy + 15, 50, cy + 43, 3.0, (u, dx, dy, px, py) => tone(px, py, dx < 0 ? 4.2 : 11.4));
    poly([[39, cy + 41], [65, cy + 41], [60, cy + 47], [34, cy + 47]], (vx, vy, px, py) => vy < 0.35 ? tone(px, py, 6.2) : tone(px, py, 11.8));
    commit(2);

    // Front angled V-strut & main submerged hydrofoil wing
    cap(108, cy + 15, 102, cy + 43, 3.2, (u, dx, dy, px, py) => tone(px, py, dx < 0 ? 3.5 : 11.2));
    cap(93, cy + 15, 102, cy + 43, 2.8, (u, dx, dy, px, py) => tone(px, py, 9.8));
    poly([[82, cy + 39], [125, cy + 37], [119, cy + 46], [78, cy + 47]], (vx, vy, px, py) => vy < 0.35 ? tone(px, py, 5.2) : tone(px, py, 11.6));
    commit(2);

    // Streamlined white-and-blue hydrofoil main hull facing right
    poly([
      [30, cy - 4], [63, cy - 9], [112, cy - 6], [144, cy + 4],
      [134, cy + 15], [110, cy + 20], [43, cy + 20], [35, cy + 9]
    ], (vx, vy, px, py) => {
      if (vy < 0.2) return 1;
      if (py >= cy + 8 && py <= cy + 10 && px > 38 && px < 138) return tone(px, py, 9.6);
      if (py >= cy + 11 && py <= cy + 12 && px > 40 && px < 134) return 2;
      if (vy > 0.78) return tone(px, py, 4.8);
      return tone(px, py, 1.4);
    });
    commit(2);

    // Streamlined passenger cabin & dark tinted panoramic windows
    poly([[41, cy - 6], [58, cy - 24], [104, cy - 24], [127, cy - 4]], (vx, vy, px, py) => {
      if (vy < 0.24) return 1;
      if (vy > 0.82) return tone(px, py, 4.0);
      return tone(px, py, 1.2);
    });
    poly([[54, cy - 20], [99, cy - 20], [116, cy - 6], [48, cy - 6]], (vx, vy, px, py) => {
      if (Math.abs(px - 69) <= 1 || Math.abs(px - 86) <= 1 || Math.abs(px - 101) <= 1) return 2;
      const glint = Math.abs((px - 64) + (py - (cy - 18)) * 0.65);
      if (glint < 2.2) return 1;
      return tone(px, py, vy < 0.35 ? 6.5 : 11.4);
    });
    // Roof radar fin
    poly([[67, cy - 24], [74, cy - 33], [82, cy - 33], [84, cy - 24]], (vx, vy, px, py) => tone(px, py, vy < 0.4 ? 6.5 : 11.0));
    commit(2);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hydrofoil_mono;
},
function(){
const maglevtrain_mono = (() => {
  // 未来リニア　12fps・48コマ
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
    const floatY = Math.round(Math.sin(ph) * 4.2);
    const cy = 84 + floatY;
    const pulseX1 = 144 - (t * 5.4) % 130;
    const pulseX2 = 144 - ((t + 24) * 5.4) % 130;
    out.fill(0);

    // Subtle levitation pulse ticks underneath hovering train (no track!)
    for (let px = 22; px <= 126; px += 6) {
      const d = Math.min(Math.abs(px - pulseX1), Math.abs(px - pulseX2));
      if (d < 16) {
        const thick = d < 7 ? 3 : 2;
        for (let oy = 0; oy < thick; oy++) {
          setL(px, cy + 23 + oy, oy === 1 && d < 7 ? 1 : 2);
          setL(px + 1, cy + 23 + oy, 2);
          setL(px + 2, cy + 23 + oy, 2);
        }
      } else if (px % 12 === 0) {
        setL(px, cy + 24, 2);
        setL(px + 1, cy + 24, 2);
      }
    }
    commit(0);

    // Ultra-long streamlined white maglev lead car pointing far right
    poly([
      [15, cy - 21], [59, cy - 23], [97, cy - 13], [131, cy + 0],
      [145, cy + 8], [141, cy + 15], [122, cy + 17], [15, cy + 17]
    ], (vx, vy, px, py) => {
      // Lower glowing energy ribbon sweeping front -> back
      if (py >= cy + 6 && py <= cy + 11 && px >= 17 && px <= 139) {
        const dm = Math.min(Math.abs(px - pulseX1), Math.abs(px - pulseX2));
        if (dm < 8) return (py === cy + 6 || py === cy + 11) ? 2 : 1;
        if (dm < 17) return tone(px, py, 5.2);
        return (py === cy + 6 || py === cy + 11) ? 2 : tone(px, py, 10.6);
      }
      if (py >= cy + 12) return tone(px, py, 6.2); // lower shaded skirt
      if (py >= cy - 4 && py <= cy - 2 && px >= 17 && px <= 99) return 2; // crisp racing pinstripe
      if (px === 22 && py > cy - 19 && py < cy + 14) return tone(px, py, 6.0); // rear car seam
      if (vy < 0.2) return 1;
      if (py > cy + 0 && px < 116) return tone(px, py, 3.2);
      return tone(px, py, 1.0);
    });
    // Sleek pilot canopy with diagonal reflection
    poly([[70, cy - 19], [93, cy - 11], [105, cy - 4], [74, cy - 6]], (vx, vy, px, py) => {
      const s = Math.abs((px - 80) + (py - (cy - 14)) * 0.7);
      if (s < 2.2) return 1;
      return tone(px, py, vy < 0.35 ? 6.8 : 12.2);
    });
    // Passenger side panes
    for (const wx of [24, 39, 54]) {
      poly([[wx, cy - 17], [wx + 11, cy - 17], [wx + 11, cy - 8], [wx, cy - 8]], (vx, vy, px, py) => {
        if (px - wx < 3 && py - (cy - 17) < 4) return 1;
        return tone(px, py, 11.4);
      });
    }
    // Bright nose headlight slit
    ell(136, cy + 6, 4.2, 2.2, 1);
    commit(2);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return maglevtrain_mono;
},
function(){
const armoredcar_mono = (() => {
  // 装甲車　12fps・48コマ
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
    const rumble = (t % 12 < 6) ? 0 : -2;
    const cy = 87 + rumble;
    const spin = ph * 4;
    out.fill(0);

    // 3 far-side tires peeking behind chassis (6 wheels total!)
    for (const wx of [48, 82, 117]) {
      ell(wx + 6, 108, 15, 15, (nx, ny, nd, px, py) => tone(px, py, ny < 0 ? 10.5 : 13.5));
    }
    commit(2);

    // Thick sloped dark-green armored hull plates with crisp rivets & seams
    poly([
      [19, cy - 24], [95, cy - 24], [123, cy - 11], [139, cy + 4],
      [132, cy + 22], [24, cy + 22], [15, cy + 2]
    ], (vx, vy, px, py) => {
      if (vy < 0.14) return tone(px, py, 2.2);
      if (vy > 0.78) return tone(px, py, 12.0);
      if ((px === 54 || px === 91) && py > cy - 20 && py < cy + 18) return 2;
      if ((px === 55 || px === 92) && py > cy - 20 && py < cy + 18) return 1;
      if (py === cy - 14 && px > 24 && px < 110 && px % 9 === 0) return 2; // rivets
      if (py === cy + 4 && px > 24 && px < 126 && px % 11 === 0) return 2;
      if (px > 104 && py < cy + 2) return tone(px, py, 6.2);
      if (vy > 0.56) return tone(px, py, 10.0);
      return tone(px, py, 7.6);
    });
    // Vision slits & headlight
    rbox(100, cy - 15, 13, 6, 1, 2);
    rbox(102, cy - 14, 7, 2, 0, 1);
    rbox(67, cy - 13, 11, 4, 0, 2);
    rbox(130, cy + 4, 6, 6, 1, 1);
    commit(2);

    // Roof hatch cupola & whip antenna
    rbox(48, cy - 39, 37, 15, 4, (vx, vy, px, py) => {
      if (vy < 0.28) return tone(px, py, 2.8);
      if (px % 10 === 0) return 2;
      return tone(px, py, vy > 0.72 ? 11.4 : 7.8);
    });
    rbox(54, cy - 46, 22, 9, 2, (vx, vy, px, py) => vy < 0.35 ? 1 : tone(px, py, 8.8));
    cap(32, cy - 24, 32, cy - 48, 1.3, 2);
    commit(2);

    // 3 big spinning near-side rugged tires with white tread notches & spoked steel hubs
    for (const wx of [39, 76, 113]) {
      ell(wx, 113, 16.5, 16.5, (nx, ny, nd, px, py) => {
        const ang = Math.atan2(ny, nx) - spin;
        const lug = Math.sin(ang * 6) > 0.3;
        if (nd > 0.72) return lug ? tone(px, py, 7.2) : 2;
        if (nd > 0.34) return tone(px, py, 13.0);
        if (nd > 0.28) return 1; // crisp rim ring
        if (nd > 0.1) return Math.cos(ang * 4) > 0.2 ? 1 : tone(px, py, 7.5);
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
return armoredcar_mono;
},
function(){
const royalcarriage_mono = (() => {
  // 馬車　12fps・48コマ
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
    const swing = Math.round(Math.sin(ph) * 4.8);
    const spin = ph * 2;
    out.fill(0);

    const drawWheel = (cx, cy, rad, dark) => {
      ell(cx, cy, rad, rad, (nx, ny, nd, px, py) => {
        const d = Math.sqrt(nd);
        if (d > 0.78) return tone(px, py, dark ? 11.4 : (ny < 0 ? 5.6 : 10.2));
        if (d < 0.24) return tone(px, py, dark ? 6.5 : 2.8);
        const ang = Math.atan2(ny, nx) - spin;
        if (Math.abs(Math.sin(ang * 4)) < 0.22) return dark ? 2 : tone(px, py, 6.8);
        return 0;
      });
      commit(2);
    };

    // Far-side wheels (4 wheels total)
    drawWheel(50, 102, 21.5, true);
    drawWheel(119, 106, 17.5, true);

    // Ornate curved chassis beam & coachman perch
    cap(39, 100, 117, 100, 4.6, (u, dx, dy, px, py) => tone(px, py, dy < 0 ? 2.5 : 9.2));
    cap(104, 100, 125, 78, 4.2, (u, dx, dy, px, py) => tone(px, py, 8.2));
    cap(121, 78, 134, 78, 4.6, (u, dx, dy, px, py) => tone(px, py, 11.0));
    cap(127, 100, 141, 100, 3.0, 2);
    commit(2);

    // Suspended rounded royal cabin with ornate white/gold moldings (sways fore-aft!)
    const cx = 74 + swing, cy = 69;
    ell(cx, cy, 37, 31.5, (nx, ny, nd, px, py) => {
      if (Math.abs(ny - 0.1) < 0.13 || nd > 0.8) return tone(px, py, ny < 0 ? 1.0 : 4.2);
      if (Math.abs(nx) < 0.11 && ny > -0.2) return tone(px, py, 2.5);
      if (ny < -0.55) return tone(px, py, 4.5);
      if (ny > 0.45) return tone(px, py, 11.6);
      return tone(px, py, 8.4);
    });
    // Cozy glowing arched pane
    ell(cx, cy - 8, 13.5, 11.8, (nx, ny, nd, px, py) => {
      if (nd > 0.78) return 2;
      if (ny < -0.15 && nx < 0.25) return 1;
      return tone(px, py, 5.2);
    });
    // Ornate crown finial atop roof
    poly([
      [cx - 9, cy - 30], [cx - 13, cy - 41], [cx - 2, cy - 35],
      [cx, cy - 43], [cx + 2, cy - 35], [cx + 13, cy - 41], [cx + 9, cy - 30]
    ], (vx, vy, px, py) => vy < 0.4 ? 1 : tone(px, py, 4.5));
    // Hanging brass lantern on front edge
    ell(cx + 30, cy - 4, 4.8, 6.0, (nx, ny, nd, px, py) => nd > 0.65 ? 2 : 1);
    commit(2);

    // Near-side big spoked wooden wheels
    drawWheel(39, 106, 24.2, false);
    drawWheel(108, 110, 20.0, false);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return royalcarriage_mono;
},
function(){
const flyingcarpet_mono = (() => {
  // 空飛ぶじゅうたん　12fps・48コマ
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
    out.fill(0);

    const waveY = (u) => Math.sin(u * Math.PI * 2.2 + ph * 2) * 9.5;
    const slope = (u) => Math.cos(u * Math.PI * 2.2 + ph * 2);
    const mapPt = (u, v) => {
      const baseX = 34 + u * 76 + (v - 0.5) * 26;
      const baseY = 72 + (v - 0.5) * 37 - (u - 0.5) * 11;
      return [baseX, baseY + waveY(u)];
    };

    const drawTassel = (u, v, delay) => {
      const [x0, y0] = mapPt(u, v);
      const sway = Math.sin(ph * 2 - delay) * 5.8;
      const tx = x0 + (u > 0.5 ? 4 : -4) + sway;
      const ty = y0 + 13;
      cap(x0, y0, tx, ty, 3.6, (pu, dx, dy, px, py) => dx < 0 ? 1 : tone(px, py, 5.5 + pu * 3.5));
      commit(2);
    };
    drawTassel(0.02, 0.04, 1.2);
    drawTassel(0.98, 0.04, 0.4);

    // Richly woven Persian carpet surface with geometric border & central medallion
    const STEPS_U = 112, STEPS_V = 56;
    for (let iu = 0; iu <= STEPS_U; iu++) {
      const u = iu / STEPS_U;
      const lit = slope(u) > 0.1;
      for (let iv = 0; iv <= STEPS_V; iv++) {
        const v = iv / STEPS_V;
        const [fx, fy] = mapPt(u, v);
        const px = Math.round(fx), py = Math.round(fy);
        const edge = u < 0.085 || u > 0.915 || v < 0.11 || v > 0.89;
        const inner = !edge && (u < 0.135 || u > 0.865 || v < 0.19 || v > 0.81);
        const diamond = Math.abs(u - 0.5) * 2 + Math.abs(v - 0.5) * 2;
        let col;
        if (edge) {
          col = (Math.floor(u * 18) + Math.floor(v * 10)) % 2 === 0 ? 1 : 2;
        } else if (inner) {
          col = 1;
        } else if (diamond < 0.24) {
          col = 1;
        } else if (diamond < 0.39) {
          col = tone(px, py, 12.2);
        } else if (diamond < 0.52) {
          col = 1;
        } else if (diamond < 0.62) {
          col = 2;
        } else {
          col = lit ? tone(px, py, 7.6) : tone(px, py, 11.4);
        }
        setL(px, py, col);
        if (iv === STEPS_V) {
          setL(px, py + 1, 1);
          setL(px, py + 2, 1);
          setL(px, py + 3, 2);
          setL(px, py + 4, 2);
        }
      }
    }
    commit(2);

    drawTassel(0.02, 0.96, 1.4);
    drawTassel(0.98, 0.96, 0.6);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return flyingcarpet_mono;
},
function(){
const magicbroom_mono = (() => {
  // 魔法のほうき　12fps・48コマ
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

  function star(cx, cy, r) {
    for (let i = -r; i <= r; i++) {
      setL(cx + i, cy, 1); setL(cx, cy + i, 1);
    }
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) setL(cx + i, cy + j, 1);
    }
    commit(1);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = t * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(ph) * 6.5);
    const cy = 80 + bob;
    out.fill(0);

    // Two tiny diamond sparkle stars spilling from left bristles and fading
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 48;
      if (u > 0.85) continue;
      const sx = 26 - Math.round(u * 10);
      const sy = cy + 13 + k * 11 + Math.round(u * 21);
      const rad = u < 0.35 ? 5 : (u < 0.65 ? 3 : 2);
      if (sx >= 10 && sy <= 138) star(sx, sy, rad);
    }

    // Thick bound straw bristle bundle with crisp woodcut straw strands
    const sweep = Math.round(Math.sin(ph * 2) * 2.5);
    poly([
      [58, cy + 2], [30, cy - 6], [17, cy + 6 + sweep],
      [15, cy + 24 + sweep], [30, cy + 30], [58, cy + 15]
    ], (vx, vy, px, py) => {
      const rib = (py + Math.floor(px * 0.28)) % 5 === 0;
      if (rib) return 2;
      if (vy < 0.28) return tone(px, py, 1.5);
      if (vy > 0.72) return tone(px, py, 7.6);
      return tone(px, py, 3.6);
    });
    commit(2);

    // Long dark-brown wooden handle rising diagonally upper-right
    cap(56, cy + 9, 136, cy - 24, 4.8, (u, dx, dy, px, py) => {
      if (dy < -1.4) return tone(px, py, 3.2);
      if (dy > 1.8) return tone(px, py, 12.2);
      if (Math.floor(u * 18) % 3 === 0 && dy > -1) return 2; // subtle wood grain
      return tone(px, py, 8.8);
    });
    cap(134, cy - 24, 138, cy - 26, 6.0, (u, dx, dy, px, py) => tone(px, py, dy < 0 ? 4.2 : 11.8));
    commit(2);

    // Tied red ribbon bow & fluttering tails around bristle neck
    const tail = Math.round(Math.sin(ph * 2 - 0.6) * 3.2);
    poly([[54, cy - 2], [63, cy - 2], [63, cy + 20], [54, cy + 20]], (vx, vy, px, py) => vy < 0.3 ? 1 : tone(px, py, vy > 0.7 ? 11.8 : 8.5));
    poly([[58, cy - 2], [45, cy - 13], [52, cy - 15]], (vx, vy, px, py) => tone(px, py, 8.0));
    poly([[58, cy - 2], [69, cy - 11], [65, cy - 15]], (vx, vy, px, py) => tone(px, py, 5.2));
    cap(56, cy + 15, 41, cy + 30 + tail, 3.0, (u, dx, dy, px, py) => tone(px, py, 10.6));
    cap(61, cy + 15, 50, cy + 32 - tail, 3.0, (u, dx, dy, px, py) => tone(px, py, 8.2));
    commit(2);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return magicbroom_mono;
},
function(){
const escapepod_mono = (() => {
  // 脱出ポッド　12fps・48コマ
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
    const bob = Math.round(Math.sin(ph) * 5.2);
    const cy = 76 + bob;
    const breath = 0.5 + 0.5 * Math.sin(ph * 4);
    const fLen = 15 + Math.round(breath * 13);
    out.fill(0);

    // Breathing short retro-thruster flames behind nozzles
    const drawFlame = (ny, rad, len) => {
      poly([[41, ny - rad], [41 - len, ny], [41, ny + rad]], (vx, vy, px, py) => {
        const d = Math.abs(py - ny) / Math.max(1, rad);
        if (vx > 0.55 && d < 0.58) return 1;
        return tone(px, py, (1 - vx) * 9 + 2);
      });
      commit(2);
    };
    drawFlame(cy - 11, 6.5, fLen - 4);
    drawFlame(cy + 11, 6.5, fLen - 2);

    // Rear retro-thruster bells
    poly([[39, cy - 20], [54, cy - 20], [54, cy - 2], [39, cy - 4]], (vx, vy, px, py) => tone(px, py, vy < 0.35 ? 4.5 : 11.4));
    poly([[39, cy + 2], [54, cy + 2], [54, cy + 20], [39, cy + 20]], (vx, vy, px, py) => tone(px, py, vy < 0.35 ? 4.5 : 11.4));
    commit(2);

    // Rear curved heat shield cap
    ell(56, cy, 17, 35, (nx, ny, nd, px, py) => tone(px, py, ny < -0.25 ? 4.8 : (ny > 0.45 ? 11.8 : 8.2)));
    commit(2);

    // Main rounded white-and-orange capsule body pointing right
    ell(89, cy, 43, 35, (nx, ny, nd, px, py) => {
      // Engraved rescue band around mid-front
      if (px >= 67 && px <= 80) {
        if (px === 67 || px === 80) return 2;
        return tone(px, py, ny < -0.25 ? 3.5 : (ny > 0.45 ? 10.6 : 7.0));
      }
      // Nose bumper tip cap
      if (nx > 0.7) {
        return tone(px, py, ny < 0 ? 4.2 : 10.5);
      }
      // Vertical panel seam
      if (px === 96 && Math.abs(ny) < 0.85) return 2;
      const lit = Math.hypot(nx + 0.15, ny + 0.4);
      if (lit < 0.42) return 1;
      if (lit < 0.8) return tone(px, py, 1.5);
      if (ny > 0.45) return tone(px, py, 6.2);
      return tone(px, py, 3.0);
    });
    // Round porthole viewport with metallic rim & diagonal glint
    ell(100, cy - 4, 13.5, 13.5, (nx, ny, nd, px, py) => {
      if (nd > 0.65) return (px % 4 === 0 && py % 4 === 0) ? 1 : tone(px, py, 8.8);
      if (nd > 0.56) return 2;
      const d = Math.hypot(nx + 0.28, ny + 0.28);
      if (d < 0.34) return 1;
      return tone(px, py, d < 0.65 ? 4.0 : 11.2);
    });
    commit(2);

    // Dorsal & ventral stabilizer nubs
    poly([[56, cy - 30], [76, cy - 30], [65, cy - 41]], (vx, vy, px, py) => tone(px, py, vy < 0.5 ? 3.8 : 8.5));
    poly([[56, cy + 30], [76, cy + 30], [65, cy + 41]], (vx, vy, px, py) => tone(px, py, vy > 0.5 ? 11.8 : 8.5));
    commit(2);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return escapepod_mono;
},
function(){
const hovercar_mono = (() => {
  // 空飛ぶ車　12fps・48コマ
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
    const bob = Math.round(Math.sin(ph) * 5.4);
    const cy = 76 + bob;
    const seq = Math.floor(t / 12);
    out.fill(0);

    const drawRing = (rx, ry, idx, scale = 1) => {
      const hot = seq === idx;
      ell(rx, ry, 16.5 * scale, 7.2 * scale, (nx, ny, nd, px, py) => tone(px, py, ny < 0 ? 7.0 : 12.6));
      commit(2);
      ell(rx, ry + 3.2, 13 * scale, 5.4 * scale, (nx, ny, nd, px, py) => {
        if (nd < 0.44) return hot ? 1 : tone(px, py, 3.6);
        return hot ? tone(px, py, 3.0) : tone(px, py, 9.2);
      });
      commit(1);
      if (hot) {
        ell(rx, ry + 11, 13.5 * scale, 3.8 * scale, (nx, ny, nd, px, py) => (px + py) % 3 === 0 ? 2 : 0);
        commit(0);
      }
    };

    // Far pair of 4 hover rings
    drawRing(52, cy + 22, 0, 0.85);
    drawRing(110, cy + 22, 2, 0.85);

    // Headlight glow cone stipple at front right
    const hlOn = 0.5 + 0.5 * Math.sin(ph * 4);
    poly([[123, cy + 4], [141, cy - 2], [141, cy + 13], [123, cy + 11]], (vx, vy, px, py) => (px + py) % 3 === 0 ? (hlOn > 0.35 ? 2 : 1) : 0);
    commit(0);

    // Rounded silver & cyan retro-future car body
    poly([
      [19, cy + 0], [39, cy - 11], [102, cy - 11], [125, cy + 2],
      [130, cy + 13], [112, cy + 22], [30, cy + 22], [17, cy + 13]
    ], (vx, vy, px, py) => {
      if (vy < 0.22) return 1;
      if (py >= cy + 8 && py <= cy + 13 && px >= 26 && px <= 117) {
        if (py === cy + 8 || py === cy + 13) return 2;
        return tone(px, py, 7.6);
      }
      if (px === 67 && py > cy - 9 && py < cy + 20) return 2; // door seam
      if (vy > 0.78) return tone(px, py, 5.2);
      return tone(px, py, 1.4);
    });
    ell(121, cy + 6.5, 5.6, 4.8, (nx, ny, nd) => nd > 0.68 ? 2 : 1);
    commit(2);

    // Glossy dome canopy glass
    poly([[39, cy - 9], [54, cy - 28], [89, cy - 28], [106, cy - 9]], (vx, vy, px, py) => {
      const s = Math.abs((px - 58) + (py - (cy - 22)) * 0.75);
      if (s < 3.0) return 1;
      if (vy > 0.8) return 2;
      return tone(px, py, 7.6 + vy * 3.8);
    });
    commit(2);

    // Near pair of 4 hover rings
    drawRing(41, cy + 26, 1, 1.0);
    drawRing(100, cy + 26, 3, 1.0);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hovercar_mono;
},
function(){
const walkermech_mono = (() => {
  // 多脚歩行メカ　12fps・48コマ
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
    const bob = Math.round(Math.sin(ph * 2) * 3.8);
    const cx = 78, cy = 63 + bob;
    out.fill(0);

    const drawLeg = (hx, hy, kx, ky, fx, fy, isFar) => {
      cap(hx, hy, kx, ky, 5.0, (u, dx, dy, px, py) => tone(px, py, dy < 0 ? (isFar ? 7.8 : 2.8) : 12.2));
      cap(kx, ky, fx, fy, 4.6, (u, dx, dy, px, py) => tone(px, py, dx < 0 ? (isFar ? 8.2 : 3.4) : 12.2));
      ell(kx, ky, 6.5, 6.5, (nx, ny, nd, px, py) => nd > 0.72 ? 2 : (nd < 0.25 ? 2 : tone(px, py, isFar ? 6.8 : 2.0)));
      ell(fx, fy, 7.4, 4.4, (nx, ny, nd, px, py) => tone(px, py, 12.2));
      commit(2);
    };

    const s1 = Math.sin(ph), l1 = Math.max(0, Math.cos(ph)) * 8.5;
    const s2 = Math.sin(ph + Math.PI), l2 = Math.max(0, Math.cos(ph + Math.PI)) * 8.5;

    // 2 far-side legs
    drawLeg(cx - 15, cy + 15, cx - 32 + s2 * 4.5, cy + 26, cx - 30 + s2 * 8.5, 114 - l2, true);
    drawLeg(cx + 15, cy + 15, cx + 32 + s1 * 4.5, cy + 26, cx + 30 + s1 * 8.5, 114 - l1, true);

    // Lower turret hub ring
    ell(cx, cy + 20, 28, 11, (nx, ny, nd, px, py) => tone(px, py, ny < 0 ? 6.2 : 12.4));
    commit(2);

    // Antenna mast + blinking tip
    cap(cx - 13, cy - 24, cx - 19, cy - 43, 1.8, 2);
    ell(cx - 19, cy - 45, 3.6, 3.6, t % 12 < 6 ? 1 : 2);
    commit(1);

    // Rounded yellow cockpit pod with diagonal hazard stripe band
    ell(cx, cy, 33, 28.5, (nx, ny, nd, px, py) => {
      if (ny > 0.5 && ny < 0.72) {
        return ((px + py) % 12 < 6) ? 2 : 1;
      }
      const lit = Math.hypot(nx + 0.3, ny + 0.35);
      if (lit < 0.38) return 1;
      if (lit < 0.72) return tone(px, py, 1.4);
      if (ny > 0.35) return tone(px, py, 6.2);
      return tone(px, py, 3.2);
    });
    // Right-facing round blue glass cockpit visor
    ell(cx + 17, cy - 2, 13.5, 13.0, (nx, ny, nd, px, py) => {
      if (nd > 0.72) return 2;
      const d = Math.hypot(nx + 0.28, ny + 0.28);
      if (d < 0.32) return 1;
      return tone(px, py, d < 0.65 ? 4.2 : 11.4);
    });
    commit(2);

    // 2 near-side articulated legs
    drawLeg(cx - 15, cy + 17, cx - 41 + s1 * 6.5, cy + 15, cx - 43 + s1 * 8.5, 125 - l1, false);
    drawLeg(cx + 15, cy + 17, cx + 41 + s2 * 6.5, cy + 15, cx + 43 + s2 * 8.5, 125 - l2, false);

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return walkermech_mono;
}
]);
