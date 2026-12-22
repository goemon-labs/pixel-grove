window.pixelBatch("3611-mono",[
function(){
const marionette_mono = (() => {
  // 操り人形 12fps・48コマ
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
  const line = (x0, y0, x1, y1, v) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= steps; i++) {
      pset(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, v);
    }
  };
  const disc = (cx, cy, r, v) => {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
        if (dx * dx + dy * dy <= r * r) pset(cx + dx, cy + dy, v);
  };
  const discD = (cx, cy, r, tone, border = true) => {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        if (border && d > r - 1.3) pset(cx + dx, cy + dy, 2);
        else pset(cx + dx, cy + dy, dither(Math.round(cx + dx), Math.round(cy + dy), tone + (dx + dy) * 0.45));
      }
    }
  };
  const limb = (x0, y0, x1, y1, r, tone) => {
    const steps = 26;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          if (d > r - 1.2) pset(px, py, 2);
          else pset(px, py, dither(px, py, tone + (dx + dy) * 0.9));
        }
      }
    }
  };
  const bar = (x0, y0, x1, y1, r, tone) => {
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          if (d > r - 1.1) pset(px, py, 2);
          else pset(px, py, dy < -0.8 ? 1 : dither(px, py, tone));
        }
      }
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const sway = Math.sin(u * Math.PI * 2);
    const bounce = Math.sin(u * Math.PI * 4);
    const tilt = sway * 0.14;
    const cb = Math.cos(tilt), sb = Math.sin(tilt);
    const bx = 77, by = 24;
    const barPt = (lx, ly) => [Math.round(bx + lx * cb - ly * sb), Math.round(by + lx * sb + ly * cb)];

    const [hlX, hlY] = barPt(-36, 0);
    const [hrX, hrY] = barPt(36, 0);
    const [flX, flY] = barPt(-19, 6);
    const [frX, frY] = barPt(19, 6);
    const [hdTX, hdTY] = barPt(0, 2);

    const bobY = Math.round(bounce * 2.5);
    const pCx = 77 + Math.round(sway * 3.0);
    const pHeadY = 66 + bobY;
    const lHandLift = Math.round(Math.max(-8, Math.min(15, -sway * 12)));
    const rHandLift = Math.round(Math.max(-8, Math.min(15, sway * 12)));
    const lLegLift = Math.round(Math.max(-4, Math.min(15, sway * 11)));
    const rLegLift = Math.round(Math.max(-4, Math.min(15, -sway * 11)));

    const lHandX = pCx - 28, lHandY = 93 - lHandLift + bobY;
    const rHandX = pCx + 28, rHandY = 93 - rHandLift + bobY;
    const lKneeX = pCx - 15, lKneeY = 114 - lLegLift + bobY;
    const rKneeX = pCx + 15, rKneeY = 114 - rLegLift + bobY;

    buf.fill(0);
    // Crisp white control strings with subtle dark shadow edge so visible everywhere
    for (const [x0, y0, x1, y1] of [[hlX,hlY,lHandX,lHandY],[hrX,hrY,rHandX,rHandY],[flX,flY,lKneeX,lKneeY],[frX,frY,rKneeX,rKneeY],[hdTX,hdTY,pCx,pHeadY-11]]) {
      line(x0, y0, x1, y1, 1);
    }

    // Wooden cross controller bar
    const [f1x, f1y] = barPt(-21, -8), [f2x, f2y] = barPt(21, 8);
    bar(f1x, f1y, f2x, f2y, 3.2, 7.5);
    const [m1x, m1y] = barPt(-38, 0), [m2x, m2y] = barPt(38, 0);
    bar(m1x, m1y, m2x, m2y, 3.5, 9.0);
    discD(bx, by, 4.8, 3.0);
    pset(bx - 1, by - 1, 1);
    disc(hlX, hlY, 2.2, 1); disc(hrX, hrY, 2.2, 1);

    // Legs (left blue/dark, right red/mid)
    limb(pCx - 8, 101 + bobY, lKneeX, lKneeY, 4.8, 10.5);
    limb(lKneeX, lKneeY, lKneeX - 4, lKneeY + 15, 4.5, 10.5);
    limb(lKneeX - 4, lKneeY + 15, lKneeX - 13, lKneeY + 17, 4.4, 7.5);
    discD(lKneeX - 15, lKneeY + 15, 3.0, 2.0);

    limb(pCx + 8, 101 + bobY, rKneeX, rKneeY, 4.8, 7.5);
    limb(rKneeX, rKneeY, rKneeX + 4, rKneeY + 15, 4.5, 7.5);
    limb(rKneeX + 4, rKneeY + 15, rKneeX + 13, rKneeY + 17, 4.4, 10.5);
    discD(rKneeX + 15, rKneeY + 15, 3.0, 2.0);

    // Arms (left red, right blue)
    limb(pCx - 13, 80 + bobY, lHandX + 4, lHandY + 2, 4.5, 7.5);
    discD(lHandX, lHandY, 4.5, 1.0);
    limb(pCx + 13, 80 + bobY, rHandX - 4, rHandY + 2, 4.5, 10.5);
    discD(rHandX, rHandY, 4.5, 1.0);

    // Harlequin diamond tunic torso
    for (let y = 76 + bobY; y <= 104 + bobY; y++) {
      const half = Math.round(11 + (y - (76 + bobY)) * 0.22);
      for (let x = pCx - half; x <= pCx + half; x++) {
        if (x === pCx - half || x === pCx + half || y === 76 + bobY || y === 104 + bobY) {
          pset(x, y, 2); continue;
        }
        const rightHalf = x >= pCx;
        const ck = ((x - pCx + 24) >> 3) + ((y - 76 - bobY) >> 3);
        const isDark = rightHalf ? ((ck & 1) === 0) : ((ck & 1) === 1);
        pset(x, y, y >= 101 + bobY ? dither(x, y, 3.0) : dither(x, y, isDark ? 11.2 : 5.5));
      }
    }
    // White scalloped jester neck ruff collar + buttons
    for (let x = pCx - 15; x <= pCx + 15; x++) {
      const sc = Math.round(Math.abs(Math.sin((x - pCx) * 0.42)) * 3.5);
      for (let y = 74 + bobY; y <= 78 + bobY + sc; y++) {
        pset(x, y, y === 78 + bobY + sc || x === pCx - 15 || x === pCx + 15 ? 2 : 1);
      }
    }
    disc(pCx, 87 + bobY, 2.0, 2); pset(pCx, 87 + bobY, 1);
    disc(pCx, 95 + bobY, 2.0, 2); pset(pCx, 95 + bobY, 1);

    // Round wooden painted head
    discD(pCx, pHeadY, 11.5, 0.8);
    // Cute eyes, rosy cheek dots & smile
    disc(pCx - 4, pHeadY, 1.8, 2);
    disc(pCx + 4, pHeadY, 1.8, 2);
    disc(pCx - 7, pHeadY + 4, 1.6, 2); pset(pCx - 7, pHeadY + 4, 1);
    disc(pCx + 7, pHeadY + 4, 1.6, 2); pset(pCx + 7, pHeadY + 4, 1);
    line(pCx - 3, pHeadY + 6, pCx + 3, pHeadY + 6, 2);

    // Twin-horned jester cap + bells
    for (let i = 0; i <= 16; i++) {
      const arch = i < 8 ? i * 0.55 : 4.4 - (i - 8) * 0.55;
      discD(pCx - 6 - i, pHeadY - 9 - arch, 3.4 - i * 0.08, 6.2);
      discD(pCx + 6 + i, pHeadY - 9 - arch, 3.4 - i * 0.08, 10.8);
    }
    for (let dx = -11; dx <= 11; dx++) {
      for (let dy = -11; dy <= -7; dy++) {
        pset(pCx + dx, pHeadY + dy, dy === -11 || dy === -7 ? 2 : dither(pCx + dx, pHeadY + dy, dx < 0 ? 5.8 : 11.0));
      }
    }
    discD(pCx - 23, pHeadY - 9, 4.2, 2.0); pset(pCx - 24, pHeadY - 10, 1);
    discD(pCx + 23, pHeadY - 9, 4.2, 2.0); pset(pCx + 22, pHeadY - 10, 1);

    out.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (buf[i]) continue;
        if (buf[i-1]||buf[i+1]||buf[i-S]||buf[i+S]||
            buf[i-S-1]||buf[i-S+1]||buf[i+S-1]||buf[i+S+1]) out[i] = 2;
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
return marionette_mono;
},
function(){
const handpuppet_mono = (() => {
  // パペット人形 12fps・36コマ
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
  const disc = (cx, cy, r, v) => {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
        if (dx * dx + dy * dy <= r * r) pset(cx + dx, cy + dy, v);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const uShift = (u + 0.11) % 1;
    let open = 0;
    if (uShift < 0.24) open = Math.sin((uShift / 0.24) * Math.PI);
    else if (uShift >= 0.34 && uShift < 0.58) open = Math.sin(((uShift - 0.34) / 0.24) * Math.PI);
    else open = 0.20 + 0.10 * Math.sin(u * Math.PI * 2);

    const upperLift = -open * 0.30;
    const lowerDrop = open * 0.38;
    const finWiggle = Math.round(Math.sin(u * Math.PI * 8) * 2.8);

    buf.fill(0);
    // Soft cloth neck & cuff body
    for (let y = 68; y <= 134; y++) {
      const f = (y - 68) / 66;
      const xL = Math.round(30 - f * 4);
      const xR = Math.round(74 + f * 6);
      for (let x = xL; x <= xR; x++) {
        if (x === xL || x === xR || y === 134 || y === 133) { pset(x, y, 2); continue; }
        let d = x <= xL + 8 ? 3.5 : x >= xR - 9 ? 9.5 : 6.0;
        if ((y === 101 || y === 116) && x > xL + 10 && x < xR - 10) { pset(x, y, 2); continue; }
        // Stitched felt cuff dots
        if (y >= 126 && y <= 128 && (x % 6 < 3)) { pset(x, y, 1); continue; }
        pset(x, y, dither(x, y, d));
      }
    }

    // Soft triangular felt back fins wiggling
    const fins = [[31, 61, 0], [23, 83, 1], [21, 106, -1]];
    for (const [fx, fy, ph] of fins) {
      const wy = fy + finWiggle * (ph === 0 ? 1 : ph);
      for (let i = 0; i <= 15; i++) {
        const hw = Math.round(8.5 - i * 0.52);
        for (let k = -hw; k <= hw; k++) {
          const edge = i === 0 || Math.abs(k) >= hw - 1;
          pset(fx - i, wy + k, edge ? 2 : dither(fx - i, wy + k, k < 0 ? 1.5 : k > 3 ? 6.5 : 3.2));
        }
      }
    }

    const pivotX = 59, pivotY = 72;
    const cu = Math.cos(upperLift), su = Math.sin(upperLift);
    const cl = Math.cos(lowerDrop), sl = Math.sin(lowerDrop);

    // Dark red mouth interior cavity + tongue
    for (let x = 53; x <= 120; x++) {
      const yTop = Math.round(pivotY + (x - pivotX) * su / Math.max(0.5, cu)) - 2;
      const yBot = Math.round(pivotY + (x - pivotX) * sl / Math.max(0.5, cl)) + 4;
      if (x > 106 && yBot - yTop > 55) continue;
      for (let y = yTop; y <= yBot; y++) {
        if (Math.hypot(x - 67, y - 72) > 53 && x > 102) continue;
        if (y >= yBot - 11 && x >= 68 && x <= 102) {
          pset(x, y, y === yBot - 11 ? 2 : dither(x, y, y <= yBot - 8 ? 5.5 : 8.5));
        } else {
          pset(x, y, dither(x, y, 13.5));
        }
      }
    }

    // Lower jaw hinged downward + zigzag white teeth
    for (let lx = 0; lx <= 66; lx++) {
      const th = lx < 42 ? 17 : Math.round(17 - (lx - 42) * 0.45);
      for (let ly = 0; ly <= th; ly++) {
        const x = Math.round(pivotX + lx * cl - ly * sl);
        const y = Math.round(pivotY + lx * sl + ly * cl);
        if (ly <= 1 || ly >= th - 1 || lx >= 65) pset(x, y, 2);
        else pset(x, y, dither(x, y, ly < 5 ? 3.5 : ly > th - 4 ? 9.8 : 6.2));
      }
    }
    for (let k = 0; k < 4; k++) {
      const lx0 = 17 + k * 11;
      for (let tx = 0; tx <= 8; tx++) {
        const h = Math.round(7 - Math.abs(tx - 4) * 1.4);
        for (let ty = 1; ty <= h; ty++) {
          const x = Math.round(pivotX + (lx0 + tx) * cl - (-ty) * sl);
          const y = Math.round(pivotY + (lx0 + tx) * sl + (-ty) * cl);
          pset(x, y, (tx === 0 || tx === 8 || ty === h) ? 2 : 1);
        }
      }
    }

    // Upper snout & skull hinged upward + teeth
    for (let lx = -30; lx <= 70; lx++) {
      let yTop = -30;
      if (lx < -9) yTop = -21 + Math.round((-9 - lx) * 0.42);
      else if (lx < 26) yTop = -32;
      else yTop = -30 + Math.round((lx - 26) * 0.25);
      if (lx > 58) yTop += Math.round((lx - 58) * 0.7);
      for (let ly = yTop; ly <= 2; ly++) {
        const x = Math.round(pivotX + lx * cu - ly * su);
        const y = Math.round(pivotY + lx * su + ly * cu);
        if (ly <= yTop + 1 || ly >= 1 || lx <= -29 || lx >= 69) pset(x, y, 2);
        else {
          let d = 5.8;
          if (ly <= yTop + 5) d = 1.5;
          else if (ly <= yTop + 10) d = 3.2;
          else if (ly >= -3) d = 9.5;
          if (lx >= 50 && lx <= 56 && ly >= -19 && ly <= -15) pset(x, y, 2);
          else if (lx >= -4 && lx <= 8 && ly >= -11 && ly <= -5) pset(x, y, dither(x, y, 2.5));
          else pset(x, y, dither(x, y, d));
        }
      }
    }
    for (let k = 0; k < 5; k++) {
      const lx0 = 13 + k * 11;
      for (let tx = 0; tx <= 8; tx++) {
        const h = Math.round(9 - Math.abs(tx - 4) * 1.8);
        for (let ty = 1; ty <= h; ty++) {
          const x = Math.round(pivotX + (lx0 + tx) * cu - ty * su);
          const y = Math.round(pivotY + (lx0 + tx) * su + ty * cu);
          pset(x, y, (tx === 0 || tx === 8 || ty === h) ? 2 : 1);
        }
      }
    }

    // Two big round cloth eyes perched on snout!
    const eye1X = Math.round(pivotX + 4 * cu - (-34) * su);
    const eye1Y = Math.round(pivotY + 4 * su + (-34) * cu);
    const eye2X = Math.round(pivotX + 24 * cu - (-31) * su);
    const eye2Y = Math.round(pivotY + 24 * su + (-31) * cu);
    for (const [ex, ey, r] of [[eye1X, eye1Y, 12.5], [eye2X, eye2Y, 10.5]]) {
      disc(ex, ey, r, 2);
      disc(ex, ey, r - 2.2, 1);
      disc(ex + 3, ey, 4.2, 2);
      disc(ex + 1.5, ey - 2.0, 1.5, 1);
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
return handpuppet_mono;
},
function(){
const actionfigure_mono = (() => {
  // 可動ヒーローフィギュア 12fps・48コマ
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
  const rectB = (x0, y0, x1, y1, tone) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        pset(x, y, (x === x0 || x === x1 || y === y0 || y === y1) ? 2 : dither(x, y, y <= y0 + 2 ? 1.5 : tone));
  };
  const disc = (cx, cy, r, v) => {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
        if (dx * dx + dy * dy <= r * r) pset(cx + dx, cy + dy, v);
  };
  const discD = (cx, cy, r, tone) => {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        if (d > r - 1.5) pset(cx + dx, cy + dy, 2);
        else pset(cx + dx, cy + dy, (dx < -r * 0.2 && dy < -r * 0.2) ? 1 : dither(Math.round(cx + dx), Math.round(cy + dy), tone + (dx + dy) * 0.5));
      }
    }
  };
  const caps = (x0, y0, x1, y1, r, tone) => {
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          if (d > r - 1.4) pset(px, py, 2);
          else pset(px, py, dx < -r * 0.3 ? dither(px, py, Math.max(0, tone - 4)) : dither(px, py, tone + (dx + dy) * 0.45));
        }
      }
    }
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let raise = 0;
    if (u < 0.25) raise = u / 0.25;
    else if (u < 0.58) raise = 1;
    else if (u < 0.85) raise = 1 - (u - 0.58) / 0.27;
    const ease = raise * raise * (3 - 2 * raise);
    const gemFlash = (t >= 16 && t <= 26) ? Math.sin(((t - 16) / 10) * Math.PI) : 0;

    buf.fill(0);
    // Hero legs standing solidly with articulated ball joints
    caps(66, 95, 60, 112, 6.8, 8.8);
    discD(60, 112, 6.8, 11.5);
    caps(60, 116, 58, 131, 6.8, 3.0);
    rectB(46, 131, 64, 139, 8.5);

    caps(89, 95, 95, 112, 6.8, 8.8);
    discD(95, 112, 6.8, 11.5);
    caps(95, 116, 97, 131, 6.8, 3.0);
    rectB(91, 131, 109, 139, 8.5);

    // Pelvis + joint pins + belt buckle
    rectB(61, 86, 94, 98, 8.5);
    disc(64, 93, 4.0, 2); pset(63, 92, 1);
    disc(91, 93, 4.0, 2); pset(90, 92, 1);
    rectB(59, 82, 96, 88, 3.2);
    rectB(69, 80, 86, 89, 1.5);
    rect(75, 83, 80, 86, 2);

    // Red torso suit
    for (let y = 55; y <= 83; y++) {
      const w = y < 72 ? 19 : 15;
      for (let x = 77 - w; x <= 78 + w; x++) {
        if (x === 77 - w || x === 78 + w) pset(x, y, 2);
        else pset(x, y, dither(x, y, x < 68 ? 5.5 : x > 86 ? 11.5 : 8.5));
      }
    }
    // Silver sculpted retro chest plate
    for (let y = 55; y <= 75; y++) {
      const w = y < 65 ? 17 : Math.round(17 - (y - 65) * 1.1);
      for (let x = 77 - w; x <= 78 + w; x++) {
        if (x <= 77 - w + 1 || x >= 78 + w - 1 || y <= 56 || y >= 74) pset(x, y, 2);
        else pset(x, y, dither(x, y, y < 61 && x < 74 ? 0.5 : y > 68 ? 4.5 : 2.0));
      }
    }
    // Central chest gem flashing!
    disc(77, 64, 6.8, 2);
    disc(77, 64, 4.8, gemFlash > 0.35 ? 1 : dither(77, 64, 4.5));
    pset(75, 62, 1); pset(76, 62, 1);
    if (gemFlash > 0.25) {
      const ray = gemFlash > 0.7 ? 12 : 7;
      for (let i = 5; i <= ray; i++) {
        pset(77 - i, 64, 1); pset(77 + i, 64, 1);
        pset(77, 64 - i, 1); pset(77, 64 + i, 1);
      }
      if (gemFlash > 0.6) {
        for (let i = 4; i <= 8; i++) {
          pset(77 - i, 64 - i, 1); pset(77 + i, 64 - i, 1);
          pset(77 - i, 64 + i, 1); pset(77 + i, 64 + i, 1);
        }
      }
    }

    // Viewer's RIGHT arm (relaxed resting pose)
    discD(101, 59, 8.2, 3.0);
    caps(103, 64, 110, 78, 6.2, 8.5);
    discD(110, 78, 4.8, 12.0);
    caps(110, 82, 112, 95, 6.0, 2.8);
    discD(112, 97, 5.2, 8.5);

    // Viewer's LEFT arm (figure's right arm raises powerfully upward!)
    discD(53, 59, 8.2, 3.0);
    const eX = 44 - Math.round(ease * 6);
    const eY = 76 - Math.round(ease * 13);
    caps(51, 64, eX, eY, 6.2, 8.5);
    discD(eX, eY, 4.8, 12.0);
    const hX = Math.round(eX - ease * 6);
    const hY = Math.round(eY + (1 - ease * 2.1) * 19);
    caps(eX, eY, hX, hY, 6.0, 2.8);
    discD(hX, hY, 6.2, 8.5);

    // Neck & retro hero helmet head with silver visor & bold crest
    rectB(72, 48, 83, 55, 10.5);
    for (let dy = -15; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = (dx * dx) / 169 + (dy * dy) / 215;
        if (d > 1.0) continue;
        if (d > 0.85) pset(77 + dx, 38 + dy, 2);
        else pset(77 + dx, 38 + dy, (dy < -8 && dx < 4) ? 1 : dither(77 + dx, 38 + dy, dx < -4 ? 4.5 : dx > 6 ? 11.5 : 8.5));
      }
    }
    rectB(61, 36, 65, 43, 2.5);
    rectB(90, 36, 94, 43, 3.5);
    // Visor eyes!
    rect(68, 36, 87, 43, 2);
    rect(70, 38, 85, 41, 1);
    rect(75, 38, 80, 41, 2);
    // Crest fin
    rectB(74, 19, 81, 34, 2.0);
    rect(76, 23, 79, 28, 1);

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
return actionfigure_mono;
},
function(){
const windupduck_mono = (() => {
  // ぜんまいアヒル 12fps・24コマ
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
  const disc = (cx, cy, r, v) => {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
        if (dx * dx + dy * dy <= r * r) pset(cx + dx, cy + dy, v);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const rockY = Math.round(Math.sin(u * Math.PI * 4) * 3.0);
    const footStep = Math.sin(u * Math.PI * 4);
    const keySpin = Math.abs(Math.cos(u * Math.PI * 4));
    const keySpan = 4.5 + keySpin * 13.5;

    buf.fill(0);
    // Two orange webbed feet paddling alternately
    const drawFoot = (fx, fy, lift) => {
      const y = fy + lift;
      rect(fx - 4, y - 9, fx + 3, y, 2);
      rect(fx - 2, y - 8, fx + 1, y - 1, dither(fx, y, 5.5));
      for (let dx = -9; dx <= 13; dx++) {
        const fh = dx > 2 ? 6.5 : 4.5;
        for (let dy = 0; dy <= fh; dy++) {
          const edge = dy === 0 || dy >= fh - 1 || dx === -9 || dx === 13;
          pset(fx + dx, y + dy, edge ? 2 : dither(fx + dx, y + dy, dy < 2 ? 2.5 : 6.2));
        }
      }
    };
    drawFoot(69, 116, Math.round(-footStep * 7.5));
    drawFoot(87, 118, Math.round(footStep * 7.5));

    // Silver butterfly wind-up key protruding from back, spinning smoothly!
    const kx = 36, ky = 74 + rockY;
    rect(kx + 2, ky + 1, kx + 16, ky + 7, 2);
    rect(kx + 3, ky + 3, kx + 15, ky + 4, 1);
    for (const dir of [-1, 1]) {
      const cyL = ky + 4 + dir * (keySpan * 0.85);
      const ryL = Math.max(3.5, keySpan * 0.72);
      for (let dy = -Math.ceil(ryL); dy <= Math.ceil(ryL); dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const d = (dx * dx) / 68 + (dy * dy) / (ryL * ryL);
          if (d <= 1.05 && d >= 0.22) {
            const x = kx - 4 + dx, y = Math.round(cyL + dy);
            pset(x, y, (d > 0.84 || d < 0.36) ? 2 : (dx < 0 && dy < 0) ? 1 : dither(x, y, 4.5));
          }
        }
      }
    }
    rect(kx - 8, ky, kx, ky + 8, 2);
    rect(kx - 6, ky + 2, kx - 2, ky + 4, 1);

    // Chubby rounded yellow duck body + pert tail
    const cy = 87 + rockY;
    for (let dy = -26; dy <= 30; dy++) {
      for (let dx = -34; dx <= 34; dx++) {
        const d = (dx * dx) / 1140 + (dy * dy) / 760;
        if (d > 1.0) continue;
        if (d > 0.90) { pset(80 + dx, cy + dy, 2); continue; }
        let tone = dy < -14 && dx < 12 ? 0.5 : dy > 16 || dx > 22 ? 4.8 : 2.0;
        pset(80 + dx, cy + dy, dither(80 + dx, cy + dy, tone));
      }
    }
    // Tail tip
    for (let i = 0; i <= 14; i++) {
      const hw = Math.max(0, 7 - i * 0.45);
      for (let j = -hw; j <= hw; j++) {
        const x = 49 - i, y = cy - 7 - i * 0.45 + j;
        pset(x, y, (Math.abs(j) >= hw - 1.2) ? 2 : dither(x, y, j < 0 ? 0.8 : 4.2));
      }
    }

    // Rounded head forward-right
    const hx = 93, hy = 53 + rockY;
    for (let dy = -23; dy <= 23; dy++) {
      for (let dx = -23; dx <= 23; dx++) {
        const d = (dx * dx + dy * dy) / 530;
        if (d > 1.0) continue;
        if (d > 0.88) { pset(hx + dx, hy + dy, 2); continue; }
        let tone = dy < -12 && dx < 8 ? 0.2 : dy > 13 || dx > 14 ? 4.5 : 1.8;
        pset(hx + dx, hy + dy, dither(hx + dx, hy + dy, tone));
      }
    }
    // Glossy plastic head glint
    rect(82, 36 + rockY, 89, 39 + rockY, 1);

    // Orange duck bill facing right
    for (let dx = 0; dx <= 22; dx++) {
      const yT = dx < 10 ? -2 : 0;
      const yB = dx < 17 ? 11 : 8;
      for (let dy = yT; dy <= yB; dy++) {
        const edge = dy === yT || dy === yB || dx === 22;
        if (edge) pset(hx + 17 + dx, hy + 2 + dy, 2);
        else if (dy === 4 && dx < 17) pset(hx + 17 + dx, hy + 2 + dy, 2);
        else pset(hx + 17 + dx, hy + 2 + dy, dither(hx + 17 + dx, hy + 2 + dy, dy < 2 ? 2.5 : 6.8));
      }
    }

    // Shiny round black eye + cheek blush
    disc(hx + 9, hy - 4, 5.8, 2);
    disc(hx + 7, hy - 6, 2.0, 1);
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -4; dx <= 4; dx++)
        if (dx * dx / 16 + dy * dy / 4 <= 1) pset(hx + 2 + dx, hy + 8 + dy, dither(hx + dx, hy + dy, 5.5));

    // Rounded side wing
    const wingBob = Math.round(Math.sin(u * Math.PI * 4 + 0.8) * 2.5);
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -17; dx <= 15; dx++) {
        const d = (dx * dx) / 285 + (dy * dy) / 165;
        if (d > 1.0) continue;
        if (d > 0.78 && dy > -2) pset(76 + dx, cy + 2 + wingBob + dy, 2);
        else pset(76 + dx, cy + 2 + wingBob + dy, dither(76 + dx, cy + wingBob + dy, dy < -6 ? 0.5 : dy > 5 ? 5.2 : 2.2));
      }
    }

    // Tiny motion sparkle near spinning key
    if (t % 3 === 0) {
      rect(20, ky - 11, 22, ky - 9, 1);
      rect(18, ky + 12, 20, ky + 14, 1);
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
return windupduck_mono;
},
function(){
const windupmouse_mono = (() => {
  // ぜんまいネズミ 12fps・24コマ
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
  const disc = (cx, cy, r, v) => {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
        if (dx * dx + dy * dy <= r * r) pset(cx + dx, cy + dy, v);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const jitter = Math.round(Math.sin(u * Math.PI * 8) * 2.8);
    const earBob = Math.round(Math.sin(u * Math.PI * 6) * 3.0);
    const tailWave = Math.sin(u * Math.PI * 4) * 8.0;
    const keySpin = Math.abs(Math.cos(u * Math.PI * 4));
    const keySpan = 4.5 + keySpin * 13.5;

    buf.fill(0);
    const cy = 89 + jitter;

    // Long curved pink rubber mouse tail wagging playfully behind
    for (let i = 0; i <= 40; i++) {
      const f = i / 40;
      const tx = 50 - f * 32;
      const ty = cy + 8 - Math.sin(f * Math.PI * 1.3) * 17 + tailWave * f;
      disc(tx, ty, 3.6, 2);
      disc(tx, ty, 1.9, dither(Math.round(tx), Math.round(ty), 3.0));
    }

    // Far rounded ear
    disc(89, cy - 23 + earBob, 12.5, 2);
    disc(89, cy - 23 + earBob, 8.2, dither(89, cy - 23, 3.2));

    // Tiny hidden plastic wheels underneath belly
    const wRot = t % 2;
    for (const wx of [63, 101]) {
      disc(wx, cy + 25, 6.8, 2);
      disc(wx, cy + 25, 3.6, dither(wx, cy + 25, 11));
      pset(wx - 2 + wRot * 4, cy + 25, 1);
      pset(wx, cy + 23, 1);
    }

    // Plump gray teardrop plastic mouse body (right-facing)
    for (let dy = -24; dy <= 24; dy++) {
      for (let dx = -40; dx <= 44; dx++) {
        const ryB = dx > 8 ? 23.5 * Math.max(0.25, 1 - (dx - 8) / 39.0) : 23.5;
        const rxB = dx < 0 ? 39.0 : 44.0;
        const d = (dx * dx) / (rxB * rxB) + (dy * dy) / (ryB * ryB);
        if (d > 1.0) continue;
        if (d > 0.88) { pset(86 + dx, cy + dy, 2); continue; }
        let tone = 6.2;
        if (dy < -ryB * 0.50 && dx < 24) tone = 2.0;
        else if (dy < -ryB * 0.15) tone = 4.2;
        else if (dy > ryB * 0.52) tone = 10.2;
        pset(86 + dx, cy + dy, dither(86 + dx, cy + dy, tone));
      }
    }
    // Glossy plastic highlight bar along back
    rect(65, cy - 17, 83, cy - 14, 1);

    // Near rounded gray & pink ear bobbing
    disc(76, cy - 21 + earBob, 14.5, 2);
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 12.2) continue;
        if (d > 8.2) pset(76 + dx, cy - 21 + earBob + dy, dither(76 + dx, cy + dy, 5.2));
        else if (d > 7.0) pset(76 + dx, cy - 21 + earBob + dy, 2);
        else pset(76 + dx, cy - 21 + earBob + dy, dither(76 + dx, cy + dy, (dx < -2 && dy < -2) ? 0.5 : 3.0));
      }
    }

    // Round pink nose tip + shiny eye + whiskers
    disc(131, cy + 2, 6.2, 2);
    disc(131, cy + 2, 4.2, dither(131, cy + 2, 3.2));
    pset(129, cy, 1); pset(130, cy, 1);
    disc(110, cy - 4, 5.5, 2);
    disc(108, cy - 6, 1.8, 1);
    // Tiny whiskers
    rect(118, cy + 4, 124, cy + 5, 2);
    rect(117, cy + 8, 123, cy + 9, 2);

    // Prominent silver side butterfly wind-up key spinning in place!
    const kx = 68, ky = cy + 4;
    for (const dir of [-1, 1]) {
      const lx = kx + dir * (keySpan * 0.78);
      const rxL = Math.max(3.2, keySpan * 0.65);
      for (let dx = -Math.ceil(rxL); dx <= Math.ceil(rxL); dx++) {
        for (let dy = -9; dy <= 9; dy++) {
          const d = (dx * dx) / (rxL * rxL) + (dy * dy) / 72;
          if (d <= 1.05 && d >= 0.25) {
            const x = Math.round(lx + dx), y = ky + dy;
            pset(x, y, (d > 0.85 || d < 0.36) ? 2 : (dx < 0 && dy < 0) ? 1 : dither(x, y, 4.0));
          }
        }
      }
    }
    disc(kx, ky, 6.2, 2);
    disc(kx, ky, 4.0, 1);
    pset(kx + 1, ky + 1, 2);

    if (t % 2 === 0) {
      rect(kx - 17, ky - 13, kx - 15, ky - 11, 1);
      rect(kx + 16, ky + 12, kx + 18, ky + 14, 1);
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
return windupmouse_mono;
},
function(){
const plushcat_mono = (() => {
  // ネコのぬいぐるみ 12fps・48コマ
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
  const disc = (cx, cy, r, v) => {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
        if (dx * dx + dy * dy <= r * r) pset(cx + dx, cy + dy, v);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const headTilt = 0.04 + Math.sin(u * Math.PI * 2) * 0.075;
    const tailSway = Math.sin(u * Math.PI * 2 + 0.6) * 11.0;

    buf.fill(0);
    // Soft calico tail swaying behind
    for (let i = 0; i <= 32; i++) {
      const f = i / 32;
      const tx = 48 - f * 19 + tailSway * f * 0.7;
      const ty = 110 - f * 32 - Math.abs(tailSway) * 0.2 * f;
      const r = f > 0.72 ? 8.2 : 6.6;
      const tone = f > 0.55 ? 12.2 : f > 0.25 ? 6.5 : 0.8;
      disc(tx, ty, r + 1.6, 2);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
          if (dx * dx + dy * dy <= r * r) pset(tx + dx, ty + dy, dither(Math.round(tx + dx), Math.round(ty + dy), tone));
    }

    // Plump sitting white calico body with brown & dark patches
    for (let dy = -26; dy <= 32; dy++) {
      for (let dx = -32; dx <= 32; dx++) {
        const w = 26.5 + (dy + 26) * 0.16;
        const d = (dx * dx) / (w * w) + (dy * dy) / 1020;
        if (d > 1.0) continue;
        if (d > 0.90) { pset(80 + dx, 102 + dy, 2); continue; }
        let tone = (dx > 16 || dy > 21) ? 3.5 : (dx > 8 || dy > 13) ? 1.5 : 0.0;
        if (dx < -8 && dy > -6 && dy < 15 && Math.hypot(dx + 19, dy - 4) < 13.5) {
          tone = dy > 8 ? 8.5 : 6.2; // brown calico patch
        }
        if (dx > 8 && dy > 0 && dy < 22 && Math.hypot(dx - 21, dy - 11) < 11.8) {
          tone = 12.2; // dark charcoal patch
        }
        pset(80 + dx, 102 + dy, dither(80 + dx, 102 + dy, tone));
      }
    }
    // Haunch bumps & front paws
    for (const [px, py, tV] of [[55,119,1.2],[105,119,3.5]]) {
      disc(px, py, 13, 2);
      for (let dy = -11; dy <= 11; dy++)
        for (let dx = -11; dx <= 11; dx++)
          if (dx * dx + dy * dy <= 121) pset(px + dx, py + dy, dither(px + dx, py + dy, tV));
    }
    for (const px of [70, 90]) {
      disc(px, 127, 8.8, 2);
      disc(px, 127, 6.4, 1);
      pset(px - 2, 131, 2); pset(px + 2, 131, 2);
      pset(px - 2, 130, 2); pset(px + 2, 130, 2);
    }

    // Red collar ribbon & golden bell
    for (let dx = -25; dx <= 25; dx++) {
      const ry = Math.round(78 + Math.cos(dx * 0.066) * 3.5);
      for (let oy = -4; oy <= 4; oy++) {
        pset(80 + dx, ry + oy, (oy === -4 || oy === 4) ? 2 : dither(80 + dx, ry + oy, oy < -1 ? 5.5 : 9.2));
      }
    }
    // Ribbon bow tails
    for (const dir of [-1, 1]) {
      for (let i = 0; i <= 8; i++) {
        pset(80 + dir * (7 + i), 86 + i, 2);
        pset(80 + dir * (8 + i), 86 + i, dither(80, i, 8.5));
        pset(80 + dir * (9 + i), 86 + i, 2);
      }
    }
    // Round bell
    disc(80, 87, 7.0, 2);
    disc(80, 87, 4.8, 1);
    pset(80, 89, 2); pset(79, 89, 2); pset(81, 89, 2); pset(80, 90, 2); pset(80, 91, 2);

    // Tilting plump calico head!
    const hx = 80, hy = 53;
    const ct = Math.cos(headTilt), st = Math.sin(headTilt);
    const hput = (lx, ly, v) => {
      pset(hx + lx * ct - ly * st, hy + lx * st + ly * ct, v);
    };
    // Triangular plush ears (left brown, right dark)
    for (let i = 0; i <= 22; i++) {
      const y = -38 + i;
      const hw = Math.round(2 + i * 0.65);
      for (let x = -hw; x <= hw; x++) {
        const edge = Math.abs(x) >= hw - 2 || i <= 2;
        const inner = Math.abs(x) < hw - 5 && i > 7;
        hput(-21 + x, y, edge ? 2 : inner ? dither(x, y, 2.5) : dither(x, y, 6.8));
        hput(21 + x, y, edge ? 2 : inner ? dither(x, y, 2.5) : dither(x, y, 12.2));
      }
    }
    // Oval cat head
    for (let ly = -25; ly <= 25; ly++) {
      for (let lx = -34; lx <= 34; lx++) {
        const d = (lx * lx) / 1156 + (ly * ly) / 625;
        if (d > 1.0) continue;
        if (d > 0.89) { hput(lx, ly, 2); continue; }
        let tone = (lx > 19 || ly > 16) ? 3.0 : (ly > 10) ? 1.2 : 0.0;
        if (lx < -8 && ly < -2 && Math.hypot(lx + 23, ly + 13) < 18.0) tone = 6.5;
        if (lx > 8 && ly < 0 && Math.hypot(lx - 23, ly + 11) < 16.5) tone = 12.2;
        hput(lx, ly, dither(Math.round(hx + lx), Math.round(hy + ly), tone));
      }
    }
    // Sweet bead eyes, nose, cat mouth & blush
    for (const ex of [-13, 13]) {
      for (let dy = -4; dy <= 3; dy++)
        for (let dx = -3; dx <= 3; dx++)
          if (dx * dx / 9 + dy * dy / 16 <= 1) hput(ex + dx, 2 + dy, 2);
      hput(ex - 1, 0, 1); hput(ex - 1, -1, 1);
    }
    for (let dy = 0; dy <= 3; dy++)
      for (let dx = -3 + dy; dx <= 3 - dy; dx++) hput(dx, 6 + dy, 2);
    for (const [mx, my] of [[-5,11],[-4,12],[-3,13],[-2,12],[-1,11],[0,10],[1,11],[2,12],[3,13],[4,12],[5,11]]) {
      hput(mx, my, 2); hput(mx, my + 1, 2);
    }
    for (const cx of [-21, 21]) {
      for (let dx = -3; dx <= 3; dx++) hput(cx + dx, 8, dither(cx + dx, 8, 5.5));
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
return plushcat_mono;
},
function(){
const plushdino_mono = (() => {
  // 恐竜のぬいぐるみ 12fps・48コマ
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
  const disc = (cx, cy, r, v) => {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
        if (dx * dx + dy * dy <= r * r) pset(cx + dx, cy + dy, v);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const breathe = Math.sin(u * Math.PI * 2);
    const bellyPuff = Math.round(breathe * 3.4);
    const armBob = Math.round(Math.sin(u * Math.PI * 4) * 4.5);
    const headBob = Math.round(breathe * 2.2);

    buf.fill(0);
    // Yellow triangular felt back spikes!
    const spikes = [[72,21+headBob,-1],[57,36+headBob,-2],[46,57+headBob,-3],[42,80,-3],[34,101,-2]];
    for (const [sx, sy, tilt] of spikes) {
      for (let i = 0; i <= 15; i++) {
        const hw = Math.max(0, 8.5 - i * 0.55);
        for (let k = -hw; k <= hw; k++) {
          const edge = i === 0 || Math.abs(k) >= hw - 1.3;
          const x = sx - i, y = sy + k + i * tilt * 0.14;
          pset(x, y, edge ? 2 : dither(Math.round(x), Math.round(y), k < 0 ? 0.5 : 3.2));
        }
      }
    }

    // Thick cute plush tail sweeping left
    for (let i = 0; i <= 34; i++) {
      const f = i / 34;
      const r = 18.0 - f * 11.0;
      const tx = 59 - f * 36, ty = 110 - f * 6 - Math.sin(f * Math.PI) * 4;
      disc(tx, ty, r + 1.5, 2);
    }
    for (let i = 0; i <= 34; i++) {
      const f = i / 34;
      const r = 16.5 - f * 10.5;
      const tx = 59 - f * 36, ty = 110 - f * 6 - Math.sin(f * Math.PI) * 4;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
          if (dx * dx + dy * dy <= r * r) pset(tx + dx, ty + dy, dither(Math.round(tx + dx), Math.round(ty + dy), dy > r * 0.35 ? 9.5 : 6.0));
    }

    // Far stubby arm
    disc(106, 89 + armBob, 8.8, 2);
    for (let dy = -7; dy <= 7; dy++)
      for (let dx = -7; dx <= 7; dx++)
        if (dx * dx + dy * dy <= 49) pset(106 + dx, 89 + armBob + dy, dither(106 + dx, 89 + dy, 8.8));

    // Chubby sitting dino body
    const bx = 78, by = 95;
    const rxB = 31.5 + bellyPuff, ryB = 31.5;
    for (let dy = -ryB; dy <= ryB; dy++) {
      for (let dx = -rxB; dx <= rxB + 4; dx++) {
        const w = rxB + (dy > 4 ? 4 : 0);
        const d = (dx * dx) / (w * w) + (dy * dy) / (ryB * ryB);
        if (d > 1.0) continue;
        if (d > 0.90) { pset(bx + dx, by + dy, 2); continue; }
        let tone = (dx < -14 && dy < -6) ? 3.0 : (dx > 17 || dy > 19) ? 9.5 : 6.2;
        pset(bx + dx, by + dy, dither(bx + dx, by + dy, tone));
      }
    }
    // Soft plush cream belly patch!
    for (let dy = -21; dy <= 23; dy++) {
      for (let dx = -8; dx <= 23; dx++) {
        const rw = 16.0 + bellyPuff * 0.7;
        const d = ((dx - 6) * (dx - 6)) / (rw * rw) + ((dy - 2) * (dy - 2)) / 410;
        if (d > 1.0) continue;
        if (d > 0.86) pset(bx + 4 + dx, by + 4 + dy, 2);
        else pset(bx + 4 + dx, by + 4 + dy, dither(bx + dx, by + dy, dx < 4 && dy < -4 ? 0 : 1.5));
      }
    }

    // Sitting legs & feet
    for (const [lx, ly, r, tV] of [[65,123,14.5,6.5],[74,129,8.5,5.0],[101,125,11.0,8.5]]) {
      disc(lx, ly, r, 2);
      for (let dy = -Math.ceil(r - 2); dy <= Math.ceil(r - 2); dy++)
        for (let dx = -Math.ceil(r - 2); dx <= Math.ceil(r - 2); dx++)
          if (dx * dx + dy * dy <= (r - 2) * (r - 2)) pset(lx + dx, ly + dy, dither(lx + dx, ly + dy, tV));
    }

    // Near stubby arm bobbing happily
    disc(82, 87 - armBob, 10.5, 2);
    for (let dy = -8.5; dy <= 8.5; dy++)
      for (let dx = -8.5; dx <= 8.5; dx++)
        if (dx * dx + dy * dy <= 72) pset(82 + dx, 87 - armBob + dy, dither(82 + dx, 87 + dy, dx < -2 && dy < -2 ? 2.5 : 6.2));

    // Plump dino head facing slightly right
    const hx = 84, hy = 51 + headBob;
    for (let dy = -24; dy <= 24; dy++) {
      for (let dx = -25; dx <= 32; dx++) {
        const rx = dx < 0 ? 25.0 : 32.0;
        const ry = dx > 17 ? 18.8 : 23.8;
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d > 1.0) continue;
        if (d > 0.89) { pset(hx + dx, hy + dy, 2); continue; }
        let tone = (dy < -13 && dx < 12) ? 1.5 : (dy < -4 && dx < 16) ? 3.5 : (dy > 13 || dx > 23) ? 9.5 : 6.0;
        pset(hx + dx, hy + dy, dither(hx + dx, hy + dy, tone));
      }
    }
    // Cute stitched bead eye, nostril, blush & smile
    disc(hx + 11, hy - 4, 5.8, 2);
    disc(hx + 9, hy - 6, 2.0, 1);
    disc(hx + 23, hy - 4, 2.0, 2);
    for (let dx = -4; dx <= 4; dx++) {
      pset(hx + 6 + dx, hy + 4, dither(hx + dx, hy, 5.0));
      pset(hx + 6 + dx, hy + 5, dither(hx + dx, hy + 1, 5.0));
    }
    pset(hx + 19, hy + 8, 2); pset(hx + 20, hy + 8, 2); pset(hx + 21, hy + 8, 2); pset(hx + 22, hy + 7, 2);
    pset(hx + 19, hy + 9, 2); pset(hx + 20, hy + 9, 2); pset(hx + 21, hy + 9, 2); pset(hx + 22, hy + 8, 2);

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
return plushdino_mono;
},
function(){
const plushwhale_mono = (() => {
  // クジラのぬいぐるみ 12fps・48コマ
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
  const disc = (cx, cy, r, v) => {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
        if (dx * dx + dy * dy <= r * r) pset(cx + dx, cy + dy, v);
  };

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const bobY = Math.round(Math.sin(u * Math.PI * 2) * 6.5);
    const finFlap = Math.sin(u * Math.PI * 4) * 6.8;
    const tailFlap = Math.sin(u * Math.PI * 4 - 0.6) * 8.5;
    const cy = 80 + bobY;

    buf.fill(0);
    // Forked plush tail fluke flapping softly on left
    const tBX = 40, tBY = cy + 2;
    const drawLobe = (dxEnd, dyEnd, tone) => {
      for (let i = 0; i <= 22; i++) {
        const f = i / 22;
        disc(tBX + dxEnd * f, tBY + dyEnd * f + tailFlap * 0.8, 7.6 - f * 2.8 + 1.5, 2);
      }
      for (let i = 0; i <= 22; i++) {
        const f = i / 22;
        const r = 7.6 - f * 2.8;
        const lx = tBX + dxEnd * f, ly = tBY + dyEnd * f + tailFlap * 0.8;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
            if (dx * dx + dy * dy <= r * r) pset(lx + dx, ly + dy, dither(Math.round(lx + dx), Math.round(ly + dy), f < 0.35 ? tone + 1.5 : tone));
      }
    };
    drawLobe(-19, -24, 3.2);
    drawLobe(-21, 18, 5.8);

    // Far stubby pectoral flipper
    for (let i = 0; i <= 12; i++) {
      const f = i / 12;
      disc(110 + f * 12, cy + 21 + f * 7 - finFlap * 0.7, 7.8 - f * 3.0, 2);
    }
    for (let i = 0; i <= 12; i++) {
      const f = i / 12;
      const r = 5.6 - f * 2.2;
      const lx = 110 + f * 12, ly = cy + 21 + f * 7 - finFlap * 0.7;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
          if (dx * dx + dy * dy <= r * r) pset(lx + dx, ly + dy, dither(Math.round(lx + dx), Math.round(ly + dy), 8.2));
    }

    // Plump pastel-blue & white-ribbed whale body!
    for (let dy = -34; dy <= 34; dy++) {
      for (let dx = -50; dx <= 50; dx++) {
        const ry = dx < 0 ? 32.8 * Math.max(0.32, 1 - ((-dx) / 55.0) * 0.75) : 33.8;
        const rx = dx < 0 ? 48.5 : 45.5;
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d > 1.0) continue;
        if (d > 0.91) { pset(86 + dx, cy + dy, 2); continue; }
        const bellyY = 12 - Math.max(0, dx * 0.14);
        if (dy >= bellyY && dx > -34) {
          if (Math.abs(dy - bellyY) < 1.8) { pset(86 + dx, cy + dy, 2); continue; }
          const rib = dx > -12 && dx < 34 && (dy === 15 || dy === 21 || dy === 27);
          pset(86 + dx, cy + dy, rib ? 2 : dither(86 + dx, cy + dy, dy > 25 ? 2.2 : 0.0));
        } else {
          let tone = (dy < -22 && dx > -12 && dx < 30) ? 1.5 : (dy < -10 && dx > -24) ? 3.5 : (dy > bellyY - 4) ? 7.8 : 5.2;
          pset(86 + dx, cy + dy, dither(86 + dx, cy + dy, tone));
        }
      }
    }
    // Forehead gleam dot
    disc(101, cy - 23, 3.0, 1);
    // Bead eye, blush & sweet smile
    disc(110, cy - 2, 4.8, 2);
    disc(108, cy - 4, 1.6, 1);
    for (let dx = -4; dx <= 4; dx++) pset(103 + dx, cy + 5, dither(103 + dx, cy + 5, 5));
    pset(118, cy + 6, 2); pset(119, cy + 6, 2); pset(120, cy + 6, 2); pset(121, cy + 5, 2);
    pset(118, cy + 7, 2); pset(119, cy + 7, 2); pset(120, cy + 7, 2); pset(121, cy + 6, 2);

    // Near pectoral flipper flapping softly
    for (let i = 0; i <= 18; i++) {
      const f = i / 18;
      disc(86 - f * 19, cy + 15 + f * 6 + finFlap, Math.max(4.5, 9.6 - f * 3.0), 2);
    }
    for (let i = 0; i <= 18; i++) {
      const f = i / 18;
      const fx = 86 - f * 19, fy = cy + 15 + f * 6 + finFlap;
      const r = Math.max(2.6, 7.2 - f * 2.8);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
          if (dx * dx + dy * dy <= r * r) pset(fx + dx, fy + dy, dither(Math.round(fx + dx), Math.round(fy + dy), f < 0.4 ? 2.5 : 5.2));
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
return plushwhale_mono;
},
function(){
const squishytoy_mono = (() => {
  // ぷにぷにスクイーズ 12fps・48コマ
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

  const sprinkles = [
    [-0.58,-0.35,1,0.3],[-0.25,-0.58,2,-0.4],[0.18,-0.60,1,0.6],
    [0.52,-0.38,2,-0.3],[0.64,-0.02,1,0.5],[0.48,0.34,2,-0.5],
    [0.14,0.56,1,0.2],[-0.22,0.55,2,-0.3],[-0.54,0.36,1,0.4],
    [-0.68,0.04,2,-0.4],[-0.42,-0.14,2,0.8],[0.38,-0.14,1,-0.7]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let sq = 0;
    if (u < 0.20) sq = Math.sin((u / 0.20) * Math.PI * 0.5);
    else if (u < 0.38) sq = 1;
    else if (u < 0.88) sq = Math.pow(1 - (u - 0.38) / 0.50, 1.35);

    const rx = 52.0 + sq * 10.5;
    const ry = 38.0 - sq * 9.5;
    const hThick = 24.0 - sq * 10.0;
    const holeRx = 15.5 + sq * 3.0;
    const holeRy = 9.8 - sq * 2.2;
    const cx = 77.5, cyBase = 95.0 + sq * 7.2;
    const cyTop = cyBase - hThick;

    buf.fill(0);
    // Spongy lower donut cake base
    for (let y = Math.floor(cyTop); y <= Math.ceil(cyBase + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const dx = x - cx;
        const dBot = (dx * dx) / (rx * rx) + ((y - cyBase) * (y - cyBase)) / (ry * ry);
        const dTop = (dx * dx) / (rx * rx) + ((y - cyTop) * (y - cyTop)) / (ry * ry);
        const insideMid = Math.abs(dx) <= rx && y >= cyTop && y <= cyBase;
        if (dBot > 1.0 && dTop > 1.0 && !insideMid) continue;
        const dHole = (dx * dx) / (holeRx * holeRx) + ((y - cyTop - 2) * (y - cyTop - 2)) / (holeRy * holeRy);
        if (dHole < 1.0) continue;
        const sideRatio = (y - cyTop) / Math.max(1, hThick + ry * 0.5);
        let tone = sideRatio > 0.65 || (dBot > 0.80 && y > cyBase) ? 10.2 : 7.0;
        if (Math.abs(y - (cyTop + hThick * 0.65)) < 2.8) tone = 4.2;
        buf[y * S + x] = dither(x, y, tone);
      }
    }

    // Scalloped pastel pink icing glaze
    for (let y = Math.floor(cyTop - ry - 1); y <= Math.ceil(cyTop + ry + 8); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const dx = x - cx, dy = y - cyTop;
        const dNorm = (dx * dx) / ((rx - 1.2) * (rx - 1.2)) + (dy * dy) / ((ry - 0.8) * (ry - 0.8));
        const ang = Math.atan2(dy, dx);
        const drip = dy > 0 ? Math.sin(ang * 7) * 0.12 + 0.08 : 0;
        if (dNorm > 1.02 + drip) continue;
        const dHole = (dx * dx) / ((holeRx + 0.6) * (holeRx + 0.6)) + ((dy - 1.0) * (dy - 1.0)) / ((holeRy + 0.4) * (holeRy + 0.4));
        if (dHole < 1.0) continue;
        // Bold scallop ink lip along outer drip edge!
        if (dNorm > 0.94 + drip || dHole < 1.18) { buf[y * S + x] = 2; continue; }
        let tone = 2.8;
        if (dy < -ry * 0.40 && dx < rx * 0.45) tone = 1.0;
        if (dy < -ry * 0.65 && dx > -rx * 0.5 && dx < rx * 0.2) tone = 0.0;
        if (dNorm > 0.82 + drip && dy > 0) tone = 5.5;
        if (dHole < 1.50 && dy < 0) tone = 6.2;
        buf[y * S + x] = dither(x, y, tone);
      }
    }

    // Crisp sprinkles with contrasting border!
    for (const [nx, ny, kind, rot] of sprinkles) {
      const sx = cx + nx * (rx - 4.0);
      const sy = cyTop + ny * (ry - 3.0);
      const ca = Math.cos(rot), sa = Math.sin(rot);
      for (let k = -4.5; k <= 4.5; k += 0.6) {
        const px0 = Math.round(sx + k * ca);
        const py0 = Math.round(sy + k * sa);
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            const x = px0 + ox, y = py0 + oy;
            if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) continue;
            if (Math.abs(ox) + Math.abs(oy) <= 2) {
              buf[y * S + x] = (Math.abs(ox) + Math.abs(oy) === 2) ? 2 : kind === 1 ? 1 : 2;
            }
          }
        }
      }
    }

    // Soft pillowy white highlight arc on upper-left frosting
    for (let i = -8; i <= 8; i++) {
      const hx = Math.round(cx - 25 + i * 2.4);
      const hy = Math.round(cyTop - 21 + i * i * 0.14);
      for (let oy = -1; oy <= 2; oy++) {
        buf[(hy + oy) * S + hx] = 1;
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
return squishytoy_mono;
},
function(){
const toykitchen_mono = (() => {
  // おままごとキッチン 12fps・48コマ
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
  const rectB = (x0, y0, x1, y1, tone) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        pset(x, y, (x === x0 || x === x1 || y === y0 || y === y1) ? 2 : dither(x, y, tone));
  };
  const disc = (cx, cy, r, v) => {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++)
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++)
        if (dx * dx + dy * dy <= r * r) pset(cx + dx, cy + dy, v);
  };

  // Pre-build static toy kitchen cabinet + wood countertop + pot body
  buf.fill(0);
  // Short wooden legs
  rectB(34, 128, 45, 138, 8.5);
  rectB(110, 128, 121, 138, 8.5);

  // Main stove cabinet body
  rect(27, 63, 128, 129, 2);
  // Side natural wood grain trim panels
  for (let y = 65; y <= 127; y++) {
    for (let x = 29; x <= 39; x++) pset(x, y, x === 39 ? 2 : dither(x, y, (x < 32 ? 2.5 : (y % 8 === 0 ? 9 : 6.0))));
    for (let x = 116; x <= 126; x++) pset(x, y, x === 116 ? 2 : dither(x, y, (x > 123 ? 10 : (y % 8 === 0 ? 10 : 7.0))));
  }
  // Pink center body face
  for (let y = 65; y <= 127; y++)
    for (let x = 40; x <= 115; x++)
      pset(x, y, dither(x, y, y < 70 ? 1.5 : y > 121 ? 6.2 : 3.4));

  // Oven door below control panel
  rectB(44, 92, 111, 121, 2.2);
  rectB(47, 95, 108, 118, 3.8);
  // Wooden handle bar
  rectB(57, 98, 98, 102, 6.2);
  rect(59, 99, 96, 99, 1);
  // Viewing glass with diagonal glare
  rect(57, 105, 98, 115, 2);
  for (let y = 107; y <= 113; y++) {
    for (let x = 59; x <= 96; x++) {
      const diag = (x - 59) + (y - 107) * 1.4;
      pset(x, y, (diag > 6 && diag < 12) || (diag > 16 && diag < 18) ? 1 : dither(x, y, 12.2));
    }
  }

  // Control strip panel
  rectB(40, 72, 115, 89, 1.8);
  // Secondary knob (left)
  disc(59, 80, 6.5, 2);
  disc(59, 80, 4.2, 1);
  pset(60, 81, 2);

  // Wooden countertop overhang
  for (let y = 55; y <= 65; y++) {
    for (let x = 23; x <= 132; x++) {
      if (x === 23 || x === 132 || y === 55 || y === 65) pset(x, y, 2);
      else if (y === 56 || y === 57) pset(x, y, 1);
      else pset(x, y, dither(x, y, (y === 61 && (x % 24 < 10)) ? 3.5 : y >= 63 ? 9.5 : 6.2));
    }
  }
  // Dark burner ring plate
  rect(49, 55, 105, 59, 2);
  rect(53, 56, 101, 56, 1);

  // Splashback lip behind burner
  rectB(30, 44, 125, 54, 3.2);
  rectB(30, 44, 39, 54, 6.0);
  rectB(116, 44, 125, 54, 7.5);

  // Red mini toy pot sitting on burner + side handles
  rectB(46, 38, 55, 45, 11.5);
  rect(48, 39, 53, 40, 1);
  rectB(99, 38, 108, 45, 11.5);
  rect(101, 39, 106, 40, 1);
  for (let y = 34; y <= 55; y++) {
    for (let x = 53; x <= 101; x++) {
      if (y === 55 && (x <= 55 || x >= 99)) continue;
      if (x <= 54 || x >= 100 || y === 55) pset(x, y, 2);
      else if (x >= 58 && x <= 62 && y < 50) pset(x, y, 1);
      else pset(x, y, dither(x, y, x < 64 ? 4.8 : x > 90 || y > 52 ? 11.5 : 8.2));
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
    const u = t / N;
    const step = Math.floor(u * 4);
    const dialAng = step * (Math.PI * 0.5) - Math.PI * 0.35;
    let lidHop = 0, lidTilt = 0;
    if (u >= 0.15 && u < 0.65) {
      const k = (u - 0.15) / 0.50;
      const amp = Math.sin(k * Math.PI);
      lidHop = Math.round(Math.abs(Math.sin(k * Math.PI * 6)) * 6.5 * amp);
      lidTilt = Math.sin(k * Math.PI * 6) * 0.14 * amp;
    }

    buf.set(base);
    // Turning yellow dial!
    const dxC = 93, dyC = 80;
    disc(dxC, dyC, 8.2, 2);
    disc(dxC, dyC, 6.0, 1);
    for (let i = -5; i <= 5; i++) {
      const kx = Math.round(dxC + Math.cos(dialAng) * i * 0.9);
      const ky = Math.round(dyC + Math.sin(dialAng) * i * 0.9);
      disc(kx, ky, 1.3, 2);
    }

    // Rattling domed red pot lid + yellow wooden knob
    const lCx = 77, lCy = 32 - lidHop;
    const cl = Math.cos(lidTilt), sl = Math.sin(lidTilt);
    const lput = (lx, ly, v) => {
      pset(lCx + lx * cl - ly * sl, lCy + lx * sl + ly * cl, v);
    };
    for (let lx = -26; lx <= 26; lx++) {
      lput(lx, 0, 2); lput(lx, 1, 1); lput(lx, 2, 2); lput(lx, 3, 2);
      const domeH = Math.round(Math.sqrt(Math.max(0, 1 - (lx * lx) / 676)) * 10.5);
      for (let ly = -domeH; ly < 0; ly++) {
        if (ly <= -domeH + 1 || Math.abs(lx) >= 24) lput(lx, ly, 2);
        else if (lx > -13 && lx < -4 && ly > -domeH + 2) lput(lx, ly, 1);
        else lput(lx, ly, dither(Math.round(lCx + lx), Math.round(lCy + ly), lx > 13 ? 11.2 : 7.8));
      }
    }
    for (let dy = -5; dy <= 5; dy++)
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.2) lput(dx, -13 + dy, d > 3.6 ? 2 : 1);
      }
    // Tiny steam puff ticks when lid hops high!
    if (lidHop >= 4) {
      rect(49, 25, 53, 27, 1);
      rect(102, 23, 106, 25, 1);
      rect(46, 20, 49, 22, 1);
      rect(105, 18, 108, 20, 1);
    }

    for (let i = 0; i < S * S; i++) {
      const v = buf[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toykitchen_mono;
}
]);
