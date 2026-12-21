window.pixelBatch("2591-16bit",[
function(){
const goldtiara_16bit = (() => {
  // 黄金のティアラ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#e0ffff", "C": "#fffbd0", "D": "#201729", "E": "#e6ecf7",
    "F": "#ffc523", "G": "#d97a12", "H": "#ffed76", "I": "#18a9c9", "J": "#99f4ff",
    "K": "#883b20", "L": "#c3cde6", "M": "#5b668c", "N": "#38dcf5", "O": "#0f7291",
    "P": "#f79f2a", "Q": "#ad531d"
  };

  const tiara = { x: 7, y: 13, rows: [
    "..........................DDD..........................",
    ".........................DDDDD.........................",
    "........................DDEEEDD........................",
    ".......................DDEAEEEDD.......................",
    ".......................DDEEEEEDD.......................",
    ".......................DDEEEEEDD.......................",
    "........................DDEEEDD........................",
    "........................DDFDGDD........................",
    ".......................DDFFDGGDD.......................",
    "......................DDDCCCCCCDD......................",
    ".....................DDCCFDDDGCCDD.....................",
    "....................DDCCFDDFDDGCCDD....................",
    "....................DDCFDDHHFDDGCDD....................",
    "....................DDFFDHHDDFDGGDD....................",
    "...................DDFFDHHDDDDFDGGDDD..................",
    ".................DDDFFDHHDDIDDFFDDGDDDD......D.........",
    ".........D.....DDDDFFDDHDDJIIDDFFDDGGDDDD..DDDDD.......",
    ".......DDDDD..DDDFFDDDHDDJJIIIDDFDDDGGGDDDDDDKDDD......",
    "......DDDKDDDDDKKLKKDHHDJJJIIIIDDFDKKLKKGDDKLLLKDD.....",
    ".....DDKLLLKDDKLLLLLKHDDJJJIIIIDDFKLLLLLKGGLALLLDD.....",
    ".....DDLALLLCCKLALLLKDDJJABIIIIIDDKLALLLKDKLLLLLKDD....",
    "....DDKLLLLLKDLLLLLLLDJJJBJIIIIIIDLLLLLLLDDLLLMLDD.....",
    ".....DDLLLMLDDKLLLMLKJJJJJJIIIIIIIKLLLMLKDDKLLLKDD.....",
    ".....DDKLLLKDDKLLLLLNNNNNNNOOOOOOOKLLLLLKDDDDKGDD......",
    "......DDCKDDDDDKKLKKDNNNNNNOOOOOOODKKLKKDDPPDDDGDD.....",
    ".....DDCCDDHHHDDDHDDDDNNNNNOOOOOODDDDFDDPPPPPPDGGDD....",
    "....DDFCDHHDDHHHHHDKKKKNNNNOOOOOKKKKKFFPPDDDDPPDGDD....",
    "....DDCCHHDDDDKHHKKKDDDDNNNOOOODDDDDDDPKKKKKDDPDGGDDD..",
    "..DDDFCDHDKKKKDHHHDDDDDDNNNOOOODDDDDDPFFDDDKKKKPDGDDDD.",
    ".DDDDFDHKKKDDDDHDHHDD..DDNNOOODD..DDPPDFDDDDDDDKFFFFFDD",
    "DDFFFFFKDDDDDDDDDDHDDDDDDDNOODDDDDDDPDDDDDDDFFFFFFFFFDD",
    "DDFFFFFFFFFFFFDDDDDDDDDDDDDODDDDDDDDDFFFFFFFFFFFFQQQFDD",
    "DDFQQQFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFQQQQQFDDD.",
    ".DDDFQQQQQQQQFFFFFFFFFFFFFFFFFFFFFFFFFQQQQQQQQFDDDDDD..",
    "..DDDDDDDDDFQQQQQQQQQQQQQQQQQQQQQQQQQQQFDDDDDDDDDDD....",
    "....DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD........",
    "...........DDDDDDDDDDDDDDDDDDDDDDDDDDDDD..............."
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
    paintRot(tiara, 34, 42, ang);
    const pts = [[16, 33], [34, 34], [52, 32], [34, 17]];
    pts.forEach(([sx, sy], i) => {
      const k = (t - i * 10 + 48) % 48;
      if (k < 10) spark(sx, sy, Math.round(2.5 * pulse(k, 0, 4, 5, 10)), i === 1 ? "B" : "A");
    });
    return canvas;
  };
})();
return goldtiara_16bit;
},
function(){
const royalcrown_16bit = (() => {
  // 宝石の王冠　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#ffc7c2", "C": "#d4f5ff", "D": "#fffbd0", "E": "#201729",
    "F": "#ffc523", "G": "#d97a12", "H": "#ffed76", "I": "#f79f2a", "J": "#ff7f7d",
    "K": "#f33743", "L": "#bd1734", "M": "#7a1536", "N": "#883b20", "O": "#85daff",
    "P": "#389cf0", "Q": "#ad531d", "R": "#2661bf", "S": "#1d3880", "T": "#e6ecf7",
    "U": "#241c38", "V": "#c3cde6", "W": "#8996ba"
  };

  const crown = { x: 6, y: 5, rows: [
    ".............................EE...........................",
    "............................EEEE..........................",
    "..........................EEEFFEEE........................",
    ".........................EEEEDFEEEE.......................",
    "........................EEFDFFFFFFEE......................",
    "........................EEFFFFFFFFEE......................",
    ".........................EEEEFFEEEE.......................",
    "..........................EEFFFFFEE.......................",
    ".........................EEFFFFFFFEE......................",
    ".....................EEEEEEFFDFFFFEEEEEE..................",
    "...................EEEEEEFFFFFFFFFGGEEEEEE................",
    ".................EEEEFFFFFHFFFFFFFGGGGGGEEEE..............",
    "...............EEEEFFFHHHHFFFFFFFFGIIIIGGGEEE.............",
    "..............EEEFFFHHHFFFFHFFFFFIGGGGIIIGGGEE............",
    ".............EEFFAAAFFFFFFHFFJKKGGIGGGGGAAAGGEE...........",
    "............EEFFHAAAFBBFFHHFKKKKKGIIGGJGAAAIGGEE..........",
    "...........EEBFHHAAABBBAAAFFKKKKKGGAAAJJAAAIIGGEE.........",
    "..........EEBFFHFFBBJJJAAAFKKKKKKJGAAAGKKKGGIIGGEE........",
    ".........EEBFFHFFJJJJJFAAAKKKKKKKJJAAAGKKKKGGIIGEE........",
    "........EEBFFHFFJJJJJJFHFFKKKKKKKKKGGIGKKKKKGGIGGEE.......",
    "........EEBFAAAJJJJJJFFHFJKKKKKLLKKKGIGGKKKKKAAAGGEE......",
    "........EEFFAAAJJJJJJFHHFJKKLLLLLKKKGIIGKKKKLAAAIGEE......",
    ".......EEJFHAAAJJJJJJFHFFKLLLLLLLKKKGGIGKLLLLAAAIGGEE.....",
    ".......EEFFHFJJJJJJJJFHFKKLLLLLLLKKKKGIGLLLLLLLGIIGEE.....",
    ".......EEFHFFJJJJJJKFFHFKKLLLLLLLKKKLGIGGLLLLLLGGIGEE.....",
    "......EEFFHFJJJJKKKKFHFFKKLLLLLLLLLLLGGIGLLLLLLLGIGGEE....",
    "......EEFHHFJKKKKKKKFHFKKKLLLLLLMLLLLLGIGLLLLLLMGIIGEE....",
    "......EEFHFFKKKKKKKKFHFKKKLLLMMMMLLLLLGIGLLLLMMMGGIGEE....",
    "......EEFHFKKKKKKKKKFHFKKLLMMMMMMLLLLLGIGLMMMMMMMGIGEE....",
    ".....EEFFHFKKKKKKKKFFHFLLLMMMMMMMLLLLLGIGGMMMMMMMGIGGEE...",
    ".....EEFHHFKKKKKKKKFHHFLLLMMMMMMMLLLLMGIIGMMMMMMEGIIGEE...",
    ".....EEFHFFEKKKKKLLFHFFLLLMMMMMMMLMMMMGGIGMMMMMEEGGIGEE...",
    ".....EEDHHHHHHHHHHHHHFFFFFFFFFFFFFFIIIIIIIIIIIIIIGGGGEE...",
    "....EEHDDDDDDDDDDDDDDDDDDDDDDDNDDDDDDDDDDDDDDDDDDDDDGEE...",
    "....EEHHHHHNNNHHFFFFNNNFFFFFNBBBNIIIIINNNIIIGGNNNGGGGEE...",
    "....EEHHHHNCCCNFFFFCCCBNFFFNBBBBJNIIINBCCCGGGNCCCNGGGEE...",
    "....EEHHHNCCOOONFFCCCOOJNINBBBJJJKNINBCCCOOGNCCOOONGGEE...",
    "....EEHHHNCAOPPNFFCAOOPKNINBJAJJKKNINBCAOOPGNCAOPPNQQEE...",
    "....EEFFFOOOPPRRFCOOPPPRLIBJJJKKKKLGJCOOPPPROOOPPRRQQEE...",
    "....EEFFFNPPPRRNFFOPPRRLNINJJKKKLLNGNKOPPRRGNPPPRRNQQEE...",
    "....EEFFFNPRRRSNIIPPRRSMNINKKKLLLLNGNKPPRRSQNPRRRSNQQEE...",
    "....EEFFFFNRSSNIIIIRRSMNIIGNKLLLMNGGGNLRRSQQQNRSSNQQQEE...",
    "....EEFFFFINNNIIIIIINNNIGGGGNLMMNGGGGQNNNQQQQQNNNQQNNEE...",
    "...EEAAAIIAAIIAAAIIAAGGAAAGGAANGAAAQQAAQQAAAQQAAQNAAAEE...",
    "..EEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEE..",
    ".EEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAATEE.",
    "EEAAAATAAAAAAAATAAAAAAAATAAAAAAAATAAAAAAAATAAAAAAAATTTTTEE",
    "EEAATTTAATTAATTTUATTAATTTAATTAUTTTAATTAATTTAUTTAATTTTTTVEE",
    "EETTTTTTTTTTTTTUTTTTTTTTTTTTTUTTTTTTTTTTTTTUTTTTTTTTTVVVEE",
    ".EETTTVTTTVVTTTVTTTVVTTTVTTTVVTTTVTTTVVTTTVTTTVVTTTVVVVEE.",
    "..EEVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVEE..",
    "...EEVVWEEVWEEVVWEEVWEEVVWEEVWEEVVWEEVWEEVVWEEVWEEVVWEE...",
    "....EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE....",
    ".....EEE..EE..EEE..EE..EEE..EE..EEE..EE..EEE..EE..EEE....."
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
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 1.5);
    paint(crown, 0, dy);
    // Alternating ruby & sapphire sparkles
    const k = t % 24;
    if (k < 10) {
      const r = Math.round(2.5 * pulse(k, 0, 4, 5, 10));
      spark(36, 42 + dy, r, "A");
    } else if (k >= 12 && k < 22) {
      const r = Math.round(2 * pulse(k, 12, 16, 17, 22));
      spark(26, 42 + dy, r, "C");
      spark(46, 42 + dy, r, "C");
    }
    if (t >= 34 && t < 44) spark(36, 8 + dy, Math.round(2 * pulse(t, 34, 38, 39, 44)), "D");
    return canvas;
  };
})();
return royalcrown_16bit;
},
function(){
const pearlearring_16bit = (() => {
  // 真珠のイヤリング　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#ffe0eb", "C": "#e0ffff", "D": "#201729", "E": "#fffbd0",
    "F": "#ffed76", "G": "#ffc523", "H": "#f79f2a", "I": "#d97a12", "J": "#ad531d",
    "K": "#e6ecf7", "L": "#e8e5ef", "M": "#c3bfd6", "N": "#8a86a8"
  };

  const hoop = { x: 24, y: 8, rows: [
    ".......DDDDDDD.......",
    "......DDDDDDDDD......",
    "....DDDEEEEFFFDDD....",
    "...DDDEEEEFFFFFDDD...",
    "..DDAEEEEFFFFFGGGDD..",
    ".DDEEEEEFFDFFGGGGDD..",
    ".DDEEEEFDDDDDGGGGHDD.",
    ".DDEEEFDDD.DDDGGHHDD.",
    "DDEEEFDD.....DDHHHHDD",
    "DDEEFFDD.....DDHHHHDD",
    "DDEFFDD.......DDHHIDD",
    "DDFFFDD.......DDIIIDD",
    "DDFFFFDD.....DDIIIIDD",
    "DDFFFGDD.....DDIIIIDD",
    ".DDFGGGDDD.DDDIIIIDD.",
    ".DDGGGGHDDDDDIIIIJDD.",
    "..DDGGHHHHDIIIIIJDD..",
    "..DDGHHHHHIIIIIJJDD..",
    "...DDDHHHIIIIIJDDD...",
    "....DDDHIIIIIJDDD....",
    "......DDDDDDDDD......",
    ".......DDDDDDD......."
  ] };

  const pearl = { x: 19, y: 22, rows: [
    ".............DDDD..............",
    "............DDDDDD.............",
    "...........DDGGGGDD............",
    "..........DDDGGGGDDDD..........",
    "........DDDDDEEFFFDDDDD........",
    ".......DDDEEEFFFFFGGGDDD.......",
    "......DDEEEFFFFFGGGGHHHDD......",
    ".....DDEEFFFFFGGGGHHHHHIDD.....",
    ".....DDFFFFFGGGGHHHHHIIIDD.....",
    ".....DDFFFGKKKKKKLLLIIIIDD.....",
    "......DDGKKKKKKKLLLLLLJDD......",
    ".....DDKKKKKKKKLLLLLLLLLDD.....",
    "....DDKKKKKKKKLLLLLLLLLMMDD....",
    "...DDKKKKKKKKALLLLLLLLMMMMDD...",
    "..DDKKKKKKKALLLLLLLLLMMMMMMDD..",
    "..DDKKKKAAAAALLLLLLLMMMMMMMDD..",
    ".DDKKKKKAAAAAALLLLLMMMMMMMMMDD.",
    ".DDKKKKAAAAAAALLLLMMMMMMMMMNDD.",
    "DDKKKKKAAAAAALLLLMMMMMMMMMNNNDD",
    "DDKKKKLLAAAAALLLMMMMMMMMMNNNNDD",
    "DDKKKLLLLALLLLLMMMMMMMMMNNNNNDD",
    "DDKKLLLLLLLLLLMMMMMMMMMNNNNNNDD",
    "DDKLLLLLLLLLLMMMMMMMMMNNNNNNNDD",
    "DDLLLLLLLLLLMMMMMMMMMNNNNNNNNDD",
    "DDLLLLLLLLLMMMMMMMMBNNNNNNNNNDD",
    "DDLLLLLLLLMMMMMMMBBBBBNNNNNNNDD",
    "DDLLLLLLLMMMMMMMMBBBBBNNNNNNNDD",
    ".DDLLLLLMMMMMMMMBBBBBBBNNNNNDD.",
    ".DDLLLMMMMMMMMMMNBBBBBNNNNNNDD.",
    "..DDLMMMMMMMMMMNNBBBBBMNNNNDD..",
    "..DDMMMMMMMMMMNNNMMBMMNNNNNDD..",
    "...DDMMMMMMMMNNNNMMMMNNNNNDD...",
    "....DDMMMMMMNNNNNMMMNNNNNDD....",
    ".....DDMMMMNNNNNNMMNNNNNDD.....",
    "......DDDMNNNNNNNMNNNNDDD......",
    ".......DDDDNNNNNNNNNDDDD.......",
    ".........DDDDDDDDDDDDD.........",
    "...........DDDDDDDDD..........."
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
    paint(hoop);
    const ang = Math.sin(t * Math.PI / 24) * 0.11;
    paintRot(pearl, 34, 25, ang);
    // Soft moving pearlescent luster dot drifting on the round pearl surface
    const lx = 31 - Math.sin(ang) * 19 + Math.sin(t * Math.PI / 24) * 2.5;
    const ly = 39 + Math.cos(ang) * 19 - 19;
    dot(lx, ly, "A");
    dot(lx + 1, ly, "C");
    if (t >= 8 && t < 20) spark(29, 39, Math.round(2.5 * pulse(t, 8, 13, 14, 20)), "A");
    return canvas;
  };
})();
return pearlearring_16bit;
},
function(){
const crystalbrooch_16bit = (() => {
  // 水晶のブローチ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#e0ffff", "C": "#201729", "D": "#daeefe", "E": "#abc4e5",
    "F": "#788eb7", "G": "#505478", "H": "#35314e", "I": "#99f4ff", "J": "#18a9c9",
    "K": "#38dcf5", "L": "#0f7291", "M": "#0a435c"
  };

  const brooch = { x: 9, y: 5, rows: [
    "........................CCC........................",
    "......................CCCCCCC......................",
    ".....................CCCAAACCC.....................",
    "....................CCAAADDDECC....................",
    "....................CCAADDDEECC....................",
    ".............CCCCC.CCADDAEEEFFCC.CCCCC.............",
    "............CCCCCCCCCDDDEEEFFFCCCCCCCCC............",
    "...........CCAADDDCCCDAAAAAAAGCCCAADDECC...........",
    "...........CCADDEEFAAAAAAAAAADDDAADDEECC...........",
    "...........CCDDEEAAAAAAAAAAADDDDDDEEFFCC...........",
    "...........CCEEFAAAAAAAAAAADDDDDDDDFFGCC...........",
    "...........CCEAAAAAAAHHHHHHHHHDDDDDDDGCC...........",
    "...........CCAAAAAAHHHHBBBBBHHHHDDDDEECC...........",
    ".......CCCCCAAAAAAHHBBBBBBBBBBIHHDDEEEECCCCC.......",
    "......CCCCCCAAAAHHHBBBBBBBBBBIIIHHHEEEECCCCCC......",
    ".....CCAADCAAAAHHBBBBBBBBBBBIIIIIIHHEEEECAADCC.....",
    "....CCADDEAAAAADDBBBBBBBBBBIIIIIIIDDEEEEEDDEECC....",
    "...CCADDEEAAAAHDDBBBBBBBBBIIIIIIIIDDHEEEEDEEFFCC...",
    "...CCDDEEAAAAHHDDBBBBBBBBIIIIIIIIIDDHHEEEFEFFGCC...",
    "....CCEFFAAAAHBBBBBBBBBBIIIIIIIIIJJJJHEEFFFGGCC....",
    "....CCFFAAAAHHBBBBBBBBBBBBBBBBBBIJJJJHHEFFFGHCC....",
    ".....CCCAAAAHBBBBAAAAAAAIIIIIIIIJJJJJJHFFFFCCC.....",
    "......CCAAAHHBBAAABIAAAAIIIIIIIIJJJJJJHHFFFCC......",
    "....CCCAAAAHHBAABBBIAAAAKKKKKIIIJJJJJJHHFFFFCCC....",
    "...CCCCAAAAHBABBBBBIAAAKKKKKKKIIJJJJJLLHFFFFCCCC...",
    "..CCAAAAAAAHBBBBBBIIIAAKKKKKKKIIIJJJLLLHFFFFAADCC..",
    ".CCAADDAAAHHBBBBBIIIIAKKKKKKKKIIIJJLLLLHHFFFDDDECC.",
    "CCAADDDAAAHHBBBBBIIIIAKKKKKKKKIIIJLLLLLHHFFFDDEEECC",
    "CCADDAEAADHHBBBBIIIIIKKKKKKKKKIIILLLLLLHHFFGAEEFFCC",
    "CCDDEEEADDHHBBBIIIIIIKKKKKKKKKIIILLLLLLHHFGGEEFFFCC",
    "CCDEEEFADDHHBBIIIIIIIKKKKKKKKKIIILLLLLLHHGGGEFFFGCC",
    "CCEEFFFDDDHHBIIIIIIIIKKKKKKKKKIIILLLLLLHHGGGFFGGGCC",
    ".CCFFFGDDDHHIIIIIIIIIKKKKKKKKKIIILLLLLLHHGGGFGGGCC.",
    "..CCGGGDDDDHIIIIIIIIIKKKKKKKKKIIILLLLLLHGGGGGGHCC..",
    "...CCCCDDDDHIIIIIIIIIKKKKKKKKKIILLLLLLMHGGGGCCCC...",
    "....CCCDDDDHHIIIIIIIIIIIIIIIIIIILLLLLMHHGGGGCCC....",
    "......CCDDDHHIIIIIIIIIIIIIIIIIIILLLLMMHHGGGCC......",
    ".....CCCDDDDHIIIIIKIIIIIIIIIIIIILLLMMMHGGGGCCC.....",
    "....CCAADDDEHHIIIKJJIIIIIKKKKKKLLLMMMHHGGGGDECC....",
    "....CCADDDEEEHIIKKJJJJJLLLLLLLLLLMMMMHGGGGDEECC....",
    "...CCADDEEEEEHHDDJJJJJLLLLLLLLLLMMDDHHGGGGEEFFCC...",
    "...CCDEEEFEEEEHDDJJJJLLLLLLLLLLMMMDDHGGGGEFFGGCC...",
    "....CCEFFGEEEEEDDJJJLLLLLLLLLLMMMMDDGGGGGFFGGCC....",
    ".....CCFGGCEEEEHHJJLLLLLLLLLLLMMMMHHGGGGCFGGCC.....",
    "......CCCCCCEEEEHHHLLLLLLLLLLMMMHHHGGGGCCCCCC......",
    ".......CCCCCEEEEFFHHLLLLLLLLMMMHHGGGGGHCCCCC.......",
    "...........CCEEFFFFHHHHLLLLMHHHHGGGGGHCC...........",
    "...........CCAFFFFFFFHHHHHHHHHGGGGGGHECC...........",
    "...........CCDDEFFFFFFFFGGGGGGGGGGGEEFCC...........",
    "...........CCDEEFFFFFFFGGGGGGGGGGGEEFFCC...........",
    "...........CCEEFFGGFFFGGGGGGGGGGEEFFGGCC...........",
    "...........CCFFGGGCCCAGGGGGGGFCCCFFGGHCC...........",
    "............CCCCCCCCCDDEEEFFFGCCCCCCCCC............",
    ".............CCCCC.CCDEEEFFFGGCC.CCCCC.............",
    "....................CCEFFFGGGCC....................",
    "....................CCFFFGGGHCC....................",
    ".....................CCCGGGCCC.....................",
    "......................CCCCCCC......................",
    "........................CCC........................"
  ] };

  const mask = { x: 14, y: 11, rows: [
    "................FFFFFFFFF................",
    ".............FFFFFFFFFFFFFFF.............",
    "............FFFFFFFFFFFFFFFFF............",
    "..........FFFFFFFFFFFFFFFFFFFFF..........",
    ".........FFFFFFFFFFFFFFFFFFFFFFF.........",
    "........FFFFFFFFFFFFFFFFFFFFFFFFF........",
    ".......FFFFFFFFFFFFFFFFFFFFFFFFFFF.......",
    "......FFFFFFFFFFFFFFFFFFFFFFFFFFFFF......",
    ".....FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.....",
    "....FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF....",
    "....FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF....",
    "...FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF...",
    "...FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF...",
    "..FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF..",
    "..FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF..",
    "..FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF..",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    "..FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF..",
    "..FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF..",
    "..FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF..",
    "...FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF...",
    "...FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF...",
    "....FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF....",
    "....FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF....",
    ".....FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.....",
    "......FFFFFFFFFFFFFFFFFFFFFFFFFFFFF......",
    ".......FFFFFFFFFFFFFFFFFFFFFFFFFFF.......",
    "........FFFFFFFFFFFFFFFFFFFFFFFFF........",
    ".........FFFFFFFFFFFFFFFFFFFFFFF.........",
    "..........FFFFFFFFFFFFFFFFFFFFF..........",
    "............FFFFFFFFFFFFFFFFF............",
    ".............FFFFFFFFFFFFFFF.............",
    "................FFFFFFFFF................"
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
    paint(brooch);
    const pos = 18 + ((t * 1.9) % 76);
    sheen(mask, pos, 0.72, 2.5, { "F": "B" });
    sheen(mask, pos, 0.72, 1.0, { "F": "A" });
    if (t >= 12 && t < 26) spark(34, 11, Math.round(3.5 * pulse(t, 12, 18, 19, 26)), "A");
    return canvas;
  };
})();
return crystalbrooch_16bit;
},
function(){
const arcanewatch_16bit = (() => {
  // 懐中時計型魔具　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#e0ffff", "C": "#99f4ff", "D": "#38dcf5", "E": "#ffed76",
    "F": "#fffbd0", "G": "#ffc523", "H": "#201729", "I": "#d68846", "J": "#a85a2d",
    "K": "#f79f2a", "L": "#7a3b22", "M": "#d97a12", "N": "#4f2419", "O": "#ad531d",
    "P": "#f5be76", "Q": "#161730", "R": "#22284f", "S": "#18a9c9", "T": "#389cf0"
  };

  const watch = { x: 15, y: 6, rows: [
    "...............HHHHHHHHHHHHH...............",
    ".............HHHHHHHHHHHHHHHHH.............",
    "...........HHHHFFFFEEEEEEEEEHHHH...........",
    ".........HHHHFFFFEEEEEEEEEGGGGHHHH.........",
    "........HHHFFFFEEEEIIIIIGGGGGGGGHHH........",
    ".......HHFFFFFEIIIFFFFFFFJJJGGGKKKHH.......",
    "......HHFFFFEFFFFFFIIJJJFFFFFJKKKKKHH......",
    ".....HHFFFFFFFIIIIIJJJJJJJJJJJJLKKKKHH.....",
    ".....HHFEFFIIIIIIJJJJJJJJJJJJLLLLKKMHH.....",
    "....HHFEEEIIIIIJJJJJJJJJJJJLLLLLLMMMMHH....",
    "....HHEEEIIIIJJJJJJJJJJJJLLLLLLLLLMMMHH....",
    "....HHEEEIIJJJJJJJJJJJJLLLLLLLLLLLMMMHH....",
    "....HHEEEJJJJJJJJJJJJLLLLLLLLLLLLNMMMHH....",
    "....HHEEGGJJJJJJJJLLLLLLLLLLLLLNNMMOOHH....",
    ".....HHGGGJJJJJJLLLLLLLLLLLLLNNNNOOOHH.....",
    ".....HHGGGGJJJLLLLLLLLLLLLNNNNNNOOOOHH.....",
    "......HHGGGGKLLLLLLLLLLLNNNNNNOOOOOHH......",
    ".......HHGKKKKKLLLLLLLNNNNNNOOOOOOHH.......",
    "........HHHKKKKKKJJJJJJJJMOOOOOOHHH........",
    ".........HHHHKKMMJEPPPPPEOOOOOHHHH.........",
    "...........HHHHPPPPPPPPPPPPPHHHH...........",
    "..........HHHPPPPFFFFFEEEEPIIIHHH..........",
    "........HHHPPPFFFFFFFEEEEEEEEIIIHHH........",
    ".......HHHPPFFFFFFFFEEEEEEEEEEGIIHHH.......",
    "......HHPPPFFFFFFFQQQQQQQEEEEGGGIIIHH......",
    ".....HHPPPFFFFFQQQRRRERRRQQQGGGGGIIIHH.....",
    ".....HHPPFFFFQQRRRRRRRRRRRRRQQGGGGIJHH.....",
    "....HHPPFFFFQQRCRDDDDSDDDDRCRQQGGGGJJHH....",
    "...HHPPFFFFQRRRDDRRRRSRRRRDDRRRQGGKKJJHH...",
    "...HHPFFFFQRRRDRRRRRSRSRRRRRDDRRQKKKKJHH...",
    "..HHPPFFFQQRRDRRRRRSSRSSRRRRRDRRQQKKKJJHH..",
    "..HHPFFFFQRRDRRRRRTSTTTSTRRRRRDRRQKKKKJHH..",
    ".HHPPFFFQRCDRRRRRTSSRRRSSTRRRRDDCRQKKKJJHH.",
    ".HHPPFFFQRRDSSSSSSSSSSSSSSSSSSSDRRQKKMJJHH.",
    ".HHPFFFEQRDRSSRTRSRRRRRRRSRTRSSRDRQKMMMLHH.",
    ".HHPFFEQRRDRRSTTRSRRRRRRRSRRTSRRDRRQMMMLHH.",
    "HHPPFEEQRRDRRRSRSRRRRRRRRRSRSRRRDRRQMMMLLHH",
    "HHPPEEEQRRDRRRSSSRRRRRRRRRSSSRRRDRRQMMMLLHH",
    "HHPPEEEQERDRRRTSRRRRRRRRRRRSTRRRDREQMMMLLHH",
    "HHPPEEEQRRDRRRSSSRRRRRRRRRSSSRRRDRRQMMMLLHH",
    "HHPPEEEQRRDRRRSRSRRRRRRRRRSRSRRRDRRQMMMLLHH",
    ".HHIEEEQRRDRRSTTRSRRRRRRRSRTTSRRDRRQMMOLHH.",
    ".HHIEEEEQRDRSSRTRSRRRRRRRSRTRSSRDRQMMOOLHH.",
    ".HHIIEEGQRRDSSSSSSSSSSSSSSSSSSSDRRQMOOLLHH.",
    ".HHIIEGGQRCDRRRRRTSSRRRSSTTRRRRDCRQOOOLLHH.",
    "..HHIGGGGQRRDRRRRRTSTTTSTRRRRRDRRQOOOOLHH..",
    "..HHIIGGGQQRRDRRRRRSSRSSRRRRRDDRQQOOOLNHH..",
    "...HHIGGGGQRRRDDRRRRSRSRRRRRDRRRQOOOONHH...",
    "...HHIIGGGGQRRRDDRRRRSRRRRDDRRRQOOOONNHH...",
    "....HHIJGKKKQQRCRDDDDSDDDDRCRQQOOOONNHH....",
    ".....HHJJKKKKQQRRRRRRRRRRRRRQQOOOONNHH.....",
    ".....HHJJJKKKKKQQQRRRERRRQQQOOOOONNNHH.....",
    "......HHJJJKKKKKMMQQQQQQQOOOOOOONNNHH......",
    ".......HHHJJKKMMMMMMMMMMOOOOOOONNHHH.......",
    "........HHHJJJMMMMMMMMMOOOOOONNNHHH........",
    "..........HHHLLLLMMMMMOOOOLNNNHHH..........",
    "...........HHHHLLLLLLLLLLLNNHHHH...........",
    ".............HHHHHHLLLLLHHHHHH.............",
    "...............HHHHHHHHHHHHH...............",
    "...................HHHHH..................."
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
    const t = ((frame % 48) + 48) % 48;
    paint(watch);
    // Pulsing blue magic circle highlights
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);
    const rc = glow > 0.55 ? "B" : "D";
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      dot(36 + Math.cos(a) * 11.4, 44 + Math.sin(a) * 11.4, (i + Math.floor(t / 4)) % 3 === 0 ? "A" : rc);
    }
    // Smoothly rotating thin gold minute & hour hands
    const mAng = -Math.PI / 2 + t * (Math.PI * 2 / 48);
    const hAng = -Math.PI / 6 + t * (Math.PI * 2 / 48) * 0.25;
    for (let s = 1; s <= 10; s++) dot(36 + Math.cos(mAng) * s, 44 + Math.sin(mAng) * s, s > 7 ? "F" : "E");
    for (let s = 1; s <= 6; s++) dot(36 + Math.cos(hAng) * s, 44 + Math.sin(hAng) * s, "G");
    dot(36, 44, "A"); dot(35, 44, "F"); dot(37, 44, "F");
    return canvas;
  };
})();
return arcanewatch_16bit;
},
function(){
const guildbadge_16bit = (() => {
  // 冒険者バッジ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#d4f5ff", "C": "#201729", "D": "#fffbd0", "E": "#ffed76",
    "F": "#ffc523", "G": "#f79f2a", "H": "#d97a12", "I": "#f33743", "J": "#85daff",
    "K": "#389cf0", "L": "#2661bf", "M": "#ffc7c2", "N": "#1d3880", "O": "#ad531d",
    "P": "#abc4e5", "Q": "#505478", "R": "#883b20", "S": "#7a3b22", "T": "#121d4a"
  };

  const badge = { x: 12, y: 10, rows: [
    "..CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC..",
    ".CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC.",
    "CCDEEEEEEEEEEEEFFFFFFFFFFFFGGGGGGGGGGGHHHHCC",
    "CCEDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCC",
    "CCEEEEEEEEEEEFFFFFFFFFCFFGGGGGGGGGGGGHHHHHCC",
    "CCEEEEEEEEEEFFFFFFFFFCICGGGGGGGGGGGGHHHHHHCC",
    "CCEEEEJJJJJJJJKKKKKKKCICKKKKLLLLLLLLLLHHHHCC",
    "CCEEEEJJJJJJJJJJJJJJCIIICJJJJJJJJJJJJJHHHHCC",
    "CCEEEEJJJJJJKKKKCCCCCIIICCCCCLLLLLLLLLHHHHCC",
    "CCEEEEJJJJJKKKKCIIIIIMAIIIIIICLLLLLLLLHHHHCC",
    "CCEEEEJJJJKKKKKKCIIIIIIIIIIICLLLLLLLLLHHHHCC",
    "CCEEEEJJJKKKKKKKKCCIIIIIIICCLLLLLLLLLNHHHHCC",
    "CCEEEEJJJKKKKKKKKKKCIIIIICLLLLLLLLLLNNHHHHCC",
    "CCEEEFJJKKKKKKKKKKCIIIIIIICLLLLLLLLLNNHHHOCC",
    "CCEEEFJKCCCKKKKKKKCIIICIIICLLLLLLLCCCNHHOOCC",
    "CCEEFFKCAPPCCKKKKKCIICLCIICLLLLLCCPPACHHOOCC",
    "CCEFFFKCPAPPPCKKKKKCCLLLCCLLLLLCPPPAPCHOOOCC",
    "CCFFFFKCPPQAPPCKKKLLLLLLLLLLLLCPPAQPPCOOOOCC",
    "CCFFFFKKCPPQQPPCKKLLLLLLLLLLLCPPAQPPCNOOOOCC",
    "CCFFFFKKKCPPQQPPCCLLLLLLLLLCCPPQQPPCNNOOOOCC",
    "CCFFFFKKKKCPPQQPPPCLLLLLLLCPPPQQPPCNNNOOOOCC",
    "CCFFFFKKKKKCCPQQAPPCLLLLLCPPAQQPCCNNNNOOOOCC",
    "CCFFFFKKKKKKKCPQQAPPCLLLCPPAQQPCNNNNNNOOOOCC",
    "CCFFFFKKKKKKKLCPPQQPPCCCPPAQPPCNNNNNNNOOOOCC",
    "CCFFFFFKKKKKKLLCPPQQPCPPPQQPPCNNNNNNNNOOOOCC",
    ".CCFFFFKKKKKLLLLCPPQCPPAQQPPCNNNNNNNNOOOOOCC",
    ".CCFFFFGKKKLLLLLLCPCPPAQQPPCNNNNNNNNNOOOOCC.",
    "..CCFFGGKKLLLLLLLLCPPAQQPCCNNNNNNNNNOOOOOCC.",
    "..CCFGGGGLCLLLLLLCPPAQQPCPPCNNNNNNCNOOOOCC..",
    "...CCGGGGCFCLLLCCPPAQQPCQAPPCCNNNCFCOOOOCC..",
    "...CCGGGGGCFCCCPPPAQPPCPPQAPPPCCCFCOOOOCC...",
    "....CCGGGGLCFFPPAQQPCCNCCPQQAPPFFCOOOORCC...",
    "....CCGGGGGLCFFAQQPCNNNNNCPQQAFFCNOOORCC....",
    ".....CCGGGGCPPSFQPCNNNNNNNCPQFSPPCOORRCC....",
    ".....CCGGGGCPSQFFCNNNNNNNNNCFFQSPCOORCC.....",
    "......CCGCGCSQPCCFCNNNNNNNCFCCPQSCOCRCC.....",
    "......CCCFCSCCCLNCFCNNNNNCFCNNCCCSCFCCC.....",
    ".....CCCFFFCHHHLNNCNNNNNNNCNNTOOOCFFFCCC....",
    "....CCCFFFFFCHHHNNNNNNNNNNNNNOOOCFFFFFCCC...",
    ".....CCCFFFCHHHHHNNNNNNNNNNOOOORRCFFFCCC....",
    "......CCCFCCHHHHHHHNNNNNNNOOOOORRCCFCCC.....",
    ".......CCCCCCHHHHHOONNNNNOOOOORRCCCCCC......",
    "........CCC.CCCHHOOOONNNOOOOORCCC.CCC.......",
    ".........C...CCCOOOOOOOOOOOORCCC...C........",
    "...............CCOOOOOOOOOORCC..............",
    "................CCCOOOOOOOCCC...............",
    ".................CCCOOOOOCCC................",
    "...................CCOOOCC..................",
    "....................CCCCC...................",
    ".....................CCC...................."
  ] };

  const mask = { x: 14, y: 12, rows: [
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".........KKKKKKKKKKKKKKKKKKKKKKK........",
    "..........KKKKKKKKKKKKKKKKKKKKK.........",
    "...........KKKKKKKKKKKKKKKKKKK..........",
    ".............KKKKKKKKKKKKKKK............",
    "..............KKKKKKKKKKKKK.............",
    "...............KKKKKKKKKKK..............",
    ".................KKKKKKK................",
    "..................KKKKK.................",
    "...................KKK.................."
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
    const ang = Math.sin(t * Math.PI / 24) * 0.06;
    paintRot(badge, 34, 34, ang);
    if (Math.abs(ang) < 0.03) {
      const pos = 18 + ((t * 1.9) % 76);
      sheen(mask, pos, 0.72, 2.4, { "K": "A" });
    }
    if (t >= 18 && t < 30) spark(34, 19, Math.round(2 * pulse(t, 18, 23, 24, 30)), "A");
    return canvas;
  };
})();
return guildbadge_16bit;
},
function(){
const goldbracelet_16bit = (() => {
  // 黄金の腕輪　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#fffbd0", "C": "#201729", "D": "#d97a12", "E": "#ad531d",
    "F": "#f79f2a", "G": "#883b20", "H": "#ffc523", "I": "#ffed76", "J": "#f33743",
    "K": "#ffc7c2", "L": "#4d0f24"
  };

  const cuff = { x: 10, y: 16, rows: [
    "........................CCCCCCCCCCC.................",
    "....................CCCCCCCCCCCCCCCCCCC.............",
    "..................CCCCCCDDDDDDDDDEECCCCCC...........",
    "................CCCCFFDDDDDDDDDDDEEEEEECCC..........",
    "..............CCCCFFFFDDDDDDDDDDDEEEEEEEECC.........",
    "............CCCCFFFFFDDDDDDDDDDDDEEEEEEEEECC........",
    "...........CCCFFFFFFFDDDDDDDDDDDDEEEEEEEEEECC.......",
    ".........CCCFFFFFFFFFDDDDDDDDDDDDEEEEEEEEEEECC......",
    "........CCCFFFFFFFFFFDDDDDCCCCCCCCEEEEEEEEEEGCC.....",
    ".......CCFFFFFFFFFFFFDCCCCCCBBBBBBBBBEEEEEEEGGCC....",
    "......CCHFFFFFFFFFFFCCBBBBBBCCCCCCCCBBBBBEEEDHCC....",
    ".....CCHHFFFFFFFFFBBBBCCCCCCCCCCCCCCCCCEEBBDFFCC....",
    "....CCHHFFFFFFFBBBCCCCCCCCCC........CCCCFEEFHDGCC...",
    "....CCHHFFFFBBBCCCCCCC................CCEEDFFEGCC...",
    "...CCHHHFFBBBCCCCC....................CCEEFHDGGCC...",
    "..CCHHHHBBBFCCC.......................CCEDHFEGEFCC..",
    "..CCHHHBBFFCC.........................CCEFHDGEFFCC..",
    ".CCHHBBHFFCC.......................CCCCCDHFEGDFFCC..",
    ".CCHBBHFFFCC....................CCCCCCEDFHDGEFFDGCC.",
    ".CCHHHHFFCC..................CCCCCCHFEEFHFEGDFFEGCC.",
    "CCHHHHHFFCC................CCCCCEDHHDEDHHDGEFFEGGDCC",
    "CCHHHHHFFCC.............CCCCCIFEDHHFEEFHFEEDFDGGDFCC",
    "CCHHHHHFFCC..........CCCCCCFIHDEFHHDEDHFDGEFFEGEFFCC",
    "CCHHHHFFBCC.......CCCCCCFDFHIFEDHHFEEFHFEEDHDGGDFDCC",
    "CCHHHHBBICC.....CCCCCHIHDGGGHDEFHHDEDHFEGDFFEGEFFCC.",
    ".CCHHBBBHFCC.CCCCCFDHIIGGIIIGGDHHFEDFHDEEFHDGGDFDCC.",
    ".CCHIBBHFHBCCCCCBHDFIIGGIIJIIGGHFEEFHFEEDFFEGEFFECC.",
    ".CCHBBIHFIBICFHBIFDHIIGIJJJJJIGHDEDHHDEEFHDGEDFDGCC.",
    "..CCBBHFHBBHFHIBHDFIIGIIJAKJJIIGEEFHFEEDHFEGDFFECC..",
    "..CCBIFHIBIFFIBIFDHIIGIJJJJJJJIGEDHHDEEFHDGEFFDGCC..",
    "...CCHFIBBHFHBBHDFIIHGIIJJJLJIIGEFHFEEDHFEGDFFECC...",
    "...CCFHBBIFFIBIFFHBIFDGIJJJJJIGEDHHDEDFHDGEFFECC....",
    "...CCFIBBHFHBBHDHIIFDFGGIIJIIGGDFHFEEFHFEGDFDCC.....",
    "....CCBBIFFIBIFFIBHDDHIGGIIIGGEFHHDEDHFDGEFFECC.....",
    "....CCBBHFHBIFFHIIFDFIIFDGGGFEDHHFEEFHDEEDFDCC......",
    "....CCBIFHBBHFFIBHDDHIHDDHIHDEFHHDEDHFEGEFCCC.......",
    ".....CCHFIBIFFHBIFDFIIFDFHIFEDHHFEEFHDEEFCCC........",
    "......CCHBBHFFIBHDFHIHDDHIHDEFHFEEDHFEGDCC..........",
    ".......CCBIFFHBIFDHIIFDFIHFEDHHDEDFHDECCC...........",
    "........CCHFFIBHDFIIHDDHIHDDFHFEEFHFCCCC............",
    ".........CCFIBIFDHIIFDFIHDEFHHDEDHCCCC..............",
    "..........CCCBHDFIIHDDHIFDDHIFECCCCC................",
    "...........CCCCCCCCCCCCCCCCCCCCCCC..................",
    ".............CCCCCCCCCCCCCCCCCC....................."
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
    const ang = Math.sin(t * Math.PI / 24) * 0.08;
    paintRot(cuff, 34, 34, ang);
    // Sequential glints hopping along carved rope ridges and central red gem
    const pts = [[20, 42], [28, 46], [36, 45], [44, 42], [50, 36]];
    pts.forEach(([sx, sy], i) => {
      const k = (t - i * 8 + 48) % 48;
      if (k < 9) spark(sx, sy, Math.round(2 * pulse(k, 0, 3, 4, 9)), i === 2 ? "A" : "B");
    });
    return canvas;
  };
})();
return goldbracelet_16bit;
},
function(){
const anklet_16bit = (() => {
  // 鈴のアンクレット　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#201729", "C": "#788eb7", "D": "#35314e", "E": "#abc4e5",
    "F": "#daeefe", "G": "#505478"
  };

  const chain = { x: 9, y: 13, rows: [
    "..........................BB..BB..BB..............",
    "......................BB.BCCBBDDBBCCBBB.BB........",
    "..................BB.BDDBBCCBBDDBCCCBDDBCCBB......",
    ".................BCCBBDDBBCCBBDDBCCCBDDBCCCDB.....",
    "..............BBBBCCCBDDB.BB..BB.BBB.BBBCCDDDBB...",
    "...........BBBDDDBCCB.BB................BBBDCCCB..",
    "..........BCCBDDDBBB.......................BCCCDB.",
    "........BBBCCCBBB...........................BCDDB.",
    ".......BDDBCCB...............................BDDCB",
    ".....BBBDDBBB................................BCCCB",
    "....BCCCBDB...................................BDDB",
    "....BCCCBB....................................BDDB",
    "...BDDCCB....................................BAEEB",
    "..BBDDBB.....................................BEEEB",
    ".BCCDDB.....................................BDDEEB",
    ".BCCCB.....................................BBDDBB.",
    ".BCCCB....................................BAEEDB..",
    ".BDDB....................................BEEEEB...",
    "BEDDEB..................................BDBEEEB...",
    "BEEEEB...............................BBBBDDBEB....",
    "BEEEEB..............................BAEEBDDBB.....",
    ".BBDDEB...........................BBBEEEEBB.......",
    "..BDEEEB......................BBBBDDDEEEB.........",
    "..BEEEEDBBBB...........BB..BBBAEEBDDDBBB..........",
    "...BEEDDDEEEBB.BBB.BB.BEEBBDDBEEEEBBB.............",
    "....BBBDEEEEDDBAEEBDDBEAEEBDDBEEEB................",
    ".......BEEEBDDEEEEBDDBEEEEBDDBBBB.................",
    "........BBB.BBBEEEBDDBBEEB.BB.....................",
    "...............BBB.BB..BB........................."
  ] };

  const b1 = { x: 15, y: 36, rows: [
    "......BBB......",
    ".....BBBBB.....",
    "....BBEEEBB....",
    "....BBEEEBB....",
    "....BBEEEBB....",
    "...BBAAFFFBB...",
    "..BBAAAAFFEBB..",
    ".BBAAAFFFFFCBB.",
    "BBAAAAFFFEEECBB",
    "BBFAFFFFEEECGBB",
    "BBDDDDDDDDDDDBB",
    "BBEFFEEEECCCGBB",
    "BBEFEEEBCCCGDBB",
    ".BBCBBBBBBBDBB.",
    "..BBCCCBGGDBB..",
    "...BBGGDDDBB...",
    "....BBBBBBB....",
    ".....BBBBB....."
  ] };

  const b2 = { x: 29, y: 38, rows: [
    "......BBB......",
    ".....BBBBB.....",
    "....BBEEEBB....",
    "....BBEEEBB....",
    "....BBEEEBB....",
    "...BBAAFFFBB...",
    "..BBAAAAFFEBB..",
    ".BBAAAFFFFFCBB.",
    "BBAAAAFFFEEECBB",
    "BBFAFFFFEEECGBB",
    "BBDDDDDDDDDDDBB",
    "BBEFFEEEECCCGBB",
    "BBEFEEEBCCCGDBB",
    ".BBCBBBBBBBDBB.",
    "..BBCCCBGGDBB..",
    "...BBGGDDDBB...",
    "....BBBBBBB....",
    ".....BBBBB....."
  ] };

  const b3 = { x: 43, y: 32, rows: [
    "......BBB......",
    ".....BBBBB.....",
    "....BBEEEBB....",
    "....BBEEEBB....",
    "....BBEEEBB....",
    "...BBAAFFFBB...",
    "..BBAAAAFFEBB..",
    ".BBAAAFFFFFCBB.",
    "BBAAAAFFFEEECBB",
    "BBFAFFFFEEECGBB",
    "BBDDDDDDDDDDDBB",
    "BBEFFEEEECCCGBB",
    "BBEFEEEBCCCGDBB",
    ".BBCBBBBBBBDBB.",
    "..BBCCCBGGDBB..",
    "...BBGGDDDBB...",
    "....BBBBBBB....",
    ".....BBBBB....."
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
    const sway = Math.round(Math.sin(t * Math.PI / 24) * 1.2);
    paint(chain, 0, sway);
    // Three silver bells bouncing & chiming with staggered timing!
    const hop = (phase) => Math.round(-Math.abs(Math.sin((t + phase) * Math.PI / 24)) * 2.5);
    const h1 = hop(0), h2 = hop(8), h3 = hop(16);
    paint(b1, 0, sway + h1);
    paint(b2, 0, sway + h2);
    paint(b3, 0, sway + h3);
    if (t % 24 < 6) spark(20, 43 + sway + h1, 1, "A");
    if ((t + 16) % 24 < 6) spark(34, 45 + sway + h2, 2, "A");
    if ((t + 8) % 24 < 6) spark(48, 39 + sway + h3, 1, "A");
    return canvas;
  };
})();
return anklet_16bit;
},
function(){
const hairpin_16bit = (() => {
  // 蝶のかんざし　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#fffbd0", "C": "#201729", "D": "#594582", "E": "#241c38",
    "F": "#ffc523", "G": "#141021", "H": "#ffed76", "I": "#883b20", "J": "#f33743",
    "K": "#bd1734", "L": "#4d0f24", "M": "#ffc7c2", "N": "#7a1536", "O": "#ff7f7d"
  };

  const stick = { x: 12, y: 13, rows: [
    ".......................................CC...",
    "......................................CCCC..",
    ".....................................CCDECC.",
    "....................................CCDEEECC",
    "...................................CCDEEECC.",
    "..................................CCDDEECC..",
    ".................................CCDDEEECC..",
    "................................CCDDEEECC...",
    "...............................CCDDEEECC....",
    "..............................CCDDEEECC.....",
    "..............................CCDEEECC......",
    ".............................CCDEEECC.......",
    "............................CCDEEECC........",
    "...........................CCFEEECC.........",
    "..........................CCDEFECC..........",
    ".........................CCDDEEFCC..........",
    "........................CCDDEECCFCC.........",
    ".......................CCDDEECCCCC..........",
    "......................CCDDEECC..C...........",
    ".....................CCDDEECC...............",
    ".....................CCDEEECC...............",
    "....................CCDEEECC................",
    "...................CCDEEECC.................",
    "..................CCDEEECC..................",
    ".................CCDEEECC...................",
    "................CCDDEECC....................",
    "...............CCDDEECC.....................",
    "..............CCDDEECC......................",
    ".............CCDDEECC.......................",
    "............CCDDEECC........................",
    "............CCDEECC.........................",
    "...........CCDEEECC.........................",
    "..........CCDEEECC..........................",
    ".........CCDEEECC...........................",
    "........CCDEEECC............................",
    ".......CCDDEECC.............................",
    "......CCDDEECC..............................",
    ".....CCDDEECC...............................",
    "....CCDDEECC................................",
    "...CCDDEECC.................................",
    "..CCEDGECC..................................",
    "..CCDGECC...................................",
    ".CCDGECC....................................",
    "CCEGECC.....................................",
    "CCGECC......................................",
    ".CCCC.......................................",
    "..CC........................................"
  ] };

  const t1 = { x: 39, y: 28, rows: [
    "....C....",
    "...CFC...",
    "...CFC...",
    "...CFC...",
    "...CFC...",
    "...CFC...",
    "...CFC...",
    "...CFC...",
    "...CFC...",
    "...CFC...",
    "...CHC...",
    "..CHHHC..",
    ".CHHHHHC.",
    ".CFFFFFC.",
    ".CFFBFFC.",
    ".CFIBIFC.",
    "CFFIBIFC.",
    "CFFIBIFFC",
    "CFIIBIIFC",
    "CFIFBFIFC",
    "CFIFBFIFC",
    "CFIFBFIFC",
    ".CCCCCCC."
  ] };

  const t2 = { x: 48, y: 28, rows: [
    "....C....",
    "...CFC...",
    "...CFC...",
    "...CFC...",
    "...CFC...",
    "...CFC...",
    "...CFC...",
    "...CFC...",
    "...CFC...",
    "...CFC...",
    "...CFC...",
    "...CFC...",
    "...CFC...",
    "...CFC...",
    "...CFC...",
    "...CHC...",
    "..CHHHC..",
    ".CHHHHHC.",
    ".CFFFFFC.",
    ".CFFBFFC.",
    ".CFIBIFC.",
    "CFFIBIFC.",
    "CFFIBIFFC",
    "CFIIBIIFC",
    "CFIFBFIFC",
    "CFIFBFIFC",
    "CFIFBFIFC",
    ".CCCCCCC."
  ] };

  const bfOpen = { x: 29, y: 10, rows: [
    "......CCC....C.......C....CC......",
    "....CCCCCC..CCC.....CCC..CCCCC....",
    "..CCCCJJJCCCCHCC...CCHCCCCJJCCCC..",
    ".CCCJJJJJJCCCCHCC.CCHHCCCKKKKKCCC.",
    "CCKKKJJJJJJCCCHCC.CCHCCCKKKKKKKKCC",
    ".CCKKKLBJJJJCCCHCCCHHCCKKKKHLKKKCC",
    ".CCKKKMLLLKKJCCHHCCHCCKKKLLLKKKKCC",
    ".CCKKKKKKLLKKKCCHFHCCKKKLLKKKNNNCC",
    "..CCKKKKKKKLLKKCFFFCKKLLKKNNNNNCC.",
    "..CCKKKKKKKKLLLKFBFKLLLNNNNNNNNCC.",
    "..CCNNNNKKKKKKLLFFFLLNNNNNNNNNNCC.",
    "..CCNNNNNNNKKKKCFFFNNNNNNNNNNNCC..",
    "...CCCCCCCCCCCCCFFFCCCCCCCCCCCC...",
    "....CCCCOOOOOCCCFFFCCCOOOOOCCC....",
    "....CCJJOOOOOOCCFFFCCOOOJJJJJCC...",
    "....CCJJJJJOOOOCFFFCOJJJJJJJJCC...",
    "....CCJJJJMJJJOOFFFJJJJJOJKKKCC...",
    "....CCKKJJJJJJJJCFCJJJJJKKKKKCC...",
    "....CCKKKKKJJJJJCCCJJKKKKKKKKCC...",
    ".....CCKKKKKKKJCCCCCKKKKKKNNCC....",
    "......CCKKKKKKKCC.CCKKKKNNNCC.....",
    ".......CCCNKKCCC...CCCNNNCCC......",
    "........CCCCCCC.....CCCCCCC.......",
    "..........CCC.........CCC........."
  ] };

  const bfMid = { x: 33, y: 10, rows: [
    ".....CC..C.......C..CC.....",
    "....CCCCCCC.....CCCCCCC....",
    "..CCCJJCCHCC...CCHCCJJCCC..",
    ".CCCJJJJCCHCC.CCHHCJJKKCCC.",
    "CCJJJJJJJCHCC.CCHCKKKKKKKCC",
    ".CCKJLBJJCCHCCCHHCKKHLKKCC.",
    ".CCKKMLLJJCHHCCHCKKKLKKKCC.",
    ".CCKKKKLLKKCHFHCKKLLKKKKCC.",
    ".CCKKKKKLLKCFFFCKLLKKKNNCC.",
    ".CCKKKKKKKLKFBFKLLKNNNNNCC.",
    "..CCKKKKKKKLFFFLNNNNNNNCC..",
    "..CCNNNKKKKKFFFNNNNNNNNCC..",
    "...CCCCCCCCCFFFCCCCCCCCC...",
    "....CCCOOOCCFFFCCOOOCCC....",
    "....CCOOOOOCFFFCOOJJJCC....",
    "...CCJJJJOOOFFFJJJJJJJCC...",
    "...CCJJJMJJJFFFJJJOJJKCC...",
    "...CCKJJJJJJCFCJJJKKKKCC...",
    "...CCKKKKJJJCCCKKKKKKKCC...",
    "...CCKKKKKKKCCCKKKKKKNCC...",
    "....CCKKKKKCC.CCKKNNNCC....",
    ".....CCCCCCC...CCCCCCC.....",
    "......CCCCC.....CCCCC......"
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
    paint(stick);
    // Gently swaying gold tassels anchored under butterfly
    const w = Math.sin(t * Math.PI / 24);
    paintRot(t1, 43, 29, w * 0.14);
    paintRot(t2, 52, 29, Math.sin(t * Math.PI / 24 - 0.6) * 0.16);
    // Butterfly wings softly opening & closing slightly
    const shut = Math.sin(t * Math.PI / 12) > 0.4;
    paint(shut ? bfMid : bfOpen);
    if (t >= 8 && t < 20) spark(46, 17, Math.round(2 * pulse(t, 8, 13, 14, 20)), "B");
    return canvas;
  };
})();
return hairpin_16bit;
},
function(){
const royalchalice_16bit = (() => {
  // 黄金の秘宝杯　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#fffbd0", "C": "#ffc7c2", "D": "#201729", "E": "#ffed76",
    "F": "#ffc523", "G": "#4f2419", "H": "#7a3b22", "I": "#f79f2a", "J": "#d97a12",
    "K": "#883b20", "L": "#ad531d", "M": "#d4f5ff", "N": "#85daff", "O": "#ff7f7d",
    "P": "#389cf0", "Q": "#f33743", "R": "#2661bf", "S": "#bd1734", "T": "#1d3880",
    "U": "#7a1536"
  };

  const cup = { x: 13, y: 7, rows: [
    ".................DDDDDDDDDDD.................",
    "..........DDDDDDDDDDDDDDDDDDDDDDDDD..........",
    "......DDDDDDDDDDDBBBBBBBBBBEDDDDDDDDDDD......",
    "....DDDDDDBBBBBBBBBBBBEEEEEEEEEEEEEDDDDDD....",
    "...DDDBBBBBBBBBBBEEEEEEEEEEEEEFFFFFFFFFDDD...",
    "..DDBBBBBBBBGGGGGGGGGGGGGGGGGGHHHFFFFFFIIDD..",
    ".DDBBBBBGGGGGGGGGGGGGGGGGGGGHHHHHHHHHIIIIIDD.",
    "DDBEEEGGGGGGGGGGGGGGGGGGGHHHHHHHHHHHHHHIIIJDD",
    ".DDEEEGGGGGGGGGGGGGGGGGHHHHHHHHHHHHHKKKJJJDD.",
    ".DDBEEFFGGGGGGGGGGGGHHHHHHHHHHHHHHKKKJJJJLDD.",
    ".DDBBEFFFFFFGGGGGHHHHHHHHHHHHHHKKJJJJJJLLLDD.",
    ".DDEEEFFFEIIIIIIIIIIIIJJJJJJJJJJJJJJJJJLLLDD.",
    ".DDBBBBFFEEEFIIFFJJJJJJJJJJJJIIIJJLJJJBBBBDD.",
    ".DDKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKDD.",
    ".DDEEEFKBKKKKKKKKKKKKKBKKKKKKKKKKKKKKKJLLLDD.",
    ".DDEEEFFBKKKKKIIFFFIKKKKKIJJJJIKKKKKJJJLLLDD.",
    ".DDEEEFFBBMMMKKIFFFKKCCCKKJJJJKKMMMKKJJLKKDD.",
    ".DDEEEFFKBMMNNKIFFKCCCCOOOKJJJKMMMNNKJLLKKDD.",
    ".DDEEFFKKBANNPKKFFKCCCOOOQKJJKKMANNPKKLLKKDD.",
    ".DDEEFFKMBNPPPRKIKKCOAOQQQKKJKMNNPPPRKLLKDD..",
    "..DDEFFKKNBPRRKKIKCOOOQQQSSKJKKNPPRRKKLLKDD..",
    "...DDFFIKPBRRTKIIKKOQQQQSSKKJJKPPRRTKJLLDD...",
    "...DDFFIKKBBTKKIIIKQQQSSSSKLLJKKRRTKKLLLDD...",
    "....DDFIIKKBKKIIIIKQQSSSUUKLLJJKKKKKLLLDD....",
    ".....DDIIFFBBIJIIIIKKSSUKKJLLJJJLLLLLLDD.....",
    ".....DDKKKKFBIJIIIIJKKKKKJLLLJJJLLKKKKDD.....",
    "......DDIFKKKKKKKKKKKKKKKKKKKKKKKKKLLDD......",
    "......DDIIFFIJJIIIIJJJKJJJLLLJJJLKKLDD.......",
    ".......DDDFIIJJJIIIJJJJJJJLLLLJJLKDDD........",
    "........DDDDIJJJIIIJJJJJJJLLLLJLDDDD.........",
    "..........DDDDJJIIIJLLJJJJLLLLDDDD...........",
    "............DDDDDDBEEFIIJJDDDDDD.............",
    "..............DDDDBEEFIIJJDDDD...............",
    "................DDBBBBBEEEDDD................",
    "...............DDBBBBEEEEFFFDD...............",
    "...............DDBBBEEFFFFIIDD...............",
    "..............DDBEEEFFFFIIIJJDD..............",
    "...............DDEFFFIIIIJJJDD...............",
    "...........DDDDDDFFIIIIJJJLLDDDDD............",
    "..........DDDDDDDDBIJJJJLLDDDDDDDD...........",
    ".........DDEEEFFFFBEEFIIJJIIIIIIJDD..........",
    ".........DDEBFFFFFBEEFIIJJIIIIJJJJDD.........",
    "........DDEBFFFFFFFFIIIIIIIIIJJJJJJDD........",
    ".......DDEBBFFFFFFFIIIIIIIIIJJJJJJJJDD.......",
    "......DDEFBFFFFFFFIIIIIIIIJJJJJJJJJLDD.......",
    ".....DDDFBBFFFFFIIIIIIIIIJJJJJJJJJLLLDDD.....",
    "....DDDFFBFFFFFIIIIIIIIJJJJJJJJJLLLLLLDDD....",
    "...DDBFFBFFFFIIIIIIIIIJJJJJJJJJLLLLLLLLJDD...",
    "..DDEEEKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJJJDD..",
    "..DDEEEEFFFFFFFFFFFIIIIIIIIIIJJJJJJJJJJJLDD..",
    "..DDFFFFFFFFFFIIIIIIIIIIIJJJJJJJJJJLLLLLLDD..",
    "...DDFFFFIIIIIIIIIIIJJJJJJJJJJLLLLLLLLLLDD...",
    "....DDDIIIIIIIIJJJJJJJJJJJLLLLLLLLLLKKDDD....",
    ".....DDDDDJJJJJJJJJJJLLLLLLLLLLLKKKDDDDD.....",
    ".......DDDDDDDDJLLLLLLLLLLLKKKDDDDDDDD.......",
    "..........DDDDDDDDDDDDDDDDDDDDDDDDD..........",
    "...............DDDDDDDDDDDDDDD..............."
  ] };

  const mask = { x: 15, y: 9, rows: [
    "...............FFFFFFFFFFF...............",
    "........FFFFFFFFFFFFFFFFFFFFFFFFF........",
    "....FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF....",
    "..FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF..",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.",
    ".FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF..",
    "..FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF..",
    "...FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF...",
    "...FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF...",
    "....FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF....",
    ".....FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.....",
    ".....FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.....",
    "......FFFFFFFFFFFFFFFFFFFFFFFFFFFFF......",
    "......FFFFFFFFFFFFFFFFFFFFFFFFFFFF.......",
    "........FFFFFFFFFFFFFFFFFFFFFFFF.........",
    "..........FFFFFFFFFFFFFFFFFFFF...........",
    "............FFFFFFFFFFFFFFFF............."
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
    paint(cup);
    // White luster slowly touring across rim & jewels
    const pos = 18 + ((t * 1.9) % 76);
    sheen(mask, pos, 0.85, 2.2, { "F": "B" });
    sheen(mask, pos, 0.85, 0.9, { "F": "A" });
    // Center red ruby gleaming brightly
    if (t >= 10 && t < 26) spark(35, 26, Math.round(3.5 * pulse(t, 10, 16, 18, 26)), "A");
    if (t >= 28 && t < 40) spark(21, 13, Math.round(2 * pulse(t, 28, 33, 34, 40)), "B");
    return canvas;
  };
})();
return royalchalice_16bit;
}
]);
