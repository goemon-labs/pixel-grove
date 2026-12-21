window.pixelBatch("2301-16bit",[
function(){
const aisparkle_16bit = (() => {
  // AIスパークル　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 18, 56],      // 1: deep indigo outline
    [54, 42, 148],     // 2: deep violet shadow
    [82, 68, 212],     // 3: blue-violet rich mid
    [110, 108, 246],   // 4: periwinkle glow
    [52, 152, 246],    // 5: bright azure mid
    [88, 206, 255],    // 6: vivid cyan highlight
    [168, 238, 255],   // 7: ice-cyan inner ridge
    [255, 255, 255],   // 8: pure white core flash
    [142, 118, 255],   // 9: violet highlight facet
    [34, 96, 198],     // 10: blue deep shadow facet
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function drawStar4(cx, cy, rx, ry, pinch, flash, tiltPhase) {
    const x0 = Math.max(2, Math.floor(cx - rx - 1));
    const x1 = Math.min(S - 3, Math.ceil(cx + rx + 1));
    const y0 = Math.max(2, Math.floor(cy - ry - 1));
    const y1 = Math.min(S - 3, Math.ceil(cy + ry + 1));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const ax = Math.abs(dx);
        const ay = Math.abs(dy);
        // Smooth concave 4-point astroid shape
        const d = Math.pow(ax, pinch) + Math.pow(ay, pinch);
        if (d > 1.0) continue;

        const r = Math.hypot(dx, dy);
        // Gradient from bottom-left blue-violet (0) to top-right cyan (1)
        const g = Math.max(0, Math.min(1, 0.5 + dx * 0.42 - dy * 0.48));
        // Bevel facet shading: 4 quadrant ridges for crisp 16bit gemstone look
        const sameSign = (dx >= 0) === (dy >= 0);
        const ridge = Math.min(ax, ay);
        const isTopLeftLit = dx + dy < 0.08;

        let c;
        if (r < 0.24 + flash * 0.14) {
          c = 8;
        } else if (d > 0.72) {
          // Outer beveled tips
          if (g > 0.62) c = isTopLeftLit ? 7 : 5;
          else if (g > 0.36) c = isTopLeftLit ? 6 : 10;
          else c = isTopLeftLit ? 9 : 2;
        } else if (sameSign) {
          // Light-catching / shadow-turning paired facets
          if (dx < 0 && dy < 0) c = g > 0.45 ? 7 : 9;
          else c = g > 0.55 ? 10 : 2;
        } else {
          // Upper-right & lower-left facets
          if (dy < 0) c = g > 0.48 ? 6 : 4;
          else c = g > 0.48 ? 5 : 3;
        }

        // Sharp ridge glint along horizontal/vertical axes
        if (ridge < 0.075 && r < 0.78) {
          if (dy <= 0 || dx <= 0) c = r < 0.48 ? 8 : 7;
          else c = Math.max(c, 5);
        }

        // Dynamic white twinkle flash expansion
        if (flash > 0.25 && r < 0.36 + flash * 0.22 && ridge < 0.12 + flash * 0.08) {
          c = 8;
        } else if (flash > 0.5 && d < 0.42) {
          c = r < 0.30 ? 8 : 7;
        } else if (flash > 0.65 && (ax < 0.09 || ay < 0.09) && r < 0.9) {
          c = 8;
        }

        // Slight color shimmer on diagonal small stars
        if (tiltPhase && c === 3 && flash > 0.2) c = 5;

        grid[y * S + x] = c;
      }
    }
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    grid.fill(0);

    // Big star gently breathes and flashes bright white
    const swell = 0.5 + 0.5 * Math.sin(u + 0.9);
    const bigFlash = Math.pow(Math.max(0, Math.sin(u * 2 + 0.7)), 3);
    const bigRx = 20.5 + swell * 2.3;
    const bigRy = 22.0 + swell * 2.5;

    // Two companion stars at upper-right alternate sparkling
    const s1Flash = Math.pow(Math.max(0, Math.cos(u * 2)), 2);
    const s2Flash = Math.pow(Math.max(0, -Math.cos(u * 2)), 2);

    const s1R = 8.4 + s1Flash * 2.2;
    const s2R = 5.4 + s2Flash * 1.9;

    // Tiny orbital glint pixels around main star peak flash (within safe bounds)
    if (bigFlash > 0.55) {
      grid[20 * S + 14] = 7;
      grid[54 * S + 41] = 6;
    }

    drawStar4(27.5, 38.5, bigRx, bigRy, 0.58, bigFlash, false);
    drawStar4(51.5, 22.5, s1R, s1R + 1.0, 0.56, s1Flash, true);
    drawStar4(43.0, 12.0, s2R, s2R + 0.8, 0.56, s2Flash, true);

    flushWithOutline();
    return canvas;
  };
})();
return aisparkle_16bit;
},
function(){
const aiagent_16bit = (() => {
  // AIエージェント　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 22, 46],      // 1: dark navy crisp outline
    // White glossy robot head shell
    [118, 138, 178],   // 2: shell deep cool underside
    [166, 186, 218],   // 3: shell mid shade
    [216, 228, 246],   // 4: shell soft white
    [244, 248, 255],   // 5: shell bright white
    [255, 255, 255],   // 6: pure white specular
    // Recessed dark visor
    [14, 22, 50],      // 7: visor deep top shadow
    [24, 38, 76],      // 8: visor base dark blue
    [40, 62, 112],     // 9: visor lower rim tint
    // Glowing cyan eyes
    [22, 136, 214],    // 10: eye outer glow blue
    [56, 206, 255],    // 11: eye vivid cyan
    [166, 246, 255],   // 12: eye bright ice-cyan
    // Floating blue halo ring
    [28, 86, 198],     // 13: halo back deep blue
    [48, 146, 248],    // 14: halo mid vivid blue
    [98, 210, 255],    // 15: halo bright cyan
    [212, 248, 255],   // 16: halo sheen / spark
    // Ear pod accent
    [34, 96, 192],     // 17: ear blue shadow
    [72, 168, 248],    // 18: ear blue light
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    grid.fill(0);

    // Subtle floating bob for head and independent gentler bob for halo
    const bob = Math.round(Math.sin(u) * 1.1);
    const hBob = Math.round(Math.sin(u + 0.6) * 0.9);
    const cx = 33.5;
    const headCy = 40 + bob;

    // 1. Floating blue halo ring above head (slowly rotating glowing bead)
    const haloCy = 13 + hBob;
    const hRx = 18.5, hRy = 5.2;
    const sparkAng = u + 2.2; // starts upper-left bright at frame 0
    for (let y = haloCy - 9; y <= haloCy + 9; y++) {
      for (let x = 11; x <= 56; x++) {
        const dx = (x - cx) / hRx;
        const dy = (y - haloCy) / hRy;
        const ell = Math.hypot(dx, dy);
        // Thick crisp elliptical torus ring
        if (ell < 0.72 || ell > 1.16) continue;
        const ang = Math.atan2(dy, dx);
        let dAng = Math.abs(ang - Math.atan2(Math.sin(sparkAng), Math.cos(sparkAng)));
        if (dAng > Math.PI) dAng = Math.PI * 2 - dAng;
        // Also secondary opposite glint for rotating ring feel
        let dAng2 = Math.abs(ang - Math.atan2(-Math.sin(sparkAng), -Math.cos(sparkAng)));
        if (dAng2 > Math.PI) dAng2 = Math.PI * 2 - dAng2;

        const front = dy > 0;
        let c = front ? 14 : 13;
        if (ell < 0.96 && front) c = 15;
        if (dAng < 0.42) c = 6;
        else if (dAng < 0.92) c = 16;
        else if (dAng < 1.4) c = 15;
        else if (dAng2 < 0.48) c = 15;

        grid[y * S + x] = c;
      }
    }

    // 2. Cute side ear pods behind head edges
    for (const side of [-1, 1]) {
      const ex0 = side < 0 ? 7 : 54;
      const ex1 = side < 0 ? 13 : 60;
      const ey0 = headCy - 5;
      const ey1 = headCy + 6;
      for (let y = ey0; y <= ey1; y++) {
        for (let x = ex0; x <= ex1; x++) {
          if (!inRoundRect(x, y, ex0, ey0, ex1, ey1, 2)) continue;
          let c = y < headCy ? 18 : 17;
          if (y === ey0 + 1 && side < 0) c = 15;
          if (y >= ey1 - 1) c = 13;
          grid[y * S + x] = c;
        }
      }
    }

    // 3. Round sculpted white robot head (pill-sphere)
    const rx = 22.0, ry = 18.2;
    for (let y = headCy - 20; y <= headCy + 20; y++) {
      for (let x = 10; x <= 57; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - headCy) / ry;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        // Upper-left lighting
        const lit = -(dx * 0.48 + dy * 0.72);
        let c = 4;
        if (d > 0.86 && (dy > 0.25 || dx > 0.35)) c = 2;
        else if (lit > 0.48) c = 6;
        else if (lit > 0.14) c = 5;
        else if (lit < -0.45) c = 2;
        else if (lit < -0.15) c = 3;
        // Glossy forehead highlight oval
        const hx = (x - 24.5) / 5.5;
        const hy = (y - (headCy - 10.5)) / 3.0;
        if (hx * hx + hy * hy <= 1.0 && d < 0.88) c = 6;
        grid[y * S + x] = c;
      }
    }

    // 4. Recessed dark-navy rounded visor screen
    const vx0 = 17, vx1 = 50, vy0 = headCy - 9, vy1 = headCy + 8;
    for (let y = vy0; y <= vy1; y++) {
      for (let x = vx0; x <= vx1; x++) {
        if (!inRoundRect(x, y, vx0, vy0, vx1, vy1, 7)) continue;
        const inner = inRoundRect(x, y, vx0 + 1, vy0 + 1, vx1 - 1, vy1 - 1, 6);
        let c = 8;
        if (!inner) c = 1;
        else if (y <= vy0 + 2) c = 7;
        else if (y >= vy1 - 2) c = 9;
        grid[y * S + x] = c;
      }
    }
    // Crisp 1px bright chin bevel directly beneath visor
    for (let x = vx0 + 7; x <= vx1 - 7; x++) {
      grid[(vy1 + 1) * S + x] = 5;
    }

    // 5. Two glowing cyan round eyes: blink once around t=18..23, brighten at t=24..34
    let eyeScaleY = 1.0;
    let eyeBright = 0;
    if (t >= 18 && t <= 23) {
      const bp = Math.abs(t - 20.5) / 2.5;
      eyeScaleY = 0.22 + 0.78 * bp;
    } else if (t >= 24 && t <= 34) {
      eyeBright = Math.sin(((t - 24) / 10) * Math.PI);
    }

    const eyeXs = [26, 41];
    const eyeY = headCy - 0.5;
    for (const ex of eyeXs) {
      for (let y = vy0 + 2; y <= vy1 - 2; y++) {
        for (let x = ex - 6; x <= ex + 6; x++) {
          const dx = (x - ex) / 4.8;
          const dy = (y - eyeY) / (5.1 * eyeScaleY);
          const d = Math.hypot(dx, dy);
          if (d > 1.25) continue;
          if (d > 1.0) {
            if (grid[y * S + x] === 8 || grid[y * S + x] === 7) grid[y * S + x] = 10;
            continue;
          }
          let c = 11;
          if (eyeBright > 0.35) {
            c = d < 0.72 ? 6 : 12;
          } else if (eyeScaleY < 0.45) {
            c = 12;
          } else {
            if (d < 0.62) c = 12;
            if (dx < -0.15 && dy < -0.15 && d < 0.68) c = 6;
            if (d > 0.85 && dy > 0.2) c = 10;
          }
          grid[y * S + x] = c;
        }
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return aiagent_16bit;
},
function(){
const chatbot_16bit = (() => {
  // チャットボット　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 22, 54],      // 1: dark navy crisp outline
    // Vivid 3D blue speech bubble
    [22, 62, 152],     // 2: bubble deep shadow / underside lip
    [34, 108, 218],    // 3: bubble rich blue mid
    [62, 158, 248],    // 4: bubble bright upper bevel
    [138, 214, 255],   // 5: bubble top specular gleam
    // White mini electronic face inside bubble
    [138, 162, 206],   // 6: white face lower cool shade
    [206, 222, 244],   // 7: white face cool mid
    [244, 248, 255],   // 8: white face bright
    [255, 255, 255],   // 9: pure white highlight
    // Electronic dark visor / eye slots
    [18, 28, 62],      // 10: face screen dark navy
    [76, 214, 255],    // 11: cyan digital eye glow
    // Mouth typing dots
    [68, 86, 128],     // 12: unlit dot slate
    [22, 92, 198],     // 13: lit deep blue rim
    [52, 186, 255],    // 14: lit vivid cyan dot
    [20, 128, 224],    // 15: dot steady blue
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function pointInTri(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const hasNeg = (d1 < 0) || (d2 < 0) || (d3 < 0);
    const hasPos = (d1 > 0) || (d2 > 0) || (d3 > 0);
    return !(hasNeg && hasPos);
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    grid.fill(0);

    // Subtle tail sway (-1.6..+1.6 px) and gentle 1px hover
    const sway = Math.sin(u) * 1.8;
    const bob = Math.round(Math.sin(u * 2) * 0.6);

    const bx0 = 8, by0 = 11 + bob, bx1 = 59, by1 = 48 + bob, br = 11;

    // 1. Speech bubble tail at lower-left pointing gently down-left
    const tipX = 14.5 + sway, tipY = 58.5 + bob;
    for (let y = by1 - 6; y <= Math.ceil(tipY); y++) {
      for (let x = 10; x <= 32; x++) {
        if (!pointInTri(x, y, 16, by1 - 5, 29, by1 - 5, tipX, tipY)) continue;
        let c = 3;
        if (y >= tipY - 3) c = 2;
        else if (x < 19 + sway * 0.4) c = 4;
        grid[y * S + x] = c;
      }
    }

    // 2. Main blue rounded speech bubble body with 3D bevel
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (!inRoundRect(x, y, bx0, by0, bx1, by1, br)) continue;
        let c = 3;
        if (y <= by0 + 2) c = 4;
        if (y === by0 + 1 && x >= bx0 + 12 && x <= bx1 - 14) c = 5;
        if (y === by0 + 2 && x >= bx0 + 10 && x <= bx0 + 20) c = 5;
        if (x <= bx0 + 1) c = 4;
        if (y >= by1 - 4) c = 2;
        if (x >= bx1 - 2 && y > by0 + 8) c = 2;
        grid[y * S + x] = c;
      }
    }
    // Clean bevel rim right above underside shadow
    for (let x = bx0 + 9; x <= bx1 - 9; x++) {
      grid[(by1 - 5) * S + x] = 4;
    }

    // Re-open bubble junction so tail connects smoothly without flat shadow line
    for (let y = by1 - 4; y <= by1 + 2; y++) {
      for (let x = 17; x <= 26; x++) {
        if (pointInTri(x, y, 17, by1 - 5, 27, by1 - 5, tipX, tipY)) {
          grid[y * S + x] = y >= by1 ? 2 : 3;
        }
      }
    }

    // 3. Cute white rounded electronic bot face floating inside bubble
    const fx0 = 17, fy0 = 18 + bob, fx1 = 50, fy1 = 41 + bob, fr = 7;
    // Outer crisp dark border around white face so it pops off blue
    for (let y = fy0 - 1; y <= fy1 + 1; y++) {
      for (let x = fx0 - 1; x <= fx1 + 1; x++) {
        if (inRoundRect(x, y, fx0 - 1, fy0 - 1, fx1 + 1, fy1 + 1, fr + 1)) {
          grid[y * S + x] = 1;
        }
      }
    }
    // Tiny top stub antenna on bot head
    const antX = 33;
    grid[(fy0 - 3) * S + antX] = 9;
    grid[(fy0 - 3) * S + antX + 1] = 8;
    grid[(fy0 - 2) * S + antX] = 11;
    grid[(fy0 - 2) * S + antX + 1] = 11;

    // White face shell
    for (let y = fy0; y <= fy1; y++) {
      for (let x = fx0; x <= fx1; x++) {
        if (!inRoundRect(x, y, fx0, fy0, fx1, fy1, fr)) continue;
        let c = 8;
        if (y <= fy0 + 2 && x <= fx1 - 6) c = 9;
        else if (y >= fy1 - 2) c = 6;
        else if (y >= fy1 - 4 || x >= fx1 - 2) c = 7;
        grid[y * S + x] = c;
      }
    }

    // Recessed dark electronic eye strip across upper half of white face
    const vx0 = 21, vy0 = 22 + bob, vx1 = 46, vy1 = 31 + bob;
    for (let y = vy0; y <= vy1; y++) {
      for (let x = vx0; x <= vx1; x++) {
        if (!inRoundRect(x, y, vx0, vy0, vx1, vy1, 3)) continue;
        grid[y * S + x] = 10;
      }
    }

    // Two bright cyan eyes inside visor
    const eyeBlink = (t >= 38 && t <= 41);
    for (const ex of [27, 40]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (eyeBlink && Math.abs(dy) > 0) continue;
          if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
          let c = 11;
          if (dx === -1 && dy === -1 && !eyeBlink) c = 9;
          else if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) c = 14;
          grid[(26 + bob + dy) * S + (ex + dx)] = c;
        }
      }
    }

    // Three mouth typing dots: light left -> center -> right, then clear
    // Shift so frame=0 shows dots 0 & 1 lit (classic active chatbot look!)
    const phase = (t + 14) % N;
    const dotXs = [26, 33, 40];
    const dotY = 36 + bob;
    for (let i = 0; i < 3; i++) {
      const start = i * 9;
      const lit = phase >= start && phase < 36;
      const peak = phase >= start && phase < start + 6;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 2.2) continue;
          let c = 12;
          if (lit) {
            if (peak) c = d < 1.1 ? 14 : 13;
            else c = d < 1.1 ? 15 : 13;
          }
          grid[(dotY + dy) * S + (dotXs[i] + dx)] = c;
        }
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return chatbot_16bit;
},
function(){
const promptbox_16bit = (() => {
  // プロンプト入力　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [10, 14, 28],      // 1: crisp dark outline
    // Dark navy rounded input casing
    [20, 26, 52],      // 2: casing deep 3D bottom lip
    [34, 44, 84],      // 3: casing mid navy
    [60, 78, 128],     // 4: casing top bevel
    [104, 128, 184],   // 5: casing corner glint
    // Inner dark recessed field
    [12, 18, 38],      // 6: field top inner shadow
    [18, 28, 56],      // 7: field base dark slate
    // Cyan 4-point sparkle star on left
    [28, 118, 206],    // 8: star shadow blue
    [66, 198, 255],    // 9: star bright cyan
    [172, 242, 255],   // 10: star ice highlight
    // Send button & arrow on right
    [20, 68, 162],     // 11: button deep blue shadow
    [36, 118, 232],    // 12: button vivid blue
    [82, 174, 255],    // 13: button top bevel
    [186, 232, 255],   // 14: bright arrow bevel
    // Pure white caret & arrow core
    [255, 255, 255],   // 15: pure white
    [128, 152, 196],   // 16: subtle caret dim shade
    [34, 52, 92],      // 17: subtle placeholder faint line
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    grid.fill(0);

    // Chunky modern dark-navy prompt bar: x=5..62 (58px wide), y=18..49 (32px tall)
    const x0 = 5, y0 = 18, x1 = 62, y1 = 49, r = 10;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, r)) continue;
        let c = 3;
        if (y <= y0 + 2) c = 4;
        if (y === y0 + 1 && x >= x0 + 10 && x <= x1 - 14) c = 5;
        if (x <= x0 + 1) c = 4;
        if (y >= y1 - 3) c = 2;
        if (y === y1 - 4 && x >= x0 + 9 && x <= x1 - 9) c = 4;
        grid[y * S + x] = c;
      }
    }

    // Inner recessed prompt screen slot: x=9..58, y=22..44
    for (let y = 22; y <= 44; y++) {
      for (let x = 9; x <= 58; x++) {
        if (!inRoundRect(x, y, 9, 22, 58, 44, 7)) continue;
        const inner = inRoundRect(x, y, 10, 23, 57, 43, 6);
        grid[y * S + x] = !inner ? 1 : (y <= 24 || x <= 11 ? 6 : 7);
      }
    }

    // Left: glowing cyan 4-point sparkle star with subtle twinkle
    const stPulse = 0.5 + 0.5 * Math.sin(u * 2 + 0.5);
    const stCx = 18.5, stCy = 33.0;
    const stR = 6.8 + stPulse * 1.1;
    for (let y = 25; y <= 41; y++) {
      for (let x = 11; x <= 26; x++) {
        const dx = Math.abs(x - stCx) / stR;
        const dy = Math.abs(y - stCy) / (stR + 0.6);
        const d = Math.pow(dx, 0.58) + Math.pow(dy, 0.58);
        if (d > 1.0) continue;
        let c = 9;
        if (Math.hypot(dx, dy) < 0.28 + stPulse * 0.14) c = 15;
        else if (x < stCx || y < stCy) c = 10;
        else c = 8;
        grid[y * S + x] = c;
      }
    }

    // Center subtle faint input baseline & blinking white vertical caret bar
    for (let x = 28; x <= 39; x++) {
      grid[33 * S + x] = 17;
      grid[34 * S + x] = 17;
    }
    // Vertical caret blinks crisply (on most of frame 0..17, 25..41)
    const caretOn = (t < 17) || (t >= 25 && t < 41);
    const caretDim = (t === 16 || t === 40);
    if (caretOn) {
      const cx = 31;
      for (let y = 26; y <= 40; y++) {
        grid[y * S + cx] = caretDim ? 16 : 15;
        grid[y * S + cx + 1] = caretDim ? 16 : (y === 40 ? 16 : 15);
      }
      // Crisp tiny top/bottom serif ticks so caret reads unmistakably as text cursor
      grid[26 * S + cx - 1] = caretDim ? 16 : 14;
      grid[26 * S + cx + 2] = caretDim ? 16 : 14;
      grid[40 * S + cx - 1] = caretDim ? 16 : 16;
      grid[40 * S + cx + 2] = caretDim ? 16 : 16;
    }

    // Right: chunky blue rounded-square send button with right arrow bouncing right
    let pushX = 0;
    let btnFlash = false;
    if (t >= 10 && t <= 19) {
      const p = Math.sin(((t - 10) / 9) * Math.PI);
      pushX = Math.round(p * 2.4);
      btnFlash = p > 0.45;
    }
    // Fixed socket under button
    const bx0 = 42, by0 = 24, bx1 = 56, by1 = 42;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1 + 1; x++) {
        if (inRoundRect(x, y, bx0, by0, bx1, by1, 5)) {
          grid[y * S + x] = 1;
        }
      }
    }
    // Blue send button surface (stays snugly anchored while arrow bounces right inside/edge)
    const sx0 = 43, sy0 = 25, sx1 = 55, sy1 = 41;
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        if (!inRoundRect(x, y, sx0, sy0, sx1, sy1, 4)) continue;
        let c = btnFlash ? 13 : 12;
        if (y <= sy0 + 1) c = btnFlash ? 14 : 13;
        if (y >= sy1 - 2) c = 11;
        grid[y * S + x] = c;
      }
    }
    // Crisp right-pointing arrow inside send button (bounces right by pushX)
    const ax = 46 + pushX;
    const ay = 33;
    for (let x = ax; x <= ax + 5; x++) {
      grid[(ay - 1) * S + x] = 15;
      grid[ay * S + x] = 15;
      grid[(ay + 1) * S + x] = 14;
    }
    for (let d = 0; d <= 4; d++) {
      const px = ax + 3 + (4 - d);
      if (px <= 57) {
        grid[(ay - d) * S + px] = 15;
        grid[(ay - d) * S + px - 1] = 15;
        grid[(ay + d) * S + px] = d > 1 ? 14 : 15;
        grid[(ay + d) * S + px - 1] = 15;
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return promptbox_16bit;
},
function(){
const workflowbranch_16bit = (() => {
  // ワークフロー分岐　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 24, 42],      // 1: crisp dark outline
    // Left blue node
    [20, 60, 148],     // 2: blue deep shadow
    [34, 114, 224],    // 3: blue mid
    [82, 178, 255],    // 4: blue upper bevel
    [176, 232, 255],   // 5: blue specular
    // Green branch connectors & right nodes
    [14, 82, 46],      // 6: green deep shadow
    [26, 152, 74],     // 7: green rich mid
    [68, 222, 108],    // 8: green bright highlight
    [164, 252, 178],   // 9: green glowing sheen
    // White traveling pulse
    [255, 255, 255],   // 10: pure white
    [136, 238, 255],   // 11: cool cyan halo
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function sampleBranch(u, topSign) {
    // Stem from (21,34) to (34,34), then smooth cubic S-curve to (49, 34 + topSign*16)
    if (u <= 0.42) {
      const p = u / 0.42;
      return [17 + p * 16, 33.5];
    }
    const p = (u - 0.42) / 0.58;
    const x0 = 33, y0 = 33.5;
    const x1 = 41, y1 = 33.5;
    const x2 = 40, y2 = 33.5 + topSign * 16.5;
    const x3 = 51, y3 = 33.5 + topSign * 16.5;
    const ip = 1 - p;
    const x = ip * ip * ip * x0 + 3 * ip * ip * p * x1 + 3 * ip * p * p * x2 + p * p * p * x3;
    const y = ip * ip * ip * y0 + 3 * ip * ip * p * y1 + 3 * ip * p * p * y2 + p * p * p * y3;
    return [x, y];
  }

  function stampPipe(topSign) {
    const r = 3.1;
    const steps = 100;
    for (let i = 0; i <= steps; i++) {
      const [px, py] = sampleBranch(i / steps, topSign);
      for (let y = Math.floor(py - r); y <= Math.ceil(py + r); y++) {
        for (let x = Math.floor(px - r); x <= Math.ceil(px + r); x++) {
          const dy = y - py;
          if (Math.hypot(x - px, dy) > r) continue;
          let c = 7;
          if (dy < -1.0) c = 8;
          else if (dy > 1.2) c = 6;
          grid[y * S + x] = c;
        }
      }
    }
  }

  function stampNode(cx, cy, rad, base, glow) {
    // 3D beveled circular node button
    for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) {
      for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy) / rad;
        if (d > 1.0) continue;
        const lit = -(dx * 0.45 + dy * 0.72) / rad;
        let c = base + 1;
        if (d > 0.78 && dy > 0.15) c = base;
        else if (lit > 0.48) c = base + 3;
        else if (lit > 0.15) c = base + 2;
        else if (lit < -0.35) c = base;
        // Glossy inner core pulse when active
        if (glow > 0.25) {
          if (d < 0.36 + glow * 0.22) c = 10;
          else if (d < 0.72) c = base + 3;
          else c = Math.max(c, base + 2);
        } else {
          // Crisp small upper-left specular dot
          if (Math.hypot(dx + rad * 0.3, dy + rad * 0.32) < rad * 0.22) c = 10;
        }
        grid[y * S + x] = c;
      }
    }
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Phase shift so frame 0 clearly shows two splitting white sparks heading to top & bottom nodes
    const p = ((t + 26) % N) / N;
    grid.fill(0);

    // Draw both green branch pipes
    stampPipe(-1);
    stampPipe(1);

    // Small crisp junction socket collar at split point (32, 33.5)
    for (let y = 29; y <= 38; y++) {
      for (let x = 29; x <= 36; x++) {
        const d = Math.hypot(x - 32.5, y - 33.5);
        if (d <= 4.3) grid[y * S + x] = y < 33 ? 8 : (y > 35 ? 6 : 7);
      }
    }

    // Traveling light packet phase: 0..0.72 moves along pipes, 0.72..1.0 lights right nodes
    let leftGlow = 0, rightGlow = 0;
    if (p < 0.16) leftGlow = 1 - p / 0.16;
    if (p >= 0.70 && p < 0.96) rightGlow = Math.sin(((p - 0.70) / 0.26) * Math.PI);

    if (p >= 0.04 && p <= 0.76) {
      const u = Math.min(1, (p - 0.04) / 0.70);
      const signs = u > 0.42 ? [-1, 1] : [-1];
      for (const sgn of signs) {
        for (let lag = 0; lag < 12; lag++) {
          const lu = Math.max(0, u - lag * 0.015);
          const [px, py] = sampleBranch(lu, sgn);
          const r = lag < 3 ? 2.5 : lag < 7 ? 2.0 : 1.4;
          const col = lag < 4 ? 10 : lag < 8 ? 9 : 11;
          for (let y = Math.floor(py - r); y <= Math.ceil(py + r); y++) {
            for (let x = Math.floor(px - r); x <= Math.ceil(px + r); x++) {
              if (Math.hypot(x - px, y - py) <= r && grid[y * S + x] !== 0) {
                grid[y * S + x] = col;
              }
            }
          }
        }
      }
    }

    // Expanding crisp green/white light ring around both right nodes upon arrival
    if (rightGlow > 0.35) {
      for (const cy of [17, 50]) {
        const rr = 9.5 + (1 - rightGlow) * 3.0;
        for (let a = 0; a < 16; a++) {
          const ang = (a / 16) * Math.PI * 2;
          const rx = Math.round(52 + Math.cos(ang) * rr);
          const ry = Math.round(cy + Math.sin(ang) * rr);
          if (rx >= 2 && rx < S - 2 && ry >= 2 && ry < S - 2) {
            if (a % 2 === 0) grid[ry * S + rx] = 9;
          }
        }
      }
    }

    // Left blue node & right upper/lower green nodes
    stampNode(15.5, 33.5, 9.5, 2, leftGlow);
    stampNode(52.0, 17.0, 8.2, 6, rightGlow);
    stampNode(52.0, 50.0, 8.2, 6, rightGlow);

    flushWithOutline();
    return canvas;
  };
})();
return workflowbranch_16bit;
},
function(){
const workflowloop_16bit = (() => {
  // 自動ループ処理　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 22, 48],      // 1: dark navy crisp outline
    [22, 58, 146],     // 2: blue deep shadow
    [36, 114, 226],    // 3: blue rich mid
    [82, 180, 255],    // 4: blue bright bevel
    [166, 228, 255],   // 5: cyan tail / highlight
    [255, 255, 255],   // 6: pure white comet core
    [24, 152, 222],    // 7: arc mid cyan-blue
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function topArc(u) {
    // Upper clockwise arc from left node top toward right node top
    const ang = Math.PI + u * Math.PI; // PI -> 2PI (left->top->right)
    return [33.5 + Math.cos(ang) * 19.0, 27.5 + Math.sin(ang) * 15.0];
  }

  function botArc(u) {
    // Lower clockwise arc from right node bottom toward left node bottom
    const ang = u * Math.PI; // 0 -> PI (right->bottom->left)
    return [33.5 + Math.cos(ang) * 19.0, 39.5 + Math.sin(ang) * 15.0];
  }

  function drawArcWithArrow(isTop) {
    const fn = isTop ? topArc : botArc;
    const r = 3.0;
    const steps = 90;
    // Stop shaft slightly before arrowhead tip
    for (let i = 0; i <= 76; i++) {
      const u = i / steps;
      const [px, py] = fn(u);
      for (let y = Math.floor(py - r); y <= Math.ceil(py + r); y++) {
        for (let x = Math.floor(px - r); x <= Math.ceil(px + r); x++) {
          const dy = y - py;
          if (Math.hypot(x - px, dy) > r) continue;
          let c = 7;
          if (dy < -1.0) c = 4;
          else if (dy > 1.2) c = 2;
          grid[y * S + x] = c;
        }
      }
    }
    // Crisp triangular arrowhead pointing into destination node
    const tip = fn(0.95);
    const prev = fn(0.75);
    const vx = tip[0] - prev[0], vy = tip[1] - prev[1];
    const len = Math.hypot(vx, vy) || 1;
    const ux = vx / len, uy = vy / len;
    const nx = -uy, ny = ux;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const px = prev[0] + dx, py = prev[1] + dy;
        const along = (px - prev[0]) * ux + (py - prev[1]) * uy;
        const perp = (px - prev[0]) * nx + (py - prev[1]) * ny;
        if (along < 0 || along > len) continue;
        const hw = (1 - along / len) * 6.4;
        if (Math.abs(perp) <= hw) {
          grid[Math.round(py) * S + Math.round(px)] = perp < -1.2 ? 4 : (perp > 1.5 ? 2 : 3);
        }
      }
    }
  }

  function stampNode(cx, cy, rad, glow) {
    for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) {
      for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy) / rad;
        if (d > 1.0) continue;
        const lit = -(dx * 0.45 + dy * 0.72) / rad;
        let c = 3;
        if (d > 0.78 && dy > 0.15) c = 2;
        else if (lit > 0.5) c = 5;
        else if (lit > 0.15) c = 4;
        else if (lit < -0.35) c = 2;
        if (glow > 0.2) {
          if (d < 0.38 + glow * 0.2) c = 6;
          else if (d < 0.72) c = 5;
          else c = Math.max(c, 4);
        } else if (Math.hypot(dx + 2.8, dy + 3.0) < 2.1) {
          c = 6;
        }
        grid[y * S + x] = c;
      }
    }
  }

  function stampComet(p) {
    // p in [0,1): 0..0.5 upper arc left->right, 0.5..1.0 lower arc right->left
    for (let lag = 0; lag < 16; lag++) {
      const lp = (p - lag * 0.012 + 1) % 1;
      let pt;
      if (lp < 0.5) pt = topArc(lp * 2);
      else pt = botArc((lp - 0.5) * 2);
      const r = lag < 4 ? 2.6 : lag < 9 ? 2.0 : 1.5;
      const col = lag < 5 ? 6 : lag < 11 ? 5 : 4;
      const [px, py] = pt;
      for (let y = Math.floor(py - r); y <= Math.ceil(py + r); y++) {
        for (let x = Math.floor(px - r); x <= Math.ceil(px + r); x++) {
          if (Math.hypot(x - px, y - py) <= r && grid[y * S + x] !== 0) {
            if (col > grid[y * S + x] || col === 6) grid[y * S + x] = col;
          }
        }
      }
    }
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Shift phase so frame 0 shows bright white comet sweeping top arc toward right node
    const p = ((t + 10) % N) / N;
    grid.fill(0);

    drawArcWithArrow(true);
    drawArcWithArrow(false);

    // Comet stamps onto arcs before node tops so nodes stay crisp
    stampComet(p);

    // Right node pulses as comet enters at p~0.5, left node pulses at p~0.0
    const dRight = Math.min(Math.abs(p - 0.5), 1 - Math.abs(p - 0.5));
    const dLeft = Math.min(p, 1 - p);
    const rightGlow = dRight < 0.14 ? 1 - dRight / 0.14 : 0;
    const leftGlow = dLeft < 0.14 ? 1 - dLeft / 0.14 : 0;

    stampNode(14.5, 33.5, 9.2, leftGlow);
    stampNode(52.5, 33.5, 9.2, rightGlow);

    flushWithOutline();
    return canvas;
  };
})();
return workflowloop_16bit;
},
function(){
const apiconnect_16bit = (() => {
  // API接続　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 22, 38],      // 1: dark crisp outline
    // Left blue plug
    [20, 58, 148],     // 2: blue deep shadow
    [36, 114, 226],    // 3: blue vivid mid
    [82, 180, 255],    // 4: blue top bevel
    [174, 232, 255],   // 5: blue specular
    // Right green socket
    [14, 78, 44],      // 6: green deep shadow
    [26, 152, 74],     // 7: green rich mid
    [72, 224, 110],    // 8: green top bevel
    [168, 252, 184],   // 9: green specular
    // Metallic silver prongs / socket trim
    [98, 114, 142],    // 10: metal shadow
    [184, 202, 226],   // 11: metal mid
    [238, 246, 255],   // 12: metal gleam
    // White-gold sparks at connection seam
    [255, 224, 96],    // 13: gold spark tip
    [255, 255, 255],   // 14: pure white flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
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
  }

  function fillBox(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (x >= 2 && x < S - 2 && y >= 2 && y < S - 2) grid[y * S + x] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Phase shift so frame 0 is right at the snap moment with crisp sparks flying up & down!
    const p = ((t + 22) % N) / N;
    grid.fill(0);

    // gap: 0 when snapped together, up to 4px separated
    let gap = 0;
    let spark = 0;
    if (p < 0.30) {
      gap = 4;
    } else if (p < 0.42) {
      gap = Math.round(4 * (1 - (p - 0.30) / 0.12));
    } else if (p < 0.72) {
      gap = 0;
      if (p < 0.62) spark = Math.sin(((p - 0.42) / 0.20) * Math.PI);
    } else {
      gap = Math.round(4 * Math.min(1, (p - 0.72) / 0.18));
    }

    const midX = 33;
    const cy = 34;

    // 1. Left blue plug body + cable cord
    const px1 = midX - gap - 2; // plug face
    const px0 = px1 - 16;
    // Cable stub extending left (shorter for balanced occupancy ~80%)
    fillBox(Math.max(7, px0 - 7), cy - 3, px0 + 1, cy + 3, 3);
    fillBox(Math.max(7, px0 - 7), cy - 3, px0 + 1, cy - 2, 4);
    fillBox(Math.max(7, px0 - 7), cy + 2, px0 + 1, cy + 3, 2);
    // Blue plug body (rounded left back, flat front collar)
    for (let y = cy - 11; y <= cy + 11; y++) {
      for (let x = px0; x <= px1; x++) {
        if (!inRoundRect(x, y, px0, cy - 11, px1 + 5, cy + 11, 7)) continue;
        let c = 3;
        if (y <= cy - 9) c = 4;
        if (y === cy - 9 && x >= px0 + 5 && x <= px1 - 2) c = 5;
        if (y >= cy + 8) c = 2;
        if (x === px1) c = 4;
        grid[y * S + x] = c;
      }
    }
    // Silver prong plate & two crisp prongs pointing right
    fillBox(px1 + 1, cy - 11, px1 + 2, cy + 11, 11);
    grid[(cy - 10) * S + (px1 + 1)] = 12;
    grid[(cy + 10) * S + (px1 + 1)] = 10;
    const prongLen = gap > 0 ? 5 : 2;
    for (const py of [cy - 6, cy + 3]) {
      fillBox(px1 + 2, py, px1 + 2 + prongLen, py + 3, 11);
      fillBox(px1 + 2, py, px1 + 2 + prongLen, py, 12);
      fillBox(px1 + 2, py + 3, px1 + 2 + prongLen, py + 3, 10);
    }

    // 2. Right green socket body + cable cord
    const sx0 = midX + gap + 3; // socket front face
    const sx1 = sx0 + 16;
    // Cable stub extending right (shorter for balanced occupancy ~80%)
    fillBox(sx1 - 1, cy - 3, Math.min(S - 8, sx1 + 6), cy + 3, 7);
    fillBox(sx1 - 1, cy - 3, Math.min(S - 8, sx1 + 6), cy - 2, 8);
    fillBox(sx1 - 1, cy + 2, Math.min(S - 8, sx1 + 6), cy + 3, 6);
    // Green socket housing (rounded right back, flat collar left)
    for (let y = cy - 12; y <= cy + 12; y++) {
      for (let x = sx0; x <= sx1; x++) {
        if (!inRoundRect(x, y, sx0 - 5, cy - 12, sx1, cy + 12, 7)) continue;
        let c = 7;
        if (y <= cy - 10) c = 8;
        if (y === cy - 10 && x >= sx0 + 2 && x <= sx1 - 5) c = 9;
        if (y >= cy + 9) c = 6;
        if (x === sx0) c = 8;
        grid[y * S + x] = c;
      }
    }
    // Socket collar trim and dark prong recesses when separated
    fillBox(sx0 - 1, cy - 12, sx0, cy + 12, 11);
    if (gap > 0) {
      fillBox(sx0 - 1, cy - 6, sx0 + 1, cy - 3, 1);
      fillBox(sx0 - 1, cy + 3, sx0 + 1, cy + 6, 1);
    }

    // 3. Crisp seam glow + starburst sparks shooting UP and DOWN at contact!
    if (gap === 0 && spark > 0.1) {
      for (let y = cy - 12; y <= cy + 12; y++) {
        grid[y * S + midX] = spark > 0.5 ? 14 : 13;
        grid[y * S + midX + 1] = 14;
      }
      const dist = 16 + Math.round((1 - spark) * 5);
      for (const sgn of [-1, 1]) {
        const sy = cy + sgn * dist;
        if (sy >= 5 && sy < S - 5) {
          // Crisp single-pixel vertical center ray (avoids oval "0" look)
          for (let k = -2; k <= 2; k++) {
            grid[(sy + k) * S + midX] = k === 0 ? 14 : 13;
          }
          // Outward slanted left & right golden-white ticks
          const dyOff = sgn * -2;
          grid[(sy + dyOff) * S + (midX - 5)] = 13;
          grid[(sy + dyOff + sgn * 2) * S + (midX - 7)] = 14;
          grid[(sy + dyOff) * S + (midX + 5)] = 13;
          grid[(sy + dyOff + sgn * 2) * S + (midX + 7)] = 14;
        }
      }
    } else if (gap > 0) {
      // Subtle electric hint spark between prongs on approach
      grid[cy * S + midX] = 13;
    }

    flushWithOutline();
    return canvas;
  };
})();
return apiconnect_16bit;
},
function(){
const pluginmodule_16bit = (() => {
  // プラグイン拡張　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 22, 38],      // 1: dark crisp outline
    // Left blue male puzzle block
    [22, 62, 152],     // 2: blue deep underside
    [36, 118, 228],    // 3: blue rich mid
    [82, 182, 255],    // 4: blue upper bevel
    [176, 232, 255],   // 5: blue specular
    // Right green female puzzle block
    [16, 82, 46],      // 6: green deep underside
    [30, 156, 78],     // 7: green rich mid
    [78, 226, 114],    // 8: green upper bevel
    [174, 252, 188],   // 9: green specular
    // Small top status LED lamp
    [48, 62, 88],      // 10: lamp dark metal base
    [138, 156, 186],   // 11: lamp metal rim
    [22, 78, 52],      // 12: unlit dark green lens
    [82, 248, 134],    // 13: lit bright green glow
    [244, 255, 246],   // 14: pure white-mint core flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Phase shift so frame 0 shows pieces clicked snug together & green status lamp glowing brightly!
    const p = ((t + 22) % N) / N;
    grid.fill(0);

    let gap = 0;
    let ledGlow = 0;
    if (p < 0.24) {
      gap = 5;
    } else if (p < 0.38) {
      gap = Math.round(5 * (1 - (p - 0.24) / 0.14));
    } else if (p < 0.72) {
      gap = 0;
      ledGlow = Math.sin(((p - 0.38) / 0.34) * Math.PI);
    } else {
      gap = Math.round(5 * Math.min(1, (p - 0.72) / 0.18));
    }

    const cy = 39;
    const y0 = 22, y1 = 55; // 34px tall blocks

    // 1. Small connection status lamp perched on top of seam / green piece
    const lampCx = 34;
    const lampCy = 15;
    // Lamp pedestal base connecting down to block tops
    for (let y = 17; y <= 22; y++) {
      for (let x = 29; x <= 39; x++) {
        grid[y * S + x] = x < 31 ? 11 : (x > 37 ? 1 : 10);
      }
    }
    // Rounded dome lamp
    for (let y = 8; y <= 18; y++) {
      for (let x = 28; x <= 40; x++) {
        const dx = (x - lampCx) / 5.5;
        const dy = (y - lampCy) / 5.8;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        let c = ledGlow > 0.2 ? 13 : 12;
        if (ledGlow > 0.2) {
          if (d < 0.45 + ledGlow * 0.25) c = 14;
          else if (dy > 0.4) c = 7;
        } else {
          if (dx < -0.2 && dy < -0.2) c = 8;
        }
        grid[y * S + x] = c;
      }
    }
    // Tiny light rays around lit lamp
    if (ledGlow > 0.4) {
      grid[10 * S + 24] = 13; grid[9 * S + 23] = 14;
      grid[10 * S + 44] = 13; grid[9 * S + 45] = 14;
      grid[5 * S + 34] = 14;
    }

    // 2. Right green female puzzle block with circular left notch
    const gx0 = 33 + Math.ceil(gap * 0.5);
    const gx1 = gx0 + 23;
    const notchCx = gx0 + 2.5;
    const notchR = 7.4;
    for (let y = y0; y <= y1; y++) {
      for (let x = gx0; x <= gx1; x++) {
        if (!inRoundRect(x, y, gx0, y0, gx1, y1, 5)) continue;
        const inNotch = Math.hypot(x - notchCx, y - cy) < notchR && x < gx0 + 9.5;
        if (inNotch) continue;
        // Thin vertical dark seam when snapped together
        let c = 7;
        if (y <= y0 + 2) c = 8;
        if (y === y0 + 1 && x >= gx0 + 4 && x <= gx1 - 6) c = 9;
        if (y >= y1 - 3) c = 6;
        if (x >= gx1 - 2) c = 6;
        // Crisp dark inner rim along notch cutout
        if (Math.hypot(x - notchCx, y - cy) < notchR + 1.2 && x < gx0 + 10.5) {
          c = y < cy ? 6 : 8;
        }
        grid[y * S + x] = c;
      }
    }

    // 3. Left blue male puzzle block with circular right knob tab
    const bx1 = 31 - Math.floor(gap * 0.5);
    const bx0 = bx1 - 21;
    const tabCx = bx1 + 3.5;
    const tabR = 6.2;
    for (let y = y0; y <= y1; y++) {
      for (let x = bx0; x <= bx1 + 11; x++) {
        const inBody = inRoundRect(x, y, bx0, y0, bx1, y1, 5);
        const inNeck = x >= bx1 - 2 && x <= bx1 + 2 && Math.abs(y - cy) <= 3.6;
        const inKnob = Math.hypot(x - tabCx, y - cy) <= tabR;
        if (!inBody && !inNeck && !inKnob) continue;
        let c = 3;
        if (y <= y0 + 2 && inBody) c = 4;
        if (y === y0 + 1 && x >= bx0 + 5 && x <= bx1 - 4) c = 5;
        if (x <= bx0 + 1 && inBody) c = 4;
        if (y >= y1 - 3 && inBody) c = 2;
        if (inKnob) {
          const lit = -((x - tabCx) * 0.4 + (y - cy) * 0.7) / tabR;
          c = lit > 0.5 ? 5 : lit > 0.15 ? 4 : lit < -0.35 ? 2 : 3;
        }
        // Crisp 1px dark seam line separating blue male tab from green female piece when interlocked
        if (gap === 0 && !inBody && (inKnob || inNeck)) {
          const nearRight = Math.hypot(x + 1 - tabCx, y - cy) > tabR;
          if (nearRight && x > bx1 + 1) grid[y * S + (x + 1)] = 1;
        }
        grid[y * S + x] = c;
      }
    }
    if (gap === 0) {
      // Crisp seam line along straight meeting edge above & below knob
      for (let y = y0 + 1; y <= y1 - 1; y++) {
        if (Math.abs(y - cy) > 6.5) grid[y * S + (bx1 + 1)] = 1;
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return pluginmodule_16bit;
},
function(){
const toolbridge_16bit = (() => {
  // ツール連携　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 24, 40],      // 1: dark crisp outline
    // Left blue gear
    [22, 60, 148],     // 2: blue deep shadow
    [36, 118, 228],    // 3: blue rich mid
    [82, 182, 255],    // 4: blue upper bevel
    [176, 232, 255],   // 5: blue specular
    // Right green spanner wrench
    [14, 78, 44],      // 6: green deep shadow
    [28, 158, 78],     // 7: green rich mid
    [76, 224, 112],    // 8: green upper bevel
    [172, 252, 186],   // 9: green specular
    // Connecting cyan arc bridge
    [24, 134, 206],    // 10: arc shadow
    [76, 214, 255],    // 11: arc vivid cyan
    [255, 255, 255],   // 12: white traveling light bead
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function arcPt(u) {
    // Smooth arch connecting above gear (20,27) over top y=12 down to above wrench (48,27)
    const x = 20 + u * 28;
    const y = 26 - Math.sin(u * Math.PI) * 14.5;
    return [x, y];
  }

  function drawGear(cx, cy, ang) {
    const outerR = 13.8, innerR = 9.8, holeR = 4.2;
    for (let y = Math.floor(cy - 15); y <= Math.ceil(cy + 15); y++) {
      for (let x = Math.floor(cx - 15); x <= Math.ceil(cx + 15); x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r < holeR || r > outerR) continue;
        const a = Math.atan2(dy, dx) + ang;
        const wave = Math.cos(a * 8);
        const toothR = wave > 0.08 ? outerR : innerR;
        if (r > toothR) continue;
        const lit = -(dx * 0.48 + dy * 0.72) / outerR;
        let c = 3;
        if (lit > 0.38) c = 5;
        else if (lit > 0.1) c = 4;
        else if (lit < -0.35) c = 2;
        if (r < holeR + 1.5 && dy < 0) c = 2;
        else if (r < holeR + 1.5) c = 4;
        grid[y * S + x] = c;
      }
    }
  }

  function drawWrench(cx, cy) {
    // Bold angled open-end green spanner centered around (cx, cy), tilted ~ -42 deg
    const ca = Math.cos(0.72), sa = Math.sin(0.72);
    for (let y = cy - 17; y <= cy + 17; y++) {
      for (let x = cx - 16; x <= cx + 16; x++) {
        const rx = x - cx, ry = y - cy;
        // Local coords along handle axis (lx along, ly perp)
        const lx = rx * ca - ry * sa;
        const ly = rx * sa + ry * ca;

        const inShaft = Math.abs(ly) <= 3.7 && lx >= -10 && lx <= 12;
        const inEndCap = Math.hypot(lx - 11.5, ly) <= 4.3;
        const headDist = Math.hypot(lx + 9.5, ly);
        const inHead = headDist <= 8.4;
        // Crisp U-shaped jaw cutout at upper-left end of wrench
        const inJaw = lx < -10.0 && Math.abs(ly) <= 3.3;
        const inJawBase = Math.hypot(lx + 10.5, ly) <= 3.3;

        if ((!inShaft && !inEndCap && !inHead) || inJaw || inJawBase) continue;
        const lit = -(rx * 0.45 + ry * 0.72) / 14;
        let c = 7;
        if (ly < -1.5 || lit > 0.32) c = 8;
        if (inHead && lit > 0.48) c = 9;
        if (ly > 2.2 || lit < -0.35) c = 6;
        // Little inner recessed groove along shaft
        if (inShaft && Math.abs(ly) <= 1.0 && lx > -4 && lx < 8) c = 6;
        grid[y * S + x] = c;
      }
    }
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = (t / N) * Math.PI * 2;
    grid.fill(0);

    // 1. Connecting glowing cyan arc bridge above gear & wrench
    for (let i = 0; i <= 70; i++) {
      const [px, py] = arcPt(i / 70);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) > 2.2) continue;
          grid[Math.round(py + dy) * S + Math.round(px + dx)] = dy < 0 ? 11 : 10;
        }
      }
    }
    // Small circular anchor dots on arc ends
    for (const endU of [0, 1]) {
      const [ax, ay] = arcPt(endU);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dy) <= 3.1) {
            grid[Math.round(ay + dy) * S + Math.round(ax + dx)] = (dy < 0) ? 5 : 10;
          }
        }
      }
    }

    // Traveling bright white bead gliding back and forth along arc
    const beadU = 0.5 + 0.45 * Math.sin(u);
    const dir = Math.cos(u) >= 0 ? -1 : 1;
    for (let lag = 0; lag < 8; lag++) {
      const lu = Math.max(0.02, Math.min(0.98, beadU + dir * lag * 0.022));
      const [px, py] = arcPt(lu);
      const r = lag < 3 ? 2.8 : 1.9;
      const col = lag < 4 ? 12 : 5;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dy) <= r) {
            grid[Math.round(py + dy) * S + Math.round(px + dx)] = col;
          }
        }
      }
    }

    // 2. Left blue small gear rotating smoothly back-and-forth by ~25 deg
    const gearAng = Math.sin(u) * 0.45;
    drawGear(20, 42, gearAng);

    // 3. Right green angled spanner wrench
    drawWrench(48, 42);

    flushWithOutline();
    return canvas;
  };
})();
return toolbridge_16bit;
},
function(){
const eventhook_16bit = (() => {
  // イベント通知連携　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 20, 42],      // 1: dark crisp outline
    // Central blue ring
    [22, 58, 148],     // 2: blue deep shadow
    [36, 118, 228],    // 3: blue rich mid
    [82, 182, 255],    // 4: blue bright bevel
    [174, 232, 255],   // 5: blue specular
    // Golden lightning bolt passing through ring
    [156, 86, 10],     // 6: bronze-amber shadow
    [232, 158, 22],    // 7: rich gold mid
    [255, 222, 68],    // 8: vivid yellow-gold
    [255, 255, 234],   // 9: pure white-gold flash
    // Three right output dots & wires
    [54, 72, 108],     // 10: unlit connector wire
    [88, 198, 255],    // 11: energized cyan wire / halo
    [255, 255, 255],   // 12: pure white core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) {
        inside = !inside;
      }
    }
    return inside;
  }

  function stampLine(x0, y0, x1, y1, r, c) {
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = x0 + (x1 - x0) * u;
      const py = y0 + (y1 - y0) * u;
      for (let y = Math.floor(py - r); y <= Math.ceil(py + r); y++) {
        for (let x = Math.floor(px - r); x <= Math.ceil(px + r); x++) {
          if (Math.hypot(x - px, y - py) <= r) grid[y * S + x] = c;
        }
      }
    }
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (grid[idx - 1] || grid[idx + 1] || grid[idx - S] || grid[idx + S]) {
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
  }

  const boltPts = [
    [22, 14], [30, 14], [24, 30], [34, 30], [16, 54], [22, 37], [13, 37]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Shift so frame 0 shows crisp bright golden bolt & top output dot actively lighting!
    const p = ((t + 8) % N) / N;
    grid.fill(0);

    // Sharp flash once per loop at p ~ 0.14
    const boltFlash = p < 0.25 ? Math.sin((p / 0.25) * Math.PI) : 0;

    // 1. Three fan-out wires to right output dots
    const dotPos = [[54, 17], [57, 34], [54, 51]];
    const dotStarts = [0.16, 0.28, 0.40];
    for (let i = 0; i < 3; i++) {
      const lit = p >= dotStarts[i] && p < 0.78;
      stampLine(34, 34, dotPos[i][0], dotPos[i][1], 1.7, lit ? 11 : 10);
    }

    // 2. Central blue ring (BACK half left/top/bottom first so bolt threads cleanly through it)
    const cx = 23.5, cy = 34.0;
    const rOut = 15.8, rIn = 10.2;
    for (let y = 17; y <= 51; y++) {
      for (let x = 7; x <= 40; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r < rIn || r > rOut) continue;
        // Upper arc passes behind bolt, lower arc passes in front of bolt tip for 3D thread look
        const lit = -(dx * 0.45 + dy * 0.72) / rOut;
        let c = 3;
        if (lit > 0.45) c = 5;
        else if (lit > 0.12) c = 4;
        else if (lit < -0.35) c = 2;
        if (r > rOut - 1.3 && dy > 0) c = 2;
        if (r < rIn + 1.2 && dy < 0) c = 2;
        grid[y * S + x] = c;
      }
    }

    // 3. Golden lightning bolt piercing straight through the ring
    // Add thin dark separation border around bolt inside ring so it reads super crisp
    for (let y = 12; y <= 56; y++) {
      for (let x = 11; x <= 36; x++) {
        if (!pointInPoly(x, y, boltPts)) continue;
        // Check neighbors to stamp subtle dark inner seam on edges crossing ring
        let c = 8;
        if (boltFlash > 0.6 && x >= 19 && x <= 26 && y >= 22 && y <= 38) c = 9;
        else if (boltFlash > 0.3 && y < 28 && x < 26) c = 9;
        else if (y > 38) c = 7;
        else if (x < 21 && y > 30) c = 7;
        else if (y < 22 && x < 24) c = 9;
        if (x > 29 && y < 34) c = 6;
        if (y > 46) c = 6;

        // 1px outline rim inside ring
        for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const ni = (y + oy) * S + (x + ox);
          if (!pointInPoly(x + ox, y + oy, boltPts) && grid[ni] >= 2 && grid[ni] <= 5) {
            grid[ni] = 1;
          }
        }
        grid[y * S + x] = c;
      }
    }

    // 4. Re-stamp small lower-right arc overlap cleanly in front of lower lightning waist
    for (let y = 39; y <= 50; y++) {
      for (let x = 22; x <= 38; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r < rIn || r > rOut) continue;
        if (dx > 0 && dy > 6) {
          grid[y * S + x] = r < rIn + 1.8 ? 4 : (dy > 13 ? 2 : 3);
        }
      }
    }

    // 5. Three output circular dots lighting top -> middle -> bottom
    for (let i = 0; i < 3; i++) {
      const [dxC, dyC] = dotPos[i];
      const st = dotStarts[i];
      const lit = p >= st && p < 0.78;
      const peak = p >= st && p < st + 0.14;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 5.6) continue;
          let c = 3;
          if (lit) {
            if (peak) c = d < 2.8 ? 12 : (d < 4.5 ? 9 : 8);
            else c = d < 2.2 ? 12 : (d < 4.0 ? 11 : 4);
          } else {
            c = dy < -1.5 ? 4 : (dy > 2.2 ? 2 : 3);
          }
          grid[(dyC + dy) * S + (dxC + dx)] = c;
        }
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return eventhook_16bit;
}
]);
