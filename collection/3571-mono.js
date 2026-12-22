window.pixelBatch("3571-mono",[
function(){
const tropical_water_villa_mono = (() => {
  // 南国の水上バンガロー 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function disc(cx, cy, rx, ry, fn) {
    const y0 = Math.floor(-ry), y1 = Math.ceil(ry);
    const x0 = Math.floor(-rx), x1 = Math.ceil(rx);
    for (let dy = y0; dy <= y1; dy++) {
      for (let dx = x0; dx <= x1; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const r = fn(dx, dy, d);
          if (r) setPx(cx + dx, cy + dy, r[0], r[1]);
        }
      }
    }
  }

  // Lagoon base patch (part 1)
  disc(78, 114, 57, 15.2, (dx, dy, d) => {
    const px = 78 + dx, py = 114 + dy;
    let dens = dy < -2 ? 2.0 : 5.4;
    if (d > 0.88) dens = 10.6;
    if (Math.abs(py % 5) === 0 && d < 0.82) dens = 1.0;
    return [bd(px, py, dens), 1];
  });
  // Wooden stilt pilings (part 2)
  for (const px of [36, 61, 91, 116]) {
    for (let y = 91; y <= 116; y++) {
      for (let dx = 0; dx < 4; dx++) setPx(px + dx, y, bd(px + dx, y, dx < 2 ? 7.2 : 13.8), 2);
    }
  }
  // Pier deck platform + boardwalk ladder dipping into water (part 3)
  for (let y = 89; y <= 97; y++) {
    for (let x = 27; x <= 126; x++) {
      let dens = y <= 90 ? 1.8 : y >= 96 ? 13.6 : 7.8;
      if (y === 91 && x % 8 === 0) dens = 14.5;
      setPx(x, y, bd(x, y, dens), 3);
    }
  }
  for (let s = 0; s < 5; s++) {
    const sy = 95 + s * 4;
    const sx = 110 + s * 2;
    for (let dx = 0; dx < 7; dx++) {
      setPx(sx + dx, sy, 1, 4);
      setPx(sx + dx, sy + 1, bd(sx + dx, sy + 1, 8.6), 4);
      setPx(sx + dx, sy + 2, 2, 4);
    }
  }
  // Bungalow walls + shaded doorway opening (part 5)
  for (let y = 61; y <= 89; y++) {
    for (let x = 40; x <= 101; x++) {
      const dens = x % 8 === 0 ? 14.4 : x < 72 ? 4.2 : 8.2;
      setPx(x, y, bd(x, y, dens), 5);
    }
  }
  for (let y = 67; y <= 89; y++) {
    for (let x = 53; x <= 84; x++) setPx(x, y, 2, 6);
  }
  // Deck railing posts & rail (part 8)
  for (let x = 29; x <= 107; x += 10) {
    for (let y = 78; y <= 89; y++) { setPx(x, y, 2, 8); setPx(x + 1, y, 2, 8); }
  }
  for (let x = 29; x <= 107; x++) { setPx(x, 80, 1, 8); setPx(x, 81, 2, 8); }
  // Layered palm-thatch pitched bungalow roof (part 9)
  for (let y = 29; y <= 65; y++) {
    const k = (y - 29) / 36;
    const hw = 8.4 + Math.pow(k, 0.85) * 41.0;
    for (let x = Math.round(70.5 - hw); x <= Math.round(70.5 + hw); x++) {
      const nx = (x - 70.5) / hw;
      let dens = 6.6;
      if (y < 34 && nx < 0.25) dens = 0.6;
      else if (y < 38 || (nx < -0.35 && k < 0.7)) dens = 2.6;
      else if (nx > 0.35 || y > 61) dens = 12.6;
      if ((y === 44 || y === 55 || y === 63) && ((x & 3) < 2)) dens = 14.8;
      if (y % 6 < 4 && (x % 5 === 0)) dens += 2.6;
      setPx(x, y, bd(x, y, dens), 9);
    }
  }
  for (let x = 61; x <= 80; x++) {
    setPx(x, 29, 1, 9); setPx(x, 30, 1, 9); setPx(x, 31, bd(x, 31, 6.0), 9);
  }
  baseInk.set(ink); basePart.set(part);

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph);
    ink.set(baseInk); part.set(basePart);

    // Expanding ripple rings beneath stilts
    for (let k = 0; k < 2; k++) {
      const rp = ((t / N) + k * 0.5) % 1;
      const rx = 8 + rp * 23;
      const ry = 2.6 + rp * 5.8;
      const cx = k === 0 ? 57 : 101;
      for (let i = 0; i < 32; i++) {
        const ang = (i / 32) * Math.PI * 2;
        const x = Math.round(cx + Math.cos(ang) * rx);
        const y = Math.round(116 + Math.sin(ang) * ry);
        if (Math.hypot((x - 78) / 53, (y - 114) / 13.0) <= 0.94 && (i + t) % 2 === 0) {
          setPx(x, y, 1, 200);
        }
      }
    }
    // Breezy white curtains swaying gently at front veranda
    for (let j = 0; j < 23; j++) {
      const dx = Math.round(sway * (j / 22) * 3.4);
      for (let w = 0; w < 4; w++) {
        setPx(53 + w + dx, 65 + j, w < 2 ? 1 : bd(53 + w + dx, 65 + j, 4.2), 7);
        setPx(84 + w + dx, 65 + j, w < 2 ? 1 : bd(84 + w + dx, 65 + j, 4.2), 7);
      }
    }

    flush();
    return canvas;
  };
})();
return tropical_water_villa_mono;
},
function(){
const stone_abbey_island_mono = (() => {
  // 岩山の修道院尖塔 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function block(x0, y0, x1, y1, lid) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let dens = 3.8;
        if (x < x0 + 6) dens = 1.0;
        else if (x > x1 - 6) dens = 8.4;
        if (y % 6 === 0 && x % 9 === 0) dens += 3.0;
        setPx(x, y, bd(x, y, dens), lid);
      }
    }
    for (let x = x0 - 2; x <= x1 + 2; x++) setPx(x, y0, bd(x, y0, x > x1 - 4 ? 13.8 : 9.4), lid);
    for (let x = x0; x <= x1; x++) setPx(x, y0 - 1, bd(x, y0 - 1, 9.2), lid);
    for (let x = x0 + 2; x <= x1 - 2; x++) setPx(x, y0 - 2, bd(x, y0 - 2, 7.6), lid);
  }

  // Steep rugged rocky island crag base (part 1)
  for (let y = 86; y <= 129; y++) {
    const k = (y - 86) / 43;
    const hw = 29 + k * 29 + Math.sin(k * 7) * 3.0;
    for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
      const u = (x - 78) / hw;
      let dens = u < -0.25 ? 6.2 : u > 0.3 ? 13.6 : 10.0;
      if (y > 122) dens = 14.5;
      if (((x * 3 + y * 5) & 11) === 0 && u < 0.2) dens = 3.4;
      setPx(x, y, bd(x, y, dens), 1);
    }
  }
  for (const [gx, gy] of [[44, 105], [105, 103], [59, 114], [97, 112]]) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -3; dx <= 3; dx++) setPx(gx + dx, gy + dy, dy < 0 ? 1 : 2, 2);
    }
  }
  // Stepped stone village houses climbing up rock mound (part 3..6)
  block(36, 86, 61, 103, 3);
  block(93, 86, 116, 103, 4);
  block(50, 74, 103, 93, 5);
  block(61, 59, 95, 76, 6);
  // Gothic abbey nave & buttressed bell tower (part 7)
  for (let y = 42; y <= 65; y++) {
    for (let x = 70; x <= 86; x++) {
      setPx(x, y, bd(x, y, x < 76 ? 1.2 : x > 82 ? 9.2 : 4.2), 7);
    }
  }
  // Tall slender Gothic slate spire (part 8)
  for (let y = 21; y <= 44; y++) {
    const hw = ((y - 21) / 23) * 9.5;
    for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
      setPx(x, y, bd(x, y, x <= 78 ? 6.8 : 13.8), 8);
    }
  }
  baseInk.set(ink); basePart.set(part);

  const wins = [[46, 95], [57, 93], [103, 95], [65, 82], [78, 82], [91, 82], [72, 67], [84, 67]];

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const glint = Math.sin(ph * 2) > 0.3;
    ink.set(baseInk); part.set(basePart);

    // Spire golden needle tip & sparkling cross glint
    for (let y = 14; y <= 21; y++) setPx(78, y, 1, 200);
    if (glint) {
      for (let k = -5; k <= 5; k++) { setPx(78 + k, 15, 1, 200); setPx(78, 15 + k, 1, 200); }
    }
    // Quietly blinking tiny abbey openings on hillside
    for (let i = 0; i < wins.length; i++) {
      const [wx, wy] = wins[i];
      const on = Math.sin(ph + i * 1.1) > -0.1;
      for (let dy = 0; dy <= 4; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          setPx(wx + dx, wy + dy, on && dx === 0 && dy > 0 && dy < 4 ? 1 : 2, 200);
        }
      }
    }

    flush();
    return canvas;
  };
})();
return stone_abbey_island_mono;
},
function(){
const moroccan_riad_gate_mono = (() => {
  // モロッコのアーチ門邸 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  // Rooftop palm trunk (part 1)
  for (let y = 27; y <= 50; y++) {
    for (let dx = -2; dx <= 2; dx++) setPx(103 + dx, y, bd(103 + dx, y, dx < 0 ? 5.5 : 13.0), 1);
  }
  // Terracotta courtyard mansion facade (part 2)
  for (let y = 48; y <= 126; y++) {
    for (let x = 21; x <= 135; x++) {
      let dens = 4.6;
      if (x < 34 || y <= 50) dens = 1.6;
      if (x > 120 || y > 122) dens = 9.4;
      if (y % 11 === 0 && ((x + y) & 15) < 3) dens += 2.2;
      setPx(x, y, bd(x, y, dens), 2);
    }
  }
  // Stepped Moroccan parapet battlements along roof edge (part 3)
  for (let x = 23; x <= 129; x += 12) {
    for (let dx = 0; dx < 7; dx++) {
      setPx(x + dx, 43, 1, 3);
      setPx(x + dx, 44, bd(x + dx, 44, 1.4), 3);
      setPx(x + dx, 45, bd(x + dx, 45, 3.0), 3);
      setPx(x + dx, 46, bd(x + dx, 46, 5.2), 3);
      setPx(x + dx, 47, bd(x + dx, 47, 6.2), 3);
    }
  }
  // Vivid geometric zellige mosaic tile band across wall (part 4)
  for (let y = 59; y <= 68; y++) {
    for (let x = 23; x <= 133; x++) {
      const pat = (x + y) % 8;
      const pat2 = (x - y + 200) % 8;
      const isWhite = pat === 0 || pat === 1 || pat2 === 0;
      setPx(x, y, isWhite ? 1 : bd(x, y, 12.6), 4);
    }
  }
  // Lower mosaic wainscot trim along doorway flanks (part 5)
  for (let y = 103; y <= 116; y++) {
    for (let x = 23; x <= 51; x++) setPx(x, y, (((x >> 1) + (y >> 1)) & 1) === 0 ? 1 : 2, 5);
    for (let x = 105; x <= 133; x++) setPx(x, y, (((x >> 1) + (y >> 1)) & 1) === 0 ? 1 : 2, 5);
  }
  // Decorative horseshoe arch gate recess (part 6, 7)
  for (let y = 74; y <= 126; y++) {
    for (let x = 54; x <= 102; x++) {
      const dy = y - 91;
      const dx = x - 78;
      const inUpper = dy <= 0 && Math.hypot(dx / 19.4, dy / 15.2) <= 1.0;
      const inLower = dy > 0 && Math.abs(dx) <= (dy < 6 ? 16.5 : 15.2);
      const rimUpper = dy <= 0 && Math.hypot(dx / 23.6, dy / 19.0) <= 1.0 && !inUpper;
      const rimLower = dy > 0 && Math.abs(dx) <= 20.2 && !inLower;
      if (inUpper || inLower) setPx(x, y, 2, 6);
      else if (rimUpper || rimLower) setPx(x, y, (((x >> 1) + (y >> 1)) & 1) === 0 ? 1 : 2, 7);
    }
  }
  // Front entry step (part 8)
  for (let x = 50; x <= 106; x++) {
    setPx(x, 126, 1, 8); setPx(x, 127, bd(x, 127, 4.0), 8); setPx(x, 128, 2, 8);
  }
  baseInk.set(ink); basePart.set(part);

  const fronds = [
    [-1.0, -0.45, 27], [-0.45, -0.88, 25], [0.22, -0.92, 25],
    [0.85, -0.52, 29], [1.0, -0.18, 23],
  ];

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.4;
    const glow = Math.sin(ph * 2) > 0;
    ink.set(baseInk); part.set(basePart);

    // Rooftop palm fronds swaying gently in breeze (part 10)
    for (let fi = 0; fi < fronds.length; fi++) {
      const [fx, fy, fl] = fronds[fi];
      for (let s = 0; s <= fl; s += 0.6) {
        const k = s / fl;
        const px = 103 + fx * s + sway * k * 1.4;
        const py = 27 + fy * s + k * k * 9.8;
        setPx(px, py - 1, k < 0.45 ? 1 : 2, 10 + fi);
        setPx(px, py, k < 0.7 ? 1 : 2, 10 + fi);
        setPx(px, py + 1, 2, 10 + fi);
      }
    }
    // Pulsing brass hanging lantern inside horseshoe arch
    for (let y = 76; y <= 79; y++) setPx(78, y, 1, 200);
    const r = glow ? 4.2 : 3.0;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx, dy) <= r) setPx(78 + dx, 82 + dy, 1, 200);
      }
    }
    if (glow) {
      setPx(71, 82, 1, 200); setPx(85, 82, 1, 200);
    }

    flush();
    return canvas;
  };
})();
return moroccan_riad_gate_mono;
},
function(){
const inca_stone_watchpost_mono = (() => {
  // 石積みの空中遺跡小屋 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function disc(cx, cy, rx, ry, fn) {
    const y0 = Math.floor(-ry), y1 = Math.ceil(ry);
    const x0 = Math.floor(-rx), x1 = Math.ceil(rx);
    for (let dy = y0; dy <= y1; dy++) {
      for (let dx = x0; dx <= x1; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const r = fn(dx, dy, d);
          if (r) setPx(cx + dx, cy + dy, r[0], r[1]);
        }
      }
    }
  }

  // Stepped stone terrace ledge (part 2)
  for (let y = 116; y <= 126; y++) {
    for (let x = 27; x <= 129; x++) {
      let dens = y === 116 ? 1.2 : y > 122 ? 12.6 : 6.4;
      if (y === 116 && ((x & 7) < 3)) dens = 13.8; // alpine grass tufts
      setPx(x, y, bd(x, y, dens), 2);
    }
  }
  // Tightly fitted polygonal Inca ashlar stone wall with inward batter (part 3)
  for (let y = 67; y <= 116; y++) {
    const k = (y - 67) / 49;
    const xL = Math.round(42 - k * 5.2);
    const xR = Math.round(114 + k * 5.2);
    for (let x = xL; x <= xR; x++) {
      const row = Math.floor((y - 67) / 10);
      const seamY = (y - 67) % 10 === 0;
      const seamX = (x + row * 8) % 16 === 0;
      let dens = x < 63 ? 3.2 : x > 103 ? 10.6 : 6.6;
      if (row === 0 && !seamX) dens = 3.2;
      if (seamY || seamX) dens = 15.6;
      if (x <= xL + 1 && !seamY) dens = 0.6;
      setPx(x, y, bd(x, y, dens), 3);
    }
  }
  // Trapezoidal dark doorway & twin upper openings (part 4)
  for (let y = 86; y <= 116; y++) {
    const hw = 6.8 + ((y - 86) / 30) * 3.4;
    for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) setPx(x, y, 2, 4);
  }
  for (const wx of [53, 103]) {
    for (let y = 80; y <= 95; y++) {
      const hw = 4.2 + ((y - 80) / 15) * 2.1;
      for (let x = Math.round(wx - hw); x <= Math.round(wx + hw); x++) setPx(x, y, 2, 4);
    }
    for (let x = wx - 6; x <= wx + 6; x++) { setPx(x, 78, 1, 3); setPx(x, 79, 1, 3); }
  }
  // Tall steep triangular thatched Andes gable roof (part 5)
  for (let y = 27; y <= 71; y++) {
    const k = (y - 27) / 44;
    const hw = 5.2 + k * 45.4;
    for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
      const nx = (x - 78) / hw;
      let dens = 5.8;
      if (y < 38 && nx < 0.2) dens = 0.6;
      else if (nx < -0.3) dens = 2.6;
      else if (nx > 0.35 || y > 67) dens = 12.6;
      if (y % 8 === 0 && Math.abs(nx) < 0.92 && (x % 3 === 0)) dens = 14.8;
      setPx(x, y, bd(x, y, dens), 5);
    }
  }
  baseInk.set(ink); basePart.set(part);

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph) * 2.0);
    ink.set(baseInk); part.set(basePart);

    // Passing high-Andes mist behind watchpost (part 1)
    const c1 = 34 + (t / N) * 88;
    disc(c1, 51, 16, 5.8, (dx, dy) => {
      const px = Math.round(c1 + dx), py = Math.round(51 + dy);
      if (ink[py * S + px]) return null;
      return [dy < 0 ? 1 : bd(px, py, 2.2), 1];
    });
    // Swaying overhanging thatch eave fringe tips (part 6)
    for (let x = 32; x <= 124; x += 4) {
      setPx(x + sway, 72, 1, 6);
      setPx(x + sway + 1, 72, 2, 6);
      if (x % 8 === 0) setPx(x + sway, 73, 2, 6);
    }
    // Front drifting Andes cloud ribbon across lower stone seam (part 10)
    const c2 = 114 - (t / N) * 84;
    disc(c2, 97, 12.2, 4.4, (dx, dy) => [dy < 0 ? 1 : bd(Math.round(c2 + dx), Math.round(97 + dy), 2.0), 10]);

    flush();
    return canvas;
  };
})();
return inca_stone_watchpost_mono;
},
function(){
const dutch_canal_house_mono = (() => {
  // 運河沿いの階段破風家 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  // Narrow Amsterdam brick house facade (part 1)
  for (let y = 55; y <= 126; y++) {
    for (let x = 44; x <= 108; x++) {
      let dens = 7.4;
      if (y % 6 === 0 || (x + (Math.floor(y / 6) * 6)) % 12 === 0) dens = 13.8;
      else if (x < 57) dens = 4.6;
      if (x > 101 || y > 122) dens = 11.4;
      setPx(x, y, bd(x, y, dens), 1);
    }
  }
  // Right depth wall (part 2)
  for (let y = 57; y <= 126; y++) {
    for (let x = 109; x <= 118; x++) setPx(x, y, bd(x, y, 13.8), 2);
  }
    // Crow-step gable roof rising to narrow crest (part 3)
  const steps = [
    [44, 108, 46, 57],
    [50, 102, 37, 46],
    [59, 93, 28, 37],
    [67, 85, 19, 28],
  ];
  for (const [x0, x1, y0, y1] of steps) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dens = y <= y0 + 2 ? 0.0 : (x < x0 + 4 ? 4.4 : (y % 5 === 0 ? 13.8 : 7.8));
        setPx(x, y, bd(x, y, dens), 3);
      }
    }
    for (let x = x0 - 2; x <= x1 + 2; x++) { setPx(x, y0, 1, 3); setPx(x, y0 + 1, 1, 3); }
  }
  // Hoist beam projecting at top peak (part 4)
  for (let x = 74; x <= 78; x++) { setPx(x, 21, 1, 4); setPx(x, 22, 2, 4); setPx(x, 23, 2, 4); }
  // Ground green front door (part 5) + white stoop (part 6)
  for (let y = 107; y <= 124; y++) {
    for (let x = 53; x <= 65; x++) {
      const rim = (x <= 54 || x >= 64 || y <= 108);
      setPx(x, y, rim ? 1 : bd(x, y, x < 59 ? 8.2 : 12.6), 5);
    }
  }
  setPx(62, 116, 1, 200); setPx(63, 116, 1, 200);
  for (let x = 40; x <= 120; x++) {
    setPx(x, 124, 1, 6); setPx(x, 125, bd(x, 125, x < 95 ? 0.8 : 5.4), 6); setPx(x, 126, 2, 6);
    setPx(x, 127, 2, 6); setPx(x, 128, bd(x, 128, 12.6), 6);
  }
  baseInk.set(ink); basePart.set(part);

  function drawPane(x0, y0, x1, y1, lit) {
    const my = (y0 + y1) >> 1;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const sash = (x <= x0 + 1 || x >= x1 - 1 || y <= y0 + 1 || y >= y1 - 1 || y === my);
        if (sash) setPx(x, y, 1, 7);
        else setPx(x, y, lit ? 1 : bd(x, y, 13.8), 7);
      }
    }
  }

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const hookDx = Math.round(Math.sin(ph * 2) * 2.4);
    const lit1 = Math.sin(ph) > -0.15;
    const lit2 = Math.sin(ph + 2.0) > -0.1;
    const lit3 = Math.cos(ph) > 0.1;
    ink.set(baseInk); part.set(basePart);

    // Tall white-framed Dutch front openings with flickering interior lamps
    for (const wx of [50, 71, 92]) {
      drawPane(wx, 61, wx + 12, 78, lit1);
      drawPane(wx, 84, wx + 12, 101, lit2);
    }
    // Attic loft shutter opening
    drawPane(69, 36, 83, 47, lit3);
    // Ground floor parlor pane
    drawPane(74, 107, 101, 120, lit3);
    // Subtle swaying hoist pulley hook
    for (let y = 24; y <= 29; y++) setPx(76, y, 2, 200);
    setPx(76 + hookDx, 30, 1, 200); setPx(76 + hookDx, 31, 2, 200);
    setPx(74 + hookDx, 32, 1, 200); setPx(75 + hookDx, 33, 2, 200);

    flush();
    return canvas;
  };
})();
return dutch_canal_house_mono;
},
function(){
const glamping_geodesic_dome_mono = (() => {
  // グランピングドーム 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function line(x0, y0, x1, y1, col, lid) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const k = steps ? i / steps : 0;
      const x = Math.round(x0 + (x1 - x0) * k);
      const y = Math.round(y0 + (y1 - y0) * k);
      setPx(x, y, col, lid);
      setPx(x + 1, y, col, lid);
    }
  }
  const nodes = [
    [78, 50], [53, 65], [103, 65], [38, 84], [78, 76], [118, 84],
    [32, 99], [59, 99], [97, 99], [124, 99],
  ];
  const edges = [
    [0,1],[0,2],[0,4],[1,2],[1,3],[1,4],[2,4],[2,5],
    [3,6],[3,7],[1,7],[4,7],[4,8],[2,8],[5,8],[5,9],[3,4],[4,5],
  ];
  const bulbs = [[67, 74], [78, 67], [89, 74], [72, 86], [84, 86]];

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph * 2) > 0;
    ink.fill(0); part.fill(0);

    // Wide wooden glamping deck platform (part 1)
    for (let y = 99; y <= 120; y++) {
      const pad = y > 112 ? 2 : 0;
      for (let x = 21 + pad; x <= 135 - pad; x++) {
        let dens = y <= 101 ? 2.4 : y > 112 ? 12.6 : 7.6;
        if (y === 102 && x % 10 === 0) dens = 14.5;
        if (y === 110) dens = 14.5;
        setPx(x, y, bd(x, y, dens), 1);
      }
    }
    for (let x = 65; x <= 91; x++) { setPx(x, 118, 1, 1); setPx(x, 119, 2, 1); }

    // Geodesic white hemisphere dome shell with clear triangular front opening (part 2)
    const cx = 78, cy = 101, rx = 47.5, ry = 51.5;
    for (let y = 46; y <= 99; y++) {
      for (let x = 30; x <= 126; x++) {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (d > 1.0) continue;
        const inGlass = (y > 59 && y < 99 && Math.abs(x - cx) < (y - 53) * 0.65 && Math.hypot((x - cx) / 32.5, (y - 99) / 38) < 1.0);
        if (inGlass) {
          const dCenter = Math.hypot(x - cx, y - 80);
          let dens = 14.8;
          if (dCenter < (pulse ? 11.5 : 8.8)) dens = 0.0;
          else if (dCenter < 20.5) dens = 2.6;
          else if (dCenter < 28.5) dens = 7.4;
          setPx(x, y, bd(x, y, dens), 2);
        } else {
          let dens = 1.6;
          if (y < 63 && x < 88) dens = 0.0;
          else if (x < 63) dens = 0.8;
          else if (x > 97 || y > 93) dens = 5.2;
          setPx(x, y, bd(x, y, dens), 2);
        }
      }
    }

    // Geodesic triangle strut lines
    for (const [a, b] of edges) line(nodes[a][0], nodes[a][1], nodes[b][0], nodes[b][1], 2, 200);
    // Warm hanging string fairy bulbs shimmering inside glass dome
    for (let i = 0; i < bulbs.length; i++) {
      const [bx, by] = bulbs[i];
      const bright = Math.sin(ph * 2 + i * 1.1) > -0.1;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) <= (bright ? 2.4 : 1.5)) setPx(bx + dx, by + dy, 1, 200);
        }
      }
    }

    // Deck lantern perched on front-right corner (part 3)
    for (let y = 93; y <= 104; y++) {
      for (let x = 116; x <= 122; x++) {
        setPx(x, y, (y <= 94 || y >= 103) ? 2 : (pulse || x === 119 ? 1 : 2), 3);
      }
    }
    if (pulse) { setPx(113, 98, 1, 200); setPx(125, 98, 1, 200); }
    // Potted plant on front-left deck corner (part 4)
    for (let y = 95; y <= 99; y++) for (let x = 35; x <= 39; x++) setPx(x, y, bd(x, y, 10.6), 4);
    for (let dy = -3; dy <= 0; dy++) for (let dx = -2; dx <= 2; dx++) setPx(37 + dx, 94 + dy, dy < -1 ? 1 : 2, 4);

    flush();
    return canvas;
  };
})();
return glamping_geodesic_dome_mono;
},
function(){
const mountain_refuge_hut_mono = (() => {
  // 山岳避難小屋 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }

  // Stacked stone foundation masonry base (part 1)
  for (let y = 103; y <= 122; y++) {
    for (let x = 29; x <= 120; x++) {
      const seam = y > 118 || ((x + (Math.floor((y - 103) / 6) * 6)) % 12 === 0) || (y - 103) % 6 === 0;
      setPx(x, y, seam ? 2 : bd(x, y, y <= 105 ? 2.4 : 6.8), 1);
    }
  }
  // Timber alpine cabin body rising under shed roof (part 2)
  for (let y = 48; y <= 103; y++) {
    for (let x = 34; x <= 110; x++) {
      const slopeY = 63 - ((x - 34) / 76) * 19;
      if (y < slopeY) continue;
      let dens = x < 51 ? 3.8 : x > 101 ? 10.6 : 6.4;
      if (y % 8 === 0) dens = 14.8; // horizontal log plank seam
      setPx(x, y, bd(x, y, dens), 2);
    }
  }
  // Corrugated metal mono-pitch shed roof (part 3)
  for (let x = 25; x <= 118; x++) {
    const yTop = Math.round(65 - ((x - 25) / 93) * 23);
    for (let dy = 0; dy < 10; dy++) {
      let dens = dy < 2 ? 0.6 : dy >= 8 ? 13.6 : 7.8;
      if (x % 6 === 0 && dy > 1 && dy < 8) dens = 14.2;
      setPx(x, yTop + dy, bd(x, yTop + dy, dens), 3);
    }
  }
  // Sturdy refuge door (part 4)
  for (let y = 78; y <= 103; y++) {
    for (let x = 46; x <= 63; x++) {
      const rim = (x <= 47 || x >= 62 || y <= 79);
      setPx(x, y, rim ? 2 : bd(x, y, x < 55 ? 4.2 : 9.4), 4);
    }
  }
  setPx(59, 93, 1, 200); setPx(60, 93, 1, 200);
  // External tilted blue solar panel on pole (part 5)
  for (let y = 93; y <= 120; y++) {
    setPx(126, y, 1, 5); setPx(127, y, 2, 5); setPx(128, y, 2, 5);
  }
  for (let s = 0; s <= 15; s++) {
    for (let r = 0; r <= 9; r++) {
      const px = 116 + s;
      const py = 86 + r + Math.floor(s * 0.4);
      const gridLine = (s === 0 || s === 15 || r === 0 || r === 9 || s === 7 || r === 4);
      setPx(px, py, gridLine ? 1 : bd(px, py, r > 5 ? 13.8 : 9.6), 6);
    }
  }
  baseInk.set(ink); basePart.set(part);

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const glow = Math.sin(ph * 2) > -0.1;
    ink.set(baseInk); part.set(basePart);

    // Spinning wind vane / anemometer mast on upper roof
    for (let y = 29; y <= 50; y++) { setPx(93, y, 1, 8); setPx(94, y, 2, 8); }
    const arm = Math.cos(ph * 3) * 10;
    const c1 = Math.round(93 + arm), c2 = Math.round(93 - arm);
    for (let x = Math.min(c1, c2); x <= Math.max(c1, c2); x++) setPx(x, 31, 1, 8);
    for (let dy = -2; dy <= 2; dy++) {
      setPx(c1, 31 + dy, 1, 9); setPx(c1 + 1, 31 + dy, 2, 9);
      setPx(c2, 31 + dy, 2, 9); setPx(c2 - 1, 31 + dy, 1, 9);
    }

    // Round glowing orange porthole opening
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 9.0 && d > 6.4) setPx(86 + dx, 78 + dy, 1, 7);
        else if (d <= 6.4) setPx(86 + dx, 78 + dy, (glow && d < 4.2) ? 1 : bd(86 + dx, 78 + dy, glow ? 2.4 : 6.4), 7);
      }
    }

    flush();
    return canvas;
  };
})();
return mountain_refuge_hut_mono;
},
function(){
const forest_fire_lookout_mono = (() => {
  // 森林の展望やぐら塔 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function line(x0, y0, x1, y1, thick, col, lid) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= steps; i++) {
      const k = steps ? i / steps : 0;
      const x = Math.round(x0 + (x1 - x0) * k);
      const y = Math.round(y0 + (y1 - y0) * k);
      for (let d = 0; d < thick; d++) setPx(x + d, y, d === 0 ? col : 2, lid);
    }
  }

  // Tapered 4-leg timber truss frame & X-bracing (part 1)
  line(57, 76, 36, 126, 4, 1, 1);
  line(97, 76, 118, 126, 4, 2, 1);
  line(65, 76, 53, 122, 3, 2, 1);
  line(88, 76, 101, 122, 3, 2, 1);
  line(51, 91, 103, 91, 3, 1, 1);
  line(42, 107, 112, 107, 3, 1, 1);
  line(55, 78, 101, 91, 2, 2, 1);
  line(99, 78, 53, 91, 2, 2, 1);
  line(51, 93, 109, 107, 2, 2, 1);
  line(103, 93, 44, 107, 2, 2, 1);
  line(44, 110, 116, 124, 2, 2, 1);
  line(109, 110, 38, 124, 2, 2, 1);
  // Stone footing pads (part 2)
  for (const fx of [35, 52, 100, 117]) {
    for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 5; dx++) setPx(fx + dx, 126 + dy, bd(fx + dx, 126 + dy, 8.2), 2);
  }
  // Wraparound wooden catwalk balcony deck & railings (part 3)
  for (let x = 38; x <= 118; x++) {
    setPx(x, 71, 1, 3); setPx(x, 72, 1, 3); setPx(x, 73, bd(x, 73, 7.6), 3); setPx(x, 74, 2, 3); setPx(x, 75, 2, 3);
  }
  for (let x = 40; x <= 116; x += 12) for (let y = 63; y <= 71; y++) { setPx(x, y, 2, 3); setPx(x + 1, y, 2, 3); }
  for (let x = 40; x <= 116; x++) { setPx(x, 63, 1, 3); setPx(x, 64, 2, 3); }
  // Pyramidal hipped dark slate lookout roof (part 5)
  for (let y = 27; y <= 44; y++) {
    const k = (y - 27) / 17;
    const hw = 4.2 + k * 36.8;
    for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
      const nx = (x - 78) / hw;
      setPx(x, y, bd(x, y, nx < -0.25 ? 4.6 : nx > 0.35 ? 13.6 : 9.4), 5);
    }
  }
  // Rooftop flagpole
  for (let y = 15; y <= 27; y++) { setPx(78, y, 1, 6); setPx(79, y, 2, 6); }
  baseInk.set(ink); basePart.set(part);

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheenX = 46 + (t / N) * 68;
    ink.set(baseInk); part.set(basePart);

    // Panoramic glass-walled fire lookout cab with sliding sheen (part 4)
    for (let y = 42; y <= 70; y++) {
      for (let x = 51; x <= 105; x++) {
        if (y > 59) {
          setPx(x, y, bd(x, y, x < 72 ? 4.4 : x > 95 ? 12.6 : 8.2), 4);
        } else {
          const mullion = (x <= 52 || x >= 104 || Math.abs(x - 63) <= 1 || Math.abs(x - 78) <= 1 || Math.abs(x - 93) <= 1 || y === 42 || y === 59);
          if (mullion) setPx(x, y, 2, 4);
          else {
            const diag = (x + (y - 42) * 0.8) - sheenX;
            setPx(x, y, bd(x, y, Math.abs(diag) < 4.5 ? 0.0 : Math.abs(diag) < 9.5 ? 2.4 : 10.6), 4);
          }
        }
      }
    }
    // Flapping striped windsock on roof mast (part 7)
    for (let i = 0; i < 23; i++) {
      const wy = 15 + Math.round(Math.sin(ph * 2 - i * 0.28) * (1.0 + i * 0.16));
      const h = i < 8 ? 5 : i < 16 ? 4 : 3;
      const stripe = (i % 8) >= 4 && (i % 8) < 6;
      for (let dy = 0; dy < h; dy++) {
        setPx(80 + i, wy + dy, stripe ? 1 : (dy === 0 ? 1 : 2), 7);
      }
    }

    flush();
    return canvas;
  };
})();
return forest_fire_lookout_mono;
},
function(){
const ice_crystal_hotel_mono = (() => {
  // 氷のアーチホテル 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function disc(cx, cy, rx, ry, fn) {
    const y0 = Math.floor(-ry), y1 = Math.ceil(ry);
    const x0 = Math.floor(-rx), x1 = Math.ceil(rx);
    for (let dy = y0; dy <= y1; dy++) {
      for (let dx = x0; dx <= x1; dx++) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d <= 1.0) {
          const r = fn(dx, dy, d);
          if (r) setPx(cx + dx, cy + dy, r[0], r[1]);
        }
      }
    }
  }
  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph * 2);
    const glintX = 34 + (t / N) * 88;
    ink.fill(0); part.fill(0);

    // Wide translucent packed-ice barrel-vault dome (part 1)
    disc(78, 107, 55, 59, (dx, dy, d) => {
      if (dy > 13) return null;
      const px = 78 + dx, py = 107 + dy;
      const row = Math.floor((dy + 59) / 10);
      const mortarY = (dy + 59) % 10 === 0;
      const mortarX = (dx + row * 10 + 64) % 21 === 0;
      let dens = 4.6;
      if (dy < -44 && dx < 8) dens = 0.0;
      else if (dy < -36 || dx < -21) dens = 1.6;
      else if (dx > 25 || d > 0.9) dens = 9.4;
      if (mortarY || mortarX) dens = 13.8;
      if (Math.abs(px - glintX) < 6.8 && dy < -8 && !mortarY) dens = 0.0;
      return [bd(px, py, dens), 1];
    });
    // Snow base shelf (part 2)
    for (let y = 114; y <= 124; y++) {
      for (let x = 23; x <= 133; x++) setPx(x, y, bd(x, y, y <= 115 ? 0.0 : y > 120 ? 9.8 : 1.8), 2);
    }
    // Arched ice tunnel entrance portal (part 3)
    disc(78, 112, 25, 27, (dx, dy, d) => {
      if (dy > 9) return null;
      const px = 78 + dx, py = 112 + dy;
      if (d > 0.72) return [bd(px, py, dx < 0 ? 1.2 : 6.4), 3];
      if (d < (pulse > 0.2 ? 0.39 : 0.30)) return [1, 3];
      if (d < 0.56) return [bd(px, py, pulse > -0.2 ? 3.2 : 7.8), 3];
      return [bd(px, py, 14.5), 3];
    });
    // Glowing inner floor reflection spilling out (part 4)
    for (let y = 114; y <= 122; y++) {
      const hw = 8.4 + (y - 114) * 2.3;
      for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
        const dens = pulse > 0.2 && Math.abs(x - 78) < 6 ? 0.0 : 2.8;
        setPx(x, y, bd(x, y, dens), 4);
      }
    }
    // Decorative ice crystal fin crest on top (part 5)
    for (let y = 42; y <= 48; y++) {
      const hw = (y - 41) * 0.85;
      for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) setPx(x, y, x < 79 ? 1 : 2, 5);
    }
    // Twinkling crystal star sparkle on upper dome
    if (pulse > 0.25) {
      for (let k = -5; k <= 5; k++) { setPx(51 + k, 72, 1, 200); setPx(51, 72 + k, 1, 200); }
    }

    flush();
    return canvas;
  };
})();
return ice_crystal_hotel_mono;
},
function(){
const desert_caravanserai_mono = (() => {
  // 砂漠の隊商宿砦 1-bit木版調　12fps・48コマ
  const S = 156;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  const ink = new Uint8Array(S * S);
  const part = new Uint8Array(S * S);
  const d1 = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);
  const baseInk = new Uint8Array(S * S);
  const basePart = new Uint8Array(S * S);

  function bd(x, y, d) { return B4[y & 3][x & 3] < d ? 2 : 1; }
  function setPx(x, y, col, lid) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 5 || ix >= S - 5 || iy < 5 || iy >= S - 5) return;
    const i = iy * S + ix;
    ink[i] = col; part[i] = lid;
  }
  function tower(cx, topY, botY, hw, lid) {
    for (let y = topY; y <= botY; y++) {
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / hw;
        let dens = nx < -0.25 ? 1.8 : nx > 0.35 ? 11.4 : 5.4;
        if (y <= topY + 2) dens = 0.0;
        else if (y === topY + 6 || y === topY + 7) dens = 13.8;
        if (y >= botY - 2) dens = 13.8;
        setPx(x, y, bd(x, y, dens), lid);
      }
    }
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x += 4) {
      setPx(x, topY - 1, 1, lid); setPx(x + 1, topY - 1, 1, lid);
      setPx(x, topY - 2, 1, lid); setPx(x + 1, topY - 2, 2, lid);
      setPx(x, topY - 3, 1, lid); setPx(x + 1, topY - 3, 1, lid);
    }
    // Arrow slit
    for (let y = topY + 18; y <= topY + 25; y++) { setPx(cx, y, 2, 200); setPx(cx + 1, y, 2, 200); }
  }

  // Rear watchtowers (part 1, 2)
  tower(48, 51, 80, 8.0, 1);
  tower(108, 51, 80, 8.0, 2);
  // Curtain fortress wall (part 3)
  for (let y = 72; y <= 122; y++) {
    for (let x = 36; x <= 120; x++) {
      let dens = y <= 73 ? 0.6 : y > 116 ? 11.2 : 5.2;
      if (x < 50 && y > 74) dens = 2.0;
      if (y === 78 || y === 79) dens = 13.6;
      setPx(x, y, bd(x, y, dens), 3);
    }
  }
  // Battlements along wall parapet (part 3)
  for (let x = 46; x <= 108; x += 8) {
    for (let dx = 0; dx < 4; dx++) {
      setPx(x + dx, 67, 1, 3); setPx(x + dx, 68, 1, 3);
      setPx(x + dx, 69, bd(x + dx, 69, 3.0), 3); setPx(x + dx, 70, bd(x + dx, 70, 5.2), 3);
    }
  }
  // Front watchtowers (part 4, 5)
  tower(34, 61, 124, 10.0, 4);
  tower(122, 61, 124, 10.0, 5);
  // Recessed Silk-Road archway gate (part 6)
  for (let y = 86; y <= 122; y++) {
    for (let x = 61; x <= 95; x++) {
      if (y < 99 && Math.hypot((x - 78) / 16.8, (y - 99) / 12.6) > 1.0) continue;
      setPx(x, y, 2, 6);
    }
  }
  // Arch collar trim
  for (let a = 0; a <= 42; a++) {
    const ang = Math.PI + (a / 42) * Math.PI;
    setPx(78 + Math.cos(ang) * 18.2, 99 + Math.sin(ang) * 14.0, 1, 7);
    setPx(78 + Math.cos(ang) * 19.2, 99 + Math.sin(ang) * 15.0, 1, 7);
  }
  // Flagpole & ground threshold step (part 8)
  for (let y = 27; y <= 71; y++) { setPx(78, y, 1, 8); setPx(79, y, 2, 8); }
  for (let x = 27; x <= 129; x++) {
    setPx(x, 122, 1, 8); setPx(x, 123, bd(x, 123, x < 92 ? 1.8 : 9.4), 8); setPx(x, 124, 2, 8);
  }
  baseInk.set(ink); basePart.set(part);

  function flush() {
    out.fill(0); d1.fill(0);
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        const v = ink[i];
        if (v) {
          out[i] = v;
          const p = part[i];
          if (p > 0 && p < 200 && (part[i - 1] > p || part[i + 1] > p || part[i - S] > p || part[i + S] > p)) {
            out[i] = 2;
          }
        } else if (ink[i - 1] || ink[i + 1] || ink[i - S] || ink[i + S] ||
                   ink[i - S - 1] || ink[i - S + 1] || ink[i + S - 1] || ink[i + S + 1]) {
          out[i] = 2; d1[i] = 2;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      const r = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = r + x;
        if (!out[i] && (d1[i - 1] === 2 || d1[i + 1] === 2 || d1[i - S] === 2 || d1[i + S] === 2)) {
          out[i] = 2;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const v = out[i];
      data[i] = v === 2 ? BLACK : v === 1 ? WHITE : 0;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const fl = Math.sin(ph * 3) > 0;
    ink.set(baseInk); part.set(basePart);

    // Pair of flickering wall torches flanking gate
    for (const tx of [53, 103]) {
      for (let y = 97; y <= 104; y++) { setPx(tx, y, 2, 200); setPx(tx + 1, y, 2, 200); }
      for (let dy = -3; dy <= 0; dy++) {
        const hw = dy === -3 ? (fl ? 1 : 0) : 2;
        for (let dx = -hw; dx <= hw; dx++) setPx(tx + dx + (dy === -3 && !fl ? 1 : 0), 96 + dy, 1, 200);
      }
    }
    // Waving banner pennant flag on rooftop flagpole (part 9)
    for (let i = 0; i < 25; i++) {
      const wy = 29 + Math.round(Math.sin(ph * 2 - i * 0.28) * (1.0 + i * 0.16));
      const h = i < 15 ? 8 : Math.max(2, 8 - Math.floor((i - 15) * 0.65));
      for (let dy = 0; dy < h; dy++) {
        setPx(80 + i, wy + dy, dy < 2 ? 1 : bd(80 + i, wy + dy, 11.4), 9);
      }
    }

    flush();
    return canvas;
  };
})();
return desert_caravanserai_mono;
}
]);
