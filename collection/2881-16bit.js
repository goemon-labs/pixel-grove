window.pixelBatch("2881-16bit",[
function(){
const aromadiffuser_16bit = (() => {
  // アロマディフューザー　12fps・48コマ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 28, 46],     // 1: dark plum-slate outline
    // Frosted white glass teardrop body tinted with soft pink inner glow
    [164, 174, 198],  // 2: frosted cool shadow rim
    [216, 222, 238],  // 3: frosted off-white mid
    [244, 246, 252],  // 4: crisp white dome
    [255, 255, 255],  // 5: pure white gleam / mist crest
    [218, 152, 182],  // 6: soft pink outer glow tint
    [250, 182, 210],  // 7: sakura pink luminous glow
    [255, 216, 232],  // 8: bright pale pink core
    // Slim warm wood ring base
    [114, 66, 36],    // 9: base dark
    [176, 114, 60],   // 10: base mid
    [224, 162, 98],   // 11: base highlight
    [186, 204, 226],  // 12: mist cool shadow
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    const glow = 0.55 + 0.45 * Math.sin(ph);
    const cx = 33.5;

    // 1. Slim wooden base ring under teardrop diffuser
    for (let y = 52; y <= 59; y++) {
      for (let x = 19; x <= 48; x++) {
        const nx = (x - cx) / 14.2;
        const ny = (y - 56.5) / 3.4;
        if (Math.abs(nx) <= 1.0 && (y < 56 || nx * nx + ny * ny <= 1.0)) {
          let c = 10;
          if (nx < -0.35 && y < 57) c = 11;
          else if (nx > 0.35 || y >= 58) c = 9;
          setPx(x, y, c);
        }
      }
    }

    // 2. White frosted glass teardrop body softly glowing pale pink inside!
    const yTop = 21.0, yBot = 54.0;
    for (let y = yTop; y <= yBot; y++) {
      const u = (y - yTop) / (yBot - yTop); // 0 = narrow spout tip -> 1 = plump base
      // Classic organic teardrop silhouette curve
      const hw = u < 0.08 ? 2.8 + u * 20.0 :
                 Math.sin(Math.pow(u, 0.72) * Math.PI * 0.86) * 18.0 + (1 - u) * 0.8;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / Math.max(1, hw);
        if (Math.abs(nx) > 1.0) continue;

        // Luminous sakura-pink internal gradient pulsing with breath!
        const distGlow = Math.hypot(nx * 0.95, (u - 0.62) * 1.35);
        const pinkLevel = (1.0 - distGlow) * glow;

        let c = 3;
        if (nx > 0.68 || u > 0.93) c = pinkLevel > 0.35 ? 6 : 2;
        else if (pinkLevel > 0.56) c = 8;
        else if (pinkLevel > 0.32) c = 7;
        else if (pinkLevel > 0.14) c = 6;
        else if (nx < -0.25 && u < 0.72) c = 4;
        else if (nx > 0.42) c = 2;

        // Frosted glass crisp upper-left curved specular highlight
        if (u > 0.25 && u < 0.72 && Math.abs(nx + 0.52) < 0.16) c = 5;
        // Subtle tiny mist nozzle rim shadow at top spout
        if (u < 0.04) c = nx < 0 ? 4 : 2;

        setPx(x, y, c);
      }
    }
    // Small dark mist outlet orifice hole on very tip
    setPx(cx - 1, yTop, 2);
    setPx(cx, yTop, 1);
    setPx(cx + 1, yTop, 2);
    // Tiny subtle power dot near lower center
    setPx(cx, 50, glow > 0.6 ? 5 : 7);

    // 3. Delicate fine white mist stream rising softly upward and fading cleanly!
    const puffs = 5;
    for (let p = 0; p < puffs; p++) {
      const u = ((t / N) + p / puffs) % 1.0;
      const my = yTop - 2.0 - u * 16.5;
      const mx = cx + Math.sin(u * 5.2 + ph) * (1.2 + u * 3.8);
      const rad = u < 0.25 ? 1.4 + u * 4.5 : (1.0 - u) * 3.8 + 0.9;
      if (rad < 0.9) continue;
      for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
        for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
          if (dx * dx + dy * dy <= rad * rad) {
            setPx(mx + dx, my + dy, (dx + dy > 0.8) ? 12 : 5);
          }
        }
      }
    }

    // Crisp 4-connected dark outline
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
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return aromadiffuser_16bit;
},
function(){
const espressomachine_16bit = (() => {
  // エスプレッソマシン　12fps・48コマ
  const S = 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 30],     // 1: dark outline
    // Brushed stainless steel silver
    [82, 94, 118],    // 2: silver deep shadow
    [136, 152, 178],  // 3: silver mid
    [194, 210, 232],  // 4: silver bright
    [244, 250, 255],  // 5: silver specular gleam
    // Matte black chassis accents & portafilter grip
    [34, 38, 50],     // 6: black deep
    [58, 64, 82],     // 7: black mid
    [90, 98, 120],    // 8: black highlight
    // Glowing green power lamp
    [22, 134, 58],    // 9: green lamp dim
    [68, 228, 108],   // 10: green lamp bright
    [198, 255, 210],  // 11: green lamp hot core
    // Rich dark espresso coffee drips
    [56, 26, 16],     // 12: espresso deep
    [108, 56, 30],    // 13: espresso crema highlight
    [214, 166, 98],   // 14: gauge cream face
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function fillRect(x0, y0, x1, y1, c) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) setPx(x, y, c);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // 1. Rear vertical espresso machine body tower (silver + black side)
    fillRect(20, 12, 54, 55, 6);
    for (let y = 12; y <= 55; y++) {
      setPx(20, y, 7);
      setPx(54, y, 6);
    }
    // Right perspective stainless side panel
    for (let y = 11; y <= 53; y++) {
      for (let d = 1; d <= 6; d++) {
        setPx(54 + d, y - Math.round(d * 0.4), d > 4 ? 2 : 3);
      }
    }
    // Top stainless cup-warmer rail plate (empty!)
    for (let d = 0; d <= 6; d++) {
      for (let x = 20 + d; x <= 54 + d; x++) {
        setPx(x, 12 - Math.round(d * 0.4), d === 0 || d === 6 ? 5 : 4);
      }
    }

    // 2. Front overhanging upper control head (gleaming silver brushed face!)
    fillRect(16, 12, 55, 29, 4);
    for (let x = 16; x <= 55; x++) {
      setPx(x, 12, 5);
      setPx(x, 13, 5);
      setPx(x, 28, 2);
      setPx(x, 29, 2);
    }
    for (let y = 12; y <= 29; y++) {
      setPx(16, y, 5);
      setPx(55, y, 2);
    }
    // Brushed metallic vertical sheen stripe on front control panel
    for (let y = 14; y <= 27; y++) {
      setPx(20, y, 5); setPx(21, y, 5);
      setPx(49, y, 3); setPx(50, y, 3);
    }

    // Center analog round pressure dial gauge (no text!)
    const gcx = 35.5, gcy = 20.5;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.2) setPx(gcx + dx, gcy + dy, d > 3.8 ? 2 : (d < 3.6 ? 14 : 6));
      }
    }
    // Tiny gauge needle twitching slightly!
    const ang = -2.1 + Math.sin(ph) * 0.25;
    for (let r = 0; r <= 3; r++) setPx(gcx + Math.cos(ang) * r, gcy + Math.sin(ang) * r, 1);

    // Left buttons & glowing GREEN status lamp!
    const lampOn = 0.5 + 0.5 * Math.sin(ph * 2);
    fillRect(22, 19, 25, 22, lampOn > 0.35 ? 10 : 9);
    if (lampOn > 0.55) {
      setPx(23, 20, 11);
      setPx(24, 20, 11);
      setPx(23, 21, 10);
    }
    setPx(22, 18, 1); setPx(25, 18, 1);

    // Right silver steam dial knob
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 9.5) setPx(47 + dx, 20 + dy, dx + dy < -1 ? 8 : 6);
      }
    }

    // 3. Recessed dark brew bay (between upper head and lower drip tray!)
    fillRect(20, 30, 52, 51, 6);
    // Vertical brushed steel backplate reflection inside brew bay
    for (let y = 30; y <= 50; y++) {
      for (let x = 26; x <= 46; x++) {
        setPx(x, y, x < 34 ? 3 : 2);
      }
      setPx(29, y, 4);
    }

    // 4. Chrome grouphead + dual brew spouts + angled black portafilter handle!
    fillRect(29, 29, 42, 34, 3);
    for (let x = 29; x <= 42; x++) {
      setPx(x, 29, 2);
      setPx(x, 30, 5);
      setPx(x, 34, 2);
    }
    // Dual extraction spouts under grouphead
    fillRect(32, 35, 34, 37, 2);
    fillRect(37, 35, 39, 37, 2);
    setPx(32, 35, 4); setPx(37, 35, 4);
    // Chunky black extraction handle extending left-front diagonally!
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      const hx = 29.0 - u * 18.0;
      const hy = 31.5 + u * 4.2;
      const r = u > 0.3 ? 2.4 : 1.7;
      for (let dy = -r; dy <= r; dy += 0.5) {
        setPx(hx, hy + dy, dy < -0.5 ? 8 : (dy > 0.8 ? 6 : 7));
      }
    }
    // Silver end cap on portafilter handle
    for (let dy = -2; dy <= 2; dy++) setPx(10, 36 + dy, dy < 0 ? 5 : 3);

    // 5. Gleaming silver perforated drip tray base at bottom!
    // Right perspective depth of tray
    for (let d = 1; d <= 6; d++) {
      for (let y = 51; y <= 59; y++) {
        setPx(55 + d, y - Math.round(d * 0.4), d > 4 ? 2 : 3);
      }
    }
    // Top stainless slotted grate surface
    for (let x = 16; x <= 55; x++) {
      for (let y = 50; y <= 53; y++) {
        const slot = (y === 51 || y === 52) && ((x % 4) < 2) && x > 19 && x < 52;
        setPx(x, y, slot ? 1 : (y === 50 ? 5 : 4));
      }
    }
    // Solid front silver skirt of drip tray
    fillRect(15, 53, 55, 60, 3);
    for (let x = 15; x <= 55; x++) {
      setPx(x, 53, 5);
      setPx(x, 59, 2);
      setPx(x, 60, 2);
    }
    // Rubber little feet
    fillRect(17, 61, 21, 61, 6);
    fillRect(49, 61, 53, 61, 6);

    // 6. Two rich dark-brown espresso drops falling from spouts into silver drip tray!
    const drops = [
      { sx: 33, start: 0 },
      { sx: 38, start: 22 },
    ];
    for (const dr of drops) {
      const local = (t - dr.start + N) % N;
      if (local < 20) {
        const u = local / 20;
        if (u < 0.8) {
          const p = u / 0.8;
          const dy = 38.0 + p * p * 12.0;
          setPx(dr.sx, dy - 1, 12);
          setPx(dr.sx, dy, 12);
          setPx(dr.sx + 1, dy, 12);
          setPx(dr.sx, dy + 1, 13);
        } else {
          // Tiny splash pixels hitting the silver drip tray!
          setPx(dr.sx - 2, 50, 12);
          setPx(dr.sx + 2, 50, 12);
          setPx(dr.sx, 49, 13);
        }
      }
    }

    // Crisp 4-connected dark outline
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
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return espressomachine_16bit;
},
function(){
const hotplate_16bit = (() => {
  // ホットプレート　12fps・48コマ
  const S = 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 18, 22],     // 1: dark plum-charcoal outline
    // Glossy red hotplate outer housing & lid frame
    [122, 18, 32],    // 2: red deep shadow
    [206, 36, 48],    // 3: red vivid mid
    [248, 86, 82],    // 4: red bright highlight
    [255, 162, 152],  // 5: red pale specular
    // Flat black cast griddle cooking plate
    [34, 36, 48],     // 6: griddle deep black
    [58, 62, 78],     // 7: griddle mid charcoal
    [94, 100, 120],   // 8: griddle sheen rim
    // Clear cyan glass viewing pane on lid
    [104, 146, 184],  // 9: glass dark shadow
    [156, 206, 238],  // 10: glass sky mid
    [214, 242, 255],  // 11: glass ice highlight
    // White steam wisp & crisp specular
    [255, 255, 255],  // 12: white steam / gloss
    [186, 204, 226],  // 13: steam cool shadow
    [164, 180, 206],  // 14: brushed silver knob accent
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function fillRoundRect(x0, y0, x1, y1, r, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const cx = Math.max(x0 + r, Math.min(x1 - r, x));
        const cy = Math.max(y0 + r, Math.min(y1 - r, y));
        if (Math.hypot(x - cx, y - cy) <= r) {
          const c = fn(x, y);
          if (c) setPx(x, y, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Lid lifts gently up, lets out a ribbon of steam, then lowers softly shut!
    const lift = Math.max(0, Math.sin(ph - 0.35)) * 7.5;

    // 1. Lower red tabletop hotplate housing with side black handles & front slider
    // Side carry handles
    fillRoundRect(5, 42, 11, 47, 1.5, (x, y) => y < 44 ? 8 : 6);
    fillRoundRect(60, 42, 66, 47, 1.5, (x, y) => y < 44 ? 7 : 6);
    // Tiny black rubber feet
    fillRect(14, 54, 19, 56, 6);
    fillRect(52, 54, 57, 56, 6);
    // Lower red rounded body skirt
    fillRoundRect(10, 40, 61, 54, 4.0, (x, y) => {
      if (y < 43) return x < 30 ? 4 : 3;
      if (y > 51 || x > 56) return 2;
      return x < 24 ? 4 : 3;
    });
    // Tiny horizontal temperature control slider on front right
    fillRoundRect(43, 47, 53, 50, 1.0, () => 6);
    setPx(47, 48, 14); setPx(48, 48, 12); setPx(47, 49, 14);
    // Tiny glowing power dot
    setPx(39, 49, 5);

    // 2. Flat black griddle cooking iron plate peeking cleanly when lid lifts!
    fillRoundRect(12, 36, 59, 42, 2.5, (x, y) => {
      if (x <= 13 || x >= 58) return 8;
      if (y === 36) return 8;
      if (y >= 40) return 6;
      return 7;
    });
    // Recessed empty black cooking surface
    for (let x = 16; x <= 55; x++) {
      for (let y = 37; y <= 39; y++) {
        setPx(x, y, y === 37 ? 6 : 7);
      }
    }

    // 3. Single curling ribbon of white steam escaping from the gap when lid rises!
    if (lift > 1.2) {
      const amt = Math.min(1, lift / 5.5);
      for (let i = 0; i < 20; i++) {
        const u = i / 19;
        if (u > amt * 1.15) continue;
        const wy = 36.0 - lift * 0.45 - u * 16.0;
        const wx = 31.0 + Math.sin(u * 6.0 - ph * 3.0) * (1.8 + u * 3.2);
        const rad = u < 0.35 ? 1.5 : 2.1 - u * 0.6;
        for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
          for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
            if (dx * dx + dy * dy <= rad * rad) {
              setPx(wx + dx, wy + dy, dx + dy > 0.6 ? 13 : 12);
            }
          }
        }
      }
    }

    // 4. Red rounded dome lid with transparent cyan glass viewing pane & knob handle!
    const ly = -lift;
    // Beveled red outer lid frame (3/4 domed rectangle)
    fillRoundRect(11, 24 + ly, 60, 38 + ly, 4.0, (x, y) => {
      const ry = y - ly;
      if (ry < 27) return x < 34 ? 5 : 4;
      if (ry > 35 || x > 55) return 2;
      if (x < 20) return 4;
      return 3;
    });
    // Silver rim framing top viewing glass pane
    fillRoundRect(20, 26 + ly, 51, 33 + ly, 2.0, (x, y) => {
      const ry = y - ly;
      if (x === 20 || x === 51 || ry <= 26 || ry >= 33) return 14;
      // Clear blue glass center pane showing diagonal white glint!
      let c = 10;
      if (ry <= 27 || x <= 22) c = 9;
      if (ry >= 32) c = 9;
      if (Math.abs((x - 30) * 0.8 + (ry - 29) * 1.4) < 2.2) c = 12;
      else if (Math.abs((x - 37) * 0.8 + (ry - 29) * 1.4) < 1.2) c = 11;
      return c;
    });
    // Matte black arched central bridge handle atop lid
    for (let x = 28; x <= 43; x++) {
      const arch = Math.sin(((x - 28) / 15) * Math.PI) * 3.5;
      const hy = 23 + ly - arch;
      setPx(x, hy - 1, 8);
      setPx(x, hy, 7);
      setPx(x, hy + 1, 6);
    }
    fillRect(28, 22 + ly, 30, 25 + ly, 6);
    fillRect(41, 22 + ly, 43, 25 + ly, 6);

    // Crisp 4-connected dark outline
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
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };

  function fillRect(x0, y0, x1, y1, c) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) setPx(x, y, c);
    }
  }
})();
return hotplate_16bit;
},
function(){
const electrictoothbrush_16bit = (() => {
  // 電動歯ブラシ　12fps・48コマ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 28, 46],     // 1: dark indigo outline
    // Crisp white rounded handle & charging base (cool blue-gray shade)
    [152, 174, 204],  // 2: white shadow edge
    [212, 226, 244],  // 3: white mid
    [244, 249, 255],  // 4: white bright
    [255, 255, 255],  // 5: pure white gleam / bristles
    // Sky-blue grip accent & trim
    [20, 96, 168],    // 6: blue deep shadow
    [48, 166, 234],   // 7: blue vivid mid
    [126, 216, 255],  // 8: blue bright highlight
    // Glowing blue LED power light
    [146, 242, 255],  // 9: LED bright cyan
    [182, 198, 220],  // 10: metal neck shaft
    [114, 130, 156],  // 11: metal neck shadow
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Burst vibration for brush head: buzzes rapidly first 28 frames, pauses smoothly rest!
    const buzzing = t < 28;
    const buzzX = buzzing ? Math.sin(t * 2.4) * 1.85 : 0;
    const buzzTilt = buzzing ? Math.sin(t * 2.4) * 0.6 : 0;
    const ledOn = t < 34 ? (Math.sin(ph * 2) > -0.6 ? 1 : 0.4) : 0.25;

    const cx = 33.5;

    // 1. Compact round white/sky-blue charging dock base at bottom
    for (let y = 51; y <= 60; y++) {
      for (let x = 20; x <= 47; x++) {
        const nx = (x - cx) / 13.0;
        const ny = (y - 56.5) / 3.8;
        if (Math.abs(nx) <= 1.0 && (y < 56 || nx * nx + ny * ny <= 1.0)) {
          let c = 3;
          if (y <= 53) c = 7; // blue charging dock top collar
          else if (nx > 0.35 || y >= 59) c = 2;
          else if (nx < -0.35) c = 4;
          if (y === 52 && nx < -0.2) c = 8;
          if (y === 53 && nx > 0.3) c = 6;
          setPx(x, y, c);
        }
      }
    }

    // 2. Slim rounded white & sky-blue toothbrush handle standing upright in dock
    for (let y = 26; y <= 54; y++) {
      const u = (y - 26) / 28; // 0 = neck shoulder -> 1 = bottom base
      const hw = u < 0.14 ? 4.0 + u * 18.0 : 6.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw;
        if (Math.abs(nx) > 1.0) continue;

        let c = 3;
        if (nx > 0.42 || u > 0.94) c = 2;
        else if (nx < -0.28) c = 4;
        if (nx < -0.5 && u > 0.15 && u < 0.85) c = 5;

        // Sky-blue contoured rubber grip panel down center-front
        if (u > 0.24 && u < 0.82 && Math.abs(nx) < 0.48) {
          c = nx < -0.1 ? 8 : (nx > 0.25 ? 6 : 7);
          // Subtle horizontal rubber grip ridges near lower half
          if (u > 0.56 && (y % 3 === 0)) c = 6;
        }
        // Sky-blue collar ring at neck shoulder
        if (u > 0.06 && u <= 0.12) c = nx < 0 ? 8 : 6;
        // White power button oval
        if (Math.hypot(nx * 2.2, (y - 36.5) * 0.5) < 1.0) c = 4;
        // Glowing blue LED indicator dot near bottom-front!
        if (Math.hypot(x - cx, y - 47.0) <= 2.1) {
          c = ledOn > 0.6 ? (Math.hypot(x - cx, y - 47.0) < 1.1 ? 5 : 9) : 6;
        }
        setPx(x, y, c);
      }
    }

    // 3. Slender neck stem linking handle to vibrating round brush head
    for (let y = 16; y <= 27; y++) {
      const u = (27 - y) / 11;
      const hw = 2.6 - u * 0.7;
      const sx = cx + buzzTilt * u;
      for (let x = Math.round(sx - hw); x <= Math.round(sx + hw); x++) {
        setPx(x, y, x < sx ? (y < 20 ? 10 : 4) : (y < 20 ? 11 : 2));
      }
    }

    // 4. Tiny round oscillating brush head vibrating briskly side-to-side!
    const hcx = cx + buzzX;
    const hcy = 13.0;
    // White back plastic round disk
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 5.0) {
          let c = 3;
          if (d > 3.6) c = dx + dy < 0 ? 4 : 2;
          else if (d < 2.2) c = 7; // inner sky-blue tuft ring!
          else c = ((Math.round(Math.atan2(dy, dx) * 3) % 2) === 0) ? 5 : 2; // crisp bristle tufts!
          setPx(hcx + dx, hcy + dy, c);
        }
      }
    }
    // Crisp tiny motion-vibration tick arcs around head while buzzing!
    if (buzzing) {
      const side = buzzX >= 0 ? 1 : -1;
      setPx(hcx + side * 7.5, hcy - 2, 8);
      setPx(hcx + side * 8.2, hcy, 9);
      setPx(hcx + side * 7.5, hcy + 2, 8);
      setPx(hcx - side * 7.5, hcy - 1, 8);
      setPx(hcx - side * 7.5, hcy + 1, 8);
    }

    // Crisp 4-connected dark outline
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
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electrictoothbrush_16bit;
},
function(){
const electrickettle_16bit = (() => {
  // 電気ケトル　12fps・48コマ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 24, 34],     // 1: dark outline
    // Crisp white rounded kettle body (cool blue-gray shade so white pops!)
    [148, 166, 194],  // 2: white cool shadow
    [206, 220, 238],  // 3: white mid
    [242, 247, 255],  // 4: white bright
    [255, 255, 255],  // 5: pure white gleam / steam crest
    // Matte black handle, knob & power base
    [34, 36, 48],     // 6: black deep
    [60, 64, 82],     // 7: black mid
    [96, 102, 126],   // 8: black highlight
    // Red glowing power switch lamp
    [164, 24, 36],    // 9: red switch dim
    [248, 62, 62],    // 10: red switch bright
    [255, 196, 186],  // 11: red lamp hot center
    [186, 204, 226],  // 12: steam cool shadow
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    const cx = 34.5;

    // 1. Sleek matte black circular power dock base at bottom + glowing RED switch!
    for (let y = 51; y <= 59; y++) {
      for (let x = 16; x <= 53; x++) {
        const nx = (x - cx) / 18.0;
        const ny = (y - 55.5) / 3.8;
        if (Math.abs(nx) <= 1.0 && (y < 55 || nx * nx + ny * ny <= 1.0)) {
          let c = 7;
          if (y >= 58 || nx > 0.45) c = 6;
          else if (nx < -0.4 && y < 56) c = 8;
          setPx(x, y, c);
        }
      }
    }
    // Red power switch tab glowing at bottom-front right
    const lampOn = 0.55 + 0.45 * Math.sin(ph * 2);
    for (let y = 54; y <= 57; y++) {
      for (let x = 41; x <= 46; x++) {
        setPx(x, y, lampOn > 0.5 ? (y === 55 && x === 43 ? 11 : 10) : 9);
      }
    }

    // 2. Graceful slender curved white gooseneck spout on LEFT side!
    for (let i = 0; i <= 40; i++) {
      const u = i / 40; // 0 = base near kettle belly -> 1 = tip upper-left
      const sx = 23.0 - Math.sin(u * Math.PI * 0.58) * 14.5 - u * 1.2;
      const sy = 48.0 - Math.pow(u, 1.4) * 23.0;
      const rad = 2.8 - u * 1.3;
      for (let dy = -rad; dy <= rad; dy += 0.5) {
        for (let dx = -rad; dx <= rad; dx += 0.5) {
          if (dx * dx + dy * dy <= rad * rad) {
            setPx(sx + dx, sy + dy, (dx + dy < -0.3) ? 5 : (dy > 0.6 ? 2 : 3));
          }
        }
      }
    }

    // 3. Curved matte-black ergonomic handle on RIGHT side!
    for (let i = 0; i <= 36; i++) {
      const u = i / 36; // 0 = top attachment -> 1 = bottom attachment
      const hx = 45.0 + Math.sin(u * Math.PI) * 12.2;
      const hy = 27.0 + u * 23.0;
      for (let dy = -2.2; dy <= 2.2; dy += 0.5) {
        for (let dx = -2.2; dx <= 2.2; dx += 0.5) {
          if (dx * dx + dy * dy <= 4.4) {
            setPx(hx + dx, hy + dy, (dx < -0.4 && dy < 0.4) ? 8 : (dx > 0.6 ? 6 : 7));
          }
        }
      }
    }
    // Horizontal upper & lower brackets attaching handle to kettle
    for (let x = 44; x <= 51; x++) { setPx(x, 28, 7); setPx(x, 29, 6); }
    for (let x = 44; x <= 50; x++) { setPx(x, 48, 7); setPx(x, 49, 6); }

    // 4. Rounded plump white electric kettle body!
    for (let y = 24; y <= 52; y++) {
      const u = (y - 24) / 28; // 0 = lid lip -> 1 = flared base
      const hw = 10.5 + Math.pow(u, 0.72) * 5.8 - (u > 0.88 ? (u - 0.88) * 6.0 : 0);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw;
        if (Math.abs(nx) > 1.0) continue;

        let c = 3;
        if (nx > 0.44 || u > 0.90) c = 2;
        else if (nx < -0.25 && u < 0.82) c = 4;
        // Curved crisp vertical glossy specular ribbon
        if (nx > -0.62 && nx < -0.38 && u > 0.14 && u < 0.78) c = 5;
        // Subtle metallic collar groove separating lid from body
        if (y === 27) c = 2;
        setPx(x, y, c);
      }
    }
    // Rounded domed lid cap + black finial knob on top
    for (let x = 25; x <= 44; x++) {
      const nx = (x - cx) / 9.5;
      if (Math.abs(nx) <= 1.0) {
        const ly = 24 - Math.round(Math.sqrt(1 - nx * nx) * 3.0);
        for (let y = ly; y <= 26; y++) {
          setPx(x, y, nx < -0.2 ? 4 : (nx > 0.4 ? 2 : 3));
        }
      }
    }
    for (let dy = -2; dy <= 1; dy++) {
      for (let dx = -2.5; dx <= 2.5; dx += 0.5) {
        if ((dx * dx) / 6 + (dy * dy) / 4 <= 1.0) {
          setPx(cx + dx, 19.5 + dy, (dx < 0 && dy < 0) ? 8 : 6);
        }
      }
    }

    // 5. Two small white steam puffs rising cleanly sequentially from gooseneck spout!
    for (const start of [0, 24]) {
      const local = (t - start + N) % N;
      if (local < 22) {
        const u = local / 22;
        const sx = 9.0 + Math.sin(u * 4.5) * 2.2 - u * 1.0;
        const sy = 22.0 - u * 14.0;
        const rad = u < 0.35 ? 1.5 + u * 4.0 : (1.0 - u) * 3.6 + 0.8;
        for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
          for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
            if (dx * dx + dy * dy <= rad * rad) {
              setPx(sx + dx, sy + dy, dx + dy > 0.7 ? 12 : 5);
            }
          }
        }
      }
    }

    // Crisp 4-connected dark outline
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
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electrickettle_16bit;
},
function(){
const starprojector_16bit = (() => {
  // プラネタリウムライト　12fps・48コマ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 16, 28],     // 1: deep night outline
    [34, 38, 56],     // 2: black dome deep shadow
    [54, 60, 86],     // 3: dome mid matte charcoal
    [88, 96, 128],    // 4: dome subtle top sheen
    [136, 148, 180],  // 5: silver rim trim & button
    // Projected cyan & pale yellow starlight grains
    [62, 184, 246],   // 6: cyan dim mote
    [164, 234, 255],  // 7: cyan bright mote
    [244, 198, 66],   // 8: yellow warm mote
    [255, 242, 164],  // 9: yellow bright core
    [255, 255, 255],  // 10: pure white star glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  // Deterministic star holes wrapping around hemisphere dome longitude
  const domeStars = [
    [0.0, 0.25, 7], [0.8, 0.45, 9], [1.6, 0.30, 7], [2.4, 0.55, 9],
    [3.1, 0.22, 10], [3.9, 0.48, 7], [4.7, 0.34, 9], [5.5, 0.58, 7],
    [0.4, 0.72, 9], [1.2, 0.78, 7], [2.1, 0.74, 10], [2.9, 0.80, 7],
    [3.6, 0.70, 9], [4.4, 0.76, 7], [5.2, 0.72, 9], [5.9, 0.78, 10],
    [1.0, 0.14, 10], [2.7, 0.15, 7], [4.3, 0.16, 9], [5.6, 0.18, 7],
  ];

  // Rising projected light motes floating softly upward out of dome!
  const motes = [
    { x0: 21, y0: 24, dx: -8,  dy: -16, col: 7, off: 0 },
    { x0: 28, y0: 19, dx: -5,  dy: -13, col: 9, off: 12 },
    { x0: 36, y0: 18, dx:  3,  dy: -13, col: 7, off: 24 },
    { x0: 44, y0: 21, dx:  8,  dy: -15, col: 9, off: 36 },
    { x0: 24, y0: 21, dx: -11, dy: -11, col: 9, off: 18 },
    { x0: 41, y0: 24, dx:  10, dy: -12, col: 7, off: 30 },
    { x0: 33, y0: 18, dx: -1,  dy: -14, col: 10, off: 6 },
    { x0: 39, y0: 19, dx:  5,  dy: -14, col: 9, off: 42 },
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    const cx = 33.5;

    // 1. Chunky round tabletop matte-black base collar
    for (let y = 45; y <= 58; y++) {
      const u = (y - 45) / 13;
      const hw = 18.5 + u * 2.5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw;
        if (y > 54 && nx * nx + Math.pow((y - 54.5) / 4.2, 2) > 1.0) continue;
        let c = 3;
        if (y <= 47) c = nx < -0.1 ? 5 : 4; // subtle silver bevel collar ring
        else if (nx > 0.42 || y >= 57) c = 2;
        else if (nx < -0.35) c = 4;
        setPx(x, y, c);
      }
    }
    // Small front control buttons
    for (let dx = -2; dx <= 2; dx++) setPx(cx + dx - 5, 52, dx === 0 ? 7 : 5);
    for (let dx = -1; dx <= 1; dx++) setPx(cx + dx + 5, 52, dx === 0 ? 9 : 5);

    // 2. Round matte-black dome rotating smoothly with glowing star-pinhole grid!
    const dyBase = 46.0;
    const R = 17.5;
    for (let y = Math.floor(dyBase - R); y <= Math.floor(dyBase); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - dyBase;
        const d = Math.hypot(dx, dy);
        if (d > R) continue;
        const nx = dx / R, ny = dy / R;
        let c = 3;
        if (nx > 0.45 || ny > -0.15) c = 2;
        else if (nx < -0.25 && ny < -0.35) c = 4;
        setPx(x, y, c);
      }
    }

    // Rotate star holes smoothly across curved hemisphere!
    for (const [lon0, lat, col] of domeStars) {
      const lon = lon0 + ph;
      const sx = Math.sin(lon);
      const sz = Math.cos(lon);
      if (sz <= 0.12) continue; // hidden on far back side of dome!
      const radXY = Math.sin(lat * Math.PI * 0.52) * (R - 1.5);
      const px = cx + sx * radXY;
      const py = dyBase - Math.cos(lat * Math.PI * 0.52) * (R - 1.5);
      setPx(px, py, col);
      // Center-facing bright star cutouts show soft cross glint
      if (sz > 0.72) {
        setPx(px - 1, py, col === 9 ? 8 : 6);
        setPx(px + 1, py, col === 9 ? 8 : 6);
        setPx(px, py - 1, 10);
      }
    }

    // 3. Soft pale cyan & yellow light grains floating upward and dispersing gently!
    for (const m of motes) {
      const local = (t + m.off) % N;
      const u = local / N;
      const px = Math.round(m.x0 + m.dx * u);
      const py = Math.round(m.y0 + m.dy * u);
      if (py < 4 || py > 56 || px < 4 || px > S - 5) continue;
      setPx(px, py, u < 0.65 ? m.col : (m.col === 9 ? 8 : 6));
      if (u > 0.18 && u < 0.68) {
        setPx(px - 1, py, 10);
        setPx(px + 1, py, m.col === 9 ? 8 : 6);
        setPx(px, py - 1, m.col);
        setPx(px, py + 1, m.col === 9 ? 8 : 6);
      }
    }

    // Crisp 4-connected dark outline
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
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return starprojector_16bit;
},
function(){
const wafflemaker_16bit = (() => {
  // ワッフルメーカー　12fps・48コマ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 16, 22],     // 1: dark plum-charcoal outline
    // Glossy red round clamshell body
    [122, 18, 32],    // 2: red deep shadow
    [206, 36, 48],    // 3: red vivid mid
    [248, 88, 84],    // 4: red bright highlight
    [255, 168, 158],  // 5: red pale specular
    // Matte black crisscross waffle iron plates
    [32, 34, 44],     // 6: grid deep recess
    [58, 62, 78],     // 7: grid raised ridge
    [94, 100, 122],   // 8: grid metallic rim highlight
    // White steam wisp
    [255, 255, 255],  // 9: white steam
    [186, 204, 226],  // 10: steam cool shadow
    [116, 232, 134],  // 11: tiny green ready lamp
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Lid opens cleanly (showcase frame 0 wide open revealing waffle grid!), holds, then snaps closed!
    const raw = Math.sin(ph + 0.55);
    const open = Math.max(0, Math.min(1, (raw + 0.35) * 1.1));
    const cx = 33.5;

    // 1. Lower round red housing base + feet + front handle latch
    for (const fx of [18, 49]) {
      for (let dx = -2; dx <= 2; dx++) { setPx(fx + dx, 57, 6); setPx(fx + dx, 58, 6); }
    }
    const baseY = 47.0, rx = 20.5, ry = 8.2;
    // Red lower outer side skirt
    for (let y = 46; y <= 57; y++) {
      for (let x = 12; x <= 55; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - (baseY + 4.5)) / ry;
        if (Math.abs(nx) <= 1.0 && (y < 49 || nx * nx + ny * ny <= 1.0)) {
          let c = 3;
          if (y > 54 || nx > 0.45) c = 2;
          else if (nx < -0.35) c = 4;
          setPx(x, y, c);
        }
      }
    }
    // Lower front handle bar
    for (let x = 25; x <= 42; x++) {
      setPx(x, 54, 7); setPx(x, 55, 6); setPx(x, 56, 6);
    }
    // Top red lower rim ellipse
    for (let y = 39; y <= 55; y++) {
      for (let x = 12; x <= 55; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - baseY) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;

        if (d2 > 0.78) {
          setPx(x, y, ny < 0 ? 4 : 2);
        } else {
          // Black crisscross grid waffle iron plate inside (no batter!)
          const gx = Math.abs(Math.round((x - cx) * 0.9)) % 4 === 0;
          const gy = Math.abs(Math.round((y - baseY) * 1.45)) % 4 === 0;
          let c = 6;
          if (gx || gy) c = (ny < 0.2) ? 8 : 7;
          setPx(x, y, c);
        }
      }
    }

    // 2. White steam puff rising upward whenever lid is open!
    if (open > 0.25) {
      for (const off of [0, 18]) {
        const u = ((t + off) % 36) / 36;
        const sx = cx + Math.sin(u * 5.0 + off) * 5.5 + (off ? 3 : -4);
        const sy = 44.0 - u * 18.0;
        const rad = 1.6 + Math.sin(u * Math.PI) * 1.8;
        if (sy > 6) {
          for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
            for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
              if (dx * dx + dy * dy <= rad * rad) {
                setPx(sx + dx, sy + dy, dx + dy > 0.8 ? 10 : 9);
              }
            }
          }
        }
      }
    }

    // 3. Hinged upper red round lid rotating upward around back edge (y = 40.5)!
    const hingeY = 40.5;
    // As open goes 0 -> 1, upper lid flips from horizontal down onto base (y~42) up to nearly vertical (y~21) showing underside black waffle grid!
    const lidAng = open * 1.28; // radians upward
    const lidH = Math.cos(lidAng) * ry; // foreshorten when vertical? Actually inner face grows tall as lid opens!
    const innerRy = Math.max(0.1, Math.sin(lidAng) * 13.5);
    const outerRy = Math.max(1.5, Math.abs(Math.cos(lidAng)) * ry + 1.5);

    if (open > 0.18) {
      // Standing red back dome rim of opened upper lid
      const lidCy = hingeY - innerRy * 0.92;
      for (let y = Math.floor(lidCy - innerRy - 4); y <= Math.ceil(hingeY); y++) {
        for (let x = 12; x <= 55; x++) {
          const nx = (x - cx) / rx;
          const ny = (y - (lidCy - 2.0)) / Math.max(2, innerRy + 1.0);
          if (nx * nx + ny * ny <= 1.02) {
            setPx(x, y, nx < -0.3 ? 4 : (nx > 0.4 ? 2 : 3));
          }
        }
      }
      // Visible inner black waffle grid iron facing forward!
      for (let y = Math.floor(lidCy - innerRy); y <= Math.ceil(lidCy + innerRy); y++) {
        for (let x = 15; x <= 52; x++) {
          const nx = (x - cx) / (rx - 2.8);
          const ny = (y - lidCy) / Math.max(1.5, innerRy);
          const d2 = nx * nx + ny * ny;
          if (d2 > 1.0) continue;
          const gx = Math.abs(Math.round((x - cx) * 0.9)) % 4 === 0;
          const gy = Math.abs(Math.round((y - lidCy) * 1.2)) % 4 === 0;
          setPx(x, y, (gx || gy) ? (ny < 0 ? 8 : 7) : 6);
        }
      }
      // Small black handle tab sticking above top of opened lid
      for (let x = 28; x <= 39; x++) {
        setPx(x, lidCy - innerRy - 3, 8);
        setPx(x, lidCy - innerRy - 2, 6);
      }
    } else {
      // Closed red domed top lid resting snugly atop lower rim
      const closedCy = baseY - 4.0 + (1 - open / 0.18) * 1.0;
      for (let y = Math.floor(closedCy - ry - 3); y <= Math.ceil(baseY + ry * 0.4); y++) {
        for (let x = 12; x <= 55; x++) {
          const nx = (x - cx) / rx;
          const ny = (y - closedCy) / (ry + 1.2);
          const d2 = nx * nx + ny * ny;
          if (d2 <= 1.0) {
            let c = 3;
            if (d2 < 0.35 && nx < 0.05 && ny < 0.05) c = 5;
            else if (nx < -0.22 && ny < 0.25) c = 4;
            else if (nx > 0.42 || ny > 0.5) c = 2;
            setPx(x, y, c);
          }
        }
      }
      // Green ready indicator light dot on top of closed lid
      setPx(cx, closedCy - 1, 11);
      setPx(cx + 1, closedCy - 1, 11);
      // Black handle bar protruding from front of closed lid
      for (let x = 25; x <= 42; x++) {
        setPx(x, baseY + 3, 8); setPx(x, baseY + 4, 6);
      }
    }

    // Crisp 4-connected dark outline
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
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wafflemaker_16bit;
},
function(){
const garmentsteamer_16bit = (() => {
  // 衣類スチーマー　12fps・48コマ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 28, 46],     // 1: dark indigo outline
    // Crisp white handheld steamer body & handle
    [152, 174, 204],  // 2: white cool shadow
    [212, 226, 244],  // 3: white mid
    [244, 249, 255],  // 4: white bright
    [255, 255, 255],  // 5: pure white gleam / steam crest
    // Transparent clear blue water tank (opaque ice-blue shading!)
    [28, 102, 176],   // 6: tank deep water shadow
    [58, 166, 236],   // 7: tank bright blue water
    [126, 214, 255],  // 8: tank water surface / light
    [194, 238, 255],  // 9: tank upper clear air zone
    // Silver faceplate nozzle
    [88, 104, 130],   // 10: nozzle dark slot
    [164, 184, 210],  // 11: nozzle brushed silver
    [192, 208, 228],  // 12: steam cool shadow
    [248, 86, 86],    // 13: tiny indicator dot
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Button press -> billowing steam burst cycle! (Frame 0 shows lush active steam puff!)
    const ts = (t + 14) % N;
    const triggerPress = ts < 26 ? Math.min(1, Math.sin((ts / 26) * Math.PI) * 1.4) : 0;
    const puffAmt = ts >= 2 && ts < 42 ? (ts - 2) / 40 : -1;

    // 1. Sleek white rear curved ergonomic handle (right side)
    for (let i = 0; i <= 32; i++) {
      const u = i / 32; // 0 = upper head -> 1 = lower tank grip
      const hx = 43.0 + Math.sin(u * Math.PI * 0.72) * 8.5 + u * 2.5;
      const hy = 25.0 + u * 31.0;
      const hw = 4.4 - u * 0.4;
      for (let dx = -hw; dx <= hw; dx += 0.5) {
        const nx = dx / hw;
        setPx(hx + dx, hy, nx < -0.3 ? 4 : (nx > 0.35 ? 2 : 3));
      }
    }
    // Lower base foot platform joining handle and transparent tank
    for (let y = 52; y <= 57; y++) {
      for (let x = 35; x <= 57; x++) {
        setPx(x, y, y < 54 ? 4 : (y === 57 || x > 53 ? 2 : 3));
      }
    }

    // 2. Pressable trigger button on front face of handle!
    const bx = 43.0 + triggerPress * 1.8;
    for (let y = 32; y <= 37; y++) {
      setPx(bx - 1, y, triggerPress > 0.4 ? 13 : 7);
      setPx(bx, y, 6);
    }

    // 3. Translucent clear blue cylindrical water tank nestled front-bottom!
    const tcx = 43.5, ty0 = 40.0, ty1 = 53.0, thw = 9.0;
    const slosh = Math.sin(ph * 2) * 0.6;
    for (let y = ty0; y <= ty1; y++) {
      const v = (y - ty0) / (ty1 - ty0);
      const hw = thw * (0.86 + Math.sin(v * Math.PI) * 0.14);
      for (let x = Math.round(tcx - hw); x <= Math.round(tcx + hw); x++) {
        const nx = (x - tcx) / hw;
        const waterline = 0.28 + slosh * nx;
        let c = v < waterline ? 9 : 7;
        if (v >= waterline && v < waterline + 0.08) c = 8;
        else if (v > 0.80 || nx > 0.52) c = v < waterline ? 8 : 6;
        // Crisp glossy reflection bar down left side of clear water tank
        if (nx > -0.68 && nx < -0.45 && v > 0.10 && v < 0.88) c = 5;
        setPx(x, y, c);
      }
    }

    // 4. Steamer main white upper nozzle head angling left-forward
    for (let y = 16; y <= 31; y++) {
      const u = (y - 16) / 15; // 0 = top curve -> 1 = lower neck
      const xL = 29.0;
      const xR = 52.0 - Math.pow(Math.max(0, u - 0.6), 2) * 18.0;
      for (let x = xL; x <= Math.round(xR); x++) {
        const vx = (x - xL) / (xR - xL);
        let c = 3;
        if (y <= 19 && vx < 0.78) c = 4;
        else if (y >= 28 || vx > 0.82) c = 2;
        if (y === 17 && vx > 0.1 && vx < 0.6) c = 5;
        setPx(x, y, c);
      }
    }
    // Small red indicator light on top back of steamer head
    setPx(47, 19, puffAmt >= 0 ? 13 : 6);

    // 5. Silver faceplate steam nozzle head on front-left!
    for (let y = 13; y <= 32; y++) {
      const u = (y - 13) / 19;
      const curveX = 27.0 + Math.abs(u - 0.5) * 1.5;
      for (let x = curveX; x <= curveX + 3.0; x++) {
        const slot = (y === 17 || y === 21 || y === 25 || y === 29) && x <= curveX + 1.5;
        setPx(x, y, slot ? 10 : (x < curveX + 1.0 ? 5 : 11));
      }
    }

    // 6. Lush billowing white steam puffs blasting forward-left from nozzle!
    if (puffAmt >= 0) {
      const count = 4;
      for (let k = 0; k < count; k++) {
        const u = Math.min(1, Math.max(0, puffAmt * 1.35 - k * 0.16));
        if (u <= 0 || u >= 1) continue;
        const px = 24.0 - u * 18.5;
        const py = 22.0 + Math.sin(u * 5.0 + k * 1.9) * (2.5 + u * 5.5) - u * 2.0;
        const rad = u < 0.35 ? 1.8 + u * 8.5 : (1.0 - u) * 5.2 + 1.0;
        if (rad < 0.9) continue;
        for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
          for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
            if (dx * dx + dy * dy <= rad * rad) {
              setPx(px + dx, py + dy, (dx + dy > 0.8 || u > 0.72) ? 12 : 5);
            }
          }
        }
      }
    }

    // Crisp 4-connected dark outline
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
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return garmentsteamer_16bit;
},
function(){
const curlingiron_16bit = (() => {
  // ヘアアイロン　12fps・48コマ
  const S = 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [36, 18, 30],     // 1: dark berry-plum outline
    // Cute pastel-pink sculpted hair iron arms
    [146, 42, 86],    // 2: pink deep shadow
    [214, 86, 138],   // 3: pink mid
    [250, 146, 190],  // 4: pink bright highlight
    [255, 210, 232],  // 5: pink glossy specular
    // Dark ceramic heating plates inside jaws
    [38, 36, 48],     // 6: ceramic plate dark
    [76, 72, 92],     // 7: ceramic plate sheen
    // Glowing red power lamp!
    [164, 22, 34],    // 8: red lamp dim
    [252, 58, 62],    // 9: red lamp bright
    [255, 206, 192],  // 10: red lamp hot center
    [174, 190, 214],  // 11: metallic hinge rivet
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawArm(px, py, angle, len, isUpper) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= len; i += 0.5) {
      const u = i / len; // 0 = rear hinge -> 1 = rounded tip
      const wid = u > 0.9 ? 4.4 * Math.sqrt(Math.max(0.1, (1 - u) / 0.1)) : 4.2 - u * 0.4;
      for (let s = -wid; s <= wid; s += 0.5) {
        const x = px + ca * i + nx * s;
        const y = py + sa * i + ny * s;
        // Inner face hosts dark glossy ceramic heating plate!
        const innerSide = isUpper ? (s > wid - 2.1) : (s < -wid + 2.1);
        let c = 3;
        if (innerSide && u > 0.34 && u < 0.90) {
          c = (Math.abs(u - 0.62) < 0.08) ? 7 : 6;
        } else if (isUpper ? s < -wid * 0.35 : s < -wid * 0.2) {
          c = (u > 0.15 && u < 0.8) ? 5 : 4;
        } else if (isUpper ? s > wid * 0.25 : s > wid * 0.35) {
          c = 2;
        }
        setPx(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Jaws snap crisply shut (clamp peak), red lamp intensifies, then slowly open back to V!
    const clamp = Math.pow(Math.max(0, Math.sin(ph)), 2.2);
    const spread = (1.0 - clamp) * 0.28 + 0.055; // radians half-angle between twin arms!
    const baseAng = -2.35; // diagonal lower-right hinge -> upper-left clamping tips!
    const pivotX = 54.0, pivotY = 53.0;
    const armLen = 54.0;

    // Draw lower arm and upper arm pivoting from rear hinge!
    drawArm(pivotX, pivotY, baseAng - spread, armLen, false);
    drawArm(pivotX, pivotY, baseAng + spread, armLen, true);

    // Metallic hinge collar & pivot rivet at bottom-right end
    for (let dy = -4.5; dy <= 4.5; dy += 0.5) {
      for (let dx = -4.5; dx <= 4.5; dx += 0.5) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.4) {
          let c = 3;
          if (d < 1.9) c = (dx < 0 && dy < 0) ? 5 : 11;
          else if (dx + dy > 1.8) c = 2;
          else if (dx + dy < -1.5) c = 4;
          setPx(pivotX + dx, pivotY + dy, c);
        }
      }
    }

    // Glowing RED power indicator lamp near upper handle grip!
    const upperAng = baseAng + spread;
    const lx = pivotX + Math.cos(upperAng) * 14.0 - Math.sin(upperAng) * 0.5;
    const ly = pivotY + Math.sin(upperAng) * 14.0 + Math.cos(upperAng) * 0.5;
    const lampBright = clamp > 0.35;
    for (let dy = -1.6; dy <= 1.6; dy += 0.5) {
      for (let dx = -1.6; dx <= 1.6; dx += 0.5) {
        if (dx * dx + dy * dy <= 2.4) {
          setPx(lx + dx, ly + dy, lampBright ? (Math.hypot(dx, dy) < 0.9 ? 10 : 9) : 8);
        }
      }
    }

    // Subtle crisp snap-line sparkles at tips right when clamping shuts!
    if (clamp > 0.80) {
      const tx = pivotX + Math.cos(baseAng) * (armLen + 2);
      const ty = pivotY + Math.sin(baseAng) * (armLen + 2);
      setPx(tx - 2, ty - 2, 10);
      setPx(tx + 1, ty - 3, 9);
      setPx(tx - 3, ty + 1, 9);
    }

    // Crisp 4-connected dark outline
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
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return curlingiron_16bit;
},
function(){
const smartspeaker_16bit = (() => {
  // スマートスピーカー　12fps・48コマ
  const S = 64, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 36],     // 1: dark indigo-charcoal outline
    // Heather gray woven fabric cylindrical body
    [76, 84, 106],    // 2: fabric deep shadow
    [118, 128, 152],  // 3: fabric mid shadow
    [162, 172, 194],  // 4: fabric light weave
    [206, 214, 230],  // 5: fabric highlight rim
    // Matte dark charcoal top cap disc
    [34, 38, 52],     // 6: top cap dark matte
    [54, 60, 80],     // 7: top cap mid
    [82, 90, 114],    // 8: top cap faint button mark
    // Glowing blue LED ring light around top edge!
    [20, 92, 176],    // 9: blue ring dim idle
    [42, 168, 250],   // 10: blue ring vivid cyan-blue
    [136, 224, 255],  // 11: blue ring bright glow
    [234, 252, 255],  // 12: pure white-cyan peak chase
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    const cx = 31.5;
    const rx = 20.5, ry = 8.4;
    const topY = 17.5, botY = 48.0;

    // Ring animation: chases smoothly full circle -> swells bright -> settles gently!
    const pulse = t < 32 ? Math.sin((t / 32) * Math.PI) : 0;

    // 1. Cylindrical heather-gray woven cloth body (with curved base shadow)
    for (let y = Math.floor(topY); y <= Math.floor(botY + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx;
        if (Math.abs(nx) > 1.0) continue;
        const curve = Math.sqrt(Math.max(0, 1 - nx * nx)) * ry;
        if (y > botY + curve) continue;
        if (y < topY + curve * 0.15) continue;

        const v = (y - topY) / (botY - topY);
        let c = 3;
        if (nx > 0.42 || y > botY + curve - 2.2) c = 2;
        else if (nx < -0.18) c = 4;
        if (nx < -0.52 && nx > -0.75) c = 5;

        // Crisp speaker fabric mesh dot weave
        if (((x + y) & 1) === 0 && (x % 2 === 0)) {
          if (c === 4) c = 3;
          else if (c === 3) c = 2;
        }
        // Subtle blue ambient light bounce onto very top rim of gray cloth!
        if (y <= topY + curve + 2.5 && pulse > 0.25) {
          c = (nx < 0.2) ? 10 : 9;
        }
        // Slim dark matte rubber bottom base trim
        if (y >= botY + curve - 2.0) c = 6;
        setPx(x, y, c);
      }
    }

    // 2. Top circular matte-charcoal cap + glowing cyan-blue LED ring light!
    for (let y = Math.floor(topY - ry - 1); y <= Math.ceil(topY + ry + 1); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - topY) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        const r = Math.sqrt(d2);

        if (r >= 0.72 && r <= 0.96) {
          // Chasing cyan-blue LED ring spinning smoothly around the circumference!
          const ang = Math.atan2(ny, nx);
          const diff = Math.cos(ang - ph);
          let c = 9;
          if (pulse > 0.65 && diff > -0.2) c = 12;
          else if (diff > 0.55) c = 12;
          else if (diff > 0.12) c = 11;
          else if (diff > -0.35 || pulse > 0.45) c = 10;
          else c = 9;
          setPx(x, y, c);
        } else if (r > 0.96) {
          setPx(x, y, ny < 0 ? 5 : 2);
        } else {
          // Matte dark top disc with subtle circular mic holes & center dot
          let c = (nx < -0.2 && ny < -0.2) ? 7 : 6;
          if (Math.hypot(nx, ny) < 0.16) c = 8;
          // Subtle 4 tiny matte control mark dots (no text)
          if (Math.abs(Math.abs(nx) - 0.36) < 0.06 && Math.abs(ny) < 0.08) c = 8;
          if (Math.abs(nx) < 0.06 && Math.abs(Math.abs(ny) - 0.36) < 0.08) c = 8;
          setPx(x, y, c);
        }
      }
    }

    // Crisp 4-connected dark outline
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
      const c = out[i], o = i * 4;
      if (!c) { data[o] = data[o + 1] = data[o + 2] = data[o + 3] = 0; }
      else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smartspeaker_16bit;
}
]);
