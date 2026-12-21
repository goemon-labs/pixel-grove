window.pixelBatch("2521-mono",[
function(){
const steelchakram_mono = (() => {
  // 鋼のチャクラム　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const CX = 78, CY = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);

  for (let y = 14; y < 142; y++) {
    for (let x = 14; x < 142; x++) {
      const idx = y * size + x;
      const dx = x - CX, dy = y - CY;
      // Slightly tilted ellipse matching 16bit perspective
      const rx = dx * 0.94 + dy * 0.34;
      const ry = -dx * 0.34 + dy * 0.94;
      const r = Math.hypot(rx * 0.97, ry * 1.04);
      if (r < 34 || r > 60.5) continue;

      const bth = bayer[y & 3][x & 3];
      const ang = Math.atan2(ry, rx);
      // Outer razor rim & inner circular outline
      if (r > 57.8 || r < 36.6) { base[idx] = 2; continue; }

      // Blue cloth-wrapped grip along bottom-left arc (ang between ~1.0 and 2.5)
      if (ang > 1.02 && ang < 2.68 && r < 57.8) {
        const wrap = ((ang * 11) % 1 + 1) % 1;
        if (wrap < 0.24) { base[idx] = 2; continue; }
        const lit = (r - 45) * 0.22 + (ang - 1.8) * 2.2;
        base[idx] = bth < clamp(6.8 - lit, 2.2, 12.6) ? 2 : 1;
        continue;
      }

      // Gleaming beveled outer sharp steel blade edge (r > 48.5)
      if (r > 48.5) {
        const lit = Math.cos(ang + 2.35);
        base[idx] = lit > -0.15 ? 1 : (bth < (-lit * 3.5) ? 2 : 1);
        continue;
      }
      // Crisp bevel ridge line separating outer blade & inner ring
      if (r > 46.8) { base[idx] = 2; continue; }
      // Shaded inner forged steel ring
      const shade = 5.4 - Math.cos(ang + 2.35) * 3.8 + (46.8 - r) * 0.25;
      base[idx] = bth < clamp(shade, 1.0, 11.8) ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = 0.14 * Math.sin(t * Math.PI / 24);
    const c = Math.cos(ang), s = Math.sin(ang);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dy = y - CY, rOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - CX;
        const sx = Math.round(c * dx + s * dy + CX);
        const sy = Math.round(-s * dx + c * dy + CY);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const v = base[sy * size + sx];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    const ga = t * 2 * Math.PI / 48 - 1.2;
    const gx = Math.round(CX + Math.cos(ga) * 53);
    const gy = Math.round(CY + Math.sin(ga) * 50);
    if (t % 3 !== 2) sparkle(gx, gy, t % 8 < 3 ? 5 : 3);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return steelchakram_mono;
},
function(){
const woodboomerang_mono = (() => {
  // 木のブーメラン　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }

  // Right-pointing curved boomerang chevron (tips upper-left & lower-left, elbow far right)
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const k = i / 14;
    const u = k * 2 - 1;
    const x = 110 - u * u * 70;
    const y = 78 + u * 48;
    const w = 12.2 + (1 - u * u) * 3.0;
    pts.push([x, y, w]);
  }

  const base = new Uint8Array(size * size);

  for (let y = 10; y < 146; y++) {
    for (let x = 18; x < 140; x++) {
      const idx = y * size + x;
      let bd = 999, bk = 0, bw = 1, side = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        if (x < Math.min(a[0], b[0]) - 20 || x > Math.max(a[0], b[0]) + 20) continue;
        if (y < Math.min(a[1], b[1]) - 20 || y > Math.max(a[1], b[1]) + 20) continue;
        const res = distSeg(x, y, a[0], a[1], b[0], b[1]);
        if (res.d < bd) {
          bd = res.d; bk = (i + res.t) / (pts.length - 1);
          bw = a[2] + (b[2] - a[2]) * res.t;
          side = (x - a[0]) * -(b[1] - a[1]) + (y - a[1]) * (b[0] - a[0]);
        }
      }
      if (bd > bw) continue;
      const bth = bayer[y & 3][x & 3];
      const edge = bw - bd;
      if (edge < 2.6) { base[idx] = 2; continue; }

      // Rustic geometric white & orange tribal chevron bands symmetrically painted along arms
      const sym = Math.abs(bk - 0.5) * 2; // 0 elbow .. 1 tips
      const isBandW = (sym > 0.24 && sym < 0.34) || (sym > 0.62 && sym < 0.72);
      const isBandO = (sym > 0.02 && sym < 0.14) || (sym > 0.34 && sym < 0.45);
      const isEdgeLine = Math.abs(sym - 0.24) < 0.025 || Math.abs(sym - 0.34) < 0.025 || Math.abs(sym - 0.62) < 0.025 || Math.abs(sym - 0.72) < 0.025;
      if (isEdgeLine) { base[idx] = 2; continue; }
      if (isBandW) {
        base[idx] = bth < (side > 0 ? 0.6 : 2.8) ? 2 : 1;
        continue;
      }
      if (isBandO) {
        base[idx] = bth < (side > 0 ? 3.5 : 7.0) ? 2 : 1;
        continue;
      }
      // Natural curved wood grain texture along arm
      const grain = (Math.floor(bd * 0.6 + Math.sin(bk * 26) * 0.45) % 3 === 0);
      const d = (side > 0 ? 4.4 : 9.0) + (grain && bth > 2 ? 2.5 : 0);
      base[idx] = bth < clamp(d, 1.5, 13.5) ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }

  const CX = 78, CY = 78;

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const ang = 0.08 * Math.sin(t * Math.PI / 24);
    const c = Math.cos(ang), s = Math.sin(ang);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dy = y - CY, rOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - CX;
        const sx = Math.round(c * dx + s * dy + CX);
        const sy = Math.round(-s * dx + c * dy + CY);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const v = base[sy * size + sx];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    if (t >= 8 && t <= 34) {
      const k = (t - 8) / 26;
      const u = k * 2 - 1;
      const gx = 110 - u * u * 70;
      const gy = 78 + u * 48;
      sparkle(Math.round(c*(gx-CX)-s*(gy-CY)+CX), Math.round(s*(gx-CX)+c*(gy-CY)+CY), (k > 0.35 && k < 0.65) ? 4 : 2);
    } else if (t <= 3) {
      sparkle(110, 76, 3);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return woodboomerang_mono;
},
function(){
const ironflail_mono = (() => {
  // 鉄のフレイル　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }

  // Handle pre-rendered on full buffer (from pommel 28,128 to tip 92,40)
  const handle = new Uint8Array(size * size);
  for (let y = 26; y < 142; y++) {
    for (let x = 14; x < 108; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];
      const res = distSeg(x, y, 28, 128, 92, 40);
      if (res.d <= 6.8) {
        if (res.d > 4.6) { handle[idx] = 2; continue; }
        const side = (x - 28) * 0.8 + (y - 128) * 0.6;
        if (res.t > 0.88) {
          handle[idx] = bth < (side < 0 ? 1.5 : 7.5) ? 2 : 1; // steel top eyelet collar
        } else if (res.t < 0.34) {
          const wr = ((res.t * 28) % 1) < 0.24;
          handle[idx] = wr ? 2 : (bth < (side < 0 ? 4.8 : 11.4) ? 2 : 1); // leather grip
        } else {
          const grain = (Math.floor(side * 0.8) % 3 === 0);
          handle[idx] = (grain && bth > 2) ? 2 : (bth < (side < 0 ? 2.8 : 8.2) ? 2 : 1);
        }
        continue;
      }
      const pd = Math.hypot(x - 26, y - 130);
      if (pd < 8.4) handle[idx] = pd > 6.2 ? 2 : (bth < ((x - 24) + (y - 128) < 0 ? 1.5 : 6.8) ? 2 : 1);
    }
  }

  // Spiked steel ball sprite (57x57 centered at 28,28)
  const BS = 57, BC = 28, BR = 19;
  const ball = new Uint8Array(BS * BS);
  const spDirs = [0, 0.78, 1.57, 2.36, 3.14, 3.93, 4.71, 5.5];
  for (let y = 0; y < BS; y++) {
    for (let x = 0; x < BS; x++) {
      const idx = y * BS + x;
      const dx = x - BC, dy = y - BC;
      const d = Math.hypot(dx, dy);
      const bth = bayer[y & 3][x & 3];
      // Outer spikes
      for (const a of spDirs) {
        const bx = Math.cos(a) * (BR - 2), by = Math.sin(a) * (BR - 2);
        const tx = Math.cos(a) * (BR + 8.5), ty = Math.sin(a) * (BR + 8.5);
        const sRes = distSeg(dx, dy, bx, by, tx, ty);
        const sw = 4.6 * (1 - sRes.t) + 0.5;
        if (sRes.d <= sw) {
          if (sRes.d > sw - 1.8) ball[idx] = 2;
          else {
            const perp = (dx - bx) * -Math.sin(a) + (dy - by) * Math.cos(a);
            ball[idx] = (perp < 0 ? 1 : (bth < 7.8 ? 2 : 1));
          }
          break;
        }
      }
      if (d <= BR) {
        if (d > BR - 2.4) { ball[idx] = 2; continue; }
        const nx = dx / BR, ny = dy / BR, nz = Math.sqrt(Math.max(0, 1 - nx*nx - ny*ny));
        const dotL = clamp(-0.55 * nx - 0.6 * ny + 0.58 * nz, 0, 1);
        let dens = (1 - dotL) * 14.5 - 1.6;
        if (dotL > 0.85 || Math.hypot(nx + 0.4, ny + 0.42) < 0.22) dens = 0;
        if (d > BR - 4.6 && d < BR - 2.8 && nx + ny > 0.4) dens = 2.6;
        ball[idx] = bth < dens ? 2 : 1;
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function drawLink(cx, cy, vert) {
    const rx = vert ? 4.2 : 6.4, ry = vert ? 6.4 : 4.2;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const rd = Math.hypot(dx / rx, dy / ry);
        if (rd > 0.55 && rd <= 1.05) {
          const col = (rd > 0.86 || rd < 0.68) ? BLACK : (dx + dy < 0 ? WHITE : ((dx + dy) & 1 ? BLACK : WHITE));
          plot(cx + dx, cy + dy, col);
        }
      }
    }
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }

  const PX = 30, PY = 126;

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const hAng = -0.07 * Math.sin(t * Math.PI / 24);
    const c = Math.cos(hAng), s = Math.sin(hAng);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dy = y - PY, rOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - PX;
        const sx = Math.round(c * dx + s * dy + PX);
        const sy = Math.round(-s * dx + c * dy + PY);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const v = handle[sy * size + sx];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    const tx = Math.round(PX + c * (92 - PX) - s * (40 - PY));
    const ty = Math.round(PY + s * (92 - PX) + c * (40 - PY));
    const swing = 0.26 * Math.sin((t - 8) * Math.PI / 24);
    const chainLen = 44;
    const bx = Math.round(tx + 18 + Math.sin(swing) * chainLen);
    const by = Math.round(ty + 10 + Math.cos(swing) * chainLen);

    for (let i = 1; i <= 3; i++) {
      const u = i / 4;
      drawLink(Math.round(tx + (bx - tx) * u), Math.round(ty + (by - 18 - ty) * u), (i & 1) === 1);
    }
    for (let y = 0; y < BS; y++) {
      const ty2 = by - BC + y;
      if (ty2 < 0 || ty2 >= size) continue;
      for (let x = 0; x < BS; x++) {
        const v = ball[y * BS + x];
        if (!v) continue;
        const tx2 = bx - BC + x;
        if (tx2 >= 0 && tx2 < size) data[ty2 * size + tx2] = v === 2 ? BLACK : WHITE;
      }
    }
    if ((t >= 18 && t <= 26) || t <= 3) sparkle(bx - 7, by - 7, 4);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ironflail_mono;
},
function(){
const foilrapier_mono = (() => {
  // 細身のレイピア　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const SQ = Math.SQRT1_2;
  const CX = 78, CY = 78;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  const base = new Uint8Array(size * size);

  for (let y = 10; y < 146; y++) {
    for (let x = 10; x < 146; x++) {
      const idx = y * size + x;
      const u = (x - CX) * SQ - (y - CY) * SQ;
      const v = (x - CX) * SQ + (y - CY) * SQ;
      const av = Math.abs(v);
      const bth = bayer[y & 3][x & 3];

      // Needle-thin silver thrusting blade (-14..+82)
      if (u >= -14 && u <= 82) {
        const k = clamp((u + 14) / 96, 0, 1);
        const bw = 4.6 * (1 - k * 0.85) + 0.6;
        if (av <= bw) {
          if (av > bw - 1.5) base[idx] = 2;
          else base[idx] = v < 0 ? 1 : (bth < 5.2 ? 2 : 1);
          continue;
        }
      }

      // Delicate pierced filigree silver cup guard (hemispherical bell open toward grip)
      const cu = u + 22;
      if (cu >= -14 && cu <= 10) {
        const cd = Math.hypot((cu + 2) * 0.9, v * 0.88);
        if (cd <= 19.5 && cu >= -12) {
          // Delicate swept filigree openings inside cup
          const hole1 = Math.hypot(cu + 2, v - 8.5) < 3.4;
          const hole2 = Math.hypot(cu + 2, v + 8.5) < 3.4;
          const hole3 = Math.hypot(cu + 5, v) < 2.8;
          if ((hole1 || hole2 || hole3) && cd < 15.5) {
            base[idx] = 2; // dark pierced scroll interior
            continue;
          }
          if (cd > 17.0 || cu < -10) { base[idx] = 2; continue; }
          const lit = (cu + 2) * -0.4 + v * 0.7;
          base[idx] = lit < -2 ? 1 : (bth < clamp(lit * 0.55 + 4.0, 0.8, 10.5) ? 2 : 1);
          continue;
        }
      }

      // Slender knuckle-bow & side crossguard pins
      const gd = Math.hypot((u + 27), v * 0.9);
      if (u >= -34 && u <= -21 && av <= 25 && Math.abs(u + 27) < 2.6) {
        base[idx] = Math.abs(u + 27) > 1.3 ? 2 : 1;
        continue;
      }
      if (u >= -64 && u <= -28 && Math.abs(v - 11.5 * Math.sin(clamp((u + 64) / 36, 0, 1) * Math.PI)) < 2.4) {
        base[idx] = Math.abs(v - 11.5 * Math.sin(clamp((u + 64) / 36, 0, 1) * Math.PI)) > 1.3 ? 2 : (bth < 3.5 ? 2 : 1);
        continue;
      }

      // Navy-blue cord-wrapped slender grip (-62..-34)
      if (u >= -62 && u <= -34 && av <= 4.4) {
        if (av > 2.6) { base[idx] = 2; continue; }
        const wr = ((u + v * 0.9) % 6 + 6) % 6;
        base[idx] = wr < 1.2 ? 2 : (bth < (v < 0 ? 5.0 : 11.2) ? 2 : 1);
        continue;
      }

      // Ornate oval silver pommel (-68)
      const pd = Math.hypot((u + 68) * 1.15, v * 0.9);
      if (pd < 8.4) {
        base[idx] = pd > 6.2 ? 2 : (bth < ((u + 68) * -0.4 + v * 0.8 + 3.5) ? 2 : 1);
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 44 + 44) % 44;
    const thrust = Math.round(pulse(t, 6, 12, 16, 28) * 5.0);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const sy = y + thrust;
      if (sy < 0 || sy >= size) continue;
      const rOff = y * size, sOff = sy * size;
      for (let x = 0; x < size; x++) {
        const sx = x - thrust;
        if (sx < 0 || sx >= size) continue;
        const v = base[sOff + sx];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    if ((t >= 10 && t <= 22) || t <= 3) sparkle(135 + thrust, 21 - thrust, t <= 3 ? 3 : Math.max(2, 6 - Math.abs(t - 16)));
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return foilrapier_mono;
},
function(){
const handcrossbow_mono = (() => {
  // 片手クロスボウ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }

  // Curved prod bow arms swept across front (perspective angled slightly right)
  const prod = [];
  for (let i = 0; i <= 12; i++) {
    const k = i / 12;
    const u = k * 2 - 1;
    prod.push([108 - u * u * 34, 78 + u * 50]);
  }

  const base = new Uint8Array(size * size);

  for (let y = 18; y < 140; y++) {
    for (let x = 14; x < 142; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // Wooden curved pistol grip hanging down rear-left
      const gRes = distSeg(x, y, 42, 84, 24, 126);
      if (gRes.d <= 9.2 && y > 82) {
        if (gRes.d > 6.6) { base[idx] = 2; continue; }
        base[idx] = bth < ((x - 32) < 0 ? 5.2 : 10.6) ? 2 : 1;
        continue;
      }

      // Metal trigger lever
      const tRes = distSeg(x, y, 52, 88, 48, 102);
      if (tRes.d <= 3.0) { base[idx] = 2; continue; }

      // Main thick carved wooden stock & steel flight rail
      if (x >= 32 && x <= 112 && y >= 68 && y <= 90) {
        const edge = Math.min(x - 32, 112 - x, y - 68, 90 - y);
        if (edge < 2.4) { base[idx] = 2; continue; }
        if (y < 75) {
          // Top steel rail
          base[idx] = bth < (y < 72 ? 1.5 : 6.2) ? 2 : 1;
        } else {
          // Wood stock grain
          const gr = ((y + Math.round(Math.sin(x * 0.18))) % 4 === 0);
          base[idx] = (gr && bth > 2) ? 2 : (bth < (y < 82 ? 5.2 : 10.5) ? 2 : 1);
        }
        continue;
      }

      // Steel prod bow limbs across front with gold nock tips!
      let bd = 999, bk = 0;
      for (let i = 0; i < prod.length - 1; i++) {
        const res = distSeg(x, y, prod[i][0], prod[i][1], prod[i + 1][0], prod[i + 1][1]);
        if (res.d < bd) { bd = res.d; bk = (i + res.t) / (prod.length - 1); }
      }
      if (bd <= 5.4) {
        if (bd > 3.2) { base[idx] = 2; continue; }
        const tip = bk < 0.1 || bk > 0.9;
        base[idx] = tip ? (bth < 1.8 ? 2 : 1) : (bth < (x < 96 ? 4.5 : 8.5) ? 2 : 1);
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function drawLine(x0, y0, x1, y1, col) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const u = i / (steps || 1);
      plot(Math.round(x0 + (x1 - x0) * u), Math.round(y0 + (y1 - y0) * u), col);
    }
  }
  function drawBolt(dx) {
    // Loaded arrow shaft, red fletching, sharp broadhead tip (dx shifts backward as string pulls)
    const bx = 46 - dx, tipX = 136 - dx;
    // Fletching feathers
    for (let i = 0; i < 12; i++) {
      const f = i < 9 ? 1 : 0;
      const w = Math.round(4 + i * 0.4);
      for (let dy = -w; dy <= w; dy++) {
        if (Math.abs(dy) >= 2 && Math.abs(dy) <= w) {
          plot(bx + i, 67 + dy, (Math.abs(dy) === w || i === 0) ? BLACK : (f && dy < 0 ? WHITE : ((i + dy) & 1 ? BLACK : WHITE)));
        }
      }
    }
    // Shaft
    for (let x = bx; x <= tipX - 14; x++) {
      plot(x, 65, BLACK); plot(x, 66, WHITE); plot(x, 67, WHITE); plot(x, 68, BLACK);
    }
    // Steel broadhead tip
    for (let i = 0; i <= 18; i++) {
      const hw = Math.round((1 - i / 18) * 8);
      for (let dy = -hw; dy <= hw; dy++) {
        plot(tipX - 18 + i, 67 + dy, (Math.abs(dy) >= hw - 1 || i === 0) ? BLACK : (dy < 0 ? WHITE : ((i + dy) & 1 ? BLACK : WHITE)));
      }
    }
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const pull = Math.round(6.5 * pulse(t, 4, 18, 26, 40));
    data.fill(0);

    // Draw taut bowstring BEHIND stock
    const midX = 56 - pull;
    drawLine(74, 28, midX, 67, BLACK); drawLine(75, 28, midX + 1, 67, WHITE); drawLine(76, 28, midX + 2, 67, BLACK);
    drawLine(74, 128, midX, 67, BLACK); drawLine(75, 128, midX + 1, 67, WHITE); drawLine(76, 128, midX + 2, 67, BLACK);

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }
    drawBolt(pull);
    if ((t >= 18 && t <= 28) || t <= 3) sparkle(132 - pull, 67, 4);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return handcrossbow_mono;
},
function(){
const compositebow_mono = (() => {
  // 合成弓　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }

  // Graceful double-recurved bow facing right (smooth S-recurve limbs, siyah tips curving back left!)
  const limb = [];
  for (let i = 0; i <= 20; i++) {
    const k = i / 20;
    const u = k * 2 - 1;
    const au = Math.abs(u);
    const x = 104 - 50 * Math.pow(Math.sin(au * Math.PI * 0.56), 1.35) + (au > 0.78 ? (au - 0.78) * 18 : 0);
    const y = 78 + u * 58;
    const w = 4.6 + Math.sin(clamp(au / 0.9, 0, 1) * Math.PI) * 3.0 + (au < 0.16 ? 2.2 : 0);
    limb.push([x, y, w, au]);
  }

  const base = new Uint8Array(size * size);

  for (let y = 12; y < 144; y++) {
    for (let x = 36; x < 124; x++) {
      const idx = y * size + x;
      let bd = 999, bw = 1, bau = 0;
      for (let i = 0; i < limb.length - 1; i++) {
        const a = limb[i], b = limb[i + 1];
        if (y < Math.min(a[1], b[1]) - 12 || y > Math.max(a[1], b[1]) + 12) continue;
        const res = distSeg(x, y, a[0], a[1], b[0], b[1]);
        if (res.d < bd) {
          bd = res.d;
          bw = a[2] + (b[2] - a[2]) * res.t;
          bau = a[3] + (b[3] - a[3]) * res.t;
        }
      }
      if (bd > bw) continue;
      const bth = bayer[y & 3][x & 3];
      if (bw - bd < 2.2) { base[idx] = 2; continue; }

      if (bau < 0.14) {
        // Red leather wrapped center riser grip
        const wr = ((y % 7) + 7) % 7 < 1.4;
        base[idx] = wr ? 2 : (bth < (x > 106 ? 4.2 : 10.6) ? 2 : 1);
      } else if (bau > 0.80 || (bau > 0.42 && bau < 0.50) || (bau > 0.14 && bau < 0.21)) {
        // Gleaming gold ornate trim bands & siyah tips!
        base[idx] = bth < (x > 96 ? 1.5 : 5.2) ? 2 : 1;
      } else {
        // Polished dark black horn/ebony bow limb with crisp bright edge bevel!
        base[idx] = (x > 92 && bd > bw - 3.6) ? 1 : (bth < 11.4 ? 2 : 1);
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function drawLine(x0, y0, x1, y1, col) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const u = i / (steps || 1);
      plot(Math.round(x0 + (x1 - x0) * u), Math.round(y0 + (y1 - y0) * u), col);
    }
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const pull = Math.round(13.0 * pulse(t, 4, 18, 26, 42));
    data.fill(0);

    // Taut white bowstring drawn backward from nocks (58,20) & (58,136)
    const mx = 58 - pull;
    drawLine(58, 20, mx, 78, BLACK); drawLine(59, 20, mx + 1, 78, WHITE); drawLine(60, 20, mx + 2, 78, BLACK);
    drawLine(58, 136, mx, 78, BLACK); drawLine(59, 136, mx + 1, 78, WHITE); drawLine(60, 136, mx + 2, 78, BLACK);

    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }
    if (t >= 10 && t <= 26) sparkle(59, 21, Math.max(2, 5 - Math.abs(t - 18)));
    if (t >= 20 && t <= 36) sparkle(59, 135, Math.max(2, 5 - Math.abs(t - 28)));
    if (t <= 4 || (t >= 4 && t <= 24)) sparkle(99, 54, 3);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return compositebow_mono;
},
function(){
const magestaff_mono = (() => {
  // 魔導士の杖　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }

  // Three ornate curved gold prongs cradling the large blue magic crystal at (116, 40)
  const prongs = [
    [[96, 62], [80, 42], [90, 20]],    // upper-left claw
    [[96, 62], [116, 76], [134, 62]],  // lower-right claw
    [[96, 62], [100, 48], [106, 36]]   // short center front claw
  ];

  const base = new Uint8Array(size * size);
  const CRY_X = 114, CRY_Y = 39;

  for (let y = 12; y < 144; y++) {
    for (let x = 12; x < 144; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // Large faceted blue magic diamond crystal at (114, 39)
      const cx = x - CRY_X, cy = y - CRY_Y;
      const rotX = cx * 0.7 + cy * 0.7;
      const rotY = -cx * 0.7 + cy * 0.7;
      const cryD = Math.abs(rotX) * 0.85 + Math.abs(rotY) * 1.15;
      if (cryD <= 19.0) {
        if (cryD > 16.2) { base[idx] = 2; continue; }
        // Crisp internal crystal facet lines
        if (Math.abs(rotX) < 0.8 && cryD < 14) { base[idx] = 2; continue; }
        if (Math.abs(rotY) < 0.8 && cryD < 14) { base[idx] = 2; continue; }
        if (rotX < 0 && rotY < 0) base[idx] = 1; // dazzling top facet
        else if (rotX < 0) base[idx] = bth < 2.2 ? 2 : 1;
        else if (rotY < 0) base[idx] = bth < 5.4 ? 2 : 1;
        else base[idx] = bth < 10.2 ? 2 : 1;
        continue;
      }

      // Gold claws cradling crystal
      let pd = 999;
      for (const p of prongs) {
        for (let i = 0; i < p.length - 1; i++) {
          const res = distSeg(x, y, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]);
          const r = res.d + (res.t * 1.5);
          if (r < pd) pd = r;
        }
      }
      if (pd < 5.2 && x > 74 && y > 14 && y < 82) {
        base[idx] = pd > 3.1 ? 2 : (bth < ((y < 46) ? 1.4 : 6.2) ? 2 : 1);
        continue;
      }

      // Long carved brown wooden shaft (26,130) to (96,60)
      const sRes = distSeg(x, y, 26, 130, 96, 60);
      if (sRes.d <= 5.8) {
        if (sRes.d > 3.7) { base[idx] = 2; continue; }
        const side = (x - 26) + (y - 130);
        if (sRes.t > 0.88) {
          base[idx] = bth < (side < 0 ? 1.2 : 6.5) ? 2 : 1; // gold head ferrule collar
        } else {
          const gr = ((Math.round(side) % 3) === 0);
          base[idx] = (gr && bth > 2) ? 2 : (bth < (side < -1 ? 3.2 : (side < 1.5 ? 6.8 : 11.2)) ? 2 : 1);
        }
        continue;
      }

      // Gold butt ferrule cap at (24, 132)
      const cap = Math.hypot(x - 24, y - 132);
      if (cap < 7.8) {
        base[idx] = cap > 5.6 ? 2 : (bth < ((x - 22) + (y - 130) < 0 ? 1.2 : 6.8) ? 2 : 1);
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    for (let i = 0; i < base.length; i++) {
      const v = base[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    const gp = Math.max(pulse(t, 4, 16, 22, 36), t <= 3 ? 0.5 : 0);
    if (gp > 0.3) sparkle(CRY_X - 3, CRY_Y - 3, Math.round(4 + gp * 4));
    // Single floating light mote rising & fading out
    if (t >= 12 && t <= 36) {
      const k = (t - 12) / 24;
      const mx = Math.round(92 + Math.sin(k * 4) * 5);
      const my = Math.round(30 - k * 14);
      if (k < 0.78) sparkle(mx, my, (k > 0.25 && k < 0.55) ? 4 : 2);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return magestaff_mono;
},
function(){
const magicwand_mono = (() => {
  // 魔法のワンド　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return { d: Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t };
  }

  // Exact 5-pointed star signed distance around (112, 42)
  function starVal(dx, dy, outerR, innerR) {
    const ang = Math.atan2(dy, dx) + Math.PI / 2;
    const sector = (Math.PI * 2) / 5;
    let a = ((ang % sector) + sector) % sector;
    if (a > sector / 2) a = sector - a;
    const r = Math.hypot(dx, dy);
    const k = a / (sector / 2);
    const edgeR = outerR * (1 - k) + innerR * k;
    return r - edgeR;
  }

  const base = new Uint8Array(size * size);
  const SX = 112, SY = 42;

  for (let y = 12; y < 144; y++) {
    for (let x = 12; x < 144; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // Slender ebony short wand shaft (28,126) to (102,52)
      const sRes = distSeg(x, y, 28, 126, 102, 52);
      if (sRes.d <= 5.2) {
        if (sRes.d > 3.2) { base[idx] = 2; continue; }
        const side = (x - 28) + (y - 126);
        if (sRes.t > 0.86 || sRes.t < 0.08) {
          base[idx] = bth < (side < 0 ? 1.0 : 6.2) ? 2 : 1; // gold collar / pommel tip
        } else {
          // Dark ebony wood with crisp gleaming white upper-left highlight line!
          base[idx] = side < -1.0 ? 1 : (bth < (side < 1.2 ? 10.5 : 13.8) ? 2 : 1);
        }
        continue;
      }

      // Bold gleaming 5-pointed gold star finial
      const sd = starVal(x - SX, y - SY, 27, 11.5);
      if (sd <= 0.2) {
        if (sd > -2.5) { base[idx] = 2; continue; }
        const lit = (x - SX) * 0.5 + (y - SY) * 0.7;
        base[idx] = (Math.hypot(x - SX + 3, y - SY + 3) < 5.5 || lit < -5.5) ? 1 : (bth < clamp(lit * 0.35 + 4.8, 0.5, 11) ? 2 : 1);
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }

  const PX = 42, PY = 112;

  return function(frame = 0) {
    const t = ((frame | 0) % 44 + 44) % 44;
    const ang = 0.06 * Math.sin(t * Math.PI / 22);
    const c = Math.cos(ang), s = Math.sin(ang);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const dy = y - PY, rOff = y * size;
      for (let x = 0; x < size; x++) {
        const dx = x - PX;
        const sx = Math.round(c * dx + s * dy + PX);
        const sy = Math.round(-s * dx + c * dy + PY);
        if (sx < 0 || sx >= size || sy < 0 || sy >= size) continue;
        const v = base[sy * size + sx];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    const p = 0.5 + 0.5 * Math.cos(t * 2 * Math.PI / 44);
    sparkle(86, 30, p > 0.6 ? 5 : 3);
    sparkle(136, 34, p > 0.4 ? 4 : 2);
    sparkle(134, 62, p > 0.5 ? 3 : 2);
    if (p > 0.55) sparkle(SX, SY, p > 0.8 ? 5 : 3);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return magicwand_mono;
},
function(){
const grimoire_mono = (() => {
  // 魔法書　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }
  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function polyDist(px, py, pts) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const s = distSeg(px, py, pts[j][0], pts[j][1], pts[i][0], pts[i][1]);
      if (s < d) d = s;
    }
    return pointInPoly(px, py, pts) ? d : -d;
  }

  // Thick closed isometric magic tome tilted gently like grimoire_16bit
  const coverPoly = [[32, 34], [94, 18], [126, 108], [62, 128]];
  const spinePoly = [[20, 48], [32, 34], [62, 128], [46, 136]];
  const pagePoly  = [[62, 128], [126, 108], [124, 122], [58, 138]];
  const claspPoly = [[109, 60], [128, 56], [131, 69], [112, 73]];

  const base = new Uint8Array(size * size);
  const CCX = 78, CCY = 74;

  for (let y = 14; y < 144; y++) {
    for (let x = 14; x < 140; x++) {
      const idx = y * size + x;
      const bth = bayer[y & 3][x & 3];

      // Gilded thick page block at bottom edge
      const dPg = polyDist(x, y, pagePoly);
      if (dPg >= 0) {
        if (dPg < 2.2) { base[idx] = 2; continue; }
        // Fine horizontal page striations
        const line = ((Math.round(y * 1.15 - x * 0.28)) % 3 === 0);
        base[idx] = line ? 2 : (bth < 1.8 ? 2 : 1);
        continue;
      }

      // Rounded crimson leather spine on left with 3 raised gold binding bands!
      const dSp = polyDist(x, y, spinePoly);
      if (dSp >= 0) {
        if (dSp < 2.4) { base[idx] = 2; continue; }
        const along = (y - 38) * 0.94 + (x - 26) * 0.28;
        const band = Math.abs(along - 22) < 4.2 || Math.abs(along - 50) < 4.2 || Math.abs(along - 78) < 4.2;
        if (band) base[idx] = bth < (x < 34 ? 1.8 : 5.4) ? 2 : 1;
        else base[idx] = bth < (x < 32 ? 6.8 : 11.4) ? 2 : 1;
        continue;
      }

      // Front thick crimson cover board
      const dCv = polyDist(x, y, coverPoly);
      if (dCv >= 0) {
        if (dCv < 2.6) { base[idx] = 2; continue; }
        // Ornate gold corner brackets!
        const cTopL = Math.hypot(x - 32, y - 34) < 16;
        const cTopR = Math.hypot(x - 94, y - 18) < 16;
        const cBotL = Math.hypot(x - 62, y - 128) < 16;
        const cBotR = Math.hypot(x - 126, y - 108) < 16;
        if (cTopL || cTopR || cBotL || cBotR) {
          const cd = Math.min(
            Math.hypot(x - 32, y - 34), Math.hypot(x - 94, y - 18),
            Math.hypot(x - 62, y - 128), Math.hypot(x - 126, y - 108)
          );
          if (cd > 13.8) { base[idx] = 2; continue; }
          base[idx] = bth < 2.2 ? 2 : 1;
          continue;
        }
        // Subtle embossed inner rectangular cover border
        if (dCv > 8.0 && dCv < 10.6) { base[idx] = 2; continue; }
        if (dCv >= 10.6 && dCv < 12.2) { base[idx] = 1; continue; }

        // Ornate engraved gold magic circle & inscribed triangle at center!
        const mx = (x - CCX) * 1.05 - (y - CCY) * 0.25;
        const my = (x - CCX) * 0.25 + (y - CCY) * 0.94;
        const mr = Math.hypot(mx, my);
        if (Math.abs(mr - 22) < 1.8 || Math.abs(mr - 18.5) < 1.0) { base[idx] = 1; continue; }
        if (mr < 18.5) {
          // Inscribed upright & inverted arcane star lines
          const dT1 = Math.min(
            distSeg(mx, my, 0, -17, 15, 9),
            distSeg(mx, my, 15, 9, -15, 9),
            distSeg(mx, my, -15, 9, 0, -17)
          );
          if (dT1 < 1.3 || mr < 3.6) { base[idx] = 1; continue; }
        }
        // Deep rich engraved crimson leather background
        const shade = 7.6 + ((y - 24) / 100) * 3.2;
        base[idx] = bth < clamp(shade, 6.2, 12.6) ? 2 : 1;
      }
    }
  }
  // Metal clasp strap on right edge
  for (let y = 52; y < 78; y++) {
    for (let x = 104; x < 136; x++) {
      const dCl = polyDist(x, y, claspPoly);
      if (dCl >= 0) {
        const idx = y * size + x;
        base[idx] = dCl < 2.2 ? 2 : (Math.hypot(x - 121, y - 64) < 2.4 ? 2 : (bayer[y & 3][x & 3] < 2.5 ? 2 : 1));
      }
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 3.8);
    data.fill(0);

    for (let y = 0; y < size; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= size) continue;
      const rOff = y * size, sOff = sy * size;
      for (let x = 0; x < size; x++) {
        const v = base[sOff + x];
        if (v) data[rOff + x] = v === 2 ? BLACK : WHITE;
      }
    }
    const gp = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 48);
    if (gp > 0.25) {
      sparkle(CCX, CCY + dy, gp > 0.72 ? 6 : 4);
      if (gp > 0.5) {
        sparkle(CCX + 4, CCY - 17 + dy, 2);
        sparkle(CCX - 15, CCY + 12 + dy, 2);
        sparkle(CCX + 19, CCY + 6 + dy, 2);
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return grimoire_mono;
},
function(){
const magicorb_mono = (() => {
  // 魔導オーブ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 156;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const CX = 78, CY = 78, OR = 36;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // Two intersecting tilted golden armillary rings (split back/front halves)
  const backRing = new Uint8Array(size * size);
  const frontRing = new Uint8Array(size * size);
  for (let y = 12; y < 144; y++) {
    for (let x = 12; x < 144; x++) {
      const idx = y * size + x;
      const dx = x - CX, dy = y - CY;
      const bth = bayer[y & 3][x & 3];

      // Horizontal tilted wide ellipse ring (tilted slightly down-right)
      const hx = dx * 0.96 - dy * 0.28;
      const hy = dx * 0.28 + dy * 0.96;
      const hr = Math.hypot(hx / 58, hy / 24);
      if (hr >= 0.85 && hr <= 1.07) {
        const edge = hr < 0.89 || hr > 1.02;
        const val = edge ? 2 : (bth < (hy < 0 ? 1.8 : 5.2) ? 2 : 1);
        if (hy < 0) backRing[idx] = val;
        else frontRing[idx] = val;
      }

      // Vertical steep tilted ring crossing orb
      const vx = dx * 0.86 + dy * 0.50;
      const vy = -dx * 0.50 + dy * 0.86;
      const vr = Math.hypot(vx / 24, vy / 58);
      if (vr >= 0.84 && vr <= 1.07) {
        const edge = vr < 0.88 || vr > 1.02;
        const val = edge ? 2 : (bth < (vx < 0 ? 2.0 : 5.8) ? 2 : 1);
        if (vx > 0) backRing[idx] = val;
        else frontRing[idx] = val;
      }
    }
  }
  // Tiny decorative gold jewel studs computed accurately ON the rotated ellipse rims!
  const studs = [
    [Math.round(CX - 58 * 0.96), Math.round(CY - 58 * 0.28)], // left horizontal ring tip
    [Math.round(CX + 58 * 0.96), Math.round(CY + 58 * 0.28)], // right horizontal ring tip
    [Math.round(CX + 58 * 0.50), Math.round(CY - 58 * 0.86)], // top vertical ring tip
    [Math.round(CX - 58 * 0.50), Math.round(CY + 58 * 0.86)]  // bottom vertical ring tip
  ];
  for (const [sx, sy] of studs) {
    for (let y = sy - 7; y <= sy + 7; y++) {
      for (let x = sx - 7; x <= sx + 7; x++) {
        const d = Math.hypot(x - sx, y - sy);
        if (d <= 6.2) frontRing[y * size + x] = d > 4.0 ? 2 : (x < sx && y < sy ? 1 : (bayer[y & 3][x & 3] < 4.0 ? 2 : 1));
      }
    }
  }

  // Mystic crystal orb sprite (precomputed shading)
  const OS = 76, OC = 38;
  const orb = new Uint8Array(OS * OS);
  for (let y = 0; y < OS; y++) {
    for (let x = 0; x < OS; x++) {
      const dx = x - OC, dy = y - OC;
      const d = Math.hypot(dx, dy);
      if (d > OR) continue;
      const idx = y * OS + x;
      if (d > OR - 2.6) { orb[idx] = 2; continue; }
      const nx = dx / OR, ny = dy / OR, nz = Math.sqrt(Math.max(0, 1 - nx*nx - ny*ny));
      const dotL = clamp(-0.5 * nx - 0.55 * ny + 0.67 * nz, 0, 1);
      const bth = bayer[y & 3][x & 3];
      let dens = (1 - dotL) * 14.2 - 1.2;
      if (Math.hypot(nx + 0.36, ny + 0.36) < 0.24) dens = 0; // big glassy highlight
      if (d > OR - 5.2 && d < OR - 3.0 && nx + ny > 0.35) dens = 2.6; // rim light
      orb[idx] = bth < dens ? 2 : 1;
    }
  }

  function plot(x, y, col) {
    if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = col;
  }
  function sparkle(cx, cy, r) {
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, BLACK); plot(cx + i, cy + 1, BLACK);
      plot(cx - 1, cy + i, BLACK); plot(cx + 1, cy + i, BLACK);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, WHITE); plot(cx, cy + i, WHITE);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % 48 + 48) % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 3.0);
    data.fill(0);

    // Back armillary rings
    for (let i = 0; i < backRing.length; i++) {
      const v = backRing[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }
    // Bobbing purple crystal orb
    for (let y = 0; y < OS; y++) {
      const ty = CY - OC + dy + y;
      if (ty < 0 || ty >= size) continue;
      for (let x = 0; x < OS; x++) {
        const v = orb[y * OS + x];
        if (!v) continue;
        data[ty * size + (CX - OC + x)] = v === 2 ? BLACK : WHITE;
      }
    }
    // Rotating pale luminous spiral vortex inside sphere!
    const baseA = t * 2 * Math.PI / 48;
    for (let arm = 0; arm < 2; arm++) {
      for (let i = 1; i <= 18; i++) {
        const rad = baseA + arm * Math.PI + i * 0.3;
        const r = i * 1.4;
        const sx = Math.round(CX + Math.cos(rad) * r);
        const sy = Math.round(CY + dy + Math.sin(rad) * r);
        plot(sx, sy, WHITE);
        if (i < 12) { plot(sx + 1, sy, WHITE); plot(sx, sy + 1, WHITE); }
      }
    }
    // Front armillary rings
    for (let i = 0; i < frontRing.length; i++) {
      const v = frontRing[i];
      if (v) data[i] = v === 2 ? BLACK : WHITE;
    }
    if ((t >= 18 && t <= 28) || t <= 4) sparkle(CX - 13, CY - 13 + dy, 4);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return magicorb_mono;
}
]);
