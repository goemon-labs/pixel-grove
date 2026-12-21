window.pixelBatch("2371-16bit",[
function(){
const modalpopup_16bit = (() => {
  // ポップアップ窓　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 22, 42],      // 1: crisp dark outline
    // Pale-gray rear backdrop frame
    [122, 134, 158],   // 2: back shadow border
    [176, 188, 208],   // 3: back dimmed gray body
    [206, 214, 228],   // 4: back faint placeholder bars
    [144, 158, 182],   // 5: back lower bevel
    // Modal drop shadow
    [76, 88, 118],     // 6: soft cast shadow
    // Foreground white popup modal panel
    [156, 174, 202],   // 7: modal bottom 3D bevel
    [224, 234, 248],   // 8: modal edge shading
    [248, 251, 255],   // 9: modal crisp white face
    // Blue header band on modal
    [22, 62, 148],     // 10: header deep edge
    [36, 112, 226],    // 11: header mid blue
    [94, 178, 255],    // 12: header top highlight
    // Top-right small glowing dot
    [255, 198, 72],    // 13: warm dot mid
    [255, 255, 255],   // 14: pure white flash
    // Subtle blank inner content lines (no text)
    [172, 188, 216],   // 15: bar blue-gray
    [130, 152, 192],   // 16: bar darker
  ];

  const grid = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    // Frame=0 sits proudly popped forward with top-right dot gleaming!
    const pop = 0.5 + 0.5 * Math.cos(ph);
    grid.fill(0);

    // 1. Rear pale-gray dimmed backdrop frame (x=7..60, y=9..58 -> 54x50px = 79.4% occ)
    const bx0 = 7, by0 = 9, bx1 = 60, by1 = 58, brad = 5;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (!inRoundRect(x, y, bx0, by0, bx1, by1, brad)) continue;
        const inner = inRoundRect(x, y, bx0 + 1, by0 + 1, bx1 - 1, by1 - 1, brad - 1);
        if (!inner) {
          grid[y * S + x] = 2;
          continue;
        }
        let c = 3;
        if (y >= by1 - 2) c = 5;
        else if (y === by0 + 1 || x === bx0 + 1) c = 4;
        // Faint dimmed backdrop header strip
        if (y >= by0 + 2 && y <= by0 + 6 && x >= bx0 + 2 && x <= bx1 - 2) c = 5;
        // Subtle faint dimmed background bar hints
        if ((y === 20 || y === 49) && x >= 12 && x <= 32) c = 4;
        grid[y * S + x] = c;
      }
    }

    // 2. Foreground modal panel scaling gently forward/back
    const hw = Math.round(16 + pop * 4.5); // width 33..41
    const hh = Math.round(12 + pop * 3.5); // height 25..31
    const mx0 = 34 - hw, mx1 = 33 + hw;
    const my0 = 34 - hh, my1 = 33 + hh;

    // Soft cast shadow behind modal on backdrop
    const sh = Math.round(2 + pop * 2);
    for (let y = my0 + sh; y <= my1 + sh; y++) {
      for (let x = mx0 + sh; x <= mx1 + sh; x++) {
        if (x >= bx0 + 1 && x <= bx1 - 1 && y >= by0 + 1 && y <= by1 - 1) {
          if (inRoundRect(x, y, mx0 + sh, my0 + sh, mx1 + sh, my1 + sh, 4)) {
            grid[y * S + x] = 6;
          }
        }
      }
    }

    // Crisp foreground white rounded modal with royal-blue top band
    const hdrBot = my0 + 8;
    for (let y = my0; y <= my1; y++) {
      for (let x = mx0; x <= mx1; x++) {
        if (!inRoundRect(x, y, mx0, my0, mx1, my1, 4)) continue;
        const inner = inRoundRect(x, y, mx0 + 1, my0 + 1, mx1 - 1, my1 - 1, 3);
        if (!inner) {
          grid[y * S + x] = 1;
          continue;
        }
        let c = 9;
        if (y <= hdrBot) {
          if (y === my0 + 1) c = 12;
          else if (y === hdrBot) c = 1;
          else if (y === hdrBot - 1) c = 10;
          else c = 11;
        } else {
          if (y >= my1 - 2) c = 7;
          else if (y === my1 - 3 || x === mx1 - 1) c = 8;
          else if (x === mx0 + 1) c = 14;
          // Abstract horizontal content lines + bottom pill hint (no text)
          const rY = y - hdrBot;
          if (rY >= 4 && rY <= 6 && x >= mx0 + 5 && x <= mx1 - 6) c = 15;
          else if (rY >= 9 && rY <= 11 && x >= mx0 + 5 && x <= mx1 - 12) c = 15;
          else if (y >= my1 - 8 && y <= my1 - 5 && x >= mx1 - 14 && x <= mx1 - 5) c = 11;
        }
        grid[y * S + x] = c;
      }
    }

    // Glowing small dot at upper-right of modal header
    const dxC = mx1 - 4, dyC = my0 + 4;
    const dotCol = pop > 0.55 ? 14 : 13;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 1) {
          grid[(dyC + dy) * S + (dxC + dx)] = dotCol;
        }
      }
    }
    if (pop > 0.72) {
      grid[(dyC - 2) * S + dxC] = 14;
      grid[dyC * S + (dxC + 2)] = 14;
    }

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
return modalpopup_16bit;
},
function(){
const tooltipbubble_16bit = (() => {
  // 補足ツールチップ　12fps・48コマ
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
    // Deep navy horizontal tooltip bubble
    [18, 26, 52],      // 2: bubble bottom 3D lip
    [32, 44, 82],      // 3: bubble mid navy
    [58, 76, 128],     // 4: bubble top bevel
    [106, 132, 188],   // 5: bubble top specular glint
    // Two white horizontal placeholder bars
    [154, 174, 210],   // 6: bar bevel shadow
    [224, 236, 252],   // 7: bar bright cool white
    [255, 255, 255],   // 8: pure white
    // Soft ground shadow oval
    [144, 162, 196],   // 9: shadow soft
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

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Shift so frame=0 displays bubble lifted with both crisp white bars fully visible!
    const u = ((t / N) + 0.56) % 1;
    grid.fill(0);

    let float = 0;
    let bar1 = 0, bar2 = 0;
    if (u < 0.25) {
      float = ease(u / 0.25);
      bar1 = ease((u - 0.08) / 0.16);
    } else if (u < 0.72) {
      float = 1 + Math.sin((u - 0.25) / 0.47 * Math.PI) * 0.2;
      bar1 = 1;
      bar2 = ease((u - 0.26) / 0.18);
    } else {
      const k = 1 - ease((u - 0.72) / 0.28);
      float = k;
      bar1 = k;
      bar2 = k;
    }

    const lift = Math.round(float * 5.5);
    const x0 = 8, x1 = 59; // 52px wide + outline = 54px -> 79.4% occ
    const y0 = 18 - lift;
    const y1 = 42 - lift;
    const rad = 6;

    // Subtle ground contact ellipse below bubble tip
    const shRx = Math.round(9 - float * 2.5);
    for (let x = 34 - shRx; x <= 34 + shRx; x++) {
      grid[54 * S + x] = 9;
      if (Math.abs(x - 34) < shRx - 2) grid[55 * S + x] = 9;
    }

    // 1. Main horizontal rounded rectangle bubble
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, rad)) continue;
        let c = 3;
        if (y === y0) c = 4;
        else if (y === y0 + 1 && x >= x0 + 6 && x <= x1 - 8) c = 5;
        else if (y >= y1 - 2) c = 2;
        else if (y === y1 - 3 && x >= x0 + 5 && x <= x1 - 5) c = 4;
        else if (x === x0) c = 4;
        else if (x === x1) c = 2;
        grid[y * S + x] = c;
      }
    }

    // 2. Centered downward-pointing small triangular tail foot
    for (let dy = 0; dy <= 7; dy++) {
      const hw = Math.max(0, Math.round((7 - dy) * 0.92));
      const py = y1 + dy;
      for (let dx = -hw; dx <= hw; dx++) {
        grid[py * S + (34 + dx)] = (dx <= -1 && dy < 5) ? 3 : 2;
      }
    }

    // 3. Two white horizontal bars revealing smoothly left -> right (no text!)
    const maxW1 = 36;
    const w1 = Math.round(maxW1 * bar1);
    if (w1 >= 3) {
      const b1y = y0 + 7;
      for (let y = b1y; y <= b1y + 3; y++) {
        for (let x = 16; x < 16 + w1; x++) {
          if (!inRoundRect(x, y, 16, b1y, 16 + w1 - 1, b1y + 3, 1)) continue;
          grid[y * S + x] = y === b1y + 3 ? 6 : (y === b1y ? 8 : 7);
        }
      }
    }
    const maxW2 = 24;
    const w2 = Math.round(maxW2 * bar2);
    if (w2 >= 3) {
      const b2y = y0 + 14;
      for (let y = b2y; y <= b2y + 3; y++) {
        for (let x = 16; x < 16 + w2; x++) {
          if (!inRoundRect(x, y, 16, b2y, 16 + w2 - 1, b2y + 3, 1)) continue;
          grid[y * S + x] = y === b2y + 3 ? 6 : (y === b2y ? 8 : 7);
        }
      }
    }

    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        const n = grid[idx - 1], s = grid[idx + 1], u2 = grid[idx - S], d2 = grid[idx + S];
        if ((n && n !== 9) || (s && s !== 9) || (u2 && u2 !== 9) || (d2 && d2 !== 9)) {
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
return tooltipbubble_16bit;
},
function(){
const chipbadge_16bit = (() => {
  // タグチップ　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const K_OUT = [14, 24, 52];
  const LIP = [18, 86, 152];
  const MID = [46, 168, 232];
  const HI = [122, 218, 255];
  const SHEEN = [214, 246, 255];
  const WHITE = [255, 255, 255];
  const X_SHAD = [18, 72, 126];
  const DOT_RING = [16, 76, 134];
  const DOT_CORE = [255, 255, 255];
  const BAR_SHAD = [26, 118, 184];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t),
    ];
  }

  function inCapsule(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Glossy diagonal light streak glides left -> right across capsule
    const sweep = -12 + ((t / N) + 0.35) % 1 * 96;
    data.fill(0);

    // Wide aqua capsule (x=7..60, y=22..45 -> 54x24px = 79.4% occ)
    const x0 = 7, y0 = 22, x1 = 60, y1 = 45, rad = 11.5;

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inCapsule(x, y, x0, y0, x1, y1, rad)) continue;
        const inner = inCapsule(x, y, x0 + 1, y0 + 1, x1 - 1, y1 - 1, rad - 1);
        let rgb;
        if (!inner) {
          rgb = K_OUT;
        } else {
          rgb = MID;
          if (y >= y1 - 3) rgb = LIP;
          else if (y === y0 + 1 || y === y0 + 2) rgb = HI;
          else if (y === y0 + 3 && x >= x0 + 8 && x <= x1 - 8) rgb = SHEEN;

          // Subtle blank label stripe in middle (no text!)
          if (y >= 32 && y <= 35 && x >= 26 && x <= 41) {
            rgb = y === 35 ? BAR_SHAD : WHITE;
          }

          // Smooth diagonal white light streak sweeping left -> right
          const d = Math.abs((x + (y - 33) * 0.45) - sweep);
          if (d < 2.8) {
            rgb = mix(rgb, WHITE, 0.85);
          } else if (d < 6.0) {
            rgb = mix(rgb, SHEEN, (6.0 - d) / 3.2 * 0.55);
          }

          // Left-end round dot indicator (cx=18, cy=33.5)
          const dd = Math.hypot(x - 18, y - 33.5);
          if (dd <= 4.8) {
            if (dd > 3.6) rgb = DOT_RING;
            else if (dd < 2.1 && x <= 18 && y <= 33) rgb = WHITE;
            else rgb = DOT_CORE;
          }

          // Right-end crisp white × button (cx=49, cy=33.5)
          const rx = x - 49, ry = y - 33.5;
          if (Math.abs(rx) <= 4.6 && Math.abs(ry) <= 4.6) {
            const d1 = Math.abs(rx - ry);
            const d2 = Math.abs(rx + ry);
            const d1s = Math.abs(rx - (ry - 1.2));
            const d2s = Math.abs(rx + (ry - 1.2));
            if (d1 < 1.35 || d2 < 1.35) rgb = WHITE;
            else if ((d1s < 1.35 || d2s < 1.35) && ry > -3.5) rgb = X_SHAD;
          }
        }
        const o = (y * S + x) * 4;
        data[o] = rgb[0];
        data[o + 1] = rgb[1];
        data[o + 2] = rgb[2];
        data[o + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chipbadge_16bit;
},
function(){
const stepperbar_16bit = (() => {
  // ステップ進行　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 22, 44],      // 1: dark outline
    // Unchecked blue state
    [18, 56, 134],     // 2: blue shadow lip
    [34, 114, 222],    // 3: blue mid
    [94, 178, 255],    // 4: blue bright bevel
    // Completed emerald green state
    [14, 86, 44],      // 5: green shadow lip
    [32, 178, 86],     // 6: green mid
    [102, 238, 138],   // 7: green bright bevel
    [206, 255, 218],   // 8: green flash glow
    // Connector line track
    [52, 72, 114],     // 9: track dim navy-slate
    [122, 146, 186],   // 10: track highlight
    [255, 255, 255],   // 11: pure white check / pulse
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Offset so frame=0 shows Steps 1 & 2 checked green while connector 2 charges!
    const u = ((t / N) + 0.44) % 1;
    grid.fill(0);

    // 3 circle centers: 14, 34, 54 (r=7.5 -> span x=6..62 = 57px -> 83.8% occ)
    const cxList = [14, 34, 54];
    const cy = 34;
    const rad = 7.4;

    const done0 = u >= 0.08 && u < 0.90;
    const bar0 = Math.max(0, Math.min(1, (u - 0.16) / 0.16));
    const done1 = u >= 0.34 && u < 0.90;
    const bar1 = Math.max(0, Math.min(1, (u - 0.42) / 0.16));
    const done2 = u >= 0.60 && u < 0.90;
    const clear = u >= 0.90;
    const allFlash = u >= 0.64 && u <= 0.80;

    // 1. Connecting horizontal bars between circles
    const links = [
      { x0: 21, x1: 27, p: clear ? 0 : bar0 },
      { x0: 41, x1: 47, p: clear ? 0 : bar1 },
    ];
    for (const lk of links) {
      const litEnd = lk.x0 + lk.p * (lk.x1 - lk.x0);
      for (let y = cy - 2; y <= cy + 2; y++) {
        for (let x = lk.x0; x <= lk.x1; x++) {
          const lit = x <= litEnd && lk.p > 0.02;
          let c;
          if (lit) {
            c = y === cy - 2 ? 11 : (y === cy + 2 ? 5 : (allFlash ? 8 : 7));
          } else {
            c = y === cy - 2 ? 10 : 9;
          }
          grid[y * S + x] = c;
        }
      }
    }

    // 2. Three circular step badges (strictly NO numbers!)
    const states = [done0, done1, done2];
    for (let i = 0; i < 3; i++) {
      const cx = cxList[i];
      const ok = states[i];
      const base = ok ? 5 : 2;
      for (let dy = -8; dy <= 8; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad + 1.0) continue;
          let c;
          if (d > rad) c = 1;
          else if (ok && allFlash && d < rad - 1.4) c = 8;
          else if (d > rad - 1.4 && (dx > 0.6 || dy > 0.6)) c = base;
          else if (dy > 4.2) c = base;
          else if (dx < -1.0 && dy < -1.0) c = base + 2;
          else c = base + 1;
          grid[(cy + dy) * S + (cx + dx)] = c;
        }
      }

      if (ok) {
        // Bold crisp white checkmark with dark emerald under-shadow for maximum pop!
        const pts = [
          [-3, 0], [-2, 1], [-1, 2], [0, 1], [1, 0], [2, -1], [3, -2],
        ];
        for (const [px, py] of pts) {
          grid[(cy + py + 2) * S + (cx + px)] = 5;
        }
        for (const [px, py] of pts) {
          grid[(cy + py) * S + (cx + px)] = 11;
          grid[(cy + py + 1) * S + (cx + px)] = 11;
        }
      } else {
        // Clean small center glossy white-blue pip (no digit!)
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.hypot(dx, dy) <= 1.8) {
              grid[(cy + dy) * S + (cx + dx)] = dx <= 0 && dy <= 0 ? 11 : 4;
            }
          }
        }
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
return stepperbar_16bit;
},
function(){
const dragcard_16bit = (() => {
  // カード移動　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [18, 24, 44],      // 1: dark outline
    // Cast drop shadow beneath lifted card
    [104, 118, 148],   // 2: light shadow edge
    [54, 68, 98],      // 3: deep lifted shadow core
    // Crisp white rounded drag card
    [156, 174, 204],   // 4: card 3D lower lip
    [224, 234, 248],   // 5: card edge cool tint
    [252, 254, 255],   // 6: card pure bright white
    // Left 6-dot drag handle grip
    [44, 58, 92],      // 7: grip dot dark
    [98, 118, 156],    // 8: grip dot glint
    // Abstract content bars (no text!)
    [42, 126, 226],    // 9: accent blue square/bar
    [122, 198, 255],   // 10: accent blue highlight
    [164, 182, 212],   // 11: subtle gray bar
  ];

  const grid = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    // Frame=0 sits floating diagonally up-right with crisp dark drop shadow underneath!
    const lift = 0.5 + 0.5 * Math.cos(ph);
    grid.fill(0);

    const w = 44, h = 28;
    const baseX = 9, baseY = 23;
    const ox = baseX + Math.round(lift * 6);
    const oy = baseY - Math.round(lift * 6);

    // 1. Drop shadow anchored near resting footprint (darkens & spreads slightly when lifted!)
    const sx0 = baseX + Math.round(lift * 2);
    const sy0 = baseY + Math.round(2 + lift * 2);
    const sx1 = sx0 + w - 1;
    const sy1 = sy0 + h - 1;
    for (let y = sy0; y <= sy1; y++) {
      for (let x = sx0; x <= sx1; x++) {
        if (!inRoundRect(x, y, sx0, sy0, sx1, sy1, 6)) continue;
        const inner = inRoundRect(x, y, sx0 + 2, sy0 + 2, sx1 - 2, sy1 - 2, 4);
        grid[y * S + x] = (lift > 0.35 && inner) ? 3 : 2;
      }
    }

    // 2. Crisp floating white rounded card (bbox across loop: x=9..59, y=17..52 -> 51px = 75% occ)
    const cx1 = ox + w - 1;
    const cy1 = oy + h - 1;
    for (let y = oy; y <= cy1; y++) {
      for (let x = ox; x <= cx1; x++) {
        if (!inRoundRect(x, y, ox, oy, cx1, cy1, 6)) continue;
        const inner = inRoundRect(x, y, ox + 1, oy + 1, cx1 - 1, cy1 - 1, 5);
        if (!inner) {
          grid[y * S + x] = 1;
          continue;
        }
        let c = 6;
        if (y >= cy1 - 2) c = 4;
        else if (y === cy1 - 3 || x === cx1 - 1) c = 5;
        // Subtle blue accent stripe inside top of card + blank bar hints (no text)
        if (x >= ox + 16 && x <= ox + 37 && y >= oy + 7 && y <= oy + 11) {
          c = y === oy + 7 ? 10 : 9;
        } else if (x >= ox + 16 && x <= ox + 31 && y >= oy + 15 && y <= oy + 18) {
          c = 11;
        }
        grid[y * S + x] = c;
      }
    }

    // 3. Left 6-dot drag handle grip (2 cols x 3 rows!)
    for (let r = 0; r < 3; r++) {
      for (let cCol = 0; cCol < 2; cCol++) {
        const dx = ox + 6 + cCol * 5;
        const dy = oy + 7 + r * 6;
        grid[dy * S + dx] = 8;
        grid[dy * S + dx + 1] = 7;
        grid[(dy + 1) * S + dx] = 7;
        grid[(dy + 1) * S + dx + 1] = 7;
      }
    }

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
return dragcard_16bit;
},
function(){
const minipc_16bit = (() => {
  // ミニPC　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 28, 44],      // 1: dark outline
    // Brushed anodized silver casing
    [98, 112, 136],    // 2: bottom shadow lip
    [138, 154, 180],   // 3: front metallic mid
    [176, 192, 216],   // 4: bevel rim / upper front
    [214, 226, 240],   // 5: top lid silver base
    [244, 248, 255],   // 6: top lid bright sheen
    [255, 255, 255],   // 7: pure white edge specular
    // Front dark base foot & recessed vent slot
    [18, 22, 34],      // 8: vent slot deep black
    [46, 54, 72],      // 9: vent slot inner lip
    // Subtle pulsing blue power LED
    [24, 98, 186],     // 10: LED dim halo
    [76, 184, 255],    // 11: LED bright blue
    [214, 248, 255],   // 12: LED peak white-cyan
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  // Sleek rounded thin mini desktop PC seen from slight oblique top-front angle (no desk/wires!)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const breath = 0.5 + 0.5 * Math.cos((t / N) * Math.PI * 2);
    grid.fill(0);

    // Body bbox x=8..59 (52px + outline = 54px -> 79.4% occ), y=18..49
    const x0 = 8, x1 = 59;
    const topY0 = 18, topY1 = 36, topR = 8;
    const wallH = 12;

    // 1. Dark rubber base lip at bottom (subtle grounding!)
    for (let y = topY1 + wallH - 2; y <= topY1 + wallH + 1; y++) {
      for (let x = x0 + 3; x <= x1 - 3; x++) {
        if (inRoundRect(x, y, x0 + 3, topY0 + wallH - 2, x1 - 3, topY1 + wallH + 1, 6)) {
          grid[y * S + x] = 9;
        }
      }
    }

    // 2. Vertical silver front & side skirt wall
    for (let h = wallH; h >= 1; h--) {
      for (let y = topY0 + h; y <= topY1 + h; y++) {
        for (let x = x0; x <= x1; x++) {
          if (!inRoundRect(x, y, x0, topY0 + h, x1, topY1 + h, topR)) continue;
          let c = 3;
          if (h >= wallH - 2) c = 2;
          else if (x < x0 + 6) c = 4;
          else if (x > x1 - 8) c = 2;
          if (y === topY1 + h && x > x0 + 6 && x < x1 - 6) c = 2;
          grid[y * S + x] = c;
        }
      }
    }

    // 3. Top anodized aluminum lid
    for (let y = topY0; y <= topY1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, topY0, x1, topY1, topR)) continue;
        const inner = inRoundRect(x, y, x0 + 1, topY0 + 1, x1 - 1, topY1 - 1, topR - 1);
        let c = 5;
        if (!inner) {
          c = y > (topY0 + topY1) / 2 ? 7 : 6;
        } else {
          // Subtle diagonal brushed aluminum sheen across top lid
          const diag = (x - x0) + (y - topY0) * 1.6;
          if (diag > 26 && diag < 40) c = 6;
          else if (diag >= 30 && diag <= 33) c = 7;
          else if (diag > 60) c = 4;
          // Crisp tiny geometric gleam near center (no logos/text!)
          if (Math.hypot((x - 34) * 1.2, (y - 27) * 1.4) < 2.2) c = 6;
        }
        grid[y * S + x] = c;
      }
    }

    // 4. Front thin horizontal cooling slot (x=15..44, y=42..43)
    for (let x = 15; x <= 44; x++) {
      grid[41 * S + x] = 9;
      grid[42 * S + x] = 8;
      grid[43 * S + x] = 8;
      grid[44 * S + x] = 4;
    }

    // 5. Breathing blue power indicator LED beside vent slot (cx=50, cy=42)
    if (breath > 0.35) {
      grid[41 * S + 50] = 10; grid[43 * S + 50] = 10;
      grid[42 * S + 48] = 10; grid[42 * S + 52] = 10;
    }
    const coreC = breath > 0.65 ? 12 : (breath > 0.25 ? 11 : 10);
    grid[42 * S + 49] = coreC;
    grid[42 * S + 50] = breath > 0.4 ? 12 : 11;
    grid[42 * S + 51] = coreC;
    if (breath > 0.72) {
      grid[41 * S + 50] = 11;
      grid[43 * S + 50] = 11;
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
return minipc_16bit;
},
function(){
const dualmonitor_16bit = (() => {
  // デュアルモニター　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 14, 24],      // 1: dark outline
    // Black monitor bezels
    [24, 28, 42],      // 2: bezel deep black-charcoal
    [46, 54, 76],      // 3: bezel mid edge
    [82, 94, 124],     // 4: bezel top specular rim
    // Silver central stand column & foot
    [98, 112, 138],    // 5: silver shadow
    [164, 180, 206],   // 6: silver mid
    [226, 236, 248],   // 7: silver bright glint
    // Dark glass screen base
    [14, 22, 42],      // 8: screen deep dark
    [20, 32, 58],      // 9: screen subtle lower
    // Left screen blue workspace pane frames
    [26, 82, 178],     // 10: blue pane dim
    [52, 148, 242],    // 11: blue pane bright
    [156, 226, 255],   // 12: blue pane active glint
    // Right screen green waveform display
    [20, 108, 62],     // 13: green wave dim
    [48, 212, 112],    // 14: green wave bright
    [182, 255, 202],   // 15: green wave active flash
    [255, 255, 255],   // 16: pure white sparkle
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  // Two slightly inward-angled wide monitors + single silver stand (no desk, no text!)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const leftAct = Math.cos(ph) >= 0;
    const rightAct = !leftAct;
    grid.fill(0);

    // 1. Central silver stand shaft & wide sturdy foot
    for (let y = 38; y <= 52; y++) {
      for (let x = 32; x <= 35; x++) {
        grid[y * S + x] = x === 32 ? 7 : (x === 35 ? 5 : 6);
      }
    }
    for (let y = 51; y <= 54; y++) {
      const hw = y === 51 ? 10 : 12;
      for (let x = 34 - hw; x <= 33 + hw; x++) {
        grid[y * S + x] = y === 51 ? 7 : (y === 54 ? 5 : 6);
      }
    }
    // Horizontal cross-bar connecting both angled monitors behind center seam
    for (let y = 29; y <= 33; y++) {
      for (let x = 28; x <= 39; x++) grid[y * S + x] = 5;
    }

    // 2. Left angled monitor (x=6..32, slight inward perspective: taller on left, slightly shorter near center)
    for (let x = 6; x <= 32; x++) {
      const f = (x - 6) / 26;
      const yTop = Math.round(17 + f * 3);
      const yBot = Math.round(42 - f * 1.5);
      for (let y = yTop; y <= yBot; y++) {
        let c = 2;
        if (y === yTop) c = 4;
        else if (x === 6) c = 3;
        else if (x >= 9 && x <= 29 && y >= yTop + 3 && y <= yBot - 4) {
          c = y > (yTop + yBot) / 2 ? 9 : 8;
          // Blue workspace pane boxes inside left display (no text!)
          const lx = x - 9;
          const ly = y - (yTop + 3);
          const winCol = leftAct ? 11 : 10;
          const hdrCol = leftAct ? 12 : 11;
          if (lx >= 2 && lx <= 18 && ly >= 2 && ly <= 14) {
            if (ly <= 4) c = hdrCol;
            else if (lx === 2 || lx === 18 || ly === 14) c = winCol;
            else if (ly === 7 && lx >= 4 && lx <= 14) c = leftAct ? 12 : 10;
            else if (ly === 10 && lx >= 4 && lx <= 11) c = winCol;
          }
          if (lx >= 13 && lx <= 19 && ly >= 8 && ly <= 15) {
            c = ly === 8 ? 12 : (leftAct ? 11 : 10);
          }
        }
        grid[y * S + x] = c;
      }
    }

    // 3. Right angled monitor (x=35..61, mirrored inward perspective -> span 56px = 82.4% occ)
    for (let x = 35; x <= 61; x++) {
      const f = (61 - x) / 26;
      const yTop = Math.round(17 + f * 3);
      const yBot = Math.round(42 - f * 1.5);
      for (let y = yTop; y <= yBot; y++) {
        let c = 2;
        if (y === yTop) c = 4;
        else if (x === 61) c = 3;
        else if (x >= 38 && x <= 58 && y >= yTop + 3 && y <= yBot - 4) {
          c = y > (yTop + yBot) / 2 ? 9 : 8;
          // Green live waveform graph across right display!
          const rx = x - 38;
          const midY = (yTop + yBot) * 0.5;
          const wY = midY + Math.sin(rx * 0.52 - ph * 2) * (rightAct ? 5.2 : 3.6);
          const dist = Math.abs(y - wY);
          if (dist < 1.3) {
            c = rightAct ? 15 : 14;
          } else if (dist < 2.2) {
            c = rightAct ? 14 : 13;
          } else if (Math.abs(y - midY) < 0.7 && (rx % 3 === 0)) {
            c = 13;
          }
        }
        grid[y * S + x] = c;
      }
    }

    // Crisp subtle white power glints along bottom bezel centers
    grid[41 * S + 18] = leftAct ? 16 : 11;
    grid[41 * S + 49] = rightAct ? 16 : 14;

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
return dualmonitor_16bit;
},
function(){
const mechkeyboard_16bit = (() => {
  // メカニカルキーボード　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const K_OUT = [14, 16, 26];
  const CASE_TOP = [72, 82, 108];
  const CASE_MID = [42, 48, 66];
  const CASE_LO = [22, 26, 38];

  // Keycap palettes: 0=gray, 1=navy, 2=orange
  const KEY_SETS = [
    [[142, 156, 180], [202, 214, 232], [238, 244, 252]],
    [[34, 48, 86], [56, 76, 126], [96, 120, 178]],
    [[168, 68, 18], [236, 118, 32], [255, 184, 96]],
  ];

  function rainbow(u) {
    const h = (((u % 1) + 1) % 1) * 6;
    const i = Math.floor(h);
    const f = h - i;
    const q = 1 - f;
    let r = 0, g = 0, b = 0;
    if (i === 0) { r = 1; g = f; b = 0.1; }
    else if (i === 1) { r = q; g = 1; b = 0.1; }
    else if (i === 2) { r = 0.1; g = 1; b = f; }
    else if (i === 3) { r = 0.1; g = q; b = 1; }
    else if (i === 4) { r = f; g = 0.15; b = 1; }
    else { r = 1; g = 0.15; b = q; }
    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
  }

  // Oblique trapezoid compact mechanical keyboard (no wires, no printed letters!)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const shift = t / N;
    data.fill(0);

    // Outer trapezoidal casing y=19..49 (width tapers slightly top 50px -> bottom 56px -> 82.4% occ)
    function rowSpan(y) {
      const f = Math.max(0, Math.min(1, (y - 19) / 25));
      const lx = Math.round(10 - f * 4); // 10..6
      const rx = Math.round(57 + f * 4); // 57..61
      return [lx, rx];
    }

    // 1. Dark beveled casing deck + thick lower front wall (y=44..49)
    for (let y = 18; y <= 50; y++) {
      const [lx, rx] = rowSpan(Math.min(y, 44));
      for (let x = lx - 1; x <= rx + 1; x++) {
        let rgb;
        if (y === 18 || y === 50 || x === lx - 1 || x === rx + 1) {
          rgb = K_OUT;
        } else if (y >= 45) {
          rgb = y >= 48 ? CASE_LO : CASE_MID;
        } else if (y === 19) {
          rgb = CASE_TOP;
        } else {
          // Rainbow RGB underglow plate peeking cleanly between keycap rows & gaps!
          const u = ((x - 6) / 56) - shift;
          rgb = rainbow(u);
          // Slightly dimmer under deck bevel rim
          if (x < lx + 2 || x > rx - 2 || y === 20 || y === 44) {
            rgb = CASE_MID;
          }
        }
        const o = (y * S + x) * 4;
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }

    // 2. Sculpted 3D color-coded keycap rows (gray, navy, orange — NO letters!)
    const rows = [
      // [y0, y1, keys: [fracStart, fracEnd, theme]]
      [21, 25, [[0, 0.14, 2], [0.16, 0.27, 0], [0.29, 0.40, 0], [0.42, 0.53, 0], [0.55, 0.66, 0], [0.68, 0.79, 0], [0.81, 1.0, 1]]],
      [27, 31, [[0, 0.16, 1], [0.18, 0.29, 0], [0.31, 0.42, 0], [0.44, 0.55, 0], [0.57, 0.68, 0], [0.70, 0.81, 0], [0.83, 1.0, 2]]],
      [33, 37, [[0, 0.20, 1], [0.22, 0.33, 0], [0.35, 0.46, 0], [0.48, 0.59, 0], [0.61, 0.72, 0], [0.74, 1.0, 2]]],
      [39, 43, [[0, 0.16, 1], [0.18, 0.30, 1], [0.32, 0.70, 0], [0.72, 0.85, 1], [0.87, 1.0, 1]]],
    ];

    for (const [ky0, ky1, keys] of rows) {
      for (const [fs, fe, theme] of keys) {
        const pal = KEY_SETS[theme];
        for (let y = ky0; y <= ky1; y++) {
          const [rl, rr] = rowSpan(y);
          const span = (rr - rl) - 4;
          const kx0 = Math.round(rl + 2 + fs * span);
          const kx1 = Math.round(rl + 2 + fe * span);
          for (let x = kx0; x <= kx1; x++) {
            let rgb = pal[1];
            if (y === ky1) rgb = pal[0];        // 3D front lip of keycap
            else if (y === ky0) rgb = pal[2];   // bright top rim
            else if (x === kx0) rgb = pal[2];
            else if (x === kx1) rgb = pal[0];
            const o = (y * S + x) * 4;
            data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mechkeyboard_16bit;
},
function(){
const trackball_16bit = (() => {
  // トラックボール　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [10, 12, 20],      // 1: dark outline
    // Matte-black ergonomic body
    [22, 26, 38],      // 2: body deep shadow
    [38, 44, 62],      // 3: body mid charcoal
    [68, 78, 106],     // 4: body curved highlight
    [118, 132, 168],   // 5: body specular rim
    // Ball recessed dark socket rim
    [14, 16, 26],      // 6: socket shadow
    // Glossy crimson-red trackball sphere
    [104, 14, 24],     // 7: ball deep shadow
    [174, 24, 34],     // 8: ball dark red
    [228, 48, 56],     // 9: ball vibrant red mid
    [255, 114, 108],   // 10: ball glossy upper
    [255, 224, 218],   // 11: ball pure specular glint
    // Front small blue indicator LED
    [24, 96, 198],     // 12: LED dim blue
    [96, 204, 255],    // 13: LED bright cyan
    [232, 252, 255],   // 14: LED pure white peak
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  // Right-facing sculpted black trackball with large rotating glossy red sphere (no desk!)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const ledPulse = Math.max(0, Math.sin(ph - 0.8));
    grid.fill(0);

    // 1. Sleek curved black base silhouette (x=8..60 -> 53px = 77.9% occ, y=24..53)
    for (let y = 24; y <= 53; y++) {
      for (let x = 8; x <= 60; x++) {
        // Right-facing ergonomic mouse curve
        const nx = (x - 34) / 26;
        const ny = (y - 40) / 14;
        const arch = ny + (nx > 0 ? nx * nx * 0.28 : nx * nx * 0.14);
        const flatBot = y <= 51 - Math.max(0, Math.abs(x - 34) - 20) * 0.5;
        if (!flatBot) continue;
        // Trim smooth upper back slope right->left
        const topCurve = 25 + Math.pow((x - 29) / 28, 2) * 14 + (x > 40 ? (x - 40) * 0.35 : 0);
        if (y < topCurve) continue;
        if (Math.hypot(nx, arch) > 1.04 && y > 35) continue;

        let c = 3;
        if (y >= 48) c = 2;
        else if (y < topCurve + 2.5) c = x < 42 ? 5 : 4;
        else if (y < topCurve + 5.5) c = 4;
        else if (x > 52) c = 2;
        // Subtle front split button seam curving toward nose
        if (x >= 44 && x <= 56 && Math.abs(y - (40 + (x - 44) * 0.32)) < 0.7) c = 6;
        grid[y * S + x] = c;
      }
    }

    // 2. Dark socket bezel cradling the big red trackball
    const bx = 28, by = 29, br = 12.2;
    for (let dy = -14; dy <= 14; dy++) {
      for (let dx = -14; dx <= 14; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= br + 1.6 && d >= br - 0.5) {
          grid[(by + dy) * S + (bx + dx)] = 6;
        }
      }
    }

    // 3. Large glossy red sphere with rotating micro-glint streaks so rotation reads super smoothly!
    const spin = ph;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > br) continue;
        const px = bx + dx, py = by + dy;
        const nx = dx / br, ny = dy / br;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));

        // 3D sphere shading from upper-left light
        const lit = -(nx * 0.55 + ny * 0.65) + nz * 0.45;
        let c = 9;
        if (lit < 0.15) c = 7;
        else if (lit < 0.45) c = 8;
        else if (lit > 0.85) c = 10;

        // Rotating subtle dark-red meridian/glint sparkle spots on sphere surface
        const ang = Math.atan2(nx, nz) + spin;
        const lat = Math.asin(Math.max(-1, Math.min(1, ny)));
        const band = Math.sin(ang * 2) * Math.cos(lat * 2.2);
        if (band > 0.72 && c >= 8 && c <= 9) c = 10;
        else if (band < -0.78 && c >= 8) c = 7;

        // Crisp fixed curved reflection highlight on top-left
        if (Math.hypot(nx + 0.36, ny + 0.38) < 0.23) c = 11;
        else if (Math.hypot(nx + 0.22, ny + 0.52) < 0.16) c = 10;

        grid[py * S + px] = c;
      }
    }

    // 4. Small blue front indicator LED blinking brightly near front-right nose
    const lx = 50, ly = 44;
    grid[ly * S + lx] = ledPulse > 0.55 ? 14 : (ledPulse > 0.15 ? 13 : 12);
    grid[ly * S + (lx + 1)] = ledPulse > 0.35 ? 13 : 12;
    if (ledPulse > 0.65) {
      grid[(ly - 1) * S + lx] = 13;
      grid[(ly + 1) * S + lx] = 12;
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
return trackball_16bit;
},
function(){
const macropad_16bit = (() => {
  // ショートカットパッド　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [12, 14, 24],      // 1: dark outline
    // Slanted black tabletop console body
    [22, 26, 40],      // 2: body deep side wall
    [36, 44, 66],      // 3: body mid charcoal
    [66, 78, 108],     // 4: body upper bevel edge
    [110, 126, 162],   // 5: body specular corner
    [12, 16, 28],      // 6: key socket well
    // Blue key (7..10)
    [18, 52, 128],     // 7: lip
    [38, 124, 232],    // 8: mid
    [106, 198, 255],   // 9: bright
    [226, 248, 255],   // 10: lit flash
    // Green key (11..14)
    [14, 82, 44],      // 11: lip
    [36, 184, 92],     // 12: mid
    [114, 244, 152],   // 13: bright
    [226, 255, 232],   // 14: lit flash
    // Orange key (15..18)
    [142, 56, 14],     // 15: lip
    [238, 126, 28],    // 16: mid
    [255, 192, 92],    // 17: bright
    [255, 246, 212],   // 18: lit flash
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  // Slanted black control pad with 3 rows x 5 cols glowing square keys (NO text, NO wires!)
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Subtle slanted perspective trapezoid deck (y=17..45, front wall y=45..52 -> x=7..60 = 54px = 79.4% occ)
    function span(y) {
      const f = Math.max(0, Math.min(1, (y - 17) / 28));
      return [Math.round(12 - f * 5), Math.round(55 + f * 5)];
    }

    // 1. Thick lower wall & slanted deck body
    for (let y = 17; y <= 51; y++) {
      const [lx, rx] = span(Math.min(y, 45));
      for (let x = lx; x <= rx; x++) {
        let c = 3;
        if (y >= 46) c = y >= 49 ? 2 : 3;
        else if (y === 17 || y === 18) c = x < 34 ? 5 : 4;
        else if (x <= lx + 1) c = 4;
        else if (x >= rx - 1) c = 2;
        else if (y === 45) c = 4;
        grid[y * S + x] = c;
      }
    }

    // 2. 3 rows x 5 cols backlit square keys with sequential pressing & color cycling!
    const activeIdx = Math.floor((t / N) * 15) % 15;
    const waveShift = Math.floor((t / N) * 3);
    const bases = [7, 11, 15]; // blue, green, orange

    for (let r = 0; r < 3; r++) {
      const ky0 = 21 + r * 8;
      const ky1 = ky0 + 5;
      const [rl0, rr0] = span(ky0);
      const [rl1, rr1] = span(ky1);

      for (let col = 0; col < 5; col++) {
        const idx = r * 5 + col;
        const pressed = idx === activeIdx;
        const theme = (r + col + waveShift) % 3;
        const base = bases[theme];
        const sink = pressed ? 1 : 0;

        for (let y = ky0; y <= ky1; y++) {
          const f = (y - ky0) / 5;
          const rl = Math.round(rl0 + (rl1 - rl0) * f) + 3;
          const rr = Math.round(rr0 + (rr1 - rr0) * f) - 3;
          const w = (rr - rl + 1) / 5;
          const kx0 = Math.round(rl + col * w) + 1;
          const kx1 = Math.round(rl + (col + 1) * w) - 1;

          for (let x = kx0; x <= kx1; x++) {
            // Socket behind top rim when pressed
            if (y === ky0 && pressed) {
              grid[y * S + x] = 6;
              continue;
            }
            const sy = y - sink;
            let c;
            if (pressed) {
              c = y === ky1 ? base + 1 : base + 3; // flashes super bright!
            } else {
              if (sy === ky1) c = base;
              else if (sy === ky0) c = base + 2;
              else c = base + 1;
            }
            grid[y * S + x] = c;
          }
        }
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
return macropad_16bit;
}
]);
