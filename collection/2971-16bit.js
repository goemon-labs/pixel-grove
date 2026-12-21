window.pixelBatch("2971-16bit",[
function(){
const tonguedepressor_16bit = (() => {
  // 舌圧子　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [32, 20, 18],      // 1: dark outline
    [136, 86, 48],     // 2: wood side edge deep
    [182, 128, 76],    // 3: wood shade / grain
    [218, 168, 108],   // 4: wood mid tan
    [240, 200, 144],   // 5: wood bright face
    [252, 232, 192],   // 6: wood light sheen
    [255, 252, 236],   // 7: pure pale glint
    [198, 146, 88],    // 8: wood fine grain streak
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const tipBob = 0.08 * Math.sin(phase); // gentle tip tilt up & down
    const ang = -0.68 + tipBob;            // angled boldly up-right
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const pivX = 16, pivY = 54;            // pivot near bottom-left end so tip bobs nicely
    const shinePos = -10 + ((t * 1.9) % 72);

    // Draw underside thin wooden thickness first (shifted +1.5,+2.2)
    for (let sy = 2; sy < S - 2; sy++) {
      for (let sx = 2; sx < S - 2; sx++) {
        const dx = sx - (pivX + 1.5), dy = sy - (pivY + 2.5);
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        // Capsule length 0..52, radius 7.4
        const cxClamped = Math.max(4, Math.min(48, lx));
        const d = Math.hypot(lx - cxClamped, ly);
        if (d <= 7.4) {
          setPx(sx, sy, ly > 2 ? 2 : 3);
        }
      }
    }

    // Draw smooth flat top wood spatula face
    for (let sy = 2; sy < S - 2; sy++) {
      for (let sx = 2; sx < S - 2; sx++) {
        const dx = sx - pivX, dy = sy - pivY;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        const cxClamped = Math.max(4, Math.min(48, lx));
        const d = Math.hypot(lx - cxClamped, ly);
        if (d > 7.4) continue;

        let c = 4;
        if (d > 6.3 && ly > 0) c = 3;
        else if (d > 6.2 && ly < 0) c = 6;
        else if (ly < -2.2) c = 5;
        else if (ly > 3.2) c = 3;

        // Subtle organic longitudinal birch wood grain lines
        const grain = Math.sin(ly * 1.55 + Math.sin(lx * 0.14) * 1.6);
        if (grain > 0.72 && d < 6.0) c = 8;
        else if (grain < -0.78 && d < 6.0 && ly > -4) c = 3;

        // Moving pale white sheen gliding smoothly from end to end
        const sd = lx - shinePos;
        if (sd >= -2.5 && sd <= 2.5) c = 7;
        else if (sd > 2.5 && sd <= 6.0) c = 6;

        setPx(sx, sy, c);
      }
    }

    flush();
    return canvas;
  };
})();
return tonguedepressor_16bit;
},
function(){
const gauzepack_16bit = (() => {
  // 滅菌ガーゼ　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 30, 52],      // 1: dark outline
    [136, 152, 184],   // 2: gauze deep blue-gray
    [174, 188, 216],   // 3: gauze weave dark / layer gap
    [206, 218, 238],   // 4: gauze mid shade
    [232, 240, 250],   // 5: gauze bright white-cool
    [255, 255, 255],   // 6: pure white crest
    [152, 170, 204],   // 7: shadow under curled corner
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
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
  }

  // Draw isometric-ish tilted diamond gauze stack
  // Center cx, cy, half-width W, half-height H
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 35, cy = 37;
    const W = 26, H = 14;
    const layers = 4;
    const phase = (t / N) * Math.PI * 2;
    const lift = 6 + 4.5 * Math.cos(phase); // top right corner flutters softly

    // Helper: check if screen point is inside oblique diamond centered at (cx, cyTop)
    function drawLayer(yOff, isTop) {
      const yCenter = cy + yOff;
      for (let y = yCenter - H - 2; y <= yCenter + H + 2; y++) {
        for (let x = cx - W - 2; x <= cx + W + 2; x++) {
          const u = (x - cx) / W; // -1..1
          const v = (y - yCenter) / H; // -1..1
          // Convert diamond to square coords (a, b) in [-1, 1]
          const a = u + v;
          const b = v - u;
          if (Math.abs(a) > 1.0 || Math.abs(b) > 1.0) continue;

          if (!isTop) {
            // Visible thick front-left and front-right layered cloth edges
            let c = (x < cx) ? 4 : 3;
            if (Math.abs(a) > 0.88 || Math.abs(b) > 0.88) c = (x < cx) ? 3 : 2;
            if ((x + y) % 2 === 0 && x >= cx) c = 2;
            setPx(x, y, c);
          } else {
            // Distance from top-right curling corner (a=0, b=-1 -> actually right tip u=+1, v=0 -> a=+1, b=-1)
            const cornerDist = Math.hypot((a - 1.0), (b + 1.0));
            const foldLine = (a - b) - (2.0 - lift * 0.085); // >0 is peeled region
            if (foldLine > 0.08) {
              // Layer underneath peeks out shaded cool blue-gray
              const weave = ((x % 3 === 0) || (y % 3 === 0));
              setPx(x, y, weave ? 7 : 4);
              continue;
            }
            const weaveX = (Math.floor((x - y * 1.4) + 200) % 3 === 0);
            const weaveY = (Math.floor((x + y * 1.4) + 200) % 3 === 0);
            let c = 6;
            if (weaveX && weaveY) c = 3;
            else if (weaveX || weaveY) c = 5;
            if (foldLine > -0.14) c = 7; // crease shadow right beside peeling flap
            else if (cornerDist < 0.3) c = 4;
            // Crisp front edge thickness bevel
            if (a > 0.90 || b > 0.90) c = (x < cx) ? 4 : 3;
            setPx(x, y, c);
          }
        }
      }
    }

    // Bottom stacked cloth plies (4 clean overlapping folds)
    for (let l = layers - 1; l >= 1; l--) {
      drawLayer(l * 4 - 4, false);
      // Dark seam separating folded gauze layers
      for (let x = cx - W; x <= cx + W; x++) {
        const dx = Math.abs(x - cx) / W;
        const yBot = Math.round(cy + l * 4 - 4 + H * (1 - dx));
        if (yBot >= 1 && yBot < S - 1 && x >= 1 && x < S - 1) {
          if (grid[yBot * S + x]) setPx(x, yBot, l === 3 ? 2 : 3);
        }
      }
    }

    // Top woven gauze ply
    drawLayer(-6, true);

    // Floating softly lifted right corner triangle flapping gently in air
    const tipX = cx + W;
    const tipY = cy - 6;
    const flapLen = Math.round(lift * 1.15);
    const flapLift = Math.round(lift * 1.05);
    for (let dy = -flapLen; dy <= 5; dy++) {
      for (let dx = -flapLen - 3; dx <= 2; dx++) {
        // Right triangular curled flap curling upward & left
        if (dx + dy * 0.6 > 1) continue;
        if (dy - dx * 0.55 > 4) continue;
        if (dx < -flapLen - 1 + Math.abs(dy) * 0.3) continue;
        const px = tipX - Math.round(flapLen * 0.65) + dx;
        const py = tipY - Math.round(flapLift * 0.72) + dy;
        let c = 6;
        if ((px % 3 === 0) || (py % 3 === 0)) c = 5;
        if (Math.abs(dx - dy) <= 1 && dy > -2) c = 4;
        if (dx === -flapLen - 1 || dy === -flapLen) c = 3;
        setPx(px, py, c);
      }
    }

    // Extra crisp delicate corner edge stitches / soft shadow line under flap
    for (let i = 0; i < Math.round(lift * 0.6); i++) {
      setPx(tipX - 5 - i, tipY - 2 + Math.round(i * 0.5), 7);
    }

    flush();
    return canvas;
  };
})();
return gauzepack_16bit;
},
function(){
const plastercast_16bit = (() => {
  // ギプス包帯　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [28, 28, 48],      // 1: dark outline
    [130, 144, 174],   // 2: cast deep cool shadow
    [176, 190, 218],   // 3: cast shade / wrap crease
    [214, 224, 242],   // 4: cast mid plaster
    [240, 244, 252],   // 5: cast light plaster
    [255, 255, 255],   // 6: pure white sheen
    [54, 58, 82],      // 7: hollow dark opening interior
    [94, 102, 130],    // 8: opening inner rim
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const tilt = 0.075 * Math.cos(phase); // gentle rocking
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const cx = 35, cy = 37;
    const shinePos = -28 + ((t * 1.8) % 86);

    // Classic L-bent plaster arm cast (hollow shell — NO arm inside!)
    // Upper arm goes vertical from elbow (lx=-14, ly=12) up to (lx=-14, ly=-22)
    // Forearm goes horizontal rightward from elbow (-14, 12) to (lx=21, ly=10)
    for (let sy = 2; sy < S - 2; sy++) {
      for (let sx = 2; sx < S - 2; sx++) {
        const dx = sx - cx, dy = sy - cy;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;

        // Distance to upper segment (-14,-20)->(-14,12) and lower segment (-14,12)->(20,11)
        const upY = Math.max(-20, Math.min(12, ly));
        const dUp = Math.hypot(lx + 14, ly - upY);
        const rUp = 9.2 - ((upY + 20) / 32) * 0.4;

        const loX = Math.max(-14, Math.min(20, lx));
        const dLo = Math.hypot(lx - loX, ly - 11.5);
        const rLo = 8.6 - ((loX + 14) / 34) * 1.5;

        const inUp = dUp <= rUp;
        const inLo = dLo <= rLo;
        if (!inUp && !inLo) continue;

        let c = 4;
        // Cylindrical volume lighting: bright top-left, cool blue-gray underside/right
        if (inLo && (!inUp || ly > lx + 23)) {
          const ny = (ly - 11.5) / rLo;
          c = ny < -0.52 ? 5 : ny > 0.58 ? 2 : ny > 0.2 ? 3 : 4;
          // Overlapping diagonal plaster bandage wrap ridges
          const wrap = Math.sin(lx * 0.95 + ly * 0.4);
          if (wrap > 0.80) c = 2;
          else if (wrap < -0.78 && ny < 0.2) c = 5;
          // Subtle gauze texture speckles
          if (((sx * 3 + sy * 5) % 17) === 0 && c === 4) c = 5;
        } else {
          const nx = (lx + 14) / rUp;
          c = nx < -0.5 ? 5 : nx > 0.58 ? 2 : nx > 0.2 ? 3 : 4;
          const wrap = Math.sin(ly * 0.92 - lx * 0.35);
          if (wrap > 0.82) c = 2;
          else if (wrap < -0.76 && nx < 0.2) c = 5;
          if (((sx * 5 + sy * 3) % 19) === 0 && c === 4) c = 5;
        }

        // Elbow round wrap overlap crease
        const dElbow = Math.hypot(lx + 14, ly - 11);
        if (Math.abs(dElbow - 9.0) < 0.75 && lx > -14 && ly < 11) c = 3;

        // Hollow dark oval opening at top shoulder cuff (-14, -20)
        const topHole = Math.hypot((lx + 14) / 7.2, (ly + 20.5) / 3.4);
        if (topHole <= 1.0 && ly < -16.8) {
          c = topHole > 0.74 ? 8 : 7;
        }
        // Hollow dark oval opening at right wrist cuff (20, 11.5)
        const sideHole = Math.hypot((lx - 20.2) / 3.0, (ly - 11.5) / 5.4);
        if (sideHole <= 1.0 && lx > 17.0) {
          c = sideHole > 0.74 ? 8 : 7;
        }

        // Slow gentle pale highlight band gliding diagonally across cast surface
        if (c !== 7 && c !== 8) {
          const sd = (lx + ly * 0.5) - shinePos;
          if (sd >= -2.5 && sd <= 2.5) c = 6;
          else if (sd > 2.5 && sd <= 6.0 && c >= 4) c = 5;
        }

        setPx(sx, sy, c);
      }
    }

    flush();
    return canvas;
  };
})();
return plastercast_16bit;
},
function(){
const dentalmirror_16bit = (() => {
  // 歯科用ミラー　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 22, 42],      // 1: dark outline
    [68, 80, 110],     // 2: silver deep
    [122, 138, 170],   // 3: silver mid
    [180, 196, 224],   // 4: silver light
    [226, 236, 252],   // 5: silver bright
    [255, 255, 255],   // 6: pure white glint
    [108, 168, 224],   // 7: mirror blue-glass mid
    [168, 218, 250],   // 8: mirror light tint
    [216, 244, 255],   // 9: mirror pale sheen
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const rot = 0.09 * Math.sin(phase); // slight twist/rock along handle
    const ang = -0.78 + rot * 0.45;     // pointing cleanly up-right
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const ox = 11, oy = 59;
    const glintPos = -18 + ((t * 1.6) % 44);

    // Draw handle & neck from bottom-left (11,59) toward upper-right (52,18)
    for (let sy = 2; sy < S - 2; sy++) {
      for (let sx = 2; sx < S - 2; sx++) {
        const dx = sx - ox, dy = sy - oy;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        let c = 0;

        // Knurled thicker silver handle (lx: 0..38)
        if (lx >= 0 && lx <= 38) {
          const hw = 2.8 - Math.max(0, (lx - 32) * 0.14);
          if (Math.abs(ly) <= hw) {
            c = ly < -hw + 1.0 ? 5 : ly < 0.1 ? 4 : ly > hw - 1.0 ? 2 : 3;
            // Subtle knurled crosshatch band for tactile metal grip
            if (lx > 5 && lx < 30 && ((Math.round(lx + ly) % 3) === 0)) {
              c = ly < 0 ? 4 : 2;
            }
            // Longitudinal rotating gleam shifting gently along handle
            const gleamY = -1.0 + Math.sin(phase) * 0.9;
            if (Math.abs(ly - gleamY) < 0.7 && lx > 3 && lx < 33) c = 6;
          }
        }
        // Tapered rounded end cap at bottom-left
        if (Math.hypot(lx - 0, ly) <= 2.9) {
          c = ly < -0.5 ? 5 : ly > 1.0 ? 2 : 3;
        }
        // Thin curved neck extending to angled circular mirror head (lx: 37..50)
        if (lx > 37 && lx <= 51) {
          const bend = Math.max(0, (lx - 42) * 0.25);
          const dist = Math.abs(ly + bend);
          if (dist <= 1.55) {
            c = (ly + bend) < 0 ? 5 : 2;
          }
        }
        if (c) setPx(sx, sy, c);
      }
    }

    // Tilted round dental mirror head at upper-right (~50, 20)
    const mx = Math.round(ox + 51 * cosA);
    const my = Math.round(oy + 51 * sinA - 3);
    const mrX = 11.2;
    const mrY = 8.4 + Math.cos(phase) * 0.9; // slight ellipse breathing as handle twists!
    const mAng = -0.35;
    const cm = Math.cos(mAng), sm = Math.sin(mAng);

    // Silver outer bevel rim depth (slightly offset down-right)
    for (let y = my - 13; y <= my + 13; y++) {
      for (let x = mx - 13; x <= mx + 13; x++) {
        const dx = x - mx - 1, dy = y - my + 1.8;
        const ex = (dx * cm + dy * sm) / (mrX + 1.4);
        const ey = (-dx * sm + dy * cm) / (mrY + 1.4);
        if (ex * ex + ey * ey <= 1.0) {
          setPx(x, y, dy > 2 || dx > 2 ? 2 : 3);
        }
      }
    }

    // Mirror bezel & reflective pale blue glass face
    for (let y = my - 12; y <= my + 12; y++) {
      for (let x = mx - 12; x <= mx + 12; x++) {
        const dx = x - mx, dy = y - my;
        const ex = (dx * cm + dy * sm) / mrX;
        const ey = (-dx * sm + dy * cm) / mrY;
        const d2 = ex * ex + ey * ey;
        if (d2 > 1.0) continue;
        let c = 8;
        if (d2 > 0.72) {
          // Metallic chrome mirror bezel frame
          c = (dx + dy) < -2 ? 5 : (dx + dy) > 4 ? 2 : 4;
          if (d2 > 0.88 && dx < -3 && dy < -3) c = 6;
        } else {
          // Reflective mirror glass interior
          c = (ex + ey) > 0.35 ? 7 : (ex + ey) < -0.35 ? 9 : 8;
          // Crisp sweeping white diagonal reflection flash across mirror surface
          const sd = (dx + dy * 1.1) - glintPos;
          if (sd >= -1.8 && sd <= 1.6) c = 6;
          else if (sd > 1.6 && sd <= 3.8) c = 9;
        }
        setPx(x, y, c);
      }
    }

    // Tiny star sparkle popping briefly at mirror rim when glint peaks
    if (t >= 18 && t <= 26) {
      const sx = mx - 4, sy = my - 4;
      setPx(sx, sy, 6);
      setPx(sx - 1, sy, 6); setPx(sx + 1, sy, 6);
      setPx(sx, sy - 1, 6); setPx(sx, sy + 1, 6);
      setPx(sx - 2, sy, 9); setPx(sx + 2, sy, 9);
      setPx(sx, sy - 2, 9); setPx(sx, sy + 2, 9);
    }

    flush();
    return canvas;
  };
})();
return dentalmirror_16bit;
},
function(){
const oxygenmask_16bit = (() => {
  // 酸素マスク　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 24, 46],      // 1: dark outline
    [38, 92, 152],     // 2: aqua cushion trim deep
    [68, 156, 224],    // 3: aqua band mid
    [132, 206, 252],   // 4: aqua band bright
    [118, 146, 186],   // 5: plastic mask rim blue-gray
    [176, 206, 238],   // 6: plastic mask translucent mid
    [216, 236, 252],   // 7: plastic mask highlight
    [255, 255, 255],   // 8: pure white strap / fog core
    [224, 234, 248],   // 9: white strap shade
    [164, 182, 210],   // 10: strap dark shadow
    [72, 128, 188],    // 11: tubing deep
    [116, 184, 234],   // 12: tubing mid
    [178, 226, 252],   // 13: tubing highlight
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function drawLine(x0, y0, x1, y1, r, fn) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
    const ri = Math.ceil(r);
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      const mx = Math.round(x0 + (x1 - x0) * k);
      const my = Math.round(y0 + (y1 - y0) * k);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) <= r + 0.15) {
            setPx(mx + dx, my + dy, fn(k, dx, dy));
          }
        }
      }
    }
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const fogAmt = 0.5 + 0.5 * Math.cos(phase);
    const sway = Math.sin(phase) * 3.0;

    // Wide delicate white elastic head straps looping cleanly out left & right
    const strapPtsL = [[20, 29], [11, 24], [7, 29], [11, 35], [19, 36]];
    const strapPtsR = [[50, 29], [59, 24], [63, 29], [59, 35], [51, 36]];
    for (let i = 0; i < strapPtsL.length - 1; i++) {
      drawLine(strapPtsL[i][0], strapPtsL[i][1], strapPtsL[i + 1][0], strapPtsL[i + 1][1], 1.0, (k, dx, dy) => dy < 0 ? 8 : 9);
      drawLine(strapPtsR[i][0], strapPtsR[i][1], strapPtsR[i + 1][0], strapPtsR[i + 1][1], 1.0, (k, dx, dy) => dy < 0 ? 8 : 10);
    }

    // Swaying corrugated oxygen tubing dropping from bottom valve hub
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const tx = 35 + Math.sin(u * Math.PI * 1.1) * sway * 1.3 + u * sway * 0.5;
      const ty = 44 + u * 18;
      pts.push([tx, ty]);
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const rib = (i % 2 === 0);
      drawLine(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2.0, (k, dx) => {
        if (dx < -0.9) return rib ? 13 : 12;
        if (dx > 0.9) return 11;
        return rib ? 12 : 11;
      });
    }

    // Distinct pointed-top triangular medical oxygen mask cone (nose tip y=10 -> wide chin rim y=39)
    for (let y = 10; y <= 39; y++) {
      const u = (y - 10) / 29; // 0 (narrow nose bridge) -> 1 (wide curved chin cup)
      let hw;
      if (u < 0.82) {
        hw = 3.2 + (u / 0.82) * 16.5;
      } else {
        const k = (u - 0.82) / 0.18;
        hw = 19.7 * Math.sqrt(Math.max(0.2, 1 - k * k * 0.6));
      }
      hw = Math.round(hw);

      for (let x = 35 - hw; x <= 35 + hw; x++) {
        const nx = (x - 35) / Math.max(1, hw);
        let c = 6;
        // Soft aqua border cushion trim wrapping triangular perimeter
        if (Math.abs(nx) > 0.80 || y >= 37 || y <= 12) {
          c = (nx < -0.25 || y <= 12) ? 4 : (nx > 0.45 || y >= 38) ? 2 : 3;
        } else if (Math.abs(nx) > 0.70 || y === 36) {
          c = 5;
        } else {
          // Clear molded conical mask face (sharp light left ridge, cool shaded right ridge)
          c = nx < -0.15 ? 7 : nx > 0.30 ? 5 : 6;
          // Subtle central nose-ridge highlight seam
          if (Math.abs(nx) < 0.09 && y < 28) c = 8;
          // Breathing mist condensation expanding/clearing inside center (opaque dither!)
          const fd = Math.hypot(nx * 1.15, (u - 0.62) * 1.8);
          const thr = fogAmt * 0.80;
          if (fd < thr) {
            if (fd < thr * 0.46) c = 8;
            else if (((x + y) & 1) === 0 || fd < thr * 0.72) c = 7;
          }
          // Twin side exhalation vent port holes
          if (Math.abs(y - 31) <= 1 && (Math.abs(x - 24) <= 1 || Math.abs(x - 46) <= 1)) {
            c = 2;
          }
        }
        setPx(x, y, c);
      }
    }

    // Metallic clip across nose bridge
    for (let y = 11; y <= 15; y++) {
      for (let x = 32; x <= 38; x++) {
        setPx(x, y, x < 34 ? 8 : x > 36 ? 5 : 9);
      }
    }
    // Bottom cylindrical aqua swivel connector hub
    for (let y = 38; y <= 45; y++) {
      const hw = y >= 43 ? 3 : 4;
      for (let x = 35 - hw; x <= 35 + hw; x++) {
        setPx(x, y, x < 34 ? 4 : x > 37 ? 2 : 3);
      }
    }
    setPx(33, 39, 8);

    flush();
    return canvas;
  };
})();
return oxygenmask_16bit;
},
function(){
const yogaball_16bit = (() => {
  // バランスボール　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [36, 16, 36],      // 1: dark outline
    [156, 38, 92],     // 2: pink deep shadow
    [206, 68, 128],    // 3: pink shade
    [242, 114, 166],   // 4: pink bright base
    [255, 168, 206],   // 5: pink light sheen
    [255, 224, 238],   // 6: pink pale glow
    [255, 255, 255],   // 7: pure white specular
    [180, 48, 108],    // 8: horizontal seam rib dark
    [250, 146, 190],   // 9: horizontal seam rib glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // Bounce + rubbery landing squash cycle (no floor!)
    const u = t / N;
    let cy = 35, rx = 24, ry = 24, flatBot = 0;
    if (u < 0.50) {
      // High elastic hop up & down
      const k = u / 0.50;
      const lift = Math.sin(k * Math.PI) * 10;
      cy = Math.round(37 - lift);
      // Slight vertical stretch near apex/takeoff
      const stretch = Math.abs(Math.cos(k * Math.PI)) * 1.4;
      rx = 23.0 - stretch * 0.6;
      ry = 23.0 + stretch * 0.8;
    } else if (u < 0.78) {
      // Rubber squash & rebound on invisible ground plane y = 60
      const k = (u - 0.50) / 0.28;
      const sq = Math.sin(k * Math.PI) * 1.0;
      rx = 23.0 + sq * 3.8;
      ry = 23.0 - sq * 3.4;
      cy = Math.round(60 - ry);
      flatBot = sq;
    } else {
      // Gentle settle bounce before next hop
      const k = (u - 0.78) / 0.22;
      const sq2 = Math.sin(k * Math.PI * 2) * 0.3;
      rx = 23.0 + sq2 * 2.0;
      ry = 23.0 - sq2 * 2.0;
      cy = Math.round(60 - ry);
    }

    const cx = 35;
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        // Slightly flatten bottom curvature during landing squash
        let d;
        if (flatBot > 0.1 && ny > 0.3) {
          d = nx * nx + Math.pow(ny, 2.0 + flatBot * 1.8);
        } else {
          d = nx * nx + ny * ny;
        }
        if (d > 1.0) continue;

        // 3D sphere shading from upper-left light source
        const lx = nx + 0.36;
        const ly = ny + 0.40;
        const ld = Math.hypot(lx, ly);

        let c = 4;
        if (ny > 0.65 || nx > 0.65 || d > 0.90) c = (nx < -0.2 && ny < -0.2) ? 4 : 2;
        else if (nx > 0.28 || ny > 0.34) c = 3;
        else if (ld < 0.28) c = 7;
        else if (ld < 0.50) c = 6;
        else if (ld < 0.80) c = 5;

        // Soft curved bounce light along bottom-right edge
        if (d > 0.70 && d <= 0.88 && nx > 0.3 && ny > 0.3) c = 3;

        // Fine curved horizontal molded rubber ribs across ball surface
        const ribCurve = ny - 0.18 * (1 - nx * nx);
        const ribPhase = Math.abs((ribCurve * 5.0 + 10) % 1.0);
        if (ribPhase < 0.08 && Math.abs(ny) < 0.82) {
          c = ny > 0.35 ? 2 : 8;
        } else if (ribPhase >= 0.08 && ribPhase < 0.16 && Math.abs(ny) < 0.80 && ld > 0.3) {
          if (c !== 7 && c !== 6) c = 9;
        }

        // Crisp glossy highlight oval on upper-left rubber surface
        if (nx >= -0.62 && nx <= -0.22 && ny >= -0.62 && ny <= -0.26) {
          const hd = Math.hypot((nx + 0.42) / 0.19, (ny + 0.44) / 0.17);
          if (hd < 0.65) c = 7;
          else if (hd < 1.0) c = 6;
        }

        setPx(x, y, c);
      }
    }

    flush();
    return canvas;
  };
})();
return yogaball_16bit;
},
function(){
const rollerskate_16bit = (() => {
  // ローラースケート　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [26, 20, 40],      // 1: dark outline
    [136, 152, 184],   // 2: boot white deep shadow
    [186, 200, 226],   // 3: boot white shade
    [228, 236, 248],   // 4: boot white main
    [255, 255, 255],   // 5: pure white glint / hub spoke
    [144, 22, 42],     // 6: wheel deep red
    [214, 38, 56],     // 7: wheel mid red
    [250, 82, 86],     // 8: wheel bright red
    [255, 166, 156],   // 9: wheel glint
    [22, 82, 166],     // 10: blue toe stop / stripe deep
    [52, 142, 232],    // 11: blue bright
    [132, 208, 255],   // 12: blue light
    [82, 92, 118],     // 13: sole plate silver dark
    [154, 168, 198],   // 14: sole plate silver mid
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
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
  }

  function drawWheel(wx, wy, r, angle, back) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        let c = back ? 6 : 7;
        if (d > r - 1.3) c = back ? 6 : (dx < 0 && dy < 0 ? 8 : 6);
        else if (d < 2.2) c = 5; // center hub cap
        else if (d < 3.4) c = 13;
        else {
          // Rotating spoke dots on red urethane wheel
          const a = Math.atan2(dy, dx) + angle;
          const spoke = Math.cos(a * 4.0);
          if (spoke > 0.72) c = back ? 8 : 9;
          else if (dx < 0 && dy < 0 && !back) c = 8;
        }
        setPx(wx + dx, wy + dy, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const wheelAng = phase * 2.0; // crisp full wheel rotation twice per loop
    const toeBounce = 0.045 * Math.sin(phase * 2.0); // subtle toe lift up & down
    const cosA = Math.cos(toeBounce), sinA = Math.sin(toeBounce);
    const pivX = 24, pivY = 50;

    // Back-side pair of 2 red wheels offset slightly up-right so all 4 wheels clearly read!
    const wheelBack = [[25, 51], [47, 51]];
    for (const [bx, by] of wheelBack) {
      const rx = Math.round(pivX + (bx - pivX) * cosA - (by - pivY) * sinA);
      const ry = Math.round(pivY + (bx - pivX) * sinA + (by - pivY) * cosA);
      drawWheel(rx, ry, 6.2, wheelAng, true);
    }

    // White high-top boot tilted lightly around ankle/heel pivot
    for (let sy = 8; sy <= 52; sy++) {
      for (let sx = 10; sx <= 64; sx++) {
        const dx = sx - pivX, dy = sy - pivY;
        const x = pivX + dx * cosA + dy * sinA;
        const y = pivY - dx * sinA + dy * cosA;
        let c = 0;

        // Sole plate metal truck under boot (y: 41..45)
        if (y >= 41 && y <= 46 && x >= 15 && x <= 53) {
          c = y <= 42 ? 14 : 13;
        }
        // High-top shaft (x: 15..35, y: 12..40)
        if (y >= 11.5 && y <= 41 && x >= 15 && x <= 35) {
          const leftWall = 16 + (y > 26 ? (y - 26) * 0.08 : 0);
          const rightWall = 34 + (y > 28 ? (y - 28) * 0.35 : 0);
          if (x >= leftWall && x <= rightWall) {
            c = 4;
            if (x <= leftWall + 2.5 || y <= 14) c = 5;
            else if (x >= rightWall - 2.5) c = 3;
            // Subtle ankle cuff blue stripe padding
            if (y >= 13 && y <= 17) c = y === 13 ? 12 : 11;
            // Side speed accent diagonal stripes (blue)
            const st = (x - 20) + (y - 30) * 0.7;
            if (y >= 26 && y <= 38 && ((st > 1 && st < 4) || (st > 6 && st < 8.5))) c = 11;
            // Laces eyelet column along right front face of shaft
            if (x >= rightWall - 3.6 && x <= rightWall - 1.0 && y > 18 && y < 32 && Math.round(y) % 4 === 0) {
              c = 2;
            }
          }
        }
        // Lower foot vamp & rounded right toe box (x: 15..56, y: 31..42)
        if (y >= 30 && y <= 42 && x >= 15 && x <= 57) {
          let maxY = 41.5;
          let minY = 31.0;
          if (x > 34) {
            const u = (x - 34) / 23;
            minY = 30.0 + u * u * 7.0;
          }
          if (x > 51 && y > 35) {
            const dToe = Math.hypot((x - 51) / 5.5, (y - 38.0) / 4.0);
            if (dToe > 1.0) continue;
          }
          if (y >= minY && y <= maxY) {
            c = 4;
            if (y >= maxY - 2.2) c = 13; // heel/sole rim
            else if (y <= minY + 1.8) c = 5;
            else if (x < 19 || x > 50) c = 3;
            if (x > 22 && x < 34 && y > 33 && y < 37) {
              const st = (x - 20) + (y - 30) * 0.7;
              if ((st > 1 && st < 4) || (st > 6 && st < 8.5)) c = 11;
            }
            // Crisp curved lace straps across instep
            if (x >= 35 && x <= 45 && y <= minY + 2.5 && Math.round(x) % 3 === 0) c = 2;
          }
        }
        // Dark heel wedge below sole
        if (y >= 42 && y <= 45 && x >= 16 && x <= 29) c = 13;

        // Blue rubber toe stopper bulb right in front of front wheel
        if (Math.hypot(x - 56.5, y - 47.0) <= 4.3) {
          const d = Math.hypot(x - 56.5, y - 47.0);
          c = d > 3.1 && y > 47 ? 10 : (x < 55 && y < 46) ? 12 : 11;
        }
        // Diagonal metal bracket arm holding blue toe stop
        if (x >= 49 && x <= 57 && y >= 42 && y <= 46 && Math.abs((y - 42) - (x - 49) * 0.5) < 1.6) {
          c = 14;
        }

        if (c) setPx(sx, sy, c);
      }
    }

    // Front pair of 2 bright red spinning wheels
    const wheelFront = [[20, 54], [42, 54]];
    for (const [fx, fy] of wheelFront) {
      const rx = Math.round(pivX + (fx - pivX) * cosA - (fy - pivY) * sinA);
      const ry = Math.round(pivY + (fx - pivX) * sinA + (fy - pivY) * cosA);
      drawWheel(rx, ry, 6.8, wheelAng, false);
    }

    flush();
    return canvas;
  };
})();
return rollerskate_16bit;
},
function(){
const dartboard_16bit = (() => {
  // ダーツボード　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [22, 18, 32],      // 1: dark outline
    [32, 34, 48],      // 2: outer black surround / black sector
    [54, 58, 76],      // 3: black sector highlight sheen
    [232, 224, 200],   // 4: cream white sector
    [255, 252, 236],   // 5: bright white glint
    [164, 28, 42],     // 6: red ring deep
    [228, 46, 56],     // 7: red ring bright / bull
    [255, 134, 128],   // 8: bull highlight flash
    [22, 108, 62],     // 9: green ring deep
    [40, 166, 86],     // 10: green ring bright
    [122, 136, 162],   // 11: silver wire mid
    [194, 208, 232],   // 12: silver wire bright
    [255, 255, 255],   // 13: pure white wire glint
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 36, cy = 36;
    const sweepAng = (t / N) * Math.PI * 2; // circling glint around outer silver wire
    const bullFlash = Math.cos(sweepAng) > 0.5; // bullseye flashes brightly around t=0

    for (let y = 4; y <= 68; y++) {
      for (let x = 4; x <= 68; x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > 30.2) continue;

        let ang = Math.atan2(dy, dx);
        if (ang < 0) ang += Math.PI * 2;
        const sect = Math.floor(((ang + Math.PI / 20) % (Math.PI * 2)) / (Math.PI / 10));
        const isEven = (sect % 2 === 0);

        // Angle difference to circling outer wire glint
        let aDiff = Math.abs(ang - sweepAng);
        if (aDiff > Math.PI) aDiff = Math.PI * 2 - aDiff;

        let c = 2;
        // Outer dark surround cabinet ring (no numbers!)
        if (r > 24.8) {
          c = r > 28.8 ? 3 : 2;
          // Crisp outer silver mounting wire ring catching rotating glint
          if (Math.abs(r - 28.0) < 0.75) {
            c = aDiff < 0.35 ? 13 : aDiff < 0.75 ? 12 : 11;
          } else if (Math.abs(r - 25.0) < 0.65) {
            c = aDiff < 0.4 ? 13 : 11;
          }
        }
        // Double outer scoring ring (r: 21.0..24.8)
        else if (r >= 21.0) {
          c = isEven ? (r > 22.8 ? 7 : 6) : (r > 22.8 ? 10 : 9);
        }
        // Outer single wedge band (r: 13.8..21.0)
        else if (r >= 13.8) {
          c = isEven ? 2 : 4;
          if (isEven && dx < -4 && dy < -4) c = 3;
        }
        // Triple scoring ring (r: 10.6..13.8)
        else if (r >= 10.6) {
          c = isEven ? 7 : 10;
        }
        // Inner single wedge band (r: 5.0..10.6)
        else if (r >= 5.0) {
          c = isEven ? 2 : 4;
        }
        // Green outer bull ring (r: 2.6..5.0)
        else if (r >= 2.6) {
          c = bullFlash ? 10 : 9;
        }
        // Red center bullseye (r < 2.6)
        else {
          if (bullFlash) c = r < 1.3 ? 13 : 8;
          else c = r < 1.2 ? 8 : 7;
        }

        // Thin silver spider wires dividing 20 sectors + ring boundaries
        if (r >= 4.6 && r <= 24.8) {
          const sectFrac = (((ang + Math.PI / 20) % (Math.PI / 10)) / (Math.PI / 10));
          const wireAngular = (sectFrac < 0.045 || sectFrac > 0.955) && r > 6.5;
          const wireRadial = Math.abs(r - 21.0) < 0.55 || Math.abs(r - 13.8) < 0.55 || Math.abs(r - 10.6) < 0.55;
          if (wireAngular || wireRadial) {
            c = aDiff < 0.35 ? 13 : 11;
          }
        }
        // Crisp circular wire around bull
        if (Math.abs(r - 5.0) < 0.55 || Math.abs(r - 2.6) < 0.52) {
          c = bullFlash ? 13 : 12;
        }

        // Subtle global upper-left rim sheen
        if (dx + dy < -24 && c === 4) c = 5;

        setPx(x, y, c);
      }
    }

    flush();
    return canvas;
  };
})();
return dartboard_16bit;
},
function(){
const kickboard_16bit = (() => {
  // ビート板　12fps・48コマ
  const S = 70;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [18, 28, 52],      // 1: dark outline
    [18, 86, 152],     // 2: foam deep edge thickness
    [34, 138, 214],    // 3: foam shade
    [68, 186, 248],    // 4: foam bright aqua
    [142, 224, 255],   // 5: foam light highlight
    [224, 248, 255],   // 6: glossy sheen band
    [255, 255, 255],   // 7: pure white glint
    [48, 162, 232],    // 8: subtle EVA pore speck
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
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
  }

  function inBoard(lx, ly) {
    // Classic wide arched swimming kickboard profile (tapered flat bottom, domed top)
    if (ly < -22 || ly > 22) return false;
    if (ly <= -2) {
      return Math.hypot(lx / 20.0, (ly + 2.0) / 20.0) <= 1.0;
    } else {
      const hw = 20.0 - ((ly + 2) / 24) * 3.0;
      const rx = Math.max(0, Math.abs(lx) - (hw - 4.0));
      const ry = Math.max(0, ly - 18.0);
      return Math.hypot(rx, ry) <= 4.0;
    }
  }

  // Two slim horizontal stadium-shaped hand slots near lower/upper grip bar so it reads unmistakably as a kickboard!
  function inHandleSlot(lx, ly) {
    const slotL = Math.hypot(Math.max(0, Math.abs(lx + 7.5) - 2.6), ly + 10.5) <= 2.3;
    const slotR = Math.hypot(Math.max(0, Math.abs(lx - 7.5) - 2.6), ly + 10.5) <= 2.3;
    return slotL || slotR;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const tilt = 0.14 * Math.cos(phase);
    const bobY = Math.round(Math.sin(phase) * 2.0);
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const cx = 35, cy = 35 + bobY;
    const shinePos = -24 + ((t * 1.9) % 72);

    // Thick foam slab edge underneath (+2, +4)
    for (let sy = 2; sy < S - 2; sy++) {
      for (let sx = 2; sx < S - 2; sx++) {
        const dx = sx - (cx + 1.5), dy = sy - (cy + 3.8);
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (!inBoard(lx, ly) || inHandleSlot(lx, ly)) continue;
        setPx(sx, sy, lx > 6 || ly > 16 ? 2 : 3);
      }
    }

    // Front bright aqua EVA foam swimming board face
    for (let sy = 2; sy < S - 2; sy++) {
      for (let sx = 2; sx < S - 2; sx++) {
        const dx = sx - cx, dy = sy - cy;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (!inBoard(lx, ly)) continue;

        if (inHandleSlot(lx, ly)) {
          // Thin bevel inside top wall of slot
          if (!inHandleSlot(lx, ly + 1.5) && ly < -10.5) setPx(sx, sy, 2);
          continue;
        }

        let c = 4;
        const nearOuter = !inBoard(lx * 1.11, ly * 1.10);
        if (nearOuter) {
          c = (lx < 0 && ly < 4) ? 5 : (lx > 2 || ly > 12) ? 2 : 3;
        } else {
          if (ly < -13 && lx < 4) c = 5;
          else if (ly > 15 || lx > 13) c = 3;
          // Recessed vertical ergonomic contour channels on board body
          if ((Math.abs(lx + 9.0) < 1.0 || Math.abs(lx - 9.0) < 1.0) && ly > -4 && ly < 16) c = 3;
          // Crisp straight diagonal athletic band across board body
          if (Math.abs((ly - 6) + lx * 0.35) < 2.1 && Math.abs(lx) < 14 && ly > -3) c = 5;
          if (((Math.round(lx * 2) + Math.round(ly * 3)) % 13) === 0 && c === 4) c = 8;
        }

        // Gliding water-like highlight sheen sweeping across EVA surface
        const sd = (lx + ly * 0.65) - shinePos;
        if (sd >= -1.8 && sd <= 1.8) c = 7;
        else if (sd > 1.8 && sd <= 4.8) c = 6;

        // Crisp bevel ring around handle slots
        const nearSlot = inHandleSlot(lx, ly - 1.3) || inHandleSlot(lx, ly + 1.3);
        if (nearSlot && Math.abs(ly + 10.5) < 4.5) {
          c = ly > -10.5 ? 5 : 2;
        }

        setPx(sx, sy, c);
      }
    }

    flush();
    return canvas;
  };
})();
return kickboard_16bit;
},
function(){
const swimfin_16bit = (() => {
  // 足ひれ　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],
    [16, 20, 42],      // 1: dark outline
    [18, 38, 88],      // 2: navy deep
    [28, 66, 142],     // 3: navy mid
    [54, 108, 198],    // 4: navy bright highlight
    [32, 134, 212],    // 5: aqua blade deep
    [66, 184, 248],    // 6: aqua blade bright
    [142, 224, 255],   // 7: aqua rib glint
    [220, 246, 255],   // 8: pale specular
    [26, 28, 48],      // 9: foot pocket hollow dark
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function flush() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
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
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const waveAmp = 5.5;

    // Right-facing streamlined swim fin (left: navy foot pocket, right: flexing aqua blade)
    // x ranges 7..64, flexing smoothly along u > 0.34
    for (let x = 7; x <= 64; x++) {
      const u = (x - 7) / 57; // 0 (heel strap) -> 1 (blade tip)
      // Traveling sinuous whip-kick wave along the long flexible fin blade
      const flex = u <= 0.32 ? 0 : Math.pow((u - 0.32) / 0.68, 1.45) * waveAmp * Math.sin(phase - (u - 0.32) * 2.8);
      const centerY = 36 + flex;

      // Top/bottom profile silhouette
      let topY, botY;
      if (u < 0.36) {
        // Ergonomic curved navy rubber foot pocket on left
        const k = u / 0.36;
        topY = 36 - 9.5 * Math.sin(Math.pow(k, 0.55) * Math.PI * 0.72) + (k < 0.25 ? 2.5 : 0);
        botY = 36 + 10.5 * Math.sin(Math.pow(k, 0.5) * Math.PI * 0.62);
      } else {
        // Sleek wide long blade sweeping rightward
        const k = (u - 0.36) / 0.64;
        const flare = 9.0 + 7.5 * Math.pow(k, 0.65);
        const endTaper = k > 0.90 ? (k - 0.90) / 0.10 : 0;
        const h = flare * (1 - endTaper * endTaper * 0.55);
        topY = centerY - h * 0.85;
        botY = centerY + h * 0.90;
      }

      for (let y = Math.floor(topY); y <= Math.ceil(botY); y++) {
        if (y < 2 || y >= S - 2) continue;
        const v = (y - topY) / Math.max(1, botY - topY); // 0 top edge -> 1 bot edge
        let c = 3;

        if (u < 0.38) {
          // Foot pocket dark navy molded shell
          c = v < 0.25 ? 4 : v > 0.75 ? 2 : 3;
          // Recessed hollow foot opening facing left-top (no foot!)
          if (u >= 0.04 && u <= 0.20 && v >= 0.18 && v <= 0.72) {
            c = v < 0.28 ? 2 : 9;
          }
          // Bright aqua side strap accent near ankle collar
          if (u >= 0.24 && u <= 0.36 && v > 0.62 && v < 0.86) c = 6;
          if (v < 0.18 && u > 0.18) c = 4;
        } else {
          // Long flexing aqua fin blade framed by sturdy navy side rails
          const k = (u - 0.38) / 0.62;
          if (v < 0.13 || v > 0.87) {
            c = v < 0.13 ? (k < 0.5 ? 4 : 3) : 2;
          } else if (k > 0.92) {
            c = v < 0.4 ? 7 : 5;
          } else {
            c = v < 0.38 ? 6 : v > 0.68 ? 5 : 6;
            // Longitudinal hydrodynamic flow ribs fanning slightly along blade
            const ribPos = Math.abs((v - 0.5) * 6.0);
            if (Math.abs(ribPos - 1.0) < 0.18 || Math.abs(ribPos - 2.0) < 0.16) {
              c = v < 0.5 ? 7 : 5;
            }
            // Central molded aqua channel groove highlight
            if (Math.abs(v - 0.48) < 0.10) c = 7;
            // Specular gleam crest riding the flex wave!
            if (v > 0.18 && v < 0.30 && Math.abs(flex) > 1.8) c = 8;
          }
        }
        setPx(x, y, c);
      }
    }

    flush();
    return canvas;
  };
})();
return swimfin_16bit;
}
]);
