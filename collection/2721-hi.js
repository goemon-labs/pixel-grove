window.pixelBatch("2721-hi",[
function(){
const apple_juice_hi = (() => {
  // りんごジュース　12fps・48コマ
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
    outD: hex("#221816"), outM: hex("#4d3f36"), outL: hex("#6e91ad"),
    white: hex("#fcfeff"), iceEdge: hex("#72a2be")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const juiceR = makeRamp(["#9e5a0b", "#d48d18", "#f2bd30", "#ffde6c", "#fff5b4"], 16);
  const iceR = makeRamp(["#a0cce2", "#cee9f7", "#eef9ff", "#ffffff"], 10);

  const cx = 80, topY = 40, botY = 140, liqY = 60, ry = 17.5;
  function halfW(y) {
    const v = clamp((y - topY) / (botY - topY), 0, 1);
    return 47.0 - v * 5.8;
  }

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const hwTop = halfW(topY);

  for (let y = Math.round(topY - ry); y <= Math.round(topY + 3); y++) {
    for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
      const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && ny <= 0.14) {
        const i = y * S + x;
        baseOcc[i] = 1;
        baseCol[i] = sampleRamp(glassR, d > 0.80 ? 0.88 : 0.50 - nx * 0.16, x, y, 0.05);
      }
    }
  }

  for (let y = topY; y <= botY; y++) {
    const hw = halfW(y);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 4 + 7.2 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      const i = y * S + x;
      baseOcc[i] = 1;
      if (y > botArc - 10.5) {
        let gv = 0.36 + (1 - Math.abs(u)) * 0.32;
        if (y > botArc - 4.2) gv -= 0.24;
        else if (u < -0.10 && u > -0.58) gv = 0.90;
        baseCol[i] = sampleRamp(glassR, gv, x, y, 0.06);
        continue;
      }
      if (Math.abs(u) > 0.89) {
        baseCol[i] = sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05);
        continue;
      }
      if (y < liqY) {
        baseCol[i] = sampleRamp(glassR, 0.58 - u * 0.20, x, y, 0.05);
        continue;
      }
      const depth = (y - liqY) / (botArc - 10.5 - liqY);
      let jv = 0.56 - u * 0.34 - depth * 0.24;
      if (u > -0.60 && u < -0.20 && depth > 0.12 && depth < 0.78) jv += 0.24;
      baseCol[i] = sampleRamp(juiceR, jv, x, y, 0.07);
    }
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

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
        const col = db > 0.32 ? P.iceEdge : sampleRamp(iceR, iv, px, py, 0.06);
        workCol[i] = lerpColor(workCol[i], col, py > liqY + 2 ? 0.60 : 0.88);
        workOcc[i] = 1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const ringR = 0.28 + 0.30 * (0.5 + 0.5 * Math.sin(p));
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Liquid top surface ellipse with shimmering golden light ring
    const hwL = halfW(liqY) - 4.4;
    for (let y = Math.round(liqY - 13.8); y <= Math.round(liqY + 13.8); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL, ny = (y - liqY) / 13.0;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const r = Math.sqrt(d);
        let jv = 0.68 - nx * 0.20 - ny * 0.12;
        if (r > 0.80) jv = ny < 0 ? 0.16 : 0.92;
        else {
          const dR = Math.abs(r - ringR);
          if (dR < 0.09) jv = Math.max(jv, 0.96 - dR * 2.0);
        }
        workCol[y * S + x] = sampleRamp(juiceR, jv, x, y, 0.06);
      }
    }

    // Two bobbing clear ice cubes
    drawIce(cx - 14.5, 65 + Math.sin(p) * 3.2, 17.5, 0.22 + Math.sin(p) * 0.08);
    drawIce(cx + 15.5, 69 + Math.cos(p) * 3.0, 17.0, -0.26 + Math.cos(p) * 0.08);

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
    for (let y = topY + 14; y <= botY - 18; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.69);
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
          data[i] = y > 114 ? P.outD : y < 48 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return apple_juice_hi;
},
function(){
const grape_juice_hi = (() => {
  // ぶどうジュース　12fps・48コマ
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
    outD: hex("#1c1024"), outM: hex("#422354"), outL: hex("#6e8eab"),
    white: hex("#fcfeff"), glint: hex("#f2d0ff")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const grapeR = makeRamp(["#2e0d42", "#591d7a", "#8d3cb3", "#c06ee0", "#e6b4f8"], 16);

  const cx = 80, topY = 28, botY = 143, liqBase = 46, ry = 16.0;
  function halfW(y) {
    const v = clamp((y - topY) / (botY - topY), 0, 1);
    return 43.0 + Math.sin(v * Math.PI) * 12.0 - v * 5.6;
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const tilt = Math.sin(p) * 5.4;
    workCol.fill(0);
    workOcc.fill(0);

    const hwTop = halfW(topY);
    for (let y = Math.round(topY - ry); y <= Math.round(topY + 3); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.14) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(glassR, d > 0.80 ? 0.88 : 0.50 - nx * 0.16, x, y, 0.05);
        }
      }
    }

    for (let y = topY; y <= botY; y++) {
      const hw = halfW(y);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 4 + 8.5 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        const i = y * S + x;
        workOcc[i] = 1;
        if (y > botArc - 10.0) {
          let gv = 0.36 + (1 - Math.abs(u)) * 0.32;
          if (y > botArc - 4.0) gv -= 0.24;
          else if (u < -0.10 && u > -0.58) gv = 0.90;
          workCol[i] = sampleRamp(glassR, gv, x, y, 0.06);
          continue;
        }
        if (Math.abs(u) > 0.90) {
          workCol[i] = sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05);
          continue;
        }
        const ly = liqBase + u * tilt;
        if (y < ly) {
          workCol[i] = sampleRamp(glassR, 0.58 - u * 0.20, x, y, 0.05);
          continue;
        }
        const depth = (y - ly) / (botArc - 10.0 - ly);
        let pv = 0.52 - u * 0.36 - depth * 0.26;
        if (u > -0.62 && u < -0.24 && depth > 0.14 && depth < 0.78) pv += 0.26;
        workCol[i] = sampleRamp(grapeR, pv, x, y, 0.08);
      }
    }

    // Tilting glossy grape surface ellipse with sparkling rim gleam
    const hwL = halfW(liqBase) - 4.5;
    const gleamPos = Math.sin(p) * 0.65;
    for (let y = Math.round(liqBase - 16); y <= Math.round(liqBase + 16); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - (liqBase + nx * tilt)) / 12.2;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let pv = 0.62 - nx * 0.22 - ny * 0.14;
        if (d > 0.80) pv = ny < 0 ? 0.16 : 0.88;
        let col = sampleRamp(grapeR, pv, x, y, 0.06);
        if (d > 0.72 && Math.abs(nx - gleamPos) < 0.24 && ny > 0.14) col = P.glint;
        workCol[y * S + x] = col;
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

    // Curved left glass specular gleam streak
    for (let y = topY + 14; y <= botY - 18; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.71);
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
          data[i] = y > 114 ? P.outD : y < 44 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return grape_juice_hi;
},
function(){
const tomato_juice_hi = (() => {
  // トマトジュース　12fps・48コマ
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
    outD: hex("#241216"), outM: hex("#542424"), outL: hex("#6e90ad"),
    white: hex("#fcfeff"), pulpD: hex("#7c1210"), pulpL: hex("#fa5e46")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const tomR = makeRamp(["#75110e", "#b31e17", "#dc3424", "#f25b3d", "#ff9675"], 16);
  const celR = makeRamp(["#1f5c20", "#3a8f2e", "#6dc444", "#a8e670", "#d4f7a6"], 12);

  const cx = 75, hw = 34.0, topY = 47, botY = 143, liqY = 61, ry = 10.8;
  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function drawCelery(sway, frontOnly) {
    const startS = frontOnly ? 0.14 : 0;
    for (let s = Math.round(startS * 44); s <= 44; s++) {
      const u = s / 44;
      const sx = cx + 13 + u * 15.0 + u * sway;
      const sy = liqY + 4 - u * 34;
      for (let w = -4; w <= 4; w++) {
        const xi = Math.round(sx + w), yi = Math.round(sy);
        const rib = Math.sin(w * 1.4) * 0.14;
        const i = yi * S + xi;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(celR, 0.56 - (w / 4) * 0.34 + rib, xi, yi, 0.06);
      }
    }
    const tipX = cx + 28 + sway * 1.3;
    const tipY = liqY - 28;
    const leaves = [
      { ox: -7, oy: -5, rx: 8.2, ry: 6.4 },
      { ox: 2, oy: -10, rx: 7.4, ry: 7.8 },
      { ox: 10, oy: 0, rx: 8.0, ry: 6.0 },
      { ox: -2, oy: 2, rx: 6.5, ry: 5.0 }
    ];
    for (const lf of leaves) {
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const lobe = 1.0 + 0.14 * Math.sin(Math.atan2(dy, dx) * 5);
          const d = ((dx / lf.rx) ** 2 + (dy / lf.ry) ** 2) / lobe;
          if (d > 1.0) continue;
          const xi = Math.round(tipX + lf.ox + dx), yi = Math.round(tipY + lf.oy + dy);
          if (xi < 6 || xi >= S - 6 || yi < 6 || yi >= S - 6) continue;
          let lv = 0.58 - (dx / lf.rx) * 0.28 - (dy / lf.ry) * 0.26;
          if (Math.abs(dx) < 1.2 && dy > -2) lv += 0.22; // leaf vein
          if (d > 0.78 && dx + dy > 0) lv -= 0.22;
          workOcc[yi * S + xi] = 1;
          workCol[yi * S + xi] = sampleRamp(celR, lv, xi, yi, 0.06);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const sway = Math.sin(p) * 3.2;
    workCol.fill(0);
    workOcc.fill(0);

    // Back rim
    for (let y = Math.round(topY - ry); y <= Math.round(topY + 2); y++) {
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw, ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.12) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(glassR, d > 0.80 ? 0.88 : 0.50 - nx * 0.16, x, y, 0.05);
        }
      }
    }

    drawCelery(sway, false);

    // Straight cylindrical glass with thick velvety tomato juice
    for (let y = topY; y <= botY; y++) {
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.5 + 5.6 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        const i = y * S + x;
        workOcc[i] = 1;
        if (y > botArc - 9.5) {
          let gv = 0.36 + (1 - Math.abs(u)) * 0.32;
          if (y > botArc - 3.8) gv -= 0.24;
          else if (u < -0.10 && u > -0.58) gv = 0.90;
          workCol[i] = sampleRamp(glassR, gv, x, y, 0.06);
          continue;
        }
        if (Math.abs(u) > 0.88) {
          workCol[i] = sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05);
          continue;
        }
        const wave = Math.sin(u * 4.0 + p) * 1.8;
        if (y < liqY + wave) {
          workCol[i] = sampleRamp(glassR, 0.58 - u * 0.20, x, y, 0.05);
          continue;
        }
        let tv = 0.52 - u * 0.32 - ((y - liqY) / (botArc - 9.5 - liqY)) * 0.22;
        let col = sampleRamp(tomR, tv, x, y, 0.08);
        const h = hash2(x, y);
        if (h > 0.978 && Math.abs(u) < 0.80) col = P.pulpD;
        else if (h < 0.018 && u < 0.35) col = P.pulpL;
        workCol[i] = col;
      }
    }

    // Thick rippling tomato surface ellipse
    const lrx = hw - 4.2;
    for (let y = Math.round(liqY - 9.5); y <= Math.round(liqY + 9.5); y++) {
      for (let x = Math.round(cx - lrx); x <= Math.round(cx + lrx); x++) {
        const nx = (x - cx) / lrx, ny = (y - liqY) / 8.8;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        const rip = Math.sin(Math.sqrt(d) * 11 - p);
        let tv = 0.62 - nx * 0.22 - ny * 0.14;
        if (d > 0.80) tv -= 0.32;
        else if (rip > 0.55 && d < 0.70) tv += 0.26;
        workCol[y * S + x] = sampleRamp(tomR, tv, x, y, 0.07);
      }
    }

    drawCelery(sway, true);

    // Front glass rim lip
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 2); y++) {
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw, ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.78 && (ny >= -0.05 || d >= 0.90)) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(glassR, nx < 0.25 ? 0.95 : 0.72, x, y, 0.04);
        }
      }
    }

    // Left glass specular gleam streak
    for (let y = topY + 12; y <= botY - 16; y++) {
      const lx = Math.round(cx - hw * 0.67);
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
          data[i] = y > 114 ? P.outD : y < 48 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tomato_juice_hi;
},
function(){
const milk_bottle_hi = (() => {
  // ガラス瓶の牛乳　12fps・48コマ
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
    outD: hex("#201a26"), outM: hex("#4c4c63"), outL: hex("#8a545a"),
    white: hex("#fcfeff")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const milkR = makeRamp(["#a6b4cc", "#cbd5e6", "#e8edf3", "#f6f8fa", "#fffef7"], 14);
  const capR = makeRamp(["#7a141c", "#b8222e", "#e03a44", "#f87678", "#ffbebf"], 12);

  const cx = 80;
  function bottleHW(y) {
    if (y < 32) return 23.5;
    if (y < 40) return 21.4;
    if (y < 80) {
      const t = (y - 40) / 40;
      return 21.4 + Math.pow(t, 1.35) * 15.2;
    }
    if (y <= 136) {
      const t = (y - 80) / 56;
      return 36.6 + Math.sin(t * Math.PI) * 2.4;
    }
    return Math.max(0, 36.6 - (y - 136) * 5.0);
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const liqY = 51 + Math.sin(p) * 3.0;
    workCol.fill(0);
    workOcc.fill(0);

    // 1. Thick clear nostalgic glass bottle & pure white milk
    for (let y = 29; y <= 144; y++) {
      const hw = bottleHW(y);
      if (hw < 1) continue;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = 139.0 + 6.0 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        const i = y * S + x;
        workOcc[i] = 1;
        if (y > botArc - 9.2) {
          let gv = 0.36 + (1 - Math.abs(u)) * 0.32;
          if (y > botArc - 4.0) gv -= 0.24;
          else if (u < -0.10 && u > -0.58) gv = 0.90;
          workCol[i] = sampleRamp(glassR, gv, x, y, 0.06);
          continue;
        }
        if (Math.abs(u) > 0.87) {
          workCol[i] = sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05);
          continue;
        }
        const wave = Math.sin(u * 3.8 + p) * 1.6;
        if (y < liqY + wave) {
          workCol[i] = sampleRamp(glassR, 0.62 - u * 0.26, x, y, 0.05);
          continue;
        }
        let mv = 0.64 - u * 0.34 - (y > botArc - 13 ? 0.14 : 0);
        if (y < liqY + wave + 4.0) mv = Math.max(mv, 0.90 - u * 0.12);
        workCol[i] = sampleRamp(milkR, mv, x, y, 0.06);
      }
    }

    // 2. Thick rolled glass collar under paper cap
    for (let y = 27; y <= 36; y++) {
      const hw = 24.0;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(glassR, y >= 34 ? 0.28 : 0.84 - u * 0.28, x, y, 0.05);
      }
    }

    // 3. Nostalgic crimson crimped paper cap on top
    for (let y = 16; y <= 27; y++) {
      const hw = y <= 17 ? 21.8 : (y <= 19 ? 24.8 : 25.4);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const crimp = Math.sin((x - cx) * 1.45) * 0.12;
        let cv = 0.56 - u * 0.34 + crimp;
        if (y <= 17) cv = 0.86 - u * 0.22;
        else if (y === 27) cv -= 0.24;
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(capR, cv, x, y, 0.06);
      }
    }

    // 4. Gliding bright vertical glass highlight sweeping smoothly across curved shoulder
    const sweep = Math.sin(p) * 0.13;
    for (let y = 44; y <= 128; y++) {
      const hw = bottleHW(y);
      const lx = Math.round(cx - hw * (0.62 + sweep));
      for (let w = 0; w < 4; w++) {
        if (y < 102 || y > 109) {
          const i = y * S + lx + w;
          workCol[i] = lerpColor(workCol[i], P.white, w === 1 || w === 2 ? 0.82 : 0.42);
        }
      }
      if (y > 60 && y < 120) {
        workCol[y * S + Math.round(cx + hw * 0.76)] = lerpColor(workCol[y * S + Math.round(cx + hw * 0.76)], P.white, 0.48);
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 116 ? P.outD : y < 29 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return milk_bottle_hi;
},
function(){
const strawberry_milk_hi = (() => {
  // いちごミルク　12fps・48コマ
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
    outD: hex("#2a141e"), outM: hex("#5e3648"), outL: hex("#7c8ea8"),
    white: hex("#fcfeff"),
    stRed0: hex("#a11c2b"), stRed1: hex("#db2e3e"),
    stWh0: hex("#bcc4d6"), stWh1: hex("#fffdf9"),
    hole: hex("#6e101c")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const pinkR = makeRamp(["#c77288", "#e6a4b5", "#f8cad5", "#fff0f3"], 14);
  const jamR = makeRamp(["#7a1024", "#ba203a", "#e64a62", "#fa8898"], 12);

  const cx = 77, topY = 48, botY = 143, liqY = 64, ry = 14.2;
  function halfW(y) {
    const v = clamp((y - topY) / (botY - topY), 0, 1);
    return 41.5 + Math.sin(v * Math.PI) * 10.0 - v * 5.0;
  }

  const pulpBits = [
    [-20, 114], [-9, 121], [2, 112], [14, 119], [22, 114], [-14, 127], [7, 125], [-2, 130], [18, 127]
  ];
  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  function drawStraw(maxY) {
    for (let y = 16; y <= maxY; y++) {
      const sx = cx + 26 - (y - 16) * 0.30;
      for (let w = -5; w <= 5; w++) {
        const stripe = ((Math.floor(y + w * 0.9)) % 14 + 14) % 14 < 7;
        const xi = Math.round(sx + w);
        const i = y * S + xi;
        workOcc[i] = 1;
        if (y === 16 && Math.abs(w) <= 3) workCol[i] = P.hole;
        else if (stripe) workCol[i] = w > 1 ? P.stRed0 : P.stRed1;
        else workCol[i] = w > 1 ? P.stWh0 : P.stWh1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    workCol.fill(0);
    workOcc.fill(0);

    // 1. Back glass rim
    const hwTop = halfW(topY);
    for (let y = Math.round(topY - ry); y <= Math.round(topY + 3); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && ny <= 0.14) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(glassR, d > 0.80 ? 0.88 : 0.50 - nx * 0.16, x, y, 0.05);
        }
      }
    }

    drawStraw(liqY + 4);

    // 2. Plump rounded glass filled with pastel strawberry milk & pooled ruby jam
    for (let y = topY; y <= botY; y++) {
      const hw = halfW(y);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 4 + 7.8 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        const i = y * S + x;
        workOcc[i] = 1;
        if (y > botArc - 9.0) {
          let gv = 0.36 + (1 - Math.abs(u)) * 0.32;
          if (y > botArc - 3.8) gv -= 0.24;
          else if (u < -0.10 && u > -0.58) gv = 0.90;
          workCol[i] = sampleRamp(glassR, gv, x, y, 0.06);
          continue;
        }
        if (Math.abs(u) > 0.89) {
          workCol[i] = sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05);
          continue;
        }
        const wave = Math.sin(u * 4.2 + p) * 2.5;
        if (y < liqY + wave) {
          workCol[i] = sampleRamp(glassR, 0.58 - u * 0.20, x, y, 0.05);
          continue;
        }
        const sauceTop = 113 + Math.sin(u * 5.0 + p * 0.5) * 4.5;
        const dyJ = (y - sauceTop) / 7.5;
        const pk = 0.58 - u * 0.32;
        const jm = 0.56 - u * 0.34 - Math.max(0, (y - sauceTop) / 28) * 0.22;
        if (dyJ < -0.6) workCol[i] = sampleRamp(pinkR, pk, x, y, 0.07);
        else if (dyJ > 0.6) workCol[i] = sampleRamp(jamR, jm, x, y, 0.07);
        else workCol[i] = lerpColor(sampleRamp(pinkR, pk, x, y, 0.07), sampleRamp(jamR, jm, x, y, 0.07), (dyJ + 0.6) / 1.2);
      }
    }

    // 3. Gently swaying strawberry pulp chunks settled at bottom
    for (let k = 0; k < pulpBits.length; k++) {
      const [bx, by] = pulpBits[k];
      const ox = bx + Math.sin(p + k * 1.1) * 2.2;
      const oy = by + Math.cos(p + k * 0.9) * 1.5;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx / 14 + dy * dy / 8 > 1.0) continue;
          const xi = Math.round(cx + ox + dx), yi = Math.round(oy + dy);
          if (Math.abs(xi - cx) < halfW(yi) - 5 && yi < botY - 8) {
            workCol[yi * S + xi] = dy > 1 ? jamR[1] : (dx < 0 && dy < 0 ? jamR[10] : jamR[5]);
          }
        }
      }
    }

    // 4. Softly undulating pink milk surface ellipse
    const hwL = halfW(liqY) - 4.5;
    for (let y = Math.round(liqY - 12); y <= Math.round(liqY + 12); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - (liqY + Math.sin(nx * 4.0 + p) * 1.5)) / 10.6;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let pk = 0.72 - nx * 0.22 - ny * 0.14;
        if (d > 0.80) pk -= 0.30;
        workCol[y * S + x] = sampleRamp(pinkR, pk, x, y, 0.06);
      }
    }

    drawStraw(liqY + 2);

    // 5. Front glass rim lip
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

    // 6. Curved left glass specular gleam streak
    for (let y = topY + 14; y <= botY - 18; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.70);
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
          data[i] = y > 114 ? P.outD : y < 44 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return strawberry_milk_hi;
},
function(){
const banana_milk_hi = (() => {
  // バナナミルク　12fps・48コマ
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
    outD: hex("#28201a"), outM: hex("#5e5140"), outL: hex("#7292ad"),
    white: hex("#fcfeff"), speck: hex("#997a38"), foamHi: hex("#fffef2")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const banR = makeRamp(["#b08c34", "#d6b656", "#efd47c", "#fae8a8", "#fff9d4"], 16);

  const cx = 80, topY = 36, botY = 143, liqY = 54, ry = 16.5;
  function halfW(y) {
    const v = clamp((y - topY) / (botY - topY), 0, 1);
    return 47.0 - v * 6.4 + Math.sin(v * Math.PI) * 3.2;
  }

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);
  const hwTop = halfW(topY);

  for (let y = Math.round(topY - ry); y <= Math.round(topY + 3); y++) {
    for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
      const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && ny <= 0.14) {
        const i = y * S + x;
        baseOcc[i] = 1;
        baseCol[i] = sampleRamp(glassR, d > 0.80 ? 0.88 : 0.50 - nx * 0.16, x, y, 0.05);
      }
    }
  }

  for (let y = topY; y <= botY; y++) {
    const hw = halfW(y);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = botY - 4 + 7.2 * Math.sqrt(Math.max(0, 1 - u * u));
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
      if (Math.abs(u) > 0.89) {
        baseCol[i] = sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05);
        continue;
      }
      if (y < liqY) {
        baseCol[i] = sampleRamp(glassR, 0.58 - u * 0.20, x, y, 0.05);
        continue;
      }
      let bv = 0.56 - u * 0.32 - ((y - liqY) / (botArc - 9.5 - liqY)) * 0.22;
      if (y < liqY + 10) bv = Math.max(bv, 0.88 - u * 0.14);
      let col = sampleRamp(banR, bv, x, y, 0.07);
      if (hash2(x, y) > 0.985 && y > liqY + 11 && Math.abs(u) < 0.78) col = P.speck;
      baseCol[i] = col;
    }
  }

  const bubbles = [
    [-21, -2, 4.5], [-9, 4, 3.6], [2, -4, 4.6], [14, 2, 4.2], [24, -2, 3.2],
    [-16, 4, 2.8], [7, 5, 3.2], [-2, 0, 4.0], [18, 4, 2.8], [-25, 2, 2.8]
  ];
  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Frothy pale-yellow microfoam surface with swaying domes
    const hwL = halfW(liqY) - 4.4;
    for (let y = Math.round(liqY - 13.5); y <= Math.round(liqY + 13.5); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL, ny = (y - liqY) / 12.6;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let fv = 0.86 - nx * 0.18 - ny * 0.12;
        if (d > 0.82) fv -= 0.32;
        workCol[y * S + x] = sampleRamp(banR, fv, x, y, 0.06);
      }
    }
    for (let k = 0; k < bubbles.length; k++) {
      const [bx, by, br] = bubbles[k];
      const ox = bx + Math.sin(p + k * 0.9) * 2.4;
      const oy = by + Math.cos(p + k * 1.1) * 1.4;
      const ri = Math.ceil(br);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const r = Math.hypot(dx, dy) / br;
          if (r > 1.0) continue;
          const xi = Math.round(cx + ox + dx), yi = Math.round(liqY + oy + dy);
          if (Math.hypot((xi - cx) / (hwL - 2), (yi - liqY) / 11.2) > 1.0) continue;
          workCol[yi * S + xi] = (dx < 0 && dy < 0) ? P.foamHi : (r > 0.72 && (dx > 0 || dy > 0)) ? banR[2] : banR[13];
        }
      }
    }

    // Crisp front glass rim lip
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 2); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.76 && (ny >= -0.05 || d >= 0.89)) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(glassR, nx < 0.25 ? 0.95 : 0.72, x, y, 0.04);
        }
      }
    }

    // Gliding specular glass sheen sweeping down left wall
    const sweepY = 60 + (0.5 + 0.5 * Math.sin(p)) * 52;
    for (let y = topY + 14; y <= botY - 18; y++) {
      const hw = halfW(y);
      const lx = Math.round(cx - hw * 0.69);
      const hot = Math.max(0, 1 - Math.abs(y - sweepY) / 16);
      for (let w = 0; w < 4; w++) {
        const i = y * S + lx + w;
        workCol[i] = lerpColor(workCol[i], P.white, (w === 1 || w === 2 ? 0.52 : 0.24) + hot * 0.42);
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
return banana_milk_hi;
},
function(){
const drinkable_yogurt_hi = (() => {
  // 飲むヨーグルト　12fps・48コマ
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
    outD: hex("#1c2234"), outM: hex("#3b5478"), outL: hex("#6e8fb0"),
    dripRim: hex("#729ab8")
  };
  const botR = makeRamp(["#7a89a8", "#adb9d1", "#dbe2f0", "#f3f6fc", "#ffffff"], 14);
  const bandR = makeRamp(["#226ba8", "#3f9ce0", "#76c9f7", "#c4eeff"], 14);
  const yogR = makeRamp(["#b0b6c6", "#dde0e8", "#f7f6f2", "#fffef9"], 10);

  const cx = 80;
  function bottleHW(y) {
    if (y < 32) return 23.0;
    if (y < 52) {
      const t = (y - 32) / 20;
      return 23.0 + Math.sin(t * Math.PI * 0.5) * 15.5;
    }
    if (y < 82) {
      const t = (y - 52) / 30;
      return 38.5 - Math.sin(t * Math.PI) * 5.2;
    }
    if (y <= 135) {
      const t = (y - 82) / 53;
      return 38.5 + Math.sin(t * Math.PI) * 3.0;
    }
    return Math.max(0, 38.5 - (y - 135) * 6.0);
  }

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  // Contoured white plastic bottle with sky-blue wave band (no text!)
  for (let y = 29; y <= 143; y++) {
    const hw = bottleHW(y);
    if (hw < 1) continue;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const botArc = 138.0 + 6.0 * Math.sqrt(Math.max(0, 1 - u * u));
      if (y > botArc) continue;
      const i = y * S + x;
      baseOcc[i] = 1;

      const inMain = y >= 77 && y <= 112;
      const inThin = y >= 118 && y <= 122;
      if (inMain || inThin) {
        let bv = 0.56 - u * 0.34;
        if (u > -0.68 && u < -0.44 && inMain) bv = Math.max(bv, 0.90);
        const waveY = 95 + Math.sin(u * 4.2) * 5.2;
        if (inMain && Math.abs(y - waveY) < 3.0 && Math.abs(u) < 0.80) bv = 0.96;
        baseCol[i] = sampleRamp(bandR, bv, x, y, 0.06);
      } else {
        let wv = 0.64 - u * 0.34 - (y > botArc - 5 ? 0.24 : 0);
        if (u > -0.68 && u < -0.46 && y > 40 && y < 130) {
          wv = Math.max(wv, 0.90 + (1 - Math.abs(u + 0.57) / 0.11) * 0.10);
        }
        baseCol[i] = sampleRamp(botR, wv, x, y, 0.07);
      }
    }
  }

  // Rolled open drinking lip
  for (let y = 22; y <= 34; y++) {
    const hw = 24.2;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const i = y * S + x;
      baseOcc[i] = 1;
      baseCol[i] = sampleRamp(botR, y >= 32 ? 0.22 : 0.72 - u * 0.30, x, y, 0.05);
    }
  }

  // Open mouth revealing thick creamy white yogurt
  for (let y = 16; y <= 27; y++) {
    for (let x = cx - 21; x <= cx + 21; x++) {
      const nx = (x - cx) / 20.2, ny = (y - 21.5) / 6.2;
      const d = nx * nx + ny * ny;
      if (d > 1.0) continue;
      const i = y * S + x;
      baseOcc[i] = 1;
      baseCol[i] = d > 0.74 ? botR[2] : sampleRamp(yogR, 0.86 - ny * 0.26 - d * 0.18, x, y, 0.05);
    }
  }

  const staticOut = new Uint32Array(S * S);
  for (let y = 1; y < S - 1; y++) {
    const row = y * S;
    for (let x = 1; x < S - 1; x++) {
      const i = row + x;
      if (baseOcc[i]) staticOut[i] = baseCol[i];
      else if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - S] || baseOcc[i + S]) {
        staticOut[i] = y > 116 ? P.outD : y < 44 ? P.outL : P.outM;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const swell = 0.5 - 0.5 * Math.cos(p);
    data.set(staticOut);

    // Glossy thick yogurt bead swelling smoothly over front lip & retracting
    const len = 5.0 + swell * 19.0;
    const dx0 = cx - 4.5;
    for (let i = 0; i <= 36; i++) {
      const u = i / 36;
      const py = 27 + u * len;
      const r = u > 0.58 ? 5.6 * Math.sin(((1 - u) / 0.42) * Math.PI * 0.5 + 0.35) : 3.5;
      const ri = Math.ceil(r + 1);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r + 0.5) continue;
          const xi = Math.round(dx0 + dx), yi = Math.round(py + dy);
          if (d > r - 0.5 && (dx > 0 || dy > 0)) {
            data[yi * S + xi] = P.dripRim;
          } else {
            const yv = 0.78 - (dx / r) * 0.30 - (dy / r) * 0.16;
            data[yi * S + xi] = sampleRamp(yogR, dx < 0 && u > 0.5 ? 0.98 : yv, xi, yi, 0.05);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drinkable_yogurt_hi;
},
function(){
const craft_beer_glass_hi = (() => {
  // クラフトビール　12fps・48コマ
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
    outD: hex("#221412"), outM: hex("#543222"), outL: hex("#85756a"),
    white: hex("#fcfeff")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const beerR = makeRamp(["#692408", "#a84410", "#de7b1c", "#f5b038", "#ffe086"], 16);
  const foamR = makeRamp(["#afa494", "#d6cec0", "#eee8dc", "#fffdf6"], 12);

  const cx = 80, rimY = 50, foamBot = 63, bowlBot = 121;
  function tulipHW(y) {
    if (y < rimY) return 32.8;
    if (y < 78) {
      const t = (y - rimY) / (78 - rimY);
      return 32.8 - Math.sin(t * Math.PI * 0.65) * 3.0 + t * 5.2;
    }
    if (y < 119) {
      const t = (y - 78) / 41;
      return 35.0 + Math.sin(t * Math.PI * 0.65) * 5.2 - Math.pow(t, 2.2) * 17.8;
    }
    if (y < 132) return 13.4;
    return 13.4 + (y - 132) * 3.8;
  }

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  for (let y = bowlBot; y <= 143; y++) {
    const hw = tulipHW(y);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const i = y * S + x;
      baseOcc[i] = 1;
      baseCol[i] = sampleRamp(glassR, 0.62 - u * 0.34 - (y > 140 ? 0.24 : 0), x, y, 0.06);
    }
  }

  for (let y = rimY; y <= bowlBot; y++) {
    const hw = tulipHW(y);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const i = y * S + x;
      baseOcc[i] = 1;
      if (Math.abs(u) > 0.89) {
        baseCol[i] = sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05);
        continue;
      }
      if (y > bowlBot - 6.5) {
        let gv = 0.38 + (1 - Math.abs(u)) * 0.32;
        if (y > bowlBot - 2.8) gv -= 0.24;
        else if (u < -0.10 && u > -0.58) gv = 0.90;
        baseCol[i] = sampleRamp(glassR, gv, x, y, 0.06);
        continue;
      }
      const depth = (y - foamBot) / (bowlBot - 6.5 - foamBot);
      let bv = 0.56 - u * 0.34 - Math.max(0, depth) * 0.22;
      if (u > -0.64 && u < -0.26 && depth > 0.12 && depth < 0.78) bv += 0.24;
      baseCol[i] = sampleRamp(beerR, bv, x, y, 0.07);
    }
  }

  const bubbles = [
    [-13, 0], [4, 8], [-2, 16], [11, 24], [-9, 32], [6, 40], [-17, 11], [15, 28], [0, 5], [-6, 20], [10, 14]
  ];
  const puffs = [
    { dx: -19, dy: -4, rx: 14.2, ry: 12.0 },
    { dx: 18, dy: -2, rx: 14.0, ry: 11.4 },
    { dx: -7, dy: -15, rx: 16.5, ry: 14.8 },
    { dx: 9, dy: -13, rx: 14.8, ry: 13.0 },
    { dx: 0, dy: -22, rx: 11.5, ry: 9.8 },
    { dx: 0, dy: 0, rx: 31.0, ry: 10.5 }
  ];
  const foamSpecks = [];
  for (let i = 0; i < 30; i++) {
    foamSpecks.push([Math.round((hash2(i, 3) - 0.5) * 44), Math.round(-22 + hash2(i, 9) * 28), hash2(i, 15) > 0.55]);
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const bounce = Math.sin(p * 2) * 2.2;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Rising fine white carbonation bubbles
    for (const [bx0, off] of bubbles) {
      const u = ((t + off) % N) / N;
      const by = Math.round((bowlBot - 11) - u * (bowlBot - 11 - foamBot));
      const bx = Math.round(cx + bx0 + Math.sin(u * Math.PI * 3 + off) * 1.8);
      if (Math.abs(bx - cx) < tulipHW(by) - 5) {
        workCol[by * S + bx] = P.white;
        if (off % 2 === 0) workCol[by * S + bx + 1] = beerR[14];
      }
    }

    // Creamy white foam collar below rim
    for (let y = rimY; y <= foamBot + 4; y++) {
      const hw = tulipHW(y) - 3.5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const wave = Math.sin(u * 4.5 + p) * 1.8;
        if (y < foamBot + wave) {
          let fv = 0.68 - u * 0.30;
          if (y > foamBot + wave - 3.0) fv -= 0.24;
          workCol[y * S + x] = sampleRamp(foamR, fv, x, y, 0.06);
        }
      }
    }

    // Billowing tall creamy white foam crown bouncing softly
    for (const pf of puffs) {
      const px = cx + pf.dx;
      const py = rimY + pf.dy + bounce * (pf.dy < -8 ? 1.0 : 0.3);
      for (let y = Math.round(py - pf.ry); y <= Math.round(py + pf.ry); y++) {
        for (let x = Math.round(px - pf.rx); x <= Math.round(px + pf.rx); x++) {
          const nx = (x - px) / pf.rx, ny = (y - py) / pf.ry;
          const d = nx * nx + ny * ny;
          if (d > 1.0) continue;
          let fv = 0.72 - nx * 0.26 - ny * 0.24;
          if (ny > 0.45 || nx > 0.52) fv -= 0.26;
          if (nx < -0.22 && ny < 0.05) fv = 0.96;
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(foamR, fv, x, y, 0.06);
        }
      }
    }
    for (const [dx, dy, hi] of foamSpecks) {
      const xi = cx + dx, yi = Math.round(rimY + dy + bounce * 0.6);
      if (workOcc[yi * S + xi]) workCol[yi * S + xi] = hi ? foamR[11] : foamR[3];
    }

    // Curved specular glass streak
    for (let y = foamBot + 4; y <= bowlBot - 11; y++) {
      const hw = tulipHW(y);
      const lx = Math.round(cx - hw * 0.68);
      for (let w = 0; w < 4; w++) {
        if (y < 96 || y > 102) {
          const i = y * S + lx + w;
          workCol[i] = lerpColor(workCol[i], P.white, w === 1 || w === 2 ? 0.78 : 0.38);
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
          data[i] = y > 114 ? P.outD : y < 52 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return craft_beer_glass_hi;
},
function(){
const dark_stout_beer_hi = (() => {
  // 黒ビール　12fps・48コマ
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
    outD: hex("#161016"), outM: hex("#3b3036"), outL: hex("#728ba6"),
    white: hex("#fcfeff")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const stoutR = makeRamp(["#110a0b", "#201211", "#3a1d15", "#5a2b1c"], 10);
  const foamR = makeRamp(["#8a6b4f", "#ba956e", "#dfbe93", "#f7e6c4"], 14);

  const cx = 80, topY = 26, botY = 143, ry = 12.2;
  function pintHW(y) {
    const v = clamp((y - topY) / (botY - topY), 0, 1);
    const bulge = v < 0.35 ? Math.sin((v / 0.35) * Math.PI * 0.5) * 3.6 : 3.6 * (1 - (v - 0.35) / 0.65);
    return 39.0 - v * 9.5 + bulge;
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const foamSplit = 61.0 + (0.5 - 0.5 * Math.cos(p)) * 4.8;
    workCol.fill(0);
    workOcc.fill(0);

    // 1. Sturdy pint glass body with jet-black stout & creamy tan nitro head
    for (let y = topY; y <= botY; y++) {
      const hw = pintHW(y);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const botArc = botY - 3.5 + 5.8 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > botArc) continue;
        const i = y * S + x;
        workOcc[i] = 1;
        if (y > botArc - 9.0) {
          let gv = 0.36 + (1 - Math.abs(u)) * 0.32;
          if (y > botArc - 3.8) gv -= 0.24;
          else if (u < -0.10 && u > -0.58) gv = 0.90;
          workCol[i] = sampleRamp(glassR, gv, x, y, 0.06);
          continue;
        }
        if (Math.abs(u) > 0.89) {
          workCol[i] = sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05);
          continue;
        }
        const wave = Math.sin(u * 4.5 + p * 0.5) * 1.8;
        const split = foamSplit + wave;
        if (y < split) {
          let fv = 0.66 - u * 0.32;
          if (y > split - 5.2) {
            const blend = (y - (split - 5.2)) / 5.2;
            const st = sampleRamp(stoutR, 0.3, x, y, 0.05);
            const fm = sampleRamp(foamR, fv - 0.22, x, y, 0.08);
            workCol[i] = lerpColor(fm, st, blend * 0.55 + (hash2(x, y + (t >> 2)) - 0.5) * 0.25);
          } else {
            workCol[i] = sampleRamp(foamR, fv, x, y, 0.07);
          }
        } else {
          let sv = 0.22 - u * 0.36 - ((y - split) / 80) * 0.16;
          if (y < split + 8.0) {
            const cascade = hash2(x, y - (t >> 1));
            if (cascade > 0.74) {
              workCol[i] = foamR[4];
              continue;
            }
          }
          if (u < -0.45 && y < botArc - 16) sv += 0.38;
          workCol[i] = sampleRamp(stoutR, sv, x, y, 0.06);
        }
      }
    }

    // 2. Smooth creamy tan foam crown ellipse
    const hwTop = pintHW(topY);
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry); y++) {
      for (let x = Math.round(cx - hwTop + 2); x <= Math.round(cx + hwTop - 2); x++) {
        const nx = (x - cx) / (hwTop - 2.4), ny = (y - topY) / (ry - 1.0);
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let fv = 0.76 - nx * 0.24 - ny * 0.14;
        if (d > 0.80) fv = ny < 0 ? 0.36 : 0.92;
        const i = y * S + x;
        workOcc[i] = 1;
        workCol[i] = sampleRamp(foamR, fv, x, y, 0.06);
      }
    }

    // 3. Crisp front glass lip highlight
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 2); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.79 && (ny >= -0.05 || d >= 0.90)) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = sampleRamp(glassR, nx < 0.25 ? 0.95 : 0.72, x, y, 0.04);
        }
      }
    }

    // 4. Sweeping vertical specular light streak running down the dark side
    const glintY = 66 + (t / N) * 58;
    for (let y = topY + 14; y <= botY - 18; y++) {
      const hw = pintHW(y);
      const lx = Math.round(cx - hw * 0.67);
      const hot = Math.max(0, 1 - Math.abs(y - glintY) / 16);
      for (let w = 0; w < 4; w++) {
        const i = y * S + lx + w;
        workCol[i] = lerpColor(workCol[i], P.white, (w === 1 || w === 2 ? 0.45 : 0.20) + hot * 0.50);
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 114 ? P.outD : y < 40 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dark_stout_beer_hi;
},
function(){
const white_wine_glass_hi = (() => {
  // 白ワイン　12fps・48コマ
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
    outD: hex("#20202a"), outM: hex("#45546e"), outL: hex("#6e90ad"),
    white: hex("#fcfeff")
  };
  const glassR = makeRamp(["#537494", "#86accb", "#b8daf2", "#e3f4ff", "#fcfeff"], 12);
  const wineR = makeRamp(["#9c8429", "#c7b144", "#e6d56f", "#f7ecaa", "#fffbe0"], 14);

  const cx = 80, topY = 20, bowlBot = 92, liqBase = 55, ry = 9.0;
  function bowlHW(y) {
    if (y < topY || y > bowlBot) return 0;
    const v = (y - topY) / (bowlBot - topY);
    if (v < 0.45) return 27.5 + Math.sin((v / 0.45) * Math.PI * 0.5) * 9.0;
    const u = (v - 0.45) / 0.55;
    return 36.5 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
  }

  const baseCol = new Uint32Array(S * S);
  const baseOcc = new Uint8Array(S * S);

  // Tall slender stem & broad circular foot
  for (let y = bowlBot - 2; y <= 136; y++) {
    for (let dx = -4; dx <= 4; dx++) {
      const i = y * S + cx + dx;
      baseOcc[i] = 1;
      baseCol[i] = sampleRamp(glassR, 0.56 - (dx / 4) * 0.38, cx + dx, y, 0.04);
    }
  }
  for (let y = 133; y <= 144; y++) {
    const v = (y - 133) / 11;
    const hw = 8.5 + Math.pow(v, 0.72) * 26.5;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const u = (x - cx) / hw;
      const i = y * S + x;
      baseOcc[i] = 1;
      baseCol[i] = sampleRamp(glassR, 0.62 - u * 0.34 - (y > 141 ? 0.24 : 0), x, y, 0.06);
    }
  }

  const hwTop = bowlHW(topY);
  for (let y = Math.round(topY - ry); y <= Math.round(topY + 2); y++) {
    for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
      const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
      const d = nx * nx + ny * ny;
      if (d <= 1.0 && ny <= 0.12) {
        const i = y * S + x;
        baseOcc[i] = 1;
        baseCol[i] = sampleRamp(glassR, d > 0.80 ? 0.88 : 0.48 - nx * 0.16, x, y, 0.05);
      }
    }
  }

  const workCol = new Uint32Array(S * S);
  const workOcc = new Uint8Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const tilt = Math.sin(p) * 6.0;
    workCol.set(baseCol);
    workOcc.set(baseOcc);

    // Graceful bowl & tilting pale golden white wine
    for (let y = topY; y <= bowlBot; y++) {
      const hw = bowlHW(y);
      if (hw < 3) continue;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const i = y * S + x;
        workOcc[i] = 1;
        if (Math.abs(u) > 0.89) {
          workCol[i] = sampleRamp(glassR, u < 0 ? 0.74 : 0.32, x, y, 0.05);
          continue;
        }
        const ly = liqBase + u * tilt;
        if (y < ly) {
          workCol[i] = sampleRamp(glassR, 0.56 - u * 0.24, x, y, 0.05);
          continue;
        }
        const depth = (y - ly) / (bowlBot - ly);
        let wv = 0.56 - u * 0.34 - depth * 0.22;
        if (u > -0.64 && u < -0.24 && depth > 0.10 && depth < 0.78) wv += 0.26;
        workCol[i] = sampleRamp(wineR, wv, x, y, 0.07);
      }
    }

    // Gently swirling wine top surface ellipse
    const hwL = bowlHW(liqBase) - 4.2;
    for (let y = Math.round(liqBase - 14); y <= Math.round(liqBase + 14); y++) {
      for (let x = Math.round(cx - hwL); x <= Math.round(cx + hwL); x++) {
        const nx = (x - cx) / hwL;
        const ny = (y - (liqBase + nx * tilt)) / 8.2;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let wv = 0.68 - nx * 0.20 - ny * 0.12;
        if (d > 0.78) wv = ny < 0 ? 0.18 : 0.94;
        workCol[y * S + x] = sampleRamp(wineR, wv, x, y, 0.06);
      }
    }

    // Crisp glass rim lip with traveling sparkling glint
    const glintX = Math.sin(p) * 0.78;
    for (let y = Math.round(topY - ry); y <= Math.round(topY + ry + 2); y++) {
      for (let x = Math.round(cx - hwTop); x <= Math.round(cx + hwTop); x++) {
        const nx = (x - cx) / hwTop, ny = (y - topY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.78 && (ny >= -0.05 || d >= 0.89)) {
          const i = y * S + x;
          workOcc[i] = 1;
          workCol[i] = Math.abs(nx - glintX) < 0.20 ? P.white : sampleRamp(glassR, nx < 0.25 ? 0.88 : 0.64, x, y, 0.04);
        }
      }
    }

    // Curved vertical left glass specular streak
    for (let y = topY + 12; y <= bowlBot - 10; y++) {
      const hw = bowlHW(y);
      if (hw < 8) continue;
      const lx = Math.round(cx - hw * 0.69);
      for (let w = 0; w < 4; w++) {
        const i = y * S + lx + w;
        workCol[i] = lerpColor(workCol[i], P.white, w === 1 || w === 2 ? 0.78 : 0.36);
      }
    }

    data.fill(0);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (workOcc[i]) data[i] = workCol[i];
        else if (workOcc[i - 1] || workOcc[i + 1] || workOcc[i - S] || workOcc[i + S]) {
          data[i] = y > 120 ? P.outD : y < 38 ? P.outL : P.outM;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return white_wine_glass_hi;
}
]);
