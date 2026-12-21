window.pixelBatch("2891-16bit",[
function(){
const capsuletoy_16bit = (() => {
  // カプセルトイ　12fps・48コマ
  const S = 64, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 26, 48],     // 1: dark indigo outline
    // Sky-blue opaque bottom capsule half
    [16, 86, 152],    // 2: blue deep shadow
    [36, 156, 228],   // 3: blue vivid mid
    [102, 212, 255],  // 4: blue bright highlight
    // Clear transparent upper capsule half (opaque ice-blue shell!)
    [98, 140, 184],   // 5: clear dome shadow rim
    [158, 206, 240],  // 6: clear dome mid cyan
    [214, 242, 255],  // 7: clear dome bright ice
    [255, 255, 255],  // 8: pure white plastic gloss
    // Cute yellow star toy inside capsule!
    [176, 98, 14],    // 9: star deep amber shadow
    [244, 186, 30],   // 10: star mid gold
    [255, 232, 88],   // 11: star vivid yellow
    [255, 250, 178],  // 12: star pale highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function starCheck(px, py, rOut, rIn) {
    const a = Math.atan2(py, px) + Math.PI / 2;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg / 2) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg / 2) * rIn, p2y = Math.sin(seg / 2) * rIn;
    const d = Math.hypot(px, py);
    return (Math.cos(t) * d - p1x) * (p2y - p1y) - (Math.sin(t) * d - p1y) * (p2x - p1x) < 0;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Playful roly-poly wobble left/right + upper clear cap popping slightly up!
    const rock = Math.sin(ph) * 0.17;
    const capLift = Math.max(0, Math.sin(ph * 1 + 0.65)) * 7.0;
    const ca = Math.cos(rock), sa = Math.sin(rock);
    const cx = 31.5, cy = 35.0;
    const R = 21.5;

    function rot(lx, ly) {
      return [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];
    }

    // 1. Inside cavity & yellow 5-point star toy peeking clearly out when cap lifts!
    // Dark inner rim of bottom blue bowl
    for (let ly = -4; ly <= 4; ly += 0.5) {
      for (let lx = -R + 1.5; lx <= R - 1.5; lx += 0.5) {
        if ((lx * lx) / ((R - 1.5) * (R - 1.5)) + (ly * ly) / 22 <= 1.0) {
          const [px, py] = rot(lx, ly);
          setPx(px, py, ly < 0 ? 2 : 3);
        }
      }
    }

    // 2. Bottom opaque sky-blue plastic hemisphere
    for (let ly = 0; ly <= R + 1; ly += 0.5) {
      for (let lx = -R - 1; lx <= R + 1; lx += 0.5) {
        const d = Math.hypot(lx, ly);
        if (d > R) continue;
        const [px, py] = rot(lx, ly);
        const nx = lx / R, ny = ly / R;
        let c = 3;
        if (ly < 2.2) c = nx < 0.2 ? 4 : 2; // snap-fit rim ridge
        else if (ny > 0.62 || nx > 0.42) c = 2;
        else if (nx < -0.25 && ny < 0.55) c = 4;
        // Curved glossy highlight stripe on bottom-left plastic dome
        if (Math.hypot((nx + 0.48) * 1.15, (ny - 0.34) * 1.45) < 0.16) c = 8;
        setPx(px, py, c);
      }
    }

    // Cute yellow 5-point star toy nestled clearly inside upper clear dome!
    const starLy = -8.5 - capLift * 0.30;
    for (let dy = -12; dy <= 12; dy += 0.5) {
      for (let dx = -12; dx <= 12; dx += 0.5) {
        if (starCheck(dx, dy, 10.6, 4.7)) {
          const [px, py] = rot(dx, starLy + dy);
          let c = 11;
          if (dy > 3.0 || dx > 3.5) c = 9;
          else if (dx > 0.8 || dy > 0.8) c = 10;
          else if (dx + dy < -3.0) c = 12;
          setPx(px, py, c);
        }
      }
    }
    // Crisp star dark inner outline pixels
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        if (!starCheck(dx, dy, 10.6, 4.7) && starCheck(dx, dy, 11.8, 5.6)) {
          const [px, py] = rot(dx, starLy + dy);
          setPx(px, py, 1);
        }
      }
    }

    // 4. Upper clear transparent plastic hemisphere lid (thinner rim so yellow star shines vividly!)
    for (let ly = -R - 1; ly <= 1.0; ly += 0.5) {
      for (let lx = -R - 1; lx <= R + 1; lx += 0.5) {
        const d = Math.hypot(lx, ly);
        if (d > R) continue;
        const [px, py] = rot(lx, ly - capLift);
        const nx = lx / R, ny = ly / R;
        const onShellRim = d > R - 1.9 || (ly > -1.4 && d > R - 5.5);
        const onSpecArc = Math.hypot((nx + 0.48) * 1.25, (ny + 0.46) * 1.9) < 0.19;
        const onSpecDot = Math.hypot(nx + 0.18, ny + 0.72) < 0.08;
        const onDiagSheen = Math.abs(nx * 0.72 + ny * 0.68 + 0.25) < 0.06;

        if (onSpecArc || onSpecDot) {
          setPx(px, py, 8);
        } else if (onShellRim) {
          let c = 6;
          if (ny < -0.55 || nx < -0.65) c = 7;
          else if (nx > 0.55 || ly > -0.8) c = 5;
          setPx(px, py, c);
        } else if (onDiagSheen && !starCheck(lx, ly - starLy, 10.8, 4.8)) {
          if (((Math.round(lx) + Math.round(ly)) & 1) === 0) setPx(px, py, 7);
        }
      }
    }

    // Crisp 4-connected dark indigo outline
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
return capsuletoy_16bit;
},
function(){
const woodenblocks_16bit = (() => {
  // 積み木　12fps・48コマ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 22, 30],     // 1: dark warm plum outline
    // Blue wooden cube (bottom tier)
    [20, 68, 148],    // 2: blue shadow side
    [42, 134, 228],   // 3: blue front face
    [118, 200, 255],  // 4: blue top lit bevel
    // Yellow wooden rectangular cuboid (middle tier)
    [172, 106, 14],   // 5: yellow shadow side
    [244, 192, 34],   // 6: yellow front face
    [255, 236, 122],  // 7: yellow top lit bevel
    // Red wooden triangular prism (top tier)
    [136, 20, 36],    // 8: red shadow side
    [222, 44, 54],    // 9: red front face
    [255, 118, 112],  // 10: red lit edge bevel
    [255, 248, 236],  // 11: tiny painted wood corner specular
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x) + 2, iy = Math.round(y) + 2;
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawBox(xL, xR, yT, yB, dxS, dyS, cDk, cMd, cLt) {
    // Top face trapezoid
    for (let d = 0; d <= dxS; d++) {
      const sy = yT + Math.round((d / dxS) * dyS);
      for (let x = xL + d; x <= xR + d; x++) {
        let c = cLt;
        if (d === dxS || d === 0) c = cLt;
        if (x === xL + d && d === 0) c = 11;
        setPx(x, sy, c);
      }
    }
    // Right perspective side panel
    for (let y = yT; y <= yB; y++) {
      for (let d = 1; d <= dxS; d++) {
        const sy = y + Math.round((d / dxS) * dyS);
        let c = cDk;
        if (d === 1) c = 1;
        setPx(xR + d, sy, c);
      }
    }
    // Front face painted wood block
    for (let y = yT; y <= yB; y++) {
      for (let x = xL; x <= xR; x++) {
        let c = cMd;
        if (y === yT || x === xL) c = cLt;
        else if (y === yB || x === xR) c = cDk;
        // Subtle painted wood edge grain touch
        if (y === yT + 4 && x > xL + 4 && x < xR - 4 && (x % 3 !== 0)) c = cLt;
        if (y === yT && x === xL) c = 11;
        setPx(x, y, c);
      }
    }
    // Crisp dark horizontal divider under top edge
    for (let x = xL; x <= xR; x++) setPx(x, yT, 1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Top red triangular block hops cheerfully up and settles gently back!
    const hopRaw = Math.sin(ph - 0.15);
    const hop = hopRaw > 0.25 ? Math.pow((hopRaw - 0.25) / 0.75, 0.85) * 9.0 : 0;
    const tilt = hop > 0.5 ? Math.sin(ph * 2) * 0.08 : 0;

    // 1. Bottom tier: BLUE wooden cube!
    drawBox(18, 39, 41, 57, 7, -4, 2, 3, 4);

    // 2. Middle tier: YELLOW wooden rectangular block (wider!)
    drawBox(10, 48, 29, 41, 7, -4, 5, 6, 7);

    // 3. Top tier: RED wooden triangular prism hopping playfully upward!
    const baseLeftX = 16, baseRightX = 43, baseY = 29 - hop;
    const peakX = 29.5 + tilt * 12.0;
    const peakY = 12 - hop;
    const dxS = 7, dyS = -4;

    // Right shaded sloping roof face of triangular prism
    for (let s = 0; s <= 100; s++) {
      const u = s / 100;
      const fx = peakX + (baseRightX - peakX) * u;
      const fy = peakY + (baseY - peakY) * u;
      for (let d = 1; d <= dxS; d++) {
        const px = fx + d;
        const py = fy + (d / dxS) * dyS;
        setPx(px, py, d === 1 ? 1 : 8);
      }
    }
    // Front bright red painted triangle face
    const hSteps = Math.max(1, Math.ceil(baseY - peakY));
    for (let j = 0; j <= hSteps; j++) {
      const v = j / hSteps;
      const y = peakY + j;
      const x0 = peakX + (baseLeftX - peakX) * v;
      const x1 = peakX + (baseRightX - peakX) * v;
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        let c = 9;
        if (x <= x0 + 1.5 || j <= 1) c = 10;
        else if (x >= x1 - 1.5 || j >= hSteps - 1) c = 8;
        if (j === 0 && Math.abs(x - peakX) < 1.2) c = 11;
        setPx(x, y, c);
      }
    }
    // Crisp dark base line separating red triangle from yellow block
    if (hop < 0.8) {
      for (let x = baseLeftX; x <= baseRightX; x++) setPx(x, baseY, 1);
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
return woodenblocks_16bit;
},
function(){
const rccar_16bit = (() => {
  // ラジコンカー　12fps・48コマ
  const S = 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 18, 26],     // 1: dark plum-charcoal outline
    // Red sporty RC car plastic shell
    [126, 16, 34],    // 2: red deep shadow
    [214, 34, 48],    // 3: red vivid mid
    [252, 86, 82],    // 4: red bright highlight
    [255, 250, 240],  // 5: white racing stripe / shine
    // Dark tinted canopy windshield
    [28, 48, 86],     // 6: canopy deep navy
    [56, 118, 186],   // 7: canopy mid blue
    [142, 208, 255],  // 8: canopy glossy glint
    // Thick chunky black knobby tires & silver wheel rims
    [34, 36, 48],     // 9: tire dark rubber
    [60, 64, 82],     // 10: tire tread highlight
    [168, 184, 208],  // 11: wheel rim silver
    [255, 214, 66],   // 12: headlight yellow & antenna tip
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawWheel(cx, cy, R, rot) {
    // Knobby tire treads rotating smoothly around rim!
    for (let dy = -R - 1; dy <= R + 1; dy += 0.5) {
      for (let dx = -R - 1; dx <= R + 1; dx += 0.5) {
        const d = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const tread = Math.sin(ang * 8.0 - rot) > 0.35 ? 0.9 : 0;
        if (d <= R + tread) {
          let c = 9;
          if (d < R * 0.48) {
            // Spinning metallic silver alloy spokes!
            const spoke = Math.sin(ang * 4.0 - rot);
            c = d < R * 0.18 ? 1 : (spoke > 0.1 ? 5 : 11);
          } else if (d < R * 0.56) {
            c = 1;
          } else if (dy < -R * 0.3 && tread > 0) {
            c = 10;
          } else if (dy > R * 0.35) {
            c = 9;
          } else {
            c = tread > 0 ? 10 : 9;
          }
          setPx(cx + dx, cy + dy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Brisk bumpy RC bounce + fast forward wheel spin + whip antenna flexing backward!
    const bounce = Math.abs(Math.sin(ph * 4)) * -2.2;
    const rot = (t / N) * TAU * 4.0;
    const bend = 10.5 + Math.sin(ph * 4 - 0.6) * 3.8;
    const bodyY = bounce;

    // 1. Long slender flexible whip antenna bending backward from car roof!
    const antBaseX = 29.0, antBaseY = 30.0 + bodyY;
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const ax = antBaseX - u * u * bend;
      const ay = antBaseY - u * 23.0;
      setPx(ax, ay, 11);
      setPx(ax + 1, ay, 10);
    }
    // Cute round red/yellow antenna safety ball tip
    const tipX = antBaseX - bend;
    const tipY = antBaseY - 23.0;
    for (let dy = -1.6; dy <= 1.6; dy += 0.5) {
      for (let dx = -1.6; dx <= 1.6; dx += 0.5) {
        if (dx * dx + dy * dy <= 2.4) setPx(tipX + dx, tipY + dy, dx + dy < 0 ? 12 : 3);
      }
    }

    // 2. Rear chunky sporty black spoiler wing (left-back)
    for (let j = 0; j <= 5; j++) {
      setPx(12 + j * 0.3, 33 + bodyY + j, 9);
      setPx(13 + j * 0.3, 33 + bodyY + j, 10);
    }
    for (let x = 7; x <= 17; x++) {
      setPx(x, 31 + bodyY, 4);
      setPx(x, 32 + bodyY, 3);
      setPx(x, 33 + bodyY, 2);
    }

    // 3. Glossy red aerodynamic sporty RC car chassis (facing right!)
    // Rounded cabin cockpit roof + sloped tinted windshield
    for (let y = 29; y <= 40; y++) {
      const u = (y - 29) / 11;
      const xL = 17.0 - u * 4.0;
      const xR = 39.0 + u * 11.0;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        let c = 3;
        if (y <= 31) c = 4;
        else if (x > 33 && y >= 31 && y <= 38) {
          // Dark tinted canopy windshield sloping forward-right
          c = (x > 35 && y < 35) ? 8 : (y < 36 ? 7 : 6);
        } else if (x > 21 && x < 31 && y >= 32 && y <= 37) {
          // Side glazing
          c = y < 34 ? 8 : 6;
        }
        setPx(x, y + bodyY, c);
      }
    }
    // Lower sculpted muscular bumper & nose hood body
    for (let y = 38; y <= 49; y++) {
      const u = (y - 38) / 11;
      const xL = 8.0 + (u > 0.7 ? 2.0 : 0);
      const xR = 61.0 - Math.pow(u, 2.0) * 3.5;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        let c = 3;
        if (y <= 40 && x > 38) c = 4; // bright glossy hood curve
        else if (y >= 46) c = 2;
        else if (y === 42 || y === 43) c = 5; // bold white racing side stripe!
        if (x > 57 && y >= 41 && y <= 45) c = 12; // bright headlight!
        if (x >= 59 && y >= 46) c = 9; // chunky front rubber bumper!
        setPx(x, y + bodyY, c);
      }
    }
    // Cut dark recessed wheel arches framing the oversized chunky RC tires
    for (const wx of [20, 49]) {
      for (let dy = -9.5; dy <= 2; dy += 0.5) {
        for (let dx = -9.5; dx <= 9.5; dx += 0.5) {
          if (Math.hypot(dx, dy) <= 9.6) {
            if (Math.floor(49 + bodyY + dy) <= 49 + bodyY) {
              setPx(wx + dx, 49 + bodyY + dy, 1);
            }
          }
        }
      }
    }

    // 4. Two thick chunky knobby spinning black RC tires!
    drawWheel(20.0, 50.0, 8.2, rot);
    drawWheel(49.0, 50.0, 8.2, rot);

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
return rccar_16bit;
},
function(){
const slimejar_16bit = (() => {
  // スライム壺　12fps・48コマ
  const S = 64, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 32, 26],     // 1: dark forest-indigo outline
    // Clear transparent plastic jar (cool blue-white glass tones)
    [106, 146, 188],  // 2: jar rim shadow
    [168, 212, 244],  // 3: jar mid ice blue
    [222, 244, 255],  // 4: jar bright rim
    [255, 255, 255],  // 5: pure white plastic shine / bubble glint
    // Jiggly lime-green glossy slime!
    [42, 126, 22],    // 6: slime deep green shadow
    [96, 206, 40],    // 7: slime vivid lime mid
    [168, 244, 78],   // 8: slime bright jelly highlight
    [228, 255, 168],  // 9: slime pale wet sheen
    // White-mint screw-on lid (shaded cool blue-gray)
    [156, 178, 202],  // 10: lid cool shadow
    [214, 228, 244],  // 11: lid mid
    [244, 250, 255],  // 12: lid highlight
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

    // Lid lifts up slightly while lime-green slime puffs & jiggles happily upward!
    const raw = Math.sin(ph + 1.15);
    const open = Math.max(0, raw) * 8.5;
    const jiggle = Math.sin(ph * 3) * (0.6 + open * 0.12);
    const cx = 31.5;

    // 1. Rear rim of clear jar mouth
    for (let x = 15; x <= 48; x++) {
      const nx = (x - cx) / 16.5;
      const dy = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * -3.2);
      setPx(x, 26 + dy, 2);
      setPx(x, 27 + dy, 3);
    }

    // 2. Plump bulging lime-green jelly slime inside & puffing over mouth!
    const domeH = 4.0 + open * 0.88 + jiggle * 0.6;
    const slimeW = 18.2 - open * 0.15;
    for (let y = Math.floor(25 - domeH); y <= 55; y++) {
      for (let x = Math.floor(cx - slimeW); x <= Math.ceil(cx + slimeW); x++) {
        const nx = (x - cx) / slimeW;
        if (Math.abs(nx) > 1.0) continue;
        // Bottom jar contour
        const botCurve = 53.0 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 2.8;
        if (y > botCurve) continue;
        // Top jiggly swelling slime dome!
        const wobble = Math.sin(nx * 5.0 + ph * 2.0) * (open * 0.12);
        const topCurve = 26.5 - Math.sqrt(Math.max(0, 1 - nx * nx)) * domeH + wobble;
        if (y < topCurve) continue;

        let c = 7;
        const v = (y - topCurve) / Math.max(1, botCurve - topCurve);
        if (y > 49 || nx > 0.56) c = 6;
        else if (v < 0.24 && nx < 0.2) c = 8;
        else if (nx < -0.25 && y < 44) c = 8;
        // Cute wet glossy specular patch on top-left puffing slime dome
        if (y < 29 && Math.hypot((nx + 0.36) * 1.1, (y - (topCurve + 3.2)) * 0.7) < 0.28) c = 9;
        if (y < 26 && Math.hypot((nx + 0.38) * 1.4, (y - (topCurve + 2.5)) * 1.0) < 0.18) c = 5;

        // Cute floating tiny glossy bubbles suspended inside slime!
        const bubbles = [
          [-0.45, 38 + Math.sin(ph) * 1.2, 1.8],
          [0.32, 43 - Math.sin(ph) * 1.0, 2.2],
          [0.08, 31 - open * 0.25, 1.5],
        ];
        for (const [bx, by, br] of bubbles) {
          const bd = Math.hypot((nx - bx) * 16, y - by);
          if (bd <= br) c = bd < br * 0.65 && y < by ? 5 : 9;
        }
        setPx(x, y, c);
      }
    }

    // 3. Clear plastic cylindrical jar shell edge highlights overlaid around slime!
    for (let y = 26; y <= 55; y++) {
      const v = (y - 26) / 29;
      const hw = 18.8 + (v < 0.12 ? (0.12 - v) * 8.0 : 0);
      // Thick clear outer jar side glass wall
      setPx(cx - hw, y, 4);
      setPx(cx - hw + 1, y, 3);
      setPx(cx + hw - 1, y, 3);
      setPx(cx + hw, y, 2);
      // Crisp curved vertical glass reflection stripe down front-left
      if (y > 29 && y < 51) {
        setPx(cx - 11.5, y, 5);
        setPx(cx - 10.5, y, 4);
        setPx(cx + 12.5, y, 4);
      }
    }
    // Thick clear rounded bottom glass base ring
    for (let x = 13; x <= 50; x++) {
      const nx = (x - cx) / 18.5;
      if (Math.abs(nx) <= 1.0) {
        const dy = Math.round(Math.sqrt(1 - nx * nx) * 3.0);
        setPx(x, 53 + dy, 3);
        setPx(x, 54 + dy, 2);
      }
    }
    // Front curved rim lip at jar neck
    for (let x = 13; x <= 50; x++) {
      const nx = (x - cx) / 18.5;
      if (Math.abs(nx) <= 1.0) {
        const dy = Math.round(Math.sqrt(1 - nx * nx) * 2.8);
        setPx(x, 26 + dy, 4);
        setPx(x, 27 + dy, 3);
      }
    }

    // 4. Rounded screw-on white-cool lid lifting gently upward!
    const ly = -open * 1.15 - 6.0;
    const lidTilt = Math.sin(ph + 0.45) > 0 ? Math.sin(ph * 2) * 0.08 : 0;
    const ca = Math.cos(lidTilt), sa = Math.sin(lidTilt);
    for (let j = -4; j <= 4; j += 0.5) {
      for (let i = -18.5; i <= 18.5; i += 0.5) {
        const nx = i / 18.5;
        const capCurve = j > 1.5 ? 2.5 * Math.sqrt(Math.max(0, 1 - nx * nx)) : 0;
        if (Math.abs(j) > 4.2 && capCurve === 0) continue;
        const px = cx + i * ca - (j + 26 + ly) * sa + 0;
        const py = 26 + ly + i * sa + j * ca + capCurve * 0.25;
        let c = 11;
        if (j < -2.0) c = 12;
        else if (j > 2.2 || nx > 0.55) c = 10;
        else if (nx < -0.35) c = 12;
        // Ribbed vertical grip grooves on screw-on lid
        if (j >= -1.0 && j <= 2.5 && (Math.round(i + 20) % 4 === 0)) c = 10;
        setPx(px, py, c);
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
return slimejar_16bit;
},
function(){
const bubblewand_16bit = (() => {
  // シャボン玉ステッキ　12fps・48コマ
  const S = 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 22, 42],     // 1: dark plum-indigo outline
    // Yellow wand handle
    [168, 102, 14],   // 2: yellow deep shadow
    [244, 192, 34],   // 3: yellow vivid mid
    [255, 236, 122],  // 4: yellow bright highlight
    // Pink star-shaped ring
    [152, 26, 86],    // 5: pink deep shadow
    [234, 78, 148],   // 6: pink vivid mid
    [255, 162, 204],  // 7: pink glossy highlight
    // Iridescent soap film & clear bubble (opaque rainbow hues!)
    [118, 178, 228],  // 8: bubble sky shadow rim
    [176, 226, 255],  // 9: bubble pale ice cyan
    [255, 178, 224],  // 10: iridescent pastel pink
    [255, 244, 166],  // 11: iridescent pastel yellow
    [152, 248, 214],  // 12: iridescent pastel mint
    [255, 255, 255],  // 13: pure white crisp bubble glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function starDist(px, py, rOut, rIn) {
    const a = Math.atan2(py, px) + Math.PI / 2;
    const seg = TAU / 5;
    let t = ((a % seg) + seg) % seg;
    if (t > seg / 2) t = seg - t;
    const p1x = rOut, p1y = 0;
    const p2x = Math.cos(seg / 2) * rIn, p2y = Math.sin(seg / 2) * rIn;
    const d = Math.hypot(px, py);
    return (Math.cos(t) * d - p1x) * (p2y - p1y) - (Math.sin(t) * d - p1y) * (p2x - p1x);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Subtle wand sway
    const sway = Math.sin(ph) * 1.2;

    // 1. Diagonal yellow plastic handle (bottom-left -> center-upper-left!)
    const hx0 = 10.0, hy0 = 56.0 + sway * 0.4;
    const hx1 = 27.0, hy1 = 36.0 + sway * 0.8;
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = hx0 + (hx1 - hx0) * u;
      const py = hy0 + (hy1 - hy0) * u;
      // Cute rounded grip collar bumps along yellow handle
      const grip = Math.sin(u * 26.0) > 0.6 && u < 0.72 ? 0.8 : 0;
      const rad = (u < 0.14 ? 3.5 : 2.6 - u * 0.3) + grip;
      for (let dy = -rad; dy <= rad; dy += 0.5) {
        for (let dx = -rad; dx <= rad; dx += 0.5) {
          if (dx * dx + dy * dy <= rad * rad) {
            setPx(px + dx, py + dy, dx + dy < -0.5 ? 4 : (dx + dy > 1.2 ? 2 : 3));
          }
        }
      }
    }
    // Small hanging eyelet pommel hole at bottom-left tip
    setPx(hx0, hy0, 2);

    // 2. Pink 5-point star-shaped bubble ring at top of handle!
    const scx = 29.0, scy = 26.5 + sway;
    const sheen = Math.sin(ph * 2.0) * 6.0;
    for (let dy = -18; dy <= 18; dy += 0.5) {
      for (let dx = -18; dx <= 18; dx += 0.5) {
        const dOut = starDist(dx, dy, 16.5, 7.6);
        const dIn = starDist(dx, dy, 11.4, 5.2);
        if (dOut < 0 && dIn >= 0) {
          let c = 6;
          if (dx + dy < -4.0) c = 7;
          else if (dx + dy > 4.0) c = 5;
          // Crisp highlight dots on star tips
          if (dOut > -2.0 && dx < 0 && dy < 0) c = 13;
          setPx(scx + dx, scy + dy, c);
        } else if (dIn < 0) {
          // Shimmering opaque iridescent soap film stretched inside star ring!
          const stripe = Math.sin((dx * 0.42 + dy * 0.35 + sheen) * 0.9);
          let c = 9;
          if (stripe > 0.55) c = 13;
          else if (stripe > 0.1) c = 10;
          else if (stripe > -0.35) c = 12;
          else c = 11;
          setPx(scx + dx, scy + dy, c);
        }
      }
    }

    // 3. One crisp small transparent soap bubble drifting gracefully off to the RIGHT!
    // Frame 0 starts nicely floated midway right so hero preview immediately shows bubble separating!
    const u = ((t + 18) % N) / N; // 0 = emerging near ring -> 1 = drifted far right
    const bx = 38.0 + u * 19.0;
    const by = 24.5 - Math.sin(u * Math.PI) * 7.5 + Math.sin(u * TAU * 1.5) * 2.0;
    const br = u < 0.18 ? 3.5 + u * 26.0 : 8.2 + Math.sin(u * Math.PI) * 1.2;

    if (bx + br < S - 2) {
      for (let dy = -Math.ceil(br); dy <= Math.ceil(br); dy++) {
        for (let dx = -Math.ceil(br); dx <= Math.ceil(br); dx++) {
          const d = Math.hypot(dx, dy);
          if (d > br) continue;
          const r = d / br;
          const nx = dx / br, ny = dy / br;
          if (r > 0.72) {
            // Crisp opaque iridescent bubble rim (sky-blue/pink/mint/gold)!
            const ang = Math.atan2(ny, nx);
            let c = 8;
            if (ang > -2.5 && ang < -0.9) c = 9;
            else if (ang >= -0.9 && ang < 0.6) c = 10;
            else if (ang >= 0.6 && ang < 2.0) c = 12;
            else c = 11;
            setPx(bx + dx, by + dy, c);
          } else {
            // Crisp pale ice translucent interior tint + curved white gloss glint!
            let c = 9;
            if (Math.hypot((nx + 0.36) * 1.15, (ny + 0.36) * 1.45) < 0.28) c = 13;
            else if (Math.hypot(nx - 0.34, ny - 0.36) < 0.15) c = 13;
            else if (nx > 0.25 && ny < 0.2) c = 10;
            setPx(bx + dx, by + dy, c);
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
return bubblewand_16bit;
},
function(){
const toyrobot_16bit = (() => {
  // ブリキロボット　12fps・48コマ
  const S = 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 42],     // 1: dark indigo outline
    // Sky-blue glossy tin robot plates
    [18, 86, 152],    // 2: blue deep shadow
    [42, 156, 228],   // 3: blue vivid mid
    [108, 212, 255],  // 4: blue bright highlight
    [220, 248, 255],  // 5: crisp white tin gloss
    // Red chest gauge, antenna bulb & accents
    [136, 20, 36],    // 6: red deep
    [228, 46, 56],    // 7: red bright
    [255, 134, 126],  // 8: red highlight
    // Golden wind-up key on back!
    [146, 86, 14],    // 9: gold deep shadow
    [226, 168, 30],   // 10: gold mid
    [255, 226, 94],   // 11: gold bright gleam
    // Metallic gray articulated limbs
    [82, 98, 126],    // 12: metal dark
    [152, 170, 198],  // 13: metal light
    [255, 244, 146],  // 14: glowing round yellow eyes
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

  function drawArm(sx, sy, swing, isBack) {
    const ang = Math.PI * 0.5 + swing * 0.42;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let i = 0; i <= 16; i++) {
      const rx = sx + ca * i;
      const ry = sy + sa * i;
      const seg = (i % 4 < 2) ? (isBack ? 12 : 13) : 12;
      for (let w = -2.2; w <= 2.2; w += 0.5) {
        setPx(rx - sa * w, ry + ca * w, w < -0.8 ? 5 : seg);
      }
    }
    // Cute curved C-claw robot hand at tip!
    const hx = sx + ca * 17.5, hy = sy + sa * 17.5;
    for (let a = -1.6; a <= 1.6; a += 0.25) {
      setPx(hx + Math.cos(ang + a) * 3.0, hy + Math.sin(ang + a) * 3.0, isBack ? 6 : 7);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Marching in place + alternating arm swing + spinning gold wind-up key on back!
    const marchL = Math.max(0, Math.sin(ph * 2)) * 3.5;
    const marchR = Math.max(0, Math.sin(ph * 2 + Math.PI)) * 3.5;
    const bob = Math.abs(Math.sin(ph * 2)) * -1.4;
    const armSwing = Math.sin(ph * 2);
    const keyTurn = Math.abs(Math.cos(ph * 2));

    const cx = 37.5; // slight offset right so golden wind-up key on back-left reads crisply!

    // 1. Golden wind-up butterfly key protruding from LEFT-BACK of torso!
    const ky = 39.0 + bob;
    // Key shaft extending backward
    fillRect(19, ky - 1.5, 25, ky + 1.5, 10);
    for (let x = 19; x <= 25; x++) setPx(x, ky - 1, 11);
    // Revolving double-loop butterfly handle!
    const loopH = 3.0 + keyTurn * 7.0;
    for (const sgn of [-1, 1]) {
      const ly = ky + sgn * loopH * 0.65;
      const rad = Math.max(2.0, loopH * 0.45);
      for (let dy = -rad; dy <= rad; dy += 0.5) {
        for (let dx = -4.2; dx <= 4.2; dx += 0.5) {
          const d = Math.hypot(dx / 4.2, dy / rad);
          if (d >= 0.48 && d <= 1.0) {
            setPx(14.5 + dx, ly + dy, dy < 0 ? 11 : (dx > 1.5 ? 9 : 10));
          }
        }
      }
    }

    // 2. Back arm (right side behind torso, swinging opposite)
    drawArm(50, 32 + bob, -armSwing, true);

    // 3. Sturdy blocky blue legs & big red tin feet stepping in place!
    // Left leg
    const lyL = 47 + bob - marchL;
    fillRect(29, lyL, 35, lyL + 10, 12);
    for (let y = lyL; y <= lyL + 10; y++) {
      setPx(30, y, 13);
      if (y % 3 === 0) setPx(32, y, 1);
    }
    fillRect(27, lyL + 9, 37, lyL + 14, 7);
    for (let x = 27; x <= 37; x++) { setPx(x, lyL + 9, 8); setPx(x, lyL + 14, 6); }

    // Right leg
    const lyR = 47 + bob - marchR;
    fillRect(39, lyR, 45, lyR + 10, 12);
    for (let y = lyR; y <= lyR + 10; y++) {
      setPx(40, y, 13);
      if (y % 3 === 0) setPx(42, y, 1);
    }
    fillRect(38, lyR + 9, 48, lyR + 14, 7);
    for (let x = 38; x <= 48; x++) { setPx(x, lyR + 9, 8); setPx(x, lyR + 14, 6); }

    // 4. Chunky sky-blue square tin body torso + red chest gauge meter!
    const bx0 = 25, bx1 = 49, by0 = 29 + bob, by1 = 48 + bob;
    fillRect(bx0, by0, bx1, by1, 3);
    for (let x = bx0; x <= bx1; x++) { setPx(x, by0, 4); setPx(x, by1, 2); }
    for (let y = by0; y <= by1; y++) { setPx(bx0, y, 4); setPx(bx1, y, 2); }
    // Side tin bevel depth on left-back
    for (let y = by0; y <= by1; y++) { setPx(bx0 - 1, y, 2); setPx(bx0 - 2, y, 2); }
    // Corner tin rivets
    for (const [rx, ry] of [[bx0 + 2, by0 + 2], [bx1 - 2, by0 + 2], [bx0 + 2, by1 - 2], [bx1 - 2, by1 - 2]]) {
      setPx(rx, ry, 5);
    }

    // Iconic red chest meter / dial gauge panel!
    fillRect(30, by0 + 4, 45, by0 + 14, 6);
    fillRect(31, by0 + 5, 44, by0 + 13, 7);
    // Tiny horizontal analog dial meter (no text!)
    fillRect(33, by0 + 6, 42, by0 + 9, 5);
    const needleX = 35 + Math.round(Math.sin(ph * 4) * 2.5);
    setPx(needleX, by0 + 8, 1); setPx(needleX, by0 + 7, 1);
    // Little glowing yellow/green chest button dots
    setPx(33, by0 + 11, 14); setPx(34, by0 + 11, 14);
    setPx(37, by0 + 11, 5);
    setPx(41, by0 + 11, 8); setPx(42, by0 + 11, 8);

    // 5. Metallic ribbed neck joint
    fillRect(33, 25 + bob, 41, 29 + bob, 12);
    for (let x = 33; x <= 41; x++) setPx(x, 27 + bob, 13);

    // 6. Cute sky-blue square tin robot head + round yellow eyes + antenna!
    // Coil antenna + red bobble tip
    for (let y = 8; y <= 14; y++) setPx(cx, y + bob, 13);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.2) setPx(cx + dx, 7 + bob + dy, dx + dy < 0 ? 8 : 7);
      }
    }
    // Head box
    const hx0 = 26, hx1 = 48, hy0 = 13 + bob, hy1 = 26 + bob;
    fillRect(hx0, hy0, hx1, hy1, 3);
    for (let x = hx0; x <= hx1; x++) { setPx(x, hy0, 4); setPx(x, hy1, 2); }
    for (let y = hy0; y <= hy1; y++) { setPx(hx0, y, 4); setPx(hx1, y, 2); }
    setPx(hx0 + 2, hy0 + 1, 5); setPx(hx0 + 3, hy0 + 1, 5); // tin gloss!
    // Cute round red ear bolts
    fillRect(hx0 - 2, hy0 + 4, hx0, hy0 + 8, 7);
    fillRect(hx1, hy0 + 4, hx1 + 2, hy0 + 8, 6);
    // Glowing round yellow eyes
    for (const ex of [32.5, 42.5]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 2.3) setPx(ex + dx, hy0 + 5.5 + dy, d < 1.1 ? 5 : 14);
        }
      }
    }
    // Retro slatted mouth grill
    fillRect(32, hy0 + 10, 42, hy0 + 11, 2);
    for (let x = 33; x <= 41; x += 2) setPx(x, hy0 + 10, 5);

    // 7. Front arm (left side swinging crisply in foreground)
    drawArm(24, 32 + bob, armSwing, false);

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
return toyrobot_16bit;
},
function(){
const jackinthebox_16bit = (() => {
  // びっくり箱　12fps・48コマ
  const S = 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 18, 30],     // 1: dark plum-charcoal outline
    // Red & yellow striped tin box
    [136, 20, 36],    // 2: red deep shadow
    [224, 44, 54],    // 3: red vivid mid
    [255, 118, 112],  // 4: red highlight
    [172, 106, 14],   // 5: yellow deep shadow
    [244, 192, 34],   // 6: yellow vivid mid
    [255, 236, 122],  // 7: yellow bright / star tip
    // Chrome spring & crank handle
    [82, 98, 126],    // 8: silver dark
    [168, 186, 214],  // 9: silver mid
    [244, 250, 255],  // 10: white gleam / jester face
    // Jester playful accents
    [42, 134, 228],   // 11: royal blue jester cap lobe
    [118, 200, 255],  // 12: sky blue highlight
    [255, 152, 174],  // 13: rosy cheek / cute nose
    [214, 198, 184],  // 14: face cool shadow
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

    // Frame 0 pops brightly UP so hero preview shows jester + spring + striped box immediately!
    const popCycle = Math.sin(ph + 1.15);
    const pop = Math.max(0, Math.min(1, popCycle * 1.45 + 0.1));
    const springH = 5.0 + pop * 16.0;
    const bobX = pop > 0.2 ? Math.sin(ph * 4.0) * (pop * 2.8) : 0;
    const crankAng = ph * 2.0;

    const xL = 17, xR = 45, yT = 39, yB = 62;

    // 1. Hinged red box lid flipping wide open to the LEFT-TOP!
    const lidAng = 0.2 + pop * 1.75; // radians open leftward
    const lidLen = 27.0;
    for (let i = 0; i <= lidLen; i += 0.5) {
      const lx = xL - Math.cos(Math.PI - lidAng) * i;
      const ly = yT - Math.sin(lidAng) * i;
      setPx(lx, ly - 1, 7);
      setPx(lx, ly, 3);
      setPx(lx, ly + 1, 2);
      setPx(lx + 1, ly + 1, 2);
    }

    // 2. Dark interior opening cavity of box when lid is open
    for (let d = 0; d <= 6; d++) {
      for (let x = xL + d; x <= xR + d - 2; x++) {
        setPx(x, yT - Math.round(d * 0.55), 1);
      }
    }

    // 3. Coiled metallic spring & star-tipped jester head popping exuberantly UP!
    if (pop > 0.08) {
      const cx = 31.0;
      // Coiled chrome spring loops zigzagging cleanly upward with wider coil arc
      const coils = 3.5;
      for (let i = 0; i <= 72; i++) {
        const u = i / 72;
        const sx = cx + bobX * u + Math.sin(u * coils * TAU) * 7.2;
        const sy = yT - 1.0 - u * springH;
        const front = Math.cos(u * coils * TAU) > 0;
        setPx(sx, sy - 0.5, front ? 10 : 8);
        setPx(sx, sy + 0.8, front ? 9 : 8);
      }

      // Cheerful jester clown head + ruffled collar + star-tipped twin cap!
      const hx = cx + bobX;
      const hy = yT - springH - 6.5;

      // Colorful ruffled collar around neck base
      for (let i = -8; i <= 8; i++) {
        const wave = Math.abs(Math.sin(i * 0.8)) * 2.2;
        for (let j = 0; j <= 2.5 + wave; j += 0.5) {
          setPx(hx + i, hy + 5.0 + j, (Math.floor((i + 12) / 3) % 2 === 0) ? 3 : 6);
        }
      }
      // Twin-point curved jester hat (red left lobe, blue right lobe!)
      for (let side of [-1, 1]) {
        for (let s = 0; s <= 15; s++) {
          const u = s / 15;
          const lx = hx + side * (2.0 + u * 10.5) + bobX * u * 0.3;
          const ly = hy - 3.5 - Math.sin(u * Math.PI * 0.78) * 8.0 + u * 2.0;
          const hw = 4.2 * (1 - u * 0.72);
          for (let w = -hw; w <= hw; w += 0.5) {
            const c = side < 0 ? (w < 0 ? 4 : 3) : (w < 0 ? 12 : 11);
            setPx(lx, ly + w, c);
          }
        }
        // Bright yellow STAR ornament hanging at each cap tip!
        const tx = hx + side * 12.5 + bobX * 0.3;
        const ty = hy - 4.5;
        setPx(tx, ty, 10);
        setPx(tx - 1, ty, 7); setPx(tx + 1, ty, 7);
        setPx(tx, ty - 1, 7); setPx(tx, ty + 1, 7);
        setPx(tx - 2, ty, 6); setPx(tx + 2, ty, 6);
        setPx(tx, ty - 2, 6); setPx(tx, ty + 2, 6);
      }

      // Cute round painted white jester face!
      for (let dy = -7; dy <= 7; dy += 0.5) {
        for (let dx = -7; dx <= 7; dx += 0.5) {
          const d = Math.hypot(dx, dy);
          if (d <= 6.8) {
            setPx(hx + dx, hy + dy, (dx > 2.6 || dy > 3.2) ? 14 : 10);
          }
        }
      }
      // Cute dark bead eyes, rosy cheeks, tiny round red nose & happy smile!
      setPx(hx - 2, hy - 1, 1); setPx(hx - 2, hy, 1);
      setPx(hx + 2, hy - 1, 1); setPx(hx + 2, hy, 1);
      setPx(hx - 3.5, hy + 1.5, 13); setPx(hx + 3.5, hy + 1.5, 13);
      setPx(hx, hy + 0.5, 3); setPx(hx - 0.5, hy + 0.5, 4);
      setPx(hx - 2, hy + 3, 2); setPx(hx - 1, hy + 3.5, 2);
      setPx(hx, hy + 3.5, 2); setPx(hx + 1, hy + 3.5, 2); setPx(hx + 2, hy + 3, 2);
    }

    // 4. Right perspective side panel of box (striped red/yellow)
    for (let y = yT; y <= yB; y++) {
      for (let d = 1; d <= 7; d++) {
        const sy = y - Math.round(d * 0.5);
        setPx(xR + d, sy, d % 4 < 2 ? 2 : 5);
      }
    }

    // 5. Front square tin box face with bold vertical red & yellow stripes!
    fillRect(xL, yT, xR, yB, 6);
    for (let y = yT; y <= yB; y++) {
      for (let x = xL; x <= xR; x++) {
        const stripe = Math.floor((x - xL) / 5) % 2 === 0;
        let c = stripe ? 3 : 6;
        if (y <= yT + 1) c = stripe ? 4 : 7;
        else if (y >= yB - 1) c = stripe ? 2 : 5;
        else if (x === xL) c = 7;
        else if (x === xR) c = 2;
        setPx(x, y, c);
      }
    }
    // Crisp gold top & bottom corner rim moldings framing striped box
    for (let x = xL; x <= xR; x++) {
      setPx(x, yT, 7); setPx(x, yT + 1, 5);
      setPx(x, yB - 1, 7); setPx(x, yB, 5);
    }

    // 6. Bent metallic rotating crank handle protruding on the RIGHT side!
    const kx0 = 51.0, ky0 = 49.0;
    const armY = ky0 - Math.sin(crankAng) * 8.0;
    const armX = kx0 + 5.0 + Math.cos(crankAng) * 2.5;
    // Crank axle
    for (let x = 48; x <= 53; x++) { setPx(x, ky0, 9); setPx(x, ky0 + 1, 8); }
    // Crank arm bar
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      setPx(52 + (armX - 52) * u, ky0 + (armY - ky0) * u, 9);
      setPx(52 + (armX - 52) * u, ky0 + 1 + (armY - ky0) * u, 8);
    }
    // Red wooden grip knob spinning cleanly at crank end!
    for (let x = armX; x <= armX + 5; x++) {
      setPx(x, armY - 1, 4); setPx(x, armY, 3); setPx(x, armY + 1, 2);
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
return jackinthebox_16bit;
},
function(){
const plushbunny_16bit = (() => {
  // ウサギのぬいぐるみ　12fps・48コマ
  const S = 76, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [42, 26, 28],     // 1: dark warm espresso-plum outline
    // Cream plush fur (warm taupe shade so cream pops cleanly on light bg!)
    [164, 138, 114],  // 2: cream deep plush shadow
    [214, 192, 166],  // 3: cream warm mid
    [240, 226, 202],  // 4: cream lit plush
    [255, 248, 234],  // 5: cream soft highlight
    // Cute pastel pink inner ears, cheeks & nose
    [206, 116, 132],  // 6: pink inner shadow
    [248, 162, 178],  // 7: pink soft blush
    // Blue neck ribbon bow!
    [22, 86, 168],    // 8: blue ribbon shadow
    [48, 152, 234],   // 9: blue ribbon vivid mid
    [122, 210, 255],  // 10: blue ribbon highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x) + 4, iy = Math.round(y) + 6;
    if (ix < 2 || ix >= S - 2 || iy < 2 || iy >= S - 2) return;
    grid[iy * S + ix] = c;
  }

  function drawEar(bx, by, side, perk) {
    // perk = 0 (floppy drooping down) -> 1 (cheerfully lifted up!)
    const ang = side < 0
      ? (1.92 + perk * 2.10)   // left ear lifts from hanging left-down up toward upper-left!
      : (1.22 - perk * 2.10);  // right ear lifts from hanging right-down up toward upper-right!
    const len = 18.0;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    for (let i = 0; i <= len; i += 0.5) {
      const u = i / len;
      const hw = 4.6 * Math.sin(Math.pow(u, 0.65) * Math.PI * 0.90 + 0.14);
      const droop = (1 - perk) * u * u * 3.8;
      const px0 = bx + ca * i;
      const py0 = by + sa * i + droop;
      for (let s = -hw; s <= hw; s += 0.5) {
        let c = 4;
        if (Math.abs(s) < hw * 0.48 && u > 0.2 && u < 0.85) {
          c = u > 0.55 ? 7 : 6; // cute pink inner ear lining!
        } else if (side > 0 && s > hw * 0.35 || u > 0.85 && py0 > by + 4) {
          c = 2;
        } else if (s < -hw * 0.25) {
          c = 5;
        } else {
          c = 3;
        }
        setPx(px0 + nx * s, py0 + ny * s, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    // Alternating cute ear perk! Left lifts first half, right lifts second half!
    const perkL = Math.max(0, Math.sin(ph));
    const perkR = Math.max(0, Math.sin(ph + Math.PI));
    const cx = 32.0; // slight left shift so fluffy round tail peeks cleanly on back-right!

    // 1. Fluffy round puff tail peeking behind right hip!
    for (let dy = -6; dy <= 6; dy += 0.5) {
      for (let dx = -6; dx <= 6; dx += 0.5) {
        const ang = Math.atan2(dy, dx);
        const fluff = Math.sin(ang * 7.0) * 0.55;
        if (Math.hypot(dx, dy) <= 5.4 + fluff) {
          setPx(cx + 15.0 + dx, 48.0 + dy, dx + dy > 2.2 ? 2 : (dx + dy < -2.0 ? 5 : 4));
        }
      }
    }

    // 2. Plump seated cream plush torso!
    for (let y = 34; y <= 58; y++) {
      const u = (y - 34) / 24;
      const hw = 10.5 + Math.sin(u * Math.PI * 0.82) * 5.8;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw;
        if (y > 54 && nx * nx + Math.pow((y - 54.0) / 4.2, 2) > 1.0) continue;
        let c = 4;
        if (nx > 0.45 || u > 0.85) c = 2;
        else if (nx > 0.1 || u > 0.65) c = 3;
        else if (nx < -0.25 && u < 0.6) c = 5;
        setPx(x, y, c);
      }
    }
    // Cute stubby front plush arms hugging belly
    for (const side of [-1, 1]) {
      for (let dy = -5; dy <= 5; dy += 0.5) {
        for (let dx = -3.4; dx <= 3.4; dx += 0.5) {
          if ((dx * dx) / 11 + (dy * dy) / 24 <= 1.0) {
            setPx(cx + side * 11.5 + dx, 44.0 + dy, dx * side > 1.0 ? 2 : (dy < -1 ? 5 : 4));
          }
        }
      }
    }
    // Cute rounded seated bunny feet (showing pink paw pads!)
    for (const side of [-1, 1]) {
      const fx = cx + side * 8.0, fy = 55.0;
      for (let dy = -4; dy <= 4; dy += 0.5) {
        for (let dx = -5; dx <= 5; dx += 0.5) {
          const d = Math.hypot(dx / 5.0, dy / 4.0);
          if (d <= 1.0) {
            setPx(fx + dx, fy + dy, d < 0.45 ? 7 : (dy > 1.2 ? 2 : (dy < -1 ? 5 : 4)));
          }
        }
      }
    }

    // 3. Cute blue neck ribbon bow tied neatly around neck!
    const rY = 34.5;
    for (const side of [-1, 1]) {
      // Ribbon bow loops
      for (let dy = -3; dy <= 3; dy += 0.5) {
        for (let dx = 1; dx <= 9.5; dx += 0.5) {
          const u = dx / 9.5;
          const h = 3.6 * Math.sin(u * Math.PI * 0.85 + 0.15);
          if (Math.abs(dy) <= h) {
            setPx(cx + side * dx, rY + dy, dy < -1.0 ? 10 : (dy > 1.2 ? 8 : 9));
          }
        }
      }
      // Small hanging ribbon tails
      for (let j = 1; j <= 7; j++) {
        const tx = cx + side * (2.0 + j * 0.45);
        setPx(tx - 1, rY + j, 9);
        setPx(tx, rY + j, 9);
        setPx(tx + 1, rY + j, 8);
      }
    }
    // Ribbon knot center
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.5) setPx(cx + dx, rY + dy, dx + dy < 0 ? 10 : 8);
      }
    }

    // 4. Long floppy ears drawn distinctly away from head cheeks (alternating perk!)
    drawEar(cx - 12.2, 19.5, -1, perkL);
    drawEar(cx + 12.2, 19.5,  1, perkR);

    // 5. Big adorable plump round plush bunny head!
    const hy = 23.0;
    for (let dy = -12.5; dy <= 11.5; dy += 0.5) {
      for (let dx = -14; dx <= 14; dx += 0.5) {
        const nx = dx / 13.8, ny = dy / 11.6;
        if (nx * nx + ny * ny <= 1.0) {
          let c = 4;
          if (nx > 0.45 || ny > 0.62) c = 2;
          else if (nx > 0.18 || ny > 0.35) c = 3;
          else if (nx < -0.25 && ny < 0.05) c = 5;
          setPx(cx + dx, hy + dy, c);
        }
      }
    }
    // Cute round dark glossy button eyes
    for (const ex of [cx - 5.2, cx + 5.2]) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 3.6) setPx(ex + dx, hy + 0.5 + dy, 1);
        }
      }
      setPx(ex - 0.8, hy - 0.6, 5); // tiny crisp white eye catchlight!
    }
    // Soft rosy cheeks & tiny embroidered pink bunny nose + smile
    for (const chx of [cx - 8.5, cx + 8.5]) {
      setPx(chx, hy + 3.5, 7); setPx(chx + 1, hy + 3.5, 7);
    }
    setPx(cx, hy + 2.5, 7); setPx(cx - 1, hy + 2.5, 7); setPx(cx + 1, hy + 2.5, 6);
    setPx(cx, hy + 4.0, 1);
    setPx(cx - 1.5, hy + 5.0, 1);
    setPx(cx + 1.5, hy + 5.0, 1);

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
return plushbunny_16bit;
},
function(){
const toytrain_16bit = (() => {
  // 木の汽車おもちゃ　12fps・48コマ
  const S = 76, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [34, 22, 20],     // 1: dark warm espresso outline
    // Natural painted honey wood (locomotive body & wheel hubs)
    [114, 62, 26],    // 2: wood deep shadow
    [176, 108, 46],   // 3: wood mid
    [226, 162, 86],   // 4: wood bright warm oak
    [248, 208, 140],  // 5: wood highlight
    // Red locomotive smokestack & nose / trim
    [136, 20, 34],    // 6: red shadow
    [224, 44, 52],    // 7: red bright
    [255, 118, 112],  // 8: red highlight
    // Blue small cargo wagon
    [20, 68, 148],    // 9: blue shadow
    [42, 134, 228],   // 10: blue bright
    [122, 202, 255],  // 11: blue highlight
    // Yellow small cargo wagon
    [172, 106, 14],   // 12: yellow shadow
    [244, 192, 34],   // 13: yellow bright
    [255, 236, 122],  // 14: yellow highlight
    [68, 76, 98],     // 15: dark iron wheel rim / coupler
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

  function drawWheel(cx, cy, R, rot) {
    for (let dy = -R; dy <= R; dy += 0.5) {
      for (let dx = -R; dx <= R; dx += 0.5) {
        const d = Math.hypot(dx, dy);
        if (d <= R) {
          let c = 15;
          if (d < R * 0.65) {
            const ang = Math.atan2(dy, dx);
            const dot = Math.sin(ang * 2.0 - rot);
            c = d < R * 0.25 ? 2 : (dot > 0.45 ? 5 : 4);
          } else {
            c = dy < 0 ? 4 : 15;
          }
          setPx(cx + dx, cy + dy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * TAU;
    grid.fill(0);

    const rot = (t / N) * TAU * 4.0;
    // Out-of-phase cheerful wooden train bobbing as wheels roll forward!
    const bob1 = Math.sin(ph * 4.0) * -1.4;          // yellow car (left)
    const bob2 = Math.sin(ph * 4.0 - 1.1) * -1.4;    // blue car (mid)
    const bob3 = Math.sin(ph * 4.0 - 2.2) * -1.5;    // wooden engine (right)

    // 1. Small metallic peg couplers linking the three cars!
    fillRect(22, 44 + (bob1 + bob2) * 0.5, 25, 45 + (bob1 + bob2) * 0.5, 15);
    fillRect(39, 44 + (bob2 + bob3) * 0.5, 42, 45 + (bob2 + bob3) * 0.5, 15);

    // 2. Rear LEFT car: YELLOW wooden cargo wagon!
    const yx = 8, yy = 36 + bob1;
    fillRect(yx, yy + 7, yx + 14, yy + 10, 12); // chassis beam
    fillRect(yx + 1, yy, yx + 13, yy + 8, 13);  // cargo box
    for (let x = yx + 1; x <= yx + 13; x++) { setPx(x, yy, 14); setPx(x, yy + 8, 12); }
    for (let y = yy; y <= yy + 8; y++) { setPx(yx + 1, y, 14); setPx(yx + 13, y, 12); }
    // Subtle dark wood horizontal plank groove
    for (let x = yx + 2; x <= yx + 12; x++) setPx(x, yy + 4, 12);
    // Wheels
    drawWheel(yx + 4, 48 + bob1 * 0.35, 3.8, rot);
    drawWheel(yx + 10.5, 48 + bob1 * 0.35, 3.8, rot);

    // 3. Middle car: BLUE wooden cargo wagon!
    const bx = 25, by = 36 + bob2;
    fillRect(bx, by + 7, bx + 14, by + 10, 9);
    fillRect(bx + 1, by, bx + 13, by + 8, 10);
    for (let x = bx + 1; x <= bx + 13; x++) { setPx(x, by, 11); setPx(x, by + 8, 9); }
    for (let y = by; y <= by + 8; y++) { setPx(bx + 1, y, 11); setPx(bx + 13, y, 9); }
    for (let x = bx + 2; x <= bx + 12; x++) setPx(x, by + 4, 9);
    drawWheel(bx + 4, 48 + bob2 * 0.35, 3.8, rot);
    drawWheel(bx + 10.5, 48 + bob2 * 0.35, 3.8, rot);

    // 4. Lead RIGHT car: Natural HONEY-WOOD locomotive engine with RED smokestack!
    const ex = 42, ey = 29 + bob3;
    // Red flat chassis undercarriage & front cowcatcher bumper!
    fillRect(ex, ey + 14, ex + 23, ey + 17, 6);
    for (let x = ex; x <= ex + 23; x++) setPx(x, ey + 14, 7);
    // Red rounded front bumper / nose cone
    for (let i = 0; i <= 3; i++) {
      for (let y = ey + 12 + i; y <= ey + 17; y++) setPx(ex + 23 + i, y, i > 2 ? 6 : 7);
    }

    // Wooden tall driver cab (left-rear of locomotive)
    fillRect(ex + 1, ey - 2, ex + 11, ey + 14, 3);
    for (let x = ex + 1; x <= ex + 11; x++) { setPx(x, ey + 13, 2); }
    for (let y = ey - 2; y <= ey + 13; y++) { setPx(ex + 1, y, 4); setPx(ex + 11, y, 2); }
    // Cute rounded red cab roof overhanging slightly!
    fillRect(ex - 1, ey - 5, ex + 12, ey - 2, 7);
    for (let x = ex - 1; x <= ex + 12; x++) { setPx(x, ey - 5, 8); setPx(x, ey - 2, 6); }
    // Bright cab glazing cutout
    fillRect(ex + 3, ey + 1, ex + 9, ey + 6, 11);
    for (let x = ex + 3; x <= ex + 9; x++) setPx(x, ey + 1, 9);

    // Round wooden horizontal boiler drum (right-front of locomotive)
    fillRect(ex + 11, ey + 4, ex + 22, ey + 14, 4);
    for (let x = ex + 11; x <= ex + 22; x++) {
      setPx(x, ey + 4, 5);
      setPx(x, ey + 5, 5);
      setPx(x, ey + 12, 3);
      setPx(x, ey + 13, 2);
    }
    // Red painted front boiler cap face
    for (let y = ey + 4; y <= ey + 14; y++) {
      setPx(ex + 21, y, 7); setPx(ex + 22, y, 6);
    }
    // Decorative wood steam dome on mid-boiler
    fillRect(ex + 12, ey + 1, ex + 15, ey + 4, 4);
    setPx(ex + 13, ey, 5); setPx(ex + 14, ey, 5);

    // Iconic tall flared RED painted smokestack on front boiler!
    fillRect(ex + 18, ey - 2, ex + 21, ey + 4, 7);
    for (let y = ey - 2; y <= ey + 4; y++) { setPx(ex + 18, y, 8); setPx(ex + 21, y, 6); }
    // Flared chimney crown rim
    fillRect(ex + 17, ey - 4, ex + 22, ey - 2, 7);
    for (let x = ex + 17; x <= ex + 22; x++) { setPx(x, ey - 4, 8); setPx(x, ey - 2, 6); }

    // Locomotive wheels (slightly larger rear driving wheel + front wheel!)
    drawWheel(ex + 6, 47.5 + bob3 * 0.35, 4.6, rot);
    drawWheel(ex + 18, 48.0 + bob3 * 0.35, 3.8, rot);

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
return toytrain_16bit;
},
function(){
const watergun_16bit = (() => {
  // 水鉄砲　12fps・48コマ
  const S = 72, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 32, 24],     // 1: dark forest-indigo outline
    // Vivid lime-green plastic body & handle
    [34, 108, 22],    // 2: green deep shadow
    [82, 194, 34],    // 3: green vivid mid
    [156, 240, 68],   // 4: green bright highlight
    [226, 255, 162],  // 5: green plastic gloss
    // Translucent orange water tank (opaque amber-orange + bright water shine!)
    [164, 62, 12],    // 6: orange tank deep shadow
    [244, 134, 24],   // 7: orange tank vivid mid
    [255, 194, 88],   // 8: orange tank upper clear / meniscus
    [255, 244, 200],  // 9: glossy orange tank reflection
    // Yellow/orange nozzle tip & pull trigger
    [244, 196, 36],   // 10: trigger / accent yellow
    // Shooting cyan-blue water droplets!
    [24, 124, 214],   // 11: water droplet shadow
    [76, 196, 255],   // 12: water droplet bright
    [232, 250, 255],  // 13: pure white droplet glint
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

    // Repeating brisk trigger squeeze -> sloshing orange tank -> cyan water droplets squirt right!
    const cycle = (t + 10) % 24;
    const squeeze = cycle < 10 ? Math.sin((cycle / 10) * Math.PI) * 3.0 : 0;
    const recoil = squeeze > 0.8 ? -1.0 : 0;
    const slosh = Math.sin(ph * 2.0) * 1.1;

    // 1. Angled chunky lime-green pistol grip handle (bottom-left)
    for (let j = 0; j <= 20; j++) {
      const u = j / 20;
      const hx = 18.0 - u * 4.5 + recoil;
      const hy = 38.0 + j;
      const hw = 4.8 + u * 1.0;
      for (let i = -hw; i <= hw; i += 0.5) {
        const ni = i / hw;
        let c = 3;
        if (ni < -0.35) c = 4;
        else if (ni > 0.45 || j >= 19) c = 2;
        if (j > 3 && j < 17 && (j % 4 === 0) && Math.abs(ni) < 0.65) c = 2; // grip ribs
        setPx(hx + i, hy, c);
      }
    }

    // 2. Trigger guard loop & moving yellow-orange pull trigger!
    for (let x = 22; x <= 33; x++) {
      setPx(x + recoil, 48, 3);
      setPx(x + recoil, 49, 2);
    }
    for (let y = 41; y <= 49; y++) {
      setPx(33 + recoil, y, 2);
    }
    // Pull trigger curves back cleanly when squeezed!
    const trigX = 27.0 - squeeze * 0.9 + recoil;
    for (let y = 41; y <= 46; y++) {
      const curve = (y - 43.5) * -0.4;
      setPx(trigX + curve, y, 10);
      setPx(trigX + curve + 1, y, 7);
    }

    // 3. Top clear orange plastic water tank bottle (mounted on top of barrel!)
    // Green screw cap collar linking tank into barrel
    fillRoundRect(20 + recoil, 25, 29 + recoil, 29, 1.0, (x, y) => y < 27 ? 4 : 2);
    const tx0 = 11 + recoil, tx1 = 42 + recoil, ty0 = 13, ty1 = 27;
    fillRoundRect(tx0, ty0, tx1, ty1, 5.5, (x, y) => {
      const u = (x - tx0) / (tx1 - tx0);
      const v = (y - ty0) / (ty1 - ty0);
      // Visible sloshing water meniscus line tilting gently!
      const waterline = 0.42 + slosh * (u - 0.5) * 0.28;
      let c = v < waterline ? 8 : 7;
      if (v >= waterline && v < waterline + 0.08) c = 9; // wet glowing waterline rim
      else if (v > 0.78 || u > 0.88) c = 6;
      // Subtle glossy white reflection stripe across curved top of clear orange tank
      if (v > 0.14 && v < 0.28 && u > 0.14 && u < 0.72) c = 9;
      // Tiny clear air bubble inside orange liquid!
      if (Math.hypot(x - (24 + recoil), y - (21 - Math.sin(ph) * 0.8)) < 1.5) c = 9;
      return c;
    });

    // 4. Sculpted vivid lime-green main water gun barrel body (facing RIGHT!)
    fillRoundRect(8 + recoil, 28, 49 + recoil, 42, 4.0, (x, y) => {
      const v = (y - 28) / 14;
      if (y <= 30) return x < 34 + recoil ? 5 : 4;
      if (y >= 39) return 2;
      if (v > 0.35 && v < 0.55 && x > 14 + recoil && x < 43 + recoil) return 4; // molded side ridge
      if (x > 44 + recoil) return 2;
      return 3;
    });
    // Orange/yellow racing pump collar & ribbed muzzle tip on front-right!
    fillRoundRect(39 + recoil, 29, 46 + recoil, 41, 1.5, (x, y) => y < 32 ? 10 : (y > 38 ? 6 : 7));
    fillRoundRect(48 + recoil, 31, 55 + recoil, 39, 1.8, (x, y) => y < 33 ? 10 : (y > 37 ? 6 : 7));
    // Crisp dark muzzle nozzle orifice
    for (let y = 33; y <= 37; y++) setPx(55 + recoil, y, 1);

    // 5. Shooting bright cyan-blue glossy water droplets squirting out right from muzzle!
    if (cycle >= 2 && cycle < 20) {
      const drops = [
        { delay: 2,  dx: 13.0, dy: -2.0, r: 2.2 },
        { delay: 5,  dx: 10.5, dy:  1.2, r: 1.7 },
        { delay: 8,  dx: 14.5, dy:  2.8, r: 1.4 },
      ];
      for (const dr of drops) {
        if (cycle < dr.delay) continue;
        const u = Math.min(1, (cycle - dr.delay) / 10);
        const px = 56.5 + u * dr.dx;
        const py = 35.0 + u * dr.dy + u * u * 3.5;
        if (px < S - 3 && py < S - 3) {
          for (let dy = -Math.ceil(dr.r); dy <= Math.ceil(dr.r); dy++) {
            for (let dx = -Math.ceil(dr.r); dx <= Math.ceil(dr.r); dx++) {
              if (dx * dx + dy * dy <= dr.r * dr.r) {
                setPx(px + dx, py + dy, dx + dy < -0.3 ? 13 : (dy > 0.6 ? 11 : 12));
              }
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
return watergun_16bit;
}
]);
