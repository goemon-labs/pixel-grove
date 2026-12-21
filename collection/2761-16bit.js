window.pixelBatch("2761-16bit",[
function(){
const mitarashi_dango_16bit = (() => {
  // みたらし団子　12fps・48コマ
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
    // Bamboo skewer
    [136, 98, 52],     // 2: skewer shade
    [194, 154, 88],    // 3: skewer mid
    [232, 200, 134],   // 4: skewer lit
    // White toasted dango balls (cool slate shading + warm char spots)
    [164, 168, 190],   // 5: dango deep cool shade
    [206, 208, 224],   // 6: dango cool mid
    [244, 240, 234],   // 7: dango warm white
    [255, 252, 244],   // 8: dango bright
    [122, 66, 30],     // 9: toasted grill mark
    [172, 108, 54],    // 10: light golden toast halo
    // Rich glossy amber-soy mitarashi tare glaze
    [76, 28, 10],      // 11: tare deepest dark
    [128, 50, 14],     // 12: tare rich soy amber
    [182, 84, 20],     // 13: tare warm caramel
    [226, 132, 34],    // 14: tare golden amber glow
    [255, 212, 112],   // 15: tare glossy sheen
    [255, 248, 216]    // 16: sharp specular glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawDango(t) {
    const phase = (t / N) * Math.PI * 2;
    const sheenPos = (t / N) * 1.4 - 0.2;
    const bounce = Math.sin(phase) * 0.7;

    // Diagonal skewer line from bottom-left (10, 61) to top-right (59, 13)
    const x0 = 9, y0 = 62;
    const x1 = 59, y1 = 13;
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;

    // 1. Draw diagonal bamboo skewer
    for (let s = 0; s <= Math.ceil(len); s++) {
      const px = x0 + ux * s;
      const py = y0 + uy * s;
      for (let w = -1.6; w <= 1.6; w += 0.5) {
        const c = w < -0.6 ? 4 : (w > 0.6 ? 2 : 3);
        setPx(px + nx * w, py + ny * w, c);
      }
    }

    // 2. Four plump round rice dumplings strung along upper two-thirds of skewer
    const positions = [23, 35, 47, 59];
    for (let i = 0; i < positions.length; i++) {
      const dist = positions[i];
      const wobble = Math.sin(phase * 2 + i * 0.7) * 0.45 + bounce * (0.4 + i * 0.12);
      const dcx = x0 + ux * dist + nx * wobble * 0.3;
      const dcy = y0 + uy * dist + ny * wobble * 0.3;
      const r = 8.4;

      for (let oy = -10; oy <= 10; oy++) {
        for (let ox = -10; ox <= 10; ox++) {
          const lx = ox / r;
          const ly = oy / (r * 0.94);
          const d = lx * lx + ly * ly;
          if (d > 1.0) continue;

          // Base white toasted mochi sphere
          let c = 7;
          if (d > 0.80 && (lx > 0.1 || ly > 0.15)) c = 5;
          else if (lx > 0.35 || ly > 0.35) c = 6;
          else if (lx < -0.22 && ly < -0.20) c = 8;

          // Cozy golden-brown toasted grill blotches peeking through sides
          const charD = Math.hypot((lx - 0.18) * 1.1, (ly - 0.16) * 1.3);
          if (charD < 0.34 && (i % 2 === 0)) c = 9;
          else if (charD < 0.52 && (i % 2 === 0)) c = 10;
          const charD2 = Math.hypot((lx + 0.38) * 1.2, (ly - 0.25) * 1.1);
          if (charD2 < 0.26) c = 9;

          // Thick glossy amber mitarashi sauce blanket draped across upper/front face!
          const edgeWave = 0.36 + 0.16 * Math.sin(lx * 4.5 + i * 1.3);
          if (ly < edgeWave) {
            if (d > 0.82 && (lx > 0.2 || ly > 0.05)) c = 11;
            else if (lx > 0.42 || ly > edgeWave - 0.18) c = 12;
            else if (ly < -0.18 && lx < 0.25) c = 14;
            else c = 13;

            // Thick glossy rim bead along lower sauce edge
            if (ly > edgeWave - 0.10 && ly < edgeWave) c = 11;
          }

          // Animated shiny sauce gloss flowing down from top-right to bottom-left!
          const uAlong = 1.0 - (i / 3.0); // 0 top dumpling .. 1 bottom dumpling
          const glossDelta = Math.abs((uAlong - sheenPos) + (lx + ly) * 0.12);
          if (ly < edgeWave - 0.06) {
            if (glossDelta < 0.12 && lx < 0.05 && ly < -0.10) c = 16;
            else if (glossDelta < 0.22 && lx < 0.20 && ly < 0.02) c = 15;
            else if (Math.hypot(lx + 0.35, ly + 0.35) < 0.24) c = 15;
          }

          setPx(dcx + ox, dcy + oy, c);
        }
      }

      // Glossy dripping tare bead dangling off lower edge of dumpling
      if (i === 1 || i === 2) {
        const dropLen = 2 + Math.round((0.5 + 0.5 * Math.sin(phase + i * 1.8)) * 2.0);
        for (let k = 0; k <= dropLen; k++) {
          setPx(dcx + 1, dcy + r - 1 + k, k === dropLen ? 11 : 12);
          setPx(dcx, dcy + r - 1 + k, k === dropLen - 1 ? 15 : 13);
        }
      }
      // Subtle skewer crease separating touching dumplings
      if (i < 3) {
        setPx(dcx + ux * 6.5, dcy + uy * 6.5, 11);
      }
    }

    // Small pointed bamboo tip poking out top-right dumpling
    for (let s = 66; s <= 71; s++) {
      const px = x0 + ux * s;
      const py = y0 + uy * s;
      if (px > S - 5 || py < 5) break;
      setPx(px, py, 3);
      setPx(px + nx * 0.8, py + ny * 0.8, 4);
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
    drawDango(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return mitarashi_dango_16bit;
},
function(){
const strawberry_daifuku_16bit = (() => {
  // いちご大福　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 18, 28],      // 1: dark plum-brown outline
    // Pure white soft mochi skin (cool blue-slate shade for #dee5f0 legibility)
    [152, 164, 194],   // 2: mochi deep cool shadow
    [194, 204, 226],   // 3: mochi cool mid shade
    [230, 234, 246],   // 4: mochi soft light
    [250, 250, 254],   // 5: mochi pure white
    [255, 255, 255],   // 6: mochi crisp highlight
    // Rich dark maroon adzuki bean paste (anko) inside open cut
    [52, 18, 30],      // 7: anko deepest shadow
    [88, 30, 48],      // 8: anko dark maroon
    [126, 46, 68],     // 9: anko warm mid
    [164, 68, 90],     // 10: anko glossy edge
    // Vivid juicy red strawberry peeking out
    [122, 14, 34],     // 11: berry deep shadow
    [182, 24, 48],     // 12: berry rich red
    [236, 46, 70],     // 13: berry vivid red
    [254, 102, 118],   // 14: berry lit sheen
    [255, 208, 214],   // 15: berry specular glint
    [252, 224, 122],   // 16: golden berry seed
    // Tiny green calyx peek
    [44, 112, 40],     // 17: leaf shade
    [94, 174, 66]      // 18: leaf lit
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawDaifuku(t) {
    const phase = (t / N) * Math.PI * 2;
    const sq = Math.pow(0.5 - 0.5 * Math.cos(phase), 1.3);
    const rx = 25.0 + sq * 2.0;
    const ry = 20.5 - sq * 2.0;
    const cx = 34;
    const botY = 56;
    const cy = botY - ry;

    // 1. Plump spherical lower mochi pillow body (directional lighting, not a concentric ring!)
    for (let y = Math.round(cy - ry - 2); y <= botY + 1; y++) {
      for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const r = Math.pow(Math.abs(nx), 2.15) + Math.pow(Math.abs(ny), 2.1);
        if (r > 1.0) continue;
        if (y > botY - 1.5 && Math.abs(nx) < 0.72 && y > botY) continue;
        let c = 5;
        if (ny > 0.58 || (ny > 0.25 && nx > 0.58)) c = 2;
        else if (ny > 0.28 || nx > 0.45) c = 3;
        else if (nx > 0.12 || ny > 0.05) c = 4;
        else if (nx < -0.25 && ny < -0.15) c = 6;
        setPx(x, y, c);
      }
    }

    // 2. Wide dramatic front-opening cross-section slit carved into the upper front mochi!
    const slitTop = 18.0 + sq * 0.6;
    const slitBot = 45.0 - sq * 0.4;
    const slitMid = (slitTop + slitBot) * 0.5;
    const slitRx = 19.5 + sq * 1.1;
    const slitRy = (slitBot - slitTop) * 0.5;
    for (let y = Math.round(slitTop); y <= Math.round(slitBot); y++) {
      for (let x = Math.round(cx - slitRx - 1); x <= Math.round(cx + slitRx + 1); x++) {
        const nx = (x - cx) / slitRx;
        const ny = (y - slitMid) / slitRy;
        // Wide clam-like slice opening
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        // Dark crisp mochi-cut border separating white dough from dark anko
        if (d > 0.85) {
          setPx(x, y, ny < 0 ? 3 : 2);
          continue;
        }
        // Rich dark glossy adzuki bean paste pocket
        const bump = Math.sin(x * 0.85 + y * 0.7);
        let c = 8;
        if (d > 0.72 || ny > 0.45) c = 7;
        else if (bump > 0.45) c = 10;
        else if (bump > -0.1) c = 9;
        setPx(x, y, c);
      }
    }

    // 3. Big vivid red strawberry peeking proudly out through the wide anko pocket!
    const bx = cx;
    const by = 27.5 - sq * 0.6;
    const srx = 13.0;
    const sry = 14.0;
    // Small fresh green leaf peek at very crown
    for (let dx = -4; dx <= 4; dx++) {
      const ly = by - sry + Math.abs(dx) * 0.35 + 1;
      setPx(bx + dx, ly, dx < 0 ? 18 : 17);
      setPx(bx + dx, ly + 1, 17);
    }
    for (let y = Math.round(by - sry); y <= Math.round(by + sry); y++) {
      for (let x = Math.round(bx - srx - 1); x <= Math.round(bx + srx + 1); x++) {
        const ny = (y - by) / sry;
        const taper = ny < 0 ? (0.58 + 0.48 * (1 + ny)) : (1.0 - 0.14 * ny * ny);
        const nx = (x - bx) / (srx * Math.max(0.24, taper));
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        // Lower half nestled gently inside curved front anko lip
        const frontLimit = slitBot - 5.2 - 3.6 * nx * nx;
        if (y > frontLimit) continue;

        let c = 13;
        if (ny > 0.42 || nx > 0.50 || d > 0.85) c = 11;
        else if (ny > 0.14 || nx > 0.24) c = 12;
        else if (nx < -0.15 && ny < -0.08) c = 14;
        if (Math.hypot((nx + 0.34) * 1.15, (ny + 0.22) * 1.15) < 0.24) c = 15;
        setPx(x, y, c);
      }
    }

    // Crisp twinkling golden strawberry seeds
    const seeds = [
      [-4, -6], [1, -8], [5, -4],
      [-7, -1], [-1, -2], [4, -1], [8, 2],
      [-5, 4], [1, 3], [6, 5], [-2, 8], [3, 8]
    ];
    const glintIdx = Math.floor((t / N) * seeds.length) % seeds.length;
    for (let i = 0; i < seeds.length; i++) {
      const [ox, oy] = seeds[i];
      const sx = bx + ox, sy = Math.round(by + oy);
      if (sy > slitBot - 6) continue;
      setPx(sx, sy, (i === glintIdx || i === (glintIdx + 5) % seeds.length) ? 6 : 16);
    }

    // Soft overlapping white lower mochi front lip hugging the opening!
    for (let x = Math.round(cx - slitRx - 1); x <= Math.round(cx + slitRx + 1); x++) {
      const u = (x - cx) / slitRx;
      if (Math.abs(u) > 0.98) continue;
      const ly = Math.round(slitMid + Math.sqrt(Math.max(0, 1 - u * u)) * slitRy * 0.96);
      setPx(x, ly, 4);
      setPx(x, ly + 1, 5);
    }
    // Delicate upper-left mochi overhang lip framing top cut naturally
    for (let x = Math.round(cx - 19); x <= Math.round(cx - 10); x++) {
      const u = (x - cx) / 20;
      const uy = Math.round(slitMid - Math.sqrt(Math.max(0, 1 - u * u)) * slitRy);
      setPx(x, uy - 1, 6);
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
    drawDaifuku(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return strawberry_daifuku_16bit;
},
function(){
const monaka_sweet_16bit = (() => {
  // 最中　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [42, 22, 20],      // 1: dark warm outline
    // Crisp toasted light-brown sakura wafer shell
    [134, 86, 48],     // 2: wafer deep shadow
    [176, 122, 74],    // 3: wafer shade / emboss groove
    [214, 162, 108],   // 4: wafer mid tan
    [238, 198, 142],   // 5: wafer crisp lit
    [252, 226, 182],   // 6: wafer ridge highlight
    // Rich dark glossy adzuki bean paste filling sandwiched between wafers
    [52, 18, 28],      // 7: anko deep shadow
    [90, 32, 46],      // 8: anko dark maroon
    [132, 50, 68],     // 9: anko rich mid
    [176, 78, 96],     // 10: anko glossy sheen
    [234, 152, 168]    // 11: anko specular glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function sakuraRadius(ang) {
    // 5-petal sakura shape with classic tiny notch in each petal tip!
    const petal = Math.cos(ang * 5.0 - Math.PI / 2);
    const notch = Math.pow(Math.max(0, petal), 10.0) * 0.13;
    return 0.80 + 0.24 * petal - notch;
  }

  function drawMonaka(t) {
    const phase = (t / N) * Math.PI * 2;
    const bounce = Math.sin(phase) * 0.9;
    const glossU = -0.8 + ((t / N) * 1.6);
    const cx = 34;
    const rx = 25.5;
    const ry = 16.5;
    const botY = 42.5 + bounce * 0.3;
    const topY = 26.5 - bounce * 0.7;

    // 1. Bottom sakura wafer shell
    for (let y = Math.round(botY - ry - 2); y <= Math.round(botY + ry + 5); y++) {
      for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - botY) / ry;
        const d = Math.hypot(nx, ny);
        const r = sakuraRadius(Math.atan2(ny, nx));
        if (d > r) continue;
        // Side wall drop of lower wafer rim
        for (let k = 0; k <= 4; k++) {
          setPx(x, y + k, k >= 3 || ny > 0.3 ? 2 : (nx < -0.2 ? 4 : 3));
        }
        setPx(x, y, d > r - 0.12 ? 3 : 4);
      }
    }

    // 2. Generous bulging dark glossy adzuki bean paste layer sandwiched inside!
    const ankoY = (topY + botY) * 0.5;
    for (let y = Math.round(ankoY - ry * 0.92); y <= Math.round(botY + ry * 0.88); y++) {
      for (let x = Math.round(cx - rx * 0.92); x <= Math.round(cx + rx * 0.92); x++) {
        const nx = (x - cx) / (rx * 0.90);
        const ny = (y - ankoY) / (ry * 0.92);
        const d = Math.hypot(nx, ny);
        const r = sakuraRadius(Math.atan2(ny, nx));
        if (d > r) continue;
        // Fill vertical thickness smoothly between bottom shell & top shell
        const thick = 8;
        for (let k = 0; k <= thick; k++) {
          const bump = Math.sin(x * 0.7 + k * 0.8);
          let c = 8;
          if (k >= thick - 2 || ny > 0.65) c = 7;
          else if (bump > 0.45) c = 9;
          // Animated glossy sheen sliding horizontally across exposed bean paste
          const sd = Math.abs(nx - glossU);
          if (sd < 0.16 && k > 1 && k < 6 && ny > 0.15) c = 11;
          else if (sd < 0.30 && k > 0 && k < 6 && ny > 0.05) c = 10;
          setPx(x, y - 3 + k, c);
        }
      }
    }

    // 3. Top sakura-flower crisp wafer lid with embossed raised petal veins & center circle!
    for (let y = Math.round(topY - ry - 2); y <= Math.round(topY + ry + 3); y++) {
      for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - topY) / ry;
        const ang = Math.atan2(ny, nx);
        const d = Math.hypot(nx, ny);
        const r = sakuraRadius(ang);
        if (d > r) continue;

        // Thin crisp side edge thickness of top wafer lid
        for (let k = 1; k <= 3; k++) {
          if (ny > 0.1 || d > r - 0.12) {
            setPx(x, y + k, k === 3 ? 2 : (nx < 0 ? 4 : 3));
          }
        }

        // Embossed top sakura motif
        const petalLine = Math.abs(Math.sin((ang * 5.0 - Math.PI / 2) * 0.5));
        const isRim = d > r - 0.10;
        const isCenterRing = d > 0.18 && d < 0.27;
        const isStamen = d <= 0.18;
        let c = 4;
        if (isRim) {
          c = (ny > 0.25 || nx > 0.4) ? 2 : (ny < -0.25 ? 6 : 5);
        } else if (isCenterRing) {
          c = ny < 0 ? 6 : 3;
        } else if (isStamen) {
          c = d < 0.09 ? 6 : 5;
        } else if (petalLine < 0.10 && d < 0.72) {
          // Subtle petal divider groove
          c = 3;
        } else {
          if (ny > 0.35 || nx > 0.45) c = 3;
          else if (ny < -0.15 && nx < 0.22) c = 5;
          if (Math.abs(d - r * 0.65) < 0.06 && ny < 0.15 && nx < 0.3) c = 6;
        }
        setPx(x, y, c);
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
    drawMonaka(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return monaka_sweet_16bit;
},
function(){
const strawberry_shaved_ice_16bit = (() => {
  // いちごかき氷　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 24, 38],      // 1: dark chromatic outline
    // Retro clear glass dessert bowl (cool sky/slate tints)
    [96, 128, 168],    // 2: glass deep shade
    [146, 178, 214],   // 3: glass mid tint
    [198, 224, 248],   // 4: glass light rim
    [244, 251, 255],   // 5: glass specular flash
    // Fluffy snowy white shaved ice (cool icy blue-slate shading!)
    [156, 182, 216],   // 6: ice deep cool crease
    [198, 218, 242],   // 7: ice mid blue-white
    [232, 242, 252],   // 8: ice light snow
    [255, 255, 255],   // 9: ice crystal sparkle
    // Vivid red strawberry syrup
    [130, 16, 40],     // 10: syrup deep shadow
    [190, 24, 52],     // 11: syrup rich berry
    [238, 44, 72],     // 12: syrup vivid strawberry
    [255, 108, 128],   // 13: syrup glossy pink-red
    [255, 198, 208],   // 14: syrup crystal highlight
    // Creamy glossy white condensed milk crown
    [206, 208, 214],   // 15: milk shade
    [248, 244, 232],   // 16: milk warm cream
    [255, 254, 246]    // 17: milk glossy highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawShavedIce(t) {
    const phase = (t / N) * Math.PI * 2;
    const cx = 37;
    const rimY = 41;
    const rx = 25.0;
    const ry = 8.0;

    // 1. Short stemmed glass foot base
    for (let y = 59; y <= 67; y++) {
      const v = (y - 59) / 8;
      const hw = v < 0.35 ? 6.5 : 6.5 + (v - 0.35) * 18.0;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = 65.5 + 2.0 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        let c = 3;
        if (y >= botArc - 1) c = 2;
        else if (u < -0.3) c = 5;
        else if (u > 0.35) c = 2;
        else c = 4;
        setPx(x, y, c);
      }
    }

    // 2. Clear curved glass bowl body showing pink-red syrup soaked ice through glass!
    for (let y = rimY; y <= 60; y++) {
      const v = (y - rimY) / (60 - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
      const hw = Math.max(8.5, rx * (0.30 + 0.70 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const flute = Math.sin(Math.asin(Math.max(-1, Math.min(1, u))) * 10.0);
        // Syrup soaked snowy ice seen through lower glass wall
        let c = (v > 0.25 && v < 0.78) ? 11 : 12;
        if (v > 0.65 || u > 0.58) c = 10;
        else if (u < -0.35 && flute > 0.3) c = 13;
        if (Math.abs(u) > 0.85 || v > 0.82) c = u < 0 ? 4 : 2;
        else if (flute > 0.55 && u < -0.15) c = 5;
        else if (flute > 0.62) c = 4;
        setPx(x, y, c);
      }
    }

    // 3. Tall fluffy pure-white shaved ice mountain peak with vivid strawberry syrup!
    const topPeak = 9;
    for (let y = topPeak; y <= rimY + 6; y++) {
      const h = (y - topPeak) / (rimY + 6 - topPeak); // 0 top .. 1 base
      const halfW = 24.5 * Math.pow(Math.min(1, h * 1.08), 0.72);
      for (let x = Math.round(cx - halfW - 2); x <= Math.round(cx + halfW + 2); x++) {
        const u = (x - cx) / Math.max(1.0, halfW);
        // Fluffy irregular shaved-ice puffs around outer silhouette
        const puff = 0.08 * Math.sin(y * 0.85 + x * 0.3) + 0.05 * Math.cos(y * 1.4);
        if (Math.abs(u) > 1.0 + puff) continue;
        // Bottom rests inside curved front glass rim
        const bowlRim = rimY + 3.2 * Math.sqrt(Math.max(0, 1 - Math.min(1, u * u)));
        if (y > bowlRim + 1) continue;

        // Snowy white ice ridges
        const fluff = Math.sin(x * 0.65 + Math.cos(y * 0.55) * 1.5);
        let c = 8;
        if (u > 0.45 || h > 0.78) c = fluff < -0.2 ? 6 : 7;
        else if (fluff < -0.52) c = 6;
        else if (fluff > 0.35 && u < 0.25) c = 9;

        // Rich vivid red strawberry syrup cascading unevenly down the fluffy slopes!
        const syrupWave = 0.24 + 0.14 * Math.sin(u * 5.2 + 0.4) + 0.09 * Math.cos(u * 9.0);
        const rightEdge = 0.86;
        if (h > syrupWave && Math.abs(u) < rightEdge + 0.18 * (h - 0.3)) {
          if (u > 0.52 || h > 0.84) c = 10;
          else if (fluff < -0.45) c = 10;
          else if (fluff < 0.05) c = 11;
          else if (fluff > 0.50 && u < 0.25) c = 13;
          else c = 12;
          // Crisp shiny pink rim along syrup top border
          if (h < syrupWave + 0.06 && u < 0.45) c = 13;
        }
        // Extra vivid syrup patches hugging the snowy summit edges
        if (Math.hypot((u - 0.34) * 1.4, (h - 0.28) * 1.8) < 0.22) c = 12;
        setPx(x, y, c);
      }
    }

    // 4. Creamy glossy white condensed milk crown & one dripping trail!
    const dripStretch = 4 + Math.round((0.5 + 0.5 * Math.sin(phase - Math.PI / 2)) * 5);
    for (let y = topPeak + 1; y <= topPeak + 14; y++) {
      const h = (y - (topPeak + 1)) / 13;
      const hw = 10.5 * Math.pow(h, 0.55) + (h > 0.5 ? 1.5 : 0);
      for (let x = Math.round(cx - hw - 1); x <= Math.round(cx + hw + 1); x++) {
        const u = (x - cx) / Math.max(1, hw);
        if (Math.abs(u) > 1.0) continue;
        const skirt = 0.65 + 0.28 * Math.sin(u * 4.8 + 0.6);
        if (h > skirt) continue;
        let c = 16;
        if (h > skirt - 0.15 || u > 0.55) c = 15;
        else if (u < -0.15 && h < 0.55) c = 17;
        setPx(x, y, c);
      }
    }
    // Single slow oozing condensed milk drip rolling down front-left red syrup slope
    for (let k = 0; k <= dripStretch; k++) {
      const dx = cx - 4;
      const dy = 20 + k;
      const isTip = k >= dripStretch - 1;
      setPx(dx - 1, dy, isTip ? 17 : 16);
      setPx(dx, dy, 16);
      setPx(dx + 1, dy, 15);
    }

    // Re-draw crisp flared glass bowl rim collar cleanly across bottom of ice
    for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
      const u = (x - cx) / (rx + 1);
      if (Math.abs(u) > 1.0) continue;
      const rArc = rimY + 4.5 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
      setPx(x, rArc - 1, u < 0.2 ? 5 : 4);
      setPx(x, rArc, u < -0.2 ? 4 : 3);
      setPx(x, rArc + 1, 2);
    }

    // Crisp twinkling ice crystal sparkles on fluffy slopes
    const sparkles = [[25, 22], [46, 20], [31, 14], [49, 32], [22, 34]];
    for (let i = 0; i < sparkles.length; i++) {
      const v = Math.pow(0.5 + 0.5 * Math.sin(phase * 2 + i * 1.4), 5);
      if (v > 0.42) {
        const [sx, sy] = sparkles[i];
        setPx(sx, sy, 9);
        if (v > 0.72) {
          setPx(sx - 1, sy, 14); setPx(sx + 1, sy, 9);
          setPx(sx, sy - 1, 9); setPx(sx, sy + 1, 9);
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
    drawShavedIce(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return strawberry_shaved_ice_16bit;
},
function(){
const kashiwamochi_16bit = (() => {
  // 柏餅　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 34, 24],      // 1: dark botanical green outline
    // Deep rich oak leaf (kashiwa) with prominent veins
    [28, 66, 30],      // 2: leaf deepest shadow / vein crease
    [46, 98, 40],      // 3: leaf dark green
    [70, 134, 52],     // 4: leaf rich mid green
    [104, 168, 72],    // 5: leaf lit green
    [146, 202, 102],   // 6: leaf bright vein highlight
    // Short woody stem
    [98, 66, 36],      // 7: stem dark
    [150, 108, 62],    // 8: stem light
    // Soft plump white mochi peeking snugly inside (cool blue-slate shade!)
    [158, 170, 196],   // 9: mochi deep cool shade
    [198, 208, 228],   // 10: mochi cool mid
    [232, 236, 246],   // 11: mochi soft light
    [252, 252, 255],   // 12: mochi pure white
    [255, 255, 255]    // 13: mochi bright sheen
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function oakLobe(u) {
    // Classic wavy scalloped oak leaf edge profile
    return 1.0 + 0.16 * Math.sin(u * 13.5);
  }

  function drawKashiwamochi(t) {
    const phase = (t / N) * Math.PI * 2;
    const open = 0.5 + 0.5 * Math.sin(phase - Math.PI / 2); // 0 snug .. 1 gently opened!
    const mochiSq = Math.sin(phase * 2) * 0.9;
    const cx = 35;

    // 1. Back half of large deep-green scalloped oak leaf rising slightly upward
    for (let y = 10; y <= 50; y++) {
      for (let x = 8; x <= 62; x++) {
        const nx = (x - cx) / 25.0;
        const ny = (y - (31.0 - open * 2.5)) / 18.5;
        const ang = Math.atan2(ny, nx);
        const r = Math.hypot(nx, ny);
        const maxR = oakLobe(ang) * 0.92;
        if (r > maxR || ny > 0.45) continue;
        let c = 3;
        if (r > maxR - 0.14 || nx > 0.45) c = 2;
        else if (ny < -0.15 && nx < 0.25) c = 4;
        // Faint inner veins on back oak leaf
        if (Math.abs(nx) < 0.045 || Math.abs(Math.sin(ny * 10.0 + Math.abs(nx) * 7.0)) < 0.12) {
          c = ny < -0.2 ? 5 : 2;
        }
        setPx(x, y, c);
      }
    }

    // 2. Plump round white mochi peeking snugly inside the folded oak leaf!
    const mcx = cx;
    const mcy = 34.5 + mochiSq * 0.5;
    const mrx = 20.5 + mochiSq * 0.8;
    const mry = 14.5 - mochiSq * 0.8;
    for (let y = Math.round(mcy - mry - 1); y <= Math.round(mcy + mry + 1); y++) {
      for (let x = Math.round(mcx - mrx - 1); x <= Math.round(mcx + mrx + 1); x++) {
        const nx = (x - mcx) / mrx;
        const ny = (y - mcy) / mry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 12;
        if (ny > 0.48 || d > 0.86) c = 9;
        else if (ny > 0.15 || nx > 0.42) c = 10;
        else if (nx > 0.14) c = 11;
        else if (nx < -0.18 && ny < -0.18) c = 13;
        setPx(x, y, c);
      }
    }

    // 3. Front folded scalloped oak leaf flap cradling lower mochi (gently rocks open!)
    const flapTopBase = 34.0 + open * 3.8;
    for (let y = 26; y <= 59; y++) {
      for (let x = 7; x <= 63; x++) {
        const nx = (x - cx) / 26.2;
        const ny = (y - 45.0) / 14.5;
        // Scalloped oak lobes curving across the top front edge!
        const topWave = flapTopBase - 3.0 * Math.pow(nx, 2) + 2.2 * Math.sin(nx * 10.5);
        if (y < topWave) continue;
        const botCurve = 56.5 - 6.0 * Math.pow(nx, 2) + 1.5 * Math.cos(nx * 9.0);
        if (y > botCurve) continue;
        if (Math.abs(nx) > 0.98 + 0.04 * Math.sin(y * 0.6)) continue;

        let c = 4;
        if (y > botCurve - 2.6 || nx > 0.62) c = 2;
        else if (y > botCurve - 5.5 || nx > 0.30) c = 3;
        else if (nx < -0.25 && y < topWave + 5.0) c = 5;

        // Crisp curved pale main rib vein running diagonally left -> right!
        const midVeinY = 47.0 - nx * 4.5 + Math.sin(nx * 3.0) * 1.0;
        const dMid = Math.abs(y - midVeinY);
        const sideVein = Math.abs(Math.sin((nx * 6.5 - (y - midVeinY) * 0.25)));
        if (dMid < 0.95) {
          c = nx < 0.35 ? 6 : 5;
        } else if (dMid < 1.8 && y > midVeinY) {
          c = 2;
        } else if (sideVein < 0.14 && Math.abs(y - midVeinY) < 9.5) {
          c = (y < midVeinY) ? 5 : 3;
        }

        // Crisp top lip shading so green leaf cleanly pops off white mochi
        if (y < topWave + 1.1) c = 2;
        setPx(x, y, c);
      }
    }

    // Cute tiny woody oak leaf stem sticking out right edge
    for (let k = 0; k <= 4; k++) {
      setPx(59 + k, 41 - Math.round(k * 0.4), k % 2 === 0 ? 8 : 7);
      setPx(59 + k, 42 - Math.round(k * 0.4), 7);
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
    drawKashiwamochi(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return kashiwamochi_16bit;
},
function(){
const sakuramochi_16bit = (() => {
  // 桜餅　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 20, 26],      // 1: dark plum-green chromatic outline
    // Pale pink grainy domyoji mochi rice cake
    [186, 98, 122],    // 2: pink grain crevice shade
    [224, 134, 156],   // 3: pink mid shade
    [244, 174, 190],   // 4: soft sakura pink
    [254, 210, 220],   // 5: pale pink lit grain
    [255, 240, 244],   // 6: glossy pink grain glint
    // Deep olive-green pickled sakura leaf wrapping the middle
    [26, 56, 28],      // 7: leaf deep shadow
    [44, 86, 38],      // 8: leaf dark olive
    [68, 120, 50],     // 9: leaf rich mid green
    [102, 156, 68],    // 10: leaf lit edge
    [142, 188, 96]     // 11: leaf vein highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawSakuramochi(t) {
    const phase = (t / N) * Math.PI * 2;
    const sq = Math.pow(0.5 - 0.5 * Math.cos(phase), 1.3);
    const rx = 25.5 + sq * 1.4;
    const ry = 17.8 - sq * 1.2;
    const cx = 34;
    const botY = 53;
    const cy = botY - ry;
    const sheenU = -0.65 + (0.5 + 0.5 * Math.sin(phase)) * 1.3;

    // 1. Plump oval pale-pink grainy domyoji mochi body
    for (let y = Math.round(cy - ry - 2); y <= botY + 1; y++) {
      for (let x = Math.round(cx - rx - 2); x <= Math.round(cx + rx + 2); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        // Slight organic bumpy rice-grain silhouette!
        const ang = Math.atan2(ny, nx);
        const bump = 0.032 * Math.sin(ang * 15.0) + 0.022 * Math.cos(ang * 9.0);
        const r = nx * nx + ny * ny;
        if (r > 1.0 + bump) continue;
        // Distinct rounded glutinous rice grains (clustered ovals)
        const gx = Math.sin(x * 1.25 + Math.cos(y * 0.9) * 1.1);
        const gy = Math.cos(y * 1.35 - Math.sin(x * 0.8) * 1.0);
        const grain = gx * gy;

        let c = 4;
        if (ny > 0.45 || r > 0.86) c = grain > 0.15 ? 3 : 2;
        else if (ny > 0.12 || nx > 0.45) c = grain > 0.25 ? 4 : (grain < -0.35 ? 2 : 3);
        else if (grain < -0.42) c = 2;
        else if (grain > 0.28) c = 5;
        // Moving soft moist shine across pink rice grains
        if (Math.abs(nx - sheenU) < 0.22 && ny < 0.12 && grain > 0.20) c = 6;
        setPx(x, y, c);
      }
    }

    // 2. Deep olive-green pickled sakura leaf curled diagonally around the center belt!
    const sway = Math.sin(phase) * 1.1;
    for (let y = Math.round(cy - ry - 3); y <= botY + 3; y++) {
      for (let x = Math.round(cx - rx - 3); x <= Math.round(cx + rx + 3); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const r = nx * nx + ny * ny;
        if (r > 1.08) continue;
        // Slight tilted leaf sash covering center & lower belly while left/right pink ends peek generously!
        const uBelt = nx * 0.92 + ny * 0.34;
        const vBelt = -nx * 0.34 + ny * 0.92;
        const edgeFlutter = vBelt < -0.15 ? sway * 0.04 : 0;
        const beltHalf = 0.46 + 0.06 * Math.sin(vBelt * 4.5);
        if (Math.abs(uBelt) > beltHalf + edgeFlutter) continue;
        // Soft curling lip lifting slightly at upper left corner
        if (vBelt < -0.78) continue;

        let c = 9;
        if (ny > 0.48 || uBelt > beltHalf - 0.10) c = 7;
        else if (ny > 0.15 || uBelt > beltHalf - 0.22) c = 8;
        else if (uBelt < -0.05 && ny < -0.05) c = 10;

        // Crisp diagonal sakura leaf central vein & parallel fine veins
        const dMid = Math.abs(uBelt - 0.0);
        const sideVein = Math.abs(Math.sin((vBelt * 7.5 - Math.abs(uBelt) * 5.0)));
        if (dMid < 0.042) {
          c = ny < 0.2 ? 11 : 10;
        } else if (sideVein < 0.13 && Math.abs(uBelt) < beltHalf - 0.06) {
          c = ny < 0.15 ? 10 : 8;
        }
        // Dark border crease where green leaf meets soft pink mochi
        if (Math.abs(Math.abs(uBelt) - (beltHalf + edgeFlutter)) < 0.05) c = 7;
        setPx(x, y, c);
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
    drawSakuramochi(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return sakuramochi_16bit;
},
function(){
const kintsuba_sweet_16bit = (() => {
  // きんつば　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 20, 24],      // 1: dark chromatic outline
    // Thin translucent white griddled flour coat
    [164, 152, 146],   // 2: skin shade
    [206, 194, 184],   // 3: skin mid cream
    [238, 228, 214],   // 4: skin light
    [252, 246, 236],   // 5: skin bright sheen
    // Toasted golden-brown griddled seam edges
    [136, 76, 36],     // 6: sear dark edge
    [186, 120, 62],    // 7: sear light toasted amber
    // Densely packed plump dark adzuki beans peeking through!
    [52, 18, 30],      // 8: bean dark maroon
    [88, 34, 48],      // 9: bean rich mid
    [128, 56, 72],     // 10: bean soft translucent veil
    [172, 98, 112],    // 11: bean sheen
    [228, 174, 180]    // 12: bean glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  const topN = [34, 10];
  const topE = [58, 23];
  const topS = [34, 37];
  const topW = [10, 23];
  const sideH = 20;

  function xyToTopUV(px, py) {
    const dx = px - topN[0];
    const dy = py - topN[1];
    return [(dx / 24 + dy / 13.5) * 0.5, (dy / 13.5 - dx / 24) * 0.5];
  }

  // Dense overlapping adzuki bean clusters so it looks richly filled (not like dice dots!)
  function beanField(u, v, seed) {
    let best = 0;
    const w1 = Math.sin((u * 13.0 + seed) * 1.1) * Math.cos((v * 11.5 - seed) * 1.2);
    const w2 = Math.cos((u * 16.5 - v * 12.0 + seed * 2.1));
    const w3 = Math.sin((u * 8.5 + v * 14.0 - seed));
    best = Math.max(0, 0.52 + 0.34 * w1 + 0.24 * w2 + 0.16 * w3);
    return best;
  }

  function drawKintsuba(t) {
    const sweep = (t / N) * 3.0; // smooth continuous sweep across all 3 visible faces!

    // 1. Left-front wall (W -> S)
    for (let x = topW[0]; x <= topS[0]; x++) {
      const u = (x - topW[0]) / (topS[0] - topW[0]);
      const yTop = topW[1] + (topS[1] - topW[1]) * u;
      for (let d = 0; d <= sideH; d++) {
        const v = d / sideH;
        const y = Math.round(yTop + d);
        const edge = Math.min(u, 1 - u, v, 1 - v);
        const b = beanField(u, v, 1.8);
        let c = 3;
        if (edge < 0.08) c = v > 0.88 ? 6 : 7;
        else if (b > 0.72) c = 8;
        else if (b > 0.52) c = 9;
        else if (b > 0.36) c = 10;
        else if (v > 0.78) c = 2;

        const dWave = Math.abs((1.0 + u * 0.7 + v * 0.3) - sweep);
        if (edge > 0.1 && (dWave < 0.18 || Math.abs(dWave - 3.0) < 0.18)) {
          c = b > 0.52 ? 11 : (b > 0.36 ? 12 : 5);
        }
        setPx(x, y, c);
      }
    }

    // 2. Right-front wall (S -> E), slightly shaded
    for (let x = topS[0]; x <= topE[0]; x++) {
      const u = (x - topS[0]) / (topE[0] - topS[0]);
      const yTop = topS[1] + (topE[1] - topS[1]) * u;
      for (let d = 0; d <= sideH; d++) {
        const v = d / sideH;
        const y = Math.round(yTop + d);
        const edge = Math.min(u, 1 - u, v, 1 - v);
        const b = beanField(u, v, 4.7);
        let c = 2;
        if (edge < 0.08) c = 6;
        else if (b > 0.62) c = 8;
        else if (b > 0.42) c = 9;
        else if (b > 0.28) c = 10;

        const dWave = Math.abs((2.0 + u * 0.7 + v * 0.3) - sweep);
        if (edge > 0.1 && (dWave < 0.18 || Math.abs(dWave - 3.0) < 0.18)) {
          c = b > 0.42 ? 11 : 4;
        }
        if (x === topS[0]) c = d === 0 ? 7 : 6;
        setPx(x, y, c);
      }
    }

    // 3. Top translucent griddled white flour face showing dense adzuki beans!
    for (let y = topN[1] - 1; y <= topS[1] + 1; y++) {
      for (let x = topW[0] - 1; x <= topE[0] + 1; x++) {
        const [u, v] = xyToTopUV(x, y);
        if (u < 0 || u > 1 || v < 0 || v > 1) continue;
        const edge = Math.min(u, 1 - u, v, 1 - v);
        const b = beanField(u, v, 0.5);
        let c = 4;
        if (edge < 0.08) c = (u > 0.85 || v > 0.85) ? 6 : 7;
        else if (b > 0.74) c = 8;
        else if (b > 0.54) c = 9;
        else if (b > 0.38) c = 10;
        else if (u < 0.48 && v < 0.48) c = 5;

        const dWave = Math.abs((u * 0.5 + v * 0.5) - sweep);
        if (edge > 0.1 && (dWave < 0.18 || Math.abs(dWave - 3.0) < 0.18)) {
          c = b > 0.54 ? 12 : (b > 0.38 ? 11 : 5);
        }
        setPx(x, y, c);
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
    drawKintsuba(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return kintsuba_sweet_16bit;
},
function(){
const mizu_yokan_16bit = (() => {
  // 水ようかん　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 34, 26],      // 1: dark bamboo-plum outline
    // Fresh cool green half-split bamboo trough (ao-take)
    [32, 74, 38],      // 2: bamboo deep shadow
    [54, 114, 52],     // 3: bamboo dark green rind
    [88, 158, 74],     // 4: bamboo mid jade green
    [136, 198, 108],   // 5: bamboo glossy highlight
    [186, 224, 152],   // 6: bamboo pale inner rim
    [222, 240, 194],   // 7: fresh cut bamboo lip
    // Smooth chilled translucent maroon-adzuki yokan jelly
    [48, 16, 28],      // 8: yokan deep edge shadow
    [82, 26, 44],      // 9: yokan dark maroon
    [118, 40, 62],     // 10: yokan rich jelly mid
    [154, 62, 86],     // 11: yokan translucent lit
    [206, 124, 144],   // 12: yokan soft sheen
    [252, 232, 238]    // 13: crisp glassy white highlight streak
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawMizuYokan(t) {
    const phase = (t / N) * Math.PI * 2;
    const jiggle = Math.sin(phase * 2) * 0.65;
    const sheenPos = -0.75 + ((t / N) * 1.5);

    // Split green bamboo trough angled nicely diagonally (bottom-left to upper-right)
    // Length axis u in [-25..+25], cross axis v in [-12..+12]
    const cx = 36, cy = 38;
    const ca = Math.cos(-0.46), sa = Math.sin(-0.46); // tilted up-right

    // 1. Curved outer green bamboo cylinder half-shell
    for (let y = 12; y <= 62; y++) {
      for (let x = 7; x <= 65; x++) {
        const dx = x - cx, dy = y - (cy + 5.5);
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (Math.abs(u) > 26.5 || Math.abs(v) > 13.0) continue;
        // Rounded U-shaped bamboo end caps
        const endCap = Math.abs(u) > 22.5 ? Math.sqrt(Math.max(0, 1 - Math.pow((Math.abs(u) - 22.5) / 4.2, 2))) : 1;
        if (Math.abs(v) > 13.0 * endCap) continue;
        const nv = v / 13.0;
        let c = 4;
        if (nv > 0.55) c = 2;
        else if (nv > 0.15) c = 3;
        else if (nv < -0.45) c = 5;
        // Subtle bamboo vertical node ring near center-right
        if (Math.abs(u - 6) < 1.2) c = nv > 0.1 ? 2 : 5;
        else if (Math.abs(u - 8) < 0.8) c = 3;
        // Fresh pale cut bamboo rim wall thickness on ends
        if (Math.abs(u) > 23.0) c = nv < 0 ? 7 : 6;
        setPx(x, y, c);
      }
    }

    // 2. Smooth glossy bamboo upper rim frame
    for (let y = 8; y <= 56; y++) {
      for (let x = 7; x <= 65; x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (Math.abs(u) > 26.5 || Math.abs(v) > 13.0) continue;
        const isRim = Math.abs(u) > 22.2 || Math.abs(v) > 9.8;
        if (!isRim) continue;
        const nv = v / 13.0;
        let c = 6;
        if (nv < -0.65 || u < -22.2) c = 7;
        else if (nv > 0.72 || u > 23.0) c = 4;
        setPx(x, y, c);
      }
    }

    // 3. Chilled glossy translucent maroon mizu-yokan jelly snugly filling the bamboo trough!
    for (let y = 10; y <= 54; y++) {
      for (let x = 9; x <= 63; x++) {
        const dx = x - cx, dy = y - (cy - 1.2 + jiggle * 0.8);
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (Math.abs(u) > 22.0 || Math.abs(v) > 9.5) continue;
        const nu = u / 22.0;
        const nv = v / 9.5;
        let c = 10;
        if (Math.abs(nu) > 0.86 || nv > 0.74) c = 8;
        else if (nv > 0.30 || nu > 0.55) c = 9;
        else if (nu < -0.15 && nv < -0.15) c = 11;

        // Crisp glassy white light streak sweeping smoothly across chilled jelly top!
        const streak = (nu * 0.65 + nv * 0.35) - sheenPos;
        if (Math.abs(streak) < 0.11 && Math.abs(nu) < 0.84 && Math.abs(nv) < 0.76) {
          c = 13;
        } else if (Math.abs(streak) < 0.21 && Math.abs(nu) < 0.88 && Math.abs(nv) < 0.80) {
          c = 12;
        }
        // Subtle tiny cool corner specular dot
        if (nu < -0.58 && nv < -0.45 && Math.hypot(nu + 0.68, nv + 0.55) < 0.18) c = 13;
        setPx(x, y, c);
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
    drawMizuYokan(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return mizu_yokan_16bit;
},
function(){
const xiaolongbao_16bit = (() => {
  // 小籠包　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 32, 42],      // 1: dark chromatic outline
    // Translucent thin white soup dumpling wrapper (cool slate pleat shadows!)
    [146, 152, 178],   // 2: wrapper deep pleat crease
    [188, 192, 212],   // 3: wrapper cool mid shade
    [226, 224, 228],   // 4: wrapper soft cream-white
    [248, 244, 236],   // 5: wrapper bright warm white
    [255, 255, 255],   // 6: wrapper glossy sheen
    // Subtle warm golden broth tint blending softly into lower dumpling belly
    [206, 178, 146],   // 7: warm translucent shade
    [232, 208, 176],   // 8: warm translucent golden glow
    // Delicate curling white steam (post-outline, opaque)
    [164, 188, 220],   // 9: steam cool rim
    [250, 252, 255]    // 10: steam pure core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawXiaolongbao(t) {
    const phase = (t / N) * Math.PI * 2;
    const sq = Math.sin(phase * 2) * 1.1;
    const sway = Math.sin(phase) * 0.7;
    const cx = 34 + sway * 0.4;
    const botY = 59;
    const topY = 23 + sq * 0.9;
    const rx = 24.5 + sq * 1.0;

    for (let y = Math.round(topY); y <= botY; y++) {
      const h = (y - topY) / (botY - topY);
      let hw;
      if (h < 0.14) hw = 4.2 + (h / 0.14) * 3.6;
      else if (h < 0.30) hw = 7.8 + ((h - 0.14) / 0.16) * 8.5;
      else hw = rx * Math.pow(Math.sin(Math.min(1, (h - 0.12) / 0.96) * Math.PI), 0.56);
      hw = Math.max(4.0, hw);

      for (let x = Math.round(cx - hw - 1); x <= Math.round(cx + hw + 1); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1.0) continue;
        const botArc = botY - 4.0 + 4.0 * Math.sqrt(Math.max(0, 1 - u * u * 0.94));
        if (y > botArc) continue;

        const ang = Math.asin(Math.max(-1, Math.min(1, u)));
        const pleatPhase = ang * 8.5 + h * 4.2 * (u < 0 ? 1 : 0.7);
        const pleat = Math.sin(pleatPhase);
        const pleatStrength = Math.max(0, 1.0 - h * 1.25);

        let c = 5;
        if (h > 0.84 || u > 0.65) c = 2;
        else if (h > 0.66 && pleat < 0.1) c = 3;
        else if (u > 0.32) c = 3;
        else if (u < -0.22 && h > 0.28 && h < 0.60) c = 6;
        else c = 4;

        // Soft organic rounded broth warmth inside thin translucent sagging belly
        const soupField = (1.0 - u * u * 1.15) * (1.0 - Math.pow((h - 0.74) / 0.22, 2));
        if (soupField > 0.35 && h > 0.56 && h < 0.92 && u < 0.62) {
          c = (h > 0.78 || u > 0.28) ? 7 : 8;
        }

        // Sharp delicate pleated folds radiating from twisted crown knot
        if (pleatStrength > 0.18) {
          if (pleat < -0.48) c = 2;
          else if (pleat < -0.10) c = 3;
          else if (pleat > 0.45 && u < 0.35) c = h < 0.22 ? 6 : 5;
        }
        if (h > 0.10 && h < 0.16 && Math.abs(u) < 0.88) c = 2;
        if (h < 0.11 && Math.sin(u * 5.0 + 0.4) < -0.3) c = 2;

        setPx(x, y, c);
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
    const strands = [
      { bx: 29, by: 20, h: 15, off: 0.2, amp: 2.0 },
      { bx: 40, by: 21, h: 14, off: 2.8, amp: 1.8 }
    ];
    for (const st of strands) {
      const shift = ((t + Math.round(st.off * 8)) % N) / N;
      const sy = st.by - Math.round(shift * 2);
      for (let k = 0; k < st.h; k++) {
        const u = k / st.h;
        if (u > 0.65 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 4) continue;
        const x = Math.round(st.bx + Math.sin(u * 4.5 - phase + st.off) * st.amp);
        if (out[y * S + x] === 0) out[y * S + x] = u > 0.5 ? 9 : 10;
        if (u < 0.58 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.32 ? 10 : 9;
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
    drawXiaolongbao(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return xiaolongbao_16bit;
},
function(){
const mapo_tofu_16bit = (() => {
  // 麻婆豆腐　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [36, 20, 28],      // 1: dark chromatic outline
    // White ceramic round donburi bowl (cool blue-slate shading for #dee5f0 legibility)
    [122, 134, 166],   // 2: bowl deep shadow
    [168, 178, 206],   // 3: bowl cool mid shade
    [212, 218, 236],   // 4: bowl light
    [246, 248, 254],   // 5: bowl bright white
    [255, 255, 255],   // 6: bowl rim specular
    // Spicy fiery red chili oil sauce (la-yu)
    [82, 14, 14],      // 7: deep chili dark crease
    [138, 24, 18],     // 8: rich dark red sauce
    [194, 42, 22],     // 9: vibrant crimson sauce
    [234, 78, 32],     // 10: fiery orange-red chili oil
    [255, 198, 112],   // 11: glossy hot oil bubble glint
    // Minced pork crumbles
    [108, 52, 28],     // 12: mince dark
    [156, 84, 46],     // 13: mince mid
    // Soft silky white square tofu cubes
    [192, 196, 210],   // 14: tofu shadow edge
    [232, 232, 236],   // 15: tofu mid
    [255, 252, 246],   // 16: tofu bright face
    // Fresh bright emerald chopped green scallions
    [34, 96, 36],      // 17: scallion shade
    [72, 168, 56],     // 18: scallion mid
    [142, 224, 98],    // 19: scallion bright
    // Rising white steam (post-outline, opaque)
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

  function drawMapoTofu(t) {
    const phase = (t / N) * Math.PI * 2;
    const cx = 36;
    const rimY = 36;
    const rx = 27.5;
    const ry = 12.2;
    const botY = 63;

    // 1. Foot ring
    for (let y = 57; y <= botY; y++) {
      const hw = 13.0 - (y - 57) * 0.25;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, y === botY ? 2 : (u < -0.35 ? 4 : (u > 0.35 ? 2 : 3)));
      }
    }

    // 2. White ceramic bowl body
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

    // 3. White outer oval rim edge
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d > 0.78) {
          setPx(x, y, ny > 0.2 && nx > 0.3 ? 3 : (nx < -0.2 || ny < -0.2 ? 6 : 5));
        }
      }
    }

    // 4. Boiling fiery crimson chili oil sauce filling the bowl
    const srx = rx * 0.88, sry = ry * 0.85;
    for (let y = Math.round(rimY - sry - 1); y <= Math.round(rimY + sry + 1); y++) {
      for (let x = Math.round(cx - srx - 1); x <= Math.round(cx + srx + 1); x++) {
        const nx = (x - cx) / srx;
        const ny = (y - rimY) / sry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const wave = Math.sin(nx * 6.0 + phase) * Math.cos(ny * 6.0 - phase);
        let c = 9;
        if (d > 0.86) c = 7;
        else if (wave > 0.42) c = 10;
        else if (wave < -0.35) c = 8;
        // Minced pork speckles floating in rich sauce
        if (Math.sin(x * 1.6 + y * 1.3) > 0.78 && d < 0.82) c = 12;
        else if (Math.cos(x * 1.3 - y * 1.8) > 0.86 && d < 0.8) c = 13;
        setPx(x, y, c);
      }
    }

    // 5. Chunky silky white square tofu cubes peeking above fiery red sauce
    const cubes = [
      [cx - 13, rimY - 2, 6, 4],
      [cx - 3,  rimY - 5, 7, 5],
      [cx + 8,  rimY - 3, 6, 4],
      [cx - 8,  rimY + 3, 6, 4],
      [cx + 3,  rimY + 3, 6, 4],
      [cx + 14, rimY + 2, 5, 3]
    ];
    for (let i = 0; i < cubes.length; i++) {
      const [bx, by, cw, ch] = cubes[i];
      const bob = Math.round(Math.sin(phase + i * 1.2) * 0.4);
      // Sauce ring outline around cube
      for (let dy = -1; dy <= ch + 1; dy++) {
        for (let dx = -1; dx <= cw + 1; dx++) {
          if (dx >= 0 && dx < cw && dy >= 0 && dy < ch) {
            let c = 15;
            if (dy <= 1) c = 16;
            else if (dy === ch - 1 || dx === cw - 1) c = 14;
            setPx(bx + dx, by + dy + bob, c);
          } else if (dy === ch) {
            setPx(bx + dx, by + dy + bob, 7);
          }
        }
      }
    }

    // 6. Chopped emerald green scallions sprinkled across top
    const scallions = [
      [cx - 10, rimY - 1], [cx - 2, rimY - 4], [cx + 5, rimY - 1],
      [cx + 11, rimY - 2], [cx - 6, rimY + 2], [cx + 2, rimY + 2],
      [cx + 9, rimY + 4], [cx - 14, rimY + 2], [cx + 1, rimY - 7]
    ];
    for (const [sx, sy] of scallions) {
      setPx(sx, sy, 18);
      setPx(sx + 1, sy, 19);
      setPx(sx, sy + 1, 17);
    }

    // 7. Bubbling chili oil highlights pulsing playfully!
    const bubbles = [
      [cx - 16, rimY - 1, 0.0],
      [cx + 6,  rimY - 6, 1.8],
      [cx - 1,  rimY + 6, 3.4],
      [cx + 15, rimY + 4, 5.0]
    ];
    for (const [bx, by, off] of bubbles) {
      const p = Math.sin(phase * 2 + off);
      if (p > 0.25) {
        setPx(bx, by, 11);
        if (p > 0.65) {
          setPx(bx + 1, by, 10);
          setPx(bx, by - 1, 10);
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
      { bx: 24, by: 25, h: 17, off: 0.0, amp: 2.0 },
      { bx: 36, by: 22, h: 18, off: 2.1, amp: 2.2 },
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
        const x = Math.round(w.bx + Math.sin(u * 4.6 - phase + w.off) * w.amp);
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
    drawMapoTofu(t);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return mapo_tofu_16bit;
}
]);
