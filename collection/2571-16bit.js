window.pixelBatch("2571-16bit",[
function(){
const ancientgear_16bit = (() => {
  // 古代の歯車　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#0f7291", "C": "#99f4ff", "D": "#e0ffff", "E": "#201729",
    "F": "#f5be76", "G": "#d68846", "H": "#4f2419", "I": "#045740", "J": "#38dcf5",
    "K": "#a85a2d", "L": "#7a3b22"
  };

  const gear = { x: 8, y: 9, rows: [
    "..................EEEE.........EEEE..................",
    "................EEEEEEE.......EEEEEEE................",
    "...............EEEFFFFEE.....EEFFFFEEE...............",
    "..............EEFFFFFFFEE...EEFFFFFFGEE..............",
    "..............EEFFFFFFFEEEEEEEFFFFFGGEE..............",
    "...............EEFFFFFFFEEEEEFFFFFGGEE...............",
    "...............EEFFFFFFFFGGGGFFFGGGGEE...............",
    "........EE.....EEFFFFFFFGGGGGGGGGGGGEE.....EE........",
    ".......EEEEE...EEEFFFHHHHHHHHHHHGGGEEE...EEEEE.......",
    "......EEFFEEEEEEFFHHHHGGGGGGGGGHHHHGGEEEEEEGGEE......",
    ".....EEFFFFFEEEFFHHHGIJJDJJJJGGGGHHHGGEEEGGGGGEE.....",
    "....EEFFFFFFFFFHHHFGGJGGGGGGGGGGGGGHHHKKGGGGGGKEE....",
    "....EEFFFFFFFFHHFFGIGGFFFFFFFFFGGGGGGHHKKGGGGKKEE....",
    "...EEFFFFFFFFHHFFGGGFFFEEEEEGGFFFGIGJKHHKGGGKKKKEE...",
    "....EEFFFFFFHHFFGIFFEEEEEEEEGGGGEFFKJJKHHKGKKKKEE....",
    ".....EEFFFFFHFFGGFFEEEEEEEEEGGGGEEFFKJJKHKKKKKEE.....",
    "......EEFFFHHFJIFFEE.EEEEEEEGGGEEEEFFKDKHHKKKEE......",
    ".......EEFHHGJGFFGGEEEEGGKKKGGGEE.EEFFKJKHHKEE.......",
    ".......EEFHHJJGFGGGGEGKKFFFFKKKKEE.EEFKJKHHKEE.......",
    "......EEFFHGDGFGGGGGGFFFFLLLLLKKKEE.EEFKJKHKKEE......",
    "..EEEEEEFHHIJGFEGGGGKKLLLLELLLLKKKEEEEFKKKHHKEEEEEE..",
    ".EEEEEEEGHGJGFFEEEGKKLLEEEEEEELLKKEEEEFFKKKHKEEEEEEE.",
    "EEFFFFFFGHGJGFEEEEGKLLEEEEEEEEELLKKEEEEFKIKHKKKKKKKEE",
    "EEFFFFFGGHGJGFEEEEGKLLEEEEEEEEELLKKEEEKFKKKHLLKKKKKEE",
    "EEFFFFFGGHGGGFEEEEKKLLEEEEEEEEELLKKKKKKFKKKHLLKKKKKEE",
    "EEFFFFFGGHGGGFEEEEKLLEEEEEEEEEEELLKKKKKFKKLHLLKKKKLEE",
    "EEFFFFFGGHGGGFEEEEKKLLEEEEEEEEELLKKKKKKFKLLHLLKKLLLEE",
    "EEFFFFFGGHGGGFEEEEGKLLEEEEEEEEELLKKEEEKFLJLHLLKLLLLEE",
    "EEFFFFFFGHGGGFEEEEGKLLEEEEEEEEELLKKEEEEFLJLHLKLLLLLEE",
    ".EEEEEEEGHGGGFFEEEKKKLLEEEEEEELLKKEEEEFFLJLHLEEEEEEE.",
    "..EEEEEEGHHGGGFEGKKKKKLLLLELLLLKKKEEEEFLJLHHLEEEEEE..",
    "......EEGGHGJGFGKKKKKKKLLLLLLLKKKEE.EEFLDLHLLEE......",
    ".......EEGHHGJGFKKKKEKKKKKLKKKKKEE.EEFLJJHHLEE.......",
    ".......EEGHHGJIFFKKEEEEKKKKKKKKEE.EEFFLJLHHLEE.......",
    "......EEGGGHHKDKFFEE.EEEEEEEKKKEEEEFFLJLHHLLLEE......",
    ".....EEGGGGKHKJJKFFEEEEEEEEEKKKLEEFFLLLLHLLLLLEE.....",
    "....EEGGGGGKHHKJJKFFEEEEEEEEKKLLEFFLLLLHHLLLLLLEE....",
    "...EEGGGGGGGKHHKJKKKFFFEEEEELLFFFLLLLLHHLLLLLLLLEE...",
    "....EEGGGGGGKKHHKKKKKKFFFFFFFFFLLLLLLHHLLLLLLLLEE....",
    "....EEGGGGGGGKKHHHKKKKKKKKLLLLLJLLLHHHLLLLLLLLLEE....",
    ".....EEGGGGGEEEKKHHHKKKIJJJJDJJLLHHHLLEEELLLLLEE.....",
    "......EEGGEEEEEEKKHHHHKKLLLLLLLHHHHLLEEEEEELLEE......",
    ".......EEEEE...EEEKKKHHHHHHHHHHHLLLEEE...EEEEE.......",
    "........EE.....EEKKKKKLLLLLLLLLLLLLLEE.....EE........",
    "...............EEKKKKKKKLLLLLLLLLLLLEE...............",
    "...............EEKKKKKKKEEEEELLLLLLLEE...............",
    "..............EEKKKKKKKEEEEEEELLLLLLLEE..............",
    "..............EEKKKKKKKEE...EELLLLLLLEE..............",
    "...............EEEKKKKEE.....EELLLLEEE...............",
    "................EEEEEEE.......EEEEEEE................",
    "..................EEEE.........EEEE.................."
  ] };

  const runes = { x: 19, y: 19, rows: [
    "...........JJDJJJJ.............",
    "..........J....................",
    "...............................",
    ".........................J.....",
    ".........................JJ....",
    "..........................JJ...",
    "...J.......................D...",
    "..J.........................J..",
    ".JJ.........................J..",
    ".D...........................J.",
    ".J.............................",
    "J..............................",
    "J..............................",
    "J..............................",
    "...............................",
    "...............................",
    "...............................",
    "..............................J",
    "..............................J",
    "..............................J",
    ".............................J.",
    ".J...........................D.",
    "..J.........................JJ.",
    "..J.........................J..",
    "...D.......................J...",
    "...JJ..........................",
    "....JJ.........................",
    ".....J.........................",
    "...............................",
    "....................J..........",
    ".............JJJJDJJ..........."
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
    // Rotate slowly by ~2 teeth (approx 1.25 rad? Actually ease nicely back & forth 0.55 rad)
    const p = t < 18 ? t / 18 : (t < 24 ? 1 : (t < 42 ? 1 - (t - 24) / 18 : 0));
    const ease = p * p * (3 - 2 * p);
    const ang = ease * 0.62;
    paintRot(gear, 34, 34, ang);
    // Ancient cyan runes twinkling during pause
    const glow = (t >= 18 && t < 28) || (t >= 40);
    if (glow) {
      const rRows = runes.rows;
      const cos = Math.cos(ang), sin = Math.sin(ang);
      for (let j = 0; j < rRows.length; j++) {
        const row = rRows[j];
        for (let i = 0; i < row.length; i++) {
          if (row[i] !== ".") {
            const lx = runes.x + i - 34, ly = runes.y + j - 34;
            const px = 34 + lx * cos - ly * sin;
            const py = 34 + lx * sin + ly * cos;
            dot(px, py, (t % 4 < 2) ? "A" : "D");
          }
        }
      }
    }
    return canvas;
  };
})();
return ancientgear_16bit;
},
function(){
const energycore_16bit = (() => {
  // エネルギーコア　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#e0ffff", "C": "#99f4ff", "D": "#38dcf5", "E": "#18a9c9",
    "F": "#0f7291", "G": "#1d3880", "H": "#201729", "I": "#35314e", "J": "#886eb8",
    "K": "#abc4e5", "L": "#daeefe", "M": "#594582", "N": "#505478", "O": "#3b2e59",
    "P": "#241c38", "Q": "#141021"
  };

  const core = { x: 18, y: 18, rows: [
    "..............EEEEF..............",
    "..........EEEEEEEEEEFFF..........",
    "........EEEEEEEEEEEEEEFFF........",
    ".......EEEEEEEEEEEEEEEEFFF.......",
    "......EEEEDDDDDDDDDEEEEEFFF......",
    ".....EEEDDDDDDDDDDDDDEEEEFFF.....",
    "....EEEDDDDDDDDDDDDDDDEEEEFFF....",
    "...EEEDDDDDDDDCCDDDDDDDEEEEFFF...",
    "..EEEDDDDDDCCCCCCCCDDDDDEEEFFFG..",
    "..EEEDDDDDCCCCCCCCCCDDDDEEEEFFF..",
    ".EEEDDDDDCCCCCCCCCCCCDDDDEEEFFFG.",
    ".EEEDDDDCCCCCCBBBCCCCCDDDEEEFFFG.",
    ".EEEDDDDCCCCBBBBBBBCCCDDDEEEFFFG.",
    ".EEEDDDDCCCCBBBBBBBBCCCDDDEEFFFG.",
    "EEEEDDDCCCCBBBBBBBBBCCCDDDEEFFFGG",
    "EEEEDDDCCCCBBBBAABBBCCCDDDEEFFFGG",
    "EEEEDDDDCCCBBBBAAABBCCCDDDEEFFFGG",
    "EEEEDDDDCCCCBBBBABBBCCCDDEEEFFFGG",
    "FEEEDDDDCCCCBBBBBBBBCCDDDEEEFFFGG",
    ".EEEEDDDDCCCCBBBBBBCCCDDDEEEFFGG.",
    ".FEEEDDDDDCCCCCCCCCCCDDDEEEFFFGG.",
    ".FEEEEDDDDDCCCCCCCCCDDDDEEEFFGGG.",
    ".FFEEEEDDDDDDCCCCCDDDDDEEEFFFGGG.",
    "..FFEEEEDDDDDDDDDDDDDDEEEFFFGGG..",
    "..FFFEEEEEDDDDDDDDDDEEEEFFFFGGG..",
    "...FFFEEEEEEEDDDDEEEEEEFFFFGGG...",
    "....FFFEEEEEEEEEEEEEEEFFFFGGG....",
    ".....FFFFEEEEEEEEEEEFFFFFGGG.....",
    "......FFFFFFFFFFFFFFFFFGGGG......",
    ".......FFFFFFFFFFFFFFGGGGG.......",
    "........GFFFFFFFFFFGGGGGG........",
    "..........GGGGGGGGGGGGG..........",
    "..............GGGGG.............."
  ] };

  const cage = { x: 8, y: 8, rows: [
    ".........................HHH.........................",
    "......................HHHHHHHHH......................",
    "...................HHHHHHIIIHHHHHH...................",
    "................HHHHHHJJIIIIIJJHHHHHH................",
    "..............HHHHHJKKKIILIIIIKKKMHHHHH..............",
    ".............HHHJKKKKKJIIIIIIIMKKKKKMHHH.............",
    "...........HHHJKKKKJJJJIIIIIIIMMMMKKKKMHHH...........",
    ".........HHHHJKKJJJJJJJJIIIIIMMMMMMMMKKMHHHH.........",
    "........HHHNNKKJJJJJJJJJHIIIHMMMMMMMMMKKNNHHH........",
    ".......HHNNNNNJJJJJJHHHHHHHHHHHHHMMMMMMNNNNNHH.......",
    ".......HHNLNNNNJJJHHHHHH.HHH.HHHHHHMMMNNLNNNHH.......",
    "......HHNNNNNNNJHHHH.............HHHHMNNNNNNNHH......",
    "......HHNNNNNNNHHH.................HHHNNNNNNNHH......",
    ".....HHJKNNNNNNHH...................HHNNNNNNOOHH.....",
    "....HHJKKJNNNNHH.....................HHNNNNOOOOHH....",
    "....HHKKJJJJHHH.......................HHHOOOOOOHH....",
    "...HHJKJJJJHHH.........................HHHOOOOOOHH...",
    "...HHKKJJJJHH...........................HHOOOOOOHH...",
    "...HHKKJJJHH.............................HHOOOOOHH...",
    "..HHJKJJJJHH......HH.............HH......HHOOOOOOHH..",
    "..HHKKJJJHH...HHHHHHH...........HHHHHHH...HHOOOOOHH..",
    "..HHKKJJJHHHHHHHHHOOHH.........HHOOHHHHHHHHHOOOPPHH..",
    ".HHJKJJJJHHHHHOOOOOOHH.........HHOOOOOOHHHHHOOPPPPHH.",
    ".HHJIIIJMHHOOOOOOOOOHH.........HHOOOOOOOOOHHOPIIIPHH.",
    ".HHIIIIIHOOOOOOOOOOOHH.........HHOOOOOOOOOOOHIIIIIHH.",
    "HHIILIIIIOOOOOOOOHHHH...........HHHHOOOOOOOOIILIIIIHH",
    "HHIIIIIIIOOOOHHHHHHH.............HHHHHHHOOOOIIIIIIIHH",
    "HHIIIIIIIOOOOOOOOHHHH...........HHHHOOOOOOOOIIIIIIIHH",
    ".HHIIIIIHOOOOOOOOOOOHH.........HHOOOOOOOOOOOHIIIIIHH.",
    ".HHMIIIMMHHOOOOOOOOOHH.........HHOOOOOOOOOHHPPIIIPHH.",
    ".HHMKMMMMHHHHHOOOOOOHH.........HHOOOOOOHHHHHPPPPPPHH.",
    "..HHKKMMMHHHHHHHHHOOHH.........HHOOHHHHHHHHHPPPPPHH..",
    "..HHKKMMMHH...HHHHHHH...........HHHHHHH...HHPPPPPHH..",
    "..HHMKMMMMHH......HH.............HH......HHPPPPPPHH..",
    "...HHKKMMMHH.............................HHPPPPPHH...",
    "...HHKKMMMMHH...........................HHPPPPPPHH...",
    "...HHMKMMMMHHH.........................HHHPPPPPQHH...",
    "....HHKKMOOOHHH.......................HHHPPPPPQHH....",
    "....HHMKKONNNNHH.....................HHNNNNPPQQHH....",
    ".....HHOKNNNNNNHH...................HHNNNNNNQQHH.....",
    "......HHNNLNNNNHHH.................HHHNNLNNNNHH......",
    "......HHNNNNNNNOHHHH.............HHHHPNNNNNNNHH......",
    ".......HHNNNNNNOOOHHHHHH.HHH.HHHHHHPPPNNNNNNHH.......",
    ".......HHNNNNNOOOOOOHHHHHHHHHHHHHPPPPPPNNNNNHH.......",
    "........HHHNNOOOOOOPPPPPHIIIHPPPPPPPPPQQNNHHH........",
    ".........HHHHOOOOOPPPPPPIIIIIPPPPPPPQQQQHHHH.........",
    "...........HHHOOOPPPPPPIILIIIIPPPPPQQQQHHH...........",
    ".............HHHPPPPPPPIIIIIIIPPPPQQQHHH.............",
    "..............HHHHHPPPPIIIIIIIPPPQHHHHH..............",
    "................HHHHHHPPIIIIIPPHHHHHH................",
    "...................HHHHHHIIIHHHHHH...................",
    "......................HHHHHHHHH......................",
    ".........................HHH........................."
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
    paint(core);
    // Rotating bright cyan energy swirls inside the metal frame
    const a0 = t * Math.PI / 24;
    const pulseR = 1 + 0.2 * Math.sin(t * Math.PI / 12);
    for (let k = 0; k < 3; k++) {
      const a = a0 + k * (Math.PI * 2 / 3);
      for (let s = 3; s <= 13; s += 2) {
        const sw = a + s * 0.14;
        const px = 34 + Math.cos(sw) * s * 0.92;
        const py = 34 + Math.sin(sw) * s * 0.92;
        dot(px, py, s < 8 ? "A" : "B");
        dot(px + 1, py, "C");
      }
    }
    spark(34, 34, Math.round(4 * pulseR), "B", "A");
    paint(cage);
    // Metallic corner highlight glints
    const pts = [[19, 19], [49, 19], [49, 49], [19, 49]];
    const [gx, gy] = pts[Math.floor(t / 12) % 4];
    if ((t % 12) < 8) spark(gx, gy, Math.round(2 * pulse(t % 12, 0, 3, 4, 8)), "A");
    return canvas;
  };
})();
return energycore_16bit;
},
function(){
const silveringot_16bit = (() => {
  // 銀の延べ棒　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#201729", "C": "#daeefe", "D": "#788eb7", "E": "#35314e",
    "F": "#505478"
  };

  const ingot = { x: 9, y: 17, rows: [
    "...............................BB.................",
    ".............................BBBBB................",
    "...........................BBBBAABBB..............",
    "........................BBBBBAAACCBBB.............",
    "......................BBBBBAACCCCCCCBBB...........",
    "....................BBBBAAACCCDECCCCCBBB..........",
    ".................BBBBBAAACCCDDDCEECCCCCBBB........",
    "...............BBBBBAAACCCDDCCCCCEEECCCCBBBB......",
    ".............BBBBAAACCCCDDDCCCCCCCCEECCCCCBBB.....",
    "...........BBBBAAACCCCDDCCCCCCCCCCCCFFCCCCAABB....",
    "........BBBBBAAACCCDDDCCCADDCCCCCCFFFCCCAAAEBB....",
    ".......BBBBAACCCCCDDCCCDDDDDDCCCFFCCCCAAAEEEBB....",
    "......BBAAACCCCDDDCCCCCCCDDDCCFFFCCCAAAEEEEEEBB...",
    ".....BBAACCCCCDDCCCCCCCCCCCCFFCCCCAAEEEEEEEEEBB...",
    ".....BBDAACCCCCDDCCCCCCCCFFFCCCCAAAEEEEEEEEEEEBB..",
    ".....BBDDAACCCCCDDDCCCCCFFCCCCAAFEEEEEEEEEEEEEBB..",
    "....BBDDDDDAACCCCCDDCFFFCCCCAAFEEEEEEEEEEEEEEEEBB.",
    "....BBDDDDDDAACCCCCCDFCCCCAAFFEEEEEEEEEEEEEEEEEBB.",
    "...BBDDDDDDDDAACCCCCCCCAAAFFEEEEEEEEEEEEEEEEEEEEBB",
    "...BBDDDDDDDDDDAACCCCCAAFFFEEEEEEEEEEEEEEEEEEEEEBB",
    "..BBDDDDDDDDDDDDAACAAAFFFEEEEEEEEEEEEEEEEEEEEEBBB.",
    "..BBDDDDDDDDDDDDDDCAFFFEEEEEEEEEEEEEEEEEEEEEBBBB..",
    ".BBFFFDDDDDDDDDDDDCFFFEEEEEEEEEEEEEEEEEEEEBBBB....",
    ".BBFFFFFDDDDDDDDDDCFEEEEEEEEEEEEEEEEEEEEBBBB......",
    "BBFFFFFFFFDDDDDDDCCEEEEEEEEEEEEEEEEEEEBBBB........",
    ".BBBFFFFFFFFDDDDDCEEEEEEEEEEEEEEEEEEBBBB..........",
    "..BBBFFFFFFFFFDDDCEEEEEEEEEEEEEEEEBBBB............",
    "....BBBFFFFFFFFFDCEEEEEEEEEEEEEBBBBB..............",
    ".....BBBFFFFFFFFFCEEEEEEEEEEEBBBBB................",
    ".......BBFFFFFFFFCEEEEEEEEEBBBB...................",
    "........BBBFFFFFFCEEEEEEEBBBB.....................",
    ".........BBBFFFFCCEEEEEBBBB.......................",
    "...........BBBFFCEEEEBBBB.........................",
    "............BBBFCEEBBBB...........................",
    "..............BBCBBBB.............................",
    "...............BBBB...............................",
    "................B................................."
  ] };

  const mask = { x: 11, y: 19, rows: [
    ".............................DD...............",
    "...........................DDDDD..............",
    ".........................DDDDDDDDD............",
    "......................DDDDDDDDDDDDD...........",
    "....................DDDDDDDDDDDDDDDDD.........",
    "..................DDDDDDDDDDDDDDDDDDDD........",
    "...............DDDDDDDDDDDDDDDDDDDDDDDDD......",
    ".............DDDDDDDDDDDDDDDDDDDDDDDDDDDDD....",
    "...........DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD....",
    ".........DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD....",
    "......DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD...",
    ".....DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD...",
    ".....DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD..",
    ".....DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD..",
    "....DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.",
    "....DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.",
    "...DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "...DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "..DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD..",
    "..DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD....",
    ".DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD......",
    ".DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD........",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD..........",
    "..DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD............",
    "...DDDDDDDDDDDDDDDDDDDDDDDDDDDDD..............",
    ".....DDDDDDDDDDDDDDDDDDDDDDDD.................",
    "......DDDDDDDDDDDDDDDDDDDDD...................",
    ".......DDDDDDDDDDDDDDDDDD.....................",
    ".........DDDDDDDDDDDDDD.......................",
    "..........DDDDDDDDDDD.........................",
    "............DDDDDDD...........................",
    ".............DDDD.............................",
    "..............D..............................."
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
    paint(ingot);
    // Smooth white sheen band sliding from front slope up across stamped top
    const pos = 68 - ((t * 1.45) % 62);
    sheen(mask, pos, 0.85, 2.8, { "D": "C" });
    sheen(mask, pos, 0.85, 1.1, { "D": "A" });
    if (t >= 18 && t < 30) spark(27, 38, Math.round(3 * pulse(t, 18, 23, 24, 30)), "A");
    if (t >= 30 && t < 40) spark(41, 19, Math.round(2 * pulse(t, 30, 34, 35, 40)), "A");
    return canvas;
  };
})();
return silveringot_16bit;
},
function(){
const ruby_16bit = (() => {
  // ルビー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#ffc7c2", "C": "#201729", "D": "#ff7f7d", "E": "#bd1734",
    "F": "#7a1536", "G": "#f33743", "H": "#4d0f24"
  };

  const gem = { x: 9, y: 9, rows: [
    "..........................CCC......................",
    "...................CCCCCCCCCCCCC...................",
    "...............CCCCCCCCCCCDDBCCCCC.................",
    "..............CCCCCDDDDDDDDDBBBBCCCCC..............",
    ".............CCBBDDDDDDDDDDDBBBBBBCCCCC............",
    "............CCBBBDDDDDDDDDDDBBBBBBBBBCCC...........",
    "..........CCCBBBBDDDDDDDDDDDBBBBBBBBBBBCC..........",
    ".........CCCBBBBBBDDDDDDDDDDBBBBBBBBBBBECC.........",
    "........CCBBBBBBBBDDDDDDDDDDBBBBBBBBBBEEECC........",
    ".......CCBBBBBBBBBBDDDDDDDDBBBBBBBBBBBEEEECC.......",
    "......CCBBBBBBBBBBBDDDDDDDDBBBBBBBBBBEEEEEECC......",
    ".....CCBBBBBBBBBBBBBDDDDDDDBBBBBBBBBEEEEEEECC......",
    "....CCDDBBBBBBBBBBBBDDDDDBBBBBBBBBBEEEEEEEEECC.....",
    "....CCDDDDBBBBBBBBBBBBBBBBBBBBBBBBBEEEEEEEEEECC....",
    "...CCDDDDDDBBBBBBBBBBBBBBBBBBBBBBBEEEEEEEEEEEECC...",
    "...CCDDDDDDDBBBBBBBBBBAABBBBBBBDBBEEEEEEEEEEEEECC..",
    "...CCDDDDDDDDDBBBBBBAAAABBBBBBDDDBBEEEEEEEEEEEECC..",
    "..CCDDDDDDDDDDDBBAAAAAABBBBBDDDDDDBBEEEEEEEEEEECC..",
    "..CCDDDDDDDDDDBBBAAAAAABBBBDDDDDDDDBBEEEEEEEEEECC..",
    ".CCDDDDDDDDDDDBBAAAAAABBBBDDDDDDDDDDBEEEEEEEEEEECC.",
    ".CCDDDDDDDDDDDBBAAAAAABBBDDDDDDDDDDDBFEEEEEEEEEECC.",
    ".CCDDDDDDDDDDBBAAAAAABBBDDDDDDDDDDDDDFEEEEEEEEEECC.",
    "CCDDDDDDDDDDDBBBBBAAABDDDDDDDDDDDDDDDFEEEEEEEEEECC.",
    "CCDDDDDDDDDDBBBBBBBBBDDDDDDDDDDDDDDDDFEEEEEEEEEECC.",
    "CCDDDDDDDDDDBBBBBBBBDDDDDDDDDDDDDDDDDFEEEEEEEEEECC.",
    ".CCDDDDDDDDDBBBBBBBDDDDDDDDDDDDDDDDDGFFEEEEEEEEECC.",
    ".CCDDDDDDDDDDBBBBBDDDDDDDDDDDDDDDDGGGGFEEEEEEEEEECC",
    ".CCDDDDDDDDDDBBBDDDDDDDDDDDDDDDDDGGGGFFHHHEEEEEEECC",
    ".CCDDDDDDDDDDBBDDDDDDDDDDDDDDDDDGGGGGFHHHHHHHHHHHCC",
    ".CCDDDDDDDDDDBDDDDDDDDDDDDDDDDDGGGGGGFHHHHHHHHHHCC.",
    ".CCDDDDDDDDDDBBDDDDDDDDDDDDDDDGGGGGGFHHHHHHHHHHHCC.",
    ".CCDDDDDDDDEEEBDDDDDDDDDDDDDGGGGGGGGFHHHHHHHHHHHCC.",
    "..CCDDDDDEEEEEBBDDDDDDDDDDDGGGGGGGGFFHHHHHHHHHHCC..",
    "..CCDDDEEEEEEEEBBDDDDDDDDDGGGGGGGGFFHHHHHHHHHHHCC..",
    "..CCEEEEEEEEEEEEBBDDDDDDDGGGGGGGGFFFFHHHHHHHHHCC...",
    "..CCEEEEEEEEEEEEEBFDDDDDGGGGGGGGFFFFFFFHHHHHHHCC...",
    "...CCEEEEEEEEEEEEEFFFDGGGGGGGGFFFFFFFFFFHHHHHHCC...",
    "....CCEEEEEEEEEEEEEEEFFFGFFFFFFFFFFFFFFFFHHHHCC....",
    ".....CCEEEEEEEEEEEEEEEEFFFHHHHHFFFFFFFFFFFFHHCC....",
    "......CCEEEEEEEEEEEEEEEEHHHHHHHFFFFFFFFFFFFFCC.....",
    "......CCEEEEEEEEEEEEEEEEHHHHHHHHFFFFFFFFFFFCC......",
    ".......CCEEEEEEEEEEEEEEEHHHHHHHHFFFFFFFFFFCC.......",
    "........CCEEEEEEEEEEEEEHHHHHHHHHHFFFFFFFFCC........",
    ".........CCEEEEEEEEEEEEHHHHHHHHHHFFFFFFCCC.........",
    "..........CCEEEEEEEEEEEHHHHHHHHHHHFFFFCCC..........",
    "...........CCCEEEEEEEEEHHHHHHHHHHHFFFCC............",
    "............CCCCCEEEEEEHHHHHHHHHHHFFCC.............",
    "..............CCCCCEEEEHHHHHHHHHCCCCC..............",
    ".................CCCCCEHHCCCCCCCCCCC...............",
    "...................CCCCCCCCCCCCC...................",
    "......................CCC.........................."
  ] };

  const mask = { x: 11, y: 11, rows: [
    "........................GGG....................",
    ".................GGGGGGGGGGGGG.................",
    ".............GGGGGGGGGGGGGGGGGGG...............",
    "............GGGGGGGGGGGGGGGGGGGGGGG............",
    "...........GGGGGGGGGGGGGGGGGGGGGGGGGG..........",
    "..........GGGGGGGGGGGGGGGGGGGGGGGGGGGG.........",
    "........GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG........",
    ".......GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.......",
    "......GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG......",
    ".....GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG......",
    "....GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.....",
    "....GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG....",
    "...GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG...",
    "...GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
    "...GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG...",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG...",
    "...GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG...",
    "....GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG....",
    ".....GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG....",
    "......GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.....",
    "......GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG......",
    ".......GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.......",
    "........GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG........",
    ".........GGGGGGGGGGGGGGGGGGGGGGGGGGGG..........",
    "..........GGGGGGGGGGGGGGGGGGGGGGGGGG...........",
    "............GGGGGGGGGGGGGGGGGGGGGGG............",
    "...............GGGGGGGGGGGGGGGGGGG.............",
    ".................GGGGGGGGGGGGG.................",
    "....................GGG........................"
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
    paint(gem);
    const pos = 30 + ((t * 1.9) % 72);
    sheen(mask, pos, 0.72, 2.4, { "G": "B" });
    sheen(mask, pos, 0.72, 1.0, { "G": "A" });
    // Star glint lighting on upper-right rim
    if (t >= 10 && t < 26) spark(48, 17, Math.round(4 * pulse(t, 10, 16, 18, 26)), "A");
    return canvas;
  };
})();
return ruby_16bit;
},
function(){
const sapphire_16bit = (() => {
  // サファイア　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#d4f5ff", "C": "#85daff", "D": "#201729", "E": "#2661bf",
    "F": "#121d4a", "G": "#389cf0", "H": "#1d3880"
  };

  const gem = { x: 14, y: 8, rows: [
    "...................DDD...................",
    "................DDDDDDDDD................",
    ".............DDDDDDCBBDDDDDD.............",
    "...........DDDDDCCCCBBBBBDDDDD...........",
    "..........DDDCCCCCCCBBBBBBBBDDD..........",
    ".........DDCCCCCCCCCBBBBBBBBBBDD.........",
    "........DDBBCCCCCCCCBBBBBBBBBEEDD........",
    "........DDBBCCCCCCCCBBBBBBBBBEEDD........",
    ".......DDBBBBCCCCCCCBBBBBBBBEEEEDD.......",
    "......DDBBBBBCCCCCCCBBBBBBBBEEEEEDD......",
    ".....DDBBBBBBBCCCCCCBBBBBBBEEEEEEEDD.....",
    ".....DDBBBBBBBCCCCCCBBBBBBBEEEEEEEDD.....",
    "....DDBBBBBBBBBCCCBBBBBBBBEEEEEEEEEDD....",
    "...DDBBBBBBBBBBBBBCCCCCBBBEEEEEEEEEEDD...",
    "..DDCBBBBBBBBBBBAAACCCCCCBBEEEEEEEEEEDD..",
    "..DDCCBBBBBBBAAAAAACCCCCCCBBEEEEEEEEEDD..",
    "..DDCCCCBBBBBAAAAACCCCCCCCCBEEEEEEEEEDD..",
    "..DDCCCCCBBBBAAAAACCCCCCCCCBBEEEEEEEEDD..",
    "..DDCCCCCCCBAAAAAACCCCCCCCCCBBEEEEEEEDD..",
    ".DDCCCCCCCCBAAAAACCBBBCCCCCCCFEEEEEEEEDD.",
    ".DDCCCCCCCCBAAAAACBBBBBCCCCCCFEEEEEEEEDD.",
    ".DDCCCCCCCCAAAAAACBBBBBCCCCCCFEEEEEEEEDD.",
    ".DDCCCCCCCCBCAAACBBBBBBBCCCCCFEEEEEEEEDD.",
    ".DDCCCCCCCBGCCAACBBBBBBBCCCCCGFEEEEEEEDD.",
    "DDCCCCCCCCBGCCCCCBBBBBBBCCCCCGFEEEEEEEEDD",
    "DDCCCCCCCCBGCCCCCBBBBBBBCCCCCGFEEEEEEEEDD",
    "DDCCCCCCCCBGCCCCCBBBBBBBCCCCCGFFFFFFFFFDD",
    "DDCCCCCCCCBGGCCCCCBBBBBCCCCCGGFFFFFFFFFDD",
    "DDCCCCCCCCBGGCCCCCBBBBBCCCCCGGFFFFFFFFFDD",
    ".DDCCCCCCCBGGGCCCCCCBCCCCCCGGGFFFFFFFFDD.",
    ".DDCCCCCCCCBGGCCCCCCCCCCCCCGGFFFFFFFFFDD.",
    ".DDCCCCCCCCBGGGCCCCCCCCCCCGGGFFFFFFFFFDD.",
    ".DDCCCCCCCCBGGGGCCCCCCCCCGGGGFFFFFFFFFDD.",
    ".DDCCCCCCCCBGGGGGCCCCCCCGGGGGFFFFFFFFFDD.",
    "..DDCCCCCCCBBGGGGGGGCGGGGGGGFFFFFFFFFDD..",
    "..DDCCCCCHHHBBGGGGGGGGGGGGGFFHHHFFFFFDD..",
    "..DDCCCCHHHHHBGGGGGGGGGGGGGFHHHHHFFFFDD..",
    "..DDCCHHHHHHHBBGGGGGGGGGGGFFHHHHHHHFFDD..",
    "..DDCHHHHHHHHHBBGGGGGGGGGFFHHHHHHHHHFDD..",
    "...DDHHHHHHHHHHBFFEGGGEFFFHHHHHHHHHHDD...",
    "....DDHHHHHHHHHEEEFFFFFFFFHHHHHHHHHDD....",
    ".....DDHHHHHHHEEEEEEFFFFFFFHHHHHHHDD.....",
    ".....DDHHHHHHHEEEEEEFFFFFFFHHHHHHHDD.....",
    "......DDHHHHHEEEEEEEFFFFFFFFHHHHHDD......",
    ".......DDHHHHEEEEEEEFFFFFFFFHHHHDD.......",
    "........DDHHEEEEEEEEFFFFFFFFFHHDD........",
    "........DDHHEEEEEEEEFFFFFFFFFHHDD........",
    ".........DDEEEEEEEEEFFFFFFFFFFDD.........",
    "..........DDDEEEEEEEFFFFFFFFDDD..........",
    "...........DDDDDEEEEFFFFFDDDDD...........",
    ".............DDDDDDEFFDDDDDD.............",
    "................DDDDDDDDD................",
    "...................DDD..................."
  ] };

  const mask = { x: 16, y: 10, rows: [
    ".................GGG.................",
    "..............GGGGGGGGG..............",
    "...........GGGGGGGGGGGGGGG...........",
    ".........GGGGGGGGGGGGGGGGGGG.........",
    "........GGGGGGGGGGGGGGGGGGGGG........",
    "........GGGGGGGGGGGGGGGGGGGGG........",
    ".......GGGGGGGGGGGGGGGGGGGGGGG.......",
    "......GGGGGGGGGGGGGGGGGGGGGGGGG......",
    ".....GGGGGGGGGGGGGGGGGGGGGGGGGGG.....",
    ".....GGGGGGGGGGGGGGGGGGGGGGGGGGG.....",
    "....GGGGGGGGGGGGGGGGGGGGGGGGGGGGG....",
    "...GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG...",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    ".GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
    "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG..",
    "...GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG...",
    "....GGGGGGGGGGGGGGGGGGGGGGGGGGGGG....",
    ".....GGGGGGGGGGGGGGGGGGGGGGGGGGG.....",
    ".....GGGGGGGGGGGGGGGGGGGGGGGGGGG.....",
    "......GGGGGGGGGGGGGGGGGGGGGGGGG......",
    ".......GGGGGGGGGGGGGGGGGGGGGGG.......",
    "........GGGGGGGGGGGGGGGGGGGGG........",
    "........GGGGGGGGGGGGGGGGGGGGG........",
    ".........GGGGGGGGGGGGGGGGGGG.........",
    "...........GGGGGGGGGGGGGGG...........",
    "..............GGGGGGGGG..............",
    ".................GGG................."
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
    paint(gem);
    // Soft upward light wave rising from bottom to top inside the oval sapphire
    const y = 38 - ((t * 1.4) % 52) + (t < 10 ? 0 : 0);
    const wy = ((44 - t * 1.35) % 44 + 44) % 44 + 12;
    const rows = mask.rows;
    for (let j = 0; j < rows.length; j++) {
      const py = mask.y + j;
      const d = Math.abs(py - wy);
      if (d <= 3.0) {
        const row = rows[j];
        for (let i = 0; i < row.length; i++) {
          if (row[i] !== "." && (i + j) % 2 === 0) {
            dot(mask.x + i, py, d < 1.3 ? "B" : "C");
          }
        }
      }
    }
    if (t >= 18 && t < 32) spark(34, 12, Math.round(3.5 * pulse(t, 18, 24, 25, 32)), "A");
    return canvas;
  };
})();
return sapphire_16bit;
},
function(){
const amethyst_16bit = (() => {
  // アメジスト　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#f5dcff", "C": "#201729", "D": "#ae5beb", "E": "#dc9eff",
    "F": "#4a1d75", "G": "#26113d", "H": "#7a2eb8"
  };

  const gem = { x: 13, y: 7, rows: [
    ".....................C....................",
    "....................CCC...................",
    "...................CCACC..................",
    "...................CCACC..................",
    "..................CCBADCC.................",
    ".................CCBBADDCC................",
    "................CCEBBADDDCC...............",
    "................CCBBBADDDCC...............",
    "...............CCBBBEADDDDCC..............",
    "..............CCBBBEEADDDDDCC.............",
    ".............CCEBBEEEADDDDDDCC............",
    ".............CCBBEEEEADDDDDDCC............",
    "............CCBBEEEEEADDDDDDDCC...........",
    "...........CCEBEEEEEEEDDDDDDDDCC..........",
    "..........CCEBEEEEEEAAEDDDDDDDDCC.........",
    "..........CCBEEEEEEAAAEEDDDDDDDCC.........",
    ".........CCBEEEEEEEAAAAEDDDDDDDDCC........",
    "........CCEEEEEEEEAAAAAEEDDDDDDDDCC.......",
    ".......CCEEEEEEEEEAAAAAAEDDDDDDDDDCC......",
    ".......CCEEEEEEEEAAAAAAAAEDDDDDDDDCC......",
    "......CCEEEEEEEEAAAAAAAABEEDDDDDDDDCC.....",
    ".....CCEEEEEEEEEAAAAAAABBBEDDDDDDDDDCC....",
    "....CCEEEEEEEEEAAAAAAABBBBBEDDDDDDDDDCC...",
    "....CCEEEEEEEEAAAAAAABBBBBBEEDDDDDDDDCC...",
    "...CCEEEEEEEEEAAAAAABBBBBBBBEDDDDDDDDDCC..",
    "..CCEEEEEEEEEAAAAAAABBBBBBBBEEDDDDDDDDDCC.",
    ".CCEEEEEEEEEEAAAAABBBBBBBBBBBEDDDDDDDDDDCC",
    "CCBBBBBBBBBBFAAABBBBBBBBBBBBBEGGGGGGGGGGCC",
    ".CCHHHHHHHHHHFABBBBBBBBBBBBBEGGGGGGGGGGGCC",
    "..CCHHHHHHHHHFFBBBBBBBBBBBBEGGGGGGGGGGGCC.",
    "...CCHHHHHHHHHFBBBBBBBBBBBEEGGGGGGGGGGCC..",
    "....CCHHHHHHHHFFBBBBBBBBBEEGGGGGGGGGGCC...",
    "....CCHHHHHHHHHFBBBBBBBEEEEGGGGGGGGGGCC...",
    ".....CCHHHHHHHHHFBBBBBEEEEGGGGGGGGGGCC....",
    "......CCHHHHHHHHFFBBBEEEEGGGGGGGGGGCC.....",
    ".......CCHHHHHHHHFBBEEEEEGGGGGGGGGCC......",
    ".......CCHHHHHHHHHFEEEEEGGGGGGGGGGCC......",
    "........CCHHHHHHHHFFEEEGGGGGGGGGGCC.......",
    ".........CCHHHHHHHHFEEEGGGGGGGGGCC........",
    "..........CCHHHHHHHFFEGGGGGGGGGCC.........",
    "..........CCHHHHHHHHFEGGGGGGGGGCC.........",
    "...........CCHHHHHHHHFGGGGGGGGCC..........",
    "............CCHHHHHHHGGGGGGGGCC...........",
    ".............CCHHHHHHGGGGGGGCC............",
    ".............CCHHHHHHGGGGGGGCC............",
    "..............CCHHHHHGGGGGGCC.............",
    "...............CCHHHHGGGGGCC..............",
    "................CCHHHGGGGCC...............",
    "................CCHHHGGGGCC...............",
    ".................CCHHGGGCC................",
    "..................CCHGGCC.................",
    "...................CCGCC..................",
    "....................CCC...................",
    ".....................C...................."
  ] };

  const mask = { x: 15, y: 10, rows: [
    "...................D..................",
    "..................DDD.................",
    ".................DDDDD................",
    "................DDDDDDD...............",
    "................DDDDDDD...............",
    "...............DDDDDDDDD..............",
    "..............DDDDDDDDDDD.............",
    ".............DDDDDDDDDDDDD............",
    ".............DDDDDDDDDDDDD............",
    "............DDDDDDDDDDDDDDD...........",
    "...........DDDDDDDDDDDDDDDDD..........",
    "..........DDDDDDDDDDDDDDDDDDD.........",
    "..........DDDDDDDDDDDDDDDDDDD.........",
    ".........DDDDDDDDDDDDDDDDDDDDD........",
    "........DDDDDDDDDDDDDDDDDDDDDDD.......",
    ".......DDDDDDDDDDDDDDDDDDDDDDDDD......",
    ".......DDDDDDDDDDDDDDDDDDDDDDDDD......",
    "......DDDDDDDDDDDDDDDDDDDDDDDDDDD.....",
    ".....DDDDDDDDDDDDDDDDDDDDDDDDDDDDD....",
    "....DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD...",
    "....DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD...",
    "...DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD..",
    "..DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.",
    ".DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    ".DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "..DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.",
    "...DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD..",
    "....DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD...",
    "....DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD...",
    ".....DDDDDDDDDDDDDDDDDDDDDDDDDDDDD....",
    "......DDDDDDDDDDDDDDDDDDDDDDDDDDD.....",
    ".......DDDDDDDDDDDDDDDDDDDDDDDDD......",
    ".......DDDDDDDDDDDDDDDDDDDDDDDDD......",
    "........DDDDDDDDDDDDDDDDDDDDDDD.......",
    ".........DDDDDDDDDDDDDDDDDDDDD........",
    "..........DDDDDDDDDDDDDDDDDDD.........",
    "..........DDDDDDDDDDDDDDDDDDD.........",
    "...........DDDDDDDDDDDDDDDDD..........",
    "............DDDDDDDDDDDDDDD...........",
    ".............DDDDDDDDDDDDD............",
    ".............DDDDDDDDDDDDD............",
    "..............DDDDDDDDDDD.............",
    "...............DDDDDDDDD..............",
    "................DDDDDDD...............",
    "................DDDDDDD...............",
    ".................DDDDD................",
    "..................DDD.................",
    "...................D.................."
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
    paint(gem);
    const pos = 30 + ((t * 1.9) % 72);
    sheen(mask, pos, 0.75, 2.3, { "D": "B" });
    sheen(mask, pos, 0.75, 1.0, { "D": "A" });
    // Small star glint at the top apex
    if (t >= 14 && t < 28) spark(34, 10, Math.round(3 * pulse(t, 14, 19, 21, 28)), "A");
    return canvas;
  };
})();
return amethyst_16bit;
},
function(){
const demonhorn_16bit = (() => {
  // 魔族の角　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#ff7f7d", "B": "#f33743", "C": "#201729", "D": "#241c38", "E": "#141021",
    "F": "#4d0f24", "G": "#7a1536", "H": "#bd1734"
  };

  const horn = { x: 9, y: 11, rows: [
    ".........................................CCC..",
    "........................................CCCCC.",
    ".......................................CCDDECC",
    ".......................................CCDEECC",
    "......................................CCDEEECC",
    "....................................CCCDFEECC.",
    "..................................CCCCEEFDECC.",
    "................................CCCCDDEEEEECC.",
    "..............................CCCCGFDEEEEECC..",
    "...........................CCCCCFFFFDEEEEECC..",
    ".........................CCCCCDDFFFDEEEEECC...",
    "......................CCCCCGGFDDDFFDDEEEECC...",
    "....................CCCCCGGGFDDDDDFFDDEECC....",
    "..................CCCCFFFGGGFDEEDFFFDEECC.....",
    "................CCCCHGFFGGGFFDEEDDDDEECC......",
    "..............CCCCHHGFFFFGGFFDEEDEEEEECC......",
    ".............CCCGHHGFFFFFGFFDDEEEEEEECC.......",
    "............CCGFBHHGFDDFFFFFFDEDEEEECC........",
    "..........CCCGFGHHGFFDDFFFFFFDDDDEECC.........",
    ".........CCCBFGGHHGFFDDDDFFFDDFDDCCC..........",
    "........CCBHGFGGGGGFFDDDDDDDDFFDCCC...........",
    ".......CCHBGFFFGGBGFFDEEEEEEDDECC.............",
    "......CCHBHGFFFBGGGFFDDEEEEEEECC..............",
    ".....CCGHHHGFFFFGGGFFDDEEEEEECC...............",
    "....CCGHHHHBFFFFFGGGFFDDEEDDCC................",
    "...CCHGGHHHGFFDFFFFFFFDDFFDCC.................",
    "...CCGGBHHGGFDDDDFFFFFFFDDCC..................",
    "..CCBGGGHHGGFFDDDDDDFFDEECC...................",
    "..CCBGGGHHHGBFDDDDDFDDEECC....................",
    ".CCBBGGGHHHGGFFDDDDEEEDCC.....................",
    ".CCBBGFGBGGGGFGFFDDDDDCC......................",
    "CCHBBGFFFGGGGHGBFFFFFFCC......................",
    "CCHBHGFFFFGGHHGFFFFFFCC.......................",
    "CCHBHGGFFFFGGGFFFFFDECC.......................",
    "CCGBBGGFFFFFFGFFDDDEFCC.......................",
    "CCGHHHGGFFDFFDDDDEEDFGCC......................",
    "CCGHHHHGFFFFFFFFFFFFFFCC......................",
    "CCGHHHHHGFFFFFFFFFFFDFCC......................",
    "CCGGGHHHGFFFFEEEEEFFFGCC......................",
    "CCGGGGHFFFEEEEEEEEEFFGGCC.....................",
    "CCBGGGFFEEEEEEEEEEFFFGGCC.....................",
    "CCBGGFFEEEEEEEEEEEFFFGGCC.....................",
    "CCBHFFFEEEEEEEEEEFFFGGGCC.....................",
    "CCBBFFEEEEEEEEEFFFFFGGGCC.....................",
    "CCBBFFFEEEEEFFFFFFFGGGCC......................",
    ".CCBHFFFFFFFFFGGFFGGGGCC......................",
    ".CCBBHHFFFFFFGGGGGGGGFCC......................",
    "..CCHBHHHGGGGHHGGGGGGCC.......................",
    "...CCHHHHHHHHHHGGGGGCC........................",
    "...CCHHHHHHHHHGGGGFCC.........................",
    "....CCCHGHGHHHGGGFCC..........................",
    ".....CCCCCGHHHGCCCC...........................",
    ".......CCCCCCCCCCC............................",
    "..........CCCCC..............................."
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
    const ang = Math.sin(t * Math.PI / 24) * 0.065;
    paintRot(horn, 23, 49, ang);
    const s = (t * 0.9) % 44;
    if (s < 32 && Math.abs(ang) < 0.035) {
      const p = s / 32;
      const u = 1 - p;
      const rx = u * u * u * 21 + 3 * u * u * p * 14 + 3 * u * p * p * 46 + p * p * p * 51;
      const ry = u * u * u * 52 + 3 * u * u * p * 32 + 3 * u * p * p * 28 + p * p * p * 14;
      dot(rx - 1, ry, "A");
      dot(rx, ry, "B");
    }
    return canvas;
  };
})();
return demonhorn_16bit;
},
function(){
const slimegel_16bit = (() => {
  // スライムゼリー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#e0ffff", "C": "#99f4ff", "D": "#201729", "E": "#18a9c9",
    "F": "#38dcf5", "G": "#0f7291", "H": "#0a435c"
  };

  const gel = { x: 7, y: 12, rows: [
    ".........................DDDDD.........................",
    "........................DDDDDDD........................",
    ".......................DDEFFGHDD.......................",
    ".......................DDFFFEGDD.......................",
    ".....................DDDFFFFEEGDDD.....................",
    "....................DDDFFFFFFEGGDDD....................",
    "...................DDFFFFFFFFEEGGGDD...................",
    "..................DDFFFFFFFFFEEEGGGDD..................",
    ".................DDFFFFFAFFFFEEEEGGGDD.................",
    "...............DDDFFFFFAAFFFFEEEEEGGGDDD...............",
    "..............DDDFFFFFAAFFFFFEEEEEGGGGDDD..............",
    ".............DDEFFFFFFAFFFFFFFEEEEEGGGGGDD.............",
    "...........DDDEEFFFFFAFFFFFFFFEEEEEEGGGGGDDD...........",
    "..........DDDEEEFFFFAAFFFFFFFFEEEEEEGGGGGGDDD..........",
    ".........DDEEEEEFFFFAFFFFFFFFFEEEEEEEGGGGGGGDD.........",
    "........DDEEEEEEFFFAAFFFFFFFFEEEEEEEEGGGGGGGGDD........",
    ".......DDEEEEEEEEFFAFFFFFFFFFEEEEEEEEEGGGGGGGGDD.......",
    "......DDEEEEEEEEEEAAFFFFFFFFFEEEEEEEEEGGGGGGGGGDD......",
    ".....DDEEEEEEEEEEEAFFFFFFFFFFEEEEEEEEEEGGGGGGGGGDD.....",
    "....DDEEEEEEEEEEEAAEEFFFFFFFFEEEEEEEEEEGGGGGGGGGGDD....",
    "...DDEEEEEEEEEEEEAEEEEFFFFFFEEEEEEEEEEEGGGGGGGGGGGDD...",
    "..DDEEEEEEEEEEEEEAEEEEEEFFFFEEEEEEEEEEEGGGGGGGGGGGHDD..",
    ".DDEEEEEEEEEEEEEAEEEEEEEEEFFEEEEEEEEEEEGGGGGGGGGGGGHDD.",
    ".DDEEEEEEEEEEEEEAEEEEEEEEEEEEEEEEEEEEEEGGGGGGGGGGGGHDD.",
    "DDEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEGGGGGGGGGGGGHHDD",
    "DDEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEGGGGGGGGGGGGHHDD",
    "DDEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEGGGGGGGGGGGGHHHDD",
    "DDEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEGGGGGGGGGGGGHHHDD",
    "DDEEEEEEEEEEBBBEEEEEEEEEEEEEEEEEEEEEEGGGGGGGGGGGGHHHHDD",
    ".DDEEEEEEEEEBBBEEEEEEEEEEEEEEEEEEEEEEGGGGGGGGGGGGHHHDD.",
    ".DDEEEEEEEEEBBBEEEEEEEEEEEEEEEEEEEEEGGGGGGGGGGGGHHHHDD.",
    "..DDEEEEEEECCCCCCCCCCCCCCCCCCCCCCCFFFFFFFFFFGGGHHHHDD..",
    "...DDEEEEEEECCCCCCCCCCCCCCCCCCCCCFFFFFFFFFFGGHHHHHDD...",
    "....DDEEEEEEECCCCCCCCCCCCCCCCCCCFFFFFFFFFFGGHHHHHDD....",
    ".....DDDEEEEEECCCCCCCCCCCCCCCCCCFFFFFFFFFGGHHHHDDD.....",
    "......DDDEEEEEECCCCCCCCCCCCCCCCFFFFFFFFFGHHHHHDDD......",
    "........DDDEEEEECCCCCCCCCCCCCCCFFFFFFFEGHHHHDDD........",
    ".........DDDCCCCECCCCCCCCCCCCCFFFFFFFEHHCCCDDD.........",
    "...........DDDDCCCCCCCCCCCCCCCCCCCCCCCCCDDDD...........",
    "............DDDDDEEEECCCCCCCCFFFFFHHHHDDDDD............",
    "...............DDDDEEECCCCCCFFFFEHHHDDDD...............",
    ".................DDDDDEECCCCFFEHHDDDDD.................",
    "...................DDDDDGECCFHHDDDDD...................",
    "......................DDDDDDDDDDD......................",
    "........................DDDDDDD........................"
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
    const s = Math.sin(t * Math.PI / 12);
    const sx = 1.0 + s * 0.06;
    const sy = 1.0 - s * 0.07;
    const rows = gel.rows;
    const h = rows.length, w = rows[0].length;
    const baseY = gel.y + h - 1;
    const midX = 34;
    for (let py = 6; py < 62; py++) {
      const ly = Math.round(baseY + (py - baseY) / sy - gel.y);
      if (ly < 0 || ly >= h) continue;
      const row = rows[ly];
      for (let px = 6; px < 62; px++) {
        const lx = Math.round(midX + (px - midX) / sx - gel.x);
        if (lx >= 0 && lx < w) {
          const c = row[lx];
          if (c !== ".") dot(px, py, c);
        }
      }
    }
    const b1y = 39 + Math.round(Math.sin(t * Math.PI / 24) * 2.0);
    const b2y = 45 + Math.round(Math.cos(t * Math.PI / 24) * 1.5);
    const drawBub = (bx, by, r) => {
      if (r === 2) {
        dot(bx - 1, by - 1, "A"); dot(bx, by - 1, "A");
        dot(bx - 1, by, "A"); dot(bx, by, "B");
        dot(bx + 1, by, "C"); dot(bx, by + 1, "C");
      } else {
        dot(bx, by, "A"); dot(bx + 1, by, "B");
        dot(bx, by + 1, "B");
      }
    };
    drawBub(29, b1y, 2);
    drawBub(40, b2y, 1);
    return canvas;
  };
})();
return slimegel_16bit;
},
function(){
const griffinclaw_16bit = (() => {
  // 怪鳥の鉤爪　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#daeefe", "C": "#201729", "D": "#eddcb9", "E": "#cfb893",
    "F": "#9c8669", "G": "#6e5c4a", "H": "#fff6e0", "I": "#241c38", "J": "#abc4e5",
    "K": "#141021"
  };

  const claw = { x: 4, y: 18, rows: [
    ".........................CCCCCCCCCCCC.................",
    ".......................CCCCCCCCCCCCCCCC...............",
    ".....................CCCCDDDEEEEEEFFFCCC..............",
    "...................CCCCDDDEEEEEEEEFFFFFCCC............",
    ".................CCCCDDDDEEEEEEEEEFFFFFFCCC...........",
    "................CCCDDDDDEEEEEEEEEFFFFFFFGGCC..........",
    "...............CCHDDDDDEEEEEEEEFFFFFFFFFGGGCC.........",
    "..............CCHDDDDDEEEEEEEFFFFFFFFFFFGGGGCC........",
    ".............CCHDDDDDEEEEEEFFFFFFFFFFFFFGGGGICC.......",
    "............CCHHDDDDDEEEEEFFFFFFFFFFFFFFGGGGICC.......",
    "...........CCHHDDDDDEEEEEFFFFFFFFFFFFFGGGGGGICC.......",
    "..........CCHHDDDDDEEEEEEFFFFFFFGGGGGGGGGGGGIICC......",
    ".........CCHHHDDDDEEEEEEFFFFFFGGGGGGGGGGGGGGGIICC.....",
    "........CCHHHDDDDDEEEEEFFFFFFGGGGHJJJJJGGGGGGIICC.....",
    ".......CCHHHDDDDDEEEEEEFFFFFGGGGHHIIIGJJGGGGGIIKCC....",
    "......CCHHHHDDDDDEEEEEFFFFFFGGGHGGCCCCIIJJGGGIIKCC....",
    ".....CCHHHHHDDDDEEEEEEFFFFFGGGHGGCCCCCCCIJJGGIIICC....",
    "....CCHHHHHDDDDDEEEEEFFFFFFGGHGGCC....CCIIJJGGIIKCC...",
    "....CCHHHHHDDDDEEEEEEFFFFFFGHHGCC......CCCIJJGIIICC...",
    "...CCHHDDDDDDDDEEEEEEFFFFFFHHFCC........CCCIJIIIKCC...",
    "..CCHHDDDDDDEEEEEEEEFFFFFFFHFCC...........CCIJIIKCC...",
    ".CCHHDDDDDEEEEEEEEEEFFFFFFHFFCC...........CCKKJIKKCC..",
    ".CCHDDDDEEEEEEEEEEEEFFFFFHHFCC.............CCKIJKKCC..",
    ".CCHDDIIIIIEEEEEEEEEFFFFFFFCC...............CCKJJKCC..",
    "CCHHEIIIIIIIEEEEEEEEFFFFFFFCC................CCKJKCC..",
    "CCHHEIIIIIIIIEEEEEEEFFFFFFCC.................CCKJKKCC.",
    "CCHHEIIIIIIIIIEEEFFEEFFFFECC..................CCKJKCC.",
    "CCHHEIIIIIIIIIEFFFFEEFFFECC...................CCKKKCC.",
    "CCHHEIIIIIIIIIFFFFFEEEEECC.....................CCIKKCC",
    "CCHHEIIIIIIIIIFFFFFEEEEECC.....................CCKKKCC",
    "CCHHHIIIIIIIIIFFFFFEEEEECC.....................CCKKKCC",
    ".CCHHEIIIIIIIIFFFFFEEEECC.......................CCCCC.",
    ".CCHHHFIIIIIIIFFFFFEEECC.........................CCC..",
    "..CCHHDFIIIIIFFFFFEEEECC..............................",
    "..CCHDDDFFFFFFFFFEEEECC...............................",
    "...CCDDDDFFFFFFFEEEECC................................",
    "....CCDDDDDDEEEEEEECC.................................",
    ".....CCCDDDDDEEEECCC..................................",
    "......CCCCCCCCCCCCC...................................",
    "........CCCCCCCCC....................................."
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
    const ang = Math.sin(t * Math.PI / 24) * 0.075;
    paintRot(claw, 20, 44, ang);
    const k = t % 48;
    if (k < 28 && Math.abs(ang) < 0.04) {
      const p = k / 28;
      const u = 1 - p;
      const gx = u * u * 21 + 2 * u * p * 39 + p * p * 53;
      const gy = u * u * 41 + 2 * u * p * 18 + p * p * 46;
      dot(gx, gy, "A");
      dot(gx + 1, gy, "B");
      dot(gx, gy - 1, "B");
    }
    if (t >= 26 && t < 36) spark(54, 47, Math.round(2 * pulse(t, 26, 30, 31, 36)), "A");
    return canvas;
  };
})();
return griffinclaw_16bit;
},
function(){
const silkthread_16bit = (() => {
  // 魔法の絹糸　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#ffa8c4", "C": "#99f4ff", "D": "#fffbd0", "E": "#201729",
    "F": "#f7cf8e", "G": "#db9a58", "H": "#4d281c", "I": "#b06934", "J": "#7d4426",
    "K": "#5b668c", "L": "#c3cde6", "M": "#8996ba", "N": "#e6ecf7"
  };

  const spool = { x: 15, y: 10, rows: [
    "...........EEEEEEEEEEEEEEEEE.............",
    ".......EEEEEEEEEEEEEEEEEEEEEEEEE.........",
    ".....EEEEEEFFFFFFFFFFFFFFFFGEEEEEE.......",
    "...EEEEFFFFFFFFFFFFFFFFFGGGGGGGGEEEE.....",
    "..EEEFFFFFFFFFFFFFFFGGGGGGGGGGGGGGEEE....",
    ".EEFFFFFFFFFFFFFFGGHGGGGGGGGGGGGGIIIEE...",
    "EEFFFFFFFFFFFGGHHHHHHHHHGGGGGIIIIIIIIEE..",
    "EEFFFFFFFFGGGGHHEEEEEEEHHGIIIIIIIIIIIEE..",
    "EEFFFFFGGGGGGGGHEEEEEEEHIIIIIIIIIIIIIEE..",
    "EEGGGGGGGGGGGGGGGGGHIIIIIIIIIIIIIIIJJEE..",
    "EEGGGGGGGGGGGGGGIIIIIIIIIIIIIIIJJJJJJEE..",
    ".EEGGGGGGGGGIIIIIIIIIIIIIIIIJJJJJJJJEE...",
    "..EEGGGIIIIIIIIIIIIIIIIIIJJJJJJJJJJEE....",
    "...EEAIIIIIIIIIIIIJJJJJJJJJJJJJJHKEE.....",
    "...EEAAAAIIIIIIJJJJJJJJJJJJJJHLLMMEE.....",
    "..EEAAAAANNANNNJJJJJJJJJLLMMMMMMMMKEE....",
    "..EEAAAMMMMAAAANNNNNNNNNLLLLMMMMMMMEE....",
    "..EEAAAAANNAMMMMMMMMMMMMMMMMMMMMMMMEE....",
    ".EEAAAAAAAAAAAANNNNNNNNNLLLLLLLLLMMMEE...",
    ".EEAAAAMMMMANNNNNLLLLLLLLLMMMMMMMMMKEE...",
    ".EEAAAAAAAAAMMMMMMMMMMMMMMMMLLLLLMMMEE...",
    ".EEAAAAANNNANNNNNLLLLLLLLLMMMMMMMMMMEE...",
    ".EEAAAAMMMMAAAANNNNNNNNNLLLLMMMMLMMMEE...",
    ".EEAAAAANNNAMMMMMMMMMMMMMMMMMMMMMMMMEE...",
    ".EEAAAAAAAAAAAANNNNNNNNNLLLLLLLLLLMMEE...",
    ".EEAAAAMMMMANNNNNLLLLLLLLLLMMMMMMMMMEE...",
    ".EEAAAAAAAAAMMMMMMMMMMMMMMMMLLLLLLMMEE...",
    ".EEAAAAANNNANNNNNLLLLLLLLLMMMMMMMMMMEE...",
    ".EEAAAAMMMMAAAANNNNNNNNNLLLLMMMMLMMMEE...",
    ".EEAAAAANNNAMMMMMMMMMMMMMMMMMMMMMMMMEE...",
    ".EEAAAAAAAAAAAANNNNNNNNNLLLLLLLLLMMMEE...",
    ".EEAAAAMMMMANNNNNLLLLLLLLLMMMMMMMMMKEE...",
    "..EEAAAAAAAAMMMMMMMMMMMMMMMMLLLLLMMEE....",
    "..EEAAAAANNANNNNNLLLLLLLLLMMMMMMMMKEE....",
    "..EEAAAMMMMAAAANNNNNNNNNLLLLMMMLAMMEE....",
    "..EEEAAAANNAMMMMMMMMMMMMMMMMMMMMLAAEEE...",
    ".EEFFAAAAAAAAAAANNNNNNNLLLLLLLLMMMAAAEE..",
    "EEFFFAAMMMMNNNNNNNLLLLLLLMMMMMMMMKILAAEE.",
    "EEFFFGAAAAAMMMMMMMMMMMMMMMMMLLLMMIILLEAEE",
    "EEGGGGAAAAANNNNNNNLLLLLLLMMMMMMMKIJJLEEE.",
    "EEGGGGGGGGGGGGIIIIIIIIIIIIIIIIJJJJJJLEE..",
    "EEGGGGGGGGGIIIIIIIIIIIIIIIIJJJJJJJJJLEE..",
    ".EEGGGGIIIIIIIIIIIIIIIIJJJJJJJJJJJJHLEE..",
    "..EEIIIIIIIIIIIIIIIIJJJJJJJJJJJJHHHLLEE..",
    "...EEEIIIIIIIIJJJJJJJJJJJJJJHHHHHELLEE...",
    "....EEEEEIIJJJJJJJJJJJJJJHHHHHEELLLEE....",
    "......EEEEEEEEEJJJJJJJHHEEEEEEELLEEE.....",
    ".........EEEEEEEEEEEEEEEEEEEEEEEEEE......",
    "...............EEEEEEEEE.......EE........"
  ] };

  const sMask = { x: 18, y: 20, rows: [
    "...LLLLLLLLLLLLLLLLLLLLLLLLLLL...",
    "...LLLLLLLLLLLLLLLLLLLLLLLLLLL...",
    "..LLLLLLLLLLLLLLLLLLLLLLLLLLLLL..",
    "..LLLLLLLLLLLLLLLLLLLLLLLLLLLLL..",
    "..LLLLLLLLLLLLLLLLLLLLLLLLLLLLL..",
    ".LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL.",
    ".LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL.",
    ".LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL.",
    "LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    ".LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL.",
    ".LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL.",
    ".LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL.",
    "..LLLLLLLLLLLLLLLLLLLLLLLLLLLLL..",
    "..LLLLLLLLLLLLLLLLLLLLLLLLLLLLL..",
    "..LLLLLLLLLLLLLLLLLLLLLLLLLLLLL..",
    "...LLLLLLLLLLLLLLLLLLLLLLLLLLL...",
    "...LLLLLLLLLLLLLLLLLLLLLLLLLLL..."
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
    const ang = -0.22 + Math.sin(t * Math.PI / 24) * 0.1;
    paintRot(spool, 34, 34, ang);
    // Pastel iridescent rainbow shimmer sliding vertically across pearly silk bundle
    const y = 32 + Math.sin(t * Math.PI / 24) * 10;
    const cols = ["B", "D", "C"];
    if (Math.abs(ang + 0.22) < 0.08) {
      const cos = Math.cos(ang), sin = Math.sin(ang);
      const rows = sMask.rows;
      for (let j = 0; j < rows.length; j++) {
        const ly = sMask.y + j;
        const d = Math.abs(ly - y);
        if (d <= 2.5) {
          const row = rows[j];
          for (let i = 0; i < row.length; i++) {
            if (row[i] !== "." && (i + j) % 2 === 0) {
              const lx = sMask.x + i - 34;
              const oy = ly - 34;
              const px = 34 + lx * cos - oy * sin;
              const py = 34 + lx * sin + oy * cos;
              dot(px, py, cols[(Math.floor(d) + Math.floor(i / 6)) % 3]);
            }
          }
        }
      }
    }
    if (t >= 12 && t < 24) spark(26, 28, Math.round(2 * pulse(t, 12, 17, 18, 24)), "A");
    return canvas;
  };
})();
return silkthread_16bit;
}
]);
