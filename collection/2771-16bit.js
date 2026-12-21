window.pixelBatch("2771-16bit",[
function(){
const peking_duck_16bit = (() => {
  // 北京ダック　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [38, 18, 22],      // 1: dark chromatic outline
    // Deep crimson-lacquer rimmed oval plate with gold trim
    [76, 18, 24],      // 2: plate bottom shadow
    [136, 30, 34],     // 3: plate red rim
    [194, 52, 46],     // 4: plate lit red edge
    [224, 178, 74],    // 5: gold inner accent ring
    [206, 206, 214],   // 6: plate inner cool shade
    [244, 242, 236],   // 7: plate inner ivory
    // Lacquered glossy caramelized mahogany-amber Peking duck skin & meat
    [62, 18, 12],      // 8: duck deepest glaze crease
    [112, 32, 16],     // 9: duck mahogany-red skin
    [164, 54, 20],     // 10: duck rich lacquered amber-red
    [214, 96, 30],     // 11: duck glossy lit caramel skin
    [255, 222, 148],   // 12: hot fat sheen highlight
    [176, 118, 92],    // 13: tender meat edge underside
    // Thin white Mandarin pancakes (folded stack)
    [176, 176, 190],   // 14: wrapper shade
    [228, 224, 214],   // 15: wrapper mid
    [252, 248, 238],   // 16: wrapper bright
    // Crisp white julienned scallions with green tip hints
    [186, 200, 192],   // 17: scallion shade
    [246, 250, 244],   // 18: white scallion thread
    [76, 166, 68],     // 19: fresh green tip
    // Fine steam (post-outline, opaque)
    [164, 188, 220],   // 20: steam edge
    [250, 252, 255]    // 21: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawPekingDuck(t) {
    const shineX = -0.7 + ((t / N) * 1.6);
    const cx = 37, cy = 44;
    const rx = 30.0, ry = 15.8;

    for (let y = Math.round(cy + 2); y <= Math.round(cy + ry + 5); y++) {
      for (let x = Math.round(cx - rx + 1); x <= Math.round(cx + rx - 1); x++) {
        const nx = (x - cx) / (rx * 0.96), ny = (y - (cy + 4.2)) / ry;
        if (nx * nx + ny * ny <= 1.0) setPx(x, y, ny > 0.72 || nx > 0.5 ? 2 : 3);
      }
    }
    for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        let c = 7;
        if (d > 0.87) c = (ny < 0.0 || nx < -0.25) ? 4 : 3;
        else if (d > 0.82) c = 5;
        else if (ny > 0.35 || nx > 0.4) c = 6;
        setPx(x, y, c);
      }
    }

    for (let p = 0; p < 3; p++) {
      const px0 = 21 + p * 2.0, py0 = 46 - p * 3.0;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -10; dx <= 10; dx++) {
          const d = (dx / 10) ** 2 + (dy / 6.2) ** 2;
          if (d > 1.0) continue;
          setPx(px0 + dx, py0 + dy, d > 0.84 || dy > 2.2 ? 14 : (dy < -1.2 && dx < 3 ? 16 : 15));
        }
      }
    }

    const scStrands = [
      [40, 44, 53, 50], [42, 41, 56, 46], [39, 47, 50, 52],
      [44, 43, 55, 51], [41, 45, 52, 48], [46, 42, 57, 45]
    ];
    for (let s = 0; s < scStrands.length; s++) {
      const [x0, y0, x1, y1] = scStrands[s];
      for (let i = 0; i <= 16; i++) {
        const u = i / 16;
        const px = x0 + (x1 - x0) * u;
        const py = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * -1.4;
        setPx(px, py + 1, 17);
        setPx(px, py, (u > 0.72 && s % 2 === 0) ? 19 : 18);
      }
    }

    const slices = [
      { cx: 24, cy: 32, rx: 9.5, ry: 5.5, rot: -0.25 },
      { cx: 34, cy: 29, rx: 10.5, ry: 5.8, rot: -0.1 },
      { cx: 45, cy: 30, rx: 10.0, ry: 5.6, rot: 0.18 },
      { cx: 53, cy: 34, rx: 8.8, ry: 5.0, rot: 0.35 },
      { cx: 28, cy: 36, rx: 9.8, ry: 5.4, rot: -0.15 },
      { cx: 39, cy: 35, rx: 10.2, ry: 5.5, rot: 0.08 },
      { cx: 48, cy: 38, rx: 9.2, ry: 4.8, rot: 0.25 },
      { cx: 33, cy: 40, rx: 9.0, ry: 4.6, rot: -0.05 }
    ];
    for (const sl of slices) {
      const ca = Math.cos(sl.rot), sa = Math.sin(sl.rot);
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          const lx = (dx * ca + dy * sa) / sl.rx;
          const ly = (-dx * sa + dy * ca) / sl.ry;
          const d = lx * lx + ly * ly;
          if (d > 1.0) continue;
          let c = 10;
          if (d > 0.85 && ly > -0.1) c = 8;
          else if (ly > 0.56) c = 13;
          else if (ly > 0.16 || lx > 0.45) c = 9;
          else if (ly < -0.12 && lx < 0.38) c = 11;
          const uGlob = (sl.cx + dx - cx) / 26.0;
          if (ly < 0.1 && Math.abs(uGlob - shineX) < 0.18 && d < 0.82) c = 12;
          setPx(sl.cx + dx, sl.cy + dy, c);
        }
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function drawSteam(t) {
    const phase = (t / N) * Math.PI * 2;
    const wisps = [
      { bx: 30, by: 23, h: 14, off: 0.4, amp: 1.8 },
      { bx: 44, by: 24, h: 13, off: 3.1, amp: 1.6 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.65 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 5) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.5 ? 20 : 21;
        if (u < 0.56 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.3 ? 21 : 20;
      }
    }
  }

  function flush() {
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
    grid.fill(0);
    drawPekingDuck(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return peking_duck_16bit;
},
function(){
const fresh_spring_roll_16bit = (() => {
  // 生春巻き　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 34, 38],      // 1: dark chromatic outline
    // Translucent damp rice-paper wrapper (cool pale blue-cream tones)
    [152, 166, 186],   // 2: wrapper edge shadow
    [198, 210, 224],   // 3: wrapper mid cool tint
    [234, 240, 244],   // 4: wrapper light translucent sheen
    [255, 255, 255],   // 5: glossy wet rice-paper highlight
    // Vibrant red-orange boiled shrimp visible inside & through skin!
    [158, 38, 26],     // 6: shrimp deep stripe
    [218, 72, 38],     // 7: shrimp rich coral-orange
    [248, 126, 78],    // 8: shrimp lit pink-orange
    [255, 198, 166],   // 9: shrimp glossy dot
    // Fresh green cilantro & lettuce peeking through rice paper
    [34, 96, 36],      // 10: herb deep shadow
    [68, 152, 54],     // 11: herb rich green
    [126, 206, 86],    // 12: herb bright leaf
    // Delicate curled white rice vermicelli threads
    [216, 214, 204],   // 13: noodle shade
    [250, 248, 238]    // 14: noodle bright
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawRoll(cx, cy, tilt, len, rad, jiggleY, shineU) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let u = -len; u <= len; u += 0.5) {
      const f = (u + len) / (2 * len); // 0 cut front .. 1 rounded back end
      for (let v = -rad - 1; v <= rad + 1; v += 0.5) {
        const nv = v / rad;
        if (Math.abs(nv) > 1.0) continue;
        // Rounded closed tail cap at f > 0.85
        if (f > 0.85) {
          const cf = (f - 0.85) / 0.15;
          if (cf * cf + nv * nv > 1.0) continue;
        }
        const px = cx + u * ca - v * sa;
        const py = cy + jiggleY + u * sa + v * ca;

        // Layer ingredients showing translucently under damp rice paper!
        let c = 4;
        if (nv > 0.58) c = 2;
        else if (nv > 0.25) c = 3;
        // Visible green herbs band along center-bottom
        const herbWave = Math.sin(u * 0.45 + 1.0) * 0.18;
        if (nv > -0.20 + herbWave && nv < 0.65 && f > 0.12 && f < 0.88) {
          c = nv > 0.3 ? 10 : (Math.cos(u * 0.8) > 0.2 ? 12 : 11);
        }
        // Visible bright boiled coral-orange shrimp segments peeking through upper side!
        const shPhase = (f - 0.18) * 3.0;
        if (nv < 0.12 && nv > -0.82 && f > 0.16 && f < 0.86) {
          const seg = Math.sin(shPhase * Math.PI * 2);
          if (seg > -0.55) {
            c = nv < -0.42 ? 8 : (seg < -0.15 ? 6 : 7);
            if (nv < -0.5 && seg > 0.3) c = 9;
          }
        }
        // Translucent pale vermicelli veil stripe near edge
        if (Math.abs(nv - 0.15) < 0.2 && Math.sin(u * 1.1) > 0.3 && f > 0.1) c = 14;
        // Thin wet wrapper sheen sweeping across roll length!
        const sd = Math.abs(f - shineU);
        if (sd < 0.10 && nv < 0.05 && nv > -0.85) c = 5;
        else if (Math.abs(nv + 0.68) < 0.12 && f > 0.08 && f < 0.86) c = 5;
        // Crisp rounded side rim outline shade
        if (Math.abs(nv) > 0.84) c = nv > 0 ? 2 : 3;

        setPx(px, py, c);
      }
    }

    // Diagonal open cut face on front-left end (u = -len) exposing shrimp + herbs + vermicelli!
    const fx = cx - len * ca;
    const fy = cy + jiggleY - len * sa;
    for (let dy = -rad - 1; dy <= rad + 1; dy++) {
      for (let dx = -Math.round(rad * 0.72); dx <= Math.round(rad * 0.72); dx++) {
        const nx = dx / (rad * 0.68);
        const ny = dy / rad;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 14;
        if (d > 0.82) c = 3; // thin outer rice paper rim
        else if (ny < -0.05 && nx < 0.35) {
          c = ny < -0.42 ? 8 : (Math.abs(nx) < 0.12 ? 6 : 7); // cut shrimp cross-section!
        } else if (ny > 0.10 && nx > -0.45) {
          c = (Math.sin(dx * 1.1 + dy) > 0.2) ? 12 : 11; // crisp herbs!
        } else {
          c = (Math.sin(dx * 2.0 + dy * 1.6) > 0.0) ? 14 : 13; // vermicelli threads!
        }
        setPx(fx + dx, fy + dy, c);
      }
    }
  }

  function drawSpringRolls(t) {
    const phase = (t / N) * Math.PI * 2;
    const j1 = Math.sin(phase * 2) * 0.6;
    const j2 = Math.cos(phase * 2) * 0.6;
    const shineU = 0.05 + ((t / N) * 0.90);

    // Back-top diagonal fresh spring roll
    drawRoll(39, 25, -0.34, 19, 9.2, j1, shineU);
    // Front-lower diagonal fresh spring roll nestled closely
    drawRoll(33, 44, -0.30, 19.5, 9.6, j2, (shineU + 0.35) % 0.95);
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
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
    grid.fill(0);
    drawSpringRolls(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return fresh_spring_roll_16bit;
},
function(){
const gapao_rice_16bit = (() => {
  // ガパオライス　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [36, 20, 24],      // 1: dark chromatic outline
    // Clean pale celadon-white round ceramic plate
    [132, 152, 174],   // 2: plate bottom shadow
    [176, 194, 212],   // 3: plate cool shade
    [216, 226, 236],   // 4: plate mid
    [244, 248, 252],   // 5: plate bright rim
    // Fluffy white jasmine rice dome
    [186, 192, 208],   // 6: rice grain shadow
    [226, 228, 234],   // 7: rice mid
    [255, 253, 246],   // 8: rice bright grain
    // Rich dark brown minced pork/chicken gapao with Thai basil
    [66, 30, 18],      // 9: mince deep shadow
    [112, 54, 26],     // 10: mince dark savory brown
    [158, 82, 36],     // 11: mince warm lit
    [206, 128, 60],    // 12: oily savory sheen
    [218, 48, 36],     // 13: tiny red chili fleck
    [34, 96, 36],      // 14: basil deep green
    [68, 152, 52],     // 15: basil rich green
    [122, 202, 76],    // 16: basil lit
    // Crispy-edged fried sunny-side-up egg!
    [146, 86, 30],     // 17: lacy crisp browned edge
    [202, 134, 54],    // 18: golden toast rim
    [214, 218, 228],   // 19: egg white shade
    [252, 252, 250],   // 20: egg white pure
    [214, 126, 14],    // 21: yolk bottom shadow
    [248, 178, 22],    // 22: yolk rich gold
    [255, 216, 56],    // 23: yolk bright yellow
    [255, 248, 184],   // 24: yolk glossy glint
    // Fine steam (post-outline, opaque)
    [164, 188, 220],   // 25: steam edge
    [250, 252, 255]    // 26: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawGapaoRice(t) {
    const phase = (t / N) * Math.PI * 2;
    const jiggle = Math.sin(phase * 2) * 0.65;
    const cx = 37, cy = 44;
    const rx = 30.0, ry = 16.5;

    // 1. Round ceramic plate
    for (let y = Math.round(cy + 2); y <= Math.round(cy + ry + 5); y++) {
      for (let x = Math.round(cx - rx + 1); x <= Math.round(cx + rx - 1); x++) {
        const nx = (x - cx) / (rx * 0.96);
        const ny = (y - (cy + 4.4)) / ry;
        if (nx * nx + ny * ny <= 1.0) setPx(x, y, ny > 0.72 || nx > 0.45 ? 2 : 3);
      }
    }
    for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 4;
        if (d > 0.85) c = (ny < 0.0 || nx < -0.25) ? 5 : 3;
        else if (d > 0.72) c = 3;
        else c = nx < 0.2 ? 5 : 4;
        setPx(x, y, c);
      }
    }

    // 2. Fluffy white jasmine rice dome on left side
    for (let y = 26; y <= 52; y++) {
      for (let x = 11; x <= 39; x++) {
        const nx = (x - 24.5) / 13.5;
        const ny = (y - 40.5) / 11.2;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const g = Math.sin(x * 1.45 + Math.cos(y * 1.1)) + Math.cos(y * 1.85 - x * 0.4);
        let c = 7;
        if (ny > 0.45 || d > 0.85) c = 6;
        else if (g > 0.65) c = 8;
        else if (g < -0.8) c = 6;
        setPx(x, y, c);
      }
    }

    // 3. Rich savory dark-brown minced meat stir-fry with green Thai basil on right side!
    for (let y = 30; y <= 56; y++) {
      for (let x = 28; x <= 62; x++) {
        const nx = (x - 46.5) / 15.5;
        const ny = (y - 44.5) / 11.0;
        const bump = 0.1 * Math.sin(x * 0.8 + y * 0.5);
        const d = nx * nx + ny * ny;
        if (d > 1.0 + bump) continue;
        const tex = Math.sin(x * 1.6 + y * 1.2) * Math.cos(x * 0.9 - y * 1.7);
        let c = 10;
        if (d > 0.82 || ny > 0.52) c = 9;
        else if (tex > 0.55) c = 12;
        else if (tex > 0.10) c = 11;
        else if (tex < -0.58) c = 9;
        if (Math.sin(x * 2.1 - y * 2.5) > 0.92 && d < 0.72) c = 13; // tiny red chili!
        setPx(x, y, c);
      }
    }

    // Fresh bright emerald Thai basil leaves nestled across the meat!
    const basil = [
      [42, 40], [50, 38], [55, 45], [46, 48], [39, 46], [52, 43]
    ];
    for (const [bx, by] of basil) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.abs(dx) / 3 + Math.abs(dy) / 2 > 1.05) continue;
          setPx(bx + dx, by + dy, dy > 0 ? 14 : (dx < 0 ? 16 : 15));
        }
      }
    }

    // 4. Crispy lacy-edged fried sunny-side-up egg perched atop rice!
    const ex = 26, ey = 32;
    for (let y = 21; y <= 43; y++) {
      for (let x = 13; x <= 40; x++) {
        const nx = (x - ex) / 12.6;
        const ny = (y - ey) / 9.2;
        const ang = Math.atan2(ny, nx);
        const lacy = 0.14 * Math.sin(ang * 7.0 + 0.5) + 0.08 * Math.cos(ang * 13.0);
        const d = Math.hypot(nx, ny);
        if (d > 1.0 + lacy) continue;
        let c = 20;
        if (d > 0.88 + lacy * 0.5) c = (ny > 0.2 || nx > 0.3) ? 17 : 18;
        else if (d > 0.78 && ny > 0.2) c = 19;
        setPx(x, y, c);
      }
    }

    // Plump glossy golden yolk jiggling softly!
    const yx = ex + 0.5, yy = ey - 1.5 + jiggle * 0.7;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const nx = dx / 6.6;
        const ny = dy / (5.4 - jiggle * 0.25);
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 22;
        if (d > 0.84 || ny > 0.45) c = 21;
        else if (ny < -0.1 && nx < 0.2) c = 23;
        if (Math.hypot((nx + 0.34) * 1.1, (ny + 0.32) * 1.2) < 0.28) c = 24;
        setPx(yx + dx, yy + dy, c);
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function drawSteam(t) {
    const phase = (t / N) * Math.PI * 2;
    const wisps = [
      { bx: 24, by: 22, h: 14, off: 0.2, amp: 1.8 },
      { bx: 48, by: 28, h: 15, off: 2.9, amp: 1.7 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.65 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 5) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.5 ? 25 : 26;
        if (u < 0.56 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.3 ? 26 : 25;
      }
    }
  }

  function flush() {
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
    grid.fill(0);
    drawGapaoRice(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return gapao_rice_16bit;
},
function(){
const stone_bibimbap_16bit = (() => {
  // 石焼ビビンバ　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [24, 22, 30],      // 1: dark outline
    // Heavy sizzling black stone dolsot bowl
    [32, 32, 40],      // 2: stone deepest shadow
    [54, 54, 66],      // 3: stone dark slate
    [82, 82, 98],      // 4: stone mid matte
    [118, 118, 136],   // 5: stone rim highlight
    // Colorful Korean namul toppings radiating inside!
    [194, 198, 210],   // 6: rice/bean sprout shade
    [246, 244, 232],   // 7: rice/sprout white
    [176, 56, 20],     // 8: carrot deep orange
    [238, 114, 34],    // 9: carrot bright orange
    [38, 98, 34],      // 10: spinach dark green
    [86, 174, 56],     // 11: spinach vivid green
    [122, 22, 20],     // 12: gochujang dark red
    [214, 42, 30],     // 13: gochujang fiery crimson
    [98, 62, 36],      // 14: mushroom/meat shade
    [152, 98, 54],     // 15: mushroom/meat light
    // Glossy raw egg yolk right at center
    [214, 126, 14],    // 16: yolk shadow
    [248, 178, 22],    // 17: yolk rich orange-gold
    [255, 222, 68],    // 18: yolk bright
    [255, 250, 204],   // 19: yolk specular glint
    // Plump sizzling white steam (post-outline, opaque)
    [164, 188, 220],   // 20: steam edge
    [250, 252, 255]    // 21: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawBibimbap(t) {
    const phase = (t / N) * Math.PI * 2;
    const jiggle = Math.sin(phase * 2) * 0.65;
    const cx = 37, rimY = 36;
    const rx = 28.5, ry = 13.5;
    const botY = 63;

    // 1. Stone dolsot flared base ring
    for (let y = 57; y <= botY; y++) {
      const hw = 15.0 - (y - 57) * 0.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, y === botY || u > 0.35 ? 2 : (u < -0.35 ? 4 : 3));
      }
    }

    // 2. Thick rounded black stone bowl body
    for (let y = rimY; y <= 58; y++) {
      const v = (y - rimY) / (58 - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.1)));
      const hw = Math.max(14.0, rx * (0.48 + 0.52 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = 3;
        if (v > 0.80 || u > 0.55) c = 2;
        else if (u < -0.30 && v < 0.72) c = 4;
        if (u > -0.68 && u < -0.52 && v > 0.16 && v < 0.65) c = 5;
        setPx(x, y, c);
      }
    }

    // 3. Thick black stone bowl lip rim oval
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.76) {
          setPx(x, y, (ny < -0.15 || nx < -0.25) ? 5 : (ny > 0.35 && nx > 0.3 ? 2 : 4));
        }
      }
    }

    // 4. Colorful fanning wedges of namul veggies, beef/mushroom, white rice & sprouts!
    const irx = rx * 0.84, iry = ry * 0.83;
    for (let y = Math.round(rimY - iry - 1); y <= Math.round(rimY + iry + 1); y++) {
      for (let x = Math.round(cx - irx - 1); x <= Math.round(cx + irx + 1); x++) {
        const nx = (x - cx) / irx;
        const ny = (y - rimY) / iry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const ang = Math.atan2(ny, nx); // -PI .. PI
        const tx = Math.sin(x * 1.6 + y * 0.7);
        let c = 7;
        // 5 distinct bright radial wedges!
        if (ang >= -Math.PI && ang < -1.8) {
          c = tx > 0.2 ? 9 : 8; // orange carrot julienne
        } else if (ang >= -1.8 && ang < -0.55) {
          c = tx > 0.15 ? 11 : 10; // vivid green spinach
        } else if (ang >= -0.55 && ang < 0.75) {
          c = tx > 0.35 ? 15 : 14; // savory brown mushroom/beef
        } else if (ang >= 0.75 && ang < 2.0) {
          c = tx > 0.2 ? 13 : 12; // spicy crimson sauce & kimchi!
        } else {
          c = tx > -0.1 ? 7 : 6; // pale crisp bean sprouts & rice!
        }
        if (d > 0.88) c = 2; // dark sizzling rim edge!
        setPx(x, y, c);
      }
    }

    // 5. Fiery crimson gochujang dollop ring around the central yolk
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = (dx / 9.2) ** 2 + (dy / 5.4) ** 2;
        if (d <= 1.0 && d > 0.55) {
          setPx(cx + dx, rimY + dy - 1, Math.sin(dx * 0.8 + dy) > 0.1 ? 13 : 12);
        }
      }
    }

    // 6. Plump glossy golden raw egg yolk bobbing in the center!
    const yx = cx, yy = rimY - 1 + jiggle * 0.55;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const nx = dx / 7.2;
        const ny = dy / 5.0;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 17;
        if (d > 0.82 || ny > 0.45) c = 16;
        else if (ny < -0.1 && nx < 0.25) c = 18;
        if (Math.hypot((nx + 0.35) * 1.1, (ny + 0.30) * 1.2) < 0.28) c = 19;
        setPx(yx + dx, yy + dy, c);
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function drawSteam(t) {
    const phase = (t / N) * Math.PI * 2;
    const wisps = [
      { bx: 18, by: 28, h: 17, off: 0.0, amp: 2.2 },
      { bx: 31, by: 22, h: 18, off: 1.8, amp: 2.4 },
      { bx: 45, by: 23, h: 16, off: 3.6, amp: 2.2 },
      { bx: 56, by: 29, h: 15, off: 5.0, amp: 2.0 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 4) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.8 - phase + w.off) * w.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.52 ? 20 : 21;
        if (u < 0.62 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.34 ? 21 : 20;
      }
    }
  }

  function flush() {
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
    grid.fill(0);
    drawBibimbap(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return stone_bibimbap_16bit;
},
function(){
const tteokbokki_dish_16bit = (() => {
  // トッポッキ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 16, 18],      // 1: dark warm outline
    // Glossy thick fiery red-orange gochujang sauce
    [98, 18, 12],      // 2: sauce deep dark pool
    [164, 34, 16],     // 3: sauce dark red-orange
    [224, 62, 22],     // 4: sauce vivid red-orange
    [250, 114, 42],    // 5: sauce bright glossy orange
    [255, 212, 134],   // 6: sauce specular bubble glint
    // Plump cylindrical rice cakes coated cleanly in spicy orange-red tint
    [216, 134, 108],   // 7: tteok sauced edge shade
    [248, 206, 184],   // 8: tteok warm cream-coral
    [255, 240, 224],   // 9: tteok bright glazed highlight
    // Flat triangular golden-tan Korean fish cakes (eomuk)
    [146, 94, 48],     // 10: fish cake shade
    [198, 140, 76],    // 11: fish cake mid
    [232, 178, 108],   // 12: fish cake lit
    // Bright chopped green scallions
    [34, 96, 36],      // 13: scallion dark
    [72, 168, 56],     // 14: scallion mid
    [142, 224, 96],    // 15: scallion bright
    // Steam (post-outline, opaque)
    [164, 188, 220],   // 16: steam edge
    [250, 252, 255]    // 17: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawTteok(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    for (let s = 0; s <= Math.ceil(len); s++) {
      const px = x0 + ux * s, py = y0 + uy * s;
      for (let w = -r; w <= r; w += 0.5) {
        const nw = w / r;
        if (Math.abs(nw) > 0.88) {
          setPx(px + nx * w, py + ny * w, nw > 0 ? 2 : 3);
          continue;
        }
        const isSauce = nw > 0.30 || (nw < -0.15 && Math.sin(s * 0.45) > 0.45);
        let c = nw < -0.32 ? 9 : (nw < 0.22 ? 8 : 7);
        if (isSauce) c = nw > 0.60 ? 3 : 4;
        setPx(px + nx * w, py + ny * w, c);
      }
    }
    for (let dy2 = -Math.ceil(r); dy2 <= Math.ceil(r); dy2++) {
      for (let dx2 = -Math.ceil(r); dx2 <= Math.ceil(r); dx2++) {
        const d = Math.hypot(dx2, dy2);
        if (d > r) continue;
        setPx(x0 + dx2, y0 + dy2, d > r - 1.0 ? 3 : (d > r - 2.0 ? 7 : 9));
      }
    }
  }

  function drawFishCake(cx, cy, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        if (ly < -5 || ly > 6) continue;
        const halfW = (ly + 5) * 0.82;
        if (Math.abs(lx) > halfW) continue;
        setPx(cx + dx, cy + dy, (ly > 4 || Math.abs(lx) > halfW - 1.2) ? 10 : (ly < -1 && lx < 1 ? 12 : 11));
      }
    }
  }

  function drawTteokbokki(t) {
    const phase = (t / N) * Math.PI * 2;
    const cx = 36, cy = 44;

    for (let y = 26; y <= 60; y++) {
      for (let x = 9; x <= 63; x++) {
        const nx = (x - cx) / 26.5, ny = (y - cy) / 14.5;
        const lump = 0.08 * Math.sin(Math.atan2(ny, nx) * 7.0);
        const d = nx * nx + ny * ny;
        if (d > 1.0 + lump) continue;
        setPx(x, y, (ny > 0.45 || d > 0.86) ? 2 : ((ny > 0.12 || nx > 0.50) ? 3 : ((ny < -0.25 && nx < 0.25) ? 5 : 4)));
      }
    }

    drawFishCake(46, 36, 0.35);
    drawFishCake(21, 41, -0.45);
    drawTteok(19, 34, 34, 29, 4.2);
    drawTteok(32, 31, 47, 36, 4.4);
    drawTteok(24, 46, 40, 40, 4.5);
    drawTteok(38, 49, 55, 43, 4.4);
    drawTteok(16, 49, 32, 52, 4.3);

    const scs = [[28, 34], [38, 35], [44, 44], [26, 47], [35, 44], [50, 39], [21, 39]];
    for (const [sx, sy] of scs) {
      setPx(sx, sy, 14); setPx(sx + 1, sy, 15); setPx(sx, sy + 1, 13);
    }

    const bubbles = [[15, 44, 0.0], [54, 49, 1.8], [32, 56, 3.3], [41, 29, 4.8]];
    for (const [bx, by, off] of bubbles) {
      const b = Math.sin(phase * 2 + off);
      if (b > 0.15) {
        setPx(bx, by, 6);
        if (b > 0.58) { setPx(bx + 1, by, 5); setPx(bx - 1, by + 1, 3); setPx(bx, by - 1, 5); }
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function drawSteam(t) {
    const phase = (t / N) * Math.PI * 2;
    const wisps = [
      { bx: 24, by: 24, h: 16, off: 0.2, amp: 2.0 },
      { bx: 37, by: 21, h: 17, off: 2.5, amp: 2.2 },
      { bx: 50, by: 26, h: 14, off: 4.5, amp: 1.8 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 4) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.52 ? 16 : 17;
        if (u < 0.60 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.34 ? 17 : 16;
      }
    }
  }

  function flush() {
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
    grid.fill(0);
    drawTteokbokki(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return tteokbokki_dish_16bit;
},
function(){
const pad_thai_16bit = (() => {
  // パッタイ　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 20, 18],      // 1: dark warm outline
    // Flat rice noodles coated in warm tamarind sauce
    [98, 46, 20],      // 2: noodle deep crease
    [146, 76, 32],     // 3: noodle sauce brown
    [194, 114, 48],    // 4: noodle warm golden-brown
    [228, 162, 76],    // 5: noodle lit flat ribbon
    [252, 214, 134],   // 6: noodle sheen
    // Plump curled bright red-orange shrimp
    [146, 32, 22],     // 7: shrimp deep shadow
    [206, 62, 32],     // 8: shrimp vivid red-orange
    [244, 112, 62],    // 9: shrimp glossy lit
    [255, 210, 178],   // 10: shrimp specular glint
    // White crisp bean sprouts & crushed peanuts
    [196, 198, 208],   // 11: sprout shade
    [248, 248, 240],   // 12: sprout bright
    [214, 178, 112],   // 13: crushed peanut
    // Fresh bright green lime wedge tucked front-right
    [34, 96, 36],      // 14: lime rind dark
    [76, 168, 52],     // 15: lime rind bright
    [182, 232, 92],    // 16: lime juicy pulp
    [232, 252, 164],   // 17: lime glint
    // Steam (post-outline, opaque)
    [164, 188, 220],   // 18: steam edge
    [250, 252, 255]    // 19: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawShrimp(cx, cy, rot, glint) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let a = 0; a <= 34; a++) {
      const u = a / 34;
      const ang = -0.5 + u * Math.PI * 1.45;
      const rr = 6.2 - u * 1.4;
      const w = 3.2 - u * 1.6;
      const lx = Math.cos(ang) * rr;
      const ly = Math.sin(ang) * rr;
      const px = cx + lx * ca - ly * sa;
      const py = cy + lx * sa + ly * ca;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > w) continue;
          const stripe = Math.sin(u * 18.0) < -0.55;
          let c = 8;
          if (dy > 1 || stripe) c = 7;
          else if (dy < -0.6) c = 9;
          if (glint && u > 0.2 && u < 0.45 && dy < -0.5) c = 10;
          setPx(px + dx, py + dy, c);
        }
      }
    }
  }

  function drawPadThai(t) {
    const phase = (t / N) * Math.PI * 2;
    const shineX = 16 + ((t / N) * 42);
    const cx = 35, cy = 44;

    // 1. Heaped mound base of tamarind pad thai noodles
    for (let y = 26; y <= 60; y++) {
      for (let x = 9; x <= 62; x++) {
        const nx = (x - cx) / 26.0;
        const ny = (y - cy) / 15.5;
        const lump = 0.08 * Math.sin(x * 0.5) + 0.06 * Math.cos(y * 0.7);
        if (nx * nx + ny * ny <= 1.0 + lump) {
          setPx(x, y, ny > 0.45 ? 2 : 3);
        }
      }
    }

    // 2. Lush ribbons of glossy flat rice noodles woven cleanly!
    const strands = [
      [-18, 4, -8, -4, 4, 4, 15, -2],
      [-16, -2, -5, -10, 6, -3, 18, -8],
      [-12, -8, -2, -15, 10, -8, 17, -2],
      [-19, 8, -7, 3, 5, 10, 18, 5],
      [-11, 10, 0, 4, 11, 11, 20, 6],
      [-7, -12, 2, -16, 11, -10, 18, -4],
      [-16, 2, -4, -6, 7, 2, 19, -3],
      [-10, 5, 2, -1, 12, 6, 21, 1],
      [-18, -1, -10, -8, -1, -2, 8, -7],
      [-14, 9, -4, 2, 6, 9, 16, 4],
      [-5, -5, 4, -12, 13, -4, 21, 1],
      [-13, 12, -2, 7, 9, 12, 18, 7]
    ];
    for (let s = 0; s < strands.length; s++) {
      const a = strands[s];
      for (let i = 0; i <= 32; i++) {
        const u = i / 32, mu = 1 - u;
        const x = cx + mu*mu*mu*a[0] + 3*mu*mu*u*a[2] + 3*mu*u*u*a[4] + u*u*u*a[6];
        const y = cy + mu*mu*mu*a[1] + 3*mu*mu*u*a[3] + 3*mu*u*u*a[5] + u*u*u*a[7];
        const isLit = Math.abs(x - shineX) < 3.5;
        setPx(x, y + 1.8, 2);
        setPx(x, y + 0.8, 4);
        setPx(x, y - 0.3, isLit ? 6 : 5);
        setPx(x, y - 1.2, 4);
      }
    }

    // 3. Crisp white bean sprouts peeking out
    const sprouts = [[17, 46, 24, 52], [35, 36, 43, 39], [28, 52, 36, 55], [47, 44, 52, 50]];
    for (const [x0, y0, x1, y1] of sprouts) {
      for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        const px = x0 + (x1 - x0) * u;
        const py = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * -1.8;
        setPx(px, py + 1, 11);
        setPx(px, py, 12);
      }
    }

    // 4. Two plump curled glossy red-orange shrimp crowning the mound!
    const glint1 = Math.sin(phase * 2) > 0.1;
    drawShrimp(26, 36, -0.3, glint1);
    drawShrimp(43, 33, 0.8, !glint1);

    // 5. Crushed golden peanuts sprinkled neatly
    const nuts = [[24, 43], [31, 41], [38, 47], [44, 41], [29, 48], [34, 34], [21, 49]];
    for (const [nx, ny] of nuts) {
      setPx(nx, ny, 13);
      setPx(nx + 1, ny, 5);
    }

    // 6. Fresh juicy green lime wedge tucked front-right!
    const lx = 55, ly = 51;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 7.6 || dy < -0.5 * dx - 1.5) continue;
        let c = 16;
        if (d > 6.0) c = dy > 2 ? 14 : 15;
        else if (d < 5.2 && Math.abs(Math.sin(Math.atan2(dy, dx) * 3.0)) < 0.22) c = 17;
        setPx(lx + dx, ly + dy, c);
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function drawSteam(t) {
    const phase = (t / N) * Math.PI * 2;
    const wisps = [
      { bx: 24, by: 25, h: 15, off: 0.3, amp: 1.9 },
      { bx: 37, by: 22, h: 16, off: 2.6, amp: 2.0 },
      { bx: 49, by: 26, h: 14, off: 4.5, amp: 1.7 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 4) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.52 ? 18 : 19;
        if (u < 0.58 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.32 ? 19 : 18;
      }
    }
  }

  function flush() {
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
    grid.fill(0);
    drawPadThai(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return pad_thai_16bit;
},
function(){
const tom_yum_soup_16bit = (() => {
  // トムヤムクン　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [36, 20, 26],      // 1: dark chromatic outline
    // Clean white ceramic soup bowl (cool blue-slate shade for #dee5f0 legibility)
    [122, 134, 166],   // 2: bowl deep shadow
    [168, 178, 206],   // 3: bowl cool mid shade
    [212, 218, 236],   // 4: bowl light
    [246, 248, 254],   // 5: bowl bright white
    [255, 255, 255],   // 6: bowl rim specular
    // Vivid spicy red-orange tom yum broth
    [98, 20, 14],      // 7: soup deep shadow
    [168, 38, 18],     // 8: soup rich red-orange
    [224, 72, 26],     // 9: soup vivid chili-orange
    [248, 126, 46],    // 10: soup golden-orange oil swirl
    [255, 214, 132],   // 11: glossy surface glint
    // Plump curled red shrimp
    [146, 28, 22],     // 12: shrimp shade
    [214, 58, 36],     // 13: shrimp body
    [250, 118, 82],    // 14: shrimp highlight
    // Sliced pale mushroom caps & green cilantro leaves
    [186, 162, 134],   // 15: mushroom shade
    [238, 224, 198],   // 16: mushroom light
    [38, 108, 38],     // 17: herb dark
    [82, 176, 62],     // 18: herb bright
    // Steam (post-outline, opaque)
    [164, 188, 220],   // 19: steam edge
    [250, 252, 255]    // 20: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawTomYum(t) {
    const phase = (t / N) * Math.PI * 2;
    const cx = 36, rimY = 36;
    const rx = 27.5, ry = 12.2;
    const botY = 63;

    // 1. Foot ring & white round ceramic soup bowl
    for (let y = 57; y <= botY; y++) {
      const hw = 12.8 - (y - 57) * 0.25;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, y === botY ? 2 : (u < -0.35 ? 4 : (u > 0.35 ? 2 : 3)));
      }
    }
    for (let y = rimY; y <= 58; y++) {
      const v = (y - rimY) / (58 - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2)));
      const hw = Math.max(12.2, rx * (0.44 + 0.56 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = 4;
        if (v > 0.85 || u > 0.58) c = 2;
        else if (v > 0.62 || u > 0.24) c = 3;
        else if (u < -0.30 && v < 0.72) c = 5;
        if (u > -0.68 && u < -0.52 && v > 0.2 && v < 0.68) c = 6;
        setPx(x, y, c);
      }
    }
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.78) {
          setPx(x, y, ny > 0.2 && nx > 0.3 ? 3 : (nx < -0.2 || ny < -0.2 ? 6 : 5));
        }
      }
    }

    // 2. Rippling spicy red-orange tom yum broth
    const srx = rx * 0.88, sry = ry * 0.85;
    for (let y = Math.round(rimY - sry - 1); y <= Math.round(rimY + sry + 1); y++) {
      for (let x = Math.round(cx - srx - 1); x <= Math.round(cx + srx + 1); x++) {
        const nx = (x - cx) / srx, ny = (y - rimY) / sry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const rip = Math.sin(Math.sqrt(d) * 13.0 - phase * 2.0);
        let c = 9;
        if (d > 0.86) c = 7;
        else if (rip > 0.45 && d < 0.78) c = 10;
        else if (rip < -0.4) c = 8;
        if (Math.hypot(nx + 0.45, ny - 0.1) < 0.14 && rip > 0.1) c = 11;
        setPx(x, y, c);
      }
    }

    // 3. Floating sliced pale mushrooms
    const mush = [[cx - 13, rimY - 2], [cx + 12, rimY + 3]];
    for (const [mx, my] of mush) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx / 16 + dy * dy / 9 <= 1.0) {
            setPx(mx + dx, my + dy, dy > 1 ? 15 : 16);
          }
        }
      }
    }

    // 4. Big plump curled red shrimp hero floating center-right!
    const bob = Math.sin(phase) * 0.5;
    const scx = cx + 2, scy = rimY + 1 + bob;
    for (let a = 0; a <= 40; a++) {
      const u = a / 40;
      const ang = -0.7 + u * Math.PI * 1.48;
      const rr = 8.4 - u * 1.8;
      const w = 4.0 - u * 1.8;
      const px = scx + Math.cos(ang) * rr;
      const py = scy + Math.sin(ang) * rr * 0.65;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (Math.hypot(dx, dy) > w) continue;
          const stripe = Math.sin(u * 18.0) < -0.5;
          let c = dy > 1 || stripe ? 12 : (dy < -1 ? 14 : 13);
          if (u > 0.2 && u < 0.4 && dy < -1.2) c = 11;
          setPx(px + dx, py + dy, c);
        }
      }
    }

    // 5. Floating bright green cilantro leaves
    const herbs = [[cx - 6, rimY + 4], [cx + 10, rimY - 4], [cx - 2, rimY - 6]];
    for (const [hx, hy] of herbs) {
      setPx(hx, hy, 18); setPx(hx + 1, hy, 18);
      setPx(hx - 1, hy, 17); setPx(hx, hy + 1, 17);
      setPx(hx + 2, hy - 1, 18);
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function drawSteam(t) {
    const phase = (t / N) * Math.PI * 2;
    const wisps = [
      { bx: 24, by: 25, h: 17, off: 0.0, amp: 2.0 },
      { bx: 36, by: 22, h: 18, off: 2.2, amp: 2.2 },
      { bx: 48, by: 26, h: 15, off: 4.3, amp: 1.8 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 4) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.52 ? 19 : 20;
        if (u < 0.60 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.34 ? 20 : 19;
      }
    }
  }

  function flush() {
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
    grid.fill(0);
    drawTomYum(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return tom_yum_soup_16bit;
},
function(){
const butter_chicken_curry_16bit = (() => {
  // バターチキンカレー　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [30, 26, 36],      // 1: dark metallic outline
    // Gleaming small hammered silver karahi/handi pot
    [88, 98, 122],     // 2: silver deep shadow
    [136, 148, 174],   // 3: silver mid shade
    [186, 198, 222],   // 4: silver light
    [228, 236, 250],   // 5: silver bright sheen
    [255, 255, 255],   // 6: silver specular flash
    // Rich velvety deep-orange butter chicken curry
    [126, 40, 14],     // 7: curry rim shadow
    [188, 70, 20],     // 8: curry deep orange
    [232, 108, 28],    // 9: curry rich velvety orange
    [248, 152, 52],    // 10: curry warm lit
    // Tender roasted chicken chunks peeking above curry
    [164, 72, 32],     // 11: chicken char shade
    [216, 126, 62],    // 12: chicken warm lit
    // Pure white swirling fresh cream garnish
    [212, 206, 200],   // 13: cream soft edge
    [252, 248, 240],   // 14: cream bright white
    // Rising white steam (post-outline, opaque)
    [164, 188, 220],   // 15: steam edge
    [250, 252, 255]    // 16: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawButterChicken(t) {
    const phase = (t / N) * Math.PI * 2;
    const cx = 36, rimY = 36;
    const rx = 25.0, ry = 11.4;
    const botY = 61;

    // 1. Two curved silver loop side handles
    for (const side of [-1, 1]) {
      for (let a = -70; a <= 70; a += 5) {
        const ang = (a * Math.PI) / 180;
        const hx = cx + side * (25.2 + Math.cos(ang) * 4.5);
        const hy = 41 + Math.sin(ang) * 5.2;
        setPx(hx, hy, a < 0 ? 5 : 2);
        setPx(hx, hy + 1, 3);
      }
    }

    // 2. Round gleaming hammered silver pot body
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
      const hw = Math.max(10.5, rx * (0.40 + 0.60 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 4.0 + 4.0 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        // Subtle hammered metal facets
        const ham = Math.sin(x * 0.8 + y * 0.9) * Math.cos(x * 0.6 - y * 0.7);
        let c = 4;
        if (v > 0.82 || u > 0.56) c = 2;
        else if (u > 0.18 || v > 0.65) c = 3;
        else if (u < -0.25) c = 5;
        if (u > -0.68 && u < -0.50 && v > 0.15 && v < 0.72) c = 6;
        else if (ham > 0.6 && c < 5) c++;
        else if (ham < -0.65 && c > 2) c--;
        setPx(x, y, c);
      }
    }

    // 3. Silver pot rim collar oval
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.80) {
          setPx(x, y, nx < -0.15 || ny < -0.2 ? 6 : (ny > 0.2 && nx > 0.3 ? 3 : 5));
        }
      }
    }

    // 4. Rich velvety deep-orange butter chicken curry pool!
    const crx = rx * 0.85, cry = ry * 0.83;
    for (let y = Math.round(rimY - cry - 1); y <= Math.round(rimY + cry + 1); y++) {
      for (let x = Math.round(cx - crx - 1); x <= Math.round(cx + crx + 1); x++) {
        const nx = (x - cx) / crx, ny = (y - rimY) / cry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 9;
        if (d > 0.86) c = 7;
        else if (ny > 0.35 || nx > 0.45) c = 8;
        else if (nx < -0.15 && ny < 0.1) c = 10;
        setPx(x, y, c);
      }
    }

    // 5. Chunky tender chicken bites peeking near the curry rim
    const chunks = [[cx - 11, rimY - 2], [cx + 10, rimY + 2], [cx - 4, rimY + 5], [cx + 12, rimY - 3]];
    for (const [kx, ky] of chunks) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx / 9 + dy * dy / 4 <= 1.0) {
            setPx(kx + dx, ky + dy, dy > 0 ? 11 : 12);
          }
        }
      }
    }

    // 6. Iconic white fresh cream swirl gently wobbling in the center!
    const rot = Math.sin(phase) * 0.16;
    for (let s = 0; s <= 120; s++) {
      const u = s / 120;
      const ang = u * Math.PI * 3.8 + rot;
      const rad = u * 0.72;
      const sx = cx + Math.cos(ang) * rad * crx;
      const sy = rimY + Math.sin(ang) * rad * cry;
      setPx(sx, sy + 1, 13);
      setPx(sx, sy, 14);
      if (u < 0.5) setPx(sx + 1, sy, 14);
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function drawSteam(t) {
    const phase = (t / N) * Math.PI * 2;
    const wisps = [
      { bx: 28, by: 24, h: 16, off: 0.2, amp: 2.0 },
      { bx: 44, by: 23, h: 15, off: 3.1, amp: 1.8 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.66 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 5) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.52 ? 15 : 16;
        if (u < 0.58 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.34 ? 16 : 15;
      }
    }
  }

  function flush() {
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
    grid.fill(0);
    drawButterChicken(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return butter_chicken_curry_16bit;
},
function(){
const kimchi_dish_16bit = (() => {
  // 白菜キムチ　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 14, 18],      // 1: dark chromatic outline
    // Fiery glossy crimson chili-coated napa cabbage
    [88, 12, 14],      // 2: kimchi deepest fold shadow
    [144, 22, 18],     // 3: kimchi dark chili red
    [198, 38, 22],     // 4: kimchi rich vivid red
    [234, 68, 34],     // 5: kimchi glossy bright red
    [255, 198, 134],   // 6: wet spicy sheen glint
    [255, 246, 224],   // 7: crisp highlight spark
    // Pale cream crunchy napa cabbage ribs unmistakably visible!
    [224, 168, 142],   // 8: rib tinted cream
    [248, 222, 204],   // 9: rib bright cream
    // Vivid green Chinese chive strands (nira)
    [32, 90, 32],      // 10: chive dark
    [68, 158, 48],     // 11: chive mid
    [126, 212, 82]     // 12: chive bright
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawFold(cx, cy, rx, ry, rot, sheenX) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -Math.ceil(ry) - 3; dy <= Math.ceil(ry) + 3; dy++) {
      for (let dx = -Math.ceil(rx) - 3; dx <= Math.ceil(rx) + 3; dx++) {
        const lx = (dx * ca + dy * sa) / rx;
        const ly = (-dx * sa + dy * ca) / ry;
        const ruff = 0.16 * Math.sin(Math.atan2(ly, lx) * 5.0 + 0.5);
        // Flat broad napa cabbage leaf-cut shape (slightly angular ribbon, not berry round!)
        const d = Math.pow(Math.abs(lx), 2.3) + Math.pow(Math.abs(ly), 2.0);
        if (d > 1.0 + ruff) continue;
        let c = 4;
        if (d > 0.86 || ly > 0.58) c = 2;
        else if (ly > 0.18 || lx > 0.48) c = 3;
        else if (ly < -0.15 && lx < 0.25) c = 5;

        // Broad crunchy pale cream cabbage rib running clearly through each cut leaf!
        if (Math.abs(ly + 0.05) < 0.36 && lx > -0.78 && lx < 0.35) {
          c = Math.abs(ly + 0.05) < 0.20 ? 9 : 8;
        }
        const gx = cx + dx;
        if (Math.abs(gx - sheenX) < 2.2 && ly < 0.15 && c <= 5 && c >= 3) c = 6;
        else if (Math.abs(gx - sheenX) < 1.0 && ly < -0.12 && c === 6) c = 7;
        setPx(gx, cy + dy, c);
      }
    }
  }

  function drawKimchi(t) {
    const sheenX = 12 + ((t / N) * 48);

    drawFold(23, 45, 14.5, 8.2, -0.30, sheenX);
    drawFold(47, 45, 14.5, 8.2, 0.28, sheenX);
    drawFold(36, 31, 16.0, 8.5, -0.10, sheenX);
    drawFold(28, 38, 13.8, 7.6, 0.22, sheenX);
    drawFold(43, 39, 13.5, 7.4, -0.22, sheenX);
    drawFold(35, 48, 15.8, 7.6, 0.05, sheenX);
    drawFold(35, 24, 12.2, 6.2, 0.14, sheenX);

    // Chunky short fresh green chive cut ribbons (neat, not spidery!)
    const chives = [
      [18, 38, 32, 31],
      [34, 46, 51, 39],
      [25, 27, 42, 23],
      [26, 49, 41, 44]
    ];
    for (const [x0, y0, x1, y1] of chives) {
      for (let i = 0; i <= 16; i++) {
        const u = i / 16;
        const px = x0 + (x1 - x0) * u;
        const py = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * -1.2;
        setPx(px, py + 1.4, 10);
        setPx(px, py + 0.4, 11);
        setPx(px, py - 0.6, 12);
      }
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function flush() {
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
    grid.fill(0);
    drawKimchi(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return kimchi_dish_16bit;
},
function(){
const kebab_sandwich_16bit = (() => {
  // ケバブサンド　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 22, 18],      // 1: dark warm outline
    // Toasted golden flatbread pita pocket
    [118, 66, 26],     // 2: pita char spot
    [168, 108, 52],    // 3: pita edge shade
    [214, 158, 92],    // 4: pita golden tan
    [240, 198, 134],   // 5: pita lit crust
    [252, 228, 178],   // 6: pita highlight
    // Savory seared shaved kebab meat
    [76, 32, 18],      // 7: meat deep shadow
    [126, 56, 28],     // 8: meat roasted brown
    [176, 88, 42],     // 9: meat warm lit
    // Fresh shredded cabbage & vivid tomato slices
    [112, 168, 52],    // 10: cabbage green shade
    [178, 226, 98],    // 11: cabbage bright shred
    [166, 24, 24],     // 12: tomato shade
    [232, 52, 42],     // 13: tomato vivid red
    [255, 134, 122],   // 14: tomato glint
    // Thick glossy creamy white yogurt-garlic sauce
    [176, 182, 198],   // 15: sauce cool shade
    [236, 236, 240],   // 16: sauce soft white
    [255, 255, 255],   // 17: sauce bright gloss
    // Steam (post-outline, opaque)
    [164, 188, 220],   // 18: steam edge
    [250, 252, 255]    // 19: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawKebab(t) {
    const sheenU = -0.6 + ((t / N) * 1.2);
    const cx = 36;

    for (let y = 20; y <= 50; y++) {
      for (let x = 9; x <= 63; x++) {
        const nx = (x - cx) / 25.5, ny = (y - 36) / 14.5;
        if (nx * nx + ny * ny > 1.0 || ny > 0.3) continue;
        setPx(x, y, nx > 0.45 ? 3 : 4);
      }
    }

    for (let y = 22; y <= 40; y++) {
      for (let x = 13; x <= 59; x++) {
        const nx = (x - cx) / 22.8, ny = (y - 33) / 10.5;
        const ruff = 0.14 * Math.sin(x * 0.9 + y * 0.5);
        if (nx * nx + ny * ny > 1.0 + ruff) continue;
        setPx(x, y, (Math.sin(x * 1.2 + y) > 0.05) ? 11 : 10);
      }
    }
    for (const tx of [24, 48]) {
      for (let dy = -6; dy <= 5; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          if (dx * dx / 49 + dy * dy / 30 <= 1.0) {
            setPx(tx + dx, 29 + dy, (dy > 2 || dx > 4) ? 12 : ((dx < -1 && dy < -1) ? 14 : 13));
          }
        }
      }
    }
    const strips = [
      [22, 31, 35, 25], [30, 27, 44, 32], [20, 36, 36, 33],
      [34, 34, 52, 30], [26, 25, 39, 28], [38, 36, 51, 36]
    ];
    for (const [x0, y0, x1, y1] of strips) {
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const px = x0 + (x1 - x0) * u;
        const py = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * -1.4;
        setPx(px, py + 2, 7); setPx(px, py + 1, 8);
        setPx(px, py, 9); setPx(px, py - 1, 8);
      }
    }

    for (let x = 20; x <= 52; x++) {
      const u = (x - 36) / 16.0;
      const sy = 31 + Math.sin(u * 9.5) * 3.8;
      const isGloss = Math.abs(u - sheenU) < 0.28;
      setPx(x, sy - 1, isGloss ? 17 : 16);
      setPx(x, sy, isGloss ? 17 : 16);
      setPx(x, sy + 1, 15);
    }

    // Front toasted pita pocket with organic natural char spots (not grid dots!)
    const chars = [[22, 48, 3.2], [38, 54, 3.8], [50, 46, 3.0], [30, 56, 2.6], [45, 51, 2.4]];
    for (let y = 34; y <= 63; y++) {
      for (let x = 9; x <= 63; x++) {
        const nx = (x - cx) / 26.2, ny = (y - 36.0) / 26.2;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const lip = 36.5 + 3.2 * (1.0 - nx * nx);
        if (y < lip) continue;
        let c = 4;
        if (y > 54 || d > 0.88 || nx > 0.58) c = 3;
        else if (nx < -0.25 && y < 50) c = 5;
        if (y < lip + 1.8) c = nx < 0.2 ? 6 : 5;
        for (const [bx, by, br] of chars) {
          const bd = Math.hypot((x - bx) * 0.8, y - by);
          if (bd < br * 0.55) c = 2;
          else if (bd < br && c > 3) c = 3;
        }
        setPx(x, y, c);
      }
    }
    for (let x = 11; x <= 61; x++) {
      const u = (x - cx) / 26.2;
      setPx(x, Math.round(36.5 + 3.2 * (1.0 - u * u)), 2);
    }
  }

  function applyOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i] !== 0) continue;
        if (grid[i - 1] !== 0 || grid[i + 1] !== 0 || grid[i - S] !== 0 || grid[i + S] !== 0) {
          out[i] = 1;
        }
      }
    }
  }

  function drawSteam(t) {
    const phase = (t / N) * Math.PI * 2;
    const wisps = [
      { bx: 28, by: 20, h: 14, off: 0.3, amp: 1.8 },
      { bx: 44, by: 21, h: 13, off: 3.0, amp: 1.6 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.65 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 4) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.52 ? 18 : 19;
        if (u < 0.56 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.3 ? 19 : 18;
      }
    }
  }

  function flush() {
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
    grid.fill(0);
    drawKebab(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return kebab_sandwich_16bit;
}
]);
