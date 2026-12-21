window.pixelBatch("2581-16bit",[
function(){
const worldtreeleaf_16bit = (() => {
  // 世界樹の葉　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#fffbd0", "C": "#201729", "D": "#c4ffd6", "E": "#6cf09b",
    "F": "#ffc523", "G": "#22c975", "H": "#ffed76", "I": "#008f54", "J": "#045740",
    "K": "#ad531d"
  };

  const leaf = { x: 8, y: 13, rows: [
    "...........................CC......CCCCCCCCC..",
    "......................CCCCCCCCCCCCCCCCCCCCCCC.",
    ".................CCCCCCCCCCDDCCCCCCDDDDDDDDECC",
    "..............CCCCCCCCDDDDDDDDDDDDDDFFFEEEEGCC",
    "............CCCCCDDDDDDDDDDEEEDDDDDFFEEEEEEGCC",
    "..........CCCCDDDDEEDDDDDDEEEEEDDDEFEEEEHHGICC",
    ".........CCCDDDDDEEEEDDDDEEEEEEDDEFFEEEHHGGICC",
    ".......CCCDDDDDDEEEEDDDDDEEEEFFFEEFEEGHHGGIICC",
    "......CCCEDDDDDDEEEDDDDDEEEEFFEEEEFEGHGGGGFICC",
    ".....CCEEEEDDDDEEEDEEEDEEEEEFEEEEEFGHGGGGGFICC",
    ".....CCEEEEDDDDEEDEEEEEEEEEEFEEEEEFHGGGGFFIICC",
    "....CCEEEEEDDDEDDEEEEEEEEEEEFEEEEEFFFFFFFGGICC",
    "...CCDEEEEEDDEEDEEEEEEEEEEEEFEEEEHHGGGGGGGGICC",
    "...CCDEEEEEDDEDEEEEEEEFFFGGEFEEEHEGGGGGGGGGCC.",
    "..CCDEEEEEEEEDDEEEEEEFEEEGGGFEEHEEEGGGFGGGICC.",
    "..CCDEEEEEEEDDEEEEEEEFEEGGGGFEHEEGGGGGFGGIICC.",
    "..CCEEEEEEEDDEEEEEEEEFEEGGGGFFEGGGGGGFFIIIICC.",
    "..CCEEEEEEEDEEEEEEEEEFEGGGGGHFFFFFFFFFIIIIICC.",
    ".CCDEEEEEEEEEEEGEEEEEFEGGGGHGGGGGGGGIIIIIIICC.",
    ".CCDEEEEEEEEEEEGGEEEEFGGGGHGGGGGGGGIIIIIIIICC.",
    ".CCEEEEEEEEEEEGGFFFEEFGGGHGGGGGGGGGGGIIIIIICC.",
    ".CCEEEEEEEEEEEGFFEEEEFFGFGGGGGGGFGGGGGGGIIICC.",
    ".CCEEEEEEEEEEGGFGEEEEGFFGGGGGGGGFGGGGGGGIIICC.",
    "..CCEEEEEEEEEGGFGEEEGGFFFGGGGGGGFGGGGGGGIIICC.",
    "..CCEEEEEEEEGGGFGEEEGFGGFFFFFFFFFGGGGGIIIICC..",
    "..CCEEEEEEEEGGGFGEEGFGGGGGGGGGGGGGGGIIIIIICC..",
    "..CCEEEEEEEGGGGFGGGFGGGGGGGGGGGGGGIIIIIIIICC..",
    "..CCEEEEEEEGGGGFGGFGGGGGGFGGGGGIIIIIIIIIIICC..",
    "...CCEEEEEEGGGGFFFGGGGGGGFGGGIIIIIIIIIIIIICC..",
    "...CCEEEEEGGGGGFFFGGGGGGFFIIIIIIIIIIIIIIICC...",
    "...CCEEEEEGGGGGFGFFFFFFFFIIIIIIIIIIIIIIIICC...",
    "...CCEEEEGGGGGFGGGGGIIIIIIIIIIIIIIIIIIIIICC...",
    "....CCEEEGGGGFGGGIIIIIIIIIIIIIIIIIIIIIIICC....",
    "....CCEEEGGFFGGIIIIIIIIIIIIIGIIIIIIIIIIICC....",
    ".....CCEGGFFGGIIIIIIGGGGGGGGGGIIIIIIIIICC.....",
    ".....CCEGFFGGGGGGGGGGGGGGGGIIIIIIIIIIIICC.....",
    "......CCGGGGGGGGGGGGGGGGIIIIIIIIIIIIIJCC......",
    ".....CCFCGGGGGGGGGGIIIIIIIIIIIIIIIIJJCC.......",
    "....CCFKCCIIIIIIIIIIIIIIIIIIIIIIIJJJCC........",
    "...CCFKCCCCCIIIIIIIIIIIIIIIIIIIIIIICC.........",
    "..CCFKCC..CCCCJIIIIIIIJJJJJIIIIIIICC..........",
    ".CCFKCC.....CCCCCCJJJJJJJJIIIIIICCC...........",
    "CCFKCC........CCCCCCCCCJJIIICCCCCC............",
    "CCKCC.............CCCCCCCCCCCCCC..............",
    ".CCC...................CCCCC..................",
    "..C..........................................."
  ] };

  const veins = { x: 17, y: 16, rows: [
    "...........................FFF....",
    "..........................FF......",
    "..........................F....FF.",
    ".........................FF...FF..",
    "....................FFF..F...FF...",
    "...................FF....F..F....F",
    "...................F.....F.F.....F",
    "...................F.....FF....FF.",
    "...................F.....FFFFFFF..",
    "...................F....FF........",
    ".............FFF...F...F..........",
    "............F......F..F......F....",
    "............F......F.F.......F....",
    "............F......FF.......FF....",
    "............F......FFFFFFFFFF.....",
    "............F.....F...............",
    "............F....F................",
    ".......FFF..F...F.................",
    "......FF....FF.F.......F..........",
    "......F......FF........F..........",
    "......F......FFF.......F..........",
    "......F.....F..FFFFFFFFF..........",
    "......F....F......................",
    "......F...F.......................",
    "......F..F......F.................",
    "......FFF.......F.................",
    "......FFF......FF.................",
    "......F.FFFFFFFF..................",
    ".....F............................",
    "....F.............................",
    "..FF..............................",
    ".FF...............................",
    "FF................................"
  ] };

  function dot(x, y, ch) {
    if (!ch || ch === ".") return;
    const c = palette[ch];
    if (!c) return;
    const px = Math.round(x), py = Math.round(y);
    if (px < 0 || px >= 66 || py < 0 || py >= 66) return;
    ctx.fillStyle = c;
    ctx.fillRect(px, py, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = part.x + Math.round(dx);
    const oy = part.y + Math.round(dy);
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = oy + j;
      if (py < 0 || py >= 66) continue;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const px = ox + i;
        if (px < 0 || px >= 66) continue;
        ctx.fillStyle = palette[ch];
        ctx.fillRect(px, py, 1, 1);
      }
    }
  }

  function paintRot(part, cx, cy, ang, dx = 0, dy = 0) {
    const rows = part.rows;
    const h = rows.length;
    if (!h) return;
    const w = rows[0].length;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const x0 = part.x, y0 = part.y;
    const r = Math.ceil(Math.hypot(Math.max(Math.abs(cx - x0), Math.abs(x0 + w - cx)), Math.max(Math.abs(cy - y0), Math.abs(y0 + h - cy)))) + 1;
    const ox = Math.round(dx), oy = Math.round(dy);
    const minY = Math.max(0, Math.floor(cy - r + oy));
    const maxY = Math.min(65, Math.ceil(cy + r + oy));
    const minX = Math.max(0, Math.floor(cx - r + ox));
    const maxX = Math.min(65, Math.ceil(cx + r + ox));
    for (let py = minY; py <= maxY; py++) {
      const ry = py - cy - oy;
      for (let px = minX; px <= maxX; px++) {
        const rx = px - cx - ox;
        const sx = Math.round(rx * cos + ry * sin + cx - x0);
        const sy = Math.round(-rx * sin + ry * cos + cy - y0);
        if (sy >= 0 && sy < h && sx >= 0 && sx < w) {
          const ch = rows[sy][sx];
          if (ch !== ".") {
            ctx.fillStyle = palette[ch];
            ctx.fillRect(px, py, 1, 1);
          }
        }
      }
    }
  }

  function spark(cx, cy, r, ch, core) {
    const x = Math.round(cx), y = Math.round(cy), rr = Math.round(r);
    if (rr < 0) return;
    dot(x, y, core || ch);
    for (let i = 1; i <= rr; i++) {
      dot(x - i, y, ch);
      dot(x + i, y, ch);
      dot(x, y - i, ch);
      dot(x, y + i, ch);
    }
    if (core && rr >= 2) {
      dot(x - 1, y - 1, ch); dot(x + 1, y - 1, ch);
      dot(x - 1, y + 1, ch); dot(x + 1, y + 1, ch);
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  function sheen(part, pos, slope, width, map, dx = 0, dy = 0) {
    const ox = part.x + Math.round(dx);
    const oy = part.y + Math.round(dy);
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = oy + j;
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const nc = map[c];
        if (!nc) continue;
        const px = ox + i;
        const d = Math.abs((px + py * slope) - pos);
        if (d <= width) {
          dot(px, py, d < width * 0.45 && map[nc] ? map[nc] : nc);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 66, 66);
    const t = ((frame % 48) + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.055;
    paintRot(leaf, 14, 52, ang);
    if (Math.abs(ang) < 0.03) {
      const pos = 8 + ((t * 1.4) % 54);
      const rows = veins.rows;
      for (let j = 0; j < rows.length; j++) {
        const py = veins.y + j;
        const row = rows[j];
        for (let i = 0; i < row.length; i++) {
          if (row[i] !== ".") {
            const px = veins.x + i;
            if (Math.abs((px - py) + 33 - pos) < 4) dot(px, py, "A");
          }
        }
      }
    }
    if (t >= 26 && t < 38) spark(50, 16, Math.round(2.5 * pulse(t, 26, 31, 32, 38)), "B", "A");
    return canvas;
  };
})();
return worldtreeleaf_16bit;
},
function(){
const moonstone_16bit = (() => {
  // 月長石　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#d4f5ff", "C": "#85daff", "D": "#e0ffff", "E": "#201729",
    "F": "#c3cde6", "G": "#e6ecf7", "H": "#8996ba", "I": "#99f4ff", "J": "#5b668c"
  };

  const stone = { x: 14, y: 8, rows: [
    "....................E....................",
    "...............EEEEEEEEEEE...............",
    ".............EEEEEEEFEEEEEEE.............",
    "...........EEEEGGFFFFFFFFFEEEE...........",
    "..........EEEGGGGGFFFFFFFFFFEEE..........",
    ".........EEGGGGGGGFFFFFFFFFFFFEE.........",
    "........EEGGGGGGGGGFFFFFFFFFFFHEE........",
    ".......EEGGGGGGGGGGEEEEFFFFFFFHHEE.......",
    "......EEGGGGGGGGGEEEEEEEFFFFFFHHHEE......",
    ".....EEGGGGGGGGGGEEIIIEEEFFFFFHHHHEE.....",
    "....EEGGGGGGGGAAEEIIIIIEEFFFFFHHHHHEE....",
    "....EEGGGGGGAAAAAIIIIIIIEFFFFFHHHHHEE....",
    "...EEGGGGGGAAAAAAAIIIIIIEEFFFFHHHHHHEE...",
    "...EEGGGGGAAAAAAAAIIIIIIIEFFFFHHHHHHEE...",
    "..EEGGGGGGAAAAAAAABBBBIIIEFFFFHHHHHHHEE..",
    "..EEGGGGGAAAAAAAAABBBBIIIEFFFFHHHHHHJEE..",
    ".EEGGGGGGAAAAAAAABBBBBBIIEFFFFHHHHHHJJEE.",
    ".EEGGGGGGAAAAAAAABBBBBBIIEFFFFHHHHHHJJEE.",
    ".EEGGGGGGAAAAAAABBBBBBBIIEFFFFHHHHHHJJEE.",
    ".EEFGGGGGGAAAAABBBBBBBBIIEFFFFHHHHHHJJEE.",
    "EEFFFGGGGGGAAIIBBBBBBBBIIIFFFFHHHHHHJJJEE",
    "EEFFFFGGGGGGEIBBBBBBBBBBIEFFFFHHHHHJJJJEE",
    "EEFFFFFGGGGEIIBBBBBBBBBBIEFFFHHHHHHJJJJEE",
    "EEFFFFFFGGGEIIBBBBBBBBBIIEFFFHHHHHHJJJJEE",
    "EEFFFFFFFGGEIIBBBBBBBBBIIEFFFHHHHHHJJJJEE",
    "EEFFFFFFFFGEIIBBBBBBBBBIIEFFFHHHHHJJJJJEE",
    "EEFFFFFFFFFEIIBBBBBBBBBIIEFFHHHHHHJJJJJEE",
    "EEFFFFFFFFFEIIBBBBBBBBBIIEFFHHHHHHJJJJJEE",
    "EEFFFFFFFFFEIBBBBBBBBBBIIEFFHHHHHJJJJJJEE",
    "EEFFFFFFFFFEIBBBBBBBBBBIEFFHHHHHHJJJJJJEE",
    "EEFFFFFFFFFIIIBBBBBBBBIIEFHHHHHHJJJJJJJEE",
    "EEFFFFFFFFFEIIBBBBBBBBIIEFHHHHHHJJJJJJJEE",
    "EEFFFFFFFFFEIIBBBBBBBIIIEHHHHHHJJJJJJJJEE",
    ".EEFFFFFFFFEIIBBBBBBBIIEHHHHHHHJJJJJJJEE.",
    ".EEFFFFFFFFEIIBBBBBBIIIEHHHHHHJJJJJJJJEE.",
    ".EEHHHFFFFFEIIIBBBBBIIIEHHHHHJJJJJJJJJEE.",
    ".EEHHHHHHHFEIIIBBBBIIIEHHHHHJJJJJJJJJJEE.",
    "..EEHHHHHHHEIIIIIIIIIIEHHHHHJJJJJJJJJEE..",
    "..EEHHHHHHHEEIIIIIIIIEHHHHHJJJJJJJJJJEE..",
    "...EEHHHHHHHEIIIIIIIEEHHHJJJJJJJJJJJEE...",
    "...EEHHHHHHHEEIIIIIEEHHHJJJJJJJJJJJJEE...",
    "....EEHHHHCCEEEIIIEEHHJJJJJJJCCJJJJEE....",
    "....EEHHHHHHCCCCEEEEHJJJJCCCCJJJJJJEE....",
    ".....EEHHHHHHHECCCCCCCCCCCJJJJJJJJEE.....",
    "......EEHHHHJJJJJJJJJJJJJJJJJJJJJEE......",
    ".......EEJJJJJJJJJJJJJJJJJJJJJJJEE.......",
    "........EEJJJJJJJJJJJJJJJJJJJJJEE........",
    ".........EEJJJJJJJJJJJJJJJJJJJEE.........",
    "..........EEEJJJJJJJJJJJJJJJEEE..........",
    "...........EEEEJJJJJJJJJJJEEEE...........",
    ".............EEEEEEEJEEEEEEE.............",
    "...............EEEEEEEEEEE...............",
    "....................E...................."
  ] };

  const face = { x: 17, y: 12, rows: [
    "..............FFFFFFF..............",
    "...........FFFFFFFFFFFFF...........",
    ".........FFFFFFFFFFFFFFFFF.........",
    "........FFFFFFFFFFFFFFFFFFF........",
    ".......FFFFFFFFFFFFFFFFFFFFF.......",
    "......FFFFFFFFFFFFFFFFFFFFFFF......",
    ".....FFFFFFFFFFFFFFFFFFFFFFFFF.....",
    "....FFFFFFFFFFFFFFFFFFFFFFFFFFF....",
    "....FFFFFFFFFFFFFFFFFFFFFFFFFFF....",
    "...FFFFFFFFFFFFFFFFFFFFFFFFFFFFF...",
    "...FFFFFFFFFFFFFFFFFFFFFFFFFFFFF...",
    "..FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF..",
    "..FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF..",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    "..FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF..",
    "..FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF..",
    "...FFFFFFFFFFFFFFFFFFFFFFFFFFFFF...",
    "...FFFFFFFFFFFFFFFFFFFFFFFFFFFFF...",
    "....FFFFFFFFFFFFFFFFFFFFFFFFFFF....",
    "....FFFFFFFFFFFFFFFFFFFFFFFFFFF....",
    ".....FFFFFFFFFFFFFFFFFFFFFFFFF.....",
    "......FFFFFFFFFFFFFFFFFFFFFFF......",
    ".......FFFFFFFFFFFFFFFFFFFFF.......",
    "........FFFFFFFFFFFFFFFFFFF........",
    ".........FFFFFFFFFFFFFFFFF.........",
    "...........FFFFFFFFFFFFF...........",
    "..............FFFFFFF.............."
  ] };

  function dot(x, y, ch) {
    if (!ch || ch === ".") return;
    const c = palette[ch];
    if (!c) return;
    const px = Math.round(x), py = Math.round(y);
    if (px < 0 || px >= 68 || py < 0 || py >= 68) return;
    ctx.fillStyle = c;
    ctx.fillRect(px, py, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = part.x + Math.round(dx);
    const oy = part.y + Math.round(dy);
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = oy + j;
      if (py < 0 || py >= 68) continue;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const px = ox + i;
        if (px < 0 || px >= 68) continue;
        ctx.fillStyle = palette[ch];
        ctx.fillRect(px, py, 1, 1);
      }
    }
  }

  function paintRot(part, cx, cy, ang, dx = 0, dy = 0) {
    const rows = part.rows;
    const h = rows.length;
    if (!h) return;
    const w = rows[0].length;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const x0 = part.x, y0 = part.y;
    const r = Math.ceil(Math.hypot(Math.max(Math.abs(cx - x0), Math.abs(x0 + w - cx)), Math.max(Math.abs(cy - y0), Math.abs(y0 + h - cy)))) + 1;
    const ox = Math.round(dx), oy = Math.round(dy);
    const minY = Math.max(0, Math.floor(cy - r + oy));
    const maxY = Math.min(67, Math.ceil(cy + r + oy));
    const minX = Math.max(0, Math.floor(cx - r + ox));
    const maxX = Math.min(67, Math.ceil(cx + r + ox));
    for (let py = minY; py <= maxY; py++) {
      const ry = py - cy - oy;
      for (let px = minX; px <= maxX; px++) {
        const rx = px - cx - ox;
        const sx = Math.round(rx * cos + ry * sin + cx - x0);
        const sy = Math.round(-rx * sin + ry * cos + cy - y0);
        if (sy >= 0 && sy < h && sx >= 0 && sx < w) {
          const ch = rows[sy][sx];
          if (ch !== ".") {
            ctx.fillStyle = palette[ch];
            ctx.fillRect(px, py, 1, 1);
          }
        }
      }
    }
  }

  function spark(cx, cy, r, ch, core) {
    const x = Math.round(cx), y = Math.round(cy), rr = Math.round(r);
    if (rr < 0) return;
    dot(x, y, core || ch);
    for (let i = 1; i <= rr; i++) {
      dot(x - i, y, ch);
      dot(x + i, y, ch);
      dot(x, y - i, ch);
      dot(x, y + i, ch);
    }
    if (core && rr >= 2) {
      dot(x - 1, y - 1, ch); dot(x + 1, y - 1, ch);
      dot(x - 1, y + 1, ch); dot(x + 1, y + 1, ch);
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  function sheen(part, pos, slope, width, map, dx = 0, dy = 0) {
    const ox = part.x + Math.round(dx);
    const oy = part.y + Math.round(dy);
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = oy + j;
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const nc = map[c];
        if (!nc) continue;
        const px = ox + i;
        const d = Math.abs((px + py * slope) - pos);
        if (d <= width) {
          dot(px, py, d < width * 0.45 && map[nc] ? map[nc] : nc);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 68, 68);
    const t = ((frame % 48) + 48) % 48;
    paint(stone);
    // Adularescence blue-white moonlight band gliding rightward then smoothly returning
    const bx = 34 + Math.sin(t * Math.PI / 24) * 8.5;
    const rows = face.rows;
    for (let j = 0; j < rows.length; j++) {
      const py = face.y + j;
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") {
          const px = face.x + i;
          const distY = Math.abs(py - 34) / 21;
          const d = Math.abs((px - bx) + (py - 34) * 0.25) / (1.0 - distY * 0.35 + 0.1);
          if (d < 2.2) dot(px, py, "A");
          else if (d < 5.0 && (i + j) % 2 === 0) dot(px, py, "B");
          else if (d < 7.8 && (i + j) % 3 === 0) dot(px, py, "C");
        }
      }
    }
    if (t >= 10 && t < 24) spark(27, 21, Math.round(2.5 * pulse(t, 10, 16, 17, 24)), "A");
    return canvas;
  };
})();
return moonstone_16bit;
},
function(){
const sunstone_16bit = (() => {
  // 太陽石　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#fffbd0", "C": "#ffed76", "D": "#ffc523", "E": "#ffaa2e",
    "F": "#201729", "G": "#f5761a", "H": "#c94716", "I": "#8a2414"
  };

  const stone = { x: 10, y: 10, rows: [
    "...................FFFFFFFFFFF...................",
    "................FFFFFFFFFFFFFFFFF................",
    "..............FFFFFGGGGGGGGGGGFFFFF..............",
    "............FFFFEEEEEEGGGGGGGGGGGFFFF............",
    "...........FFFEEEEEEEEEEEGGGGGGGGGGFFF...........",
    ".........FFFEEEEEEEEEEEEEEGGGGGGGGGHHFFF.........",
    "........FFFEEEEEEEEEEEEEEEEEGGGGGGGGHHFFF........",
    ".......FFEEEEEEEEEEEEAAAEEEEEGGGGGGGHHHHFF.......",
    "......FFEEEEEEEEEEEAAAEEEEEEEEGGGGGGGHHHHFF......",
    ".....FFEEEEEEEEEEAAEEEEEEEEEEEEGGGGGGHHHHHFF.....",
    ".....FFEEEEEEEEAAEEEEEEEEEEEEEEEGGGGGGHHHHFF.....",
    "....FFEEEEEEEEAAEEEEEEEEEEEEEEEEGGGGGGHHHHHFF....",
    "...FFEEEEEEEEAAEEDDDDBCDEEEEEEEEEGGGGGHHHHHIFF...",
    "...FFEEEEEEEAEEEDDDDDDDDDDEEEEEEEEGGGGGHHHHIFF...",
    "..FFGEEEEEEAEEEDDDDDDDDDDDDEEEEEEEGGGGGHHHHIIFF..",
    "..FFGEEEEEAEEEDDDDDDDDDDDDDDEEEEEEGGGGGHHHHHIFF..",
    ".FFGEEEEEEEEEDDDDDDDDDDDDDDDDEBCEEEGGGGHHHHHIIFF.",
    ".FFGEEEEEEEEEDDDDDDDDDDDDDDDDDEEEEEGGGGHHHHHIIFF.",
    ".FFGGEEEEEEEEDDDDDDDDDDDDDDDDDEEEEEGGGGHHHHHIIFF.",
    "FFGGGEEEEBEEEDDBCDDDDDDDDDDDDDEEEEEGGGGHHHHHIIIFF",
    "FFGGGEEEBBBEEDDDDDDDDDDCDDDDDDDEEEEGGGGHHHHIIIIFF",
    "FFGGGEEEEBEEEDDDDDDDDCCCCCDDDDDEEEEGGGGHHHHIIIIFF",
    "FFGGGEEEEEEEEDDDDDDDDCCCCCDDDDDEEEEGGGGHHHHIIIIFF",
    "FFGGGGEEEEEEEDDDDDDDDCCBCCDDDDDEEEEGGGGHHHHIIIIFF",
    "FFGGGGEEEEEEEEDDDDDDDCCCCCDDDDEEEEEGGGGHHHHIIIIFF",
    "FFGGGGGEEEEEEEDDDDDDDDCCCCDDDDEEEEBCGGHHHHIIIIIFF",
    "FFGGGGGEEEBCEEEDDDDDDDDDDDDDDDEEEEGGGGHHHHIIIIIFF",
    "FFGGGGGGEEEEEEEEDDDDDDDDDDDDDEEEEGGGGHHHHHIIIIIFF",
    "FFGGGGGGGEEEEEEEEDDDDDDDDDDDEEEEEGGGGHHHHIIIIIIFF",
    "FFGGGGGGGGEEEEEEEEEDDDDDDDEEEEEEGGGGHHHHHIIIIIIFF",
    ".FFGGGGGGGGEEEEEEEEEEEEEEEEEEEEGGGGGHHHHIIIIIIFF.",
    ".FFHGGGGGGGGEEEEEEEEEEEEEEEEEEGGBCGHHHHHIIIIIIFF.",
    ".FFHHGGGGGGGGGEEBCEEEEEEEEEEGGGGGGHHHHHIIIIIIIFF.",
    "..FFHHGGGGGGGGGGEEEEEEEEEEGBCGGGGHHHHHIIIIIIIFF..",
    "..FFHHHHGGGGGGGGGGGGGGGGGGGGGGGGHHHHHIIIIIIIIFF..",
    "...FFHHHHGGGGGGGGGGGGGGGGGGGGGGHHHHHIIIIIIIIFF...",
    "...FFHHHHHHGGGGGGGGGGGGGGGGGGHHHHHHIIIIIIIIIFF...",
    "....FFHHHHHHHHGGGGGBCGGGGGHHHHHHHHIIIIIIIIIFF....",
    ".....FFHHHHHHHHHHHHHHHHHHHHHHHHHHIIIIIIIIIFF.....",
    ".....FFHHHHHHHHHHHHHHHHHHHHHHHHIIIIIIIIIIIFF.....",
    "......FFIHHHHHHHHHHHHHHHHHHHHIIIIIIIIIIIIFF......",
    ".......FFIIIHHHHHHHHHHHHHHIIIIIIIIIIIIIIFF.......",
    "........FFFIIIIIIIIIIIIIIIIIIIIIIIIIIIFFF........",
    ".........FFFIIIIIIIIIIIIIIIIIIIIIIIIIFFF.........",
    "...........FFFIIIIIIIIIIIIIIIIIIIIIFFF...........",
    "............FFFFIIIIIIIIIIIIIIIIIFFFF............",
    "..............FFFFFIIIIIIIIIIIFFFFF..............",
    "................FFFFFFFFFFFFFFFFF................",
    "...................FFFFFFFFFFF..................."
  ] };

  function dot(x, y, ch) {
    if (!ch || ch === ".") return;
    const c = palette[ch];
    if (!c) return;
    const px = Math.round(x), py = Math.round(y);
    if (px < 0 || px >= 68 || py < 0 || py >= 68) return;
    ctx.fillStyle = c;
    ctx.fillRect(px, py, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = part.x + Math.round(dx);
    const oy = part.y + Math.round(dy);
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = oy + j;
      if (py < 0 || py >= 68) continue;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const px = ox + i;
        if (px < 0 || px >= 68) continue;
        ctx.fillStyle = palette[ch];
        ctx.fillRect(px, py, 1, 1);
      }
    }
  }

  function paintRot(part, cx, cy, ang, dx = 0, dy = 0) {
    const rows = part.rows;
    const h = rows.length;
    if (!h) return;
    const w = rows[0].length;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const x0 = part.x, y0 = part.y;
    const r = Math.ceil(Math.hypot(Math.max(Math.abs(cx - x0), Math.abs(x0 + w - cx)), Math.max(Math.abs(cy - y0), Math.abs(y0 + h - cy)))) + 1;
    const ox = Math.round(dx), oy = Math.round(dy);
    const minY = Math.max(0, Math.floor(cy - r + oy));
    const maxY = Math.min(67, Math.ceil(cy + r + oy));
    const minX = Math.max(0, Math.floor(cx - r + ox));
    const maxX = Math.min(67, Math.ceil(cx + r + ox));
    for (let py = minY; py <= maxY; py++) {
      const ry = py - cy - oy;
      for (let px = minX; px <= maxX; px++) {
        const rx = px - cx - ox;
        const sx = Math.round(rx * cos + ry * sin + cx - x0);
        const sy = Math.round(-rx * sin + ry * cos + cy - y0);
        if (sy >= 0 && sy < h && sx >= 0 && sx < w) {
          const ch = rows[sy][sx];
          if (ch !== ".") {
            ctx.fillStyle = palette[ch];
            ctx.fillRect(px, py, 1, 1);
          }
        }
      }
    }
  }

  function spark(cx, cy, r, ch, core) {
    const x = Math.round(cx), y = Math.round(cy), rr = Math.round(r);
    if (rr < 0) return;
    dot(x, y, core || ch);
    for (let i = 1; i <= rr; i++) {
      dot(x - i, y, ch);
      dot(x + i, y, ch);
      dot(x, y - i, ch);
      dot(x, y + i, ch);
    }
    if (core && rr >= 2) {
      dot(x - 1, y - 1, ch); dot(x + 1, y - 1, ch);
      dot(x - 1, y + 1, ch); dot(x + 1, y + 1, ch);
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  function sheen(part, pos, slope, width, map, dx = 0, dy = 0) {
    const ox = part.x + Math.round(dx);
    const oy = part.y + Math.round(dy);
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = oy + j;
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const nc = map[c];
        if (!nc) continue;
        const px = ox + i;
        const d = Math.abs((px + py * slope) - pos);
        if (d <= width) {
          dot(px, py, d < width * 0.45 && map[nc] ? map[nc] : nc);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 68, 68);
    const t = ((frame % 48) + 48) % 48;
    paint(stone);
    // Warmly pulsing solar core glow
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 24);
    const r = 4.5 + glow * 3.8;
    for (let j = -9; j <= 9; j++) {
      for (let i = -9; i <= 9; i++) {
        const d = Math.hypot(i, j);
        if (d <= r) {
          const c = d < r * 0.35 ? "B" : (d < r * 0.68 ? "C" : "D");
          dot(34 + i, 34 + j, c);
        }
      }
    }
    // Sequential sparkling golden flecks inside the stone
    const fl = [[25, 29], [31, 22], [40, 26], [44, 35], [37, 43], [26, 42], [20, 36], [42, 41]];
    fl.forEach(([fx, fy], i) => {
      const k = (t + i * 6) % 48;
      if (k < 10) spark(fx, fy, k >= 3 && k <= 6 ? 1 : 0, "A");
    });
    return canvas;
  };
})();
return sunstone_16bit;
},
function(){
const circuitcell_16bit = (() => {
  // 量子チップ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#e0ffff", "C": "#99f4ff", "D": "#38dcf5", "E": "#fffbd0",
    "F": "#201729", "G": "#323f75", "H": "#22284f", "I": "#ffed76", "J": "#ffc523",
    "K": "#35314e", "L": "#abc4e5", "M": "#161730", "N": "#d97a12", "O": "#241c38"
  };

  const chip = { x: 7, y: 14, rows: [
    "..............FFFFFFFFFFFFFFFFFFFFFFFFFFF.............",
    ".............FFFFFFFFFFFFFFFFFFFFFFFFFFFFF............",
    "............FFGGGGGGGGHHHHHHHHHHHHHHHHHHHFF...........",
    "............FFGEIIIJJJJJJJJJJJJJJJJEIIIJHFF...........",
    "...........FFGJIIIIHHHHHHHHHHHHHHHHIIIIJJHFF..........",
    "..........FFGGJIIIIJJJJHHHHHHHHHJJJIIIIHJHHFF.........",
    "..........FFGJGIIIIHHHJJHHHHHHHHJHHIIIIHHJHFF.........",
    ".........FFGJGGHHHHHHHHJHHHHHHHJHHHHHHHHHJJHFF........",
    "........FFGJJGHHHHHHHHHJHHHHHHHJHHHHHHHHHHJJHFF.......",
    "........FFGJGHHHHHHHHHHJJHHHHHHJHHHHHHHHHHHJHFF.......",
    ".......FFGJGHHHHHHHHHHHHJHHHHHJHHHHHHHHHHHHHJHFF......",
    "......FFGJJHHHHHHHHHHHHHJHHHHHJHHHHHHHHHHHHHJJHFF.....",
    ".....FFGJJHHHHHHHHKKKKKKKKKKKKKKKKKKHHHHHHHHHJJHFF....",
    ".....FFGJHHHHHHHHHKLLLLLLLLLLLLLLLLKHHHHHHHHHHJHFF....",
    "....FFGJJHHHHHHHHHKLLLLLLLLLLLLLLLLKHHHHHHHHHHJJMFF...",
    "...FFHJJHHHHHHHHHHKLLDDDDDDDDDDDDLLKHHHHHHHHHHHJJMFF..",
    "...FFHJHHHHHHHHHHHKLLDDDDDDDDDDDDLLKHHHHHHHHHHMMJMFF..",
    "..FFHJEIIIHHHHHHHHKLLDDBBBBBBBBDDLLKHHHHHHHHEIIIJJMFF.",
    ".FFHJJIIIIHHHHHHHHKLLDDBBBBBBBBDDLLKHHHHHHHMIIIIMJJMFF",
    "FFHHJHIIIIJJJJJJJJKLLDDBBBBBBBBDDLLKJJJJJJJJIIIIMMJMFF",
    ".FFHNNIIIIHHHHHHHHKLLDDBBBBBBBBDDLLKHHHHHMMMIIIIMNNMFF",
    ".FFMHNNHHHHHHHHHHHKLLDDDDDDDDDDDDLLKHHHHMMMMMMMMNNMMFF",
    "FFMMMHNHHHHHHHHHHHKLLDDDDDDDDDDDDLLKHHMMMMMMMMMMNMMMFF",
    ".FFMMHNNHHHHHHHHHHKLLLLLLLLLLLLLLLLKHMMMMMMMMMMNNMMMFF",
    "FFOOMMHNNHHHHHHHHHKLLLLLLLLLLLLLLLLKMMMMMMMMMMNNMMMOFF",
    ".FFOOMMHNHHHHHHHHHKKKKKKKKKKKKKKKKKKMMMMMMMMMMNMMMOOFF",
    "..FFOMMHNNHHHHHHHHHHHHHHJJHHHJJHHMMMMMMMMMMMMNNMMMOFF.",
    "...FFOMMHNNHHHHHHHHHHHHHJHHHHHJHMMMMMMMMMMMMNNMMMOFF..",
    "...FFOOMMHNHHHHHHHHHHHHHJHHHHHJMMMMMMMMMMMMMNMMMOOFF..",
    "....FFOMMMHNHHHHHHHHHHHJJHHHHHMJMMMMMMMMMMMNMMMMOFF...",
    ".....FFOMMHNNHHHHHHHHHHJHHHHMMMJMMMMMMMMMMNNMMMOFF....",
    ".....FFOOMMHNNHEIIIHHHHJHHHMMMMJMMMEIIIMMMNMMMOOFF....",
    "......FFOOMMHNHIIIIHHHJJHHMMMMMMJMMIIIIMMNMMMOOFF.....",
    ".......FFOMMHHNIIIIJJJJHHMMMMMMMJJJIIIIMNMMMMOFF......",
    "........FFOMMHNIIIIHHHHMMMMMMMMMMMMIIIINNMMMOFF.......",
    "........FFOOMMHNNNNNNNNNNNNNNNNNNNNNNNNNMMMOOFF.......",
    ".........FFOMMHHHHHHHMMMMMMMMMMMMMMMMMMMMMMOFF........",
    "..........FFOMMMMMMMMMMMMMMMMMMMMMMMMMMMMMOFF.........",
    "..........FFOOMMMMMMMMMMMMMMMMMMMMMMMMMMMOOFF.........",
    "...........FFOMMMMMMMMMMMMMMMMMMMMMMMMMMMOFF..........",
    "............FFOOOOOOOOOOOOOOOOOOOOOOOOOOOFF...........",
    "............FFOOOOOOOOOOOOOOOOOOOOOOOOOOOFF...........",
    ".............FFFFFFFFFFFFFFFFFFFFFFFFFFFFF............",
    "..............FFFFFFFFFFFFFFFFFFFFFFFFFFF............."
  ] };

  const traces = { x: 15, y: 19, rows: [
    ".........JJJJJJ.........JJJJJJ.........",
    "..............JJ........J..............",
    "...............J.......J...............",
    "...............J.......J...............",
    "...............JJ......J...............",
    "................J.....J................",
    "................J.....J................",
    "................JJ...JJ................",
    ".................J...J.................",
    ".................J...J.................",
    "..................J.JJ.................",
    "..................J.J..................",
    "..................J.J..................",
    "...................JJ..................",
    "JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ",
    "...................JJ..................",
    "..................J.J..................",
    "..................J.J..................",
    "..................J.JJ.................",
    ".................J...J.................",
    ".................J...J.................",
    "................JJ...JJ................",
    "................J.....J................",
    "................J.....J................",
    "...............JJ......J...............",
    "...............J.......J...............",
    "...............J.......J...............",
    "..............JJ........J..............",
    ".........JJJJJJ.........JJJJJJ........."
  ] };

  function dot(x, y, ch) {
    if (!ch || ch === ".") return;
    const c = palette[ch];
    if (!c) return;
    const px = Math.round(x), py = Math.round(y);
    if (px < 0 || px >= 68 || py < 0 || py >= 68) return;
    ctx.fillStyle = c;
    ctx.fillRect(px, py, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = part.x + Math.round(dx);
    const oy = part.y + Math.round(dy);
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = oy + j;
      if (py < 0 || py >= 68) continue;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const px = ox + i;
        if (px < 0 || px >= 68) continue;
        ctx.fillStyle = palette[ch];
        ctx.fillRect(px, py, 1, 1);
      }
    }
  }

  function paintRot(part, cx, cy, ang, dx = 0, dy = 0) {
    const rows = part.rows;
    const h = rows.length;
    if (!h) return;
    const w = rows[0].length;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const x0 = part.x, y0 = part.y;
    const r = Math.ceil(Math.hypot(Math.max(Math.abs(cx - x0), Math.abs(x0 + w - cx)), Math.max(Math.abs(cy - y0), Math.abs(y0 + h - cy)))) + 1;
    const ox = Math.round(dx), oy = Math.round(dy);
    const minY = Math.max(0, Math.floor(cy - r + oy));
    const maxY = Math.min(67, Math.ceil(cy + r + oy));
    const minX = Math.max(0, Math.floor(cx - r + ox));
    const maxX = Math.min(67, Math.ceil(cx + r + ox));
    for (let py = minY; py <= maxY; py++) {
      const ry = py - cy - oy;
      for (let px = minX; px <= maxX; px++) {
        const rx = px - cx - ox;
        const sx = Math.round(rx * cos + ry * sin + cx - x0);
        const sy = Math.round(-rx * sin + ry * cos + cy - y0);
        if (sy >= 0 && sy < h && sx >= 0 && sx < w) {
          const ch = rows[sy][sx];
          if (ch !== ".") {
            ctx.fillStyle = palette[ch];
            ctx.fillRect(px, py, 1, 1);
          }
        }
      }
    }
  }

  function spark(cx, cy, r, ch, core) {
    const x = Math.round(cx), y = Math.round(cy), rr = Math.round(r);
    if (rr < 0) return;
    dot(x, y, core || ch);
    for (let i = 1; i <= rr; i++) {
      dot(x - i, y, ch);
      dot(x + i, y, ch);
      dot(x, y - i, ch);
      dot(x, y + i, ch);
    }
    if (core && rr >= 2) {
      dot(x - 1, y - 1, ch); dot(x + 1, y - 1, ch);
      dot(x - 1, y + 1, ch); dot(x + 1, y + 1, ch);
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  function sheen(part, pos, slope, width, map, dx = 0, dy = 0) {
    const ox = part.x + Math.round(dx);
    const oy = part.y + Math.round(dy);
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = oy + j;
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const nc = map[c];
        if (!nc) continue;
        const px = ox + i;
        const d = Math.abs((px + py * slope) - pos);
        if (d <= width) {
          dot(px, py, d < width * 0.45 && map[nc] ? map[nc] : nc);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 68, 68);
    const t = ((frame % 48) + 48) % 48;
    paint(chip);
    // Outward travelling light pulse along gold traces from center
    const r = (t * 1.1) % 24;
    const rows = traces.rows;
    for (let j = 0; j < rows.length; j++) {
      const py = traces.y + j;
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") {
          const px = traces.x + i;
          const d = Math.hypot(px - 34, (py - 33) * 1.18);
          if (Math.abs(d - r) < 2.2) dot(px, py, "A");
          else if (Math.abs(d - r) < 4.0) dot(px, py, "E");
        }
      }
    }
    // Pulsing cyan square core
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);
    const outer = glow > 0.5 ? "C" : "D";
    const inner = glow > 0.65 ? "A" : "B";
    for (let j = -4; j <= 3; j++)
      for (let i = -6; i <= 5; i++)
        dot(34 + i, 33 + j, (Math.abs(i) <= 3 && Math.abs(j) <= 1) ? inner : outer);
    return canvas;
  };
})();
return circuitcell_16bit;
},
function(){
const titaniumalloy_16bit = (() => {
  // チタン合金板　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#e2f2ff", "C": "#201729", "D": "#b1cde8", "E": "#abc4e5",
    "F": "#2e3c59", "G": "#7695bd", "H": "#4b6287"
  };

  const plate = { x: 10, y: 11, rows: [
    ".................CCCCCC...........................",
    "................CCCCCCCCCCC.......................",
    "...............CCDBBBDDCCCCCCCC...................",
    "..............CCDADDBBBBBDDCCCCCCCCC..............",
    ".............CCAADEFFDDDBBBBBDDCCCCCCCCC..........",
    "...........CCCAAAECEEBDDDDDDDBBBBDGGCCCCCCCC......",
    "..........CCCAADECCCEBDDDDDDFFDDGBBBBGGGCCCCC.....",
    ".........CCDADDECCCCCEDDDDDDFFBGGGGGGBBBBBGGCC....",
    "........CCDADDDDECCCEBDDDDDDFFBGGGGGGGFFEBBBGCC...",
    ".......CCAADDDDDEECEEBDDDDDDFFBGGGGGGGAECEEGGCC...",
    "......CCAAFFFDDDDFEFFBFDDDFFFFFFGGGGFFECCCEGGCC...",
    "....CCCAAFDFFFDFFFFBFFFFDFFFFBFFFFGFFECCCCCEGGCC..",
    "...CCCADDDBDBFFFFBBBDBBFFFBBBBGBFFFFBBECCCEFGGCC..",
    "..CCDADDDDDDDDFFBBDDDDDDFBBGGGGGGFFBBGEECEEFBGCC..",
    "..CCDDDDDDDDDDFFBDDDDDGGFBGGGGGGGFFBGGGGEGGFFGGCC.",
    "..CCDDDDDDDDDDFFBDDDDGGGFBGGGGGGGFFBGGGGGGGFFBGCC.",
    "..CCDDDDDDDDDDFFBDDDGGGGFBGGGGGGGFFBGGGGGGGFFBGCC.",
    "..CCDDDDDDDDDDFFBDDGGGGGFBGGGGGGGFFBGGGGGGGFFBGGCC",
    "..CCDDFFDDDDFFFFBFGGGGFFFFFGGGGFFFFFFGGGGFFFFBGGCC",
    "..CCDDFFFFDFFFBFFFFGFFFFBFFFFGFFFFBFFFGFFFFBFFBGCC",
    "..CCDDDBFFFFBBBGBBFFFFBBBGBFFFFBBBBGBFFFFBBBGBBGCC",
    "..CCDDDDDFFBBDGGGGGFFBBGGGGGFFBBGGGGGGFFBBGGGGGGCC",
    "..CCDDDDDFFBGGGGGGGFFBGGGGGGFFBGGGGGGGFFBGGGGGGFCC",
    "..CCDDDDDFFBGGGGGGGFFBGGGGGGFFBGGGGGGGFFBGGGGGGFCC",
    ".CCDDDDDDFFBGGGGGGGFFBGGGGGGFFBGGGGGGGFFBGGGGGFFCC",
    ".CCDDDDDDFFBGGGGGGGFFBGGGGGGFFBGGGGGGGFFBGGGGGFFCC",
    ".CCDDDDGFFFBGGGGGGFFFBGGGGGFFFBGGGGGGFFFBGGGGFFCC.",
    ".CCDDDFFEFBFFFGFFFFBFFFFGFFFFBFFFFGFFFBFFFFGGFFCC.",
    ".CCDDFAECEEGFFFFFFBBGBFFFFFFBBGFFFFFFBBGBFBBFFCC..",
    ".CCDGFECCCEGGBFFBBBGGGGFFFBBBGGGBFFBBBGGGGBGFFCC..",
    ".CCGGECCCCCEGGFFBGGGGGGGFBBGGGGGGFFBEGGGGGGGFCC...",
    ".CCGGFECCCEGGGFFBGGGGGGGFBGGGGGGGFAECEEGGGGFFCC...",
    ".CCGGFEECEEGGGFFBGGGGGGGFBGGGGGGGFECCCEGGGHFCC....",
    ".CCGGFBGEGGGGGFFBGGGGGGGFBGGGGGGGECCCCCEHHFFCC....",
    ".CCGGFBGGGGGGFFFBGGGGGGFFBGGGGGGFFECCCEHHHFFCC....",
    "CCGGGGBFFFGFFFBFFFFGFFFFBFFFFGFFFFEECEEHHFFCC.....",
    ".CCFFGGGBBFFFBBGBFFFFFFBBGFFFFFFFBBGEFFHHFFCC.....",
    ".CCFFFFGGGGBBBGGGGFFFBBBGGGBFFFBBBGHHBBBFFCC......",
    ".CCFFFFFFFGGGGGGGGGFFBGGGGGGFFBBGGHHHHHFFFCC......",
    "CCFFFFFFFFFFGGGGGGGFFBGGGGGGFFBGGHHHHFFFFCC.......",
    ".CCCCFFFFFFFFFGGGGGFFBGGGGGGFFBGHHHFFFFFFCC.......",
    "..CCCCCFFFFFFFFFFGGGBBGGGGGGFFBHHFFFFFFFCC........",
    ".....CCCCCFFFFFFFFFGGGGGGGGGGBBHFFFFFFFCC.........",
    ".......CCCCCFFFFFFFFFFGGGGGGHHFFFFFFFCCC..........",
    "..........CCCCFFFFFFFFFFGGGHFFFFFFFCCCC...........",
    "............CCCCCFFFFFFFFFFFFFFFFCCCC.............",
    "..............CCCCCFFFFFFFFFFFFFCCC...............",
    ".................CCCCCFFFFFFFFCCC.................",
    "...................CCCCCFFFFCCCC..................",
    "......................CCCCCCCC....................",
    "........................CCCC......................"
  ] };

  const mask = { x: 12, y: 13, rows: [
    "...............GGGGGG.........................",
    "..............GGGGGGGGGGG.....................",
    ".............GGGGGGGGGGGGGGGG.................",
    "............GGGGGGGGGGGGGGGGGGGGGG............",
    "...........GGGGGGGGGGGGGGGGGGGGGGGGGGG........",
    ".........GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG....",
    "........GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG...",
    ".......GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG...",
    "......GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG...",
    ".....GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
    "....GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG...",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG...",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG....",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG....",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG....",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.....",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.....",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG......",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG......",
    "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.......",
    "...GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.......",
    ".....GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG........",
    "........GGGGGGGGGGGGGGGGGGGGGGGGGGGGG.........",
    "..........GGGGGGGGGGGGGGGGGGGGGGGGG...........",
    "............GGGGGGGGGGGGGGGGGGGGG.............",
    "...............GGGGGGGGGGGGGGGG...............",
    ".................GGGGGGGGGGGGG................",
    "....................GGGGGGGG..................",
    "......................GGGG...................."
  ] };

  function dot(x, y, ch) {
    if (!ch || ch === ".") return;
    const c = palette[ch];
    if (!c) return;
    const px = Math.round(x), py = Math.round(y);
    if (px < 0 || px >= 68 || py < 0 || py >= 68) return;
    ctx.fillStyle = c;
    ctx.fillRect(px, py, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = part.x + Math.round(dx);
    const oy = part.y + Math.round(dy);
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = oy + j;
      if (py < 0 || py >= 68) continue;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const px = ox + i;
        if (px < 0 || px >= 68) continue;
        ctx.fillStyle = palette[ch];
        ctx.fillRect(px, py, 1, 1);
      }
    }
  }

  function paintRot(part, cx, cy, ang, dx = 0, dy = 0) {
    const rows = part.rows;
    const h = rows.length;
    if (!h) return;
    const w = rows[0].length;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const x0 = part.x, y0 = part.y;
    const r = Math.ceil(Math.hypot(Math.max(Math.abs(cx - x0), Math.abs(x0 + w - cx)), Math.max(Math.abs(cy - y0), Math.abs(y0 + h - cy)))) + 1;
    const ox = Math.round(dx), oy = Math.round(dy);
    const minY = Math.max(0, Math.floor(cy - r + oy));
    const maxY = Math.min(67, Math.ceil(cy + r + oy));
    const minX = Math.max(0, Math.floor(cx - r + ox));
    const maxX = Math.min(67, Math.ceil(cx + r + ox));
    for (let py = minY; py <= maxY; py++) {
      const ry = py - cy - oy;
      for (let px = minX; px <= maxX; px++) {
        const rx = px - cx - ox;
        const sx = Math.round(rx * cos + ry * sin + cx - x0);
        const sy = Math.round(-rx * sin + ry * cos + cy - y0);
        if (sy >= 0 && sy < h && sx >= 0 && sx < w) {
          const ch = rows[sy][sx];
          if (ch !== ".") {
            ctx.fillStyle = palette[ch];
            ctx.fillRect(px, py, 1, 1);
          }
        }
      }
    }
  }

  function spark(cx, cy, r, ch, core) {
    const x = Math.round(cx), y = Math.round(cy), rr = Math.round(r);
    if (rr < 0) return;
    dot(x, y, core || ch);
    for (let i = 1; i <= rr; i++) {
      dot(x - i, y, ch);
      dot(x + i, y, ch);
      dot(x, y - i, ch);
      dot(x, y + i, ch);
    }
    if (core && rr >= 2) {
      dot(x - 1, y - 1, ch); dot(x + 1, y - 1, ch);
      dot(x - 1, y + 1, ch); dot(x + 1, y + 1, ch);
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  function sheen(part, pos, slope, width, map, dx = 0, dy = 0) {
    const ox = part.x + Math.round(dx);
    const oy = part.y + Math.round(dy);
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = oy + j;
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const nc = map[c];
        if (!nc) continue;
        const px = ox + i;
        const d = Math.abs((px + py * slope) - pos);
        if (d <= width) {
          dot(px, py, d < width * 0.45 && map[nc] ? map[nc] : nc);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 68, 68);
    const t = ((frame % 48) + 48) % 48;
    const ang = Math.sin(t * Math.PI / 24) * 0.065;
    paintRot(plate, 34, 34, ang);
    if (Math.abs(ang) < 0.03) {
      const pos = 28 + ((t * 1.9) % 72);
      sheen(mask, pos, 0.72, 2.8, { "G": "B" });
      sheen(mask, pos, 0.72, 1.1, { "G": "A" });
    }
    if (t >= 18 && t < 28) spark(28, 13, Math.round(2 * pulse(t, 18, 22, 23, 28)), "A");
    return canvas;
  };
})();
return titaniumalloy_16bit;
},
function(){
const rubyring_16bit = (() => {
  // ルビーの指輪　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#fffbd0", "C": "#201729", "D": "#bd1734", "E": "#ff7f7d",
    "F": "#ffed76", "G": "#4d0f24", "H": "#f33743", "I": "#7a1536", "J": "#d97a12",
    "K": "#f79f2a", "L": "#ad531d", "M": "#883b20", "N": "#ffc523"
  };

  const ring = { x: 13, y: 11, rows: [
    ".............CCCCCCCCCCCCCCCC..............",
    "............CCCCCCCCCCCCCCCCCC.............",
    "...........CCDDDDDDDDDDDDDDDDCC............",
    "..........CCDEEEEEEEEEEEEEEEEDCC...........",
    "..........CCDBFEEEEEEEEEEEEEBFCC...........",
    "..........CCDFFEEEEEEEEEEEEGFFCC...........",
    "..........CCDFFHEEEEEEEEEEGGFFCC...........",
    "..........CCDHHHHHHHHHHHHGGGGDCC...........",
    "..........CCDHHHHHAAEEHHHGGGGDCC...........",
    "..........CCDHHHHHEEEEHHHGGGGDCC...........",
    "..........CCDHHHHHEEEEHHHGGGGDCC...........",
    "..........CCDHHHHHHHHHHHHGGGGDCC...........",
    "..........CCDHHHHHHHHHHHHGGGGDCC...........",
    "..........CCDHHHHIIIIIIIIGGGGDCC...........",
    "..........CCDBFHIIIIIIIIIIGGBFCC...........",
    "..........CCDFFIIIIIIIIIIIIGFFCC...........",
    ".........CCJDFFIIIIIIIIIIIIIFFJCCC.........",
    ".......CCCCKJDDDDDDDDDDDDDDDDJJLCCCC.......",
    "......CCCKKKJJJJJJJJJJJJJJJJJJLLLMCCC......",
    ".....CCKKKKKNJJJJJJJJJJJJJJJJJJLLMMMCC.....",
    "....CCKKKKNNNNJJJJJJJJJJJJJJJJJJJMMMMCC....",
    "...CCKKKKNNNNNNNCCMMMMMMMCCKJJJJJJMMMMCC...",
    "..CCKKKKNNNNNNCMMMCCCCCCCMMMCJJJJJJMMMMCC..",
    "..CCKKKFNNNNCMMCCCCCCCCCCCCCMMCJJJJJMMMCC..",
    ".CCKKKFFNNNCMCCCCC.......CCCCCMCJJJJJMMMCC.",
    ".CCKKKFFNNCMCCC.............CCCMCJJJJMMMCC.",
    "CCKKKFFFNNMCC.................CCMJJJJJMMMCC",
    "CCKKKFFFNCCC...................CCCJJJJMMMCC",
    "CCKKKFFFNCC.....................CCJJJJMMMCC",
    "CCKKKFFFNCC.....................CCJJJJMMMCC",
    "CCFFFBBBBCC.....................CCKKKKLLLCC",
    "CCFFFBBBBCC.....................CCKKKKLLLCC",
    "CCFFFBBBBBCC...................CCKKKKKLLLCC",
    ".CCBFFBBBBCC...................CCKKKKJLLCC.",
    ".CCFBFBBBBBCCC...............CCCNKKKKJLLCC.",
    "..CCBBFBBBBBCCCC...........CCCCNNKKKJJLCC..",
    "..CCFBBNBBBBFFCCCCCCCCCCCCCCCNNNNKKJJJLCC..",
    "...CCFBBNBBBFFFFCCCCCCCCCCCNNNNNNKJJJJCC...",
    "....CCFBBBBBFFFFFFFFFFFNNNNNNNNNNJJJJCC....",
    ".....CCNNBBNFFFFFFFFFFFNNNNNNNNJJJJJCC.....",
    "......CCCNNBBNFFFFFFFFFNNNNNNJJJJJCCC......",
    ".......CCCCNNBBBBKFFFFFNNKKJJJJJCCCC.......",
    ".........CCCCNNNBBBKKKKKKKKJJJCCCC.........",
    "...........CCCCCNKKKKKKKKKKCCCCC...........",
    ".............CCCCCCCCCCCCCCCCC.............",
    "................CCCCCCCCCCC................"
  ] };

  function dot(x, y, ch) {
    if (!ch || ch === ".") return;
    const c = palette[ch];
    if (!c) return;
    const px = Math.round(x), py = Math.round(y);
    if (px < 0 || px >= 68 || py < 0 || py >= 68) return;
    ctx.fillStyle = c;
    ctx.fillRect(px, py, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = part.x + Math.round(dx);
    const oy = part.y + Math.round(dy);
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = oy + j;
      if (py < 0 || py >= 68) continue;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const px = ox + i;
        if (px < 0 || px >= 68) continue;
        ctx.fillStyle = palette[ch];
        ctx.fillRect(px, py, 1, 1);
      }
    }
  }

  function paintRot(part, cx, cy, ang, dx = 0, dy = 0) {
    const rows = part.rows;
    const h = rows.length;
    if (!h) return;
    const w = rows[0].length;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const x0 = part.x, y0 = part.y;
    const r = Math.ceil(Math.hypot(Math.max(Math.abs(cx - x0), Math.abs(x0 + w - cx)), Math.max(Math.abs(cy - y0), Math.abs(y0 + h - cy)))) + 1;
    const ox = Math.round(dx), oy = Math.round(dy);
    const minY = Math.max(0, Math.floor(cy - r + oy));
    const maxY = Math.min(67, Math.ceil(cy + r + oy));
    const minX = Math.max(0, Math.floor(cx - r + ox));
    const maxX = Math.min(67, Math.ceil(cx + r + ox));
    for (let py = minY; py <= maxY; py++) {
      const ry = py - cy - oy;
      for (let px = minX; px <= maxX; px++) {
        const rx = px - cx - ox;
        const sx = Math.round(rx * cos + ry * sin + cx - x0);
        const sy = Math.round(-rx * sin + ry * cos + cy - y0);
        if (sy >= 0 && sy < h && sx >= 0 && sx < w) {
          const ch = rows[sy][sx];
          if (ch !== ".") {
            ctx.fillStyle = palette[ch];
            ctx.fillRect(px, py, 1, 1);
          }
        }
      }
    }
  }

  function spark(cx, cy, r, ch, core) {
    const x = Math.round(cx), y = Math.round(cy), rr = Math.round(r);
    if (rr < 0) return;
    dot(x, y, core || ch);
    for (let i = 1; i <= rr; i++) {
      dot(x - i, y, ch);
      dot(x + i, y, ch);
      dot(x, y - i, ch);
      dot(x, y + i, ch);
    }
    if (core && rr >= 2) {
      dot(x - 1, y - 1, ch); dot(x + 1, y - 1, ch);
      dot(x - 1, y + 1, ch); dot(x + 1, y + 1, ch);
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  function sheen(part, pos, slope, width, map, dx = 0, dy = 0) {
    const ox = part.x + Math.round(dx);
    const oy = part.y + Math.round(dy);
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = oy + j;
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const nc = map[c];
        if (!nc) continue;
        const px = ox + i;
        const d = Math.abs((px + py * slope) - pos);
        if (d <= width) {
          dot(px, py, d < width * 0.45 && map[nc] ? map[nc] : nc);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 68, 68);
    const t = ((frame % 48) + 48) % 48;
    const ang = -0.14 + Math.sin(t * Math.PI / 24) * 0.08;
    paintRot(ring, 34, 36, ang);
    if (t >= 6 && t < 20) spark(29, 17, Math.round(3 * pulse(t, 6, 11, 13, 20)), "A");
    if (t >= 26 && t < 38) spark(22, 50, Math.round(2 * pulse(t, 26, 31, 32, 38)), "B");
    return canvas;
  };
})();
return rubyring_16bit;
},
function(){
const sapphirering_16bit = (() => {
  // サファイアの指輪　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#d4f5ff", "C": "#201729", "D": "#85daff", "E": "#389cf0",
    "F": "#daeefe", "G": "#2661bf", "H": "#1d3880", "I": "#35314e", "J": "#e6ecf7",
    "K": "#121d4a", "L": "#8996ba", "M": "#788eb7", "N": "#abc4e5", "O": "#505478"
  };

  const ring = { x: 11, y: 9, rows: [
    "..................CCCCCCC..................",
    "................CCCCCCCCCCC................",
    "...............CCCBBBDDDDCCC...............",
    "..............CCBBBBDDDDDDECC..............",
    ".............CCBBBBDDDDDDEEECC.............",
    "............CCFFBBDDDBDDEEEFFCC............",
    "............CCFFDDBBEEEBBEEFFCC............",
    "...........CCBBDDBBEEEEEDDEGGGCC...........",
    "...........CCBDDDBEABEEEEDGGGGCC...........",
    "...........CCDDDBEEBEEEEEEDGGGCC...........",
    "........C..CCDDDBEEEEEEEEEEGGGCC..C........",
    "......CCCCCCCDDDBEEEEEEEEEEGHHCCCCCCC......",
    ".....CCCICCCCDDEBEEEEEEEEEEHHHCCCCICCC.....",
    "....CCIIIIICCDEEDEEEEEEEEEEHHHCCIIIIICC....",
    "...CCIIJJJIICEEEEDEEEEEEEEHHHHCIIJJJIICC...",
    "...CCIJAJJJICEEEEDDEEEEEEEHHHKCIJAJJJICC...",
    "..CCIIJJJJJIICFFGGDEEEEEEHHFFCIIJJJJJIICC..",
    "...CCIJJJLJICCFFGGGGGEHHHHHFFCCIJJJLJICC...",
    "...CCIIJJJIIMMMGGGGHHHHHHHKKIIIIIJJJIICC...",
    "....CCIIIIIMMMNNGGHHHHHHKKKMMIIIIIIIICC....",
    ".....CCCIMMMNNNNNNHHHHHKKMMMMMMIIIICCC.....",
    ".....CCMMMNNNNNNNNNCCCCCMMMMMMMMOIIICC.....",
    "....CCMMMNNNNNNCCCCCCCCCCCCCMMMMOOIIICC....",
    "...CCMMMNNNNNCCCCCC.....CCCCCCMMOOOIIICC...",
    "..CCMMMFNNNCCCC.............CCCCOOOOIIICC..",
    "..CCMMFFNNCCC.................CCCOOOOIICC..",
    ".CCNMMFFNCC.....................CCOOOIIICC.",
    ".CCNMFFFCC.......................CCOOOIICC.",
    ".CCNMFFFCC.......................CCOOOIICC.",
    ".CCNMFFFCC.......................CCOOOIICC.",
    "CCNNMFFFCC.......................CCOOOIIICC",
    ".CCFFAAACC.......................CCMMMOOCC.",
    ".CCFFAAACC.......................CCMMMOOCC.",
    ".CCFFAAACC.......................CCMMMOOCC.",
    ".CCFAFAAACC.....................CCMMMOOOCC.",
    "..CCFAAAAACCC.................CCCNMMMOOCC..",
    "..CCFAAAAAACCCC.............CCCCNNMMOOOCC..",
    "...CCFFAAAAFFCCCCCC.....CCCCCCNNNNMOOOCC...",
    "....CCFNAAAFFFFCCCCCCCCCCCCCNNNNNNOOOCC....",
    ".....CCNNAAAFFFFFFFCCCCCNNNNNNNNNOOOCC.....",
    "......CCNNNAAAFFFFFFFFNNNNNNNNNOOOOCC......",
    ".......CCCNNNAAAAFFFFFNNNNNNNMMOOCCC.......",
    "........CCCCNNNNAAAFFFNNMMMMMMMCCCC........",
    "..........CCCCCNNNNMMMMMMMMMCCCCC..........",
    "............CCCCCCCCCCCCCCCCCCC............",
    "...............CCCCCCCCCCCCC..............."
  ] };

  function dot(x, y, ch) {
    if (!ch || ch === ".") return;
    const c = palette[ch];
    if (!c) return;
    const px = Math.round(x), py = Math.round(y);
    if (px < 0 || px >= 64 || py < 0 || py >= 64) return;
    ctx.fillStyle = c;
    ctx.fillRect(px, py, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = part.x + Math.round(dx);
    const oy = part.y + Math.round(dy);
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = oy + j;
      if (py < 0 || py >= 64) continue;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const px = ox + i;
        if (px < 0 || px >= 64) continue;
        ctx.fillStyle = palette[ch];
        ctx.fillRect(px, py, 1, 1);
      }
    }
  }

  function paintRot(part, cx, cy, ang, dx = 0, dy = 0) {
    const rows = part.rows;
    const h = rows.length;
    if (!h) return;
    const w = rows[0].length;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const x0 = part.x, y0 = part.y;
    const r = Math.ceil(Math.hypot(Math.max(Math.abs(cx - x0), Math.abs(x0 + w - cx)), Math.max(Math.abs(cy - y0), Math.abs(y0 + h - cy)))) + 1;
    const ox = Math.round(dx), oy = Math.round(dy);
    const minY = Math.max(0, Math.floor(cy - r + oy));
    const maxY = Math.min(63, Math.ceil(cy + r + oy));
    const minX = Math.max(0, Math.floor(cx - r + ox));
    const maxX = Math.min(63, Math.ceil(cx + r + ox));
    for (let py = minY; py <= maxY; py++) {
      const ry = py - cy - oy;
      for (let px = minX; px <= maxX; px++) {
        const rx = px - cx - ox;
        const sx = Math.round(rx * cos + ry * sin + cx - x0);
        const sy = Math.round(-rx * sin + ry * cos + cy - y0);
        if (sy >= 0 && sy < h && sx >= 0 && sx < w) {
          const ch = rows[sy][sx];
          if (ch !== ".") {
            ctx.fillStyle = palette[ch];
            ctx.fillRect(px, py, 1, 1);
          }
        }
      }
    }
  }

  function spark(cx, cy, r, ch, core) {
    const x = Math.round(cx), y = Math.round(cy), rr = Math.round(r);
    if (rr < 0) return;
    dot(x, y, core || ch);
    for (let i = 1; i <= rr; i++) {
      dot(x - i, y, ch);
      dot(x + i, y, ch);
      dot(x, y - i, ch);
      dot(x, y + i, ch);
    }
    if (core && rr >= 2) {
      dot(x - 1, y - 1, ch); dot(x + 1, y - 1, ch);
      dot(x - 1, y + 1, ch); dot(x + 1, y + 1, ch);
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  function sheen(part, pos, slope, width, map, dx = 0, dy = 0) {
    const ox = part.x + Math.round(dx);
    const oy = part.y + Math.round(dy);
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = oy + j;
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const nc = map[c];
        if (!nc) continue;
        const px = ox + i;
        const d = Math.abs((px + py * slope) - pos);
        if (d <= width) {
          dot(px, py, d < width * 0.45 && map[nc] ? map[nc] : nc);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 64, 64);
    const t = ((frame % 48) + 48) % 48;
    const ang = 0.12 + Math.sin(t * Math.PI / 24) * 0.085;
    paintRot(ring, 32, 35, ang);
    if (t >= 10 && t < 24) spark(37, 13, Math.round(3 * pulse(t, 10, 16, 17, 24)), "A");
    if (t >= 28 && t < 38) spark(19, 24, 1, "A");
    if (t >= 34 && t < 44) spark(45, 24, 1, "B");
    return canvas;
  };
})();
return sapphirering_16bit;
},
function(){
const emeraldring_16bit = (() => {
  // エメラルドの指輪　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#c4ffd6", "C": "#fffbd0", "D": "#201729", "E": "#6cf09b",
    "F": "#22c975", "G": "#008f54", "H": "#ffed76", "I": "#072e29", "J": "#045740",
    "K": "#f79f2a", "L": "#d97a12", "M": "#ffc523", "N": "#ad531d", "O": "#883b20"
  };

  const ring = { x: 12, y: 11, rows: [
    "...............DDDDDDDDDDDDDD................",
    "..............DDDDDDDDDDDDDDDD...............",
    ".............DDEEEEEEEEEEEEEEDDD.............",
    "............DDFFEEEEEEEEEEEEEGDDD............",
    "...........DDCHFEEEEEEEEEEEEGGCHDD...........",
    "..........DDFHHFFEEEEEEEEEEEGGHHDD...........",
    "..........DDFHHFFFFFFFFFFFFIIIHHDD...........",
    "..........DDFFFFFFEEEEEFFFFIIIIIDD...........",
    "..........DDFFFFFFEABEEFFFFIIIIIDD...........",
    "..........DDFFFFFFEEEEEFFFFIIIIIDD...........",
    "..........DDFFFFFFEEEEEFFFFIIIIIDD...........",
    "..........DDFFFFFFFFFFFFFFFIIIIIDD...........",
    "..........DDFFFFFFFFFFFFFFFIIIIIDD...........",
    "..........DDFFFFFFFFFFFFFFFIIIIIDD...........",
    "..........DDFCHFFJJJJJJJJJJIIICHDD...........",
    "..........DDGHHGGJJJJJJJJJJJGGHHDDD..........",
    ".........DDDKHHGJJJJJJJJJJJJGGHHLDDD.........",
    ".......DDDMKKKGGJJJJJJJJJJJJJGLLLNNDDD.......",
    "......DDDMMKKKKKKKKKKKLLLLLLLLLLLNNNDDD......",
    ".....DDMMMMKKKKKKKKKKKLLLLLLLLLLLNNNNNDD.....",
    "....DDMMMMMKKKKKKKKKKKLLLLLLLLLLLNNNNNNDD....",
    "...DDMMMMMMKKKKKKKDDDDDDDDDLLLLLLNNNNNNNDD...",
    "..DDMMMMMMMKKKKKDDDDDDDDDDDDDLLLLNNNNNNNNDD..",
    "..DDMMMMMMMKKKDDDD.........DDDDLLNNNNNNNNDD..",
    ".DDMMMMMMMMKKDDD.............DDDLNNNNNNNNNDD.",
    ".DDMMMMMMMMKDD.................DDNNNNNNNNNDD.",
    "DDMMMMMMMMMDD...................DDNNNNNNNNNDD",
    "DDMMMMMMMMMDD...................DDNNNNNNNNNDD",
    "DDMMMMMMMMDD.....................DDNNNNNNNNDD",
    "DDMMMMMMMMDD.....................DDNNNNNNNNDD",
    "DDCCCHHHHHDD.....................DDKKNOOLLLDD",
    "DDCCCHHHHHHDD...................DDKKKKOOLLLDD",
    "DDCCCHHHHHHDD...................DDKKKKKOLLLDD",
    ".DDCCHHHHHHHDD.................DDKKKKKKOLLDD.",
    ".DDCCCHHHHHHHDDD.............DDDKKKKKKOLLLDD.",
    "..DDCCCHKKHHHHDDDD.........DDDDKKKKKKNOLLDD..",
    "..DDCHCCKKHHHHHHDDDDDDDDDDDDDKKKKKKKKNKLLDD..",
    "...DDHHCCKHHHHHHHMDDDDDDDDDMKKKKKKKKKKKLDD...",
    "....DDHHCCKHHHHHHMMMMMMMMMMMKKKNNKKKKKKDD....",
    ".....DDHHHCCHHHHHMMMMMMMMMMMKKKKNNKKKKDD.....",
    "......DDDHHCCCHHHLLMMMMMLLLMKKKKKKKKDDD......",
    ".......DDDHHHCCCLLMMMMMLLLMMKKKKKKKDDD.......",
    ".........DDDHHHCCCCMMMLLLMMMKKKKKDDD.........",
    "..........DDDDDHHMCCCMMMMMMMKKDDDDD..........",
    "............DDDDDDDDDDMDDDDDDDDDD............",
    "...............DDDDDDDDDDDDDDD...............",
    "......................D......................"
  ] };

  const mask = { x: 24, y: 13, rows: [
    "...FFFFFFFFFFFFFF...",
    "..FFFFFFFFFFFFFFFF..",
    ".FFFFFFFFFFFFFFFFFF.",
    "FFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFF",
    ".FFFFFFFFFFFFFFFFFF.",
    "..FFFFFFFFFFFFFFFF.."
  ] };

  function dot(x, y, ch) {
    if (!ch || ch === ".") return;
    const c = palette[ch];
    if (!c) return;
    const px = Math.round(x), py = Math.round(y);
    if (px < 0 || px >= 68 || py < 0 || py >= 68) return;
    ctx.fillStyle = c;
    ctx.fillRect(px, py, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = part.x + Math.round(dx);
    const oy = part.y + Math.round(dy);
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = oy + j;
      if (py < 0 || py >= 68) continue;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const px = ox + i;
        if (px < 0 || px >= 68) continue;
        ctx.fillStyle = palette[ch];
        ctx.fillRect(px, py, 1, 1);
      }
    }
  }

  function paintRot(part, cx, cy, ang, dx = 0, dy = 0) {
    const rows = part.rows;
    const h = rows.length;
    if (!h) return;
    const w = rows[0].length;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const x0 = part.x, y0 = part.y;
    const r = Math.ceil(Math.hypot(Math.max(Math.abs(cx - x0), Math.abs(x0 + w - cx)), Math.max(Math.abs(cy - y0), Math.abs(y0 + h - cy)))) + 1;
    const ox = Math.round(dx), oy = Math.round(dy);
    const minY = Math.max(0, Math.floor(cy - r + oy));
    const maxY = Math.min(67, Math.ceil(cy + r + oy));
    const minX = Math.max(0, Math.floor(cx - r + ox));
    const maxX = Math.min(67, Math.ceil(cx + r + ox));
    for (let py = minY; py <= maxY; py++) {
      const ry = py - cy - oy;
      for (let px = minX; px <= maxX; px++) {
        const rx = px - cx - ox;
        const sx = Math.round(rx * cos + ry * sin + cx - x0);
        const sy = Math.round(-rx * sin + ry * cos + cy - y0);
        if (sy >= 0 && sy < h && sx >= 0 && sx < w) {
          const ch = rows[sy][sx];
          if (ch !== ".") {
            ctx.fillStyle = palette[ch];
            ctx.fillRect(px, py, 1, 1);
          }
        }
      }
    }
  }

  function spark(cx, cy, r, ch, core) {
    const x = Math.round(cx), y = Math.round(cy), rr = Math.round(r);
    if (rr < 0) return;
    dot(x, y, core || ch);
    for (let i = 1; i <= rr; i++) {
      dot(x - i, y, ch);
      dot(x + i, y, ch);
      dot(x, y - i, ch);
      dot(x, y + i, ch);
    }
    if (core && rr >= 2) {
      dot(x - 1, y - 1, ch); dot(x + 1, y - 1, ch);
      dot(x - 1, y + 1, ch); dot(x + 1, y + 1, ch);
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  function sheen(part, pos, slope, width, map, dx = 0, dy = 0) {
    const ox = part.x + Math.round(dx);
    const oy = part.y + Math.round(dy);
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = oy + j;
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const nc = map[c];
        if (!nc) continue;
        const px = ox + i;
        const d = Math.abs((px + py * slope) - pos);
        if (d <= width) {
          dot(px, py, d < width * 0.45 && map[nc] ? map[nc] : nc);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 68, 68);
    const t = ((frame % 48) + 48) % 48;
    const ang = -0.1 + Math.sin(t * Math.PI / 24) * 0.08;
    paintRot(ring, 34, 36, ang);
    if (Math.abs(ang + 0.1) < 0.04) {
      const pos = 30 + ((t * 1.6) % 64);
      sheen(mask, pos, 0.72, 2.0, { "F": "A" });
    }
    if (t >= 20 && t < 32) spark(34, 52, Math.round(2 * pulse(t, 20, 25, 26, 32)), "C");
    return canvas;
  };
})();
return emeraldring_16bit;
},
function(){
const guardamulet_16bit = (() => {
  // 守護のアミュレット　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#d4f5ff", "C": "#99f4ff", "D": "#e0ffff", "E": "#201729",
    "F": "#abc4e5", "G": "#788eb7", "H": "#35314e", "I": "#c3cde6", "J": "#8996ba",
    "K": "#daeefe", "L": "#2661bf", "M": "#389cf0", "N": "#1d3880", "O": "#85daff",
    "P": "#505478", "Q": "#121d4a"
  };

  const chain = { x: 19, y: 7, rows: [
    "..E...........................E..",
    ".EFE.........................EGE.",
    "EFFFE.......................EGGGE",
    ".EFFFE.....................EGGGE.",
    "..EFFE.....................EGGE..",
    "..EFFFE...................EGGGE..",
    "...EFFE...................EGGE...",
    "....EFFE.................EGGE....",
    "....EFFFE...............EGGGE....",
    ".....EEFFE.............EGGEE.....",
    ".....EFFFE.............EGGGE.....",
    "......EEFFE...........EGGEE......",
    ".......EFHEE.........EEHGE.......",
    "........EFFFE.......EGGGE........",
    "........EFHEE.......EEHGE........",
    ".........EFFFE.....EGGGE.........",
    "..........EFFE.....EGGE..........",
    "...........EFFE...EGGE...........",
    "...........EFHFE.EGHGE...........",
    "............EFFE.EGGE............",
    "............EFHFEGHGE............",
    ".............EFFGGGE.............",
    "..............EFEGE..............",
    "...............E.E..............."
  ] };

  const med = { x: 10, y: 24, rows: [
    "........................EEE.......................",
    ".......................EEEEE......................",
    "......................EEFFFEE.....................",
    ".....................EEFFFFFEE....................",
    "....................EEFFFFFFFEE...................",
    "....EE..............EEFFFEFFFEE..............EE...",
    "...EEEEE.....EEEEEEEEEFFFFFFFEEEEEEEE......EEEEE..",
    "..EEIAEEEE..EEEEEEEEEEEFFFFFEEEEEEEEEE...EEEEJJEE.",
    "..EEIHAAEEEEEKKKKKKKKKKKFFFFFFFFFFFGGEEEEEEJJHJEE.",
    ".EEIIIHAAAEEEKKAAAAAAAAAAAAAAAAAAAAAAEEEEJJHHJJEE.",
    ".EEIIIIHHAAIEKKKKKKKKKFFFFFFFFFFFGGGGEEJJJHHJJJJEE",
    ".EEIIIIIIHHAIKKKHHHHHHHHHHHHHHHHHHGGGJJJHHHJJJJJEE",
    "EEIIHHIIIIHHIKKKHHHHHHHHHHHHHHHHHHGGGJJHHJJJJHHJEE",
    ".EEIIHHHHIIIHKKKHHHHHHHHLLLHHHHHHHGGGJHJJJHHHHJJEE",
    "..EEIIIIHHHIIKKKHHHHHHLLMMMLLHHHHHGGGJJJHHHJJJJEE.",
    "...EEIIIIIIHHKKKHHHHHHLMMMMMLHHHHHGGGJHHJJJJJJEE..",
    "....EEIIIIIIIKKKHHHHHLLABMMMLLHHHHGGGJJJJJJJJEE...",
    ".....EEIIIIIIKKFHHHHHLLMMMMMLLHHHHGGGJJJJJJJEE....",
    "......EEEEEEEKKFHHHHNLLMMOMMLLNHHHGGGEEEEEEEE.....",
    ".......EEEEEEFKFHHHHNLLMMOMMLLNHHHGGPEEEEEEE......",
    "...........EEFKFFHHHNLLMMMMMLLNHHHGPPEE...........",
    "............EEFFFFHHHNLLLMLLLNHHHGPPPEE...........",
    ".............EEFFFHHHNNLLLLLNNHHHPPPEE............",
    ".............EEFFFFHHHNNNNNNNHHHPPPPEE............",
    "..............EEFFFHHHQQNNNQQHHHPPPEE.............",
    "..............EEFFFGHHHHQQQHHHHPPPPEE.............",
    "...............EEFGGHHHHHHHHHHPPPPEE..............",
    "...............EEGGGGHHHHHHHHPPPPPEE..............",
    "................EEGGGGHHHHHHPPPPPEE...............",
    "................EEGGGGGHHHHPPPPPEE................",
    ".................EEEGGGGHHPPPPPEE.................",
    "..................EEEGGGPPPPPPEE..................",
    "....................EEGGPPPPPEE...................",
    ".....................EEPPPPPEE....................",
    "......................EEPPPEE.....................",
    ".......................EEEEE......................",
    "........................EEE......................."
  ] };

  function dot(x, y, ch) {
    if (!ch || ch === ".") return;
    const c = palette[ch];
    if (!c) return;
    const px = Math.round(x), py = Math.round(y);
    if (px < 0 || px >= 70 || py < 0 || py >= 70) return;
    ctx.fillStyle = c;
    ctx.fillRect(px, py, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = part.x + Math.round(dx);
    const oy = part.y + Math.round(dy);
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = oy + j;
      if (py < 0 || py >= 70) continue;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const px = ox + i;
        if (px < 0 || px >= 70) continue;
        ctx.fillStyle = palette[ch];
        ctx.fillRect(px, py, 1, 1);
      }
    }
  }

  function paintRot(part, cx, cy, ang, dx = 0, dy = 0) {
    const rows = part.rows;
    const h = rows.length;
    if (!h) return;
    const w = rows[0].length;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const x0 = part.x, y0 = part.y;
    const r = Math.ceil(Math.hypot(Math.max(Math.abs(cx - x0), Math.abs(x0 + w - cx)), Math.max(Math.abs(cy - y0), Math.abs(y0 + h - cy)))) + 1;
    const ox = Math.round(dx), oy = Math.round(dy);
    const minY = Math.max(0, Math.floor(cy - r + oy));
    const maxY = Math.min(69, Math.ceil(cy + r + oy));
    const minX = Math.max(0, Math.floor(cx - r + ox));
    const maxX = Math.min(69, Math.ceil(cx + r + ox));
    for (let py = minY; py <= maxY; py++) {
      const ry = py - cy - oy;
      for (let px = minX; px <= maxX; px++) {
        const rx = px - cx - ox;
        const sx = Math.round(rx * cos + ry * sin + cx - x0);
        const sy = Math.round(-rx * sin + ry * cos + cy - y0);
        if (sy >= 0 && sy < h && sx >= 0 && sx < w) {
          const ch = rows[sy][sx];
          if (ch !== ".") {
            ctx.fillStyle = palette[ch];
            ctx.fillRect(px, py, 1, 1);
          }
        }
      }
    }
  }

  function spark(cx, cy, r, ch, core) {
    const x = Math.round(cx), y = Math.round(cy), rr = Math.round(r);
    if (rr < 0) return;
    dot(x, y, core || ch);
    for (let i = 1; i <= rr; i++) {
      dot(x - i, y, ch);
      dot(x + i, y, ch);
      dot(x, y - i, ch);
      dot(x, y + i, ch);
    }
    if (core && rr >= 2) {
      dot(x - 1, y - 1, ch); dot(x + 1, y - 1, ch);
      dot(x - 1, y + 1, ch); dot(x + 1, y + 1, ch);
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  function sheen(part, pos, slope, width, map, dx = 0, dy = 0) {
    const ox = part.x + Math.round(dx);
    const oy = part.y + Math.round(dy);
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = oy + j;
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const nc = map[c];
        if (!nc) continue;
        const px = ox + i;
        const d = Math.abs((px + py * slope) - pos);
        if (d <= width) {
          dot(px, py, d < width * 0.45 && map[nc] ? map[nc] : nc);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 70, 70);
    const t = ((frame % 48) + 48) % 48;
    paint(chain);
    const ang = Math.sin(t * Math.PI / 24) * 0.085;
    paintRot(med, 35, 29, ang);
    // Faint pulsing blue magic stone core
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);
    const gx = 35 - Math.sin(ang) * 14;
    const gy = 29 + Math.cos(ang) * 14;
    if (glow > 0.45) {
      const c = glow > 0.8 ? "A" : "D";
      dot(gx, gy, c); dot(gx - 1, gy, "C");
      dot(gx + 1, gy, "C"); dot(gx, gy - 1, c);
      dot(gx, gy + 1, "C");
    }
    if (glow > 0.88) spark(gx, gy, 3, "B", "A");
    return canvas;
  };
})();
return guardamulet_16bit;
},
function(){
const magicpendant_16bit = (() => {
  // 魔法のペンダント　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#f5dcff", "C": "#dc9eff", "D": "#fffbd0", "E": "#201729",
    "F": "#ffc523", "G": "#d97a12", "H": "#883b20", "I": "#ffed76", "J": "#f79f2a",
    "K": "#ae5beb", "L": "#7a2eb8", "M": "#ad531d", "N": "#4a1d75"
  };

  const chain = { x: 20, y: 7, rows: [
    "..E.........................E..",
    ".EFE.......................EGE.",
    "EFFFE.....................EGGGE",
    ".EFFFE...................EGGGE.",
    "..EFFE...................EGGE..",
    "..EFFFE.................EGGGE..",
    "...EFFEE...............EEGGE...",
    "....EFFFE.............EGGGE....",
    "....EFFFE.............EGGGE....",
    ".....EFFFE...........EGGGE.....",
    "......EFFFE.........EGGGE......",
    ".......EFFE.........EGGE.......",
    ".......EFFFE.......EGGGE.......",
    "........EFFFE.....EGGGE........",
    ".........EFFFE...EGGGE.........",
    ".........EFFFE...EGGGE.........",
    "..........EEFFE.EGGEE..........",
    "...........EFHFEGHGE...........",
    "............EFFEGGE............",
    "............EFHGHGE............",
    ".............EGGGE.............",
    "..............EGE..............",
    "...............E..............."
  ] };

  const pend = { x: 18, y: 24, rows: [
    ".................E.................",
    "................EEE................",
    "...............EEFEE...............",
    "...............EEFEE...............",
    ".............EEEEFEEEE.............",
    "............EEEEDADEEEE............",
    "...........EEFFFIFIFFFEE...........",
    "............EEEEDFDEEEE............",
    ".............EEDDFJGEE.............",
    "............EEDDCFKJGEE............",
    "...........EEDDCBFBKJGEE...........",
    ".........EEEDDCCBBBKKJGEEE.........",
    "........EEEDDCCBBBBBKKJGEEE........",
    ".......EEDDDCCCBBBBBLLLJGGEE.......",
    "......EEDDDCCCBBBBBBBLLLJGGEE......",
    ".....EEDDIICCCBBCCCCCLLLJGGGEE.....",
    "....EEDDIICCCBBCCCCCCLLLLJGGGEE....",
    "...EEDIIICCCCBCCCCCCCCLLLLGGGGEE...",
    "..EEDIIIKKKKBBCCCCCCCCLLLLLGGGGEE..",
    ".EEIIIIIKKKKBCCCCCCCCCCLLLLGGGGGEE.",
    ".EEIIIIKKKKBBCCCCCCCCCCLLLLLGGGGEE.",
    "EEIIIIIDKKKBACCCCCCCCCCLLLLLGGGGGEE",
    "EEIIIIIDKKKACCCCCCCCCCCLLLLLGGGGGEE",
    "EEIIIIIDKKBBCCCCCCCCCCCLLLLLGGGGGEE",
    "EEIIIIIDKKBKCCCCCCCCCCCLLLLLGGGGMEE",
    ".EEIIIIDKKKKCCCCCCCCCCCLLLLLGGGMEE.",
    ".EEIIIIDKKKKKCCCCCCCCCLLLLLGGGMMEE.",
    "..EEIIIDFKKKKCCCCCCCCCLLLLGGMMMEE..",
    "...EEEIIFKKKKCCCCCCCCCLLLLGMMEEE...",
    "....EEEIIFKKKKCCCCCCCNNNNMMMEEE....",
    "......EEEIFFKKCCCCCCCNNMMMEEE......",
    ".......EEEIFFKKCCCCCNNMMMEEE.......",
    ".........EEEIFFJJJGGMMMEEE.........",
    "..........EEEEIFJJGMHEEEE..........",
    "............EEEEEJEEEEE............",
    "..............EEEEEEE..............",
    ".................E................."
  ] };

  function dot(x, y, ch) {
    if (!ch || ch === ".") return;
    const c = palette[ch];
    if (!c) return;
    const px = Math.round(x), py = Math.round(y);
    if (px < 0 || px >= 70 || py < 0 || py >= 70) return;
    ctx.fillStyle = c;
    ctx.fillRect(px, py, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    const ox = part.x + Math.round(dx);
    const oy = part.y + Math.round(dy);
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = oy + j;
      if (py < 0 || py >= 70) continue;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const px = ox + i;
        if (px < 0 || px >= 70) continue;
        ctx.fillStyle = palette[ch];
        ctx.fillRect(px, py, 1, 1);
      }
    }
  }

  function paintRot(part, cx, cy, ang, dx = 0, dy = 0) {
    const rows = part.rows;
    const h = rows.length;
    if (!h) return;
    const w = rows[0].length;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const x0 = part.x, y0 = part.y;
    const r = Math.ceil(Math.hypot(Math.max(Math.abs(cx - x0), Math.abs(x0 + w - cx)), Math.max(Math.abs(cy - y0), Math.abs(y0 + h - cy)))) + 1;
    const ox = Math.round(dx), oy = Math.round(dy);
    const minY = Math.max(0, Math.floor(cy - r + oy));
    const maxY = Math.min(69, Math.ceil(cy + r + oy));
    const minX = Math.max(0, Math.floor(cx - r + ox));
    const maxX = Math.min(69, Math.ceil(cx + r + ox));
    for (let py = minY; py <= maxY; py++) {
      const ry = py - cy - oy;
      for (let px = minX; px <= maxX; px++) {
        const rx = px - cx - ox;
        const sx = Math.round(rx * cos + ry * sin + cx - x0);
        const sy = Math.round(-rx * sin + ry * cos + cy - y0);
        if (sy >= 0 && sy < h && sx >= 0 && sx < w) {
          const ch = rows[sy][sx];
          if (ch !== ".") {
            ctx.fillStyle = palette[ch];
            ctx.fillRect(px, py, 1, 1);
          }
        }
      }
    }
  }

  function spark(cx, cy, r, ch, core) {
    const x = Math.round(cx), y = Math.round(cy), rr = Math.round(r);
    if (rr < 0) return;
    dot(x, y, core || ch);
    for (let i = 1; i <= rr; i++) {
      dot(x - i, y, ch);
      dot(x + i, y, ch);
      dot(x, y - i, ch);
      dot(x, y + i, ch);
    }
    if (core && rr >= 2) {
      dot(x - 1, y - 1, ch); dot(x + 1, y - 1, ch);
      dot(x - 1, y + 1, ch); dot(x + 1, y + 1, ch);
    }
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / Math.max(1, p - s), (e - t) / Math.max(1, e - rel)));
  }

  function sheen(part, pos, slope, width, map, dx = 0, dy = 0) {
    const ox = part.x + Math.round(dx);
    const oy = part.y + Math.round(dy);
    const rows = part.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = oy + j;
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const nc = map[c];
        if (!nc) continue;
        const px = ox + i;
        const d = Math.abs((px + py * slope) - pos);
        if (d <= width) {
          dot(px, py, d < width * 0.45 && map[nc] ? map[nc] : nc);
        }
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 70, 70);
    const t = ((frame % 48) + 48) % 48;
    paint(chain);
    const ang = Math.sin(t * Math.PI / 24) * 0.1;
    paintRot(pend, 35, 29, ang);
    const gx = 35 - Math.sin(ang) * 16;
    const gy = 29 + Math.cos(ang) * 16;
    // Clear luminous violet crystal heartbeat glow
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 16);
    if (glow > 0.5) {
      dot(gx, gy, "A");
      dot(gx - 1, gy, "B"); dot(gx + 1, gy, "C");
      dot(gx, gy - 1, "B"); dot(gx, gy + 1, "C");
    }
    if (t >= 8 && t < 20) spark(35, 30, Math.round(2 * pulse(t, 8, 13, 14, 20)), "D");
    return canvas;
  };
})();
return magicpendant_16bit;
}
]);
