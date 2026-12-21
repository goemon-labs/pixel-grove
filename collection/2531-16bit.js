window.pixelBatch("2531-16bit",[
function(){
const magicgun_16bit = (() => {
  // 魔導銃　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", F: "#fffbd0", G: "#ffc523", J: "#ad531d",
    K: "#201729", O: "#d97a12", T: "#f79f2a", W: "#fffefb",
    Y: "#ffed76", c: "#4498eb", d: "#2c2938", e: "#7fd4ff",
    g: "#413e52", i: "#ccf3ff", m: "#5f5d74", n: "#5c3322",
    s: "#86869e", t: "#b06e3c", u: "#844b2b"
  };

  const gun = { x: 9, y: 13, rows: [
    "...KKKKKK.........................................",
    "..KFFFFFFK........................................",
    "...KFFFFFFK.......................................",
    "....KGGGGGGK......................................",
    ".....KGGGGGGKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".....KGGGGGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGYYYYK",
    "......KGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYK",
    ".......KGGGKKssssssssssssssssssFFFsssssssssYYYYYYK",
    "........KKK.KssssssssssssssssssFFFsssssssssYYYYYYK",
    ".......KKKKKKmmmYYmmGGGGGmmOOmmFFFmmmmmmmmmGGGGGGK",
    "......KmmmmmmmmmYYmGWiiiiGmOOmmFFFmmmmmmmmmGGGGGGK",
    "......KmmmmmmmmmYYGWWiiiieGOOmmGGGmmmmmmmmmGGGGGGK",
    "......KgggggggggYYGWWiiieeGOOggGGGgggggggggGGGGGGK",
    "......KgggggggggYYiiiiieeccOOggGGGgggggggggGGGGGGK",
    "......KgggggggggYYGiiieeccGOOggGGGgggggggggOOOOOOK",
    "......KgggggggggYYGieeccccGOOggOOOgggggggggOOOOOOK",
    "......KdddddddddYYdGeccccGdOOddOOOdddddddddOOOOOOK",
    "......KdddddddddYYddGGGGGddOOddOOOdddddddddOOOOOOK",
    "......KddddddddddddddddddddddddOOOdddddddddJJJJJJK",
    "......KddddddddddddddddddddddddOOOdddddddddJJJJJJK",
    "......KtuuuunnnnnnKKKKKKKKKKKKKKKKKKKKKKKKKJJJJJJK",
    "......KtuuuunnnGnnKKYK....................KJJJJJJK",
    ".....KttuuuunnnnGK.KYK...K.................KKKKKK.",
    ".....KttuuuunnnnGK..KYKKKOK.......................",
    ".....KttuuuunnnnnGK.KYKOOK........................",
    "....KtttuuuunnnnKGKKKOOKK.........................",
    "....KtttuuuunnnnKKGOOKK...........................",
    "....KtttuuuunnnnKKOKK.............................",
    "...KttttuuuunnnK..K...............................",
    "...KttttuuuunnnK..................................",
    "...KttttuuuunnnK..................................",
    "..KtttttuuuunnnK..................................",
    "..KtttttuuuunnK...................................",
    "..KtttttuuuunnK...................................",
    ".KGGGGGOOOOOOOK...................................",
    ".KGGFFFYGOOOOK....................................",
    ".KGFFFYGGTOOOK....................................",
    "KGGFYYGGTTOOOK....................................",
    ".KKYYGGTOOKKK.....................................",
    "..KYGGTOOJK.......................................",
    "..KGTTOOJJK.......................................",
    "...KTOJJJK........................................",
    "....KKKKK........................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + -1, y + -1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = -1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = -1 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(gun);
    // Blue magic cartridge pulses brightly
    const gp = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 48);
    if (gp > 0.25) {
      const col = gp > 0.72 ? "W" : (gp > 0.45 ? "i" : "e");
      dot(30, 25, "W");
      dot(31, 26, col);
      dot(32, 25, col);
      if (gp > 0.75) shine(31, 26, 2, "i");
    }
    // Faint sheen along barrel
    if (t >= 10 && t <= 30) {
      const bx = 38 + Math.round((t - 10) * 0.9);
      dot(bx, 21, "W");
      dot(bx + 1, 22, "C");
    }
    return canvas;
  };
})();
return magicgun_16bit;
},
function(){
const beamblade_16bit = (() => {
  // ビームブレード　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", K: "#201729",
    S: "#788eb7", W: "#fffefb", b: "#2c62bd", c: "#4498eb",
    d: "#2c2938", e: "#7fd4ff", g: "#413e52", i: "#ccf3ff",
    m: "#5f5d74"
  };

  const beam = { x: 22, y: 7, rows: [
    ".........................................i..",
    "........................................iii.",
    ".......................................iiWii",
    "..................................bbbcceiii.",
    ".................................bbcceiWei..",
    "................................bbceeiWic...",
    "...............................bbceeiWiec...",
    "..............................bbceeiWiecb...",
    ".............................bbceeiWieecb...",
    "............................bbceeiWieecbb...",
    "...........................bbceeiWieecbb....",
    "..........................bbceeiWieecbb.....",
    ".........................bbceeiWieecbb......",
    "........................bbceeiWieecbb.......",
    ".......................bbceeiWieecbb........",
    "......................bbceeiWieecbb.........",
    ".....................bbceeiWieecbb..........",
    "....................bbceeiWieecbb...........",
    "...................bbceeiWieecbb............",
    "..................bbceeiWieecbb.............",
    ".................bbceeiWieecbb..............",
    "................bbceeiWieecbb...............",
    "...............bbceeiWieecbb................",
    "..............bbceeiWieecbb.................",
    ".............bbceeiWieecbb..................",
    "............bbceeiWieecbb...................",
    "...........bbceeiWieecbb....................",
    "..........bbceeiWieecbb.....................",
    ".........bbceeiWieecbb......................",
    "........bbceeiWieecbb.......................",
    ".......bbceeiWieecbb........................",
    "......bbceeiWieecbb.........................",
    ".....bbceeiWieecbb..........................",
    "....bbceeiWieecbb...........................",
    "...bbceeiWieecbb............................",
    "..bbceeiWieecbb.............................",
    ".bbceeiWieecbb..............................",
    "bbceeiWieecbb...............................",
    "bceeiWieecbb................................",
    ".eeiWieecbb.................................",
    "..iWieecbb..................................",
    "...ieecbb...................................",
    "....ecbb....................................",
    ".....bb....................................."
  ] };

  const hilt = { x: 6, y: 40, rows: [
    "...................K.......",
    "..................KCK......",
    ".................KCCCK.....",
    "................KWWCCCK....",
    "...............KWWWWCBBK...",
    "..............KWWWWAABBBK..",
    ".............KWWWWAAAABBBK.",
    "..............KWWAAAASSBBBK",
    ".............KWWAAAASSSSBK.",
    "............KdmWAAASSSSSK..",
    "...........KmmdgASSSSSSK...",
    "..........KdmmgdgSSSSSK....",
    ".........KmddgggdgSKSK.....",
    "........KdmmdegggdK.K......",
    ".......KmddgcddggK.........",
    "......KmmmddggddK..........",
    ".....KmdmggddggK...........",
    "....KmmmdgggddK............",
    "...KmdmggdgggK.............",
    "..KAAAdgggdgK..............",
    ".KAAAAgdgggK...............",
    "KAAAAgggdgK................",
    "KAAAgggggK.................",
    "KAAgggggK..................",
    ".KgggggK...................",
    "..KgggK....................",
    "...KKK....................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 0, y + -1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 0 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 0 + dx, oy = -1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    paint(beam);
    // Finely flickering pure white core & shimmering cyan edge!
    const flicker = (t % 3 === 0) ? 1 : 0;
    const pulseE = Math.sin(t * 2 * Math.PI / 18);
    for (let i = 0; i <= 36; i++) {
      const bx = 27 + i, by = 45 - i;
      dot(bx, by, "W");
      if (flicker && i > 2 && i < 35) {
        dot(bx - 1, by, "W");
        dot(bx, by + 1, "i");
      }
      if (Math.sin(i * 0.7 + t * 0.9) > 0.6) {
        dot(bx - 2, by - 1, pulseE > 0 ? "i" : "e");
        dot(bx + 2, by + 1, pulseE > 0 ? "e" : "c");
      }
    }
    paint(hilt);
    if (t % 6 < 3) shine(62, 10, t % 6 === 1 ? 2 : 1, "W");
    return canvas;
  };
})();
return beamblade_16bit;
},
function(){
const plasmarifle_16bit = (() => {
  // プラズマライフル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", F: "#fffbd0",
    K: "#201729", S: "#788eb7", T: "#f79f2a", W: "#fffefb",
    Y: "#ffed76", d: "#2c2938", g: "#413e52", m: "#5f5d74",
    o: "#ff641f", s: "#86869e"
  };

  const rifle = { x: 6, y: 17, rows: [
    "...............KKKKKKKKKKKKKKKKKKKK........................",
    "..............KCCCCCCCCCCCCCCCCCCCCK.......................",
    "..............KCCCCCCCCCCCCCCCCCCCCCK......................",
    ".............KBBBBBBBBBBBBBBBBBBBBBBK......................",
    "............KKBBBBBBBBBBBBBBBBBBBBBBBKKKKKKKKKK............",
    "...........KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK..KKKKKKKK.",
    "...........KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKssdssdssK",
    "...........KCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCKssdssdssK",
    "...........KCCCCCCCCCCCCCddooddooddooddoodddCCCCCCssdssdssK",
    "...........KCCCCCCCCCCCCCddooddooddooddoodddCCCCCCmmdmmdmmK",
    "........KKKKAAAAAAAAAAAAAddYYddYYddYYddYYdddAAAAAAmmdmmdmmK",
    ".KKKKKKKssssAAAAAAAAAAAAAddFFddFFddFFddFFdddAAAAAAmmdmmdmmK",
    "KsssssssssssAAAAAAAAAAAAAddYYddYYddYYddYYdddAAAAAAmmdmmdmmK",
    "KsssssssssssSSSSSSSSSSSSSddooddooddooddoodddSSSSSSggdggdggK",
    "KmmmmmmmmmmmSSSSSSSSSSSSSddooddooddooddoodddSSSSSSggdggdggK",
    "KmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmggdggdggK",
    "KmmmmmmmmmmmmgggggggggggggggggggggggggggggggggggggggdggdggK",
    "KmmmmmmmmmmmmgggggggggggggggggggggggggggggggggggggggdggdggK",
    "KmmmmmmmmmmmmgggggggggggggggggggggggggggggggggggggggKKKKKK.",
    "KggggggggggggdddddddddddddddddddddddddddddddddddddddK......",
    "KggggggggggggdddddddddddddddddddddddddddddddddddddddK......",
    "KgggggggggggggKggddddggKKKKKKggKKKKKKKKKKKKKKKKKKKKK.......",
    "KgggggggggggggKggddddggK....KggK...........................",
    "KgggggggggggKKKggddddggKKKKKKggK...........................",
    "KgggggggggKK..KggddddggggggggggK...........................",
    "KgggggggKK...KgggddddKKKKKKKKKK............................",
    ".KKgggKK.....KgggddddK.....................................",
    "...KKK.......KgggdddK......................................",
    ".............KgggdddK......................................",
    "............KggggdddK......................................",
    "............KggggddK.......................................",
    "............KggggddK.......................................",
    "............KggggddK.......................................",
    ".............KKKKKK........................................"
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 1, y + 2, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = 2 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = 2 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 1.0);
    paint(rifle, 0, dy);
    // 4 orange plasma coils pulse sequentially rear-to-muzzle!
    for (let i = 0; i < 4; i++) {
      const cx = 33 + i * 4;
      const phase = ((t / 48) * 4 - i + 4) % 4;
      const bright = phase < 1.1;
      for (let py = 25; py <= 31; py++) {
        const col = bright
          ? (py >= 27 && py <= 29 ? "W" : "Y")
          : (py === 28 ? "Y" : (py >= 27 && py <= 29 ? "T" : "o"));
        dot(cx, py + dy, col);
        dot(cx + 1, py + dy, col);
      }
    }
    return canvas;
  };
})();
return plasmarifle_16bit;
},
function(){
const laserpistol_16bit = (() => {
  // レーザーピストル　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", E: "#bd1734",
    K: "#201729", M: "#7a1536", P: "#ff7f7d", R: "#f33743",
    S: "#788eb7", W: "#fffefb", d: "#2c2938", g: "#413e52",
    m: "#5f5d74"
  };

  const pistol = { x: 10, y: 16, rows: [
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".........KKWWWWWWWWWWWWWWWWWWWWWWWWWWKK........",
    ".......KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.......",
    ".....KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK......",
    "...KKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCK.....",
    "..KCCCCRRRCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCKKKK.",
    "..KCCCCRRRCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCRRRRK",
    "..KCCCCCCCCCCCMMMMMMMMMMMMMMMMMMCCCCCCCCCCRRRRK",
    ".KAAAAAAAAAAAAMRRRRRRRRRRRRRRRRMAAAAAAAAAARRRRK",
    ".KAAAAAAAAAAAAMMMMMMMMMMMMMMMMMMAAAAAAAAAAEEEEK",
    ".KAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEEEEK",
    "KAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEEEEK",
    ".KSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK.",
    ".KSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK....",
    "..KSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK.....",
    "..KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK......",
    "...KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK........",
    "....KmmggggggBBBBBBBBBBKKKKKKKKKKKKKKK.........",
    "....KmmggggggBBKKKKKKBBK.......................",
    "....KmmggggggBBK....KBBK.......................",
    "....KmmggggggBBK....KBBK.......................",
    "....KmmggggggBBKKKKKKBBK.......................",
    "...KmmmggggggBBBBBBBBBBK.......................",
    "...KmmmggggggBBBBBBBBBBK.......................",
    "...KmmmdddddddKKKKKKKKK........................",
    "...KmmmdddddddK................................",
    "...KmmmddddddK.................................",
    "...KmmmddddddK.................................",
    "..KmmmmddddddK.................................",
    "..KmmmmddddddK.................................",
    "..KmmmmddddddK.................................",
    "..KmmmmdddddK..................................",
    "..KmmmmdddddK..................................",
    "..KmmmmdddddK..................................",
    ".KmmmmmdddddK..................................",
    "..KKKKKKKKKK..................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + -1, y + -2, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = -1 + dx, oy = -2 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = -1 + dx, oy = -2 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    paint(pistol);
    // White-silver body specular sheen
    if (t >= 4 && t <= 26) {
      sheen(pistol, 16 + (t - 4) * 1.9, 0.35, 3.0, function(ch, d) {
        if (ch !== "C" && ch !== "A" && ch !== "S") return null;
        return d < 1.5 ? "W" : "C";
      });
    }
    // Red glowing slits pulsing rhythmically
    const gp = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI / 20);
    const col = gp > 0.72 ? "W" : (gp > 0.4 ? "P" : "R");
    for (let x = 25; x <= 40; x++) dot(x, 24, gp > 0.85 && x > 30 && x < 36 ? "W" : col);
    for (let y = 23; y <= 26; y++) dot(54, y, col);
    if (gp > 0.8) shine(54, 24, 1, "P");
    return canvas;
  };
})();
return laserpistol_16bit;
},
function(){
const railgun_16bit = (() => {
  // レールガン　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", K: "#201729", S: "#788eb7",
    W: "#fffefb", b: "#2c62bd", c: "#4498eb", d: "#2c2938",
    e: "#7fd4ff", g: "#413e52", i: "#ccf3ff", m: "#5f5d74",
    s: "#86869e", z: "#182147"
  };

  const gun = { x: 5, y: 19, rows: [
    ".........KKKKKKKKKKKKKK........................................",
    "........KAAAAAAAAAAAAAAK.......................................",
    "........KAAAAAAAAAAAAAAAK......................................",
    ".......KBBBBBBBBBBBBBBBBK......................................",
    ".......KBBBBBBBBBBBBBBBBBK.....................................",
    "........KKKKKKKKKKKKKKKKK.KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKKsssssssssssssKKKsSsssssssSsssssssSsssssssSsssssssSssK",
    "KsssssssssssssssssssssssssmSmmmmmmmSmmmmmmmSmmmmmmmSmmmmmmmSmmK",
    "KsssssssssssssssssssssssssmSmmmmmmmSmmmmmmmSmmmmmmmSmmmmmmmSmmK",
    "KmmmmmmmmmmmmmmmmmmmmmmmmmgSgggggggSgggggggSgggggggSgggggggSggK",
    "KmmmmmmmmmmmmmmmmmmmmmmmmmgSgbbgggbbgggbbggSbbgggbbSggbbgggSggK",
    "KmmmmmmmmmmmmmmmmmmmmmmmmmmKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KmmmmzzmmzzmmzzmmzzmmzzmmmmK...................................",
    "KmmmmzzmmzzmmzzmmzzmmzzmmmmK...................................",
    "KggggzzggzzggzzggzzggzzggggK...................................",
    "KggggzzggzzggzzggzzggzzggggKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KggggzzggzzggzzggzzggzzgggmBmbbmmmbbmmmbbmmBbbmmmbbBmmbbmmmBmmK",
    "KgggggggggggggggggggggggggmBmmmmmmmBmmmmmmmBmmmmmmmBmmmmmmmBmmK",
    "KggggggggggggggggggggggggggBgggggggBgggggggBgggggggBgggggggBggK",
    "KddddddddddddddddddddddddddBdddddddBdddddddBdddddddBdddddddBddK",
    "KddddddddddddddddddddddddddBdddddddBdddddddBdddddddBdddddddBddK",
    ".KKKKKKKKKKddddddddddddddddKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..........KdddddddKKKKKKKKK....................................",
    "..........KdddddddK............................................",
    "..........KddddddK.............................................",
    "..........KddddddK.............................................",
    ".........KddddddK..............................................",
    ".........KddddddK..............................................",
    ".........KdddddK...............................................",
    ".........KdddddK...............................................",
    "..........KKKKK................................................"
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 1, y + 3, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = 3 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = 3 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    paint(gun);
    // 5 blue charge indicator bars light up one by one!
    const lit = Math.min(5, Math.floor(t / 7));
    for (let i = 0; i < lit; i++) {
      const bx = 10 + i * 4;
      const col = i === lit - 1 ? "i" : "e";
      for (let py = 31; py <= 35; py++) {
        dot(bx, py, py === 33 && i === 4 ? "W" : col);
        dot(bx + 1, py, "c");
      }
    }
    // Tiny blue spark zips forward between parallel rails once charged!
    if (t >= 34 && t <= 50) {
      const sx = 33 + Math.round((t - 34) * 2.0);
      dot(sx, 32, "W");
      dot(sx - 1, 31, "e");
      dot(sx - 2, 33, "e");
      dot(sx + 1, 32, "i");
      if (t % 2 === 0) shine(sx, 32, 1, "i");
    }
    return canvas;
  };
})();
return railgun_16bit;
},
function(){
const stunbaton_16bit = (() => {
  // スタンバトン　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", K: "#201729", S: "#788eb7",
    W: "#fffefb", c: "#4498eb", d: "#2c2938", e: "#7fd4ff",
    g: "#413e52", i: "#ccf3ff", m: "#5f5d74", s: "#86869e"
  };

  const baton = { x: 6, y: 5, rows: [
    "...............................................K..........",
    "..............................................KWK.........",
    ".............................................KWWWK........",
    "............................................KWWWWWK.......",
    "...........................................KCCWWWK........",
    "..........................................KCCSSWK.........",
    ".........................................KCCSSSK..........",
    "........................................KCCSSSK.......K...",
    ".......................................KCCSSSK.......KWK..",
    "......................................KCCSSSK.......KWWWK.",
    ".....................................KCCSSSK.......KWWWWWK",
    "....................................KCCSSSK.......KCCWWWK.",
    ".....................................KSSSsK......KCCSSWK..",
    ".....................................KsSsssK....KCCSSSK...",
    "....................................KsssssmmK..KCCSSSK....",
    "...................................KsssssmmmgKKCCSSSK.....",
    "..................................KsssssmmmgggCCSSSK......",
    "...................................KsssmmmgggCCSSSK.......",
    "..................................KWWsmmmgggCCSSSK........",
    ".................................KWWWCmmgggggSSSK.........",
    "................................KWWWCAAgggggKKSK..........",
    "...............................KWWWCAASSgggK..K...........",
    "..............................KWWWCAASSSKgK...............",
    ".............................KWWWCAASSSK.K................",
    "............................KWWWCAASSSK...................",
    "...........................KWWWCAASSSK....................",
    "..........................KWWWCAASSSK.....................",
    ".........................KWWWCiASSSK......................",
    "........................KWWWCeASSSK.......................",
    "....................KK.KWWWCAASSSK........................",
    "...................KssKWWWCAASSSK.........................",
    "..................KsssWWWCAASSSK..........................",
    ".................KsssWWWCAASSSK...........................",
    "................KsssssWCAASSSK............................",
    "................KssssggAASSSK.............................",
    ".................KssggggSSSK..............................",
    "................KmmggggddSddK.............................",
    "...............KdmmgggddddddK.............................",
    "..............KmmdgggddddddK..............................",
    ".............KdmmgdgggddddK...............................",
    "............KmmdgggdggKddK................................",
    "...........KdmmgdgggdK.KK.................................",
    "..........KmddgggdggK.....................................",
    ".........KdmmddgggdK......................................",
    "........KmddggddggK.......................................",
    ".......KmmmddggddK........................................",
    "......KmdmggddggK.........................................",
    ".....KmmmdgggddK..........................................",
    "....KmdmggdgggK...........................................",
    "...KmmmdgggdgK............................................",
    "..KdAmggdgggK.............................................",
    ".KAAAAgggdgK..............................................",
    ".KAAAgggggK...............................................",
    "KAAAgggggK................................................",
    ".KAggggdK.................................................",
    ".KgggggK..................................................",
    "..KKgKK...................................................",
    "....K....................................................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + -1, y + 0, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = -1 + dx, oy = 0 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = -1 + dx, oy = 0 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    paint(baton);
    // Crackling blue-white electric spark arcing between two prongs (54,7) & (61,14)!
    const step = t % 6;
    const pts = step < 2
      ? [[54,8],[56,11],[58,9],[60,13]]
      : (step < 4
        ? [[53,9],[56,10],[57,13],[60,14]]
        : [[55,8],[57,9],[58,12],[61,13]]);
    for (let i = 0; i < pts.length; i++) {
      const [px, py] = pts[i];
      dot(px, py, i % 2 === 0 ? "W" : "i");
      dot(px + (step % 2 ? 1 : -1), py, "e");
    }
    if (step === 1 || step === 4) shine(57, 11, 2, "i");
    dot(35, 33, t % 12 < 6 ? "i" : "c");
    return canvas;
  };
})();
return stunbaton_16bit;
},
function(){
const energyshield_16bit = (() => {
  // エネルギーシールド　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", K: "#201729", S: "#788eb7",
    W: "#fffefb", b: "#2c62bd", c: "#4498eb", e: "#7fd4ff",
    i: "#ccf3ff"
  };

  const shield = { x: 14, y: 8, rows: [
    ".....bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb.....",
    "....biiiiiiiiiiiiiiiiiiiiiiiiiiiiiiib....",
    "....biiiiiiiiiiiiiiiiiiiiiiiiiiiiiiib....",
    "...biibbbbebbbbbbbbbebbbbbbbbbebbbbiib...",
    "...biib..beb.......beb.......beb..biib...",
    "...biib..beb.......beb.......beb..biib...",
    "...biib..beb.......beb.......beb..biib...",
    "...biib..beb.......beb.......beb..biib...",
    "..biibbbbbebbbbbbbbbebbbbbbbbbebbbbbiib..",
    "..biieeeeeeeeeeeeeeeeeeeeeeeeeeeeecciib..",
    "..biieebbbbbbbeeebbbbbbbeeebbbbbbbcciib..",
    "..biieb.......beb.......beb.......bciib..",
    ".biibeb.......beb.......beb.......bcbiib.",
    ".biibeb.......beb.......beb.......bcbiib.",
    ".biibeb.......beb.......beb.......bcbiib.",
    ".biibeb.......beb.......beb.......bcbiib.",
    ".biibebbbbbbbbbebbbbbbbbbebbbbbbbbbcbiib.",
    "biieeeeeeeeeeeeeeeeeeeeeeecccccccccccciib",
    "biibbbbbbeeebbbbbbbeeebbbbbbbcccbbbbbbiib",
    "biib.....beb.......beb.......bcb.....biib",
    ".biib....beb.......beb.......bcb....biib.",
    ".biib....bebKKKKKKKbebKKKKKK.bcb....biib.",
    "..bccb...bebWWWWWWWWWWWWWWWWKbcb...bccb..",
    "..bccb...bebCCCCCCCeeeCCCCCCKbcb...bccb..",
    "...bccbbbbebAAAAAAeWWWeAAAAAbbcbbbbccb...",
    "...bcceeeeeeAAAAAAeWWWeAAAAAcccccccccb...",
    "....bccbbbbbSSSSSSeWWWeSSSSSbbbbbbccb....",
    "....bccb...KSSSSSSSeeeSSSSSSK....bccb....",
    "....bccb...KSSSSSSSSSSSSSSSSK....bccb....",
    ".....bccb...KKbcbKKKKKKKbcbK....bccb.....",
    ".....bccb.....bcb.......bcb.....bccb.....",
    "......bccb....bcb.......bcb....bccb......",
    "......bccbbbbbbcbbbbbbbbbcbbbbbbccb......",
    ".......bcccccccccccccccccccccccccb.......",
    ".......bccccbbbbbbbcccbbbbbbbccccb.......",
    "........bccb.......bcb.......bccb........",
    ".........bccb......bcb......bccb.........",
    ".........bccb......bcb......bccb.........",
    "..........bccb.....bcb.....bccb..........",
    "..........bccb.....bcb.....bccb..........",
    "...........bccbbbbbbcbbbbbbccb...........",
    "...........bcccccccccccccccccb...........",
    "............bccccbbbbbbbccccb............",
    ".............bccb.......bccb.............",
    ".............bccb.......bccb.............",
    "..............bccb.....bccb..............",
    "...............bccb...bccb...............",
    "...............bccbbbbbccb...............",
    "................bcccccccb................",
    ".................bcccccb.................",
    "..................bbbbb.................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 0, y + 1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 0 + dx, oy = 1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 0 + dx, oy = 1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(shield);
    // White light wave sweeps smoothly upward across hexagonal grid!
    const waveY = 58 - Math.round((t / 48) * 52);
    const rows = shield.rows;
    for (let j = 0; j < rows.length; j++) {
      const y = shield.y + j;
      if (Math.abs(y - waveY) > 3) continue;
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "e" || ch === "c" || ch === "i") {
          dot(shield.x + i, y, Math.abs(y - waveY) <= 1 ? "W" : "i");
        }
      }
    }
    if (t % 12 < 6) shine(34, 33, t % 6 === 2 ? 2 : 1, "W");
    return canvas;
  };
})();
return energyshield_16bit;
},
function(){
const flamethrower_16bit = (() => {
  // 火炎放射器　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", E: "#bd1734", G: "#ffc523", K: "#201729",
    M: "#7a1536", O: "#d97a12", P: "#ff7f7d", R: "#f33743",
    S: "#788eb7", W: "#fffefb", Y: "#ffed76", b: "#2c62bd",
    c: "#4498eb", d: "#2c2938", e: "#7fd4ff", g: "#413e52",
    i: "#ccf3ff", m: "#5f5d74", r: "#ffd0c4", s: "#86869e"
  };

  const gun = { x: 7, y: 16, rows: [
    "...........KKKKKKKKKKKKKKKKKKKKKK.....................",
    "..........KmggmmmmmmmmmmmmmmmmggmK....................",
    "..........KmggmmmmmmmmmmmmmmmmggmK..........KKKKKKKKK.",
    "...........KggKKKKKKKKKKKKKKKKggK..........KAAAAAAAAAK",
    "....KKKKKKKKggKKKKKKKKKKKKKYYYYgKKKKKKKKKKKKAAAAAAAAAK",
    "...KssssssssggsssssssssssssYYYYgssssssssssssAAAAAAAAAK",
    "...KssssssssggsssssssssssssYYYYgssssssssssssAAAAAAAAAK",
    "...KmmmmmmmmmmmmmmmmmmmmmmmYYYYmmmmmmmmmmmmmmmmdmmdmmK",
    "...KmmmmmmmmmmmmmmmmmmmmmmmGGGGmmmmmmmmmmmmmmmmmmmmmmK",
    "...KmmmmmmmmmmmmmmmmmmmmmmmGGGGmmmmmmmmmmmmmmmmmmmmmmK",
    "...KgggggggggggggggggggggggGGGGgggggggggggggmmmmmmmmmK",
    "...KgggggggggggggggggggggggGGGGgggggggggggggmmmdmmdmmK",
    "...KgggggggggggggggggggggggOOOOggggggggggggggggggggggK",
    "...KdddddddddddddddddddddddOOOOdddddddddddddgggggggggK",
    "...KdddddddddddddddddddddddOOOOdddddddddddddgggggggggK",
    "..KmmdddddKKKKKKKKKKKKKKKKKOOOOKKKKKKmmdddKKgggggggggK",
    "..KmmdddddK.KKPPPSSSPPPKK..KKKK.....KmmdddKKgggggggggK",
    "..KmmdddddKKPPPPPSSSPPPSSKK........KmmdddK..KKKKKKKKK.",
    "..KmmdddddPPPWrPPSSSPPPSSPPK......KmmdddK.............",
    "..KmmddddRRRRRRRRSSSRRRSSRRRK....KmmdddK..............",
    "..KmmdddRRRRRRRRRSSSRRRSSRRRRK..KmmmdddK..............",
    "..KmmdddRRRRRRRRRSSSRRRSSRRRRK..KmmdddK...............",
    ".KmmmdddRRRRRRRRRSSSRRRSSRRRRK.KmmdddK................",
    ".KmmmddmEEEEEEEEESSSEEESSEEEEKKmmdddK.................",
    ".KmmmddmEEEEEEEEESSSEEESSEEEEKmmdddK..................",
    ".KmmmdddmEEEEEEEESSSEEESSEEEKmmddddK..................",
    ".KmmmdddddMMMMMMMSSSMMMSSMMKmmddddK...................",
    ".KmmmddddddmMMMMMSSSMMMSSKmmmddddK....................",
    ".KmmmdddddddmmMMMSSSMMMKKmmmddddK.....................",
    "KmmmmdddKKddddmmmmmmKmmmmmmddddK......................",
    ".KKKKKKK..KdddddmmmmmmmmmddddKK.......................",
    "...........KKdddddddddddddddK.........................",
    ".............KKdddddddddddKK..........................",
    "...............KKKKdddKKKK............................",
    "...................KKK................................"
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 1, y + 2, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = 2 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 1 + dx, oy = 2 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const vib = (t % 4 === 0) ? 1 : 0;
    paint(gun, 0, vib);
    // Tiny bright blue pilot flame swaying gently at nozzle tip! (NO flame jet)
    const sway = Math.round(Math.sin(t * 2 * Math.PI / 18) * 1.2);
    const fx = 61, fy = 26 + vib;
    dot(fx, fy, "b"); dot(fx + 1, fy, "c"); dot(fx + 2, fy, "e");
    dot(fx + 1, fy - 1, "c"); dot(fx + 2, fy - 1, "i");
    dot(fx + 2, fy - 2 + sway, "e"); dot(fx + 3, fy - 1 + sway, "W");
    dot(fx + 3, fy - 2 + sway, "i");
    dot(fx + 1, fy + 1, "b"); dot(fx + 2, fy + 1, "c");
    dot(fx + 3, fy, "c");
    return canvas;
  };
})();
return flamethrower_16bit;
},
function(){
const rocketlauncher_16bit = (() => {
  // ロケットランチャー　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", E: "#bd1734", G: "#ffc523",
    K: "#201729", O: "#d97a12", P: "#ff7f7d", Q: "#233326",
    R: "#f33743", S: "#788eb7", W: "#fffefb", X: "#3b5737",
    Y: "#ffed76", Z: "#5b8248", d: "#2c2938", g: "#413e52",
    m: "#5f5d74", s: "#86869e"
  };

  const bazooka = { x: 6, y: 15, rows: [
    "..................KKKKKKKKKKKKK...............................",
    ".................KmmmmmmmmmmmmmKK.............................",
    ".................KmmmmmmmmmmmPPPPK............................",
    ".................KmmmmmmmmmmmPPPPK............................",
    ".................KgggggggggggPWPPK............................",
    ".................KgggggggggggRRRRK............................",
    ".................KgggggggggggRRRRK............................",
    ".................KgggggggggggRRRRK............................",
    ".................KgggggggggggEEEEK............................",
    ".................KgggggggggggEEEEK...............KKKK.........",
    ".KK..............KgggggggggggEEEEK..............KmmmmK........",
    "KZZKK.KKKKKKKKKKKKgggggggggggggKKKKKKKKKKKKKKKKKKmmmmK........",
    "KZZZZKZZZZZZZZZZsZZZZZZZZZZZZZZZsZZZZZZZZZZYYYZZZmmmmK........",
    "KZZZZZZZZZZZZZZZsZZZZZZZZZZZZZZZsZZZZZZZZZZYYYZZZmmmmK........",
    "KZZZZZZZZZZZZZZZsZZZZZZZZZZZZZZZsZZZZZZZZZZYYYZZZmmmWWK.......",
    "KZZZZZXXXXXXXXXXsXXXXXXXXXXXXXXXsXXXXXXXXXXYYYXXXmmmWWWKK.....",
    "KZZZZZXXXXXXXXXXsXXXXXXXXXXXXXXXsXXXXXXXXXXYYYXXXdddCCCCCK....",
    "KXXXXXXXXXXXXXXXsXXXXXXXXXXXXXXXsXXXXXXXXXXGGGXXXdddCCCCCCKK..",
    "KXXXXXXXXXXXXXXXsXXXXXXXXXXXXXXXsXXXXXXXXXXGGGXXXdddCCCCCCCCK.",
    "KXXXXXXXXXXXXXXXsXXXXXXXXXXXXXXXsXXXXXXXXXXGGGXXXdddAAAAAAAAAK",
    "KXXXXXXXXXXXXXXXsXXXXXXXXXXXXXXXsXXXXXXXXXXGGGXXXdddAAAAAAAAK.",
    "KXXXXXQQQQQQQQQQsQQQQQQQQQQQQQQQsQQQQQQQQQQGGGQQQdddAAAAAAKK..",
    "KXXXXXQQQQQQQQQQsQQQQQQQQQQQQQQQsQQQQQQQQQQGGGQQQdddSSSSSK....",
    "KXXXXXQQQQQQQQQQsQQQQQQQQQQQQQQQsQQQQQQQQQQOOOQQQdddSSSKK.....",
    "KQQQQQQQQQQQQQQQsQQQQQQQQQQQQQQQsQQQQQQQQQQOOOQQQdddSSK.......",
    "KQQQQQQQQQQQQQQQsQQQQQQQQQQQQQQQsQQQQQQQQQQOOOQQQddddK........",
    "KQQQQQQQQQQQQQQQsQQQQQQQQQQQQQQQsQQQQQQQQQQOOOQQQddddK........",
    "KQQQQQQKKKKKKKKKKgggddddddKKKKKKKKgggdddKKKKKKKKKddddK........",
    "KQQQQKK.........KgggddddddK......KgggdddK.......KddddK........",
    "KQQKK...........KgggddddddK......KgggdddK........KKKK.........",
    ".KK.............KgggdddddK.......KgggdddK.....................",
    "...............KggggdddddK.......KgggdddK.....................",
    "...............KggggdddddK.......KgggdddK.....................",
    "...............KggggddddK........KgggdddK.....................",
    "...............KggggddddK........KgggdddK.....................",
    "...............KggggddddK.........KKKKKK......................",
    "................KKKKKKKK......................................"
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + -1, y + 3, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = -1 + dx, oy = 3 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = -1 + dx, oy = 3 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const dy = Math.round(Math.sin(t * Math.PI / 22) * 1.2);
    paint(bazooka, 0, dy);
    // Red optic sight lens blinks cleanly
    const on = (t % 22) < 11;
    if (on) {
      for (let py = 18; py <= 24; py++) {
        dot(36, py + dy, py < 21 ? "W" : "P");
        dot(37, py + dy, "R");
      }
    }
    if (t >= 14 && t <= 22) shine(65, 34 + dy, 1, "W");
    return canvas;
  };
})();
return rocketlauncher_16bit;
},
function(){
const throwingknife_16bit = (() => {
  // 投げナイフ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    E: "#bd1734", K: "#201729", M: "#7a1536", P: "#ff7f7d",
    R: "#f33743", S: "#788eb7", W: "#fffefb"
  };

  const knife = { x: 5, y: 25, rows: [
    ".........................KKKKKKKKKKKK...................",
    "....KKKKK...............KWWWWWWWWWWWWKKK................",
    "...KCCCCCK.............KKCCCCCCCCCCCCCCCKKK.............",
    "..KCCCCCCAKKKKKKKKKKKKKCCCCCCCCCCCCCCCCCCCCKKK..........",
    ".KCCCCCCAAAPPMPPMPPMPPMCCCCCCCCCCCCCCCCCCCCCCCKKK.......",
    "KCCCCKKKAABPPMPPMPPMPPMCCWWWWWWWWWWWWWWWWWWWWWWWWKKK....",
    "KCCCK...KBBRRMRRMRRMRRMSSWWWWWWWWWWWWWWWWWWWWWWWWWWWKKK.",
    "KCCCK...KBBRRMRRMRRMRRMSSAAABBBBBBBBBBBAAAAAAAAAAAAAAAAK",
    "KCCCK...KBBRRMRRMRRMRRMSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK.",
    "KCCAAKKKBBBEEMEEMEEMEEMDDSSSSSSSSSSSSSSSSSSSSSSSSKKK....",
    ".KAAABBBBBBEEMEEMEEMEEMDDBBBBBBBBBBBBBBBBBBBBBKKK.......",
    "..KABBBBBBKKKKKKKKKKKKKDDBBBBBBBBBBBBBBBBBBKKK..........",
    "...KBBBBBK.............KKBBBBBBBBBBBBBBBKKK.............",
    "....KKKKK...............KDDDDDDDDDDDDKKK................",
    ".........................KKKKKKKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === "." || !palette[color]) return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 0, y + 1, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = 0 + dx, oy = 1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = part.y + j + oy;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(part.x + i + ox, py, 1, 1);
        }
      }
    }
  }

  function shine(x, y, radius, color = "W") {
    if (radius <= 0) {
      dot(x, y, color);
      return;
    }
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2) + 1;
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2) + 1;
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function sheen(part, pos, slope, width, mapFn, dx = 0, dy = 0) {
    const ox = 0 + dx, oy = 1 + dy;
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === "." || ch === "K") continue;
        const x = part.x + i;
        const d = x + y * slope - pos;
        if (d >= 0 && d <= width) {
          const nc = mapFn(ch, d, x, y);
          if (nc) {
            ctx.fillStyle = palette[nc];
            ctx.fillRect(x + ox, y + oy, 1, 1);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const ang = 0.09 * Math.sin(t * Math.PI / 10) * pulse(t, 2, 8, 22, 30);
    tilt(knife, 32, 32, ang);
    if (t >= 10 && t <= 26) {
      const kx = Math.round(33 + (t - 10) * 1.6);
      dot(kx, 29, "W"); dot(kx + 1, 30, "W"); dot(kx, 30, "C");
      if (kx >= 56) shine(58, 32, 2, "W");
    }
    return canvas;
  };
})();
return throwingknife_16bit;
}
]);
