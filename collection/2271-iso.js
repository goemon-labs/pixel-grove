window.pixelBatch("2271-iso",[
function(){
const spdup_iso = (() => {
  // 速度上昇（iso） 12fps・36コマ
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#0e2616", // 1 K crisp dark forest outline
    "#165c2e", // 2 wing deep shadow / extrusion
    "#249442", // 3 wing mid emerald
    "#44ce5c", // 4 wing bright vivid green
    "#94f286", // 5 wing top highlight feather
    "#e0ffce", // 6 crisp glint edge
    "#368018", // 7 arrow edge shade / extrusion
    "#90e230", // 8 arrow vivid lime
    "#d6ff76", // 9 arrow bright peak
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function drawFeather3D(x0, y0, angle, len, wid, cMain, cHi, cSh) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const nx = -sa, ny = ca;
    // Lower extruded thickness edge
    for (let d = 3; d >= 1; d--) {
      for (let i = 0; i <= len; i += 0.6) {
        const u = i / len;
        const hw = wid * Math.sin(Math.pow(u, 0.72) * Math.PI * 0.96);
        if (hw < 0.4) continue;
        for (let s = -hw; s <= hw; s += 0.6) {
          setPx(x0 + ca * i + nx * s + d * 0.5, y0 + sa * i + ny * s + d * 0.9, 2);
        }
      }
    }
    for (let i = 0; i <= len; i += 0.5) {
      const u = i / len;
      const hw = wid * Math.sin(Math.pow(u, 0.72) * Math.PI * 0.96);
      if (hw < 0.4) continue;
      for (let s = -hw; s <= hw; s += 0.5) {
        let c = cMain;
        if (s < -hw * 0.3) c = cHi;
        else if (s > hw * 0.45) c = cSh;
        setPx(x0 + ca * i + nx * s, y0 + sa * i + ny * s, c);
      }
    }
  }

  function drawChevron3D(cx, cy, glow) {
    const cMain = glow > 0.5 ? 9 : 8;
    const cTop = glow > 0.3 ? 6 : 9;
    for (let d = 4; d >= 0; d--) {
      const ox = d * 0.7, oy = d * 0.75;
      for (let dx = -8; dx <= 8; dx++) {
        const topY = Math.round(cy + Math.abs(dx) * 0.85);
        for (let t = 0; t <= 4; t++) {
          let c = d > 0 ? 7 : cMain;
          if (d === 0) {
            if (t === 0) c = cTop;
            else if (t === 4) c = 7;
          }
          setPx(cx + dx + ox, topY + t + oy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const flap = Math.sin(phase) * 0.14;
    const lift = Math.round(Math.sin(phase) * -2.6);
    const rx = 13.0, ry = 53.0 + lift;

    // Layered 3D emerald wing feathers curving back-to-front in 3/4 iso view
    drawFeather3D(rx + 2, ry + 1, -0.02 + flap * 0.55, 23, 3.6, 2, 3, 2);
    drawFeather3D(rx + 1, ry - 2, -0.20 + flap * 0.72, 29, 4.3, 3, 4, 2);
    drawFeather3D(rx,     ry - 4, -0.38 + flap * 0.88, 34, 4.8, 4, 5, 3);
    drawFeather3D(rx - 1, ry - 6, -0.58 + flap * 1.05, 38, 5.4, 4, 5, 3);
    drawFeather3D(rx - 2, ry - 7, -0.78 + flap * 1.15, 27, 4.4, 5, 6, 4);

    // Sculpted 3D rounded shoulder joint
    for (let dy = -7; dy <= 6; dy++) {
      for (let dx = -5; dx <= 8; dx++) {
        if (Math.hypot(dx / 6.8, dy / 6.2) <= 1.0) {
          setPx(rx + dx + 2, ry - 1 + dy, dx + dy < -2 ? 5 : (dy > 2 ? 2 : 4));
        }
      }
    }

    // Thick 3D yellow-green upward chevrons bouncing rhythmically
    const b1 = Math.max(0, Math.sin(phase * 2));
    const b2 = Math.max(0, Math.sin(phase * 2 - 0.85));
    drawChevron3D(57, 48 - Math.round(b1 * 3.8), b1);
    drawChevron3D(57, 32 - Math.round(b2 * 3.8), b2);

    // 1px dark forest outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spdup_iso;
},
function(){
const atkdown_iso = (() => {
  // 攻撃力低下（iso） 12fps・42コマ
  const S = 80;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#18121e", // 1 K deep dark plum-charcoal outline
    "#4c505c", // 2 blade deep dull shadow
    "#767a86", // 3 blade weathered gray
    "#a4a8b4", // 4 blade faded edge
    "#423e48", // 5 dark guard iron
    "#666270", // 6 worn guard bevel
    "#362224", // 7 dark grip
    "#361852", // 8 arrow deep edge shadow / wall
    "#683098", // 9 arrow dark purple mid
    "#9a56ce", // 10 arrow lit upper bevel
    "#c692ec", // 11 dull violet flash
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function drawDownChevron3D(cx, cy, glow) {
    const cMain = glow > 0.6 ? 11 : (glow > 0.25 ? 10 : 9);
    for (let d = 4; d >= 0; d--) {
      const ox = d * 0.7, oy = d * 0.75;
      for (let dx = -9; dx <= 9; dx++) {
        const botY = Math.round(cy - Math.abs(dx) * 0.84);
        for (let t = 0; t <= 4; t++) {
          let c = d > 0 ? 8 : cMain;
          if (d === 0) {
            if (t === 0) c = 8;
            else if (t === 4) c = glow > 0.4 ? 11 : 10;
          }
          setPx(cx + dx + ox, botY - t + oy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const droop = 0.5 + 0.5 * Math.sin(phase - 0.5);
    const ang = -Math.PI / 4 + droop * 0.14;
    const dirX = Math.cos(ang), dirY = Math.sin(ang);
    const prpX = -Math.sin(ang), prpY = Math.cos(ang);
    const ox = 11.5, oy = 61.0;

    // 1. Thick extruded underside of cracked gray straight sword
    for (let d = 3; d >= 1; d--) {
      for (let a = 14; a <= 59; a += 0.5) {
        const hw = a > 46 ? 5.6 * Math.max(0, 1 - (a - 46) / 13.5) : 5.6;
        for (let p = -hw; p <= hw; p += 0.5) {
          if (a > 30 && a < 35 && p > 2.2) continue;
          if (a > 40 && a < 44 && p < -2.6) continue;
          setPx(ox + dirX * a + prpX * p + d * 0.8, oy + dirY * a + prpY * p + d * 0.8, 2);
        }
      }
    }
    for (let a = 14; a <= 59; a += 0.5) {
      const hw = a > 46 ? 5.6 * Math.max(0, 1 - (a - 46) / 13.5) : 5.6;
      for (let p = -hw; p <= hw; p += 0.5) {
        if (a > 30 && a < 35 && p > 2.2) continue;
        if (a > 40 && a < 44 && p < -2.6) continue;
        let c = 3;
        if (Math.abs(p) < 0.85 && a < 45) c = 2;
        else if (p > 0.9) c = 2;
        else if (p < -1.1) c = 4;
        setPx(ox + dirX * a + prpX * p, oy + dirY * a + prpY * p, c);
      }
    }
    // Crisp dark jagged crack across blade face drawn cleanly on top
    for (let p = -4.2; p <= 4.4; p += 0.35) {
      const a = 33.5 + p * 0.75 + Math.sin(p * 1.4) * 1.1;
      setPx(ox + dirX * a + prpX * p, oy + dirY * a + prpY * p, 1);
      setPx(ox + dirX * (a + 0.8) + prpX * p, oy + dirY * (a + 0.8) + prpY * p, 1);
    }
    for (let d = 3; d >= 0; d--) {
      for (let p = -11.0; p <= 11.0; p += 0.5) {
        for (let a = 11; a <= 14.6; a += 0.5) {
          setPx(ox + dirX * a + prpX * p + d * 0.7, oy + dirY * a + prpY * p + d * 0.8,
            d > 0 ? 5 : (p < -3 ? 6 : 5));
        }
      }
    }
    for (let a = 2; a <= 10.6; a += 0.5) {
      for (let p = -2.8; p <= 2.8; p += 0.5) setPx(ox + dirX * a + prpX * p, oy + dirY * a + prpY * p, 7);
    }
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.hypot(dx, dy) <= 3.6) setPx(ox + dx, oy + dy, dx + dy < 0 ? 6 : 5);
      }
    }

    // 2. Two thick 3D purple downward arrows sinking heavily
    const sinkTop = Math.max(0, Math.sin(phase));
    const sinkBot = Math.max(0, Math.sin(phase - 0.9));
    drawDownChevron3D(57, 34 + Math.round(sinkTop * 4.2), sinkTop);
    drawDownChevron3D(57, 51 + Math.round(sinkBot * 4.2), sinkBot);

    // 1px dark plum-charcoal outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return atkdown_iso;
},
function(){
const defdown_iso = (() => {
  // 防御力低下（iso） 12fps・42コマ
  const S = 80;
  const N = 42;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#121024", // 1 K crisp dark slate-plum outline
    "#202a4a", // 2 rim deep shadow
    "#38466c", // 3 worn dull rim
    "#5e6e94", // 4 worn steel top bevel
    "#162244", // 5 shield dark navy shadow
    "#263868", // 6 muted dark blue face
    "#3c5286", // 7 faded blue left sheen
    "#763eb2", // 8 eerie crack dim glow
    "#a86ce0", // 9 crack faint highlight
    "#3e1a5e", // 10 arrow deep shadow / wall
    "#7a38b0", // 11 arrow purple body
    "#b06ce4", // 12 arrow bright edge
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function shieldHalfWidth(v) {
    if (v < 0 || v > 1) return -1;
    if (v < 0.08) return 13.0 + v * 48;
    if (v < 0.42) return 16.8;
    const t = (v - 0.42) / 0.58;
    return 16.8 * Math.pow(Math.max(0, 1 - t), 0.72);
  }

  function isChipped(lx, v) {
    if (lx > 7.5 && lx < 16.5 && v > 0.04 && v < 0.25 && Math.hypot(lx - 15.2, (v - 0.14) * 42) < 7.0) return true;
    if (lx < -10.5 && v > 0.52 && v < 0.64) return true;
    return false;
  }

  function drawDownChevron3D(cx, cy, lit) {
    const cMain = lit ? 12 : 11;
    for (let d = 4; d >= 0; d--) {
      const ox = d * 0.7, oy = d * 0.75;
      for (let dx = -8; dx <= 8; dx++) {
        const botY = Math.round(cy - Math.abs(dx) * 0.85);
        for (let t = 0; t <= 4; t++) {
          let c = d > 0 ? 10 : cMain;
          if (d === 0) {
            if (t === 0) c = 10;
            else if (t === 4 && lit) c = 12;
          }
          setPx(cx + dx + ox, botY - t + oy, c);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const sx = 28.0;
    const topY = 14;
    const shH = 51;
    const crackGlow = 0.5 + 0.5 * Math.sin(phase * 2);

    // 1. Extruded chipped 3D shield rim wall
    for (let d = 6; d >= 1; d--) {
      for (let y = topY; y <= topY + shH; y++) {
        const v = (y - topY) / shH;
        const hw = shieldHalfWidth(v);
        if (hw < 0.3) continue;
        for (let lx = Math.ceil(-hw); lx <= Math.floor(hw); lx++) {
          if (isChipped(lx, v)) continue;
          setPx(sx + lx * 0.90 + d * 0.95, y + lx * 0.16 + d * 0.48, d > 2 ? 2 : 3);
        }
      }
    }

    // 2. Front chipped dark-blue heraldic shield face
    for (let y = topY; y <= topY + shH; y++) {
      const v = (y - topY) / shH;
      const hw = shieldHalfWidth(v);
      if (hw < 0.3) continue;
      for (let lx = Math.ceil(-hw); lx <= Math.floor(hw); lx++) {
        if (isChipped(lx, v)) continue;
        const ad = Math.abs(lx);
        const rim = ad > hw - 3.6 || v < 0.085 || v > 0.90;
        let c;
        if (rim) c = (lx < 0 && v < 0.6) ? 4 : (lx > hw * 0.3 || v > 0.6 ? 2 : 3);
        else c = lx < 0 ? (lx > -2.8 ? 7 : 6) : 5;
        setPx(sx + lx * 0.90, y + lx * 0.16, c);
      }
    }

    // Glowing diagonal violet crack etched across shield face
    const crackPts = [
      [8, 12], [6, 16], [4, 19], [5, 24], [2, 27], [1, 32], [-2, 36], [-4, 39],
    ];
    for (let i = 0; i < crackPts.length - 1; i++) {
      const [x0, y0] = crackPts[i], [x1, y1] = crackPts[i + 1];
      for (let s = 0; s <= 8; s++) {
        const lx = x0 + ((x1 - x0) * s) / 8;
        const ly = topY + y0 + ((y1 - y0) * s) / 8;
        const px = sx + lx * 0.90, py = ly + lx * 0.16;
        setPx(px, py, crackGlow > 0.62 ? 9 : 1);
        setPx(px + 1, py, crackGlow > 0.35 ? 8 : 1);
        setPx(px - 1, py, 1);
      }
    }

    // 3. Thick 3D purple downward arrows sinking & blinking dimly
    const sink1 = Math.max(0, Math.sin(phase));
    const sink2 = Math.max(0, Math.sin(phase - 0.85));
    drawDownChevron3D(58, 33 + Math.round(sink1 * 3.8), sink1 > 0.55);
    drawDownChevron3D(58, 49 + Math.round(sink2 * 3.8), sink2 > 0.55);

    // 1px dark slate-plum outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return defdown_iso;
},
function(){
const burnstatus_iso = (() => {
  // 燃焼状態（iso） 12fps・36コマ
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#300c10", // 1 K crisp deep crimson-black outline
    "#881218", // 2 deep crimson edge
    "#ce241a", // 3 bold crimson outer flame
    "#f46616", // 4 vivid fiery orange
    "#ffb224", // 5 bright amber-gold
    "#ffe868", // 6 pale lemon core
    "#ffffee", // 7 pulsing pure white heart
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setMax(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) {
      const i = yi * S + xi;
      if (c > grid[i]) grid[i] = c;
    }
  }
  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function drawLobe(bx, by, h, bw, sway, ph, boost) {
    for (let j = 0; j <= h; j++) {
      const v = j / h;
      const y = by - j;
      const cx = bx + Math.sin(v * 4.8 - ph * 2) * sway * Math.pow(v, 0.9);
      const hw = bw * Math.sin(Math.pow(1 - v, 0.65) * Math.PI * 0.56);
      if (hw < 0.35) continue;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const dn = (x - cx) / Math.max(0.5, hw);
        const heat = (1 - Math.abs(dn) * 0.85) * (1 - v * 0.65) + boost - dn * 0.08;
        let c = 2;
        if (heat > 0.78) c = 6;
        else if (heat > 0.56) c = 5;
        else if (heat > 0.34) c = 4;
        else if (heat > 0.14) c = 3;
        setMax(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 39.5;
    const by = 52.5;

    // 1. Isometric glowing ember base shadow ring grounding the flame in 3D space
    for (let dy = -9; dy <= 10; dy++) {
      for (let dx = -22; dx <= 22; dx++) {
        const d = Math.hypot(dx / 21.5, dy / 9.2);
        if (d > 1.0) continue;
        setMax(cx + dx, by + 10 + dy, d < 0.45 ? 5 : (d < 0.72 ? 4 : (d < 0.88 ? 3 : 2)));
      }
    }

    // 2. Plump volumetric 3D flame bowl body
    for (let dy = -15; dy <= 15; dy++) {
      for (let dx = -20; dx <= 20; dx++) {
        const nx = dx / 19.5, ny = dy / 14.5;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;
        const lit = (1 - d * 0.92) - nx * 0.12 - ny * 0.06;
        let c = 3;
        if (lit > 0.62) c = 6;
        else if (lit > 0.40) c = 5;
        else if (lit > 0.18) c = 4;
        else if (ny > 0.45 || nx > 0.45) c = 2;
        setMax(cx + dx, by + dy, c);
      }
    }

    // 3. Back + front swaying flame lobes wrapping in depth around core
    const swayM = Math.sin(phase * 2) * 4.4;
    const swayL = -2.8 + Math.cos(phase * 2 + 0.7) * 2.8;
    const swayR = 2.8 - Math.sin(phase * 2 + 0.4) * 2.8;

    drawLobe(cx - 12, by - 3, 25 + Math.sin(phase * 3) * 3.0, 8.6, swayL, phase + 0.6, 0.02);
    drawLobe(cx + 12, by - 3, 24 + Math.cos(phase * 3) * 3.0, 8.6, swayR, phase + 1.5, 0.02);
    drawLobe(cx,      by - 1, 38 + Math.sin(phase * 2) * 3.2, 12.2, swayM, phase, 0.18);

    // 4. Strongly pulsing white-hot inner core
    const pulse = 0.5 + 0.5 * Math.cos(phase * 3);
    const coreR = 6.2 + pulse * 2.8;
    for (let dy = -Math.ceil(coreR + 1); dy <= Math.ceil(coreR + 1); dy++) {
      for (let dx = -Math.ceil(coreR); dx <= Math.ceil(coreR); dx++) {
        const d = Math.hypot(dx, dy * 0.82);
        if (d <= coreR * 0.68) setMax(cx + dx, by + 2 + dy, 7);
        else if (d <= coreR) setMax(cx + dx, by + 2 + dy, 6);
      }
    }

    // 5. Two small dancing embers rising upward
    for (let i = 0; i < 2; i++) {
      const u = (t / N + i * 0.5) % 1;
      const ex = cx + (i === 0 ? -14 : 14) + Math.sin(u * TAU * 2) * 3.0;
      const ey = 28 - u * 18;
      setPx(ex, ey, 7);
      setPx(ex - 1, ey, 5); setPx(ex + 1, ey, 5);
      setPx(ex, ey - 1, 5); setPx(ex, ey + 1, 4);
      if (u < 0.65) setPx(ex, ey + 2, 3);
    }

    // 1px crimson-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return burnstatus_iso;
},
function(){
const freezestatus_iso = (() => {
  // 凍結状態（iso） 12fps・36コマ
  const S = 80;
  const N = 36;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#10244a", // 1 K crisp deep frost-navy outline
    "#1c5cb2", // 2 deep sapphire ice shadow
    "#3698e8", // 3 crisp sky-ice blue
    "#7ad4fc", // 4 pale glacial cyan
    "#cef4ff", // 5 bright frost rim
    "#ffffff", // 6 pure white frost pattern / chill specks
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function hexDist(dx, dy) {
    const ax = Math.abs(dx), ay = Math.abs(dy);
    return Math.max(ax, ax * 0.5 + ay * 0.866025);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const shiver = (t % 4 === 0 || t % 4 === 2) ? 0 : (t % 4 === 1 ? -1 : 1);
    const cx = 39.5 + shiver;
    const cy = 38.5;

    // 1. Thick extruded 3D hexagonal ice prism crystal body
    for (let d = 5; d >= 1; d--) {
      const ox = d * 0.9, oy = d * 0.6;
      for (let y = 7; y <= 71; y++) {
        for (let x = 12; x <= 68; x++) {
          const dx = x - cx - ox, dy = y - cy - oy;
          const dPrism = Math.max(Math.abs(dx) / 20.5, (Math.abs(dx) * 0.65 + Math.abs(dy) * 0.50) / 22.0);
          if (dPrism <= 1.0) setPx(x, y, d > 2 ? 2 : 3);
        }
      }
    }

    // 2. Faceted crystalline front body
    for (let y = 7; y <= 70; y++) {
      for (let x = 11; x <= 67; x++) {
        const dx = x - cx, dy = y - cy;
        const dPrism = Math.max(Math.abs(dx) / 20.5, (Math.abs(dx) * 0.65 + Math.abs(dy) * 0.50) / 22.0);
        if (dPrism > 1.0) continue;
        const ang = Math.atan2(dy, dx);
        const facet = Math.floor(((ang + Math.PI) / TAU) * 6) % 2;
        const edge = dPrism > 0.84;
        let c = 3;
        if (edge) c = (dx < 0 && dy < 0) ? 5 : (dx > 0 && dy > 0 ? 2 : 4);
        else if (dx < 0 && dy < 0) c = facet ? 5 : 4;
        else if (dx > 0 && dy > 0) c = facet ? 2 : 3;
        else c = facet ? 4 : 3;
        // Sharp internal crystal facet ridge lines radiating to corners
        if (Math.abs(dx) < 0.8 || Math.abs(Math.abs(dx) * 0.55 - Math.abs(dy)) < 0.7) {
          c = (dx <= 0 && dy <= 0) ? 6 : 4;
        }
        setPx(x, y, c);
      }
    }

    // 3. Crisp white hexagonal snowflake pattern engraved inside
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + (k * TAU) / 6;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let r = 0; r <= 14; r += 0.5) {
        const px = cx + ca * r, py = cy + sa * r;
        setPx(px, py, 6);
        if (r === 7 || r === 10.5) {
          for (const sgn of [-1, 1]) {
            const ba = a + sgn * 0.82;
            for (let b = 1; b <= 4.0; b += 0.5) setPx(px + Math.cos(ba) * b, py + Math.sin(ba) * b, 6);
          }
        }
      }
    }
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (hexDist(dx, dy) <= 2.4) setPx(cx + dx, cy + dy, 6);
      }
    }

    // 4. Tiny white chill motes spilling off the crystal edges
    const chill = [
      { ox: -24, y0: 22, off: 0.05 },
      { ox: 25,  y0: 26, off: 0.35 },
      { ox: -19, y0: 46, off: 0.62 },
      { ox: 21,  y0: 44, off: 0.82 },
      { ox: -8,  y0: 55, off: 0.22 },
      { ox: 10,  y0: 57, off: 0.50 },
    ];
    for (const m of chill) {
      const u = (t / N + m.off) % 1;
      const mx = 39.5 + m.ox + Math.sin(u * TAU) * 1.6;
      const my = m.y0 + u * 13.0;
      if (my > 72) continue;
      if (u < 0.72) {
        setPx(mx, my, 6);
        if (u < 0.45) {
          setPx(mx - 1, my, 5); setPx(mx + 1, my, 5);
          setPx(mx, my - 1, 5); setPx(mx, my + 1, 5);
        }
      }
    }

    // 1px deep frost-navy outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return freezestatus_iso;
},
function(){
const bleedstatus_iso = (() => {
  // 出血状態（iso） 12fps・42コマ
  const S = 80;
  const N = 42;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#2a080e", // 1 K crisp near-black crimson outline
    "#740c18", // 2 deep blood shadow / extrusion
    "#b81420", // 3 rich crimson mid
    "#ea3034", // 4 vivid bright red
    "#ff847e", // 5 bright slash glint
    "#ffe0da", // 6 crisp specular droplet highlight
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function drawDrop(cx, cy, r, stretch) {
    const topY = cy - r * (1.2 + stretch * 1.1);
    const botY = cy + r;
    const h = Math.max(1, botY - topY);
    for (let y = Math.floor(topY); y <= Math.ceil(botY); y++) {
      const ny = (y - topY) / h;
      const hw = ny < 0.65
        ? r * Math.pow(ny / 0.65, 0.9)
        : r * Math.sqrt(Math.max(0, 1 - Math.pow((ny - 0.65) / 0.36, 2)));
      if (hw < 0.3) continue;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const nx = (x - cx) / Math.max(1, hw);
        let c = 3;
        if (nx > 0.35 || ny > 0.85) c = 2;
        else if (nx > -0.62 && nx < -0.18 && ny > 0.45 && ny < 0.72) c = 6;
        else if (nx < 0 && ny < 0.75) c = 4;
        setPx(x, y, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    // 1. Thick extruded 3D diagonal red slash gash tilted in iso plane
    const flash = t >= 4 && t < 14 ? Math.sin(((t - 4) / 10) * Math.PI) : 0;
    const x0 = 12, y0 = 36;
    const x1 = 66, y1 = 15;
    const len = Math.hypot(x1 - x0, y1 - y0);
    const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;

    // 3D depth lip beneath slash
    for (let dep = 4; dep >= 1; dep--) {
      for (let s = 0; s <= len * 2; s++) {
        const u = s / (len * 2);
        const px = x0 + (x1 - x0) * u + dep * 0.6;
        const py = y0 + (y1 - y0) * u + dep * 0.9;
        const hw = 5.4 * Math.sin(u * Math.PI);
        if (hw < 0.35) continue;
        for (let d = -hw; d <= hw; d += 0.6) setPx(px + nx * d, py + ny * d, 2);
      }
    }
    // Front razor slash face
    for (let s = 0; s <= len * 2; s++) {
      const u = s / (len * 2);
      const px = x0 + (x1 - x0) * u;
      const py = y0 + (y1 - y0) * u;
      const hw = 5.4 * Math.sin(u * Math.PI);
      if (hw < 0.35) continue;
      for (let d = -hw; d <= hw; d += 0.5) {
        let c = 3;
        const dn = Math.abs(d) / hw;
        if (dn < 0.28) c = flash > 0.4 ? 6 : 2;
        else if (dn < 0.56) c = flash > 0.3 ? 5 : 4;
        else if (d > 0) c = 2;
        setPx(px + nx * d, py + ny * d, c);
      }
    }

    // 2. Three plump 3D crimson droplets stretching and falling sequentially underneath
    const drops = [
      { bx: 24, by: 36, r: 5.4, off: 0.00 },
      { bx: 40, by: 30, r: 6.2, off: 0.33 },
      { bx: 55, by: 24, r: 5.0, off: 0.66 },
    ];
    for (const dr of drops) {
      const u = (t / N + dr.off) % 1;
      if (u < 0.42) {
        const p = u / 0.42;
        const stretch = p * 1.1;
        const dy = p * 5.2;
        drawDrop(dr.bx, dr.by + 6 + dy, dr.r * (0.85 + 0.15 * p), stretch);
        for (let ty = dr.by; ty <= dr.by + 5 + dy; ty++) setPx(dr.bx, ty, 3);
      } else {
        const p = (u - 0.42) / 0.58;
        const dy = 11.0 + p * p * 26.0;
        const scale = p > 0.78 ? (1 - (p - 0.78) / 0.22) : 1.0;
        if (dr.by + dy < 69 && scale > 0.35) {
          drawDrop(dr.bx, dr.by + dy, dr.r * scale, 0.35);
        }
      }
    }

    // 3. Tiny crisp puddle splash ring right below center falling drop
    const pU = ((t / N + 0.33) % 1);
    if (pU > 0.75) {
      const ru = (pU - 0.75) / 0.25;
      const rx = 5 + ru * 10, ry = rx * 0.42;
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2;
        setPx(40 + Math.cos(a) * rx, 66 + Math.sin(a) * ry, ru < 0.5 ? 4 : 3);
      }
    }

    // 1px deep crimson-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bleedstatus_iso;
},
function(){
const cursestatus_iso = (() => {
  // 呪い状態（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#140a1a", // 1 K near-black outline
    "#30164a", // 2 deep plum outer eye
    "#5c2a86", // 3 mystic dark violet iris shade
    "#984cc6", // 4 vivid amethyst iris
    "#e098f8", // 5 bright pale violet sclera/glint
    "#fff2ff", // 6 crisp eye glint
    "#761420", // 7 slip edge shadow
    "#c2262e", // 8 crimson talisman paper
    "#f4705c", // 9 glowing slip highlight
    "#ffe2b2", // 10 cream decorative border motif
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function drawTalisman3D(cx, cy, lit) {
    // 3D extruded crimson charm slip with decorative cream diamond frame (no text!)
    for (let d = 2; d >= 1; d--) {
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -4; dx <= 4; dx++) setPx(cx + dx + d, cy + dy + d * 0.6, 7);
      }
    }
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        let c = lit ? 9 : 8;
        if (dx === 4 || dy === 7) c = 7;
        if (Math.abs(dx) === 2 && Math.abs(dy) <= 5) c = 10;
        if (Math.abs(dy) === 5 && Math.abs(dx) <= 2) c = 10;
        if (Math.abs(dx) + Math.abs(dy) === 2) c = 10;
        if (dx === 0 && dy === 0) c = 7;
        setPx(cx + dx, cy + dy, c);
      }
    }
    for (let dy = -8; dy <= 8; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.abs(dx) === 5 && Math.abs(dy) === 8) continue;
        if (Math.abs(dx) === 5 || Math.abs(dy) === 8) setPx(cx + dx, cy + dy, 1);
      }
    }
  }

  function drawCurseEye3D(cx, cy, openFrac) {
    const halfH = 22.0;
    const maxW = 14.5 * openFrac;
    // Deep extruded rear eye rim
    for (let d = 4; d >= 1; d--) {
      for (let dy = -Math.ceil(halfH); dy <= Math.ceil(halfH); dy++) {
        const v = Math.abs(dy) / halfH;
        const hw = maxW * Math.pow(Math.max(0, 1 - v * v), 0.72);
        if (hw < 0.35) continue;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          setPx(cx + dx + d * 0.85, cy + dy + d * 0.45, 2);
        }
      }
    }
    for (let dy = -Math.ceil(halfH); dy <= Math.ceil(halfH); dy++) {
      const v = Math.abs(dy) / halfH;
      const hw = maxW * Math.pow(Math.max(0, 1 - v * v), 0.72);
      if (hw < 0.35) continue;
      for (let dx = -Math.ceil(hw + 1); dx <= Math.ceil(hw + 1); dx++) {
        const ad = Math.abs(dx);
        if (ad > hw + 0.9) continue;
        if (ad > hw) { setPx(cx + dx, cy + dy, 2); continue; }
        const dIris = Math.hypot(dx / Math.max(2, maxW * 0.76), dy / 11.8);
        let c = 5;
        if (dIris < 0.98) {
          if (Math.abs(dx) < Math.max(1.1, 2.4 * openFrac * (1 - Math.abs(dy) / 10.6)) && Math.abs(dy) < 10.6) c = 1;
          else if (dIris > 0.74) c = 3;
          else c = 4;
        } else {
          c = Math.abs(dx) > hw - 2.0 ? 2 : 5;
        }
        if (dx === -2 && dy === -4) c = 6;
        if (dx === -3 && dy === -3) c = 6;
        setPx(cx + dx, cy + dy, c);
      }
    }
    for (let k = -1; k <= 1; k++) {
      setPx(cx + k * 5, cy - 22 - (k === 0 ? 1 : 0), 2);
      setPx(cx + k * 5, cy + 22 + (k === 0 ? 1 : 0), 2);
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 39.5;
    const cy = 39.5;
    const open = 0.76 + 0.24 * Math.cos(phase);

    // 2:1 isometric orbit of 3 crimson talisman slips
    const slips = [];
    for (let i = 0; i < 3; i++) {
      const ang = phase + (i * TAU) / 3 - 0.08;
      slips.push({
        x: cx + Math.cos(ang) * 24.5,
        y: cy + Math.sin(ang) * 14.5 + 3.0,
        z: Math.sin(ang),
        lit: Math.sin(phase * 3 + i * 2.1) > 0.35,
      });
    }

    for (const s of slips) if (s.z < 0) drawTalisman3D(s.x, s.y, s.lit);
    drawCurseEye3D(cx, cy, open);
    for (const s of slips) if (s.z >= 0) drawTalisman3D(s.x, s.y, s.lit);

    // 1px near-black outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cursestatus_iso;
},
function(){
const toxicstatus_iso = (() => {
  // 猛毒状態（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#161024", // 1 K deep dark-purple/green outline
    "#125c22", // 2 bubble deep toxic shade
    "#2aa434", // 3 bubble vivid green
    "#76e448", // 4 bubble bright lime highlight
    "#d6ffa4", // 5 pale lime rim sheen
    "#ffffff", // 6 pure white gloss dot / pop ring
    "#481c80", // 7 wisp deep violet edge
    "#8a3ed4", // 8 wisp vivid purple
    "#ce86f8", // 9 wisp pale lavender highlight
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function drawBubble(cx, cy, r, popU) {
    if (popU > 0.0) {
      const br = r * (1.0 + popU * 0.40);
      for (let i = 0; i < 40; i++) {
        if (i % 3 === 0 && popU > 0.4) continue;
        const a = (i / 40) * TAU;
        setPx(cx + Math.cos(a) * br, cy + Math.sin(a) * br, popU < 0.5 ? 6 : 5);
      }
      return;
    }
    const ri = Math.ceil(r + 1);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.85 || d <= r - 0.1) continue;
        const ix = Math.round(cx + dx), iy = Math.round(cy + dy);
        if (ix >= 3 && ix < S - 3 && iy >= 3 && iy < S - 3 && grid[iy * S + ix] >= 3) {
          grid[iy * S + ix] = 1;
        }
      }
    }
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const nx = dx / r, ny = dy / r;
        const lit = -(nx * 0.5 + ny * 0.7);
        let c = 3;
        if (lit < -0.35 || d > r - 1.2) c = 2;
        else if (lit > 0.3) c = 4;
        if (Math.hypot(nx + 0.36, ny + 0.38) < 0.28) c = 6;
        else if (Math.hypot(nx + 0.28, ny + 0.28) < 0.46) c = 5;
        setPx(cx + dx, cy + dy, c);
      }
    }
  }

  function drawWisp(baseX, phase, amp, offY) {
    for (let j = 0; j <= 42; j++) {
      const u = j / 42;
      const y = offY - j;
      if (y < 7) continue;
      const x = baseX + Math.sin(u * TAU * 1.4 - phase * 2) * amp;
      const r = (1 - u * 0.55) * 2.4 + 0.6;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) setPx(x + dx, y + dy, d < r * 0.45 ? 9 : (d < r * 0.8 ? 8 : 7));
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    // 1. Isometric toxic puddle base grounding the cluster
    for (let dy = -9; dy <= 10; dy++) {
      for (let dx = -24; dx <= 24; dx++) {
        const d = Math.hypot(dx / 23.5, dy / 9.5);
        if (d <= 1.0) setPx(39.5 + dx, 58 + dy, d < 0.5 ? 3 : 2);
      }
    }

    // 2. Two sinuous rising purple toxin swirl wisps behind & weaving around bubbles
    drawWisp(28, phase, 5.5, 50);
    drawWisp(51, phase + 1.8, -5.2, 48);

    // 3. Alternating large & small glossy 3D toxic green bubbles popping white
    const uBig = (t / N) % 1;
    const uSml = (t / N + 0.5) % 1;
    const bigPop = uBig > 0.80 ? (uBig - 0.80) / 0.20 : 0;
    const bigR = uBig <= 0.80 ? 11.2 + Math.sin((uBig / 0.80) * Math.PI * 0.85) * 5.0 : 15.2;
    const smlPop = uSml > 0.80 ? (uSml - 0.80) / 0.20 : 0;
    const smlR = uSml <= 0.80 ? 7.8 + Math.sin((uSml / 0.80) * Math.PI * 0.85) * 4.0 : 10.8;

    drawBubble(30.5, 49.0, bigR, bigPop);
    drawBubble(50.5, 42.5, smlR, smlPop);
    drawBubble(42.0, 59.0, 4.8 + Math.sin(phase * 2) * 0.8, 0);

    // 1px deep outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toxicstatus_iso;
},
function(){
const invincible_iso = (() => {
  // 無敵状態（iso） 12fps・48コマ
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#1c162e", // 1 K crisp dark indigo outline
    "#203060", // 2 recessed dark blue
    "#365298", // 3 bright inner face
    "#6c94d6", // 4 inner bevel highlight
    "#f44848", // 5 red
    "#ff9a30", // 6 orange
    "#ffe23e", // 7 yellow
    "#48e26c", // 8 green
    "#44daf8", // 9 cyan
    "#4e7aff", // 10 blue
    "#bc60fa", // 11 violet
    "#a46010", // 12 star bronze shadow
    "#e8ae22", // 13 star rich gold
    "#ffe04a", // 14 star bright lemon
    "#ffffe8", // 15 star dazzling white specular
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) grid[yi * S + xi] = c;
  }

  function insidePoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);

    const cx = 39.5;
    const cy = 41.5;
    const rx = 29.5;
    const ry = 18.2;
    const squash = ry / rx;
    const depth = 9;

    // 1. Extruded rainbow-banded cylindrical shield edge wall
    for (let z = depth; z >= 1; z--) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const d = Math.hypot(dx / rx, dy / ry);
          if (d > 1.0 || d < 0.85 || dy < -1) continue;
          const ang = (Math.atan2(dy / ry, dx / rx) - phase + TAU * 2) % TAU;
          const band = Math.floor((ang / TAU) * 7) % 7;
          setPx(cx + dx, cy + z + dy, z > depth - 3 ? 2 : 5 + band);
        }
      }
    }

    // 2. Sculpted round iso shield top with smoothly circling 7-color rainbow rim
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0) continue;
        let c = 2;
        if (d > 0.78) {
          const ang = (Math.atan2(dy / ry, dx / rx) - phase + TAU * 2) % TAU;
          const band = Math.floor((ang / TAU) * 7) % 7;
          c = 5 + band;
        } else if (d > 0.72) {
          c = 1;
        } else if (d > 0.65) {
          c = -(dx + dy) > 0 ? 4 : 2;
        } else {
          c = d < 0.38 ? 3 : 2;
        }
        setPx(cx + dx, cy + dy, c);
      }
    }

    // Racing white glint on rainbow edge
    const gx = Math.round(cx + Math.cos(phase) * (rx * 0.89));
    const gy = Math.round(cy + Math.sin(phase) * (ry * 0.89));
    setPx(gx, gy, 15);
    setPx(gx - 1, gy, 15);
    setPx(gx, gy - 1, 15);

    // 3. Thick extruded 3D faceted golden 5-point star slowly rotating above center
    const loopRot = (t / N) * (TAU / 5);
    const outerR = 17.5;
    const innerR = 7.8;
    const scy = cy - 4.0;
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = loopRot - Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 === 0 ? outerR : innerR;
      pts.push([cx + Math.cos(a) * r, scy + Math.sin(a) * r * squash]);
    }

    for (let z = 4; z >= 1; z--) {
      for (let y = 18; y <= 60; y++) {
        for (let x = 18; x <= 62; x++) {
          if (insidePoly(x, y - z, pts)) setPx(x, y, z > 2 ? 1 : 12);
        }
      }
    }
    for (let y = 16; y <= 58; y++) {
      for (let x = 18; x <= 62; x++) {
        if (insidePoly(x, y, pts)) continue;
        if (insidePoly(x - 1, y, pts) || insidePoly(x + 1, y, pts) ||
            insidePoly(x, y - 1, pts) || insidePoly(x, y + 1, pts)) setPx(x, y, 1);
      }
    }
    for (let y = 16; y <= 58; y++) {
      for (let x = 18; x <= 62; x++) {
        if (!insidePoly(x, y, pts)) continue;
        const dx = x - cx, dy = (y - scy) / squash;
        const relA = Math.atan2(dy, dx) - loopRot + Math.PI / 2;
        const normA = ((relA % TAU) + TAU) % TAU;
        const wedge = Math.floor((normA / TAU) * 10);
        const lit = (wedge % 2 === 0 ? 0.25 : -0.25) - (dx * 0.35 + dy * 0.55) / outerR;
        const d = Math.hypot(dx, dy);
        let c = 13;
        if (d < 5.0) c = 15;
        else if (lit > 0.25) c = 14;
        else if (lit < -0.28) c = 12;
        setPx(x, y, c);
      }
    }

    // 1px dark indigo outline
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (grid[i]) continue;
        if (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S]) out[i] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return invincible_iso;
},
function(){
const invisiblestatus_iso = (() => {
  // 透明化状態（iso） 12fps・48コマ（alpha 0/255のみ・市松ディザーで透け表現）
  const S = 80;
  const N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);

  const HEX = [
    "#000000", // 0 empty
    "#14305c", // 1 K deep navy outline around dashed border
    "#3080d6", // 2 cyan-blue dashed edge shadow
    "#60c2f8", // 3 crisp light-blue dashed outline
    "#baeaff", // 4 pale icy blue silhouette dither
    "#eefaff", // 5 pure frost highlight dither
  ];
  const pal32 = new Uint32Array(HEX.length);
  for (let i = 1; i < HEX.length; i++) {
    const n = parseInt(HEX[i].slice(1), 16);
    pal32[i] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const mask = new Uint8Array(S * S);

  function inSilhouette(x, y) {
    // 3/4 isometric slight offset humanoid figure (head + beveled shoulders/torso + staggered legs)
    const cx = 38.5;
    if (Math.hypot(x - (cx - 0.5), y - 21.0) <= 9.4) return true;
    if (y >= 31 && y <= 52) {
      const u = (y - 31) / 21;
      const hw = u < 0.35 ? 12.2 + (u / 0.35) * 5.2 : 17.4 - ((u - 0.35) / 0.65) * 4.8;
      if (Math.abs(x - (cx + u * 0.5)) <= hw) return true;
    }
    if (y >= 52 && y <= 65) {
      // Staggered iso legs (back leg slightly higher)
      if (x >= 26 && x <= 35 && y <= 63) return true;
      if (x >= 41 && x <= 51 && y <= 65) return true;
    }
    return false;
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const phase = (t / N) * TAU;
    grid.fill(0);
    mask.fill(0);

    const fade = 0.5 - 0.5 * Math.cos(phase);

    // 3D iso extruded depth shadow behind translucent figure (slight offset back-right)
    const depthMask = new Uint8Array(S * S);
    for (let y = 9; y < S - 9; y++) {
      for (let x = 14; x < S - 14; x++) {
        if (inSilhouette(x, y)) mask[y * S + x] = 1;
        if (inSilhouette(x - 4, y - 2)) depthMask[y * S + x] = 1;
      }
    }

    // 1. Dithered translucent-look interior (strictly alpha 0 or 255!)
    for (let y = 9; y < S - 9; y++) {
      for (let x = 14; x < S - 14; x++) {
        const idx = y * S + x;
        if (!mask[idx] && !depthMask[idx]) continue;
        const bayer = ((x & 1) * 2 + (y & 1)) * 0.25 + (((x >> 1) & 1) + ((y >> 1) & 1) * 2) * 0.0625;
        const keep = fade < 0.72 ? (bayer >= fade * 0.92) : (bayer > 0.72);
        if (!keep) continue;
        if (mask[idx]) {
          const lit = -((x - 38.5) * 0.5 + (y - 35) * 0.5) / 24;
          grid[idx] = lit > 0.3 ? 5 : (lit < -0.25 ? 3 : 4);
        } else if ((x + y) % 2 === 0) {
          grid[idx] = 3; // sparser side extrusion fade
        }
      }
    }

    // 2. Flowing dashed sky-blue outline marching around the iso silhouette
    const march = Math.floor(t / 2);
    for (let y = 8; y < S - 8; y++) {
      for (let x = 13; x < S - 13; x++) {
        const idx = y * S + x;
        if (mask[idx]) continue;
        const touch = mask[idx - 1] || mask[idx + 1] || mask[idx - S] || mask[idx + S];
        if (!touch) continue;
        if (Math.floor((x + y + march) / 3.8) % 2 === 0) continue;
        const isLight = y < 40 && x < 44;
        grid[idx] = isLight ? 3 : 2;
      }
    }

    // 3. Crisp 1px deep navy edge around dashed border segments only
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0 || mask[idx]) continue;
        if (grid[idx - 1] === 2 || grid[idx - 1] === 3 ||
            grid[idx + 1] === 2 || grid[idx + 1] === 3 ||
            grid[idx - S] === 2 || grid[idx - S] === 3 ||
            grid[idx + S] === 2 || grid[idx + S] === 3) out[idx] = 1;
      }
    }
    data.fill(0);
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      if (c) data[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return invisiblestatus_iso;
}
]);
