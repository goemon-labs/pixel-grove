window.pixelBatch("2781-16bit",[
function(){
const burrito_wrap_16bit = (() => {
  // ブリトー　12fps・48コマ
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
    // Toasted white flour tortilla wrap
    [136, 98, 62],     // 2: sear brown grill mark
    [186, 152, 114],   // 3: tortilla shade
    [224, 200, 166],   // 4: tortilla warm mid
    [248, 236, 212],   // 5: tortilla bright cream
    [255, 250, 238],   // 6: tortilla highlight
    // Diagonal sliced cross-section fillings: meat, dark beans, red tomato, green lettuce, cheese!
    [82, 38, 20],      // 7: seasoned meat dark
    [134, 68, 34],     // 8: meat mid
    [182, 102, 52],    // 9: meat lit
    [58, 24, 30],      // 10: black/kidney bean
    [172, 28, 24],     // 11: tomato shade
    [234, 54, 42],     // 12: tomato vivid red
    [255, 162, 148],   // 13: tomato glint
    [44, 114, 36],     // 14: lettuce dark
    [98, 186, 56],     // 15: lettuce bright
    [164, 228, 96],    // 16: lettuce crisp tip
    [246, 198, 62],    // 17: melted cheddar dot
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

  function drawBurrito(t) {
    const phase = (t / N) * Math.PI * 2;
    const cx = 37, cy = 41;
    const ca = Math.cos(-0.34), sa = Math.sin(-0.34);
    const halfLen = 22.5, rad = 11.8;

    // 1. Cylindrical toasted tortilla body wrapped snugly
    for (let u = -halfLen; u <= halfLen; u += 0.5) {
      const f = (u + halfLen) / (2 * halfLen);
      for (let v = -rad - 1; v <= rad + 1; v += 0.5) {
        const nv = v / rad;
        if (Math.abs(nv) > 1.0) continue;
        // Rounded closed back tail end
        if (f > 0.84) {
          const cf = (f - 0.84) / 0.16;
          if (cf * cf + nv * nv > 1.0) continue;
        }
        const px = cx + u * ca - v * sa;
        const py = cy + u * sa + v * ca;

        let c = 5;
        if (nv > 0.55) c = 3;
        else if (nv > 0.22) c = 4;
        else if (nv < -0.35 && nv > -0.82) c = 6;
        // Diagonal toasted golden grill sear patches!
        const sear = Math.sin((u + v * 0.45) * 0.28) * Math.cos(nv * 2.2);
        if (sear > 0.62 && Math.abs(nv) < 0.78) c = 2;
        else if (sear > 0.42 && Math.abs(nv) < 0.82) c = 3;
        // Folded tortilla overlap seam near back
        if (Math.abs(f - 0.76) < 0.03 && nv > -0.4) c = 3;
        setPx(px, py, c);
      }
    }

    // 2. Dramatic oblique cut cross-section face on front-left exposing packed colorful fillings!
    const fx = cx - halfLen * ca + 1.5;
    const fy = cy - halfLen * sa + 0.5;
    const rxC = 9.2, ryC = 11.8;
    const glintShift = Math.sin(phase) * 0.35;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const nx = dx / rxC;
        const ny = dy / ryC;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 8;
        if (d > 0.80) {
          c = ny > 0.3 ? 3 : 5; // crisp cut tortilla wrap ring!
        } else if (ny < -0.28) {
          // Crisp shredded green lettuce layer on top
          c = (Math.sin(dx * 1.4 + dy) > 0.25) ? 16 : (dx > 2 ? 14 : 15);
        } else if (nx < -0.05 && ny < 0.32) {
          // Vivid diced red tomatoes!
          c = (ny > 0.1) ? 11 : (Math.abs(nx + 0.35 - glintShift * 0.2) < 0.22 ? 13 : 12);
        } else if (ny > 0.25) {
          // Savory brown seasoned beef & dark kidney beans!
          const isBean = Math.hypot((nx - 0.28) * 1.4, (ny - 0.45) * 1.5) < 0.28
                      || Math.hypot((nx + 0.25) * 1.4, (ny - 0.52) * 1.5) < 0.24;
          c = isBean ? 10 : (Math.sin(dx * 1.6 + dy * 1.2) > 0.2 ? 9 : (ny > 0.55 ? 7 : 8));
        } else {
          // Melted golden cheddar & savory meat right-center!
          const isCh = (dx + dy > 0 && Math.sin(dx * 1.1 - dy) > 0.15);
          c = isCh ? 17 : (Math.sin(dx * 1.5 + dy * 1.3) > 0.3 ? 9 : 8);
        }
        setPx(fx + dx, fy + dy, c);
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
      { bx: 15, by: 30, h: 17, off: 0.2, amp: 2.0 },
      { bx: 23, by: 26, h: 16, off: 2.8, amp: 1.8 }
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
    drawBurrito(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return burrito_wrap_16bit;
},
function(){
const seafood_paella_16bit = (() => {
  // パエリア　12fps・48コマ
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [24, 20, 28],      // 1: dark chromatic outline
    // Matte-black two-handled iron paellera pan
    [34, 34, 44],      // 2: pan deep shadow
    [58, 58, 72],      // 3: pan dark steel
    [90, 92, 108],     // 4: pan mid rim
    [134, 138, 158],   // 5: pan rim sheen
    // Vivid golden-yellow saffron rice
    [176, 114, 18],    // 6: rice shadow crease
    [218, 158, 28],    // 7: rice saffron mid
    [248, 202, 48],    // 8: rice vivid gold
    [255, 232, 114],   // 9: rice glossy glint
    // Plump red-orange shrimp
    [146, 30, 22],     // 10: shrimp shadow
    [214, 62, 34],     // 11: shrimp rich red
    [252, 126, 78],    // 12: shrimp glossy lit
    [255, 224, 202],   // 13: shrimp spark
    // Opened jet-black mussels with orange plump meat
    [28, 30, 44],      // 14: mussel shell dark
    [68, 76, 102],     // 15: mussel shell rim sheen
    [242, 136, 44],    // 16: mussel bright orange meat
    // Bright green peas & yellow lemon wedge
    [58, 148, 44],     // 17: green pea
    [255, 232, 68],    // 18: lemon pulp
    [255, 250, 178],   // 19: lemon pith glint
    // White steam (post-outline, opaque)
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

  function drawShrimp(cx, cy, rot, glint) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let a = 0; a <= 26; a++) {
      const u = a / 26;
      const ang = -0.6 + u * Math.PI * 1.4;
      const rr = 5.4 - u * 1.2;
      const w = 2.8 - u * 1.4;
      const lx = Math.cos(ang) * rr, ly = Math.sin(ang) * rr;
      const px = cx + lx * ca - ly * sa, py = cy + lx * sa + ly * ca;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dy) > w) continue;
          let c = dy > 1 ? 10 : (dy < -0.6 ? 12 : 11);
          if (glint && u > 0.2 && u < 0.45 && dy < -0.4) c = 13;
          setPx(px + dx, py + dy, c);
        }
      }
    }
  }

  function drawMussel(cx, cy, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
        const d = (lx / 5.4) ** 2 + (ly / 3.4) ** 2;
        if (d > 1.0) continue;
        let c = 14;
        if (d < 0.48 && ly > -1.0) c = 16; // bright orange meat!
        else if (d > 0.72 && ly < 0) c = 15;
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawPaella(t) {
    const phase = (t / N) * Math.PI * 2;
    const shineX = 14 + ((t / N) * 46);
    const cx = 38, cy = 45;
    const rx = 27.5, ry = 14.5;

    // 1. Two sturdy loop side handles sticking left & right!
    for (const side of [-1, 1]) {
      for (let a = -65; a <= 65; a += 4) {
        const ang = (a * Math.PI) / 180;
        const hx = cx + side * (26.5 + Math.cos(ang) * 5.6);
        const hy = cy + 1 + Math.sin(ang) * 5.5;
        setPx(hx, hy, a < 0 ? 5 : 2);
        setPx(hx, hy + 1, 3);
      }
    }

    // 2. Shallow wide matte-black iron paellera pan rim & body
    for (let y = Math.round(cy + 1); y <= Math.round(cy + ry + 7); y++) {
      for (let x = Math.round(cx - rx + 1); x <= Math.round(cx + rx - 1); x++) {
        const nx = (x - cx) / (rx * 0.96);
        const ny = (y - (cy + 5.6)) / ry;
        if (nx * nx + ny * ny <= 1.0) setPx(x, y, ny > 0.75 || nx > 0.5 ? 2 : 3);
      }
    }
    for (let y = Math.round(cy - ry - 1); y <= Math.round(cy + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.80) {
          setPx(x, y, (ny < -0.15 || nx < -0.25) ? 5 : (ny > 0.3 && nx > 0.3 ? 2 : 4));
        }
      }
    }

    // 3. Vivid saffron golden-yellow rice bed!
    const rrx = rx * 0.86, rry = ry * 0.83;
    for (let y = Math.round(cy - rry - 1); y <= Math.round(cy + rry + 1); y++) {
      for (let x = Math.round(cx - rrx - 1); x <= Math.round(cx + rrx + 1); x++) {
        const nx = (x - cx) / rrx, ny = (y - cy) / rry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const grain = Math.sin(x * 1.5 + Math.cos(y * 1.2)) + Math.cos(y * 1.9 - x * 0.4);
        let c = 8;
        if (d > 0.86 || grain < -0.85) c = 6;
        else if (grain < -0.15) c = 7;
        else if (grain > 0.72 && Math.abs(x - shineX) < 10) c = 9;
        setPx(x, y, c);
      }
    }

    // 4. Tiny vibrant green peas
    const peas = [[26, 43], [36, 39], [47, 43], [33, 50], [43, 49], [29, 47]];
    for (const [px, py] of peas) {
      setPx(px, py, 17); setPx(px + 1, py, 17); setPx(px, py + 1, 17);
    }

    // 5. Symmetrical black mussels & red-orange shrimp crowning the golden rice!
    drawMussel(24, 40, -0.4);
    drawMussel(52, 40, 0.4);
    drawMussel(38, 35, 0.1);
    const gl = Math.sin(phase * 2) > 0;
    drawShrimp(29, 46, -0.6, gl);
    drawShrimp(47, 46, 0.7, !gl);

    // 6. Bright sunny yellow lemon wedge right at front-center!
    const lx = cx, ly = cy + 6;
    for (let dy = -3; dy <= 4; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if (dy < -1 && Math.abs(dx) > 5) continue;
        if (dx * dx / 49 + dy * dy / 16 > 1.0) continue;
        setPx(lx + dx, ly + dy, dy > 1.5 ? 18 : 19);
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
      { bx: 25, by: 29, h: 16, off: 0.2, amp: 2.0 },
      { bx: 38, by: 25, h: 17, off: 2.4, amp: 2.2 },
      { bx: 51, by: 29, h: 15, off: 4.5, amp: 1.9 }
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
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.52 ? 20 : 21;
        if (u < 0.60 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.34 ? 21 : 20;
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
    drawPaella(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return seafood_paella_16bit;
},
function(){
const shrimp_ajillo_16bit = (() => {
  // えびのアヒージョ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 20, 16],      // 1: dark warm outline
    // Rustic brown earthenware cazuela pot
    [76, 36, 20],      // 2: pot deep shadow
    [122, 62, 34],     // 3: pot dark terracotta
    [168, 92, 50],     // 4: pot warm clay mid
    [206, 128, 76],    // 5: pot rim highlight
    // Sizzling golden bubbling olive oil
    [168, 114, 18],    // 6: oil edge shade
    [218, 162, 28],    // 7: oil golden base
    [248, 206, 56],    // 8: oil bright amber
    [255, 246, 186],   // 9: sizzling bubble highlight!
    // Plump red peeled shrimp
    [146, 28, 22],     // 10: shrimp deep shade
    [214, 58, 34],     // 11: shrimp rich red-orange
    [250, 118, 74],    // 12: shrimp glossy lit
    // Thin pale cream garlic slices & parsley specks
    [204, 178, 116],   // 13: garlic shade
    [248, 232, 182],   // 14: garlic slice bright
    [52, 138, 44],     // 15: herb parsley speck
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

  function drawShrimp(cx, cy, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let a = 0; a <= 26; a++) {
      const u = a / 26;
      const ang = -0.6 + u * Math.PI * 1.45;
      const rr = 5.2 - u * 1.2;
      const w = 2.8 - u * 1.3;
      const lx = Math.cos(ang) * rr, ly = Math.sin(ang) * rr;
      const px = cx + lx * ca - ly * sa, py = cy + lx * sa + ly * ca;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dy) > w) continue;
          setPx(px + dx, py + dy, dy > 1 ? 10 : (dy < -0.6 ? 12 : 11));
        }
      }
    }
  }

  function drawAjillo(t) {
    const phase = (t / N) * Math.PI * 2;
    const cx = 36, rimY = 39;
    const rx = 25.5, ry = 12.2;
    const botY = 60;

    // 1. Small brown earthenware cazuela body
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const hw = rx * (1.0 - 0.14 * v * v);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 4.8 + 4.8 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        if (y > botArc) continue;
        let c = 4;
        if (v > 0.78 || u > 0.54) c = 2;
        else if (u > 0.22 || v > 0.58) c = 3;
        else if (u < -0.25 && v < 0.6) c = 5;
        setPx(x, y, c);
      }
    }

    // 2. Thick clay rim collar oval
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.78) {
          setPx(x, y, (ny < -0.15 || nx < -0.25) ? 5 : (ny > 0.3 && nx > 0.3 ? 2 : 4));
        }
      }
    }

    // 3. Glowing golden bubbling olive oil pool
    const orx = rx * 0.85, ory = ry * 0.83;
    for (let y = Math.round(rimY - ory - 1); y <= Math.round(rimY + ory + 1); y++) {
      for (let x = Math.round(cx - orx - 1); x <= Math.round(cx + orx + 1); x++) {
        const nx = (x - cx) / orx, ny = (y - rimY) / ory;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const shimmer = Math.sin(nx * 7.0 + phase * 2) * Math.cos(ny * 7.0 - phase * 2);
        let c = 7;
        if (d > 0.86) c = 6;
        else if (shimmer > 0.35) c = 8;
        setPx(x, y, c);
      }
    }

    // 4. Three plump bright red peeled shrimp glistening in golden oil!
    drawShrimp(26, 37, -0.4);
    drawShrimp(45, 36, 0.9);
    drawShrimp(35, 43, 2.2);

    // 5. Thin cream sliced garlic rounds + green parsley specks
    const garlic = [[35, 33], [21, 42], [49, 43]];
    for (const [gx, gy] of garlic) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx / 9 + dy * dy / 4 <= 1.0) {
            setPx(gx + dx, gy + dy, dy > 0 ? 13 : 14);
          }
        }
      }
    }
    const herbs = [[30, 34], [42, 42], [28, 45], [47, 34]];
    for (const [hx, hy] of herbs) {
      setPx(hx, hy, 15); setPx(hx + 1, hy, 15);
    }

    // 6. Sizzling fine golden oil bubbles popping lively across oil surface!
    const bubbles = [
      [18, 38, 0.0], [32, 39, 1.1], [40, 34, 2.3],
      [52, 39, 3.4], [25, 46, 4.5], [44, 46, 5.4]
    ];
    for (const [bx, by, off] of bubbles) {
      const p = Math.sin(phase * 3 + off);
      if (p > 0.15) {
        setPx(bx, by, 9);
        if (p > 0.65) {
          setPx(bx + 1, by, 8);
          setPx(bx, by - 1, 8);
          setPx(bx - 1, by, 6);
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
      { bx: 28, by: 26, h: 16, off: 0.4, amp: 1.9 },
      { bx: 44, by: 25, h: 17, off: 2.9, amp: 2.0 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.66 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 4) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.52 ? 16 : 17;
        if (u < 0.58 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.34 ? 17 : 16;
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
    drawAjillo(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return shrimp_ajillo_16bit;
},
function(){
const roast_chicken_16bit = (() => {
  // ローストチキン　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 18, 16],      // 1: dark warm outline
    // Glossy roasted golden-amber whole chicken skin
    [82, 32, 16],      // 2: roast deepest shadow
    [136, 58, 22],     // 3: roast mahogany brown
    [186, 92, 30],     // 4: roast rich golden amber
    [224, 134, 48],    // 5: roast crispy golden
    [248, 186, 86],    // 6: roast lit sheen
    [255, 232, 168],   // 7: juicy hot fat specular glint
    // Tiny exposed drumstick bone tips
    [214, 206, 194],   // 8: bone shade
    [252, 248, 238],   // 9: bone white
    // Fresh green rosemary/parsley herb sprig garnish
    [32, 92, 34],      // 10: herb deep
    [68, 152, 50],     // 11: herb mid
    [122, 204, 78],    // 12: herb bright
    // Steam (post-outline, opaque)
    [164, 188, 220],   // 13: steam edge
    [250, 252, 255]    // 14: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawRoastChicken(t) {
    const shineU = -0.85 + ((t / N) * 1.7);
    const cx = 35, cy = 44;

    // 1. Fresh green herb sprig tucked beneath right-front flank!
    const sprig = [[46, 56], [51, 54], [56, 51], [59, 48]];
    for (let i = 0; i < sprig.length - 1; i++) {
      const [x0, y0] = sprig[i], [x1, y1] = sprig[i + 1];
      for (let s = 0; s <= 6; s++) {
        const u = s / 6;
        const px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u;
        setPx(px, py, 10);
        setPx(px - 1, py - 2, 12); setPx(px, py - 1, 11);
        setPx(px + 1, py + 1, 10); setPx(px + 2, py, 11);
      }
    }

    // 2. Plump rounded roasted chicken body dome!
    for (let y = 26; y <= 59; y++) {
      for (let x = 11; x <= 57; x++) {
        const nx = (x - cx) / 22.0;
        const ny = (y - cy) / 14.5;
        const d = nx * nx + (ny < 0 ? ny * ny * 0.9 : ny * ny * 1.15);
        if (d > 1.0) continue;
        let c = 4;
        if (ny > 0.55 || d > 0.86 || nx > 0.58) c = 2;
        else if (ny > 0.22 || nx > 0.30) c = 3;
        else if (ny < -0.15 && nx < 0.22) c = 5;
        if (nx > -0.52 && nx < 0.05 && ny > -0.68 && ny < -0.25) c = 6;
        // Moving hot glossy fat sheen across top curved breast!
        if (ny < 0.1 && Math.abs((nx * 0.8 + ny * 0.5) - shineU) < 0.16 && d < 0.82) c = 7;
        setPx(x, y, c);
      }
    }

    // 3. Tucked roasted wing on left-front flank
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const nx = dx / 8.8, ny = dy / 5.2;
        if (nx * nx + ny * ny > 1.0) continue;
        let c = ny > 0.45 ? 2 : (ny < -0.2 ? 5 : 4);
        if (ny > 0.72) c = 2;
        setPx(23 + dx, 48 + dy, c);
      }
    }

    // 4. Prominent plump front roasted drumstick thigh + clean white bone tip!
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const nx = dx / 9.8, ny = dy / 6.8;
        if (nx * nx + ny * ny > 1.0) continue;
        let c = 4;
        if (ny > 0.5 || nx > 0.55) c = 2;
        else if (ny > 0.18) c = 3;
        else if (ny < -0.2 && nx < 0.25) c = 5;
        if (Math.hypot((nx + 0.22 - shineU * 0.3), ny + 0.35) < 0.32) c = 6;
        if (Math.hypot((nx + 0.22 - shineU * 0.3), ny + 0.35) < 0.16) c = 7;
        setPx(43 + dx, 47 + dy, c);
      }
    }
    // Crisp exposed drumstick bone shaft & double-knob knuckle!
    for (let k = 0; k <= 10; k++) {
      const bx = 50 + k, by = 46 - Math.round(k * 0.3);
      setPx(bx, by, 9);
      setPx(bx, by + 1, 8);
      if (k >= 9) {
        setPx(bx, by - 1, 9);
        setPx(bx + 1, by - 1, 9);
        setPx(bx + 1, by + 2, 8);
        setPx(bx, by + 2, 8);
      }
    }

    // Back peeking drumstick bone knob
    for (let k = 0; k <= 6; k++) {
      setPx(49 + k, 35 - Math.round(k * 0.2), 9);
      setPx(49 + k, 36 - Math.round(k * 0.2), 8);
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
      { bx: 27, by: 26, h: 19, off: 0.2, amp: 2.2 },
      { bx: 42, by: 25, h: 18, off: 3.1, amp: 2.0 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 4) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.52 ? 13 : 14;
        if (u < 0.60 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.34 ? 14 : 13;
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
    drawRoastChicken(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return roast_chicken_16bit;
},
function(){
const tbone_steak_16bit = (() => {
  // Tボーンステーキ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [36, 16, 18],      // 1: dark warm outline
    // Seared juicy steak crust & diamond grill marks
    [52, 20, 16],      // 2: grill char deepest
    [94, 36, 26],      // 3: steak dark sear side
    [138, 54, 36],     // 4: steak rich brown-red mid
    [178, 76, 48],     // 5: steak warm lit sear
    [214, 114, 72],    // 6: juicy rim sheen
    // Iconic crisp white T-shaped bone!
    [174, 164, 152],   // 7: bone shade
    [228, 222, 208],   // 8: bone mid
    [255, 252, 244],   // 9: bone bright white
    // Melting square pat of golden butter
    [206, 162, 42],    // 10: butter shade
    [244, 214, 86],    // 11: butter mid yellow
    [255, 244, 164],   // 12: butter bright top
    [255, 255, 228],   // 13: butter specular
    // Steam (post-outline, opaque)
    [164, 188, 220],   // 14: steam edge
    [250, 252, 255]    // 15: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function inSteakShape(nx, ny) {
    // Classic wide T-bone silhouette: broad flat top cap, rounded bottom lobe!
    const topFlat = ny < -0.15 ? 0.92 : 1.0 - 0.14 * Math.pow(ny + 0.15, 2);
    const waist = 1.0 - 0.16 * Math.exp(-Math.pow((ny - 0.1) / 0.35, 2)) * (nx > 0 ? 0.6 : 1.0);
    const d = (nx / (topFlat * waist)) ** 2 + (ny / 0.88) ** 2;
    return d <= 1.0;
  }

  function drawTBone(t) {
    const phase = (t / N) * Math.PI * 2;
    const melt = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);
    const cx = 36, cy = 40;
    const rx = 25.5, ry = 16.0;
    const thick = 10;

    // 1. Thick juicy seared meat side wall!
    for (let y = 26; y <= 63; y++) {
      for (let x = 9; x <= 63; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - (cy + thick)) / ry;
        if (!inSteakShape(nx, ny)) continue;
        // Fill straight upward to top face
        for (let k = 0; k <= thick; k++) {
          const c = k <= 2 || nx > 0.5 ? 2 : (k < 6 ? 3 : 4);
          setPx(x, y - k, c);
        }
      }
    }

    // 2. Top seared steak surface with crisp diagonal diamond grill marks!
    for (let y = 24; y <= 56; y++) {
      for (let x = 9; x <= 63; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        if (!inSteakShape(nx, ny)) continue;

        const g1 = Math.abs(Math.sin((x + y * 1.35) * 0.48));
        const g2 = Math.abs(Math.sin((x - y * 1.35) * 0.48));
        const isSear = g1 < 0.16 || g2 < 0.16;

        let c = 4;
        if (ny > 0.55 || nx > 0.65) c = 3;
        else if (ny < -0.2 && nx < 0.35) c = 5;
        if (isSear) c = 2;
        else if (Math.abs(nx + 0.25) < 0.2 && ny < -0.15) c = 6;
        setPx(x, y, c);
      }
    }

    // 3. Unmistakable crisp bright white T-shaped bone dividing strip & tenderloin!
    for (let y = 25; y <= 54; y++) {
      for (let x = 10; x <= 62; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        if (!inSteakShape(nx, ny)) continue;
        // Horizontal T top crossbar near back edge + vertical stem down center
        const isTopBar = ny > -0.78 && ny < -0.52 && Math.abs(nx) < 0.68;
        const isStem = ny >= -0.60 && ny < 0.78 && Math.abs(nx + 0.04) < 0.11;
        if (isTopBar || isStem) {
          let c = 9;
          if (ny > 0.65 || nx > 0.04 && isStem) c = 7;
          else if (ny > -0.58 && isTopBar) c = 8;
          setPx(x, y, c);
        }
      }
    }

    // 4. Melting golden butter pat gently perched on the left seared steak side!
    const bx = 25, by = 37 + melt * 1.2;
    const bh = Math.round(4 - melt * 1.0);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.abs(dx) + Math.abs(dy) * 1.4 > 5.8) continue;
        for (let h = 1; h <= bh; h++) setPx(bx + dx, by + dy + h, dx > 1 ? 10 : 11);
        setPx(bx + dx, by + dy, (dx < 0 && dy < 0) ? 13 : 12);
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
      { bx: 24, by: 23, h: 17, off: 0.0, amp: 2.0 },
      { bx: 44, by: 22, h: 16, off: 2.9, amp: 1.9 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.68 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 4) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.52 ? 14 : 15;
        if (u < 0.60 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.34 ? 15 : 14;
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
    drawTBone(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return tbone_steak_16bit;
},
function(){
const cheese_fondue_16bit = (() => {
  // チーズフォンデュ　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [36, 16, 22],      // 1: dark warm outline
    // Glossy vivid crimson-red enamel fondue pot (caquelon)
    [88, 16, 22],      // 2: pot deep shadow
    [144, 24, 28],     // 3: pot dark red
    [198, 40, 38],     // 4: pot vivid red
    [234, 82, 70],     // 5: pot lit red rim
    [255, 198, 190],   // 6: pot enamel specular
    // Molten golden-yellow stretchy cheese
    [192, 134, 18],    // 7: cheese shade
    [232, 178, 30],    // 8: cheese rich molten gold
    [252, 214, 58],    // 9: cheese bright
    [255, 242, 146],   // 10: cheese glossy sheen
    // Long steel fondue fork
    [102, 114, 138],   // 11: fork shadow
    [186, 198, 218],   // 12: fork mid silver
    [244, 248, 255],   // 13: fork highlight
    // Toasted golden bread cube skewered on fork
    [138, 78, 30],     // 14: bread crust
    [214, 158, 78],    // 15: bread crumb
    [246, 208, 130]    // 16: bread lit
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawFondue(t) {
    const phase = (t / N) * Math.PI * 2;
    const lift = Math.pow(0.5 + 0.5 * Math.sin(phase - Math.PI / 2), 1.1);
    const cx = 34, rimY = 42;
    const rx = 24.0, ry = 9.5;
    const botY = 64;

    // 1. Short stubby red ceramic pot handle extending left
    for (let k = 0; k <= 12; k++) {
      const hx = 12 - k;
      const hy = 46 - Math.round(k * 0.25);
      setPx(hx, hy - 2, 5);
      setPx(hx, hy - 1, 4);
      setPx(hx, hy, 4);
      setPx(hx, hy + 1, 3);
      setPx(hx, hy + 2, 2);
    }

    // 2. Round glossy red fondue pot body
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2)));
      const hw = Math.max(12.0, rx * (0.48 + 0.52 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 4.0 + 4.0 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        let c = 4;
        if (v > 0.80 || u > 0.55) c = 2;
        else if (u > 0.20 || v > 0.58) c = 3;
        else if (u < -0.25) c = 5;
        if (u > -0.68 && u < -0.52 && v > 0.16 && v < 0.72) c = 6;
        setPx(x, y, c);
      }
    }

    // 3. Red enamel rim oval
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.80) {
          setPx(x, y, (ny < -0.15 || nx < -0.25) ? 6 : (ny > 0.3 && nx > 0.3 ? 2 : 5));
        }
      }
    }

    // 4. Molten brimming golden-yellow cheese pool!
    const crx = rx * 0.86, cry = ry * 0.83;
    for (let y = Math.round(rimY - cry - 1); y <= Math.round(rimY + cry + 1); y++) {
      for (let x = Math.round(cx - crx - 1); x <= Math.round(cx + crx + 1); x++) {
        const nx = (x - cx) / crx, ny = (y - rimY) / cry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 9;
        if (d > 0.85) c = 7;
        else if (ny > 0.3 || nx > 0.45) c = 8;
        else if (Math.hypot(nx + 0.3, ny + 0.2) < 0.32) c = 10;
        setPx(x, y, c);
      }
    }

    // 5. Stretchy golden cheese strand pulling from pool surface up to bobbing bread cube!
    const breadX = cx + 2;
    const breadY = 23 - Math.round(lift * 6.5);
    const poolTopY = rimY;
    for (let y = breadY + 4; y <= poolTopY + 1; y++) {
      const f = (y - (breadY + 4)) / Math.max(1, poolTopY - (breadY + 4)); // 0 bread .. 1 pool
      const pin = 1.0 - lift * 0.45;
      const w = (1.1 + 2.6 * Math.pow(Math.abs(f - 0.5) * 2.0, 2.2)) * pin;
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) > w) continue;
        setPx(breadX + dx, y, dx > 0.5 ? 7 : (dx < -0.5 ? 10 : 9));
      }
    }

    // 6. Toasted golden bread cube skewered on fork tip + melted cheese coat!
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (Math.abs(dx) > 5 && Math.abs(dy) > 4) continue;
        let c = 15;
        if (dy > 3 || dx > 4) c = 14;
        else if (dx < -2 && dy < -1) c = 16;
        // Gooey melted cheese blanketing lower half of bread cube!
        if (dy > 0.5 + Math.sin(dx * 0.8) * 1.2) {
          c = dy > 3 ? 8 : (dx < 0 ? 10 : 9);
        }
        setPx(breadX + dx, breadY + dy, c);
      }
    }

    // 7. Sleek long diagonal silver fondue fork angling cleanly up-right!
    for (let s = 0; s <= 32; s++) {
      const fx = breadX + 3 + s * 0.68;
      const fy = breadY - 2 - s * 0.52;
      if (fx > S - 5 || fy < 4) break;
      setPx(fx, fy, 13);
      setPx(fx, fy + 1, 12);
      setPx(fx + 1, fy + 1, 11);
      // Dark rounded fork handle knob at end
      if (s > 24) {
        setPx(fx, fy - 1, 3);
        setPx(fx, fy, 4);
        setPx(fx, fy + 1, 2);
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
    drawFondue(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return cheese_fondue_16bit;
},
function(){
const salmon_carpaccio_16bit = (() => {
  // サーモンカルパッチョ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 20, 20],      // 1: dark warm outline
    // Translucent coral-orange salmon slices with delicate creamy fat marbling
    [152, 52, 36],     // 2: salmon deep edge overlap shadow
    [206, 86, 56],     // 3: salmon rich shade
    [240, 118, 78],    // 4: salmon vivid coral-orange
    [254, 158, 114],   // 5: salmon lit flesh
    [255, 224, 206],   // 6: delicate white fat marbling stripe
    // Fresh vivid green herb/dill leaves
    [34, 98, 36],      // 7: herb dark
    [76, 168, 56],     // 8: herb rich green
    [142, 224, 98],    // 9: herb bright
    // Golden glistening olive oil droplets
    [232, 186, 46],    // 10: oil drop gold
    [255, 248, 198]    // 11: shimmering oil highlight spark!
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawPetal(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -Math.ceil(ry) - 2; dy <= Math.ceil(ry) + 2; dy++) {
      for (let dx = -Math.ceil(rx) - 2; dx <= Math.ceil(rx) + 2; dx++) {
        const lx = (dx * ca + dy * sa) / rx;
        const ly = (-dx * sa + dy * ca) / ry;
        const d = lx * lx + ly * ly;
        if (d > 1.0) continue;
        // Delicate curved salmon fat marbling stripes
        const stripe = Math.sin(lx * 7.5 + ly * 1.4);
        let c = 4;
        if (d > 0.84) c = 2;
        else if (stripe > 0.72) c = 6;
        else if (ly > 0.35 || lx > 0.45) c = 3;
        else if (ly < -0.2 && lx < 0.25) c = 5;
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawCarpaccio(t) {
    const phase = (t / N) * Math.PI * 2;
    const cx = 36, cy = 38;

    // 1. Overlapping rosette flower of 8 thin coral-orange salmon slices!
    const count = 8;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + 0.2;
      const px = cx + Math.cos(ang) * 14.8;
      const py = cy + Math.sin(ang) * 11.2;
      drawPetal(px, py, 11.8, 7.6, ang + 0.35);
    }

    // 2. Inner ring of 4 salmon petals forming lush rose center
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + 0.6;
      const px = cx + Math.cos(ang) * 6.5;
      const py = cy + Math.sin(ang) * 4.8;
      drawPetal(px, py, 8.2, 5.4, ang + 0.4);
    }

    // 3. Fresh green herb sprig garnish clustered right in center & sides!
    const herbs = [
      [cx, cy], [cx - 4, cy - 2], [cx + 4, cy + 2],
      [cx + 12, cy - 9], [cx - 13, cy + 8]
    ];
    for (const [hx, hy] of herbs) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.abs(dx) / 3 + Math.abs(dy) / 2 > 1.05) continue;
          setPx(hx + dx, hy + dy, dy > 0 ? 7 : (dx < 0 ? 9 : 8));
        }
      }
    }

    // 4. Shimmering golden olive oil droplets twinkling sequentially around the rosette!
    const drops = [
      [20, 29], [34, 21], [50, 27], [55, 41],
      [42, 52], [24, 50], [16, 39], [32, 34]
    ];
    const active = (t / N) * drops.length;
    for (let i = 0; i < drops.length; i++) {
      const [dx, dy] = drops[i];
      let diff = Math.abs(active - i);
      diff = Math.min(diff, drops.length - diff);
      setPx(dx, dy, 10);
      setPx(dx + 1, dy + 1, 10);
      if (diff < 1.2) {
        setPx(dx, dy, 11);
        if (diff < 0.55) {
          setPx(dx - 1, dy, 11); setPx(dx + 1, dy, 11);
          setPx(dx, dy - 1, 11); setPx(dx, dy + 1, 11);
        }
      }
    }
    void phase;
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
    drawCarpaccio(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return salmon_carpaccio_16bit;
},
function(){
const fish_and_chips_16bit = (() => {
  // フィッシュアンドチップス　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 22, 16],      // 1: dark warm outline
    // Crispy golden beer-battered fried white fish fillet
    [104, 52, 16],     // 2: batter deep shadow
    [156, 86, 24],     // 3: batter rich amber
    [206, 134, 38],    // 4: batter golden mid
    [240, 182, 68],    // 5: batter crispy lit
    [255, 226, 128],   // 6: crisp flaky glint
    // Thick-cut golden french fries (chips)
    [164, 108, 24],    // 7: fry shade
    [226, 168, 46],    // 8: fry mid yellow
    [252, 214, 86],    // 9: fry bright gold
    // Fresh bright yellow lemon wedge
    [214, 174, 24],    // 10: lemon rind shade
    [250, 222, 54],    // 11: lemon bright rind/pulp
    [255, 248, 168],   // 12: lemon pith glint
    // Steam (post-outline, opaque)
    [164, 188, 220],   // 13: steam edge
    [250, 252, 255]    // 14: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawFry(x0, y0, x1, y1, w) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    for (let s = 0; s <= Math.ceil(len); s++) {
      const px = x0 + ux * s, py = y0 + uy * s;
      for (let t = -w; t <= w; t += 0.5) {
        let c = t > w * 0.4 ? 7 : (t < -w * 0.35 ? 9 : 8);
        if (s === 0 || s === Math.ceil(len)) c = 7;
        setPx(px + nx * t, py + ny * t, c);
      }
    }
  }

  function drawFishAndChips(t) {
    const shineX = 14 + ((t / N) * 44);

    drawFry(11, 51, 31, 41, 2.4);
    drawFry(14, 57, 36, 46, 2.5);
    drawFry(22, 60, 44, 49, 2.5);
    drawFry(32, 61, 54, 47, 2.4);
    drawFry(16, 45, 36, 36, 2.3);

    // Classic plump tapered fried fish fillet with organic crispy batter bumps!
    const fcx = 35, fcy = 37;
    const ca = Math.cos(-0.28), sa = Math.sin(-0.28);
    for (let y = 18; y <= 55; y++) {
      for (let x = 8; x <= 64; x++) {
        const dx = x - fcx, dy = y - fcy;
        const u = (dx * ca + dy * sa) / 25.0;
        const v = (-dx * sa + dy * ca) / 11.2;
        // Organic fish-fillet teardrop taper (wider left head, gently rounded tail right!)
        const taper = 0.54 + 0.48 * Math.sqrt(Math.max(0, 1 - Math.pow((u + 0.15) / 1.15, 2)));
        const bump = 0.06 * Math.sin(u * 6.0 + v * 4.0) + 0.04 * Math.cos(u * 13.0 - v * 7.0);
        if (Math.abs(u) > 1.0 + bump * 0.4 || Math.abs(v) > taper + bump) continue;

        const flake = Math.sin(x * 0.72 + Math.cos(y * 0.65) * 1.8) * Math.cos(y * 0.75 - Math.sin(x * 0.55) * 1.2);
        let c = 4;
        if (v > taper * 0.52 || u > 0.75) c = 2;
        else if (v > taper * 0.18 || flake < -0.52) c = 3;
        else if (flake > 0.34 && v < 0.25) c = 5;
        if (Math.abs(x - shineX) < 3.2 && flake > 0.18 && v < 0.08) c = 6;
        setPx(x, y, c);
      }
    }

    const lx = 54, ly = 54;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 8.0 || dy < -0.5 * dx - 1.5) continue;
        let c = 11;
        if (d > 6.3) c = dy > 2 ? 10 : 11;
        else if (d < 5.5 && Math.abs(Math.sin(Math.atan2(dy, dx) * 3.0)) < 0.22) c = 12;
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
      { bx: 24, by: 25, h: 16, off: 0.3, amp: 1.9 },
      { bx: 40, by: 22, h: 16, off: 2.9, amp: 1.8 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.66 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 4) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.52 ? 13 : 14;
        if (u < 0.58 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.32 ? 14 : 13;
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
    drawFishAndChips(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return fish_and_chips_16bit;
},
function(){
const carbonara_pasta_16bit = (() => {
  // カルボナーラ　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 22, 32],      // 1: dark chromatic outline
    // Deep indigo-slate shallow pasta dish (makes creamy pale pasta POP cleanly!)
    [34, 42, 68],      // 2: dish deep shadow
    [54, 66, 102],     // 3: dish mid slate-blue
    [88, 106, 152],    // 4: dish rim highlight
    [138, 156, 200],   // 5: dish specular arc
    // Thick cream-coated carbonara pasta strands
    [176, 152, 94],    // 6: sauce deep crease shadow
    [220, 198, 128],   // 7: sauce warm cream-yellow
    [248, 232, 168],   // 8: pasta lit cream
    [255, 250, 222],   // 9: glossy cream sheen
    // Crispy diced pink-brown bacon cubes & cracked black pepper
    [116, 42, 34],     // 10: bacon dark sear
    [186, 76, 62],     // 11: bacon warm pink-red
    [244, 158, 140],   // 12: bacon fat highlight
    [38, 30, 32],      // 13: black pepper speck
    // Central glossy round raw egg yolk!
    [214, 124, 14],    // 14: yolk shadow
    [248, 178, 22],    // 15: yolk rich gold
    [255, 222, 68],    // 16: yolk bright
    [255, 250, 206],   // 17: yolk glossy glint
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

  function drawCarbonara(t) {
    const phase = (t / N) * Math.PI * 2;
    const jiggle = Math.sin(phase * 2) * 0.7;
    const cx = 37, cy = 44;
    const rx = 29.5, ry = 16.0;

    // 1. Sleek dark slate-blue shallow pasta plate
    for (let y = Math.round(cy + 2); y <= Math.round(cy + ry + 5); y++) {
      for (let x = Math.round(cx - rx + 1); x <= Math.round(cx + rx - 1); x++) {
        const nx = (x - cx) / (rx * 0.96), ny = (y - (cy + 4.4)) / ry;
        if (nx * nx + ny * ny <= 1.0) setPx(x, y, ny > 0.7 || nx > 0.45 ? 2 : 3);
      }
    }
    for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 3;
        if (d > 0.85) c = (ny < 0.0 || nx < -0.25) ? 5 : 4;
        else if (d > 0.74) c = 2;
        setPx(x, y, c);
      }
    }

    // 2. Plump twirled nest of thick creamy carbonara noodles!
    for (let y = 26; y <= 55; y++) {
      for (let x = 14; x <= 60; x++) {
        const nx = (x - cx) / 22.0, ny = (y - (cy - 2)) / 13.5;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const swirl = Math.sin(Math.sqrt(d) * 18.0 + Math.atan2(ny, nx) * 2.0);
        let c = 7;
        if (d > 0.88 || swirl < -0.58) c = 6;
        else if (swirl > 0.48 && ny < 0.25) c = 9;
        else if (swirl > -0.05) c = 8;
        setPx(x, y, c);
      }
    }

    // 3. Crispy diced pink-brown bacon cubes tucked cleanly into pasta
    const bacons = [
      [23, 39], [48, 37], [28, 49], [45, 48], [32, 31], [43, 31]
    ];
    for (const [bx, by] of bacons) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          setPx(bx + dx, by + dy, dy === 2 || dx === 2 ? 10 : (dx === -2 && dy === -2 ? 12 : 11));
        }
      }
    }

    // 4. Coarsely cracked dark black pepper specks scattered across creamy pasta
    const pep = [
      [20, 44], [26, 35], [31, 45], [44, 43], [52, 42],
      [39, 51], [29, 32], [49, 45], [34, 48], [41, 35]
    ];
    for (const [px, py] of pep) setPx(px, py, 13);

    // 5. Glossy plump golden round raw egg yolk jiggling gently in center!
    const yx = cx, yy = cy - 4 + jiggle * 0.65;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const nx = dx / 8.0, ny = dy / (5.8 - jiggle * 0.2);
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 15;
        if (d > 0.84 || ny > 0.45) c = 14;
        else if (ny < -0.1 && nx < 0.2) c = 16;
        if (Math.hypot((nx + 0.34) * 1.1, (ny + 0.30) * 1.2) < 0.28) c = 17;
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
      { bx: 28, by: 25, h: 16, off: 0.2, amp: 1.9 },
      { bx: 44, by: 24, h: 16, off: 3.1, amp: 1.8 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.66 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 4) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.52 ? 18 : 19;
        if (u < 0.58 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.34 ? 19 : 18;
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
    drawCarbonara(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return carbonara_pasta_16bit;
},
function(){
const margherita_pizza_16bit = (() => {
  // マルゲリータピザ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 20, 16],      // 1: dark warm outline
    // Golden wood-fired puffy cornicione crust
    [88, 42, 18],      // 2: wood-fire char spot / bottom shade
    [146, 76, 28],     // 3: crust rich brown
    [198, 122, 48],    // 4: crust golden mid
    [234, 170, 82],    // 5: crust puffy lit
    [252, 214, 134],   // 6: crust highlight
    // Rich vivid red tomato sauce
    [138, 22, 18],     // 7: sauce shade
    [206, 40, 28],     // 8: sauce vivid tomato red
    [236, 72, 46],     // 9: sauce bright lit
    // Melted pure-white round mozzarella cheese puddles
    [196, 198, 208],   // 10: cheese cool shade
    [244, 240, 228],   // 11: cheese warm white
    [255, 255, 248],   // 12: cheese glossy glint
    // Fresh emerald green basil leaves
    [28, 92, 34],      // 13: basil dark
    [66, 158, 52],     // 14: basil vivid green
    [122, 212, 82],    // 15: basil lit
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

  function drawPizza(t) {
    const shineX = 14 + ((t / N) * 44);
    const cx = 36, cy = 44;
    const rx = 29.0, ry = 16.5;

    // 1. Thick crispy bottom rim depth of round wood-fired pizza (no plate!)
    for (let y = Math.round(cy + 1); y <= Math.round(cy + ry + 5); y++) {
      for (let x = Math.round(cx - rx + 1); x <= Math.round(cx + rx - 1); x++) {
        const nx = (x - cx) / rx, ny = (y - (cy + 4.2)) / ry;
        if (nx * nx + ny * ny <= 1.0) setPx(x, y, (ny > 0.72 || nx > 0.5) ? 2 : 3);
      }
    }

    // 2. Puffy blistered golden cornicione outer crust ring!
    for (let y = Math.round(cy - ry - 1); y <= Math.round(cy + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const ang = Math.atan2(ny, nx);
        const puff = 0.03 * Math.sin(ang * 10.0);
        const d = Math.hypot(nx, ny);
        if (d > 1.0 + puff) continue;
        if (d > 0.78) {
          const blister = Math.sin(ang * 7.0 + d * 18.0);
          let c = 4;
          if (ny > 0.35 || nx > 0.52) c = blister > 0.55 ? 2 : 3;
          else if (blister > 0.68) c = 2;
          else if (ny < -0.15 && nx < 0.25) c = d < 0.90 ? 6 : 5;
          else c = 5;
          setPx(x, y, c);
        }
      }
    }

    // 3. Vibrant crushed red tomato sauce base
    const srx = rx * 0.80, sry = ry * 0.79;
    for (let y = Math.round(cy - sry - 1); y <= Math.round(cy + sry + 1); y++) {
      for (let x = Math.round(cx - srx - 1); x <= Math.round(cx + srx + 1); x++) {
        const nx = (x - cx) / srx, ny = (y - cy) / sry;
        if (nx * nx + ny * ny > 1.0) continue;
        const swirl = Math.sin(nx * 6.0 + ny * 5.0);
        setPx(x, y, nx * nx + ny * ny > 0.86 ? 7 : (swirl > 0.35 ? 9 : 8));
      }
    }

    // 4. Plump round melted pure-white mozzarella cheese medallions!
    const mozz = [
      [cx - 11, cy - 4, 6.2, 4.0],
      [cx + 10, cy - 5, 6.0, 3.8],
      [cx - 12, cy + 5, 5.8, 3.6],
      [cx + 10, cy + 5, 6.0, 3.7],
      [cx,      cy,     6.5, 4.1]
    ];
    for (const [mx, my, mrx, mry] of mozz) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          const lx = dx / mrx, ly = dy / mry;
          const d = lx * lx + ly * ly;
          if (d > 1.0) continue;
          let c = 11;
          if (d > 0.82 && ly > 0) c = 10;
          else if (Math.abs(mx + dx - shineX) < 3.0 && ly < 0.2) c = 12;
          else if (ly < -0.25 && lx < 0.25) c = 12;
          setPx(mx + dx, my + dy, c);
        }
      }
    }

    // 5. Crisp emerald fresh basil leaves crowning the margherita!
    const basil = [
      [cx - 2, cy - 1, -0.3], [cx + 2, cy + 2, 0.5],
      [cx - 9, cy + 1, 0.2], [cx + 10, cy, -0.4], [cx, cy - 8, 0.1]
    ];
    for (const [bx, by, rot] of basil) {
      const ca = Math.cos(rot), sa = Math.sin(rot);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const lx = (dx * ca + dy * sa) / 3.8;
          const ly = (-dx * sa + dy * ca) / 2.2;
          if (lx * lx + ly * ly > 1.0) continue;
          setPx(bx + dx, by + dy, ly > 0.35 ? 13 : (lx < -0.15 ? 15 : 14));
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
      { bx: 28, by: 26, h: 16, off: 0.2, amp: 2.0 },
      { bx: 43, by: 25, h: 16, off: 2.8, amp: 1.9 }
    ];
    for (const w of wisps) {
      const shift = ((t + Math.round(w.off * 8)) % N) / N;
      const sy = w.by - Math.round(shift * 2);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.66 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 4) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.5 - phase + w.off) * w.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.52 ? 16 : 17;
        if (u < 0.58 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.34 ? 17 : 16;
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
    drawPizza(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return margherita_pizza_16bit;
}
]);
