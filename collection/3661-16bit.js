window.pixelBatch("3661-16bit",[
function(){
const swingride_16bit = (() => {
  const S = 74;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 20, 42],     // 1 outline
    [138, 22, 38],    // 2 red deep
    [222, 46, 56],    // 3 red mid
    [255, 118, 114],  // 4 red light
    [176, 186, 210],  // 5 white shade
    [228, 234, 246],  // 6 white mid
    [255, 255, 255],  // 7 pure white
    [28, 86, 184],    // 8 blue seat deep
    [62, 146, 242],   // 9 blue seat mid
    [146, 214, 255],  // 10 blue seat light
    [132, 144, 174],  // 11 silver chain
    [206, 216, 236],  // 12 silver bright
    [194, 134, 24],   // 13 gold deep
    [252, 212, 66],   // 14 gold mid
    [255, 244, 152],  // 15 gold highlight
    [62, 68, 96],     // 16 base slate dark
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function line(buf, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      px(buf, x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawSeat(sx, sy, isRed, tiltDir) {
    tmp.fill(0);
    const ix = Math.round(sx), iy = Math.round(sy);
    const d = isRed ? 2 : 8;
    const m = isRed ? 3 : 9;
    const l = isRed ? 4 : 10;
    // Bucket seat back + pan angled slightly outward from centrifugal force!
    for (let dy = -2; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dy < 0 && Math.abs(dx) > 2) continue;
        if (dy === 3 && Math.abs(dx) > 2) continue;
        let c = m;
        if (dy <= -1) c = dx * tiltDir < 0 ? l : m;
        else if (dy >= 2) c = d;
        px(tmp, ix + dx, iy + dy, c);
      }
    }
    // Tiny seat rim bar
    px(tmp, ix - 2 * tiltDir, iy, 14);
    commitOutline();
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    const cx = 37;
    const spin = (t / N) * Math.PI * 2;
    const pulseFlare = 1 + 0.08 * Math.sin(spin * 2);

    // Build 4 swinging seat positions around the canopy rim
    const seats = [];
    for (let i = 0; i < 4; i++) {
      const a = spin + i * (Math.PI / 2);
      const cosA = Math.cos(a), sinA = Math.sin(a);
      const topX = cx + cosA * 18;
      const topY = 27 + sinA * 3.2;
      const sway = Math.sin(spin * 2 + i * 1.1) * 1.8;
      const seatX = cx + cosA * (25.5 * pulseFlare) + sway * 0.4;
      const seatY = 47 + sinA * 4.5 + Math.abs(sway) * 0.5;
      seats.push({ topX, topY, seatX, seatY, z: sinA, isRed: i % 2 === 0, dir: cosA >= 0 ? 1 : -1 });
    }

    // Ground pedestal base disc
    for (let y = 55; y <= 65; y++) {
      for (let x = 18; x <= 56; x++) {
        const dBot = Math.hypot((x - cx) / 18.0, (y - 60.5) / 4.8);
        const dTop = Math.hypot((x - cx) / 17.5, (y - 58.2) / 4.2);
        if (dBot <= 1.0 || dTop <= 1.0) {
          let c = dTop <= 1.0 ? 6 : 16;
          if (dTop <= 1.0 && dTop > 0.8) c = 3;
          if (dTop <= 0.65) c = 7;
          px(tmp, x, y, c);
        }
      }
    }
    commitOutline();

    // Draw back seats & chains (z < 0) behind central red pillar
    for (const s of seats.filter(s => s.z < 0).sort((a, b) => a.z - b.z)) {
      line(main, s.topX, s.topY, s.seatX, s.seatY - 2, 11);
      line(main, s.topX + 1, s.topY, s.seatX + 1, s.seatY - 2, 12);
      drawSeat(s.seatX, s.seatY, s.isRed, s.dir);
    }

    // Central tall red carousel pillar with subtle gold rings
    for (let y = 26; y <= 57; y++) {
      for (let x = cx - 4; x <= cx + 4; x++) {
        let c = 3;
        if (x <= cx - 2) c = 4;
        else if (x >= cx + 2) c = 2;
        if (y === 34 || y === 46) c = x <= cx - 1 ? 15 : 14;
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Red-and-white striped spinning umbrella canopy dome!
    for (let y = 11; y <= 29; y++) {
      const v = (y - 11) / 18; // 0 tip -> 1 scalloped skirt
      const hw = 4 + Math.pow(v, 0.72) * 20;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        // Scalloped hanging valance tabs at bottom edge
        if (y >= 26) {
          const phase = ((x - 10 + Math.round(spin * 6)) % 8 + 8) % 8;
          if (y === 29 && (phase === 0 || phase === 7)) continue;
          if (y === 28 && (phase === 0 || phase === 7)) continue;
        }
        const nx = (x - cx) / Math.max(1, hw);
        const theta = Math.asin(Math.max(-1, Math.min(1, nx))) + spin;
        const stripe = Math.floor(((theta / (Math.PI * 2)) * 8 + 8)) % 2;
        let c;
        if (stripe === 0) {
          c = (nx < -0.3 || y < 14) ? 4 : (nx > 0.45 || y >= 27 ? 2 : 3);
        } else {
          c = (nx < -0.25 || y < 14) ? 7 : (nx > 0.45 || y >= 27 ? 5 : 6);
        }
        px(tmp, x, y, c);
      }
    }
    // Gold dome crown finial knob
    for (let dy = -3; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7) {
          px(tmp, cx + dx, 10 + dy, dx + dy < -1 ? 15 : dx + dy > 1 ? 13 : 14);
        }
      }
    }
    px(tmp, cx, 6, 15);
    commitOutline();
    // Crisp dark horizontal seam just above scallop skirt
    for (let x = cx - 23; x <= cx + 23; x++) {
      if (main[25 * S + x]) px(main, x, 25, 14);
    }

    // Draw front seats & silver chains (z >= 0) cleanly in front of pillar!
    for (const s of seats.filter(s => s.z >= 0).sort((a, b) => a.z - b.z)) {
      line(main, s.topX, s.topY, s.seatX, s.seatY - 2, 11);
      line(main, s.topX, s.topY - 1, s.seatX, s.seatY - 3, 12);
      // Tiny silver chain glint pixel
      px(main, Math.round((s.topX + s.seatX) * 0.5), Math.round((s.topY + s.seatY) * 0.5), 7);
      drawSeat(s.seatX, s.seatY, s.isRed, s.dir);
    }

    flush();
    return canvas;
  };
})();
return swingride_16bit;
},
function(){
const hauntedcart_16bit = (() => {
  const S = 74;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 16, 32],     // 1 outline
    [40, 26, 62],     // 2 dark obsidian purple
    [76, 46, 118],    // 3 purple mid
    [126, 78, 186],   // 4 purple light
    [182, 134, 232],  // 5 purple highlight
    [34, 34, 48],     // 6 charcoal black body
    [60, 62, 82],     // 7 charcoal sheen
    [138, 34, 62],    // 8 seat cushion velvet deep
    [186, 54, 86],    // 9 seat cushion velvet mid
    [194, 152, 54],   // 10 brass deep
    [244, 206, 98],   // 11 brass light
    [78, 182, 208],   // 12 lantern eerie cyan deep
    [154, 236, 250],  // 13 lantern eerie cyan mid
    [232, 252, 255],  // 14 lantern bright pale white
    [120, 128, 152],  // 15 wheel hub metal
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function line(buf, x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      px(buf, x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Subtle bumpy haunted-track rattle!
    const bounce = [0, -1, 0, 0, -1, 1, 0, -1, 0][t % 9];
    const dy = bounce;
    const flick = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 / 12) * Math.cos(t * 0.9);
    const bright = flick > 0.68 ? 2 : (flick > 0.35 ? 1 : 0);

    // Back velvet seat headrest peeking above side wall (2-seater sculpted curve!)
    for (let y = 27 + dy; y <= 38 + dy; y++) {
      for (let x = 16; x <= 42; x++) {
        if (y === 27 + dy && (x < 20 || x > 38 || (x > 27 && x < 31))) continue;
        if (y === 28 + dy && (x < 18 || x > 40)) continue;
        let c = (x > 29) ? 8 : 9;
        if (y <= 29 + dy && x < 36) c = 9;
        if (x === 29 && y < 35 + dy) c = 1; // crisp divider between twin seats
        if (y === 29 + dy && (x === 22 || x === 35)) c = 11; // gold seat tuft buttons
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Small underside iron wheels (no rail)
    for (const wx of [22, 46]) {
      for (let y = -4; y <= 4; y++) {
        for (let x = -4; x <= 4; x++) {
          const d = x * x + y * y;
          if (d > 17) continue;
          let c = d < 5 ? 15 : 6;
          if (x < -1 && y < -1 && d > 5) c = 7;
          px(tmp, wx + x, 54 + dy + y, c);
        }
      }
    }
    commitOutline();

    // Right-facing ornate gothic haunted cart hull!
    for (let y = 32 + dy; y <= 52 + dy; y++) {
      for (let x = 10; x <= 56; x++) {
        // Curved rear backrest tail rising on left
        if (y < 39 + dy && x > 22 && x < 42) continue; // open two-seater cockpit!
        if (y < 36 + dy && x >= 42) continue;
        if (x < 14 && y > 48 + dy) continue;
        // Pointed gothic upturned front nose on right!
        if (x > 50 && y > 48 + dy - (x - 50)) continue;
        if (x > 52 && y < 37 + dy + (x - 52) * 0.6) continue;
        let c = 3;
        if (y >= 48 + dy) c = 6;
        else if (y <= 35 + dy) c = 4;
        else if (x > 46) c = 2;
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Sculpted inner dark seat bar / lap restraint
    rect(main, 23, 39 + dy, 41, 41 + dy, 6);
    line(main, 24, 39 + dy, 40, 39 + dy, 15);
    // Gold gothic rim trim running along cart waist
    line(main, 12, 46 + dy, 51, 46 + dy, 11);
    line(main, 12, 47 + dy, 50, 47 + dy, 10);
    // Vertical brass studs along front curve
    px(main, 18, 46 + dy, 14); px(main, 34, 46 + dy, 14); px(main, 47, 46 + dy, 14);
    // Upper crest rim highlight
    line(main, 12, 33 + dy, 21, 33 + dy, 5);
    line(main, 43, 37 + dy, 51, 37 + dy, 5);

    // Iconic scalloped purple & black BAT WING decoration mounted on the side!
    for (let y = 21 + dy; y <= 46 + dy; y++) {
      for (let x = 14; x <= 44; x++) {
        // Wing curves up-left in 2 dramatic arched ribs with scalloped bottom cutouts!
        const wx = x - 34; // attaches near center-front side
        const wy = y - (41 + dy);
        if (wx > 8 || wx < -20) continue;
        const topArc = -13 + Math.pow((wx + 12) / 20, 2) * 14;
        if (wy < topArc) continue;
        // Scalloped bat-membrane bottom arches!
        let botArc = 4;
        if (wx < -10) botArc = 1 - Math.abs(Math.sin((wx + 10) * 0.35)) * 5;
        else if (wx < 0) botArc = 3 - Math.abs(Math.sin(wx * 0.36)) * 5;
        else botArc = 3 - (wx / 8) * 3;
        if (wy > botArc) continue;
        let c = 2; // dark black-purple membrane
        if (wy < topArc + 2.4) c = 5; // bright violet leading wing bone!
        else if (wy < topArc + 4.0) c = 4;
        // Inner vertical bone ribs
        else if (Math.abs(wx + 10) < 0.9 || Math.abs(wx + 2) < 0.9) c = 4;
        else if ((x + y) % 4 === 0 && wy < 0) c = 3;
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Brass curved lantern hook arching off front right nose
    line(tmp, 53, 38 + dy, 61, 31 + dy, 11);
    line(tmp, 54, 38 + dy, 62, 31 + dy, 10);
    line(tmp, 61, 31 + dy, 63, 34 + dy, 10);
    commitOutline();

    // Dangling eerie pale-blue lantern swaying gently from hook tip!
    const sway = Math.round(Math.sin(t * Math.PI * 2 / 18) * 1.4);
    const lx = 63 + sway;
    const ly = 39 + dy;
    // Little hanging chain
    line(main, 63, 34 + dy, lx, ly - 3, 15);
    // Lantern roof cap
    rect(tmp, lx - 2, ly - 4, lx + 2, ly - 3, 6);
    // Lantern glowing glass pane!
    for (let gy = -2; gy <= 3; gy++) {
      for (let gx = -2; gx <= 2; gx++) {
        let c = bright === 2 ? 14 : (bright === 1 ? 13 : 12);
        if (Math.abs(gx) === 2 && gy === 3) c = 12;
        if (gx === 0 && gy === 0 && bright > 0) c = 14;
        px(tmp, lx + gx, ly + gy, c);
      }
    }
    // Lantern bottom cap
    rect(tmp, lx - 2, ly + 4, lx + 2, ly + 4, 6);
    commitOutline();

    // Crisp eerie pale-cyan halo dots around lantern when bright
    if (bright >= 1) {
      px(main, lx - 4, ly, bright === 2 ? 14 : 12);
      px(main, lx + 4, ly, bright === 2 ? 14 : 12);
      px(main, lx, ly + 6, bright === 2 ? 13 : 12);
      if (bright === 2) {
        px(main, lx - 4, ly - 3, 13);
        px(main, lx + 4, ly - 3, 13);
        px(main, lx - 4, ly + 3, 13);
        px(main, lx + 4, ly + 3, 13);
      }
    }

    flush();
    return canvas;
  };
})();
return hauntedcart_16bit;
},
function(){
const clownballtoss_16bit = (() => {
  const S = 74;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 20, 40],     // 1 outline
    [206, 198, 214],  // 2 face cream shade
    [244, 238, 240],  // 3 face cream mid
    [255, 255, 255],  // 4 pure white
    [156, 22, 38],    // 5 red nose/lip deep
    [232, 46, 56],    // 6 red nose/lip mid
    [255, 128, 126],  // 7 red highlight
    [186, 78, 20],    // 8 orange hair deep
    [242, 132, 34],   // 9 orange hair mid
    [255, 194, 88],   // 10 orange hair light
    [28, 86, 184],    // 11 blue deep
    [56, 146, 244],   // 12 blue mid
    [146, 214, 255],  // 13 blue light
    [206, 152, 20],   // 14 bulb yellow deep
    [254, 216, 56],   // 15 bulb yellow mid
    [255, 246, 148],  // 16 bulb glow bright
    [252, 146, 174],  // 17 rosy cheek pink
    [28, 22, 42],     // 18 dark mouth interior
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    const cx = 37, cy = 40;
    const bulbLit = (t >= 18 && t <= 29);

    // Curly bright orange side hair puffs behind face board
    const puffs = [
      [15, 34, 7], [13, 42, 6.5], [16, 49, 6],
      [59, 34, 7], [61, 42, 6.5], [58, 49, 6]
    ];
    for (const [hx, hy, r] of puffs) {
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          let c = 9;
          if (dx + dy < -2) c = 10;
          else if (dx + dy > 2 || d > r - 1.2) c = 8;
          px(tmp, hx + dx, hy + dy, c);
        }
      }
    }
    commitOutline();

    // Rounded wooden clown face target board
    for (let y = 18; y <= 63; y++) {
      for (let x = 18; x <= 56; x++) {
        const dx = (x - cx) / 19.2;
        const dy = (y - 40.5) / 22.2;
        if (dx * dx + dy * dy > 1.0) continue;
        let c = 3;
        if (dx + dy > 0.65 || Math.hypot(dx, dy) > 0.88 && dy > 0) c = 2;
        else if (dx + dy < -0.55) c = 4;
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Cute mini blue clown hat brim + dome on forehead
    for (let y = 16; y <= 25; y++) {
      for (let x = 25; x <= 49; x++) {
        if (y < 22) {
          const dx = (x - cx) / 8.5;
          const dy = (y - 22) / 6.0;
          if (dx * dx + dy * dy > 1.0) continue;
          px(tmp, x, y, dx < -0.2 ? 13 : dx > 0.4 ? 11 : 12);
        } else if (y >= 22 && y <= 24) {
          px(tmp, x, y, y === 22 ? 15 : 14);
        }
      }
    }
    commitOutline();

    // Yellow jackpot bulb standing atop the clown head!
    for (let dy = -4; dy <= 3; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.2) continue;
        let c = bulbLit ? (d < 2.2 ? 4 : 16) : (dx + dy < -1 ? 15 : 14);
        px(tmp, cx + dx, 12 + dy, c);
      }
    }
    commitOutline();
    if (bulbLit) {
      // Crisp bright starburst rays flashing around yellow bulb!
      for (let i = 0; i < 6; i++) {
        const a = Math.PI + i * (Math.PI / 5);
        const len = (t % 2 === 0) ? 7.5 : 6.0;
        px(main, cx + Math.cos(a) * len, 12 + Math.sin(a) * len, 4);
        px(main, cx + Math.cos(a) * (len - 2), 12 + Math.sin(a) * (len - 2), 16);
      }
    }

    // Cheerful arched blue eyes (happy blink when score bulb lights!)
    for (const side of [-1, 1]) {
      const ex = cx + side * 8;
      const ey = 32;
      if (bulbLit) {
        // Happy ^ arc eyes!
        px(main, ex - 2, ey + 1, 11);
        px(main, ex - 1, ey, 11);
        px(main, ex, ey - 1, 12);
        px(main, ex + 1, ey, 11);
        px(main, ex + 2, ey + 1, 11);
      } else {
        for (let y = -3; y <= 2; y++) {
          for (let x = -2; x <= 2; x++) {
            if (x * x + y * y > 6) continue;
            px(main, ex + x, ey + y, (x === -1 && y === -1) ? 4 : 1);
          }
        }
        // Cute arched brow
        px(main, ex - 2, ey - 5, 11); px(main, ex - 1, ey - 6, 12); px(main, ex, ey - 6, 12); px(main, ex + 1, ey - 5, 11);
      }
    }

    // Rosy pink cheeks
    for (const side of [-1, 1]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx / 9 + dy * dy / 4 <= 1.0) px(main, cx + side * 12 + dx, 42 + dy, 17);
        }
      }
    }

    // Big red lipstick mouth rim surrounding dark open ball-toss hole!
    for (let y = 43; y <= 58; y++) {
      for (let x = 25; x <= 49; x++) {
        const dx = (x - cx) / 11.2;
        const dy = (y - 49.5) / 7.8;
        const d = dx * dx + dy * dy;
        if (d > 1.0) continue;
        if (d > 0.62) {
          px(main, x, y, y < 48 ? 7 : 6);
        } else if (d > 0.50) {
          px(main, x, y, 5);
        } else {
          px(main, x, y, 18);
        }
      }
    }
    // Crisp white teeth band peek at top inside mouth
    for (let x = 33; x <= 41; x++) px(main, x, 46, 4);

    // Big shiny glossy RED clown nose!
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 18) continue;
        let c = 6;
        if (dx + dy < -2) c = 7;
        else if (dx + dy > 2 || d > 13) c = 5;
        if (dx === -1 && dy === -2) c = 4;
        px(tmp, cx + dx, 39 + dy, c);
      }
    }
    commitOutline();

    // Small blue ball flying along parabola from bottom-left into open clown mouth!
    if (t <= 17) {
      const u = t / 17;
      const bx = 13 + u * 24;
      const by = 61 - 4 * u * (1 - u) * 24 - u * 10;
      const br = u > 0.7 ? 2.5 : 3.2;
      tmp.fill(0);
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = dx * dx + dy * dy;
          if (d > br * br + 0.5) continue;
          let c = dx + dy > 1 ? 11 : (dx + dy < -1 ? 13 : 12);
          if (dx === -1 && dy === -1) c = 4;
          px(tmp, bx + dx, by + dy, c);
        }
      }
      commitOutline();
    } else if (t >= 31) {
      // Smooth quick return pop onto lower-left foreground start spot
      const u = (t - 31) / 9;
      const bx = 13;
      const by = 64 - Math.sin(u * Math.PI * 0.5) * 3;
      tmp.fill(0);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 10) px(tmp, bx + dx, by + dy, dx + dy > 1 ? 11 : dx === -1 && dy === -1 ? 4 : 12);
        }
      }
      commitOutline();
    }

    flush();
    return canvas;
  };
})();
return clownballtoss_16bit;
},
function(){
const foosballtable_16bit = (() => {
  const S = 74;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 20, 38],     // 1 outline
    [122, 74, 34],    // 2 wood deep
    [182, 118, 56],   // 3 wood mid
    [228, 168, 92],   // 4 wood light
    [250, 212, 146],  // 5 wood highlight
    [20, 92, 52],     // 6 pitch green deep
    [34, 138, 76],    // 7 pitch green mid
    [54, 166, 96],    // 8 pitch green stripe
    [228, 236, 246],  // 9 pitch lines / white ball
    [255, 255, 255],  // 10 pure white
    [146, 158, 184],  // 11 steel rod deep
    [214, 224, 240],  // 12 steel rod bright
    [38, 40, 56],     // 13 black grip/leg
    [164, 24, 38],    // 14 red player deep
    [234, 52, 62],    // 15 red player mid
    [26, 78, 174],    // 16 blue player deep
    [58, 142, 242],   // 17 blue player mid
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawPlayer(cx, cy, isRed, kick) {
    // Tiny foosball figure standing/kicking vertically along steel rod!
    const d = isRed ? 14 : 16;
    const m = isRed ? 15 : 17;
    const dx = Math.round(kick * 2.5);
    // Legs kicking forward/back
    rect(main, cx - 1 + dx, cy + 2, cx + 1 + dx, cy + 5, 13);
    // Jersey torso
    rect(main, cx - 2, cy - 2, cx + 2, cy + 2, m);
    px(main, cx + 2, cy - 1, d); px(main, cx + 2, cy + 1, d);
    // Round little head
    rect(main, cx - 1, cy - 5, cx + 1, cy - 3, 5);
    px(main, cx - 1, cy - 5, 1); px(main, cx + 1, cy - 5, 1);
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Dark corner table legs underneath
    for (const [lx, rx] of [[12, 17], [56, 61]]) {
      rect(tmp, lx, 44, rx, 58, 13);
    }
    commitOutline();

    // Wooden foosball cabinet body (clean 3/4 oblique perspective!)
    for (let y = 21; y <= 49; y++) {
      const v = Math.max(0, Math.min(1, (y - 22) / 20));
      const xL = y <= 42 ? Math.round(14 - v * 5) : 9;
      const xR = y <= 42 ? Math.round(59 + v * 5) : 64;
      for (let x = xL; x <= xR; x++) {
        let c = 3;
        if (y >= 42) {
          c = y === 42 ? 5 : y >= 47 ? 2 : 3;
        } else if (y <= 23 || x <= xL + 2 || x >= xR - 2) {
          c = y <= 22 ? 5 : (x >= xR - 2 ? 2 : 4);
          // Recessed dark goal openings at ends!
          if (y >= 29 && y <= 36 && (x <= xL + 1 || x >= xR - 1)) c = 13;
        } else {
          // Deep green soccer pitch with mowed stripes & crisp white markings!
          const u = (x - (xL + 3)) / Math.max(1, (xR - xL - 6));
          const sv = (y - 24) / 17;
          c = (Math.floor(u * 6) % 2 === 0) ? 7 : 8;
          if (y === 24 || x === xL + 3 || x === xR - 3) c = 6;
          if (Math.abs(u - 0.5) < 0.025) c = 9;
          const dc = Math.hypot((u - 0.5) * 2.2, (sv - 0.5) * 1.1);
          if (Math.abs(dc - 0.25) < 0.04) c = 9;
          if ((u < 0.14 || u > 0.86) && sv > 0.25 && sv < 0.75) {
            if (sv < 0.30 || sv > 0.70 || Math.abs(u - 0.14) < 0.025 || Math.abs(u - 0.86) < 0.025) c = 9;
          }
        }
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Small white soccer ball motion: sits center -> central red rod kicks rightward -> bounces off right goal -> rolls back!
    let bx = 37, by = 32, kickRed = 0, kickBlue = 0;
    if (t >= 7 && t <= 11) {
      const u = (t - 7) / 4;
      kickRed = Math.sin(u * Math.PI);
    }
    if (t >= 9 && t <= 20) {
      const u = (t - 9) / 11;
      bx = 37 + u * 21;
      by = 32 - Math.sin(u * Math.PI) * 2;
    } else if (t > 20 && t <= 32) {
      const u = (t - 20) / 12;
      bx = 58 - u * 21;
      by = 32 + Math.sin(u * Math.PI) * 2;
      kickBlue = u < 0.35 ? -Math.sin(u / 0.35 * Math.PI) * 0.7 : 0;
    }
    // Draw ball cleanly on pitch
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) {
          px(main, Math.round(bx) + dx, Math.round(by) + dy, dx + dy > 1 ? 11 : 10);
        }
      }
    }
    px(main, Math.round(bx) - 1, Math.round(by) + 2, 6);
    px(main, Math.round(bx), Math.round(by) + 2, 6);

    // 4 vertical steel player rods (alternating handles sticking top/bottom!)
    const rods = [
      { x: 22, isRed: true, handleTop: true, ys: [32], kick: 0 },
      { x: 32, isRed: true, handleTop: false, ys: [29, 36], kick: kickRed },
      { x: 42, isRed: false, handleTop: true, ys: [29, 36], kick: kickBlue },
      { x: 52, isRed: false, handleTop: false, ys: [32], kick: 0 }
    ];
    for (const r of rods) {
      // Steel bar spanning table front-to-back
      for (let y = 18; y <= 46; y++) {
        px(main, r.x, y, y % 2 === 0 ? 12 : 11);
      }
      // Black rubber handle on alternating end
      if (r.handleTop) {
        rect(tmp, r.x - 1, 13, r.x + 1, 19, 13);
      } else {
        rect(tmp, r.x - 1, 45, r.x + 1, 51, 13);
      }
      commitOutline();
      // Players mounted on the rod
      for (const py of r.ys) {
        drawPlayer(r.x, py, r.isRed, r.kick);
      }
    }

    // Crisp impact spark when ball hits right goal mouth!
    if (t >= 19 && t <= 22) {
      px(main, 59, 30, 10);
      px(main, 60, 32, 10);
      px(main, 59, 34, 10);
    }

    flush();
    return canvas;
  };
})();
return foosballtable_16bit;
},
function(){
const billiardtable_16bit = (() => {
  const S = 74;
  const N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 18, 34],     // 1 outline
    [76, 40, 22],     // 2 dark walnut wood deep
    [124, 68, 36],    // 3 walnut wood mid
    [176, 108, 58],   // 4 walnut wood light
    [214, 152, 92],   // 5 wood highlight
    [18, 86, 56],     // 6 felt deep
    [26, 128, 80],    // 7 felt mid
    [42, 158, 98],    // 8 felt highlight
    [22, 22, 34],     // 9 dark pocket / leg
    [224, 232, 244],  // 10 white ball shade
    [255, 255, 255],  // 11 pure white
    [244, 200, 48],   // 12 yellow ball
    [228, 52, 58],    // 13 red ball
    [48, 134, 236],   // 14 blue ball
    [164, 72, 212],   // 15 purple ball
    [242, 128, 36],   // 16 orange ball
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function drawBall(cx, cy, color) {
    const ix = Math.round(cx), iy = Math.round(cy);
    // Tiny grounded shadow on emerald felt
    px(main, ix, iy + 2, 6);
    px(main, ix + 1, iy + 2, 6);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy > 5) continue;
        let c = color;
        if (dx === -1 && dy === -1) c = 11;
        else if (dx + dy > 2) c = 1;
        px(main, ix + dx, iy + dy, c);
      }
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Sturdy dark wood legs under corners
    rect(tmp, 12, 46, 17, 57, 2);
    rect(tmp, 56, 46, 61, 57, 2);
    commitOutline();

    // Rich dark walnut billiard table body (3/4 oblique trapezoid!)
    for (let y = 19; y <= 50; y++) {
      const v = Math.max(0, Math.min(1, (y - 20) / 22));
      const xL = y <= 42 ? Math.round(14 - v * 6) : 8;
      const xR = y <= 42 ? Math.round(59 + v * 6) : 65;
      for (let x = xL; x <= xR; x++) {
        // Slightly round outer corners
        if ((y === 19 || y === 50) && (x === xL || x === xR)) continue;
        let c = 3;
        if (y >= 43) {
          c = y === 43 ? 5 : y >= 48 ? 2 : 3;
        } else if (y <= 22 || y >= 40 || x <= xL + 3 || x >= xR - 3) {
          c = y <= 20 ? 5 : (y >= 40 || x >= xR - 2 ? 2 : 4);
        } else {
          // Lush emerald-green baize playfield!
          c = (y === 23 || x === xL + 4 || x === xR - 4) ? 6 : (y < 29 ? 8 : 7);
        }
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Tiny white pearl diamond sights embedded along wooden rails
    for (const sx of [25, 48]) {
      px(main, sx, 20, 5);
      px(main, sx, 42, 5);
    }

    // 6 dark circular pockets (4 corners + 2 sides)!
    const pockets = [
      [17, 22], [37, 21], [56, 22],
      [13, 40], [37, 41], [60, 40]
    ];
    for (const [px0, py0] of pockets) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5) px(main, px0 + dx, py0 + dy, 9);
        }
      }
    }

    // Crisp break animation: cue ball glides rightward -> strikes apex yellow ball -> apex nudges & sparkles!
    let cueX = 21, apexNudge = 0, spark = 0;
    if (t <= 14) {
      const u = t / 14;
      cueX = 21 + u * u * 18;
    } else if (t <= 22) {
      const u = (t - 14) / 8;
      cueX = 39 - u * 4;
      apexNudge = Math.sin(u * Math.PI) * 2.5;
      spark = u < 0.45 ? 1 : 0;
    } else {
      const u = (t - 22) / 17;
      cueX = 35 - u * 14;
    }

    // Triangular rack of colorful pool balls on right side!
    const rack = [
      [44 + apexNudge, 31, 12],
      [48, 28, 13], [48, 34, 14],
      [52, 26, 15], [52, 31, 9], [52, 36, 16]
    ];
    for (const [rx, ry, rc] of rack) {
      drawBall(rx, ry, rc);
    }

    // White cue ball with subtle glint
    drawBall(cueX, 31, 10);

    // Impact sparkle on collision moment!
    if (spark) {
      const sx = 42, sy = 28;
      px(main, sx, sy, 11);
      px(main, sx - 1, sy, 12); px(main, sx + 1, sy, 12);
      px(main, sx, sy - 1, 12); px(main, sx, sy + 1, 12);
    }

    flush();
    return canvas;
  };
})();
return billiardtable_16bit;
},
function(){
const bowlinglane_16bit = (() => {
  const S = 74;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 20, 38],     // 1 outline
    [134, 88, 38],    // 2 wood lane deep
    [192, 136, 66],   // 3 wood lane mid
    [234, 184, 104],  // 4 wood lane light
    [252, 222, 154],  // 5 wood lane sheen
    [40, 44, 66],     // 6 gutter dark
    [76, 86, 118],    // 7 gutter rim mid
    [164, 24, 38],    // 8 red pinsetter / stripe deep
    [232, 48, 58],    // 9 red pinsetter / stripe mid
    [255, 122, 118],  // 10 red highlight
    [186, 198, 220],  // 11 white pin shade
    [238, 244, 252],  // 12 white pin mid
    [255, 255, 255],  // 13 pure white glint
    [24, 24, 40],     // 14 back pit shadow
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawPin(cx, botY, shine) {
    // Classic bowling pin silhouette with crisp red neck band!
    const rows = [
      [-1, 0, 12],
      [-1, 1, 12],
      [0, 0, 9],
      [-1, 1, 12],
      [-2, 2, 12],
      [-2, 2, 11],
      [-2, 2, 11],
      [-1, 1, 11]
    ];
    for (let r = 0; r < rows.length; r++) {
      const y = botY - (rows.length - 1 - r);
      const [a, b, baseC] = rows[r];
      for (let dx = a; dx <= b; dx++) {
        let c = baseC;
        if (dx === a) c = shine ? 13 : 12;
        else if (dx === b && b >= 1) c = 11;
        if (r === 2) c = dx === a ? 10 : 9; // red neck stripe!
        if (shine && r === 1) c = 13;
        px(tmp, cx + dx, y, c);
      }
    }
    commitOutline();
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Back dark pin-deck pit hood frame!
    rect(tmp, 14, 12, 59, 30, 14);
    rect(tmp, 14, 10, 59, 13, 8);
    commitOutline();
    rect(main, 16, 11, 57, 12, 9);
    rect(main, 16, 11, 57, 11, 10);

    // Oblique tapering glossy honey-wood bowling lane + dark side gutters!
    for (let y = 27; y <= 63; y++) {
      const v = (y - 27) / 36; // 0 far -> 1 front
      const laneL = Math.round(19 - v * 7);
      const laneR = Math.round(54 + v * 7);
      const gutterW = Math.round(3 + v * 2);
      for (let x = laneL - gutterW; x <= laneR + gutterW; x++) {
        let c = 3;
        if (x < laneL || x > laneR) {
          c = (x === laneL - gutterW || x === laneR + gutterW) ? 7 : 6;
        } else {
          // Alternating glossy maple board planks running perspective-wise
          const u = (x - laneL) / Math.max(1, laneR - laneL);
          const plank = Math.floor(u * 12);
          c = plank % 2 === 0 ? 4 : 3;
          if (Math.abs(u - 0.5) < 0.08 && y < 56) c = 5; // center glossy reflection sheen!
          if (y === 63 || y === 62) c = 2; // front wood bevel lip
          // Subtle red lane target arrows!
          if (y >= 49 && y <= 52) {
            if ((Math.abs(u - 0.5) < 0.03 && y === 49) || (Math.abs(u - 0.5) < 0.06 && y === 51)) c = 8;
          }
        }
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Subtle side wall apron highlights
    for (let y = 28; y <= 61; y++) {
      const v = (y - 27) / 36;
      const gL = Math.round(19 - v * 7 - (3 + v * 2));
      const gR = Math.round(54 + v * 7 + (3 + v * 2));
      px(main, gL + 1, y, 7);
      px(main, gR - 1, y, 7);
    }

    // 10 crisp white bowling pins racked in classic triangle back-to-front!
    const pinShine = (t >= 18 && t <= 26);
    // Row 4 (back, 4 pins)
    for (const px0 of [25, 33, 41, 49]) drawPin(px0, 29, pinShine && t >= 20);
    // Row 3 (3 pins)
    for (const px0 of [29, 37, 45]) drawPin(px0, 32, pinShine && t >= 19);
    // Row 2 (2 pins)
    for (const px0 of [33, 41]) drawPin(px0, 35, pinShine);
    // Row 1 (front apex pin)
    drawPin(37, 38, pinShine);

    // Overhead red horizontal pinsetter bar smoothly descends to groom pins, shines, lifts back up!
    let barY = 17;
    if (t >= 4 && t <= 14) {
      const u = (t - 4) / 10;
      barY = Math.round(17 + u * u * 16);
    } else if (t > 14 && t <= 24) {
      barY = 33;
    } else if (t > 24 && t <= 36) {
      const u = (t - 24) / 12;
      barY = Math.round(33 - u * 16);
    }
    // Red sweep bar with metal arms
    rect(main, 20, 14, 21, barY, 7);
    rect(main, 52, 14, 53, barY, 7);
    rect(tmp, 16, barY, 57, barY + 4, 9);
    commitOutline();
    rect(main, 17, barY, 56, barY + 1, 10);
    rect(main, 17, barY + 3, 56, barY + 4, 8);
    // Cute silver end caps on pinsetter bar
    px(main, 18, barY + 2, 12); px(main, 55, barY + 2, 12);

    // Crisp sparkles dancing over pins when freshly groomed!
    if (t >= 19 && t <= 25) {
      const sx = 28 + (t - 19) * 3;
      px(main, sx, 25, 13);
      px(main, sx - 1, 25, 12); px(main, sx + 1, 25, 12);
      px(main, sx, 24, 12); px(main, sx, 26, 12);
    }

    flush();
    return canvas;
  };
})();
return bowlinglane_16bit;
},
function(){
const automahjong_16bit = (() => {
  const S = 74;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 18, 34],     // 1 outline
    [40, 42, 60],     // 2 outer black frame deep
    [68, 72, 98],     // 3 outer frame mid
    [110, 118, 150],  // 4 outer frame bevel light
    [18, 92, 56],     // 5 felt green deep
    [28, 138, 82],    // 6 felt green mid
    [48, 172, 106],   // 7 felt green light
    [206, 200, 186],  // 8 ivory tile shade
    [244, 240, 228],  // 9 ivory tile face
    [255, 255, 255],  // 10 pure white glint
    [34, 156, 98],    // 11 tile green back
    [246, 206, 72],   // 12 score stick accent yellow
    [232, 68, 72],    // 13 score stick accent red
    [82, 174, 244],   // 14 score stick accent blue
    [24, 30, 42],     // 15 pit recess interior
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Table thick rounded-square black outer chassis seen slightly from oblique overhead!
    for (let y = 10; y <= 63; y++) {
      for (let x = 10; x <= 63; x++) {
        // Clip 4 rounded corners cleanly
        const cx = x < 15 ? 15 - x : (x > 58 ? x - 58 : 0);
        const cy = y < 15 ? 15 - y : (y > 58 ? y - 58 : 0);
        if (cx * cx + cy * cy > 25) continue;
        let c = 3;
        if (y >= 59) c = 2; // slight bottom cabinet bevel lip
        else if (y <= 12 || x <= 12) c = 4;
        else if (x >= 61) c = 2;
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Inner lush emerald-green square playing felt!
    rect(main, 16, 16, 57, 57, 1);
    for (let y = 17; y <= 56; y++) {
      for (let x = 17; x <= 56; x++) {
        let c = 6;
        if (y < 20 || x < 20) c = 5;
        else if (y > 53 || x > 53) c = 7;
        px(main, x, y, c);
      }
    }

    // 4 recessed point-stick trays embedded along the outer black rails!
    rect(main, 26, 12, 47, 14, 15);
    rect(main, 26, 59, 47, 61, 15);
    rect(main, 12, 26, 14, 47, 15);
    rect(main, 59, 26, 61, 47, 15);
    // Colorful tiny point-stick dots inside trays
    rect(main, 28, 13, 33, 13, 10); rect(main, 36, 13, 40, 13, 12); rect(main, 42, 13, 45, 13, 13);
    rect(main, 28, 60, 33, 60, 10); rect(main, 36, 60, 40, 60, 14); rect(main, 42, 60, 45, 60, 12);
    rect(main, 13, 28, 13, 33, 10); rect(main, 13, 36, 13, 40, 13); rect(main, 13, 42, 13, 45, 12);
    rect(main, 60, 28, 60, 33, 10); rect(main, 60, 36, 60, 40, 14); rect(main, 60, 42, 60, 45, 13);

    // Center automatic lift cycle: hatch sinks open -> 4 white mahjong walls rise up -> hatch closes flat!
    let lidOpen = 0, wallLift = 0;
    if (t >= 6 && t <= 12) {
      lidOpen = (t - 6) / 6;
    } else if (t > 12 && t <= 28) {
      lidOpen = 1;
      if (t <= 18) wallLift = (t - 12) / 6;
      else if (t <= 23) wallLift = 1;
      else wallLift = 1 - (t - 23) / 5;
    } else if (t > 28 && t <= 34) {
      lidOpen = 1 - (t - 28) / 6;
    }

    // Center square automatic elevator hatch panel
    rect(main, 29, 29, 44, 44, 1);
    if (lidOpen > 0.2) {
      rect(main, 30, 30, 43, 43, 15);
      const shrink = Math.round(lidOpen * 3);
      rect(main, 30 + shrink, 30 + shrink, 43 - shrink, 43 - shrink, 2);
      px(main, 36, 36, 4); px(main, 37, 36, 4);
    } else {
      rect(main, 30, 30, 43, 43, 3);
      rect(main, 31, 31, 42, 42, 2);
      rect(main, 35, 35, 38, 38, 4);
      px(main, 36, 36, 12);
    }

    // Rising crisp white ivory mahjong tile walls along all 4 sides!
    if (wallLift > 0.05) {
      const h = Math.max(1, Math.round(wallLift * 4));
      // Top horizontal wall (6 tiles)
      for (let i = 0; i < 6; i++) {
        const tx = 25 + i * 4;
        rect(main, tx, 23 - h, tx + 2, 24, 11); // green tile back top
        rect(main, tx, 25 - h + 1, tx + 2, 26, 9); // crisp ivory side face
        px(main, tx + 3, 24 - h, 1);
      }
      // Bottom horizontal wall (6 tiles)
      for (let i = 0; i < 6; i++) {
        const tx = 25 + i * 4;
        rect(main, tx, 49 - h, tx + 2, 50, 11);
        rect(main, tx, 51 - h + 1, tx + 2, 52, 9);
        px(main, tx + 3, 50 - h, 1);
      }
      // Left vertical wall
      for (let i = 0; i < 5; i++) {
        const ty = 26 + i * 4;
        rect(main, 21, ty - h, 24, ty + 2 - h, 11);
        rect(main, 21, ty + 3 - h, 24, ty + 3, 8);
      }
      // Right vertical wall
      for (let i = 0; i < 5; i++) {
        const ty = 26 + i * 4;
        rect(main, 49, ty - h, 52, ty + 2 - h, 11);
        rect(main, 49, ty + 3 - h, 52, ty + 3, 8);
      }
      // Crisp shine gleam passing over risen tiles!
      if (wallLift > 0.85) {
        px(main, 26 + ((t * 3) % 20), 23 - h, 10);
        px(main, 48 - ((t * 3) % 20), 49 - h, 10);
      }
    }

    flush();
    return canvas;
  };
})();
return automahjong_16bit;
},
function(){
const blocktower_16bit = (() => {
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 22, 34],     // 1 outline
    [118, 72, 34],    // 2 wood deep (right side)
    [172, 114, 56],   // 3 wood mid (front face)
    [222, 166, 96],   // 4 wood light (top face)
    [248, 212, 146],  // 5 wood highlight edge
    [48, 32, 38],     // 6 hollow slot shadow
    [146, 92, 42],    // 7 wood grain line
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function poly(buf, pts, c) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = Math.floor(p[1]);
      if (p[1] > maxY) maxY = Math.ceil(p[1]);
    }
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) px(buf, x, y, c);
      }
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawBlock(x0, y0, w, h, d, altShift) {
    // 3/4 oblique chunky rectangular wooden block!
    const x1 = x0 + w, y1 = y0 + h;
    const dx = d, dy = -Math.round(d * 0.45);
    // Top face
    poly(tmp, [[x0, y0], [x1, y0], [x1 + dx, y0 + dy], [x0 + dx, y0 + dy]], 4);
    // Right side face
    poly(tmp, [[x1, y0], [x1 + dx, y0 + dy], [x1 + dx, y1 + dy], [x1, y1]], 2);
    // Front face
    poly(tmp, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 3);
    commitOutline();
    // Subtle wood grain & top edge highlight
    for (let x = x0 + 1; x < x1; x++) px(main, x, y0, 5);
    if (altShift && w > 8) {
      for (let x = x0 + 2; x < x1 - 2; x += 4) px(main, x, y0 + 2, 7);
    }
    // Crisp dark internal edge separating front & right faces
    for (let y = y0; y <= y1; y++) px(main, x1, y, 1);
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Pull out middle right block (layer index 4), subtle tension wobble above it, slide smoothly back!
    let pull = 0, wobble = 0;
    if (t >= 6 && t <= 22) {
      const u = (t - 6) / 16;
      pull = Math.round(u * u * (3 - 2 * u) * 14);
      if (u > 0.35) wobble = Math.round(Math.sin((t - 6) * 1.4) * 0.7);
    } else if (t > 22 && t <= 29) {
      pull = 14;
      wobble = Math.round(Math.sin((t - 22) * 1.6) * 1.0);
    } else if (t > 29 && t <= 42) {
      const u = (t - 29) / 13;
      pull = Math.round((1 - u * u * (3 - 2 * u)) * 14);
    }

    const baseX = 20;
    const baseY = 59;
    const layerH = 5;
    const layers = 9; // 9 crisp alternating layers = tall iconic balance tower!

    for (let L = 0; L < layers; L++) {
      const sw = (L > 4) ? wobble : 0;
      const y0 = baseY - L * layerH;
      const even = (L % 2 === 0);
      if (even) {
        // 3 blocks running front-to-back (3 vertical ends visible side-by-side in front!)
        for (let i = 0; i < 3; i++) {
          const bx = baseX + i * 9 + sw;
          if (L === 4 && i === 2) {
            // Pull right-side block cleanly outward to the right!
            drawBlock(bx + pull, y0, 8, layerH, 9, false);
          } else {
            drawBlock(bx, y0, 8, layerH, 9, false);
          }
        }
      } else {
        // 3 blocks stacked left-to-right (front long side faces viewer!)
        for (let i = 2; i >= 0; i--) {
          const ox = i * 3;
          const oy = -Math.round(i * 1.3);
          drawBlock(baseX + ox + sw, y0 + oy, 26, layerH, 3, true);
        }
      }
    }

    // Subtle dark hollow shadow revealed where block 4-2 pulled out!
    if (pull > 2) {
      const yGap = baseY - 4 * layerH;
      for (let y = yGap + 1; y <= yGap + layerH - 1; y++) {
        for (let x = baseX + 18; x <= Math.min(baseX + 26, baseX + 17 + pull); x++) {
          if (main[y * S + x] === 0) px(main, x, y, 6);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return blocktower_16bit;
},
function(){
const backgammon_16bit = (() => {
  const S = 74;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [30, 18, 34],     // 1 outline
    [82, 42, 22],     // 2 dark wood case deep
    [134, 74, 36],    // 3 dark wood case mid
    [186, 114, 58],   // 4 wood rim highlight
    [224, 206, 174],  // 5 cream board shade
    [248, 236, 210],  // 6 cream board mid
    [164, 30, 42],    // 7 red triangle deep
    [214, 56, 62],    // 8 red triangle mid
    [194, 152, 54],   // 9 brass hinge
    [248, 216, 110],  // 10 brass light
    [40, 42, 56],     // 11 black checker deep
    [76, 80, 102],    // 12 black checker highlight
    [206, 198, 184],  // 13 white checker shade
    [255, 253, 246],  // 14 white checker highlight
    [176, 146, 104],  // 15 warm tan alt triangle
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function rect(buf, x0, y0, x1, y1, c) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) px(buf, x, y, c);
    }
  }

  function poly(buf, pts, c) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = Math.floor(p[1]);
      if (p[1] > maxY) maxY = Math.ceil(p[1]);
    }
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.floor(xs[i]); x <= Math.ceil(xs[i + 1]); x++) px(buf, x, y, c);
      }
    }
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawChecker(cx, cy, isWhite, elevated = false) {
    const ix = Math.round(cx), iy = Math.round(cy);
    if (!elevated) {
      px(main, ix - 1, iy + 2, 1); px(main, ix, iy + 2, 1); px(main, ix + 1, iy + 2, 1);
    }
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 6) continue;
        let c;
        if (d > 4) {
          c = 1; // crisp dark ring around every checker so white ones pop sharply!
        } else {
          c = isWhite ? (dx + dy > 1 ? 13 : 14) : (dx + dy < 0 ? 12 : 11);
        }
        if (elevated) px(tmp, ix + dx, iy + dy, c);
        else px(main, ix + dx, iy + dy, c);
      }
    }
    if (elevated) commitOutline();
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Open rich walnut wooden backgammon case in high 3/4 view!
    rect(tmp, 8, 17, 65, 57, 3);
    commitOutline();
    rect(main, 9, 18, 64, 19, 4);
    rect(main, 9, 53, 64, 56, 2); // thick lower wooden case edge

    // Left & right recessed cream playing boards separated by center wooden hinge bar!
    rect(main, 12, 21, 34, 50, 6);
    rect(main, 39, 21, 61, 50, 6);
    rect(main, 12, 21, 34, 22, 5);
    rect(main, 39, 21, 61, 22, 5);
    // Center walnut hinge divider + 2 shiny brass hinges
    rect(main, 35, 19, 38, 52, 2);
    rect(main, 35, 19, 36, 52, 3);
    rect(main, 35, 25, 38, 28, 10);
    rect(main, 35, 43, 38, 46, 10);
    px(main, 38, 26, 9); px(main, 38, 44, 9);

    // Crisp alternating red & warm tan/cream long triangular points (6 left + 6 right, top & bottom)!
    function drawPoints(xStart) {
      for (let i = 0; i < 6; i++) {
        const x0 = xStart + i * 3.7;
        const x1 = x0 + 3.5;
        const xm = (x0 + x1) * 0.5;
        const redTop = i % 2 === 0;
        poly(main, [[x0, 21], [x1, 21], [xm, 33]], redTop ? 8 : 15);
        poly(main, [[x0, 50], [x1, 50], [xm, 38]], redTop ? 15 : 8);
      }
    }
    drawPoints(12.2);
    drawPoints(39.2);

    // Static checker stacks seated nicely on triangles
    const whites = [
      [14, 23], [14, 27], [41, 48], [41, 44], [52, 48], [56, 23]
    ];
    const blacks = [
      [14, 48], [14, 44], [25, 23], [29, 23], [41, 23], [59, 48], [59, 44]
    ];
    for (const [x, y] of whites) drawChecker(x, y, true, false);
    for (const [x, y] of blacks) drawChecker(x, y, false, false);

    // Animated hopping white checker arcing from front-left-right point across to opposite top triangle!
    let mx = 48, my = 48, arcH = 0;
    if (t <= 16) {
      const u = t / 16;
      mx = 48 - u * 16;
      my = 48 - u * 25;
      arcH = Math.sin(u * Math.PI) * 9;
    } else if (t <= 24) {
      mx = 32; my = 23; arcH = 0;
    } else if (t <= 40) {
      const u = (t - 24) / 16;
      mx = 32 + u * 16;
      my = 23 + u * 25;
      arcH = Math.sin(u * Math.PI) * 9;
    }
    // Moving grounded drop shadow while hopping!
    if (arcH > 0.5) {
      for (let dx = -2; dx <= 2; dx++) px(main, Math.round(mx) + dx, Math.round(my) + 2, 5);
    }
    drawChecker(mx, my - arcH, true, arcH > 1.0);

    flush();
    return canvas;
  };
})();
return backgammon_16bit;
},
function(){
const mancalaboard_16bit = (() => {
  const S = 74;
  const N = 44;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 20, 34],     // 1 outline
    [118, 68, 32],    // 2 wood deep (side lip)
    [176, 114, 54],   // 3 wood mid
    [224, 166, 94],   // 4 wood light
    [248, 212, 146],  // 5 wood highlight
    [82, 46, 22],     // 6 recessed cup deep shadow
    [142, 86, 42],    // 7 recessed cup bottom
    [42, 126, 232],   // 8 blue glass stone
    [146, 216, 255],  // 9 blue stone light
    [226, 48, 58],    // 10 red glass stone
    [255, 138, 134],  // 11 red stone light
    [46, 178, 102],   // 12 green glass stone
    [248, 204, 54],   // 13 amber glass stone
    [255, 255, 255],  // 14 pure white specular
  ];

  const main = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);

  function px(buf, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    buf[iy * S + ix] = c;
  }

  function commitOutline() {
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) main[i] = 1;
      }
    }
    for (let i = 0; i < S * S; i++) {
      if (tmp[i]) main[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawGem(cx, cy, baseC, lightC, elevated = false) {
    const ix = Math.round(cx), iy = Math.round(cy);
    const target = elevated ? tmp : main;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy > 4) continue;
        let c = baseC;
        if (dx === -1 && dy === -1) c = 14;
        else if (dx + dy < 0) c = lightC;
        px(target, ix + dx, iy + dy, c);
      }
    }
    if (elevated) commitOutline();
  }

  function flush() {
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    main.fill(0);
    tmp.fill(0);

    // Wide rounded horizontal honey-oak mancala board (3/4 oblique height!)
    for (let y = 21; y <= 52; y++) {
      for (let x = 7; x <= 66; x++) {
        const cx = x < 14 ? 14 - x : (x > 59 ? x - 59 : 0);
        const cy = y < 28 ? 28 - y : (y > 45 ? y - 45 : 0);
        if (cx * cx + cy * cy > 49) continue;
        let c = 3;
        if (y >= 47) c = 2; // thick bottom wooden lip
        else if (y <= 23 || x <= 10) c = 5;
        else if (y <= 27) c = 4;
        px(tmp, x, y, c);
      }
    }
    commitOutline();

    // Subtle wood grain line across board center spine
    for (let x = 18; x <= 55; x++) px(main, x, 35, x % 3 === 0 ? 4 : 2);

    // 2 large oval store pits on left & right ends
    for (const sx of [13, 60]) {
      for (let y = 26; y <= 44; y++) {
        for (let x = sx - 4; x <= sx + 4; x++) {
          const d = Math.hypot((x - sx) / 3.8, (y - 35) / 8.8);
          if (d <= 1.0) px(main, x, y, (d > 0.72 && y < 35) ? 6 : 7);
        }
      }
    }

    // 2 rows x 6 round carved cups (12 pits total!)
    const pitXs = [22, 27.5, 33, 38.5, 44, 49.5];
    const pitYs = [30, 40];
    for (const py of pitYs) {
      for (const px0 of pitXs) {
        const cx = Math.round(px0);
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const d = Math.hypot(dx / 2.2, dy / 2.8);
            if (d <= 1.0) px(main, cx + dx, py + dy, dy < 0 ? 6 : 7);
          }
        }
      }
    }

    // Colorful glossy glass gems resting inside the stores & cups!
    drawGem(13, 32, 8, 9); drawGem(13, 38, 12, 12);
    drawGem(60, 33, 10, 11); drawGem(60, 39, 13, 13);
    drawGem(22, 30, 12, 12); drawGem(28, 30, 13, 13);
    drawGem(39, 30, 8, 9); drawGem(44, 30, 10, 11); drawGem(50, 30, 13, 13);
    drawGem(22, 40, 10, 11); drawGem(28, 40, 12, 12);
    drawGem(33, 40, 8, 9); drawGem(44, 40, 13, 13); drawGem(50, 40, 12, 12);

    // Hopping animated blue & red glass stones moving gracefully between neighboring cups!
    let bx = 33, by = 30, bh = 0;
    if (t <= 14) {
      const u = t / 14;
      bx = 33 + u * 5.5;
      bh = Math.sin(u * Math.PI) * 8;
    } else if (t <= 22) {
      bx = 38.5; bh = 0;
    } else if (t <= 36) {
      const u = (t - 22) / 14;
      bx = 38.5 - u * 5.5;
      bh = Math.sin(u * Math.PI) * 8;
    }
    drawGem(bx, by - bh, 8, 9, bh > 1.0);

    let rx = 38.5, ry = 40, rh = 0;
    if (t >= 8 && t <= 22) {
      const u = (t - 8) / 14;
      rx = 38.5 + u * 5.5;
      rh = Math.sin(u * Math.PI) * 7.5;
    } else if (t > 22 && t <= 30) {
      rx = 44; rh = 0;
    } else if (t > 30) {
      const u = (t - 30) / 13;
      rx = 44 - u * 5.5;
      rh = Math.sin(u * Math.PI) * 7.5;
    }
    drawGem(rx, ry - rh, 10, 11, rh > 1.0);

    flush();
    return canvas;
  };
})();
return mancalaboard_16bit;
}
]);
