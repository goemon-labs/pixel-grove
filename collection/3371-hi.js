window.pixelBatch("3371-hi",[
function(){
const clockworkcrossbow_hi = (() => {
  // 連射の歯車弩  12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.28) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#181014"), OUT_L = hex("#462a1a");
  const WOOD = ["#31180e","#4e2816","#744224","#a46636","#cc8b52"].map(hex);
  const BRASS = ["#4f320a","#7e5212","#be8822","#f0c242","#fff09e"].map(hex);
  const STEEL = ["#2b3042","#4a526c","#7e88a8","#c2cee8","#f4f8ff"].map(hex);
  const STR = hex("#f4f8ff");

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);

  function seg(x1, y1, x2, y2, w1, w2, z, tId, ramp, shade = 0) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const maxW = Math.max(w1, w2);
    const minX = Math.max(8, Math.floor(Math.min(x1, x2) - maxW - 1));
    const maxX = Math.min(S - 9, Math.ceil(Math.max(x1, x2) + maxW + 1));
    const minY = Math.max(8, Math.floor(Math.min(y1, y2) - maxW - 1));
    const maxY = Math.min(S - 9, Math.ceil(Math.max(y1, y2) + maxW + 1));
    for (let y = minY; y <= maxY; y++) {
      const r = y * S;
      for (let x = minX; x <= maxX; x++) {
        const u = clamp(((x - x1) * dx + (y - y1) * dy) / l2, 0, 1);
        const cx = x1 + dx * u, cy = y1 + dy * u, w = w1 + (w2 - w1) * u;
        const dd2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (dd2 > w * w) continue;
        const nz = Math.sqrt(Math.max(0, 1 - dd2 / (w * w)));
        const zz = z + nz * 0.85;
        if (zz < dep[r + x]) continue;
        dep[r + x] = zz; tag[r + x] = tId;
        col[r + x] = rampC(ramp, clamp(0.32 + nz * 0.34 - (y - cy) / (w + 1) * 0.30 + shade, 0, 1), x, y, 0.26);
      }
    }
  }

  function gear(gx, gy, rOuter, teeth, ang, z, tId) {
    const r = Math.ceil(rOuter + 5);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rOuter + 3.2 || d < rOuter * 0.22) continue;
        const a = Math.atan2(dy, dx) + ang;
        const tooth = Math.sin(a * teeth) > 0.25 ? 3.0 : 0;
        if (d > rOuter + tooth) continue;
        // Cut out 4 spoke holes
        if (d > rOuter * 0.42 && d < rOuter * 0.72 && Math.abs(Math.sin(a * 2)) < 0.65) continue;
        const px = Math.round(gx + dx), py = Math.round(gy + dy);
        const i = py * S + px;
        if (z < dep[i]) continue;
        dep[i] = z; tag[i] = tId;
        col[i] = rampC(BRASS, clamp(0.58 - (dx / rOuter) * 0.20 - (dy / rOuter) * 0.30, 0, 1), px, py, 0.26);
      }
    }
    // Center steel pin
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7) {
          const i = (gy + dy) * S + (gx + dx);
          dep[i] = z + 0.4; tag[i] = tId + 1;
          col[i] = STEEL[dx < 0 && dy < 0 ? 4 : 2];
        }
      }
    }
  }

  function lineStr(x1, y1, x2, y2) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1)));
    for (let s = 0; s <= steps; s++) {
      const px = Math.round(x1 + (x2 - x1) * s / steps);
      const py = Math.round(y1 + (y2 - y1) * s / steps);
      if (px > 8 && px < S - 8 && py > 8 && py < S - 8) {
        data[py * S + px] = STR;
        if (py + 1 < S - 8 && !data[(py + 1) * S + px]) data[(py + 1) * S + px] = STEEL[2];
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const drawBack = t < 30 ? (t / 30) * 14 : Math.max(0, 14 - (t - 30) * 4.5);
    const gearAng = ph * 2;
    col.fill(0); dep.fill(-1e9); tag.fill(0); data.fill(0);

    // Curved steel front prod bow limbs facing right!
    seg(112, 76, 134, 42, 4.6, 2.8, 1.4, 1, STEEL, 0.10);
    seg(112, 86, 134, 118, 4.6, 2.8, 1.4, 1, STEEL, -0.05);
    // Brass bow tips
    seg(133, 44, 136, 38, 3.6, 2.6, 1.8, 2, BRASS);
    seg(133, 116, 136, 122, 3.6, 2.6, 1.8, 2, BRASS);

    // Dark oak wooden rifle stock & rail body
    seg(22, 108, 56, 86, 9.5, 9.2, 2.4, 3, WOOD);
    seg(20, 100, 22, 116, 6.2, 5.2, 2.5, 3, WOOD, -0.08);
    seg(20, 100, 20, 116, 3.0, 2.8, 2.8, 4, BRASS); // buttplate
    seg(54, 82, 126, 80, 9.8, 7.6, 2.6, 3, WOOD, 0.06);
    // Upper steel bolt guide rail
    seg(58, 73, 128, 73, 3.4, 2.8, 3.0, 5, STEEL, 0.14);
    // Trigger guard & lever
    seg(54, 94, 62, 104, 2.4, 2.0, 2.8, 6, BRASS);
    seg(62, 104, 72, 92, 2.4, 2.0, 2.8, 6, BRASS);
    // Brass barrel housing nose
    seg(108, 76, 128, 76, 7.2, 6.0, 3.4, 7, BRASS, 0.08);

    // Elevated rotary repeating bolt magazine drum on top!
    seg(74, 58, 104, 58, 11.5, 11.5, 3.6, 8, WOOD, 0.08);
    seg(71, 58, 73, 58, 12.2, 12.2, 3.8, 9, BRASS, 0.10);
    seg(105, 58, 107, 58, 12.2, 12.2, 3.8, 9, BRASS, 0.10);
    seg(88, 45, 92, 45, 3.0, 3.0, 4.0, 10, STEEL, 0.16); // brass sight / latch
    // Brass ammo drum mounting brackets
    seg(76, 65, 76, 76, 3.2, 3.2, 3.9, 11, BRASS);
    seg(102, 65, 102, 76, 3.2, 3.2, 3.9, 11, BRASS);

    // Side rotating clockwork brass cogwheels!
    gear(84, 88, 14, 10, gearAng, 4.4, 12);
    gear(102, 85, 8.5, 7, -gearAng * 1.4, 4.7, 14);
    gear(62, 84, 7.5, 6, gearAng * 1.6, 4.2, 16);

    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) {
          const tId = tag[i], d = dep[i];
          const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.55) ||
                         (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.55) ||
                         (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.55) ||
                         (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.55);
          data[i] = crease ? OUT_D : col[i];
        } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
          data[i] = y < 68 ? OUT_L : OUT_D;
        }
      }
    }

    // Animated pale taut bowstring pulling back along top rail and snapping forward!
    const pullX = Math.round(124 - drawBack);
    lineStr(135, 39, pullX, 74);
    lineStr(135, 121, pullX, 74);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockworkcrossbow_hi;
},
function(){
const mirroraegis_hi = (() => {
  // 魔法反射の鏡盾  12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.28) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#1a1424"), OUT_L = hex("#5a4018");
  const GOLD = ["#4d2e0b","#7e4f12","#bd8420","#eebe3e","#ffe982","#fff8c8"].map(hex);
  const MIRR = ["#5b6b8c","#7c8eb0","#a4b4d4","#cbd8ee","#e8f0fc","#ffffff"].map(hex);
  const BOW = ["#ffc0da","#fff2ba","#c0f6e0","#ced8ff"].map(hex);
  const PURE = hex("#ffffff");

  const mask = new Uint8Array(S * S); // 1=gold rim, 2=mirror face
  const base = new Uint32Array(S * S);
  const cx = 82, cy = 82;

  for (let y = 18; y <= 146; y++) {
    const k = (y - 18) / 128; // 0 top .. 1 bottom point
    let hw;
    if (k < 0.16) hw = 36 + Math.sin((k / 0.16) * Math.PI * 0.5) * 18;
    else if (k < 0.48) hw = 54 - (k - 0.16) * 20;
    else hw = 47.6 * Math.pow(clamp(1 - (k - 0.48) / 0.52, 0, 1), 0.72);
    // Scalloped upper arch dip
    const topDip = Math.abs(k) < 0.08 ? 0 : 0;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const ax = Math.abs(x - cx);
      if (ax > hw) continue;
      const borderW = 9.5;
      const rim = ax > hw - borderW || y < 27 || y > 134;
      const i = y * S + x;
      if (rim) {
        mask[i] = 1;
        const edge = (hw - ax) / borderW;
        const bevel = (ax > hw - 2.6 || y < 21) ? 0.24 : (ax < hw - 7.0 ? -0.18 : 0);
        const stud = (Math.abs(y - 34) < 3 && Math.abs(ax - 38) < 3) || (Math.abs(y - 76) < 3 && Math.abs(ax - 44) < 3);
        const v = stud ? 0.94 : clamp(0.56 - (x - cx) / 56 * 0.22 - (y - cy) / 70 * 0.22 + bevel + Math.sin(y * 0.22) * 0.04, 0, 1);
        base[i] = rampC(GOLD, v, x, y, 0.26);
      } else {
        mask[i] = 2;
        const v = clamp(0.64 - (x - cx) / 60 * 0.26 - (y - cy) / 80 * 0.22, 0, 1);
        base[i] = rampC(MIRR, v, x, y, 0.24);
      }
    }
  }
  // Ornate central crest ridge at top of shield
  for (let dy = -6; dy <= 9; dy++) {
    const hw = Math.max(0, 7 - Math.abs(dy - 1) * 0.7);
    for (let dx = -hw; dx <= hw; dx++) {
      const px = Math.round(cx + dx), py = 22 + dy;
      const i = py * S + px;
      mask[i] = 1;
      base[i] = rampC(GOLD, clamp(0.72 - dx * 0.05 - dy * 0.03, 0, 1), px, py, 0.22);
    }
  }
  // Crisp inner dark gold bezel seam between mirror & gold frame + outer selective outline
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (mask[i] === 2 && (mask[i - 1] === 1 || mask[i + 1] === 1 || mask[i - S] === 1 || mask[i + S] === 1)) {
        base[i] = GOLD[0];
      } else if (!mask[i] && (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S])) {
        base[i] = y < 56 ? OUT_L : OUT_D;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweep = -62 + (t / N) * 188;
    const flash = (t >= 20 && t <= 26);

    for (let i = 0; i < S * S; i++) {
      let c = base[i];
      if (mask[i] === 2 && c !== GOLD[0]) {
        const x = i % S, y = (i / S) | 0;
        const d = ((x - cx) + (y - cy) * 0.72) - sweep;
        if (Math.abs(d) < 18) {
          const bi = clamp(Math.floor(((d + 18) / 36) * 4), 0, 3);
          c = Math.abs(d) < 3.2 ? PURE : BOW[bi];
        }
      }
      data[i] = c;
    }

    // Brief dazzling center defense star flash!
    if (flash) {
      const len = (t >= 22 && t <= 24) ? 20 : 12;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 9) data[(cy - 6 + dy) * S + cx + dx] = PURE;
        }
      }
      for (let k = 1; k <= len; k++) {
        const c = k <= 9 ? PURE : MIRR[4];
        data[(cy - 6) * S + cx + k] = c; data[(cy - 6) * S + cx - k] = c;
        data[(cy - 6 + k) * S + cx] = c; data[(cy - 6 - k) * S + cx] = c;
        if (k <= len * 0.55) {
          data[(cy - 6 + k) * S + cx + k] = MIRR[4]; data[(cy - 6 - k) * S + cx - k] = MIRR[4];
          data[(cy - 6 + k) * S + cx - k] = MIRR[4]; data[(cy - 6 - k) * S + cx + k] = MIRR[4];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mirroraegis_hi;
},
function(){
const dragonshield_hi = (() => {
  // 竜鱗の大盾  12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.28) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#1c0c12"), OUT_L = hex("#581818");
  const CRIM = ["#400a10","#68121a","#981a22","#ce302c","#f05c40","#ffa87a","#ffe6a8"].map(hex);
  const GOLD = ["#4f2f0a","#7e4e12","#bc8220","#ecc03e","#fae278","#fff8c2"].map(hex);

  // Precompute shield centered on local buffer (cx=82, cy=82)
  const col = new Uint32Array(S * S);
  const tag = new Uint8Array(S * S); // 1=scale, 2=gold trim/horn/emblem
  const cx = 82, cy = 84;

  // Golden corner dragon horns flaring upward-left and upward-right!
  function horn(side) {
    for (let s = 0; s <= 26; s++) {
      const u = s / 26;
      const hx = cx + side * (44 + u * 16 - Math.sin(u * Math.PI) * 3);
      const hy = 34 - u * 20;
      const w = 7.2 * (1 - u * 0.78);
      for (let dy = -Math.ceil(w); dy <= Math.ceil(w); dy++) {
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
          if (dx * dx + dy * dy > w * w) continue;
          const px = Math.round(hx + dx), py = Math.round(hy + dy);
          if (px < 6 || px >= S - 6 || py < 6 || py >= S - 6) continue;
          const i = py * S + px;
          tag[i] = 2;
          col[i] = rampC(GOLD, clamp(0.66 - (dx / (w + 1)) * 0.22 - (dy / (w + 1)) * 0.28, 0, 1), px, py, 0.24);
        }
      }
    }
  }
  horn(-1); horn(1);

  for (let y = 26; y <= 144; y++) {
    const k = (y - 26) / 118;
    const hw = k < 0.14 ? 46 + (k / 0.14) * 8 : k < 0.56 ? 54 - (k - 0.14) * 10 : 49.8 * Math.pow(clamp(1 - (k - 0.56) / 0.44, 0, 1), 0.78);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const ax = Math.abs(x - cx);
      if (ax > hw) continue;
      const i = y * S + x;
      const rim = ax > hw - 9.0 || y < 35 || y > 134;
      if (rim) {
        tag[i] = 2;
        const bevel = ax > hw - 2.6 || y < 29 ? 0.24 : ax < hw - 7.0 ? -0.18 : 0;
        const rivet = (Math.abs(y - 54) < 2.6 || Math.abs(y - 84) < 2.6 || Math.abs(y - 110) < 2.6) && Math.abs(ax - (hw - 4.5)) < 2.6;
        const v = rivet ? 0.94 : clamp(0.56 - (x - cx) / 56 * 0.22 - (y - cy) / 70 * 0.24 + bevel, 0, 1);
        col[i] = rampC(GOLD, v, x, y, 0.26);
      } else {
        tag[i] = 1;
        // Overlapping crisp crimson dragon scale pattern!
        const row = Math.floor((y - 34) / 10);
        const sy = (y - 34) % 10;
        const sx = ((x - cx + 60 + (row % 2) * 7) % 14) - 7;
        const dScale = Math.hypot(sx / 7.2, (sy - 2.0) / 8.8);
        let v = dScale > 0.88 ? 0.08 : 0.48 - (sy / 10) * 0.22 - Math.abs(sx) * 0.025 + (sy < 3 ? 0.16 : 0);
        v -= (x - cx) / 90 * 0.12;
        col[i] = rampC(CRIM, clamp(v, 0, 1), x, y, 0.26);
      }
    }
  }

  // Bold sculpted golden winged dragon emblem in center!
  const emblem = [
    ".........GG.........",
    "........GGGG........",
    "..GG...GG..GG...GG..",
    ".GGGG.GGG..GGG.GGGG.",
    "GGGGGGGGGGGGGGGGGGGG",
    "GG.GGGG.GGGG.GGGG.GG",
    "G...GG..GGGG..GG...G",
    ".......GG..GG.......",
    "......GGG..GGG......",
    "......GGGGGGGG......",
    ".......GGGGGG.......",
    "........GGGG........",
    ".........GG........."
  ];
  for (let er = 0; er < emblem.length; er++) {
    for (let ec = 0; ec < emblem[er].length; ec++) {
      if (emblem[er][ec] !== "G") continue;
      for (let sy = 0; sy < 3; sy++) {
        for (let sx = 0; sx < 3; sx++) {
          const px = cx - 30 + ec * 3 + sx;
          const py = cy - 22 + er * 3 + sy;
          const i = py * S + px;
          tag[i] = 2;
          col[i] = rampC(GOLD, clamp(0.76 - er * 0.025 - (ec - 10) * 0.02, 0, 1), px, py, 0.2);
        }
      }
    }
  }

  const base = new Uint32Array(S * S);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (tag[i]) {
        const innerSeam = tag[i] === 1 && (tag[i - 1] === 2 || tag[i + 1] === 2 || tag[i - S] === 2 || tag[i + S] === 2);
        base[i] = innerSeam ? OUT_D : col[i];
      } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
        base[i] = y < 56 ? OUT_L : OUT_D;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tx = Math.round(Math.sin(ph * 2) * 3.0);
    const ty = Math.round(Math.cos(ph * 2) * 2.2);
    const sheenY = 26 + ((t / N) * 124);
    data.fill(0);

    for (let y = 2; y < S - 2; y++) {
      const dy = y + ty;
      if (dy < 2 || dy >= S - 2) continue;
      const sr = y * S, dr = dy * S;
      for (let x = 2; x < S - 2; x++) {
        let c = base[sr + x];
        if (!c) continue;
        const dx = x + tx;
        if (dx < 2 || dx >= S - 2) continue;
        if (tag[sr + x] === 1 && c !== OUT_D && Math.abs(y - sheenY) < 4.5) {
          c = Math.abs(y - sheenY) < 1.8 ? CRIM[6] : CRIM[5];
        }
        data[dr + dx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dragonshield_hi;
},
function(){
const phoenixbow_hi = (() => {
  // 不死鳥の黄金弓  12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.28) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#200c12"), OUT_L = hex("#581814");
  const CRIM = ["#4a0b14","#7e141c","#be2624","#f05c26","#ff9b34"].map(hex);
  const GOLD = ["#5a340a","#925612","#cf921c","#f6c83e","#fff294"].map(hex);
  const STR = ["#f86c1c","#ffb62c","#fff69a","#ffffff"].map(hex);

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);

  function seg(x1, y1, x2, y2, w1, w2, z, tId, ramp, shade = 0) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const maxW = Math.max(w1, w2);
    const minX = Math.max(8, Math.floor(Math.min(x1, x2) - maxW - 1));
    const maxX = Math.min(S - 9, Math.ceil(Math.max(x1, x2) + maxW + 1));
    const minY = Math.max(8, Math.floor(Math.min(y1, y2) - maxW - 1));
    const maxY = Math.min(S - 9, Math.ceil(Math.max(y1, y2) + maxW + 1));
    for (let y = minY; y <= maxY; y++) {
      const r = y * S;
      for (let x = minX; x <= maxX; x++) {
        const u = clamp(((x - x1) * dx + (y - y1) * dy) / l2, 0, 1);
        const cx = x1 + dx * u, cy = y1 + dy * u, w = w1 + (w2 - w1) * u;
        const dd2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (dd2 > w * w) continue;
        const nz = Math.sqrt(Math.max(0, 1 - dd2 / (w * w)));
        const zz = z + nz * 0.85;
        if (zz < dep[r + x]) continue;
        dep[r + x] = zz; tag[r + x] = tId;
        col[r + x] = rampC(ramp, clamp(0.32 + nz * 0.34 - (x - cx) / (w + 1) * 0.14 - (y - cy) / (w + 1) * 0.28 + shade, 0, 1), x, y, 0.26);
      }
    }
  }

  function drawLine(x1, y1, x2, y2, c0, c1) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1)));
    for (let s = 0; s <= steps; s++) {
      const px = Math.round(x1 + (x2 - x1) * s / steps);
      const py = Math.round(y1 + (y2 - y1) * s / steps);
      if (px > 8 && px < S - 8 && py > 8 && py < S - 8) {
        data[py * S + px] = c0;
        if (px + 1 < S - 8) data[py * S + px + 1] = c1;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const pull = t < 26 ? Math.sin((t / 26) * Math.PI) * 16 : 0;
    const tipPull = pull * 0.20;
    const topTip = [56 - tipPull, 22 + tipPull * 0.3];
    const botTip = [56 - tipPull, 142 - tipPull * 0.3];
    col.fill(0); dep.fill(-1e9); tag.fill(0); data.fill(0);

    // Smooth curved graceful golden phoenix recurve limbs + sweeping overlapping crimson wing plumage!
    for (const s of [-1, 1]) {
      const cy0 = 82;
      let px = 104, py = cy0;
      for (let k = 1; k <= 8; k++) {
        const u = k / 8;
        // Classic graceful recurve S-arch bending right then curving gracefully left to tip!
        const nx = 104 + Math.sin(u * Math.PI * 0.9) * 16 - Math.pow(u, 2.2) * (48 + tipPull);
        const ny = cy0 + s * (u * 60 - (s < 0 ? 0 : 0));
        const w0 = 8.4 * (1 - (k - 1) / 8 * 0.68);
        const w1 = 8.4 * (1 - u * 0.68);
        // Overlapping layered crimson-orange phoenix feather swept backward along each curve segment
        if (k >= 1 && k <= 6) {
          const flen = 18 - k * 1.4;
          seg(nx + 1, ny, nx + flen * 0.72, ny + s * (flen * 0.45 + 2), 6.2 - k * 0.5, 1.5, 1.6 + k * 0.12, 2 + k, CRIM, 0.04 + k * 0.06);
        }
        seg(px, py, nx, ny, w0, w1, 3.0, 12, GOLD, 0.10 + (1 - u) * 0.06);
        px = nx; py = ny;
      }
      // Small golden flame scroll curl at each bow tip
      seg(px, py, px - 6, py + s * 4, 2.6, 1.2, 3.4, 13, GOLD, 0.22);
    }

    // Ornate crimson leather grip & golden winged phoenix-crest riser!
    seg(104, 68, 104, 96, 6.2, 6.2, 4.0, 20, CRIM, 0.08);
    seg(100, 82, 120, 82, 8.2, 4.4, 4.4, 21, GOLD, 0.18);
    seg(120, 82, 129, 84, 2.8, 1.0, 4.5, 21, GOLD, 0.24);
    col[80 * S + 115] = STR[3]; dep[80 * S + 115] = 7; tag[80 * S + 115] = 22;

    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) {
          const tId = tag[i], d = dep[i];
          const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.55) ||
                         (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.55) ||
                         (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.55) ||
                         (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.55);
          data[i] = crease ? OUT_D : col[i];
        } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
          data[i] = y < 60 ? OUT_L : OUT_D;
        }
      }
    }

    // Glowing fiery orange energy bowstring drawing smoothly left!
    const sx = Math.round(54 - pull);
    const bright = pull > 4;
    drawLine(topTip[0], topTip[1], sx, 82, bright ? STR[3] : STR[2], STR[1]);
    drawLine(botTip[0], botTip[1], sx, 82, bright ? STR[3] : STR[2], STR[1]);

    // Two twinkling tiny ember sparks near wing feathers!
    for (let k = 0; k < 2; k++) {
      if (((t + k * 24) % 24) < 10) {
        const ex = k === 0 ? 131 : 124, ey = k === 0 ? 50 : 114;
        data[ey * S + ex] = STR[3];
        data[ey * S + ex + 1] = STR[1]; data[ey * S + ex - 1] = STR[1];
        data[(ey - 1) * S + ex] = STR[2]; data[(ey + 1) * S + ex] = STR[1];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return phoenixbow_hi;
},
function(){
const crystalstaff_hi = (() => {
  // 星晶の大杖  12fps・60コマ
  const S = 164, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.28) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#10162a"), OUT_L = hex("#2e3c68");
  const SIL = ["#353e58","#586486","#8896ba","#c2ceec","#f4f8ff"].map(hex);
  const GOLD = ["#66400e","#a26d18","#e2ae30","#f8e078"].map(hex);
  const CRYS = ["#163f80","#246ac2","#409ee8","#76cefc","#c2f2ff","#ffffff"].map(hex);
  const PURE = hex("#ffffff");

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);

  function seg(x1, y1, x2, y2, w1, w2, z, tId, ramp, shade = 0) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const maxW = Math.max(w1, w2);
    const minX = Math.max(8, Math.floor(Math.min(x1, x2) - maxW - 1));
    const maxX = Math.min(S - 9, Math.ceil(Math.max(x1, x2) + maxW + 1));
    const minY = Math.max(8, Math.floor(Math.min(y1, y2) - maxW - 1));
    const maxY = Math.min(S - 9, Math.ceil(Math.max(y1, y2) + maxW + 1));
    for (let y = minY; y <= maxY; y++) {
      const r = y * S;
      for (let x = minX; x <= maxX; x++) {
        const u = clamp(((x - x1) * dx + (y - y1) * dy) / l2, 0, 1);
        const cx = x1 + dx * u, cy = y1 + dy * u, w = w1 + (w2 - w1) * u;
        const dd2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (dd2 > w * w) continue;
        const nz = Math.sqrt(Math.max(0, 1 - dd2 / (w * w)));
        const zz = z + nz * 0.85;
        if (zz < dep[r + x]) continue;
        dep[r + x] = zz; tag[r + x] = tId;
        col[r + x] = rampC(ramp, clamp(0.32 + nz * 0.34 - (x - cx) / (w + 1) * 0.24 - (y - cy) / (w + 1) * 0.16 + shade, 0, 1), x, y, 0.26);
      }
    }
  }

  // Precompute static ornate silver staff body
  const cx = 82;
  seg(cx, 144, cx, 66, 4.2, 4.6, 2.0, 1, SIL, 0.04);
  // Gold accent bands
  seg(cx - 5, 134, cx + 5, 134, 3.0, 3.0, 2.8, 2, GOLD);
  seg(cx - 6, 102, cx + 6, 102, 3.2, 3.2, 2.8, 2, GOLD);
  seg(cx - 8, 72, cx + 8, 72, 3.8, 3.8, 3.0, 2, GOLD);
  // Pointed bottom ferrule
  seg(cx, 142, cx, 149, 4.2, 1.4, 2.2, 3, SIL, 0.12);
  // Sweeping twin silver spiral crescent cradling branches!
  for (const s of [-1, 1]) {
    seg(cx, 70, cx + s * 18, 60, 4.8, 3.8, 2.6, 4, SIL, s < 0 ? 0.14 : -0.02);
    seg(cx + s * 18, 60, cx + s * 28, 38, 3.8, 2.8, 2.8, 4, SIL, s < 0 ? 0.16 : 0.0);
    seg(cx + s * 28, 38, cx + s * 20, 20, 2.8, 1.5, 2.8, 4, SIL, 0.10);
  }
  const staffBase = new Uint32Array(S * S);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (tag[i]) {
        const tId = tag[i], d = dep[i];
        const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.5) ||
                       (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.5) ||
                       (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.5) ||
                       (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.5);
        staffBase[i] = crease ? OUT_D : col[i];
      } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
        staffBase[i] = y < 60 ? OUT_L : OUT_D;
      }
    }
  }

  function starMote(mx, my, rad) {
    if (mx < 10 || mx >= S - 10 || my < 10 || my >= S - 10) return;
    data[my * S + mx] = PURE;
    for (let k = 1; k <= rad; k++) {
      const c = k <= 2 ? PURE : CRYS[4];
      data[my * S + mx + k] = c; data[my * S + mx - k] = c;
      data[(my + k) * S + mx] = c; data[(my - k) * S + mx] = c;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const hoverY = Math.round(Math.sin(ph * 2) * 3.0);
    const spin = Math.cos(ph * 2);
    data.set(staffBase);

    // Back orbiting star mote
    const s1x = Math.round(cx + Math.cos(ph) * 38);
    const s1y = Math.round(42 + hoverY + Math.sin(ph) * 14);
    const s2x = Math.round(cx + Math.cos(ph + Math.PI) * 36);
    const s2y = Math.round(48 + hoverY + Math.sin(ph + Math.PI) * 12);
    if (Math.sin(ph) < 0) starMote(s1x, s1y, 4);
    if (Math.sin(ph + Math.PI) < 0) starMote(s2x, s2y, 3);

    // Floating multifaceted spinning cyan diamond crystal!
    const cy = 42 + hoverY;
    const rx = 16, ry = 23;
    for (let dy = -ry - 1; dy <= ry + 1; dy++) {
      for (let dx = -rx - 1; dx <= rx + 1; dx++) {
        const d = Math.abs(dx) / rx + Math.abs(dy) / ry;
        if (d > 1.06) continue;
        const px = cx + dx, py = cy + dy;
        const i = py * S + px;
        if (d > 0.96) { data[i] = OUT_D; continue; }
        const splitX = spin * 6.5;
        let v = dx < splitX ? 0.68 : 0.30;
        v += dy < 0 ? 0.16 : -0.14;
        if (Math.abs(dx - splitX) < 1.3 || Math.abs(dy) < 1.2) v += 0.24;
        if (d < 0.30) v += 0.20;
        data[i] = rampC(CRYS, clamp(v, 0, 1), px, py, 0.24);
      }
    }

    // Front orbiting star motes
    if (Math.sin(ph) >= 0) starMote(s1x, s1y, 4);
    if (Math.sin(ph + Math.PI) >= 0) starMote(s2x, s2y, 3);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crystalstaff_hi;
},
function(){
const skullstaff_hi = (() => {
  // 死霊の骸骨杖  12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.28) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#160e1c"), OUT_L = hex("#38283e");
  const WOOD = ["#261814","#3e2820","#5e3e30","#865f4c","#aa826a"].map(hex);
  const BONE = ["#787082","#a8a0b0","#d6d0d8","#f8f6f2","#ffffff"].map(hex);
  const ORB = ["#30104a","#5a1e88","#8a36c8","#c268f8","#f0b8ff","#ffffff"].map(hex);

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);

  function seg(x1, y1, x2, y2, w1, w2, z, tId, ramp, shade = 0) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const maxW = Math.max(w1, w2);
    const minX = Math.max(8, Math.floor(Math.min(x1, x2) - maxW - 1));
    const maxX = Math.min(S - 9, Math.ceil(Math.max(x1, x2) + maxW + 1));
    const minY = Math.max(8, Math.floor(Math.min(y1, y2) - maxW - 1));
    const maxY = Math.min(S - 9, Math.ceil(Math.max(y1, y2) + maxW + 1));
    for (let y = minY; y <= maxY; y++) {
      const r = y * S;
      for (let x = minX; x <= maxX; x++) {
        const u = clamp(((x - x1) * dx + (y - y1) * dy) / l2, 0, 1);
        const cx = x1 + dx * u, cy = y1 + dy * u, w = w1 + (w2 - w1) * u;
        const dd2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (dd2 > w * w) continue;
        const nz = Math.sqrt(Math.max(0, 1 - dd2 / (w * w)));
        const zz = z + nz * 0.85;
        if (zz < dep[r + x]) continue;
        dep[r + x] = zz; tag[r + x] = tId;
        col[r + x] = rampC(ramp, clamp(0.30 + nz * 0.34 - (x - cx) / (w + 1) * 0.22 - (y - cy) / (w + 1) * 0.20 + shade, 0, 1), x, y, 0.26);
      }
    }
  }

  // Static gnarled wooden staff + claw branches + bone skull
  seg(82, 146, 78, 120, 4.8, 5.2, 2.0, 1, WOOD);
  seg(78, 120, 88, 96, 5.2, 5.0, 2.0, 1, WOOD);
  seg(88, 96, 80, 68, 5.0, 6.2, 2.1, 1, WOOD);
  // Clawed gnarled cradling wooden horns holding skull & orb
  seg(78, 70, 56, 50, 5.0, 3.0, 2.5, 2, WOOD, -0.04);
  seg(56, 50, 60, 28, 3.0, 1.4, 2.5, 2, WOOD, 0.06);
  seg(84, 70, 108, 48, 5.0, 3.0, 2.5, 2, WOOD, 0.02);
  seg(108, 48, 104, 26, 3.0, 1.4, 2.5, 2, WOOD, 0.08);
  // Sculpted white bone skull!
  seg(82, 58, 82, 62, 13.5, 13.0, 3.6, 3, BONE, 0.08);
  seg(82, 66, 82, 72, 9.2, 7.6, 3.8, 3, BONE, 0.04);
  // Deep dark eye sockets & nasal hole & teeth lines on skull
  for (const s of [-1, 1]) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 10) {
          col[(59 + dy) * S + (82 + s * 6 + dx)] = OUT_D;
          dep[(59 + dy) * S + (82 + s * 6 + dx)] = 6; tag[(59 + dy) * S + (82 + s * 6 + dx)] = 4;
        }
      }
    }
  }
  col[64 * S + 81] = OUT_D; col[64 * S + 83] = OUT_D; col[65 * S + 82] = OUT_D;
  for (let dx = -5; dx <= 5; dx += 3) {
    col[71 * S + 82 + dx] = OUT_D; col[72 * S + 82 + dx] = OUT_D;
  }

  const base = new Uint32Array(S * S);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (tag[i]) {
        const tId = tag[i], d = dep[i];
        const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.55) ||
                       (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.55) ||
                       (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.55) ||
                       (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.55);
        base[i] = crease ? OUT_D : col[i];
      } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
        base[i] = y < 58 ? OUT_L : OUT_D;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bright = Math.sin(ph * 4) > 0.2;
    data.set(base);

    // Thin dark purple necrotic smoke tendrils curling upward from orb!
    for (let k = 0; k < 2; k++) {
      const bx = k === 0 ? 69 : 95;
      for (let s = 0; s <= 24; s++) {
        const u = s / 24;
        const sx = Math.round(bx + Math.sin(ph * 2 - u * 4.5 + k * 2.1) * (2.5 + u * 6.0));
        const sy = Math.round(44 - u * 28);
        const r = Math.max(1, Math.round((1 - u) * 3.8));
        for (let dx = -r; dx <= r; dx++) {
          const px = sx + dx;
          if (px > 10 && px < S - 10 && sy > 10 && sy < S - 10 && !data[sy * S + px]) {
            data[sy * S + px] = Math.abs(dx) < r * 0.5 ? ORB[1] : ORB[0];
          }
        }
      }
    }

    // Glowing floating violet orb cradled above skull!
    const oy = Math.round(35 + Math.sin(ph * 2) * 1.8);
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 12.2) continue;
        const px = 82 + dx, py = oy + dy;
        if (d > 10.8) { data[py * S + px] = OUT_D; continue; }
        const v = clamp(0.75 - d * 0.055 - dx * 0.015 - dy * 0.02 + (bright ? 0.14 : 0), 0, 1);
        data[py * S + px] = rampC(ORB, v, px, py, 0.24);
      }
    }
    data[(oy - 4) * S + 78] = ORB[5]; data[(oy - 4) * S + 79] = ORB[5];
    data[(oy - 3) * S + 78] = ORB[4];

    // Flickering violet ghost-fire eyes inside skull sockets!
    for (const s of [-1, 1]) {
      const ex = 82 + s * 6, ey = 59;
      data[ey * S + ex] = bright ? ORB[5] : ORB[3];
      data[(ey - 1) * S + ex] = ORB[3];
      data[ey * S + ex + 1] = bright ? ORB[4] : ORB[2];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return skullstaff_hi;
},
function(){
const dragonhelm_hi = (() => {
  // 竜角の兜  12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.28) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#120c16"), OUT_L = hex("#382840");
  const OBS = ["#191624","#262238","#3a3452","#585078","#7f76a6"].map(hex);
  const CRIM = ["#4a0d16","#801824","#be2634","#f44e48","#ffa898"].map(hex);
  const GOLD = ["#5a360c","#8e5a14","#ca8e20","#f8cc44","#fff4a8","#ffffff"].map(hex);

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);
  const hornU = new Int16Array(S * S);
  hornU.fill(-1);

  function insidePoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }

  function horn(bx, by, side, z) {
    for (let s = 0; s <= 34; s++) {
      const u = s / 34;
      const hx = bx + side * (u * 38 + Math.sin(u * Math.PI * 0.9) * 8);
      const hy = by - u * 54 + Math.sin(u * Math.PI * 0.7) * 6;
      const w = 9.5 * Math.pow(1 - u, 0.76) + 1.0;
      const r = Math.ceil(w) + 1;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy > w * w) continue;
          const px = Math.round(hx + dx), py = Math.round(hy + dy);
          if (px < 8 || px >= S - 8 || py < 8 || py >= S - 8) continue;
          const i = py * S + px;
          const zz = z + u * 0.25 + Math.sqrt(Math.max(0, 1 - (dx * dx + dy * dy) / (w * w))) * 0.8;
          if (zz < dep[i]) continue;
          dep[i] = zz; tag[i] = side < 0 ? 1 : 2;
          hornU[i] = Math.round(u * 28);
          const ridge = Math.sin(u * 20) * 0.12;
          col[i] = rampC(GOLD, clamp(0.46 + ridge - (dx / (w + 1)) * 0.18 - (dy / (w + 1)) * 0.28, 0, 1), px, py, 0.24);
        }
      }
    }
  }

  // Far right sweeping golden dragon horn
  horn(102, 72, 1, 1.5);

  // Sharp jagged crimson central fin crest along crown!
  for (let x = 44; x <= 98; x++) {
    const u = (x - 44) / 54;
    const topY = Math.round(48 - Math.sin(u * Math.PI) * 26);
    for (let y = topY; y <= 58; y++) {
      const i = y * S + x;
      dep[i] = 2.6; tag[i] = 5;
      col[i] = rampC(CRIM, clamp(0.68 - (y - topY) * 0.025, 0, 1), x, y, 0.22);
    }
  }

  // Angular sculpted obsidian dragon knight full-helm dome + pointed snout visor facing 3/4 right!
  const helmPts = [[52,128],[46,96],[50,62],[68,42],[94,42],[114,58],[118,86],[122,114],[106,134],[78,138]];
  for (let y = 38; y <= 142; y++) {
    for (let x = 42; x <= 128; x++) {
      if (!insidePoly(x, y, helmPts)) continue;
      const dx = x - 84, dy = y - 88;
      const nx = dx / 38, ny = dy / 48;
      const nz = Math.sqrt(Math.max(0.08, 1 - Math.min(0.92, nx * nx * 0.8 + ny * ny * 0.6)));
      const i = y * S + x;
      dep[i] = 3.2 + nz * 1.8; tag[i] = 3;
      const isBevelEdge = !insidePoly(x - 3, y, helmPts) || !insidePoly(x, y - 3, helmPts);
      const isTrim = (Math.abs(dx - 16) < 3.6 && y > 44 && y < 78) || (y > 88 && y < 94 && dx > -16) || (y > 125 && y < 133);
      const isVisor = (y >= 78 && y <= 87 && dx > -8 && dx < 33);
      const isSlit = (y >= 86 && y <= 122 && Math.abs(dx - 19) < 3.2);
      if (isVisor || isSlit) {
        col[i] = OUT_D; tag[i] = 4;
      } else if (isTrim) {
        col[i] = rampC(CRIM, clamp(0.46 + nz * 0.34, 0, 1), x, y, 0.24);
      } else {
        col[i] = rampC(OBS, clamp(0.24 + nz * 0.42 - nx * 0.20 - ny * 0.22 + (isBevelEdge ? 0.16 : 0), 0, 1), x, y, 0.26);
      }
    }
  }
  // Sharp angular cheek plate & brow ridge highlight
  for (let x = 72; x <= 116; x++) {
    const i = 77 * S + x;
    if (tag[i] === 3) col[i] = CRIM[3];
    const i2 = 76 * S + x;
    if (tag[i2] === 3) col[i2] = OBS[4];
  }

  // Near left mighty sweeping golden dragon horn!
  horn(66, 74, -1, 5.5);

  const base = new Uint32Array(S * S);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (tag[i]) {
        const tId = tag[i], d = dep[i];
        const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.55) ||
                       (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.55) ||
                       (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.55) ||
                       (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.55);
        base[i] = crease ? OUT_D : col[i];
      } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
        base[i] = y < 56 ? OUT_L : OUT_D;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheenU = t < 28 ? 3 + Math.floor((t / 28) * 25) : -99;
    const eyeGlow = Math.sin(ph * 4) > 0.1;

    for (let i = 0; i < S * S; i++) {
      let c = base[i];
      if (hornU[i] >= 0 && c !== OUT_D && Math.abs(hornU[i] - sheenU) <= 1) {
        c = hornU[i] === sheenU ? GOLD[5] : GOLD[4];
      }
      data[i] = c;
    }
    const ey = 82;
    for (const ex of [88, 107]) {
      for (let dx = -3; dx <= 3; dx++) {
        data[ey * S + ex + dx] = eyeGlow ? (Math.abs(dx) < 2 ? CRIM[4] : CRIM[3]) : CRIM[2];
        data[(ey + 1) * S + ex + dx] = eyeGlow ? CRIM[3] : CRIM[1];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dragonhelm_hi;
},
function(){
const valkyriearmor_hi = (() => {
  // 白銀の聖乙女鎧  12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.28) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#1a1a30"), OUT_L = hex("#4c5878");
  const SIL = ["#586484","#8492b4","#b4c0de","#dfe8f8","#ffffff"].map(hex);
  const GOLD = ["#66420e","#a4701c","#e2ae30","#f8e078"].map(hex);
  const SAPPH = ["#102c78","#1d4ec4","#368ae8","#82d4ff","#ffffff"].map(hex);

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);

  function seg(x1, y1, x2, y2, w1, w2, z, tId, ramp, shade = 0) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const maxW = Math.max(w1, w2);
    const minX = Math.max(8, Math.floor(Math.min(x1, x2) - maxW - 1));
    const maxX = Math.min(S - 9, Math.ceil(Math.max(x1, x2) + maxW + 1));
    const minY = Math.max(8, Math.floor(Math.min(y1, y2) - maxW - 1));
    const maxY = Math.min(S - 9, Math.ceil(Math.max(y1, y2) + maxW + 1));
    for (let y = minY; y <= maxY; y++) {
      const r = y * S;
      for (let x = minX; x <= maxX; x++) {
        const u = clamp(((x - x1) * dx + (y - y1) * dy) / l2, 0, 1);
        const cx = x1 + dx * u, cy = y1 + dy * u, w = w1 + (w2 - w1) * u;
        const dd2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (dd2 > w * w) continue;
        const nz = Math.sqrt(Math.max(0, 1 - dd2 / (w * w)));
        const zz = z + nz * 0.85;
        if (zz < dep[r + x]) continue;
        dep[r + x] = zz; tag[r + x] = tId;
        col[r + x] = rampC(ramp, clamp(0.42 + nz * 0.34 - (x - cx) / (w + 1) * 0.14 - (y - cy) / (w + 1) * 0.24 + shade, 0, 1), x, y, 0.24);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wingLift = Math.sin(ph * 2) * 4.5;
    const gemPulse = Math.sin(ph * 4) > 0.35;
    const glint = (t % 24) < 6;
    const cx = 82;
    col.fill(0); dep.fill(-1e9); tag.fill(0); data.fill(0);

    // Fluttering white angel-wing shoulder pauldrons!
    for (const s of [-1, 1]) {
      const lift = wingLift;
      seg(cx + s * 28, 56, cx + s * 62, 34 - lift, 8.5, 3.0, 2.2, s < 0 ? 1 : 2, SIL, glint ? 0.22 : 0.12);
      seg(cx + s * 26, 62, cx + s * 56, 48 - lift * 0.7, 7.5, 2.6, 2.0, s < 0 ? 1 : 2, SIL, 0.08);
      seg(cx + s * 24, 68, cx + s * 46, 62 - lift * 0.4, 6.2, 2.2, 1.8, s < 0 ? 1 : 2, SIL, 0.04);
      // Gold shoulder trim cap
      seg(cx + s * 24, 52, cx + s * 36, 62, 6.8, 5.2, 3.6, 3, GOLD, 0.10);
    }

    // Front-facing pure white-silver sculpted cuirass breastplate & gold filigree waist!
    for (let y = 38; y <= 138; y++) {
      const k = (y - 38) / 100;
      const hw = k < 0.16 ? 26 + (k / 0.16) * 8 : k < 0.56 ? 34 - (k - 0.16) * 26 : 23.6 + (k - 0.56) * 32;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const ax = Math.abs(x - cx);
        // Neckline dip at top center
        if (y < 49 && ax < 14 - (y - 38) * 0.9) continue;
        // Center split at bottom tassets
        if (y > 122 && ax < (y - 122) * 0.6) continue;
        const i = y * S + x;
        const nx = (x - cx) / hw;
        const nz = Math.sqrt(Math.max(0.05, 1 - nx * nx));
        dep[i] = 3.0 + nz * 1.6; tag[i] = 4;
        const isGold = ax > hw - 3.6 || (y >= 92 && y <= 98) || (y >= 131) || (Math.abs(ax - 0.5) < 1.6 && y > 68 && y < 120);
        if (isGold) {
          col[i] = rampC(GOLD, clamp(0.62 - nx * 0.18 - (y - 82) * 0.004, 0, 1), x, y, 0.24);
        } else {
          col[i] = rampC(SIL, clamp(0.46 + nz * 0.34 - nx * 0.18 - (k - 0.3) * 0.20, 0, 1), x, y, 0.26);
        }
      }
    }

    // Center sapphire sternum gem framed in gold!
    const gy = 69;
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.abs(dx) / 8.5 + Math.abs(dy) / 10.5;
        if (d > 1.0) continue;
        const i = (gy + dy) * S + cx + dx;
        dep[i] = 5.6; tag[i] = 5;
        if (d > 0.72) col[i] = rampC(GOLD, 0.62 - dx * 0.03 - dy * 0.03, cx + dx, gy + dy, 0.2);
        else {
          let v = gemPulse ? 0.78 : 0.48;
          v += (dx < 0 ? 0.16 : -0.12) + (dy < 0 ? 0.14 : -0.12);
          col[i] = rampC(SAPPH, clamp(v, 0, 1), cx + dx, gy + dy, 0.22);
        }
      }
    }

    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) {
          const tId = tag[i], d = dep[i];
          const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.55) ||
                         (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.55) ||
                         (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.55) ||
                         (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.55);
          data[i] = crease ? OUT_D : col[i];
        } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
          data[i] = y < 56 ? OUT_L : OUT_D;
        }
      }
    }

    if (gemPulse) {
      data[(gy - 2) * S + cx - 1] = SAPPH[4];
      data[(gy - 2) * S + cx] = SAPPH[4]; data[(gy - 2) * S + cx - 2] = SAPPH[3];
      data[(gy - 3) * S + cx - 1] = SAPPH[3]; data[(gy - 1) * S + cx - 1] = SAPPH[3];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return valkyriearmor_hi;
},
function(){
const phoenixcloak_hi = (() => {
  // 不死鳥の羽マント  12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.28) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#220c12"), OUT_L = hex("#581814");
  const PLUME = ["#540c16","#8a1620","#bc2222","#e04222","#f67c20","#fcb82e","#ffea82","#fffff0"].map(hex);
  const GOLD = ["#5a340a","#8e5812","#ca901e","#f8ce44","#fff4a2"].map(hex);

  const tag = new Uint8Array(S * S);
  const col = new Uint32Array(S * S);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    tag.fill(0); col.fill(0); data.fill(0);

    // Sweeping dramatic feathered cloak billowing right-down!
    for (let y = 26; y <= 142; y++) {
      const k = (y - 26) / 116;
      const wave = Math.sin(ph * 2 - k * 4.4) * (2.5 + k * 10.5);
      const xL = 56 - k * 24 + wave * 0.45;
      const xR = 104 + k * 28 + wave;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        if (x < 10 || x >= S - 10) continue;
        const u = (x - xL) / Math.max(1, xR - xL);
        // Sculpted layered overlapping feather tips at lower hem!
        const row = Math.floor(k * 7);
        const fTip = Math.sin(u * Math.PI * 9 + row * 1.4);
        if (k > 0.84 && k > 0.85 + fTip * 0.14) continue;
        const i = y * S + x;
        tag[i] = 1;
        // Overlapping scalloped plumage edge darkening
        const rowFrac = (k * 7) - Math.floor(k * 7);
        const sc = Math.sin(u * Math.PI * 9 + row * 1.4) * 0.5 + 0.5;
        const edgeShade = (rowFrac > 0.78 && sc < 0.35) ? -0.16 : 0;
        const grad = k * 0.82 + (sc * 0.12) + edgeShade + (u < 0.25 ? 0.08 : u > 0.78 ? -0.10 : 0);
        col[i] = rampC(PLUME, clamp(grad, 0, 1), x, y, 0.30);
      }
    }

    // Ornate golden double-wing collar clasp at top!
    for (let dy = -12; dy <= 14; dy++) {
      const w = dy < 0 ? 32 + dy * 0.8 : 30 - dy * 1.2;
      for (let dx = -w; dx <= w; dx++) {
        if (dy > 4 && Math.abs(dx) < 8) continue;
        const px = Math.round(78 + dx), py = 30 + dy;
        if (px < 10 || px >= S - 10 || py < 10 || py >= S - 10) continue;
        const i = py * S + px;
        tag[i] = 2;
        col[i] = rampC(GOLD, clamp(0.66 - (dx / 32) * 0.22 - (dy / 14) * 0.22, 0, 1), px, py, 0.24);
      }
    }
    // Center ruby jewel on clasp
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 10) {
          col[(28 + dy) * S + 78 + dx] = PLUME[dy < 0 ? 3 : 1];
        }
      }
    }

    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) {
          const innerSeam = tag[i] === 1 && (tag[i - 1] === 2 || tag[i + 1] === 2 || tag[i - S] === 2 || tag[i + S] === 2);
          data[i] = innerSeam ? OUT_D : col[i];
        } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
          data[i] = y < 56 ? OUT_L : OUT_D;
        }
      }
    }

    // Golden spark embers twinkling near feathered hem!
    for (let k = 0; k < 3; k++) {
      if (((t + k * 16) % 24) < 9) {
        const sx = 54 + k * 34 + Math.round(Math.sin(ph * 2) * 6);
        const sy = 136 - k * 3;
        if (sx > 12 && sx < S - 12 && sy > 12 && sy < S - 12) {
          data[sy * S + sx] = PLUME[7];
          data[sy * S + sx + 1] = GOLD[3]; data[sy * S + sx - 1] = GOLD[3];
          data[(sy - 1) * S + sx] = GOLD[3]; data[(sy + 1) * S + sx] = GOLD[3];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return phoenixcloak_hi;
},
function(){
const grapplegauntlet_hi = (() => {
  // 鎖鉤付きの籠手  12fps・48コマ
  const S = 164, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const hex = h => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const B4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rampC = (r, v, x, y, a = 0.28) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#16121c"), OUT_L = hex("#3a3c52");
  const STEEL = ["#262b3c","#424a64","#6c7698","#a6b2d2","#e6eeff","#ffffff"].map(hex);
  const BRASS = ["#52330a","#865514","#c68e22","#f8cc48","#fff4a2"].map(hex);
  const LEATH = ["#2f1810","#522b1c","#78422b"].map(hex);

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);

  function seg(x1, y1, x2, y2, w1, w2, z, tId, ramp, shade = 0) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const maxW = Math.max(w1, w2);
    const minX = Math.max(8, Math.floor(Math.min(x1, x2) - maxW - 1));
    const maxX = Math.min(S - 9, Math.ceil(Math.max(x1, x2) + maxW + 1));
    const minY = Math.max(8, Math.floor(Math.min(y1, y2) - maxW - 1));
    const maxY = Math.min(S - 9, Math.ceil(Math.max(y1, y2) + maxW + 1));
    for (let y = minY; y <= maxY; y++) {
      const r = y * S;
      for (let x = minX; x <= maxX; x++) {
        const u = clamp(((x - x1) * dx + (y - y1) * dy) / l2, 0, 1);
        const cx = x1 + dx * u, cy = y1 + dy * u, w = w1 + (w2 - w1) * u;
        const dd2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (dd2 > w * w) continue;
        const nz = Math.sqrt(Math.max(0, 1 - dd2 / (w * w)));
        const zz = z + nz * 0.85;
        if (zz < dep[r + x]) continue;
        dep[r + x] = zz; tag[r + x] = tId;
        col[r + x] = rampC(ramp, clamp(0.32 + nz * 0.34 - (y - cy) / (w + 1) * 0.30 + shade, 0, 1), x, y, 0.26);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let ext = 0;
    if (t >= 6 && t < 12) ext = (t - 6) / 6;
    else if (t >= 12 && t < 20) ext = 1;
    else if (t >= 20 && t < 34) ext = 1 - (t - 20) / 14;
    const brassFlash = (t >= 10 && t <= 16);
    col.fill(0); dep.fill(-1e9); tag.fill(0); data.fill(0);

    // Extending chain links & 3-prong silver grappling hook shooting right!
    const hookX = Math.round(98 + ext * 34);
    const links = Math.max(1, Math.floor((hookX - 78) / 8));
    for (let k = 0; k < links; k++) {
      const lx = 78 + k * 8;
      seg(lx, 62, lx + 5, 62, 2.5, 2.5, 2.6, 1, STEEL, k % 2 === 0 ? 0.14 : -0.10);
    }
    seg(hookX - 6, 62, hookX + 11, 62, 4.0, 1.8, 3.8, 2, STEEL, 0.14);
    seg(hookX, 58, hookX + 12, 47, 3.0, 1.2, 3.9, 2, STEEL, 0.20);
    seg(hookX, 66, hookX + 12, 77, 3.0, 1.2, 3.9, 2, STEEL, 0.04);

    // Leather wrist cuff
    seg(26, 92, 34, 92, 18.5, 18.5, 2.4, 3, LEATH);
    // Sleek heavy dark-steel forearm gauntlet bracer!
    seg(34, 92, 78, 92, 19.5, 17.5, 3.2, 4, STEEL, 0.04);
    // Slim brass trim reinforcement bands (vertical stripes so steel stays dominant!)
    for (let y = 73; y <= 111; y++) {
      for (const bx of [37, 38, 39, 40, 72, 73, 74, 75]) {
        const i = y * S + bx;
        if (tag[i] === 4) col[i] = rampC(BRASS, clamp(0.62 - (y - 92) * 0.015 + (brassFlash ? 0.24 : 0), 0, 1), bx, y, 0.2);
      }
    }

    // Articulated armored finger plates & knuckles
    seg(80, 82, 102, 84, 7.8, 5.8, 3.6, 6, STEEL, 0.14);
    seg(80, 95, 106, 96, 7.6, 5.6, 3.7, 7, STEEL, 0.06);
    seg(80, 107, 98, 109, 6.6, 4.8, 3.6, 8, STEEL, -0.04);
    seg(62, 107, 86, 114, 6.8, 5.2, 3.8, 9, STEEL, 0.02);

    // Mounted brass winch launcher housing on top of forearm!
    seg(44, 66, 84, 66, 9.2, 8.8, 4.2, 10, BRASS, brassFlash ? 0.28 : 0.08);
    seg(48, 66, 78, 66, 6.2, 6.2, 4.6, 11, STEEL, 0.14);
    seg(82, 62, 95, 62, 5.6, 5.0, 4.8, 12, BRASS, brassFlash ? 0.30 : 0.10);

    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) {
          const tId = tag[i], d = dep[i];
          const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.55) ||
                         (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.55) ||
                         (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.55) ||
                         (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.55);
          data[i] = crease ? OUT_D : col[i];
        } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
          data[i] = y < 60 ? OUT_L : OUT_D;
        }
      }
    }

    if (brassFlash) {
      data[58 * S + 84] = STEEL[5]; data[58 * S + 85] = BRASS[4]; data[58 * S + 83] = BRASS[4];
      data[57 * S + 84] = BRASS[4]; data[59 * S + 84] = BRASS[4];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return grapplegauntlet_hi;
}
]);
