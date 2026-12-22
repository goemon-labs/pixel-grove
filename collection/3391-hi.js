window.pixelBatch("3391-hi",[
function(){
const dungeonlever_hi = (() => {
  // 迷宮の仕掛けスイッチ  12fps・48コマ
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
  const hash2 = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const rampC = (r, v, x, y, a = 0.28) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#161620"), OUT_L = hex("#3e4252");
  const STONE = ["#242632","#383c4a","#5e6272","#8a90a0","#b8bece"].map(hex);
  const MOSS = ["#1a3e22","#285c30","#42863a","#76ba58","#a8e07c"].map(hex);
  const RED = ["#520c16","#7a1420","#d62a36","#ff7476","#fffffa"].map(hex);
  const GRN = ["#0e3e22","#166236","#2eba5c","#7ef498","#fffffa"].map(hex);
  const SOCK = hex("#1e1f2a");

  const base = new Uint32Array(S * S);

  // Thick beveled ancient dungeon stone slab (x=22..142, y=38..126)
  for (let y = 38; y <= 126; y++) {
    for (let x = 22; x <= 142; x++) {
      // Chamfered corners
      const dx = Math.max(0, 32 - x, x - 132);
      const dy = Math.max(0, 48 - y, y - 116);
      if (dx + dy > 10) continue;
      const i = y * S + x;
      const rim = x < 30 || x > 134 || y < 46 || y > 118 || (dx + dy > 5);
      const n = (hash2(x >> 1, y >> 1) - 0.5) * 0.14;
      let v = rim ? (y < 76 && x < 110 ? 0.80 : 0.34) : 0.54 + n - (x - 82) / 140 * 0.18 - (y - 82) / 100 * 0.16;
      // Subtle engraved crack line across slab
      if (!rim && Math.abs(y - 60 - Math.sin(x * 0.25) * 2) < 1 && x > 68 && x < 92) v -= 0.30;
      base[i] = rampC(STONE, clamp(v, 0, 1), x, y, 0.28);
    }
  }
  // Lush moss tufts creeping over upper-left, top-right, & lower-right corners!
  const mossBlobs = [[34,42,18,11],[48,40,12,8],[132,44,14,10],[126,120,16,9],[114,123,10,7],[30,118,10,7]];
  for (const [mx, my, rx, ry] of mossBlobs) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const px = mx + dx, py = my + dy;
        const d = Math.hypot(dx / rx, dy / ry) + (hash2(px, py) - 0.5) * 0.35;
        if (d > 0.95) continue;
        const i = py * S + px;
        if (!base[i]) continue;
        base[i] = rampC(MOSS, clamp(0.68 - d * 0.42 - dy * 0.02, 0, 1), px, py, 0.30);
      }
    }
  }
  // Recessed circular sockets for red (left) & green (right) switch gems
  for (const sx of [56, 108]) {
    for (let dy = -26; dy <= 26; dy++) {
      for (let dx = -26; dx <= 26; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 26) continue;
        const i = (82 + dy) * S + sx + dx;
        base[i] = d > 22 ? (dy < 0 ? STONE[0] : STONE[3]) : SOCK;
      }
    }
  }
  const out = new Uint32Array(base);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = y < 56 ? OUT_L : OUT_D;
    }
  }
  base.set(out);

  function gem(cx, cy, ramp, amt) {
    const r = Math.round(16 + amt * 3.5);
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 1) continue;
        const px = cx + dx, py = cy + dy;
        const i = py * S + px;
        if (d > r) { data[i] = OUT_D; continue; }
        const v = clamp(0.36 + amt * 0.34 - (dx / r) * 0.24 - (dy / r) * 0.26 - (d / r) * 0.14, 0, 1);
        data[i] = rampC(ramp, v, px, py, 0.22);
      }
    }
    if (amt > 0.35) {
      for (let dy = -3; dy <= 0; dy++) {
        for (let dx = -4; dx <= -1; dx++) {
          if (dx * dx + dy * dy <= 9) data[(cy - 5 + dy) * S + cx - 3 + dx] = ramp[4];
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sw = (t >= 8 && t < 30) ? Math.sin(((t - 8) / 22) * Math.PI) : 0;
    data.set(base);

    gem(56, Math.round(80 + sw * 5), RED, 1 - sw);
    gem(108, Math.round(85 - sw * 6), GRN, sw);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dungeonlever_hi;
},
function(){
const trapwarning_hi = (() => {
  // 罠感知の警告印  12fps・48コマ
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
  const rampC = (r, v, x, y, a = 0.24) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#1c0c12"), OUT_L = hex("#58181e");
  const RED = ["#520c14","#7e141e","#c4222c","#f84e48","#ffc6bc"].map(hex);
  const VOID = hex("#26101a");
  const FANG = ["#68728c","#929cb6","#d6e0f2","#ffffff"].map(hex);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const pulse = (t >= 2 && t <= 7) || (t >= 16 && t <= 21);
    const R = 63 + (pulse ? 3 : 0);
    const bite = (t >= 10 && t < 18) ? Math.sin(((t - 10) / 8) * Math.PI) : 0;
    const shift = Math.round(bite * 13);
    const cx = 82, cy = 82;
    data.fill(0);

    // Vivid crimson beveled diamond warning frame + dark trap interior
    for (let y = cy - R - 2; y <= cy + R + 2; y++) {
      for (let x = cx - R - 2; x <= cx + R + 2; x++) {
        const md = Math.abs(x - cx) + Math.abs(y - cy);
        if (md > R + 2) continue;
        const i = y * S + x;
        if (md > R) { data[i] = y < 56 ? OUT_L : OUT_D; continue; }
        if (md > R - 13) {
          const v = clamp((pulse ? 0.80 : 0.56) - (x - cx) / R * 0.18 - (y - cy) / R * 0.24, 0, 1);
          data[i] = rampC(RED, v, x, y, 0.22);
        } else if (md > R - 15) {
          data[i] = OUT_D;
        } else {
          data[i] = VOID;
        }
      }
    }

    // Three top & three bottom sharp metallic fangs snapping shut inside diamond!
    const fXs = [cx - 21, cx, cx + 21];
    for (let k = 0; k < 3; k++) {
      const fx = fXs[k];
      const fH = k === 1 ? 26 : 19;
      // Top fangs pointing down
      for (let dy = 0; dy <= fH; dy++) {
        const hw = (1 - dy / fH) * 9.0;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const px = fx + dx, py = 46 + shift + dy;
          if (Math.abs(px - cx) + Math.abs(py - cy) >= R - 15) continue;
          data[py * S + px] = dx < -1 ? FANG[3] : dx > 2 ? FANG[0] : FANG[2];
        }
      }
      // Bottom fangs pointing up
      for (let dy = 0; dy <= fH; dy++) {
        const hw = (1 - dy / fH) * 9.0;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const px = fx + dx, py = 118 - shift - dy;
          if (Math.abs(px - cx) + Math.abs(py - cy) >= R - 15) continue;
          data[py * S + px] = dx < -1 ? FANG[3] : dx > 2 ? FANG[0] : FANG[2];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return trapwarning_hi;
},
function(){
const lockpickicon_hi = (() => {
  // 鍵開け操作印  12fps・48コマ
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
  const rampC = (r, v, x, y, a = 0.24) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#181216"), OUT_L = hex("#583a14");
  const BRASS = ["#4f320a","#764a12","#c28a22","#f4c442","#fff094"].map(hex);
  const HOLE = hex("#18121c");
  const PICK = ["#404860","#626c8a","#acb8d6","#eaf2ff","#ffffff"].map(hex);

  const base = new Uint32Array(S * S);
  const holeMask = new Uint8Array(S * S);
  const cx = 82, cy = 82, R = 58;

  for (let y = cy - R; y <= cy + R; y++) {
    for (let x = cx - R; x <= cx + R; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R) continue;
      const i = y * S + x;
      const groove = d > R - 9 && d < R - 7;
      const v = groove ? 0.14 : clamp(0.60 - (dx / R) * 0.24 - (dy / R) * 0.30 + (d > R - 3 ? -0.20 : 0.08), 0, 1);
      base[i] = rampC(BRASS, v, x, y, 0.24);
      // Keyhole recess (upper circle + lower trapezoid slot)
      const inCircle = Math.hypot(dx, dy + 12) <= 15.5;
      const inSlot = dy >= 0 && dy <= 34 && Math.abs(dx) <= 7.0 + (dy / 34) * 5.8;
      if (inCircle || inSlot) { holeMask[i] = 1; base[i] = HOLE; }
    }
  }
  // Tiny engraved decorative rivets around brass lockplate
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI * 0.5 + Math.PI * 0.25;
    const rx = Math.round(cx + Math.cos(a) * 44), ry = Math.round(cy + Math.sin(a) * 44);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 9) base[(ry + dy) * S + rx + dx] = (dx < 0 && dy < 0) ? BRASS[4] : BRASS[1];
      }
    }
  }
  const out = new Uint32Array(base);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = y < 56 ? OUT_L : OUT_D;
    }
  }
  base.set(out);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let ang = 0, flash = false;
    if (t < 18) ang = Math.sin((t / 18) * Math.PI * 2) * 0.42;
    else if (t < 28) { ang = 0; flash = (t >= 20 && t <= 26); }
    else ang = Math.sin(((t - 28) / 20) * Math.PI * 2) * 0.36;

    for (let i = 0; i < S * S; i++) {
      data[i] = (flash && holeMask[i]) ? PICK[4] : base[i];
    }

    // Thin silver lockpick needle probing inside keyhole!
    const px0 = cx, py0 = 86;
    const len = 62;
    const sx = px0 + Math.sin(ang) * len;
    const sy = py0 + Math.cos(ang) * len;
    const steps = Math.ceil(len * 1.4);
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = Math.round(px0 + (sx - px0) * u);
      const y = Math.round(py0 + (sy - py0) * u);
      const hw = u > 0.72 ? 4 : 2;
      for (let d = -hw - 1; d <= hw + 1; d++) {
        const xx = x + d;
        if (xx < 6 || xx >= S - 6 || y < 6 || y >= S - 6) continue;
        if (Math.abs(d) > hw) data[y * S + xx] = OUT_D;
        else data[y * S + xx] = d < 0 ? PICK[3] : d === 0 ? PICK[2] : PICK[1];
      }
    }

    // Unlock white star burst!
    if (flash) {
      const sl = (t >= 22 && t <= 24) ? 14 : 9;
      for (let k = 1; k <= sl; k++) {
        const c = k <= 6 ? PICK[4] : BRASS[4];
        data[70 * S + cx + k] = c; data[70 * S + cx - k] = c;
        data[(70 + k) * S + cx] = c; data[(70 - k) * S + cx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lockpickicon_hi;
},
function(){
const taunticon_hi = (() => {
  // 挑発ヘイト印  12fps・48コマ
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
  const rampC = (r, v, x, y, a = 0.24) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#1c0a10"), OUT_L = hex("#58141c");
  const RED = ["#520814","#760e1c","#c21c2c","#f8423e","#ffa490"].map(hex);
  const GOLD = hex("#ffe044"), PURE = hex("#fffff0");

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const tp = t % 24;
    const lunge = Math.pow(Math.sin((tp / 24) * Math.PI), 0.7) * 11;
    const glare = (tp >= 8 && tp <= 15);
    const cx = 82, cy = 82;
    data.fill(0);

    // Central crimson anger-eye circular emblem!
    for (let dy = -34; dy <= 34; dy++) {
      for (let dx = -34; dx <= 34; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 34) continue;
        const i = (cy + dy) * S + cx + dx;
        if (d > 31.5) data[i] = OUT_D;
        else if (d > 26) data[i] = rampC(RED, clamp(0.60 - dx / 40 * 0.2 - dy / 40 * 0.2, 0, 1), cx + dx, cy + dy, 0.22);
        else data[i] = rampC(RED, clamp(0.28 + (1 - d / 26) * 0.28 + (glare ? 0.14 : 0), 0, 1), cx + dx, cy + dy, 0.22);
      }
    }
    // Fierce angry glowing yellow-gold slanted iris & vertical slit inside emblem!
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -22; dx <= 22; dx++) {
        const lim = 11.5 * Math.max(0, 1 - (dx / 21) * (dx / 21));
        if (Math.abs(dy) > lim) continue;
        const px = cx + dx, py = cy + dy;
        const dIris = Math.hypot(dx, dy);
        if (Math.abs(dx) < 2.2 && Math.abs(dy) < lim * 0.85) data[py * S + px] = glare ? PURE : OUT_D;
        else if (dIris < 9.5) data[py * S + px] = glare ? PURE : GOLD;
        else data[py * S + px] = RED[3];
      }
    }

    // FOUR bold diagonal crimson arrows lunging inward from the 4 corners! (occ ~78%)
    const distBase = 68 - lunge;
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const dxN = -sx * Math.SQRT1_2, dyN = -sy * Math.SQRT1_2;
        const pxN = -dyN, pyN = dxN;
        const tipX = cx + sx * (distBase - 22) * Math.SQRT1_2;
        const tipY = cy + sy * (distBase - 22) * Math.SQRT1_2;
        for (let k = 0; k <= 38; k++) {
          const hw = k < 15 ? k * 0.72 + 1.2 : 4.8;
          const ax = tipX - dxN * k, ay = tipY - dyN * k;
          for (let w = -Math.ceil(hw); w <= Math.ceil(hw); w++) {
            const px = Math.round(ax + pxN * w), py = Math.round(ay + pyN * w);
            if (px < 8 || px >= S - 8 || py < 8 || py >= S - 8) continue;
            const i = py * S + px;
            data[i] = Math.abs(w) >= hw - 1.2 ? OUT_D : (w < 0 ? (glare ? RED[4] : RED[3]) : RED[2]);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return taunticon_hi;
},
function(){
const aggroeye_hi = (() => {
  // 索敵アラート目印  12fps・48コマ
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
  const rampC = (r, v, x, y, a = 0.24) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#1c0c12"), OUT_L = hex("#581e2c");
  const LID = ["#241a2b","#362a3e","#62526e","#8e7d9a"].map(hex);
  const YEL = ["#8a540e","#c27a12","#f8c62c","#fff080","#fffffa"].map(hex);
  const RED = ["#520812","#8a121c","#d6262e","#fc5c4a","#ffc2a8"].map(hex);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const alert = (t >= 10 && t < 30);
    const open = t < 8 ? 0.45 : t < 11 ? 0.45 + ((t - 8) / 3) * 0.55 : t < 30 ? 1.0 : Math.max(0.45, 1.0 - (t - 30) / 8 * 0.55);
    const pupilR = alert ? 7.5 : 13.0;
    const cx = 82, cy = 82;
    data.fill(0);

    const rx = 56, ry = 36 * open;
    // Heavy plum-slate armored eyelids surrounding almond eye!
    for (let dy = -48; dy <= 48; dy++) {
      for (let dx = -64; dx <= 64; dx++) {
        const lidLim = (ry + 11) * Math.max(0, 1 - (dx / (rx + 8)) * (dx / (rx + 8)));
        const openLim = ry * Math.max(0, 1 - (dx / rx) * (dx / rx));
        if (Math.abs(dy) > lidLim) continue;
        const i = (cy + dy) * S + cx + dx;
        if (Math.abs(dy) > openLim) {
          data[i] = Math.abs(dy) > lidLim - 2.2 ? OUT_D : rampC(LID, clamp(0.45 - dy / 40 * 0.25, 0, 1), cx + dx, cy + dy, 0.22);
        } else {
          // Glowing sclera turning alert crimson!
          const dP = Math.hypot(dx, dy);
          if (dP <= pupilR) {
            data[i] = (dP < pupilR * 0.4 && dx < 0 && dy < 0) ? YEL[4] : OUT_D;
          } else {
            const ramp = alert ? RED : YEL;
            const v = clamp(0.86 - Math.abs(dy) / Math.max(openLim, 1) * 0.34 - (dx / rx) * 0.14, 0, 1);
            data[i] = rampC(ramp, v, cx + dx, cy + dy, 0.22);
          }
          // Specular white highlight dot
          if (Math.hypot(dx + 8, dy + 6) < 4.0) data[i] = YEL[4];
        }
      }
    }

    // Four short sharp crimson alert rays bursting outward during alert!
    if (alert) {
      const burst = Math.sin(((t - 10) / 20) * Math.PI);
      const r0 = 44 + Math.round(burst * 4), r1 = r0 + 18;
      for (const ang of [-2.4, -0.74, 0.74, 2.4]) {
        const ca = Math.cos(ang), sa = Math.sin(ang);
        for (let r = r0; r <= r1; r++) {
          const px = Math.round(cx + ca * r * 1.15), py = Math.round(cy + sa * r);
          if (px > 8 && px < S - 8 && py > 8 && py < S - 8) {
            data[py * S + px] = RED[3];
            data[py * S + px + 1] = RED[2];
            data[(py + 1) * S + px] = RED[2];
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return aggroeye_hi;
},
function(){
const charmstatus_hi = (() => {
  // 魅了状態  12fps・48コマ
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
  const rampC = (r, v, x, y, a = 0.24) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#240e1c"), OUT_L = hex("#682246");
  const RING = ["#5c1638","#8a2456","#e25e98","#ffa8ce","#ffdcf0"].map(hex);
  const BG = hex("#361228");
  const HEART = ["#600a2b","#921242","#e42a6c","#ff78a8","#ffe0f0"].map(hex);
  const STAR = hex("#fff492"), PURE = hex("#ffffff");

  const base = new Uint32Array(S * S);
  const cx = 82, cy = 82, R = 60;
  for (let y = cy - R; y <= cy + R; y++) {
    for (let x = cx - R; x <= cx + R; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R) continue;
      const i = y * S + x;
      if (d > R - 11) base[i] = rampC(RING, clamp(0.60 - (dx / R) * 0.22 - (dy / R) * 0.30, 0, 1), x, y, 0.22);
      else if (d > R - 13) base[i] = OUT_D;
      else base[i] = BG;
    }
  }
  const out = new Uint32Array(base);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = y < 58 ? OUT_L : OUT_D;
    }
  }
  base.set(out);

  function star(sx, sy, big) {
    const len = big ? 9 : 5;
    data[sy * S + sx] = PURE;
    for (let k = 1; k <= len; k++) {
      const c = k <= len * 0.45 ? PURE : STAR;
      data[sy * S + sx + k] = c; data[sy * S + sx - k] = c;
      data[(sy + k) * S + sx] = c; data[(sy - k) * S + sx] = c;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const hx = 82 + Math.round(Math.sin(ph * 2) * 4.5);
    const hy = 86 - Math.round(Math.sin(ph * 2) * 5.2);
    const leftBig = (t % 24) < 12;
    data.set(base);

    // Crisp plump glossy magenta-pink heart swaying gently diagonally!
    const hBuf = new Uint8Array(S * S);
    for (let dy = -26; dy <= 28; dy++) {
      for (let dx = -30; dx <= 30; dx++) {
        // Two plump upper circles + smooth lower wedge
        const inL = Math.hypot(dx + 12.5, dy + 8) <= 14.5;
        const inR = Math.hypot(dx - 12.5, dy + 8) <= 14.5;
        const inBot = dy >= -6 && Math.abs(dx) <= Math.max(0, 26.8 * Math.pow(clamp(1 - (dy + 6) / 33, 0, 1), 0.92));
        if (inL || inR || inBot) hBuf[(hy + dy) * S + hx + dx] = 1;
      }
    }
    for (let y = hy - 28; y <= hy + 30; y++) {
      for (let x = hx - 32; x <= hx + 32; x++) {
        const i = y * S + x;
        if (!hBuf[i]) continue;
        const edge = !hBuf[i - 1] || !hBuf[i + 1] || !hBuf[i - S] || !hBuf[i + S];
        if (edge) { data[i] = OUT_D; continue; }
        const nx = (x - hx) / 26, ny = (y - hy) / 26;
        data[i] = rampC(HEART, clamp(0.62 - nx * 0.24 - ny * 0.26, 0, 1), x, y, 0.20);
      }
    }
    // Glossy white crescent shine on upper-left lobe
    for (let dy = -13; dy <= -6; dy++) {
      for (let dx = -17; dx <= -10; dx++) {
        if ((dx + 13.5) * (dx + 13.5) / 11 + (dy + 9.5) * (dy + 9.5) / 11 <= 1) {
          data[(hy + dy) * S + hx + dx] = HEART[4];
        }
      }
    }

    // Two twinkling stars alternating!
    star(cx - 28, cy + 16, leftBig);
    star(cx + 28, cy - 22, !leftBig);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return charmstatus_hi;
},
function(){
const petrifystatus_hi = (() => {
  // 石化状態  12fps・48コマ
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
  const hash2 = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const rampC = (r, v, x, y, a = 0.28) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#12141a"), OUT_L = hex("#3a3e4c");
  const STONE = ["#242832","#383c48","#545966","#7e828e","#b0b4c0","#e0e4ee","#ffffff"].map(hex);

  const base = new Uint32Array(S * S);
  for (let y = 26; y <= 136; y++) {
    for (let x = 26; x <= 136; x++) {
      // Chamfered heavy square stone block with chipped corner notch on bottom-right!
      const cd = Math.max(0, 38 - x, x - 124) + Math.max(0, 38 - y, y - 124);
      if (cd > 14) continue;
      if (x > 106 && y > 106 && (x - 106) + (y - 106) > 18) continue;
      const i = y * S + x;
      const rim = x < 34 || x > 128 || y < 34 || y > 128 || cd > 8;
      const n = (hash2(x >> 3, y >> 3) - 0.5) * 0.16 + (hash2(x >> 2, y >> 2) - 0.5) * 0.08;
      const v = rim ? (y < 76 && x < 100 ? 0.72 : 0.26) : 0.44 + n - (x - 82) / 140 * 0.16 - (y - 82) / 140 * 0.14;
      base[i] = rampC(STONE, clamp(v, 0, 1), x, y, 0.28);
    }
  }
  const out = new Uint32Array(base);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = y < 56 ? OUT_L : OUT_D;
    }
  }
  base.set(out);

  const crackPts = [[64,132],[74,114],[66,94],[84,78],[76,58],[94,38]];
  function drawCrackLine(p1, p2, bright) {
    const steps = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1])));
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(p1[0] + (p2[0] - p1[0]) * s / steps);
      const y = Math.round(p1[1] + (p2[1] - p1[1]) * s / steps);
      data[y * S + x] = OUT_D;
      data[y * S + x + 1] = bright ? STONE[6] : STONE[5];
      data[y * S + x - 1] = STONE[0];
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    let segs = 5, bright = false, chipDrop = 0;
    if (t < 8) segs = 1;
    else if (t < 20) { segs = 1 + Math.floor(((t - 8) / 12) * 5); bright = (t >= 14 && t <= 22); }
    else if (t < 34) { segs = 5; chipDrop = Math.round(((t - 20) / 14) * 14); }
    else segs = 5;

    data.set(base);
    for (let k = 0; k < Math.min(segs, crackPts.length - 1); k++) {
      drawCrackLine(crackPts[k], crackPts[k + 1], bright);
    }
    if (segs >= 3) drawCrackLine([84, 78], [104, 88], bright);

    // Chipped small angular stone piece dropping slightly bottom-right & resetting!
    const cx = 122, cy = 122 + chipDrop;
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > 9) continue;
        const px = cx + dx, py = cy + dy;
        if (px < 10 || px >= S - 10 || py < 10 || py >= S - 10) continue;
        const i = py * S + px;
        data[i] = Math.abs(dx) + Math.abs(dy) >= 8 ? OUT_D : rampC(STONE, clamp(0.62 - dx * 0.04 - dy * 0.04, 0, 1), px, py, 0.2);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return petrifystatus_hi;
},
function(){
const weakpoint_hi = (() => {
  // 弱点露出マーカー  12fps・48コマ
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
  const rampC = (r, v, x, y, a = 0.22) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#1c0e14"), OUT_L = hex("#583814");
  const GOLD = ["#5a340a","#865212","#d69e22","#fcd648","#fff8ae"].map(hex);
  const RUBY = ["#4c0814","#76101e","#ce1c30","#ff484e","#ffd4d6","#ffffff"].map(hex);

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const squeeze = Math.round((Math.sin((t / N) * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5) * 14);
    const blink = (t >= 10 && t <= 15) || (t >= 22 && t <= 27);
    const cx = 82, cy = 82;
    data.fill(0);

    // Four gleaming golden corner-bracket reticles squeezing inward & back out! (occ ~79%)
    const dist = 64 - squeeze;
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const bx = cx + sx * dist;
        const by = cy + sy * dist;
        for (let k = 0; k <= 30; k++) {
          for (let w = 0; w < 10; w++) {
            const x1 = bx - sx * k, y1 = by - sy * w;
            const i1 = y1 * S + x1;
            data[i1] = (k === 30 || w === 0 || w === 9) ? OUT_D : rampC(GOLD, clamp(0.70 - w * 0.05 - k * 0.008, 0, 1), x1, y1, 0.2);

            const x2 = bx - sx * w, y2 = by - sy * k;
            const i2 = y2 * S + x2;
            data[i2] = (k === 30 || w === 0 || w === 9) ? OUT_D : rampC(GOLD, clamp(0.70 - w * 0.05 - k * 0.008, 0, 1), x2, y2, 0.2);
          }
        }
      }
    }

    // Central sharp blazing crimson-ruby diamond core blinking twice!
    const r = blink ? 25 : 22;
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const md = Math.abs(dx) + Math.abs(dy);
        if (md > r + 1) continue;
        const i = (cy + dy) * S + cx + dx;
        if (md >= r) { data[i] = OUT_D; continue; }
        let v = blink ? 0.90 : 0.56;
        v += (dx < 0 ? 0.14 : -0.14) + (dy < 0 ? 0.14 : -0.12);
        if (md < 6) v = 1.0;
        data[i] = rampC(RUBY, clamp(v, 0, 1), cx + dx, cy + dy, 0.22);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return weakpoint_hi;
},
function(){
const guildrank_hi = (() => {
  // ギルドランク紋章  12fps・48コマ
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
  const rampC = (r, v, x, y, a = 0.26) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#1c0e14"), OUT_L = hex("#583814");
  const GOLD = ["#4f2e0a","#7a4a12","#ce9422","#fad048","#fff6a6"].map(hex);
  const CRIM = ["#4a0a14","#6a101c","#ba1e2c","#f44848","#ffc6c6"].map(hex);
  const ORB = ["#5e5b6e","#8a8698","#ced2e2","#ffffff"].map(hex);

  const base = new Uint32Array(S * S);
  const shieldMask = new Uint8Array(S * S);
  const cx = 82;

  // Sweeping golden laurel wreath framing left & right sides!
  for (const s of [-1, 1]) {
    for (let k = 0; k < 6; k++) {
      const a = 0.35 + k * 0.30;
      const lx = cx + s * (Math.sin(a) * 44 + 8);
      const ly = 114 - k * 11;
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          const rx = (dx * Math.cos(s * 0.5) - dy * Math.sin(s * 0.5)) / 11;
          const ry = (dx * Math.sin(s * 0.5) + dy * Math.cos(s * 0.5)) / 5.5;
          if (rx * rx + ry * ry > 1) continue;
          const px = Math.round(lx + dx), py = Math.round(ly + dy);
          if (px < 8 || px >= S - 8 || py < 8 || py >= S - 8) continue;
          base[py * S + px] = rampC(GOLD, clamp(0.68 - ry * 0.24 - rx * 0.14 * s, 0, 1), px, py, 0.22);
        }
      }
    }
  }
  // Ornate deep crimson heater shield with beveled gold rim!
  for (let y = 52; y <= 140; y++) {
    const k = (y - 52) / 88;
    const hw = k < 0.42 ? 36 : 36 * Math.pow(clamp(1 - (k - 0.42) / 0.58, 0, 1), 0.72);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const ax = Math.abs(x - cx);
      const i = y * S + x;
      const rim = ax > hw - 6.5 || y < 58;
      if (rim) base[i] = rampC(GOLD, clamp(0.62 - (x - cx) / 40 * 0.22 - (y - 96) / 60 * 0.20, 0, 1), x, y, 0.22);
      else {
        shieldMask[i] = 1;
        base[i] = rampC(CRIM, clamp(0.56 - (x - cx) / 40 * 0.22 - (y - 96) / 56 * 0.18, 0, 1), x, y, 0.22);
      }
    }
  }
  // Gold chevron emblem inside shield
  for (let dx = -16; dx <= 16; dx++) {
    for (let dy = -3; dy <= 3; dy++) {
      const py = 92 + Math.abs(dx) * 0.65 + dy;
      base[Math.round(py) * S + cx + dx] = GOLD[dy < 0 ? 3 : 2];
    }
  }

  const out = new Uint32Array(base);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = y < 60 ? OUT_L : OUT_D;
    }
  }
  base.set(out);

  function orb(ox, oy, lit) {
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 11) continue;
        const i = (oy + dy) * S + ox + dx;
        if (d > 9.4) data[i] = OUT_D;
        else if (lit) data[i] = d < 4.5 ? ORB[3] : rampC(GOLD, clamp(0.92 - d * 0.05, 0, 1), ox + dx, oy + dy, 0.18);
        else data[i] = rampC(ORB, clamp(0.58 - dx * 0.03 - dy * 0.03, 0, 1), ox + dx, oy + dy, 0.2);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweep = -40 + (t / N) * 140;
    const lit0 = (t >= 4 && t <= 36);
    const lit1 = (t >= 14 && t <= 36);
    const lit2 = (t >= 24 && t <= 36);

    for (let i = 0; i < S * S; i++) {
      let c = base[i];
      if (shieldMask[i]) {
        const x = i % S, y = (i / S) | 0;
        const d = ((x - cx) + (y - 96) * 0.7) - sweep;
        if (Math.abs(d) < 6) c = Math.abs(d) < 2.2 ? CRIM[4] : CRIM[3];
      }
      data[i] = c;
    }

    // Three rank star orbs arcing along top lighting left -> right!
    orb(54, 34, lit0);
    orb(82, 26, lit1);
    orb(110, 34, lit2);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return guildrank_hi;
},
function(){
const fasttravel_hi = (() => {
  // ファストトラベル印  12fps・60コマ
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
  const rampC = (r, v, x, y, a = 0.24) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#101a34"), OUT_L = hex("#265288");
  const AZURE = ["#102c6c","#164292","#2c7ee0","#6cc4ff","#cef0ff"].map(hex);
  const DISC = hex("#122a5c");
  const WING = ["#7e8ea8","#acb8d6","#e0e8f8","#ffffff"].map(hex);
  const GOLD = hex("#fad65c");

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
        col[r + x] = rampC(ramp, clamp(0.45 + nz * 0.34 - (y - cy) / (w + 1) * 0.24 + shade, 0, 1), x, y, 0.22);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const rot = (t / N) * Math.PI * 2;
    const flap = (t >= 12 && t < 36) ? Math.sin(((t - 12) / 24) * Math.PI) * 11 : 0;
    const cx = 82, cy = 82;
    col.fill(0); dep.fill(-1e9); tag.fill(0); data.fill(0);

    // Slowly rotating vivid azure compass-rose star ring!
    for (let y = 18; y <= 146; y++) {
      for (let x = 18; x <= 146; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > 64) continue;
        const a = Math.atan2(dy, dx) - rot;
        const starR = 49 + Math.pow(Math.abs(Math.cos(a * 4)), 2.2) * 14.5;
        if (d > starR) continue;
        const i = y * S + x;
        dep[i] = 1.5; tag[i] = 1;
        if (d > 38) col[i] = rampC(AZURE, clamp(0.58 - (dx / 60) * 0.18 - (dy / 60) * 0.24, 0, 1), x, y, 0.22);
        else col[i] = DISC;
      }
    }
    // 4 tiny golden cardinal accent dots on rotating ring
    for (let k = 0; k < 4; k++) {
      const a = rot + k * Math.PI * 0.5;
      const px = Math.round(cx + Math.cos(a) * 44), py = Math.round(cy + Math.sin(a) * 44);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5) { col[(py + dy) * S + px + dx] = GOLD; dep[(py + dy) * S + px + dx] = 2.0; }
        }
      }
    }

    // Crisp white winged feather-emblem floating in front flapping lightly once per loop!
    for (const s of [-1, 1]) {
      seg(cx + s * 6, cy + 8, cx + s * 42, cy - 16 - flap, 7.2, 2.8, 3.2, 2, WING, 0.22);
      seg(cx + s * 6, cy + 16, cx + s * 36, cy + 2 - flap * 0.7, 6.2, 2.4, 3.0, 2, WING, 0.14);
      seg(cx + s * 6, cy + 22, cx + s * 28, cy + 16 - flap * 0.4, 5.2, 2.0, 2.8, 2, WING, 0.08);
    }
    // Central white feather quill spine
    seg(cx, cy + 28, cx, cy - 28, 4.4, 2.2, 4.0, 3, WING, 0.28);
    seg(cx, cy - 24, cx + 6, cy - 10, 4.0, 3.0, 3.8, 3, WING, 0.18);
    seg(cx, cy - 24, cx - 6, cy - 10, 4.0, 3.0, 3.8, 3, WING, 0.26);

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
          data[i] = crease ? OUT_D : col[i];
        } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
          data[i] = y < 56 ? OUT_L : OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fasttravel_hi;
}
]);
