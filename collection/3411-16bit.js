window.pixelBatch("3411-16bit",[
function(){
const orbital_repair_pod_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 20, 36],      // 1: dark outline
    [142, 88, 14],     // 2: pod yellow deep
    [206, 142, 22],    // 3: pod yellow mid
    [250, 198, 44],    // 4: pod yellow bright
    [255, 240, 138],   // 5: yellow top specular
    [68, 76, 94],      // 6: arm steel deep
    [118, 130, 154],   // 7: arm steel mid
    [176, 188, 212],   // 8: arm steel bright
    [232, 240, 252],   // 9: arm glint
    [26, 48, 78],      // 10: glass deep
    [54, 148, 218],    // 11: glass mid cyan
    [138, 224, 255],   // 12: glass highlight
    [255, 255, 255],   // 13: pure white specular
    [32, 34, 48],      // 14: hazard / nozzle dark
    [232, 74, 48],     // 15: red accent stripe / valve
    [98, 242, 255],    // 16: RCS puff cyan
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

  function drawArm(sx, sy, ext, lower, oy) {
    const ex = sx + 6 + ext;
    const ey = sy + (lower ? 9 : -8) + oy;
    const wx = ex + 8 + ext;
    const wy = sy + (lower ? 5 : -3) + oy;
    line(sx, sy + oy, ex, ey, lower ? 7 : 6, 3);
    line(sx, sy + oy, ex, ey, lower ? 9 : 8, 1);
    line(ex, ey, wx, wy, lower ? 8 : 7, 3);
    // Elbow joint ball
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > 3) continue;
        pset(ex + dx, ey + dy, dx < 0 && dy < 0 ? 9 : dy > 1 ? 6 : 7);
      }
    }
    // Mechanical claw gripper
    const open = ext > 2 ? 2 : 1;
    line(wx, wy - 1, wx + 5, wy - open - 2, 8, 1);
    line(wx, wy + 1, wx + 5, wy + open + 1, 7, 1);
    pset(wx + 5, wy - open - 1, 9);
    pset(wx + 5, wy + open, 6);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 1.4);
    const oy = bob;
    const extTop = Math.round(Math.sin(phase * 2) * 2.5 + 2.0);
    const extBot = Math.round(Math.sin(phase * 2 + Math.PI) * 2.5 + 2.0);

    main.fill(0);
    part.fill(0);

    // Small rear attitude control thruster puffs (alternating top/bottom/back)
    const puffTop = t % 12 < 5;
    const puffBot = (t + 6) % 12 < 5;
    if (puffTop) {
      gset(11, 22 + oy, 16); gset(10, 20 + oy, 12); gset(9, 18 + oy, 13);
      if (t % 2 === 0) gset(8, 17 + oy, 12);
    }
    if (puffBot) {
      gset(11, 48 + oy, 16); gset(10, 50 + oy, 12); gset(9, 52 + oy, 13);
    }
    // Main subtle rear hover glow
    for (let dy = -2; dy <= 2; dy++) {
      const len = 3 + ((t + Math.abs(dy)) % 2) * 2;
      for (let j = 0; j < len; j++) {
        if (Math.abs(dy) === 2 && j > 1) continue;
        gset(10 - j, 36 + oy + dy, j === 0 ? 13 : j < 2 ? 16 : 11);
      }
    }

    // Far (upper) manipulator arm extending & retracting
    drawArm(39, 30, extTop, false, oy);
    commit(true);

    // Rear thruster backpack & twin RCS nozzle pods
    for (let y = 26; y <= 46; y++) {
      for (let x = 11; x <= 20; x++) {
        let c = y < 30 ? 8 : y > 42 ? 6 : 7;
        if (x === 11) c = 14;
        if (y === 35 || y === 36) c = 15;
        pset(x, y + oy, c);
      }
    }
    // Top & bottom small attitude nozzle bells
    for (const ny of [23 + oy, 47 + oy]) {
      for (let x = 12; x <= 16; x++) pset(x, ny, 7);
      pset(11, ny + (ny < 30 ? -1 : 1), ny < 30 && puffTop ? 13 : ny > 30 && puffBot ? 13 : 14);
      pset(12, ny + (ny < 30 ? -1 : 1), 8);
    }
    commit(true);

    // Big cute chunky yellow spherical pod cabin
    const cx = 31, cy = 36 + oy;
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 15.8) continue;
        let c = 3;
        if (dx < -1 && dy < -3 && d < 12) c = 5;
        else if (dy < 3 && dx < 6) c = 4;
        else if (d > 13 && (dy > 2 || dx > 2)) c = 2;
        else if (dy > 8 || dx > 8) c = 2;
        // Bold red hazard ring band around upper shoulder
        if (Math.abs(dy + 9) <= 1 && Math.abs(dx) < 12) c = 15;
        // Panel seam curve
        if (dx === -7 && dy > -10 && dy < 12) c = 2;
        pset(cx + dx, cy + dy, c);
      }
    }

    // Large circular domed front cockpit viewport (facing right)
    const wx = 37, wy = 35 + oy;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx / 8.8, dy / 9.2);
        if (d > 1.0) continue;
        if (d >= 0.78) {
          // Metallic riveted porthole bezel ring
          pset(wx + dx, wy + dy, dy < -2 ? 9 : dy > 4 ? 6 : 7);
        } else {
          // Deep convex curved glass with diagonal bright sheen
          let c = 10;
          if (dx + dy < -2) c = 11;
          if (dx >= -5 && dx <= -1 && dy >= -6 && dy <= -2) c = 12;
          if ((dx === -4 && dy === -5) || (dx === -3 && dy === -5)) c = 13;
          if (dx === 2 && dy === 4) c = 11;
          pset(wx + dx, wy + dy, c);
        }
      }
    }
    // Small roof work beacon stub
    pset(27, 19 + oy, 7); pset(28, 19 + oy, 8);
    pset(27, 18 + oy, (t % 12 < 6) ? 13 : 15);
    pset(28, 18 + oy, (t % 12 < 6) ? 12 : 15);
    commit(true);

    // Near (lower) manipulator arm extending & retracting opposite to upper arm
    drawArm(36, 44, extBot, true, oy);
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
return orbital_repair_pod_16bit;
},
function(){
const cryo_colony_ark_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 42],      // 1: dark outline
    [82, 94, 118],     // 2: silver spine deep
    [138, 152, 178],   // 3: silver spine mid
    [196, 208, 228],   // 4: silver spine bright
    [172, 184, 206],   // 5: white ring shade
    [224, 232, 244],   // 6: white ring mid
    [255, 255, 255],   // 7: pure white specular
    [28, 42, 68],      // 8: ring recess / dark glass
    [42, 134, 228],    // 9: blue main engine outer
    [118, 214, 255],   // 10: blue main engine bright
    [228, 252, 255],   // 11: white-cyan core
    [255, 208, 108],   // 12: warm habitat ring windows
    [68, 188, 236],    // 13: cryo blue ring strip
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

  // Draws either the BACK half (dx < 0) or FRONT half (dx >= 0) of a tilted vertical rotating ring
  function drawRingHalf(cx, cy, rx, ry, thick, front, spinShift, isBlueAccent) {
    for (let dy = -ry - thick; dy <= ry + thick; dy++) {
      for (let dx = -rx - thick; dx <= rx + thick; dx++) {
        if (front && dx < 0) continue;
        if (!front && dx >= 0) continue;
        const dOuter = Math.hypot(dx / (rx + thick * 0.6), dy / (ry + thick));
        const dInner = Math.hypot(dx / Math.max(1, rx - thick * 0.5), dy / Math.max(1, ry - thick));
        if (dOuter > 1.0 || dInner < 1.0) continue;
        const ang = Math.atan2(dy / ry, dx / rx);
        const seg = (((ang + spinShift) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2));
        const isWin = Math.sin(seg * 6) > 0.25 && dInner > 1.18 && dOuter < 0.88;
        let c = 6;
        if (dy < -ry * 0.45) c = 7;
        else if (dy > ry * 0.45) c = 5;
        else if (!front) c = 5;
        // Ring structural rib lines rotating with ring
        if (Math.abs(Math.sin(seg * 3)) < 0.14) c = 2;
        if (isWin) c = (Math.floor(seg * 3) % 2 === 0) ? (isBlueAccent ? 13 : 12) : 8;
        pset(cx + dx, cy + dy, c);
      }
    }
    // Cross spokes inside the ring hub (subtle rotating spokes)
    if (!front) {
      for (let s = 0; s < 3; s++) {
        const a = spinShift + (s * Math.PI * 2) / 3;
        const ex = cx + Math.round(Math.cos(a) * (rx - 2));
        const ey = cy + Math.round(Math.sin(a) * (ry - 2));
        if (ex > cx) continue;
        const steps = Math.max(Math.abs(ex - cx), Math.abs(ey - cy), 1);
        for (let k = 0; k <= steps; k++) {
          pset(Math.round(cx + (ex - cx) * k / steps), Math.round(cy + (ey - cy) * k / steps), 3);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = Math.sin(phase) * 0.5 + 0.5;
    const oy = 0;

    main.fill(0);
    part.fill(0);

    // Pulsing blue main engine plume at rear (left end)
    const fl = 6 + Math.round(pulse * 5);
    for (let j = 0; j < fl; j++) {
      const x = 11 - j;
      const frac = j / Math.max(1, fl - 1);
      const hw = frac < 0.35 ? 3 : frac < 0.72 ? 2 : 1;
      for (let dy = -hw; dy <= hw; dy++) {
        if (frac > 0.7 && ((j + dy + t) & 1)) continue;
        gset(x, 37 + oy + dy, frac < 0.35 && Math.abs(dy) <= 1 ? 11 : frac < 0.72 ? 10 : 9);
      }
    }

    // Back halves of BOTH huge rotating white habitat rings
    drawRingHalf(31, 37, 8, 22, 4, false, phase, false);
    drawRingHalf(44, 37, 7, 17, 3, false, -phase + 0.7, true);
    commit(true);

    // Long sleek silver central spine running horizontally right
    for (let x = 12; x <= 64; x++) {
      let hw = 3;
      if (x < 17) hw = 5 - Math.floor((x - 12) * 0.35); // flared engine housing
      else if (x >= 26 && x <= 36) hw = 4; // ring 1 collar
      else if (x >= 40 && x <= 48) hw = 4; // ring 2 collar
      else if (x > 55) hw = Math.max(0, Math.round(4 * (1 - (x - 55) / 10))); // sharp nose cone
      for (let dy = -hw; dy <= hw; dy++) {
        let c = 3;
        if (dy <= -hw + 1) c = 4;
        if (dy === -hw && x > 18 && x < 56) c = 7;
        else if (dy >= hw - 1) c = 2;
        if (x === 12) c = 10; // bright blue engine aperture
        // Spine truss ribbing details
        if ((x === 21 || x === 38 || x === 52) && Math.abs(dy) < hw) c = 2;
        // Command bridge lights at forward nose
        if (x >= 55 && x <= 58 && dy === 0) c = 13;
        pset(x, 37 + oy + dy, c);
      }
    }
    // Small top & bottom stabilizer antenna fins at rear
    for (let i = 0; i < 6; i++) {
      pset(16 + i, 31 - Math.floor(i * 0.3), i < 2 ? 4 : 3);
      pset(16 + i, 43 + Math.floor(i * 0.3), 2);
    }
    commit(true);

    // Front halves of BOTH rotating white habitat rings wrapping cleanly in front of spine
    drawRingHalf(31, 37, 8, 22, 4, true, phase, false);
    drawRingHalf(44, 37, 7, 17, 3, true, -phase + 0.7, true);
    commit(true);

    // Front glowing spoke highlight on ring 1 & 2 hubs
    for (const [rcx, ry, dir] of [[31, 20, phase], [44, 15, -phase + 0.7]]) {
      const sy = Math.round(37 + Math.sin(dir) * (ry - 3));
      const sx = rcx + Math.round(Math.cos(dir) * 2);
      if (sx >= rcx) gset(sx, sy, 10);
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
return cryo_colony_ark_16bit;
},
function(){
const cyber_sky_tram_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 20, 38],      // 1: dark outline
    [136, 150, 176],   // 2: silver trim shade
    [194, 206, 228],   // 3: silver trim mid
    [240, 246, 255],   // 4: white-silver highlight
    [32, 42, 68],      // 5: dark mullion / interior frame
    [26, 136, 212],    // 6: mag-rail cyan deep
    [96, 224, 255],    // 7: mag-rail cyan bright
    [224, 252, 255],   // 8: mag-rail white-cyan core
    [214, 122, 52],    // 9: warm interior amber shade
    [250, 188, 78],    // 10: warm interior glow mid
    [255, 236, 154],   // 11: warm cabin light bright
    [68, 108, 158],    // 12: glass cool tint reflection
    [146, 202, 242],   // 13: glass specular streak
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
    const bob = Math.round(Math.sin(phase * 2) * 1.15);
    const oy = bob;
    const flow = (t * 2) % 12;

    main.fill(0);
    part.fill(0);

    // Flowing magnetic blue-white light streaks streaming backwards beneath tram (no rail background)
    for (let x = 7; x <= 62; x++) {
      const k = (x + flow * 2) % 12;
      if (k < 7) {
        gset(x, 51 + oy, k < 2 ? 8 : k < 5 ? 7 : 6);
      }
      if (k >= 3 && k < 6) {
        gset(x, 53 + oy, 6);
      }
    }

    // Top magnetic guide fin clamp (cyan-white glowing pad)
    for (let x = 22; x <= 50; x++) {
      pset(x, 21 + oy, x < 34 ? 4 : 3);
      pset(x, 22 + oy, 2);
      const hot = ((x + flow) % 8) < 2;
      pset(x, 19 + oy, hot ? 8 : 7);
      pset(x, 20 + oy, 6);
    }
    // Small roof connecting struts
    for (const sx of [25, 47]) {
      pset(sx, 23 + oy, 3); pset(sx + 1, 23 + oy, 2);
      pset(sx, 24 + oy, 3); pset(sx + 1, 24 + oy, 2);
    }
    commit(true);

    // Streamlined panoramic glass tram cabin (right-facing)
    for (let y = 25; y <= 46; y++) {
      let xL = 10, xR = 64;
      if (y === 25) { xL = 15; xR = 57; }
      else if (y === 26) { xL = 12; xR = 60; }
      else if (y === 27) { xL = 11; xR = 62; }
      else if (y > 43) {
        const d = y - 43;
        xL = 10 + d * 2;
        xR = 64 - d * 2;
      }

      for (let x = xL; x <= xR; x++) {
        // Metallic roof & skirt frames
        if (y <= 27) {
          pset(x, y + oy, y === 25 ? 4 : x < 44 ? 3 : 2);
        } else if (y >= 42) {
          pset(x, y + oy, y === 42 ? 3 : y === 43 ? 2 : 5);
        } else if (x <= 12 || x >= 62) {
          pset(x, y + oy, x <= 12 ? 3 : 4);
        } else if (x === 24 || x === 37 || x === 50) {
          // Slender glass mullions dividing panoramic bays
          pset(x, y + oy, 5);
        } else {
          // Full-glass warm-lit cabin interior with cool sky sheen
          const warmFlicker = Math.sin(phase + x * 0.15) * 0.5 + 0.5;
          let c = 10;
          if (y <= 30) c = 9; // upper ceiling shade
          else if (y >= 39) c = 9; // seats silhouette
          else if (y >= 33 && y <= 37) c = warmFlicker > 0.35 ? 11 : 10;
          // Crisp seats inside each glass bay
          if (y >= 36 && y <= 40 && ((x % 13 === 4) || (x % 13 === 5))) c = 5;
          // Diagonal cool glass specular stripe across pane
          const diag = (x - 14 + (y - 28)) % 13;
          if (diag === 3 && y < 37) c = 13;
          else if (diag === 4 && y < 35) c = 12;
          pset(x, y + oy, c);
        }
      }
    }

    // Bottom magnetic levitation emitter pad strip
    for (let x = 15; x <= 59; x++) {
      const hot = ((x + flow * 2) % 10) < 3;
      pset(x, 47 + oy, hot ? 8 : 7);
      pset(x, 48 + oy, 6);
    }

    // Nose glowing headlight slit & red/warm tail edge
    pset(63, 39 + oy, 8); pset(64, 39 + oy, 7);
    pset(10, 39 + oy, 11); pset(10, 40 + oy, 10);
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
return cyber_sky_tram_16bit;
},
function(){
const heavy_loader_mech_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 22, 34],      // 1: dark outline
    [136, 84, 12],     // 2: loader yellow deep
    [208, 148, 22],    // 3: loader yellow mid
    [250, 202, 42],    // 4: loader yellow bright
    [255, 240, 144],   // 5: yellow top glint
    [52, 58, 72],      // 6: hydraulic steel deep
    [98, 108, 128],    // 7: hydraulic steel mid
    [156, 168, 192],   // 8: hydraulic steel bright
    [220, 228, 242],   // 9: piston chrome sheen
    [28, 30, 42],      // 10: hazard black
    [232, 92, 24],     // 11: beacon orange dim
    [255, 228, 92],    // 12: beacon bright flash
    [255, 255, 255],   // 13: pure white glint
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

  function drawClawArm(sx, sy, jawOpen, front, oy) {
    const bx = sx + (front ? 12 : 14);
    const by = sy + (front ? 10 : 4) + oy;
    // Heavy upper boom + hydraulic cylinder
    line(sx, sy + oy, bx, by, front ? 3 : 2, 5);
    line(sx, sy + oy, bx, by, front ? 4 : 3, 2);
    line(sx - 2, sy - 3 + oy, bx - 2, by - 3, 9, 1);

    // Forearm beam forward right
    const wx = bx + 11;
    const wy = by - 2;
    line(bx, by, wx, wy, front ? 4 : 3, 5);
    line(bx, by, wx, wy, front ? 5 : 4, 2);
    // Joint cap bolt
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        pset(bx + dx, by + dy, dx < 0 ? 8 : 6);
      }
    }
    // Giant hydraulic pincer claws opening & closing
    const sep = 2 + jawOpen;
    line(wx + 2, wy - 1, wx + 8, wy - sep - 3, 7, 2);
    line(wx + 8, wy - sep - 3, wx + 13, wy - sep, 8, 2);
    line(wx + 2, wy + 2, wx + 8, wy + sep + 3, 6, 2);
    line(wx + 8, wy + sep + 3, wx + 13, wy + sep, 7, 2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const jaw = Math.round((Math.sin(phase * 2) * 0.5 + 0.5) * 4);
    const bob = jaw > 2 ? 1 : 0; // slight hydraulic weight dip when clamping
    const oy = bob;

    main.fill(0);
    part.fill(0);

    // Far (back) mechanical leg
    line(27, 41 + oy, 33, 51, 6, 5);
    line(33, 51, 29, 60, 6, 5);
    for (let x = 25; x <= 39; x++) {
      pset(x, 60, 6); pset(x, 61, 10); pset(x, 62, 10);
    }
    commit(true);

    // Far hydraulic pincer arm
    drawClawArm(34, 24, jaw, false, oy);
    commit(true);

    // Rear industrial counterweight powerpack & twin exhaust stacks
    for (let y = 20; y <= 42; y++) {
      for (let x = 12; x <= 22; x++) {
        let c = y < 24 ? 4 : y > 38 ? 2 : 3;
        if (x === 12 || x === 13) c = 2;
        if (y >= 33 && y <= 36) c = (((x + y) >> 1) & 1) ? 4 : 10; // hazard stripe
        pset(x, y + oy, c);
      }
    }
    // Exhaust muffler pipes
    for (let y = 13; y <= 20; y++) {
      pset(14, y + oy, 7); pset(15, y + oy, 8);
      pset(18, y + oy, 6); pset(19, y + oy, 7);
    }
    commit(true);

    // Open yellow steel roll-cage mech cabin (empty inside — NO pilot!)
    for (let y = 15; y <= 43; y++) {
      for (let x = 22; x <= 36; x++) {
        if (y <= 18) pset(x, y + oy, y === 15 ? 5 : 4); // roof bar
        else if (y >= 39) pset(x, y + oy, y === 43 ? 2 : 3); // seat base frame
        else if (x <= 24) pset(x, y + oy, 3); // rear pillar
        else if (x >= 34 && (y === 19 || y === 38)) pset(x, y + oy, 4);
      }
    }
    // Roll-cage front angled steel bars (hollow interior showing dark backing strut)
    line(34, 16 + oy, 38, 28 + oy, 4, 2);
    line(38, 28 + oy, 34, 40 + oy, 3, 2);
    line(26, 18 + oy, 26, 39 + oy, 6, 1); // empty seat back frame
    line(26, 37 + oy, 32, 37 + oy, 6, 2); // empty seat cushion
    // Shoulder blinking rotating yellow warning beacon
    const bOn = (t % 8) < 4;
    for (let x = 25; x <= 29; x++) pset(x, 14 + oy, 6);
    pset(26, 12 + oy, bOn ? 12 : 11);
    pset(27, 12 + oy, bOn ? 13 : 12);
    pset(28, 12 + oy, bOn ? 12 : 11);
    pset(26, 13 + oy, 11); pset(27, 13 + oy, 12); pset(28, 13 + oy, 11);
    if (bOn) {
      gset(27, 10 + oy, 12);
      gset(24, 12 + oy, 12);
      gset(30, 12 + oy, 12);
    }
    commit(true);

    // Sturdy near bipedal loader leg with hydraulic piston & big foot
    line(24, 41 + oy, 19, 51, 3, 5);
    line(24, 41 + oy, 19, 51, 5, 1);
    line(19, 51, 25, 60, 4, 5);
    line(26, 47 + oy, 22, 54, 9, 1); // chrome piston
    // Wide armored foot tread
    for (let x = 16; x <= 34; x++) {
      pset(x, 59, x < 26 ? 5 : 4);
      pset(x, 60, 3);
      pset(x, 61, 6);
      pset(x, 62, 10);
    }
    commit(true);

    // Near foreground heavy hydraulic claw arm
    drawClawArm(28, 28, jaw, true, oy);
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
return heavy_loader_mech_16bit;
},
function(){
const recon_hover_drone_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [14, 14, 24],      // 1: dark outline
    [30, 32, 46],      // 2: matte black deep
    [52, 56, 76],      // 3: matte black mid
    [88, 96, 124],     // 4: slate bevel highlight
    [142, 152, 184],   // 5: rim specular
    [22, 128, 208],    // 6: duct fan blue outer
    [96, 218, 255],    // 7: duct fan cyan bright
    [222, 250, 255],   // 8: fan core glint
    [138, 18, 36],     // 9: red sensor deep
    [228, 38, 56],     // 10: red sensor bright
    [255, 134, 138],   // 11: red eye hot highlight
    [255, 244, 244],   // 12: crisp glint dot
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

  function drawDuctFan(cx, cy, rx, ry, t, shift) {
    // Underside pale-blue thrust shimmer
    for (let j = 0; j < 4; j++) {
      const hw = Math.max(2, Math.round(rx * (0.75 - j * 0.16)));
      for (let dx = -hw; dx <= hw; dx++) {
        if (j >= 2 && ((dx + j + t + shift) & 1)) continue;
        gset(cx + dx, cy + ry + 1 + j, j === 0 ? 8 : j < 2 ? 7 : 6);
      }
    }
    // Matte-black shrouded duct ring
    for (let dy = -ry - 2; dy <= ry + 2; dy++) {
      for (let dx = -rx - 2; dx <= rx + 2; dx++) {
        const dOut = Math.hypot(dx / (rx + 2.2), dy / (ry + 2.2));
        const dIn = Math.hypot(dx / rx, dy / ry);
        if (dOut > 1.0) continue;
        if (dIn < 1.0) {
          // Spinning blurred blue rotor blades inside duct
          const ang = Math.atan2(dy / ry, dx / rx) + (t / N) * Math.PI * 8 + shift;
          const blade = Math.sin(ang * 3);
          pset(cx + dx, cy + dy, blade > 0.35 ? 8 : blade > -0.25 ? 7 : 6);
        } else {
          // Shroud housing thickness + specular top edge
          let c = 2;
          if (dy < -ry * 0.4) c = 5;
          else if (dy < 1) c = 4;
          else if (dy > ry * 0.5) c = 2;
          else c = 3;
          pset(cx + dx, cy + dy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 1.5);
    const oy = bob;
    const lookX = Math.round(Math.sin(phase) * 3.5);

    main.fill(0);
    part.fill(0);

    // Back center duct fan lobe (upper middle, 3/4 oblique view)
    drawDuctFan(37, 21 + oy, 8, 5, t, 0.5);
    commit(true);

    // Matte-black tri-lobe disc connecting arms
    for (let y = 24; y <= 38; y++) {
      const spread = Math.round((y - 24) * 1.45);
      for (let x = 37 - 12 - Math.min(8, spread); x <= 37 + 12 + Math.min(8, spread); x++) {
        if (Math.hypot((x - 37) / 22, (y - 33) / 10) > 1.05) continue;
        let c = y < 27 ? 5 : y < 30 ? 4 : y > 35 ? 2 : 3;
        if (Math.abs(x - 37) === 6 && y > 26 && y < 36) c = 2;
        pset(x, y + oy, c);
      }
    }
    // Small dorsal twin radio antennae
    pset(31, 16 + oy, 4); pset(31, 17 + oy, 3); pset(31, 18 + oy, 3);
    pset(43, 17 + oy, 4); pset(43, 18 + oy, 3);
    commit(true);

    // Left and right front duct fan lobes (3 fans total forming tri-lobe disc!)
    drawDuctFan(19, 34 + oy, 9, 5, t, 1.3);
    commit(true);
    drawDuctFan(55, 34 + oy, 9, 5, t, 2.4);
    commit(true);

    // Central armored dome chassis cap covering junctions
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx / 11.8, dy / 6.8);
        if (d > 1.0) continue;
        let c = 3;
        if (dy < -3 && dx < 4) c = 5;
        else if (dy < 0) c = 4;
        else if (dy > 4 || dx > 6) c = 2;
        // Subtle blue status slits along chassis rim
        if (dy === 1 && (dx === -7 || dx === -6 || dx === 6 || dx === 7)) c = 7;
        pset(37 + dx, 31 + oy + dy, c);
      }
    }
    // Short suspension yoke underneath dome holding optical orb
    for (let x = 31; x <= 43; x++) {
      pset(x, 38 + oy, x < 36 ? 4 : 2);
      pset(x, 39 + oy, 3);
    }
    commit(true);

    // Central hanging red glowing optical sensor sphere panning left/right
    const sx = 37, sy = 47 + oy;
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 8.1) continue;
        let c = 2;
        if (dy < -2 && dx < 2 && d < 6.5) c = 4;
        else if (d < 6 && dy < 3) c = 3;
        // Dark metallic gimbal seam ring
        if (Math.abs(dy) === 6 && Math.abs(dx) < 6) c = 1;
        pset(sx + dx, sy + dy, c);
      }
    }
    // Panning bright red optical camera lens eye
    const ex = sx + lookX;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.2) continue;
        if (d >= 3.2) pset(ex + dx, sy + dy, 4); // lens rim
        else if (d >= 2.0) pset(ex + dx, sy + dy, 9);
        else if (dx <= 0 && dy <= 0) pset(ex + dx, sy + dy, 11);
        else pset(ex + dx, sy + dy, 10);
      }
    }
    pset(ex - 1, sy - 1, 12); // piercing glint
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
return recon_hover_drone_16bit;
},
function(){
const hyperloop_capsule_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 42],      // 1: dark outline
    [102, 116, 142],   // 2: silver hull deep
    [158, 174, 198],   // 3: silver hull mid
    [214, 224, 238],   // 4: silver hull bright
    [255, 255, 255],   // 5: pure white metallic specular
    [22, 48, 86],      // 6: deep blue accent / pane base
    [24, 144, 224],    // 7: cyan trim mid
    [98, 226, 255],    // 8: cyan glow bright
    [224, 252, 255],   // 9: cyan hot white core
    [48, 56, 78],      // 10: rear exhaust ring dark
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
    const ox = (t % 3 === 0) ? 1 : 0; // subtle high-speed horizontal micro-vibration
    const oy = (t % 4 === 0) ? -1 : 0;
    const streak = (t * 4) % 20;

    main.fill(0);
    part.fill(0);

    // Subtle crisp cyan slipstream speed lines trailing left (NO tube!)
    for (const [sy, len, phaseOff] of [[27, 9, 0], [37, 11, 7], [46, 8, 13]]) {
      const k = (t * 3 + phaseOff) % 12;
      const sx = 12 - k;
      if (sx >= 3) {
        for (let i = 0; i < Math.min(len, sx - 2); i++) {
          if (i > 4 && (i & 1)) continue;
          gset(sx - i, sy + oy, i < 2 ? 9 : i < 5 ? 8 : 7);
        }
      }
    }

    // Streamlined bullet-shaped silver & cyan hyperloop capsule (right-facing)
    for (let x = 11; x <= 65; x++) {
      let yTop = 27, yBot = 46;
      if (x < 17) {
        const u = (17 - x) / 6;
        yTop = Math.round(27 + u * u * 3);
        yBot = Math.round(46 - u * u * 3);
      } else if (x > 46) {
        const u = (x - 46) / 19;
        yTop = Math.round(27 + Math.pow(u, 1.55) * 11);
        yBot = Math.round(46 - Math.pow(u, 2.0) * 7);
      }

      for (let y = yTop; y <= yBot; y++) {
        let c = 3;
        if (y <= yTop + 1) c = 5;
        else if (y <= yTop + 4) c = 4;
        else if (y >= yBot - 1) c = 6;
        else if (y >= yBot - 3) c = 2;

        // Sleek aerodynamic cyan racing stripe curving toward bullet nose
        if (y >= yBot - 5 && y <= yBot - 4 && x > 12 && x < 63) c = y === yBot - 5 ? 8 : 7;
        // Subtle hull door panel seams
        if ((x === 22 || x === 35 || x === 48) && y > yTop + 1 && y < yBot - 2) c = 2;
        pset(x + ox, y + oy, c);
      }
    }

    // Narrow glowing side pane ribbon with light pulse shooting front-to-back!
    for (let x = 15; x <= 57; x++) {
      const yW = x <= 48 ? 35 : 35 + Math.floor((x - 48) * 0.25);
      // Light zips from front (right) to back (left)
      const dist = ((x + streak) % 20);
      let c = 6;
      if (dist < 2) c = 9;
      else if (dist < 5) c = 8;
      else if (dist < 9) c = 7;
      // Dark pane frame separators
      if (x === 28 || x === 41) c = 1;
      pset(x + ox, yW + oy, c);
      pset(x + ox, yW + 1 + oy, c === 6 ? 6 : 7);
    }

    // Sleek dark front windshield slit wrapping bullet tip
    for (let x = 51; x <= 60; x++) {
      const yt = 30 + Math.floor((x - 51) * 0.45);
      pset(x + ox, yt + oy, x < 56 ? 8 : 6);
      pset(x + ox, yt + 1 + oy, x < 54 ? 9 : 6);
    }

    // Rear flat dark thruster cap & twin cyan mag-rings
    for (let y = 30; y <= 43; y++) {
      pset(11 + ox, y + oy, y < 34 ? 4 : y > 39 ? 10 : 7);
    }
    commit(true);

    // Top subtle dorsal fin-strip & underside levitation skids
    for (let x = 20; x <= 44; x++) {
      gset(x + ox, 47 + oy, ((x + streak) % 8 < 3) ? 9 : 7);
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
return hyperloop_capsule_16bit;
},
function(){
const exo_sub_explorer_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 42],      // 1: dark outline
    [152, 166, 192],   // 2: white hull shade
    [212, 222, 236],   // 3: white hull mid
    [248, 250, 255],   // 4: pure white highlight
    [156, 62, 16],     // 5: orange deep
    [224, 102, 24],    // 6: orange mid
    [255, 158, 52],    // 7: orange bright
    [24, 72, 146],     // 8: blue fin / glass deep
    [48, 152, 232],    // 9: blue sensor / ring bright
    [136, 224, 255],   // 10: cyan bright / beam mid
    [224, 252, 255],   // 11: pale light cone / glint
    [255, 244, 178],   // 12: warm searchlight lens
    [54, 62, 82],      // 13: dark trim / collar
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
    const bob = Math.round(Math.sin(phase) * 1.15);
    const oy = bob;

    main.fill(0);
    part.fill(0);

    // Soft checkerboard-dithered pale searchlight cone shining forward right! (no outline)
    const beamLen = 9 + Math.round(Math.sin(phase * 2) * 1.2);
    for (let j = 0; j < beamLen; j++) {
      const x = 56 + j;
      const hw = 1 + Math.floor(j * 0.48);
      for (let dy = -hw; dy <= hw; dy++) {
        if (j > 2 && ((x + dy + (t >> 1)) & 1)) continue;
        if (j > 6 && ((x + dy * 2) % 3 !== 0)) continue;
        gset(x, 38 + oy + dy, j < 3 ? 12 : j < 6 ? 11 : 10);
      }
    }

    // Blue triple propulsion rings at rear (left end), rotating bright highlights!
    for (let r = 0; r < 3; r++) {
      const rx = 11 + r * 4;
      const ryH = 7 - r * 0;
      const hotPos = Math.round(Math.sin(phase * 2 + r * 2.1) * 5);
      for (let dy = -ryH; dy <= ryH; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const isHot = Math.abs(dy - hotPos) <= 2;
          pset(rx + dx, 37 + oy + dy, isHot ? 11 : Math.abs(dy) > 5 ? 8 : 9);
        }
      }
      commit(true);
    }

    // Dorsal & ventral sharp blue sensor fins
    for (let y = 21; y <= 29; y++) {
      const k = (y - 21) / 8;
      const xL = Math.round(24 + (1 - k) * 4);
      const xR = Math.round(37 - (1 - k) * 6);
      for (let x = xL; x <= xR; x++) {
        pset(x, y + oy, x <= xL + 2 ? 10 : y > 26 ? 8 : 9);
      }
    }
    for (let y = 45; y <= 52; y++) {
      const k = (y - 45) / 7;
      const xL = Math.round(25 + k * 4);
      const xR = Math.round(37 - k * 5);
      for (let x = xL; x <= xR; x++) {
        pset(x, y + oy, x <= xL + 2 ? 9 : 8);
      }
    }
    commit(true);

    // Sharp white & orange torpedo-shaped ice-ocean explorer hull
    for (let x = 20; x <= 57; x++) {
      let hw;
      if (x < 28) {
        const u = (28 - x) / 8;
        hw = Math.round(9 - u * 4);
      } else if (x <= 44) {
        hw = 9;
      } else {
        const u = (x - 44) / 13;
        hw = Math.max(1, Math.round(9 * Math.sqrt(Math.max(0, 1 - u * u))));
      }
      for (let dy = -hw; dy <= hw; dy++) {
        const isOrange = x >= 28 && x <= 38;
        let c;
        if (isOrange) {
          c = dy <= -hw + 2 ? 7 : dy >= hw - 2 ? 5 : 6;
        } else {
          c = dy <= -hw + 1 ? 4 : dy <= -hw + 3 ? 3 : dy >= hw - 2 ? 2 : 3;
        }
        // Crisp orange racing trim near tail
        if (x >= 22 && x <= 24) c = dy < 0 ? 7 : 5;
        // Dark seam rings
        if (x === 28 || x === 38) c = 13;
        pset(x, 37 + oy + dy, c);
      }
    }

    // Domed forward observation bubble canopy
    for (let dy = -5; dy <= 4; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx, dy) > 4.6) continue;
        let c = 8;
        if (dx + dy < -1) c = 9;
        if (dx <= -1 && dy <= -1 && Math.hypot(dx + 1, dy + 1) < 2.2) c = 10;
        if (dx === -2 && dy === -2) c = 11;
        pset(47 + dx, 36 + oy + dy, c);
      }
    }
    // Bright nose searchlight lens
    pset(56, 37 + oy, 12); pset(56, 38 + oy, 11);
    // Tiny top sensor beacon blinking cyan
    pset(27, 20 + oy, (t % 12 < 6) ? 11 : 9);
    // Side tiny diving fin stub
    for (let x = 31; x <= 40; x++) {
      pset(x, 38 + oy, 9);
      if (x < 39) pset(x, 39 + oy, 8);
    }
    commit(true);

    // Subtle tiny trailing propulsion wake bubbles (left side, NO water surface)
    const bShift = (t * 2) % 8;
    for (let i = 0; i < 3; i++) {
      const bx = 9 - ((bShift + i * 2) % 4);
      const by = 35 + i * 2 + oy + ((t + i) % 2);
      if (bx >= 5) gset(bx, by, i === 1 ? 11 : 10);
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
return exo_sub_explorer_16bit;
},
function(){
const space_elevator_car_16bit = (() => {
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
    [86, 98, 122],     // 2: silver guide rail deep
    [142, 156, 182],   // 3: silver guide rail mid
    [198, 210, 232],   // 4: silver guide rail bright
    [244, 248, 255],   // 5: pure white highlight
    [176, 188, 210],   // 6: white cabin shade
    [226, 234, 246],   // 7: white cabin mid
    [28, 44, 72],      // 8: porthole / recess dark
    [32, 134, 226],    // 9: mag ring blue outer
    [108, 222, 255],   // 10: mag ring cyan bright
    [226, 252, 255],   // 11: mag ring white-cyan core
    [255, 198, 86],    // 12: warm cabin porthole light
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
    const travel = Math.round(Math.sin(phase) * 7.5); // smooth vertical ride along guide shaft!
    const cy = 37 + travel;
    const magTop = (t % 12) < 6;
    const magBot = !magTop;

    main.fill(0);
    part.fill(0);

    // Tall vertical silver guide tether column piercing straight through canvas center
    const scroll = t % 6;
    for (let y = 5; y <= 68; y++) {
      for (let x = 33; x <= 41; x++) {
        let c = 3;
        if (x <= 34) c = 4;
        else if (x === 35) c = 5;
        else if (x >= 40) c = 2;
        // Ribbed magnetic track notches along column
        if ((y + scroll) % 6 === 0 && x >= 34 && x <= 40) c = 8;
        pset(x, y, c);
      }
    }
    commit(true);

    // Hexagonal white pressurized elevator cabin gliding smoothly along column
    for (let dy = -16; dy <= 16; dy++) {
      const ad = Math.abs(dy);
      const hw = ad <= 7 ? 17 : Math.max(7, 17 - (ad - 7) * 1.15);
      const xL = Math.round(37 - hw);
      const xR = Math.round(37 + hw);
      for (let x = xL; x <= xR; x++) {
        let c = 7;
        if (dy <= -11 || (dy < -6 && x < 37)) c = 5;
        else if (dy >= 10 || x >= xR - 2) c = 6;
        // Vertical beveled structural ribs
        if (Math.abs(x - 37) === 11) c = x < 37 ? 5 : 6;
        // Metallic seam band
        if (dy === -7 || dy === 7) c = 3;
        pset(x, cy + dy, c);
      }
    }

    // Center dark collar clamp channel where guide rail exits cabin
    for (let dy = -16; dy <= 16; dy++) {
      for (let x = 32; x <= 42; x++) {
        if (dy >= -11 && dy <= 11 && x >= 33 && x <= 41) {
          // Piercing guide rail shows cleanly inside center aperture!
          pset(x, cy + dy, x <= 34 ? 4 : x === 35 ? 5 : x >= 40 ? 2 : 3);
        } else if (x === 32 || x === 42) {
          pset(x, cy + dy, 2);
        }
      }
    }

    // Left & right panoramic pressurized viewport windows with warm glow
    for (const wx0 of [23, 44]) {
      for (let dy = -5; dy <= 4; dy++) {
        for (let x = wx0; x <= wx0 + 6; x++) {
          if ((dy === -5 || dy === 4) && (x === wx0 || x === wx0 + 6)) continue;
          let c = 8;
          if (dy <= -2) c = 10;
          else if (dy >= 1 && x > wx0 && x < wx0 + 6) c = 12;
          else c = 8;
          if (x === wx0 + 1 && dy === -3) c = 5;
          pset(x, cy + dy, c);
        }
      }
    }

    // Upper and lower glowing blue magnetic clamp rings wrapping the guide column!
    for (const [ry, lit] of [[cy - 17, magTop], [cy + 16, magBot]]) {
      for (let dy = -1; dy <= 2; dy++) {
        for (let x = 28; x <= 46; x++) {
          if (dy === -1 || dy === 2) {
            pset(x, ry + dy, x < 36 ? 4 : 2);
          } else {
            pset(x, ry + dy, lit ? (Math.abs(x - 37) < 4 ? 11 : 10) : 9);
          }
        }
      }
    }
    commit(true);

    // Subtle glowing blue energy spark rings flashing off active clamp
    const activeY = magTop ? cy - 20 : cy + 20;
    for (const dx of [-8, 0, 8]) {
      if (dx === 0 && Math.abs(activeY - 37) > 28) continue;
      if (activeY >= 4 && activeY <= S - 5) {
        part[activeY * S + (37 + dx)] = 10;
      }
    }
    commit(false);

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
return space_elevator_car_16bit;
},
function(){
const holo_projector_pad_16bit = (() => {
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
    [76, 86, 110],     // 2: silver base deep
    [132, 146, 174],   // 3: silver base mid
    [194, 206, 228],   // 4: silver base bright
    [244, 248, 255],   // 5: specular white
    [26, 40, 66],      // 6: emitter lens recess
    [22, 102, 178],    // 7: holo ocean blue deep
    [46, 178, 242],    // 8: holo grid cyan mid
    [136, 232, 255],   // 9: holo rim bright
    [228, 254, 255],   // 10: holo scanline hot white-cyan
    [52, 224, 158],    // 11: holo continent tint vivid emerald-aqua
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

  // Stylized continent lookup on sphere using lon (radians), lat (radians)
  function isLand(lon, lat) {
    const l = ((lon % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    if (lat > 0.15 && lat < 0.85 && l > 0.4 && l < 1.9) return true; // Eurasia-like blob
    if (lat > -0.65 && lat < 0.25 && l > 0.8 && l < 1.55) return true; // Africa-like
    if (lat > 0.1 && lat < 0.78 && l > 3.5 && l < 4.7) return true; // N. America-like
    if (lat > -0.75 && lat < 0.05 && l > 4.2 && l < 4.9) return true; // S. America-like
    if (lat > -0.68 && lat < -0.22 && l > 2.3 && l < 3.0) return true; // Australia-like
    return false;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rot = (t / N) * Math.PI * 2;
    const scanY = 42 - Math.floor((t / N) * 38); // sweeps continuously bottom -> top!
    const bob = Math.round(Math.sin(rot * 2) * 0.9);

    main.fill(0);
    part.fill(0);

    // Octagonal silver metallic projector base pad (bottom 3/4 oblique view)
    for (let dy = -8; dy <= 11; dy++) {
      const y = 55 + dy;
      const ad = Math.abs(dy);
      let rx = 25;
      if (dy < -4) rx = 18 + (dy + 8) * 1.7;
      else if (dy > 5) rx = 25 - (dy - 5) * 1.4;
      rx = Math.round(rx);
      for (let dx = -rx; dx <= rx; dx++) {
        let c = 3;
        if (dy <= -4) {
          // Flat octagonal top deck
          c = Math.abs(dx) < rx - 3 ? 4 : 3;
          if (dy === -7 && dx < 6) c = 5;
          // Recessed glowing central lens emitter circle
          const ed = Math.hypot(dx / 12.5, (dy + 1.5) / 5.5);
          if (ed <= 1.0) {
            c = ed < 0.45 ? 10 : ed < 0.78 ? 9 : 6;
          }
        } else if (dy <= 5) {
          c = dx < -10 ? 4 : dx > 10 ? 2 : 3;
          if (dx === -12 || dx === 12) c = 2; // octagonal bevel facet corners
          if (dy === 1 && (dx === -6 || dx === -5 || dx === 0 || dx === 5 || dx === 6)) c = 9; // rim status LEDs
        } else {
          // Lower beveled skirt base
          c = dy > 8 ? 1 : 2;
          if (dx < -10 && dy < 8) c = 3;
        }
        pset(37 + dx, y, c);
      }
    }
    // 4 subtle corner emitter fins pointing up
    for (const [fx, fy] of [[19, 49], [55, 49]]) {
      pset(fx, fy - 1, 4); pset(fx, fy, 3);
      pset(fx + (fx < 37 ? 1 : -1), fy - 2, 9);
    }
    commit(true);

    // Subtle ascending hologram projection light cone (dithered cyan, no black border!)
    for (let y = 39; y <= 50; y++) {
      const u = (50 - y) / 11;
      const hw = Math.round(10 + u * 7);
      for (let dx = -hw; dx <= hw; dx++) {
        if ((dx + y + t) & 1) continue;
        if (Math.abs(dx) > hw - 2 || y > 46) gset(37 + dx, y, y > 47 ? 10 : 7);
      }
    }

    // Floating translucent rotating 3D holographic Earth globe above pad!
    const gx = 37, gy = 26 + bob, R = 16;
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const dist2 = dx * dx + dy * dy;
        if (dist2 > R * R) continue;
        const z = Math.sqrt(Math.max(0, R * R - dist2));
        const lat = Math.asin(dy / R);
        const lon = Math.atan2(dx, z) + rot;
        const land = isLand(lon, lat);
        const isScan = Math.abs((gy + dy) - scanY) <= 1;

        // Crisp checkerboard semi-transparency for true hologram vibe (alpha strictly 0 or 255!)
        const onGrid = (Math.abs(Math.sin(lat * 4)) < 0.14) || (Math.abs(Math.sin(lon * 4)) < 0.12);
        const onRim = dist2 > (R - 2.1) * (R - 2.1);
        const keep = isScan || onRim || land || onGrid || (((dx + dy) & 1) === 0);
        if (!keep) continue;

        let c = 7;
        if (isScan) c = 10;
        else if (onRim) c = (dx < 0 && dy < 0) ? 10 : 8;
        else if (land) c = 11;
        else if (onGrid) c = 9;
        else c = 7;
        gset(gx + dx, gy + dy, c);
      }
    }

    // Horizontal scan ring flare when scanline passes across globe
    if (scanY >= gy - R && scanY <= gy + R) {
      const sHw = Math.round(Math.sqrt(Math.max(0, R * R - (scanY - gy) * (scanY - gy)))) + 2;
      gset(gx - sHw, scanY, 10);
      gset(gx + sHw, scanY, 10);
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
return holo_projector_pad_16bit;
},
function(){
const cryo_sleep_pod_16bit = (() => {
  const S = 74;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 42],      // 1: dark outline
    [102, 114, 138],   // 2: silver metal deep
    [156, 170, 194],   // 3: silver metal mid
    [206, 216, 232],   // 4: white shell shade
    [240, 246, 255],   // 5: white shell bright
    [255, 255, 255],   // 6: pure white glint
    [26, 48, 78],      // 7: dark chamber interior
    [48, 128, 198],    // 8: cryo blue mid
    [122, 214, 255],   // 9: cryo mist bright
    [214, 248, 255],   // 10: glass reflection / mist core
    [42, 186, 138],    // 11: heartbeat LED dim
    [98, 255, 196],    // 12: heartbeat LED bright
    [32, 36, 52],      // 13: dark display bezel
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
    const pulse = (t % 12) < 4;

    main.fill(0);
    part.fill(0);

    // Sleek angled capsule resting base pedestal (3/4 oblique view, NO person inside)
    for (let y = 45; y <= 55; y++) {
      const hw = 25 - Math.max(0, y - 50) * 2;
      for (let x = 37 - hw; x <= 37 + hw; x++) {
        let c = y < 48 ? 3 : y > 52 ? 13 : 2;
        if (x < 28 && y < 49) c = 4;
        if (x === 22 || x === 52) c = 2;
        pset(x, y, c);
      }
    }
    commit(true);

    // Streamlined white & silver cryo capsule body (slanted gently left-high to right-low)
    for (let x = 10; x <= 64; x++) {
      const u = (x - 10) / 54;
      const midY = 35 + u * 8; // slanted bed axis
      const hw = u < 0.14 ? Math.round(13 * Math.sqrt(u / 0.14)) : u > 0.86 ? Math.round(12 * Math.sqrt((1 - u) / 0.14)) : 12;
      const yT = Math.round(midY - hw);
      const yB = Math.round(midY + hw * 0.85);
      for (let y = yT; y <= yB; y++) {
        let c = 5;
        if (y <= yT + 2) c = 6;
        else if (y >= yB - 3) c = 2;
        else if (y >= yB - 6) c = 4;
        // Metallic silver end caps
        if (x <= 18 || x >= 56) {
          c = y <= yT + 3 ? 4 : y >= yB - 3 ? 2 : 3;
        }
        // Subtle hull seam bands
        if (x === 19 || x === 55) c = 1;
        pset(x, y, c);
      }
    }

    // Diagonal slanted transparent cryo glass canopy lid with swirling cold blue mist inside!
    for (let x = 20; x <= 54; x++) {
      const u = (x - 10) / 54;
      const midY = 35 + u * 8;
      const yT = Math.round(midY - 10);
      const yB = Math.round(midY + 3);
      for (let y = yT; y <= yB; y++) {
        // Inner dark blue illuminated cryo bay
        let c = 7;
        // Swirling pale cryo mist waves moving gently inside empty capsule
        const w1 = Math.sin((x - 20) * 0.28 + phase) * 2.2;
        const w2 = Math.cos((x - 20) * 0.19 - phase * 1.0) * 2.0;
        const dyRel = y - (midY - 3);
        if (Math.abs(dyRel - w1) < 2.2) c = 9;
        else if (Math.abs(dyRel + w2) < 2.0 && ((x + y) & 1)) c = 10;
        else if (dyRel > 1.5) c = 8; // glowing cool floor cushion inside pod

        // Crisp diagonal glass specular streaks across cover
        const diag = (x + y * 1.2) | 0;
        if (diag === 56 || diag === 57 || diag === 68) c = 10;
        if (diag === 57 && y < yT + 4) c = 6;
        // Glass seal rim
        if (y === yT || y === yB) c = 2;
        pset(x, y, c);
      }
    }

    // Side status display screen with animated rhythmic heartbeat light pulse!
    for (let y = 41; y <= 47; y++) {
      for (let x = 24; x <= 40; x++) {
        const sy = y + Math.floor((x - 24) * 0.14);
        if (y === 41 || y === 47 || x === 24 || x === 40) pset(x, sy, 13);
        else pset(x, sy, 7);
      }
    }
    // Scrolling glowing ECG-like heartbeat dot pulse inside side panel
    const beatX = 25 + (t % 14);
    for (let x = 25; x <= 39; x++) {
      const sy = 44 + Math.floor((x - 24) * 0.14);
      const waveOff = (x === 31 ? -2 : x === 32 ? 1 : 0);
      const dist = Math.abs(x - beatX);
      if (dist <= 1) pset(x, sy + waveOff, 12);
      else if (dist <= 3) pset(x, sy + waveOff, 11);
      else pset(x, sy, 8);
    }
    // Small top side blinking cryo status bulb
    pset(15, 29, pulse ? 12 : 11);
    pset(16, 29, pulse ? 10 : 8);
    // Thin side cooling pipe hose
    for (let x = 44; x <= 53; x++) {
      pset(x, 47 + Math.floor((x - 44) * 0.1), 8);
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
return cryo_sleep_pod_16bit;
}
]);
