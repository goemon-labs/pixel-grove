window.pixelBatch("2921-16bit",[
function(){
const doubledecker_16bit = (() => {
  // 二階建てバス　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [28, 16, 26],     // 1 K dark outline
    [134, 22, 34],    // 2 r dark crimson shadow
    [206, 36, 44],    // 3 R vivid bus red
    [244, 72, 68],    // 4 O bright red top
    [255, 148, 132],  // 5 P red highlight
    [246, 240, 224],  // 6 A cream trim belt
    [38, 52, 82],     // 7 d dark glass shadow
    [82, 162, 224],   // 8 c blue glass pane
    [186, 234, 255],  // 9 e glass glint
    [38, 42, 54],     // 10 T black tire rubber
    [164, 178, 200],  // 11 M silver hub / pole / bumper
    [255, 240, 142]   // 12 Y warm headlight
  ];
  const K=1,r=2,R=3,O=4,P=5,A=6,d=7,c=8,e=9,T1=10,M=11,Y=12;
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

    const bounce = Math.round(Math.sin(ph * 4) * 1.1);
    const by = 13 + bounce;
    const spin = ph * 4;

    // Main tall bright-red double-decker bus body facing right (no text!)
    rbox(9, by, 54, 41, 4, (vx, vy, px, py) => {
      if (vy < 0.08) return P;
      if (vy < 0.16) return O;
      if (py === by + 19 || py === by + 20) return A;
      if (vy > 0.88) return r;
      if (px > 56 && vy < 0.5) return O;
      return R;
    });

    // Upper-deck row of 5 blue-tinted panes
    for (let k = 0; k < 5; k++) {
      const wx = 12 + k * 10;
      const w = k === 4 ? 7 : 8;
      rbox(wx, by + 6, w, 10, 1, (vx, vy) => {
        if (vx < 0.3 && vy < 0.4) return e;
        if (vy > 0.72) return d;
        return c;
      });
    }

    // Lower-deck open rear boarding entrance platform (left side) + chrome pole
    rbox(11, by + 23, 8, 17, 1, (vx, vy, px) => px === 14 ? M : d);
    // Lower-deck passenger panes & driver windscreen
    for (let k = 0; k < 3; k++) {
      rbox(22 + k * 10, by + 24, 8, 9, 1, (vx, vy) => {
        if (vx < 0.3 && vy < 0.4) return e;
        if (vy > 0.72) return d;
        return c;
      });
    }
    rbox(53, by + 24, 9, 10, 1, (vx, vy) => (vx > 0.4 && vy < 0.4) ? e : (vy > 0.75 ? d : c));

    // Front radiator grille, chrome bumper & warm headlight
    rbox(59, by + 35, 5, 4, 1, M);
    rbox(59, by + 36, 4, 2, 0, Y);
    rbox(55, by + 40, 10, 2, 1, M);
    commit();

    // Subtle dark wheel arches + spinning black front & rear tires
    for (const wx of [22, 51]) {
      ell(wx, 54, 7.2, 7.2, (nx, ny, nd) => {
        const ang = Math.atan2(ny, nx) - spin;
        if (nd > 0.72) return Math.sin(ang * 6) > 0.3 ? M : T1;
        if (nd > 0.38) return T1;
        if (nd > 0.16) return Math.cos(ang * 4) > 0.15 ? A : M;
        return T1;
      });
      commit();
    }

    return flush();
  };
})();
return doubledecker_16bit;
},
function(){
const limousine_16bit = (() => {
  // リムジン　12fps・48コマ
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [16, 16, 26],     // 1 K dark outline
    [28, 30, 44],     // 2 d glossy jet black
    [46, 52, 72],     // 3 D charcoal sheen
    [78, 88, 114],    // 4 B dark slate glass
    [126, 140, 170],  // 5 M silver trim
    [192, 206, 232],  // 6 S bright silver wheel/belt
    [244, 248, 255],  // 7 W gleaming white shine ribbon
    [32, 34, 46],     // 8 T tire rubber
    [255, 240, 152],  // 9 Y front headlight
    [220, 58, 62]     // 10 R tail lamp
  ];
  const K=1,d=2,D=3,B=4,M=5,S1=6,W=7,T1=8,Y=9,R=10;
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

    const cy = 40;
    const spin = ph * 4;
    const shineX = 76 - (t * 2.2) % 84;

    // Extremely long glossy black limousine body facing right
    poly([
      [6, cy + 0], [11, cy - 1], [15, cy - 8], [49, cy - 8],
      [56, cy - 1], [69, cy + 0], [70, cy + 7], [66, cy + 8], [7, cy + 8]
    ], (vx, vy, px, py) => {
      // Sweeping diagonal white gloss shine band moving front -> back
      const dist = Math.abs((px + (py - cy) * 1.1) - shineX);
      if (dist < 2.2) return W;
      if (dist < 4.2 && py <= cy - 5) return S1;
      // Silver chrome beltline along middle flank
      if (py === cy + 2 && px >= 8 && px <= 67) return S1;
      if (py === cy + 3 && px >= 8 && px <= 67) return M;
      // Long dark tinted side panes
      if (py >= cy - 6 && py <= cy - 1 && px >= 16 && px <= 51) {
        if (px === 26 || px === 38 || px === 45) return d;
        return dist < 5.5 ? S1 : B;
      }
      if (py <= cy - 7) return D;
      if (py >= cy + 6) return d;
      return D;
    });
    // Tail lamp, front headlight & chrome front/rear bumpers
    L[(cy + 2) * S + 7] = R; L[(cy + 3) * S + 7] = R;
    L[(cy + 2) * S + 68] = Y; L[(cy + 3) * S + 68] = W;
    for (let x = 6; x <= 10; x++) L[(cy + 7) * S + x] = S1;
    for (let x = 64; x <= 70; x++) L[(cy + 7) * S + x] = S1;
    commit();

    // Gleaming silver spoked alloy wheels (far apart for stretched wheelbase!)
    for (const wx of [15, 58]) {
      ell(wx, cy + 8, 6.2, 6.2, (nx, ny, nd) => {
        if (nd > 0.56) return T1;
        const ang = Math.atan2(ny, nx) - spin;
        if (nd < 0.14) return D;
        return Math.cos(ang * 5) > 0.25 ? W : S1;
      });
      commit();
    }

    return flush();
  };
})();
return limousine_16bit;
},
function(){
const sidecar_16bit = (() => {
  // サイドカー付きバイク　12fps・48コマ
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
    [22, 54, 38],     // 2 d deep forest green
    [36, 86, 56],     // 3 G classic forest green
    [68, 134, 86],    // 4 g green highlight
    [138, 188, 138],  // 5 L bright green glint
    [118, 68, 36],    // 6 H brown leather seat
    [172, 108, 62],   // 7 J leather highlight
    [42, 46, 56],     // 8 T tire rubber
    [136, 148, 168],  // 9 M silver rim / pipe
    [214, 226, 242],  // 10 S bright chrome
    [122, 206, 246],  // 11 c mini windscreen
    [255, 232, 118]   // 12 Y warm round headlight
  ];
  const K=1,d=2,G=3,g=4,L1=5,H=6,J=7,T1=8,M=9,S1=10,c=11,Y=12;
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

    const bob = Math.round(Math.sin(ph * 4) * 0.7);
    const spin = ph * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);

    const drawWheel = (wx, wy, rad) => {
      ell(wx, wy, rad, rad, (nx, ny, nd) => {
        if (nd > 0.6) return T1;
        const ang = Math.atan2(ny, nx) - spin;
        if (nd < 0.16) return M;
        return Math.abs(Math.sin(ang * 4)) < 0.25 ? S1 : T1;
      });
      commit();
    };

    // Main motorcycle far-side rear & front wheels
    drawWheel(16, 46, 8.2);
    drawWheel(55, 46, 8.2);

    // Classic motorcycle frame, engine, green fuel tank, seat & handlebars
    cap(16, 42 + bob, 47, 36 + bob, 2.2, d);
    ell(31, 41 + bob, 6, 4.5, (nx, ny) => ny < 0 ? S1 : M);
    cap(20, 44 + bob, 44, 44 + bob, 1.8, S1);
    commit();
    // Green rear fender & fuel tank
    ell(38, 29 + bob, 8.5, 4.8, (nx, ny) => ny < -0.2 ? L1 : (ny > 0.4 ? d : G));
    // Brown leather rider saddle
    ell(24, 30 + bob, 7.2, 3.0, (nx, ny) => ny < 0 ? J : H);
    // Front fork & silver handlebar
    cap(46, 25 + bob, 55, 45 + bob, 1.8, S1);
    cap(42, 21 + bob, 48, 26 + bob, 1.6, M);
    // Round front headlight with soft glowing halo
    ell(56, 29 + bob, 4.2, 4.2, (nx, ny) => nx > 0.2 ? (glow > 0.4 ? S1 : Y) : M);
    commit();
    if (glow > 0.35) {
      ell(62, 29 + bob, 3.5, 3.2, (nx, ny, nd, px, py) => (px + py) % 2 === 0 ? Y : 0);
      commit(0);
    }

    // Streamlined canoe-shaped forest green sidecar tub mounted on near side!
    cap(29, 48 + bob, 42, 48 + bob, 1.4, M);
    poly([
      [14, 37 + bob], [31, 37 + bob], [34, 40 + bob], [51, 41 + bob],
      [56, 45 + bob], [52, 49 + bob], [16, 49 + bob], [12, 44 + bob]
    ], (vx, vy, px, py) => {
      if (vy < 0.24) return g;
      if (py === 42 + bob && px >= 15 && px <= 50) return L1;
      if (vy > 0.74) return d;
      return G;
    });
    // Sidecar brown seat edge & tiny curved clear windscreen
    poly([[21, 37 + bob], [29, 37 + bob], [28, 34 + bob], [22, 34 + bob]], (vx, vy) => vy < 0.4 ? J : H);
    poly([[34, 39 + bob], [38, 33 + bob], [42, 36 + bob], [39, 40 + bob]], (vx, vy) => vy < 0.4 ? S1 : c);
    commit();

    // Near-side sidecar wheel
    drawWheel(34, 52, 7.2);

    return flush();
  };
})();
return sidecar_16bit;
},
function(){
const cruiseship_16bit = (() => {
  // 豪華客船　12fps・48コマ
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [20, 24, 44],     // 1 K dark outline
    [22, 58, 128],    // 2 n deep hull blue
    [38, 102, 188],   // 3 B royal hull blue
    [94, 168, 236],   // 4 b blue highlight
    [182, 200, 224],  // 5 S deck shadow
    [232, 240, 250],  // 6 A off-white deck
    [255, 255, 255],  // 7 W pure white
    [146, 30, 42],    // 8 r dark red funnel
    [222, 54, 58],    // 9 R bright funnel red
    [52, 62, 86],     // 10 D dark pane / funnel cap
    [255, 228, 118]   // 11 Y twinkling warm cabin light
  ];
  const K=1,n=2,B=3,b=4,S1=5,A=6,W=7,r=8,R=9,D=10,Y=11;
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

    const bob = Math.round(Math.sin(ph) * 0.8);
    const sy = 48 + bob;

    // Gentle rising pale white steam puffs from the large red funnel
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 48;
      if (u > 0.85) continue;
      const p = u / 0.85;
      const px = 29 - Math.round(p * 11);
      const py = sy - 27 - Math.round(p * 13);
      const rad = 2.6 + p * 3.0;
      if (py - rad >= 4) {
        ell(px, py, rad, rad * 0.78, (nx, ny) => ny > 0.3 ? S1 : (ny < -0.15 ? W : A));
        commit(S1);
      }
    }

    // Large red cruise ship funnel with white band & dark cap
    poly([[26, sy - 25], [37, sy - 25], [39, sy - 16], [24, sy - 16]], (vx, vy) => {
      if (vy < 0.25) return D;
      if (vy > 0.35 && vy < 0.5) return W;
      if (vx > 0.75) return r;
      return R;
    });
    commit();

    // Multi-tier stacked white passenger decks facing right
    rbox(16, sy - 18, 30, 6, 1, (vx, vy) => vy < 0.3 ? W : (vy > 0.78 ? S1 : A));
    rbox(13, sy - 13, 39, 6, 1, (vx, vy) => vy < 0.3 ? W : (vy > 0.78 ? S1 : A));
    rbox(10, sy - 8, 49, 7, 1, (vx, vy) => vy < 0.25 ? W : (vy > 0.78 ? S1 : A));
    commit();

    // Twinkling rows of warm cabin panes on all tiers
    const drawTierPanes = (x0, x1, py, step, seed) => {
      for (let x = x0; x <= x1; x += step) {
        const blink = Math.sin(ph * 2 + x * 0.7 + seed);
        const col = blink > 0.35 ? Y : (blink > -0.25 ? b : D);
        grid[py * S + x] = col;
        grid[(py + 1) * S + x] = blink > 0.35 ? Y : D;
      }
    };
    drawTierPanes(19, 43, sy - 16, 4, 0.2);
    drawTierPanes(16, 48, sy - 11, 4, 1.4);
    drawTierPanes(13, 55, sy - 6, 4, 2.7);
    // Bridge visor pane on upper front tier
    for (let x = 44; x <= 49; x++) {
      grid[(sy - 11) * S + x] = b;
      grid[(sy - 10) * S + x] = D;
    }

    // Blue lower hull curving smoothly to sharp right bow
    poly([
      [8, sy - 2], [65, sy - 3], [69, sy - 1],
      [61, sy + 10], [12, sy + 10], [9, sy + 5]
    ], (vx, vy) => {
      if (vy < 0.16) return b;
      if (vy > 0.72) return n;
      return B;
    });
    // Row of tiny hull portholes
    for (let x = 15; x <= 57; x += 6) {
      const lit = Math.sin(ph * 2 + x * 0.5) > 0;
      L[(sy + 3) * S + x] = lit ? Y : W;
    }
    commit();

    return flush();
  };
})();
return cruiseship_16bit;
},
function(){
const icebreaker_16bit = (() => {
  // 砕氷船　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [26, 18, 28],     // 1 K dark outline
    [126, 26, 36],    // 2 r dark hull red
    [206, 44, 48],    // 3 R icebreaker red
    [248, 92, 82],    // 4 O bright red bow highlight
    [176, 194, 218],  // 5 S white cabin shadow
    [234, 242, 250],  // 6 A cabin off-white
    [255, 255, 255],  // 7 W pure white smoke/glint
    [42, 52, 74],     // 8 D dark waterline/bridge pane
    [88, 166, 228],   // 9 c bridge glass
    [255, 212, 82]    // 10 Y tiny mast beacon
  ];
  const K=1,r=2,R=3,O=4,S1=5,A=6,W=7,D=8,c=9,Y=10;
  const src = new Uint8Array(S * S);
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
    for (let i = 0; i < S * S; i++) if (T[i]) src[i] = T[i];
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
    src.fill(0);
    L.fill(0);

    const sy = 42;

    // Single crisp rising white puff from funnel
    const u = (t % N) / N;
    if (u < 0.85) {
      const p = u / 0.85;
      const sx = 32 - Math.round(p * 8);
      const py = sy - 20 - Math.round(p * 13);
      const rad = 2.8 + p * 2.5;
      if (py - rad >= 5) {
        ell(sx, py, rad, rad * 0.8, (nx, ny) => ny > 0.35 ? S1 : (ny < -0.15 ? W : A));
        commit(S1);
      }
    }

    // Rear red cargo crane mounted on aft deck
    rbox(15, sy - 6, 4, 8, 1, R);
    cap(17, sy - 6, 9, sy - 14, 1.5, (u0, dx, dy) => dy < 0 ? O : r);
    commit();

    // Funnel & mast
    rbox(30, sy - 19, 6, 8, 1, (vx, vy) => vy < 0.3 ? D : (vx > 0.65 ? r : R));
    cap(42, sy - 16, 42, sy - 25, 0.9, D);
    ell(42, sy - 25, 1.5, 1.5, t % 12 < 6 ? Y : O);
    commit();

    // White blocky superstructure bridge cabin
    rbox(27, sy - 10, 22, 12, 1, (vx, vy) => vy < 0.25 ? W : (vy > 0.78 ? S1 : A));
    rbox(32, sy - 17, 15, 8, 1, (vx, vy) => vy < 0.25 ? W : A);
    rbox(35, sy - 15, 11, 4, 0, (vx, vy) => vy < 0.45 ? c : D);
    for (const px of [31, 36, 41, 45]) rbox(px, sy - 6, 3, 2, 0, c);
    commit();

    // Thick rounded heavy red icebreaking bow hull
    poly([
      [11, sy + 0], [50, sy + 0], [63, sy - 2], [65, sy + 3],
      [60, sy + 11], [52, sy + 15], [14, sy + 15], [10, sy + 8]
    ], (vx, vy) => {
      if (vy > 0.76) return D;
      if (vy < 0.16) return O;
      if (vx > 0.78 && vy < 0.48) return O;
      if (vy > 0.55) return r;
      return R;
    });
    commit();

    // Pitch upward decisively so thick red bow heaves up and dips!
    const angle = -0.105 * Math.sin(ph);
    const bob = Math.round(Math.sin(ph) * 1.4);
    const cx = 36, cy = 40;
    const cs = Math.cos(angle), sn = Math.sin(angle);
    grid.fill(0);
    for (let j = 2; j < S - 2; j++) {
      for (let i = 2; i < S - 2; i++) {
        const dx = i - cx, dy = j - (cy + bob);
        const sx = Math.round(cs * dx + sn * dy + cx);
        const sy0 = Math.round(-sn * dx + cs * dy + cy);
        if (sx >= 0 && sy0 >= 0 && sx < S && sy0 < S) {
          const col = src[sy0 * S + sx];
          if (col) grid[j * S + i] = col;
        }
      }
    }
    return flush();
  };
})();
return icebreaker_16bit;
},
function(){
const venetiangondola_16bit = (() => {
  // ゴンドラ舟　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [16, 16, 26],     // 1 K dark outline
    [34, 38, 52],     // 2 D black lacquered hull
    [68, 76, 98],     // 3 B glossy dark sheen
    [136, 148, 174],  // 4 M silver ornament shade
    [206, 218, 236],  // 5 S gleaming silver ferro
    [255, 255, 255],  // 6 W sparkling white glint
    [136, 24, 38],    // 7 r dark velvet seat
    [214, 48, 58],    // 8 R plush crimson seat
    [248, 114, 110],  // 9 P seat highlight
    [232, 186, 56]    // 10 G gold trim armrest
  ];
  const K=1,D=2,B=3,M=4,S1=5,W=6,r=7,R=8,P=9,G=10;
  const src = new Uint8Array(S * S);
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
      for (let i = 0; i < S * S; i++) if (T[i]) src[i] = T[i];
    } else {
      for (let i = 0; i < S * S; i++) if (L[i]) src[i] = L[i];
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
    src.fill(0);
    L.fill(0);

    const cy = 41;

    // Plush crimson velvet passenger seat amidships with gold armrest
    poly([
      [27, cy - 11], [35, cy - 11], [38, cy - 4], [46, cy - 4],
      [47, cy + 2], [28, cy + 2]
    ], (vx, vy) => {
      if (vy < 0.25) return P;
      if (vy > 0.72) return r;
      return R;
    });
    ell(41, cy - 4, 2.2, 2.2, G);
    ell(29, cy - 2, 2.0, 2.0, G);
    commit();

    // Elegant long slender curved black lacquered Venetian gondola hull
    const hull = [];
    for (let k = 0; k <= 16; k++) {
      const u = k / 16;
      const x = 9 + u * 54;
      const curve = Math.pow((u - 0.5) * 2, 2);
      hull.push([x, cy + 0 - curve * 11]);
    }
    for (let k = 16; k >= 0; k--) {
      const u = k / 16;
      const x = 10 + u * 52;
      const curve = Math.pow((u - 0.5) * 2, 2);
      hull.push([x, cy + 9 - curve * 13]);
    }
    poly(hull, (vx, vy, px, py) => {
      if (vy < 0.25) return B;
      if (py === cy + 2 && px > 22 && px < 52) return G;
      return D;
    });
    commit();

    // Iconic tall silver ferro prow ornament at right bow tip
    poly([
      [60, cy - 9], [64, cy - 9], [65, cy - 19], [68, cy - 21],
      [67, cy - 25], [61, cy - 24], [61, cy - 19], [62, cy - 14]
    ], (vx, vy) => vx > 0.55 ? W : (vy > 0.7 ? M : S1));
    // Teeth on front of silver ferro
    for (const ty of [cy - 18, cy - 15, cy - 12]) {
      pset(66, ty, S1); pset(67, ty, W);
    }
    commit();

    // Sparkling silver glint pulsing on ferro
    const glint = 0.5 + 0.5 * Math.sin(ph * 4);
    if (glint > 0.5) {
      const gx = 65, gy = cy - 22;
      pset(gx, gy, W);
      pset(gx - 2, gy, S1); pset(gx + 2, gy, S1);
      pset(gx, gy - 2, S1); pset(gx, gy + 2, S1);
      if (glint > 0.78) {
        pset(gx - 1, gy, W); pset(gx + 1, gy, W);
        pset(gx, gy - 1, W); pset(gx, gy + 1, W);
      }
      commit(0);
    }

    // Gentle floating wave-ride bob & slight tilt
    const angle = 0.055 * Math.sin(ph);
    const bob = Math.round(Math.cos(ph) * 2.5);
    const cx = 37, centerY = 37;
    const cs = Math.cos(angle), sn = Math.sin(angle);
    grid.fill(0);
    for (let j = 2; j < S - 2; j++) {
      for (let i = 2; i < S - 2; i++) {
        const dx = i - cx, dy = j - (centerY + bob);
        const sx = Math.round(cs * dx + sn * dy + cx);
        const sy = Math.round(-sn * dx + cs * dy + centerY);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S) {
          const col = src[sy * S + sx];
          if (col) grid[j * S + i] = col;
        }
      }
    }
    return flush();
  };
})();
return venetiangondola_16bit;
},
function(){
const funicular_16bit = (() => {
  // 登山ケーブルカー　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [20, 24, 44],     // 1 K dark outline
    [18, 66, 148],    // 2 b deep alpine blue
    [34, 118, 212],   // 3 B vivid cablecar blue
    [98, 178, 244],   // 4 c blue highlight / glass
    [188, 206, 230],  // 5 S white panel shadow
    [234, 242, 250],  // 6 A white roof/body
    [255, 255, 255],  // 7 W pure white glint
    [48, 56, 78],     // 8 D dark chassis/frame
    [122, 134, 160],  // 9 M steel wheel hub
    [255, 232, 112]   // 10 Y bright front round lamp
  ];
  const K=1,b=2,B=3,c=4,S1=5,A=6,W=7,D=8,M=9,Y=10;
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

    // Gentle diagonal motion climbing up-right (no rails!)
    const climb = Math.round(Math.sin(ph) * 2.0);
    const ox = climb, oy = -climb;
    const spin = ph * 4;
    const lamp = 0.5 + 0.5 * Math.sin(ph * 4);

    // Sloped dark steel undercarriage truss
    cap(16 + ox, 54 + oy, 54 + ox, 33 + oy, 2.5, (u, dx, dy) => dy < 0 ? M : D);
    commit();

    // Two spinning small flanged steel wheels
    for (const [wx, wy] of [[22 + ox, 56 + oy], [49 + ox, 40 + oy]]) {
      ell(wx, wy, 4.6, 4.6, (nx, ny, nd) => {
        if (nd > 0.65) return M;
        const ang = Math.atan2(ny, nx) - spin;
        return Math.cos(ang * 4) > 0.2 ? S1 : D;
      });
      commit();
    }

    // 3 stepped compartments rising sharply from lower-left to upper-right!
    const steps = [
      [11 + ox, 33 + oy],
      [26 + ox, 24 + oy],
      [41 + ox, 15 + oy]
    ];
    for (let k = 0; k < 3; k++) {
      const [sx, sy] = steps[k];
      rbox(sx, sy, 19, 20, 2, (vx, vy) => {
        if (vy < 0.16) return W;
        if (vy < 0.45) return A;
        if (vy > 0.85) return b;
        return B;
      });
      // Wide panoramic alpine glass pane in upper white half
      rbox(sx + 3, sy + 5, 13, 8, 1, (vx, vy) => {
        if (vx < 0.08 || vx > 0.92 || vy < 0.1 || vy > 0.9) return D;
        if (Math.abs((vx - 0.3) + (vy - 0.2) * 0.5) < 0.12) return W;
        if (vy < 0.5) return c;
        return B;
      });
    }
    commit();

    // Bright glowing front round headlight on upper-right face
    const lx = 60 + ox, ly = 29 + oy;
    ell(lx, ly, 3.0, 3.0, lamp > 0.3 ? W : Y);
    commit();
    if (lamp > 0.25) {
      ell(lx + 4, ly - 1, 2.5, 2.5, (nx, ny, nd, px, py) => (px + py) % 2 === 0 ? Y : 0);
      commit(0);
    }

    return flush();
  };
})();
return funicular_16bit;
},
function(){
const snowcat_16bit = (() => {
  // 雪上車　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [26, 18, 26],     // 1 K dark outline
    [152, 54, 20],    // 2 h deep orange shadow
    [224, 96, 26],    // 3 O vivid snowcat orange
    [252, 152, 54],   // 4 o bright orange top
    [255, 224, 156],  // 5 P orange glint
    [34, 38, 48],     // 6 T black rubber track
    [68, 76, 94],     // 7 t tread lug / track highlight
    [122, 134, 156],  // 8 M steel bogie wheel / rail
    [186, 200, 222],  // 9 S silver glint
    [76, 178, 236],   // 10 c cab glass
    [255, 222, 68],   // 11 Y yellow roof beacon
    [255, 255, 228]   // 12 W beacon white flash
  ];
  const K=1,h=2,O=3,o=4,P=5,T1=6,t1=7,M=8,S1=9,c=10,Y=11,W=12;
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

    const rumble = (t % 12 < 6) ? 0 : -1;
    const by = 22 + rumble;
    const spin = ph * 4;
    const flash = 0.5 + 0.5 * Math.sin(ph * 4);

    // Rear slatted cargo bed (behind cab)
    rbox(10, by + 11, 24, 9, 1, (vx, vy, px) => {
      if (vy < 0.25) return M;
      if (px % 5 === 0) return t1;
      return h;
    });
    rbox(13, by + 6, 12, 6, 1, (vx, vy) => vy < 0.35 ? S1 : M);
    commit();

    // Boxy angular orange forward cab facing right
    poly([
      [31, by], [50, by], [58, by + 10], [60, by + 21], [31, by + 21]
    ], (vx, vy, px, py) => {
      if (vy < 0.14) return P;
      if (vy < 0.3) return o;
      if (vy > 0.8) return h;
      if (py === by + 14) return M;
      return O;
    });
    // Sloped cab windshield & side glass pane
    poly([[46, by + 3], [51, by + 3], [56, by + 11], [46, by + 11]], (vx, vy) => vy < 0.35 ? W : c);
    rbox(35, by + 3, 9, 8, 1, (vx, vy) => vy < 0.35 ? S1 : c);
    commit();

    // Roof rotating yellow warning beacon light
    rbox(39, by - 5, 6, 5, 1, (vx, vy) => {
      if (flash > 0.65 && vx > 0.25 && vx < 0.75) return W;
      return flash > 0.35 ? Y : o;
    });
    commit();
    if (flash > 0.55) {
      const bx = 42, by0 = by - 3;
      for (const [dx, dy] of [[-5, 0], [5, 0], [0, -4], [-4, -3], [4, -3]]) {
        L[(by0 + dy) * S + (bx + dx)] = flash > 0.8 ? W : Y;
      }
      commit(0);
    }

    // Huge thick wide black continuous rubber track treads wrapping around 4 bogie rollers!
    const lugOff = Math.floor(t * 0.8) % 6;
    rbox(8, 41, 55, 16, 7, (vx, vy, px, py) => {
      const rim = vy < 0.18 || vy > 0.82 || vx < 0.08 || vx > 0.92;
      if (rim) {
        const edgeIdx = (px + py + (vy < 0.5 ? -lugOff : lugOff) + 120) % 6;
        return edgeIdx < 3 ? t1 : T1;
      }
      return T1;
    });
    // 4 spinning inner steel bogie wheels
    for (const wx of [16, 28, 42, 54]) {
      ell(wx, 49, 4.6, 4.6, (nx, ny, nd) => {
        const ang = Math.atan2(ny, nx) - spin;
        if (nd < 0.2) return O;
        return Math.cos(ang * 4) > 0.25 ? S1 : M;
      });
    }
    commit();

    return flush();
  };
})();
return snowcat_16bit;
},
function(){
const paraglider_16bit = (() => {
  // パラグライダー　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [24, 20, 38],     // 1 K dark outline
    [232, 56, 62],    // 2 R red cell
    [248, 134, 38],   // 3 O orange cell
    [252, 212, 56],   // 4 Y yellow cell
    [68, 198, 98],    // 5 G green cell
    [48, 184, 240],   // 6 c cyan cell
    [58, 98, 224],    // 7 B blue cell
    [152, 74, 222],   // 8 V violet cell
    [255, 255, 255],  // 9 W sunlit highlight crest
    [52, 60, 86],     // 10 D dark seat pod / cord
    [118, 130, 162]   // 11 M seat pod trim
  ];
  const K=1,R=2,O=3,Y=4,G=5,c=6,B=7,V=8,W=9,D=10,M=11;
  const stripes = [R, O, Y, G, c, B, V];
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

    const swell = Math.sin(ph * 2) * 2.0;
    const swing = Math.sin(ph) * 6.0;
    const cx = 37, topY = 23;
    const seatX = Math.round(cx + swing);
    const seatY = 58 - Math.round(Math.abs(swing) * 0.2);

    // Thin suspension lines from rainbow wing down to harness seat pod
    for (const u of [0.12, 0.28, 0.44, 0.56, 0.72, 0.88]) {
      const ang = (u - 0.5) * 2.1;
      const wx = cx + Math.sin(ang) * 29;
      const wy = topY + (1 - Math.cos(ang)) * 13 + 8 + swell * 0.3;
      line(wx, wy, seatX, seatY - 3, D);
    }
    commit(0);

    // Large rainbow half-moon wing canopy curving overhead
    const outer = [], inner = [];
    for (let k = 0; k <= 20; k++) {
      const u = k / 20;
      const ang = (u - 0.5) * 2.28;
      const radOut = 32 + Math.cos(ang) * (swell * 0.65);
      const radIn = 21 - Math.cos(ang) * (1.2 + swell * 0.2);
      outer.push([cx + Math.sin(ang) * radOut, topY + (1 - Math.cos(ang)) * 22 - 13 - swell * 0.4]);
      inner.unshift([cx + Math.sin(ang) * radIn, topY + (1 - Math.cos(ang)) * 15 - 3 + swell * 0.3]);
    }
    const wingPts = outer.concat(inner);
    poly(wingPts, (vx, vy, px, py) => {
      const idx = Math.min(6, Math.max(0, Math.floor(vx * 7)));
      // Subtle specular crest along top edge
      if (vy < 0.2 && px % 3 !== 0) return W;
      // Thin dark seam between rainbow fabric cells
      const edgeU = (vx * 7) % 1;
      if (edgeU < 0.08 && vy > 0.2) return D;
      return stripes[idx];
    });
    commit();

    // Small compact dark hanging harness seat pod facing right (no person!)
    ell(seatX, seatY, 5.5, 4.0, (nx, ny) => ny < -0.25 ? M : D);
    poly([[seatX - 2, seatY - 3], [seatX + 3, seatY - 3], [seatX + 1, seatY - 8], [seatX - 4, seatY - 8]], (vx, vy) => vy < 0.35 ? M : D);
    commit();

    return flush();
  };
})();
return paraglider_16bit;
},
function(){
const balancewheel_16bit = (() => {
  // 立ち乗り二輪車　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0, 0, 0],
    [22, 22, 38],     // 1 K dark outline
    [34, 38, 52],     // 2 T black tire rubber
    [68, 76, 98],     // 3 t tire highlight / grip
    [118, 134, 162],  // 4 M dark silver shade
    [186, 202, 228],  // 5 S silver shaft
    [244, 248, 255],  // 6 W pure white glint
    [48, 214, 146],   // 7 G green LED status
    [68, 162, 240]    // 8 c cyan trim ring
  ];
  const K=1,T1=2,t1=3,M=4,S1=5,W=6,G=7,c=8;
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

    const lean = 0.14 * (0.5 - 0.5 * Math.cos(ph)); // leans gently forward right, then back upright
    const spin = ph * 4;

    const drawWheel = (wx, wy, rad) => {
      ell(wx, wy, rad, rad, (nx, ny, nd) => {
        const ang = Math.atan2(ny, nx) - spin;
        if (nd > 0.6) return Math.sin(ang * 8) > 0.3 ? t1 : T1;
        if (nd > 0.44) return c;
        if (nd < 0.16) return M;
        return Math.cos(ang * 5) > 0.25 ? W : S1;
      });
      commit();
    };

    // Far-side big black tire (3/4 view so BOTH flanking wheels are unmistakable!)
    drawWheel(46, 46, 11.2);

    // Center dark standing footplate deck between the two big wheels
    poly([[25, 45], [47, 42], [49, 49], [27, 52]], (vx, vy) => vy < 0.3 ? t1 : T1);
    commit();

    // Long gleaming silver handlebar column leaning gently forward & returning upright
    const bx = 37, by = 45;
    const tx = bx + Math.sin(lean) * 34;
    const ty = by - Math.cos(lean) * 34;
    cap(bx, by, tx, ty, 2.1, (u, dx) => dx < -0.5 ? W : (dx > 0.7 ? M : S1));
    // T-handlebar grip bar across top
    cap(tx - 10, ty + 2, tx + 9, ty - 2, 1.9, (u) => (u < 0.25 || u > 0.75) ? T1 : S1);
    // Tiny green battery status light on stem base
    ell(bx + 1, by - 5, 1.6, 1.6, t % 12 < 6 ? G : c);
    commit();

    // Near-side big black tire
    drawWheel(26, 51, 12.2);

    return flush();
  };
})();
return balancewheel_16bit;
}
]);
