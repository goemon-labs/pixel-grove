window.pixelBatch("2561-16bit",[
function(){
const dragonscale_16bit = (() => {
  // 竜の鱗　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#ffed76", "C": "#fffbd0", "D": "#201729", "E": "#ffc523",
    "F": "#f79f2a", "G": "#ff7f7d", "H": "#f33743", "I": "#bd1734", "J": "#7a1536",
    "K": "#d97a12", "L": "#ffc7c2", "M": "#4d0f24", "N": "#ad531d"
  };

  const scale = { x: 13, y: 12, rows: [
    "...........D....DDDDDD..................",
    "..........DDD.DDDDDDDDDDDD..............",
    ".........DDCDDDDEEEEEEDDDDDD............",
    "........DDCDDDBBEEEEEEEEFFDDDD..........",
    ".......DDCDDBBBBEGGHHHHEFFFFDDDD........",
    "........DDDBBBBBHHHHHIIIIFFFFFDDD.......",
    "......DDDBBBBBHHHIIIIIIJJJJFFFFFDD......",
    ".....DDDBBBBBHHIIIIIIIIIIIIIIFFFKDD.....",
    "....DDCCBBBGGHHIIIIIIIIIIIIIIIFKKKDD....",
    "...DDCCCBBHHLLMHHHHHHHHHHHHHHHIKKKKDD...",
    "...DDCCCGHHHGLMMGHHHHHHHHHHIIIIIKKKKDD..",
    "..DDCCCGGHHHGLLMGGHHHHHHIIIIIJJJJKKKDD..",
    "..DDCLGGHHHHGLLLMHHHIIIIIJJJJJJJJJKKKDD.",
    ".DDCCLGHHHHHGGGLMMIIIIIJJJJJJJJJJJJKKDD.",
    ".DDCCGGHHHHGGGGLLMIIIIIIIIIIIIIIIIIKKDD.",
    ".DDCCGHHHHGGGHHHLLMHIIIIIIIIIIIIIIIKKDD.",
    ".DDCCGHHHGGGGHHHHLMMHHHHHHHHHIIIIIIKKDD.",
    "DDCCGHHHHGGGHHIHHLLMGHHHHHHIIIIIJJJKKDD.",
    "DDCCGHHHGGGGHIIHGGLLMHHIIIIIJJJJJJMKKKDD",
    "DDCCHHHGGGGHHIIHGGGLMMIIIJJJJJJJJJJKKKDD",
    "DDCCHHGGGGGHIIHHGGGLLMIJJJJJJJJJJJJKKKDD",
    "DDCCCHGGGGHHIHHGGHHHLLMIIIIIIIIIIIIKKKDD",
    "DDCCCGGGGHHIHHGGHHIIHLMMHIHHIIIIIIIKKDD.",
    "DDCCCGGGGHHHHHGGHIIIHLLMHHHHHIIIIIIKKDD.",
    ".DDCCGLGHHHHHGGHHIIIHGLLMHIIIIIJJJJKKDD.",
    ".DDCCLGGHHHHGGGHIIIIHGGLMMIJJJJJJJMKKDD.",
    ".DDCCCGHHHHGGGHHIIIHHHHLLMIJJJJJJJJKKDD.",
    ".DDCCCGHHHHGGGHIIIHHHHHILLMIJJJJJJJKKDD.",
    "..DDCCBHHHGGGHIIIHHHHIIIILMMIIIIIIIKKDD.",
    "..DDCBBHHGGGHHIIIHHHHIJIILLMHHIIIIIKKDD.",
    "...DDBBBGGGGHIIIHHHHIIJIHGLLMHIIIIJKKDD.",
    "...DDBBBBGGHHIIHHGHHIIIIHHGLMMIJJJJKKDD.",
    "....DDBBBBGHIIHHGHHIIIIIHHHLLMJJJMMKKDD.",
    ".....DDBBBBBIIHHGHHIIIIHHHIILLMJJJJKNDD.",
    "......DDDBBBBEHGGHIIIIHHHIIIILMMIJIKNDD.",
    ".......DDDDBBEEEEIIIIHHHHIJJILLMIIIKNDD.",
    ".........DDDDDEEEEEIIHHHIJJJIHLLMIIKNDD.",
    "...........DDDDDEEEEFFHIIJJIIHLLMIKKDD..",
    "..............DDDDDEFFFFFJJIIHHLLJKKDD..",
    "................DDDDDFFFFFFIHIIILJKKDD..",
    "...................DDDDDFFFFKKKJIIKKDD..",
    ".....................DDDDDDFKKKKKKKKDD..",
    "........................DDDDDDKKKKKNDD..",
    "...........................DDDDDDKKDD...",
    "..............................DDDDDD....",
    ".................................DD....."
  ] };

  const faceMask = { x: 15, y: 14, rows: [
    ".........I....IIIIII................",
    "........I...IIIIIIIIIIII............",
    ".......I..IIIIIIIIIIIIIIII..........",
    ".........IIIIIIIIIIIIIIIIIII........",
    ".......IIIIIIIIIIIIIIIIIIIIIII......",
    "......IIIIIIIIIIIIIIIIIIIIIIIII.....",
    "....IIIIIIIIIIIIIIIIIIIIIIIIIIII....",
    "...IIIIIIIIIIIIIIIIIIIIIIIIIIIIII...",
    "...IIIIIIIIIIIIIIIIIIIIIIIIIIIIIII..",
    "..IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII..",
    "..IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII.",
    ".IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII.",
    ".IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII.",
    ".IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII.",
    ".IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII.",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII.",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII.",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII.",
    ".IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII.",
    ".IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII.",
    ".IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII.",
    ".IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII.",
    "..IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII.",
    "..IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII.",
    "...IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII.",
    "...IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII.",
    "....IIIIIIIIIIIIIIIIIIIIIIIIIIIIIII.",
    ".....IIIIIIIIIIIIIIIIIIIIIIIIIIIIII.",
    ".......IIIIIIIIIIIIIIIIIIIIIIIIIIII.",
    ".........IIIIIIIIIIIIIIIIIIIIIIIIII.",
    "............IIIIIIIIIIIIIIIIIIIIIII.",
    "..............IIIIIIIIIIIIIIIIIIII..",
    ".................IIIIIIIIIIIIIIIII..",
    "...................IIIIIIIIIIIIIII..",
    "......................IIIIIIIIIIII..",
    ".........................IIIIIIIII..",
    "............................IIIIII..",
    "...............................II..."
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
    const ang = Math.sin(t * Math.PI / 24) * 0.11;
    if (Math.abs(ang) > 0.01) {
      paintRot(scale, 34, 34, ang);
    } else {
      paint(scale);
    }
    // Strong golden diagonal reflection sweeping across hard scale face
    if (Math.abs(ang) <= 0.06) {
      const pos = 36 + ((t * 1.9) % 68);
      sheen(faceMask, pos, 0.75, 2.8, { "I": "E" });
      sheen(faceMask, pos, 0.75, 1.2, { "I": "C" });
    }
    if (t >= 10 && t < 20) spark(25, 19, Math.round(3 * pulse(t, 10, 14, 15, 20)), "C", "A");
    return canvas;
  };
})();
return dragonscale_16bit;
},
function(){
const phoenixfeather_16bit = (() => {
  // 不死鳥の羽　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#fffbd0", "C": "#ffc523", "D": "#ffaa2e", "E": "#f33743",
    "F": "#201729", "G": "#bd1734", "H": "#7a1536", "I": "#4d0f24", "J": "#f5761a",
    "K": "#ffed76", "L": "#8a2414"
  };

  const feather = { x: 11, y: 7, rows: [
    "..........................FFFF....FFF...........",
    ".......................FFFFFFFF..FFFFFFF........",
    ".....................FFFFFEGGGFFFFGGHFFFFFF.....",
    "....................FFFEEEEEEGEFFFFGGHHHFFFFF...",
    "...................FFEEEEEEEEEEFFFFGGGGGHHHFFF..",
    "..................FFEEEEEEEEEEEGGGGGEGGGGGHHHFF.",
    ".................FFEEEEEEEEEEEEEIIIIEEGGGGGHGHFF",
    "..................FFJJJJJJJJJEEEEEEIIIIEKKKKHFF.",
    "...............F...FFJJJJJJIIIJJJEEEEKKKKHHHHFF.",
    "..............FFFF.FFJJJJJJJJJIIIJJKKKGGIHHHFF..",
    ".............FFJFFF.FFJJJJJJJJJJJKKKGGGGIHHHFF..",
    ".............FFJJJFFFJIIIJJDDJJJKKCICGGHIHHFF...",
    "............FFJJJJJFJJJJIIIIDDKKECCICCHHHIFF....",
    "............FFJJJDDJJJJJJDDDIKKECCBICCHHHIFF....",
    "...........FFJDDDDDDJDDDDDDKKKICCBBIICHHHIFF....",
    "...........FFJDDDLLDDDDDDDKKJJICCBBCIFFFHFF.....",
    "...........FFDDDDDLLLLDDDKKJJJICCCCCIGFFFF......",
    "..........FFDDDDDDDDDCLLKKJJJJIICCCGGGFFF.......",
    "..........FFDDDDDDCCCCCBKLJJJJJIEEEGGGHFF.......",
    "..........FFDDDDCCCCCCBBDLJJEEEIEEEGGGHFF.......",
    "..........FFDDDCCCCCCBBDDLJJEEEEEEGGGGGFF.......",
    ".........FFDLLLCCCCCCBDDDLLEEEEFEEGGGGFF........",
    ".........FFDDCCLLLLCBDDDDJLJEEFFFEEGGFF.........",
    ".........FFDDCCCCCLBDDDDDJLJJJFFFEGGGFF.........",
    ".........FFDDCCCCKBCLDDDDJJJJEEFFFGFFF..........",
    ".........FFDCCCCKBBDLDDDJJJJJEEEFFFFF...........",
    ".......FFFFCCCKKKBCDLDDJJJJJJEEEFFF.............",
    "......FFFFFCCCKKBCDDLLDJJJJJJEEFF...............",
    ".....FFLLLLCCKKBBCDDDLDJJJJJEFFF................",
    "......FFFFLLLLKBCCDDDLJJJJFFFFF.................",
    ".......FFFFCKKBCCDDDDJJFFFFFF...................",
    ".........FFCKBLLDDDDJJFFFF......................",
    ".........FFCBBCLDDDFFFF.........................",
    ".........FFKBCCLDFFFFF..........................",
    ".........FFBBDDFLFF.............................",
    ".........FFBFFFFLFF.............................",
    "........FFBFFFFFLFF.............................",
    "........FFBFF..FFF..............................",
    ".......FFBFF....F...............................",
    "......FFBFF.....................................",
    "......FFBFF.....................................",
    ".....FFBFF......................................",
    ".....FFBFF......................................",
    "....FFBFF.......................................",
    "...FFBBFF.......................................",
    "...FFBFF........................................",
    "..FFBBFF........................................",
    ".FFBBFF.........................................",
    ".FFBFF..........................................",
    "FFBBFF..........................................",
    "FFCFF...........................................",
    ".FFF............................................",
    "..F............................................."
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
    const ang = Math.sin(t * Math.PI / 24) * 0.09;
    const dy = Math.round(Math.sin(t * Math.PI / 24 + 0.8) * 1.1);
    paintRot(feather, 18, 52, ang, 0, dy);
    // Tiny golden embers drifting up from crimson tip
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 16) % 48;
      if (k < 26) {
        const p = k / 26;
        const ex = 52 + i * 3 + Math.round(Math.sin(p * 6 + i) * 2.5);
        const ey = 17 - Math.round(p * 11) + dy;
        const col = p < 0.35 ? "B" : (p < 0.7 ? "C" : "D");
        dot(ex, ey, col);
        if (p < 0.3) dot(ex + 1, ey, col);
      }
    }
    if (t >= 6 && t < 16) spark(45, 21 + dy, Math.round(2 * pulse(t, 6, 10, 11, 16)), "A");
    return canvas;
  };
})();
return phoenixfeather_16bit;
},
function(){
const mithrilore_16bit = (() => {
  // ミスリル鉱石　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#201729", "C": "#a6abc4", "D": "#7a7d9c", "E": "#545673",
    "F": "#e2f2ff", "G": "#b1cde8", "H": "#788eb7", "I": "#242333", "J": "#38384f"
  };

  const rock = { x: 8, y: 9, rows: [
    "..................BBBBBBBBBBBBBBBBBBB................",
    "................BBBBBBBBBBBBBBBBBBBBBBB..............",
    "..............BBBBCCDDDDDDDDDEEEEEEEEBBB.............",
    "............BBBBCCCDDDDDDDDEEEEEEEEEEEEBB............",
    "..........BBBBCCCCDDBBBBBBBBBBBBEEEEEEEEBB...........",
    "........BBBBCCCCCDDBAFFFFFFFFFFFBEEEEEEEEBB..........",
    "......BBBBCCCCCCDDDBFAFFFFFFFFFGGBEEEEEEEEBB.........",
    ".....BBBCCCCCCCDDDDBFFAFFFFFFFFGGBEEEEEEEEEBB........",
    "....BBCCCCCCCCDDDDDBFFFAFFFFFFFGGGBEEEEEEEEEBB.......",
    "....BBCCCCCCCDDDDDDBFFFFAFFFFFGGGGBEEEEEEEEEEBB......",
    "....BBCCCCCCCDDDDDDBFFFFFAFFFFGGGGGBEEEEEEEEEEBB.....",
    "....BBCCCCCCBBBDDDDBFFFFFFAFFGGGGGGBEEEEEEEEEEEBB....",
    "....BBCCCCCBAFFBDDEBFFFFFFFGGGGGGGGGBEEEEEEEEEEEBB...",
    "...BBCCCCCBAAFFGBEEBFFFFFGGGGGGGHHHHBEEEEEEEEEEEEBB..",
    "...BBCCCCBAAAFFGGBBFGGGFGGGGGGGGHHHBEEEEEEEEEEEEEEBB.",
    "...BBCCCBAAAAFFFGGBBBGGGGGGGGHHHHBBEEEEEEEEEEEEEEEBB.",
    "...BBCBBAAAAAFFGGGGBEBBGGGGGGHHHBEEEEEEEEEEEEEEEEEBB.",
    "..BBCBFAAAAAAFGGGHHBEEEBGGGHHHBBEEEEEEEEEBBBBEEEEEBB.",
    "..BBCDBFFFFFFGGGGHHBEEEEBBGHHBEEEEEEEBBBBAFFGBEEEEBB.",
    "..BBDDBFFFFFGGGGHHBIIEEEEEBBBEEEEBBBBAFFAAFFGBEEEJBB.",
    "..BBDDBFFFFFGGGGHHBEIEEEEEEECEEEBAFFAAFFAAFFGGBEJJBB.",
    "..BBDDBFFFFGGGGHHBEEEIEEEEEEEEEEBFAFAAFFAAFGGGBJJJBB.",
    ".BBDDDBFFFGGGGHHHBEEEEIEEEEEEEEEBFFAAAFFAAFGGGGBJJBB.",
    ".BBDDDBFGHHHHHHHBEEEEEIIEEEEEEEEBFFFAAFFAFGGGGGBJJJBB",
    ".BBDDDBGHHHHHHHHBEEEEEEIIEEEEEEIBFFFFFAFAFGGGGGGBJJBB",
    ".BBDDDEBBBBBBBBBEEEEEEEEIEEIIIIEBFFFFFFAFGGGGGHHBJJBB",
    "BBDDDEEEEEEEEEEEEEEEEEEEEIIEEEEEBFFFFFFFGGGGGGHHBJIBB",
    ".BBDEEEEEEEEEEEEEECCEEEEEIEEEEEEBFFFFFGGGGGGHHHBJIIBB",
    ".BBEEEEEEEEEEEECCCCEEEEEIIEEEEEBFGGGFGGGGGGHHHBJIIIBB",
    ".BBEEEEEEEEEECCCJJJJEEEEIEEEEEEEBBGGGGGGGGHHHBJIIIIBB",
    ".BBEEEEEEECCCJJJJJJJBBBEIEEEEEEEEEBBGGGGGGHHBJIIIIIBB",
    "..BBEEEECCJJJJJJJBBBAFGBIEEEEEEEEEEEBGGGHHHBJIIIIIIBB",
    "..BBEEEEEJJJJJBBBAFAAFGBIEEEEEEEEEEJJBBGHHBJIIIIIIIBB",
    "..BBEEEEJJJBBBAFAAFAAFGGBEEEEEEEEEJJJJJBBBJIIIIIIIIBB",
    "..BBEEEJJJBAFAAFAAFAFGGGBEEEEEEEEBBBBBJJJJIIIIIIIIBB.",
    "...BBJJJJJBFAAAFAAFAFGGGGBEEEBBBBAFFFGBJJJIIIIIIIIBB.",
    "...BBJJJJJBFAAAFAAFFFGGGGBEEBFFFAAFFFGBJJIIIIIIIIBB..",
    "...BBJJJJBFAAAAFAAFFGGGGGGBEEBFAAAFFFGGBIIIIIIIIIBB..",
    "...BBJJJJBFFFFFFAFGGGGGGHHBEJBFFAAFFGGGBIIIIIIIIBB...",
    "....BBJJBFGFFFGFFGGGGGHHHHBJJBFFFFFGGGGGBIIIIIIBB....",
    "....BBJJJBBGGGGFGGGGGGHHHBJJJBFFFFGGGHHHBIIIIIIBB....",
    "....BBJJJJJBGGGFGGGHHHHBBJJJJJBFFFGGHHHHBIIIIIBB.....",
    "....BBJJJJJJBGGGGGGHHHBJJJJJJJBFFGHHHHBBIIIIIIBB.....",
    "....BBJJJJJJJBBGGHHHBBJJJJJJJJBFGHHHBBIIIIIIIBB......",
    ".....BBBBJJJJJJBGHHBJIJJJJJJJJBGHHBBIIIIIIIIIBB......",
    "......BBBBBJJJJJBBBJJJJJJJJJJJJBBBIIIIIIIIIIBB.......",
    ".........BBBBBJJJJJJJJJJJJJJJJJIIIIIIIIIIIIBB........",
    "...........BBBBBJJJJJJJJJJJJJJIIIIIIIIBBBBBB.........",
    "..............BBBBBJJJJJJJJJJIIIIBBBBBBBBBB..........",
    "................BBBBBJJJJJJJBBBBBBBBBB...............",
    "...................BBBBBBBBBBBBBB....................",
    ".....................BBBBBBB........................."
  ] };

  const vMask = { x: 14, y: 14, rows: [
    "..............GGGGGGGGGGGG................",
    "..............GGGGGGGGGGGGG...............",
    "..............GGGGGGGGGGGGG...............",
    "..............GGGGGGGGGGGGGG..............",
    "..............GGGGGGGGGGGGGG..............",
    "..............GGGGGGGGGGGGGGG.............",
    "..............GGGGGGGGGGGGGGG.............",
    "......GGG.....GGGGGGGGGGGGGGGG............",
    ".....GGGGG....GGGGGGGGGGGGGGGG............",
    "....GGGGGGG..GGGGGGGGGGGGGGGG.............",
    "...GGGGGGGGG...GGGGGGGGGGGG...............",
    "..GGGGGGGGGGG....GGGGGGGGG................",
    "GGGGGGGGGGGGG.....GGGGGG..................",
    ".GGGGGGGGGGGG.......GGG............GGGG...",
    ".GGGGGGGGGGG...................GGGGGGGG...",
    ".GGGGGGGGGGG...............GGGGGGGGGGGGG..",
    ".GGGGGGGGGG................GGGGGGGGGGGGG..",
    ".GGGGGGGGGG................GGGGGGGGGGGGGG.",
    ".GGGGGGGGG.................GGGGGGGGGGGGGG.",
    ".GGGGGGGGG.................GGGGGGGGGGGGGGG",
    "...........................GGGGGGGGGGGGGGG",
    "...........................GGGGGGGGGGGGGGG",
    "...........................GGGGGGGGGGGGGG.",
    "..........................GGGGGGGGGGGGGG..",
    "............................GGGGGGGGGGG...",
    "..............................GGGGGGGG....",
    "..............GGG..............GGGGGG.....",
    "...........GGGGGG................GGG......",
    "........GGGGGGGGGG........................",
    ".....GGGGGGGGGGGGG........................",
    ".....GGGGGGGGGGGGGG........GGGGG..........",
    ".....GGGGGGGGGGGGGG....GGGGGGGGG..........",
    "....GGGGGGGGGGGGGGGG....GGGGGGGGG.........",
    "....GGGGGGGGGGGGGGGG....GGGGGGGGG.........",
    "...GGGGGGGGGGGGGGGGG....GGGGGGGGGG........",
    ".....GGGGGGGGGGGGGG.....GGGGGGGGGG........",
    "......GGGGGGGGGGG........GGGGGGGGG........",
    ".......GGGGGGGGG.........GGGGGGG..........",
    ".........GGGGG...........GGGGG............",
    "..........GGG............GGG.............."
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
    paint(rock);
    // Pure white glint stepping sequentially left -> right across silver-blue veins
    const pts = [[21, 27], [33, 21], [27, 44], [45, 32], [40, 46]];
    pts.forEach(([sx, sy], i) => {
      const k = (t - i * 8 + 48) % 48;
      if (k < 10) {
        const r = Math.round(3 * pulse(k, 0, 4, 5, 10));
        spark(sx, sy, r, "A");
      }
    });
    const pos = 16 + ((t * 1.1) % 48);
    sheen(vMask, pos, 0.25, 2.4, { "G": "A" });
    return canvas;
  };
})();
return mithrilore_16bit;
},
function(){
const orichalcum_16bit = (() => {
  // オリハルコン塊　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#ffa8c4", "C": "#ffe0eb", "D": "#201729", "E": "#fffbd0",
    "F": "#99f4ff", "G": "#ffc523", "H": "#ffaa2e", "I": "#f79f2a", "J": "#ffed76",
    "K": "#bd1734", "L": "#d97a12", "M": "#4f2419", "N": "#f5761a", "O": "#a85a2d",
    "P": "#f2729a", "Q": "#7a3b22", "R": "#38dcf5"
  };

  const ore = { x: 9, y: 11, rows: [
    "....................DDDDDDD......................",
    "...................DDDDDDDDDDDDD.................",
    ".................DDDEAFFBBBDDDDDDDDDD............",
    "................DDDEGAABFFFFFBBBDDDDDD...........",
    "...............DDEEGGGABBBBBBFFFFFBBBDD..........",
    "..............DDEEGGGGABBBBBBBBBBBFFFHDD.........",
    ".............DDEEGGGGGAABBBBBBBBBBBBHHHDD........",
    "............DDEEGGGGGGGABBBBBBBBBBBHHHHHDD.......",
    "...........DDEEGGGGGGGGABBBBBBBBBBHHHHHHHDD......",
    ".........DDDEEGGGGGGGGGAABBBBBBBBHHHHHHHHHDD.....",
    "........DDDEGGGGGGGGGGGGABBBBBBBHHHHHHHHHHHDD....",
    ".......DDGEGGGGGGGGGGGGGABBBBBBHHHHHHHHHHHHHDD...",
    ".......DDIGGGGGGGGGGGGGGGABBBBHHHHHHHHHHHHHHHDD..",
    "......DDIIGGGGGGGGGGGGGGGABBBHHHHHHHHHHHHHHHHHDD.",
    "......DDIIGGGGGGGGGGGGGGGABBHHHHHHHHHHHHHHHHHHHDD",
    ".....DDIIIIGGGGGGGGGGGGGGGAHHHHHHHHHHHHHHHHHHHHDD",
    ".....DDIIIIGGGGGGGGGGGGGGJAHHHHHHHHHHHHHHHHHHCKDD",
    "....DDGIIIIGGGGGGGGGGGGJJJLMHHHHHHHHHHHHHHHCCKKDD",
    "....DDGIIIIIGGGGGGGGGEJJLLLLMHHHHHHHHHHHHHCCKKKDD",
    "...DDGGIIIIIGGGGGGGEJJLLLLLLLMHHHHHHHHHHCCKKKKKDD",
    "...DDGGIIIIIGGGGGGJJJLLLLLLLLLMHHHHHHHHCCKKKKKKDD",
    "..DDGGGIIIIINGGGJJLLLLLLLLLLLLLMHHHHHHCCKKKKKKKDD",
    "..DDGGGIIIINNGJJJLLLLLLLLLLLLLLLMHHHCCKKKKKKKKKDD",
    ".DDJGGGIIIINNJJLLLLLLLLLLLLLLLLLLMHCCKKKKKKKKKKDD",
    "DDOOOOOOOOOOOOLLLLLLLLLLLLLLLLLLLLMKKKKKKKKKKKKDD",
    ".DDOOOOOOOOOOOLLLLLLLLLLLLLLLLLLLLKKKKKKKKKKKKKDD",
    ".DDOOOOOOOOOOOOLLLLLLLLLLLLLLLLLLKKKKKKKKKKKKKKDD",
    ".DDOOOOOOOOOOOOLLLLLLLLLLLLLLLLLLKKKKKKKKKKKKKKDD",
    ".DDOOOOOOOOOOOOOLLLLLLLLLLLLLLLLKKKKKKKKKKKKKKKDD",
    "..DDOOOOOOOOOOOOLLLLLLLLLLLLLLLLKKKKKKKKKKKKKKKDD",
    "..DDOOOOOOOOOOOOOLLLLLLLLLLLLLLKKKKKKKKKKKKKKKKDD",
    "..DDOOOOOOOOOOOOOLLLLLLLLLLLLLLKKKKKKKKKKKKKKKDD.",
    "..DDOOOOOOOOOOOOOOLLLLLLLLLLLLKKKKKKKKKKKKKKKKDD.",
    "...DDOOOOOOOOOOOOOLLLLLLLLLLLLKKKKKKKKKKKKKKKDD..",
    "...DDOOOOOOOOOOPPPPLLLLLLLLLLKKKKKKKKKKKKKKKDD...",
    "...DDOOOOPPPPPPPOOOLLLLLLLLLLKKKKKKKKKKKKKKDD....",
    "...DDOPPPPOONNNNOOOQQQQLLLLLKKKKKKKKKKKKKKDD.....",
    "...DDIIIIIIINNNNOOOQQQQQQQQRRKKKKKKKKKKKKDD......",
    "....DDDIIIIINNNNOOOQQQQQQQQQRRRKKKKKKKKKDD.......",
    ".....DDDDIINNNNNOOOQQQQQQQQQQQRRRKKKKKKDD........",
    ".......DDDDNNNNNOOOQQQQQQQQQQQQQRRRKKKDD.........",
    ".........DDDNNNNOOOQQQQQQQQQQQQQQQRRKDD..........",
    "...........DDDNNOOOQQQQQQQQQQQQQQQQQDD...........",
    "............DDDDOOOQQQQQQQQQQQQDDDDDD............",
    "..............DDDDOQQQQQQDDDDDDDDDDD.............",
    "................DDDDDDDDDDDDDDD..................",
    "..................DDDDDDD........................"
  ] };

  const mask = { x: 11, y: 13, rows: [
    "..................LLLLLLL....................",
    ".................LLLLLLLLLLLLL...............",
    "...............LLLLLLLLLLLLLLLLLLLL..........",
    "..............LLLLLLLLLLLLLLLLLLLLLL.........",
    ".............LLLLLLLLLLLLLLLLLLLLLLLL........",
    "............LLLLLLLLLLLLLLLLLLLLLLLLLL.......",
    "...........LLLLLLLLLLLLLLLLLLLLLLLLLLLL......",
    "..........LLLLLLLLLLLLLLLLLLLLLLLLLLLLLL.....",
    ".........LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL....",
    ".......LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL...",
    ".......LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL..",
    "......LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL.",
    "......LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    ".....LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    ".....LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "....LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "....LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "...LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "...LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "..LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "..LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    ".LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    ".LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    ".LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    ".LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    ".LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "..LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "..LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL",
    "..LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL.",
    "..LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL.",
    "...LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL..",
    "...LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL...",
    "...LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL....",
    "...LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL.....",
    "...LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL......",
    ".....LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL.......",
    ".......LLLLLLLLLLLLLLLLLLLLLLLLLLLLLL........",
    ".........LLLLLLLLLLLLLLLLLLLLLLLLLLL.........",
    "..........LLLLLLLLLLLLLLLLLLLLLLLLL..........",
    "............LLLLLLLLLLLLLLLLLLLLLL...........",
    "..............LLLLLLLLLLLLLLL................",
    "................LLLLLLL......................"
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
    paint(ore);
    // Mystical white & pink sheen gliding slowly across the chunk ridges
    const pos = 22 + ((t * 1.4) % 72);
    sheen(mask, pos, 0.65, 3.0, { "L": "B" });
    sheen(mask, pos, 0.65, 1.4, { "L": "A" });
    if (t >= 4 && t < 16) spark(29, 14, Math.round(3 * pulse(t, 4, 9, 10, 16)), "C", "A");
    if (t >= 24 && t < 36) spark(49, 25, Math.round(2 * pulse(t, 24, 29, 30, 36)), "A");
    return canvas;
  };
})();
return orichalcum_16bit;
},
function(){
const magicstone_16bit = (() => {
  // 魔石　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#e0ffff", "C": "#99f4ff", "D": "#38dcf5", "E": "#389cf0",
    "F": "#201729", "G": "#7a2eb8", "H": "#dc9eff", "I": "#85daff", "J": "#f5dcff",
    "K": "#2661bf", "L": "#1d3880", "M": "#26113d", "N": "#4a1d75", "O": "#ae5beb",
    "P": "#121d4a"
  };

  const gem = { x: 14, y: 7, rows: [
    "....................F...................",
    "...................FFF..................",
    "..................FFAFF.................",
    "................FFFAAGFFF...............",
    "...............FFFHAGGGFFF..............",
    "..............FFHHAAGGGGGFF.............",
    "............FFFHHHAIGGGGGGFFF...........",
    "...........FFFHHHAAIGGGGGGGFFF..........",
    ".........FFFHHHHHAIIGGGGGGGGGFFF........",
    "........FFFHHHHHAAIIGGGGGGGGGGFFF.......",
    ".......FFHHHHHHHAIIIGGGGGGGGGGGGFF......",
    ".....FFFHHHHHHHAAIIIGGGGGGGGGGGGGFFF....",
    "....FFFHHHHHHHHAIIIIGGGGGGGGGGGGGGFFF...",
    "..FFFHHHHHHHHHAAIIIIIGGGGGGGGGGGGGGGFF..",
    ".FFFHHHHHHHHHHAIIIJJKIIGGGGGGGGGGGGGGFF.",
    "FFAAHHHHHHHHHAAIIJJKKKIIGGGGGGGGGGGGGGFF",
    "FFLAAAHHHHHHHAIIJKKKKKKKIGGGGGGGGGGGGMFF",
    "FFLLLAAHHHHHAAIJKKKKKKKKKIGGGGGGGGGMMMFF",
    "FFLLLLLAAHHHAJJKKKKKKKKKKKIIGGGGGMMMMMFF",
    "FFLLLLLLAAAAAJKKKKEEEEEKKKKIIGGMMMMMMMFF",
    "FFLLLLLLLLAAKKKKKEEEEEEEKKKKKNMMMMMMMMFF",
    "FFLLLLLLLLLCKKKKEEEDDDEEEKKKKNMMMMMMMMFF",
    "FFLLLLLLLLLCKKKEEAADDDDDEEKKKNMMMMMMMMFF",
    "FFLLLLLLLLLCKKKEEDDCCCDDEEKKKNMMMMMMMMFF",
    "FFLLLLLLLLLCKKEEDDCCCCCDDEEKKNMMMMMMMMFF",
    "FFLLLLLLLLLCKKEEDDCCBCCDDEEKKNMMMMMMMMFF",
    "FFLLLLLLLLLCKKEEDCCBBBCCDEEKKNMMMMMMMMFF",
    "FFLLLLLLLLLCKKEDDCCBBBCCDDEKKNMMMMMMMMFF",
    "FFLLLLLLLLLCKKEEDCCBBBCCDEEKKNMMMMMMMMFF",
    "FFLLLLLLLLLCKKEEDDCCBCCDDEEKKNMMMMMMMMFF",
    "FFLLLLLLLLLCKKEEDDCCCCCDDEEKKNMMMMMMMMFF",
    "FFLLLLLLLLLCKKKEEDDCCCDDEEKKKNMMMMMMMMFF",
    "FFLLLLLLLLLCKKKEEDDDDDDDEEKKKNMMMMMMMMFF",
    "FFLLLLLLLLLCKKKKEEEDDDEEEKKKKNMMMMMMMMFF",
    "FFLLLLLLLLLCKKKKKEEEEEEEKKKKKOMMMMMMMMFF",
    "FFLLLLLLLLPPPKKKKKEEEEEKKKKKOOPMMMMMMMFF",
    "FFLLLLLLPPPPPPKKKKKKKKKKKKKPOPPPPMMMMMFF",
    "FFLLLLPPPPPPPPPKKKKKKKKKKKPOOPPPPPPMMMFF",
    "FFLLPPPPPPPPPPPPPKKKKKKKPPPOPPPPPPPPPMFF",
    "FFPPPPPPPPPPPPPPPPKKKKKPPPOOPPPPPPPPPPFF",
    ".FFFPPPPPPPPPPPPPPPKKKPPPPOPPPPPPPPPPFF.",
    "..FFFPPPPPPPPPPPPPPPPPPPPOOPPPPPPPPPFF..",
    "....FFFPPPPPPPPPPPPPPPPPPOPPPPPPPPFFF...",
    ".....FFFPPPPPPPPPPPPPPPPOOPPPPPPPFFF....",
    ".......FFPPPPPPPPPPPPPPPOPPPPPPPFF......",
    "........FFFPPPPPPPPPPPPOOPPPPPFFF.......",
    ".........FFFPPPPPPPPPPPOPPPPPFFF........",
    "...........FFFPPPPPPPPOOPPPFFF..........",
    "............FFFPPPPPPPOPPPFFF...........",
    "..............FFPPPPPOOPPFF.............",
    "...............FFFPPPOPFFF..............",
    "................FFFPOOFFF...............",
    "..................FFOFF.................",
    "...................FFF..................",
    "....................F..................."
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
    // Breathing pale cyan magic glow inside the blue-violet crystal
    const g = 0.5 + 0.5 * Math.sin(t * Math.PI / 24);
    const rx = 5 + g * 3;
    const ry = 6.5 + g * 3.5;
    for (let j = -10; j <= 10; j++) {
      for (let i = -8; i <= 8; i++) {
        const d = (i * i) / (rx * rx) + (j * j) / (ry * ry);
        if (d <= 0.85) {
          const col = d < 0.18 ? "A" : (d < 0.4 ? "B" : (d < 0.65 ? "C" : "D"));
          dot(34 + i, 34 + j, col);
        }
      }
    }
    if (t >= 8 && t < 22) spark(34, 13, Math.round(3.5 * pulse(t, 8, 13, 15, 22)), "A");
    if (t >= 28 && t < 40) spark(20, 23, Math.round(2 * pulse(t, 28, 33, 34, 40)), "B");
    return canvas;
  };
})();
return magicstone_16bit;
},
function(){
const starfragment_16bit = (() => {
  // 星のかけら　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#fffbd0", "C": "#201729", "D": "#ad531d", "E": "#ffed76",
    "F": "#ffc523", "G": "#f79f2a", "H": "#d97a12"
  };

  const star = { x: 9, y: 10, rows: [
    "......................C.....................",
    ".....................CCC....................",
    "....................CCACC...................",
    "....................CCAACC..................",
    "....................CCAACC..................",
    "....................CCAAACC.................",
    "...................CCAAAACC.................",
    "...................CCAAAAACC................",
    "...................CCAAAAACC................",
    "...................CCAAAAABCC...............",
    "..................CCAAAAAABCC...............",
    "..................CCAAAAABBBCC..............",
    "..................CCAAAABBBBBCC.............",
    ".................CCAAAAAABBBBCC.............",
    ".................CCAAAABABBBBBCC............",
    ".................CCAAAABABBBBBCCC...........",
    "...............CCCCAAABBABBBBBDCCCC.C.......",
    ".........CCCCCCCCCAAABBBABBBBDDBECCCCCC.....",
    "....CCCCCCCCCCCAAADDBBBBABBBBDBEEEECACCC....",
    "..CCCCCCCAAAAAAAAAADDBBBABBBDBBEEEEEAAACC...",
    ".CCCAAAAAAAAAAAAABBBDDBBABBBDBEEEEEBBFAACC..",
    "CCAEEAAAAAAAAAABBBBBBDDBAABDBBEEEBBBEFFCC...",
    ".CCCEEEEEEAAABBBBBBBBBDDAAADBEEBBEEEFFCC....",
    "..CCCCEEEEEEEEEAAABBBBBAAAAABBBEEEEFFFCC....",
    "....CCCCEEEEEEEEEEEEAAAAAAAAAEEEEEEFFCC.....",
    "......CCCEEEEEEEEEEEEEAAAAAAAEEEEEFFFCC.....",
    "........CCCEEEEEEEEEEEAAAAAAAGGDDFFFCC......",
    ".........CCCEEEEEEEEEDBAAAAAGGGGGGGGCC......",
    "...........CCCEEEEEDDBBBAAAHGGGGGGGGCC......",
    "............CCCEEDBEEEEBEDHHHGGGGGGGGCC.....",
    "..............CCEEEEEEBEEEHHHHGGGGGGGCC.....",
    "..............CCEEEEEEBEEEHHHHHGGGGGGCC.....",
    "..............CCEEEEEBEEEEHHHHHHGGGGGGCC....",
    "..............CCEEEEBBEEEFHHHHHHHGGGGGCC....",
    ".............CCEEEEEBEEFFFDHHHHHHHGGGGGCC...",
    ".............CCEEEEBBFFFFFDHHHHHHHHGGGGCC...",
    ".............CCEEEFBFFFFFFCCHHHHHHHHGGGCC...",
    ".............CCFFFBFFFFFFCCCCCHHHHHHHGGGCC..",
    ".............CCFFFBFFFFFCC..CCCCHHHHHHGGCC..",
    ".............CCFFBFFFFCCC.....CCCCHHHHGGCC..",
    ".............CCFBBFFFCCC........CCCCHHHGGCC.",
    "............CCFFBFFFCC............CCCCHHGCC.",
    "............CCFBBFGCC...............CCCCCGCC",
    "............CCFBGCCC..................CCCCC.",
    "............CCBBCCC......................C..",
    "............CCBCC...........................",
    ".............CCC............................",
    "..............C............................."
  ] };

  const mask = { x: 11, y: 12, rows: [
    "....................E...................",
    "....................EE..................",
    "....................EE..................",
    "....................EEE.................",
    "...................EEEE.................",
    "...................EEEEE................",
    "...................EEEEE................",
    "...................EEEEEE...............",
    "..................EEEEEEE...............",
    "..................EEEEEEEE..............",
    "..................EEEEEEEEE.............",
    ".................EEEEEEEEEE.............",
    ".................EEEEEEEEEEE............",
    ".................EEEEEEEEEEE............",
    ".................EEEEEEEEEEEE...........",
    "................EEEEEEEEEEEEEEE.........",
    ".............EEEEEEEEEEEEEEEEEEEE.E.....",
    ".......EEEEEEEEEEEEEEEEEEEEEEEEEEEEEE...",
    "..EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE..",
    "EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE...",
    "..EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE....",
    "....EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE....",
    "......EEEEEEEEEEEEEEEEEEEEEEEEEEEEE.....",
    ".......EEEEEEEEEEEEEEEEEEEEEEEEEEEE.....",
    ".........EEEEEEEEEEEEEEEEEEEEEEEEE......",
    "..........EEEEEEEEEEEEEEEEEEEEEEEE......",
    "............EEEEEEEEEEEEEEEEEEEEEE......",
    ".............EEEEEEEEEEEEEEEEEEEEEE.....",
    "..............EEEEEEEEEEEEEEEEEEEEE.....",
    "..............EEEEEEEEEEEEEEEEEEEEE.....",
    "..............EEEEEEEEEEEEEEEEEEEEEE....",
    "..............EEEEEEEEEEEEEEEEEEEEEE....",
    ".............EEEEEEEEEEEEEEEEEEEEEEEE...",
    ".............EEEEEEEEEEEEEEEEEEEEEEEE...",
    ".............EEEEEEEEEEE..EEEEEEEEEEE...",
    ".............EEEEEEEEEE.....EEEEEEEEEE..",
    ".............EEEEEEEEE........EEEEEEEE..",
    ".............EEEEEEE............EEEEEE..",
    ".............EEEEEE...............EEEEE.",
    "............EEEEEE..................EEE.",
    "............EEEEE......................E",
    "............EEE.........................",
    "............EE..........................",
    "............E..........................."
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
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 2.0);
    paint(star, 0, dy);
    const pos = 30 + ((t * 1.8) % 72);
    sheen(mask, pos, 0.7, 2.5, { "E": "A" }, 0, dy);
    const tips = [[31, 13], [12, 29], [22, 54], [48, 52]];
    tips.forEach(([tx, ty], i) => {
      const k = (t - i * 11 + 48) % 48;
      if (k < 10) spark(tx, ty + dy, Math.round(2.5 * pulse(k, 0, 4, 5, 10)), "A");
    });
    return canvas;
  };
})();
return starfragment_16bit;
},
function(){
const magicdust_16bit = (() => {
  // 魔法の粉　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#ffe0eb", "C": "#e0ffff", "D": "#ffa8c4", "E": "#99f4ff",
    "F": "#201729", "G": "#8a234c", "H": "#f2729a", "I": "#0f7291", "J": "#38dcf5"
  };

  const mound = { x: 10, y: 16, rows: [
    "........................F........................",
    ".......................FFF.......................",
    "......................FFBFF......................",
    ".....................FFCBCFF.....................",
    "....................FFBCBCBFF....................",
    "...................FFDBCBCBGFF...................",
    "..................FFBHBCBCBIIFF..................",
    "..................FFBHBCBCBGIFF..................",
    ".................FFBHBEJCJIIIGFF.................",
    "................FFDBJBHHDCHIGIGFF................",
    "................FFHHHJDHEHHIGIIFF................",
    "...............FFDHBBDHEJHJIIIIIFF...............",
    "..............FFBCDHJCBDJHEEGIIIIFF..............",
    "..............FFBDDDDHJJEJHJIIGIGFF..............",
    ".............FFHHCJBHDJBCBDJHGIIGIFF.............",
    ".............FFJHDHHEHHHJHHDCIGIGIFF.............",
    "............FFDHDEDHBHDHDDCEJGIIIGIFF............",
    "...........FFHBDHHJEEHJCCHJHEBGIIIIIFF...........",
    "...........FFBHBHHHHHEEBHEEJJDIGIGGIFF...........",
    "..........FFHCJEDBJDDHHEHJBHJHIIIIGIIFF..........",
    ".........FFDDDDECBDCHCHDBEJHDJIGIGIIIGFF.........",
    ".........FFBJEHHDBEBBDCJHBEJJEHGIIGGIIFF.........",
    "........FFHDDHHEJHHJJJHHHJHBBJJGIGIIIIIFF........",
    "........FFHBHHHHDHJEDBJJJJHCDCJIIIIGIGGFF........",
    ".......FFDDCEJEHJJHHJDDJHDCJHJCBGIIGIIIIFF.......",
    "......FFDHHHBJDHCEHEEHHJCHDJBCJIIIIIIGIGGFF......",
    "......FFDHHEHHJBHCBHDHDCCJJEJJHJGIIGIIIIIFF......",
    ".....FFHHBHJDEHDCCBBEEEDHHCJBHBJBGGIIIIGIIFF.....",
    ".....FFHDBCHHDDJHHDBEEBHJJBEEBHEHIIIGIIGIIFF.....",
    "....FFHECBHJBBEDHECDDJEHJHHCJHEJHIGIGGIGIGIFF....",
    "...FFHHHHHEHHBHJHHBJCJHDEJJHJEDEHHGIGIIIGGIIFF...",
    "...FFBHDDJHBDHJCHJBEBHJHBJCHEJEHCDGIGIIGIIIGFF...",
    "..FFHJBDHHDCHHJCBDJEDJBCJHEDCHHEDIIIGIGIIGIGIFF..",
    "..FFJHJDCDBHEHHDCDJDDJJDHJCHJEEHEHIIGGIIIGIIIFF..",
    ".FFBHDDDJCHJEJJHBBHEDBHJDJHHCJCJJEDIIIGIGIIGGIFF.",
    "FFDHHJJCBBDBDDHHCHBCDBBJHECHHHEDJBHIIGIIIGIIIGIFF",
    ".FFFFFJBHJCBEEHHEHEHDHJEHDJCJCJBJEIGIIGIGIIFFFFF.",
    "..FFFFFFHHDDEJHCCEJHEHDHHJHDHCJDHECIIIGIIFFFFFF..",
    "......FFFEJHBHHDDHHDDHJEJHDEHJCJEJHBIGGGFFF......",
    "........FFFEBJJDDJDHEHBJDDCJBCJDHCJBIIFFF........",
    ".........FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.........",
    "...........FFFFFFFFFFFFFFFFFFFFFFFFFFF..........."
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
    paint(mound);
    // Surface granules twinkling sequentially
    const tw = [
      [26, 40, "A"], [38, 35, "C"],
      [31, 47, "B"], [44, 46, "A"],
      [20, 49, "B"], [35, 29, "C"],
      [48, 50, "A"]
    ];
    tw.forEach(([sx, sy, c], i) => {
      const k = (t + i * 7) % 48;
      if (k < 10) spark(sx, sy, k >= 3 && k <= 6 ? 1 : 0, c);
    });
    // Tiny glowing magic motes floating up from peak and fading away
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 12) % 48;
      if (k < 30) {
        const p = k / 30;
        const mx = 34 + Math.round(Math.sin(p * 6 + i * 2) * (2.5 + p * 3));
        const my = 18 - Math.round(p * 13);
        const col = i % 2 === 0 ? (p < 0.5 ? "B" : "D") : (p < 0.5 ? "C" : "E");
        dot(mx, my, col);
        if (p < 0.35) dot(mx + 1, my, col);
      }
    }
    return canvas;
  };
})();
return magicdust_16bit;
},
function(){
const ethercrystal_16bit = (() => {
  // エーテル結晶　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#201729", "C": "#e0ffff", "D": "#18a9c9", "E": "#99f4ff",
    "F": "#0f7291", "G": "#38dcf5", "H": "#0a435c"
  };

  const cluster = { x: 11, y: 9, rows: [
    "........................B........................",
    ".......................BBB.......................",
    "......................BBABB......................",
    ".....................BBCADBB.....................",
    "....................BBCAEDDBB....................",
    "...................BBCCAEEDDBB...................",
    "..................BBCCCAEEDDDBB..................",
    ".................BBCCCAAEEDDDDBB.................",
    "................BBCCCCAEEEDDDDDBB................",
    "...............BBECCCCAEEEEDDDDFBB...............",
    "...............BBEEECCAEEEEDDFFFBB...............",
    "...............BBEEEAAGGGGGFFFFFBB...............",
    ".....BBB.......BBEEEAEGGGGGFFFFFBB.......BBB.....",
    "....BBBBBB.....BBEEEAEGGGGGFFFFFBB.....BBBBBB....",
    "...BBADDBBBB...BBEEEAEGGGGGFFFFFBB...BBBBCAABB...",
    "..BBCAEDDDBBB..BBEEEAEGGGGGFFFFFBB..BBBCCCADDBB..",
    "..BBCAEEDDDDBB.BBEEEAEGGGGGFFFFFBB.BBCCCCAEDDBB..",
    ".BBCCAEEDDDDDBBBBEEEAEGGGGGFFFFFBBBBCCCCAAEDDDBB.",
    ".BBCCCAEEDDDFFBBBEEEAEGGGGGFFFFFBBBEECCCAEEDDDBB.",
    "BBCCCCAEEEDFFFBBBEEEAEGGGGGFFFFFBBBEEACAEEEDDDDBB",
    "BBCCCCAEEGFFFFFBBEEEAEGGGGGFFFFFBBEEEAAGEEEDDDDBB",
    "BBEEAEAGGGFFFFFBBEEEAEGGGGGFFFFFBBEEEAEGGGGFFFFBB",
    "BBEEEAGGGGGFFFFBBEEEAEGGGGGFFFFFBBEEAEGGGGGFFFFBB",
    "BBEEEAEGGGGFFFFBBEEEAEGGGGGFFFFFBBEEAEGGGGFFFFFBB",
    ".BBEEAEGGGGGFFFBBEEEAEGGGGGFFFFFBBEAAGGGGGFFFFBB.",
    ".BBEEEAEGGGGFFFBBEEEAEGGGGGFFFFFBBEAEGGGGFFFFFBB.",
    "..BBEEAEGGGGFFFBBEEEAEGGGGGFFFFFBBEAEGGGGFFFFBB..",
    "..BBEEAEGGGGGFFBBEEEAEGGGGGFFFFFBBAAGGGGGFFFFBB..",
    "..BBEEEAEGGGGFFBBEEEAEGGGGGFFFFFBBAEGGGGFFFFFBB..",
    "...BBEEAEGGGGFFBBEEEAEGGGGGFFFFFBBAEGGGGFFFFBB...",
    "...BBEEAAGGGGGFBBEEEAEGGGGGFFFFFBBEGGGGGFFFFBB...",
    "...BBEEEAEGGGGFBBEEEAEGGGGGFFFFFBBEGGGGFFFFFBB...",
    "....BBEEAEGGGGFBBEEEAEGGGGGFFFFFBBEGGGGFFFFBB....",
    "....BBEEAAGGGGGBBEEEAEGGGGGFFFFFBBGGGGGFFFFBB....",
    "....BBEEEAEGGGGBBEEEEEGGGGGFFFFFBBGGGGFFFFFBB....",
    ".....BBEEAEGGGGBBEEEEEGGGGGFFFFFBBGGGGFFFFBB.....",
    ".....BBEEAAGGGGBBEEEEEGGGGGFFFFFBBGGGGFFFFBB.....",
    ".....BBEEEAEGGGBBEEEEEGGGGGFFFFFBBGGGFFFFFBB.....",
    "......BBEEEEGGGBBEEEEEGGGGGFFFFFBBGGGFFFFBB......",
    "......BBEEEEEGGBBEEEEEGGGGGFFFFFBBGGFFFFFBB......",
    "......BBEEEEEGDBBEEEGGDDDDDHHFFFBBDGFFFFFBB......",
    ".......BBEEEGDDBBEGGGGDDDDDHHHHFBBDDHFFFBB.......",
    ".......BBEEGGGDDBBGGGGGDDDHHHHHBBDDHHHFFBB.......",
    "........BBGGGGGDDBBGGGGDDDHHHHBBDDHHHHHBB........",
    ".........BBGGGGDDHBBGGGDDDHHHBBGDDHHHHBB.........",
    "..........BBBGGGDHHBBGGDDDHHBBGGDHHHBBB..........",
    "...........BBBBGGHBBBBGGDHHBBBBGHHBBBB...........",
    ".............BBBBBB..BBGDHBB..BBBBBB.............",
    "...............BBB....BBDBB....BBB...............",
    ".......................BBB.......................",
    "........................B........................"
  ] };

  const cMask = { x: 28, y: 11, rows: [
    ".......G.......",
    "......GGG......",
    ".....GGGGG.....",
    "....GGGGGGG....",
    "...GGGGGGGGG...",
    "..GGGGGGGGGGG..",
    ".GGGGGGGGGGGGG.",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGG",
    ".GGGGGGGGGGGGG.",
    "..GGGGGGGGGGG..",
    "...GGGGGGGGG...",
    "....GGGGGGG....",
    ".....GGGGG.....",
    "......GGG......",
    ".......G......."
  ] };

  const lMask = { x: 13, y: 23, rows: [
    "...GGG.............",
    "..GGGGGG...........",
    "..GGGGGGGG.........",
    ".GGGGGGGGGG........",
    ".GGGGGGGGGGG.......",
    "GGGGGGGGGGGG.......",
    "GGGGGGGGGGGGG......",
    "GGGGGGGGGGGGG......",
    "GGGGGGGGGGGGG......",
    "GGGGGGGGGGGGGG.....",
    ".GGGGGGGGGGGGG.....",
    ".GGGGGGGGGGGGG.....",
    "..GGGGGGGGGGGGG....",
    "..GGGGGGGGGGGGG....",
    "..GGGGGGGGGGGGG....",
    "...GGGGGGGGGGGGG...",
    "...GGGGGGGGGGGGG...",
    "...GGGGGGGGGGGGG...",
    "....GGGGGGGGGGGGG..",
    "....GGGGGGGGGGGGG..",
    "....GGGGGGGGGGGGG..",
    ".....GGGGGGGGGGGGG.",
    ".....GGGGGGGGGGGGG.",
    ".....GGGGGGGGGGGGGG",
    "......GGGGGGGGGGGGG",
    "......GGGGGGGGGGGGG",
    "......GGGGGGGGGGGGG",
    ".......GGGGGGGGGGGG",
    ".......GGGGGGGGGGG.",
    "........GGGGGGGGGG.",
    ".........GGGGGGGG..",
    "...........GGGGGG..",
    ".............GGG..."
  ] };

  const rMask = { x: 39, y: 23, rows: [
    ".............GGG...",
    "...........GGGGGG..",
    ".........GGGGGGGG..",
    "........GGGGGGGGGG.",
    ".......GGGGGGGGGGG.",
    ".......GGGGGGGGGGGG",
    "......GGGGGGGGGGGGG",
    "......GGGGGGGGGGGGG",
    "......GGGGGGGGGGGGG",
    ".....GGGGGGGGGGGGGG",
    ".....GGGGGGGGGGGGG.",
    ".....GGGGGGGGGGGGG.",
    "....GGGGGGGGGGGGG..",
    "....GGGGGGGGGGGGG..",
    "....GGGGGGGGGGGGG..",
    "...GGGGGGGGGGGGG...",
    "...GGGGGGGGGGGGG...",
    "...GGGGGGGGGGGGG...",
    "..GGGGGGGGGGGGG....",
    "..GGGGGGGGGGGGG....",
    "..GGGGGGGGGGGGG....",
    ".GGGGGGGGGGGGG.....",
    ".GGGGGGGGGGGGG.....",
    "GGGGGGGGGGGGGG.....",
    "GGGGGGGGGGGGG......",
    "GGGGGGGGGGGGG......",
    "GGGGGGGGGGGGG......",
    "GGGGGGGGGGGG.......",
    ".GGGGGGGGGGG.......",
    ".GGGGGGGGGG........",
    "..GGGGGGGG.........",
    "..GGGGGG...........",
    "...GGG............."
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
    paint(cluster);
    // White light pulse racing upward: center pillar first, then flanking side pillars!
    const drawBand = (m, start) => {
      const k = t - start;
      if (k >= 0 && k < 18) {
        const y = 56 - k * 2.8;
        const rows = m.rows;
        for (let j = 0; j < rows.length; j++) {
          const py = m.y + j;
          if (Math.abs(py - y) <= 3) {
            const row = rows[j];
            for (let i = 0; i < row.length; i++) {
              if (row[i] !== ".") dot(m.x + i, py, Math.abs(py - y) < 1.3 ? "A" : "C");
            }
          }
        }
      }
    };
    drawBand(cMask, 2);
    drawBand(lMask, 16);
    drawBand(rMask, 16);
    if (t >= 16 && t < 24) spark(35, 11, Math.round(2 * pulse(t, 16, 19, 20, 24)), "A");
    if (t >= 30 && t < 38) { spark(16, 23, 1, "A"); spark(54, 23, 1, "A"); }
    return canvas;
  };
})();
return ethercrystal_16bit;
},
function(){
const darkcrystal_16bit = (() => {
  // 闇の結晶　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#f5dcff", "C": "#dc9eff", "D": "#ae5beb", "E": "#7a2eb8",
    "F": "#201729", "G": "#886eb8", "H": "#3b2e59", "I": "#594582", "J": "#141021",
    "K": "#241c38", "L": "#4a1d75"
  };

  const crystal = { x: 11, y: 7, rows: [
    ".......................F......................",
    "......................FFF.....................",
    ".....................FFDFF....................",
    "....................FFDGHFF...................",
    "...................FFDDGHHFF..................",
    "...................FFDIGHHFF..................",
    "..................FFDIGHHHHFF.................",
    ".................FFDDIGHHHHHFF................",
    ".................FFDIIGHHHHHHFF...............",
    "................FFDIIIGHHHHHHFF...............",
    "...............FFDDIIIGHHHHHHHFF..............",
    "..............FFIDIIIGGHHHHHHHHFF.............",
    "..............FFDIIIIGHHHHHHHHHHFF.FF.........",
    ".............FFDDIIIIGHHHHHHHHHHFFFFFF........",
    "............FFIDIIIIIGHHHHHHHHHHHFFEJFF.......",
    "..........FFFFDIIIIIIGHHHHHHHHHHHHFJEEFFF.....",
    ".........FFFFDDIIIIIIGHHHHHHHHHHHHHJJEEFFF....",
    ".......FFFDJIDIIIIIIGGHHHHHHHHHHHHHJJJJEKFF...",
    "......FFFDJIDIIIIIIIGHHHHHHHHHHHHJJJJJJKEEFF..",
    ".....FFDDJJJKIIIIIIIGLLLLLHHHHHJJJJJJJJKKEEFF.",
    "....FFDDJJJJKKIIIIIIGEEEEELHHJJJJJJJJJJKKKKEFF",
    "..FFFDDHJJJJKKKIIIILGEEEEEELJJJJJJJJJJJKKKKKFF",
    ".FFFDHHHJJJJKKKKIILEGEDDDEEELJJJJJJJJJJKKKKKFF",
    "FFHDHHHHJJJJKKKKKILGEDDDDDEELJJJJJJJJJJKKKKKFF",
    ".FFHHHHHJJJJKKKKKKLGDDCCCDDELJJJJJJJJJJKKKKKFF",
    ".FFHHHHHJJJJKKKKKLEGDCCCCCDEELJJJJJJJJJKKKKFF.",
    ".FFHHHHHJJJJKKKKKLEEDCBBBCDEELJJJJJJJJJKKKKFF.",
    "..FFHHHHJJJJKKKKKLEDDCBBBCDDELJJJJJJJJJKKKKFF.",
    "..FFHHHHJJJJKKKKKLEEDCBBBCDEELJJJJJJJJJKKKKFF.",
    "..FFHHHHJJJJKKKKKLEEDCCCCCDEELJJJJJJJJJKKKFF..",
    "...FFHHHJJJJJKKKKKLEDDCCCDDELJJJJJJJJJJKKKFF..",
    "...FFHHHJJJJJKKKKKLEEDDDDDEELJJJJJJJJJJKKKFF..",
    "...FFHHHJJJJJKKKKKLEEEDDDEEELJJJJJJJJJJKKKFF..",
    "....FFHHJJJJJKKKKKKLEEEEEEELJJJJJJJJJJJKKFF...",
    "....FFHHJJJJJKKKKKKJLEEEEELJJJJJJJJJJJJKKFF...",
    "....FFHHJJJJJKKKKKKJJLLLLLJJJJJJJJJJJJJKKFF...",
    ".....FFHJJJJJKKKKKKJJJJJJJJJJJJJJJJJJJJKKFF...",
    ".....FFHJJJJJKKKKKKJJJJJJJJJJJJJJJJJJJJKFF....",
    ".....FFHJJJJJKKKKKKJJJJJJJJJJJJJJJJJJJJKFF....",
    "......FFJJJJJKKKKKKJJJJJJJJJJJJJJJJJJJJKFF....",
    "......FFJJJJJKKKKKKJJJJJJJJJJJJJJFFFJJJKFF....",
    "......FFJJJFFJJJJJJJJJJJJJJJJJJJFFFFFFFFF.....",
    ".......FFFFFFFJJJJJJJJJJJJJJJJJJFF..FFFF......",
    "........FFF..FFJJJJJJJJJJJJJJJJFF.............",
    "..............FFJJJJJJJJJJJJJJFF..............",
    "...............FFJJJJJJJJJJJJFF...............",
    "................FFJJJJJJJJJJFF................",
    ".................FFJJJJJJJJFF.................",
    "..................FFJJJJJJFF..................",
    "...................FFJJJJFF...................",
    "....................FFJJFF....................",
    ".....................FFFF.....................",
    "......................FF......................"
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
    paint(crystal);
    // Slow pulsing eerie violet core glow
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 24);
    const rx = 4.2 + glow * 2.6;
    const ry = 6.2 + glow * 3.2;
    for (let j = -10; j <= 10; j++) {
      for (let i = -7; i <= 7; i++) {
        const d = (i * i) / (rx * rx) + (j * j) / (ry * ry);
        if (d <= 0.9) {
          const c = d < 0.2 ? "B" : (d < 0.45 ? "C" : (d < 0.72 ? "D" : "E"));
          dot(34 + i, 34 + j, c);
        }
      }
    }
    // Shifting purple reflection highlights on obsidian rims
    if (glow > 0.45) {
      dot(23, 25, "C"); dot(24, 23, "C");
      dot(14, 29, "C"); dot(53, 26, "D");
    }
    if (glow > 0.8) spark(34, 34, 2, "A");
    return canvas;
  };
})();
return darkcrystal_16bit;
},
function(){
const holybranch_16bit = (() => {
  // 聖なる枝　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    "A": "#fffefb", "B": "#fffbd0", "C": "#201729", "D": "#ffed76", "E": "#ffc523",
    "F": "#d97a12", "G": "#f79f2a", "H": "#c3cde6", "I": "#5b668c"
  };

  const branch = { x: 10, y: 9, rows: [
    "......................................CCCCC...........",
    "...................................CCCCCCCCC..........",
    "..................................CCCCCCCCCCC.........",
    ".................................CCCCCCCCCCCCC........",
    "................................CCCCCCDDDBECCCC.......",
    "...............................CCCCBDDDDBDFCCCC.......",
    "..............................CCCCBDDDDEBGFCCCC.......",
    "..............................CCCCBDDDEBBGFCCCC.......",
    "...........CCC...............CCCCBDDDEEBGGFFCCCC......",
    "..........CCCCC..............CCCCBDDDEBBCCCCCCCC......",
    ".........CCEEECC.............CCCCBBDDBBCCCCCCCCCC.....",
    "........CCEEEEECC.............CCCCBDDBCCBBBBBBCCCC....",
    "........CCEBEEECC.............CCCCBDBCCBBDDDDDDCCCC...",
    "........CCEEEEECC.............CCCCBDCCBDDDDDDDDDCCCC..",
    "........CCEEEEECC.............CCCCBCCBDDDEEEEEDDDCCCC.",
    "........CCEEEEECC.............CCCCCCBBBBBBBDDDDEBBCCCC",
    ".........CCEEECC.............CCCAACCCGEEEEEBBBBBEBCCCC",
    "..........CCCACC............CCAACHICCCGGGGGGGGGFFCCCC.",
    "...........CCACC...........CCCAHHIICCCCGGGGGGGFFCCCC..",
    "...........CCHACC.........CCAAHIICCCCCCGGGGFFFFCCCC...",
    "...........CCHACC........CCCAHHICCC.CCCCFFFFFCCCCC....",
    "............CCACC.......CCAAHIICC....CCCCCCCCCCCC.....",
    "............CCHACC......CCAHCICC......CCCCCCCCCC......",
    "............CCHACC.....CCAHIICC........CCCCCCCC.......",
    ".............CCACC....CCAHHICC..........CCCCC.........",
    ".............CCHACC..CCAAHICC.........................",
    "..............CCACC.CCAHHICC..........................",
    "..............CCAHCCCAAHIICC..........................",
    "...............CCACCAAHICCC...........................",
    "...............CCAHAAHIICC............................",
    "................CCHAHIICC.............................",
    "................CCAHIICC..............................",
    "...............CCAHCICC...............................",
    "..............CCAACICC................................",
    ".............CCAACICC.................................",
    "............CCAAHIICC.................................",
    "...........CCAAHIICC..................................",
    "..........CCAAHIICC...................................",
    "........CCCAAHIICC....................................",
    ".......CCCAAHIICC.....................................",
    "......CCAAAHIICC......................................",
    "....CCCAAHHIICC.......................................",
    "...CCCAAHIIICC........................................",
    "..CCAAHHIICCC.........................................",
    ".CCAAHHIICCC..........................................",
    "CCHHHIICCC............................................",
    ".CCHIICCC.............................................",
    "..CCCCC...............................................",
    "...CCC................................................"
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
    paintRot(branch, 16, 52, ang);
    if (t >= 2 && t < 16) spark(49, 13, Math.round(2.5 * pulse(t, 2, 7, 9, 16)), "A");
    if (t >= 18 && t < 32) spark(56, 25, Math.round(2 * pulse(t, 18, 23, 25, 32)), "B", "A");
    if (t >= 30 && t < 44) spark(22, 18, Math.round(2 * pulse(t, 30, 35, 37, 44)), "A");
    return canvas;
  };
})();
return holybranch_16bit;
}
]);
