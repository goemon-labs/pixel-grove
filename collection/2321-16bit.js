window.pixelBatch("2321-16bit",[
function(){
const terminalrun_16bit = (() => {
  // コマンド実行　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 14, 28],      // 1: dark outline
    // Dark navy casing
    [22, 28, 54],      // 2: casing deep 3D bottom lip
    [36, 46, 82],      // 3: casing mid navy
    [64, 80, 128],     // 4: casing top bevel
    [106, 128, 178],   // 5: casing corner glint
    // Blue top header band
    [22, 62, 152],     // 6: header shadow
    [36, 114, 224],    // 7: header mid
    [82, 178, 255],    // 8: header bright sheen
    // Inner dark screen
    [10, 14, 28],      // 9: inner top shadow
    [16, 22, 44],      // 10: screen bg
    // Green play triangle
    [16, 98, 48],      // 11: tri shadow
    [34, 186, 86],     // 12: tri mid green
    [106, 246, 140],   // 13: tri bright green
    [226, 255, 228],   // 14: tri blink flash
    // Cyan progress bar
    [24, 126, 198],    // 15: bar shadow
    [76, 212, 255],    // 16: bar vivid cyan
    [192, 246, 255],   // 17: bar top sheen / head
    [26, 36, 66],      // 18: bar track empty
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
    // Phase shift so frame 0 shows crisp green triangle & ~65% filled cyan progress bar!
    const p = ((t + 24) % N) / N;
    grid.fill(0);

    // 1. Rounded dark-navy casing: x=7..60, y=12..55
    const x0 = 7, y0 = 12, x1 = 60, y1 = 55;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, 6)) continue;
        let c = 3;
        if (y <= y0 + 1) c = 4;
        if (y === y0 + 1 && x >= 12 && x <= 52) c = 5;
        if (y >= y1 - 3) c = 2;
        if (y === y1 - 4 && x >= 11 && x <= 56) c = 4;
        grid[y * S + x] = c;
      }
    }

    // 2. Inner top header stripe (blue, NO dots or letters)
    for (let y = 15; y <= 20; y++) {
      for (let x = 10; x <= 57; x++) {
        if (!inRoundRect(x, y, 10, 15, 57, 49, 3)) continue;
        grid[y * S + x] = y <= 16 ? 8 : (y === 20 ? 6 : 7);
      }
    }
    for (let x = 10; x <= 57; x++) grid[21 * S + x] = 1;

    // 3. Recessed black-navy inner screen
    for (let y = 22; y <= 49; y++) {
      for (let x = 10; x <= 57; x++) {
        if (!inRoundRect(x, y, 10, 15, 57, 49, 3)) continue;
        grid[y * S + x] = (y <= 23 || x <= 11) ? 9 : 10;
      }
    }

    // 4. Green right-pointing play triangle (blinks once early in cycle)
    const blink = (p >= 0.04 && p <= 0.16);
    const triTx = 16, triCy = 32;
    for (let dy = -7; dy <= 7; dy++) {
      const len = Math.round((7 - Math.abs(dy)) * 1.65);
      for (let dx = 0; dx <= len; dx++) {
        let c = 12;
        if (blink) c = Math.abs(dy) <= 3 && dx <= len - 3 ? 14 : 13;
        else if (dy < -1) c = 13;
        else if (dy > 3) c = 11;
        if (dx === 0 && dy < 2) c = 13;
        grid[(triCy + dy) * S + (triTx + dx)] = c;
      }
    }
    // Two subtle minimal status bars beside play triangle (not text)
    for (let x = 33; x <= 48; x++) {
      grid[29 * S + x] = 4;
      grid[30 * S + x] = 3;
    }
    for (let x = 33; x <= 42; x++) {
      grid[34 * S + x] = 3;
      grid[35 * S + x] = 2;
    }

    // 5. Bottom cyan progress bar extending smoothly left -> right -> reset
    let prog = 0;
    if (p < 0.14) prog = 0.05;
    else if (p < 0.72) prog = 0.05 + 0.95 * ((p - 0.14) / 0.58);
    else if (p < 0.86) prog = 1.0;
    else prog = Math.max(0.05, 1.0 - (p - 0.86) / 0.14);

    const bx0 = 15, bx1 = 52, by0 = 42, by1 = 46;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (!inRoundRect(x, y, bx0, by0, bx1, by1, 2)) continue;
        grid[y * S + x] = 18;
      }
    }
    const fillX1 = Math.min(bx1, bx0 + Math.round((bx1 - bx0) * prog));
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= fillX1; x++) {
        if (!inRoundRect(x, y, bx0, by0, bx1, by1, 2)) continue;
        let c = 16;
        if (y === by0) c = 17;
        else if (y === by1) c = 15;
        if (x >= fillX1 - 2 && prog < 0.99) c = 17;
        grid[y * S + x] = c;
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return terminalrun_16bit;
},
function(){
const containerbox_16bit = (() => {
  // コンテナ箱　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 24, 46],      // 1: dark outline
    // Sky-cyan corrugated container faces
    [22, 92, 166],     // 2: right shaded face base
    [16, 68, 128],     // 3: deep groove / underside shadow
    [44, 152, 224],    // 4: front face mid sky-cyan
    [28, 118, 192],    // 5: front groove shadow
    [98, 206, 255],    // 6: top face / bright ridge
    [176, 238, 255],   // 7: top bevel specular
    // Corner metal frame trim
    [32, 74, 126],     // 8: corner casting shadow
    [136, 174, 212],   // 9: corner casting highlight
    // Small green status lamp on upper-right corner
    [18, 86, 48],      // 10: lamp off dark green
    [68, 236, 124],    // 11: lamp lit bright green
    [232, 255, 236],   // 12: lamp flash core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function pointInQuad(px, py, q) {
    let pos = false, neg = false;
    for (let i = 0; i < 4; i++) {
      const a = q[i], b = q[(i + 1) % 4];
      const cr = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]);
      if (cr > 0) pos = true;
      else if (cr < 0) neg = true;
      if (pos && neg) return false;
    }
    return true;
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

    // Gentle buoyant levitation bob (1-2px)
    const bob = Math.round(Math.sin(u) * 1.8);
    // Green status LED blinks cleanly twice per cycle (t=0..5 and t=10..15)
    const ledOn = (t <= 5) || (t >= 10 && t <= 15);

    // 3/4 view rectangular shipping container:
    // Front face (long wide corrugated panel): left-bottom slanted slightly up-right
    const flx = 8, frx = 46;
    const srx = 59;
    const dySide = -7;

    const topQ = [
      [flx, 22 + bob],
      [flx + 13, 15 + bob],
      [srx, 15 + bob],
      [frx, 22 + bob],
    ];
    const frontQ = [
      [flx, 22 + bob],
      [frx, 22 + bob],
      [frx, 53 + bob],
      [flx, 53 + bob],
    ];
    const sideQ = [
      [frx, 22 + bob],
      [srx, 15 + bob],
      [srx, 46 + bob],
      [frx, 53 + bob],
    ];

    // 1. Top roof panel with subtle ribs
    for (let y = 13 + bob; y <= 24 + bob; y++) {
      for (let x = flx; x <= srx; x++) {
        if (!pointInQuad(x, y, topQ)) continue;
        const rib = (x - flx) % 5 === 1 || (x - flx) % 5 === 2;
        let c = rib ? 7 : 6;
        if (y === 15 + bob || x === flx) c = 7;
        if (y === 22 + bob) c = 4;
        grid[y * S + x] = c;
      }
    }

    // 2. Front corrugated panel (vertical grooves!)
    for (let y = 22 + bob; y <= 53 + bob; y++) {
      for (let x = flx; x <= frx; x++) {
        if (!pointInQuad(x, y, frontQ)) continue;
        const inFrame = x <= flx + 2 || x >= frx - 2 || y <= 24 + bob || y >= 50 + bob;
        let c = 4;
        if (inFrame) {
          c = (y <= 24 + bob) ? 7 : (y >= 50 + bob ? 3 : (x <= flx + 2 ? 6 : 8));
        } else {
          const groove = (x - flx - 3) % 5;
          if (groove === 0) c = 5;
          else if (groove === 1) c = 6;
          else if (groove === 4) c = 5;
          else c = 4;
        }
        // Corner metal castings
        const isCorner = (x <= flx + 3 || x >= frx - 3) && (y <= 25 + bob || y >= 49 + bob);
        if (isCorner) c = y <= 25 + bob ? 9 : 8;
        grid[y * S + x] = c;
      }
    }

    // 3. Right shaded side end-doors with lock bars
    for (let y = 15 + bob; y <= 53 + bob; y++) {
      for (let x = frx; x <= srx; x++) {
        if (!pointInQuad(x, y, sideQ)) continue;
        const fracX = (x - frx) / (srx - frx);
        const topY = 22 + bob + fracX * dySide;
        const botY = 53 + bob + fracX * dySide;
        const inBorder = x === frx || x >= srx - 1 || y - topY < 2 || botY - y < 2;
        let c = 2;
        if (inBorder) c = 3;
        else if (x === frx + 6) c = 1; // vertical door split seam
        else if (x === frx + 4 || x === frx + 9) c = 9; // metallic vertical lock rods
        grid[y * S + x] = c;
      }
    }

    // Clean 1px seam separating front, top, and side panels
    for (let x = flx; x <= frx; x++) grid[(22 + bob) * S + x] = 1;
    for (let y = 22 + bob; y <= 53 + bob; y++) grid[y * S + frx] = 1;

    // 4. Small green operating status LED lamp on front upper-right corner casting
    const lx = frx - 5, ly = 26 + bob;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) > 2.3) continue;
        let c = ledOn ? 11 : 10;
        if (ledOn && Math.hypot(dx, dy) < 1.1) c = 12;
        grid[(ly + dy) * S + (lx + dx)] = c;
      }
    }
    if (ledOn) {
      grid[(ly - 3) * S + lx] = 12;
      grid[ly * S + (lx + 3)] = 11;
    }

    flushWithOutline();
    return canvas;
  };
})();
return containerbox_16bit;
},
function(){
const deployrocket_16bit = (() => {
  // 本番デプロイ　12fps・48コマ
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
    // White fluffy cloud pedestal
    [136, 158, 198],   // 2: cloud deep shade
    [196, 212, 236],   // 3: cloud mid shade
    [240, 246, 255],   // 4: cloud bright white
    [255, 255, 255],   // 5: pure white highlight
    // Compact blue rocket body
    [20, 56, 146],     // 6: rocket blue shadow
    [36, 114, 224],    // 7: rocket vivid blue
    [82, 180, 255],    // 8: rocket bright bevel
    [176, 232, 255],   // 9: porthole cyan / specular
    // Rocket dark metallic collar & nozzle
    [68, 82, 112],     // 10: nozzle dark metal
    [148, 166, 196],   // 11: collar bright metal
    // Orange-yellow exhaust flame
    [224, 82, 24],     // 12: outer orange flame
    [255, 166, 36],    // 13: mid bright orange-gold
    [255, 238, 108],   // 14: inner yellow core
    // Red accent fin tips
    [206, 52, 56],     // 15: fin red mid
    [246, 104, 96],    // 16: fin red bright
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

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

    // Rocket rises gently upward (~5px) and settles back onto cloud pedestal
    // Shift so frame 0 shows rocket cleanly lifting off with bright crisp flame!
    const lift = Math.round((0.5 + 0.5 * Math.sin(u + 0.8)) * 5.2);
    const flicker = Math.sin(u * 6) > 0 ? 1 : 0;
    const cx = 33.5;

    // 1. Exhaust flame underneath nozzle (orange & yellow)
    const nozY = 39 - lift;
    const fLen = 8 + flicker * 3 + Math.round(lift * 0.45);
    for (let dy = 0; dy <= fLen; dy++) {
      const py = nozY + dy;
      if (py >= 55) continue;
      const frac = dy / fLen;
      const hw = (1 - frac) * 4.8 + (frac < 0.25 ? 1.0 : 0);
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const ad = Math.abs(x - cx) / Math.max(0.5, hw);
        let c = 12;
        if (frac < 0.55 && ad < 0.48) c = 14;
        else if (frac < 0.78 && ad < 0.78) c = 13;
        grid[py * S + x] = c;
      }
    }

    // 2. Compact blue rocket body rising upward
    const topY = 12 - lift;
    // Nozzle bell
    for (let y = nozY - 3; y <= nozY; y++) {
      const hw = 4 + (y - (nozY - 3)) * 0.5;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        grid[y * S + x] = x < cx ? 11 : 10;
      }
    }
    // Side fins (red accent with crisp bevel!)
    for (let dy = 0; dy <= 11; dy++) {
      const y = 26 - lift + dy;
      const ext = Math.min(7, Math.round(dy * 0.72));
      for (let d = 1; d <= ext; d++) {
        const lx = Math.floor(cx - 8) - d + 2;
        const rx = Math.ceil(cx + 8) + d - 2;
        grid[y * S + lx] = dy < 5 ? 16 : 15;
        grid[y * S + rx] = dy > 6 ? 1 : 15;
      }
    }
    // Main fuselage & sleek nose cone
    for (let y = topY; y <= nozY - 3; y++) {
      const dy = y - topY;
      let hw;
      if (dy < 11) {
        hw = 9.0 * Math.pow(Math.max(0.05, dy / 11), 0.62);
      } else {
        hw = 9.0 - Math.max(0, dy - 18) * 0.35;
      }
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const nx = (x - cx) / Math.max(1, hw);
        let c = 7;
        if (dy < 4) c = nx < 0.1 ? 16 : 15; // crisp red tip cap
        else if (nx < -0.45) c = 8;
        else if (nx > 0.45) c = 6;
        if (dy >= 4 && dy <= 16 && nx > -0.6 && nx < -0.25) c = 9;
        grid[y * S + x] = c;
      }
    }
    // Round cyan porthole with silver rim on center chest
    const phY = 25 - lift;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.2) continue;
        let c = 11;
        if (d < 2.8) {
          c = dx < -0.5 && dy < -0.5 ? 5 : (dy > 1 ? 7 : 9);
        } else if (dx > 1.5 && dy > 1.5) {
          c = 10;
        }
        grid[(phY + dy) * S + Math.round(cx + dx)] = c;
      }
    }

    // 3. White fluffy round cloud pedestal resting at bottom (y=44..59)
    const puffs = [
      [18, 52, 7.6],
      [27, 49, 9.2],
      [39, 49, 9.4],
      [49, 52, 7.6],
      [33.5, 53, 8.8],
    ];
    for (let y = 39; y <= 60; y++) {
      for (let x = 9; x <= 58; x++) {
        let hit = false;
        let maxLit = -9;
        for (const [px, py, pr] of puffs) {
          const d = Math.hypot(x - px, y - py) / pr;
          if (d <= 1.0) {
            hit = true;
            const lit = -((x - px) * 0.35 + (y - py) * 0.78) / pr;
            if (lit > maxLit) maxLit = lit;
          }
        }
        if (!hit && (y >= 52 && y <= 58 && x >= 18 && x <= 49)) {
          hit = true;
          maxLit = -0.6;
        }
        if (!hit) continue;
        let c = 4;
        if (y >= 56) c = 2;
        else if (y >= 53 || maxLit < -0.25) c = 3;
        else if (maxLit > 0.35) c = 5;
        grid[y * S + x] = c;
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return deployrocket_16bit;
},
function(){
const dbsync_16bit = (() => {
  // データベース同期　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 22, 46],      // 1: dark outline
    // Blue two-tier database cylinders
    [20, 56, 144],     // 2: blue deep shadow
    [34, 112, 220],    // 3: blue rich mid
    [78, 174, 255],    // 4: blue bright bevel
    [168, 228, 255],   // 5: blue specular / flash
    // Green clockwise top arrow
    [14, 82, 46],      // 6: green shadow
    [28, 166, 82],     // 7: green mid
    [82, 232, 118],    // 8: green bright
    [206, 255, 214],   // 9: green flash glint
    [255, 255, 255],   // 10: pure white highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function drawCylinder(cx, yTop, glow) {
    const rx = 10.5, ry = 3.8;
    const bodyH = 22;
    const yBot = yTop + bodyH;

    // 1. Cylinder wall body with 2 stacked tier grooves
    for (let y = yTop; y <= yBot; y++) {
      const half = y === yBot ? rx : rx;
      for (let x = Math.ceil(cx - half); x <= Math.floor(cx + half); x++) {
        const dx = (x - cx) / rx;
        const onBotCurve = y > yBot - ry && (Math.hypot(dx, (y - yBot) / ry) > 1.0);
        if (onBotCurve) continue;
        let c = 3;
        if (dx < -0.45) c = glow > 0.3 ? 5 : 4;
        else if (dx > 0.42) c = 2;
        if (glow > 0.55 && Math.abs(dx + 0.2) < 0.38) c = 10;
        // Tier divider dark ellipse rim at middle
        const midY = yTop + 11;
        const dMid = (y - midY) - Math.sqrt(Math.max(0, 1 - dx * dx)) * ry * 0.92;
        if (Math.abs(dMid) < 0.95) c = 1;
        else if (dMid >= 0.95 && dMid < 2.2) c = glow > 0.3 ? 5 : 4;
        grid[y * S + x] = c;
      }
    }
    // Lower rounded cap arc
    for (let y = yBot; y <= yBot + Math.ceil(ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx;
        const dy = (y - yBot) / ry;
        if (dx * dx + dy * dy <= 1.0) {
          grid[y * S + x] = dx < -0.35 ? (glow > 0.3 ? 5 : 4) : (dx > 0.4 ? 2 : 3);
        }
      }
    }
    // Top ellipse cap
    for (let y = yTop - Math.ceil(ry); y <= yTop + Math.ceil(ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx;
        const dy = (y - yTop) / ry;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        if (d > 0.86) grid[y * S + x] = 1;
        else grid[y * S + x] = glow > 0.45 ? 10 : (dx < 0 && dy < 0 ? 5 : 4);
      }
    }
  }

  function drawArcArrow(isTop, phase) {
    const cx = 33.5, cy = isTop ? 16 : 51;
    const rx = 16.0, ry = 8.0;
    const base = isTop ? 6 : 2;
    const steps = 60;
    for (let i = 0; i <= 46; i++) {
      const u = i / steps;
      const ang = isTop ? (Math.PI * 1.12 + u * Math.PI * 0.85) : (Math.PI * 0.12 + u * Math.PI * 0.85);
      const px = cx + Math.cos(ang) * rx;
      const py = cy + Math.sin(ang) * ry;
      // Traveling gleam along arc
      const du = Math.min(Math.abs(u - phase), 1 - Math.abs(u - phase));
      const gleam = du < 0.16;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) > 2.3) continue;
          let c = dy < 0 ? base + 2 : (dy > 1 ? base : base + 1);
          if (gleam) c = du < 0.08 ? 10 : base + 3;
          grid[Math.round(py + dy) * S + Math.round(px + dx)] = c;
        }
      }
    }
    // Arrowhead at clockwise destination
    const tx = isTop ? cx + Math.cos(Math.PI * 1.78) * rx : cx + Math.cos(Math.PI * 0.78) * rx;
    const ty = isTop ? cy + Math.sin(Math.PI * 1.78) * ry : cy + Math.sin(Math.PI * 0.78) * ry;
    const dir = isTop ? 1 : -1;
    const ax = Math.round(tx + dir * 2);
    const ay = Math.round(ty + dir * 1);
    for (let d = 0; d <= 5; d++) {
      const px = ax - dir * d;
      for (let dy = -d; dy <= d; dy++) {
        const py = ay + dy;
        if (px >= 2 && px < S - 2 && py >= 2 && py < S - 2) {
          grid[py * S + px] = dy < 0 ? base + 2 : base + 1;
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
    const p = t / N;
    grid.fill(0);

    // Alternating glows between left and right DB cylinders
    const leftGlow = Math.pow(Math.max(0, Math.sin(p * Math.PI * 2 + 0.5)), 2);
    const rightGlow = Math.pow(Math.max(0, -Math.sin(p * Math.PI * 2 + 0.5)), 2);

    drawCylinder(16, 25, leftGlow);
    drawCylinder(51, 25, rightGlow);

    // Clockwise green top arrow & blue bottom arrow
    drawArcArrow(true, (p * 1.0 + 0.2) % 1);
    drawArcArrow(false, (p * 1.0 + 0.7) % 1);

    flushWithOutline();
    return canvas;
  };
})();
return dbsync_16bit;
},
function(){
const cachebolt_16bit = (() => {
  // キャッシュ高速化　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 20, 42],      // 1: dark outline
    // Blue 3-tier data cylinder
    [20, 56, 144],     // 2: blue deep shadow
    [34, 114, 222],    // 3: blue rich mid
    [80, 178, 255],    // 4: blue bright bevel
    [168, 232, 255],   // 5: cyan racing rim sheen
    // Sharp golden lightning bolt
    [162, 92, 12],     // 6: amber-bronze shadow
    [234, 166, 24],    // 7: rich gold mid
    [255, 224, 72],    // 8: vivid yellow-gold
    [255, 255, 236],   // 9: pure white-gold flash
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
    [43, 18], [55, 18], [46, 35], [59, 35], [34, 60], [42, 41], [32, 41]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Two sharp flashes per cycle (t=0..5 and t=18..23)
    const f1 = t <= 6 ? Math.sin((t / 6) * Math.PI) : 0;
    const f2 = t >= 18 && t <= 24 ? Math.sin(((t - 18) / 6) * Math.PI) : 0;
    const flash = Math.max(f1, f2);
    const sheenY = 12 + ((t * 2.2) % 52);

    grid.fill(0);
    const cx = 26.5, rx = 17.5, ry = 6.2;
    const yTop = 16, yBot = 49;

    // 1. Blue 3-tier data cylinder wall
    for (let y = yTop; y <= yBot; y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx;
        let c = 3;
        if (dx < -0.45) c = 4;
        else if (dx > 0.45) c = 2;
        // Traveling bright cyan sheen sweeping rapidly across cylinder rim
        if (Math.abs(y - sheenY) < 4.5 && dx < 0.2) c = dx < -0.35 ? 9 : 5;
        // Two tier divider grooves
        for (const ty of [27, 38]) {
          const dT = (y - ty) - Math.sqrt(Math.max(0, 1 - dx * dx)) * ry * 0.85;
          if (Math.abs(dT) < 0.95) c = 1;
          else if (dT >= 0.95 && dT < 2.2) c = Math.max(c, 4);
        }
        grid[y * S + x] = c;
      }
    }
    // Bottom rounded curve cap
    for (let y = yBot; y <= yBot + Math.ceil(ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx;
        const dy = (y - yBot) / ry;
        if (dx * dx + dy * dy <= 1.0) {
          grid[y * S + x] = dx < -0.3 ? 4 : (dx > 0.4 ? 2 : 3);
        }
      }
    }
    // Top ellipse cap
    for (let y = yTop - Math.ceil(ry); y <= yTop + Math.ceil(ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const dx = (x - cx) / rx;
        const dy = (y - yTop) / ry;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        if (d > 0.88) grid[y * S + x] = 1;
        else grid[y * S + x] = (dx < 0 && dy < 0.1) ? 5 : 4;
      }
    }

    // 2. Crisp dark separation border around overlapping golden lightning bolt
    for (let y = 16; y <= 62; y++) {
      for (let x = 30; x <= 61; x++) {
        if (!pointInPoly(x, y, boltPts)) continue;
        for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          if (!pointInPoly(x + ox, y + oy, boltPts)) {
            const ni = (y + oy) * S + (x + ox);
            if (grid[ni] !== 0) grid[ni] = 1;
          }
        }
      }
    }
    // Fill bolt with rich bevel gold & bright white flash core
    for (let y = 17; y <= 61; y++) {
      for (let x = 31; x <= 60; x++) {
        if (!pointInPoly(x, y, boltPts)) continue;
        let c = 8;
        if (flash > 0.55 && x >= 38 && x <= 51 && y >= 24 && y <= 46) c = 9;
        else if (flash > 0.25 && y < 34 && x < 48) c = 9;
        else if (y > 46 || x > 52) c = 6;
        else if (y > 38) c = 7;
        else if (y < 23 && x < 47) c = 9;
        grid[y * S + x] = c;
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return cachebolt_16bit;
},
function(){
const buildpipeline_16bit = (() => {
  // ビルド工程　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 22, 42],      // 1: dark outline
    // Blue pending stage
    [22, 60, 148],     // 2: blue shadow
    [36, 118, 228],    // 3: blue mid
    [82, 182, 255],    // 4: blue bright bevel
    // Green completed stage
    [16, 86, 48],      // 5: green shadow
    [30, 168, 82],     // 6: green mid
    [84, 234, 120],    // 7: green bright bevel
    [194, 255, 206],   // 8: green flash glint
    // Connector beam
    [68, 88, 126],     // 9: pipe unlit slate
    [122, 238, 162],   // 10: pipe active mint
    // Crisp white checkmark
    [255, 255, 255],   // 11: pure white
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function drawStage(cx, cy, done, flash) {
    const rad = 8.8;
    const base = done ? 5 : 2;
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy) / rad;
        if (d > 1.0) continue;
        const lit = -(dx * 0.45 + dy * 0.72) / rad;
        let c = base + 1;
        if (d > 0.78 && dy > 0.15) c = base;
        else if (lit > 0.42) c = done && flash > 0.4 ? 8 : base + 2;
        else if (lit < -0.35) c = base;
        grid[(cy + dy) * S + (cx + dx)] = c;
      }
    }
    if (done) {
      // Bold crisp white checkmark centered inside green circle
      const pts = [
        [-4, 0], [-3, 1], [-2, 2], [-1, 3],
        [0, 2], [1, 1], [2, 0], [3, -1], [4, -2], [5, -3]
      ];
      for (const [ox, oy] of pts) {
        grid[(cy + oy) * S + (cx + ox)] = 11;
        grid[(cy + oy + 1) * S + (cx + ox)] = 11;
        grid[(cy + oy) * S + (cx + ox + 1)] = 11;
      }
    } else {
      // Subtle center glossy dot on waiting blue stage
      grid[(cy - 2) * S + (cx - 2)] = 11;
      grid[(cy - 1) * S + (cx - 1)] = 4;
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
    // Shift so frame 0 shows stages 0 & 1 complete (green check) and stage 2 ready (blue)
    const p = ((t + 22) % N) / N;
    grid.fill(0);

    const cy = 34;
    const xs = [16, 34, 52];
    const doneCount = p < 0.16 ? 0 : p < 0.36 ? 1 : p < 0.56 ? 2 : p < 0.88 ? 3 : 0;

    // Connecting horizontal thin pipes
    for (let seg = 0; seg < 2; seg++) {
      const lit = doneCount > seg + 1 || (doneCount === seg + 1 && p > 0.22 + seg * 0.2);
      for (let y = cy - 2; y <= cy + 2; y++) {
        for (let x = xs[seg] + 8; x <= xs[seg + 1] - 8; x++) {
          grid[y * S + x] = lit ? (y < cy ? 10 : 6) : (y < cy ? 4 : 9);
        }
      }
    }

    // Small crisp sparkle burst ticks above newly completed stage
    const flashIdx = (p >= 0.16 && p < 0.28) ? 0 : (p >= 0.36 && p < 0.48) ? 1 : (p >= 0.56 && p < 0.68) ? 2 : -1;
    if (flashIdx >= 0) {
      const fx = xs[flashIdx];
      grid[19 * S + fx] = 11;
      grid[21 * S + fx - 7] = 8;
      grid[21 * S + fx + 7] = 8;
    }

    for (let i = 0; i < 3; i++) {
      drawStage(xs[i], cy, i < doneCount, flashIdx === i ? 1 : 0);
    }

    flushWithOutline();
    return canvas;
  };
})();
return buildpipeline_16bit;
},
function(){
const logstream_16bit = (() => {
  // ログ出力　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 16, 32],      // 1: dark outline
    // Tall dark-navy frame casing
    [22, 28, 56],      // 2: frame 3D bottom lip
    [38, 48, 88],      // 3: frame mid navy
    [68, 84, 136],     // 4: frame top bevel
    [108, 130, 184],   // 5: frame glint
    // Inner dark screen recess
    [12, 18, 36],      // 6: screen deep shadow
    [18, 26, 52],      // 7: screen bg
    // Cyan scrolling log bars
    [24, 132, 206],    // 8: cyan shadow
    [76, 212, 255],    // 9: cyan bright
    [188, 246, 255],   // 10: cyan top sheen
    // Green scrolling log bars
    [18, 126, 66],     // 11: green shadow
    [64, 224, 118],    // 12: green bright
    [186, 255, 204],   // 13: green top sheen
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

  // Deterministic repeating bar widths & colors (alternating cyan / green, zero text!)
  const barSpecs = [
    { w: 20, g: false },
    { w: 14, g: true },
    { w: 25, g: false },
    { w: 17, g: true },
    { w: 22, g: false },
    { w: 13, g: true },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Scroll upward continuously by 1 slot (8px) every 8 frames (6 * 8 = 48 frames seamless loop!)
    const scrollPx = t;
    grid.fill(0);

    // 1. Tall chunky dark-navy rounded frame (x=14..53, y=7..60)
    const x0 = 14, y0 = 7, x1 = 53, y1 = 60;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, 7)) continue;
        let c = 3;
        if (y <= y0 + 1) c = 4;
        if (y === y0 + 1 && x >= x0 + 6 && x <= x1 - 8) c = 5;
        if (x <= x0 + 1) c = 4;
        if (y >= y1 - 3) c = 2;
        if (y === y1 - 4 && x >= x0 + 6 && x <= x1 - 6) c = 4;
        grid[y * S + x] = c;
      }
    }

    // 2. Inner recessed screen panel (x=18..49, y=12..54)
    const ix0 = 18, iy0 = 12, ix1 = 49, iy1 = 54;
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        if (!inRoundRect(x, y, ix0, iy0, ix1, iy1, 4)) continue;
        grid[y * S + x] = (y <= iy0 + 1 || x <= ix0 + 1) ? 6 : 7;
      }
    }

    // 3. Five visible short horizontal cyan/green pill bars flowing bottom -> top seamlessly
    const slotH = 8;
    const baseWrap = barSpecs.length * slotH; // 48px exact loop match!
    for (let k = -1; k < 8; k++) {
      const idx = ((k % barSpecs.length) + barSpecs.length) % barSpecs.length;
      const spec = barSpecs[idx];
      const by0 = iy0 + 2 + k * slotH - (scrollPx % slotH);
      // Use continuous wrapping index so pattern smoothly enters bottom and exits top
      const realIdx = ((k + Math.floor(scrollPx / slotH)) % barSpecs.length + barSpecs.length) % barSpecs.length;
      const rs = barSpecs[realIdx];
      const bx0 = 21;
      const bx1 = bx0 + rs.w;
      const by1 = by0 + 4;
      const base = rs.g ? 11 : 8;

      for (let y = by0; y <= by1; y++) {
        if (y < iy0 + 1 || y > iy1 - 1) continue;
        for (let x = bx0; x <= bx1; x++) {
          if (x > ix1 - 2) continue;
          if (!inRoundRect(x, y, bx0, by0, bx1, by1, 2)) continue;
          let c = base + 1;
          if (y === by0) c = base + 2;
          else if (y === by1) c = base;
          // Subtle dim at top & bottom clip margins (no alpha!)
          if (y <= iy0 + 2 || y >= iy1 - 2) c = base;
          grid[y * S + x] = c;
        }
      }
    }
    // Unused var guard (keep code clean)
    void baseWrap;

    flushWithOutline();
    return canvas;
  };
})();
return logstream_16bit;
},
function(){
const healthcheck_16bit = (() => {
  // 稼働ヘルスチェック　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 16, 32],      // 1: dark outline
    // Circular dark-navy monitor bezel
    [22, 30, 58],      // 2: bezel deep shadow
    [40, 54, 96],      // 3: bezel mid
    [76, 98, 152],     // 4: bezel bright bevel
    [128, 154, 206],   // 5: bezel glint
    // Inner dark dial face
    [12, 20, 40],      // 6: inner top shadow
    [18, 28, 54],      // 7: dial bg
    // Bright green pulse line
    [18, 98, 54],      // 8: pulse dim base
    [44, 202, 102],    // 9: pulse vivid green
    [124, 250, 156],   // 10: pulse bright lit
    [255, 255, 255],   // 11: pure white scanning spark
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  // EKG waveform heights from x=13..51 relative to cy=34
  function ekgY(x) {
    const cy = 34;
    if (x < 22) return cy;
    if (x < 26) return cy - (x - 22) * 1.4;
    if (x < 30) return cy - 5.6 + (x - 26) * 4.4;
    if (x < 34) return cy + 12.0 - (x - 30) * 7.8; // sharp main upward beat peak!
    if (x < 38) return cy - 19.2 + (x - 34) * 7.0;
    if (x < 42) return cy + 8.8 - (x - 38) * 2.2;
    return cy;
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
    // Shift so frame 0 shows crisp spark passing right over the main heartbeat peak!
    const p = ((t + 19) % N) / N;
    grid.fill(0);

    const cx = 33.5, cy = 33.5;
    const outerR = 26.5, innerR = 21.5;

    // 1. Round dark-navy monitor frame
    for (let y = 6; y <= 61; y++) {
      for (let x = 6; x <= 61; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > outerR) continue;
        if (d > innerR) {
          const lit = -(dx * 0.45 + dy * 0.72) / outerR;
          let c = 3;
          if (lit > 0.48) c = 5;
          else if (lit > 0.12) c = 4;
          else if (lit < -0.35) c = 2;
          grid[y * S + x] = c;
        } else if (d > innerR - 1.1) {
          grid[y * S + x] = 1;
        } else {
          grid[y * S + x] = dy < -14 ? 6 : 7;
        }
      }
    }

    // 2. Crisp bright green EKG waveform line crossing horizontally inside dial
    const scanX = 12 + Math.min(1, p / 0.72) * 39;
    const lampLit = p >= 0.68 && p < 0.94;
    let prevY = ekgY(14);
    for (let x = 14; x <= 51; x++) {
      const yy = ekgY(x);
      const yMin = Math.floor(Math.min(prevY, yy));
      const yMax = Math.ceil(Math.max(prevY, yy));
      const distScan = scanX - x;
      let col = 9;
      if (distScan >= 0 && distScan < 4) col = 11;
      else if (distScan >= 4 && distScan < 11) col = 10;
      else if (distScan < 0) col = 8;

      for (let y = yMin; y <= yMax; y++) {
        if (Math.hypot(x - cx, y - cy) < innerR - 1.5) {
          grid[y * S + x] = col;
          grid[(y + 1) * S + x] = col === 11 ? 10 : (col === 8 ? 8 : 9);
          grid[y * S + (x + 1)] = col;
        }
      }
      prevY = yy;
    }

    // Bright white traveling bead right at scanX
    if (p < 0.76) {
      const sy = Math.round(ekgY(scanX));
      const sx = Math.round(scanX);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) <= 2.1 && Math.hypot(sx + dx - cx, sy + dy - cy) < innerR - 1.2) {
            grid[(sy + dy) * S + (sx + dx)] = Math.hypot(dx, dy) < 1.2 ? 11 : 10;
          }
        }
      }
    }

    // 3. Right-edge green status indicator dot (flashes bright once spark passes!)
    const lx = 50, ly = 34;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.1) continue;
        grid[(ly + dy) * S + (lx + dx)] = lampLit ? (d < 1.6 ? 11 : 10) : (d < 1.8 ? 9 : 8);
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return healthcheck_16bit;
},
function(){
const loadbalancer_16bit = (() => {
  // 負荷分散　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 22, 46],      // 1: dark outline
    // Blue inlet node, pipes, and 3 server boxes
    [22, 58, 148],     // 2: blue deep shadow
    [36, 114, 224],    // 3: blue rich mid
    [82, 180, 255],    // 4: blue bright bevel
    [172, 232, 255],   // 5: cyan glow highlight
    [255, 255, 255],   // 6: pure white packet
    [26, 206, 128],    // 7: active box LED green
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function routePt(u, boxIdx) {
    const ys = [17, 34, 51];
    const ty = ys[boxIdx];
    const x0 = 15, y0 = 34, x1 = 31, y1 = 34, x2 = 29, y2 = ty, x3 = 46, y3 = ty;
    const iu = 1 - u;
    return [
      iu * iu * iu * x0 + 3 * iu * iu * u * x1 + 3 * iu * u * u * x2 + u * u * u * x3,
      iu * iu * iu * y0 + 3 * iu * iu * u * y1 + 3 * iu * u * u * y2 + u * u * u * y3
    ];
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
    // 3 equal 16-frame round-robin dispatches (top -> mid -> bottom)
    const activeBox = Math.floor(t / 16);
    const localP = (t % 16) / 16;
    grid.fill(0);

    // 1. Blue branching lines to 3 boxes
    for (let b = 0; b < 3; b++) {
      for (let i = 0; i <= 60; i++) {
        const [px, py] = routePt(i / 60, b);
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.hypot(dx, dy) > 2.2) continue;
            grid[Math.round(py + dy) * S + Math.round(px + dx)] = dy < 0 ? 4 : (dy > 1 ? 2 : 3);
          }
        }
      }
    }

    // 2. Traveling white packet along active route
    if (localP < 0.72) {
      const u = localP / 0.72;
      for (let lag = 0; lag < 8; lag++) {
        const lu = Math.max(0, u - lag * 0.03);
        const [px, py] = routePt(lu, activeBox);
        const r = lag < 3 ? 2.4 : 1.6;
        const col = lag < 4 ? 6 : 5;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.hypot(dx, dy) <= r && grid[Math.round(py + dy) * S + Math.round(px + dx)] !== 0) {
              grid[Math.round(py + dy) * S + Math.round(px + dx)] = col;
            }
          }
        }
      }
    }

    // 3. Left blue circular inlet node
    const inGlow = localP < 0.22;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy) / 8.8;
        if (d > 1.0) continue;
        const lit = -(dx * 0.45 + dy * 0.72) / 8.8;
        let c = lit > 0.42 ? 5 : (lit > 0.1 ? 4 : (lit < -0.35 ? 2 : 3));
        if (inGlow && d < 0.5) c = 6;
        else if (Math.hypot(dx + 2.5, dy + 2.5) < 2.0) c = 6;
        grid[(34 + dy) * S + (14 + dx)] = c;
      }
    }

    // 4. Right three stacked beveled blue server boxes
    const boxYs = [[11, 23], [28, 40], [45, 57]];
    for (let b = 0; b < 3; b++) {
      const [y0, y1] = boxYs[b];
      const lit = (b === activeBox && localP >= 0.64);
      const x0 = 45, x1 = 60;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (!inRoundRect(x, y, x0, y0, x1, y1, 3)) continue;
          let c = lit ? 5 : 3;
          if (y <= y0 + 1) c = lit ? 6 : 4;
          if (y >= y1 - 2) c = lit ? 4 : 2;
          grid[y * S + x] = c;
        }
      }
      // Small server indicator dot on each box
      const dotCol = lit ? 6 : (b === activeBox ? 7 : 5);
      for (let dy = 0; dy <= 2; dy++) {
        for (let dx = 0; dx <= 2; dx++) {
          grid[(y0 + 5 + dy) * S + (x0 + 4 + dx)] = dotCol;
        }
      }
      // Subtle horizontal slot vent bar
      for (let x = x0 + 9; x <= x1 - 3; x++) {
        grid[(y0 + 6) * S + x] = lit ? 6 : 2;
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return loadbalancer_16bit;
},
function(){
const envconfig_16bit = (() => {
  // 環境変数設定　12fps・48コマ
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
    // Blue rounded document card
    [22, 58, 148],     // 2: blue deep shadow
    [36, 114, 224],    // 3: blue rich mid
    [82, 180, 255],    // 4: blue bright bevel
    [168, 228, 255],   // 5: blue specular
    // Slider tracks & raised white knobs
    [14, 34, 82],      // 6: recessed dark track
    [168, 192, 224],   // 7: knob shade
    [244, 248, 255],   // 8: knob bright
    [255, 255, 255],   // 9: pure white flash
    // Small golden key overlapping lower-right
    [158, 88, 12],     // 10: gold shadow
    [232, 166, 24],    // 11: gold mid
    [255, 224, 72],    // 12: gold bright
    [255, 255, 232],   // 13: gold glint flash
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

    // 1. Chunky blue rounded document body (x=9..47, y=9..55)
    const x0 = 9, y0 = 9, x1 = 47, y1 = 55;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, 6)) continue;
        let c = 3;
        if (y <= y0 + 2) c = 4;
        if (y === y0 + 1 && x >= x0 + 6 && x <= x1 - 7) c = 5;
        if (x <= x0 + 1) c = 4;
        if (y >= y1 - 3) c = 2;
        if (x >= x1 - 2) c = 2;
        grid[y * S + x] = c;
      }
    }
    // Folded light top-right dog-ear accent on blue doc
    for (let y = y0; y <= y0 + 10; y++) {
      for (let x = x1 - 10; x <= x1; x++) {
        if ((x - (x1 - 10)) + (y - y0) < 10 && y > y0 && x < x1) {
          // subtle crisp corner band
        }
        if ((x - (x1 - 10)) + (y - y0) >= 10 && x >= x1 - 10 && y <= y0 + 10 && x < x1 - 1 && y > y0 + 1) {
          if (Math.abs((x - (x1 - 10)) + (y - y0) - 10) <= 1) grid[y * S + x] = 5;
        }
      }
    }

    // 2. Two horizontal slider bars sliding in OPPOSITE directions
    const slide = Math.sin(u + 1.0) * 8.0;
    const tracks = [
      { y: 24, kx: 28 + Math.round(slide) },
      { y: 38, kx: 28 - Math.round(slide) },
    ];
    for (const tr of tracks) {
      // Recessed dark groove track
      for (let y = tr.y - 2; y <= tr.y + 2; y++) {
        for (let x = 15; x <= 41; x++) {
          if (inRoundRect(x, y, 15, tr.y - 2, 41, tr.y + 2, 2)) {
            grid[y * S + x] = y === tr.y + 2 ? 4 : 6;
          }
        }
      }
      // Left lit fill portion up to knob
      for (let y = tr.y - 1; y <= tr.y + 1; y++) {
        for (let x = 16; x <= tr.kx; x++) {
          grid[y * S + x] = y < tr.y ? 5 : 4;
        }
      }
      // Raised white circular slider knob with crisp dark rim
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 5.0) continue;
          if (d > 3.9) grid[(tr.y + dy) * S + (tr.kx + dx)] = 1;
          else grid[(tr.y + dy) * S + (tr.kx + dx)] = dy < -1 || dx < -1 ? 9 : (dy > 1.5 ? 7 : 8);
        }
      }
    }

    // 3. Small golden key overlapping lower-right corner (sparkles once per cycle!)
    const keyFlash = t >= 10 && t <= 18 ? Math.sin(((t - 10) / 8) * Math.PI) : 0;
    const kCx = 42, kCy = 46;
    // Key shaft + teeth pointing right-up horizontally
    const kGrid = [];
    // Head ring at (42, 46)
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 6.8 && d >= 2.8) kGrid.push([kCx + dx, kCy + dy, dy < -1 ? 12 : (dy > 2 ? 10 : 11)]);
      }
    }
    // Shaft extending right
    for (let dx = 5; dx <= 17; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        kGrid.push([kCx + dx, kCy + dy, dy < 0 ? 12 : (dy > 1 ? 10 : 11)]);
      }
    }
    // Two teeth downward at shaft end
    for (let dx of [12, 13, 16, 17]) {
      const len = dx >= 16 ? 6 : 5;
      for (let dy = 2; dy <= len; dy++) {
        kGrid.push([kCx + dx, kCy + dy, dy >= len ? 10 : 11]);
      }
    }
    // Stamp crisp dark separator behind key where it crosses blue doc
    for (const [kx, ky] of kGrid) {
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nx = kx + ox, ny = ky + oy;
        if (nx >= 1 && nx < S - 1 && ny >= 1 && ny < S - 1 && grid[ny * S + nx] !== 0) {
          grid[ny * S + nx] = 1;
        }
      }
    }
    for (const [kx, ky, col] of kGrid) {
      if (kx >= 2 && kx < S - 2 && ky >= 2 && ky < S - 2) {
        grid[ky * S + kx] = keyFlash > 0.5 && ky < 47 ? 13 : col;
      }
    }
    if (keyFlash > 0.35) {
      grid[37 * S + 56] = 13;
      grid[36 * S + 56] = 13;
      grid[38 * S + 56] = 13;
      grid[37 * S + 55] = 12;
      grid[37 * S + 57] = 12;
    }

    flushWithOutline();
    return canvas;
  };
})();
return envconfig_16bit;
}
]);
