window.pixelBatch("3411-hi",[
function(){
const orbital_repair_pod_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const YEL = ["#5c330a","#8e510d","#c07614","#e69f1f","#f9c73c","#ffe474","#fff7c4"].map(hex);
  const STEEL = ["#1e2433","#343e54","#52607c","#7786a4","#a0b0ca","#cad5e6","#eef3fa"].map(hex);
  const GLASS = ["#0a1526","#122b4c","#205688","#3d98d4","#8ad8ff","#e4f8ff","#ffffff"].map(hex);
  const RED = ["#5c1416","#9e2422","#de4236","#ff7f6a"].map(hex);
  const RCS = ["#1278c4","#38b8f5","#98ecff","#ebfcff"].map(hex);
  const OUT_D = hex("#181426");
  const OUT_Y = hex("#381e0a");

  const bufCol = new Uint32Array(S * S);
  const bufTag = new Uint8Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c, tag = 1) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = tag;
  }
  function gset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    bufCol[y * S + x] = c;
  }
  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) {
          bufCol[i] = partCol[i];
          bufTag[i] = partTag[i];
        } else {
          const n = partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S];
          if (n) {
            bufCol[i] = n === 2 ? OUT_Y : OUT_D;
            bufTag[i] = 9;
          }
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }
  function capsule(x0, y0, x1, y1, r, ramp, tag = 1, boost = 0) {
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r - 1); y <= Math.ceil(Math.max(y0, y1) + r + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r - 1); x <= Math.ceil(Math.max(x0, x1) + r + 1); x++) {
        const u = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const px = x0 + dx * u, py = y0 + dy * u;
        if (Math.hypot(x - px, y - py) <= r) {
          const v = clamp(0.60 - (y - py) / r * 0.34 - (x - px) / r * 0.14 + boost, 0, 1);
          pset(x, y, rampC(ramp, v, x, y), tag);
        }
      }
    }
  }
  function disc(cx, cy, r, ramp, tag = 1) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (Math.hypot(dx, dy) > r) continue;
        const v = clamp(0.66 - (dx / r) * 0.25 - (dy / r) * 0.35, 0, 1);
        pset(cx + dx, cy + dy, rampC(ramp, v, cx + dx, cy + dy), tag);
      }
    }
  }

  function drawArm(sx, sy, ext, lower, oy) {
    const bShift = lower ? 0.06 : -0.10;
    const ex = sx + 14 + ext;
    const ey = sy + (lower ? 19 : -18) + oy;
    const wx = ex + 18 + ext;
    const wy = sy + (lower ? 11 : -7) + oy;
    capsule(sx, sy + oy, ex, ey, 3.8, STEEL, 1, bShift);
    capsule(sx + 1, sy + oy - 2, ex, ey - 2, 1.3, YEL, 2, bShift);
    capsule(ex, ey, wx, wy, 3.4, STEEL, 1, bShift);
    disc(ex, ey, 5.0, STEEL, 1);
    disc(ex, ey, 2.2, YEL, 2);
    disc(wx, wy, 3.6, STEEL, 1);
    const open = ext > 5 ? 5 : 2.5;
    capsule(wx + 1, wy - 1.5, wx + 10, wy - open - 4, 1.8, STEEL, 1, 0.14);
    capsule(wx + 10, wy - open - 4, wx + 14, wy - open, 1.5, STEEL, 1, 0.18);
    capsule(wx + 1, wy + 1.5, wx + 10, wy + open + 3.5, 1.8, STEEL, 1, -0.04);
    capsule(wx + 10, wy + open + 3.5, wx + 14, wy + open, 1.5, STEEL, 1, -0.08);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase) * 3.0);
    const oy = bob;
    const extTop = Math.round(Math.sin(phase * 2) * 5.5 + 4.5);
    const extBot = Math.round(Math.sin(phase * 2 + Math.PI) * 5.5 + 4.5);
    const puffTop = (t % 12) < 5;
    const puffBot = ((t + 6) % 12) < 5;

    bufCol.fill(0); bufTag.fill(0); partCol.fill(0); partTag.fill(0);

    // Subtle RCS thruster puffs
    if (puffTop) {
      for (let j = 0; j < 11; j++) {
        const px = 26 - j * 0.7, py = 49 + oy - j * 1.1;
        const hw = 1.5 + j * 0.25;
        for (let d = -Math.ceil(hw); d <= Math.ceil(hw); d++) {
          if (j > 4 && bayer(Math.round(px + d), Math.round(py)) > 0.65 - j * 0.04) continue;
          gset(px + d, py, rampC(RCS, clamp(1 - j / 11, 0, 1), px + d, py));
        }
      }
    }
    if (puffBot) {
      for (let j = 0; j < 11; j++) {
        const px = 26 - j * 0.7, py = 111 + oy + j * 1.1;
        const hw = 1.5 + j * 0.25;
        for (let d = -Math.ceil(hw); d <= Math.ceil(hw); d++) {
          if (j > 4 && bayer(Math.round(px + d), Math.round(py)) > 0.65 - j * 0.04) continue;
          gset(px + d, py, rampC(RCS, clamp(1 - j / 11, 0, 1), px + d, py));
        }
      }
    }
    // Rear hover ion glow
    for (let j = 0; j < 12; j++) {
      const x = 24 - j;
      const hw = Math.max(1, 5.5 * (1 - j / 13));
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
        const heat = (1 - j / 13) * (1 - (dy / hw) * (dy / hw) * 0.7);
        if (heat < 0.3 && bayer(x, 80 + oy + dy) > heat * 2.5) continue;
        gset(x, 80 + oy + dy, rampC(RCS, clamp(heat * 1.15, 0, 1), x, 80 + oy + dy));
      }
    }

    // Far (upper) manipulator arm
    drawArm(88, 67, extTop, false, oy);
    commit();

    // Rear thruster backpack & RCS attitude nozzles
    for (let y = 57; y <= 103; y++) {
      for (let x = 24; x <= 46; x++) {
        if (y >= 78 && y <= 82) {
          pset(x, y + oy, rampC(RED, 0.7 - (x - 24) * 0.02, x, y), 1);
          continue;
        }
        const v = 0.76 - ((y - 57) / 46) * 0.48 - (x === 24 ? 0.35 : 0);
        pset(x, y + oy, rampC(STEEL, clamp(v, 0, 1), x, y), 1);
      }
    }
    for (const [ny, lit, dir] of [[52 + oy, puffTop, -1], [108 + oy, puffBot, 1]]) {
      for (let x = 26; x <= 37; x++) {
        pset(x, ny, STEEL[dir < 0 ? 4 : 2], 1);
        pset(x, ny + dir, STEEL[2], 1);
      }
      pset(26, ny + dir * 2, lit ? RCS[3] : STEEL[0], 1);
      pset(27, ny + dir * 2, lit ? RCS[2] : STEEL[1], 1);
    }
    commit();

    // Big yellow spherical work pod cabin with smooth 3D shading & panel seams
    const cx = 69, cy = 80 + oy, R = 35;
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const d = Math.hypot(dx, dy) / R;
        if (d > 1.0) continue;
        const nx = dx / R, ny = dy / R;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const dot = nx * -0.42 + ny * -0.52 + nz * 0.74;
        if (Math.abs(dy + 20) <= 2 && Math.abs(dx) < 28) {
          pset(cx + dx, cy + dy, rampC(RED, clamp(0.32 + dot * 0.65, 0, 1), cx + dx, cy + dy), 2);
          continue;
        }
        let v = 0.24 + clamp(dot, 0, 1) * 0.76;
        if (Math.abs(dx + 16) === 0 && Math.abs(dy) < 26) v -= 0.24;
        if (Math.abs(dx + 15) === 0 && Math.abs(dy) < 26) v += 0.08;
        if (d > 0.90 && ny < 0.1 && nx < 0.2) v += 0.12;
        if (d > 0.90 && ny > 0.3) v -= 0.16;
        pset(cx + dx, cy + dy, rampC(YEL, clamp(v, 0, 1), cx + dx, cy + dy, 0.35), 2);
      }
    }

    // Large circular domed glass front viewport with riveted steel bezel
    const wx = 83, wy = 78 + oy;
    for (let dy = -21; dy <= 21; dy++) {
      for (let dx = -20; dx <= 20; dx++) {
        const d = Math.hypot(dx / 19.6, dy / 20.6);
        if (d > 1.0) continue;
        if (d >= 0.78) {
          let bv = 0.68 - (dx / 20) * 0.25 - (dy / 20) * 0.32;
          if (Math.abs(Math.atan2(dy, dx) * 4 % 1) < 0.08 && d > 0.85 && d < 0.94) bv = 0.12;
          pset(wx + dx, wy + dy, rampC(STEEL, clamp(bv, 0, 1), wx + dx, wy + dy), 1);
        } else {
          const nx = dx / 15.3, ny = dy / 16.0;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          let gv = 0.22 + (nx * -0.4 + ny * -0.5 + nz * 0.6) * 0.48;
          // Crisp curved crescent reflection on upper-left lens
          const distHl = Math.hypot(nx + 0.34, ny + 0.36);
          if (distHl < 0.34) gv += 0.42;
          if (distHl < 0.16) gv = 1.0;
          if (nx > 0.25 && ny > 0.28 && d < 0.7) gv += 0.14;
          pset(wx + dx, wy + dy, rampC(GLASS, clamp(gv, 0, 1), wx + dx, wy + dy), 1);
        }
      }
    }

    // Roof work beacon housing & blinking lens
    const bOn = (t % 12) < 6;
    for (let x = 57; x <= 68; x++) pset(x, 44 + oy, STEEL[x < 62 ? 4 : 2], 1);
    for (let dy = -4; dy <= -1; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx / 3.2, dy / 4) <= 1) {
          pset(62 + dx, 44 + oy + dy, bOn ? RCS[dx === 0 && dy === -2 ? 3 : 2] : RED[2], 1);
        }
      }
    }
    commit();

    // Near (lower) manipulator arm extending opposite to upper
    drawArm(80, 99, extBot, true, oy);
    commit();

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return orbital_repair_pod_hi;
},
function(){
const cryo_colony_ark_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const WHITE = ["#7e8ca8","#a8b7ce","#cbd6e7","#e5ebf5","#f5f8fd","#ffffff"].map(hex);
  const SILVER = ["#252c3f","#414c66","#657390","#8d9db8","#b7c6db","#dee7f3"].map(hex);
  const BLUE = ["#0d4fa8","#248ef0","#6ad0ff","#c6f2ff","#ffffff"].map(hex);
  const WARM = ["#805018","#e09e30","#ffd874","#fff5c8"].map(hex);
  const GLASS = ["#142038","#263f66","#447fb0"].map(hex);
  const OUT_D = hex("#141629");

  const bufCol = new Uint32Array(S * S);
  const bufTag = new Uint8Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = 1;
  }
  function gset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    bufCol[y * S + x] = c;
  }
  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) {
          bufCol[i] = partCol[i];
          bufTag[i] = 1;
        } else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) {
          bufCol[i] = OUT_D;
          bufTag[i] = 9;
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }
  function spokeLine(cx, cy, ex, ey, r, cRamp) {
    const dx = ex - cx, dy = ey - cy;
    const l2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(cy, ey) - r - 1); y <= Math.ceil(Math.max(cy, ey) + r + 1); y++) {
      for (let x = Math.floor(Math.min(cx, ex) - r - 1); x <= Math.ceil(Math.max(cx, ex) + r + 1); x++) {
        const u = clamp(((x - cx) * dx + (y - cy) * dy) / l2, 0, 1);
        const px = cx + dx * u, py = cy + dy * u;
        if (Math.hypot(x - px, y - py) <= r) {
          pset(x, y, rampC(cRamp, clamp(0.66 - (y - py) * 0.14, 0, 1), x, y));
        }
      }
    }
  }

  function drawRingHalf(cx, cy, rx, ry, thick, front, spinShift, isBlue) {
    if (!front) {
      // Rotating spoke struts behind spine
      for (let s = 0; s < 4; s++) {
        const a = spinShift + (s * Math.PI * 2) / 4;
        const ex = cx + Math.cos(a) * (rx - 2);
        const ey = cy + Math.sin(a) * (ry - 2);
        if (ex > cx + 1) continue;
        spokeLine(cx, cy, ex, ey, 1.8, SILVER);
      }
    }
    for (let dy = -ry - thick; dy <= ry + thick; dy++) {
      for (let dx = -rx - thick; dx <= rx + thick; dx++) {
        if (front && dx < 0) continue;
        if (!front && dx >= 0) continue;
        const dOuter = Math.hypot(dx / (rx + thick * 0.65), dy / (ry + thick));
        const dInner = Math.hypot(dx / Math.max(1, rx - thick * 0.55), dy / Math.max(1, ry - thick));
        if (dOuter > 1.0 || dInner < 1.0) continue;
        const ang = Math.atan2(dy / ry, dx / rx);
        const seg = (((ang + spinShift) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2));
        const rib = Math.abs(Math.sin(seg * 4)) < 0.12;
        const winBand = dInner > 1.16 && dOuter < 0.87 && Math.sin(seg * 8) > 0.28;
        let v = 0.72 - (dy / (ry + thick)) * 0.44 + (front ? 0.10 : -0.18);
        if (dOuter > 0.92 || dInner < 1.09) v -= 0.18;
        if (rib) {
          pset(cx + dx, cy + dy, rampC(SILVER, clamp(v * 0.75, 0, 1), cx + dx, cy + dy));
        } else if (winBand) {
          const lit = (Math.floor(seg * 4) % 2 === 0);
          if (lit) pset(cx + dx, cy + dy, isBlue ? BLUE[2] : WARM[2]);
          else pset(cx + dx, cy + dy, GLASS[0]);
        } else {
          pset(cx + dx, cy + dy, rampC(WHITE, clamp(v, 0, 1), cx + dx, cy + dy, 0.36));
        }
      }
    }
    if (front) {
      for (let s = 0; s < 4; s++) {
        const a = spinShift + (s * Math.PI * 2) / 4;
        const ex = cx + Math.cos(a) * (rx - 2);
        const ey = cy + Math.sin(a) * (ry - 2);
        if (ex < cx - 1) continue;
        spokeLine(cx, cy, ex, ey, 1.8, SILVER);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = Math.sin(phase) * 0.5 + 0.5;
    const cy = 82;

    bufCol.fill(0); bufTag.fill(0); partCol.fill(0); partTag.fill(0);

    // Pulsing blue main engine plume at rear (left end, no outline)
    const fl = 14 + Math.round(pulse * 10);
    for (let j = 0; j < fl; j++) {
      const x = 25 - j;
      if (x < 5) break;
      const frac = j / Math.max(1, fl - 1);
      const hw = Math.max(1.2, 8.2 * (1 - frac * 0.85));
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
        const ad = Math.abs(dy) / hw;
        if (ad > 1) continue;
        const heat = (1 - frac * 0.8) * (1 - ad * ad * 0.72);
        if (heat < 0.3 && bayer(x, cy + dy) > heat * 2.5) continue;
        gset(x, cy + dy, rampC(BLUE, clamp(heat * 1.15, 0, 1), x, cy + dy, 0.5));
      }
    }

    // Back halves of BOTH huge rotating white habitat rings
    drawRingHalf(69, cy, 18, 52, 9, false, phase, false);
    drawRingHalf(101, cy, 16, 40, 8, false, -phase + 0.7, true);
    commit();

    // Rear top & bottom stabilizer radiator fins
    for (let i = 0; i < 16; i++) {
      const x = 35 + i;
      const yOff = Math.round(14 + i * 0.2);
      for (let h = 0; h < 6; h++) {
        pset(x, cy - yOff - h, rampC(SILVER, 0.72 - i * 0.02 - h * 0.06, x, cy - yOff - h));
        pset(x, cy + yOff + h, rampC(SILVER, 0.42 - i * 0.02 - h * 0.04, x, cy + yOff + h));
      }
    }
    // Long slender silver central axial hull running right
    for (let x = 26; x <= 148; x++) {
      let hw = 7.5;
      if (x < 39) hw = 12 - (x - 26) * 0.35;
      else if (x >= 60 && x <= 78) hw = 9.5;
      else if (x >= 93 && x <= 109) hw = 9.0;
      else if (x > 125) hw = Math.max(0.6, 8.2 * (1 - (x - 125) / 23));
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
        const f = (dy + hw) / Math.max(1, hw * 2);
        let v = 0.90 - Math.pow(f, 1.3) * 0.68;
        if (x === 26) { pset(x, cy + dy, Math.abs(dy) < 8 ? BLUE[2] : SILVER[1]); continue; }
        if (x === 48 || x === 86 || x === 117) v -= 0.28;
        if (x >= 126 && x <= 135 && Math.abs(dy) <= 1) { pset(x, cy + dy, BLUE[2]); continue; }
        if (dy === 0 && x > 40 && x < 120 && x % 10 < 3) { pset(x, cy + dy, GLASS[0]); continue; }
        pset(x, cy + dy, rampC(SILVER, clamp(v, 0, 1), x, cy + dy, 0.35));
      }
    }
    commit();

    // Front halves of BOTH huge rotating white habitat rings
    drawRingHalf(69, cy, 18, 52, 9, true, phase, false);
    drawRingHalf(101, cy, 16, 40, 8, true, -phase + 0.7, true);
    commit();

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cryo_colony_ark_hi;
},
function(){
const cyber_sky_tram_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const SILVER = ["#252c3e","#46526e","#6f7f9e","#9fb0cb","#cdd8e8","#edf2fa","#ffffff"].map(hex);
  const WARM = ["#7a3c12","#b8601c","#ea922e","#ffc44c","#ffe488","#fff7cb"].map(hex);
  const GLASS = ["#1e3252","#345c8a","#66a4d4","#b8e4f8"].map(hex);
  const MAG = ["#0e5aa6","#20a6ec","#66e0ff","#cbf6ff","#ffffff"].map(hex);
  const OUT_D = hex("#161529");
  const OUT_M = hex("#36405a");

  const baseCol = new Uint32Array(S * S);
  const baseTag = new Uint8Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = 1;
  }
  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) {
          baseCol[i] = partCol[i];
          baseTag[i] = 1;
        } else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) {
          const topLit = !partCol[i - S] && partCol[i + S] && y < 60;
          baseCol[i] = topLit ? OUT_M : OUT_D;
          baseTag[i] = 9;
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function build() {
    // Top magnetic guide fin clamp struts
    for (const sx of [52, 108]) {
      for (let y = 49; y <= 55; y++) {
        for (let dx = -3; dx <= 3; dx++) {
          pset(sx + dx, y, rampC(SILVER, 0.72 - dx * 0.08, sx + dx, y));
        }
      }
    }
    for (let x = 46; x <= 116; x++) {
      pset(x, 45, SILVER[5]);
      pset(x, 46, SILVER[4]);
      pset(x, 47, SILVER[3]);
      pset(x, 48, SILVER[2]);
    }
    commit();

    // Streamlined panoramic glass sky tram cabin (right-facing)
    for (let y = 55; y <= 107; y++) {
      let xL = 19, xR = 145;
      if (y < 63) {
        const u = (63 - y) / 8;
        xL = Math.round(19 + u * u * 13);
        xR = Math.round(145 - u * u * 16);
      } else if (y > 99) {
        const u = (y - 99) / 8;
        xL = Math.round(19 + u * u * 12);
        xR = Math.round(145 - u * u * 14);
      }
      for (let x = xL; x <= xR; x++) {
        // Metallic roof & skirt frames
        if (y <= 62) {
          const v = 0.96 - ((y - 55) / 7) * 0.42;
          pset(x, y, rampC(SILVER, clamp(v, 0, 1), x, y));
        } else if (y >= 96) {
          const v = 0.62 - ((y - 96) / 11) * 0.48;
          if (y === 96) pset(x, y, SILVER[5]);
          else if (y === 100) pset(x, y, SILVER[0]);
          else pset(x, y, rampC(SILVER, clamp(v, 0, 1), x, y));
        } else if (x <= xL + 4 || x >= xR - 4) {
          const v = x >= xR - 4 ? 0.85 - (y - 62) * 0.01 : 0.68 - (y - 62) * 0.01;
          pset(x, y, rampC(SILVER, clamp(v, 0, 1), x, y));
        } else if (Math.abs(x - 52) <= 1 || Math.abs(x - 82) <= 1 || Math.abs(x - 112) <= 1) {
          // Slender dark glass mullions dividing 4 panoramic bays
          pset(x, y, x === 52 || x === 82 || x === 112 ? SILVER[1] : SILVER[0]);
        } else {
          // Warm interior bay base (seats, ceiling lamps) — animated shimmer applied per frame
          const bay = x < 52 ? 0 : x < 82 ? 1 : x < 112 ? 2 : 3;
          const bx = x - (bay === 0 ? 23 : bay === 1 ? 54 : bay === 2 ? 84 : 114);
          if (y >= 84 && y <= 94 && bx >= 5 && bx <= 10) {
            pset(x, y, SILVER[0]); // passenger seat silhouette
          } else if (y >= 84 && y <= 94 && bx >= 17 && bx <= 22) {
            pset(x, y, SILVER[0]);
          } else {
            const fy = (y - 63) / 33;
            let wv = 0.88 - Math.abs(fy - 0.52) * 0.72;
            if (y <= 67) wv = 0.35;
            if (y >= 90) wv = 0.32;
            // Cool diagonal sky sheen across panoramic glass panes
            const diag = (x + y * 0.85) % 30;
            if (diag > 6 && diag < 10 && y < 86) {
              pset(x, y, rampC(GLASS, y < 74 ? 0.88 : 0.58, x, y));
            } else if (diag >= 10 && diag < 13 && y < 82) {
              pset(x, y, GLASS[1]);
            } else {
              pset(x, y, rampC(WARM, clamp(wv, 0, 1), x, y, 0.38));
            }
          }
        }
      }
    }
    // Tail warm lamp & nose cyan headlight slit
    for (let y = 89; y <= 93; y++) {
      pset(19, y, WARM[y < 91 ? 5 : 3]);
      pset(143, y, MAG[y < 91 ? 4 : 2]);
      pset(144, y, MAG[3]);
    }
    commit();
  }

  build();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(phase * 2) * 2.8);
    const flow = t * 5;
    data.fill(0);

    // Flowing magnetic light band streaming backward beneath tram (no rail background)
    for (let x = 14; x <= 146; x++) {
      const k = (x + flow) % 28;
      if (k < 15) {
        const v = k < 4 ? 1.0 : k < 10 ? 0.65 : 0.32;
        data[(119 + bob) * S + x] = rampC(MAG, v, x, 119);
        if (k < 11) data[(120 + bob) * S + x] = rampC(MAG, v * 0.72, x, 120);
      }
      if (k >= 6 && k < 13) {
        data[(123 + bob) * S + x] = rampC(MAG, 0.35, x, 123);
      }
    }

    // Copy bobbed tram cabin
    for (let y = 0; y < S; y++) {
      const dy = y + bob;
      if (dy < 0 || dy >= S) continue;
      const sRow = y * S, dRow = dy * S;
      for (let x = 0; x < S; x++) {
        const col = baseCol[sRow + x];
        if (col) data[dRow + x] = col;
      }
    }

    // Animated top & bottom magnetic emitter glowing strips
    for (let x = 47; x <= 115; x++) {
      const hot = ((x + flow) % 18) < 5;
      data[(41 + bob) * S + x] = hot ? MAG[4] : MAG[2];
      data[(42 + bob) * S + x] = hot ? MAG[3] : MAG[1];
      data[(43 + bob) * S + x] = MAG[0];
      data[(44 + bob) * S + x] = SILVER[1];
    }
    for (let x = 30; x <= 134; x++) {
      const hot = ((x + flow) % 22) < 6;
      data[(108 + bob) * S + x] = SILVER[1];
      data[(109 + bob) * S + x] = hot ? MAG[4] : MAG[2];
      data[(110 + bob) * S + x] = hot ? MAG[3] : MAG[1];
    }

    // Subtle breathing warm cabin pane glow highlight inside bays
    for (let b = 0; b < 4; b++) {
      const bx0 = b === 0 ? 28 : b === 1 ? 58 : b === 2 ? 88 : 118;
      const glow = Math.sin(phase + b * 0.8) > 0.1;
      if (glow) {
        for (let dx = 0; dx < 16; dx += 2) {
          data[(65 + bob) * S + bx0 + dx] = WARM[5];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cyber_sky_tram_hi;
},
function(){
const heavy_loader_mech_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const YEL = ["#5c3408","#8e530c","#be7914","#e6a21e","#fad03c","#ffe778","#fff8ca"].map(hex);
  const STEEL = ["#1c202c","#32394a","#4f5a70","#72809b","#9aa8c2","#c6d2e4","#ecf1f9"].map(hex);
  const BEACON = ["#85360e","#df6c1c","#ffb030","#ffe87c","#ffffff"].map(hex);
  const OUT_D = hex("#181524");
  const OUT_Y = hex("#38200a");

  const bufCol = new Uint32Array(S * S);
  const bufTag = new Uint8Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c, tag = 1) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = tag;
  }
  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) {
          bufCol[i] = partCol[i];
          bufTag[i] = partTag[i];
        } else {
          const n = partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S];
          if (n) {
            bufCol[i] = n === 2 ? OUT_Y : OUT_D;
            bufTag[i] = 9;
          }
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }
  function capsule(x0, y0, x1, y1, r, ramp, tag = 1, boost = 0) {
    const dx = x1 - x0, dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r - 1); y <= Math.ceil(Math.max(y0, y1) + r + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r - 1); x <= Math.ceil(Math.max(x0, x1) + r + 1); x++) {
        const u = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1);
        const px = x0 + dx * u, py = y0 + dy * u;
        if (Math.hypot(x - px, y - py) <= r) {
          const v = clamp(0.62 - (y - py) / r * 0.36 - (x - px) / r * 0.14 + boost, 0, 1);
          pset(x, y, rampC(ramp, v, x, y), tag);
        }
      }
    }
  }
  function disc(cx, cy, r, ramp, tag = 1) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (Math.hypot(dx, dy) > r) continue;
        pset(cx + dx, cy + dy, rampC(ramp, clamp(0.66 - (dx / r) * 0.25 - (dy / r) * 0.35, 0, 1), cx + dx, cy + dy), tag);
      }
    }
  }

  function drawClawArm(sx, sy, jawOpen, front, oy) {
    const boost = front ? 0.08 : -0.14;
    const bx = sx + (front ? 27 : 31);
    const by = sy + (front ? 23 : 10) + oy;
    const wx = bx + 25;
    const wy = by - 5;
    // Heavy hydraulic boom + chrome actuator rod
    capsule(sx - 4, sy - 6 + oy, bx - 4, by - 7, 2.0, STEEL, 1, 0.20 + boost);
    capsule(sx, sy + oy, bx, by, front ? 6.2 : 5.4, YEL, 2, boost);
    capsule(bx, by, wx, wy, front ? 5.6 : 4.8, YEL, 2, boost);
    capsule(bx + 4, by - 6, wx - 4, wy - 5, 1.8, STEEL, 1, 0.20 + boost);
    // Heavy bolted elbow & wrist joint hubs
    disc(sx, sy + oy, front ? 7.2 : 6.0, STEEL, 1);
    disc(sx, sy + oy, front ? 3.2 : 2.6, YEL, 2);
    disc(bx, by, front ? 7.0 : 5.8, STEEL, 1);
    disc(bx, by, 3.0, YEL, 2);
    disc(wx, wy, 5.2, STEEL, 1);
    // Giant hydraulic pincer claws opening & closing forcefully
    const sep = 4.5 + jawOpen;
    capsule(wx + 2, wy - 2, wx + 18, wy - sep - 7, 2.8, STEEL, 1, 0.14 + boost);
    capsule(wx + 18, wy - sep - 7, wx + 29, wy - sep, 2.4, STEEL, 1, 0.18 + boost);
    capsule(wx + 2, wy + 2, wx + 18, wy + sep + 7, 2.8, STEEL, 1, -0.06 + boost);
    capsule(wx + 18, wy + sep + 7, wx + 29, wy + sep, 2.4, STEEL, 1, -0.08 + boost);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const jaw = (Math.sin(phase * 2) * 0.5 + 0.5) * 9.0;
    const oy = jaw > 5 ? 2 : 0;
    const bOn = (t % 8) < 4;

    bufCol.fill(0); bufTag.fill(0); partCol.fill(0); partTag.fill(0);

    // Back bipedal mechanical leg
    capsule(61, 90 + oy, 74, 113, 6.2, STEEL, 1, -0.16);
    capsule(74, 113, 65, 134, 5.8, STEEL, 1, -0.18);
    disc(74, 113, 6.8, STEEL, 1);
    for (let y = 132; y <= 140; y++) {
      for (let x = 55; x <= 88; x++) {
        pset(x, y, y < 135 ? STEEL[2] : y < 138 ? STEEL[1] : STEEL[0], 1);
      }
    }
    commit();

    // Far hydraulic pincer arm
    drawClawArm(76, 52, jaw, false, oy);
    commit();

    // Rear industrial counterweight powerpack & twin exhaust stacks
    for (let y = 26; y <= 44; y++) {
      for (const ex of [32, 41]) {
        pset(ex, y + oy, STEEL[4], 1);
        pset(ex + 1, y + oy, STEEL[5], 1);
        pset(ex + 2, y + oy, STEEL[2], 1);
        pset(ex + 3, y + oy, STEEL[1], 1);
      }
    }
    for (let y = 43; y <= 94; y++) {
      for (let x = 25; x <= 49; x++) {
        if (y >= 73 && y <= 81) {
          pset(x, y + oy, ((x + y) % 10) < 5 ? YEL[4] : STEEL[0], 2);
          continue;
        }
        const fy = (y - 43) / 51;
        let v = 0.80 - fy * 0.56 - (x < 30 ? 0.16 : 0);
        if (x === 37 && y > 47 && y < 70) v = 0.18;
        pset(x, y + oy, rampC(YEL, clamp(v, 0, 1), x, y), 2);
      }
    }
    commit();

    // Open empty yellow steel roll-cage mech cabin (NO pilot!)
    for (let y = 32; y <= 95; y++) {
      for (let x = 49; x <= 81; x++) {
        if (y <= 39) pset(x, y + oy, rampC(YEL, 0.90 - (y - 32) * 0.08, x, y), 2);
        else if (y >= 86) pset(x, y + oy, rampC(YEL, 0.55 - (y - 86) * 0.05, x, y), 2);
        else if (x <= 54) pset(x, y + oy, rampC(YEL, 0.72 - (y - 32) * 0.008, x, y), 2);
      }
    }
    // Empty operator seat & dark steel roll bars inside hollow cage
    capsule(57, 40 + oy, 57, 86 + oy, 2.0, STEEL, 1, -0.10);
    capsule(57, 82 + oy, 72, 82 + oy, 2.6, STEEL, 1, -0.12);
    // Angled front roll-cage bars
    capsule(77, 34 + oy, 86, 62 + oy, 2.8, YEL, 2, 0.08);
    capsule(86, 62 + oy, 77, 88 + oy, 2.8, YEL, 2, -0.04);
    capsule(54, 62 + oy, 86, 62 + oy, 1.8, STEEL, 1, -0.08);
    // Rotating yellow shoulder beacon lamp
    for (let x = 55; x <= 68; x++) pset(x, 30 + oy, STEEL[2], 1);
    for (let dy = -6; dy <= -1; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.hypot(dx / 4.2, dy / 6) <= 1) {
          const rotLit = bOn ? 0.95 - Math.hypot(dx - (t % 4) + 1.5, dy + 3) * 0.14 : 0.36 - dy * 0.04;
          pset(61 + dx, 30 + oy + dy, rampC(BEACON, clamp(rotLit, 0, 1), 61 + dx, 30 + oy + dy), 2);
        }
      }
    }
    commit();

    // Near sturdy bipedal loader leg with chrome piston & heavy armored foot
    capsule(60, 88 + oy, 41, 113, 6.8, YEL, 2, 0.04);
    capsule(41, 113, 55, 134, 6.6, YEL, 2, 0.02);
    capsule(62, 102 + oy, 49, 121, 2.0, STEEL, 1, 0.28);
    disc(52, 90 + oy, 7.6, STEEL, 1);
    disc(41, 113, 7.8, STEEL, 1);
    disc(41, 113, 3.2, YEL, 2);
    // Wide armored foot tread
    for (let y = 131; y <= 140; y++) {
      for (let x = 35; x <= 76; x++) {
        if (y <= 135) pset(x, y, rampC(YEL, 0.85 - (y - 131) * 0.14, x, y), 2);
        else pset(x, y, ((x % 7) < 2 && y > 138) ? STEEL[0] : rampC(STEEL, 0.38 - (y - 135) * 0.06, x, y), 1);
      }
    }
    commit();

    // Near foreground heavy hydraulic claw arm
    drawClawArm(63, 61, jaw, true, oy);
    commit();

    // Rotating warning light halo
    if (bOn) {
      for (let dy = -8; dy <= 2; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const d = Math.hypot(dx / 9, dy / 8);
          if (d > 0.5 && d <= 1.0 && bayer(61 + dx, 27 + oy + dy) < 0.5 - d * 0.35) {
            const idx = (27 + oy + dy) * S + 61 + dx;
            if (!bufCol[idx]) bufCol[idx] = BEACON[3];
          }
        }
      }
    }

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return heavy_loader_mech_hi;
},
function(){
const recon_hover_drone_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const MATTE = ["#11121d","#1d2030","#2d334a","#424b69","#616e92","#8c9bc0","#c2cde6"].map(hex);
  const FAN = ["#0f549e","#2298e6","#68d8ff","#c6f4ff","#ffffff"].map(hex);
  const RED = ["#5c0e1e","#a41a2e","#e62e42","#ff7c84","#ffe4e6","#ffffff"].map(hex);
  const OUT_D = hex("#0d0c18");

  const bufCol = new Uint32Array(S * S);
  const bufTag = new Uint8Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = 1;
  }
  function gset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    bufCol[y * S + x] = c;
  }
  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) {
          bufCol[i] = partCol[i];
          bufTag[i] = 1;
        } else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) {
          bufCol[i] = OUT_D;
          bufTag[i] = 9;
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function drawDuctFan(cx, cy, rx, ry, t, shift) {
    // Underside pale-blue thrust shimmer
    for (let j = 0; j < 11; j++) {
      const hw = Math.max(4, rx * (0.82 - j * 0.055));
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const ad = Math.abs(dx) / hw;
        const heat = (1 - j / 12) * (1 - ad * ad * 0.7);
        if (heat < 0.35 && bayer(cx + dx, cy + ry + 3 + j) > heat * 2.2) continue;
        gset(cx + dx, cy + ry + 3 + j, rampC(FAN, clamp(heat * 1.1, 0, 1), cx + dx, cy + ry + 3 + j));
      }
    }
    // Matte-black shrouded duct fan housing + spinning rotor blades
    for (let dy = -ry - 6; dy <= ry + 6; dy++) {
      for (let dx = -rx - 6; dx <= rx + 6; dx++) {
        const dOut = Math.hypot(dx / (rx + 5.6), dy / (ry + 5.2));
        const dIn = Math.hypot(dx / rx, dy / ry);
        if (dOut > 1.0) continue;
        if (dIn < 1.0) {
          const ang = Math.atan2(dy / ry, dx / rx) + (t / N) * Math.PI * 8 + shift;
          const blade = Math.sin(ang * 4);
          const radial = 1 - dIn * 0.35;
          let fv = 0.25 + radial * 0.30 + (blade > 0.25 ? 0.45 : blade > -0.25 ? 0.16 : -0.06);
          if (dIn < 0.25) {
            pset(cx + dx, cy + dy, rampC(MATTE, 0.55 - dy * 0.08, cx + dx, cy + dy));
          } else {
            pset(cx + dx, cy + dy, rampC(FAN, clamp(fv, 0, 1), cx + dx, cy + dy));
          }
        } else {
          let v = 0.32 - (dy / (ry + 5)) * 0.44 - (dx / (rx + 5)) * 0.14;
          if (dOut > 0.90 && dy < 0) v += 0.28;
          if (dIn < 1.12 && dy > 0) v -= 0.12;
          pset(cx + dx, cy + dy, rampC(MATTE, clamp(v, 0, 1), cx + dx, cy + dy));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const oy = Math.round(Math.sin(phase) * 3.5);
    const lookX = Math.round(Math.sin(phase) * 8.5);

    bufCol.fill(0); bufTag.fill(0); partCol.fill(0); partTag.fill(0);

    // Back center duct fan lobe
    drawDuctFan(82, 46 + oy, 19, 11, t, 0.4);
    commit();

    // Matte-black tri-lobe disc connecting arms
    for (let y = 52; y <= 84; y++) {
      const spread = (y - 52) * 3.1;
      for (let x = Math.round(82 - 24 - Math.min(24, spread)); x <= Math.round(82 + 24 + Math.min(24, spread)); x++) {
        if (Math.hypot((x - 82) / 50, (y - 72) / 22) > 1.05) continue;
        let v = 0.72 - ((y - 52) / 32) * 0.56;
        if (Math.abs(x - 82) === 15 && y > 56 && y < 80) v = 0.08;
        pset(x, y + oy, rampC(MATTE, clamp(v, 0, 1), x, y));
      }
    }
    // Slender dorsal twin antennae
    for (let y = 32; y <= 40; y++) {
      pset(68, y + oy, MATTE[y < 35 ? 5 : 3]);
      pset(96, y + oy + 2, MATTE[y < 35 ? 5 : 3]);
    }
    commit();

    // Left and right foreground shrouded duct fan lobes
    drawDuctFan(41, 76 + oy, 21, 12, t, 1.3);
    commit();
    drawDuctFan(123, 76 + oy, 21, 12, t, 2.4);
    commit();

    // Central armored stealth dome cap
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -27; dx <= 27; dx++) {
        const d = Math.hypot(dx / 26.8, dy / 15.5);
        if (d > 1.0) continue;
        const nx = dx / 27, ny = dy / 15.5;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.16 + clamp(nx * -0.35 + ny * -0.58 + nz * 0.72, 0, 1) * 0.72;
        if (d > 0.88 && ny < 0) v += 0.16;
        // Cyan status slits along dome cheek
        if (dy >= 2 && dy <= 3 && ((dx >= -18 && dx <= -13) || (dx >= 13 && dx <= 18))) {
          pset(82 + dx, 70 + oy + dy, FAN[2]);
          continue;
        }
        pset(82 + dx, 70 + oy + dy, rampC(MATTE, clamp(v, 0, 1), 82 + dx, 70 + dy));
      }
    }
    // Suspension gimbal yoke underneath dome
    for (let y = 85; y <= 92; y++) {
      for (let x = 68; x <= 96; x++) {
        pset(x, y + oy, rampC(MATTE, 0.56 - (x - 68) * 0.015 - (y - 85) * 0.04, x, y));
      }
    }
    commit();

    // Hanging red glowing optical sensor sphere panning smoothly left & right
    const sx = 82, sy = 108 + oy, R = 19;
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const d = Math.hypot(dx, dy) / R;
        if (d > 1.0) continue;
        const nx = dx / R, ny = dy / R;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = 0.14 + clamp(nx * -0.4 + ny * -0.55 + nz * 0.7, 0, 1) * 0.62;
        if (Math.abs(dy) === 13 && Math.abs(dx) < 14) v = 0.04;
        pset(sx + dx, sy + dy, rampC(MATTE, clamp(v, 0, 1), sx + dx, sy + dy));
      }
    }
    // Panning red optical camera lens eye
    const ex = sx + lookX;
    for (let dy = -10; dy <= 10; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 10.2) continue;
        if (d >= 7.6) {
          pset(ex + dx, sy + dy, rampC(MATTE, 0.72 - (dx / 10) * 0.25 - (dy / 10) * 0.3, ex + dx, sy + dy));
        } else {
          const rv = 0.96 - (d / 7.6) * 0.72;
          pset(ex + dx, sy + dy, rampC(RED, clamp(rv, 0, 1), ex + dx, sy + dy));
        }
      }
    }
    pset(ex - 2, sy - 2, RED[5]);
    pset(ex - 3, sy - 1, RED[5]);
    pset(ex - 2, sy - 1, RED[4]);
    commit();

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return recon_hover_drone_hi;
},
function(){
const hyperloop_capsule_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const SIL = ["#232c42","#42506d","#6d7f9f","#9eb1cb","#cbd7e8","#eef3fa","#ffffff"].map(hex);
  const NAVY = ["#0f1d36","#1b3660","#2c5b94"].map(hex);
  const CYAN = ["#0d60ae","#1ea4ec","#66e0ff","#cbf6ff","#ffffff"].map(hex);
  const OUT_D = hex("#14172b");
  const OUT_M = hex("#36415c");

  const baseCol = new Uint32Array(S * S);
  const baseTag = new Uint8Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = 1;
  }
  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) {
          baseCol[i] = partCol[i];
          baseTag[i] = 1;
        } else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) {
          const topLit = !partCol[i - S] && partCol[i + S] && y < 74;
          baseCol[i] = topLit ? OUT_M : OUT_D;
          baseTag[i] = 9;
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function build() {
    // Streamlined bullet-shaped silver & cyan hyperloop capsule (right-facing, NO tube)
    for (let x = 26; x <= 148; x++) {
      let yT = 59, yB = 103;
      if (x < 39) {
        const u = (39 - x) / 13;
        yT = Math.round(59 + u * u * 7);
        yB = Math.round(103 - u * u * 7);
      } else if (x > 103) {
        const u = (x - 103) / 45;
        yT = Math.round(59 + Math.pow(u, 1.55) * 26);
        yB = Math.round(103 - Math.pow(u, 2.0) * 16);
      }
      for (let y = yT; y <= yB; y++) {
        const f = (y - yT) / Math.max(1, yB - yT);
        let v = 1.0 - Math.pow(f, 1.25) * 0.78;
        if (f < 0.14) v = 1.0;
        if (f > 0.86) v -= 0.14;
        // Aerodynamic curved cyan side accent stripe
        if (y >= yB - 11 && y <= yB - 8 && x > 28 && x < 143) {
          pset(x, y, y <= yB - 10 ? CYAN[2] : CYAN[1]);
          continue;
        }
        // Subtle hull door panel seam grooves
        if ((x === 50 || x === 80 || x === 110) && y > yT + 2 && y < yB - 3) v = 0.22;
        if ((x === 51 || x === 81 || x === 111) && y > yT + 2 && y < yB - 3) v += 0.10;
        pset(x, y, rampC(SIL, clamp(v, 0, 1), x, y, 0.34));
      }
    }
    // Forward sleek cockpit windshield slit curving across bullet nose
    for (let x = 114; x <= 137; x++) {
      const yt = 65 + Math.floor((x - 114) * 0.45);
      for (let dy = 0; dy < 5; dy++) {
        const col = x < 126 ? (dy < 2 ? CYAN[4] : CYAN[2]) : (dy < 2 ? NAVY[2] : NAVY[0]);
        pset(x, yt + dy, col);
      }
    }
    // Rear flat dark thruster cap ring
    for (let y = 66; y <= 96; y++) {
      const f = (y - 66) / 30;
      pset(26, y, rampC(SIL, clamp(0.76 - f * 0.65, 0, 1), 26, y));
      pset(27, y, Math.abs(y - 81) < 10 ? CYAN[1] : SIL[1]);
    }
    commit();
  }

  build();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ox = (t % 3 === 0) ? 2 : 0;
    const oy = (t % 4 === 0) ? -2 : 0;
    const streak = t * 8;
    data.fill(0);

    // Slipstream speed lines trailing left (no outline, no tube)
    for (const [sy, len, off] of [[61, 18, 0], [81, 22, 7], [99, 16, 13]]) {
      const k = (t * 6 + off) % 24;
      const sx = 24 - Math.floor(k * 0.55);
      for (let i = 0; i < len; i++) {
        const px = sx - i;
        if (px < 6) break;
        if (i > 9 && (i & 1)) continue;
        const v = clamp(1 - i / len, 0, 1);
        data[(sy + oy) * S + px] = rampC(CYAN, v, px, sy);
      }
    }

    // Copy vibrating capsule
    for (let y = 0; y < S; y++) {
      const dy = y + oy;
      if (dy < 0 || dy >= S) continue;
      const sRow = y * S, dRow = dy * S;
      for (let x = 0; x < S; x++) {
        const col = baseCol[sRow + x];
        if (!col) continue;
        const dx = x + ox;
        if (dx >= 0 && dx < S) data[dRow + dx] = col;
      }
    }

    // Narrow glowing side ribbon with pulse zipping front-to-back!
    for (let x = 34; x <= 129; x++) {
      const yW = x <= 108 ? 78 : 78 + Math.floor((x - 108) * 0.22);
      const dist = (x + streak) % 42;
      let col = NAVY[0];
      if (dist < 5) col = CYAN[4];
      else if (dist < 12) col = CYAN[3];
      else if (dist < 20) col = CYAN[2];
      else if (dist < 26) col = CYAN[1];
      if (x === 64 || x === 94) col = SIL[0];
      for (let dy = 0; dy < 5; dy++) {
        const y = yW + dy + oy;
        const px = x + ox;
        data[y * S + px] = dy === 0 || dy === 4 ? (col === SIL[0] ? SIL[0] : NAVY[0]) : col;
      }
    }

    // Underside glowing levitation skid pulse strip
    for (let x = 44; x <= 102; x++) {
      const hot = ((x + streak) % 18) < 6;
      const py = 105 + oy;
      const px = x + ox;
      data[py * S + px] = hot ? CYAN[4] : CYAN[2];
      if (hot) data[(py + 1) * S + px] = CYAN[1];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hyperloop_capsule_hi;
},
function(){
const exo_sub_explorer_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const WHITE = ["#7a88a4","#a4b4cc","#c8d4e6","#e4ebf5","#f5f8fd","#ffffff"].map(hex);
  const ORG = ["#64220a","#a03b14","#da5e1e","#f48c32","#ffbd62","#ffebba"].map(hex);
  const BLUE = ["#0d2248","#184486","#2a78c6","#52b4ec","#a8e6ff","#ebfbff"].map(hex);
  const BEAM = ["#268ed8","#7ad8ff","#d4f8ff","#fff8c8"].map(hex);
  const TRIM = ["#22293b","#44506b","#6f7f9e"].map(hex);
  const OUT_D = hex("#161528");
  const OUT_O = hex("#38180e");

  const bufCol = new Uint32Array(S * S);
  const bufTag = new Uint8Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c, tag = 1) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = tag;
  }
  function gset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || x >= S - 3 || y < 3 || y >= S - 3) return;
    bufCol[y * S + x] = c;
  }
  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) {
          bufCol[i] = partCol[i];
          bufTag[i] = partTag[i];
        } else {
          const n = partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S];
          if (n) bufCol[i] = n === 2 ? OUT_O : OUT_D;
        }
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const oy = Math.round(Math.sin(phase) * 2.5);
    const bLen = 22 + Math.round(Math.sin(phase * 2) * 3.0);

    bufCol.fill(0); bufTag.fill(0); partCol.fill(0); partTag.fill(0);

    // Soft dithered searchlight cone shining forward right (NO water surface)
    for (let j = 0; j < bLen; j++) {
      const x = 127 + j;
      if (x >= S - 5) break;
      const frac = j / bLen;
      const hw = 2.5 + j * 0.48;
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
        const ad = Math.abs(dy) / hw;
        const lum = (1 - frac * 0.85) * (1 - ad * ad * 0.5);
        if (bayer(x, 82 + oy + dy) > lum * 0.88 + (j < 6 ? 0.35 : 0)) continue;
        gset(x, 82 + oy + dy, j < 6 ? BEAM[3] : j < 13 ? BEAM[2] : j < 19 ? BEAM[1] : BEAM[0]);
      }
    }

    // Three rotating blue propulsion rings at rear (left end)
    for (let r = 0; r < 3; r++) {
      const rx = 25 + r * 9;
      const hotPos = Math.sin(phase * 2 + r * 2.1) * 12;
      for (let dy = -16; dy <= 16; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const hot = Math.max(0, 1 - Math.abs(dy - hotPos) / 7);
          let v = 0.34 - (dy / 16) * 0.25 + hot * 0.62;
          if (Math.abs(dx) === 3) v -= 0.14;
          pset(rx + dx, 82 + oy + dy, rampC(BLUE, clamp(v, 0, 1), rx + dx, 82 + dy), 1);
        }
      }
      commit();
    }

    // Dorsal & ventral sharp blue sensor fins
    for (let y = 45; y <= 65; y++) {
      const k = (y - 45) / 20;
      const xL = Math.round(52 + (1 - k) * 9);
      const xR = Math.round(82 - (1 - k) * 13);
      for (let x = xL; x <= xR; x++) {
        const v = 0.78 - (x - xL) / Math.max(1, xR - xL) * 0.42 - k * 0.22;
        pset(x, y + oy, rampC(BLUE, clamp(v, 0, 1), x, y), 1);
      }
    }
    for (let y = 99; y <= 118; y++) {
      const k = (y - 99) / 19;
      const xL = Math.round(54 + k * 9);
      const xR = Math.round(82 - k * 12);
      for (let x = xL; x <= xR; x++) {
        const v = 0.56 - (x - xL) / Math.max(1, xR - xL) * 0.32 - k * 0.2;
        pset(x, y + oy, rampC(BLUE, clamp(v, 0, 1), x, y), 1);
      }
    }
    commit();

    // Sharp white & orange torpedo-shaped hull
    for (let x = 44; x <= 128; x++) {
      let hw;
      if (x < 63) hw = 20 - ((63 - x) / 19) * 9.5;
      else if (x <= 98) hw = 20;
      else {
        const u = (x - 98) / 30;
        hw = Math.max(1.5, 20 * Math.sqrt(Math.max(0, 1 - u * u)));
      }
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
        const f = (dy + hw) / Math.max(1, hw * 2);
        if (x === 63 || x === 86) { pset(x, 82 + oy + dy, TRIM[0], 1); continue; }
        if ((x >= 64 && x <= 85) || (x >= 48 && x <= 53)) {
          let v = 0.94 - Math.pow(f, 1.3) * 0.72;
          pset(x, 82 + oy + dy, rampC(ORG, clamp(v, 0, 1), x, 82 + dy), 2);
        } else {
          let v = 0.98 - Math.pow(f, 1.3) * 0.74;
          pset(x, 82 + oy + dy, rampC(WHITE, clamp(v, 0, 1), x, 82 + dy, 0.34), 1);
        }
      }
    }
    // Domed forward observation bubble canopy
    for (let dy = -11; dy <= 10; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx, dy) / 10.6;
        if (d > 1.0) continue;
        if (d >= 0.80) {
          pset(106 + dx, 80 + oy + dy, rampC(TRIM, 0.72 - dx * 0.04 - dy * 0.05, 106 + dx, 80 + dy), 1);
        } else {
          const nx = dx / 8.5, ny = dy / 8.5;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          let gv = 0.20 + (nx * -0.4 + ny * -0.5 + nz * 0.6) * 0.50;
          if (Math.hypot(nx + 0.35, ny + 0.35) < 0.35) gv += 0.42;
          if (Math.hypot(nx + 0.35, ny + 0.35) < 0.16) gv = 1.0;
          pset(106 + dx, 80 + oy + dy, rampC(BLUE, clamp(gv, 0, 1), 106 + dx, 80 + dy), 1);
        }
      }
    }
    // Nose searchlight lens
    for (let dy = -3; dy <= 3; dy++) {
      pset(127, 82 + oy + dy, Math.abs(dy) < 2 ? BEAM[3] : BEAM[2], 1);
      pset(126, 82 + oy + dy, BEAM[2], 1);
    }
    // Dorsal tip cyan sensor beacon
    const bOn = (t % 12) < 6;
    for (let dy = -2; dy <= 1; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2) pset(60 + dx, 43 + oy + dy, bOn ? BEAM[2] : BLUE[2], 1);
      }
    }
    // Side hydroplane diving fin stub
    for (let x = 68; x <= 90; x++) {
      for (let dy = 0; dy <= 4; dy++) {
        pset(x, 83 + oy + dy, rampC(BLUE, 0.72 - dy * 0.14 - (x > 84 ? 0.14 : 0), x, 83 + dy), 1);
      }
    }
    commit();

    // Trailing subtle wake bubbles behind rear propulsion rings
    const bShift = (t * 4) % 16;
    for (let i = 0; i < 4; i++) {
      const bx = 20 - ((bShift + i * 4) % 11);
      const by = 76 + i * 4 + oy + ((t + i) & 1);
      if (bx >= 8) {
        gset(bx, by, BEAM[2]);
        gset(bx + 1, by, BEAM[1]);
      }
    }

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return exo_sub_explorer_hi;
},
function(){
const space_elevator_car_hi = (() => {
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const SIL = ["#262e42","#45526f","#6f809f","#9eb0cb","#cbd7e8","#eef3fa","#ffffff"].map(hex);
  const WHITE = ["#7d8ca8","#a6b6ce","#cad6e7","#e4ebf5","#f5f8fd","#ffffff"].map(hex);
  const MAG = ["#0d4fa6","#2298ed","#66dfff","#ccf6ff","#ffffff"].map(hex);
  const WARM = ["#8a4e16","#e69c2c","#ffda74","#fff7c8"].map(hex);
  const GLASS = ["#121f38","#1f3b64","#3b74ac","#7ec2ec"].map(hex);
  const OUT_D = hex("#14172b");

  const bufCol = new Uint32Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = 1;
  }
  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) bufCol[i] = partCol[i];
        else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) bufCol[i] = OUT_D;
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const travel = Math.round(Math.sin(phase) * 16.0);
    const cy = 82 + travel;
    const magTop = (t % 12) < 6;
    const scroll = t % 12;

    bufCol.fill(0); partCol.fill(0); partTag.fill(0);

    // Tall vertical silver tether guide column spanning vertically through cabin center
    for (let y = 12; y <= 151; y++) {
      for (let dx = -9; dx <= 9; dx++) {
        const f = (dx + 9) / 18;
        let v = 0.88 - Math.pow(f, 1.15) * 0.68;
        if (dx === -4) v = 1.0;
        if ((y + scroll) % 12 < 2 && Math.abs(dx) < 8) v = 0.14;
        else if ((y + scroll) % 12 === 2 && Math.abs(dx) < 8) v += 0.12;
        pset(82 + dx, y, rampC(SIL, clamp(v, 0, 1), 82 + dx, y));
      }
    }
    commit();

    // Hexagonal white pressurized elevator cabin gliding smoothly along column
    for (let dy = -35; dy <= 35; dy++) {
      const ad = Math.abs(dy);
      const hw = ad <= 16 ? 38 : Math.max(15, 38 - (ad - 16) * 1.21);
      const xL = Math.round(82 - hw), xR = Math.round(82 + hw);
      for (let x = xL; x <= xR; x++) {
        const nx = (x - 82) / hw;
        const ny = dy / 35;
        let v = 0.82 - ny * 0.42 - nx * 0.18;
        if (ad >= 24 && dy < 0) v += 0.14;
        if (ad >= 24 && dy > 0) v -= 0.14;
        if (Math.abs(Math.abs(x - 82) - 24) === 0 && ad < 28) v = 0.28;
        if (ad === 16) v = 0.22;
        if (ad === 15) v += 0.10;
        pset(x, cy + dy, rampC(WHITE, clamp(v, 0, 1), x, cy + dy, 0.35));
      }
    }

    // Central reinforced dark clamp housing showing tether piercing smoothly inside!
    for (let dy = -35; dy <= 35; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        if (Math.abs(dy) <= 24 && Math.abs(dx) <= 9) {
          const f = (dx + 9) / 18;
          let v = 0.88 - Math.pow(f, 1.15) * 0.68;
          if (dx === -4) v = 1.0;
          if ((cy + dy + scroll) % 12 < 2 && Math.abs(dx) < 8) v = 0.14;
          pset(82 + dx, cy + dy, rampC(SIL, clamp(v, 0, 1), 82 + dx, cy + dy));
        } else if (Math.abs(dx) >= 10) {
          pset(82 + dx, cy + dy, rampC(SIL, dx < 0 ? 0.52 : 0.28, 82 + dx, cy + dy));
        }
      }
    }

    // Left & right panoramic pressurized cabin windows with warm glow inside
    for (const x0 of [51, 98]) {
      for (let dy = -11; dy <= 10; dy++) {
        for (let x = x0; x <= x0 + 15; x++) {
          if ((dy === -11 || dy === 10) && (x === x0 || x === x0 + 15)) continue;
          if (dy === -11 || dy === 10 || x === x0 || x === x0 + 15) {
            pset(x, cy + dy, SIL[0]);
          } else if (dy <= -2) {
            let gv = 0.32 + ((10 - (dy + 11)) / 10) * 0.45;
            if (x >= x0 + 2 && x <= x0 + 5 && dy <= -5) gv = 0.96;
            pset(x, cy + dy, rampC(GLASS, clamp(gv, 0, 1), x, cy + dy));
          } else {
            const wv = 0.82 - (dy / 10) * 0.42 - Math.abs(x - (x0 + 7.5)) * 0.03;
            pset(x, cy + dy, rampC(WARM, clamp(wv, 0, 1), x, cy + dy));
          }
        }
      }
    }

    // Upper and lower glowing blue magnetic clamp rings wrapping the guide column
    for (const [ry, lit] of [[cy - 39, magTop], [cy + 36, !magTop]]) {
      for (let dy = -3; dy <= 6; dy++) {
        for (let dx = -21; dx <= 21; dx++) {
          if (dy <= -1 || dy >= 4) {
            pset(82 + dx, ry + dy, rampC(SIL, clamp(0.76 - dy * 0.09 - dx * 0.012, 0, 1), 82 + dx, ry + dy));
          } else {
            const c = lit ? (Math.abs(dx) < 8 ? MAG[4] : Math.abs(dx) < 15 ? MAG[3] : MAG[2]) : MAG[1];
            pset(82 + dx, ry + dy, c);
          }
        }
      }
    }
    commit();

    // Subtle energy spark pulse off active clamp ring
    const actY = magTop ? cy - 45 : cy + 45;
    for (const dx of [-18, -10, 10, 18]) {
      for (let dy = -1; dy <= 1; dy++) {
        const px = 82 + dx, py = actY + dy;
        if (py >= 5 && py < S - 5 && !bufCol[py * S + px]) {
          bufCol[py * S + px] = dy === 0 ? MAG[3] : MAG[2];
        }
      }
    }

    data.set(bufCol);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return space_elevator_car_hi;
},
function(){
const holo_projector_pad_hi = (() => {
  const S = 164;
  const N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const SIL = ["#202636","#3b455e","#627190","#8f9fb9","#b9c7db","#dee6f2","#ffffff"].map(hex);
  const HOLO = ["#0b3872","#146ab8","#2caee8","#7ee0ff","#d4f8ff","#ffffff"].map(hex);
  const LAND = ["#13785c","#24b882","#64f2b8","#c8ffe6"].map(hex);
  const OUT_D = hex("#141628");

  const baseCol = new Uint32Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = 1;
  }
  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) baseCol[i] = partCol[i];
        else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) baseCol[i] = OUT_D;
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function isLand(lon, lat) {
    const l = ((lon % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    if (lat > 0.12 && lat < 0.88 && l > 0.35 && l < 1.95 && Math.sin(l * 5 + lat * 4) > -0.4) return true;
    if (lat > -0.68 && lat < 0.25 && l > 0.78 && l < 1.56) return true;
    if (lat > 0.12 && lat < 0.80 && l > 3.45 && l < 4.72) return true;
    if (lat > -0.78 && lat < 0.08 && l > 4.22 && l < 4.92) return true;
    if (lat > -0.70 && lat < -0.22 && l > 2.28 && l < 3.04) return true;
    return false;
  }

  function buildPad() {
    // Octagonal silver metallic projector base pad (3/4 oblique view)
    for (let dy = -17; dy <= 25; dy++) {
      const y = 121 + dy;
      let rx = 56;
      if (dy < -8) rx = 40 + (dy + 17) * 1.78;
      else if (dy > 11) rx = 56 - (dy - 11) * 1.55;
      rx = Math.round(rx);
      for (let dx = -rx; dx <= rx; dx++) {
        if (dy <= -8) {
          // Flat octagonal top deck with recessed circular lens emitter
          const ed = Math.hypot(dx / 29, (dy + 1) / 13);
          if (ed <= 1.0) {
            if (ed > 0.86) pset(82 + dx, y, SIL[0]);
            else pset(82 + dx, y, rampC(HOLO, clamp(1.0 - ed * 0.72, 0, 1), 82 + dx, y));
          } else {
            const v = 0.84 - (dx / rx) * 0.14 - (dy + 17) * 0.015;
            pset(82 + dx, y, rampC(SIL, clamp(v, 0, 1), 82 + dx, y));
          }
        } else if (dy <= 11) {
          let v = 0.62 - (dx / rx) * 0.36 - (dy / 11) * 0.16;
          if (Math.abs(dx) === 27) v = 0.14;
          if (dy === 3 && (Math.abs(dx) === 14 || Math.abs(dx) === 12 || dx === 0 || dx === -1)) {
            pset(82 + dx, y, HOLO[3]);
            continue;
          }
          if (dy === -7) v += 0.16;
          pset(82 + dx, y, rampC(SIL, clamp(v, 0, 1), 82 + dx, y));
        } else {
          const v = 0.32 - (dy - 11) * 0.022 - (dx / rx) * 0.16;
          pset(82 + dx, y, rampC(SIL, clamp(v, 0, 1), 82 + dx, y));
        }
      }
    }
    // 4 small emitter corner fins rising on pad rim
    for (const sgn of [-1, 1]) {
      const fx = 82 + sgn * 41;
      for (let dy = -6; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          pset(fx + dx, 108 + dy, rampC(SIL, 0.72 - dy * 0.06 - sgn * 0.12, fx + dx, 108 + dy));
        }
      }
      pset(fx - sgn * 2, 102, HOLO[4]);
      pset(fx - sgn * 2, 103, HOLO[3]);
    }
    commit();
  }

  buildPad();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rot = (t / N) * Math.PI * 2;
    const scanY = 96 - Math.floor((t / N) * 86);
    const bob = Math.round(Math.sin(rot * 2) * 2.2);

    data.set(baseCol);

    // Subtle ascending hologram projection cone (dithered cyan, no outline)
    for (let y = 84; y <= 114; y++) {
      const u = (114 - y) / 30;
      const hw = Math.round(23 + u * 16);
      for (let dx = -hw; dx <= hw; dx++) {
        const edge = Math.abs(dx) / hw;
        const density = (edge > 0.85 ? 0.55 : 0.22) * (0.45 + (1 - u) * 0.55);
        if (bayer(82 + dx, y) < density) {
          const idx = y * S + 82 + dx;
          if (!data[idx] || y < 108) data[idx] = y > 107 ? HOLO[4] : edge > 0.86 ? HOLO[3] : HOLO[1];
        }
      }
    }

    // Floating translucent rotating 3D holographic Earth globe above pad
    const gx = 82, gy = 58 + bob, R = 37;
    for (let dy = -R; dy <= R; dy++) {
      const y = gy + dy;
      for (let dx = -R; dx <= R; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > R * R) continue;
        const x = gx + dx;
        const z = Math.sqrt(Math.max(0, R * R - d2));
        const lat = Math.asin(dy / R);
        const lon = Math.atan2(dx, z) + rot;
        const land = isLand(lon, lat);
        const isScan = Math.abs(y - scanY) <= 2;
        const onGrid = (Math.abs(Math.sin(lat * 4)) < 0.08) || (Math.abs(Math.sin(lon * 4)) < 0.07);
        const onRim = d2 > (R - 3.6) * (R - 3.6);
        const keep = isScan || onRim || land || onGrid || bayer(x, y) < 0.42;
        if (!keep) continue;

        if (isScan) {
          data[y * S + x] = Math.abs(y - scanY) === 0 ? HOLO[5] : HOLO[4];
        } else if (onRim) {
          data[y * S + x] = (dx < 0 && dy < 0) ? HOLO[4] : HOLO[3];
        } else if (land) {
          const lv = 0.55 + (z / R) * 0.45 - (dy / R) * 0.2;
          data[y * S + x] = rampC(LAND, clamp(lv, 0, 1), x, y);
        } else if (onGrid) {
          data[y * S + x] = HOLO[3];
        } else {
          data[y * S + x] = rampC(HOLO, clamp(0.18 + (z / R) * 0.35, 0, 1), x, y);
        }
      }
    }

    // Crisp horizontal scan ring edge flares
    if (scanY >= gy - R && scanY <= gy + R) {
      const sHw = Math.round(Math.sqrt(Math.max(0, R * R - (scanY - gy) * (scanY - gy)))) + 5;
      for (let d = -3; d <= 3; d++) {
        data[scanY * S + gx - sHw + d] = d === 0 ? HOLO[5] : HOLO[3];
        data[scanY * S + gx + sHw + d] = d === 0 ? HOLO[5] : HOLO[3];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return holo_projector_pad_hi;
},
function(){
const cryo_sleep_pod_hi = (() => {
  const S = 164;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function bayer(x, y) { return B4[y & 3][x & 3] / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rampC(ramp, v, x, y, amt = 0.4) {
    return ramp[clamp(Math.floor(v * (ramp.length - 1) + (bayer(x, y) - 0.5) * amt + 0.5), 0, ramp.length - 1)];
  }

  const WHITE = ["#7a88a4","#a5b4cc","#c8d4e6","#e4ebf5","#f5f8fd","#ffffff"].map(hex);
  const SIL = ["#202636","#3b465f","#61708f","#8d9eb8","#b9c7db","#dee6f2"].map(hex);
  const CRYO = ["#0d1e38","#143866","#2070ba","#52beee","#a6eaff","#e6fbff","#ffffff"].map(hex);
  const ECG = ["#124d3a","#22a876","#62ffbc","#dcfff0"].map(hex);
  const OUT_D = hex("#14172b");

  const baseCol = new Uint32Array(S * S);
  const partCol = new Uint32Array(S * S);
  const partTag = new Uint8Array(S * S);

  function pset(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || x >= S - 4 || y < 4 || y >= S - 4) return;
    const i = y * S + x;
    partCol[i] = c;
    partTag[i] = 1;
  }
  function commit() {
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (partCol[i]) baseCol[i] = partCol[i];
        else if (partTag[i - 1] || partTag[i + 1] || partTag[i - S] || partTag[i + S]) baseCol[i] = OUT_D;
      }
    }
    partCol.fill(0);
    partTag.fill(0);
  }

  function build() {
    // Sleek resting pedestal base (3/4 oblique view, NO person inside)
    for (let y = 100; y <= 124; y++) {
      const hw = 57 - Math.max(0, y - 112) * 2.1;
      for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
        const x = 82 + dx;
        let v = 0.72 - ((y - 100) / 24) * 0.56 - (dx / hw) * 0.16;
        if (Math.abs(dx) === 32) v = 0.16;
        if (y === 112) v = 0.14;
        pset(x, y, rampC(SIL, clamp(v, 0, 1), x, y));
      }
    }
    commit();

    // Streamlined white & silver cryo capsule body slanted gently left-high to right-low
    for (let x = 22; x <= 143; x++) {
      const u = (x - 22) / 121;
      const midY = 76 + u * 18;
      const hw = u < 0.14 ? 29 * Math.sqrt(u / 0.14) : u > 0.86 ? 27 * Math.sqrt((1 - u) / 0.14) : 27;
      const yT = Math.round(midY - hw), yB = Math.round(midY + hw * 0.85);
      for (let y = yT; y <= yB; y++) {
        const f = (y - yT) / Math.max(1, yB - yT);
        if (x === 42 || x === 123) { pset(x, y, SIL[0]); continue; }
        if (x <= 41 || x >= 124) {
          let v = 0.86 - Math.pow(f, 1.25) * 0.64;
          pset(x, y, rampC(SIL, clamp(v, 0, 1), x, y));
        } else {
          let v = 1.0 - Math.pow(f, 1.3) * 0.66;
          if (f < 0.14) v = 1.0;
          pset(x, y, rampC(WHITE, clamp(v, 0, 1), x, y, 0.35));
        }
      }
    }

    // Side status display dark bezel housing
    for (let y = 90; y <= 105; y++) {
      for (let x = 52; x <= 90; x++) {
        const sy = y + Math.floor((x - 52) * 0.14);
        if (y === 90 || y === 105 || x === 52 || x === 90) pset(x, sy, SIL[0]);
        else pset(x, sy, CRYO[0]);
      }
    }
    // Thin cyan cooling pipe hose running along lower right flank
    for (let x = 98; x <= 119; x++) {
      const py = 104 + Math.floor((x - 98) * 0.11);
      pset(x, py - 1, CRYO[4]);
      pset(x, py, CRYO[3]);
      pset(x, py + 1, CRYO[2]);
    }
    commit();
  }

  build();

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const pulse = (t % 12) < 4;
    data.set(baseCol);

    // Diagonal slanted transparent cryo glass lid with swirling pale cold blue mist!
    for (let x = 44; x <= 121; x++) {
      const u = (x - 22) / 121;
      const midY = 76 + u * 18;
      const yT = Math.round(midY - 22), yB = Math.round(midY + 6);
      for (let y = yT; y <= yB; y++) {
        if (y === yT || y === yB) {
          data[y * S + x] = SIL[1];
          continue;
        }
        const dyRel = y - (midY - 8);
        const w1 = Math.sin((x - 44) * 0.13 + phase) * 5.0;
        const w2 = Math.cos((x - 44) * 0.09 - phase) * 4.5;
        let v = 0.12 + (dyRel > 4 ? 0.30 : 0);
        const d1 = Math.abs(dyRel - w1), d2 = Math.abs(dyRel + w2);
        if (d1 < 5.5) v += (1 - d1 / 5.5) * 0.52;
        if (d2 < 4.5) v += (1 - d2 / 4.5) * 0.34;
        // Crisp diagonal glass specular streaks across cover
        const diag = Math.floor(x + y * 1.15);
        if ((diag >= 127 && diag <= 130) || (diag >= 149 && diag <= 151)) {
          v = y < yT + 10 ? 0.96 : 0.72;
        }
        data[y * S + x] = rampC(CRYO, clamp(v, 0, 1), x, y, 0.48);
      }
    }

    // Animated rhythmic heartbeat ECG wave inside side monitor panel
    const beatX = 54 + Math.floor((t / N) * 34);
    for (let x = 54; x <= 88; x++) {
      const sy = 97 + Math.floor((x - 52) * 0.14);
      const off = (x === 66 ? -5 : x === 67 ? -4 : x === 68 ? 3 : x === 69 ? 2 : x === 70 ? -1 : 0);
      const dist = ((x - beatX) + 35) % 35;
      const py = sy + (Math.abs(x - 68) <= 3 ? off : 0);
      if (dist < 4) {
        data[py * S + x] = ECG[3];
        data[(py + 1) * S + x] = ECG[2];
      } else if (dist < 10) {
        data[py * S + x] = ECG[2];
      } else {
        data[sy * S + x] = ECG[0];
      }
    }

    // Blinking cryo status bulb on upper-left shoulder
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.1) {
          data[(64 + dy) * S + 34 + dx] = pulse ? ECG[Math.hypot(dx, dy) < 1 ? 3 : 2] : ECG[1];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cryo_sleep_pod_hi;
}
]);
