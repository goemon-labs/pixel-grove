window.pixelBatch("2971-mono",[
function(){
const tonguedepressor_mono = (() => {
  // 舌圧子　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
            grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const ang = -0.68 + 0.08 * Math.sin(phase);
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const pivX = 36, pivY = 120;
    const shinePos = -22 + ((t * 4.2) % 162);

    // 1. Thin wooden underside rim thickness (+3, +5)
    for (let sy = 5; sy < S - 5; sy++) {
      const row = sy * S;
      const dy = sy - (pivY + 5.5);
      const bRow = bayer[sy & 3];
      for (let sx = 5; sx < S - 5; sx++) {
        const dx = sx - (pivX + 3.2);
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        const cxC = Math.max(9, Math.min(107, lx));
        const d = Math.hypot(lx - cxC, ly);
        if (d <= 16.5) {
          grid[row + sx] = d > 14.5 ? 2 : (bRow[sx & 3] < (ly > 4 ? 11.5 : 8.0) ? 2 : 1);
        }
      }
    }

    // 2. Flat smooth birch tongue depressor top surface
    for (let sy = 5; sy < S - 5; sy++) {
      const row = sy * S;
      const dy = sy - pivY;
      const bRow = bayer[sy & 3];
      for (let sx = 5; sx < S - 5; sx++) {
        const dx = sx - pivX;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        const cxC = Math.max(9, Math.min(107, lx));
        const d = Math.hypot(lx - cxC, ly);
        if (d > 16.5) continue;
        if (d > 14.6) {
          grid[row + sx] = 2;
          continue;
        }
        let dens = 1.6;
        if (ly < -5.0) dens = 0.4;
        else if (ly > 6.5) dens = 4.2;
        // Organic longitudinal woodcut birch grain lines
        const grain = Math.sin(ly * 0.78 + Math.sin(lx * 0.065) * 1.8);
        if (grain > 0.74 && d < 13.5) dens += 4.6;
        else if (grain < -0.82 && d < 13.5 && ly > -8) dens += 6.2;

        // Crisp traveling pale white specular sheen band
        const sd = lx - shinePos;
        if (sd >= -6.0 && sd <= 6.0) dens = 0.0;
        else if (sd > 6.0 && sd <= 12.0) dens = Math.max(0, dens - 2.0);
        grid[row + sx] = bRow[sx & 3] < clamp(dens, 0, 15) ? 2 : 1;
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tonguedepressor_mono;
},
function(){
const gauzepack_mono = (() => {
  // 滅菌ガーゼ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = v;
  }
  function bPx(x, y, d) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) {
      grid[yi * S + xi] = bayer[yi & 3][xi & 3] < d ? 2 : 1;
    }
  }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
            grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 78, cy = 83;
    const W = 58, H = 31;
    const phase = (t / N) * Math.PI * 2;
    const lift = 13 + 10.0 * Math.cos(phase);

    function drawLayer(yOff, isTop, idx) {
      const yCenter = cy + yOff;
      for (let y = yCenter - H - 3; y <= yCenter + H + 3; y++) {
        for (let x = cx - W - 3; x <= cx + W + 3; x++) {
          const u = (x - cx) / W;
          const v = (y - yCenter) / H;
          const a = u + v;
          const b = v - u;
          if (Math.abs(a) > 1.0 || Math.abs(b) > 1.0) continue;

          if (!isTop) {
            if (Math.abs(a) > 0.96 || Math.abs(b) > 0.96) {
              px(x, y, 2);
            } else {
              const dens = x < cx ? 2.2 : (6.8 + (idx === 3 ? 2.0 : 0));
              bPx(x, y, dens);
            }
          } else {
            const foldLine = (a - b) - (2.0 - lift * 0.038);
            if (foldLine > 0.08) {
              // Revealed gauze sheet underneath with soft woven crosshatch
              const weave = ((x % 6 === 0) || (y % 6 === 0));
              bPx(x, y, weave ? 6.8 : 2.6);
              continue;
            }
            if (Math.abs(a) > 0.96 || Math.abs(b) > 0.96) {
              px(x, y, 2);
              continue;
            }
            // Delicate diagonal surgical gauze woven mesh texture
            const wx = (((Math.floor(x - y * 1.4) + 500) % 6) === 0);
            const wy = (((Math.floor(x + y * 1.4) + 500) % 6) === 0);
            let dens = 0.0;
            if (wx && wy) dens = 4.5;
            else if (wx || wy) dens = 1.6;
            if (foldLine > -0.14) dens = 8.5; // crisp crease shadow under peeling flap
            bPx(x, y, dens);
          }
        }
      }
    }

    for (let l = 3; l >= 1; l--) {
      drawLayer(l * 9 - 9, false, l);
      // Dark seam separating folded layers
      for (let x = cx - W; x <= cx + W; x++) {
        const dx = Math.abs(x - cx) / W;
        const yBot = Math.round(cy + l * 9 - 9 + H * (1 - dx));
        px(x, yBot, 2);
      }
    }

    drawLayer(-13, true, 0);

    // Floating softly lifted right corner triangle flapping gently
    const tipX = cx + W;
    const tipY = cy - 13;
    const flapLen = Math.round(lift * 1.15);
    const flapLift = Math.round(lift * 1.05);
    for (let dy = -flapLen; dy <= 11; dy++) {
      for (let dx = -flapLen - 6; dx <= 4; dx++) {
        if (dx + dy * 0.6 > 2) continue;
        if (dy - dx * 0.55 > 9) continue;
        if (dx < -flapLen - 2 + Math.abs(dy) * 0.3) continue;
        const px0 = tipX - Math.round(flapLen * 0.65) + dx;
        const py0 = tipY - Math.round(flapLift * 0.72) + dy;
        const edge = (dx + dy * 0.6 > 0.5) || (dy - dx * 0.55 > 7.5) || (dx < -flapLen + Math.abs(dy) * 0.3);
        if (edge) px(px0, py0, 2);
        else {
          const weave = ((px0 % 6 === 0) || (py0 % 6 === 0));
          bPx(px0, py0, weave ? 2.5 : (Math.abs(dx - dy) < 3 && dy > -4 ? 3.2 : 0.0));
        }
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gauzepack_mono;
},
function(){
const plastercast_mono = (() => {
  // ギプス包帯　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
            grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const tilt = 0.075 * Math.cos(phase);
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const cx = 78, cy = 83;
    const shinePos = -62 + ((t * 4.0) % 192);

    for (let sy = 5; sy < S - 5; sy++) {
      const row = sy * S;
      const dy = sy - cy;
      const bRow = bayer[sy & 3];
      for (let sx = 5; sx < S - 5; sx++) {
        const dx = sx - cx;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;

        const upY = Math.max(-44, Math.min(26, ly));
        const dUp = Math.hypot(lx + 31, ly - upY);
        const rUp = 20.5 - ((upY + 44) / 70) * 1.0;

        const loX = Math.max(-31, Math.min(44, lx));
        const dLo = Math.hypot(lx - loX, ly - 25.5);
        const rLo = 19.2 - ((loX + 31) / 75) * 3.2;

        const inUp = dUp <= rUp;
        const inLo = dLo <= rLo;
        if (!inUp && !inLo) continue;

        const bx = bRow[sx & 3];
        let v = 1;
        let isHole = false;

        // Hollow dark oval opening at top shoulder cuff (-31, -44)
        const topHole = Math.hypot((lx + 31) / 16.0, (ly + 45.5) / 7.5);
        // Hollow dark oval opening at right wrist cuff (44, 25.5)
        const sideHole = Math.hypot((lx - 44.5) / 6.8, (ly - 25.5) / 12.0);

        if (topHole <= 1.0 && ly < -37) {
          v = topHole > 0.78 ? (bx < 7.0 ? 2 : 1) : 2;
          isHole = true;
        } else if (sideHole <= 1.0 && lx > 37.5) {
          v = sideHole > 0.78 ? (bx < 7.0 ? 2 : 1) : 2;
          isHole = true;
        }

        if (!isHole) {
          let dens = 1.6;
          if (inLo && (!inUp || ly > lx + 51)) {
            const ny = (ly - 25.5) / rLo;
            dens = ny < -0.5 ? 0.0 : ny > 0.56 ? 7.2 : ny > 0.2 ? 3.5 : 1.0;
            // Diagonal overlapping plaster bandage wrap ridges
            const wrap = Math.sin(lx * 0.44 + ly * 0.18);
            if (wrap > 0.84) dens = 13.5;
            else if (wrap < -0.82 && ny < 0.25) dens = 0.0;
          } else {
            const nx = (lx + 31) / rUp;
            dens = nx < -0.5 ? 0.0 : nx > 0.56 ? 7.2 : nx > 0.2 ? 3.5 : 1.0;
            const wrap = Math.sin(ly * 0.42 - lx * 0.16);
            if (wrap > 0.84) dens = 13.5;
            else if (wrap < -0.82 && nx < 0.25) dens = 0.0;
          }
          // Elbow crease curve line
          const dElbow = Math.hypot(lx + 31, ly - 24);
          if (Math.abs(dElbow - 20.0) < 1.5 && lx > -31 && ly < 24) dens = 14.0;

          // Slow white sheen gliding diagonally along plaster surface
          const sd = (lx + ly * 0.5) - shinePos;
          if (sd >= -5.5 && sd <= 5.5) dens = 0.0;

          v = bx < clamp(dens, 0, 15.5) ? 2 : 1;
        }
        grid[row + sx] = v;
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return plastercast_mono;
},
function(){
const dentalmirror_mono = (() => {
  // 歯科用ミラー　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = v;
  }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const rot = 0.09 * Math.sin(phase);
    const ang = -0.78 + rot * 0.45;
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const ox = 25, oy = 131;
    const glintPos = -40 + ((t * 3.6) % 98);

    // 1. Knurled slender steel handle + curved neck
    for (let sy = 5; sy < S - 5; sy++) {
      const row = sy * S;
      const dy = sy - oy;
      const bRow = bayer[sy & 3];
      for (let sx = 5; sx < S - 5; sx++) {
        const dx = sx - ox;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        const bx = bRow[sx & 3];
        let v = 0;

        if (lx >= 0 && lx <= 84) {
          const hw = 6.2 - Math.max(0, (lx - 71) * 0.14);
          if (Math.abs(ly) <= hw) {
            if (Math.abs(ly) > hw - 1.3) v = 2;
            else {
              let dens = ly < -1.0 ? 1.5 : ly > 2.2 ? 9.2 : 4.6;
              // Crisp knurled crosshatch grip section
              if (lx > 12 && lx < 67 && ((Math.round(lx + ly) % 6) === 0 || (Math.round(lx - ly) % 6) === 0)) {
                dens = ly < 0 ? 5.2 : 12.2;
              }
              const gleamY = -2.0 + Math.sin(phase) * 2.0;
              if (Math.abs(ly - gleamY) < 1.5 && lx > 6 && lx < 74) dens = 0.0;
              v = bx < clamp(dens, 0, 15) ? 2 : 1;
            }
          }
        }
        if (Math.hypot(lx, ly) <= 6.4) {
          v = Math.hypot(lx, ly) > 4.9 ? 2 : (bx < (ly > 2 ? 9.5 : 2.0) ? 2 : 1);
        }
        if (lx > 82 && lx <= 113) {
          const bend = Math.max(0, (lx - 93) * 0.25);
          const dist = Math.abs(ly + bend);
          if (dist <= 3.5) {
            v = dist > 2.1 ? 2 : ((ly + bend) < 0 ? 1 : 2);
          }
        }
        if (v) grid[row + sx] = v;
      }
    }

    // 2. Angled round dental mirror head at upper-right
    const mx = Math.round(ox + 113 * cosA);
    const my = Math.round(oy + 113 * sinA - 7);
    const mrX = 25.0;
    const mrY = 18.8 + Math.cos(phase) * 2.0;
    const mAng = -0.35;
    const cm = Math.cos(mAng), sm = Math.sin(mAng);

    // Outer chrome rim side thickness
    for (let y = my - 28; y <= my + 28; y++) {
      for (let x = mx - 28; x <= mx + 28; x++) {
        const dx = x - mx - 2.2, dy = y - my + 4.0;
        const ex = (dx * cm + dy * sm) / (mrX + 3.0);
        const ey = (-dx * sm + dy * cm) / (mrY + 3.0);
        if (ex * ex + ey * ey <= 1.0) {
          grid[y * S + x] = (ex * ex + ey * ey > 0.88) ? 2 : (bayer[y & 3][x & 3] < 9.5 ? 2 : 1);
        }
      }
    }

    // Mirror bevel bezel + glossy reflective glass disc
    for (let y = my - 26; y <= my + 26; y++) {
      const bRow = bayer[y & 3];
      for (let x = mx - 26; x <= mx + 26; x++) {
        const dx = x - mx, dy = y - my;
        const ex = (dx * cm + dy * sm) / mrX;
        const ey = (-dx * sm + dy * cm) / mrY;
        const d2 = ex * ex + ey * ey;
        if (d2 > 1.0) continue;
        let v = 1;
        if (d2 > 0.90) v = 2;
        else if (d2 > 0.72) {
          v = bRow[x & 3] < ((dx + dy) < -4 ? 1.5 : (dx + dy) > 8 ? 9.5 : 4.5) ? 2 : 1;
        } else if (d2 > 0.66) {
          v = 2;
        } else {
          // Pale reflective glass face with sweeping diagonal bright white flash
          let dens = (ex + ey) > 0.35 ? 4.8 : (ex + ey) < -0.35 ? 0.5 : 2.2;
          const sd = (dx + dy * 1.1) - glintPos;
          if (sd >= -4.2 && sd <= 3.8) dens = 0.0;
          else if (sd > 3.8 && sd <= 8.5) dens = Math.max(0, dens - 1.5);
          v = bRow[x & 3] < dens ? 2 : 1;
        }
        grid[y * S + x] = v;
      }
    }

    // Crisp sparkle popping briefly on mirror rim
    if (t >= 18 && t <= 26) {
      const sx0 = mx - 9, sy0 = my - 9;
      for (let i = -7; i <= 7; i++) {
        px(sx0 + i, sy0 - 1, 2); px(sx0 + i, sy0 + 1, 2);
        px(sx0 - 1, sy0 + i, 2); px(sx0 + 1, sy0 + i, 2);
      }
      for (let i = -6; i <= 6; i++) { px(sx0 + i, sy0, 1); px(sx0, sy0 + i, 1); }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dentalmirror_mono;
},
function(){
const oxygenmask_mono = (() => {
  // 酸素マスク　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = v;
  }
  function bPx(x, y, d) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) {
      grid[yi * S + xi] = bayer[yi & 3][xi & 3] < d ? 2 : 1;
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const vx = x1 - x0, vy = y1 - y0;
    const len2 = vx * vx + vy * vy || 1;
    const minX = Math.max(3, Math.floor(Math.min(x0, x1) - r - 2));
    const maxX = Math.min(S - 4, Math.ceil(Math.max(x0, x1) + r + 2));
    const minY = Math.max(3, Math.floor(Math.min(y0, y1) - r - 2));
    const maxY = Math.min(S - 4, Math.ceil(Math.max(y0, y1) + r + 2));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let k = ((x - x0) * vx + (y - y0) * vy) / len2;
        if (k < 0) k = 0; else if (k > 1) k = 1;
        const ppx = x0 + vx * k, ppy = y0 + vy * k;
        const d = Math.hypot(x - ppx, y - ppy);
        if (d <= r) fn(x, y, d, r, x - ppx, y - ppy);
      }
    }
  }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const fogAmt = 0.5 + 0.5 * Math.cos(phase);
    const sway = Math.sin(phase) * 6.8;

    // 1. Wide elastic white head straps looping left & right
    const strapL = [[45, 65], [24, 53], [16, 65], [24, 78], [42, 80]];
    const strapR = [[111, 65], [132, 53], [140, 65], [132, 78], [114, 80]];
    for (let i = 0; i < strapL.length - 1; i++) {
      seg(strapL[i][0], strapL[i][1], strapL[i + 1][0], strapL[i + 1][1], 2.5, (x, y, d, r, dx, dy) => {
        px(x, y, Math.abs(d) > r - 0.8 ? 2 : (dy > 0.5 ? 2 : 1));
      });
      seg(strapR[i][0], strapR[i][1], strapR[i + 1][0], strapR[i + 1][1], 2.5, (x, y, d, r, dx, dy) => {
        px(x, y, Math.abs(d) > r - 0.8 ? 2 : (dy > 0.5 ? 2 : 1));
      });
    }

    // 2. Swaying corrugated oxygen tubing below mask valve
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const tx = 78 + Math.sin(u * Math.PI * 1.1) * sway * 1.3 + u * sway * 0.5;
      const ty = 98 + u * 40;
      pts.push([tx, ty]);
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const rib = (i % 2 === 0);
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 4.5, (x, y, d, r, dx) => {
        if (Math.abs(d) > r - 1.0) px(x, y, 2);
        else bPx(x, y, dx < -1.2 ? 0.5 : (dx > 1.5 ? 9.5 : (rib ? 5.2 : 8.0)));
      });
    }

    // 3. Soft triangular molded oxygen mask with aqua cushion border
    for (let y = 22; y <= 87; y++) {
      const u = (y - 22) / 65;
      let hw;
      if (u < 0.82) hw = 7.2 + (u / 0.82) * 36.8;
      else {
        const k = (u - 0.82) / 0.18;
        hw = 44.0 * Math.sqrt(Math.max(0.2, 1 - k * k * 0.6));
      }
      hw = Math.round(hw);
      for (let x = 78 - hw; x <= 78 + hw; x++) {
        const nx = (x - 78) / Math.max(1, hw);
        if (Math.abs(x - 78) >= hw - 1 || y === 22 || y === 87) {
          px(x, y, 2);
          continue;
        }
        let dens = 2.0;
        if (Math.abs(nx) > 0.80 || y >= 82 || y <= 27) {
          // Aqua cushion trim band
          dens = (nx < -0.25 || y <= 27) ? 3.8 : (nx > 0.45 || y >= 84) ? 10.5 : 6.8;
        } else if (Math.abs(nx) > 0.72 || y === 80) {
          dens = 13.0;
        } else {
          // Translucent conical mask face
          dens = nx < -0.15 ? 0.5 : nx > 0.3 ? 3.8 : 2.0;
          // Crisp nose ridge white sheen
          if (Math.abs(nx) < 0.08 && y < 62) dens = 0.0;
          // Expanding/clearing breath mist inside center (delicate Bayer puff!)
          const fd = Math.hypot(nx * 1.15, (u - 0.62) * 1.8);
          const thr = fogAmt * 0.80;
          if (fd < thr) {
            dens = fd < thr * 0.46 ? 0.0 : (fd < thr * 0.72 ? 0.8 : 1.8);
          }
          // Twin side vent holes
          if (Math.hypot(x - 53, y - 69) <= 3.8 || Math.hypot(x - 103, y - 69) <= 3.8) {
            dens = 15.0;
          }
        }
        bPx(x, y, clamp(dens, 0, 15.5));
      }
    }

    // Metallic nose bridge clip
    for (let y = 24; y <= 33; y++) {
      for (let x = 71; x <= 85; x++) {
        if (y === 24 || y === 33 || x === 71 || x === 85) px(x, y, 2);
        else bPx(x, y, x < 76 ? 0.0 : x > 81 ? 8.5 : 3.2);
      }
    }
    // Lower cylindrical swivel valve connector
    for (let y = 85; y <= 100; y++) {
      const hw = y >= 95 ? 7 : 9;
      for (let x = 78 - hw; x <= 78 + hw; x++) {
        if (y === 85 || y === 100 || Math.abs(x - 78) === hw) px(x, y, 2);
        else bPx(x, y, x < 76 ? 1.5 : x > 82 ? 10.5 : 5.5);
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return oxygenmask_mono;
},
function(){
const yogaball_mono = (() => {
  // バランスボール　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
            grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const u = t / N;
    let cy = 78, rx = 51, ry = 51, flatBot = 0;
    if (u < 0.50) {
      const k = u / 0.50;
      const lift = Math.sin(k * Math.PI) * 22;
      cy = Math.round(82 - lift);
      const stretch = Math.abs(Math.cos(k * Math.PI)) * 3.0;
      rx = 51.0 - stretch * 1.2;
      ry = 51.0 + stretch * 1.8;
    } else if (u < 0.78) {
      const k = (u - 0.50) / 0.28;
      const sq = Math.sin(k * Math.PI);
      rx = 51.0 + sq * 8.4;
      ry = 51.0 - sq * 7.5;
      cy = Math.round(133 - ry);
      flatBot = sq;
    } else {
      const k = (u - 0.78) / 0.22;
      const sq2 = Math.sin(k * Math.PI * 2) * 0.3;
      rx = 51.0 + sq2 * 4.4;
      ry = 51.0 - sq2 * 4.4;
      cy = Math.round(133 - ry);
    }

    const cx = 78;
    for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 2); y++) {
      if (y < 4 || y >= S - 4) continue;
      const row = y * S;
      const bRow = bayer[y & 3];
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
        if (x < 4 || x >= S - 4) continue;
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const d = (flatBot > 0.1 && ny > 0.3) ? (nx * nx + Math.pow(ny, 2.0 + flatBot * 1.8)) : (nx * nx + ny * ny);
        if (d > 1.0) continue;
        if (d > 0.93) {
          grid[row + x] = 2;
          continue;
        }
        const ld = Math.hypot(nx + 0.36, ny + 0.40);
        let dens = (ld / 1.55) * 11.4;
        if (ny > 0.65 || nx > 0.65) dens += 2.2;
        // Reflected bottom-right rim light arc
        if (d > 0.72 && d <= 0.89 && nx > 0.3 && ny > 0.3) dens -= 3.2;

        // Fine curved horizontal molded rubber ribs across ball
        const ribCurve = ny - 0.18 * (1 - nx * nx);
        const ribPhase = Math.abs((ribCurve * 5.0 + 10) % 1.0);
        if (ribPhase < 0.065 && Math.abs(ny) < 0.82) dens += 6.2;
        else if (ribPhase >= 0.065 && ribPhase < 0.12 && Math.abs(ny) < 0.80 && ld > 0.35) dens -= 2.4;

        // Pure crisp glossy highlight oval on upper-left surface
        if (nx >= -0.62 && nx <= -0.22 && ny >= -0.62 && ny <= -0.26) {
          const hd = Math.hypot((nx + 0.42) / 0.19, (ny + 0.44) / 0.17);
          if (hd < 0.78) dens = 0.0;
          else if (hd < 1.0) dens = 1.2;
        }
        grid[row + x] = bRow[x & 3] < clamp(dens, 0, 14.5) ? 2 : 1;
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return yogaball_mono;
},
function(){
const rollerskate_mono = (() => {
  // ローラースケート　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) grid[yi * S + xi] = v;
  }
  function drawWheel(wx, wy, r, angle, back) {
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        if (d > r - 2.0) { px(wx + dx, wy + dy, 2); continue; }
        if (d < 4.2) { px(wx + dx, wy + dy, 1); continue; }
        if (d < 6.4) { px(wx + dx, wy + dy, 2); continue; }
        const a = Math.atan2(dy, dx) + angle;
        const spoke = Math.cos(a * 4.0);
        const dens = spoke > 0.72 ? (back ? 5.5 : 0.0) : (back ? 12.2 : 9.2);
        const xi = (wx + dx) | 0, yi = (wy + dy) | 0;
        if (xi >= 3 && xi < S - 3 && yi >= 3 && yi < S - 3) {
          grid[yi * S + xi] = bayer[yi & 3][xi & 3] < dens ? 2 : 1;
        }
      }
    }
  }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
            grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const wheelAng = phase * 2.0;
    const toeBounce = 0.045 * Math.sin(phase * 2.0);
    const cosA = Math.cos(toeBounce), sinA = Math.sin(toeBounce);
    const pivX = 52, pivY = 109;

    // 1. Back pair of spinning wheels (offset slightly right/up)
    for (const [bx, by] of [[54, 111], [102, 111]]) {
      const rx = Math.round(pivX + (bx - pivX) * cosA - (by - pivY) * sinA);
      const ry = Math.round(pivY + (bx - pivX) * sinA + (by - pivY) * cosA);
      drawWheel(rx, ry, 13.5, wheelAng, true);
    }

    // 2. White high-top boot & sole truck
    for (let sy = 18; sy <= 116; sy++) {
      const row = sy * S;
      const bRow = bayer[sy & 3];
      for (let sx = 20; sx <= 140; sx++) {
        const dx = sx - pivX, dy = sy - pivY;
        const x = pivX + dx * cosA + dy * sinA;
        const y = pivY - dx * sinA + dy * cosA;
        const bx = bRow[sx & 3];
        let v = 0;

        // Metal sole truck plate
        if (y >= 89 && y <= 100 && x >= 33 && x <= 115) {
          v = (y < 91 || y > 98) ? 2 : (bx < 7.5 ? 2 : 1);
        }
        // High-top ankle shaft
        if (y >= 25 && y <= 89 && x >= 33 && x <= 84) {
          const leftW = 35 + (y > 56 ? (y - 56) * 0.08 : 0);
          const rightW = 74 + (y > 60 ? (y - 60) * 0.35 : 0);
          if (x >= leftW && x <= rightW) {
            if (x < leftW + 2 || x > rightW - 2 || y < 27) {
              v = 2;
            } else {
              let dens = 0.0;
              if (x >= rightW - 6) dens = 3.5;
              if (y >= 28 && y <= 37) dens = 7.2; // padded blue ankle collar
              const st = (x - 43) + (y - 65) * 0.7;
              if (y >= 56 && y <= 82 && ((st > 2 && st < 8.5) || (st > 13 && st < 18.5))) dens = 9.0;
              if (x >= rightW - 8.5 && x <= rightW - 2.5 && y > 39 && y < 70 && ((Math.round(y) % 9) < 3)) {
                dens = 15.0; // lace eyelets
              }
              v = bx < dens ? 2 : 1;
            }
          }
        }
        // Lower foot vamp & rounded toe box
        if (y >= 65 && y <= 91 && x >= 33 && x <= 124) {
          let maxY = 90.0;
          let minY = 67.0;
          if (x > 74) {
            const u = (x - 74) / 50;
            minY = 65.0 + u * u * 15.0;
          }
          let ok = true;
          if (x > 111 && y > 76) {
            if (Math.hypot((x - 111) / 12.0, (y - 82.5) / 8.5) > 1.0) ok = false;
          }
          if (ok && y >= minY && y <= maxY) {
            if (y > maxY - 1.8 || y < minY + 1.6) v = 2;
            else {
              let dens = y >= maxY - 5.2 ? 9.8 : (x < 42 || x > 108 ? 2.8 : 0.0);
              if (x > 48 && x < 74 && y > 71 && y < 81) {
                const st = (x - 43) + (y - 65) * 0.7;
                if ((st > 2 && st < 8.5) || (st > 13 && st < 18.5)) dens = 9.0;
              }
              if (x >= 76 && x <= 98 && y <= minY + 5.5 && (Math.round(x) % 6) < 2) dens = 15.0;
              v = bx < dens ? 2 : 1;
            }
          }
        }
        // Heel wedge
        if (y >= 91 && y <= 98 && x >= 35 && x <= 63) {
          v = (y > 96 || x < 37 || x > 61) ? 2 : (bx < 9.5 ? 2 : 1);
        }
        // Front toe stopper mount arm
        if (x >= 106 && x <= 123 && y >= 91 && y <= 100 && Math.abs((y - 91) - (x - 106) * 0.5) < 3.4) {
          v = bx < 7.0 ? 2 : 1;
        }
        // Front rubber toe stopper bulb (engraved dark Bayer)
        const td = Math.hypot(x - 122.5, y - 102.0);
        if (td <= 9.5) {
          v = td > 7.5 ? 2 : (bx < (x < 119 && y < 100 ? 2.5 : 10.5) ? 2 : 1);
        }
        if (v) grid[row + sx] = v;
      }
    }

    // 3. Front pair of spinning bright wheels
    for (const [fx, fy] of [[43, 118], [91, 118]]) {
      const rx = Math.round(pivX + (fx - pivX) * cosA - (fy - pivY) * sinA);
      const ry = Math.round(pivY + (fx - pivX) * sinA + (fy - pivY) * cosA);
      drawWheel(rx, ry, 14.8, wheelAng, false);
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rollerskate_mono;
},
function(){
const dartboard_mono = (() => {
  // ダーツボード　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
            grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const cx = 78, cy = 78;
    const sweepAng = (t / N) * Math.PI * 2;
    const bullFlash = Math.cos(sweepAng) > 0.5;

    for (let y = 8; y <= 148; y++) {
      const row = y * S;
      const dy = y - cy;
      const bRow = bayer[y & 3];
      for (let x = 8; x <= 148; x++) {
        const dx = x - cx;
        const r = Math.hypot(dx, dy);
        if (r > 65.5) continue;

        let ang = Math.atan2(dy, dx);
        if (ang < 0) ang += Math.PI * 2;
        const sect = Math.floor(((ang + Math.PI / 20) % (Math.PI * 2)) / (Math.PI / 10));
        const isEven = (sect % 2 === 0);
        let aDiff = Math.abs(ang - sweepAng);
        if (aDiff > Math.PI) aDiff = Math.PI * 2 - aDiff;
        const bx = bRow[x & 3];
        let v = 2;

        // Outer black cabinet rim surround (no numbers)
        if (r > 53.8) {
          v = (r > 62.5) ? 2 : (bx < 13.5 ? 2 : 1);
          // Gleaming outer wire rings catching rotating white sheen
          if (Math.abs(r - 60.5) < 1.5 || Math.abs(r - 54.0) < 1.4) {
            v = aDiff < 0.55 ? 1 : (bx < 5.5 ? 2 : 1);
          }
        }
        // Double outer scoring ring (r: 45.5..53.8)
        else if (r >= 45.5) {
          v = isEven ? (bx < 10.5 ? 2 : 1) : (bx < 5.8 ? 2 : 1);
        }
        // Outer single wedge band (r: 30.0..45.5)
        else if (r >= 30.0) {
          v = isEven ? 2 : (bx < 0.6 ? 2 : 1);
        }
        // Triple scoring ring (r: 23.0..30.0)
        else if (r >= 23.0) {
          v = isEven ? (bx < 10.5 ? 2 : 1) : (bx < 5.8 ? 2 : 1);
        }
        // Inner single wedge band (r: 11.2..23.0)
        else if (r >= 11.2) {
          v = isEven ? 2 : (bx < 0.6 ? 2 : 1);
        }
        // Outer bullseye ring (r: 5.8..11.2)
        else if (r >= 5.8) {
          v = bullFlash ? (bx < 4.5 ? 2 : 1) : (bx < 8.5 ? 2 : 1);
        }
        // Center bullseye target (r < 5.8)
        else {
          v = bullFlash ? 1 : (r < 2.2 ? 1 : 2);
        }

        // Crisp spider dividing wires separating all 20 sectors & scoring rings
        if (r >= 10.5 && r <= 53.8) {
          const sectFrac = (((ang + Math.PI / 20) % (Math.PI / 10)) / (Math.PI / 10));
          const wireAngular = (sectFrac < 0.042 || sectFrac > 0.958) && r > 11.5;
          const wireRadial = Math.abs(r - 45.5) < 1.1 || Math.abs(r - 30.0) < 1.1 || Math.abs(r - 23.0) < 1.1;
          if (wireAngular || wireRadial) {
            v = aDiff < 0.5 ? 1 : (r < 45 && !isEven ? 2 : 1);
          }
        }
        if (Math.abs(r - 11.2) < 1.1 || Math.abs(r - 5.8) < 1.0) {
          v = bullFlash ? 1 : 1;
        }
        grid[row + x] = v;
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dartboard_mono;
},
function(){
const kickboard_mono = (() => {
  // ビート板　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function inBoard(lx, ly) {
    if (ly < -48.5 || ly > 48.5) return false;
    if (ly <= -4.5) {
      return Math.hypot(lx / 44.0, (ly + 4.5) / 44.0) <= 1.0;
    }
    const hw = 44.0 - ((ly + 4.5) / 53) * 6.5;
    const rx = Math.max(0, Math.abs(lx) - (hw - 8.8));
    const ry = Math.max(0, ly - 39.5);
    return Math.hypot(rx, ry) <= 8.8;
  }
  function inHandleSlot(lx, ly) {
    const slotL = Math.hypot(Math.max(0, Math.abs(lx + 16.5) - 5.8), ly + 23.0) <= 5.2;
    const slotR = Math.hypot(Math.max(0, Math.abs(lx - 16.5) - 5.8), ly + 23.0) <= 5.2;
    return slotL || slotR;
  }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2] ||
            grid[i - S - 1] || grid[i - S + 1] || grid[i + S - 1] || grid[i + S + 1]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const tilt = 0.14 * Math.cos(phase);
    const bobY = Math.round(Math.sin(phase) * 4.5);
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const cx = 78, cy = 78 + bobY;
    const shinePos = -54 + ((t * 4.2) % 162);

    // 1. Thick foam slab depth edge underneath (+3.5, +8.2)
    for (let sy = 5; sy < S - 5; sy++) {
      const row = sy * S;
      const dy = sy - (cy + 8.2);
      const bRow = bayer[sy & 3];
      for (let sx = 5; sx < S - 5; sx++) {
        const dx = sx - (cx + 3.5);
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (!inBoard(lx, ly) || inHandleSlot(lx, ly)) continue;
        grid[row + sx] = bRow[sx & 3] < (lx > 12 || ly > 34 ? 12.2 : 9.2) ? 2 : 1;
      }
    }

    // 2. Front bright EVA foam swimming board face
    for (let sy = 5; sy < S - 5; sy++) {
      const row = sy * S;
      const dy = sy - cy;
      const bRow = bayer[sy & 3];
      for (let sx = 5; sx < S - 5; sx++) {
        const dx = sx - cx;
        const lx = dx * cosA + dy * sinA;
        const ly = -dx * sinA + dy * cosA;
        if (!inBoard(lx, ly)) continue;

        if (inHandleSlot(lx, ly)) {
          // Thin inner top bevel shadow inside cut-out handle holes
          if (!inHandleSlot(lx, ly + 3.0) && ly < -23.0) grid[row + sx] = 2;
          continue;
        }

        const nearOuter = !inBoard(lx * 1.08, ly * 1.08);
        let dens = 4.6;
        if (nearOuter) {
          dens = (lx < 0 && ly < 10) ? 1.5 : 10.2;
        } else {
          if (ly < -28 && lx < 8) dens = 2.4;
          else if (ly > 34 || lx > 28) dens = 7.4;
          // Ergonomic recessed vertical grip contours
          if ((Math.abs(lx + 20) < 2.0 || Math.abs(lx - 20) < 2.0) && ly > -8 && ly < 36) dens += 4.0;
          // Crisp bright diagonal athletic stripe across board
          if (Math.abs((ly - 14) + lx * 0.35) < 4.8 && Math.abs(lx) < 31 && ly > -6) dens = 0.8;
          // Subtle stippled foam micro-pores
          if (((Math.round(lx) + Math.round(ly * 2)) % 19) === 0 && dens < 7) dens += 3.5;
        }

        // Gliding specular reflection band
        const sd = (lx + ly * 0.65) - shinePos;
        if (sd >= -4.2 && sd <= 4.2) dens = 0.0;
        else if (sd > 4.2 && sd <= 9.5) dens = Math.max(0, dens - 2.6);

        // Inner bevel line framing handle cut-outs
        if ((inHandleSlot(lx, ly - 2.6) || inHandleSlot(lx, ly + 2.6)) && Math.abs(ly + 23.0) < 9.8) {
          dens = 14.0;
        }

        grid[row + sx] = bRow[sx & 3] < clamp(dens, 0, 15.5) ? 2 : 1;
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kickboard_mono;
},
function(){
const swimfin_mono = (() => {
  // 足ひれ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function applyOutline() {
    out.set(grid);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S] ||
            grid[i - 2] || grid[i + 2] || grid[i - S * 2] || grid[i + S * 2]) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const phase = (t / N) * Math.PI * 2;
    const waveAmp = 12.2;

    for (let x = 16; x <= 140; x++) {
      const u = (x - 16) / 124;
      const flex = u <= 0.32 ? 0 : Math.pow((u - 0.32) / 0.68, 1.45) * waveAmp * Math.sin(phase - (u - 0.32) * 2.8);
      const centerY = 78 + flex;

      let topY, botY;
      if (u < 0.36) {
        const k = u / 0.36;
        topY = 78 - 21.0 * Math.sin(Math.pow(k, 0.55) * Math.PI * 0.72) + (k < 0.25 ? 5.5 : 0);
        botY = 78 + 23.0 * Math.sin(Math.pow(k, 0.5) * Math.PI * 0.62);
      } else {
        const k = (u - 0.36) / 0.64;
        const flare = 20.0 + 16.5 * Math.pow(k, 0.65);
        const endTaper = k > 0.90 ? (k - 0.90) / 0.10 : 0;
        const h = flare * (1 - endTaper * endTaper * 0.55);
        topY = centerY - h * 0.85;
        botY = centerY + h * 0.90;
      }

      for (let y = Math.floor(topY); y <= Math.ceil(botY); y++) {
        if (y < 5 || y >= S - 5) continue;
        const vNorm = (y - topY) / Math.max(1, botY - topY);
        const bx = bayer[y & 3][x & 3];
        let v = 1;

        if (u < 0.38) {
          // Dark navy molded foot pocket shell (rich woodcut tone)
          let dens = vNorm < 0.25 ? 8.2 : vNorm > 0.75 ? 13.5 : 11.2;
          if (u >= 0.04 && u <= 0.20 && vNorm >= 0.18 && vNorm <= 0.72) {
            dens = 15.8; // dark hollow ankle entry
          }
          if (u >= 0.24 && u <= 0.36 && vNorm > 0.62 && vNorm < 0.86) {
            dens = 2.0; // bright aqua side strap accent
          }
          if (vNorm < 0.14 && u > 0.18) dens = 1.5;
          v = bx < dens ? 2 : 1;
        } else {
          // Long flexing aqua fin blade framed by dark side rails
          const k = (u - 0.38) / 0.62;
          if (vNorm < 0.12 || vNorm > 0.88) {
            v = bx < (vNorm < 0.12 ? 9.5 : 13.8) ? 2 : 1;
          } else {
            let dens = vNorm < 0.38 ? 3.8 : vNorm > 0.68 ? 7.2 : 5.0;
            // Longitudinal hydrodynamic flow ribs along blade
            const ribPos = Math.abs((vNorm - 0.5) * 6.0);
            if (Math.abs(ribPos - 1.0) < 0.14 || Math.abs(ribPos - 2.0) < 0.14) {
              dens = vNorm < 0.5 ? 1.0 : 10.5;
            }
            if (Math.abs(vNorm - 0.48) < 0.09) dens = 0.5;
            if (vNorm > 0.17 && vNorm < 0.29 && Math.abs(flex) > 4.0) dens = 0.0;
            if (k > 0.93) dens = 11.5;
            v = bx < clamp(dens, 0, 15.5) ? 2 : 1;
          }
        }
        grid[y * S + x] = v;
      }
    }

    applyOutline();
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return swimfin_mono;
}
]);
