window.pixelBatch("2361-16bit",[
function(){
const themetoggle_16bit = (() => {
  // 明暗テーマ切替　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const K_OUT = [18, 22, 42];
  const DAY_BG = [96, 194, 250];
  const DAY_TOP = [148, 224, 255];
  const DAY_SHAD = [48, 134, 214];
  const NIGHT_BG = [24, 34, 72];
  const NIGHT_TOP = [44, 58, 108];
  const NIGHT_SHAD = [12, 18, 42];
  const GOLD = [255, 218, 68];
  const GOLD_DK = [214, 138, 18];
  const GOLD_HI = [255, 252, 200];
  const WHITE = [252, 254, 255];
  const KNOB_MID = [226, 236, 248];
  const KNOB_SHAD = [148, 166, 198];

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

  function ease(u) {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Slide smoothly: 0=day (knob left) -> 1=night (knob right) -> 0=day
    // Frame 0 sits cleanly near day side showing crisp bright sky-blue + golden sun!
    const u = t / N;
    let mode;
    if (u < 0.14) mode = 0;
    else if (u < 0.44) mode = ease((u - 0.14) / 0.30);
    else if (u < 0.64) mode = 1;
    else if (u < 0.94) mode = 1 - ease((u - 0.64) / 0.30);
    else mode = 0;

    data.fill(0);

    // Wide rounded pill track: x=7..60 (54px -> 79.4% occ), y=19..48 (30px tall)
    const x0 = 7, y0 = 19, x1 = 60, y1 = 48, rad = 14.5;
    const knobX = 22 + mode * 23; // 22..45
    const knobY = 33.5;
    const knobR = 11.2;

    const bgBase = mix(DAY_BG, NIGHT_BG, mode);
    const bgTop = mix(DAY_TOP, NIGHT_TOP, mode);
    const bgShad = mix(DAY_SHAD, NIGHT_SHAD, mode);

    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        if (!inCapsule(x, y, x0 - 1, y0 - 1, x1 + 1, y1 + 1, rad + 1)) continue;
        let rgb;
        if (!inCapsule(x, y, x0, y0, x1, y1, rad)) {
          rgb = K_OUT;
        } else {
          // Track inner shading (top inner shadow, lower glossy lip)
          const inner = inCapsule(x, y, x0 + 2, y0 + 2, x1 - 2, y1 - 2, rad - 2);
          if (!inner) {
            rgb = y < 34 ? bgShad : bgTop;
          } else {
            rgb = y <= 26 ? bgShad : (y >= 44 ? bgTop : bgBase);
            // Soft day cloud puff peeking right side when mode < 0.55
            if (mode < 0.55) {
              const cx1 = 43, cy1 = 38;
              const cx2 = 49, cy2 = 36;
              const cx3 = 52, cy3 = 40;
              if (Math.hypot(x - cx1, y - cy1) < 4.5 ||
                  Math.hypot(x - cx2, y - cy2) < 5.2 ||
                  Math.hypot(x - cx3, y - cy3) < 4.0) {
                rgb = mix(rgb, WHITE, Math.min(1, (0.55 - mode) * 2.4));
              }
            }
            // Night twinkling tiny stars peeking left side when mode > 0.45
            if (mode > 0.45) {
              const st = Math.min(1, (mode - 0.45) * 2.4);
              const stars = [
                [17, 27], [24, 39], [28, 28], [15, 36]
              ];
              for (const [sx, sy] of stars) {
                if (x === sx && y === sy) rgb = mix(rgb, GOLD_HI, st);
              }
            }
          }

          // Knob drop shadow inside track
          const sd = Math.hypot(x - (knobX + 1), y - (knobY + 2));
          if (sd <= knobR + 0.5 && Math.hypot(x - knobX, y - knobY) > knobR) {
            rgb = mix(rgb, [10, 14, 32], 0.48);
          }

          // Plump white glossy knob with golden sun / crescent moon emblem!
          const kd = Math.hypot(x - knobX, y - knobY);
          if (kd <= knobR + 1.0) {
            if (kd > knobR - 0.1) {
              rgb = K_OUT;
            } else {
              // 3D sphere shading
              const nx = (x - knobX) / knobR;
              const ny = (y - knobY) / knobR;
              if (ny > 0.55 || nx > 0.62) rgb = KNOB_SHAD;
              else if (nx < -0.2 && ny < -0.2) rgb = WHITE;
              else rgb = KNOB_MID;
              if (Math.hypot(x - (knobX - 4), y - (knobY - 4)) < 2.5) rgb = WHITE;

              // Emblem inside knob: sun (left/day) <-> crescent moon (right/night)
              const ex = x - knobX;
              const ey = y - knobY;
              if (mode < 0.5) {
                const sdSun = Math.hypot(ex, ey);
                if (sdSun <= 4.3) {
                  rgb = sdSun <= 2.2 ? GOLD_HI : (ey > 1.5 ? GOLD_DK : GOLD);
                } else if (sdSun <= 7.2 && sdSun >= 5.5) {
                  const ang = Math.atan2(ey, ex);
                  const ray = Math.abs(Math.sin(ang * 4));
                  if (ray < 0.28) rgb = GOLD;
                }
              } else {
                // Golden crescent moon inside knob on night side!
                const dOuter = Math.hypot(ex + 0.4, ey);
                const dCut = Math.hypot(ex - 2.6, ey + 1.3);
                if (dOuter <= 5.4 && dCut >= 4.0) {
                  rgb = (ey > 1.8 || ex > 1.2) ? GOLD_DK : (ex < -2.2 ? GOLD_HI : GOLD);
                }
              }
            }
          }
        }
        const o = (y * S + x) * 4;
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return themetoggle_16bit;
},
function(){
const toastnotice_16bit = (() => {
  // トースト通知　12fps・48コマ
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
    // Deep navy toast card
    [18, 26, 52],      // 2: bottom 3D lip
    [32, 44, 82],      // 3: mid navy body
    [58, 76, 128],     // 4: top bevel highlight
    [104, 128, 184],   // 5: top specular edge
    // Left green accent strip
    [22, 134, 72],     // 6: accent lower
    [62, 214, 118],    // 7: accent bright
    // Green check circle
    [16, 86, 46],      // 8: circle shadow
    [32, 174, 84],     // 9: circle mid
    [98, 238, 138],    // 10: circle bright rim
    [214, 255, 224],   // 11: circle flash glow
    // White checkmark & text placeholder bars
    [164, 184, 214],   // 12: bar lower bevel
    [228, 238, 252],   // 13: bar mid
    [255, 255, 255],   // 14: pure white
  ];

  const grid = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function easeOutBack(u) {
    const c1 = 1.7;
    const c3 = c1 + 1;
    const x = Math.max(0, Math.min(1, u));
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }

  function ease(u) {
    const x = Math.max(0, Math.min(1, u));
    return x * x * (3 - 2 * x);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Shift so frame=0 shows the toast risen proudly with the green check gleaming!
    const u = ((t / N) + 0.42) % 1;
    grid.fill(0);

    let rise = 1;
    let flash = 0;
    if (u < 0.24) {
      rise = easeOutBack(u / 0.24);
    } else if (u < 0.62) {
      rise = 1;
      if (u >= 0.28 && u <= 0.56) {
        flash = Math.sin(((u - 0.28) / 0.28) * Math.PI);
      }
    } else if (u < 0.86) {
      rise = 1 - ease((u - 0.62) / 0.24);
    } else {
      rise = 0;
    }

    // Card shifts upward smoothly by 12px (y0 ranges 18..30, y1 ranges 45..57)
    const offsetY = Math.round((1 - rise) * 11);
    const x0 = 7, x1 = 60; // 54px wide -> 79.4% occ
    const y0 = Math.max(6, 19 + offsetY);
    const y1 = Math.min(S - 4, 45 + offsetY);
    const rad = 6;

    // 1. Dark-navy rounded card body
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0, x1, y1, rad)) continue;
        const inner = inRoundRect(x, y, x0 + 1, y0 + 1, x1 - 1, y1 - 1, rad - 1);
        if (!inner) {
          grid[y * S + x] = 1;
          continue;
        }
        let c = 3;
        if (y === y0 + 1) c = 4;
        else if (y === y0 + 2 && x >= x0 + 6 && x <= x1 - 8) c = 5;
        else if (y >= y1 - 3) c = 2;
        else if (y === y1 - 4 && x >= x0 + 5 && x <= x1 - 5) c = 4;
        else if (x === x0 + 1) c = 4;
        else if (x === x1 - 1) c = 2;
        // Left emerald accent edge bar inside card
        if (x >= x0 + 1 && x <= x0 + 3 && y >= y0 + 5 && y <= y1 - 6) {
          c = y < (y0 + y1) / 2 ? 7 : 6;
        }
        grid[y * S + x] = c;
      }
    }

    // 2. Green circular check badge on left (extra spacing from left accent strip)
    const cx = 22;
    const cy = Math.round((y0 + y1) / 2) - 1;
    const cr = 7.4;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > cr + 1.1) continue;
        let c;
        if (d > cr) c = 1;
        else if (flash > 0.55 && d <= cr - 1.5) c = 11;
        else if (d > cr - 1.4) c = (dx < 0 && dy < 0) ? (flash > 0.3 ? 11 : 10) : 8;
        else if (dx < 0 && dy < 0) c = flash > 0.25 ? 11 : 10;
        else if (dx > 2 || dy > 2) c = 8;
        else c = 9;
        grid[(cy + dy) * S + (cx + dx)] = c;
      }
    }
    // Thick white checkmark inside green circle
    const checkPts = [
      [-4, 0], [-3, 1], [-2, 2], [-1, 3],
      [0, 2], [1, 1], [2, 0], [3, -1], [4, -2],
    ];
    for (const [px, py] of checkPts) {
      grid[(cy + py) * S + (cx + px)] = 14;
      grid[(cy + py + 1) * S + (cx + px)] = 14;
      grid[(cy + py - 1) * S + (cx + px)] = flash > 0.3 ? 14 : 13;
    }

    // 3. Two short white horizontal bars on right (no text!)
    const bar1Y = cy - 4;
    for (let y = bar1Y; y <= bar1Y + 3; y++) {
      for (let x = 35; x <= 54; x++) {
        if (!inRoundRect(x, y, 35, bar1Y, 54, bar1Y + 3, 1)) continue;
        grid[y * S + x] = y === bar1Y + 3 ? 12 : (y === bar1Y ? 14 : 13);
      }
    }
    const bar2Y = cy + 2;
    for (let y = bar2Y; y <= bar2Y + 3; y++) {
      for (let x = 35; x <= 47; x++) {
        if (!inRoundRect(x, y, 35, bar2Y, 47, bar2Y + 3, 1)) continue;
        grid[y * S + x] = y === bar2Y + 3 ? 12 : (y === bar2Y ? 13 : 12);
      }
    }

    // Small crisp sparkle star peeking above check circle during flash
    if (flash > 0.35 && y0 >= 8) {
      const sx = cx + 6, sy = y0 - 2;
      grid[sy * S + sx] = 14;
      grid[sy * S + sx - 1] = 11; grid[sy * S + sx + 1] = 11;
      grid[(sy - 1) * S + sx] = 11; grid[(sy + 1) * S + sx] = 11;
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
return toastnotice_16bit;
},
function(){
const spinnerdots_16bit = (() => {
  // ドット読み込み　12fps・36コマ
  const S = 68;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [16, 26, 54],      // 1: dark outline
    // Plump blue orbs
    [18, 56, 138],     // 2: deep blue shadow
    [32, 114, 224],    // 3: mid blue
    [76, 174, 252],    // 4: bright sky blue
    [156, 226, 255],   // 5: bright aqua peak tint
    [255, 255, 255],   // 6: pure white specular glint
    // Subtle ground shadow ellipse colors
    [142, 162, 198],   // 7: soft shadow rim
    [104, 126, 166],   // 8: soft shadow core
  ];

  const grid = new Uint8Array(S * S);

  // NO outer box, NO text! Just 3 crisp glossy blue spheres bouncing in wave!
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const xs = [15, 34, 53]; // spans x=7..61 (55px = 80.9% occ)
    const baseY = 42;
    const rad = 7.4;

    for (let i = 0; i < 3; i++) {
      // Sequential smooth hop wave: left -> center -> right
      let ph = (t / N) - i * 0.20;
      ph = ((ph % 1) + 1) % 1;
      let jump = 0;
      let squash = 0;
      if (ph < 0.46) {
        const s = ph / 0.46;
        jump = Math.sin(s * Math.PI);
      } else if (ph < 0.56) {
        squash = Math.sin(((ph - 0.46) / 0.10) * Math.PI) * 0.14;
      }

      const cx = xs[i];
      const cy = baseY - jump * 17;
      const rx = rad * (1 + squash);
      const ry = rad * (1 - squash);

      // Ground contact shadow shrinking smoothly as orb rises
      const shW = rx * (0.95 - jump * 0.35);
      const shH = 2.4 * (1 - jump * 0.3);
      for (let sy = Math.floor(baseY + 8 - shH); sy <= Math.ceil(baseY + 8 + shH); sy++) {
        for (let sx = Math.floor(cx - shW); sx <= Math.ceil(cx + shW); sx++) {
          const nd = Math.hypot((sx - cx) / shW, (sy - (baseY + 8.5)) / shH);
          if (nd <= 1.0 && sx >= 2 && sx < S - 2 && sy >= 2 && sy < S - 2) {
            grid[sy * S + sx] = nd < 0.6 ? 8 : 7;
          }
        }
      }

      // Glossy 3D orb + bright aqua shift at apex
      const bright = jump > 0.4;
      const peak = jump > 0.78;
      for (let dy = -Math.ceil(ry + 2); dy <= Math.ceil(ry + 2); dy++) {
        for (let dx = -Math.ceil(rx + 2); dx <= Math.ceil(rx + 2); dx++) {
          const nx = dx / rx;
          const ny = dy / ry;
          const d = Math.hypot(nx, ny);
          const ox = Math.round(cx + dx);
          const oy = Math.round(cy + dy);
          if (ox < 2 || ox >= S - 2 || oy < 2 || oy >= S - 2) continue;

          if (d <= 1.0 + 1.15 / rx) {
            if (d > 1.0) {
              grid[oy * S + ox] = 1;
            } else {
              let c = bright ? 4 : 3;
              if (peak && d < 0.78) c = 5;
              if (d > 0.76 && (nx > 0.35 || ny > 0.35)) c = bright ? 3 : 2;
              else if (ny > 0.58) c = bright ? 3 : 2;
              else if (nx < -0.15 && ny < -0.15) c = peak ? 6 : 5;
              // Crisp white specular glint dot
              if (Math.hypot(nx + 0.36, ny + 0.38) < 0.24) c = 6;
              grid[oy * S + ox] = c;
            }
          }
        }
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
return spinnerdots_16bit;
},
function(){
const spinnerorbit_16bit = (() => {
  // 軌道スピナー　12fps・48コマ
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
    // Outer deep navy ring
    [22, 34, 68],      // 2: navy shadow
    [40, 62, 114],     // 3: navy mid
    [82, 112, 174],    // 4: navy top bevel
    // Inner bright cyan ring
    [18, 86, 148],     // 5: cyan deep edge
    [42, 158, 224],    // 6: cyan mid
    [128, 218, 255],   // 7: cyan bright trail/rim
    // Orbiting white luminous orbs
    [194, 240, 255],   // 8: glow halo
    [255, 255, 255],   // 9: pure white core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function angDiff(a, b) {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    grid.fill(0);

    const cx = 33.5, cy = 33.5;
    const rOut = 23.5; // outer diameter ~51px + outline ~54px -> 79.4% occ
    const rIn = 14.0;
    const aOut = -Math.PI * 0.35 + ph;       // clockwise
    const aIn = Math.PI * 0.75 - ph;         // counter-clockwise

    // 1. Two crisp concentric orbital rings
    for (let y = 5; y <= 62; y++) {
      for (let x = 5; x <= 62; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);

        // Outer deep navy ring
        if (Math.abs(d - rOut) <= 1.9) {
          let c = 3;
          if (dy > 6 && d > rOut) c = 2;
          else if (dy < -6 && d < rOut) c = 4;
          // Bright comet trail behind clockwise outer orb
          const trail = angDiff(aOut, a);
          if (trail >= 0 && trail < 1.15) {
            c = trail < 0.32 ? 8 : (trail < 0.72 ? 7 : 6);
          }
          grid[y * S + x] = c;
        }

        // Inner bright cyan ring
        if (Math.abs(d - rIn) <= 1.7) {
          let c = 6;
          if (dy > 4 && d > rIn) c = 5;
          else if (dy < -4) c = 7;
          // Bright comet trail behind counter-clockwise inner orb
          const trail = angDiff(a, aIn);
          if (trail >= 0 && trail < 1.25) {
            c = trail < 0.35 ? 8 : (trail < 0.8 ? 7 : 6);
          }
          grid[y * S + x] = c;
        }
      }
    }

    // Small crisp center anchor jewel dot
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.6) {
          grid[(34 + dy) * S + (34 + dx)] = d <= 1.1 ? 7 : (dx < 0 && dy < 0 ? 6 : 3);
        }
      }
    }

    // 2. Two white glowing spheres riding opposite orbits
    const orbs = [
      { x: cx + Math.cos(aOut) * rOut, y: cy + Math.sin(aOut) * rOut, r: 4.5 },
      { x: cx + Math.cos(aIn) * rIn, y: cy + Math.sin(aIn) * rIn, r: 4.0 },
    ];
    for (const ob of orbs) {
      const ix = Math.round(ob.x), iy = Math.round(ob.y);
      const rr = Math.ceil(ob.r + 1);
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > ob.r + 1.0) continue;
          const px = ix + dx, py = iy + dy;
          if (px < 2 || px >= S - 2 || py < 2 || py >= S - 2) continue;
          if (d > ob.r) grid[py * S + px] = 1;
          else if (d <= ob.r - 1.3) grid[py * S + px] = 9;
          else grid[py * S + px] = 8;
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
return spinnerorbit_16bit;
},
function(){
const spinnerbars_16bit = (() => {
  // バー読み込み　12fps・36コマ
  const S = 68;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [14, 24, 52],      // 1: dark outline
    // Aqua rounded vertical bars (NO outer frame!)
    [18, 72, 134],     // 2: bar deep shadow lip
    [32, 138, 214],    // 3: bar mid ocean cyan
    [76, 198, 248],    // 4: bar bright aqua
    [172, 238, 255],   // 5: bar high gleam
    [255, 255, 255],   // 6: pure white peak flash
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

    // 5 rounded vertical bars evenly spaced x=8..59 (52px wide + outline 54px = 79.4% occ)
    const barXs = [8, 19, 30, 41, 52];
    const barW = 8;

    for (let i = 0; i < 5; i++) {
      // Smooth traveling wave left -> right
      let ph = (t / N) - i * 0.14;
      ph = ((ph % 1) + 1) % 1;
      const wave = Math.pow(0.5 + 0.5 * Math.cos(ph * Math.PI * 2), 1.7);
      const hh = Math.round(9 + wave * 16.5); // total height 19..52px
      const x0 = barXs[i];
      const x1 = x0 + barW - 1;
      const y0 = 34 - hh;
      const y1 = 33 + hh;
      const r = 3.2;

      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (!inRoundRect(x, y, x0, y0, x1, y1, r)) continue;
          let c = wave > 0.55 ? 4 : 3;
          if (wave > 0.80) c = 5;
          if (x === x1 || y >= y1 - 2) c = wave > 0.6 ? 3 : 2;
          else if (x === x0 || x === x0 + 1) c = wave > 0.6 ? 6 : 5;
          else if (y <= y0 + 2) c = wave > 0.5 ? 6 : 5;
          grid[y * S + x] = c;
        }
      }
      // Crisp bright specular strip near top-left of tallest bar
      if (wave > 0.68) {
        grid[(y0 + 3) * S + (x0 + 2)] = 6;
        grid[(y0 + 4) * S + (x0 + 2)] = 6;
        grid[(y0 + 5) * S + (x0 + 2)] = 6;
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
return spinnerbars_16bit;
},
function(){
const spinnerpulse_16bit = (() => {
  // パルス待機　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const K_OUT = [14, 24, 52];
  const CORE_LO = [18, 56, 138];
  const CORE_MID = [36, 126, 232];
  const CORE_HI = [122, 206, 255];
  const WHITE = [255, 255, 255];

  const RING_BRIGHT = [56, 184, 248];
  const RING_MID = [96, 198, 244];
  const RING_FADE = [176, 212, 238];
  const RING_RIM_STRONG = [24, 72, 148];
  const RING_RIM_SOFT = [108, 152, 206];

  function mix(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t),
    ];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const cx = 33.5, cy = 33.5;
    data.fill(0);

    // Two continuous expanding translucent-look aqua rings (strictly opaque alpha=255!)
    const rings = [
      (t / N + 0.16) % 1,
      (t / N + 0.66) % 1,
    ];

    for (let y = 4; y <= 63; y++) {
      for (let x = 4; x <= 63; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        let rgb = null;

        // Draw outer rings first (larger/fader behind)
        for (const p of rings) {
          const r = 10.5 + p * 17.5; // expands 10.5 -> 28.0 (diameter ~56px -> 82% occ)
          const halfT = 2.6 - p * 1.1; // thins smoothly from 2.6 -> 1.5
          if (Math.abs(d - r) <= halfT + 0.9) {
            const fillCol = mix(RING_BRIGHT, RING_FADE, p * 0.85);
            const rimCol = mix(RING_RIM_STRONG, RING_RIM_SOFT, p * 0.78);
            const isRim = Math.abs(d - r) > halfT;
            const c = isRim ? rimCol : (d < r - 0.3 && p < 0.4 ? mix(fillCol, WHITE, 0.4) : mix(fillCol, RING_MID, p * 0.5));
            if (rgb === null) rgb = c;
            else rgb = mix(rgb, c, 0.65);
          }
        }

        // Solid plump blue core pulsing gently in sync
        const pulse = 0.5 + 0.5 * Math.cos((t / N) * Math.PI * 4);
        const coreR = 9.2 + pulse * 1.4;
        if (d <= coreR + 1.1) {
          if (d > coreR) {
            rgb = K_OUT;
          } else {
            const nx = dx / coreR, ny = dy / coreR;
            if (d > coreR - 1.6 && (nx > 0.35 || ny > 0.35)) rgb = CORE_LO;
            else if (ny > 0.52) rgb = CORE_LO;
            else if (nx < -0.18 && ny < -0.18) rgb = CORE_HI;
            else rgb = CORE_MID;
            if (Math.hypot(nx + 0.35, ny + 0.35) < 0.25) rgb = WHITE;
          }
        }

        if (rgb !== null) {
          const o = (y * S + x) * 4;
          data[o] = rgb[0];
          data[o + 1] = rgb[1];
          data[o + 2] = rgb[2];
          data[o + 3] = 255;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spinnerpulse_16bit;
},
function(){
const skeletonui_16bit = (() => {
  // 骨格プレビュー　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const K_OUT = [46, 58, 86];
  const CARD_LO = [184, 198, 220];
  const CARD_MID = [232, 238, 248];
  const CARD_HI = [248, 251, 255];

  const SK_OUT = [82, 98, 128];
  const SK_LO = [152, 166, 190];
  const SK_MID = [186, 198, 218];
  const SK_HI = [212, 222, 238];

  const SHIM_A = [236, 244, 255];
  const SHIM_B = [255, 255, 255];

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

  // Strictly NO text, NO image icons: just 1 rounded square + 2 horizontal bars + diagonal white sheen!
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Diagonal shimmer sweeping from bottom-left -> top-right continuously
    const diagPos = 4 + ((t / N) + 0.35) % 1 * 116; // spans x + (S-y)
    data.fill(0);

    const cx0 = 7, cy0 = 18, cx1 = 60, cy1 = 49; // 54x32 -> 79.4% occ

    for (let y = cy0; y <= cy1; y++) {
      for (let x = cx0; x <= cx1; x++) {
        if (!inRoundRect(x, y, cx0, cy0, cx1, cy1, 6)) continue;
        const inner = inRoundRect(x, y, cx0 + 1, cy0 + 1, cx1 - 1, cy1 - 1, 5);
        let rgb;
        if (!inner) {
          rgb = K_OUT;
        } else {
          // Subtle pale slate placeholder card
          rgb = CARD_MID;
          if (y === cy0 + 1) rgb = CARD_HI;
          else if (y >= cy1 - 2) rgb = CARD_LO;

          // Left pale-gray rounded square (x=12..29, y=24..41)
          const sq = inRoundRect(x, y, 12, 24, 29, 41, 3.5);
          const sqIn = inRoundRect(x, y, 13, 25, 28, 40, 2.5);

          // Top right horizontal bar (x=33..55, y=25..31)
          const b1 = inRoundRect(x, y, 33, 25, 55, 31, 2.5);
          const b1In = inRoundRect(x, y, 34, 26, 54, 30, 1.5);

          // Bottom right shorter horizontal bar (x=33..48, y=34..40)
          const b2 = inRoundRect(x, y, 33, 34, 48, 40, 2.5);
          const b2In = inRoundRect(x, y, 34, 35, 47, 39, 1.5);

          let onShape = false;
          if (sq) {
            onShape = true;
            if (!sqIn) rgb = SK_OUT;
            else if (y >= 39 || x === 28) rgb = SK_LO;
            else if (y <= 26 || x === 13) rgb = SK_HI;
            else rgb = SK_MID;
          } else if (b1) {
            onShape = true;
            if (!b1In) rgb = SK_OUT;
            else if (y === 30) rgb = SK_LO;
            else if (y === 26) rgb = SK_HI;
            else rgb = SK_MID;
          } else if (b2) {
            onShape = true;
            if (!b2In) rgb = SK_OUT;
            else if (y === 39) rgb = SK_LO;
            else if (y === 35) rgb = SK_HI;
            else rgb = SK_MID;
          }

          // Diagonal white light band gliding bottom-left -> top-right!
          // Bottom-left has small x + (S - y); top-right has large x + (S - y)
          const d = Math.abs((x + (S - y) * 0.72) - diagPos);
          if (d < 4.5) {
            rgb = SHIM_B;
          } else if (d < 9.5) {
            rgb = mix(rgb, onShape ? SHIM_B : SHIM_A, (9.5 - d) / 5.0 * 0.78);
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
return skeletonui_16bit;
},
function(){
const commandpalette_16bit = (() => {
  // コマンド検索窓　12fps・48コマ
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
    // Deep navy command palette casing
    [18, 26, 52],      // 2: bottom 3D lip
    [32, 44, 82],      // 3: mid navy
    [58, 76, 128],     // 4: top bevel
    [104, 130, 188],   // 5: corner glint
    // Inner dark search header well
    [12, 18, 36],      // 6: recessed dark
    [22, 32, 62],      // 7: header fill
    // Cyan magnifying glass
    [24, 96, 178],     // 8: lens rim shadow
    [68, 186, 250],    // 9: lens bright aqua
    [188, 240, 255],   // 10: lens specular sheen
    [255, 255, 255],   // 11: pure white flash
    // Unselected menu bars & active highlighted blue row
    [82, 102, 146],    // 12: bar dim bevel
    [156, 176, 214],   // 13: bar normal silver-blue
    [28, 78, 168],     // 14: active row dark band
    [44, 128, 232],    // 15: active row blue bar
    [118, 206, 255],   // 16: active row bright cyan edge
  ];

  const grid = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Phase timeline (48f):
    // 0..9: glass flashes + row 0 highlighted (great frame=0!)
    // 10..21: row 1 highlighted
    // 22..33: row 2 highlighted
    // 34..47: neutral rest before looping
    let glassFlash = false;
    let activeRow = -1;
    if (t < 10) { glassFlash = t < 7; activeRow = 0; }
    else if (t < 22) activeRow = 1;
    else if (t < 34) activeRow = 2;

    // 1. Dark navy command panel (x=8..59, y=9..58 -> 52x50px = 76.5% occ)
    const bx0 = 8, by0 = 9, bx1 = 59, by1 = 58, brad = 6;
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

    // 2. Top search input recess (x=12..55, y=14..26)
    for (let y = 14; y <= 26; y++) {
      for (let x = 12; x <= 55; x++) {
        if (!inRoundRect(x, y, 12, 14, 55, 26, 3)) continue;
        grid[y * S + x] = (y <= 15 || x === 12) ? 6 : 7;
      }
    }
    // Crisp dark separator line below search bar
    for (let x = 10; x <= 57; x++) grid[28 * S + x] = 1;
    for (let x = 12; x <= 55; x++) grid[29 * S + x] = 4;

    // Magnifying glass icon inside top search box (left side cx=20, cy=20)
    const lx = 19.5, ly = 19.5;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.3 && d >= 2.2) {
          grid[(20 + dy) * S + (20 + dx)] = glassFlash ? 11 : (dx < 0 && dy < 0 ? 10 : (dx > 1.5 ? 8 : 9));
        } else if (d < 2.2) {
          grid[(20 + dy) * S + (20 + dx)] = glassFlash ? 10 : 7;
        }
      }
    }
    // Specular glint on lens + handle diagonal bottom-right
    grid[18 * S + 18] = 11;
    for (let k = 0; k < 4; k++) {
      const hx = 23 + k, hy = 23 + k;
      if (hy <= 26) {
        grid[hy * S + hx] = glassFlash ? 10 : 9;
        grid[hy * S + hx - 1] = 8;
      }
    }
    // Subtle blank cursor/search bar hint beside magnifying glass (no text)
    for (let y = 19; y <= 21; y++) {
      for (let x = 30; x <= 48; x++) {
        grid[y * S + x] = y === 19 ? 13 : 12;
      }
    }

    // 3. Three stacked short horizontal command bars (y=33, 41, 49)
    const rowYs = [33, 41, 49];
    const rowLens = [34, 28, 22];
    for (let r = 0; r < 3; r++) {
      const ry0 = rowYs[r];
      const ry1 = ry0 + 4;
      const isAct = r === activeRow;
      if (isAct) {
        // Subtle blue highlight selection pill behind active bar
        for (let y = ry0 - 1; y <= ry1 + 1; y++) {
          for (let x = 13; x <= 54; x++) {
            if (inRoundRect(x, y, 13, ry0 - 1, 54, ry1 + 1, 2)) {
              grid[y * S + x] = y === ry0 - 1 ? 15 : 14;
            }
          }
        }
      }
      const bxEnd = 17 + rowLens[r];
      for (let y = ry0 + 1; y <= ry1 - 1; y++) {
        for (let x = 17; x <= bxEnd; x++) {
          if (!inRoundRect(x, y, 17, ry0 + 1, bxEnd, ry1 - 1, 1)) continue;
          if (isAct) {
            grid[y * S + x] = y === ry0 + 1 ? 11 : (y === ry0 + 2 ? 16 : 15);
          } else {
            grid[y * S + x] = y === ry0 + 1 ? 13 : 12;
          }
        }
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
return commandpalette_16bit;
},
function(){
const breadcrumb_16bit = (() => {
  // パンくず階層　12fps・48コマ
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
    // Blue rounded breadcrumb boxes
    [18, 52, 128],     // 2: box deep lip
    [32, 108, 214],    // 3: box mid blue
    [76, 170, 250],    // 4: box bright blue
    [164, 228, 255],   // 5: box active glow rim
    [255, 255, 255],   // 6: pure white flash
    // Right-pointing angle bracket separators `>`
    [42, 62, 104],     // 7: chevron shadow
    [118, 152, 206],   // 8: chevron mid slate-blue
    [206, 232, 255],   // 9: chevron lit highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundRect(x, y, x0, y0, x1, y1, r) {
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : (y > y1 - r ? (y - (y1 - r)) : 0);
    return dx * dx + dy * dy <= r * r;
  }

  function drawBox(x0, y0, w, h, lit) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    const shift = lit > 0.5 ? -2 : 0;
    for (let y = y0 + shift; y <= y1 + shift; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!inRoundRect(x, y, x0, y0 + shift, x1, y1 + shift, 3.2)) continue;
        let c = lit > 0.3 ? 4 : 3;
        if (lit > 0.72) c = 5;
        if (y >= y1 + shift - 2) c = lit > 0.5 ? 3 : 2;
        else if (y === y0 + shift) c = lit > 0.3 ? 6 : 5;
        else if (y === y0 + shift + 1) c = lit > 0.5 ? 6 : 4;
        if (x === x0 && y < y1 + shift - 2) c = lit > 0.4 ? 6 : 4;
        if (x === x1 && y > y0 + shift + 1) c = 2;
        grid[y * S + x] = c;
      }
    }
    // Tiny horizontal gloss dot inside box
    grid[(y0 + shift + 2) * S + (x0 + 2)] = 6;
    grid[(y0 + shift + 2) * S + (x0 + 3)] = 6;
  }

  function drawChevron(cx, cy, lit) {
    const rows = [
      "XX...",
      ".XX..",
      "..XX.",
      "...XX",
      "...XX",
      "..XX.",
      ".XX..",
      "XX...",
    ];
    const ox = cx - 2, oy = cy - 4;
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < 5; i++) {
        if (rows[j][i] !== "X") continue;
        let c = lit > 0.4 ? 6 : (j < 2 ? 9 : (j > 5 ? 7 : 8));
        grid[(oy + j) * S + (ox + i)] = c;
      }
    }
  }

  function pulse(u, c, w) {
    let d = Math.abs(u - c);
    d = Math.min(d, 1 - d);
    return d >= w ? 0 : 0.5 * (1 + Math.cos((d / w) * Math.PI));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    // Start frame=0 during the gleaming full-lit climax!
    const u = ((t / N) + 0.72) % 1;
    grid.fill(0);

    const allGlow = pulse(u, 0.74, 0.16);
    const l0 = Math.max(pulse(u, 0.14, 0.12), allGlow);
    const c0 = Math.max(pulse(u, 0.28, 0.10), allGlow);
    const l1 = Math.max(pulse(u, 0.42, 0.12), allGlow);
    const c1 = Math.max(pulse(u, 0.54, 0.10), allGlow);
    const l2 = Math.max(pulse(u, 0.64, 0.12), allGlow);

    // 3 boxes spanning x=7..60 (54px wide -> 79.4% occ) with clean bold chevron spacing
    drawBox(7, 25, 11, 18, l0);
    drawChevron(23, 34, c0);
    drawBox(29, 25, 11, 18, l1);
    drawChevron(45, 34, c1);
    drawBox(50, 25, 11, 18, l2);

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
return breadcrumb_16bit;
},
function(){
const tabgroup_16bit = (() => {
  // タブ見出し群　12fps・48コマ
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
    // Inactive slate-blue tabs
    [68, 86, 128],     // 2: tab shadow lip
    [118, 138, 178],   // 3: tab mid
    [164, 184, 218],   // 4: tab top bevel
    // Active lifted bright tab
    [192, 228, 255],   // 5: active shadow bevel
    [228, 244, 255],   // 6: active face
    [255, 255, 255],   // 7: active white specular
    // Thin bottom rail & sliding bright blue underline
    [42, 58, 98],      // 8: rail base dark
    [24, 96, 206],     // 9: underline deep blue
    [54, 162, 250],    // 10: underline bright blue
    [166, 232, 255],   // 11: underline top glint
    // Subtle blank inner bar strip inside each tab (no text)
    [82, 102, 144],    // 12: dim tab bar
    [46, 122, 218],    // 13: active tab bar accent
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function inRoundTop(x, y, x0, y0, x1, y1, r) {
    if (y > y1 || y < y0 || x < x0 || x > x1) return false;
    const dx = x < x0 + r ? (x0 + r - x) : (x > x1 - r ? (x - (x1 - r)) : 0);
    const dy = y < y0 + r ? (y0 + r - y) : 0;
    return dx * dx + dy * dy <= r * r;
  }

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
    const u = t / N;
    grid.fill(0);

    // Selected tab position glides smoothly: 0 -> 1 -> 2 -> 0
    let pos = 0;
    if (u < 0.18) pos = 0;
    else if (u < 0.34) pos = ease((u - 0.18) / 0.16);
    else if (u < 0.52) pos = 1;
    else if (u < 0.68) pos = 1 + ease((u - 0.52) / 0.16);
    else if (u < 0.84) pos = 2;
    else pos = 2 * (1 - ease((u - 0.84) / 0.16));

    // Three rounded-top tabs spanning x=8..59 (52px wide + outline = 54px = 79.4% occ)
    const tabXs = [8, 26, 44];
    const tabW = 16;
    const baseBot = 40;

    for (let i = 0; i < 3; i++) {
      const dist = Math.abs(pos - i);
      const act = Math.max(0, 1 - dist * 1.4);
      const lift = Math.round(act * 6);
      const tx0 = tabXs[i];
      const tx1 = tx0 + tabW - 1;
      const ty0 = 26 - lift;
      const ty1 = baseBot;

      for (let y = ty0; y <= ty1; y++) {
        for (let x = tx0; x <= tx1; x++) {
          if (!inRoundTop(x, y, tx0, ty0, tx1, ty1, 4)) continue;
          let c;
          if (act > 0.5) {
            c = 6;
            if (y <= ty0 + 1) c = 7;
            else if (x === tx0) c = 7;
            else if (x === tx1) c = 5;
            if (y >= ty0 + 6 && y <= ty0 + 8 && x >= tx0 + 3 && x <= tx1 - 3) c = 13;
          } else {
            c = 3;
            if (y <= ty0 + 1) c = 4;
            else if (x === tx1) c = 2;
            if (y >= ty0 + 5 && y <= ty0 + 7 && x >= tx0 + 3 && x <= tx1 - 3) c = 12;
          }
          grid[y * S + x] = c;
        }
      }
      // Crisp separator line between overlapping tabs
      if (act > 0.4) {
        for (let y = ty0 + 3; y <= ty1; y++) {
          if (tx0 > 8) grid[y * S + (tx0 - 1)] = 1;
          if (tx1 < 59) grid[y * S + (tx1 + 1)] = 1;
        }
      }
    }

    // Bottom horizontal rail under all three tabs (x=7..60, y=41..44)
    for (let y = 41; y <= 45; y++) {
      for (let x = 7; x <= 60; x++) {
        if (!inRoundRect(x, y, 7, 41, 60, 45, 2)) continue;
        grid[y * S + x] = y >= 44 ? 1 : (y === 41 ? 4 : 8);
      }
    }

    // Smoothly sliding thin glowing blue underline beneath selected tab!
    const ux0 = Math.round(8 + pos * 18);
    const ux1 = ux0 + tabW - 1;
    for (let y = 40; y <= 44; y++) {
      for (let x = ux0; x <= ux1; x++) {
        if (!inRoundRect(x, y, ux0, 40, ux1, 44, 1.5)) continue;
        grid[y * S + x] = y === 40 ? 11 : (y === 41 ? 10 : (y >= 44 ? 9 : 10));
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
return tabgroup_16bit;
}
]);
