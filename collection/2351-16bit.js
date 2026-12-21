window.pixelBatch("2351-16bit",[
function(){
const abtesting_16bit = (() => {
  // AB比較テスト　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 22, 42],      // 1: dark outline
    // Left blue card
    [22, 54, 128],     // 2: blue deep lip
    [34, 96, 206],     // 3: blue header / accent
    [76, 152, 244],    // 4: blue bevel highlight
    [194, 224, 255],   // 5: blue pale face
    [238, 246, 255],   // 6: blue crisp card white-blue
    [142, 182, 228],   // 7: blue placeholder bar
    // Right orange card
    [144, 58, 16],     // 8: orange deep lip
    [228, 108, 28],    // 9: orange header / accent
    [252, 162, 62],    // 10: orange bevel highlight
    [255, 224, 186],   // 11: orange pale face
    [255, 246, 232],   // 12: orange crisp card cream
    [242, 182, 122],   // 13: orange placeholder bar
    // Fulcrum stand
    [42, 52, 82],      // 14: pivot shadow
    [78, 94, 134],     // 15: pivot mid
    [144, 164, 204],   // 16: pivot highlight
    // Golden star
    [168, 94, 14],     // 17: star dark gold
    [238, 174, 24],    // 18: star mid gold
    [255, 224, 68],    // 19: star bright gold
    [255, 254, 224],   // 20: star specular white
    // Dark outline for star
    [48, 28, 12],      // 21: warm brown-black outline
  ];

  const grid = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    grid[y * S + x] = c;
  }

  function drawCard(cx, cy, ang, theme) {
    const hw = 11.2, hh = 15.2, r = 2.8;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const lip = theme === 0 ? 2 : 8;
    const hdr = theme === 0 ? 3 : 9;
    const hi  = theme === 0 ? 4 : 10;
    const mid = theme === 0 ? 5 : 11;
    const face = theme === 0 ? 6 : 12;
    const bar = theme === 0 ? 7 : 13;

    const bound = 21;
    const x0 = Math.max(2, Math.floor(cx - bound));
    const x1 = Math.min(S - 3, Math.ceil(cx + bound));
    const y0 = Math.max(2, Math.floor(cy - bound));
    const y1 = Math.min(S - 3, Math.ceil(cy + bound));

    const mask = new Uint8Array((x1 - x0 + 1) * (y1 - y0 + 1));
    const mw = x1 - x0 + 1;

    function sdfCard(lx, ly) {
      const qx = Math.max(0, Math.abs(lx) - (hw - r));
      const qy = Math.max(0, Math.abs(ly) - (hh - r));
      return Math.hypot(qx, qy) - r;
    }

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const d = sdfCard(lx, ly);
        if (d <= 0.1) {
          mask[(y - y0) * mw + (x - x0)] = 1;
        }
      }
    }

    // Dark outline around rotated card
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const mi = (y - y0) * mw + (x - x0);
        if (mask[mi]) continue;
        const l = x > x0 ? mask[mi - 1] : 0;
        const ri = x < x1 ? mask[mi + 1] : 0;
        const u = y > y0 ? mask[mi - mw] : 0;
        const dn = y < y1 ? mask[mi + mw] : 0;
        if (l || ri || u || dn) setPx(x, y, 1);
      }
    }

    // Card interior shading (no letters or digits)
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!mask[(y - y0) * mw + (x - x0)]) continue;
        const dx = x - cx, dy = y - cy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        let c = face;

        if (ly > hh - 3.0) {
          c = lip;
        } else if (ly < -hh + 6.5) {
          if (ly < -hh + 2.0) c = hi;
          else if (ly > -hh + 5.2) c = lip;
          else c = hdr;
        } else {
          // Subtle bevel frame
          if (lx < -hw + 1.5 || ly > hh - 4.0) c = mid;
          if (lx > hw - 1.7) c = mid;
          // Abstract horizontal media block + short placeholder lines (no text)
          if (ly >= -5.5 && ly <= 0.5 && Math.abs(lx) <= 7.2) {
            c = ly < -3.6 ? hi : hdr;
          } else if (ly >= 3.2 && ly <= 5.2 && lx >= -7.2 && lx <= 6.8) {
            c = bar;
          } else if (ly >= 7.2 && ly <= 9.0 && lx >= -7.2 && lx <= 2.4) {
            c = bar;
          }
        }
        setPx(x, y, c);
      }
    }
  }

  function drawStar(cx, cy, outerR, gleam) {
    const innerR = outerR * 0.45;
    const x0 = Math.max(2, Math.floor(cx - outerR - 2));
    const x1 = Math.min(S - 3, Math.ceil(cx + outerR + 2));
    const y0 = Math.max(2, Math.floor(cy - outerR - 2));
    const y1 = Math.min(S - 3, Math.ceil(cy + outerR + 2));
    const mw = x1 - x0 + 1;
    const mask = new Uint8Array(mw * (y1 - y0 + 1));

    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * (Math.PI / 5);
      const rad = (i & 1) === 0 ? outerR : innerR;
      pts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
    }

    function insidePoly(px, py) {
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

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (insidePoly(x - cx, y - cy)) mask[(y - y0) * mw + (x - x0)] = 1;
      }
    }

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const mi = (y - y0) * mw + (x - x0);
        if (mask[mi]) continue;
        const l = x > x0 ? mask[mi - 1] : 0;
        const r = x < x1 ? mask[mi + 1] : 0;
        const u = y > y0 ? mask[mi - mw] : 0;
        const d = y < y1 ? mask[mi + mw] : 0;
        if (l || r || u || d) setPx(x, y, 21);
      }
    }

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!mask[(y - y0) * mw + (x - x0)]) continue;
        const dx = x - cx, dy = y - cy;
        let c = 19;
        if (dy > 1.8 || dx > 2.4) c = 17;
        else if (dx > 0.2 && dy > 0) c = 18;
        else if (dx < 0 && dy < 0.8) c = gleam > 0.4 ? 20 : 19;
        if (gleam > 0.6 && Math.hypot(dx, dy) < outerR * 0.45) c = 20;
        setPx(x, y, c);
      }
    }

    // Crisp sparkle rays when star glows brightly
    if (gleam > 0.45) {
      const rx = Math.round(cx + outerR * 0.9);
      const ry = Math.round(cy - outerR * 0.72);
      setPx(rx, ry, 20);
      setPx(rx - 1, ry, 19); setPx(rx + 1, ry, 19);
      setPx(rx, ry - 1, 19); setPx(rx, ry + 1, 19);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    grid.fill(0);

    // Seesaw beam & small dark triangular fulcrum at bottom
    const beamAng = -0.105 * Math.cos(ph); // frame=0: left lower, right orange lifted!
    for (let x = 14; x <= 53; x++) {
      const dx = x - 33.5;
      const by = Math.round(52.5 + Math.sin(beamAng) * dx);
      setPx(x, by - 2, 1);
      setPx(x, by - 1, 16);
      setPx(x, by, 15);
      setPx(x, by + 1, 14);
      setPx(x, by + 2, 1);
    }
    // Fulcrum triangle
    for (let dy = 0; dy <= 7; dy++) {
      const hw = Math.round(dy * 0.78);
      const py = 52 + dy;
      for (let dx = -hw - 1; dx <= hw + 1; dx++) {
        let c = 15;
        if (Math.abs(dx) === hw + 1 || dy === 7) c = 1;
        else if (dx <= -1 && dy < 6) c = 16;
        else if (dx >= 2) c = 14;
        setPx(33 + dx, py, c);
      }
    }

    // Two tilted cards rocking like a seesaw
    const leftLift = 3.6 * Math.cos(ph);
    const rightLift = -3.6 * Math.cos(ph);
    drawCard(19.5, 36.5 + leftLift, beamAng * 0.85, 0);
    drawCard(47.5, 36.5 + rightLift, beamAng * 0.85, 1);

    // Winning golden star bouncing brightly above right orange card
    const winWave = 0.5 + 0.5 * Math.cos(ph);
    const bounce = Math.abs(Math.sin(ph * 2)) * 2.2 * winWave;
    const starR = 6.2 + winWave * 1.4;
    const starY = 14.5 + rightLift * 0.7 - bounce;
    drawStar(47.5, starY, starR, winWave);

    for (let i = 0; i < S * S; i++) {
      const c = grid[i];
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
return abtesting_16bit;
},
function(){
const kanbanboard_16bit = (() => {
  // カンバンボード　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 16, 30],      // 1: dark outline
    // Deep navy outer board
    [20, 28, 56],      // 2: board deep bottom lip
    [32, 44, 82],      // 3: board mid navy
    [56, 76, 126],     // 4: board upper bevel
    [102, 128, 184],   // 5: board corner glint
    // Recessed column lanes
    [14, 20, 40],      // 6: lane top inner shadow
    [22, 32, 60],      // 7: lane interior
    [40, 56, 98],      // 8: lane subtle divider bevel
    // Subtle lane header accent bars
    [68, 118, 198],    // 9: col 0 header blue
    [56, 162, 152],    // 10: col 1 header teal
    [62, 182, 108],    // 11: col 2 header emerald
    // Bright cyan mini-cards
    [18, 72, 130],     // 12: card shadow lip
    [38, 144, 218],    // 13: card side/lower cyan
    [88, 204, 248],    // 14: card bright cyan body
    [176, 240, 255],   // 15: card upper bevel highlight
    [244, 253, 255],   // 16: card white specular glint
    [22, 104, 168],    // 17: card subtle blank stripe
    // Card lift shadow
    [8, 12, 24],       // 18: drop shadow on lane
  ];

  const grid = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }

  function drawCard(x0, y0, lifted, glow) {
    const w = 12, h = 10, r = 2;
    const x1 = x0 + w - 1, y1 = y0 + h - 1;

    if (lifted > 0) {
      const sy = Math.round(lifted * 3 + 2);
      const sx = Math.round(lifted * 1.5 + 1);
      for (let y = y0 + sy; y <= y1 + sy; y++) {
        for (let x = x0 + sx; x <= x1 + sx; x++) {
          if (x >= 8 && x <= 59 && y >= 15 && y <= 50) {
            if (inRoundRect(x, y, x0 + sx, y0 + sy, x1 + sx, y1 + sy, r)) {
              grid[y * S + x] = 18;
            }
          }
        }
      }
    }

    // Card dark outline halo
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, r) &&
            inRoundRect(x, y, x0 - 1, y0 - 1, x1 + 1, y1 + 1, r + 1)) {
          if (x >= 1 && x < S - 1 && y >= 1 && y < S - 1) grid[y * S + x] = 1;
        }
      }
    }

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, r)) continue;
        let c = 14;
        if (y === y1) c = 12;
        else if (y === y1 - 1) c = 13;
        else if (y === y0) c = glow ? 16 : 15;
        else if (y === y0 + 1) c = glow ? 16 : 15;
        else if (y === y0 + 4 && x >= x0 + 2 && x <= x1 - 3) c = 17;
        else if (y === y0 + 6 && x >= x0 + 2 && x <= x0 + 6) c = 17;
        if (x === x0 && y < y1 - 1) c = glow ? 16 : 15;
        if (x === x1 && y > y0 + 1) c = 13;
        grid[y * S + x] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Phase offset so frame=0 catches the card floating mid-move from left to center!
    const u = ((t / N) + 0.14) % 1;
    grid.fill(0);

    // Board body x=6..61 (56px), y=12..55 (44px) -> occ = 56/68 = 82.4%
    const bx0 = 6, by0 = 12, bx1 = 61, by1 = 55, brad = 6;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (!inRoundRect(x, y, bx0, by0, bx1, by1, brad)) continue;
        const inner = inRoundRect(x, y, bx0 + 1, by0 + 1, bx1 - 1, by1 - 1, brad - 1);
        if (!inner) {
          grid[y * S + x] = 1;
          continue;
        }
        let c = 3;
        if (y === by0 + 1) c = 4;
        else if (y === by0 + 2 && x >= bx0 + 6 && x <= bx1 - 8) c = 5;
        else if (y >= by1 - 3) c = 2;
        else if (y === by1 - 4 && x >= bx0 + 5 && x <= bx1 - 5) c = 4;
        else if (x === bx0 + 1) c = 4;
        else if (x === bx1 - 1) c = 2;
        grid[y * S + x] = c;
      }
    }

    // 3 vertical recessed lanes inside board
    const laneXs = [10, 27, 44];
    const laneW = 14;
    const ly0 = 17, ly1 = 49;
    const hdrColors = [9, 10, 11];
    for (let i = 0; i < 3; i++) {
      const lx0 = laneXs[i];
      const lx1 = lx0 + laneW - 1;
      for (let y = ly0; y <= ly1; y++) {
        for (let x = lx0; x <= lx1; x++) {
          if (!inRoundRect(x, y, lx0, ly0, lx1, ly1, 2)) continue;
          let c = 7;
          if (y <= ly0 + 1 || x === lx0) c = 6;
          if (y >= ly0 + 2 && y <= ly0 + 4 && x >= lx0 + 2 && x <= lx1 - 2) {
            c = hdrColors[i];
          }
          if (y === ly1 && x > lx0 + 1 && x < lx1 - 1) c = 8;
          grid[y * S + x] = c;
        }
      }
    }

    // Fixed cards (3 total cyan cards including the moving one!)
    // Middle lane lower static card
    drawCard(28, 36, 0, false);
    // Right lane upper static card
    drawCard(45, 25, 0, false);

    // Animated card moving smoothly from Left lane (11, 25) -> Middle lane (28, 24) -> back
    let mv = 0;
    let lift = 0;
    if (u < 0.08) {
      mv = 0;
      lift = 0;
    } else if (u < 0.36) {
      const p = (u - 0.08) / 0.28;
      mv = ease(p);
      lift = Math.sin(p * Math.PI);
    } else if (u < 0.56) {
      mv = 1;
      lift = 0;
    } else if (u < 0.84) {
      const p = (u - 0.56) / 0.28;
      mv = 1 - ease(p);
      lift = Math.sin(p * Math.PI);
    } else {
      mv = 0;
      lift = 0;
    }

    const cx = Math.round(11 + mv * 17);
    const cy = Math.round(25 - mv * 1 - lift * 4.2);
    drawCard(cx, cy, lift, lift > 0.25);

    for (let i = 0; i < S * S; i++) {
      const c = grid[i];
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
return kanbanboard_16bit;
},
function(){
const timelineview_16bit = (() => {
  // タイムライン表示　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 22, 44],      // 1: dark outline
    // Blue timeline axis & stems
    [22, 56, 134],     // 2: axis deep shadow
    [34, 108, 218],    // 3: axis mid blue
    [82, 172, 252],    // 4: axis bright cyan-blue
    [186, 232, 255],   // 5: axis highlight
    [255, 255, 255],   // 6: pure white flash
    // Band 1: coral orange (top left)
    [136, 44, 24],     // 7: shadow
    [226, 94, 42],     // 8: mid
    [252, 156, 92],    // 9: bright
    [255, 218, 178],   // 10: highlight
    // Band 2: emerald green (bottom center)
    [16, 86, 46],      // 11: shadow
    [34, 168, 82],     // 12: mid
    [98, 228, 126],    // 13: bright
    [206, 255, 212],   // 14: highlight
    // Band 3: golden amber (top right)
    [146, 86, 14],     // 15: shadow
    [230, 158, 24],    // 16: mid
    [255, 214, 74],    // 17: bright
    [255, 248, 198],   // 18: highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function drawBand(x0, y0, maxW, h, prog, palBase, glow) {
    const w = Math.round(maxW * prog);
    if (w < 4) return;
    const x1 = x0 + w - 1;
    const y1 = y0 + h - 1;
    const r = 3;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, r)) continue;
        let c = palBase + 1;
        if (y === y1) c = palBase;
        else if (y === y1 - 1) c = palBase;
        else if (y === y0) c = glow > 0.45 ? 6 : palBase + 3;
        else if (y === y0 + 1) c = glow > 0.35 ? palBase + 3 : palBase + 2;
        else if (y <= y0 + 3) c = glow > 0.55 ? palBase + 3 : palBase + 1;
        if (glow > 0.7 && y >= y0 + 1 && y <= y0 + 4) c = palBase + 3;
        // Subtle tip flash when actively extending
        if (prog > 0.08 && prog < 0.99 && x >= x1 - 2) c = 6;
        grid[y * S + x] = c;
      }
    }
  }

  function drawNode(cx, cy, lit) {
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.6) continue;
        let c = 3;
        if (d > 3.5) c = 1;
        else if (d <= 1.7) c = lit > 0.35 ? 6 : 5;
        else if (dx < 0 && dy < 0) c = lit > 0.25 ? 6 : 4;
        else if (dx > 1.2 || dy > 1.2) c = 2;
        else c = lit > 0.5 ? 5 : 4;
        grid[(cy + dy) * S + (cx + dx)] = c;
      }
    }
  }

  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Offset so frame=0 showcases all 3 glowing horizontal bands!
    const u = ((t / N) + 0.68) % 1;
    grid.fill(0);

    let p0, p1, p2, g0 = 0, g1 = 0, g2 = 0;
    if (u < 0.24) {
      p0 = ease(u / 0.18); p1 = 0; p2 = 0;
      g0 = p0 > 0.5 ? 0.8 : 0.4;
    } else if (u < 0.46) {
      p0 = 1; p1 = ease((u - 0.24) / 0.18); p2 = 0;
      g1 = p1 > 0.5 ? 0.8 : 0.4;
    } else if (u < 0.66) {
      p0 = 1; p1 = 1; p2 = ease((u - 0.46) / 0.18);
      g2 = p2 > 0.5 ? 0.8 : 0.4;
    } else if (u < 0.84) {
      p0 = 1; p1 = 1; p2 = 1;
      const all = Math.sin(((u - 0.66) / 0.18) * Math.PI);
      g0 = g1 = g2 = all;
    } else {
      const k = 1 - ease((u - 0.84) / 0.16);
      p0 = k; p1 = k; p2 = k;
    }

    // Vertical stems connecting nodes to bands
    const stems = [
      { x: 16, y0: 21, y1: 31, p: p0, g: g0 },
      { x: 34, y0: 36, y1: 45, p: p1, g: g1 },
      { x: 52, y0: 21, y1: 31, p: p2, g: g2 },
    ];
    for (const s of stems) {
      if (s.p <= 0.02) continue;
      for (let y = s.y0; y <= s.y1; y++) {
        grid[y * S + (s.x - 1)] = 4;
        grid[y * S + s.x] = s.g > 0.45 ? 6 : 3;
        grid[y * S + (s.x + 1)] = 2;
      }
    }

    // Three staggered color bands alternating above and below the axis
    drawBand(10, 12, 23, 10, p0, 7, g0);   // orange top-left
    drawBand(22, 45, 25, 10, p1, 11, g1);  // green bottom-center
    drawBand(38, 12, 21, 10, p2, 15, g2);  // amber top-right

    // Horizontal blue time axis (x=6..61 -> 56px wide -> occ 82.4%)
    for (let y = 31; y <= 36; y++) {
      for (let x = 6; x <= 61; x++) {
        if (!inRoundRect(x, y, 6, 31, 61, 36, 2)) continue;
        let c = 3;
        if (y === 31) c = 5;
        else if (y === 32) c = 4;
        else if (y === 36) c = 2;
        else if (y === 35) c = 2;
        grid[y * S + x] = c;
      }
    }

    // Three circular timeline nodes
    drawNode(16, 33, g0);
    drawNode(34, 33, g1);
    drawNode(52, 33, g2);

    // Crisp 1px dark outline around entire composition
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
    return canvas;
  };
})();
return timelineview_16bit;
},
function(){
const ganttbars_16bit = (() => {
  // スケジュール帯　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 22, 42],      // 1: dark outline
    // Thin vertical guide dividers
    [98, 114, 146],    // 2: divider shadow
    [156, 174, 206],   // 3: divider mid light gray-blue
    [206, 218, 238],   // 4: divider highlight
    // Bar 1: blue
    [18, 52, 126],     // 5: blue deep lip
    [34, 108, 214],    // 6: blue mid
    [88, 176, 252],    // 7: blue bright bevel
    [192, 234, 255],   // 8: blue gleam
    // Bar 2: emerald green
    [14, 82, 44],      // 9: green deep lip
    [30, 168, 82],     // 10: green mid
    [96, 230, 126],    // 11: green bright bevel
    [208, 255, 212],   // 12: green gleam
    // Bar 3: warm orange
    [138, 56, 16],     // 13: orange deep lip
    [228, 112, 28],    // 14: orange mid
    [252, 172, 74],    // 15: orange bright bevel
    [255, 232, 186],   // 16: orange gleam
    [255, 255, 255],   // 17: pure white flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }

  function drawBar(x0, y0, w, h, palBase, flash, growing) {
    if (w < 6) return;
    const x1 = x0 + w - 1;
    const y1 = y0 + h - 1;
    const r = 2;

    // Internal dark outline border so overlapping guide lines separate cleanly
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, r) &&
            inRoundRect(x, y, x0 - 1, y0 - 1, x1 + 1, y1 + 1, r + 1)) {
          grid[y * S + x] = 1;
        }
      }
    }

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, r)) continue;
        let c = palBase + 1;
        if (y === y1 || y === y1 - 1) c = palBase;
        else if (y === y0) c = flash > 0.45 ? 17 : palBase + 3;
        else if (y === y0 + 1) c = flash > 0.3 ? palBase + 3 : palBase + 2;
        else if (y === y0 + 2) c = flash > 0.55 ? palBase + 3 : palBase + 2;
        if (x === x0 && y < y1 - 1) c = palBase + 2;
        if (x === x1 && y > y0 + 1) c = palBase;
        if (growing && x >= x1 - 2) c = 17;
        grid[y * S + x] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Start frame=0 at complete glowing state so all 3 bars read instantly
    const u = ((t / N) + 0.68) % 1;
    grid.fill(0);

    // 4 subtle vertical divider lines (y=8..58 -> 51px tall -> 75% occ)
    const guideXs = [13, 27, 41, 55];
    for (const gx of guideXs) {
      for (let y = 9; y <= 57; y++) {
        grid[y * S + (gx - 1)] = 4;
        grid[y * S + gx] = 3;
        grid[y * S + (gx + 1)] = 2;
      }
      grid[8 * S + gx] = 2;
      grid[58 * S + gx] = 2;
    }

    let p0, p1, p2, flash = 0;
    if (u < 0.22) {
      p0 = ease(u / 0.19); p1 = 0; p2 = 0;
    } else if (u < 0.44) {
      p0 = 1; p1 = ease((u - 0.22) / 0.19); p2 = 0;
    } else if (u < 0.66) {
      p0 = 1; p1 = 1; p2 = ease((u - 0.44) / 0.19);
    } else if (u < 0.85) {
      p0 = 1; p1 = 1; p2 = 1;
      flash = Math.sin(((u - 0.66) / 0.19) * Math.PI);
    } else {
      const k = 1 - ease((u - 0.85) / 0.15);
      p0 = k; p1 = k; p2 = k;
    }

    // Staggered horizontal bars spanning x=8..60 (53px wide -> 77.9% occ)
    if (p0 > 0.08) drawBar(8, 12, Math.max(6, Math.round(32 * p0)), 10, 5, flash, p0 > 0.08 && p0 < 0.99);
    if (p1 > 0.08) drawBar(18, 28, Math.max(6, Math.round(34 * p1)), 10, 9, flash, p1 > 0.08 && p1 < 0.99);
    if (p2 > 0.08) drawBar(27, 44, Math.max(6, Math.round(33 * p2)), 10, 13, flash, p2 > 0.08 && p2 < 0.99);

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
    return canvas;
  };
})();
return ganttbars_16bit;
},
function(){
const heatmapgrid_16bit = (() => {
  // ヒートマップ　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Color ramp: pale blue -> yellow-green -> orange -> vivid red -> pale blue
  const STOPS = [
    [122, 198, 248], // pale blue
    [128, 224, 96],  // yellow-green
    [252, 168, 48],  // orange
    [232, 62, 58],   // red
  ];

  function lerpRGB(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t),
    ];
  }

  function sampleHeat(u) {
    const w = ((u % 1) + 1) % 1;
    const s = w * STOPS.length;
    const idx = Math.floor(s) % STOPS.length;
    const next = (idx + 1) % STOPS.length;
    return lerpRGB(STOPS[idx], STOPS[next], s - Math.floor(s));
  }

  function shade(rgb, k, add) {
    return [
      Math.max(0, Math.min(255, Math.round(rgb[0] * k + add))),
      Math.max(0, Math.min(255, Math.round(rgb[1] * k + add))),
      Math.max(0, Math.min(255, Math.round(rgb[2] * k + add))),
    ];
  }

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  // 3x3 rounded squares, NO outer frame, NO numbers!
  // 3*16 + 2*3 = 54px -> x=7..60, y=7..60 (79.4% occ)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.fill(0);

    const tile = 16;
    const gap = 3;
    const start = 7;

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const x0 = start + c * (tile + gap);
        const y0 = start + r * (tile + gap);
        const x1 = x0 + tile - 1;
        const y1 = y0 + tile - 1;

        // Diagonal wave from top-left to bottom-right
        const wave = ((r + c) / 4) * 0.72 + (t / N);
        const base = sampleHeat(wave);
        const outCol = shade(base, 0.24, 6);
        const lipCol = shade(base, 0.68, 0);
        const hiCol = shade(base, 0.92, 48);
        const specCol = shade(base, 0.65, 92);

        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            if (!inRoundRect(x, y, x0, y0, x1, y1, 3.2)) continue;
            const inner = inRoundRect(x, y, x0 + 1, y0 + 1, x1 - 1, y1 - 1, 2.2);
            let rgb = base;
            if (!inner) {
              rgb = outCol;
            } else if (y >= y1 - 2 || x === x1 - 1) {
              rgb = lipCol;
            } else if (y === y0 + 1) {
              rgb = hiCol;
            } else if (y === y0 + 2 && x >= x0 + 2 && x <= x1 - 4) {
              rgb = hiCol;
            } else if (x === x0 + 1 && y <= y1 - 3) {
              rgb = hiCol;
            }
            if (inner && y === y0 + 2 && x >= x0 + 2 && x <= x0 + 5) {
              rgb = specCol;
            }
            const o = (y * S + x) * 4;
            data[o] = rgb[0];
            data[o + 1] = rgb[1];
            data[o + 2] = rgb[2];
            data[o + 3] = 255;
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return heatmapgrid_16bit;
},
function(){
const areachart_16bit = (() => {
  // 推移エリアグラフ　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const K_OUT = [18, 28, 56];
  const AXIS_HI = [96, 176, 248];
  const AXIS_MID = [38, 108, 206];
  const AXIS_LO = [22, 56, 128];
  const LINE_HI = [148, 224, 255];
  const LINE_MID = [36, 132, 232];
  const LINE_LO = [22, 74, 172];
  const WHITE = [255, 255, 255];
  const GRID_BG = [224, 236, 250];
  const GRID_LN = [194, 212, 234];
  const AQUA = [62, 186, 248];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t),
    ];
  }

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.fill(0);

    // Subtle crisp chart card backing so the translucent aqua fill reads vividly everywhere
    const bx0 = 7, by0 = 10, bx1 = 60, by1 = 57; // 54x48 -> 79.4% occ
    const baseLineY = 50;

    // Two undulating mountain peaks
    const p1x = 24, p1y = 22 - Math.sin(ph) * 4.5;
    const p2x = 44, p2y = 25 + Math.sin(ph) * 4.5;
    const g1 = Math.max(0, Math.cos(ph));       // left peak lights on frame=0
    const g2 = Math.max(0, -Math.cos(ph));      // right peak alternates

    function curveY(x) {
      const m1 = Math.exp(-Math.pow((x - p1x) / 9.2, 2)) * (baseLineY - p1y);
      const m2 = Math.exp(-Math.pow((x - p2x) / 9.6, 2)) * (baseLineY - p2y);
      return baseLineY - Math.max(m1, m2, m1 * 0.65 + m2 * 0.65);
    }

    const ys = new Float32Array(S);
    for (let x = 0; x < S; x++) ys[x] = curveY(x);

    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (!inRoundRect(x, y, bx0, by0, bx1, by1, 5)) continue;
        const inner = inRoundRect(x, y, bx0 + 1, by0 + 1, bx1 - 1, by1 - 1, 4);
        let rgb = GRID_BG;
        if (!inner) {
          rgb = K_OUT;
        } else {
          // Subtle horizontal guide lines
          if ((y === 22 || y === 31 || y === 40) && x >= 13 && x <= 56) {
            rgb = GRID_LN;
          }

          // Translucent-look aqua fill under mountain polyline (opaque RGB blend!)
          const cy = ys[x];
          if (x >= 12 && x <= 56 && y >= cy && y <= baseLineY) {
            const dist = y - cy;
            const depthT = Math.min(1, (baseLineY - y) / 28);
            const alpha = 0.24 + depthT * 0.42;
            rgb = mix(rgb, AQUA, alpha);
            // Crisp beveled blue ridge line
            if (dist < 1.3) rgb = LINE_HI;
            else if (dist < 3.0) rgb = LINE_MID;
            else if (dist < 4.0) rgb = LINE_LO;
          }

          // Crisp blue L-axis (no numbers!)
          if (x >= 11 && x <= 13 && y >= 15 && y <= baseLineY + 1) {
            rgb = x === 11 ? AXIS_HI : (x === 13 ? AXIS_LO : AXIS_MID);
          }
          if (y >= baseLineY && y <= baseLineY + 2 && x >= 11 && x <= 56) {
            rgb = y === baseLineY ? AXIS_HI : (y === baseLineY + 2 ? AXIS_LO : AXIS_MID);
          }
          // Subtle inner bottom-right lip on chart card
          if (y >= by1 - 2 && rgb === GRID_BG) rgb = [188, 206, 232];
        }

        const o = (y * S + x) * 4;
        data[o] = rgb[0];
        data[o + 1] = rgb[1];
        data[o + 2] = rgb[2];
        data[o + 3] = 255;
      }
    }

    // Glowing peak nodes (alternating pure white flash)
    const peaks = [
      { x: p1x, y: ys[p1x], g: g1 },
      { x: p2x, y: ys[p2x], g: g2 },
    ];
    for (const pk of peaks) {
      const rx = Math.round(pk.x), ry = Math.round(pk.y);
      const rad = pk.g > 0.4 ? 3.8 : 3.0;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad + 1) continue;
          const px = rx + dx, py = ry + dy;
          if (px < 1 || px >= S - 1 || py < 1 || py >= S - 1) continue;
          let rgb;
          if (d > rad) rgb = K_OUT;
          else if (pk.g > 0.35 && d <= rad - 0.8) rgb = WHITE;
          else if (d <= 1.2) rgb = WHITE;
          else if (dx < 0 && dy < 0) rgb = LINE_HI;
          else rgb = LINE_MID;
          const o = (py * S + px) * 4;
          data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
        }
      }
      if (pk.g > 0.5) {
        const spark = [
          [0, -5], [0, -6], [-5, 0], [5, 0],
        ];
        for (const [sx, sy] of spark) {
          const px = rx + sx, py = ry + sy;
          if (px >= 1 && px < S - 1 && py >= 1 && py < S - 1) {
            const o = (py * S + px) * 4;
            data[o] = 255; data[o + 1] = 255; data[o + 2] = 255; data[o + 3] = 255;
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return areachart_16bit;
},
function(){
const scatterchart_16bit = (() => {
  // 散布図グラフ　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 24, 46],      // 1: dark outline
    // Blue L-axis
    [22, 56, 134],     // 2: axis deep shadow
    [36, 112, 222],    // 3: axis mid blue
    [94, 180, 255],    // 4: axis bright cyan
    [206, 240, 255],   // 5: axis specular
    // Subtle inner grid lines
    [150, 174, 210],   // 6: guide gray-blue
    // Blue dots
    [20, 62, 152],     // 7: shadow
    [40, 132, 238],    // 8: mid
    [118, 204, 255],   // 9: bright
    // Orange dots
    [144, 58, 16],     // 10: shadow
    [238, 122, 32],    // 11: mid
    [255, 194, 96],    // 12: bright
    [255, 255, 255],   // 13: pure white glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  // 6 dots total: 3 blue, 3 orange (cleanly separated, no numbers!)
  const DOTS = [
    { x: 22, y: 45, c: 0, p: 0 },
    { x: 31, y: 31, c: 0, p: 2 },
    { x: 46, y: 15, c: 0, p: 4 },
    { x: 33, y: 43, c: 1, p: 1 },
    { x: 43, y: 29, c: 1, p: 3 },
    { x: 54, y: 21, c: 1, p: 5 },
  ];

  function drawDot(cx, cy, isOrange, gleam) {
    const base = isOrange ? 10 : 7;
    const rad = gleam > 0.5 ? 3.8 : 3.3;
    const ix = Math.round(cx), iy = Math.round(cy);

    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad + 1.05) continue;
        const px = ix + dx, py = iy + dy;
        if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) continue;
        if (d > rad) {
          grid[py * S + px] = 1;
        } else if (gleam > 0.55 && d <= 2.4) {
          grid[py * S + px] = 13;
        } else if (d > rad - 1.2 && (dx > 0.6 || dy > 0.6)) {
          grid[py * S + px] = base;
        } else if (dx <= -0.8 && dy <= -0.8) {
          grid[py * S + px] = (dx <= -1.2 && dy <= -1.2) ? 13 : base + 2;
        } else if (dx < 0.8 && dy < 0.8) {
          grid[py * S + px] = gleam > 0.3 ? base + 2 : base + 1;
        } else {
          grid[py * S + px] = base + 1;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    grid.fill(0);

    // Subtle interior dotted reference grid inside L-axis
    for (const gy of [22, 34, 46]) {
      for (let x = 16; x <= 57; x += 3) grid[gy * S + x] = 6;
    }
    for (const gx of [25, 37, 49]) {
      for (let y = 12; y <= 50; y += 3) grid[y * S + gx] = 6;
    }

    // Chunky beveled blue L-axis (x=9..58, y=9..58 -> 50x50px -> 73.5% occ)
    // Vertical bar
    for (let y = 9; y <= 57; y++) {
      for (let x = 9; x <= 14; x++) {
        let c = 3;
        if (x === 9) c = 5;
        else if (x === 10) c = 4;
        else if (x === 14) c = 2;
        if (y === 9) c = 5;
        grid[y * S + x] = c;
      }
    }
    // Horizontal bar
    for (let y = 53; y <= 58; y++) {
      for (let x = 9; x <= 58; x++) {
        let c = 3;
        if (y === 53) c = 5;
        else if (y === 54) c = 4;
        else if (y >= 57) c = 2;
        if (x === 9 && y < 57) c = 5;
        grid[y * S + x] = c;
      }
    }
    // Small rounded axis arrowhead tips
    grid[8 * S + 11] = 5; grid[8 * S + 12] = 4;
    grid[55 * S + 59] = 4; grid[56 * S + 59] = 3;

    // 6 glossy dots drifting subtly toward top-right cluster & blinking in turn
    const drift = 0.5 - 0.5 * Math.cos(ph);
    for (let i = 0; i < DOTS.length; i++) {
      const dt = DOTS[i];
      const tx = dt.x + (50 - dt.x) * 0.14 * drift;
      const ty = dt.y + (19 - dt.y) * 0.14 * drift;
      let dPhase = Math.abs((t / N) - (dt.p / 6));
      dPhase = Math.min(dPhase, 1 - dPhase);
      const gleam = dPhase < 0.12 ? Math.cos((dPhase / 0.12) * Math.PI * 0.5) : 0;
      drawDot(tx, ty, dt.c === 1, gleam);
    }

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
    return canvas;
  };
})();
return scatterchart_16bit;
},
function(){
const roadmapflag_16bit = (() => {
  // ロードマップ　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 22, 44],      // 1: dark outline
    // S-curve blue road
    [18, 48, 120],     // 2: road underside lip
    [32, 98, 208],     // 3: road mid blue
    [78, 166, 250],    // 4: road bright blue bevel
    [172, 228, 255],   // 5: lane stripe / cyan highlight
    [255, 255, 255],   // 6: bright white energy dot
    // Silver flagpole
    [68, 80, 108],     // 7: pole shadow
    [176, 194, 224],   // 8: pole mid
    [238, 246, 255],   // 9: pole highlight
    // Red triangular flag
    [122, 22, 32],     // 10: red deep shadow
    [208, 42, 54],     // 11: red mid
    [250, 96, 98],     // 12: red bright bevel
    [255, 192, 186],   // 13: red glint
    // Milestone golden-cyan dots
    [146, 92, 14],     // 14: gold ring shadow
    [244, 190, 42],    // 15: gold mid
    [255, 236, 128],   // 16: gold bright
  ];

  // Smooth cubic bezier S-curve from bottom-left (11,55) to top-right (52,25)
  const SAMPLES = 120;
  const pathPts = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const s = i / SAMPLES;
    // Two control points creating an unmistakable S-curve!
    const p0 = [11, 55], p1 = [54, 52], p2 = [14, 27], p3 = [51, 25];
    const u = 1 - s;
    const x = u * u * u * p0[0] + 3 * u * u * s * p1[0] + 3 * u * s * s * p2[0] + s * s * s * p3[0];
    const y = u * u * u * p0[1] + 3 * u * u * s * p1[1] + 3 * u * s * s * p2[1] + s * s * s * p3[1];
    pathPts.push([x, y]);
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function drawCircle(cx, cy, r, fn) {
    const ix = Math.round(cx), iy = Math.round(cy);
    const rr = Math.ceil(r);
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const px = ix + dx, py = iy + dy;
          if (px >= 2 && px < S - 2 && py >= 2 && py < S - 2) {
            grid[py * S + px] = fn(dx, dy, d);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.58) % 1;
    grid.fill(0);

    // 1. Thick 3D blue S-curve road
    for (let i = 0; i <= SAMPLES; i++) {
      const [px, py] = pathPts[i];
      drawCircle(px, py + 1.8, 3.8, () => 2);
    }
    for (let i = 0; i <= SAMPLES; i++) {
      const [px, py] = pathPts[i];
      drawCircle(px, py, 3.8, (dx, dy) => (dy < -1.2 ? 4 : (dy > 1.8 ? 2 : 3)));
    }
    // Crisp dashed pale cyan centerline along the S-curve
    for (let i = 4; i < SAMPLES - 4; i += 8) {
      for (let k = 0; k < 3; k++) {
        const [px, py] = pathPts[i + k];
        const ix = Math.round(px), iy = Math.round(py);
        grid[iy * S + ix] = 5;
      }
    }

    // 2. Two circular milestone nodes along the curve
    const m1 = pathPts[Math.round(SAMPLES * 0.34)];
    const m2 = pathPts[Math.round(SAMPLES * 0.68)];
    for (const mp of [m1, m2]) {
      drawCircle(mp[0], mp[1], 4.6, () => 1);
      drawCircle(mp[0], mp[1], 3.5, (dx, dy, d) => {
        if (d > 2.4) return (dx > 0.6 || dy > 0.6) ? 14 : 15;
        if (dx < 0 && dy < 0) return 16;
        return 15;
      });
    }

    // 3. White glowing orb traveling smoothly along the S-curve
    const headIdx = Math.min(SAMPLES, Math.floor(u * (SAMPLES + 8)));
    for (let k = 6; k >= 1; k--) {
      const ti = headIdx - k * 2;
      if (ti >= 0 && ti <= SAMPLES) {
        const [tx, ty] = pathPts[ti];
        drawCircle(tx, ty, Math.max(0.8, 2.5 - k * 0.3), () => (k <= 2 ? 5 : 4));
      }
    }
    const clampedIdx = Math.min(SAMPLES, headIdx);
    const [hx, hy] = pathPts[clampedIdx];
    drawCircle(hx, hy, 3.0, (dx, dy, d) => (d < 1.8 ? 6 : 5));

    // 4. Red triangular flag standing sharply upright at endpoint (51, 25)
    const arrive = u > 0.85 ? Math.sin(((u - 0.85) / 0.15) * Math.PI) : 0;
    const poleX = 50;
    // Small socket base at end of road
    drawCircle(51, 25, 4.1, () => 1);
    drawCircle(51, 25, 3.0, (dx, dy) => (dy < 0 ? 9 : 7));

    // Pole rising upward to y=8 (total height span y=8..60 -> 53px = 78% occ!)
    for (let y = 8; y <= 25; y++) {
      grid[y * S + (poleX - 1)] = 1;
      grid[y * S + poleX] = (y < 14) ? 9 : 8;
      grid[y * S + (poleX + 1)] = 7;
    }
    // Pole finial ball
    drawCircle(poleX, 8, 1.8, (dx, dy) => (dx < 0 && dy < 0 ? 6 : 16));

    // Crisp waving red triangular pennant flag pointing right (stays inside x<=62!)
    const wave = Math.sin((t / N) * Math.PI * 4) * 1.1;
    const flagLen = 11;
    for (let dx = 1; dx <= flagLen; dx++) {
      const f = dx / flagLen;
      const midY = 13.5 + wave * f - arrive * f * 1.1;
      const hh = (1 - f) * 5.2;
      const yTop = Math.round(midY - hh);
      const yBot = Math.round(midY + hh);
      for (let y = yTop; y <= yBot; y++) {
        let c = 11;
        if (y === yTop) c = arrive > 0.4 ? 13 : 12;
        else if (y === yBot) c = 10;
        else if (y < midY - 0.5) c = 12;
        grid[y * S + (poleX + dx)] = c;
      }
    }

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
    return canvas;
  };
})();
return roadmapflag_16bit;
},
function(){
const sprintcycle_16bit = (() => {
  // スプリント反復　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 22, 46],      // 1: dark outline
    // Blue sprint circular arrow
    [18, 52, 130],     // 2: deep blue lip
    [32, 108, 218],    // 3: mid vibrant blue
    [82, 174, 252],    // 4: bright sky blue
    [176, 232, 255],   // 5: cyan glow trail
    [255, 255, 255],   // 6: pure white flash
    // Center yellow lightning bolt
    [148, 86, 12],     // 7: bronze outline/shadow
    [232, 176, 24],    // 8: rich yellow-gold
    [255, 228, 68],    // 9: vivid yellow
    [255, 254, 220],   // 10: white-yellow flash
  ];

  // Agile sprint path: clockwise loop around (29,33) radius 18, bottom exits straight right to x=53!
  const cx = 29, cy = 33, R = 18;
  const loopPts = [];
  const loopSteps = 96;
  // Clockwise starting bottom (PI/2) -> left (PI) -> top (3PI/2) -> right (2PI) -> bottom (5PI/2)
  for (let i = 0; i <= loopSteps; i++) {
    const a = Math.PI * 0.5 + (i / loopSteps) * Math.PI * 2;
    loopPts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]);
  }
  const tailSteps = 28;
  const totalPts = loopPts.length + tailSteps;
  for (let i = 1; i <= tailSteps; i++) {
    loopPts.push([cx + (i / tailSteps) * 26, cy + R]);
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function drawDisc(px, py, rad, fn) {
    const ix = Math.round(px), iy = Math.round(py);
    const rr = Math.ceil(rad);
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= rad) {
          const tx = ix + dx, ty = iy + dy;
          if (tx >= 2 && tx < S - 2 && ty >= 2 && ty < S - 2) {
            grid[ty * S + tx] = fn(dx, dy, d);
          }
        }
      }
    }
  }

  function drawArrowHead(ax, ay) {
    // Bold right-pointing arrowhead at (ax, ay)
    for (let dx = -4; dx <= 7; dx++) {
      const f = (7 - dx) / 11;
      const hh = Math.max(0, Math.round(f * 7.8));
      for (let dy = -hh; dy <= hh; dy++) {
        const tx = Math.round(ax + dx), ty = Math.round(ay + dy);
        if (tx < 2 || tx >= S - 2 || ty < 2 || ty >= S - 2) continue;
        let c = 3;
        if (dy < -hh + 2) c = 4;
        else if (dy > hh - 2) c = 2;
        if (dy === -hh && dx < 5) c = 5;
        grid[ty * S + tx] = c;
      }
    }
  }

  function drawBolt(flash) {
    // Crisp small yellow lightning bolt centered at (29, 33)
    const rows = [
      "......KKK...",
      ".....KyyK...",
      "....KyyyK...",
      "...KyyyK....",
      "..KyyyyKKKK.",
      ".KyyyyyyyyK.",
      ".KKKKKyyyyK.",
      ".....KyyyK..",
      "....KyyyK...",
      "...KyyyK....",
      "..KyyyK.....",
      "..KyyK......",
      "..KKK.......",
      "..K.........",
    ];
    const ox = 23, oy = 26;
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) {
        const ch = r[i];
        if (ch === ".") continue;
        if (ch === "K") {
          grid[(oy + j) * S + (ox + i)] = 1;
        } else {
          let c = 9;
          if (flash > 0.5) c = 10;
          else if (j > 8 || i > 7) c = 8;
          else if (j < 3) c = 10;
          grid[(oy + j) * S + (ox + i)] = c;
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = ((t / N) + 0.25) % 1;
    grid.fill(0);

    // 1. Thick 3D circular blue loop + rightward extension
    for (let i = 0; i < totalPts; i++) {
      const [px, py] = loopPts[i];
      drawDisc(px, py + 1.4, 4.1, () => 2);
    }
    for (let i = 0; i < totalPts; i++) {
      const [px, py] = loopPts[i];
      drawDisc(px, py, 4.0, (dx, dy) => (dy < -1.5 ? 4 : (dy > 1.8 ? 2 : 3)));
    }
    // Crisp specular highlight rim along upper-left outer arc
    for (let i = 20; i <= 65; i++) {
      const [px, py] = loopPts[i];
      const tx = Math.round(px - 1.2), ty = Math.round(py - 2.0);
      if (tx >= 2 && tx < S - 2 && ty >= 2 && ty < S - 2) grid[ty * S + tx] = 5;
    }

    // Bold rightward arrowhead at end of bottom tail (tip ~x=61 -> total width 54px = 79.4% occ)
    drawArrowHead(54, cy + R);

    // 2. Fast white energy pulse racing clockwise along the loop and out the tail
    const headPos = Math.floor(u * totalPts);
    for (let k = 16; k >= 0; k--) {
      const idx = (headPos - k + totalPts) % totalPts;
      // Avoid jumping cleanly across tail end -> loop start with small wrap gap
      if (headPos - k < 0) continue;
      const [px, py] = loopPts[idx];
      const rad = k < 4 ? 3.2 : (k < 9 ? 2.5 : 1.8);
      const col = k < 4 ? 6 : (k < 10 ? 5 : 4);
      drawDisc(px, py, rad, () => col);
    }

    // 3. Center yellow lightning bolt flashes when the pulse finishes the loop
    let flash = 0;
    if (u > 0.68 && u < 0.96) {
      flash = Math.sin(((u - 0.68) / 0.28) * Math.PI);
    }
    drawBolt(flash);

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
    return canvas;
  };
})();
return sprintcycle_16bit;
},
function(){
const milestonegem_16bit = (() => {
  // マイルストーン　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 22, 42],      // 1: dark outline
    // Horizontal blue progress line
    [18, 52, 130],     // 2: line deep shadow
    [32, 110, 220],    // 3: line mid blue
    [88, 178, 255],    // 4: line bright cyan
    [192, 238, 255],   // 5: charged bright aqua
    [255, 255, 255],   // 6: pure white sparkle/flash
    // Faceted golden diamond milestone marker
    [116, 62, 12],     // 7: deep bronze side/edge
    [186, 118, 18],    // 8: lower dark gold facet
    [238, 176, 26],    // 9: mid warm gold facet
    [255, 224, 72],    // 10: upper bright gold facet
    [255, 250, 188],   // 11: specular pale lemon facet
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function drawEndCap(cx, cy, lit) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.1) continue;
        let c = 3;
        if (d > 3.1) c = 2;
        else if (lit && d <= 1.9) c = 6;
        else if (dx < 0 && dy < 0) c = lit ? 6 : 4;
        grid[(cy + dy) * S + (cx + dx)] = c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Offset so frame=0 shows full broad gleaming diamond with glowing charged line!
    const u = ((t / N) + 0.72) % 1;
    grid.fill(0);

    // 1. Horizontal blue progress line charging from left to right (x=10..57 + r4 caps -> 58px = 85.3% occ)
    const charge = u < 0.45 ? u / 0.45 : (u < 0.85 ? 1 : Math.max(0, 1 - (u - 0.85) / 0.15));
    const chargeX = 10 + charge * 47;

    for (let y = 31; y <= 36; y++) {
      for (let x = 10; x <= 57; x++) {
        if (!inRoundRect(x, y, 10, 31, 57, 36, 2)) continue;
        const lit = x <= chargeX;
        const nearHead = Math.abs(x - chargeX) < 3.2 && charge > 0.04 && charge < 0.99;
        let c = 3;
        if (nearHead) c = 6;
        else if (y === 31) c = lit ? 6 : 4;
        else if (y === 32) c = lit ? 5 : 4;
        else if (y >= 35) c = lit ? 3 : 2;
        else c = lit ? 4 : 3;
        grid[y * S + x] = c;
      }
    }
    drawEndCap(10, 33, charge > 0.02);
    drawEndCap(57, 33, charge > 0.96);

    // 2. Center golden diamond marker spinning 360° after current hits center!
    let spinAng = 0;
    let flash = 0;
    if (u >= 0.25 && u <= 0.65) {
      const sp = (u - 0.25) / 0.40;
      spinAng = sp * Math.PI * 2;
      flash = Math.sin(sp * Math.PI);
    } else if (u > 0.65 && u <= 0.82) {
      flash = 0.55 * (1 - (u - 0.65) / 0.17);
    }

    const cx = 33.5, cy = 33.5;
    const hh = 21.0;
    const rawHw = 16.5 * Math.abs(Math.cos(spinAng));
    const hw = Math.max(2.6, rawHw);
    const thickEdge = 2.4 * Math.abs(Math.sin(spinAng));

    // Crisp dark outline ring behind spinning gem so it separates sharply over the blue line
    for (let y = Math.floor(cy - hh - 2); y <= Math.ceil(cy + hh + 2); y++) {
      for (let x = Math.floor(cx - hw - thickEdge - 2); x <= Math.ceil(cx + hw + thickEdge + 2); x++) {
        if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) continue;
        const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
        const norm = dx / (hw + thickEdge + 1.2) + dy / (hh + 1.2);
        if (norm <= 1.0) grid[y * S + x] = 1;
      }
    }

    // Faceted 3D golden diamond body
    for (let y = Math.floor(cy - hh); y <= Math.ceil(cy + hh); y++) {
      for (let x = Math.floor(cx - hw - thickEdge); x <= Math.ceil(cx + hw + thickEdge); x++) {
        const dx = x - cx, dy = y - cy;
        const adx = Math.abs(dx), ady = Math.abs(dy);
        const edgeSide = adx / (hw + thickEdge) + ady / hh;
        if (edgeSide > 1.0) continue;

        const frontNorm = adx / hw + ady / hh;
        let c = 9;
        if (frontNorm > 1.0) {
          c = 7; // dark thick metallic side face revealed during rotation
        } else {
          // 4-quadrant faceted diamond shading
          if (flash > 0.65 && frontNorm < 0.78) {
            c = 6;
          } else if (dx <= 0 && dy <= 0) {
            c = frontNorm < 0.48 ? 11 : 10;
          } else if (dx > 0 && dy <= 0) {
            c = frontNorm < 0.45 ? 10 : 9;
          } else if (dx <= 0 && dy > 0) {
            c = frontNorm < 0.45 ? 9 : 8;
          } else {
            c = frontNorm < 0.42 ? 8 : 7;
          }
          if (frontNorm > 0.84) c = (dy < 0 && dx < 0) ? 11 : 7;
          if (flash > 0.35 && dx <= 0 && dy <= 0) c = 6;
        }
        grid[y * S + x] = c;
      }
    }

    // Small crisp sparkle star hovering top-right when diamond gleams!
    if (flash > 0.35) {
      const sx = 49, sy = 15;
      grid[sy * S + sx] = 6;
      grid[sy * S + sx - 1] = 10; grid[sy * S + sx + 1] = 10;
      grid[(sy - 1) * S + sx] = 10; grid[(sy + 1) * S + sx] = 10;
      if (flash > 0.65) {
        grid[sy * S + sx - 2] = 6; grid[sy * S + sx + 2] = 6;
        grid[(sy - 2) * S + sx] = 6; grid[(sy + 2) * S + sx] = 6;
      }
    }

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
    return canvas;
  };
})();
return milestonegem_16bit;
}
]);
