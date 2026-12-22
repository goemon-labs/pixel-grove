window.pixelBatch("3741-hi",[
function(){
const juicer_hi = (() => {
  // Slow Juicer 12fps / 32 frames
  const S = 164;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_RED  = [hex("#4b0b18"), hex("#781322"), hex("#a61d2e"), hex("#cf2a3c"), hex("#ea464c"), hex("#f86f6a"), hex("#ffa49c"), hex("#ffd4cc")];
  const R_BLK  = [hex("#11131e"), hex("#1d2133"), hex("#2e344e"), hex("#475072"), hex("#6a769c")];
  const R_GLAS = [hex("#4a8ab8"), hex("#7bb8df"), hex("#a8d6f0"), hex("#cdeafb"), hex("#e8f6ff"), hex("#ffffff")];
  const R_ORG  = [hex("#8c3e0e"), hex("#cc6a18"), hex("#f09424"), hex("#ffbc48"), hex("#ffe28c"), hex("#fff7d2")];
  const R_SLV  = [hex("#6a738c"), hex("#a2aecb"), hex("#dce4f4"), hex("#ffffff")];
  const OUT_D  = hex("#22101a");
  const OUT_M  = hex("#3d1c26");
  const OUT_L  = hex("#683238");
  const WHITE  = hex("#ffffff");

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // 1. Dark rubber base plinth under red tower (y:132..142)
  for (let y = 132; y <= 142; y++) for (let x = 31; x <= 88; x++) {
    if (y === 142 && (x < 34 || x > 85)) continue;
    setB(x, y, sampleRamp(R_BLK, y === 132 ? 0.56 : 0.30 - (x - 31) * 0.004, x, y, 0.28));
  }

  // 2. Tall glossy vivid red vertical slow-juicer body tower on left (x:34..84, y:36..134)
  for (let y = 36; y <= 134; y++) {
    const xL = Math.round(34 + (y < 49 ? (49 - y) * 0.42 : 0));
    const xR = 84;
    for (let x = xL; x <= xR; x++) {
      const u = (x - xL) / (xR - xL);
      const cyl = Math.sqrt(Math.max(0, 1 - ((u - 0.5) * 2) ** 2));
      const noise = (hash2(x, y) - 0.5) * 0.025;
      let v = 0.24 + cyl * 0.46 - (u - 0.30) * 0.32 + noise;
      if (u > 0.08 && u < 0.26 && y > 48 && y < 122) v += 0.28;
      if (y <= 38) v += 0.22;
      else if (y >= 127) v -= 0.16;
      setB(x, y, sampleRamp(R_RED, v, x, y, 0.38));
    }
  }
  // Tactile dark side power toggle switch with amber LED dot
  for (let y = 106; y <= 119; y++) for (let x = 47; x <= 60; x++) {
    setB(x, y, (y === 106 || x === 47) ? R_BLK[0] : (y === 119 || x === 60) ? R_BLK[3] : R_BLK[1]);
  }
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    if (dx * dx + dy * dy <= 5) setB(53 + dx, 112 + dy, dx < 0 && dy < 0 ? R_ORG[5] : R_ORG[2]);
  }

  // 3. Tall black cylindrical feed hopper chute rising atop tower (y:16..39)
  for (let y = 16; y <= 39; y++) for (let x = 45; x <= 74; x++) {
    const u = (x - 45) / 29;
    if (y <= 19) {
      setB(x, y, sampleRamp(R_GLAS, 0.90 - u * 0.42, x, y, 0.25));
    } else {
      const cyl = Math.sqrt(Math.max(0, 1 - ((u - 0.5) * 2) ** 2));
      let v = 0.22 + cyl * 0.52 - (u - 0.3) * 0.32;
      if (u > 0.14 && u < 0.28) v += 0.28;
      setB(x, y, sampleRamp(R_BLK, v, x, y, 0.32));
    }
  }
  setB(50, 20, WHITE);
  setB(51, 20, WHITE);

  // 4. Pulp exit chute projecting far right (y:69..88, x:124..139)
  for (let y = 69; y <= 88; y++) for (let x = 124; x <= 139; x++) {
    const ty = (y - 69) / 19;
    if (x === 139 && (y < 72 || y > 85)) continue;
    setB(x, y, sampleRamp(R_BLK, 0.68 - ty * 0.48 - (x > 136 ? 0.18 : 0), x, y, 0.28));
  }

  // 5. Downward juice spout protruding underneath drum (x:95..111, y:102..117)
  for (let y = 102; y <= 117; y++) for (let x = 95; x <= 111; x++) {
    const u = (x - 95) / 16;
    if (y >= 113) {
      setB(x, y, x >= 99 && x <= 107 ? sampleRamp(R_ORG, 0.72 - Math.abs(x - 102) * 0.08, x, y, 0.25) : R_BLK[1]);
    } else {
      setB(x, y, sampleRamp(R_BLK, 0.24 + (1 - Math.abs(u - 0.3)) * 0.48, x, y, 0.28));
    }
  }
  // Tiny chrome trim flange joining drum to red tower
  for (let y = 55; y <= 104; y++) for (let x = 83; x <= 88; x++) {
    setB(x, y, sampleRamp(R_SLV, 0.80 - ((y - 55) / 49) * 0.45, x, y, 0.25));
  }

  // Selective outline around static juicer tower
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 120 ? OUT_D : y < 38 ? OUT_L : OUT_M;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const buf = new Uint32Array(base);
    const dOcc = new Uint8Array(S * S);

    // 1. Clear cylindrical juicing drum housing rotating helical black auger screw & pooled orange juice!
    for (let y = 55; y <= 104; y++) {
      const ty = (y - 55) / 49;
      for (let x = 88; x <= 126; x++) {
        if (x >= 124 && (y < 60 || y > 99)) continue;
        const inner = x >= 91 && x <= 122 && y >= 60 && y <= 98;
        let col;
        if (!inner) {
          let gv = 0.65 - ty * 0.40 - (x > 121 ? 0.16 : 0);
          if (y <= 58) gv = 0.92;
          col = sampleRamp(R_GLAS, gv, x, y, 0.3);
        } else if (y >= 86) {
          // Bright pooled fresh orange juice sloshing slightly at bottom of drum!
          const ripple = Math.sin((x - 91) * 0.25 + phase * 2) * 1.4;
          const ov = y < 88 + ripple ? 0.92 : 0.62 - ((y - 86) / 13) * 0.28;
          col = sampleRamp(R_ORG, ov, x, y, 0.35);
        } else if (y >= 67 && y <= 84) {
          // Rotating helical black ceramic crushing auger screw!
          const spiral = Math.sin((x - 91) * 0.40 - phase * 2);
          const ridge = Math.cos((x - 91) * 0.40 - phase * 2);
          if (spiral > -0.35) {
            const sv = 0.28 + (spiral + 0.35) * 0.46 - (y - 67) * 0.015 + (ridge > 0.5 ? 0.14 : 0);
            col = sampleRamp(R_BLK, sv, x, y, 0.3);
          } else {
            col = sampleRamp(R_GLAS, 0.50 - ty * 0.25, x, y, 0.28);
          }
        } else {
          col = sampleRamp(R_GLAS, 0.62 - ty * 0.26, x, y, 0.28);
        }
        // Vertical glossy glass reflection streak
        if ((x === 96 || x === 97) && y > 58 && y < 100) {
          col = y >= 86 ? R_ORG[5] : WHITE;
        }
        buf[y * S + x] = col;
        dOcc[y * S + x] = 1;
      }
    }

    // 2. Plump glossy golden-orange juice droplet falling smoothly from spout and reforming!
    const dropP = (t % 16) / 16;
    if (dropP < 0.78) {
      const dropX = 103;
      const dropY = Math.round(121 + dropP * dropP * 22);
      if (dropY < 146) {
        for (let dy = -4; dy <= 4; dy++) {
          const hw = dy < 0 ? 3.2 * (1 + dy / 4.5) : 3.2 * Math.sqrt(Math.max(0, 1 - (dy / 4.2) ** 2));
          for (let dx = Math.ceil(-hw); dx <= Math.floor(hw); dx++) {
            const sx = dropX + dx, sy = dropY + dy;
            if (sy >= S - 3) continue;
            let ov = 0.62 - (dx + dy) * 0.09;
            if (dx <= -1 && dy <= 0 && dy >= -1) ov = 0.96;
            buf[sy * S + sx] = sampleRamp(R_ORG, ov, sx, sy, 0.25);
            dOcc[sy * S + sx] = 1;
          }
        }
      }
    } else {
      // Forming glistening amber bead at spout tip
      for (let dy = 0; dy <= 4; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx / 2.2, (dy - 1.5) / 2.6) <= 1.0) {
          buf[(117 + dy) * S + (103 + dx)] = dx < 0 && dy < 2 ? WHITE : R_ORG[2];
          dOcc[(117 + dy) * S + (103 + dx)] = 1;
        }
      }
    }

    // Apply selective outline around drum + droplet
    out.set(buf);
    for (let y = 50; y < 148; y++) {
      const r = y * S;
      for (let x = 86; x < 130; x++) {
        const i = r + x;
        if (dOcc[i] || base[i]) continue;
        if (dOcc[i - 1] || dOcc[i + 1] || dOcc[i - S] || dOcc[i + S]) {
          out[i] = y > 114 ? OUT_D : OUT_M;
        }
      }
    }
    out[43 * S + 41] = WHITE;
    out[43 * S + 42] = WHITE;

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return juicer_hi;
},
function(){
const sousvide_hi = (() => {
  // Sous Vide Circulator 12fps / 32 frames
  const S = 164;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_BLK  = [hex("#0e101a"), hex("#191d2e"), hex("#272d44"), hex("#39415e"), hex("#515c82"), hex("#7482ab")];
  const R_STL  = [hex("#454e68"), hex("#727e9e"), hex("#a4b0cf"), hex("#cdd7ea"), hex("#ebf0fa"), hex("#ffffff")];
  const R_SCRN = [hex("#0a244c"), hex("#164b8c"), hex("#2c8be0"), hex("#6ecbff"), hex("#cbf0ff"), hex("#ffffff")];
  const OUT_D  = hex("#141020");
  const OUT_M  = hex("#252036");
  const OUT_L  = hex("#454166");
  const WHITE  = hex("#ffffff");

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // Side pot mounting clamp bracket extending rightward from stick body
  for (let y = 66; y <= 76; y++) for (let x = 92; x <= 112; x++) {
    setB(x, y, sampleRamp(R_BLK, 0.56 - (y - 66) * 0.04, x, y, 0.25));
  }
  for (let y = 57; y <= 112; y++) for (let x = 104; x <= 114; x++) {
    const tx = (x - 104) / 10;
    setB(x, y, sampleRamp(R_BLK, 0.22 + (1 - Math.abs(tx - 0.3)) * 0.44, x, y, 0.25));
  }
  // Knurled adjustment thumb screw at bottom of clamp
  for (let y = 106; y <= 114; y++) for (let x = 102; x <= 117; x++) {
    const notch = (x & 1) === 0 ? 0.12 : -0.10;
    setB(x, y, sampleRamp(R_BLK, 0.42 + notch, x, y, 0.25));
  }

  // Upper matte black cylindrical controller head (x:58..96, y:18..78)
  for (let y = 18; y <= 78; y++) {
    const inset = y < 23 ? Math.round((23 - y) * 1.1) : 0;
    for (let x = 58 + inset; x <= 96 - inset; x++) {
      const tx = (x - 58) / 38;
      const cyl = Math.sqrt(Math.max(0, 1 - ((tx - 0.5) * 2) ** 2));
      const noise = (hash2(x, y) - 0.5) * 0.025;
      let v = 0.22 + cyl * 0.46 - (tx - 0.3) * 0.32 + noise;
      if (tx > 0.10 && tx < 0.24 && y > 24 && y < 74) v += 0.24;
      if (y === 18 || y === 19) v = 0.78;
      setB(x, y, sampleRamp(R_BLK, v, x, y, 0.36));
    }
  }

  // Beveled chrome dividing collar ring (y:77..83)
  for (let y = 77; y <= 83; y++) for (let x = 55; x <= 99; x++) {
    const tx = (x - 55) / 44;
    let sv = 0.32 + Math.sqrt(Math.max(0, 1 - ((tx - 0.5) * 2) ** 2)) * 0.56 - (tx - 0.28) * 0.35;
    if (y === 77) sv = 0.92;
    else if (y === 83) sv -= 0.28;
    setB(x, y, sampleRamp(R_STL, sv, x, y, 0.28));
  }

  // Lower brushed stainless steel protective immersion cylinder (x:59..95, y:84..143)
  for (let y = 84; y <= 143; y++) {
    const inset = y > 138 ? Math.round((y - 138) * 1.1) : 0;
    for (let x = 59 + inset; x <= 95 - inset; x++) {
      const tx = (x - 59) / 36;
      const cyl = Math.sqrt(Math.max(0, 1 - ((tx - 0.5) * 2) ** 2));
      const brush = (hash2(x, y >> 1) - 0.5) * 0.05;
      let sv = 0.26 + cyl * 0.52 - (tx - 0.30) * 0.38 + brush;
      if (tx > 0.14 && tx < 0.26 && y < 137) sv += 0.22;
      if (y >= 137) sv -= 0.16;
      // Intake circulation vent slots carved neatly along lower sleeve!
      if (y >= 104 && y <= 132 && ((y - 104) % 7) <= 2 && x >= 64 && x <= 90) {
        setB(x, y, ((y - 104) % 7) === 0 ? R_BLK[0] : R_BLK[1]);
      } else {
        setB(x, y, sampleRamp(R_STL, sv, x, y, 0.35));
      }
    }
  }
  // Small dark recessed indicator bezel on upper head
  for (let y = 27; y <= 50; y++) for (let x = 64; x <= 90; x++) {
    if ((y === 27 || y === 50) && (x === 64 || x === 90)) continue;
    setB(x, y, (y === 27 || x === 64) ? R_BLK[0] : R_SCRN[0]);
  }
  for (let y = 55; y <= 65; y++) for (let x = 72; x <= 82; x++) {
    if (Math.hypot(x - 77, y - 60) <= 5.2) setB(x, y, R_BLK[0]);
  }

  // Selective outline around body
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 120 ? OUT_D : y < 28 ? OUT_L : OUT_M;
      }
    }
  }
  const solidMask = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) if (base[i]) solidMask[i] = 1;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(phase);
    out.set(base);

    // 1. Serene cyan glowing indicator bars pulsing gently inside top pane (no digits!)
    for (let y = 29; y <= 48; y++) for (let x = 66; x <= 88; x++) {
      const bg = y < 31 || x < 68 ? R_SCRN[0] : R_SCRN[1];
      out[y * S + x] = bg;
    }
    const barCol = pulse > 0.65 ? R_SCRN[4] : R_SCRN[3];
    for (let y = 33; y <= 37; y++) for (let x = 70; x <= 84; x++) {
      out[y * S + x] = y === 33 && pulse > 0.55 ? WHITE : barCol;
    }
    for (let y = 41; y <= 43; y++) for (let x = 72; x <= 82; x++) {
      out[y * S + x] = pulse > 0.35 ? R_SCRN[3] : R_SCRN[2];
    }
    // Diagonal tiny glass reflection across screen
    out[29 * S + 68] = WHITE;
    out[30 * S + 67] = R_SCRN[4];

    // Circular pulsing status ring button under display
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 4.0 && d >= 2.2) out[(60 + dy) * S + (77 + dx)] = pulse > 0.55 ? R_SCRN[4] : R_SCRN[2];
      else if (d < 1.8) out[(60 + dy) * S + (77 + dx)] = pulse > 0.65 ? WHITE : R_SCRN[3];
    }

    // 2. Soft shimmering white circulating water particles streaming gently out of lower steel vents!
    for (let i = 0; i < 14; i++) {
      const p = ((t / N) + i / 14) % 1;
      const side = i % 2 === 0 ? -1 : 1;
      const dist = 4 + p * 27;
      const px = Math.round(77 + side * (18 + dist));
      const py = Math.round(118 + Math.sin(p * Math.PI * 2 + i * 1.3) * 8.5 + (i % 3 - 1) * 5.5);
      const rad = p < 0.4 ? 2.1 : p < 0.78 ? 1.4 : 0.9;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) > rad) continue;
        const tx = px + dx, ty = py + dy;
        if (tx < 4 || tx >= S - 4 || ty < 4 || ty >= S - 4) continue;
        if (solidMask[ty * S + tx]) continue;
        const c = p < 0.38 ? WHITE : p < 0.72 ? R_SCRN[4] : R_SCRN[3];
        out[ty * S + tx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sousvide_hi;
},
function(){
const shavedicemaker_hi = (() => {
  // Shaved Ice Maker 12fps / 32 frames
  const S = 164;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_CYAN = [hex("#2f6894"), hex("#4c90bc"), hex("#72b6d9"), hex("#9ed4ec"), hex("#c6e8f6"), hex("#e4f5fc"), hex("#ffffff")];
  const R_ICE  = [hex("#6aaad4"), hex("#9fd1ee"), hex("#cceaf8"), hex("#eaf8ff"), hex("#ffffff")];
  const R_SLV  = [hex("#454e68"), hex("#727e9e"), hex("#a4b0cf"), hex("#cdd7ea"), hex("#ebf0fa"), hex("#ffffff")];
  const R_RED  = [hex("#6a121c"), hex("#a81e2c"), hex("#e03842"), hex("#f86e6c"), hex("#ffb4aa")];
  const OUT_D  = hex("#1d1626");
  const OUT_M  = hex("#34344c");
  const OUT_L  = hex("#5e6b88");
  const WHITE  = hex("#ffffff");

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // Wide retro pale-blue weighted base pedestal (y:123..141, x:36..126)
  for (let y = 123; y <= 141; y++) {
    const ty = (y - 123) / 18;
    for (let x = 36; x <= 126; x++) {
      if ((y === 123 || y === 141) && (x < 41 || x > 121)) continue;
      if ((y === 124 || y === 140) && (x < 38 || x > 124)) continue;
      let v = 0.62 - ty * 0.30 - (x > 106 ? (x - 106) * 0.015 : 0);
      if (y === 123) v = 0.96;
      else if (y === 124) v = 0.80;
      else if (x < 46) v += 0.14;
      setB(x, y, sampleRamp(R_CYAN, v, x, y, 0.36));
    }
  }
  // Recessed stainless drip dish inset on left side of base
  for (let y = 124; y <= 127; y++) for (let x = 47; x <= 91; x++) {
    setB(x, y, sampleRamp(R_SLV, 0.56 - (y - 124) * 0.1, x, y, 0.25));
  }

  // Thick rear vertical retro pale-blue column (x:86..120, y:41..124)
  for (let y = 41; y <= 124; y++) {
    for (let x = 86; x <= 120; x++) {
      const tx = (x - 86) / 34;
      const cyl = Math.sqrt(Math.max(0, 1 - ((tx - 0.5) * 2) ** 2));
      let v = 0.34 + cyl * 0.38 - (tx - 0.3) * 0.32;
      if (tx > 0.08 && tx < 0.22 && y > 48 && y < 116) v += 0.22;
      setB(x, y, sampleRamp(R_CYAN, v, x, y, 0.36));
    }
  }

  // Rounded retro pale-blue dome head arching over ice chamber (y:26..58, x:38..122)
  for (let y = 26; y <= 58; y++) {
    const k = (y - 26) / 32;
    for (let x = 38; x <= 122; x++) {
      if (y < 34) {
        const inset = Math.round((34 - y) * 1.4);
        if (x < 38 + inset || x > 122 - inset) continue;
      }
      const tx = (x - 38) / 84;
      let v = 0.72 - k * 0.34 - (tx > 0.7 ? (tx - 0.7) * 0.7 : 0);
      if (y <= 30) v = 0.94;
      else if (y <= 35) v += 0.14;
      else if (y >= 54) v -= 0.18;
      if (tx < 0.12 && y < 48) v += 0.12;
      setB(x, y, sampleRamp(R_CYAN, v, x, y, 0.38));
    }
  }
  setB(50, 32, WHITE);
  setB(51, 32, WHITE);
  setB(52, 32, WHITE);

  // Gleaming chrome shaver collar plate beneath transparent ice chamber (y:94..104)
  for (let y = 94; y <= 104; y++) for (let x = 44; x <= 97; x++) {
    const tx = (x - 44) / 53;
    let sv = 0.66 - (y - 94) * 0.04 - Math.abs(tx - 0.3) * 0.38;
    if (y === 94) sv = 0.96;
    else if (y >= 102) sv -= 0.22;
    setB(x, y, sampleRamp(R_SLV, sv, x, y, 0.3));
  }
  // Sharp angled steel ice blade protruding down beneath collar!
  for (let y = 104; y <= 108; y++) for (let x = 62; x <= 80; x++) {
    setB(x, y, y === 104 ? WHITE : sampleRamp(R_SLV, 0.72 - (y - 104) * 0.16, x, y, 0.2));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pressed = t < 24 ? 4 : 0;

    const buf = new Uint32Array(base);
    const fOcc = new Uint8Array(occ);

    // 1. Tactile red top power push button pressing smoothly downward!
    const by0 = 18 + pressed;
    const bh = pressed > 0 ? 10 : 12;
    for (let y = by0; y < by0 + bh; y++) for (let x = 58; x <= 86; x++) {
      if (y === by0 && (x === 58 || x === 86)) continue;
      const tx = (x - 58) / 28;
      let rv = 0.68 - ((y - by0) / bh) * 0.36 - (tx > 0.7 ? 0.24 : 0);
      if (y === by0 || y === by0 + 1) rv = 0.92;
      buf[y * S + x] = sampleRamp(R_RED, rv, x, y, 0.3);
      fOcc[y * S + x] = 1;
    }

    // 2. Clear cylindrical ice chamber displaying rotating crystalline ice block!
    for (let y = 57; y <= 94; y++) {
      const ty = (y - 57) / 37;
      for (let x = 45; x <= 96; x++) {
        const tx = (x - 45) / 51;
        let col;
        // Frosted crystalline ice block spinning inside chamber
        if (y >= 64 && y <= 91 && x >= 52 && x <= 86) {
          const shift = Math.sin(phase * 3) * 6.5;
          const facet = Math.abs(x - (69 + shift));
          const crystal = (hash2(x >> 1, y >> 1) - 0.5) * 0.14;
          let iv = 0.58 - ty * 0.18 + crystal;
          if (facet < 5.5) iv = 0.94 - facet * 0.04;
          else if (facet < 12) iv += 0.18;
          else if (x > 80) iv -= 0.22;
          col = sampleRamp(R_ICE, iv, x, y, 0.35);
        } else {
          let gv = 0.62 - tx * 0.36;
          if (tx > 0.85) gv -= 0.16;
          col = sampleRamp(R_ICE, gv, x, y, 0.32);
        }
        // Vertical crisp glass highlight reflection streak
        if ((x === 50 || x === 51) && y > 60 && y < 92) col = WHITE;
        buf[y * S + x] = col;
        fOcc[y * S + x] = 1;
      }
    }

    // 3. Apply selective outline to appliance
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (fOcc[i]) continue;
        if (fOcc[i - 1] || fOcc[i + 1] || fOcc[i - S] || fOcc[i + S]) {
          out[i] = y > 122 ? OUT_D : y < 38 ? OUT_L : OUT_M;
        }
      }
    }

    // 4. Sparkling pure white fluffy shaved snow flakes drifting continuously down from blade!
    for (let i = 0; i < 18; i++) {
      const p = ((t / N) + i / 18) % 1;
      const fx = Math.round(52 + ((i * 13) % 36) + Math.sin(p * Math.PI * 3 + i * 1.4) * 3.8);
      const fy = Math.round(107 + p * 17);
      if (fy <= 123) {
        const c = p < 0.6 ? WHITE : R_ICE[2];
        out[fy * S + fx] = c;
        if (i % 3 === 0) {
          out[fy * S + fx + 1] = R_ICE[3];
          if (fy + 1 <= 123) out[(fy + 1) * S + fx] = R_ICE[2];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shavedicemaker_hi;
},
function(){
const icecreammaker_hi = (() => {
  // Ice Cream Maker 12fps / 32 frames
  const S = 164;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_CREM = [hex("#7a6234"), hex("#a48748"), hex("#cbad60"), hex("#e6cd80"), hex("#f5e2a4"), hex("#fcf0c6"), hex("#fffbe4")];
  const R_GLAS = [hex("#528cb8"), hex("#82bade"), hex("#aed8f0"), hex("#d2ecfb"), hex("#eaf7ff"), hex("#ffffff")];
  const R_WHT  = [hex("#7e869e"), hex("#b2bacf"), hex("#dce2ee"), hex("#f2f4f8"), hex("#ffffff")];
  const R_BLUE = [hex("#103c8a"), hex("#1f6ed8"), hex("#4ab2ff"), hex("#a8e4ff"), hex("#ffffff")];
  const OUT_D  = hex("#231922");
  const OUT_M  = hex("#443536");
  const OUT_L  = hex("#70645a");
  const WHITE  = hex("#ffffff");

  const cx = 82;
  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // Short rubber feet
  for (const fx of [48, 102]) for (let y = 135; y <= 141; y++) for (let x = fx; x < fx + 14; x++) {
    if (y === 141 && (x === fx || x === fx + 13)) continue;
    setB(x, y, sampleRamp(R_CREM, x < fx + 5 ? 0.25 : 0.08, x, y, 0.25));
  }

  // Rounded pastel yellow side carry handles
  for (const side of [-1, 1]) {
    for (let y = 69; y <= 88; y++) for (let dx = 0; dx < 9; dx++) {
      if ((y === 69 || y === 88) && dx > 6) continue;
      const sx = side < 0 ? 32 - dx : 132 + dx;
      setB(sx, y, sampleRamp(R_CREM, (side < 0 ? 0.78 : 0.44) - (y - 69) * 0.02 - (dx > 6 ? 0.2 : 0), sx, y, 0.3));
    }
  }

  // Cream-yellow rounded cylindrical tabletop freezer bowl body (y:56..137)
  for (let y = 56; y <= 137; y++) {
    const k = (y - 56) / 81;
    const hw = 51.0 - k * 5.8 - (k > 0.85 ? (k - 0.85) * 40 : 0);
    for (let dx = Math.ceil(-hw); dx <= Math.floor(hw); dx++) {
      const u = dx / Math.max(1, hw);
      const cyl = Math.sqrt(Math.max(0, 1 - u * u));
      const noise = (hash2(cx + dx, y) - 0.5) * 0.025;
      let v = 0.46 + cyl * 0.36 - (u - 0.2) * 0.24 + noise;
      if (u > -0.76 && u < -0.52 && y > 64 && y < 122) v += 0.22;
      if (y > 125) v -= 0.18;
      // Subtle molded recessed trim seam near lower skirt
      if (y >= 118 && y <= 121) v = y === 118 ? 0.18 : y === 119 ? 0.76 : v - 0.08;
      setB(cx + dx, y, sampleRamp(R_CREM, v, cx + dx, y, 0.38));
    }
  }

  // Recessed side bezel plate for blinking blue cooling indicator lamp
  for (let y = 94; y <= 111; y++) for (let x = cx - 12; x <= cx + 12; x++) {
    if ((y === 94 || y === 111) && (x === cx - 12 || x === cx + 12)) continue;
    setB(x, y, (y === 94 || x === cx - 12) ? R_CREM[0] : (y === 111 || x === cx + 12) ? R_CREM[4] : R_CREM[1]);
  }

  // Selective outline around static body
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 120 ? OUT_D : y < 60 ? OUT_L : OUT_M;
      }
    }
  }

  const rx = 52.0, ry = 26.0;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rot = (t / N) * Math.PI * 2;
    const lamp = 0.5 + 0.5 * Math.sin(rot * 2);

    const buf = new Uint32Array(base);
    const lOcc = new Uint8Array(S * S);

    // 1. Blinking cool blue status lamp glowing on front bezel
    for (let dy = -5; dy <= 5; dy++) for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx / 6.2, dy / 4.8);
      if (d <= 1.0) {
        buf[(102 + dy) * S + (cx + dx)] = sampleRamp(R_BLUE, 0.25 + lamp * 0.65 + (d < 0.5 ? 0.2 : 0), cx + dx, 102 + dy, 0.28);
      }
    }

    // 2. Wide translucent oval dome top lid revealing creamy swirls & rotating white paddle!
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const nx = dx / rx, ny = dy / ry;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        const sx = cx + dx, sy = 53 + dy;
        let col;
        if (d > 0.87) {
          // Rolled translucent collar flange
          col = sampleRamp(R_GLAS, 0.72 - ny * 0.26 - nx * 0.16, sx, sy, 0.3);
        } else {
          // Creamy vanilla swirls beneath clear tinted dome
          const a = Math.atan2(ny, nx);
          const swirl = Math.sin(a * 2 - rot * 2 + d * 5.2);
          let gv = 0.50 - nx * 0.20 - ny * 0.22;
          if (swirl > 0.32 && d > 0.18 && d < 0.82) gv = 0.88 - d * 0.12;
          col = sampleRamp(R_GLAS, gv, sx, sy, 0.34);

          // Slowly spinning white curved churning paddle blade!
          const px = Math.cos(rot) * dx + Math.sin(rot) * (dy * 1.95);
          const py = -Math.sin(rot) * dx + Math.cos(rot) * (dy * 1.95);
          if (Math.abs(py) < 5.0 && Math.abs(px) < 36.5 && d < 0.82) {
            const pShade = 0.86 - (px / 40) * 0.18 - (py > 2 ? 0.25 : 0);
            col = sampleRamp(R_WHT, pShade, sx, sy, 0.25);
          }
          // Soft curved glass specular reflection highlight across upper-left shoulder
          if (dy < -8 && dy > -18 && dx > -36 && dx < -9) {
            col = WHITE;
          }
        }
        buf[sy * S + sx] = col;
        lOcc[sy * S + sx] = 1;
      }
    }

    // 3. Sculpted central white motor cap knob crowning top of dome
    for (let dy = -9; dy <= 7; dy++) for (let dx = -12; dx <= 12; dx++) {
      const d = Math.hypot(dx / 11.5, dy / 8.0);
      if (d > 1.0) continue;
      const sx = cx + dx, sy = 32 + dy;
      const sv = 0.78 - d * 0.22 - (dx + dy) * 0.025;
      buf[sy * S + sx] = sampleRamp(R_WHT, sv, sx, sy, 0.25);
      lOcc[sy * S + sx] = 1;
    }
    buf[27 * S + (cx - 5)] = WHITE;
    buf[27 * S + (cx - 4)] = WHITE;

    // 4. Selective outline around translucent dome lid + motor cap
    out.set(buf);
    for (let y = 20; y < 84; y++) {
      const r = y * S;
      for (let x = 26; x < 138; x++) {
        const i = r + x;
        if (lOcc[i] || base[i]) continue;
        if (lOcc[i - 1] || lOcc[i + 1] || lOcc[i - S] || lOcc[i + S]) {
          out[i] = y < 44 ? OUT_L : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return icecreammaker_hi;
},
function(){
const takoyakimaker_hi = (() => {
  // Takoyaki Maker 12fps / 32 frames
  const S = 164;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_RED  = [hex("#4d0d1a"), hex("#7c1624"), hex("#aa1e2f"), hex("#d02c3c"), hex("#ea494e"), hex("#f8726e"), hex("#ffa69e"), hex("#ffd4cc")];
  const R_IRON = [hex("#0d0e18"), hex("#181b2a"), hex("#262a3e"), hex("#383e58"), hex("#525b7e"), hex("#7883a8")];
  const R_LED  = [hex("#58121c"), hex("#c82634"), hex("#ff5052"), hex("#ffbbb4"), hex("#ffffff")];
  const R_WHT  = [hex("#b6c0d6"), hex("#e2e8f5"), hex("#ffffff")];
  const OUT_D  = hex("#20101a");
  const OUT_M  = hex("#3a1b26");
  const OUT_L  = hex("#633238");
  const WHITE  = hex("#ffffff");

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // Sloped top red collar frame (y:54..103)
  for (let y = 54; y <= 103; y++) {
    const k = (y - 54) / 49;
    const xL = Math.round(25 - k * 11);
    const xR = Math.round(138 + k * 11);
    for (let x = xL; x <= xR; x++) {
      if (y === 54 && (x < xL + 3 || x > xR - 3)) continue;
      let v = 0.56 - k * 0.14;
      if (y === 54) v = 0.92;
      else if (y === 55) v = 0.74;
      else if (x <= xL + 4) v += 0.16;
      else if (x >= xR - 4) v -= 0.22;
      setB(x, y, sampleRamp(R_RED, v, x, y, 0.38));
    }
  }
  // Compact square enameled red front base skirt (y:104..130)
  for (let y = 104; y <= 130; y++) {
    const t = (y - 104) / 26;
    for (let x = 14; x <= 149; x++) {
      if (y >= 125 && (x < 14 + (y - 124) * 1.4 || x > 149 - (y - 124) * 1.4)) continue;
      let v = 0.52 - t * 0.28;
      if (y === 104) v = 0.88;
      else if (y === 105) v = 0.68;
      else if (x < 22) v += 0.12;
      else if (x > 138) v -= 0.18;
      setB(x, y, sampleRamp(R_RED, v, x, y, 0.38));
    }
  }
  // Slide rocker power switch on front face
  for (let y = 112; y <= 120; y++) for (let x = 48; x <= 63; x++) {
    setB(x, y, (y === 112 || x === 48) ? R_IRON[0] : (x < 56 ? R_IRON[4] : R_IRON[1]));
  }
  setB(50, 114, R_IRON[5]);

  // Matte black nonstick cast-iron takoyaki plate recessed inside red frame (y:59..99)
  for (let y = 59; y <= 99; y++) {
    const k = (y - 59) / 40;
    const xL = Math.round(31 - k * 9);
    const xR = Math.round(132 + k * 9);
    for (let x = xL; x <= xR; x++) {
      const grain = (hash2(x, y) - 0.5) * 0.05;
      let v = 0.42 - k * 0.08 + grain;
      if (y === 59 || x === xL) v = 0.72;
      else if (y === 99 || x === xR) v = 0.16;
      setB(x, y, sampleRamp(R_IRON, v, x, y, 0.35));
    }
  }

  // Twelve deep sculpted hemispheric cast-iron takoyaki cooking wells (4 cols x 3 rows)!
  const wells = [];
  for (let row = 0; row < 3; row++) {
    const cy = 66 + row * 13;
    const k = (cy - 59) / 40;
    const rowL = 42 - k * 6;
    const rowR = 121 + k * 6;
    for (let col = 0; col < 4; col++) {
      const cx = Math.round(rowL + (col / 3) * (rowR - rowL));
      wells.push([cx, cy]);
      const rx = 8.4 + k * 1.4, ry = 4.6 + k * 0.6;
      for (let dy = -6; dy <= 6; dy++) for (let dx = -11; dx <= 11; dx++) {
        const nx = dx / rx, ny = dy / ry;
        const d = Math.hypot(nx, ny);
        if (d > 1.08) continue;
        const sx = cx + dx, sy = cy + dy;
        if (d > 0.94) {
          // Subtle oiled beveled metallic rim edge
          setB(sx, sy, sampleRamp(R_IRON, ny < 0 ? 0.66 : 0.24, sx, sy, 0.25));
        } else {
          // Concave oiled iron bowl interior shading (darker near top lip shadow, bounce light bottom!)
          let v = 0.06 + (ny > 0.15 ? (ny - 0.15) * 0.48 : 0) + (nx > 0.3 ? 0.12 : 0);
          if (ny < -0.55) v = 0.02;
          setB(sx, sy, sampleRamp(R_IRON, v, sx, sy, 0.3));
        }
      }
      // Subtle glossy oil glint speck near inner bowl rim
      setB(cx + 3, cy + 2, R_IRON[4]);
    }
  }

  // Selective outline around appliance
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        base[i] = y > 118 ? OUT_D : y < 58 ? OUT_L : OUT_M;
      }
    }
  }
  const solidMask = new Uint8Array(S * S);
  for (let i = 0; i < S * S; i++) if (base[i]) solidMask[i] = 1;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const ledLit = (t % 16) < 12;
    out.set(base);

    // 1. Glowing red power indicator jewel on front skirt
    for (let y = 112; y <= 120; y++) for (let x = 31; x <= 41; x++) {
      out[y * S + x] = (y === 112 || x === 31 || x === 41 || y === 120) ? R_IRON[0] : (ledLit ? R_LED[2] : R_LED[0]);
    }
    if (ledLit) {
      for (let x = 33; x <= 38; x++) out[114 * S + x] = R_LED[3];
      out[114 * S + 34] = WHITE;
    }

    // 2. Crisp rising hot white steam wisps curling gently from the 12 cast-iron wells!
    for (let i = 0; i < wells.length; i++) {
      const [wx, wy] = wells[i];
      const p = ((t / N) + i * 0.17) % 1;
      const sy = Math.round(wy - 6 - p * 32);
      const sx = Math.round(wx + Math.sin(p * Math.PI * 2 + i * 1.1) * 4.2);
      const rad = p < 0.35 ? 2.5 : p < 0.72 ? 2.0 : 1.1;
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) > rad) continue;
        const px = sx + dx, py = sy + dy;
        if (px < 4 || px >= S - 4 || py < 22 || py >= S - 4) continue;
        // Steam sits softly in front of upper plate & against transparent air!
        if (solidMask[py * S + px] && py > wy - 8) continue;
        const ditherOn = (BAYER[((py & 3) << 2) | (px & 3)] / 16) < (1 - p * 0.72);
        if (ditherOn) {
          out[py * S + px] = p < 0.45 ? WHITE : p < 0.75 ? R_WHT[1] : R_WHT[0];
        }
      }
    }

    // Specular enamel glints along red rim
    out[55 * S + 30] = WHITE;
    out[105 * S + 24] = WHITE;

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return takoyakimaker_hi;
},
function(){
const sandwichpress_hi = (() => {
  // Sandwich Press 12fps / 32 frames
  const S = 164;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_RED  = [hex("#4d0d1a"), hex("#7c1624"), hex("#aa1e2f"), hex("#d02c3c"), hex("#ea494e"), hex("#f8726e"), hex("#ffa69e"), hex("#ffd4cc")];
  const R_BLK  = [hex("#11121d"), hex("#1c1f30"), hex("#2c324a"), hex("#434b6b"), hex("#657096")];
  const R_SLV  = [hex("#4d556e"), hex("#7d88a8"), hex("#b2bdd8"), hex("#dce4f4"), hex("#ffffff")];
  const R_WARM = [hex("#6a280e"), hex("#c86618"), hex("#f8a832"), hex("#ffe282"), hex("#fff8d4")];
  const R_WHT  = [hex("#b6c0d6"), hex("#e2e8f5"), hex("#ffffff")];
  const OUT_D  = hex("#20101a");
  const OUT_M  = hex("#3a1b26");
  const OUT_L  = hex("#633238");
  const WHITE  = hex("#ffffff");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let open = 0;
    if (t >= 4 && t < 10) open = Math.round(((t - 4) / 6) * 12);
    else if (t >= 10 && t < 18) open = 12;
    else if (t >= 18 && t < 24) open = Math.round((1 - (t - 18) / 6) * 12);

    const buf = new Uint32Array(S * S);
    const occ = new Uint8Array(S * S);

    // 1. Lower sturdy matte black clamshell base housing (y:94..128)
    for (let y = 94; y <= 128; y++) {
      const ty = (y - 94) / 34;
      for (let x = 21; x <= 142; x++) {
        if (y >= 122 && (x < 21 + (y - 121) * 1.5 || x > 142 - (y - 121) * 1.5)) continue;
        const tx = (x - 21) / 121;
        let v = 0.44 - ty * 0.28 + (tx < 0.1 ? 0.14 : tx > 0.85 ? -0.14 : 0);
        if (y === 94) v = 0.78;
        else if (y === 95) v = 0.58;
        buf[y * S + x] = sampleRamp(R_BLK, v, x, y, 0.36);
        occ[y * S + x] = 1;
      }
    }

    // 2. Warm golden heated cast-iron interior plate glowing softly out the cracked hinge gap!
    if (open > 0) {
      const gapTop = 92 - Math.round(open * 0.75);
      const gapBot = 95;
      for (let y = gapTop; y <= gapBot; y++) for (let x = 24; x <= 139; x++) {
        buf[y * S + x] = R_BLK[0];
        occ[y * S + x] = 1;
      }
      if (open >= 4) {
        for (let y = gapTop + 2; y <= gapBot - 1; y++) for (let x = 31; x <= 132; x++) {
          const glow = Math.sin(((x - 31) / 101) * Math.PI);
          buf[y * S + x] = sampleRamp(R_WARM, 0.35 + glow * 0.55 - (y - gapTop) * 0.05, x, y, 0.28);
        }
      }
    }

    // Lower protruding black heat-safe front handle loop
    for (let y = 117; y <= 130; y++) for (let x = 49; x <= 114; x++) {
      if ((y === 117 || y === 130) && (x === 49 || x === 114)) continue;
      buf[y * S + x] = sampleRamp(R_BLK, y < 120 ? 0.72 : y > 127 ? 0.12 : 0.36, x, y, 0.28);
      occ[y * S + x] = 1;
    }

    // 3. Upper hinged glossy red clamshell lid lifting smoothly upward!
    const lShift = open;
    for (let y = 47 - lShift; y <= 92 - lShift; y++) {
      const k = (y - (47 - lShift)) / 45;
      const xL = Math.round(32 - k * 11);
      const xR = Math.round(131 + k * 11);
      for (let x = xL; x <= xR; x++) {
        if (y === 47 - lShift && (x < xL + 4 || x > xR - 4)) continue;
        if (y === 48 - lShift && (x < xL + 2 || x > xR - 2)) continue;
        const tx = (x - xL) / (xR - xL);
        const noise = (hash2(x, y) - 0.5) * 0.025;
        let v = 0.62 - k * 0.24 - (tx > 0.75 ? (tx - 0.75) * 0.65 : 0) + noise;
        if (y === 47 - lShift) v = 0.94;
        else if (y === 48 - lShift) v = 0.80;
        else if (y >= 87 - lShift) v = 0.16;
        else if (tx < 0.10) v += 0.16;
        // Ribbed sculpted enamel accent ridges running across red lid crown!
        if (y > 54 - lShift && y < 80 - lShift && (Math.abs(x - 56) <= 1 || Math.abs(x - 82) <= 1 || Math.abs(x - 108) <= 1)) {
          v += (x === 56 || x === 82 || x === 108) ? -0.26 : 0.14;
        }
        buf[y * S + x] = sampleRamp(R_RED, v, x, y, 0.38);
        occ[y * S + x] = 1;
      }
    }
    // Upper front handle loop + glowing indicator jewel dot on lid!
    for (let y = 83 - lShift; y <= 92 - lShift; y++) for (let x = 49; x <= 114; x++) {
      if ((y === 83 - lShift || y === 92 - lShift) && (x === 49 || x === 114)) continue;
      buf[y * S + x] = sampleRamp(R_BLK, y < 86 - lShift ? 0.72 : 0.32, x, y, 0.28);
      occ[y * S + x] = 1;
    }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {
      if (Math.hypot(dx / 3, dy / 2.2) <= 1.0) {
        buf[(61 - lShift + dy) * S + (117 + dx)] = (dy < 0 && dx < 0) ? WHITE : R_WARM[open > 0 ? 3 : 2];
      }
    }
    buf[(49 - lShift) * S + 38] = WHITE;
    buf[(49 - lShift) * S + 39] = WHITE;

    // 4. Gleaming brushed chrome locking clasp latch spanning front handle center!
    const claspY = 89 - Math.round(lShift * 0.6);
    for (let y = claspY; y <= claspY + 32; y++) for (let x = 75; x <= 88; x++) {
      if ((y === claspY || y === claspY + 32) && (x === 75 || x === 88)) continue;
      const tx = (x - 75) / 13;
      let sv = 0.36 + (1 - Math.abs(tx - 0.30)) * 0.56 - (y > claspY + 26 ? 0.22 : 0);
      if (y === claspY) sv = 0.96;
      if (y === claspY + 14 || y === claspY + 15) sv -= 0.25;
      buf[y * S + x] = sampleRamp(R_SLV, sv, x, y, 0.28);
      occ[y * S + x] = 1;
    }

    // 5. Selective outline around clamshell press
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          out[i] = y > 118 ? OUT_D : y < 56 ? OUT_L : OUT_M;
        }
      }
    }

    // 6. Two gentle warm white steam plumes curling out from the cracked gap!
    if (open >= 4) {
      for (let s = 0; s < 2; s++) {
        const baseSx = s === 0 ? 48 : 114;
        const p = ((t - 4) / 20 + s * 0.35) % 1;
        for (let seg = 0; seg < 10; seg++) {
          const sp = seg / 10;
          const sy = Math.round(86 - lShift * 0.3 - seg * 6.2 - p * 10);
          const sx = Math.round(baseSx + Math.sin(seg * 0.8 + t * 0.35 + s * 2) * 5.2);
          const rad = 2.8 - sp * 1.1;
          if (sy < 12) continue;
          for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
            if (Math.hypot(dx, dy) > rad) continue;
            const px = sx + dx, py = sy + dy;
            if (px < 4 || px >= S - 4 || py < 8 || py >= S - 4) continue;
            const ditherOn = (BAYER[((py & 3) << 2) | (px & 3)] / 16) < (1 - sp * 0.55);
            if (ditherOn) out[py * S + px] = sp < 0.45 ? WHITE : sp < 0.78 ? R_WHT[1] : R_WHT[0];
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sandwichpress_hi;
},
function(){
const sodamaker_hi = (() => {
  // Sparkling Water Maker 12fps / 32 frames
  const S = 164;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_WHT  = [hex("#6d7590"), hex("#969fb8"), hex("#bdc5d9"), hex("#d8deec"), hex("#eaedf5"), hex("#f5f7fb"), hex("#ffffff")];
  const R_DARK = [hex("#121420"), hex("#222638"), hex("#3a405a"), hex("#586284")];
  const R_SLV  = [hex("#454e68"), hex("#727e9e"), hex("#a4b0cf"), hex("#cdd7ea"), hex("#ebf0fa"), hex("#ffffff")];
  const R_WTR  = [hex("#2d86c8"), hex("#5cb2e6"), hex("#8dd4f6"), hex("#bde9fc"), hex("#e2f6ff"), hex("#ffffff")];
  const OUT_D  = hex("#1d1626");
  const OUT_M  = hex("#3a324a");
  const OUT_L  = hex("#6a6484");
  const WHITE  = hex("#ffffff");

  const base = new Uint32Array(S * S);
  const occ  = new Uint8Array(S * S);

  function setB(x, y, c) {
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    base[y * S + x] = c;
    occ[y * S + x] = 1;
  }

  // 1. Sleek slim white stand base plinth + dark recessed drip grille tray (y:125..143)
  for (let y = 125; y <= 143; y++) {
    const ty = (y - 125) / 18;
    for (let x = 45; x <= 116; x++) {
      if ((y === 125 || y === 143) && (x < 50 || x > 111)) continue;
      if ((y === 126 || y === 142) && (x < 47 || x > 114)) continue;
      let v = 0.86 - ty * 0.26 - (x > 96 ? (x - 96) * 0.014 : 0);
      if (y === 125) v = 0.98;
      else if (x < 52) v += 0.12;
      setB(x, y, sampleRamp(R_WHT, v, x, y, 0.36));
    }
  }
  for (let y = 128; y <= 134; y++) for (let x = 52; x <= 86; x++) {
    setB(x, y, (y === 128 || x === 52) ? R_DARK[0] : (x % 5 === 0 ? R_SLV[2] : R_DARK[1]));
  }

  // 2. Tall sleek white vertical rear tower column (x:84..115, y:30..127)
  for (let y = 30; y <= 127; y++) for (let x = 84; x <= 115; x++) {
    const u = (x - 84) / 31;
    const cyl = Math.sqrt(Math.max(0, 1 - ((u - 0.5) * 2) ** 2));
    let v = 0.56 + cyl * 0.32 - (u - 0.22) * 0.28;
    if (u > 0.08 && u < 0.24) v = 0.96;
    setB(x, y, sampleRamp(R_WHT, v, x, y, 0.36));
  }

  // 3. Rounded overhanging white carbonation head extending left over bottle! (y:27..55, x:50..113)
  for (let y = 27; y <= 55; y++) {
    const ty = (y - 27) / 28;
    for (let x = 50; x <= 113; x++) {
      if (y <= 30 && (x < 55 || x > 108)) continue;
      if (y === 27 && (x < 58 || x > 105)) continue;
      const u = (x - 50) / 63;
      let v = 0.88 - ty * 0.28 - (u > 0.72 ? (u - 0.72) * 0.65 : 0);
      if (y <= 29) v = 0.98;
      else if (y >= 50) v -= 0.16;
      setB(x, y, sampleRamp(R_WHT, v, x, y, 0.36));
    }
  }
  setB(59, 32, WHITE);
  setB(60, 32, WHITE);

  // Silver quick-lock collar flange beneath head
  for (let y = 54; y <= 63; y++) for (let x = 61; x <= 79; x++) {
    const u = (x - 61) / 18;
    setB(x, y, sampleRamp(R_SLV, 0.42 + (1 - Math.abs(u - 0.32)) * 0.52 - (y > 60 ? 0.2 : 0), x, y, 0.28));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let press = 0;
    if (t >= 1 && t < 4) press = 4;
    else if (t >= 4 && t < 10) press = 6;
    else if (t >= 10 && t < 14) press = 2;

    const buf = new Uint32Array(base);
    const fOcc = new Uint8Array(occ);

    // 1. Tactile top carbonation push button depressing cleanly at start of cycle!
    const by0 = 18 + press;
    const bh = press > 0 ? 11 : 13;
    for (let y = by0; y < by0 + bh; y++) for (let x = 68; x <= 95; x++) {
      if (y === by0 && (x === 68 || x === 95)) continue;
      const u = (x - 68) / 27;
      let v = 0.68 - ((y - by0) / bh) * 0.36 - (u > 0.72 ? 0.2 : 0);
      if (y <= by0 + 2) v = 0.94;
      buf[y * S + x] = sampleRamp(R_SLV, v, x, y, 0.28);
      fOcc[y * S + x] = 1;
    }

    // 2. Docked transparent bottle filled with refreshing pale sky-blue water & black base cup!
    for (let y = 63; y <= 125; y++) {
      const k = (y - 63) / 62;
      let hw = 17.5;
      if (k < 0.22) hw = 8.2 + (k / 0.22) * 9.3;
      for (let dx = Math.ceil(-hw); dx <= Math.floor(hw); dx++) {
        const u = dx / Math.max(1, hw);
        const sx = 70 + dx;
        if (y >= 117) {
          // Sleek dark molded bottle base cup
          buf[y * S + sx] = sampleRamp(R_DARK, 0.34 - u * 0.24 - (y > 122 ? 0.14 : 0), sx, y, 0.3);
        } else {
          const filled = y >= 76;
          const wave = Math.sin((dx + 18) * 0.25 + (t / N) * Math.PI * 4) * (press > 0 ? 2.2 : 0.8);
          let col;
          if (!filled) {
            col = sampleRamp(R_WTR, 0.82 - u * 0.22, sx, y, 0.28);
          } else {
            let wv = 0.56 - u * 0.26 - (y - 76) * 0.004;
            if (Math.abs(y - (76 + wave)) < 2.2) wv = 0.94;
            col = sampleRamp(R_WTR, wv, sx, y, 0.34);
          }
          // Silver vertical carbonation wand descending down middle of bottle
          if (Math.abs(dx) <= 2 && y <= 104) {
            col = sampleRamp(R_SLV, dx < 0 ? 0.88 : 0.42, sx, y, 0.25);
          }
          // Crisp glossy vertical glass reflection streak along left curve
          if (u > -0.78 && u < -0.50 && y > 69 && y < 116) col = WHITE;
          else if (u > 0.65 && u < 0.80 && y > 76 && y < 115) col = R_WTR[1];
          buf[y * S + sx] = col;
        }
        fOcc[y * S + sx] = 1;
      }
    }

    // 3. Lively fizzy white CO2 bubbles swarming upward inside blue bottle!
    const fizzCount = press > 0 || t < 24 ? 26 : 14;
    for (let i = 0; i < fizzCount; i++) {
      const p = ((t / N) * 1.5 + i * 0.137) % 1;
      const by = Math.round(115 - p * 39);
      const bx = Math.round(70 + Math.sin(p * Math.PI * 3.5 + i * 1.9) * 11.2);
      if (by >= 77 && by <= 115 && bx >= 55 && bx <= 85) {
        buf[by * S + bx] = WHITE;
        if (i % 3 === 0) {
          buf[by * S + bx + 1] = R_WTR[4];
          buf[(by + 1) * S + bx] = R_WTR[4];
          if (i % 6 === 0) buf[(by + 1) * S + bx + 1] = R_WTR[3];
        }
      }
    }

    // 4. Selective outline
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (fOcc[i]) continue;
        if (fOcc[i - 1] || fOcc[i + 1] || fOcc[i - S] || fOcc[i + S]) {
          out[i] = y > 122 ? OUT_D : y < 38 ? OUT_L : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sodamaker_hi;
},
function(){
const stickvacuum_hi = (() => {
  // Cordless Stick Vacuum 12fps / 24 frames
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sampleRamp(ramp, v, x, y, amt = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_PURP = [hex("#2f1356"), hex("#4c2286"), hex("#6e36b4"), hex("#9252d9"), hex("#b678f2"), hex("#d8adff"), hex("#f2e0ff")];
  const R_SLV  = [hex("#454e68"), hex("#727e9e"), hex("#a4b0cf"), hex("#cdd7ea"), hex("#ebf0fa"), hex("#ffffff")];
  const R_GLAS = [hex("#4a8ab8"), hex("#7bb8df"), hex("#a8d6f0"), hex("#cdeafb"), hex("#e8f6ff"), hex("#ffffff")];
  const R_DARK = [hex("#12131e"), hex("#1f2336"), hex("#323852"), hex("#4e5678")];
  const R_GOLD = [hex("#a46a18"), hex("#e6a82e"), hex("#ffdf72")];
  const OUT_D  = hex("#1d1128");
  const OUT_M  = hex("#36204a");
  const OUT_L  = hex("#5b4172");
  const WHITE  = hex("#ffffff");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const glide = Math.round(Math.sin(phase) * 6.5);
    const gTop = Math.round(glide * 0.3);
    const spinAng = phase * 3;

    const buf = new Uint32Array(S * S);
    const occ = new Uint8Array(S * S);

    // 1. Ergonomic purple pistol-grip handle + lithium battery pack on upper-left!
    for (let y = 31; y <= 69; y++) {
      const k = (y - 31) / 38;
      const hx = Math.round(44 - k * 9) + gTop;
      for (let dx = 0; dx <= 12; dx++) {
        const tx = dx / 12;
        buf[y * S + hx + dx] = sampleRamp(R_PURP, 0.72 - tx * 0.44, hx + dx, y, 0.32);
        occ[y * S + hx + dx] = 1;
      }
    }
    // Red/gold trigger nub inside grip
    for (let y = 41; y <= 49; y++) for (let x = 49 + gTop; x <= 53 + gTop; x++) {
      buf[y * S + x] = R_GOLD[y < 44 ? 2 : 1];
      occ[y * S + x] = 1;
    }
    // Lower battery block under handle
    for (let y = 60; y <= 76; y++) for (let x = 27 + gTop; x <= 49 + gTop; x++) {
      if ((y === 60 || y === 76) && (x === 27 + gTop || x === 49 + gTop)) continue;
      buf[y * S + x] = sampleRamp(R_DARK, 0.56 - ((y - 60) / 16) * 0.34, x, y, 0.3);
      occ[y * S + x] = 1;
    }

    // 2. Gleaming metallic silver extension wand angling right-down to brush head!
    const topX = 62 + gTop, topY = 51;
    const botX = 102 + glide, botY = 123;
    for (let i = 0; i <= 150; i++) {
      const s = i / 150;
      const wx = topX + (botX - topX) * s;
      const wy = topY + (botY - topY) * s;
      const isCollar = Math.abs(s - 0.14) < 0.03 || Math.abs(s - 0.88) < 0.03;
      const halfW = isCollar ? 6.2 : 5.0;
      for (let d = -halfW; d <= halfW; d += 0.5) {
        const px = Math.round(wx + d * 0.87);
        const py = Math.round(wy - d * 0.50);
        const nd = (d + halfW) / (halfW * 2);
        if (isCollar) {
          buf[py * S + px] = sampleRamp(R_GOLD, 0.85 - nd * 0.55, px, py, 0.25);
        } else {
          const cyl = Math.sqrt(Math.max(0, 1 - ((nd - 0.5) * 2) ** 2));
          buf[py * S + px] = sampleRamp(R_SLV, 0.28 + cyl * 0.52 - (nd - 0.3) * 0.36, px, py, 0.3);
        }
        occ[py * S + px] = 1;
      }
    }

    // 3. Purple sculpted cyclone motor barrel housing at top!
    const mx = 53 + gTop, my = 36;
    for (let dy = -14; dy <= 14; dy++) for (let dx = -18; dx <= 18; dx++) {
      const d = Math.hypot(dx / 17.8, dy / 13.5);
      if (d > 1.0) continue;
      let v = 0.56 - (dx / 18) * 0.24 - (dy / 14) * 0.28;
      if (dy < -5 && dx > -10 && dx < 6) v += 0.28;
      // Intake grille vents on rear cap
      if (dx < -9 && (dy % 4 === 0)) v -= 0.28;
      buf[(my + dy) * S + (mx + dx)] = sampleRamp(R_PURP, v, mx + dx, my + dy, 0.36);
      occ[(my + dy) * S + (mx + dx)] = 1;
    }
    buf[(my - 8) * S + (mx - 6)] = WHITE;
    buf[(my - 8) * S + (mx - 5)] = WHITE;

    // 4. Tilted clear cylindrical cyclone dust bin with swirling white vortex!
    const bx = 67 + gTop, by = 58;
    const ang = 0.48;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let u = -16; u <= 16; u += 0.4) {
      for (let v = -12.5; v <= 12.5; v += 0.4) {
        const px = Math.round(bx + u * ca - v * sa);
        const py = Math.round(by + u * sa + v * ca);
        let col;
        if (Math.abs(u) > 13.5) {
          // Purple end cap collars on dust chamber
          col = sampleRamp(R_PURP, 0.62 - (v / 12.5) * 0.32, px, py, 0.3);
        } else {
          const r = Math.hypot(u / 10.5, v / 7.8);
          const theta = Math.atan2(v, u);
          const sw = Math.sin(theta * 2 - spinAng + r * 3.8);
          if (r < 0.32) {
            col = sampleRamp(R_PURP, 0.56 - (v / 12) * 0.3, px, py, 0.25);
          } else if (sw > 0.42 && r < 0.96) {
            col = sw > 0.72 ? WHITE : R_GLAS[4];
          } else {
            let gv = 0.58 - (v / 12.5) * 0.34;
            if (v < -8.2) gv = 0.94;
            col = sampleRamp(R_GLAS, gv, px, py, 0.3);
          }
        }
        buf[py * S + px] = col;
        occ[py * S + px] = 1;
      }
    }

    // 5. Low-profile motorized rotating cleaner brush head gliding right-facing along floor!
    const hx0 = 82 + glide;
    for (let y = 122; y <= 140; y++) {
      const k = (y - 122) / 18;
      const xL = hx0 + (k < 0.28 ? 2 : 0);
      const xR = hx0 + 51 - (y <= 124 ? 5 : 0);
      for (let x = xL; x <= xR; x++) {
        const tx = (x - xL) / (xR - xL);
        let col;
        if (y <= 126) {
          // Sleek purple aero top cover shell!
          col = sampleRamp(R_PURP, 0.80 - (y - 122) * 0.08 - (tx > 0.72 ? 0.22 : 0), x, y, 0.32);
        } else if (y <= 129) {
          col = sampleRamp(R_SLV, 0.78 - (tx > 0.7 ? 0.25 : 0), x, y, 0.28);
        } else if (y >= 131 && y <= 135 && x > xL + 10 && x < xR - 8) {
          // Rotating purple bristle brush roller spinning briskly behind clear bumper cover!
          const stripe = Math.sin((x + t * 3) * 0.45);
          col = stripe > 0.2 ? R_PURP[4] : stripe > -0.4 ? R_PURP[1] : R_DARK[0];
        } else {
          col = sampleRamp(R_DARK, 0.36 - k * 0.24, x, y, 0.28);
        }
        buf[y * S + x] = col;
        occ[y * S + x] = 1;
      }
    }
    // Side rubber wheel hub on cleaner head
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 6.2) {
        buf[(131 + dy) * S + (hx0 + 6 + dx)] = d > 3.6 ? R_DARK[0] : sampleRamp(R_SLV, 0.76 - d * 0.12, hx0 + 6 + dx, 131 + dy, 0.25);
        occ[(131 + dy) * S + (hx0 + 6 + dx)] = 1;
      }
    }
    buf[129 * S + (hx0 + 4)] = WHITE;

    // 6. Selective outline
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          out[i] = y > 122 ? OUT_D : y < 38 ? OUT_L : OUT_M;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stickvacuum_hi;
},
function(){
const windowrobot_hi = (() => {
  // Glass Cleaning Robot 12fps / 32 frames
  const S = 164;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_WHT  = [hex("#6d7590"), hex("#969fb8"), hex("#bdc5d9"), hex("#d8deec"), hex("#eaedf5"), hex("#f5f7fb"), hex("#ffffff")];
  const R_DARK = [hex("#121420"), hex("#222638"), hex("#3a405a"), hex("#586284")];
  const R_BLUE = [hex("#0e3882"), hex("#1f6ed8"), hex("#46b2ff"), hex("#98e0ff"), hex("#d8f6ff"), hex("#ffffff")];
  const OUT_D  = hex("#1c1526");
  const OUT_M  = hex("#3a324a");
  const OUT_L  = hex("#6a6484");
  const WHITE  = hex("#ffffff");

  // Pre-build static rounded square robot sprite centered at (82, 82)
  const cx = 82, cy = 82;
  const sprite = new Uint32Array(S * S);
  const occ    = new Uint8Array(S * S);

  function roundSquareDist(x, y, rx, ry, cr) {
    const qx = Math.max(Math.abs(x) - (rx - cr), 0);
    const qy = Math.max(Math.abs(y) - (ry - cr), 0);
    return Math.hypot(qx, qy) - cr;
  }

  // Thick dark microfiber cleaning pad rim peeking underneath body
  for (let y = -48; y <= 52; y++) for (let x = -50; x <= 50; x++) {
    const d = roundSquareDist(x, y - 3, 49.5, 47.0, 16);
    if (d <= 0) {
      const sx = cx + x, sy = cy + y;
      const weave = ((sx + sy) & 1) === 0 ? 0.08 : -0.05;
      sprite[sy * S + sx] = sampleRamp(R_DARK, (y > 38 ? 0.25 : 0.45) + weave, sx, sy, 0.28);
      occ[sy * S + sx] = 1;
    }
  }

  // Slim rounded-square glossy white robot housing! (92x86)
  for (let y = -44; y <= 44; y++) for (let x = -46; x <= 46; x++) {
    const d = roundSquareDist(x, y, 45.5, 42.5, 15.5);
    if (d > 0) continue;
    const sx = cx + x, sy = cy + y;
    const noise = (hash2(sx, sy) - 0.5) * 0.02;
    let v = 0.84 - (y / 86) * 0.24 - (x / 92) * 0.20 + noise;
    if (d > -4.5) v += (y < 0 || x < -20) ? 0.14 : -0.22;
    // Recessed clean chamfer seam framing top deck
    const dIn = roundSquareDist(x, y, 34.5, 31.0, 9.5);
    if (Math.abs(dIn) < 0.9) v = 0.22;
    else if (dIn > 0 && dIn < 2.2 && (x < 0 || y < 0)) v = 0.98;
    sprite[sy * S + sx] = sampleRamp(R_WHT, v, sx, sy, 0.36);
    occ[sy * S + sx] = 1;
  }

  // Corner bumper cliff-detection optical sensor dots
  for (const [sx0, sy0] of [[-28, -22], [28, -22], [-28, 22], [28, 22]]) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) sprite[(cy + sy0 + dy) * S + (cx + sx0 + dx)] = R_DARK[dy < 0 ? 2 : 0];
    }
  }

  // Sculpted raised dark ergonomic carry grip handle bar near top center
  for (let y = -24; y <= -11; y++) for (let x = -18; x <= 18; x++) {
    if ((y === -24 || y === -11) && Math.abs(x) > 15) continue;
    const sy = cy + y, sx = cx + x;
    if (y > -12) sprite[sy * S + sx] = R_WHT[0];
    else {
      const ty = (y + 24) / 12;
      sprite[sy * S + sx] = sampleRamp(R_DARK, 0.68 - ty * 0.44 - (x > 12 ? 0.18 : 0), sx, sy, 0.28);
    }
  }
  // Drop shadow directly under handle bar
  for (let y = -10; y <= -7; y++) for (let x = -16; x <= 16; x++) {
    sprite[(cy + y) * S + (cx + x)] = R_WHT[y === -10 ? 0 : 1];
  }
  sprite[(cy - 37) * S + (cx - 34)] = WHITE;
  sprite[(cy - 37) * S + (cx - 33)] = WHITE;

  // Selective outline around static robot body
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) continue;
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        sprite[i] = y > 118 ? OUT_D : y < 44 ? OUT_L : OUT_M;
      }
    }
  }

  let bx0 = S, bx1 = 0, by0 = S, by1 = 0;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    if (sprite[y * S + x]) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const slideY = Math.round(Math.sin(phase) * 11.5);
    const pulse = 0.5 + 0.5 * Math.sin(phase * 2);
    out.fill(0);

    // 1. Soft blue motion wake trail lines glowing smoothly below sliding robot!
    if (Math.cos(phase) < 0.1) {
      const strength = Math.max(0, -Math.cos(phase));
      for (let i = 0; i < 3; i++) {
        const tx = 48 + i * 34;
        const len = Math.round(6 + strength * 10);
        for (let k = 0; k < len; k++) {
          const py = cy + slideY + 56 + k;
          if (py >= S - 4) break;
          const dither = (BAYER[((py & 3) << 2) | (tx & 3)] / 16) < (1 - k / len);
          if (dither) {
            out[py * S + tx] = k < 4 ? R_BLUE[4] : R_BLUE[2];
            out[py * S + tx + 1] = k < 3 ? R_BLUE[3] : R_BLUE[1];
          }
        }
      }
    }

    // 2. Blit smoothly shifted robot housing
    for (let y = by0; y <= by1; y++) {
      const dy = y + slideY;
      if (dy < 2 || dy >= S - 2) continue;
      const src = y * S, dst = dy * S;
      for (let x = bx0; x <= bx1; x++) {
        const c = sprite[src + x];
        if (c) out[dst + x] = c;
      }
    }

    // 3. Central brightly glowing circular blue LED power ring button!
    const btnY = cy + 12 + slideY;
    for (let dy = -13; dy <= 13; dy++) for (let dx = -13; dx <= 13; dx++) {
      const d = Math.hypot(dx, dy);
      const px = cx + dx, py = btnY + dy;
      if (d <= 11.2 && d >= 8.2) {
        let bv = 0.42 + pulse * 0.50;
        if (d > 10.2) bv -= 0.18;
        out[py * S + px] = sampleRamp(R_BLUE, bv, px, py, 0.25);
      } else if (d < 8.2 && d >= 5.2) {
        out[py * S + px] = R_DARK[1];
      } else if (d < 5.2) {
        let bv = 0.50 + pulse * 0.46;
        out[py * S + px] = sampleRamp(R_BLUE, bv, px, py, 0.25);
      } else if (d <= 13.0 && pulse > 0.35 && (BAYER[((py & 3) << 2) | (px & 3)] / 16) < pulse * 0.55) {
        out[py * S + px] = R_BLUE[2];
      }
    }
    out[(btnY - 2) * S + (cx - 2)] = WHITE;

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return windowrobot_hi;
},
function(){
const futoncleaner_hi = (() => {
  // Futon Cleaner 12fps / 32 frames
  const S = 164;
  const N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function sampleRamp(ramp, v, x, y, amt = 0.4) {
    const b = (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * amt;
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + 0.5 + b), 0, ramp.length - 1)];
  }

  const R_WHT  = [hex("#6d7590"), hex("#969fb8"), hex("#bdc5d9"), hex("#d8deec"), hex("#eaedf5"), hex("#f5f7fb"), hex("#ffffff")];
  const R_SKY  = [hex("#1f649c"), hex("#3896cc"), hex("#62c0ec"), hex("#9ee0f8"), hex("#d2f2ff")];
  const R_UV   = [hex("#4b1682"), hex("#782cc8"), hex("#a852f2"), hex("#d496ff"), hex("#f0d4ff"), hex("#ffffff")];
  const R_GLAS = [hex("#4a8ab8"), hex("#82bade"), hex("#bae0f6"), hex("#e6f6ff"), hex("#ffffff")];
  const R_DARK = [hex("#121420"), hex("#222638"), hex("#3a405a"), hex("#566084")];
  const OUT_D  = hex("#1d1428");
  const OUT_M  = hex("#372d4a");
  const OUT_L  = hex("#635e82");
  const WHITE  = hex("#ffffff");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const glideX = Math.round(Math.sin(phase) * 8.0);
    const uvPulse = 0.5 + 0.5 * Math.sin(phase * 2);
    const cx = 82 + glideX;

    const buf = new Uint32Array(S * S);
    const occ = new Uint8Array(S * S);

    // 1. Lower dark suction nozzle base skirt (y:96..113)
    for (let y = 96; y <= 113; y++) for (let dx = -46; dx <= 50; dx++) {
      if (y === 113 && (dx < -40 || dx > 44)) continue;
      const sx = cx + dx;
      const u = (dx + 46) / 96;
      if (y >= 107 && y <= 111 && Math.abs(dx) <= 28) {
        // Glowing purple UV-C sanitizing bar strip recessed under skirt!
        buf[y * S + sx] = sampleRamp(R_UV, 0.45 + uvPulse * 0.52, sx, y, 0.25);
      } else if (y >= 96 && y <= 101) {
        buf[y * S + sx] = sampleRamp(R_SKY, 0.78 - (y - 96) * 0.08 - (u > 0.76 ? 0.22 : 0), sx, y, 0.3);
      } else {
        buf[y * S + sx] = sampleRamp(R_DARK, 0.42 - ((y - 101) / 12) * 0.30, sx, y, 0.28);
      }
      occ[y * S + sx] = 1;
    }

    // 2. Sweeping aerodynamic white & sky-blue upper shell hood arching rightward! (y:52..97)
    for (let dx = -44; dx <= 48; dx++) {
      const u = (dx + 44) / 92;
      const topY = Math.round(96 - Math.sin(Math.pow(u, 0.72) * Math.PI) * 43);
      for (let y = topY; y <= 96; y++) {
        const sx = cx + dx;
        const ty = (y - topY) / Math.max(1, 96 - topY);
        const noise = (hash2(sx, y) - 0.5) * 0.02;
        if (y >= 82 && y <= 90 && u > 0.14 && u < 0.94) {
          // Crisp sky-blue accent racing band curving along body flank!
          let sv = 0.72 - ((y - 82) / 8) * 0.45 - (u > 0.78 ? 0.18 : 0);
          if (y === 82) sv = 0.92;
          buf[y * S + sx] = sampleRamp(R_SKY, sv, sx, y, 0.3);
        } else {
          let v = 0.90 - ty * 0.32 - (u > 0.84 ? (u - 0.84) * 1.4 : 0) + noise;
          if (y <= topY + 3) v = 0.98;
          else if (y >= 91) v -= 0.16;
          buf[y * S + sx] = sampleRamp(R_WHT, v, sx, y, 0.36);
        }
        occ[y * S + sx] = 1;
      }
    }

    // 3. Raised ergonomic curved white carry handle arching atop body left-center!
    for (let i = 0; i <= 72; i++) {
      const p = i / 72;
      const hx = cx - 41 + p * 59;
      const hy = 63 - Math.sin(p * Math.PI) * 25;
      for (let dy = -3; dy <= 5; dy++) for (let dx = -2; dx <= 2; dx++) {
        const sx = Math.round(hx + dx), sy = Math.round(hy + dy);
        buf[sy * S + sx] = sampleRamp(R_WHT, 0.90 - ((dy + 3) / 8) * 0.50, sx, sy, 0.3);
        occ[sy * S + sx] = 1;
      }
    }
    // Small glowing sky-blue power switch dot atop handle crest
    for (let dy = -2; dy <= 2; dy++) for (let dx = -5; dx <= 5; dx++) {
      if (Math.hypot(dx / 4.8, dy / 2.2) <= 1.0) {
        buf[(39 + dy) * S + (cx - 12 + dx)] = dy < 0 ? WHITE : R_SKY[2];
      }
    }

    // 4. Translucent cyan round removable dust cup inset near right front nose!
    for (let dy = -12; dy <= 12; dy++) for (let dx = -14; dx <= 14; dx++) {
      const d = Math.hypot(dx / 13.5, dy / 11.0);
      if (d > 1.0) continue;
      const sx = cx + 18 + dx, sy = 71 + dy;
      if (d > 0.80) {
        buf[sy * S + sx] = sampleRamp(R_SKY, 0.65 - (dx + dy) * 0.03, sx, sy, 0.25);
      } else {
        let gv = 0.55 - (dx + dy) * 0.025;
        if (dx < -2 && dy < -2 && d < 0.72) gv = 0.92;
        buf[sy * S + sx] = sampleRamp(R_GLAS, gv, sx, sy, 0.3);
      }
    }
    buf[65 * S + (cx + 12)] = WHITE;
    buf[65 * S + (cx + 13)] = WHITE;

    // 5. Selective outline around appliance
    out.set(buf);
    for (let y = 1; y < S - 1; y++) {
      const r = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = r + x;
        if (occ[i]) continue;
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          out[i] = y > 106 ? OUT_D : y < 44 ? OUT_L : OUT_M;
        }
      }
    }

    // 6. Soft unoutlined violet UV-C sanitizing light beam fanning down toward floor!
    for (let y = 113; y <= 134; y++) {
      const k = (y - 113) / 21;
      const hw = 30 + k * 17;
      for (let dx = Math.ceil(-hw); dx <= Math.floor(hw); dx++) {
        const sx = cx + dx;
        if (sx < 4 || sx >= S - 4 || out[y * S + sx]) continue;
        const edgeFade = 1 - Math.abs(dx) / hw;
        const beamStrength = (1 - k * 0.85) * edgeFade * (0.55 + uvPulse * 0.45);
        const dither = BAYER[((y & 3) << 2) | (sx & 3)] / 16;
        if (beamStrength > dither * 0.95 + 0.06) {
          out[y * S + sx] = k < 0.25 && Math.abs(dx) < 20 && uvPulse > 0.45 ? R_UV[4] : k < 0.55 ? R_UV[2] : R_UV[1];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return futoncleaner_hi;
}
]);
