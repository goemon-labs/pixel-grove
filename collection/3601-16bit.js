window.pixelBatch("3601-16bit",[
function(){
const plasticmodelkit_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[30,22,44],
    [24,62,138],[46,114,218],[96,174,248],[194,232,255],
    [136,26,48],[220,48,68],[255,114,116],[255,204,202],
    [146,158,186],[206,216,236],[242,246,255],[255,255,255],
    [172,118,22],[250,198,46],[255,240,148],
    [54,64,92],[98,112,148],[154,172,204]
  ];
  const srcW = 58, srcH = 54;
  const src = new Uint8Array(srcW * srcH);
  const sset = (x, y, c) => {
    if (x >= 0 && x < srcW && y >= 0 && y < srcH) src[y * srcW + x] = c;
  };
  const srect = (x0, y0, w, h, c) => {
    for (let y = y0; y < y0 + h; y++)
      for (let x = x0; x < x0 + w; x++) sset(x, y, c);
  };
  const sbox = (x0, y0, w, h, hi, mid, lo) => {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        let c = mid;
        if (y === y0 || x === x0) c = hi;
        else if (y === y0 + h - 1 || x === x0 + w - 1) c = lo;
        sset(x, y, c);
      }
    }
  };
  const scirc = (cx, cy, r, hi, mid, lo) => {
    for (let y = cy - r; y <= cy + r; y++)
      for (let x = cx - r; x <= cx + r; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r + 0.3) {
          sset(x, y, (dx + dy < -r * 0.4) ? hi : (dx + dy > r * 0.6) ? lo : mid);
        }
      }
  };
  // Build static sprue layout
  // Outer blue runner frame
  for (let y = 0; y < srcH; y++) {
    for (let x = 0; x < srcW; x++) {
      const corner = (x < 2 || x > srcW - 3) && (y < 2 || y > srcH - 3);
      if (corner) continue;
      const inFrame = x < 4 || x >= srcW - 4 || y < 4 || y >= srcH - 4;
      if (inFrame) {
        let c = 3;
        if (x === 0 || y === 0 || x === srcW - 4 || y === srcH - 4) c = 4;
        if (x === 1 && y === 1) c = 5;
        if (x === 3 || y === 3 || x === srcW - 1 || y === srcH - 1) c = 2;
        sset(x, y, c);
      }
    }
  }
  // Inner horizontal & vertical blue runner bars
  srect(4, 24, srcW - 8, 3, 3);
  srect(4, 24, srcW - 8, 1, 4);
  srect(4, 26, srcW - 8, 1, 2);
  srect(27, 4, 3, srcH - 8, 3);
  srect(27, 4, 1, srcH - 8, 4);
  srect(29, 4, 1, srcH - 8, 2);

  // Connecting blue gates (top row)
  srect(14, 4, 2, 4, 3);
  srect(23, 13, 4, 2, 3);
  srect(4, 13, 5, 2, 3);
  srect(14, 21, 2, 3, 3);
  srect(41, 4, 2, 4, 3);
  srect(30, 14, 5, 2, 3);
  srect(49, 14, 5, 2, 3);
  srect(41, 20, 2, 4, 3);

  // Top-left: White robot head with yellow V-fin & blue eyes
  sbox(9, 8, 14, 13, 13, 12, 10);
  srect(12, 6, 8, 3, 12);
  srect(13, 6, 6, 1, 13);
  // Crest & yellow V-fin
  srect(15, 7, 2, 3, 7);
  srect(14, 9, 4, 2, 15);
  srect(10, 7, 4, 2, 15);
  srect(18, 7, 4, 2, 15);
  srect(10, 7, 2, 1, 16);
  srect(20, 7, 2, 1, 16);
  // Visor & eyes
  srect(11, 12, 10, 3, 17);
  srect(12, 13, 3, 1, 4);
  srect(17, 13, 3, 1, 4);
  // Chin & face vents
  srect(14, 17, 4, 2, 11);
  srect(15, 19, 2, 2, 7);
  srect(11, 16, 2, 2, 10);
  srect(19, 16, 2, 2, 10);

  // Top-right: Red chest armor plate with yellow vents & cockpit hatch
  sbox(34, 8, 16, 12, 8, 7, 6);
  srect(39, 8, 6, 12, 3);
  srect(40, 9, 4, 10, 4);
  srect(41, 12, 2, 4, 15);
  srect(40, 18, 4, 2, 17);
  // Yellow chest vents
  sbox(36, 12, 3, 5, 16, 15, 14);
  sbox(45, 12, 3, 5, 16, 15, 14);
  srect(34, 8, 2, 2, 9);
  srect(48, 8, 2, 2, 6);
  // Collar pieces flanking
  srect(36, 6, 3, 2, 12);
  srect(45, 6, 3, 2, 12);

  // Bottom-left gates
  srect(4, 34, 4, 2, 3);
  srect(15, 27, 2, 3, 3);
  srect(15, 42, 2, 2, 3);
  srect(22, 34, 5, 2, 3);
  srect(11, 43, 2, 7, 3);
  srect(19, 43, 2, 7, 3);
  // Bottom-left: Two white shoulder/leg armor plates + red foot pieces
  sbox(7, 30, 8, 11, 13, 12, 10);
  srect(8, 32, 6, 2, 11);
  srect(9, 36, 4, 3, 18);
  sbox(17, 30, 8, 11, 13, 12, 10);
  srect(18, 32, 6, 2, 11);
  srect(19, 36, 4, 3, 18);
  // Small red feet blocks
  sbox(7, 44, 7, 6, 8, 7, 6);
  srect(8, 45, 5, 1, 9);
  sbox(17, 44, 7, 6, 8, 7, 6);
  srect(18, 45, 5, 1, 9);

  // Bottom-right gates
  srect(30, 35, 4, 2, 3);
  srect(44, 27, 2, 4, 3);
  srect(44, 45, 2, 5, 3);
  srect(37, 41, 2, 9, 3);
  srect(49, 37, 5, 2, 3);
  // Bottom-right: Red shield with white cross + gray joint rings
  sbox(33, 30, 9, 15, 8, 7, 6);
  srect(34, 31, 7, 2, 9);
  srect(34, 33, 7, 10, 7);
  srect(36, 34, 3, 7, 12);
  srect(35, 36, 5, 2, 12);
  srect(37, 35, 1, 5, 13);
  // Metallic round joint caps
  scirc(47, 34, 3, 19, 18, 17);
  sset(47, 34, 17);
  scirc(47, 44, 3, 19, 18, 17);
  sset(47, 44, 17);

  // Gloss mask marks plastic parts (red, white, yellow)
  const isPart = new Uint8Array(srcW * srcH);
  for (let i = 0; i < srcW * srcH; i++) {
    const c = src[i];
    if (c >= 6 && c <= 16) isPart[i] = 1;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ang = Math.sin(u * Math.PI * 2) * 0.085;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const sheenPos = Math.sin(u * Math.PI * 2) * 38;
    const cx = (srcW - 1) * 0.5, cy = (srcH - 1) * 0.5;
    const dxC = 36.5, dyC = 36.5;

    grid.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const ry = y - dyC;
      for (let x = 2; x < S - 2; x++) {
        const rx = x - dxC;
        const sx = Math.round(rx * ca + ry * sa + cx);
        const sy = Math.round(-rx * sa + ry * ca + cy);
        if (sx < 0 || sx >= srcW || sy < 0 || sy >= srcH) continue;
        const si = sy * srcW + sx;
        let c = src[si];
        if (!c) continue;
        if (isPart[si]) {
          const d = Math.abs((sx + sy * 0.9 - 52) - sheenPos);
          if (d < 3.6) c = 13;
          else if (d < 6.0 && (c === 7 || c === 8)) c = 9;
          else if (d < 6.0 && (c === 11 || c === 12)) c = 13;
        }
        grid[y * S + x] = c;
      }
    }
    // Crisp dark silhouette outline + subtle inner ink around parts
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plasticmodelkit_16bit;
},
function(){
const dollhouse_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[34,20,38],
    [130,28,36],[196,46,52],[238,88,80],[255,152,132],
    [146,118,96],[208,184,152],[242,228,198],[255,248,232],
    [82,46,32],[136,80,46],[186,124,72],[226,176,116],
    [60,118,162],[118,186,232],[204,238,255],
    [194,106,30],[250,178,52],[255,228,128],[255,250,204],
    [64,126,76],[112,182,110],
    [186,78,126],[238,136,176],
    [112,96,124],[164,148,176]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const rect = (x0, y0, x1, y1, c) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) px(x, y, c);
  };
  const circ = (cx, cy, r, c) => {
    for (let y = cy - r; y <= cy + r; y++)
      for (let x = cx - r; x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) px(x, y, c);
  };
  const drawWin = (x0, y0, x1, y1) => {
    rect(x0 - 1, y0 - 1, x1 + 1, y1 + 1, 1);
    rect(x0, y0, x1, y1, 15);
    const xm = (x0 + x1) >> 1, ym = (y0 + y1) >> 1;
    rect(x0, y0, x0 + 2, ym - 1, 16);
    px(x0 + 1, ym + 1, 16);
    rect(x0, ym, x1, ym, 13);
    rect(xm, y0, xm, y1, 13);
    rect(x0 - 1, y1 + 1, x1 + 1, y1 + 1, 12);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Smooth warm lamp breathing cycle: bright -> warm -> dim -> off -> dim -> warm -> bright
    const wave = Math.sin((t / N) * Math.PI * 2) * 0.5 + 0.5;
    const glow = wave > 0.72 ? 3 : wave > 0.48 ? 2 : wave > 0.28 ? 1 : 0;

    grid.fill(0);
    // Chimney
    rect(48, 12, 54, 24, 3);
    rect(49, 13, 51, 22, 4);
    rect(53, 13, 54, 23, 2);
    rect(47, 11, 55, 13, 2);
    rect(48, 11, 53, 12, 4);

    // Outer house wooden shell (cream wall sides & base)
    rect(14, 28, 59, 64, 1);
    rect(15, 29, 58, 63, 11);
    // Side walls shading
    rect(15, 29, 17, 63, 12);
    rect(15, 29, 15, 63, 13);
    rect(56, 29, 58, 63, 10);
    // Base trim board
    rect(12, 62, 61, 65, 11);
    rect(13, 62, 60, 62, 13);
    rect(13, 65, 60, 65, 10);

    // Four interior rooms!
    // Top-left bedroom (x 18..35, y 30..44)
    rect(18, 30, 35, 44, 8);
    rect(18, 30, 35, 32, 7);
    rect(18, 30, 20, 44, 7);
    rect(18, 43, 35, 44, 12); // wooden floor
    rect(18, 43, 35, 43, 13);
    // Top-right lamp room (x 38..55, y 30..44)
    const wallBase = glow >= 2 ? 19 : glow === 1 ? 9 : 7;
    const wallSide = glow === 3 ? 19 : glow === 2 ? 18 : glow === 1 ? 8 : 6;
    rect(38, 30, 55, 44, wallBase);
    rect(38, 30, 55, 32, wallSide);
    rect(53, 30, 55, 44, wallSide);
    if (glow >= 2) {
      for (let y = 32; y <= 42; y++) {
        for (let x = 40; x <= 53; x++) {
          const d = Math.hypot(x - 46.5, y - 35.5);
          if (d < (glow === 3 ? 5.8 : 4.0)) px(x, y, 20);
          else if (d < (glow === 3 ? 9.2 : 6.8)) px(x, y, 19);
        }
      }
    }
    rect(38, 43, 55, 44, glow >= 2 ? 13 : 12);
    rect(38, 43, 55, 43, glow >= 2 ? 18 : 13);

    // Bottom-left living room (x 18..35, y 47..61)
    rect(18, 47, 35, 61, 8);
    rect(18, 47, 35, 49, 7);
    rect(18, 47, 20, 61, 7);
    rect(18, 60, 35, 61, 12);
    rect(18, 60, 35, 60, 13);
    // Bottom-right kitchen (x 38..55, y 47..61)
    rect(38, 47, 55, 61, 9);
    rect(38, 47, 55, 49, 7);
    rect(53, 47, 55, 61, 7);
    // Cute checkered kitchen floor
    for (let x = 38; x <= 55; x++) {
      px(x, 60, ((x >> 1) & 1) ? 8 : 6);
      px(x, 61, ((x >> 1) & 1) ? 6 : 8);
    }

    // Divider walls & floor slab
    rect(36, 30, 37, 61, 11);
    rect(36, 30, 36, 61, 13);
    rect(15, 45, 58, 46, 11);
    rect(16, 45, 57, 45, 13);

    // Glass openings
    drawWin(21, 33, 27, 38);
    drawWin(21, 50, 27, 55);
    drawWin(47, 50, 52, 55);

    // Top-left bedroom furniture: tiny bed with pink blanket & pillow
    rect(25, 40, 34, 42, 11);
    rect(26, 39, 34, 41, 24);
    rect(26, 39, 31, 39, 23);
    rect(26, 38, 28, 39, 9);
    rect(33, 37, 34, 42, 10);
    rect(25, 41, 25, 42, 10);
    // Tiny bedside picture
    rect(30, 33, 33, 36, 10);
    rect(31, 34, 32, 35, 15);

    // Top-right room furniture: bookshelf & chair + hanging round lamp!
    rect(39, 36, 42, 42, 10);
    rect(40, 37, 41, 38, 21);
    rect(40, 39, 41, 40, 3);
    rect(40, 41, 41, 41, 14);
    // Tiny green armchair
    rect(49, 39, 53, 42, 21);
    rect(50, 38, 52, 41, 22);
    rect(51, 37, 53, 40, 21);
    // Hanging lamp cord & round bulb shade
    rect(46, 30, 46, 33, 1);
    circ(46, 35, 2, glow === 2 ? 20 : glow === 1 ? 19 : 26);
    if (glow === 2) {
      px(45, 34, 9); px(47, 34, 20); px(46, 37, 19);
    } else if (glow === 1) {
      px(46, 34, 20);
    } else {
      px(45, 34, 9); px(47, 36, 25);
    }

    // Bottom-left living room: pink sofa & wooden mini table
    rect(22, 56, 30, 59, 23);
    rect(23, 55, 29, 58, 24);
    rect(22, 57, 23, 59, 23);
    rect(29, 57, 30, 59, 23);
    rect(23, 56, 24, 56, 9);
    rect(31, 58, 34, 59, 10);
    rect(31, 57, 34, 57, 13);

    // Bottom-right kitchen: counter & cute stove/cabinet
    rect(39, 56, 46, 59, 11);
    rect(39, 55, 46, 55, 9);
    rect(40, 57, 41, 58, 13);
    rect(43, 57, 44, 58, 13);
    px(42, 54, 15); px(43, 54, 16);
    rect(49, 57, 53, 59, 12);
    rect(48, 56, 54, 56, 13);

    // Red triangular shingled roof!
    for (let ry = 0; ry <= 20; ry++) {
      const y = 9 + ry;
      const half = Math.round(ry * 1.48);
      const x0 = Math.max(8, 36 - half);
      const x1 = Math.min(65, 37 + half);
      for (let x = x0; x <= x1; x++) {
        let c = 3;
        if (y === 9 || x <= x0 + 2) c = 5;
        else if (x >= x1 - 2) c = 2;
        else if ((ry % 4) === 3) c = 2;
        else if ((ry % 4) === 0) c = 4;
        else if (((x + ((ry >> 2) * 3)) % 6) === 0) c = 2;
        px(x, y, c);
      }
    }
    // Warm cream attic triangle & tiny attic round opening
    for (let ry = 0; ry <= 10; ry++) {
      const y = 17 + ry;
      const half = Math.round(ry * 1.25);
      for (let x = 36 - half; x <= 37 + half; x++) {
        px(x, y, ry < 2 ? 7 : x < 36 ? 9 : 8);
      }
    }
    // Wooden gable trim line
    for (let ry = 0; ry <= 11; ry++) {
      const y = 16 + ry;
      const half = Math.round(ry * 1.25);
      px(36 - half, y, 11); px(35 - half, y, 13);
      px(37 + half, y, 10); px(38 + half, y, 11);
    }
    // Round attic opening
    circ(36, 23, 3, 1);
    circ(36, 23, 2, 15);
    px(35, 22, 16);
    px(36, 21, 13); px(36, 23, 13); px(36, 25, 13);
    px(34, 23, 13); px(38, 23, 13);

    // Outer eaves beam
    rect(8, 29, 65, 30, 2);
    rect(9, 29, 64, 29, 4);

    // Final crisp dark silhouette outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dollhouse_16bit;
},
function(){
const mini4wd_16bit = (() => {
  const S = 74, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,20,38],
    [18,54,138],[34,110,224],[78,174,255],[188,236,255],
    [176,120,16],[244,190,34],[255,228,96],[255,250,192],
    [40,44,64],[74,80,108],[122,134,164],[206,220,242],[255,255,255],
    [176,30,44],[240,60,64],[255,148,142],
    [22,148,164],[78,220,232]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const rect = (x0, y0, x1, y1, c) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) px(x, y, c);
  };
  const drawWheel = (cx, cy, rx, ry, phase) => {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d > 1.0) continue;
        let c = 7;
        if (d > 0.72) {
          const ang = Math.atan2(dy, dx) + phase;
          const tread = Math.sin(ang * 8) > 0.25;
          c = (dy < -ry * 0.3 && dx < rx * 0.3) ? (tread ? 9 : 8) : (dy > ry * 0.35 ? 6 : (tread ? 8 : 7));
        } else if (d > 0.56) {
          c = 1;
        } else if (d > 0.24) {
          const ang = Math.atan2(dy, dx) + phase;
          const spoke = Math.abs(Math.sin(ang * 2.5)) < 0.35;
          c = spoke ? 13 : 10;
        } else {
          c = d < 0.08 ? 14 : 12;
        }
        px(cx + dx, cy + dy, c);
      }
    }
  };
  const drawRoller = (cx, cy, r, phase) => {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.2) continue;
        if (d > r - 1.1) {
          const ang = Math.atan2(dy, dx) + phase;
          px(cx + dx, cy + dy, Math.sin(ang * 3) > 0 ? 19 : 18);
        } else {
          px(cx + dx, cy + dy, d < 1.2 ? 14 : 11);
        }
      }
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 6;
    const bounce = Math.round(Math.sin(u * Math.PI * 8) * 1.4);
    const by = bounce;
    const wy = Math.round(Math.sin(u * Math.PI * 8 - 0.5) * 0.6);

    grid.fill(0);
    // Far-side wheels (peeking underneath right/far side)
    drawWheel(26, 46 + wy, 7, 7, spin);
    drawWheel(54, 46 + wy, 7, 7, spin);

    // Far-side front & rear guide rollers
    drawRoller(12, 41 + by, 4, -spin * 1.4);
    drawRoller(63, 44 + by, 4, spin * 1.4);

    // Dark low chassis underbody
    rect(12, 41 + by, 62, 49 + by, 10);
    rect(14, 47 + by, 60, 49 + by, 1);
    rect(12, 42 + by, 62, 43 + by, 11);

    // Rear tall blue racing wing spoiler!
    for (let y = 21 + by; y <= 36 + by; y++) {
      const xShift = Math.round((36 + by - y) * 0.25);
      rect(13 - xShift, y, 22 - xShift, y, y < 24 + by ? 4 : y > 32 + by ? 2 : 3);
    }
    rect(7, 20 + by, 21, 24 + by, 3);
    rect(8, 20 + by, 20, 21 + by, 5);
    rect(8, 23 + by, 21, 24 + by, 2);
    rect(10, 21 + by, 14, 21 + by, 14);
    // Wing red endplate tip
    rect(6, 19 + by, 8, 26 + by, 16);
    rect(6, 19 + by, 7, 21 + by, 17);
    rect(7, 25 + by, 8, 26 + by, 15);

    // Sleek vivid blue aerodynamic Mini 4WD body cowl (right-facing)
    for (let x = 14; x <= 62; x++) {
      let yTop;
      if (x < 24) yTop = 30;
      else if (x < 34) yTop = 27 + Math.round((x - 24) * 0.08);
      else if (x < 44) yTop = 28 + Math.round((x - 34) * 0.72);
      else if (x < 56) yTop = 35 + Math.round((x - 44) * 0.35);
      else yTop = 39 + Math.round((x - 56) * 0.65);
      const yBot = 45;
      for (let y = yTop + by; y <= yBot + by; y++) {
        let c = 3;
        if (y <= yTop + by + 1) c = 5;
        else if (y <= yTop + by + 3) c = 4;
        else if (y >= yBot + by - 2) c = 2;
        // White & red racing flame stripe sweeping front to rear
        const sLine = 39 + by - Math.round((58 - x) * 0.14);
        if (Math.abs(y - sLine) <= 1 && x > 22 && x < 58) c = 14;
        if (y === sLine + 2 && x > 24 && x < 54) c = 16;
        // Dark tinted canopy glass
        if (x >= 27 && x <= 42 && y >= 29 + by && y <= 35 + by && y >= yTop + by + 1) {
          const edge = (x - 27) * 0.55;
          if (y >= 29 + by && x - 27 < 14 && (y - (29 + by)) < 6 - (x > 36 ? x - 36 : 0) * 0.4) {
            c = (x < 33 && y < 32 + by) ? 13 : (x < 36 ? 11 : 10);
          }
        }
        px(x, y, c);
      }
    }
    // Crisp specular shine streak across cowl hood
    for (let i = 0; i < 6; i++) px(45 + i, 37 + by + (i >> 1), 14);
    px(17, 32 + by, 14); px(18, 32 + by, 14); px(19, 32 + by, 14);
    // Cute headlight dot on nose
    rect(57, 40 + by, 60, 42 + by, 9);
    px(59, 40 + by, 14);

    // Bumper struts extending to near-side guide rollers
    rect(8, 44 + by, 16, 46 + by, 11);
    rect(56, 45 + by, 65, 47 + by, 11);
    // Near-side front & rear chunky yellow wheels!
    drawWheel(22, 50 + wy, 9, 9, spin);
    drawWheel(50, 50 + wy, 9, 9, spin);

    // Near-side guide rollers (4-corner signature look)
    drawRoller(9, 47 + by, 4, -spin * 1.6);
    drawRoller(64, 49 + by, 4, spin * 1.6);

    // Subtle tiny motion streaks behind car
    if (t % 2 === 0) {
      rect(6, 36 + by, 10, 36 + by, 5);
      rect(5, 40 + by, 8, 40 + by, 19);
    } else {
      rect(7, 38 + by, 11, 38 + by, 5);
      rect(6, 33 + by, 9, 33 + by, 14);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mini4wd_16bit;
},
function(){
const rchelicopter_16bit = (() => {
  const S = 74, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,20,38],
    [136,24,42],[216,42,56],[255,102,98],[255,190,182],
    [152,164,192],[214,224,242],[248,252,255],[255,255,255],
    [28,58,108],[56,122,196],[124,200,250],[214,242,255],
    [42,46,66],[82,92,124],[138,154,186],
    [194,132,20],[252,212,72]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const rect = (x0, y0, x1, y1, c) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) px(x, y, c);
  };
  const line = (x0, y0, x1, y1, c) => {
    let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    let sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx - dy;
    for (;;) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const hy = Math.round(Math.sin(u * Math.PI * 2) * 3.8);
    const cy = 38 + hy;
    const cx = 42;

    grid.fill(0);
    // Landing skids under belly
    rect(34, cy + 10, 36, cy + 15, 14);
    rect(46, cy + 10, 48, cy + 15, 14);
    px(35, cy + 11, 15); px(47, cy + 11, 15);
    rect(29, cy + 15, 54, cy + 17, 14);
    rect(30, cy + 15, 53, cy + 15, 15);
    px(54, cy + 14, 15); px(55, cy + 13, 15);
    // Tiny front nose bulb tip
    px(28, cy + 14, 15);

    // Tail boom extending left from fuselage
    for (let x = 11; x <= 32; x++) {
      const th = x < 18 ? 1 : x < 26 ? 2 : 3;
      rect(x, cy - th + 1, x, cy + 2, x < 20 ? 15 : 7);
      px(x, cy - th + 1, x < 20 ? 16 : 8);
      px(x, cy + 2, x < 20 ? 14 : 6);
    }
    // Red racing band on tail
    rect(19, cy - 1, 22, cy + 2, 3);
    rect(19, cy - 1, 22, cy - 1, 4);

    // Vertical red tail fin stabilizer
    for (let i = 0; i <= 10; i++) {
      const y = cy - 7 + i;
      const xL = 8 + (i < 5 ? 5 - i : 0);
      const xR = 14 - Math.round(i * 0.2);
      for (let x = xL; x <= xR; x++) {
        px(x, y, x <= xL + 1 ? 4 : y > cy + 1 ? 2 : 3);
      }
    }
    // Spinning tail rotor!
    const tailPhase = t % 4;
    if (tailPhase === 0) {
      rect(9, cy - 4, 10, cy + 6, 8);
      px(9, cy - 4, 18); px(9, cy + 6, 18);
    } else if (tailPhase === 1) {
      line(6, cy - 2, 13, cy + 4, 8);
      line(6, cy - 1, 13, cy + 5, 6);
    } else if (tailPhase === 2) {
      rect(5, cy + 1, 14, cy + 2, 8);
      px(5, cy + 1, 18); px(14, cy + 1, 18);
    } else {
      line(6, cy + 4, 13, cy - 2, 8);
      line(6, cy + 5, 13, cy - 1, 6);
    }
    rect(9, cy, 10, cy + 1, 18);

    // Main coaxial rotor mast shaft
    rect(37, cy - 18, 40, cy - 4, 14);
    rect(38, cy - 18, 39, cy - 4, 16);
    // Stabilizer collar & swashplate
    rect(35, cy - 12, 42, cy - 10, 15);
    rect(36, cy - 12, 41, cy - 12, 16);

    // Upper & lower coaxial rotor blades spinning at high speed!
    const rW1 = 10 + Math.round(Math.abs(Math.cos(u * Math.PI * 12)) * 18);
    const rW2 = 10 + Math.round(Math.abs(Math.sin(u * Math.PI * 12)) * 18);
    const topY = cy - 18;
    const botY = cy - 13;
    // Motion blur crisp highlight streak lines
    if (rW1 > 18) {
      rect(38 - rW1, topY - 1, 39 + rW1, topY - 1, 13);
    }
    rect(38 - rW1, topY, 39 + rW1, topY + 1, 14);
    rect(38 - rW1 + 1, topY, 39 + rW1 - 1, topY, 16);
    rect(38 - rW1, topY, 38 - rW1 + 2, topY + 1, 18);
    rect(39 + rW1 - 2, topY, 39 + rW1, topY + 1, 18);
    // Lower rotor counter-rotating
    if (rW2 > 18) {
      rect(38 - rW2, botY - 1, 39 + rW2, botY - 1, 9);
    }
    rect(38 - rW2, botY, 39 + rW2, botY + 1, 14);
    rect(38 - rW2 + 1, botY, 39 + rW2 - 1, botY, 15);
    rect(38 - rW2, botY, 38 - rW2 + 2, botY + 1, 3);
    rect(39 + rW2 - 2, botY, 39 + rW2, botY + 1, 3);
    // Rotor dome cap
    rect(37, topY - 2, 40, topY, 3);
    px(38, topY - 2, 5);

    // Main teardrop red-and-white streamlined fuselage canopy
    for (let dy = -9; dy <= 11; dy++) {
      for (let dx = -16; dx <= 19; dx++) {
        const rx = dx < 0 ? 15.5 : 18.8;
        const ry = dy < 0 ? 9.2 : 10.5;
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d > 1.0) continue;
        let c = 3;
        // White curved lower fuselage belly + swooping stripe
        const whiteLine = 2 - dx * 0.16;
        if (dy > whiteLine) c = dy > 7 ? 6 : dy > 4 ? 7 : 8;
        else if (dy < -5 && dx < 6) c = 4;
        else if (dx > 13) c = dy > 0 ? 2 : 3;
        // Crisp red diagonal chevron accent
        if (dx > -10 && dx < -4 && dy > -4 && dy < 7) c = 3;
        // Rounded dark-blue glossy tinted cockpit canopy on nose!
        if (dx >= 1 && dy >= -7 && dy <= 3 && (dx * dx) / 310 + ((dy + 1) * (dy + 1)) / 62 < 1.0) {
          c = 11;
          if (dy < -3 && dx < 12) c = 12;
          if (dx > 10 && dy > 0) c = 10;
          if (dx > 4 && dx < 9 && dy > -5 && dy < -2) c = 13;
        }
        // Highlight gleam on red top & white chin
        if (dy === -7 && dx >= -6 && dx <= 0) c = 5;
        if (dx >= 13 && dx <= 15 && dy === -2) c = 9;
        px(cx + dx, cy + dy, c);
      }
    }
    // Tiny cockpit side intake vent
    rect(34, cy - 1, 38, cy + 2, 14);
    px(35, cy, 16); px(37, cy, 16);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rchelicopter_16bit;
},
function(){
const rcboat_16bit = (() => {
  const S = 74, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[24,20,38],
    [164,108,16],[228,170,24],[255,216,52],[255,246,158],
    [32,34,48],[58,62,84],[96,104,132],[146,158,186],
    [140,152,180],[200,214,236],[244,248,255],[255,255,255],
    [34,94,148],[86,174,230],[182,232,255],
    [186,32,42],[242,68,68]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const rect = (x0, y0, x1, y1, c) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) px(x, y, c);
  };
  const line = (x0, y0, x1, y1, c) => {
    let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    let sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx - dy;
    for (;;) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const bobY = Math.round(Math.sin(u * Math.PI * 2) * 2.5);
    const tilt = Math.sin(u * Math.PI * 2 + 0.7) * 0.055;

    grid.fill(0);
    // Transform helper: mild pitch around hull center (38, 39)
    const cx0 = 38, cy0 = 39 + bobY;
    const put = (lx, ly, c) => {
      const rx = lx - 38, ry = ly - 39;
      const x = Math.round(cx0 + rx * Math.cos(tilt) - ry * Math.sin(tilt));
      const y = Math.round(cy0 + rx * Math.sin(tilt) + ry * Math.cos(tilt));
      px(x, y, c);
    };
    const rput = (x0, y0, x1, y1, c) => {
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) put(x, y, c);
    };

    // Thin dorsal RC antenna mast sweeping back
    for (let i = 0; i <= 14; i++) {
      put(28 - Math.round(i * 0.35), 29 - i, i > 11 ? 12 : 11);
    }
    put(23, 14, 18); put(22, 14, 17);

    // Stern rudder & silver drive shaft
    rput(13, 39, 17, 47, 10);
    rput(14, 39, 16, 46, 11);
    rput(11, 41, 14, 42, 11);

    // Fast-spinning silver stern propeller!
    const pState = t % 4;
    if (pState === 0) {
      rput(9, 36, 11, 48, 12);
      put(10, 36, 13); put(10, 48, 13);
    } else if (pState === 1) {
      rput(8, 38, 12, 46, 11);
      put(9, 38, 13); put(11, 46, 13);
    } else if (pState === 2) {
      rput(7, 40, 13, 44, 12);
      put(7, 41, 13); put(13, 41, 13);
    } else {
      rput(8, 38, 12, 46, 12);
      put(11, 38, 13); put(9, 46, 13);
    }
    put(10, 41, 13); put(10, 42, 11);
    // Tiny speed flash tick behind prop
    if (t % 2 === 0) { put(6, 39, 13); put(5, 43, 16); }
    else { put(6, 44, 13); put(5, 38, 16); }

    // Sleek yellow & black pointed RC speedboat hull (right-facing sharp prow!)
    for (let x = 15; x <= 66; x++) {
      let yTop, yBot;
      if (x < 28) { yTop = 30; yBot = 46; }
      else if (x < 46) { yTop = 30 + Math.round((x - 28) * 0.22); yBot = 46 - Math.round((x - 28) * 0.08); }
      else {
        const k = (x - 46) / 20;
        yTop = Math.round(34 + k * 4.5);
        yBot = Math.round(44.5 - k * 5.8);
      }
      if (yBot < yTop) continue;
      for (let y = yTop; y <= yBot; y++) {
        let c = 4;
        // Bold black racing hull lower band & side diagonal stripes
        const splitY = 39 - Math.round((x - 20) * 0.08);
        if (y >= splitY + 3) c = y >= yBot - 1 ? 6 : 7;
        else if (y >= splitY + 1) c = 17;
        else if (y <= yTop + 1) c = 5;
        else if (y >= splitY - 1) c = 3;
        // Diagonal black racing chevron accent mid-hull
        const chev = x - (y - 30) * 0.9;
        if (chev > 25 && chev < 30 && y > 32 && y < 40) c = 7;
        if (chev > 33 && chev < 35 && y > 33 && y < 40) c = 6;
        // Crisp bow highlight
        if (x > 55 && y === yTop + 1) c = 13;
        put(x, y, c);
      }
    }

    // Raised yellow rear cowling scoop behind windshield
    for (let x = 17; x <= 32; x++) {
      const yTop = x < 24 ? 25 + Math.round((24 - x) * 0.4) : 25 + Math.round((x - 24) * 0.3);
      for (let y = yTop; y <= 31; y++) {
        put(x, y, y === yTop ? 5 : y < yTop + 2 ? 4 : 3);
      }
    }
    // Engine vent louver dots
    put(20, 29, 7); put(22, 29, 7); put(24, 29, 7);

    // Translucent sky-blue curved windshield canopy!
    for (let x = 28; x <= 44; x++) {
      const yTop = Math.round(25 + (x - 28) * 0.48);
      for (let y = yTop; y <= 33; y++) {
        let c = 15;
        if (y === yTop || x === 28) c = 6; // sleek black frame rim
        else if (y === yTop + 1 || x < 35) c = 16;
        else if (y > 31) c = 14;
        if (x >= 35 && x <= 39 && y === yTop + 2) c = 13;
        put(x, y, c);
      }
    }
    // Nose deck crisp highlight line
    for (let x = 45; x <= 60; x++) put(x, Math.round(34 + (x - 46) * 0.22), 5);
    // Tiny stern chrome bumper rail
    rput(15, 29, 17, 32, 11);
    put(15, 29, 13);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rcboat_16bit;
},
function(){
const rccontroller_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[18,16,28],
    [38,40,56],[58,62,84],[88,96,126],[132,144,176],
    [136,150,180],[194,206,228],[242,246,255],[255,255,255],
    [126,18,32],[216,38,52],[255,104,102],[255,204,196],
    [28,84,158],[62,152,232],[152,216,255]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const rect = (x0, y0, x1, y1, c) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) px(x, y, c);
  };
  const circ = (cx, cy, r, c) => {
    for (let y = cy - r; y <= cy + r; y++)
      for (let x = cx - r; x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.25) px(x, y, c);
  };
  const line = (x0, y0, x1, y1, c) => {
    let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    let sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx - dy;
    for (;;) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ledOn = (t % 12) < 6;
    const ledBright = (t % 12) < 3;
    // Alternating joystick tilts
    const lx = Math.round(Math.sin(u * Math.PI * 2) * 3.2);
    const ly = Math.round(Math.cos(u * Math.PI * 4) * 1.4);
    const rx = Math.round(-Math.sin(u * Math.PI * 2 + 1.0) * 1.6);
    const ry = Math.round(Math.sin(u * Math.PI * 4) * 3.0);

    grid.fill(0);
    // Telescoping silver antenna extending upward!
    rect(34, 24, 39, 28, 6);
    rect(35, 24, 37, 27, 7);
    // Segmented telescoping metal pole
    rect(35, 19, 38, 24, 7); px(35, 19, 8); px(38, 19, 6);
    rect(36, 13, 37, 19, 7); px(36, 13, 8);
    rect(36, 8, 37, 13, 8);
    circ(36, 7, 2, 7);
    px(35, 6, 9);

    // Top carry handle accent bump on shoulder
    rect(18, 24, 26, 27, 3);
    rect(19, 24, 25, 25, 4);
    rect(47, 24, 55, 27, 3);
    rect(48, 24, 54, 25, 4);

    // Main boxy dark charcoal RC transmitter body (rounded corners)
    for (let y = 27; y <= 63; y++) {
      for (let x = 11; x <= 62; x++) {
        const c1 = (x < 14 || x > 59) && (y < 30 || y > 60);
        if (c1) continue;
        let c = 3;
        if (y <= 29) c = 5;
        else if (y <= 31) c = 4;
        else if (y >= 60) c = 2;
        else if (x <= 13) c = 4;
        else if (x >= 60) c = 2;
        px(x, y, c);
      }
    }
    // Inner recessed metallic control faceplate
    rect(15, 31, 58, 59, 2);
    rect(16, 32, 57, 58, 4);
    rect(17, 33, 56, 57, 3);
    // Subtle brushed top highlight strip
    rect(17, 32, 56, 32, 5);
    // Blue accent trim bar along lower panel
    rect(18, 54, 55, 56, 14);
    rect(19, 54, 54, 54, 15);
    // Tiny speaker grille slots bottom-center
    for (let i = 0; i < 4; i++) {
      rect(31 + i * 3, 59, 32 + i * 3, 60, 1);
    }

    // Central red power LED + crystal bezel + switch
    rect(34, 34, 39, 38, 2);
    circ(36, 36, 2, ledBright ? 13 : ledOn ? 12 : 10);
    if (ledOn) {
      px(35, 35, 9);
      if (ledBright) {
        px(36, 33, 12); px(36, 39, 12); px(33, 36, 12); px(39, 36, 12);
      }
    }
    // Power slide toggle switch below LED
    rect(34, 41, 39, 46, 2);
    rect(35, 42, 38, 44, 7);
    px(35, 42, 9);
    // Battery level tiny green/blue gauge bars
    rect(32, 49, 34, 50, 15);
    rect(36, 49, 38, 50, 16);
    rect(40, 49, 41, 50, ledOn ? 12 : 10);

    // Left gimbal housing + moving stick!
    const drawStick = (gx, gy, dx, dy) => {
      circ(gx, gy, 7, 1);
      circ(gx, gy, 6, 6);
      circ(gx, gy, 5, 2);
      // Inner cross guide slot
      rect(gx - 4, gy - 1, gx + 4, gy + 1, 1);
      rect(gx - 1, gy - 4, gx + 1, gy + 4, 1);
      // Trim sliders below & beside
      rect(gx - 4, gy + 8, gx + 4, gy + 9, 2);
      rect(gx - 1, gy + 8, gx + 1, gy + 9, 7);
      // Tilted silver shaft + metallic red dome knob!
      const kx = gx + dx, ky = gy + dy;
      line(gx, gy, kx, ky, 7);
      line(gx + 1, gy, kx + 1, ky, 6);
      line(gx, gy - 1, kx, ky - 1, 8);
      circ(kx, ky, 3, 1);
      circ(kx, ky, 2, 11);
      px(kx - 1, ky - 1, 13);
      px(kx, ky - 1, 12);
      px(kx + 1, ky + 1, 10);
    };
    drawStick(23, 42, lx, ly);
    drawStick(50, 42, rx, ry);

    // Subtle tiny specular edge glint on chassis corner
    px(14, 28, 9); px(15, 28, 8);

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rccontroller_16bit;
},
function(){
const rainbowspring_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  // 6 rainbow bands x (shade, mid, hi)
  const PAL = [
    [0,0,0],[28,18,38],
    [152,22,44],[236,52,66],[255,148,142],    // red 2,3,4
    [164,66,18],[248,128,34],[255,202,118],  // orange 5,6,7
    [168,122,16],[250,214,42],[255,248,162], // yellow 8,9,10
    [22,110,56],[48,196,88],[156,246,162],   // green 11,12,13
    [22,68,158],[48,142,240],[152,222,255],  // blue 14,15,16
    [88,34,148],[154,74,230],[226,182,255]   // purple 17,18,19
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Spring opens into a wide joyful rainbow arch, bounces back into a tall stacked cylinder!
    const raw = Math.sin(u * Math.PI * 2 - Math.PI * 0.5) * 0.5 + 0.5;
    const stretch = raw < 0.08 ? 0 : Math.min(1.0, Math.pow(raw, 0.85));

    grid.fill(0);
    const coils = 18;
    // Draw from outer back to front (or bottom to top) so rings overlap crisply
    for (let k = 0; k < coils; k++) {
      const f = k / (coils - 1); // 0..1 along rainbow
      const band = Math.min(5, Math.floor(f * 6));
      const baseC = 2 + band * 3;
      // Blend between stacked compact cylinder (stretch=0) and sweeping rainbow arch (stretch=1)
      const cxCyl = 36.5;
      const cyCyl = 56 - k * 2.1;
      const thCyl = 0;

      const archAng = (f - 0.5) * Math.PI * 0.86;
      const cxArch = 36.5 + Math.sin(archAng) * 19.5;
      const cyArch = 48 - Math.cos(archAng) * 23.0;
      const thArch = archAng * 0.92;

      const cx = cxCyl + (cxArch - cxCyl) * stretch;
      const cy = cyCyl + (cyArch - cyCyl) * stretch;
      const th = thCyl + (thArch - thCyl) * stretch;
      const ct = Math.cos(th), st = Math.sin(th);

      const rx = 13.0 - stretch * 2.2;
      const ry = 4.6 + stretch * 2.2;
      // Draw clean smooth ring tube without stray crease pixels
      const segs = 96;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const ex = Math.cos(a) * rx;
        const ey = Math.sin(a) * ry;
        const px0 = cx + ex * ct - ey * st;
        const py0 = cy + ex * st + ey * ct;
        const front = Math.sin(a) > 0;
        const hiSpot = Math.cos(a + 0.7) < -0.42 && front;
        const col = hiSpot ? baseC + 2 : front ? baseC + 1 : baseC;
        const ix = Math.round(px0), iy = Math.round(py0);
        for (let oy = -1; oy <= 0; oy++) {
          for (let ox = -1; ox <= 0; ox++) {
            const x = ix + ox, y = iy + oy;
            if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) continue;
            grid[y * S + x] = (oy === -1 && hiSpot) ? baseC + 2 : col;
          }
        }
        // Subtle crisp dark divider right under front lip for stacked coil separation
        if (front && k > 0) {
          const dy = iy + 1;
          if (ix >= 2 && ix < S - 2 && dy >= 2 && dy < S - 2) grid[dy * S + ix] = 1;
        }
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rainbowspring_16bit;
},
function(){
const diabolo_16bit = (() => {
  const S = 74, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[26,18,36],
    [136,20,38],[220,38,54],[255,98,92],[255,186,178],
    [172,118,16],[250,206,52],[255,244,162],
    [136,148,176],[206,216,238],[248,252,255],[255,255,255],
    [36,38,56],[66,70,98],[112,120,152]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const px = (x, y, c) => {
    if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
  };
  const line = (x0, y0, x1, y1, c, w = 1) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    let sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx - dy;
    for (;;) {
      for (let oy = 0; oy < w; oy++)
        for (let ox = 0; ox < w; ox++) px(x0 + ox, y0 + oy, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  };
  const thickStick = (x0, y0, x1, y1) => {
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = Math.round(x0 + (x1 - x0) * f);
      const y = Math.round(y0 + (y1 - y0) * f);
      const isGrip = f < 0.34;
      const rad = isGrip ? 2 : 1;
      for (let oy = -rad; oy <= rad; oy++) {
        for (let ox = -rad; ox <= rad; ox++) {
          if (Math.abs(ox) + Math.abs(oy) > rad) continue;
          let c = isGrip ? (oy < 0 ? 15 : oy > 0 ? 13 : 14) : (oy < 0 ? 14 : 13);
          if (f > 0.32 && f < 0.36) c = 10;
          if (f > 0.94) c = 11;
          px(x + ox, y + oy, c);
        }
      }
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Diabolo sits on sagging string, then pops playfully straight up off the string!
    let hop = 0, sag = 10, stickDip = 0;
    if (u < 0.25) {
      const k = u / 0.25;
      hop = 0; sag = 11 - Math.sin(k * Math.PI) * 3; stickDip = Math.round(Math.sin(k * Math.PI) * 2);
    } else if (u < 0.72) {
      const k = (u - 0.25) / 0.47;
      hop = Math.round(Math.sin(k * Math.PI) * 18);
      sag = 2;
      stickDip = -2;
    } else {
      const k = (u - 0.72) / 0.28;
      hop = 0; sag = 10 + Math.round(Math.sin(k * Math.PI) * 4); stickDip = Math.round(Math.sin(k * Math.PI) * 2);
    }

    grid.fill(0);
    // Two black control sticks angled from outer bottom-left / bottom-right up toward tips
    const lx0 = 9, ly0 = 32 + stickDip, lx1 = 22, ly1 = 15 + stickDip;
    const rx0 = 64, ry0 = 32 + stickDip, rx1 = 51, ry1 = 15 + stickDip;
    thickStick(lx0, ly0, lx1, ly1);
    thickStick(rx0, ry0, rx1, ry1);

    // Crisp white string connecting the two stick tips!
    const dcX = 37;
    const baseStringY = 47;
    const midY = baseStringY - 12 + sag;
    if (hop === 0) {
      line(lx1, ly1, dcX, midY + 4, 12, 1);
      line(lx1, ly1 + 1, dcX, midY + 5, 10, 1);
      line(rx1, ry1, dcX, midY + 4, 12, 1);
      line(rx1, ry1 + 1, dcX, midY + 5, 10, 1);
    } else {
      // Gently sagging taut curve underneath the jumping diabolo
      for (let i = 0; i < 48; i++) {
        const f = i / 47;
        const x = Math.round(lx1 + (rx1 - lx1) * f);
        const y = Math.round((1 - f) * (1 - f) * ly1 + 2 * (1 - f) * f * (44 - sag) + f * f * ry1);
        px(x, y, 12); px(x, y + 1, 10);
      }
    }

    // Glossy red hourglass diabolo spinning rapidly!
    const dcY = baseStringY - 2 - hop;
    const spinPhase = (t % 6) / 6;
    const rot = hop > 0 ? Math.sin(u * Math.PI * 4) * 0.10 : 0;
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let ly = -12; ly <= 12; ly++) {
      for (let lx = -16; lx <= 16; lx++) {
        const ax = Math.abs(lx);
        const halfH = ax < 3 ? 3.5 : 3.5 + Math.pow((ax - 3) / 13, 0.82) * 8.5;
        if (Math.abs(ly) > halfH) continue;
        let c = 3;
        if (ax < 3) {
          c = ly < -1 ? 12 : ly > 1 ? 9 : 10;
        } else {
          const ny = ly / halfH;
          if (ny < -0.58) c = 4;
          else if (ny > 0.50) c = 2;
          // Crisp single racing yellow band moving smoothly vertically as spool spins!
          const bandY = -0.65 + spinPhase * 1.3;
          if (ax >= 8 && ax <= 11 && Math.abs(ny - bandY) < 0.20) {
            c = ny < -0.15 ? 8 : ny > 0.35 ? 6 : 7;
          }
          // Clean glossy red specular highlight
          if (ax >= 5 && ax <= 12 && ny > -0.68 && ny < -0.35) c = 5;
          if (ax >= 14) c = ny < -0.1 ? 4 : ny > 0.4 ? 2 : 3;
        }
        const x = Math.round(dcX + lx * cr - ly * sr);
        const y = Math.round(dcY + lx * sr + ly * cr);
        px(x, y, c);
      }
    }
    // Subtle motion ticks around fast-spinning red spool
    if (t % 2 === 0) {
      px(dcX - 18, dcY - 4, 12); px(dcX - 18, dcY - 3, 11);
      px(dcX + 18, dcY + 3, 12); px(dcX + 18, dcY + 4, 11);
    } else {
      px(dcX - 18, dcY + 3, 12); px(dcX - 18, dcY + 4, 11);
      px(dcX + 18, dcY - 4, 12); px(dcX + 18, dcY - 3, 11);
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return diabolo_16bit;
},
function(){
const fidgetspinner_16bit = (() => {
  const S = 74, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  const PAL = [
    [0,0,0],[22,20,38],
    [16,44,122],[32,96,214],[74,162,252],[172,228,255],[255,255,255],
    [54,62,86],[106,118,148],[168,184,212],[232,240,255],
    [24,132,168],[74,214,242]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    // Continuous smooth 360-degree rotation (120deg symmetry = 3 cycles per loop looks blazingly smooth!)
    const baseAng = u * Math.PI * 2;
    const glintAng = u * Math.PI * 6;
    const cx = 36.5, cy = 36.5;
    const lobeDist = 18.2;
    const lobeR = 11.4;
    const hubR = 12.2;

    const lobes = [];
    for (let k = 0; k < 3; k++) {
      const a = baseAng + k * (Math.PI * 2 / 3);
      lobes.push([cx + Math.cos(a) * lobeDist, cy + Math.sin(a) * lobeDist, a]);
    }

    grid.fill(0);
    // Crisp curved metal spinner SDF (union of 3 lobes + central hub + smooth concave waist bridges)
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const dx0 = x - cx, dy0 = y - cy;
        const dHub = Math.hypot(dx0, dy0) - hubR;
        let minD = dHub;
        let nearestLobe = -1, dMinLobe = 999;
        for (let k = 0; k < 3; k++) {
          const d = Math.hypot(x - lobes[k][0], y - lobes[k][1]) - lobeR;
          if (d < dMinLobe) { dMinLobe = d; nearestLobe = k; }
        }
        // Smooth minimum for classic fidget spinner hourglass waist bridges!
        const kS = 6.2;
        const h = Math.max(kS - Math.abs(dHub - dMinLobe), 0) / kS;
        minD = Math.min(dHub, dMinLobe) - h * h * kS * 0.25;
        if (minD > 0) continue;

        const angPix = Math.atan2(dy0, dx0);
        // Check circular cutout bearing holes in each outer lobe
        let c = 3;
        let inHole = false;
        for (let k = 0; k < 3; k++) {
          const lx = x - lobes[k][0], ly = y - lobes[k][1];
          const ld = Math.hypot(lx, ly);
          if (ld < 7.2) {
            inHole = true;
            if (ld >= 5.7) c = (lx + ly < 0) ? 10 : 7;
            else if (ld >= 3.2) {
              // Spinning steel ball bearings inside race
              const ba = Math.atan2(ly, lx) - glintAng * 0.5;
              const ball = Math.cos(ba * 6) > 0.25;
              c = ball ? ((lx + ly < 0) ? 10 : 9) : 7;
            } else {
              c = 1; // crisp open bearing ring center!
            }
            break;
          } else if (ld < 8.3) {
            c = 2; // bevel ring groove
            break;
          }
        }
        if (!inHole) {
          // Metallic blue anodized bevelled surface!
          const topLight = (dx0 * -0.6 + dy0 * -0.8) / 28;
          if (minD > -1.8) {
            // Sweeping crisp white specular glint chasing around the blue rim!
            const dg = Math.cos(angPix - glintAng);
            if (dg > 0.72) c = 6;
            else if (dg > 0.38) c = 5;
            else c = topLight > 0.15 ? 4 : topLight < -0.2 ? 2 : 3;
          } else if (minD > -3.4) {
            c = topLight > 0.05 ? 4 : topLight < -0.25 ? 2 : 3;
          } else {
            // Recessed matte mid blue face
            c = topLight > 0.2 ? 4 : 3;
            if (minD < -4.2 && topLight < -0.15) c = 2;
          }
          // Subtle diagonal metallic sheen band
          const dg2 = Math.cos(angPix - glintAng);
          if (dg2 > 0.88 && minD > -3.2) c = 6;
          else if (dg2 > 0.76 && minD > -4.0) c = 5;
        }
        // Central silver ball bearing cap!
        const hd = Math.hypot(dx0, dy0);
        if (hd < 8.8) {
          if (hd >= 7.7) c = 2;
          else if (hd >= 6.4) c = (dx0 + dy0 < 0) ? 10 : 8;
          else if (hd >= 5.1) c = (dx0 + dy0 < 0) ? 9 : 7;
          else {
            const ct = (dx0 * -0.7 + dy0 * -0.7) / 5;
            c = (dx0 < -1 && dy0 < -1) ? 6 : ct > 0.2 ? 10 : ct < -0.3 ? 8 : 9;
          }
        }
        grid[y * S + x] = c;
      }
    }

    // Fast-spinning crisp white speed arcs outside the lobes
    for (let k = 0; k < 3; k++) {
      const a0 = baseAng + k * (Math.PI * 2 / 3) - 0.55;
      for (let s = 0; s < 7; s++) {
        const a = a0 - s * 0.065;
        const x = Math.round(cx + Math.cos(a) * 32.0);
        const y = Math.round(cy + Math.sin(a) * 32.0);
        if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) {
          grid[y * S + x] = s < 3 ? 6 : s < 5 ? 5 : 12;
        }
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fidgetspinner_16bit;
},
function(){
const bubblepoptoy_16bit = (() => {
  const S = 74, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;
  // 5 rainbow rows: (dark, mid, light, shine)
  const PAL = [
    [0,0,0],[28,20,38],
    [136,24,44],[228,54,70],[255,126,130],[255,204,202],   // red 2..5
    [156,64,18],[248,136,34],[255,194,96],[255,232,172],  // orange 6..9
    [164,120,16],[250,214,42],[255,240,126],[255,252,206],// yellow 10..13
    [22,108,58],[52,196,94],[128,236,144],[206,255,212],  // green 14..17
    [24,70,158],[50,144,242],[122,208,255],[206,242,255]  // blue 18..21
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const rowCounts = [3, 4, 5, 4, 3];
  const cx = 36.5, cy = 36.5;
  const rx = 28.5, ry = 25.5;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Sequential pop state for the 5 center-row bubbles (left to right pop in, then spring back!)
    const pops = [0, 0, 0, 0, 0];
    for (let i = 0; i < 5; i++) {
      const start = i * 4;
      const d = (t - start + N) % N;
      if (d < 3) pops[i] = 0.45 + d * 0.25;
      else if (d < 20) pops[i] = 1; // pushed concave in
      else if (d < 24) pops[i] = 1 - (d - 20) * 0.25; // springing back
      else pops[i] = 0;
    }

    grid.fill(0);
    // 3/4 subtle underside thickness lip of silicone disc
    for (let y = 10; y <= 65; y++) {
      for (let x = 6; x <= 68; x++) {
        const d = ((x - cx) * (x - cx)) / (rx * rx) + ((y - (cy + 3.5)) * (y - (cy + 3.5))) / (ry * ry);
        if (d <= 1.0 && y > 36) {
          const band = Math.min(4, Math.max(0, Math.floor(((y - 12) / 50) * 5)));
          grid[y * S + x] = 2 + band * 4;
        }
      }
    }

    // Main circular rainbow silicone body!
    for (let y = 10; y <= 63; y++) {
      for (let x = 6; x <= 68; x++) {
        const d = ((x - cx) * (x - cx)) / (rx * rx) + ((y - cy) * (y - cy)) / (ry * ry);
        if (d > 1.0) continue;
        const band = Math.min(4, Math.max(0, Math.floor(((y - 11) / 50.0) * 5)));
        const base = 2 + band * 4;
        // Raised rounded outer silicone rim!
        if (d > 0.80) {
          const topLeft = (x - cx) * -0.5 + (y - cy) * -0.85 > 0;
          grid[y * S + x] = topLeft ? base + 2 : base;
          if (d > 0.90 && topLeft && (x - cx) < -8 && (y - cy) < -8) grid[y * S + x] = base + 3;
        } else {
          // Flat inner silicone band with crisp thin seam between colors
          const seamPos = ((y - 11) / 10.0) % 1;
          grid[y * S + x] = seamPos < 0.09 ? base : base + 1;
        }
      }
    }

    // Hemispherical pop bubbles (3-4-5-4-3 grid!)
    for (let r = 0; r < 5; r++) {
      const cnt = rowCounts[r];
      const base = 2 + r * 4;
      const by = Math.round(16.5 + r * 10.0);
      const spacing = 9.4;
      for (let k = 0; k < cnt; k++) {
        const bx = Math.round(cx + (k - (cnt - 1) * 0.5) * spacing);
        const p = r === 2 ? pops[k] : 0; // middle row pops sequentially!
        const rad = 4.0;
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const dist = Math.hypot(dx, dy);
            if (dist > rad + 0.15) continue;
            const gx = bx + dx, gy = by + dy;
            if (p > 0.55) {
              // Concave pushed-in bubble! Dark shadow top-left, rim light bottom-right
              if (dist > 3.2) grid[gy * S + gx] = base;
              else if (dx + dy < -0.5) grid[gy * S + gx] = base;
              else if (dx + dy > 2.2) grid[gy * S + gx] = base + 2;
              else grid[gy * S + gx] = base + 1;
            } else if (p > 0.15) {
              // Mid-transition flat squash ring!
              grid[gy * S + gx] = dist > 3.0 ? base : base + 1;
            } else {
              // Popped-out plump shiny dome!
              if (dist > 3.4) grid[gy * S + gx] = 1;
              else if (dx <= -1 && dy <= -1 && dist < 2.3) grid[gy * S + gx] = base + 3;
              else if (dx + dy < -0.8) grid[gy * S + gx] = base + 2;
              else if (dx + dy > 2.0) grid[gy * S + gx] = base;
              else grid[gy * S + gx] = base + 1;
            }
          }
        }
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else { const p = PAL[c]; data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255; }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bubblepoptoy_16bit;
}
]);
