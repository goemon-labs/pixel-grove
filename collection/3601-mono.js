window.pixelBatch("3601-mono",[
function(){
const plasticmodelkit_mono = (() => {
  // プラモデルのランナー 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  // Pre-rendered high-res runner plate (124x114) for crisp fast rotation
  const SW = 124, SH = 114;
  // 0 transparent, 1 white, 2 black, 3 part-gloss-light, 4 part-gloss-dark (tracks sheen mask)
  const src = new Uint8Array(SW * SH);
  const isPart = new Uint8Array(SW * SH);
  const pset = (x, y, v, part = 0) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || ix >= SW || iy < 0 || iy >= SH) return;
    src[iy * SW + ix] = v;
    if (part) isPart[iy * SW + ix] = 1;
  };
  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);

  // Draw rounded box with bevel, inner border, and material tone
  function box(x0, y0, w, h, tone, part, bevel = 1, border = 1) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const edge = x === x0 || y === y0 || x === x0 + w - 1 || y === y0 + h - 1;
        if (border && edge) { pset(x, y, 2, part); continue; }
        let d = tone;
        if (bevel) {
          if (y === y0 + border || x === x0 + border) d = Math.max(0, tone - 6);
          else if (y === y0 + border + 1 || x === x0 + border + 1) d = Math.max(0, tone - 3);
          else if (y >= y0 + h - border - 2 || x >= x0 + w - border - 2) d = Math.min(15, tone + 4);
        }
        pset(x, y, dither(x, y, d), part);
      }
    }
  }
  function rect(x0, y0, w, h, val, part = 0) {
    for (let y = y0; y < y0 + h; y++)
      for (let x = x0; x < x0 + w; x++) pset(x, y, val, part);
  }
  function rectD(x0, y0, w, h, d, part = 0) {
    for (let y = y0; y < y0 + h; y++)
      for (let x = x0; x < x0 + w; x++) pset(x, y, dither(x, y, d), part);
  }
  function disc(cx, cy, r, tone, part = 0) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dist = Math.hypot(x - cx, y - cy);
        if (dist > r) continue;
        if (dist > r - 1.5) pset(x, y, 2, part);
        else {
          const lt = ((x - cx) + (y - cy)) / r;
          pset(x, y, dither(x, y, tone + lt * 4.5), part);
        }
      }
    }
  }

  // Outer blue runner frame (modeled as dark woodcut halftone tube with crisp white upper highlight)
  for (let y = 0; y < SH; y++) {
    for (let x = 0; x < SW; x++) {
      const corner = Math.min(x, SW - 1 - x) + Math.min(y, SH - 1 - y);
      if (corner < 5) continue;
      const inOuter = x < 9 || x >= SW - 9 || y < 9 || y >= SH - 9;
      if (!inOuter) continue;
      const onRim = x === 0 || y === 0 || x === SW - 1 || y === SH - 1 ||
        ((x === 8 || x === SW - 9) && y >= 8 && y <= SH - 9) ||
        ((y === 8 || y === SH - 9) && x >= 8 && x <= SW - 9) || corner === 5;
      if (onRim) { pset(x, y, 2, 0); continue; }
      const topBar = y < 9;
      const leftBar = x < 9;
      let d = 10.5;
      if (topBar && y === 2) d = 0;
      else if (topBar && y === 1) d = 1;
      else if (topBar && y >= 6) d = 13.5;
      else if (leftBar && x === 2) d = 0;
      else if (leftBar && x === 1) d = 1;
      else if (leftBar && x >= 6) d = 13.5;
      else if (y === SH - 7 || x === SW - 7) d = 1;
      else if (y >= SH - 3 || x >= SW - 3) d = 14;
      pset(x, y, dither(x, y, d), 0);
    }
  }
  // Inner horizontal & vertical blue runner bars
  rectD(9, 51, SW - 18, 7, 10.5);
  rect(9, 51, SW - 18, 1, 2);
  rect(9, 52, SW - 18, 1, 1);
  rectD(9, 55, SW - 18, 2, 13.5);
  rect(9, 57, SW - 18, 1, 2);

  rectD(57, 9, 7, SH - 18, 10.5);
  rect(57, 9, 1, SH - 18, 2);
  rect(58, 9, 1, SH - 18, 1);
  rectD(61, 9, 2, SH - 18, 13.5);
  rect(63, 9, 1, SH - 18, 2);

  // Connecting blue gates (top & bottom)
  const gateH = (x, y, w) => { rectD(x, y, w, 4, 9); rect(x, y, w, 1, 2); rect(x, y + 1, w, 1, 1); rect(x, y + 3, w, 1, 2); };
  const gateV = (x, y, h) => { rectD(x, y, 4, h, 9); rect(x, y, 1, h, 2); rect(x + 1, y, 1, h, 1); rect(x + 3, y, 1, h, 2); };

  // Top-left gates
  gateV(31, 8, 10); gateH(8, 28, 13); gateH(46, 28, 12); gateV(31, 44, 8);
  // Top-right gates
  gateV(87, 8, 10); gateH(63, 30, 12); gateH(102, 30, 13); gateV(87, 42, 10);
  // Bottom-left gates
  gateH(8, 72, 9); gateV(32, 57, 9); gateV(32, 87, 7); gateH(47, 72, 11);
  gateV(24, 91, 15); gateV(41, 91, 15);
  // Bottom-right gates
  gateH(63, 74, 9); gateV(93, 57, 10); gateV(78, 88, 18); gateV(93, 95, 11); gateH(104, 78, 11);

  // Top-left quadrant: White robot head with V-fin & visor eyes
  box(19, 17, 29, 27, 0.8, 1, 1, 2);
  box(25, 13, 17, 7, 0.5, 1, 1, 1);
  // Crest & sharp V-fin antenna
  box(31, 15, 5, 7, 8.5, 1, 0, 1);
  for (let i = 0; i < 11; i++) {
    const vy = Math.round(20 - i * 0.45);
    rect(30 - i, vy, 2, 3, 2, 1);
    rect(36 + i, vy, 2, 3, 2, 1);
    pset(30 - i, vy + 1, 1, 1);
    pset(37 + i, vy + 1, 1, 1);
  }
  rect(31, 19, 5, 4, 2, 1);
  rectD(32, 20, 3, 2, 3, 1);
  // Dark visor slot & gleaming eyes
  rect(22, 25, 23, 7, 2, 1);
  rect(24, 27, 7, 3, 1, 1);
  rect(36, 27, 7, 3, 1, 1);
  rect(26, 28, 3, 1, 2, 1);
  rect(38, 28, 3, 1, 2, 1);
  // Face vents & chin
  rect(24, 34, 4, 4, 2, 1);
  rect(39, 34, 4, 4, 2, 1);
  rect(29, 36, 9, 1, 2, 1);
  rect(30, 38, 7, 1, 2, 1);
  box(31, 40, 5, 4, 8.5, 1, 0, 1);

  // Top-right quadrant: Red chest armor plate with vents & hatch
  box(72, 17, 34, 25, 7.8, 1, 1, 2);
  // Collar blocks
  box(76, 13, 7, 5, 1.0, 1, 0, 1);
  box(95, 13, 7, 5, 1.0, 1, 0, 1);
  // Center cockpit hatch (darker panel)
  box(83, 17, 12, 25, 11.5, 1, 1, 1);
  box(86, 24, 6, 9, 2.5, 1, 0, 1);
  rect(85, 37, 8, 4, 2, 1);
  // Chest intake vents (left & right)
  for (const vx of [75, 97]) {
    box(vx, 24, 6, 12, 2.0, 1, 0, 1);
    rect(vx + 1, 26, 4, 1, 2, 1);
    rect(vx + 1, 29, 4, 1, 2, 1);
    rect(vx + 1, 32, 4, 1, 2, 1);
  }

  // Bottom-left quadrant: Two white shoulder/leg armor plates + two red foot blocks
  for (const ax of [15, 36]) {
    box(ax, 63, 17, 24, 0.8, 1, 1, 2);
    rect(ax + 3, 68, 11, 2, 2, 1);
    box(ax + 4, 75, 9, 8, 7.0, 1, 0, 1);
    rect(ax + 6, 77, 5, 4, 1, 1);
  }
  for (const fx of [15, 36]) {
    box(fx, 93, 16, 12, 8.2, 1, 1, 2);
    rect(fx + 3, 96, 10, 2, 1, 1);
    rect(fx + 2, 101, 12, 1, 2, 1);
  }

  // Bottom-right quadrant: Red shield with bold white cross + 2 round joint rings
  box(70, 63, 21, 32, 8.0, 1, 1, 2);
  rectD(73, 66, 15, 26, 9.0, 1);
  // Bold white shield cross with black border
  rect(77, 68, 7, 20, 2, 1);
  rect(73, 74, 15, 7, 2, 1);
  rect(78, 69, 5, 18, 1, 1);
  rect(74, 75, 13, 5, 1, 1);
  // Metallic round joint caps
  for (const jy of [72, 92]) {
    disc(101, jy, 8.2, 8.0, 1);
    disc(101, jy, 3.8, 13.0, 1);
    pset(99, jy - 3, 1, 1);
    pset(100, jy - 3, 1, 1);
  }

  // Molded runner corner tabs / part nub dots
  pset(12, 4, 1); pset(13, 4, 1); pset(16, 4, 1);
  pset(112, 4, 1); pset(113, 4, 1);

  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ang = Math.sin(u * Math.PI * 2) * 0.085;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const sheenPos = Math.sin(u * Math.PI * 2) * 82;
    const scx = (SW - 1) * 0.5, scy = (SH - 1) * 0.5;
    const dcx = (S - 1) * 0.5, dcy = (S - 1) * 0.5;

    buf.fill(0);
    for (let y = 5; y < S - 5; y++) {
      const ry = y - dcy;
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const rx = x - dcx;
        const sx = Math.round(rx * ca + ry * sa + scx);
        const sy = Math.round(-rx * sa + ry * ca + scy);
        if (sx < 0 || sx >= SW || sy < 0 || sy >= SH) continue;
        const si = sy * SW + sx;
        let v = src[si];
        if (!v) continue;
        if (isPart[si]) {
          const d = Math.abs((sx + sy * 0.9 - 110) - sheenPos);
          if (d < 5.5) v = 1;
          else if (d < 8.0 && (x + y) % 2 === 0 && v === 2) v = 1;
        }
        buf[r + x] = v;
      }
    }

    out.set(buf);
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        if (buf[i]) continue;
        if (buf[i-1]||buf[i+1]||buf[i-S]||buf[i+S]||
            buf[i-S-1]||buf[i-S+1]||buf[i+S-1]||buf[i+S+1]||
            buf[i-2]||buf[i+2]||buf[i-2*S]||buf[i+2*S]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plasticmodelkit_mono;
},
function(){
const dollhouse_mono = (() => {
  // ミニチュアドールハウス 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  const pset = (x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rect = (x0, y0, x1, y1, v) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) pset(x, y, v);
  };
  const rectD = (x0, y0, x1, y1, d) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) pset(x, y, dither(x, y, d));
  };
  const circ = (cx, cy, r, v) => {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) pset(x, y, v);
  };
  const drawWin = (x0, y0, x1, y1) => {
    rect(x0 - 2, y0 - 2, x1 + 2, y1 + 2, 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const diag = ((x - x0) + (y - y0) * 1.1);
        const v = (diag > 3 && diag < 7) || (diag > 10 && diag < 12) ? 1 : dither(x, y, 5.5);
        pset(x, y, v);
      }
    }
    const xm = (x0 + x1) >> 1, ym = (y0 + y1) >> 1;
    rect(x0, ym - 1, x1, ym + 1, 2);
    rect(xm - 1, y0, xm + 1, y1, 2);
    rect(x0, ym, x1, ym, 1);
    rect(xm, y0, xm, y1, 1);
    // Sill
    rect(x0 - 3, y1 + 1, x1 + 3, y1 + 4, 2);
    rect(x0 - 2, y1 + 2, x1 + 2, y1 + 2, 1);
  };

  // Pre-build static dollhouse architecture + outline into base
  const base = new Uint8Array(S * S);
  buf.fill(0);

  // Chimney
  rect(101, 22, 117, 50, 2);
  for (let y = 24; y <= 49; y++) {
    for (let x = 103; x <= 115; x++) {
      const mortar = (y % 5 === 0) || ((x + ((Math.floor(y / 5)) & 1) * 4) % 8 === 0);
      pset(x, y, mortar ? 1 : dither(x, y, x > 110 ? 11.5 : 8.5));
    }
  }
  rect(99, 20, 119, 26, 2);
  rectD(101, 22, 17, 3, 5.5);
  rect(101, 22, 13, 22, 1);

  // Outer wooden house shell
  rect(29, 58, 126, 136, 2);
  for (let y = 60; y <= 134; y++) {
    for (let x = 31; x <= 124; x++) {
      const grain = (x === 33 || x === 121) ? 12 : ((y % 9 === 0) ? 11 : 7.5);
      pset(x, y, dither(x, y, x < 36 ? 4.5 : x > 118 ? 10.5 : grain));
    }
  }
  // Wooden base plinth
  rect(24, 132, 131, 141, 2);
  rect(26, 134, 129, 135, 1);
  rectD(26, 136, 129, 139, 9.5);

  // Interior static rooms
  // Top-left bedroom (37..75, 62..93)
  rect(37, 62, 75, 93, 1);
  rectD(37, 62, 75, 67, 3.0);
  rectD(37, 62, 42, 93, 2.2);
  rect(37, 89, 75, 93, 2);
  for (let x = 37; x <= 75; x++) {
    pset(x, 90, 1);
    pset(x, 91, (x % 7 === 0) ? 2 : dither(x, 91, 5));
    pset(x, 92, dither(x, 92, 8.5));
  }

  // Bottom-left living room (37..75, 98..129)
  rect(37, 98, 75, 129, 1);
  rectD(37, 98, 75, 103, 3.0);
  rectD(37, 98, 42, 129, 2.2);
  rect(37, 125, 75, 129, 2);
  for (let x = 37; x <= 75; x++) {
    pset(x, 126, 1);
    pset(x, 127, (x % 8 === 0) ? 2 : dither(x, 127, 5));
    pset(x, 128, dither(x, 128, 9));
  }

  // Bottom-right kitchen (80..118, 98..129)
  rect(80, 98, 118, 129, 1);
  rectD(80, 98, 118, 103, 3.0);
  rectD(113, 98, 118, 129, 2.2);
  // Checkered kitchen floor!
  rect(80, 124, 118, 129, 2);
  for (let y = 125; y <= 129; y++) {
    for (let x = 80; x <= 118; x++) {
      const ck = (((x - 80) >> 2) + (y >= 127 ? 1 : 0)) & 1;
      pset(x, y, ck ? 1 : 2);
    }
  }

  // Divider beams
  rect(75, 62, 80, 129, 2);
  rect(77, 62, 77, 129, 1);
  rectD(78, 62, 78, 129, 7);
  rect(31, 93, 124, 98, 2);
  rect(32, 95, 123, 95, 1);
  rectD(32, 96, 123, 96, 7);

  // Windows
  drawWin(43, 69, 57, 81);
  drawWin(43, 105, 57, 117);
  drawWin(99, 105, 111, 117);

  // Top-left bedroom furniture: bed with striped blanket & pillow + wall frame
  rect(54, 83, 73, 89, 2);
  rect(55, 81, 72, 87, 2);
  rectD(56, 82, 71, 86, 5.5);
  rect(56, 82, 61, 84, 1); // pillow
  rect(62, 84, 71, 84, 2); // blanket fold
  rect(69, 77, 73, 89, 2); // headboard
  rectD(70, 78, 72, 88, 9);
  // Wall picture
  rect(62, 68, 71, 75, 2);
  rectD(64, 70, 69, 73, 4);
  pset(65, 71, 1); pset(66, 71, 1);

  // Bottom-left living room: cozy sofa + mini side table
  rect(44, 117, 64, 125, 2);
  rectD(46, 115, 62, 123, 6.0);
  rect(47, 116, 52, 118, 1);
  rect(44, 119, 47, 125, 2);
  rect(61, 119, 64, 125, 2);
  rectD(45, 120, 46, 123, 8);
  rectD(62, 120, 63, 123, 8);
  rect(66, 119, 73, 125, 2);
  rect(67, 120, 72, 121, 1);
  rect(68, 122, 71, 125, 2);

  // Bottom-right kitchen: counter & cabinet
  rect(82, 116, 97, 125, 2);
  rect(83, 115, 96, 117, 1);
  rectD(84, 118, 95, 124, 7);
  rect(85, 119, 88, 123, 1);
  rect(91, 119, 94, 123, 1);
  pset(87, 121, 2); pset(92, 121, 2);
  rect(88, 111, 91, 115, 2); pset(89, 112, 1); // cup/kettle
  rect(102, 118, 114, 125, 2);
  rect(101, 117, 115, 119, 1);
  rectD(104, 120, 112, 124, 4);

  // Shingled triangular roof!
  for (let ry = 0; ry <= 44; ry++) {
    const y = 16 + ry;
    const half = Math.round(ry * 1.48);
    const x0 = Math.max(16, 77 - half);
    const x1 = Math.min(139, 78 + half);
    for (let x = x0; x <= x1; x++) {
      if (ry < 2 || x <= x0 + 2 || x >= x1 - 2) { pset(x, y, 2); continue; }
      const row = Math.floor(ry / 7);
      const inRow = ry % 7;
      if (inRow === 6) { pset(x, y, 2); continue; }
      const tileEdge = ((x + row * 6) % 12) === 0;
      if (tileEdge) { pset(x, y, 2); continue; }
      let d = x > 82 ? 10.5 : 7.5;
      if (inRow === 0) d -= 4.5;
      else if (inRow === 5) d += 3;
      if (x < x0 + 7) d -= 2;
      pset(x, y, dither(x, y, d));
    }
  }
  // Eaves horizontal beam
  rect(15, 58, 140, 63, 2);
  rect(17, 60, 138, 60, 1);
  rectD(17, 61, 138, 61, 8);

  // Attic gable cream triangle
  for (let ry = 0; ry <= 24; ry++) {
    const y = 32 + ry;
    const half = Math.round(ry * 1.25);
    for (let x = 77 - half; x <= 78 + half; x++) {
      if (x <= 77 - half + 3 || x >= 78 + half - 3 || ry < 2) pset(x, y, 2);
      else if (x <= 77 - half + 5) pset(x, y, 1);
      else pset(x, y, dither(x, y, x > 80 ? 2.2 : 0.8));
    }
  }
  // Round attic pane
  circ(77, 46, 8.2, 2);
  circ(77, 46, 6.2, 1);
  for (let y = 40; y <= 52; y++) {
    for (let x = 71; x <= 83; x++) {
      if ((x - 77) * (x - 77) + (y - 46) * (y - 46) <= 36) {
        const shine = (x - 77) + (y - 46) < -2;
        pset(x, y, shine ? 1 : dither(x, y, 6));
      }
    }
  }
  rect(76, 40, 78, 52, 2);
  rect(71, 45, 83, 47, 2);
  rect(77, 40, 77, 52, 1);
  rect(71, 46, 83, 46, 1);

  // Bold outer outline around static silhouette
  base.set(buf);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (buf[i]) continue;
      if (buf[i-1]||buf[i+1]||buf[i-S]||buf[i+S]||
          buf[i-S-1]||buf[i-S+1]||buf[i+S-1]||buf[i+S+1]||
          buf[i-2]||buf[i+2]||buf[i-2*S]||buf[i+2*S]) base[i] = 2;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const wave = Math.sin((t / N) * Math.PI * 2) * 0.5 + 0.5;
    const glow = wave > 0.72 ? 3 : wave > 0.48 ? 2 : wave > 0.28 ? 1 : 0;

    buf.set(base);
    // Dynamic top-right lamp room (80..118, 62..93)
    const lx = 97, ly = 73;
    for (let y = 62; y <= 92; y++) {
      for (let x = 80; x <= 118; x++) {
        if (y >= 89) {
          if (y === 89) pset(x, y, 2);
          else if (y === 90) pset(x, y, 1);
          else pset(x, y, dither(x, y, glow >= 2 ? 3.5 : 8));
          continue;
        }
        const dist = Math.hypot(x - lx, y - ly);
        let d;
        if (glow === 3) d = dist < 13 ? 0 : dist < 21 ? 1.5 : 3.2;
        else if (glow === 2) d = dist < 10 ? 0.5 : dist < 18 ? 3.0 : 6.0;
        else if (glow === 1) d = dist < 7 ? 2.5 : 8.5;
        else d = 11.5;
        if (y < 66) d += 1.5;
        if (x > 113) d += 1.5;
        pset(x, y, dither(x, y, d));
      }
    }

    // Bookshelf left side of room
    rect(82, 74, 90, 89, 2);
    rectD(84, 76, 88, 79, 5);
    rectD(84, 81, 88, 84, 9);
    rectD(84, 86, 88, 88, 3);
    rect(84, 80, 88, 80, 2);
    rect(84, 85, 88, 85, 2);

    // Armchair right side of room
    rect(104, 80, 115, 89, 2);
    rectD(106, 78, 113, 86, glow >= 2 ? 4.5 : 8.5);
    rect(108, 77, 114, 83, 2);
    rectD(109, 78, 113, 82, glow >= 2 ? 3 : 7);

    // Hanging round lamp cord & glowing bulb!
    rect(lx - 1, 62, lx + 1, 68, 2);
    circ(lx, ly, 6.2, 2);
    if (glow >= 2) {
      circ(lx, ly, 4.5, 1);
      // Warm sparkling rays around glowing lamp
      const rLen = glow === 3 ? 11 : 8;
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[1,1],[-1,1],[1,-1],[-1,-1]]) {
        for (let s = 7; s <= rLen; s += 2) {
          if (dx !== 0 && dy !== 0 && s > rLen - 1) continue;
          pset(lx + dx * s, ly + dy * s, glow === 3 ? 1 : 2);
        }
      }
      if (glow === 3) {
        rect(lx - 2, ly + 8, lx + 2, ly + 8, 1);
      }
    } else if (glow === 1) {
      for (let y = ly - 4; y <= ly + 4; y++)
        for (let x = lx - 4; x <= lx + 4; x++)
          if ((x - lx) * (x - lx) + (y - ly) * (y - ly) <= 20)
            pset(x, y, (x - lx) + (y - ly) < -1 ? 1 : dither(x, y, 5));
    } else {
      for (let y = ly - 4; y <= ly + 4; y++)
        for (let x = lx - 4; x <= lx + 4; x++)
          if ((x - lx) * (x - lx) + (y - ly) * (y - ly) <= 20)
            pset(x, y, (x - lx) + (y - ly) < -2.5 ? 1 : dither(x, y, 10));
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dollhouse_mono;
},
function(){
const mini4wd_mono = (() => {
  // 四駆レーシングトイ 12fps・24コマ
  const S = 156, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  const pset = (x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rect = (x0, y0, x1, y1, v) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) pset(x, y, v);
  };
  const rectD = (x0, y0, x1, y1, d) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) pset(x, y, dither(x, y, d));
  };

  function drawWheel(cx, cy, r, phase, far = false) {
    const r2 = r * r;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r2) continue;
        const d = Math.sqrt(d2) / r;
        const ang = Math.atan2(dy, dx) + phase;
        if (d > 0.90) { pset(cx + dx, cy + dy, 2); continue; }
        if (d > 0.66) {
          // Fat yellow tread tire (light woodcut + crisp rotating notch grooves)
          const tread = Math.sin(ang * 8) > 0.35;
          let tone = far ? 8.5 : (dy < -r * 0.3 ? 1.5 : dy > r * 0.4 ? 6.5 : 3.2);
          if (tread) tone += 3.5;
          pset(cx + dx, cy + dy, dither(cx + dx, cy + dy, tone));
        } else if (d > 0.56) {
          pset(cx + dx, cy + dy, 2);
        } else if (d > 0.24) {
          // 5-spoke dark rim spinning!
          const spoke = Math.abs(Math.sin(ang * 2.5)) < 0.36;
          pset(cx + dx, cy + dy, spoke ? 1 : 2);
        } else {
          pset(cx + dx, cy + dy, d < 0.12 ? 1 : 2);
        }
      }
    }
  }

  function drawRoller(cx, cy, r, phase) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        if (d > r - 1.5) pset(cx + dx, cy + dy, 2);
        else if (d > r - 3.6) {
          const ang = Math.atan2(dy, dx) + phase;
          pset(cx + dx, cy + dy, Math.sin(ang * 3) > 0 ? 1 : 2);
        } else {
          pset(cx + dx, cy + dy, d < 2.2 ? 1 : dither(cx + dx, cy + dy, 10));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 6;
    const by = Math.round(Math.sin(u * Math.PI * 8) * 3.0);
    const wy = Math.round(Math.sin(u * Math.PI * 8 - 0.5) * 1.4);

    buf.fill(0);
    // Far-side wheels & guide rollers
    drawWheel(56, 98 + wy, 15, spin, true);
    drawWheel(114, 98 + wy, 15, spin, true);
    drawRoller(26, 87 + by, 8.5, -spin * 1.4);
    drawRoller(132, 92 + by, 8.5, spin * 1.4);

    // Dark low chassis underbody
    rect(24, 86 + by, 132, 104 + by, 2);
    rectD(26, 88 + by, 130, 92 + by, 10);

    // Rear tall blue racing wing spoiler
    for (let y = 45 + by; y <= 76 + by; y++) {
      const xs = Math.round((76 + by - y) * 0.25);
      const x0 = 27 - xs, x1 = 46 - xs;
      for (let x = x0; x <= x1; x++) {
        if (x === x0 || x === x1) pset(x, y, 2);
        else pset(x, y, dither(x, y, y < 50 + by ? 5 : y > 68 + by ? 12 : 9.5));
      }
    }
    // Top wing airfoil blade
    rect(15, 42 + by, 44, 52 + by, 2);
    rect(17, 44 + by, 42, 45 + by, 1);
    rectD(17, 46 + by, 42, 49 + by, 8.5);
    rect(21, 45 + by, 30, 46 + by, 1);
    // Wing red endplate tip
    rect(12, 40 + by, 18, 56 + by, 2);
    rect(14, 42 + by, 16, 46 + by, 1);
    rectD(14, 47 + by, 16, 54 + by, 7.5);

    // Sleek blue aerodynamic body cowl (right-facing)
    for (let x = 29; x <= 130; x++) {
      let yTop;
      if (x < 50) yTop = 64;
      else if (x < 71) yTop = 57 + Math.round((x - 50) * 0.08);
      else if (x < 92) yTop = 59 + Math.round((x - 71) * 0.72);
      else if (x < 118) yTop = 74 + Math.round((x - 92) * 0.35);
      else yTop = 83 + Math.round((x - 118) * 0.65);
      const yBot = 95;
      for (let y = yTop + by; y <= yBot + by; y++) {
        if (y <= yTop + by + 1 || y >= yBot + by - 1 || x === 29 || x === 130) {
          pset(x, y, 2); continue;
        }
        let d = 9.2;
        if (y <= yTop + by + 4) d = 1.5;
        else if (y <= yTop + by + 7) d = 5.5;
        else if (y >= yBot + by - 5) d = 12.8;
        let v = dither(x, y, d);
        // Sweeping bold white racing stripe + dark trim edge!
        const sLine = 82 + by - Math.round((122 - x) * 0.14);
        if (x > 46 && x < 122) {
          if (Math.abs(y - sLine) <= 2.5) v = 1;
          else if (y > sLine + 2.5 && y <= sLine + 6) v = dither(x, y, 12.5);
          else if (Math.abs(y - (sLine - 3.5)) < 1.2) v = 2;
        }
        // Glossy tinted cockpit canopy glass
        if (x >= 56 && x <= 88 && y >= 61 + by && y <= 75 + by && y >= yTop + by + 2) {
          const lim = 12 - (x > 76 ? (x - 76) * 0.45 : 0);
          if (x - 56 < 29 && y - (61 + by) < lim) {
            if (x === 56 || y === 74 + by) v = 2;
            else {
              const streak = (x - 56) + (y - (61 + by)) * 1.4;
              v = (streak > 7 && streak < 13) || (streak > 17 && streak < 20) ? 1 : dither(x, y, 13.5);
            }
          }
        }
        pset(x, y, v);
      }
    }
    // Headlight lens on nose
    rect(120, 84 + by, 127, 90 + by, 2);
    rect(122, 85 + by, 125, 88 + by, 1);
    // Crisp specular gleam line across hood
    for (let i = 0; i < 14; i++) {
      pset(94 + i, 78 + by + (i >> 1), 1);
      pset(94 + i, 79 + by + (i >> 1), 1);
    }

    // Bumper struts extending to near-side guide rollers
    rect(18, 92 + by, 34, 98 + by, 2);
    rect(20, 94 + by, 32, 95 + by, 1);
    rect(118, 95 + by, 136, 101 + by, 2);
    rect(120, 97 + by, 134, 98 + by, 1);

    // Near-side chunky yellow wheels!
    drawWheel(46, 105 + wy, 19, spin, false);
    drawWheel(106, 105 + wy, 19, spin, false);

    // Near-side guide rollers
    drawRoller(19, 99 + by, 8.5, -spin * 1.6);
    drawRoller(135, 103 + by, 8.5, spin * 1.6);

    // Speed motion ticks trailing behind
    if (t % 2 === 0) {
      rect(8, 76 + by, 20, 77 + by, 1);
      rect(7, 84 + by, 15, 85 + by, 1);
    } else {
      rect(11, 80 + by, 22, 81 + by, 1);
      rect(9, 70 + by, 17, 71 + by, 1);
    }

    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (buf[i]) continue;
        if (buf[i-1]||buf[i+1]||buf[i-S]||buf[i+S]||
            buf[i-S-1]||buf[i-S+1]||buf[i+S-1]||buf[i+S+1]||
            buf[i-2]||buf[i+2]||buf[i-2*S]||buf[i+2*S]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mini4wd_mono;
},
function(){
const rchelicopter_mono = (() => {
  // ラジコンヘリコプター 12fps・36コマ
  const S = 156, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  const pset = (x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rect = (x0, y0, x1, y1, v) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) pset(x, y, v);
  };
  const rectD = (x0, y0, x1, y1, d) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) pset(x, y, dither(x, y, d));
  };
  const cap = (x0, y0, x1, y1, r, v) => {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l2));
        if (Math.hypot(x - (x0 + dx * t), y - (y0 + dy * t)) <= r) pset(x, y, v);
      }
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const hy = Math.round(Math.sin(u * Math.PI * 2) * 7.5);
    const cy = 80 + hy;
    const cx = 89;

    buf.fill(0);
    // Landing skids
    rect(71, cy + 21, 77, cy + 33, 2);
    rect(97, cy + 21, 103, cy + 33, 2);
    rect(73, cy + 22, 74, cy + 31, 1);
    rect(99, cy + 22, 100, cy + 31, 1);
    cap(61, cy + 34, 113, cy + 34, 3.0, 2);
    cap(113, cy + 34, 119, cy + 29, 2.4, 2);
    cap(62, cy + 33, 112, cy + 33, 1.0, 1);

    // Tail boom extending left
    for (let x = 23; x <= 68; x++) {
      const th = x < 38 ? 3 : x < 54 ? 5 : 7;
      for (let y = cy - th + 1; y <= cy + 4; y++) {
        if (y === cy - th + 1 || y === cy + 4) { pset(x, y, 2); continue; }
        const redBand = x >= 40 && x <= 47;
        pset(x, y, y === cy - th + 2 ? 1 : dither(x, y, redBand ? 9.5 : 4.5));
      }
    }

    // Vertical tail fin stabilizer
    for (let i = 0; i <= 22; i++) {
      const y = cy - 15 + i;
      const xL = 17 + (i < 11 ? 11 - i : 0);
      const xR = 30 - Math.round(i * 0.2);
      for (let x = xL; x <= xR; x++) {
        if (x === xL || x === xR || i === 0 || i === 22) pset(x, y, 2);
        else pset(x, y, x <= xL + 2 ? 1 : dither(x, y, y > cy + 2 ? 10.5 : 7.5));
      }
    }

    // Spinning tail rotor!
    const tAng = (t % 4) * (Math.PI / 4);
    const tx = Math.cos(tAng) * 11, ty = Math.sin(tAng) * 11;
    cap(20 - tx, cy + 2 - ty, 20 + tx, cy + 2 + ty, 2.4, 2);
    cap(20 - tx, cy + 2 - ty, 20 + tx, cy + 2 + ty, 1.0, 1);
    for (let y = cy - 1; y <= cy + 5; y++)
      for (let x = 17; x <= 23; x++)
        if ((x - 20) * (x - 20) + (y - (cy + 2)) * (y - (cy + 2)) <= 9) pset(x, y, 2);
    pset(19, cy + 1, 1); pset(20, cy + 1, 1);

    // Coaxial main rotor mast & swashplate
    rect(78, cy - 38, 86, cy - 9, 2);
    rect(81, cy - 37, 82, cy - 10, 1);
    rect(74, cy - 26, 90, cy - 21, 2);
    rect(76, cy - 24, 88, cy - 23, 1);

    // Dual counter-rotating coaxial blades!
    const rW1 = 21 + Math.round(Math.abs(Math.cos(u * Math.PI * 12)) * 37);
    const rW2 = 21 + Math.round(Math.abs(Math.sin(u * Math.PI * 12)) * 37);
    const topY = cy - 38, botY = cy - 28;
    // Upper rotor
    if (rW1 > 34) {
      rect(82 - rW1, topY - 3, 83 + rW1, topY - 3, 1);
    }
    rect(82 - rW1, topY - 1, 83 + rW1, topY + 3, 2);
    rect(82 - rW1 + 3, topY, 83 + rW1 - 3, topY + 1, 1);
    rectD(82 - rW1, topY, 82 - rW1 + 5, topY + 2, 4);
    rectD(83 + rW1 - 5, topY, 83 + rW1, topY + 2, 4);
    // Lower rotor
    if (rW2 > 34) {
      rect(82 - rW2, botY - 3, 83 + rW2, botY - 3, 1);
    }
    rect(82 - rW2, botY - 1, 83 + rW2, botY + 3, 2);
    rect(82 - rW2 + 3, botY, 83 + rW2 - 3, botY + 1, 1);
    rectD(82 - rW2, botY, 82 - rW2 + 5, botY + 2, 8);
    rectD(83 + rW2 - 5, botY, 83 + rW2, botY + 2, 8);
    // Rotor hub dome cap
    rect(78, topY - 5, 86, topY, 2);
    rect(80, topY - 4, 83, topY - 2, 1);

    // Teardrop red-and-white streamlined fuselage
    for (let dy = -20; dy <= 23; dy++) {
      for (let dx = -34; dx <= 40; dx++) {
        const rx = dx < 0 ? 33.0 : 39.5;
        const ry = dy < 0 ? 19.5 : 22.0;
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d > 1.0) continue;
        if (d > 0.90) { pset(cx + dx, cy + dy, 2); continue; }
        const whiteLine = 4 - dx * 0.16;
        let v;
        if (dy > whiteLine) {
          // Crisp white lower belly with light shadow near bottom
          const tone = dy > 14 ? 5.5 : dy > 8 ? 1.8 : 0;
          v = (Math.abs(dy - whiteLine) < 1.6) ? 2 : dither(cx + dx, cy + dy, tone);
        } else {
          // Rich red upper canopy in woodcut mid-dark halftone
          let tone = dy < -12 && dx < 12 ? 4.5 : dx > 24 ? 10.5 : 8.5;
          if (dx > -21 && dx < -9 && dy > -8 && dy < 14) tone = 7.5;
          v = dither(cx + dx, cy + dy, tone);
          if (dy < -13 && dy > -16 && dx >= -16 && dx <= 0) v = 1;
        }
        // Glossy cockpit windshield canopy
        if (dx >= 2 && dy >= -15 && dy <= 7) {
          const cd = (dx * dx) / 1320 + ((dy + 2) * (dy + 2)) / 260;
          if (cd < 1.0) {
            if (cd > 0.84) v = 2;
            else {
              const band = dx * 0.65 + dy * 1.1;
              v = (band > 2 && band < 8) || (band > 11 && band < 13.5) ? 1 : dither(cx + dx, cy + dy, 12.5);
            }
          }
        }
        pset(cx + dx, cy + dy, v);
      }
    }
    // Side intake vent
    rect(71, cy - 3, 81, cy + 5, 2);
    rect(73, cy - 1, 79, cy, 1);
    rect(73, cy + 2, 79, cy + 3, 1);

    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (buf[i]) continue;
        if (buf[i-1]||buf[i+1]||buf[i-S]||buf[i+S]||
            buf[i-S-1]||buf[i-S+1]||buf[i+S-1]||buf[i+S+1]||
            buf[i-2]||buf[i+2]||buf[i-2*S]||buf[i+2*S]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rchelicopter_mono;
},
function(){
const rcboat_mono = (() => {
  // ラジコンボート 12fps・36コマ
  const S = 156, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const bobY = Math.sin(u * Math.PI * 2) * 5.2;
    const tilt = Math.sin(u * Math.PI * 2 + 0.7) * 0.055;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const cx0 = 80, cy0 = 84 + bobY;

    buf.fill(0);
    const put = (lx, ly, v) => {
      const rx = lx - 80, ry = ly - 84;
      const x = Math.round(cx0 + rx * ct - ry * st);
      const y = Math.round(cy0 + rx * st + ry * ct);
      if (x >= 4 && x < S - 4 && y >= 4 && y < S - 4) buf[y * S + x] = v;
    };
    const rput = (x0, y0, x1, y1, v) => {
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) put(x, y, v);
    };

    // Antenna mast sweeping back
    for (let i = 0; i <= 31; i++) {
      const ax = 60 - i * 0.35, ay = 61 - i;
      put(ax, ay, 2); put(ax + 1, ay, 1); put(ax + 2, ay, 2);
    }
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -3; dx <= 3; dx++)
        if (dx * dx + dy * dy <= 9) put(49 + dx, 29 + dy, dx + dy < -1 ? 1 : 2);

    // Stern rudder & shaft
    rput(27, 83, 36, 100, 2);
    rput(29, 85, 34, 98, 1);
    rput(23, 87, 29, 90, 2);

    // Fast-spinning silver propeller!
    const pAng = (t % 4) * (Math.PI / 4);
    const pxD = Math.cos(pAng) * 12, pyD = Math.sin(pAng) * 12;
    for (let s = -1; s <= 1; s += 0.08) {
      const bx = 21 + pxD * s, by = 89 + pyD * s;
      rput(Math.round(bx - 2), Math.round(by - 2), Math.round(bx + 2), Math.round(by + 2), 2);
    }
    for (let s = -0.85; s <= 0.85; s += 0.08) {
      const bx = 21 + pxD * s, by = 89 + pyD * s;
      put(Math.round(bx), Math.round(by), 1);
    }
    // Speed flash tick
    if (t % 2 === 0) {
      rput(10, 82, 14, 83, 1); rput(9, 92, 13, 93, 1);
    } else {
      rput(10, 94, 14, 95, 1); rput(9, 80, 13, 81, 1);
    }

    // Sleek yellow & black pointed hull (right-facing sharp prow)
    for (let x = 32; x <= 140; x++) {
      let yTop, yBot;
      if (x < 60) { yTop = 64; yBot = 98; }
      else if (x < 97) { yTop = 64 + Math.round((x - 60) * 0.22); yBot = 98 - Math.round((x - 60) * 0.08); }
      else {
        const k = (x - 97) / 43;
        yTop = Math.round(72 + k * 9.5);
        yBot = Math.round(95 - k * 12.2);
      }
      if (yBot < yTop) continue;
      for (let y = yTop; y <= yBot; y++) {
        if (y <= yTop + 1 || y >= yBot - 1 || x <= 33) { put(x, y, 2); continue; }
        const splitY = 83 - Math.round((x - 42) * 0.08);
        let v;
        if (y >= splitY + 6) {
          // Bold black lower hull with crisp white reflection line
          v = (y === splitY + 8 && x < 120) ? 1 : dither(x, y, y >= yBot - 4 ? 15 : 13.5);
        } else if (y >= splitY + 2) {
          v = dither(x, y, 8.5); // racing stripe
        } else {
          // Bright yellow upper deck (clean airy woodcut!)
          let tone = y <= yTop + 4 ? 0 : y >= splitY - 2 ? 4.5 : 2.0;
          const chev = x - (y - 64) * 0.9;
          if (chev > 53 && chev < 62 && y > 68 && y < 85) tone = 13.5;
          else if (chev > 68 && chev < 73 && y > 70 && y < 85) tone = 14.5;
          v = dither(x, y, tone);
        }
        put(x, y, v);
      }
    }

    // Raised rear cowling scoop behind windshield
    for (let x = 36; x <= 68; x++) {
      const yTop = x < 50 ? 53 + Math.round((50 - x) * 0.4) : 53 + Math.round((x - 50) * 0.3);
      for (let y = yTop; y <= 66; y++) {
        if (y === yTop || y === yTop + 1 || x === 36) put(x, y, 2);
        else put(x, y, y < yTop + 4 ? 1 : dither(x, y, 3.0));
      }
    }
    // Engine vent louvers
    for (const vx of [42, 47, 52]) rput(vx, 60, vx + 2, 63, 2);

    // Curved translucent windshield canopy
    for (let x = 59; x <= 93; x++) {
      const yTop = Math.round(53 + (x - 59) * 0.48);
      for (let y = yTop; y <= 70; y++) {
        if (y <= yTop + 2 || y >= 69 || x <= 60) put(x, y, 2);
        else {
          const band = (x - 59) + (y - yTop) * 1.4;
          const shine = (band > 8 && band < 15) || (band > 19 && band < 22);
          put(x, y, shine ? 1 : dither(x, y, 6.5));
        }
      }
    }
    // Stern bumper rail
    rput(31, 61, 37, 68, 2);
    rput(33, 63, 35, 66, 1);

    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (buf[i]) continue;
        if (buf[i-1]||buf[i+1]||buf[i-S]||buf[i+S]||
            buf[i-S-1]||buf[i-S+1]||buf[i+S-1]||buf[i+S+1]||
            buf[i-2]||buf[i+2]||buf[i-2*S]||buf[i+2*S]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rcboat_mono;
},
function(){
const rccontroller_mono = (() => {
  // ラジコン送信機 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const base = new Uint8Array(S * S);
  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  const pset = (x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rect = (x0, y0, x1, y1, v) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) pset(x, y, v);
  };
  const rectD = (x0, y0, x1, y1, d) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) pset(x, y, dither(x, y, d));
  };
  const circ = (cx, cy, r, v) => {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) pset(x, y, v);
  };
  const cap = (x0, y0, x1, y1, r, v) => {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l2));
        if (Math.hypot(x - (x0 + dx * t), y - (y0 + dy * t)) <= r) pset(x, y, v);
      }
    }
  };

  // Pre-render static dark transmitter chassis + antenna + outline
  buf.fill(0);
  // Telescoping silver antenna
  rect(72, 50, 84, 58, 2); rectD(74, 51, 82, 57, 4); rect(75, 51, 76, 57, 1);
  rect(74, 39, 82, 50, 2); rect(76, 40, 77, 49, 1); rectD(78, 40, 80, 49, 8);
  rect(75, 27, 81, 39, 2); rect(77, 28, 78, 38, 1);
  rect(76, 17, 80, 27, 2); rect(77, 18, 78, 26, 1);
  circ(78, 15, 5.2, 2); circ(78, 15, 3.2, 1); pset(79, 16, 2);

  // Top shoulder bump handles
  rect(38, 50, 56, 58, 2); rectD(40, 52, 54, 56, 8); rect(41, 52, 53, 53, 1);
  rect(100, 50, 118, 58, 2); rectD(102, 52, 116, 56, 8); rect(103, 52, 115, 53, 1);

  // Main boxy dark charcoal transmitter body
  for (let y = 57; y <= 135; y++) {
    for (let x = 23; x <= 132; x++) {
      const c1 = (x < 30 || x > 125) && (y < 64 || y > 128);
      if (c1 && (Math.min(x - 23, 132 - x) + Math.min(y - 57, 135 - y) < 8)) continue;
      if (y <= 59 || y >= 133 || x <= 25 || x >= 130) { pset(x, y, 2); continue; }
      let d = 12.2;
      if (y <= 63) d = 1.5;
      else if (y <= 67) d = 6.5;
      else if (y >= 127) d = 14.5;
      else if (x <= 30) d = 6.5;
      else if (x >= 125) d = 14.5;
      pset(x, y, dither(x, y, d));
    }
  }
  // Inner recessed metallic faceplate
  rect(31, 66, 124, 126, 2);
  rect(33, 68, 122, 124, 1);
  rectD(35, 70, 120, 122, 10.5);
  // Subtle light bevel bar across faceplate top
  rect(35, 69, 120, 70, 1);
  // Accent horizontal strip along lower panel
  rect(38, 113, 117, 119, 2);
  rectD(40, 115, 115, 117, 6.5);
  rect(40, 115, 115, 115, 1);
  // Speaker grille slots bottom-center
  for (let i = 0; i < 4; i++) rect(65 + i * 7, 123, 68 + i * 7, 129, 2);

  // Power slide switch below LED
  rect(72, 87, 84, 99, 2);
  rect(74, 89, 82, 93, 1);
  rectD(74, 94, 82, 97, 9);

  // Rim highlight corners
  rect(31, 59, 44, 60, 1);

  base.set(buf);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (buf[i]) continue;
      if (buf[i-1]||buf[i+1]||buf[i-S]||buf[i+S]||
          buf[i-S-1]||buf[i-S+1]||buf[i+S-1]||buf[i+S+1]||
          buf[i-2]||buf[i+2]||buf[i-2*S]||buf[i+2*S]) base[i] = 2;
    }
  }

  function drawStick(gx, gy, dx, dy) {
    circ(gx, gy, 15.5, 2);
    for (let y = gy - 14; y <= gy + 14; y++) {
      for (let x = gx - 14; x <= gx + 14; x++) {
        const d = Math.hypot(x - gx, y - gy);
        if (d > 14 || d < 10.8) continue;
        pset(x, y, (x - gx) + (y - gy) < 0 ? 1 : dither(x, y, 8));
      }
    }
    circ(gx, gy, 10.5, 2);
    // Cross recessed guide slot
    rect(gx - 8, gy - 2, gx + 8, gy + 2, 1);
    rect(gx - 2, gy - 8, gx + 2, gy + 8, 1);
    rect(gx - 7, gy - 1, gx + 7, gy + 1, 2);
    rect(gx - 1, gy - 7, gx + 1, gy + 7, 2);
    // Trim slider bar beneath
    rect(gx - 10, gy + 18, gx + 10, gy + 21, 2);
    rect(gx - 3, gy + 17, gx + 3, gy + 22, 1);
    // Tilted silver shaft + metallic dome knob
    const kx = gx + dx, ky = gy + dy;
    cap(gx, gy, kx, ky, 3.0, 2);
    cap(gx, gy, kx, ky, 1.3, 1);
    circ(kx, ky, 7.2, 2);
    for (let y = Math.floor(ky - 5.5); y <= Math.ceil(ky + 5.5); y++) {
      for (let x = Math.floor(kx - 5.5); x <= Math.ceil(kx + 5.5); x++) {
        const d = Math.hypot(x - kx, y - ky);
        if (d > 5.5) continue;
        const shine = (x - kx) < -0.5 && (y - ky) < -0.5 && d < 3.6;
        pset(x, y, shine ? 1 : dither(x, y, 7.5 + ((x - kx) + (y - ky)) * 0.8));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const ledOn = (t % 12) < 6;
    const ledBright = (t % 12) < 3;
    const lx = Math.round(Math.sin(u * Math.PI * 2) * 7.0);
    const ly = Math.round(Math.cos(u * Math.PI * 4) * 3.0);
    const rx = Math.round(-Math.sin(u * Math.PI * 2 + 1.0) * 3.5);
    const ry = Math.round(Math.sin(u * Math.PI * 4) * 6.5);

    buf.set(base);
    // Central blinking power LED
    rect(72, 72, 84, 82, 2);
    circ(78, 77, 4.5, ledOn ? 1 : 2);
    if (!ledOn) pset(77, 76, 1);
    if (ledBright) {
      for (const [dx, dy] of [[0,-7],[0,7],[-7,0],[7,0],[-5,-5],[5,-5],[-5,5],[5,5]]) {
        pset(78 + dx, 77 + dy, 1);
        pset(78 + dx * 0.8, 77 + dy * 0.8, 1);
      }
    }
    // Battery indicator bars
    rect(68, 104, 73, 108, 1);
    rect(76, 104, 81, 108, 1);
    rect(84, 104, 88, 108, ledOn ? 1 : 2);

    drawStick(51, 89, lx, ly);
    drawStick(105, 89, rx, ry);

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rccontroller_mono;
},
function(){
const rainbowspring_mono = (() => {
  // レインボースプリング 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);

  // Six tonal bands mapped from red->orange->yellow->green->blue->purple so each band reads clearly in 1-bit!
  const bandTones = [9.5, 5.0, 1.5, 7.0, 10.2, 11.8];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const raw = Math.sin(u * Math.PI * 2 - Math.PI * 0.5) * 0.5 + 0.5;
    const stretch = raw < 0.08 ? 0 : Math.min(1.0, Math.pow(raw, 0.85));

    buf.fill(0);
    const coils = 18;
    for (let k = 0; k < coils; k++) {
      const f = k / (coils - 1);
      const band = Math.min(5, Math.floor(f * 6));
      const baseTone = bandTones[band];

      const cxCyl = 77.5, cyCyl = 120 - k * 4.55;
      const thCyl = 0;

      const archAng = (f - 0.5) * Math.PI * 0.86;
      const cxArch = 77.5 + Math.sin(archAng) * 41.0;
      const cyArch = 104 - Math.cos(archAng) * 49.0;
      const thArch = archAng * 0.92;

      const cx = cxCyl + (cxArch - cxCyl) * stretch;
      const cy = cyCyl + (cyArch - cyCyl) * stretch;
      const th = thCyl + (thArch - thCyl) * stretch;
      const ct = Math.cos(th), st = Math.sin(th);

      const rx = 27.5 - stretch * 4.5;
      const ry = 9.5 + stretch * 4.5;
      const segs = 148;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const ex = Math.cos(a) * rx;
        const ey = Math.sin(a) * ry;
        const px0 = cx + ex * ct - ey * st;
        const py0 = cy + ex * st + ey * ct;
        const front = Math.sin(a) > 0;
        const hiSpot = Math.cos(a + 0.65) < -0.38 && front;
        const ix = Math.round(px0), iy = Math.round(py0);
        // Thick coil ribbon: 4px tall with black borders separating overlapping coils cleanly
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            const x = ix + ox, y = iy + oy;
            if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) continue;
            if (oy === 2 || oy === -2) {
              if (front || k === coils - 1) buf[y * S + x] = 2;
            } else if (hiSpot && oy <= 0) {
              buf[y * S + x] = 1;
            } else {
              const tone = front ? (oy === -1 ? Math.max(0, baseTone - 3.5) : baseTone) : Math.min(15, baseTone + 3.5);
              buf[y * S + x] = dither(x, y, tone);
            }
          }
        }
      }
    }

    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (buf[i]) continue;
        if (buf[i-1]||buf[i+1]||buf[i-S]||buf[i+S]||
            buf[i-S-1]||buf[i-S+1]||buf[i+S-1]||buf[i+S+1]||
            buf[i-2]||buf[i+2]||buf[i-2*S]||buf[i+2*S]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rainbowspring_mono;
},
function(){
const diabolo_mono = (() => {
  // ディアボロ 12fps・36コマ
  const S = 156, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);
  const pset = (x, y, v) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && ix < S - 4 && iy >= 4 && iy < S - 4) buf[iy * S + ix] = v;
  };
  const rect = (x0, y0, x1, y1, v) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) pset(x, y, v);
  };

  function thickStick(x0, y0, x1, y1) {
    const steps = 90;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const cx = x0 + (x1 - x0) * f;
      const cy = y0 + (y1 - y0) * f;
      const isGrip = f < 0.36;
      const rad = isGrip ? 5.2 : 2.8;
      for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
        for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
          const d = Math.hypot(ox, oy);
          if (d > rad) continue;
          const x = Math.round(cx + ox), y = Math.round(cy + oy);
          if (d > rad - 1.3) pset(x, y, 2);
          else if (f > 0.33 && f < 0.39) pset(x, y, 1);
          else if (f > 0.94) pset(x, y, 1);
          else if (isGrip) pset(x, y, oy < -1.2 ? 1 : dither(x, y, oy > 1.5 ? 14.5 : 12.2));
          else pset(x, y, oy < -0.5 ? 1 : dither(x, y, 12.5));
        }
      }
    }
  }

  function stringLine(x0, y0, x1, y1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = Math.round(x0 + (x1 - x0) * f);
      const y = Math.round(y0 + (y1 - y0) * f);
      pset(x, y - 1, 2);
      pset(x, y, 1);
      pset(x, y + 1, 1);
      pset(x, y + 2, 2);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let hop = 0, sag = 21, stickDip = 0;
    if (u < 0.25) {
      const k = u / 0.25;
      hop = 0; sag = 23 - Math.sin(k * Math.PI) * 6; stickDip = Math.round(Math.sin(k * Math.PI) * 4);
    } else if (u < 0.72) {
      const k = (u - 0.25) / 0.47;
      hop = Math.round(Math.sin(k * Math.PI) * 38);
      sag = 4;
      stickDip = -4;
    } else {
      const k = (u - 0.72) / 0.28;
      hop = 0; sag = 21 + Math.round(Math.sin(k * Math.PI) * 8); stickDip = Math.round(Math.sin(k * Math.PI) * 4);
    }

    buf.fill(0);
    const lx0 = 19, ly0 = 70 + stickDip, lx1 = 46, ly1 = 33 + stickDip;
    const rx0 = 136, ry0 = 70 + stickDip, rx1 = 109, ry1 = 33 + stickDip;
    thickStick(lx0, ly0, lx1, ly1);
    thickStick(rx0, ry0, rx1, ry1);

    const dcX = 78;
    const baseStringY = 102;
    const midY = baseStringY - 26 + sag;
    if (hop === 0) {
      stringLine(lx1, ly1, dcX, midY + 9);
      stringLine(rx1, ry1, dcX, midY + 9);
    } else {
      const steps = 96;
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const x = Math.round(lx1 + (rx1 - lx1) * f);
        const y = Math.round((1 - f) * (1 - f) * ly1 + 2 * (1 - f) * f * (96 - sag) + f * f * ry1);
        pset(x, y - 1, 2); pset(x, y, 1); pset(x, y + 1, 1); pset(x, y + 2, 2);
      }
    }

    // Hourglass glossy red diabolo spinning rapidly!
    const dcY = baseStringY - 4 - hop;
    const spinPhase = (t % 6) / 6;
    const rot = hop > 0 ? Math.sin(u * Math.PI * 4) * 0.10 : 0;
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let ly = -26; ly <= 26; ly++) {
      for (let lx = -34; lx <= 34; lx++) {
        const ax = Math.abs(lx);
        const halfH = ax < 6.5 ? 7.5 : 7.5 + Math.pow((ax - 6.5) / 27.5, 0.82) * 18.0;
        if (Math.abs(ly) > halfH) continue;
        const x = Math.round(dcX + lx * cr - ly * sr);
        const y = Math.round(dcY + lx * sr + ly * cr);
        if (ax >= 32.5 || Math.abs(ly) > halfH - 1.8) { pset(x, y, 2); continue; }
        let v;
        if (ax < 6.5) {
          // Polished metal axle spool
          if (Math.abs(ax - 6.5) < 1.3) v = 2;
          else v = ly < -2.2 ? 1 : dither(x, y, ly > 2.5 ? 11 : 4.5);
        } else {
          const ny = ly / halfH;
          let tone = ny < -0.45 ? 5.5 : ny > 0.45 ? 12.2 : 9.0;
          // Crisp single racing yellow band gliding vertically!
          const bandY = -0.65 + spinPhase * 1.3;
          if (ax >= 17 && ax <= 24 && Math.abs(ny - bandY) < 0.21) {
            v = Math.abs(ny - bandY) > 0.16 ? 2 : dither(x, y, ny > 0.3 ? 4.5 : 0.8);
          } else if (ax >= 10 && ax <= 26 && ny > -0.68 && ny < -0.34) {
            v = 1; // crisp plastic sheen streak!
          } else {
            v = dither(x, y, tone);
          }
          if (ax >= 29 && ax < 31) v = 2;
        }
        pset(x, y, v);
      }
    }

    // Subtle spin ticks
    if (t % 2 === 0) {
      rect(dcX - 39, dcY - 9, dcX - 38, dcY - 5, 1);
      rect(dcX + 38, dcY + 5, dcX + 39, dcY + 9, 1);
    } else {
      rect(dcX - 39, dcY + 5, dcX - 38, dcY + 9, 1);
      rect(dcX + 38, dcY - 9, dcX + 39, dcY - 5, 1);
    }

    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (buf[i]) continue;
        if (buf[i-1]||buf[i+1]||buf[i-S]||buf[i+S]||
            buf[i-S-1]||buf[i-S+1]||buf[i+S-1]||buf[i+S+1]||
            buf[i-2]||buf[i+2]||buf[i-2*S]||buf[i+2*S]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return diabolo_mono;
},
function(){
const fidgetspinner_mono = (() => {
  // ハンドスピナー 12fps・36コマ
  const S = 156, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const baseAng = u * Math.PI * 2;
    const glintAng = u * Math.PI * 6;
    const cx = 77.5, cy = 77.5;
    const lobeDist = 37.5, lobeR = 23.5, hubR = 25.0;

    const lobes = [];
    for (let k = 0; k < 3; k++) {
      const a = baseAng + k * (Math.PI * 2 / 3);
      lobes.push([cx + Math.cos(a) * lobeDist, cy + Math.sin(a) * lobeDist]);
    }

    buf.fill(0);
    for (let y = 6; y < S - 6; y++) {
      for (let x = 6; x < S - 6; x++) {
        const dx0 = x - cx, dy0 = y - cy;
        const dHub = Math.hypot(dx0, dy0) - hubR;
        let dMinLobe = 999;
        for (let k = 0; k < 3; k++) {
          const d = Math.hypot(x - lobes[k][0], y - lobes[k][1]) - lobeR;
          if (d < dMinLobe) dMinLobe = d;
        }
        const kS = 13.0;
        const h = Math.max(kS - Math.abs(dHub - dMinLobe), 0) / kS;
        const minD = Math.min(dHub, dMinLobe) - h * h * kS * 0.25;
        if (minD > 0) continue;

        let v;
        if (minD > -2.4) {
          v = 2; // crisp outer chamfer edge
        } else {
          const angPix = Math.atan2(dy0, dx0);
          let inHole = false;
          for (let k = 0; k < 3; k++) {
            const lx = x - lobes[k][0], ly = y - lobes[k][1];
            const ld = Math.hypot(lx, ly);
            if (ld < 15.0) {
              inHole = true;
              if (ld >= 12.2) v = (lx + ly < 0) ? 1 : 2;
              else if (ld >= 6.8) {
                // Steel ball bearings inside outer race!
                const ba = Math.atan2(ly, lx) - glintAng * 0.5;
                const ball = Math.cos(ba * 6) > 0.22;
                v = ball ? ((lx + ly < 0) ? 1 : dither(x, y, 4.5)) : 2;
              } else {
                v = 0; // true cutout hollow ring center!
              }
              break;
            } else if (ld < 17.5) {
              v = 2;
              inHole = true;
              break;
            }
          }
          if (!inHole) {
            const topLight = (dx0 * -0.6 + dy0 * -0.8) / 56;
            const dg = Math.cos(angPix - glintAng);
            if (minD > -6.0) {
              if (dg > 0.68) v = 1;
              else if (dg > 0.35) v = dither(x, y, 3.5);
              else v = dither(x, y, topLight > 0.1 ? 6.5 : 11.2);
            } else {
              let tone = topLight > 0.2 ? 7.5 : topLight < -0.18 ? 12.5 : 10.0;
              if (dg > 0.84) tone = 0;
              else if (dg > 0.66) tone = 3.5;
              v = dither(x, y, tone);
            }
          }
          // Central silver ball bearing cap!
          const hd = Math.hypot(dx0, dy0);
          if (hd < 18.5) {
            if (hd >= 16.0 || (hd >= 12.5 && hd < 13.8)) v = 2;
            else if (hd >= 13.8) v = (dx0 + dy0 < 0) ? 1 : dither(x, y, 7.5);
            else {
              const shine = (dx0 < -2 && dy0 < -2 && hd < 8.5) || (dx0 + dy0 < -6 && hd < 11.5);
              v = shine ? 1 : dither(x, y, 3.5 + (dx0 + dy0) * 0.38);
            }
          }
        }
        buf[y * S + x] = v;
      }
    }

    // Crisp sweeping speed arcs outside lobes
    for (let k = 0; k < 3; k++) {
      const a0 = baseAng + k * (Math.PI * 2 / 3) - 0.52;
      for (let s = 0; s < 15; s++) {
        const a = a0 - s * 0.032;
        const x = Math.round(cx + Math.cos(a) * 65.5);
        const y = Math.round(cy + Math.sin(a) * 65.5);
        if (x >= 4 && x < S - 4 && y >= 4 && y < S - 4) {
          buf[y * S + x] = s < 10 ? 1 : 2;
          if (s < 7) buf[(y + 1) * S + x] = 1;
        }
      }
    }

    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (buf[i]) continue;
        if (buf[i-1]||buf[i+1]||buf[i-S]||buf[i+S]||
            buf[i-S-1]||buf[i-S+1]||buf[i+S-1]||buf[i+S+1]||
            buf[i-2]||buf[i+2]||buf[i-2*S]||buf[i+2*S]) out[i] = 2;
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fidgetspinner_mono;
},
function(){
const bubblepoptoy_mono = (() => {
  // ぷちぷちシリコン玩具 12fps・48コマ
  const S = 156, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const buf = new Uint8Array(S * S);
  const base = new Uint8Array(S * S);
  const dither = (x, y, d) => (B4[y & 3][x & 3] < d ? 2 : 1);

  const rowCounts = [3, 4, 5, 4, 3];
  // 5 horizontal rainbow bands mapped to distinct 1-bit tones (red, orange, yellow, green, blue)
  const rowTones = [9.5, 5.2, 1.4, 7.2, 11.2];
  const cx = 77.5, cy = 75.5, rx = 60.0, ry = 54.0;

  // Build static silicone disc + outer rows
  buf.fill(0);
  // 3/4 underside thickness lip
  for (let y = 20; y <= 140; y++) {
    for (let x = 14; x <= 142; x++) {
      const d = ((x - cx) * (x - cx)) / (rx * rx) + ((y - (cy + 7.5)) * (y - (cy + 7.5))) / (ry * ry);
      if (d <= 1.0 && y > cy) {
        const band = Math.min(4, Math.max(0, Math.floor(((y - 24) / 108) * 5)));
        buf[y * S + x] = dither(x, y, Math.min(13.2, rowTones[band] + 2.2));
      }
    }
  }
  // Main oval disc face
  for (let y = 18; y <= 134; y++) {
    for (let x = 14; x <= 142; x++) {
      const d = ((x - cx) * (x - cx)) / (rx * rx) + ((y - cy) * (y - cy)) / (ry * ry);
      if (d > 1.0) continue;
      if (d > 0.945) { buf[y * S + x] = 2; continue; }
      const bandF = ((y - 21.5) / 108.0) * 5;
      const band = Math.min(4, Math.max(0, Math.floor(bandF)));
      const seam = bandF % 1;
      const baseT = rowTones[band];
      if (d > 0.80) {
        const topLeft = (x - cx) * -0.5 + (y - cy) * -0.85 > 0;
        let tVal = topLeft ? Math.max(0, baseT - 3.5) : baseT + 3.0;
        if (d > 0.89 && topLeft && (x - cx) < -16 && (y - cy) < -14) buf[y * S + x] = 1;
        else buf[y * S + x] = dither(x, y, tVal);
      } else {
        buf[y * S + x] = (seam < 0.08 && band > 0) ? 2 : dither(x, y, baseT);
      }
    }
  }

  function drawBubble(bx, by, baseT, pop) {
    const rad = 8.8;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const dist = Math.hypot(dx, dy);
        if (dist > rad) continue;
        const gx = bx + dx, gy = by + dy;
        let v;
        if (pop > 0.55) {
          // Concave pushed-in! Dark shadow upper-left, crisp bright rim bottom-right
          if (dist > rad - 1.6) v = 2;
          else if (dx + dy < -1.0) v = dither(gx, gy, Math.min(15, baseT + 5.5));
          else if (dx + dy > 4.2) v = 1;
          else v = dither(gx, gy, Math.min(14, baseT + 2.5));
        } else if (pop > 0.15) {
          // Flat mid-pop transition ring
          v = dist > rad - 2.0 ? 2 : dither(gx, gy, baseT + 1.0);
        } else {
          // Plump convex glossy dome!
          if (dist > rad - 1.5) v = 2;
          else if (dx <= -1.5 && dy <= -1.5 && dist < 5.0) v = 1;
          else if (dx + dy < -1.5) v = dither(gx, gy, Math.max(0, baseT - 3.5));
          else if (dx + dy > 4.2) v = dither(gx, gy, Math.min(14.5, baseT + 4.5));
          else v = dither(gx, gy, baseT);
        }
        buf[gy * S + gx] = v;
      }
    }
  }

  // Draw static rows (0, 1, 3, 4)
  for (let r = 0; r < 5; r++) {
    if (r === 2) continue;
    const cnt = rowCounts[r];
    const by = Math.round(33 + r * 21.2);
    for (let k = 0; k < cnt; k++) {
      const bx = Math.round(cx + (k - (cnt - 1) * 0.5) * 19.8);
      drawBubble(bx, by, rowTones[r], 0);
    }
  }

  base.set(buf);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (buf[i]) continue;
      if (buf[i-1]||buf[i+1]||buf[i-S]||buf[i+S]||
          buf[i-S-1]||buf[i-S+1]||buf[i+S-1]||buf[i+S+1]||
          buf[i-2]||buf[i+2]||buf[i-2*S]||buf[i+2*S]) base[i] = 2;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    buf.set(base);
    const by = Math.round(33 + 2 * 21.2);
    for (let i = 0; i < 5; i++) {
      const start = i * 4;
      const d = (t - start + N) % N;
      let p = 0;
      if (d < 3) p = 0.45 + d * 0.25;
      else if (d < 20) p = 1;
      else if (d < 24) p = 1 - (d - 20) * 0.25;
      const bx = Math.round(cx + (i - 2) * 19.8);
      drawBubble(bx, by, rowTones[2], p);
    }
    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bubblepoptoy_mono;
}
]);
