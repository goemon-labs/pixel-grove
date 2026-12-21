window.pixelBatch("2191-16bit",[
function(){
const frameskip_16bit = (() => {
  // コマ送り　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 18, 34],      // 1: K crisp dark navy outline
    // Thin metallic slate-navy film frame rails
    [28, 34, 58],      // 2: rail 3D lower shadow lip
    [48, 58, 92],      // 3: rail mid slate-navy
    [84, 98, 142],     // 4: rail upper bevel highlight
    [136, 152, 198],   // 5: rail crisp top sheen glint
    // Blank inner strip (NO video image, just subtle cool frame backing)
    [194, 210, 232],   // 6: inner strip shadow recess
    [222, 234, 248],   // 7: inner strip cool pale slate
    // Bold right-pointing blue play triangle
    [18, 48, 128],     // 8: play 3D deep cobalt underside
    [26, 86, 198],     // 9: play lower bevel shadow
    [42, 142, 244],    // 10: play vivid electric blue face
    [116, 206, 255],   // 11: play sky-blue top bevel
    [216, 246, 255],   // 12: play crisp specular glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const neg = d1 < 0 || d2 < 0 || d3 < 0;
    const pos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(neg && pos);
  }

  function smoothStep(x) {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Sprocket pitch = 11px; advances exactly one frame pitch rightward then stops!
    const pitch = 11;
    let holeShift = 0;
    let triNudge = 0;
    let flash = 0;
    if (t >= 10 && t < 24) {
      const u = smoothStep((t - 10) / 14);
      holeShift = u * pitch;
      triNudge = Math.sin(u * Math.PI) * 2.4;
      flash = Math.sin(u * Math.PI);
    } else if (t >= 24 && t < 31) {
      // Crisp lock-in bounce flash when the frame stops!
      flash = Math.max(0, 1 - (t - 24) / 7) * 0.65;
    }

    // 1. Sleek horizontal filmstrip frame (x=7..60, y=13..54, r=4)
    const fx0 = 7, fy0 = 13, fx1 = 60, fy1 = 54;
    for (let y = fy0; y <= fy1; y++) {
      for (let x = fx0; x <= fx1; x++) {
        if (!inRoundRect(x, y, fx0, fy0, fx1, fy1, 4)) continue;
        // Thin top/bottom sprocket rails (y=13..22 and y=45..54) + thin side bars (x=7..9 and x=58..60)
        const inRail = y <= 22 || y >= 45 || x <= 9 || x >= 58;
        if (inRail) {
          let c = 3;
          if (y === fy0 || y === fy0 + 1) c = 4;
          if (y === fy0 && x >= 11 && x <= 56) c = 5;
          if (y >= fy1 - 2) c = 2;
          if (y === 45 && x >= 10 && x <= 57) c = 4;
          if (y === 22 && x >= 10 && x <= 57) c = 2;
          grid[y * S + x] = c;
        } else {
          // Clean empty pale frame opening (no film image or text!)
          let c = 7;
          if (y <= 24 || x <= 11) c = 6;
          grid[y * S + x] = c;
        }
      }
    }

    // 2. Top & bottom sprocket perforations (transparent punch-through holes!) moving right by 1 pitch
    for (let y = 16; y <= 20; y++) {
      for (let x = 10; x <= 57; x++) {
        const modX = (((x - 10 - holeShift) % pitch) + pitch) % pitch;
        if (modX >= 1.8 && modX <= 7.2) {
          // Dark crisp rim inside top sprocket hole
          if (y === 16 || y === 20 || modX < 2.6 || modX > 6.4) {
            grid[y * S + x] = 1;
          } else {
            grid[y * S + x] = 0;
          }
        }
      }
    }
    for (let y = 47; y <= 51; y++) {
      for (let x = 10; x <= 57; x++) {
        const modX = (((x - 10 - holeShift) % pitch) + pitch) % pitch;
        if (modX >= 1.8 && modX <= 7.2) {
          if (y === 47 || y === 51 || modX < 2.6 || modX > 6.4) {
            grid[y * S + x] = 1;
          } else {
            grid[y * S + x] = 0;
          }
        }
      }
    }

    // 3. Bold right-pointing 3D blue play triangle centered prominently across filmstrip
    const tShift = Math.round(triNudge);
    const ax = 23 + tShift, ay = 19;
    const bx = 23 + tShift, by = 48;
    const cx = 48 + tShift, cy = 33.5;

    const pMask = new Uint8Array(S * S);
    for (let y = 17; y <= 51; y++) {
      for (let x = 20; x <= 53; x++) {
        if (inTri(x, y, ax, ay, bx, by, cx, cy)) pMask[y * S + x] = 1;
      }
    }
    // 3D deep cobalt underside lip (+2px down)
    const pExtr = new Uint8Array(S * S);
    for (let y = 17; y <= 50; y++) {
      for (let x = 20; x <= 52; x++) {
        if (!pMask[y * S + x]) continue;
        pExtr[(y + 1) * S + x] = 1;
        pExtr[(y + 2) * S + x] = 1;
        pExtr[(y + 3) * S + x] = 1;
      }
    }

    // Crisp 1px dark separator outline around the blue play triangle
    for (let y = 16; y <= 53; y++) {
      for (let x = 19; x <= 54; x++) {
        const idx = y * S + x;
        if (pMask[idx] || pExtr[idx]) continue;
        if (
          pMask[idx - 1] || pMask[idx + 1] || pMask[idx - S] || pMask[idx + S] ||
          pExtr[idx - 1] || pExtr[idx + 1] || pExtr[idx - S] || pExtr[idx + S]
        ) {
          grid[idx] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (pExtr[i]) grid[i] = 8;
    }

    for (let y = 17; y <= 51; y++) {
      for (let x = 20; x <= 53; x++) {
        const idx = y * S + x;
        if (!pMask[idx]) continue;
        const isTopEdge = !pMask[idx - S] || !pMask[idx - 2 * S];
        const isLeftEdge = x <= ax + 1;
        const isBotEdge = !pMask[idx + S] || !pMask[idx + 2 * S];
        let c = 10;
        if (isBotEdge && y > 34) c = 9;
        else if (isTopEdge && y <= 34) c = 11;
        else if (isLeftEdge) c = 11;

        if (y <= 27 && x <= 32 && c === 10) c = 11;
        if (flash > 0.25 && (isTopEdge || isLeftEdge || (x > 33 && y < 35))) {
          c = flash > 0.55 ? 12 : 11;
        } else if (isTopEdge && x >= 24 && x <= 32) {
          c = 12;
        }
        grid[idx] = c;
      }
    }

    // 4. Crisp 1px outer chromatic dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frameskip_16bit;
},
function(){
const slowmotion_16bit = (() => {
  // スロー再生　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 18, 36],      // 1: K crisp dark navy outline
    // Navy ring (right solid arc + left dashed arc)
    [22, 34, 72],      // 2: ring 3D deep underside
    [34, 58, 118],     // 3: ring mid dark navy-blue
    [62, 102, 176],    // 4: ring lit steel-blue bevel
    [98, 152, 224],    // 5: ring dim specular glint
    // Lit cyan glow for sequentially brightening dashes
    [48, 170, 240],    // 6: dash lit bright cyan
    [136, 226, 255],   // 7: dash glowing ice-cyan
    [230, 250, 255],   // 8: dash peak white-cyan flash
    // Center light-blue / cyan right-pointing play triangle
    [24, 92, 172],     // 9: play 3D deep cobalt underside
    [42, 152, 226],    // 10: play lower bevel
    [82, 206, 252],    // 11: play vivid cyan-sky face
    [156, 236, 255],   // 12: play top-left highlight bevel
    [238, 252, 255],   // 13: play crisp specular sheen
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const neg = d1 < 0 || d2 < 0 || d3 < 0;
    const pos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(neg && pos);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 33.5;
    const cy = 33.5;
    const rOut = 26.2;
    const rIn = 19.6;

    // 5 dashes on the LEFT half (+90deg .. +270deg, i.e., PI/2 .. 3*PI/2)
    // Light up slowly one by one from bottom-left to top-left!
    const numDashes = 5;
    const dashStep = (t / N) * (numDashes + 1.5);

    const ringMask = new Uint8Array(S * S);
    const ringLit = new Uint8Array(S * S);

    for (let y = 5; y <= S - 6; y++) {
      for (let x = 5; x <= S - 6; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r < rIn || r > rOut) continue;

        let ang = Math.atan2(dy, dx); // -PI .. +PI (0=right, PI/2=down, -PI/2=up)
        if (ang < -Math.PI / 2) ang += TAU; // now -PI/2 (top) .. 3*PI/2 (top)

        const idx = y * S + x;
        if (ang <= Math.PI / 2) {
          // Right half: SOLID navy-blue arc
          ringMask[idx] = 1;
          ringLit[idx] = 0;
        } else {
          // Left half: 5 crisp separated rounded dashes (PI/2 .. 3*PI/2)
          const u = (ang - Math.PI / 2) / Math.PI; // 0 = bottom, 1 = top
          const slotF = u * numDashes;
          const slotIdx = Math.floor(slotF);
          const frac = slotF - slotIdx;
          if (frac >= 0.16 && frac <= 0.84) {
            ringMask[idx] = 1;
            // Sequential slow glow moving from bottom (slot 0) up toward top (slot 4)
            const dist = Math.abs(slotIdx - (dashStep - 0.3));
            if (dist < 0.72) ringLit[idx] = 2;       // peak bright ice-cyan
            else if (dist < 1.35) ringLit[idx] = 1;  // secondary warm cyan glow
            else if (slotIdx < Math.floor(dashStep)) ringLit[idx] = 1;
            else ringLit[idx] = 0;
          }
        }
      }
    }

    // Draw ring with 3D bevel shading
    for (let y = 5; y <= S - 6; y++) {
      for (let x = 5; x <= S - 6; x++) {
        const idx = y * S + x;
        if (!ringMask[idx]) continue;
        const dy = y - cy;
        const dx = x - cx;
        const r = Math.hypot(dx, dy);
        const lit = ringLit[idx];
        const isBot = !ringMask[idx + S] || dy > 16;
        const isTop = !ringMask[idx - S] || dy < -12;
        const isInner = r < rIn + 1.4;

        let c = 3;
        if (lit === 2) {
          c = (isTop || !isBot) ? 8 : 7;
          if (isInner && dy > 4) c = 6;
        } else if (lit === 1) {
          c = isTop ? 7 : (isBot ? 4 : 6);
        } else {
          if (isTop && dy < 0) c = 4;
          if (isTop && r > rOut - 2.0 && dy < -8) c = 5;
          if (isBot && dy > 6) c = 2;
          if (isInner && dy < 0) c = 2;
        }
        grid[idx] = c;
      }
    }

    // Subtle 1px gap shadow on right solid arc ends & crisp cap highlights
    // Center light-blue right-pointing play triangle
    const ax = 26, ay = 21;
    const bx = 26, by = 46;
    const pxTip = 47, pyTip = 33.5;

    const pMask = new Uint8Array(S * S);
    for (let y = 19; y <= 49; y++) {
      for (let x = 23; x <= 49; x++) {
        if (inTri(x, y, ax, ay, bx, by, pxTip, pyTip)) pMask[y * S + x] = 1;
      }
    }
    const pExtr = new Uint8Array(S * S);
    for (let y = 19; y <= 48; y++) {
      for (let x = 23; x <= 48; x++) {
        if (!pMask[y * S + x]) continue;
        pExtr[(y + 1) * S + x] = 1;
        pExtr[(y + 2) * S + x] = 1;
        pExtr[(y + 3) * S + x] = 1;
      }
    }

    for (let y = 18; y <= 52; y++) {
      for (let x = 22; x <= 50; x++) {
        const idx = y * S + x;
        if (pMask[idx] || pExtr[idx]) continue;
        if (
          pMask[idx - 1] || pMask[idx + 1] || pMask[idx - S] || pMask[idx + S] ||
          pExtr[idx - 1] || pExtr[idx + 1] || pExtr[idx - S] || pExtr[idx + S]
        ) {
          grid[idx] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (pExtr[i]) grid[i] = 9;
    }

    const sheen = 20 + ((t / N) * 36);
    for (let y = 19; y <= 49; y++) {
      for (let x = 23; x <= 49; x++) {
        const idx = y * S + x;
        if (!pMask[idx]) continue;
        const isTop = !pMask[idx - S] || !pMask[idx - 2 * S];
        const isBot = !pMask[idx + S] || !pMask[idx + 2 * S];
        const isLeft = x <= ax + 1;
        let c = 11;
        if (isBot && y > 33) c = 10;
        else if (isTop || isLeft) c = 12;
        if (Math.abs((x + (y - 33) * 0.4) - sheen) < 2.2 && !isBot) {
          c = 13;
        }
        grid[idx] = c;
      }
    }

    // Crisp 1px chromatic dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return slowmotion_16bit;
},
function(){
const audiowave_16bit = (() => {
  // 音声波形　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 24, 48],      // 1: K crisp dark indigo outline
    // Horizontal center baseline
    [32, 62, 114],     // 2: axis deep slate-blue
    [76, 134, 198],    // 3: axis top bevel highlight
    // Rounded sky-blue waveform capsule bars
    [22, 88, 168],     // 4: bar 3D deep cobalt bottom/right bevel
    [40, 148, 224],    // 5: bar lower-mid azure
    [74, 202, 250],    // 6: bar vivid sky-cyan face
    [154, 234, 255],   // 7: bar bright left-top highlight stripe
    [232, 252, 255],   // 8: bar crisp white-cyan crest glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cy = 33.5;

    // 1. Crisp thin central horizontal baseline (no outer box, no speaker!)
    for (let x = 7; x <= 60; x++) {
      grid[33 * S + x] = 3;
      grid[34 * S + x] = 2;
    }

    // 2. Seven rounded vertical capsule bars centered symmetrically on baseline
    // Smooth wave height travels from LEFT to RIGHT
    const bars = 7;
    const barHalfW = 2.5; // ~5px wide solid fill + 1px dark outline = 7px wide
    for (let i = 0; i < bars; i++) {
      const bx = 11.5 + i * 7.5;
      const w = 0.5 + 0.5 * Math.sin(i * 0.85 - phase);
      const w2 = 0.5 + 0.5 * Math.sin(i * 1.45 - phase * 2 + 0.8);
      const crest = w * 0.72 + w2 * 0.28;
      // Tall peak around 23px half-height (total span 48..52px = ~74..79% occ)
      const halfH = Math.round(5.0 + crest * 19.0);

      const x0 = Math.round(bx - barHalfW);
      const x1 = Math.round(bx + barHalfW);
      const y0 = Math.round(cy - halfH);
      const y1 = Math.round(cy + halfH);

      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          // Rounded semicircle caps at top & bottom
          let inside = true;
          let capDy = 0;
          if (y < y0 + barHalfW) {
            capDy = (y0 + barHalfW) - y;
            inside = Math.hypot(x - bx, capDy) <= barHalfW + 0.35;
          } else if (y > y1 - barHalfW) {
            capDy = y - (y1 - barHalfW);
            inside = Math.hypot(x - bx, capDy) <= barHalfW + 0.35;
          }
          if (!inside) continue;

          const relX = x - bx;
          let c = 6;
          if (relX >= 1.2 || y >= y1 - 1) c = 4;
          else if (relX >= 0.4 || y >= y1 - 3) c = 5;
          else if (relX <= -1.2) c = 7;

          // Bright icy-white specular flash near top rounded cap as crest arrives!
          if (y <= y0 + 2 && relX <= 0.2 && crest > 0.58) c = 8;
          else if (y === y0 + 1 && relX <= -0.3) c = 8;
          else if (y === y0 && relX <= 0.4) c = 7;

          // Subtle center divider sheen where bar crosses horizontal baseline
          if ((y === 33 || y === 34) && relX <= -0.6) c = Math.max(c, 7);

          grid[y * S + x] = c;
        }
      }
    }

    // 3. Crisp 1px dark chromatic outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return audiowave_16bit;
},
function(){
const switchcamera_16bit = (() => {
  // カメラ切り替え　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 16, 30],      // 1: K crisp dark indigo outline
    // Navy camera body housing
    [22, 28, 56],      // 2: body 3D deep underside lip
    [34, 46, 88],      // 3: body mid navy
    [56, 76, 132],     // 4: body top-left bevel
    [98, 126, 188],    // 5: body corner specular highlight
    // Recessed dark viewport screen
    [12, 18, 38],      // 6: recess deep shadow
    [20, 30, 58],      // 7: recess mid dark slate
    // Curved white swap arrows
    [138, 158, 194],   // 8: arrow cool shadow edge
    [216, 228, 246],   // 9: arrow soft silver-white
    [255, 255, 255],   // 10: arrow pure crisp white
    // Upper-right indicator lamp LED
    [56, 68, 92],      // 11: LED off dark slate
    [88, 118, 136],    // 12: LED off tiny glint
    [34, 178, 96],     // 13: LED lit emerald halo
    [118, 246, 146],   // 14: LED lit bright lime glow
    [236, 255, 232],   // 15: LED lit pure white core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const TAU = Math.PI * 2;

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const neg = d1 < 0 || d2 < 0 || d3 < 0;
    const pos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(neg && pos);
  }

  function smoothStep(x) {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Arrow swap sequence:
    // t=0..8: rest | t=8..26: rotate 180 deg clockwise swapping top/bottom!
    // t=26..42: lamp lights up brightly right after swap completes! | t=42..47: dim to loop
    let rot = 0;
    let lamp = 0;
    if (t >= 8 && t < 26) {
      rot = smoothStep((t - 8) / 18) * Math.PI;
    } else if (t >= 26 && t < 42) {
      rot = Math.PI;
      lamp = Math.sin(((t - 26) / 16) * Math.PI);
    }

    // 1. Navy camera outer silhouette frame
    const bodyMask = new Uint8Array(S * S);
    for (let y = 12; y <= 55; y++) {
      for (let x = 8; x <= 59; x++) {
        const inMain = inRoundRect(x, y, 8, 20, 59, 54, 6);
        // Classic trapezoid viewfinder hump on top center
        const humpW = 10 + Math.max(0, (y - 13) * 0.48);
        const inHump = y >= 13 && y <= 22 && Math.abs(x - 33.5) <= humpW;
        // Small raised shutter nub on upper-left shoulder
        const inShutter = y >= 17 && y <= 21 && x >= 14 && x <= 20;
        if (inMain || inHump || inShutter) bodyMask[y * S + x] = 1;
      }
    }

    for (let y = 12; y <= 55; y++) {
      for (let x = 8; x <= 59; x++) {
        const idx = y * S + x;
        if (!bodyMask[idx]) continue;
        const isTop = !bodyMask[idx - S];
        const isLeft = !bodyMask[idx - 1];
        const isBot = !bodyMask[idx + S] || !bodyMask[idx + 2 * S] || (y >= 51);
        let c = 3;
        if (isBot) c = 2;
        else if (isTop) c = 4;
        else if (isLeft && x <= 10) c = 4;
        if (y === 13 && x >= 25 && x <= 41) c = 5;
        if (y === 20 && x >= 44 && x <= 55) c = 5;
        if (y === 50 && x >= 13 && x <= 54) c = 4;
        grid[idx] = c;
      }
    }

    // 2. Dark recessed central circular lens/viewport framing the swap arrows
    const cx = 33.5;
    const cy = 37.5;
    const lensR = 14.8;
    for (let y = 21; y <= 53; y++) {
      for (let x = 17; x <= 50; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= lensR) {
          grid[y * S + x] = d < lensR - 1.5 && y > cy - 7 ? 7 : 6;
        } else if (d <= lensR + 1.0) {
          grid[y * S + x] = 1;
        }
      }
    }

    // 3. Two bold curved white arrows rotating 180° around center
    const aMask = new Uint8Array(S * S);
    const arcR = 9.6;
    const thick = 2.15;
    for (let k = 0; k < 2; k++) {
      const baseAng = rot + k * Math.PI;
      // Arc spanning ~112 degrees
      const a0 = baseAng - 2.38;
      const a1 = baseAng - 0.56;
      const steps = 42;
      for (let i = 0; i <= steps; i++) {
        const a = a0 + ((a1 - a0) * i) / steps;
        const px = cx + Math.cos(a) * arcR;
        const py = cy + Math.sin(a) * arcR;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.hypot(dx, dy) <= thick) {
              aMask[Math.round(py + dy) * S + Math.round(px + dx)] = 1;
            }
          }
        }
      }
      // Crisp triangular arrowhead pointing clockwise at angle `a1`
      const tipX = cx + Math.cos(a1 + 0.34) * arcR;
      const tipY = cy + Math.sin(a1 + 0.34) * arcR;
      const bX = cx + Math.cos(a1 - 0.14) * (arcR + 4.3);
      const bY = cy + Math.sin(a1 - 0.14) * (arcR + 4.3);
      const cX = cx + Math.cos(a1 - 0.14) * (arcR - 4.3);
      const cY = cy + Math.sin(a1 - 0.14) * (arcR - 4.3);
      for (let y = 22; y <= 52; y++) {
        for (let x = 18; x <= 49; x++) {
          if (inTri(x, y, tipX, tipY, bX, bY, cX, cY)) aMask[y * S + x] = 1;
        }
      }
    }

    for (let y = 22; y <= 52; y++) {
      for (let x = 18; x <= 49; x++) {
        const idx = y * S + x;
        if (!aMask[idx]) continue;
        const isBot = !aMask[idx + S];
        const isTop = !aMask[idx - S];
        let c = 10;
        if (isBot && !isTop) c = 8;
        else if (y > cy + 2 && !isTop) c = 9;
        grid[idx] = c;
      }
    }

    // 4. Small upper-right indicator LED lamp (dims -> glows bright green-white after swap!)
    const lx = 52;
    const ly = 26;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        const px = lx + dx, py = ly + dy;
        if (lamp > 0.2) {
          if (d <= 1.2) grid[py * S + px] = 15;
          else if (d <= 2.3) grid[py * S + px] = 14;
          else if (d <= 3.1 && lamp > 0.55) grid[py * S + px] = 13;
        } else {
          if (d <= 2.2) grid[py * S + px] = (dx <= -1 && dy <= -1) ? 12 : 11;
          else if (d <= 3.0) grid[py * S + px] = 1;
        }
      }
    }
    if (lamp > 0.65) {
      grid[ly * S + (lx - 4)] = 13;
      grid[ly * S + (lx + 4)] = 13;
      grid[(ly - 4) * S + lx] = 13;
      grid[(ly + 4) * S + lx] = 13;
    }

    // 5. Crisp 1px chromatic dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return switchcamera_16bit;
},
function(){
const mirrorhorizontal_16bit = (() => {
  // 左右反転　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 22, 42],      // 1: K crisp dark navy outline
    // Dashed vertical center axis
    [42, 54, 92],      // 2: axis deep navy bevel
    [98, 122, 174],    // 3: axis light steel-blue edge
    // Vibrant blue filled state
    [18, 56, 138],     // 4: blue 3D bottom lip shadow
    [28, 102, 212],    // 5: blue lower mid
    [52, 158, 248],    // 6: blue vivid electric face
    [126, 212, 255],   // 7: blue top-left highlight bevel
    // Pale icy faded transition / empty triangle face (opaque alpha=255!)
    [172, 198, 228],   // 8: pale 3D lower shadow edge
    [210, 228, 246],   // 9: pale icy mid fill
    [238, 246, 255],   // 10: pale crisp highlight / fading crest
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const neg = d1 < 0 || d2 < 0 || d3 < 0;
    const pos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(neg && pos);
  }

  function smoothStep(x) {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  }

  // Classic 2x2 Bayer pattern for authentic 16bit opaque fade band
  const bayer = [0, 2, 3, 1];

  function drawRightTri(ax, ay, bx, by, cx, cy, isLeft, fillProgress, active) {
    // fillProgress: 0 = pale/empty, 1 = fully vivid blue
    // Wipe travels toward the vertical center axis (x=33.5) on fade-out, outward on fill-in!
    const mask = new Uint8Array(S * S);
    for (let y = 11; y <= 55; y++) {
      for (let x = 7; x <= 60; x++) {
        if (inTri(x, y, ax, ay, bx, by, cx, cy)) mask[y * S + x] = 1;
      }
    }

    const xMin = isLeft ? 9 : 39;
    const xMax = isLeft ? 28 : 58;
    const span = xMax - xMin;

    for (let y = 11; y <= 55; y++) {
      for (let x = 7; x <= 60; x++) {
        const idx = y * S + x;
        if (!mask[idx]) continue;

        // Normalized distance from axis edge: 0 = touching axis, 1 = outer corner tip
        const uAxis = isLeft ? (xMax - x) / span : (x - xMin) / span;
        // As fillProgress drops from 1 -> 0, blue recedes toward the axis edge (uAxis small)
        const level = fillProgress - uAxis;
        const th = (bayer[((y & 1) << 1) | (x & 1)] + 0.5) / 4;

        let isBlue;
        if (level > 0.22) isBlue = true;
        else if (level < -0.18) isBlue = false;
        else isBlue = ((level + 0.18) / 0.40) > th;

        const isBot = !mask[idx + S] || !mask[idx + 2 * S] || y >= 50;
        const isTopDiag = !mask[idx - S];
        const isAxisSide = isLeft ? !mask[idx + 1] : !mask[idx - 1];

        let c;
        if (isBlue) {
          c = 6;
          if (isBot) c = 4;
          else if (isTopDiag || (isAxisSide && !isLeft)) c = 7;
          else if (isAxisSide && isLeft) c = 5;
          // Slight bright fading band edge right at the wipe boundary
          if (Math.abs(level) < 0.14 && active) c = 7;
        } else {
          c = 10;
          if (isBot) c = 8;
          else if (isTopDiag) c = 10;
          else c = 9;
          if (isAxisSide && isBlue === false) c = 8;
        }
        grid[idx] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Cycle: Left blue -> fades toward axis & shifts to Right -> Right blue -> shifts back to Left!
    let leftFill = 1.0;
    let rightFill = 0.0;
    let axisPulse = 0;

    if (t < 6) {
      leftFill = 1.0; rightFill = 0.0;
    } else if (t < 20) {
      const u = smoothStep((t - 6) / 14);
      leftFill = 1.0 - u;
      rightFill = u;
      axisPulse = Math.sin(u * Math.PI);
    } else if (t < 28) {
      leftFill = 0.0; rightFill = 1.0;
    } else if (t < 42) {
      const u = smoothStep((t - 28) / 14);
      leftFill = u;
      rightFill = 1.0 - u;
      axisPulse = Math.sin(u * Math.PI);
    } else {
      leftFill = 1.0; rightFill = 0.0;
    }

    // 1. Two facing right-angle triangles flanking the center dashed line
    // Left triangle: right angle at bottom-inner corner (28, 52), peak at (28, 15), outer tip (9, 52)
    drawRightTri(28, 15, 28, 52, 9, 52, true, leftFill, axisPulse > 0.1);
    // Right triangle: right angle at bottom-inner corner (39, 52), peak at (39, 15), outer tip (58, 52)
    drawRightTri(39, 15, 39, 52, 58, 52, false, rightFill, axisPulse > 0.1);

    // 2. Crisp vertical dashed center axis line (x=32..35, 5 dashes y=10..57)
    for (let d = 0; d < 5; d++) {
      const y0 = 10 + d * 10;
      const y1 = y0 + 5;
      const lit = axisPulse > 0.45 && (d === Math.floor((t / 3) % 5) || axisPulse > 0.8);
      for (let y = y0; y <= y1; y++) {
        grid[y * S + 32] = lit ? 7 : 3;
        grid[y * S + 33] = lit ? 7 : 3;
        grid[y * S + 34] = lit ? 6 : 2;
        grid[y * S + 35] = 2;
      }
    }

    // 3. Crisp 1px dark chromatic outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mirrorhorizontal_16bit;
},
function(){
const distribute_16bit = (() => {
  // 均等に配置　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 18, 34],      // 1: K crisp dark navy outline
    // Dark navy vertical guide rails (left & right)
    [22, 28, 56],      // 2: guide deep shadow
    [36, 48, 92],      // 3: guide mid dark navy
    [66, 86, 144],     // 4: guide upper/left highlight bevel
    [104, 132, 198],   // 5: guide top cap glint
    // Blue vertical rounded rectangle bars (3 distinct heights)
    [18, 52, 132],     // 6: bar 3D deep cobalt bottom/right bevel
    [28, 96, 206],     // 7: bar lower mid blue
    [52, 152, 246],    // 8: bar vivid electric blue face
    [126, 212, 255],   // 9: bar bright sky-blue highlight bevel
    [214, 246, 255],   // 10: bar lit center specular flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function smoothStep(x) {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  }

  function drawBar(x0, y0, x1, y1, glow) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, 2)) continue;
        const isTop = y <= y0 + 1;
        const isLeft = x === x0;
        const isBot = y >= y1 - 2;
        const isRight = x === x1;
        let c = 8;
        if (isBot) c = 6;
        else if (isRight) c = 7;
        else if (isTop || isLeft) c = 9;

        // Center bar brightens vividly once all three align evenly!
        if (glow > 0.1) {
          if (glow > 0.6) {
            if (isBot) c = 7;
            else if (isTop || isLeft || y <= y0 + 5) c = 10;
            else c = 9;
          } else {
            if (isBot) c = 7;
            else if (isTop || isLeft) c = 10;
            else c = 9;
          }
        }
        grid[y * S + x] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Guides at x=8..11 (left) and x=56..59 (right), inner clear span = x=13..54 (42px)
    // 3 bars width = 8px each (24px total). Equal spacing:
    //   x=17..24 (4px gap after 12), x=30..37 (5px gap), x=43..50 (5px gap, 4px gap before 55)
    // Uneven initial spacing (clearly skewed left!):
    //   x=15..22, x=26..33, x=45..52
    let align = 0;
    let centerGlow = 0;

    if (t < 6) {
      align = 0;
    } else if (t < 20) {
      align = smoothStep((t - 6) / 14);
    } else if (t < 34) {
      align = 1.0;
      centerGlow = Math.sin(((t - 20) / 14) * Math.PI);
    } else if (t < 46) {
      align = 1.0 - smoothStep((t - 34) / 12);
    } else {
      align = 0;
    }

    // 1. Left & right dark-navy vertical reference guide lines (y=10..57)
    for (const [gx0, gx1] of [[8, 11], [56, 59]]) {
      for (let y = 10; y <= 57; y++) {
        for (let x = gx0; x <= gx1; x++) {
          let c = 3;
          if (y === 10) c = 5;
          else if (y === 11 || x === gx0) c = 4;
          else if (y >= 55 || x === gx1) c = 2;
          grid[y * S + x] = c;
        }
      }
    }

    // 2. Three vertical rounded blue rectangles of clearly distinct heights
    // Left = medium-tall (34px), Center = tallest (44px), Right = shortest (26px)
    const lx = Math.round(14 + (17 - 14) * align);
    const mx = Math.round(25 + (30 - 25) * align);
    const rx = Math.round(45 + (43 - 45) * align);

    drawBar(lx, 17, lx + 7, 50, 0);          // 34px tall
    drawBar(mx, 12, mx + 7, 55, centerGlow); // 44px tall (center highlights!)
    drawBar(rx, 21, rx + 7, 46, 0);          // 26px tall

    // 3. Crisp 1px chromatic dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return distribute_16bit;
},
function(){
const bringfront_16bit = (() => {
  // 最前面に移動　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 20, 38],      // 1: K crisp dark navy outline
    // White foreground/background rounded square
    [142, 160, 192],   // 2: white 3D bottom lip shadow
    [194, 208, 232],   // 3: white cool shaded edge / cast shadow
    [234, 240, 250],   // 4: white soft off-white
    [255, 255, 255],   // 5: white pure crisp face
    // Blue rounded square coming to the front
    [18, 52, 134],     // 6: blue 3D bottom lip shadow
    [28, 98, 208],     // 7: blue lower bevel
    [50, 152, 246],    // 8: blue vivid electric face
    [122, 208, 255],   // 9: blue sky-blue top-left highlight bevel
    [222, 248, 255],   // 10: blue crisp specular flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function smoothStep(x) {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  }

  function drawSquare(x0, y0, size, r, isBlue, sheenPos, isFrontOverWhite, whiteBox) {
    const x1 = x0 + size - 1;
    const y1 = y0 + size - 1;
    const mask = new Uint8Array(S * S);

    for (let y = Math.max(2, y0); y <= Math.min(S - 3, y1); y++) {
      for (let x = Math.max(2, x0); x <= Math.min(S - 3, x1); x++) {
        if (inRoundRect(x, y, x0, y0, x1, y1, r)) mask[y * S + x] = 1;
      }
    }

    // Cast subtle contact shadow onto white square when blue square sits in front
    if (isBlue && isFrontOverWhite && whiteBox) {
      for (let y = Math.max(2, y0 + 2); y <= Math.min(S - 3, y1 + 3); y++) {
        for (let x = Math.max(2, x0 - 2); x <= Math.min(S - 3, x1); x++) {
          const sx = x + 2, sy = y - 2;
          if (sx >= 0 && sx < S && sy >= 0 && sy < S && mask[sy * S + sx] && !mask[y * S + x]) {
            if (x >= whiteBox[0] && x <= whiteBox[1] && y >= whiteBox[2] && y <= whiteBox[3]) {
              if (grid[y * S + x] !== 0 && grid[y * S + x] !== 1) grid[y * S + x] = 3;
            }
          }
        }
      }
    }

    // Stamp 1px dark separator outline around the active front square
    for (let y = Math.max(1, y0 - 1); y <= Math.min(S - 2, y1 + 1); y++) {
      for (let x = Math.max(1, x0 - 1); x <= Math.min(S - 2, x1 + 1); x++) {
        const idx = y * S + x;
        if (mask[idx]) continue;
        if (mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S]) {
          grid[idx] = 1;
        }
      }
    }

    for (let y = Math.max(2, y0); y <= Math.min(S - 3, y1); y++) {
      for (let x = Math.max(2, x0); x <= Math.min(S - 3, x1); x++) {
        const idx = y * S + x;
        if (!mask[idx]) continue;
        const isTop = !mask[idx - S];
        const isLeft = !mask[idx - 1];
        const isBot = !mask[idx + S] || (y >= y1 - 2);
        const isRight = !mask[idx + 1];

        let c;
        if (isBlue) {
          c = 8;
          if (isBot) c = 6;
          else if (isRight) c = 7;
          else if (isTop || isLeft) c = 9;
          // Crisp glossy bevel inner rim highlight
          if (y === y0 + 1 && x >= x0 + 4 && x <= x1 - 4) c = 9;
          if (y === y1 - 3 && x >= x0 + 4 && x <= x1 - 4) c = 9;
          // Traveling diagonal glossy sheen when settling in front!
          if (sheenPos >= 0) {
            const d = Math.abs(((x - x0) + (y - y0) * 0.7) - sheenPos);
            if (d < 3.0 && !isBot) c = 10;
            else if (d < 6.0 && c === 8) c = 9;
          }
        } else {
          c = 5;
          if (isBot) c = 2;
          else if (isRight) c = 3;
          else if (y >= y1 - 4 && x >= x0 + 3 && x <= x1 - 3) c = 4;
          if (isTop || isLeft) c = 5;
          if (x > x1 - 3 && y > y0 + 6 && c === 5) c = 4;
        }
        grid[idx] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Fixed white rounded square at lower-left: x=11..42, y=25..56 (32x32)
    const wx = 11, wy = 25, size = 32, r = 6;

    // Blue rounded square animation:
    // t=0..7: starts tucked BEHIND upper-right (22, 13)
    // t=7..18: slides FURTHER up-right (29, 7) while still behind!
    // t=18: wraps to FRONT layer!
    // t=18..30: slides inward/settles cleanly IN FRONT at (22, 13) with glossy sheen!
    // t=30..39: holds proudly in front
    // t=39..47: arcs slightly up-right and tucks back behind cleanly
    let bx = 22, by = 13;
    let blueInFront = false;
    let sheenPos = -20;

    if (t < 7) {
      bx = 22; by = 13;
      blueInFront = false;
    } else if (t < 18) {
      const u = smoothStep((t - 7) / 11);
      bx = Math.round(22 + 7 * u);
      by = Math.round(13 - 6 * u);
      blueInFront = false;
    } else if (t < 30) {
      const u = smoothStep((t - 18) / 12);
      bx = Math.round(29 - 7 * u);
      by = Math.round(7 + 6 * u);
      blueInFront = true;
      sheenPos = -5 + u * 60;
    } else if (t < 39) {
      bx = 22; by = 13;
      blueInFront = true;
    } else {
      const u = smoothStep((t - 39) / 9);
      // Slight arc clearing white as it returns behind
      bx = Math.round(22 + Math.sin(u * Math.PI) * 6);
      by = Math.round(13 - Math.sin(u * Math.PI) * 5);
      blueInFront = u < 0.45;
    }

    const whiteBox = [wx, wx + size - 1, wy, wy + size - 1];

    if (blueInFront) {
      drawSquare(wx, wy, size, r, false, -20, false, null);
      drawSquare(bx, by, size, r, true, sheenPos, true, whiteBox);
    } else {
      drawSquare(bx, by, size, r, true, -20, false, null);
      drawSquare(wx, wy, size, r, false, -20, false, null);
    }

    // Crisp 1px chromatic dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bringfront_16bit;
},
function(){
const handpan_16bit = (() => {
  // 手のひらツール　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 26, 48],      // 1: K crisp dark indigo-navy outline
    // White gloved hand cursor (crisp cool shadows + pure sunlit white!)
    [136, 156, 192],   // 2: glove deep shadow / crease / cuff edge
    [186, 204, 232],   // 3: glove cool lower bevel
    [228, 236, 248],   // 4: glove soft cool white
    [255, 255, 255],   // 5: glove pure bright white face
    [76, 108, 168],    // 6: subtle blue-slate cuff trim stripe
    [122, 164, 224],   // 7: cuff trim highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function capsule(x0, y0, x1, y1, r0, r1, drawSeam) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    const mask = new Uint8Array(S * S);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) > r) continue;
          const px = Math.round(cx + dx);
          const py = Math.round(cy + dy);
          if (px >= 2 && px < S - 2 && py >= 2 && py < S - 2) {
            mask[py * S + px] = 1;
          }
        }
      }
    }
    if (drawSeam) {
      for (let y = 2; y < S - 2; y++) {
        for (let x = 2; x < S - 2; x++) {
          const idx = y * S + x;
          if (mask[idx]) continue;
          if (mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S]) {
            if (grid[idx] !== 0) grid[idx] = 1;
          }
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (!mask[idx]) continue;
        const isTop = !mask[idx - S] || !mask[idx - 1];
        const isBot = !mask[idx + S] || !mask[idx + 1];
        let c = 5;
        if (isBot && !isTop) c = 3;
        else if (isBot) c = 2;
        else if (!mask[idx + S + 1] && !isTop) c = 4;
        grid[idx] = c;
      }
    }
  }

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function smoothStep(x) {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  }

  function lerp(a, b, t) { return a + (b - a) * t; }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Animation:
    // t=0..9: Open splayed white glove at left (-4)
    // t=9..17: Fingers curl smoothly into grabbing fist!
    // t=17..30: Drags/pans right (-4 -> +6)!
    // t=30..38: Opens fingers back out at right (+6)!
    // t=38..47: Glides smoothly back to left (-4)
    let curl = 0; // 0 = open splayed palm, 1 = closed grabbing hand
    let ox = -2;
    let oy = 0;

    if (t < 9) {
      curl = 0; ox = -2; oy = 0;
    } else if (t < 17) {
      curl = smoothStep((t - 9) / 8);
      ox = -2;
      oy = Math.round(curl * 2.5);
    } else if (t < 30) {
      const u = smoothStep((t - 17) / 13);
      curl = 1;
      ox = Math.round(-2 + u * 8);
      oy = Math.round(2.5 - Math.sin(u * Math.PI) * 1.0);
    } else if (t < 38) {
      curl = 1 - smoothStep((t - 30) / 8);
      ox = 6;
      oy = Math.round(curl * 2.5);
    } else {
      const u = smoothStep((t - 38) / 10);
      curl = 0;
      ox = Math.round(6 - u * 8);
      oy = 0;
    }

    const cx = 34 + ox;
    const cy = 36 + oy;

    // 1. Central plump white gloved palm
    const pMask = new Uint8Array(S * S);
    const px0 = cx - 10, py0 = cy - 7 + Math.round(curl * 2);
    const px1 = cx + 11, py1 = cy + 12;
    for (let y = py0; y <= py1; y++) {
      for (let x = px0; x <= px1; x++) {
        if (inRoundRect(x, y, px0, py0, px1, py1, 7)) pMask[y * S + x] = 1;
      }
    }
    for (let y = py0; y <= py1; y++) {
      for (let x = px0; x <= px1; x++) {
        const idx = y * S + x;
        if (!pMask[idx]) continue;
        const isBot = !pMask[idx + S] || y >= py1 - 2;
        const isRight = !pMask[idx + 1] || x >= px1 - 1;
        let c = 5;
        if (isBot) c = 3;
        else if (isRight) c = 4;
        grid[idx] = c;
      }
    }

    // 2. Classic glove wrist cuff at bottom with crisp blue-slate accent stripe
    const cuffY0 = py1 - 2;
    const cuffY1 = cuffY0 + 9;
    const cuffX0 = cx - 8;
    const cuffX1 = cx + 9;
    for (let y = cuffY0; y <= cuffY1; y++) {
      for (let x = cuffX0; x <= cuffX1; x++) {
        if (!inRoundRect(x, y, cuffX0, cuffY0, cuffX1, cuffY1, 3)) continue;
        let c = 5;
        if (y === cuffY0) c = 1;
        else if (y === cuffY1 || y === cuffY1 - 1) c = 2;
        else if (y === cuffY0 + 2 || y === cuffY0 + 3) c = x < cx + 2 ? 7 : 6;
        else if (x >= cuffX1 - 2) c = 3;
        else if (x >= cuffX1 - 4) c = 4;
        grid[y * S + x] = c;
      }
    }

    // 3. Four fingers smoothly curling from splayed open -> tucked grabbing knuckles!
    const fingers = [
      // index, middle, ring, pinky
      { bx: -7.5, by: -5, txOpen: -11.5, tyOpen: -22, txCurl: -6.5, tyCurl: -11.5, r: 3.1 },
      { bx: -2.0, by: -6, txOpen: -2.5,  tyOpen: -26, txCurl: -1.5, tyCurl: -12.5, r: 3.3 },
      { bx: 3.8,  by: -6, txOpen: 5.8,   tyOpen: -24, txCurl: 3.5,  tyCurl: -12.0, r: 3.2 },
      { bx: 9.0,  by: -4, txOpen: 13.5,  tyOpen: -19, txCurl: 8.2,  tyCurl: -10.0, r: 2.8 },
    ];

    for (const f of fingers) {
      const baseX = cx + f.bx;
      const baseY = cy + f.by + curl * 3.0;
      const tipX = cx + lerp(f.txOpen, f.txCurl, curl);
      const tipY = cy + lerp(f.tyOpen, f.tyCurl, curl);
      // Slight rounded knuckle arch during curl
      capsule(baseX, baseY, tipX, tipY, f.r, f.r * (0.86 + 0.14 * curl), true);
      if (curl > 0.35) {
        // Extra crisp folded fingertip tuck shadow across front palm
        capsule(tipX, tipY, tipX, tipY + 4.5 * curl, f.r * 0.92, f.r * 0.85, true);
      }
    }

    // 4. Thumb on left side folding inward over palm when grabbing
    const thBaseX = cx - 9;
    const thBaseY = cy + 6;
    const thTipX = cx + lerp(-18.5, -10.5, curl);
    const thTipY = cy + lerp(-4.5, -2.5, curl);
    capsule(thBaseX, thBaseY, thTipX, thTipY, 3.6, 3.0, true);

    // 5. Classic 3 crisp vertical glove seam lines on back of hand
    for (const dx of [-3, 1, 5]) {
      const sy0 = py0 + 6 + Math.round(curl * 3);
      const sy1 = py1 - 5;
      for (let y = sy0; y <= sy1; y++) {
        setPx(cx + dx, y, y === sy1 ? 3 : 2);
      }
    }

    // 6. Crisp 1px chromatic dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return handpan_16bit;
},
function(){
const cornerradius_16bit = (() => {
  // 角の丸み　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 22, 42],      // 1: K crisp dark navy outline
    // Thick zoomed-in blue corner frame
    [18, 52, 134],     // 2: blue 3D underside/inner lip shadow
    [28, 98, 208],     // 3: blue shaded mid
    [52, 154, 248],    // 4: blue vivid electric face
    [126, 212, 255],   // 5: blue sky-blue top-left highlight bevel
    [216, 246, 255],   // 6: blue crisp glossy curve glint
    // Subtle cyan dashed guide connecting knob to corner center
    [88, 152, 224],    // 7: guide dot mid blue
    [164, 214, 255],   // 8: guide dot pale highlight
    // Small white circular corner-radius handle knob
    [142, 162, 194],   // 9: knob shaded rim
    [224, 236, 248],   // 10: knob soft white
    [255, 255, 255],   // 11: knob pure bright white
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function smoothStep(x) {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  }

  // Signed distance to a thick rounded L-corner extending right & down from (x0,y0)
  function inCornerBand(px, py, x0, y0, x1, y1, rOut, thick) {
    if (px < x0 || px > x1 || py < y0 || py > y1) return false;
    // Outer boundary of upper-left corner quarter-circle
    const cOutX = x0 + rOut;
    const cOutY = y0 + rOut;
    if (px < cOutX && py < cOutY) {
      if (Math.hypot(px - cOutX, py - cOutY) > rOut) return false;
    }
    // Inner cutout boundary of the L-corner stroke
    const rIn = Math.max(1.5, rOut - thick);
    const ix0 = x0 + thick;
    const iy0 = y0 + thick;
    if (px >= ix0 && py >= iy0) {
      const cInX = ix0 + rIn;
      const cInY = iy0 + rIn;
      if (px >= cInX || py >= cInY) return false;
      if (Math.hypot(px - cInX, py - cInY) < rIn) return false;
    }
    return true;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Cycle:
    // t=0..7: sharp 90° right-angle corner (r=2.5), knob tucked up-left!
    // t=7..21: knob pulls down-right smoothly rounding corner into smooth arc (r=34)!
    // t=21..30: holds rounded smoothly with subtle sheen!
    // t=30..44: knob slides back up-left restoring sharp right angle!
    // t=44..47: rest
    let roundAmt = 0;
    let sheen = -20;

    if (t < 7) {
      roundAmt = 0;
    } else if (t < 21) {
      roundAmt = smoothStep((t - 7) / 14);
      sheen = roundAmt * 40;
    } else if (t < 30) {
      roundAmt = 1.0;
      sheen = 20 + (t - 21) * 3;
    } else if (t < 44) {
      roundAmt = 1.0 - smoothStep((t - 30) / 14);
    } else {
      roundAmt = 0;
    }

    const x0 = 10, y0 = 10;
    const x1 = 57, y1 = 57;
    const thick = 9.5;
    const rOut = 2.0 + roundAmt * 33.0; // sharp 90° -> generous smooth quarter-circle arc!

    // 1. Thick zoomed-in blue upper-left corner stroke
    const bMask = new Uint8Array(S * S);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (inCornerBand(x, y, x0, y0, x1, y1, rOut, thick)) {
          bMask[y * S + x] = 1;
        }
      }
    }

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * S + x;
        if (!bMask[idx]) continue;
        const isTop = !bMask[idx - S];
        const isLeft = !bMask[idx - 1];
        const isBot = !bMask[idx + S] || (!bMask[idx + 2 * S] && y > 18);
        const isRight = !bMask[idx + 1];

        let c = 4;
        if (isBot && y > 16) c = 2;
        else if (isRight && x > 48) c = 3;
        else if (isTop || isLeft) c = 5;
        // Highlight inner curved lip subtly for crisp 3D thickness
        const distFromOuter = (x - x0) + (y - y0);
        if (distFromOuter < rOut * 0.9 && !isBot && !isRight && c === 4 && (y === y0 + 1 || x === x0 + 1)) {
          c = 5;
        }
        // Moving glossy glint sweeping over rounded corner arc
        if (roundAmt > 0.2 && Math.abs((x - y) - (sheen - 20)) < 3.5 && (isTop || isLeft || distFromOuter < 38)) {
          c = (isTop || isLeft) ? 6 : 5;
        }
        grid[idx] = c;
      }
    }

    // 2. Subtle faint cyan dashed diagonal tether to the knob
    const kX = Math.round(31 + roundAmt * 15);
    const kY = Math.round(31 + roundAmt * 15);
    const cDiagX = x0 + Math.round(rOut * 0.29) + 5;
    const cDiagY = y0 + Math.round(rOut * 0.29) + 5;
    const dSteps = 6;
    for (let i = 1; i < dSteps; i++) {
      const u = i / dSteps;
      const dx = Math.round(cDiagX + (kX - cDiagX) * u);
      const dy = Math.round(cDiagY + (kY - cDiagY) * u);
      if (grid[dy * S + dx] === 0 && (i % 2 === 1)) {
        grid[dy * S + dx] = 8;
        grid[(dy + 1) * S + dx] = 7;
      }
    }

    // 3. Small crisp white circular handle knob inside the corner
    const knobR = 5.4 + Math.sin(roundAmt * Math.PI) * 0.6;
    const ri = Math.ceil(knobR + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > knobR && d <= knobR + 1.1) {
          grid[(kY + dy) * S + (kX + dx)] = 1;
        }
      }
    }
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > knobR) continue;
        const sun = -(dx * 0.45 + dy * 0.65) / knobR;
        let c = 10;
        if (sun > 0.15) c = 11;
        else if (sun < -0.35) c = 9;
        // Tiny blue center indicator dot matching blue frame theme
        if (d <= 1.8) c = 4;
        grid[(kY + dy) * S + (kX + dx)] = c;
      }
    }

    // 4. Crisp 1px chromatic dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cornerradius_16bit;
},
function(){
const passwordkeypad_16bit = (() => {
  // 暗証番号入力　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 14, 28],      // 1: K crisp dark navy outline
    // Dark navy rounded keypad casing
    [22, 28, 54],      // 2: body 3D deep underside lip
    [34, 44, 84],      // 3: body mid dark navy
    [56, 74, 126],     // 4: body top-left bevel
    [98, 124, 184],    // 5: body corner specular highlight
    // Upper horizontal recessed dark display slot
    [10, 16, 34],      // 6: display inner top shadow
    [16, 26, 52],      // 7: display base dark slate
    // Bright blank raised square keypad buttons (NO digits!)
    [76, 98, 146],     // 8: button 3D lower side lip
    [162, 184, 218],   // 9: button cool lower face / pressed dim
    [214, 228, 246],   // 10: button bright silver-blue mid
    [248, 252, 255],   // 11: button pure crisp top bevel
    // Pressed key highlight tint
    [92, 198, 252],    // 12: pressed key sky-cyan flash
    // Display slot LED dot indicator states
    [38, 56, 94],      // 13: unlit recessed dimple
    [36, 182, 118],    // 14: lit emerald halo
    [118, 246, 164],   // 15: lit bright mint glow
    [232, 255, 242],   // 16: lit pure white-mint core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // 4-key entry sequence (phase shifted slightly so frame=0 already shows 1 key pressed & 1st dot lit!)
    // Press sequence across 3x4 grid: key indices 4, 0, 8, 5
    const seqKeys = [4, 0, 8, 5];
    // Event times relative to loop:
    //   key 0 presses t=0..5 -> dot 1 ON from t=0..39
    //   key 1 presses t=8..13 -> dot 2 ON from t=9..39
    //   key 2 presses t=16..21 -> dot 3 ON from t=17..39
    //   key 3 presses t=24..29 -> dot 4 ON from t=25..39
    //   t=32..38: all 4 dots flash brightly!
    //   t=39..47: dots clear off cleanly before looping!
    let pressedIdx = -1;
    let dotsLit = 0;
    let flashAll = false;

    const pressWindows = [
      [0, 5, 0],
      [8, 13, 1],
      [16, 21, 2],
      [24, 29, 3],
    ];
    for (const [s, e, idx] of pressWindows) {
      if (t >= s && t <= e) pressedIdx = seqKeys[idx];
      if (t >= s + 1 && t < 39) dotsLit = Math.max(dotsLit, idx + 1);
    }
    if (t >= 32 && t <= 38) flashAll = true;
    if (t >= 39) dotsLit = 0;

    // 1. Dark-navy rounded keypad body (x=13..54, y=7..60, 42x54px, r=6)
    const x0 = 13, y0 = 7, x1 = 54, y1 = 60;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, 6)) continue;
        let c = 3;
        if (y === y0 || y === y0 + 1) c = 4;
        if (y === y0 && x >= 19 && x <= 48) c = 5;
        if (x === x0) c = 4;
        if (y >= y1 - 3) c = 2;
        if (y === y1 - 4 && x >= 18 && x <= 49) c = 4;
        if (x === x1 && y > 13) c = 2;
        grid[y * S + x] = c;
      }
    }

    // 2. Upper horizontal recessed display slot (x=18..49, y=12..20, r=2)
    for (let y = 12; y <= 20; y++) {
      for (let x = 18; x <= 49; x++) {
        if (!inRoundRect(x, y, 18, 12, 49, 20, 2)) continue;
        grid[y * S + x] = (y <= 13 || x <= 19) ? 6 : 7;
      }
    }
    // Thin crisp dark outline around recessed slot
    for (let x = 19; x <= 48; x++) {
      grid[11 * S + x] = 1;
      grid[21 * S + x] = 4;
    }

    // Four circular dot indicators inside horizontal display slot
    const dotXs = [23, 30, 37, 44];
    const dotY = 16;
    for (let i = 0; i < 4; i++) {
      const lit = i < dotsLit;
      const dxC = dotXs[i];
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 2.3) continue;
          let c = 13;
          if (lit) {
            if (flashAll) c = d <= 1.5 ? 16 : 15;
            else if (d <= 0.9) c = 16;
            else if (d <= 1.7) c = 15;
            else c = 14;
          }
          grid[(dotY + dy) * S + (dxC + dx)] = c;
        }
      }
    }

    // 3. 3x4 grid of small bright raised blank square buttons (NO numbers!)
    // Inner area x=18..49 (32px wide): 3 cols x 8px + 2 gaps x 4px = 32px -> [18..25, 30..37, 42..49]
    // Vertically y=25..54 (30px tall): 4 rows x 6px + 3 gaps x 2px = 30px -> [25, 33, 41, 49]
    const colXs = [18, 30, 42];
    const rowYs = [25, 33, 41, 49];
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 3; col++) {
        const kIdx = r * 3 + col;
        const pressed = kIdx === pressedIdx;
        const bx0 = colXs[col];
        const bx1 = bx0 + 7;
        const by0 = rowYs[r];
        const by1 = by0 + 5;

        // Recessed dark socket behind keycap
        for (let y = by0; y <= by1; y++) {
          for (let x = bx0; x <= bx1; x++) {
            grid[y * S + x] = 1;
          }
        }

        // Top cap sinks downward by 2px when pressed!
        const sink = pressed ? 2 : 0;
        const cy0 = by0 + sink;
        const cy1 = by1;
        for (let y = cy0; y <= cy1; y++) {
          for (let x = bx0; x <= bx1; x++) {
            const isBot = y === cy1;
            const isLip = !pressed && y === cy1 - 1;
            const isTop = y === cy0;
            let c = pressed ? 12 : 10;
            if (isBot) c = pressed ? 8 : 8;
            else if (isLip) c = 9;
            else if (isTop) c = pressed ? 11 : 11;
            grid[y * S + x] = c;
          }
        }
        // Subtle 1px highlight notch at upper-left corner of keycap
        if (!pressed) {
          grid[(cy0) * S + bx0] = 11;
          grid[(cy0 + 1) * S + bx0] = 11;
        }
      }
    }

    // 4. Crisp 1px chromatic dark outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }

    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return passwordkeypad_16bit;
}
]);
