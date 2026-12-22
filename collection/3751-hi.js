window.pixelBatch("3751-hi",[
function(){
const tumbledryer_hi = (() => {
  // 衣類乾燥機 12fps・36コマ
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
  function rgb(r, g, b) {
    return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ramp(stops) {
    return stops.map(hex);
  }

  const B = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function ditherIdx(v, len, x, y, spread = 0.48) {
    const d = (B[y & 3][x & 3] / 16 - 0.5) * spread;
    return clamp(Math.floor(v * (len - 1) + 0.5 + d), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const rWhite = ramp(["#6f7f9a", "#8e9eb8", "#aab8ce", "#c3cfe2", "#d8e2f0", "#e9eff8", "#f4f7fc", "#ffffff"]);
  const rSide = ramp(["#4b5870", "#62718b", "#7888a4", "#8f9eb9", "#a8b6cd", "#c1cde0"]);
  const rSilver = ramp(["#465269", "#606e88", "#7d8ca7", "#9ba9c1", "#bac6d9", "#d6e0ee", "#eef3fa", "#ffffff"]);
  const rDark = ramp(["#151a28", "#1f2638", "#2b354c", "#394662", "#4c5c7c"]);
  const rSky = ramp(["#1f588d", "#2c79b9", "#429cde", "#69bbf4", "#98d4ff", "#c7ebff", "#e8f8ff"]);
  const rYel = ramp(["#9c6411", "#c68516", "#e4a826", "#f7c741", "#ffdd6b", "#ffee9e", "#fff7cc"]);
  const rGlass = ramp(["#bce4ff", "#daf1ff", "#f2fbff", "#ffffff"]);
  const outD = hex("#161b2c");
  const outM = hex("#2f3a54");
  const outL = hex("#586888");
  const greenHi = hex("#7dffb4"), greenMid = hex("#32d67e"), greenDim = hex("#1a583c");
  const amberHi = hex("#ffd882"), amberMid = hex("#ff9e32"), amberDim = hex("#5c3e1e");
  const slotC = hex("#1c2233");

  const baseOcc = new Uint8Array(S * S);
  const baseCol = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);

  function setBase(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = c;
  }

  // Rubber feet
  function drawFoot(x0, x1, y0, y1) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x - (x0 + x1) * 0.5) / ((x1 - x0) * 0.5 + 0.5);
        const ny = (y - y0) / (y1 - y0 + 0.5);
        let v = 0.45 - ny * 0.35 - Math.abs(nx) * 0.2;
        if (y === y0) v += 0.28;
        setBase(x, y, rDark[ditherIdx(v, rDark.length, x, y)]);
      }
    }
  }
  drawFoot(33, 47, 136, 143);
  drawFoot(105, 119, 136, 143);
  drawFoot(122, 133, 132, 139);

  // Perspective 3/4 cabinet: front face (24..122, 27..136), right side (122..139), top lid sloping back
  // Right side face
  for (let y = 21; y <= 136; y++) {
    for (let x = 122; x <= 139; x++) {
      const k = (x - 122) / 17;
      const topY = 27 - k * 8;
      const botY = 136 - k * 6;
      if (y < topY || y > botY) continue;
      if (x > 136 && (y < topY + 2 || y > botY - 2)) continue;
      const grain = (snoise(x * 0.16, y * 0.08) - 0.5) * 0.06;
      let v = 0.64 - k * 0.36 - (y - topY) / 130 * 0.22 + grain;
      if (x === 122) v = 0.15;
      if (y < topY + 2) v += 0.22;
      if (y > botY - 7) v -= 0.16;
      // Subtle recessed side handle/panel seam
      if (y >= 46 && y <= 122 && (x === 127 || x === 134)) v -= 0.12;
      if (y >= 46 && y <= 122 && x === 128) v += 0.08;
      setBase(x, y, rSide[ditherIdx(v, rSide.length, x, y)]);
    }
  }

  // Top lid face (oblique top bevel)
  for (let y = 19; y <= 27; y++) {
    const k = (27 - y) / 8;
    const xL = Math.round(25 + k * 14);
    const xR = Math.round(123 + k * 15);
    for (let x = xL; x <= xR; x++) {
      const nx = (x - xL) / Math.max(1, xR - xL);
      let v = 0.90 + k * 0.08 - nx * 0.14;
      if (y === 19 || y === 20) v = 0.98;
      if (y === 27) v = 0.72;
      if (x === xL + 1) v = 0.95;
      setBase(x, y, rWhite[ditherIdx(v, rWhite.length, x, y)]);
    }
  }

  // Front cabinet face (rounded corners)
  const fx0 = 24, fx1 = 122, fy0 = 27, fy1 = 136;
  for (let y = fy0; y <= fy1; y++) {
    for (let x = fx0; x <= fx1; x++) {
      const dx = Math.max(0, fx0 + 4 - x, x - (fx1 - 4));
      const dy = Math.max(0, fy0 + 4 - y, y - (fy1 - 4));
      if (Math.hypot(dx, dy) > 4.6) continue;
      const nx = (x - fx0) / (fx1 - fx0);
      const ny = (y - fy0) / (fy1 - fy0);
      const micro = (snoise(x * 0.18, y * 0.18) - 0.5) * 0.04;
      let v = 0.80 - nx * 0.22 - ny * 0.18 + micro;
      // Top and left soft specular bevel
      if (y <= fy0 + 2) v = 0.94 - nx * 0.10;
      else if (x <= fx0 + 2) v = 0.90 - ny * 0.12;
      // Right and bottom shadow rolloff
      if (x >= fx1 - 3) v -= 0.22;
      if (y >= fy1 - 3) v -= 0.24;
      // Subtle molded bottom plinth
      if (y === 124) v = 0.34;
      else if (y === 125) v = 0.92;
      else if (y > 125 && y < 134) v -= 0.06;
      // Slight rounded front recess shadow around drum zone
      const dDoor = Math.hypot(x - 73, y - 87);
      if (dDoor >= 35.5 && dDoor < 41.5) v -= 0.16 * (1 - (dDoor - 35.5) / 6);
      setBase(x, y, rWhite[ditherIdx(v, rWhite.length, x, y)]);
    }
  }

  // Control panel fascia (top bar y = 29..47)
  for (let y = 29; y <= 46; y++) {
    for (let x = 27; x <= 119; x++) {
      const nx = (x - 27) / 92;
      const ny = (y - 29) / 17;
      let v = 0.86 - nx * 0.16 - ny * 0.06;
      if (y === 29 || y === 30) v = 0.98 - nx * 0.08;
      if (y === 45) v = 0.48;
      if (y === 46) v = 0.26;
      setBase(x, y, rWhite[ditherIdx(v, rWhite.length, x, y)]);
    }
  }
  // Crisp groove divider below control bar
  for (let x = 26; x <= 120; x++) {
    setBase(x, 47, rWhite[1]);
    setBase(x, 48, rWhite[7]);
  }

  // Detergent / lint drawer on left of control bar
  for (let y = 32; y <= 43; y++) {
    for (let x = 31; x <= 57; x++) {
      const isEdgeTop = y === 32 || x === 31;
      const isEdgeBot = y === 43 || x === 57;
      let v = 0.72 - (x - 31) / 26 * 0.14 - (y - 32) / 11 * 0.10;
      if (isEdgeTop) v = 0.28;
      else if (isEdgeBot) v = 0.94;
      // Recessed pull handle slot
      if (y >= 37 && y <= 40 && x >= 35 && x <= 53) {
        v = y === 37 ? 0.18 : (y === 40 ? 0.88 : 0.42);
      }
      setBase(x, y, rWhite[ditherIdx(v, rWhite.length, x, y)]);
    }
  }

  // Digital status display bezel & screen
  for (let y = 33; y <= 42; y++) {
    for (let x = 64; x <= 88; x++) {
      if ((x === 64 || x === 88) && (y === 33 || y === 42)) continue;
      if (y === 33 || y === 42 || x === 64 || x === 88) {
        setBase(x, y, rSilver[y === 33 || x === 64 ? 2 : 5]);
      } else {
        let v = 0.24 - (y - 34) / 7 * 0.12;
        if (x + y < 107) v += 0.10;
        setBase(x, y, rDark[ditherIdx(v, rDark.length, x, y)]);
      }
    }
  }

  // Small silver selector buttons below/beside display
  for (const bx of [91, 96]) {
    for (let y = 36; y <= 39; y++) {
      for (let x = bx; x <= bx + 2; x++) {
        setBase(x, y, rSilver[y === 36 || x === bx ? 6 : 3]);
      }
    }
  }

  // Brushed silver rotary dial on right
  const dcx = 108, dcy = 37.5;
  for (let dy = -8; dy <= 8; dy++) {
    for (let dx = -8; dx <= 8; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 7.6) continue;
      const px = Math.round(dcx + dx), py = Math.round(dcy + dy);
      if (d > 6.3) {
        // Dial socket ring with subtle tick dots
        const ang = Math.atan2(dy, dx);
        const tick = Math.abs(Math.sin(ang * 6)) > 0.94 && d > 6.8;
        setBase(px, py, tick ? rDark[2] : rSilver[dx + dy < 0 ? 1 : 4]);
      } else if (d > 4.9) {
        // Knurled chrome edge
        const knurl = Math.sin(Math.atan2(dy, dx) * 14) * 0.12;
        const v = 0.56 - (dx + dy) * 0.055 + knurl;
        setBase(px, py, rSilver[ditherIdx(v, rSilver.length, px, py)]);
      } else {
        // Brushed flat dial face
        const v = 0.72 - (dx * 0.04 + dy * 0.06) + (Math.sin(dx * 0.6 + dy * 0.6) * 0.08);
        setBase(px, py, rSilver[ditherIdx(v, rSilver.length, px, py)]);
      }
    }
  }
  // Dial notch mark
  setBase(108, 32, slotC);
  setBase(108, 33, slotC);
  setBase(109, 33, rSilver[2]);

  // Tiny filter grille vents near bottom plinth
  for (let x = 35; x <= 63; x += 4) {
    for (let y = 128; y <= 132; y++) {
      setBase(x, y, slotC);
      setBase(x + 1, y, rWhite[1]);
    }
  }
  // Tiny corner screws on lower panel
  for (const [sx, sy] of [[30, 129], [116, 129]]) {
    setBase(sx, sy, rSilver[2]);
    setBase(sx + 1, sy, rSilver[5]);
  }

  // Selective colored outline around static cabinet
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (baseOcc[i]) {
        baseOut[i] = baseCol[i];
        continue;
      }
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        baseOut[i] = (y > 120 || x > 128) ? outD : (y < 32 && x < 110) ? outL : outM;
      }
    }
  }
  // Firm 2px shadow outline under very bottom
  for (let y = 132; y < S - 2; y++) {
    for (let x = 22; x < 142; x++) {
      const i = y * S + x;
      if (!baseOut[i] && baseOcc[i - S]) baseOut[i] = outD;
    }
  }

  // Precompute drum rim & glass highlight lookup for speed
  const cx = 73, cy = 87;
  const rOut = 35.8, rMid = 31.2, rIn = 27.6;
  const rimPts = [];
  const drumPts = [];
  const glassGlare = new Uint32Array(S * S);

  for (let dy = -37; dy <= 37; dy++) {
    for (let dx = -37; dx <= 37; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > rOut) continue;
      const px = cx + dx, py = cy + dy;
      const i = py * S + px;
      if (d >= rIn) {
        let col;
        if (d > rOut - 1.5) {
          col = (dx + dy > 10) ? outD : (dx + dy < -18 ? outM : outD);
        } else if (d > rMid) {
          // Outer brushed chrome bezel ring
          const nd = (d - rMid) / (rOut - 1.5 - rMid);
          const ang = Math.atan2(dy, dx);
          const sheen = Math.cos(ang * 2 + 1.1) * 0.24;
          const v = 0.58 - (dx + dy) * 0.008 + sheen - Math.abs(nd - 0.45) * 0.25;
          col = rSilver[ditherIdx(v, rSilver.length, px, py)];
        } else {
          // Inner chamfered gasket & dark rubber seal
          const nd = (d - rIn) / (rMid - rIn);
          if (nd < 0.34) {
            col = rDark[ditherIdx(0.28 - nd * 0.4, rDark.length, px, py)];
          } else {
            const v = 0.46 + (dx + dy) * 0.009 + (nd > 0.85 ? 0.24 : 0);
            col = rSilver[ditherIdx(v, rSilver.length, px, py)];
          }
        }
        // Right door handle latch housing
        if (dx >= 26 && Math.abs(dy) <= 7) {
          if (Math.abs(dy) <= 4 && dx >= 28 && dx <= 32) {
            col = rDark[ditherIdx(dx === 28 ? 0.1 : 0.45, rDark.length, px, py)];
          } else {
            col = rSilver[ditherIdx(0.32 + (dy < 0 ? 0.22 : -0.10), rSilver.length, px, py)];
          }
        }
        // Left hinge bar
        if (dx <= -28 && Math.abs(dy) <= 8) {
          col = rSilver[ditherIdx(Math.abs(dy) === 8 ? 0.22 : (dx < -31 ? 0.35 : 0.72), rSilver.length, px, py)];
        }
        rimPts.push(i, col);
      } else {
        drumPts.push(dx, dy, d);
        // Fixed curved glass specular arcs hugging the dome contour
        const angG = Math.atan2(dy, dx);
        const s1 = d > 19.6 && d < 23.6 && angG > -2.68 && angG < -1.82;
        const s2 = d > 15.2 && d < 17.6 && angG > -2.42 && angG < -2.02;
        const s3 = d > 20.6 && d < 23.0 && angG > 0.42 && angG < 1.12;
        if (s1) glassGlare[i] = rGlass[ditherIdx(angG < -2.18 && d > 20.8 && d < 22.8 ? 0.85 : 0.35, rGlass.length, px, py)];
        else if (s2) glassGlare[i] = rGlass[1];
        else if (s3) glassGlare[i] = rGlass[0];
      }
    }
  }
  // Bake static rim into baseOut once
  for (let p = 0; p < rimPts.length; p += 2) {
    baseOut[rimPts[p]] = rimPts[p + 1];
  }

  // Tiny digital indicator icons & blinking leds helper
  function putLed(x, y, on, hi, mid, dim) {
    const c = on ? mid : dim;
    for (let dy = 0; dy < 3; dy++) {
      for (let dx = 0; dx < 4; dx++) {
        data[(y + dy) * S + (x + dx)] = (on && dx === 0 && dy === 0) ? hi : c;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ang = (t / N) * Math.PI * 2;
    data.set(baseOut);

    // Status LEDs inside dark screen
    putLed(67, 36, true, greenHi, greenMid, greenDim);
    putLed(75, 36, (t % 12 < 8), amberHi, amberMid, amberDim);
    // Tiny progress bar pips pulsing on right side of display
    for (let p = 0; p < 3; p++) {
      const lit = (Math.floor(t / 4) % 3) >= p;
      const col = lit ? rgb(120, 212, 255) : rDark[2];
      const py = 39 - p * 2;
      data[py * S + 83] = col;
      data[py * S + 84] = col;
    }

    // Orbiting soft blue & yellow folded cloths inside rotating drum
    const b1x = Math.cos(ang) * 11.4, b1y = Math.sin(ang) * 11.4;
    const b2x = Math.cos(ang + Math.PI) * 11.4, b2y = Math.sin(ang + Math.PI) * 11.4;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    for (let k = 0; k < drumPts.length; k += 3) {
      const dx = drumPts[k], dy = drumPts[k + 1], d = drumPts[k + 2];
      const px = cx + dx, py = cy + dy;
      const idx = py * S + px;

      if (glassGlare[idx]) {
        data[idx] = glassGlare[idx];
        continue;
      }

      // Drum interior with 3 rotating baffle ribs & subtle perforation dots
      const rRot = Math.atan2(dy, dx) - ang;
      let col;
      if (d > 24.4) {
        col = rDark[0];
      } else if (d > 14.5 && Math.cos(rRot * 3) > 0.87) {
        const ribV = 0.55 + Math.cos(rRot * 3) * 0.35 - (d / 28) * 0.2;
        col = rDark[ditherIdx(ribV, rDark.length, px, py)];
      } else {
        const backGrad = 0.34 - (d / 28) * 0.22;
        const hole = ((dx * 2 + dy) & 7) === 0 && d < 22 ? -0.10 : 0;
        col = rDark[ditherIdx(backGrad + hole, rDark.length, px, py)];
      }

      // Sky-blue cloth fold (elongated ruffled ellipse rotating slowly)
      const u1 = dx - b1x, v1 = dy - b1y;
      const rx1 = u1 * ca + v1 * sa;
      const ry1 = -u1 * sa + v1 * ca;
      const warp1 = Math.sin(ang * 2 + Math.atan2(ry1, rx1) * 2.0) * 2.2;
      const d1 = Math.hypot(rx1 * 0.92, ry1 * 1.12);
      const rad1 = 13.8 + warp1;

      // Yellow cloth fold opposite
      const u2 = dx - b2x, v2 = dy - b2y;
      const rx2 = u2 * ca + v2 * sa;
      const ry2 = -u2 * sa + v2 * ca;
      const warp2 = Math.sin(ang * 2 + Math.atan2(ry2, rx2) * 2.0 + 1.2) * 2.1;
      const d2 = Math.hypot(rx2 * 0.94, ry2 * 1.10);
      const rad2 = 13.2 + warp2;

      const drawSky = d1 < rad1;
      const drawYel = d2 < rad2;
      // Depth alternation so cloths tumble over each other smoothly
      const skyOnTop = Math.sin(ang) >= 0 ? true : false;
      const pick = (drawSky && drawYel) ? (skyOnTop ? 1 : 2) : drawSky ? 1 : drawYel ? 2 : 0;

      if (pick === 1) {
        const crease = Math.sin(rx1 * 0.42 + ry1 * 0.25) * 0.14;
        const v = 0.62 - (d1 / rad1) * 0.42 - (v1 / 16) * 0.18 + crease;
        col = rSky[ditherIdx(v, rSky.length, px, py)];
      } else if (pick === 2) {
        const crease = Math.sin(rx2 * 0.40 - ry2 * 0.28) * 0.14;
        const v = 0.64 - (d2 / rad2) * 0.42 - (v2 / 16) * 0.18 + crease;
        col = rYel[ditherIdx(v, rYel.length, px, py)];
      }

      data[idx] = col;
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tumbledryer_hi;
},
function(){
const shoedryer_hi = (() => {
  // 靴乾燥機 12fps・36コマ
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
  function dIdx(v, len, x, y, sp = 0.48) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v) + hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }

  const rWhite = ramp(["#6b7b96", "#8898b2", "#a5b3ca", "#c0cce0", "#d7e0ef", "#e8eef8", "#f4f7fc", "#ffffff"]);
  const rBlue = ramp(["#1e4e7c", "#2a6ca6", "#3d8ec9", "#5bb0e6", "#84cbff", "#b2e0ff", "#ddf2ff", "#ffffff"]);
  const rDark = ramp(["#14243e", "#1d3252", "#2b456d", "#455978", "#657594"]);
  const rWarm = ramp(["#ff6b2b", "#ff8d47", "#ffb06e", "#ffcf9c", "#ffe7c7"]);
  const redOn = [hex("#6a1620"), hex("#c22531"), hex("#ee3844"), hex("#ff7076"), hex("#ffd2cf")];
  const outD = hex("#161b2c"), outM = hex("#2f3e5c"), outL = hex("#587096");

  const occ = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);
  const baseOut = new Uint32Array(S * S);

  function setPx(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    occ[i] = 1;
    col[i] = c;
  }

  // Two ribbed sky-blue V-shaped bellows nozzles sweeping upward
  function drawNozzle(side) {
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = 82 + side * (16 + u * 37 + Math.sin(u * 1.45) * 3.5);
      const cy = 101 - u * 49;
      const flare = u > 0.84 ? (u - 0.84) * 20 : 0;
      const baseR = 9.4 + flare;
      const ribWave = Math.sin(u * Math.PI * 16);
      const rad = baseR + ribWave * 1.15;
      const rInt = Math.ceil(rad) + 1;
      for (let dy = -rInt; dy <= rInt; dy++) {
        for (let dx = -rInt; dx <= rInt; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          // Smooth cylindrical shading along hose curve + bellow ridge shading
          const nx = dx / rad, ny = dy / rad;
          let v = 0.56 - (nx * 0.24 * side + ny * 0.34) + ribWave * 0.22;
          if (ribWave > 0.65 && ny < 0.15) v += 0.16;
          if (ribWave < -0.55) v -= 0.18;
          if (u > 0.90) v = 0.64 - (nx * 0.28 * side + ny * 0.26);
          setPx(px, py, rBlue[dIdx(v, rBlue.length, px, py)]);
        }
      }
    }
    // Flared nozzle rim and dark recessed outlet oval
    const tx = Math.round(82 + side * 56.5);
    const ty = 50;
    for (let dy = -7; dy <= 6; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const dRim = Math.hypot(dx / 9.8, dy / 5.4);
        if (dRim > 1.0) continue;
        const px = tx + dx, py = ty + dy;
        if (dRim > 0.72) {
          const v = 0.72 - (dx * side * 0.04 + dy * 0.08);
          setPx(px, py, rBlue[dIdx(v, rBlue.length, px, py)]);
        } else {
          // Dark bore with subtle warm glow on inner rear lip
          const v = dy < -1 ? 0.18 : (dy > 1 ? 0.05 : 0.10);
          const c = (dy < -1.5 && Math.abs(dx) < 5) ? rWarm[0] : rDark[dIdx(v, rDark.length, px, py)];
          setPx(px, py, c);
        }
      }
    }
  }
  drawNozzle(-1);
  drawNozzle(1);

  // Rubber feet under compact white body
  for (const [fx0, fx1] of [[52, 65], [99, 112]]) {
    for (let y = 139; y <= 145; y++) {
      for (let x = fx0; x <= fx1; x++) {
        const v = y === 139 ? 0.7 : (y === 145 ? 0.1 : 0.36);
        setPx(x, y, rDark[dIdx(v, rDark.length, x, y)]);
      }
    }
  }

  // Main rounded white compact body
  const bx0 = 46, bx1 = 118, by0 = 98, by1 = 140;
  for (let y = by0; y <= by1; y++) {
    for (let x = bx0; x <= bx1; x++) {
      const dx = Math.max(0, bx0 + 11 - x, x - (bx1 - 11));
      const dy = Math.max(0, by0 + 10 - y, y - (by1 - 10));
      if (Math.hypot(dx, dy) > 10.6) continue;
      const nx = (x - 82) / 36;
      const ny = (y - by0) / (by1 - by0);
      const micro = (snoise(x * 0.18, y * 0.18) - 0.5) * 0.04;
      let v = 0.80 - nx * 0.18 - ny * 0.24 + micro;
      if (y <= by0 + 4) v = 0.96 - Math.max(0, nx) * 0.14;
      else if (x <= bx0 + 4 && y < 126) v = 0.94 - ny * 0.12;
      if (y >= by1 - 4) v -= 0.22;
      if (x >= bx1 - 4) v -= 0.16;
      // Front upper contour seam line separating top port deck from front panel
      if (y === 108 && x >= 52 && x <= 112) v = 0.34;
      if (y === 109 && x >= 52 && x <= 112) v = 0.96;
      // Base bevel band
      if (y === 134 && x >= 50 && x <= 114) v = 0.45;
      setPx(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
    }
  }

  // Blue mounting collars at base ports
  for (const cx of [66, 98]) {
    for (let y = 95; y <= 102; y++) {
      for (let x = cx - 10; x <= cx + 10; x++) {
        const nx = (x - cx) / 10;
        const ny = (y - 98.5) / 3.5;
        let v = 0.58 - nx * 0.26 - Math.abs(ny) * 0.22;
        if (y === 95) v += 0.22;
        if (y === 102) v = 0.18;
        setPx(x, y, rBlue[dIdx(v, rBlue.length, x, y)]);
      }
    }
  }

  // Slatted front air-intake grille
  for (let x = 57; x <= 107; x += 5) {
    for (let y = 125; y <= 132; y++) {
      setPx(x, y, rDark[y === 125 ? 1 : 2]);
      setPx(x + 1, y, rDark[0]);
      setPx(x + 2, y, rWhite[6]);
    }
  }

  // Center round timer dial knob
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 6.2) continue;
      const px = 82 + dx, py = 116 + dy;
      if (d > 5.0) {
        setPx(px, py, rWhite[dx + dy < 0 ? 1 : 6]);
      } else {
        const v = 0.80 - (dx * 0.05 + dy * 0.06);
        setPx(px, py, rWhite[dIdx(v, rWhite.length, px, py)]);
      }
    }
  }
  for (let i = -3; i <= 0; i++) setPx(82, 116 + i, rDark[2]);

  // Tiny ventilation dots on right of dial
  for (const [bx, by] of [[98, 115], [103, 115], [98, 119], [103, 119]]) {
    setPx(bx, by, rWhite[2]);
    setPx(bx + 1, by, rWhite[5]);
  }

  // Selective outline around static unit & hoses
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (occ[i]) { baseOut[i] = col[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
        baseOut[i] = (y > 125 || x > 110) ? outD : (y < 70 ? outL : outM);
      }
    }
  }
  for (let y = 135; y < S - 2; y++) {
    for (let x = 44; x < 120; x++) {
      const i = y * S + x;
      if (!baseOut[i] && occ[i - S]) baseOut[i] = outD;
    }
  }

  // Warm rising air waves (no black outline, solid crisp dithered pixels)
  function drawHeatWave(side, phase) {
    const tx = 82 + side * 56.5;
    const baseY = 44;
    for (let w = 0; w < 3; w++) {
      const p = (phase + w * 0.333) % 1;
      if (p > 0.88) continue;
      const lift = p * 31;
      const cy = Math.round(baseY - lift);
      const sway = Math.sin(p * Math.PI * 2.5 + w * 1.1) * 4.5;
      const halfW = Math.round(6 + p * 8);
      const band = p < 0.28 ? 0 : p < 0.56 ? 1 : p < 0.74 ? 2 : 3;
      for (let dx = -halfW; dx <= halfW; dx++) {
        const xn = dx / Math.max(1, halfW);
        const arc = Math.round(Math.cos(xn * 1.45) * 3.4);
        const px = Math.round(tx + sway + dx);
        const py = cy - arc;
        if (py < 12 || py >= S - 10 || px < 8 || px >= S - 8) continue;
        // Fade outer tail using ordered stipple
        if (p > 0.65 && ((px + py) & 1) === 0) continue;
        if (Math.abs(xn) > 0.8 && ((px + py) & 1) === 1) continue;
        const c1 = rWarm[Math.min(4, band)];
        const c2 = rWarm[Math.min(4, band + 1)];
        data[py * S + px] = c1;
        if (py + 1 < S - 10 && Math.abs(xn) < 0.82 && p < 0.72) {
          data[(py + 1) * S + px] = c2;
        }
        if (py - 1 >= 12 && Math.abs(xn) < 0.55 && p < 0.45 && ((px + py) & 1) === 0) {
          data[(py - 1) * S + px] = rWarm[Math.min(4, band + 1)];
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    data.set(baseOut);

    // Alternating gentle warm heat waves rising from left & right nozzles
    drawHeatWave(-1, u);
    drawHeatWave(1, (u + 0.5) % 1);

    // Red operation indicator lamp + subtle local glow bloom on white casing
    const ledOn = (t % 18) < 13;
    const lx = 63, ly = 116;
    if (ledOn) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          const px = lx + dx, py = ly + dy;
          if (d > 2.8 && d <= 5.2 && ((px + py) & 1) === 0) {
            data[py * S + px] = hex("#ffd4d0");
          }
        }
      }
    }
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 2.7) continue;
        const px = lx + dx, py = ly + dy;
        let c;
        if (ledOn) {
          c = (dx === -1 && dy === -1) ? redOn[4] : d < 1.5 ? redOn[3] : d < 2.2 ? redOn[2] : redOn[1];
        } else {
          c = (dx === -1 && dy === -1) ? redOn[1] : redOn[0];
        }
        data[py * S + px] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shoedryer_hi;
},
function(){
const futondryer_hi = (() => {
  // 布団乾燥機 12fps・36コマ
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
  function dIdx(v, len, x, y, sp = 0.46) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v) + hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }

  const rWhite = ramp(["#687892", "#8696b0", "#a2b1c8", "#bcc8dc", "#d4deed", "#e7eef8", "#f3f6fb", "#ffffff"]);
  const rSide = ramp(["#4f5d75", "#65758f", "#7d8da6", "#98a7be", "#b4c1d5"]);
  const rWood = ramp(["#6f4f2b", "#8b6539", "#a97e4c", "#c69964", "#dbb37e", "#e8c89b", "#f3dcb7"]);
  const rDark = ramp(["#1a1e2c", "#293042", "#3d465e", "#56627c", "#74819c"]);
  const rWarm = ramp(["#ff7e3a", "#ff9e58", "#ffbf82", "#ffdbb2", "#fff0d6"]);
  const ledOnC = hex("#ff6838"), ledHiC = hex("#ffcb9a"), ledOffC = hex("#914232");
  const outD = hex("#18192a"), outM = hex("#353952"), outL = hex("#5d6684");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Rubber feet under main box
  for (const [x0, x1] of [[24, 37], [63, 76]]) {
    for (let y = 127; y <= 132; y++) {
      for (let x = x0; x <= x1; x++) {
        setB(x, y, rDark[dIdx(y === 127 ? 0.65 : 0.18, rDark.length, x, y)]);
      }
    }
  }

  // Oblique top face of compact box
  for (let y = 59; y <= 73; y++) {
    const k = (73 - y) / 14;
    const xL = Math.round(20 + k * 14);
    const xR = Math.round(74 + k * 15);
    for (let x = xL; x <= xR; x++) {
      const nx = (x - xL) / Math.max(1, xR - xL);
      let v = 0.88 + k * 0.08 - nx * 0.12;
      if (y === 59 || y === 60) v = 0.98;
      // Recessed carry handle slot centered on top
      if (y >= 64 && y <= 67 && x >= 40 + Math.round(k * 10) && x <= 61 + Math.round(k * 10)) {
        v = y === 64 ? 0.18 : (y === 67 ? 0.72 : 0.34);
      }
      setB(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
    }
  }

  // Right side face (perspective 3/4)
  for (let y = 59; y <= 127; y++) {
    for (let x = 74; x <= 89; x++) {
      const k = (x - 74) / 15;
      const topY = 73 - k * 14;
      const botY = 127 - k * 6;
      if (y < topY || y > botY) continue;
      let v = 0.65 - k * 0.38 - (y - topY) / 70 * 0.16;
      if (x === 74) v = 0.14;
      if (y < topY + 2) v += 0.22;
      // Side vents
      if (y >= 108 && y <= 120 && x >= 79 && x <= 85 && ((y % 3) === 0)) v = 0.15;
      setB(x, y, rSide[dIdx(v, rSide.length, x, y)]);
    }
  }

  // Front white housing face
  for (let y = 73; y <= 127; y++) {
    for (let x = 18; x <= 74; x++) {
      if ((x === 18 || x === 74) && (y === 73 || y === 127)) continue;
      const nx = (x - 18) / 56;
      const ny = (y - 73) / 54;
      const n = (snoise(x * 0.2, y * 0.2) - 0.5) * 0.04;
      let v = 0.80 - nx * 0.18 - ny * 0.16 + n;
      if (y <= 75 || x <= 20) v = 0.94 - nx * 0.10;
      if (y >= 124 || x >= 72) v -= 0.22;
      setB(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
    }
  }

  // Pale wood grain decorative front inset panel
  for (let y = 84; y <= 116; y++) {
    for (let x = 27; x <= 65; x++) {
      const top = y === 84 || x === 27;
      const bot = y === 116 || x === 65;
      if (top) { setB(x, y, rWood[1]); continue; }
      if (bot) { setB(x, y, rWood[5]); continue; }
      // Natural flowing pale wood grain
      const w1 = snoise(x * 0.09, y * 0.34);
      const grain = Math.sin((y * 0.42 + w1 * 4.2 + Math.sin(x * 0.08) * 1.4));
      const v = 0.68 + grain * 0.18 - (x - 27) / 38 * 0.14 - (y - 84) / 32 * 0.10 + (snoise(x * 0.5, y * 0.12) - 0.5) * 0.08;
      setB(x, y, rWood[dIdx(v, rWood.length, x, y)]);
    }
  }

  // Control buttons row above wood panel
  for (const bx of [31, 38, 45, 52]) {
    for (let y = 77; y <= 80; y++) {
      for (let x = bx; x <= bx + 4; x++) {
        setB(x, y, rDark[y === 77 ? 3 : 1]);
      }
    }
  }

  // Hose port mounting collar on right side
  for (let y = 86; y <= 107; y++) {
    for (let x = 80; x <= 90; x++) {
      const ny = (y - 96.5) / 10.5;
      let v = 0.72 - ny * 0.24 - Math.abs(ny) * 0.15;
      if (x === 80) v -= 0.18;
      if (x === 90) v += 0.08;
      setB(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
    }
  }

  const occ = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const lift = Math.sin(u * Math.PI * 2) * 5.2;

    occ.set(bOcc);
    col.set(bCol);

    // Status LED on front top-right
    const ledOn = (t % 18) < 12;
    for (let dy = 0; dy < 4; dy++) {
      for (let dx = 0; dx < 5; dx++) {
        const px = 61 + dx, py = 77 + dy;
        const c = ledOn ? (dx === 0 && dy === 0 ? ledHiC : ledOnC) : ledOffC;
        col[py * S + px] = c;
      }
    }

    // Thick white corrugated flexible hose sweeping right and tilting upward
    const steps = 62;
    let tipX = 128, tipY = 66;
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      const cx = 88 + k * 42;
      const cy = 96.5 - Math.sin(k * 1.65) * 20 - k * (10 + lift);
      const flare = k > 0.85 ? (k - 0.85) * 24 : 0;
      const radBase = 9.4 + flare;
      const rib = Math.sin(k * Math.PI * 20);
      const rad = radBase + rib * 1.05;
      const rInt = Math.ceil(rad) + 1;
      for (let dy = -rInt; dy <= rInt; dy++) {
        for (let dx = -rInt; dx <= rInt; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          if (px < 6 || px >= S - 6 || py < 6 || py >= S - 6) continue;
          const ny = dy / rad;
          let v = 0.72 - ny * 0.30 + rib * 0.22;
          if (rib > 0.6 && ny < 0.2) v += 0.14;
          if (rib < -0.5) v -= 0.16;
          if (k > 0.88) v = 0.76 - ny * 0.26;
          const idx = py * S + px;
          occ[idx] = 1;
          col[idx] = rWhite[dIdx(v, rWhite.length, px, py)];
        }
      }
      if (i === steps) { tipX = cx; tipY = cy; }
    }

    // Flared nozzle opening facing right-up
    const nx = Math.round(tipX + 4);
    const ny = Math.round(tipY);
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const dRim = Math.hypot(dx / 5.4, dy / 10.6);
        if (dRim > 1.0) continue;
        const px = nx + dx, py = ny + dy;
        if (px < 6 || px >= S - 6 || py < 6 || py >= S - 6) continue;
        const idx = py * S + px;
        occ[idx] = 1;
        if (dRim > 0.72) {
          col[idx] = rWhite[dIdx(0.76 - dy * 0.03 + (dx < 0 ? 0.1 : -0.1), rWhite.length, px, py)];
        } else {
          col[idx] = dx >= 1 ? rWarm[0] : rDark[dIdx(0.14 - dy * 0.01, rDark.length, px, py)];
        }
      }
    }

    // Build outlined output
    data.fill(0);
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = (y > 118 || x > 125) ? outD : (y < 64 && x < 72) ? outL : outM;
        }
      }
    }
    // 2px ground shadow outline under feet
    for (let y = 128; y < 136; y++) {
      for (let x = 20; x < 84; x++) {
        const i = y * S + x;
        if (!data[i] && occ[i - S]) data[i] = outD;
      }
    }

    // Soft warm wind particles floating out right and upward (no dark outline)
    for (let p = 0; p < 10; p++) {
      const ph = (u + p * 0.10) % 1;
      const px = Math.round(nx + 7 + ph * 22 + (p % 3) * 1.4);
      const py = Math.round(ny - ph * 26 - (p % 4) * 2.5 + Math.sin(ph * 6.283 + p) * 3.8);
      if (px < 8 || px >= S - 8 || py < 12 || py >= S - 10) continue;
      const rad = ph < 0.35 ? 2.6 : ph < 0.72 ? 2.1 : 1.4;
      const ci = ph < 0.30 ? 0 : ph < 0.56 ? 1 : ph < 0.80 ? 2 : 3;
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          const qx = px + dx, qy = py + dy;
          if (qx < 8 || qx >= S - 8 || qy < 12 || qy >= S - 10) continue;
          if (ph > 0.7 && ((qx + qy) & 1) === 0) continue;
          data[qy * S + qx] = rWarm[d < rad * 0.55 ? Math.min(4, ci + 1) : ci];
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return futondryer_hi;
},
function(){
const automatedfeeder_hi = (() => {
  // 自動給餌器 12fps・36コマ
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
  function dIdx(v, len, x, y, sp = 0.45) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rWhite = ramp(["#687892", "#8696b0", "#a2b1c8", "#bdc9dd", "#d6e0ef", "#e8eef8", "#f4f7fc", "#ffffff"]);
  const rGlass = ramp(["#8bc0df", "#add6ee", "#cde8f8", "#e8f6ff", "#ffffff"]);
  const rKibble = ramp(["#4f2c15", "#6e3f1e", "#8f5528", "#b36e34", "#d18d48", "#e9b06a"]);
  const rSilver = ramp(["#455168", "#61708a", "#7f8fa9", "#9eacc4", "#bec9db", "#dbe3f0", "#f2f6fc", "#ffffff"]);
  const rDark = ramp(["#151a26", "#22293a", "#323c52"]);
  const btnCyan = ramp(["#2c7cb8", "#50b0e8", "#9ae0ff"]);
  const greenOn = hex("#58e89e"), greenHi = hex("#cbffe3"), greenOff = hex("#224c38");
  const outD = hex("#161a2a"), outM = hex("#303b54"), outL = hex("#586888");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);

  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // White body vertical rounded tapered tower (behind bowl)
  for (let y = 70; y <= 126; y++) {
    const taper = (126 - y) * 0.16;
    const halfW = 31.5 + taper;
    for (let x = Math.round(82 - halfW); x <= Math.round(82 + halfW); x++) {
      const nx = (x - 82) / halfW;
      const ny = (y - 70) / 56;
      let v = 0.74 - nx * 0.30 - ny * 0.14;
      if (nx < -0.58 && nx > -0.78) v += 0.16;
      if (y === 70 || y === 71) v = 0.30;
      if (y === 72 || y === 73) v = 0.94 - Math.max(0, nx) * 0.25;
      // Subtle horizontal seam mid-housing
      if (y === 98 && Math.abs(nx) < 0.95) v = 0.38;
      if (y === 99 && Math.abs(nx) < 0.95) v = 0.92;
      setB(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
    }
  }

  // Round cyan control button & bezel
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 4.9) continue;
      if (d > 3.7) setB(82 + dx, 84 + dy, rWhite[dx + dy < 0 ? 2 : 6]);
      else setB(82 + dx, 84 + dy, btnCyan[dIdx(0.68 - (dx + dy) * 0.08, btnCyan.length, 82 + dx, 84 + dy)]);
    }
  }

  // Dark arched dispensing chute recess
  for (let y = 101; y <= 122; y++) {
    for (let x = 67; x <= 97; x++) {
      const dx = (x - 82) / 15;
      if (y < 107 && Math.hypot(dx, (107 - y) / 6.2) > 1.0) continue;
      let v = y < 106 ? 0.05 : 0.24 - Math.abs(dx) * 0.16;
      if (y >= 106 && Math.abs(x - 67) <= 1) v = 0.45;
      setB(x, y, rDark[dIdx(v, rDark.length, x, y)]);
    }
  }

  // Protruding round stainless-steel feeding bowl at bottom
  for (let y = 117; y <= 145; y++) {
    for (let x = 35; x <= 129; x++) {
      const dx = x - 82;
      const dy = y - 126;
      if (y >= 127) {
        const w = 46 - (y - 127) * 1.9;
        if (Math.abs(dx) <= w) {
          const nx = dx / Math.max(1, w);
          const ny = (y - 127) / 18;
          // Brushed steel specular vertical bands
          const sheen = Math.exp(-Math.pow((nx + 0.42) * 3.8, 2)) * 0.42 - Math.exp(-Math.pow((nx - 0.12) * 4.5, 2)) * 0.14;
          let v = 0.56 - nx * 0.24 - ny * 0.18 + sheen;
          if (y >= 143) v -= 0.22;
          setB(x, y, rSilver[dIdx(v, rSilver.length, x, y)]);
        }
      }
      // Top metallic rim ellipse
      const dRim = Math.hypot(dx / 46, dy / 9.8);
      if (dRim <= 1.0) {
        const dIn = Math.hypot(dx / 38.5, (dy - 0.8) / 6.6);
        if (dIn <= 1.0) {
          const v = 0.36 + (dx / 46) * 0.18 + (dy / 10) * 0.16;
          setB(x, y, rSilver[dIdx(v, rSilver.length, x, y)]);
        } else {
          const v = 0.72 - (dx / 46) * 0.28 - (dy / 10) * 0.22;
          setB(x, y, rSilver[dIdx(v, rSilver.length, x, y)]);
        }
      }
    }
  }

  // Static resting kibble mound inside bowl
  for (let y = 123; y <= 132; y++) {
    for (let x = 60; x <= 104; x++) {
      if (Math.hypot((x - 82) / 21.5, (y - 129) / 5.2) > 1.0) continue;
      // Clustered round kibble texture
      const gx = Math.floor(x / 4), gy = Math.floor(y / 3);
      const cxp = gx * 4 + 2, cyp = gy * 3 + 1.5;
      const dist = Math.hypot(x - cxp, y - cyp);
      const seed = hash2(gx, gy);
      let v = 0.32 + seed * 0.42 - dist * 0.12 - (y - 123) * 0.04;
      setB(x, y, rKibble[dIdx(v, rKibble.length, x, y)]);
    }
  }

  // Clear tank rear glass walls (y = 30..72, x = 51..113)
  for (let y = 30; y <= 72; y++) {
    for (let x = 51; x <= 113; x++) {
      const nx = (x - 82) / 31;
      let v = 0.48 - Math.abs(nx) * 0.26;
      if (nx < -0.68 && nx > -0.84) v = 0.90;
      if (nx > 0.78) v = 0.28;
      setB(x, y, rGlass[dIdx(v, rGlass.length, x, y)]);
    }
  }

  // White snap lid and handle knob at top (y = 18..31)
  for (let y = 20; y <= 31; y++) {
    const k = (y - 20) / 11;
    const hw = 18 + Math.sin(k * Math.PI * 0.52) * 16;
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const nx = (x - 82) / hw;
      let v = 0.86 - nx * 0.26 - k * 0.18;
      if (y <= 22) v = 0.96 - Math.max(0, nx) * 0.2;
      if (y === 31) v = 0.32;
      setB(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
    }
  }
  for (let y = 17; y <= 21; y++) {
    for (let x = 77; x <= 87; x++) {
      if (Math.hypot((x - 82) / 5.2, (y - 19) / 2.6) <= 1.0) {
        setB(x, y, rWhite[dIdx(0.88 - (x - 77) * 0.04, rWhite.length, x, y)]);
      }
    }
  }

  // Selective outline around static parts
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 128 || x > 115) ? outD : (y < 36 ? outL : outM);
      }
    }
  }
  for (let y = 135; y < 149; y++) {
    for (let x = 35; x < 129; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  // Precompute dense kibble cell pattern inside tank
  const pellets = [];
  for (let py = 44; py <= 74; py += 4) {
    for (let px = 52; px <= 112; px += 4) {
      const jitterX = Math.round((hash2(px, py) - 0.5) * 2.2);
      const jitterY = Math.round((hash2(py, px) - 0.5) * 1.8);
      pellets.push({
        x: px + jitterX,
        y: py + jitterY,
        shade: hash2(px + 13, py + 7)
      });
    }
  }

  function drawSinglePellet(cx, cy) {
    const px = Math.round(cx), py = Math.round(cy);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 2.35) continue;
        const idx = (py + dy) * S + (px + dx);
        if (d > 1.75) data[idx] = outD;
        else data[idx] = rKibble[dIdx(0.84 - (dx + dy) * 0.16, rKibble.length, px + dx, py + dy)];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    data.set(bOut);

    // Kibble shifting slightly inside transparent tank
    const shift = Math.sin(u * Math.PI * 2) * 1.8;
    for (let y = 33; y <= 70; y++) {
      for (let x = 52; x <= 112; x++) {
        const wave = Math.sin((x - 52) * 0.22 + shift) * 2.2;
        if (y < 43 + wave) continue;
        const nx = (x - 82) / 30;
        const gx = Math.floor((x + shift * 0.6) / 4.2);
        const gy = Math.floor(y / 3.8);
        const fpx = (x + shift * 0.6) - (gx * 4.2 + 2.1);
        const fpy = y - (gy * 3.8 + 1.9);
        const dist = Math.hypot(fpx, fpy);
        const seed = hash2(gx, gy);
        let v = 0.25 + seed * 0.56 - (dist / 3.0) * 0.34 - (nx > 0.3 ? 0.18 : 0) - (y > 65 ? 0.14 : 0);
        if (dist > 2.35) v = 0.08;
        data[y * S + x] = rKibble[dIdx(v, rKibble.length, x, y)];
      }
    }

    // Crisp vertical glass specular highlights over tank & kibble
    for (let y = 31; y <= 70; y++) {
      // Primary bright left reflection band
      data[y * S + 56] = rGlass[4];
      data[y * S + 57] = rGlass[4];
      data[y * S + 58] = (y & 1) === 0 ? rGlass[3] : data[y * S + 58];
      if (y < 64 && y > 35) data[y * S + 60] = rGlass[2];
      // Faint right rim reflection
      if ((y & 1) === 0) data[y * S + 109] = rGlass[2];
    }

    // Tiny blinking green LED under button
    const on = (t % 12) < 8;
    const lc = on ? greenOn : greenOff;
    for (let dy = 0; dy < 3; dy++) {
      for (let dx = 0; dx < 4; dx++) {
        data[(92 + dy) * S + (80 + dx)] = (on && dx === 0 && dy === 0) ? greenHi : lc;
      }
    }

    // 3 food pellets falling out of chute into silver bowl
    for (let k = 0; k < 3; k++) {
      const p = (u + k * 0.24) % 1;
      if (p > 0.56) continue;
      const kp = p / 0.56;
      const px = 75 + k * 6.5 + Math.sin(kp * Math.PI) * (k - 1) * 3.5;
      let py = 106 + kp * kp * 21.5;
      if (kp > 0.84) py -= Math.sin(((kp - 0.84) / 0.16) * Math.PI) * 3.8;
      drawSinglePellet(px, py);
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return automatedfeeder_hi;
},
function(){
const smartlock_hi = (() => {
  // スマートロック 12fps・48コマ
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
  function ease(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  const B = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dIdx(v, len, x, y, sp = 0.45) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rBody = ramp(["#0e111c", "#181d2c", "#232a3e", "#2f3850", "#3d4966", "#505f82", "#697aa1", "#8ea1c7"]);
  const rSilver = ramp(["#414c63", "#5a6882", "#7887a3", "#98a6c0", "#b8c5da", "#d6e0ef", "#eff4fb", "#ffffff"]);
  const rBlue = ramp(["#112d54", "#1854a2", "#2486dc", "#42b6ff", "#88dbff", "#ccf1ff", "#ffffff"]);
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

  // Subtle 3/4 right side depth edge
  for (let y = 22; y <= 142; y++) {
    for (let x = 112; x <= 126; x++) {
      const dx = Math.max(0, x - 110);
      const dy = Math.max(0, 38 - y, y - 126);
      if (Math.hypot(dx, dy) > 16.5) continue;
      const v = 0.24 - (x - 112) / 14 * 0.20 - (y - 22) / 120 * 0.08;
      setB(x, y, rBody[dIdx(v, rBody.length, x, y)]);
    }
  }

  // Main matte-black rounded vertical lock body
  const fx0 = 38, fx1 = 116, fy0 = 20, fy1 = 144;
  for (let y = fy0; y <= fy1; y++) {
    for (let x = fx0; x <= fx1; x++) {
      const dx = Math.max(0, fx0 + 16 - x, x - (fx1 - 16));
      const dy = Math.max(0, fy0 + 16 - y, y - (fy1 - 16));
      const dC = Math.hypot(dx, dy);
      if (dC > 16.6) continue;
      const nx = (x - 77) / 39;
      const ny = (y - 82) / 62;
      const micro = (hash2(x, y) - 0.5) * 0.05;
      let v = 0.36 - nx * 0.14 - ny * 0.12 + micro;
      // Crisp chamfered outer bevel highlight on top & left
      const edgeX = Math.min(x - fx0, fx1 - x);
      const edgeY = Math.min(y - fy0, fy1 - y);
      const edgeDist = Math.min(edgeX, edgeY, 16.6 - dC);
      if (edgeDist < 4.2) {
        if (x < 88 && y < 110) v = 0.86 - (edgeDist / 4.2) * 0.38 - Math.max(0, nx) * 0.15;
        else if (x > 106 || y > 134) v = 0.06 + (edgeDist / 4.2) * 0.14;
      }
      // Subtle recessed decorative horizontal line above dial
      if (y === 36 && x >= 58 && x <= 96) v = 0.10;
      if (y === 37 && x >= 58 && x <= 96) v = 0.58;
      // Subtle battery cover seam near bottom
      if (y === 128 && x >= 54 && x <= 100) v = 0.10;
      if (y === 129 && x >= 54 && x <= 100) v = 0.44;
      setB(x, y, rBody[dIdx(v, rBody.length, x, y)]);
    }
  }

  // Selective outline around body
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 128 || x > 114) ? outD : (y < 32 ? outL : outM);
      }
    }
  }
  for (let y = 136; y < 150; y++) {
    for (let x = 42; x < 126; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  const cx = 77, cy = 86;
  // Precompute silver bezel & dish pixel list
  const dialZone = [];
  for (let dy = -38; dy <= 38; dy++) {
    for (let dx = -38; dx <= 38; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 37.2) continue;
      dialZone.push(dx, dy, d);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    data.set(bOut);

    let ringSweep = 0, ringGlow = 0, turnAng = 0;
    if (t < 16) {
      ringSweep = t / 15;
      ringGlow = 1;
    } else if (t < 24) {
      ringSweep = 1;
      ringGlow = 1;
      turnAng = ease((t - 16) / 7) * (Math.PI / 2);
    } else if (t < 33) {
      ringSweep = 1;
      ringGlow = 0.72 + 0.28 * Math.sin(((t - 24) / 9) * Math.PI);
      turnAng = Math.PI / 2;
    } else {
      ringSweep = Math.max(0, 1 - (t - 33) / 14);
      ringGlow = 1 - (t - 33) / 15;
      turnAng = ease(1 - (t - 33) / 14) * (Math.PI / 2);
    }

    // Top tiny status light bar
    for (let dy = -1; dy <= 2; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const px = cx + dx, py = 43 + dy;
        const d = Math.hypot(dx / 4.2, dy / 2.2);
        if (d > 1.0) continue;
        if (ringGlow > 0.22) {
          data[py * S + px] = rBlue[dIdx(ringGlow > 0.7 ? 0.90 - d * 0.28 : 0.62 - d * 0.25, rBlue.length, px, py)];
        } else {
          data[py * S + px] = rBody[1];
        }
      }
    }

    // Glowing blue LED ring + brushed silver bezel + recessed dark dish
    for (let k = 0; k < dialZone.length; k += 3) {
      const dx = dialZone[k], dy = dialZone[k + 1], d = dialZone[k + 2];
      const px = cx + dx, py = cy + dy;
      const idx = py * S + px;

      if (d >= 29.8) {
        let ang = Math.atan2(dx, -dy);
        if (ang < 0) ang += Math.PI * 2;
        const frac = ang / (Math.PI * 2);
        if (frac <= ringSweep && ringGlow > 0.05) {
          const distLead = Math.abs(frac - ringSweep);
          const radialPeak = 1 - Math.abs((d - 33.4) / 3.8);
          let v = (0.50 + radialPeak * 0.36) * ringGlow;
          if (distLead < 0.08 && t < 16) v = 1.0;
          else if (distLead < 0.18 && t < 16) v = Math.max(v, 0.85);
          data[idx] = rBlue[dIdx(v, rBlue.length, px, py)];
        } else {
          data[idx] = rBody[0];
        }
      } else if (d >= 24.4) {
        // Metallic silver bezel with crisp diagonal reflections
        const ang = Math.atan2(dy, dx);
        const sheen = Math.cos(ang * 2 + 1.2) * 0.22;
        const radial = 1 - Math.abs((d - 27.1) / 3.2);
        const v = 0.56 - (dx + dy) * 0.008 + sheen + radial * 0.12;
        data[idx] = rSilver[dIdx(v, rSilver.length, px, py)];
      } else {
        // Recessed dark interior dish
        const v = d > 21.8 ? 0.04 : 0.22 - (dx + dy) * 0.005 + (d < 16 ? 0.06 : 0);
        data[idx] = rBody[dIdx(v, rBody.length, px, py)];
      }
    }

    // Rotated ergonomic thumbturn knob bar
    const ca = Math.cos(turnAng), sa = Math.sin(turnAng);
    for (let dy = -24; dy <= 24; dy++) {
      for (let dx = -24; dx <= 24; dx++) {
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const alx = Math.abs(lx), aly = Math.abs(ly);
        if (aly > 21.2 || alx > 7.8) continue;
        const cap = aly > 16.5 && Math.hypot(lx, aly - 16.5) > 7.8;
        if (cap) continue;
        const px = cx + dx, py = cy + dy;
        const idx = py * S + px;
        if (alx > 6.3 || aly > 19.6) {
          // Brushed silver chamfered edge outline of knob
          data[idx] = rSilver[dIdx(0.54 - (dx + dy) * 0.025, rSilver.length, px, py)];
        } else if (alx <= 1.8 && aly <= 14.5) {
          // Center chrome glossy inlay ridge
          const v = 0.68 - ly * 0.02 - Math.abs(lx) * 0.12;
          data[idx] = rSilver[dIdx(v, rSilver.length, px, py)];
        } else {
          // Matte black body of knob
          const v = 0.34 - (lx * 0.04 + ly * 0.015);
          data[idx] = rBody[dIdx(v, rBody.length, px, py)];
        }
      }
    }

    // Glowing cyan dot indicator at tip of thumbturn
    const ix = Math.round(cx + sa * 14.8);
    const iy = Math.round(cy - ca * 14.8);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        data[(iy + dy) * S + (ix + dx)] = (dx === 0 && dy === 0) ? rBlue[6] : rBlue[4];
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return smartlock_hi;
},
function(){
const dehumidifier_hi = (() => {
  // 除湿機 12fps・48コマ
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
  function dIdx(v, len, x, y, sp = 0.45) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v) + hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }

  const rWhite = ramp(["#687892", "#8696b0", "#a2b1c8", "#bcc9dd", "#d6e0ef", "#e8eef8", "#f4f7fc", "#ffffff"]);
  const rSide = ramp(["#4e5d75", "#64748e", "#7c8ca6", "#96a5bd", "#b2c0d4"]);
  const rDark = ramp(["#151a28", "#232a3e", "#354058", "#4d5a76", "#6a7896"]);
  const rWater = ramp(["#1c5c94", "#287ec2", "#42a4e2", "#6dc4f6", "#a2dfff", "#d6f2ff", "#ffffff"]);
  const rGlass = ramp(["#88a4c0", "#bdd8ec", "#dcf0fc", "#f2faff", "#ffffff"]);
  const ledC = hex("#46e0b4"), ledHi = hex("#d2fff0");
  const outD = hex("#161b2c"), outM = hex("#303b54"), outL = hex("#586888");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);

  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Dark base rubber feet
  for (const [x0, x1] of [[46, 59], [97, 111]]) {
    for (let y = 141; y <= 146; y++) {
      for (let x = x0; x <= x1; x++) {
        setB(x, y, rDark[dIdx(y === 141 ? 0.6 : 0.14, rDark.length, x, y)]);
      }
    }
  }

  // Right 3/4 side panel
  for (let y = 30; y <= 141; y++) {
    for (let x = 107; x <= 123; x++) {
      const k = (x - 107) / 16;
      const topY = 40 - k * 10;
      const botY = 141 - k * 5;
      if (y < topY || y > botY) continue;
      let v = 0.64 - k * 0.36 - (y - topY) / 110 * 0.18;
      if (x === 107) v = 0.16;
      if (y < topY + 2) v += 0.22;
      // Removable tank side latch seam
      if (y >= 88 && y <= 132 && x === 115) v = 0.20;
      if (y >= 88 && y <= 132 && x === 116) v += 0.14;
      // Upper intake vents on side
      if (y >= 54 && y <= 76 && x >= 111 && x <= 119 && (y % 4 === 0)) v = 0.14;
      setB(x, y, rSide[dIdx(v, rSide.length, x, y)]);
    }
  }

  // Top slanted exhaust deck behind louver
  for (let y = 30; y <= 40; y++) {
    const k = (40 - y) / 10;
    const xL = Math.round(42 + k * 15);
    const xR = Math.round(108 + k * 15);
    for (let x = xL; x <= xR; x++) {
      const inSlot = y >= 32 && y <= 38 && x >= xL + 6 && x <= xR - 6;
      if (inSlot) {
        const louver = ((x + y) % 6 === 0) ? 0.32 : 0.08;
        setB(x, y, rDark[dIdx(louver, rDark.length, x, y)]);
      } else {
        setB(x, y, rWhite[dIdx(0.88 - (x - xL) / 70 * 0.18, rWhite.length, x, y)]);
      }
    }
  }

  // Tall slim white front cabinet
  for (let y = 40; y <= 141; y++) {
    for (let x = 40; x <= 107; x++) {
      if ((x === 40 || x === 107) && (y === 40 || y === 141)) continue;
      const nx = (x - 40) / 67;
      const ny = (y - 40) / 101;
      const n = (snoise(x * 0.2, y * 0.2) - 0.5) * 0.04;
      let v = 0.80 - nx * 0.20 - ny * 0.16 + n;
      if (y <= 42 || x <= 42) v = 0.96 - nx * 0.12;
      if (x >= 104 || y >= 138) v -= 0.22;
      // Tank seam groove across front
      if (y === 86 && x >= 42 && x <= 105) v = 0.28;
      if (y === 87 && x >= 42 && x <= 105) v = 0.94;
      // Subtle vertical carry-recess handle on right side
      if (y >= 59 && y <= 81 && x >= 97 && x <= 99) v = x === 97 ? 0.25 : (x === 99 ? 0.90 : 0.45);
      // Control panel recessed band near top
      if (y === 54 && x >= 50 && x <= 92) v = 0.50;
      if (y === 55 && x >= 50 && x <= 92) v = 0.94;
      setB(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
    }
  }

  // Indicator LED & touch control buttons
  for (let dy = 0; dy < 3; dy++) {
    for (let dx = 0; dx < 6; dx++) {
      setB(55 + dx, 47 + dy, (dx === 0 && dy === 0) ? ledHi : ledC);
    }
  }
  for (const bx of [68, 78, 88]) {
    for (let dy = 0; dy < 4; dy++) {
      for (let dx = 0; dx < 4; dx++) {
        setB(bx + dx, 47 + dy, rDark[dy === 0 || dx === 0 ? 3 : 1]);
      }
    }
  }

  const occ = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const open = (1 - Math.cos(u * Math.PI * 2)) * 0.5;

    occ.set(bOcc);
    col.set(bCol);

    // Lower transparent water tank cutout with undulating water & sliding glare
    const sheenPos = 56 + ((u * 40) % 40);
    for (let y = 92; y <= 133; y++) {
      for (let x = 50; x <= 97; x++) {
        const i = y * S + x;
        const isTop = y === 92 || x === 50;
        const isBot = y === 133 || x === 97;
        if (isTop) { col[i] = rDark[3]; continue; }
        if (isBot) { col[i] = rWhite[6]; continue; }

        const wave1 = Math.sin((x - 50) * 0.18 + u * Math.PI * 4) * 2.3;
        const wave2 = Math.cos((x - 50) * 0.31 - u * Math.PI * 2) * 1.1;
        const surf = 109.5 + wave1 + wave2;
        let c;
        if (y >= Math.round(surf)) {
          const depth = (y - surf) / 24;
          if (y <= Math.round(surf) + 1) {
            c = rWater[y === Math.round(surf) ? 6 : 5];
          } else {
            const caustic = Math.sin((x - 50) * 0.25 + y * 0.14 + u * Math.PI * 2) * 0.08;
            const v = 0.62 - depth * 0.52 - (x - 50) / 47 * 0.18 + caustic;
            c = rWater[dIdx(v, rWater.length, x, y)];
          }
        } else {
          // Dry upper tank interior glass
          const nx = (x - 50) / 47;
          const v = 0.62 - nx * 0.26 - (y - 92) / 20 * 0.08;
          c = rGlass[dIdx(v, rGlass.length, x, y)];
        }
        // Moving diagonal glass sheen streak
        const sd = Math.abs((x - sheenPos) + (y - 102) * 0.58);
        if (sd < 3.0) {
          c = y < surf ? rGlass[sd < 1.2 ? 4 : 3] : rWater[sd < 1.2 ? 6 : 5];
        }
        // Water level gauge ticks on right edge of tank
        if (x >= 91 && x <= 95 && (y === 101 || y === 111 || y === 121)) {
          c = rDark[3];
        }
        col[i] = c;
      }
    }

    // Animated hinged louver flap vane opening widely from exhaust slot
    const vaneH = Math.round(open * 22);
    const vaneTop = 39 - vaneH;
    const hSpan = Math.max(5, vaneH);
    for (let dy = 0; dy <= hSpan; dy++) {
      const y = vaneTop + dy;
      const tilt = Math.round((hSpan - dy) * 0.36);
      for (let x = 46 + tilt; x <= 104 + tilt; x++) {
        if (x < 6 || x >= S - 6 || y < 10 || y >= S - 6) continue;
        const i = y * S + x;
        occ[i] = 1;
        const ny = dy / hSpan;
        let v = 0.88 - ny * 0.28 - (x - 46 - tilt) / 60 * 0.14;
        if (dy === 0) v = 0.98;
        else if (dy === hSpan) v = 0.30;
        else if (open > 0.25 && (x % 12 === 0)) v -= 0.12;
        col[i] = rWhite[dIdx(v, rWhite.length, x, y)];
      }
    }

    data.fill(0);
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = (y > 130 || x > 118) ? outD : (y < 42 ? outL : outM);
        }
      }
    }
    for (let y = 142; y < 150; y++) {
      for (let x = 42; x < 118; x++) {
        const i = y * S + x;
        if (!data[i] && occ[i - S]) data[i] = outD;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dehumidifier_hi;
},
function(){
const circulator_hi = (() => {
  // サーキュレーター 12fps・48コマ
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
  function dIdx(v, len, x, y, sp = 0.45) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const rBody = ramp(["#0e111b", "#181d2c", "#242b3f", "#323c56", "#445070", "#5b698c", "#7c8bb0", "#a6b6d6"]);
  const rBlade = ramp(["#2c3448", "#48546e", "#697796", "#8b9ab8", "#b2c0da", "#d4def0", "#eff4fc"]);
  const rDeep = ramp(["#0a0d16", "#111624", "#182032", "#222b42"]);
  const cyanOn = hex("#3ec4f8"), cyanHi = hex("#d8f6ff");
  const outD = hex("#0b0d17"), outM = hex("#21273b"), outL = hex("#424d6c");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Round pedestal base (static)
  for (let y = 118; y <= 145; y++) {
    for (let x = 39; x <= 125; x++) {
      const dx = x - 82, dy = y - 131;
      const dTop = Math.hypot(dx / 42, dy / 10.6);
      const dBot = Math.hypot(dx / 42, (dy - 4.0) / 11.4);
      if (dTop <= 1.0) {
        const nx = dx / 42, ny = dy / 10.6;
        let v = 0.44 - nx * 0.16 - ny * 0.22 + (hash2(x, y) - 0.5) * 0.04;
        if (dTop > 0.88) v = ny < 0 ? 0.62 : 0.16;
        if (dy < -3 && dx < 12) v += 0.14;
        setB(x, y, rBody[dIdx(v, rBody.length, x, y)]);
      } else if (dBot <= 1.0 && dy >= 0) {
        const v = 0.24 - (dx / 42) * 0.18 - (dy / 15) * 0.10;
        setB(x, y, rBody[dIdx(v, rBody.length, x, y)]);
      }
    }
  }
  // Base touch controls & cyan power LED
  for (const bx of [68, 96]) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -2; dx <= 2; dx++) setB(bx + dx, 134 + dy, rBody[dx < 0 ? 6 : 4]);
    }
  }
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -2; dx <= 2; dx++) setB(82 + dx, 134 + dy, (dx === -1 && dy === -1) ? cyanHi : cyanOn);
  }

  // Stout center neck stalk
  for (let y = 102; y <= 126; y++) {
    for (let x = 73; x <= 91; x++) {
      const nx = (x - 82) / 9;
      let v = 0.38 - nx * 0.26;
      if (y === 126) v = 0.12;
      setB(x, y, rBody[dIdx(v, rBody.length, x, y)]);
    }
  }

  const occ = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const yaw = Math.sin(u * Math.PI * 2) * 0.54;
    const sinY = Math.sin(yaw), cosY = Math.cos(yaw);
    const headX = 82 + sinY * 10.5;
    const headY = 67;
    const bladeAng = u * Math.PI * 2 * 4;

    occ.set(bOcc);
    col.set(bCol);

    // Pivoting U-shaped yoke arms flanking head
    const yokeShift = Math.round(sinY * 3.5);
    for (let y = 66; y <= 111; y++) {
      const spread = 32 + Math.min(18, (111 - y) * 1.25);
      for (const s of [-1, 1]) {
        const ax = Math.round(82 + yokeShift + s * spread);
        for (let dx = -3; dx <= 3; dx++) {
          const px = ax + dx;
          const idx = y * S + px;
          occ[idx] = 1;
          const v = 0.34 - (dx / 3) * 0.22 - (s > 0 ? 0.1 : 0);
          col[idx] = rBody[dIdx(v, rBody.length, px, y)];
        }
      }
    }
    for (let y = 107; y <= 113; y++) {
      for (let x = 51 + yokeShift; x <= 113 + yokeShift; x++) {
        const idx = y * S + x;
        occ[idx] = 1;
        col[idx] = rBody[dIdx(0.46 - (y - 107) * 0.06, rBody.length, x, y)];
      }
    }

    // Rear barrel depth shifting opposite yaw
    const rxOuter = 45.5 * Math.max(0.76, cosY);
    const ryOuter = 43.2;
    const backShift = -sinY * 20.5;
    for (let dy = -46; dy <= 46; dy++) {
      for (let dx = -54; dx <= 54; dx++) {
        const dBack = Math.hypot((dx - backShift) / (rxOuter * 0.94), (dy + 3.5) / (ryOuter * 0.96));
        if (dBack > 1.0) continue;
        const px = Math.round(headX + dx), py = Math.round(headY + dy);
        if (px < 6 || px >= S - 6 || py < 6 || py >= S - 6) continue;
        const idx = py * S + px;
        occ[idx] = 1;
        const v = 0.36 - (dy / ryOuter) * 0.22 - (dx / rxOuter) * 0.12 - dBack * 0.08;
        col[idx] = rBody[dIdx(v, rBody.length, px, py)];
      }
    }

    // Front circular black grille drum with spinning 3 blades inside
    const rxi = Math.ceil(rxOuter) + 1;
    const ryi = Math.ceil(ryOuter) + 1;
    for (let dy = -ryi; dy <= ryi; dy++) {
      for (let dx = -rxi; dx <= rxi; dx++) {
        const nx = dx / rxOuter, ny = dy / ryOuter;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        const px = Math.round(headX + dx), py = Math.round(headY + dy);
        const idx = py * S + px;
        occ[idx] = 1;

        if (d >= 0.85) {
          // Rounded thick outer shroud bezel
          const nd = (d - 0.85) / 0.15;
          const sheen = Math.exp(-Math.pow((nx + ny + 0.55) * 2.2, 2)) * 0.25;
          const v = 0.42 - (nx * 0.18 + ny * 0.26) + sheen - Math.abs(nd - 0.45) * 0.24;
          col[idx] = rBody[dIdx(v, rBody.length, px, py)];
          continue;
        }

        // Deep interior cage shadow
        let c = rDeep[dIdx(0.32 - d * 0.28 + (ny < 0 ? 0.1 : -0.05), rDeep.length, px, py)];
        const ang = Math.atan2(ny, nx);

        // 3 sweeping angled fan blades spinning rapidly
        for (let b = 0; b < 3; b++) {
          let da = ang - (bladeAng + b * (Math.PI * 2 / 3));
          da = ((da + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          const swirl = (d - 0.25) * 0.35;
          const effDa = da - swirl;
          const bladeW = 0.24 + d * 0.30;
          if (d > 0.14 && d < 0.82 && Math.abs(effDa) < bladeW) {
            const lead = (bladeW - effDa) / (2 * bladeW);
            const bv = 0.28 + lead * 0.54 - d * 0.12;
            c = rBlade[dIdx(bv, rBlade.length, px, py)];
          }
        }

        // Crisp curved radial grille ribs & concentric rings over blades
        const spokeA = ang + Math.sin(d * 2.4) * 0.26;
        const spoke = Math.abs(Math.sin(spokeA * 6));
        const ringHit = Math.abs(d - 0.64) < 0.030 || Math.abs(d - 0.44) < 0.026 || Math.abs(d - 0.26) < 0.022;
        if (spoke < 0.085 || ringHit) {
          const rv = 0.34 - (nx * 0.16 + ny * 0.22) + (d > 0.4 && nx + ny < -0.1 ? 0.18 : 0);
          c = rBody[dIdx(rv, rBody.length, px, py)];
        }

        // Center circular hub cap with chrome trim ring
        if (d < 0.21) {
          if (d > 0.18) {
            c = rBody[nx + ny < 0 ? 5 : 1];
          } else {
            const hv = 0.44 - (nx * 0.8 + ny * 1.1) - (d * 0.8);
            c = rBody[dIdx(hv, rBody.length, px, py)];
          }
        }
        col[idx] = c;
      }
    }
    // Crisp specular pinpoint on center cap
    col[(Math.round(headY) - 2) * S + (Math.round(headX) - 2)] = rBlade[6];
    col[(Math.round(headY) - 2) * S + (Math.round(headX) - 1)] = rBlade[5];

    data.fill(0);
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = (y > 125 || x > 118) ? outD : (y < 36 ? outL : outM);
        }
      }
    }
    for (let y = 136; y < 150; y++) {
      for (let x = 35; x < 129; x++) {
        const i = y * S + x;
        if (!data[i] && occ[i - S]) data[i] = outD;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return circulator_hi;
},
function(){
const oilheater_hi = (() => {
  // オイルヒーター 12fps・36コマ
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
  function dIdx(v, len, x, y, sp = 0.45) {
    return clamp(Math.floor(v * (len - 1) + 0.5 + (B[y & 3][x & 3] / 16 - 0.5) * sp), 0, len - 1);
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v) + hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }

  const rWhite = ramp(["#697994", "#8696b0", "#a2b1c8", "#bcc9dd", "#d6e0ef", "#e8eef8", "#f4f7fc", "#ffffff"]);
  const rDark = ramp(["#151a26", "#22293a", "#323c52", "#485570", "#657492"]);
  const rHeat = ramp(["#ff8e42", "#ffb068", "#ffcf96", "#ffe8c4", "#fff6e0"]);
  const redOn = [hex("#6b1822"), hex("#c62632"), hex("#f03c46"), hex("#ff7478"), hex("#ffd4d0")];
  const outD = hex("#161b2c"), outM = hex("#303b54"), outL = hex("#586888");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Twin dual-wheel casters underneath
  function drawCaster(cx) {
    for (let y = 128; y <= 132; y++) {
      for (let x = cx - 10; x <= cx + 10; x++) {
        setB(x, y, rDark[dIdx(0.68 - (y - 128) * 0.14, rDark.length, x, y)]);
      }
    }
    for (const wx of [cx - 7, cx + 7]) {
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx / 3.8, dy / 4.8);
          if (d > 1.0) continue;
          const v = d < 0.35 ? 0.72 : 0.30 - (dx + dy) * 0.05;
          setB(wx + dx, 136 + dy, rDark[dIdx(v, rDark.length, wx + dx, 136 + dy)]);
        }
      }
    }
  }
  drawCaster(41);
  drawCaster(121);

  // Inner horizontal manifold pipes linking all 8 fins
  for (let x = 40; x <= 134; x++) {
    for (const py of [58, 118]) {
      for (let dy = -2; dy <= 2; dy++) {
        setB(x, py + dy, rWhite[dIdx(0.42 - dy * 0.15, rWhite.length, x, py + dy)]);
      }
    }
  }

  // 8 vertical fluted white oil fins (x spans 45..137)
  for (let f = 0; f < 8; f++) {
    const x0 = 46 + f * 11.4;
    for (let y = 48; y <= 128; y++) {
      for (let dx = 0; dx < 9; dx++) {
        const px = Math.round(x0 + dx);
        if ((y === 48 || y === 128) && (dx === 0 || dx === 8)) continue;
        const nx = dx / 8;
        const ny = (y - 48) / 80;
        let v = 0.88 - nx * 0.56 - ny * 0.12 + (snoise(px * 0.25, y * 0.15) - 0.5) * 0.04;
        if (y <= 50) v = 0.96 - nx * 0.28;
        if (y >= 125) v -= 0.20;
        // Characteristic pressed horizontal baffle ribs inside each fin
        if ((y === 70 || y === 71 || y === 96 || y === 97) && dx >= 2 && dx <= 6) {
          v = (y === 70 || y === 96) ? 0.42 : 0.92;
        }
        setB(px, y, rWhite[dIdx(v, rWhite.length, px, y)]);
      }
    }
    // Deep recessed gap between adjacent fins
    if (f < 7) {
      for (let y = 51; y <= 125; y++) {
        const gx = Math.round(x0 + 9);
        setB(gx, y, rWhite[1]);
        setB(gx + 1, y, rWhite[0]);
      }
    }
  }

  // Left control housing box
  for (let y = 47; y <= 129; y++) {
    for (let x = 22; x <= 44; x++) {
      if ((x === 22 || x === 44) && (y === 47 || y === 129)) continue;
      const nx = (x - 22) / 22;
      const ny = (y - 47) / 82;
      let v = 0.84 - nx * 0.26 - ny * 0.14;
      if (y <= 49 || x <= 24) v = 0.96 - nx * 0.12;
      if (x === 44) v = 0.18;
      if (y >= 126) v -= 0.18;
      setB(x, y, rWhite[dIdx(v, rWhite.length, x, y)]);
    }
  }
  // Recessed grip handle cutout near top of control panel
  for (let y = 56; y <= 68; y++) {
    for (let x = 28; x <= 38; x++) {
      if ((x === 28 || x === 38) && (y === 56 || y === 68)) continue;
      const v = y <= 58 ? 0.10 : y >= 66 ? 0.42 : 0.22 - (x - 28) / 10 * 0.08;
      setB(x, y, rDark[dIdx(v, rDark.length, x, y)]);
    }
  }
  // Thermostat rotary dial knob
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -6; dx <= 6; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 6.2) continue;
      const px = 33 + dx, py = 84 + dy;
      if (d > 4.9) setB(px, py, rWhite[dx + dy < 0 ? 1 : 6]);
      else setB(px, py, rWhite[dIdx(0.76 - (dx + dy) * 0.06, rWhite.length, px, py)]);
    }
  }
  for (let i = -3; i <= 0; i++) setB(33, 84 + i, rDark[1]);
  // Tiny heat mode switches
  for (let by = 96; by <= 99; by++) {
    for (let bx = 28; bx <= 32; bx++) setB(bx, by, rDark[by === 96 ? 3 : 1]);
    for (let bx = 34; bx <= 38; bx++) setB(bx, by, rDark[by === 96 ? 3 : 1]);
  }

  // Selective outline around static unit
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 125 || x > 130) ? outD : (y < 52 ? outL : outM);
      }
    }
  }
  for (let y = 138; y < 146; y++) {
    for (let x = 25; x < 140; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    data.set(bOut);

    // Red power heating lamp pulsing gently + soft glow halo on white face
    const lampOn = (t % 18) < 12;
    const lx = 33, ly = 110;
    if (lampOn) {
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 3.5 && d <= 6.2 && ((lx + dx + ly + dy) & 1) === 0) {
            data[(ly + dy) * S + (lx + dx)] = hex("#ffd4cf");
          }
        }
      }
    }
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const px = lx + dx, py = ly + dy;
        let c;
        if (Math.abs(dx) === 4 || Math.abs(dy) === 3) {
          c = rDark[dx + dy < 0 ? 1 : 3];
        } else if (lampOn) {
          c = (dx <= -1 && dy <= -1) ? redOn[4] : (dx <= 1 && dy <= 1) ? redOn[3] : redOn[2];
        } else {
          c = redOn[0];
        }
        data[py * S + px] = c;
      }
    }

    // Soft shimmering pale-orange heat haze rising between fin gaps (no black outline)
    for (let g = 0; g < 7; g++) {
      const gx = 55 + g * 11.4;
      const p = (u + g * 0.142) % 1;
      for (let h = 0; h < 27; h++) {
        const life = h / 27;
        const py = Math.round(44 - h - ((p * 6) % 3));
        if (py < 16) continue;
        const sway = Math.sin(u * Math.PI * 2 + h * 0.25 + g * 1.1) * (1.8 + life * 2.5);
        const px = Math.round(gx + sway);
        // Subtle fade out near tip
        if (life > 0.55 && ((px + py + g) & 1) === 0) continue;
        if (life > 0.80 && ((px * 3 + py) & 3) !== 0) continue;
        const ci = dIdx(life, rHeat.length, px, py, 0.35);
        data[py * S + px] = rHeat[ci];
        if (h < 15 && ((h + g) & 1) === 0) {
          data[py * S + (px + 1)] = rHeat[Math.min(4, ci + 1)];
        }
        if (h < 9 && ((h + g) & 1) === 1) {
          data[py * S + (px - 1)] = rHeat[Math.min(4, ci + 1)];
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return oilheater_hi;
},
function(){
const towerfan_hi = (() => {
  // タワーファン 12fps・48コマ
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

  const rSilver = ramp(["#475268", "#62718c", "#7e8ea8", "#9caac2", "#bac6d9", "#d8e1ef", "#f0f4fa", "#ffffff"]);
  const rBlack = ramp(["#10131e", "#1b2030", "#272e44", "#353f5b", "#495676", "#647498", "#8ea0c4"]);
  const rAir = ramp(["#49beff", "#7cd2ff", "#b2e6ff", "#def5ff"]);
  const ledC = hex("#38c0f8"), ledHi = hex("#d8f6ff");
  const outD = hex("#0f1220"), outM = hex("#262f46"), outL = hex("#4c5978");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Round black pedestal base (static)
  for (let y = 126; y <= 147; y++) {
    for (let x = 45; x <= 119; x++) {
      const dx = x - 82, dy = y - 135;
      const dTop = Math.hypot(dx / 35.5, dy / 9.2);
      const dBot = Math.hypot(dx / 35.5, (dy - 4.0) / 9.8);
      if (dTop <= 1.0) {
        const v = 0.44 - (dx / 35.5) * 0.18 - (dy / 9.2) * 0.18 + (dTop > 0.88 ? -0.18 : 0);
        setB(x, y, rBlack[dIdx(v, rBlack.length, x, y)]);
      } else if (dBot <= 1.0 && dy >= 0) {
        const v = 0.24 - (dx / 35.5) * 0.20 - (dy / 14) * 0.08;
        setB(x, y, rBlack[dIdx(v, rBlack.length, x, y)]);
      }
    }
  }

  const occ = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const osc = Math.sin(u * Math.PI * 2);
    const bodyCx = 82 + osc * 3.2;
    const slitShift = osc * 7.8;

    occ.set(bOcc);
    col.set(bCol);

    // Tall slender brushed-silver & matte-black cylindrical tower
    const rCyl = 21.8;
    for (let y = 24; y <= 133; y++) {
      const w = y < 31 ? rCyl - (31 - y) * 0.55 : rCyl;
      const slitX = bodyCx + slitShift;
      for (let x = Math.round(bodyCx - w); x <= Math.round(bodyCx + w); x++) {
        const nx = (x - bodyCx) / w;
        const idx = y * S + x;
        occ[idx] = 1;
        const inFrontBand = Math.abs(x - slitX) <= 10.2 && y >= 33 && y <= 122;
        const inSlit = Math.abs(x - slitX) <= 6.8 && y >= 37 && y <= 116;

        if (inSlit) {
          // Dark airflow slot with inner vertical vane louver bars
          const sx = Math.abs(x - slitX);
          const louver = (y % 5 === 0) ? 0.34 : 0.12 - sx * 0.01;
          col[idx] = rBlack[dIdx(louver, rBlack.length, x, y)];
        } else if (inFrontBand) {
          // Glossy black fascia framing the vertical slit
          const edge = Math.abs(Math.abs(x - slitX) - 10.2) < 1.2;
          const v = edge ? 0.62 : 0.30 - (x - slitX) / 10 * 0.12;
          col[idx] = rBlack[dIdx(v, rBlack.length, x, y)];
        } else if (y >= 125) {
          // Lower black rotating swivel collar
          const v = 0.32 - nx * 0.22;
          col[idx] = rBlack[dIdx(v, rBlack.length, x, y)];
        } else {
          // Brushed metallic silver outer wrap with vertical anisotropic sheen
          const sheen = Math.exp(-Math.pow((nx + 0.42) * 3.4, 2)) * 0.42 - Math.exp(-Math.pow((nx - 0.18) * 3.0, 2)) * 0.12;
          const brush = ((y & 3) === 0 ? 0.03 : 0);
          let v = 0.54 - nx * 0.24 + sheen + brush;
          if (y === 28 || y === 29) v += 0.18;
          if (y === 124) v -= 0.24;
          col[idx] = rSilver[dIdx(v, rSilver.length, x, y)];
        }
      }
    }

    // Slanted dark top control cap ellipse
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -21; dx <= 21; dx++) {
        const d = Math.hypot(dx / 20.4, dy / 6.2);
        if (d > 1.0) continue;
        const px = Math.round(bodyCx + dx), py = 23 + dy;
        const idx = py * S + px;
        occ[idx] = 1;
        const v = 0.44 - (dx / 20.4) * 0.16 - (dy / 6.2) * 0.28 + (d > 0.85 ? -0.18 : 0);
        col[idx] = rBlack[dIdx(v, rBlack.length, px, py)];
      }
    }
    // Glowing cyan power dot on top cap
    const lpx = Math.round(bodyCx + slitShift * 0.5);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        col[(23 + dy) * S + (lpx + dx)] = (dx === 0 && dy === 0) ? ledHi : ledC;
      }
    }

    data.fill(0);
    for (let y = 5; y < S - 5; y++) {
      const r = y * S;
      for (let x = 5; x < S - 5; x++) {
        const i = r + x;
        if (occ[i]) { data[i] = col[i]; continue; }
        if (occ[i - 1] || occ[i + 1] || occ[i - S] || occ[i + S]) {
          data[i] = (y > 130 || x > 110) ? outD : (y < 28 ? outL : outM);
        }
      }
    }
    for (let y = 140; y < 152; y++) {
      for (let x = 42; x < 122; x++) {
        const i = y * S + x;
        if (!data[i] && occ[i - S]) data[i] = outD;
      }
    }

    // Delicate sky-blue airflow ribbons drifting from vertical slit (no dark outline)
    const dir = osc >= 0 ? 1 : -1;
    for (let s = 0; s < 6; s++) {
      const p = (u * 2 + s * 0.168) % 1;
      const baseY = 43 + s * 14.5;
      const dist = 14 + p * 35;
      const len = Math.round(13 + Math.sin(p * Math.PI) * 11);
      for (let i = 0; i < len; i++) {
        const k = i / len;
        const px = Math.round(bodyCx + slitShift + dir * (dist + i));
        const wave = Math.sin((i * 0.34 + p * 6.283)) * 2.4;
        const py = Math.round(baseY + wave);
        if (px < 16 || px >= S - 16 || py < 16 || py >= S - 16) continue;
        if (p > 0.72 && ((px + py) & 1) === 0) continue;
        const ci = (p > 0.68 || k > 0.78) ? 3 : (p < 0.25 && k < 0.35) ? 0 : (k < 0.5 ? 1 : 2);
        data[py * S + px] = rAir[ci];
        if (k > 0.2 && k < 0.8 && p < 0.65 && ((px + py) & 1) === 0) {
          data[(py + 1) * S + px] = rAir[Math.min(3, ci + 1)];
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return towerfan_hi;
},
function(){
const facialsteamer_hi = (() => {
  // フェイススチーマー 12fps・36コマ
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

  const rPearl = ramp(["#8b7280", "#ab909e", "#c8aeb9", "#e0cdd5", "#f0e1e7", "#faf1f5", "#fff9fb", "#ffffff"]);
  const rRose = ramp(["#783938", "#9f504a", "#c46e64", "#df9083", "#f0b4a6", "#f8d4c8", "#ffece5", "#ffffff"]);
  const rDark = ramp(["#251c28", "#3a2d3f", "#524258"]);
  const rMist = ramp(["#d2e8fb", "#e5f3ff", "#f4faff", "#ffffff"]);
  const pinkOn = [hex("#8c2d5c"), hex("#db4e92"), hex("#ff7ab8"), hex("#ffbce0"), hex("#ffe6f4")];
  const outD = hex("#261728"), outM = hex("#523446"), outL = hex("#8a6476");

  const bOcc = new Uint8Array(S * S);
  const bCol = new Uint32Array(S * S);
  const bOut = new Uint32Array(S * S);

  function setB(x, y, c) {
    if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) return;
    const i = y * S + x;
    bOcc[i] = 1;
    bCol[i] = c;
  }

  // Rose-gold metallic pedestal base
  for (let y = 124; y <= 145; y++) {
    for (let x = 24; x <= 94; x++) {
      const dx = (x - 59) / 33.2;
      const dy = (y - 134) / 9.8;
      if (Math.hypot(dx, dy) > 1.0) continue;
      const sheen = Math.exp(-Math.pow((dx + 0.42) * 3.0, 2)) * 0.36;
      const v = 0.56 - dx * 0.24 - dy * 0.22 + sheen;
      setB(x, y, rRose[dIdx(v, rRose.length, x, y)]);
    }
  }

  // Rounded pearl-white egg/dome body with rose-gold collar & crown
  for (let y = 59; y <= 135; y++) {
    const ny = (y - 97) / 38;
    if (Math.abs(ny) > 1.0) continue;
    const halfW = (31.5 - ny * 3.4) * Math.sqrt(Math.max(0, 1 - ny * ny * 0.72));
    for (let x = Math.round(59 - halfW); x <= Math.round(59 + halfW); x++) {
      const nx = (x - 59) / Math.max(1, halfW);
      if (y <= 65 || (y >= 104 && y <= 108)) {
        // Brushed rose-gold collar and top crown cap
        const sheen = Math.exp(-Math.pow((nx + 0.38) * 2.8, 2)) * 0.40;
        const v = 0.54 - nx * 0.26 - (y <= 65 ? (y - 59) * 0.03 : (y - 104) * 0.05) + sheen;
        setB(x, y, rRose[dIdx(v, rRose.length, x, y)]);
      } else {
        // Lustrous pearl-white curved dome
        const spec = Math.exp(-Math.pow(nx + 0.38, 2) * 7 - Math.pow(ny + 0.22, 2) * 4) * 0.32;
        const rim = Math.max(0, nx - 0.5) * 0.24;
        const v = 0.68 - nx * 0.26 - ny * 0.16 + spec - rim;
        setB(x, y, rPearl[dIdx(v, rPearl.length, x, y)]);
      }
    }
  }

  // Angled upward-right circular mist nozzle protruding from upper front
  for (let i = 0; i <= 26; i++) {
    const k = i / 26;
    const cx = 71 + k * 21.5;
    const cy = 79 - k * 19.2;
    const rad = 10.6 - k * 1.4;
    const rInt = Math.ceil(rad);
    for (let dy = -rInt; dy <= rInt; dy++) {
      for (let dx = -rInt; dx <= rInt; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad) continue;
        const px = Math.round(cx + dx), py = Math.round(cy + dy);
        const nx = dx / rad, ny = dy / rad;
        const isTip = i >= 20;
        if (isTip) {
          const sheen = Math.exp(-Math.pow((nx + ny + 0.5) * 2.2, 2)) * 0.28;
          const v = 0.56 - (nx * 0.22 + ny * 0.30) + sheen;
          setB(px, py, rRose[dIdx(v, rRose.length, px, py)]);
        } else {
          const v = 0.72 - (nx * 0.18 + ny * 0.34);
          setB(px, py, rPearl[dIdx(v, rPearl.length, px, py)]);
        }
      }
    }
  }
  // Dark recessed circular nozzle bore at tip
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 4.9) continue;
      const px = 93 + dx, py = 59 + dy;
      setB(px, py, dy < -1.5 ? rMist[1] : rDark[dIdx(0.28 - d * 0.04, rDark.length, px, py)]);
    }
  }

  // Selective warm plum-rose outline
  for (let y = 1; y < S - 1; y++) {
    const r = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = r + x;
      if (bOcc[i]) { bOut[i] = bCol[i]; continue; }
      if (bOcc[i - 1] || bOcc[i + 1] || bOcc[i - S] || bOcc[i + S]) {
        bOut[i] = (y > 125 || x > 86) ? outD : (y < 64 ? outL : outM);
      }
    }
  }
  for (let y = 138; y < 149; y++) {
    for (let x = 22; x < 98; x++) {
      const i = y * S + x;
      if (!bOut[i] && bOcc[i - S]) bOut[i] = outD;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const u = t / N;
    data.set(bOut);

    // Pulsing pink indicator lamp & gentle halo on pearl front
    const glow = Math.sin(u * Math.PI * 2) > -0.2;
    const lx = 75, ly = 117;
    if (glow) {
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 3.2 && d <= 6.2 && ((lx + dx + ly + dy) & 1) === 0) {
            data[(ly + dy) * S + (lx + dx)] = pinkOn[4];
          }
        }
      }
    }
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 3.2) continue;
        const px = lx + dx, py = ly + dy;
        let c;
        if (glow) {
          c = (dx <= -1 && dy <= -1) ? pinkOn[4] : d < 1.8 ? pinkOn[3] : pinkOn[2];
        } else {
          c = d < 2.2 ? pinkOn[1] : pinkOn[0];
        }
        data[py * S + px] = c;
      }
    }

    // Fine curving pure-white mist plume billowing up-right from nozzle (no dark border)
    for (let p = 0; p < 28; p++) {
      const ph = (u + p * (1 / 28)) % 1;
      const sx = 96 + ph * 41 + Math.sin(ph * 5.0 + p * 0.4) * 3.2;
      const sy = 57 - Math.pow(ph, 0.80) * 36 + Math.cos(ph * 3.6 + p * 0.5) * 2.2;
      const rad = 2.6 + ph * 7.6;
      if (sx > 147 || sy < 17) continue;
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          const qx = Math.round(sx + dx), qy = Math.round(sy + dy);
          if (qx < 8 || qx >= S - 10 || qy < 14 || qy >= S - 10) continue;
          const nd = d / rad;
          if (ph > 0.68 && ((qx + qy) & 1) === 0) continue;
          if (ph > 0.82 && ((qx * 3 + qy) & 3) !== 0) continue;
          if (nd > 0.65 && ((qx + qy + p) & 1) === 0) continue;
          const ci = nd < 0.45 ? 3 : nd < 0.72 ? 2 : nd < 0.88 ? 1 : 0;
          data[qy * S + qx] = rMist[ci];
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return facialsteamer_hi;
}
]);
