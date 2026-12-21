window.pixelBatch("2981-16bit",[
function(){
const goldmedal_16bit = (() => {
  // 金メダル　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 18, 28],      // 1: dark outline
    [136, 20, 42],     // 2: ribbon red deep
    [206, 36, 54],     // 3: ribbon red mid
    [248, 78, 86],     // 4: ribbon red bright
    [186, 200, 224],   // 5: ribbon white shade
    [255, 255, 255],   // 6: pure white ribbon / glint
    [118, 66, 14],     // 7: gold deep
    [176, 112, 20],    // 8: gold shade
    [232, 172, 34],    // 9: gold mid
    [254, 218, 76],    // 10: gold bright
    [255, 244, 162],   // 11: gold highlight
    [146, 158, 188],   // 12: clasp silver shade
    [214, 226, 246],   // 13: clasp silver bright
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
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

  // Signed star distance in local polar coordinates (5-pointed crisp raised star)
  function inStar(dx, dy, rOuter, rInner) {
    const r = Math.hypot(dx, dy);
    if (r > rOuter) return false;
    const ang = Math.atan2(dy, dx) + Math.PI / 2;
    const sector = (Math.PI * 2) / 5;
    let a = ((ang % sector) + sector) % sector;
    if (a > sector / 2) a = sector - a;
    const k = a / (sector / 2);
    const lim = rOuter + (rInner - rOuter) * Math.pow(k, 0.92);
    return r <= lim;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const sway = 0.095 * Math.sin(phase);
    const cosA = Math.cos(sway), sinA = Math.sin(sway);
    const pivX = 35, pivY = 6;
    const shinePos = -24 + ((t * 2.1) % 64);

    for (let sy = 2; sy < S - 2; sy++) {
      for (let sx = 2; sx < S - 2; sx++) {
        const dx = sx - pivX, dy = sy - pivY;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        let c = 0;

        // V-shaped red-and-white striped ribbon meeting at clasp (ly: 2..24)
        if (ly >= 1 && ly <= 25) {
          const u = ly / 24;
          const leftCenter = -15 * (1 - u) - 2.2 * u;
          const rightCenter = 15 * (1 - u) + 2.2 * u;
          const rw = 5.4;

          const dl = lx - leftCenter;
          if (Math.abs(dl) <= rw && (ly >= 2 || Math.abs(dl) < 5)) {
            const stripe = Math.abs(dl) < 1.8;
            c = stripe ? (ly < 10 ? 6 : 5) : (dl > 2.8 ? 2 : dl < -3 ? 4 : 3);
          }
          const dr = lx - rightCenter;
          if (Math.abs(dr) <= rw && (ly >= 2 || Math.abs(dr) < 5)) {
            const stripe = Math.abs(dr) < 1.8;
            // Right ribbon overlaps lightly at center bottom for crisp layer depth
            if (!c || ly > 10 || Math.abs(dr) < rw - 0.3) {
              c = stripe ? (ly < 14 ? 6 : 5) : (dr > 2.5 ? 2 : dr < -2.8 ? 4 : 3);
            }
          }
        }

        // Gold/silver triangular suspension ring & clip bar at top of medal
        if (ly >= 23 && ly <= 27 && Math.abs(lx) <= 6.2) {
          c = ly <= 24 ? 13 : ly === 27 ? 12 : (lx < -2 ? 6 : lx > 3 ? 12 : 13);
        }
        if (Math.hypot(lx, ly - 27.5) <= 3.6 && Math.hypot(lx, ly - 27.5) >= 1.6) {
          c = lx < 0 ? 11 : 8;
        }

        // Large shiny round gold medal (center at lx=0, ly=42.5, r=16.5)
        const mx = lx, my = ly - 42.5;
        const r = Math.hypot(mx, my);
        if (r <= 16.5) {
          // Scalloped raised gold outer edge bevel
          const rimAng = Math.atan2(my, mx);
          const notch = Math.cos(rimAng * 24) > 0.3;
          if (r > 13.6) {
            c = (mx + my < -4) ? 11 : (mx + my > 8) ? 7 : (notch ? 10 : 8);
          } else if (r > 12.2) {
            c = (mx + my < 0) ? 7 : 10; // inner recessed groove ring
          } else {
            // Smooth satin gold medallion disc
            c = (mx + my < -5) ? 10 : (mx + my > 7) ? 8 : 9;
            // Raised central 5-point gold star relief!
            if (inStar(mx, my, 9.8, 4.3)) {
              const starTop = mx * 0.4 + my < 0;
              c = starTop ? 11 : 10;
              if (my > 2.2 || mx > 3.5) c = 8;
              if (inStar(mx, my, 4.2, 2.0) && my < 0) c = 6;
            } else if (inStar(mx - 0.6, my - 0.7, 10.2, 4.6)) {
              c = 7; // crisp cast shadow under raised star!
            }
          }

          // Dramatic diagonal white sheen slicing swiftly across gold face
          const sd = (mx + my * 0.85) - shinePos;
          if (sd >= -2.2 && sd <= 1.8) c = 6;
          else if (sd > 1.8 && sd <= 4.4 && c >= 8) c = 11;
          else if (sd >= -4.4 && sd < -2.2 && c >= 8) c = 11;
        }

        if (c) setPx(sx, sy, c);
      }
    }

    flush();
    return canvas;
  };
})();
return goldmedal_16bit;
},
function(){
const podium_16bit = (() => {
  // 表彰台　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 44],      // 1: dark outline
    [20, 62, 134],     // 2: blue deep
    [38, 114, 206],    // 3: blue mid
    [82, 170, 242],    // 4: blue bright
    [156, 218, 255],   // 5: blue lit rim glow
    [146, 162, 194],   // 6: white deep shade
    [194, 206, 230],   // 7: white shade
    [230, 238, 250],   // 8: white top main
    [255, 255, 255],   // 9: pure white glow
    [255, 224, 114],   // 10: golden soft top light
    [255, 244, 186],   // 11: golden bright core
    [234, 178, 52],    // 12: golden edge rim
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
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

  // Draw one stepped podium block (front face + oblique receding top plane)
  function drawBlock(x0, x1, yTop, yBot, rimLit, centerGold) {
    const depth = 6;
    // Slight receding top bevel plane (white with subtle golden sheen on center block)
    for (let dy = 0; dy < depth; dy++) {
      const shift = Math.round((depth - dy) * 0.5);
      const y = yTop - depth + dy;
      for (let x = x0 + shift; x <= x1 + shift - 1; x++) {
        let c = 8;
        if (centerGold > 0.15) {
          const dist = Math.abs(x - (x0 + x1) * 0.5 - 1);
          if (centerGold > 0.6 && dist < 5 && dy >= 1 && dy <= 4) c = 11;
          else if (dist < 8 && dy >= 1) c = 10;
          else c = dy === 0 ? 12 : 9;
        } else if (rimLit) {
          c = 9;
        } else if (dy === depth - 1) {
          c = 9;
        } else if (dy === 0) {
          c = 7;
        }
        setPx(x, y, c);
      }
    }

    // Small right oblique blue side face for crisp 3D box read
    for (let y = yTop; y <= yBot; y++) {
      for (let dx = 1; dx <= 3; dx++) {
        const x = x1 + dx;
        const yOff = y - dx * 2;
        if (yOff < yTop - depth + dx * 1) continue;
        setPx(x, yOff, dx === 3 ? 2 : 3);
      }
    }

    // Crisp vertical front panel (white framing band + vibrant blue body)
    for (let y = yTop; y <= yBot; y++) {
      for (let x = x0; x <= x1; x++) {
        let c = 3;
        const isEdgeTop = y <= yTop + 3;
        const isEdgeBot = y >= yBot - 2;
        const isEdgeSide = x <= x0 + 1 || x >= x1 - 1;
        if (isEdgeTop) {
          c = rimLit ? 9 : (y === yTop ? 9 : 8);
          if (centerGold > 0.4 && y === yTop) c = 11;
        } else if (isEdgeBot) {
          c = y === yBot ? 6 : 7;
        } else if (isEdgeSide) {
          c = x <= x0 + 1 ? 8 : 6;
        } else {
          // Royal blue front inset face with subtle diagonal lighting
          c = y < yTop + 7 ? 4 : y > yBot - 5 ? 2 : 3;
          if (x <= x0 + 3) c = rimLit ? 5 : 4;
          else if (x >= x1 - 3) c = 2;
          // Crisp ornamental white stripe inset (no digits!)
          if (y === yTop + 4) c = rimLit ? 5 : 4;
          if (rimLit && y < yTop + 8) c = 5;
        }
        setPx(x, y, c);
      }
    }

    // Subtle crisp dark divider seam between stepped blue rim and white frame
    for (let x = x0; x <= x1; x++) {
      setPx(x, yTop + 3, rimLit ? 5 : 2);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const goldAmt = 0.5 + 0.5 * Math.cos(phase); // peaks at frame 0!

    // Soft opaque golden light beams descending gently onto center 1st-place top deck
    if (goldAmt > 0.2) {
      const beamH = Math.round(goldAmt * 14);
      for (let dy = 1; dy <= beamH; dy++) {
        const y = 21 - dy;
        const hw = Math.round(6 + dy * 0.25);
        for (let x = 35 - hw; x <= 35 + hw; x++) {
          // Dither fade near upper rays (strictly opaque!)
          if (dy > beamH - 4 && ((x + y) & 1)) continue;
          const nd = Math.abs(x - 35) / hw;
          setPx(x, y, nd < 0.45 && dy < beamH - 3 ? 11 : nd < 0.78 ? 10 : 12);
        }
      }
    }

    // Sequential rim-light wave traveling across the three tiers (left -> center -> right)
    const seq = Math.floor((t / N) * 4);
    const litL = (seq === 0 || seq === 3);
    const litC = (seq === 0 || seq === 1);
    const litR = (seq === 2 || seq === 3);

    // Draw side tiers first, then tall center tier crisp in front
    // Left (2nd place height): x 6..25, top 38, bot 57
    drawBlock(6, 25, 38, 57, litL, 0);
    // Right (3rd place height): x 45..63, top 44, bot 57
    drawBlock(45, 63, 44, 57, litR, 0);
    // Center (1st place tallest): x 25..45, top 28, bot 57
    drawBlock(25, 45, 28, 57, litC, goldAmt);

    // Crisp shared dark base line shadow seam under all 3 blocks
    for (let x = 7; x <= 63; x++) setPx(x, 57, 6);

    // Subtle crisp star crest ornament (NOT numbers!) on center block face
    const cx = 35, cy = 42;
    setPx(cx, cy - 3, 10);
    setPx(cx - 1, cy - 2, 10); setPx(cx, cy - 2, 11); setPx(cx + 1, cy - 2, 10);
    setPx(cx - 3, cy - 1, 10); setPx(cx - 2, cy - 1, 10); setPx(cx - 1, cy - 1, 11);
    setPx(cx, cy - 1, 9); setPx(cx + 1, cy - 1, 10); setPx(cx + 2, cy - 1, 10); setPx(cx + 3, cy - 1, 12);
    setPx(cx - 2, cy, 10); setPx(cx - 1, cy, 10); setPx(cx, cy, 10); setPx(cx + 1, cy, 12); setPx(cx + 2, cy, 12);
    setPx(cx - 2, cy + 1, 10); setPx(cx - 1, cy + 1, 12); setPx(cx + 1, cy + 1, 12); setPx(cx + 2, cy + 1, 12);

    // Crisp tiny star gleam sparkle hovering over center when gold peaks
    if (goldAmt > 0.72) {
      setPx(29, 17, 9); setPx(28, 17, 10); setPx(30, 17, 10); setPx(29, 16, 10); setPx(29, 18, 10);
      setPx(41, 15, 9); setPx(40, 15, 10); setPx(42, 15, 10); setPx(41, 14, 10); setPx(41, 16, 10);
    }

    flush();
    return canvas;
  };
})();
return podium_16bit;
},
function(){
const scoreboard_16bit = (() => {
  // 得点板　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 18, 36],      // 1: dark outline
    [22, 34, 68],      // 2: navy frame deep
    [34, 54, 104],     // 3: navy frame mid
    [58, 86, 152],     // 4: navy frame highlight
    [146, 162, 194],   // 5: card white deep shade
    [194, 206, 230],   // 6: card shade
    [232, 238, 250],   // 7: card white face
    [255, 255, 255],   // 8: pure white highlight
    [94, 108, 138],    // 9: ring silver dark
    [168, 184, 214],   // 10: ring silver mid
    [228, 238, 252],   // 11: ring silver bright
    [224, 64, 72],     // 12: left card subtle red accent stripe (no digit)
    [48, 148, 232],    // 13: right card subtle blue accent stripe (no digit)
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function rect(x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) setPx(x, y, c);
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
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

  function drawCard(x0, y0, x1, y1, accentColor) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let c = 7;
        if (y === y0) c = 8;
        else if (y >= y1 - 1) c = 5;
        else if (x === x1) c = 6;
        else if (x === x0) c = 8;
        // Thin colored top tab accent (no digits!)
        if (y >= y0 + 2 && y <= y0 + 4 && x >= x0 + 2 && x <= x1 - 2) c = accentColor;
        // Horizontal faint ring holes near top edge
        if (y === y0 + 1 && (x === x0 + 3 || x === x1 - 3)) c = 2;
        setPx(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Flipping progress for right-most white card (flip up & over top rings then back)
    let flipAngle = 0; // 0 (hanging flat down) -> PI (folded over up) -> 0
    if (t >= 4 && t < 24) {
      flipAngle = Math.sin(((t - 4) / 20) * Math.PI * 0.5) * Math.PI;
    } else if (t >= 24 && t < 40) {
      flipAngle = Math.cos(((t - 24) / 16) * Math.PI * 0.5) * Math.PI;
    }
    if (t === 0) flipAngle = 0.72; // crisp mid-flip preview at frame 0!

    // Rear angled A-frame navy legs peeking out from behind right & left edges
    rect(8, 54, 15, 58, 2);
    rect(56, 54, 63, 58, 2);
    // Subtle dark rear stand easel strut on right side
    for (let y = 26; y <= 57; y++) {
      const rx = 59 + Math.round((y - 26) * 0.14);
      setPx(rx, y, 2); setPx(rx + 1, y, 3);
    }

    // Main navy tabletop flipboard front panel (x: 7..61, y: 20..56)
    for (let y = 20; y <= 56; y++) {
      for (let x = 7; x <= 61; x++) {
        if (y === 20 && (x <= 8 || x >= 60)) continue;
        let c = 3;
        if (y >= 53 || x >= 59) c = 2;
        else if (y <= 22 || x <= 9) c = 4;
        setPx(x, y, c);
      }
    }
    // Bottom navy hinge tray lip
    rect(6, 53, 62, 57, 2);
    rect(7, 53, 61, 54, 4);

    // Recessed darker backing behind the two pairs of white flip cards
    rect(10, 26, 32, 50, 2);
    rect(36, 26, 58, 50, 2);

    // Center divider spine between left & right score sides
    rect(33, 21, 35, 52, 4);
    rect(34, 21, 35, 52, 2);

    // Two white blank flip cards on left side (x: 11..20, 22..31)
    drawCard(11, 27, 20, 49, 12);
    drawCard(22, 27, 31, 49, 12);

    // Two white blank flip cards on right side (left fixed, right card flips up!)
    drawCard(37, 27, 46, 49, 13);
    // Underlying blank card revealed behind flipping right-most card
    drawCard(48, 27, 57, 49, 13);

    // Animated flipping right-most card pivoting around top ring axis (y = 26)
    const hingeY = 26;
    const cardH = 23;
    const cosF = Math.cos(flipAngle);
    const sinF = Math.sin(flipAngle);
    const projH = Math.round(cardH * cosF);
    const xSpread = Math.round(sinF * 3.0);

    if (Math.abs(projH) < 2) {
      // Edge-on moment at apex of flip
      rect(47 - xSpread, hingeY - 1, 58 + xSpread, hingeY + 1, 8);
    } else if (projH > 0) {
      // Hanging down / swinging upward in front
      const yEnd = hingeY + projH;
      for (let y = hingeY + 1; y <= yEnd; y++) {
        const u = (y - hingeY) / Math.max(1, projH);
        const xl = Math.round(48 - xSpread * u);
        const xr = Math.round(57 + xSpread * u);
        for (let x = xl; x <= xr; x++) {
          let c = sinF > 0.35 ? 8 : 7;
          if (y === yEnd) c = 5;
          else if (x === xr || x === xl) c = 6;
          else if (u > 0.08 && u < 0.22 && x > xl + 1 && x < xr - 1) c = 13;
          setPx(x, y, c);
        }
      }
    } else {
      // Folded upward above top edge showing crisp shaded underside
      const yTop = Math.max(4, hingeY + projH);
      for (let y = yTop; y < hingeY; y++) {
        const u = (hingeY - y) / Math.max(1, Math.abs(projH));
        const xl = Math.round(48 - xSpread * u);
        const xr = Math.round(57 + xSpread * u);
        for (let x = xl; x <= xr; x++) {
          let c = 6;
          if (y === yTop) c = 5;
          else if (x === xl || x === xr) c = 7;
          else if (u > 0.5 && u < 0.8) c = 7;
          setPx(x, y, c);
        }
      }
    }

    // Metallic silver spiral binding rings along top edge holding cards
    const ringXs = [14, 18, 25, 29, 40, 44, 51, 55];
    for (const rx of ringXs) {
      setPx(rx, 24, 10); setPx(rx, 25, 11); setPx(rx, 26, 9);
      setPx(rx + 1, 24, 9); setPx(rx + 1, 25, 10);
      setPx(rx, 23, 11);
      setPx(rx + 1, 23, 9);
    }

    flush();
    return canvas;
  };
})();
return scoreboard_16bit;
},
function(){
const fencingfoil_16bit = (() => {
  // フェンシングの剣　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 42],      // 1: dark outline
    [68, 78, 108],     // 2: silver deep
    [122, 138, 170],   // 3: silver mid
    [182, 198, 226],   // 4: silver light
    [228, 238, 255],   // 5: silver bright
    [255, 255, 255],   // 6: pure white glint
    [36, 40, 58],      // 7: grip dark rubber
    [68, 76, 102],     // 8: grip mid sheen
    [168, 42, 52],     // 9: accent red pad inside bell guard
    [232, 86, 88],     // 10: red cushion highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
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
    grid.fill(0);

    // Quick crisp lunge thrust forward (toward top-left) with whip flex on blade!
    let lunge = 0;
    let flex = 0;
    const u = t / N;
    if (u < 0.25) {
      lunge = Math.sin((u / 0.25) * Math.PI * 0.5) * 6.5;
    } else if (u < 0.55) {
      const k = (u - 0.25) / 0.30;
      lunge = 6.5 * (1 - k);
      flex = Math.sin(k * Math.PI * 2.5) * 3.2 * (1 - k * 0.5);
    } else {
      const k = (u - 0.55) / 0.45;
      lunge = -1.2 * Math.sin(k * Math.PI);
    }
    if (t === 0) { lunge = 4.0; flex = 1.6; }

    // Direction: from bottom-right grip (56, 56) toward top-left tip (12, 12)
    const dirX = -0.7071, dirY = -0.7071;
    const perpX = 0.7071, perpY = -0.7071;
    const baseGx = 51 + dirX * lunge;
    const baseGy = 51 + dirY * lunge;

    // Tapered thin steel foil blade stretching from bell guard (s=0) to safety tip (s=46)
    const bladeLen = 46;
    const shineS = ((t * 2.2) % (bladeLen + 14)) - 7;
    for (let s = 0; s <= bladeLen * 2; s++) {
      const k = (s / 2) / bladeLen;
      const dist = s / 2;
      // Whip flex bends blade softly near middle-to-tip
      const bend = flex * Math.sin(k * Math.PI) * (0.4 + k * 0.8);
      const bx = baseGx + dirX * dist + perpX * bend;
      const by = baseGy + dirY * dist + perpY * bend;
      const r = dist < 12 ? 1.55 : dist < 28 ? 1.15 : 0.85;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const px = Math.round(bx + dx);
          const py = Math.round(by + dy);
          const dPerp = (px - bx) * perpX + (py - by) * perpY;
          if (Math.abs(dPerp) <= r) {
            let c = dPerp > 0.2 ? 2 : dPerp < -0.25 ? 5 : 4;
            if (Math.abs(dist - shineS) < 4.5) c = 6;
            setPx(px, py, c);
          }
        }
      }
    }

    // Small rounded foil safety button tip at far top-left
    const tipBend = flex * 0.1;
    const tx = Math.round(baseGx + dirX * bladeLen + perpX * tipBend);
    const ty = Math.round(baseGy + dirY * bladeLen + perpY * tipBend);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        setPx(tx + dx, ty + dy, dx < 0 && dy < 0 ? 6 : dx > 0 && dy > 0 ? 2 : 4);
      }
    }

    // Classic curved grip & pommel extending down-right behind bell guard
    for (let d = 1; d <= 16; d++) {
      const gx = baseGx - dirX * d;
      const gy = baseGy - dirY * d;
      const hw = d > 12 ? 2.5 : 1.9;
      for (let w = -3; w <= 3; w++) {
        const px = Math.round(gx + perpX * w);
        const py = Math.round(gy + perpY * w);
        if (Math.abs(w) <= hw) {
          let c = d > 13 ? (w < 0 ? 5 : 2) : (w < 0 ? 8 : 7);
          if (d <= 12 && d % 3 === 0) c = 2; // grip wrap texture
          setPx(px, py, c);
        }
      }
    }

    // Shiny silver dome-shaped bell guard cupping forward around blade base
    const guardX = baseGx - dirX * 1.5;
    const guardY = baseGy - dirY * 1.5;
    for (let sy = 25; sy < S - 2; sy++) {
      for (let sx = 25; sx < S - 2; sx++) {
        const dx = sx - guardX, dy = sy - guardY;
        const along = dx * dirX + dy * dirY; // + towards tip, - towards grip
        const across = dx * perpX + dy * perpY;
        if (Math.abs(across) > 10.5 || along < -4.5 || along > 5.0) continue;
        // Parabolic bowl curvature facing toward top-left
        const bowl = Math.hypot(across / 10.2, (along + 2.5) / 7.2);
        if (bowl > 1.0) continue;
        let c = 4;
        if (along < -2.2) {
          // Recessed crimson cushion pad inside guard cup
          c = across < 0 ? 10 : 9;
        } else {
          c = across < -3.5 ? 5 : across > 4.5 ? 2 : 4;
          if (bowl > 0.72 && across > 2) c = 2;
          if (Math.hypot(across + 3.5, along - 2.0) < 2.8) c = 6;
        }
        setPx(sx, sy, c);
      }
    }

    // Tiny crisp flash glint at tip at thrust peak
    if (lunge > 4.2) {
      setPx(tx - 2, ty - 2, 6);
      setPx(tx - 3, ty, 5);
      setPx(tx, ty - 3, 5);
    }

    flush();
    return canvas;
  };
})();
return fencingfoil_16bit;
},
function(){
const javelin_16bit = (() => {
  // やり投げのやり　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 20, 38],      // 1: dark outline
    [68, 82, 114],     // 2: silver shaft deep
    [122, 138, 172],   // 3: silver mid
    [182, 198, 226],   // 4: silver light
    [228, 238, 255],   // 5: silver bright
    [255, 255, 255],   // 6: pure white glint
    [144, 22, 42],     // 7: red grip cord deep
    [214, 38, 54],     // 8: red grip cord mid
    [250, 88, 92],     // 9: red grip cord bright
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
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
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const slide = Math.cos(phase) * 4.2; // glides smoothly along diagonal axis!
    const ang = -0.7854; // 45 deg diagonal up-right
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const cx = 36 + cosA * slide;
    const cy = 36 + sinA * slide;

    const glint = 0.5 + 0.5 * Math.cos(phase);

    for (let sy = 2; sy < S - 2; sy++) {
      for (let sx = 2; sx < S - 2; sx++) {
        const dx = sx - cx, dy = sy - cy;
        const lx = dx * cosA + dy * sinA; // -33 (tail) .. +33 (metal tip)
        const ly = -dx * sinA + dy * cosA;
        if (lx < -33.5 || lx > 33.5) continue;

        let hw = 2.0;
        let isTip = false;
        let isGrip = false;
        if (lx > 18) {
          // Sharp aerodynamic conical steel javelin tip
          isTip = true;
          const u = (lx - 18) / 15.5;
          hw = 2.6 * (1 - u * 0.92);
          if (lx < 20.5) hw = 2.8;
        } else if (lx >= -8 && lx <= 8) {
          // Red wound-cord center grip section
          isGrip = true;
          hw = 2.7;
        } else if (lx < -18) {
          // Gently tapering rear tail
          const u = (-lx - 18) / 15.5;
          hw = 2.0 * (1 - u * 0.52);
        } else {
          hw = 2.15;
        }

        if (Math.abs(ly) > hw) continue;
        let c = 4;
        if (isGrip) {
          const cord = (Math.floor(lx + 40) % 2 === 0);
          if (ly < -1.0) c = cord ? 9 : 8;
          else if (ly > 1.2) c = 7;
          else c = cord ? 8 : 7;
          if (Math.abs(lx) > 7.2) c = 2; // crisp metal collar ring clamping cord
        } else if (isTip) {
          c = ly < -0.3 ? 6 : ly < 0.8 ? 5 : 3;
          if (lx < 20.5 && ly > 0.5) c = 2;
        } else {
          c = ly < -0.7 ? 5 : ly < 0.5 ? 4 : ly > 1.2 ? 2 : 3;
          if (lx > -12 && lx < -8 && ly < 0) c = 6;
        }
        setPx(sx, sy, c);
      }
    }

    // Star sparkle gleaming sharply right at the silver javelin tip
    const tipX = Math.round(cx + cosA * 32);
    const tipY = Math.round(cy + sinA * 32);
    if (glint > 0.45) {
      const r = glint > 0.78 ? 4 : 2;
      setPx(tipX, tipY, 6);
      for (let d = 1; d <= r; d++) {
        const sc = d === 1 ? 6 : 5;
        setPx(tipX + d, tipY, sc); setPx(tipX - d, tipY, sc);
        setPx(tipX, tipY + d, sc); setPx(tipX, tipY - d, sc);
      }
    }

    flush();
    return canvas;
  };
})();
return javelin_16bit;
},
function(){
const handgrip_16bit = (() => {
  // ハンドグリップ　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 18, 32],      // 1: dark outline
    [34, 36, 52],      // 2: black grip deep
    [58, 62, 84],      // 3: black grip mid
    [94, 102, 130],    // 4: black grip highlight
    [146, 158, 186],   // 5: grip ridge edge glint
    [76, 86, 114],     // 6: coil silver deep
    [130, 144, 174],   // 7: coil silver mid
    [188, 202, 228],   // 8: coil silver light
    [234, 242, 255],   // 9: coil silver bright
    [255, 255, 255],   // 10: pure white glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(1, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(1, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0;
    const len2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let proj = ((x - x0) * vx + (y - y0) * vy) / len2;
        if (proj < 0) proj = 0; else if (proj > 1) proj = 1;
        const px = x0 + vx * proj, py = y0 + vy * proj;
        const d = Math.hypot(x - px, y - py);
        if (d <= r) setPx(x, y, fn(proj, x - px, y - py, d, r));
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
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
    grid.fill(0);

    // Smooth squeeze cycle: tight close -> slow spring open
    const u = t / N;
    let sq = 0;
    if (u < 0.35) sq = Math.pow(u / 0.35, 1.2);
    else if (u < 0.50) sq = 1.0;
    else sq = 1.0 - Math.sin(((u - 0.50) / 0.50) * Math.PI * 0.5);
    if (t === 0) sq = 0.2;

    const cx = 35, topY = 18;
    const spreadAng = 0.38 - sq * 0.22; // legs squeeze inward symmetrically!

    // Steel spring legs connecting coil ring down into handles
    const drawLeg = (side) => {
      const a = side * spreadAng;
      const sx = cx + side * 6.5 * Math.cos(sq * 0.3);
      const sy = topY + 2;
      const mx = sx + Math.sin(a) * 14;
      const my = sy + Math.cos(a) * 14;
      const ex = sx + Math.sin(a) * 40;
      const ey = sy + Math.cos(a) * 40;

      // Silver steel shaft entering grip handle
      capsule(sx, sy, mx, my, 2.0, (k, dx) => dx < -0.5 ? 9 : dx > 0.7 ? 6 : 8);

      // Ergonomic sculpted black handle grip with finger wave bumps!
      const len = Math.hypot(ex - mx, ey - my);
      const ux = (ex - mx) / len, uy = (ey - my) / len;
      const px = -uy, py = ux;
      for (let s = 0; s <= 28; s++) {
        const k = s / 28;
        const bx = mx + ux * (k * 28);
        const by = my + uy * (k * 28);
        // Sculpted wavy foam/rubber contour ridges
        const groove = Math.sin(k * Math.PI * 6) * 0.7;
        const r = 4.6 + groove;
        capsule(bx, by, bx, by, r, (p, dx, dy, d) => {
          const across = dx * px + dy * py;
          if (side < 0) {
            return across < -2.2 ? 4 : across > 2.4 ? 2 : (groove > 0.35 && across < -0.6 ? 5 : 3);
          } else {
            return across < -2.4 ? 2 : across > 2.2 ? 4 : (groove > 0.35 && across > 0.6 ? 5 : 3);
          }
        });
      }
      // Small bright metallic bottom collar cap on grip
      capsule(ex - ux * 1, ey - uy * 1, ex + ux * 1, ey + uy * 1, 3.8, (k, dx, dy) => dy < 0 ? 4 : 2);
    };

    drawLeg(-1);
    drawLeg(1);

    // Coiled shiny silver torsion spring wrapping tightly at top apex
    const coilR = 8.4 - sq * 1.1; // coil visually tightens as handles squeeze!
    for (let ring = 0; ring < 3; ring++) {
      const off = (ring - 1) * 1.4;
      for (let a = 0; a < Math.PI * 2; a += 0.14) {
        const px = Math.round(cx + Math.cos(a) * (coilR - ring * 0.6) + off * 0.25);
        const py = Math.round(topY + Math.sin(a) * (coilR - ring * 0.6) - off * 0.5);
        const thick = 1.6;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (Math.hypot(dx, dy) <= thick) {
              let c = 7;
              if (Math.sin(a) < -0.3) c = 9;
              else if (Math.sin(a) > 0.45) c = 6;
              else if (Math.cos(a) < -0.5) c = 8;
              setPx(px + dx, py + dy, c);
            }
          }
        }
      }
    }
    // Crisp specular pinpoint on upper-left of spring coil
    setPx(cx - 5, topY - 6, 10);
    setPx(cx - 4, topY - 7, 10);
    setPx(cx - 6, topY - 5, 9);

    // Hollow dark center aperture peeking through torsion coil
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) < 2.6) grid[(topY + dy) * S + (cx + dx)] = 0;
      }
    }

    flush();
    return canvas;
  };
})();
return handgrip_16bit;
},
function(){
const abroller_16bit = (() => {
  // 腹筋ローラー　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 18, 34],      // 1: dark outline
    [32, 34, 48],      // 2: tire black deep
    [54, 58, 78],      // 3: tire black mid
    [86, 94, 120],     // 4: tire tread glint
    [130, 142, 172],   // 5: wheel hub silver / rim
    [206, 218, 240],   // 6: wheel hub highlight
    [20, 66, 142],     // 7: blue foam handle deep
    [36, 124, 218],    // 8: blue foam handle mid
    [82, 180, 250],    // 9: blue foam handle bright
    [164, 224, 255],   // 10: blue foam highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function capsule(x0, y0, x1, y1, r, fn) {
    const minX = Math.max(1, Math.floor(Math.min(x0, x1) - r - 1));
    const maxX = Math.min(S - 2, Math.ceil(Math.max(x0, x1) + r + 1));
    const minY = Math.max(1, Math.floor(Math.min(y0, y1) - r - 1));
    const maxY = Math.min(S - 2, Math.ceil(Math.max(y0, y1) + r + 1));
    const vx = x1 - x0, vy = y1 - y0;
    const len2 = vx * vx + vy * vy || 1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let proj = ((x - x0) * vx + (y - y0) * vy) / len2;
        if (proj < 0) proj = 0; else if (proj > 1) proj = 1;
        const px = x0 + vx * proj, py = y0 + vy * proj;
        const d = Math.hypot(x - px, y - py);
        if (d <= r) setPx(x, y, fn(proj, x - px, y - py, d, r));
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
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
    grid.fill(0);

    // Roll forward & back smoothly; tire tread + rim spokes spin 1 full turn!
    const phase = (t / N) * Math.PI * 2;
    const rollShift = -Math.sin(phase) * 3.0;
    const spinAng = -Math.sin(phase) * Math.PI * 2;
    const cx = 36 + rollShift;
    const cy = 36 - Math.sin(phase) * 1.4;

    // Angled 3/4 oblique axis for blue sponge grip handles sticking out left-back & right-front
    const axX = 0.84, axY = 0.54;
    const shadShift = Math.sin(phase) * 0.45;

    // 1. Rear-left blue foam grip handle protruding behind wheel
    capsule(cx - axX * 8, cy - axY * 8, cx - axX * 22, cy - axY * 22, 4.6, (k, dx, dy) => {
      const ny = (dy * axX - dx * axY) / 4.6;
      if (ny < -0.55 + shadShift * 0.3) return 10;
      if (ny < -0.05) return 9;
      if (ny > 0.55) return 7;
      return 8;
    });
    // Left dark rubber end cap on grip
    capsule(cx - axX * 22, cy - axY * 22, cx - axX * 24, cy - axY * 24, 4.0, (k, dx, dy) => dy < 0 ? 4 : 2);

    // 2. Thick sturdy oblique black roller tire wheel
    const treadOffX = -3.8, treadOffY = 2.6; // visible thick tread band depth
    for (let y = Math.floor(cy - 22); y <= Math.ceil(cy + 24); y++) {
      for (let x = Math.floor(cx - 20); x <= Math.ceil(cx + 20); x++) {
        // Sweep across tread cylinder thickness (back rim -> front face)
        const dFront = Math.hypot((x - cx) / 13.5, (y - cy) / 19.5);
        const dBack = Math.hypot((x - (cx + treadOffX)) / 13.5, (y - (cy + treadOffY)) / 19.5);

        if (dBack <= 1.0 && dFront > 0.90) {
          // Outer rolling rubber tread band with crisp spinning tread notches!
          const a = Math.atan2((y - cy) / 19.5, (x - cx) / 13.5) + spinAng;
          const tread = Math.cos(a * 12.0) > 0.25;
          let c = tread ? 3 : 2;
          if (y < cy - 10) c = tread ? 4 : 3;
          setPx(x, y, c);
        } else if (dFront <= 1.0) {
          // Visible angled wheel disc face + rotating blue/silver spokes
          const ex = (x - cx) / 13.5;
          const ey = (y - cy) / 19.5;
          const a = Math.atan2(ey, ex) + spinAng;
          let c = 2;
          if (dFront > 0.78) {
            const tread = Math.cos(a * 12.0) > 0.3;
            c = ey < -0.35 ? (tread ? 4 : 3) : (tread ? 3 : 2);
          } else if (dFront > 0.65) {
            c = ey < 0 ? 9 : 7; // vibrant blue inner wheel rim accent ring!
          } else if (dFront > 0.25) {
            const spoke = Math.cos(a * 5.0) > 0.45;
            c = spoke ? (ey < 0 ? 6 : 5) : 3;
          } else {
            c = ey < 0 ? 6 : 5; // shiny silver center axle collar
          }
          setPx(x, y, c);
        }
      }
    }
    // Crisp dark rim arc around axle entrance
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) < 2.2) setPx(Math.round(cx + dx), Math.round(cy + dy), 1);
      }
    }

    // 3. Front-right blue sponge grip handle sticking proudly toward viewer-right
    capsule(cx + axX * 1.5, cy + axY * 1.5, cx + axX * 22, cy + axY * 22, 4.9, (k, dx, dy) => {
      const ny = (dy * axX - dx * axY) / 4.9;
      // Subtle molded sponge grip rings + moving shade
      const ring = Math.sin(k * Math.PI * 10) > 0.75;
      if (ring) return ny < -0.2 ? 9 : 7;
      if (ny < -0.58 + shadShift * 0.25) return 10;
      if (ny < -0.02 + shadShift * 0.2) return 9;
      if (ny > 0.50) return 7;
      return 8;
    });
    // Right dark end cap facing viewer
    capsule(cx + axX * 21.5, cy + axY * 21.5, cx + axX * 23.5, cy + axY * 23.5, 4.2, (k, dx, dy) => dy < 0 ? 4 : 2);

    flush();
    return canvas;
  };
})();
return abroller_16bit;
},
function(){
const cleats_16bit = (() => {
  // サッカースパイク　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 20, 40],      // 1: dark outline
    [138, 152, 184],   // 2: white boot deep shade
    [186, 200, 226],   // 3: white boot shade
    [228, 236, 248],   // 4: white boot main
    [255, 255, 255],   // 5: pure white highlight / gloss
    [20, 68, 156],     // 6: blue stream deep
    [42, 134, 228],    // 7: blue stream vivid
    [118, 202, 252],   // 8: blue bright highlight
    [32, 34, 52],      // 9: black cleat stud / sole deep
    [66, 72, 98],      // 10: sole mid sheen
    [108, 118, 146],   // 11: stud metal rim glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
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
    grid.fill(0);

    // Pivot on toe tip so heel lifts smoothly up & down like about to sprint!
    const phase = (t / N) * Math.PI * 2;
    const liftAng = 0.14 * (0.5 + 0.5 * Math.cos(phase)); // lifted cleanly at frame 0!
    const cosA = Math.cos(liftAng), sinA = Math.sin(liftAng);
    const pivX = 56, pivY = 48;
    const shinePos = 10 + ((t * 1.9) % 58);

    // Studs along bottom sole (x positions in local cleat coords)
    const studXs = [15, 22, 39, 47, 54];

    for (let sy = 4; sy < S - 2; sy++) {
      for (let sx = 4; sx < S - 2; sx++) {
        const dx = sx - pivX, dy = sy - pivY;
        const x = pivX + dx * cosA + dy * sinA;
        const y = pivY - dx * sinA + dy * cosA;
        let c = 0;

        // Black cleat studs under soleplate
        for (const stX of studXs) {
          if (x >= stX - 2.2 && x <= stX + 2.2 && y >= 46.5 && y <= 52.0) {
            const tap = (y - 46.5) / 5.5;
            if (Math.abs(x - stX) <= 2.2 - tap * 0.7) {
              c = x < stX - 0.3 ? 11 : y > 50 ? 9 : 10;
            }
          }
        }

        // Sleek right-facing soccer cleat upper body (x: 10..62)
        if (x >= 10 && x <= 62) {
          // Curved profile top & bottom edge
          let topY, botY = 45.5;
          if (x < 14) {
            // Rounded back heel cup
            topY = 26 + (14 - x) * 1.6;
            botY = 45.0 - (14 - x) * 0.5;
          } else if (x < 22) {
            // Scooped ankle collar curving gracefully down
            const u = (x - 14) / 8;
            topY = 26.0 + Math.sin(u * Math.PI) * 5.2;
          } else if (x < 33) {
            // Tongue rising softly then meeting laced instep
            const u = (x - 22) / 11;
            topY = 26.5 - Math.sin(u * Math.PI * 0.85) * 4.5 + u * 5.0;
          } else if (x < 56) {
            // Sloped athletic instep down toward pointed toe box
            const u = (x - 33) / 23;
            topY = 29.0 + u * 9.5;
          } else {
            // Sleek rounded toe nose
            const u = (x - 56) / 6;
            topY = 38.5 + u * u * 4.5;
            botY = 45.5 - u * u * 1.5;
          }

          if (y >= topY && y <= botY) {
            // Thin dark sole plate along bottom
            if (y >= botY - 2.6) {
              c = (y < botY - 1.4 && x > 18 && x < 50) ? 10 : 9;
            } else {
              // Crisp white synthetic leather upper
              c = 4;
              if (y <= topY + 2.2) c = 5;
              else if (y >= botY - 5.2) c = 3;
              if (x < 14 || x > 56) c = 3;
              // Dark ankle collar hollow interior hint at very top-left
              if (x >= 16 && x <= 26 && y >= topY && y <= topY + 2.5) c = 6;

              // Dynamic flowing blue streamline graphics swooshing side-to-toe!
              const wave1 = 36.5 - Math.sin((x - 10) * 0.085) * 5.5 + (x - 24) * 0.14;
              const wave2 = 40.5 - Math.sin((x - 12) * 0.09) * 3.8 + (x - 24) * 0.10;
              if (x >= 12 && x <= 53 && Math.abs(y - wave1) < 2.2) {
                c = y < wave1 - 0.6 ? 8 : y > wave1 + 1.0 ? 6 : 7;
              } else if (x >= 16 && x <= 46 && Math.abs(y - wave2) < 1.3) {
                c = 7;
              }
              // Heel blue cap patch
              if (x <= 18 && y >= 33 && y <= botY - 3) {
                c = x < 14 ? 6 : 7;
              }

              // Crisp angled white/dark lace straps across instep
              if (x >= 32 && x <= 44 && y >= topY && y <= topY + 3.0 && Math.round(x) % 3 === 0) {
                c = 2;
              }

              // Moving crisp glossy sheen gliding across side face
              const sd = (x + y * 0.45) - shinePos;
              if (sd >= -1.6 && sd <= 1.4 && c === 4) c = 5;
              else if (sd >= -1.2 && sd <= 1.2 && c === 7) c = 8;
            }
          }
        }

        if (c) setPx(sx, sy, c);
      }
    }

    flush();
    return canvas;
  };
})();
return cleats_16bit;
},
function(){
const catcherhelmet_16bit = (() => {
  // 野球ヘルメット　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [14, 16, 34],      // 1: dark outline
    [22, 38, 86],      // 2: navy shell deep
    [38, 72, 148],     // 3: navy shell mid
    [68, 114, 206],    // 4: navy shell bright
    [126, 174, 240],   // 5: glossy blue sheen band
    [214, 236, 255],   // 6: pale gloss glint
    [255, 255, 255],   // 7: pure white highlight
    [28, 32, 52],      // 8: interior dark padding
    [66, 78, 110],     // 9: padding rim
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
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
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const tilt = 0.065 * Math.cos(phase); // gentle tilt rock
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const cx = 32, cy = 35;
    // White glossy reflection band gliding smoothly from back-left to front-right
    const shineX = -26 + ((t * 1.9) % 66);

    for (let sy = 2; sy < S - 2; sy++) {
      for (let sx = 2; sx < S - 2; sx++) {
        const dx = sx - cx, dy = sy - cy;
        const x = dx * cosA + dy * sinA;
        const y = -dx * sinA + dy * cosA;
        let c = 0;

        // Right-facing baseball batter's helmet dome
        const dDome = Math.hypot(x / 22.0, (y + 2.0) / 21.0);
        const inDome = dDome <= 1.0 && (y <= 11.5 || x < 2.0);
        // Sculpted lower rear skirt curving around ear/jaw
        const inRear = x >= -22.5 && x <= -1.0 && y >= 5.0 && y <= 17.0 && Math.hypot((x + 11.5) / 11.2, (y - 5.0) / 12.2) <= 1.0;
        // Side single ear-flap guard extending downward on viewer-facing side!
        const inEarFlap = x >= -13.0 && x <= 7.0 && y >= 8.0 && y <= 23.5 &&
          Math.hypot((x + 3.0) / 10.2, (y - 10.0) / 13.5) <= 1.0 &&
          !(x > 2.5 && y > 18.0 && Math.hypot(x - 2.5, y - 18.0) > 5.0);
        // Classic stiff forward brim visor pointing right
        const inBrim = x >= 11.0 && x <= 32.5 && y >= 4.0 && y <= 12.5 &&
          y >= 3.8 + (x - 11.0) * 0.20 &&
          y <= 10.0 + (x - 11.0) * 0.10 - (x > 29 ? (x - 29) * 0.5 : 0);

        if (inDome || inRear || inEarFlap || inBrim) {
          c = 3;
          if (inBrim) {
            c = y < 6.8 + (x - 11.0) * 0.15 ? 4 : 2;
            if (x > 26 && y < 8.5) c = 5;
          } else {
            // Smooth spherical glossy shading
            const ld = Math.hypot((x + 7) / 18, (y + 10) / 16);
            if (ld < 0.42) c = 4;
            else if (x > 11 || y > 14 || (dDome > 0.90 && x + y > 6)) c = 2;

            // Ear flap dark recessed edge & hollow center circular ear hole!
            if (inEarFlap && y > 9.5) {
              const eDist = Math.hypot(x + 3.0, y - 16.0);
              if (eDist < 3.0) {
                c = eDist < 1.8 ? 8 : 9;
              } else if (Math.hypot((x + 3.0) / 10.2, (y - 10.0) / 13.5) > 0.85) {
                c = 2;
              } else {
                c = x < -4 ? 4 : 3;
              }
            }
            // Subtle molded front temple ridge crease
            if (Math.abs(x - 11.5) < 1.0 && y >= 3 && y <= 10) c = 2;
            // Small dark air vent holes along top crown
            if ((Math.hypot(x + 1, y + 17) < 1.4) || (Math.hypot(x + 9, y + 15) < 1.3)) {
              c = 2;
            }
          }

          // Glossy white diagonal reflection band sweeping from back to front!
          if (c !== 8 && c !== 9) {
            const sd = (x + y * 0.48) - shineX;
            if (sd >= -2.2 && sd <= 1.8) c = 7;
            else if (sd > 1.8 && sd <= 4.4) c = 6;
            else if (sd >= -4.8 && sd < -2.2) c = 5;
          }
          // Subtle constant crisp rim glint near crown
          if (y >= -18 && y <= -14 && x >= -10 && x <= 4 && c === 3) c = 4;

          setPx(sx, sy, c);
        }

        // Visible inner dark lining peeking slightly under front brim arch
        if (x >= 11 && x <= 19 && y >= 10.5 && y <= 13.0 && !grid[sy * S + sx]) {
          if (y <= 11.2 + (19 - x) * 0.16) setPx(sx, sy, 8);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return catcherhelmet_16bit;
},
function(){
const cricketbat_16bit = (() => {
  // クリケットバット　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 20, 18],      // 1: dark outline
    [136, 86, 44],     // 2: willow wood deep edge
    [186, 132, 74],    // 3: wood shade / bevel
    [224, 174, 108],   // 4: wood mid
    [244, 206, 146],   // 5: wood bright face
    [255, 236, 194],   // 6: wood highlight crest
    [20, 68, 152],     // 7: blue grip deep
    [42, 132, 224],    // 8: blue grip mid
    [114, 200, 252],   // 9: blue grip highlight
    [216, 238, 255],   // 10: blue grip sheen
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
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
    grid.fill(0);

    // Swing lightly back then forward around top handle grip pivot!
    const u = t / N;
    let swing = 0;
    if (u < 0.30) swing = -0.22 * Math.sin((u / 0.30) * Math.PI * 0.5);
    else if (u < 0.62) swing = -0.22 + 0.52 * Math.sin(((u - 0.30) / 0.32) * Math.PI * 0.5);
    else swing = 0.30 * (1 - Math.sin(((u - 0.62) / 0.38) * Math.PI * 0.5));
    if (t === 0) swing = 0.16;

    const pivX = 16, pivY = 16; // grip top pivot!
    const baseAng = 0.72 + swing; // angling diagonally down-right
    const cosA = Math.cos(baseAng), sinA = Math.sin(baseAng);

    for (let sy = 2; sy < S - 2; sy++) {
      for (let sx = 2; sx < S - 2; sx++) {
        const dx = sx - pivX, dy = sy - pivY;
        const lx = dx * cosA + dy * sinA; // 0 (grip top) -> 56 (blade toe)
        const ly = -dx * sinA + dy * cosA;
        if (lx < -3 || lx > 57) continue;

        let c = 0;
        // Blue rubber wrapped grip handle (lx: -2..19)
        if (lx <= 19.5) {
          const rGrip = lx < 0.5 ? 3.2 : 2.9;
          if (Math.abs(ly) <= rGrip) {
            const band = (Math.floor(lx + 10) % 3 === 0);
            if (lx > 17.5) c = 2; // dark binding collar
            else if (ly < -1.0) c = band ? 10 : 9;
            else if (ly > 1.2) c = 7;
            else c = band ? 7 : 8;
          }
        }
        // Tapered wooden splice shoulders joining handle to wide flat willow blade
        else if (lx < 25.0) {
          const u2 = (lx - 19.5) / 5.5;
          const hw = 3.0 + u2 * 6.0;
          if (Math.abs(ly) <= hw) {
            c = ly < 0 ? 5 : ly > hw - 1.8 ? 2 : 3;
            // Traditional dark V-shaped splice seam
            if (Math.abs(ly) < (1 - u2) * 3.0 + 0.6) c = 2;
          }
        }
        // Wide flat cricket bat blade with central ridge spine & curved bottom toe
        else {
          let hw = 9.0;
          if (lx > 51.0) {
            const u2 = (lx - 51.0) / 6.0;
            hw = 9.0 * Math.sqrt(Math.max(0, 1 - u2 * u2 * 0.82));
          }
          if (Math.abs(ly) <= hw) {
            // Subtle thickness underside edge for 3D wood slab weight
            if (ly > hw - 2.0 || lx > 55.2) c = 2;
            else if (ly < -hw + 1.8) c = 6;
            else if (Math.abs(ly) < 1.3) c = 6; // raised center spine ridge
            else if (ly > 1.3) c = 3;
            else c = 5;

            // Fine willow vertical wood grain streaks running along blade
            const grain = Math.sin(ly * 1.6 + Math.sin(lx * 0.25) * 0.8);
            if (grain > 0.82 && ly < hw - 2.2 && ly > -hw + 2.0) c = 4;

            // Crisp moving gleam band near sweet spot
            const sd = (lx - 26) - (swing * 35 + 16);
            if (Math.abs(sd) < 2.2 && ly < hw - 2.4 && c >= 4) c = 6;
          }
        }

        if (c) setPx(sx, sy, c);
      }
    }

    flush();
    return canvas;
  };
})();
return cricketbat_16bit;
}
]);
