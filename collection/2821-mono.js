window.pixelBatch("2821-mono",[
function(){
const sweatpants_mono = (() => {
  // スウェットパンツ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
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
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 112 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const cordSway = Math.sin(ph) * 5.6;
    const kneeShift = Math.sin(ph - 0.9) * 2.5;
    const cx = 78;
    grid.fill(0);

    // 1. Gathered elastic waistband
    for (let y = 19; y <= 35; y++) {
      const hw = 30.2 + (y - 19) * 0.14;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        if (y === 35) { px(x, y, 2); continue; }
        const gath = Math.sin(dx * 0.85);
        if (gath < -0.78) { px(x, y, 2); continue; }
        let d = 3.2 + (dx / hw) * 2.6 - gath * 1.4;
        px(x, y, bith(x, y, clamp(d, 0, 12.2)));
      }
    }

    // 2. Hip block & relaxed jogger legs
    for (let y = 35; y <= 135; y++) {
      if (y <= 59) {
        const hw = 32.6 + (y - 35) * 0.11;
        const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx;
          if (y >= 52 && Math.abs(dx) < 1.6) { px(x, y, 2); continue; }
          // Slanted side pockets
          if (y >= 37 && y <= 52 && Math.abs(Math.abs(dx) - (hw - 2.0 - (y - 37) * 0.95)) < 1.5) {
            px(x, y, 2); continue;
          }
          // Subtle heather gray fleece grain
          const fleck = (((x * 3 + y * 5) & 7) === 0) ? 1.8 : 0;
          let d = 2.8 + (dx / hw) * 2.6 + fleck;
          px(x, y, bith(x, y, clamp(d, 0, 11.8)));
        }
      } else {
        const u = (y - 59) / 76;
        for (const side of [-1, 1]) {
          const legCx = cx + side * (18.8 - u * 2.0) + (u > 0.25 && u < 0.65 ? kneeShift * 0.42 : 0);
          const puff = u > 0.78 && u < 0.9 ? Math.sin(((u - 0.78) / 0.12) * Math.PI) * 3.2 : 0;
          const hw = 16.2 - u * 4.8 + puff;
          const x0 = Math.round(legCx - hw), x1 = Math.round(legCx + hw);
          for (let x = x0; x <= x1; x++) {
            const lx = (x - legCx) / hw;
            if (x === x0 || x === x1) { px(x, y, 2); continue; }
            if (y >= 123) {
              if (y === 123) { px(x, y, 2); continue; }
              const rib = Math.sin((x - legCx) * 0.8);
              px(x, y, rib < -0.7 ? 2 : bith(x, y, clamp(4.2 + lx * 2.8 - rib * 1.8, 0, 12.6)));
              continue;
            }
            const fleck = (((x * 3 + y * 7) & 7) === 0) ? 1.8 : 0;
            let d = 2.8 + lx * 2.4 + (side === 1 ? 1.2 : 0) + fleck;
            // Moving soft knee crease folds
            const ky = 89 + kneeShift;
            if (Math.abs(y - ky) < 1.8 && Math.abs(lx - side * 0.1) < 0.52) d = 12.2;
            else if (Math.abs(y - (ky - 4.8)) < 1.6 && Math.abs(lx) < 0.44) d = 0.2;
            else if (Math.abs(y - (ky + 6.5)) < 1.6 && Math.abs(lx + side * 0.15) < 0.38) d = 7.4;
            px(x, y, bith(x, y, clamp(d, 0, 12.6)));
          }
        }
      }
    }

    // 3. White waist drawstring knot & swaying ends
    for (const side of [-1, 1]) {
      px(cx + side * 5, 28, 2); px(cx + side * 6, 28, 2);
      px(cx + side * 5, 29, 2); px(cx + side * 6, 29, 2);
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 4) {
          px(cx + dx, 29 + dy, (Math.abs(dx) === 3 || Math.abs(dy) === 2) ? 2 : 1);
        }
      }
    }
    for (let j = 0; j < 29; j++) {
      const u = j / 28;
      const lx = cx - 3.5 - u * 5.6 + cordSway * Math.pow(u, 1.3);
      const rx = cx + 3.5 + u * 5.2 + cordSway * Math.pow(u, 1.3) * 1.1;
      for (let w = -2; w <= 2; w++) {
        px(lx + w, 30 + j, (Math.abs(w) === 2 || j === 28) ? 2 : 1);
        if (j < 25) px(rx + w, 30 + j, (Math.abs(w) === 2 || j === 24) ? 2 : 1);
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sweatpants_mono;
},
function(){
const chino_mono = (() => {
  // チノパン　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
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
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 112 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const swayR = Math.sin(ph) * 4.8;
    const lightShift = Math.sin(ph) * 3.0;
    const cx = 78;
    grid.fill(0);

    // 1. Clean waistband with empty belt loops (no belt)
    for (let y = 19; y <= 33; y++) {
      const hw = 30.2 + (y - 19) * 0.12;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        if (y === 33) { px(x, y, 2); continue; }
        const isLoop = Math.abs(Math.abs(dx) - 16.0) < 2.2 || Math.abs(Math.abs(dx) - 27.0) < 2.0;
        if (isLoop && y >= 20 && y <= 32) {
          const edge = Math.abs(Math.abs(dx) - 16.0) > 1.3 && Math.abs(Math.abs(dx) - 27.0) > 1.2;
          px(x, y, edge ? 2 : bith(x, y, dx > 10 ? 2.4 : 0.6));
          continue;
        }
        px(x, y, bith(x, y, clamp(3.6 + (dx / hw) * 3.0, 0, 12.2)));
      }
    }
    // Single waist button
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.5) px(cx + dx, 26 + dy, (dx === -1 && dy === -1) ? 1 : 2);
      }
    }

    // 2. Hip section with angled slash pockets & J-fly stitch
    for (let y = 33; y <= 59; y++) {
      const hw = 32.0 + (y - 33) * 0.04;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        if (Math.abs(dx) < 1.1 && y <= 52) { px(x, y, 2); continue; }
        if (dx > 1 && dx < 5.5 && y <= 52 && Math.abs(y - 51) < 1.5) { px(x, y, 2); continue; }
        if (dx > 4 && dx < 6 && y <= 51 && y > 35 && (y % 4 < 2)) { px(x, y, 2); continue; }
        if (y <= 52 && Math.abs(Math.abs(dx) - (hw - 2.0 - (y - 33) * 0.9)) < 1.4) {
          px(x, y, 2); continue;
        }
        let d = 3.6 + (dx / hw) * 3.0;
        if (((x + y) & 3) === 0 && d > 4.2) d += 1.2;
        px(x, y, bith(x, y, clamp(d, 0, 12.8)));
      }
    }

    // 3. Straight tailored chino legs with sharp pressed center creases
    for (let y = 59; y <= 137; y++) {
      const u = (y - 59) / 78;
      for (const side of [-1, 1]) {
        const sh = side === 1 ? swayR * Math.pow(u, 1.45) : 0;
        const legCx = cx + side * 17.8 + sh;
        const hw = 14.8 - u * 2.0;
        const x0 = Math.round(legCx - hw), x1 = Math.round(legCx + hw);
        for (let x = x0; x <= x1; x++) {
          const lx = (x - legCx) / hw;
          if (x === x0 || x === x1) { px(x, y, 2); continue; }
          if (y === 131 || y === 132) { px(x, y, 2); continue; }
          const creasePos = side === 1 ? lightShift * 0.03 : 0;
          const dc = Math.abs(lx - creasePos);
          let d = 3.8 + lx * 2.8 + (side === 1 ? 1.4 : 0);
          if (dc < 0.14) d = side === -1 ? 0.0 : 0.7; // crisp pressed highlight ridge
          else if (dc < 0.24 && lx > creasePos) d += 2.8;
          if (y >= 133) d += 1.8;
          if (((x + y) & 3) === 0 && d > 5.0) d += 1.2;
          px(x, y, bith(x, y, clamp(d, 0, 13.0)));
        }
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chino_mono;
},
function(){
const kneesocks_mono = (() => {
  // ハイソックス　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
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
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 116 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const cuffStretch = Math.sin(ph * 2) * 2.5;
    const footSwing = Math.sin(ph) * 4.8;
    grid.fill(0);

    // 1. Hollow dark opening ellipse at top
    const cuffW = 22.0 + cuffStretch;
    for (let x = Math.round(57 - cuffW); x <= Math.round(57 + cuffW); x++) {
      if (Math.abs(x - 57) < cuffW - 2) {
        px(x, 22, 2); px(x, 23, 2); px(x, 24, bith(x, 24, 12.6)); px(x, 25, bith(x, 25, 10.6));
      }
    }

    // 2. Long vertical sock leg with ribbed cuff & TWO bold red stripes
    for (let y = 24; y <= 113; y++) {
      const u = (y - 24) / 89;
      const legCx = 57 + (u > 0.6 ? footSwing * Math.pow((u - 0.6) / 0.4, 1.5) * 0.55 : 0);
      const hw = y < 52 ? 22.0 + cuffStretch * Math.max(0, 1 - (y - 24) / 28) : 20.2 - (u - 0.3) * 3.0;
      const x0 = Math.round(legCx - hw), x1 = Math.round(legCx + hw);
      for (let x = x0; x <= x1; x++) {
        const lx = (x - legCx) / hw;
        const rib = Math.sin((x - legCx) * 0.72);
        const s1 = y >= 34 && y <= 40;
        const s2 = y >= 45 && y <= 51;
        if (s1 || s2) {
          if (y === 34 || y === 40 || y === 45 || y === 51) { px(x, y, 2); continue; }
          px(x, y, bith(x, y, clamp(7.2 + lx * 3.0 - (rib < -0.5 ? -1.4 : 0), 0, 13.8)));
          continue;
        }
        if (y < 55) {
          if (rib < -0.75) { px(x, y, 2); continue; }
          px(x, y, bith(x, y, clamp(1.0 + lx * 2.4 - rib * 1.4, 0, 9.8)));
        } else {
          let d = 0.6 + (lx + 1) * 1.1;
          if (lx > 0.52) d += 3.2;
          else if (lx < -0.35) d = 0.0;
          if (rib < -0.82 && (((x + y) & 3) === 0)) d += 2.2;
          px(x, y, bith(x, y, clamp(d, 0, 11.2)));
        }
      }
    }

    // 3. Sculpted heel pocket & rounded foot pointing RIGHT
    for (let y = 96; y <= 132; y++) {
      const u = (y - 96) / 36;
      const sw = footSwing * 0.85;
      const xL = 39 + (y < 110 ? 2 : (y > 123 ? (y - 123) * 3.2 : 0)) + sw * 0.45;
      const xR = 73 + Math.pow(u, 0.45) * 47 + sw;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        if (y === 132 && (x < 50 + sw * 0.45 || x > xR - 9)) continue;
        if (y < 106 && x > 73 + (y - 96) * 3.8 + sw) continue;
        const heelArc = (y >= 106 && x < 54 + sw * 0.45 && Math.hypot(x - (40 + sw * 0.45), y - 126) < 16.5);
        const toeArc = (x > xR - 14 && y > 106);
        let d = 0.8 + (y > 123 ? 3.4 : (y > 116 ? 1.8 : 0));
        if (heelArc || toeArc) {
          d = y > 124 ? 5.8 : 3.2;
          if (Math.abs(Math.hypot(x - (40 + sw * 0.45), y - 126) - 16.0) < 1.2 && heelArc) {
            px(x, y, 2); continue;
          }
          if (Math.abs(x - (xR - 14)) < 1.2 && toeArc) { px(x, y, 2); continue; }
        }
        px(x, y, bith(x, y, clamp(d, 0, 12.0)));
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kneesocks_mono;
},
function(){
const loafers_mono = (() => {
  // ローファー　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const temp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline(src) {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (src[i]) { out[i] = src[i]; continue; }
        let hit = false;
        const rad = y > 108 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && src[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const toeLift = Math.max(0, Math.sin(ph)) * 0.085;
    const shineX = 92 + ((t / N) * 140) % 140 - 40;
    grid.fill(0);
    temp.fill(0);

    // 1. Glossy espresso penny loafer upper facing right
    for (let y = 51; y <= 106; y++) {
      let xL = 20, xR = 132;
      if (y < 68) {
        const u = (y - 51) / 17;
        xL = 22 + (1 - u) * 2.5;
        xR = 68 + u * 18.5;
      } else if (y < 82) {
        const u = (y - 68) / 14;
        xL = 20;
        xR = 86.5 + u * 27.5;
      } else {
        const u = (y - 82) / 24;
        xL = 20 + (u > 0.7 ? (u - 0.7) * 10 : 0);
        xR = 114 + Math.sin(u * Math.PI * 0.65) * 21.0;
      }
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        if (y < 66 && x > 31 && x < 71 && y < 52 + Math.sin(((x - 31) / 40) * Math.PI) * 14.0) continue;
        if (y < 71 && x > 29 && x < 69 && y < 57 + Math.sin(((x - 29) / 40) * Math.PI) * 13.5) {
          px(x, y, bith(x, y, 13.5)); continue;
        }
        let d = 9.0 + (y > 94 ? 2.6 : 0) + (x < 31 || x > 128 ? 2.2 : 0);
        if (y < 82 && x > 62 && x < 102) d = 6.8;
        if (((x - y) & 3) === 0 && d > 6.8) d += 1.6;
        // Raised moccasin apron seam on toe
        if (x >= 87 && x <= 124 && y >= 76 && y <= 88) {
          if (Math.abs((y - 83) - (x - 91) * 0.14) < 1.3) { px(x, y, 2); continue; }
          if (y < 82) d = 4.6;
        }
        // Gliding bold white gloss streak
        const diag = x + (y - 76) * 0.9;
        const dist = Math.abs(diag - shineX);
        if (shineX < 152 && dist < 8.4 && x > 54 && y < 101) {
          px(x, y, dist < 4.5 ? 1 : bith(x, y, 2.0)); continue;
        }
        px(x, y, bith(x, y, clamp(d, 0, 14.0)));
      }
    }

    // 2. Classic penny-loafer saddle strap across instep
    for (let y = 66; y <= 94; y++) {
      const k = (y - 66) / 28;
      const sx = 71 + k * 5.8;
      for (let w = -6; w <= 6; w++) {
        if (Math.abs(w) === 6 || y === 94) { px(sx + w, y, 2); continue; }
        if (y >= 73 && y <= 82 && Math.abs(w) + Math.abs(y - 77.5) * 0.45 <= 2.4) {
          px(sx + w, y, 2); continue;
        }
        px(sx + w, y, bith(sx + w, y, w < -1 ? 3.2 : (w > 2 ? 9.8 : 6.4)));
      }
    }

    // 3. Low welt sole & compact heel block
    for (let y = 103; y <= 116; y++) {
      if (y <= 116) {
        for (let x = 20; x <= 52; x++) {
          if (y === 103 || y === 116) px(x, y, 2);
          else px(x, y, bith(x, y, y <= 106 ? (x % 4 < 2 ? 4.0 : 12.0) : 13.4));
        }
      }
      if (y <= 111) {
        for (let x = 52; x <= 134; x++) {
          if (y === 103 || y === 111) px(x, y, 2);
          else px(x, y, bith(x, y, y <= 106 ? (x % 4 < 2 ? 4.0 : 12.0) : 13.2));
        }
      }
    }

    const px0 = 36, py0 = 114;
    const cos = Math.cos(-toeLift), sin = Math.sin(-toeLift);
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        const rx = x - px0, ry = y - py0;
        const sx = Math.round(rx * cos + ry * sin + px0);
        const sy = Math.round(-rx * sin + ry * cos + py0);
        if (sx >= 0 && sx < S && sy >= 0 && sy < S) {
          const v = grid[sy * S + sx];
          if (v) temp[y * S + x] = v;
        }
      }
    }

    applyOutline(temp);
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return loafers_mono;
},
function(){
const heelshoe_mono = (() => {
  // ハイヒール　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const temp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline(src) {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (src[i]) { out[i] = src[i]; continue; }
        let hit = false;
        const rad = y > 114 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && src[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.085;
    const shineX = 92 + ((t / N) * 145) % 145 - 38;
    grid.fill(0);
    temp.fill(0);

    // 1. Tall slender stiletto heel on left
    for (let y = 69; y <= 128; y++) {
      const u = (y - 69) / 59;
      const hw = 6.2 - u * 3.2;
      const hx = 37.5 - u * 2.1;
      for (let x = Math.round(hx - hw); x <= Math.round(hx + hw); x++) {
        if (y >= 123) { px(x, y, 2); continue; }
        const lx = (x - hx) / hw;
        px(x, y, bith(x, y, lx > 0.25 ? 10.6 : (lx < -0.35 ? 2.4 : 6.6)));
      }
    }

    // 2. Arched glossy patent high heel upper & sharp pointed toe
    for (let x = 22; x <= 133; x++) {
      const u = (x - 22) / 111;
      let topY, botY;
      if (u < 0.25) topY = 35 + Math.pow(u / 0.25, 1.4) * 33;
      else if (u < 0.65) topY = 68 + Math.sin(((u - 0.25) / 0.4) * Math.PI * 0.72) * 36;
      else topY = 101 + Math.pow((u - 0.65) / 0.35, 1.3) * 20;

      if (u < 0.18) botY = 69 + (u / 0.18) * 3.5;
      else if (u < 0.62) botY = 72.5 + Math.sin(((u - 0.18) / 0.44) * Math.PI * 0.5) * 53.5;
      else botY = 126.0 - (u - 0.62) * 6.8;

      // Pale beige curved inner insole rim behind low side cut
      if (u >= 0.08 && u <= 0.66) {
        const innerTop = 40 + Math.pow(u / 0.66, 0.9) * 57;
        for (let y = Math.round(innerTop); y <= Math.round(topY + 2); y++) {
          if (y >= 35 && y < botY) {
            px(x, y, (y <= innerTop + 1.5 || y >= topY) ? 2 : bith(x, y, y > innerTop + 7 ? 3.8 : 1.0));
          }
        }
      }

      for (let y = Math.round(topY); y <= Math.round(botY); y++) {
        const ny = (y - topY) / Math.max(1, botY - topY);
        if (y >= botY - 2.6 && u > 0.2) { px(x, y, 2); continue; }
        const diag = x + y * 0.65;
        if (shineX < 165 && Math.abs(diag - shineX) < 8.2 && ny < 0.65) {
          px(x, y, Math.abs(diag - shineX) < 4.4 ? 1 : bith(x, y, 2.0));
          continue;
        }
        let d = 7.4 + ny * 3.2;
        if (x < 32 || ny > 0.72) d += 2.6;
        else if (ny < 0.26) d = 3.0;
        if (((x - y) & 3) === 0 && d > 7.5) d += 1.5;
        px(x, y, bith(x, y, clamp(d, 0, 14.0)));
      }
    }

    const px0 = 36, py0 = 126;
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        const rx = x - px0, ry = y - py0;
        const sx = Math.round(rx * cos + ry * sin + px0);
        const sy = Math.round(-rx * sin + ry * cos + py0);
        if (sx >= 0 && sx < S && sy >= 0 && sy < S) {
          const v = grid[sy * S + sx];
          if (v) temp[y * S + x] = v;
        }
      }
    }

    applyOutline(temp);
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return heelshoe_mono;
},
function(){
const geta_mono = (() => {
  // 下駄　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const grid = new Uint8Array(S * S);
  const temp = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(x, y, v) {
    const xi = x | 0, yi = y | 0;
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline(src) {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (src[i]) { out[i] = src[i]; continue; }
        let hit = false;
        const rad = y > 106 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && src[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = -(Math.sin(ph) * 0.5 + 0.5) * 0.085;
    const strapBounce = Math.sin(ph) * 3.2;
    grid.fill(0);
    temp.fill(0);

    // 1. Two low kiri wooden teeth (ha)
    for (const tx of [45, 95]) {
      for (let y = 90; y <= 122; y++) {
        for (let x = tx; x <= tx + 15; x++) {
          if (x === tx || x === tx + 15 || y === 122) { px(x, y, 2); continue; }
          const grain = ((y + Math.round(Math.sin(x * 0.35) * 1.5)) % 7 === 0);
          let d = 5.4 + (x >= tx + 9 ? 3.2 : 0) + (y >= 116 ? 2.4 : 0);
          if (y <= 94) d = 10.6; // cast shadow beneath platform
          if (grain) d += 3.2;
          px(x, y, bith(x, y, clamp(d, 0, 14.0)));
        }
      }
    }

    // 2. Angled paulownia wood deck top surface with engraved wood grain
    for (let y = 61; y <= 76; y++) {
      const k = (y - 61) / 15;
      const xL = 24 - k * 4.5;
      const xR = 124 + k * 6.0;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        if (y === 61) { px(x, y, 1); continue; }
        const grain = ((x + Math.round(Math.sin(x * 0.14 + y * 0.25) * 5)) % 12 === 0);
        px(x, y, grain ? bith(x, y, 6.2) : bith(x, y, 1.4));
      }
    }
    // Front thick deck edge
    for (let y = 76; y <= 92; y++) {
      for (let x = 20; x <= 132; x++) {
        if (y === 76 || y === 92 || x === 20 || x === 132) { px(x, y, 2); continue; }
        const grain = (y === 82 || y === 87) && ((x + y) % 5 !== 0);
        let d = 3.8 + (x > 102 ? 3.8 : (x > 68 ? 1.8 : 0)) + (y >= 89 ? 2.4 : 0);
        if (grain) d += 3.8;
        px(x, y, bith(x, y, clamp(d, 0, 13.8)));
      }
    }

    // 3. Arched crimson cloth hanao thong strap + toe knot (maetsubo)
    for (let i = 0; i <= 42; i++) {
      const u = i / 42;
      const sx = 55 + u * 54;
      const sy = 67 - Math.sin(u * Math.PI) * (22 + strapBounce * 0.6);
      for (let w = -4.5; w <= 4.5; w += 0.9) {
        px(sx, sy + w, Math.abs(w) > 3.3 ? 2 : bith(sx | 0, (sy + w) | 0, w > 1.2 ? 9.6 : 6.4));
      }
    }
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const sx = 47 + u * 64;
      const sy = 71 - Math.sin(u * Math.PI) * (24.5 + strapBounce);
      for (let w = -5.4; w <= 5.4; w += 0.85) {
        const edge = Math.abs(w) > 4.1;
        px(sx, sy + w, edge ? 2 : bith(sx | 0, (sy + w) | 0, w < -1.8 ? 2.2 : (w > 1.8 ? 8.8 : 5.4)));
      }
    }
    // Front toe knot post (maetsubo)
    const kx = 111, ky = Math.round(67 - strapBounce * 0.4);
    for (let dy = -5; dy <= 10; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const m = Math.abs(dx) + Math.abs(dy - 2);
        if (m <= 8.5) px(kx + dx, ky + dy, m > 6.8 ? 2 : bith(kx + dx, ky + dy, (dx < 0 && dy < 2) ? 1.8 : 7.0));
      }
    }

    const px0 = 52, py0 = 122;
    const cos = Math.cos(tilt), sin = Math.sin(tilt);
    for (let y = 4; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        const rx = x - px0, ry = y - py0;
        const sx = Math.round(rx * cos + ry * sin + px0);
        const sy = Math.round(-rx * sin + ry * cos + py0);
        if (sx >= 0 && sx < S && sy >= 0 && sy < S) {
          const v = grid[sy * S + sx];
          if (v) temp[y * S + x] = v;
        }
      }
    }

    applyOutline(temp);
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return geta_mono;
},
function(){
const buckethat_mono = (() => {
  // バケットハット　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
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
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 106 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const cx = 78;
    grid.fill(0);

    // 1. Flat-topped tapered khaki crown
    for (let y = 32; y <= 82; y++) {
      const u = (y - 32) / 50;
      const hw = 35.5 + u * 6.0;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        const nx = dx / hw;
        const curve = Math.round(nx * nx * 6.0);
        const py = y + curve;
        if (y <= 34) { px(x, py, bith(x, py, nx < 0.25 ? 0.6 : 2.8)); continue; }
        if (y >= 40 && y <= 41) { px(x, py, ((x & 3) < 2) ? 2 : bith(x, py, 3.0)); continue; }
        if (y >= 74 && y <= 76) { px(x, py, 2); continue; }
        let d = 4.6 + nx * 3.4;
        if (nx < -0.35 && y < 68) d -= 2.0;
        if (((x + y) & 3) === 0 && d > 4.2) d += 1.4;
        px(x, py, bith(x, py, clamp(d, 0, 13.5)));
      }
    }

    // 2. Dark underside curve glimpsed beneath front drooping brim
    for (let x = cx - 54; x <= cx + 54; x++) {
      const nx = (x - cx) / 54;
      const wave = Math.sin(ph - nx * 4.2) * 3.4;
      const wy = Math.round(108 + (1 - nx * nx) * 10.0 + wave);
      for (let y = 94; y <= wy; y++) {
        px(x, y, bith(x, y, Math.abs(nx) < 0.56 && y > 102 ? 13.8 : 10.6));
      }
    }

    // 3. Downward-spreading brim with concentric stitched rings rippling left->right
    for (let y = 76; y <= 118; y++) {
      const u = (y - 76) / 42;
      const hw = 41.5 + Math.pow(u, 0.85) * 23.0;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const dx = x - cx;
        const nx = dx / hw;
        const wave = Math.sin(ph - nx * 4.0) * 3.6 * Math.pow(u, 1.3);
        const drop = Math.round((1 - nx * nx) * (10.0 * u) + wave);
        const py = y + drop;
        if (py > 123 || py < 74) continue;
        const isStitch = (y === 85 || y === 92 || y === 99 || y === 106 || y === 112);
        if (isStitch && ((x & 3) < 2)) { px(x, py, 2); continue; }
        if (y >= 116) { px(x, py, nx > 0.3 ? 2 : 1); continue; }
        let d = 4.6 + nx * 3.4 + (nx > 0.55 ? 2.2 : 0);
        if (nx < -0.3) d -= 1.8;
        if (((x + py) & 3) === 0 && d > 4.5) d += 1.4;
        px(x, py, bith(x, py, clamp(d, 0, 13.8)));
      }
    }

    // Metal ventilation eyelets on crown sides
    for (const side of [-1, 1]) {
      const ex = cx + side * 24, ey = 58;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const dd = Math.hypot(dx, dy);
          if (dd <= 3.1) px(ex + dx, ey + dy, dd < 1.5 ? 2 : 1);
        }
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return buckethat_mono;
},
function(){
const sunvisor_mono = (() => {
  // サンバイザー　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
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
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 106 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 4.0);
    const shineX = 72 + ((t / N) * 110) % 110 - 30;
    grid.fill(0);

    // 1. Back rim of open-top white headband
    for (let x = 26; x <= 100; x++) {
      const nx = (x - 63) / 37;
      const yTop = 43 + Math.round(nx * nx * 11.0) + bob;
      for (let y = yTop; y <= yTop + 14; y++) {
        px(x, y, (y === yTop || y === yTop + 14) ? 2 : bith(x, y, x < 48 ? 3.2 : 6.2));
      }
    }

    // 2. Smooth 3/4 right-facing white headband with blue trim stripe
    for (let a = 15; a <= 185; a += 0.65) {
      const rad = (a * Math.PI) / 180;
      const bx = 63 + Math.cos(rad) * 40.0;
      const by = 63 + Math.sin(rad) * 19.0 + bob;
      for (let h = -7; h <= 12; h++) {
        if (h === -7 || h === 12) { px(bx, by + h, 2); continue; }
        if (h >= 3 && h <= 6) {
          const gl = Math.abs(bx - shineX) < 10.5;
          px(bx, by + h, gl ? 1 : bith(bx | 0, (by + h) | 0, a < 65 ? 11.4 : 9.0));
          continue;
        }
        let d = 0.8 + (a < 85 ? 2.6 : 0) + (h > 6 ? 2.2 : 0);
        if (a > 125 && h < 2) d = 0.0;
        px(bx, by + h, bith(bx | 0, (by + h) | 0, clamp(d, 0, 12.0)));
      }
    }

    // 3. Long projecting curved visor bill facing right-forward with cobalt-blue trim
    for (let dy = -2; dy <= 39; dy++) {
      const u = dy / 39;
      const xL = 41 + Math.pow(Math.max(0, u), 0.85) * 34.0;
      const xR = 97 + Math.sin(Math.max(0, u) * Math.PI * 0.78) * 38.0;
      const yRow = 70 + dy + bob;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        const nx = (x - xL) / Math.max(1, xR - xL);
        const nearRight = (xR - x) < 5.4;
        const nearLead = dy >= 31;
        if (nearRight || nearLead) {
          if (Math.abs(xR - x - 5.4) < 1.2 || dy === 31) { px(x, yRow, 2); continue; }
          if (dy >= 36) { px(x, yRow, bith(x, yRow, 12.2)); continue; }
          const gl = Math.abs(x - shineX) < 11.5;
          px(x, yRow, gl ? 1 : bith(x, yRow, nx > 0.72 ? 10.8 : 8.6));
        } else {
          if (Math.abs(x - shineX) < 7.5) { px(x, yRow, 1); continue; }
          let d = 0.6 + (nx > 0.72 ? 3.2 : (dy <= 1 ? 2.6 : 0));
          if (nx < 0.35 && dy < 24) d = 0.0;
          px(x, yRow, bith(x, yRow, clamp(d, 0, 10.5)));
        }
      }
    }
    // Front-left blue binding edge
    for (let i = 0; i <= 34; i++) {
      const u = i / 34;
      const bx = 41 + Math.pow(u, 0.85) * 34.0;
      const by = 70 + u * 39 + bob;
      for (let w = 0; w <= 4; w++) {
        px(bx + w, by, (w === 0 || w === 4) ? 2 : (Math.abs(bx - shineX) < 11 ? 1 : bith((bx + w) | 0, by | 0, 7.6)));
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sunvisor_mono;
},
function(){
const earmuffs_mono = (() => {
  // イヤーマフ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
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
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 106 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const squeeze = (Math.sin(ph) * 0.5 + 0.5) * 5.2;
    const bounce = Math.sin(ph) * 1.9;
    const cx = 78;
    grid.fill(0);

    // 1. Slender pastel pink arched headband
    const archRx = 47.5 - squeeze * 0.7;
    const archRy = 50.0 + squeeze * 0.35;
    for (let a = 180; a <= 360; a += 0.6) {
      const rad = (a * Math.PI) / 180;
      const bx = cx + Math.cos(rad) * archRx;
      const by = 80 + Math.sin(rad) * archRy;
      for (let th = -5.4; th <= 5.4; th += 0.85) {
        const xx = bx + Math.cos(rad) * th;
        const yy = by + Math.sin(rad) * th;
        let d = 3.8 + (th > 1.6 || a > 325 ? 3.2 : (th < -2.2 && a < 280 ? -3.0 : 0));
        px(xx, yy, bith(xx | 0, yy | 0, clamp(d, 0, 12.6)));
      }
    }

    // 2. Fluffy scalloped white faux-fur boa ear pads
    for (const side of [-1, 1]) {
      const pcx = cx + side * (42.0 - squeeze);
      const pcy = 95;
      const rx = 24.8 + bounce * 1.3;
      const ry = 29.6 - bounce * 1.1;
      // Pink swivel bracket
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          px(pcx + side * 14 + dx, pcy - 24 + dy, bith(pcx + side * 14 + dx, pcy - 24 + dy, dx > 1 ? 6.8 : 2.8));
        }
      }
      for (let dy = -36; dy <= 36; dy++) {
        for (let dx = -31; dx <= 31; dx++) {
          const ang = Math.atan2(dy, dx);
          const fluff = 1.0 + 0.082 * Math.sin(ang * 9 + side * ph);
          const dd = Math.hypot(dx / (rx * fluff), dy / (ry * fluff));
          if (dd > 1.0) continue;
          // Crisp engraved fluffy fur curls
          const tuft = Math.sin(dx * 0.55 + Math.cos(dy * 0.42) * 1.8) * Math.cos(dy * 0.55);
          let d = 0.6 + (dy > 14 ? 3.6 : (dy > 5 ? 1.6 : 0)) + (side === -1 && dx > 11 ? 2.4 : (side === 1 && dx > 12 ? 2.4 : 0));
          if (dd > 0.84) d += 2.6;
          if (side * dx < -16 && dd > 0.7) d += 3.2;
          if (tuft < -0.58 && dd < 0.88) d += 2.8;
          if (dx < -3 && dy < -5 && dd < 0.72) d = 0.0;
          px(pcx + dx, pcy + dy, bith(pcx + dx, pcy + dy, clamp(d, 0, 12.6)));
        }
      }
    }

    applyOutline();
    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return earmuffs_mono;
},
function(){
const bowtie_mono = (() => {
  // 蝶ネクタイ　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const BAYER = [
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
    if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) grid[yi * S + xi] = v;
  }
  function bith(x, y, dens) { return BAYER[y & 3][x & 3] < dens ? 2 : 1; }
  function applyOutline() {
    out.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (grid[i]) { out[i] = grid[i]; continue; }
        let hit = false;
        const rad = y > 92 ? 3 : 2;
        for (let dy = -rad; dy <= rad && !hit; dy++) {
          const rr = (y + dy) * S;
          for (let dx = -rad; dx <= rad; dx++) {
            if (dx * dx + dy * dy <= (rad + 0.35) * (rad + 0.35) && grid[rr + x + dx]) {
              hit = true; break;
            }
          }
        }
        if (hit) out[i] = 2;
      }
    }
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      out[cy * S + cx + i] = 2; out[(cy + i) * S + cx] = 2;
    }
    for (let i = -r; i <= r; i++) {
      out[cy * S + cx + i] = 1; out[(cy + i) * S + cx] = 1;
    }
    out[cy * S + cx] = 1;
  }

  return function(frame = 0) {
    const t = ((frame | 0) % N + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flap = Math.sin(ph) * 5.2;
    const cx = 78, cy = 78;
    grid.fill(0);

    // 1. Symmetrical red satin bow wings with crisp pleated folds & silk sheen
    for (const side of [-1, 1]) {
      const span = 53.0 + flap;
      for (let adx = 10; adx <= Math.round(span); adx++) {
        const u = (adx - 10) / Math.max(1, span - 10);
        const halfH = 10.2 + Math.pow(u, 0.72) * (25.5 + flap * 1.1);
        const cornerRound = u > 0.78 ? Math.pow((u - 0.78) / 0.22, 2.0) * 12.6 : 0;
        const maxH = halfH - cornerRound;
        for (let dy = -Math.round(maxH); dy <= Math.round(maxH); dy++) {
          const ny = dy / Math.max(1, maxH);
          const pleat1 = Math.abs(ny - 0.28) < 0.08 && u < 0.68;
          const pleat2 = Math.abs(ny + 0.34) < 0.07 && u < 0.68;
          const x = cx + side * adx, y = cy + dy;
          if (pleat1 || pleat2) { px(x, y, 2); continue; }
          let d = 6.2 + ny * 3.8 + (side === 1 && u > 0.72 ? 2.0 : 0);
          if (u < 0.16) d += 3.2; // deep shadow tucked into knot
          // Crisp satin silk sheen band across upper wing curve
          if (ny < -0.34 && ny > -0.68 && u > 0.18 && u < 0.84) d = 0.3;
          else if (ny < -0.05 && u > 0.15) d -= 2.0;
          if (d > 6.5 && (((x - y) & 3) === 0)) d += 1.4;
          px(x, y, bith(x, y, clamp(d, 0, 14.0)));
        }
      }
    }

    // 2. Pinched central satin knot band wrapping tightly
    for (let dy = -15; dy <= 15; dy++) {
      const ny = dy / 15;
      const hw = 11.2 - ny * ny * 1.8;
      for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
        if (Math.abs(dx) >= hw - 1.8 || Math.abs(dy) >= 14) { px(cx + dx, cy + dy, 2); continue; }
        let d = 6.2 + (dy / 15) * 3.8 + (dx / hw) * 2.4;
        if (dy < -3 && dy > -10 && dx < 3) d = 0.2;
        px(cx + dx, cy + dy, bith(cx + dx, cy + dy, clamp(d, 0, 13.8)));
      }
    }

    applyOutline();
    const sp = t % 24;
    if (sp >= 4 && sp <= 13) {
      sparkle(cx - 3, cy - 6, sp >= 7 && sp <= 10 ? 7 : 5);
    }

    for (let i = 0; i < S * S; i++) {
      data[i] = out[i] === 2 ? BLACK : out[i] === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bowtie_mono;
}
]);
