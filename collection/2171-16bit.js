window.pixelBatch("2171-16bit",[
function(){
const beluga_16bit = (() => {
  // シロイルカ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 34, 54],      // 1: K dark chromatic outline (deep navy-slate)
    // Cool-shaded pearlescent white beluga tones
    [118, 148, 182],   // 2: deep cool underside shadow
    [158, 188, 218],   // 3: mid cool blue-gray shadow
    [200, 222, 240],   // 4: pale blue-white mid
    [232, 244, 252],   // 5: bright pearlescent white
    [255, 255, 252],   // 6: pure sunlit highlight
    // Subtle soft smile crease / blush / eye
    [164, 178, 198],   // 7: faint mouth crease / eyelid
    [244, 206, 212],   // 8: subtle rosy cheek hint
    [255, 255, 255]    // 9: crisp eye catchlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function capsule(x0, y0, x1, y1, r0, r1, colorFn) {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) setPx(cx + dx, cy + dy, colorFn(u, dx / r, dy / r, d / r));
        }
      }
    }
  }

  function drawBeluga(t) {
    const phase = (t / N) * Math.PI * 2;
    const tailBeat = Math.sin(phase) * 7.5;
    const midWave = Math.sin(phase - 0.7) * 2.4;
    const smile = 0.5 + 0.5 * Math.sin(phase - 0.3);
    const bodyBob = Math.round(Math.sin(phase + 0.4) * 1.2);
    const blinking = (t >= 34 && t <= 37);

    // Subtle back flipper behind chest
    capsule(42, 41 + bodyBob, 37, 49 + bodyBob + Math.sin(phase) * 1.5, 4.2, 2.2, (u, nx, ny) => ny > 0.3 ? 2 : 3);

    // Wide flat horizontal tail fluke swinging smoothly up & down!
    const tx = 14;
    const ty = 40 + tailBeat + bodyBob;
    const flukeTilt = Math.cos(phase) * 0.25;
    // Upper fluke lobe
    capsule(tx, ty, tx - 6 + flukeTilt * 4, ty - 7.5 + tailBeat * 0.15, 3.8, 1.8, (u, nx, ny) => {
      if (ny > 0.45) return 3;
      if (ny < -0.35 && u < 0.7) return 6;
      return 5;
    });
    // Lower fluke lobe
    capsule(tx, ty, tx - 5 - flukeTilt * 3, ty + 7.2 + tailBeat * 0.15, 3.8, 1.8, (u, nx, ny) => {
      if (ny > 0.35) return 2;
      if (ny < -0.3) return 4;
      return 3;
    });
    // Center fluke bridge
    capsule(tx + 1, ty, tx - 4, ty + tailBeat * 0.08, 3.2, 1.5, (u, nx, ny) => ny > 0.2 ? 3 : 5);

    // Smooth curved dorsal-less body spine (from tail peduncle up-right to thick chest)
    const pts = [
      [14, 40 + tailBeat + bodyBob, 2.5],
      [21, 39 + tailBeat * 0.55 + midWave * 0.4 + bodyBob, 4.4],
      [29, 36 + midWave * 0.8 + bodyBob, 7.6],
      [38, 33 + bodyBob, 10.6],
      [47, 32 + bodyBob, 11.4]
    ];
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const segs = 20;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const cx = a[0] + (b[0] - a[0]) * u;
        const cy = a[1] + (b[1] - a[1]) * u;
        const r = a[2] + (b[2] - a[2]) * u;
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r) {
              const ny = dy / r;
              const nx = dx / r;
              let c = 5;
              if (ny > 0.62) c = 2;
              else if (ny > 0.28) c = 3;
              else if (ny > -0.05) c = 4;
              else if (ny < -0.48 && nx > -0.6) c = 6;
              setPx(cx + dx, cy + dy, c);
            }
          }
        }
      }
    }

    // Iconic prominent rounded bulging forehead ("melon") facing right!
    const hx = 52.5, hy = 31.5 + bodyBob;
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const nx = dx / 10.5;
        const ny = dy / 10.2;
        if (nx * nx + ny * ny > 1.0) continue;
        let c = 5;
        if (ny > 0.60) c = 2;
        else if (ny > 0.25) c = 3;
        else if (ny > -0.1) c = 4;
        else if (ny < -0.42 && nx < 0.65) c = 6;
        // Bright smooth pearlescent shine on top of the rounded melon forehead
        if (nx > -0.25 && nx < 0.55 && ny > -0.78 && ny < -0.18) c = 6;
        setPx(hx + dx, hy + dy, c);
      }
    }

    // Short cute stubby beak/rostrum projecting slightly forward-right
    const bx = 61, by = 36 + bodyBob;
    capsule(56, 35.5 + bodyBob, bx + 2.5, by + 0.5, 5.2, 3.0, (u, nx, ny) => {
      if (ny > 0.55) return 2;
      if (ny > 0.15) return 3;
      if (ny < -0.42) return 6;
      return 5;
    });

    // Subtle neck crease behind head (iconic flexible beluga neck!)
    for (let k = -4; k <= 5; k++) {
      setPx(46 + Math.round(Math.sin(k * 0.4) * 1.1), 37 + k + bodyBob, 3);
    }

    // Cute paddle-like front pectoral flipper
    const flipSwing = Math.sin(phase + 0.9) * 2.0;
    capsule(44, 39 + bodyBob, 36 + flipSwing * 0.5, 48 + bodyBob + flipSwing * 0.4, 4.6, 2.3, (u, nx, ny) => {
      if (ny > 0.48) return 2;
      if (ny < -0.35 && u < 0.75) return 6;
      if (u < 0.35 && ny < 0.2) return 5;
      return 4;
    });
    // Crisp dark inner flipper root crease
    setPx(43, 36 + bodyBob, 3);
    setPx(42, 37 + bodyBob, 3);

    // Smiling mouth line that lifts gently at the corner!
    const mouthLift = Math.round(smile * 1.4);
    setPx(63, 36 + bodyBob, 1);
    setPx(62, 36 + bodyBob, 1);
    setPx(61, 36 + bodyBob, 1);
    setPx(60, 36 + bodyBob, 7);
    setPx(59, 36 + bodyBob - (mouthLift > 0 ? 1 : 0), 1);
    setPx(58, 35 + bodyBob - (mouthLift > 0 ? 1 : 0), 7);
    if (mouthLift > 0) setPx(57, 34 + bodyBob, 7);

    // Soft rosy cheek tint
    setPx(54, 36 + bodyBob, 8);
    setPx(55, 36 + bodyBob, 8);

    // Expressive small dark eye with crisp white glint (blinks cleanly!)
    const ex = 55, ey = 32 + bodyBob;
    if (blinking) {
      setPx(ex - 1, ey + 1, 1);
      setPx(ex, ey + 1, 1);
      setPx(ex + 1, ey + 1, 1);
      setPx(ex, ey, 7);
    } else {
      setPx(ex, ey, 9);     setPx(ex + 1, ey, 1);
      setPx(ex, ey + 1, 1); setPx(ex + 1, ey + 1, 1);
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
    drawBeluga(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return beluga_16bit;
},
function(){
const aardvark_16bit = (() => {
  // ツチブタ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 24, 24],      // 1: K dark chromatic outline
    // Dusty gray-brown aardvark hide
    [72, 54, 48],      // 2: deep shadow / far legs
    [108, 82, 72],     // 3: dark gray-brown shade
    [148, 116, 100],   // 4: mid gray-brown
    [182, 150, 130],   // 5: warm light tan-brown
    [214, 186, 164],   // 6: sunlit back highlight
    // Pinkish inner ear & cylindrical pig-like snout tip
    [154, 94, 88],     // 7: nose/ear inner shadow
    [206, 138, 130],   // 8: pink snout tip / ear inner mid
    [240, 184, 174],   // 9: pale pink highlight
    // Digging claws & eye glint
    [222, 212, 194],   // 10: claw light
    [255, 255, 255]    // 11: eye catchlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function capsule(x0, y0, x1, y1, r0, r1, colorFn) {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) setPx(cx + dx, cy + dy, colorFn(u, dx / r, dy / r, d / r));
        }
      }
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  function drawAardvark(t) {
    const phase = (t / N) * Math.PI * 2;
    const breathe = Math.sin(phase) * 0.85;
    const sniff = pulse(t, 6, 16, 26, 38);
    const twitch = pulse(t, 18, 22, 24, 29);
    const tailWag = Math.sin(phase) * 1.4;

    // Far-side agile legs
    capsule(27, 42, 25, 55, 3.2, 2.1, (u, nx, ny) => ny > 0.3 || u > 0.5 ? 2 : 3);
    capsule(42, 41, 44, 55, 2.9, 2.0, (u, nx, ny) => ny > 0.3 || u > 0.5 ? 2 : 3);
    setPx(27, 56, 10); setPx(46, 56, 10);

    // Far long ear standing cleanly behind head
    capsule(45, 29, 39, 13, 3.4, 1.5, (u, nx) => (nx > -0.15 && u > 0.22 && u < 0.85) ? 7 : 3);

    // Thick stout kangaroo-like tapering tail sloping back-down
    capsule(22, 39 + breathe * 0.3, 8, 53 + tailWag, 5.8, 1.5, (u, nx, ny) => {
      if (ny > 0.45) return 2;
      if (ny < -0.45 && u < 0.75) return 5;
      return u > 0.55 ? 3 : 4;
    });

    // Arched rounded dusty gray-brown back
    const backPts = [
      [23, 39 + breathe * 0.4, 7.8],
      [30, 34 + breathe * 0.7, 11.2],
      [38, 35 + breathe * 0.7, 10.2],
      [44, 37 + breathe * 0.4, 7.8]
    ];
    for (let s = 0; s < backPts.length - 1; s++) {
      const a = backPts[s], b = backPts[s + 1];
      const segs = 18;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const cx = a[0] + (b[0] - a[0]) * u;
        const cy = a[1] + (b[1] - a[1]) * u;
        const r = a[2] + (b[2] - a[2]) * u;
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r) {
              const ny = dy / r;
              const nx = dx / r;
              let c = 4;
              if (ny > 0.62) c = 2;
              else if (ny > 0.24) c = 3;
              else if (ny < -0.52 && nx < 0.55) c = 6;
              else if (ny < -0.18) c = 5;
              setPx(cx + dx, cy + dy, c);
            }
          }
        }
      }
    }

    // Near rear leg with curved muscular thigh tapering cleanly to ankle
    capsule(24, 41 + breathe * 0.3, 21.5, 49, 4.4, 3.0, (u, nx) => nx > 0.45 ? 2 : (nx < -0.35 ? 5 : 4));
    capsule(21.5, 49, 21.5, 56, 2.8, 2.2, (u, nx) => nx > 0.4 ? 2 : (nx < -0.3 ? 5 : 4));
    // Near front leg
    capsule(39, 41 + breathe * 0.3, 40, 56, 3.4, 2.2, (u, nx) => nx > 0.4 ? 2 : (nx < -0.35 && u < 0.7 ? 5 : 4));
    // Distinct curved digging claws
    setPx(22, 56, 10); setPx(24, 57, 10);
    setPx(41, 56, 10); setPx(43, 57, 10);

    // Head tilting slightly downward when sniffing
    const headDrop = sniff * 3.4;
    const headX = 48.5;
    const headY = 33.5 + breathe * 0.3 + headDrop * 0.35;

    capsule(42, 36 + breathe * 0.3, headX, headY, 6.4, 5.2, (u, nx, ny) => ny > 0.48 ? 3 : (ny < -0.45 ? 6 : 4));

    // Long straight tubular cylindrical snout dipping down smoothly!
    const snoutAng = 0.22 + sniff * 0.36;
    const snoutLen = 14.5;
    const tipX = headX + Math.cos(snoutAng) * snoutLen;
    const tipY = headY + Math.sin(snoutAng) * snoutLen;
    capsule(headX, headY + 0.5, tipX, tipY, 4.5, 2.8, (u, nx, ny) => {
      if (u > 0.80) return ny < -0.2 ? 9 : (ny > 0.3 ? 7 : 8);
      if (ny > 0.48) return 3;
      if (ny < -0.42) return 6;
      return u > 0.52 ? 5 : 4;
    });
    // Cute flat pink nostril disc tip
    setPx(tipX + 1.5, tipY, 7);
    setPx(tipX + 1.0, tipY - 1, 9);
    setPx(tipX + 0.4, tipY + 0.5, 1);

    // Large long front tubular ear (perks straighter during twitch!)
    const earAng = -2.02 + twitch * 0.48;
    const earTipX = headX - 2.5 + Math.cos(earAng) * 16.2;
    const earTipY = headY - 3.5 + Math.sin(earAng) * 16.2;
    capsule(headX - 2.5, headY - 3.5, earTipX, earTipY, 3.8, 1.8, (u, nx) => {
      if (nx > -0.1 && u > 0.18 && u < 0.85) return u > 0.55 ? 9 : 8;
      if (nx < -0.42) return 5;
      return 4;
    });

    // Cute small dark eye with crisp white catchlight
    const ex = Math.round(headX + 1.5);
    const ey = Math.round(headY - 1.5 + sniff * 0.4);
    setPx(ex, ey, 11); setPx(ex + 1, ey, 1);
    setPx(ex, ey + 1, 1); setPx(ex + 1, ey + 1, 1);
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
    drawAardvark(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return aardvark_16bit;
},
function(){
const palmcivet_16bit = (() => {
  // ハクビシン　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [24, 18, 26],      // 1: K dark chromatic outline
    // Gray-brown sleek torso fur
    [72, 60, 52],      // 2: deep shadow brown-gray
    [108, 92, 78],     // 3: dark gray-brown
    [146, 128, 108],   // 4: mid gray-brown
    [180, 162, 138],   // 5: warm light fur
    [212, 196, 172],   // 6: sunlit back crest
    // Charcoal-black face mask, long tail & slender dark paws
    [38, 32, 42],      // 7: dark charcoal base
    [60, 52, 66],      // 8: charcoal mid
    [98, 88, 102],     // 9: glossy tail/mask sheen
    // Iconic bright white central face stripe & ear rim / cheek tufts
    [214, 218, 226],   // 10: white shade
    [255, 255, 250],   // 11: crisp bright white stripe
    // Tiny nose & eye highlight
    [194, 114, 120],   // 12: tiny pink-brown nose
    [255, 255, 255]    // 13: eye catchlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function capsule(x0, y0, x1, y1, r0, r1, colorFn) {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) setPx(cx + dx, cy + dy, colorFn(u, dx / r, dy / r, d / r));
        }
      }
    }
  }

  function drawCivet(t) {
    const phase = (t / N) * Math.PI * 2;
    const headBob = Math.round(Math.sin(phase) * 0.85);
    const blinking = (t >= 30 && t <= 33);

    // 1. Long sleek gracefully tapering black-brown tail curving smoothly up-left!
    const segs = 28;
    let prevX = 26, prevY = 39;
    for (let i = 1; i <= segs; i++) {
      const u = i / segs;
      const tx = 26 - u * 18.5 + Math.sin(u * Math.PI * 1.5 - phase) * (2.4 * u);
      const ty = 39 - u * 17.5 + Math.cos(u * Math.PI * 1.6 - phase) * (3.4 * u);
      const r = 3.6 * (1 - u * 0.56) + 0.5;
      capsule(prevX, prevY, tx, ty, r, r, (s, nx, ny) => {
        if (ny < -0.35) return 9;
        if (ny > 0.35) return 1;
        return u > 0.25 ? 7 : 8;
      });
      prevX = tx; prevY = ty;
    }

    // 2. Far-side slim agile legs
    capsule(30, 42, 29, 55, 2.2, 1.5, (u) => u > 0.4 ? 7 : 2);
    capsule(46, 42, 47, 55, 2.2, 1.5, (u) => u > 0.4 ? 7 : 2);

    // 3. Sleek arched elongated gray-brown torso (graceful viverrid curve!)
    const spine = [
      [26, 40.0, 5.2],
      [33, 37.8, 6.2],
      [40, 38.2, 6.0],
      [47, 37.5, 5.6]
    ];
    for (let s = 0; s < spine.length - 1; s++) {
      const a = spine[s], b = spine[s + 1];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const cx = a[0] + (b[0] - a[0]) * u;
        const cy = a[1] + (b[1] - a[1]) * u;
        const r = a[2] + (b[2] - a[2]) * u;
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r) {
              const ny = dy / r;
              let c = 4;
              if (ny > 0.56) c = 2;
              else if (ny > 0.22) c = 3;
              else if (ny < -0.52) c = 6;
              else if (ny < -0.16) c = 5;
              setPx(cx + dx, cy + dy, c);
            }
          }
        }
      }
    }

    // 4. Near-side slender agile legs tapering cleanly to small dark paws!
    capsule(27.5, 41.5, 26.5, 55.5, 2.6, 1.6, (u, nx) => {
      if (u > 0.58) return nx < -0.2 ? 8 : 7;
      return nx < -0.2 ? 5 : 4;
    });
    capsule(43.5, 41.5, 44.0, 55.5, 2.5, 1.6, (u, nx) => {
      if (u > 0.58) return nx < -0.2 ? 8 : 7;
      return nx < -0.2 ? 5 : 4;
    });
    // Small neat dark paws planted flat
    setPx(27, 56, 7); setPx(28, 56, 7);
    setPx(45, 56, 7); setPx(46, 56, 7);

    // 5. Sleek neck & rounded cute masked head facing cleanly right!
    const hx = 53.5, hy = 31.5 + headBob;
    capsule(46.5, 36.5, hx - 2, hy + 1.5, 4.8, 4.0, (u, nx, ny) => ny < -0.3 ? 5 : (ny > 0.4 ? 2 : 4));

    // Rounded cute ears with crisp white ear-rim hint
    capsule(hx - 4.0, hy - 4.5, hx - 5.2, hy - 8.2, 2.6, 1.5, (u, nx) => nx > 0.25 ? 10 : 7);
    capsule(hx + 0.5, hy - 4.8, hx + 1.2, hy - 8.0, 2.2, 1.3, (u, nx) => nx > 0.25 ? 10 : 8);

    // Smooth dark charcoal round head & mask
    for (let dy = -7; dy <= 6; dy++) {
      for (let dx = -7; dx <= 8; dx++) {
        const nx = dx / 7.2;
        const ny = dy / 5.8;
        if (nx * nx + ny * ny > 1.0) continue;
        let c = 7;
        if (ny < -0.45 && nx < 0.25) c = 9;
        else if (ny < 0.0 && nx < -0.15) c = 8;
        // Soft pale cheek patch on lower cheek (classic hakubishin marking!)
        if (dx >= -3 && dx <= 1 && dy >= 2 && dy <= 4) c = dy > 3 ? 10 : 11;
        setPx(hx + dx, hy + dy, c);
      }
    }

    // Tapered dark muzzle extending forward-right
    capsule(hx + 4.0, hy + 0.8, hx + 10.2, hy + 2.2, 3.3, 1.8, (u, nx, ny) => ny < -0.25 ? 8 : 7);

    // Crisp unmistakable bright white central forehead-to-nose stripe ("haku-bi-shin")!
    const stripePts = [
      [hx - 2, hy - 5], [hx - 1, hy - 5],
      [hx - 1, hy - 4], [hx + 0, hy - 4],
      [hx + 0, hy - 3], [hx + 1, hy - 3],
      [hx + 1, hy - 2], [hx + 2, hy - 2],
      [hx + 3, hy - 1], [hx + 4, hy - 1],
      [hx + 5, hy + 0], [hx + 6, hy + 0],
      [hx + 7, hy + 1], [hx + 8, hy + 1]
    ];
    for (const [sx, sy] of stripePts) setPx(sx, sy, 11);

    // Cute tiny dark-pink nose tip
    setPx(hx + 10, hy + 2, 12);
    setPx(hx + 11, hy + 2, 12);

    // Cute dark eye with crisp white glint inside black mask next to white stripe!
    const ex = hx + 2.5, ey = hy + 1;
    if (blinking) {
      setPx(ex - 1, ey + 1, 1); setPx(ex, ey + 1, 1);
    } else {
      setPx(ex, ey, 13);    setPx(ex + 1, ey, 1);
      setPx(ex, ey + 1, 1); setPx(ex + 1, ey + 1, 1);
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
    drawCivet(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return palmcivet_16bit;
},
function(){
const magpie_16bit = (() => {
  // カササギ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [20, 22, 34],      // 1: K dark chromatic outline
    // Glossy blue-black head, chest, bill & feather tips
    [28, 34, 54],      // 2: deep jet blue-black
    [46, 58, 88],      // 3: dark glossy navy sheen
    [76, 98, 138],     // 4: blue-black head highlight
    // Crisp pure white belly & shoulder patch
    [176, 190, 210],   // 5: white shade
    [220, 229, 240],   // 6: white mid
    [255, 254, 248],   // 7: crisp bright white
    // Iridescent teal blue-green wing & stepped tail
    [20, 62, 74],      // 8: deep teal shadow
    [28, 108, 114],    // 9: rich blue-green mid
    [44, 162, 152],    // 10: iridescent bright teal
    [98, 214, 194],    // 11: vivid iridescent sheen
    // Slender legs & crisp eye glint
    [54, 56, 68],      // 12: leg highlight
    [255, 255, 255]    // 13: eye catchlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function capsule(x0, y0, x1, y1, r0, r1, colorFn) {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) setPx(cx + dx, cy + dy, colorFn(u, dx / r, dy / r, d / r));
        }
      }
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  function drawMagpie(t) {
    const phase = (t / N) * Math.PI * 2;
    const tailAngle = -0.34 + Math.sin(phase) * 0.22; // long stepped tail lifts & dips cleanly!
    const headTilt = pulse(t, 12, 20, 28, 36);
    const bodyBob = Math.round(Math.sin(phase) * 0.7);

    // 1. Long dramatic graduated/stepped iridescent blue-green tail!
    const pivotX = 33, pivotY = 42 + bodyBob;
    const feathers = [
      { len: 29, offAng: -0.05, r0: 2.8, r1: 1.5 }, // longest upper tail feather
      { len: 23, offAng:  0.07, r0: 2.6, r1: 1.4 }, // stepped mid feather
      { len: 17, offAng:  0.19, r0: 2.3, r1: 1.2 }  // shorter lower feather
    ];
    for (let f = feathers.length - 1; f >= 0; f--) {
      const fe = feathers[f];
      const ang = Math.PI + tailAngle + fe.offAng;
      const tx = pivotX + Math.cos(ang) * fe.len;
      const ty = pivotY + Math.sin(ang) * fe.len;
      capsule(pivotX, pivotY, tx, ty, fe.r0, fe.r1, (u, nx, ny) => {
        if (u > 0.84) return 2;
        if (ny < -0.35) return u > 0.3 ? 11 : 10;
        if (ny > 0.42) return 8;
        return u > 0.4 ? 10 : 9;
      });
    }

    // 2. Slender dark bird legs standing crisply on two feet (slim separated toes, no branch!)
    capsule(42, 48, 41, 60, 0.9, 0.75, () => 2);
    capsule(47, 48, 47, 60, 0.9, 0.75, () => 12);
    // Clean delicate splayed toes
    setPx(39, 61, 2); setPx(40, 60, 2); setPx(43, 61, 2);
    setPx(45, 61, 2); setPx(46, 60, 2); setPx(49, 61, 2);

    // 3. Plump oval body: jet black upper breast/vent, crisp pure-white belly!
    const bx = 42.5, by = 39 + bodyBob;
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const nx = dx / 11.2;
        const ny = dy / 9.8;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        // White belly on lower-front & mid chest; jet black upper back & lower rump/vent
        const isBlackChest = (ny < -0.20) || (nx > 0.42 && ny < 0.08);
        const isBlackRump = (nx < -0.58 && ny > 0.0) || (ny > 0.65 && nx < 0.1);
        let c;
        if (isBlackChest || isBlackRump) {
          c = ny < -0.55 ? 3 : 2;
        } else {
          if (ny > 0.48 || nx < -0.35) c = 5;
          else if (nx > 0.25 && ny < 0.35) c = 7;
          else c = 6;
        }
        setPx(bx + dx, by + dy, c);
      }
    }

    // 4. Crisp bright white shoulder patch (scapulars) sweeping back into iridescent blue-green wing!
    capsule(44, 34 + bodyBob, 33, 39 + bodyBob, 4.4, 2.8, (u, nx, ny) => {
      if (u < 0.36) return ny > 0.4 ? 5 : 7;
      if (u > 0.80) return 2;
      if (ny < -0.35) return 11;
      if (ny > 0.40) return 8;
      return u < 0.62 ? 10 : 9;
    });
    // Crisp dark feather crease across wing
    for (let k = 0; k < 8; k++) {
      setPx(39 - k, 37 + Math.round(k * 0.45) + bodyBob, 8);
    }

    // 5. Glossy jet-blue-black head & beak tilting inquisitively!
    const hdx = Math.round(headTilt * 1.1);
    const hdy = Math.round(-headTilt * 1.4) + bodyBob;
    const hx = 50 + hdx, hy = 27.5 + hdy;

    // Neck connecting cleanly to chest
    capsule(47, 32 + bodyBob, hx - 1, hy + 2, 5.4, 4.9, (u, nx, ny) => nx < -0.3 ? 3 : 2);

    // Round glossy black head
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = (dx / 6.5) ** 2 + (dy / 6.0) ** 2;
        if (d > 1.0) continue;
        let c = 2;
        if (dy < -2.2 && dx < 2.2) c = 4;
        else if (dy < 0.2 && dx < 1.0) c = 3;
        setPx(hx + dx, hy + dy, c);
      }
    }

    // Sleek straight pointed bill (tilts slightly upward when head cocks!)
    const beakDy = -headTilt * 1.2;
    capsule(hx + 5.2, hy + 0.5, hx + 12.2, hy + 1.4 + beakDy, 2.3, 0.7, (u, nx, ny) => ny < -0.25 ? 4 : 2);

    // Alert dark glossy eye with crisp white glint ring!
    const ex = hx + 2, ey = hy - 1;
    setPx(ex, ey, 13);     setPx(ex + 1, ey, 1);
    setPx(ex, ey + 1, 1);  setPx(ex + 1, ey + 1, 1);
    setPx(ex - 1, ey + 1, 4);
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
    drawMagpie(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return magpie_16bit;
},
function(){
const canary_16bit = (() => {
  // カナリア　12fps・48コマ
  const S = 68;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [40, 26, 20],      // 1: K dark chromatic outline
    // Cheerful canary yellow plumage
    [164, 108, 22],    // 2: deep warm ochre shadow
    [214, 156, 28],    // 3: golden shadow / wing crease
    [244, 198, 44],    // 4: vibrant canary yellow mid
    [255, 228, 92],    // 5: bright sunlit canary
    [255, 248, 172],   // 6: soft cream-yellow chest highlight
    // Subtle folded wing olive-gold
    [184, 140, 32],    // 7: wing edge shade
    [226, 186, 56],    // 8: wing mid
    // Cute petite pale-peach conical beak & delicate feet
    [176, 112, 82],    // 9: beak/foot shadow
    [224, 160, 118],   // 10: beak/foot mid
    [252, 212, 174],   // 11: beak highlight
    // Mouth interior & eye glint
    [146, 54, 54],     // 12: open singing mouth inside
    [255, 255, 255]    // 13: crisp eye catchlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function capsule(x0, y0, x1, y1, r0, r1, colorFn) {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) setPx(cx + dx, cy + dy, colorFn(u, dx / r, dy / r, d / r));
        }
      }
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  function drawCanary(t) {
    const phase = (t / N) * Math.PI * 2;
    const breath = Math.sin(phase) * 0.65;
    const chirp1 = pulse(t, 6, 10, 12, 17);
    const chirp2 = pulse(t, 22, 26, 29, 35);
    const chirp = Math.max(chirp1, chirp2);
    const puff = chirp * 2.4 + Math.max(0, breath) * 0.45;
    const headLift = Math.round(chirp * 1.4 + breath * 0.35);
    const tailDip = chirp * 2.2 + breath * 0.9;

    // 1. Delicate slim perched bird legs & toes (NO perch, NO notes!)
    capsule(34, 48, 33, 56, 0.85, 0.72, () => 9);
    capsule(39, 48, 39, 56, 0.85, 0.72, () => 10);
    setPx(31, 57, 9); setPx(33, 57, 10); setPx(35, 57, 9);
    setPx(37, 57, 9); setPx(39, 57, 10); setPx(41, 57, 9);

    // 2. Slender neat canary tail extending down-left
    capsule(27, 42, 10, 52 + tailDip, 3.6, 1.35, (u, nx, ny) => {
      if (u > 0.74) return 2;
      if (ny > 0.35) return 3;
      if (ny < -0.35) return 5;
      return 4;
    });

    // 3. Plump round yellow body (chest puffs noticeably forward when singing!)
    const bx = 35.5 + puff * 0.45;
    const by = 37;
    const rx = 12.2 + puff * 0.72;
    const ry = 12.3 + puff * 0.22;
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const nx = dx / rx;
        const ny = dy / ry;
        if (nx * nx + ny * ny > 1.0) continue;
        let c = 4;
        if (ny > 0.62 || nx < -0.62) c = 2;
        else if (ny > 0.25 || nx < -0.25) c = 3;
        else if (nx > 0.22 && ny > -0.35 && ny < 0.35) c = 6;
        else if (ny < -0.3) c = 5;
        setPx(bx + dx, by + dy, c);
      }
    }

    // 4. Neat folded golden-olive wing with layered feather lines
    capsule(36, 35, 22, 43, 5.1, 2.0, (u, nx, ny) => {
      if (ny > 0.52) return 2;
      if (ny < -0.35 && u < 0.75) return 5;
      if (u > 0.62) return 7;
      return 8;
    });
    setPx(31, 38, 7); setPx(29, 39, 7); setPx(26, 40, 7); setPx(24, 41, 2);

    // 5. Sweet rounded yellow head facing right
    const hx = 43.5, hy = 23.5 - headLift;
    capsule(40, 29, hx - 1, hy + 2, 6.2, 5.8, (u, nx) => nx > 0.3 ? 6 : 4);
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = (dx / 8.5) ** 2 + (dy / 8.2) ** 2;
        if (d > 1.0) continue;
        let c = 4;
        if (dy / 8.2 > 0.6) c = 3;
        else if (dy < -2.8) c = 5;
        else if (dx > 2.5 && dy > -1.0) c = 6;
        if (dx < -4.2 && dy > 1.5) c = 3;
        setPx(hx + dx, hy + dy, c);
      }
    }

    // 6. Petite crisp pointed conical beak opening & closing distinctly twice!
    const open = chirp > 0.32 ? (chirp > 0.72 ? 2.6 : 1.5) : 0;
    // Sharp triangular upper mandible
    for (let i = 0; i <= 6; i++) {
      const u = i / 6;
      const bx2 = hx + 7.2 + u * 5.2;
      const by2 = hy - 0.6 - open * 0.65 * u;
      setPx(bx2, by2, u < 0.65 ? 11 : 10);
      if (u < 0.68) setPx(bx2, by2 + 1, 10);
    }
    if (open > 0.5) {
      setPx(hx + 8, hy + 1, 12);
      setPx(hx + 9, hy + 1, 12);
      setPx(hx + 10, hy + 1, 12);
    }
    // Petite pointed lower mandible
    for (let i = 0; i <= 5; i++) {
      const u = i / 5;
      const bx2 = hx + 7.2 + u * 4.5;
      const by2 = hy + 1.0 + open * 0.78 * u;
      setPx(bx2, by2, 9);
    }

    // Cute tiny bright glossy dark eye with crisp catchlight
    const ex = hx + 3, ey = hy - 2;
    setPx(ex, ey, 13);    setPx(ex + 1, ey, 1);
    setPx(ex, ey + 1, 1); setPx(ex + 1, ey + 1, 1);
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
    drawCanary(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return canary_16bit;
},
function(){
const arowana_16bit = (() => {
  // アロワナ　12fps・48コマ
  const S = 76;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [36, 22, 24],      // 1: K dark chromatic outline
    // Gleaming large golden overlapping scales (clean bold metallic gold ramp!)
    [122, 68, 18],     // 2: crisp bronze scale rim
    [176, 114, 28],    // 3: rich amber gold shade
    [224, 166, 44],    // 4: golden scale mid
    [248, 210, 82],    // 5: bright metallic gold
    [255, 242, 162],   // 6: sunlit gold sheen
    [255, 254, 218],   // 7: crisp scale glint
    // Long flowing reddish-orange dorsal, anal & caudal fins
    [128, 32, 22],     // 8: fin deep crimson shadow / ray
    [182, 54, 30],     // 9: fin red-orange mid
    [228, 96, 44],     // 10: fin vivid vermilion-orange
    [252, 152, 82],    // 11: fin glowing edge
    // Creamy gold belly, dark mouth cavity & eye glint
    [238, 218, 168],   // 12: pale gold belly
    [98, 28, 30],      // 13: dark open jaw interior
    [255, 255, 255]    // 14: crisp eye catchlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function capsule(x0, y0, x1, y1, r0, r1, colorFn) {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) setPx(cx + dx, cy + dy, colorFn(u, dx / r, dy / r, d / r));
        }
      }
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  function drawArowana(t) {
    const phase = (t / N) * Math.PI * 2;
    const jawOpen = pulse(t, 12, 20, 26, 36);
    const bodyGlide = Math.sin(phase) * 1.1;
    const sheenX = 18 + ((t / N) * 40);

    // 1. Long flowing reddish-orange dorsal & anal fins extending cleanly back toward tail
    for (let x = 18; x <= 39; x++) {
      const u = (x - 18) / 21;
      const wave = Math.sin(phase * 2 - x * 0.28) * (1.7 * (1 - u * 0.45));
      const spineY = 38 + bodyGlide + Math.sin(phase - x * 0.14) * (1.3 * (1 - u));
      const dorsalH = (1 - u * 0.35) * 6.0;
      for (let k = 0; k <= dorsalH; k++) {
        const y = spineY - 7.0 * (0.65 + 0.35 * u) - k + wave * (k / dorsalH);
        let c = k > dorsalH - 1.5 ? 11 : ((x % 3 === 0) ? 8 : (k > 2.5 ? 10 : 9));
        setPx(x, y, c);
      }
      const analH = (1 - Math.abs(u - 0.35) * 0.55) * 6.8;
      for (let k = 0; k <= analH; k++) {
        const y = spineY + 7.2 * (0.65 + 0.35 * u) + k + wave * (k / analH) * 0.9;
        let c = k > analH - 1.5 ? 11 : ((x % 3 === 0) ? 8 : (k > 2.8 ? 10 : 9));
        setPx(x, y, c);
      }
    }

    // 2. Broad rounded reddish-gold fan tail fin undulating smoothly
    const tailY = 38 + bodyGlide + Math.sin(phase - 18 * 0.14) * 1.3;
    for (let dx = -9; dx <= 2; dx++) {
      const u = (2 - dx) / 11;
      const wave = Math.sin(phase * 2 + u * 2.2) * (2.2 * u);
      const halfH = 4.0 + u * 6.2;
      for (let dy = -Math.ceil(halfH); dy <= Math.ceil(halfH); dy++) {
        if (Math.hypot(dx / 10.2, dy / (halfH + 0.8)) > 1.0) continue;
        const ray = Math.sin(dy * 1.6) > 0.65;
        let c = u > 0.78 ? 11 : (ray ? 8 : (u > 0.4 ? 10 : 9));
        if (u < 0.28 && Math.abs(dy) < 3.2) c = 4;
        setPx(19 + dx, tailY + dy + wave, c);
      }
    }

    // 3. Regal sleek golden armored torso with large bold clean crescent fish scales!
    for (let x = 18; x <= 57; x++) {
      const u = (x - 18) / 39;
      const spineY = 38 + bodyGlide + Math.sin(phase - x * 0.14) * (1.3 * (1 - u));
      const topR = 3.6 + Math.pow(u, 0.45) * 4.5 - (u > 0.88 ? (u - 0.88) * 16 : 0);
      const botR = 4.0 + Math.sin(Math.pow(u, 0.65) * Math.PI) * 5.2 + (u > 0.75 ? (1 - u) * 5 : 0);
      for (let dy = -Math.ceil(topR); dy <= Math.ceil(botR); dy++) {
        const y = spineY + dy;
        const ny = dy < 0 ? dy / Math.max(1, topR) : dy / Math.max(1, botR);
        let c = 4;
        if (x < 48) {
          // Bold clean large overlapping crescent scales (4 rows vertically, 5px wide)
          const rowH = 3.8;
          const colW = 5.0;
          const ry = (dy + 8) / rowH;
          const rIdx = Math.floor(ry);
          const rx = (x - 18) / colW + (rIdx % 2) * 0.5;
          const fx = rx - Math.floor(rx); // 0 left -> 1 right
          const fy = ry - rIdx - 0.5;     // -0.5..0.5
          // Rear-left crescent edge arc of each large golden scale
          const distCenter = Math.hypot((fx - 0.62) * 1.15, fy);
          if (Math.abs(distCenter - 0.52) < 0.095 && fx < 0.55) {
            c = 2;
          } else if (ny < -0.55) {
            c = 3;
          } else if (ny > 0.68) {
            c = 12;
          } else if (fx > 0.4 && ny < 0.25) {
            c = 5;
          } else {
            c = 4;
          }
          // Smooth metallic shine gliding across scale rows
          if (Math.abs(x - sheenX + dy * 0.42) < 3.0 && ny < 0.45 && c !== 2) {
            c = Math.abs(x - sheenX + dy * 0.42) < 1.3 ? 7 : 6;
          }
        } else {
          if (ny < -0.45) c = 5;
          else if (ny > 0.65) c = 3;
          else c = 4;
          if (Math.abs(x - 48) < 0.9) c = 2;
          if (Math.abs(x - 51) < 0.7 && dy > -3 && dy < 4) c = 3;
        }
        setPx(x, y, c);
      }
    }

    // 4. Upper head & iconic upturned lower jaw hinging smoothly open
    const hy = 37 + bodyGlide;
    capsule(54, hy - 3, 61.5, hy - 2.0 - jawOpen * 1.1, 4.0, 1.7, (u, nx, ny) => ny < -0.35 ? 6 : (ny > 0.4 ? 3 : 5));
    if (jawOpen > 0.18) {
      for (let k = 0; k < 5; k++) {
        setPx(56 + k, hy + 0.5, 13);
        if (jawOpen > 0.45) setPx(56 + k, hy + 1.5, 13);
      }
    }
    const jawDrop = jawOpen * 3.8;
    capsule(54.5, hy + 3.0, 62.5, hy - 0.5 + jawDrop, 3.4, 1.5, (u, nx, ny) => ny > 0.4 ? 2 : (ny < -0.3 ? 5 : 4));

    // Two distinct golden-orange chin barbels projecting forward-right
    const tipX = 62.5, tipY = hy - 0.2 + jawDrop;
    capsule(tipX - 0.5, tipY, tipX + 4.2, tipY - 2.4 + jawOpen * 0.5, 1.0, 0.5, () => 10);
    capsule(tipX - 0.6, tipY + 1.1, tipX + 3.8, tipY + 1.0 + jawOpen * 1.2, 1.0, 0.5, () => 11);

    // Sweeping pointed reddish-gold pectoral fin
    const finSwing = Math.sin(phase + 0.8) * 1.4;
    capsule(48, hy + 5, 37, hy + 11 + finSwing, 2.6, 1.0, (u, nx, ny) => u > 0.65 ? 11 : (ny > 0.3 ? 8 : 10));

    // Sharp regal eye with bright golden iris ring
    const ex = 55.5, ey = hy - 2.5;
    setPx(ex - 1, ey - 1, 6); setPx(ex, ey - 1, 5); setPx(ex + 1, ey - 1, 6);
    setPx(ex - 1, ey, 5);     setPx(ex, ey, 14);    setPx(ex + 1, ey, 1);
    setPx(ex - 1, ey + 1, 5); setPx(ex, ey + 1, 1); setPx(ex + 1, ey + 1, 1);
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
    drawArowana(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return arowana_16bit;
},
function(){
const bettafish_16bit = (() => {
  // ベタ　12fps・48コマ
  const S = 74;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 18, 42],      // 1: K dark chromatic outline
    // Iridescent royal blue compact body
    [18, 42, 108],     // 2: deep navy-blue shadow
    [26, 82, 178],     // 3: royal blue mid
    [44, 138, 232],    // 4: electric blue highlight
    [114, 198, 255],   // 5: bright cyan-blue rim
    [206, 242, 255],   // 6: scale glint
    // Blue-to-violet-to-crimson gradient ornamental fins!
    [98, 52, 176],     // 7: violet transition mid
    [152, 42, 128],    // 8: magenta-plum mid
    [198, 34, 78],     // 9: rich ruby crimson
    [234, 62, 86],     // 10: vivid crimson-red ruffle
    [255, 132, 136],   // 11: bright rosy-red ruffled edge glint
    // Eye catchlight
    [255, 255, 255]    // 12: pure white glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function gradFinColor(u, rayLine) {
    if (rayLine && u > 0.18 && u < 0.90) {
      return u < 0.42 ? 2 : (u < 0.68 ? 8 : 9);
    }
    if (u < 0.24) return 3;
    if (u < 0.42) return 4;
    if (u < 0.56) return 7;
    if (u < 0.70) return 8;
    if (u < 0.85) return 9;
    if (u < 0.94) return 10;
    return 11;
  }

  function drawBetta(t) {
    const phase = (t / N) * Math.PI * 2;
    const bloom = 0.72 + 0.28 * Math.sin(phase); // fan tail gracefully opens & closes!
    const bob = Math.sin(phase + 0.6) * 1.1;

    const rootX = 41;
    const rootY = 36 + bob;

    // 1. Giant spectacular fan-shaped tail fin (blue -> violet -> crimson ruffled outer rim!)
    const fanHalfAng = 0.92 + bloom * 0.42;
    const fanLen = 27 + bloom * 3.8;
    const stepsA = 64;
    for (let ia = -stepsA; ia <= stepsA; ia++) {
      const f = ia / stepsA; // -1..1 across fan height
      const ang = Math.PI + f * fanHalfAng;
      const ruffle = Math.sin(f * 15.0 + phase) * 1.3;
      const maxR = fanLen * (0.86 + 0.14 * Math.cos(f * 1.3)) + ruffle;
      const isRay = Math.abs(Math.sin(f * 16.0)) < 0.14;
      for (let r = 2; r <= maxR; r += 0.75) {
        const u = r / maxR;
        const swayY = Math.sin(phase - u * 2.1 + f * 1.8) * (2.6 * u);
        const px = rootX + Math.cos(ang) * r;
        const py = rootY + Math.sin(ang) * r + swayY;
        setPx(px, py, gradFinColor(u, isRay));
      }
    }

    // 2. Tall billowing dorsal fin sweeping upward-left from upper back
    for (let i = 0; i <= 34; i++) {
      const s = i / 34;
      const bx = 46 - s * 11;
      const by = 30.5 + bob + s * 1.2;
      const ang = -1.78 - s * 0.85;
      const len = 13.5 + Math.sin(s * Math.PI) * 5.2 + Math.sin(s * 12 + phase) * 1.0;
      const isRay = i % 3 === 0;
      for (let r = 0; r <= len; r += 0.75) {
        const u = r / len;
        const billowX = Math.sin(phase - u * 2.0) * (1.8 * u);
        setPx(bx + Math.cos(ang) * r + billowX, by + Math.sin(ang) * r, gradFinColor(u, isRay));
      }
    }

    // 3. Dramatic sweeping anal fin billowing underneath toward the back
    for (let i = 0; i <= 36; i++) {
      const s = i / 36;
      const bx = 47 - s * 13;
      const by = 41.5 + bob - s * 1.5;
      const ang = 1.65 + s * 0.82;
      const len = 14.0 + Math.sin(s * Math.PI) * 6.0 + Math.cos(s * 11 - phase) * 1.0;
      const isRay = i % 3 === 0;
      for (let r = 0; r <= len; r += 0.75) {
        const u = r / len;
        const billowX = Math.sin(phase - u * 2.3 + 0.5) * (2.2 * u);
        setPx(bx + Math.cos(ang) * r + billowX, by + Math.sin(ang) * r, gradFinColor(u, isRay));
      }
    }

    // 4. Two long slender ventral/pelvic ribbon fins streaming gracefully below the chest!
    for (let k = 0; k < 2; k++) {
      const ox = 52 - k * 2.5;
      const oy = 41 + bob;
      const segs = 22;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const px = ox - u * (9 + k * 2) + Math.sin(phase * 1.0 - u * 3.8 + k * 1.1) * (2.8 * u);
        const py = oy + u * (15 - k * 2);
        const c = u < 0.35 ? 4 : (u < 0.65 ? 8 : (u < 0.88 ? 10 : 11));
        setPx(px, py, c);
        if (u < 0.6) setPx(px + 1, py, u < 0.3 ? 3 : 9);
      }
    }

    // 5. Compact streamlined iridescent royal-blue body facing right!
    for (let x = 38; x <= 64; x++) {
      const u = (x - 38) / 26; // 0 = tail root, 1 = nose tip
      const taper = Math.sin(Math.pow(u, 0.75) * Math.PI);
      const topR = 3.2 + taper * 4.4;
      const botR = 3.0 + taper * 4.1;
      for (let dy = -Math.ceil(topR); dy <= Math.ceil(botR); dy++) {
        const y = rootY + dy;
        const ny = dy < 0 ? dy / topR : dy / botR;
        // Subtle gleaming fish scale shimmer across blue torso
        const scale = (x < 54) ? ((x + dy * 2) % 4 === 0 && dy % 2 === 0) : false;
        let c = 3;
        if (ny > 0.55 || x < 41) c = 2;
        else if (ny < -0.52) c = 5;
        else if (ny < -0.15) c = 4;
        if (scale && ny < 0.25) c = ny < -0.25 ? 6 : 5;
        // Curved gill plate edge
        if (Math.abs(x - 53.5) < 0.9 && Math.abs(dy) < 4.5) c = 2;
        if (x > 54 && ny < -0.2 && ny > -0.65) c = 5;
        setPx(x, y, c);
      }
    }

    // Delicate translucent-blue pectoral fin on side
    for (let dy = -2; dy <= 3; dy++) {
      for (let dx = -4; dx <= 0; dx++) {
        if (dx * dx * 0.4 + dy * dy * 0.9 <= 5.2) {
          setPx(51 + dx, rootY + 2 + dy + Math.round(Math.sin(phase) * 0.8), dx < -2 ? 5 : 4);
        }
      }
    }

    // Proud upturned betta mouth tip & gleaming dark eye with catchlight
    setPx(63, rootY - 1, 2);
    setPx(64, rootY, 2);
    const ex = 58, ey = rootY - 1.5;
    setPx(ex - 1, ey - 1, 5); setPx(ex, ey - 1, 5);
    setPx(ex, ey, 12);        setPx(ex + 1, ey, 1);
    setPx(ex, ey + 1, 1);     setPx(ex + 1, ey + 1, 1);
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
    drawBetta(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return bettafish_16bit;
},
function(){
const nudibranch_16bit = (() => {
  // ウミウシ　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 22, 48],      // 1: K dark chromatic outline
    // Jewel cobalt-azure blue sea slug body
    [16, 44, 118],     // 2: deep cobalt shadow
    [26, 80, 178],     // 3: rich royal blue shade
    [42, 128, 228],    // 4: vivid azure blue mid
    [88, 178, 252],    // 5: bright cerulean highlight
    // Vivid wavy yellow mantle skirt border
    [184, 122, 14],    // 6: yellow shadow edge
    [232, 182, 24],    // 7: golden yellow mid
    [255, 228, 68],    // 8: vivid bright yellow skirt
    [255, 250, 166],   // 9: yellow highlight crest
    // Crisp bright white dorsal spots
    [214, 236, 255],   // 10: spot shade
    [255, 255, 252],   // 11: crisp pure white spot
    // Warm orange-gold sensory rhinophores & rear gill plumes!
    [186, 62, 18],     // 12: deep orange shadow
    [238, 116, 30],    // 13: vivid orange mid
    [255, 178, 56],    // 14: golden orange tip highlight
    [255, 230, 124]    // 15: bright plume crest
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function capsule(x0, y0, x1, y1, r0, r1, colorFn) {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) setPx(cx + dx, cy + dy, colorFn(u, dx / r, dy / r, d / r));
        }
      }
    }
  }

  function drawNudibranch(t) {
    const phase = (t / N) * Math.PI * 2;
    const baseY = 47;

    // 1. Rear lush feathery rosette of branchial gill plumes (fluttering gently!)
    const gx = 19, gy = 33.5;
    const plumeAngles = [-2.5, -2.0, -1.5, -1.0, -0.55];
    for (let i = 0; i < plumeAngles.length; i++) {
      const sway = Math.sin(phase * 1.0 - i * 0.7) * 0.16;
      const ang = plumeAngles[i] + sway;
      const len = 8.5 + (i === 2 ? 2.5 : (i === 1 || i === 3 ? 1.5 : 0));
      const tx = gx + Math.cos(ang) * len;
      const ty = gy + Math.sin(ang) * len;
      capsule(gx, gy, tx, ty, 2.1, 1.0, (u, nx, ny) => {
        if (u > 0.72) return 15;
        if (u > 0.42) return 14;
        if (ny > 0.25) return 12;
        return 13;
      });
    }

    // 2. Two cute curved sensory antennae (rhinophores) on the right head waving playfully!
    const swayFront = Math.sin(phase) * 0.22;
    const swayBack = Math.sin(phase + 0.8) * 0.18;
    // Far rhinophore
    capsule(51.5, 31.5, 55.5 + swayBack * 6, 19.5, 2.0, 1.1, (u) => u > 0.7 ? 15 : (u > 0.35 ? 13 : 12));
    // Near rhinophore (with subtle ribbed rings!)
    capsule(48.0, 32.5, 50.5 + swayFront * 7, 19.0, 2.2, 1.2, (u) => {
      if (u > 0.75) return 15;
      if (Math.sin(u * 18) > 0.45) return 14;
      return u < 0.2 ? 12 : 13;
    });

    // 3. Plump blue slug body (dome rising smoothly along center, facing right!)
    for (let x = 9; x <= 60; x++) {
      const u = (x - 9) / 51; // 0 = rear tail, 1 = front head
      const arch = Math.sin(Math.pow(u, 0.88) * Math.PI);
      const topY = baseY - 4.0 - arch * 14.5;
      const footY = baseY + 1.0;
      for (let y = Math.round(topY); y <= Math.round(footY); y++) {
        const v = (y - topY) / Math.max(1, footY - topY); // 0 top -> 1 bottom
        let c = 4;
        if (v > 0.78) c = 2;
        else if (v > 0.52) c = 3;
        else if (v < 0.24 && u > 0.16 && u < 0.84) c = 5;
        setPx(x, y, c);
      }
    }

    // 4. Crisp bright white round/oval dorsal spots across the blue dome!
    const spots = [
      [28, 35, 2.4, 1.8],
      [36, 33, 2.8, 2.0],
      [44, 35, 2.3, 1.8],
      [31, 41, 2.1, 1.5],
      [40, 40, 2.4, 1.6],
      [50, 39, 1.8, 1.4],
      [22, 41, 1.9, 1.4],
      [15, 43, 1.5, 1.1]
    ];
    for (const [sx, sy, rx, ry] of spots) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = (dx / rx) ** 2 + (dy / ry) ** 2;
          if (d <= 1.0) {
            setPx(sx + dx, sy + dy, dy > 0.6 || d > 0.78 ? 10 : 11);
          }
        }
      }
    }

    // 5. Vivid wavy yellow mantle skirt rippling smoothly along the entire lower edge!
    for (let x = 8; x <= 61; x++) {
      const u = (x - 8) / 53;
      const wave = Math.sin(u * Math.PI * 6.5 - phase) * 2.2;
      const skirtMidY = baseY + wave * 0.85;
      const skirtH = 3.2 + Math.sin(u * Math.PI) * 1.4;
      for (let dy = -Math.ceil(skirtH); dy <= Math.ceil(skirtH); dy++) {
        const y = Math.round(skirtMidY + dy);
        if (y >= S - 3) continue;
        let c = 8;
        if (dy > skirtH - 1.1) c = 6;
        else if (dy > 0.6) c = 7;
        else if (dy < -skirtH + 1.4 && wave < 0.6) c = 9;
        setPx(x, y, c);
      }
      // Subtle blue inner seam above yellow ruffle edge
      setPx(x, Math.round(skirtMidY - skirtH - 0.5), 2);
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
    drawNudibranch(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return nudibranch_16bit;
},
function(){
const seacucumber_16bit = (() => {
  // ナマコ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [34, 16, 18],      // 1: K dark chromatic outline
    // Red-brown glossy damp sea cucumber skin
    [62, 26, 22],      // 2: deep shadow underside / mouth ring
    [102, 42, 34],     // 3: dark red-brown shade
    [146, 64, 48],     // 4: rich red-brown mid
    [186, 92, 68],     // 5: warm red-brown light
    [220, 130, 102],   // 6: soft bump highlight
    [248, 190, 166],   // 7: moist wet specular glint
    // Soft pale-tan underside & tiny tube feet (kankaku)
    [172, 130, 108],   // 8: tube foot shade
    [214, 174, 148],   // 9: tube foot mid
    [242, 212, 188]    // 10: tube foot bright tip
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  // Varied organic fleshy papillae bumps along the dorsal & side body
  const bumps = [
    [0.14, -0.76, 2.0], [0.29, -0.86, 3.2], [0.45, -0.82, 2.3], [0.60, -0.87, 3.1], [0.76, -0.76, 2.1], [0.87, -0.62, 1.8],
    [0.21, -0.34, 2.7], [0.38, -0.36, 2.0], [0.54, -0.32, 3.0], [0.70, -0.28, 2.3], [0.82, -0.20, 1.9],
    [0.26,  0.14, 2.1], [0.45,  0.18, 2.6], [0.63,  0.15, 2.0]
  ];

  function drawSeaCucumber(t) {
    const phase = (t / N) * Math.PI * 2;
    // Inchworm peristalsis: contracts shorter & taller, then stretches forward-right & slightly lower!
    const stretch = Math.sin(phase); // -1 compressed, +1 extended forward
    const leftX = 9 + (stretch < 0 ? -stretch * 3.0 : 0);
    const rightX = 60 + (stretch > 0 ? stretch * 4.5 : -stretch * 0.5);
    const len = rightX - leftX;
    const midY = 39 - stretch * 1.4;
    const baseFootY = 48.5;

    // 1. Row of tiny stubby pale-tan tube feet (kankaku) rippling sequentially along bottom!
    const footCount = 9;
    for (let i = 0; i < footCount; i++) {
      const u = 0.14 + (i / (footCount - 1)) * 0.72;
      const fx = leftX + u * len;
      const footWave = Math.sin(phase * 2 - i * 0.95);
      const stepX = footWave * 1.3;
      const footLen = 4.2 - Math.max(0, footWave) * 1.1;
      const yTop = baseFootY - 1.5;
      const yBot = yTop + footLen;
      for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
        const vv = (y - yTop) / Math.max(1, yBot - yTop);
        const cx = fx + stepX * vv;
        setPx(cx - 1, y, 8);
        setPx(cx, y, vv > 0.65 ? 10 : 9);
        setPx(cx + 1, y, 8);
      }
    }

    // 2. Plump thick curved cylindrical red-brown torso!
    for (let x = Math.round(leftX); x <= Math.round(rightX); x++) {
      const u = (x - leftX) / Math.max(1, len);
      // Rounded capsule ends (slightly blunter front-right mouth end)
      const endRound = Math.pow(Math.max(0.02, Math.sin(u * Math.PI)), 0.34);
      const hump = (stretch < 0 ? -stretch * 3.0 * Math.sin(u * Math.PI) : 0);
      const topR = (10.5 + hump) * endRound;
      const botR = (9.2 - stretch * 0.6) * endRound;
      const cy = midY - Math.sin(u * Math.PI) * (2.6 + hump * 0.45);
      for (let dy = -Math.ceil(topR); dy <= Math.ceil(botR); dy++) {
        const y = cy + dy;
        const ny = dy < 0 ? dy / Math.max(1, topR) : dy / Math.max(1, botR);
        let c = 4;
        if (ny > 0.72) c = 8; // warm pale belly edge
        else if (ny > 0.48) c = 2;
        else if (ny > 0.16) c = 3;
        else if (ny < -0.58) c = 5;
        // Subtle glossy wet lengthwise sheen stripe
        if (ny > -0.68 && ny < -0.35 && u > 0.14 && u < 0.84) {
          c = (Math.sin(u * 11 - phase) > 0.35) ? 6 : 5;
        }
        // Subtle dark fleshy ring wrinkles when contracted
        if (stretch < -0.25 && Math.sin(u * 26) > 0.75 && ny > -0.3 && ny < 0.5) c = 3;
        setPx(x, y, c);
      }
    }

    // 3. Soft fleshy rounded papillae/tubercles studding the top and sides!
    for (let i = 0; i < bumps.length; i++) {
      const [bu, bv, br] = bumps[i];
      const bx = leftX + bu * len;
      const hump = (stretch < 0 ? -stretch * 3.0 * Math.sin(bu * Math.PI) : 0);
      const cy = midY - Math.sin(bu * Math.PI) * (2.6 + hump * 0.45);
      const localTopR = 10.5 + hump;
      const by = cy + bv * localTopR;
      const ri = Math.ceil(br);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy * 0.92);
          if (d > br) continue;
          let c = 5;
          if (dy > br * 0.35 || dx > br * 0.45) c = 3;
          else if (dy < -br * 0.2 && dx < br * 0.25) c = bv < -0.5 ? 7 : 6;
          else if (bv > 0) c = 4;
          setPx(bx + dx, by + dy, c);
        }
      }
    }

    // 4. Subtle soft recessed oral mouth ring facing right at front tip
    const mx = rightX - 1.5;
    const my = midY + 1.5;
    setPx(mx, my - 1, 2); setPx(mx + 1, my - 1, 3);
    setPx(mx - 1, my, 2); setPx(mx, my, 2); setPx(mx + 1, my, 2);
    setPx(mx, my + 1, 3);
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
    drawSeaCucumber(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return seacucumber_16bit;
},
function(){
const waterbug_16bit = (() => {
  // タガメ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [28, 19, 14],      // 1: K dark chromatic outline
    // Broad flattened olive-brown chitin carapace & overlapping wings
    [54, 36, 22],      // 2: deep chitin shadow / seam
    [82, 58, 34],      // 3: dark brown base
    [114, 82, 48],     // 4: rich bark-brown mid
    [148, 110, 68],    // 5: warm tan-brown highlight
    [186, 148, 96],    // 6: pale ochre rim trim / stripe
    [224, 192, 138],   // 7: damp chitin specular sheen
    // Glossy compound eyes & swimming leg fringe hairs
    [32, 24, 28],      // 8: dark glossy eye
    [164, 136, 98],    // 9: subtle hind leg oar feather fringe
    [255, 255, 255]    // 10: tiny eye glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= S - 2 || yi < 2 || yi >= S - 2) return;
    grid[yi * S + xi] = c;
  }

  function capsule(x0, y0, x1, y1, r0, r1, colorFn) {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      const r = r0 + (r1 - r0) * u;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) setPx(cx + dx, cy + dy, colorFn(u, dx / r, dy / r, d / r));
        }
      }
    }
  }

  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  function drawWaterbug(t) {
    const phase = (t / N) * Math.PI * 2;
    const kick = Math.sin(phase);
    const snap = pulse(t, 10, 15, 22, 30);
    const lungeX = Math.round(kick * 1.1);
    const cx = 34 + lungeX;
    const cy = 36;

    // 1. Middle slender brown walking legs splayed neatly sideways (scaled cleanly inside 72px!)
    for (const side of [-1, 1]) {
      const kx = cx + 3.5;
      const ky = cy + side * 14.5;
      capsule(cx + 1, cy + side * 9, kx, ky, 1.7, 1.2, (u, nx, ny) => ny * side < 0 ? 5 : 3);
      capsule(kx, ky, cx - 8.5, cy + side * 19.0, 1.3, 0.75, (u) => u > 0.7 ? 2 : 4);
    }

    // 2. Broad oar-like hind swimming legs sweeping powerfully backward in unison!
    const oarSweep = kick * 0.42;
    for (const side of [-1, 1]) {
      const hipX = cx - 7;
      const hipY = cy + side * 8.0;
      const ang1 = side * (2.15 + oarSweep * 0.7);
      const kneeX = hipX + Math.cos(ang1) * 9.5;
      const kneeY = hipY + Math.sin(ang1) * 9.5;
      capsule(hipX, hipY, kneeX, kneeY, 2.2, 1.8, (u, nx, ny) => ny * side < 0 ? 5 : 3);

      const ang2 = side * (2.42 + oarSweep * 1.0);
      const footX = kneeX + Math.cos(ang2) * 10.5;
      const footY = kneeY + Math.sin(ang2) * 10.5;
      capsule(kneeX, kneeY, footX, footY, 2.4, 0.95, (u, nx, ny) => {
        if (Math.abs(ny) > 0.6 && u > 0.25) return 9;
        return ny * side < 0 ? 5 : 3;
      });
    }

    // 3. Large dramatic curved sickle-shaped raptorial front grasping legs projecting forward-right!
    const clawClose = snap * 0.44;
    for (const side of [-1, 1]) {
      const shoulderX = cx + 9.5;
      const shoulderY = cy + side * 5.5;
      const elbowAng = side * (0.68 - clawClose * 0.55);
      const elbowX = shoulderX + Math.cos(elbowAng) * 10.5;
      const elbowY = shoulderY + Math.sin(elbowAng) * 10.5;
      capsule(shoulderX, shoulderY, elbowX, elbowY, 3.3, 2.6, (u, nx, ny) => {
        if (ny * side < -0.25) return 6;
        if (ny * side > 0.42) return 2;
        return 4;
      });
      const tipAng = side * (-0.56 - clawClose * 0.62);
      const midX = elbowX + Math.cos(side * (0.04 - clawClose * 0.55)) * 6.0;
      const midY = elbowY + Math.sin(side * (0.04 - clawClose * 0.55)) * 6.0;
      const tipX = midX + Math.cos(tipAng) * 5.8;
      const tipY = midY + Math.sin(tipAng) * 5.8;
      capsule(elbowX, elbowY, midX, midY, 1.85, 1.3, () => 5);
      capsule(midX, midY, tipX, tipY, 1.3, 0.65, (u) => u > 0.55 ? 2 : 6);
    }

    // 4. Broad flattened oval brown shield-like abdomen & overlapping hemelytra wings!
    for (let x = cx - 19; x <= cx + 9; x++) {
      const u = (x - (cx - 19)) / 28;
      const halfW = 11.8 * Math.pow(Math.max(0.02, Math.sin(u * Math.PI * 0.88 + 0.12)), 0.55);
      for (let dy = -Math.ceil(halfW); dy <= Math.ceil(halfW); dy++) {
        const v = dy / Math.max(1, halfW);
        let c = 4;
        if (Math.abs(v) > 0.86) c = 6;
        else if (Math.abs(v) > 0.72) c = 3;
        else if (v < -0.25) c = 5;
        else if (v > 0.35) c = 3;
        if (u > 0.15 && u < 0.72 && Math.abs(dy) < 0.75) c = 2;
        if (Math.abs(u - 0.34 - Math.abs(v) * 0.18) < 0.048) c = 2;
        if (u > 0.34 && u < 0.78 && Math.abs(Math.abs(v) - 0.38) < 0.05) c = 3;
        if (u < 0.30 && Math.abs(Math.abs(v) - 0.25) < 0.05) c = 2;
        if (u > 0.62 && Math.abs(v) < (u - 0.62) * 1.45) {
          c = Math.abs(Math.abs(v) - (u - 0.62) * 1.45) < 0.095 ? 2 : (v < 0 ? 5 : 4);
        }
        if (u > 0.45 && u < 0.72 && v > -0.58 && v < -0.32) c = 7;
        setPx(x, cy + dy, c);
      }
    }

    // 5. Distinct trapezoidal pronotum armor plate facing right
    for (let x = cx + 5; x <= cx + 13.5; x++) {
      const u = (x - (cx + 5)) / 8.5;
      const halfW = 9.8 - u * 3.8;
      for (let dy = -Math.ceil(halfW); dy <= Math.ceil(halfW); dy++) {
        const v = dy / Math.max(1, halfW);
        let c = 4;
        if (u < 0.16) c = 2;
        else if (Math.abs(v) > 0.84) c = 6;
        else if (Math.abs(dy) < 0.65) c = 3;
        else if (v < -0.25) c = 5;
        else if (v > 0.45) c = 3;
        if (u > 0.35 && u < 0.7 && v > -0.6 && v < -0.3) c = 7;
        setPx(x, cy + dy, c);
      }
    }

    // 6. Small triangular head & glossy bead-like compound eyes
    capsule(cx + 13, cy, cx + 18.5, cy, 3.8, 1.3, (u, nx, ny) => ny < -0.2 ? 5 : 3);
    for (const side of [-1, 1]) {
      setPx(cx + 14.5, cy + side * 3.2, 8);
      setPx(cx + 15.5, cy + side * 3.2, 8);
      setPx(cx + 14.5, cy + side * 2.4, side < 0 ? 10 : 8);
      setPx(cx + 15.5, cy + side * 2.4, 8);
    }

    // Tiny breathing siphon nub at rear tip
    setPx(cx - 20, cy, 2);
    setPx(cx - 19, cy, 3);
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
    drawWaterbug(t);
    applyOutline();
    flush();
    return canvas;
  };
})();
return waterbug_16bit;
}
]);
