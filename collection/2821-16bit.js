window.pixelBatch("2821-16bit",[
function(){
const sweatpants_16bit = (() => {
  // スウェットパンツ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 34, 48],      // 1: dark outline
    [104, 114, 134],   // 2: heather gray deep shadow
    [146, 156, 174],   // 3: gray mid shadow
    [186, 196, 210],   // 4: light heather gray base
    [216, 224, 234],   // 5: gray lit highlight
    [180, 194, 218],   // 6: white cord shade
    [252, 253, 255]    // 7: crisp white drawstring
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
    const cordSway = Math.sin(ph) * 2.6;
    const kneeShift = Math.sin(ph - 0.9) * 1.1;
    const cx = 36;

    // 1. Gathered elastic waistband
    for (let y = 9; y <= 16; y++) {
      const hw = 14.5 + (y - 9) * 0.25;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        const gath = Math.sin(dx * 1.9);
        let c = 4;
        if (dx > 7 || y === 16 || gath < -0.5) c = 2;
        else if (dx > 3 || gath < 0) c = 3;
        else if (dx < -4 && y < 13 && gath > 0.3) c = 5;
        setPx(x, y, c);
      }
    }

    // 2. Hip block & two relaxed tapered jogger legs
    for (let y = 16; y <= 62; y++) {
      if (y <= 27) {
        const hw = 16.2 + (y - 16) * 0.14;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const dx = x - cx;
          const heth = ((x * 3 + y * 5) & 7) === 0;
          let c = heth ? 3 : 4;
          if (dx > 8 || (y > 24 && Math.abs(dx) < 1.2)) c = 2;
          else if (dx > 3) c = 3;
          else if (dx < -5) c = 5;
          // Angled side slash pockets
          if (y >= 17 && y <= 24 && Math.abs(Math.abs(dx) - (15.5 - (y - 17) * 0.75)) < 0.85) c = 2;
          setPx(x, y, c);
        }
      } else {
        const u = (y - 27) / 35;
        for (const side of [-1, 1]) {
          const legCx = cx + side * (8.6 - u * 0.9) + (u > 0.25 && u < 0.65 ? kneeShift * 0.4 : 0);
          const puff = u > 0.78 && u < 0.9 ? Math.sin(((u - 0.78) / 0.12) * Math.PI) * 1.4 : 0;
          const hw = 7.4 - u * 2.2 + puff;
          for (let x = Math.round(legCx - hw); x <= Math.round(legCx + hw); x++) {
            const lx = (x - legCx) / hw;
            const heth = ((x * 3 + y * 7) & 7) === 0;
            let c = heth ? 3 : 4;
            if (y >= 57) {
              // Gathered elastic ribbed ankle cuff
              const rib = Math.sin((x - legCx) * 1.8);
              if (y === 57) c = 2;
              else if (rib < -0.25 || lx > 0.45) c = 2;
              else if (rib > 0.3 && lx < 0.2) c = 5;
              else c = 3;
            } else {
              if (lx > 0.48 || (side === 1 && lx > 0.18)) c = 2;
              else if (lx > 0.08) c = 3;
              else if (lx < -0.35) c = 5;
              // Soft moving knee crease shadows!
              const ky = 41 + kneeShift;
              if (Math.abs(y - ky) < 1.1 && Math.abs(lx - side * 0.1) < 0.5) c = 2;
              if (Math.abs(y - (ky - 2.2)) < 0.8 && Math.abs(lx) < 0.42) c = 5;
              if (Math.abs(y - (ky + 3.0)) < 0.9 && Math.abs(lx + side * 0.15) < 0.38) c = 3;
            }
            setPx(x, y, c);
          }
        }
      }
    }

    // 3. White waist drawstring knot & swaying dangling ends!
    setPx(cx - 2, 13, 2); setPx(cx + 2, 13, 2); // eyelets
    setPx(cx - 1, 13, 7); setPx(cx, 13, 7); setPx(cx + 1, 13, 6);
    setPx(cx, 14, 7);
    for (let j = 0; j < 13; j++) {
      const u = j / 12;
      const lx = cx - 1.5 - u * 2.5 + cordSway * Math.pow(u, 1.3);
      const rx = cx + 1.5 + u * 2.4 + cordSway * Math.pow(u, 1.3) * 1.1;
      setPx(lx, 14 + j, 7);
      setPx(lx + 1, 14 + j, 6);
      if (j < 11) {
        setPx(rx, 14 + j, 7);
        setPx(rx + 1, 14 + j, 6);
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
return sweatpants_16bit;
},
function(){
const chino_16bit = (() => {
  // チノパン　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [44, 30, 22],      // 1: dark outline
    [134, 102, 68],    // 2: beige deep shadow
    [176, 140, 98],    // 3: chino mid shadow
    [214, 178, 128],   // 4: classic chino beige
    [238, 210, 164],   // 5: crease lit highlight
    [252, 236, 200],   // 6: sharp pressed crease sheen
    [94, 64, 42]       // 7: waist button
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
    const swayR = Math.sin(ph) * 2.2;
    const lightShift = Math.sin(ph) * 1.4;
    const cx = 36;

    // 1. Clean waistband with belt loops (NO belt!)
    for (let y = 9; y <= 15; y++) {
      const hw = 14.5 + (y - 9) * 0.15;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        let c = 4;
        if (dx > 7 || y === 15) c = 2;
        else if (dx > 3) c = 3;
        else if (dx < -4 && y < 13) c = 5;
        // Raised empty belt loops
        const isLoop = Math.abs(dx - 0) < 0.8 || Math.abs(Math.abs(dx) - 7.5) < 0.9 || Math.abs(Math.abs(dx) - 13) < 0.8;
        if (isLoop && y >= 10 && y <= 14) c = dx > 5 ? 3 : 5;
        setPx(x, y, c);
      }
    }
    // Single small waist button & fly stitch
    setPx(cx, 12, 7);
    setPx(cx, 13, 7);

    // 2. Hip section with angled side pockets & crisp front fly
    for (let y = 16; y <= 27; y++) {
      const hw = 15.6 + (y - 16) * 0.08;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        let c = 4;
        if (dx > 8) c = 2;
        else if (dx > 3.5) c = 3;
        else if (dx < -5) c = 5;
        // Center J-stitch fly
        if (Math.abs(dx) < 0.7 && y <= 24) c = 2;
        else if (dx > 0.7 && dx < 2.2 && y <= 23 && Math.abs(y - 23) < 1.2) c = 2;
        // Slanted pocket lines
        if (y <= 24 && Math.abs(Math.abs(dx) - (15 - (y - 16) * 0.65)) < 0.8) c = 2;
        setPx(x, y, c);
      }
    }

    // 3. Straight tailored chino legs with crisp pressed center creases!
    for (let y = 27; y <= 63; y++) {
      const u = (y - 27) / 36;
      for (const side of [-1, 1]) {
        // Right leg sways gently forward/out and settles back
        const sh = side === 1 ? swayR * Math.pow(u, 1.45) : 0;
        const legCx = cx + side * 8.2 + sh;
        const hw = 6.8 - u * 0.9;
        for (let x = Math.round(legCx - hw); x <= Math.round(legCx + hw); x++) {
          const lx = (x - legCx) / hw;
          let c = 4;
          const creasePos = side === 1 ? lightShift * 0.06 : 0;
          if (Math.abs(lx - creasePos) < 0.14) {
            c = side === -1 ? 6 : 5; // sharp pressed center crease!
          } else if (lx > 0.46 || (side === 1 && lx > 0.14)) {
            c = 2;
          } else if (lx > 0.12) {
            c = 3;
          } else if (lx < -0.35 && side === -1) {
            c = 5;
          }
          if (y === 61 || y === 62) c = lx > 0.35 ? 2 : 3;
          setPx(x, y, c);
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
return chino_16bit;
},
function(){
const kneesocks_16bit = (() => {
  // ハイソックス　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 24, 44],      // 1: dark outline
    [126, 148, 190],   // 2: white knit deep blue-gray shadow
    [176, 196, 226],   // 3: white knit mid shadow
    [228, 238, 250],   // 4: white sock lit
    [255, 254, 252],   // 5: pure crisp white highlight
    [146, 24, 46],     // 6: red line deep shadow
    [216, 42, 62],     // 7: red line vivid
    [252, 104, 114],   // 8: red line lit
    [98, 116, 154]     // 9: inner cuff cavity dark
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
    const cuffStretch = Math.sin(ph * 2) * 1.1; // top ribbed cuff gently stretches/contracts
    const footSwing = Math.sin(ph) * 2.2;

    // 1. Inside top opening ellipse (hollow sock, no leg!)
    const cuffW = 9.5 + cuffStretch;
    for (let x = Math.round(25 - cuffW); x <= Math.round(25 + cuffW); x++) {
      const dx = x - 25;
      if (Math.abs(dx) < cuffW - 1) {
        setPx(x, 10, 9);
        setPx(x, 11, 2);
      }
    }

    // 2. Long vertical sock leg with ribbed cuff & TWO crisp crimson lines!
    for (let y = 10; y <= 49; y++) {
      const u = (y - 10) / 39;
      const legCx = 25 + (u > 0.6 ? footSwing * Math.pow((u - 0.6) / 0.4, 1.5) * 0.55 : 0);
      const hw = y < 22 ? 9.5 + cuffStretch * Math.max(0, 1 - (y - 10) / 12) : 8.8 - (u - 0.3) * 1.3;
      const x0 = Math.round(legCx - hw);
      const x1 = Math.round(legCx + hw);
      for (let x = x0; x <= x1; x++) {
        const lx = (x - legCx) / hw;
        const rib = Math.sin((x - legCx) * 1.75);
        // Double red collegiate stripes near top cuff!
        const isStripe1 = (y >= 15 && y <= 17);
        const isStripe2 = (y >= 20 && y <= 22);
        let c = 4;
        if (isStripe1 || isStripe2) {
          c = lx > 0.48 ? 6 : (lx < -0.35 ? 8 : 7);
        } else if (y < 24) {
          // Ribbed cuff texture
          if (rib < -0.35 || lx > 0.55) c = 2;
          else if (rib > 0.35 && lx < 0.25) c = 5;
          else c = 3;
        } else {
          // Smooth knit leg with subtle ribbing shadow
          if (lx > 0.52) c = 2;
          else if (lx > 0.2 || rib < -0.55) c = 3;
          else if (lx < -0.35) c = 5;
        }
        setPx(x, y, c);
      }
    }

    // 3. Sculpted heel pocket curving on left + foot pointing RIGHT!
    for (let y = 42; y <= 57; y++) {
      const fy = y - 42; // 0..15
      const u = fy / 15;
      const sw = footSwing * 0.85;
      const xL = 17 + (y < 48 ? 1 : (y > 53 ? (y - 53) * 1.5 : 0)) + sw * 0.45;
      const xR = 32 + Math.pow(u, 0.45) * 20.5 + sw;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        const rx = x - (17 + sw * 0.45);
        const heelArc = (y >= 46 && x < 24 + sw * 0.45 && Math.hypot(x - (18 + sw * 0.45), y - 55) < 7.2);
        // Sculpted bottom foot arch & rounded toe facing right
        const toeEnd = xR;
        if (y === 57 && (x < 22 + sw * 0.45 || x > toeEnd - 4)) continue;
        if (y === 42 && x > 32 + sw) continue;
        if (y === 43 && x > 38 + sw) continue;
        if (y === 44 && x > 44 + sw) continue;
        if (y === 45 && x > 48 + sw) continue;

        let c = 4;
        if (y >= 54) c = 2;
        else if (y >= 51 || rx > 28) c = 3;
        else if (y < 47 && x > 26 && x < 44) c = 5;
        if (heelArc) c = y > 54 ? 2 : 3;
        // Subtle knit heel seam & toe cap shading
        if (x > xR - 6 && y > 47) c = (y > 52 ? 2 : 3);
        setPx(x, y, c);
      }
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
return kneesocks_16bit;
},
function(){
const loafers_16bit = (() => {
  // ローファー　12fps・48コマ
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
    [52, 26, 18],      // 2: deep brown shadow
    [88, 46, 28],      // 3: rich espresso mid
    [130, 72, 42],     // 4: glossy brown lit
    [176, 108, 66],    // 5: warm sheen
    [234, 198, 158],   // 6: gloss streak mid
    [255, 250, 240],   // 7: crisp white gloss band
    [36, 20, 16],      // 8: sole / heel dark
    [68, 40, 28],      // 9: welt stitch edge
    [40, 20, 18]       // 10: dark collar cavity
  ];

  const grid = new Uint8Array(S * S);
  const temp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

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
    const toeLift = Math.max(0, Math.sin(ph)) * 0.085; // toe lifts slightly & rests down!
    const shineX = 14 + ((t / N) * 60);

    // 1. Right-facing glossy brown penny loafer silhouette
    for (let y = 23; y <= 46; y++) {
      let xL = 9, xR = 57;
      if (y < 30) {
        const u = (y - 23) / 7;
        xL = 10 + (1 - u) * 1.0;
        xR = 30 + u * 8.0;
      } else if (y < 36) {
        const u = (y - 30) / 6;
        xL = 9;
        xR = 38 + u * 12.0;
      } else {
        const u = (y - 36) / 10;
        xL = 9 + (u > 0.7 ? (u - 0.7) * 4 : 0);
        xR = 50 + Math.sin(u * Math.PI * 0.65) * 9.0;
      }

      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        // Low sleek curved loafer opening dip!
        if (y < 29 && x > 14 && x < 31 && y < 23 + Math.sin(((x - 14) / 17) * Math.PI) * 6.0) {
          continue;
        }
        if (y < 31 && x > 13 && x < 30 && y < 25 + Math.sin(((x - 13) / 17) * Math.PI) * 5.8) {
          setPx(x, y, 10);
          continue;
        }
        let c = 3;
        if (y > 41 || x < 14 || x > 56) c = 2;
        else if (y < 35 && x > 28) c = 4;
        else if (y < 33 && x > 26 && x < 42) c = 4;
        // Rounded raised moccasin apron seam on toe!
        if (x >= 38 && x <= 53 && y >= 33 && y <= 38) {
          if (Math.abs((y - 36) - (x - 40) * 0.14) < 0.75) c = 2;
          else if (y < 36) c = 5;
        }
        // Gliding white glossy highlight across instep & vamp!
        const diag = x + (y - 33) * 0.9;
        const dist = Math.abs(diag - shineX);
        if (shineX < 62 && dist < 3.5 && x > 24 && y < 44 && c !== 10) {
          c = dist < 1.6 ? 7 : 6;
        }
        setPx(x, y, c);
      }
    }

    // 2. Iconic penny-loafer saddle strap across instep!
    for (let y = 29; y <= 41; y++) {
      const k = (y - 29) / 12;
      const sx = 31 + k * 2.5;
      for (let w = -2; w <= 2; w++) {
        let c = 4;
        if (w === -2 || w === 2) c = 2;
        else if (w === -1) c = 5;
        // Classic penny slot diamond cutout in center
        if (y >= 32 && y <= 35 && w === 0) c = 1;
        setPx(sx + w, y, c);
      }
    }

    // 3. Low dark welt sole & compact heel block
    for (let y = 45; y <= 50; y++) {
      if (y <= 50) {
        for (let x = 9; x <= 23; x++) setPx(x, y, y === 45 ? 9 : (y === 46 ? 3 : 8));
      }
      if (y <= 48) {
        for (let x = 23; x <= 57; x++) setPx(x, y, y === 45 ? 9 : (y === 46 ? 3 : 8));
      }
    }

    // Subtle pivot on heel raising toe slightly!
    const px0 = 16, py0 = 49;
    const cos = Math.cos(-toeLift), sin = Math.sin(-toeLift);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const rx = x - px0, ry = y - py0;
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
return loafers_16bit;
},
function(){
const heelshoe_16bit = (() => {
  // ハイヒール　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [36, 12, 22],      // 1: dark outline
    [106, 14, 34],     // 2: crimson deep shadow
    [168, 22, 48],     // 3: crimson mid
    [224, 44, 68],     // 4: vivid patent red
    [255, 112, 128],   // 5: patent red lit
    [255, 232, 238],   // 6: white patent gloss edge
    [255, 254, 252],   // 7: crisp white specular
    [176, 140, 108],   // 8: beige inner insole shade
    [228, 202, 170],   // 9: beige inner insole
    [38, 22, 26]       // 10: thin dark sole/tip
  ];

  const grid = new Uint8Array(S * S);
  const temp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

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
    const tilt = Math.sin(ph) * 0.085; // subtly tilts pivoting on heel tip!
    const shineX = 12 + ((t / N) * 58);

    // 1. Tall slender stiletto heel on the left
    for (let y = 30; y <= 55; y++) {
      const u = (y - 30) / 25;
      const hw = 2.6 - u * 1.4;
      const hx = 16.5 - u * 0.9;
      for (let x = Math.round(hx - hw); x <= Math.round(hx + hw); x++) {
        let c = y >= 53 ? 10 : (x > hx ? 2 : (x < hx - 0.8 ? 5 : 4));
        setPx(x, y, c);
      }
    }

    // 2. Arched high-heel upper & sharp pointed right-facing toe!
    for (let x = 10; x <= 57; x++) {
      const u = (x - 10) / 47;
      // Top silhouette curve: high back heel cup -> sweeping open arch -> low pointed vamp
      let topY, botY;
      if (u < 0.25) {
        topY = 16 + Math.pow(u / 0.25, 1.4) * 14;
      } else if (u < 0.65) {
        // Low scooped vamp revealing curved beige insole!
        topY = 30 + Math.sin(((u - 0.25) / 0.4) * Math.PI * 0.72) * 15.5;
      } else {
        // Pointed right-facing toe
        topY = 44 + Math.pow((u - 0.65) / 0.35, 1.3) * 8.5;
      }
      // Bottom sole arch curve
      if (u < 0.18) {
        botY = 30 + (u / 0.18) * 1.5;
      } else if (u < 0.62) {
        botY = 31.5 + Math.sin(((u - 0.18) / 0.44) * Math.PI * 0.5) * 23.0;
      } else {
        botY = 54.5 - (u - 0.62) * 3.0;
      }

      // Draw beige curved insole rim behind low side cut
      if (u >= 0.08 && u <= 0.66) {
        const innerTop = 18 + Math.pow(u / 0.66, 0.9) * 24.5;
        for (let y = Math.round(innerTop); y <= Math.round(topY + 1); y++) {
          if (y >= 16 && y < botY) {
            setPx(x, y, y > innerTop + 3 ? 8 : 9);
          }
        }
      }

      for (let y = Math.round(topY); y <= Math.round(botY); y++) {
        const ny = (y - topY) / Math.max(1, botY - topY);
        let c = 4;
        if (y >= botY - 1.2 && u > 0.2) c = 10; // thin dark sole
        else if (ny > 0.72 || x < 14) c = 2;
        else if (ny > 0.48) c = 3;
        else if (ny < 0.28) c = 5;

        // Gliding glossy white patent highlight ribbon!
        const diag = x + y * 0.65;
        if (Math.abs(diag - shineX) < 3.6 && ny < 0.65 && shineX < 70) {
          c = Math.abs(diag - shineX) < 1.5 ? 7 : 6;
        }
        setPx(x, y, c);
      }
    }

    // Pivot softly around stiletto heel base (16, 54)
    const px0 = 16, py0 = 54;
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const rx = x - px0, ry = y - py0;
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
return heelshoe_16bit;
},
function(){
const geta_16bit = (() => {
  // 下駄　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 24, 20],      // 1: dark outline
    [118, 78, 46],     // 2: paulownia wood deep shadow
    [164, 118, 72],    // 3: wood mid shadow
    [206, 162, 108],   // 4: warm wood base
    [234, 198, 148],   // 5: pale kiri wood top
    [250, 228, 186],   // 6: wood top edge sheen
    [138, 22, 42],     // 7: red hanao deep shadow
    [212, 42, 62],     // 8: red hanao vivid
    [252, 108, 118]    // 9: red hanao highlight
  ];

  const grid = new Uint8Array(S * S);
  const temp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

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
    const tilt = -(Math.sin(ph) * 0.5 + 0.5) * 0.085; // lifts front toe pivoting on back tooth!
    const strapBounce = Math.sin(ph) * 1.4;

    // 1. Two low wooden teeth (ha) under the platform
    for (const tx of [20, 41]) {
      for (let y = 39; y <= 52; y++) {
        for (let x = tx; x <= tx + 6; x++) {
          const grain = (y % 4 === 0);
          let c = 3;
          if (x >= tx + 4 || y >= 50) c = 2;
          else if (x === tx) c = 4;
          else if (grain) c = 2;
          if (y === 39 || y === 40) c = 2; // cast shadow under platform
          setPx(x, y, c);
        }
      }
    }

    // 2. Thick rectangular paulownia wood deck (slightly angled perspective)
    // Back upper top surface (perspective slight tilt)
    for (let y = 27; y <= 33; y++) {
      const k = (y - 27) / 6;
      const xL = 11 - k * 2.0;
      const xR = 54 + k * 2.5;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        const grain = ((x + Math.round(Math.sin(x * 0.25) * 2)) % 6 === 0);
        setPx(x, y, y === 27 ? 6 : (grain ? 4 : 5));
      }
    }
    // Front thick side edge
    for (let y = 33; y <= 40; y++) {
      for (let x = 9; x <= 57; x++) {
        const grain = (y === 36 || y === 38);
        let c = 4;
        if (x > 46 || y >= 39) c = 2;
        else if (x > 30 || grain) c = 3;
        else if (y === 33) c = 6;
        setPx(x, y, c);
      }
    }

    // 3. Vibrant crimson fabric thong strap (hanao) arching from front toe to middle!
    // Rear strap peeking slightly behind
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      const sx = 24 + u * 23;
      const sy = 29 - Math.sin(u * Math.PI) * (9.5 + strapBounce * 0.6);
      for (let w = -1.8; w <= 1.8; w++) {
        setPx(sx, sy + w, w > 0.6 ? 7 : 8);
      }
    }
    // Foreground bold arched strap!
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const sx = 21 + u * 27;
      const sy = 31 - Math.sin(u * Math.PI) * (10.5 + strapBounce);
      for (let w = -2.2; w <= 2.2; w++) {
        const c = w < -0.9 ? 9 : (w > 0.9 ? 7 : 8);
        setPx(sx, sy + w, c);
      }
    }
    // Front toe knot post (maetsubo)
    for (let dy = -2; dy <= 4; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 4) {
          setPx(48 + dx, 29 + dy - strapBounce * 0.4, dx < 0 && dy < 0 ? 9 : (dy > 1 ? 7 : 8));
        }
      }
    }

    // Subtle pivot on back wooden tooth (23, 52)
    const px0 = 23, py0 = 52;
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const rx = x - px0, ry = y - py0;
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
return geta_16bit;
},
function(){
const buckethat_16bit = (() => {
  // バケットハット　12fps・48コマ
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 32, 22],      // 1: dark outline
    [76, 72, 46],      // 2: khaki deep shadow / underside
    [118, 112, 74],    // 3: khaki mid shadow
    [164, 156, 108],   // 4: khaki base
    [200, 192, 140],   // 5: khaki lit top
    [226, 220, 174],   // 6: sunlit rim highlight
    [54, 52, 34]       // 7: deep inner opening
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
    const cx = 32;

    // 1. Flat-topped tapered bucket crown
    for (let y = 14; y <= 34; y++) {
      const u = (y - 14) / 20;
      const hw = 14.5 + u * 2.5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        const nx = dx / hw;
        const curve = Math.round(nx * nx * 2.5);
        const py = y + curve;
        if (y === 14) {
          setPx(x, py, nx < 0.25 ? 6 : 5);
        } else {
          let c = 4;
          if (nx > 0.55) c = 2;
          else if (nx > 0.22) c = 3;
          else if (nx < -0.35 && y < 28) c = 5;
          if (y === 18) c = nx > 0.35 ? 3 : 5; // top crown seam ring
          if (y === 31 || y === 32) c = 2; // hatband base seam
          setPx(x, py, c);
        }
      }
    }

    // 2. Dark underside curve glimpsed beneath front drooping brim
    for (let x = cx - 22; x <= cx + 22; x++) {
      const nx = (x - cx) / 22;
      const wave = Math.sin(ph - nx * 4.2) * 1.4;
      const wy = Math.round(44 + (1 - nx * nx) * 4.0 + wave);
      for (let y = 39; y <= wy; y++) {
        setPx(x, y, Math.abs(nx) < 0.55 && y > 42 ? 7 : 2);
      }
    }

    // 3. Downward-angled wide circular brim with fine concentric stitch rings rippling left->right!
    for (let y = 31; y <= 48; y++) {
      const u = (y - 31) / 17;
      const hw = 17.0 + Math.pow(u, 0.85) * 9.5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        const nx = dx / hw;
        const wave = Math.sin(ph - nx * 4.0) * 1.5 * Math.pow(u, 1.3);
        const drop = Math.round((1 - nx * nx) * (4.0 * u) + wave);
        const py = y + drop;
        if (py > 50 || py < 30) continue;

        // Concentric fine stitched brim circles!
        const stitchRing = (y === 35 || y === 38 || y === 41 || y === 44);
        const dash = ((x & 1) === 0);
        let c = 4;
        if (nx > 0.58) c = 2;
        else if (nx > 0.25) c = 3;
        else if (nx < -0.3) c = 5;
        if (stitchRing && dash) c = nx > 0.35 ? 2 : 3;
        if (y === 47) c = nx > 0.3 ? 2 : 6;
        // Skip extreme outer underside gap
        if (Math.abs(nx) < 0.99) setPx(x, py, c);
      }
    }

    // Tiny metal ventilation eyelets on crown sides
    setPx(cx - 10, 24, 2); setPx(cx + 10, 24, 2);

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
return buckethat_16bit;
},
function(){
const sunvisor_16bit = (() => {
  // サンバイザー　12fps・48コマ
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 24, 44],      // 1: dark outline
    [136, 158, 198],   // 2: white band cool blue-gray shadow
    [186, 206, 234],   // 3: white band mid shadow
    [232, 240, 252],   // 4: white band lit
    [255, 254, 252],   // 5: pure crisp white highlight
    [22, 58, 128],     // 6: cobalt blue deep shadow
    [40, 102, 196],    // 7: cobalt blue mid
    [76, 152, 238],    // 8: bright visor blue trim
    [176, 222, 255]    // 9: glossy blue trim glint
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
    const bob = Math.round(Math.sin(ph) * 1.7);
    const shineX = 16 + ((t / N) * 46);

    // 1. Back rim of open-top white headband (curves behind hollow head opening!)
    for (let x = 11; x <= 41; x++) {
      const nx = (x - 26) / 15;
      const yTop = 18 + Math.round(nx * nx * 4.5) + bob;
      for (let y = yTop; y <= yTop + 6; y++) {
        setPx(x, y, (y === yTop || x < 20) ? 3 : 2);
      }
    }

    // 2. Smooth 3/4 right-facing white headband body wrapping front & left side
    for (let a = 15; a <= 185; a += 1.0) {
      const rad = (a * Math.PI) / 180;
      const bx = 26 + Math.cos(rad) * 16.5;
      const by = 26 + Math.sin(rad) * 7.8 + bob;
      for (let h = -3; h <= 5; h++) {
        let c = 4;
        if (h === -3) c = 5;
        else if (h === 5 || a < 50) c = 2;
        else if (h >= 3 || a < 85) c = 3;
        else if (a > 125 && h < 1) c = 5;
        // Crisp cobalt-blue accent band along bottom-middle of headband!
        if (h === 2) c = a < 65 ? 6 : (Math.abs(bx - shineX) < 4.5 ? 9 : 8);
        setPx(bx, by + h, c);
      }
    }

    // 3. Long curved visor bill projecting cleanly RIGHT-FORWARD with bold blue trim!
    for (let dy = -1; dy <= 16; dy++) {
      const u = dy / 16; // 0 headband join -> 1 leading tip
      // Sweeps gracefully right-downward into a classic visor bill!
      const xL = 17 + Math.pow(u, 0.85) * 14.0;
      const xR = 40 + Math.sin(u * Math.PI * 0.78) * 15.5;
      const yRow = 29 + dy + bob;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        const nx = (x - xL) / Math.max(1, xR - xL);
        const nearRightEdge = (xR - x) < 2.2;
        const nearLeadEdge = dy >= 13;
        const isBlueTrim = nearRightEdge || nearLeadEdge;
        // Subtle blue underside lip peeking at bottom right
        const isUnderLip = (dy >= 15);
        let c;
        if (isBlueTrim) {
          if (isUnderLip) c = 6;
          else if (Math.abs(x - shineX) < 4.8) c = 9;
          else c = nx > 0.7 ? 7 : 8;
        } else {
          // Pure crisp white curved visor top with cool blue-gray shade
          if (nx > 0.72 || dy <= 0) c = 3;
          else if (nx < 0.35 && dy < 10) c = 5;
          else c = 4;
          if (Math.abs(x - shineX) < 3.2) c = 5;
        }
        setPx(x, yRow, c);
      }
    }

    // Extra curved blue edge binding connecting front-left seamlessly
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const bx = 17 + Math.pow(u, 0.85) * 14;
      const by = 29 + u * 16 + bob;
      setPx(bx, by, 7);
      setPx(bx + 1, by, Math.abs(bx - shineX) < 5 ? 9 : 8);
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
return sunvisor_16bit;
},
function(){
const earmuffs_16bit = (() => {
  // イヤーマフ　12fps・48コマ
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 22, 38],      // 1: dark outline
    [164, 72, 108],    // 2: pink arch deep shadow
    [224, 118, 156],   // 3: pastel pink mid
    [252, 176, 202],   // 4: soft pink lit
    [255, 228, 238],   // 5: pink glossy highlight
    [138, 158, 198],   // 6: white boa cool blue-gray shade
    [192, 208, 232],   // 7: white boa mid shadow
    [234, 242, 252],   // 8: white boa soft lit
    [255, 254, 252]    // 9: pure fluffy white tip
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
    const squeeze = (Math.sin(ph) * 0.5 + 0.5) * 2.2; // gently squeezes inward & opens!
    const bounce = Math.sin(ph) * 0.8;
    const cx = 32;

    // 1. Slender pastel-pink arched headband curving cleanly over top
    const archRx = 19.5 - squeeze * 0.7;
    const archRy = 20.5 + squeeze * 0.35;
    for (let a = 180; a <= 360; a += 1.2) {
      const rad = (a * Math.PI) / 180;
      const bx = cx + Math.cos(rad) * archRx;
      const by = 33 + Math.sin(rad) * archRy;
      for (let th = -2.2; th <= 2.2; th += 0.6) {
        const px = bx + Math.cos(rad) * th;
        const py = by + Math.sin(rad) * th;
        let c = 3;
        if (th > 0.7 || a > 325) c = 2;
        else if (th < -0.9 && a < 280) c = 5;
        else if (th < -0.2) c = 4;
        setPx(px, py, c);
      }
    }

    // 2. Plump fluffy scalloped white faux-fur boa ear pads!
    for (const side of [-1, 1]) {
      const pcx = cx + side * (17.2 - squeeze);
      const pcy = 39;
      const rx = 10.2 + bounce * 0.55;
      const ry = 12.2 - bounce * 0.45;
      // Small pink swivel bracket holding each boa pad
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          setPx(pcx + side * 6 + dx, pcy - 10 + dy, dx > 0 ? 2 : 4);
        }
      }

      for (let dy = -15; dy <= 15; dy++) {
        for (let dx = -13; dx <= 13; dx++) {
          const ang = Math.atan2(dy, dx);
          // Soft scalloped fluffy fur silhouette!
          const fluff = 1.0 + 0.085 * Math.sin(ang * 9 + side * ph);
          const d = Math.hypot(dx / (rx * fluff), dy / (ry * fluff));
          if (d > 1.0) continue;
          const tuft = ((dx * 3 + dy * 5) & 7);
          let c = 8;
          if (dy > 6.5 || (side === -1 && dx > 4.5) || (side === 1 && dx > 5.0)) c = 6;
          else if (dy > 2.5 || d > 0.84) c = tuft === 0 ? 6 : 7;
          else if (dx < -1 && dy < -2 && d < 0.75) c = 9;
          else if (tuft === 1 && dy < 0) c = 9;
          // Subtle inner ear pad shadow crease facing center
          if (side * dx < -7.0 && d > 0.7) c = 6;
          setPx(pcx + dx, pcy + dy, c);
        }
      }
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
return earmuffs_16bit;
},
function(){
const bowtie_16bit = (() => {
  // 蝶ネクタイ　12fps・48コマ
  const S = 64;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 12, 24],      // 1: dark outline
    [106, 14, 34],     // 2: satin deep fold shadow
    [164, 24, 48],     // 3: satin crimson mid
    [222, 42, 66],     // 4: vivid red satin base
    [255, 114, 128],   // 5: bright satin sheen
    [255, 224, 232],   // 6: soft white silk highlight
    [255, 254, 252]    // 7: crisp sparkle glint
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
    const flap = Math.sin(ph) * 2.2; // wings gently flare open & relax!
    const cx = 32, cy = 32;

    // 1. Symmetrical left & right flared satin bow wings
    for (const side of [-1, 1]) {
      const span = 21.5 + flap;
      for (let adx = 4; adx <= Math.round(span); adx++) {
        const u = (adx - 4) / Math.max(1, span - 4); // 0 knot -> 1 wing tip
        // Classic flared butterfly wing curve
        const halfH = 4.2 + Math.pow(u, 0.72) * (10.5 + flap * 0.45);
        // Rounded wing corners at tip
        const cornerRound = u > 0.78 ? Math.pow((u - 0.78) / 0.22, 2.0) * 5.2 : 0;
        const maxH = halfH - cornerRound;
        for (let dy = -Math.round(maxH); dy <= Math.round(maxH); dy++) {
          const ny = dy / Math.max(1, maxH);
          // Pleated satin valleys pinching inward toward center knot!
          const pleat1 = Math.abs(ny - 0.28) < 0.14 && u < 0.65;
          const pleat2 = Math.abs(ny + 0.34) < 0.12 && u < 0.65;
          let c = 4;
          if (ny > 0.62 || (side === 1 && u > 0.75 && ny > 0.15) || pleat1) c = 2;
          else if (ny > 0.28 || pleat2) c = 3;
          else if (ny < -0.32 && u > 0.15 && u < 0.85) c = (ny < -0.58 && u < 0.7 ? 6 : 5);
          else if (ny < -0.05) c = 5;
          // Deep shadow crease next to center knot
          if (u < 0.15) c = ny < -0.2 ? 3 : 2;
          setPx(cx + side * adx, cy + dy, c);
        }
      }
    }

    // 2. Pinched central satin knot band wrapping tightly
    for (let dy = -6; dy <= 6; dy++) {
      const ny = dy / 6;
      const hw = 4.6 - ny * ny * 0.8;
      for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
        let c = 4;
        if (Math.abs(dx) >= hw - 0.8 || dy >= 5) c = 2;
        else if (dx > 1.5 || dy > 2.5) c = 3;
        else if (dy < -2 && dx < 1) c = 6;
        else if (dy < 0 && dx < 1) c = 5;
        setPx(cx + dx, cy + dy, c);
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

    // Sparkling white satin glint on center knot!
    const sp = t % 24;
    if (sp >= 5 && sp <= 13) {
      const gx = cx - 1, gy = cy - 2;
      out[gy * S + gx] = 7;
      if (sp >= 7 && sp <= 11) {
        out[(gy - 1) * S + gx] = 7;
        out[(gy + 1) * S + gx] = 7;
        out[gy * S + gx - 1] = 7;
        out[gy * S + gx + 1] = 7;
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
return bowtie_16bit;
}
]);
