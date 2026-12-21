window.pixelBatch("2161-16bit",[
function(){
const beefbowl_16bit = (() => {
  // 牛丼　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [32, 20, 34],      // 1: K dark chromatic outline
    // Deep indigo striped ceramic bowl
    [20, 29, 62],      // 2: bowl darkest stripe / shadow
    [33, 49, 98],      // 3: bowl indigo stripe base
    [54, 79, 140],     // 4: bowl indigo mid / light stripe
    [94, 128, 189],    // 5: bowl indigo highlight
    [154, 186, 228],   // 6: bowl specular gloss
    [176, 178, 198],   // 7: cream bowl inner shade
    [224, 226, 236],   // 8: cream bowl stripe / rim mid
    [252, 250, 244],   // 9: cream bowl highlight
    // Rice
    [194, 198, 210],   // 10: rice shadow crease
    [230, 232, 236],   // 11: rice mid
    [255, 252, 242],   // 12: rice bright grain
    // Simmered sliced beef
    [66, 28, 20],      // 13: beef deep crevice / soy tare
    [107, 47, 29],     // 14: beef dark brown
    [150, 72, 42],     // 15: beef mid brown
    [194, 108, 62],    // 16: beef warm highlight
    [226, 152, 92],    // 17: beef glossy rim
    [255, 234, 186],   // 18: tare specular glint
    // Translucent golden caramelized onions
    [156, 102, 28],    // 19: onion shadow
    [204, 146, 46],    // 20: onion amber mid
    [238, 192, 82],    // 21: onion golden
    [252, 228, 138],   // 22: onion translucent light
    [255, 248, 204],   // 23: onion shine
    // Steam (drawn post-outline)
    [208, 222, 240],   // 24: steam cool edge
    [244, 249, 255]    // 25: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function fillBowl(cx, rimY) {
    const rx = 28;
    const botY = 62;
    // Foot ring first
    for (let y = botY - 5; y <= botY; y++) {
      const t = (y - (botY - 5)) / 5;
      const hw = 13.5 - t * 1.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = 3;
        if (y === botY) c = 2;
        else if (u < -0.45) c = 5;
        else if (u > 0.4) c = 2;
        else if (y === botY - 5) c = 1;
        setPx(x, y, c);
      }
    }
    // Back upper rim arch (seen behind toppings)
    for (let y = rimY - 12; y <= rimY + 2; y++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / 11;
        if (nx * nx + ny * ny <= 1.0 && ny < 0.1) {
          const dist = nx * nx + ny * ny;
          let c = 7;
          if (dist > 0.84) c = nx < 0.1 ? 9 : 8;
          else if (dist > 0.72) c = 3;
          setPx(x, y, c);
        }
      }
    }
    // Outer curved body of deep indigo vertical-striped donburi
    for (let y = rimY - 1; y <= botY - 4; y++) {
      const v = (y - (rimY - 1)) / (botY - 4 - (rimY - 1));
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.25)));
      const hw = Math.max(12.5, rx * (0.44 + 0.56 * curve));
      // Rim ellipse edge curves downward in front
      const frontRimY = rimY + 9.2 * Math.sqrt(Math.max(0, 1 - 0));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const rimArc = rimY + 8.5 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        if (y < rimArc) continue;
        // Perspective-wrapped vertical stripe phase
        const ang = Math.asin(Math.max(-1, Math.min(1, u)));
        const stripeWave = Math.sin(ang * 10.5);
        const isLightStripe = stripeWave > 0.52;
        const isDeepLine = stripeWave < -0.55;
        let c;
        if (isLightStripe) {
          if (u < -0.3) c = 9;
          else if (u < 0.35) c = 8;
          else c = 7;
        } else {
          if (u < -0.55) c = 5;
          else if (u < -0.15) c = isDeepLine ? 3 : 4;
          else if (u < 0.35) c = isDeepLine ? 2 : 3;
          else c = 2;
        }
        // Subtle glossy vertical ceramic highlight on left curve
        if (u > -0.68 && u < -0.52 && v > 0.14 && v < 0.68) {
          c = isLightStripe ? 9 : 6;
        }
        // Cream rim band along top edge
        if (y < rimArc + 2.2) {
          c = u < -0.2 ? 9 : (u < 0.45 ? 8 : 7);
        }
        // Bottom curve shadow
        if (v > 0.88) c = 2;
        else if (v > 0.80 && !isLightStripe) c = 2;
        setPx(x, y, c);
      }
    }
  }

  function fillRiceMound(cx, rimY) {
    for (let y = rimY - 12; y <= rimY + 10; y++) {
      for (let x = cx - 25; x <= cx + 25; x++) {
        const nx = (x - cx) / 25;
        const ny = (y - (rimY + 1)) / 12.5;
        const rimArc = rimY + 8.5 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.96));
        if (y >= rimArc) continue;
        if (nx * nx + ny * ny <= 0.96) {
          const g = Math.sin(x * 1.45 + Math.cos(y * 1.1) * 1.4) + Math.cos(y * 1.85 - x * 0.4);
          let c = 11;
          if (g > 0.72) c = 12;
          else if (g < -0.85) c = 10;
          if (ny > 0.35 && g < 0.2) c = 10;
          if (ny < -0.35 && nx < 0.2 && g > -0.2) c = 12;
          setPx(x, y, c);
        }
      }
    }
  }

  function drawRibbon(pts, width, colorFn) {
    const steps = 32;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const mt = 1 - t;
      const px = mt * mt * pts[0] + 2 * mt * t * pts[2] + t * t * pts[4];
      const py = mt * mt * pts[1] + 2 * mt * t * pts[3] + t * t * pts[5];
      const w = width * (0.6 + 0.45 * Math.sin(t * Math.PI));
      const ri = Math.ceil(w);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= w) {
            setPx(px + dx, py + dy, colorFn(t, dx / w, dy / w, d / w));
          }
        }
      }
    }
  }

  function drawToppings(cx, rimY, shinePhase) {
    const rimLimit = x => rimY + 8.1 * Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / 26.5, 2) * 0.95));
    const clampRim = (px, py) => py < rimLimit(px);

    // Helper that respects bowl front rim so toppings sit cleanly inside bowl
    function tPx(x, y, c) {
      const xi = Math.round(x), yi = Math.round(y);
      if (clampRim(xi, yi)) setPx(xi, yi, c);
    }

    // Layer of golden caramelized onions + beef slices piled generously
    function beefSlice(x0, y0, xm, ym, x1, y1, w, idx) {
      const steps = 28;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const mt = 1 - t;
        const px = mt * mt * x0 + 2 * mt * t * xm + t * t * x1;
        const py = mt * mt * y0 + 2 * mt * t * ym + t * t * y1;
        const ww = w * (0.68 + 0.35 * Math.sin(t * Math.PI));
        const ri = Math.ceil(ww);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= ww) {
              const fold = Math.sin(t * 7 + idx * 1.9 + dx * 0.45);
              let c = 15;
              if (d > ww - 1.05 && dy > 0) c = 13;
              else if (dy < -ww * 0.35) c = fold > 0.2 ? 17 : 16;
              else if (dy > ww * 0.28 || fold < -0.55) c = 14;
              // Moving tare gloss glint
              const glintDist = Math.abs((px + dx - (cx - 18 + shinePhase * 38)) * 0.7 + (py + dy - (rimY - 6)) * 0.6);
              if (glintDist < 2.2 && dy < 0.2 && fold > -0.1) c = 18;
              else if (glintDist < 4.0 && dy < 0.4 && fold > 0.35) c = 17;
              tPx(px + dx, py + dy, c);
            }
          }
        }
      }
    }

    function onionStrip(x0, y0, xm, ym, x1, y1, w, idx) {
      const steps = 24;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const mt = 1 - t;
        const px = mt * mt * x0 + 2 * mt * t * xm + t * t * x1;
        const py = mt * mt * y0 + 2 * mt * t * ym + t * t * y1;
        const ww = w * (0.65 + 0.38 * Math.sin(t * Math.PI));
        const ri = Math.ceil(ww);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= ww) {
              let c = 20;
              if (d > ww - 0.85 && dy > 0.2) c = 19;
              else if (dy < -ww * 0.25) c = 22;
              else if (d < ww * 0.48 && (idx % 2 === 0)) c = 21;
              const glintDist = Math.abs(px + dx - (cx - 16 + shinePhase * 36) + (py + dy - rimY) * 0.5);
              if (glintDist < 2.1 && dy < 0) c = 23;
              tPx(px + dx, py + dy, c);
            }
          }
        }
      }
    }

    // Back row slices
    beefSlice(cx - 21, rimY - 2, cx - 10, rimY - 12, cx + 2, rimY - 7, 3.8, 1);
    onionStrip(cx - 6, rimY - 10, cx + 4, rimY - 16, cx + 16, rimY - 9, 2.3, 2);
    beefSlice(cx + 3, rimY - 8, cx + 14, rimY - 13, cx + 23, rimY - 3, 3.8, 3);
    // Mid overlapping mound
    onionStrip(cx - 18, rimY - 1, cx - 8, rimY - 9, cx + 3, rimY - 4, 2.4, 4);
    beefSlice(cx - 12, rimY - 1, cx - 1, rimY - 11, cx + 12, rimY - 4, 4.1, 5);
    onionStrip(cx - 2, rimY - 5, cx + 9, rimY - 10, cx + 19, rimY - 1, 2.3, 6);
    // Front lush layers (letting small crisp bits of white rice show on far edges!)
    beefSlice(cx - 19, rimY + 2, cx - 9, rimY - 5, cx + 1, rimY + 2, 3.6, 7);
    beefSlice(cx + 0, rimY + 1, cx + 10, rimY - 6, cx + 20, rimY + 2, 3.6, 8);
    onionStrip(cx - 10, rimY - 2, cx - 1, rimY - 7, cx + 8, rimY - 1, 2.2, 9);
    beefSlice(cx - 6, rimY + 2, cx + 2, rimY - 3, cx + 11, rimY + 3, 3.1, 10);
    // Top translucent caramelized onion crown
    onionStrip(cx - 11, rimY - 8, cx - 2, rimY - 13, cx + 7, rimY - 8, 2.1, 11);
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
      { bx: 24, by: 25, h: 17, off: 0.0, amp: 2.0 },
      { bx: 37, by: 22, h: 19, off: 2.1, amp: 2.3 },
      { bx: 48, by: 26, h: 15, off: 4.2, amp: 1.8 }
    ];
    for (const st of strands) {
      const riseShift = ((t + st.off * 8) % N) / N;
      const startY = st.by - Math.round(riseShift * 3);
      for (let k = 0; k < st.h; k++) {
        const u = k / st.h;
        // Fade/break gently near top via pixel thinning (strictly opaque alpha!)
        if (u > 0.72 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(startY - k);
        if (y < 5 || y >= S - 3) continue;
        const x = Math.round(st.bx + Math.sin(u * 4.5 - phase + st.off) * st.amp);
        if (out[y * S + x] !== 0) continue;
        out[y * S + x] = u > 0.55 ? 24 : 25;
        if (u < 0.62 && x + 1 < S - 3 && out[y * S + x + 1] === 0) {
          out[y * S + x + 1] = u < 0.35 ? 25 : 24;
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
    const shinePhase = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 2 - Math.PI / 2);
    fillBowl(36, 36);
    fillRiceMound(36, 36);
    drawToppings(36, 36, shinePhase);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return beefbowl_16bit;
},
function(){
const ochazuke_16bit = (() => {
  // お茶漬け　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 30, 36],      // 1: K dark chromatic outline
    // Celadon shallow chawan bowl
    [54, 88, 82],      // 2: celadon deep shadow
    [82, 130, 120],    // 3: celadon shade
    [122, 174, 160],   // 4: celadon mid
    [168, 214, 200],   // 5: celadon highlight
    [214, 240, 232],   // 6: celadon rim / glaze shine
    [244, 250, 246],   // 7: crisp specular
    [168, 158, 138],   // 8: unglazed warm clay foot shadow
    [206, 194, 172],   // 9: warm clay foot mid
    // Light green tea broth
    [122, 158, 84],    // 10: tea deep edge shadow
    [162, 198, 110],   // 11: tea mid green
    [194, 224, 140],   // 12: tea light
    [224, 244, 184],   // 13: tea ripple crest / sheen
    [246, 254, 226],   // 14: crisp tea glint
    // White rice mound
    [186, 196, 184],   // 15: rice soaked shadow
    [224, 232, 222],   // 16: rice mid
    [252, 252, 244],   // 17: rice bright grain
    // Shredded nori seaweed
    [22, 34, 26],      // 18: nori deep
    [36, 56, 40],      // 19: nori dark green-black
    [58, 84, 58],      // 20: nori highlight
    // Tiny toasted arare rice crackers
    [168, 112, 42],    // 21: arare shade
    [224, 168, 66],    // 22: arare mid
    [250, 216, 118],   // 23: arare light
    [255, 242, 186]    // 24: arare crisp glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawShallowBowl(cx, rimY) {
    const rx = 28;
    const ry = 13.5;
    const botY = 57;

    // Warm clay shallow foot ring
    for (let y = botY - 4; y <= botY; y++) {
      const t = (y - (botY - 4)) / 4;
      const hw = 12.2 - t * 1.1;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, y === botY ? 8 : (u < -0.2 ? 9 : 8));
      }
    }

    // Exterior shallow celadon bowl curve
    for (let y = rimY; y <= botY - 3; y++) {
      const v = (y - rimY) / (botY - 3 - rimY);
      const curve = Math.pow(Math.max(0, 1 - v * v), 0.52);
      const hw = Math.max(12.2, rx * curve);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = 4;
        if (u < -0.58) c = 5;
        else if (u < -0.1) c = 4;
        else if (u < 0.45) c = 3;
        else c = 2;
        if (u > -0.68 && u < -0.5 && v > 0.16 && v < 0.62) c = 6;
        if (v > 0.85) c = 2;
        // Subtle vertical celadon crackle-glaze flute hint
        if ((x - cx) % 9 === 0 && v > 0.15 && v < 0.78 && u > -0.5 && u < 0.5) {
          c = u < 0 ? 5 : 3;
        }
        setPx(x, y, c);
      }
    }

    // Wide shallow bowl rim & inner lip
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.78) {
          let c = 5;
          if (ny < -0.25) c = nx < 0.25 ? 6 : 5;
          else if (nx < -0.55) c = 7;
          else if (ny > 0.55) c = nx < 0 ? 6 : 4;
          else c = 4;
          if (d > 0.94 && ny > 0.2) c = 2;
          setPx(x, y, c);
        } else if (d < 0.78 && d >= 0.65) {
          setPx(x, y, ny < 0 ? 3 : 4);
        }
      }
    }
  }

  function drawTeaSurface(cx, rimY, t) {
    const rx = 23.2;
    const ry = 10.6;
    const rPhase1 = ((t / N) * 1.0) % 1.0;
    const rPhase2 = ((t / N) + 0.5) % 1.0;

    for (let y = Math.round(rimY - ry); y <= Math.round(rimY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        const d = Math.sqrt(d2);
        let c = 11;
        if (d > 0.88) c = ny < 0 ? 10 : 12;
        else if (ny < -0.2 && nx < 0.3) c = 12;
        // Expanding crisp concentric ripples from the rice mound outward
        const rad1 = 0.42 + rPhase1 * 0.54;
        const rad2 = 0.42 + rPhase2 * 0.54;
        const onR1 = Math.abs(d - rad1) < 0.048;
        const onR2 = Math.abs(d - rad2) < 0.042;
        if ((onR1 && rPhase1 < 0.88) || (onR2 && rPhase2 < 0.88)) {
          c = ny < 0.15 ? 14 : 13;
        }
        // Subtle calm highlight arc near front-left
        if (ny > 0.25 && nx < -0.25 && d > 0.66 && d < 0.78) {
          c = 13;
        }
        setPx(x, y, c);
      }
    }
  }

  function drawRiceMound(cx, rimY) {
    const rx = 14.5;
    const baseY = rimY + 2.5;
    const topY = rimY - 12;
    for (let y = topY; y <= baseY + 3; y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - (baseY - 2.5)) / 12.2;
        if (ny > 0.34 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.92))) continue;
        const dome = nx * nx + (ny < 0 ? ny * ny * 0.95 : ny * ny * 1.9);
        if (dome > 0.92) continue;
        // Distinct plump rice grains
        const g = Math.sin(x * 1.55 + Math.sin(y * 1.2) * 1.1) + Math.cos(y * 1.95 - x * 0.5);
        let c = 16;
        if (y > baseY - 0.5) c = 15; // soaked base seam
        else if (g > 0.62) c = 17;
        else if (g < -0.78) c = 15;
        if (ny < -0.35 && nx < 0.2 && g > -0.3) c = 17;
        if (dome > 0.76 && y < baseY) c = 15;
        setPx(x, y, c);
      }
    }
  }

  function drawNori(cx, rimY) {
    const strips = [
      [cx - 6, rimY - 10, cx + 1, rimY - 9, 1],
      [cx - 2, rimY - 11, cx + 5, rimY - 7, 1],
      [cx - 8, rimY - 7, cx - 1, rimY - 4, 1],
      [cx + 0, rimY - 7, cx + 7, rimY - 5, 1],
      [cx - 4, rimY - 5, cx + 3, rimY - 2, 1],
      [cx - 1, rimY - 10, cx + 2, rimY - 4, 1],
      [cx - 6, rimY - 9, cx + 1, rimY - 5, 1]
    ];
    for (let s = 0; s < strips.length; s++) {
      const [x0, y0, x1, y1] = strips[s];
      const steps = 14;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const px = x0 + (x1 - x0) * u;
        const py = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * (s % 2 === 0 ? -0.9 : 0.7);
        const c = (i % 5 === 1 && s < 4) ? 20 : ((i + s) % 3 === 0 ? 18 : 19);
        setPx(px, py, c);
        if (i > 1 && i < steps - 1) {
          setPx(px, py + 1, 18);
        }
      }
    }
  }

  function drawArare(cx, rimY, t) {
    const phase = (t / N) * Math.PI * 2;
    const crackers = [
      { x: cx - 16, y: rimY - 2, p: 0.0, r: 2.0 },
      { x: cx - 15, y: rimY + 5, p: 1.7, r: 1.8 },
      { x: cx - 7,  y: rimY + 7, p: 3.1, r: 2.0 },
      { x: cx + 9,  y: rimY + 6, p: 4.5, r: 1.9 },
      { x: cx + 16, y: rimY + 2, p: 2.3, r: 2.0 },
      { x: cx + 15, y: rimY - 4, p: 5.2, r: 1.7 },
      { x: cx - 11, y: rimY - 6, p: 0.9, r: 1.6 }
    ];
    for (const k of crackers) {
      const bob = Math.round(Math.sin(phase * 2 + k.p) * 0.75);
      const ax = k.x;
      const ay = k.y + bob;
      // Subtle tea meniscus ring under each floating arare
      for (let dx = -2; dx <= 2; dx++) {
        setPx(ax + dx, ay + 2, 10);
      }
      setPx(ax - 1, ay, 22); setPx(ax, ay, 23); setPx(ax + 1, ay, 22);
      setPx(ax - 1, ay + 1, 21); setPx(ax, ay + 1, 22); setPx(ax + 1, ay + 1, 21);
      setPx(ax, ay - 1, 23);
      if (Math.sin(phase * 2 + k.p) > 0.35) setPx(ax, ay - 1, 24);
    }
    // 2 tiny crisp extra arare crumbs resting on the rice slope
    setPx(cx - 5, rimY - 3, 23); setPx(cx - 4, rimY - 3, 21);
    setPx(cx + 5, rimY - 4, 23); setPx(cx + 6, rimY - 4, 21);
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
    drawShallowBowl(36, 33);
    drawTeaSurface(36, 33, t);
    drawRiceMound(36, 33);
    drawNori(36, 33);
    drawArare(36, 33, t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return ochazuke_16bit;
},
function(){
const yakisoba_16bit = (() => {
  // 焼きそば　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 22, 32],      // 1: K dark chromatic outline
    // White oval ceramic plate
    [134, 146, 174],   // 2: plate bottom shadow
    [176, 188, 212],   // 3: plate shade
    [214, 222, 238],   // 4: plate mid
    [240, 244, 250],   // 5: plate light
    [255, 254, 248],   // 6: plate bright rim
    // Warm rich brown sauce yakisoba noodles (clearer contrast!)
    [72, 30, 18],      // 7: noodle deep sauce crease
    [122, 58, 26],     // 8: noodle dark brown
    [168, 88, 38],     // 9: noodle mid sauce brown
    [212, 130, 60],    // 10: noodle warm light
    [240, 176, 98],    // 11: noodle highlight
    [255, 236, 186],   // 12: moving sauce sheen
    // Yellow-green ruffled cabbage pieces
    [66, 118, 26],     // 13: cabbage shadow
    [122, 188, 42],    // 14: cabbage mid
    [178, 232, 82],    // 15: cabbage bright
    [224, 252, 152],   // 16: cabbage crisp leaf edge
    // Thin orange carrot julienne strips
    [178, 58, 18],     // 17: carrot shade
    [236, 108, 30],    // 18: carrot mid
    [255, 176, 82],    // 19: carrot highlight
    // Steam (post-outline)
    [210, 224, 242],   // 20: steam edge
    [245, 250, 255]    // 21: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawOvalPlate(cx, cy) {
    const rx = 29;
    const ry = 14.5;
    for (let y = Math.round(cy + 2); y <= Math.round(cy + ry + 5.2); y++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        const nx = (x - cx) / (rx * 0.96);
        const ny = (y - (cy + 4.4)) / ry;
        if (nx * nx + ny * ny <= 1.0) {
          setPx(x, y, y > cy + ry + 1.8 ? 2 : (nx < -0.35 ? 4 : 3));
        }
      }
    }
    for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 5;
        if (d > 0.88) c = ny < 0.1 || nx < -0.3 ? 6 : 4;
        else if (d > 0.72) c = ny < 0 ? 3 : 4;
        else c = nx < 0.15 ? 5 : 4;
        if (ny > 0.60 && d < 0.92 && d > 0.80) c = 6;
        setPx(x, y, c);
      }
    }
  }

  function drawYakisobaBase(cx, cy) {
    const rx = 23.0;
    const topY = cy - 17.5;
    const botY = cy + 9.8;
    for (let y = Math.round(topY); y <= Math.round(botY); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - (cy - 1.5)) / 15.2;
        if (ny > 0.74 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.9))) continue;
        const hill = nx * nx + Math.pow(ny < 0 ? ny * 0.98 : ny * 1.32, 2);
        const lump = Math.sin(x * 0.55) * 0.08 + Math.cos(x * 0.9 + y * 0.4) * 0.05;
        if (hill + lump <= 0.96) {
          setPx(x, y, ny > 0.42 ? 7 : 8);
        }
      }
    }
  }

  function drawNoodleStrands(cx, cy, shinePhase) {
    const strands = [
      [-19,  2, -10, -5,  -2,  2,  7, -3],
      [-17, -2,  -7,-10,   2, -3, 13, -9],
      [-13, -8,  -4,-14,   6, -8, 15, -3],
      [-20,  5,  -9,  2,   1,  8, 14,  4],
      [-12,  7,  -2,  2,   8,  8, 19,  3],
      [ -8,-12,   0,-16,   9,-11, 16, -5],
      [ -3, -8,   5,-13,  13, -6, 20, -1],
      [-16,  0,  -5, -6,   4,  1, 17, -3],
      [ -9,  3,   1, -2,  10,  4, 19,  0],
      [-19,  1, -13, -7,  -5, -1,  4, -6],
      [-14,  6,  -6, -1,   3,  5, 11,  1],
      [ -6, -4,   2,-10,  11, -3, 18,  2],
      [-10,-10,  -2, -7,   6,-14, 13, -9],
      [-17,  4, -10,  8,  -1,  2,  9,  7],
      [  2,  6,   9,  1,  15,  5, 20,  2],
      [ -4, -1,   4, -6,  12,  0, 17, -4]
    ];

    const shineX = cx - 18 + shinePhase * 36;
    for (let s = 0; s < strands.length; s++) {
      const a = strands[s];
      const steps = 30;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const mt = 1 - t;
        const x = cx + mt * mt * mt * a[0] + 3 * mt * mt * t * a[2] + 3 * mt * t * t * a[4] + t * t * t * a[6];
        const y = cy + mt * mt * mt * a[1] + 3 * mt * mt * t * a[3] + 3 * mt * t * t * a[5] + t * t * t * a[7] + Math.sin(t * Math.PI * 3 + s) * 1.15;
        const nearShine = Math.abs((x - shineX) * 0.78 + (y - (cy - 5)) * 0.5) < 2.8;
        setPx(x, y + 1.5, 7);
        setPx(x, y + 0.5, 9);
        setPx(x, y - 0.5, nearShine && (i % 3 !== 0) ? 12 : (t > 0.15 && t < 0.85 ? 10 : 9));
        if (y < cy + 3 && s % 2 === 0) {
          setPx(x, y - 1.1, nearShine ? 12 : 11);
        }
      }
    }
  }

  function drawVeggies(cx, cy) {
    // Crisp angular ruffled cabbage squares/chunks (not smooth round ovals!)
    const cabbages = [
      { x: cx - 12, y: cy - 3, w: 3.6, h: 2.6, rot: -0.35 },
      { x: cx + 7,  y: cy - 8, w: 3.5, h: 2.5, rot: 0.42 },
      { x: cx + 11, y: cy + 3, w: 3.2, h: 2.3, rot: -0.25 },
      { x: cx - 1,  y: cy - 11,w: 3.0, h: 2.2, rot: 0.25 },
      { x: cx - 3,  y: cy + 4, w: 3.0, h: 2.1, rot: 0.35 }
    ];
    for (const cb of cabbages) {
      const ca = Math.cos(cb.rot), sa = Math.sin(cb.rot);
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const lx = dx * ca + dy * sa;
          const ly = -dx * sa + dy * ca;
          const ruff = Math.sin(lx * 1.4 + ly * 1.2) * 0.4;
          if (Math.abs(lx) > cb.w + ruff || Math.abs(ly) > cb.h + ruff * 0.6) continue;
          // Crisp dark cabbage border separation against brown noodles
          const isEdge = Math.abs(lx) > cb.w - 0.7 || Math.abs(ly) > cb.h - 0.7;
          let c = 14;
          if (isEdge && dy >= 0) c = 13;
          else if (ly < -0.5) c = 15;
          if (Math.abs(lx) < cb.w - 1.5 && ly < -0.6) c = 16;
          if (Math.abs(lx + ly * 0.4) < 0.45 && ly < 1.2) c = 16; // pale cabbage leaf vein!
          setPx(cb.x + dx, cb.y + dy, c);
        }
      }
    }
    // Thin crisp orange carrot julienne slivers
    const carrots = [
      [cx - 8, cy - 8, cx - 1, cy - 5],
      [cx + 1, cy - 2, cx + 8, cy - 4],
      [cx - 16, cy + 2, cx - 9, cy + 4],
      [cx + 5, cy + 5, cx + 13, cy + 3],
      [cx + 11, cy - 5, cx + 17, cy - 1]
    ];
    for (const [x0, y0, x1, y1] of carrots) {
      for (let i = 0; i <= 12; i++) {
        const u = i / 12;
        const px = x0 + (x1 - x0) * u;
        const py = y0 + (y1 - y0) * u;
        setPx(px, py + 1, 17);
        setPx(px, py, u > 0.2 && u < 0.72 ? 19 : 18);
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
      { bx: 24, by: 25, h: 16, off: 0.2, amp: 2.0 },
      { bx: 36, by: 20, h: 15, off: 2.4, amp: 2.2 },
      { bx: 48, by: 26, h: 15, off: 4.5, amp: 1.8 }
    ];
    for (const w of wisps) {
      const lift = ((t + Math.round(w.off * 7)) % N) / N;
      const sy = w.by - Math.round(lift * 3);
      for (let k = 0; k < w.h; k++) {
        const u = k / w.h;
        if (u > 0.70 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
        const y = Math.round(sy - k);
        if (y < 5 || y >= S - 3) continue;
        const x = Math.round(w.bx + Math.sin(u * 4.8 - phase + w.off) * w.amp);
        if (out[y * S + x] !== 0) continue;
        out[y * S + x] = u > 0.56 ? 20 : 21;
        if (u < 0.62 && out[y * S + x + 1] === 0) {
          out[y * S + x + 1] = u < 0.35 ? 21 : 20;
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
    const shinePhase = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 2 - Math.PI / 2);
    drawOvalPlate(36, 44);
    drawYakisobaBase(36, 39);
    drawNoodleStrands(36, 39, shinePhase);
    drawVeggies(36, 39);
    applyOutline();
    drawSteam(t);
    flush();
    return canvas;
  };
})();
return yakisoba_16bit;
},
function(){
const sashimi_16bit = (() => {
  // 刺身　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [42, 16, 28],      // 1: K dark chromatic outline
    // Deep side wall of maguro akami slice
    [82, 14, 28],      // 2: deep ruby side shadow
    [122, 22, 38],     // 3: dark red side face
    [156, 32, 48],     // 4: side bevel mid
    // Moist top-front cut face
    [186, 36, 50],     // 5: rich akami deep red
    [216, 52, 62],     // 6: akami vibrant red
    [238, 78, 82],     // 7: moist upper red
    [252, 118, 116],   // 8: soft rose highlight
    // Soft translucent pale diagonal sinew striations
    [244, 152, 148],   // 9: subtle sinew mid
    [255, 198, 192],   // 10: pale soft sinew
    // Moving glossy wet sheen
    [255, 232, 228],   // 11: glossy sheen soft
    [255, 252, 248]    // 12: crisp white wet specular
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function renderSlice(t) {
    const phase = (t / N) * Math.PI * 2;
    const flexAmt = Math.sin(phase) * 2.2;
    const sheenPos = ((t / N) * 1.35 - 0.18);

    const cx = 33.5, cy = 33.5;
    const ux = 0.84, uy = -0.54;
    const nx = 0.54, ny = 0.84;

    const halfLen = 27.0;
    const thickDepth = 9.2;
    for (let iu = -56; iu <= 56; iu++) {
      const u = iu / 56;
      // Slightly natural tapered ends so it reads as hand-sliced sashimi rather than a bar
      const taper = Math.pow(Math.max(0.05, 1 - Math.pow(Math.abs(u), 2.8)), 0.48) * (0.94 + 0.08 * u);
      const hw = 11.4 * taper;
      const bend = flexAmt * (u * u * 0.85 - 0.25);
      const bx = cx + u * halfLen * ux + bend * nx;
      const by = cy + u * halfLen * uy + bend * ny;
      for (let d = thickDepth; d >= 0; d -= 0.7) {
        for (let iv = -24; iv <= 24; iv++) {
          const v = iv / 24;
          const px = bx + v * hw * nx + d * 0.18;
          const py = by + v * hw * ny + d;
          let c = 3;
          if (d > thickDepth - 2.2) c = 2;
          else if (d < 2.2 && v > 0.4) c = 4;
          if (((Math.round(iu * 0.35 + d * 0.4)) % 7 === 0) && d < thickDepth - 2.0) c = 2;
          setPx(px, py, c);
        }
      }
    }

    for (let iu = -56; iu <= 56; iu++) {
      const u = iu / 56;
      const taper = Math.pow(Math.max(0.05, 1 - Math.pow(Math.abs(u), 2.8)), 0.48) * (0.94 + 0.08 * u);
      const hw = 11.4 * taper;
      const bend = flexAmt * (u * u * 0.85 - 0.25);
      const bx = cx + u * halfLen * ux + bend * nx;
      const by = cy + u * halfLen * uy + bend * ny;
      for (let iv = -24; iv <= 24; iv++) {
        const v = iv / 24;
        const px = bx + v * hw * nx;
        const py = by + v * hw * ny;
        let c = 6;
        if (v < -0.58) c = 7;
        else if (v > 0.56) c = 5;
        if (u < -0.45 && v > 0.2) c = 5;
        if (v < -0.78) c = 8;
        // Soft flowing natural sinew marbling lines
        const sinewCoord = u * 4.2 + v * 1.25 + Math.sin(v * 2.4 + u * 0.6) * 0.25;
        const sMod = sinewCoord - Math.floor(sinewCoord);
        if (Math.abs(u) < 0.88 && Math.abs(v) < 0.88) {
          if (Math.abs(sMod - 0.5) < 0.048) {
            c = v < 0.12 ? 10 : 9;
          } else if (Math.abs(sMod - 0.5) < 0.095 && v < -0.05) {
            c = 8;
          }
        }
        // Moving crisp glossy wet sheen sweeping diagonally across cut edge
        const su = (u + 1) * 0.5;
        const sheenDist = Math.abs(su - sheenPos + v * 0.16);
        if (sheenPos > -0.1 && sheenPos < 1.15) {
          if (sheenDist < 0.046 && v < 0.42) c = 12;
          else if (sheenDist < 0.105 && v < 0.55) c = c === 10 ? 12 : 11;
          else if (sheenDist < 0.16 && v < 0.2 && c < 8) c = 8;
        }
        if (v < -0.82 && u > -0.62 && u < 0.52) {
          c = (Math.abs(u) < 0.22) ? 11 : 8;
        }
        setPx(px, py, c);
      }
    }

    for (let iu = -52; iu <= 52; iu++) {
      const u = iu / 52;
      const taper = Math.pow(Math.max(0.05, 1 - Math.pow(Math.abs(u), 2.8)), 0.48) * (0.94 + 0.08 * u);
      const hw = 11.4 * taper;
      const bend = flexAmt * (u * u * 0.85 - 0.25);
      const px = cx + u * halfLen * ux + bend * nx + hw * nx;
      const py = cy + u * halfLen * uy + bend * ny + hw * ny + 0.8;
      setPx(px, py, 2);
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
    renderSlice(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return sashimi_16bit;
},
function(){
const cornsoup_16bit = (() => {
  // コーンポタージュ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 28, 44],      // 1: K dark chromatic outline
    // White ceramic bistro soup cup with left/right ear handles
    [122, 134, 162],   // 2: cup deep shadow
    [168, 180, 206],   // 3: cup shade
    [212, 220, 236],   // 4: cup mid
    [240, 244, 250],   // 5: cup light
    [255, 254, 248],   // 6: cup crisp white highlight
    // Velvety yellow corn potage
    [186, 120, 20],    // 7: soup edge shade
    [224, 160, 32],    // 8: soup warm mid
    [246, 200, 56],    // 9: soup bright yellow
    [255, 228, 108],   // 10: soup glossy highlight
    // Cream spiral swirl
    [255, 244, 200],   // 11: cream soft edge
    [255, 253, 240],   // 12: cream bright swirl
    // Corn kernels
    [214, 132, 16],    // 13: kernel shadow
    [248, 194, 34],    // 14: kernel mid
    [255, 238, 124],   // 15: kernel glint
    // Tiny popping soup bubbles
    [255, 250, 212]    // 16: bubble sheen
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawEar(side, cx, yMid) {
    // Classic rounded horizontal ear handle on left (-1) and right (+1)
    const ex = cx + side * 24.5;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const px = ex + dx;
        const py = yMid + dy;
        const nx = dx / 6.0;
        const ny = dy / 4.2;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        // Leave cute ear hole? Actually small thick flat ceramic lug looks cozy & reads crisp at 72px!
        // Let's add a tiny shadowed thumb indent underneath
        let c = 5;
        if (dy < -1.5) c = side < 0 ? 6 : 5;
        else if (dy > 1.5) c = side < 0 ? 3 : 2;
        else c = side < 0 ? 5 : 4;
        if (Math.abs(nx) < 0.35 && dy > -0.5 && dy < 2.2) c = 2;
        setPx(px, py, c);
      }
    }
  }

  function drawCup(cx, rimY) {
    const rx = 23.5;
    const ry = 10.6;
    const botY = 56;

    // Two rounded side ear handles
    drawEar(-1, cx, rimY + 7.5);
    drawEar(1, cx, rimY + 7.5);

    // Foot ring
    for (let y = botY - 4; y <= botY; y++) {
      const t = (y - (botY - 4)) / 4;
      const hw = 13.0 - t * 1.2;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        setPx(x, y, y === botY ? 2 : (u < -0.25 ? 4 : 3));
      }
    }

    // Cup rounded belly
    for (let y = rimY; y <= botY - 3; y++) {
      const v = (y - rimY) / (botY - 3 - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.2)));
      const hw = Math.max(13.0, rx * (0.55 + 0.45 * curve));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        let c = 5;
        if (u < -0.55) c = 6;
        else if (u < 0.1) c = 5;
        else if (u < 0.55) c = 4;
        else c = 3;
        if (u > 0.72 || v > 0.85) c = 2;
        if (u > -0.68 && u < -0.44 && v > 0.15 && v < 0.65) c = 6;
        // Subtle decorative horizontal embossed band near rim
        if (Math.abs(v - 0.18) < 0.05 && u > -0.7 && u < 0.7) {
          c = u < 0 ? 4 : 3;
        }
        setPx(x, y, c);
      }
    }

    // Rim ellipse
    for (let y = Math.round(rimY - ry - 1.5); y <= Math.round(rimY + ry + 1.5); y++) {
      for (let x = Math.round(cx - rx - 0.5); x <= Math.round(cx + rx + 0.5); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.76) {
          let c = 6;
          if (ny > 0.4 && nx > 0.3) c = 4;
          else if (ny < -0.4 && nx > 0.4) c = 4;
          else if (d > 0.93 && ny > 0.15) c = 3;
          setPx(x, y, c);
        } else if (d < 0.76 && d >= 0.64) {
          setPx(x, y, ny < 0 ? 3 : 4);
        }
      }
    }
  }

  function drawSoup(cx, rimY, t) {
    const rx = 20.0;
    const ry = 8.4;
    const spin = (t / N) * Math.PI * 2;
    for (let y = Math.round(rimY - ry); y <= Math.round(rimY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        let c = 9;
        if (r > 0.86) c = ny < 0.1 ? 7 : 8;
        else if (r > 0.70 && ny < -0.15) c = 8;
        else if (nx < -0.25 && ny > -0.1 && ny < 0.55) c = 10;

        // Rotating creamy white spiral swirl
        const ang = Math.atan2(ny, nx) - spin;
        const sp1 = Math.sin(r * 13.5 - ang * 1.0);
        if (r > 0.06 && r < 0.76 && sp1 > 0.66 - (1 - r) * 0.16) {
          c = sp1 > 0.82 ? 12 : 11;
        } else if (r <= 0.10) {
          c = 12;
        }
        setPx(x, y, c);
      }
    }

    // Floating plump yellow corn kernels (bob/rotate subtly with swirl)
    const kernels = [
      { rad: 0.42, ang0: 0.3 },
      { rad: 0.60, ang0: 1.85 },
      { rad: 0.35, ang0: 3.0 },
      { rad: 0.64, ang0: 4.15 },
      { rad: 0.50, ang0: 5.35 }
    ];
    for (const k of kernels) {
      const a = k.ang0 + spin * 0.18;
      const kx = Math.round(cx + Math.cos(a) * rx * k.rad);
      const ky = Math.round(rimY + Math.sin(a) * ry * k.rad);
      setPx(kx - 1, ky + 1, 13); setPx(kx, ky + 1, 13); setPx(kx + 1, ky + 1, 13);
      setPx(kx - 1, ky, 14);     setPx(kx, ky, 15);     setPx(kx + 1, ky, 14);
      setPx(kx, ky - 1, 15);
    }

    // Tiny bubbles appearing, growing, and popping seamlessly
    const bubbles = [
      { bx: cx - 10, by: rimY + 2, offset: 0 },
      { bx: cx + 9,  by: rimY - 3, offset: 18 },
      { bx: cx + 1,  by: rimY + 4, offset: 33 }
    ];
    for (const b of bubbles) {
      const bt = (t + b.offset) % N;
      if (bt >= 4 && bt < 16) {
        if (bt < 12) {
          setPx(b.bx, b.by, 16);
          if (bt >= 7) { setPx(b.bx + 1, b.by, 11); setPx(b.bx, b.by + 1, 7); }
        } else if (bt < 15) {
          // Crisp tiny pop ring
          setPx(b.bx - 1, b.by, 16);
          setPx(b.bx + 1, b.by, 16);
          setPx(b.bx, b.by - 1, 16);
          setPx(b.bx, b.by + 1, 11);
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
    drawCup(36, 29);
    drawSoup(36, 29, t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return cornsoup_16bit;
},
function(){
const currypan_16bit = (() => {
  // カレーパン　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 22, 18],      // 1: K dark chromatic outline
    // Golden-brown coarse panko fried crust
    [104, 52, 18],     // 2: crust deep shadow
    [156, 84, 24],     // 3: crust dark amber
    [206, 126, 36],    // 4: crust golden mid
    [238, 170, 62],    // 5: crust crispy light
    [255, 214, 118],   // 6: crust flaky glint
    // Thick white fluffy bread cross-section
    [186, 158, 120],   // 7: crumb deep pore / bottom shade
    [224, 200, 162],   // 8: crumb shade
    [244, 230, 198],   // 9: crumb mid
    [255, 248, 228],   // 10: crumb fluffy bright white-cream
    // Rich dark curry filling
    [54, 22, 12],      // 11: curry darkest shadow
    [90, 38, 18],      // 12: curry dark brown
    [134, 62, 24],     // 13: curry warm mid
    [176, 92, 34],     // 14: curry light edge
    [224, 152, 50],    // 15: potato chunk fleck
    [214, 88, 36],     // 16: carrot chunk fleck
    [252, 220, 148],   // 17: glossy hot curry sheen
    // Steam (post-outline)
    [210, 224, 242],   // 18: steam edge
    [245, 250, 255]    // 19: steam core
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function hash(x, y) {
    const n = Math.sin(x * 91.7 + y * 241.3) * 43758.5453;
    return n - Math.floor(n);
  }

  function drawHalvedCurrypan(t) {
    const phase = (t / N) * Math.PI * 2;
    const cx = 35, cy = 44;

    // 1. Rear rounded golden-brown coarse panko fried shell dome (plump half-piece!)
    for (let y = 19; y <= 57; y++) {
      for (let x = 9; x <= 61; x++) {
        const nx = (x - cx) / 24.8;
        const ny = (y - 39.5) / 19.2;
        const bump = (Math.sin(x * 1.15 + y * 0.7) * 0.042 + Math.cos(x * 0.65 - y * 1.25) * 0.042);
        const oval = nx * nx + (ny < 0 ? ny * ny * 0.86 : ny * ny * 1.25);
        if (oval > 1.0 + bump) continue;
        if (y > 54 && Math.abs(nx) < 0.78 && oval > 0.92 + bump) continue;
        const h = hash(x, y);
        const pankoCluster = Math.sin(x * 0.9 + Math.sin(y * 0.8)) * Math.cos(y * 1.1 - Math.sin(x * 0.6));
        let c = 4;
        if (ny > 0.42 || nx > 0.68) c = 2;
        else if (ny > 0.12 || nx > 0.42) c = 3;
        else if (ny < -0.45 && nx < 0.2) c = 5;
        // Coarse crunchy panko flakes
        if (pankoCluster > 0.55) c = Math.min(6, c + 1);
        else if (pankoCluster < -0.58) c = Math.max(2, c - 1);
        if (h > 0.88 && ny < -0.15) c = 6;
        else if (h < 0.11 && ny > -0.25) c = 2;
        setPx(x, y, c);
      }
    }

    // 2. Wide dramatic front cut cross-section: thick fluffy white bread ring
    const fcx = 35, fcy = 44.5;
    const rx = 21.5, ry = 12.2;
    for (let y = Math.round(fcy - ry - 1); y <= Math.round(fcy + ry + 1); y++) {
      for (let x = Math.round(fcx - rx - 1); x <= Math.round(fcx + rx + 1); x++) {
        const nx = (x - fcx) / rx;
        const ny = (y - fcy) / ry;
        const d = nx * nx + (ny < 0 ? ny * ny * 0.9 : ny * ny * 1.25);
        if (d > 1.0) continue;
        // Outer golden fried crust rim around the cut face
        if (d > 0.84) {
          const flk = hash(x * 2, y * 2);
          setPx(x, y, ny > 0.25 ? 3 : (flk > 0.55 ? 5 : 4));
          continue;
        }
        // Thick cream-white bread dough wall
        const h = hash(x, y);
        let c = 10;
        if (d > 0.72 && ny > 0.2) c = 8;
        else if (ny > 0.45) c = 8;
        else if (nx > 0.35 && ny > -0.1) c = 9;
        // Fluffy tiny bread air pores
        if (h < 0.085 && d < 0.79) c = 7;
        else if (h < 0.20 && d < 0.80) c = 8;
        setPx(x, y, c);
      }
    }

    // 3. Rich thick dark glossy curry filling recessed in the center pocket
    const crx = 12.8, cry = 6.9;
    const wobble = Math.sin(phase) * 0.7;
    const bulgedY = fcy + 0.8 + Math.sin(phase) * 0.65;
    for (let y = Math.round(bulgedY - cry - 2); y <= Math.round(bulgedY + cry + 2); y++) {
      for (let x = Math.round(fcx - crx - 1); x <= Math.round(fcx + crx + 1); x++) {
        const nx = (x - fcx) / crx;
        const ny = (y - bulgedY) / (cry + (nx * nx < 0.4 ? wobble * 0.45 : 0));
        const d = nx * nx + (ny < 0 ? ny * ny * 0.92 : ny * ny * 1.15);
        if (d > 1.0) continue;
        // Thick bread-curry contact edge shadow
        if (d > 0.82 && ny < 0.25) {
          setPx(x, y, 7);
          if (d > 0.88) continue;
        }
        const wave = Math.sin(nx * 4.5 + phase) * 0.5 + Math.cos(ny * 4.0 - phase) * 0.5;
        let c = 12;
        if (d > 0.78 || ny > 0.48) c = 11;
        else if (wave > 0.32 && ny < 0.25) c = 14;
        else if (wave > -0.15) c = 13;

        // Visible chunky potato & carrot flecks inside curry
        const pd = Math.hypot(x - (fcx - 4.2 + Math.sin(phase) * 0.4), y - (bulgedY + 1.0));
        if (pd < 2.1) c = pd < 1.2 ? 15 : 14;
        const cd = Math.hypot(x - (fcx + 4.8), y - (bulgedY + 1.6 + Math.cos(phase) * 0.3));
        if (cd < 1.6) c = 16;

        // Moving viscous glossy curry highlight
        const glintX = fcx - 2.0 + Math.sin(phase) * 3.8;
        const glintY = bulgedY - 1.8 + Math.cos(phase) * 0.8;
        const gd = Math.hypot((x - glintX) * 0.7, y - glintY);
        if (gd < 1.75) c = 17;
        else if (gd < 2.8 && ny < 0.05) c = 14;

        setPx(x, y, c);
      }
    }
    // Soft oozing curry bead resting neatly inside the lower white bread lip (no spike past outline!)
    const dripLen = 1 + Math.round((0.5 + 0.5 * Math.sin(phase)) * 1.4);
    for (let k = 0; k <= dripLen; k++) {
      const dx = fcx - 1;
      const dy = Math.round(bulgedY + cry - 1 + k);
      if (dy > 52) break;
      setPx(dx - 1, dy, 12);
      setPx(dx, dy, k === dripLen ? 17 : 13);
      setPx(dx + 1, dy, 11);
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

  function drawSingleSteam(t) {
    // One slender curling steam wisp rising smoothly from the hot curry opening
    const phase = (t / N) * Math.PI * 2;
    const h = 19;
    const baseY = 23 - Math.round(((t % N) / N) * 2);
    for (let k = 0; k < h; k++) {
      const u = k / h;
      if (u > 0.72 && ((k + Math.round(t / 3)) % 2 === 0)) continue;
      const y = Math.round(baseY - k);
      if (y < 4) continue;
      const x = Math.round(35 + Math.sin(u * 5.0 - phase) * 2.5);
      if (out[y * S + x] === 0) out[y * S + x] = u > 0.52 ? 18 : 19;
      if (u < 0.65 && out[y * S + x + 1] === 0) out[y * S + x + 1] = u < 0.3 ? 19 : 18;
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
    drawHalvedCurrypan(t);
    applyOutline();
    drawSingleSteam(t);
    flush();
    return canvas;
  };
})();
return currypan_16bit;
},
function(){
const scone_16bit = (() => {
  // スコーン　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [42, 22, 20],      // 1: K dark chromatic outline
    // Deep crack shadow inside horizontal split
    [68, 34, 18],      // 2: deep split crevice
    [116, 64, 30],     // 3: inner warm toasted crack
    // Flat golden-brown baked top (smooth warm biscuit glaze!)
    [156, 90, 34],     // 4: top edge brown
    [198, 130, 50],    // 5: top golden mid
    [230, 174, 80],    // 6: top bright golden
    [250, 214, 128],   // 7: top highlight rim
    // Thick pale golden laminated side layers
    [182, 132, 70],    // 8: side layer crease / shadow
    [216, 172, 108],   // 9: side mid warm beige
    [238, 206, 146],   // 10: side flaky light
    [252, 234, 190],   // 11: side highlight / inner crumb glow
    [255, 246, 220]    // 12: bright flaky crest
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawScone(t) {
    const phase = (t / N) * Math.PI * 2;
    const open = Math.pow(0.5 - 0.5 * Math.cos(phase), 1.2);
    const lift = open * 3.6;
    const swell = open * 0.9;

    const cx = 34;
    const rx = 24.0 + swell * 0.5;
    const botY = 50;
    const crackBaseY = 34;

    // 1. Lower half of tall layered round scone
    for (let y = crackBaseY - 1; y <= botY + 8; y++) {
      const v = (y - crackBaseY) / (botY + 3 - crackBaseY);
      const flare = 1.0 - 0.08 * Math.pow(Math.max(0, v), 1.5);
      const hw = rx * flare;
      for (let x = Math.round(cx - hw - 1); x <= Math.round(cx + hw + 1); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 1.0) continue;
        const arcBot = botY + 8.5 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        const arcCrack = crackBaseY + 7.2 * Math.sqrt(Math.max(0, 1 - u * u * 0.96)) + Math.sin(u * 8.0) * 0.65;
        if (y > arcBot || y < arcCrack - 1.2) continue;

        const relY = y - arcCrack;
        const tier = Math.sin(relY * 1.15);
        let c = 9;
        if (u > 0.54 || y > arcBot - 1.6) c = 8;
        else if (u < -0.35) c = 10;
        if (tier > 0.58 && u < 0.45) c = u < -0.1 ? 11 : 10;
        else if (tier < -0.70) c = 8;
        if (y > arcBot - 1.0) c = 4;
        if (relY < 1.2) c = open > 0.25 ? 12 : 11;
        setPx(x, y, c);
      }
    }

    // 2. Deep horizontal split opening slightly to reveal warm fluffy inner crumb
    const splitTop = crackBaseY - lift;
    for (let x = Math.round(cx - rx + 1); x <= Math.round(cx + rx - 1); x++) {
      const u = (x - cx) / rx;
      if (Math.abs(u) > 0.96) continue;
      const yLow = Math.round(crackBaseY + 7.0 * Math.sqrt(Math.max(0, 1 - u * u * 0.96)) + Math.sin(u * 8.0) * 0.6);
      const yHigh = Math.round(splitTop + 6.4 * Math.sqrt(Math.max(0, 1 - u * u * 0.96)) - Math.sin(u * 7.5) * 0.6);
      for (let y = yHigh; y <= yLow; y++) {
        const mid = (yHigh + yLow) * 0.5;
        let c = 2;
        if (open > 0.38 && Math.abs(u) < 0.72 && Math.abs(y - mid) < 0.85) {
          c = (Math.abs(u) < 0.45 && open > 0.72) ? 10 : 3;
        } else if (y === yLow && Math.abs(u) < 0.85) {
          c = 3;
        }
        setPx(x, y, c);
      }
    }

    // 3. Upper half (rises & puffs plumply upward with clean smooth flat baked top!)
    const topCenterY = 20 - lift;
    const topRy = 10.2;
    const upperBot = splitTop + 7.0;

    for (let y = Math.round(topCenterY); y <= Math.round(upperBot + 2); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const u = (x - cx) / (rx + swell * 0.3);
        if (Math.abs(u) > 0.99) continue;
        const arcTop = topCenterY + topRy * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        const arcSplit = splitTop + 6.4 * Math.sqrt(Math.max(0, 1 - u * u * 0.96)) - Math.sin(u * 7.5) * 0.6;
        if (y < arcTop - 0.5 || y > arcSplit) continue;
        const relY = y - arcTop;
        const tier = Math.sin(relY * 1.18);
        let c = 10;
        if (u > 0.52) c = 8;
        else if (u > 0.12) c = 9;
        else if (u < -0.45) c = 11;
        if (tier > 0.55 && u < 0.42) c = u < -0.05 ? 12 : 11;
        else if (tier < -0.68) c = 8;
        if (relY < 1.8) c = u < 0.25 ? 5 : 4;
        if (y > arcSplit - 1.2) c = 3;
        setPx(x, y, c);
      }
    }

    // Clean smooth flat golden-brown baked top crust
    for (let y = Math.round(topCenterY - topRy - 1); y <= Math.round(topCenterY + topRy + 1); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / (rx * 0.94);
        const ny = (y - topCenterY) / topRy;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 5;
        if (d > 0.84) c = (ny < 0.15 && nx < 0.15) ? 7 : 4;
        else if (nx > 0.48 || ny > 0.48) c = 4;
        else if (d < 0.45 && nx < 0.12 && ny < 0.12) c = 6;
        else if (nx < -0.15 && ny < 0.18) c = 6;
        // Crisp warm sheen highlight band along front-left baked crown
        if (nx > -0.58 && nx < -0.08 && ny > -0.55 && ny < -0.15 && d < 0.68) c = 7;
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
    drawScone(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return scone_16bit;
},
function(){
const brownie_16bit = (() => {
  // ブラウニー　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 15, 18],      // 1: K dark chromatic outline
    // Deep moist fudge side walls
    [44, 20, 18],      // 2: side deep shadow
    [68, 32, 24],      // 3: side rich cocoa shade
    [94, 46, 32],      // 4: side warm crumb
    [122, 64, 44],     // 5: side fudge highlight / moist fleck
    // Crinkly glossy top crust
    [54, 25, 20],      // 6: crackle seam line
    [88, 42, 29],      // 7: crust dark brown
    [118, 60, 40],     // 8: crust mid chocolate
    [150, 84, 54],     // 9: crust warm lit
    [170, 104, 70],    // 10: facet sheen mid
    [198, 134, 96],    // 11: facet sheen bright
    [224, 170, 132]    // 12: warm glossy chocolate sugar-crust glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function hash(x, y) {
    const n = Math.sin(x * 113.1 + y * 289.7) * 43758.5453;
    return n - Math.floor(n);
  }

  // Oblique diamond/square brownie seen from high diagonal angle
  // Top square corners: N(top), E(right), S(bottom-front), W(left)
  const topN = [34, 13];
  const topE = [60, 27];
  const topS = [34, 42];
  const topW = [8,  27];
  const sideH = 14;

  // Voronoi-style seed points on top UV [0..1]^2 defining crisp crackled facets
  const facets = [
    { u: 0.22, v: 0.25 }, // 0
    { u: 0.56, v: 0.18 }, // 1
    { u: 0.80, v: 0.34 }, // 2
    { u: 0.68, v: 0.72 }, // 3
    { u: 0.34, v: 0.78 }, // 4
    { u: 0.20, v: 0.52 }, // 5
    { u: 0.50, v: 0.48 }  // 6
  ];
  const order = [0, 1, 2, 6, 3, 4, 5];

  function topToXY(u, v) {
    const x = (1 - u) * (1 - v) * topN[0] + u * (1 - v) * topE[0] + u * v * topS[0] + (1 - u) * v * topW[0];
    const y = (1 - u) * (1 - v) * topN[1] + u * (1 - v) * topE[1] + u * v * topS[1] + (1 - u) * v * topW[1];
    return [x, y];
  }

  function xyToTopUV(px, py) {
    // Basis vectors from N: eU = E - N = (26, 14), eV = W - N = (-26, 14)
    const dx = px - topN[0];
    const dy = py - topN[1];
    const u = (dx / 26 + dy / 14) * 0.5;
    const v = (dy / 14 - dx / 26) * 0.5;
    return [u, v];
  }

  function drawBrownie(t) {
    // Active gloss sweeps sequentially across the small crackled top facets
    const pos = (t / N) * order.length;

    // 1. Left-front moist dense fudge wall (W -> S)
    for (let x = topW[0]; x <= topS[0]; x++) {
      const f = (x - topW[0]) / (topS[0] - topW[0]);
      const yTop = Math.round(topW[1] + (topS[1] - topW[1]) * f);
      for (let d = 0; d <= sideH; d++) {
        const y = yTop + d;
        const h = hash(x, y);
        let c = 4;
        if (d === 0) c = 9; // crisp top bevel edge
        else if (d >= sideH - 1) c = 2;
        else if (d > sideH - 4) c = 3;
        else if (h < 0.14) c = 2; // moist dense cocoa pore
        else if (h > 0.85) c = 5; // rich melted choc fleck
        else if (h > 0.62) c = 3;
        // Subtle vertical sparkle shimmer
        if (d > 2 && d < sideH - 2 && Math.abs(f - (t / N)) < 0.08 && h > 0.72) c = 10;
        setPx(x, y, c);
      }
    }

    // 2. Right-front darker shaded fudge wall (S -> E)
    for (let x = topS[0]; x <= topE[0]; x++) {
      const f = (x - topS[0]) / (topE[0] - topS[0]);
      const yTop = Math.round(topS[1] + (topE[1] - topS[1]) * f);
      for (let d = 0; d <= sideH; d++) {
        const y = yTop + d;
        const h = hash(x, y);
        let c = 3;
        if (d === 0) c = 8;
        else if (d >= sideH - 2) c = 2;
        else if (h < 0.22) c = 2;
        else if (h > 0.86) c = 4;
        if (x === topS[0]) c = d === 0 ? 9 : 2; // crisp front corner seam
        setPx(x, y, c);
      }
    }

    // 3. Top glossy crackled papery chocolate square face
    for (let y = topN[1] - 1; y <= topS[1] + 1; y++) {
      for (let x = topW[0] - 1; x <= topE[0] + 1; x++) {
        const [u, v] = xyToTopUV(x, y);
        if (u < 0 || u > 1 || v < 0 || v > 1) continue;

        // Find nearest & second nearest Voronoi facet center (with subtle jagged wobble)
        const wu = u + Math.sin(v * 18) * 0.018;
        const wv = v + Math.cos(u * 18) * 0.018;
        let d1 = 9, d2 = 9, idx = 0;
        for (let k = 0; k < facets.length; k++) {
          const dd = Math.hypot(wu - facets[k].u, wv - facets[k].v);
          if (dd < d1) { d2 = d1; d1 = dd; idx = k; }
          else if (dd < d2) { d2 = dd; }
        }
        const edgeGap = d2 - d1;
        const isCrack = edgeGap < 0.036;
        const isOuterLip = u < 0.045 || u > 0.955 || v < 0.045 || v > 0.955;

        // Cyclic distance from active sheen pulse for this facet
        const rank = order.indexOf(idx);
        let diff = Math.abs(pos - rank);
        diff = Math.min(diff, order.length - diff);
        const sheen = Math.max(0, 1 - diff / 1.45);

        let c = 8;
        if (isCrack) {
          c = 6;
        } else if (isOuterLip) {
          c = (u < 0.05 || v > 0.95) ? 9 : 7;
        } else {
          // Base papery chocolate tone varied slightly per facet
          c = (idx % 2 === 0) ? 8 : 7;
          if (sheen > 0.72) {
            c = d1 < 0.14 ? 12 : 11;
          } else if (sheen > 0.36) {
            c = d1 < 0.18 ? 11 : 10;
          } else if (sheen > 0.12) {
            c = 9;
          } else if (edgeGap < 0.075 && u < 0.7 && v < 0.7) {
            // Subtle crisp papery crack rim highlight
            c = 9;
          }
          // Subtle baked texture dot
          if (c < 10 && hash(x, y) > 0.92) c = 9;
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
    drawBrownie(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return brownie_16bit;
},
function(){
const icecreamcup_16bit = (() => {
  // カップアイス　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 30, 48],      // 1: K dark chromatic outline
    // Pale sky-blue pleated paper cup
    [68, 114, 152],    // 2: cup deep pleat shadow
    [106, 160, 198],   // 3: cup shade
    [152, 202, 230],   // 4: cup sky-blue mid
    [198, 232, 248],   // 5: cup light
    [234, 248, 255],   // 6: cup rolled rim / highlight
    // Rich warm creamy vanilla ice cream scoop (clearer sculpted ridges!)
    [176, 150, 114],   // 7: vanilla deep scoop groove
    [214, 192, 156],   // 8: vanilla warm shade
    [240, 224, 192],   // 9: vanilla cream mid
    [252, 244, 222],   // 10: vanilla bright highlight
    [255, 254, 244],   // 11: glossy melting highlight
    [118, 84, 58]      // 12: natural tiny vanilla bean speck
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function drawCupAndScoop(t) {
    const phase = (t / N) * Math.PI * 2;
    const sink = (0.5 - 0.5 * Math.cos(phase)) * 2.2;
    const cx = 35;
    const rimY = 35;
    const botY = 62;
    const topHalfW = 23.0;
    const botHalfW = 16.0;

    // 1. Plump rounded vanilla ice cream scoop
    const scoopY = 23.5 + sink;
    const scoopRx = 21.0 + sink * 0.45;
    const scoopRy = 18.0 - sink * 0.65;
    for (let y = Math.round(scoopY - scoopRy - 1); y <= rimY + 2; y++) {
      for (let x = Math.round(cx - scoopRx - 1); x <= Math.round(cx + scoopRx + 1); x++) {
        const nx = (x - cx) / scoopRx;
        const ny = (y - (scoopY + 1.5)) / scoopRy;
        const skirt = ny > 0.3 ? Math.sin(nx * 14.0) * 0.065 : 0;
        const d = nx * nx + ny * ny;
        if (d > 1.0 + skirt) continue;
        // Distinct curved scoop-drag ridges sweeping smoothly across the round dome
        const ridge = Math.sin(nx * 5.2 + ny * 4.4 + Math.sin(ny * 3.6) * 0.55);
        let c = 9;
        if (ny > 0.38 || nx > 0.55) c = 8;
        else if (nx < -0.2 && ny < 0.22) c = 10;
        if (ridge > 0.48) c = nx > 0.45 ? 9 : (ny < 0.2 ? 10 : 9);
        else if (ridge < -0.52) c = 7;
        if (nx > -0.58 && nx < -0.14 && ny > -0.78 && ny < -0.26 && ridge > -0.3) c = 11;
        if ((x === 30 && y === 19) || (x === 42 && y === 26) || (x === 27 && y === 29) || (x === 38 && y === 17)) {
          if (d < 0.85) c = 12;
        }
        setPx(x, y, c);
      }
    }

    // 2. Cute ruffled vanilla skirt resting above the blue rolled rim
    for (let x = cx - 22; x <= cx + 22; x++) {
      const nx = (x - cx) / 22;
      const lipY = rimY + 3.4 * Math.sqrt(Math.max(0, 1 - nx * nx * 0.94));
      const puff = Math.round(Math.sin(nx * 11.0) * 1.15);
      for (let dy = -3; dy <= puff; dy++) {
        setPx(x, lipY + dy, dy === puff ? 7 : (nx < -0.2 ? 10 : (nx > 0.5 ? 8 : 9)));
      }
    }

    // 3. Pale sky-blue pleated paper cup
    for (let y = rimY + 1; y <= botY; y++) {
      const v = (y - (rimY + 1)) / (botY - (rimY + 1));
      const hw = topHalfW + (botHalfW - topHalfW) * v;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bottomArc = botY - 1.8 + 4.4 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
        const topRimArc = rimY + 3.5 * Math.sqrt(Math.max(0, 1 - u * u * 0.94));
        if (y > bottomArc || y < topRimArc) continue;
        const ang = Math.asin(Math.max(-1, Math.min(1, u)));
        const pleat = Math.sin(ang * 14.0);
        let c = 4;
        if (u < -0.52) c = 5;
        else if (u > 0.45) c = 3;
        if (pleat > 0.42) c = Math.min(6, c + 1);
        else if (pleat < -0.45) c = Math.max(2, c - 1);
        if (y < topRimArc + 2.3) {
          c = u < -0.1 ? 6 : (u < 0.45 ? 5 : 4);
        } else if (y < topRimArc + 3.4) {
          c = 2;
        }
        if (y > bottomArc - 1.3) c = 2;
        setPx(x, y, c);
      }
    }

    // 4. Organic curving glossy vanilla drip melting slowly down the front cup rim!
    const melt = 0.5 - 0.5 * Math.cos(phase);
    const dripX = cx - 4.5;
    const dripStart = rimY + 3.5;
    const dripLen = 2.5 + melt * 12.0;
    const steps = 24;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const dxOff = Math.sin(u * Math.PI * 1.1) * 0.9;
      const px = dripX + dxOff;
      const py = dripStart + u * dripLen;
      const r = u > 0.72 ? 2.4 * Math.sin(((1 - u) / 0.28) * Math.PI * 0.5 + 0.35) : (u < 0.2 ? 2.2 - u * 4 : 1.35);
      const ri = Math.ceil(r);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) <= r + 0.35) {
            let c = 9;
            if (dx >= ri - 0.3) c = 7;
            else if (dx < 0 && u > 0.62) c = 11;
            else if (dx < 0) c = 10;
            setPx(px + dx, py + dy, c);
          }
        }
      }
      setPx(px + ri + 0.8, py, 2);
    }
    setPx(dripX + 0.8, dripStart + dripLen + 1.2, 7);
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
    drawCupAndScoop(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return icecreamcup_16bit;
},
function(){
const ohagi_16bit = (() => {
  // おはぎ　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 14, 24],      // 1: K dark chromatic outline
    // Rich dark adzuki bean paste (tsubuan) with lifted bottom legibility
    [66, 22, 38],      // 2: deep crevice between beans
    [98, 36, 56],      // 3: adzuki dark maroon
    [130, 52, 74],     // 4: adzuki rich mid
    [164, 74, 96],     // 5: adzuki warm bean mid-light
    [200, 106, 126],   // 6: glossy red-purple highlight
    [232, 154, 172],   // 7: moist bean specular
    [252, 218, 228]    // 8: crisp shiny glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  // Deterministic whole boiled adzuki bean bumps distributed across the rounded bale shape
  const beans = [
    [-0.64, -0.35, 0.22], [-0.30, -0.56, 0.23], [0.06, -0.60, 0.21], [0.42, -0.45, 0.22], [0.68, -0.18, 0.20],
    [-0.72,  0.08, 0.21], [-0.38, -0.16, 0.24], [-0.04, -0.22, 0.25], [0.30, -0.14, 0.23], [0.62,  0.16, 0.21],
    [-0.50,  0.34, 0.22], [-0.16,  0.18, 0.24], [0.18,  0.20, 0.24], [0.48,  0.38, 0.21],
    [-0.26,  0.54, 0.20], [0.08,  0.55, 0.21], [-0.54, -0.02, 0.20], [0.44,  0.04, 0.20]
  ];

  function drawOhagi(t) {
    const phase = (t / N) * Math.PI * 2;
    // Soft chewy mochi squash-and-stretch (settles slightly wider & shorter, then springs plump!)
    const sq = Math.pow(0.5 - 0.5 * Math.cos(phase), 1.4);
    const rx = 25.0 + sq * 2.2;
    const ry = 19.5 - sq * 2.4;
    const cx = 34;
    const botAnchor = 53;
    const cy = botAnchor - ry;
    const sheenU = -0.65 + (0.5 + 0.5 * Math.sin(phase)) * 1.3;

    // 1. Plump rounded bale-shaped (tawara-gata) body with bumpy bean-studded silhouette
    for (let y = Math.round(cy - ry - 3); y <= Math.round(botAnchor + 2); y++) {
      for (let x = Math.round(cx - rx - 3); x <= Math.round(cx + rx + 3); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        // Rounded super-ellipse / plump oval bale silhouette + chunky bean bumps on rim
        const ang = Math.atan2(ny, nx);
        const rimBump = 0.045 * Math.sin(ang * 13.0) + 0.03 * Math.cos(ang * 7.0);
        const r = Math.pow(Math.abs(nx), 2.35) + Math.pow(Math.abs(ny), 2.25);
        if (r > 1.0 + rimBump) continue;
        // Flatten base subtly so it sits softly like real chewy ohagi
        if (y > botAnchor - 1.5 && Math.abs(nx) < 0.72) {
          if (y > botAnchor) continue;
        }
        let c = 4;
        if (ny > 0.52 || r > 0.85) c = 2;
        else if (ny > 0.16 || nx > 0.48) c = 3;
        else if (nx < -0.25 && ny < 0.05) c = 5;
        setPx(x, y, c);
      }
    }

    // 2. Sculpted rounded whole adzuki beans across the surface with shifting glossy highlights!
    for (let i = 0; i < beans.length; i++) {
      const [bu, bv, br] = beans[i];
      const bx = cx + bu * rx;
      const by = cy + bv * ry;
      const radX = br * rx * 0.92;
      const radY = br * ry * 0.78;
      // Moving specular sheen sweeps smoothly across individual bean bumps
      const distToSheen = Math.abs(bu - sheenU + bv * 0.35);
      const glow = Math.max(0, 1 - distToSheen / 0.52);

      const riX = Math.ceil(radX) + 1;
      const riY = Math.ceil(radY) + 1;
      for (let dy = -riY; dy <= riY; dy++) {
        for (let dx = -riX; dx <= riX; dx++) {
          const lx = dx / radX;
          const ly = dy / radY;
          const d2 = lx * lx + ly * ly;
          if (d2 > 1.0) continue;
          const px = Math.round(bx + dx);
          const py = Math.round(by + dy);
          // Stay cleanly inside the ohagi body
          const onx = (px - cx) / rx;
          const ony = (py - cy) / ry;
          if (Math.pow(Math.abs(onx), 2.35) + Math.pow(Math.abs(ony), 2.25) > 1.03) continue;

          let c = 4;
          if (d2 > 0.74 && (ly > 0.1 || lx > 0.25)) c = 2;
          else if (bv > 0.35 || bu > 0.45) c = ly < -0.2 ? 4 : 3;
          else if (ly < -0.15 && lx < 0.2) c = 5;
          else if (ly > 0.35) c = 3;

          // Glossy wet red-purple sheen on the upper-left crown of each lit bean
          if (lx > -0.58 && lx < 0.18 && ly > -0.68 && ly < -0.05) {
            if (glow > 0.62) c = (Math.abs(lx + 0.2) < 0.22 && Math.abs(ly + 0.35) < 0.22) ? 8 : 7;
            else if (glow > 0.25) c = 6;
            else if (bv < 0.05 && bu < 0.25) c = 6;
          }
          setPx(px, py, c);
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
    drawOhagi(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return ohagi_16bit;
}
]);
