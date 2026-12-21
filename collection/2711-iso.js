window.pixelBatch("2711-iso",[
function(){
const kyusu_green_tea_iso = (() => {
  // 急須の緑茶　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#221212", // 1 outline
    "#5c2218", // 2 clay deep shadow
    "#883622", // 3 clay shade
    "#b24e30", // 4 clay warm vermilion-brown
    "#d66e48", // 5 clay light
    "#f49e74", // 6 clay satin highlight
    "#448630", // 7 tea deep green
    "#86c64c", // 8 tea bright green
    "#d6f4a8", // 9 tea glint highlight
    "#5e6c8a", // 10 steam slate border
    "#dce6f6", // 11 steam mid
    "#fdfeff"  // 12 steam core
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

  function drawKyusu(cx, cy, t) {
    const p = (t / N) * Math.PI * 2;
    // 1. Short angled pouring spout projecting lower-left in quarter-view
    for (let s = 0; s <= 15; s++) {
      const u = s / 15;
      const sx = cx - 14 - u * 13.5;
      const sy = cy + 6 - u * 10.5;
      const thick = 4.6 - u * 1.9;
      for (let d = -Math.ceil(thick); d <= Math.ceil(thick); d++) {
        let c = 4;
        if (d < -thick * 0.4) c = 5;
        else if (d > thick * 0.4) c = 2;
        else if (d > 0) c = 3;
        dot(grid, sx + d * 0.45, sy + d * 0.88, c);
      }
      if (s === 15) {
        dot(grid, sx - 1, sy, 2);
        dot(grid, sx - 1, sy + 1, 2);
      }
    }
    // 2. Classic yokode straight hollow clay handle extending upper-right in 2:1 quarter-view
    for (let s = 0; s <= 16; s++) {
      const u = s / 16;
      const hx = cx + 15 + u * 16.5;
      const hy = cy - 1 - u * 7.2;
      const r = 3.2 + u * 0.8;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        let c = 4;
        if (dy < -1.6) c = 6;
        else if (dy < 0.2) c = 5;
        else if (dy > 1.8) c = 2;
        else c = 3;
        dot(grid, hx, hy + dy, c);
      }
    }
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -2; dx <= 3; dx++) {
        const d = (dx / 2.8) ** 2 + (dy / 3.8) ** 2;
        if (d <= 1.0) dot(grid, cx + 32 + dx, cy - 8.2 + dy, d < 0.42 ? 2 : (dx > 0 ? 2 : 3));
      }
    }
    // 3. Flat isometric bottom foot ring
    const footR = 13.5, footRy = 5.6;
    for (let y = cy + 12; y <= cy + 22; y++) {
      for (let x = Math.round(cx - footR); x <= Math.round(cx + footR); x++) {
        const u = (x - cx) / footR;
        const bArc = cy + 15.5 + Math.sqrt(Math.max(0, 1 - u * u)) * footRy;
        if (y > bArc) continue;
        dot(grid, x, y, y > bArc - 1.5 ? 2 : (u < -0.2 ? 3 : 2));
      }
    }
    // 4. Round bulbous shudei teapot belly
    const rx = 20.5, ry = 16.0;
    for (let y = Math.round(cy - ry); y <= Math.round(cy + ry + 3); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const bArc = cy + 12.8 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 6.8;
        if (y > bArc) continue;
        const d = nx * nx + ny * ny;
        if (d > 1.04) continue;
        let c = 4;
        if (ny > 0.56 || nx > 0.58 || y > bArc - 2.6) c = 2;
        else if (nx > 0.22 || ny > 0.30) c = 3;
        else if (nx < -0.28 && ny < 0.16) c = 5;
        if (nx > -0.62 && nx < -0.28 && ny > -0.45 && ny < 0.12) c = 6;
        if (Math.abs(ny + 0.48) < 0.08) c = nx < 0.2 ? 3 : 2;
        if (((x * 17 + y * 31) % 53) === 0 && c === 4) c = 3;
        dot(grid, x, y, c);
      }
    }
    // 5. Recessed isometric domed lid
    const lidY = cy - 11.5;
    for (let y = Math.round(lidY - 7); y <= Math.round(lidY + 7); y++) {
      for (let x = cx - 15; x <= cx + 15; x++) {
        const nx = (x - cx) / 14.2, ny = (y - lidY) / 6.8;
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;
        let c = 4;
        if (ny < -0.25 && nx < 0.15) c = 5;
        else if (nx > 0.45 || ny > 0.45) c = 2;
        else if (ny > 0.15) c = 3;
        if (d > 0.85 && ny > 0.2) c = 2;
        dot(grid, x, y, c);
      }
    }
    // Lid center rim ring + plump button knob
    const ky = lidY - 6.8;
    for (let y = ky - 4; y <= ky + 4; y++) {
      for (let x = cx - 5; x <= cx + 5; x++) {
        const d = ((x - cx) / 4.4) ** 2 + ((y - ky) / 3.4) ** 2;
        if (d <= 1.0) {
          let c = d < 0.45 && x <= cx && y < ky ? 6 : (x > cx + 1 || y > ky + 1 ? 2 : (x < cx ? 5 : 4));
          dot(grid, x, y, c);
        }
      }
    }
    // Tiny steam air-hole on lid
    dot(grid, cx + 7, lidY - 2, 1);
    dot(grid, cx + 8, lidY - 2, 1);
    // 6. Glistening green tea drop hanging & swelling from spout tip
    const dropS = 0.5 + 0.5 * Math.sin(p);
    const dx = cx - 29.5, dy = cy - 2.0 + dropS * 2.0;
    dot(grid, dx, dy - 1, 7);
    dot(grid, dx - 1, dy, 8); dot(grid, dx, dy, 9); dot(grid, dx + 1, dy, 7);
    if (dropS > 0.32) {
      dot(grid, dx - 1, dy + 1, 8); dot(grid, dx, dy + 1, 8); dot(grid, dx + 1, dy + 1, 7);
      dot(grid, dx, dy + 2, 7);
    }
  }

  function drawSteam(cx, cy, t) {
    steam.fill(0);
    for (let k = 0; k < 2; k++) {
      const prog = ((t / N) + k * 0.5) % 1;
      const py = (cy - 18) - prog * 21;
      if (py < 4) continue;
      const px = cx + 8 + Math.sin(prog * Math.PI * 2 + k) * 2.4;
      const r = prog < 0.3 ? 1.4 : (prog < 0.72 ? 2.3 : 1.6);
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy <= r * r + 0.2) dot(steam, px + dx, py + dy, dx <= 0 && dy <= 0 ? 12 : 11);
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (steam[i]) out[i] = steam[i];
        else if (!out[i] && (steam[i - 1] || steam[i + 1] || steam[i - size] || steam[i + size])) out[i] = 10;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    data.fill(0);
    drawKyusu(38, 46, t);
    out.set(grid);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - size] || grid[i + size])) out[i] = 1;
      }
    }
    drawSteam(38, 46, t);
    for (let i = 0; i < size * size; i++) if (out[i]) data[i] = pal32[out[i]];
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return kyusu_green_tea_iso;
},
function(){
const roasted_hojicha_iso = (() => {
  // ほうじ茶　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#1c1414", // 1 outline
    "#362a24", // 2 stoneware deep shadow
    "#524036", // 3 stoneware dark mid
    "#745c4a", // 4 stoneware warm clay
    "#947860", // 5 stoneware light rim
    "#ba9e82", // 6 satin highlight
    "#622e12", // 7 hojicha deep edge
    "#9a4e1a", // 8 hojicha amber mid
    "#ce7c2c", // 9 hojicha glowing amber
    "#f4bc60", // 10 light ring glint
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

  function drawYunomi(cx, rimY) {
    const rx = 21.8, ry = 10.0, botY = 63, footR = 14.2, footRy = footR * 0.44;
    for (let y = botY - 2; y <= botY + 7; y++) {
      const hw = footR - Math.max(0, y - botY) * 0.25;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = botY + 1.5 + Math.sqrt(Math.max(0, 1 - u * u)) * footRy;
        if (y > bArc) continue;
        dot(grid, x, y, y > bArc - 1.4 ? 2 : (u < -0.25 ? 4 : 3));
      }
    }
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const hw = rx - v * 4.2 + Math.sin(v * Math.PI) * 1.8;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (footRy * 0.9 + 1.8 * (1 - v));
        if (y > bArc) continue;
        let c = 4;
        if (u < -0.52) c = 5;
        else if (u < 0.14) c = 4;
        else if (u < 0.56) c = 3;
        else c = 2;
        if (v > 0.36 && v < 0.47 && y > rimY + Math.sqrt(Math.max(0, 1 - u * u)) * ry + 1.0) c = u < 0 ? 5 : 3;
        if (y > bArc - 2.6) c = 2;
        if (((x * 19 + y * 23) % 37) === 0 && u > -0.7 && u < 0.7) c = 5;
        if (((x * 11 + y * 31) % 43) === 0 && u > -0.7 && u < 0.7) c = 2;
        if (u > -0.66 && u < -0.48 && v > 0.22 && v < 0.72) c = 6;
        dot(grid, x, y, c);
      }
    }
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

  function drawTea(cx, rimY, t) {
    const p = (t / N) * Math.PI * 2;
    const rx = 17.5, ry = 7.8;
    const ringR = 0.22 + 0.30 * (0.5 + 0.5 * Math.sin(p));
    for (let y = Math.round(rimY - ry); y <= Math.round(rimY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        let c = 8;
        if (r > 0.85 || ny < -0.58) c = 7;
        else if (nx < -0.2 && ny < 0.3) c = 9;
        if (Math.abs(r - ringR) < 0.085 && r < 0.72) c = 10;
        if (nx > -0.52 && nx < -0.22 && ny > 0.05 && ny < 0.32) c = 10;
        dot(grid, x, y, c);
      }
    }
  }

  function drawSteam(cx, rimY, t) {
    steam.fill(0);
    for (let k = 0; k < 2; k++) {
      const phase = (t / N + k * 0.45) % 1;
      const bx = cx + (k === 0 ? -7.2 : 6.4);
      for (let i = 0; i < 18; i++) {
        const s = i / 17;
        const py = rimY - 7 - s * 22;
        if (py < 4) continue;
        const px = bx + Math.sin(s * 4.6 - phase * Math.PI * 2 + k * 1.6) * 2.5;
        dot(steam, px, py, s < 0.65 ? 13 : 12);
        if (s > 0.14 && s < 0.75) dot(steam, px + 1, py, 12);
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
    drawYunomi(40, 35);
    drawTea(40, 35, t);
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
return roasted_hojicha_iso;
},
function(){
const barley_tea_iso = (() => {
  // 麦茶　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#201820", // 1 outline
    "#6280a0", // 2 glass deep shade
    "#9ab8d6", // 3 glass mid
    "#d0e6f6", // 4 glass light
    "#fdfeff", // 5 glass bright highlight
    "#5c2e12", // 6 mugicha deep shadow
    "#8e4e1e", // 7 mugicha rich brown-amber
    "#be7630", // 8 mugicha glowing amber
    "#e6ae60", // 9 mugicha sunlit highlight
    "#9cc6e0", // 10 ice shadow
    "#d0ecfa", // 11 ice mid
    "#fafeff"  // 12 ice glint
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

  const cx = 40, topY = 21, botY = 62, aspect = 0.44;
  function rAt(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 21.8 + Math.sin(v * Math.PI) * 3.4 - v * 4.2;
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

    const surfY = 29, topRx = rAt(topY), botRx = rAt(botY);
    const tilt = 1.0 * Math.sin(p);

    for (let y = botY + 3; y >= botY - 2; y--) {
      const r = botRx + (y > botY ? 0.3 : 0);
      oval(y >= botY + 2 ? 2 : (y >= botY ? 3 : 4), cx, y, r, r * aspect, 1);
    }
    for (let y = topY; y <= surfY + 2; y++) {
      const r = rAt(y);
      oval(y < topY + 3 ? 5 : 4, cx, y, r, r * aspect, 1);
    }
    for (let y = topY; y <= surfY + 1; y++) {
      const r = rAt(y) - 1.8;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        if (Math.abs(u) > 0.74) dot(2, x, y, 2);
        else if (u < -0.2) dot(5, x, y, 2);
      }
    }
    for (let y = surfY - 2; y <= botY + 1; y++) {
      const r = rAt(y), rLiq = r - 1.9;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const localTop = surfY + u * tilt;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.4;
        if (y < localTop - 0.5 || y > botCurve + 1.4) continue;
        if (Math.abs(u) > rLiq / r) dot(u < -0.86 ? 5 : (u > 0.86 ? 2 : 4), x, y, 3);
        else if (y > botCurve - 1.2) dot(y > botCurve ? 2 : 3, x, y, 3);
        else {
          let c = 7;
          if (u > 0.46 || y > botCurve - 4.2) c = 6;
          else if (u < -0.38) c = 8;
          if (u > -0.62 && u < -0.28 && y > localTop + 6 && y < botCurve - 7) c = 9;
          dot(c, x, y, 3);
        }
      }
    }
    // Top amber meniscus
    const surfR = rAt(surfY) - 1.9, surfRy = surfR * aspect;
    for (let y = Math.floor(surfY - surfRy - 3); y <= Math.ceil(surfY + surfRy + 3); y++) {
      for (let x = Math.ceil(cx - surfR); x <= Math.floor(cx + surfR); x++) {
        const u = (x - cx) / surfR;
        const v = (y - (surfY + u * tilt)) / surfRy;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        dot(rr > 0.78 ? (v < 0 ? 6 : 9) : (u < -0.2 ? 8 : 7), x, y, 4.2);
      }
    }
    // Two tilting clear ice cubes
    drawIce(cx - 7.4, surfY - 0.2 + Math.sin(p) * 1.4, 5.4, 0.24 + Math.sin(p) * 0.12, 5.0);
    drawIce(cx + 7.2, surfY + 1.4 + Math.cos(p) * 1.5, 5.2, -0.26 + Math.cos(p) * 0.12, 5.2);

    for (let x = Math.ceil(cx - botRx); x <= Math.floor(cx + botRx); x++) {
      const u = (x - cx) / botRx;
      if (Math.abs(u) > 0.98) continue;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) + 0.8;
      dot(u < 0.1 ? 4 : 3, x, Math.round(arcY), 6.0);
      dot(u < -0.05 ? 5 : 2, x, Math.round(arcY + 1), 6.0);
    }
    const rimRx = topRx + 1.0, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? 4 : 3, x, y - 1, 7.0);
      dot(front ? (Math.cos(a) < 0.2 ? 5 : 4) : 4, x, y, 7.0);
      dot(front ? 2 : 3, x, y + 1, 7.0);
    }
    for (let y = 34; y <= 59; y++) {
      const r = rAt(y), lx = Math.round(cx - r * 0.68);
      if (y < 53) { dot(5, lx, y, 6.6); dot(4, lx + 1, y, 6.6); }
      else dot(4, lx, y, 6.6);
    }
    // Single clear droplet sliding down outer side
    const dp = ((t + 12) % N) / N;
    if (dp < 0.88) {
      const dy = 33 + (dp / 0.88) * 28;
      const dx = cx + rAt(dy) * 0.56;
      dot(5, dx, dy - 1, 7.5);
      dot(4, dx - 1, dy, 7.5); dot(5, dx, dy, 7.5); dot(2, dx + 1, dy, 7.5);
      dot(4, dx, dy + 1, 7.5); dot(2, dx, dy + 2, 7.5);
      if (dp > 0.08) dot(4, dx, dy - 3, 7.4);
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
return barley_tea_iso;
},
function(){
const matcha_bowl_iso = (() => {
  // 立てた抹茶　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#16121a", // 1 outline
    "#28222a", // 2 raku deep charcoal
    "#423a44", // 3 raku dark matte mid
    "#625862", // 4 raku matte plum-slate
    "#847a86", // 5 raku satin sheen
    "#aca2ae", // 6 edge highlight
    "#225826", // 7 matcha deep pool shadow
    "#3a8434", // 8 matcha vivid green
    "#60ae48", // 9 matcha bright frothy foam
    "#96d470", // 10 creamy microfoam crest
    "#ceeea8", // 11 sunlit foam highlight
    "#5e6c8a", // 12 steam slate border
    "#dce6f6", // 13 steam mid
    "#fdfeff"  // 14 steam core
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

  function drawChawan(cx, rimY) {
    const rx = 27.5, ry = 12.6, botY = 63, footR = 15.8, footRy = footR * 0.43;
    for (let y = botY - 2; y <= botY + 7; y++) {
      const hw = footR - Math.max(0, y - botY) * 0.28;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = botY + 1.5 + Math.sqrt(Math.max(0, 1 - u * u)) * footRy;
        if (y > bArc) continue;
        dot(grid, x, y, y > bArc - 1.5 ? 2 : (u < -0.2 ? 4 : 3));
      }
    }
    for (let y = rimY - 1; y <= botY; y++) {
      const v = Math.max(0, (y - rimY) / (botY - rimY));
      const wobble = Math.sin(v * 6.5) * 0.7;
      const curve = Math.pow(Math.max(0, 1 - Math.pow(v, 2.5)), 0.42);
      const hw = footR + (rx - footR) * curve + wobble;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (footRy * 0.9 + 2.2 * (1 - v));
        if (y > bArc) continue;
        let c = 3;
        if (u < -0.52) c = 4;
        else if (u < 0.14) c = 3;
        else c = 2;
        if (y > bArc - 2.6) c = 2;
        if (Math.sin(x * 0.6 + y * 0.4) > 0.72 && u < 0.3 && c === 3) c = 4;
        if (((x * 13 + y * 19) % 31) === 0 && u > -0.7 && u < 0.6) c = 2;
        if (u > -0.68 && u < -0.42 && v > 0.25 && v < 0.70) c = u < -0.52 ? 5 : 4;
        if (u > -0.62 && u < -0.50 && v > 0.32 && v < 0.52) c = 6;
        dot(grid, x, y, c);
      }
    }
    for (let y = Math.round(rimY - ry - 2); y <= Math.round(rimY + ry + 2); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - rimY) / ry - Math.sin(nx * 5.2) * 0.07;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.74) {
          let c = 5;
          if (ny > 0.32 && nx > 0.28) c = 3;
          else if (nx > 0.55) c = 3;
          else if (ny < -0.4 && nx < 0.1) c = 6;
          else if (d > 0.90 && ny > 0.15) c = 2;
          dot(grid, x, y, c);
        } else if (d < 0.74 && d >= 0.64) {
          dot(grid, x, y, ny < 0 ? 2 : 3);
        }
      }
    }
  }

  function drawMatchaFoam(cx, rimY, t) {
    const p = (t / N) * Math.PI * 2;
    const rx = 22.8, ry = 10.2;
    const puff = 0.5 + 0.5 * Math.sin(p);
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const r = Math.sqrt(r2);
        let c = 9;
        if (r > 0.88) c = 7;
        else if (r > 0.74) c = 8;
        else if (r < 0.44 + puff * 0.10 && nx < 0.22 && ny < 0.28) c = 10;
        else if (nx > 0.42 || ny > 0.48) c = 8;
        const sp = (x * 17 + y * 29) % 19;
        if (r < 0.76 && sp === 0) c = 11;
        else if (r < 0.76 && sp === 5) c = 8;
        if (r < 0.28 && Math.abs(nx + 0.1) < 0.2 && Math.abs(ny + 0.08) < 0.22 && puff > 0.35) c = 11;
        dot(grid, x, y - (r < 0.42 ? Math.round(puff * 1.2) : 0), c);
      }
    }
  }

  function drawSteam(cx, rimY, t) {
    steam.fill(0);
    const prog = t / N;
    for (let i = 0; i < 16; i++) {
      const s = i / 15;
      const py = rimY - 10 - s * 20;
      if (py < 4) continue;
      const px = cx - 4 + Math.sin(s * 4.5 - prog * Math.PI * 2) * 3.2;
      if (s > 0.76 && i % 2 === 1) continue;
      dot(steam, px, py, s < 0.55 ? 14 : 13);
      if (s > 0.15 && s < 0.62) dot(steam, px + 1, py, 13);
    }
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (steam[i]) out[i] = steam[i];
        else if (!out[i] && (steam[i - 1] || steam[i + 1] || steam[i - size] || steam[i + size])) out[i] = 12;
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);
    data.fill(0);
    drawChawan(40, 38);
    drawMatchaFoam(40, 38, t);
    out.set(grid);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - size] || grid[i + size])) out[i] = 1;
      }
    }
    drawSteam(40, 38, t);
    for (let i = 0; i < size * size; i++) if (out[i]) data[i] = pal32[out[i]];
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return matcha_bowl_iso;
},
function(){
const herbal_tea_cup_iso = (() => {
  // ハーブティー　12fps・48コマ
  const size = 80;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#28141e", // 1 outline
    "#6882a0", // 2 glass deep shade
    "#a0bcd8", // 3 glass mid
    "#d6e8f8", // 4 glass light
    "#fdfeff", // 5 glass highlight
    "#761024", // 6 deep ruby shadow
    "#b01a34", // 7 vibrant ruby mid
    "#e0364e", // 8 glowing translucent red
    "#fa7686", // 9 rosy surface sheen
    "#92122c", // 10 petal dark edge
    "#d62642", // 11 petal mid
    "#fc8898", // 12 petal bright edge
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

  function drawCup(cx, rimY, t) {
    const p = (t / N) * Math.PI * 2;
    const rx = 24.0, ry = 11.2, botY = 63, footR = 12.2, footRy = footR * 0.44;
    // Delicate glass handle right
    const hx = cx + 22.0, hy = rimY + 13.5;
    for (let dy = -9; dy <= 10; dy++) {
      for (let dx = -3; dx <= 12; dx++) {
        const dO = (dx / 9.2) ** 2 + ((dy - dx * 0.14) / 8.8) ** 2;
        const dI = ((dx - 0.4) / 5.0) ** 2 + ((dy - dx * 0.14) / 5.0) ** 2;
        if (dO <= 1.0 && dI >= 1.0 && dx > -2.5) {
          let c = 4;
          if (dy < -4.2) c = 5;
          else if (dy > 4.2 || dx > 6.6) c = 2;
          else if (dI < 1.32) c = 3;
          dot(grid, hx + dx, hy + dy, c);
        }
      }
    }
    // Clear glass foot ring
    for (let y = botY - 2; y <= botY + 6; y++) {
      const hw = footR - Math.max(0, y - botY) * 0.3;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = botY + 1.5 + Math.sqrt(Math.max(0, 1 - u * u)) * footRy;
        if (y > bArc) continue;
        dot(grid, x, y, y > bArc - 1.4 ? 2 : (u < -0.2 ? 5 : 3));
      }
    }
    // Glass bowl filled with glowing ruby tea
    for (let y = rimY; y <= botY; y++) {
      const v = (y - rimY) / (botY - rimY);
      const curve = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
      const hw = footR + (rx - footR) * curve;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (footRy * 0.9 + 1.8 * (1 - v));
        if (y > bArc) continue;
        if (Math.abs(u) > (hw - 2.0) / hw) { dot(grid, x, y, u < 0 ? 4 : 2); continue; }
        if (y > bArc - 3.6) { dot(grid, x, y, y > bArc - 1.6 ? 2 : (u < -0.2 ? 5 : 3)); continue; }
        let c = 7;
        if (u > 0.48 || v > 0.78) c = 6;
        else if (u < -0.35 && v < 0.65) c = 8;
        if (u > -0.62 && u < -0.30 && v > 0.28 && v < 0.64) c = 9;
        dot(grid, x, y, c);
      }
    }
    // Ruby surface ellipse
    const lrx = 20.6, lry = 9.0;
    for (let y = Math.round(rimY - lry); y <= Math.round(rimY + lry); y++) {
      for (let x = Math.round(cx - lrx); x <= Math.round(cx + lrx); x++) {
        const nx = (x - cx) / lrx, ny = (y - rimY) / lry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        let c = 8;
        if (r2 > 0.78 || ny < -0.6) c = 6;
        else if (nx > 0.3) c = 7;
        else if (nx < -0.2 && ny > -0.2 && ny < 0.35) c = 9;
        dot(grid, x, y, c);
      }
    }
    // Three floating red petals smoothly orbiting a full loop
    const petals = [[0.42, 0.4], [0.56, 2.3], [0.32, 4.1]];
    for (let k = 0; k < petals.length; k++) {
      const [rad, a0] = petals[k];
      const ang = a0 + p;
      const px = cx + Math.cos(ang) * lrx * rad;
      const py = rimY + Math.sin(ang) * lry * rad;
      dot(grid, px - 2, py, 10);
      dot(grid, px - 1, py - 1, 12); dot(grid, px, py - 1, 12);
      dot(grid, px - 1, py, 11); dot(grid, px, py, 11); dot(grid, px + 1, py, 10);
      dot(grid, px + 2, py + 1, 10); dot(grid, px, py + 1, 10);
    }
    // Crisp clear glass rim lip
    for (let y = Math.round(rimY - ry - 1); y <= Math.round(rimY + ry + 1); y++) {
      for (let x = Math.round(cx - rx - 0.5); x <= Math.round(cx + rx + 0.5); x++) {
        const nx = (x - cx) / rx, ny = (y - rimY) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0 && d >= 0.78) dot(grid, x, y, nx < 0.25 ? 5 : (nx < 0.65 ? 4 : 3));
      }
    }
    // Curved specular streak on glass bowl
    for (let y = rimY + 9; y <= botY - 5; y++) {
      const v = (y - rimY) / (botY - rimY);
      const hw = footR + (rx - footR) * Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.0)));
      const lx = Math.round(cx - hw * 0.68);
      dot(grid, lx, y, 5);
      if (y % 4 !== 0 && y < botY - 12) dot(grid, lx + 1, y, 4);
    }
  }

  function drawSteam(cx, rimY, t) {
    steam.fill(0);
    const prog = t / N;
    for (let i = 0; i < 18; i++) {
      const s = i / 17;
      const py = rimY - 8 - s * 21;
      if (py < 4) continue;
      const px = cx - 2 + Math.sin(s * 5.2 - prog * Math.PI * 2) * 3.2;
      dot(steam, px, py, s < 0.6 ? 15 : 14);
      if (s > 0.12 && s < 0.78) dot(steam, px + 1, py, 14);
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
    drawCup(36, 36, t);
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
return herbal_tea_cup_iso;
},
function(){
const oolong_tea_glass_iso = (() => {
  // 烏龍茶　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#201216", // 1 outline
    "#627e9e", // 2 glass deep shade
    "#9cb8d6", // 3 glass mid
    "#d2e6f6", // 4 glass light
    "#fdfeff", // 5 glass highlight
    "#44160e", // 6 oolong deep shadow
    "#742614", // 7 oolong rich red-brown
    "#a8441c", // 8 oolong copper-amber
    "#e08238", // 9 amber edge reflection
    "#9abad0", // 10 ice shadow
    "#cee8f6", // 11 ice mid
    "#f8fdff", // 12 ice glint
    "#c07642"  // 13 submerged amber-tinted ice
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

  const cx = 41, topY = 17, botY = 66, aspect = 0.43;
  function rAt(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 18.2 - v * 3.8;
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
        else if (u + v < -sz * 0.3) c = sub ? 9 : 12;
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

    const surfY = 25, topRx = rAt(topY), botRx = rAt(botY);
    const tilt = 0.9 * Math.sin(p);

    for (let y = botY + 3; y >= botY - 2; y--) {
      const r = botRx + (y > botY ? 0.3 : 0);
      oval(y >= botY + 2 ? 2 : (y >= botY ? 3 : 4), cx, y, r, r * aspect, 1);
    }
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
    const glintY = 40 + Math.sin(p) * 12;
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
          else if (u < -0.35) c = 8;
          if (u > -0.68 && u < -0.38 && y > localTop + 8 && y < botCurve - 8) c = 9;
          if (u > 0.60 && Math.abs(y - glintY) < 4.2) c = 9;
          dot(c, x, y, 3);
        }
      }
    }
    drawIce(cx - 0.5, 46.5 + Math.sin(p + 1.8) * 1.4, 4.8, 0.14 - Math.sin(p) * 0.06, true, 4.0);
    const surfR = rAt(surfY) - 1.8, surfRy = surfR * aspect;
    for (let y = Math.floor(surfY - surfRy - 3); y <= Math.ceil(surfY + surfRy + 3); y++) {
      for (let x = Math.ceil(cx - surfR); x <= Math.floor(cx + surfR); x++) {
        const u = (x - cx) / surfR;
        const v = (y - (surfY + u * tilt)) / surfRy;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = u < -0.2 ? 8 : 7;
        if (rr > 0.72) c = (Math.abs(u - Math.sin(p) * 0.5) < 0.35 && v > 0) ? 9 : 6;
        dot(c, x, y, 4.5);
      }
    }
    drawIce(cx - 5.4, surfY + 0.4 + Math.sin(p) * 1.3, 4.8, 0.25 + Math.sin(p) * 0.09, false, 5.1);
    drawIce(cx + 5.2, surfY + 1.9 + Math.cos(p) * 1.3, 4.7, -0.28 + Math.cos(p) * 0.09, false, 5.3);

    for (let x = Math.ceil(cx - botRx); x <= Math.floor(cx + botRx); x++) {
      const u = (x - cx) / botRx;
      if (Math.abs(u) > 0.98) continue;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) + 0.8;
      dot(u < 0.1 ? 4 : 3, x, Math.round(arcY), 6.0);
      dot(u < -0.05 ? 5 : 2, x, Math.round(arcY + 1), 6.0);
    }
    const rimRx = topRx + 1.0, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? 4 : 3, x, y - 1, 7.0);
      dot(front ? (Math.cos(a) < 0.2 ? 5 : 4) : 4, x, y, 7.0);
      dot(front ? 2 : 3, x, y + 1, 7.0);
    }
    for (let y = 30; y <= 63; y++) {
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
return oolong_tea_glass_iso;
},
function(){
const plain_melon_soda_iso = (() => {
  // メロンソーダ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#12221c", // 1 outline
    "#62809e", // 2 glass deep shade
    "#9cb8d6", // 3 glass mid
    "#d2e8f6", // 4 glass light
    "#fdfeff", // 5 glass highlight
    "#0e7642", // 6 soda deep shadow
    "#1aae60", // 7 soda vibrant emerald
    "#42e086", // 8 soda glowing mint-emerald
    "#a4fac2", // 9 soda sunlit rim glow
    "#9cd6d0", // 10 ice shadow
    "#d6f4f0", // 11 ice mid
    "#fafffc"  // 12 ice glint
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

  const cx = 41, topY = 17, botY = 66, aspect = 0.43;
  function rAt(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 18.6 - v * 3.8;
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
    [-7, 0, 1], [3, 6, 1], [-2, 12, 2], [6, 18, 1], [-5, 24, 2], [1, 30, 1],
    [8, 36, 1], [-8, 41, 1], [4, 9, 2], [-1, 21, 1], [5, 29, 2], [-4, 38, 1]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const surfY = 25, topRx = rAt(topY), botRx = rAt(botY);

    for (let y = botY + 3; y >= botY - 2; y--) {
      const r = botRx + (y > botY ? 0.3 : 0);
      oval(y >= botY + 2 ? 2 : (y >= botY ? 3 : 4), cx, y, r, r * aspect, 1);
    }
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
    for (let y = surfY - 2; y <= botY + 1; y++) {
      const r = rAt(y), rLiq = r - 1.8;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.4;
        if (y < surfY - 0.5 || y > botCurve + 1.4) continue;
        if (Math.abs(u) > rLiq / r) dot(u < -0.85 ? 5 : (u > 0.85 ? 2 : 4), x, y, 3);
        else if (y > botCurve - 1.1) dot(y > botCurve ? 2 : 3, x, y, 3);
        else {
          let c = 7;
          if (u > 0.48 || y > botCurve - 4.0) c = 6;
          else if (u < -0.32) c = 8;
          if (u > -0.60 && u < -0.20 && y > surfY + 8 && y < botCurve - 8) c = 9;
          dot(c, x, y, 3);
        }
      }
    }
    // Fizzy emerald top meniscus
    const surfR = rAt(surfY) - 1.8, surfRy = surfR * aspect;
    for (let y = Math.floor(surfY - surfRy - 2); y <= Math.ceil(surfY + surfRy + 2); y++) {
      for (let x = Math.ceil(cx - surfR); x <= Math.floor(cx + surfR); x++) {
        const u = (x - cx) / surfR, v = (y - surfY) / surfRy;
        const rr = u * u + v * v;
        if (rr <= 1.0) dot(rr > 0.72 ? 9 : 8, x, y, 4.3);
      }
    }
    // Two bobbing ice cubes
    drawIce(cx - 5.2, surfY + 0.6 + Math.sin(p) * 1.4, 5.0, 0.22 + Math.sin(p) * 0.08, 5.0);
    drawIce(cx + 5.2, surfY + 3.0 + Math.cos(p) * 1.4, 4.9, -0.24 + Math.cos(p) * 0.08, 5.2);

    // Rising carbonation bubbles popping at surface
    for (let k = 0; k < bubbles.length; k++) {
      const [bx0, off, sp] = bubbles[k];
      const u = ((t * sp + off) % N) / N;
      const by = (botY - 3) - u * (botY - 3 - surfY);
      const bx = cx + bx0 + Math.sin(u * Math.PI * 4 + off) * 1.2;
      if (u < 0.90) {
        dot(5, bx, by, 5.5);
        if (off % 3 === 0) dot(9, bx + 1, by, 5.4);
      } else {
        dot(5, bx - 1, surfY - 1, 5.8);
        dot(5, bx + 1, surfY - 1, 5.8);
        dot(9, bx, surfY - 2, 5.8);
      }
    }
    for (let x = Math.ceil(cx - botRx); x <= Math.floor(cx + botRx); x++) {
      const u = (x - cx) / botRx;
      if (Math.abs(u) > 0.98) continue;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) + 0.8;
      dot(u < 0.1 ? 4 : 3, x, Math.round(arcY), 6.0);
      dot(u < -0.05 ? 5 : 2, x, Math.round(arcY + 1), 6.0);
    }
    const rimRx = topRx + 1.0, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? 4 : 3, x, y - 1, 7.0);
      dot(front ? (Math.cos(a) < 0.2 ? 5 : 4) : 4, x, y, 7.0);
      dot(front ? 2 : 3, x, y + 1, 7.0);
    }
    for (let y = 30; y <= 62; y++) {
      const r = rAt(y), lx = Math.round(cx - r * 0.65);
      if (y < 55) { dot(5, lx, y, 6.7); dot(4, lx + 1, y, 6.7); }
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
return plain_melon_soda_iso;
},
function(){
const blue_cream_soda_iso = (() => {
  // ブルークリームソーダ　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#161a2a", // 1 outline
    "#627ea0", // 2 glass deep shade
    "#9ab8d6", // 3 glass mid
    "#d2e8f8", // 4 glass light
    "#fdfeff", // 5 glass bright highlight
    "#1472ba", // 6 soda deep blue
    "#30a6ea", // 7 soda vivid sky-blue
    "#72d4fc", // 8 soda glowing aqua
    "#c2f2ff", // 9 soda bright highlight
    "#b6a48a", // 10 vanilla shadow
    "#deceb4", // 11 vanilla shade
    "#f6ecd6", // 12 vanilla mid
    "#fffdf4", // 13 vanilla bright highlight
    "#921422", // 14 cherry dark
    "#e02638", // 15 cherry bright red
    "#ffa8b2", // 16 cherry glossy glint
    "#428030"  // 17 cherry stem green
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

  const bubbles = [
    [-7, 0], [3, 9], [-2, 17], [6, 25], [-5, 33], [1, 41], [8, 13], [-8, 28], [4, 21]
  ];

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    const bob = Math.sin(p) * 1.4;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const cx = 41, topY = 36, bowlBot = 60, topRx = 19.6, aspect = 0.44;
    // 1. Isometric flared pedestal base foot
    for (let y = 72; y >= 66; y--) {
      const f = (72 - y) / 6;
      const r = 16.5 - f * 4.5;
      oval(y >= 71 ? 2 : (y >= 69 ? 3 : 4), cx, y - 3.5, r, r * aspect, 1);
    }
    for (let y = 66; y >= 58; y--) {
      for (let x = cx - 5; x <= cx + 5; x++) {
        const u = (x - cx) / 5;
        dot(u < -0.2 ? 5 : (u > 0.35 ? 2 : 3), x, y, 2);
      }
    }
    // 2. Flared clear glass bowl filled with vivid sky-blue soda
    for (let y = topY; y <= bowlBot; y++) {
      const v = (y - topY) / (bowlBot - topY);
      const curve = Math.pow(Math.max(0, 1 - Math.pow(v, 3.0)), 0.36);
      const hw = topRx * (0.48 + 0.52 * curve);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const bArc = bowlBot + Math.sqrt(Math.max(0, 1 - u * u)) * (hw * aspect * 0.65);
        if (y > bArc) continue;
        if (Math.abs(u) > 0.87) { dot(u < 0 ? 4 : 2, x, y, 3); continue; }
        if (y > bArc - 3.4) { dot(y > bArc - 1.5 ? 2 : (u < -0.2 ? 5 : 3), x, y, 3); continue; }
        let c = 7;
        if (u > 0.48 || y > bArc - 5.5) c = 6;
        else if (u < -0.35) c = 8;
        if (u > -0.60 && u < -0.24 && y > topY + 6 && y < bArc - 8) c = 9;
        dot(c, x, y, 3);
      }
    }
    // Sky-blue soda top surface ellipse
    const srx = topRx - 2.0, sry = srx * aspect;
    for (let y = Math.floor(topY - sry); y <= Math.ceil(topY + sry); y++) {
      for (let x = Math.ceil(cx - srx); x <= Math.floor(cx + srx); x++) {
        const u = (x - cx) / srx, v = (y - topY) / sry;
        const rr = u * u + v * v;
        if (rr <= 1.0) dot(rr > 0.72 ? 9 : 8, x, y, 3.6);
      }
    }
    // Rising fizzy soda bubbles
    for (let k = 0; k < bubbles.length; k++) {
      const [bx0, off] = bubbles[k];
      const u = ((t + off) % N) / N;
      const by = (bowlBot - 3) - u * (bowlBot - 3 - topY);
      const bx = cx + bx0 + Math.sin(u * Math.PI * 3 + off) * 1.1;
      dot(5, bx, by, 4.0);
      if (off % 2 === 0) dot(9, bx + 1, by, 3.9);
    }
    // 3. Crisp front rim lip
    const rimRy = topRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * (topRx + 0.6);
      const y = topY + Math.sin(a) * (rimRy + 0.4);
      const front = Math.sin(a) >= 0;
      dot(front ? (Math.cos(a) < 0.2 ? 5 : 4) : 4, x, y, front ? 4.8 : 2.5);
      if (front) dot(2, x, y + 1, 4.8);
    }
    // 4. Plump round vanilla ice cream scoop gently bobbing
    const sy = 28.5 + bob, scoopRx = 13.6, scoopRy = 12.2;
    for (let y = Math.round(sy - scoopRy); y <= Math.round(sy + scoopRy); y++) {
      for (let x = Math.round(cx - scoopRx); x <= Math.round(cx + scoopRx); x++) {
        const nx = (x - cx) / scoopRx, ny = (y - sy) / scoopRy;
        const skirt = ny > 0.3 ? Math.sin(nx * 10.0) * 0.09 : 0;
        const d = nx * nx + ny * ny;
        if (d > 1.0 + skirt) continue;
        let c = 12;
        if (d > 0.88 && ny > 0.25) c = 1;
        else if (ny > 0.48 || nx > 0.52) c = 10;
        else if (nx > 0.18 || ny > 0.20) c = 11;
        else if (nx < -0.22 && ny < 0.05) c = 13;
        if (nx > -0.58 && nx < -0.20 && ny > -0.72 && ny < -0.30) c = 13;
        dot(c, x, y, 5.4);
      }
    }
    // 5. Bright red cherry + curving green stem perched on scoop
    const chx = cx + 5.0, chy = sy - 11.4;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 20) continue;
        let c = 15;
        if (d > 14.5) c = 1;
        else if (dx > 1.8 || dy > 1.8) c = 14;
        if (dx <= -1 && dy <= -1) c = 16;
        dot(c, chx + dx, chy + dy, 6.2);
      }
    }
    for (let s = 0; s <= 9; s++) {
      const sx = chx + s * 0.72;
      const sy2 = chy - 4 - Math.sin(s * 0.34) * 4.8;
      dot(17, sx, sy2, 6.0);
    }
    // 6. Specular glass streak on bowl
    for (let y = topY + 7; y <= bowlBot - 5; y++) {
      const v = (y - topY) / (bowlBot - topY);
      const hw = topRx * (0.48 + 0.52 * Math.pow(Math.max(0, 1 - Math.pow(v, 3.0)), 0.36));
      dot(5, Math.round(cx - hw * 0.68), y, 5.2);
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
return blue_cream_soda_iso;
},
function(){
const berry_smoothie_iso = (() => {
  // ベリースムージー　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#22101e", // 1 outline
    "#66809e", // 2 glass deep shade
    "#9ebad6", // 3 glass mid
    "#d4e8f6", // 4 glass rim light
    "#fdfeff", // 5 glass bright highlight
    "#521438", // 6 berry deep shadow
    "#862252", // 7 berry rich magenta-purple
    "#b83a72", // 8 berry bright mid
    "#e06c9e", // 9 berry creamy swirl light
    "#f8b2ce", // 10 thick glossy sheen
    "#202248", // 11 blueberry shadow
    "#363e7c", // 12 blueberry mid
    "#687ac0", // 13 blueberry highlight
    "#a4b0ca", // 14 straw shadow
    "#dee4f2", // 15 straw mid
    "#fffefa"  // 16 straw bright highlight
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

  const cx = 40, topY = 29, botY = 66, aspect = 0.44;
  function rAt(y) {
    const v = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return 21.6 - v * 5.2 + Math.sin(v * Math.PI) * 1.6;
  }

  function drawBlueberry(bx, by, z) {
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 21) continue;
        let c = 12;
        if (d > 15) c = 1;
        else if (dx > 1.4 || dy > 1.4) c = 11;
        else if (dx <= -1 && dy <= -1) c = 13;
        dot(c, bx + dx, by + dy, z);
      }
    }
    dot(1, bx + 1, by - 2, z + 0.1);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const topRx = rAt(topY), botRx = rAt(botY);

    // 1. Thick glass base
    for (let y = botY + 3; y >= botY - 2; y--) {
      const r = botRx + (y > botY ? 0.3 : 0);
      oval(y >= botY + 2 ? 2 : (y >= botY ? 3 : 4), cx, y, r, r * aspect, 1);
    }
    // 2. Cup filled richly with opaque berry smoothie
    for (let y = topY; y <= botY + 1; y++) {
      const r = rAt(y), rLiq = r - 1.9;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.4;
        if (y > botCurve + 1.4) continue;
        if (Math.abs(u) > rLiq / r) dot(u < -0.86 ? 5 : (u > 0.86 ? 2 : 4), x, y, 3);
        else if (y > botCurve - 1.3) dot(y > botCurve ? 2 : 3, x, y, 3);
        else {
          const swirl = Math.sin(y * 0.35 + u * 2.5);
          let c = 7;
          if (u > 0.45 || y > botCurve - 4.2) c = 6;
          else if (u < -0.35) c = 8;
          if (swirl > 0.55 && u < 0.25) c = u < -0.2 ? 9 : 8;
          if (((x * 17 + y * 29) % 47) === 0 && u > -0.7 && u < 0.7) c = 6;
          dot(c, x, y, 3);
        }
      }
    }
    // 3. Mounded creamy berry top surface with travelling glossy sheen
    const sheenX = -0.25 + Math.sin(p) * 0.32;
    const srx = topRx - 2.0, sry = srx * aspect;
    for (let y = Math.floor(topY - sry - 2); y <= Math.ceil(topY + sry + 2); y++) {
      for (let x = Math.ceil(cx - srx); x <= Math.floor(cx + srx); x++) {
        const u = (x - cx) / srx, v = (y - (topY + 0.5)) / sry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        let c = 8;
        if (rr > 0.80) c = 6;
        else if (v > 0.35 || u > 0.42) c = 7;
        else if (u < -0.15) c = 9;
        const gd = ((u - sheenX) / 0.28) ** 2 + ((v + 0.08) / 0.28) ** 2;
        if (gd < 1.0 && rr < 0.78) c = gd < 0.38 ? 10 : 9;
        dot(c, x, y, 4.2);
      }
    }
    // 4. Two plump wobbling blueberries on top
    drawBlueberry(cx - 6.4, topY - 2.2 + Math.sin(p) * 1.1, 5.2);
    drawBlueberry(cx + 1.4, topY - 0.6 + Math.cos(p + 0.6) * 1.1, 5.4);
    // 5. Thick angled white straw rising upper-right
    for (let y = 9; y <= topY + 2; y++) {
      const q = (topY + 2 - y) / (topY - 7);
      const sx = cx + 6.5 + q * 8.5;
      for (let dx = -3; dx <= 3; dx++) {
        let c = Math.abs(dx) === 3 ? 1 : (dx < 0 ? 16 : (dx === 0 ? 15 : 14));
        dot(c, sx + dx, y, 6.0);
      }
    }
    const tipX = cx + 15.0;
    oval(14, tipX, 9, 3.2, 1.8, 6.2);
    oval(1, tipX, 9, 1.8, 0.9, 6.3);
    dot(16, tipX - 2, 9, 6.4);
    // 6. Front rim lip & bottom glass highlight arc
    const rimRx = topRx + 0.9, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? (Math.cos(a) < 0.25 ? 5 : 4) : 4, x, y, front ? 6.6 : 2.6);
      if (front) dot(2, x, y + 1, 6.6);
    }
    for (let x = Math.ceil(cx - botRx); x <= Math.floor(cx + botRx); x++) {
      const u = (x - cx) / botRx;
      if (Math.abs(u) > 0.98) continue;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) + 0.8;
      dot(u < 0.1 ? 4 : 3, x, Math.round(arcY), 6.0);
      dot(u < -0.05 ? 5 : 2, x, Math.round(arcY + 1), 6.0);
    }
    for (let y = 37; y <= 63; y++) {
      const r = rAt(y), lx = Math.round(cx - r * 0.68);
      if (y < 57) { dot(5, lx, y, 6.5); dot(4, lx + 1, y, 6.5); }
      else dot(4, lx, y, 6.5);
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
return berry_smoothie_iso;
},
function(){
const green_smoothie_iso = (() => {
  // グリーンスムージー　12fps・48コマ
  const size = 82;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const PAL = [
    "#000000",
    "#162218", // 1 outline
    "#6682a0", // 2 glass deep shade
    "#a0bcd8", // 3 glass mid
    "#d6e8f8", // 4 glass light
    "#fdfeff", // 5 glass highlight
    "#367222", // 6 smoothie deep green shadow
    "#5ea634", // 7 smoothie rich mid
    "#8ed04c", // 8 smoothie bright leaf green
    "#c6ee84", // 9 smoothie creamy highlight
    "#6a4626", // 10 kiwi brown peel
    "#7abc38", // 11 kiwi bright flesh
    "#e8f4c6", // 12 kiwi pale core
    "#222222", // 13 kiwi seeds
    "#a47a48", // 14 bamboo straw shade
    "#e0ba7a"  // 15 bamboo straw highlight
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

  const cx = 42, topY = 23, botY = 65, aspect = 0.43;
  function jarR(y) {
    if (y < 29) return 16.0;
    if (y < 36) {
      const t = (y - 29) / 7;
      return 16.0 + Math.sin(t * Math.PI * 0.5) * 4.4;
    }
    return 20.4;
  }

  function drawKiwi(kx, ky, z) {
    const r = 11.4;
    for (let dy = -12; dy <= 6; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const rx = dx * 0.90 + dy * 0.43;
        const ry = -dx * 0.43 + dy * 0.90;
        if (ry > 1.8) continue;
        const d = Math.hypot(rx, ry);
        if (d > r + 0.8) continue;
        let c = 11;
        if (d > r || ry > 1.0) c = 1;
        else if (d > r - 1.8) c = 10;
        else if (d < 3.6) c = 12;
        else if (d < 6.0 && d > 4.4 && ((Math.atan2(ry, rx) * 4.5 + 10) % 1) < 0.35) c = 13;
        else if (d > r - 3.2) c = 8;
        dot(c, kx + dx, ky + dy, z);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const p = (t / N) * Math.PI * 2;
    ink.fill(0);
    zbuf.fill(-999);
    data.fill(0);

    const surfY = 31, botR = jarR(botY), topR = jarR(topY);

    // 1. Thick glass base ellipse
    for (let y = botY + 3; y >= botY - 2; y--) {
      const r = botR + (y > botY ? 0.3 : 0);
      oval(y >= botY + 2 ? 2 : (y >= botY ? 3 : 4), cx, y, r, r * aspect, 1);
    }
    // 2. Back glass interior wall
    for (let y = topY; y <= surfY + 2; y++) {
      const r = jarR(y);
      oval(y < topY + 3 ? 5 : 4, cx, y, r, r * aspect, 1);
    }
    // 3. Mason jar body with bright meadow-green veggie smoothie
    const tilt = 1.0 * Math.sin(p);
    for (let y = surfY - 2; y <= botY + 1; y++) {
      const r = jarR(y), rLiq = r - 2.0;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const localTop = surfY + u * tilt + Math.sin(u * 4.0 + p) * 0.8;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.5;
        if (y < localTop - 0.5 || y > botCurve + 1.4) continue;
        if (Math.abs(u) > rLiq / r) dot(u < -0.86 ? 5 : (u > 0.86 ? 2 : 4), x, y, 3);
        else if (y > botCurve - 1.3) dot(y > botCurve ? 2 : 3, x, y, 3);
        else {
          let c = 7;
          if (u > 0.48 || y > botCurve - 4.4) c = 6;
          else if (u < -0.32) c = 8;
          if (y < localTop + 3.2) c = u < 0.35 ? 9 : 8;
          if (((x * 13 + y * 23) % 41) === 0 && u > -0.7 && u < 0.7) c = 6;
          dot(c, x, y, 3);
        }
      }
    }
    // 4. Creamy green top meniscus visible inside jar mouth
    const srx = topR - 1.9, sry = srx * aspect;
    for (let y = Math.floor(surfY - sry - 2); y <= Math.ceil(surfY + sry + 2); y++) {
      for (let x = Math.ceil(cx - srx); x <= Math.floor(cx + srx); x++) {
        const u = (x - cx) / srx;
        const v = (y - (surfY + u * tilt)) / sry;
        const rr = u * u + v * v;
        if (rr <= 1.0) dot(rr > 0.76 ? 9 : (u < -0.2 ? 9 : 8), x, y, 4.2);
      }
    }
    // 5. Bamboo-tan straw leaning out upper-right
    for (let y = 8; y <= surfY; y++) {
      const q = (surfY - y) / (surfY - 8);
      const sx = cx + 4.5 + q * 8.0;
      dot(15, sx - 1, y, 5.8);
      dot(15, sx, y, 5.8);
      dot(14, sx + 1, y, 5.8);
    }
    oval(14, cx + 12.5, 8, 2.2, 1.2, 6.0);
    dot(1, cx + 12.5, 8, 6.1);
    // 6. Screw-thread curved front glass collar rings
    for (const ty of [topY, topY + 3, topY + 6]) {
      const rr = topR + 0.8, rry = rr * aspect;
      for (let a = 0; a <= Math.PI; a += 0.03) {
        const x = cx + Math.cos(a) * rr;
        const y = ty + Math.sin(a) * rry;
        dot(Math.cos(a) < 0.25 ? 5 : 4, x, y, 6.4);
        if (ty !== topY + 6) dot(2, x, y + 1, 6.4);
      }
    }
    // Back rim
    for (let a = Math.PI; a <= Math.PI * 2; a += 0.03) {
      const x = cx + Math.cos(a) * (topR + 0.8);
      const y = topY + Math.sin(a) * ((topR + 0.8) * aspect);
      dot(4, x, y, 2.5);
    }
    // 7. Half-moon kiwi slice perched on left rim
    drawKiwi(cx - 17.5, 22.5, 7.0);
    // 8. Sliding white glass specular highlight
    const sweepY = 39 + (0.5 + 0.5 * Math.sin(p)) * 20;
    for (let y = 37; y <= 63; y++) {
      const lx = Math.round(cx - 13);
      const hot = Math.abs(y - sweepY) < 7;
      dot(hot ? 5 : 4, lx, y, 6.6);
      if (hot) dot(5, lx + 1, y, 6.6);
    }
    for (let x = Math.ceil(cx - botR); x <= Math.floor(cx + botR); x++) {
      const u = (x - cx) / botR;
      if (Math.abs(u) > 0.98) continue;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botR * aspect) + 0.8;
      dot(u < 0.1 ? 4 : 3, x, Math.round(arcY), 6.0);
      dot(u < -0.05 ? 5 : 2, x, Math.round(arcY + 1), 6.0);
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
return green_smoothie_iso;
}
]);
