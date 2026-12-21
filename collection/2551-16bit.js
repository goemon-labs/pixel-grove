window.pixelBatch("2551-16bit",[
function(){
const ninjagarb_16bit = (() => {
  // 忍び装束　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#201729", "C": "#4b5fa3", "D": "#161730", "E": "#22284f",
    "F": "#323f75", "G": "#daeefe", "H": "#35314e", "I": "#7189cc", "J": "#abc4e5",
    "K": "#ff7f7d", "L": "#f33743", "M": "#bd1734", "N": "#4d0f24", "O": "#f79f2a",
    "P": "#7a1536", "Q": "#ffc7c2"
  };

  const body = { x: 6, y: 8, rows: [
    "............................B............................",
    ".....................BBBBBBBBBBBBBB......................",
    "..................BBBBBBBBBBCBBBBBBBBBB..................",
    "................BBBBBDDDDDDDDDDDDDDBBBBB.................",
    "...............BBBEEEBDDDDDDDDDDDDDBEEEBB................",
    "..............BBCCCEEBBDDDDDDDDDDDBBFEECBB...............",
    ".............BBCCCCCEEBGHGGHGGHGGHBFFEECFBB..............",
    "............BBCIICECEEBBGHHGHHGHHBBFEEECFFBB.............",
    "...........BBCIIICCCCEEBHGGHGGHGGBFFEECCFFFBB............",
    "..........BBCIIIICCECEEBBGGHGGHGBBFEEECCFFFFBB...........",
    ".........BBCIIIIICCIECEEBHHGHHGHBFEEECCCFFFFFBB..........",
    "........BBCIIIIIICCIICCEBBGHGGHBBFEECCCCCFFFFFBB.........",
    ".......BBCIIIIIIICCIIECEEBGHGGHBFEEECCCCCCFFFFFBB........",
    "......BBCIIIIIIIICCIIICCEBBJHHBBFEECCCCFCCCFFFFFBB.......",
    ".....BBCCCCIEIIIFFCCCIECEEBHJJBFEEECFFFFCCCCEFFFFBBB.....",
    "....BBBCCCCEECCFFFCCCCCCCEBBJBBFEEFFFFFFCCFFEEFFFFBBB....",
    "...BBBBBBBCEIICFEFFCCCCECEEBHBFEEEFFFFEFFFFFFEFBBBBBBB...",
    "..BBBKKKKLBIIIFEEEFFCCCCCCEBBBFEEFFFFEEEFFCCFFBKKKKLBBB..",
    ".BBBKKKKKKLBCFEEEEFFFCCCECEEBFEEEFFFEEEEFFFFFBKKKKKLMBBB.",
    ".BBBKKNKKKNLBEEEEEFFFFCCCECEFEEEFFFEEEEEFFFFBKNKKKNLMBBB.",
    "BBBKKBKNKNLLMBEEEEFFFFFCCCCEFEEFFFEEEEEEFFFBKKKNKNLBMMBBB",
    ".BBBBBBNNNMMMBEEEEFFFFFFCCEFEEEFFEEEEEEEFFFBKKKNNNBBBBBB.",
    ".BBBBBBKOLMMMBEEDBFFCCCCCCFFEEEFFEEEEEEBFFFBKKKKOLBBBBBB.",
    ".BBBBBBBNNLLMBEDBBCCCCCCCEFEEEEFFFFEEEEBBFFBKKKNNBBBBBBB.",
    ".BBBBBBNMNLMMMBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKNMNBBBBBB.",
    "..BBBBBLMMNMPBBBBKKKKKKKKKKQQKKKKKKKKKKBBBBBLLNMMMBBBBB..",
    "...BBBLMMMMPPBBBKKKKKKKKKQQQKKKLKKKKKKLMBBBBLLMMMPPBBB...",
    "....BBBMPPPPBBBBKKKKKKKKKQQKKLLLKKKKKLMMBBBBBMPPPPBBB....",
    ".....BBBBBBBBBBBKPPPPPPPQKKKLLLMMPPPPPPMBBBBBBBBBBBB.....",
    "......BBBBBBBBBBKKKKKLLLKKLLLMMMPLLLLMMMBBB.BBBBBBB......",
    ".......BBBBB.BBBKKKLMMMMKLLLMMMPPMMMMMMMBBB..BBBBB.......",
    ".............BBBKPPPPPPPPLMMMPPPPPPPPPPMBBB..............",
    ".............BBBLMPPPPPPPMMMPPPNPPPPPPPPBBB..............",
    "..............BBBMPPPPPPPPPPPNPPPPPPPPPBBB...............",
    "...............BBBBBBBBBBBBBBBBBBBBBBBBFBB...............",
    "...............BBCCCCECCCCFFFCFEFFFEEEEEBB...............",
    "...............BBCCCEIIIICFEFFCEFFFFEFFFBB...............",
    "..............BBCCCCEIIICCEEEFFECFFFEFFFFBB..............",
    "..............BBCCCCECCCFCEEEFFEFFFFEEEEEBB..............",
    "..............BBCCCEIIIFECEEEFFEFFFFFEFFFBB..............",
    ".............BBCCCCEIICECEEEEFFFEFCFFEFFFFBB.............",
    ".............BBCCCEECFEECEEEEFFFEFFEFFEEEEBB.............",
    ".............BBCCCECFFEECEEDBFFFEFFFEFEFFFBB.............",
    "............BBCCCCEFEEEECEEBBBFFECFEEEEEFFFBB............",
    "............BBCCFEEFEEEECEEBBBFFEFEEEEEEEEEBB............",
    "............BBCFEEFFEEEEEEBB.BBFFFEEEEEEEEEBB............",
    "...........BBCEEEEEFEEEEEEBB.BBFFEEEEEEEEEDBB............",
    "............BBBBBBBEEEEEEBB...BBEEEEEEBBBBBB.............",
    ".............BBBBBBBBBBBBB.....BBBBBBBBBBBB..............",
    "...................BBBBBB.......BBBBBB..................."
  ] };

  const tails = { x: 15, y: 36, rows: [
    "................BBB.BBB................",
    "...............BBBBBBBBB...............",
    "..............BBKKLBKKLBB..............",
    ".............BBKKLMBKKLMBB.............",
    "............BBKKKMMBKKLMBB.............",
    "...........BBKKKMMPBLKLLLBB............",
    "...........BBKKLMPBBBLKKLMBB...........",
    "..........BBKKLMPBBBBLKLLMBB...........",
    ".........BBKKKKPBB..BBLLPLLBB..........",
    "........BBKKKKMPBB...BBLKPLLBB.........",
    ".......BBKKKKMPBB....BBLKLPLLBB........",
    "......BBKKKKMPBB......BBLLPPLLBB.......",
    "......BBKKKMPBB........BBLLPPLMBB......",
    ".....BBKKKMPBB..........BBLLPPMBB......",
    "....BBKKKPPBB............BBLLPMBB......",
    "...BBKKKPBBB..............BBMMPLBB.....",
    "...BBKKPBBB................BBBLPLBB....",
    "..BBKKMPBB..................BBBLKLBB...",
    ".BBKKMPBB....................BBLLLLBB..",
    "BBKKMPBB......................BBLLLLBB.",
    "BBLMPBB........................BBLLLMBB",
    ".BBMBB..........................BBLMPBB",
    "..BBB............................BBMBB.",
    "...B..............................BBB..",
    "...................................B..."
  ] };

  const mail = { x: 26, y: 14, rows: [
    "GHGGHGGHGGHGGHGGH",
    ".GHHGHHGHHGHHGHH.",
    ".HGGHGGHGGHGGHGG.",
    "..GGHGGHGGHGGHG..",
    "..HHGHHGHHGHHGH..",
    "...GHGGHGGHGGH...",
    "...GHGGHGGHGGH...",
    "....JHHJHHJHH....",
    "....HJJHJJHJJ....",
    ".....JJHJJHJ.....",
    ".....HHJHHJH.....",
    "......JHJJH......",
    "......JHJJH......",
    ".......JHH.......",
    ".......HJJ.......",
    "........J........"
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
    const w = Math.sin(t * Math.PI / 24);
    const w2 = Math.cos(t * Math.PI / 24);
    paint(body, 0, Math.round(w * 0.6));
    const rows = tails.rows;
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      const py = tails.y + j;
      const dx = Math.round(Math.pow(j / rows.length, 1.35) * (3.2 * w + 1.0 * w2));
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c !== ".") dot(tails.x + i + dx, py, c);
      }
    }
    const pos = 44 + (t % 36) * 0.7;
    sheen(mail, pos, 0.9, 2.2, { "H": "J", "J": "G", "G": "A" });
    if (t >= 10 && t < 20) spark(34, 19, Math.round(2 * pulse(t, 10, 14, 15, 20)), "A");
    return canvas;
  };
})();
return ninjagarb_16bit;
},
function(){
const cybervisor_16bit = (() => {
  // サイバーバイザー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#201729", "C": "#daeefe", "D": "#abc4e5", "E": "#35314e",
    "F": "#788eb7", "G": "#e0ffff", "H": "#38dcf5", "I": "#505478", "J": "#18a9c9",
    "K": "#0f7291", "L": "#241c38", "M": "#99f4ff"
  };

  const body = { x: 4, y: 19, rows: [
    "...............................BBBBBBBBBBBBBBBBB...........",
    "............................BBBBBBBBBBBBBBBBBBBBBB.........",
    ".........................BBBBBBCCCCCCCCCCCCCCCCCBBBB.......",
    "......................BBBBBBCCAAAAAAAAAAAAAAAAACCDBBBB.....",
    ".................BBBBBBBBDAAAAADEEEDDEEEDDDDDDDDCCCDBBBB...",
    "................BBBBBBAAAAADDDDDEEEDDEEEDDDDDDDDDDCCCDBBB..",
    "..............BBBAAFAAAFFFFFFFDDDDDDDDDDDDDDDDDFFFFFCCCFBB.",
    "...BBBBBBBBBBBBBFFFFFFFFFFFFFFFBGGGGGGHHHHHHHHHFFFFFFGCCFBB",
    "..BBBBBBBBBBBBAAAIIIIFFFFFFFFJJGGKGGGJJJJJJJJJJJJHFFFFFFIBB",
    ".BBLLLLAAAAAAAFAAIIIIIIIIIJJJMMMMKMJJGJJJJJJJJJJMHHHHIIIIBB",
    "BBLLLLLLFFFFFFFCCCIIIIIIJJJJMMMMMKJJGGJJJJJJJJJJMHHHHHHHBB.",
    "BBLLHLLLIIIIIICCCKEEEJJJJJJMMMMMMKKJGJJJJJJJJJJMJHHHHHHHBB.",
    "BBLLLLLLIIIIIIICDDKKKJJJJJMMMMMMJJKJGJJJJJJJJJJMJHHHHHHHBB.",
    "BBLLLLLLIIIIIIIDDDFKFJJJJMMMMMMJJJKGGJJJJJJJJJMMJHHHHHHHBB.",
    "BBLLLLLLEEEEEEEDDFFFIJJJMMMMMMJJJJKGJJJJJJJJJJMJJJJJJJJJBB.",
    ".BBLLLLBBBBBBBBBFFFIIKKKKKMMKKKKKKGGKKKKKKKKKKMKKKKKKKKKBB.",
    "..BBBBBBBBBBBBBBBFIIIHHHHHMKKKKKKKGKKKKKKKKKKMMKKJJJJJJJBB.",
    "...BBBB.........BBBBBFHHHHMKKKKKKKGKKKKKKKKKKMKKKJJJJJJHBB.",
    ".................BBBBBFFHMMKKKKKKGGKKKKKKKKKKKKKKJJJJHHBB..",
    ".....................BBFFMKKKKKKKGGKKKKKKKKKKKKKKJJJHHBB...",
    "......................BBBFFKKKGGGEEGGKKKKKKKKKKKKJHHHBB....",
    ".......................BBBFFGGEEEBBEEGGKKKKKKKKKKHHBBB.....",
    ".........................BBBEEBBBBBBBEEGGGGGGGGGHKBBB......",
    "..........................BBBBBBB..BBBEDDDDDDDDDDBB........",
    "............................BB.......BBBBBBBBBBBBB.........",
    "......................................BBBBBBBBBBB.........."
  ] };

  const scanMask = { x: 26, y: 27, rows: [
    ".......HHHHHHHHHHHHHHHHHHHHH......",
    "...HHHHHHHHHHHHHHHHHHHHHHHHHHHH...",
    "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH",
    "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH",
    "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH",
    "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH",
    "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH",
    "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH",
    "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH",
    "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH",
    ".HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH.",
    "..HHHHHHHHHHHHHHHHHHHHHHHHHHHHHH..",
    "....HHHHHHHHHHHHHHHHHHHHHHHHHHH...",
    ".....HHHH.....HHHHHHHHHHHHHHH....."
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
    const dy = Math.round(Math.sin(t * Math.PI / 24));
    paint(body, 0, dy);
    const sx = 24 + ((t * 1.1) % 40);
    sheen(scanMask, sx, 0.2, 2.2, { "H": "G" }, 0, dy);
    sheen(scanMask, sx + 0.5, 0.2, 0.9, { "H": "A" }, 0, dy);
    const led = (t % 24) < 12 ? "G" : "J";
    dot(22, 29 + dy, led); dot(23, 29 + dy, led); dot(22, 30 + dy, led);
    if (t >= 30 && t < 40) spark(57, 27 + dy, Math.round(2 * pulse(t, 30, 34, 35, 40)), "A");
    return canvas;
  };
})();
return cybervisor_16bit;
},
function(){
const spacehelmet_16bit = (() => {
  // 宇宙ヘルメット　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#045740", "C": "#6cf09b", "D": "#c4ffd6", "E": "#201729",
    "F": "#8996ba", "G": "#e6ecf7", "H": "#c3cde6", "I": "#fffbd0", "J": "#788eb7",
    "K": "#35314e", "L": "#ffed76", "M": "#5b668c", "N": "#ffc523", "O": "#505478",
    "P": "#f79f2a", "Q": "#072e29", "R": "#daeefe", "S": "#22c975", "T": "#abc4e5",
    "U": "#ad531d", "V": "#d97a12", "W": "#f33743", "X": "#7a1536"
  };

  const body = { x: 10, y: 8, rows: [
    "..................EEEEEEEEEEE..................",
    "...............EEEEEEEEEEEEEEEEE...............",
    ".............EEEEEFGGGGGGGHHHEEEEE.............",
    "...........EEEEGGGFGGGGGGHHHHHHHEEEE...........",
    "..........EEEGGGGAAFGGGGHHHHHHHHHHEEE..........",
    ".........EEGGGGGAAFFFFFFFFFFFFFHHHHHEE.........",
    "........EEGGGGAAFFFFGGHHHHHHHHHHHHHHFEE........",
    ".......EEGGFFAAGGGGFGHHHHHHHHHHHHHHFFFEE.......",
    "......EEFFFGAAGGGGGFHHHHHHHHHHHHHHFFFFFEE......",
    ".....EEFFGGAAGGGGGGFHHHHHHHHHHHHHFFFFFFFEE.....",
    "....EEGGGGAAGGGGGGHFHHHHHHHHHIIIIIIIFFFFFEE....",
    "....EEGGGAAGGGGGGHHFHHHHJKIIIIIIIIIIILLFFEE....",
    "...EEGGGAAGGGGGGHHHFHHHJKIIIIIIIIIIIILLLFFEE...",
    "..EEGGGGAGGGGGHHHHHFHJKIIIIIIIIIIIIIIILLLLMEE..",
    "..EEGGGGGGGGGHHHHHHFJKIIIIIIIIIIIIIIILIINNMEE..",
    "..EEGGGGGGGGHHHHHHHFJKIIIIIIIIIIIIIIINNNNNNEE..",
    ".EEGGGGGGGGHHHHHHHHJKIIIIIIIIIIIIIIIINNNNNNMEE.",
    ".EEGGGGGGGHHHHHHHHHJKIIIIIIIIIIIIIIIINNNNNNNEE.",
    ".EEGGGGGGHHHOOOHHHHJKIIIIIIIIIIIIIIIINNNNNNPEE.",
    "EEGGGGGGHHOOOOOOOHHJKLLLLLLNNNNNNNNNNNNNPPPPMEE",
    "EEGGGGGHHOOAQQQROOHJKLLLLNNNNNNNNNNNNNPPPPPPMEE",
    "EEGGGGHHOOAQDSSQTOOJKLLLNNNNNNNNNNNPPPPPUUUUMEE",
    "EEGGGHHHOAAQSSSQTTOJKNNNLNNNNNNNNPVVVUUUUUUUMEE",
    "EEGGHHHHOARQSSSQTJOJKNNNLNNVVVVVVVVUUUUUUUUUMEE",
    "EEHHHHHOORRRQQQJJJOOKVVVLLVVVVVVUUUUUUPPPVVVMEE",
    "EEHHHHHOORRTTTJJJOOOKVVVVLVVVVUUPPPPPPPVVVVVMEE",
    "EEHHHHHOORTTTJJJOOOOKVVVVLLPPPPPPPPPVVVVVVVVMEE",
    "EEHHHHHHOTTKKKKOOOOJKPPPPPLPPPPPPPVVVVVVVVVVMEE",
    ".EEHHHHHOTTKKKKOOKOJKPPPPPLLPPPVVVVVVVVVVVVVEE.",
    ".EEHHHHHOOJJJOOOKOOJKPPPPPPLPVVVVVVVVVVVVVUUEE.",
    ".EEHHHHHHOOJOOOKOOFJKPPPPPPLLVVVVVVVVVVUUUUMEE.",
    "..EEHHHHHFOOOOOOOFFFJKPPVVVVLLVVVVVVVUUUUUUEE..",
    "..EEHHHFFFFFOOOFFFFFJKVVVVVVVLVVVVVUUUUUUUMEE..",
    "..EEHHFFFFFFFFFFFFFFMJKVVVVVVVVVUUUUUUUUUUMEE..",
    "...EEFFFFFFFFFFFFFFMMMMJKVVVVVUUUUUUUUUUMMEE...",
    "...EEWWFFFFFFFFFFFMMMMMMJKVUUUUUUUUUUUUMMEE....",
    "...EEXXWWWFFFFFFFMMMMMMMMMMMMUUUUUUUMMMMMEE....",
    "....EEXXXXWWFFFFMMMMMMMMMMMMMMMMMMMMMMMMEE.....",
    ".....EEEFXXXWWWMMMMMMMMMMMMMMMMMMMMMMMMEE......",
    "......EEEFFXXXXWMMMMMMMMMMMMMMMMMMMMMMEE.......",
    ".......EEEFFFMXXMMMMMMMMMMMMMMMMMMMMMEEE.......",
    "......EEEARMMMMMMMMMMMMMMMMMMMMMMMMMTTEEE......",
    ".....EERRRRRRMMMMMMMMMMMMMMMMMMMMMJJJJJJEE.....",
    "....EERRRKRKRTTMMMMMMMMMMMMMMMMMJJKRKJJJJEE....",
    "...EERRTTKKKTTTTTKMMMMMMMMMMMJJJJJKKKOOOOOEE...",
    "..EEOOTTTKKKKKKKKKKKKKKKKKKKKKKKKKKKKOOOOOOEE..",
    "...EEOOTKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKOOOEE...",
    "....EEOKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKOEE....",
    ".....EEOKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKOEE.....",
    "......EEEOOOKKKKKKKKKKKKKKKKKKKKKKKOOOEEE......",
    ".......EEEEEOOOOOOOOOOOKOOOOOOOOOOOEEEEE.......",
    ".........EEEEEEEEEEOOOOOOOOOEEEEEEEEEE.........",
    "............EEEEEEEEEEEEEEEEEEEEEEE............",
    "...................EEEEEEEEE..................."
  ] };

  const vMask = { x: 31, y: 18, rows: [
    "........NNNNNNN........",
    ".....NNNNNNNNNNNNN.....",
    "....NNNNNNNNNNNNNNN....",
    "..NNNNNNNNNNNNNNNNNNN..",
    ".NNNNNNNNNNNNNNNNNNNN..",
    ".NNNNNNNNNNNNNNNNNNNNN.",
    "NNNNNNNNNNNNNNNNNNNNNN.",
    "NNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNN.",
    ".NNNNNNNNNNNNNNNNNNNNN.",
    ".NNNNNNNNNNNNNNNNNNNN..",
    "..NNNNNNNNNNNNNNNNNNN..",
    "....NNNNNNNNNNNNNNN....",
    ".....NNNNNNNNNNNNN.....",
    "........NNNNNNN........"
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
    paint(body);
    const pos = 44 + ((t * 1.45) % 60);
    sheen(vMask, pos, 0.75, 2.8, { "N": "I" });
    sheen(vMask, pos, 0.75, 1.2, { "N": "A" });
    const blink = (t % 24) < 12;
    const g1 = blink ? "C" : "B";
    const g2 = blink ? "D" : "S";
    dot(22, 29, g2); dot(23, 29, g1); dot(24, 29, g1);
    dot(22, 30, g1); dot(23, 30, g1); dot(24, 30, g1);
    dot(22, 31, g1); dot(23, 31, g1);
    if (blink && (t % 24) < 5) spark(23, 29, 2, "D");
    if (t >= 12 && t < 22) spark(46, 22, Math.round(2 * pulse(t, 12, 16, 17, 22)), "A");
    return canvas;
  };
})();
return spacehelmet_16bit;
},
function(){
const irongauntlets_16bit = (() => {
  // 鉄のガントレット　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#201729", "C": "#abc4e5", "D": "#788eb7", "E": "#ffc523",
    "F": "#ad531d", "G": "#d97a12", "H": "#883b20", "I": "#daeefe", "J": "#fffbd0",
    "K": "#505478", "L": "#35314e"
  };

  const far = { x: 7, y: 14, rows: [
    "....BBBBBB.....................................",
    "...BBBBBBBBBBBB................................",
    "..BBCDEDFDBBBBBBBBBB...........................",
    "..BBDCEDFDDDDDDBBBBBB...B..........B...........",
    "..BBDDEDFAAADDDDDDGHBBBBBBBBBBBBBBBBBBBB.......",
    ".BBDDDEDFDDAAAAADDGHBBBBBBBBBBBBBBBIBBBBBBB....",
    ".BBDDDJCFDDDIDDAAAGHDDDDBDDDDBKDLICCCCIIBBBBB..",
    ".BBDDDEDFDDDDDDDDLGHDIIIIIIIIIIILDDDDCCCCIIBBB.",
    ".BBDDDEDFDDDDDDKKLGHDDDDBDDDDBLDLIKKDDDDDCCCCBB",
    ".BBDDDECFCDDDDKKKLGHKKKKBKKKKBLKLIIIIKKKDDDDDBB",
    "BBDDDDJDFDDDDKKKKLGHKKKKBKKKKBLKLCCCCCILKKKKKBB",
    ".BBKDDEDFDDDKKKKKLGHKKKKBKKKKBLKLDDDDCCCCIBBBB.",
    ".BBDDDEDFDDKKKKKKLGHKKKKLBKKKBBKLIKKDDDDCCCCBB.",
    ".BBDDDEDFDKKKKKKKLGHKKKKLBKKKKBKLIIIIKKDDDDDBB.",
    ".BBDDDEDFKKKLKKLKLGHKKKKLBKKKKBKLCCCCCIKKKKKBB.",
    ".BBKDDEKFKKLIKKKLLGHLLLLLCCCLLBLLDDDDCCCIBBBB..",
    "..BBKDEKFKKLLLLLLLGHLLLLDDDDCLBLLIKKDDDCCCIBB..",
    "..BBDDELFLLLLLLLLLGHLLLDDDDDIICLLIIKKKKDDCCBB..",
    "..BBDKELFLLLLLLLLLGHLLLKKKKKDIIDCBBBBBKKKDDBB..",
    "..BBKLELFLLLBBBBBBBBBBBKKKKKKKDIICCBBBBBBKBB...",
    "...BBBBBBBBBBBBBBBBBBBBBLLLKKKKKDIICBBBBBBB....",
    "....BBBBBBBB...........BBLLLLKKKKDIIDCBB.B.....",
    "........................BBBBLLLKKKKDDDDBB......",
    ".........................BBBBBLLLLKKKKKBB......",
    "............................BBBBLLLLKKKBB......",
    "..............................BBBBBLLLBB.......",
    "................................BBBBBBB........",
    "...................................BBB........."
  ] };

  const near = { x: 14, y: 30, rows: [
    "....BBBBBB...............................",
    "...BBBBBBBBBBBB..........................",
    "..BBIIEIFCBBBBBBBBBB.....................",
    "..BBIIEIFCCIIICBBBBBB...B................",
    "..BBIIEIFAAAIICCIIGHBBBBBBBBBBBBBBBB.....",
    ".BBIIIEIFICAAAAAIIGHBBBBBBBBBBBBBBBBB....",
    ".BBIIIJAFIIIIIIAAAGHIIIIBIIIIBDILIIIBB...",
    ".BBIIIEIFIIIIIIICDGHCIIIIIIIIIIILIIKBB...",
    ".BBIIIEIFIIIIICCDDGHCCCCBCCCCBDCLIIKBB...",
    ".BBIIIEIFAIIICCDDDGHCCCCBCCCCBDCLIIKBB...",
    "BBIIIIJIFIIICCCDDDGHCCCCBCCCCBKCLIIKBB...",
    ".BBCCCEIFIICDCCDDDGHCCCCBCCCCBKCLIIKBB...",
    ".BBIIIEIFICDDDCDDDGHDDDDKBDDDBBDLIIKBB...",
    ".BBIIIEIFCDDDDDDDDGHDDDDKBDDDDBDLIIKBB...",
    ".BBIIIEIFDDDDDDDDDGHDDDDKBDDDDBDLIIKBB...",
    ".BBCCCECFDDDIDDDDDGHDDDDLAAADDBDLIIKBB...",
    "..BBCCEDFDDDKDDDDKGHDDDDIIIIIDBDLIIKBB...",
    "..BBIIEDFDDKKKKKKKGHDDDCCCCIIIIDLIIKBB...",
    "..BBICEKFKKKKKKKKKGHKKKCCCCCCIIIABBBB....",
    "..BBDKEKFKKKBBBBBBBBBBBDDDDCCCCIIIABBB...",
    "...BBBBBBBBBBBBBBBBBBBBBKKDDDCCCCIIIBBB..",
    "....BBBBBBBB...........BBKKKDDDCCCIIIIBB.",
    "........................BBBBKKDDDDCCCIIBB",
    ".........................BBBBBKKDDDDCCCBB",
    "............................BBBBKKKDDDDBB",
    "..............................BBBBBKKKBB.",
    "................................BBBBBBB..",
    "...................................BBB..."
  ] };

  const fingersOpen = { x: 44, y: 33, rows: [
    "...BBBB...........",
    "..BBBBBBBB........",
    ".BBAAAABBBBBBB....",
    "BBIIIIAABABBBBBB..",
    "BBCCCIIIBIAAAABBB.",
    "BBDDCCCCBCIIIIAABB",
    ".BBAAADDBCCCCCIIBB",
    "BBIIIIAABADDDDDDBB",
    "BBCCCIIIBAAAAKKBB.",
    "BBDDCCCCBIIIIAABB.",
    ".BBAAADDBCCCCIIBB.",
    "BBIIIAAABDDDDDDBB.",
    "BBCCCIIIBAAAKKBB..",
    "BBDDCCCCBIIIAABB..",
    ".BBDDDDDBCCCIIBB..",
    "..BBBBKKDDDDDDBB..",
    "...BBBBBBBBKKBB...",
    "......BBBBBBBB....",
    "...........BB....."
  ] };

  const fingersCurl = { x: 44, y: 33, rows: [
    "...BBB.........",
    "..BBBBB........",
    ".BBAAABB.......",
    "BBIIIIIBB......",
    "BBCCCCIIBBB....",
    "BBDDDCCBIBBB...",
    ".BBAAACBIIABB..",
    "BBIIIIIBCCIABB.",
    "BBCCCCIIDCCIIBB",
    "BBDDDCCBIDCCCBB",
    ".BBAAACBIIDDDBB",
    "BBIIIIIBCIIKKBB",
    "BBCCCCIICCIIBB.",
    "BBDDDCCBDCCCBB.",
    ".BBDDDIBIDDDBB.",
    "..BBDDCBIIKKBB.",
    "...BBDDBCIBBB..",
    "....BBDDCCCBB..",
    ".....BBDDDDBB..",
    "......BBKKBB...",
    ".......BBBB....",
    "........BB....."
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
    paint(far);
    const curl = pulse(t, 12, 20, 26, 34) > 0.45;
    paint(curl ? fingersCurl : fingersOpen);
    paint(near);
    const pos = 30 + (t * 1.6) % 72;
    sheen(near, pos, 0.7, 2.5, { "D": "I", "C": "A" });
    if (t >= 20 && t < 30) spark(46, 38, Math.round(2 * pulse(t, 20, 24, 25, 30)), "A");
    return canvas;
  };
})();
return irongauntlets_16bit;
},
function(){
const ironboots_16bit = (() => {
  // 鉄のブーツ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#201729", "C": "#788eb7", "D": "#505478", "E": "#35314e",
    "F": "#abc4e5", "G": "#daeefe", "H": "#fffbd0", "I": "#ffc523", "J": "#e08e4a",
    "K": "#8a4224", "L": "#5c2a1e", "M": "#361a19", "N": "#26243b"
  };

  const far = { x: 6, y: 8, rows: [
    ".............B...........................",
    ".......BBBBBBBBBBBBB.....................",
    ".....BBBBBBBBBBBBBBBBB...................",
    "....BBBBBBBBBBBBBBBBBBBB.................",
    "...BBBBBBBBBBBBBBBBBBBBBB................",
    "..BBBBBBBBBBBBBBBBBBBBCCBB...............",
    ".BBCCCBBBBBBBBBBBBCCCCDEBB...............",
    "..BBBCCCCCCCCCCCCCCBCDEEBB...............",
    "...BBCCCFCCCCBCCCCCFDEEEBB...............",
    "...BBCCCCFCCCCCCCCCFEEEEBB...............",
    "...BBCCCGCFCCCCCCCCFEEEEBB...............",
    "...BBCCCGCCFCCCCCCDFEEEEBB...............",
    "...BBCCCACCCFCCCCDDFEEEEBB...............",
    "...BBCCCACCCCFCCDDDFEEEEBB...............",
    "...BBCCCACCHIIIIDDDFEEEEBB...............",
    "..BBJJJJAJJIIIIIJJJJJJJJBB...............",
    "..BBKKKKAKKILLLIKKKKKKKKBB...............",
    "..BBKKKKAKKILLLIKKKKKKKKBB...............",
    "..BBMMMMAMMIIIIIMMMMMMMMDBB..............",
    "...BBCCCACCIIIIIDDDFDEEEEBB..............",
    "...BBCCCACCCCCCDDDDDFEEEEBB..............",
    "...BBCCCGCCCCCCDDDDDFEEEEBB..............",
    "...BBCCCGCCCCCCDDDDDFEEEEBB..............",
    "...BBCCCGCCCCCCDDDDDFEEEEBB..............",
    "...BBCCCGCCHIIIIDDDDFEEEEBB..............",
    "..BBJJJJGJJIIIIIJJJJJJJJEBB..............",
    "..BBKKKKGKKILLLIKKKKKKKKEBB..............",
    "..BBKKKKGKKILLLIKKKKKKKKEBB..............",
    "..BBMMMMGMMIIIIIMMMMMMMMEBB..............",
    "...BBCCCGFFIIIIIDDDDFEEEEBB..............",
    "..BBCCCFGFFFFFCDDDDDFEEEEBBBB.B..........",
    "..BBCCCCGCCCCCCDDDDDFDEDDBBBBBBBB........",
    "..BBCCCCGCCCCCCDDCCCCDDDDBCCDBBBBBBB.....",
    "..BBCCCFGFFFCCDDDDDCCCDDBCCGGDBCDBBBB....",
    ".BBCCCFFFFFCDDDDDDDDDCCDBCCCGGGCCDCDBB...",
    ".BBCCCCCCCCDDDDDDDDDDDDCBCCCCBCGGGCDDBB..",
    ".BBCCCFFCCDDDDDDDDDDDDDBDCCCCBCCCGGDDBB..",
    "BBCCCCCCDDDDDDDDDDDDDDDBDCCCDBCCDCDDDDBB.",
    ".BBDCCCDDDDDDDDDDDDDDDDBDDDDBBDDDDEDDDBB.",
    ".BBCCCDEEEEEEEEEEEEEEEBEEEEEBEEEEEEEDDDBB",
    ".BBNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNEBB",
    ".BBNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNEBB",
    ".BBNNNNNNNNNNNNNNNEEEEEEEEEEEEEEEEEEENBB.",
    ".BBNNNNNNNNNNNNBBBBBBBBBBBBBBBBBBBBBBBB..",
    "..BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB...",
    "...BBBBBBBBBBBB.........................."
  ] };

  const near = { x: 22, y: 18, rows: [
    ".............B...........................",
    ".......BBBBBBBBBBBBB.....................",
    ".....BBBBBBBBBBBBBBBBB...................",
    "....BBBBBBBBBBBBBBBBBBBB.................",
    "...BBBBBBBBBBBBBBBBBBBBBB................",
    "..BBBBBBBBBBBBBBBBBBBBFFBB...............",
    ".BBFFFBBBBBBBBBBBBFFFFCDBB...............",
    "..BBBFFFFFFFFFFFFFFBFCDDBB...............",
    "...BBFFFGFFFFBFFFFFGCEDDBB...............",
    "...BBFFFFGFFFFFFFFFGDEDDBB...............",
    "...BBFFFGFGFFFFFFFFGDEDDBB...............",
    "...BBFFFGFFGFFFFFFCGDEDDBB...............",
    "...BBFFFAFFFGFFFFCCGDEDDBB...............",
    "...BBFFFAFFFFGFFCCCGDEDDBB...............",
    "...BBFFFAFFHIIIICCCGDEDDBB...............",
    "..BBJJJJAJJIIIIIJJJJJJJJBB...............",
    "..BBKKKKAKKILLLIKKKKKKKKBB...............",
    "..BBKKKKAKKILLLIKKKKKKKKBB...............",
    "..BBMMMMAMMIIIIIMMMMMMMMCBB..............",
    "...BBFFFAFFIIIIICCCGCEDDDBB..............",
    "...BBFFFAFFFFFFCCCCCGDEDDBB..............",
    "...BBFFFGFFFFFFCCCCCGDEDDBB..............",
    "...BBFFFGFFFFFFCCCCCGDEDDBB..............",
    "...BBFFFGFFFFFFCCCCCGDEDDBB..............",
    "...BBFFFGFFHIIIICCCCGDEDDBB..............",
    "..BBJJJJGJJIIIIIJJJJJJJJDBB..............",
    "..BBKKKKGKKILLLIKKKKKKKKDBB..............",
    "..BBKKKKGKKILLLIKKKKKKKKDBB..............",
    "..BBMMMMGMMIIIIIMMMMMMMMDBB..............",
    "...BBFFFGGGIIIIICCCCGDEDDBB..............",
    "..BBFFFGGGGGGGFCCCCCGDEDDBBBB.B..........",
    "..BBFFFFGFFFFFFCCCCCGCECCBBBBBBBB........",
    "..BBFFFFGFFFFFFCCFFFFCCCCBFFCBBBBBBB.....",
    "..BBFFFGGGGGFFCCCCCFFFCCBFFGGCBFCBBBB....",
    ".BBFFFGGGGGFCCCCCCCCCFFCBFFFGGGFFCFCBB...",
    ".BBFFFFFFFFCCCCCCCCCCCCFBFFFFBFGGGFCCBB..",
    ".BBFFFGGFFCCCCCCCCCCCCCBCFFFFBFFFGGCCBB..",
    "BBFFFFFFCCCCCCCCCCCCCCCBCFFFCBFFCFCCCCBB.",
    ".BBCFFFCCCCCCCCCCCCCCCCBCCCCBBCCCCDCCCBB.",
    ".BBFFFCDDDDDDDDDDDDDDDBDDDDDBDDDDDDDCCCBB",
    ".BBNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNDBB",
    ".BBNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNDBB",
    ".BBNNNNNNNNNNNNNNNEEEEEEEEEEEEEEEEEEENBB.",
    ".BBNNNNNNNNNNNNBBBBBBBBBBBBBBBBBBBBBBBB..",
    "..BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB...",
    "...BBBBBBBBBBBB.........................."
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
    paint(far);
    const lift = pulse(t, 6, 14, 18, 26);
    if (lift > 0.02) {
      paintRot(near, 29, 57, -lift * 0.14, 0, Math.round(-lift * 1.5));
    } else {
      paint(near);
    }
    const pos = 38 + ((t * 1.5) % 68);
    sheen(near, pos, 0.85, 2.2, { "C": "G", "F": "A" }, 0, Math.round(-lift * 1.5));
    if (t >= 28 && t < 38) spark(41, 33, Math.round(2 * pulse(t, 28, 32, 33, 38)), "A");
    return canvas;
  };
})();
return ironboots_16bit;
},
function(){
const wingedshoes_16bit = (() => {
  // 翼の靴　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#201729", "C": "#c3cde6", "D": "#8996ba", "E": "#5b668c",
    "F": "#e6ecf7", "G": "#ffc523", "H": "#fffbd0", "I": "#ad531d", "J": "#d97a12",
    "K": "#ffed76", "L": "#883b20"
  };

  const farWing = { x: 8, y: 15, rows: [
    "..BB.................",
    ".BBBB................",
    "BBCCBBB..............",
    ".BBDABBB.............",
    "..BBDAABB............",
    "...BBDAABB...........",
    "....BBDAABBB.........",
    "....BBBBCABBB........",
    "...BBEEBBFAABB.......",
    "..BBBBEEBCCAABB......",
    ".BBCCBBEEBDCAABB.....",
    "..BBDCBBEEBCFCABB....",
    "...BBDCCBBEECCCBBB...",
    "....BBBDDBBEECCCBBB..",
    ".....BBBBCCBEEFCCCBB.",
    "....BBEEEBDCFEECCDBB.",
    ".....BBBEEEECCCEGDBB.",
    "....BBCCBBBEEEEHGGBB.",
    ".....BBDCCCBBBGGGGGBB",
    "......BBBBDCCDBGGGBB.",
    ".......BBBBBBBCDGBB..",
    "..........BBBBBBBB...",
    "..............BBB...."
  ] };

  const farShoe = { x: 21, y: 20, rows: [
    "......BBBBBBBBB...................",
    "....BBBBBBBBBBBBB.................",
    "...BBBBBBBBBBBBBBB................",
    "..BBBBBBBBBBBBBBBBB...............",
    ".BBCBBBBBBBBBBBBBBB...............",
    ".BBGGBBBBBBBBBBBGGBB..............",
    ".BBIIGGGGGGGGGGGIIBB..............",
    ".BBCIIIIIIIIIIGGGGDBB.............",
    ".BBCCCCCCCICCCGHGGDBB.............",
    ".BBCCCCCCCCCCCGGGGDDBB............",
    ".BBCCCCCCCCCCDGGGGDEBBBB..........",
    ".BBCCCCCCCCCCDDDDDDDBBBBBBB.......",
    ".BBCCCCCCCCAADDDDGGDDCCDBBBBBB....",
    ".BBCCCCCCCCDDAAAAIIGGCCDDCDBBBB...",
    ".BBCCCCCCCDDDDDDDAAAIGGDDCDDCDBB..",
    "BBCCCCCCCDDDDDDDDDDDAAAAGCDDCDDBB.",
    ".BBDDDDCDDDDDDDDDDDDDCIIAAGDDDDBB.",
    ".BBCCCCDDDDDDDDDDDDDDDDDIIIGGDDDBB",
    ".BBCCCDDDDDDDDDDDDDDDDDDDDIIIGDEBB",
    "BBJKKKKKKKKKKKKKKKKKKKKKKKKKKKKEBB",
    "BBJJJJJJJJJJJJJJJJJJJJJJJJJJJJJEBB",
    "BBJLLLLLLLLLLLLLLLLLLLLLLLLLLLLBB.",
    ".BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB..",
    "..BBBBBBBBBBBBBBBBBBBBBBBBBBBBB..."
  ] };

  const nearShoe = { x: 30, y: 33, rows: [
    "......BBBBBBBBB...................",
    "....BBBBBBBBBBBBB.................",
    "...BBBBBBBBBBBBBBB................",
    "..BBBBBBBBBBBBBBBBB...............",
    ".BBABBBBBBBBBBBBBBB...............",
    ".BBGGBBBBBBBBBBBGGBB..............",
    ".BBIIGGGGGGGGGGGIIBB..............",
    ".BBFIIIIIIIIIIGGGGCBB.............",
    ".BBFFFFAFFIFFFGHGGCBB.............",
    ".BBFFFFFAFFFFFGGGGCCBB............",
    ".BBFFFFFFAFFFFGGGGDDBBBB..........",
    ".BBFFFFFFFAFFCCCCCCCBBBBBBB.......",
    ".BBFFFFFFFFAAFFFFGGCFFFFBBBBBB....",
    ".BBFFFFFFFFFCAAAAIIGGFFFFFFBBBB...",
    ".BBFFFAAAFFCCCCCCAAAIGGFFFFFFFBB..",
    "BBFFFFFFFCCCCCCCCCCFAAAAGFFFFCCBB.",
    ".BBCFFFFCCCCCCCCCCCCFFIIAAGFFCCBB.",
    ".BBFFFFCCCCCCCCCCCCCCCCCIIIGGCCCBB",
    ".BBFFFCCCCCCCCCCCCCCCCCCCCIIIGDDBB",
    "BBJKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBB",
    "BBJJJJJJJJJJJJJJJJJJJJJJJJJJJJJDBB",
    "BBJLLLLLLLLLLLLLLLLLLLLLLLLLLLLBB.",
    ".BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB..",
    "..BBBBBBBBBBBBBBBBBBBBBBBBBBBBB..."
  ] };

  const nearWing = { x: 17, y: 28, rows: [
    "..BB.................",
    ".BBBB................",
    "BBFFBBB..............",
    ".BBCABBB.............",
    "..BBCAABB............",
    "...BBCAABB...........",
    "....BBCAABBB.........",
    "....BBBBCABBB........",
    "...BBEEBBAAABB.......",
    "..BBBBEEBCFAABB......",
    ".BBFFBBEEBCFAABB.....",
    "..BBCFBBEEBCAFABB....",
    "...BBCCFBBEECFFBBB...",
    "....BBBCDBBEECFFBBB..",
    ".....BBBBFFBEEAFFFBB.",
    "....BBEEEBCCAEEFCDBB.",
    ".....BBBEEEECFCEGDBB.",
    "....BBFFBBBEEEEHGGBB.",
    ".....BBCCCFBBBGGGGGBB",
    "......BBBBCCCDBGGGBB.",
    ".......BBBBBBBFDGBB..",
    "..........BBBBBBBB...",
    "..............BBB...."
  ] };

  function dot(x, y, ch) {
    if (!ch || ch === ".") return;
    const c = palette[ch];
    if (!c) return;
    const px = Math.round(x), py = Math.round(y);
    if (px < 0 || px >= 72 || py < 0 || py >= 72) return;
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
      if (py < 0 || py >= 72) continue;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const px = ox + i;
        if (px < 0 || px >= 72) continue;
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
    const maxY = Math.min(71, Math.ceil(cy + r + oy));
    const minX = Math.max(0, Math.floor(cx - r + ox));
    const maxX = Math.min(71, Math.ceil(cx + r + ox));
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
    ctx.clearRect(0, 0, 72, 72);
    const t = ((frame % 36) + 36) % 36;
    const bob = Math.round(Math.sin(t * Math.PI / 18) * 1.8);
    const flap = Math.sin(t * Math.PI / 4.5) * 0.22;
    paintRot(farWing, 24, 33, flap, 0, bob);
    paint(farShoe, 0, bob);
    paint(nearShoe, 0, bob);
    paintRot(nearWing, 33, 46, -flap * 1.15, 0, bob);
    if (t % 18 < 8) spark(57, 41 + bob, Math.round(2 * pulse(t % 18, 0, 3, 4, 8)), "H");
    if ((t + 9) % 18 < 6) spark(14, 14 + bob, 1, "A");
    return canvas;
  };
})();
return wingedshoes_16bit;
},
function(){
const powerarmor_16bit = (() => {
  // パワードスーツ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#99f4ff", "C": "#e0ffff", "D": "#18a9c9", "E": "#389cf0",
    "F": "#201729", "G": "#e6ecf7", "H": "#2661bf", "I": "#c3cde6", "J": "#85daff",
    "K": "#8996ba", "L": "#d4f5ff", "M": "#35314e", "N": "#5b668c", "O": "#abc4e5",
    "P": "#1d3880", "Q": "#38dcf5", "R": "#121d4a"
  };

  const body = { x: 5, y: 10, rows: [
    "..........FFFFFFFFFF..........FFFFF.........FFFFFFFFFF..........",
    ".........FFFFFFFFFFFF......FFFFFFFFFFF.....FFFFFFFFFFFF.........",
    "........FFFFFFFFFFFFFF...FFFFFFFFFFFFFFF..FFFFFFFFFFFFFF........",
    ".......FFFFFFFFFFFFFFFF.FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.......",
    "......FFFFAGGGGGGGGGFFFFFFFFFFFFFFFFFFFFFFFFAGGGGGGGGGFFFF......",
    ".....FFFFHHHHHHHHHHIIFFFFFFFFFFFFFFFFFFFFFFFGHHHHHHHHHHFFFF.....",
    ".....FFFFHJJJJJJJJJKKFFFFFFFFFFFFFFFFFFFFFFFGHJJJJJJJJJHFFFF....",
    "....FFFFAHHHHHHHHHHKKFFLLLLFFFFFFFFFFFLLLLFFGHHHHHHHHHHHIFFFF...",
    "...FFFFGHHHHHHHHHHHKKFFEEEELLLFFFFFLLLLEEEFFGHHHHHHHHHHHIFFFF...",
    "...FFFFGHHHHHHHHHHHKKFFEEEEEEEEEEEEEEEEEEEFFGHHHHHHHHHHHHIFFFF..",
    "..FFFFAAHHHHHHHHHHHIIFFGGGGEEEEEEEEEEEEGGGFFGHHHHHHHHHHHHIIFFFF.",
    ".FFFFAAHHHHHHHHHHHHIIIFFGGGGGGGGGGGGGGGGGFFGAHHHHHHHHHHHHIIIFFFF",
    "FFFFGGGHHHHHHHHIIIIKKKFFGGGGGGGGGGGGGGGGGFFGGGGGGGHHHHHHHHKKFFFF",
    ".FFFFIGHHHHGGGIIIIIKKKFFAAAAAAMMMMMAAAAAAFFGGGGGGGGGIIHHHHKKFFFF",
    ".FFFFGGGGGGGGGIIIIIKKKFFNNNNMMMMOMMMMNNNNFFGGGGGGGGGIIIIIKKKFFFF",
    ".FFFFGGGGGGGGGIINNNNKKFFIIIMMOOOOOOOMMIIIFFGGNNNNGGGIIIIIKKKFFFF",
    ".FFFFGGGGGNNNNNNNIIKKKFFIIMMOOPPPPPOOMMIIFFGAAAANNNNNNNIIKKKFFFF",
    ".FFFFGGNNNNGGGIIIIIKKKFFIIMOOPQQQQQPOOMIFFGGGGGGGGGIIINNNNKKFFFF",
    ".FFFFGGGGGGGGIIIIKKKKKFFIMMOPQQQCQQQPOMMIFFIIIIGGGGIIIIIIKKKFFFF",
    ".FFFFGGGGGGGGIIIKKKKKFFIIMMOPQQACCQQPOMMIIFFIIIIGGGIIIIIIKKKFFFF",
    ".FFFFGGGGGGQQQQKKKKKFFIIIMOOPQCCCCCQPOOMIIIFFIIIIGQQQQIIIKKKFFFF",
    ".FFFFGGQQQQIIIKKKKKFFIIIIMMOPQQCCCQQPOMMIIIIFFIIIIGIIIQQQQKKFFFF",
    ".FFFFGGGGGIIIKKKKKFFKKKIIMMOPQQQCQQQPOMMIIKKKFFIIIIIIIKKKKKKFFFF",
    ".FFFFGGIPPPPIKKKKFFHKKKKKKMOOPQQQQQPOOMKKKKKKHFFIIIIPPPPKKKKFFFF",
    ".FFFFGIKPPPPKKKKFFKKHKKKKKMMOOPPPPPOOMMKKKKKHKKFFIIIPPPPKKKKFFFF",
    ".FFFFIKKKIKKKKKFFKKKKHKKKKKMMOOOOOOOMMKKKKKHKKKKFFIIKKKKKKKFFFF.",
    "..FFFFFFFKKKKKFFFFKKKKHKKKKKMMMMOMMMMKKKKKHKKKKFFFFKKKKFFFFFFF..",
    "...FFFFFFFFFFFFFFFFKKKKKKKKKKKMMMMMKKKKKKKKKKKFFFFFFFFFFFFFFF...",
    "....FFFFFFFFFFFF.FFPKKKKKKKKKKKKKKKKKKKKKKKKKFF..FFFFFFFFFFF....",
    ".....FFFFFFFFFF..FFPRKKNNNNNNNNNNNNNNNNNNNKKRFF...FFFFFFFFF.....",
    ".........FFFFF...FFPPHKKKKKKKKKKKKKKKKKKKKKHPFF....FFFF.........",
    ".................FFPPPPNNKKKKKKKKKKKKKKKNNPPPFF.................",
    ".................FFPPPPPNNNKKKKKKKKKKKNNNPPPPFF.................",
    ".................FFPRRRRRRRRRRRRRRRRRRRRRRRRRFF.................",
    ".................FFPPHHHHHHHHHHHHHHHHHHHHHHHPFF.................",
    "..............FFFFFPPPPPPPPPPPPPPPPPPPPPPPPPPFFFFFF.............",
    ".............FFFFFFPPPPPPPPPPPPPPPPPPPPPPPPPPFFFFFFF............",
    "............FFFFFFFFRRRRRRRRRRRRRRRRRRRRRRRRFFFFFFFFF...........",
    "...........FFFGGGGGIFHHHHHHHHHHHHHHHHHHHHHHFGGGGGGIFFF..........",
    "...........FFFGGGGIKFPPPPPPPPPPPPPPPPPPPPPPPFGAGGIKFFF..........",
    "..........FFFGGAGGIKFKKKKKKKKKKKKKKKKKKKKKKKFGGAGIIFFF..........",
    "..........FFFGGGGIIKFKKKKKKHHHHHHHHHHKKKKKKKFGGGGIIIFFF.........",
    "..........FFFGGAGIIKFKKKKKKHHHHHHHHHHKKKKKKKFGGGGIIKFFF.........",
    ".........FFFGGAAIIIKFKKKKKKHHLLLLLLHHKKKKKKKFGGGGIIIFFF.........",
    ".........FFFGGGGIIIKFKKKKKKHHEEEEEEHHKKKKKKKFGGGIIIIIFFF........",
    ".........FFFGIIIIIIKFKKKKKKHHEEEEEEHHKKKKKKKFGGGIKIKKFFF........",
    "........FFFGKKIIIIKKFKKKKKKHHEEEEEEHHKKKKKKKFGIIKKKKKFFF........",
    ".........FFFFFFIKKKKFKKKKKKHHHHHHHHHHKKKKKKKFIKKKFFFFFF.........",
    "..........FFFFFFFFFFKKKKKKKHHHHHHHHHHKKKKKKKKFFFFFFFFF..........",
    "...........FFFFKKKKKKKKKKKKKKKKFFFKKKKKKKKKKKKKKKFFFF...........",
    "..............FFFFFKKKKKKKKKKKFFFFFKKKKKKKKKKFFFFF..............",
    "...............FFFFFFFFKKKKKKFF...FFKKKKKFFFFFFFF...............",
    "...................FFFFFFFFFFF.....FFFFFFFFFF...................",
    ".......................FFFFFF.......FFFFF......................."
  ] };

  const whiteMask = { x: 9, y: 14, rows: [
    ".......IIIIIIIII.........................IIIIIIIII......",
    "...............II.......................I...............",
    "........................................I...............",
    "........................................I...........I...",
    "...I....................................I...........I...",
    "...I....................................I............I..",
    "...............II..IIII............III..I............II.",
    "...............III..IIIIIIIIIIIIIIIII..I.............III",
    "III........IIII.....IIIIIIIIIIIIIIIII..IIIIIII..........",
    ".II....IIIIIIII........................IIIIIIIIIII......",
    ".IIIIIIIIIIIIII........................IIIIIIIIIIIIII...",
    ".IIIIIIIIIII........III...........III..II....IIIIIIII...",
    ".IIIII.......II.....II.............II..I...........II...",
    ".II....IIIIIIII.....II.............I..IIIIIIIIIIII......",
    ".IIIIIIIIIIII.......I...............I..IIIIIIIIIIIIII...",
    ".IIIIIIIIIII.......II...............II..IIIIIIIIIIIII...",
    ".IIIIII...........III...............III..IIIII....III...",
    ".II....III.......IIII...............IIII..IIIIIIII......",
    ".IIIIIIII..........II...............II.....IIIIIII......",
    ".III....I...................................IIII........",
    ".II..........................................III........",
    ".I...I........................................II........",
    "........................................................",
    "........................................................",
    "........................................................",
    "........................................................",
    "........................................................",
    "........................................................",
    "........................................................",
    "........................................................",
    "........................................................",
    "........................................................",
    "........................................................",
    "........................................................",
    "..........IIIIII........................IIIIIII.........",
    "..........IIIII..........................I.III..........",
    ".........II.III..........................II.III.........",
    ".........IIIIII..........................IIIIIII........",
    ".........II.III..........................IIIIII.........",
    "........II..III..........................IIIIIII........",
    "........IIIIIII..........................IIIIIIII.......",
    "........IIIIIII..........................IIII.I.........",
    ".......I..IIII...........................III............",
    "...........I.............................I.............."
  ] };

  function dot(x, y, ch) {
    if (!ch || ch === ".") return;
    const c = palette[ch];
    if (!c) return;
    const px = Math.round(x), py = Math.round(y);
    if (px < 0 || px >= 74 || py < 0 || py >= 74) return;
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
      if (py < 0 || py >= 74) continue;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const px = ox + i;
        if (px < 0 || px >= 74) continue;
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
    const maxY = Math.min(73, Math.ceil(cy + r + oy));
    const minX = Math.max(0, Math.floor(cx - r + ox));
    const maxX = Math.min(73, Math.ceil(cx + r + ox));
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
    ctx.clearRect(0, 0, 74, 74);
    const t = ((frame % 48) + 48) % 48;
    paint(body);
    const pos = 30 + ((t * 1.9) % 88);
    sheen(whiteMask, pos, 0.65, 2.6, { "I": "A" });
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);
    const outer = glow > 0.5 ? "Q" : "E";
    const mid = glow > 0.35 ? "B" : "D";
    const inner = glow > 0.65 ? "A" : "C";
    for (let j = -4; j <= 4; j++) {
      for (let i = -4; i <= 4; i++) {
        const d2 = i * i + j * j;
        if (d2 <= 16) dot(37 + i, 30 + j, d2 <= 4 ? inner : (d2 <= 9 ? mid : outer));
      }
    }
    if (glow > 0.85) spark(37, 30, 3, "C", "A");
    return canvas;
  };
})();
return powerarmor_16bit;
},
function(){
const jetpack_16bit = (() => {
  // ジェットパック　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#e0ffff", "C": "#201729", "D": "#ffc7c2", "E": "#ff7f7d",
    "F": "#f33743", "G": "#bd1734", "H": "#241c38", "I": "#7a1536", "J": "#3b2e59",
    "K": "#4d0f24", "L": "#35314e", "M": "#daeefe", "N": "#505478", "O": "#abc4e5",
    "P": "#788eb7", "Q": "#38dcf5", "R": "#141021", "S": "#121d4a", "T": "#389cf0"
  };

  const body = { x: 7, y: 8, rows: [
    "....................CCCCC..............................",
    "..................CCCCCCCCC............................",
    ".................CCCCCCCCCCC.........CCCCCCC...........",
    "................CCCCCCCCCCCCC......CCCCCCCCCCC.........",
    "..............CCCCCCDDDDECCCCC....CCCCCCCCCCCCC........",
    "............CCCCCCDDDDDEEEECCCC..CCCCCCCCCCCCCCC.......",
    "...........CCCCCCDDDDDEEEEFFCCCCCCCCCDDDDDEECCCCC......",
    "..........CCCCCCDDDDEEEEFFFFGCCCCCCDDDDDDEEEEFCCCC.....",
    ".........CCCCCCDDDDEEEEFFFFGGGCCCCDDDDDEEEEEFFFCCCC....",
    "........CCCCHCCDDDEEEEFFFFGGGGCCCDDDDDEEEEFFFFFGCCCC...",
    ".......CCCCHHCCDDEEEFFFFGGGGIICCDDDDDEEEEFFFFGGGGCCCC..",
    "......CCCCHHJCCEEEEFFFFGGGGIIICCDDDEEEEEFFFFGGGGICCCC..",
    ".....CCCCHHJJCCEEEFFFFGGGGIIIICCDDEEEEFFFFFGGGGIICCCC..",
    "....CCCCHHJJHCCAEFFFFGGGIIIIKLCCEEEEEFFFFGGGGGIIICCCC..",
    "....CCCCHHJHHCCAAFAGGGGIIIIKLLCCEEEFFFFFGGGGIIIIICCCC..",
    "...CCCCHHJHHCCCAAMAGGGIIIIKNLLCCAEFFFFGGGGGIIIIKNCCCC..",
    "..CCCCHHJJHHCCCAAMAMGIIIINNNLLCCAAFAFGGGGIIIIIKNNCCCC..",
    "..CCCCHHJHHCCCCAAMAMOOPPPNNNLLCCAAAAGGGGIIIIKKNNNCCCCC.",
    "..CCCCHHJHHCCCCAAMAMOOPPPNNNLLCCAAAAMGIIIIIKPPNNNCCCCC.",
    ".CCCCHHJJHHCCCCAAMAMOOPPPNNNLLCCAAAAMMMOOOPPPPNNNCCCCC.",
    ".CCCCHHJHHCCCCCAAMAMOOPPPNNNLLCCAAAAMMMOOOPPPPNNNCCCCCC",
    "CCCCPPPPPHCCCCCDDEAEFFFGGGIIIKCCAAAAMMMOOOPPPPNNNCCCCCC",
    "CCCCPMPPPHCCCCCDDEAEFFFGGGIIIKCCAAAAMMMOOOPPPPNNNCCCCCC",
    "CCCCPPPPPHCCCCCDDEAEFFFGGGIIIKCCDDDAEEFFFGGGGIIIKCCCCCC",
    "CCCCPPPPPHCCCCCDDEAEFFFGGGIIIKCCDDDAEEFFFGGGGIIIKCCCCCC",
    ".CCCCHHJHHCCCCCDDEAEFFFGGGIIIKCCDDDAEEFFFGGGGIIIKCCCCCC",
    ".CCCCHHJJHHCCCCDDEAEFFFGGGIIIKCCDDDAEEFFFGGGGIIIKCCCCCC",
    "..CCCCHHJHHCCCCAAMAMOOPPPNNPPPPPPPDAEEFFFGGGGIIIKCCCCCC",
    "..CCCCHHJHHCCCCAAMAMOOPPPNPNNNNNNNPAEEFFFGGGGIIIKCCCCCC",
    "..CCCCHHJJHHCCCAAMAMOOPPPNPNNNQQNNPAMMMOOOPPPPNNNCCCCCC",
    "...CCCCHHJHHCCCAAMAMOOPPPNPNNQBQQNPAMMMOOOPPPPNNNCCCCC.",
    "....CCCCHHJHHCCAAMAMOOPPPNPNNQQQQNPAMMMOOOPPPPNNNCCCCC.",
    "....CCCCHHJJHCCAAMAMOOPPPNPNNNQQNNPAMMMOOOPPPPNNNCCCCC.",
    ".....CCCCHHJJCCLOOOOOOOOOOOPPPPPPPAAMMMOOOPPPPNNNCCCC..",
    "......CCCCHHJCCLLLLLLLLLLLLLLLCCAAAAMMMOOOPPPPNNNCCCC..",
    ".......CCCCHHCCLLLLLLLLLLLLLLLCCLOOOOOOOOOOOOOOOOCCCC..",
    "........CCCCHHCCHHHHHHHHHHHHHCCCLLLLLLLLLLLLLLLLLCCCC..",
    ".........CCCCHCCHHHHHHHHHHHHHCCCLLLLLLLLLLLLLLLLLCCCC..",
    "..........CCCCCPPHHHHHHHHHHHHHCCCHHHHHHHHHHHHHHHCCCC...",
    "...........CCCCPHHHHHHHHHHHHHHCCCHHHHHHHHHHHHHHHCCCC...",
    "...........CCCCPHHHHHHHHHHHHHHCCPPHHHHHHHHHHHHHHHCCCC..",
    "...........CCCCPHHHHHHHHHHHHHHCCPHHHHHHHHHHHHHHHHCCCC..",
    "..........CCCCHPHHHHHHHHHHHHHHCCPHHHHHHHHHHHHHHHHCCCC..",
    "...........CCCCRRRRRRRRRRRRRRRCCPHHHHHHHHHHHHHHHHCCCC..",
    "............CCCCCCCCCCCCCCCCCCCHPHHHHHHHHHHHHHHHHHCCCC.",
    ".............CCCCCCCCCCCCCCCCCCCRRRRRRRRRRRRRRRRRRCCCC.",
    "..............CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC..",
    "...............CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC...",
    "...............................CCCCCCCCCCCCCCCCCCCC....",
    "................................CCCCCCCCCCCCCCCCCC....."
  ] };

  const flA = { x: 23, y: 50, rows: [
    ".SSSSSSSSSSS.",
    "STTQBBBBBQTTS",
    "STTQQBBBQQTS.",
    ".STTQBBBQTTS.",
    ".STTQQBQQTS..",
    "..STQQBQQTS..",
    "..STTQQQTS...",
    "...STQQQTS...",
    "...STTQTS....",
    "....STQTS....",
    "....STTS.....",
    ".....STS.....",
    "......S......"
  ] };

  const flB = { x: 24, y: 50, rows: [
    ".SSSSSSSSS.",
    "STQQBBBQQTS",
    ".STQBBBQTS.",
    ".STTQBQTTS.",
    "..STQBQTS..",
    "...STQTS...",
    "...STQTS...",
    "....STS....",
    ".....S....."
  ] };

  const frA = { x: 40, y: 52, rows: [
    ".SSSSSSSSSSSSS.",
    "STTQQBBBBBQQTTS",
    ".STQQBBBBBQQTS.",
    ".STTQQBBBQQTTS.",
    "..STQQBBBQQTS..",
    "..STTQQBQQTTS..",
    "...STQQBQQTS...",
    "...STTQQQTTS...",
    "....STTQTTS....",
    "....STTQTTS....",
    ".....STTTS.....",
    ".....STTTS.....",
    "......STS......",
    ".......S......."
  ] };

  const frB = { x: 41, y: 52, rows: [
    ".SSSSSSSSSSS.",
    "STTQBBBBBQTTS",
    ".STQQBBBQQTS.",
    "..STQQBQQTS..",
    "..STTQBQTTS..",
    "...STQQQTS...",
    "....STQTS....",
    "....STTTS....",
    ".....STS.....",
    "......S......"
  ] };

  function dot(x, y, ch) {
    if (!ch || ch === ".") return;
    const c = palette[ch];
    if (!c) return;
    const px = Math.round(x), py = Math.round(y);
    if (px < 0 || px >= 74 || py < 0 || py >= 74) return;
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
      if (py < 0 || py >= 74) continue;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const px = ox + i;
        if (px < 0 || px >= 74) continue;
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
    const maxY = Math.min(73, Math.ceil(cy + r + oy));
    const minX = Math.max(0, Math.floor(cx - r + ox));
    const maxX = Math.min(73, Math.ceil(cx + r + ox));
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
    ctx.clearRect(0, 0, 74, 74);
    const t = ((frame % 36) + 36) % 36;
    const dy = Math.round(Math.sin(t * Math.PI / 6) * 0.9 + Math.sin(t * Math.PI / 18) * 0.8);
    const leftTall = (t % 6) < 3;
    const rightTall = ((t + 2) % 6) < 3;
    paint(leftTall ? flA : flB, 0, dy);
    paint(rightTall ? frA : frB, 0, dy);
    paint(body, 0, dy);
    return canvas;
  };
})();
return jetpack_16bit;
},
function(){
const leathergloves_16bit = (() => {
  // 弓手の革手袋　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#201729", "C": "#5c2a1e", "D": "#e08e4a", "E": "#8a4224",
    "F": "#b86230", "G": "#ffca82", "H": "#361a19", "I": "#fffbd0", "J": "#ffed76",
    "K": "#ffc523", "L": "#f79f2a"
  };

  const far = { x: 8, y: 14, rows: [
    "...........BBBBB..........................",
    "....BBBBBBBBBBBBB.........................",
    "...BBBBBBBBCDCCCBBBBBBBBBBBBBBBBBB........",
    "..BBEEEEEEECDCCCBBBBBBBBBBBBBBBBBBBBB.....",
    ".BBEFEEEEEECDCCCEEEEEEEEEEEEEEEEFFBBBBBB..",
    ".BBEEFEEEEECDCCCEGGGGGGGGGGEHEEEEEEFFBBBB.",
    "BBEEEFEEEEECDCCCEEEEEEEEEEEEHECCCCEEEEBFBB",
    "BBEEEEFEEEIJKKKKKEEEEEEEEEEEHEECCCCCCBBBBB",
    "BBEEEEEFEEKKKKKKKEEEHLLHLLHLHHLLFCCCCBBBBB",
    "BBEEEEEEFEKKCCCKKEEEEEEEEEEEHECEEEFFCCBCBB",
    "BBEEEEEEEFKKCCCKKEEEEEEEEEEEHCCCCEEEEFFBB.",
    "BBEEEEEEEEKKCCCKKEEEEEEEEEEEHCCCCCCCCBBEBB",
    "BBEEEEEEECKKKKKKKCCCCCCCCCCCHCCCCCCCCBBCBB",
    "BBEEEEEECCKKKKKKKCCCHHHHHHHHHHHEEFFCCBBBB.",
    "BBCEEECCCCCCDCCCCCCCCCCCCCCCHCEEEEEEFFBB..",
    ".BBCEECCCCCCDCCCCCCCCCFFFCCCHCCCCCCEBBEBB.",
    ".BBCECCCCCCCDCCCCCCCCEEEEECCHCCCCCCCBBBBB.",
    "..BBCCCCCCCCDCCCCCCCCCCCEEECHCCCCCCCBBCBB.",
    "..BBCCCCCCCCDCCCCCCCCCCCCEEEHCCCCBBBBBBB..",
    "...BBBBBBBBBBBBBBBBBBBCCCCEEEBBBBBBBBBB...",
    "....BBBBBBBBBBBBBBBBBBBCCCCEEEBBB.........",
    "......................BBCCCCEEEBB.........",
    ".......................BBBCCCBBBBB........",
    "........................BBBCCBBBCBB.......",
    "..........................BBCBBBBB........",
    "...........................BBBCBB.........",
    "............................BBBB..........",
    "..............................B..........."
  ] };

  const nearA = { x: 18, y: 29, rows: [
    "...........BBBBB..........................",
    "....BBBBBBBBBBBBB.........................",
    "...BBBBBBBBCDCCCBBBBBBBBBBBBBBBBBB........",
    "..BBDDDDDDDCDCCCBBBBBBBBBBBBBBBBBBBBB.....",
    ".BBDDDDDDDDCDCCCDDDDDDDDDDDDDDDDGGBBBBBB..",
    ".BBDDDDDDDDCDCCCDGGGGGGGGGGDHDDDDDDDGBBBB.",
    "BBDDDDDDDDDCDCCCDDDDDDDDDDDDHDFFFFFDDDBDBB",
    "BBDDDDGDDDIJKKKKKDDDDDDDDDDDHDDEEEEFFBBBBB",
    "BBDDDDDGDDKKKKKKKDDDHLLHLLHLHHLLCCCEEBBBBB",
    "BBDDDDDDGDKKCCCKKDDDDDDDDDDDHFEDDDDGCCBCBB",
    "BBDDDDDDDGKKCCCKKDDDDDDDDDDDHFFFFFFDDDGBB.",
    "BBDDDDDDDFKKCCCKKFFFFFFFFFFFHFEEEEFFFBBDBB",
    "BBDDDDDDFEKKKKKKKEEEEEEEEEEEHEFCCCEEEBBEBB",
    "BBDDDDDFEEKKKKKKKEEEHHHHHHHHHHHDDDGCCBBBB.",
    "BBFFFFFEEEECDCCCEEEEEEEEEEEEHEFFFFDDDGBB..",
    ".BBFFFEEEEECDCCCEEEEEEDDDEEEHEEEEFFFBBDBB.",
    ".BBFFFEEEEECDCCCEEEEEDDDDDEEHEECCEEEBBBBB.",
    "..BBFECCCCCCDCCCCCCCCFFFFDDCHCCCCCCCBBEBB.",
    "..BBECCCCCCCDCCCCCCCCEEFFFDDHCCCCBBBBBBB..",
    "...BBBBBBBBBBBBBBBBBBBEEFFFDDBBBBBBBBBB...",
    "....BBBBBBBBBBBBBBBBBBBEEEFFDDBBB.........",
    "......................BBEEEFFDDBB.........",
    ".......................BBBEEFBBBBB........",
    "........................BBBEEBBBFBB.......",
    "..........................BBEBBBBB........",
    "...........................BBBCBB.........",
    "............................BBBB..........",
    "..............................B..........."
  ] };

  const nearB = { x: 18, y: 29, rows: [
    "...........BBBBB............................",
    "....BBBBBBBBBBBBB......................B....",
    "...BBBBBBBBCDCCCBBBBBBBBBBBBBBBBBBBBBBBBB...",
    "..BBDDDDDDDCDCCCBBBBBBBBBBBBBBBBBBBBBBBGBB..",
    ".BBDDDDDDDDCDCCCDDDDDDDDDDDDDDDDGGGGGGBBBBB.",
    ".BBDDDDDDDDCDCCCDGGGGGGGGGGDHDDDDDDDDDBBBFBB",
    "BBDDDDDDDDDCDCCCDDDDDDDDDDDDHDFFFFFFFFBBBBB.",
    "BBDDDDGDDDIJKKKKKDDDDDDDDDDDHDDEEEEEEECCBB..",
    "BBDDDDDGDDKKKKKKKDDDHLLHLLHLHHLLCCCEEBBBBB..",
    "BBDDDDDDGDKKCCCKKDDDDDDDDDDDHFEDDDDGCCBCBB..",
    "BBDDDDDDDGKKCCCKKDDDDDDDDDDDHFFFFFFDDDGBB...",
    "BBDDDDDDDFKKCCCKKFFFFFFFFFFFHFEEEEFFFBBDBB..",
    "BBDDDDDDFEKKKKKKKEEEEEEEEEEEHEFCCCEEEBBEBB..",
    "BBDDDDDFEEKKKKKKKEEEHHHHHHHHHHHDDDGCCBBBB...",
    "BBFFFFFEEEECDCCCEEEEEEEEEEEEHEFFFFDDDGBB....",
    ".BBFFFEEEEECDCCCEEEEEEDDDEEEHEEEEFFFBBDBB...",
    ".BBFFFEEEEECDCCCEEEEEDDDDDEEHEECCEEEBBBBB...",
    "..BBFECCCCCCDCCCCCCCCFFFFDDCHCCCCCCCBBEBB...",
    "..BBECCCCCCCDCCCCCCCCEEFFFDDHCCCCBBBBBBB....",
    "...BBBBBBBBBBBBBBBBBBBEEFFFDDBBBBBBBBBB.....",
    "....BBBBBBBBBBBBBBBBBBBEEEFFDDBBB...........",
    "......................BBEEEFFDDBB...........",
    ".......................BBBEEFFDDBB..........",
    "........................BBBEEFFFDBB.........",
    "..........................BBEEFBBFBB........",
    "...........................BBEEBBFBB........",
    "............................BBBEEBB.........",
    ".............................BBBBB..........",
    "...............................BB..........."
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
    paint(far);
    const twitch = pulse(t, 14, 20, 24, 30) > 0.4;
    paint(twitch ? nearB : nearA);
    if (t >= 26 && t < 38) spark(31, 37, Math.round(2 * pulse(t, 26, 31, 32, 38)), "I", "A");
    if (t >= 6 && t < 16) spark(21, 22, 1, "J");
    return canvas;
  };
})();
return leathergloves_16bit;
},
function(){
const redcape_16bit = (() => {
  // 勇者のマント　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#201729", "C": "#bd1734", "D": "#ff7f7d", "E": "#7a1536",
    "F": "#ffc523", "G": "#f33743", "H": "#ffed76", "I": "#fffbd0", "J": "#ad531d",
    "K": "#f79f2a", "L": "#883b20", "M": "#4d0f24"
  };

  const cape = { x: 7, y: 11, rows: [
    ".............BBBBBBBBBBBBBBBBB.........................",
    ".........BBBBBBBBBBBBBBBBBBBBBBBBB.....................",
    "......BBBBBBBCCCCCCCCCCCCCCCCCBBBBBB...................",
    ".....BBBBCCCCDDDDDDDDDDDDDDDDCCCCCBBB..................",
    "....BBCCCDDDDDCCCCCCCCCCCCCCDDDDDCCCBB.................",
    "...BBCDDDDCCCCCCCCCCCCCCCCCCCCCCCDDCCBB................",
    "..BBCDDCCCBBBCCCEEEEEEEEEECCBBBCCCCCCCBB...............",
    ".BBCCCCCBBFFFBBEECCGGGGGGCBBFFFBBCCCCBB................",
    "..BBCCCCBFFHFFBEECCGGGGGGGBFFHFFBECCGBB................",
    "...BBCCBFFIHHFFBEECCGGGGGBFFIHHFFBCCGGBB...............",
    "...BBEEBFHHHHHFBEECCCGGGGBFHHHHHFBCCGGGBB..............",
    "...BBEEBFFHHHFFBEEECCGGGGBFFHHHFFBECCGGBB..............",
    "...BBEEGBFFHFJBKEEEECCGGGKBFFHFJBDDCCCGGBB.............",
    "...BBEEGBBFFFBBLKKKKKKKKKLBBFFFBBEDECCCGGBB............",
    "..BBEEECGGBBBGCDLLLLLLLLLLDGBBBEEEEDECCGGBB............",
    "..BBEEECCGGGGGCDEEEEMECCGGGDGCCEEEEDDCCCGGBB...........",
    "..BBEEECCGGGGGGCDEEEMEECCGGDGCCEEEMEDDCCCGGBB..........",
    "..BBEEEECCGGGGGCDEEEEMECCCGDDCCCEEMMEDECCCGBB..........",
    "..BBEEEECCCGGGGGDCEEEMEECCGGDGCCEEEMMEDECCCCBB.........",
    ".BBEEEEEECCGGGGGDCEEEMEEECCGDGCCEEEMMMDDCCCCCBB........",
    ".BBEEEEEEECCGGGGDCEEEMEEECCCGDCCCEEMMMEDDCCCCBB........",
    ".BBEEEEEEECCCGGGDCCEEMMEEECCCDGCCEEEMMMEDECCCCBB.......",
    ".BBEEEEEEEECCGGGDCCEEMMMEEECCDGCCCEEMMMMEDCCCCCBB......",
    "BBEEEEEEEEEECCGGDCCCEMMMMEECCCDCCCEEMMMMMDDCCCCBB......",
    ".BBEECEEEEEECCCGDGCCEEMMMMEECCDCCCCEEMMMMEDECCCCBB.....",
    ".BBEECEEEMEEECCCDGCCCEMMMMEEECDCCCCEEMMMMMEDCCCCBB.....",
    ".BBEECCEEMMEEECCDGCCCEMMMMMEECDDCCCEEEMMMMMDDCCCCBB....",
    ".BBEECCEEEMMEEEDDCGCCCMEMMMMEECDCCCCEEMMMMMEDDCCCBB....",
    ".BBEECCCEEMMMEEDCCCCCCMEMMMMEEEDCCCCEEMMMMMMEDDCCCBB...",
    ".BBEEGCCEEMMMEEDCCCCCCMEMMMMMEEDCCCCEEEMMMMMMEDCCCBB...",
    ".BBEEGCCEEEMMMEDECCCCCMEEMMMMMEDCCCCCEEMMMMMMEDDCCCBB..",
    ".BBEEGCCCEEMMMMDECCCCCMEEMMMMMMDDCCCCEEEMMMMMMEDDCCHBB.",
    ".BBEECCCCEEMMMMDEECCCCMCEEMMMMMEDECCCEEEMMMMMMMEDHHFFBB",
    ".BBEECCCCCEEMMMDEEECCCMCEEMMMMMMDECCCCEEEMMMMMMEHHFFBB.",
    ".BBEECCCCCEEMMDMMEECCCMCEEEMMMMHHEECCCEEEMMMMMHHFFFLBB.",
    ".BBEECCCCCCEEMDMMMEECMMCCEEMMHFFHHHHCCEEEMMHHHFFFLLBB..",
    ".BBEECCCHHHHHMDMMMEEEMCCCEEHHHFFFFFHHHCEEHHHFFFFLLEBB..",
    ".BBEHHHHFFFFHHHHMMMEEMCCCCHHFFFLLFFFFFHHHFFFFFLLEEEBB..",
    ".BBFFFFFFFFFFFFHHHMMEMCCHHFFFLLMLLLLFFFFFFFLLLLEEEEBB..",
    ".BBEFFFFLLLLLFFFFHHHHMHHHFFLLLEEEEMLLLFFFLLLMEEEEEEBB..",
    ".BBELLLLCCCCLLLLFFFFHHHFFFLLEEEEEEEEEELLLEEEEEEEEEEBB..",
    ".BBEEMEEEEEEEEELLLFFFFFFLLEEEEEEEEEEEEEEEEEEEEEEEEEBB..",
    ".BBEEEEEEEEBBBBBMLLLLFLLLEEEEEEEEEEEEEEEEEEEEEEBBBBB...",
    "..BBBBBBBBBBBBBBBBBMLLLBBBBEEEEEEEEEEEEEEEEBBBBBBBB....",
    "...BBBBBBBB.....BBBBBBBBBBBBBBBEEEEEEEEBBBBBBBB........",
    "...................BBBB....BBBBBBBBBBBBBBBB............",
    "...............................BBBBBBBB................"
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
    const rows = cape.rows;
    const h = rows.length;
    const ph = t * Math.PI / 24;
    for (let j = 0; j < h; j++) {
      const row = rows[j];
      const py = cape.y + j;
      const k = Math.max(0, (j - 12) / (h - 12));
      const dx = Math.round(k * k * Math.sin(ph - k * 2.2) * 3.6);
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c !== ".") dot(cape.x + i + dx, py, c);
      }
    }
    if (t >= 4 && t < 16) spark(18, 21, Math.round(2.5 * pulse(t, 4, 9, 10, 16)), "I", "A");
    if (t >= 20 && t < 32) spark(36, 21, Math.round(2.5 * pulse(t, 20, 25, 26, 32)), "I", "A");
    return canvas;
  };
})();
return redcape_16bit;
}
]);
