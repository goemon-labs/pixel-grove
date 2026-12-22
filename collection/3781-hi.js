window.pixelBatch("3781-hi",[
function(){
const magneticstirrer_hi = (() => {
  // マグネチックスターラー 12fps・36コマ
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
  function dIdx(v, len, x, y, sp = 0.44) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }

  const rWhite = ramp(["#687892", "#8696b0", "#a2b1c8", "#bdc9dd", "#d6e0ef", "#e8eef8", "#f4f7fc", "#ffffff"]);
  const rGlass = ramp(["#6da3c7", "#96c7e5", "#bde0f5", "#def1fc", "#f5fbff", "#ffffff"]);
  const rLiq = ramp(["#154c86", "#1e6bb2", "#2d8cd6", "#4db0f2", "#84ceff", "#beebff", "#e8f8ff", "#ffffff"]);
  const rDark = ramp(["#1f2636", "#354058", "#505d78", "#74839e"]);
  const greenOn = hex("#3ee07c"), greenHi = hex("#cbffe0");
  const outD = hex("#14192b"), outM = hex("#2e3c58"), outL = hex("#586e92");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // White square magnetic stirrer hotplate top deck (3/4 oblique)
  for (let y = 91; y <= 115; y++) {
    const k = (y - 91) / 24;
    const xL = Math.round(37 - k * 12);
    const xR = Math.round(127 + k * 12);
    for (let x = xL; x <= xR; x++) {
      let v = 0.84 - (x - xL) / 110 * 0.16 - k * 0.12;
      if (y === 91 || x === xL) v = 0.96;
      if (x === xR || y === 115) v = 0.56;
      setB(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
    }
  }
  // Front vertical skirt fascia
  for (let y = 115; y <= 141; y++) {
    for (let x = 25; x <= 139; x++) {
      if ((x === 25 || x === 139) && y >= 139) continue;
      let v = 0.64 - (y - 115) / 26 * 0.34 - (x - 25) / 114 * 0.12;
      if (y <= 117) v = 0.94;
      setB(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
    }
  }
  // Rubber feet under base corners
  for (const fx of [32, 120]) {
    for (let y = 141; y <= 144; y++) {
      for (let x = fx; x <= fx + 12; x++) setB(x, y, rDark[y === 141 ? 1 : 0]);
    }
  }
  // Front speed rotary dial knob & glowing green power lamp
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 6.2) continue;
      if (d > 4.6) setB(46 + dx, 128 + dy, rDark[dx + dy < 0 ? 3 : 0]);
      else setB(46 + dx, 128 + dy, rWhite[dIdx(0.76 - (dx + dy) * 0.08, rWhite.length, 46 + dx, 128 + dy)]);
    }
  }
  for (let i = -3; i <= 0; i++) setB(46, 128 + i, rDark[0]);
  for (let dy = 0; dy < 4; dy++) {
    for (let dx = 0; dx < 5; dx++) {
      setB(116 + dx, 126 + dy, dx === 0 && dy === 0 ? greenHi : greenOn);
    }
  }

  // Clear cylindrical glass beaker body
  const bxL = 48, bxR = 116, bTop = 27, bBot = 105;
  // Tiny pouring spout lip upper-left
  for (let y = 26; y <= 31; y++) {
    for (let x = 42; x <= 50; x++) {
      if (x - 42 < (y - 26) * 0.8) continue;
      setB(x, y, rGlass[dIdx(y <= 28 ? 0.90 : 0.48, rGlass.length, x, y)]);
    }
  }
  for (let y = bTop; y <= bBot; y++) {
    for (let x = bxL; x <= bxR; x++) {
      const nx = (x - 82) / 34;
      let v = 0.56 - Math.abs(nx) * 0.42;
      if (y <= bTop + 3) v = nx < 0.2 ? 0.94 - Math.max(0, nx) * 0.3 : 0.32;
      setB(x, y, rGlass[dIdx(v, rGlass.length, x, y)]);
    }
  }
  // Beaker elliptical rim ring bottom
  for (let dy = -5; dy <= 7; dy++) {
    for (let dx = -34; dx <= 34; dx++) {
      if (Math.hypot(dx / 34, dy / 6.4) <= 1.0) {
        setB(82 + dx, bBot + dy, rGlass[dIdx(0.40 - (dy / 6.4) * 0.28, rGlass.length, 82 + dx, bBot + dy)]);
      }
    }
  }

  // Static selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 125 || x > 134) ? outD : (y < 34 ? outL : outM);
      }
    }
  }
  for (let y = 138; y < 148; y++) {
    for (let x = 22; x < 142; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 8;
    data.set(bOut);

    // Swirling vivid blue liquid with concave spinning vortex funnel inside beaker
    for (let y = 47; y <= bBot + 3; y++) {
      for (let x = bxL + 2; x <= bxR - 2; x++) {
        const nx = (x - 82) / 32;
        const dip = Math.exp(-nx * nx * 6.2) * 15.0;
        const ripple = Math.sin(nx * 5.2 + spin) * 1.9;
        const surfY = 53.5 + dip + ripple;
        if (y < Math.round(surfY)) continue;

        const depth = (y - 47) / 60;
        const funnelW = (1 - (y - 52) / 56) * 0.56 + 0.14;
        const spiral = Math.sin((y - 52) * 0.34 - spin + nx * 3.0);
        let v = 0.50 - Math.abs(nx) * 0.28 - depth * 0.24;
        if (Math.abs(nx) < funnelW && spiral > 0.0) v += 0.22;
        if (Math.abs(nx) < funnelW * 0.44 && y < 90) v += 0.28;
        // Surface foam meniscus crest
        if (Math.abs(y - surfY) < 2.4) v = Math.max(v, Math.abs(nx) > 0.25 ? 0.92 : 0.72);
        data[y * S + x] = rLiq[dIdx(v, rLiq.length, x, y)];
      }
    }

    // Spinning white PTFE capsule stir bar at bottom of beaker
    const halfLen = Math.max(4, Math.round(Math.abs(Math.cos(spin)) * 15.0));
    const sy = bBot - 1;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -halfLen; dx <= halfLen; dx++) {
        const cap = Math.abs(dx) > halfLen - 2 && Math.hypot(Math.abs(dx) - (halfLen - 2), dy) > 2.2;
        if (cap) continue;
        const v = 0.86 - (dy + 2) * 0.16 - (Math.abs(dx) > halfLen - 3 && Math.sin(spin) < 0 ? 0.18 : 0);
        data[(sy + dy) * S + (82 + dx)] = rWhite[dIdx(v, rWhite.length, 82 + dx, sy + dy)];
      }
    }

    // Crisp vertical glass specular highlights & volume graduation ticks
    for (let y = 34; y <= 102; y++) {
      data[y * S + 54] = rGlass[5];
      data[y * S + 55] = rGlass[5];
      if ((y & 1) === 0 && y < 94) data[y * S + 57] = rGlass[4];
      if (y > 44 && y < 98 && (y - 44) % 11 === 0) {
        const tickW = ((y - 44) % 22 === 0) ? 8 : 5;
        for (let dx = 0; dx < tickW; dx++) {
          data[y * S + (bxR - 3 - dx)] = rGlass[5];
          data[(y + 1) * S + (bxR - 3 - dx)] = rGlass[1];
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return magneticstirrer_hi;
},
function(){
const seismograph_hi = (() => {
  // 地震計 12fps・36コマ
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

  const rMetal = ramp(["#151824", "#242a3b", "#384158", "#505c78", "#6f7d9c", "#97a5c0"]);
  const rSilver = ramp(["#4e5970", "#72809c", "#9caac2", "#cad5e6", "#eef3fa", "#ffffff"]);
  const rPaper = ramp(["#a8b2c4", "#c8d0de", "#e0e5ee", "#f1f4f9", "#ffffff"]);
  const rGrid = hex("#b4cce0");
  const rRed = ramp(["#7e1620", "#c82432", "#f03c46", "#ff8488", "#ffdedc"]);
  const outD = hex("#111320"), outM = hex("#283046"), outL = hex("#4c5874");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Heavy cast-metal instrument base plate
  for (let y = 114; y <= 140; y++) {
    for (let x = 18; x <= 146; x++) {
      if ((x === 18 || x === 146) && y >= 137) continue;
      let v = 0.42 - (y - 114) / 26 * 0.28 - (x - 18) / 128 * 0.08;
      if (y <= 116) v = 0.80;
      else if (y === 117) v = 0.62;
      else if (y >= 136) v = 0.12;
      // Subtle recessed bevel border on front apron
      if (y >= 122 && y <= 133 && (x === 24 || x === 140)) v = 0.16;
      setB(x, y, rMetal[dIdx(v, rMetal.length, x, y)]);
    }
  }
  // Tiny leveling screws along front base
  for (const sx of [29, 135]) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.3) setB(sx + dx, 128 + dy, rSilver[dx + dy < 0 ? 4 : 1]);
      }
    }
  }

  // Right drum support pillar bracket
  for (let y = 59; y <= 115; y++) {
    for (let x = 127; x <= 139; x++) {
      setB(x, y, rMetal[dIdx(0.56 - (x - 127) / 12 * 0.42, rMetal.length, x, y)]);
    }
  }

  // Metallic top & bottom drum end caps & vertical steel axle
  for (let y = 23; y <= 31; y++) {
    for (let x = 93; x <= 97; x++) setB(x, y, rSilver[dIdx(0.76 - (x - 93) * 0.16, rSilver.length, x, y)]);
  }
  for (let y = 29; y <= 33; y++) {
    for (let x = 61; x <= 128; x++) {
      setB(x, y, rSilver[dIdx(0.68 - (x - 61) / 67 * 0.36 - (y - 29) * 0.08, rSilver.length, x, y)]);
    }
  }
  for (let y = 111; y <= 115; y++) {
    for (let x = 61; x <= 128; x++) {
      setB(x, y, rSilver[dIdx(0.56 - (x - 61) / 67 * 0.36 - (y - 111) * 0.10, rSilver.length, x, y)]);
    }
  }

  // Left upright sensor frame stanchion
  for (let y = 34; y <= 115; y++) {
    for (let x = 27; x <= 41; x++) {
      setB(x, y, rMetal[dIdx(0.58 - (x - 27) / 14 * 0.44, rMetal.length, x, y)]);
    }
  }
  // Suspended circular silver pivot collar on stanchion
  for (let dy = -9; dy <= 9; dy++) {
    for (let dx = -9; dx <= 9; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 9.2) continue;
      setB(34 + dx, 71 + dy, rSilver[dIdx(d > 7.2 ? 0.34 : 0.72 - (dx + dy) * 0.05, rSilver.length, 34 + dx, 71 + dy)]);
    }
  }

  // Build static outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 125 || x > 142) ? outD : (y < 32 ? outL : outM);
      }
    }
  }
  for (let y = 136; y < 146; y++) {
    for (let x = 16; x < 148; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  function quake(yPhase) {
    const s = Math.sin(yPhase * 1.45) * 9.0 + Math.sin(yPhase * 3.3) * 4.8;
    const env = Math.max(0.25, Math.pow(Math.sin(yPhase * 0.25), 2));
    return s * env;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const scrollPhase = u * Math.PI * 4;
    const penDx = quake(scrollPhase);
    data.set(bOut);

    // Rotating cylindrical white chart paper drum with grid lines & scrolling red seismogram!
    for (let y = 34; y <= 110; y++) {
      const paperLine = Math.floor((y + u * 56) % 14) === 0;
      const wavePhase = scrollPhase - (y - 71) * 0.15;
      const targetX = 94.5 + quake(wavePhase);
      for (let x = 64; x <= 125; x++) {
        const nx = (x - 94.5) / 30.5;
        const sheen = Math.exp(-Math.pow((nx + 0.24) * 2.5, 2)) * 0.34;
        let c = rPaper[dIdx(0.62 - nx * 0.26 - Math.pow(Math.abs(nx), 2) * 0.22 + sheen, rPaper.length, x, y)];
        if (paperLine && Math.abs(nx) < 0.94) c = rGrid;
        if (y >= 36 && y <= 108) {
          const distW = Math.abs(x - targetX);
          if (distW < 1.35) c = rRed[2];
          else if (distW < 2.1 && y >= 71) c = rRed[1];
        }
        data[y * S + x] = c;
      }
      // Subtle vertical border outlines for paper cylinder
      data[y * S + 63] = outM;
      data[y * S + 126] = outD;
    }

    // Slender silver stylus arm reaching horizontally from pivot to vibrating red pen
    const nibX = Math.round(94.5 + penDx);
    const nibY = 71;
    for (let x = 36; x <= nibX; x++) {
      const k = (x - 36) / Math.max(1, nibX - 36);
      const ay = Math.round(71 - Math.sin(k * Math.PI) * 2.2);
      data[ay * S + x] = rSilver[5];
      data[(ay + 1) * S + x] = rSilver[3];
      if (x < nibX - 10) data[(ay + 2) * S + x] = rSilver[1];
    }

    // Crisp red recording nib holder resting right on active trace line
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 && Math.abs(dy) > 2) continue;
        const c = (dy < -1 && dx < 1) ? rRed[4] : (dy > 2 ? rRed[0] : rRed[2]);
        data[(nibY + dy) * S + (nibX + dx)] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return seismograph_hi;
},
function(){
const oscilloscope_hi = (() => {
  // オシロスコープ 12fps・36コマ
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

  const rGray = ramp(["#515a6e", "#6c768c", "#8892a8", "#a4aec4", "#c0cadc", "#d8e0ee", "#eef2f8"]);
  const rDark = ramp(["#151a24", "#212a36", "#313d4e", "#46546a"]);
  const rCrt = ramp(["#091c12", "#0f2e1e", "#18462d", "#246440", "#3a8858"]);
  const rWave = ramp(["#3da832", "#72dc44", "#b2f868", "#e2ffa4", "#ffffff"]);
  const rRed = ramp(["#8a1c22", "#d8383c", "#ff7c7c"]);
  const rYel = ramp(["#8f6e18", "#f0c238", "#fff09c"]);
  const rBlue = ramp(["#1d558c", "#3a98e6", "#98d8ff"]);
  const outD = hex("#101420"), outM = hex("#262f42"), outL = hex("#4c5870");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Top brushed-steel carry handle bar
  for (let x = 50; x <= 111; x++) {
    for (let y = 26; y <= 31; y++) {
      setB(x, y, rGray[dIdx(0.86 - (y - 26) * 0.14, rGray.length, x, y)]);
    }
    if (x <= 55 || x >= 106) {
      for (let y = 31; y <= 36; y++) setB(x, y, rDark[x <= 52 || x >= 109 ? 1 : 2]);
    }
  }
  // Rubber base feet
  for (const fx of [26, 110, 129]) {
    for (let y = 132; y <= 137; y++) {
      for (let x = fx; x <= fx + 11; x++) setB(x, y, rDark[y === 132 ? 2 : 0]);
    }
  }

  // 3/4 right side casing depth
  for (let y = 31; y <= 131; y++) {
    for (let x = 131; x <= 146; x++) {
      const k = (x - 131) / 15;
      const topY = 36 - k * 5;
      const botY = 131 - k * 4;
      if (y < topY || y > botY) continue;
      let v = 0.56 - k * 0.34 - (y - topY) / 100 * 0.18;
      if (x === 131) v = 0.12;
      // Side louvered cooling vents
      if (y >= 56 && y <= 112 && x >= 136 && x <= 142 && (y % 5 === 0)) v = 0.06;
      setB(x, y, rGray[dIdx(v, rGray.length, x, y)]);
    }
  }
  // Top casing bevel
  for (let y = 31; y <= 36; y++) {
    const k = (36 - y) / 5;
    const xL = Math.round(20 + k * 11);
    const xR = Math.round(131 + k * 14);
    for (let x = xL; x <= xR; x++) {
      setB(x, y, rGray[dIdx(0.88 - (x - xL) / 120 * 0.18, rGray.length, x, y)]);
    }
  }

  // Main gray horizontal bench oscilloscope chassis front
  for (let y = 36; y <= 131; y++) {
    for (let x = 18; x <= 131; x++) {
      if ((x === 18 || x === 131) && (y === 36 || y === 131)) continue;
      let v = 0.68 - (x - 18) / 113 * 0.16 - (y - 36) / 95 * 0.18;
      if (y <= 38 || x <= 20) v = 0.90;
      else if (y >= 127 || x >= 128) v -= 0.22;
      // Vertical divider groove between CRT screen and control knobs
      if (x === 98 && y >= 42 && y <= 125) v = 0.12;
      if (x === 99 && y >= 42 && y <= 125) v = 0.88;
      setB(x, y, rGray[dIdx(v, rGray.length, x, y)]);
    }
  }

  // Dark CRT bezel frame on left
  for (let y = 46; y <= 119; y++) {
    for (let x = 27; x <= 91; x++) {
      if ((x === 27 || x === 91) && (y === 46 || y === 119)) continue;
      const isRim = (x <= 31 || x >= 87 || y <= 50 || y >= 115);
      if (isRim) {
        const v = (y <= 48 || x <= 29) ? 0.18 : (y >= 117 || x >= 89) ? 0.72 : 0.38;
        setB(x, y, rDark[dIdx(v, rDark.length, x, y)]);
      }
    }
  }

  // Color-coded rotary knobs on right panel (no text/numbers)
  function drawKnob(cx, cy, accent) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.2) continue;
        if (d > 4.6) setB(cx + dx, cy + dy, rDark[dx + dy < 0 ? 3 : 0]);
        else setB(cx + dx, cy + dy, accent[dIdx(0.76 - (dx + dy) * 0.08, accent.length, cx + dx, cy + dy)]);
      }
    }
    setB(cx, cy - 3, accent[2]);
  }
  drawKnob(112, 57, rBlue);
  drawKnob(112, 78, rYel);
  drawKnob(110, 112, rRed);

  // Small calibration buttons & BNC jack terminals
  for (let dy = 0; dy < 4; dy++) {
    for (let dx = 0; dx < 5; dx++) {
      setB(106 + dx, 95 + dy, rWave[dy === 0 ? 2 : 1]);
      setB(118 + dx, 95 + dy, rDark[dy === 0 ? 3 : 1]);
    }
  }
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 3.2) setB(122 + dx, 112 + dy, d < 1.3 ? rDark[0] : rGray[dx + dy < 0 ? 5 : 2]);
    }
  }

  // Static outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 125 || x > 142) ? outD : (y < 36 ? outL : outM);
      }
    }
  }
  for (let y = 132; y < 142; y++) {
    for (let x = 22; x < 142; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const phase = u * Math.PI * 4;
    data.set(bOut);

    // Dark-green phosphor CRT graticule screen
    for (let y = 51; y <= 114; y++) {
      const ny = (y - 82.5) / 31.5;
      for (let x = 32; x <= 86; x++) {
        const nx = (x - 59) / 27;
        const vig = 1 - (nx * nx + ny * ny) * 0.35;
        const isGrid = ((x - 32) % 13 === 0) || ((y - 51) % 16 === 0);
        const isCenter = Math.abs(x - 59) === 0 || Math.abs(y - 82) === 0;
        let c = rCrt[dIdx(0.32 * vig, 3, x, y)];
        if (isCenter) c = rCrt[4];
        else if (isGrid) c = rCrt[3];
        data[y * S + x] = c;
      }
    }

    // Smooth glowing yellow-green sine wave flowing continuously left -> right
    for (let x = 33; x <= 85; x++) {
      const k = (x - 33) / 52;
      const wy = 82.5 - Math.sin(k * Math.PI * 3.0 - phase) * 20.5;
      for (let dy = -3; dy <= 3; dy++) {
        const py = Math.round(wy) + dy;
        if (py <= 51 || py >= 114) continue;
        const ad = Math.abs(dy);
        if (ad === 0) data[py * S + x] = (py < 68 || py > 97) ? rWave[4] : rWave[3];
        else if (ad === 1) data[py * S + x] = rWave[2];
        else if (ad === 2) data[py * S + x] = rWave[1];
        else if (((x + py) & 1) === 0) data[py * S + x] = rWave[0];
      }
    }

    // Faint curved CRT glass reflection streak upper-left corner
    for (let y = 53; y <= 76; y++) {
      const sx = 36 + Math.round((y - 53) * 0.45);
      if (sx < 84 && ((y & 1) === 0)) data[y * S + sx] = rCrt[4];
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return oscilloscope_hi;
},
function(){
const voltmeter_hi = (() => {
  // 電圧計 12fps・48コマ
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
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rCase = ramp(["#0e111b", "#181d2c", "#242b3f", "#333d56", "#485574", "#647498"]);
  const rDial = ramp(["#b8c4d8", "#d6deed", "#eaeff8", "#f6f8fc", "#ffffff"]);
  const rSilver = ramp(["#4e5970", "#7684a0", "#a6b4cc", "#dce5f2", "#ffffff"]);
  const rRed = ramp(["#6e141e", "#b82432", "#e83440", "#ff7c80", "#ffd4d2"]);
  const tickDark = hex("#181e2c"), tickGray = hex("#5f6b82");
  const outD = hex("#0b0d17"), outM = hex("#21273b"), outL = hex("#455070");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Black slanted trapezoidal bench voltmeter case
  for (let y = 29; y <= 137; y++) {
    const k = (y - 29) / 108;
    const xL = Math.round(32 - k * 9);
    const xR = Math.round(132 + k * 9);
    for (let x = xL; x <= xR; x++) {
      if ((x === xL || x === xR) && (y <= 32 || y >= 134)) continue;
      let v = 0.36 - k * 0.14 - (x - xL) / 100 * 0.10 + (hash2(x, y) - 0.5) * 0.03;
      if (y <= 33 || x <= xL + 3) v += 0.24;
      else if (y >= 126 || x >= xR - 4) v -= 0.16;
      // Fold crease dividing meter face & sloped terminal deck
      if (y === 100) v = 0.08;
      if (y === 101) v = 0.62;
      setB(x, y, rCase[dIdx(v, rCase.length, x, y)]);
    }
  }

  // Recessed white fan-shaped analog scale face (no numbers!)
  const px = 82, py = 94;
  for (let y = 41; y <= 94; y++) {
    for (let x = 36; x <= 128; x++) {
      if (y === 41 || x === 36) { setB(x, y, rCase[0]); continue; }
      if (y === 94 || x === 128) { setB(x, y, rCase[4]); continue; }
      const dx = x - px, dy = y - py;
      const d = Math.hypot(dx, dy);
      const a = Math.atan2(dx, -dy);
      let c = rDial[dIdx(0.92 - (94 - y) / 53 * 0.18 - Math.abs(dx) / 92 * 0.10, rDial.length, x, y)];
      if (y <= 45) c = rDial[1];
      if (Math.abs(a) < 1.02) {
        if (Math.abs(d - 38.0) < 1.0) c = tickGray;
        if (Math.abs(d - 33.4) < 1.1 && a > 0.36) c = rRed[2]; // subtle red upper scale arc
        const major = Math.abs(((a + 1.0) * 6) % 1 - 0.5);
        const minor = Math.abs(((a + 1.0) * 18) % 1 - 0.5);
        if (d >= 38.0 && d <= 45.2 && major > 0.44) c = tickDark;
        else if (d >= 38.0 && d <= 41.8 && minor > 0.42) c = tickGray;
      }
      setB(x, y, c);
    }
  }

  // Binding post terminals (RED positive left, BLACK negative right)
  function drawTerminal(cx, cy, isRed) {
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 9.8) continue;
        const qx = cx + dx, qy = cy + dy;
        if (d < 3.4) {
          setB(qx, qy, d < 1.8 ? rCase[0] : rSilver[dx + dy < 0 ? 4 : 1]);
        } else if (d > 7.4) {
          const knurl = Math.sin(Math.atan2(dy, dx) * 16) * 0.12;
          setB(qx, qy, isRed ? rRed[dIdx(0.42 - (dx + dy) * 0.04 + knurl, rRed.length, qx, qy)] : rCase[dIdx(0.32 - (dx + dy) * 0.03 + knurl, rCase.length, qx, qy)]);
        } else {
          setB(qx, qy, isRed ? rRed[dIdx(0.68 - (dx + dy) * 0.05, rRed.length, qx, qy)] : rCase[dIdx(0.48 - (dx + dy) * 0.04, rCase.length, qx, qy)]);
        }
      }
    }
  }
  drawTerminal(54, 121, true);
  drawTerminal(110, 121, false);

  // Build selective outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 125 || x > 140) ? outD : (y < 34 ? outL : outM);
      }
    }
  }
  for (let y = 132; y < 142; y++) {
    for (let x = 20; x < 144; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let ang;
    if (u < 0.42) {
      const k = u / 0.42;
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      ang = -0.78 + e * 1.38;
    } else if (u < 0.65) {
      ang = 0.60 + Math.sin((u - 0.42) * 55) * 0.06;
    } else {
      const k = (u - 0.65) / 0.35;
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      ang = 0.60 - e * 1.38;
    }
    data.set(bOut);

    // Subtle soft diagonal glass reflection sheen across meter face
    for (let y = 43; y <= 84; y++) {
      const sx = 54 + Math.round((y - 43) * 0.72);
      if (sx < 124) {
        data[y * S + sx] = rDial[4];
        data[y * S + (sx + 1)] = rDial[4];
        data[y * S + (sx + 2)] = rDial[3];
      }
    }

    // Slender animated red needle sweeping smoothly across white scale
    const sa = Math.sin(ang), ca = Math.cos(ang);
    for (let r = 0; r <= 40.5; r += 0.5) {
      const nx = Math.round(px + sa * r);
      const ny = Math.round(py - ca * r);
      if (nx > 37 && nx < 127 && ny > 42 && ny < 93) {
        data[ny * S + nx] = r > 28 ? rRed[3] : rRed[2];
        if (r < 22) data[ny * S + (nx + 1)] = rRed[1];
      }
    }
    // Round silver/black pivot cap covering needle root
    for (let dy = -7; dy <= 4; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        if (Math.hypot(dx / 9, dy / 6.5) <= 1.0 && py + dy <= 93) {
          data[(py + dy) * S + (px + dx)] = dy < -1 ? rSilver[dIdx(0.72 - (dx + dy) * 0.06, rSilver.length, px + dx, py + dy)] : rCase[1];
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return voltmeter_hi;
},
function(){
const vandegraaff_hi = (() => {
  // バンデグラフ起電機 12fps・36コマ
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
  const rChrome = ramp(["#3c475f", "#556480", "#71829e", "#90a0bc", "#b2c0d8", "#d2dceb", "#edf2f9", "#ffffff"]);
  const rGlass = ramp(["#7eb4d8", "#aad4ef", "#cde8f8", "#e8f6ff", "#ffffff"]);
  const rBelt = ramp(["#2c3345", "#444e68", "#606e8c"]);
  const rSpark = ramp(["#2c98f0", "#68caff", "#b8ebff", "#ffffff"]);
  const redC = hex("#e83844"), redHi = hex("#ff9e9c");
  const outD = hex("#14192b"), outM = hex("#2f3c58"), outL = hex("#586e92");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // White compact base housing
  for (let y = 117; y <= 145; y++) {
    for (let x = 45; x <= 119; x++) {
      const dx = Math.max(0, 52 - x, x - 112);
      const dy = Math.max(0, 124 - y, y - 138);
      if (Math.hypot(dx, dy) > 8.0) continue;
      let v = 0.78 - (x - 45) / 74 * 0.22 - (y - 117) / 28 * 0.26;
      if (y <= 120 || x <= 48) v = 0.96 - (x - 45) / 74 * 0.14;
      if (y >= 141) v -= 0.22;
      setB(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
    }
  }
  // Red rocker power switch & metallic ground post
  for (let dy = 0; dy < 5; dy++) {
    for (let dx = 0; dx < 6; dx++) setB(59 + dx, 129 + dy, dx === 0 && dy === 0 ? redHi : redC);
  }
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 3.2) setB(105 + dx, 131 + dy, rChrome[dIdx(0.68 - (dx + dy) * 0.08, rChrome.length, 105 + dx, 131 + dy)]);
    }
  }

  // Transparent acrylic column base placeholder (animated belt rendered live)
  for (let y = 69; y <= 118; y++) {
    for (let x = 70; x <= 94; x++) {
      setB(x, y, rGlass[2]);
    }
  }
  // Chrome collar rings at base & top of support column
  for (const cy of [70, 115]) {
    for (let y = cy; y <= cy + 4; y++) {
      for (let x = 66; x <= 98; x++) {
        const nx = (x - 82) / 16;
        const sheen = Math.exp(-Math.pow((nx + 0.42) * 3.0, 2)) * 0.36;
        setB(x, y, rChrome[dIdx(0.56 - nx * 0.26 + sheen - (y - cy) * 0.06, rChrome.length, x, y)]);
      }
    }
  }

  // Sphere outline placeholder
  const cx = 82, cy = 46, r = 27.0;
  for (let dy = -27; dy <= 27; dy++) {
    for (let dx = -27; dx <= 27; dx++) {
      if (Math.hypot(dx, dy) <= r) setB(cx + dx, cy + dy, rChrome[3]);
    }
  }

  // Static selective outline
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 128 || x > 114) ? outD : (y < 40 ? outL : outM);
      }
    }
  }
  for (let y = 139; y < 149; y++) {
    for (let x = 42; x < 122; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  function drawArc(x0, y0, side, seed) {
    let px = x0, py = y0;
    for (let i = 0; i < 6; i++) {
      const nx = px + side * (5 + ((seed + i) % 3));
      const ny = py + (((i * 7 + seed * 3) % 11) - 5);
      const steps = 8;
      for (let s = 0; s <= steps; s++) {
        const qx = Math.round(px + (nx - px) * (s / steps));
        const qy = Math.round(py + (ny - py) * (s / steps));
        if (qx >= 12 && qx < S - 12 && qy >= 12 && qy < 94) {
          data[qy * S + qx] = rSpark[3];
          data[(qy + 1) * S + qx] = rSpark[2];
          data[(qy - 1) * S + qx] = rSpark[1];
        }
      }
      px = nx; py = ny;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const sparkL = (t % 18) < 5;
    const sparkR = ((t + 9) % 18) < 5;
    const flash = sparkL || sparkR;
    const beltOff = Math.floor(u * 24);
    data.set(bOut);

    // Clear column with moving rubber conveyor belt inside
    for (let y = 75; y <= 114; y++) {
      for (let x = 70; x <= 94; x++) {
        const nx = (x - 82) / 12;
        if (x >= 77 && x <= 87) {
          const stripe = ((y + beltOff) % 8 === 0) ? 2 : 1;
          data[y * S + x] = rBelt[stripe];
        } else {
          data[y * S + x] = rGlass[dIdx(0.56 - Math.abs(nx) * 0.44, rGlass.length, x, y)];
        }
      }
      data[y * S + 73] = rGlass[4];
      data[y * S + 74] = rGlass[4];
    }

    // Large gleaming chrome Van de Graaff sphere dome with electric blue bounce sheen!
    for (let dy = -27; dy <= 27; dy++) {
      for (let dx = -27; dx <= 27; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nx = dx / r, ny = dy / r;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const spec = Math.exp(-Math.pow(nx + 0.36, 2) * 10 - Math.pow(ny + 0.38, 2) * 10) * 0.45;
        let v = 0.46 - nx * 0.36 - ny * 0.38 + nz * 0.30 + spec;
        if (ny > 0.45) v += 0.14; // warm floor bounce on chrome bottom
        let c = rChrome[dIdx(v, rChrome.length, cx + dx, cy + dy)];
        if (sparkL && nx < -0.56) c = rSpark[dIdx(flash ? 0.85 : 0.45, rSpark.length, cx + dx, cy + dy)];
        if (sparkR && nx > 0.56) c = rSpark[dIdx(flash ? 0.85 : 0.45, rSpark.length, cx + dx, cy + dy)];
        data[(cy + dy) * S + (cx + dx)] = c;
      }
    }

    // Alternating crackling electrostatic blue-white arcs (no black outline)
    if (sparkL) {
      drawArc(54, 41, -1, t);
      if ((t & 1) === 0) drawArc(56, 57, -1, t + 3);
    }
    if (sparkR) {
      drawArc(110, 41, 1, t + 1);
      if ((t & 1) === 1) drawArc(108, 57, 1, t + 5);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return vandegraaff_hi;
},
function(){
const radiometer_hi = (() => {
  // ラジオメーター 12fps・36コマ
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

  const rGlass = ramp(["#3f6e96", "#649ec4", "#92c8e8", "#c2e4f8", "#e2f4ff", "#f6fcff", "#ffffff"]);
  const rWhite = ramp(["#9aa6ba", "#c4cede", "#e2e9f2", "#f5f8fc", "#ffffff"]);
  const rBlack = ramp(["#111522", "#1e2436", "#313b54", "#4a5878"]);
  const rSilver = ramp(["#58647c", "#8492ac", "#b6c4da", "#e6eef8", "#ffffff"]);
  const outD = hex("#141a2b"), outM = hex("#324764"), outL = hex("#5c7ea0");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Round flared clear glass pedestal foot & stem
  for (let y = 125; y <= 145; y++) {
    for (let x = 51; x <= 113; x++) {
      const dx = (x - 82) / 30, dy = (y - 135) / 9.4;
      if (Math.hypot(dx, dy) > 1.0) continue;
      const v = 0.56 - dx * 0.24 - dy * 0.28 + (Math.hypot(dx, dy) > 0.85 ? -0.18 : 0);
      setB(x, y, rGlass[dIdx(v, rGlass.length, x, y)]);
    }
  }
  for (let y = 102; y <= 132; y++) {
    const w = 8.4 + Math.max(0, (y - 116) * 1.45);
    for (let x = Math.round(82 - w); x <= Math.round(82 + w); x++) {
      const nx = (x - 82) / w;
      const v = 0.62 - nx * 0.30 + (Math.abs(nx) < 0.3 ? 0.16 : 0);
      setB(x, y, rGlass[dIdx(v, rGlass.length, x, y)]);
    }
  }
  // Top glass knob finial
  for (let y = 16; y <= 24; y++) {
    for (let x = 77; x <= 87; x++) {
      if (Math.hypot((x - 82) / 5.0, (y - 20) / 4.2) <= 1.0) {
        setB(x, y, rGlass[dIdx(0.76 - (x - 77) * 0.08 - (y - 16) * 0.05, rGlass.length, x, y)]);
      }
    }
  }

  // Clear vacuum glass sphere bulb
  const cx = 82, cy = 64, r = 42.5;
  for (let dy = -43; dy <= 43; dy++) {
    for (let dx = -43; dx <= 43; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > r) continue;
      setB(cx + dx, cy + dy, rGlass[3]);
    }
  }

  // Static selective outline
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 125 || x > 118) ? outD : (y < 28 ? outL : outM);
      }
    }
  }
  for (let y = 138; y < 149; y++) {
    for (let x = 48; x < 116; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  // Bake spherical glass rim shading
  const bulbPts = [];
  for (let dy = -43; dy <= 43; dy++) {
    for (let dx = -43; dx <= 43; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > r) continue;
      bulbPts.push(dx, dy, d);
    }
  }

  function drawVane(vx, vy, halfW, isWhite) {
    const hw = Math.max(3, Math.round(halfW));
    const iy = Math.round(vy);
    for (let dy = -13; dy <= 13; dy++) {
      const span = Math.max(0, Math.round((1 - Math.abs(dy) / 14.0) * hw));
      for (let dx = -span; dx <= span; dx++) {
        const px = Math.round(vx + dx), py = iy + dy;
        if (dx === -span || dx === span || Math.abs(dy) === 13) {
          data[py * S + px] = outM;
          continue;
        }
        if (isWhite) {
          const v = 0.80 - (dx / Math.max(1, hw)) * 0.25 - (dy / 13) * 0.20;
          data[py * S + px] = rWhite[dIdx(v, rWhite.length, px, py)];
        } else {
          const v = 0.34 - (dx / Math.max(1, hw)) * 0.20 - (dy / 13) * 0.22;
          data[py * S + px] = rBlack[dIdx(v, rBlack.length, px, py)];
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const spin = u * Math.PI * 2;
    data.set(bOut);

    // Clear vacuum glass interior gradient with thin Fresnel rim reflection
    for (let k = 0; k < bulbPts.length; k += 3) {
      const dx = bulbPts[k], dy = bulbPts[k + 1], d = bulbPts[k + 2];
      const nd = d / r;
      let v = 0.72 - nd * 0.32 - (dx + dy) / 120 * 0.16;
      if (nd > 0.89) v = dx + dy < -12 ? 0.96 : 0.16;
      else if (nd > 0.80) v = 0.36;
      data[(cy + dy) * S + (cx + dx)] = rGlass[dIdx(v, rGlass.length, cx + dx, cy + dy)];
    }

    // Slender central glass/steel needle spindle stand inside sphere
    for (let y = 58; y <= 104; y++) {
      data[y * S + 82] = rSilver[y < 72 ? 4 : 2];
      data[y * S + 83] = rSilver[1];
    }

    // 4 spinning diamond-shaped radiometer vanes (white & black faces) sorted back -> front
    const vanes = [];
    for (let i = 0; i < 4; i++) {
      const a = spin + i * (Math.PI / 2);
      const vx = cx + Math.sin(a) * 25.5;
      const depth = Math.cos(a);
      const vy = cy + 2 + depth * 6.8;
      const isWhite = Math.sin(a) > 0;
      const width = Math.abs(Math.cos(a)) * 12.0;
      vanes.push({ vx, vy, depth, isWhite, width });
    }
    vanes.sort((a, b) => a.depth - b.depth);

    for (const v of vanes) {
      const x0 = Math.min(82, Math.round(v.vx));
      const x1 = Math.max(82, Math.round(v.vx));
      const ay = Math.round(v.vy);
      for (let x = x0; x <= x1; x++) {
        data[ay * S + x] = rSilver[3];
        data[(ay + 1) * S + x] = rSilver[1];
      }
      drawVane(v.vx, v.vy, v.width, v.isWhite);
    }

    // Crisp fixed curved specular glass reflection arc upper-left & subtle lower-right bounce
    for (let dy = -36; dy <= -8; dy++) {
      for (let dx = -36; dx <= -8; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 28.5 && d < 33.8) {
          const ang = Math.atan2(dy, dx);
          if (ang > -2.72 && ang < -1.90) {
            data[(cy + dy) * S + (cx + dx)] = rGlass[d > 30 && d < 32.5 ? 6 : 5];
          }
        }
      }
    }
    for (let dy = 14; dy <= 34; dy++) {
      for (let dx = 14; dx <= 34; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 30.5 && d < 33.0 && Math.atan2(dy, dx) > 0.4 && Math.atan2(dy, dx) < 1.1) {
          data[(cy + dy) * S + (cx + dx)] = rGlass[5];
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return radiometer_hi;
},
function(){
const gyroscope_hi = (() => {
  // ジャイロスコープ 12fps・48コマ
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

  const rGold = ramp(["#5a3b0e", "#875a16", "#b88224", "#deb03a", "#f5cf5e", "#ffea9a", "#fff7d2", "#ffffff"]);
  const rSilver = ramp(["#3f4b62", "#5d6c86", "#7d8da8", "#9eacc4", "#c0cce0", "#dee6f3", "#f4f7fc", "#ffffff"]);
  const outD = hex("#181322"), outM = hex("#45353a"), outL = hex("#7a6246");

  const occ = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);
  function setP(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    occ[i] = 1;
    col[i] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const prec = u * Math.PI * 2;
    const tiltX = Math.sin(prec) * 0.40;
    const spin = u * Math.PI * 10;

    occ.fill(0);

    // Sturdy stepped silver pedestal stand at bottom
    for (let y = 130; y <= 145; y++) {
      for (let x = 57; x <= 107; x++) {
        const dx = (x - 82) / 25, dy = (y - 137) / 7.4;
        if (Math.hypot(dx, dy) > 1.0) continue;
        const sheen = Math.exp(-Math.pow((dx + 0.36) * 3.0, 2)) * 0.38;
        setP(x, y, rSilver[dIdx(0.56 - dx * 0.24 - dy * 0.26 + sheen, rSilver.length, x, y)]);
      }
    }
    for (let y = 109; y <= 134; y++) {
      const w = 2.6 + (y - 109) * 0.80;
      for (let x = Math.round(82 - w); x <= Math.round(82 + w); x++) {
        const nx = (x - 82) / Math.max(1, w);
        setP(x, y, rSilver[dIdx(0.62 - nx * 0.38, rSilver.length, x, y)]);
      }
    }

    // Tilted gyroscope center balanced precariously on pinpoint pivot (82, 109)
    const pivX = 82, pivY = 109;
    const axisLen = 46;
    const cx = pivX + Math.sin(tiltX) * axisLen;
    const cy = pivY - Math.cos(tiltX) * axisLen;
    const ca = Math.cos(tiltX), sa = Math.sin(tiltX);
    const toScr = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];

    // Central steel spindle axle piercing gimbal ring and spinning disc
    for (let ly = -44; ly <= 44; ly += 0.5) {
      const [sx, sy] = toScr(0, ly);
      for (let ox = -1; ox <= 2; ox++) {
        setP(Math.round(sx + ox), Math.round(sy), rSilver[dIdx(0.76 - ox * 0.22, rSilver.length, Math.round(sx + ox), Math.round(sy))]);
      }
    }

    // Thick spinning brushed-silver flywheel disc perpendicular to tilted axis
    const discR = 29.0;
    for (let dy = -7.0; dy <= 7.0; dy += 0.5) {
      for (let lx = -discR; lx <= discR; lx += 0.5) {
        const [sx, sy] = toScr(lx, dy);
        const nx = lx / discR;
        const streak = Math.sin(Math.atan2(lx, 10) * 3.0 + spin + lx * 0.14);
        const v = 0.54 - (dy / 7.0) * 0.30 - Math.abs(nx) * 0.18 + streak * 0.22;
        setP(Math.round(sx), Math.round(sy), rSilver[dIdx(v, rSilver.length, Math.round(sx), Math.round(sy))]);
      }
    }

    // Rear half of horizontal golden gimbal arc
    for (let i = -48; i <= 48; i++) {
      const a = (i / 48) * 1.48;
      const rx = Math.sin(a) * 36.5;
      const ry = -Math.cos(prec) * Math.cos(a) * 12.2;
      if (Math.cos(prec) <= 0) {
        const [sx, sy] = toScr(rx, ry);
        for (let oy = -2; oy <= 2; oy++) {
          setP(Math.round(sx), Math.round(sy + oy), rGold[dIdx(0.58 - oy * 0.16, rGold.length, Math.round(sx), Math.round(sy + oy))]);
        }
      }
    }

    // Gleaming outer golden circular gimbal ring framing spinning flywheel!
    const ringR = 38.6;
    const steps = 180;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const rx = Math.cos(a) * ringR;
      const ry = Math.sin(a) * ringR;
      const [sx, sy] = toScr(rx, ry);
      const vBase = 0.56 - (rx + ry) / 70 * 0.36;
      for (let oy = -3; oy <= 3; oy++) {
        for (let ox = -3; ox <= 3; ox++) {
          const d = Math.hypot(ox, oy);
          if (d > 3.2) continue;
          const qx = Math.round(sx + ox), qy = Math.round(sy + oy);
          const v = vBase - ((ox + oy) / 4.2) * 0.24 + (d < 1.2 ? 0.16 : 0);
          setP(qx, qy, rGold[dIdx(v, rGold.length, qx, qy)]);
        }
      }
    }

    // Front half of horizontal golden gimbal arc overlapping disc edge
    for (let i = -48; i <= 48; i++) {
      const a = (i / 48) * 1.48;
      const rx = Math.sin(a) * 36.5;
      const ry = Math.cos(prec) * Math.cos(a) * 12.2;
      const [sx, sy] = toScr(rx, ry);
      for (let oy = -2; oy <= 2; oy++) {
        const qx = Math.round(sx), qy = Math.round(sy + oy);
        const v = 0.62 - oy * 0.16 + Math.cos(a) * 0.20;
        setP(qx, qy, rGold[dIdx(v, rGold.length, qx, qy)]);
      }
    }

    data.fill(0);
    for (let y = 5; y < S - 5; y++) {
      const row = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = (y > 125 || x > 118) ? outD : (y < 36 ? outL : outM);
        }
      }
    }
    for (let y = 138; y < 149; y++) {
      for (let x = 52; x < 112; x++) {
        const i = y * S + x;
        if (!data[i] && occ[i - S]) data[i] = outD;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return gyroscope_hi;
},
function(){
const galileothermometer_hi = (() => {
  // ガリレオ温度計 12fps・48コマ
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

  const rGlass = ramp(["#3f6e96", "#649ec4", "#92c8e8", "#c2e4f8", "#e2f4ff", "#f6fcff", "#ffffff"]);
  const rSilver = ramp(["#58647c", "#8c9ab4", "#c4d0e2", "#f2f6fc"]);
  const rRed = ramp(["#6a141e", "#b8222e", "#e83c46", "#ff8488", "#ffd4d4", "#ffffff"]);
  const rBlue = ramp(["#153a7a", "#2264bc", "#3e92f0", "#8ecaff", "#d6eeff", "#ffffff"]);
  const rYel = ramp(["#875e12", "#c8941c", "#f4c838", "#ffe678", "#fff6cc", "#ffffff"]);
  const rGrn = ramp(["#145c2a", "#229642", "#42cc64", "#92f0a4", "#dcffe2", "#ffffff"]);
  const outD = hex("#141a2b"), outM = hex("#324764"), outL = hex("#5c7ea0");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Round flared clear glass pedestal base
  for (let y = 129; y <= 145; y++) {
    for (let x = 50; x <= 114; x++) {
      const dx = (x - 82) / 31.5, dy = (y - 137) / 8.0;
      if (Math.hypot(dx, dy) > 1.0) continue;
      setB(x, y, rGlass[dIdx(0.58 - dx * 0.24 - dy * 0.28, rGlass.length, x, y)]);
    }
  }
  // Slender clear glass cylinder column
  for (let y = 23; y <= 134; y++) {
    for (let x = 61; x <= 103; x++) {
      setB(x, y, rGlass[3]);
    }
  }
  // Domed glass top cap finial
  for (let dy = -7; dy <= 0; dy++) {
    const w = 21 * Math.sqrt(Math.max(0, 1 - (dy / 7.4) * (dy / 7.4)));
    for (let x = Math.round(82 - w); x <= Math.round(82 + w); x++) {
      setB(x, 23 + dy, rGlass[dIdx(0.72 - (x - 82) / 21 * 0.36 - dy * 0.04, rGlass.length, x, 23 + dy)]);
    }
  }

  // Static selective outline
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 130 || x > 106) ? outD : (y < 28 ? outL : outM);
      }
    }
  }
  for (let y = 138; y < 149; y++) {
    for (let x = 46; x < 118; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  function drawBauble(cx, cy, rList) {
    const iy = Math.round(cy);
    const rad = 9.2;
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad) continue;
        const px = cx + dx, py = iy + dy;
        if (d > rad - 1.1) { data[py * S + px] = outM; continue; }
        const nx = dx / rad, ny = dy / rad;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const spec = Math.exp(-Math.pow(nx + 0.38, 2) * 12 - Math.pow(ny + 0.38, 2) * 12) * 0.55;
        const v = 0.38 - nx * 0.28 - ny * 0.30 + nz * 0.22 + spec;
        data[py * S + px] = rList[dIdx(v, rList.length, px, py)];
      }
    }
    // Small hanging silver counterweight tag below each bauble (no numbers)
    for (let dy = 10; dy <= 11; dy++) data[(iy + dy) * S + cx] = rSilver[2];
    for (let dy = 12; dy <= 15; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        data[(iy + dy) * S + (cx + dx)] = rSilver[dx < 0 && dy === 12 ? 3 : dx > 1 ? 0 : 2];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const sheenY = 26 + ((u * 100) % 100);
    data.set(bOut);

    // Clear liquid fill inside cylinder with subtle cylindrical side refraction
    for (let y = 23; y <= 133; y++) {
      for (let x = 62; x <= 102; x++) {
        const nx = (x - 82) / 20;
        let v = 0.72 - Math.abs(nx) * 0.52;
        if (y < 32) v = 0.56 - Math.abs(nx) * 0.36;
        if (y === 32 && Math.abs(nx) < 0.90) v = 0.94;
        data[y * S + x] = rGlass[dIdx(v, rGlass.length, x, y)];
      }
    }

    // 4 floating colorful glass baubles (red, blue, yellow, green) bobbing gracefully out of phase
    drawBauble(79, 45 + Math.sin(u * Math.PI * 2) * 8.0, rRed);
    drawBauble(85, 68 + Math.sin(u * Math.PI * 2 + 1.7) * 8.5, rBlue);
    drawBauble(78, 91 + Math.sin(u * Math.PI * 2 + 3.2) * 8.0, rYel);
    drawBauble(86, 113 + Math.sin(u * Math.PI * 2 + 4.8) * 6.5, rGrn);

    // Crisp vertical specular reflection band with moving bright glint sweep
    for (let y = 28; y <= 129; y++) {
      const distS = Math.abs(y - sheenY);
      if (distS < 13) {
        data[y * S + 66] = rGlass[6];
        data[y * S + 67] = rGlass[6];
        data[y * S + 68] = distS < 6 ? rGlass[5] : rGlass[4];
      } else if ((y & 1) === 0) {
        data[y * S + 66] = rGlass[6];
        data[y * S + 67] = rGlass[4];
      }
      if ((y & 3) === 0) data[y * S + 99] = rGlass[4];
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return galileothermometer_hi;
},
function(){
const springscale_hi = (() => {
  // ばねばかり 12fps・36コマ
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

  const rSky = ramp(["#25659c", "#3a89c7", "#5aaee8", "#88cbf8", "#b8e2ff", "#dff4ff", "#ffffff"]);
  const rSilver = ramp(["#475268", "#6b7a96", "#96a5be", "#c2cedf", "#e8eef8", "#ffffff"]);
  const rGold = ramp(["#6b480e", "#9a6b18", "#ca9428", "#e8bc44", "#f9da6c", "#fff0a8", "#ffffff"]);
  const rSlot = ramp(["#151f30", "#22324c", "#344a6e"]);
  const rRed = ramp(["#7e1620", "#e63240", "#ff8488"]);
  const outD = hex("#14192b"), outM = hex("#2e3c58"), outL = hex("#587098");

  const occ = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);
  function setP(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    occ[i] = 1;
    col[i] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let pull = 0;
    if (u < 0.4) pull = Math.sin((u / 0.4) * Math.PI * 0.5) * 12.2;
    else if (u < 0.65) pull = 12.2 + Math.sin((u - 0.4) * Math.PI * 16) * 2.1;
    else pull = Math.cos(((u - 0.65) / 0.35) * Math.PI * 0.5) * 12.2;
    const dy = Math.round(pull);

    occ.fill(0);

    // Chrome top hanging ring
    for (let a = 0; a < 64; a++) {
      const ang = (a / 64) * Math.PI * 2;
      const rx = 82 + Math.cos(ang) * 9.0;
      const ry = 24 + Math.sin(ang) * 7.6;
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          if (Math.hypot(ox, oy) <= 2.2) {
            setP(Math.round(rx + ox), Math.round(ry + oy), rSilver[dIdx(0.72 - (Math.cos(ang) + Math.sin(ang)) * 0.25, rSilver.length, Math.round(rx + ox), Math.round(ry + oy))]);
          }
        }
      }
    }

    // Slender sky-blue cylindrical tubular scale body
    for (let y = 30; y <= 92; y++) {
      for (let x = 63; x <= 101; x++) {
        if ((x === 63 || x === 101) && (y === 30 || y === 92)) continue;
        const nx = (x - 82) / 19;
        if (y <= 34 || y >= 88) {
          // Brushed silver end caps
          setP(x, y, rSilver[dIdx(0.68 - nx * 0.36 - (y <= 34 ? (y - 30) * 0.04 : (y - 88) * 0.08), rSilver.length, x, y)]);
        } else {
          const sheen = Math.exp(-Math.pow((nx + 0.45) * 3.0, 2)) * 0.38;
          setP(x, y, rSky[dIdx(0.56 - nx * 0.28 + sheen, rSky.length, x, y)]);
        }
      }
    }

    // Recessed vertical glass viewing slot showing coiled silver spring & red pointer
    const pointerY = 57 + dy;
    for (let y = 37; y <= 84; y++) {
      for (let x = 74; x <= 90; x++) {
        setP(x, y, rSlot[y === 37 || x === 74 ? 0 : 1]);
      }
      // Crisp graduation tick marks flanking slot (no numbers!)
      if ((y - 37) % 6 === 0) {
        const tw = ((y - 37) % 12 === 0) ? 6 : 4;
        for (let k = 1; k <= tw; k++) {
          setP(73 - k, y, rSky[6]);
          setP(91 + k, y, rSky[6]);
        }
      }
    }
    // Dynamic coiled steel tension spring stretching downward to pointerY!
    const coils = 6;
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const sy = 38 + k * Math.max(9, pointerY - 38);
      const wave = Math.sin(k * coils * Math.PI * 2);
      const sx = 82 + wave * 5.2;
      const shade = Math.cos(k * coils * Math.PI * 2) > 0 ? 5 : 2;
      for (let oy = -1; oy <= 0; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          setP(Math.round(sx + ox), Math.round(sy + oy), rSilver[shade - (ox > 0 ? 1 : 0)]);
        }
      }
    }
    // Bright red pointer bar & center triangle
    for (let y = pointerY - 1; y <= pointerY + 1; y++) {
      for (let x = 72; x <= 92; x++) {
        setP(x, y, rRed[y === pointerY - 1 ? 2 : y === pointerY ? 1 : 0]);
      }
    }

    // Extending bottom steel rod & curved chrome hook
    for (let y = 93; y <= 101 + dy; y++) {
      for (let x = 80; x <= 84; x++) {
        setP(x, y, rSilver[dIdx(0.72 - (x - 80) * 0.16, rSilver.length, x, y)]);
      }
    }
    const hy = 101 + dy;
    for (let a = -1.2; a <= 4.2; a += 0.25) {
      const hx = 82 + Math.cos(a) * 4.2;
      const py = hy + 4 + Math.sin(a) * 4.0;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          setP(Math.round(hx + ox), Math.round(py + oy), rSilver[ox + oy < 0 ? 4 : 2]);
        }
      }
    }

    // Round gleaming golden brass calibration weight hung from hook!
    const wy = 120 + dy;
    for (let y = wy - 16; y <= wy - 12; y++) {
      for (let x = 77; x <= 87; x++) setP(x, y, rGold[dIdx(0.74 - (x - 77) * 0.06, rGold.length, x, y)]);
    }
    for (let dyw = -14; dyw <= 14; dyw++) {
      for (let dx = -16; dx <= 16; dx++) {
        const d = Math.hypot(dx / 15.6, dyw / 13.4);
        if (d > 1.0) continue;
        const nx = dx / 15.6, ny = dyw / 13.4;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const spec = Math.exp(-Math.pow(nx + 0.36, 2) * 10 - Math.pow(ny + 0.36, 2) * 10) * 0.45;
        const v = 0.48 - nx * 0.30 - ny * 0.34 + nz * 0.28 + spec;
        setP(82 + dx, wy + dyw, rGold[dIdx(v, rGold.length, 82 + dx, wy + dyw)]);
      }
    }

    data.fill(0);
    for (let y = 5; y < S - 5; y++) {
      const row = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = (y > 125 || x > 98) ? outD : (y < 32 ? outL : outM);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return springscale_hi;
},
function(){
const cellmitosis_hi = (() => {
  // 細胞分裂 12fps・48コマ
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
  function dIdx(v, len, x, y, sp = 0.44) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rCyto = ramp(["#2c7ca8", "#449ed0", "#68bceb", "#94d6f8", "#c2ecff", "#e6f8ff", "#ffffff"]);
  const rNuc = ramp(["#34156b", "#502499", "#723bc4", "#985ce4", "#bd8cf6", "#dec4ff", "#f6edff"]);
  const outD = hex("#1b173c"), outM = hex("#2e3c68"), outL = hex("#5886b0");

  const occ = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);

  const organelles = [
    [-23, -18, 3.2], [-18, 20, 2.8], [23, -16, 3.0],
    [20, 18, 2.6], [-11, 25, 2.2], [13, -25, 2.4],
    [-29, 2, 2.2], [29, 4, 2.5]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const split = (1 - Math.cos(u * Math.PI * 2)) * 0.5;
    const sep = split * 31.0;
    const cellR = 47.8 - split * 14.5;
    const cellR2 = cellR * cellR;
    const nucSep = split * 32.0;
    const nucR = 18.6 - split * 4.6;
    const nucR2 = nucR * nucR;

    const thresh = split < 0.08 ? 1.85 : 1.0 + (1 - split) * 0.85;
    const nt = split < 0.1 ? 1.9 : 1.0 + (1 - split) * 0.9;

    occ.fill(0);
    const minY = Math.max(18, Math.floor(82 - cellR - 6));
    const maxY = Math.min(146, Math.ceil(82 + cellR + 6));
    const minX = Math.max(12, Math.floor(82 - sep - cellR - 6));
    const maxX = Math.min(152, Math.ceil(82 + sep + cellR + 6));
    const threshRim = thresh * 1.15;
    const invRimSpan = 1 / (thresh * 0.55);
    const xl = 82 - sep, xr = 82 + sep;
    const cellR048Sq = (cellR * 0.48) * (cellR * 0.48);
    const cellR080Sq = (cellR * 0.80) * (cellR * 0.80);

    // Precompute noise table once? Fast inline hash avoids extra memory
    for (let y = minY; y <= maxY; y++) {
      const dy = y - 82;
      const dy2 = dy * dy;
      const row = y * S;
      const by = (y & 3) << 2;
      const dyTerm = dy / 92 * 0.24;
      for (let x = minX; x <= maxX; x++) {
        const dxL = x - xl, dxR = x - xr;
        const dL2 = dxL * dxL + dy2, dR2 = dxR * dxR + dy2;
        const field = cellR2 / (dL2 + 16) + cellR2 / (dR2 + 16);
        if (field < thresh) continue;

        const i = row + x;
        occ[i] = 1;
        let v;
        if (field < threshRim) {
          v = 0.08;
        } else {
          const nearEdge = (field - thresh) * invRimSpan;
          v = 0.20 + nearEdge * 0.52 - dyTerm;
          if (dy < -6) {
            if (dxL < -6 && dL2 > cellR048Sq && dL2 < cellR080Sq && v < 0.86) v = 0.86;
            if (dxR < -6 && dR2 > cellR048Sq && dR2 < cellR080Sq) {
              const target = split < 0.6 ? 0.94 : 0.80;
              if (v < target) v = target;
            }
          }
          if (v > 1) v = 1; else if (v < 0) v = 0;
        }
        const di = (B[y & 3][x & 3] / 16 - 0.5) * 0.44;
        const ci = clamp(Math.floor(v * 6 + 0.5 + di), 0, 6);
        col[i] = rCyto[ci];
      }
    }

    // Separate lightweight pass for tiny drifting organelle specks
    for (let o = 0; o < organelles.length; o++) {
      const [ox0, oy0, orad] = organelles[o];
      const ox = Math.round(82 + ox0 + (ox0 > 0 ? 1 : -1) * split * 21);
      const oy = Math.round(82 + oy0 * (1 - split * 0.24));
      const ri = Math.ceil(orad);
      const rSq = orad * orad;
      const rInSq = rSq * 0.22;
      for (let ody = -ri; ody <= ri; ody++) {
        for (let odx = -ri; odx <= ri; odx++) {
          const od2 = odx * odx + ody * ody;
          if (od2 >= rSq) continue;
          const idx = (oy + ody) * S + (ox + odx);
          if (occ[idx]) col[idx] = od2 < rInSq ? rCyto[4] : rCyto[0];
        }
      }
    }

    // Dividing translucent purple nucleus metaball field inside cell
    const nMinY = Math.max(38, Math.floor(82 - nucR - 4));
    const nMaxY = Math.min(126, Math.ceil(82 + nucR + 4));
    const nMinX = Math.max(24, Math.floor(82 - nucSep - nucR - 4));
    const nMaxX = Math.min(140, Math.ceil(82 + nucSep + nucR + 4));
    const nxl = 82 - nucSep, nxr = 82 + nucSep;
    const ntRim = nt * 1.18;
    const invNRim = 1 / (nt * 0.50);

    for (let y = nMinY; y <= nMaxY; y++) {
      const dy = y - 82;
      const dy2 = dy * dy;
      const row = y * S;
      const dyTerm = dy / 40 * 0.22;
      for (let x = nMinX; x <= nMaxX; x++) {
        const dxL = x - nxl, dxR = x - nxr;
        const dL2 = dxL * dxL + dy2, dR2 = dxR * dxR + dy2;
        const nf = nucR2 / (dL2 + 4) + nucR2 / (dR2 + 4);
        if (nf < nt) continue;
        const i = row + x;
        let v;
        if (nf < ntRim) {
          v = 0.04;
        } else if ((dL2 < 25 && dxL <= 0 && dy <= 0) || (dR2 < 25 && dxR <= 0 && dy <= 0)) {
          v = 0.92;
        } else {
          const rim = (nf - nt) * invNRim;
          v = 0.18 + rim * 0.48 - dyTerm;
          if (v > 1) v = 1; else if (v < 0) v = 0;
        }
        const di = (B[y & 3][x & 3] / 16 - 0.5) * 0.44;
        col[i] = rNuc[clamp(Math.floor(v * 6 + 0.5 + di), 0, 6)];
      }
    }

    data.fill(0);
    for (let y = minY - 1; y <= maxY + 1; y++) {
      const row = y * S;
      for (let x = minX - 1; x <= maxX + 1; x++) {
        const i = row + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = (y > 112 || x > 128) ? outD : (y < 46 ? outL : outM);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cellmitosis_hi;
}
]);
