window.pixelBatch("3441-16bit",[
function(){
const cyber_capsule_tower_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 20, 36],      // 1: dark outline
    [48, 58, 82],      // 2: blue-gray tower deep
    [82, 96, 128],     // 3: blue-gray tower mid
    [132, 148, 182],   // 4: blue-gray highlight
    [186, 202, 228],   // 5: metallic rim glint
    [22, 32, 52],      // 6: dark capsule rim / recess
    [34, 134, 218],    // 7: capsule blue dim
    [108, 224, 255],   // 8: capsule blue bright
    [224, 252, 255],   // 9: cyan hot glint
    [214, 114, 34],    // 10: capsule orange dim
    [255, 198, 78],    // 11: capsule orange bright
    [255, 242, 168],   // 12: orange hot glint
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function gset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    main[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const roofBlink = (t % 12) < 6;
    const flip = (t % 16) < 8;

    main.fill(0);
    part.fill(0);

    // Rooftop antenna spire & glowing beacon lamp (NO text/sky!)
    for (let y = 8; y <= 18; y++) {
      pset(37, y, y < 12 ? 5 : 4);
      if (y > 11) pset(36, y, 3);
    }
    pset(33, 14, 4); pset(33, 15, 3); pset(33, 16, 3);
    pset(41, 13, 4); pset(41, 14, 3); pset(41, 15, 3); pset(41, 16, 3);
    // Glowing top antenna bulb
    pset(37, 7, roofBlink ? 9 : 8);
    if (roofBlink) { gset(35, 7, 8); gset(39, 7, 8); gset(37, 5, 8); }
    commit(true);

    // Stepped rooftop mechanical cap
    for (let y = 16; y <= 20; y++) {
      const hw = y === 16 ? 11 : y === 17 ? 14 : 16;
      for (let dx = -hw; dx <= hw; dx++) {
        pset(37 + dx, y, y === 16 ? 5 : dx < -4 ? 4 : dx > 6 ? 2 : 3);
      }
    }
    commit(true);

    // Slender tall blue-gray capsule hotel tower shaft
    for (let y = 20; y <= 65; y++) {
      const hw = y >= 61 ? 18 : 16;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = 3;
        if (dx <= -hw + 2) c = 4;
        else if (dx === -hw + 3) c = 5;
        else if (dx >= hw - 3) c = 2;
        if (y >= 61) c = y === 61 ? 4 : 2; // solid lower plinth lobby rim
        // Subtle vertical panel rib seams between capsule columns
        if (y < 59 && (dx === -16 || dx === 16)) c = 2;
        pset(37 + dx, y, c);
      }
    }

    // Honeycomb-staggered round sleeping capsule pod windows alternating blue & warm orange!
    for (let row = 0; row < 7; row++) {
      const wy = 24 + row * 5;
      const offset = (row & 1) ? 3 : 0;
      const cols = (row & 1) ? 4 : 5;
      const startX = 37 - ((cols - 1) * 6) / 2;
      for (let col = 0; col < cols; col++) {
        const wx = Math.round(startX + col * 6 + (offset ? 0 : 0));
        const seed = (row * 5 + col * 3);
        const isBlue = ((seed + (flip ? 0 : 1)) & 1) === 0;
        const bright = ((t + seed * 3) % 12) < 7;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const ad = Math.abs(dx) + Math.abs(dy);
            if (ad > 3) continue;
            if (ad === 3 || Math.abs(dx) === 2 && Math.abs(dy) === 1) {
              pset(wx + dx, wy + dy, 6);
            } else if (isBlue) {
              pset(wx + dx, wy + dy, bright ? (dx <= 0 && dy <= 0 ? 9 : 8) : 7);
            } else {
              pset(wx + dx, wy + dy, bright ? (dx <= 0 && dy <= 0 ? 12 : 11) : 10);
            }
          }
        }
      }
    }

    // Ground floor glowing lobby entrance portal
    for (let y = 59; y <= 65; y++) {
      for (let x = 32; x <= 42; x++) {
        if (y === 59) pset(x, y, 8);
        else if (x === 32 || x === 42) pset(x, y, 5);
        else pset(x, y, x === 37 ? 6 : 7);
      }
    }
    commit(true);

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
    return canvas;
  };
})();
return cyber_capsule_tower_16bit;
},
function(){
const neon_arcade_tower_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 12, 26],      // 1: dark outline
    [28, 22, 48],      // 2: black-purple wall deep
    [54, 34, 88],      // 3: deep purple wall mid
    [92, 54, 142],     // 4: purple bevel highlight
    [142, 92, 198],    // 5: top edge specular
    [22, 134, 212],    // 6: cyan neon dim
    [88, 228, 255],    // 7: cyan neon bright
    [224, 252, 255],   // 8: cyan hot core
    [206, 138, 24],    // 9: yellow neon dim
    [255, 224, 68],    // 10: yellow neon bright
    [255, 248, 178],   // 11: yellow hot core
    [206, 38, 134],    // 12: pink neon dim
    [255, 108, 206],   // 13: pink neon bright
    [255, 228, 248],   // 14: pink hot core
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweep = (t * 2) % 48; // neon bands chase upward continuously!
    const archFlip = (t % 8) < 4;

    main.fill(0);
    part.fill(0);

    // Stepped deep purple & black futuristic entertainment tower (NO text!)
    // Tier 3 (crown)
    for (let y = 9; y <= 19; y++) {
      const hw = y < 12 ? 7 : 11;
      for (let dx = -hw; dx <= hw; dx++) {
        pset(37 + dx, y, y === 9 ? 5 : dx < -4 ? 4 : dx > 6 ? 2 : 3);
      }
    }
    // Tier 2 (mid setback)
    for (let y = 19; y <= 33; y++) {
      const hw = 16;
      for (let dx = -hw; dx <= hw; dx++) {
        pset(37 + dx, y, y === 19 ? 5 : dx < -8 ? 4 : dx > 9 ? 2 : 3);
      }
    }
    // Tier 1 (wide arcade main tower)
    for (let y = 33; y <= 65; y++) {
      const hw = 21;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = 3;
        if (y === 33) c = 5;
        else if (dx <= -hw + 3) c = 4;
        else if (dx >= hw - 3) c = 2;
        else if (y > 58) c = 2;
        pset(37 + dx, y, c);
      }
    }

    // Geometric cyan, yellow & pink neon bands chasing UPWARD across facade!
    const bands = [
      { y: 14, hw: 10, dim: 6, mid: 7, hot: 8 },
      { y: 22, hw: 15, dim: 12, mid: 13, hot: 14 },
      { y: 27, hw: 15, dim: 9, mid: 10, hot: 11 },
      { y: 31, hw: 15, dim: 6, mid: 7, hot: 8 },
      { y: 37, hw: 20, dim: 12, mid: 13, hot: 14 },
      { y: 42, hw: 20, dim: 9, mid: 10, hot: 11 },
      { y: 47, hw: 20, dim: 6, mid: 7, hot: 8 },
    ];
    for (let i = 0; i < bands.length; i++) {
      const b = bands[i];
      const waveY = 60 - sweep;
      const hit = Math.abs(b.y - waveY) < 7;
      for (let dx = -b.hw; dx <= b.hw; dx++) {
        // Fun retro geometric chevron/dashed arcade rhythm (no text!)
        const on = (i % 2 === 0) || (Math.abs(dx) % 5 !== 2);
        if (!on) continue;
        pset(37 + dx, b.y, hit ? b.hot : b.mid);
        pset(37 + dx, b.y + 1, hit ? b.mid : b.dim);
      }
    }

    // Flashing vertical neon corner racing strips
    for (let y = 34; y <= 63; y++) {
      const up = ((63 - y) + t * 2) % 9;
      const cL = up < 3 ? 8 : up < 6 ? 10 : 13;
      const cR = up < 3 ? 14 : up < 6 ? 7 : 10;
      pset(18, y, cL); pset(56, y, cR);
    }

    // Crown diamond neon spire emblem (geometric, no text)
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) + Math.abs(dy) === 3) pset(37 + dx, 14 + dy, archFlip ? 11 : 10);
        else if (Math.abs(dx) + Math.abs(dy) < 2) pset(37 + dx, 14 + dy, 14);
      }
    }

    // Glowing triple-stepped flashing neon arcade entrance archway!
    for (let y = 52; y <= 65; y++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx / 10, (Math.min(y, 58) - 58) / 6.5);
        if (d > 1.0 && y < 58) continue;
        if (d > 0.82 || (y >= 58 && Math.abs(dx) >= 9)) {
          pset(37 + dx, y, archFlip ? 14 : 13);
        } else if (d > 0.62 || (y >= 58 && Math.abs(dx) >= 7)) {
          pset(37 + dx, y, archFlip ? 7 : 11);
        } else {
          pset(37 + dx, y, y > 62 ? 2 : 12);
        }
      }
    }
    commit(true);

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
    return canvas;
  };
})();
return neon_arcade_tower_16bit;
},
function(){
const android_repair_lab_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 40],      // 1: dark outline
    [152, 166, 192],   // 2: white lab shade
    [214, 224, 238],   // 3: white lab mid
    [248, 250, 255],   // 4: pure white highlight
    [26, 128, 206],    // 5: cyan trim mid
    [98, 224, 255],    // 6: cyan trim / scan bright
    [224, 252, 255],   // 7: white-cyan core scan
    [28, 42, 68],      // 8: showroom dark interior
    [76, 86, 108],     // 9: exhaust fan metal deep
    [136, 148, 174],   // 10: exhaust fan metal bright
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    // Vertical blue scan laser sweeps up & down smoothly inside huge showroom glass bay!
    const scanY = Math.round(41 + Math.sin(phase) * 10);
    const fanRot = (t / N) * Math.PI * 4;

    main.fill(0);
    part.fill(0);

    // Rooftop cooling exhaust fan vent tower housing (spinning turbine blades!)
    for (let y = 12; y <= 23; y++) {
      for (let x = 44; x <= 60; x++) {
        pset(x, y, y < 14 ? 10 : x > 56 ? 9 : 10);
      }
    }
    // Spinning dark fan circular vent opening facing forward
    const fcx = 52, fcy = 18;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.2) continue;
        if (d >= 3.2) pset(fcx + dx, fcy + dy, 2);
        else {
          const ang = Math.atan2(dy, dx) + fanRot;
          const blade = Math.sin(ang * 3) > 0.15;
          pset(fcx + dx, fcy + dy, d < 1.1 ? 6 : blade ? 10 : 8);
        }
      }
    }
    // Roof left compact cooling box & antenna stub
    for (let y = 16; y <= 23; y++) {
      for (let x = 16; x <= 29; x++) pset(x, y, y === 16 ? 4 : x > 26 ? 2 : 3);
    }
    pset(20, 12, 6); pset(20, 13, 10); pset(20, 14, 10); pset(20, 15, 9);
    commit(true);

    // Clean sleek white & cyan boxy android repair lab building
    for (let y = 23; y <= 60; y++) {
      for (let x = 11; x <= 63; x++) {
        let c = 3;
        if (y <= 25) c = x < 42 ? 4 : 3;
        else if (x <= 14) c = 4;
        else if (x >= 59) c = 2;
        else if (y >= 57) c = 2;
        // Bold clean cyan architectural cornice & base stripe
        if (y === 26 || y === 27) c = y === 26 ? 6 : 5;
        if (y === 56) c = 5;
        // Clean panel joint lines
        if ((x === 47) && y > 27 && y < 56) c = 2;
        pset(x, y, c);
      }
    }

    // Large front glass showroom diagnostic bay revealing sweeping blue scan beam!
    for (let y = 30; y <= 53; y++) {
      for (let x = 15; x <= 44; x++) {
        if (y === 30 || y === 53 || x === 15 || x === 44) {
          pset(x, y, 9);
        } else {
          // Dark clean glass interior + silhouette of android diagnostic gantry frame
          let c = 8;
          // Diagnostic calibration stand silhouette inside glass bay (machine silhouette, not living person)
          if (y >= 36 && y <= 50 && Math.abs(x - 29) <= 1) c = 9;
          if (y >= 37 && y <= 46 && Math.abs(x - 29) <= 5 && ((x + y) % 3 === 0)) c = 9;
          // Glowing cyan scan bar sweeping smoothly UP & DOWN behind glass!
          const distY = Math.abs(y - scanY);
          if (distY === 0) c = 7;
          else if (distY === 1) c = 6;
          else if (distY === 2 && ((x + t) & 1)) c = 5;
          // Diagonal subtle glass pane reflection
          if (Math.abs((x - 16) + (y - 31) - 10) < 2 && distY > 1) c = 5;
          pset(x, y, c);
        }
      }
    }

    // Clean sleek side automated workshop entry door
    for (let y = 41; y <= 57; y++) {
      for (let x = 50; x <= 58; x++) {
        if (y === 41 || x === 50 || x === 58) pset(x, y, 2);
        else pset(x, y, x === 54 ? 9 : 8);
      }
    }
    pset(54, 39, (t % 12 < 6) ? 7 : 5); // door light
    // Upper side lab slit windows
    for (let x = 50; x <= 58; x++) {
      pset(x, 32, 6); pset(x, 33, 5);
    }
    commit(true);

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
    return canvas;
  };
})();
return android_repair_lab_16bit;
},
function(){
const cyber_data_fortress_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [12, 12, 22],      // 1: dark outline
    [24, 26, 40],      // 2: obsidian monolith deep
    [44, 48, 68],      // 3: obsidian monolith mid
    [76, 84, 114],     // 4: armor bevel highlight
    [124, 138, 174],   // 5: sharp metallic glint
    [18, 92, 168],     // 6: blue data slit dim
    [68, 198, 255],    // 7: blue data slit bright
    [214, 250, 255],   // 8: pulsing data white-blue core
    [156, 22, 38],     // 9: red summit lamp dim
    [248, 56, 68],     // 10: red summit lamp bright
    [255, 206, 206],   // 11: red flash core
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function gset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    main[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const redOn = (t % 12) < 6;
    const pulseWave = (t * 2) % 36; // vertical blue light pulse flows top -> bottom!

    main.fill(0);
    part.fill(0);

    // Flanking rooftop heavy industrial cooling stacks (NO sky!)
    for (const sx of [16, 52]) {
      for (let y = 14; y <= 34; y++) {
        for (let x = sx; x <= sx + 6; x++) {
          pset(x, y, y === 14 ? 5 : x < sx + 2 ? 4 : x > sx + 4 ? 2 : 3);
        }
        if (y % 4 === 0) {
          for (let x = sx + 1; x <= sx + 5; x++) pset(x, y, 2);
        }
      }
    }
    commit(true);

    // Summit spire mast & blinking red aviation warning beacon!
    for (let y = 9; y <= 17; y++) pset(37, y, 4);
    pset(37, 8, redOn ? 11 : 10);
    if (redOn) {
      gset(35, 8, 10); gset(39, 8, 10);
      gset(37, 6, 10);
    }
    commit(true);

    // Huge windowless obsidian trapezoidal monolith data fortress!
    for (let y = 17; y <= 65; y++) {
      const u = (y - 17) / 48;
      const hw = Math.round(13 + u * 13);
      for (let dx = -hw; dx <= hw; dx++) {
        // Brutalist faceted armor planes (no glass windows!)
        let c = 3;
        if (y <= 19) c = dx < 4 ? 5 : 4;
        else if (dx <= -hw + 3) c = dx === -hw ? 5 : 4;
        else if (dx >= hw - 4) c = 2;
        else if (Math.abs(dx) === hw - 7 && y > 22) c = 1; // deep angled buttress crease
        // Heavy stepped armor band ribs
        if (y === 31 || y === 46 || y === 58) c = dx < 0 ? 4 : 2;
        if (y >= 62) c = 2;
        pset(37 + dx, y, c);
      }
    }

    // Vertical row of glowing blue data slits pulsing downward top -> bottom!
    const slitCols = [-9, -3, 3, 9];
    for (let ci = 0; ci < slitCols.length; ci++) {
      const sx = 37 + slitCols[ci];
      for (let y = 23; y <= 57; y++) {
        // Dotted vertical server rack slit channels
        if (y === 31 || y === 46) continue;
        const dist = Math.abs(((y - 23) + ci * 5 - pulseWave + 72) % 36);
        let c = 6;
        if (dist <= 2) c = 8;
        else if (dist <= 6) c = 7;
        pset(sx, y, c);
        if (ci === 1 || ci === 2) pset(sx + 1, y, c === 8 ? 7 : 6);
      }
    }

    // Armored sealed bunker vault door slot at base center
    for (let y = 59; y <= 65; y++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (y === 59 || Math.abs(dx) === 5) pset(37 + dx, y, 4);
        else pset(37 + dx, y, 2);
      }
    }
    pset(37, 62, redOn ? 10 : 7);
    commit(true);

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
    return canvas;
  };
})();
return cyber_data_fortress_16bit;
},
function(){
const space_warp_gate_16bit = (() => {
  const S = 74;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 16, 36],      // 1: dark outline
    [28, 42, 82],      // 2: navy ring deep
    [48, 72, 128],     // 3: navy ring mid
    [118, 134, 164],   // 4: silver ring deep
    [176, 190, 218],   // 5: silver ring bright
    [238, 244, 255],   // 6: pure white metallic specular
    [46, 26, 118],     // 7: subspace vortex deep violet
    [98, 52, 206],     // 8: subspace vortex purple-blue
    [76, 146, 248],    // 9: swirling electric blue
    [146, 224, 255],   // 10: node / vortex cyan bright
    [234, 252, 255],   // 11: blazing white-cyan node core
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rot = (t / N) * Math.PI * 2;
    const cx = 37, cy = 37;
    const activeNode = Math.floor(t / 6) % 6;

    main.fill(0);
    part.fill(0);

    // Swirling blue-purple subspace warp vortex membrane inside ring! (NO stars!)
    const R_in = 19.5;
    for (let dy = -20; dy <= 20; dy++) {
      for (let dx = -20; dx <= 20; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R_in) continue;
        const ang = Math.atan2(dy, dx);
        const swirl = Math.sin(ang * 4 + d * 0.42 - rot * 2);
        let c = 7;
        if (d < 4.5 + Math.sin(rot * 2) * 0.8) c = 11;
        else if (d < 8.5) c = swirl > 0 ? 10 : 9;
        else if (swirl > 0.45) c = 10;
        else if (swirl > -0.1) c = 9;
        else if (swirl > -0.6) c = 8;
        else c = 7;
        // Subtle vortex pixel crispness near center
        if (d > 17 && ((dx + dy) & 1)) c = 10;
        pset(cx + dx, cy + dy, c);
      }
    }

    // Massive silver & navy circular warp gate ring framing portal!
    const R_out = 26.5;
    for (let dy = -28; dy <= 28; dy++) {
      for (let dx = -28; dx <= 28; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > R_out || d < R_in - 0.5) continue;
        const ang = Math.atan2(dy, dx);
        const seg = Math.abs(Math.sin(ang * 6));
        let c = 3;
        if (d >= R_out - 2.3) {
          c = (dx < 2 && dy < 2) ? 6 : dy > 10 ? 2 : 5;
        } else if (d <= R_in + 1.8) {
          c = 5; // gleaming silver inner ring lip
        } else if (seg < 0.14) {
          c = 2; // structural ring armor seams
        } else if (d > 22.2) {
          c = (dx < 0 && dy < 0) ? 5 : 4;
        } else {
          c = (dy < 0) ? 3 : 2;
        }
        pset(cx + dx, cy + dy, c);
      }
    }

    // 4 heavy bolted silver stabilization brackets around cardinal points
    for (const [bx, by] of [[cx, 9], [cx, 65], [9, cy], [65, cy]]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
          pset(bx + dx, by + dy, (dx < 0 || dy < 0) ? 6 : 4);
        }
      }
    }

    // EXACTLY 6 glowing energy nodes around inner ring lighting up sequentially!
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 6;
      const nx = Math.round(cx + Math.cos(a) * 20.5);
      const ny = Math.round(cy + Math.sin(a) * 20.5);
      const lit = (i === activeNode || i === ((activeNode + 5) % 6));
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > 3) continue;
          pset(nx + dx, ny + dy, lit ? (dx === 0 && dy === 0 ? 11 : 10) : 2);
        }
      }
    }
    commit(true);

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
    return canvas;
  };
})();
return space_warp_gate_16bit;
},
function(){
const sky_landing_pad_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [20, 22, 38],      // 1: dark outline
    [68, 76, 98],      // 2: deck gray deep
    [118, 128, 152],   // 3: deck gray mid
    [172, 184, 208],   // 4: deck gray bright
    [224, 232, 246],   // 5: deck markings / glint
    [22, 134, 218],    // 6: blue hover thrust outer
    [98, 224, 255],    // 7: blue hover thrust bright
    [224, 252, 255],   // 8: thrust white-cyan core
    [214, 108, 24],    // 9: perimeter guide lamp orange dim
    [255, 198, 68],    // 10: perimeter guide lamp orange bright
    [255, 244, 168],   // 11: lamp hot core
    [34, 48, 78],      // 12: booth dark glass
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function gset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    main[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 1.45);
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const oy = bob;
    const seq = Math.floor(t / 3) % 8;

    main.fill(0);
    part.fill(0);

    // Pulsing blue hover propulsion jets underneath platform (NO sky!)
    const fl = 6 + Math.round(pulse * 5);
    for (const [jx, jy] of [[22, 47], [37, 50], [52, 47]]) {
      for (let j = 0; j < fl; j++) {
        const y = jy + oy + j;
        const frac = j / Math.max(1, fl - 1);
        const hw = Math.max(1, Math.round(4 - frac * 3));
        for (let dx = -hw; dx <= hw; dx++) {
          if (frac > 0.65 && ((dx + j + t) & 1)) continue;
          gset(jx + dx, y, frac < 0.35 && Math.abs(dx) <= 1 ? 8 : frac < 0.72 ? 7 : 6);
        }
      }
    }

    // Thick gray octagonal hovering landing pad deck (3/4 oblique perspective, NO text!)
    // Side hull thickness
    for (let y = 37; y <= 46; y++) {
      const u = (y - 37) / 9;
      const hw = Math.round(27 - u * 4);
      for (let dx = -hw; dx <= hw; dx++) {
        let c = y >= 43 ? 2 : dx < -12 ? 4 : dx > 12 ? 2 : 3;
        if (dx === -15 || dx === 15) c = 2; // octagonal bevel corners
        pset(37 + dx, y + oy, c);
      }
    }
    // Flat octagonal upper landing deck
    for (let dy = -11; dy <= 10; dy++) {
      const ad = Math.abs(dy);
      const hw = ad <= 4 ? 27 : Math.max(15, 27 - (ad - 4) * 2);
      for (let dx = -hw; dx <= hw; dx++) {
        let c = 3;
        if (ad === 11 || ad === 10 || Math.abs(dx) >= hw - 2) c = 4;
        else if (dx < -4 && dy < 0) c = 4;
        // Clean concentric landing circle ring (NO letters/H!)
        const d = Math.hypot(dx / 15.5, dy / 6.2);
        if (d > 0.85 && d <= 1.0) c = 5;
        else if (d < 0.25) c = 10; // central glowing target bullseye
        pset(37 + dx, 36 + oy + dy, c);
      }
    }
    // Underside engine cowling housings
    for (const [jx, jy] of [[22, 45], [37, 48], [52, 45]]) {
      for (let x = jx - 5; x <= jx + 5; x++) {
        pset(x, jy + oy, 2);
        pset(x, jy + 1 + oy, Math.abs(x - jx) < 4 ? 7 : 2);
      }
    }
    commit(true);

    // Compact sleek air-traffic control booth perched on back-left edge
    for (let y = 16; y <= 29; y++) {
      for (let x = 14; x <= 26; x++) {
        let c = 4;
        if (y === 16) c = 5;
        else if (x > 22) c = 2;
        else if (y > 23) c = 3;
        pset(x, y + oy, c);
      }
    }
    // Control tower wrap windows
    for (let x = 16; x <= 24; x++) {
      if (x === 20) continue;
      pset(x, 19 + oy, 7); pset(x, 20 + oy, 12);
    }
    // Rooftop blinking radar antenna
    for (let y = 11; y <= 15; y++) pset(20, y + oy, 4);
    pset(20, 10 + oy, (t % 12 < 6) ? 11 : 9);
    commit(true);

    // 8 sequential orange perimeter guide lamps lighting around octagon deck rim!
    const lamps = [
      [14, 34], [21, 27], [37, 26], [53, 27],
      [60, 34], [54, 42], [37, 44], [20, 42],
    ];
    for (let i = 0; i < lamps.length; i++) {
      const [lx, ly] = lamps[i];
      const lit = (i === seq || i === ((seq + 7) % 8));
      pset(lx, ly + oy, lit ? 11 : 9);
      pset(lx + 1, ly + oy, lit ? 10 : 9);
    }
    commit(true);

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
    return canvas;
  };
})();
return sky_landing_pad_16bit;
},
function(){
const terra_weather_tower_16bit = (() => {
  const S = 74;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 42],      // 1: dark outline
    [138, 150, 174],   // 2: white spire shade
    [198, 210, 228],   // 3: white spire mid
    [244, 248, 255],   // 4: pure white highlight
    [28, 128, 206],    // 5: cyan core deep
    [96, 222, 255],    // 6: cyan core bright
    [224, 252, 255],   // 7: soft cloud vapor white-cyan
    [156, 232, 252],   // 8: vapor edge mist
    [76, 86, 112],     // 9: ring steel trim
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function gset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    main[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  function drawCloudPuff(cx, cy, r, fade) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        if (Math.hypot(dx / (r + 1.2), dy / Math.max(1, r)) > 1.0) continue;
        if (fade && ((dx + dy) & 1)) continue;
        gset(cx + dx, cy + dy, dy < 0 && !fade ? 7 : 8);
      }
    }
  }

  function drawTiltedRing(cx, cy, rx, ry, tiltSign, front, spin) {
    for (let dy = -ry - 5; dy <= ry + 5; dy++) {
      for (let dx = -rx - 2; dx <= rx + 2; dx++) {
        const lx = dx;
        const ly = dy - dx * 0.22 * tiltSign;
        if (front && ly < 0) continue;
        if (!front && ly >= 0) continue;
        const dOut = Math.hypot(lx / (rx + 1.5), ly / (ry + 1.5));
        const dIn = Math.hypot(lx / Math.max(1, rx - 1.8), ly / Math.max(1, ry - 1.8));
        if (dOut > 1.0 || dIn < 1.0) continue;
        const ang = Math.atan2(ly / ry, lx / rx) + spin;
        const dot = Math.sin(ang * 3) > 0.65;
        pset(cx + dx, cy + dy, dot ? 6 : dy < 0 ? 4 : 3);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const cx = 37;

    main.fill(0);
    part.fill(0);

    // Expanding soft pale-cyan vapor cloud wisps drifting off weather core apex! (NO sky!)
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 9) % N) / N;
      const side = (i % 2 === 0) ? -1 : 1;
      const px = Math.round(cx + side * (4 + u * 16));
      const py = Math.round(18 - u * 11 + Math.sin(u * 4 + i) * 1.5);
      const rad = u < 0.3 ? 2 : u < 0.7 ? 3 : 2;
      drawCloudPuff(px, py, rad, u > 0.55);
    }

    // Back halves of 3 rotating tilted rings encircling upper cyan core!
    drawTiltedRing(cx, 22, 16, 4.5, 1, false, phase);
    drawTiltedRing(cx, 22, 13, 3.8, -1, false, -phase + 0.8);
    drawTiltedRing(cx, 22, 10, 6.2, 0.4, false, phase * 1.5);
    commit(true);

    // Slender streamlined white futuristic spire tower rising to weather core
    for (let y = 26; y <= 65; y++) {
      const u = (y - 26) / 39;
      let hw = Math.round(3 + Math.pow(u, 1.8) * 12);
      if (y === 65) hw = 16;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = 3;
        if (dx <= -hw + 2) c = 4;
        else if (dx >= hw - 2) c = 2;
        else if (y <= 34 && dx === 0) c = 6; // glowing vertical conduit line
        if ((y === 40 || y === 51 || y === 60) && Math.abs(dx) < hw) c = 5;
        // Curved sleek aerodynamic side fins near base
        if (y >= 53 && y <= 63 && Math.abs(dx) >= hw - 3) c = dx < 0 ? 4 : 9;
        pset(cx + dx, y, c);
      }
    }
    commit(true);

    // Glowing cyan atmospheric control core orb atop spire!
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.1) continue;
        let c = 5;
        if (d < 2.6 + pulse * 0.8) c = 7;
        else if (d < 4.5) c = 6;
        else if (dx < 0 && dy < 0) c = 6;
        pset(cx + dx, 22 + dy, c);
      }
    }
    commit(true);

    // Front halves of all 3 rotating weather-control rings wrapping in front of glowing core!
    drawTiltedRing(cx, 22, 16, 4.5, 1, true, phase);
    drawTiltedRing(cx, 22, 13, 3.8, -1, true, -phase + 0.8);
    drawTiltedRing(cx, 22, 10, 6.2, 0.4, true, phase * 1.5);
    commit(true);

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
    return canvas;
  };
})();
return terra_weather_tower_16bit;
},
function(){
const asteroid_mining_rig_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 20, 32],      // 1: dark outline
    [54, 56, 68],      // 2: asteroid rock deep
    [92, 96, 112],     // 3: asteroid rock mid
    [138, 142, 158],   // 4: asteroid rock highlight
    [142, 92, 16],     // 5: yellow derrick truss deep
    [214, 156, 28],    // 6: yellow derrick truss mid
    [252, 208, 52],    // 7: yellow derrick highlight
    [32, 86, 156],     // 8: blue fuel tank deep
    [58, 154, 232],    // 9: blue fuel tank mid
    [146, 224, 255],   // 10: fuel tank specular
    [186, 198, 218],   // 11: drill shaft steel
    [248, 128, 32],    // 12: work lamp orange dim
    [255, 228, 108],   // 13: work lamp bright flash
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function gset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    main[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  function line(x0, y0, x1, y1, c, w = 2) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= steps; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / steps);
      const y = Math.round(y0 + (y1 - y0) * k / steps);
      for (let dy = 0; dy < w; dy++) {
        for (let dx = 0; dx < w; dx++) pset(x + dx, y + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const pump = Math.round(Math.sin((t / N) * Math.PI * 4) * 3.0); // central drill pumps up & down!
    const lampOn = (t % 8) < 4;

    main.fill(0);
    part.fill(0);

    // Craggy lumpy gray floating asteroid boulder mass at bottom! (NO stars/bg)
    const cx = 37, cy = 53;
    for (let dy = -12; dy <= 11; dy++) {
      for (let dx = -25; dx <= 25; dx++) {
        const ang = Math.atan2(dy, dx);
        const lumpy = 1.0 + 0.14 * Math.sin(ang * 5 + 0.6) + 0.08 * Math.cos(ang * 7);
        const d = Math.hypot(dx / 23.5, dy / 10.2) / lumpy;
        if (d > 1.0) continue;
        let c = 3;
        if (dy < -4 && dx < 8) c = 4;
        else if (dy > 4 || dx > 12) c = 2;
        // Craggy rock craters
        if (Math.hypot(dx + 12, dy - 2) < 3.8 || Math.hypot(dx - 11, dy + 1) < 3.2) c = 2;
        if (Math.hypot(dx + 13, dy - 1) < 1.5) c = 4;
        pset(cx + dx, cy + dy, c);
      }
    }
    commit(true);

    // Twin blue cylindrical fuel storage tanks bolted onto right side of rig base
    for (const tx of [48, 56]) {
      for (let y = 32; y <= 46; y++) {
        for (let dx = -3; dx <= 3; dx++) {
          let c = 9;
          if (dx === -2 || dx === -1) c = 10;
          else if (dx >= 2) c = 8;
          if (y === 32 || y === 39 || y === 46) c = dx < 0 ? 11 : 8;
          pset(tx + dx, y, c);
        }
      }
    }
    commit(true);

    // Yellow steel lattice derrick truss tower anchored atop asteroid!
    line(22, 46, 30, 12, 6, 3);
    line(22, 46, 30, 12, 7, 1);
    line(44, 46, 36, 12, 5, 3);
    // Horizontal & X-braced yellow cross trusses
    for (const [y0, y1, x0L, x0R, x1L, x1R] of [
      [38, 46, 24, 42, 22, 44],
      [27, 38, 27, 39, 24, 42],
      [16, 27, 29, 37, 27, 39],
    ]) {
      line(x0L, y0, x0R, y0, 7, 2);
      line(x0L, y0, x1R, y1, 6, 1);
      line(x0R, y0, x1L, y1, 5, 1);
    }
    // Top crane pulley cap & blinking orange beacon lamp!
    for (let x = 28; x <= 38; x++) {
      pset(x, 11, 7); pset(x, 12, 6);
    }
    pset(33, 9, lampOn ? 13 : 12);
    pset(33, 10, 12);
    if (lampOn) { gset(31, 9, 13); gset(35, 9, 13); gset(33, 7, 13); }
    commit(true);

    // Heavy vertical drilling shaft plunging & pumping into asteroid rock!
    const dyShaft = pump;
    for (let y = 13 + dyShaft; y <= 46; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        let c = dx < 0 ? 11 : dx === 2 ? 2 : 3;
        // Spiral auger grooves moving with drill!
        if ((y - dyShaft) % 4 === 0) c = 2;
        pset(33 + dx, y, c);
      }
    }
    // Big yellow drill motor housing carriage block sliding up/down shaft
    for (let y = 21 + dyShaft; y <= 28 + dyShaft; y++) {
      for (let x = 28; x <= 38; x++) {
        pset(x, y, y < 23 + dyShaft ? 7 : y > 26 + dyShaft ? 5 : 6);
      }
    }
    // Subtle tiny excavation dust sparks popping around base hole!
    if (pump > 1) {
      gset(28, 46, 4); gset(38, 46, 4); gset(30, 44, 13);
    }
    commit(true);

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
    return canvas;
  };
})();
return asteroid_mining_rig_16bit;
},
function(){
const neon_cyber_diner_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 14, 28],      // 1: dark outline
    [28, 32, 58],      // 2: dark navy deep
    [48, 56, 94],      // 3: dark navy mid
    [138, 152, 178],   // 4: silver chrome deep
    [198, 210, 232],   // 5: silver chrome bright
    [248, 250, 255],   // 6: pure white chrome / steam
    [206, 38, 134],    // 7: pink neon dim
    [255, 108, 206],   // 8: pink neon bright
    [255, 224, 246],   // 9: pink hot core
    [22, 138, 218],    // 10: cyan neon dim
    [98, 226, 255],    // 11: cyan neon bright
    [224, 252, 255],   // 12: cyan hot core
    [214, 146, 56],    // 13: warm cozy diner interior amber
    [255, 222, 128],   // 14: warm diner glass glow
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function gset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    main[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const bandShift = Math.floor(t / 3) % 8;

    main.fill(0);
    part.fill(0);

    // Rising white steam wisps curling gently out of rooftop kitchen exhaust vent! (NO text/people)
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 6) % N) / N;
      const sx = Math.round(52 + Math.sin(u * Math.PI * 2 + i) * 2.5);
      const sy = Math.round(24 - u * 16);
      const rad = u < 0.35 ? 2 : u < 0.7 ? 3 : 2;
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          if (Math.hypot(dx, dy) > rad) continue;
          if (u > 0.62 && ((dx + dy + t) & 1)) continue;
          gset(sx + dx, sy + dy, dy < 0 ? 6 : 5);
        }
      }
    }

    // Rooftop kitchen exhaust hood pipe vent
    for (let y = 24; y <= 31; y++) {
      for (let x = 49; x <= 55; x++) {
        pset(x, y, y === 24 ? 6 : x < 51 ? 5 : 4);
      }
    }
    // Small roof AC unit on left
    for (let y = 26; y <= 30; y++) {
      for (let x = 18; x <= 28; x++) pset(x, y, y === 26 ? 5 : x > 25 ? 2 : 3);
    }
    commit(true);

    // Sleek streamlined retro-futuristic silver & dark-navy metal diner building!
    for (let y = 30; y <= 57; y++) {
      let xL = 9, xR = 65;
      if (y === 30) { xL = 14; xR = 60; }
      else if (y === 31) { xL = 11; xR = 63; }
      else if (y === 32) { xL = 10; xR = 64; }
      else if (y >= 55) { xL = 10; xR = 64; }

      for (let x = xL; x <= xR; x++) {
        let c = 4;
        if (y <= 32) c = x < 42 ? 6 : 5;
        else if (y >= 52) c = 2; // dark navy lower skirt
        else if (y >= 49) c = 3;
        else if (x <= 12 || x >= 62) c = 3;
        // Ribbed horizontal chrome diner siding stripes
        if (y === 34 || y === 47) c = 5;
        pset(x, y, c);
      }
    }

    // Double sequential pink & cyan neon tube bands wrapping roofline!
    for (let x = 10; x <= 64; x++) {
      const seg = Math.floor((x - 10) / 7);
      const pinkHot = (seg % 2 === 0) ? (bandShift < 4) : (bandShift >= 4);
      const cyanHot = !pinkHot;
      pset(x, 35, pinkHot ? 9 : 8);
      pset(x, 36, 7);
      pset(x, 38, cyanHot ? 12 : 11);
      pset(x, 39, 10);
    }

    // Wide horizontal warm-lit diner front glass bay (NO text/people!)
    for (let y = 41; y <= 49; y++) {
      for (let x = 14; x <= 49; x++) {
        if (x === 26 || x === 38) { pset(x, y, 5); continue; } // vertical chrome glass mullions
        let c = 13;
        if (y <= 43) c = 14; // warm overhead interior lamp glow
        else if (y >= 47) c = 2; // empty counter silhouette
        // Crisp diagonal glass specular highlight
        if (Math.abs((x - 15) + (y - 41) - 10) < 2 && y < 47) c = 6;
        pset(x, y, c);
      }
    }

    // Sleek dark sliding diner entrance door at right end
    for (let y = 41; y <= 55; y++) {
      for (let x = 52; x <= 60; x++) {
        if (y === 41 || x === 52 || x === 60) pset(x, y, 5);
        else pset(x, y, y < 48 ? 13 : 2);
      }
    }
    pset(56, 46, 8);
    // Tiny chrome awning overhang above door
    for (let x = 51; x <= 61; x++) pset(x, 40, 6);
    commit(true);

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
    return canvas;
  };
})();
return neon_cyber_diner_16bit;
},
function(){
const hydro_dome_tower_16bit = (() => {
  const S = 74;
  const N = 30;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [20, 18, 36],      // 1: dark outline
    [138, 152, 178],   // 2: silver frame shade
    [198, 210, 228],   // 3: silver frame mid
    [248, 250, 255],   // 4: pure white / grow light bright
    [28, 44, 76],      // 5: dark glass interior
    [76, 148, 208],    // 6: glass cool cyan sheen
    [152, 226, 255],   // 7: glass specular reflection
    [28, 108, 48],     // 8: farm greenery deep
    [54, 184, 78],     // 9: farm greenery mid
    [128, 244, 114],   // 10: farm greenery bright
    [146, 52, 218],    // 11: purple grow light dim
    [224, 134, 255],   // 12: purple grow light bright
    [255, 224, 118],   // 13: warm elevator car light
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || x >= S - 2 || y < 2 || y >= S - 2) return;
    part[y * S + x] = c;
  }

  function commit(outline = true) {
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (part[i]) main[i] = part[i];
        else if (outline && (part[i - 1] || part[i + 1] || part[i - S] || part[i + S])) main[i] = 1;
      }
    }
    part.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const litFloor = Math.floor(t / 6) % 5; // sequential grow-light activation bottom -> top!
    const elevY = Math.round(37 + Math.sin(phase) * 19);

    main.fill(0);
    part.fill(0);

    // Tall cylindrical all-glass vertical hydroponic skyscraper (NO sky!)
    // Rooftop white-silver dome crown cap
    for (let dy = -6; dy <= 0; dy++) {
      const hw = Math.round(16 * Math.sqrt(Math.max(0, 1 - (dy / 6.5) ** 2)));
      for (let dx = -hw; dx <= hw; dx++) {
        pset(37 + dx, 14 + dy, dy <= -4 ? 4 : dx > 6 ? 2 : 3);
      }
    }
    commit(true);

    // Glass tower interior shell (y: 14..59, x: 21..53)
    for (let y = 14; y <= 60; y++) {
      for (let x = 21; x <= 53; x++) {
        if (x === 21 || x === 53) pset(x, y, 3);
        else if (x === 22 || x === 52) pset(x, y, 6);
        else pset(x, y, 5);
      }
    }

    // EXACTLY 5 stacked circular green hydroponic farm discs inside glass tower!
    for (let f = 0; f < 5; f++) {
      const fy = 55 - f * 9; // bottom=0 (y=55) up to top=4 (y=19)
      const isLit = (f === litFloor);
      const isWhiteGlow = (f % 2 === 1);
      // Circular white floor disc slab
      for (let dx = -15; dx <= 15; dx++) {
        pset(37 + dx, fy, dx < 2 ? 4 : 3);
        pset(37 + dx, fy + 1, 2);
      }
      // Lush leafy green circular farm crops on disc!
      for (let dx = -13; dx <= 13; dx++) {
        if (Math.abs(dx) <= 2) continue; // central elevator shaft clearance
        const mound = (Math.abs(dx) % 5 < 3) ? 3 : 2;
        for (let dy = 1; dy <= mound; dy++) {
          let c = dy === mound ? 10 : dy === 2 ? 9 : 8;
          if (!isLit && dy === mound && ((dx + f) & 1)) c = 9;
          pset(37 + dx, fy - dy, c);
        }
      }
      // Ceiling grow-light strip under slab above (alternating purple & bright white!)
      for (let dx = -12; dx <= 12; dx++) {
        if (Math.abs(dx) <= 2) continue;
        let lc;
        if (isWhiteGlow) lc = isLit ? 4 : 7;
        else lc = isLit ? 12 : 11;
        pset(37 + dx, fy - 6, lc);
      }
    }

    // Central transparent elevator shaft & smooth glowing vertical elevator car!
    for (let y = 15; y <= 59; y++) {
      pset(35, y, 2); pset(39, y, 2);
      if (Math.abs(y - elevY) <= 2) {
        pset(36, y, 13); pset(37, y, 4); pset(38, y, 13);
      } else {
        pset(36, y, 5); pset(37, y, 6); pset(38, y, 5);
      }
    }

    // Subtle crisp vertical glass facade sheen streaks
    for (let y = 15; y <= 59; y++) {
      if ((y % 4) !== 0) pset(24, y, 7);
      if (y < 48 && (y % 3) === 0) pset(50, y, 6);
    }

    // Sturdy silver cylindrical base foundation plinth
    for (let y = 60; y <= 65; y++) {
      const hw = y >= 63 ? 18 : 17;
      for (let dx = -hw; dx <= hw; dx++) {
        pset(37 + dx, y, y === 60 ? 4 : dx < -8 ? 3 : dx > 9 ? 2 : 3);
      }
    }
    commit(true);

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
    return canvas;
  };
})();
return hydro_dome_tower_16bit;
}
]);
