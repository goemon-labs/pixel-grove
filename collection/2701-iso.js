window.pixelBatch("2701-iso",[
function(){
const espresso_shot_iso = (() => {
  // エスプレッソ　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#221822", // 1 outline
    "#7684a0", // 2 porcelain deep shadow
    "#a4b2ce", // 3 porcelain shade
    "#ced8ec", // 4 porcelain mid
    "#ecf1f8", // 5 porcelain light
    "#fffdf6", // 6 porcelain bright highlight
    "#30160e", // 7 espresso dark edge
    "#582c14", // 8 rich dark crema swirl
    "#8a4c1e", // 9 chestnut crema
    "#ba7630", // 10 golden crema mid
    "#e0a252", // 11 bright golden crema
    "#fad48c", // 12 crema glossy sheen
    "#5e6e8e", // 13 steam slate border
    "#d6e2f4", // 14 steam mid
    "#fcfdff"  // 15 steam core
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const grid = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);
  const steam = new Uint8Array(size * size);

  function dot(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function drawCup(cx, rimY) {
    const rx = 21.5, ry = 9.8, botY = 64, footR = 12.6, footRy = footR * 0.45;
    // Quarter-view thick ear handle on right
    const hx = cx + 19.5, hy = rimY + 14.5;
    for (let dy = -10; dy <= 11; dy++) {
      for (let dx = -4; dx <= 14; dx++) {
        const dO = (dx / 10.6) ** 2 + ((dy - dx * 0.14) / 9.8) ** 2;
        const dI = ((dx - 0.6) / 5.2) ** 2 + ((dy - dx * 0.14) / 5.4) ** 2;
        if (dO <= 1.0 && dI >= 1.0 && dx > -3.5) {
          let c = 4;
          if (dy < -4.2) c = 6;
          else if (dy < -1.0) c = 5;
          else if (dy > 4.2 || dx > 7.6) c = 2;
          else if (dI < 1.35) c = 3;
          dot(grid, hx + dx, hy + dy, c);
        }
      }
    }
    // Isometric foot ring
    for (let y = botY - 2; y <= botY + 6; y++) {
      const f = (y - (botY - 2)) / 8;
      const hw = footR + 0.5 - f * 1.1;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = botY + 1.5 + Math.sqrt(Math.max(0, 1 - u * u)) * footRy;
        if (y > bArc) continue;
        let c = u < -0.22 ? 5 : (u > 0.42 ? 2 : 3);
        if (y > bArc - 1.3) c = 2;
        dot(grid, x, y, c);
      }
    }
    // Rounded thick demitasse belly
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const curve = Math.pow(Math.max(0, 1 - Math.pow(v, 2.2)), 0.46);
      const hw = footR + (rx - footR) * curve;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const topArc = rimY + Math.sqrt(Math.max(0, 1 - u * u)) * ry * 0.96;
        const bArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (footRy * 0.9 + 1.8 * (1 - v));
        if (y < topArc - 1.0 || y > bArc) continue;
        let c = 5;
        if (u < -0.56) c = 6;
        else if (u < 0.08) c = 5;
        else if (u < 0.48) c = 4;
        else c = 3;
        if (u > 0.72 || y > bArc - 2.4) c = 2;
        if (u > -0.66 && u < -0.36 && v > 0.22 && v < 0.72) c = 6;
        if (u > 0.60 && u < 0.70 && v > 0.30 && v < 0.66) c = 4;
        if (v > 0.16 && v < 0.23 && u > -0.84 && u < 0.84 && y > topArc + 2.2) c = u < -0.2 ? 4 : 3;
        dot(grid, x, y, c);
      }
    }
    // Thick white porcelain rim lip
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 0.5); x <= Math.round(cx + rx + 0.5); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.66) {
          let c = 6;
          if (ny > 0.32 && nx > 0.22) c = 4;
          else if (d > 0.88 && ny > 0.18) c = 3;
          else if (nx > 0.55) c = 4;
          dot(grid, x, y, c);
        } else if (d < 0.66 && d >= 0.52) {
          dot(grid, x, y, ny < 0 ? 3 : 4);
        }
      }
    }
  }

  function drawEspresso(cx, rimY, t) {
    const p = (t / N) * Math.PI * 2;
    const rx = 16.4, ry = 7.4;
    const gx0 = -0.26 + Math.sin(p) * 0.22;
    const gy0 = 0.08 + Math.cos(p * 2) * 0.11;
    for (let y = Math.round(rimY - ry); y <= Math.round(rimY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        const swirl = Math.sin(r * 11.5 + Math.atan2(ny, nx) * 2.0 + Math.sin(p) * 0.65);
        let c = 10;
        if (r > 0.86) c = 7;
        else if (r > 0.70) c = swirl > 0.25 ? 9 : 8;
        else if (swirl > 0.42) c = 11;
        else if (swirl < -0.55) c = 8;
        else if (nx > 0.25 && ny < -0.1) c = 9;
        const gx = (nx - gx0) / 0.30, gy = (ny - gy0) / 0.26;
        if (gx * gx + gy * gy < 1.0 && r < 0.78) c = gx * gx + gy * gy < 0.40 ? 12 : 11;
        if (ny < -0.66 && r > 0.62) c = 7;
        dot(grid, x, y, c);
      }
    }
  }

  function drawSteam(cx, rimY, t) {
    steam.fill(0);
    const prog = t / N;
    for (let i = 0; i < 20; i++) {
      const s = i / 19;
      const py = rimY - 5 - s * 25;
      const px = cx - 1 + Math.sin(s * Math.PI * 2.5 - prog * Math.PI * 2) * (3.2 + s * 2.2);
      const thick = s < 0.14 || s > 0.86 ? 0.9 : 1.55;
      const r = Math.ceil(thick);
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= thick * thick + 0.12) {
            dot(steam, px + dx, py + dy, dx < 0 && dy < 0 ? 15 : 14);
          }
        }
      }
    }
    const puff = ((t + 20) % N) / N;
    const puffY = rimY - 10 - puff * 18;
    const puffX = cx + 8 + Math.sin(puff * Math.PI * 2) * 2.4;
    if (puff > 0.1 && puff < 0.85) {
      dot(steam, puffX, puffY, 15);
      dot(steam, puffX + 1, puffY, 14);
      dot(steam, puffX, puffY - 1, 15);
      dot(steam, puffX, puffY + 1, 14);
    }
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (steam[i]) out[i] = steam[i];
        else if (!out[i] && (steam[i - 1] || steam[i + 1] || steam[i - size] || steam[i + size])) out[i] = 13;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    data.fill(0);
    drawCup(36, 36);
    drawEspresso(36, 36, t);
    out.set(grid);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - size] || grid[i + size])) out[i] = 1;
      }
    }
    drawSteam(36, 36, t);
    for (let i = 0; i < size * size; i++) if (out[i]) data[i] = pal32[out[i]];
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return espresso_shot_iso;
},
function(){
const latte_art_cup_iso = (() => {
  // ラテアート　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#1e2222", // 1 outline
    "#527266", // 2 sage deep shadow
    "#7a9e8e", // 3 sage shade
    "#a4c6b4", // 4 sage mid
    "#c8e2d2", // 5 sage light
    "#e8f6ec", // 6 rim highlight
    "#683e22", // 7 latte deep edge
    "#8e5c36", // 8 latte warm mid
    "#ac7648", // 9 latte light
    "#e0d8c8", // 10 foam warm shade
    "#f4efe2", // 11 foam mid
    "#fffdf6", // 12 foam bright white
    "#5e6e8a", // 13 steam border
    "#d8e4f4", // 14 steam mid
    "#fcfeff"  // 15 steam core
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const grid = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);
  const steam = new Uint8Array(size * size);

  function dot(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function drawCup(cx, rimY) {
    const rx = 25.5, ry = 12.2, botY = 64, footR = 13.5, footRy = footR * 0.45;
    // Quarter-view rounded handle on right
    const hx = cx + 23.0, hy = rimY + 13.5;
    for (let dy = -9; dy <= 10; dy++) {
      for (let dx = -4; dx <= 12; dx++) {
        const dO = (dx / 9.2) ** 2 + ((dy - dx * 0.14) / 8.8) ** 2;
        const dI = ((dx - 0.5) / 4.4) ** 2 + ((dy - dx * 0.14) / 4.8) ** 2;
        if (dO <= 1.0 && dI >= 1.0 && dx > -3.0) {
          let c = 4;
          if (dy < -3.8) c = 6;
          else if (dy < -1.0) c = 5;
          else if (dy > 3.6 || dx > 6.4) c = 2;
          else if (dI < 1.35) c = 3;
          dot(grid, hx + dx, hy + dy, c);
        }
      }
    }
    // Foot ring
    for (let y = botY - 2; y <= botY + 6; y++) {
      const f = (y - (botY - 2)) / 8;
      const hw = footR - f * 0.9;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = botY + 1.0 + Math.sqrt(Math.max(0, 1 - u * u)) * footRy;
        if (y > bArc) continue;
        dot(grid, x, y, y > bArc - 1.4 ? 2 : (u < -0.2 ? 4 : 3));
      }
    }
    // Wide ceramic bowl
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
      const hw = footR + (rx - footR) * curve;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const topArc = rimY + Math.sqrt(Math.max(0, 1 - u * u)) * ry * 0.96;
        const bArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (footRy * 0.9 + 2.0 * (1 - v));
        if (y < topArc - 1.0 || y > bArc) continue;
        let c = 4;
        if (u < -0.52) c = 5;
        else if (u < 0.08) c = 4;
        else if (u < 0.50) c = 3;
        else c = 2;
        if (y > bArc - 2.6 || u > 0.72) c = 2;
        if (u > -0.68 && u < -0.44 && v > 0.25 && v < 0.72) c = 6;
        dot(grid, x, y, c);
      }
    }
    // Thick rim ellipse
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 0.5); x <= Math.round(cx + rx + 0.5); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.74) {
          let c = 6;
          if (ny > 0.34 && nx > 0.28) c = 4;
          else if (nx > 0.56) c = 4;
          else if (d > 0.90 && ny > 0.14) c = 3;
          dot(grid, x, y, c);
        } else if (d < 0.74 && d >= 0.64) {
          dot(grid, x, y, ny < 0 ? 3 : 4);
        }
      }
    }
  }

  function drawLatte(cx, rimY, t) {
    const p = (t / N) * Math.PI * 2;
    const rx = 21.4, ry = 10.0;
    for (let y = Math.round(rimY - ry); y <= Math.round(rimY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        const ripple = Math.sin(r * 10 - p) * 0.04;
        let c = 8;
        if (r > 0.87) c = 7;
        else if (r + ripple < 0.68 && nx < 0.22) c = 9;
        if (ny < -0.7 && r > 0.65) c = 7;
        dot(grid, x, y, c);
      }
    }
    const sway = Math.sin(p) * 0.04;
    const pairs = [
      [0.44, 0.30, 0.095],
      [0.14, 0.50, 0.11],
      [-0.18, 0.44, 0.105]
    ];
    for (let y = Math.round(rimY - ry + 1); y <= Math.round(rimY + ry - 1); y++) {
      for (let x = Math.round(cx - rx + 2); x <= Math.round(cx + rx - 2); x++) {
        const u = (x - cx) / rx, v = (y - rimY) / ry;
        if (u * u + v * v > 0.80) continue;
        const uu = u - sway * (0.5 - v);
        const isStem = Math.abs(uu) < 0.048 && v > -0.52 && v < 0.64;
        let leaf = false;
        for (let k = 0; k < pairs.length; k++) {
          const [vy, w, h] = pairs[k];
          // Gently arched leaf petals with clear caramel gaps between rows
          const arch = Math.abs(uu) * 0.36;
          const dy = v - vy + arch;
          const dxL = (uu + w * 0.56) / (w * 0.44);
          const dxR = (uu - w * 0.56) / (w * 0.44);
          if ((dxL * dxL + (dy / h) ** 2 < 0.88 && uu < -0.06) ||
              (dxR * dxR + (dy / h) ** 2 < 0.88 && uu > 0.06)) {
            leaf = true;
            break;
          }
        }
        // Small cupped tulip-heart bud at top tip
        const hx = Math.abs(uu) - 0.085, hy = v + 0.50;
        const isTip = (hx * hx) / 0.015 + (hy * hy) / 0.022 < 1.0 && !(Math.abs(uu) < 0.03 && v < -0.56);
        if (isStem || leaf || isTip) {
          let c = 12;
          if (v > 0.38 || Math.abs(uu) > 0.42) c = 11;
          if (Math.abs(uu) < 0.022 && !isTip) c = 10;
          dot(grid, x, y, c);
        }
      }
    }
  }

  function drawSteam(cx, rimY, t) {
    steam.fill(0);
    for (let k = 0; k < 2; k++) {
      const shift = (t / N + k * 0.5) % 1;
      const py0 = rimY - 9 - shift * 19;
      const px0 = cx + (k === 0 ? -8 : 7);
      for (let i = 0; i < 12; i++) {
        const s = i / 11;
        const py = py0 - s * 10;
        if (py < 4) continue;
        const px = px0 + Math.sin(s * 3.8 + shift * Math.PI * 2 + k * 2) * 3.0;
        const thick = (s < 0.18 || s > 0.82) ? 0.85 : 1.35;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx * dx + dy * dy <= thick * thick + 0.15) {
              dot(steam, px + dx, py + dy, dx < 0 && dy <= 0 ? 15 : 14);
            }
          }
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (steam[i]) out[i] = steam[i];
        else if (!out[i] && (steam[i - 1] || steam[i + 1] || steam[i - size] || steam[i + size])) out[i] = 13;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    data.fill(0);
    drawCup(36, 37);
    drawLatte(36, 37, t);
    out.set(grid);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - size] || grid[i + size])) out[i] = 1;
      }
    }
    drawSteam(36, 37, t);
    for (let i = 0; i < size * size; i++) if (out[i]) data[i] = pal32[out[i]];
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return latte_art_cup_iso;
},
function(){
const matcha_latte_iso = (() => {
  // 抹茶ラテ　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#1c2226", // 1 outline
    "#627e9e", // 2 glass deep shade
    "#98b6d4", // 3 glass mid
    "#cee4f6", // 4 glass rim light
    "#fcfeff", // 5 glass bright specular
    "#bac6da", // 6 milk shadow
    "#dce4f0", // 7 milk mid
    "#f4f6f8", // 8 milk light
    "#fffef8", // 9 milk bright
    "#76a86e", // 10 marble soft green
    "#a4cc96", // 11 marble pale green
    "#225628", // 12 matcha deep shadow
    "#367c34", // 13 matcha rich mid
    "#58a244", // 14 matcha bright
    "#88cc60", // 15 matcha sunlit top
    "#8ec0de", // 16 ice shadow
    "#c8e8f8", // 17 ice mid
    "#f6fdff"  // 18 ice glint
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

  const cx = 40, topY = 21, botY = 63, aspect = 0.44;
  function rAt(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 22.8 + Math.sin(v * Math.PI) * 3.8 - v * 4.4;
  }

  function drawIce(ix, iy, sz, rot, z) {
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let v = -sz; v <= sz; v += 0.5) {
      for (let u = -sz; u <= sz; u += 0.5) {
        if (Math.abs(u) > sz - 0.9 && Math.abs(v) > sz - 0.9) continue;
        const x = ix + u * cr - v * sr;
        const y = iy + (u * sr + v * cr) * 0.68;
        let c = 17;
        if (Math.abs(u) > sz - 0.85 || Math.abs(v) > sz - 0.85) c = 1;
        else if (u > sz - 1.7 || v > sz - 1.7) c = 16;
        else if (u + v < -sz * 0.3) c = 18;
        else if (v > 0.6) c = 16;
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

    const surfY = 29;
    const topRx = rAt(topY);
    const botRx = rAt(botY);

    // 1. Thick glass base foot
    for (let y = botY + 3; y >= botY - 2; y--) {
      const r = botRx + (y > botY ? 0.3 : 0);
      oval(y >= botY + 2 ? 2 : (y >= botY ? 3 : 4), cx, y, r, r * aspect, 1);
    }

    // 2. Back interior translucent glass wall
    for (let y = topY; y <= surfY + 2; y++) {
      const r = rAt(y);
      oval(y < topY + 3 ? 5 : 4, cx, y, r, r * aspect, 1);
    }
    for (let y = topY; y <= surfY + 1; y++) {
      const r = rAt(y) - 1.8;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        if (Math.abs(u) > 0.74) dot(2, x, y, 2);
        else if (u < -0.18) dot(5, x, y, 2);
      }
    }

    // 3. Two-layer milk (bottom) + marbled blend + matcha (top)
    const tilt = 1.2 * Math.sin(p);
    for (let y = surfY - 2; y <= botY + 1; y++) {
      const r = rAt(y);
      const rLiq = r - 1.9;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const localTop = surfY + u * tilt;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.4;
        if (y < localTop - 0.5 || y > botCurve + 1.4) continue;
        if (Math.abs(u) > rLiq / r) {
          dot(u < -0.86 ? 5 : (u > 0.86 ? 2 : 4), x, y, 3);
        } else if (y > botCurve - 1.2) {
          dot(y > botCurve ? 2 : 3, x, y, 3);
        } else {
          const splitY = 47.0 + Math.sin(u * 3.5 + p) * 2.5 + Math.cos(u * 6.0 - p) * 1.1 + Math.sqrt(Math.max(0, 1 - u * u)) * 2.4;
          let c;
          if (y > splitY + 2.8) {
            c = u < -0.45 ? 9 : (u < 0.25 ? 8 : (u < 0.65 ? 7 : 6));
            if (y > botCurve - 3.6) c = Math.max(6, c - 1);
          } else if (y > splitY - 2.6) {
            const mix = (y - (splitY - 2.6)) / 5.4;
            const dither = ((x & 1) ^ (y & 1)) * 0.22;
            c = mix + dither > 0.72 ? 11 : (mix + dither > 0.42 ? 10 : (u < -0.2 ? 14 : 13));
          } else {
            c = u < -0.45 ? 14 : (u < 0.25 ? 13 : 12);
            if (u > -0.1 && u < 0.35 && y < splitY - 6) c = 13;
            if (y < localTop + 4) c = u < -0.15 ? 15 : 14;
          }
          dot(c, x, y, 3);
        }
      }
    }

    // 4. Swaying vibrant matcha top meniscus
    const surfR = rAt(surfY) - 1.9, surfRy = surfR * aspect;
    for (let y = Math.floor(surfY - surfRy - 3); y <= Math.ceil(surfY + surfRy + 3); y++) {
      for (let x = Math.ceil(cx - surfR); x <= Math.floor(cx + surfR); x++) {
        const u = (x - cx) / surfR;
        const v = (y - (surfY + u * tilt)) / surfRy;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = 14;
        if (rr > 0.82) c = v < 0 ? 12 : 15;
        else if (u < -0.18 && v > -0.2) c = 15;
        else if (u > 0.35) c = 13;
        dot(c, x, y, 4.2);
      }
    }

    // 5. Two floating bevelled ice cubes bobbing on top of matcha
    drawIce(cx - 7.8, surfY - 0.6 + Math.sin(p) * 1.5, 5.4, 0.28 + Math.sin(p) * 0.08, 5.0);
    drawIce(cx + 7.5, surfY + 1.2 + Math.cos(p + 0.8) * 1.5, 5.2, -0.26 + Math.cos(p) * 0.08, 5.2);

    // 6. Thick glass base highlight arc
    for (let x = Math.ceil(cx - botRx); x <= Math.floor(cx + botRx); x++) {
      const u = (x - cx) / botRx;
      if (Math.abs(u) > 0.98) continue;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) + 0.8;
      dot(u < 0.1 ? 4 : 3, x, Math.round(arcY), 6.0);
      dot(u < -0.05 ? 5 : 2, x, Math.round(arcY + 1), 6.0);
    }

    // 7. Upper curved glass rim lip
    const rimRx = topRx + 1.0, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? 4 : 3, x, y - 1, 7.0);
      dot(front ? (Math.cos(a) < 0.18 ? 5 : 4) : 4, x, y, 7.0);
      dot(front ? 2 : 3, x, y + 1, 7.0);
    }

    // 8. Crisp vertical glass specular highlights
    for (let y = 34; y <= 60; y++) {
      const r = rAt(y);
      const lx = Math.round(cx - r * 0.68);
      const rx = Math.round(cx + r * 0.72);
      if (y < 54) { dot(5, lx, y, 6.5); dot(4, lx + 1, y, 6.5); }
      else dot(4, lx, y, 6.5);
      if (y < 52 && y % 2 === 0) dot(4, rx, y, 6.5);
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
return matcha_latte_iso;
},
function(){
const iced_coffee_iso = (() => {
  // アイスコーヒー　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#1c1620", // 1 outline
    "#6280a2", // 2 glass deep shade
    "#9ab8d6", // 3 glass mid
    "#cee6f6", // 4 glass rim light
    "#fcfeff", // 5 glass bright highlight
    "#24120c", // 6 deep espresso shadow
    "#422012", // 7 dark roast mid
    "#68361a", // 8 rich amber coffee
    "#925224", // 9 sunlit amber glint
    "#8caece", // 10 ice cool shadow
    "#c2e0f2", // 11 ice mid
    "#f4fcff", // 12 ice glint
    "#a4764c", // 13 ice submerged warm face
    "#282630", // 14 straw dark
    "#525266", // 15 straw sheen
    "#3c2a22"  // 16 straw submerged tint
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

  const cx = 39, topY = 25, botY = 66, aspect = 0.43;
  function rAt(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 19.2 - v * 3.8;
  }

  function drawIce(ix, iy, sz, rot, sub, z) {
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let v = -sz; v <= sz; v += 0.5) {
      for (let u = -sz; u <= sz; u += 0.5) {
        if (Math.abs(u) > sz - 0.9 && Math.abs(v) > sz - 0.9) continue;
        const x = ix + u * cr - v * sr;
        const y = iy + (u * sr + v * cr) * 0.68;
        let c = sub ? 13 : 11;
        if (Math.abs(u) > sz - 0.85 || Math.abs(v) > sz - 0.85) c = 1;
        else if (u > sz - 1.6 || v > sz - 1.6) c = sub ? 8 : 10;
        else if (u + v < -sz * 0.3) c = sub ? 11 : 12;
        dot(c, x, y, z);
      }
    }
  }

  function drawStraw(y0, y1, sub, z) {
    for (let y = y0; y <= y1; y++) {
      const q = (32 - y) / 24;
      const sx = 41.0 + q * 11.2;
      for (let dx = -2; dx <= 2; dx++) {
        let c = sub ? (dx < 0 ? 16 : 6) : (Math.abs(dx) === 2 ? 1 : (dx === -1 ? 15 : 14));
        dot(c, sx + dx, y, z);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const surfY = 32;
    const topRx = rAt(topY), botRx = rAt(botY);

    // 1. Thick glass base foot
    for (let y = botY + 3; y >= botY - 2; y--) {
      const r = botRx + (y > botY ? 0.3 : 0);
      oval(y >= botY + 2 ? 2 : (y >= botY ? 3 : 4), cx, y, r, r * aspect, 1);
    }
    // 2. Back interior glass wall
    for (let y = topY; y <= surfY + 2; y++) {
      const r = rAt(y);
      oval(y < topY + 3 ? 5 : 4, cx, y, r, r * aspect, 1);
    }
    for (let y = topY; y <= surfY + 1; y++) {
      const r = rAt(y) - 1.7;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        if (Math.abs(u) > 0.72) dot(2, x, y, 2);
        else if (u < -0.2) dot(5, x, y, 2);
      }
    }
    // 3. Iced coffee body
    const tilt = 1.0 * Math.sin(p);
    for (let y = surfY - 2; y <= botY + 1; y++) {
      const r = rAt(y), rLiq = r - 1.8;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const localTop = surfY + u * tilt;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.4;
        if (y < localTop - 0.5 || y > botCurve + 1.4) continue;
        if (Math.abs(u) > rLiq / r) dot(u < -0.85 ? 5 : (u > 0.85 ? 2 : 4), x, y, 3);
        else if (y > botCurve - 1.1) dot(y > botCurve ? 2 : 3, x, y, 3);
        else {
          let c = 7;
          if (u > 0.45 || y > botCurve - 4.2) c = 6;
          else if (u < -0.45 && y < botCurve - 5.5) c = 8;
          if (u < -0.58 && y > surfY + 6 && y < botCurve - 8) c = 9;
          dot(c, x, y, 3);
        }
      }
    }
    // 4. Submerged straw & 3 ice cubes
    drawStraw(surfY + 1, 59, true, 3.6);
    drawIce(cx - 1.0 + Math.sin(p) * 0.8, 49.0 + Math.sin(p + 2.2) * 1.1, 4.9, 0.14 - Math.sin(p) * 0.08, true, 4.0);
    // 5. Coffee top meniscus
    const surfR = rAt(surfY) - 1.8, surfRy = surfR * aspect;
    for (let y = Math.floor(surfY - surfRy - 3); y <= Math.ceil(surfY + surfRy + 3); y++) {
      for (let x = Math.ceil(cx - surfR); x <= Math.floor(cx + surfR); x++) {
        const u = (x - cx) / surfR;
        const v = (y - (surfY + u * tilt)) / surfRy;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        dot(rr > 0.78 ? (v < 0 ? 6 : 9) : (u < -0.25 ? 8 : 7), x, y, 4.5);
      }
    }
    // Floating top two ice cubes bumping softly
    drawIce(cx - 6.0 + Math.sin(p) * 0.9, surfY + 0.2 + Math.sin(p) * 1.2, 5.0, 0.25 + Math.sin(p) * 0.09, false, 5.1);
    drawIce(cx + 4.8 - Math.cos(p) * 0.9, surfY + 1.8 + Math.cos(p + 0.9) * 1.2, 4.8, -0.30 + Math.cos(p) * 0.09, false, 5.3);
    // 6. Upper thin black straw + elliptical tip
    drawStraw(8, surfY, false, 6.2);
    const tipX = 41.0 + ((32 - 8) / 24) * 11.2;
    oval(14, tipX, 8, 2.3, 1.3, 6.4);
    dot(1, tipX, 8, 6.6);
    dot(15, tipX - 1, 8, 6.7);
    // 7. Front bottom glass arc
    for (let x = Math.ceil(cx - botRx); x <= Math.floor(cx + botRx); x++) {
      const u = (x - cx) / botRx;
      if (Math.abs(u) > 0.98) continue;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) + 0.8;
      dot(u < 0.1 ? 4 : 3, x, Math.round(arcY), 6.0);
      dot(u < -0.05 ? 5 : 2, x, Math.round(arcY + 1), 6.0);
    }
    // 8. Upper curved rim lip
    const rimRx = topRx + 1.0, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? 4 : 3, x, y - 1, 7.0);
      dot(front ? (Math.cos(a) < 0.2 ? 5 : 4) : 4, x, y, 7.0);
      dot(front ? 2 : 3, x, y + 1, 7.0);
    }
    // 9. Specular highlight & sliding outer droplet
    for (let y = 36; y <= 63; y++) {
      const r = rAt(y), lx = Math.round(cx - r * 0.68);
      if (y < 57) { dot(5, lx, y, 6.8); dot(4, lx + 1, y, 6.8); }
      else dot(4, lx, y, 6.8);
    }
    const dp = ((t + 14) % N) / N;
    const dy = 34 + dp * 29;
    const dx = cx + rAt(dy) * 0.56;
    dot(5, dx, dy - 1, 7.5);
    dot(4, dx - 1, dy, 7.5); dot(5, dx, dy, 7.5); dot(2, dx + 1, dy, 7.5);
    dot(4, dx, dy + 1, 7.5); dot(2, dx, dy + 2, 7.5);
    if (dp > 0.08) dot(4, dx, dy - 3, 7.4);
    if (dp > 0.16) dot(3, dx, dy - 6, 7.4);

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
return iced_coffee_iso;
},
function(){
const cold_brew_bottle_iso = (() => {
  // コールドブリュー　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#1c1620", // 1 outline
    "#6884a4", // 2 glass deep shade
    "#a2beda", // 3 glass mid
    "#d6eaf8", // 4 glass light
    "#fdfeff", // 5 glass bright highlight
    "#24242e", // 6 cap deep dark
    "#444656", // 7 cap mid
    "#6e7286", // 8 cap sheen
    "#2a120c", // 9 coffee bottom dark
    "#4c2210", // 10 coffee rich brown
    "#7e3e18", // 11 coffee deep amber
    "#b66626", // 12 coffee bright amber
    "#e09442"  // 13 coffee sunlit rim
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

  function bottleR(y) {
    if (y < 19) return 7.4;
    if (y < 27) return 7.0 + (y - 19) * 0.16;
    if (y < 41) {
      const t = (y - 27) / 14;
      return 8.3 + (1 - Math.pow(1 - t, 2.2)) * 13.8;
    }
    const t = Math.max(0, Math.min(1, (y - 41) / 23));
    return 22.1 + Math.sin(t * Math.PI) * 1.4 - t * 1.2;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    data.fill(0);

    const cx = 40, aspect = 0.42;
    const liqY = 36, botY = 63;
    const tilt = 1.15 * Math.sin(p);

    // 1. Thick glass base ellipse
    const botR = bottleR(botY);
    for (let y = botY + 8; y >= botY - 2; y--) {
      for (let x = Math.round(cx - botR); x <= Math.round(cx + botR); x++) {
        const u = (x - cx) / botR;
        const bArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botR * aspect);
        if (y > bArc) continue;
        dot(y > bArc - 2.0 ? 2 : (u < -0.25 ? 4 : 3), x, y);
      }
    }

    // 2. Rounded glass body & amber-to-dark coffee inside
    for (let y = 18; y <= botY + 2; y++) {
      const r = bottleR(y);
      for (let x = Math.round(cx - r); x <= Math.round(cx + r); x++) {
        const u = (x - cx) / r;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.5;
        if (y > botCurve + 1.2) continue;
        if (y > botCurve - 2.4 && y >= 50) {
          dot(y > botCurve ? 2 : (u < -0.2 ? 5 : 3), x, y);
          continue;
        }
        if (Math.abs(u) > (r - 2.0) / r) {
          dot(u < 0 ? 4 : 2, x, y);
          continue;
        }
        const wave = u * tilt + Math.sin(u * 4.0 + p) * 0.8;
        if (y < liqY + wave) {
          let c = u < -0.45 ? 5 : (u < 0.25 ? 4 : 3);
          if (y < 27 && Math.abs(u) > 0.65) c = 2;
          dot(c, x, y);
          continue;
        }
        const depth = Math.max(0, Math.min(1, (y - (liqY + wave)) / Math.max(1, botCurve - 2.4 - liqY)));
        let c = 9;
        if (depth < 0.14) c = u < 0.28 ? 13 : 12;
        else if (depth < 0.34) c = u < -0.25 ? 12 : (u < 0.45 ? 11 : 10);
        else if (depth < 0.60) c = u < -0.35 ? 11 : 10;
        else if (depth < 0.82) c = u < -0.45 ? 10 : 9;
        dot(c, x, y);
      }
    }

    // 3. Isometric coffee liquid top meniscus visible through glass shoulder
    const surfR = bottleR(liqY) - 2.0, surfRy = surfR * aspect * 0.85;
    for (let y = Math.floor(liqY - surfRy - 2); y <= Math.ceil(liqY + surfRy + 2); y++) {
      for (let x = Math.round(cx - surfR); x <= Math.round(cx + surfR); x++) {
        const u = (x - cx) / surfR;
        const localY = liqY + u * tilt;
        const v = (y - localY) / surfRy;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        dot(rr > 0.78 ? 13 : (u < -0.2 ? 12 : (u > 0.35 ? 10 : 11)), x, y);
      }
    }

    // 4. Rolled glass neck collar under stopper
    const colR = 9.0, colRy = 3.7;
    for (let y = 17; y <= 23; y++) {
      for (let x = Math.round(cx - colR); x <= Math.round(cx + colR); x++) {
        const u = (x - cx) / colR;
        const topA = 18 + Math.sqrt(Math.max(0, 1 - u * u)) * colRy * 0.6;
        const botA = 20.5 + Math.sqrt(Math.max(0, 1 - u * u)) * colRy * 0.8;
        if (y < topA - 1 || y > botA) continue;
        dot(y > botA - 1.1 ? 2 : (u < -0.15 ? 5 : (u < 0.45 ? 4 : 3)), x, y);
      }
    }

    // 5. Sleek black stopper/cap with quarter-view oval top
    const capR = 7.8, capRy = 3.2;
    for (let y = 10; y <= 19; y++) {
      for (let x = Math.round(cx - capR); x <= Math.round(cx + capR); x++) {
        const u = (x - cx) / capR;
        const botA = 16.5 + Math.sqrt(Math.max(0, 1 - u * u)) * capRy * 0.85;
        if (y > botA) continue;
        let c = 6;
        if (u > -0.68 && u < -0.18) c = 8;
        else if (u < 0.18) c = 7;
        dot(c, x, y);
      }
    }
    for (let y = Math.floor(10.5 - capRy); y <= Math.ceil(10.5 + capRy); y++) {
      for (let x = Math.round(cx - capR + 0.4); x <= Math.round(cx + capR - 0.4); x++) {
        const u = (x - cx) / (capR - 0.4), v = (y - 10.5) / capRy;
        if (u * u + v * v <= 1.0) dot(u * u + v * v > 0.7 ? 6 : (u < 0.1 ? 8 : 7), x, y);
      }
    }

    // 6. Smooth white highlight gliding across shoulder & body
    const sweep = Math.sin(p) * 0.14;
    for (let y = 29; y <= 62; y++) {
      const r = bottleR(y);
      const lx = Math.round(cx - r * (0.62 + sweep * (y < 46 ? 1.25 : 0.45)));
      dot(5, lx, y);
      if (y > 32 && y < 50) dot(y % 2 === 0 ? 5 : 4, lx + 1, y);
      if (y > 38 && y < 58 && y % 2 === 0) dot(4, Math.round(cx + r * 0.72), y);
    }
    const sx = cx - 9 + Math.round(Math.sin(p) * 2.8);
    dot(5, sx, 34); dot(5, sx + 1, 34); dot(5, sx + 2, 34);
    dot(5, sx - 1, 35); dot(5, sx, 35); dot(4, sx - 1, 36);
    // Bottom curved rim highlight
    for (let x = Math.round(cx - botR + 2); x <= Math.round(cx + botR - 2); x++) {
      const u = (x - cx) / botR;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botR * aspect);
      if (u < 0.2) dot(u < -0.1 ? 5 : 4, x, Math.round(arcY - 1));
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
return cold_brew_bottle_iso;
},
function(){
const cafe_mocha_iso = (() => {
  // カフェモカ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#22161c", // 1 outline
    "#66809e", // 2 glass deep shade
    "#9ebad6", // 3 glass mid
    "#d4e8f6", // 4 glass rim light
    "#fdfeff", // 5 glass bright highlight
    "#361a12", // 6 deep chocolate shadow
    "#5c2e1a", // 7 dark chocolate
    "#884e2c", // 8 espresso-milk swirl
    "#bc946e", // 9 warm mocha mid
    "#e8d4b8", // 10 light milk layer
    "#aab4ca", // 11 whip blue-gray shadow
    "#d6dcea", // 12 whip soft shade
    "#f4f2ee", // 13 whip light
    "#fffef8", // 14 whip glossy highlight
    "#764226", // 15 cocoa powder dusting
    "#5e6e8c", // 16 steam slate border
    "#dce6f6", // 17 steam mid
    "#fdfeff"  // 18 steam core
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const grid = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);
  const steam = new Uint8Array(size * size);

  function dot(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  const cx = 36, topY = 35, botY = 66, topRx = 20.6, botRx = 16.5, aspect = 0.44;
  function rAt(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return topRx + (botRx - topRx) * v;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    grid.fill(0);
    steam.fill(0);
    data.fill(0);

    // 1. Delicate clear glass handle on right
    const hx = cx + 18.8, hy = 50.0;
    for (let dy = -10; dy <= 11; dy++) {
      for (let dx = -3; dx <= 12; dx++) {
        const dO = (dx / 9.2) ** 2 + ((dy - dx * 0.14) / 9.8) ** 2;
        const dI = ((dx - 0.6) / 4.5) ** 2 + ((dy - dx * 0.14) / 5.4) ** 2;
        if (dO <= 1.0 && dI >= 1.0 && dx > -2.5) {
          let c = 4;
          if (dy < -4.5) c = 5;
          else if (dy > 4.2 || dx > 6.6) c = 2;
          else if (dI < 1.35) c = 3;
          dot(grid, hx + dx, hy + dy, c);
        }
      }
    }

    // 2. Heat-resistant glass body with chocolate-to-milk layers
    for (let y = topY; y <= botY + 8; y++) {
      const r = rAt(y);
      for (let x = Math.round(cx - r); x <= Math.round(cx + r); x++) {
        const u = (x - cx) / r;
        const bArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect);
        if (y > bArc) continue;
        if (y > bArc - 3.6) {
          dot(grid, x, y, y > bArc - 1.7 ? 2 : (u < -0.25 ? 5 : 3));
          continue;
        }
        if (Math.abs(u) > (r - 2.0) / r) {
          dot(grid, x, y, u < 0 ? 4 : 2);
          continue;
        }
        const wave = Math.sin(u * 4.5) * 1.4 + Math.sqrt(Math.max(0, 1 - u * u)) * 2.2;
        const yy = y - wave;
        let c = 6;
        if (yy > 56) c = u < -0.45 ? 7 : 6;
        else if (yy > 47) c = u < -0.35 ? 8 : 7;
        else if (yy > 40) c = u < -0.25 ? 10 : 9;
        else c = u < -0.25 ? 9 : 8;
        dot(grid, x, y, c);
      }
    }

    // 3. Front glass rim lip
    const rimRy = topRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * (topRx + 0.9);
      const y = topY + Math.sin(a) * (rimRy + 0.4);
      const front = Math.sin(a) >= 0;
      dot(grid, x, y - 1, front ? 4 : 3);
      dot(grid, x, y, Math.cos(a) < 0.25 ? 5 : 4);
      if (front) dot(grid, x, y + 1, 2);
    }

    // 4. Plump swirled white whipped cream mound rising high
    const tiers = [
      { y: 34.5, rx: 18.6, ry: 7.4 },
      { y: 29.0, rx: 14.8, ry: 6.2 },
      { y: 24.0, rx: 10.8, ry: 5.2 },
      { y: 19.5, rx: 6.8, ry: 4.0 }
    ];
    for (const tr of tiers) {
      for (let y = Math.round(tr.y - tr.ry); y <= Math.round(tr.y + tr.ry); y++) {
        for (let x = Math.round(cx - tr.rx); x <= Math.round(cx + tr.rx); x++) {
          const nx = (x - cx) / tr.rx, ny = (y - tr.y) / tr.ry;
          const d = nx * nx + ny * ny;
          if (d > 1.0) continue;
          const ruffle = Math.sin(nx * 9.0 + ny * 3.2);
          let c = 13;
          if (ny > 0.44 || nx > 0.54) c = 11;
          else if (nx > 0.16 || ny > 0.18) c = 12;
          else if (nx < -0.25 && ny < 0.05) c = 14;
          if (ruffle < -0.66 && d > 0.32) c = 11;
          dot(grid, x, y, c);
        }
      }
    }
    // Cute tilted tip swirl peak
    dot(grid, cx + 1, 14, 14); dot(grid, cx + 2, 14, 13);
    dot(grid, cx, 15, 14); dot(grid, cx + 1, 15, 13); dot(grid, cx + 2, 15, 12);
    dot(grid, cx - 1, 16, 14); dot(grid, cx, 16, 14); dot(grid, cx + 1, 16, 13);
    // Moving glossy sheen spot across cream
    const gx = cx - 2 + Math.round(Math.sin(p) * 3.8);
    const gy = 23 + Math.round(Math.cos(p * 2) * 1.1);
    dot(grid, gx, gy, 14); dot(grid, gx + 1, gy, 14); dot(grid, gx, gy + 1, 14);
    // Cocoa powder dusting specks
    const specks = [
      [-7, 30], [-2, 27], [3, 29], [8, 32], [-10, 33],
      [-4, 22], [2, 23], [6, 25], [-6, 24], [0, 31], [1, 18], [-1, 28], [4, 34]
    ];
    for (const [dx, py] of specks) dot(grid, cx + dx, py, 15);

    // 5. Crisp vertical glass specular highlight + bottom arc
    for (let y = 42; y <= 63; y++) {
      const r = rAt(y), lx = Math.round(cx - r * 0.68);
      dot(grid, lx, y, 5);
      if (y % 4 !== 0 && y < 58) dot(grid, lx + 1, y, 4);
    }
    for (let x = Math.round(cx - botRx + 2); x <= Math.round(cx + botRx - 2); x++) {
      const u = (x - cx) / botRx;
      if (u < 0.25) dot(grid, x, Math.round(botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) - 1), u < -0.1 ? 5 : 4);
    }

    out.set(grid);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - size] || grid[i + size])) out[i] = 1;
      }
    }

    // 6. Thin curling steam rising from glass rim beside cream
    const prog = t / N;
    for (let i = 0; i < 18; i++) {
      const s = i / 17;
      const py = 29 - s * 20;
      const px = cx - 18 + Math.sin(s * 5.2 - prog * Math.PI * 2) * 2.4;
      dot(steam, px, py, s < 0.6 ? 18 : 17);
      if (s > 0.12 && s < 0.85) dot(steam, px + 1, py, 17);
    }
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (steam[i]) out[i] = steam[i];
        else if (!out[i] && (steam[i - 1] || steam[i + 1] || steam[i - size] || steam[i + size])) out[i] = 16;
      }
    }

    for (let i = 0; i < size * size; i++) if (out[i]) data[i] = pal32[out[i]];
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cafe_mocha_iso;
},
function(){
const iced_chai_latte_iso = (() => {
  // アイスチャイ　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#22181c", // 1 outline
    "#6882a0", // 2 glass deep shade
    "#a0bad6", // 3 glass mid
    "#d6e8f6", // 4 glass rim light
    "#fdfeff", // 5 glass bright highlight
    "#8e5c36", // 6 chai shadow
    "#ba8452", // 7 chai mid
    "#daa872", // 8 chai warm light
    "#f4d4a6", // 9 chai frothy top
    "#9cc0d8", // 10 ice shadow
    "#d0e8f6", // 11 ice mid
    "#fafdff", // 12 ice glint
    "#5e2a16", // 13 bark dark inner curl
    "#8a4220", // 14 cinnamon mid
    "#b86636", // 15 cinnamon highlight
    "#66341c"  // 16 fine spice speck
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

  const cx = 38, topY = 25, botY = 64, aspect = 0.44;
  function rAt(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 21.4 - v * 4.4;
  }

  function drawIce(ix, iy, sz, rot, sub, z) {
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let v = -sz; v <= sz; v += 0.5) {
      for (let u = -sz; u <= sz; u += 0.5) {
        if (Math.abs(u) > sz - 0.9 && Math.abs(v) > sz - 0.9) continue;
        const x = ix + u * cr - v * sr;
        const y = iy + (u * sr + v * cr) * 0.68;
        let c = sub ? 8 : 11;
        if (Math.abs(u) > sz - 0.85 || Math.abs(v) > sz - 0.85) c = 1;
        else if (u > sz - 1.6 || v > sz - 1.6) c = sub ? 7 : 10;
        else if (u + v < -sz * 0.3) c = sub ? 9 : 12;
        dot(c, x, y, z);
      }
    }
  }

  function drawCinnamon(s0, s1, tilt, sub, z) {
    for (let s = s0; s <= s1; s++) {
      const px = 54 - s * (0.42 + tilt);
      const py = 9 + s * 0.86;
      for (let w = -2.4; w <= 2.4; w += 0.6) {
        const wi = Math.round(w);
        let c = wi <= -2 ? 15 : (wi < 1 ? 14 : 13);
        if (sub) c = wi < 0 ? 14 : 13;
        if (Math.abs(w) > 2.0) c = sub ? 13 : 1;
        dot(c, px + w, py, z);
      }
      if (s % 4 === 1 && !sub) dot(13, px - 1, py, z + 0.1);
    }
    if (s0 === 0) {
      oval(14, 54, 9, 3.0, 1.8, z + 0.2);
      oval(13, 54, 9, 1.6, 0.9, z + 0.3);
      dot(15, 52, 9, z + 0.4);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const surfY = 32;
    const topRx = rAt(topY), botRx = rAt(botY);
    const tilt = Math.sin(p) * 0.03;

    // 1. Thick glass base foot
    for (let y = botY + 3; y >= botY - 2; y--) {
      const r = botRx + (y > botY ? 0.3 : 0);
      oval(y >= botY + 2 ? 2 : (y >= botY ? 3 : 4), cx, y, r, r * aspect, 1);
    }
    // 2. Back interior glass wall
    for (let y = topY; y <= surfY + 2; y++) {
      const r = rAt(y);
      oval(y < topY + 3 ? 5 : 4, cx, y, r, r * aspect, 1);
    }
    for (let y = topY; y <= surfY + 1; y++) {
      const r = rAt(y) - 1.7;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        if (Math.abs(u) > 0.72) dot(2, x, y, 2);
        else if (u < -0.2) dot(5, x, y, 2);
      }
    }
    // 3. Chai body volume
    const waveTilt = 1.0 * Math.sin(p);
    for (let y = surfY - 2; y <= botY + 1; y++) {
      const r = rAt(y), rLiq = r - 1.8;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const localTop = surfY + u * waveTilt;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.4;
        if (y < localTop - 0.5 || y > botCurve + 1.4) continue;
        if (Math.abs(u) > rLiq / r) dot(u < -0.85 ? 5 : (u > 0.85 ? 2 : 4), x, y, 3);
        else if (y > botCurve - 1.1) dot(y > botCurve ? 2 : 3, x, y, 3);
        else {
          let c = 7;
          if (u > 0.45 || y > botCurve - 4.4) c = 6;
          else if (u < -0.40) c = 8;
          if (y < localTop + 5 && u < 0.25) c = 9;
          if (Math.sin(y * 0.45 + u * 3.0) > 0.76 && u < 0.2 && y > 40 && y < 60) c = 6;
          dot(c, x, y, 3);
        }
      }
    }
    // 4. Submerged cinnamon stick & ice cube
    drawCinnamon(26, 46, tilt, true, 3.6);
    drawIce(cx + 3.2, 46.0 + Math.cos(p + 0.9) * 1.3, 4.9, -0.26 + Math.cos(p) * 0.08, true, 4.1);
    // 5. Chai top meniscus + fine spice specks
    const surfR = rAt(surfY) - 1.8, surfRy = surfR * aspect;
    for (let y = Math.floor(surfY - surfRy - 3); y <= Math.ceil(surfY + surfRy + 3); y++) {
      for (let x = Math.ceil(cx - surfR); x <= Math.floor(cx + surfR); x++) {
        const u = (x - cx) / surfR;
        const v = (y - (surfY + u * waveTilt)) / surfRy;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        dot(rr > 0.80 ? 6 : (u < -0.15 ? 9 : 8), x, y, 4.6);
      }
    }
    const specks = [
      [-9, -1], [-4, 2], [2, -3], [6, 1], [-6, 3], [0, 0], [9, -1], [-1, -3], [4, 3], [-2, 1]
    ];
    for (let i = 0; i < specks.length; i++) {
      const [sx, sy] = specks[i];
      dot(16, cx + sx + Math.sin(p + i * 1.1) * 0.9, surfY + sy + Math.cos(p + i * 0.8) * 0.5, 4.9);
    }
    // Floating top ice cube
    drawIce(cx - 6.8, surfY + 1.2 + Math.sin(p) * 1.5, 5.2, 0.22 + Math.sin(p) * 0.08, false, 5.3);
    // 6. Upper exposed rolled cinnamon stick
    drawCinnamon(0, 27, tilt, false, 6.2);
    // 7. Bottom glass arc
    for (let x = Math.ceil(cx - botRx); x <= Math.floor(cx + botRx); x++) {
      const u = (x - cx) / botRx;
      if (Math.abs(u) > 0.98) continue;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) + 0.8;
      dot(u < 0.1 ? 4 : 3, x, Math.round(arcY), 6.0);
      dot(u < -0.05 ? 5 : 2, x, Math.round(arcY + 1), 6.0);
    }
    // 8. Front rim lip
    const rimRx = topRx + 1.0, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? 4 : 3, x, y - 1, 7.0);
      dot(front ? (Math.cos(a) < 0.2 ? 5 : 4) : 4, x, y, 7.0);
      dot(front ? 2 : 3, x, y + 1, 7.0);
    }
    // 9. Vertical glass specular highlight
    for (let y = 36; y <= 61; y++) {
      const r = rAt(y), lx = Math.round(cx - r * 0.68);
      if (y < 54) { dot(5, lx, y, 6.8); dot(4, lx + 1, y, 6.8); }
      else dot(4, lx, y, 6.8);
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
return iced_chai_latte_iso;
},
function(){
const hot_cocoa_mug_iso = (() => {
  // ホットココア　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#221216", // 1 outline
    "#5c221e", // 2 mug deep shadow
    "#88382c", // 3 mug shade
    "#b2523c", // 4 mug warm red-brown mid
    "#d67658", // 5 mug light
    "#f4ac8a", // 6 mug glazed highlight
    "#301810", // 7 cocoa deep shadow
    "#522a1a", // 8 cocoa rich mid
    "#7a4428", // 9 cocoa warm sheen
    "#a46640", // 10 cocoa bright ripple
    "#5e6c8a", // 11 steam slate border
    "#dce6f6", // 12 steam mid
    "#fdfeff"  // 13 steam core
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const grid = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);
  const steam = new Uint8Array(size * size);

  function dot(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function drawMug(cx, rimY) {
    const rx = 23.0, ry = 10.6, botY = 64, botRy = 8.4;
    // Chunky quarter-view mug handle on right
    const hx = cx + 21.8, hy = rimY + 15.5;
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -3; dx <= 12; dx++) {
        const dO = (dx / 10.0) ** 2 + ((dy - dx * 0.14) / 11.2) ** 2;
        const dI = ((dx - 0.6) / 4.8) ** 2 + ((dy - dx * 0.14) / 5.8) ** 2;
        if (dO <= 1.0 && dI >= 1.0 && dx > -2.5) {
          let c = 4;
          if (dy < -5.2) c = 6;
          else if (dy < -1.8) c = 5;
          else if (dy > 4.6 || dx > 7.0) c = 2;
          else if (dI < 1.38) c = 3;
          dot(grid, hx + dx, hy + dy, c);
        }
      }
    }
    // Round cozy mug belly
    for (let y = rimY; y <= botY + 9; y++) {
      const v = Math.min(1, (y - rimY) / (botY - rimY));
      const belly = Math.sin(Math.pow(v, 0.85) * Math.PI) * 2.2;
      const taper = Math.pow(Math.max(0, 1 - Math.pow(v, 3.0)), 0.35);
      const hw = (rx + belly) * (0.76 + 0.24 * taper);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * botRy;
        if (y > bArc) continue;
        let c = 4;
        if (u < -0.52) c = 5;
        else if (u < 0.12) c = 4;
        else if (u < 0.55) c = 3;
        else c = 2;
        if (y > bArc - 2.8) c = 2;
        if (u > -0.68 && u < -0.44 && v > 0.20 && v < 0.72) c = 6;
        if (v > 0.18 && v < 0.25 && u > -0.82 && u < 0.82 && y > rimY + Math.sqrt(Math.max(0, 1 - u * u)) * ry + 1.5) c = u < 0 ? 5 : 3;
        dot(grid, x, y, c);
      }
    }
    // Thick glazed rim ellipse
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 0.5); x <= Math.round(cx + rx + 0.5); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.72) {
          let c = 6;
          if (ny > 0.34 && nx > 0.28) c = 3;
          else if (nx > 0.55) c = 3;
          else if (d > 0.90 && ny > 0.14) c = 2;
          dot(grid, x, y, c);
        } else if (d < 0.72 && d >= 0.60) {
          dot(grid, x, y, ny < 0 ? 2 : 4);
        }
      }
    }
  }

  function drawCocoa(cx, rimY, t) {
    const rx = 18.8, ry = 8.4;
    const waveR = (t / N);
    for (let y = Math.round(rimY - ry); y <= Math.round(rimY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        let c = 8;
        if (r > 0.85 || ny < -0.58) c = 7;
        else if (nx < -0.18 && ny < 0.32) c = 9;
        if (Math.abs(r - waveR * 0.80) < 0.09 && r < 0.74) c = 10;
        if (Math.abs(r - ((waveR + 0.5) % 1) * 0.80) < 0.07 && r < 0.64) c = 9;
        if (nx > -0.55 && nx < -0.25 && ny > 0.08 && ny < 0.38) c = 10;
        dot(grid, x, y, c);
      }
    }
  }

  function drawSteam(cx, rimY, t) {
    steam.fill(0);
    for (let k = 0; k < 2; k++) {
      const phase = (t / N + k * 0.5) % 1;
      const base = rimY - 7 - k * 2;
      const bx = cx + (k === 0 ? -8.0 : 7.5);
      for (let i = 0; i < 18; i++) {
        const s = i / 17;
        const py = base - s * 22;
        if (py < 4) continue;
        const px = bx + Math.sin(s * 4.6 - phase * Math.PI * 2 + k) * 2.8;
        const thick = (s < 0.14 || s > 0.86) ? 0.85 : 1.38;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx * dx + dy * dy <= thick * thick + 0.1) dot(steam, px + dx, py + dy, dx < 0 && dy <= 0 ? 13 : 12);
          }
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (steam[i]) out[i] = steam[i];
        else if (!out[i] && (steam[i - 1] || steam[i + 1] || steam[i - size] || steam[i + size])) out[i] = 11;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    data.fill(0);
    drawMug(36, 35);
    drawCocoa(36, 35, t);
    out.set(grid);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - size] || grid[i + size])) out[i] = 1;
      }
    }
    drawSteam(36, 35, t);
    for (let i = 0; i < size * size; i++) if (out[i]) data[i] = pal32[out[i]];
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hot_cocoa_mug_iso;
},
function(){
const marshmallow_cocoa_iso = (() => {
  // マシュマロココア　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#261a1a", // 1 outline
    "#8a8076", // 2 cream deep shade
    "#b8ac98", // 3 cream shade
    "#dcceb4", // 4 cream mid
    "#f4e8ce", // 5 cream light
    "#fffaea", // 6 cream highlight
    "#301810", // 7 cocoa deep shadow
    "#542c1a", // 8 cocoa mid
    "#7e482a", // 9 cocoa light
    "#a4b2ca", // 10 marshmallow shadow
    "#e0e6f2", // 11 marshmallow shade
    "#fffefa", // 12 marshmallow pure white
    "#5e6c8a", // 13 steam slate border
    "#dce6f6", // 14 steam mid
    "#fdfeff"  // 15 steam core
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const grid = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);
  const steam = new Uint8Array(size * size);

  function dot(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function drawMarshmallow(mx, my) {
    // Isometric plump pillow marshmallow with flat oval top
    const hw = 5.0, hh = 3.6;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const rx = dx / hw, ry = dy / hh;
        const d = rx * rx + ry * ry;
        if (d > 1.32) continue;
        if (d > 0.88) { dot(grid, mx + dx, my + dy, 1); continue; }
        let c = 12;
        if (dy > 1.1) c = 10;
        else if (dx > 2.2 || dy > 0.3) c = 11;
        dot(grid, mx + dx, my + dy, c);
      }
    }
    dot(grid, mx - 2, my, 11);
    dot(grid, mx - 1, my + 0.6, 11);
    dot(grid, mx + 1, my + 0.6, 11);
    dot(grid, mx + 2, my, 11);
  }

  function drawMug(cx, rimY) {
    const rx = 23.2, ry = 10.8, botY = 64, botRy = 8.6;
    // Handle on right
    const hx = cx + 22.0, hy = rimY + 15.0;
    for (let dy = -11; dy <= 12; dy++) {
      for (let dx = -3; dx <= 12; dx++) {
        const dO = (dx / 9.8) ** 2 + ((dy - dx * 0.14) / 10.8) ** 2;
        const dI = ((dx - 0.6) / 4.6) ** 2 + ((dy - dx * 0.14) / 5.6) ** 2;
        if (dO <= 1.0 && dI >= 1.0 && dx > -2.5) {
          let c = 4;
          if (dy < -5.2) c = 6;
          else if (dy < -1.8) c = 5;
          else if (dy > 4.6 || dx > 6.8) c = 2;
          else if (dI < 1.38) c = 3;
          dot(grid, hx + dx, hy + dy, c);
        }
      }
    }
    // Rounded cream mug belly with warm tan band
    for (let y = rimY; y <= botY + 9; y++) {
      const v = Math.min(1, (y - rimY) / (botY - rimY));
      const belly = Math.sin(Math.pow(v, 0.85) * Math.PI) * 1.8;
      const taper = Math.pow(Math.max(0, 1 - Math.pow(v, 3.0)), 0.35);
      const hw = (rx + belly) * (0.76 + 0.24 * taper);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * botRy;
        if (y > bArc) continue;
        let c = 4;
        if (u < -0.52) c = 5;
        else if (u < 0.14) c = 4;
        else if (u < 0.56) c = 3;
        else c = 2;
        if (y > bArc - 2.6) c = 2;
        if (u > -0.68 && u < -0.44 && v > 0.20 && v < 0.70) c = 6;
        if (y > bArc - 7.0 && y < bArc - 4.0) c = u < 0 ? 3 : 2;
        dot(grid, x, y, c);
      }
    }
    // Thick rim ellipse
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 0.5); x <= Math.round(cx + rx + 0.5); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.72) {
          let c = 6;
          if (ny > 0.34 && nx > 0.28) c = 3;
          else if (nx > 0.55) c = 3;
          else if (d > 0.90 && ny > 0.14) c = 2;
          dot(grid, x, y, c);
        } else if (d < 0.72 && d >= 0.60) {
          dot(grid, x, y, ny < 0 ? 2 : 4);
        }
      }
    }
  }

  function drawCocoaAndMallows(cx, rimY, t) {
    const p = (t / N) * Math.PI * 2;
    const rx = 19.0, ry = 8.6;
    for (let y = Math.round(rimY - ry); y <= Math.round(rimY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        dot(grid, x, y, (r2 > 0.74 || ny < -0.58) ? 7 : (nx < -0.15 ? 9 : 8));
      }
    }
    drawMarshmallow(cx - 7.8, rimY - 2.6 + Math.sin(p) * 1.5);
    drawMarshmallow(cx + 7.2, rimY - 1.8 + Math.sin(p + 2.1) * 1.5);
    drawMarshmallow(cx + 0.2, rimY + 2.4 + Math.sin(p + 4.2) * 1.5);
  }

  function drawSteam(cx, rimY, t) {
    steam.fill(0);
    const prog = t / N;
    for (let i = 0; i < 18; i++) {
      const s = i / 17;
      const py = rimY - 10 - s * 20;
      if (py < 4) continue;
      const px = cx - 2 + Math.sin(s * 5.0 - prog * Math.PI * 2) * 2.6;
      dot(steam, px, py, s < 0.65 ? 15 : 14);
      if (s > 0.1 && s < 0.85) dot(steam, px + 1, py, 14);
    }
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (steam[i]) out[i] = steam[i];
        else if (!out[i] && (steam[i - 1] || steam[i + 1] || steam[i - size] || steam[i + size])) out[i] = 13;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    data.fill(0);
    drawMug(36, 36);
    drawCocoaAndMallows(36, 36, t);
    out.set(grid);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - size] || grid[i + size])) out[i] = 1;
      }
    }
    drawSteam(36, 36, t);
    for (let i = 0; i < size * size; i++) if (out[i]) data[i] = pal32[out[i]];
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return marshmallow_cocoa_iso;
},
function(){
const genmaicha_cup_iso = (() => {
  // 玄米茶　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#241a18", // 1 outline
    "#6e4e38", // 2 clay deep shade
    "#987252", // 3 pottery shadow
    "#c09872", // 4 pottery warm mid
    "#dcb892", // 5 pottery light
    "#f2d6b2", // 6 pottery glazed rim
    "#767a28", // 7 tea deep edge
    "#a4a636", // 8 tea warm yellow-green
    "#cece56", // 9 tea sunlit bright
    "#eae888", // 10 tea glossy glint
    "#82481c", // 11 roasted brown grain
    "#ba7630", // 12 toasted amber grain
    "#fcf2d4", // 13 puffed popped grain
    "#5e6c8a", // 14 steam slate border
    "#dce6f6", // 15 steam mid
    "#fdfeff"  // 16 steam core
  ];
  const pal32 = new Uint32Array(PAL.length);
  for (let i = 1; i < PAL.length; i++) {
    const n = parseInt(PAL[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const grid = new Uint8Array(size * size);
  const out = new Uint8Array(size * size);
  const steam = new Uint8Array(size * size);

  function dot(buf, x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function drawYunomi(cx, rimY) {
    const rx = 22.0, ry = 10.2, botY = 63, footR = 14.6, footRy = footR * 0.44;
    // Unglazed stoneware foot ring
    for (let y = botY - 2; y <= botY + 7; y++) {
      const hw = footR - Math.max(0, y - botY) * 0.25;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = botY + 1.5 + Math.sqrt(Math.max(0, 1 - u * u)) * footRy;
        if (y > bArc) continue;
        dot(grid, x, y, y > bArc - 1.4 ? 2 : (u < -0.25 ? 3 : 2));
      }
    }
    // Ribbed handleless rustic pottery body
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const rib = Math.sin(v * Math.PI * 10.0) * 0.6;
      const hw = rx - v * 5.2 + rib * 0.65;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (footRy * 0.9 + 1.8 * (1 - v));
        if (y > bArc) continue;
        let c = 4;
        if (u < -0.52) c = 5;
        else if (u < 0.12) c = 4;
        else if (u < 0.55) c = 3;
        else c = 2;
        if (rib > 0.35 && u < 0.45) c = Math.min(6, c + 1);
        else if (rib < -0.35) c = Math.max(2, c - 1);
        if (y > bArc - 2.6) c = 2;
        if (((x * 13 + y * 29) % 41) === 0 && u > -0.7 && u < 0.7) c = 2;
        if (u > -0.66 && u < -0.48 && v > 0.22 && v < 0.68) c = 6;
        dot(grid, x, y, c);
      }
    }
    // Hand-thrown rim ellipse
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 0.5); x <= Math.round(cx + rx + 0.5); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.70) {
          let c = 6;
          if (ny > 0.34 && nx > 0.28) c = 3;
          else if (nx > 0.55) c = 3;
          else if (d > 0.90 && ny > 0.14) c = 2;
          dot(grid, x, y, c);
        } else if (d < 0.70 && d >= 0.58) {
          dot(grid, x, y, ny < 0 ? 2 : 3);
        }
      }
    }
  }

  function drawTeaAndRice(cx, rimY, t) {
    const p = (t / N) * Math.PI * 2;
    const rx = 17.5, ry = 8.0;
    for (let y = Math.round(rimY - ry); y <= Math.round(rimY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        let c = 8;
        if (r2 > 0.74 || ny < -0.55) c = 7;
        else if (nx < -0.2 && ny < 0.28) c = 9;
        if (nx > -0.55 && nx < -0.22 && ny > 0.0 && ny < 0.32) c = 10;
        dot(grid, x, y, c);
      }
    }
    const grains = [
      [0.50, 0.2, false], [0.36, 1.5, true], [0.60, 2.7, false],
      [0.44, 3.9, false], [0.26, 4.8, true], [0.64, 5.5, false]
    ];
    for (let k = 0; k < grains.length; k++) {
      const [rad, a0, pop] = grains[k];
      const ang = a0 + p; // full seamless orbit per loop
      const gx = Math.round(cx + Math.cos(ang) * rx * rad);
      const gy = Math.round(rimY + Math.sin(ang) * ry * rad);
      if (pop) {
        dot(grid, gx, gy, 13); dot(grid, gx + 1, gy, 13);
        dot(grid, gx, gy - 1, 13); dot(grid, gx + 1, gy + 1, 12);
      } else {
        dot(grid, gx - 1, gy, 11); dot(grid, gx, gy, 12); dot(grid, gx + 1, gy, 11);
      }
    }
  }

  function drawSteam(cx, rimY, t) {
    steam.fill(0);
    const prog = t / N;
    for (let i = 0; i < 18; i++) {
      const s = i / 17;
      const py = rimY - 7 - s * 22;
      if (py < 4) continue;
      const px = cx - 1 + Math.sin(s * 5.2 - prog * Math.PI * 2) * 3.0;
      if (s >= 0.78 && (i % 2 === 1)) continue;
      dot(steam, px, py, s < 0.55 ? 16 : 15);
      if (s > 0.1 && s < 0.68) dot(steam, px + 1, py, 15);
    }
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (steam[i]) out[i] = steam[i];
        else if (!out[i] && (steam[i - 1] || steam[i + 1] || steam[i - size] || steam[i + size])) out[i] = 14;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    data.fill(0);
    drawYunomi(40, 35);
    drawTeaAndRice(40, 35, t);
    out.set(grid);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - size] || grid[i + size])) out[i] = 1;
      }
    }
    drawSteam(40, 35, t);
    for (let i = 0; i < size * size; i++) if (out[i]) data[i] = pal32[out[i]];
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return genmaicha_cup_iso;
}
]);
