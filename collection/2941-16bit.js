window.pixelBatch("2941-16bit",[
function(){
const microscopeslide_16bit = (() => {
  // プレパラート　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [22, 26, 48],     // 1 K dark outline
    [136, 166, 206],  // 2 S glass bevel shadow
    [194, 220, 244],  // 3 A slide glass tint
    [232, 244, 255],  // 4 a pale glass sheen
    [255, 255, 255],  // 5 W sweeping reflection white
    [106, 146, 198],  // 6 c coverslip rim
    [24, 62, 148],    // 7 n deep nucleus blue
    [42, 114, 218],   // 8 B blue specimen stain
    [98, 178, 248],   // 9 b light specimen highlight
    [176, 226, 255]   // 10 e specimen soft halo
  ];
  const K=1,S1=2,A=3,a=4,W=5,c=6,n=7,B=8,b=9,e=10;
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
        for (let k0 = 0, k = pts.length - 1; k0 < pts.length; k = k0++) {
          const xa = pts[k0][0], ya = pts[k0][1], xb = pts[k][0], yb = pts[k][1];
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

    const sheenPos = -14 + (t / N) * 102;
    const wobbleX = Math.round(Math.sin(ph) * 1.4);
    const wobbleY = Math.round(Math.cos(ph * 2) * 0.9);

    // 3D beveled lower glass thickness rim
    poly([[8, 43], [64, 43], [64, 48], [8, 48]], (vx, vy) => vy > 0.45 ? S1 : c);
    // Frosted label tab area on left edge (no text!)
    poly([[8, 25], [64, 25], [64, 44], [8, 44]], (vx, vy, px, py) => {
      if (px < 17) return vy < 0.2 ? W : a;
      if (vy < 0.1 || vy > 0.9) return S1;
      return A;
    });
    commit();

    // Subtle frosted divider line on left edge
    for (let j = 26; j < 44; j++) grid[j * S + 17] = S1;

    // Blue stained biological cell specimen resting gently under coverslip!
    const sx = 38 + wobbleX, sy = 34 + wobbleY;
    ell(sx, sy, 8.2, 6.2, (nx, ny, nd) => {
      if (nd > 0.72) return e;
      if (nd > 0.45) return b;
      return B;
    });
    ell(sx - 2, sy - 1, 2.8, 2.3, n);
    ell(sx + 3, sy + 1, 1.5, 1.3, n);
    commit(n);

    // Square translucent glass coverslip frame centered over blue specimen
    const cx0 = 26, cy0 = 25, cw = 24, ch = 19;
    for (let j = cy0; j <= cy0 + ch; j++) {
      for (let i = cx0; i <= cx0 + cw; i++) {
        const edge = i === cx0 || i === cx0 + cw || j === cy0 || j === cy0 + ch;
        if (edge) grid[j * S + i] = (i === cx0 || j === cy0) ? W : c;
      }
    }

    // Sweeping angled white glass reflection glint across slide & coverslip
    for (let j = 26; j <= 43; j++) {
      for (let i = 9; i <= 63; i++) {
        const diag = (i - sheenPos) + (j - 34) * 0.85;
        if (Math.abs(diag) < 2.2) {
          if (grid[j * S + i] === A || grid[j * S + i] === a || grid[j * S + i] === e) {
            grid[j * S + i] = W;
          }
        } else if (Math.abs(diag - 4.5) < 1.0 && grid[j * S + i] === A) {
          grid[j * S + i] = W;
        }
      }
    }

    return flush();
  };
})();
return microscopeslide_16bit;
},
function(){
const barmagnet_16bit = (() => {
  // 棒磁石　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [22, 18, 36],     // 1 K dark outline
    [136, 22, 34],    // 2 r dark red shade
    [214, 42, 48],    // 3 R vivid red left half
    [252, 114, 108],  // 4 P red top highlight
    [18, 62, 152],    // 5 b dark blue shade
    [36, 114, 224],   // 6 B vivid blue right half
    [104, 186, 252],  // 7 s blue top highlight
    [34, 154, 228],   // 8 c field line cyan
    [146, 232, 255],  // 9 e field line bright dot
    [255, 255, 255]   // 10 W pulse core white
  ];
  const K=1,r=2,R=3,P=4,b=5,B=6,s=7,c=8,e=9,W=10;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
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
      const col = grid[i], o0 = i * 4;
      if (!col) { data[o0] = data[o0 + 1] = data[o0 + 2] = data[o0 + 3] = 0; }
      else { const rgb = PAL[col]; data[o0] = rgb[0]; data[o0 + 1] = rgb[1]; data[o0 + 2] = rgb[2]; data[o0 + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    L.fill(0);

    const cx = 36, cy = 36;
    const flow = (t / N) * 1.0;

    // Animated dotted cyan magnetic field arcs flowing RED (left) -> BLUE (right)!
    const drawArc = (ry, dir, dots) => {
      for (let k = 0; k < dots; k++) {
        const u = ((k / dots) + flow) % 1;
        // angle sweeps left pole (PI) -> top/bottom -> right pole (0)
        const ang = Math.PI * (1 - u);
        const px = cx + Math.cos(ang) * 28;
        const py = cy + dir * (6 + Math.sin(ang) * ry);
        const isBright = k % 2 === 0;
        const nearMid = Math.abs(u - 0.5) < 0.16;
        pset(px, py, nearMid ? W : (isBright ? e : c));
        pset(px + (u < 0.5 ? -1 : 1), py, c);
      }
      commit(0);
    };
    drawArc(22, -1, 14);
    drawArc(12, -1, 10);
    drawArc(22, 1, 14);
    drawArc(12, 1, 10);

    // Classic chunky 3D rectangular bar magnet (LEFT red, RIGHT blue, NO text!)
    // Top lit face
    poly([[14, cy - 11], [54, cy - 11], [60, cy - 5], [20, cy - 5]], (vx, vy, px) => px < cx + 1 ? P : s);
    // Front main face
    poly([[20, cy - 5], [60, cy - 5], [60, cy + 7], [20, cy + 7]], (vx, vy, px) => {
      const left = px < cx + 4;
      if (vy > 0.72) return left ? r : b;
      return left ? R : B;
    });
    // Left beveled end face (red)
    poly([[14, cy - 11], [20, cy - 5], [20, cy + 7], [14, cy + 1]], () => r);
    // Subtle center seam separating red & blue halves
    for (let j = cy - 10; j <= cy + 6; j++) {
      const x = j < cy - 5 ? cx + 1 + (j - (cy - 10)) : cx + 4;
      if (L[j * S + x]) L[j * S + x] = K;
    }
    commit();

    return flush();
  };
})();
return barmagnet_16bit;
},
function(){
const newtoncradle_16bit = (() => {
  // ニュートンのゆりかご　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [22, 22, 38],     // 1 K dark outline
    [42, 46, 66],     // 2 D dark base/cord
    [98, 112, 142],   // 3 M steel ball shadow
    [164, 182, 212],  // 4 S silver ball/frame mid
    [216, 228, 246],  // 5 A bright silver
    [255, 255, 255],  // 6 W pure white specular
    [122, 206, 255]   // 7 c tiny impact glint
  ];
  const K=1,D=2,M=3,S1=4,A=5,W=6,c=7;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function line(x1, y1, x2, y2, col) {
    let ix1 = Math.round(x1), iy1 = Math.round(y1);
    const ix2 = Math.round(x2), iy2 = Math.round(y2);
    const dx = Math.abs(ix2 - ix1), dy = Math.abs(iy2 - iy1);
    const sx = ix1 < ix2 ? 1 : -1, sy = iy1 < iy2 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      pset(ix1, iy1, col);
      if (ix1 === ix2 && iy1 === iy2) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; ix1 += sx; }
      if (e2 < dx) { err += dx; iy1 += sy; }
    }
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
  function rbox(x, y0, w, h0, rad, fn) {
    const x0 = Math.round(x), yy = Math.round(y0), x1 = x0 + Math.round(w) - 1, y1 = yy + Math.round(h0) - 1;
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

    // Classic Newton's cradle physics: left & right balls swing out alternately!
    const s = Math.sin(ph);
    const leftAng = s < 0 ? s * 0.44 : 0;   // swings left (negative x)
    const rightAng = s > 0 ? s * 0.44 : 0;  // swings right (positive x)
    const barY = 19, len = 25, ballR = 3.7;

    // Back silver frame rail & thin dark base tray (no desk!)
    rbox(14, 54, 44, 5, 1, (vx, vy) => vy < 0.35 ? M : D);
    cap(18, 21, 16, 54, 1.5, (u, dx) => dx < 0 ? W : S1);
    cap(54, 21, 56, 54, 1.5, (u, dx) => dx < 0 ? A : M);
    cap(18, 21, 54, 21, 1.8, (u, dx, dy) => dy < 0 ? W : M);
    commit();

    // 5 thin hanging strings & gleaming silver steel spheres
    const restX = [22, 29, 36, 43, 50];
    const angles = [leftAng, 0, 0, 0, rightAng];

    for (let k = 0; k < 5; k++) {
      const anchorX = restX[k];
      const ang = angles[k];
      const bx = anchorX + Math.sin(ang) * len;
      const by = barY + Math.cos(ang) * len;
      line(anchorX - 2, barY, bx, by, D);
      line(anchorX + 2, barY, bx, by, M);
    }
    commit(0);

    for (let k = 0; k < 5; k++) {
      const anchorX = restX[k];
      const ang = angles[k];
      const bx = anchorX + Math.sin(ang) * len;
      const by = barY + Math.cos(ang) * len;
      ell(bx, by, ballR, ballR, (nx, ny) => {
        const lit = Math.hypot(nx + 0.32, ny + 0.36);
        if (lit < 0.32) return W;
        if (lit < 0.65) return A;
        if (ny > 0.35 || nx > 0.4) return M;
        return S1;
      });
    }
    commit();

    // Subtle crisp spark glint on impact!
    if (Math.abs(s) < 0.14) {
      const impactX = s <= 0 ? 25 : 47;
      pset(impactX, barY + len, c);
      pset(impactX, barY + len - 2, W);
      pset(impactX, barY + len + 2, W);
      commit(0);
    }

    // Front silver frame bar top highlight
    cap(18, 19, 54, 19, 1.4, (u, dx, dy) => dy < 0 ? W : S1);
    commit();

    return flush();
  };
})();
return newtoncradle_16bit;
},
function(){
const electroscope_16bit = (() => {
  // 箔検電器　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [22, 22, 42],     // 1 K dark outline
    [48, 52, 70],     // 2 D rubber stopper / base
    [122, 138, 168],  // 3 M metal rod / disc shadow
    [194, 210, 234],  // 4 S silver plate / glass rim
    [232, 244, 255],  // 5 A glass tint
    [255, 255, 255],  // 6 W white highlight
    [186, 134, 22],   // 7 g dark gold foil
    [248, 204, 52],   // 8 G gleaming gold leaf
    [255, 244, 152],  // 9 Y bright gold leaf glint
    [42, 168, 246],   // 10 c electric blue spark
    [176, 242, 255]   // 11 e spark ice core
  ];
  const K=1,D=2,M=3,S1=4,A=5,W=6,g=7,G=8,Y=9,c=10,e=11;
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
  function rbox(x, y0, w, h0, rad, fn) {
    const x0 = Math.round(x), yy = Math.round(y0), x1 = x0 + Math.round(w) - 1, y1 = yy + Math.round(h0) - 1;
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

    const cx = 35, cy = 43;
    // Charge peaks smoothly so gold leaves swing open into inverted V, then settle closed
    const charge = Math.max(0, Math.sin(ph));
    const spread = 0.08 + charge * 0.56;

    // Small dark base ring under round flask
    rbox(cx - 10, 58, 21, 5, 2, (vx, vy) => vy < 0.35 ? M : D);
    commit();

    // Clear round glass jar body
    ell(cx, cy, 17, 16, (nx, ny, nd) => {
      if (nd > 0.85) return (nx + ny < 0) ? W : S1;
      return A;
    });
    // Bottle neck glass & dark rubber insulating stopper
    rbox(cx - 6, 21, 13, 10, 1, (vx) => vx < 0.25 ? W : (vx > 0.75 ? S1 : A));
    rbox(cx - 5, 20, 11, 7, 1, (vx, vy) => vy < 0.3 ? M : D);
    commit();

    // Vertical conductor metal rod descending inside glass jar
    rbox(cx - 1, 14, 3, 27, 0, (vx) => vx < 0.5 ? W : M);
    commit(0);

    // Two gleaming golden leaves opening smoothly into inverted-V!
    const drawLeaf = (sign) => {
      const len = 12;
      const dx = Math.sin(spread) * len * sign;
      const dy = Math.cos(spread) * len;
      poly([
        [cx + sign * 1, 40],
        [cx + sign * 2, 41],
        [cx + dx + sign * 2, 40 + dy],
        [cx + dx - sign * 1, 40 + dy + 1]
      ], (vx, vy) => vy < 0.35 ? Y : (vx > 0.7 ? g : G));
      commit(g);
    };
    drawLeaf(-1);
    drawLeaf(1);

    // Subtle crisp glass reflection arc on left shoulder
    for (let k = 0; k <= 8; k++) {
      const a = 3.5 + k * 0.1;
      pset(cx + Math.cos(a) * 13, cy + Math.sin(a) * 12, W);
    }
    commit(0);

    // Flat top silver collector metal disc
    ell(cx, 13, 13, 3.6, (nx, ny) => ny < -0.25 ? W : (ny > 0.4 ? M : S1));
    commit();

    // Tiny glowing cyan-blue electric spark appearing when charged!
    if (charge > 0.2) {
      const r = charge > 0.7 ? 2 : 1;
      const sx = cx + 6, sy = 8;
      pset(sx, sy, W);
      for (let d = 1; d <= r; d++) {
        pset(sx - d, sy, e); pset(sx + d, sy, e);
        pset(sx, sy - d, e); pset(sx, sy + d, c);
      }
      commit(c);
    }

    return flush();
  };
})();
return electroscope_16bit;
},
function(){
const geigercounter_16bit = (() => {
  // 放射線測定器　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [26, 20, 32],     // 1 K dark outline
    [176, 122, 16],   // 2 y deep yellow body shadow
    [238, 186, 36],   // 3 Y vivid Geiger yellow
    [255, 228, 92],   // 4 g yellow highlight
    [255, 252, 244],  // 5 W white meter face
    [194, 206, 224],  // 6 S meter bezel shade
    [38, 42, 56],     // 7 D black probe/cable/ticks
    [88, 96, 122],    // 8 M probe metal highlight
    [214, 38, 48],    // 9 R red needle & warning lamp
    [255, 118, 108]   // 10 P glowing lamp flash
  ];
  const K=1,y=2,Y=3,g=4,W=5,S1=6,D=7,M=8,R=9,P=10;
  const grid = new Uint8Array(S * S);
  const L = new Uint8Array(S * S);
  const T = new Uint8Array(S * S);

  function pset(x, y0, col) {
    const ix = Math.round(x), iy = Math.round(y0);
    if (ix >= 0 && iy >= 0 && ix < S && iy < S) L[iy * S + ix] = col;
  }
  function line(x1, y1, x2, y2, col) {
    let ix1 = Math.round(x1), iy1 = Math.round(y1);
    const ix2 = Math.round(x2), iy2 = Math.round(y2);
    const dx = Math.abs(ix2 - ix1), dy = Math.abs(iy2 - iy1);
    const sx = ix1 < ix2 ? 1 : -1, sy = iy1 < iy2 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      pset(ix1, iy1, col);
      if (ix1 === ix2 && iy1 === iy2) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; ix1 += sx; }
      if (e2 < dx) { err += dx; iy1 += sy; }
    }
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
  function rbox(x, y0, w, h0, rad, fn) {
    const x0 = Math.round(x), yy = Math.round(y0), x1 = x0 + Math.round(w) - 1, y1 = yy + Math.round(h0) - 1;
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

    // Twitchy analog radiation needle oscillation (deterministic!)
    const twitch = Math.sin(ph * 5) * 0.45 + Math.sin(ph * 11) * 0.25 + 0.1;
    const blink = (t % 6 < 3);

    // Curved black cable connecting yellow meter box to handheld wand detector!
    for (let k = 0; k <= 32; k++) {
      const u = k / 32;
      const cx0 = 42 + u * 16 + Math.sin(u * Math.PI) * 3;
      const cy0 = 46 + Math.sin(u * Math.PI * 1.4) * 11;
      pset(cx0, cy0, D);
      pset(cx0, cy0 + 1, D);
    }
    commit();

    // Black cylindrical wand probe detector standing on right
    cap(57, 13, 57, 47, 3.8, (u, dx) => {
      if (dx < -1) return M;
      if (u > 0.72) return D;
      return D;
    });
    rbox(53, 18, 9, 4, 0, M);
    rbox(53, 25, 9, 4, 0, M);
    commit();

    // Top handle grip arc over yellow box
    cap(16, 17, 36, 17, 2.2, (u, dx, dy) => dy < 0 ? M : D);
    cap(16, 17, 16, 23, 2.0, D);
    cap(36, 17, 36, 23, 2.0, D);
    commit();

    // Main yellow rounded Geiger counter housing body
    rbox(8, 22, 36, 35, 5, (vx, vy) => {
      if (vy < 0.12) return g;
      if (vy > 0.85 || vx > 0.88) return y;
      return Y;
    });
    // Crisp white fan-shaped analog meter screen (NO numbers!)
    rbox(12, 26, 28, 16, 3, (vx, vy) => {
      if (vx < 0.08 || vx > 0.92 || vy < 0.12 || vy > 0.88) return S1;
      return W;
    });
    // Dark tick arc marks along meter top
    for (let k = -3; k <= 3; k++) {
      const a = -Math.PI / 2 + k * 0.25;
      line(26 + Math.cos(a) * 10, 40 + Math.sin(a) * 10, 26 + Math.cos(a) * 12, 40 + Math.sin(a) * 12, k > 1 ? R : D);
    }
    // Red needle flickering across white fan meter!
    const nAng = -Math.PI / 2 + twitch * 0.78;
    line(26, 40, 26 + Math.cos(nAng) * 11, 40 + Math.sin(nAng) * 11, R);
    ell(26, 40, 2.0, 2.0, D);
    // Blinking red warning LED + dial knob + speaker grille slots below meter
    ell(16, 49, 2.8, 2.8, blink ? P : R);
    ell(36, 49, 3.6, 3.6, (nx, ny) => ny < 0 ? M : D);
    for (const sx of [23, 26, 29]) {
      line(sx, 47, sx, 52, y);
    }
    commit();

    return flush();
  };
})();
return geigercounter_16bit;
},
function(){
const centrifuge_16bit = (() => {
  // 遠心分離機　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [22, 26, 46],     // 1 K dark outline
    [154, 174, 206],  // 2 S white body shadow
    [214, 228, 246],  // 3 A off-white body
    [252, 253, 255],  // 4 W pure white highlight / cap
    [24, 96, 168],    // 5 b deep rotor blue
    [48, 164, 232],   // 6 B sky-cyan trim / rotor
    [126, 214, 252],  // 7 c bright lid sheen
    [48, 62, 88],     // 8 D dark interior cavity
    [48, 216, 114],   // 9 G blinking green lamp
    [186, 255, 206]   // 10 g bright lamp flash
  ];
  const K=1,S1=2,A=3,W=4,b=5,B=6,c=7,D=8,G=9,g=10;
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
  function rbox(x, y0, w, h0, rad, fn) {
    const x0 = Math.round(x), yy = Math.round(y0), x1 = x0 + Math.round(w) - 1, y1 = yy + Math.round(h0) - 1;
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
    const spin = ph * 6; // brisk rapid spinning!
    const ledOn = (t % 8 < 4);
    grid.fill(0);
    L.fill(0);

    const cx = 35;

    // Low rounded cylindrical white & cyan benchtop body
    ell(cx, 48, 25, 11.5, (nx, ny) => ny > 0.35 ? S1 : A);
    rbox(10, 32, 50, 17, 6, (vx, vy) => {
      if (vy > 0.62) return B;
      if (vx < 0.28) return W;
      if (vx > 0.72) return S1;
      return A;
    });
    // Bottom rim shadow stripe
    ell(cx, 49, 25, 9.5, (nx, ny, nd) => nd > 0.65 && ny > 0.1 ? b : 0);
    // Front indicator control button cluster (no text!)
    rbox(28, 43, 14, 7, 2, D);
    ell(31, 46.5, 1.8, 1.8, ledOn ? g : G);
    ell(36, 46.5, 1.6, 1.6, B);
    ell(40, 46.5, 1.6, 1.6, S1);
    commit();

    // Recessed circular blue rotor chamber visible through top clear lid!
    ell(cx, 31, 24.5, 12.2, (nx, ny) => ny < -0.3 ? W : (ny > 0.4 ? S1 : A));
    ell(cx, 30.5, 19.5, 9.2, (nx, ny) => ny > 0.25 ? D : b);
    commit();

    // Rapidly spinning blue rotor disc & 6 tiny angled micro-tubes
    ell(cx, 30, 16, 7.2, (nx, ny, nd) => {
      if (nd < 0.14) return W;
      const ang = Math.atan2(ny, nx) - spin;
      return Math.cos(ang * 3) > 0.3 ? c : B;
    });
    for (let k = 0; k < 6; k++) {
      const ang = k * Math.PI / 3 + spin;
      const tx = cx + Math.cos(ang) * 11.5;
      const ty = 30 + Math.sin(ang) * 4.8;
      ell(tx, ty, 2.3, 1.6, (nx, ny) => ny < 0 ? W : c);
    }
    commit(b);

    // Translucent clear glossy domed upper lid rim & reflection arcs (opaque crisp 16bit!)
    ell(cx, 28, 22, 11.2, (nx, ny, nd, px, py) => {
      if (nd > 0.88) return (nx + ny < 0) ? W : c;
      if (nd > 0.5 && nx < -0.1 && ny < 0.15 && (px + py) % 2 === 0) return W;
      return 0;
    });
    commit(0);

    return flush();
  };
})();
return centrifuge_16bit;
},
function(){
const benzenemodel_16bit = (() => {
  // 分子構造模型　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [18, 18, 28],     // 1 K dark outline
    [32, 34, 46],     // 2 d deep black carbon
    [62, 68, 86],     // 3 D carbon mid sheen
    [122, 134, 158],  // 4 M carbon/bond silver
    [188, 202, 224],  // 5 S white hydrogen shadow
    [232, 240, 250],  // 6 A white hydrogen mid
    [255, 255, 255]   // 7 W pure white specular
  ];
  const K=1,d=2,D=3,M=4,S1=5,A=6,W=7;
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

    const cx = 36, cy = 36;
    const yaw = Math.sin(ph) * 0.68; // sways smoothly around vertical axis!
    const tilt = 0.24;
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const ct = Math.cos(tilt), st = Math.sin(tilt);

    const project = (x, y, z) => {
      const rx = x * cyaw + z * syaw;
      const rz = -x * syaw + z * cyaw;
      const ry = y * ct - rz * st;
      const pz = y * st + rz * ct;
      const sc = 1 + pz * 0.004;
      return { x: cx + rx * sc, y: cy + ry * sc, z: pz, sc };
    };

    const carbons = [];
    const hydrogens = [];
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 + Math.PI / 6;
      const cx0 = Math.cos(a) * 14.5, cy0 = Math.sin(a) * 14.5;
      const hx0 = Math.cos(a) * 26.5, hy0 = Math.sin(a) * 26.5;
      carbons.push({ ...project(cx0, cy0, 0), kind: "C", r: 5.5 });
      hydrogens.push({ ...project(hx0, hy0, 0), kind: "H", r: 3.7 });
    }

    // Build render queue of bonds + atoms sorted back -> front!
    const items = [];
    for (let k = 0; k < 6; k++) {
      const a = carbons[k], b = carbons[(k + 1) % 6], h = hydrogens[k];
      items.push({ type: "bond", p1: a, p2: b, rad: 1.5, z: (a.z + b.z) * 0.5 - 0.5 });
      items.push({ type: "bond", p1: a, p2: h, rad: 1.2, z: (a.z + h.z) * 0.5 - 0.5 });
      items.push({ type: "atom", p: a, z: a.z });
      items.push({ type: "atom", p: h, z: h.z });
    }
    items.sort((u, v) => u.z - v.z);

    for (const it of items) {
      if (it.type === "bond") {
        cap(it.p1.x, it.p1.y, it.p2.x, it.p2.y, it.rad, (u, dx, dy) => dy < 0 ? S1 : M);
      } else {
        const p = it.p;
        const rad = p.r * p.sc;
        const shift = yaw * 0.35; // specular glint glides across rotating spheres!
        if (p.kind === "C") {
          ell(p.x, p.y, rad, rad, (nx, ny) => {
            const lit = Math.hypot(nx + 0.35 - shift, ny + 0.35);
            if (lit < 0.28) return W;
            if (lit < 0.58) return M;
            if (ny > 0.35 || nx > 0.45) return d;
            return D;
          });
        } else {
          ell(p.x, p.y, rad, rad, (nx, ny) => {
            const lit = Math.hypot(nx + 0.32 - shift, ny + 0.36);
            if (lit < 0.36) return W;
            if (ny > 0.35 || nx > 0.4) return S1;
            return A;
          });
        }
      }
      commit();
    }

    return flush();
  };
})();
return benzenemodel_16bit;
},
function(){
const plantcell_16bit = (() => {
  // 植物細胞　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [18, 32, 24],     // 1 K dark outline
    [32, 86, 46],     // 2 d dark cell wall
    [54, 138, 66],    // 3 G thick green cell wall
    [104, 188, 92],   // 4 g wall highlight / chloroplast
    [176, 228, 152],  // 5 m pale cytoplasm green
    [224, 246, 206],  // 6 M bright cytoplasm glint
    [36, 136, 198],   // 7 c vacuole deep cyan edge
    [118, 212, 246],  // 8 C large cyan vacuole
    [206, 246, 255],  // 9 W vacuole glint
    [24, 58, 148],    // 10 n dark blue nucleus/nucleolus
    [56, 114, 226],   // 11 B blue round nucleus
    [136, 186, 252]   // 12 b nucleus highlight
  ];
  const K=1,d=2,G=3,g=4,m=5,M=6,c=7,C=8,W=9,n=10,B=11,b=12;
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

    const cx = 36, cy = 36;
    const hex = (rad) => {
      const pts = [];
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3;
        pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * (rad * 0.92)]);
      }
      return pts;
    };

    // Thick green hexagonal outer cell wall
    poly(hex(29), (vx, vy) => vy < 0.25 ? g : (vy > 0.78 ? d : G));
    commit();
    // Pale mint cytoplasm inner chamber
    poly(hex(24), (vx, vy) => (vx + vy < 0.7) ? M : m);
    commit(d);

    // Large smooth cyan central vacuole
    ell(cx + 4, cy + 2, 11.2, 9.6, (nx, ny, nd) => {
      if (nd > 0.8) return c;
      if (nx < -0.2 && ny < -0.2) return W;
      return C;
    });
    commit(c);

    // Distinct blue round nucleus (with darker nucleolus)
    ell(cx - 10, cy - 3, 6.4, 6.2, (nx, ny) => {
      if (Math.hypot(nx + 0.25, ny + 0.25) < 0.36) return b;
      if (Math.hypot(nx - 0.1, ny - 0.1) < 0.38) return n;
      return B;
    });
    commit(n);

    // 5 crisp oval green chloroplasts circulating smoothly clockwise inside cell wall!
    for (let k = 0; k < 5; k++) {
      const ang = k * Math.PI * 2 / 5 + ph;
      const ox = cx + Math.cos(ang) * 18.8;
      const oy = cy + Math.sin(ang) * 16.5;
      ell(ox, oy, 3.8, 2.3, (nx, ny) => {
        if (Math.abs(ny) < 0.28) return d;
        return ny < 0 ? g : G;
      });
    }
    commit(d);

    return flush();
  };
})();
return plantcell_16bit;
},
function(){
const whitecell_16bit = (() => {
  // 白血球　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [42, 26, 68],     // 1 K dark violet outline
    [186, 174, 218],  // 2 s membrane cool rim shadow
    [224, 216, 244],  // 3 A pale white-violet body
    [244, 238, 255],  // 4 a soft translucent glow
    [255, 255, 255],  // 5 W glossy bubble highlight
    [68, 26, 118],    // 6 p deep purple nucleus shadow
    [118, 48, 182],   // 7 P rich multi-lobed nucleus
    [176, 98, 234]    // 8 L nucleus sheen
  ];
  const K=1,s=2,A=3,a=4,W=5,p=6,P=7,L1=8;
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

    const cx = 32, cy = 35;
    // Right pseudopod gently extends outward then retracts round!
    const pod = Math.max(0, Math.sin(ph)) * 10.5;

    for (let j = 4; j < S - 4; j++) {
      for (let i = 4; i < S - 4; i++) {
        const dx = i - cx, dy = j - cy;
        const r = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const wobble = Math.sin(ang * 5 + ph * 2) * 1.4 + Math.cos(ang * 3 - ph) * 1.1;
        const podBulge = Math.pow(Math.max(0, Math.cos(ang)), 4) * pod;
        const target = 21.5 + wobble + podBulge;
        if (r <= target) {
          const u = r / Math.max(1, target);
          let col = a;
          if (u > 0.8) col = s;
          else if (Math.hypot(dx + 7, dy + 8) < 7.5) col = W;
          else if (dx + dy > 10) col = A;
          L[j * S + i] = col;
        }
      }
    }
    commit();

    // Rich dark purple multi-lobed nucleus visible inside pale lavender cell!
    const nxOff = Math.round(pod * 0.25);
    // Connecting chromatin bridges between 3 plump lobes
    cap(cx - 7 + nxOff, cy - 5, cx + 6 + nxOff, cy - 4, 2.2, p);
    cap(cx - 7 + nxOff, cy - 5, cx - 1 + nxOff, cy + 7, 2.2, p);
    // 3 plump purple bean lobes
    const drawLobe = (lx, ly, rx, ry) => {
      ell(lx + nxOff, ly, rx, ry, (nx, ny) => {
        if (Math.hypot(nx + 0.3, ny + 0.3) < 0.42) return L1;
        if (ny > 0.35 || nx > 0.4) return p;
        return P;
      });
    };
    drawLobe(cx - 8, cy - 5, 6.2, 5.2);
    drawLobe(cx + 6, cy - 4, 5.5, 4.8);
    drawLobe(cx - 1, cy + 7, 6.2, 5.0);
    commit(p);

    // Subtle tiny glossy highlight on top-left membrane
    ell(cx - 9, cy - 11, 2.6, 1.8, W);
    commit(0);

    return flush();
  };
})();
return whitecell_16bit;
},
function(){
const neuron_16bit = (() => {
  // 神経細胞　12fps・48コマ
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [18, 22, 46],     // 1 K dark outline
    [22, 54, 134],    // 2 n deep blue soma shade
    [38, 102, 208],   // 3 B vivid blue soma/axon
    [94, 168, 248],   // 4 b bright blue highlight
    [42, 164, 212],   // 5 s cyan sheath shade
    [118, 222, 248],  // 6 c sky-cyan myelin sheath
    [206, 248, 255],  // 7 e ice cyan sheath highlight
    [250, 202, 48],   // 8 Y golden yellow signal pulse
    [255, 252, 206]   // 9 W bright white signal core
  ];
  const K=1,n=2,B=3,b=4,s=5,c=6,e=7,Y=8,W=9;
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
      const col = grid[i], o0 = i * 4;
      if (!col) { data[o0] = data[o0 + 1] = data[o0 + 2] = data[o0 + 3] = 0; }
      else { const rgb = PAL[col]; data[o0] = rgb[0]; data[o0 + 1] = rgb[1]; data[o0 + 2] = rgb[2]; data[o0 + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const pulseX = 20 + (t / N) * 50; // Electric signal rockets soma -> right tip!
    grid.fill(0);
    L.fill(0);

    const sx = 22, sy = 38;

    // Long horizontal axon stem connecting left soma to right axon terminals
    cap(sx + 6, sy, 59, sy, 1.5, (u, dx, dy) => dy < 0 ? b : B);
    // Branching axon terminal twigs at far right!
    cap(57, sy, 63, sy - 7, 1.2, B);
    cap(63, sy - 7, 66, sy - 9, 0.9, b);
    cap(58, sy, 66, sy - 1, 1.2, B);
    cap(57, sy, 63, sy + 7, 1.2, B);
    cap(63, sy + 7, 66, sy + 9, 0.9, n);
    ell(66, sy - 9, 1.7, 1.7, b);
    ell(66, sy - 1, 1.7, 1.7, b);
    ell(66, sy + 9, 1.7, 1.7, B);
    commit();

    // 3 plump sky-cyan myelin sheath segments along the axon
    for (const mx of [35, 44, 53]) {
      const lit = Math.abs(mx - pulseX) < 5.2;
      cap(mx - 2.6, sy, mx + 2.6, sy, 3.8, (u, dx, dy) => {
        if (lit && Math.abs(dy) < 2.2) return W;
        if (lit) return Y;
        if (dy < -1.5) return e;
        if (dy > 1.8) return s;
        return c;
      });
    }
    commit();

    // Star-shaped blue cell body (soma) + branching dendrites fanning on LEFT
    const rays = [
      [-10, -12, -13, -15],
      [-11, -3, -14, -2],
      [-10, 10, -13, 14],
      [-3, -13, -2, -17],
      [-2, 13, -1, 17],
      [4, -11, 7, -14],
      [4, 11, 6, 14]
    ];
    for (const [x1, y1, x2, y2] of rays) {
      cap(sx, sy, sx + x1, sy + y1, 2.2, (u, dx, dy) => dy < 0 ? b : B);
      cap(sx + x1, sy + y1, sx + x2, sy + y2, 1.1, b);
    }
    ell(sx, sy, 8.8, 8.5, (nx, ny) => {
      const lit = Math.hypot(nx + 0.3, ny + 0.3);
      if (lit < 0.35) return b;
      if (ny > 0.4 || nx > 0.45) return n;
      return B;
    });
    // Glowing inner nucleus inside soma (brightens when pulse originates!)
    const birth = pulseX < 29;
    ell(sx - 1, sy, 3.8, 3.6, (nx, ny) => {
      if (birth) return Math.hypot(nx, ny) < 0.55 ? W : Y;
      return Math.hypot(nx + 0.25, ny + 0.25) < 0.45 ? e : c;
    });
    commit();

    // Traveling glowing yellow-white electric signal pulse zipping left -> right!
    if (pulseX <= 65) {
      const py = sy;
      ell(pulseX, py, 4.0, 3.0, (nx, ny, nd) => nd < 0.36 ? W : Y);
      commit(0);
      // Trailing bright sparks
      for (const tx of [pulseX - 5, pulseX - 8]) {
        if (tx >= 25 && tx <= 61) L[py * S + Math.round(tx)] = Y;
      }
      commit(0);
    }

    return flush();
  };
})();
return neuron_16bit;
}
]);
