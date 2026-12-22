window.pixelBatch("3361-hi",[
function(){
const rustmonster_hi = (() => {
  // 鉄食い虫ラストモンスター  12fps・48コマ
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
  const rampC = (r, v, x, y, a = 0.32) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#1c0d0f"), OUT_L = hex("#522018");
  const SHELL = ["#3e1610","#662618","#923920","#be562c","#e07c44","#f6b576","#ffe2b8"].map(hex);
  const BELLY = ["#4a2216","#783a24","#a45632","#c87a4e"].map(hex);
  const FEATH = ["#7a5024","#b27d3e","#d8a862","#f4d49a","#fff0c8"].map(hex);
  const LEG = ["#24100d","#3d1e16","#643222","#8f4c30"].map(hex);
  const EYE = hex("#f8da48"), PURE = hex("#ffffff");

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
        col[r + x] = rampC(ramp, clamp(0.28 + nz * 0.34 - (x - cx) / (w + 1) * 0.14 - (y - cy) / (w + 1) * 0.34 + shade, 0, 1), x, y, 0.30);
      }
    }
  }

  function antenna(bx, by, tipX, tipY, archY, tId) {
    let px = bx, py = by;
    const steps = 8;
    for (let s = 1; s <= steps; s++) {
      const u = s / steps;
      const nx = bx + (tipX - bx) * u + Math.sin(u * Math.PI) * 6;
      const ny = by + (tipY - by) * u - Math.sin(u * Math.PI) * archY;
      seg(px, py, nx, ny, 2.2 - u * 0.8, 2.1 - u * 0.8, 5.2, tId, FEATH, 0.06);
      // Feathery comb barbs along antenna!
      if (s >= 2) {
        const bl = 3.5 + Math.sin(u * Math.PI) * 4.2;
        seg(nx, ny, nx + bl * 0.7, ny - bl * 0.9, 1.3, 0.6, 5.1, tId, FEATH, 0.14);
        seg(nx, ny, nx - bl * 0.4, ny - bl * 0.8, 1.2, 0.6, 5.1, tId, FEATH, -0.02);
      }
      px = nx; py = ny;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 4) * 2.2);
    const sx = Math.round(Math.sin(ph * 2) * 2.4);
    const tw1 = Math.sin(ph * 6) * 5.2 + Math.sin(ph * 2) * 3.2;
    const tw2 = Math.sin(ph * 6 + 1.5) * 4.8 - Math.sin(ph * 2) * 2.8;
    col.fill(0); dep.fill(-1e9); tag.fill(0); data.fill(0);

    // Long armored tail arching left with broad flat bony paddle fin!
    seg(56 + sx, 84 + bob, 36 + sx, 86 + bob, 11.5, 6.5, 2.0, 1, SHELL, -0.04);
    seg(36 + sx, 86 + bob, 21 + sx, 91 + bob, 6.5, 5.0, 2.0, 1, SHELL, -0.06);
    // Flat ribbed paddle tip
    for (let dy = -9; dy <= 10; dy++) {
      const hw = 10.5 - Math.abs(dy) * 0.42;
      for (let dx = -hw; dx <= hw; dx++) {
        const px = Math.round(19 + sx + dx), py = Math.round(92 + bob + dy);
        if (px < 9 || px >= S - 9 || py < 9 || py >= S - 9) continue;
        const i = py * S + px;
        dep[i] = 2.4; tag[i] = 2;
        const rib = Math.sin(dx * 0.7) * 0.10;
        col[i] = rampC(SHELL, clamp(0.46 - dy * 0.03 + rib, 0, 1), px, py, 0.28);
      }
    }

    // Far legs
    seg(62 + sx, 96 + bob, 54, 114, 5.2, 4.0, 1.2, 3, LEG, -0.14);
    seg(54, 114, 48, 130, 3.8, 2.6, 1.2, 3, LEG, -0.14);
    seg(102 + sx, 94 + bob, 112, 114, 5.0, 3.8, 1.3, 4, LEG, -0.14);
    seg(112, 114, 118, 130, 3.6, 2.5, 1.3, 4, LEG, -0.12);

    // Underside segmented belly plate
    seg(58 + sx, 96 + bob, 106 + sx, 95 + bob, 10.5, 9.5, 2.5, 5, BELLY, -0.10);

    // Overlapping segmented armored chitin dorsal carapace plates!
    for (let p = 0; p < 5; p++) {
      const u = p / 4;
      const cx = 56 + sx + u * 48;
      const cy = 79 + bob - Math.sin(u * Math.PI) * 7.5;
      const rx = 14 + Math.sin(u * Math.PI) * 4;
      const ry = 17 + Math.sin(u * Math.PI) * 5;
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const d2 = (dx / rx) * (dx / rx) + (dy / ry) * (dy / ry);
          if (d2 > 1 || dy > ry * 0.65) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          if (px < 8 || px >= S - 8) continue;
          const nz = Math.sqrt(1 - d2);
          const zz = 3.0 + p * 0.45 + nz * 0.8;
          const i = py * S + px;
          if (zz < dep[i]) continue;
          dep[i] = zz; tag[i] = 6 + p;
          const bevel = dx > rx * 0.55 ? 0.14 : dx < -rx * 0.65 ? -0.16 : 0;
          col[i] = rampC(SHELL, clamp(0.28 + nz * 0.34 - (dy / ry) * 0.34 + bevel, 0, 1), px, py, 0.30);
        }
      }
    }

    // Near armored beetle legs
    seg(64 + sx, 98 + bob, 74, 117, 6.2, 4.6, 5.5, 12, SHELL, -0.02);
    seg(74, 117, 66, 134, 4.4, 3.0, 5.6, 12, LEG, 0.02);
    seg(66, 134, 74, 136, 2.8, 1.5, 5.6, 12, LEG, 0.04);

    seg(96 + sx, 96 + bob, 88, 117, 6.0, 4.4, 5.6, 13, SHELL, 0.02);
    seg(88, 117, 102, 134, 4.2, 2.8, 5.7, 13, LEG, 0.04);
    seg(102, 134, 111, 136, 2.6, 1.4, 5.7, 13, LEG, 0.06);

    // Armored head & beak-like snout facing right
    seg(108 + sx, 79 + bob, 126 + sx, 81 + bob, 12.5, 9.5, 5.4, 14, SHELL, 0.08);
    seg(124 + sx, 82 + bob, 136 + sx, 89 + bob, 6.5, 3.2, 5.5, 14, SHELL, 0.04);
    // Yellow eye
    const ex = 123 + sx, ey = 77 + bob;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 3) {
          col[(ey + dy) * S + ex + dx] = (dx === -1 && dy === -1) ? PURE : EYE;
          dep[(ey + dy) * S + ex + dx] = 8; tag[(ey + dy) * S + ex + dx] = 15;
        }
      }
    }

    // Two long feathery golden-tan twitching antennae sweeping high up-right!
    antenna(124 + sx, 72 + bob, 140 + tw2, 27 + bob * 0.5, 12, 16);
    antenna(118 + sx, 74 + bob, 125 + tw1, 22 + bob * 0.5, 16, 17);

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
          data[i] = y < 68 ? OUT_L : OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rustmonster_hi;
},
function(){
const mimicdoor_hi = (() => {
  // かみつき扉ミミック  12fps・48コマ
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
  const rampC = (r, v, x, y, a = 0.30) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#180c12"), OUT_L = hex("#3e2418");
  const WOOD = ["#31180e","#4e2816","#713e22","#96582e","#bd7942","#db9e64"].map(hex);
  const IRON = ["#252834","#3e4254","#5e667c","#8892aa","#bac4d8","#f0f4ff"].map(hex);
  const MAW = hex("#210810");
  const FANG = ["#b8b09c","#e2dcd0","#fffdf4","#ffffff"].map(hex);
  const TONGUE = ["#640f20","#9c1c32","#d62e44","#f65c6c","#ffa4a8"].map(hex);
  const EYE = ["#d89412","#ffda2e","#fffcb0","#ffffff"].map(hex);

  function drawDoorHalf(isRight, shiftX, topY, botY, mawW) {
    const cx = 82;
    const w = 44;
    const xStart = isRight ? cx + shiftX : cx - shiftX - w;
    const xEnd = xStart + w;
    for (let y = topY; y <= botY; y++) {
      // Arched medieval top profile!
      const relX = isRight ? (xStart + w - cx) : 0;
      for (let x = xStart; x <= xEnd; x++) {
        const dx = isRight ? x - xStart : xEnd - x; // distance from inner jaw split
        // Outer arched door top silhouette
        const ox = isRight ? (x - cx - shiftX) : (cx - shiftX - x);
        const archLimit = topY + Math.pow(Math.max(0, ox) / w, 2.2) * 20;
        if (y < archLimit) continue;
        // Outer thickness edge
        const outer = ox > w - 4;
        const inner = dx < 3;
        const px = Math.round(x);
        if (px < 8 || px >= S - 8) continue;

        // Horizontal forged iron straps with rivets
        const isBand = (y >= topY + 26 && y <= topY + 38) || (y >= topY + 62 && y <= topY + 74) || (y >= botY - 22 && y <= botY - 10);
        if (isBand) {
          const by = y < topY + 40 ? y - (topY + 26) : y < topY + 80 ? y - (topY + 62) : y - (botY - 22);
          let v = 0.56 - (by / 12) * 0.34 + (isRight ? -0.06 : 0.08);
          if (by <= 1) v += 0.22;
          if (by >= 11) v -= 0.20;
          // Raised iron rivets
          const rv = (ox % 14);
          if (Math.hypot(rv - 7, by - 6) < 2.6 && ox > 4 && ox < w - 4) {
            const dR = Math.hypot(rv - 7, by - 6);
            v = dR < 1.0 ? 0.96 : 0.72 - (by - 6) * 0.08;
          }
          data[y * S + px] = rampC(IRON, clamp(v, 0, 1), px, y, 0.26);
        } else {
          // Vertical oak planks with wood grain & seam grooves!
          const plank = Math.floor(ox / 14.5);
          const seam = (ox % 14.5) < 1.5;
          const grain = Math.sin(y * 0.26 + plank * 3.1 + hash2(Math.floor(ox / 2), plank) * 1.4) * 0.09;
          let v = (seam ? 0.06 : 0.52 + grain) - (isRight ? 0.08 : -0.04) - (y - topY) * 0.002 + (outer ? -0.22 : 0);
          if (y < archLimit + 4) v += 0.16;
          if (inner) v -= 0.18;
          data[y * S + px] = rampC(WOOD, clamp(v, 0, 1), px, y, 0.28);
        }
      }
    }
    // Iron door ring handle on right half
    if (isRight) {
      const rx = cx + shiftX + 20, ry = 88;
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d = Math.hypot(dx, dy);
          if (d >= 3.2 && d <= 5.6) data[(ry + dy) * S + rx + dx] = rampC(IRON, clamp(0.68 - dy * 0.08, 0, 1), rx + dx, ry + dy, 0.2);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.fill(0);

    // Snapping door mouth cycle: open -> chomp! -> open
    let gap;
    if (t < 10) gap = 19 - t * 1.0;
    else if (t < 14) gap = 9 - (t - 10) * 2.0;
    else if (t < 20) gap = 2 + (t - 14) * 2.9;
    else if (t < 34) gap = 19 - Math.sin(((t - 20) / 14) * Math.PI) * 3.5;
    else gap = 19;
    const g = Math.round(clamp(gap, 2, 20));
    const topY = 20, botY = 140;

    // Dark abyssal maw inside the vertical door split
    for (let y = topY + 2; y <= botY - 2; y++) {
      for (let x = 82 - g; x <= 82 + g; x++) data[y * S + x] = MAW;
    }

    // Two sharp glowing yellow eyes peeking inside upper maw!
    if (g >= 6) {
      const eyeY = 46;
      const exOff = Math.min(g - 3, 9);
      for (const side of [-1, 1]) {
        const ex = 82 + side * exOff;
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const d = Math.hypot(dx * 0.9, dy * 1.1);
            if (d > 4.2) continue;
            data[(eyeY + dy) * S + ex + dx] = d < 1.6 ? EYE[3] : d < 2.8 ? EYE[2] : EYE[1];
          }
        }
        // Slit pupil
        for (let dy = -2; dy <= 2; dy++) data[(eyeY + dy) * S + ex] = OUT_D;
      }
    }

    // Undulating wet crimson tongue darting out!
    const tOut = 6 + g * 1.15;
    const tWave = Math.sin(ph * 4) * 7.5;
    for (let s = 0; s <= 24; s++) {
      const u = s / 24;
      const tx = 82 + Math.sin(u * Math.PI * 1.3) * tWave * u;
      const ty = 92 + u * (tOut * 0.9 + 18);
      const w = (4.5 + Math.sin(u * Math.PI) * 2.5) * (1 - u * 0.35);
      for (let dy = -Math.ceil(w); dy <= Math.ceil(w); dy++) {
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
          const d = Math.hypot(dx, dy);
          if (d > w) continue;
          const px = Math.round(tx + dx), py = Math.round(ty + dy);
          if (px > 10 && px < S - 10 && py > 10 && py < S - 10) {
            const nz = Math.sqrt(Math.max(0, 1 - (d / w) * (d / w)));
            data[py * S + px] = rampC(TONGUE, clamp(0.28 + nz * 0.45 - dx * 0.08 - dy * 0.06, 0, 1), px, py, 0.25);
          }
        }
      }
    }

    // Razor-sharp white ivory fangs jutting from left & right jaw rims!
    const fangYs = [38, 56, 74, 92, 110, 126];
    for (let fi = 0; fi < fangYs.length; fi++) {
      const fy = fangYs[fi];
      const fLen = Math.min(g + 2, fi % 2 === 0 ? 11 : 8);
      for (const side of [-1, 1]) {
        const bx = 82 + side * g;
        for (let k = 0; k < fLen; k++) {
          const halfH = Math.max(0, (1 - k / fLen) * 4.5);
          for (let dy = -Math.ceil(halfH); dy <= Math.ceil(halfH); dy++) {
            const px = bx - side * k, py = fy + dy + (side > 0 ? 2 : -1);
            if (px > 8 && px < S - 8 && py > topY + 2 && py < botY - 2) {
              data[py * S + px] = dy < -1 ? FANG[3] : dy > 1 ? FANG[0] : FANG[2];
            }
          }
        }
      }
    }

    // Left & right heavy oak + iron door halves
    drawDoorHalf(false, g, topY, botY, g);
    drawDoorHalf(true, g, topY, botY, g);

    // Chromatic selective outline pass
    const out = new Uint32Array(data);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!data[i] && (data[i - 1] || data[i + 1] || data[i - S] || data[i + S])) {
          out[i] = y < 56 ? OUT_L : OUT_D;
        }
      }
    }
    data.set(out);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mimicdoor_hi;
},
function(){
const kelpie_hi = (() => {
  // 湖底の魔馬ケルピー  12fps・60コマ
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
  const rampC = (r, v, x, y, a = 0.30) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#0d1d26"), OUT_L = hex("#1d4a58");
  const AQUA = ["#123b4c","#1c5e72","#2c8aa0","#48bccb","#88e0e8","#d8f8fc","#ffffff"].map(hex);
  const WEED = ["#0e3f24","#18683a","#289454","#52c472","#96e8a4"].map(hex);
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
        const zz = z + nz * 0.9;
        if (zz < dep[r + x]) continue;
        dep[r + x] = zz; tag[r + x] = tId;
        col[r + x] = rampC(ramp, clamp(0.30 + nz * 0.34 - (x - cx) / (w + 1) * 0.14 - (y - cy) / (w + 1) * 0.32 + shade, 0, 1), x, y, 0.28);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const rear = Math.round(Math.sin(ph * 2) * 3.0);
    const paw = Math.sin(ph * 4) * 5.0;
    col.fill(0); dep.fill(-1e9); tag.fill(0); data.fill(0);

    // Splashing watery long tail arching wide left-down, clearly separated from hind legs
    let px = 54, py = 82 + rear;
    for (let s = 1; s <= 7; s++) {
      const u = s / 7;
      const nx = 54 - u * 36, ny = 82 + rear + u * 22 + Math.sin(ph * 2 - u * 4.5) * (3 + u * 6);
      seg(px, py, nx, ny, 7.6 * (1 - u * 0.56), 6.2 * (1 - u * 0.62), 1.4, 1, AQUA, 0.14);
      px = nx; py = ny;
    }

    // Lush wet waving green seaweed mane fronds streaming left down neck!
    for (let k = 0; k < 5; k++) {
      const mx0 = 104 - k * 3.5, my0 = 38 + rear + k * 7.5;
      const sway = Math.sin(ph * 2 - k * 0.9) * 6.5;
      seg(mx0, my0, mx0 - 22, my0 + 10 + sway * 0.5, 5.4, 3.6, 1.8 + k * 0.1, 2, WEED, 0.02 + k * 0.03);
      seg(mx0 - 22, my0 + 10 + sway * 0.5, mx0 - 39, my0 + 21 + sway, 3.4, 1.2, 1.9 + k * 0.1, 2, WEED, 0.14);
    }

    // Far legs (darker teal for crisp depth separation!)
    seg(58, 98 + rear, 50, 120, 7.6, 4.6, 1.6, 3, AQUA, -0.22);
    seg(50, 120, 44, 139, 4.2, 2.8, 1.6, 3, AQUA, -0.22);
    seg(44, 139, 50, 141, 3.2, 2.4, 1.6, 3, AQUA, -0.18);
    seg(106, 86 + rear, 122 + paw * 0.6, 98 + rear, 5.8, 4.0, 1.7, 4, AQUA, -0.18);
    seg(122 + paw * 0.6, 98 + rear, 129 + paw, 114 + rear, 3.8, 2.6, 1.7, 4, AQUA, -0.14);

    // Dynamic leaping equine torso facing right
    seg(62, 88 + rear, 98, 80 + rear, 15.0, 16.0, 3.0, 5, AQUA, 0.08);
    seg(98, 76 + rear, 112, 42 + rear, 13.0, 8.8, 3.5, 5, AQUA, 0.12);

    // Near hind leg driving down + near foreleg raised/pawing with crisp hooves!
    seg(64, 92 + rear, 74, 116, 10.0, 5.8, 4.0, 6, AQUA, 0.10);
    seg(74, 116, 66, 139, 5.2, 3.4, 4.1, 6, AQUA, 0.10);
    seg(66, 139, 73, 141, 3.8, 2.6, 4.1, 6, AQUA, 0.12);
    seg(98, 84 + rear, 115 - paw * 0.5, 106, 7.2, 4.6, 4.2, 7, AQUA, 0.14);
    seg(115 - paw * 0.5, 106, 121 - paw, 124, 4.2, 2.8, 4.3, 7, AQUA, 0.16);

    // Sculpted horse head facing right + pointed ears + glowing white spectral eye
    seg(112, 40 + rear, 132, 46 + rear, 9.6, 5.2, 4.6, 8, AQUA, 0.16);
    seg(108, 34 + rear, 104, 21 + rear, 3.6, 1.2, 4.7, 8, AQUA, 0.18);
    seg(115, 33 + rear, 114, 20 + rear, 3.2, 1.1, 4.4, 8, AQUA, 0.12);
    // White glowing spectral eye
    const ex = 117, ey = 39 + rear;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 2; dx++) {
        col[(ey + dy) * S + ex + dx] = PURE;
        dep[(ey + dy) * S + ex + dx] = 8; tag[(ey + dy) * S + ex + dx] = 9;
      }
    }

    // Selective outline + internal creases
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) {
          const tId = tag[i], d = dep[i];
          const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.65) ||
                         (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.65) ||
                         (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.65) ||
                         (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.65);
          data[i] = crease ? OUT_D : col[i];
        } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
          data[i] = y < 60 ? OUT_L : OUT_D;
        }
      }
    }

    // Crisp sparkling foam droplets leaping around tail & pawing hoof
    const drops = [[20, 128, 0], [32, 134, 18], [134, 114, 36], [128, 128, 48]];
    for (const [dx, dy, off] of drops) {
      const u = ((t + off) % 24) / 24;
      const fx = Math.round(dx + Math.sin(u * Math.PI * 2) * 3);
      const fy = Math.round(dy - Math.sin(u * Math.PI) * 7);
      if (fx > 10 && fx < S - 10 && fy > 10 && fy < S - 10) {
        data[fy * S + fx] = PURE; data[fy * S + fx + 1] = AQUA[4]; data[(fy + 1) * S + fx] = AQUA[4];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kelpie_hi;
},
function(){
const frostgiant_hi = (() => {
  // 霜の巨人  12fps・48コマ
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
  const rampC = (r, v, x, y, a = 0.32) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#121a2c"), OUT_L = hex("#2e446c");
  const SKIN = ["#3b567e","#5878a6","#7aa0ce","#a8cef0","#d6ecff"].map(hex);
  const BEARD = ["#889cb8","#b8cadc","#dceeff","#f4faff","#ffffff"].map(hex);
  const FUR = ["#36241c","#52382b","#7a5842","#a47c5c","#c8a27c"].map(hex);
  const ICE = ["#1b5494","#2a76ba","#62bef4","#b8eeff","#ffffff"].map(hex);
  const WOOD = ["#3a2414","#5e3e24","#825a36","#a6784c"].map(hex);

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
        const zz = z + nz * 0.9;
        if (zz < dep[r + x]) continue;
        dep[r + x] = zz; tag[r + x] = tId;
        col[r + x] = rampC(ramp, clamp(0.28 + nz * 0.34 - (x - cx) / (w + 1) * 0.18 - (y - cy) / (w + 1) * 0.24 + shade, 0, 1), x, y, 0.28);
      }
    }
  }
  function insidePoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function poly(pts, z, tId, fn) {
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (const [px, py] of pts) {
      if (px < x0) x0 = px; if (px > x1) x1 = px;
      if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    for (let y = Math.max(8, Math.floor(y0)); y <= Math.min(S - 9, Math.ceil(y1)); y++) {
      for (let x = Math.max(8, Math.floor(x0)); x <= Math.min(S - 9, Math.ceil(x1)); x++) {
        if (!insidePoly(x, y, pts)) continue;
        const i = y * S + x;
        if (z < dep[i]) continue;
        dep[i] = z; tag[i] = tId;
        col[i] = fn(x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const h = Math.round(Math.sin(ph * 2) * 2.8);
    col.fill(0); dep.fill(-1e9); tag.fill(0); data.fill(0);

    // Massive crystalline ice battleaxe carried over left shoulder! (scaled safely inside occ ~83%)
    seg(42, 34 + h, 108, 102 + h, 4.2, 3.8, 1.5, 1, WOOD, 0.04);
    poly([[28, 28 + h], [52, 24 + h], [58, 50 + h], [40, 66 + h], [22, 52 + h]], 1.8, 2, (x, y) => {
      const edge = x < 32 || y > 52 + h;
      const v = (x < 40 ? 0.68 : 0.34) + (edge ? 0.24 : 0) - (y - (38 + h)) * 0.008;
      return rampC(ICE, clamp(v, 0, 1), x, y, 0.28);
    });
    poly([[36, 25 + h], [43, 18 + h], [49, 27 + h]], 2.0, 2, (x, y) => rampC(ICE, 0.80 - (x - 36) * 0.03, x, y, 0.2));

    // Sturdy giant legs & fur boots
    seg(66, 108, 62, 134, 12.5, 10.0, 2.2, 3, SKIN, -0.08);
    seg(94, 108, 100, 134, 12.5, 10.0, 2.4, 4, SKIN, 0.02);
    seg(59, 128, 62, 139, 11.0, 10.0, 2.9, 5, FUR);
    seg(98, 128, 104, 139, 11.0, 10.0, 3.0, 5, FUR);

    // Fur loincloth & heavy studded leather belt
    poly([[54, 92 + h * 0.3], [108, 92 + h * 0.3], [112, 118], [48, 118]], 3.2, 6, (x, y) => {
      const tuft = Math.sin(x * 0.45) * 0.14 + (y > 112 ? -0.10 : 0);
      return rampC(FUR, clamp(0.46 - (x - 80) * 0.008 + tuft, 0, 1), x, y, 0.32);
    });
    poly([[53, 88 + h * 0.3], [107, 88 + h * 0.3], [107, 97 + h * 0.3], [53, 97 + h * 0.3]], 3.6, 7, (x, y) =>
      (Math.abs(x - 82) < 8) ? rampC(ICE, 0.72, x, y, 0.2) : rampC(FUR, 0.25, x, y, 0.2));

    // Broad muscular frost-giant chest & torso
    seg(80, 56 + h, 80, 88 + h * 0.3, 28, 22, 3.5, 8, SKIN, 0.08);
    // Fur shoulder sash strap
    seg(56, 46 + h, 102, 86 + h * 0.5, 9.0, 7.5, 4.1, 9, FUR, 0.08);

    // Massive arms + fur wrist bracers
    seg(104, 58 + h, 122, 82 + h, 11.5, 9.5, 3.2, 10, SKIN, 0.06);
    seg(118, 78 + h, 122, 92 + h, 10.5, 9.5, 3.4, 11, FUR);
    seg(54, 58 + h, 44, 80 + h, 12.0, 10.0, 4.6, 12, SKIN, 0.10);
    seg(44, 80 + h, 56, 72 + h, 10.2, 9.0, 4.8, 12, SKIN, 0.14);
    seg(52, 68 + h, 56, 74 + h, 10.5, 9.5, 5.0, 13, FUR);

    // Frost-blue giant head facing right
    seg(82, 34 + h, 86, 44 + h, 14.5, 13.0, 5.0, 14, SKIN, 0.12);
    // Thick icy brows & sharp white glowing eyes
    seg(82, 31 + h, 96, 32 + h, 3.6, 2.8, 5.8, 15, BEARD, 0.12);
    col[(34 + h) * S + 88] = ICE[4]; col[(34 + h) * S + 89] = ICE[4];
    col[(34 + h) * S + 95] = ICE[4]; col[(34 + h) * S + 96] = ICE[4];
    dep[(34 + h) * S + 88] = 7; dep[(34 + h) * S + 89] = 7; dep[(34 + h) * S + 95] = 7; dep[(34 + h) * S + 96] = 7;
    tag[(34 + h) * S + 88] = 16; tag[(34 + h) * S + 89] = 16; tag[(34 + h) * S + 95] = 16; tag[(34 + h) * S + 96] = 16;

    // Magnificent frozen braided long white beard sweeping over chest!
    poly([[70, 40 + h], [99, 41 + h], [96, 68 + h], [86, 86 + h], [74, 70 + h]], 5.5, 17, (x, y) => {
      const braid = Math.sin((x - 84) * 0.65) * 0.16;
      return rampC(BEARD, clamp(0.62 - (y - (42 + h)) * 0.008 + braid, 0, 1), x, y, 0.28);
    });
    // Snowy crown hair swept back
    poly([[66, 28 + h], [82, 18 + h], [98, 26 + h], [94, 34 + h], [72, 38 + h]], 5.3, 17, (x, y) =>
      rampC(BEARD, clamp(0.70 - (y - (20 + h)) * 0.02, 0, 1), x, y, 0.26));

    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) {
          const tId = tag[i], d = dep[i];
          const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.65) ||
                         (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.65) ||
                         (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.65) ||
                         (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.65);
          data[i] = crease ? OUT_D : col[i];
        } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
          data[i] = y < 56 ? OUT_L : OUT_D;
        }
      }
    }

    // Falling frost motes spilling from the ice battleaxe!
    const motes = [[26, 56, 0], [42, 68, 16], [18, 42, 32]];
    for (const [mx, my, off] of motes) {
      const u = ((t + off) % 24) / 24;
      const fx = Math.round(mx + Math.sin(u * Math.PI * 2) * 3);
      const fy = Math.round(my + u * 26 + h * 0.5);
      if (fx > 10 && fx < S - 10 && fy > 10 && fy < S - 10) {
        data[fy * S + fx] = ICE[4]; data[(fy + 1) * S + fx] = ICE[2];
        data[fy * S + fx + 1] = ICE[3];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frostgiant_hi;
},
function(){
const goblinking_hi = (() => {
  // ゴブリンキング  12fps・48コマ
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
  const rampC = (r, v, x, y, a = 0.30) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#16101a"), OUT_L = hex("#382820");
  const GREEN = ["#233f18","#386022","#568a2e","#7eb842","#b2e068","#d8f498"].map(hex);
  const CAPE = ["#540c16","#861420","#ba1e2a","#ea423e","#ff806e"].map(hex);
  const GOLD = ["#6a400e","#a46c18","#e2a826","#f8d044","#fff498"].map(hex);
  const WOOD = ["#3d2214","#603a22","#885630","#b8824c"].map(hex);
  const SPIKE = ["#4e5468","#8c96b2","#d4dcf0"].map(hex);
  const EYE = hex("#ffe03a"), PURE = hex("#ffffff");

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
        const zz = z + nz * 0.9;
        if (zz < dep[r + x]) continue;
        dep[r + x] = zz; tag[r + x] = tId;
        col[r + x] = rampC(ramp, clamp(0.28 + nz * 0.34 - (x - cx) / (w + 1) * 0.16 - (y - cy) / (w + 1) * 0.28 + shade, 0, 1), x, y, 0.28);
      }
    }
  }
  function insidePoly(px, py, pts) {
    let ins = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
    }
    return ins;
  }
  function poly(pts, z, tId, fn) {
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (const [px, py] of pts) {
      if (px < x0) x0 = px; if (px > x1) x1 = px;
      if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    for (let y = Math.max(8, Math.floor(y0)); y <= Math.min(S - 9, Math.ceil(y1)); y++) {
      for (let x = Math.max(8, Math.floor(x0)); x <= Math.min(S - 9, Math.ceil(x1)); x++) {
        if (!insidePoly(x, y, pts)) continue;
        const i = y * S + x;
        if (z < dep[i]) continue;
        dep[i] = z; tag[i] = tId;
        col[i] = fn(x, y);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 3.5);
    const wave = Math.sin(ph * 2 - 0.7) * 6.5;
    col.fill(0); dep.fill(-1e9); tag.fill(0); data.fill(0);

    // 1) Tattered royal crimson cape billowing behind left!
    for (let y = 56 + bob; y <= 134; y++) {
      const k = (y - (56 + bob)) / 78;
      const sway = Math.sin(ph * 2 - k * 3.8) * (2.5 + k * 7.5);
      const xL = 56 - k * 34 + sway;
      const xR = 82 - k * 8 + sway * 0.4;
      // Tattered bottom hem!
      if (k > 0.86 && Math.sin(xL * 0.45) > 0.2) continue;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        if (x < 10 || x >= S - 10) continue;
        const u = (x - xL) / Math.max(1, xR - xL);
        const fold = Math.sin(u * 9.0 + k * 2.0) * 0.14;
        const i = y * S + x;
        dep[i] = 1.2 + u * 0.5; tag[i] = 1;
        col[i] = rampC(CAPE, clamp(0.42 + fold - k * 0.18, 0, 1), x, y, 0.28);
      }
    }

    // 2) Thick spiked wooden club resting over left shoulder!
    seg(62, 66 + bob, 32, 22 + bob, 5.2, 11.5, 2.2, 2, WOOD, 0.04);
    // Iron spikes protruding from club head
    seg(26, 26 + bob, 16, 18 + bob, 2.6, 0.8, 2.4, 3, SPIKE);
    seg(34, 18 + bob, 32, 9 + bob, 2.6, 0.8, 2.4, 3, SPIKE);
    seg(42, 24 + bob, 48, 15 + bob, 2.4, 0.8, 2.4, 3, SPIKE);

    // 3) Squat thick legs & leather loincloth
    seg(74, 116, 70, 140, 10.5, 8.2, 2.6, 4, GREEN, -0.06);
    seg(100, 116, 108, 140, 10.5, 8.2, 2.8, 5, GREEN, 0.04);
    seg(70, 140, 82, 142, 6.2, 4.5, 2.9, 6, WOOD);
    seg(108, 140, 121, 142, 6.2, 4.5, 3.0, 6, WOOD);

    // 4) Huge swaggering round goblin belly & royal belt!
    seg(88, 72 + bob, 92, 100 + bob, 24, 30, 3.6, 7, GREEN, 0.08);
    // Belt strap & big golden buckle
    poly([[60, 102 + bob], [122, 98 + bob], [122, 108 + bob], [60, 112 + bob]], 4.4, 8, (x, y) =>
      Math.abs(x - 102) < 8 ? rampC(GOLD, 0.68 - (x - 102) * 0.03, x, y, 0.25) : rampC(WOOD, 0.30, x, y, 0.25));

    // Arms (left holding club, right resting proudly on belly/hip!)
    seg(66, 68 + bob, 56, 72 + bob, 8.5, 7.2, 4.6, 9, GREEN, 0.08);
    seg(114, 70 + bob, 128, 92 + bob, 8.2, 6.8, 3.9, 10, GREEN, 0.12);
    seg(128, 92 + bob, 118, 102 + bob, 6.5, 5.8, 4.7, 10, GREEN, 0.14);

    // 5) Big expressive goblin head facing right with long hooked nose, grin & pointy ears!
    seg(94, 48 + bob, 100, 54 + bob, 16.5, 15.0, 5.0, 11, GREEN, 0.10);
    // Long jagged pointed ear sweeping back left
    poly([[80, 44 + bob], [52, 34 + bob], [76, 56 + bob]], 4.8, 12, (x, y) => rampC(GREEN, 0.56 - (x - 55) * 0.008, x, y, 0.25));
    // Hooked goblin nose facing right
    seg(110, 48 + bob, 126, 54 + bob, 6.5, 3.0, 5.4, 11, GREEN, 0.18);
    // Wicked shadowed brow, glowing yellow eye & fierce tusk grin
    const ex = 104, ey = 44 + bob;
    for (let dx = -2; dx <= 4; dx++) { col[(ey - 2) * S + ex + dx] = OUT_D; col[(ey - 1) * S + ex + dx] = GREEN[0]; dep[(ey - 2) * S + ex + dx] = 8; dep[(ey - 1) * S + ex + dx] = 8; tag[(ey - 2) * S + ex + dx] = 13; tag[(ey - 1) * S + ex + dx] = 13; }
    col[ey * S + ex] = EYE; col[ey * S + ex + 1] = EYE; col[ey * S + ex + 2] = EYE;
    col[(ey + 1) * S + ex + 1] = OUT_D; col[(ey + 1) * S + ex] = EYE;
    dep[ey * S + ex] = 8; dep[ey * S + ex + 1] = 8; dep[ey * S + ex + 2] = 8; dep[(ey + 1) * S + ex + 1] = 8; dep[(ey + 1) * S + ex] = 8;
    tag[ey * S + ex] = 13; tag[ey * S + ex + 1] = 13; tag[ey * S + ex + 2] = 13; tag[(ey + 1) * S + ex + 1] = 13; tag[(ey + 1) * S + ex] = 13;
    for (let dx = -1; dx < 12; dx++) {
      const mx = 103 + dx, my = 58 + bob + (dx > 7 ? -1 : 0);
      col[my * S + mx] = OUT_D; dep[my * S + mx] = 8; tag[my * S + mx] = 14;
      col[(my + 1) * S + mx] = GREEN[0]; dep[(my + 1) * S + mx] = 8; tag[(my + 1) * S + mx] = 14;
      if (dx === 2 || dx === 8) { col[(my - 1) * S + mx] = PURE; col[(my - 2) * S + mx] = PURE; dep[(my - 1) * S + mx] = 8; dep[(my - 2) * S + mx] = 8; tag[(my - 1) * S + mx] = 14; tag[(my - 2) * S + mx] = 14; }
    }

    // 6) Jaunty golden king's crown tilted on top of head!
    poly([[80, 34 + bob], [82, 18 + bob], [90, 27 + bob], [96, 15 + bob], [102, 26 + bob], [110, 19 + bob], [110, 35 + bob]], 5.8, 15, (x, y) =>
      rampC(GOLD, clamp(0.66 - (x - 95) * 0.015 - (y - (22 + bob)) * 0.015, 0, 1), x, y, 0.25));
    // Ruby jewel on crown front
    col[(30 + bob) * S + 97] = CAPE[3]; col[(30 + bob) * S + 98] = CAPE[4];
    col[(31 + bob) * S + 97] = CAPE[2]; col[(31 + bob) * S + 98] = CAPE[3];
    dep[(30 + bob) * S + 97] = 8; dep[(30 + bob) * S + 98] = 8; tag[(30 + bob) * S + 97] = 16; tag[(30 + bob) * S + 98] = 16;

    // Cloak clasp gold brooch on chest
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 10) {
          col[(66 + bob + dy) * S + 82 + dx] = GOLD[3];
          dep[(66 + bob + dy) * S + 82 + dx] = 7.5; tag[(66 + bob + dy) * S + 82 + dx] = 16;
        }
      }
    }

    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) {
          const tId = tag[i], d = dep[i];
          const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.65) ||
                         (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.65) ||
                         (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.65) ||
                         (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.65);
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
return goblinking_hi;
},
function(){
const frostbrand_hi = (() => {
  // 氷結の魔剣  12fps・48コマ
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
  const rampC = (r, v, x, y, a = 0.30) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#101a34"), OUT_L = hex("#284e88");
  const ICE = ["#1b4280","#2c6cc2","#48a0ea","#7ad0fc","#bdf0ff","#ecfcff","#ffffff"].map(hex);
  const SIL = ["#3d4662","#687698","#9caac8","#d6e0f2","#ffffff"].map(hex);
  const GRIP = ["#122656","#1d3f82","#3660ae","#5e90dc"].map(hex);
  const PURE = hex("#ffffff");

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);
  const cx = 82, cy = 82, invS = Math.SQRT1_2;

  function toUV(x, y) {
    const dx = x - cx, dy = y - cy;
    return [dx * invS - dy * invS, dx * invS + dy * invS];
  }

  for (let y = 10; y < S - 10; y++) {
    for (let x = 10; x < S - 10; x++) {
      const [u, v] = toUV(x, y);
      // Translucent crystalline ice blade (u = -24 .. +76)
      if (u >= -24 && u <= 76) {
        const hw = u < 48 ? 11.2 - (u + 24) * 0.032 : 8.9 * Math.pow(clamp(1 - (u - 48) / 28, 0, 1), 0.72);
        const av = Math.abs(v);
        if (av <= hw && hw > 0.3) {
          const ridge = Math.abs(v) < 1.3 ? 0.30 : 0;
          const facet = Math.sin(u * 0.25 + (v < 0 ? 0.6 : -0.6)) * 0.08;
          let val = (v < 0 ? 0.64 : 0.36) + (av / hw) * 0.24 + ridge + facet;
          if (av > hw - 1.7) val += 0.22;
          col[y * S + x] = rampC(ICE, clamp(val, 0, 1), x, y, 0.28);
          dep[y * S + x] = 2.0 - av * 0.05; tag[y * S + x] = 1;
        }
      }
      // Deep-blue wrapped grip (u = -62 .. -26)
      if (u >= -62 && u <= -26 && Math.abs(v) <= 4.8) {
        const wrap = Math.abs(Math.sin(u * 0.56 + v * 0.24));
        const val = wrap < 0.2 ? 0.08 : 0.38 + (1 - Math.abs(v) / 4.8) * 0.34 - (v / 4.8) * 0.16;
        col[y * S + x] = rampC(GRIP, clamp(val, 0, 1), x, y, 0.26);
        dep[y * S + x] = 1.6; tag[y * S + x] = 2;
      }
      // Ornate silver snowflake-star crossguard (u around -25)
      const gu = u + 25;
      const gBar = Math.abs(gu) <= 5.2 && Math.abs(v) <= 29;
      const gDiag1 = Math.abs(gu - v * 0.45) <= 2.8 && Math.abs(v) <= 22;
      const gDiag2 = Math.abs(gu + v * 0.45) <= 2.8 && Math.abs(v) <= 22;
      const gCore = Math.hypot(gu, v) <= 9.5;
      if (gBar || gDiag1 || gDiag2 || gCore) {
        const val = 0.58 - (v / 26) * 0.24 + (gu > 0 ? 0.16 : -0.10);
        col[y * S + x] = gCore && Math.hypot(gu, v) <= 4.4 ? rampC(ICE, 0.85 - Math.hypot(gu, v) * 0.08, x, y, 0.2) : rampC(SIL, clamp(val, 0, 1), x, y, 0.28);
        dep[y * S + x] = 3.2; tag[y * S + x] = 3;
      }
      // Faceted crystal pommel (u = -68)
      const pd = Math.hypot(u + 68, v);
      if (pd <= 8.2) {
        col[y * S + x] = pd <= 4.8 ? rampC(ICE, 0.82 - pd * 0.08, x, y, 0.2) : rampC(SIL, 0.62 - (v / 8) * 0.26, x, y, 0.25);
        dep[y * S + x] = 3.0; tag[y * S + x] = 4;
      }
    }
  }

  const base = new Uint32Array(S * S);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (tag[i]) {
        const tId = tag[i], d = dep[i];
        const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.6) ||
                       (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.6) ||
                       (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.6) ||
                       (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.6);
        base[i] = crease ? OUT_D : col[i];
      } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
        base[i] = y < 68 ? OUT_L : OUT_D;
      }
    }
  }

  const motes = [[18, 0], [42, 16], [62, 32], [-6, 24]];
  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const sweep = -26 + (t / N) * 108;
    for (let i = 0; i < S * S; i++) {
      let c = base[i];
      if (c && tag[i] === 1) {
        const x = i % S, y = (i / S) | 0;
        const [u, v] = toUV(x, y);
        const ds = (u + v * 0.4) - sweep;
        if (Math.abs(ds) < 3.6 && c !== OUT_D) c = Math.abs(ds) < 1.5 ? PURE : ICE[5];
      }
      data[i] = c;
    }
    // Floating cool frost crystal motes drifting along blade
    for (const [mu, off] of motes) {
      const k = ((t + off) % 24) / 24;
      const u = mu + k * 8, v = Math.sin(k * Math.PI * 2 + off) * 18;
      const mx = Math.round(cx + u * invS + v * invS);
      const my = Math.round(cy - u * invS + v * invS);
      if (mx > 10 && mx < S - 10 && my > 10 && my < S - 10) {
        data[my * S + mx] = PURE; data[my * S + mx + 1] = ICE[4]; data[my * S + mx - 1] = ICE[4];
        data[(my + 1) * S + mx] = ICE[4]; data[(my - 1) * S + mx] = ICE[4];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frostbrand_hi;
},
function(){
const flamebrand_hi = (() => {
  // 紅蓮の炎剣  12fps・48コマ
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
  const rampC = (r, v, x, y, a = 0.30) => r[clamp(Math.floor(v * (r.length - 1) + (B4[y & 3][x & 3] / 16 - 0.5) * a + 0.5), 0, r.length - 1)];

  const OUT_D = hex("#220e12"), OUT_L = hex("#581814");
  const LAVA = ["#4e1010","#8a1814","#cc2e14","#f26614","#ffae24","#ffea7c","#fffff2"].map(hex);
  const GOLD = ["#5a330a","#8e5812","#ca8e1e","#f4c43e","#fff092"].map(hex);
  const GRIP = ["#2c1214","#4c1c1e","#6e2a28"].map(hex);
  const PURE = hex("#ffffff");

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);
  const cx = 82, cy = 82, invS = Math.SQRT1_2;
  const toUV = (x, y) => [(x - cx) * invS - (y - cy) * invS, (x - cx) * invS + (y - cy) * invS];

  for (let y = 10; y < S - 10; y++) {
    for (let x = 10; x < S - 10; x++) {
      const [u, v] = toUV(x, y);
      // Red-hot wavy lava-veined blade (u = -24 .. +76)
      if (u >= -24 && u <= 76) {
        const serrate = Math.sin(u * 0.42) * 1.1;
        const hw = (u < 48 ? 11.4 - (u + 24) * 0.032 : 9.0 * Math.pow(clamp(1 - (u - 48) / 28, 0, 1), 0.72)) + serrate;
        const av = Math.abs(v);
        if (av <= hw && hw > 0.3) {
          const core = Math.max(0, 1 - av / hw);
          const crack = Math.abs(Math.sin(u * 0.28 + v * 0.5)) < 0.22 ? 0.24 : 0;
          const val = 0.16 + core * 0.68 + crack + (av < 1.8 ? 0.16 : 0);
          col[y * S + x] = rampC(LAVA, clamp(val, 0, 1), x, y, 0.28);
          dep[y * S + x] = 2.0 - av * 0.05; tag[y * S + x] = 1;
        }
      }
      // Dark hilt grip
      if (u >= -62 && u <= -26 && Math.abs(v) <= 4.8) {
        const wrap = Math.abs(Math.sin(u * 0.56 + v * 0.2));
        col[y * S + x] = rampC(GRIP, wrap < 0.22 ? 0.05 : 0.48 - v * 0.08, x, y, 0.25);
        dep[y * S + x] = 1.6; tag[y * S + x] = 2;
      }
      // Sculpted sweeping golden flame-wing crossguard!
      const gu = u + 25;
      const av = Math.abs(v);
      if (av <= 30) {
        const curve = Math.pow(av / 26, 1.45) * 16;
        const thick = av < 9 ? 7.8 - av * 0.2 : 5.4 * Math.pow(clamp(1 - (av - 9) / 21, 0, 1), 0.75);
        if (Math.abs(gu - curve) <= thick) {
          col[y * S + x] = rampC(GOLD, clamp(0.62 - (v / 26) * 0.25 + (gu > curve ? 0.16 : -0.12), 0, 1), x, y, 0.28);
          dep[y * S + x] = 3.2; tag[y * S + x] = 3;
        }
      }
      // Golden pommel
      const pd = Math.hypot(u + 68, v);
      if (pd <= 7.8) {
        col[y * S + x] = pd <= 3.8 ? LAVA[5] : rampC(GOLD, 0.62 - (v / 8) * 0.25, x, y, 0.25);
        dep[y * S + x] = 3.0; tag[y * S + x] = 4;
      }
    }
  }

  const base = new Uint32Array(S * S);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (tag[i]) {
        const tId = tag[i], d = dep[i];
        const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.6) ||
                       (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.6) ||
                       (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.6) ||
                       (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.6);
        base[i] = crease ? OUT_D : col[i];
      } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
        base[i] = y < 68 ? OUT_L : OUT_D;
      }
    }
  }

  function flameWisp(bx, by, len, ph) {
    for (let k = 0; k <= len; k++) {
      const u = k / len;
      const wx = Math.round(bx + Math.sin(ph + u * 4) * 3.0 * u);
      const wy = Math.round(by - k);
      const r = Math.max(0, Math.round((1 - u) * 3.5));
      for (let dx = -r; dx <= r; dx++) {
        const px = wx + dx;
        if (px > 10 && px < S - 10 && wy > 10 && wy < S - 10) {
          data[wy * S + px] = u < 0.35 ? LAVA[5] : u < 0.7 ? LAVA[3] : LAVA[2];
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    data.set(base);

    // Subtle pulsing fiery core glow inside blade
    const pulse = Math.sin(ph * 4);
    if (pulse > 0.35) {
      for (let i = 0; i < S * S; i++) {
        if (tag[i] === 1 && base[i] === LAVA[4]) data[i] = LAVA[5];
      }
    }

    // Small flickering flames licking off blade edges
    flameWisp(98, 66, 9 + Math.round(Math.sin(ph * 4) * 3), ph * 4);
    flameWisp(114, 50, 10 + Math.round(Math.cos(ph * 4) * 3), ph * 4 + 1.5);
    flameWisp(84, 78, 7 + Math.round(Math.sin(ph * 4 + 1) * 2), ph * 4 + 3.0);

    // Two rising ember sparks off tip!
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 48;
      const ex = Math.round(136 + k * 4 + Math.sin(u * Math.PI * 4) * 3);
      const ey = Math.round(28 - u * 14);
      if (ex > 10 && ex < S - 10 && ey > 10 && ey < S - 10) {
        data[ey * S + ex] = u < 0.4 ? PURE : LAVA[4];
        data[(ey + 1) * S + ex] = LAVA[3];
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flamebrand_hi;
},
function(){
const thunderblade_hi = (() => {
  // 雷鳴の魔剣  12fps・48コマ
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

  const OUT_D = hex("#10142a"), OUT_L = hex("#2e3c68");
  const STEEL = ["#263258","#465a8e","#708ec8","#a8c6f0","#e8f4ff","#ffffff"].map(hex);
  const GOLD = ["#66400c","#a26d18","#e0a824","#ffe052","#fff8a4"].map(hex);
  const GRIP = ["#182042","#283668","#3e5294"].map(hex);
  const PURE = hex("#ffffff");

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);
  const cx = 82, cy = 82, invS = Math.SQRT1_2;
  const toUV = (x, y) => [(x - cx) * invS - (y - cy) * invS, (x - cx) * invS + (y - cy) * invS];

  function zigOffset(u) {
    if (u < -18 || u > 66) return 0;
    const p = ((u + 18) / 14) % 2;
    return (p < 1 ? p * 2 - 1 : 3 - p * 2) * 5.2;
  }

  for (let y = 10; y < S - 10; y++) {
    for (let x = 10; x < S - 10; x++) {
      const [u, v] = toUV(x, y);
      // Jagged lightning-shaped blue-silver steel blade!
      if (u >= -22 && u <= 76) {
        const zOff = zigOffset(u);
        const hw = u < 50 ? 9.2 - (u + 22) * 0.024 : 7.5 * Math.pow(clamp(1 - (u - 50) / 26, 0, 1), 0.72);
        const dv = v - zOff;
        if (Math.abs(dv) <= hw && hw > 0.3) {
          const val = (dv < 0 ? 0.66 : 0.34) + (Math.abs(dv) < 1.3 ? 0.28 : 0) + (Math.abs(dv) > hw - 1.5 ? 0.20 : 0);
          col[y * S + x] = rampC(STEEL, clamp(val, 0, 1), x, y, 0.26);
          dep[y * S + x] = 2.0 - Math.abs(dv) * 0.05; tag[y * S + x] = 1;
        }
      }
      // Dark indigo hilt grip
      if (u >= -60 && u <= -25 && Math.abs(v) <= 4.6) {
        const wrap = Math.abs(Math.sin(u * 0.56 + v * 0.2));
        col[y * S + x] = rampC(GRIP, wrap < 0.2 ? 0.08 : 0.55 - v * 0.08, x, y, 0.25);
        dep[y * S + x] = 1.6; tag[y * S + x] = 2;
      }
      // Golden swept-wing crossguard!
      const gu = u + 24;
      const av = Math.abs(v);
      if (av <= 31) {
        const sweep = Math.pow(av / 24, 1.35) * 12;
        const thick = av < 9 ? 7.6 - av * 0.16 : 6.0 * Math.pow(clamp(1 - (av - 9) / 22, 0, 1), 0.72);
        if (Math.abs(gu - sweep) <= thick) {
          col[y * S + x] = rampC(GOLD, clamp(0.64 - (v / 28) * 0.24 + (gu > sweep ? 0.14 : -0.10), 0, 1), x, y, 0.26);
          dep[y * S + x] = 3.2; tag[y * S + x] = 3;
        }
      }
      // Gold pommel
      const pd = Math.hypot(u + 66, v);
      if (pd <= 7.8) {
        col[y * S + x] = pd <= 3.6 ? GOLD[4] : rampC(GOLD, 0.60 - (v / 8) * 0.25, x, y, 0.25);
        dep[y * S + x] = 3.0; tag[y * S + x] = 4;
      }
    }
  }

  const base = new Uint32Array(S * S);
  for (let y = 2; y < S - 2; y++) {
    const r = y * S;
    for (let x = 2; x < S - 2; x++) {
      const i = r + x;
      if (tag[i]) {
        const tId = tag[i], d = dep[i];
        const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.6) ||
                       (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.6) ||
                       (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.6) ||
                       (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.6);
        base[i] = crease ? OUT_D : col[i];
      } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
        base[i] = y < 68 ? OUT_L : OUT_D;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const tipFlash = (t >= 20 && t <= 26);
    const sparkU = -14 + ((t * 2.2) % 86);
    data.set(base);

    // Crackling thin golden spark racing up the jagged steel edge!
    let px = -1, py = -1;
    for (let k = 0; k < 6; k++) {
      const u = sparkU + k * 4;
      if (u < -16 || u > 72) continue;
      const v = zigOffset(u) + (k % 2 === 0 ? 11 : -11);
      const sx = Math.round(cx + u * invS + v * invS);
      const sy = Math.round(cy - u * invS + v * invS);
      if (sx > 10 && sx < S - 10 && sy > 10 && sy < S - 10) {
        if (px >= 0) {
          const steps = Math.max(1, Math.ceil(Math.hypot(sx - px, sy - py)));
          for (let s = 0; s <= steps; s++) {
            const x = Math.round(px + (sx - px) * s / steps), y = Math.round(py + (sy - py) * s / steps);
            data[y * S + x] = PURE;
            if (y + 1 < S - 8) data[(y + 1) * S + x] = GOLD[3];
            if (x + 1 < S - 8) data[y * S + x + 1] = GOLD[2];
          }
        }
        px = sx; py = sy;
      }
    }

    // Brief dazzling white tip flash!
    if (tipFlash) {
      const tx = Math.round(cx + 74 * invS), ty = Math.round(cy - 74 * invS);
      const len = (t >= 22 && t <= 24) ? 10 : 6;
      data[ty * S + tx] = PURE;
      for (let k = 1; k <= len; k++) {
        const c = k <= 4 ? PURE : GOLD[3];
        if (tx + k < S - 8) data[ty * S + tx + k] = c;
        if (tx - k > 8) data[ty * S + tx - k] = c;
        if (ty + k < S - 8) data[(ty + k) * S + tx] = c;
        if (ty - k > 8) data[(ty - k) * S + tx] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return thunderblade_hi;
},
function(){
const twinblade_hi = (() => {
  // 双刃のツインブレード  12fps・48コマ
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

  const OUT_D = hex("#16121e"), OUT_L = hex("#3a344c");
  const SIL = ["#353b52","#586280","#8894b6","#bcc8e4","#eef4ff","#ffffff"].map(hex);
  const RED = ["#4e0e18","#821826","#b82636","#e45056","#ff9494"].map(hex);
  const BRASS = ["#64400e","#a4701c","#e2ae32","#f8e078"].map(hex);
  const PURE = hex("#ffffff");

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);
  const cx = 82, cy = 82;

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const ang = 0.78 + Math.sin(ph * 2) * 0.08;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const sheen1 = t < 24 ? 14 + (t / 24) * 66 : -999;
    const sheen2 = t >= 24 ? -14 - ((t - 24) / 24) * 66 : -999;
    col.fill(0); dep.fill(-1e9); tag.fill(0); data.fill(0);

    for (let y = 10; y < S - 10; y++) {
      for (let x = 10; x < S - 10; x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * sa - dy * ca;
        const v = dx * ca + dy * sa;
        const au = Math.abs(u);
        if (au > 78 || Math.abs(v) > 22) continue;
        const i = y * S + x;

        // Central red leather wrapped grip (|u| <= 16)
        if (au <= 16 && Math.abs(v) <= 5.4) {
          const wrap = Math.abs(Math.sin(u * 0.56 + v * 0.25));
          const val = wrap < 0.2 ? 0.06 : 0.44 + (1 - Math.abs(v) / 5.4) * 0.34 - v * 0.04;
          col[i] = rampC(RED, clamp(val, 0, 1), x, y, 0.25);
          dep[i] = 2.5; tag[i] = 1;
        }
        // Brass collars at both ends of grip
        else if (au > 16 && au <= 22 && Math.abs(v) <= 7.8) {
          const val = 0.62 - (v / 8) * 0.28 + (au > 19 ? 0.12 : -0.06);
          col[i] = rampC(BRASS, clamp(val, 0, 1), x, y, 0.25);
          dep[i] = 3.0; tag[i] = 2;
        }
        // Curved sharp symmetrical silver scimitar blades extending both ends!
        else if (au > 22 && au <= 76) {
          const k = (au - 22) / 54; // 0 collar -> 1 tip
          const dir = u >= 0 ? 1 : -1;
          const curve = dir * Math.pow(k, 1.8) * 10.5;
          const hw = 9.2 * Math.sin(clamp(k * 0.85 + 0.15, 0, 1) * Math.PI * 0.92) + (1 - k) * 3.8;
          const dv = v - curve;
          if (Math.abs(dv) <= hw && hw > 0.3) {
            const isFront = dv * dir > 0;
            let val = isFront ? 0.62 + (Math.abs(dv) / hw) * 0.28 : 0.30 + (1 - Math.abs(dv) / hw) * 0.22;
            if (Math.abs(dv) < 1.2) val += 0.20;
            let outC = rampC(SIL, clamp(val, 0, 1), x, y, 0.26);
            // Alternate gleaming white specular sweep across left/right blades!
            if (dir > 0 && Math.abs(u - sheen1) < 3.6) outC = Math.abs(u - sheen1) < 1.5 ? PURE : SIL[4];
            if (dir < 0 && Math.abs(u - sheen2) < 3.6) outC = Math.abs(u - sheen2) < 1.5 ? PURE : SIL[4];
            col[i] = outC; dep[i] = 2.0; tag[i] = dir > 0 ? 3 : 4;
          }
        }
      }
    }

    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) {
          const tId = tag[i], d = dep[i];
          const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.4) ||
                         (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.4) ||
                         (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.4) ||
                         (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.4);
          data[i] = crease ? OUT_D : col[i];
        } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
          data[i] = y < 74 ? OUT_L : OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return twinblade_hi;
},
function(){
const whipsword_hi = (() => {
  // 蛇腹の鞭剣  12fps・48コマ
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

  const OUT_D = hex("#16121e"), OUT_L = hex("#3a344c");
  const SIL = ["#353b52","#5a6484","#8a96b8","#c0cae6","#f4f8ff","#ffffff"].map(hex);
  const GOLD = ["#5e3b0c","#9c6816","#d69e24","#fcde5c","#fff4a8"].map(hex);
  const GRIP = ["#2f1218","#541e26","#82303a"].map(hex);

  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const tag = new Uint8Array(S * S);
  const cx = 82, cy = 82, invS = Math.SQRT1_2;

  function drawSeg(uc, vc, uLen, vW, z, tId, ramp, isTip = false) {
    const sx = cx + uc * invS + vc * invS;
    const sy = cy - uc * invS + vc * invS;
    const rad = Math.ceil(Math.max(uLen, vW)) + 2;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const px = Math.round(sx + dx), py = Math.round(sy + dy);
        if (px < 8 || px >= S - 8 || py < 8 || py >= S - 8) continue;
        const u = (px - sx) * invS - (py - sy) * invS;
        const v = (px - sx) * invS + (py - sy) * invS;
        const maxU = uLen * 0.5;
        if (Math.abs(u) > maxU) continue;
        const hw = isTip ? vW * Math.pow(clamp(1 - (u + maxU) / (uLen), 0, 1), 0.72) : vW;
        if (Math.abs(v) > hw || hw < 0.25) continue;
        const i = py * S + px;
        if (z < dep[i]) continue;
        dep[i] = z; tag[i] = tId;
        const val = (v < 0 ? 0.68 : 0.36) + (Math.abs(v) < 1.2 ? 0.22 : 0) + (Math.abs(u) > maxU - 1.2 ? -0.18 : 0);
        col[i] = rampC(ramp, clamp(val, 0, 1), px, py, 0.26);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const flex = (t >= 6 && t < 32) ? Math.sin(((t - 6) / 26) * Math.PI) : 0;
    const wavePh = ((t - 6) / 26) * Math.PI * 2;
    col.fill(0); dep.fill(-1e9); tag.fill(0); data.fill(0);

    // Hilt grip & pommel
    drawSeg(-44, 0, 34, 4.8, 2.0, 1, GRIP);
    drawSeg(-65, 0, 12, 7.6, 3.0, 2, GOLD);
    // Gold crossguard
    drawSeg(-24, 0, 8.5, 22, 3.4, 3, GOLD);
    drawSeg(-22, 0, 11, 10, 3.8, 3, GOLD);

    // 7 articulated interlocking silver blade segments + golden hinge links!
    const segCount = 7;
    for (let k = 0; k < segCount; k++) {
      const gap = flex * (k > 0 ? 2.4 : 0.5);
      const u = -12 + k * (12.2 + gap);
      const waveV = k >= 2 ? Math.sin(wavePh - k * 0.72) * flex * (k * 2.1) : 0;
      const w = 9.8 - k * 0.6;
      const isTip = (k === segCount - 1);
      // Connecting gold chain link behind segment
      if (k > 0) {
        const pu = -12 + (k - 1) * (12.2 + flex * (k > 1 ? 2.4 : 0.5));
        const pv = (k - 1) >= 2 ? Math.sin(wavePh - (k - 1) * 0.72) * flex * ((k - 1) * 2.1) : 0;
        drawSeg((u + pu) * 0.5, (waveV + pv) * 0.5, 8.5, 2.8, 1.5, 20 + k, GOLD);
      }
      drawSeg(u, waveV, isTip ? 16 : 10.6, w, 2.5 + k * 0.05, 4 + k, SIL, isTip);
    }

    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (tag[i]) {
          const tId = tag[i], d = dep[i];
          const crease = (tag[i - 1] && tag[i - 1] !== tId && dep[i - 1] > d + 0.4) ||
                         (tag[i + 1] && tag[i + 1] !== tId && dep[i + 1] > d + 0.4) ||
                         (tag[i - S] && tag[i - S] !== tId && dep[i - S] > d + 0.4) ||
                         (tag[i + S] && tag[i + S] !== tId && dep[i + S] > d + 0.4);
          data[i] = crease ? OUT_D : col[i];
        } else if (tag[i - 1] || tag[i + 1] || tag[i - S] || tag[i + S]) {
          data[i] = y < 68 ? OUT_L : OUT_D;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return whipsword_hi;
}
]);
