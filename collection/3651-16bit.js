window.pixelBatch("3651-16bit",[
function(){
const hooparcade_16bit = (() => {
  const S = 74;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [30, 22, 46],     // 1 outline
    [138, 24, 42],    // 2 red deep
    [214, 44, 54],    // 3 red mid
    [255, 114, 108],  // 4 red light
    [40, 48, 84],     // 5 navy body deep
    [62, 76, 124],    // 6 navy body mid
    [98, 118, 172],   // 7 navy body light
    [164, 174, 196],  // 8 board cool shade
    [224, 230, 242],  // 9 board white mid
    [255, 255, 255],  // 10 pure white / net / glint
    [186, 84, 20],    // 11 orange deep
    [244, 134, 34],   // 12 orange mid
    [255, 194, 88],   // 13 orange highlight
    [92, 102, 134],   // 14 cage wire
    [255, 236, 124],  // 15 bulb glow gold
    [22, 26, 44],     // 16 interior shadow
    [194, 204, 222],  // 17 net shade
    [76, 52, 68],     // 18 floor chute dark
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function line(buf, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      px(buf, x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  function stampPart(outlineC) {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!tmp[i]) continue;
        main[i] = tmp[i];
      }
    }
    if (!outlineC) { tmp.fill(0); return; }
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) {
          main[i] = outlineC;
        }
      }
    }
    tmp.fill(0);
  }

  function paintPartFirst(outlineC) {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) {
          main[i] = outlineC;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawBall(cx, cy) {
    tmp.fill(0);
    const ix = Math.round(cx), iy = Math.round(cy);
    const r = 4;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 18) continue;
        let c = 12;
        if (dx + dy < -2) c = 13;
        else if (dx + dy > 2 || d > 13) c = 11;
        if (dx === -2 && dy === -2) c = 10;
        if (dy === 0 && Math.abs(dx) <= 3) c = 11;
        if (dx === 0 && Math.abs(dy) <= 3) c = 11;
        px(tmp, ix + dx, iy + dy, c);
      }
    }
    paintPartFirst(1);
  }

  function drawNet(sway, flare) {
    const topY = 30;
    const botY = 40;
    const strands = [-6, -3, 0, 3, 6];
    for (let s = 0; s < strands.length; s++) {
      const tx = 37 + strands[s];
      const bx = 37 + Math.round(strands[s] * (0.62 + flare * 0.25) + sway);
      line(main, tx, topY, bx, botY, s === 2 ? 10 : 17);
      if (s < strands.length - 1) {
        const tx2 = 37 + strands[s + 1];
        const bx2 = 37 + Math.round(strands[s + 1] * (0.62 + flare * 0.25) + sway);
        line(main, Math.round((tx + tx2) / 2), topY + 2, bx, botY - 2, 10);
        line(main, tx, topY + 2, Math.round((bx + bx2) / 2), botY - 2, 17);
      }
    }
    for (let r = 0; r < 3; r++) {
      const k = (r + 1) / 3.2;
      const y = Math.round(topY + k * (botY - topY));
      const xL = Math.round(37 - (6 - k * 2.2 + flare * 1.2) + sway * k);
      const xR = Math.round(37 + (6 - k * 2.2 + flare * 1.2) + sway * k);
      for (let x = xL; x <= xR; x += 2) px(main, x, y, r === 0 ? 10 : 17);
    }
  }

  function flush() {
    out.set(main);
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Cabinet base & back structure
    for (let y = 10; y <= 65; y++) {
      for (let x = 15; x <= 59; x++) {
        if (y === 10 && (x < 21 || x > 53)) continue;
        if (y === 11 && (x < 19 || x > 55)) continue;
        if (y < 43 && (x < 18 || x > 56)) continue;
        if (y >= 43) {
          const spread = Math.min(3, Math.floor((y - 43) / 6));
          if (x < 18 - spread || x > 56 + spread) continue;
        }
        let c = 6;
        if (y < 43) {
          if (x < 22 || x > 52) c = (x < 22) ? 3 : 2;
          else c = 16;
        } else if (y < 51) {
          c = (x < 20 || x > 54) ? 3 : 18;
          if (x >= 20 && x <= 54 && y >= 47) c = 5;
        } else {
          if (x < 20 || x > 54) c = (x < 20 ? 3 : 2);
          else if (y === 51 || y === 52) c = 4;
          else if (y >= 62) c = 5;
          else c = (y < 56 ? 6 : 5);
        }
        px(tmp, x, y, c);
      }
    }
    paintPartFirst(1);

    // Red top arch & marquee lights (no numbers/text)
    for (let y = 9; y <= 14; y++) {
      for (let x = 18; x <= 56; x++) {
        if (y === 9 && (x < 23 || x > 51)) continue;
        if (y === 10 && (x < 20 || x > 54)) continue;
        let c = y <= 10 ? 4 : y >= 13 ? 2 : 3;
        px(main, x, y, c);
      }
    }
    for (let i = 0; i < 5; i++) {
      const lx = 25 + i * 6;
      const lit = ((Math.floor(t / 3) + i) % 5 === 0) || (t >= 18 && t <= 22 && i % 2 === 0);
      rect(main, lx, 11, lx + 1, 12, lit ? 15 : 8);
      if (lit) px(main, lx, 11, 10);
    }

    // White backboard with red border frame
    rect(main, 23, 15, 51, 31, 1);
    rect(main, 24, 16, 50, 30, 3);
    rect(main, 26, 18, 48, 28, 9);
    rect(main, 26, 18, 48, 19, 10);
    rect(main, 26, 27, 48, 28, 8);
    // Inner red target square
    rect(main, 33, 22, 41, 27, 3);
    rect(main, 34, 23, 40, 26, 9);

    // Red cabinet side stripe accents & front return panel
    for (let y = 53; y <= 61; y++) {
      rect(main, 23, y, 51, y, y < 56 ? 16 : 5);
    }
    line(main, 21, 52, 53, 52, 10);
    rect(main, 23, 59, 51, 60, 3);
    rect(main, 23, 63, 51, 64, 3);
    // Subtle angled mesh side cages
    for (let y = 18; y <= 44; y += 4) {
      line(main, 18, y, 22, y + 3, 14);
      line(main, 56, y, 52, y + 3, 14);
    }
    // Side bevel highlights
    line(main, 19, 16, 19, 41, 4);
    line(main, 17, 44, 17, 63, 4);
    line(main, 55, 16, 55, 41, 2);
    line(main, 57, 44, 57, 63, 2);

    // Ball trajectory (0..18 arc up into hoop, 19..26 drop through net, 27..35 roll forward on chute)
    let bx = 26, by = 52, ballBehindRim = false, ballInFrontChute = true;
    let netSway = 0, netFlare = 0;

    if (t <= 15) {
      const u = t / 15;
      bx = 26 + u * 11;
      by = 53 - 4 * u * (1 - u) * 34 - u * 27;
      ballBehindRim = false;
      ballInFrontChute = u < 0.35;
    } else if (t <= 23) {
      const u = (t - 15) / 8;
      bx = 37 + Math.sin(u * Math.PI) * 1;
      by = 26 + u * 22;
      ballBehindRim = true;
      ballInFrontChute = false;
      netFlare = Math.sin(u * Math.PI) * 1.6;
      netSway = Math.sin(u * Math.PI * 2.2) * 2.2;
    } else {
      const u = (t - 23) / 13;
      bx = 37 - u * 11;
      by = 48 + u * 5 - Math.abs(Math.sin(u * Math.PI * 2)) * 1.5;
      ballBehindRim = false;
      ballInFrontChute = true;
      netSway = Math.exp(-u * 3.5) * Math.sin(u * Math.PI * 4) * 2.0;
    }

    // Back half of hoop rim
    rect(main, 30, 27, 44, 28, 2);
    rect(main, 33, 26, 41, 27, 3);

    // If ball is passing through rim/net, draw ball behind front rim + net strands
    if (ballBehindRim) {
      drawBall(bx, by);
    }

    // Net with sway
    drawNet(netSway, netFlare);

    // Front half of hoop rim
    rect(main, 30, 28, 44, 29, 1);
    rect(main, 31, 28, 43, 29, 3);
    rect(main, 32, 28, 42, 28, 4);

    // Return ramp front lip
    rect(main, 19, 44, 55, 45, 7);
    line(main, 20, 44, 54, 44, 9);
    // Decorative red return chute arch lip
    rect(main, 23, 46, 51, 50, 18);
    rect(main, 22, 46, 23, 51, 3);
    rect(main, 51, 46, 52, 51, 3);

    // Front metal wire rail posts
    line(main, 18, 42, 18, 48, 14);
    line(main, 56, 42, 56, 48, 14);

    // Draw ball if in front arc or on chute
    if (!ballBehindRim) {
      drawBall(bx, by);
    }

    // Subtle sparkle on backboard when ball goes through!
    if (t >= 16 && t <= 20) {
      px(main, 31, 20, 15);
      px(main, 43, 20, 15);
      if (t === 17 || t === 18) {
        px(main, 37, 19, 10);
        px(main, 36, 20, 15);
        px(main, 38, 20, 15);
      }
    }

    // Chute shadow if ball on bottom ramp
    if (ballInFrontChute && by > 46) {
      rect(main, Math.round(bx) - 3, 55, Math.round(bx) + 3, 55, 16);
    }

    flush();
    return canvas;
  };
})();
return hooparcade_16bit;
},
function(){
const photobooth_16bit = (() => {
  const S = 74;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [38, 24, 48],     // 1 outline
    [194, 96, 128],   // 2 pink deep
    [244, 150, 178],  // 3 pink mid
    [255, 204, 218],  // 4 pink light
    [255, 238, 244],  // 5 pink highlight
    [176, 184, 208],  // 6 booth cream-blue shade
    [224, 230, 244],  // 7 booth white mid
    [250, 252, 255],  // 8 pure bright white
    [138, 152, 186],  // 9 curtain deep fold
    [196, 208, 232],  // 10 curtain mid fold
    [238, 244, 255],  // 11 curtain bright fold
    [38, 42, 68],     // 12 dark interior
    [76, 86, 126],    // 13 interior lit shade
    [255, 244, 184],  // 14 bulb warm glow
    [116, 182, 232],  // 15 screen cyan tint
    [186, 232, 255],  // 16 flash cyan-white
    [120, 74, 102],   // 17 base plinth dark
    [255, 130, 162],  // 18 rose stripe
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Double camera strobe flash!
    const flash1 = (t >= 9 && t <= 12) ? (t === 10 || t === 11 ? 2 : 1) : 0;
    const flash2 = (t >= 19 && t <= 22) ? (t === 20 || t === 21 ? 2 : 1) : 0;
    const flash = Math.max(flash1, flash2);

    // Outer silhouette: rounded pastel pink arch roof + solid cabinet body
    for (let y = 11; y <= 63; y++) {
      for (let x = 13; x <= 60; x++) {
        if (y < 24) {
          const dx = (x - 36.5) / 23.5;
          const dy = (y - 24) / 13.0;
          if (dx * dx + dy * dy > 1.0) continue;
        }
        let c = 3;
        if (y < 24) {
          // Rounded pink arch roof ribs
          const rib = Math.floor((x - 13) / 6) % 2;
          c = rib === 0 ? 4 : 3;
          if (y < 14 || x < 18) c = 5;
          if (x > 54 || y > 22) c = 2;
        } else if (y >= 60) {
          c = 17;
        } else if (x < 33) {
          // Left exterior print/display panel face
          c = (x < 16) ? 6 : 7;
          if (y >= 26 && y <= 29) c = 18;
        } else {
          // Right side curtain booth wall edge
          c = (x > 57) ? 2 : 3;
        }
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Trim band directly beneath pink arch
    rect(main, 13, 24, 60, 26, 1);
    rect(main, 14, 24, 59, 25, 4);
    rect(main, 14, 25, 59, 25, 18);

    // Tiny marquee lights along arch rim
    for (let i = 0; i < 6; i++) {
      const a = Math.PI + 0.25 + i * ((Math.PI - 0.5) / 5);
      const lx = Math.round(36.5 + Math.cos(a) * 19.5);
      const ly = Math.round(23.5 + Math.sin(a) * 9.5);
      const lit = flash > 0 || ((Math.floor(t / 4) + i) % 3 === 0);
      px(main, lx, ly, lit ? 14 : 2);
      if (lit) px(main, lx, ly - 1, 8);
    }

    // Left panel details (no text): glossy blank display screen + photo exit slot
    rect(main, 16, 31, 29, 43, 1);
    rect(main, 17, 32, 28, 42, 4);
    rect(main, 19, 34, 26, 40, 15);
    rect(main, 19, 34, 25, 35, 16);
    px(main, 20, 35, 8);
    // Cute heart-free decorative round knobs
    rect(main, 18, 46, 20, 48, 2);
    px(main, 18, 46, 5);
    rect(main, 23, 46, 25, 48, 15);
    px(main, 23, 46, 8);
    // Print tray slot at lower left
    rect(main, 17, 52, 28, 57, 1);
    rect(main, 18, 53, 27, 56, 12);
    rect(main, 19, 55, 26, 56, 6);

    // Photo booth right interior opening behind curtain
    rect(main, 33, 27, 56, 59, 1);
    for (let y = 28; y <= 58; y++) {
      for (let x = 34; x <= 55; x++) {
        let c = 12;
        if (flash === 2) {
          c = (x >= 38 && x <= 51 && y >= 32 && y <= 52) ? 8 : 16;
        } else if (flash === 1) {
          c = (x >= 39 && x <= 50 && y >= 34 && y <= 50) ? 16 : 13;
        } else {
          // Dim interior booth back panel & tiny stool rim peek
          if (y < 33) c = 13;
          if (y >= 50 && x >= 44 && x <= 51) c = 13;
        }
        px(main, x, y, c);
      }
    }

    // Small internal camera lens glow dot visible through gap
    if (flash > 0) {
      rect(main, 47, 36, 51, 40, 8);
      // Crisp starburst lines across the opening gap
      rect(main, 49, 32, 49, 44, 8);
      rect(main, 43, 38, 55, 38, 8);
      if (flash === 2) {
        px(main, 45, 34, 8); px(main, 53, 34, 8);
        px(main, 45, 42, 8); px(main, 53, 42, 8);
      }
    }

    // Curtain rod
    rect(main, 33, 27, 56, 28, 6);
    rect(main, 33, 27, 56, 27, 8);

    // White hanging pleated curtain covering left ~60% of booth opening, swaying gently at hem!
    const hemSway = Math.round(Math.sin(t * Math.PI * 2 / N) * 1.4 + (flash === 2 ? -1 : 0));
    for (let y = 29; y <= 58; y++) {
      const k = (y - 29) / 29;
      const sway = Math.round(hemSway * k * k);
      const rightEdge = 46 - Math.round(k * 1.5) + sway;
      for (let x = 34; x <= rightEdge; x++) {
        // Vertical pleated wave shading
        const p = (x - 34 + Math.round(sway * 0.5)) % 4;
        let c = p === 0 ? 9 : p === 3 ? 11 : 10;
        if (flash === 2 && x >= rightEdge - 4) c = 8;
        else if (flash === 1 && x >= rightEdge - 2) c = 11;
        if (y === 58) c = 9;
        px(main, x, y, c);
      }
      px(main, rightEdge + 1, y, 1);
    }

    // Second narrow tucked curtain edge on far right side for cozy framing
    for (let y = 29; y <= 58; y++) {
      const k = (y - 29) / 29;
      const sway = Math.round(-hemSway * 0.4 * k * k);
      const leftEdge = 53 + sway;
      for (let x = leftEdge; x <= 55; x++) {
        let c = (x === leftEdge) ? (flash > 0 ? 8 : 11) : 10;
        if (x === 55) c = 9;
        px(main, x, y, c);
      }
      px(main, leftEdge - 1, y, 1);
    }

    // Bottom plinth highlight & base feet
    rect(main, 14, 60, 59, 60, 6);
    rect(main, 16, 61, 57, 62, 17);
    rect(main, 14, 63, 21, 63, 1);
    rect(main, 52, 63, 59, 63, 1);

    // Subtle flash rays peeking straight out from curtain edge during peak strobe
    if (flash === 2) {
      px(main, 57, 36, 8); px(main, 58, 35, 16);
      px(main, 57, 42, 8); px(main, 58, 43, 16);
      px(main, 57, 39, 8); px(main, 59, 39, 8);
    }

    flush();
    return canvas;
  };
})();
return photobooth_16bit;
},
function(){
const prizewheel_16bit = (() => {
  const S = 74;
  const N = 30;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [30, 22, 46],     // 1 outline
    [164, 172, 198],  // 2 white stand deep
    [214, 222, 240],  // 3 white stand mid
    [252, 253, 255],  // 4 pure white
    [206, 38, 52],    // 5 red wedge
    [244, 88, 92],    // 6 red light
    [242, 194, 34],   // 7 yellow wedge
    [255, 238, 122],  // 8 yellow light
    [40, 172, 88],    // 9 green wedge
    [110, 224, 134],  // 10 green light
    [42, 122, 224],   // 11 blue wedge
    [114, 188, 255],  // 12 blue light
    [142, 68, 198],   // 13 purple wedge
    [202, 132, 244],  // 14 purple light
    [186, 122, 28],   // 15 brass gold deep
    [246, 188, 56],   // 16 brass gold mid
    [255, 234, 140],  // 17 brass highlight
    [138, 22, 36],    // 18 pointer red deep
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function line(buf, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      px(buf, x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  function thickLine(buf, x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const cx = x0 + (x1 - x0) * k;
      const cy = y0 + (y1 - y0) * k;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.5) px(buf, cx + dx, cy + dy, c);
        }
      }
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const wedgeBase = [5, 7, 9, 11, 13];
  const wedgeLight = [6, 8, 10, 12, 14];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    const cx = 37, cy = 33, R = 21;
    // Spin smoothly clockwise: 1 full slice-pair cycle per 30 frames (2 full wedges per 30 frames -> seamless loop with 10 wedges!)
    const wedges = 10;
    const angleOff = (t / N) * (Math.PI * 2 / 5) * 5; // exact full rotation per 30 frames!

    // White sturdy stand legs + wide base plate behind wheel
    thickLine(tmp, 37, 37, 20, 62, 2.2, 3);
    thickLine(tmp, 37, 37, 54, 62, 2.2, 2);
    // Horizontal brace bar
    for (let y = 55; y <= 57; y++) {
      for (let x = 23; x <= 51; x++) px(tmp, x, y, y === 55 ? 4 : 3);
    }
    // Wide foot bar
    for (let y = 61; y <= 65; y++) {
      for (let x = 15; x <= 59; x++) {
        let c = y === 61 ? 4 : y === 65 ? 2 : 3;
        if (x < 18 || x > 56) c = y === 61 ? 3 : 2;
        px(tmp, x, y, c);
      }
    }
    // Top mounting post behind pointer
    for (let y = 9; y <= 14; y++) {
      for (let x = 34; x <= 40; x++) px(tmp, x, y, x < 37 ? 4 : 2);
    }
    commitOutline();

    // Inner leg shadow highlights
    line(main, 35, 50, 21, 61, 4);
    line(main, 39, 50, 53, 61, 2);

    // Wheel disk with radial wedges (red, yellow, green, blue, purple x2)
    for (let y = cy - R - 2; y <= cy + R + 2; y++) {
      for (let x = cx - R - 2; x <= cx + R + 2; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > R + 1.8) continue;
        if (d >= R - 1.3) {
          // Brass gold outer rim with crisp shading
          let c = (dx + dy < -5) ? 17 : (dx + dy > 10 ? 15 : 16);
          px(tmp, x, y, c);
          continue;
        }
        // Dark separator line between outer rim & wheel face
        if (d >= R - 2.3) {
          px(tmp, x, y, 1);
          continue;
        }
        const rawA = Math.atan2(dy, dx) - angleOff;
        const a = ((rawA % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const wFloat = a / (Math.PI * 2) * wedges;
        const idx = Math.floor(wFloat) % wedges;
        const frac = wFloat - Math.floor(wFloat);
        const edgeDist = Math.min(frac, 1 - frac) * d * (Math.PI * 2 / wedges);
        if (edgeDist < 0.65 && d > 5) {
          px(tmp, x, y, 1);
          continue;
        }
        const ci = idx % 5;
        const lit = (d < R - 4 && (dx + dy < 2 || frac < 0.35));
        px(tmp, x, y, lit ? wedgeLight[ci] : wedgeBase[ci]);
      }
    }
    commitOutline();

    // Rotating silver/white pegs around rim border
    let topPegPhase = 1;
    for (let k = 0; k < wedges; k++) {
      const a = angleOff + k * (Math.PI * 2 / wedges);
      const pegX = Math.round(cx + Math.cos(a) * (R - 0.1));
      const pegY = Math.round(cy + Math.sin(a) * (R - 0.1));
      px(main, pegX, pegY, 4);
      px(main, pegX + 1, pegY, 2);
      // Detect peg crossing 12 o'clock (-PI/2) for lively pointer flick!
      const rel = (((a + Math.PI / 2) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const dTop = Math.min(rel, Math.PI * 2 - rel);
      if (dTop < topPegPhase) topPegPhase = dTop;
    }

    // Center golden hub cap
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.2) continue;
        let c = d > 4.2 ? 1 : (dx + dy < -2 ? 17 : dx + dy > 2 ? 15 : 16);
        if (dx === -2 && dy === -2) c = 4;
        px(main, cx + dx, cy + dy, c);
      }
    }

    // Top red triangular flapper pointer flicked rapidly by passing pegs!
    const flick = (t % 3 === 0) ? 2 : (t % 3 === 1 ? 1 : 0);
    for (let dy = 0; dy <= 9; dy++) {
      const half = Math.max(0, Math.round((1 - dy / 9) * 4));
      const tilt = Math.round(flick * (dy / 9) * 2.2);
      for (let dx = -half; dx <= half; dx++) {
        let c = dx < 0 ? 6 : dx > 1 ? 18 : 5;
        if (dy === 1 && dx === -1) c = 4;
        px(tmp, cx + dx + tilt, 7 + dy, c);
      }
    }
    commitOutline();
    // Brass pin rivet on top pointer
    px(main, cx, 9, 17);
    px(main, cx - 1, 9, 4);

    flush();
    return canvas;
  };
})();
return prizewheel_16bit;
},
function(){
const garapon_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 22, 34],     // 1 outline
    [110, 62, 32],    // 2 wood deep
    [164, 98, 48],    // 3 wood mid
    [214, 148, 82],   // 4 wood light
    [244, 198, 128],  // 5 wood highlight
    [82, 46, 26],     // 6 walnut dark trim
    [146, 158, 184],  // 7 silver deep
    [206, 214, 232],  // 8 silver mid
    [252, 254, 255],  // 9 pure white glint
    [186, 134, 34],   // 10 brass deep
    [246, 194, 62],   // 11 brass mid
    [255, 236, 146],  // 12 brass highlight
    [162, 24, 38],    // 13 red ball deep
    [234, 48, 56],    // 14 red ball mid
    [255, 132, 128],  // 15 red ball highlight
    [54, 34, 24],     // 16 slot hole interior
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function line(buf, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      px(buf, x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  function poly(buf, pts, c) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = Math.floor(p[1]);
      if (p[1] > maxY) maxY = Math.ceil(p[1]);
    }
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) px(buf, x, y, c);
      }
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawRedBall(cx, cy) {
    tmp.fill(0);
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 10) continue;
        let c = d > 6 && (dx + dy > 0) ? 13 : (dx + dy < -1 ? 15 : 14);
        if (dx === -1 && dy === -1) c = 9;
        px(tmp, ix + dx, iy + dy, c);
      }
    }
    commitOutline();
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Drum rotates one clean full revolution over frames 0..27, rests during ball drop 28..47
    const rot = t <= 27 ? (t / 27) * Math.PI * 2 : 0;
    const cx = 32, cy = 31, R = 17;

    // Back wooden stand leg behind drum
    for (let y = 26; y <= 55; y++) {
      const spread = (y - 26) * 0.25;
      rect(tmp, Math.round(14 - spread * 0.3), y, Math.round(21 + spread * 0.3), y, y < 30 ? 3 : 2);
      rect(tmp, Math.round(43 - spread * 0.3), y, Math.round(50 + spread * 0.3), y, 2);
    }
    commitOutline();

    // Base wooden tray platform (3/4 oblique perspective)
    for (let y = 50; y <= 63; y++) {
      const xL = y < 56 ? 13 : 13;
      const xR = y < 56 ? 55 : 55;
      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (y <= 51) c = 5;
        else if (y <= 55) c = (x < 20 || x > 48) ? 4 : 3;
        else if (y >= 61) c = 2;
        else c = 3;
        // Front recessed catch basin inside base
        if (y >= 54 && y <= 58 && x >= 22 && x <= 44) c = y === 54 ? 6 : 2;
        px(tmp, x, y, c);
      }
    }
    commitOutline();
    line(main, 14, 59, 54, 59, 4);
    line(main, 14, 51, 54, 51, 5);
    // Catch tray front brass rim plate
    rect(main, 23, 55, 43, 57, 16);
    line(main, 23, 58, 43, 58, 10);

    // Front wooden A-frame post supporting drum center axle (left side)
    poly(tmp, [[25, 29], [39, 29], [43, 52], [21, 52]], 3);
    commitOutline();

    // Hexagonal rotating wooden drum!
    const hex = [];
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3;
      hex.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]);
    }
    // Slight thickness rim bevel for 3D wood drum feel
    const hexBack = hex.map(p => [p[0] + 5, p[1] + 2]);
    for (let i = 0; i < 6; i++) {
      const a = hex[i], b = hex[(i + 1) % 6], c = hexBack[(i + 1) % 6], d = hexBack[i];
      const avgY = (a[1] + b[1]) / 2;
      poly(tmp, [a, b, c, d], avgY < cy - 3 ? 4 : avgY > cy + 4 ? 6 : 2);
    }
    commitOutline();

    // Front face of hexagon with crisp facet lighting + grain
    poly(tmp, hex, 3);
    commitOutline();
    // Wood grain & highlight wedge shading
    for (let i = 0; i < 6; i++) {
      const a = hex[i], b = hex[(i + 1) % 6];
      const ny = (a[1] + b[1]) * 0.5 - cy;
      const nx = (a[0] + b[0]) * 0.5 - cx;
      const shade = (nx + ny < -8) ? 5 : (nx + ny > 6 ? 2 : 4);
      poly(main, [[cx, cy], a, b], shade);
    }
    // Walnut seam border along inner edge of hexagon + corner brass studs
    for (let i = 0; i < 6; i++) {
      const a = hex[i], b = hex[(i + 1) % 6];
      line(main, Math.round(a[0]), Math.round(a[1]), Math.round(b[0]), Math.round(b[1]), 6);
    }
    // Subtle dark drop spout hole on one edge rotating with the drum!
    const holeA = rot + Math.PI / 2;
    const hx = Math.round(cx + Math.cos(holeA) * (R - 5));
    const hy = Math.round(cy + Math.sin(holeA) * (R - 5));
    rect(main, hx - 2, hy - 2, hx + 2, hy + 2, 16);
    px(main, hx, hy - 1, 1);

    // Center brass rim axle cap + rivets on hex corners
    for (let i = 0; i < 6; i++) {
      const rx = Math.round(cx + Math.cos(rot + i * Math.PI / 3) * (R - 2.5));
      const ry = Math.round(cy + Math.sin(rot + i * Math.PI / 3) * (R - 2.5));
      px(main, rx, ry, 12);
    }
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 17) continue;
        px(main, cx + dx, cy + dy, d > 11 ? 1 : (dx + dy < -2 ? 12 : dx + dy > 2 ? 10 : 11));
      }
    }

    // Small wooden drop chute under drum
    rect(tmp, 29, 46, 35, 51, 6);
    commitOutline();
    rect(main, 30, 47, 34, 51, 16);

    // Red lottery ball rolling out of the spout, bouncing into catch tray, returning cleanly
    if (t >= 26 && t <= 45) {
      let bx = 32, by = 48;
      if (t <= 32) {
        const u = (t - 26) / 6;
        bx = 32 + u * 5;
        by = 47 + u * u * 7;
      } else if (t <= 38) {
        const u = (t - 32) / 6;
        bx = 37 + u * 3;
        by = 54 - Math.sin(u * Math.PI) * 3.5;
      } else if (t <= 42) {
        bx = 40;
        by = 54;
      } else {
        const u = (t - 42) / 3;
        bx = 40 - u * 8;
        by = 54 - Math.sin(u * Math.PI) * 2.5;
      }
      drawRedBall(bx, by);
    }

    // Right-side wooden axle pillar + silver rotating crank handle!
    rect(tmp, 47, 30, 52, 51, 3);
    commitOutline();
    line(main, 48, 31, 48, 50, 4);
    line(main, 51, 31, 51, 50, 2);

    const crankAngle = rot + 0.5;
    const armX = Math.round(52 + Math.cos(crankAngle) * 7);
    const armY = Math.round(31 + Math.sin(crankAngle) * 9);
    // Silver axle arm
    line(tmp, 50, 30, armX, armY, 8);
    line(tmp, 50, 31, armX, armY + 1, 7);
    line(tmp, 50, 29, armX, armY - 1, 9);
    // Red/dark grip knob extending rightward
    rect(tmp, armX, armY - 1, armX + 4, armY + 1, 14);
    px(tmp, armX + 1, armY - 1, 15);
    px(tmp, armX + 4, armY + 1, 13);
    commitOutline();

    flush();
    return canvas;
  };
})();
return garapon_16bit;
},
function(){
const shootinggallery_16bit = (() => {
  const S = 74;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 20, 36],     // 1 outline
    [102, 56, 30],    // 2 wood deep
    [164, 98, 48],    // 3 wood mid
    [214, 146, 80],   // 4 wood light
    [244, 198, 132],  // 5 wood highlight
    [162, 24, 38],    // 6 red deep
    [232, 46, 56],    // 7 red mid
    [255, 118, 118],  // 8 red light
    [206, 214, 234],  // 9 white shade
    [252, 253, 255],  // 10 pure white
    [26, 78, 164],    // 11 blue deep
    [54, 138, 232],   // 12 blue mid
    [138, 206, 255],  // 13 blue light
    [214, 158, 28],   // 14 gold deep
    [252, 214, 70],   // 15 gold mid
    [255, 244, 156],  // 16 gold highlight
    [34, 30, 56],     // 17 interior dark back
    [52, 46, 82],     // 18 interior back plank
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawCan(cx, bottomY, deep, mid, light, tilt = 0) {
    tmp.fill(0);
    // tilt: 0 upright, 1 flat knocked backward onto shelf
    const h = Math.max(3, Math.round(13 * (1 - tilt * 0.72)));
    const w = 9;
    const x0 = cx - Math.floor(w / 2);
    const x1 = x0 + w - 1;
    const y0 = bottomY - h + 1;
    for (let y = y0; y <= bottomY; y++) {
      for (let x = x0; x <= x1; x++) {
        let c = mid;
        if (x === x0 || x === x0 + 1) c = light;
        else if (x >= x1 - 1) c = deep;
        if (y === y0) c = 9;
        // White label stripe band in center of can
        if (h >= 7 && y >= y0 + Math.floor(h * 0.36) && y <= y0 + Math.floor(h * 0.56)) {
          c = x >= x1 - 1 ? 9 : 10;
        }
        px(tmp, x, y, c);
      }
    }
    // Silver top rim
    if (tilt > 0.45) {
      rect(tmp, x0 + 1, y0, x1 - 1, y0 + 1, 9);
      px(tmp, x0 + 2, y0, 10);
    }
    commitOutline();
  }

  function drawBox(cx, bottomY, deep, mid, light) {
    tmp.fill(0);
    const x0 = cx - 5, x1 = cx + 4;
    const y0 = bottomY - 10, y1 = bottomY;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let c = mid;
        if (x <= x0 + 1 || y === y0) c = light;
        else if (x >= x1 - 1 || y === y1) c = deep;
        // Ribbon band cross
        if (x === cx || x === cx - 1 || y === y0 + 4) c = 15;
        px(tmp, x, y, c);
      }
    }
    // Cute ribbon bow top
    px(tmp, cx - 2, y0 - 1, 16);
    px(tmp, cx + 1, y0 - 1, 15);
    commitOutline();
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Main booth cabinet frame & dark interior plank back
    rect(tmp, 12, 16, 61, 61, 3);
    commitOutline();

    // Side wooden pillars
    rect(main, 12, 18, 16, 61, 3);
    rect(main, 13, 18, 14, 61, 4);
    rect(main, 57, 18, 61, 61, 2);
    rect(main, 58, 18, 59, 61, 3);

    // Dark planked interior wall
    for (let y = 20; y <= 57; y++) {
      for (let x = 17; x <= 56; x++) {
        px(main, x, y, (y % 7 === 0) ? 1 : (y % 2 === 0 ? 17 : 18));
      }
    }

    // Two thick wooden target shelves
    const shelves = [39, 57];
    for (const sy of shelves) {
      rect(main, 15, sy, 58, sy, 5);
      rect(main, 15, sy + 1, 58, sy + 2, 4);
      rect(main, 15, sy + 3, 58, sy + 4, 2);
      rect(main, 15, sy + 5, 58, sy + 5, 1);
    }
    // Lower skirt molding
    rect(main, 11, 61, 62, 62, 1);
    rect(main, 12, 60, 61, 61, 3);
    rect(main, 12, 60, 61, 60, 4);

    // Red-and-white striped scalloped festival awning on top
    for (let y = 10; y <= 23; y++) {
      const expand = Math.max(0, Math.min(4, Math.floor((y - 10) * 0.55)));
      const xL = 13 - expand, xR = 60 + expand;
      for (let x = xL; x <= xR; x++) {
        // Scalloped curved bottom edge!
        if (y >= 21) {
          const phase = ((x - 9) % 8);
          if (y === 23 && (phase === 0 || phase === 7)) continue;
          if (y === 22 && (phase === 0 || phase === 7)) continue;
        }
        const stripe = Math.floor((x - 9) / 8) % 2;
        let c;
        if (stripe === 0) {
          c = y <= 12 ? 8 : y >= 21 ? 6 : 7;
        } else {
          c = y <= 12 ? 10 : y >= 21 ? 9 : 10;
        }
        px(tmp, x, y, c);
      }
    }
    commitOutline();
    // Subtle dark awning drop shadow onto interior planks
    rect(main, 17, 24, 56, 25, 1);

    // Hero target tilt animation: central red can knocked backward, wobbles, springs back upright!
    let tilt = 0;
    let wobbleX = 0;
    let showPop = false;
    if (t >= 8 && t <= 12) {
      tilt = (t - 8) / 4;
      showPop = t <= 10;
    } else if (t > 12 && t <= 22) {
      tilt = 1 - Math.abs(Math.sin((t - 12) * Math.PI / 5)) * 0.22 * Math.exp(-(t - 12) * 0.22);
      wobbleX = Math.round(Math.sin((t - 12) * 2.4) * 1);
    } else if (t > 22 && t <= 30) {
      const u = (t - 22) / 8;
      tilt = 1 - u;
      tilt = tilt * tilt;
    } else if (t === 7) {
      wobbleX = -1;
    }

    // Top shelf targets: blue box (L), HERO RED CAN (C), yellow box (R)
    drawBox(24, 38, 11, 12, 13);
    drawCan(37 + wobbleX, 38, 6, 7, 8, tilt);
    drawBox(50, 38, 14, 15, 16);

    // Lower shelf targets: red can (L), blue box (C), gold can (R)
    drawCan(24, 56, 6, 7, 8, 0);
    drawBox(37, 56, 11, 12, 13);
    drawCan(50, 56, 14, 15, 16, 0);

    // Crisp white hit spark star right when central red can is struck!
    if (showPop) {
      const sx = 37, sy = 29;
      rect(main, sx - 1, sy - 1, sx + 1, sy + 1, 10);
      px(main, sx, sy - 3, 16); px(main, sx, sy - 2, 10);
      px(main, sx, sy + 2, 10); px(main, sx, sy + 3, 16);
      px(main, sx - 3, sy, 16); px(main, sx - 2, sy, 10);
      px(main, sx + 2, sy, 10); px(main, sx + 3, sy, 16);
      px(main, sx - 2, sy - 2, 10); px(main, sx + 2, sy - 2, 10);
    }

    flush();
    return canvas;
  };
})();
return shootinggallery_16bit;
},
function(){
const skee_ball_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 22, 42],     // 1 outline
    [136, 22, 38],    // 2 red deep
    [214, 46, 56],    // 3 red mid
    [255, 116, 110],  // 4 red highlight
    [122, 74, 34],    // 5 wood deep
    [182, 122, 58],   // 6 wood mid
    [226, 168, 92],   // 7 wood light
    [248, 212, 144],  // 8 wood sheen
    [40, 124, 214],   // 9 ring blue
    [248, 214, 62],   // 10 ring yellow
    [48, 178, 98],    // 11 ring green
    [186, 198, 220],  // 12 white ball shade
    [252, 253, 255],  // 13 pure white ball
    [40, 34, 58],     // 14 hole dark
    [255, 242, 138],  // 15 glow gold
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function poly(buf, pts, c) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = Math.floor(p[1]);
      if (p[1] > maxY) maxY = Math.ceil(p[1]);
    }
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) px(buf, x, y, c);
      }
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawWhiteBall(cx, cy, r = 3) {
    tmp.fill(0);
    const ix = Math.round(cx), iy = Math.round(cy);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = dx * dx + dy * dy;
        if (d > r * r + 1) continue;
        px(tmp, ix + dx, iy + dy, (dx + dy > 1.5) ? 12 : 13);
      }
    }
    commitOutline();
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Oblique angled skee-ball alley from bottom-left (front) toward top-right (target hood)!
    // Base red side cabinet body
    poly(tmp, [[8, 49], [28, 63], [64, 34], [64, 15], [44, 10], [8, 41]], 2);
    // Upright rear target cabinet side
    poly(tmp, [[35, 16], [53, 8], [64, 15], [64, 34], [46, 42]], 2);
    commitOutline();

    // Red outer trim housing around concentric target deck
    poly(main, [[36, 17], [53, 10], [63, 16], [63, 33], [46, 40], [36, 33]], 3);
    poly(main, [[38, 17], [53, 11], [61, 16], [53, 13]], 4);

    // Wood-grain slanted target ramp board with concentric colored scoring rings (tilted plane)
    const tx = 49, ty = 24;
    for (let y = 14; y <= 36; y++) {
      for (let x = 35; x <= 61; x++) {
        const dx = (x - tx) / 10.5;
        const dy = (y - ty) / 8.8;
        const r = Math.hypot(dx, dy);
        if (r > 1.15) continue;
        let c = 6;
        if (r > 1.02) c = 5;
        else if (r > 0.85) c = 9;
        else if (r > 0.68) c = 11;
        else if (r > 0.50) c = 10;
        else if (r > 0.30) c = 3;
        else c = 14;
        // Thin dark ring lines for crisp arcade readability
        if (Math.abs(r - 0.85) < 0.04 || Math.abs(r - 0.68) < 0.04 || Math.abs(r - 0.50) < 0.04 || Math.abs(r - 0.30) < 0.04) c = 1;
        px(main, x, y, c);
      }
    }
    // Pulsing gold glow around center red bullseye right when ball pops in!
    const scoreGlow = (t >= 23 && t <= 31);
    if (scoreGlow) {
      for (let y = ty - 5; y <= ty + 5; y++) {
        for (let x = tx - 5; x <= tx + 5; x++) {
          const r = Math.hypot((x - tx) / 4.8, (y - ty) / 4.2);
          if (r > 0.65 && r < 0.98 && ((x + y + t) & 1) === 0) px(main, x, y, 15);
        }
      }
    }

    // Long oblique wood-grain alley ramp leading up to target
    for (let s = 0; s <= 40; s++) {
      const u = s / 40;
      const xL = 11 + u * 27;
      const yL = 42 - u * 13;
      const xR = 26 + u * 24;
      const yR = 54 - u * 15;
      const steps = 16;
      for (let k = 0; k <= steps; k++) {
        const v = k / steps;
        const wx = xL + v * (xR - xL);
        const wy = yL + v * (yR - yL);
        // Alternating warm wood-grain planks along lane length
        let c = 6;
        if (v < 0.1 || v > 0.9) c = 5;
        else if (((Math.round(v * 7)) & 1) === 0) c = 7;
        if (u > 0.78 && u < 0.88) c = 8; // glossy jump lip sheen
        px(main, wx, wy, c);
        px(main, wx, wy + 1, c);
      }
    }

    // Raised glossy red bumper side walls flanking the wooden lane
    poly(main, [[9, 41], [37, 27], [38, 29], [10, 44]], 4);
    poly(main, [[9, 44], [37, 30], [37, 33], [9, 47]], 2);
    poly(main, [[27, 54], [51, 38], [52, 41], [28, 57]], 4);
    poly(main, [[28, 57], [52, 41], [52, 45], [28, 61]], 2);
    // Front red kickplate face
    poly(main, [[10, 44], [28, 57], [28, 62], [10, 49]], 3);
    poly(main, [[12, 48], [26, 58], [26, 60], [12, 50]], 14); // ball return chute slot
    // Subtle dark side seam
    for (let i = 0; i <= 18; i++) px(main, 10 + i, 44 + i * 0.72, 1);

    // Ball motion: rolls up wood lane -> hops in arc into center red ring -> returns down side rail
    let bx = 19, by = 46, br = 3;
    if (t <= 16) {
      const u = t / 16;
      bx = 19 + u * 23;
      by = 46 - u * 13;
      br = 3;
    } else if (t <= 26) {
      const u = (t - 16) / 10;
      bx = 42 + u * 7;
      by = 33 - u * 9 - Math.sin(u * Math.PI) * 9;
      br = u > 0.7 ? 2 : 3;
    } else if (t <= 32) {
      // Sunk into red bullseye! Brief crisp twinkle
      const u = (t - 26) / 6;
      if (u < 0.35) drawWhiteBall(49, 24, 2);
      if (t % 2 === 0) {
        px(main, 46, 21, 15); px(main, 52, 21, 15);
        px(main, 49, 19, 13);
      }
      bx = -10;
    } else {
      const u = (t - 32) / 15;
      bx = 46 - u * 27;
      by = 39 + u * 14 - Math.abs(Math.sin(u * Math.PI * 2)) * 2;
      br = 3;
    }

    if (bx > 0) drawWhiteBall(bx, by, br);

    flush();
    return canvas;
  };
})();
return skee_ball_16bit;
},
function(){
const balloondartbooth_16bit = (() => {
  const S = 72;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 18, 38],     // 1 outline
    [26, 36, 74],     // 2 navy board deep
    [40, 56, 108],    // 3 navy board mid
    [60, 82, 144],    // 4 navy board light
    [118, 68, 34],    // 5 wood frame deep
    [176, 108, 52],   // 6 wood frame mid
    [226, 162, 90],   // 7 wood frame light
    [172, 24, 42],    // 8 red deep
    [238, 54, 66],    // 9 red mid
    [255, 132, 132],  // 10 red light
    [206, 152, 20],   // 11 yellow deep
    [252, 212, 46],   // 12 yellow mid
    [255, 242, 132],  // 13 yellow light
    [28, 128, 198],   // 14 sky blue deep
    [68, 186, 248],   // 15 sky blue mid
    [154, 228, 255],  // 16 sky blue light
    [194, 74, 124],   // 17 pink deep
    [250, 132, 178],  // 18 pink mid
    [255, 196, 220],  // 19 pink light
    [255, 255, 255],  // 20 pure white specular / pop
    [248, 202, 76],   // 21 brass corner tack
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawBalloon(cx, cy, scale, deep, mid, light) {
    tmp.fill(0);
    const rx = 5.4 * scale;
    const ry = 6.2 * scale;
    if (rx < 1.2) return;
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 2; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const ex = dx / rx;
        const ey = (dy + (dy > 0 ? 0.25 : 0)) / ry;
        const d = ex * ex + ey * ey;
        if (d > 1.0) continue;
        let c = mid;
        if (dx + dy > rx * 0.45 || d > 0.72 && dy > 0) c = deep;
        else if (dx + dy < -rx * 0.35) c = light;
        if (Math.hypot(dx + rx * 0.38, dy + ry * 0.38) < Math.max(0.9, rx * 0.26)) c = 20;
        px(tmp, cx + dx, cy + dy, c);
      }
    }
    // Tied bottom knot
    if (scale > 0.45) {
      px(tmp, cx, cy + Math.round(ry) + 1, deep);
      px(tmp, cx - 1, cy + Math.round(ry) + 1, mid);
      px(tmp, cx + 1, cy + Math.round(ry) + 1, deep);
    }
    commitOutline();
  }

  function drawPop(cx, cy, age) {
    // Crisp jagged white starburst pop + scattered yellow shards!
    const rad = age === 0 ? 8 : age === 1 ? 10 : 7;
    if (age <= 1) {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + age * 0.15;
        const len = i % 2 === 0 ? rad : rad * 0.6;
        for (let s = 0; s <= len; s++) {
          px(main, cx + Math.cos(a) * s, cy + Math.sin(a) * s, s < len * 0.65 ? 20 : 13);
        }
      }
      if (age === 0) {
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (dx * dx + dy * dy <= 10) px(main, cx + dx, cy + dy, 20);
          }
        }
      }
    }
    // Small flying yellow shreds
    const dist = 4 + age * 2.1;
    const angles = [0.4, 1.3, 2.3, 3.6, 4.9, 5.7];
    for (let i = 0; i < angles.length; i++) {
      const a = angles[i];
      const sx = cx + Math.cos(a) * dist;
      const sy = cy + Math.sin(a) * dist + age * 0.6;
      px(main, sx, sy, i % 2 === 0 ? 12 : 13);
      if (age < 3) px(main, sx + 1, sy, 11);
    }
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 3x3 balloons color scheme (center is yellow!)
  const colors = [
    [8, 9, 10],    [14, 15, 16], [17, 18, 19],
    [17, 18, 19],  [11, 12, 13], [8, 9, 10],
    [14, 15, 16],  [8, 9, 10],   [17, 18, 19]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Chunky wooden outer frame with slight 3D depth lip at bottom/right
    rect(tmp, 9, 9, 62, 62, 6);
    commitOutline();

    // Wood frame bevel shading
    rect(main, 10, 10, 61, 12, 7);
    rect(main, 10, 10, 12, 61, 7);
    rect(main, 59, 11, 61, 61, 5);
    rect(main, 11, 59, 61, 61, 5);
    // Corner brass tacks
    px(main, 12, 12, 21); px(main, 59, 12, 21);
    px(main, 12, 59, 21); px(main, 59, 59, 21);

    // Deep navy wooden board interior with subtle plank lines
    rect(main, 14, 14, 57, 57, 1);
    for (let y = 15; y <= 56; y++) {
      for (let x = 15; x <= 56; x++) {
        let c = 3;
        if (y < 18 || x < 18) c = 4;
        else if (y > 53 || x > 53) c = 2;
        if (y % 14 === 0) c = 2;
        px(main, x, y, c);
      }
    }

    // Center balloon (index 4) swells -> pops into white starburst -> quickly regrows!
    let centerScale = 1.0;
    let popAge = -1;
    if (t >= 7 && t <= 11) {
      centerScale = 1.0 + (t - 7) * 0.06;
    } else if (t >= 12 && t <= 17) {
      centerScale = 0;
      popAge = t - 12;
    } else if (t >= 18 && t <= 22) {
      centerScale = 0;
    } else if (t >= 23 && t <= 29) {
      const u = (t - 23) / 6;
      centerScale = 0.25 + u * 0.82 - (u > 0.7 ? (u - 0.7) * 0.22 : 0);
    }

    const cols = [23, 36, 49];
    const rows = [23, 35, 47];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const idx = r * 3 + c;
        const [d, m, l] = colors[idx];
        const bob = Math.round(Math.sin((t / N) * Math.PI * 2 + idx * 0.8) * 0.65);
        const cx = cols[c], cy = rows[r] + bob;
        if (idx === 4) {
          // Small peg hole under center balloon
          px(main, 36, 35, 1);
          px(main, 35, 35, 2);
          if (centerScale > 0) drawBalloon(cx, cy, centerScale, d, m, l);
          else if (popAge >= 0) drawPop(36, 35, popAge);
        } else {
          drawBalloon(cx, cy, 0.94, d, m, l);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return balloondartbooth_16bit;
},
function(){
const teacupride_16bit = (() => {
  const S = 74;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [36, 22, 46],     // 1 outline
    [164, 174, 198],  // 2 white shade
    [224, 230, 244],  // 3 white mid
    [255, 255, 255],  // 4 pure white highlight
    [194, 72, 120],   // 5 pink deep
    [248, 126, 172],  // 6 pink flower mid
    [255, 194, 218],  // 7 pink light
    [194, 134, 24],   // 8 gold/yellow deep
    [248, 206, 52],   // 9 yellow mid
    [255, 242, 140],  // 10 yellow bright
    [76, 98, 168],    // 11 base turntable deep
    [122, 152, 222],  // 12 base turntable mid
    [186, 212, 255],  // 13 base turntable light
    [138, 148, 174],  // 14 inner bowl deep
    [206, 212, 228],  // 15 inner bowl mid
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    const spin = (t / N) * Math.PI * 2;
    const tilt = Math.sin(spin * 2) * 1.6;
    const cx = 37;
    const baseCy = 52;

    // Round rotating base floor turntable platform
    for (let y = 44; y <= 63; y++) {
      for (let x = 11; x <= 63; x++) {
        const dBot = Math.hypot((x - cx) / 25.5, (y - 54.5) / 8.5);
        const dTop = Math.hypot((x - cx) / 25.5, (y - 51.0) / 8.0);
        if (dBot <= 1.0 || dTop <= 1.0) {
          let c = dTop <= 1.0 ? 12 : 11;
          if (dTop <= 1.0 && dTop > 0.85) c = 9; // golden rim ring
          if (dTop <= 0.72) c = 13;
          if (dBot > 0.86 && y > 54) c = 11;
          px(tmp, x, y, c);
        }
      }
    }
    commitOutline();

    // Rotating edge glint lights on turntable rim
    for (let i = 0; i < 6; i++) {
      const a = spin + i * (Math.PI / 3);
      if (Math.sin(a) > -0.25) {
        const lx = Math.round(cx + Math.cos(a) * 23);
        const ly = Math.round(53 + Math.sin(a) * 6.5);
        px(main, lx, ly, i % 2 === 0 ? 10 : 7);
        px(main, lx, ly - 1, 4);
      }
    }

    // Back handle (if rotating behind cup)
    const handleA = spin + 0.3;
    const hCos = Math.cos(handleA), hSin = Math.sin(handleA);
    function drawHandle() {
      const hx = cx + hCos * 18.5;
      const hy = 35 + hSin * 2.5 + tilt * hCos * 0.5;
      const side = hCos >= 0 ? 1 : -1;
      for (let a = -Math.PI * 0.48; a <= Math.PI * 0.48; a += 0.14) {
        const ox = hx + Math.cos(a) * 6.5 * side;
        const oy = hy + Math.sin(a) * 8.5;
        for (let dy = -1.6; dy <= 1.6; dy++) {
          for (let dx = -1.6; dx <= 1.6; dx++) {
            if (dx * dx + dy * dy <= 2.6) {
              px(tmp, ox + dx, oy + dy, dy < 0 ? 7 : 6);
            }
          }
        }
      }
      commitOutline();
    }

    if (hSin < 0) drawHandle();

    // Cup plump rounded porcelain body with pink painted flowers scrolling around circumference!
    const topY = 23 + tilt * 0.3;
    const botY = 50;
    for (let y = Math.round(topY); y <= botY; y++) {
      const v = (y - topY) / (botY - topY); // 0 rim -> 1 base
      const hw = 19.5 * Math.sqrt(Math.max(0.18, 1 - Math.pow(v, 1.85) * 0.62));
      const tiltShift = Math.round(tilt * (0.5 - v));
      for (let x = Math.round(cx - hw) + tiltShift; x <= Math.round(cx + hw) + tiltShift; x++) {
        const nx = (x - (cx + tiltShift)) / Math.max(1, hw);
        let c = 3;
        if (nx < -0.35) c = 4;
        else if (nx > 0.45) c = 2;
        // Pink base saucer ring stripe
        if (v > 0.87) c = nx > 0.25 ? 5 : 6;
        else if (v < 0.08) c = nx > 0.35 ? 8 : 9; // golden rim lip
        // Scrolling pink flower motifs wrapped horizontally around cup body
        const theta = Math.asin(Math.max(-1, Math.min(1, nx))) + spin;
        const wrap = ((theta / (Math.PI * 2) * 5) % 1 + 1) % 1;
        if (v > 0.26 && v < 0.72) {
          const fu = (wrap - 0.5) * 1.0;
          const fv = (v - 0.49) / 0.23;
          const fd = Math.hypot(fu * 2.2, fv * 1.15);
          if (fd < 0.28) c = 9;
          else if (fd < 0.72) {
            const pAng = Math.atan2(fv, fu * 2.2);
            const petals = 0.56 + 0.16 * Math.cos(pAng * 5);
            if (fd < petals) c = nx > 0.4 ? 5 : 6;
          }
          // Tiny pink dot accent between flowers
          if (Math.abs(wrap - 0.05) < 0.06 && Math.abs(v - 0.52) < 0.06) c = 7;
        }
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Inner hollow oval opening of teacup
    const cupCx = cx + Math.round(tilt * 0.45);
    const rimY = Math.round(topY) + 1;
    for (let y = rimY - 7; y <= rimY + 7; y++) {
      for (let x = cupCx - 19; x <= cupCx + 19; x++) {
        const d = Math.hypot((x - cupCx) / 18.8, (y - rimY) / 6.2);
        if (d > 1.0) continue;
        if (d > 0.87) {
          px(main, x, y, y < rimY ? 10 : 9);
        } else if (d > 0.80) {
          px(main, x, y, 1);
        } else {
          px(main, x, y, y < rimY ? 14 : 15);
        }
      }
    }

    // Center steering pole + yellow round steering wheel spinning on top!
    rectPole();
    function rectPole() {
      for (let y = rimY - 8; y <= rimY + 1; y++) {
        px(main, cupCx - 1, y, 14);
        px(main, cupCx, y, 15);
        px(main, cupCx + 1, y, 14);
      }
      const wy = rimY - 8;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          const d = Math.hypot(dx / 6.8, dy / 2.6);
          if (d <= 1.0 && d >= 0.42) {
            px(tmp, cupCx + dx, wy + dy, dy < 0 ? 10 : 9);
          }
        }
      }
      // Rotating spokes on yellow wheel
      for (let i = 0; i < 3; i++) {
        const sa = spin * 2 + i * (Math.PI * 2 / 3);
        const ex = cupCx + Math.cos(sa) * 6;
        const ey = wy + Math.sin(sa) * 2.2;
        px(tmp, Math.round((cupCx + ex) / 2), Math.round((wy + ey) / 2), 8);
      }
      px(tmp, cupCx, wy, 10);
      commitOutline();
    }

    // Front handle if rotating in front
    if (hSin >= 0) drawHandle();

    // Rim glint sparkles chasing around the cup edge!
    const sparkA = spin + 1.1;
    const spx = Math.round(cupCx + Math.cos(sparkA) * 18);
    const spy = Math.round(rimY + Math.sin(sparkA) * 5.5);
    if (Math.sin(sparkA) > -0.3) {
      px(main, spx, spy, 4);
      px(main, spx - 1, spy, 10); px(main, spx + 1, spy, 10);
      px(main, spx, spy - 1, 10); px(main, spx, spy + 1, 10);
    }

    flush();
    return canvas;
  };
})();
return teacupride_16bit;
},
function(){
const pirateshipride_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 20, 38],     // 1 outline
    [134, 24, 38],    // 2 red tower deep
    [214, 46, 56],    // 3 red tower mid
    [255, 118, 110],  // 4 red tower light
    [94, 48, 24],     // 5 hull wood deep
    [152, 86, 40],    // 6 hull wood mid
    [206, 136, 68],   // 7 hull wood light
    [194, 134, 26],   // 8 gold trim deep
    [252, 204, 62],   // 9 gold trim mid
    [255, 242, 146],  // 10 gold highlight
    [164, 174, 198],  // 11 steel arm deep
    [224, 232, 246],  // 12 steel arm light
    [60, 68, 96],     // 13 base slate deep
    [96, 108, 146],   // 14 base slate mid
    [255, 255, 255],  // 15 pure white glint
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function thickLine(buf, x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const cx = x0 + (x1 - x0) * k;
      const cy = y0 + (y1 - y0) * k;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.4) px(buf, cx + dx, cy + dy, c);
        }
      }
    }
  }

  function line(buf, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      px(buf, x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  // Local ship bitmap helper (in local coords centered at pivot distance L=32 below axle)
  const L = 32;
  const pivX = 37, pivY = 17;

  function shipPixel(lx, ly) {
    // Chunky iconic brown wooden Viking ship hull with upturned prow & stern!
    const ax = Math.abs(lx);
    if (ax > 21) return 0;
    let topEdge = -4.5;
    if (ax > 11) {
      topEdge = -4.5 - Math.pow((ax - 11) / 10, 1.35) * 9.5;
    }
    let botEdge = 8.2 - Math.pow(ax / 21, 1.85) * 16.2;
    if (ly < topEdge || ly > botEdge) return 0;

    // Gold decorative prow/stern finials
    if (ax > 17.5) return ly < topEdge + 2.5 ? 10 : 9;
    // Upper railing rim (warm dark cream/gold gunwale)
    if (ly < topEdge + 1.8) return lx < 0 ? 10 : 9;
    // Dark seam directly under railing
    if (ly < topEdge + 2.8) return 5;
    // Deep shadow keel along underside
    if (ly > botEdge - 2.0) return 5;
    // Plank horizontal stripes
    if (Math.abs(ly - 1.0) < 0.7 || Math.abs(ly - 4.2) < 0.65) return 5;
    // Vertical hull rib dividers & gold shields along upper waist
    if (ax < 14 && Math.abs(ly + 0.5) < 1.3 && Math.abs((ax % 5.5) - 2.75) < 1.2) return 9;
    return ly < 2.2 ? 7 : 6;
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Smooth big pendulum arc! Tuned so ship stays well inside [4..69]
    const theta = 0.66 * Math.sin((t / N) * Math.PI * 2);
    const cosT = Math.cos(theta), sinT = Math.sin(theta);

    // Ground slate base platform
    for (let y = 58; y <= 63; y++) {
      for (let x = 13; x <= 61; x++) {
        px(tmp, x, y, y === 58 ? 14 : (y >= 62 ? 1 : 13));
      }
    }
    commitOutline();

    // Two rear red A-frame tower legs (slightly darker shade behind ship)
    thickLine(tmp, 37, 17, 18, 59, 1.8, 2);
    thickLine(tmp, 37, 17, 56, 59, 1.8, 2);
    commitOutline();

    // Steel suspension arm bars hanging from top hub down to ship deck
    const hLx = pivX + (-9) * cosT - (L - 3) * sinT;
    const hLy = pivY + (-9) * sinT + (L - 3) * cosT;
    const hRx = pivX + (9) * cosT - (L - 3) * sinT;
    const hRy = pivY + (9) * sinT + (L - 3) * cosT;
    line(tmp, pivX, pivY, hLx, hLy, 12);
    line(tmp, pivX + 1, pivY, hLx + 1, hLy, 11);
    line(tmp, pivX, pivY, hRx, hRy, 12);
    line(tmp, pivX - 1, pivY, hRx - 1, hRy, 11);
    // Horizontal cross-bar above ship deck
    const mLx = pivX + (-6) * cosT - 20 * sinT;
    const mLy = pivY + (-6) * sinT + 20 * cosT;
    const mRx = pivX + (6) * cosT - 20 * sinT;
    const mRy = pivY + (6) * sinT + 20 * cosT;
    line(tmp, mLx, mLy, mRx, mRy, 12);
    commitOutline();

    // Inverse-mapped crisp rotated wooden pirate ship!
    const shipCx = pivX - L * sinT;
    const shipCy = pivY + L * cosT;
    for (let y = Math.floor(shipCy - 24); y <= Math.ceil(shipCy + 24); y++) {
      for (let x = Math.floor(shipCx - 26); x <= Math.ceil(shipCx + 26); x++) {
        const dx = x - pivX, dy = y - pivY;
        const lx = dx * cosT + dy * sinT;
        const ly = -dx * sinT + dy * cosT - L;
        const c = shipPixel(lx, ly);
        if (c) px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Crisp foreground red A-frame tower front legs? Wait — place subtle small front gusset at top hub only so ship always reads super clearly!
    // Front top red cap beam & golden center hub wheel
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.0) continue;
        let c = d > 3.6 ? 3 : (dx + dy < -1 ? 10 : 9);
        if (dx === -1 && dy === -1) c = 15;
        px(tmp, pivX + dx, pivY + dy, c);
      }
    }
    commitOutline();
    // Little bright specular accents along red rear legs
    line(main, 33, 25, 19, 57, 4);
    line(main, 41, 25, 55, 57, 3);

    // Clean silhouette without stray motion dots
    flush();
    return canvas;
  };
})();
return pirateshipride_16bit;
},
function(){
const droptower_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 22, 46],     // 1 outline
    [164, 174, 198],  // 2 white lattice shade
    [224, 232, 246],  // 3 white lattice mid
    [255, 255, 255],  // 4 pure white highlight
    [142, 22, 38],    // 5 red deep
    [224, 46, 56],    // 6 red mid
    [255, 120, 114],  // 7 red light
    [194, 134, 22],   // 8 yellow seat deep
    [252, 206, 46],   // 9 yellow seat mid
    [255, 242, 136],  // 10 yellow seat highlight
    [42, 52, 86],     // 11 core rail dark
    [76, 92, 138],    // 12 core rail mid
    [136, 154, 196],  // 13 steel base highlight
    [122, 212, 255],  // 14 wind streak cyan-white
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function line(buf, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      px(buf, x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function flush() {
    for (let i = 0; i < S * S; i++) {
      const c = main[i], o = i * 4;
      if (!c) {
        data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0;
      } else {
        const p = PAL[c];
        data[o] = p[0]; data[o + 1] = p[1]; data[o + 2] = p[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    const cx = 37;

    // Platform base pedestal
    rect(tmp, 19, 60, 55, 65, 11);
    rect(tmp, 22, 57, 52, 60, 12);
    commitOutline();
    line(main, 23, 57, 51, 57, 13);
    line(main, 20, 60, 54, 60, 12);
    rect(main, 24, 62, 50, 63, 6);

    // Tall vertical lattice tower (red & white alternating steel segments)
    rect(tmp, 34, 15, 40, 58, 11);
    // Side vertical steel rails
    for (let y = 14; y <= 58; y++) {
      const seg = Math.floor((y - 14) / 7) % 2;
      const cL = seg === 0 ? 7 : 4;
      const cR = seg === 0 ? 5 : 2;
      const cM = seg === 0 ? 6 : 3;
      px(tmp, 30, y, cL); px(tmp, 31, y, cM);
      px(tmp, 43, y, cM); px(tmp, 44, y, cR);
      if ((y - 14) % 7 === 0) {
        rect(tmp, 30, y, 44, y, cM);
      }
    }
    // Crisp X cross-bracing inside each lattice bay
    for (let b = 0; b < 6; b++) {
      const y0 = 15 + b * 7;
      const c = b % 2 === 0 ? 6 : 3;
      line(tmp, 31, y0, 43, y0 + 6, c);
      line(tmp, 43, y0, 31, y0 + 6, c);
    }
    commitOutline();

    // Crown domed cap at top of tower with pulsing white/gold beacon tip
    for (let y = 7; y <= 14; y++) {
      const half = Math.round(y < 10 ? 3 + (y - 7) * 2 : 10 - (y - 10) * 0.5);
      for (let x = cx - half; x <= cx + half; x++) {
        const stripe = Math.floor((x - cx + 10) / 4) % 2;
        px(tmp, x, y, stripe === 0 ? (y < 10 ? 7 : 6) : (y < 10 ? 4 : 3));
      }
    }
    // Spire tip
    px(tmp, cx, 5, 10);
    px(tmp, cx, 6, 9);
    commitOutline();

    // Beacon glow at peak hold!
    const holdTop = (t >= 24 && t <= 31);
    if (holdTop && (t % 2 === 0)) {
      px(main, cx - 2, 5, 4); px(main, cx + 2, 5, 4);
      px(main, cx, 4, 4);
    }

    // Seat ring vertical motion: slow steady climb (0..23), pause at top (24..31), thrilling rapid drop (32..38), brake bounce (39..47)
    const botY = 53, topY = 20;
    let ringY = botY;
    let dropping = false;
    if (t <= 23) {
      ringY = botY - (t / 23) * (botY - topY);
    } else if (t <= 31) {
      ringY = topY;
    } else if (t <= 38) {
      const u = (t - 32) / 6;
      ringY = topY + u * u * (botY - topY);
      dropping = u > 0.25;
    } else {
      const u = (t - 38) / 9;
      ringY = botY - Math.sin(u * Math.PI) * 3.5 * (1 - u);
    }
    const ry = Math.round(ringY);

    // Speed wind streaks flashing upward behind dropping seat ring!
    if (dropping) {
      for (const sx of [21, 53]) {
        line(main, sx, Math.max(16, ry - 14), sx, ry - 4, 14);
        px(main, sx, Math.max(15, ry - 15), 4);
      }
      line(main, 26, Math.max(17, ry - 10), 26, ry - 2, 4);
      line(main, 48, Math.max(17, ry - 10), 48, ry - 2, 4);
    }

    // Yellow circular passenger seat ring wrapping the lattice column!
    // Back half subtle rim
    for (let dx = -15; dx <= 15; dx++) {
      const dy = Math.round(-Math.sqrt(Math.max(0, 1 - (dx / 15) ** 2)) * 2.5);
      if (Math.abs(dx) > 7) {
        px(tmp, cx + dx, ry + dy - 1, 8);
      }
    }
    commitOutline();

    // Main front thick yellow ring body + individual red safety cushion seats
    for (let y = ry - 2; y <= ry + 4; y++) {
      for (let x = cx - 17; x <= cx + 17; x++) {
        const dx = (x - cx) / 17.0;
        const dy = (y - (ry + 1)) / 3.8;
        if (dx * dx + dy * dy > 1.0) continue;
        let c = 9;
        if (y <= ry - 1 || x < cx - 10) c = 10;
        else if (y >= ry + 3 || x > cx + 10) c = 8;
        px(tmp, x, y, c);
      }
    }
    // 5 small vertical red harness seats along front arc
    for (const sx of [-11, -6, 0, 6, 11]) {
      rect(tmp, cx + sx - 1, ry - 3, cx + sx + 1, ry + 1, sx > 6 ? 5 : 6);
      px(tmp, cx + sx - 1, ry - 3, 7);
      px(tmp, cx + sx, ry + 1, 1);
    }
    commitOutline();

    // Bright specular shine dot on front of yellow ring
    px(main, cx - 9, ry + 2, 4);
    px(main, cx - 8, ry + 2, 10);

    flush();
    return canvas;
  };
})();
return droptower_16bit;
}
]);
