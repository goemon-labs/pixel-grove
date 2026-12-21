window.pixelBatch("2801-16bit",[
function(){
const varsityjacket_16bit = (() => {
  // スタジャン　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 22, 42],      // 1: dark outline
    [24, 34, 72],      // 2: navy deep shadow
    [36, 54, 110],     // 3: navy mid
    [56, 82, 152],     // 4: navy lit
    [88, 120, 192],    // 5: navy sheen
    [136, 156, 194],   // 6: white leather shadow
    [186, 204, 232],   // 7: white leather mid-shadow
    [232, 240, 250],   // 8: white leather lit
    [255, 254, 252],   // 9: pure white highlight
    [152, 24, 46],     // 10: red rib shadow
    [216, 44, 62],     // 11: red rib mid
    [250, 96, 102],    // 12: red rib lit
    [198, 208, 226],   // 13: snap silver base
    [255, 252, 224],   // 14: snap glint
    [248, 196, 58],    // 15: patch gold accent
    [116, 18, 36]      // 16: seam crease
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.4;
    const cx = 34;

    // 1. Ribbed collar (red-white stripes, slightly curved U)
    for (let y = 10; y <= 17; y++) {
      const hw = 7.5 + (y - 10) * 0.45;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        const inner = (y >= 11 && y <= 16) && Math.abs(dx) < (y - 10) * 0.85 + 2.5;
        if (inner && y < 14) {
          setPx(x, y, 2); // dark inside collar back
          continue;
        }
        const stripe = ((y === 12 || y === 14) ? 1 : 0);
        if (y === 10) setPx(x, y, dx > 3 ? 10 : 11);
        else if (stripe) setPx(x, y, dx > 4 ? 7 : 8);
        else setPx(x, y, dx > 4 ? 10 : (dx < -4 ? 12 : 11));
      }
    }

    // 2. White leather raglan sleeves (swaying softly at cuffs)
    for (const side of [-1, 1]) {
      for (let y = 14; y <= 49; y++) {
        const u = (y - 14) / 35; // 0 shoulder -> 1 cuff
        const waveDx = sway * Math.pow(u, 1.5) * (side === 1 ? 1.0 : 0.85);
        const topX = cx + side * 11;
        const midX = cx + side * (14.2 + Math.sin(u * Math.PI * 0.55) * 6.4) + waveDx;
        const halfW = 5.4 - u * 1.1 + Math.sin(u * Math.PI) * 0.8;
        const centerX = u < 0.1 ? topX + side * u * 30 : midX;
        for (let x = Math.round(centerX - halfW); x <= Math.round(centerX + halfW); x++) {
          const lx = (x - centerX) / halfW; // -1..1
          let c = 8;
          const lit = side === -1 ? lx < -0.25 : lx < -0.15;
          const shd = lx > 0.35 || (side === 1 && lx > 0.15);
          if (y >= 44) {
            // Striped cuff rib
            const st = (y === 45 || y === 47);
            c = st ? (lx > 0.3 ? 6 : 8) : (lx > 0.3 ? 10 : (lx < -0.35 ? 12 : 11));
          } else if (shd) {
            c = lx > 0.68 ? 6 : 7;
          } else if (lit && u < 0.72) {
            c = lx < -0.6 ? 9 : 8;
          }
          // Fold crease near elbow
          if ((y === 31 || y === 32) && Math.abs(lx - side * 0.2) < 0.45 && y < 44) c = 6;
          if (y === 43) c = 1; // crisp cuff seam
          setPx(x, y, c);
        }
      }
    }

    // 3. Navy wool torso body
    for (let y = 14; y <= 57; y++) {
      const u = (y - 14) / 43;
      const bodyW = y < 20 ? 11.2 + (y - 14) * 0.48 : (y > 49 ? 13.6 - (y - 49) * 0.25 : 14.2 - Math.sin(u * Math.PI) * 0.4);
      for (let x = Math.round(cx - bodyW); x <= Math.round(cx + bodyW); x++) {
        const dx = x - cx;
        let c = 3;
        if (y >= 51) {
          // Bottom red-white striped ribbed hem
          const st = (y === 53 || y === 55);
          const rib = ((x + 1) % 3 === 0);
          if (st) c = (dx > 7 || rib) ? 7 : 8;
          else c = dx > 7 ? 10 : (dx < -6 ? 12 : (rib ? 10 : 11));
          if (y === 51) c = 16;
        } else {
          // Navy wool shading (top-left lit)
          if (dx > 8 || (dx > 5 && y > 36)) c = 2;
          else if (dx < -4 && y < 38) c = (dx < -8 && y < 28) ? 5 : 4;
          // Subtle fabric drape vertical lines
          if ((Math.abs(dx - 8) < 0.8 || Math.abs(dx + 8) < 0.8) && y > 24 && y < 49) c = 2;
          // Diagonal slash pocket flaps on waist
          if (y >= 38 && y <= 46) {
            const pL = Math.abs((dx + 10.5) - (y - 42) * 0.45);
            const pR = Math.abs((dx - 10.5) + (y - 42) * 0.45);
            if (pL < 1.1 || pR < 1.1) c = 8;
            else if (pL < 2.0 || pR < 2.0) c = 2;
          }
          // Cute chevron/star emblem patch on chest (viewer's right side) - no text!
          const ex = dx - 6.5, ey = y - 27;
          const ed = Math.abs(ex) + Math.abs(ey);
          if (ed <= 4.1 && Math.abs(ex) <= 3.5 && Math.abs(ey) <= 3.5) {
            if (ed > 3.1) c = 9;
            else if (ed > 2.1) c = 11;
            else c = 15;
          }
          // Vertical raglan seam border
          if (Math.abs(Math.abs(dx) - bodyW) < 1.0 && y < 45) c = 1;
        }
        setPx(x, y, c);
      }
    }

    // 4. Center placket seam + glowing snap buttons
    for (let y = 17; y <= 50; y++) {
      setPx(cx, y, 2);
      setPx(cx + 1, y, 4);
    }
    const btns = [20, 26, 32, 38, 44, 49];
    const shineIdx = ((t / N) * 10) % 10;
    for (let i = 0; i < btns.length; i++) {
      const by = btns[i];
      const lit = Math.abs(shineIdx - i) < 1.15;
      setPx(cx - 1, by, 1);
      setPx(cx, by, lit ? 14 : 13);
      setPx(cx + 1, by, lit ? 9 : 6);
      setPx(cx, by + 1, 6);
      setPx(cx + 1, by + 1, 1);
    }

    // Crisp 1px chromatic outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) {
          out[idx] = grid[idx];
        } else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    // Glint cross on active snap button
    const active = Math.floor(shineIdx);
    if (active < btns.length) {
      const gy = btns[active];
      const gx = cx;
      out[gy * S + gx] = 9;
      if (t % 8 < 4) {
        out[(gy - 1) * S + gx] = 14;
        out[(gy + 1) * S + gx] = 14;
        out[gy * S + gx - 1] = 14;
        out[gy * S + gx + 1] = 14;
      }
    }

    // Write opaque RGBA image data
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return varsityjacket_16bit;
},
function(){
const trenchcoat_16bit = (() => {
  // トレンチコート　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 26, 22],      // 1: dark warm outline
    [122, 88, 56],     // 2: beige deep shadow
    [168, 128, 86],    // 3: beige mid shadow
    [208, 170, 120],   // 4: beige base
    [234, 204, 156],   // 5: beige lit
    [250, 232, 194],   // 6: beige bright rim
    [82, 50, 32],      // 7: horn button dark
    [126, 80, 48],     // 8: horn button mid
    [194, 150, 102],   // 9: lapel underside
    [224, 186, 134],   // 10: buckle gold-tan
    [255, 246, 208],   // 11: highlight glint
    [96, 66, 40]       // 12: deep fold / inside vent
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const sway = (Math.sin(ph) * 0.5 + 0.5) * 3.4; // gently sways right and returns
    const swayBelt = (Math.sin(ph - 0.5) * 0.5 + 0.5) * 3.8;
    const cx = 34;

    // 1. Inside back neck collar
    for (let y = 7; y <= 14; y++) {
      for (let x = cx - 7; x <= cx + 7; x++) {
        if (Math.abs(x - cx) <= 6 + (y - 7) * 0.4) {
          setPx(x, y, y < 10 ? 12 : 2);
        }
      }
    }

    // 2. Sleeves (slightly flared down-outward with cuff straps)
    for (const side of [-1, 1]) {
      for (let y = 12; y <= 46; y++) {
        const u = (y - 12) / 34;
        const sDx = sway * 0.35 * u * u;
        const sx = cx + side * (11.5 + u * 9.5) + sDx;
        const hw = 4.6 - u * 0.55 + Math.sin(u * Math.PI) * 0.5;
        for (let x = Math.round(sx - hw); x <= Math.round(sx + hw); x++) {
          const lx = (x - sx) / hw;
          let c = 4;
          if (lx > 0.45) c = 2;
          else if (lx > 0.12) c = 3;
          else if (lx < -0.5) c = 5;
          if (y >= 40 && y <= 42) {
            c = lx > 0.2 ? 2 : (lx < -0.35 ? 6 : 5); // sleeve buckle strap
          }
          if (y === 41 && Math.abs(lx) < 0.25) c = 7;
          setPx(x, y, c);
        }
      }
    }

    // 3. Long coat body & flaring skirt swaying right
    for (let y = 10; y <= 63; y++) {
      const u = (y - 10) / 53;
      let hw;
      let shiftX = 0;
      if (y < 32) {
        hw = 10.5 + (y - 10) * 0.16;
        if (y > 26) hw -= (y - 26) * 0.35; // waist cinch
      } else {
        const su = (y - 32) / 31;
        hw = 10.6 + Math.pow(su, 1.15) * 9.8;
        shiftX = sway * Math.pow(su, 1.45);
      }
      // Subtle wavy hemline
      for (let x = Math.round(cx - hw + shiftX); x <= Math.round(cx + hw + shiftX); x++) {
        const dx = x - (cx + shiftX);
        const nx = dx / hw;
        const waveCut = Math.round(Math.sin(nx * 5.2 + ph * 0.5) * 0.9);
        if (y > 62 + waveCut) continue;

        let c = 4;
        if (y >= 34) {
          // Deep flared skirt drapery folds
          const fold = Math.sin(nx * 9.0 - 0.3);
          if (fold < -0.45 || nx > 0.58) c = 2;
          else if (fold < 0.08 || nx > 0.28) c = 3;
          else if (fold > 0.58 && nx < 0.2) c = 5;
          // Center front overlap shadow line
          if (Math.abs(dx - 1.5) < 0.9) c = 1;
          else if (dx > 0.2 && dx < 1.3) c = 5;
          else if (dx > 1.8 && dx < 3.6) c = 3;
          // Subtle bottom hem stitch
          if (y === 60 + waveCut) c = 3;
        } else {
          // Upper bodice
          if (nx > 0.55) c = 2;
          else if (nx > 0.18) c = 3;
          else if (nx < -0.45) c = 5;
          // Storm flap on viewer's right upper chest
          if (y >= 15 && y <= 22 && dx >= 2 && dx <= 11) {
            c = y === 22 ? 2 : (dx < 6 ? 5 : 4);
            if (y === 21) c = 3;
          }
          // Center front line
          if (Math.abs(dx - 2.2) < 0.7 && y > 22) c = 1;
        }
        setPx(x, y, c);
      }
    }

    // 4. Shoulder epaulettes
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 7; i++) {
        const ex = cx + side * (7 + i);
        const ey = 11 + Math.floor(i * 0.35);
        setPx(ex, ey, side === -1 ? 6 : 5);
        setPx(ex, ey + 1, 3);
      }
      setPx(cx + side * 8, 12, 7);
    }

    // 5. Classic wide notched lapels
    for (let y = 10; y <= 24; y++) {
      const span = 2 + (y - 10) * 0.5;
      // Left lapel (on viewer's left)
      const lx0 = cx - span - 1.5;
      const lx1 = cx - (y - 10) * 0.12 + 0.5;
      for (let x = Math.round(lx0); x <= Math.round(lx1); x++) {
        setPx(x, y, x < lx0 + 1.5 ? 6 : (y === 24 ? 2 : 5));
      }
      // Right lapel
      const rx0 = cx + 0.5;
      const rx1 = cx + span + 1.8;
      for (let x = Math.round(rx0); x <= Math.round(rx1); x++) {
        setPx(x, y, x > rx1 - 1.4 ? 3 : 9);
      }
      // Sharp inner lapel outline V
      setPx(cx - (y - 10) * 0.08 + 1, y, 1);
      if (y <= 19) setPx(cx - 1 - (y - 10) * 0.18, y, 1);
    }
    // Lapel crisp edges
    for (let y = 11; y <= 23; y++) {
      setPx(cx - (2 + (y - 10) * 0.5) - 2, y, 1);
    }

    // 6. Double-breasted horn buttons (2 columns x 3 rows)
    for (const by of [23, 28, 39]) {
      for (const bx of [cx - 3, cx + 4]) {
        const offX = by === 39 ? Math.round(sway * 0.15) : 0;
        setPx(bx + offX, by, 7);
        setPx(bx + offX + 1, by, 8);
        setPx(bx + offX, by + 1, 7);
        setPx(bx + offX + 1, by + 1, 7);
      }
    }

    // 7. Waist belt with knot & swaying ribbon tails
    for (let y = 31; y <= 34; y++) {
      for (let x = cx - 12; x <= cx + 12; x++) {
        let c = y === 31 ? 6 : (y === 34 ? 2 : 4);
        if (x > cx + 5) c = y === 31 ? 4 : 2;
        if (y === 31 || y === 34) {
          if (Math.abs(x - cx) < 13) setPx(x, y, y === 31 ? 1 : 2);
        }
        setPx(x, y, c);
      }
    }
    // Belt buckle / center knot
    for (let y = 30; y <= 35; y++) {
      for (let x = cx - 3; x <= cx + 3; x++) {
        setPx(x, y, (y === 30 || y === 35 || x === cx - 3 || x === cx + 3) ? 10 : 12);
      }
    }
    setPx(cx - 2, 31, 11);
    // Dangling belt tails swaying right!
    for (let j = 0; j < 18; j++) {
      const u = j / 17;
      const t1x = cx - 1 + Math.pow(u, 1.3) * (2.5 + swayBelt * 1.15);
      const t2x = cx + 2.5 + Math.pow(u, 1.2) * (5.2 + swayBelt * 1.45);
      const ty = 34 + j;
      for (let w = 0; w < 3; w++) {
        setPx(t1x + w, ty, w === 0 ? 6 : (w === 2 ? 2 : 4));
      }
      if (j < 15) {
        for (let w = 0; w < 3; w++) {
          setPx(t2x + w, ty, w === 0 ? 5 : (w === 2 ? 2 : 3));
        }
      }
      // Subtle seam edge on outer side of tails
      setPx(t1x + 3, ty, 1);
      if (j < 15) setPx(t2x + 3, ty, 1);
    }

    // Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) {
          out[idx] = grid[idx];
        } else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return trenchcoat_16bit;
},
function(){
const downjacket_16bit = (() => {
  // ダウンジャケット　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [44, 22, 24],      // 1: dark outline
    [138, 42, 16],     // 2: orange deep crease
    [194, 72, 22],     // 3: orange shadow
    [234, 108, 30],    // 4: orange vivid base
    [252, 152, 56],    // 5: orange puffy lit
    [255, 206, 114],   // 6: orange gloss band
    [255, 240, 190],   // 7: crisp puff highlight
    [52, 52, 68],      // 8: matte dark zipper
    [156, 164, 184],   // 9: zipper pull silver
    [220, 228, 244]    // 10: zipper spark
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const breath = Math.sin(ph) * 0.5 + 0.5; // 0..1 gentle breathing puff
    const cx = 34;

    // 1. Puffy stand-up collar
    for (let y = 10; y <= 19; y++) {
      const puff = breath * 0.7;
      const hw = 10.5 + puff + Math.sin(((y - 10) / 9) * Math.PI) * 1.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        if (y <= 13 && Math.abs(dx) < 6.5) {
          setPx(x, y, 2); // collar opening inside
          continue;
        }
        const v = Math.sin(((y - 11) / 8) * Math.PI);
        let c = 4;
        if (v < 0.35 || dx > 6) c = 2;
        else if (v < 0.65 || dx > 3) c = 3;
        else if (dx < -3 && v > 0.72) c = 6;
        else if (v > 0.68) c = 5;
        setPx(x, y, c);
      }
    }

    // 2. Plump quilted sleeves (5 puffy baffles each)
    const baffleCount = 5;
    for (const side of [-1, 1]) {
      for (let y = 16; y <= 50; y++) {
        const u = (y - 16) / 34;
        const bPos = u * baffleCount;
        const bFrac = bPos - Math.floor(bPos); // 0..1 within baffle
        const bump = Math.sin(bFrac * Math.PI);
        const isSeam = bFrac < 0.1 || bFrac > 0.9;
        const armCx = cx + side * (13.2 + u * 5.6 + breath * 0.7);
        const hw = (5.2 - u * 0.8) + bump * (1.2 + breath * 0.6);
        for (let x = Math.round(armCx - hw); x <= Math.round(armCx + hw); x++) {
          const lx = (x - armCx) / hw;
          let c = 4;
          if (isSeam) c = 2;
          else if (lx > 0.48 || bump < 0.32) c = 3;
          else if (lx < -0.25 && bump > 0.75) c = (lx < -0.55 ? 7 : 6);
          else if (bump > 0.58 && lx < 0.25) c = 5;
          if (y >= 47) c = (lx > 0.2 ? 2 : 3); // elastic cuff
          setPx(x, y, c);
        }
      }
    }

    // 3. Short plush horizontal quilted torso (5 chunky tubes)
    for (let y = 16; y <= 56; y++) {
      const u = (y - 16) / 40;
      const bPos = u * 5;
      const bIdx = Math.floor(bPos);
      const bFrac = bPos - bIdx;
      const bump = Math.sin(bFrac * Math.PI);
      const isSeam = bFrac < 0.085 || bFrac > 0.915;
      const baseW = y < 22 ? 12.6 + (y - 16) * 0.45 : (y > 51 ? 14.2 - (y - 51) * 0.35 : 14.8);
      const hw = baseW + bump * (1.2 + breath * 0.95);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        const nx = dx / hw;
        let c = 4;
        if (isSeam && y > 17 && y < 55) {
          c = Math.abs(nx) > 0.6 ? 1 : 2;
        } else if (y >= 54) {
          c = nx > 0.2 ? 2 : 3;
        } else {
          // 3D tube lighting: bright puff top-left, deep crease bottom-right
          const topLit = bFrac < 0.58 && bFrac > 0.14;
          if (nx > 0.62 || bFrac > 0.80) c = 2;
          else if (nx > 0.28 || bFrac > 0.64) c = 3;
          else if (topLit && nx < 0.12 && bump > 0.72) {
            c = (nx < -0.2 && bFrac > 0.22 && bFrac < 0.42 && breath > 0.25) ? 7 : 6;
          } else if (bump > 0.48 && nx < 0.35) {
            c = 5;
          }
          // Vertical pocket slit on lower baffles
          if (y >= 39 && y <= 49 && Math.abs(Math.abs(dx) - 10.5) < 0.9) {
            c = 2;
          }
        }
        // Subtle dark raglan border between torso and arms
        if (Math.abs(Math.abs(dx) - (baseW + 0.5)) < 0.75 && y >= 21 && y <= 49) c = 2;
        setPx(x, y, c);
      }
    }

    // 4. Center matte-dark zipper & metallic pull tab
    for (let y = 17; y <= 55; y++) {
      setPx(cx, y, 8);
      if (y % 2 === 0) setPx(cx + 1, y, 2);
    }
    const pullY = 19 + Math.round(breath * 0.4);
    setPx(cx, pullY, 9);
    setPx(cx, pullY + 1, 9);
    setPx(cx + 1, pullY + 1, 10);
    setPx(cx, pullY + 2, 10);

    // 5. Crisp 1px chromatic outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return downjacket_16bit;
},
function(){
const yukata_16bit = (() => {
  // 浴衣　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 18, 42],      // 1: dark indigo outline
    [20, 32, 76],      // 2: indigo deep shadow
    [36, 58, 126],     // 3: indigo mid
    [56, 86, 166],     // 4: indigo lit
    [94, 126, 204],    // 5: indigo sheen
    [156, 182, 224],   // 6: white flower blue-gray shade
    [220, 234, 250],   // 7: white petal soft
    [255, 254, 252],   // 8: pure white morning glory
    [255, 226, 110],   // 9: flower yellow center
    [68, 162, 118],    // 10: green vine leaf
    [116, 204, 152],   // 11: bright vine leaf
    [144, 24, 46],     // 12: red obi deep shadow
    [214, 44, 64],     // 13: red obi vivid
    [252, 98, 108],    // 14: red obi highlight
    [255, 210, 124]    // 15: obi cord gold-yellow
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function stampMorningGlory(fx, fy, r, leafSide) {
    // 2 small teal leaves
    if (leafSide !== 0) {
      setPx(fx + leafSide * (r + 1), fy + 1, 10);
      setPx(fx + leafSide * (r + 2), fy + 1, 11);
      setPx(fx + leafSide * (r + 1), fy + 2, 10);
    }
    // 5-petal trumpet morning glory
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.2) continue;
        const ang = Math.atan2(dy, dx);
        const lobe = 0.8 + 0.25 * Math.cos(ang * 5);
        if (d > r * lobe + 0.25) continue;
        if (d < 1.1) setPx(fx + dx, fy + dy, 9);
        else if (d < 1.9) setPx(fx + dx, fy + dy, 6);
        else setPx(fx + dx, fy + dy, (dx + dy > 1.2) ? 7 : 8);
      }
    }
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.1;
    const cx = 36;

    // 1. Inside neck opening
    for (let y = 7; y <= 14; y++) {
      for (let x = cx - 6; x <= cx + 6; x++) setPx(x, y, 2);
    }

    // 2. Long rectangular kimono sleeves (tamoto) swaying gently!
    for (const side of [-1, 1]) {
      for (let y = 11; y <= 40; y++) {
        const u = (y - 11) / 29;
        const sDx = sway * Math.pow(u, 1.35) * (side === 1 ? 1.0 : 0.8);
        const xStart = cx + side * 11;
        const xEnd = cx + side * 26 + sDx;
        const x0 = Math.round(Math.min(xStart, xEnd));
        const x1 = Math.round(Math.max(xStart, xEnd));
        // Rounded bottom corners of tamoto
        for (let x = x0; x <= x1; x++) {
          const edgeDist = side === 1 ? x1 - x : x - x0;
          if (y >= 37 && edgeDist < (y - 36)) continue;
          const distFromShoulder = Math.abs(x - xStart);
          let c = 3;
          if (side === 1 && distFromShoulder > 9) c = 2;
          else if (side === -1 && u < 0.5 && distFromShoulder < 12) c = 4;
          if (y > 32 && edgeDist > 4) c = 2;
          if (distFromShoulder < 2 && y > 13 && y < 38) c = 2; // sleeve seam shadow
          setPx(x, y, c);
        }
      }
      // Morning glory motifs on sleeves
      const sd = Math.round(sway * 0.5);
      stampMorningGlory(cx + side * 19 + sd, 22, 3, side);
      stampMorningGlory(cx + side * 20 + sd, 32, 2, -side);
      // Sleeve crisp inner dividing seam
      for (let y = 14; y <= 37; y++) {
        setPx(cx + side * 11 + Math.round(sway * 0.08), y, 1);
      }
    }

    // 3. Long straight yukata torso & skirt
    for (let y = 8; y <= 65; y++) {
      const u = Math.max(0, (y - 32) / 33);
      const shift = sway * 0.65 * Math.pow(u, 1.4);
      const hw = y < 32 ? 11.2 : 11.2 + u * 2.2;
      for (let x = Math.round(cx - hw + shift); x <= Math.round(cx + hw + shift); x++) {
        const dx = x - (cx + shift);
        let c = 3;
        if (dx > 5 || (y > 48 && dx > 3)) c = 2;
        else if (dx < -4 && y < 56) c = 4;
        if (y === 65 || y === 64) c = dx > 3 ? 2 : 3;
        // Front overlap wrap line (right-over-left: wearer's left = viewer's left goes ON TOP!)
        if (y >= 34 && Math.abs(dx - (2.8 + u * 1.4)) < 0.8) c = 1;
        else if (y >= 34 && dx > 2.0 + u * 1.4 && dx < 3.6 + u * 1.4) c = 2;
        setPx(x, y, c);
      }
    }

    // Morning glory floral pattern across skirt
    const skShift = (y) => Math.round(sway * 0.65 * Math.pow(Math.max(0, (y - 32) / 33), 1.4));
    stampMorningGlory(cx - 5 + skShift(46), 46, 3, -1);
    stampMorningGlory(cx + 5 + skShift(51), 51, 3, 1);
    stampMorningGlory(cx - 4 + skShift(57), 57, 3, 1);
    stampMorningGlory(cx + 6 + skShift(60), 60, 2, -1);
    // Tiny indigo white dots/vine dashes
    for (const [vx, vy] of [[cx - 2, 52], [cx + 2, 44], [cx + 1, 59], [cx - 8, 53], [cx + 8, 45]]) {
      setPx(vx + skShift(vy), vy, 7);
    }

    // 4. Correct Japanese collar overlap (y-shape: viewer's left lapel crosses ON TOP to right!)
    for (let y = 8; y <= 26; y++) {
      const k = (y - 8) / 18;
      // Viewer's right collar (goes UNDER)
      const rx = cx + 6 - k * 9.5;
      if (y <= 21) {
        setPx(rx, y, 4);
        setPx(rx + 1, y, 5);
        setPx(rx + 2, y, 2);
      }
      // Viewer's left collar (goes ON TOP)
      const lx = cx - 6 + k * 9.8;
      setPx(lx - 1, y, 2);
      setPx(lx, y, 5);
      setPx(lx + 1, y, 4);
      setPx(lx + 2, y, 1);
    }

    // 5. Vibrant red obi sash around waist
    for (let y = 26; y <= 35; y++) {
      for (let x = cx - 12; x <= cx + 12; x++) {
        const dx = x - cx;
        let c = 13;
        if (dx > 5 || y === 35 || y === 26) c = 12;
        else if (dx < -4 && y >= 28 && y <= 31) c = 14;
        if (y === 30) c = 15; // thin gold obijime cord across middle
        setPx(x, y, c);
      }
    }
    // Cute ribbon knot + swaying obi tails
    const tailSway = Math.sin(ph - 0.6) * 2.2;
    for (let j = 0; j < 13; j++) {
      const u = j / 12;
      const lx = cx - 2.2 - u * 2.5 + tailSway * u * 1.1;
      const rx = cx + 1.8 + u * 2.6 + tailSway * u * 1.25;
      for (let w = 0; w < 3; w++) {
        setPx(lx + w, 33 + j, w === 0 ? 14 : (w === 2 ? 12 : 13));
        setPx(rx + w, 33 + j, w === 0 ? 13 : 12);
      }
    }
    // Knot bow center
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 4) {
          setPx(cx + dx, 31 + dy, dy < 0 ? 14 : (dy > 1 ? 12 : 13));
        }
      }
    }
    setPx(cx, 31, 15);

    // 6. Crisp 1px chromatic outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return yukata_16bit;
},
function(){
const furisode_16bit = (() => {
  // 振袖　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [42, 16, 28],      // 1: dark outline
    [118, 16, 38],     // 2: crimson deep shadow
    [176, 26, 52],     // 3: crimson mid
    [226, 48, 68],     // 4: crimson vivid base
    [252, 102, 108],   // 5: crimson lit highlight
    [156, 104, 20],    // 6: gold obi shadow
    [214, 158, 36],    // 7: gold obi mid
    [250, 206, 68],    // 8: gold bright
    [255, 244, 162],   // 9: gold sparkle
    [255, 168, 198],   // 10: pink sakura blossom
    [255, 214, 232],   // 11: pale pink petal
    [186, 200, 224],   // 12: white inner collar shade
    [252, 250, 246],   // 13: white inner collar
    [88, 168, 104]     // 14: tiny gold-jade leaf
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function stampFlower(fx, fy, r, isGold) {
    const pCol = isGold ? 8 : 10;
    const hCol = isGold ? 9 : 11;
    const cCol = isGold ? 4 : 8;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.2) continue;
        const a = Math.atan2(dy, dx);
        if (d > r * (0.76 + 0.26 * Math.cos(a * 5)) + 0.2) continue;
        if (d < 1.0) setPx(fx + dx, fy + dy, cCol);
        else setPx(fx + dx, fy + dy, dx + dy < 0.8 ? hCol : pCol);
      }
    }
    setPx(fx + r, fy + 1, 14);
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const cx = 36;

    // 1. Inside back neck opening
    for (let y = 6; y <= 14; y++) {
      for (let x = cx - 6; x <= cx + 6; x++) setPx(x, y, 2);
    }

    // 2. Extra-long sweeping furisode sleeves (pendulum wave!)
    for (const side of [-1, 1]) {
      for (let y = 10; y <= 55; y++) {
        const u = (y - 10) / 45;
        const wave = Math.sin(ph - u * 1.9 + (side === 1 ? 0 : 0.35)) * 3.0 * Math.pow(u, 1.35);
        const xStart = cx + side * 11;
        const xEnd = cx + side * (25 + Math.sin(u * 0.9) * 1.5) + wave;
        const x0 = Math.round(Math.min(xStart, xEnd));
        const x1 = Math.round(Math.max(xStart, xEnd));
        for (let x = x0; x <= x1; x++) {
          const edgeDist = side === 1 ? x1 - x : x - x0;
          const innerDist = Math.abs(x - xStart);
          // Graceful rounded furisode bottom tip
          if (y >= 50 && edgeDist < (y - 49)) continue;
          let c = 4;
          if (innerDist < 3 && y > 16) c = 2;
          else if (side === 1 && innerDist > 8) c = 3;
          else if (side === -1 && u < 0.45 && edgeDist < 6) c = 5;
          if (y > 46) c = 3;
          // Diagonal gold wave band near bottom of sleeve
          if (Math.abs((y - 41) + side * (x - xStart) * 0.32) < 1.3) c = 8;
          setPx(x, y, c);
        }
      }
      // Lush sakura & gold flowers scattered across each long sleeve
      const w1 = Math.round(Math.sin(ph - 0.5) * 0.9);
      const w2 = Math.round(Math.sin(ph - 1.1) * 1.6);
      const w3 = Math.round(Math.sin(ph - 1.5) * 2.4);
      stampFlower(cx + side * 18 + w1, 21, 3, false);
      stampFlower(cx + side * 20 + w2, 33, 3, true);
      stampFlower(cx + side * 17 + w3, 45, 3, false);
      // Sleeve seam crease
      for (let y = 13; y <= 50; y++) {
        setPx(cx + side * 11, y, 1);
      }
    }

    // 3. Long kimono torso & skirt
    for (let y = 7; y <= 65; y++) {
      const u = Math.max(0, (y - 34) / 31);
      const hw = 11 + u * 2.0;
      const swaySk = Math.sin(ph - u * 0.9) * 0.9 * u;
      for (let x = Math.round(cx - hw + swaySk); x <= Math.round(cx + hw + swaySk); x++) {
        const dx = x - (cx + swaySk);
        let c = 4;
        if (dx > 5 || (y > 50 && dx > 3)) c = 2;
        else if (dx > 2) c = 3;
        else if (dx < -5 && y < 48) c = 5;
        // Gold bottom hem band
        if (y >= 62) c = dx > 3 ? 6 : 8;
        // Right-over-left skirt overlap line
        if (y >= 34 && Math.abs(dx - (2.6 + u * 1.4)) < 0.75) c = 1;
        setPx(x, y, c);
      }
    }

    // Skirt floral cluster (gold + pink sakura)
    stampFlower(cx - 5, 45, 3, true);
    stampFlower(cx + 4, 51, 3, false);
    stampFlower(cx - 4, 57, 3, false);
    stampFlower(cx + 6, 59, 2, true);

    // 4. White + gold inner collar (han-eri) & red y-overlap collar
    for (let y = 7; y <= 24; y++) {
      const k = (y - 7) / 17;
      // Right under collar
      const rx = cx + 6 - k * 9.5;
      if (y <= 19) {
        setPx(rx - 1, y, 12);
        setPx(rx, y, 13);
        setPx(rx + 1, y, 8);
        setPx(rx + 2, y, 2);
      }
      // Left over collar
      const lx = cx - 6 + k * 9.5;
      setPx(lx - 2, y, 2);
      setPx(lx - 1, y, 8);
      setPx(lx, y, 13);
      setPx(lx + 1, y, 12);
      setPx(lx + 2, y, 1);
    }

    // 5. Opulent golden obi sash + ornate front bow & crimson obijime cord
    for (let y = 24; y <= 34; y++) {
      for (let x = cx - 12; x <= cx + 12; x++) {
        const dx = x - cx;
        const pat = ((x + y) % 4 === 0);
        let c = 7;
        if (dx > 6 || y === 34) c = 6;
        else if (dx < -4 && y <= 29) c = pat ? 9 : 8;
        else if (pat) c = 8;
        if (y === 29) c = 3; // red obijime cord across center
        if (y === 24 || y === 34) setPx(x, y, 6);
        setPx(x, y, c);
      }
    }
    // Ornate golden bow center & diamond jewel clasp (obidome)
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const m = Math.abs(dx) * 0.65 + Math.abs(dy);
        if (m <= 3.6 && Math.abs(dx) > 1) {
          setPx(cx + dx, 29 + dy, dy < 0 ? 9 : (dy > 1 ? 6 : 8));
        }
      }
    }
    setPx(cx - 1, 29, 4); setPx(cx, 29, 5); setPx(cx + 1, 29, 3);
    setPx(cx, 28, 9); setPx(cx, 30, 6);

    // Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    // Subtle sparkle on gold obi during peak frames
    const sp = t % 24;
    if (sp >= 4 && sp <= 10) {
      const gx = cx - 6, gy = 26;
      out[gy * S + gx] = 13;
      if (sp >= 6 && sp <= 8) {
        out[(gy - 1) * S + gx] = 9;
        out[(gy + 1) * S + gx] = 9;
        out[gy * S + gx - 1] = 9;
        out[gy * S + gx + 1] = 9;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return furisode_16bit;
},
function(){
const pleatedskirt_16bit = (() => {
  // プリーツスカート　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 20, 40],      // 1: dark outline
    [22, 30, 62],      // 2: navy deep fold
    [34, 48, 96],      // 3: navy mid
    [52, 74, 136],     // 4: navy lit ridge
    [26, 84, 62],      // 5: forest green shadow
    [46, 138, 96],     // 6: forest green mid
    [82, 184, 132],    // 7: forest green lit
    [168, 186, 218],   // 8: white stripe shadow
    [244, 248, 255],   // 9: crisp white stripe
    [120, 128, 152],   // 10: side button / hook
    [186, 204, 232]    // 11: lit navy-blue sheen
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const cx = 34;

    // 1. Fitted waistband (slightly curved top)
    for (let y = 13; y <= 20; y++) {
      const hw = 16.0 + (y - 13) * 0.12;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        const curve = Math.round((dx * dx) / 140);
        const py = y + curve;
        let c = 3;
        if (dx > 8 || py >= 19) c = 2;
        else if (dx < -6 && py <= 16) c = 4;
        // Waist plaid thin horizontal green/white line
        if (y === 16) c = dx > 8 ? 5 : 6;
        // Waist side button
        if (dx >= 11 && dx <= 12 && (y === 16 || y === 17)) c = 10;
        setPx(x, py, c);
      }
    }

    // 2. Crisp fanned pleated body with left-to-right billowing wave!
    const pleats = 8;
    for (let y = 20; y <= 55; y++) {
      const u = (y - 20) / 35; // 0 waist -> 1 hem
      const waveAmp = u * u * 3.8;
      // Compute overall flare with subtle wave expansion
      const halfLeft = 16.6 + u * 8.2 + Math.max(0, Math.sin(ph)) * waveAmp * 0.35;
      const halfRight = 16.6 + u * 8.2 + Math.max(0, Math.sin(ph - 1.6)) * waveAmp * 0.35;

      const x0 = Math.round(cx - halfLeft);
      const x1 = Math.round(cx + halfRight);
      for (let x = x0; x <= x1; x++) {
        const nx = (x - x0) / Math.max(1, x1 - x0); // 0..1 across skirt width
        // Wave travels left -> right
        const billow = Math.sin(ph - nx * 4.2) * u * u * 2.4;
        const py = y - Math.round(Math.abs(billow) * 0.45) + Math.round((nx - 0.5) * (nx - 0.5) * 8);
        if (py > 56 || py < 20) continue;

        const pPos = nx * pleats;
        const pFrac = pPos - Math.floor(pPos);
        const isCrease = pFrac < 0.14;
        const isShadowSide = pFrac < 0.34;
        const isLitEdge = pFrac > 0.72 && pFrac < 0.92;

        // Horizontal tartan plaid bands along height
        const hGreen = (y >= 26 && y <= 29) || (y >= 39 && y <= 42) || (y >= 49 && y <= 51);
        const hWhite = (y === 34) || (y === 46) || (y === 53);
        // Vertical tartan stripes locked per pleat face
        const vGreen = pFrac > 0.48 && pFrac < 0.62;
        const vWhite = Math.abs(pFrac - 0.74) < 0.055;

        let c = 3;
        if (isCrease) {
          c = 1; // crisp deep dark pleat fold line!
        } else if (isShadowSide) {
          if (hWhite || vWhite) c = 8;
          else if (hGreen || vGreen) c = 5;
          else c = 2;
        } else {
          if (hWhite || vWhite) c = 9;
          else if (hGreen || vGreen) c = (isLitEdge ? 7 : 6);
          else c = (isLitEdge && nx < 0.72 ? 4 : 3);
        }
        // Extra crisp hem highlight line
        if (y === 55 && !isCrease) c = isShadowSide ? 2 : 11;
        setPx(x, py, c);
      }
    }

    // 3. Tiny crisp pleat notches along bottom hem for unmistakable 3D silhouette
    for (let p = 1; p < pleats; p++) {
      const nx = p / pleats;
      const hx = Math.round(cx - 24.5 + nx * 49);
      setPx(hx, 54, 1);
      setPx(hx, 55, 1);
    }

    // Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return pleatedskirt_16bit;
},
function(){
const hightops_16bit = (() => {
  // ハイカットスニーカー　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [36, 18, 30],      // 1: dark outline
    [122, 18, 34],     // 2: red canvas deep shadow
    [182, 32, 48],     // 3: red canvas mid
    [228, 52, 66],     // 4: red canvas vivid
    [255, 114, 118],   // 5: red canvas highlight
    [136, 156, 194],   // 6: white rubber shadow
    [188, 206, 232],   // 7: white rubber mid
    [234, 242, 252],   // 8: white rubber lit
    [255, 254, 252],   // 9: pure white spark
    [156, 166, 186],   // 10: metal eyelet
    [76, 86, 114]      // 11: dark interior lining
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const temp = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    temp.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.sin(ph) * 0.5 + 0.5;
    const tilt = (bounce * -0.095); // heel lifts up slightly!
    const bobY = Math.round(-bounce * 2.2);

    // Draw right-facing high-top sneaker in local coords around pivot (50, 48)
    // 1. High-top ankle cuff + shaft
    for (let y = 15; y <= 43; y++) {
      const u = (y - 15) / 28;
      const xL = 13 + Math.sin(u * Math.PI * 0.8) * 1.5;
      const xR = 31 + u * 6.5;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        let c = 4;
        if (y <= 18) {
          c = x > 22 ? 11 : 7; // collar opening rim
        } else if (x < 18 || y > 39) c = 2;
        else if (x < 22) c = 3;
        else if (y < 24 && x > 21 && x < 29) c = 5;
        // White ankle stitch line
        if (x === 16 && y > 19 && y < 38) c = 7;
        setPx(x, y, c);
      }
    }

    // 2. Round ankle logo patch (blank white circle with subtle blue star dot - NO text!)
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.1) {
          setPx(23 + dx, 27 + dy, d > 3.2 ? 6 : (dx + dy > 1.5 ? 7 : 9));
        }
      }
    }
    setPx(23, 27, 4); setPx(22, 27, 4); setPx(24, 27, 4); setPx(23, 26, 4); setPx(23, 28, 4);

    // 3. Lower vamp & rounded toe box facing right
    for (let y = 34; y <= 48; y++) {
      const u = (y - 34) / 14;
      const xL = 11 + (y > 44 ? (y - 44) * 0.6 : 0);
      const xR = 34 + Math.pow(u, 0.65) * 23;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        let c = 4;
        // Classic white rubber toe cap on the right!
        if (x >= 46 - (1 - u) * 2.5) {
          c = y > 44 ? 6 : (y < 40 && x > 49 ? 9 : 8);
          if (Math.abs(x - (46 - (1 - u) * 2.5)) < 1.0) c = 6;
        } else {
          if (x < 17 || y > 45) c = 2;
          else if (x < 24 || y > 42) c = 3;
          else if (y < 38) c = 5;
        }
        setPx(x, y, c);
      }
    }

    // 4. White tongue curving slightly out at top-front
    for (let i = 0; i < 6; i++) {
      setPx(29 + i * 0.4, 15 - i * 0.3, 8);
      setPx(30 + i * 0.4, 15 - i * 0.3, 9);
      setPx(31 + i * 0.4, 16 - i * 0.3, 7);
    }

    // 5. Silver eyelets & criss-cross white laces!
    const eyelets = [
      [31, 20], [33, 24], [35, 28], [37, 32], [40, 35], [43, 37]
    ];
    for (const [ex, ey] of eyelets) {
      setPx(ex, ey, 1);
      setPx(ex + 1, ey, 10);
      // White lace diagonal crossing forward
      for (let k = 0; k < 4; k++) {
        setPx(ex + 1 + k, ey - 1 + Math.round(k * 0.25), k === 0 ? 9 : 8);
      }
    }
    // Cute loose swaying lace tips
    const laceSway = Math.sin(ph - 0.8) * 2.5;
    for (let k = 0; k < 8; k++) {
      const u = k / 7;
      setPx(35 + k * 0.9 + laceSway * u, 18 + k * 0.6 + Math.sin(u * 3) * 1.2, k > 5 ? 7 : 9);
      setPx(33 + k * 0.7 - laceSway * u * 0.6, 17 + k * 0.85, k > 5 ? 6 : 8);
    }

    // 6. Thick crisp white rubber sole with red foxing stripe
    for (let y = 47; y <= 54; y++) {
      const xL = 11 + (y === 54 ? 1 : 0);
      const xR = 57 - (y === 54 ? 2 : 0);
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        let c = 8;
        if (y === 47) c = 1; // crisp sole join
        else if (y === 49) c = x > 40 ? 4 : 2; // iconic red foxing stripe!
        else if (y >= 53) c = 6;
        else if (y === 52 || x > 53) c = 7;
        else if (y === 48 || y === 50) c = 9;
        setPx(x, y, c);
      }
    }

    // Apply subtle bounce rotation around toe-ball (50, 50)
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    const px0 = 50, py0 = 50;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const rx = x - px0;
        const ry = y - (py0 + bobY);
        const sx = Math.round(rx * cos + ry * sin + px0);
        const sy = Math.round(-rx * sin + ry * cos + py0);
        if (sx >= 0 && sx < S && sy >= 0 && sy < S) {
          const c = grid[sy * S + sx];
          if (c) temp[y * S + x] = c;
        }
      }
    }

    // Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (temp[idx] !== 0) out[idx] = temp[idx];
        else if (
          temp[idx - 1] !== 0 || temp[idx + 1] !== 0 ||
          temp[idx - S] !== 0 || temp[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return hightops_16bit;
},
function(){
const leathershoe_16bit = (() => {
  // 革靴　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 16, 16],      // 1: dark outline
    [54, 28, 20],      // 2: dark brown deep shadow
    [88, 48, 30],      // 3: espresso leather mid
    [128, 72, 42],     // 4: rich brown lit
    [172, 108, 66],    // 5: warm leather sheen
    [232, 194, 152],   // 6: glossy reflection mid
    [255, 250, 240],   // 7: bright white gloss streak
    [38, 22, 18],      // 8: sole / heel dark
    [66, 40, 28],      // 9: welt seam brown
    [40, 20, 18]       // 10: inside collar cavity
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.4);
    const shineX = 16 + ((t / N) * 58); // white sheen band glides from heel/instep to toe

    // 1. Classic sculpted right-facing brown leather oxford shoe
    for (let y = 21; y <= 46; y++) {
      const oy = y + bob;
      let xL = 9, xR = 57;
      if (y < 29) {
        const u = (y - 21) / 8;
        xL = 10 + (1 - u) * 1.5;
        xR = 25 + u * 8.5;
      } else if (y < 36) {
        const u = (y - 29) / 7;
        xL = 9 + Math.sin(u * Math.PI) * -0.5;
        xR = 33.5 + u * 16.5;
      } else {
        const u = (y - 36) / 10;
        xL = 9 + (u > 0.7 ? (u - 0.7) * 5 : 0);
        xR = 50 + Math.sin(u * Math.PI * 0.65) * 9.5;
      }

      // Scoop out ankle collar curve at top
      const collarTop = 21 + Math.round(Math.pow((Math.min(xR, 28) - 18) / 8, 2) * 3.5);
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        // Concave top ankle dip
        const dip = 25 - Math.cos(((x - 19) / 10) * Math.PI * 0.5) * 0;
        if (y < 27 && x > 14 && x < 26 && y < 22 + Math.sin(((x - 14) / 12) * Math.PI) * 5.2) {
          continue;
        }
        // Inside collar shadow
        if (y < 29 && x > 13 && x < 25 && y < 24 + Math.sin(((x - 13) / 12) * Math.PI) * 5.0) {
          setPx(x, oy, 10);
          continue;
        }

        let c = 3;
        if (y > 41 || x < 14 || x > 56) c = 2;
        else if (y < 36 && x > 28) c = 4;
        else if (y < 33 && x > 24 && x < 42) c = 4;
        // Polished upper crown highlight
        if (y >= 34 && y <= 39 && x >= 35 && x <= 53 && Math.abs((y - 36.5) - (x - 42) * 0.14) < 2.2) {
          c = 5;
        }
        // Cap-toe curved brogue seam
        const seamX = 44 - (y - 37) * 0.35;
        if (y >= 33 && y <= 45 && Math.abs(x - seamX) < 0.85) c = 2;
        // Quarter side stitch
        if (y >= 29 && y <= 42 && Math.abs(x - (24 + (y - 29) * 0.65)) < 0.7) c = 2;

        // Gliding white glossy reflection ribbon across toe-to-instep!
        const diag = x + (y - 34) * 0.9;
        const dist = Math.abs(diag - shineX);
        if (shineX < 62 && dist < 3.4 && x > 26 && y < 44 && c !== 10) {
          c = dist < 1.5 ? 7 : 6;
        }
        setPx(x, oy, c);
      }
    }

    // 2. Neat shoe laces across the vamp
    for (let i = 0; i < 4; i++) {
      const lx = 29 + i * 3;
      const ly = 28 + i * 2 + bob;
      setPx(lx, ly, 1);
      setPx(lx + 1, ly, 1);
      setPx(lx + 2, ly + 1, 2);
      setPx(lx + 1, ly - 1, 5);
    }

    // 3. Thin dark wooden welt sole & sculpted block heel
    for (let y = 45; y <= 50; y++) {
      const oy = y + bob;
      // Heel block on left
      if (y <= 50) {
        for (let x = 9; x <= 23; x++) {
          setPx(x, oy, y === 45 ? 9 : (y === 46 ? 3 : 8));
        }
      }
      // Thin forefoot sole on right
      if (y <= 48) {
        for (let x = 23; x <= 57; x++) {
          setPx(x, oy, y === 45 ? 9 : (y === 46 ? 3 : 8));
        }
      }
    }

    // Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return leathershoe_16bit;
},
function(){
const knitbeanie_16bit = (() => {
  // ニット帽　12fps・48コマ
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [20, 26, 30],      // 1: dark outline
    [18, 52, 42],      // 2: deep pine green shadow
    [30, 82, 62],      // 3: forest green mid
    [48, 122, 88],     // 4: green lit knit
    [84, 166, 118],    // 5: bright knit ridge
    [152, 214, 168],   // 6: light sheen across knit
    [232, 248, 232]    // 7: crisp highlight fleck
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const pomDx = Math.sin(ph) * 2.6;
    const pomDy = Math.abs(Math.sin(ph)) * 0.9;
    const shineX = 14 + ((t / N) * 42);
    const cx = 32;

    // 1. Round fluffy knit pom-pom perched on top (bobs left-right coku-coku!)
    const pcx = cx + pomDx;
    const pcy = 14 + pomDy;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const ang = Math.atan2(dy, dx);
        const fluff = 6.3 + Math.sin(ang * 7 + ph * 0.5) * 0.85;
        const d = Math.hypot(dx, dy);
        if (d > fluff) continue;
        let c = 4;
        if (dx > 2.5 || dy > 2.8) c = 2;
        else if (dx > 0.5 || dy > 1.0) c = 3;
        else if (d < 3.6 && dx + dy < -0.5) c = 6;
        else if (dx + dy < 0.8) c = 5;
        // Cute soft yarn texture dots
        if ((dx + dy * 2) % 4 === 0 && dx < 2 && dy < 1) c = 7;
        setPx(pcx + dx, pcy + dy, c);
      }
    }

    // 2. Plump dome knit body curving inward to pom-pom
    for (let y = 19; y <= 41; y++) {
      const u = (y - 19) / 22; // 0 top -> 1 cuff join
      const hw = 6 + Math.sin(u * Math.PI * 0.58) * 18.5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        const nx = dx / hw;
        // Vertical curving knit ribs converge at crown
        const ribPhase = nx * 13.0 + Math.sin(u * Math.PI) * 0.1;
        const rib = Math.cos(ribPhase * Math.PI);
        const chevron = ((Math.round(Math.abs(nx * 6) + y * 0.7)) % 2 === 0);
        let c = 3;
        if (nx > 0.58 || rib < -0.42) c = 2;
        else if (rib > 0.35 && nx < 0.35) c = chevron ? 5 : 4;
        else if (nx < -0.35) c = 4;
        // Soft light sweeping over knit texture
        if (Math.abs(x - shineX) < 4.5 && rib > 0.25 && y < 38) {
          c = Math.abs(x - shineX) < 2.0 ? 7 : 6;
        }
        setPx(x, y, c);
      }
    }

    // 3. Thick folded ribbed brim cuff
    for (let y = 39; y <= 55; y++) {
      const u = (y - 39) / 16;
      const hw = 24.5 + Math.sin(u * Math.PI) * 1.1;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        const nx = dx / hw;
        const arch = Math.round(nx * nx * -3.2);
        const py = y + arch;
        if (py > 55) continue;
        // Thick chunky vertical rib grooves
        const rib = Math.sin(dx * 1.45);
        let c = 3;
        if (y === 39) c = 2; // top fold crease
        else if (rib < -0.35 || nx > 0.65 || y >= 54) c = 2;
        else if (rib > 0.35 && nx < 0.38) c = (y < 43 ? 6 : 5);
        else if (rib > 0.05 && nx < 0.2) c = 4;
        if (Math.abs(x - shineX) < 3.8 && rib > 0.3 && y < 48) c = 6;
        setPx(x, py, c);
      }
    }

    // 4. Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (grid[idx] !== 0) out[idx] = grid[idx];
        else if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return knitbeanie_16bit;
},
function(){
const beret_16bit = (() => {
  // ベレー帽　12fps・48コマ
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [36, 14, 24],      // 1: dark outline
    [76, 20, 38],      // 2: burgundy deep shadow
    [122, 30, 56],     // 3: enji felt mid
    [168, 48, 76],     // 4: enji vivid base
    [212, 82, 108],    // 5: soft felt lit
    [244, 152, 166],   // 6: felt rim highlight
    [52, 14, 26]       // 7: recessed headband rim
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const temp = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderFrame(t) {
    grid.fill(0);
    temp.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const tilt = 0.08 + Math.sin(ph) * 0.075; // tilts slightly right & returns
    const stemLag = Math.sin(ph - 0.85) * 2.2;
    const cx = 32, cy = 34;

    // 1. Underside recessed headband ellipse
    for (let dy = -6; dy <= 10; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const d = (dx / 18.5) ** 2 + ((dy - 5.5) / 6.5) ** 2;
        if (d <= 1.0) {
          setPx(cx + dx, cy + dy, dy > 7 ? 7 : 2);
        }
      }
    }

    // 2. Plump flat felt disc body with gentle diagonal droop
    for (let dy = -16; dy <= 12; dy++) {
      for (let dx = -25; dx <= 25; dx++) {
        const nx = dx / 24.5;
        const ny = (dy + 1.5 - nx * 2.2) / 13.0;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        // Soft wool felt dither + radial top-left light
        let c = 4;
        const light = -nx * 0.55 - ny * 0.7;
        const speck = ((dx * 3 + dy * 7) & 3) === 0;
        if (ny > 0.52 || light < -0.5) c = 2;
        else if (ny > 0.16 || light < -0.1) c = speck ? 2 : 3;
        else if (light > 0.65 && d < 0.78) c = speck ? 5 : 6;
        else if (light > 0.25) c = 5;
        // Subtle felt crease radiating from crown
        if (dy > 2 && Math.abs(dx - 8) < 2 && dy < 9) c = 2;
        setPx(cx + dx, cy + dy, c);
      }
    }

    // Apply slight right tilt rotation
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const rx = x - cx, ry = y - cy;
        const sx = Math.round(rx * cos + ry * sin + cx);
        const sy = Math.round(-rx * sin + ry * cos + cy);
        if (sx >= 0 && sx < S && sy >= 0 && sy < S) {
          const c = grid[sy * S + sx];
          if (c) temp[y * S + x] = c;
        }
      }
    }

    // 3. Cute little chobo stem perched on crown with delayed wobble!
    const bx = cx + 1 + Math.round(stemLag * 0.5);
    const by = cy - 13;
    for (let i = 0; i <= 5; i++) {
      const tx = Math.round(bx + (i / 5) * stemLag);
      const ty = by - i;
      if (tx >= 2 && tx < S - 2 && ty >= 2 && ty < S - 2) {
        temp[ty * S + tx] = i > 3 ? 5 : 3;
        temp[ty * S + tx + 1] = i > 3 ? 4 : 2;
      }
    }

    // Crisp 1px outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (temp[idx] !== 0) out[idx] = temp[idx];
        else if (
          temp[idx - 1] !== 0 || temp[idx + 1] !== 0 ||
          temp[idx - S] !== 0 || temp[idx + S] !== 0
        ) out[idx] = 1;
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (!c) continue;
      const p = i * 4;
      const rgb = PAL[c];
      data[p] = rgb[0];
      data[p + 1] = rgb[1];
      data[p + 2] = rgb[2];
      data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);
    renderFrame(t);
    return canvas;
  };
})();
return beret_16bit;
}
]);
