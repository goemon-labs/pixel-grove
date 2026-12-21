window.pixelBatch("2811-16bit",[
function(){
const mittens_16bit = (() => {
  // ミトン手袋　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 16, 28],      // 1: dark outline
    [118, 18, 36],     // 2: red yarn deep shadow
    [176, 30, 48],     // 3: red yarn mid
    [224, 50, 66],     // 4: red yarn vivid
    [252, 108, 114],   // 5: red yarn lit
    [138, 158, 198],   // 6: white knit shadow
    [188, 206, 232],   // 7: white knit mid
    [234, 242, 252],   // 8: white knit lit
    [255, 254, 252]    // 9: pure white highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function stampMitten(cx, cy, thumbDir, angle, puff) {
    const cos = Math.cos(angle), sin = Math.sin(angle);
    // Render local mitten then rotate around wrist (cx, cy + 14)
    const pivX = cx, pivY = cy + 13;
    for (let ly = -20; ly <= 20; ly++) {
      for (let lx = -14; lx <= 14; lx++) {
        // Determine if inside mitten body, thumb, or fluffy cuff
        const mainBody = (ly >= -18 && ly <= 9) && ((lx / 8.2) ** 2 + ((ly + 4) / 13.4) ** 2 <= 1.0);
        // Outward thumb!
        const tdx = (lx - thumbDir * 8.2);
        const tdy = (ly - 1.2);
        const rotT = (thumbDir === -1 ? 0.55 : -0.55);
        const tx = tdx * Math.cos(rotT) + tdy * Math.sin(rotT);
        const ty = -tdx * Math.sin(rotT) + tdy * Math.cos(rotT);
        const thumb = (tx / 4.1) ** 2 + (ty / 6.8) ** 2 <= 1.0;

        // Fluffy white ribbed wrist cuff
        const cuffW = 9.2 + puff * 0.6;
        const cuff = (ly >= 8 && ly <= 18 && Math.abs(lx) <= cuffW - (ly === 18 ? 1 : 0));

        if (!mainBody && !thumb && !cuff) continue;

        let c = 4;
        if (cuff) {
          const rib = Math.sin(lx * 1.45);
          if (ly === 9) c = 6;
          else if (rib < -0.35 || lx > 6.5 || ly >= 19) c = 6;
          else if (rib > 0.3 && lx < 3.5) c = ly < 13 ? 9 : 8;
          else c = 7;
        } else {
          // Cozy red knit shading + tiny knit texture dots
          const knit = ((Math.round(lx) + Math.round(ly)) & 1) === 0;
          if (lx > 5.2 || ly > 7.5) c = 2;
          else if (lx > 1.8 || ly > 4.0) c = knit ? 2 : 3;
          else if (lx < -3.2 && ly < -6.5) c = 5;
          else c = knit ? 4 : 3;

          if (thumb && !mainBody) {
            if (thumbDir * lx > 10.8 && ly > 2) c = 2;
            else if (ly < -1.5) c = 5;
            else c = 4;
          }
          // Subtle inner thumb crease
          if (thumb && mainBody && Math.abs(lx - thumbDir * 7.8) < 0.9 && ly > -3) c = 2;

          // Crisp white snowflake pattern on back of mitten!
          if (mainBody && !thumb && ly >= -12 && ly <= 2 && Math.abs(lx) <= 6) {
            const sx = Math.round(lx), sy = Math.round(ly + 5);
            const ax = Math.abs(sx), ay = Math.abs(sy);
            const isFlake =
              (ax === 0 && ay <= 4) ||
              (ay === 0 && ax <= 4) ||
              (ax === ay && ax <= 3) ||
              (ax === 1 && ay === 3) ||
              (ax === 3 && ay === 1);
            if (isFlake) c = (sx + sy > 2) ? 7 : 9;
          }
          // Subtle red accent trim above cuff
          if (ly === 8 && mainBody) c = 5;
        }

        // Rotate into world coordinates around wrist pivot
        const wx = pivX + (lx * cos - (ly - 14) * sin);
        const wy = pivY + (lx * sin + (ly - 14) * cos);
        setPx(wx, wy, c);
      }
    }
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const waveL = Math.sin(ph) * 0.11 - 0.05;
    const waveR = -Math.sin(ph + 1.0) * 0.11 + 0.05;
    const puffL = Math.sin(ph) * 0.6;
    const puffR = Math.sin(ph + 1.0) * 0.6;

    // Pair of mittens waving alternately, thumbs pointing outward!
    stampMitten(21, 35, -1, waveL, puffL);
    stampMitten(47, 35, 1, waveR, puffR);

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
return mittens_16bit;
},
function(){
const pajamas_16bit = (() => {
  // パジャマ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 34, 58],      // 1: dark outline
    [94, 134, 178],    // 2: sky blue deep shadow
    [136, 178, 222],   // 3: sky blue mid
    [176, 212, 244],   // 4: pale sky blue base
    [214, 236, 252],   // 5: sky blue lit
    [194, 208, 230],   // 6: white stripe shadow
    [250, 252, 255],   // 7: crisp white stripe / piping
    [122, 136, 166],   // 8: button shade
    [232, 240, 252]    // 9: pearl button
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function stripeCol(x, shade, isLit) {
    const isWhite = (Math.floor(x) % 4 === 0);
    if (isWhite) return shade ? 6 : 7;
    if (shade) return 2;
    return isLit ? 5 : 4;
  }

  function renderFrame(t) {
    grid.fill(0);
    out.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const swayTop = Math.sin(ph) * 1.4;
    const swayLeg = Math.sin(ph - 0.8) * 1.6;
    const pktBob = Math.round(Math.sin(ph * 2) * 0.65);
    const cx = 36;

    // 1. Long pajama trousers (cleanly separated below top so two-piece reads clearly!)
    for (let y = 40; y <= 64; y++) {
      const u = (y - 40) / 24;
      // Waistband
      if (y <= 43) {
        for (let x = cx - 12; x <= cx + 12; x++) {
          const dx = x - cx;
          setPx(x, y, y === 40 ? 7 : (dx > 5 ? 2 : 3));
        }
        continue;
      }
      // Two straight soft pajama legs
      for (const side of [-1, 1]) {
        const legCx = cx + side * (6.2 + u * 0.9) + swayLeg * u * u;
        const hw = 5.4 - u * 0.4;
        for (let x = Math.round(legCx - hw); x <= Math.round(legCx + hw); x++) {
          const lx = (x - legCx) / hw;
          let c = stripeCol(x, lx > 0.45, lx < -0.35);
          if (y === 62) c = 7; // white cuff piping!
          if (y === 63 || y === 64) c = lx > 0.45 ? 2 : 3;
          setPx(x, y, c);
        }
      }
    }

    // 2. Long-sleeve pajama shirt (clean 4px gap above pants!)
    // Inside collar cavity
    for (let y = 7; y <= 13; y++) {
      for (let x = cx - 6; x <= cx + 6; x++) setPx(x, y, 2);
    }

    // Sleeves
    for (const side of [-1, 1]) {
      for (let y = 10; y <= 33; y++) {
        const u = (y - 10) / 23;
        const sDx = swayTop * 0.85 * u * u;
        const armCx = cx + side * (13.2 + u * 7.8) + sDx;
        const hw = 4.4 - u * 0.5;
        for (let x = Math.round(armCx - hw); x <= Math.round(armCx + hw); x++) {
          const lx = (x - armCx) / hw;
          let c = stripeCol(x - Math.round(sDx), lx > 0.42, lx < -0.3);
          if (y === 30) c = 7; // white piping trim
          if (y === 31 || y === 32) c = lx > 0.4 ? 2 : 3;
          setPx(x, y, c);
        }
      }
    }

    // Shirt torso
    for (let y = 9; y <= 35; y++) {
      const u = (y - 9) / 26;
      const sh = swayTop * 0.55 * u * u;
      const hw = 12.2 + u * 1.3;
      for (let x = Math.round(cx - hw + sh); x <= Math.round(cx + hw + sh); x++) {
        const dx = x - (cx + sh);
        const nx = dx / hw;
        let c = stripeCol(x, nx > 0.55, nx < -0.3);
        if (y === 35) c = 7; // crisp white hem piping
        else if (y === 34) c = nx > 0.5 ? 2 : 3;
        if (Math.abs(dx - 0.5) < 0.7 && y > 15) c = 7; // front placket piping
        if (Math.abs(dx - 1.5) < 0.6 && y > 15) c = 2;
        setPx(x, y, c);
      }
    }

    // 3. Cute rounded notched pajama collar with white piping
    for (const side of [-1, 1]) {
      for (let y = 8; y <= 16; y++) {
        const k = (y - 8) / 8;
        const x0 = cx + side * (2 + k * 0.4);
        const x1 = cx + side * (7.5 + Math.sin(k * Math.PI * 0.8) * 1.5);
        const minX = Math.round(Math.min(x0, x1));
        const maxX = Math.round(Math.max(x0, x1));
        for (let x = minX; x <= maxX; x++) {
          const isEdge = (x === minX || x === maxX || y === 16);
          setPx(x, y, isEdge ? 7 : (side === 1 ? 3 : 5));
        }
      }
    }

    // 4. Pearl buttons down placket
    for (const by of [19, 25, 30]) {
      setPx(cx, by, 9);
      setPx(cx + 1, by, 8);
      setPx(cx, by + 1, 8);
    }

    // 5. Little chest pocket with white piping (bounces gently!)
    const px0 = cx + 4, py0 = 18 + pktBob;
    for (let y = py0; y <= py0 + 6; y++) {
      for (let x = px0; x <= px0 + 6; x++) {
        if (y === py0) setPx(x, y, 7);
        else if (x === px0 || x === px0 + 6 || y === py0 + 6) setPx(x, y, 2);
        else setPx(x, y, stripeCol(x, false, true));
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
return pajamas_16bit;
},
function(){
const cardigan_16bit = (() => {
  // カーディガン　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [48, 36, 28],      // 1: dark warm outline
    [154, 130, 102],   // 2: cream knit deep shadow
    [194, 172, 140],   // 3: cream knit mid shadow
    [228, 210, 178],   // 4: cream knit base
    [244, 232, 206],   // 5: cream knit lit
    [255, 250, 236],   // 6: cream knit highlight
    [82, 46, 22],      // 7: wood button shadow
    [140, 82, 40],     // 8: wood button mid
    [198, 134, 72]     // 9: wood button lit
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
    const breeze = Math.sin(ph) * 2.0;
    const cx = 34;

    // 1. Cozy knit sleeves gently swaying
    for (const side of [-1, 1]) {
      for (let y = 13; y <= 49; y++) {
        const u = (y - 13) / 36;
        const sDx = breeze * Math.pow(u, 1.45) * (side === 1 ? 1.0 : 0.85);
        const armCx = cx + side * (13.4 + u * 6.0) + sDx;
        const hw = 4.9 - u * 0.8;
        for (let x = Math.round(armCx - hw); x <= Math.round(armCx + hw); x++) {
          const lx = (x - armCx) / hw;
          // Chunky knit texture!
          const rib = Math.sin((x - armCx) * 1.6);
          const row = ((y + Math.abs(Math.round(lx * 2))) & 1) === 0;
          let c = 4;
          if (y >= 44) {
            c = rib < -0.25 || lx > 0.45 ? 2 : (rib > 0.3 ? 5 : 3);
          } else {
            if (lx > 0.52) c = 2;
            else if (lx > 0.18 || (row && rib < -0.4)) c = 3;
            else if (lx < -0.35 && rib > 0.2) c = 6;
            else if (lx < -0.2) c = 5;
          }
          setPx(x, y, c);
        }
      }
    }

    // 2. Open-front cardigan torso panels (left & right separate at front V!)
    for (let y = 10; y <= 56; y++) {
      const u = (y - 10) / 46;
      const hw = y < 18 ? 11.5 + (y - 10) * 0.42 : 14.8;
      // Open V-gap widens slightly at bottom and sways gently
      const gap = y < 27
        ? Math.max(1.5, (27 - y) * 0.45)
        : 1.5 + Math.max(0, (y - 40) * 0.22) + Math.abs(breeze) * 0.35 * u;
      const swayShift = breeze * 0.7 * Math.pow(Math.max(0, (y - 26) / 30), 1.4);

      for (const side of [-1, 1]) {
        const innerX = cx + side * gap + swayShift * (side === 1 ? 1.1 : 0.75);
        const outerX = cx + side * hw + swayShift;
        const x0 = Math.round(Math.min(innerX, outerX));
        const x1 = Math.round(Math.max(innerX, outerX));
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx;
          const distFromIn = Math.abs(x - innerX);
          // Back collar shows subtly inside V-neck
          let c = 4;
          if (y >= 51) {
            // Chunky ribbed bottom hem
            const rib = Math.sin(x * 1.6);
            c = rib < -0.2 || side === 1 && dx > 8 ? 2 : (rib > 0.35 ? 6 : 4);
            if (y === 51) c = 2;
          } else if (distFromIn < 2.5) {
            // Thick knit front placket band
            c = distFromIn < 1.1 ? (side === -1 ? 6 : 3) : 5;
          } else {
            // Cozy vertical cable braid columns!
            const col = Math.abs(dx) - 7.5;
            const twist = Math.sin(y * 0.75 + col * 1.2);
            const isCable = Math.abs(col) < 2.4;
            if (side === 1 && dx > 10) c = 2;
            else if (isCable) {
              c = twist > 0.35 ? (side === -1 ? 6 : 5) : (twist < -0.45 ? 2 : 3);
            } else {
              const st = ((x + y) & 1) === 0;
              c = side === 1 ? (st ? 3 : 4) : (st ? 5 : 4);
            }
          }
          // Tiny ribbed patch pockets
          if (y >= 38 && y <= 46 && Math.abs(dx - side * 9.5) <= 3.5) {
            if (y === 38) c = 6;
            else if (Math.abs(dx - side * 9.5) >= 3.0 || y === 46) c = 2;
          }
          // Inside sleeve seam crease
          if (y >= 16 && y <= 44 && Math.abs(dx - side * hw) < 1.0) c = 2;
          setPx(x, y, c);
        }
      }
      // Subtle dark inner back neck visible behind upper V-neck
      if (y >= 10 && y <= 18) {
        for (let x = Math.round(cx - gap + 1); x <= Math.round(cx + gap - 1); x++) {
          setPx(x, y, 2);
        }
      }
    }

    // 3. Round warm wooden buttons lined along viewer's left placket!
    const btns = [28, 35, 42, 49];
    for (const by of btns) {
      const u = Math.max(0, (by - 26) / 30);
      const bx = cx - 2.6 + Math.round(breeze * 0.55 * u * u);
      setPx(bx, by, 9);
      setPx(bx + 1, by, 8);
      setPx(bx, by + 1, 8);
      setPx(bx + 1, by + 1, 7);
    }

    // Crisp 1px chromatic outer outline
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
return cardigan_16bit;
},
function(){
const denimjacket_16bit = (() => {
  // デニムジャケット　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [24, 24, 42],      // 1: dark outline
    [34, 52, 88],      // 2: indigo deep denim shadow
    [54, 82, 128],     // 3: denim mid-dark
    [82, 118, 168],    // 4: denim base
    [118, 156, 202],   // 5: faded wash lit denim
    [164, 194, 228],   // 6: strong vintage fade
    [198, 146, 62],    // 7: golden-ochre stitch line
    [122, 62, 26],     // 8: copper button shadow
    [214, 126, 58],    // 9: copper button base
    [255, 220, 152],   // 10: copper button glint
    [255, 252, 240]    // 11: pure button spark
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
    const cuffSway = Math.sin(ph) * 1.25;
    const collarLift = Math.round(Math.sin(ph * 2) * 0.55);
    const cx = 34;

    // 1. Inside back neck opening
    for (let y = 9; y <= 15; y++) {
      for (let x = cx - 7; x <= cx + 7; x++) setPx(x, y, 2);
    }

    // 2. Sleeves with vintage faded wash & buttoned cuffs
    for (const side of [-1, 1]) {
      for (let y = 14; y <= 49; y++) {
        const u = (y - 14) / 35;
        const sDx = cuffSway * Math.pow(u, 1.5);
        const armCx = cx + side * (13.4 + u * 6.2) + sDx;
        const hw = 4.9 - u * 0.8;
        for (let x = Math.round(armCx - hw); x <= Math.round(armCx + hw); x++) {
          const lx = (x - armCx) / hw;
          const twill = ((x + y) & 1) === 0;
          let c = 4;
          if (lx > 0.45) c = 2;
          else if (lx > 0.12) c = twill ? 2 : 3;
          else if (lx < -0.25 && u > 0.15 && u < 0.72) c = twill ? 6 : 5;
          else if (lx < -0.15) c = 5;
          if (y === 44) c = 7; // ochre cuff stitch
          if (y >= 45) c = lx > 0.3 ? 2 : 3;
          setPx(x, y, c);
        }
      }
      // Small copper cuff button
      setPx(cx + side * 22 + Math.round(cuffSway), 47, 9);
    }

    // 3. Structured denim torso body with classic V-seams
    for (let y = 13; y <= 55; y++) {
      const hw = y < 20 ? 12.2 + (y - 13) * 0.45 : (y > 49 ? 14.2 - (y - 49) * 0.25 : 15.0);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        const nx = dx / hw;
        const twill = ((x + y) & 1) === 0;
        let c = 4;
        // Faded vintage wash across upper chest & front panels
        const wash = (y >= 20 && y <= 40 && Math.abs(dx) > 2.5 && Math.abs(dx) < 10.5 && dx < 6);
        if (nx > 0.55 || y >= 54) c = 2;
        else if (nx > 0.25) c = twill ? 2 : 3;
        else if (wash) c = (y < 32 && dx < -3) ? (twill ? 6 : 5) : 5;
        else if (nx < -0.3) c = 5;

        // Waistband seam & golden-ochre stitch
        if (y === 50) c = 7;
        // Classic vertical trucker seams tapering toward waist
        const seamX = 6.2 + (50 - y) * 0.09;
        if (y >= 22 && y <= 50 && Math.abs(Math.abs(dx) - seamX) < 0.7) c = 7;
        if (y >= 22 && y <= 50 && Math.abs(Math.abs(dx) - (seamX + 1.0)) < 0.5) c = 2;
        setPx(x, y, c);
      }
    }

    // 4. Two buttoned flap chest pockets with ochre stitching!
    for (const side of [-1, 1]) {
      const px0 = side === -1 ? cx - 11 : cx + 3;
      for (let y = 23; y <= 33; y++) {
        for (let x = px0; x <= px0 + 8; x++) {
          const isBorder = (x === px0 || x === px0 + 8 || y === 33);
          const isFlap = y <= 26 || (y === 27 && x >= px0 + 2 && x <= px0 + 6);
          if (isBorder) setPx(x, y, 7);
          else if (y === 27) setPx(x, y, 2);
          else if (isFlap) setPx(x, y, side === -1 ? 5 : 4);
          else setPx(x, y, side === -1 ? 4 : 3);
        }
      }
    }

    // 5. Pointed trucker collar (tips lift slightly!)
    for (const side of [-1, 1]) {
      for (let y = 10; y <= 18; y++) {
        const k = (y - 10) / 8;
        const x0 = cx + side * (2 + k * 0.5);
        const x1 = cx + side * (8 + k * 3.2);
        const minX = Math.round(Math.min(x0, x1));
        const maxX = Math.round(Math.max(x0, x1));
        for (let x = minX; x <= maxX; x++) {
          const py = y - (Math.abs(x - x1) < 2 && y > 15 ? collarLift : 0);
          setPx(x, py, (y === 18 || x === maxX) ? 7 : (side === -1 ? 6 : 4));
        }
      }
    }

    // 6. Front placket & copper rivet buttons flashing in sequence!
    for (let y = 17; y <= 54; y++) {
      setPx(cx - 2, y, 7);
      setPx(cx + 2, y, 2);
      setPx(cx - 1, y, 4);
      setPx(cx, y, 4);
      setPx(cx + 1, y, 3);
    }
    const btns = [
      [cx, 20], [cx, 27], [cx, 34], [cx, 41], [cx, 48],
      [cx - 7, 25], [cx + 7, 25]
    ];
    const active = ((t / N) * 14) % 14;
    for (let i = 0; i < btns.length; i++) {
      const [bx, by] = btns[i];
      const lit = Math.abs(active - i) < 1.1;
      setPx(bx, by, lit ? 10 : 9);
      setPx(bx + 1, by, 8);
      setPx(bx, by + 1, 8);
      if (lit) setPx(bx, by, 11);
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

    // Subtle sparkle on active copper button
    const ai = Math.floor(active);
    if (ai < btns.length && (t % 6 < 3)) {
      const [gx, gy] = btns[ai];
      out[gy * S + gx] = 11;
      out[(gy - 1) * S + gx] = 10;
      out[(gy + 1) * S + gx] = 10;
      out[gy * S + gx - 1] = 10;
      out[gy * S + gx + 1] = 10;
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
return denimjacket_16bit;
},
function(){
const overalls_16bit = (() => {
  // オーバーオール　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [24, 24, 44],      // 1: dark outline
    [32, 48, 86],      // 2: indigo denim deep shadow
    [52, 78, 128],     // 3: denim mid
    [78, 114, 168],    // 4: denim base
    [116, 152, 202],   // 5: denim washed lit
    [206, 156, 62],    // 6: gold topstitch
    [164, 114, 26],    // 7: brass clasp shadow
    [238, 188, 66],    // 8: brass clasp bright
    [255, 242, 168]    // 9: clasp glint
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
    const sway = Math.sin(ph) * 1.9;
    const cx = 36;

    // 1. Shoulder straps rising over top!
    for (const side of [-1, 1]) {
      for (let y = 7; y <= 20; y++) {
        const sx = cx + side * 8.5;
        for (let dx = -2; dx <= 2; dx++) {
          let c = 4;
          if (y === 7 || y === 8) c = 2; // curved back loop
          else if (Math.abs(dx) === 2) c = 6; // ochre stitch edges
          else if (side === 1 && dx > 0) c = 3;
          else if (dx < 0) c = 5;
          setPx(sx + dx, y, c);
        }
      }
    }

    // 2. Square chest bib apron
    for (let y = 17; y <= 33; y++) {
      const hw = 10.5 + Math.max(0, (y - 28) * 0.45);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        const twill = ((x + y) & 1) === 0;
        let c = 4;
        if (dx > 5) c = 2;
        else if (dx > 2) c = twill ? 2 : 3;
        else if (dx < -4 && y < 29) c = 5;
        if (y === 17 || Math.abs(dx) >= hw - 0.8) c = 6;
        setPx(x, y, c);
      }
    }

    // Large signature front bib pocket with gold stitch
    for (let y = 21; y <= 29; y++) {
      for (let x = cx - 5; x <= cx + 5; x++) {
        const isEdge = (x === cx - 5 || x === cx + 5 || y === 29);
        const isTop = (y === 21);
        if (isEdge || isTop) setPx(x, y, 6);
        else if (y === 22) setPx(x, y, 2);
        else setPx(x, y, x < cx + 1 ? 5 : 4);
      }
    }
    setPx(cx, 25, 6); // pocket divider stitch center

    // 3. Hip waist band & wide straight legs swaying softly!
    for (let y = 32; y <= 63; y++) {
      if (y <= 43) {
        const hw = 13.5 + (y - 32) * 0.25;
        const u = Math.max(0, (y - 36) / 27);
        const sh = sway * 0.35 * u * u;
        for (let x = Math.round(cx - hw + sh); x <= Math.round(cx + hw + sh); x++) {
          const dx = x - (cx + sh);
          const twill = ((x + y) & 1) === 0;
          let c = 4;
          if (dx > 7) c = 2;
          else if (dx > 3) c = twill ? 2 : 3;
          else if (dx < -4) c = 5;
          if (y === 33) c = 6; // waistband seam
          // Curved hip scoop pockets
          if (y >= 34 && y <= 40 && Math.abs(Math.abs(dx) - (13 - (y - 34) * 0.7)) < 0.8) c = 6;
          // Center fly seam
          if (Math.abs(dx) < 0.7 && y >= 35) c = 6;
          setPx(x, y, c);
        }
      } else {
        const u = (y - 43) / 20;
        const sh = sway * Math.pow(u, 1.35);
        for (const side of [-1, 1]) {
          const legCx = cx + side * (7.8 + u * 0.6) + sh;
          const hw = 6.6 - u * 0.4;
          for (let x = Math.round(legCx - hw); x <= Math.round(legCx + hw); x++) {
            const lx = (x - legCx) / hw;
            const twill = ((x + y) & 1) === 0;
            let c = 4;
            if (lx > 0.48 || (side === 1 && lx > 0.15)) c = 2;
            else if (lx > 0.08) c = twill ? 2 : 3;
            else if (lx < -0.35 && u < 0.7) c = 5;
            if (y >= 60) c = 3; // folded cuff hem
            if (y === 59) c = 6; // ochre hem stitch
            setPx(x, y, c);
          }
        }
      }
    }

    // 4. Brass/gold clasp buckles at top corners of bib & side hip buttons
    const lit = (t % 24 >= 6 && t % 24 <= 12);
    for (const side of [-1, 1]) {
      const bx = cx + side * 8.5;
      setPx(bx - 1, 17, 7); setPx(bx, 17, lit ? 9 : 8); setPx(bx + 1, 17, 7);
      setPx(bx - 1, 18, 8); setPx(bx, 18, lit ? 9 : 8); setPx(bx + 1, 18, 7);
      setPx(bx, 19, 8); setPx(bx, 20, 7);
      // Hip side buttons
      setPx(cx + side * 12, 34, 8);
      setPx(cx + side * 12, 35, 7);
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

    // Sparkle on left brass clasp
    if (lit && (t % 24 >= 8 && t % 24 <= 10)) {
      const gx = cx - 8, gy = 17;
      out[gy * S + gx] = 9;
      out[(gy - 1) * S + gx] = 9;
      out[(gy + 1) * S + gx] = 9;
      out[gy * S + gx - 1] = 9;
      out[gy * S + gx + 1] = 9;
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
return overalls_16bit;
},
function(){
const blazer_16bit = (() => {
  // ブレザー　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 18, 36],      // 1: dark outline
    [20, 28, 60],      // 2: navy deep shadow
    [34, 48, 96],      // 3: navy mid
    [52, 72, 136],     // 4: navy lit
    [82, 108, 178],    // 5: navy lapel sheen
    [146, 98, 22],     // 6: gold shadow
    [214, 162, 42],    // 7: gold base
    [252, 212, 78],    // 8: gold bright
    [255, 250, 212],   // 9: diagonal white glint
    [182, 36, 54],     // 10: crest crimson accent
    [12, 18, 38]       // 11: hollow inner collar dark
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
    const sway = Math.sin(ph) * 1.3;
    const sheenPos = (t % 32) / 32; // diagonal white sweep across both gold buttons
    const cx = 34;

    // 1. Hollow dark back collar inside neck (no shirt/person!)
    for (let y = 9; y <= 24; y++) {
      const hw = Math.max(0.5, 6.2 - (y - 9) * 0.42);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        setPx(x, y, 11);
      }
    }

    // 2. Tailored sleeves with tiny gold cuff buttons
    for (const side of [-1, 1]) {
      for (let y = 13; y <= 50; y++) {
        const u = (y - 13) / 37;
        const sDx = sway * Math.pow(u, 1.45);
        const armCx = cx + side * (13.8 + u * 8.6) + sDx;
        const hw = 5.1 - u * 0.8;
        for (let x = Math.round(armCx - hw); x <= Math.round(armCx + hw); x++) {
          const lx = (x - armCx) / hw;
          let c = 3;
          if (lx > 0.48 || (side === 1 && lx > 0.2)) c = 2;
          else if (lx < -0.35 && u < 0.72) c = 5;
          else if (lx < -0.1) c = 4;
          setPx(x, y, c);
        }
      }
      // Subtle cuff seam + tiny gold buttons
      const cxEnd = cx + side * 22 + Math.round(sway);
      setPx(cxEnd, 46, 7);
      setPx(cxEnd, 48, 7);
    }

    // 3. Structured navy blazer body with gently tapered waist & flared hem
    for (let y = 12; y <= 56; y++) {
      const u = (y - 12) / 44;
      let hw = 12.2;
      if (y < 20) hw = 11.2 + (y - 12) * 0.36;
      else if (y < 36) hw = 14.1 - Math.sin(((y - 20) / 16) * Math.PI * 0.8) * 1.4;
      else hw = 12.8 + (y - 36) * 0.14;
      const sh = sway * 0.55 * Math.pow(Math.max(0, (y - 32) / 24), 1.4);

      for (let x = Math.round(cx - hw + sh); x <= Math.round(cx + hw + sh); x++) {
        const dx = x - (cx + sh);
        const nx = dx / hw;
        // Skip hollow upper V neck
        if (y <= 26 && Math.abs(dx) < Math.max(0, (27 - y) * 0.33)) continue;
        let c = 3;
        if (nx > 0.55) c = 2;
        else if (nx < -0.35 && y < 44) c = 4;
        // Crisp tailored center hem split
        if (y >= 46 && Math.abs(dx - 0.5) < 0.8) c = 1;
        else if (y >= 27 && Math.abs(dx - 1.2) < 0.65) c = 2;
        // Flap hip pockets
        if (y >= 41 && y <= 43 && Math.abs(Math.abs(dx) - 8.2) <= 3.2) {
          c = y === 41 ? 5 : (y === 43 ? 1 : 2);
        }
        // Subtle armhole seam shadow
        if (y >= 15 && y <= 40 && Math.abs(Math.abs(dx) - hw) < 1.0) c = 2;
        setPx(x, y, c);
      }
    }

    // 4. Sharp notched navy lapels
    for (const side of [-1, 1]) {
      for (let y = 10; y <= 28; y++) {
        const k = (y - 10) / 18;
        const inner = cx + side * Math.max(0.5, (1 - k) * 5.2);
        const outer = cx + side * (5.8 + (y < 19 ? (y - 10) * 0.38 : (28 - y) * 0.42));
        const x0 = Math.round(Math.min(inner, outer));
        const x1 = Math.round(Math.max(inner, outer));
        for (let x = x0; x <= x1; x++) {
          const isEdge = (x === x0 || x === x1);
          setPx(x, y, isEdge ? 1 : (side === -1 ? 5 : 4));
        }
      }
    }

    // 5. Left chest heraldic shield crest emblem (viewer's right, NO letters!)
    const ex = cx + 6.5, ey = 26;
    for (let dy = -3; dy <= 4; dy++) {
      const sw = dy < 1 ? 3 : 3 - (dy - 1) * 0.75;
      for (let dx = -Math.round(sw); dx <= Math.round(sw); dx++) {
        const isRim = (Math.abs(dx) >= Math.round(sw) || dy === -3 || dy === 4);
        if (isRim) setPx(ex + dx, ey + dy, 8);
        else setPx(ex + dx, ey + dy, ((dx + dy) & 1) === 0 ? 10 : 6);
      }
    }
    setPx(ex, ey, 9);

    // 6. Two gleaming gold front buttons with diagonal white sheen sweep!
    const btns = [30, 38];
    for (let i = 0; i < btns.length; i++) {
      const by = btns[i];
      const bx = cx - 2;
      for (let dy = 0; dy < 4; dy++) {
        for (let dx = 0; dx < 4; dx++) {
          if ((dx === 0 || dx === 3) && (dy === 0 || dy === 3)) continue;
          const bDiag = (i * 0.35 + (dx + dy) * 0.08);
          const bright = Math.abs(sheenPos - (bDiag + 0.12)) < 0.18;
          setPx(bx + dx, by + dy, bright ? 9 : (dy === 3 || dx === 3 ? 6 : (dx <= 1 && dy <= 1 ? 8 : 7)));
        }
      }
      setPx(bx + 1, by + 1, Math.abs(sheenPos - (i * 0.35 + 0.25)) < 0.2 ? 9 : 8);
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
return blazer_16bit;
},
function(){
const sailoruniform_16bit = (() => {
  // セーラー服　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [24, 22, 42],      // 1: dark outline
    [136, 158, 198],   // 2: white shirt cool shadow
    [186, 206, 232],   // 3: white shirt mid-shadow
    [230, 240, 252],   // 4: white shirt lit
    [255, 254, 252],   // 5: pure crisp white highlight
    [22, 34, 72],      // 6: navy collar deep shadow
    [36, 56, 114],     // 7: navy collar mid
    [58, 86, 156],     // 8: navy collar lit
    [146, 22, 42],     // 9: red scarf deep shadow
    [214, 42, 62],     // 10: red scarf vivid
    [252, 98, 108]     // 11: red scarf lit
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
    const sway = Math.sin(ph) * 2.0;
    const cornerFlap = Math.round(Math.sin(ph * 1.0 - 0.3) * 1.1);
    const cx = 34;

    // 1. White sailor sleeves with navy double-striped cuffs
    for (const side of [-1, 1]) {
      for (let y = 14; y <= 47; y++) {
        const u = (y - 14) / 33;
        const sDx = sway * 0.55 * u * u;
        const armCx = cx + side * (13.8 + u * 8.5) + sDx;
        const hw = 5.2 - u * 0.85;
        for (let x = Math.round(armCx - hw); x <= Math.round(armCx + hw); x++) {
          const lx = (x - armCx) / hw;
          let c = 4;
          if (y >= 41) {
            // Navy cuff with crisp double white stripes!
            if (y === 43 || y === 45) c = lx > 0.35 ? 2 : 5;
            else c = lx > 0.4 ? 6 : (lx < -0.3 ? 8 : 7);
          } else {
            if (lx > 0.48 || (side === 1 && lx > 0.15)) c = 2;
            else if (lx > 0.1) c = 3;
            else if (lx < -0.38 && u < 0.72) c = 5;
          }
          setPx(x, y, c);
        }
      }
    }

    // 2. White boxy blouse body (crisp blue-gray shade so it pops on #dee5f0!)
    for (let y = 12; y <= 52; y++) {
      const u = (y - 12) / 40;
      const sh = sway * 0.3 * u * u;
      const hw = 13.5 + u * 1.5;
      for (let x = Math.round(cx - hw + sh); x <= Math.round(cx + hw + sh); x++) {
        const dx = x - (cx + sh);
        const nx = dx / hw;
        let c = 4;
        if (nx > 0.55 || y >= 51) c = 2;
        else if (nx > 0.22 || y >= 49) c = 3;
        else if (nx < -0.35 && y < 44) c = 5;
        // Subtle vertical drape folds
        if ((Math.abs(dx - 8) < 0.7 || Math.abs(dx + 7.5) < 0.7) && y > 30) c = 2;
        // Side breast pocket
        if (y >= 34 && y <= 40 && dx >= 5 && dx <= 10) {
          if (y === 34) c = 2;
          else if (dx === 5 || dx === 10 || y === 40) c = 3;
        }
        setPx(x, y, c);
      }
    }

    // 3. Large iconic navy sailor collar with crisp double white lines!
    for (let y = 10; y <= 31; y++) {
      const u = (y - 10) / 21;
      const outerW = 14.5 + Math.sin(u * Math.PI * 0.7) * 3.6 - (y > 22 ? (y - 22) * 1.15 : 0);
      const lift = (y > 21) ? Math.round(cornerFlap * ((y - 21) / 10)) : 0;
      for (let x = Math.round(cx - outerW); x <= Math.round(cx + outerW); x++) {
        const dx = x - cx;
        const adx = Math.abs(dx);
        // Clean front V neckline opening down to knot
        const vOpen = Math.max(0, (29 - y) * 0.34);
        if (y < 29 && adx < vOpen) {
          // Smooth white inner modesty panel below neck
          setPx(x, y, y < 14 ? 6 : (dx > 1 ? 3 : 5));
          continue;
        }
        const edgeOuter = outerW - adx;
        let c = 7;
        // Double crisp white sailor stripes tracing outer collar perimeter!
        const s1 = (edgeOuter >= 1.2 && edgeOuter <= 2.1) && y >= 15;
        const s2 = (edgeOuter >= 3.2 && edgeOuter <= 4.1) && y >= 16;
        if (s1 || s2) {
          c = dx > 7 ? 3 : 5;
        } else if (dx > 8 || edgeOuter < 1.0) {
          c = 6;
        } else if (dx < -6 && y < 22) {
          c = 8;
        }
        setPx(x, y - lift, c);
      }
    }

    // 4. Crimson-red sailor scarf knot & two swaying pointed tails!
    // Knot ring centered at collar V
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 4) {
          setPx(cx + dx, 29 + dy, dy < 0 ? 11 : (dy > 1 ? 9 : 10));
        }
      }
    }
    // Swaying triangular ribbon tails
    for (let j = 0; j < 16; j++) {
      const u = j / 15;
      const tailDx = sway * Math.pow(u, 1.35) * 1.15;
      const lx = cx - 2.0 - u * 4.2 + tailDx;
      const rx = cx + 2.0 + u * 4.2 + tailDx * 1.15;
      const halfTail = 2.0 + (1 - u) * 0.6;
      for (let w = -Math.round(halfTail); w <= Math.round(halfTail); w++) {
        setPx(lx + w, 31 + j, w < 0 ? 11 : (w > 1 ? 9 : 10));
        setPx(rx + w, 31 + j, w < 0 ? 10 : 9);
      }
      // Subtle crisp dark split line
      setPx(lx + Math.round(halfTail) + 1, 31 + j, 1);
    }

    // Crisp 1px chromatic outer outline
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
return sailoruniform_16bit;
},
function(){
const raincoat_16bit = (() => {
  // レインコート　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [46, 30, 20],      // 1: dark outline
    [156, 102, 18],    // 2: yellow vinyl deep shadow
    [206, 148, 22],    // 3: yellow mid shadow
    [244, 198, 36],    // 4: vivid raincoat yellow
    [255, 228, 92],    // 5: yellow glossy lit
    [255, 250, 206],   // 6: smooth white sheen ribbon
    [194, 206, 228],   // 7: snap button shade
    [255, 254, 250],   // 8: snap button bright
    [118, 76, 16]      // 9: hood interior shadow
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
    const sway = Math.sin(ph) * 2.0;
    const sheenX = 10 + ((t / N) * 58);
    const cx = 36;

    // 1. Plump rounded rain hood crowning top
    for (let y = 7; y <= 21; y++) {
      const u = (y - 7) / 14;
      const hw = 5.5 + Math.sin(u * Math.PI * 0.72) * 8.0;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        // Dark inside hood opening
        if (y >= 11 && y <= 20 && ((dx / 6.8) ** 2 + ((y - 16) / 6.0) ** 2 <= 1.0)) {
          setPx(x, y, y > 17 ? 2 : 9);
          continue;
        }
        let c = 4;
        if (dx > 5 || y > 19) c = 2;
        else if (dx > 2) c = 3;
        else if (dx < -4 && y < 15) c = 5;
        if (Math.abs((x + y * 0.6) - sheenX) < 3.0 && dx < 3) c = 6;
        setPx(x, y, c);
      }
    }

    // 2. Vinyl raincoat sleeves
    for (const side of [-1, 1]) {
      for (let y = 19; y <= 49; y++) {
        const u = (y - 19) / 30;
        const sDx = sway * 0.45 * u * u;
        const armCx = cx + side * (12.8 + u * 8.5) + sDx;
        const hw = 5.0 - u * 0.75;
        for (let x = Math.round(armCx - hw); x <= Math.round(armCx + hw); x++) {
          const lx = (x - armCx) / hw;
          let c = 4;
          if (lx > 0.48) c = 2;
          else if (lx > 0.14) c = 3;
          else if (lx < -0.45) c = 5;
          if (Math.abs((x + y * 0.45) - sheenX) < 2.6 && lx < 0.25) c = 6;
          if (y === 46) c = 2;
          setPx(x, y, c);
        }
      }
    }

    // 3. Flared smooth yellow coat body swaying gently at hem
    for (let y = 18; y <= 63; y++) {
      const u = (y - 18) / 45;
      const hw = 12.2 + Math.pow(u, 1.1) * 7.8;
      const sh = sway * Math.pow(u, 1.5);
      for (let x = Math.round(cx - hw + sh); x <= Math.round(cx + hw + sh); x++) {
        const dx = x - (cx + sh);
        const nx = dx / hw;
        let c = 4;
        if (nx > 0.6) c = 2;
        else if (nx > 0.26) c = 3;
        else if (nx < -0.45 && y < 56) c = 5;
        // Subtle rain slicker fold lines
        if ((Math.abs(nx - 0.35) < 0.05 || Math.abs(nx + 0.38) < 0.05) && y > 35) c = 3;
        // Smooth gliding white vinyl reflection band!
        const diag = x + y * 0.38;
        if (Math.abs(diag - sheenX) < 3.4 && y < 60 && nx < 0.55) {
          c = Math.abs(diag - sheenX) < 1.6 ? 6 : 5;
        }
        // Center front placket seam
        if (Math.abs(dx - 0.8) < 0.7) c = 2;
        else if (dx > -1.2 && dx < 0.2) c = 5;
        // Hem finish line
        if (y === 62) c = 2;
        setPx(x, y, c);
      }
    }

    // 4. Two big flapped front pockets
    for (const side of [-1, 1]) {
      const shift = Math.round(sway * 0.38);
      const px0 = side === -1 ? cx - 12 + shift : cx + 4 + shift;
      for (let y = 41; y <= 51; y++) {
        for (let x = px0; x <= px0 + 8; x++) {
          const isBorder = (x === px0 || x === px0 + 8 || y === 51);
          if (isBorder) setPx(x, y, 2);
          else if (y === 41 || y === 42) setPx(x, y, 5);
          else if (y === 44) setPx(x, y, 2);
          else setPx(x, y, side === -1 ? 4 : 3);
        }
      }
      setPx(px0 + 4, 43, 8);
    }

    // 5. Crisp row of glossy white snap buttons down center placket
    const btns = [23, 31, 39, 47, 55];
    for (const by of btns) {
      const u = (by - 18) / 45;
      const bx = cx + Math.round(sway * Math.pow(u, 1.5)) - 1;
      setPx(bx, by, 8);
      setPx(bx + 1, by, 7);
      setPx(bx, by + 1, 7);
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
return raincoat_16bit;
},
function(){
const polo_16bit = (() => {
  // ポロシャツ　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 28, 26],      // 1: dark outline
    [18, 52, 40],      // 2: pine green deep shadow
    [30, 82, 62],      // 3: deep green mid
    [48, 118, 86],     // 4: deep green base
    [78, 158, 114],    // 5: green lit sheen
    [186, 206, 224],   // 6: white stripe/button shade
    [250, 252, 255]    // 7: crisp white line / button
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
    const collarLift = Math.sin(ph) * 1.1;
    const cx = 34;

    // 1. Inside back neck cavity
    for (let y = 11; y <= 16; y++) {
      for (let x = cx - 7; x <= cx + 7; x++) setPx(x, y, 2);
    }

    // 2. Short sleeves angled outward with thin white cuff stripes!
    for (const side of [-1, 1]) {
      for (let y = 16; y <= 34; y++) {
        const u = (y - 16) / 18;
        const armCx = cx + side * (15 + u * 8.2);
        const hw = 5.4 - u * 0.65;
        for (let x = Math.round(armCx - hw); x <= Math.round(armCx + hw); x++) {
          const lx = (x - armCx) / hw;
          let c = 3;
          if (y === 31 || y === 32) {
            c = lx > 0.38 ? 6 : 7; // crisp white sleeve stripe!
          } else {
            if (lx > 0.45 || (side === 1 && lx > 0.15)) c = 2;
            else if (lx < -0.35 && u < 0.72) c = 5;
            else if (lx < -0.05) c = 4;
          }
          setPx(x, y, c);
        }
      }
    }

    // 3. Polo shirt torso with gentle left-to-right hem wave!
    for (let y = 15; y <= 55; y++) {
      const u = (y - 15) / 40;
      const hw = 14.5 + (y < 22 ? (y - 15) * 0.1 : -Math.sin(u * Math.PI * 0.8) * 0.5);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        const nx = dx / hw;
        const waveCut = y > 48 ? Math.round(Math.sin(ph - nx * 3.8) * 1.3 * Math.pow((y - 48) / 7, 1.3)) : 0;
        const py = y - waveCut;
        if (py > 55) continue;

        let c = 3;
        const piqu = ((x + y) & 1) === 0;
        if (nx > 0.55 || py >= 54) c = 2;
        else if (nx > 0.25) c = piqu ? 2 : 3;
        else if (nx < -0.35 && y < 44) c = piqu ? 5 : 4;
        else c = piqu ? 4 : 3;
        // Side vent slits at hem
        if (y >= 51 && Math.abs(Math.abs(dx) - hw + 0.6) < 0.9) c = 2;
        // Subtle vertical shoulder seam shadow
        if (y >= 17 && y <= 34 && Math.abs(Math.abs(dx) - 14.2) < 0.8) c = 2;
        setPx(x, py, c);
      }
    }

    // 4. Short front chest placket + two small white buttons!
    for (let y = 19; y <= 29; y++) {
      setPx(cx - 2, y, 2);
      setPx(cx + 2, y, 2);
      setPx(cx - 1, y, 4);
      setPx(cx, y, 4);
      setPx(cx + 1, y, 3);
    }
    setPx(cx, 22, 7); setPx(cx, 23, 6);
    setPx(cx, 26, 7); setPx(cx, 27, 6);

    // 5. Ribbed fold-down polo collar (lifts subtly!)
    const lift = Math.round(collarLift);
    for (const side of [-1, 1]) {
      for (let y = 11; y <= 20; y++) {
        const k = (y - 11) / 9;
        const x0 = cx + side * (2 + k * 0.4);
        const x1 = cx + side * (8.5 + k * 2.2);
        const minX = Math.round(Math.min(x0, x1));
        const maxX = Math.round(Math.max(x0, x1));
        for (let x = minX; x <= maxX; x++) {
          const isTip = Math.abs(x - x1) < 2 && y >= 17;
          const py = y - (isTip ? lift : 0);
          setPx(x, py, y === 20 ? 2 : (side === -1 ? 5 : 3));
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
return polo_16bit;
},
function(){
const tanktop_16bit = (() => {
  // タンクトップ　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 34, 56],      // 1: dark outline
    [46, 108, 168],    // 2: sky blue deep rib shadow
    [76, 152, 214],    // 3: sky blue mid
    [116, 192, 240],   // 4: bright sky blue base
    [168, 224, 252],   // 5: sky blue lit rib
    [224, 246, 255],   // 6: soft gliding light sheen
    [34, 82, 134]      // 7: hollow inside back neck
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
    const sway = Math.sin(ph) * 1.8;
    const lightY = 10 + ((t / N) * 52);
    const cx = 34;

    // 1. Subtle back neck inside scoop (no person!)
    for (let y = 10; y <= 18; y++) {
      for (let x = cx - 9; x <= cx + 9; x++) {
        const dx = x - cx;
        if (Math.abs(dx) < 8.5 && y >= 11 && y <= 17) {
          setPx(x, y, 7);
        }
      }
    }

    // 2. Wide shoulder straps & ribbed tank top body!
    for (let y = 9; y <= 58; y++) {
      const u = (y - 9) / 49;
      let hw;
      if (y < 23) {
        // Scooped armholes curving down from wide straps
        const au = (y - 9) / 14;
        hw = 14.5 + Math.pow(au, 2.2) * 3.0;
      } else {
        hw = 17.5 - Math.sin(((y - 23) / 35) * Math.PI * 0.85) * 1.8;
      }
      const sh = sway * Math.pow(Math.max(0, (y - 32) / 26), 1.45);

      for (let x = Math.round(cx - hw + sh); x <= Math.round(cx + hw + sh); x++) {
        const dx = x - (cx + sh);
        const nx = dx / hw;
        // Cut out scooped front neckline between wide straps!
        if (y < 21) {
          const neckHalf = 8.4 - Math.pow((y - 9) / 12, 2.0) * 6.8;
          if (Math.abs(dx) < neckHalf) continue;
        }
        // Soft curved bottom hem
        const hemCut = Math.round(nx * nx * -1.4);
        if (y > 57 + hemCut) continue;

        // Crisp vertical knit ribbing
        const rib = Math.sin(dx * 1.65);
        const isEdgeTrim = (y < 22 && Math.abs(Math.abs(dx) - (8.4 - Math.pow((y - 9) / 12, 2.0) * 6.8)) < 1.2) ||
                           (y < 23 && Math.abs(Math.abs(dx) - hw) < 1.2) ||
                           (y >= 56 + hemCut);

        let c = 4;
        if (isEdgeTrim) {
          c = nx > 0.45 ? 2 : 5;
        } else {
          if (nx > 0.58 || rib < -0.45) c = 2;
          else if (nx > 0.25 || rib < -0.05) c = 3;
          else if (rib > 0.35 && nx < 0.32) c = 5;
          // Soft pale sheen cascading down vertical ribs!
          const distLight = Math.abs((y + dx * 0.2) - lightY);
          if (distLight < 5.5 && rib > 0.2 && nx < 0.45) {
            c = distLight < 2.2 ? 6 : 5;
          }
        }
        setPx(x, y, c);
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
return tanktop_16bit;
}
]);
