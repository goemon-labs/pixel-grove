window.pixelBatch("2741-hi",[
function(){
const sports_drink_bottle_hi = (() => {
  // スポーツドリンク　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const P = {
    outD: hex("#182234"), outM: hex("#325882"), outL: hex("#6e90b3"),
    white: hex("#fcfeff")
  };
  const bottleR = makeRamp(["#387ab3", "#64b0e0", "#a6d9f5", "#ebf8ff"], 14);
  const liqR = makeRamp(["#227ec4", "#4eb0ea", "#9cdbff", "#dff6ff"], 12);
  const capR = makeRamp(["#7a89a8", "#adb9d1", "#dbe2f0", "#fffefc"], 12);

  const cx = 80;
  function bottleHW(y) {
    if (y < 30) return 9.2;
    if (y < 43) return 23.0;
    if (y < 59) {
      const t = (y - 43) / 16;
      return 23.0 + Math.sin(t * Math.PI * 0.5) * 12.2;
    }
    if (y < 94) {
      const t = (y - 59) / 35;
      return 35.2 - Math.sin(t * Math.PI) * 6.0;
    }
    if (y <= 137) {
      const t = (y - 94) / 43;
      return 35.2 + Math.sin(t * Math.PI * 0.7) * 1.8;
    }
    return Math.max(0, 35.2 - (y - 137) * 5.2);
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const tilt = Math.sin(p) * 4.5;
    const liqBase = 74;
    workCol.fill(0);
    workOcc.fill(0);

    // 1. White pop-up sports drinking nozzle tip
    for (let y = 18; y <= 31; y++) {
      const hw = y <= 20 ? 7.0 : (y < 26 ? 7.8 : 10.0);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(capR, y <= 20 ? 0.92 : 0.68 - u * 0.38, x, y, 0.05);
      }
    }

    // 2. Contoured translucent light-blue plastic bottle & tilting pale-blue drink
    for (let y = 41; y <= 144; y++) {
      const hw = bottleHW(y);
      if (hw < 1) continue;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = 140.0 + 5.5 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        const i = y * S + x;
        workOcc[i] = 1;
        if (y > botArc - 8.2) {
          let bv = 0.38 + (1 - Math.abs(u)) * 0.32;
          if (y > botArc - 3.6) bv -= 0.24;
          else if (u < -0.10 && u > -0.58) bv = 0.90;
          workCol[i] = sampleRamp(bottleR, bv, x, y, 0.06);
          continue;
        }
        const inGrip = y >= 67 && y <= 89;
        const ridge = inGrip ? Math.sin((y - 67) * 0.78) * 0.14 : 0;
        if (Math.abs(u) > 0.88) {
          workCol[i] = sampleRamp(bottleR, u < 0 ? 0.76 : 0.26, x, y, 0.05);
          continue;
        }
        const ly = liqBase + u * tilt;
        if (y < ly) {
          workCol[i] = sampleRamp(bottleR, 0.62 - u * 0.30 + ridge, x, y, 0.06);
        } else {
          let lv = 0.54 - u * 0.32 - ((y - ly) / (botArc - 8.2 - ly)) * 0.20 + ridge;
          if (y < ly + 4.8) lv = Math.max(lv, 0.92 - u * 0.10);
          workCol[i] = sampleRamp(liqR, lv, x, y, 0.07);
        }
      }
    }

    // 3. White ribbed screw cap collar
    for (let y = 28; y <= 44; y++) {
      const hw = y <= 30 ? 20.5 : 24.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const rib = Math.sin((x - cx) * 1.45) * 0.12;
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(capR, y >= 42 ? 0.20 : (y <= 30 ? 0.86 : 0.62 - u * 0.34 + rib), x, y, 0.05);
      }
    }

    // 4. Vertical specular reflection streak
    for (let y = 50; y <= 130; y++) {
      const hw = bottleHW(y);
      const lx = Math.round(cx - hw * 0.68);
      for (let w = 0; w < 4; w++) {
        if (y < 104 || y > 110) {
          const i = y * S + lx + w;
          workCol[i] = lerpColor(workCol[i], P.white, w === 1 || w === 2 ? 0.78 : 0.36);
        }
      }
    }

    // 5. Gleaming sliding water droplet running down outer right side
    const dp = ((t + 14) % N) / N;
    const dY = 56 + dp * 70;
    const dX = cx + bottleHW(dY) * 0.56;
    for (let dy = -4; dy <= 5; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const r = Math.hypot(dx / 2.8, (dy - 0.5) / 3.8);
        if (r > 1.0) continue;
        const i = Math.round(dY + dy) * S + Math.round(dX + dx);
        if (dx < 0 && dy < 1) workCol[i] = P.white;
        else if (r > 0.72 && dy > 0) workCol[i] = bottleR[1];
        else workCol[i] = lerpColor(workCol[i], P.white, 0.58);
      }
    }
    if (dp > 0.1) workCol[Math.round(dY - 8) * S + Math.round(dX)] = bottleR[12];

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 116 ? P.outD : y < 44 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sports_drink_bottle_hi;
},
function(){
const protein_shaker_hi = (() => {
  // プロテインシェイカー　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const P = {
    outD: hex("#181620"), outM: hex("#3b3c4d"), outL: hex("#6c748c"),
    white: hex("#fcfeff"), tick: hex("#526078"),
    wireD: hex("#7c8aa3"), wireH: hex("#eaf2ff")
  };
  const plasticR = makeRamp(["#5c6c87", "#8d9eb8", "#c2cee0", "#edf3fa", "#ffffff"], 12);
  const lidR = makeRamp(["#1c1c26", "#353747", "#52556b", "#787d99"], 10);
  const shakeR = makeRamp(["#3e2214", "#6b3e24", "#9c623d", "#cb9872", "#e8cab0"], 14);

  const cx = 80, topY = 46, botY = 142;
  function cupHW(y) {
    const v = clamp((y - topY) / (botY - topY), 0, 1);
    return 36.0 - v * 8.4;
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const liqBase = 71 + Math.sin(p * 2) * 3.5;
    workCol.fill(0);
    workOcc.fill(0);

    // 1. Frosted translucent shaker cup with chocolate protein shake
    for (let y = topY; y <= botY; y++) {
      const hw = cupHW(y);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.5 + 5.2 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        const i = y * S + x;
        workOcc[i] = 1;
        if (y > botArc - 8.2) {
          let pv = 0.36 + (1 - Math.abs(u)) * 0.32;
          if (y > botArc - 3.6) pv -= 0.24;
          else if (u < -0.15 && u > -0.60) pv = 0.90;
          workCol[i] = sampleRamp(plasticR, pv, x, y, 0.05);
          continue;
        }
        if (Math.abs(u) > 0.87) {
          workCol[i] = sampleRamp(plasticR, u < 0 ? 0.78 : 0.28, x, y, 0.05);
          continue;
        }
        const ly = liqBase + Math.sin(u * 4.2 + p) * 3.2;
        if (y < ly) {
          workCol[i] = sampleRamp(plasticR, 0.64 - u * 0.30, x, y, 0.05);
        } else {
          let sv = 0.50 - u * 0.30 - ((y - ly) / (botArc - 8.2 - ly)) * 0.22;
          if (y < ly + 7.2) {
            const foamBub = ((x + (t >> 1)) % 7 < 3 && (y - Math.round(ly)) < 5) ? 0.26 : 0.14;
            sv += foamBub;
          }
          workCol[i] = sampleRamp(shakeR, sv, x, y, 0.07);
        }
      }
    }

    // 2. Churning silver wire blender ball visible inside shake
    const bx = cx + 4 + Math.sin(p) * 4.0;
    const by = 107 + Math.cos(p * 2) * 5.2;
    const br = 13.5;
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const d = Math.hypot(dx, dy);
        const onWire = Math.abs(d - br) < 1.5 ||
          (d < br && (Math.abs(dy) < 1.4 || Math.abs(dx - dy * 0.6) < 1.3 || Math.abs(dx + dy * 0.6) < 1.3));
        if (!onWire) continue;
        const xi = Math.round(bx + dx), yi = Math.round(by + dy);
        if (Math.abs(xi - cx) < cupHW(yi) - 4) {
          workCol[yi * S + xi] = lerpColor(workCol[yi * S + xi], dx < 2 && dy < 2 ? P.wireH : P.wireD, 0.78);
        }
      }
    }

    // 3. Clean measurement tick lines on right side (NO text/numbers!)
    for (let k = 0; k < 5; k++) {
      const ty = 63 + k * 15;
      const hw = cupHW(ty);
      const len = k % 2 === 0 ? 12 : 7;
      for (let dx = 0; dx < len; dx++) {
        const xi = Math.round(cx + hw * 0.78) - dx;
        workCol[ty * S + xi] = P.tick;
        workCol[(ty + 1) * S + xi] = P.tick;
      }
    }

    // 4. Chunky ribbed black screw lid + hinged flip spout + carry loop
    for (let y = 29; y <= 46; y++) {
      const hw = y <= 33 ? 35.0 : 38.8;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const grip = y > 33 && y < 44 ? Math.sin((x - cx) * 1.1) * 0.14 : 0;
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(lidR, y >= 44 ? 0.18 : (y <= 32 ? 0.72 - u * 0.22 : 0.48 - u * 0.30 + grip), x, y, 0.05);
      }
    }
    for (let y = 18; y <= 29; y++) {
      for (let x = cx - 20; x <= cx - 2; x++) {
        const u = (x - (cx - 11)) / 9;
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(lidR, y === 18 ? 0.85 : 0.50 - u * 0.30, x, y, 0.05);
      }
    }
    // Carry loop handle on right of lid
    for (let y = 18; y <= 30; y++) {
      for (let x = cx + 13; x <= cx + 27; x++) {
        if (y >= 22 && x >= cx + 16 && x <= cx + 24) continue;
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(lidR, y <= 21 ? 0.72 : (x < cx + 16 ? 0.55 : 0.25), x, y, 0.05);
      }
    }

    // 5. Crisp vertical specular reflection streak
    for (let y = 55; y <= 130; y++) {
      const hw = cupHW(y);
      const lx = Math.round(cx - hw * 0.68);
      for (let w = 0; w < 4; w++) {
        if (y < 104 || y > 110) {
          const i = y * S + lx + w;
          workCol[i] = lerpColor(workCol[i], P.white, w === 1 || w === 2 ? 0.76 : 0.34);
        }
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 114 ? P.outD : y < 44 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return protein_shaker_hi;
},
function(){
const tomato_soup_cup_hi = (() => {
  // トマトスープカップ　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const P = {
    outD: hex("#221822"), outM: hex("#4d4c63"), outL: hex("#727e9e"),
    cream0: hex("#f5dfd2"), cream1: hex("#fffdf6"),
    stBorder: hex("#66799c"), stMid: hex("#d4e1f4"), stCore: hex("#fcfdff")
  };
  const porcR = makeRamp(["#6e7d9d", "#9aaac9", "#c8d3e8", "#e8eef7", "#fffdf7"], 16);
  const soupR = makeRamp(["#75110e", "#b31e17", "#dc3424", "#f45d3f", "#ff9675"], 16);

  const cx = 71, rimY = 78, botY = 140;
  const rx = 49.0, ry = 22.0;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  function putB(x, y, col) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = col;
  }

  // Right ceramic ear handle
  const hx = cx + 48, hy = rimY + 27;
  for (let dy = -21; dy <= 22; dy++) {
    for (let dx = -10; dx <= 26; dx++) {
      const dO = (dx / 20.0) ** 2 + (dy / 19.6) ** 2;
      const dI = ((dx - 1.2) / 9.6) ** 2 + (dy / 10.6) ** 2;
      if (dO <= 1.0 && dI >= 1.0 && dx > -8) {
        let pv = 0.60 - (dy / 22) * 0.36 - (dx / 26) * 0.24;
        if (dy < -9 && dO < 0.85 && dx > 0) pv = 0.94;
        if (dI < 1.24 && dy < 4) pv -= 0.18;
        if (dO > 0.90 && dy > 2) pv -= 0.22;
        putB(hx + dx, hy + dy, sampleRamp(porcR, pv, hx + dx, hy + dy, 0.07));
      }
    }
  }

  // Low foot ring
  for (let y = botY - 8; y <= botY; y++) {
    const v = (y - (botY - 8)) / 8;
    const hw = 26.5 - v * 1.4;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      putB(x, y, sampleRamp(porcR, 0.44 - u * 0.30 - (y > botY - 2 ? 0.20 : 0), x, y, 0.07));
    }
  }

  // Wide white porcelain soup cup bowl
  for (let y = rimY; y <= botY - 5; y++) {
    const v = (y - rimY) / (botY - 5 - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
    const hw = 26.5 + (rx - 26.5) * curve;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      let pv = 0.66 - u * 0.42 - v * 0.18;
      if (u > -0.68 && u < -0.44 && v > 0.22 && v < 0.68) {
        pv = Math.max(pv, 0.88 + (1 - Math.abs(u + 0.56) / 0.12) * 0.12);
      }
      if (v > 0.84) pv -= 0.22;
      putB(x, y, sampleRamp(porcR, pv, x, y, 0.07));
    }
  }

  // Rim ellipse
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d >= 0.76) {
        let pv = 0.90 - (nx > 0.25 ? (nx - 0.25) * 0.40 : 0) - (ny > 0.3 ? 0.16 : 0);
        if (d > 0.92 && ny > 0.1) pv -= 0.24;
        putB(x, y, sampleRamp(porcR, pv, x, y, 0.06));
      } else if (d < 0.76 && d >= 0.66) {
        putB(x, y, sampleRamp(porcR, ny < 0 ? 0.34 : 0.62 - nx * 0.15, x, y, 0.06));
      }
    }
  }

  const staticOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (baseOcc[i]) staticOut[i] = baseCol[i];
      else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        staticOut[i] = y > 116 ? P.outD : y < 68 ? P.outL : P.outM;
      }
    }
  }

  const sRx = 41.5, sRy = 17.5;
  const steamBuf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const wobble = Math.sin((t / N) * Math.PI * 2) * 0.35;
    data.set(staticOut);

    // Rich vivid red tomato soup with wobbling creamy white spiral
    for (let y = Math.round(rimY - sRy); y <= Math.round(rimY + sRy); y++) {
      const ny = (y - rimY) / sRy;
      for (let x = Math.round(cx - sRx); x <= Math.round(cx + sRx); x++) {
        const nx = (x - cx) / sRx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        let sv = 0.60 - nx * 0.22 - ny * 0.12;
        if (r > 0.86 || ny < -0.60) sv -= 0.32;
        const ang = Math.atan2(ny, nx) - wobble;
        const sp = Math.sin(r * 13.0 - ang);
        if (r <= 0.11 || (r < 0.72 && sp > 0.66 - (1 - r) * 0.16)) {
          data[y * S + x] = sp > 0.82 || r <= 0.08 ? P.cream1 : P.cream0;
        } else {
          data[y * S + x] = sampleRamp(soupR, sv, x, y, 0.07);
        }
      }
    }

    // Thin curling steam wisp
    steamBuf.fill(0);
    const prog = t / N;
    for (let i = 0; i <= 34; i++) {
      const s = i / 34;
      const py = rimY - 16 - s * 44;
      if (py < 16) continue;
      const px = cx - 4 + Math.sin(s * 5.0 - prog * Math.PI * 2) * 6.5;
      const thick = s < 0.16 || s > 0.80 ? 1.6 : 2.8;
      const ri = Math.ceil(thick);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= thick * thick) {
            const xi = Math.round(px + dx), yi = Math.round(py + dy);
            if (xi >= 6 && xi < S - 6 && yi >= 14 && yi < rimY - 6) {
              if (s > 0.78 && bayer[yi & 3][xi & 3] > (1 - s) * 72) continue;
              const sh = dx < 0 && dy <= 0 ? 2 : 1;
              if (steamBuf[yi * S + xi] < sh) steamBuf[yi * S + xi] = sh;
            }
          }
        }
      }
    }
    for (let y = 12; y < rimY - 4; y++) {
      const row = y * S;
      for (let x = 6; x < S - 6; x++) {
        const i = row + x;
        if (steamBuf[i] === 2) data[i] = P.stCore;
        else if (steamBuf[i] === 1) data[i] = P.stMid;
        else if (data[i] === 0 && (steamBuf[i - 1] || steamBuf[i + 1] || steamBuf[i - S] || steamBuf[i + S])) {
          if ((bayer[y & 3][x & 3] & 1) === 0 || y > 34) data[i] = P.stBorder;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tomato_soup_cup_hi;
},
function(){
const pumpkin_soup_cup_hi = (() => {
  // かぼちゃスープ　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const P = {
    outD: hex("#281814"), outM: hex("#5e402b"), outL: hex("#8c6b4e"),
    parsley0: hex("#225e22"), parsley1: hex("#58ab3a"),
    stBorder: hex("#66799c"), stMid: hex("#d4e1f4"), stCore: hex("#fcfdff")
  };
  const bowlR = makeRamp(["#6b472f", "#9e6f4c", "#c8966b", "#e6be94", "#f8e0be"], 16);
  const soupR = makeRamp(["#ad560e", "#dc8014", "#f5ac2a", "#ffd664", "#ffec9e"], 16);

  const cx = 80, rimY = 78, botY = 140;
  const rx = 52.0, ry = 23.0;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  function putB(x, y, col) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = col;
  }

  // Foot ring
  for (let y = botY - 8; y <= botY; y++) {
    const v = (y - (botY - 8)) / 8;
    const hw = 28.5 - v * 1.4;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      putB(x, y, sampleRamp(bowlR, 0.44 - u * 0.30 - (y > botY - 2 ? 0.20 : 0), x, y, 0.07));
    }
  }

  // Rounded cozy light-brown earthenware soup bowl
  for (let y = rimY; y <= botY - 5; y++) {
    const v = (y - rimY) / (botY - 5 - rimY);
    const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
    const hw = 28.5 + (rx - 28.5) * curve;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      let bv = 0.64 - u * 0.40 - v * 0.16;
      if (v > 0.16 && v < 0.24) bv -= 0.14;
      if (u > -0.68 && u < -0.44 && v > 0.22 && v < 0.68) {
        bv = Math.max(bv, 0.88 + (1 - Math.abs(u + 0.56) / 0.12) * 0.12);
      }
      if (v > 0.85) bv -= 0.24;
      putB(x, y, sampleRamp(bowlR, bv, x, y, 0.08));
    }
  }

  // Rim ellipse
  for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
    for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
      const nx = (x - cx) / rx, ny = (y - rimY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && d >= 0.76) {
        let bv = 0.90 - (nx > 0.25 ? (nx - 0.25) * 0.40 : 0) - (ny > 0.3 ? 0.16 : 0);
        if (d > 0.92 && ny > 0.1) bv -= 0.24;
        putB(x, y, sampleRamp(bowlR, bv, x, y, 0.06));
      } else if (d < 0.76 && d >= 0.66) {
        putB(x, y, sampleRamp(bowlR, ny < 0 ? 0.26 : 0.54 - nx * 0.15, x, y, 0.06));
      }
    }
  }

  const staticOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (baseOcc[i]) staticOut[i] = baseCol[i];
      else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        staticOut[i] = y > 116 ? P.outD : y < 68 ? P.outL : P.outM;
      }
    }
  }

  const sRx = 44.0, sRy = 18.2;
  const flakes = [[-14, -4], [7, -2], [-2, 7], [16, 4], [-20, 2], [2, -7], [11, 0], [-9, 4]];
  const steamBuf = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const waveR = (t / N) * 0.88;
    data.set(staticOut);

    // Velvety thick golden-orange pumpkin soup
    for (let y = Math.round(rimY - sRy); y <= Math.round(rimY + sRy); y++) {
      const ny = (y - rimY) / sRy;
      for (let x = Math.round(cx - sRx); x <= Math.round(cx + sRx); x++) {
        const nx = (x - cx) / sRx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        let sv = 0.62 - nx * 0.22 - ny * 0.12;
        if (r > 0.86 || ny < -0.60) sv -= 0.32;
        const dR = Math.abs(r - waveR * 0.78);
        if (dR < 0.08 && r < 0.70) sv += 0.32 * (1 - dR / 0.08);
        data[y * S + x] = sampleRamp(soupR, sv, x, y, 0.07);
      }
    }

    // Scattered fresh green parsley flakes gently drifting
    for (let i = 0; i < flakes.length; i++) {
      const [fx, fy] = flakes[i];
      const xi = Math.round(cx + fx + Math.sin(p + i * 1.1) * 1.6);
      const yi = Math.round(rimY + fy + Math.cos(p + i * 0.9) * 0.9);
      data[yi * S + xi] = P.parsley0;
      data[yi * S + xi + 1] = P.parsley1;
      data[(yi + 1) * S + xi] = P.parsley1;
    }

    // Two gentle steam wisps
    steamBuf.fill(0);
    for (let k = 0; k < 2; k++) {
      const phase = (t / N + k * 0.5) % 1;
      const bx = cx + (k === 0 ? -16 : 14);
      for (let i = 0; i <= 32; i++) {
        const s = i / 32;
        const py = rimY - 16 - s * 42;
        if (py < 16) continue;
        const px = bx + Math.sin(s * 4.5 - phase * Math.PI * 2 + k) * 5.6;
        const thick = s < 0.16 || s > 0.80 ? 1.6 : 2.6;
        const ri = Math.ceil(thick);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= thick * thick) {
              const xi = Math.round(px + dx), yi = Math.round(py + dy);
              if (xi >= 6 && xi < S - 6 && yi >= 14 && yi < rimY - 6) {
                if (s > 0.78 && bayer[yi & 3][xi & 3] > (1 - s) * 72) continue;
                const sh = dx < 0 && dy <= 0 ? 2 : 1;
                if (steamBuf[yi * S + xi] < sh) steamBuf[yi * S + xi] = sh;
              }
            }
          }
        }
      }
    }
    for (let y = 12; y < rimY - 4; y++) {
      const row = y * S;
      for (let x = 6; x < S - 6; x++) {
        const i = row + x;
        if (steamBuf[i] === 2) data[i] = P.stCore;
        else if (steamBuf[i] === 1) data[i] = P.stMid;
        else if (data[i] === 0 && (steamBuf[i - 1] || steamBuf[i + 1] || steamBuf[i - S] || steamBuf[i + S])) {
          if ((bayer[y & 3][x & 3] & 1) === 0 || y > 34) data[i] = P.stBorder;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pumpkin_soup_cup_hi;
},
function(){
const ginger_ale_glass_hi = (() => {
  // ジンジャーエール　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const P = {
    outD: hex("#201816"), outM: hex("#4d3f30"), outL: hex("#6e90ad"),
    white: hex("#fcfeff"), iceEdge: hex("#72a2be"), pith: hex("#eefae0")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const aleR = makeRamp(["#9e5a0e", "#d48d1a", "#f2bc34", "#ffde6e", "#fff4b0"], 16);
  const limeR = makeRamp(["#226b26", "#50a838", "#9ee060", "#d4f7a2"], 10);
  const iceR = makeRamp(["#a0cce2", "#cee9f7", "#eef9ff", "#ffffff"], 10);

  const cx = 80, topY = 20, botY = 143, liqY = 38, ry = 10.2;
  function halfW(y) {
    const v = clamp((y - topY) / (botY - topY), 0, 1);
    return 33.2 - v * 4.8;
  }

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const hwTop = halfW(topY);

  for (let y = Math.round(topY - ry); y <= Math.round(topY + 2); y++) {
    for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
      const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
      if (nx * nx + ny * ny <= 1.0 && ny <= 0.12) {
        const i = y * S + x;
        baseOcc[i] = 1;
        baseCol[i] = sampleRamp(glassR, 0.48 - nx * 0.16, x, y, 0.05);
      }
    }
  }

  for (let y = topY; y <= botY; y++) {
    const hw = halfW(y);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 3.5 + 5.5 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      const i = y * S + x;
      baseOcc[i] = 1;
      if (y > botArc - 9.5) {
        let gv = 0.36 + (1 - Math.abs(u)) * 0.32;
        if (y > botArc - 4.0) gv -= 0.24;
        else if (u < -0.10 && u > -0.58) gv = 0.90;
        baseCol[i] = sampleRamp(glassR, gv, x, y, 0.06);
        continue;
      }
      if (Math.abs(u) > 0.87) {
        baseCol[i] = sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05);
        continue;
      }
      if (y < liqY) {
        baseCol[i] = sampleRamp(glassR, 0.58 - u * 0.20, x, y, 0.05);
        continue;
      }
      const depth = (y - liqY) / (botArc - 9.5 - liqY);
      let av = 0.56 - u * 0.34 - depth * 0.24;
      if (u > -0.60 && u < -0.20 && depth > 0.12 && depth < 0.78) av += 0.24;
      baseCol[i] = sampleRamp(aleR, av, x, y, 0.07);
    }
  }

  const bubbles = [
    [-16, 0, 1], [7, 4, 2], [-5, 9, 1], [14, 14, 2], [-11, 19, 1], [2, 24, 2],
    [18, 29, 1], [-18, 34, 2], [9, 39, 1], [-2, 43, 1], [-9, 17, 1], [11, 27, 1]
  ];
  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function drawLimeSlice(lx, ly, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const rx = dx * c + dy * s, ry = -dx * s + dy * c;
        if (ry > 2.4) continue;
        const d = Math.hypot(rx, ry);
        if (d > 15.2) continue;
        const xi = Math.round(lx + dx), yi = Math.round(ly + dy);
        if (Math.abs(xi - cx) > halfW(yi) - 4) continue;
        let col;
        if (d > 12.2) col = sampleRamp(limeR, 0.28 + (-ry / 15.2) * 0.45, xi, yi, 0.05);
        else if (d > 10.6) col = P.pith;
        else col = sampleRamp(limeR, 0.72 + (1 - d / 10.6) * 0.22, xi, yi, 0.05);
        workCol[yi * S + xi] = lerpColor(workCol[yi * S + xi], col, 0.90);
      }
    }
  }

  function drawIce(ix, iy, sz, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const lim = Math.ceil(sz * 1.48);
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dx = -lim; dx <= lim; dx++) {
        const px = Math.round(ix + dx), py = Math.round(iy + dy);
        if (px < 4 || px >= S - 4 || py < 4 || py >= S - 4) continue;
        if (Math.abs(px - cx) > halfW(py) - 4) continue;
        const u = (dx * c + dy * s) / sz;
        const v = (-dx * s + dy * c) / sz;
        const db = Math.hypot(Math.max(Math.abs(u) - 0.60, 0), Math.max(Math.abs(v) - 0.60, 0));
        if (db > 0.40) continue;
        const i = py * S + px;
        let iv = 0.60 - u * 0.28 - v * 0.26;
        if (db > 0.26 && u + v > 0) iv -= 0.26;
        if (u < -0.15 && v < -0.15 && db < 0.28) iv = 0.96;
        const col = db > 0.32 ? P.iceEdge : sampleRamp(iceR, iv, px, py, 0.05);
        workCol[i] = lerpColor(workCol[i], col, u < -0.1 && v < -0.1 ? 0.94 : (py > liqY + 2 ? 0.78 : 0.92));
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    drawLimeSlice(cx + 10.0, 56 + Math.cos(p) * 2.8, -0.45 + Math.sin(p) * 0.08);
    drawIce(cx - 10.0, 51 + Math.sin(p) * 3.0, 15.0, 0.25 + Math.sin(p) * 0.08);
    drawIce(cx + 1.5, 80 + Math.cos(p + 1.0) * 2.8, 14.5, -0.22 + Math.cos(p) * 0.08);

    // Liquid top ellipse
    const hwL = halfW(liqY) - 4.0;
    for (let y = Math.round(liqY - 8.2); y <= Math.round(liqY + 8.2); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL, ny = (y - liqY) / 7.8;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) workCol[y * S + x] = sampleRamp(aleR, d > 0.72 ? 0.92 : 0.74 - nx * 0.14, x, y, 0.05);
      }
    }

    // Lively energetic rising white bubbles
    for (const [bx0, off, sp] of bubbles) {
      const u = ((t * sp + off) % N) / N;
      const by = Math.round((botY - 17) - u * (botY - 17 - liqY));
      const bx = Math.round(cx + bx0 + Math.sin(u * Math.PI * 4 + off) * 2.2);
      if (Math.abs(bx - cx) < halfW(by) - 5) {
        workCol[by * S + bx] = P.white;
        if (off % 3 === 0) workCol[by * S + bx + 1] = aleR[15];
      }
    }

    // Front glass rim lip
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 2); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.78 && (ny >= -0.05 || d >= 0.90)) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(glassR, nx < 0.25 ? 0.95 : 0.72, x, y, 0.04);
        }
      }
    }

    // Left glass vertical specular gleam band
    for (let y = topY + 12; y <= botY - 16; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.66);
      for (let w = 0; w < 4; w++) {
        if (y < 104 || y > 110) {
          const i = y * S + lx + w;
          workCol[i] = lerpColor(workCol[i], P.white, w === 1 || w === 2 ? 0.80 : 0.40);
        }
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 114 ? P.outD : y < 34 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ginger_ale_glass_hi;
},
function(){
const strawberry_parfait_hi = (() => {
  // いちごパフェ　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const P = {
    outD: hex("#28121c"), outM: hex("#5e2c40"), outL: hex("#7c8ea8"),
    white: hex("#fcfeff"), seed: hex("#fcda72")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const redR = makeRamp(["#6e0e1e", "#b81a30", "#e6394e", "#fa7a88", "#ffc4cb"], 14);
  const pinkR = makeRamp(["#b84868", "#e07996", "#f8b4c8", "#ffe6ed"], 12);
  const whipR = makeRamp(["#9eabc2", "#c8d2e4", "#eaedf3", "#fcfbf7", "#ffffff"], 12);
  const greenR = makeRamp(["#1b5c22", "#3e963a", "#78cf5a", "#c0f098"], 12);

  const cx = 80, topY = 63, bowlBot = 123;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  function putB(x, y, col) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = col;
  }

  // Stem & flared pedestal glass foot
  for (let y = bowlBot; y <= 134; y++) {
    for (let dx = -9; dx <= 9; dx++) {
      putB(cx + dx, y, sampleRamp(glassR, 0.56 - (dx / 9) * 0.34, cx + dx, y, 0.05));
    }
  }
  for (let y = 133; y <= 143; y++) {
    const v = (y - 133) / 10;
    const hw = 12.5 + v * 20.5;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      putB(x, y, sampleRamp(glassR, 0.62 - u * 0.34 - (y > 140 ? 0.24 : 0), x, y, 0.06));
    }
  }

  // Layered tall fluted parfait glass
  for (let y = topY; y <= bowlBot; y++) {
    const v = (y - topY) / (bowlBot - topY);
    const hw = 38.5 * (1 - v * 0.56) + Math.sin(v * Math.PI) * 4.5;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 0.89) {
        putB(x, y, sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05));
        continue;
      }
      if (y > bowlBot - 6.8) {
        let gv = 0.38 + (1 - Math.abs(u)) * 0.32;
        if (y > bowlBot - 3.0) gv -= 0.24;
        else if (u < -0.10 && u > -0.58) gv = 0.90;
        putB(x, y, sampleRamp(glassR, gv, x, y, 0.06));
        continue;
      }
      const wave = Math.sin(u * 4.5) * 2.5;
      const yy = y + wave;
      if (yy > 106) putB(x, y, sampleRamp(redR, 0.44 - u * 0.28, x, y, 0.07));
      else if (yy > 90) putB(x, y, sampleRamp(whipR, 0.68 - u * 0.34, x, y, 0.06));
      else if (yy > 75) putB(x, y, sampleRamp(pinkR, 0.62 - u * 0.32, x, y, 0.07));
      else putB(x, y, sampleRamp(redR, 0.52 - u * 0.30, x, y, 0.07));
    }
  }

  // Swirled white whipped cream crown
  const tiers = [
    { y: 62, rx: 35.0, ry: 11.8 },
    { y: 51, rx: 27.2, ry: 10.6 },
    { y: 42, rx: 19.0, ry: 9.4 }
  ];
  for (const tr of tiers) {
    for (let y = Math.round(tr.y - tr.ry); y <= Math.round(tr.y + tr.ry); y++) {
      for (let x = Math.round(cx - tr.rx); x <= Math.round(cx + tr.rx); x++) {
        const nx = (x - cx) / tr.rx, ny = (y - tr.y) / tr.ry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const flute = Math.sin(nx * 10.0 + ny * 2.2) * 0.14;
        let wv = 0.72 - nx * 0.28 - ny * 0.24 + flute;
        if (ny > 0.50) wv -= 0.22;
        if (nx < -0.22 && ny < 0.08 && flute > -0.05) wv = 0.96;
        putB(x, y, sampleRamp(whipR, wv, x, y, 0.07));
      }
    }
  }

  // Front glass rim lip
  for (let y = topY - 2; y <= topY + 6; y++) {
    for (let x = Math.round(cx - 38.5); x <= Math.round(cx + 38.5); x++) {
      const nx = (x - cx) / 38.5;
      if (Math.abs(y - (topY + 2 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 3.0)) < 1.8) {
        putB(x, y, sampleRamp(glassR, nx < 0.2 ? 0.95 : 0.72, x, y, 0.04));
      }
    }
  }

  // Glass flute highlight streak
  for (let y = topY + 6; y <= bowlBot - 12; y++) {
    const v = (y - topY) / (bowlBot - topY);
    const hw = 38.5 * (1 - v * 0.56) + Math.sin(v * Math.PI) * 4.5;
    const lx = Math.round(cx - hw * 0.65);
    for (let w = 0; w < 4; w++) {
      const i = y * S + lx + w;
      baseCol[i] = lerpColor(baseCol[i], P.white, w === 1 || w === 2 ? 0.78 : 0.36);
    }
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const sway = Math.sin(p) * 2.4;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Moving glossy sheen gliding gently across whipped cream
    const gx1 = Math.round(cx - 14 + Math.sin(p) * 15);
    const gx2 = Math.round(cx + 12 - Math.sin(p) * 12);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx / 9 + dy * dy / 4 <= 1.0) {
          workCol[(52 + dy) * S + gx1 + dx] = P.white;
          workCol[(63 + dy) * S + gx2 + dx] = P.white;
        }
      }
    }

    // Swaying emerald mint leaf beside top strawberry
    const mx = cx + 18.5 + sway * 0.7, my = 38.0;
    for (let dy = -13; dy <= 11; dy++) {
      for (let dx = -7; dx <= 13; dx++) {
        const rx = dx * 0.78 + dy * 0.62, ry = -dx * 0.62 + dy * 0.78;
        if (Math.abs(ry) > 11.8 || Math.abs(rx) > 6.8 * Math.cos((ry / 12.6) * 1.3)) continue;
        const xi = Math.round(mx + dx), yi = Math.round(my + dy);
        let gv = 0.58 - rx * 0.06;
        if (Math.abs(rx) < 1.0) gv = 0.88;
        workOcc[yi * S + xi] = 1;
        workCol[yi * S + xi] = sampleRamp(greenR, gv, xi, yi, 0.05);
      }
    }

    // Plump glossy whole bright-red strawberry with golden seeds & green hull crown
    const sx = cx - 1.0 + sway * 1.1, sy = 31.0;
    for (let dy = -15; dy <= 13; dy++) {
      const v = (dy + 15) / 28;
      const hw = Math.sin(Math.pow(v, 0.78) * Math.PI) * 16.5;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = hw > 0 ? dx / hw : 0;
        const xi = Math.round(sx + dx), yi = Math.round(sy + dy);
        let rv = 0.52 - u * 0.30 - (dy / 15) * 0.20;
        if (u < -0.18 && u > -0.58 && dy > -10 && dy < 1) rv = Math.max(rv, 0.88 + (1 - Math.abs(u + 0.38) / 0.2) * 0.12);
        workOcc[yi * S + xi] = 1;
        workCol[yi * S + xi] = sampleRamp(redR, rv, xi, yi, 0.06);
      }
    }
    for (let i = 0; i < 16; i++) {
      const row = Math.floor(i / 4);
      const col = i % 4;
      const sdY = sy - 8 + row * 5.2 + (col & 1) * 2.2;
      const sdX = sx - 9 + col * 5.8 + (row & 1) * 1.5;
      const xi = Math.round(sdX), yi = Math.round(sdY);
      if (workOcc[yi * S + xi]) {
        workCol[yi * S + xi] = P.seed;
        workCol[(yi + 1) * S + xi] = P.seed;
      }
    }
    // Starry green leafy hull crown
    for (let dx = -12; dx <= 12; dx++) {
      const arch = Math.abs(dx) < 5 ? -2 : (Math.abs(dx) % 5 < 2 ? 2 : 0);
      const hy = Math.round(sy - 14 + arch);
      for (let dy = -2; dy <= 2; dy++) {
        if (Math.abs(dx) > 10 && dy < 0) continue;
        const xi = Math.round(sx + dx), yi = hy + dy;
        workOcc[yi * S + xi] = 1;
        workCol[yi * S + xi] = sampleRamp(greenR, 0.62 - dx * 0.03 - dy * 0.12, xi, yi, 0.05);
      }
    }

    // Traveling glass glint sparkle
    const spY = Math.round(72 + (t / N) * 40);
    const v = (spY - topY) / (bowlBot - topY);
    const hw = 38.5 * (1 - v * 0.56) + Math.sin(v * Math.PI) * 4.5;
    const spX = Math.round(cx - hw * 0.62);
    for (let d = -2; d <= 2; d++) workCol[spY * S + spX + d] = P.white;

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 116 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return strawberry_parfait_hi;
},
function(){
const chocolate_parfait_hi = (() => {
  // チョコパフェ　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }

  const P = {
    outD: hex("#201214"), outM: hex("#4c2e28"), outL: hex("#7c8ea8"),
    white: hex("#fcfeff"), sheen: hex("#d99c72"), banCore: hex("#b8923a")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const chocoR = makeRamp(["#2b120b", "#4f2618", "#7d4528", "#ab6c44", "#d9a078"], 16);
  const whipR = makeRamp(["#9eabc2", "#c8d2e4", "#eaedf3", "#fcfbf7", "#ffffff"], 12);
  const banR = makeRamp(["#b0862e", "#e0be58", "#f7e088", "#fff7c8"], 10);

  const cx = 80, topY = 61, bowlBot = 123;
  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  function putB(x, y, col) {
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    baseOcc[i] = 1;
    baseCol[i] = col;
  }

  // Stem & flared pedestal glass foot
  for (let y = bowlBot; y <= 134; y++) {
    for (let dx = -9; dx <= 9; dx++) {
      putB(cx + dx, y, sampleRamp(glassR, 0.56 - (dx / 9) * 0.34, cx + dx, y, 0.05));
    }
  }
  for (let y = 133; y <= 143; y++) {
    const v = (y - 133) / 10;
    const hw = 12.5 + v * 20.5;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      putB(x, y, sampleRamp(glassR, 0.62 - u * 0.34 - (y > 140 ? 0.24 : 0), x, y, 0.06));
    }
  }

  // Layered tall parfait glass with rich chocolate & whipped cream bands
  for (let y = topY; y <= bowlBot; y++) {
    const v = (y - topY) / (bowlBot - topY);
    const hw = 37.5 * (1 - v * 0.54) + Math.sin(v * Math.PI) * 3.8;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      if (Math.abs(u) > 0.89) {
        putB(x, y, sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05));
        continue;
      }
      if (y > bowlBot - 6.8) {
        let gv = 0.38 + (1 - Math.abs(u)) * 0.32;
        if (y > bowlBot - 3.0) gv -= 0.24;
        else if (u < -0.10 && u > -0.58) gv = 0.90;
        putB(x, y, sampleRamp(glassR, gv, x, y, 0.06));
        continue;
      }
      const wave = Math.sin(u * 4.5) * 2.4;
      const yy = y + wave;
      if (yy > 104) putB(x, y, sampleRamp(chocoR, 0.24 - u * 0.24, x, y, 0.07));
      else if (yy > 88) putB(x, y, sampleRamp(whipR, 0.68 - u * 0.34, x, y, 0.06));
      else if (yy > 73) putB(x, y, sampleRamp(chocoR, 0.42 - u * 0.28, x, y, 0.07));
      else putB(x, y, sampleRamp(whipR, 0.68 - u * 0.34, x, y, 0.06));
    }
  }

  // Diagonal chunky molded chocolate bar piece behind whipped cream
  for (let dy = -19; dy <= 15; dy++) {
    for (let dx = -13; dx <= 13; dx++) {
      const rx = dx * 0.90 + dy * 0.42, ry = -dx * 0.42 + dy * 0.90;
      if (Math.abs(rx) > 11.8 || Math.abs(ry) > 16.0) continue;
      let cv = 0.44 - rx * 0.015 - ry * 0.012;
      if (Math.abs(rx) < 1.6 || Math.abs(ry) < 1.6) cv = 0.14; // molded bevel groove
      else if (rx < -2.0 && ry < -2.0) cv += 0.18;
      putB(cx + 17 + dx, 36 + dy, sampleRamp(chocoR, cv, cx + 17 + dx, 36 + dy, 0.06));
    }
  }

  // Two golden banana rounds tucked into left side
  for (const [bx, by] of [[cx - 21.5, 49.0], [cx - 14.5, 37.5]]) {
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 9.4) continue;
        let bv = 0.68 - dx * 0.025 - dy * 0.025;
        if (d > 7.4) bv -= 0.24;
        if (Math.hypot(dx, dy) < 1.4) {
          putB(Math.round(bx + dx), Math.round(by + dy), P.banCore);
        } else {
          putB(Math.round(bx + dx), Math.round(by + dy), sampleRamp(banR, bv, Math.round(bx + dx), Math.round(by + dy), 0.05));
        }
      }
    }
  }

  // Swirled white whipped cream mound
  const tiers = [
    { y: 61, rx: 34.0, ry: 11.2 },
    { y: 50, rx: 26.0, ry: 10.2 },
    { y: 40, rx: 17.5, ry: 9.0 }
  ];
  for (const tr of tiers) {
    for (let y = Math.round(tr.y - tr.ry); y <= Math.round(tr.y + tr.ry); y++) {
      for (let x = Math.round(cx - tr.rx); x <= Math.round(cx + tr.rx); x++) {
        const nx = (x - cx) / tr.rx, ny = (y - tr.y) / tr.ry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const flute = Math.sin(nx * 10.0 + ny * 2.2) * 0.14;
        let wv = 0.72 - nx * 0.28 - ny * 0.24 + flute;
        if (ny > 0.50) wv -= 0.22;
        if (nx < -0.22 && ny < 0.08 && flute > -0.05) wv = 0.96;
        putB(x, y, sampleRamp(whipR, wv, x, y, 0.07));
      }
    }
  }

  // Front glass rim lip & flute highlight
  for (let y = topY - 2; y <= topY + 6; y++) {
    for (let x = Math.round(cx - 37.5); x <= Math.round(cx + 37.5); x++) {
      const nx = (x - cx) / 37.5;
      if (Math.abs(y - (topY + 2 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 3.0)) < 1.8) {
        putB(x, y, sampleRamp(glassR, nx < 0.2 ? 0.95 : 0.72, x, y, 0.04));
      }
    }
  }
  for (let y = topY + 6; y <= bowlBot - 12; y++) {
    const v = (y - topY) / (bowlBot - topY);
    const hw = 37.5 * (1 - v * 0.54) + Math.sin(v * Math.PI) * 3.8;
    const lx = Math.round(cx - hw * 0.65);
    for (let w = 0; w < 4; w++) {
      const i = y * S + lx + w;
      baseCol[i] = lerpColor(baseCol[i], P.white, w === 1 || w === 2 ? 0.78 : 0.36);
    }
  }

  const staticOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (baseOcc[i]) staticOut[i] = baseCol[i];
      else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        staticOut[i] = y > 116 ? P.outD : y < 56 ? P.outL : P.outM;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sheenPos = t / N;
    data.set(staticOut);

    // Glossy chocolate sauce drizzled smoothly down whipped cream front with organic scalloped drips
    for (let x = cx - 22; x <= cx + 21; x++) {
      const u = (x - cx) / 21.5;
      if (Math.abs(u) > 1.0) continue;
      const topArch = Math.round(35 + Math.pow(Math.abs(u), 2.2) * 14);
      const lobe1 = Math.max(0, 1 - Math.abs(u + 0.56) / 0.24);
      const lobe2 = Math.max(0, 1 - Math.abs(u + 0.06) / 0.28);
      const lobe3 = Math.max(0, 1 - Math.abs(u - 0.52) / 0.26);
      const botDrip = Math.round(45 + Math.pow(lobe1, 0.65) * 16 + Math.pow(lobe2, 0.65) * 20 + Math.pow(lobe3, 0.65) * 14);
      for (let y = topArch; y <= botDrip; y++) {
        const hit = Math.max(0, 1 - Math.abs((y - 35) / 28 - sheenPos) / 0.16);
        let cv = 0.28 - u * 0.22;
        if (y === botDrip && (lobe1 > 0.2 || lobe2 > 0.2 || lobe3 > 0.2)) cv += 0.26;
        if (hit > 0) cv += hit * 0.62;
        data[y * S + x] = sampleRamp(chocoR, cv, x, y, 0.05);
      }
    }

    // Sparkle star glinting on chocolate bar corner
    if ((t % 24) < 12) {
      const sx = cx + 17, sy = 21;
      const len = (t % 12) < 6 ? 4 : 2;
      for (let d = -len; d <= len; d++) {
        data[sy * S + sx + d] = d === 0 ? P.white : P.sheen;
        data[(sy + d) * S + sx] = d === 0 ? P.white : P.sheen;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chocolate_parfait_hi;
},
function(){
const basque_cheesecake_hi = (() => {
  // バスクチーズケーキ　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const P = {
    outD: hex("#22100e"), outM: hex("#522618"), outL: hex("#8a4b24"),
    sheen: hex("#fff8de")
  };
  const crustR = makeRamp(["#291009", "#4f2110", "#823c1a", "#b56125", "#de903f"], 16);
  const creamR = makeRamp(["#b07f34", "#d9af5c", "#f2d586", "#ffebb0", "#fff8dc"], 16);
  const rindR = makeRamp(["#572611", "#85431c", "#b5692c"], 10);

  const p0x = 18, p0y = 81;
  const p1x = 100, p1y = 31;
  const p2x = 138, p2y = 74;
  const height = 54;

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const dip = (0.5 - 0.5 * Math.cos(p)) * 4.8;
    const sheenU = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p));
    workCol.fill(0);
    workOcc.fill(0);

    // 1. Cut flat front face revealing luscious oozy pale-yellow center
    for (let s = 0; s <= 240; s++) {
      const u = s / 240;
      const x = Math.round(p0x + (p2x - p0x) * u);
      const sag = Math.sin(u * Math.PI) * dip;
      const yTop = p0y + (p2y - p0y) * u + sag;
      const yBot = p0y + height + (p2y - p0y) * u - Math.sin(u * Math.PI) * 2.5;
      for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
        const v = (y - yTop) / Math.max(1, yBot - yTop);
        const i = y * S + x;
        workOcc[i] = 1;
        if (v < 0.13) {
          workCol[i] = sampleRamp(crustR, 0.72 - u * 0.28, x, y, 0.06);
        } else if (u > 0.86) {
          const rw = (smoothNoise(x * 0.2, y * 0.2) - 0.5) * 0.22;
          workCol[i] = sampleRamp(rindR, 0.56 - (u - 0.86) * 2.8 + rw, x, y, 0.07);
        } else {
          const distC = Math.hypot((u - 0.48) * 1.4, (v - 0.50) * 1.5);
          let cv = 0.84 - distC * 0.42 - (v > 0.84 ? 0.24 : 0) - (u < 0.08 ? 0.16 : 0);
          const pore = (smoothNoise(x * 0.22, y * 0.22) - 0.5) * 0.08;
          let col = sampleRamp(creamR, cv + pore, x, y, 0.07);
          const hit = Math.max(0, 1 - Math.abs(u - sheenU) / 0.08);
          if (hit > 0 && v > 0.28 && v < 0.72 && u < 0.78) {
            col = lerpColor(col, P.sheen, hit * 0.58);
          }
          workCol[i] = col;
        }
      }
    }

    // 2. Curved deeply browned rustic outer right side wall
    for (let s = 0; s <= 100; s++) {
      const u = s / 100;
      const x = Math.round(p2x + Math.sin(u * Math.PI) * 4.2 - u * 2.5);
      const yTop = p2y + u * 4.5;
      const yBot = p2y + height - 3.2;
      for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(rindR, 0.45 + Math.sin(y * 0.35) * 0.18, x, y, 0.07);
      }
    }

    // 3. Deeply caramelized burnt espresso-brown top crust with crinkles
    for (let tX = 0; tX <= 220; tX++) {
      const u = tX / 220;
      const backX = p0x + (p1x - p0x) * u, backY = p0y + (p1y - p0y) * u;
      const frontX = p0x + (p2x - p0x) * u, frontY = p0y + (p2y - p0y) * u;
      const steps = Math.max(1, Math.ceil(Math.hypot(frontX - backX, frontY - backY) * 1.4));
      for (let j = 0; j <= steps; j++) {
        const w = j / steps;
        const bulge = u > 0.72 ? Math.sin(w * Math.PI) * ((u - 0.72) / 0.28) * 8.5 : 0;
        const px = Math.round(backX + (frontX - backX) * w + bulge);
        const sag = Math.sin(u * Math.PI) * Math.sin(w * Math.PI) * dip;
        const py = Math.round(backY + (frontY - backY) * w + sag);
        const rCenter = Math.hypot((u - 0.62) * 1.25, (w - 0.48) * 1.35);
        const crinkle = (smoothNoise(px * 0.16, py * 0.16) - 0.5) * 0.36;
        let cv = rCenter * 1.25 + crinkle;
        if (u > 0.90 || w < 0.08 || w > 0.92) cv = Math.max(cv, w < 0.28 ? 0.92 : 0.72);
        const hit = Math.max(0, 1 - Math.abs(u - sheenU) / 0.10);
        if (hit > 0 && w > 0.22 && w < 0.74) cv += hit * 0.26;
        const i = py * S + px;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(crustR, cv, px, py, 0.08);
      }
    }

    // 4. Organic caramelized crust lip blending naturally onto cut face
    for (let s = 0; s <= 240; s++) {
      const u = s / 240;
      const x = Math.round(p0x + (p2x - p0x) * u);
      const yTop = Math.round(p0y + (p2y - p0y) * u + Math.sin(u * Math.PI) * dip);
      const edgeNoise = (smoothNoise(x * 0.22, yTop * 0.22) - 0.5) * 0.26;
      for (let d = 1; d <= 3; d++) {
        const cv = (d === 1 ? 0.54 : d === 2 ? 0.72 : 0.86) - u * 0.24 + edgeNoise;
        workCol[(yTop + d) * S + x] = lerpColor(workCol[(yTop + d) * S + x], sampleRamp(crustR, cv, x, yTop + d, 0.06), d === 3 ? 0.55 : 0.90);
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 108 ? P.outD : y < 60 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return basque_cheesecake_hi;
},
function(){
const souffle_pancake_hi = (() => {
  // スフレパンケーキ　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const P = {
    outD: hex("#2c1610"), outM: hex("#633319"), outL: hex("#9c5f2b"),
    pore: hex("#b88d3e"), butter0: hex("#cdc298"), butter1: hex("#f2e8bd"), butter2: hex("#fffdf0")
  };
  const spongeR = makeRamp(["#b58632", "#dbad54", "#f5d382", "#ffeaa8", "#fff6cc"], 14);
  const topR = makeRamp(["#693310", "#9c541c", "#cc7c2c", "#e8a846"], 12);
  const syrupR = makeRamp(["#592306", "#94420e", "#d17218", "#f7b234", "#ffe896"], 14);

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function drawLayer(cx, topY, rx, ry, thick, squash) {
    const erx = rx + squash;
    // Tall fluffy souffle sponge sides
    for (let y = Math.round(topY); y <= Math.round(topY + thick + ry); y++) {
      for (let x = Math.round(cx - erx - 1); x <= Math.round(cx + erx + 1); x++) {
        const u = (x - cx) / erx;
        if (Math.abs(u) > 1.0) continue;
        const arcTop = topY + ry * Math.sqrt(Math.max(0, 1 - u * u));
        const arcBot = topY + thick + ry * Math.sqrt(Math.max(0, 1 - u * u));
        if (y < arcTop - 1 || y > arcBot) continue;
        const relV = (y - arcTop) / Math.max(1, thick);
        const i = y * S + x;
        workOcc[i] = 1;
        if (relV < 0.12 || relV > 0.89) {
          workCol[i] = sampleRamp(topR, 0.56 - u * 0.28, x, y, 0.06);
        } else {
          let sv = 0.66 - u * 0.34 - Math.max(0, relV - 0.65) * 0.45;
          let col = sampleRamp(spongeR, sv, x, y, 0.07);
          if (hash2(x, y) > 0.978 && relV > 0.2 && relV < 0.8) col = P.pore;
          workCol[i] = col;
        }
      }
    }
    // Golden toasted flat ellipse top
    for (let y = Math.round(topY - ry - 1); y <= Math.round(topY + ry + 1); y++) {
      for (let x = Math.round(cx - erx); x <= Math.round(cx + erx); x++) {
        const nx = (x - cx) / (erx * 0.94), ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let tv = 0.66 - nx * 0.24 - ny * 0.16;
        if (d > 0.82) tv -= 0.34;
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(topR, tv, x, y, 0.07);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const bounce = Math.sin(p * 2);
    const dy1 = bounce * 3.2;
    const dy2 = bounce * 1.4;
    const cx = 80;
    workCol.fill(0);
    workOcc.fill(0);

    // Lower & upper fluffy double-stacked souffle pancakes
    drawLayer(cx, 88 + dy2, 55.0, 18.0, 36, -bounce * 1.2);
    drawLayer(cx, 46 + dy1, 52.0, 17.2, 38, -bounce * 2.2);

    // Rich glossy amber maple syrup pooling on top & dripping playfully down front
    const syTop = 46 + dy1;
    for (let y = Math.round(syTop - 9); y <= Math.round(syTop + 14); y++) {
      for (let x = cx - 35; x <= cx + 33; x++) {
        const nx = (x - cx) / 33.0, ny = (y - syTop) / 10.6;
        if (nx * nx + ny * ny > 1.0) continue;
        let sv = 0.56 - nx * 0.28 - ny * 0.22;
        if (nx > -0.55 && nx < -0.22 && ny > -0.35 && ny < 0.05) sv = 0.96;
        workCol[y * S + x] = sampleRamp(syrupR, sv, x, y, 0.05);
      }
    }
    const drips = [[-24, 40], [-7, 64], [13, 49], [29, 31]];
    const sySheen = (t / N);
    for (const [dx, len] of drips) {
      for (let i = 0; i <= len; i++) {
        const py = Math.round(syTop + 6 + i);
        const px = cx + dx + Math.sin(i * 0.14) * 1.4;
        const w = i > len - 9 ? 4.6 : 3.2;
        const hit = Math.max(0, 1 - Math.abs(i / 64 - sySheen) / 0.12);
        for (let wx = -Math.ceil(w); wx <= Math.ceil(w); wx++) {
          if (Math.abs(wx) > w) continue;
          const xi = Math.round(px + wx);
          let sv = 0.56 - (wx / w) * 0.36 + (wx < 0 ? hit * 0.42 : 0);
          if (i > len - 6 && wx < 0) sv = 0.95;
          workCol[py * S + xi] = sampleRamp(syrupR, sv, xi, py, 0.05);
        }
      }
    }

    // Neat tilted square pat of melting pale-white butter on top
    const bx = cx - 2, by = 37.0 + dy1;
    for (let dy = -13; dy <= 11; dy++) {
      for (let dx = -18; dx <= 18; dx++) {
        const u = dx + dy * 0.22;
        const xi = Math.round(bx + dx), yi = Math.round(by + dy);
        if (dy < -2 && Math.abs(u) + Math.abs(dy + 7.2) * 2.1 < 18.8) {
          workOcc[yi * S + xi] = 1;
          workCol[yi * S + xi] = u < -2 ? P.butter2 : P.butter1;
        } else if (dy >= -2 && dy <= 7.8 && dx >= -15 && dx <= 0) {
          workOcc[yi * S + xi] = 1;
          workCol[yi * S + xi] = P.butter1;
        } else if (dy >= -2 && dy <= 7.8 && dx > 0 && dx <= 15) {
          workOcc[yi * S + xi] = 1;
          workCol[yi * S + xi] = P.butter0;
        }
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 118 ? P.outD : y < 50 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return souffle_pancake_hi;
},
function(){
const fruit_sandwich_hi = (() => {
  // フルーツサンド　12fps・48コマ
  const S = 160;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function pack(r, g, b) {
    return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerpColor(c0, c1, t) {
    t = clamp(t, 0, 1);
    const r0 = c0 & 255, g0 = (c0 >> 8) & 255, b0 = (c0 >> 16) & 255;
    const r1 = c1 & 255, g1 = (c1 >> 8) & 255, b1 = (c1 >> 16) & 255;
    return pack(r0 + (r1 - r0) * t + 0.5, g0 + (g1 - g0) * t + 0.5, b0 + (b1 - b0) * t + 0.5);
  }
  function makeRamp(hexes, steps) {
    const src = hexes.map(hex);
    const out = new Uint32Array(steps);
    for (let i = 0; i < steps; i++) {
      const f = (i / (steps - 1)) * (src.length - 1);
      const idx = Math.min(src.length - 2, Math.floor(f));
      out[i] = lerpColor(src[idx], src[idx + 1], f - idx);
    }
    return out;
  }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function sampleRamp(r, v, x, y, dith) {
    const d = (bayer[y & 3][x & 3] / 16 - 0.5) * dith;
    return r[clamp(Math.floor((v + d) * (r.length - 1) + 0.5), 0, r.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  const P = {
    outD: hex("#28181c"), outM: hex("#5e4246"), outL: hex("#8a7d76"),
    white: hex("#ffffff"), seed: hex("#201e22"),
    kiwiCore: hex("#eaf7cc"), strawCore: hex("#ffd6dc"), mikanPith: hex("#fff2c7")
  };
  const breadR = makeRamp(["#a89d88", "#cfc4ab", "#ece4cc", "#fff9e6"], 12);
  const creamR = makeRamp(["#9eabc2", "#c8d2e4", "#eaedf3", "#fcfbf7", "#ffffff"], 12);
  const strawR = makeRamp(["#7a0e20", "#c41e32", "#f03e52", "#ff9ea8"], 14);
  const kiwiR = makeRamp(["#226b1e", "#4da82c", "#8be050", "#d4f7a2"], 12);
  const mikanR = makeRamp(["#ad4708", "#e87e12", "#ffa82e", "#ffe07d"], 12);

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const bounce = Math.sin(p * 2) * 2.2;
    const gleam = 0.5 + 0.5 * Math.sin(p);
    workCol.fill(0);
    workOcc.fill(0);

    const cx = 74, topY = 42 + bounce * 0.5, botY = 128;
    const maxHW = 51.0, dxBack = 16, dyBack = -12;

    // 1. Back white crustless shokupan bread triangle peeking up-right
    for (let y = Math.round(topY + dyBack); y <= Math.round(botY + dyBack); y++) {
      const v = (y - (topY + dyBack)) / (botY - topY);
      if (v < 0 || v > 1.0) continue;
      const hw = maxHW * v;
      for (let x = Math.round(cx + dxBack - hw); x <= Math.round(cx + dxBack + hw); x++) {
        const u = hw > 0 ? (x - (cx + dxBack)) / hw : 0;
        let bv = 0.68 - u * 0.36 - (v > 0.88 ? 0.24 : 0);
        if (hash2(x, y) > 0.96) bv -= 0.16; // soft bread crumb pores
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(breadR, bv, x, y, 0.06);
      }
    }

    // 2. Generous thick white whipped cream filling cross-section
    for (let y = Math.round(topY + 2); y <= botY; y++) {
      const v = (y - (topY + 2)) / (botY - (topY + 2));
      const hw = (maxHW - 1.2) * v + Math.sin(v * Math.PI) * 2.8;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = hw > 0 ? (x - cx) / hw : 0;
        let cv = 0.84 - (u > 0.2 ? (u - 0.2) * 0.55 : 0) - (v > 0.72 ? (v - 0.72) * 1.4 : 0);
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(creamR, cv, x, y, 0.06);
      }
    }

    // 3. Plump halved bright-red strawberry cross-section (top center)
    const sx = cx, sy = 78 + bounce * 0.4;
    for (let dy = -14; dy <= 16; dy++) {
      const v = (dy + 14) / 30;
      const hw = Math.sin(Math.pow(1 - v, 0.72) * Math.PI * 0.82) * 17.8;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (dy < -9 && Math.abs(dx) < 2.6) continue; // natural top cleft
        const u = hw > 0 ? dx / hw : 0;
        const xi = Math.round(sx + dx), yi = Math.round(sy + dy);
        const core = Math.hypot(dx / 5.4, (dy + 1.0) / 7.8);
        if (core < 0.68) {
          workCol[yi * S + xi] = lerpColor(P.strawCore, strawR[10], core * 0.72);
        } else {
          let sv = 0.54 - u * 0.28 - (dy / 16) * 0.18;
          if (gleam > 0.45 && dx < -3 && dy < -1 && dy > -10) sv += gleam * 0.35;
          workCol[yi * S + xi] = sampleRamp(strawR, sv, xi, yi, 0.06);
        }
      }
    }

    // 4. Vivid emerald green kiwi cross-section (lower-left)
    const kx = cx - 22.0, ky = 109.0 + bounce * 0.3;
    const kr = 14.4;
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > kr) continue;
        const xi = Math.round(kx + dx), yi = Math.round(ky + dy);
        if (d < 4.5) workCol[yi * S + xi] = P.kiwiCore;
        else {
          const ang = Math.atan2(dy, dx);
          const spoke = Math.abs(Math.sin(ang * 10));
          if (d > 5.4 && d < 8.4 && spoke < 0.28) {
            workCol[yi * S + xi] = P.seed;
          } else {
            let kv = 0.62 + (1 - d / kr) * 0.22 - spoke * 0.16;
            if (gleam > 0.45 && dx < -3 && dy < -3) kv += 0.24;
            workCol[yi * S + xi] = sampleRamp(kiwiR, kv, xi, yi, 0.06);
          }
        }
      }
    }

    // 5. Juicy bright orange mikan cross-section with authentic radial segments (lower-right)
    const ox = cx + 22.0, oy = 110.0 + bounce * 0.3;
    for (let dy = -14; dy <= 14; dy++) {
      for (let dx = -15; dx <= 15; dx++) {
        const d = (dx / 14.0) ** 2 + (dy / 12.6) ** 2;
        if (d > 1.0) continue;
        const r = Math.sqrt(d);
        const xi = Math.round(ox + dx), yi = Math.round(oy + dy);
        const ang = Math.atan2(dy / 12.6, dx / 14.0);
        const spoke = Math.abs(Math.sin(ang * 3));
        if (r > 0.87 || r < 0.14 || spoke < 0.10) {
          workCol[yi * S + xi] = P.mikanPith;
        } else {
          let mv = 0.58 - (dx / 14.0) * 0.26 - (dy / 12.6) * 0.20 + (1 - r) * 0.12;
          if (gleam > 0.45 && dx < 0 && dy < 0) mv += 0.24;
          workCol[yi * S + xi] = sampleRamp(mikanR, mv, xi, yi, 0.06);
        }
      }
    }

    // 6. Front soft white crustless shokupan bread edges (left diagonal + bottom)
    for (let s = 0; s <= 220; s++) {
      const u = s / 220;
      const lx = cx - maxHW * u;
      const ly = topY + (botY - topY) * u;
      for (let d = 0; d <= 7; d++) {
        const xi = Math.round(lx - d * 0.9), yi = Math.round(ly - d * 0.25);
        workOcc[yi * S + xi] = 1;
        workCol[yi * S + xi] = sampleRamp(breadR, 0.92 - d * 0.03, xi, yi, 0.05);
      }
    }
    for (let x = Math.round(cx - maxHW - 5); x <= Math.round(cx + maxHW + 2); x++) {
      const u = (x - cx) / maxHW;
      for (let dy = 0; dy <= 5; dy++) {
        const i = (botY + dy) * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(breadR, 0.86 - dy * 0.12 - u * 0.12, x, botY + dy, 0.05);
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 116 ? P.outD : y < 56 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fruit_sandwich_hi;
}
]);
