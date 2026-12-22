window.pixelBatch("3791-mono",[
function(){
const mriscanner_mono = (() => {
  // MRIスキャナー 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const slide = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const glowHi = Math.sin(u * Math.PI * 4) > 0;
    ink.fill(0); part.fill(0);

    // rear/side white gantry depth casing (3/4 perspective left-back, part 1)
    for (let y = 26; y <= 119; y++) {
      for (let x = 15; x <= 63; x++) {
        const d = Math.hypot((x - 52) / 39, (y - 67) / 45.5);
        if (d > 1.0 && y < 95) continue;
        if (y >= 95 && x < 22) continue;
        setPx(x, y, bd(x, y, x < 28 || y > 108 ? 6.8 : 3.6), 1);
      }
    }

    // main large white donut MRI gantry front face (part 2)
    const cx = 67, cy = 67;
    for (let y = 22; y <= 119; y++) {
      for (let x = 24; x <= 111; x++) {
        const dx = x - cx, dy = y - cy;
        const dOuter = Math.hypot(dx / 42.2, dy / 44.4);
        const inFoot = (y >= 93 && y <= 119 && Math.abs(dx) <= 40.0);
        if (dOuter > 1.0 && !inFoot) continue;
        const dBore = Math.hypot(dx / 20.0, (dy + 2.2) / 22.8);
        if (dBore <= 1.0) {
          let dens = dBore < 0.65 ? 15.8 : 13.0;
          // pulsing LED guide ring lining inner bore rim
          if (dBore >= 0.78 && dBore <= 0.96) dens = glowHi ? 0 : 4.2;
          setPx(x, y, bd(x, y, dens), 3);
        } else if (dBore <= 1.24) {
          // chamfered inner tunnel bezel
          setPx(x, y, bd(x, y, dy < 0 ? 6.0 : 0.4), 2);
        } else {
          let dens = 0.6;
          if (dy < -26 || dx < -28) dens = 0;
          else if (dx > 28 || dy > 34) dens = 3.6;
          if (y >= 112) dens = 6.2;
          // subtle curved accent stripe across upper gantry face
          if (Math.abs(dOuter - 0.72) < 0.035 && dy < -8) dens = 11.5;
          setPx(x, y, bd(x, y, dens), 2);
        }
      }
    }

    // table pedestal column standing bottom-right-front (part 4)
    for (let y = 95; y <= 128; y++) {
      for (let x = 95; x <= 119; x++) {
        if (y >= 121 && x >= 91 && x <= 124) { setPx(x, y, bd(x, y, 7.2), 4); continue; }
        setPx(x, y, bd(x, y, x < 102 ? 0.6 : 4.2), 4);
      }
    }
    for (let y = 126; y <= 129; y++) {
      for (let x = 89; x <= 126; x++) setPx(x, y, bd(x, y, y >= 128 ? 9.5 : 4.2), 4);
    }

    // sliding pale sky-blue patient bed sliding smoothly into dark donut bore (part 5)
    const bedShift = Math.round(slide * 21.6);
    const frontX = 136 - bedShift;
    const backX = Math.max(60, 76 - bedShift);
    for (let y = 87; y <= 95; y++) {
      for (let x = backX; x <= frontX; x++) {
        setPx(x, y, bd(x, y, y <= 88 ? 0 : (y >= 93 ? 7.2 : 2.8)), 5);
      }
    }
    for (let y = 78; y <= 86; y++) {
      for (let x = backX; x <= frontX; x++) {
        if (x < 71 && Math.hypot((x - cx) / 20.0, (y - cy + 2.2) / 22.8) > 0.96) continue;
        setPx(x, y, bd(x, y, y <= 80 ? 1.5 : (y >= 85 ? 8.2 : 4.6)), 6);
      }
    }

    flush();
    return canvas;
  };
})();
return mriscanner_mono;
},
function(){
const ultrasound_mono = (() => {
  // 超音波エコー装置 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function buildBase() {
    ink.fill(0); part.fill(0);
    // small black caster wheels under white cart (part 1)
    for (const wx of [39, 89]) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 4.8) continue;
          setPx(wx + dx, 130 + dy, bd(wx + dx, 130 + dy, d < 1.8 ? 1 : (dx < 0 && dy < 0 ? 7 : 15)), 1);
        }
      }
    }
    // wheeled white mobile cart cabinet body (part 2)
    for (let y = 89; y <= 124; y++) {
      for (let x = 30; x <= 100; x++) {
        let dens = 0.6;
        if (x <= 32 || y <= 91) dens = 0;
        else if (x >= 94 || y >= 119) dens = 4.6;
        if (x >= 96) dens = 7.2;
        if (y === 106 || y === 107) dens = (x >= 37 && x <= 91) ? 16 : dens;
        setPx(x, y, bd(x, y, dens), 2);
      }
    }
    // angled top control console keyboard tray (part 3)
    for (let y = 78; y <= 89; y++) {
      const s = 89 - y;
      for (let x = 28 + s; x <= Math.round(104 + s * 0.4); x++) {
        let dens = y <= 80 ? 0 : 1.4;
        if (y >= 82 && y <= 86 && x >= 37 && x <= 84 && ((x % 6) < 4)) dens = 13.5;
        if (x >= 91 && x <= 95 && y >= 83 && y <= 86) dens = 1.0; // trackball glint
        setPx(x, y, bd(x, y, dens), 3);
      }
    }
    // vertical monitor support pillar (part 4)
    for (let y = 67; y <= 80; y++) {
      for (let x = 61; x <= 74; x++) {
        setPx(x, y, bd(x, y, x <= 65 ? 0 : (x >= 71 ? 6.5 : 2.5)), 4);
      }
    }
    // connecting probe cord looping into right side of cart (part 5)
    for (let i = 0; i <= 40; i++) {
      const k = i / 40;
      const px = Math.round(100 + Math.sin(k * Math.PI) * 19.5);
      const py = Math.round(100 + k * 15);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 1) setPx(px + dx, py + dy, 2, 5);
        }
      }
    }
    // bracket arm for transducer probe
    for (let y = 81; y <= 84; y++) {
      for (let x = 100; x <= 119; x++) setPx(x, y, bd(x, y, y === 81 ? 0 : 6.0), 5);
    }
    baseInk.set(ink);
    basePart.set(part);
  }

  buildBase();

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const scanA = Math.sin(u * Math.PI * 4) * 0.52;
    const glow = Math.sin(u * Math.PI * 2) > 0;
    ink.set(baseInk);
    part.set(basePart);

    // tilted monitor display bezel mounted atop cart (part 6)
    for (let y = 20; y <= 69; y++) {
      for (let x = 28; x <= 102; x++) {
        if ((x <= 30 || x >= 100) && (y <= 22 || y >= 67)) continue;
        const isBezel = (x <= 33 || x >= 97 || y <= 25 || y >= 64);
        if (isBezel) {
          const dens = (y <= 22 || x <= 31) ? 0 : (y >= 66 || x >= 99 ? 6.5 : 2.6);
          setPx(x, y, bd(x, y, dens), 6);
        } else {
          // black ultrasound display with flickering fan-shaped echo sector
          let dens = 16;
          const dx = x - 65, dy = y - 26;
          const d = Math.hypot(dx, dy);
          const a = Math.atan2(dx, dy);
          if (d >= 4.5 && d <= 35.8 && Math.abs(a) < 0.62) {
            const pulse = Math.sin(d * 0.40 - u * Math.PI * 4) * 0.5 + 0.5;
            const blob = Math.sin(dx * 0.30 + u * 6.28) * Math.cos(dy * 0.25 - u * 6.28);
            const lum = pulse * 0.5 + blob * 0.4 + (1 - d / 44) * 0.3;
            dens = lum > 0.7 ? 2.5 : (lum > 0.32 ? 6.8 : 11.2);
            if (Math.abs(a - scanA) < 0.075) dens = 0;
          }
          setPx(x, y, bd(x, y, dens), 7);
        }
      }
    }

    // slim handheld ultrasound transducer probe held in right bracket (part 8)
    for (let y = 56; y <= 100; y++) {
      const half = y < 67 ? 7.6 : (y > 89 ? 4.8 : 5.6);
      for (let x = Math.round(119 - half); x <= Math.round(119 + half); x++) {
        let dens = x < 117 ? 0 : (x > 122 ? 6.8 : 2.5);
        if (y <= 61) dens = glow ? 0 : 4.5;
        setPx(x, y, bd(x, y, dens), 8);
      }
    }
    if (glow) {
      setPx(119, 52, 2, 210);
      setPx(113, 55, 2, 210);
      setPx(125, 55, 2, 210);
    }

    flush();
    return canvas;
  };
})();
return ultrasound_mono;
},
function(){
const eyechart_mono = (() => {
  // 視力検査表 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function drawLandoltC(cx, cy, rOut, rIn, gapAng, lid) {
    const ir = Math.ceil(rOut) + 1;
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rOut || d < rIn) continue;
        let da = Math.atan2(dy, dx) - gapAng;
        da = ((da + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        if (Math.abs(da) < 0.42) continue;
        setPx(Math.round(cx + dx), Math.round(cy + dy), 2, lid);
      }
    }
  }

  function buildBase() {
    ink.fill(0); part.fill(0);
    // depth shadow edge of rigid chart board (part 1)
    for (let y = 22; y <= 136; y++) {
      for (let x = 112; x <= 120; x++) setPx(x, y, bd(x, y, 8.5), 1);
    }
    for (let y = 132; y <= 136; y++) {
      for (let x = 39; x <= 120; x++) setPx(x, y, bd(x, y, 9.5), 1);
    }
    // crisp white vertical chart panel (part 2)
    for (let y = 17; y <= 134; y++) {
      for (let x = 36; x <= 115; x++) {
        if ((x <= 38 || x >= 113) && (y <= 19 || y >= 132)) continue;
        let dens = 0.2;
        if (y <= 22 || x <= 42) dens = 0;
        else if (y >= 128 || x >= 109) dens = 3.2;
        // delicate recessed inner border line
        if ((x === 42 || x === 109) && y >= 23 && y <= 127) dens = 10.5;
        if ((y === 23 || y === 127) && x >= 42 && x <= 109) dens = 10.5;
        setPx(x, y, bd(x, y, dens), 2);
      }
    }
    // 4 corner mounting screws
    for (const sx of [43, 108]) {
      for (const sy of [24, 126]) {
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.hypot(dx, dy) <= 2.1) setPx(sx + dx, sy + dy, (dx === 0 && dy === 0) ? 1 : 2, 2);
          }
        }
      }
    }
    // row 1: large top Landolt C (opens down)
    drawLandoltC(75.5, 41, 16.5, 9.5, Math.PI * 0.5, 2);
    // row 3: 3 crisp small rings with clear C gaps
    drawLandoltC(52, 110.5, 7.8, 3.9, Math.PI, 2);
    drawLandoltC(75.5, 110.5, 7.8, 3.9, -Math.PI * 0.5, 2);
    drawLandoltC(99, 110.5, 7.8, 3.9, 0, 2);

    baseInk.set(ink);
    basePart.set(part);
  }

  buildBase();

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let centerAng = 0;
    if (t < 14) {
      const k = t / 13;
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      centerAng = e * Math.PI;
    } else if (t < 28) {
      centerAng = Math.PI;
    } else if (t < 42) {
      const k = (t - 28) / 13;
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      centerAng = Math.PI - e * Math.PI;
    }
    ink.set(baseInk);
    part.set(basePart);

    // row 2 (center hero row): animated rotating Landolt C
    drawLandoltC(75.5, 78, 13.5, 7.4, centerAng, 2);

    flush();
    return canvas;
  };
})();
return eyechart_mono;
},
function(){
const surgicaltray_mono = (() => {
  // 膿盆と鉗子 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function drawLine(x0, y0, x1, y1, r, dLo, dHi, lid) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    const ri = Math.ceil(r) + 1;
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) <= r) {
            const px = Math.round(cx + dx), py = Math.round(cy + dy);
            setPx(px, py, bd(px, py, dy < 0 ? dHi : dLo), lid);
          }
        }
      }
    }
  }

  function kidneyDist(x, y) {
    const nx = (x - 78) / 56.3;
    const curveY = 86.7 - nx * nx * 16.2;
    const ny = (y - curveY) / 30.3;
    const wm = 1.0 - Math.exp(-nx * nx * 4.5) * 0.18;
    return Math.hypot(nx, ny / wm);
  }

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const pinch = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const sheenPos = Math.sin(u * Math.PI * 2) * 56;
    ink.fill(0); part.fill(0);

    // lower outer curved basin skirt (part 1)
    for (let y = 82; y <= 126; y++) {
      for (let x = 19; x <= 137; x++) {
        const d = kidneyDist(x, y - 10.8);
        if (d <= 0.96 && y >= 93) {
          const dens = (y > 115 || x > 108) ? 10.5 : (x < 52 ? 4.2 : 7.2);
          setPx(x, y, bd(x, y, dens), 1);
        }
      }
    }

    // flared metallic rim and recessed cool basin interior (part 2)
    for (let y = 39; y <= 117; y++) {
      for (let x = 17; x <= 139; x++) {
        const d = kidneyDist(x, y);
        if (d > 1.0) continue;
        if (d >= 0.80) {
          let dens = 2.6;
          if (d < 0.83) dens = 15.0; // crisp inner rim bevel line
          else if (y < 69 && x < 95) dens = 0.6;
          else if (x > 112 || y > 104) dens = 7.2;
          // gliding crisp pure-white highlight sheen around tray rim
          if (Math.abs((x - 78) - sheenPos) < 9.5) dens = 0;
          setPx(x, y, bd(x, y, dens), 2);
        } else {
          // recessed brushed stainless interior
          let dens = 4.6;
          if (d > 0.64) dens = y < 82 ? 9.5 : 6.8;
          else if (x < 65 && y < 86) dens = 2.0;
          else if (x > 100 || y > 97) dens = 7.2;
          setPx(x, y, bd(x, y, dens), 2);
        }
      }
    }

    // slender silver surgical forceps/hemostat resting across tray (part 3)
    const spread = 1.8 + pinch * 5.6;
    drawLine(45, 84, 115, 45.5 - spread, 2.2, 7.5, 0, 3);
    drawLine(50, 95, 119, 50 + spread, 2.2, 9.0, 1.0, 4);
    // pivot rivet pin (part 5)
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.3) setPx(82 + dx, 70 + dy, (dx < 0 && dy < 0) ? 1 : 2, 5);
      }
    }
    // twin circular silver finger loops cleanly framed on left side (part 6)
    for (const [lx, ly] of [[39, 89], [50, 102]]) {
      for (let a = 0; a < 48; a++) {
        const ang = (a / 48) * Math.PI * 2;
        const rx = Math.round(lx + Math.cos(ang) * 7.6);
        const ry = Math.round(ly + Math.sin(ang) * 6.5);
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            if (Math.hypot(ox, oy) <= 1.2) {
              setPx(rx + ox, ry + oy, bd(rx + ox, ry + oy, Math.cos(ang) + Math.sin(ang) < 0 ? 0.5 : 7.5), 6);
            }
          }
        }
      }
    }

    flush();
    return canvas;
  };
})();
return surgicaltray_mono;
},
function(){
const scalpel_mono = (() => {
  // 手術用メス 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const tilt = Math.sin(u * Math.PI * 2) * 0.055;
    const glintK = 1.15 - ((u * 1.4) % 1.4);
    const ca = Math.cos(tilt - 0.72), sa = Math.sin(tilt - 0.72);
    const pivX = 78, pivY = 78;
    ink.fill(0); part.fill(0);

    for (let s = -67; s <= 67; s += 0.85) {
      let wTop = 0, wBot = 0;
      const isBlade = s >= 21.6;
      if (!isBlade) {
        if (s < -58.5) {
          const cap = Math.sqrt(Math.max(0, 1 - Math.pow((-58.5 - s) / 9.1, 2)));
          wTop = -7.4 * cap; wBot = 7.4 * cap;
        } else if (s < 6.5) {
          wTop = -7.4 + (s + 58.5) * 0.025;
          wBot = 7.4 - (s + 58.5) * 0.025;
        } else {
          wTop = -5.6 + (s - 6.5) * 0.14;
          wBot = 5.6 - (s - 6.5) * 0.14;
        }
      } else {
        const bk = (s - 21.6) / 45.4;
        wTop = -4.8 + bk * 3.5;
        wBot = 8.2 * Math.pow(Math.sin(Math.pow(1 - bk, 0.72) * Math.PI * 0.85), 0.75) + wTop + 1.1;
        if (bk < 0.08) wBot = 6.7;
      }

      const normK = (s + 67) / 134;
      const inGlint = Math.abs(normK - glintK) < 0.065;

      for (let w = wTop; w <= wBot; w += 0.85) {
        const px = Math.round(pivX + s * ca - w * sa);
        const py = Math.round(pivY + s * sa + w * ca);
        let dens = 4.6;
        if (isBlade) {
          // razor-sharp bright surgical edge along curved belly
          if (w > wBot - 2.4) dens = 0;
          else if (w < wTop + 2.0) dens = 8.5;
          else dens = 1.6;
        } else {
          if (w < wTop + 2.2) dens = 1.0;
          else if (w > wBot - 2.2) dens = 8.2;
          // fine ribbed anti-slip grip grooves mid-handle
          if (s >= -39 && s <= 0 && (Math.floor(s) % 6 === 0 || Math.floor(s) % 6 === 1) && Math.abs(w) < 4.8) {
            dens = 14.5;
          }
          // mounting tang slot cutout
          if (s >= 8.5 && s <= 19.5 && Math.abs(w) < 1.4) dens = 15.5;
        }
        if (inGlint) dens = 0;
        setPx(px, py, bd(px, py, dens), isBlade ? 2 : 1);
      }
    }

    flush();
    return canvas;
  };
})();
return scalpel_mono;
},
function(){
const hearingaid_mono = (() => {
  // 補聴器 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function drawArcWave(cx, cy, r, a0, a1, faint) {
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      if (faint && (i % 4 >= 2)) continue;
      const a = a0 + (a1 - a0) * (i / steps);
      const px = Math.round(cx + Math.cos(a) * r);
      const py = Math.round(cy + Math.sin(a) * r);
      if (px >= 10 && px <= S - 11 && py >= 10 && py <= S - 11) {
        setPx(px, py, 2, 210);
        setPx(px + 1, py, 2, 210);
        setPx(px, py + 1, faint ? 1 : 2, 210);
      }
    }
  }

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (part[i - 1] < 200 && ink[i - 1] || part[i + 1] < 200 && ink[i + 1] ||
                   part[i - S] < 200 && ink[i - S] || part[i + S] < 200 && ink[i + S] ||
                   part[i - S - 1] < 200 && ink[i - S - 1] || part[i - S + 1] < 200 && ink[i - S + 1] ||
                   part[i + S - 1] < 200 && ink[i + S - 1] || part[i + S + 1] < 200 && ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const sheenY = 39 + ((u * 91) % 91);
    ink.fill(0); part.fill(0);

    // clear curved sound tube arching from upper ear hook down to clear ear-dome (part 1)
    for (let i = 0; i <= 76; i++) {
      const k = i / 76;
      const cx = 71.5 + Math.sin(k * 2.2) * 30.3 + k * 8.6;
      const cy = 26 + k * 82.3;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) <= 2.1) {
            setPx(Math.round(cx + dx), Math.round(cy + dy), dy < 0 && dx < 0 ? 1 : bd(Math.round(cx + dx), Math.round(cy + dy), 3.0), 1);
          }
        }
      }
    }

    // round translucent ear-dome tip at bottom end of clear tube (part 2)
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = Math.hypot(dx / 13.0, dy / 11.7);
        if (d > 1.0) continue;
        let dens = 1.0;
        if (d > 0.78) dens = 5.2;
        else if (dx < -2 && dy < -2) dens = 0;
        setPx(93 + dx, 113 + dy, bd(93 + dx, 113 + dy, dens), 2);
      }
    }

    // pale beige curved comma/magatama BTE hearing aid body (part 3)
    for (let i = 0; i <= 96; i++) {
      const k = i / 96;
      const ang = -1.35 + k * 2.65;
      const cx = 69.3 - Math.cos(ang) * 30.3;
      const cy = 78 + Math.sin(ang) * 43.3;
      const r = 6.9 + Math.sin(k * Math.PI) * 11.2 + (k > 0.6 ? 3.2 : 0);
      const ir = Math.ceil(r) + 1;
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          let dens = 2.6;
          if (dx < -2.6 || dy < -3.2) dens = 0.6;
          else if (dx > r * 0.45 || dy > r * 0.45) dens = 6.2;
          if (d > r - 2.0 && dx > 0) dens = 9.5;
          if (Math.abs(py - sheenY) < 4.8 && dx < 0 && d < r * 0.85) dens = 0;
          setPx(px, py, bd(px, py, dens), 3);
        }
      }
    }
    // subtle rocker button slit & battery door line on body
    for (let y = 65; y <= 82; y++) { setPx(37, y, 2, 3); setPx(38, y, 2, 3); }
    for (let x = 40; x <= 44; x++) { setPx(x, 95, 2, 3); setPx(x, 96, 2, 3); }

    // 2 crisp sound wave arcs pulsing outward on upper-right
    for (let w = 0; w < 2; w++) {
      const p = (u + w * 0.5) % 1;
      if (p > 0.86) continue;
      const rad = 17 + p * 31;
      drawArcWave(91, 56, rad, -0.85, 0.45, p > 0.48);
    }

    flush();
    return canvas;
  };
})();
return hearingaid_mono;
},
function(){
const surgicallamp_mono = (() => {
  // 手術用無影灯 1-bit木版調　12fps・36コマ
  const S = 156;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (part[i - 1] < 200 && ink[i - 1] || part[i + 1] < 200 && ink[i + 1] ||
                   part[i - S] < 200 && ink[i - S] || part[i + S] < 200 && ink[i + S] ||
                   part[i - S - 1] < 200 && ink[i - S - 1] || part[i - S + 1] < 200 && ink[i - S + 1] ||
                   part[i + S - 1] < 200 && ink[i + S - 1] || part[i + S + 1] < 200 && ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const glow = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    ink.fill(0); part.fill(0);

    // radiating engraved light beam rays fanning downward (readable on light & dark!)
    if (glow > 0.14) {
      const beamH = Math.round(16 + glow * 26);
      for (let r = -2; r <= 2; r++) {
        for (let dy = 2; dy <= beamH; dy += 2) {
          const y = 96 + dy;
          if (y > 136) break;
          const x = Math.round(78 + r * (14 + dy * 0.36));
          if (x < 18 || x > 138) continue;
          const fade = dy / beamH;
          if (fade < 0.7 || (dy % 4 === 0)) setPx(x, y, 2, 210);
          if (fade < 0.55 && glow > 0.5) setPx(x + 1, y, 1, 210);
        }
      }
    }

    // curved white overhead articulated ceiling arm (part 1)
    for (let y = 17; y <= 46; y++) {
      for (let x = 71; x <= 85; x++) {
        setPx(x, y, bd(x, y, x <= 74 ? 0 : (x >= 82 ? 7.0 : 2.0)), 1);
      }
    }
    // pivot collar joints (part 2)
    for (const [jy, hw] of [[33, 11], [43, 9]]) {
      for (let y = jy; y <= jy + 4; y++) {
        for (let x = 78 - hw; x <= 78 + hw; x++) setPx(x, y, bd(x, y, y === jy ? 1.5 : 8.5), 2);
      }
    }

    // slim outer curved white upper canopy rim behind face (part 3)
    for (let dy = -32; dy <= 26; dy++) {
      for (let dx = -48; dx <= 48; dx++) {
        if (Math.hypot(dx / 47.2, (dy + 4.3) / 29.2) <= 1.0) {
          setPx(78 + dx, 67 + dy, bd(78 + dx, 67 + dy, dy < -8 ? 0 : 4.2), 3);
        }
      }
    }

    // angled circular disc face tilted slightly toward viewer (part 4)
    const cx = 78, cy = 74;
    for (let dy = -30; dy <= 30; dy++) {
      for (let dx = -47; dx <= 47; dx++) {
        const d = Math.hypot(dx / 46.5, dy / 29.2);
        if (d > 1.0) continue;
        let dens = 1.2;
        if (d >= 0.86) dens = (dy > 9 || dx > 22) ? 7.0 : 0;
        else if (d < 0.25) dens = 4.2;
        setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, dens), 4);
      }
    }

    // 6 circular LED lens pods arranged like a crisp flower ring (part 5)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const lx = Math.round(cx + Math.cos(a) * 26.4);
      const ly = Math.round(cy + Math.sin(a) * 16.0);
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -11; dx <= 11; dx++) {
          const d = Math.hypot(dx / 9.5, dy / 7.4);
          if (d > 1.0) continue;
          let dens = 3.8;
          if (d >= 0.82) dens = 15.5;
          else if (d < 0.45 + glow * 0.40) dens = 0;
          else if (glow > 0.45) dens = 1.2;
          setPx(lx + dx, ly + dy, bd(lx + dx, ly + dy, dens), 5 + i);
        }
      }
    }

    // central sterile grab handle nub (part 12)
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 6.3) {
          setPx(cx + dx, cy + dy, bd(cx + dx, cy + dy, d > 4.9 ? 16 : (dx < 0 && dy < 0 ? 0 : 7.0)), 12);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return surgicallamp_mono;
},
function(){
const hospitalbed_mono = (() => {
  // 医療用電動ベッド 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function drawCaster(cx) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.4) continue;
        const dens = d > 4.2 ? 16 : (d < 2.0 ? 1 : (dx < 0 && dy < 0 ? 7 : 14));
        setPx(cx + dx, 129 + dy, bd(cx + dx, 129 + dy, dens), 1);
      }
    }
  }

  function buildBase() {
    ink.fill(0); part.fill(0);
    // caster wheels & under-bed motor frame (part 1)
    drawCaster(32);
    drawCaster(121);
    for (let y = 110; y <= 122; y++) {
      for (let x = 30; x <= 124; x++) {
        if (y >= 119 && x > 39 && x < 115) continue;
        setPx(x, y, bd(x, y, x < 37 || x > 117 ? 3.5 : 8.5), 1);
      }
    }
    // central hydraulic scissor support arm
    for (let y = 102; y <= 115; y++) {
      for (let x = 61; x <= 95; x++) setPx(x, y, bd(x, y, y < 106 ? 6.5 : 14.0), 1);
    }
    // left footboard upright white panel (part 2)
    for (let y = 80; y <= 113; y++) {
      for (let x = 17; x <= 26; x++) {
        setPx(x, y, bd(x, y, x <= 20 ? 0 : (x >= 25 ? 7.5 : 2.2)), 2);
      }
    }
    // right headboard upright white panel (part 3)
    for (let y = 67; y <= 113; y++) {
      for (let x = 128; x <= 137; x++) {
        setPx(x, y, bd(x, y, x <= 131 ? 0 : (x >= 136 ? 7.5 : 2.2)), 3);
      }
    }
    // static lower bed deck & left leg mattress section (part 4)
    for (let y = 91; y <= 100; y++) {
      for (let x = 26; x <= 128; x++) {
        setPx(x, y, bd(x, y, y <= 92 ? 0 : (y >= 98 ? 7.0 : 2.8)), 4);
      }
    }
    for (let y = 80; y <= 90; y++) {
      for (let x = 28; x <= 84; x++) {
        let dens = 4.6;
        if (y <= 82) dens = 1.0;
        else if (y >= 88) dens = 8.2;
        // folded white sheet cuff accent
        if (x >= 76 && x <= 83) dens = y <= 82 ? 0 : 1.4;
        setPx(x, y, bd(x, y, dens), 4);
      }
    }
    baseInk.set(ink);
    basePart.set(part);
  }

  buildBase();

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const raise = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const ang = raise * 0.74;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    ink.set(baseInk);
    part.set(basePart);

    // hinged right backrest section rotating upward around pivot (84.5, 89) (part 5)
    const pivX = 84.5, pivY = 89;
    for (let s = 0; s <= 43.3; s += 0.9) {
      for (let h = -10.8; h <= 0; h += 0.9) {
        const px = Math.round(pivX + s * ca + h * sa);
        const py = Math.round(pivY - s * sa + h * ca);
        if (px > 136 || py < 41) continue;
        let dens = h > -2.0 ? 7.8 : (h < -8.6 ? 1.0 : 4.6);
        if (s >= 28.2 && s <= 42.2 && h <= -4.3) dens = h < -8.6 ? 0 : 0.8; // white pillow
        setPx(px, py, bd(px, py, dens), 5);
      }
    }
    // plump top bump of pillow following rotation (part 6)
    for (let s = 30.3; s <= 41.2; s += 0.9) {
      for (let h = -17.3; h <= -10.8; h += 0.9) {
        if (Math.hypot((s - 35.7) / 6.1, (h + 11.9) / 6.1) > 1.0) continue;
        const px = Math.round(pivX + s * ca + h * sa);
        const py = Math.round(pivY - s * sa + h * ca);
        setPx(px, py, bd(px, py, h < -13.4 ? 0 : 1.5), 6);
      }
    }

    // crisp white side protective safety rail along front edge (part 7)
    for (let y = 73; y <= 76; y++) {
      for (let x = 39; x <= 95; x++) setPx(x, y, bd(x, y, y <= 74 ? 0 : 4.2), 7);
    }
    for (let y = 86; y <= 88; y++) {
      for (let x = 39; x <= 95; x++) setPx(x, y, bd(x, y, y === 86 ? 0 : 3.2), 7);
    }
    for (const rx of [41, 58, 76, 93]) {
      for (let y = 75; y <= 93; y++) {
        for (let dx = 0; dx <= 2; dx++) setPx(rx + dx, y, bd(rx + dx, y, dx === 0 ? 0 : 4.2), 7);
      }
    }

    flush();
    return canvas;
  };
})();
return hospitalbed_mono;
},
function(){
const pillorganizer_mono = (() => {
  // 週間お薬ケース 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function drawPill(cx, cy, lid) {
    for (let dy = -3; dy <= 4; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx / 4.8, dy / 3.9);
        if (d > 1.0) continue;
        setPx(cx + dx, cy + dy, d > 0.72 ? 2 : (dy < 0 ? 1 : bd(cx + dx, cy + dy, 3.0)), lid);
      }
    }
  }

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let lidOpen = 0;
    if (t < 8) lidOpen = t / 7;
    else if (t < 28) lidOpen = 1;
    else if (t < 36) lidOpen = 1 - (t - 28) / 7;
    ink.fill(0); part.fill(0);

    // clear translucent white 7-compartment organizer base body (part 1)
    for (let y = 82; y <= 119; y++) {
      for (let x = 15; x <= 141; x++) {
        if ((x === 15 || x === 141) && y >= 117) continue;
        let dens = y >= 112 ? 4.2 : 1.0;
        if (y <= 84 || x <= 17) dens = 0;
        if (x >= 139) dens = 7.2;
        const rel = x - 17;
        // translucent vertical dividers separating 7 bays
        if (rel > 0 && rel < 121 && (rel % 17 === 0 || rel % 17 === 1)) dens = 9.0;
        // subtle pill silhouettes peeking behind frosted front wall
        if (rel >= 0 && rel < 119 && (rel % 17 >= 5 && rel % 17 <= 12) && y >= 101 && y <= 110) dens = 0;
        setPx(x, y, bd(x, y, dens), 1);
      }
    }

    // 7 distinct toned compartment snap lids along top deck (no text)
    const lidTones = [7.8, 3.6, 5.8, 1.4, 4.6, 6.8, 9.8];
    for (let i = 0; i < 7; i++) {
      const bx = 18 + i * 17;
      if (i === 0 && lidOpen > 0.15) {
        // recessed open cavity showing 2 white round pill tablets
        for (let y = 63; y <= 81; y++) {
          for (let x = bx; x < bx + 17; x++) {
            const edge = y <= 65 || x <= bx + 1 || x >= bx + 15;
            setPx(x, y, edge ? 2 : bd(x, y, 11.5), 2);
          }
        }
        if (lidOpen > 0.3) {
          drawPill(bx + 6, 74, 3);
          drawPill(bx + 11, 69, 4);
        }
      } else {
        // closed snap lid with crisp top bevel & snap thumb lip
        for (let y = 63; y <= 81; y++) {
          for (let x = bx; x < bx + 17; x++) {
            let dens = lidTones[i];
            if (x === bx + 16) dens = 16;
            else if (y <= 64) dens = 0;
            else if (y === 65 && x >= bx + 2 && x <= bx + 12) dens = 1.0;
            else if (y >= 80) dens = 16;
            else if (y >= 77 && y <= 79 && x >= bx + 3 && x <= bx + 13) dens = 2.0; // snap lip tab
            setPx(x, y, bd(x, y, dens), 2 + i);
          }
        }
      }
    }

    // animated leftmost hinged snap lid flipping upward (part 10)
    if (lidOpen > 0.15) {
      const lidH = Math.max(6, Math.round(lidOpen * 28));
      const lidTop = 61 - lidH;
      for (let y = lidTop; y <= 61; y++) {
        for (let x = 18; x <= 34; x++) {
          let dens = 7.8;
          if (y <= lidTop + 2 || x <= 19) dens = 1.2;
          if (x >= 33) dens = 12.5;
          setPx(x, y, bd(x, y, dens), 10);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return pillorganizer_mono;
},
function(){
const dentalchair_mono = (() => {
  // 歯科診療チェア 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = x | 0, iy = y | 0;
    if (ix < 4 || ix >= S - 4 || iy < 4 || iy >= S - 4) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  function drawTube(x0, y0, x1, y1, r, dLo, dHi, lid) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    const ri = Math.ceil(r) + 1;
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k;
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (Math.hypot(dx, dy) <= r) {
            const px = Math.round(cx + dx), py = Math.round(cy + dy);
            setPx(px, py, bd(px, py, dx + dy < 0 ? dHi : dLo), lid);
          }
        }
      }
    }
  }

  function buildBase() {
    ink.fill(0); part.fill(0);
    // vertical white pedestal & overhead dental lamp arm (part 1)
    drawTube(97.5, 126, 97.5, 48, 3.9, 4.2, 0, 1);
    drawTube(97.5, 48, 123.5, 28, 3.2, 4.2, 0, 1);
    // dental overhead lamp head pointing downward-left (part 2)
    for (let dy = -9; dy <= 7; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        if (Math.hypot(dx / 10.8, dy / 7.4) <= 1.0) {
          const dens = (dy >= 4 && dx < 4) ? 0 : (dy < -2 ? 0.4 : 4.2);
          setPx(123 + dx, 30 + dy, bd(123 + dx, 30 + dy, dens), 2);
        }
      }
    }
    // small white side cuspidor / rinse bowl unit (part 3)
    for (let y = 69; y <= 100; y++) {
      for (let x = 95; x <= 123; x++) {
        setPx(x, y, bd(x, y, y < 74 ? 0 : (x > 117 ? 6.5 : 2.0)), 3);
      }
    }
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        if (Math.hypot(dx / 10.8, dy / 4.8) <= 1.0) {
          setPx(113 + dx, 67 + dy, bd(113 + dx, 67 + dy, dy < 0 ? 5.5 : 0.4), 3);
        }
      }
    }
    // sturdy white hydraulic base floor plate & lift pillar (part 4)
    for (let y = 119; y <= 135; y++) {
      for (let x = 48; x <= 104; x++) {
        if ((x === 48 || x === 104) && y >= 133) continue;
        setPx(x, y, bd(x, y, y <= 121 ? 0 : (y >= 130 ? 7.0 : 3.2)), 4);
      }
    }
    for (let y = 97; y <= 119; y++) {
      for (let x = 61; x <= 87; x++) setPx(x, y, bd(x, y, x < 67 ? 1.5 : 6.8), 4);
    }
    // right-facing cushioned seat pan & angled leg rest (part 5)
    drawTube(58.5, 91, 95, 89, 7.8, 7.5, 2.0, 5);
    drawTube(95, 89, 128, 106, 6.7, 7.5, 2.0, 5);
    drawTube(56, 97.5, 95, 95.3, 3.2, 5.5, 0.8, 5);
    baseInk.set(ink);
    basePart.set(part);
  }

  buildBase();

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const recline = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const backAng = 0.25 + recline * 0.65;
    ink.set(baseInk);
    part.set(basePart);

    // articulated cushioned backrest pivoting smoothly around (58.5, 91) (part 6)
    const px = 58.5, py = 91;
    const sa = Math.sin(backAng), ca = Math.cos(backAng);
    for (let s = 0; s <= 50; s += 0.9) {
      for (let w = -7.8; w <= 7.8; w += 0.9) {
        const bx = Math.round(px - s * sa + w * ca);
        const by = Math.round(py - s * ca - w * sa);
        if (bx < 16 || by < 28) continue;
        let dens = 4.6;
        if (w < -3.9) dens = 1.5; // white outer molded back shell
        else if (w > 3.9) dens = 1.6;
        else if (w < 0.4) dens = 7.6;
        setPx(bx, by, bd(bx, by, dens), 6);
      }
    }
    // contoured headrest cushion atop backrest (part 7)
    const hx = px - 52 * sa, hy = py - 52 * ca;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if (Math.hypot(dx, dy) <= 6.9) {
          setPx(Math.round(hx + dx), Math.round(hy + dy), bd(Math.round(hx + dx), Math.round(hy + dy), dx + dy < 0 ? 1.5 : 8.2), 7);
        }
      }
    }

    // sturdy white armrest attached to seat edge + dark pivot hub (part 8)
    for (let y = 84; y <= 94; y++) {
      for (let dx = 0; dx <= 3; dx++) {
        setPx(65 + dx, y, bd(65 + dx, y, dx === 0 ? 0.5 : 5.5), 8);
        setPx(87 + dx, y, bd(87 + dx, y, dx === 0 ? 0.5 : 5.5), 8);
      }
    }
    drawTube(63, 82, 89, 82, 2.6, 4.5, 0, 8);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.3) setPx(59 + dx, 91 + dy, 2, 8);
      }
    }

    flush();
    return canvas;
  };
})();
return dentalchair_mono;
}
]);
