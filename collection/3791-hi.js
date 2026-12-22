window.pixelBatch("3791-hi",[
function(){
const mriscanner_hi = (() => {
  // MRIスキャナー 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.42) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rWhite = ramp(["#687892", "#8696b0", "#a2b1c8", "#bdc9dd", "#d6e0ef", "#e8eef8", "#f4f7fc", "#ffffff"]);
  const rTunnel = ramp(["#111828", "#1c263e", "#2b3956", "#3d5074"]);
  const rBlue = ramp(["#1a5ca8", "#2d92e8", "#5cc2ff", "#b2e6ff", "#ecfbff"]);
  const rBed = ramp(["#2c72a6", "#4296cf", "#6ab8eb", "#9cd6fa", "#d4f0ff"]);
  const outD = hex("#14192a"), outM = hex("#2e3c58"), outL = hex("#586e92");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  const cx = 71, cy = 72;

  // Rear 3/4 side depth casing of MRI donut gantry
  for (let y = 26; y <= 126; y++) {
    for (let x = 16; x <= 68; x++) {
      const d = Math.hypot((x - 54) / 41, (y - 72) / 48);
      if (d > 1.0 && y < 100) continue;
      if (y >= 100 && x < 23) continue;
      const v = 0.42 - (68 - x) / 52 * 0.24 - (y - 26) / 100 * 0.14;
      setB(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
    }
  }

  // Main white sculpted donut gantry front face
  for (let y = 22; y <= 126; y++) {
    for (let x = 25; x <= 116; x++) {
      const dx = x - cx, dy = y - cy;
      const dOut = Math.hypot(dx / 44.5, dy / 46.8);
      const inFoot = (y >= 98 && y <= 126 && Math.abs(dx) <= 42);
      if (dOut > 1.0 && !inFoot) continue;
      const dBore = Math.hypot(dx / 21.0, (dy + 2) / 24.0);
      if (dBore <= 1.0) continue;
      if (dBore <= 1.25) {
        // Chamfered inner tunnel entrance bezel
        setB(x, y, rWhite[dIdx(0.54 + (dy / 24) * 0.36 - (dBore - 1.0) * 0.4, rWhite.length, x, y)]);
      } else {
        const ny = dy / 46.8, nx = dx / 44.5;
        let v = 0.78 - nx * 0.22 - ny * 0.24;
        if (dOut > 0.90) v -= 0.18;
        if (y >= 119) v -= 0.22;
        if (Math.abs(dOut - 0.73) < 0.036 && dy < -10) {
          setB(x, y, rBlue[2]); // subtle blue accent arc strip on upper gantry
          continue;
        }
        // Subtle seam grooves
        if (y === 98 && Math.abs(dx) > 25) v = 0.32;
        setB(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
      }
    }
  }

  // Pedestal base column for sliding table (bottom-right-front)
  for (let y = 100; y <= 136; y++) {
    for (let x = 99; x <= 126; x++) {
      if (y >= 129) continue;
      const v = 0.72 - (x - 99) / 27 * 0.34 - (y - 100) / 36 * 0.12;
      setB(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
    }
  }
  for (let y = 128; y <= 137; y++) {
    for (let x = 93; x <= 133; x++) {
      setB(x, y, rWhite[dIdx(0.68 - (y - 128) / 9 * 0.42 - (x - 93) / 40 * 0.16, rWhite.length, x, y)]);
    }
  }

  const occ = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const slide = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const glowPulse = 0.55 + 0.45 * Math.sin(u * Math.PI * 4);

    occ.set(bOcc);
    col.set(bCol);

    // Recessed dark bore tunnel interior + pulsing blue LED guide ring
    for (let y = 45; y <= 98; y++) {
      for (let x = 49; x <= 93; x++) {
        const dx = x - cx, dy = y - cy;
        const dBore = Math.hypot(dx / 21.0, (dy + 2) / 24.0);
        if (dBore > 1.0) continue;
        const i = y * S + x;
        occ[i] = 1;
        if (dBore >= 0.77 && dBore <= 0.96) {
          const core = 1 - Math.abs((dBore - 0.865) / 0.10);
          col[i] = rBlue[dIdx(core * 0.58 + glowPulse * 0.46, rBlue.length, x, y)];
        } else {
          const v = 0.22 + (dBore * 0.38) - (dy < 0 ? 0.10 : 0);
          col[i] = rTunnel[dIdx(v, rTunnel.length, x, y)];
        }
      }
    }

    // Sliding sky-blue cushioned patient table entering donut tunnel smoothly
    const bedShift = Math.round(slide * 23);
    const frontX = 144 - bedShift;
    const backX = Math.max(64, 79 - bedShift);

    // White motorized carriage tray beneath mattress
    for (let y = 91; y <= 100; y++) {
      for (let x = backX; x <= frontX; x++) {
        const dBore = Math.hypot((x - cx) / 21.0, (y - cy + 2) / 24.0);
        if (x < 75 && dBore > 0.96) continue;
        const i = y * S + x;
        occ[i] = 1;
        col[i] = rWhite[dIdx(0.84 - (y - 91) / 9 * 0.50, rWhite.length, x, y)];
      }
    }
    // Soft sky-blue patient mattress pad with rounded edge highlight
    for (let y = 82; y <= 90; y++) {
      for (let x = backX; x <= frontX; x++) {
        const dBore = Math.hypot((x - cx) / 21.0, (y - cy + 2) / 24.0);
        if (x < 75 && dBore > 0.96) continue;
        const i = y * S + x;
        occ[i] = 1;
        let v = 0.72 - (y - 82) / 8 * 0.48;
        if (y === 82) v = 0.94;
        col[i] = rBed[dIdx(v, rBed.length, x, y)];
      }
    }

    data.fill(0);
    for (let y = 5; y < S - 5; y++) {
      const row = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = (y > 120 || x > 136) ? outD : (y < 28 ? outL : outM);
        }
      }
    }
    for (let y = 132; y < 142; y++) {
      for (let x = 90; x < 136; x++) {
        const i = y * S + x;
        if (!data[i] && occ[i - S]) data[i] = outD;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mriscanner_hi;
},
function(){
const ultrasound_hi = (() => {
  // 超音波エコー装置 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.42) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rWhite = ramp(["#687892", "#8696b0", "#a2b1c8", "#bdc9dd", "#d6e0ef", "#e8eef8", "#f4f7fc", "#ffffff"]);
  const rDark = ramp(["#111520", "#1e2434", "#313a50", "#4b5772"]);
  const rEcho = ramp(["#0c1018", "#202834", "#404a5a", "#667282", "#919ead", "#bdc9d6", "#e4edf5", "#ffffff"]);
  const rCyan = ramp(["#1c5e8a", "#36b4f0", "#8de0ff", "#e2f8ff"]);
  const outD = hex("#14192a"), outM = hex("#2e3c58"), outL = hex("#586e92");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Twin dual caster wheels under mobile cart
  for (const wx of [41, 94]) {
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.4) continue;
        setB(wx + dx, 137 + dy, d < 2.0 ? rWhite[2] : rDark[dIdx(0.45 - (dx + dy) * 0.08, rDark.length, wx + dx, 137 + dy)]);
      }
    }
  }

  // Wheeled white mobile cart lower cabinet body
  for (let y = 93; y <= 132; y++) {
    for (let x = 32; x <= 105; x++) {
      let v = 0.78 - (x - 32) / 73 * 0.24 - (y - 93) / 39 * 0.16;
      if (x <= 34 || y <= 95) v = 0.96;
      else if (x >= 101 || y >= 129) v -= 0.20;
      if (y === 112 && x >= 38 && x <= 97) v = 0.24;
      if (y === 113 && x >= 38 && x <= 97) v = 0.92;
      // Recessed drawer handle cutout
      if (y >= 100 && y <= 103 && x >= 58 && x <= 78) v = 0.34;
      if (y >= 119 && y <= 122 && x >= 58 && x <= 78) v = 0.34;
      setB(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
    }
  }

  // Sloped top control console keyboard deck
  for (let y = 82; y <= 94; y++) {
    const k = (94 - y) / 12;
    const xL = Math.round(30 + k * 9);
    const xR = Math.round(109 + k * 4);
    for (let x = xL; x <= xR; x++) {
      let v = 0.86 - (x - xL) / 80 * 0.18 - (1 - k) * 0.12;
      if (y >= 86 && y <= 91 && x >= 39 && x <= 89 && ((x % 7) !== 0) && (y !== 88)) {
        setB(x, y, rDark[y === 86 ? 2 : 1]);
        continue;
      }
      setB(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
    }
  }
  // Tiny cyan trackball on console deck
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (Math.hypot(dx, dy) <= 2.3) setB(98 + dx, 89 + dy, rCyan[dx + dy < 0 ? 2 : 1]);
    }
  }

  // Slim vertical monitor support neck pillar
  for (let y = 71; y <= 84; y++) {
    for (let x = 64; x <= 78; x++) setB(x, y, rWhite[dIdx(0.82 - (x - 64) / 14 * 0.42, rWhite.length, x, y)]);
  }

  // Tilted monitor display bezel mounted atop cart
  for (let y = 21; y <= 73; y++) {
    for (let x = 30; x <= 107; x++) {
      const dx = Math.max(0, 33 - x, x - 104);
      const dy = Math.max(0, 24 - y, y - 70);
      if (Math.hypot(dx, dy) > 3.6) continue;
      const isBezel = (x <= 36 || x >= 101 || y <= 27 || y >= 67);
      if (isBezel) {
        let v = 0.78 - (x - 30) / 77 * 0.22 - (y - 21) / 52 * 0.18;
        if (y <= 23 || x <= 32) v = 0.96;
        if (y >= 70 || x >= 104) v -= 0.22;
        setB(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
      } else {
        setB(x, y, rEcho[0]);
      }
    }
  }

  // Curved dark probe cord looping into right side of cart
  for (let i = 0; i <= 42; i++) {
    const k = i / 42;
    const px = 105 + Math.sin(k * Math.PI) * 20;
    const py = 105 + k * 16;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) setB(Math.round(px + dx), Math.round(py + dy), rDark[1]);
    }
  }

  // Side holder bracket + slim handheld ultrasound transducer probe
  for (let y = 85; y <= 88; y++) {
    for (let x = 105; x <= 125; x++) setB(x, y, rWhite[y === 85 ? 6 : 2]);
  }
  for (let y = 59; y <= 105; y++) {
    const hw = y < 70 ? 8.0 - (70 - y) * 0.10 : (y > 93 ? 4.8 : 6.0);
    for (let x = Math.round(126 - hw); x <= Math.round(126 + hw); x++) {
      const nx = (x - 126) / hw;
      setB(x, y, rWhite[dIdx(0.80 - nx * 0.36, rWhite.length, x, y)]);
    }
  }

  // Static selective outline
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 125 || x > 132) ? outD : (y < 26 ? outL : outM);
      }
    }
  }
  for (let y = 136; y < 146; y++) {
    for (let x = 34; x < 102; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const scanA = Math.sin(u * Math.PI * 4) * 0.52;
    const glow = Math.sin(u * Math.PI * 2) > 0;
    data.set(bOut);

    // Flickering grayscale fan-shaped ultrasound echo sector inside monitor (no numbers)
    for (let y = 28; y <= 66; y++) {
      for (let x = 37; x <= 100; x++) {
        const dx = x - 68.5, dy = y - 28;
        const d = Math.hypot(dx, dy);
        const a = Math.atan2(dx, dy);
        let c = rEcho[0];
        if (d >= 4 && d <= 36.5 && Math.abs(a) < 0.62) {
          const pulse = Math.sin(d * 0.42 - u * Math.PI * 4) * 0.5 + 0.5;
          const tissue = Math.sin(dx * 0.28 + u * 6.283) * Math.cos(dy * 0.24 - u * 6.283);
          const lum = pulse * 0.45 + tissue * 0.32 + (1 - d / 44) * 0.35;
          const rayBoost = Math.abs(a - scanA) < 0.08 ? 0.34 : 0;
          c = rEcho[dIdx(lum + rayBoost, rEcho.length, x, y)];
        }
        data[y * S + x] = c;
      }
    }

    // Subtle glowing cyan sensor head tip on handheld probe
    for (let y = 59; y <= 64; y++) {
      for (let x = 120; x <= 132; x++) {
        if (!bOcc[y * S + x]) continue;
        data[y * S + x] = rCyan[glow ? (y <= 61 ? 3 : 2) : 1];
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ultrasound_hi;
},
function(){
const eyechart_hi = (() => {
  // 視力検査表 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.40) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rBoard = ramp(["#8896ae", "#a8b4c9", "#c7d1e0", "#dee5ef", "#eff3f8", "#ffffff"]);
  const rInk = ramp(["#11131f", "#1c2030", "#30364c"]);
  const rSilver = ramp(["#566278", "#8896ae", "#c0ccde", "#edf2f8"]);
  const outD = hex("#141828"), outM = hex("#323e58"), outL = hex("#627292");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Right/bottom depth edge of rigid wall-mounted test chart board
  for (let y = 23; y <= 145; y++) {
    for (let x = 119; x <= 126; x++) {
      setB(x, y, rBoard[dIdx(0.28 - (x - 119) * 0.04, rBoard.length, x, y)]);
    }
  }
  for (let y = 139; y <= 145; y++) {
    for (let x = 41; x <= 125; x++) {
      setB(x, y, rBoard[dIdx(0.22 - (y - 139) * 0.04, rBoard.length, x, y)]);
    }
  }

  // Main glossy white vertical eye chart board
  for (let y = 19; y <= 141; y++) {
    for (let x = 39; x <= 121; x++) {
      const dx = Math.max(0, 42 - x, x - 118);
      const dy = Math.max(0, 22 - y, y - 138);
      if (Math.hypot(dx, dy) > 3.6) continue;
      const nx = (x - 39) / 82, ny = (y - 19) / 122;
      let v = 0.88 - nx * 0.14 - ny * 0.10;
      if (y <= 22 || x <= 42) v = 0.98;
      if (y >= 137 || x >= 117) v -= 0.18;
      // Subtle molded inner border bezel frame
      if ((x === 45 || x === 115) && y >= 25 && y <= 135) v -= 0.12;
      if ((y === 25 || y === 135) && x >= 45 && x <= 115) v -= 0.12;
      setB(x, y, rBoard[dIdx(v, rBoard.length, x, y)]);
    }
  }

  // Brushed corner mounting screw rivets
  for (const [sx, sy] of [[47, 27], [113, 27], [47, 133], [113, 133]]) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.2) {
          setB(sx + dx, sy + dy, (dx === 0 && dy === 0) ? rInk[2] : rSilver[dx + dy < 0 ? 3 : 1]);
        }
      }
    }
  }

  // Subtle horizontal guide separator hairlines between rows (no numbers/letters!)
  for (const hy of [63, 102]) {
    for (let x = 51; x <= 109; x += 2) setB(x, hy, rBoard[1]);
  }

  // Static outline
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 130 || x > 120) ? outD : (y < 24 ? outL : outM);
      }
    }
  }
  for (let y = 140; y < 149; y++) {
    for (let x = 38; x < 128; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  function drawLandoltC(buf, cx, cy, rOuter, rInner, gapAng) {
    const ir = Math.ceil(rOuter) + 1;
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rOuter || d < rInner) continue;
        let da = Math.atan2(dy, dx) - gapAng;
        da = ((da + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        if (Math.abs(da) < 0.41) continue;
        buf[Math.round(cy + dy) * S + Math.round(cx + dx)] = (d > rOuter - 1.1 || d < rInner + 0.9) ? rInk[1] : rInk[0];
      }
    }
  }

  // Bake static top and bottom Landolt C rows
  drawLandoltC(bOut, 80, 44, 17.5, 10.2, Math.PI * 0.5);
  drawLandoltC(bOut, 56, 117, 8.2, 4.3, Math.PI);
  drawLandoltC(bOut, 80, 117, 8.2, 4.3, -Math.PI * 0.5);
  drawLandoltC(bOut, 104, 117, 8.2, 4.3, 0);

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

    data.set(bOut);

    // Subtle soft diagonal sheen sliding faintly on glossy acrylic surface
    const sheenX = 52 + ((t / N) * 120) % 120;
    for (let y = 26; y <= 134; y++) {
      const sx = Math.round(sheenX - (y - 26) * 0.35);
      if (sx >= 46 && sx <= 114) {
        const idx = y * S + sx;
        if (data[idx] !== rInk[0] && data[idx] !== rInk[1] && data[idx] !== rBoard[1]) {
          data[idx] = rBoard[5];
        }
      }
    }

    // Hero rotating middle Landolt C ring!
    drawLandoltC(data, 80, 82, 14.2, 8.0, centerAng);

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return eyechart_hi;
},
function(){
const surgicaltray_hi = (() => {
  // 膿盆と鉗子 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.42) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rSteel = ramp(["#3f4b62", "#586680", "#73829e", "#91a0bc", "#b2c0d8", "#d2dceb", "#edf2f9", "#ffffff"]);
  const outD = hex("#14192a"), outM = hex("#303d58"), outL = hex("#5c6e8e");

  function kidneyDist(x, y) {
    const nx = (x - 82) / 59.5;
    const curveY = 91 - nx * nx * 17.2;
    const ny = (y - curveY) / 32.0;
    const widthMod = 1.0 - Math.exp(-nx * nx * 4.5) * 0.18;
    return Math.hypot(nx, ny / widthMod);
  }

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  const rimPts = [];
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Outer curved stainless steel kidney basin skirt
  for (let y = 86; y <= 133; y++) {
    for (let x = 20; x <= 144; x++) {
      const d = kidneyDist(x, y - 11.5);
      if (d <= 0.96 && y >= 98) {
        const nx = (x - 82) / 60;
        const sheen = Math.exp(-Math.pow((nx + 0.42) * 3.0, 2)) * 0.34;
        const v = 0.44 - nx * 0.20 - (y - 98) / 35 * 0.30 + sheen;
        setB(x, y, rSteel[dIdx(v, rSteel.length, x, y)]);
      }
    }
  }

  // Flared metallic tray rim & concave reflective basin interior
  for (let y = 41; y <= 123; y++) {
    for (let x = 18; x <= 146; x++) {
      const d = kidneyDist(x, y);
      if (d > 1.0) continue;
      if (d >= 0.80) {
        const nx = (x - 82) / 62, ny = (y - 82) / 36;
        const v = 0.68 - nx * 0.26 - ny * 0.28;
        setB(x, y, rSteel[dIdx(v, rSteel.length, x, y)]);
        rimPts.push(x, y, v);
      } else {
        const nx = (x - 82) / 56, ny = (y - 82) / 30;
        const wall = d > 0.62 ? (y < 86 ? -0.26 : 0.08) : 0;
        const sheen = Math.exp(-Math.pow((nx + 0.32) * 2.5, 2)) * 0.22;
        const v = 0.56 - nx * 0.16 - ny * 0.12 + wall + sheen;
        setB(x, y, rSteel[dIdx(v, rSteel.length, x, y)]);
      }
    }
  }

  // Static selective outline
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 110 || x > 136) ? outD : (y < 52 ? outL : outM);
      }
    }
  }
  for (let y = 122; y < 138; y++) {
    for (let x = 22; x < 142; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  function drawLine(x0, y0, x1, y1, r) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2.2);
    const ir = Math.ceil(r) + 1;
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k;
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (Math.hypot(dx, dy) > r) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          data[py * S + px] = rSteel[dIdx(0.76 - (dy / r) * 0.42, rSteel.length, px, py)];
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const pinch = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const sheenPos = Math.sin(u * Math.PI * 2) * 58;
    data.set(bOut);

    // Gliding pure-white specular gleam sweeping across steel basin rim
    for (let k = 0; k < rimPts.length; k += 3) {
      const x = rimPts[k], y = rimPts[k + 1], v = rimPts[k + 2];
      const sd = Math.abs((x - 82) - sheenPos);
      if (sd < 10.5) {
        data[y * S + x] = rSteel[dIdx(v + (1 - sd / 10.5) * 0.58, rSteel.length, x, y)];
      }
    }

    // Slender surgical hemostat forceps resting diagonally across basin
    const spread = 1.8 + pinch * 6.0;
    // Soft cast shadow on basin floor
    for (let s = 0; s <= 40; s++) {
      const k = s / 40;
      const sx = Math.round(50 + k * 74);
      const sy = Math.round(93 - k * 42);
      data[sy * S + sx] = rSteel[1];
      data[(sy + 1) * S + sx] = rSteel[1];
    }

    drawLine(48, 89, 121, 48 - spread, 2.3);
    drawLine(52, 100, 126, 52 + spread, 2.3);

    // Pivot hinge rivet pin
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.2) continue;
        data[(74 + dy) * S + (87 + dx)] = rSteel[d < 1.4 ? 7 : 2];
      }
    }

    // Twin chrome circular finger loops cleanly framed on left
    for (const [lx, ly] of [[41, 94], [52, 107]]) {
      for (let a = 0; a < 48; a++) {
        const ang = (a / 48) * Math.PI * 2;
        const rx = lx + Math.cos(ang) * 8.0;
        const ry = ly + Math.sin(ang) * 6.8;
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            data[Math.round(ry + oy) * S + Math.round(rx + ox)] = rSteel[dIdx(0.72 - (Math.cos(ang) + Math.sin(ang)) * 0.25, rSteel.length, Math.round(rx + ox), Math.round(ry + oy))];
          }
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return surgicaltray_hi;
},
function(){
const scalpel_hi = (() => {
  // 手術用メス 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.42) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rSteel = ramp(["#3f4b62", "#596782", "#7585a0", "#95a4be", "#b6c4da", "#d6e0ef", "#eff4fa", "#ffffff"]);
  const rBlade = ramp(["#6b829c", "#96b2cc", "#c4dcf0", "#e6f4ff", "#ffffff"]);
  const outD = hex("#14192a"), outM = hex("#303d58"), outL = hex("#5c6e8e");

  const occ = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const tilt = Math.sin(u * Math.PI * 2) * 0.055;
    const glintK = 1.15 - ((u * 1.4) % 1.4);
    const ca = Math.cos(tilt - 0.72), sa = Math.sin(tilt - 0.72);
    const pivX = 82, pivY = 82;

    occ.fill(0);

    for (let s = -71; s <= 71; s += 0.5) {
      let wTop = 0, wBot = 0;
      const isBlade = s >= 23;
      if (!isBlade) {
        if (s < -62) {
          const cap = Math.sqrt(Math.max(0, 1 - Math.pow((-62 - s) / 9.5, 2)));
          wTop = -7.8 * cap; wBot = 7.8 * cap;
        } else if (s < 7) {
          wTop = -7.8 + (s + 62) * 0.025;
          wBot = 7.8 - (s + 62) * 0.025;
        } else {
          wTop = -6.0 + (s - 7) * 0.14;
          wBot = 6.0 - (s - 7) * 0.14;
        }
      } else {
        const bk = (s - 23) / 48;
        wTop = -5.0 + bk * 3.6;
        wBot = 8.6 * Math.pow(Math.sin(Math.pow(1 - bk, 0.72) * Math.PI * 0.85), 0.75) + wTop + 1.1;
        if (bk < 0.08) wBot = 7.1;
      }

      const normK = (s + 71) / 142;
      const glintD = Math.abs(normK - glintK);

      for (let w = wTop; w <= wBot; w += 0.5) {
        const px = Math.round(pivX + s * ca - w * sa);
        const py = Math.round(pivY + s * sa + w * ca);
        if (px < 6 || px >= S - 6 || py < 6 || py >= S - 6) continue;
        const idx = py * S + px;
        occ[idx] = 1;

        if (glintD < 0.048) {
          col[idx] = glintD < 0.024 ? rBlade[4] : rBlade[3];
          continue;
        }

        if (isBlade) {
          const edge = (w - wTop) / Math.max(1, wBot - wTop);
          let v = 0.25 + edge * 0.55;
          if (w > wBot - 2.3) v = 0.96; // razor-sharp ground bevel highlight
          else if (w < wTop + 1.8) v = 0.14;
          col[idx] = rBlade[dIdx(v, rBlade.length, px, py)];
        } else {
          const nw = (w - wTop) / Math.max(1, wBot - wTop);
          let v = 0.76 - nw * 0.56 + Math.exp(-Math.pow((nw - 0.25) * 3.5, 2)) * 0.24;
          // Anti-slip milled grip grooves across handle center
          if (s >= -42 && s <= 0 && (Math.floor(s) % 6 === 0 || Math.floor(s) % 6 === 1) && Math.abs(w) < 5.0) {
            v = 0.18;
          }
          // Recessed blade mounting slot tang near bolster
          if (s >= 9 && s <= 21 && Math.abs(w) < 1.6) {
            v = 0.12;
          }
          col[idx] = rSteel[dIdx(v, rSteel.length, px, py)];
        }
      }
    }

    data.fill(0);
    for (let y = 5; y < S - 5; y++) {
      const row = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = (y > 90 || x < 60) ? outD : (y < 48 ? outL : outM);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return scalpel_hi;
},
function(){
const hearingaid_hi = (() => {
  // 補聴器 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.42) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rBeige = ramp(["#6e5440", "#8e6e54", "#b28e70", "#cfac8c", "#e4c9ac", "#f3e1cc", "#fbf1e4", "#ffffff"]);
  const rTube = ramp(["#6aa4c8", "#94c6e4", "#c2e2f6", "#e6f5ff", "#ffffff"]);
  const rWave = ramp(["#42b2f5", "#86d6ff", "#ccf0ff"]);
  const outD = hex("#261a20"), outM = hex("#523e3e"), outL = hex("#8a7066");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Clear curved sound tube arching from upper-right ear hook down to clear ear-dome
  for (let i = 0; i <= 76; i++) {
    const k = i / 76;
    const cx = 75 + Math.sin(k * 2.2) * 32 + k * 9;
    const cy = 27 + k * 87;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) > 2.4) continue;
        setB(Math.round(cx + dx), Math.round(cy + dy), rTube[dIdx(0.76 - (dx + dy) * 0.16, rTube.length, Math.round(cx + dx), Math.round(cy + dy))]);
      }
    }
  }

  // Round translucent silicone ear-dome tip at bottom end of tube
  const ex = 98, ey = 119;
  for (let dy = -14; dy <= 14; dy++) {
    for (let dx = -14; dx <= 14; dx++) {
      const d = Math.hypot(dx / 13.8, dy / 12.4);
      if (d > 1.0) continue;
      const nx = dx / 13.8, ny = dy / 12.4;
      const spec = Math.exp(-Math.pow(nx + 0.36, 2) * 10 - Math.pow(ny + 0.36, 2) * 10) * 0.48;
      let v = 0.62 - d * 0.34 - (nx + ny) * 0.18 + spec;
      if (d > 0.85) v = 0.16;
      setB(ex + dx, ey + dy, rTube[dIdx(v, rTube.length, ex + dx, ey + dy)]);
    }
  }

  // Pale-beige curved comma/magatama BTE hearing aid body
  const bodyPts = [];
  for (let i = 0; i <= 112; i++) {
    const k = i / 112;
    const ang = -1.35 + k * 2.65;
    const cx = 73 - Math.cos(ang) * 32;
    const cy = 82 + Math.sin(ang) * 45.5;
    const rad = 7.4 + Math.sin(k * Math.PI) * 11.8 + (k > 0.6 ? 3.4 : 0);
    const ir = Math.ceil(rad) + 1;
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dx = -ir; dx <= ir; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        const nx = dx / rad, ny = dy / rad;
        const v = 0.62 - nx * 0.34 - ny * 0.24 - (d > rad * 0.86 && nx > 0 ? 0.22 : 0);
        setB(px, py, rBeige[dIdx(v, rBeige.length, px, py)]);
        if (nx < 0.05 && d < rad * 0.82) bodyPts.push(px, py, v);
      }
    }
  }
  // Subtle rocker volume switch slit & battery door seam
  for (let y = 68; y <= 87; y++) {
    setB(39, y, rBeige[0]);
    setB(40, y, rBeige[1]);
  }
  for (let x = 42; x <= 48; x++) setB(x, 101, rBeige[0]);

  // Static selective outline
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 110 || x > 98) ? outD : (y < 40 ? outL : outM);
      }
    }
  }

  function drawArcWave(cx, cy, rad, a0, a1, cIdx, fade) {
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * (i / steps);
      const px = Math.round(cx + Math.cos(a) * rad);
      const py = Math.round(cy + Math.sin(a) * rad);
      if (px < 10 || px >= S - 10 || py < 10 || py >= S - 10) continue;
      if (fade && ((px + py) & 1) === 0) continue;
      const c = rWave[cIdx];
      data[py * S + px] = c;
      data[(py + 1) * S + px] = c;
      data[py * S + (px + 1)] = rWave[Math.min(2, cIdx + 1)];
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const sheenY = 40 + ((u * 96) % 96);
    data.set(bOut);

    // Gliding silky pearlescent sheen traveling along outer beige curve
    for (let k = 0; k < bodyPts.length; k += 3) {
      const px = bodyPts[k], py = bodyPts[k + 1], v = bodyPts[k + 2];
      const sd = Math.abs(py - sheenY);
      if (sd < 6.0) {
        data[py * S + px] = rBeige[dIdx(v + (1 - sd / 6.0) * 0.42, rBeige.length, px, py)];
      }
    }

    // Two soft sky-blue sound wave arcs gently pulsing outward on upper-right (no black border)
    for (let w = 0; w < 2; w++) {
      const p = (u + w * 0.5) % 1;
      if (p > 0.85) continue;
      const rad = 18 + p * 30;
      const cIdx = p < 0.38 ? 0 : p < 0.65 ? 1 : 2;
      drawArcWave(96, 59, rad, -0.85, 0.45, cIdx, p > 0.62);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hearingaid_hi;
},
function(){
const surgicallamp_hi = (() => {
  // 手術用無影灯 12fps・36コマ
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.42) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rWhite = ramp(["#687892", "#8696b0", "#a2b1c8", "#bdc9dd", "#d6e0ef", "#e8eef8", "#f4f7fc", "#ffffff"]);
  const rSilver = ramp(["#4e5970", "#72809c", "#9caac2", "#cad5e6", "#f0f4fa"]);
  const rLens = ramp(["#b2d2ee", "#cde6fa", "#e2f2ff", "#f2f9ff", "#ffffff"]);
  const rBeam = ramp(["#dceeff", "#edf6ff", "#f8fcff", "#ffffff"]);
  const outD = hex("#14192a"), outM = hex("#2e3c58"), outL = hex("#586e92");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Overhead articulated white ceiling mount arm
  for (let y = 17; y <= 48; y++) {
    for (let x = 75; x <= 89; x++) {
      const nx = (x - 82) / 7;
      setB(x, y, rWhite[dIdx(0.80 - nx * 0.36, rWhite.length, x, y)]);
    }
  }
  // Pivot collar rings along arm
  for (const cy of [34, 45]) {
    for (let y = cy; y <= cy + 4; y++) {
      for (let x = 71; x <= 93; x++) {
        setB(x, y, rSilver[dIdx(0.68 - (x - 71) / 22 * 0.42 - (y - cy) * 0.08, rSilver.length, x, y)]);
      }
    }
  }

  // Outer sculpted upper white canopy rim behind lamp face
  for (let dy = -34; dy <= 28; dy++) {
    for (let dx = -50; dx <= 50; dx++) {
      if (Math.hypot(dx / 49.6, (dy + 4.5) / 30.8) <= 1.0) {
        const v = 0.88 - (dy + 34) / 62 * 0.36 - (dx / 50) * 0.14;
        setB(82 + dx, 71 + dy, rWhite[dIdx(v, rWhite.length, 82 + dx, 71 + dy)]);
      }
    }
  }

  // Tilted circular lamp housing face facing viewer
  const cx = 82, cy = 77;
  for (let dy = -32; dy <= 32; dy++) {
    for (let dx = -49; dx <= 49; dx++) {
      const d = Math.hypot(dx / 49.0, dy / 30.8);
      if (d > 1.0) continue;
      let v = 0.78 - (dy / 30.8) * 0.14 - (dx / 49.0) * 0.12;
      if (d >= 0.86) v = (dy > 8 || dx > 20) ? 0.28 : 0.94;
      else if (d < 0.24) v = 0.56;
      setB(cx + dx, cy + dy, rWhite[dIdx(v, rWhite.length, cx + dx, cy + dy)]);
    }
  }

  // Static selective outline
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 95 || x > 125) ? outD : (y < 24 ? outL : outM);
      }
    }
  }

  // Precompute 6 flower-arranged circular LED lens pod centers
  const pods = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    pods.push([Math.round(cx + Math.cos(a) * 27.8), Math.round(cy + Math.sin(a) * 16.8)]);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const glow = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    data.set(bOut);

    // Soft pure-white diffused illumination cone fanning downward (solid dithered pixels, no outline)
    if (glow > 0.10) {
      const beamH = Math.round(18 + glow * 30);
      for (let dy = 0; dy <= beamH; dy++) {
        const y = 104 + dy;
        if (y > 148) break;
        const spread = 30 + dy * 1.48;
        const fade = dy / Math.max(1, beamH);
        for (let x = Math.round(82 - spread); x <= Math.round(82 + spread); x++) {
          if (x < 16 || x >= S - 16) continue;
          if (data[y * S + x]) continue;
          const xn = Math.abs(x - 82) / spread;
          const lum = (1 - fade) * (1 - xn * 0.45) * (0.45 + glow * 0.55);
          if (lum < 0.12) continue;
          if (lum > 0.56 || (lum > 0.30 && ((x + y) & 1) === 0) || (lum <= 0.30 && ((x & 1) === 0 && (y & 1) === 0))) {
            data[y * S + x] = rBeam[dIdx(lum, rBeam.length, x, y)];
          }
        }
      }
    }

    // 6 bright LED emitter lens pods arranged like a crisp flower ring
    for (let p = 0; p < 6; p++) {
      const [lx, ly] = pods[p];
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -11; dx <= 11; dx++) {
          const d = Math.hypot(dx / 10.2, dy / 7.8);
          if (d > 1.0) continue;
          const px = lx + dx, py = ly + dy;
          if (d >= 0.80) {
            data[py * S + px] = rSilver[dIdx(0.54 - (dx + dy) * 0.04, rSilver.length, px, py)];
          } else {
            const v = clamp(0.42 + glow * 0.72 - d * (0.65 - glow * 0.25), 0, 1);
            data[py * S + px] = rLens[dIdx(v, rLens.length, px, py)];
          }
        }
      }
    }

    // Central sterile brushed-silver adjustment handle nub
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.6) continue;
        data[(cy + dy) * S + (cx + dx)] = rSilver[dIdx(0.76 - (dx + dy) * 0.08, rSilver.length, cx + dx, cy + dy)];
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return surgicallamp_hi;
},
function(){
const hospitalbed_hi = (() => {
  // 医療用電動ベッド 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.42) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rWhite = ramp(["#687892", "#8696b0", "#a2b1c8", "#bdc9dd", "#d6e0ef", "#e8eef8", "#f4f7fc", "#ffffff"]);
  const rDark = ramp(["#151a26", "#232a3c", "#354058", "#4d5a76"]);
  const rSheet = ramp(["#2c6ea0", "#4296ce", "#68b6ea", "#9cd4fa", "#d0eeff", "#f0f9ff"]);
  const outD = hex("#14192a"), outM = hex("#2e3c58"), outL = hex("#586e92");

  const occ = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);
  function setP(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    occ[i] = 1;
    col[i] = c;
  }

  function drawCaster(cx) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx / 5.0, dy / 5.8);
        if (d > 1.0) continue;
        setP(cx + dx, 136 + dy, d < 0.36 ? rWhite[4] : rDark[dIdx(0.45 - (dx + dy) * 0.08, rDark.length, cx + dx, 136 + dy)]);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const raise = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const ang = raise * 0.74;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    occ.fill(0);

    // Dual caster wheels & heavy motorized under-bed undercarriage frame
    drawCaster(34);
    drawCaster(128);
    for (let y = 116; y <= 129; y++) {
      for (let x = 31; x <= 131; x++) {
        if (y >= 126 && x > 42 && x < 120) continue;
        const v = 0.44 - (y - 116) / 13 * 0.28;
        setP(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
      }
    }
    // Hydraulic scissor lift actuator arm
    for (let y = 107; y <= 121; y++) {
      for (let x = 64; x <= 100; x++) {
        setP(x, y, rDark[dIdx(0.55 - (y - 107) / 14 * 0.42, rDark.length, x, y)]);
      }
    }

    // Left footboard upright white panel
    for (let y = 84; y <= 118; y++) {
      for (let x = 18; x <= 27; x++) {
        const nx = (x - 18) / 9;
        setP(x, y, rWhite[dIdx(0.90 - nx * 0.52, rWhite.length, x, y)]);
      }
    }
    // Right headboard upright white panel (head side is right!)
    for (let y = 70; y <= 118; y++) {
      for (let x = 135; x <= 144; x++) {
        const nx = (x - 135) / 9;
        setP(x, y, rWhite[dIdx(0.88 - nx * 0.52, rWhite.length, x, y)]);
      }
    }

    // Static lower bed deck & left leg mattress section (x: 27..89)
    for (let y = 95; y <= 105; y++) {
      for (let x = 27; x <= 135; x++) {
        setP(x, y, rWhite[dIdx(0.86 - (y - 95) / 10 * 0.58, rWhite.length, x, y)]);
      }
    }
    for (let y = 84; y <= 94; y++) {
      for (let x = 29; x <= 89; x++) {
        if (x >= 79 && x <= 87) {
          // Folded crisp white top sheet cuff
          setP(x, y, rWhite[dIdx(0.94 - (y - 84) / 10 * 0.24, rWhite.length, x, y)]);
        } else {
          setP(x, y, rSheet[dIdx(0.76 - (y - 84) / 10 * 0.54, rSheet.length, x, y)]);
        }
      }
    }

    // Articulated motorized right backrest rising smoothly around pivot (89, 93)
    const pivX = 89, pivY = 93;
    for (let s = 0; s <= 45; s += 0.5) {
      for (let h = -11; h <= 1; h += 0.5) {
        const px = Math.round(pivX + s * ca + h * sa);
        const py = Math.round(pivY - s * sa + h * ca);
        if (px > 144 || py < 36) continue;
        if (h >= -1) {
          setP(px, py, rWhite[3]);
        } else if (s >= 29 && s <= 44 && h <= -4) {
          setP(px, py, rWhite[dIdx(0.92 - (h + 11) / 7 * 0.26, rWhite.length, px, py)]);
        } else {
          setP(px, py, rSheet[dIdx(0.76 - (h + 11) / 11 * 0.54, rSheet.length, px, py)]);
        }
      }
    }
    // Plump soft white pillow following backrest angle
    for (let s = 31; s <= 43; s += 0.5) {
      for (let h = -18; h <= -10; h += 0.5) {
        if (Math.hypot((s - 37) / 6.6, (h + 12.2) / 6.4) > 1.0) continue;
        const px = Math.round(pivX + s * ca + h * sa);
        const py = Math.round(pivY - s * sa + h * ca);
        setP(px, py, rWhite[dIdx(0.96 - (h + 18) / 8 * 0.26, rWhite.length, px, py)]);
      }
    }

    // Protective white safety side rail bars along front edge
    for (let y = 77; y <= 81; y++) {
      for (let x = 41; x <= 101; x++) setP(x, y, rWhite[dIdx(0.94 - (y - 77) * 0.14, rWhite.length, x, y)]);
    }
    for (let y = 90; y <= 93; y++) {
      for (let x = 41; x <= 101; x++) setP(x, y, rWhite[dIdx(0.84 - (y - 90) * 0.14, rWhite.length, x, y)]);
    }
    for (const rx of [43, 61, 80, 98]) {
      for (let y = 78; y <= 98; y++) {
        for (let dx = 0; dx < 4; dx++) setP(rx + dx, y, rWhite[dIdx(0.88 - dx * 0.18, rWhite.length, rx + dx, y)]);
      }
    }

    data.fill(0);
    for (let y = 5; y < S - 5; y++) {
      const row = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = (y > 125 || x > 140) ? outD : (y < 60 ? outL : outM);
        }
      }
    }
    for (let y = 136; y < 146; y++) {
      for (let x = 24; x < 140; x++) {
        const i = y * S + x;
        if (!data[i] && occ[i - S]) data[i] = outD;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hospitalbed_hi;
},
function(){
const pillorganizer_hi = (() => {
  // 週間お薬ケース 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.42) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rCase = ramp(["#76869e", "#95a5bd", "#b8c6d9", "#d6e0ed", "#eaf0f8", "#f6f9fc", "#ffffff"]);
  const dayRamps = [
    ramp(["#2162a8", "#3484d8", "#5eb0f4", "#a2d8ff", "#dcf2ff"]), // Blue
    ramp(["#1a7f8c", "#2cb4c4", "#5adce6", "#a8f2f8", "#e2fdff"]), // Cyan
    ramp(["#247e3c", "#3cb85c", "#6ee084", "#b2f5bc", "#e4ffea"]), // Green
    ramp(["#a87a14", "#dca822", "#f6ce42", "#ffe688", "#fff7cc"]), // Yellow
    ramp(["#a84b14", "#dc7222", "#f89844", "#ffca8e", "#ffecd4"]), // Orange
    ramp(["#9e2b60", "#d84c8e", "#f478b4", "#ffb4d6", "#ffe4f2"]), // Pink
    ramp(["#523094", "#7b4ec6", "#a278e6", "#d0b6fa", "#efe4ff"]), // Purple
  ];
  const outD = hex("#181a2c"), outM = hex("#36405e"), outL = hex("#687696");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Translucent frosted white 7-compartment organizer base body (x: 16..148, y: 86..126)
  for (let y = 86; y <= 126; y++) {
    for (let x = 16; x <= 148; x++) {
      if ((x === 16 || x === 148) && y >= 124) continue;
      let v = 0.72 - (y - 86) / 40 * 0.28 - (x - 16) / 132 * 0.14;
      if (y <= 88 || x <= 18) v = 0.94;
      if (x >= 146) v = 0.28;
      // Vertical translucent divider ribs separating 7 compartments
      const rel = x - 18;
      if (rel > 0 && rel < 126 && (rel % 18 === 0 || rel % 18 === 1)) {
        v = rel % 18 === 0 ? 0.24 : 0.90;
      } else if (rel >= 0 && rel < 126 && (rel % 18) >= 4 && (rel % 18) <= 13 && y >= 106 && y <= 118) {
        // Soft faint silhouette of round tablets visible through frosted front wall
        const px = (rel % 18) - 8.5, py = y - 112;
        if (Math.hypot(px / 4.2, py / 5.2) < 1.0) v = 0.94;
      }
      setB(x, y, rCase[dIdx(v, rCase.length, x, y)]);
    }
  }

  const occ = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);

  function drawPill(cx, cy) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx / 4.8, dy / 3.8);
        if (d > 1.0) continue;
        const px = cx + dx, py = cy + dy;
        const v = 0.88 - (dx / 5) * 0.18 - (dy / 4) * 0.34;
        col[py * S + px] = d > 0.84 ? outM : rCase[dIdx(v, rCase.length, px, py)];
      }
    }
    // Classic crisp pill score line
    for (let dx = -3; dx <= 3; dx++) col[cy * S + (cx + dx)] = rCase[2];
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let lidOpen = 0;
    if (t < 8) lidOpen = t / 7;
    else if (t < 28) lidOpen = 1;
    else if (t < 36) lidOpen = 1 - (t - 28) / 7;

    occ.set(bOcc);
    col.set(bCol);

    // 7 colorful compartment snap lids across top deck (no letters/numbers!)
    for (let i = 0; i < 7; i++) {
      const bx = 18 + i * 18;
      if (i === 0 && lidOpen > 0.15) {
        // Open interior frosted bay cavity revealing 2 white round tablets!
        for (let y = 66; y <= 85; y++) {
          for (let x = bx; x < bx + 18; x++) {
            const idx = y * S + x;
            occ[idx] = 1;
            const rim = y === 66 || x === bx || x === bx + 17;
            col[idx] = rCase[rim ? 1 : 2];
          }
        }
        if (lidOpen > 0.28) {
          drawPill(bx + 6, 79);
          drawPill(bx + 12, 74);
        }
      } else {
        const rLid = dayRamps[i];
        for (let y = 66; y <= 85; y++) {
          const ny = (y - 66) / 19;
          for (let x = bx; x < bx + 18; x++) {
            const idx = y * S + x;
            occ[idx] = 1;
            const nx = (x - bx) / 17;
            let v = 0.62 - ny * 0.28 - nx * 0.16;
            if (y <= 68) v = 0.90 - nx * 0.14;
            if (x === bx + 17) v = 0.14;
            if (y === 85) v = 0.08;
            if (y === 82 || y === 83) v = 0.80; // molded snap thumb-lip
            col[idx] = rLid[dIdx(v, rLid.length, x, y)];
          }
        }
      }
    }

    // Animated leftmost blue hinged snap lid flipping upward!
    if (lidOpen > 0.15) {
      const lidH = Math.max(6, Math.round(lidOpen * 30));
      const lidTop = 65 - lidH;
      const rBlue = dayRamps[0];
      for (let y = lidTop; y <= 65; y++) {
        const ny = (y - lidTop) / lidH;
        for (let x = 18; x <= 35; x++) {
          const idx = y * S + x;
          occ[idx] = 1;
          let v = 0.72 - ny * 0.36 - (x - 18) / 17 * 0.18;
          if (y <= lidTop + 2 || x === 18) v = 0.94;
          if (x === 35) v = 0.22;
          col[idx] = rBlue[dIdx(v, rBlue.length, x, y)];
        }
      }
    }

    data.fill(0);
    for (let y = 5; y < S - 5; y++) {
      const row = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = (y > 116 || x > 142) ? outD : (y < 60 ? outL : outM);
        }
      }
    }
    for (let y = 120; y < 131; y++) {
      for (let x = 14; x < 150; x++) {
        const i = y * S + x;
        if (!data[i] && occ[i - S]) data[i] = outD;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pillorganizer_hi;
},
function(){
const dentalchair_hi = (() => {
  // 歯科診療チェア 12fps・48コマ
  const S = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ramp(s) { return s.map(hex); }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.42) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rWhite = ramp(["#687892", "#8696b0", "#a2b1c8", "#bdc9dd", "#d6e0ef", "#e8eef8", "#f4f7fc", "#ffffff"]);
  const rCush = ramp(["#25689a", "#388ec7", "#5cb2e8", "#8cd0fa", "#c2eaff", "#e8f8ff"]);
  const rLamp = ramp(["#d6eef8", "#fff0be", "#fff8dc", "#ffffff"]);
  const rDark = ramp(["#1c2232", "#343e56", "#54627e"]);
  const outD = hex("#14192a"), outM = hex("#2e3c58"), outL = hex("#586e92");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  function drawTube(bufOcc, bufCol, x0, y0, x1, y1, r, rList) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2.2);
    const ir = Math.ceil(r) + 1;
    for (let i = 0; i <= steps; i++) {
      const k = i / Math.max(1, steps);
      const cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k;
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (Math.hypot(dx, dy) > r) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          if (px < 6 || px >= S - 6 || py < 6 || py >= S - 6) continue;
          const idx = py * S + px;
          bufOcc[idx] = 1;
          bufCol[idx] = rList[dIdx(0.68 - ((dx + dy) / (r * 2.1)) * 0.50, rList.length, px, py)];
        }
      }
    }
  }

  // Tall white overhead lamp mast & angled arm behind chair
  drawTube(bOcc, bCol, 102, 132, 102, 50, 4.2, rWhite);
  drawTube(bOcc, bCol, 102, 50, 129, 29, 3.6, rWhite);
  // White overhead dental operating lamp head pointing down-left toward seat
  for (let dy = -9; dy <= 7; dy++) {
    for (let dx = -12; dx <= 12; dx++) {
      const d = Math.hypot(dx / 11.6, dy / 8.0);
      if (d > 1.0) continue;
      if (dy >= 3 && dx < 4) setB(130 + dx, 31 + dy, rLamp[dy >= 5 ? 3 : 1]);
      else setB(130 + dx, 31 + dy, rWhite[dIdx(0.84 - (dx / 12) * 0.22 - (dy / 8) * 0.24, rWhite.length, 130 + dx, 31 + dy)]);
    }
  }

  // Small white cuspidor / rinse bowl side console mounted to pedestal
  for (let y = 73; y <= 105; y++) {
    for (let x = 100; x <= 130; x++) {
      const v = 0.84 - (x - 100) / 30 * 0.34 - (y - 73) / 32 * 0.14;
      setB(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
    }
  }
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -12; dx <= 12; dx++) {
      const d = Math.hypot(dx / 11.4, dy / 5.0);
      if (d > 1.0) continue;
      setB(118 + dx, 71 + dy, rWhite[dIdx(dy < 0 ? 0.36 : 0.90, rWhite.length, 118 + dx, 71 + dy)]);
    }
  }

  // Sturdy white hydraulic base plate & lift column
  for (let y = 125; y <= 142; y++) {
    for (let x = 50; x <= 110; x++) {
      if ((x === 50 || x === 110) && y >= 139) continue;
      const v = 0.84 - (y - 125) / 17 * 0.48 - (x - 50) / 60 * 0.14;
      setB(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
    }
  }
  for (let y = 102; y <= 126; y++) {
    for (let x = 64; x <= 91; x++) {
      const nx = (x - 64) / 27;
      setB(x, y, rWhite[dIdx(0.84 - nx * 0.50, rWhite.length, x, y)]);
    }
  }

  // Right-facing sky-blue cushioned seat pan & angled leg rest
  drawTube(bOcc, bCol, 60, 102, 100, 100, 3.6, rWhite); // underside molded shell
  drawTube(bOcc, bCol, 61, 95, 100, 93, 8.2, rCush);
  drawTube(bOcc, bCol, 100, 93, 134, 111, 7.2, rCush);

  const occ = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const recline = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const backAng = 0.25 + recline * 0.65;
    const sa = Math.sin(backAng), ca = Math.cos(backAng);

    occ.set(bOcc);
    col.set(bCol);

    // Articulated sky-blue cushioned backrest reclining smoothly around pivot (61, 95)
    const px = 61, py = 95;
    for (let s = 0; s <= 52; s += 0.5) {
      for (let w = -8.4; w <= 8.4; w += 0.5) {
        const bx = Math.round(px - s * sa + w * ca);
        const by = Math.round(py - s * ca - w * sa);
        if (bx < 15 || by < 24) continue;
        const idx = by * S + bx;
        occ[idx] = 1;
        if (w < -4.2) {
          // Molded white hard outer backrest shell
          col[idx] = rWhite[dIdx(0.76 - (w + 8.4) / 4.2 * 0.28, rWhite.length, bx, by)];
        } else {
          col[idx] = rCush[dIdx(0.56 + (w + 4.2) / 12.6 * 0.38 - (s / 52) * 0.14, rCush.length, bx, by)];
        }
      }
    }

    // Plump contoured sky-blue headrest cushion atop backrest
    const hx = px - 55 * sa, hy = py - 55 * ca;
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 7.4) continue;
        const qx = Math.round(hx + dx), qy = Math.round(hy + dy);
        const idx = qy * S + qx;
        occ[idx] = 1;
        col[idx] = rCush[dIdx(0.72 - (dx + dy) / 12 * 0.42, rCush.length, qx, qy)];
      }
    }

    // Small dark pivot hub & sturdy white armrest
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dy) <= 3.1) {
          const idx = (95 + dy) * S + (61 + dx);
          occ[idx] = 1;
          col[idx] = rDark[dx + dy < 0 ? 2 : 0];
        }
      }
    }
    for (const ax of [68, 91]) {
      for (let y = 89; y <= 98; y++) {
        for (let dx = 0; dx < 4; dx++) {
          const idx = y * S + (ax + dx);
          occ[idx] = 1;
          col[idx] = rWhite[dIdx(0.84 - dx * 0.18, rWhite.length, ax + dx, y)];
        }
      }
    }
    drawTube(occ, col, 66, 86, 94, 86, 2.8, rWhite);

    data.fill(0);
    for (let y = 5; y < S - 5; y++) {
      const row = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = (y > 125 || x > 138) ? outD : (y < 36 ? outL : outM);
        }
      }
    }
    for (let y = 136; y < 146; y++) {
      for (let x = 46; x < 114; x++) {
        const i = y * S + x;
        if (!data[i] && occ[i - S]) data[i] = outD;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dentalchair_hi;
}
]);
