window.pixelBatch("3341-mono",[
function(){
const gelatinouscube_mono = (() => {
  // ゼラチンキューブ　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setTone(x, y, lvl) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
  }

  function setCol(x, y, col) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    grid[iy * S + ix] = col;
  }

  function discCol(cx, cy, r, col) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r));
    const x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r));
    const y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) grid[y * S + x] = col;
      }
    }
  }

  function discTone(cx, cy, r, lvl) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r));
    const x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r));
    const y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const bRow = (y & 3) * 4;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) grid[y * S + x] = BAYER[bRow + (x & 3)] < lvl ? 1 : 2;
      }
    }
  }

  function segCol(x0, y0, x1, y1, r, c0, c1) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 0.85));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      const x = x0 + (x1 - x0) * p;
      const y = y0 + (y1 - y0) * p;
      discCol(x, y, r, c0);
      if (c1) setCol(x - 0.8, y - 0.8, c1);
    }
  }

  function insideQuad(px, py, q) {
    let pos = 0, neg = 0;
    for (let i = 0; i < 4; i++) {
      const [x1, y1] = q[i], [x2, y2] = q[(i + 1) & 3];
      const cr = (x2 - x1) * (py - y1) - (y2 - y1) * (px - x1);
      if (cr >= 0) pos++;
      if (cr <= 0) neg++;
    }
    return pos === 4 || neg === 4;
  }

  const bubbles = [
    [-30, -9, 4.3], [26, 15, 3.9], [-6.5, -26, 3.5], [35, -17, 3.2], [-22, 26, 3.0]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    grid.fill(0);

    const jigX = Math.sin(phase * 2) * 5.2;
    const sqY = Math.cos(phase * 2) * 3.9;
    const cx = 79.0;

    const T_B = [cx - 2 + jigX, 24 + sqY];
    const T_L = [30 + jigX * 0.7, 48 + sqY * 0.7];
    const T_R = [128 + jigX * 0.7, 48 + sqY * 0.7];
    const T_F = [cx - 2 + jigX * 0.9, 73 + sqY * 0.4];
    const B_L = [30, 104 - sqY * 0.4];
    const B_R = [128, 104 - sqY * 0.4];
    const B_F = [cx - 2, 132 - sqY * 0.6];

    const topFace = [T_B, T_R, T_F, T_L];
    const leftFace = [T_L, T_F, B_F, B_L];
    const rightFace = [T_F, T_R, B_R, B_F];

    // Translucent cube faces with crisp woodcut tonal stepping
    for (let y = 19; y <= 138; y++) {
      const bRow = (y & 3) * 4;
      for (let x = 25; x <= 134; x++) {
        const b = BAYER[bRow + (x & 3)];
        if (insideQuad(x, y, topFace)) {
          grid[y * S + x] = b < 13 ? 1 : 2;
        } else if (insideQuad(x, y, leftFace)) {
          grid[y * S + x] = b < 9 ? 1 : 2;
        } else if (insideQuad(x, y, rightFace)) {
          grid[y * S + x] = b < 5 ? 1 : 2;
        }
      }
    }

    // Internal floating white femur bone (dark outline + pure white bone!)
    const bt = Math.sin(phase) * 0.14;
    const bx = 63 + jigX * 0.45, by = 86 + Math.sin(phase * 2) * 3.0;
    const bdx = Math.cos(0.45 + bt) * 18.4, bdy = Math.sin(0.45 + bt) * 18.4;
    const boneEnds = [
      [bx - bdx - 2.6, by - bdy + 2.2], [bx - bdx + 2.2, by - bdy - 2.6],
      [bx + bdx + 2.6, by + bdy - 2.2], [bx + bdx - 2.2, by + bdy + 2.6]
    ];
    // Bone black outline jacket
    segCol(bx - bdx, by - bdy, bx + bdx, by + bdy, 6.0, 2);
    for (let k = 0; k < 4; k++) discCol(boneEnds[k][0], boneEnds[k][1], 6.1, 2);
    // Bone bright ivory interior
    segCol(bx - bdx, by - bdy, bx + bdx, by + bdy, 3.8, 1);
    for (let k = 0; k < 4; k++) discCol(boneEnds[k][0], boneEnds[k][1], 3.9, 1);
    // Subtle bone lower shadow stipple
    segCol(bx - bdx + 0.8, by - bdy + 1.6, bx + bdx + 0.8, by + bdy + 1.6, 1.4, 2);
    segCol(bx - bdx - 0.8, by - bdy - 0.8, bx + bdx - 0.8, by + bdy - 0.8, 1.8, 1);

    // Internal floating small rusty sword diagonally right
    const swx = 99 + jigX * 0.4, swy = 82 - Math.sin(phase * 2) * 2.8;
    const sa = -0.95 - bt * 0.8;
    const ca = Math.cos(sa), ssa = Math.sin(sa);
    const sx0 = swx - ca * 19.5, sy0 = swy - ssa * 19.5;
    const sx1 = swx + ca * 19.5, sy1 = swy + ssa * 19.5;
    // Sword dark silhouette jacket
    segCol(sx0, sy0, sx1, sy1, 4.8, 2);
    const gx = sx0 + ca * 5.4, gy = sy0 + ssa * 5.4;
    const nx = -ssa, ny = ca;
    segCol(gx - nx * 8.6, gy - ny * 8.6, gx + nx * 8.6, gy + ny * 8.6, 4.0, 2);
    segCol(gx, gy, gx - ca * 9.8, gy - ssa * 9.8, 3.8, 2);
    // Blade steel + rust stipple patches
    for (let i = 0; i <= 22; i++) {
      const p = i / 22;
      const px = sx0 + (sx1 - sx0) * p;
      const py = sy0 + (sy1 - sy0) * p;
      const isRust = (i >= 5 && i <= 7) || (i >= 13 && i <= 15);
      discTone(px, py, p < 0.82 ? 2.8 : 1.7, isRust ? 5 : 13);
      if (!isRust) setCol(px - 0.8, py - 0.8, 1);
    }
    segCol(gx - nx * 8.2, gy - ny * 8.2, gx + nx * 8.2, gy + ny * 8.2, 2.0, 1);
    segCol(gx, gy, gx - ca * 9.2, gy - ssa * 9.2, 1.8, 1);

    // Suspended jelly bubbles
    for (let i = 0; i < bubbles.length; i++) {
      const [ox, oy, r] = bubbles[i];
      const by2 = 82 + oy + Math.sin(phase * 2 + i * 1.4) * 3.0;
      const bxi = cx + ox + jigX * 0.4;
      discCol(bxi, by2, r + 1.5, 2);
      discCol(bxi, by2, r, 1);
      discTone(bxi + r * 0.25, by2 + r * 0.25, r * 0.5, 8);
    }

    // Crisp beveled translucent glass edge ribs
    segCol(T_B[0], T_B[1], T_L[0], T_L[1], 2.2, 1);
    segCol(T_B[0], T_B[1], T_R[0], T_R[1], 2.2, 1);
    segCol(T_L[0], T_L[1], T_F[0], T_F[1], 2.6, 1);
    segCol(T_R[0], T_R[1], T_F[0], T_F[1], 2.2, 1);
    segCol(T_F[0], T_F[1], B_F[0], B_F[1], 2.4, 1);
    segCol(T_L[0], T_L[1], B_L[0], B_L[1], 2.2, 1);
    segCol(T_R[0], T_R[1], B_R[0], B_R[1], 1.6, 2);
    segCol(B_L[0], B_L[1], B_F[0], B_F[1], 1.6, 2);
    segCol(B_R[0], B_R[1], B_F[0], B_F[1], 1.6, 2);

    // Glossy diagonal specular shine bands
    segCol(48 + jigX * 0.7, 48, 71 + jigX * 0.8, 37, 2.6, 1);
    segCol(41 + jigX * 0.5, 67, 41 + jigX * 0.3, 89, 2.2, 1);
    discCol(41 + jigX * 0.2, 96, 2.0, 1);

    // Bold 2-pass rounded ink outline (slightly thicker bottom edge)
    out.set(grid);
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 2;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      const row = y * S;
      const bot = y > 95;
      for (let x = 3; x < S - 3; x++) {
        const i = row + x;
        if (out[i]) continue;
        if (grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
            (bot && grid[i - S * 3])) out[i] = 2;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gelatinouscube_mono;
},
function(){
const tentaclemage_mono = (() => {
  // 深淵の触手魔導士　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pset(x, y, lvl) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    tmp[iy * S + ix] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }

  function flushPart(withOutline) {
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), x1 = Math.min(S - 4, bx1 + 2);
    const y0 = Math.max(3, by0 - 2), y1 = Math.min(S - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i]) {
          grid[i] = tmp[i];
        } else if (withOutline && (
          tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2]
        )) {
          grid[i] = 2;
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      tmp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const lvl = fn(nx, ny, x, y);
          if (lvl >= 0) pset(x, y, lvl);
        }
      }
    }
  }

  function disc(cx, cy, r, lvl) {
    const r2 = r * r;
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) pset(x, y, lvl);
      }
    }
  }

  const tents = [
    [-2.2, 39, 6.0, 0.0, 4.8],
    [6.5, 45, 6.9, 1.4, 5.2],
    [15.2, 43, 6.5, 2.9, 5.0],
    [23.8, 35, 5.6, 4.3, 4.3]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const bob = Math.sin(phase) * 5.6;
    grid.fill(0);
    tmp.fill(0);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;

    const cx = 79.0;

    // 1. Flowing tattered mystic robe body with engraved folds & bright center sash
    const rY0 = Math.round(60 + bob), rY1 = Math.round(134 + bob);
    for (let y = rY0; y <= rY1; y++) {
      const v = (y - (60 + bob)) / 74;
      const sway = Math.sin(phase + v * 2.2) * (2.6 + v * 5.6);
      const halfW = 20.5 + v * 27.0;
      const xL = Math.round(cx - halfW + sway * 0.5);
      const xR = Math.round(cx + halfW + sway * 0.5);
      for (let x = xL; x <= xR; x++) {
        const uR = (x - (xL + xR) * 0.5) / halfW;
        const tat = Math.sin(uR * 8.5 + phase) * 6.5;
        if (v > 0.86 && y > 125 + bob + tat) continue;
        const fold = Math.sin(uR * 5.2) * 0.5 + 0.5;
        let lvl = 6;
        if (uR < -0.55 || fold < 0.25) lvl = 2;
        else if (uR > 0.45 && fold > 0.55) lvl = 10;
        if (v > 0.72 && fold < 0.4) lvl = 2;
        if (Math.abs(uR - 0.14) < 0.14 && v > 0.1) lvl = uR > 0.12 ? 16 : 11;
        pset(x, y, lvl);
      }
    }
    flushPart(true);

    // 2. High flared mystic shoulder collar with crisp bright rim trim
    ell(cx - 2, 63 + bob, 35.6, 13.4, (nx, ny) => {
      if (ny > 0.25) return ny > 0.68 ? 11 : 16;
      return nx < -0.3 ? 3 : nx > 0.45 ? 10 : 6;
    });
    flushPart(true);

    // 3. Tucked cloaked arms
    ell(cx - 28, 78 + bob, 13.0, 19.5, (nx) => nx < 0 ? 2 : 6);
    ell(cx + 26, 78 + bob, 13.0, 19.0, (nx, ny) => nx > 0.4 ? 12 : ny < 0 ? 9 : 6);
    flushPart(true);

    // 4. Bulbous octopus mage head facing right
    ell(cx + 2, 41 + bob, 26.4, 22.8, (nx, ny) => {
      const dome = Math.hypot(nx - 0.15, ny + 0.15);
      if (ny > 0.55) return 3;
      if (nx < -0.45) return 5;
      if (dome < 0.42 && ny < 0) return 15;
      if (dome < 0.72 && nx > -0.1) return 11;
      return 8;
    });
    ell(cx - 15, 37 + bob, 14.0, 15.6, (nx, ny) => nx < -0.3 ? 2 : ny < -0.3 ? 9 : 5);
    ell(cx + 11, 28 + bob, 8.6, 4.8, () => 16);
    flushPart(true);

    // 5. Sharp glowing slanted eyes facing right
    ell(cx + 19, 43 + bob, 4.4, 3.2, (nx, ny) => Math.abs(ny) < 0.4 && nx > -0.2 ? 16 : 0);
    ell(cx + 7, 45 + bob, 5.4, 4.0, (nx, ny) => Math.hypot(nx, ny) < 0.55 ? 16 : 0);
    flushPart(false);

    // 6. Four wriggling mouth tentacles curling below face
    for (let k = 0; k < tents.length; k++) {
      const [ox, len, amp, phOff, w0] = tents[k];
      for (let i = 0; i <= 30; i++) {
        const p = i / 30;
        const x = cx + ox + Math.sin(p * 4.5 + phase * 2 + phOff) * amp * p + p * 5.4;
        const y = 54 + bob + p * len;
        const w = Math.max(1.2, w0 * (1 - p * 0.65));
        disc(x, y, w, 3);
        disc(x + 0.8, y - 0.5, Math.max(0.9, w * 0.68), 10);
        if (p < 0.72) disc(x + 1.3, y - 0.7, Math.max(0.7, w * 0.32), 15);
      }
    }
    flushPart(true);

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tentaclemage_mono;
},
function(){
const owlbear_mono = (() => {
  // アウルベア　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pset(x, y, lvl) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    tmp[iy * S + ix] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }

  function flushPart() {
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), x1 = Math.min(S - 4, bx1 + 2);
    const y0 = Math.max(3, by0 - 2), y1 = Math.min(S - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i]) grid[i] = tmp[i];
        else if (
          tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2]
        ) grid[i] = 2;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      tmp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const lvl = fn(nx, ny, x, y);
          if (lvl >= 0) pset(x, y, lvl);
        }
      }
    }
  }

  function disc(cx, cy, r, lvl) {
    const r2 = r * r;
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) pset(x, y, lvl);
      }
    }
  }

  function clawSet(fx, fy, dx, dy) {
    for (let k = -1; k <= 1; k++) {
      const cx = fx + k * 6.5;
      const cy = fy + Math.abs(k) * 1.8;
      for (let s = 0; s <= 7; s++) {
        const p = s / 7;
        disc(cx + dx * p * 5.8, cy + dy * p * 6.4, 2.0 * (1 - p * 0.45), p > 0.55 ? 16 : 14);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const breath = Math.sin(phase * 2) * 3.4;
    const clawShift = Math.sin(phase * 2 - 0.6) * 3.9;
    grid.fill(0);
    tmp.fill(0);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;

    // 1. Far hind & far foreleg
    ell(45, 110, 16.2, 22.8, () => 2);
    clawSet(52, 125, 1.2, 0.3);
    flushPart();

    ell(104, 104 + clawShift * 0.4, 15.2, 20.5, () => 2);
    clawSet(114, 119 + clawShift * 0.4, 1.4, 0.4);
    flushPart();

    // 2. Massive hunched bear torso (no wings!)
    ell(67, 86 - breath * 0.6, 44.2, 32.4 + breath * 0.4, (nx, ny, x, y) => {
      if (ny > 0.48 || nx < -0.55) return 2;
      if (ny < -0.35 && Math.sin(x * 0.38 + y * 0.22) > 0.1) return 10;
      if (nx > 0.35 && ny > -0.2) return 10;
      return 6;
    });
    // Fluffy pale owl chest belly ruff
    ell(88, 97 - breath * 0.4, 22.6, 16.8, (nx, ny) => ny > 0.42 ? 10 : 14);
    flushPart();

    // 3. Sturdy near hind leg
    ell(52, 114, 17.6, 19.4, (nx, ny) => nx < -0.35 || ny > 0.5 ? 2 : ny < -0.2 ? 10 : 6);
    clawSet(60, 130, 1.2, 0.25);
    flushPart();

    // 4. Bulky near foreleg adjusting sharp ivory claws
    ell(93, 99 + breath * 0.4 + clawShift, 16.8, 24.2, (nx, ny) => {
      if (nx < -0.4 || ny > 0.5) return 2;
      return nx > 0.2 && ny < 0.2 ? 10 : 6;
    });
    clawSet(106, 119 + breath * 0.4 + clawShift, 1.5, 0.35);
    flushPart();

    // 5. Owl feathered collar ruff & head facing right
    ell(93, 58 - breath, 26.4, 25.4, (nx, ny) => {
      const feather = Math.sin(Math.atan2(ny, nx) * 7.0) * 0.12;
      if (Math.hypot(nx, ny) > 0.9 + feather && ny > 0.1) return 10;
      if (ny > 0.45) return 10;
      if (nx < -0.35) return 6;
      if (ny < -0.3 && nx > -0.1) return 16;
      return 14;
    });
    // Brow ear feather tufts flanking head
    for (let j = 0; j < 14; j++) {
      const p = j / 13;
      disc(80 - p * 10.6, 37 - breath - p * 13.6, 2.2, p > 0.55 ? 16 : 8);
      disc(104 - p * 3.0, 35 - breath - p * 13.6, 2.2, p > 0.55 ? 16 : 12);
    }
    flushPart();

    // 6. Hooked sharp golden owl beak & fierce eye facing right
    for (let dy = -6; dy <= 11; dy++) {
      const w = dy <= 0 ? 15 + dy : Math.max(2, 15 - dy * 1.45);
      for (let dx = 0; dx <= Math.round(w); dx++) {
        pset(114 + dx, 58 - breath + dy, dy > 2 ? 7 : dx < 7 ? 15 : 10);
      }
    }
    ell(104, 52 - breath, 5.2, 3.4, (nx, ny) => (nx > 0.15 && Math.abs(ny) < 0.45) ? 0 : ny < -0.3 ? 2 : 14);
    disc(102, 50 - breath, 1.4, 16);
    flushPart();

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return owlbear_mono;
},
function(){
const mandrake_mono = (() => {
  // 叫ぶマンドレイク　12fps・36コマ
  const S = 160;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pset(x, y, lvl) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    tmp[iy * S + ix] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }

  function flushPart() {
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), x1 = Math.min(S - 4, bx1 + 2);
    const y0 = Math.max(3, by0 - 2), y1 = Math.min(S - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i]) grid[i] = tmp[i];
        else if (
          tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2]
        ) grid[i] = 2;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      tmp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const lvl = fn(nx, ny, x, y);
          if (lvl >= 0) pset(x, y, lvl);
        }
      }
    }
  }

  function drawLeaf(bx, by, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const steps = Math.ceil(len * 1.15);
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const w = Math.sin(Math.pow(p, 0.72) * Math.PI) * wid;
      const wi = Math.ceil(w);
      for (let j = -wi; j <= wi; j++) {
        const px = bx + ca * p * len + nx * j;
        const py = by + sa * p * len + ny * j;
        let lvl = 10;
        if (Math.abs(j) < 1.1 && p < 0.85) lvl = 0;
        else if (j < 0 && p > 0.2 && p < 0.85) lvl = p > 0.55 ? 16 : 14;
        else if (j > 0.6 * w) lvl = 4;
        pset(px, py, lvl);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const scream = u < 0.72;
    const vibX = scream ? Math.sin(phase * 12) * 3.2 : 0;
    const vibY = scream ? Math.cos(phase * 12) * 1.7 : 0;
    const leafWhip = scream ? Math.sin(phase * 9) * 0.34 : Math.sin(phase * 2) * 0.08;
    grid.fill(0);
    tmp.fill(0);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;

    const cx = 79.0 + vibX;
    const by = 86.0 + vibY;

    // 1. 3 fresh crown leaves whipping wildly
    drawLeaf(cx - 4, by - 28, -2.25 + leafWhip, 40.0, 11.2);
    drawLeaf(cx + 4, by - 28, -0.88 - leafWhip, 40.0, 11.2);
    drawLeaf(cx, by - 30, -1.57 + leafWhip * 0.85, 45.0, 12.6);
    flushPart();

    // 2. Stubby raised waving root arms
    const armLift = scream ? Math.sin(phase * 9) * 5.4 : 0;
    for (let s = 0; s <= 14; s++) {
      const p = s / 14;
      const r = 6.0 * (1 - p * 0.45);
      ell(cx - 26 - p * 17, by + 4 - p * 13 + armLift, r, r, (_, ny) => ny < 0 ? 11 : 4);
      ell(cx + 26 + p * 17, by + 4 - p * 13 - armLift, r, r, (_, ny) => ny < 0 ? 11 : 4);
    }
    flushPart();

    // 3. Splayed root legs + whisker tendrils
    for (let s = 0; s <= 14; s++) {
      const p = s / 14;
      ell(cx - 11 - p * 13, by + 24 + p * 26, 8.2 * (1 - p * 0.55), 6.9, (nx) => nx < 0 ? 11 : 4);
      ell(cx + 11 + p * 13, by + 24 + p * 26, 8.2 * (1 - p * 0.55), 6.9, (nx) => nx < 0 ? 11 : 4);
    }
    for (let s = 1; s <= 14; s++) {
      pset(cx - 22 + Math.sin(s * 0.5 + phase * 4) * 1.5, by + 35 + s, s > 8 ? 2 : 7);
      pset(cx + 24 - Math.sin(s * 0.5 + phase * 4) * 1.5, by + 35 + s, s > 8 ? 2 : 7);
    }
    flushPart();

    // 4. Chunky bulbous brown root torso
    ell(cx, by + 2, 29.0, 34.5, (nx, ny) => {
      if (ny > 0.55 || nx > 0.48) return 3;
      if (Math.hypot(nx + 0.25, ny + 0.25) < 0.48) return 15;
      if (nx < -0.1 && ny < 0.2) return 11;
      if (Math.abs(ny - 0.1) < 0.08 && Math.abs(nx) > 0.55) return 2;
      return 7;
    });
    // Leafy stem collar rim
    ell(cx, by - 28, 13.4, 5.4, (_, ny) => ny < 0 ? 14 : 4);
    flushPart();

    // 5. Expressive wincing screaming face!
    if (scream) {
      // > < squeezed eyes
      for (let k = -4; k <= 0; k++) {
        pset(cx - 14 - k * 0.7, by - 9 - k * 0.7, 0); pset(cx - 14 - k * 0.7, by - 9 + k * 0.7, 0);
        pset(cx - 13 - k * 0.7, by - 9 - k * 0.7, 0); pset(cx - 13 - k * 0.7, by - 9 + k * 0.7, 0);
        pset(cx + 14 + k * 0.7, by - 9 - k * 0.7, 0); pset(cx + 14 + k * 0.7, by - 9 + k * 0.7, 0);
        pset(cx + 13 + k * 0.7, by - 9 - k * 0.7, 0); pset(cx + 13 + k * 0.7, by - 9 + k * 0.7, 0);
      }
      ell(cx, by + 9, 10.0, 11.2, (_, ny) => ny > 0.38 ? 13 : 0);
    } else {
      ell(cx - 11, by - 7, 2.0, 3.0, () => 0);
      ell(cx + 11, by - 7, 2.0, 3.0, () => 0);
      ell(cx, by + 9, 5.4, 3.2, () => 0);
    }
    flushPart();

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mandrake_mono;
},
function(){
const dryad_mono = (() => {
  // 森の精霊ドライアド　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pset(x, y, lvl) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    tmp[iy * S + ix] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }

  function flushPart() {
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), x1 = Math.min(S - 4, bx1 + 2);
    const y0 = Math.max(3, by0 - 2), y1 = Math.min(S - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i]) grid[i] = tmp[i];
        else if (
          tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2]
        ) grid[i] = 2;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      tmp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const lvl = fn(nx, ny, x, y);
          if (lvl >= 0) pset(x, y, lvl);
        }
      }
    }
  }

  function disc(cx, cy, r, lvl) {
    const r2 = r * r;
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) pset(x, y, lvl);
      }
    }
  }

  function seg(x0, y0, x1, y1, r, l0, l1) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 0.9));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      const x = x0 + (x1 - x0) * p;
      const y = y0 + (y1 - y0) * p;
      disc(x, y, r, l0);
      if (l1 >= 0) disc(x - 0.8, y - 0.8, Math.max(0.8, r * 0.48), l1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const sway = Math.sin(phase) * 5.2;
    const bob = Math.sin(phase * 2) * 1.7;
    const blink = (t === 30 || t === 31);
    grid.fill(0);
    tmp.fill(0);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;

    const cx = 80;

    // 1. Forked branch antlers crowned with fluttering leaves
    seg(cx - 4, 39 + bob, cx - 22, 22 + bob, 2.8, 3, 8);
    seg(cx - 15, 28 + bob, cx - 28, 30 + bob, 2.0, 3, 8);
    seg(cx + 6.5, 39 + bob, cx + 26, 22 + bob, 2.8, 3, 8);
    seg(cx + 17, 28 + bob, cx + 30, 32 + bob, 2.0, 3, 8);
    disc(cx - 24 + sway * 0.4, 20 + bob, 5.4, 13); disc(cx - 26 + sway * 0.4, 18 + bob, 2.0, 16);
    disc(cx - 30 + sway * 0.4, 30 + bob, 4.3, 10);
    disc(cx + 26 + sway * 0.4, 20 + bob, 5.6, 13); disc(cx + 24 + sway * 0.4, 18 + bob, 2.0, 16);
    disc(cx + 32 + sway * 0.4, 32 + bob, 4.5, 13);
    flushPart();

    // 2. Flowing long leaf hair behind back
    for (let y = Math.round(37 + bob); y <= Math.round(102 + bob); y++) {
      const v = (y - (37 + bob)) / 65;
      const hx = cx - 9 - v * 19 + Math.sin(phase + v * 2.4) * (2.6 + v * 5.4);
      const hw = 10.0 + Math.sin(v * Math.PI) * 7.6;
      ell(hx, y, hw, 4.8, (nx) => nx < -0.35 ? 3 : nx > 0.35 ? 12 : 7);
    }
    flushPart();

    // 3. Slender woody legs
    seg(cx - 4, 104, cx - 6.5, 134, 4.5, 3, 8);
    seg(cx + 6.5, 104, cx + 11, 134, 4.5, 7, 11);
    flushPart();

    // 4. Airy petal-hem skirt dress fluttering in breeze
    for (let y = Math.round(76 + bob); y <= Math.round(117 + bob); y++) {
      const v = (y - (76 + bob)) / 41;
      const drift = sway * v * 0.9;
      const hw = 10.8 + v * 20.5;
      for (let x = Math.round(cx - hw + drift); x <= Math.round(cx + hw + drift); x++) {
        const uD = (x - (cx + drift)) / hw;
        const petal = Math.abs(Math.sin(uD * Math.PI * 2.5)) * 7.0;
        if (v > 0.78 && y > 108 + bob + petal) continue;
        let lvl = 8;
        if (uD < -0.45) lvl = 3;
        else if (uD > 0.35 && v < 0.75) lvl = 13;
        else if (v < 0.25) lvl = 12;
        if (v > 0.8 && Math.abs(uD) < 0.25) lvl = 16;
        pset(x, y, lvl);
      }
    }
    disc(cx + 6.5, 82 + bob, 3.8, 16);
    flushPart();

    // 5. Slender bark-tan torso & gentle arm
    ell(cx, 69 + bob, 10.4, 13.4, (nx) => nx < -0.35 ? 4 : nx > 0.3 ? 13 : 9);
    seg(cx + 6.5, 65 + bob, cx + 19, 78 + bob + sway * 0.25, 3.4, 9, 14);
    flushPart();

    // 6. Serene face facing right with leafy bangs & blinking eye
    ell(cx + 2, 48 + bob, 13.4, 14.2, (nx, ny) => nx < -0.4 ? 5 : ny < -0.25 || nx > 0.3 ? 14 : 10);
    ell(cx - 2, 37 + bob, 14.6, 7.8, (nx) => nx > 0.2 ? 15 : nx > -0.3 ? 11 : 6);
    if (blink) {
      for (let x = 6; x <= 11; x++) pset(cx + x, 50 + bob, 0);
    } else {
      ell(cx + 9, 49 + bob, 2.0, 2.8, () => 0);
      pset(cx + 10, 48 + bob, 16);
    }
    flushPart();

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dryad_mono;
},
function(){
const gnoll_mono = (() => {
  // ハイエナ戦士ノール　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pset(x, y, lvl) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    tmp[iy * S + ix] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }

  function flushPart() {
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), x1 = Math.min(S - 4, bx1 + 2);
    const y0 = Math.max(3, by0 - 2), y1 = Math.min(S - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i]) grid[i] = tmp[i];
        else if (
          tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2]
        ) grid[i] = 2;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      tmp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const lvl = fn(nx, ny, x, y);
          if (lvl >= 0) pset(x, y, lvl);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, r, fn) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 0.9));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      const x = x0 + (x1 - x0) * p;
      const y = y0 + (y1 - y0) * p;
      ell(x, y, r, r, typeof fn === "function" ? fn : () => fn);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const pant = Math.sin(phase * 3) * 3.2;
    const weapTilt = Math.sin(phase * 2) * 3.9;
    grid.fill(0);
    tmp.fill(0);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;

    // 1. Far digitigrade leg + shaggy tail
    seg(47, 99, 32, 91 + pant * 0.4, 6.5, 2);
    seg(56, 99, 47, 117, 9.0, 2);
    seg(47, 117, 52, 134, 6.9, 2);
    seg(52, 134, 60, 136, 5.4, 2);
    flushPart();

    // 2. Hunched spotted hyena torso + bristled dorsal mane + ragged leather armor
    ell(67, 80 - pant * 0.5, 28.0, 26.4 + pant * 0.3, (nx, ny, x, y) => {
      const sp = ((Math.round(x * 0.22) + Math.round(y * 0.22)) % 3 === 0) && (x % 9 < 5) && (y % 9 < 5);
      if (ny < -0.55) return 2;
      if (sp && ny > -0.3) return 2;
      if (nx < -0.45 || ny > 0.5) return 3;
      return nx > 0.25 && ny < 0.2 ? 12 : 8;
    });
    seg(52, 65 - pant * 0.5, 82, 93 - pant * 0.5, 5.4, (_, ny) => ny < 0 ? 7 : 2);
    ell(67, 102, 24.8, 9.8, (nx, ny) => (ny > 0.3 || ((Math.round(nx * 5) & 1) === 0)) ? 2 : 7);
    flushPart();

    // 3. Sturdy near digitigrade leg
    seg(73, 102, 82, 117, 9.8, (nx) => nx < -0.3 ? 3 : nx > 0.35 ? 12 : 8);
    seg(82, 117, 76, 134, 7.6, (nx) => nx < -0.3 ? 3 : 8);
    seg(76, 134, 89, 136, 5.6, 8);
    flushPart();

    // 4. Huge jagged notched iron cleaver
    const hx = 93, hy = 86 + weapTilt * 0.5;
    seg(hx - 4, hy + 11, hx + 24, hy - 30 + weapTilt, 3.0, 3);
    for (let j = 0; j <= 42; j++) {
      const p = j / 42;
      const bx = hx + 15 + p * 17.2;
      const by = hy - 11 - p * 39.0 + weapTilt;
      const wid = 9.0 + p * 8.2;
      const notch = ((j >= 12 && j <= 15) || (j >= 27 && j <= 30)) ? -4.0 : 0;
      const d0 = -Math.round(wid * 0.6);
      const d1 = Math.round(wid + notch);
      for (let d = d0; d <= d1; d++) {
        let lvl = 9;
        if (d < -wid * 0.2) lvl = 4;
        else if (d >= wid + notch - 2.6) lvl = 16;
        pset(bx + d * 0.85, by + d * 0.45, lvl);
        pset(bx + d * 0.85 + 0.5, by + d * 0.45 + 0.5, lvl);
      }
    }
    flushPart();

    // 5. Muscular near arm clutching handle
    seg(73, 71 - pant * 0.4, hx, hy, 8.2, (nx, ny) => ny < -0.2 ? 12 : nx < -0.3 ? 3 : 8);
    flushPart();

    // 6. Fierce snarling hyena head facing right with sharp fangs!
    for (let j = 0; j <= 10; j++) {
      const w = Math.max(1.2, 6.9 - j * 0.58);
      ell(76 - j * 0.45, 39 - pant - j * 1.5, w, 2.8, () => j > 6 ? 2 : 8);
      ell(91 + j * 0.15, 39 - pant - j * 1.5, w, 2.8, () => j > 6 ? 2 : 12);
    }
    ell(84, 52 - pant, 19.0, 16.4, (nx, ny) => ny < -0.35 ? 12 : nx < -0.45 ? 3 : 8);
    ell(104, 54 - pant, 13.4, 8.6, (nx, ny) => ny > 0.35 ? 3 : nx > 0.5 ? 2 : 12);
    // Snarling open mouth gap & sharp white fangs
    ell(104, 59 - pant, 9.5, 2.4, () => 0);
    for (const fx of [98, 104, 110]) {
      pset(fx, 57 - pant, 16); pset(fx, 58 - pant, 16); pset(fx + 1, 57 - pant, 16);
    }
    pset(102, 60 - pant, 16); pset(103, 60 - pant, 16);
    // Dark snout nose & fierce eye
    ell(115, 51 - pant, 2.2, 2.0, () => 0);
    ell(94, 48 - pant, 3.0, 2.2, () => 16);
    pset(95, 48 - pant, 0);
    flushPart();

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gnoll_mono;
},
function(){
const satyr_mono = (() => {
  // 角笛のサテュロス　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pset(x, y, lvl) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    tmp[iy * S + ix] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }

  function flushPart() {
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), x1 = Math.min(S - 4, bx1 + 2);
    const y0 = Math.max(3, by0 - 2), y1 = Math.min(S - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i]) grid[i] = tmp[i];
        else if (
          tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2]
        ) grid[i] = 2;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      tmp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const lvl = fn(nx, ny, x, y);
          if (lvl >= 0) pset(x, y, lvl);
        }
      }
    }
  }

  function disc(cx, cy, r, lvl) {
    const r2 = r * r;
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) pset(x, y, lvl);
      }
    }
  }

  function seg(x0, y0, x1, y1, r, l0, l1) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 0.9));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      const x = x0 + (x1 - x0) * p;
      const y = y0 + (y1 - y0) * p;
      disc(x, y, r, l0);
      if (l1 >= 0) disc(x - 0.8, y - 0.8, Math.max(0.8, r * 0.48), l1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const bob = Math.abs(Math.sin(phase * 2)) * 4.3;
    const tap = Math.max(0, Math.sin(phase * 4)) * 6.5;
    grid.fill(0);
    tmp.fill(0);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;

    const cx = 73.5;

    // 1. Far shaggy goat leg & cloven hoof
    seg(cx - 9, 91 - bob * 0.5, cx - 15, 112 - bob * 0.3, 8.6, 2, 5);
    seg(cx - 15, 112 - bob * 0.3, cx - 11, 132, 5.4, 2, 5);
    ell(cx - 6.5, 134, 6.5, 3.9, () => 0);
    flushPart();

    // 2. Near shaggy goat leg tapping hoof + cute tail
    seg(cx + 4, 91 - bob * 0.5, cx + 13, 110 - bob * 0.3 - tap * 0.4, 9.2, 5, 10);
    seg(cx + 13, 110 - bob * 0.3 - tap * 0.4, cx + 8.6, 130 - tap, 5.8, 5, 10);
    ell(cx + 15, 132 - tap, 6.9, 4.1, (_, ny) => ny < 0 ? 9 : 0);
    disc(cx - 19, 95 - bob * 0.5, 4.8, 8);
    flushPart();

    // 3. Human upper torso & woodland shoulder sash
    ell(cx, 76 - bob, 15.2, 19.0, (nx) => nx < -0.3 ? 10 : 15);
    seg(cx - 13, 60 - bob, cx + 13, 86 - bob, 5.0, 4, 11);
    flushPart();

    // 4. Twin curled ribbed goat horns
    for (let k = 0; k < 2; k++) {
      const offX = k === 0 ? -6.5 : 8.6;
      const offY = k === 0 ? -2.2 : 0;
      for (let i = 0; i <= 20; i++) {
        const p = i / 20;
        const a = -1.2 - p * 3.1;
        const hx = cx + offX - p * 15.2 + Math.cos(a) * 11.2;
        const hy = 32 - bob + offY + Math.sin(a) * 11.2;
        disc(hx, hy, Math.max(1.6, 4.8 * (1 - p * 0.5)), (i & 3) === 0 ? 4 : (p > 0.6 ? 10 : 15));
      }
    }
    flushPart();

    // 5. Head facing right with tousled hair, pointed ear, smiling closed eye
    ell(cx + 2, 48 - bob, 14.6, 14.2, (nx) => nx < -0.3 ? 10 : 15);
    ell(cx - 4, 37 - bob, 15.6, 8.2, (nx) => nx < -0.2 ? 3 : nx > 0.3 ? 10 : 6);
    seg(cx - 11, 48 - bob, cx - 22, 43 - bob, 3.2, 10, 15);
    for (let x = 8; x <= 13; x++) pset(cx + x, 46 - bob, 0);
    flushPart();

    // 6. Wooden horizontal flute held to lips + arms
    seg(cx + 11, 54 - bob, cx + 45, 54 - bob, 3.0, 9, 15);
    for (const fx of [24, 32, 39]) disc(cx + fx, 54 - bob, 1.2, 0);
    seg(cx + 6.5, 65 - bob, cx + 22, 56 - bob, 3.8, 10, 15);
    seg(cx - 2, 67 - bob, cx + 30, 56 - bob, 3.8, 12, 16);
    flushPart();

    // 7. Single floating music light mote rising from flute
    const mx = cx + 43 + Math.sin(u * TAU) * 6.5;
    const my = 48 - u * 26;
    disc(mx, my, 3.5, 13);
    disc(mx, my, 1.8, 16);
    flushPart();

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return satyr_mono;
},
function(){
const lamia_mono = (() => {
  // 蛇女のラミア　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pset(x, y, lvl) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    tmp[iy * S + ix] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }

  function flushPart() {
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), x1 = Math.min(S - 4, bx1 + 2);
    const y0 = Math.max(3, by0 - 2), y1 = Math.min(S - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i]) grid[i] = tmp[i];
        else if (
          tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2]
        ) grid[i] = 2;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      tmp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const lvl = fn(nx, ny, x, y);
          if (lvl >= 0) pset(x, y, lvl);
        }
      }
    }
  }

  function disc(cx, cy, r, lvl) {
    const r2 = r * r;
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) pset(x, y, lvl);
      }
    }
  }

  function seg(x0, y0, x1, y1, r, l0, l1) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 0.9));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      const x = x0 + (x1 - x0) * p;
      const y = y0 + (y1 - y0) * p;
      disc(x, y, r, l0);
      if (l1 >= 0) disc(x - 0.8, y - 0.8, Math.max(0.8, r * 0.48), l1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const sway = Math.sin(phase) * 4.8;
    const blink = (t === 32 || t === 33);
    grid.fill(0);
    tmp.fill(0);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;

    // 1. Long glossy giant snake tail coiling in S-wave across base
    for (let i = 0; i <= 85; i++) {
      const p = i / 85;
      const x = 91 - p * 73 + Math.sin(p * 6.5 - phase * 2) * 6.5 * p;
      const y = 80 + Math.pow(p, 0.72) * 49 + Math.cos(p * 5.2 - phase * 2) * 7.8 * (0.3 + 0.7 * p);
      const r = 16.4 * (1 - p * 0.72);
      ell(x + sway * (1 - p) * 0.4, y, r, r * 0.85, (nx, ny) => {
        if (ny > 0.35) return 2;
        if (nx > 0.25 && ny > -0.2 && p < 0.7) return (i % 4 < 2) ? 16 : 12;
        if (ny < -0.45 && p < 0.85) return 14;
        return 7;
      });
    }
    flushPart();

    const ux = 93 + sway;
    const uy = 52;

    // 2. Flowing long hair cascading behind shoulders
    for (let y = Math.round(uy - 17); y <= Math.round(uy + 30); y++) {
      const v = (y - (uy - 17)) / 47;
      ell(ux - 11 - v * 11 + Math.sin(phase + v * 2.0) * 3.0, y, 11.2, 5.4, (nx) => nx < -0.3 ? 2 : nx > 0.3 ? 10 : 5);
    }
    flushPart();

    // 3. Human upper torso with ornate bodice & bright waist girdle
    ell(ux, uy + 24, 12.6, 16.4, (nx, ny) => {
      if (ny > 0.55) return 16;
      if (ny > -0.2 && ny < 0.4) return nx > 0.25 ? 11 : nx < -0.35 ? 2 : 5;
      return nx < -0.3 ? 10 : 15;
    });
    seg(ux + 8.6, uy + 13, ux + 22, uy + 26, 3.8, 10, 15);
    disc(ux + 17, uy + 22, 3.5, 16);
    seg(ux - 6.5, uy + 15, ux - 19, uy + 32, 4.1, 12, 16);
    disc(ux - 15, uy + 28, 3.5, 16);
    flushPart();

    // 4. Serene head facing right with bangs, circlet, & blinking eye
    ell(ux + 2, uy - 2, 13.4, 14.2, (nx) => nx < -0.35 ? 10 : 15);
    ell(ux - 2, uy - 13, 15.2, 7.8, (nx) => nx > 0.25 ? 11 : nx < -0.3 ? 2 : 5);
    for (let x = -7; x <= 11; x++) pset(ux + x, uy - 11, 16);
    if (blink) {
      for (let x = 6; x <= 11; x++) pset(ux + x, uy, 0);
    } else {
      ell(ux + 9, uy - 1, 2.0, 2.8, () => 0);
      pset(ux + 10, uy - 2, 16);
    }
    flushPart();

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lamia_mono;
},
function(){
const siren_mono = (() => {
  // 歌うセイレーン　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pset(x, y, lvl) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    tmp[iy * S + ix] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }

  function flushPart() {
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), x1 = Math.min(S - 4, bx1 + 2);
    const y0 = Math.max(3, by0 - 2), y1 = Math.min(S - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i]) grid[i] = tmp[i];
        else if (
          tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2]
        ) grid[i] = 2;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      tmp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const lvl = fn(nx, ny, x, y);
          if (lvl >= 0) pset(x, y, lvl);
        }
      }
    }
  }

  function disc(cx, cy, r, lvl) {
    const r2 = r * r;
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) pset(x, y, lvl);
      }
    }
  }

  function seg(x0, y0, x1, y1, r, l0, l1) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 0.9));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      const x = x0 + (x1 - x0) * p;
      const y = y0 + (y1 - y0) * p;
      disc(x, y, r, l0);
      if (l1 >= 0) disc(x - 0.8, y - 0.8, Math.max(0.8, r * 0.48), l1);
    }
  }

  function drawWing(bx, by, dirX, flap) {
    for (let f = 0; f < 5; f++) {
      const p = f / 4;
      const len = 52 - f * 5.4;
      const ang = (dirX < 0 ? Math.PI : 0) + (dirX < 0 ? (0.48 - p * 0.85) : (-0.48 + p * 0.85)) + flap * (dirX < 0 ? 1 : -1);
      const steps = Math.ceil(len * 0.65);
      for (let i = 0; i <= steps; i++) {
        const q = i / steps;
        const wx = bx + Math.cos(ang) * (q * len);
        const wy = by + Math.sin(ang) * (q * len) - Math.sin(q * Math.PI) * 6.5;
        const w = (7.4 - f * 0.76) * (1 - q * 0.48);
        const lvl = q > 0.72 ? 16 : f === 0 ? 13 : q < 0.35 ? 3 : 8;
        disc(wx, wy, Math.max(1.2, w), lvl);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const flap = Math.sin(phase * 2) * 0.28;
    const bob = Math.sin(phase * 2 - 0.5) * 5.4;
    grid.fill(0);
    tmp.fill(0);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;

    const cx = 78;

    // 1. Pair of sweeping feathered sea-bird wings
    drawWing(cx + 4, 67 + bob, 1, flap);
    flushPart();
    drawWing(cx - 4, 67 + bob, -1, flap);
    flushPart();

    // 2. Flowing long hair behind back
    for (let y = Math.round(39 + bob); y <= Math.round(112 + bob); y++) {
      const v = (y - (39 + bob)) / 73;
      ell(cx - 9 - v * 19 + Math.sin(phase + v * 2.5) * 3.9, y, 10.4 + Math.sin(v * Math.PI) * 6.0, 4.8, (nx) => nx < -0.35 ? 3 : nx > 0.35 ? 11 : 7);
    }
    flushPart();

    // 3. Hovering slender legs
    seg(cx - 4, 102 + bob, cx - 11, 127 + bob, 3.8, 10, 15);
    seg(cx + 4, 102 + bob, cx + 2, 131 + bob, 4.1, 12, 16);
    flushPart();

    // 4. Feathered scalloped sea-witch dress
    for (let y = Math.round(76 + bob); y <= Math.round(110 + bob); y++) {
      const v = (y - (76 + bob)) / 34;
      const hw = 10.0 + v * 17.6;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const uD = (x - cx) / hw;
        const notch = Math.abs(Math.sin(uD * Math.PI * 3)) * 5.4;
        if (v > 0.78 && y > 104 + bob + notch) continue;
        pset(x, y, v > 0.72 ? 16 : uD > 0.3 ? 12 : 6);
      }
    }
    flushPart();

    // 5. Graceful upper torso & raised singing arm
    ell(cx, 69 + bob, 10.0, 12.6, (nx) => nx < -0.3 ? 10 : 15);
    seg(cx + 6.5, 63 + bob, cx + 22, 73 + bob, 3.4, 12, 16);
    flushPart();

    // 6. Head facing right with white feather head crest & singing lips
    ell(cx + 2, 45 + bob, 13.0, 13.8, (nx) => nx < -0.35 ? 10 : 15);
    ell(cx - 2, 35 + bob, 14.0, 7.8, (nx) => nx > 0.2 ? 12 : nx < -0.3 ? 3 : 7);
    for (let j = 0; j < 10; j++) {
      disc(cx - 4 - j * 1.7, 30 + bob - j * 0.9, Math.max(1.4, 4.8 - j * 0.3), 16);
    }
    for (let x = 7; x <= 12; x++) pset(cx + x, 45 + bob, 0);
    disc(cx + 11, 52 + bob, 1.5, 0);
    flushPart();

    // 7. Three pale tiny singing light motes floating up from lips
    for (let i = 0; i < 3; i++) {
      const mp = (u + i * 0.33) % 1;
      const mx = cx + 24 + mp * 26 + Math.sin(mp * TAU + i) * 3.4;
      const my = 52 + bob - mp * 32;
      disc(mx, my, 2.8, 13);
      disc(mx, my, 1.4, 16);
    }
    flushPart();

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return siren_mono;
},
function(){
const grimreaper_mono = (() => {
  // 大鎌の死神リーパー　12fps・48コマ
  const S = 160;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px32 = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const grid = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pset(x, y, lvl) {
    const ix = (x + 0.5) | 0, iy = (y + 0.5) | 0;
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    tmp[iy * S + ix] = BAYER[(iy & 3) * 4 + (ix & 3)] < lvl ? 1 : 2;
    if (ix < bx0) bx0 = ix;
    if (ix > bx1) bx1 = ix;
    if (iy < by0) by0 = iy;
    if (iy > by1) by1 = iy;
  }

  function flushPart() {
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), x1 = Math.min(S - 4, bx1 + 2);
    const y0 = Math.max(3, by0 - 2), y1 = Math.min(S - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (tmp[i]) grid[i] = tmp[i];
        else if (
          tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S] ||
          tmp[i - S - 1] || tmp[i - S + 1] || tmp[i + S - 1] || tmp[i + S + 1] ||
          tmp[i - 2] || tmp[i + 2] || tmp[i - S * 2] || tmp[i + S * 2]
        ) grid[i] = 2;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(S - 1, by1); y++) {
      tmp.fill(0, y * S + Math.max(0, bx0), y * S + Math.min(S - 1, bx1) + 1);
    }
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
  }

  function ell(cx, cy, rx, ry, fn) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1.0) {
          const lvl = fn(nx, ny, x, y);
          if (lvl >= 0) pset(x, y, lvl);
        }
      }
    }
  }

  function disc(cx, cy, r, lvl) {
    const r2 = r * r;
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) pset(x, y, lvl);
      }
    }
  }

  function seg(x0, y0, x1, y1, r, l0, l1) {
    const d = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 0.9));
    for (let i = 0; i <= d; i++) {
      const p = i / d;
      const x = x0 + (x1 - x0) * p;
      const y = y0 + (y1 - y0) * p;
      disc(x, y, r, l0);
      if (l1 >= 0) disc(x - 0.8, y - 0.8, Math.max(0.8, r * 0.48), l1);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * TAU;
    const bob = Math.sin(phase) * 5.2;
    const glintPos = u * 1.6 - 0.2;
    grid.fill(0);
    tmp.fill(0);
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;

    const cx = 67.0;

    // 1. Long wooden scythe shaft rising diagonally up-right + gleaming curved silver blade
    const shX0 = 32, shY0 = 125 + bob * 0.4;
    const shX1 = 106, shY1 = 32 + bob;
    seg(shX0, shY0, shX1, shY1, 3.0, 3, 9);

    for (let i = 0; i <= 88; i++) {
      const p = i / 88;
      const bx = shX1 + Math.sin(p * Math.PI * 0.72) * 35.6 - p * 9.8;
      const by = shY1 - 4 + p * 56.0 - Math.sin(p * Math.PI * 0.85) * 14.0;
      const w = (1 - Math.pow(p, 1.25)) * 10.0 + 1.4;
      const glint = Math.abs(p - glintPos) < 0.14;
      disc(bx, by, w, 4);
      if (w > 2.2) disc(bx - 1.3, by + 0.7, w * 0.74, glint ? 16 : 11);
      if (w > 3.0 && p < 0.90) disc(bx - 2.4, by + 1.3, w * 0.42, 16);
    }
    if (glintPos > 0.1 && glintPos < 0.9) {
      const gp = glintPos;
      const gx = shX1 + Math.sin(gp * Math.PI * 0.72) * 35.6 - gp * 9.8;
      const gy = shY1 - 4 + gp * 56.0 - Math.sin(gp * Math.PI * 0.85) * 14.0;
      for (let k = -7; k <= 7; k++) {
        pset(gx + k, gy, 16); pset(gx, gy + k, 16);
      }
    }
    flushPart();

    // 2. Flowing jet-black hooded cloak with crisp bright drapery folds
    for (let y = Math.round(54 + bob); y <= Math.round(134 + bob); y++) {
      const v = (y - (54 + bob)) / 80;
      const sway = Math.sin(phase + v * 2.2) * (2.6 + v * 6.5);
      const hw = 19.5 + v * 27.0;
      const xL = Math.round(cx - hw + sway * 0.6);
      const xR = Math.round(cx + hw + sway * 0.6);
      for (let x = xL; x <= xR; x++) {
        const uR = (x - (xL + xR) * 0.5) / hw;
        const tat = Math.sin(uR * 9.0 + phase * 2) * 7.6;
        if (v > 0.84 && y > 125 + bob + tat) continue;
        const fold = Math.sin(uR * 5.0) * 0.5 + 0.5;
        let lvl = 3;
        if (uR < -0.45 || fold < 0.30) lvl = 1;
        else if (uR > 0.55 && fold > 0.5) lvl = 10;
        else if (fold > 0.82) lvl = 7;
        if (v > 0.75 && fold < 0.35) lvl = 1;
        pset(x, y, lvl);
      }
    }
    flushPart();

    // 3. Large sweeping pointed hood overhanging deep void cavity
    ell(cx, 43 + bob, 22.8, 24.2, (nx, ny) => {
      if (nx > 0.25 && ny > -0.25 && ny < 0.75) return 0;
      if (nx < -0.45 || ny > 0.55) return 1;
      if (ny < -0.45 && nx > -0.2) return 10;
      return 3;
    });
    seg(cx - 11, 28 + bob, cx - 35, 37 + bob + Math.sin(phase) * 3.0, 8.2, 1, 5);
    flushPart();

    // 4. Crisp pale ivory skull face peeking from darkness facing right
    ell(cx + 7.6, 48 + bob, 11.2, 11.6, (nx, ny) => {
      if (ny > 0.6 && nx < 0.0) return 9;
      return ny < -0.35 || nx > 0.25 ? 16 : 15;
    });
    ell(cx + 12, 46.5 + bob, 3.0, 3.2, () => 0);
    disc(cx + 16, 52 + bob, 1.3, 0);
    pset(cx + 11, 56 + bob, 0); pset(cx + 15, 56 + bob, 0);
    pset(cx + 11, 57 + bob, 0); pset(cx + 15, 57 + bob, 0);
    flushPart();

    // 5. Cloaked sleeves & bony white skeletal hands gripping shaft
    seg(cx + 6.5, 76 + bob, cx + 17, 69 + bob, 8.6, 1, 5);
    disc(cx + 17, 67 + bob, 5.4, 15); disc(cx + 19, 65 + bob, 2.2, 16);
    seg(cx - 8.6, 82 + bob, cx - 17, 99 + bob, 8.2, 1, 5);
    disc(cx - 15, 99 + bob, 5.2, 15); disc(cx - 13, 97 + bob, 2.2, 16);
    flushPart();

    for (let i = 0; i < S * S; i++) {
      const v = grid[i];
      px32[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return grimreaper_mono;
}
]);
