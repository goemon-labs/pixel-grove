window.pixelBatch("2731-iso",[
function(){
const champagne_flute_iso = (() => {
  // シャンパン　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#20202a", // 1 outline
    "#6882a2", // 2 glass deep shade
    "#a0bcda", // 3 glass mid
    "#d6e8f8", // 4 glass rim light
    "#fdfeff", // 5 glass bright highlight
    "#b8a24a", // 6 champagne deep gold shadow
    "#e0cc6c", // 7 champagne warm mid
    "#f8ec9e", // 8 champagne bright pale gold
    "#fffcd8"  // 9 champagne sparkling sheen
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function dot(c, x, y, z = 0) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function oval(c, cx, cy, rx, ry, z) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y, z);
    }
  }

  function fluteR(y) {
    if (y < 12 || y > 53) return 0;
    const v = (y - 12) / 41;
    if (v < 0.72) return 10.6 + Math.sin(v * Math.PI * 0.65) * 1.6;
    const u = (v - 0.72) / 0.28;
    return 12.1 * Math.sqrt(Math.max(0, 1 - u * u * 0.96));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const cx = 41, topY = 12, bowlBot = 53, surfY = 19, aspect = 0.43;

    // 1. Quarter-view broad glass base & slender stem
    for (let y = 73; y >= 67; y--) {
      const f = (73 - y) / 6;
      const r = 16.0 - f * 4.2;
      oval(y >= 72 ? 2 : (y >= 70 ? 3 : 4), cx, y - 4.0, r, r * aspect, 1);
    }
    for (let y = bowlBot - 1; y <= 65; y++) {
      dot(5, cx - 2, y, 2); dot(4, cx - 1, y, 2); dot(3, cx, y, 2); dot(2, cx + 1, y, 2);
    }
    // 2. Slender glass flute bowl filled with sparkling pale gold champagne
    const topR = fluteR(topY);
    for (let y = topY; y <= surfY + 2; y++) oval(y < topY + 3 ? 5 : 4, cx, y, fluteR(y), fluteR(y) * aspect, 1);
    for (let y = topY; y <= bowlBot; y++) {
      const hw = fluteR(y);
      if (hw < 1.3) continue;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 0.80) { dot(u < 0 ? 4 : 2, x, y, 3); continue; }
        if (y < surfY) { dot(u < -0.3 ? 4 : 3, x, y, 3); continue; }
        let c = 7;
        if (u > 0.42 || y > bowlBot - 3.5) c = 6;
        else if (u < -0.25) c = 8;
        if (u > -0.58 && u < -0.20 && y > surfY + 4 && y < bowlBot - 6) c = 9;
        dot(c, x, y, 3);
      }
    }
    // 3. Central continuous thread of fine white rising bubbles
    for (let i = 0; i < 12; i++) {
      const u = ((t + i * (N / 12)) % N) / N;
      const by = (bowlBot - 4) - u * (bowlBot - 4 - surfY);
      const bx = cx + Math.sin(u * Math.PI * 5 + i) * 0.85;
      dot(5, bx, by, 4.0);
      if (i % 3 === 0) dot(9, bx + 1, by - 1, 3.9);
    }
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % N) / N;
      const by = (bowlBot - 10) - u * 24;
      const bx = cx + (i % 2 === 0 ? -3.2 : 3.2) + Math.sin(u * Math.PI * 3) * 0.6;
      dot(5, bx, by, 4.0);
    }
    // 4. Fizzy champagne surface ellipse
    const srx = fluteR(surfY) - 1.5, sry = srx * aspect;
    for (let y = Math.floor(surfY - sry); y <= Math.ceil(surfY + sry); y++) {
      for (let x = Math.ceil(cx - srx); x <= Math.floor(cx + srx); x++) {
        const u = (x - cx) / srx, v = (y - surfY) / sry;
        const rr = u * u + v * v;
        if (rr <= 1.0) dot(rr > 0.68 ? 5 : 9, x, y, 4.5);
      }
    }
    // 5. Crisp oval rim lip with twinkling sparkle star
    const rimRy = topR * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * (topR + 0.6);
      const y = topY + Math.sin(a) * (rimRy + 0.3);
      const front = Math.sin(a) >= 0;
      dot(Math.cos(a) < 0.25 ? 5 : 4, x, y, front ? 6.0 : 2.6);
      if (front) dot(2, x, y + 1, 6.0);
    }
    if ((t % 24) < 12) {
      const sg = Math.abs(Math.sin(p * 2)) > 0.4;
      const sx = cx + 8, sy = topY + 2;
      dot(5, sx, sy, 6.8);
      if (sg) {
        dot(5, sx - 1, sy, 6.8); dot(5, sx + 1, sy, 6.8);
        dot(5, sx, sy - 1, 6.8); dot(5, sx, sy + 1, 6.8);
      }
    }
    // 6. Slender vertical glass specular streak
    for (let y = topY + 6; y <= bowlBot - 5; y++) {
      const hw = fluteR(y);
      if (hw < 3) continue;
      dot(5, Math.round(cx - hw * 0.60), y, 6.2);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return champagne_flute_iso;
},
function(){
const ochoko_sake_iso = (() => {
  // おちょこの日本酒　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#1c1e30", // 1 outline
    "#7886a2", // 2 porcelain deep shadow
    "#a6b4ce", // 3 porcelain cool shade
    "#d2daec", // 4 porcelain mid
    "#f0f4fa", // 5 porcelain light
    "#fffef8", // 6 porcelain bright highlight
    "#2048a4", // 7 deep cobalt blue
    "#4478d6", // 8 clear blue submerged through sake
    "#d4e6f8", // 9 subtle clear sake tint
    "#ffffff"  // 10 bright ripple highlight
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) ink[yi * size + xi] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    data.fill(0);

    const cx = 40, rimY = 33, rx = 28.5, ry = 15.2, botY = 63, footR = 15.2, footRy = 6.2;

    // 1. Classic porcelain ring foot (koudai)
    for (let y = botY - 2; y <= botY + 7; y++) {
      const hw = footR - Math.max(0, y - botY) * 0.35;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = botY + 1.5 + Math.sqrt(Math.max(0, 1 - u * u)) * footRy;
        if (y > bArc) continue;
        dot(y > bArc - 1.5 ? 2 : (u < -0.25 ? 4 : 3), x, y);
      }
    }
    // 2. Flared rounded white porcelain exterior
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const curve = Math.pow(Math.max(0, 1 - Math.pow(v, 1.85)), 0.48);
      const hw = footR + (rx - footR) * curve;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (footRy * 0.9 + 2.2 * (1 - v));
        if (y > bArc) continue;
        let c = 5;
        if (u < -0.55) c = 6;
        else if (u < 0.08) c = 5;
        else if (u < 0.50) c = 4;
        else c = 3;
        if (u > 0.72 || y > bArc - 2.6) c = 2;
        if (u > -0.66 && u < -0.44 && v > 0.25 && v < 0.70) c = 6;
        dot(c, x, y);
      }
    }
    // 3. Inside porcelain cavity with clear sake + crisp cobalt double-ring janome pattern!
    const irx = 24.8, iry = 12.6;
    const ripR = 0.22 + 0.42 * (0.5 + 0.5 * Math.sin(p));
    for (let y = Math.round(rimY - iry); y <= Math.round(rimY + iry); y++) {
      for (let x = Math.round(cx - irx); x <= Math.round(cx + irx); x++) {
        const nx = (x - cx) / irx, ny = (y - rimY) / iry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = ny < -0.18 ? 4 : 5;
        if (ny < -0.60) c = 3;
        else if (d > 0.80 && ny > 0.22) c = 4;
        if (ny > -0.58 && d < 0.88 && ((x + y) % 6 === 0) && c === 5) c = 9;
        // Double concentric cobalt janome rings subtly warped by gentle ripples
        const wx = Math.sin(ny * 7.0 + p) * 0.042;
        const wy = Math.cos(nx * 7.0 - p) * 0.042;
        const r = Math.hypot((nx + wx) * 0.92, (ny - 0.04 + wy) * 1.12);
        if ((r >= 0.55 && r <= 0.69) || (r >= 0.27 && r <= 0.40)) c = ny > 0.14 ? 7 : 8;
        if (Math.abs(Math.hypot(nx, ny * 1.08) - ripR) < 0.048 && ny > -0.58 && d < 0.85 && c !== 7 && c !== 8) c = 10;
        dot(c, x, y);
      }
    }
    dot(10, cx - 11, rimY + 1); dot(10, cx - 10, rimY + 1); dot(10, cx - 9, rimY + 2);
    // 4. Outer porcelain rim ellipse
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 0.5); x <= Math.round(cx + rx + 0.5); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.78) {
          let c = 6;
          if (ny > 0.35 && nx > 0.35) c = 4;
          else if (d > 0.92 && ny > 0.15) c = 3;
          dot(c, x, y);
        }
      }
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ochoko_sake_iso;
},
function(){
const masu_sake_iso = (() => {
  // 升酒　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#281a12", // 1 outline
    "#885e34", // 2 wood deep corner / shadow
    "#b0824c", // 3 wood right shaded face
    "#d6ac6e", // 4 wood left sunlit face
    "#eece94", // 5 wood bright top rim edge
    "#fae4b8", // 6 wood inner lip highlight
    "#6684a6", // 7 glass deep shade
    "#9ebcdc", // 8 glass cool mid
    "#d6eafa", // 9 glass rim light
    "#ffffff"  // 10 crystal sake dome & glint
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) ink[yi * size + xi] = c;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    data.fill(0);

    const cx = 40, baseY = 48, halfD = 26, halfY = 13, wallH = 24;

    // 1. Back walls of true 2:1 isometric hinoki cypress square masu box
    for (let y = baseY - halfY * 2 - 2; y <= baseY - halfY; y++) {
      for (let x = cx - halfD; x <= cx + halfD; x++) {
        const dx = x - cx, dy = y - (baseY - halfY);
        const dL = Math.abs(dx / halfD) + Math.abs(dy / halfY);
        if (dL <= 1.0 && dy <= 0) dot(dL > 0.78 ? 5 : 2, x, y);
      }
    }
    for (let y = baseY - halfY * 2 + 2; y <= baseY - 2; y++) {
      for (let x = cx - (halfD - 4); x <= cx + (halfD - 4); x++) {
        const dx = x - cx, dy = y - (baseY - halfY);
        const dL = Math.abs(dx / (halfD - 4)) + Math.abs(dy / (halfY - 2));
        if (dL <= 0.96 && dL > 0.72) dot(2, x, y);
      }
    }

    // 2. Clear glass seated inside masu with overflowing domed sake meniscus (mokkiri!)
    const topY = 16, botY = 48, rx = 16.5, ry = 6.8;
    for (let y = topY; y <= botY; y++) {
      const v = (y - topY) / (botY - topY);
      const hw = rx - v * 2.4;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 0.86) { dot(u < 0 ? 9 : 7, x, y); continue; }
        let c = 8;
        if (u > 0.48) c = 7;
        else if (u < -0.30) c = 9;
        if (y === topY + 3 && Math.abs(u) < 0.85) c = 7;
        if (Math.sin(y * 0.45 + u * 3.0) > 0.55 && u < 0.25) c = 10;
        dot(c, x, y);
      }
    }
    const domeLift = 2.0 + Math.sin(p) * 0.8;
    for (let y = Math.round(topY - ry - 4); y <= Math.round(topY + ry + 2); y++) {
      for (let x = Math.round(cx - rx - 0.5); x <= Math.round(cx + rx + 0.5); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - (topY - domeLift * (1 - nx * nx))) / ry;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        dot(d > 0.80 ? (ny > 0 ? 10 : 7) : (nx < -0.15 && ny < 0.15 ? 10 : (nx > 0.35 ? 8 : 9)), x, y);
      }
    }
    for (let x = cx - 10; x <= cx - 1; x++) dot(10, x, topY - 1);
    for (let y = topY + 5; y <= botY - 6; y++) {
      const lx = Math.round(cx - rx * 0.64);
      dot(10, lx, y);
      if (y % 4 !== 0 && y < botY - 10) dot(9, lx + 1, y);
    }
    // Crystal sake droplet sliding smoothly down outer glass into masu
    const dp = ((t + 10) % N) / N;
    const dy = topY + 5 + dp * 23;
    const dx = cx + 9;
    dot(10, dx, dy - 1);
    dot(9, dx - 1, dy); dot(10, dx, dy); dot(7, dx + 1, dy);
    dot(7, dx, dy + 1);

    // 3. Front two wooden walls of the isometric masu box with interlocking finger joints!
    const topYWall = baseY - halfY, frontY = baseY;
    for (let dy2 = 0; dy2 <= wallH; dy2++) {
      for (let x = cx - halfD; x <= cx; x++) {
        const u = (x - (cx - halfD)) / halfD;
        const y = Math.round(topYWall + u * (frontY - topYWall) + dy2);
        const grain = ((y + (x >> 3)) % 5 === 0);
        let c = grain ? 3 : 4;
        if (dy2 < 3) c = 5;
        else if (dy2 === wallH) c = 2;
        if (x > cx - 4 && ((dy2 >> 2) % 2 === 0)) c = 3;
        dot(c, x, y);
      }
      for (let x = cx + 1; x <= cx + halfD; x++) {
        const u = (x - cx) / halfD;
        const y = Math.round(frontY - u * (frontY - topYWall) + dy2);
        const grain = ((y + (x >> 3)) % 5 === 0);
        let c = grain ? 2 : 3;
        if (dy2 < 3) c = 4;
        else if (dy2 === wallH) c = 2;
        if (x < cx + 4 && ((dy2 >> 2) % 2 === 1)) c = 4;
        dot(c, x, y);
      }
    }
    for (let x = cx - halfD; x <= cx + halfD; x++) {
      const dist = Math.abs(x - cx) / halfD;
      const y = Math.round(frontY - dist * (frontY - topYWall));
      dot(x <= cx ? 6 : 5, x, y);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return masu_sake_iso;
},
function(){
const highball_glass_iso = (() => {
  // ハイボール　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#201818", // 1 outline
    "#6280a0", // 2 glass deep shade
    "#9ab8d6", // 3 glass mid
    "#d2e8f8", // 4 glass rim light
    "#fdfeff", // 5 glass bright highlight
    "#a66c16", // 6 highball deep amber shadow
    "#d69826", // 7 highball warm amber mid
    "#f4c648", // 8 highball bright gold
    "#ffec92", // 9 sparkling pale highlight
    "#a4cee4", // 10 ice cool shadow
    "#d8f0fa", // 11 ice mid
    "#fafeff", // 12 ice glint
    "#ce9412", // 13 lemon rind shade
    "#f8d630", // 14 lemon bright peel
    "#fff494"  // 15 lemon juicy pulp
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function dot(c, x, y, z = 0) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function oval(c, cx, cy, rx, ry, z) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y, z);
    }
  }

  function drawLemon(lx, ly, ang, z) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const rx = dx * c + dy * s, ry = -dx * s + dy * c;
        if (ry > 1.4) continue;
        const d = Math.hypot(rx, ry);
        if (d > 8.6) continue;
        let col = 15;
        if (d > 7.8) col = 1;
        else if (d > 6.6) col = ry < -2.0 ? 14 : 13;
        else if (d > 5.6) col = 12;
        else if (Math.abs(rx) < 0.7 || Math.abs(Math.abs(rx) - Math.abs(ry) * 0.9) < 0.6) col = 12;
        dot(col, lx + dx, ly + dy, z);
      }
    }
  }

  function drawIce(ix, iy, sz, rot, z) {
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let v = -sz; v <= sz; v += 0.5) {
      for (let u = -sz; u <= sz; u += 0.5) {
        if (Math.abs(u) > sz - 0.9 && Math.abs(v) > sz - 0.9) continue;
        const x = ix + u * cr - v * sr;
        const y = iy + (u * sr + v * cr) * 0.68;
        let c = 11;
        if (Math.abs(u) > sz - 0.85 || Math.abs(v) > sz - 0.85) c = 1;
        else if (u > sz - 1.6 || v > sz - 1.6) c = 10;
        else if (u + v < -sz * 0.3) c = 12;
        dot(c, x, y, z);
      }
    }
  }

  const bubbles = [
    [-8, 0, 1], [3, 5, 2], [-2, 11, 1], [6, 17, 2], [-5, 22, 1], [1, 28, 2],
    [8, 34, 1], [-7, 40, 2], [4, 9, 1], [-1, 25, 1], [-9, 31, 1]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const cx = 35, r = 18.8, topY = 18, botY = 65, surfY = 26, aspect = 0.43;

    // 1. Thick heavy C-shaped glass mug handle on right
    const hx = cx + 18.5, hy = 44;
    for (let dy = -16; dy <= 17; dy++) {
      for (let dx = -2; dx <= 15; dx++) {
        const dO = (dx / 12.2) ** 2 + ((dy - dx * 0.1) / 15.2) ** 2;
        const dI = ((dx - 0.8) / 5.8) ** 2 + ((dy - dx * 0.1) / 9.2) ** 2;
        if (dO <= 1.0 && dI >= 1.0 && dx > -1.5) {
          let c = 4;
          if (dy < -8.5 || dx < 2) c = 5;
          else if (dy > 8.5 || dx > 9.0) c = 2;
          else if (dInnerCheck(dI)) c = 3;
          dot(c, hx + dx, hy + dy, 2.2);
        }
      }
    }
    function dInnerCheck(v) { return v < 1.32; }

    // 2. Back rim & heavy faceted glass base slab
    for (let y = botY + 3; y >= botY - 2; y--) {
      const rr = r + (y > botY ? 0.3 : 0);
      oval(y >= botY + 2 ? 2 : (y >= botY ? 3 : 4), cx, y, rr, rr * aspect, 1);
    }
    for (let y = topY; y <= surfY + 2; y++) oval(y < topY + 3 ? 5 : 4, cx, y, r, r * aspect, 1);

    // 3. Heavy beer-mug highball body with vertical dimples & sparkling golden amber liquid
    for (let y = surfY - 2; y <= botY + 2; y++) {
      const rLiq = r - 2.0;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.4;
        if (y < surfY - 0.5 || y > botCurve + 1.4) continue;
        if (y > botCurve - 3.6) {
          const dimple = Math.sin(u * 10.0) > 0.35;
          dot(y > botCurve ? 2 : (dimple ? 5 : 3), x, y, 3);
          continue;
        }
        if (Math.abs(u) > rLiq / r) { dot(u < -0.86 ? 5 : (u > 0.86 ? 2 : 4), x, y, 3); continue; }
        let c = 7;
        if (u > 0.46 || y > botCurve - 6.8) c = 6;
        else if (u < -0.32) c = 8;
        if (u > -0.60 && u < -0.22 && y > surfY + 6 && y < botCurve - 9) c = 9;
        if (y > 49 && Math.abs(Math.sin(u * 9.5)) > 0.90 && u < 0.3) c = 9;
        dot(c, x, y, 3);
      }
    }
    // Highball meniscus ellipse
    const srx = r - 2.0, sry = srx * aspect;
    for (let y = Math.floor(surfY - sry); y <= Math.ceil(surfY + sry); y++) {
      for (let x = Math.ceil(cx - srx); x <= Math.floor(cx + srx); x++) {
        const u = (x - cx) / srx, v = (y - surfY) / sry;
        const rr = u * u + v * v;
        if (rr <= 1.0) dot(rr > 0.78 ? 9 : (u < -0.2 ? 9 : 8), x, y, 4.2);
      }
    }
    // 4. Bobbing ice cubes & tucked yellow lemon wedge
    drawLemon(cx + 6.8, surfY + 1.0 + Math.cos(p) * 1.4, -0.35 + Math.sin(p) * 0.08, 4.9);
    drawIce(cx - 6.2, surfY + 0.8 + Math.sin(p) * 1.4, 5.0, 0.25 + Math.sin(p) * 0.08, 5.1);
    drawIce(cx + 1.0, 44.0 + Math.cos(p + 1.0) * 1.3, 4.8, -0.22 + Math.cos(p) * 0.07, 4.0);
    // 5. Energetic fizzing bubbles rushing upward
    for (let k = 0; k < bubbles.length; k++) {
      const [bx0, off, sp] = bubbles[k];
      const u = ((t * sp + off) % N) / N;
      const by = (botY - 4) - u * (botY - 4 - surfY);
      const bx = cx + bx0 + Math.sin(u * Math.PI * 4 + off) * 1.1;
      dot(5, bx, by, 5.4);
      if (off % 3 === 0) dot(9, bx + 1, by, 5.3);
    }
    // 6. Front rim lip & vertical glass highlight
    const rimRx = r + 1.0, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? 4 : 3, x, y - 1, 7.0);
      dot(front ? (Math.cos(a) < 0.25 ? 5 : 4) : 4, x, y, 7.0);
      dot(front ? 2 : 3, x, y + 1, 7.0);
    }
    for (let y = 32; y <= 61; y++) {
      const lx = Math.round(cx - r * 0.66);
      if (y < 54) { dot(5, lx, y, 6.6); dot(4, lx + 1, y, 6.6); }
      else dot(4, lx, y, 6.6);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return highball_glass_iso;
},
function(){
const mojito_cocktail_iso = (() => {
  // モヒート　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#14221e", // 1 outline
    "#6282a0", // 2 glass deep shade
    "#9abcda", // 3 glass mid
    "#cce8f8", // 4 glass rim light / clear soda
    "#fcfeff", // 5 bright white glint / bubble
    "#9ecee0", // 6 crushed ice shadow
    "#d6f2fc", // 7 crushed ice bright face
    "#1a5e2a", // 8 mint deep shade
    "#30923e", // 9 mint rich green
    "#5ec656", // 10 mint bright leaf
    "#9ee884", // 11 mint leaf highlight
    "#28762a", // 12 lime rind dark
    "#5eba3c", // 13 lime bright rind
    "#b0e870", // 14 lime juicy pulp
    "#e8faca"  // 15 lime segment pith
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function dot(c, x, y, z = 0) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function oval(c, cx, cy, rx, ry, z) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y, z);
    }
  }

  const cx = 41, topY = 23, botY = 66, aspect = 0.43;
  function rAt(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 18.5 - v * 3.8;
  }

  function drawMintLeaf(mx, my, ang, len, wid, z) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let dy = -len; dy <= len; dy++) {
      for (let dx = -wid; dx <= wid; dx++) {
        const u = dx / wid, v = dy / len;
        if (Math.abs(v) > 1.0) continue;
        const prof = Math.sin((1 - Math.abs(v)) * Math.PI * 0.5) * 1.05;
        if (Math.abs(u) > prof) continue;
        const rx = mx + dx * c - dy * s, ry = my + dx * s + dy * c;
        let col = 9;
        if (Math.abs(u) < 0.16) col = 11;
        else if (u > 0.35 || v > 0.35) col = 8;
        else if (u < -0.2 && v < 0.1) col = 10;
        dot(col, rx, ry, z);
      }
    }
  }

  function drawLimeWheel(lx, ly, r, z) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.6) continue;
        let col = 14;
        if (d > r) col = 1;
        else if (d > r - 1.6) col = dy > 1 ? 12 : 13;
        else if (d > r - 2.4) col = 15;
        else if (d < 1.3) col = 15;
        else if (Math.abs(dx) < 0.6 || Math.abs(dy) < 0.6 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.7) col = 15;
        dot(col, lx + dx, ly + dy, z);
      }
    }
  }

  const bubbles = [
    [-7, 0], [2, 7], [-2, 14], [5, 21], [-5, 28], [0, 35], [7, 41], [-6, 11]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const sway = Math.sin(p) * 0.15;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const surfY = 29, topRx = rAt(topY), botRx = rAt(botY);

    for (let y = botY + 3; y >= botY - 2; y--) {
      const r = botRx + (y > botY ? 0.3 : 0);
      oval(y >= botY + 2 ? 2 : (y >= botY ? 3 : 4), cx, y, r, r * aspect, 1);
    }
    for (let y = topY; y <= surfY + 2; y++) oval(y < topY + 3 ? 5 : 4, cx, y, rAt(y), rAt(y) * aspect, 1);

    // Tall clear glass with sparkling faceted crushed ice crystals
    for (let y = surfY - 2; y <= botY + 1; y++) {
      const r = rAt(y), rLiq = r - 1.8;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.4;
        if (y < surfY - 0.5 || y > botCurve + 1.4) continue;
        if (Math.abs(u) > rLiq / r) { dot(u < -0.85 ? 5 : (u > 0.85 ? 2 : 4), x, y, 3); continue; }
        if (y > botCurve - 1.2) { dot(y > botCurve ? 2 : 3, x, y, 3); continue; }
        const cell = ((Math.floor(x / 4) * 13 + Math.floor(y / 4) * 29) % 7);
        let c = 4;
        if (y < surfY + 14 || y > botCurve - 12) {
          c = (cell === 0 || cell === 2) ? 5 : ((cell === 1 || cell === 4) ? 7 : (cell === 3 ? 6 : 4));
        } else {
          c = u > 0.45 ? 3 : (u < -0.3 ? 4 : 3);
          if (cell === 0 || cell === 5) c = 7;
        }
        dot(c, x, y, 3);
      }
    }
    // Crushed ice top meniscus surface
    const srx = rAt(surfY) - 1.8, sry = srx * aspect;
    for (let y = Math.floor(surfY - sry); y <= Math.ceil(surfY + sry); y++) {
      for (let x = Math.ceil(cx - srx); x <= Math.floor(cx + srx); x++) {
        const u = (x - cx) / srx, v = (y - surfY) / sry;
        if (u * u + v * v <= 1.0) {
          const c = ((Math.floor(x / 3) * 7 + Math.floor(y / 3) * 11) % 3 === 0) ? 5 : 7;
          dot(c, x, y, 4.0);
        }
      }
    }
    // Suspended lime slice & muddled mint leaves inside glass
    drawLimeWheel(cx + 5.0, 50, 7.6, 3.8);
    drawMintLeaf(cx - 6.0, 41, -0.55, 6.5, 3.4, 3.7);
    drawMintLeaf(cx + 2.2, 36, 0.72, 6.5, 3.2, 3.7);
    // Rising sparkling soda bubbles
    for (let k = 0; k < bubbles.length; k++) {
      const [bx0, off] = bubbles[k];
      const u = ((t + off) % N) / N;
      const by = (botY - 3) - u * (botY - 3 - surfY);
      const bx = cx + bx0 + Math.sin(u * Math.PI * 4 + off) * 1.4;
      dot(5, bx, by, 4.4);
    }
    // Lush swaying mint sprig & lime wheel perched on top
    drawLimeWheel(cx + 9.5, 22.5, 7.8, 5.2);
    drawMintLeaf(cx - 8.5, 16.5, -0.75 + sway, 8.0, 4.0, 5.4);
    drawMintLeaf(cx - 1.5, 14.5, 0.25 + sway, 8.0, 4.0, 5.5);
    drawMintLeaf(cx - 4.2, 21.0, -0.1 + sway * 0.5, 5.5, 3.2, 5.6);

    // Rim lip & glass highlight
    const rimRx = topRx + 1.0, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? (Math.cos(a) < 0.25 ? 5 : 4) : 4, x, y, front ? 6.4 : 2.5);
      if (front) dot(2, x, y + 1, 6.4);
    }
    for (let y = 34; y <= 63; y++) {
      const r = rAt(y), lx = Math.round(cx - r * 0.65);
      if (y < 56) { dot(5, lx, y, 6.7); dot(4, lx + 1, y, 6.7); }
      else dot(4, lx, y, 6.7);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mojito_cocktail_iso;
},
function(){
const tropical_cocktail_iso = (() => {
  // トロピカルカクテル　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#24121c", // 1 outline
    "#6680a0", // 2 glass deep shade
    "#9ebad8", // 3 glass mid
    "#d4e8f8", // 4 glass rim light
    "#fdfeff", // 5 glass bright highlight
    "#a41a28", // 6 bottom deep ruby red
    "#e03436", // 7 bottom vivid red
    "#ee7a1c", // 8 middle rich orange
    "#fcae30", // 9 middle bright orange
    "#fcd83e", // 10 top sunny yellow
    "#fff494", // 11 top glowing highlight
    "#c28618", // 12 pineapple rind
    "#f8ce3e", // 13 pineapple flesh
    "#ffee8c", // 14 pineapple glint
    "#ce2c72", // 15 umbrella magenta stripe
    "#fc74ac", // 16 umbrella bright pink stripe
    "#34bac6", // 17 umbrella cyan stripe
    "#c0905c"  // 18 wooden toothpick shaft
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function dot(c, x, y, z = 0) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function oval(c, cx, cy, rx, ry, z) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y, z);
    }
  }

  function drawPineapple(px, py, z) {
    for (let dy = -10; dy <= 5; dy++) {
      for (let dx = -2; dx <= 11; dx++) {
        if (dx < 0 || dx + dy * 0.8 > 9.4 || dx - dy * 0.9 < 0.5) continue;
        let c = 13;
        if (dx + dy * 0.8 > 7.6) c = 12;
        else if (dx < 4.5 && dy < 0) c = 14;
        dot(c, px + dx, py + dy, z);
      }
    }
  }

  function drawUmbrella(cx, p, z) {
    const twirl = Math.sin(p);
    const ux = cx - 13, uy = 17;
    for (let s = 0; s <= 20; s++) dot(18, ux + s * 0.30, uy + 1 + s * 0.90, z - 0.1);
    for (let dy = -8; dy <= 1; dy++) {
      const w = (dy + 8) * 1.18;
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        const px = ux - 1 + dx * 0.94 + dy * 0.34;
        const py = uy + dy * 0.94 - dx * 0.34;
        const seg = Math.floor(((dx + w) / Math.max(1, w * 2)) * 3 + (twirl * 0.65 + 3)) % 3;
        let c = seg === 0 ? 16 : (seg === 1 ? 17 : 15);
        if (dy === -8) c = 18;
        if (dy === 1) c = seg === 1 ? 17 : 15;
        dot(c, px, py, z);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const cx = 40, topY = 29, bowlBot = 59, surfY = 34, topR = 16.0, aspect = 0.44;

    // 1. Stemmed pedestal foot
    for (let y = 73; y >= 67; y--) {
      const f = (73 - y) / 6;
      const r = 16.2 - f * 4.2;
      oval(y >= 72 ? 2 : (y >= 70 ? 3 : 4), cx, y - 4.0, r, r * aspect, 1);
    }
    for (let y = bowlBot - 1; y <= 65; y++) {
      dot(5, cx - 2, y, 2); dot(4, cx - 1, y, 2); dot(3, cx, y, 2); dot(2, cx + 1, y, 2);
    }
    // 2. Rounded tropical glass bowl with 3 sunset layers (red -> orange -> yellow)
    for (let y = topY; y <= bowlBot; y++) {
      const v = (y - topY) / (bowlBot - topY);
      const bulge = Math.sin(v * Math.PI) * 5.8;
      const hw = Math.max(4.8, topR + bulge - Math.pow(v, 2.5) * 11.2);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 0.87) { dot(u < 0 ? 4 : 2, x, y, 3); continue; }
        const wave = Math.sin(u * 4.2 + p) * 1.1;
        if (y < surfY + wave) { dot(u < -0.3 ? 4 : 3, x, y, 3); continue; }
        const dither = ((x & 1) ^ (y & 1)) * 1.4;
        const yy = y + wave * 0.7 + dither;
        let c = 10;
        if (yy > 50.0) c = u > 0.38 ? 6 : 7;
        else if (yy > 41.5) c = u > 0.42 ? 8 : 9;
        else c = u < -0.25 ? 11 : 10;
        dot(c, x, y, 3);
      }
    }
    // 3. Sunny yellow liquid meniscus
    const srx = topR - 2.0, sry = srx * aspect;
    for (let y = Math.floor(surfY - sry); y <= Math.ceil(surfY + sry); y++) {
      for (let x = Math.ceil(cx - srx); x <= Math.floor(cx + srx); x++) {
        const u = (x - cx) / srx, v = (y - surfY) / sry;
        if (u * u + v * v <= 1.0) dot(u < 0.2 ? 11 : 10, x, y, 4.2);
      }
    }
    // 4. Golden pineapple wedge on right rim & twirling paper umbrella on left rim
    drawPineapple(cx + 12.0, 27, 5.2);
    drawUmbrella(cx, p, 5.8);
    // 5. Crisp oval glass rim lip & curved glass specular streak
    const rimRy = topR * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * (topR + 0.6);
      const y = topY + Math.sin(a) * (rimRy + 0.3);
      const front = Math.sin(a) >= 0;
      dot(Math.cos(a) < 0.25 ? 5 : 4, x, y, front ? 6.2 : 2.6);
      if (front) dot(2, x, y + 1, 6.2);
    }
    for (let y = topY + 7; y <= bowlBot - 6; y++) {
      const v = (y - topY) / (bowlBot - topY);
      const hw = Math.max(4.8, topR + Math.sin(v * Math.PI) * 5.8 - Math.pow(v, 2.5) * 11.2);
      const lx = Math.round(cx - hw * 0.66);
      dot(5, lx, y, 6.5);
      if (y % 4 !== 0 && y < bowlBot - 12) dot(4, lx + 1, y, 6.5);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return tropical_cocktail_iso;
},
function(){
const martini_cocktail_iso = (() => {
  // マティーニ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#1c202a", // 1 outline
    "#6882a2", // 2 glass deep shade
    "#a0bcda", // 3 glass mid
    "#d6eaf8", // 4 glass light / icy liquid
    "#fdfeff", // 5 glass bright sparkle highlight
    "#ac8456", // 6 pick shaft
    "#e2c086", // 7 pick bead top
    "#345c22", // 8 olive dark shadow
    "#629234", // 9 olive rich green mid
    "#98c456", // 10 olive bright highlight
    "#d63034", // 11 red pimento center
    "#fc7e78"  // 12 pimento glint
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function dot(c, x, y, z = 0) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function oval(c, cx, cy, rx, ry, z) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y, z);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const cx = 41, topY = 23, coneBot = 49, topR = 27.5, aspect = 0.42;
    const liqBase = 29, tilt = Math.sin(p) * 2.4;

    // 1. Wide quarter-view glass base & slender stem
    for (let y = 73; y >= 67; y--) {
      const f = (73 - y) / 6;
      const r = 17.5 - f * 4.5;
      oval(y >= 72 ? 2 : (y >= 70 ? 3 : 4), cx, y - 4.0, r, r * aspect, 1);
    }
    for (let y = coneBot - 1; y <= 65; y++) {
      dot(5, cx - 2, y, 2); dot(4, cx - 1, y, 2); dot(3, cx, y, 2); dot(2, cx + 1, y, 2);
    }
    // 2. Inverted-triangle martini cone bowl
    for (let y = topY; y <= coneBot; y++) {
      const v = (y - topY) / (coneBot - topY);
      const hw = topR * (1 - v) + 2.4 * v;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        if (Math.abs(u) > 0.88 - v * 0.04) { dot(u < 0 ? 4 : 2, x, y, 3); continue; }
        const ly = liqBase + u * tilt;
        if (y < ly) { dot(u < -0.4 ? 4 : 3, x, y, 3); continue; }
        let c = 4;
        if (u > 0.42 || y > coneBot - 5) c = 3;
        else if (u < -0.35) c = 5;
        if (u > 0.70) c = 2;
        dot(c, x, y, 3);
      }
    }
    // 3. Back interior glass wall & crystal tilting liquid meniscus
    const hwL = topR * (1 - (liqBase - topY) / (coneBot - topY)) + 1.0;
    const lry = hwL * aspect * 0.86;
    for (let y = Math.floor(liqBase - lry - 4); y <= Math.ceil(liqBase + lry + 4); y++) {
      for (let x = Math.ceil(cx - hwL); x <= Math.floor(cx + hwL); x++) {
        const u = (x - cx) / hwL;
        const v = (y - (liqBase + u * tilt)) / lry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        dot(rr > 0.80 ? 5 : (u < -0.2 ? 5 : 4), x, y, 4.2);
      }
    }
    // 4. Cocktail pick piercing plump green olive with red pimento eye
    const ox = cx + 2, oy = liqBase + 1.2 + Math.sin(p) * 0.7;
    for (let s = 0; s <= 26; s++) {
      const px = cx + 16 - s * 0.74;
      const py = 11 + s * 0.82;
      dot(6, px, py, s <= 13 ? 5.6 : 4.5);
      if (s === 0) {
        dot(7, px - 1, py, 5.8); dot(7, px + 1, py, 5.8); dot(7, px, py - 1, 5.8);
      }
    }
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = (dx / 5.4) ** 2 + (dy / 4.6) ** 2;
        if (d > 1.15) continue;
        let c = 9;
        if (d > 0.92) c = 1;
        else if (dx > 1.8 || dy > 1.8) c = 8;
        else if (dx < -1.0 && dy < 0.0) c = 10;
        const pd = ((dx + 1.6) / 2.0) ** 2 + ((dy - 0.5) / 2.0) ** 2;
        if (pd < 1.0 && d <= 0.92) c = pd < 0.35 ? 12 : 11;
        dot(c, ox + dx, oy + dy, 5.1);
      }
    }
    // 5. Crisp oval rim lip with twinkling glint
    const rimRy = topR * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const nx = Math.cos(a);
      const x = cx + nx * (topR + 0.6);
      const y = topY + Math.sin(a) * (rimRy + 0.3);
      const front = Math.sin(a) >= 0;
      dot(nx < 0.25 ? 5 : 4, x, y, front ? 6.2 : 2.6);
      if (front) dot(2, x, y + 1, 6.2);
    }
    if ((t % 24) < 10) {
      const sx = cx - 23, sy = topY + 2;
      dot(5, sx, sy, 6.8); dot(5, sx - 1, sy, 6.8); dot(5, sx + 1, sy, 6.8);
      dot(5, sx, sy - 1, 6.8); dot(5, sx, sy + 1, 6.8);
    }
    for (let y = topY + 5; y <= coneBot - 4; y++) {
      const v = (y - topY) / (coneBot - topY);
      const hw = topR * (1 - v) + 2.4 * v;
      dot(5, Math.round(cx - hw * 0.72), y, 6.4);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return martini_cocktail_iso;
},
function(){
const whiskey_rocks_iso = (() => {
  // ウイスキーロック　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#201212", // 1 outline
    "#6280a0", // 2 glass deep shade
    "#9ab8d6", // 3 glass mid
    "#d2e8f6", // 4 glass rim light
    "#fdfeff", // 5 glass bright highlight
    "#60260c", // 6 whiskey deep shadow
    "#964412", // 7 whiskey rich amber
    "#ce721e", // 8 whiskey luminous copper-gold
    "#f4b248", // 9 amber caustic reflection glow
    "#92b8d0", // 10 sphere cool shadow
    "#cce8f6", // 11 sphere mid
    "#f8feff"  // 12 sphere crisp glint
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function dot(c, x, y, z = 0) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function oval(c, cx, cy, rx, ry, z) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y, z);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const cx = 40, r = 24.4, topY = 24, botY = 60, surfY = 36, aspect = 0.44;

    // 1. Thick crystal slab base
    for (let y = botY + 3; y >= botY - 2; y--) {
      const rr = r + (y > botY ? 0.3 : 0);
      oval(y >= botY + 2 ? 2 : (y >= botY ? 3 : 4), cx, y, rr, rr * aspect, 1);
    }
    for (let y = topY; y <= surfY + 2; y++) oval(y < topY + 3 ? 5 : 4, cx, y, r, r * aspect, 1);

    // 2. Heavy low rocks glass filled with deep amber whiskey + caustic bottom bounce
    for (let y = surfY - 2; y <= botY + 2; y++) {
      const rLiq = r - 2.2;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.4;
        if (y < surfY - 0.5 || y > botCurve + 1.4) continue;
        if (y > botCurve - 5.2) {
          let c = 3;
          if (y > botCurve - 1.6) c = 2;
          else if (u < -0.25 && u > -0.78 && y < botCurve - 2.8) c = 5;
          const glow = Math.sin(u * 4.5 + p);
          if (y < botCurve - 2.8 && y > botCurve - 5.2 && glow > 0.2 && Math.abs(u) < 0.72) c = 9;
          else if (y < botCurve - 3.6 && Math.abs(u) < 0.6) c = 8;
          dot(c, x, y, 3);
          continue;
        }
        if (Math.abs(u) > rLiq / r) { dot(u < -0.86 ? 5 : (u > 0.86 ? 2 : 4), x, y, 3); continue; }
        let c = 7;
        if (u > 0.48 || y > botCurve - 8.2) c = 6;
        else if (u < -0.32) c = 8;
        if (u > -0.64 && u < -0.30 && y > surfY + 4 && y < botCurve - 9) c = 9;
        dot(c, x, y, 3);
      }
    }
    // 3. Large hand-carved crystal round ice sphere rotating & bobbing
    const icy = 37.5 + Math.sin(p) * 1.4, ir = 12.6, rot = Math.sin(p) * 0.48;
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > ir) continue;
        const nx = dx / ir, ny = dy / ir;
        let c = 11;
        if (dy > 1.4) {
          c = nx > 0.35 || ny > 0.6 ? 8 : 9;
          if (ny > 0.78) c = 7;
        } else {
          if (nx > 0.42 || ny > 0.35) c = 10;
          else if (nx < -0.20 && ny < 0.1) c = 12;
        }
        const facet = Math.cos((nx - rot * 0.6) * 5.0 + ny * 3.0);
        if (facet > 0.88 && d < ir - 2.0) c = 12;
        if (d > ir - 1.1) c = dy > 2.2 ? 6 : 1;
        dot(c, cx + dx, icy + dy, 4.9);
      }
    }
    // 4. Amber meniscus hugging around sphere
    const srx = r - 2.2, sry = srx * aspect;
    for (let y = Math.floor(surfY - sry); y <= Math.ceil(surfY + sry); y++) {
      for (let x = Math.ceil(cx - srx); x <= Math.floor(cx + srx); x++) {
        const u = (x - cx) / srx, v = (y - surfY) / sry;
        const rr = u * u + v * v;
        if (rr <= 1.0 && rr > 0.72) dot(v > 0 ? 9 : 6, x, y, 4.3);
      }
    }
    // 5. Front rim lip & vertical glass highlight
    const rimRx = r + 1.0, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? 4 : 3, x, y - 1, 7.0);
      dot(front ? (Math.cos(a) < 0.25 ? 5 : 4) : 4, x, y, 7.0);
      dot(front ? 2 : 3, x, y + 1, 7.0);
    }
    for (let y = 36; y <= 57; y++) {
      const lx = Math.round(cx - r * 0.72);
      if (y < 52) { dot(5, lx, y, 6.6); dot(4, lx + 1, y, 6.6); }
      else dot(4, lx, y, 6.6);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return whiskey_rocks_iso;
},
function(){
const plum_wine_glass_iso = (() => {
  // 梅酒ロック　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#201816", // 1 outline
    "#6480a0", // 2 glass deep shade
    "#9cb8d6", // 3 glass mid
    "#d4e8f8", // 4 glass rim light
    "#fdfeff", // 5 glass bright highlight
    "#a46412", // 6 umeshu deep amber shadow
    "#d69422", // 7 umeshu rich gold
    "#f4c642", // 8 umeshu glowing gold
    "#ffee8e", // 9 golden surface ring sheen
    "#a4cee4", // 10 ice shadow
    "#d8f0fa", // 11 ice mid
    "#fafeff", // 12 ice glint
    "#244820", // 13 ume dark shadow
    "#44762c", // 14 ume deep green mid
    "#7aa844"  // 15 ume soft highlight
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);
  const zbuf = new Float32Array(size * size);

  function dot(c, x, y, z = 0) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 2 || xi >= size - 2 || yi < 2 || yi >= size - 2) return;
    const i = yi * size + xi;
    if (z >= zbuf[i]) { zbuf[i] = z; ink[i] = c; }
  }

  function oval(c, cx, cy, rx, ry, z) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y, z);
    }
  }

  const cx = 40, topY = 23, botY = 63, aspect = 0.44;
  function rAt(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    if (v < 0.55) return 22.0 + Math.sin((v / 0.55) * Math.PI * 0.5) * 4.6;
    const u = (v - 0.55) / 0.45;
    return 26.6 * Math.sqrt(Math.max(0, 1 - u * u * 0.72));
  }

  function drawIce(ix, iy, sz, rot, z) {
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let v = -sz; v <= sz; v += 0.5) {
      for (let u = -sz; u <= sz; u += 0.5) {
        if (Math.abs(u) > sz - 0.9 && Math.abs(v) > sz - 0.9) continue;
        const x = ix + u * cr - v * sr;
        const y = iy + (u * sr + v * cr) * 0.68;
        let c = 11;
        if (Math.abs(u) > sz - 0.85 || Math.abs(v) > sz - 0.85) c = 1;
        else if (u > sz - 1.6 || v > sz - 1.6) c = 10;
        else if (u + v < -sz * 0.3) c = 12;
        dot(c, x, y, z);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const surfY = 33, topRx = rAt(topY), botRx = rAt(botY);

    for (let y = botY + 3; y >= botY - 2; y--) {
      const r = botRx + (y > botY ? 0.3 : 0);
      oval(y >= botY + 2 ? 2 : (y >= botY ? 3 : 4), cx, y, r, r * aspect, 1);
    }
    for (let y = topY; y <= surfY + 2; y++) oval(y < topY + 3 ? 5 : 4, cx, y, rAt(y), rAt(y) * aspect, 1);

    for (let y = surfY - 2; y <= botY + 1; y++) {
      const r = rAt(y), rLiq = r - 2.0;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.4;
        if (y < surfY - 0.5 || y > botCurve + 1.4) continue;
        if (y > botCurve - 2.8) { dot(y > botCurve - 1.0 ? 2 : (u < -0.25 ? 5 : 3), x, y, 3); continue; }
        if (Math.abs(u) > rLiq / r) { dot(u < -0.87 ? 5 : (u > 0.87 ? 2 : 4), x, y, 3); continue; }
        let c = 7;
        if (u > 0.48 || y > botCurve - 5.6) c = 6;
        else if (u < -0.32) c = 8;
        if (u > -0.62 && u < -0.28 && y > surfY + 6 && y < botCurve - 8) c = 9;
        dot(c, x, y, 3);
      }
    }
    // Plump dark-green whole ume plum resting at bottom swaying gently
    const ux = cx + 2.0 + Math.sin(p) * 1.1, uy = 54.5 + Math.cos(p * 2) * 0.7;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const d = (dx / 7.5) ** 2 + (dy / 6.4) ** 2;
        if (d > 1.0) continue;
        let c = 14;
        if (d > 0.82) c = 1;
        else if (dx > 2.4 || dy > 2.2) c = 13;
        else if (dx < -2.0 && dy < -0.8) c = 15;
        if (Math.abs(dx - 2) < 0.8 && dy < -1 && dy > -5) c = 13;
        dot(c, ux + dx, uy + dy, 3.8);
      }
    }
    // Golden meniscus with expanding light ring
    const srx = rAt(surfY) - 2.0, sry = srx * aspect;
    const ringR = (t / N) * 0.90;
    for (let y = Math.floor(surfY - sry); y <= Math.ceil(surfY + sry); y++) {
      for (let x = Math.ceil(cx - srx); x <= Math.floor(cx + srx); x++) {
        const u = (x - cx) / srx, v = (y - surfY) / sry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        const rad = Math.sqrt(rr);
        if (rad > 0.80) dot(v < 0 ? 6 : 9, x, y, 4.3);
        else if (Math.abs(rad - ringR * 0.86) < 0.085 && rad < 0.72) dot(9, x, y, 4.3);
        else dot(u < -0.2 ? 8 : 7, x, y, 4.2);
      }
    }
    // Bobbing ice cube near top-left
    drawIce(cx - 7.5, surfY + 0.6 + Math.sin(p) * 1.5, 5.4, 0.24 + Math.sin(p) * 0.08, 5.2);

    const rimRx = topRx + 1.0, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? 4 : 3, x, y - 1, 7.0);
      dot(front ? (Math.cos(a) < 0.25 ? 5 : 4) : 4, x, y, 7.0);
      dot(front ? 2 : 3, x, y + 1, 7.0);
    }
    for (let y = 35; y <= 59; y++) {
      const r = rAt(y), lx = Math.round(cx - r * 0.70);
      if (y < 53) { dot(5, lx, y, 6.6); dot(4, lx + 1, y, 6.6); }
      else dot(4, lx, y, 6.6);
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return plum_wine_glass_iso;
},
function(){
const energy_drink_can_iso = (() => {
  // エナジードリンク　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#12121c", // 1 outline
    "#1c1e2a", // 2 black can deep shadow
    "#303444", // 3 black can mid
    "#4e546a", // 4 black can sheen
    "#7a829c", // 5 metallic reflection streak
    "#768094", // 6 silver shadow
    "#b0bcd0", // 7 silver mid
    "#e0e8f6", // 8 silver light
    "#fdfeff", // 9 silver specular glint
    "#449c1a", // 10 lime dark shade
    "#84e026", // 11 lime neon mid
    "#d2ff56", // 12 lime bright highlight
    "#2c94ee", // 13 blue fizz deep
    "#74d4ff", // 14 blue fizz bright
    "#e8fcff"  // 15 blue fizz core glint
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Uint8Array(size * size);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) ink[yi * size + xi] = c;
  }

  const bubbles = [
    [-4, 0, 2.2], [-1, 12, 1.6], [-6, 24, 2.0], [0, 36, 1.5], [-3, 18, 1.3], [2, 6, 1.3]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    ink.fill(0);
    data.fill(0);

    const jx = (t % 8 === 1 || t % 12 === 5) ? 1 : ((t % 8 === 3) ? -1 : 0);
    const jy = (t % 10 === 2) ? -1 : 0;
    const cx = 40 + jx, topY = 23 + jy, botY = 63 + jy, hw = 16.5, aspect = 0.43;

    // 1. Sleek black metallic can cylinder with curved quarter-view base & bands
    for (let y = topY; y <= botY + 9; y++) {
      let chw = hw;
      if (y < topY + 5) chw = hw - (topY + 5 - y) * 0.52;
      else if (y > botY - 1) chw = hw - Math.min(3, y - (botY - 1)) * 0.4;
      for (let x = Math.round(cx - chw); x <= Math.round(cx + chw); x++) {
        const u = (x - cx) / chw;
        const bArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (chw * aspect);
        if (y > bArc) continue;
        const curveOff = Math.sqrt(Math.max(0, 1 - u * u)) * (chw * aspect * 0.85);
        const yy = y - curveOff;
        if (y > bArc - 2.8) {
          dot(y > bArc - 1.2 ? 6 : (u < -0.2 ? 9 : (u > 0.45 ? 6 : 8)), x, y);
          continue;
        }
        if (yy <= topY + 2.8) {
          dot(yy > topY + 1.8 ? 6 : (u < -0.2 ? 9 : (u > 0.45 ? 6 : 8)), x, y);
          continue;
        }
        let c = 3;
        if (u > 0.42) c = 2;
        else if (u < -0.35) c = 4;
        if (u > -0.68 && u < -0.46) c = 5;
        // Bold neon yellow-green bands & lightning bolt (no text!)
        if (Math.abs(yy - (topY + 8)) < 1.3 || Math.abs(yy - (botY - 11)) < 1.3) {
          c = u > 0.45 ? 10 : (u < -0.35 ? 12 : 11);
        } else if (yy >= topY + 10.5 && yy <= botY - 13) {
          const vy = (yy - (topY + 10.5)) / ((botY - 13) - (topY + 10.5));
          let isBolt = false;
          if (vy < 0.48) {
            if (u >= 0.08 - vy * 0.90 && u <= 0.42 - vy * 0.65) isBolt = true;
          } else if (vy <= 0.56) {
            if (u >= -0.35 && u <= 0.45) isBolt = true;
          } else {
            const sv = (vy - 0.56) / 0.44;
            if (u >= -0.10 - sv * 0.24 && u <= 0.34 * (1 - sv * 0.88) - 0.20 * sv) isBolt = true;
          }
          if (isBolt) c = u < 0.0 ? 12 : (u > 0.24 ? 10 : 11);
        }
        dot(c, x, y);
      }
    }
    // 2. Top flat silver aluminum lid ellipse with open pull-tab mouth
    const lr = hw - 2.6, lry = lr * aspect;
    for (let y = Math.floor(topY - lry); y <= Math.ceil(topY + lry); y++) {
      for (let x = Math.round(cx - lr); x <= Math.round(cx + lr); x++) {
        const u = (x - cx) / lr, v = (y - topY) / lry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        dot(rr > 0.78 ? (v > 0 ? 9 : 7) : (v < 0 ? 7 : 8), x, y);
      }
    }
    for (let dy = 0; dy <= 2; dy++) {
      for (let dx = -6; dx <= -1; dx++) dot(2, cx + dx, topY + dy);
    }
    dot(9, cx + 2, topY - 1); dot(9, cx + 3, topY - 1); dot(8, cx + 4, topY - 1);
    dot(7, cx + 2, topY); dot(6, cx + 4, topY); dot(8, cx + 3, topY + 1);
    // 3. Electric blue fizz bubbles bursting upward
    for (let k = 0; k < bubbles.length; k++) {
      const [bx0, off, r] = bubbles[k];
      const u = ((t + off) % N) / N;
      const by = (topY - 3) - u * 13.0;
      if (by < 5) continue;
      const bx = cx + bx0 + Math.sin(u * Math.PI * 3 + off) * 2.4;
      if (u < 0.85) {
        const ri = r > 1.7 ? 1 : 0;
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) dot(dx < 0 && dy < 0 ? 15 : (dx > 0 || dy > 0 ? 13 : 14), bx + dx, by + dy);
        }
      } else {
        dot(14, bx - 1, by); dot(14, bx + 1, by); dot(15, bx, by - 1);
      }
    }

    for (let y = 0; y < size; y++) {
      const row = y * size;
      for (let x = 0; x < size; x++) {
        const i = row + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? 1 : 0);
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return energy_drink_can_iso;
}
]);
