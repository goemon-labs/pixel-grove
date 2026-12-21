window.pixelBatch("2911-16bit",[
function(){
const waterskis_16bit = (() => {
  // 水上スキー　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [22, 22, 42],     // 1 K dark outline
    [18, 86, 174],    // 2 b deep blue ski
    [40, 152, 240],   // 3 B bright blue ski
    [126, 214, 255],  // 4 c cyan glint
    [194, 134, 16],   // 5 y deep yellow ski
    [248, 204, 48],   // 6 Y vivid yellow ski
    [255, 242, 152],  // 7 g yellow highlight
    [255, 255, 255],  // 8 W pure white specular
    [44, 48, 66],     // 9 D black binding & handle
    [96, 108, 132],   // 10 M binding rim
    [214, 198, 168],  // 11 r rope cream
    [146, 128, 98]    // 12 s rope shadow
  ];
  const K=1,b=2,B=3,c=4,y=5,Y=6,g=7,W=8,D=9,M=10,r=11,s=12;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const mnX = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const mxX = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const mnY = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const mxY = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = mnY; j <= mxY; j++) {
      for (let i = mnX; i <= mxX; i++) {
        const pu = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * pu), dy = j - (y1 + by * pu);
        if (Math.hypot(dx, dy) <= rad) {
          const col = typeof fn === "function" ? fn(pu, dx, dy) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0];
      if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1];
      if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const col = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    T.set(L);
    for (let j = 1; j < S - 1; j++) {
      const ro = j * S;
      for (let i = 1; i < S - 1; i++) {
        const idx = ro + i;
        if (L[idx]) continue;
        if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
      }
    }
    for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o = i * 4;
      if (!col) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const rgb = PAL[col]; data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    const bob1 = Math.round(Math.sin(ph) * 2.2);
    const bob2 = Math.round(Math.sin(ph + Math.PI) * 2.2);
    const sway = Math.sin(ph * 2) * 1.4;

    const drawSki = (ox, oy, mainC, darkC, hiC) => {
      // Sleek upturned water ski pointing right
      poly([
        [ox, oy + 4], [ox + 34, oy + 4], [ox + 44, oy + 0], [ox + 48, oy - 7],
        [ox + 44, oy - 8], [ox + 39, oy - 2], [ox + 31, oy - 1], [ox, oy - 1]
      ], (vx, vy) => {
        if (vy < 0.28) return W;
        if (vy < 0.5) return hiC;
        if (vy > 0.78) return darkC;
        return mainC;
      });
      // Center racing stripe
      poly([[ox + 4, oy + 1], [ox + 35, oy + 1], [ox + 34, oy + 2], [ox + 4, oy + 2]], W);
      commit();
      // Black rubber foot binding on ski deck
      poly([
        [ox + 12, oy - 1], [ox + 26, oy - 1], [ox + 25, oy - 7], [ox + 19, oy - 8], [ox + 13, oy - 6]
      ], (vx, vy) => vy < 0.35 ? M : D);
      commit();
    };

    // Taut tow rope extending forward-right to handle
    const hx = 56, hy = 16 + Math.round(sway);
    const rx0 = 33, ry0 = 38 + Math.round((bob1 + bob2) * 0.3);
    const midX = 45, midY = 25 + Math.round(sway * 0.8);
    for (let k = 0; k <= 28; k++) {
      const u = k / 28, v = 1 - u;
      const px = v * v * rx0 + 2 * v * u * midX + u * u * hx;
      const py = v * v * ry0 + 2 * v * u * midY + u * u * hy;
      pset(px, py, k % 3 === 0 ? s : r);
    }
    commit();

    // Bridle V-lines to handle bar
    cap(hx, hy, hx + 6, hy - 5, 1.0, r);
    cap(hx, hy, hx + 8, hy + 2, 1.0, s);
    commit();

    // T-bar tow handle grip
    cap(hx + 6, hy - 6, hx + 9, hy + 3, 2.2, (u, dx, dy) => dx < 0 ? M : D);
    commit();

    // Far yellow ski (slightly upper)
    drawSki(8, 39 + bob1, Y, y, g);
    // Near blue ski (slightly lower & forward)
    drawSki(14, 52 + bob2, B, b, c);

    return flush();
  };
})();
return waterskis_16bit;
},
function(){
const hydrofoil_16bit = (() => {
  // 水中翼船　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [20, 26, 48],     // 1 K dark outline
    [46, 62, 98],     // 2 D strut dark metal
    [98, 124, 168],   // 3 M cool grey-blue shadow
    [182, 206, 236],  // 4 S pale hull shade
    [234, 242, 252],  // 5 A white hull
    [255, 255, 255],  // 6 W pure white spray/glint
    [20, 88, 178],    // 7 b deep blue
    [40, 152, 240],   // 8 B bright blue stripe
    [118, 214, 255],  // 9 c cyan glass/spray
    [194, 244, 255]   // 10 e foam pale cyan
  ];
  const K=1,D=2,M=3,S1=4,A=5,W=6,b=7,B=8,c=9,e=10;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const col = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const mnX = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const mxX = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const mnY = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const mxY = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = mnY; j <= mxY; j++) {
      for (let i = mnX; i <= mxX; i++) {
        const pu = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * pu), dy = j - (y1 + by * pu);
        if (Math.hypot(dx, dy) <= rad) {
          const col = typeof fn === "function" ? fn(pu, dx, dy) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0];
      if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1];
      if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const col = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    T.set(L);
    for (let j = 1; j < S - 1; j++) {
      const ro = j * S;
      for (let i = 1; i < S - 1; i++) {
        const idx = ro + i;
        if (L[idx]) continue;
        if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
      }
    }
    for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o = i * 4;
      if (!col) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const rgb = PAL[col]; data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    // Smooth hydrofoil lift up & settle
    const lift = Math.round(Math.sin(ph) * 3.0);
    const cy = 34 - lift;

    // White flying water spray particles trailing off rear left
    for (let k = 0; k < 5; k++) {
      const u = ((t + k * 9.6) % 48) / 48;
      const sx = 24 - Math.round(u * 18);
      const sy = cy + 19 - Math.round(Math.sin(u * Math.PI) * (5 + (k % 2) * 3));
      const sr = 2.6 - u * 1.4;
      if (sr > 0.8 && sx >= 4 && sy <= 62) {
        ell(sx, sy, sr, sr * 0.85, (nx, ny) => ny < 0 ? W : e);
      }
    }
    commit(c);

    // Rear thin hydrofoil wing & strut
    cap(26, cy + 7, 23, cy + 20, 1.4, (u, dx) => dx < 0 ? M : D);
    poly([[18, cy + 19], [30, cy + 19], [28, cy + 22], [16, cy + 22]], (vx, vy) => vy < 0.4 ? B : b);
    commit();

    // Front angled V-strut & main submerged hydrofoil wing
    cap(50, cy + 7, 47, cy + 20, 1.5, (u, dx) => dx < 0 ? S1 : D);
    cap(43, cy + 7, 47, cy + 20, 1.3, D);
    poly([[38, cy + 18], [58, cy + 17], [55, cy + 21], [36, cy + 22]], (vx, vy) => vy < 0.4 ? c : b);
    commit();

    // Streamlined white-and-blue hydrofoil main hull facing right
    poly([
      [14, cy - 2], [29, cy - 4], [52, cy - 3], [67, cy + 2],
      [62, cy + 7], [51, cy + 9], [20, cy + 9], [16, cy + 4]
    ], (vx, vy, px, py) => {
      if (vy < 0.2) return W;
      if (py === cy + 4 && px > 17 && px < 64) return B;
      if (py === cy + 5 && px > 18 && px < 62) return b;
      if (vy > 0.75) return S1;
      return A;
    });
    commit();

    // Sleek streamlined passenger cabin & blue tinted panes
    poly([
      [19, cy - 3], [27, cy - 11], [48, cy - 11], [59, cy - 2]
    ], (vx, vy) => {
      if (vy < 0.25) return W;
      if (vy > 0.8) return S1;
      return A;
    });
    poly([
      [25, cy - 9], [46, cy - 9], [54, cy - 3], [22, cy - 3]
    ], (vx, vy, px) => {
      if (px === 32 || px === 40 || px === 47) return D;
      if (vy < 0.35) return c;
      return b;
    });
    // Small roof radar fin
    poly([[31, cy - 11], [34, cy - 15], [38, cy - 15], [39, cy - 11]], (vx, vy) => vy < 0.4 ? B : D);
    commit();

    return flush();
  };
})();
return hydrofoil_16bit;
},
function(){
const maglevtrain_16bit = (() => {
  // 未来リニア　12fps・48コマ
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [20, 22, 42],     // 1 K dark outline
    [34, 46, 78],     // 2 D cab glass dark
    [98, 120, 160],   // 3 M cool grey-blue shadow
    [176, 198, 228],  // 4 S silver-blue shade
    [228, 238, 250],  // 5 A white car body
    [255, 255, 255],  // 6 W pure white highlight
    [18, 88, 178],    // 7 b deep maglev blue
    [34, 154, 244],   // 8 B vivid blue light strip
    [126, 228, 255],  // 9 c bright flowing pulse
    [214, 250, 255]   // 10 e hot white-cyan pulse core
  ];
  const K=1,D=2,M=3,S1=4,A=5,W=6,b=7,B=8,c=9,e=10;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const col = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0];
      if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1];
      if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const col = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    if (outC) {
      T.set(L);
      for (let j = 1; j < S - 1; j++) {
        const ro = j * S;
        for (let i = 1; i < S - 1; i++) {
          const idx = ro + i;
          if (L[idx]) continue;
          if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
        }
      }
      for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    } else {
      for (let i = 0; i < S * S; i++) if (L[i]) grid[i] = L[i];
    }
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o = i * 4;
      if (!col) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const rgb = PAL[col]; data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    const floatY = Math.round(Math.sin(ph) * 2.0);
    const cy = 41 + floatY;
    const pulseX1 = 68 - (t * 2.6) % 62;
    const pulseX2 = 68 - ((t + 24) * 2.6) % 62;

    // Subtle levitation glow ticks underneath car (no track!)
    for (let px = 10; px <= 58; px += 4) {
      const d = Math.min(Math.abs(px - pulseX1), Math.abs(px - pulseX2));
      const col = d < 4 ? e : (d < 9 ? c : (px % 8 === 0 ? B : 0));
      if (col) {
        L[(cy + 10) * S + px] = col;
        L[(cy + 10) * S + px + 1] = col;
      }
    }
    commit(0);

    // Ultra-long streamlined white maglev lead car pointing far right
    poly([
      [7, cy - 10], [28, cy - 11], [46, cy - 6], [62, cy + 0],
      [69, cy + 4], [67, cy + 7], [58, cy + 8], [7, cy + 8]
    ], (vx, vy, px, py) => {
      // Lower glowing blue magnetic ribbon sweeping front to back
      if (py >= cy + 3 && py <= cy + 5 && px >= 8 && px <= 66) {
        const d1 = Math.abs(px - pulseX1), d2 = Math.abs(px - pulseX2);
        const dm = Math.min(d1, d2);
        if (dm < 3.5) return e;
        if (dm < 7.5) return c;
        return py === cy + 4 ? B : b;
      }
      // Subtle lower dark skirt below blue ribbon
      if (py >= cy + 6) return M;
      // Sleek upper racing stripe
      if (py === cy - 2 && px >= 8 && px <= 46) return B;
      // Top highlight curve
      if (vy < 0.2) return W;
      if (py > cy + 0 && px < 55) return S1;
      return A;
    });
    // Row of passenger panes & sleek curved pilot canopy
    poly([[33, cy - 9], [44, cy - 5], [50, cy - 2], [35, cy - 3]], (vx, vy) => vy < 0.35 ? c : D);
    for (const wx of [11, 18, 25]) {
      poly([[wx, cy - 8], [wx + 5, cy - 8], [wx + 5, cy - 4], [wx, cy - 4]], (vx, vy) => vy < 0.35 ? c : D);
    }
    // Front nose glowing slit lamp
    ell(65, cy + 3, 2, 1.2, W);
    commit();

    // Subtle crisp dark seam at rear end
    for (let j = cy - 9; j <= cy + 6; j++) {
      grid[j * S + 10] = S1;
    }

    return flush();
  };
})();
return maglevtrain_16bit;
},
function(){
const armoredcar_16bit = (() => {
  // 装甲車　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [20, 22, 24],     // 1 K dark outline
    [32, 46, 36],     // 2 d deep olive shadow
    [54, 78, 52],     // 3 G dark green armor
    [84, 114, 74],    // 4 g mid green armor
    [126, 158, 108],  // 5 L highlight green
    [186, 206, 168],  // 6 W pale armor glint
    [34, 38, 46],     // 7 T black tire rubber
    [66, 72, 84],     // 8 t tire highlight / lug
    [118, 128, 140],  // 9 M steel hub
    [176, 188, 200],  // 10 S hub glint
    [98, 198, 232]    // 11 c armored slit glass
  ];
  const K=1,d=2,G=3,g=4,L1=5,W=6,T1=7,t1=8,M=9,S1=10,c=11;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const col = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function rbox(x, y0, w, h, rad, fn) {
    const x0 = Math.round(x), yy = Math.round(y0), x1 = x0 + Math.round(w) - 1, y1 = yy + Math.round(h) - 1;
    const rd = Math.min(rad, (x1 - x0) / 2, (y1 - yy) / 2);
    for (let j = yy; j <= y1; j++) {
      if (j < 0 || j >= S) continue;
      for (let i = x0; i <= x1; i++) {
        if (i < 0 || i >= S) continue;
        const dx = i < x0 + rd ? x0 + rd - i : (i > x1 - rd ? i - (x1 - rd) : 0);
        const dy = j < yy + rd ? yy + rd - j : (j > y1 - rd ? j - (y1 - rd) : 0);
        if (dx * dx + dy * dy <= rd * rd + 0.35) {
          const col = typeof fn === "function" ? fn((i - x0) / Math.max(1, x1 - x0), (j - yy) / Math.max(1, y1 - yy), i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0];
      if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1];
      if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const col = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    T.set(L);
    for (let j = 1; j < S - 1; j++) {
      const ro = j * S;
      for (let i = 1; i < S - 1; i++) {
        const idx = ro + i;
        if (L[idx]) continue;
        if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
      }
    }
    for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o = i * 4;
      if (!col) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const rgb = PAL[col]; data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    const rumble = (t % 12 < 6) ? 0 : -1;
    const cy = 40 + rumble;
    const spin = ph * 4;

    // 3 peeking far-side tires (giving 6 wheels total!)
    for (const wx of [22, 38, 54]) {
      ell(wx + 3, 50, 7, 7, (nx, ny) => ny < 0 ? t1 : T1);
    }
    commit();

    // Thick sloped dark-green armored hull facing right
    poly([
      [9, cy - 11], [44, cy - 11], [57, cy - 5], [64, cy + 2],
      [61, cy + 10], [11, cy + 10], [7, cy + 1]
    ], (vx, vy, px, py) => {
      if (vy < 0.16) return L1;
      if (vy > 0.78) return d;
      if (px > 48 && py < cy + 1) return g;
      if (vy > 0.55) return G;
      // Subtle armor seams & bolts
      if ((px === 25 || px === 42) && py > cy - 9 && py < cy + 8) return d;
      return g;
    });
    // Small armored vision slits
    rbox(46, cy - 7, 6, 3, 0, c);
    rbox(31, cy - 6, 5, 2, 0, d);
    // Headlight
    rbox(60, cy + 2, 3, 3, 0, W);
    commit();

    // Roof hatch cupola & small antenna
    rbox(22, cy - 18, 17, 7, 2, (vx, vy) => vy < 0.35 ? L1 : (vy > 0.75 ? d : g));
    rbox(25, cy - 21, 10, 4, 1, (vx, vy) => vy < 0.4 ? W : G);
    poly([[14, cy - 11], [15, cy - 22], [16, cy - 11]], G);
    commit();

    // 3 big spinning black near-side tires
    for (const wx of [18, 35, 52]) {
      ell(wx, 52, 7.6, 7.6, (nx, ny, nd, px, py) => {
        const ang = Math.atan2(ny, nx) - spin;
        const lug = Math.sin(ang * 6) > 0.25;
        if (nd > 0.72) return lug ? t1 : T1;
        if (nd > 0.32) return T1;
        if (nd > 0.14) return Math.cos(ang * 4) > 0.2 ? S1 : M;
        return d;
      });
      commit();
    }

    return flush();
  };
})();
return armoredcar_16bit;
},
function(){
const royalcarriage_16bit = (() => {
  // 馬車　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [24, 18, 34],     // 1 K dark outline
    [22, 46, 114],    // 2 n deep royal blue
    [38, 86, 178],    // 3 B royal blue
    [88, 152, 232],   // 4 b bright blue highlight
    [176, 122, 22],   // 5 g deep gold
    [238, 188, 48],   // 6 G bright gold trim
    [255, 238, 138],  // 7 Y gold glint
    [98, 56, 30],     // 8 H dark wood wheel
    [154, 96, 46],    // 9 J mid wood wheel
    [255, 246, 214],  // 10 W pane glow / curtain
    [118, 198, 242]   // 11 c glass tint
  ];
  const K=1,n=2,B=3,b=4,g=5,G=6,Y=7,H=8,J=9,W=10,c=11;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const col = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const mnX = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const mxX = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const mnY = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const mxY = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = mnY; j <= mxY; j++) {
      for (let i = mnX; i <= mxX; i++) {
        const pu = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * pu), dy = j - (y1 + by * pu);
        if (Math.hypot(dx, dy) <= rad) {
          const col = typeof fn === "function" ? fn(pu, dx, dy) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0];
      if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1];
      if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const col = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    T.set(L);
    for (let j = 1; j < S - 1; j++) {
      const ro = j * S;
      for (let i = 1; i < S - 1; i++) {
        const idx = ro + i;
        if (L[idx]) continue;
        if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
      }
    }
    for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o = i * 4;
      if (!col) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const rgb = PAL[col]; data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    const swing = Math.round(Math.sin(ph) * 2.2);
    const spin = ph * 2;

    const drawWheel = (cx, cy, rad, darkOnly = false) => {
      ell(cx, cy, rad, rad, (nx, ny, nd) => {
        const dist = Math.sqrt(nd);
        if (dist > 0.78) return darkOnly ? H : (ny < 0 ? J : H);
        if (dist < 0.24) return G;
        const ang = Math.atan2(ny, nx) - spin;
        const spoke = Math.abs(Math.sin(ang * 4)) < 0.22;
        if (spoke) return darkOnly ? H : J;
        return 0;
      });
      commit();
    };

    // Far-side wheels (depth cue for 4 wheels total)
    drawWheel(23, 47, 10, true);
    drawWheel(55, 49, 8.2, true);

    // Ornate curved wooden/gold chassis frame connecting axles & front coachman perch
    cap(18, 46, 54, 46, 2.2, (u, dx, dy) => dy < 0 ? G : g);
    cap(48, 46, 58, 36, 2.0, g);
    cap(56, 36, 62, 36, 2.2, H);
    cap(59, 46, 66, 46, 1.5, J);
    commit();

    // Suspended rounded royal blue cabin with gold moldings (sways fore-aft!)
    const cx = 34 + swing, cy = 32;
    ell(cx, cy, 17, 14.5, (nx, ny, nd, px, py) => {
      // Gold trim band & lower border
      if (Math.abs(ny - 0.1) < 0.14 || nd > 0.8) return ny < 0 ? Y : (ny > 0.4 ? g : G);
      if (ny < -0.55) return b;
      if (ny > 0.45) return n;
      // Vertical door outline gold accent
      if (Math.abs(nx) < 0.12 && ny > -0.2) return G;
      return B;
    });
    // Cozy glowing arched cab pane
    ell(cx, cy - 3.5, 6.2, 5.4, (nx, ny) => {
      if (ny < -0.2 && nx < 0.2) return W;
      return c;
    });
    // Gold crown finial on roof
    poly([[cx - 4, cy - 14], [cx - 6, cy - 19], [cx - 1, cy - 16], [cx, cy - 20], [cx + 1, cy - 16], [cx + 6, cy - 19], [cx + 4, cy - 14]], (vx, vy) => vy < 0.35 ? Y : G);
    // Tiny hanging brass lantern at right front edge
    ell(cx + 14, cy - 2, 2.2, 2.8, Y);
    commit();

    // Near-side front & rear big wooden spoked wheels
    drawWheel(18, 49, 11.2, false);
    drawWheel(50, 51, 9.2, false);

    return flush();
  };
})();
return royalcarriage_16bit;
},
function(){
const flyingcarpet_16bit = (() => {
  // 空飛ぶじゅうたん　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [32, 14, 24],     // 1 K dark outline
    [98, 20, 42],     // 2 m dark maroon shadow
    [154, 30, 54],    // 3 M rich crimson-maroon
    [206, 52, 72],    // 4 R bright maroon crest
    [186, 126, 22],   // 5 g deep gold
    [244, 198, 52],   // 6 G bright gold pattern
    [255, 240, 142],  // 7 Y gold tassel glint
    [38, 72, 134],    // 8 b small inner accent blue
    [238, 220, 184]   // 9 W cream edge stitch
  ];
  const K=1,m=2,M=3,R=4,g=5,G=6,Y=7,b=8,W=9;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const mnX = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const mxX = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const mnY = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const mxY = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = mnY; j <= mxY; j++) {
      for (let i = mnX; i <= mxX; i++) {
        const pu = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * pu), dy = j - (y1 + by * pu);
        if (Math.hypot(dx, dy) <= rad) {
          const col = typeof fn === "function" ? fn(pu, dx, dy) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    T.set(L);
    for (let j = 1; j < S - 1; j++) {
      const ro = j * S;
      for (let i = 1; i < S - 1; i++) {
        const idx = ro + i;
        if (L[idx]) continue;
        if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
      }
    }
    for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o = i * 4;
      if (!col) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const rgb = PAL[col]; data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    // Smooth wave traveling from front (right, u=1) to back (left, u=0)
    const waveY = (u) => Math.sin(u * Math.PI * 2.2 + ph * 2) * 4.2;
    const slope = (u) => Math.cos(u * Math.PI * 2.2 + ph * 2);

    // Map carpet surface coordinates (safely inside margins)
    const mapPt = (u, v) => {
      const baseX = 16 + u * 35 + (v - 0.5) * 12;
      const baseY = 33 + (v - 0.5) * 17 - (u - 0.5) * 5;
      return [baseX, baseY + waveY(u)];
    };

    // Draw corner tassels with phase delay
    const drawTassel = (u, v, delay) => {
      const [x0, y0] = mapPt(u, v);
      const sway = Math.sin(ph * 2 - delay) * 2.6;
      const tx = x0 + (u > 0.5 ? 2 : -2) + sway;
      const ty = y0 + 6;
      cap(x0, y0, tx, ty, 1.7, (pu, dx) => dx < 0 ? Y : (pu > 0.7 ? G : g));
      commit();
    };
    drawTassel(0.02, 0.04, 1.2);
    drawTassel(0.98, 0.04, 0.4);

    // Draw main woven carpet surface with crisp gold geometric pattern & thickness
    const STEPS_U = 56, STEPS_V = 28;
    for (let iu = 0; iu <= STEPS_U; iu++) {
      const u = iu / STEPS_U;
      const lit = slope(u) > 0.1;
      for (let iv = 0; iv <= STEPS_V; iv++) {
        const v = iv / STEPS_V;
        const [px, py] = mapPt(u, v);
        // Geometric border + central diamond medallion
        const edge = u < 0.08 || u > 0.92 || v < 0.11 || v > 0.89;
        const innerBorder = !edge && (u < 0.13 || u > 0.87 || v < 0.19 || v > 0.81);
        const du = Math.abs(u - 0.5) * 2, dv = Math.abs(v - 0.5) * 2;
        const diamond = du + dv;
        let col = lit ? R : M;
        if (edge) {
          col = (Math.floor(u * 18) + Math.floor(v * 10)) % 2 === 0 ? G : g;
        } else if (innerBorder) {
          col = W;
        } else if (diamond < 0.25) {
          col = Y;
        } else if (diamond < 0.42) {
          col = b;
        } else if (diamond < 0.54) {
          col = G;
        } else if (diamond < 0.62) {
          col = m;
        }
        pset(px, py, col);
        if (iv === STEPS_V) {
          pset(px, py + 1, g);
          pset(px, py + 2, m);
        }
      }
    }
    commit();

    // Near corner tassels (lagging behind front wave)
    drawTassel(0.02, 0.96, 1.4);
    drawTassel(0.98, 0.96, 0.6);

    return flush();
  };
})();
return flyingcarpet_16bit;
},
function(){
const magicbroom_16bit = (() => {
  // 魔法のほうき　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [32, 18, 22],     // 1 K dark outline
    [68, 36, 22],     // 2 h dark wood handle
    [118, 66, 36],    // 3 H rich brown handle
    [168, 108, 62],   // 4 J wood highlight
    [154, 108, 34],   // 5 b dark straw bristle
    [212, 162, 62],   // 6 B golden straw mid
    [248, 212, 106],  // 7 G straw highlight
    [146, 24, 40],    // 8 r dark red ribbon
    [224, 48, 56],    // 9 R bright red ribbon
    [255, 134, 118],  // 10 P ribbon highlight
    [255, 232, 92],   // 11 Y golden sparkle star
    [255, 255, 218]   // 12 W sparkle core white
  ];
  const K=1,h=2,H=3,J=4,b=5,B=6,G=7,r=8,R=9,P=10,Y=11,W=12;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const mnX = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const mxX = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const mnY = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const mxY = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = mnY; j <= mxY; j++) {
      for (let i = mnX; i <= mxX; i++) {
        const pu = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * pu), dy = j - (y1 + by * pu);
        if (Math.hypot(dx, dy) <= rad) {
          const col = typeof fn === "function" ? fn(pu, dx, dy) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0];
      if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1];
      if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h0 = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const col = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h0, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    if (outC) {
      T.set(L);
      for (let j = 1; j < S - 1; j++) {
        const ro = j * S;
        for (let i = 1; i < S - 1; i++) {
          const idx = ro + i;
          if (L[idx]) continue;
          if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
        }
      }
      for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    } else {
      for (let i = 0; i < S * S; i++) if (L[i]) grid[i] = L[i];
    }
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o = i * 4;
      if (!col) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const rgb = PAL[col]; data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    const bob = Math.round(Math.sin(ph) * 3.0);
    const cy = 37 + bob;

    // Two tiny golden star sparkles spilling from left bristles and fading
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 48;
      if (u > 0.85) continue;
      const sx = 12 - Math.round(u * 5);
      const sy = cy + 6 + k * 5 + Math.round(u * 10);
      const rad = u < 0.35 ? 2 : (u < 0.65 ? 1 : 0);
      if (sx >= 3 && sy <= 64) {
        pset(sx, sy, W);
        if (rad >= 1) {
          pset(sx - 1, sy, Y); pset(sx + 1, sy, Y);
          pset(sx, sy - 1, Y); pset(sx, sy + 1, Y);
        }
        if (rad >= 2) {
          pset(sx - 2, sy, Y); pset(sx + 2, sy, Y);
          pset(sx, sy - 2, Y); pset(sx, sy + 2, Y);
        }
      }
    }
    commit(0);

    // Thick bound golden-tan bristle bundle on left end pointing right-up
    const sweep = Math.round(Math.sin(ph * 2) * 1.2);
    poly([
      [27, cy + 1], [14, cy - 3], [8, cy + 3 + sweep],
      [7, cy + 11 + sweep], [14, cy + 14], [27, cy + 7]
    ], (vx, vy, px, py) => {
      const rib = (py + Math.floor(px * 0.28)) % 3 === 0;
      if (vy < 0.28) return rib ? B : G;
      if (vy > 0.72) return b;
      return rib ? b : B;
    });
    commit();

    // Long dark-brown wooden handle rising diagonally to the right
    cap(26, cy + 4, 63, cy - 11, 2.2, (u, dx, dy) => dy < -0.6 ? J : (dy > 0.8 ? h : H));
    cap(62, cy - 11, 64, cy - 12, 2.8, (u, dx, dy) => dy < 0 ? J : h);
    commit();

    // Red ribbon bow & fluttering tails tied around bristle neck
    const tail = Math.round(Math.sin(ph * 2 - 0.6) * 1.5);
    poly([[25, cy - 1], [29, cy - 1], [29, cy + 9], [25, cy + 9]], (vx, vy) => vy < 0.35 ? P : (vy > 0.7 ? r : R));
    poly([[27, cy - 1], [21, cy - 6], [24, cy - 7]], R);
    poly([[27, cy - 1], [32, cy - 5], [30, cy - 7]], P);
    cap(26, cy + 7, 19, cy + 14 + tail, 1.4, r);
    cap(28, cy + 7, 23, cy + 15 - tail, 1.4, R);
    commit();

    return flush();
  };
})();
return magicbroom_16bit;
},
function(){
const escapepod_16bit = (() => {
  // 脱出ポッド　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [26, 20, 34],     // 1 K dark outline
    [52, 62, 88],     // 2 D nozzle metal dark
    [118, 134, 168],  // 3 M cool grey-blue shadow
    [186, 202, 228],  // 4 S pale hull shade
    [234, 240, 250],  // 5 A white capsule panel
    [255, 255, 255],  // 6 W pure white highlight
    [164, 58, 22],    // 7 h deep orange shade
    [236, 108, 32],   // 8 O vivid orange stripe
    [255, 168, 56],   // 9 o flame bright orange
    [255, 234, 118],  // 10 Y flame yellow core
    [24, 96, 174],    // 11 b porthole dark blue
    [88, 202, 252]    // 12 c porthole cyan glass
  ];
  const K=1,D=2,M=3,S1=4,A=5,W=6,h=7,O=8,o=9,Y=10,b=11,c=12;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const col = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0];
      if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1];
      if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h0 = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const col = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h0, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    T.set(L);
    for (let j = 1; j < S - 1; j++) {
      const ro = j * S;
      for (let i = 1; i < S - 1; i++) {
        const idx = ro + i;
        if (L[idx]) continue;
        if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
      }
    }
    for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o0 = i * 4;
      if (!col) { data[o0] = data[o0 + 1] = data[o0 + 2] = data[o0 + 3] = 0; }
      else { const rgb = PAL[col]; data[o0] = rgb[0]; data[o0 + 1] = rgb[1]; data[o0 + 2] = rgb[2]; data[o0 + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    const bob = Math.round(Math.sin(ph) * 2.5);
    const cy = 35 + bob;
    const breath = 0.5 + 0.5 * Math.sin(ph * 4);
    const fLen = 7 + Math.round(breath * 6);

    // Short breathing orange thruster flame behind left nozzles
    const drawFlame = (ny, rad, len) => {
      poly([[19, ny - rad], [19 - len, ny], [19, ny + rad]], (vx, vy, px, py) => {
        const d = Math.abs(py - ny) / Math.max(1, rad);
        if (vx > 0.72 && d < 0.45) return W;
        if (vx > 0.45 && d < 0.7) return Y;
        return (px + py + t) % 2 === 0 ? o : O;
      });
      commit(h);
    };
    drawFlame(cy - 5, 3, fLen - 2);
    drawFlame(cy + 5, 3, fLen - 1);

    // Rear retro-thruster metal bells
    poly([[18, cy - 9], [25, cy - 9], [25, cy - 1], [18, cy - 2]], (vx, vy) => vy < 0.35 ? M : D);
    poly([[18, cy + 1], [25, cy + 1], [25, cy + 9], [18, cy + 9]], (vx, vy) => vy < 0.35 ? M : D);
    commit();

    // Small rear heat shield cap
    ell(26, cy, 8, 16, (nx, ny) => ny < -0.2 ? O : (ny > 0.4 ? h : O));
    commit();

    // Main rounded white-and-orange capsule body pointing right
    ell(41, cy, 20, 16, (nx, ny, nd, px) => {
      // Bold orange rescue band around capsule mid-front
      if (px >= 31 && px <= 37) return ny < -0.2 ? o : (ny > 0.45 ? h : O);
      // Orange nose bumper tip
      if (nx > 0.72) return ny < 0 ? o : (ny > 0.4 ? h : O);
      const lit = Math.hypot(nx + 0.15, ny + 0.4);
      if (lit < 0.45) return W;
      if (lit < 0.85) return A;
      if (ny > 0.42) return M;
      return S1;
    });
    // Small seam line & tiny panel rivet
    for (let j = cy - 11; j <= cy + 11; j++) {
      if (L[j * S + 44]) L[j * S + 44] = S1;
    }
    // Small round porthole dome pane
    ell(46, cy - 2, 6, 6, (nx, ny, nd) => {
      if (nd > 0.68) return M;
      const d = Math.hypot(nx + 0.25, ny + 0.25);
      if (d < 0.35) return W;
      if (d < 0.7) return c;
      return b;
    });
    commit();

    // Small dorsal & ventral stabilizer nubs
    poly([[26, cy - 14], [35, cy - 14], [30, cy - 19]], (vx, vy) => vy < 0.5 ? o : O);
    poly([[26, cy + 14], [35, cy + 14], [30, cy + 19]], (vx, vy) => vy > 0.5 ? h : O);
    commit();

    return flush();
  };
})();
return escapepod_16bit;
},
function(){
const hovercar_16bit = (() => {
  // 空飛ぶ車　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [22, 22, 42],     // 1 K dark outline
    [52, 66, 98],     // 2 D dark undercarriage
    [116, 134, 168],  // 3 M cool silver shadow
    [182, 198, 224],  // 4 S silver body
    [232, 240, 250],  // 5 A bright silver
    [255, 255, 255],  // 6 W pure white glint
    [20, 96, 178],    // 7 b deep cyan-blue
    [40, 168, 244],   // 8 B vivid cyan trim / ring
    [142, 236, 255],  // 9 c bright cyan glow
    [255, 234, 128]   // 10 Y headlight warm yellow
  ];
  const K=1,D=2,M=3,S1=4,A=5,W=6,b=7,B=8,c=9,Y=10;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const col = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function poly(pts, fn) {
    let mnX = S, mxX = 0, mnY = S, mxY = 0;
    for (const p of pts) {
      if (p[0] < mnX) mnX = p[0];
      if (p[0] > mxX) mxX = p[0];
      if (p[1] < mnY) mnY = p[1];
      if (p[1] > mxY) mxY = p[1];
    }
    const x0 = Math.max(0, Math.floor(mnX)), x1 = Math.min(S - 1, Math.ceil(mxX));
    const y0 = Math.max(0, Math.floor(mnY)), y1 = Math.min(S - 1, Math.ceil(mxY));
    const w = Math.max(1, mxX - mnX), h = Math.max(1, mxY - mnY);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        let inside = false;
        for (let a = 0, k = pts.length - 1; a < pts.length; k = a++) {
          const xa = pts[a][0], ya = pts[a][1], xb = pts[k][0], yb = pts[k][1];
          if ((ya > j) !== (yb > j) && i < (xb - xa) * (j - ya) / (yb - ya) + xa) inside = !inside;
        }
        if (inside) {
          const col = typeof fn === "function" ? fn((i - mnX) / w, (j - mnY) / h, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    if (outC) {
      T.set(L);
      for (let j = 1; j < S - 1; j++) {
        const ro = j * S;
        for (let i = 1; i < S - 1; i++) {
          const idx = ro + i;
          if (L[idx]) continue;
          if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
        }
      }
      for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    } else {
      for (let i = 0; i < S * S; i++) if (L[i]) grid[i] = L[i];
    }
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o = i * 4;
      if (!col) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const rgb = PAL[col]; data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    const bob = Math.round(Math.sin(ph) * 2.5);
    const cy = 35 + bob;
    const seq = Math.floor(t / 12); // 0..3 sequential ring blink

    // Helper for hover ring pods (4 total!)
    const drawRing = (rx, ry, idx, scale = 1) => {
      const hot = seq === idx;
      ell(rx, ry, 7.5 * scale, 3.3 * scale, (nx, ny) => ny < 0 ? M : D);
      commit();
      ell(rx, ry + 1.5, 6 * scale, 2.5 * scale, (nx, ny, nd) => {
        if (nd < 0.4) return hot ? W : c;
        return hot ? c : B;
      });
      commit(b);
      if (hot) {
        ell(rx, ry + 5, 6.2 * scale, 1.8 * scale, (nx, ny, nd, px, py) => (px + py) % 2 === 0 ? c : 0);
        commit(0);
      }
    };

    // Far pair of blue hover rings (giving 4 rings clearly visible!)
    drawRing(24, cy + 10, 0, 0.85);
    drawRing(51, cy + 10, 2, 0.85);

    // Warm glowing headlight tuft on front right
    const hlOn = 0.5 + 0.5 * Math.sin(ph * 4);
    poly([[57, cy + 2], [65, cy - 1], [65, cy + 6], [57, cy + 5]], (vx, vy, px, py) => (px + py) % 2 === 0 ? (hlOn > 0.4 ? Y : W) : 0);
    commit(0);

    // Rounded silver & cyan retro-future car body facing right
    poly([
      [9, cy + 0], [18, cy - 5], [47, cy - 5], [58, cy + 1],
      [60, cy + 6], [52, cy + 10], [14, cy + 10], [8, cy + 6]
    ], (vx, vy, px, py) => {
      if (vy < 0.22) return W;
      if (py >= cy + 4 && py <= cy + 6 && px >= 12 && px <= 54) return py === cy + 4 ? c : B;
      if (vy > 0.78) return M;
      return A;
    });
    ell(56, cy + 3, 2.6, 2.2, hlOn > 0.4 ? W : Y);
    commit();

    // Rounded glossy dome canopy glass
    poly([
      [18, cy - 4], [25, cy - 13], [41, cy - 13], [49, cy - 4]
    ], (vx, vy) => {
      if (vy < 0.3 && vx > 0.15 && vx < 0.65) return W;
      if (vy < 0.58) return c;
      if (vy > 0.82) return b;
      return B;
    });
    commit();

    // Near pair of blue hover rings
    drawRing(19, cy + 12, 1, 1.0);
    drawRing(46, cy + 12, 3, 1.0);

    return flush();
  };
})();
return hovercar_16bit;
},
function(){
const walkermech_16bit = (() => {
  // 多脚歩行メカ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [24, 20, 30],     // 1 K dark outline
    [48, 54, 72],     // 2 D dark leg metal
    [94, 104, 128],   // 3 M mid leg metal
    [154, 168, 194],  // 4 S silver joint highlight
    [194, 128, 16],   // 5 y deep yellow shade
    [242, 190, 38],   // 6 Y vivid yellow cockpit
    [255, 234, 108],  // 7 g yellow highlight
    [255, 252, 224],  // 8 W specular white
    [24, 96, 168],    // 9 b dome dark blue
    [76, 196, 250]    // 10 c dome cyan glass
  ];
  const K=1,D=2,M=3,S1=4,y=5,Y=6,g=7,W=8,b=9,c=10;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1)), x1 = Math.min(S - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1)), y1 = Math.min(S - 1, Math.ceil(cy + ry + 1));
    for (let j = y0; j <= y1; j++) {
      const ny = (j - cy) / ry;
      for (let i = x0; i <= x1; i++) {
        const nx = (i - cx) / rx, nd = nx * nx + ny * ny;
        if (nd <= 1) {
          const col = typeof fn === "function" ? fn(nx, ny, nd, i, j) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function cap(x1, y1, x2, y2, rad, fn) {
    const bx = x2 - x1, by = y2 - y1, l2 = bx * bx + by * by;
    const mnX = Math.max(0, Math.floor(Math.min(x1, x2) - rad - 1));
    const mxX = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + rad + 1));
    const mnY = Math.max(0, Math.floor(Math.min(y1, y2) - rad - 1));
    const mxY = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + rad + 1));
    for (let j = mnY; j <= mxY; j++) {
      for (let i = mnX; i <= mxX; i++) {
        const pu = l2 > 0 ? Math.max(0, Math.min(1, ((i - x1) * bx + (j - y1) * by) / l2)) : 0;
        const dx = i - (x1 + bx * pu), dy = j - (y1 + by * pu);
        if (Math.hypot(dx, dy) <= rad) {
          const col = typeof fn === "function" ? fn(pu, dx, dy) : fn;
          if (col) L[j * S + i] = col;
        }
      }
    }
  }
  function commit(outC = K) {
    T.set(L);
    for (let j = 1; j < S - 1; j++) {
      const ro = j * S;
      for (let i = 1; i < S - 1; i++) {
        const idx = ro + i;
        if (L[idx]) continue;
        if (L[idx - 1] || L[idx + 1] || L[idx - S] || L[idx + S]) T[idx] = outC;
      }
    }
    for (let i = 0; i < S * S; i++) if (T[i]) grid[i] = T[i];
    L.fill(0);
  }
  function flush() {
    for (let i = 0; i < S * S; i++) {
      const col = grid[i], o = i * 4;
      if (!col) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const rgb = PAL[col]; data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = t * Math.PI * 2 / N;
    grid.fill(0);
    L.fill(0);

    const bob = Math.round(Math.sin(ph * 2) * 1.8);
    const cx = 36, cy = 28 + bob;

    const drawLeg = (hx, hy, kx, ky, fx, fy, isFar) => {
      const cA = isFar ? D : M;
      const cHi = isFar ? M : S1;
      cap(hx, hy, kx, ky, 2.3, (u, dx, dy) => dy < 0 ? cHi : D);
      cap(kx, ky, fx, fy, 2.1, (u, dx) => dx < 0 ? cHi : cA);
      ell(kx, ky, 3.0, 3.0, isFar ? y : Y);
      ell(fx, fy, 3.4, 2.0, D);
      commit();
    };

    const s1 = Math.sin(ph), l1 = Math.max(0, Math.cos(ph)) * 4;
    const s2 = Math.sin(ph + Math.PI), l2 = Math.max(0, Math.cos(ph + Math.PI)) * 4;

    // 2 far-side legs (clearly peeking inward behind cockpit)
    drawLeg(cx - 7, cy + 7, cx - 15 + s2 * 2, cy + 12, cx - 14 + s2 * 4, 52 - l2, true);
    drawLeg(cx + 7, cy + 7, cx + 15 + s1 * 2, cy + 12, cx + 14 + s1 * 4, 52 - l1, true);

    // Lower mechanical turret hub ring
    ell(cx, cy + 9, 13, 5, (nx, ny) => ny < 0 ? M : D);
    commit();

    // Rounded yellow cockpit pod facing right with antenna
    cap(cx - 6, cy - 11, cx - 9, cy - 20, 1.0, M);
    pset(cx - 9, cy - 21, t % 12 < 6 ? g : Y);
    commit();
    ell(cx, cy, 15, 13, (nx, ny, nd, px, py) => {
      // Warning stripe near lower belly
      if (ny > 0.5 && ny < 0.72) return (px + py) % 6 < 3 ? D : Y;
      const lit = Math.hypot(nx + 0.3, ny + 0.35);
      if (lit < 0.38) return W;
      if (lit < 0.74) return g;
      if (ny > 0.35) return y;
      return Y;
    });
    // Right-facing round blue glass cockpit visor
    ell(cx + 8, cy - 1, 6.2, 6.0, (nx, ny, nd) => {
      if (nd > 0.7) return D;
      const d = Math.hypot(nx + 0.25, ny + 0.25);
      if (d < 0.35) return W;
      if (d < 0.72) return c;
      return b;
    });
    commit();

    // 2 near-side articulated legs (bold front/rear stepping)
    drawLeg(cx - 7, cy + 8, cx - 19 + s1 * 3, cy + 7, cx - 20 + s1 * 4, 57 - l1, false);
    drawLeg(cx + 7, cy + 8, cx + 19 + s2 * 3, cy + 7, cx + 20 + s2 * 4, 57 - l2, false);

    return flush();
  };
})();
return walkermech_16bit;
}
]);
