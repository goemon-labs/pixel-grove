window.pixelBatch("2831-hi",[
function(){
const suspenders_hi = (() => {
  // サスペンダー　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.24) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const navy = mk(["#0f1530","#192552","#243873","#365099","#5171bd","#7898e0"]);
  const leather = mk(["#361912","#5c2e1c","#85482b","#b06840","#d48e5e"]);
  const silver = mk(["#46506b","#727f9e","#a6b4cf","#d3dced","#f2f6ff","#ffffff"]);
  const brass = mk(["#6b4010","#a86c1c","#db9b30","#f7cb5e","#fff2b2"]);
  const outD = hex("#111329"), outW = hex("#261310");

  const cx = 82;

  function drawFrame(stretch, sway, gL, gR) {
    const col = new Uint32Array(size * size);
    const occ = new Uint8Array(size * size);
    function setP(x, y, c, tag = 1) {
      x = Math.round(x); y = Math.round(y);
      if (x < 4 || x >= size - 4 || y < 4 || y >= size - 4) return;
      col[y * size + x] = c; occ[y * size + x] = tag;
    }

    // Back crossed elastic woven navy strap (top-left -> bottom-right)
    for (let i = 0; i <= 116; i++) {
      const u = i / 116;
      const sx = 50 + u * 64;
      const sy = 21 + u * (96 + stretch);
      const rib = Math.sin(i * 0.9) * 0.10;
      for (let w = -5.5; w <= 5.5; w += 0.65) {
        setP(sx + w, sy, pick(navy, 0.44 - w * 0.045 + rib, sx + w, sy, 0.2), 1);
      }
    }
    // Front crossed elastic woven navy strap (top-right -> bottom-left)
    for (let i = 0; i <= 116; i++) {
      const u = i / 116;
      const sx = 114 - u * 64;
      const sy = 21 + u * (96 + stretch);
      const rib = Math.sin(i * 0.9) * 0.10;
      for (let w = -5.5; w <= 5.5; w += 0.65) {
        setP(sx + w, sy, pick(navy, 0.54 - w * 0.05 + rib, sx + w, sy, 0.2), 1);
      }
    }

    // Curved shoulder arch loops at top
    for (const side of [-1, 1]) {
      for (let x = -11; x <= 11; x++) {
        const ax = cx + side * 32 + x;
        const ay = 22 + (x * x) / 22;
        for (let dy = -5; dy <= 3; dy++) {
          setP(ax, ay + dy, pick(navy, 0.58 - dy * 0.06, ax, ay + dy, 0.2), 1);
        }
      }
    }

    // Stitched brown leather X-cross patch at center intersection
    const py0 = 68 + Math.round(stretch * 0.5);
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > 16) continue;
        const rim = Math.abs(dx) >= 9 || Math.abs(dy) >= 9;
        setP(cx + dx, py0 + dy, rim ? leather[0] : pick(leather, 0.62 - dx * 0.025 - dy * 0.025, cx + dx, py0 + dy, 0.2), 2);
      }
    }
    // Corner brass rivets on leather patch
    for (const [rx, ry] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dy) <= 2.2) setP(cx + rx + dx, py0 + ry + dy, brass[dx + dy < 0 ? 4 : 1], 2);
      }
    }

    // Brass length-adjuster buckles near lower straps
    const adjY = 98 + Math.round(stretch * 0.76);
    for (const side of [-1, 1]) {
      const ax = cx + side * 22;
      for (let dy = -2; dy <= 3; dy++) for (let dx = -7; dx <= 7; dx++) {
        const edge = dy === -2 || dy === 3 || Math.abs(dx) >= 6;
        setP(ax + dx, adjY + dy, edge ? pick(brass, 0.68 - dy * 0.1 - dx * 0.04, ax + dx, adjY + dy, 0.18) : navy[1], 2);
      }
    }

    // Lower vertical elastic tabs & gleaming silver alligator clips!
    const clipY = 117 + Math.round(stretch);
    for (const [side, hx, glint] of [[-1, 50, gL], [1, 114, gR]]) {
      for (let j = -6; j <= 4; j++) for (let dx = -4; dx <= 4; dx++) {
        setP(hx + dx, clipY + j, pick(navy, 0.50 - dx * 0.06, hx + dx, clipY + j, 0.2), 1);
      }
      const ang = -side * sway * 0.09;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let ly = 0; ly <= 25; ly++) {
        const hw = ly < 6 ? 6.2 : ly < 17 ? 8.2 : 6.4;
        for (let lx = -Math.ceil(hw); lx <= Math.ceil(hw); lx++) {
          let lum = 0.62 - lx * 0.06 - (ly > 20 ? 0.22 : 0);
          if (ly < 4) lum -= 0.18;
          if (glint && ly >= 8 && ly <= 14 && lx <= 1) lum = 0.99;
          const wx = hx + lx * ca - ly * sa;
          const wy = clipY + lx * sa + ly * ca;
          // Crisp alligator teeth notch at bottom tip
          if (ly >= 22 && (Math.abs(lx) === 2 || Math.abs(lx) === 4)) setP(wx, wy, outD, 1);
          else setP(wx, wy, pick(silver, lum, Math.round(wx), Math.round(wy), 0.18), 1);
        }
      }
    }

    // Outline into frameData
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (occ[i]) data[i] = col[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
          const n = occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size];
          data[i] = n === 2 ? outW : outD;
        }
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const stretch = Math.sin(ph) * 5.2;
    const sway = Math.sin(ph - 0.5) * 1.4;
    const gL = t % 24 >= 4 && t % 24 <= 10;
    const gR = t % 24 >= 16 && t % 24 <= 22;

    drawFrame(stretch, sway, gL, gR);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return suspenders_hi;
},
function(){
const chefcoat_hi = (() => {
  // コックコート　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.24) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const white = mk(["#677b9e","#8fa3c7","#b6c6e0","#d5e0f0","#ecf2fa","#ffffff"]);
  const btnR = mk(["#424d6b","#7888a8","#b5c4de","#f0f5fc","#fffdf2"]);
  const outD = hex("#1f243d"), outL = hex("#586891");

  const cx = 82;
  const slvColL = new Uint32Array(size * size), slvOccL = new Uint8Array(size * size);
  const slvColR = new Uint32Array(size * size), slvOccR = new Uint8Array(size * size);
  const bodyCol = new Uint32Array(size * size), bodyOcc = new Uint8Array(size * size);

  function setP(cB, oB, x, y, c) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = 1;
  }

  // Turned-back rolled white chef sleeves
  function buildSleeve(side, cB, oB) {
    for (let y = 34; y <= 112; y++) {
      const u = (y - 34) / 78;
      const armCx = cx + side * (31.5 + u * 14.5);
      const isCuff = y >= 96;
      const hw = (11.6 - u * 1.5) + (isCuff ? 2.2 : 0);
      for (let x = Math.floor(armCx - hw); x <= Math.ceil(armCx + hw); x++) {
        const lx = (x - armCx) / hw;
        const weave = ((x + y) & 1) * 0.02;
        if (y === 96) { setP(cB, oB, x, y, white[0]); continue; }
        let lum = 0.72 - lx * 0.28 - (side > 0 ? 0.12 : 0) + weave;
        if (isCuff) lum += (y < 103 ? 0.08 : -0.10);
        setP(cB, oB, x, y, pick(white, lum, x, y));
      }
    }
  }
  buildSleeve(-1, slvColL, slvOccL);
  buildSleeve(1, slvColR, slvOccR);

  // Back neck inner opening
  for (let y = 21; y <= 34; y++) {
    for (let x = cx - 17; x <= cx + 17; x++) setP(bodyCol, bodyOcc, x, y, btnR[0]);
  }

  // Double-breasted crisp white chef jacket torso (y: 29..136)
  for (let y = 29; y <= 136; y++) {
    const hw = y < 44 ? 29.5 + (y - 29) * 0.42 : 35.8 + Math.sin(((y - 44) / 92) * Math.PI * 0.6) * 1.2;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx, nx = dx / hw;
      const weave = ((x + y) & 1) * 0.02;
      let lum = 0.72 - nx * 0.24 + weave;
      if (y > 129) lum -= 0.16;
      const flapX = y < 54 ? 4.0 + (y - 29) * 0.54 : 17.5;
      if (y >= 36 && y <= 131 && Math.abs(dx - flapX) < 1.2) { setP(bodyCol, bodyOcc, x, y, outD); continue; }
      if (y >= 36 && dx > flapX - 4.0 && dx < flapX) lum += 0.12;
      if (y >= 36 && dx > flapX && dx < flapX + 3.5) lum -= 0.14;
      if (y >= 38 && y <= 98 && Math.abs(Math.abs(dx) - hw) < 2.2) lum -= 0.20;
      if (y === 56 && dx >= 19 && dx <= 30) lum = 0.24;
      if (y === 54 && dx >= 19 && dx <= 30) lum = 0.94;
      setP(bodyCol, bodyOcc, x, y, pick(white, lum, x, y));
    }
  }

  // Clean stand mandarin collar
  for (let y = 22; y <= 37; y++) {
    const hw = 18.5 + (y - 22) * 0.35;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx, nx = dx / hw;
      if (y === 22 || y === 37) setP(bodyCol, bodyOcc, x, y, white[0]);
      else setP(bodyCol, bodyOcc, x, y, pick(white, 0.74 - nx * 0.24, x, y, 0.22));
    }
  }

  function makeOutlined(cB, oB) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (oB[i]) {
          out[i] = cB[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        } else if (oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size]) {
          const lit = (oB[i + 1] || oB[i + size]) && !(oB[i - 1] && oB[i - size]);
          out[i] = lit ? outL : outD;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spL = makeOutlined(slvColL, slvOccL);
  const spR = makeOutlined(slvColR, slvOccR);
  const spB = makeOutlined(bodyCol, bodyOcc);
  const btnRows = [51, 68, 85, 102, 119];

  function plot(x, y, c) { if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c; }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const sway = Math.sin((t / N) * Math.PI * 2) * 3.6;
    const shineBtn = ((t / N) * 10) % 10;

    for (const [sp, mult] of [[spL, 0.85], [spR, 1.0]]) {
      for (let y = sp.y0; y <= sp.y1; y++) {
        const u = clamp((y - 34) / 78, 0, 1);
        const dx = Math.round(sway * 0.9 * mult * Math.pow(u, 1.4));
        const sr = y * size;
        for (let x = sp.x0; x <= sp.x1; x++) { const c = sp.col[sr + x]; if (c) data[sr + x + dx] = c; }
      }
    }
    for (let y = spB.y0; y <= spB.y1; y++) {
      const u = y > 82 ? clamp((y - 82) / 54, 0, 1) : 0;
      const dx = Math.round(sway * 0.4 * Math.pow(u, 1.4));
      const sr = y * size;
      for (let x = spB.x0; x <= spB.x1; x++) { const c = spB.col[sr + x]; if (c) data[sr + x + dx] = c; }
    }

    // Two parallel columns of round white/pearl chef knot buttons with sweeping sheen!
    for (let i = 0; i < btnRows.length; i++) {
      const by = btnRows[i];
      const u = by > 82 ? clamp((by - 82) / 54, 0, 1) : 0;
      const sh = Math.round(sway * 0.4 * u * u);
      for (const [bx, off] of [[cx - 10 + sh, 0], [cx + 10 + sh, 0.5]]) {
        const lit = Math.abs(shineBtn - (i + off)) < 0.95;
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 3.1) plot(bx + dx, by + dy, d > 2.3 ? outD : (lit ? btnR[4] : pick(btnR, 0.62 - dx * 0.14 - dy * 0.14, bx + dx, by + dy, 0.16)));
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chefcoat_hi;
},
function(){
const labcoat_hi = (() => {
  // 白衣　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.24) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const white = mk(["#61769c","#8ca1c4","#b5c6e0","#d4e0f0","#ecf2fa","#ffffff"]);
  const outD = hex("#1f243d"), outL = hex("#586891");

  const cx = 82;
  const backCol = new Uint32Array(size * size), backOcc = new Uint8Array(size * size);
  const panLCol = new Uint32Array(size * size), panLOcc = new Uint8Array(size * size);
  const panRCol = new Uint32Array(size * size), panROcc = new Uint8Array(size * size);
  const slvLCol = new Uint32Array(size * size), slvLOcc = new Uint8Array(size * size);
  const slvRCol = new Uint32Array(size * size), slvROcc = new Uint8Array(size * size);

  function setP(cB, oB, x, y, c) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = 1;
  }

  // Hollow inner back lining panel glimpsed between open coat fronts
  for (let y = 20; y <= 136; y++) {
    const gap = y < 65 ? 13.5 - (y - 20) * 0.14 : 7.0 + ((y - 65) / 71) * 14.0;
    for (let x = Math.round(cx - gap); x <= Math.round(cx + gap); x++) {
      setP(backCol, backOcc, x, y, pick(white, y < 44 ? 0.14 : 0.30, x, y, 0.22));
    }
  }

  // Long white sleeves
  function buildSleeve(side, cB, oB) {
    for (let y = 30; y <= 114; y++) {
      const u = (y - 30) / 84;
      const armCx = cx + side * (31.0 + u * 19.5);
      const hw = 11.4 - u * 1.5;
      for (let x = Math.floor(armCx - hw); x <= Math.ceil(armCx + hw); x++) {
        const lx = (x - armCx) / hw;
        setP(cB, oB, x, y, pick(white, 0.72 - lx * 0.28 - (side > 0 ? 0.12 : 0), x, y));
      }
    }
  }
  buildSleeve(-1, slvLCol, slvLOcc);
  buildSleeve(1, slvRCol, slvROcc);

  // Flowing open-front lab coat panels with large chest & hip patch pockets
  function buildPanel(side, cB, oB) {
    for (let y = 25; y <= 144; y++) {
      const skirtFlare = y > 70 ? Math.pow((y - 70) / 74, 1.35) * 10.5 : 0;
      const gap = y < 68 ? Math.max(4.5, (68 - y) * 0.26 + 4.5) : 4.5 + Math.pow((y - 68) / 76, 1.35) * 5.2;
      const outer = 28.5 + (y < 46 ? (y - 25) * 0.15 : 0) + skirtFlare;
      const xIn = cx + side * gap, xOut = cx + side * outer;
      const x0 = Math.floor(Math.min(xIn, xOut)), x1 = Math.ceil(Math.max(xIn, xOut));
      for (let x = x0; x <= x1; x++) {
        const distIn = Math.abs(x - xIn), distOut = Math.abs(x - xOut);
        const fold = y > 88 ? Math.sin(distOut * 0.25) * 0.08 : 0;
        let lum = (side < 0 ? 0.78 : 0.62) - (distOut / Math.max(1, outer - gap)) * (side < 0 ? -0.10 : 0.18) + fold;
        if (distIn < 3.8) lum += side < 0 ? 0.10 : -0.06;
        if (y >= 140) lum -= 0.16;
        setP(cB, oB, x, y, pick(white, lum, x, y));
      }
    }
    // Tailored notched coat lapels
    for (let y = 23; y <= 67; y++) {
      const inner = cx + side * Math.max(4.5, (69 - y) * 0.24);
      const outer = cx + side * (13.5 + (y < 44 ? (y - 23) * 0.36 : (67 - y) * 0.42));
      const x0 = Math.floor(Math.min(inner, outer)), x1 = Math.ceil(Math.max(inner, outer));
      for (let x = x0; x <= x1; x++) {
        const edge = x === x0 || x === x1;
        setP(cB, oB, x, y, edge ? white[1] : pick(white, side < 0 ? 0.88 : 0.64, x, y, 0.2));
      }
    }
    // Hip patch pocket
    const px0 = side < 0 ? cx - 28 : cx + 11;
    for (let y = 92; y <= 118; y++) {
      for (let x = px0; x <= px0 + 17; x++) {
        if (y === 92) setP(cB, oB, x, y, white[0]);
        else if (x === px0 || x === px0 + 17 || y === 118) setP(cB, oB, x, y, white[1]);
        else setP(cB, oB, x, y, pick(white, side < 0 ? 0.84 : 0.62, x, y, 0.2));
      }
    }
    // Chest pocket (viewer's right) or two small buttons (viewer's left)
    if (side > 0) {
      for (let y = 55; y <= 73; y++) for (let x = cx + 12; x <= cx + 24; x++) {
        if (y === 55) setP(cB, oB, x, y, white[0]);
        else if (x === cx + 12 || x === cx + 24 || y === 73) setP(cB, oB, x, y, white[1]);
      }
    } else {
      for (const by of [75, 92]) {
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) <= 2.3) setP(cB, oB, cx - 7 + dx, by + dy, white[dx + dy < 0 ? 3 : 0]);
        }
      }
    }
  }
  buildPanel(-1, panLCol, panLOcc);
  buildPanel(1, panRCol, panROcc);

  function makeOutlined(cB, oB) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (oB[i]) {
          out[i] = cB[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        } else if (oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size]) {
          const lit = (oB[i + 1] || oB[i + size]) && !(oB[i - 1] && oB[i - size]);
          out[i] = lit ? outL : outD;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spBack = makeOutlined(backCol, backOcc);
  const spSL = makeOutlined(slvLCol, slvLOcc);
  const spSR = makeOutlined(slvRCol, slvROcc);
  const spPL = makeOutlined(panLCol, panLOcc);
  const spPR = makeOutlined(panRCol, panROcc);

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const flare = (Math.sin((t / N) * Math.PI * 2) * 0.5 + 0.5) * 9.5;

    for (let y = spBack.y0; y <= spBack.y1; y++) {
      const sr = y * size;
      for (let x = spBack.x0; x <= spBack.x1; x++) { const c = spBack.col[sr + x]; if (c) data[sr + x] = c; }
    }
    for (const [sp, side] of [[spSL, -1], [spSR, 1]]) {
      for (let y = sp.y0; y <= sp.y1; y++) {
        const u = clamp((y - 30) / 84, 0, 1);
        const dx = Math.round(side * flare * 0.25 * u * u);
        const sr = y * size;
        for (let x = sp.x0; x <= sp.x1; x++) { const c = sp.col[sr + x]; if (c) data[sr + x + dx] = c; }
      }
    }
    // Open front coat hems billowing outward gracefully!
    for (const [sp, side] of [[spPL, -1], [spPR, 1]]) {
      for (let y = sp.y0; y <= sp.y1; y++) {
        const u = y > 68 ? clamp((y - 68) / 76, 0, 1) : 0;
        const dx = Math.round(side * flare * Math.pow(u, 1.35));
        const sr = y * size;
        for (let x = sp.x0; x <= sp.x1; x++) { const c = sp.col[sr + x]; if (c) data[sr + x + dx] = c; }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return labcoat_hi;
},
function(){
const happicoat_hi = (() => {
  // 法被　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.24) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const indigo = mk(["#0f1530","#18244f","#223675","#314d9e","#486bc2","#6c90e0"]);
  const red = mk(["#520a1d","#85132d","#ba1e38","#e0384c","#fa6670","#ffa6aa"]);
  const white = mk(["#7e91b5","#b2c2db","#dbe5f2","#f5f8fd","#ffffff"]);
  const outInd = hex("#101126"), outRed = hex("#380818"), outL = hex("#324275");

  const cx = 82;
  const slvLCol = new Uint32Array(size * size), slvLOcc = new Uint8Array(size * size);
  const slvRCol = new Uint32Array(size * size), slvROcc = new Uint8Array(size * size);
  const bodyCol = new Uint32Array(size * size), bodyOcc = new Uint8Array(size * size);
  const tailCol = new Uint32Array(size * size), tailOcc = new Uint8Array(size * size);

  function setP(cB, oB, x, y, c, tag = 1) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = tag;
  }

  // Wide boxy festival sleeves with bold cresting white waves (NO text!)
  function buildSleeve(side, cB, oB) {
    for (let y = 32; y <= 90; y++) {
      const xStart = cx + side * 27;
      const xEnd = cx + side * 64;
      const x0 = Math.min(xStart, xEnd), x1 = Math.max(xStart, xEnd);
      for (let x = x0; x <= x1; x++) {
        const distBody = Math.abs(x - xStart);
        const wv = 72 + Math.sin((x - x0) * 0.25) * 4.5;
        if (y >= wv && y <= wv + 5.2) {
          setP(cB, oB, x, y, pick(white, 0.88 - (side > 0 ? 0.22 : 0), x, y, 0.18), 1);
        } else {
          const lum = (y > wv + 5.2 ? 0.24 : 0.48) - (side > 0 ? 0.14 : 0) - (distBody < 4 ? 0.18 : 0);
          setP(cB, oB, x, y, pick(indigo, lum, x, y), 1);
        }
      }
    }
  }
  buildSleeve(-1, slvLCol, slvLOcc);
  buildSleeve(1, slvRCol, slvROcc);

  // Square-cut indigo happi body with dramatic cresting white wave hem (NO text!)
  for (let y = 26; y <= 136; y++) {
    const u = Math.max(0, (y - 84) / 52);
    const hw = 31.0 + u * 5.2;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx, nx = dx / hw;
      const weave = ((x + y) & 1) * 0.025;
      const w1 = 103 + Math.sin(dx * 0.17 + 0.6) * 7.2;
      const w2 = 117 + Math.sin(dx * 0.20 - 1.2) * 6.4;
      const foam = (y >= w1 && y <= w1 + 5.2) || (y >= w2 && y <= w2 + 5.2);
      if (foam) {
        setP(bodyCol, bodyOcc, x, y, pick(white, 0.90 - (dx > 12 ? 0.24 : 0), x, y, 0.18), 1);
      } else if (y >= 127) {
        setP(bodyCol, bodyOcc, x, y, pick(white, 0.80 - nx * 0.18, x, y, 0.2), 1);
      } else {
        let lum = (y > w1 + 5.2 && y < w2 ? 0.28 : 0.48) - nx * 0.22 + weave;
        if (y >= 88 && Math.abs(dx - 6.0) < 1.2) { setP(bodyCol, bodyOcc, x, y, outInd, 1); continue; }
        setP(bodyCol, bodyOcc, x, y, pick(indigo, lum, x, y), 1);
      }
    }
  }

  // Bold crimson festival collar lapels (right-over-left y-overlap!) + back band
  for (let x = cx - 16; x <= cx + 16; x++) {
    for (let y = 23; y <= 29; y++) setP(bodyCol, bodyOcc, x, y, pick(red, 0.54 - (y - 23) * 0.05, x, y, 0.2), 2);
  }
  for (let y = 23; y <= 82; y++) {
    const k = (y - 23) / 59;
    if (y <= 64) {
      const rx = cx + 14 - k * 25.5;
      for (let w = -4; w <= 5; w++) {
        setP(bodyCol, bodyOcc, Math.round(rx + w), y, Math.abs(w) >= 4 ? outRed : pick(red, 0.58 - w * 0.05, Math.round(rx + w), y, 0.2), 2);
      }
    }
    const lx = cx - 14 + k * 25.5;
    for (let w = -5; w <= 5; w++) {
      setP(bodyCol, bodyOcc, Math.round(lx + w), y, w === 5 || w === -5 ? outRed : pick(red, 0.68 - w * 0.05, Math.round(lx + w), y, 0.2), 2);
    }
  }

  // Thin crisp white cloth waist sash (himo)
  for (let y = 80; y <= 89; y++) {
    for (let x = cx - 32; x <= cx + 32; x++) {
      const dx = x - cx, nx = dx / 32;
      if (y === 80 || y === 89) setP(bodyCol, bodyOcc, x, y, white[0], 1);
      else setP(bodyCol, bodyOcc, x, y, pick(white, 0.86 - nx * 0.22 - (y > 85 ? 0.14 : 0), x, y, 0.2), 1);
    }
  }

  // Knot bow & energetic fluttering sash tails
  for (let j = 0; j < 34; j++) {
    const u = j / 33;
    const lx = cx - 5 - u * 8.5, rx = cx + 5 + u * 9.5;
    for (let w = -3; w <= 3; w++) {
      setP(tailCol, tailOcc, Math.round(lx + w), 88 + j, pick(white, 0.88 - w * 0.08, Math.round(lx + w), 88 + j, 0.18), 1);
      setP(tailCol, tailOcc, Math.round(rx + w), 88 + j, pick(white, 0.78 - w * 0.08, Math.round(rx + w), 88 + j, 0.18), 1);
    }
  }
  for (let dy = -5; dy <= 5; dy++) for (let dx = -7; dx <= 7; dx++) {
    if (Math.hypot(dx / 6.5, dy / 4.8) <= 1.0) {
      setP(tailCol, tailOcc, cx + dx, 85 + dy, pick(white, 0.88 - dx * 0.03 - dy * 0.05, cx + dx, 85 + dy, 0.18), 1);
    }
  }

  function makeOutlined(cB, oB) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (oB[i]) {
          out[i] = cB[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        } else if (oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size]) {
          const n = oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size];
          out[i] = n === 2 ? outRed : ((oB[i + 1] || oB[i + size]) ? outL : outInd);
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spSL = makeOutlined(slvLCol, slvLOcc);
  const spSR = makeOutlined(slvRCol, slvROcc);
  const spB = makeOutlined(bodyCol, bodyOcc);
  const spT = makeOutlined(tailCol, tailOcc);

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flap = Math.sin(ph) * 5.8;

    for (const [sp, side, pOff] of [[spSL, -1, 0.6], [spSR, 1, 0]]) {
      for (let y = sp.y0; y <= sp.y1; y++) {
        const u = clamp((y - 32) / 58, 0, 1);
        const dx = Math.round(side * Math.sin(ph - u * 1.4 + pOff) * 4.2 * u);
        const dy = Math.round(Math.sin(ph - pOff) * 3.4 * u);
        const sr = y * size, dr = (y + dy) * size;
        if (y + dy < 2 || y + dy >= size - 2) continue;
        for (let x = sp.x0; x <= sp.x1; x++) { const c = sp.col[sr + x]; if (c) data[dr + x + dx] = c; }
      }
    }
    for (let y = spB.y0; y <= spB.y1; y++) {
      const u = y > 84 ? clamp((y - 84) / 52, 0, 1) : 0;
      const dx = Math.round(Math.sin(ph - u * 1.1) * 4.2 * u);
      const sr = y * size;
      for (let x = spB.x0; x <= spB.x1; x++) { const c = spB.col[sr + x]; if (c) data[sr + x + dx] = c; }
    }
    for (let y = spT.y0; y <= spT.y1; y++) {
      const u = clamp((y - 88) / 34, 0, 1);
      const dx = Math.round(flap * Math.pow(u, 1.25));
      const sr = y * size;
      for (let x = spT.x0; x <= spT.x1; x++) { const c = spT.col[sr + x]; if (c) data[sr + x + dx] = c; }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return happicoat_hi;
},
function(){
const parka_hi = (() => {
  // マウンテンパーカー　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.24) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const navy = mk(["#0d142b","#16224a","#223570","#334d99","#4a6bc2","#6e91de"]);
  const yellow = mk(["#70440c","#a66c12","#d6961c","#f2be2c","#ffd95c","#fff09e"]);
  const zip = mk(["#1b1d2b","#2c3045","#454c66"]);
  const metal = mk(["#677491","#a4b2cc","#e0e8f5"]);
  const outD = hex("#111326"), outL = hex("#324275");

  const cx = 82;
  const slvLCol = new Uint32Array(size * size), slvLOcc = new Uint8Array(size * size);
  const slvRCol = new Uint32Array(size * size), slvROcc = new Uint8Array(size * size);
  const bodyCol = new Uint32Array(size * size), bodyOcc = new Uint8Array(size * size);

  function setP(cB, oB, x, y, c) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = 1;
  }

  // Navy technical hood peeking at top
  for (let y = 16; y <= 49; y++) {
    const u = (y - 16) / 33;
    const hw = 14 + Math.sin(u * Math.PI * 0.74) * 20.0;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx;
      if (y >= 26 && y <= 45 && ((dx / 15.2) ** 2 + ((y - 37) / 13.0) ** 2 <= 1.0)) {
        setP(bodyCol, bodyOcc, x, y, navy[0]);
        continue;
      }
      setP(bodyCol, bodyOcc, x, y, pick(navy, 0.50 - dx * 0.012 - (y > 42 ? 0.14 : 0), x, y, 0.22));
    }
  }

  // Color-blocked navy/yellow technical sleeves with ripstop grid
  function buildSleeve(side, cB, oB) {
    for (let y = 39; y <= 118; y++) {
      const u = (y - 39) / 79;
      const armCx = cx + side * (31.5 + u * 21.0);
      const hw = 12.6 - u * 2.0;
      for (let x = Math.floor(armCx - hw); x <= Math.ceil(armCx + hw); x++) {
        const lx = (x - armCx) / hw;
        const rip = (x % 4 === 0 || y % 4 === 0) ? -0.02 : 0.012;
        if (Math.abs(u - 0.28) < 0.022 || Math.abs(u - 0.84) < 0.022) { setP(cB, oB, x, y, outD); continue; }
        const lum = 0.56 - lx * 0.26 - (side > 0 ? 0.10 : 0) + rip;
        if (u < 0.28 || u > 0.84) setP(cB, oB, x, y, pick(navy, lum - 0.04, x, y));
        else setP(cB, oB, x, y, pick(yellow, lum + 0.04, x, y));
      }
    }
  }
  buildSleeve(-1, slvLCol, slvLOcc);
  buildSleeve(1, slvRCol, slvROcc);

  // Color-blocked torso (navy yoke + bright yellow body + navy hem band)
  for (let y = 39; y <= 137; y++) {
    const hw = 33.5 + (y > 108 ? (y - 108) * 0.18 : 0);
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx, nx = dx / hw;
      const rip = (x % 4 === 0 || y % 4 === 0) ? -0.02 : 0.012;
      if (y === 68 || y === 69 || y === 114 || y === 115) { setP(bodyCol, bodyOcc, x, y, outD); continue; }
      const isNavy = y < 68 || y > 115;
      const lum = 0.56 - nx * 0.24 + rip - (y > 132 ? 0.16 : 0);
      if (isNavy) setP(bodyCol, bodyOcc, x, y, pick(navy, lum - 0.04, x, y));
      else setP(bodyCol, bodyOcc, x, y, pick(yellow, lum + 0.04, x, y));
      // Black waterproof side zipper pockets
      if (y >= 91 && y <= 108 && Math.abs(Math.abs(dx) - (23.5 - (y - 91) * 0.25)) < 1.8) {
        setP(bodyCol, bodyOcc, x, y, zip[(y & 1) ? 1 : 0]);
      }
      // Vertical chest waterproof zipper pocket (viewer's right)
      if (y >= 74 && y <= 88 && Math.abs(dx - 19.5) < 1.8) {
        setP(bodyCol, bodyOcc, x, y, zip[(y & 1) ? 1 : 0]);
      }
    }
  }
  // Center black waterproof zipper seam
  for (let y = 44; y <= 136; y++) {
    setP(bodyCol, bodyOcc, cx - 2, y, outD);
    setP(bodyCol, bodyOcc, cx - 1, y, zip[(y & 1) ? 2 : 1]);
    setP(bodyCol, bodyOcc, cx, y, zip[(y & 1) ? 1 : 2]);
    setP(bodyCol, bodyOcc, cx + 1, y, zip[0]);
  }
  for (let dy = 0; dy < 5; dy++) for (let dx = -1; dx <= 1; dx++) {
    setP(bodyCol, bodyOcc, cx + dx, 50 + dy, metal[dx < 0 ? 2 : 0]);
  }

  function makeOutlined(cB, oB) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (oB[i]) {
          out[i] = cB[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        } else if (oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size]) {
          const lit = (oB[i + 1] || oB[i + size]) && !(oB[i - 1] && oB[i - size]);
          out[i] = lit ? outL : outD;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spSL = makeOutlined(slvLCol, slvLOcc);
  const spSR = makeOutlined(slvRCol, slvROcc);
  const spB = makeOutlined(bodyCol, bodyOcc);

  function plot(x, y, c) { if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c; }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const flap = Math.sin(ph) * 5.2;
    const cordSway = Math.sin(ph - 0.7) * 6.8;

    for (const [sp, mult] of [[spSL, 0.9], [spSR, 1.0]]) {
      for (let y = sp.y0; y <= sp.y1; y++) {
        const u = clamp((y - 39) / 79, 0, 1);
        const dx = Math.round(flap * 0.55 * mult * Math.pow(u, 1.4));
        const sr = y * size;
        for (let x = sp.x0; x <= sp.x1; x++) { const c = sp.col[sr + x]; if (c) data[sr + x + dx] = c; }
      }
    }
    for (let y = spB.y0; y <= spB.y1; y++) {
      const u = y > 80 ? clamp((y - 80) / 57, 0, 1) : 0;
      const dx = Math.round(flap * Math.pow(u, 1.4));
      const sr = y * size;
      for (let x = spB.x0; x <= spB.x1; x++) { const c = spB.col[sr + x]; if (c) data[sr + x + dx] = c; }
    }

    // Fluttering hood drawstrings with metallic cord toggles!
    for (let j = 0; j < 32; j++) {
      const u = j / 31;
      const lx = Math.round(cx - 11 + cordSway * Math.pow(u, 1.3));
      const rx = Math.round(cx + 11 + cordSway * Math.pow(u, 1.3) * 1.1);
      const py = 45 + j;
      for (const ax of [lx, rx]) {
        plot(ax - 1, py, zip[0]);
        plot(ax, py, zip[2]);
        plot(ax + 1, py, zip[0]);
        if (j === 22 || j === 23) {
          for (let dx = -2; dx <= 2; dx++) plot(ax + dx, py, metal[dx < 0 ? 2 : 0]);
        }
        if (j >= 29) {
          for (let dx = -2; dx <= 2; dx++) plot(ax + dx, py, metal[dx < 0 ? 2 : 1]);
        }
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return parka_hi;
},
function(){
const roundglasses_hi = (() => {
  // 丸眼鏡　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.22) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const gold = mk(["#54340d","#8a5815","#bd8222","#e3ac3d","#f7d36d","#fff2a8","#fffde3"]);
  const lens = mk(["#8eb8de","#b2d2f0","#cde4f7","#e6f2fc","#ffffff"]);
  const outD = hex("#261914"), outL = hex("#6e4a1f");

  const lcx = 50, rcx = 114, cy = 82, rOut = 28.5, rIn = 24.0;
  const occ = new Uint8Array(size * size);
  const col = new Uint32Array(size * size);
  const lensMask = new Uint8Array(size * size);

  function setP(x, y, c, isLens = 0) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; col[i] = c; occ[i] = 1; lensMask[i] = isLens;
  }

  // Slender temples tucked behind hinges
  for (const side of [-1, 1]) {
    const sx = side < 0 ? lcx - rOut + 1 : rcx + rOut - 1;
    for (let i = 0; i < 12; i++) {
      const px = Math.round(sx + side * i * 0.72);
      const py = Math.round(cy - 6 - i * 2.0);
      for (let t = -2; t <= 2; t++) {
        setP(px, py + t, pick(gold, 0.48 - t * 0.14 - i * 0.03, px, py + t, 0.18), 0);
      }
    }
    // Gold hinge bar lugs
    for (let dy = -4; dy <= 4; dy++) for (let dx = -3; dx <= 3; dx++) {
      setP(Math.round(sx + side * 2) + dx, cy - 2 + dy, pick(gold, 0.62 - dy * 0.12 - dx * 0.06, Math.round(sx + side * 2) + dx, cy - 2 + dy, 0.16), 0);
    }
  }

  // Curved arched gold nose bridge & delicate nose pads
  for (let x = 74; x <= 90; x++) {
    const nx = (x - 82) / 8;
    const by = Math.round(cy - 5 - (1 - nx * nx) * 6.5);
    for (let t = -2; t <= 3; t++) {
      setP(x, by + t, pick(gold, 0.68 - t * 0.16, x, by + t, 0.16), 0);
    }
  }
  for (const side of [-1, 1]) {
    for (let dy = -3; dy <= 4; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.hypot(dx / 2.0, dy / 3.8) <= 1.0) setP(82 + side * 6 + dx, cy + 5 + dy, lens[dx + dy < 0 ? 3 : 1], 0);
    }
  }

  // Round opaque icy-blue glass lenses & gleaming thin gold wire rims!
  for (const ccx of [lcx, rcx]) {
    for (let dy = -30; dy <= 30; dy++) {
      for (let dx = -30; dx <= 30; dx++) {
        const d = Math.hypot(dx, dy);
        const px = ccx + dx, py = cy + dy;
        if (d <= rIn) {
          let lum = 0.44 - (dx + dy) * 0.008;
          if (d > rIn - 3.6 && dx + dy > 4) lum -= 0.24;
          else if (d > rIn - 2.6 && dx + dy < -6) lum += 0.22;
          setP(px, py, pick(lens, lum, px, py, 0.22), 1);
        } else if (d <= rOut) {
          const midD = (d - rIn) / (rOut - rIn);
          const round = Math.sin(midD * Math.PI);
          const lum = 0.36 + round * 0.34 - (dx + dy) * 0.012;
          setP(px, py, pick(gold, lum, px, py, 0.2), 0);
        }
      }
    }
  }

  const sprite = new Uint32Array(size * size);
  let x0 = size, y0 = size, x1 = -1, y1 = -1;
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (occ[i]) {
        sprite[i] = col[i];
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (occ[i - 1] || occ[i + 1] || occ[i - size] || occ[i + size]) {
        const lit = (occ[i + 1] || occ[i + size]) && !(occ[i - 1] && occ[i - size]);
        sprite[i] = lit ? outL : outD;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const shinePos = 54 + (t / N) * 195;

    for (let y = y0; y <= y1; y++) {
      const sr = y * size;
      for (let x = x0; x <= x1; x++) {
        const si = sr + x;
        let c = sprite[si];
        if (!c) continue;
        if (lensMask[si]) {
          const diag = x + y * 0.85;
          const d1 = Math.abs(diag - shinePos);
          const d2 = Math.abs(diag - (shinePos - 14.5));
          if (d1 < 5.8 || d2 < 2.4) c = lens[4];
          else if (d1 < 8.5) c = lens[3];
        }
        data[si] = c;
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return roundglasses_hi;
},
function(){
const totebag_hi = (() => {
  // トートバッグ　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, v, x, y, amt = 0.24) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const ecru = mk(["#665038","#8c7154","#b09674","#d1b994","#e6d2b0","#f2e4c7","#faf0dc"]);
  const inner = hex("#594530");
  const outD = hex("#2e2017"), outL = hex("#755c42");

  const cx = 82;
  const backHCol = new Uint32Array(size * size), backHOcc = new Uint8Array(size * size);
  const bodyCol = new Uint32Array(size * size), bodyOcc = new Uint8Array(size * size);
  const frontHCol = new Uint32Array(size * size), frontHOcc = new Uint8Array(size * size);

  function setP(cB, oB, x, y, c) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = 1;
  }

  // Natural heavy cotton canvas crosshatch grain + flecks
  function canvasLum(x, y, base) {
    const weave = (((x & 1) ^ (y & 1)) ? 0.03 : -0.02);
    const fleck = hash2(x, y) > 0.96 ? -0.14 : (hash2(x, y) - 0.5) * 0.04;
    return base + weave + fleck;
  }

  // Back handle loop peeking behind rim
  for (let a = 180; a <= 360; a += 0.4) {
    const rad = (a * Math.PI) / 180;
    const hx = cx + 5 + Math.cos(rad) * 26.0;
    const hy = 64 + Math.sin(rad) * 41.0;
    for (let w = -4.2; w <= 4.2; w += 0.8) {
      setP(backHCol, backHOcc, Math.round(hx + w), Math.round(hy), pick(ecru, 0.36 - w * 0.04, Math.round(hx + w), Math.round(hy), 0.22));
    }
  }

  // Sturdy heavy canvas tote bag body (y: 62..142) with outer patch pocket & corner gusset tucks
  for (let y = 62; y <= 142; y++) {
    const u = (y - 62) / 80;
    const hw = 45.0 - u * 4.0;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx, nx = dx / hw;
      if (y <= 67) {
        if (Math.abs(nx) < 0.88) setP(bodyCol, bodyOcc, x, y, inner);
        else setP(bodyCol, bodyOcc, x, y, ecru[2]);
        continue;
      }
      let lum = 0.62 - nx * 0.24 - u * 0.10;
      if (y >= 126 && Math.abs(nx) > 0.72) lum -= 0.16;
      if (y === 73 && (x % 5 < 3)) lum -= 0.20;
      setP(bodyCol, bodyOcc, x, y, pick(ecru, canvasLum(x, y, lum), x, y));
    }
  }
  // Outer stitched patch pocket
  for (let y = 88; y <= 118; y++) {
    for (let x = cx - 18; x <= cx + 18; x++) {
      const edge = x === cx - 18 || x === cx + 18 || y === 118;
      if (y === 88) setP(bodyCol, bodyOcc, x, y, ecru[6]);
      else if (y === 90) setP(bodyCol, bodyOcc, x, y, ecru[0]);
      else if (edge && ((x + y) % 4 < 3)) setP(bodyCol, bodyOcc, x, y, ecru[0]);
      else setP(bodyCol, bodyOcc, x, y, pick(ecru, canvasLum(x, y, 0.68 - (x - cx) * 0.008), x, y));
    }
  }

  // Front long arched handle strap with reinforced X-box stitch tabs!
  for (let a = 180; a <= 360; a += 0.35) {
    const rad = (a * Math.PI) / 180;
    const hx = cx + Math.cos(rad) * 26.0;
    const hy = 72 + Math.sin(rad) * 47.0;
    for (let w = -4.6; w <= 4.6; w += 0.8) {
      setP(frontHCol, frontHOcc, Math.round(hx + w), Math.round(hy), pick(ecru, 0.64 - w * 0.06, Math.round(hx + w), Math.round(hy), 0.22));
    }
  }
  for (const side of [-1, 1]) {
    const tx = cx + side * 26;
    for (let dy = 0; dy <= 14; dy++) for (let dx = -4; dx <= 4; dx++) {
      const boxX = (dy >= 2 && dy <= 12) && (Math.abs(dx) === 3 || dy === 2 || dy === 12 || Math.abs(Math.abs(dx) - Math.abs(dy - 7)) < 1);
      setP(frontHCol, frontHOcc, tx + dx, 69 + dy, boxX ? ecru[0] : pick(ecru, 0.64 - dx * 0.05, tx + dx, 69 + dy, 0.2));
    }
  }

  function makeOutlined(cB, oB) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (oB[i]) {
          out[i] = cB[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        } else if (oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size]) {
          const lit = (oB[i + 1] || oB[i + size]) && !(oB[i - 1] && oB[i - size]);
          out[i] = lit ? outL : outD;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spBH = makeOutlined(backHCol, backHOcc);
  const spB = makeOutlined(bodyCol, bodyOcc);
  const spFH = makeOutlined(frontHCol, frontHOcc);

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const hBob = Math.round(Math.sin(ph) * 3.4);
    const sway = Math.sin(ph - 0.5) * 4.2;

    for (let y = spBH.y0; y <= spBH.y1; y++) {
      const ty = y + hBob;
      if (ty < 2 || ty >= size - 2) continue;
      const sr = y * size, dr = ty * size;
      for (let x = spBH.x0; x <= spBH.x1; x++) { const c = spBH.col[sr + x]; if (c) data[dr + x] = c; }
    }
    for (let y = spB.y0; y <= spB.y1; y++) {
      const u = clamp((y - 62) / 80, 0, 1);
      const dx = Math.round(sway * Math.pow(u, 1.45));
      const sr = y * size;
      for (let x = spB.x0; x <= spB.x1; x++) { const c = spB.col[sr + x]; if (c) data[sr + x + dx] = c; }
    }
    for (let y = spFH.y0; y <= spFH.y1; y++) {
      const ty = y + hBob;
      if (ty < 2 || ty >= size - 2) continue;
      const sr = y * size, dr = ty * size;
      for (let x = spFH.x0; x <= spFH.x1; x++) { const c = spFH.col[sr + x]; if (c) data[dr + x] = c; }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return totebag_hi;
},
function(){
const shoulderbag_hi = (() => {
  // ショルダーバッグ　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function pick(ramp, v, x, y, amt = 0.24) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const camel = mk(["#381a10","#5e2e16","#8c4b22","#b86e34","#d6914c","#ebb570","#f7d69e"]);
  const gold = mk(["#59340e","#965e1a","#cf912a","#f2c249","#ffdf82","#fff9d4"]);
  const outD = hex("#26120e"), outL = hex("#733e1f");
  const sparkW = hex("#ffffff");

  const cx = 82;
  const strCol = new Uint32Array(size * size), strOcc = new Uint8Array(size * size);
  const bagCol = new Uint32Array(size * size), bagOcc = new Uint8Array(size * size);

  function setP(cB, oB, x, y, c) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = 1;
  }

  // Long curved camel leather shoulder strap
  for (let a = 180; a <= 360; a += 0.35) {
    const rad = (a * Math.PI) / 180;
    const sx = cx + Math.cos(rad) * 48.0;
    const sy = 89 + Math.sin(rad) * 67.5;
    for (let w = -4.5; w <= 4.5; w += 0.8) {
      setP(strCol, strOcc, Math.round(sx + w), Math.round(sy), pick(camel, 0.58 - w * 0.06, Math.round(sx + w), Math.round(sy), 0.22));
    }
  }

  // Structured rounded camel leather saddlebag body (y: 78..142)
  for (let y = 78; y <= 142; y++) {
    const u = (y - 78) / 64;
    const corner = y > 124 ? Math.pow((y - 124) / 18, 1.8) * 14.0 : 0;
    const hw = 47.0 - corner;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx, nx = dx / Math.max(1, hw);
      const grain = (hash2(x, y) - 0.5) * 0.04;
      let lum = 0.54 - nx * 0.24 - u * 0.14 + grain;
      if (Math.abs(nx) > 0.86) lum -= 0.20;
      setP(bagCol, bagOcc, x, y, pick(camel, lum, x, y));
    }
  }
  // Curved front flap drop shadow directly under flap edge
  for (let x = cx - 34; x <= cx + 34; x++) {
    setP(bagCol, bagOcc, x, 117, camel[0]);
    setP(bagCol, bagOcc, x, 118, camel[0]);
  }
  // Front rounded camel leather flap with crisp saddle stitching!
  for (let y = 78; y <= 115; y++) {
    const curveCut = y > 96 ? Math.pow((y - 96) / 19, 1.8) * 26.0 : 0;
    const hw = 47.5 - curveCut;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx, nx = dx / Math.max(1, hw);
      const grain = (hash2(x, y) - 0.5) * 0.035;
      let lum = 0.66 - nx * 0.22 - ((y - 78) / 37) * 0.14 + grain;
      if (y <= 80) lum += 0.16;
      if (y >= 112) lum -= 0.24;
      // Saddle stitching inset along flap arc
      if (y === 110 && (x % 5 < 3)) lum = 0.12;
      if (y < 110 && Math.abs(Math.abs(dx) - (hw - 4.5)) < 1.0 && (y % 5 < 3)) lum = 0.14;
      setP(bagCol, bagOcc, x, y, pick(camel, lum, x, y));
    }
  }
  // Brass side strap O-rings
  for (const side of [-1, 1]) {
    const rx = cx + side * 47, ry = 86;
    for (let dy = -5; dy <= 5; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx / 2.8, dy / 4.8);
      if (d <= 1.0 && d > 0.45) setP(bagCol, bagOcc, rx + dx, ry + dy, gold[dx + dy < 0 ? 4 : 1]);
    }
  }
  // Central gold turn-lock clasp
  const gx = cx, gy = 107;
  for (let dy = -5; dy <= 5; dy++) for (let dx = -7; dx <= 7; dx++) {
    if (Math.abs(dx) === 7 && Math.abs(dy) === 5) continue;
    const isEdge = Math.abs(dx) >= 6 || Math.abs(dy) >= 4;
    const isSlot = Math.abs(dy) <= 1 && Math.abs(dx) <= 3;
    setP(bagCol, bagOcc, gx + dx, gy + dy, isSlot ? gold[0] : (isEdge ? gold[1] : pick(gold, 0.72 - dx * 0.05 - dy * 0.06, gx + dx, gy + dy, 0.16)));
  }

  function makeOutlined(cB, oB) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (oB[i]) {
          out[i] = cB[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        } else if (oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size]) {
          const lit = (oB[i + 1] || oB[i + size]) && !(oB[i - 1] && oB[i - size]);
          out[i] = lit ? outL : outD;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spS = makeOutlined(strCol, strOcc);
  const spB = makeOutlined(bagCol, bagOcc);

  function plot(x, y, c) { if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c; }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const strSway = Math.sin(ph) * 5.2;
    const bagSway = Math.sin(ph - 0.6) * 2.8;

    for (let y = spS.y0; y <= spS.y1; y++) {
      const topBias = clamp(1 - (y - 20) / 68, 0, 1);
      const dx = Math.round(strSway * topBias);
      const sr = y * size;
      for (let x = spS.x0; x <= spS.x1; x++) { const c = spS.col[sr + x]; if (c) data[sr + x + dx] = c; }
    }
    for (let y = spB.y0; y <= spB.y1; y++) {
      const u = clamp((y - 78) / 64, 0, 1);
      const dx = Math.round(bagSway * u);
      const sr = y * size;
      for (let x = spB.x0; x <= spB.x1; x++) { const c = spB.col[sr + x]; if (c) data[sr + x + dx] = c; }
    }

    const sp = t % 24;
    if (sp >= 6 && sp <= 13) {
      const r = sp >= 8 && sp <= 11 ? 6 : 3;
      const sx = gx + Math.round(bagSway * 0.45);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) <= 2 ? sparkW : gold[4];
        plot(sx + k, gy - 1, c); plot(sx, gy - 1 + k, c);
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return shoulderbag_hi;
},
function(){
const drawstringpouch_hi = (() => {
  // 巾着袋　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.24) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const pink = mk(["#702b4c","#a64673","#d46e9b","#eb98ba","#f7bdd4","#ffdeeb","#fff2f7"]);
  const red = mk(["#520a1d","#85132d","#ba1e38","#e0384c","#fa6670","#ffa6aa"]);
  const outPink = hex("#361224"), outRed = hex("#380818"), outL = hex("#853f60");

  const cx = 82;
  const rufCol = new Uint32Array(size * size), rufOcc = new Uint8Array(size * size);
  const bagCol = new Uint32Array(size * size), bagOcc = new Uint8Array(size * size);

  function setP(cB, oB, x, y, c, tag = 1) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = tag;
  }

  // Ruffled gathered crown opening above cord
  for (let y = 24; y <= 57; y++) {
    const u = (y - 24) / 33;
    const hw = 30.0 * (1 - u * 0.42);
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx, nx = dx / Math.max(1, hw);
      const ripple = Math.round(Math.sin(nx * 10.5) * (3.2 - u * 2.2));
      const py = y + ripple;
      const pleat = Math.cos(nx * 10.5);
      let lum = 0.62 - nx * 0.20 + pleat * 0.22 - (y < 29 && pleat < -0.2 ? 0.14 : 0);
      setP(rufCol, rufOcc, x, py, pick(pink, lum, x, py, 0.24), 1);
    }
  }

  // Plump round soft pastel-pink cloth pouch belly (y: 54..138)
  for (let y = 54; y <= 138; y++) {
    const u = (y - 54) / 84;
    const hw = Math.sin(Math.pow(u, 0.72) * Math.PI * 0.86) * 44.0 + (1 - u) * 14.5;
    const flatBase = y > 128 ? (y - 128) * 3.0 : 0;
    const rhw = Math.max(10, hw - flatBase);
    for (let x = Math.floor(cx - rhw); x <= Math.ceil(cx + rhw); x++) {
      const dx = x - cx, nx = dx / rhw;
      const fold = Math.sin(nx * 8.6) * Math.max(0, 1 - u * 0.68) * 0.18;
      let lum = 0.62 - nx * 0.24 - u * 0.14 + fold;
      if (Math.hypot((nx + 0.24) * 1.1, (u - 0.34) * 1.4) < 0.34) lum += 0.16;
      setP(bagCol, bagOcc, x, y, pick(pink, lum, x, y, 0.24), 1);
    }
  }

  // Braided crimson-red drawstring cord cinched tightly at neck
  for (let y = 52; y <= 60; y++) {
    for (let x = cx - 21; x <= cx + 21; x++) {
      const twist = Math.sin((x + y * 1.5) * 0.65) * 0.18;
      setP(bagCol, bagOcc, x, y, pick(red, 0.56 - (x - cx) * 0.01 + twist, x, y, 0.2), 2);
    }
  }

  function makeOutlined(cB, oB) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (oB[i]) {
          out[i] = cB[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        } else if (oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size]) {
          const n = oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size];
          out[i] = n === 2 ? outRed : ((oB[i + 1] || oB[i + size]) ? outL : outPink);
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spRuf = makeOutlined(rufCol, rufOcc);
  const spBag = makeOutlined(bagCol, bagOcc);

  function plot(x, y, c) { if (x >= 0 && x < size && y >= 0 && y < size) data[y * size + x] = c; }

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pinch = Math.sin(ph) * 0.08;
    const sway = Math.sin(ph - 0.6) * 5.8;

    for (let y = spBag.y0; y <= spBag.y1; y++) {
      const sr = y * size;
      for (let x = spBag.x0; x <= spBag.x1; x++) { const c = spBag.col[sr + x]; if (c) data[sr + x] = c; }
    }
    // Ruffled crown pinches slightly tight & opens!
    for (let y = spRuf.y0; y <= spRuf.y1; y++) {
      const w = clamp(1 - (y - 24) / 33, 0, 1);
      const sc = 1 + pinch * w;
      const sr = y * size;
      const dStart = Math.max(2, Math.floor(cx + (spRuf.x0 - cx) * sc) - 2);
      const dEnd = Math.min(size - 3, Math.ceil(cx + (spRuf.x1 - cx) * sc) + 2);
      for (let x = dStart; x <= dEnd; x++) {
        const sx = Math.round(cx + (x - cx) / sc);
        if (sx < spRuf.x0 || sx > spRuf.x1) continue;
        const c = spRuf.col[sr + sx];
        if (c) data[sr + x] = c;
      }
    }

    // Swaying looped braided red cords with round tassel beads
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 38; i++) {
        const u = i / 38;
        const sx = Math.round(cx + side * (20 + Math.sin(u * Math.PI * 0.68) * 24.0) + sway * u);
        const sy = Math.round(57 + Math.pow(u, 1.05) * 38.0);
        const tw = ((i % 6) < 3) ? red[4] : red[2];
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 2.4) plot(sx + dx, sy + dy, d > 1.7 ? outRed : (dx + dy < 0 ? tw : red[1]));
        }
      }
      const kx = Math.round(cx + side * 40.5 + sway), ky = 96;
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.1) plot(kx + dx, ky + dy, d > 3.1 ? outRed : pick(red, 0.65 - dx * 0.08 - dy * 0.08, kx + dx, ky + dy, 0.16));
      }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return drawstringpouch_hi;
},
function(){
const hairribbon_hi = (() => {
  // リボン飾り　12fps・48コマ
  const size = 164;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function dither(x, y) { return bayer[y & 3][x & 3] / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.22) {
    const n = ramp.length - 1;
    return ramp[clamp(Math.floor(clamp(v, 0, 1) * n + 0.5 + dither(x, y) * amt), 0, n)];
  }
  const mk = (a) => a.map(hex);

  const satin = mk(["#420718","#700d24","#a11532","#cf2240","#eb445a","#fa7c8a","#ffc0c7","#fff2f4"]);
  const outD = hex("#260a16"), outL = hex("#7d2238");

  const cx = 82, ky = 56;
  const bowCol = new Uint32Array(size * size), bowOcc = new Uint8Array(size * size);
  const tailLCol = new Uint32Array(size * size), tailLOcc = new Uint8Array(size * size);
  const tailRCol = new Uint32Array(size * size), tailROcc = new Uint8Array(size * size);

  function setP(cB, oB, x, y, c) {
    if (x < 3 || x >= size - 3 || y < 3 || y >= size - 3) return;
    const i = y * size + x; cB[i] = c; oB[i] = 1;
  }

  // Two long swallowtail satin tails waving alternately!
  function buildTail(side, cB, oB) {
    for (let j = 0; j < 74; j++) {
      const u = j / 73;
      const tx = cx + side * (9 + u * 21.5);
      const ty = ky + 12 + j;
      const hw = 9.0 + u * 3.6;
      for (let w = -Math.ceil(hw); w <= Math.ceil(hw); w++) {
        if (Math.abs(w) > hw) continue;
        if (j >= 59 && Math.abs(w) < (j - 58) * 0.72) continue;
        let lum = 0.56 - (w / hw) * 0.24 - (side > 0 ? 0.08 : 0);
        if (j < 10) lum -= (10 - j) * 0.04;
        if (side < 0 && w < -2 && w > -6 && j > 16 && j < 48) lum += 0.24;
        setP(cB, oB, Math.round(tx + w), ty, pick(satin, lum, Math.round(tx + w), ty, 0.22));
      }
    }
  }
  buildTail(-1, tailLCol, tailLOcc);
  buildTail(1, tailRCol, tailROcc);

  // Plump puffy symmetrical bow loops with folded inner crease
  for (const side of [-1, 1]) {
    for (let adx = 10; adx <= 56; adx++) {
      const u = (adx - 10) / 46;
      const halfH = 11.5 + Math.sin(Math.pow(u, 0.7) * Math.PI * 0.9) * 21.5;
      for (let dy = -Math.ceil(halfH); dy <= Math.ceil(halfH); dy++) {
        const ny = dy / Math.max(1, halfH);
        const innerFold = Math.exp(-Math.pow((ny + 0.05) / 0.14, 2)) * (u > 0.22 && u < 0.78 ? 1 : 0);
        let lum = 0.58 - ny * 0.26 - (side > 0 ? 0.08 : 0) - innerFold * 0.42;
        if (ny < -0.25 && u > 0.16 && u < 0.85) lum += 0.26 * (1 - Math.abs(ny + 0.55) * 1.4);
        if (u < 0.16) lum -= (0.16 - u) * 1.8;
        setP(bowCol, bowOcc, cx + side * adx, ky + dy, pick(satin, lum, cx + side * adx, ky + dy, 0.22));
      }
    }
  }

  // Cute rounded central satin knot
  for (let dy = -13; dy <= 13; dy++) {
    const hw = 11.5 - Math.abs(dy) * 0.22;
    for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
      let lum = 0.58 - dx * 0.025 - dy * 0.032;
      if (dy < -3 && dx < 2) lum += 0.26;
      if (Math.abs(dx) >= hw - 1.5) lum -= 0.22;
      setP(bowCol, bowOcc, cx + dx, ky + dy, pick(satin, lum, cx + dx, ky + dy, 0.2));
    }
  }

  function makeOutlined(cB, oB) {
    const out = new Uint32Array(size * size);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (oB[i]) {
          out[i] = cB[i];
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        } else if (oB[i - 1] || oB[i + 1] || oB[i - size] || oB[i + size]) {
          const lit = (oB[i + 1] || oB[i + size]) && !(oB[i - 1] && oB[i - size]);
          out[i] = lit ? outL : outD;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    return { col: out, x0, y0, x1, y1 };
  }

  const spTL = makeOutlined(tailLCol, tailLOcc);
  const spTR = makeOutlined(tailRCol, tailROcc);
  const spB = makeOutlined(bowCol, bowOcc);

  return function(frame = 0) {
    data.fill(0);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;

    for (const [sp, pOff] of [[spTL, 0], [spTR, Math.PI]]) {
      for (let y = sp.y0; y <= sp.y1; y++) {
        const u = clamp((y - (ky + 12)) / 74, 0, 1);
        const dx = Math.round(Math.sin(ph + pOff - u * 2.5) * 7.8 * Math.pow(u, 1.25));
        const sr = y * size;
        for (let x = sp.x0; x <= sp.x1; x++) { const c = sp.col[sr + x]; if (c) data[sr + x + dx] = c; }
      }
    }
    for (let y = spB.y0; y <= spB.y1; y++) {
      const sr = y * size;
      for (let x = spB.x0; x <= spB.x1; x++) { const c = spB.col[sr + x]; if (c) data[sr + x] = c; }
    }

    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return hairribbon_hi;
}
]);
