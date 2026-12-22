window.pixelBatch("3431-16bit",[
function(){
const delivery_rover_bot_16bit = (() => {
  const S = 66;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 42],      // 1: dark outline
    [152, 166, 192],   // 2: white body shade
    [216, 224, 238],   // 3: white body mid
    [248, 250, 255],   // 4: pure white specular
    [28, 134, 206],    // 5: cyan accent deep
    [88, 218, 255],    // 6: cyan accent bright
    [214, 250, 255],   // 7: cyan wave hot core
    [22, 26, 40],      // 8: black visor / tire deep
    [54, 62, 82],      // 9: tire mid / chassis dark
    [122, 136, 162],   // 10: alloy rim / pole silver
    [242, 114, 56],    // 11: cute orange safety flag
    [255, 194, 98],    // 12: flag top highlight
  ];

  const main = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);

  function pset(x, y, c) {
    x = (x | 0) - 4; y = (y | 0) - 2;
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
    const bounce = (t % 6 === 0 || t % 6 === 3) ? -1 : 0;
    const oy = bounce;

    main.fill(0);
    part.fill(0);

    // Tall rear safety flag pole with fluttering little orange pennant (no text!)
    for (let y = 12; y <= 31; y++) {
      pset(18, y + oy, y < 18 ? 4 : 10);
      pset(19, y + oy, 9);
    }
    // Waving orange safety flag
    for (let i = 0; i < 10; i++) {
      const wave = Math.round(Math.sin(phase * 2 - i * 0.65) * 1.3);
      const fy = 13 + oy + wave;
      const fh = i < 7 ? 4 : Math.max(1, 10 - i);
      for (let dy = 0; dy < fh; dy++) {
        pset(20 + i, fy + dy, dy === 0 ? 12 : 11);
      }
    }
    commit(true);

    // Cute rounded boxy white & cyan cargo rover body (right-facing)
    for (let y = 26; y <= 48; y++) {
      let xL = 13, xR = 60;
      if (y === 26) { xL = 17; xR = 54; }
      else if (y === 27) { xL = 15; xR = 56; }
      else if (y === 28) { xL = 14; xR = 58; }
      else if (y > 45) { xL = 15; xR = 58; }

      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (y <= 29) c = x < 40 ? 4 : 3;
        else if (y >= 44) c = 9; // dark undercarriage bumper skirt
        else if (y >= 41) c = 2;
        else if (x <= 15) c = 2;
        // Bold cyan trim stripe hugging cargo lid & lower flank
        if (y === 31 || y === 32) c = y === 31 ? 6 : 5;
        if (y === 41 && x >= 15 && x <= 46) c = 5;
        if (y === 40 && x >= 15 && x <= 46) c = 6;
        // Cargo hatch lid seam
        if (x === 45 && y > 26 && y < 44) c = 2;
        pset(x, y + oy, c);
      }
    }

    // Black front visor face screen (right side) with gently waving cyan sine line!
    for (let y = 30; y <= 40; y++) {
      const xR = y < 33 ? 58 + (y - 30) : 60;
      for (let x = 47; x <= xR; x++) {
        if ((y === 30 || y === 40) && x === xR) continue;
        pset(x, y + oy, 8);
      }
    }
    // Animated friendly blue wave line glowing on black visor
    for (let x = 48; x <= 58; x++) {
      const wy = 35 + oy + Math.round(Math.sin((x - 48) * 0.65 - phase * 2) * 1.9);
      pset(x, wy, (x % 3 === 0) ? 7 : 6);
    }
    // Subtle corner glass glint
    pset(49, 31 + oy, 4); pset(50, 31 + oy, 6);
    // Tiny rear red brake light pixel
    pset(13, 37 + oy, 11); pset(13, 38 + oy, 11);
    commit(true);

    // Lower suspension strut rail linking 3 visible near wheels (+ 3 subtle far side wheels = 6!)
    // Actually draw 6 distinct chunky wheels across bottom in slight oblique row!
    const backWheels = [20, 37, 54];
    for (const bx of backWheels) {
      for (let dy = -3; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (Math.hypot(dx, dy) > 4.2) continue;
          pset(bx + dx, 48 + dy, 8);
        }
      }
    }
    commit(true);

    // 3 big foreground near wheels (clearly showing 6-wheel bogie silhouette!)
    const frontWheels = [19, 36, 53];
    const rot = (t / N) * Math.PI * 2;
    for (let i = 0; i < 3; i++) {
      const wx = frontWheels[i], wy = 52;
      const R = 5;
      for (let dy = -R; dy <= R; dy++) {
        for (let dx = -R; dx <= R; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > R + 0.1) continue;
          if (d <= 2.1) {
            // Cyan-ringed rotating hubcap
            const ang = Math.atan2(dy, dx) - rot;
            pset(wx + dx, wy + dy, Math.sin(ang * 2) > 0.3 ? 6 : 10);
          } else {
            const ang = Math.atan2(dy, dx) - rot;
            const tread = Math.sin(ang * 6) > 0.1;
            pset(wx + dx, wy + dy, tread ? (dy < 0 ? 9 : 8) : 8);
          }
        }
      }
      commit(true);
    }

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
return delivery_rover_bot_16bit;
},
function(){
const medical_nanopod_16bit = (() => {
  const S = 74;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 26, 38],      // 1: dark outline
    [152, 166, 188],   // 2: white shell shade
    [214, 224, 236],   // 3: white shell mid
    [248, 250, 255],   // 4: pure white specular
    [82, 158, 126],    // 5: pale mint-green trim deep
    [142, 224, 178],   // 6: pale mint-green trim mid
    [206, 248, 218],   // 7: mint highlight
    [34, 62, 68],      // 8: bed recess / interior dark
    [38, 198, 118],    // 9: scan beam green outer
    [108, 252, 164],   // 10: scan beam bright
    [222, 255, 228],   // 11: scan mote white-green core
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
    // Green ring scan arch glides smoothly back and forth along the empty bed!
    const scanX = Math.round(37 + Math.sin(phase) * 18);

    main.fill(0);
    part.fill(0);

    // Pedestal support base block under sleek medical bed
    for (let y = 47; y <= 55; y++) {
      const hw = y < 52 ? 17 : 21;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = y < 50 ? 2 : 8;
        if (dx < -10 && y < 52) c = 3;
        if (y === 50 && dx >= -12 && dx <= 12) c = 6; // glowing base strip
        pset(37 + dx, y, c);
      }
    }
    commit(true);

    // Smooth futuristic bed / irradiation deck platform (NO person!)
    for (let y = 40; y <= 47; y++) {
      const xL = y < 42 ? 10 : 8;
      const xR = y < 42 ? 64 : 66;
      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (y <= 41) c = x < 42 ? 4 : 7; // crisp white-mint mattress top
        else if (y === 42) c = 6;
        else if (y >= 46) c = 2;
        if (x === 16 || x === 58) c = 5;
        pset(x, y, c);
      }
    }
    // Slight angled pillow headrest at left end
    for (let x = 11; x <= 20; x++) {
      const h = x < 16 ? 2 : 1;
      for (let dy = 0; dy < h; dy++) pset(x, 39 - dy, dy === h - 1 ? 4 : 7);
    }
    // Small curved end-cap emitter housing left & right
    for (let y = 26; y <= 41; y++) {
      for (let x = 10; x <= 14; x++) {
        pset(x, y, y < 29 ? 4 : x === 10 ? 2 : 3);
      }
    }
    commit(true);

    // Back half of smooth sliding arch scanner halo behind the bed
    for (let dy = -21; dy <= 0; dy++) {
      const rx = 5, ry = 21;
      for (let dx = -rx; dx <= rx; dx++) {
        const dOut = Math.hypot(dx / rx, dy / ry);
        const dIn = Math.hypot(dx / 2.2, dy / 17.5);
        if (dOut > 1.0 || dIn < 1.0 || dx >= 0) continue;
        pset(scanX + dx, 41 + dy, dy < -12 ? 7 : 6);
      }
    }
    commit(true);

    // Glowing translucent green vertical scan laser curtain sweeping left<->right!
    for (let y = 24; y <= 39; y++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx !== 0 && ((y + t) & 1)) continue;
        gset(scanX + dx, y, dx === 0 ? 11 : 10);
      }
    }
    // Tiny floating shimmering medical nanotech healing motes trailing scan ring!
    for (let i = 0; i < 6; i++) {
      const mx = scanX + Math.round(Math.sin(phase * 2 + i * 1.4) * 5) - (Math.cos(phase) > 0 ? 3 : -3);
      const my = 26 + ((i * 5 + t) % 14);
      gset(mx, my, i % 2 === 0 ? 11 : 10);
    }

    // Main outer sleek white & pale-green fixed upper canopy arch rail guiding scanner
    for (let x = 11; x <= 62; x++) {
      const u = (x - 36.5) / 26;
      const archY = Math.round(16 + u * u * 7);
      for (let dy = 0; dy <= 4; dy++) {
        let c = dy === 0 ? 4 : dy === 1 ? 3 : dy === 2 ? 7 : dy === 3 ? 6 : 5;
        pset(x, archY + dy, c);
      }
    }
    // Right curved arch pillar support anchoring canopy rail to bed
    for (let y = 23; y <= 41; y++) {
      for (let x = 59; x <= 63; x++) {
        pset(x, y, x < 61 ? 4 : 5);
      }
    }
    commit(true);

    // Front glowing half of sliding white & green ring scanner hood
    for (let dy = -21; dy <= 1; dy++) {
      const rx = 5.5, ry = 21;
      for (let dx = -1; dx <= 6; dx++) {
        const dOut = Math.hypot(dx / rx, dy / ry);
        const dIn = Math.hypot(dx / 2.4, dy / 17);
        if (dOut > 1.0 || dIn < 1.0) continue;
        let c = 3;
        if (dy < -13) c = 4;
        else if (dx <= 1) c = 10; // bright green inner scan laser rim!
        else if (dx >= 4) c = 5;
        else c = 6;
        pset(scanX + dx, 41 + dy, c);
      }
    }
    // Crisp glowing pulse strip at top apex of moving arch
    pset(scanX, 19, 11); pset(scanX + 1, 19, 10);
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
return medical_nanopod_16bit;
},
function(){
const teleport_pad_device_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [20, 22, 40],      // 1: dark outline
    [76, 88, 114],     // 2: silver pad deep
    [136, 152, 178],   // 3: silver pad mid
    [196, 210, 232],   // 4: silver pad bright
    [244, 248, 255],   // 5: pure white metallic glint
    [26, 40, 68],      // 6: emitter core recess
    [22, 134, 216],    // 7: portal cyan deep
    [92, 224, 255],    // 8: portal cyan bright
    [224, 252, 255],   // 9: portal beam white-cyan core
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

  function drawCurvedPillar(baseX, baseY, leanDir, height, litPulse) {
    for (let j = 0; j <= height; j++) {
      const u = j / height;
      const cx = baseX + Math.round(leanDir * Math.sin(u * Math.PI * 0.72) * 8);
      const cy = baseY - j;
      const hw = u < 0.15 ? 3 : u > 0.85 ? 2 : 2;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = dx < 0 ? 4 : dx === hw ? 2 : 3;
        // Glowing inner cyan energy rail running up pillar!
        if (leanDir < 0 && dx === -1 && j > 3 && j < height - 2) c = litPulse > 0.45 ? 9 : 8;
        if (leanDir > 0 && dx === 1 && j > 3 && j < height - 2) c = litPulse > 0.45 ? 9 : 8;
        if (leanDir === 0 && dx === 0 && j > 3 && j < height - 2) c = litPulse > 0.45 ? 9 : 8;
        pset(cx + dx, cy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    // Beam rises swiftly, swirls bright, and gently converges back cleanly
    const beamAmt = Math.sin(phase) * 0.5 + 0.5;
    const beamH = 12 + Math.round(beamAmt * 29);

    main.fill(0);
    part.fill(0);

    // Back center curved energy pillar (pillar #1 of 3)
    drawCurvedPillar(37, 46, 0, 32, beamAmt);
    commit(true);

    // Stepped circular silver teleport platform pad (NO floor!)
    // Lower wider tier
    for (let dy = -7; dy <= 10; dy++) {
      const rx = 26, ry = 8.5;
      const y = 55 + dy;
      for (let dx = -rx; dx <= rx; dx++) {
        if (Math.hypot(dx / rx, (dy - 1) / ry) > 1.0 && dy > 0) continue;
        if (dy <= 0 && Math.hypot(dx / rx, dy / (ry - 2)) > 1.0) continue;
        let c = dy < 0 ? 4 : dy > 6 ? 2 : dx < -10 ? 4 : dx > 12 ? 2 : 3;
        if (dy === 3 && Math.abs(dx) < 23 && Math.abs(dx) % 8 === 0) c = 8; // rim LEDs
        pset(37 + dx, y, c);
      }
    }
    // Upper inner stepped glowing teleport disc
    for (let dy = -6; dy <= 6; dy++) {
      const rx = 20, ry = 6.2;
      for (let dx = -rx; dx <= rx; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        let c = 4;
        if (d > 0.85) c = dy < 0 ? 5 : 2;
        else if (d > 0.65) c = 8; // glowing inner ring
        else if (d > 0.35) c = 6;
        else c = beamAmt > 0.3 ? 9 : 7; // central core pad glow
        pset(37 + dx, 50 + dy, c);
      }
    }
    commit(true);

    // Swirling translucent rising cyan teleportation light column (no outline, dithered!)
    for (let j = 0; j < beamH; j++) {
      const y = 50 - j;
      const frac = j / Math.max(1, beamH - 1);
      const hw = Math.max(3, Math.round(11 - frac * 3 + Math.sin(phase * 2 + j * 0.35) * 1.5));
      for (let dx = -hw; dx <= hw; dx++) {
        const ad = Math.abs(dx);
        const swirl = Math.sin(j * 0.42 - phase * 2 + dx * 0.32);
        if (frac > 0.78 && ((dx + j + t) & 1)) continue;
        if (ad > hw - 1 || Math.abs(swirl) > 0.75) {
          gset(37 + dx, y, swirl > 0.75 ? 9 : 8);
        } else if (((dx + j) & 1) === 0) {
          gset(37 + dx, y, ad <= 3 ? 9 : 7);
        }
      }
    }
    // Crisp swirling energy spiral sparkles circling beam!
    for (let s = 0; s < 6; s++) {
      const u = ((t * 2 + s * 4) % 24) / 24;
      const sy = Math.round(48 - u * 34);
      const sx = Math.round(37 + Math.sin(u * Math.PI * 4 + s) * 11);
      if (sy >= 12) {
        gset(sx, sy, s % 2 === 0 ? 9 : 8);
      }
    }

    // Left & right curved glowing silver emitter pillars (pillars #2 & #3!)
    drawCurvedPillar(16, 51, 1, 31, beamAmt);
    commit(true);
    drawCurvedPillar(58, 51, -1, 31, beamAmt);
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
return teleport_pad_device_16bit;
},
function(){
const gravity_stabilizer_16bit = (() => {
  const S = 74;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [20, 16, 32],      // 1: dark outline
    [32, 34, 52],      // 2: obsidian ring deep
    [68, 72, 98],      // 3: obsidian ring mid
    [138, 86, 16],     // 4: gold trim deep
    [208, 152, 32],    // 5: gold trim mid
    [250, 206, 62],    // 6: gold trim bright
    [255, 244, 158],   // 7: gold specular glint
    [22, 86, 198],     // 8: gravity core deep blue
    [54, 178, 255],    // 9: gravity core bright cyan-blue
    [146, 232, 255],   // 10: gravity halo bright
    [232, 252, 255],   // 11: hot white-blue core
  ];

  // Depth-buffered 3D torus/ring renderer so 3 interlocking gyro rings weave cleanly in front/behind core!
  const colBuf = new Uint8Array(S * S);
  const zBuf = new Float32Array(S * S);
  const out = new Uint8Array(S * S);

  function zplot(x, y, z, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    const i = y * S + x;
    if (z > zBuf[i]) {
      zBuf[i] = z;
      colBuf[i] = c;
    }
  }

  function rotXYZ(x, y, z, ax, ay, az) {
    // Rotate X
    let y1 = y * Math.cos(ax) - z * Math.sin(ax);
    let z1 = y * Math.sin(ax) + z * Math.cos(ax);
    let x1 = x;
    // Rotate Y
    let x2 = x1 * Math.cos(ay) + z1 * Math.sin(ay);
    let z2 = -x1 * Math.sin(ay) + z1 * Math.cos(ay);
    let y2 = y1;
    // Rotate Z
    let x3 = x2 * Math.cos(az) - y2 * Math.sin(az);
    let y3 = x2 * Math.sin(az) + y2 * Math.cos(az);
    return [x3, y3, z2];
  }

  function drawRing3D(R, thick, ax, ay, az, isGoldDominant) {
    const segs = 132;
    const cross = 10;
    for (let i = 0; i < segs; i++) {
      const u = (i / segs) * Math.PI * 2;
      const cu = Math.cos(u), su = Math.sin(u);
      const isNode = (i % 33 === 0);
      for (let j = 0; j < cross; j++) {
        const v = (j / cross) * Math.PI * 2;
        const cv = Math.cos(v), sv = Math.sin(v);
        const rr = R + cv * thick;
        const lx = rr * cu;
        const ly = rr * su;
        const lz = sv * thick;
        const [rx, ry, rz] = rotXYZ(lx, ly, lz, ax, ay, az);
        // Surface normal shading from top-left light vector
        const nx = cv * cu, ny = cv * su, nz = sv;
        const [rnx, rny, rnz] = rotXYZ(nx, ny, nz, ax, ay, az);
        const lum = rnx * -0.45 + rny * -0.6 + rnz * 0.65;

        let c;
        if (isNode && rnz > 0.1) {
          c = 10; // bright blue graviton stabilizer node bead
        } else if (isGoldDominant ? (Math.abs(sv) < 0.72) : (Math.abs(sv) > 0.45)) {
          c = lum > 0.55 ? 7 : lum > 0.18 ? 6 : lum > -0.2 ? 5 : 4;
        } else {
          c = lum > 0.35 ? 6 : lum > 0.05 ? 3 : 2;
        }
        zplot(37 + rx, 37 + ry, rz, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = Math.sin(phase * 3) * 0.5 + 0.5;

    colBuf.fill(0);
    zBuf.fill(-9999);

    // Floating central vivid blue gravity core sphere (NO pedestal!)
    const coreR = 8.2 + pulse * 1.4;
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > coreR) continue;
        const z = Math.sqrt(Math.max(0, coreR * coreR - d * d));
        let c = 8;
        if (d < coreR * 0.48) c = pulse > 0.35 ? 11 : 10;
        else if (d < coreR * 0.78) c = dx < 2 && dy < 2 ? 10 : 9;
        else if (dx < -1 && dy < -1) c = 9;
        zplot(37 + dx, 37 + dy, z, c);
      }
    }

    // 3 interlocking black & gold gyroscopic rings spinning on independent axes!
    drawRing3D(25, 2.5, phase, phase * 0.5 + 0.4, 0.3, true);
    drawRing3D(20, 2.2, 0.8, phase * 1.0, phase * 0.5, false);
    drawRing3D(14.5, 1.9, -phase * 1.0 + 0.5, 0.6, phase * 1.0, true);

    // Clean 1px dark outline wrapping entire floating assembly
    out.set(colBuf);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (colBuf[i]) continue;
        if (colBuf[i - 1] || colBuf[i + 1] || colBuf[i - S] || colBuf[i + S]) out[i] = 1;
      }
    }

    // Subtle energy sparks orbiting core inside rings
    for (let s = 0; s < 4; s++) {
      const a = phase * 2 + (s * Math.PI) / 2;
      const px = Math.round(37 + Math.cos(a) * (10 + pulse * 1.5));
      const py = Math.round(37 + Math.sin(a) * (10 + pulse * 1.5));
      if (!out[py * S + px]) out[py * S + px] = pulse > 0.5 ? 11 : 10;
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
    return canvas;
  };
})();
return gravity_stabilizer_16bit;
},
function(){
const neural_link_chair_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 18, 32],      // 1: dark outline
    [34, 38, 52],      // 2: chair dark gray deep
    [64, 72, 92],      // 3: chair dark gray mid
    [104, 114, 138],   // 4: cushion bevel highlight
    [122, 136, 162],   // 5: silver arm deep
    [186, 198, 222],   // 6: silver arm bright
    [240, 246, 255],   // 7: pure metallic specular
    [22, 118, 198],    // 8: fiber cable blue dim
    [88, 224, 255],    // 9: cyan visor / pulse bright
    [224, 252, 255],   // 10: pulse hot white-cyan
    [26, 32, 46],      // 11: metal frame recess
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
    const phase = (t / N) * Math.PI * 2;
    const pulse = Math.sin(phase * 2) * 0.5 + 0.5;
    const sigPos = (t * 2) % 24;

    main.fill(0);
    part.fill(0);

    // Curved rear neural fiber-optic data cables pulsing cyan signals upward!
    for (let cIdx = 0; cIdx < 3; cIdx++) {
      const xOff = cIdx * 3;
      for (let i = 0; i <= 32; i++) {
        const u = i / 32; // 0 = base rear, 1 = top overhead boom
        const cx = Math.round(14 + xOff - Math.sin(u * Math.PI) * 5 + u * 16);
        const cy = Math.round(52 - u * 39);
        const dist = Math.abs((i + cIdx * 6 - sigPos + 48) % 24);
        const col = dist < 2 ? 10 : dist < 5 ? 9 : 8;
        pset(cx, cy, col);
        pset(cx + 1, cy, col === 10 ? 9 : 2);
      }
    }
    commit(true);

    // Heavy pedestal base & hydraulic recline frame
    for (let y = 55; y <= 62; y++) {
      const hw = y < 58 ? 16 : 20;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = y < 57 ? 4 : y > 60 ? 11 : 3;
        if (dx > 8) c = 2;
        pset(36 + dx, y, c);
      }
    }
    line(28, 55, 28, 43, 5, 4);
    line(42, 55, 46, 46, 5, 3);
    commit(true);

    // Thick arched silver overhead neural-link suspension boom arm!
    line(18, 44, 18, 17, 5, 4);
    line(18, 44, 18, 17, 6, 2);
    line(18, 17, 30, 11, 6, 4);
    line(18, 17, 30, 11, 7, 1);
    line(30, 11, 44, 15, 6, 4);
    line(44, 15, 44, 24, 5, 3);
    commit(true);

    // Sleek dark-gray reclining sci-fi chair seat, backrest, headrest & footrest (EMPTY — no person!)
    // Reclined backrest
    line(20, 26, 30, 46, 2, 8);
    line(21, 26, 31, 45, 3, 5);
    line(22, 27, 32, 43, 4, 2);
    // Headrest pad
    for (let y = 21; y <= 27; y++) {
      for (let x = 18; x <= 25; x++) pset(x, y, y < 23 ? 4 : x > 23 ? 2 : 3);
    }
    // Contoured seat cushion
    line(28, 45, 49, 45, 2, 7);
    line(28, 45, 49, 44, 3, 5);
    line(30, 44, 48, 44, 4, 2);
    // Angled legrest & footrest extending right
    line(48, 45, 59, 55, 3, 6);
    line(49, 44, 60, 54, 4, 2);
    // Sleek curved armrest rail
    line(31, 39, 45, 39, 6, 3);
    line(33, 41, 33, 45, 5, 2);
    // Faint glowing cyan console strip on armrest side
    for (let x = 35; x <= 42; x++) pset(x, 39, pulse > 0.5 ? 10 : 9);
    commit(true);

    // Lowered curved silver neural connection visor descending directly above headrest!
    for (let dy = -3; dy <= 5; dy++) {
      const xL = 33;
      const xR = dy < 1 ? 47 : 44;
      for (let x = xL; x <= xR; x++) {
        let c = dy < 0 ? 7 : dy > 3 ? 5 : 6;
        // Glowing blue wrap-around optical visor lens strip!
        if (dy >= 2 && dy <= 4 && x <= 41) {
          c = pulse > 0.45 ? 10 : 9;
          if (x === 33) c = 10;
        }
        pset(x, 25 + dy, c);
      }
    }
    // Vertical silver hinge connecting boom -> visor
    for (let y = 18; y <= 23; y++) { pset(43, y, 6); pset(44, y, 5); }
    commit(true);

    // Subtle soft blue emission sparkle below visor when active
    if (pulse > 0.4) {
      const g = (x, y, c) => { if (!main[y * S + x]) main[y * S + x] = c; };
      g(34, 32, 9); g(37, 33, 10); g(40, 32, 9);
    }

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
return neural_link_chair_16bit;
},
function(){
const orbital_relay_beacon_16bit = (() => {
  const S = 74;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [24, 20, 38],      // 1: dark outline
    [152, 166, 190],   // 2: white mast shade
    [214, 224, 238],   // 3: white mast mid
    [248, 250, 255],   // 4: pure white specular
    [156, 62, 16],     // 5: orange deep
    [226, 102, 24],    // 6: orange mid
    [255, 164, 52],    // 7: orange bright
    [26, 44, 88],      // 8: solar wing deep navy
    [48, 86, 158],     // 9: solar wing mid blue
    [98, 154, 226],    // 10: solar cell sheen
    [164, 22, 38],     // 11: red beacon dim
    [242, 54, 62],     // 12: red beacon bright
    [255, 184, 178],   // 13: red beacon hot core
    [48, 178, 242],    // 14: cyan radio wave outer
    [146, 234, 255],   // 15: cyan radio wave bright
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

  function drawMiniWing(x0, y0, x1, y1, h) {
    const minX = Math.min(x0, x1), maxX = Math.max(x0, x1);
    const minY = Math.min(y0, y1), maxY = Math.max(y0, y1);
    if (maxX - minX >= maxY - minY) {
      for (let x = minX; x <= maxX; x++) {
        for (let dy = -h; dy <= h; dy++) {
          const onFrame = Math.abs(dy) === h || x === minX || x === maxX;
          const grid = (x % 4 === 0) || dy === 0;
          pset(x, y0 + dy, onFrame ? 3 : grid ? 8 : (dy < 0 ? 10 : 9));
        }
      }
    } else {
      for (let y = minY; y <= maxY; y++) {
        for (let dx = -h; dx <= h; dx++) {
          const onFrame = Math.abs(dx) === h || y === minY || y === maxY;
          const grid = (y % 4 === 0) || dx === 0;
          pset(x0 + dx, y, onFrame ? 3 : grid ? 8 : (dx < 0 ? 10 : 9));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(phase) * 1.4);
    const bob = Math.round(Math.cos(phase) * 1.0);
    const cx = 37 + sway;
    const cy = 41 + bob;
    const lampOn = (t % 12) < 6;

    main.fill(0);
    part.fill(0);

    // Soft cyan concentric radio wave rings expanding from top red lamp! (NO stars!)
    const lx = cx, ly = cy - 23;
    for (let rIdx = 0; rIdx < 3; rIdx++) {
      const u = ((t + rIdx * 12) % N) / N;
      const rad = 5 + u * 16;
      if (rad > 20) continue;
      for (let a = 0; a < 48; a++) {
        const ang = (a / 48) * Math.PI * 2;
        const wx = Math.round(lx + Math.cos(ang) * rad);
        const wy = Math.round(ly + Math.sin(ang) * rad * 0.85);
        if (wy < 3 || wy >= S - 3 || wx < 3 || wx >= S - 3) continue;
        if (u > 0.68 && (a & 1)) continue;
        gset(wx, wy, u < 0.35 ? 15 : 14);
      }
    }

    // 4 compact solar wings radiating out on diagonal/cross booms!
    drawMiniWing(cx - 24, cy, cx - 10, cy, 4);
    drawMiniWing(cx + 10, cy, cx + 24, cy, 4);
    drawMiniWing(cx, cy + 10, cx, cy + 22, 4);
    drawMiniWing(cx - 22, cy - 10, cx - 12, cy - 10, 3);
    commit(true);

    // White & orange cross-shaped antenna arms framing central hub
    for (let x = cx - 25; x <= cx + 25; x++) {
      pset(x, cy, x < cx ? 4 : 3);
    }
    for (let y = cy - 22; y <= cy + 23; y++) {
      pset(cx - 1, y, 4);
      pset(cx, y, y < cy ? 7 : 3);
      pset(cx + 1, y, 2);
    }
    // Cross dipole side bars near top
    for (let x = cx - 12; x <= cx + 12; x++) {
      pset(x, cy - 10, 7); pset(x, cy - 9, 5);
    }
    for (let x = cx - 8; x <= cx + 8; x++) {
      pset(x, cy - 15, 4);
    }
    commit(true);

    // Central white & orange octagonal space relay module hub
    for (let dy = -9; dy <= 9; dy++) {
      const hw = Math.abs(dy) > 6 ? 6 : 9;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = 3;
        if (dy <= -6) c = dx < 2 ? 4 : 3;
        else if (dy >= 6) c = 2;
        else if (Math.abs(dy) <= 2) c = dy < 0 ? 7 : 6; // bold orange band
        else if (dx > 4) c = 2;
        pset(cx + dx, cy + dy, c);
      }
    }
    // Small front telemetry dishes
    for (const sx of [cx - 4, cx + 4]) pset(sx, cy, 1);
    pset(cx, cy, lampOn ? 15 : 14);
    commit(true);

    // Top blinking red signal beacon ball!
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.1) continue;
        let c = lampOn ? (dx < 0 && dy < 0 ? 13 : 12) : 11;
        if (d > 3.2 && !lampOn) c = 5;
        pset(lx + dx, ly + dy, c);
      }
    }
    if (lampOn) pset(lx - 1, ly - 1, 4);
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
return orbital_relay_beacon_16bit;
},
function(){
const lunar_habitat_dome_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 38],      // 1: dark outline
    [98, 108, 128],    // 2: silver-gray rib deep
    [146, 158, 182],   // 3: silver-gray rib mid
    [194, 204, 224],   // 4: white dome shade
    [232, 238, 248],   // 5: white dome mid
    [255, 255, 255],   // 6: pure white specular
    [24, 38, 72],      // 7: solar panel deep navy
    [46, 82, 152],     // 8: solar panel mid blue
    [98, 152, 224],    // 9: solar panel sheen
    [214, 118, 38],    // 10: warm porthole orange deep
    [255, 194, 78],    // 11: warm porthole amber bright
    [255, 242, 168],   // 12: warm porthole glow core
    [42, 156, 88],     // 13: green door lamp dim
    [98, 252, 146],    // 14: green door lamp bright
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
    const glow = (t % 16) < 8;
    const lampOn = (t % 12) < 6;

    main.fill(0);
    part.fill(0);

    // Compact attached solar panel wing extending upper-right off habitat base (NO ground/stars!)
    for (let y = 33; y <= 46; y++) {
      const x0 = 51 + Math.round((46 - y) * 0.25);
      const x1 = 63 + Math.round((46 - y) * 0.25);
      for (let x = x0; x <= x1; x++) {
        const onFrame = y === 33 || y === 46 || x === x0 || x === x1;
        const grid = (y % 4 === 0) || ((x - x0) % 4 === 0);
        pset(x, y, onFrame ? 3 : grid ? 7 : (x + y < 86 ? 9 : 8));
      }
    }
    // Solar wing strut arm
    for (let x = 46; x <= 55; x++) { pset(x, 45, 3); pset(x, 46, 2); }
    commit(true);

    // Large faceted white polygonal lunar habitat dome with silver-gray reinforcement ribs!
    const cx = 33, baseY = 54, rx = 21, ry = 26;
    for (let dy = -ry; dy <= 0; dy++) {
      const u = dy / ry;
      const hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - u * u)));
      for (let dx = -hw; dx <= hw; dx++) {
        let c = 5;
        if (dx < -hw * 0.35 && dy < -ry * 0.35) c = 6;
        else if (dx > hw * 0.45) c = 4;
        else if (dy > -5) c = 4;
        // Faceted polygon horizontal latitude seam rings
        if (dy === -9 || dy === -18) c = dx < 0 ? 3 : 2;
        // Thick vertical silver-gray reinforcing meridian ribs!
        const ribDist = Math.abs(Math.abs(dx) - hw * 0.46);
        if (ribDist < 1.35 || Math.abs(dx) <= 1) c = dx < 2 ? 3 : 2;
        pset(cx + dx, baseY + dy, c);
      }
    }
    // Thick armored circular metal foundation skirt rim (bottom edge of dome, no ground)
    for (let y = 51; y <= 57; y++) {
      const hw = y > 55 ? 20 : 22;
      for (let dx = -hw; dx <= hw; dx++) {
        pset(cx + dx, y, y === 51 ? 3 : y >= 55 ? 2 : dx < -8 ? 4 : 3);
      }
    }
    // Top roof comms mast antenna
    for (let y = 17; y <= 28; y++) {
      pset(cx, y, y < 22 ? 6 : 3);
    }
    pset(cx, 16, lampOn ? 14 : 13);
    pset(cx - 2, 23, 3); pset(cx + 2, 23, 3);
    commit(true);

    // Warm-lit round porthole habitat windows glowing cozy amber inside dome!
    const wins = [
      { x: 24, y: 42 },
      { x: 33, y: 39 },
      { x: 42, y: 42 },
      { x: 28, y: 33 },
    ];
    for (let i = 0; i < wins.length; i++) {
      const w = wins[i];
      const hot = glow ? (i % 2 === 0) : (i % 2 === 1);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 3.2) continue;
          if (d >= 2.2) pset(w.x + dx, w.y + dy, 2);
          else pset(w.x + dx, w.y + dy, hot ? (d < 1.2 ? 12 : 11) : 10);
        }
      }
    }
    commit(true);

    // Protruding front-left cylindrical airlock tunnel hatch with blinking green lamp!
    for (let y = 45; y <= 58; y++) {
      for (let x = 9; x <= 23; x++) {
        if (y === 45 && (x === 9 || x === 23)) continue;
        let c = 5;
        if (y <= 47) c = 6;
        else if (y >= 55) c = 3;
        else if (x <= 12) c = 4;
        // Ribbed airlock compression seams
        if (x === 16 || x === 20) c = 2;
        pset(x, y, c);
      }
    }
    // Recessed oval airlock pressure door hatch on front end
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 && Math.abs(dy) === 4) continue;
        pset(13 + dx, 52 + dy, Math.abs(dx) === 2 || Math.abs(dy) === 4 ? 2 : 3);
      }
    }
    pset(14, 52, 6); // hatch handle
    // Blinking green status light right above airlock door!
    for (let dx = -1; dx <= 1; dx++) {
      pset(13 + dx, 46, lampOn ? 14 : 13);
    }
    pset(13, 45, lampOn ? 6 : 13);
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
return lunar_habitat_dome_16bit;
},
function(){
const mars_greenhouse_hub_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 20, 34],      // 1: dark outline
    [138, 72, 46],     // 2: orange-gray insulated base deep
    [186, 108, 72],    // 3: orange-gray insulated base mid
    [224, 152, 114],   // 4: insulated base highlight
    [142, 154, 174],   // 5: hub metal / rib deep
    [198, 208, 224],   // 6: hub metal / rib mid
    [244, 248, 255],   // 7: pure white / glass glint
    [34, 88, 52],      // 8: greenhouse plant deep
    [68, 176, 82],     // 9: greenhouse plant mid
    [142, 242, 118],   // 10: greenhouse plant bright
    [214, 72, 158],    // 11: pink grow light mid
    [255, 168, 226],   // 12: pink grow light bright
    [28, 38, 58],      // 13: glass dark interior
    [255, 224, 98],    // 14: blinking tower beacon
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

  function drawTunnel(x0, x1, yBot, rad, glowOn, phase) {
    const cx = (x0 + x1) / 2;
    const hw = (x1 - x0) / 2;
    for (let x = x0; x <= x1; x++) {
      // Crisp curved semi-cylindrical vaulted greenhouse arch silhouette!
      const u = Math.max(-1, Math.min(1, (x - cx) / hw));
      const archH = Math.max(5, Math.round(rad * (0.62 + 0.38 * Math.sqrt(Math.max(0, 1 - u * u)))));
      const isArchRib = ((x - x0) % 7 === 0) || x === x0 || x === x1;
      for (let dy = -archH; dy <= 0; dy++) {
        const y = yBot + dy;
        const isTopLip = dy <= -archH + 1;
        if (isArchRib || isTopLip) {
          pset(x, y, dy < -archH * 0.45 ? 7 : 6);
        } else {
          // Transparent glass tunnel showing glowing pink grow lights & lush green crops inside!
          let c = 13;
          if (dy <= -archH + 3) {
            c = glowOn ? 12 : 11; // pink grow-light strip hugging vaulted ceiling
          } else if (dy >= -5) {
            const bush = Math.sin(x * 0.7 + phase * 0.5) > -0.25;
            c = dy >= -1 ? 8 : bush ? (dy <= -3 ? 10 : 9) : 8;
          } else if (((x + dy) & 1) === 0 && dy <= -archH + 5) {
            c = 11;
          }
          // Subtle diagonal glass specular reflection
          if (Math.abs((x - x0) - (dy + archH)) < 1.5 && dy < -3) c = 7;
          pset(x, y, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const glowOn = (t % 16) < 8;
    const beaconOn = (t % 12) < 6;

    main.fill(0);
    part.fill(0);

    // Tall central communication hub tower peeking prominently between twin greenhouse tunnels
    for (let y = 21; y <= 46; y++) {
      const hw = y < 28 ? 5 : y < 35 ? 7 : 6;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = 6;
        if (dx < -2) c = 7;
        else if (dx > 3) c = 5;
        if (y === 28 || y === 35) c = 3; // orange trim bands on hub tower
        pset(37 + dx, y, c);
      }
    }
    // Control tower windows
    for (let x = 33; x <= 41; x++) {
      if (x === 37) continue;
      pset(x, 31, glowOn ? 12 : 13);
      pset(x, 32, 11);
    }
    // Roof antenna & blinking beacon light!
    for (let y = 13; y <= 21; y++) pset(37, y, 5);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        pset(37 + dx, 12 + dy, beaconOn ? (dx === 0 && dy === 0 ? 7 : 14) : 3);
      }
    }
    // Twin side communication dishes on tower
    for (let dy = -2; dy <= 2; dy++) {
      pset(30, 25 + dy, 7); pset(44, 25 + dy, 5);
    }
    commit(true);

    // TWO transparent semi-cylindrical tunnel greenhouses flanking central hub!
    drawTunnel(8, 30, 48, 12, glowOn, phase);
    commit(true);
    drawTunnel(44, 66, 48, 12, !glowOn, phase + 1.2);
    commit(true);

    // Lower hub airlock linking center door between both greenhouses
    for (let y = 39; y <= 49; y++) {
      for (let x = 30; x <= 44; x++) {
        pset(x, y, y < 41 ? 7 : x > 40 ? 5 : 6);
      }
    }
    // Recessed airlock door
    for (let y = 42; y <= 48; y++) {
      for (let x = 35; x <= 39; x++) {
        pset(x, y, y === 42 || x === 35 || x === 39 ? 5 : 13);
      }
    }
    commit(true);

    // Solid orange-gray insulated foundation base slab underneath whole station (NO ground!)
    for (let y = 48; y <= 57; y++) {
      const xL = y > 54 ? 9 : 7;
      const xR = y > 54 ? 65 : 67;
      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (y <= 49) c = x < 42 ? 4 : 3;
        else if (y >= 54) c = 2;
        if ((x === 22 || x === 37 || x === 52) && y > 49) c = 2;
        // Side orange insulation vent slits
        if (y === 52 && (x === 14 || x === 15 || x === 26 || x === 27 || x === 47 || x === 48 || x === 59 || x === 60)) c = 5;
        pset(x, y, c);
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
return mars_greenhouse_hub_16bit;
},
function(){
const orbital_dock_ring_16bit = (() => {
  const S = 74;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 42],      // 1: dark outline
    [82, 94, 118],     // 2: silver metal deep
    [138, 152, 178],   // 3: silver metal mid
    [196, 210, 232],   // 4: silver metal bright
    [248, 250, 255],   // 5: pure white highlight
    [32, 46, 74],      // 6: dock bay / porthole dark
    [34, 138, 228],    // 7: docking blue lamp dim
    [108, 224, 255],   // 8: docking blue lamp bright
    [228, 252, 255],   // 9: white-cyan glint
    [255, 206, 108],   // 10: warm station cabin porthole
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

  function line(x0, y0, x1, y1, c, w = 3) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= steps; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / steps);
      const y = Math.round(y0 + (y1 - y0) * k / steps);
      for (let dy = -Math.floor(w / 2); dy <= Math.floor(w / 2); dy++) {
        for (let dx = -Math.floor(w / 2); dx <= Math.floor(w / 2); dx++) pset(x + dx, y + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rot = (t / N) * Math.PI * 2;
    const cx = 37, cy = 37;
    const seq = Math.floor(t / 3) % 8;

    main.fill(0);
    part.fill(0);

    // Tilted 3/4 spaceport docking ring! (rx=28, ry=19 gives grand dramatic oblique perspective)
    const rx = 27, ry = 18;

    function drawRingHalf(front) {
      for (let dy = -ry - 4; dy <= ry + 4; dy++) {
        if (front && dy < 0) continue;
        if (!front && dy >= 0) continue;
        for (let dx = -rx - 4; dx <= rx + 4; dx++) {
          const dOut = Math.hypot(dx / (rx + 4), dy / (ry + 4));
          const dIn = Math.hypot(dx / (rx - 4), dy / (ry - 4));
          if (dOut > 1.0 || dIn < 1.0) continue;
          const ang = Math.atan2(dy / ry, dx / rx) + rot;
          const seg = (((ang % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2));
          let c = 3;
          if (dOut > 0.91 || (!front && dy < -14)) c = 4;
          else if (dIn < 1.09) c = 2;
          else if (front && dy > 14) c = 2;
          // Panel module divider ribs rotating smoothly around ring!
          if (Math.abs(Math.sin(seg * 4)) < 0.14) c = 2;
          // Tiny warm lit habitat porthole windows rotating around hull!
          if (dIn > 1.18 && dOut < 0.88 && Math.sin(seg * 8) > 0.55) {
            c = (Math.floor(seg * 4) % 2 === 0) ? 10 : 6;
          }
          pset(cx + dx, cy + dy, c);
        }
      }
    }

    // Back half of rotating silver orbital ring
    drawRingHalf(false);
    commit(true);

    // 4 docking spoke arms connecting ring to central command spire!
    const armTips = [
      [cx - 23, cy],
      [cx + 23, cy],
      [cx, cy - 15],
      [cx, cy + 15],
    ];
    for (let i = 0; i < 4; i++) {
      const [ax, ay] = armTips[i];
      line(cx, cy, ax, ay, i % 2 === 0 ? 3 : 4, 3);
      // Sequential blinking blue docking guide lights along each arm!
      for (let s = 1; s <= 2; s++) {
        const lx = Math.round(cx + (ax - cx) * (s * 0.34));
        const ly = Math.round(cy + (ay - cy) * (s * 0.34));
        const lit = ((seq % 4) === i);
        pset(lx, ly, lit ? (s === 2 ? 9 : 8) : 7);
      }
    }
    commit(true);

    // Central tall command spire tower rising through ring core!
    for (let y = 12; y <= 59; y++) {
      const hw = y < 18 ? 3 : y < 27 ? 6 : y < 44 ? 5 : y < 53 ? 7 : 3;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = 3;
        if (dx <= -hw + 2) c = 5;
        else if (dx <= -hw + 3) c = 4;
        else if (dx >= hw - 2) c = 2;
        if (y === 24 || y === 35 || y === 46) c = 6; // recessed docking deck bands
        if (y === 21 && Math.abs(dx) <= 4) c = (dx % 2 === 0) ? 10 : 6; // bridge observation row
        pset(cx + dx, y, c);
      }
    }
    // Top comms spire tip beacon
    pset(cx, 11, (t % 12 < 6) ? 9 : 8);
    commit(true);

    // Front half of rotating ring passing cleanly in front of lower spire
    drawRingHalf(true);
    // 4 blinking blue docking beacon pods on outer ring cardinal points!
    const beacons = [
      [cx - rx, cy],
      [cx + rx, cy],
      [cx, cy - ry],
      [cx, cy + ry],
    ];
    for (let i = 0; i < 4; i++) {
      const [bx, by] = beacons[i];
      const lit = (seq % 4) === i;
      pset(bx, by, lit ? 9 : 8);
      if (lit) {
        pset(bx - 1, by, 8); pset(bx + 1, by, 8);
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
return orbital_dock_ring_16bit;
},
function(){
const neon_cyber_kiosk_16bit = (() => {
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
    [28, 32, 58],      // 2: dark navy metal deep
    [48, 56, 94],      // 3: dark navy metal mid
    [82, 94, 142],     // 4: slate bevel highlight
    [138, 152, 198],   // 5: metallic rim glint
    [206, 38, 134],    // 6: neon pink deep
    [255, 102, 198],   // 7: neon pink bright
    [255, 224, 246],   // 8: neon pink hot core
    [22, 138, 212],    // 9: neon cyan deep
    [88, 226, 255],    // 10: neon cyan bright
    [224, 252, 255],   // 11: neon cyan hot core
    [22, 24, 42],      // 12: dark counter / interior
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
    const flicker = (t === 7 || t === 19) ? 0 : 1; // crisp cyberpunk neon flicker!
    const bandShift = (t * 2) % 16;

    main.fill(0);
    part.fill(0);

    // Roof AC unit & small satellite antenna stub on narrow dark-navy booth
    for (let y = 9; y <= 14; y++) {
      for (let x = 22; x <= 38; x++) pset(x, y, y === 9 ? 5 : x > 34 ? 2 : 3);
    }
    for (let y = 7; y <= 14; y++) pset(48, y, 4);
    pset(48, 6, flicker ? 8 : 6);
    commit(true);

    // Main narrow dark-navy metal kiosk booth tower
    for (let y = 14; y <= 63; y++) {
      for (let x = 18; x <= 56; x++) {
        let c = 3;
        if (x <= 21) c = 4;
        else if (x >= 52) c = 2;
        if (y >= 59) c = 2; // bottom plinth base
        // Subtle vertical corrugated metal seams
        if (y > 41 && y < 59 && ((x - 18) % 6 === 0)) c = 2;
        pset(x, y, c);
      }
    }

    // Top geometric neon emblem strip (NO text!)
    for (let x = 22; x <= 52; x++) {
      const lit = flicker && (((x + t) % 8) < 4);
      pset(x, 17, lit ? 8 : 7);
      pset(x, 18, 6);
    }
    for (let x = 24; x <= 50; x++) {
      pset(x, 21, ((x - t + 32) % 10 < 5) ? 11 : 10);
    }

    // Recessed serving counter opening with glowing blue monitor panels! (NO text/person)
    for (let y = 30; y <= 43; y++) {
      for (let x = 22; x <= 52; x++) {
        pset(x, y, 12);
      }
    }
    // 3 tiled glowing blue kiosk monitor panels inside opening with flowing light bands!
    for (let m = 0; m < 3; m++) {
      const mx0 = 24 + m * 9;
      for (let y = 33; y <= 41; y++) {
        for (let x = mx0; x <= mx0 + 7; x++) {
          const dist = Math.abs((y - 33) - ((bandShift + m * 5) % 9));
          let c = 9;
          if (dist <= 1) c = 11;
          else if (dist <= 2) c = 10;
          pset(x, y, c);
        }
      }
    }

    // Metal serving counter shelf protruding slightly at opening bottom
    for (let x = 16; x <= 58; x++) {
      pset(x, 44, x < 38 ? 5 : 4);
      pset(x, 45, 3);
      pset(x, 46, 2);
    }
    // Twin vertical cyber vending accent lights framing lower counter panel
    for (let y = 49; y <= 57; y++) {
      pset(22, y, ((y + t) % 6 < 3) ? 10 : 9);
      pset(52, y, ((y + t) % 6 < 3) ? 7 : 6);
    }
    commit(true);

    // Wide angled vivid pink & cyan glowing neon awning canopy jutting out over opening!
    for (let y = 24; y <= 30; y++) {
      const grow = Math.round((y - 24) * 1.15);
      const xL = 16 - grow;
      const xR = 58 + grow;
      for (let x = xL; x <= xR; x++) {
        if (y === 24 || y === 25) pset(x, y, x < 42 ? 4 : 3);
        else if (y === 26 || y === 27) pset(x, y, flicker ? (y === 26 ? 8 : 7) : 6); // neon pink tube!
        else if (y === 28) pset(x, y, 2);
        else pset(x, y, flicker ? (y === 29 ? 11 : 10) : 9); // neon cyan edge tube!
      }
    }
    commit(true);

    // Subtle glowing neon halo dots off awning corners when bright
    if (flicker) {
      gset(11, 29, 10); gset(63, 29, 10);
      gset(12, 26, 7); gset(62, 26, 7);
    }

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
return neon_cyber_kiosk_16bit;
}
]);
