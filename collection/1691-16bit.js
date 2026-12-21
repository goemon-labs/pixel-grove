window.pixelBatch("1691-16bit",[
function(){
const battle_16bit = (() => {
  // 戦闘　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    A: "#accafa", C: "#def3ff", W: "#ffffff", M: "#871742",
    E: "#c31838", R: "#fa3447", P: "#ff8a79", H: "#773520",
    O: "#e67926", G: "#ffbf24", Y: "#fff18b", F: "#fff4d0",
    b: "#1252ba", c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };

  const sword = { x: -26, y: -24, rows: [
    "..............................................KKKK.",
    "...........................................KKKKKKKK",
    "........................................KKKKKKKDDKK",
    "......................................KKKKKKDDCCDKK",
    ".....................................KKKKDCCCWWSDKK",
    "....................................KKKDCCWWWWSDKKK",
    "...................................KKKDCWWWWWSSDKK.",
    "..................................KKKDCCWWWWSSSDKK.",
    ".................................KKKDCWWWWWSSSDDKK.",
    "................................KKKDCWWWCWAASSDKKK.",
    "...............................KKKDCWWWCCAAASDDKK..",
    "..............................KKKDCWWWCCAAASSDDKK..",
    ".............................KKKDCWWWCCAAASBDDKKK..",
    "............................KKKDCWWWCCAAASBDDKKK...",
    "...........................KKKDCWWWWCAAASBDDKKK....",
    "..........................KKKDCWWWWCAAASBDDKKK.....",
    ".........................KKKDCWWWWCAAASBDDKKK......",
    "........................KKKDCWWWWCAAASBDDKKK.......",
    ".......................KKKDCWWWWCAAASBDDKKK........",
    "......................KKKDCWWWWCAAASBDDKKK.........",
    ".....................KKKDCWWWWCAAASBDDKKK..........",
    "....................KKKDCWWWWCAAASBDDKKK...........",
    "...................KKKDCWWWWCAAASBDDKKK............",
    "..................KKKDCWWWWCAAASBDDKKK.............",
    ".................KKKDCWWWWCAAASBDDKKK..............",
    "......KKK.......KKKDCWWWWCAAASBDDKKK...............",
    ".....KKKKK.....KKKDCWWWWCAAASBDDKKK................",
    "....KKKHKKKK..KKKDCWWWWCAAASBDDKKK.................",
    "....KKHOHKKKKKKKDCWWWWWAAASBDDKKK..................",
    "...KKKHGGHHKKKKDCWWWWWAAASBDDKKK...................",
    "...KKHOGGGOHKKDCWWWWWAAASBDDKKK....................",
    "...KKKHOGYYOHOOOWWWWAAASBDDKKK.....................",
    "....KKKOOYGGGGGGGOWAAASBDDKKK......................",
    ".....KKHOOGYYcccGOOAASBDDKKK.......................",
    ".....KKKOGGYdddnHGOSSBDDKKK........................",
    "......KKKGGHbnnnbHOHBDDKKK.........................",
    "......KKKGGHHnnnHHOHDDKKK..........................",
    ".....KKKMHGHHHbHHHOHDKKK...........................",
    "....KKKMMRGGHHHHHOHHKKK............................",
    "...KKKMMRPHHHHHHHHHOHKKK...........................",
    "..KKKYYYPREHHHHHHHGGOHKKK..........................",
    ".KKKFFFYYEEEEHHHOOGGGHHKKK.........................",
    "KKKOFFFYYOEEMMMKHHOGGGHHKK.........................",
    "KKHOFFFYYOHMMMKKKHHOGGHKKK.........................",
    "KKHOOYYYOOHMMKKKKKKHHHKKK..........................",
    "KKHHOOOOOHHMKKK.KKKKHKKK...........................",
    "KKKHHOOOHHMKKK....KKKKK............................",
    ".KKKHHHHHMKKK......KKK.............................",
    "..KKKHHHKKKK.......................................",
    "...KKKKKKKK........................................",
    "....KKKKK.........................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 33, 1, 1);
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const draw = pulse(t, 3, 10, 11, 16);
    const hit = pulse(t, 15, 17, 18, 24);
    const angle = -.52 * draw + .038 * hit;
    const shift = Math.round(hit * 2 - draw * 13);
    const reach = 1 - .15 * draw;
    const c = Math.cos(angle) / reach, s = Math.sin(angle) / reach;
    for (const side of [1, -1]) {
      for (let y = -32; y <= 32; y++) {
        for (let x = -32; x <= 32; x++) {
          const u = Math.round((x - shift) * c + y * s) - sword.x;
          const v = Math.round(y * c - (x - shift) * s) - sword.y;
          if (u >= 0 && v >= 0 && v < sword.rows.length && u < sword.rows[0].length) {
            dot(side * x, y, sword.rows[v][u]);
          }
        }
      }
    }
    if (t >= 16 && t <= 23) {
      const burst = pulse(t, 15, 17, 18, 24);
      const radius = Math.round(6 + (t - 16) * 1.75);
      for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) {
        const u = dx * radius, v = dy * radius;
        disk(u, v, Math.max(1, Math.round(burst * 2)), "O");
        shine(u, v, Math.max(1, Math.round(burst * 3)), "Y");
        dot(u, v, "W");
      }
      if (t <= 19) {
        disk(0, 0, Math.round(4 * burst), "G");
        shine(0, 0, Math.round(6 * burst));
      }
    }
    return canvas;
  };
})();
return battle_16bit;
},
function(){
const inventory_16bit = (() => {
  // 持ち物　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", W: "#fffefa", j: "#541f25",
    H: "#7e3823", J: "#ab4e27", O: "#cd702f", T: "#ec9345",
    G: "#ffbf55", Y: "#fff393", I: "#ffd588", F: "#fff1c0",
    a: "#1b2b61", b: "#1a54b2", c: "#198be8", d: "#55cdff",
    n: "#bdffff"
  };

  const pouch = { x: -26, y: -12, rows: [
    "....................KKKKKKKKKKKKK....................",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    ".........KKKKKKKKKKKKDDDDDDDDDDDKKKKKKKKKKKK.........",
    ".......KKKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKK.......",
    ".....KKKKKDDDDDDDDDDDjjjjjjjjjjjDDDDDDDDDDDKKKKK.....",
    "....KKKKDDDDDDjjjjjjjjjjjjjjjjjjjjjjjjjDDDDDDKKKK....",
    "....KKDDDDDjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjDDDDDKK....",
    "...KKKDDDjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjDDDKKK...",
    "...KKDDDjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjDDDKK...",
    "...KKKDjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjDKKK...",
    "..KKKHDDjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjDDHKKK..",
    "..KKHOOODjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjDOOOHKK..",
    ".KKKJJJJOODjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjDOOJJJJKKK.",
    "KKKJOOOJJOOOOOjjjjjjjjjjjjjjjjjjjjjjjjjOOOOOJOOOJJKKK",
    "KKHOOOOOJHOOOOOOOOOOOjjjjjjjjjjjOOOOOOOOOOOHOOOOOJHKK",
    "KKHOOOOOJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHOOOOOJHKK",
    "KKHGGGGGJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHOGGGGGHKK",
    "KKHGGGGGJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHOGGGGGHKK",
    "KKHGGGGGJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHOGGGGGHKK",
    "KKHOOOOOJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHOOOOOJHKK",
    "KKHOOOOOJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHOOOOOJHKK",
    "KKHOOOOOJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHOOOOOJHKK",
    "KKHOOOOOJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHOOOOOJHKK",
    "KKHOOOOOJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHOOOOOJHKK",
    "KKHJOOOJJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHJOOOJJHKK",
    "KKKHJJJJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHJJJJHKKK",
    ".KKKHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHKKK.",
    "..KKKDDHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHDDKKK..",
    "...KKKDDHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDDKKK...",
    "....KKKDDHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDDKKK....",
    ".....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.....",
    "......KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const lid = { x: -19, y: -25, rows: [
    "...............KKKKKKKKK...............",
    "..............KHJJJJJJJHK..............",
    ".....KKKKKKKKKHYYYYGGGGGHKKKKKKKKK.....",
    "....KHHHHHHHHHHOOHHHHHOJHHHHHHHHHHK....",
    "...KHTTTTTTTTTHOOHHHHHOJHOOOOOOOOOHK...",
    "..KHJJJJJTTTTTHJOHHHHHJJHTTTJJJJJJHHK..",
    ".KHJJJHHHHHHHHHHJJJJJJJHHHHHHHHHHJJHHK.",
    "KjJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJHjK",
    "KjJJHHJJJJJJJJJJJJJJJJJJJJJJJJJJJHHJHjK",
    "KjJJHHJJJJJJJJJJJJJJJJJJJJJJJJJJJHHJHjK",
    "KjJJHHJJJJJJJJJJJJJJJJJJJJJJJJJJJHHJHjK",
    "KjJJHHJJJJJJJJJJJJJJJJJJJJJJJJJJJHHJHjK",
    "KjJJHHJJJJJJJJJJJJJJJJJJJJJJJJJJJHHJHjK",
    "KjJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJHjK",
    "KjJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJHjK",
    "KjJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJHjK",
    "KjJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJHjK",
    "KjHJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjK",
    ".KjHJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjK.",
    "..KjHJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjK..",
    "...KjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjK...",
    "....KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const front = { x: -20, y: 1, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    ".KHHHHHHHHHHHHHHJJJJJJJJHHHHHHHHHHHHHHHK.",
    "KjJjjjjjjjjjjjjHOOOOOOOOOHjjjjjjjjjjjjHjK",
    "KjJJJJJJJJJJJJJOFFFFFYYYYOJJJJJJJJJJJJHjK",
    "KjJJJTIIIIIITTHGGGGTTGGGGOHTTTTTTTTTJJHjK",
    "KjJHOOOOOOOOOOHGGHHTTHHHGOHOOOOOOOOOJHHjK",
    "KjJHOGGOOOOOOOHGGHHTTHHHGOHOOOOOOOGGJHHjK",
    "KjJHOGGOOOOOOOHOGHHHHHHHOOHOOOOOOOGGJHHjK",
    "KjJHOOOOOOOOOOOHOOOOOOOOOHOOOOOOOOOOJHHjK",
    "KjJHOOOOOOOOOOOHHHHHHHHHHHOOOOOOOOOOJHHjK",
    "KjJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHHjK",
    "KjJHJOOJJJJJOOOOOOOOOOOOOOOOOJJJJOOJJHHjK",
    "KjJJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHJHjK",
    "KjHJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJHHjK",
    ".KjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjK.",
    "..KjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjK..",
    "...KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const slots = { x: -16, y: -17, rows: [
    "..HHHHHHHHHHHHHHHHHHHHHHHHHHHHH..",
    ".HYYYYYYYYYYYGGGGGGGGGGGGGGGGGGH.",
    "jOOHOOOOOHOOOHOOOOOHOOOHOOOOOHOHj",
    "jOHFFFFFFIHOHFFFFFFIHOHFFFFFFIHHj",
    "jOHFFFFFFIHOHFFFFFFIHOHFFFFFFIHHj",
    "jOHIIIIIIIHOHIIIIIIIHOHIIIIIIIHHj",
    "jOHIIIIIIIHOHIIIIIIIHOHIIIIIIIHHj",
    "jOHIIIIIIIHOHIIIIIIIHOHIIIIIIIHHj",
    "jOHIIIIIIIHOHIIIIIIIHOHIIIIIIIHHj",
    "jOHHOOOOOHHOHHOOOOOHHOHHOOOOOHHHj",
    "jOOHHHHHHHOOOHHHHHHHOOOHHHHHHHOHj",
    "jOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHj",
    "jOOHOOOOOHOOOHOOOOOHOOOHOOOOOHOHj",
    "jOHFFFFFFIHOHFFFFFFIHOHFFFFFFIHHj",
    "jOHFFFFFFIHOHFFFFFFIHOHFFFFFFIHHj",
    "jOHIIIIIIIHOHIIIIIIIHOHIIIIIIIHHj",
    "jOHIIIIIIIHOHIIIIIIIHOHIIIIIIIHHj",
    "jOHIIIIIIIHOHIIIIIIIHOHIIIIIIIHHj",
    "jOHIIIIIIIHOHIIIIIIIHOHIIIIIIIHHj",
    "jOHHOOOOOHHOHHOOOOOHHOHHOOOOOHHHj",
    "jOOHHHHHHHOOOHHHHHHHOOOHHHHHHHOHj",
    "jHOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHj",
    ".jHHHHHHHHHHHHHHHHHHHHHHHHHHHHHj.",
    "..jjjjjjjjjjjjjjjjjjjjjjjjjjjjj.."
  ] };

  const highlight = { x: -15, y: -16, rows: [
    ".abbbbbbba.",
    "abccccccbba",
    "acnWWWWnnba",
    "acnWWWWnnba",
    "acnnnnnnnba",
    "acnnnnnnnba",
    "acndddddnba",
    "acndddddnba",
    "abndddddnba",
    "aabbbbbbbaa",
    ".aaaaaaaaa."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 35, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const open = pulse(t, 3, 14, 38, 51);
    const move = pulse(t, 14, 23, 26, 34);
    stretch(lid, 0, -4, 1, .7 + .3 * open);
    paint(pouch);
    const y = Math.round(7 * (1 - open));
    paint(slots, 0, y);
    paint(highlight, Math.round(20 * move), y);
    paint(front);
    return canvas;
  };
})();
return inventory_16bit;
},
function(){
const cooldown_16bit = (() => {
  // 再使用待ち　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    C: "#def3ff", W: "#ffffff", a: "#12286e", c: "#108cf1",
    d: "#40cdff", n: "#9af4ff", f: "#39207b", g: "#5420c5",
    h: "#764af4", i: "#ac8afd"
  };

  const ringFace = { x: -24, y: -24, rows: [
    "...................KKKKKKKKKKK...................",
    "..............KKKKKKKKKKKKKKKKKKK................",
    "............KKKKKKKKBBBBBBBBBKKKKKK..............",
    "..........KKKKKWWWWWWSCCCCCBBBBBKKKKK............",
    ".........KKKKWWWWWWWWCCCCCCCCCCBBBKKKKK..........",
    "........KKKWWWWWWWWWWCBBBBBCCCCCCCBBKKKK.........",
    ".......KKKWWWWWWWWBBBBaaaaaBBBBCCCCBBBKKK........",
    "......KKKWWWWWWWBBaaaaaaaaaaaaaBBCCCCBBKKK.......",
    ".....KKKWWWWWWBBaaaaaaaaaaaaaaaaaBBCCCBBKKK......",
    "....KKKWWWWWWBaaaaaaaaaaaaaaaaaaaaaBBCCBBKKK.....",
    "...KKKWWWWWWBaaaaaaaaaaaaaaaaaaaaaaaBBCCBBKKK....",
    "...KKWWWWWWBaaaaaaaaaaaaaaaaaaaaaaaaaBBCCBDKK....",
    "...KKWWWWWBaaaaaaaaaaaaaaaaaaaaaaaaaaaBBCBBKKK...",
    "...KKWWWWBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBCCBBKK...",
    "..KKKWWWBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBCCBKKK..",
    "..KKSSCBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBCBBKK..",
    ".KKKSSCBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBCBBKKK.",
    ".KKDSCCBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBCCBDKK.",
    ".KKBSCBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBCBBKK.",
    ".KKBSCBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBCBBKK.",
    "KKKBCCBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBCCBKKK",
    "KKDBCBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBCBDKK",
    "KKDBCBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBCBDKK",
    "KKDBCBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBCBDKK",
    "KKDBCBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBCBDKK",
    "KKDBCBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBCBDKK",
    "KKDBCBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBCBDKK",
    "KKDBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBBBDKK",
    "KKKBBCBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBCBBKKK",
    ".KKDBCBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBCBDKK.",
    ".KKDBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBBDKK.",
    ".KKDBBCBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBCBBDKK.",
    ".KKKDBCBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBCBDKKK.",
    "..KKDBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBWBDKK..",
    "..KKKDBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBWWDKKK..",
    "...KKDDBCBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBWWDDKK...",
    "...KKKDBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaBBWBDKKK...",
    "....KKDDBBBBaaaaaaaaaaaaaaaaaaaaaaaaaBBWWDDKK....",
    "....KKKDDBBBBaaaaaaaaaaaaaaaaaaaaaaaBBWWDDKKK....",
    ".....KKKDDBBBBaaaaaaaaaaaaaaaaaaaaaBBWWDDKKK.....",
    "......KKKDDBSSBBaaaaaaaaaaaaaaaaaBBWWWDDKKK......",
    ".......KKKDDDSSCBBaaaaaaaaaaaaaBBCWWDDDKKK.......",
    "........KKKDDDSSSBBBBBaaaaaBBBBBBBDDDDKKK........",
    ".........KKKKDDDSSSSBBBBBBBBBBBBDDDDKKKK.........",
    "..........KKKKKDDDDDSSSSSSBBBDDDDDKKKKK..........",
    "............KKKKKDDDDDDDDDDDDDDDKKKKK............",
    "..............KKKKKKKDDDDDDDKKKKKKK..............",
    "................KKKKKKKKKKKKKKKKK................",
    "....................KKKKKKKKK...................."
  ] };

  const energy = { x: -17, y: -17, rows: [
    ".............hhhhhgf...............",
    "..........hhhhhhhhhhhggf...........",
    "........hhhhhhhhhhhhhhhggf.........",
    "......hhhhiiiiihhhhhhhhhhgff.......",
    ".....hhiiWWiihhhhhhhhhhhhhgff......",
    "....hhiiWWWhhhhhhhhhhhhhhhhgff.....",
    "....iiWWWWhhhhhhhhhhhhhhhhhggff....",
    "...hiWWWWhhhhhhdddcchhhhhhhhggff...",
    "..giWWWhhhhhddnnnddddchhhhhhgggf...",
    "..hiWWhhhhhdnnnnnnndddcchhhhhggff..",
    ".giiihhhhhdnnnnnnnnndddcchhhhgggf..",
    ".giiCCChhdnnnnncccnnndddcchhhgggff.",
    ".hiihhhhhdnnncccccccndddcchhhhggff.",
    ".hhihhhhcnnncccccccccnddccchhhggff.",
    "ghhihhhhdnncccccccccccdddcchhhgggf.",
    "ghhhhhhcdnncccccccccccdddccchhgggff",
    "ghhhhhhcddcccccccccccccddccchhgggff",
    "gghhhhhccdcccccccccccccdcccchggggff",
    "gghhhhhccdcccccccccccccdcccchggggff",
    "fghhhhhccddcccccccccccddcccchgggfff",
    ".gghhhhhccdcccccccccccdcccchggggff.",
    ".gghhhhhcccdcccccccccdccccchggggff.",
    ".ggghhhhhcccdcccccccdccccchgggggff.",
    ".fgghhhhhccccccccccccccccchggggfff.",
    "..ggghhhhhccccccccccccccchgggggff..",
    "..fggghhhhhccccccccccccchgggggfff..",
    "...fgggghhhhhccccccccchggggggfff...",
    "...ffggggghhhhhccccchgggggggffff...",
    "....ffggggggghhhhhgggggggggffff....",
    ".....ffgggggggggggggggggggffff.....",
    "......ffgggggggggggggggggffff......",
    ".......fffgggggggggggggfffff.......",
    ".........fffffgggggfffffff.........",
    "...........fffffffffffff...........",
    "...............fffff..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 30, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    paint(ringFace);
    const time = (t + 13) % 54;
    const fill = Math.min(1, time / 42);
    energy.rows.forEach((row, j) => {
      const y = j + energy.y;
      for (let i = 0; i < row.length; i++) {
        const x = i + energy.x;
        if (row[i] === ".") continue;
        const a = (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1;
        if (a < fill) dot(x, y, row[i]);
        else dot(x, y, y < -7 ? "B" : "D");
      }
    });
    const angle = fill * Math.PI * 2;
    if (fill < 1) {
      const x = Math.round(16 * Math.sin(angle));
      const y = -Math.round(16 * Math.cos(angle));
      stroke(0, 0, x, y, 2, "i");
      stroke(0, 0, x, y, 1, "W");
      shine(x, y, 2);
    } else {
      const flash = pulse(time, 41, 45, 47, 53);
      for (let k = 0; k < 150; k++) {
        const u = k * 2 * Math.PI / 150;
        const x = Math.round(20 * Math.sin(u)), y = Math.round(20 * Math.cos(u));
        disk(x, y, Math.round(flash), flash > .6 ? "W" : "n");
      }
    }
    return canvas;
  };
})();
return cooldown_16bit;
},
function(){
const poisonstatus_16bit = (() => {
  // 毒状態　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", C: "#def3ff", W: "#ffffff", f: "#401364",
    g: "#672097", h: "#9a40d7", i: "#e48cff"
  };

  const drop = { x: -21, y: -26, rows: [
    "....................KKKK...................",
    "..................KKKKKKK..................",
    ".................KKKKffKKK.................",
    "................KKKffgffKK.................",
    "................KKffgggfKKK................",
    "...............KKKffghgffKK................",
    "...............KKffghhggfKKK...............",
    "..............KKKfgghhhgffKK...............",
    "..............KKffghhhhggfKKK..............",
    ".............KKKfghhhhhggffKK..............",
    ".............KKfgghhhhhhggfKKK.............",
    "............KKKfghhhhhiiggffKKK............",
    "...........KKKfghhhhhhiiiggffKKK...........",
    "..........KKKfghhhhhhhhiiggfffKKK..........",
    "..........KKffghhihhhhhiiiggfffKKK.........",
    ".........KKKfghhiihhhhhhiigggfffKK.........",
    "........KKKfghhiihhhhhhhiiigggffKKK........",
    ".......KKKfghiiiihhhhhhhhiihgggffKKK.......",
    "......KKKffhiWWiihhhhhhhhiiihgggffKKK......",
    ".....KKKffhiWWWihhhhhhhhhhiihhgggffKKK.....",
    ".....KKffgiWWWiihhhhhhhhhhhhhhhgggffKK.....",
    "....KKKfghiWWiihhhhhhhhhhhhhhhhhgggfKKK....",
    "...KKKffhiWWWiihhhhhhhhhhhhhhhhhhggffKKK...",
    "...KKffhhWWWiihhhhhhhhhhhhhhhhhhhhggffKK...",
    "..KKKffhWWWiiihhhhhhhhhhhhhhhhhhhhhgffKKK..",
    "..KKffhiWWiiihhhhhhhhhhhhhhhhhhhhhhggffKK..",
    "..KKffhiiiiiihhhhhhhhhhhhhhhhhhhhhhggffKKK.",
    "..KKfgiiiiiihhhhhhhhhhhhhhhhhhhhhhhgggffKK.",
    ".KKKfhWWiiiihhhhhhhhhhhhhhhhhhhhhhhhggffKK.",
    ".KKfghWWiiihhhhhhhhhhhhhhhhhhhhhhhhhgggfKK.",
    ".KKfhhWWiiihhhhhhhhhhhhhhhhhhhhhhhhhgggfKKK",
    "KKKghhhhhihhhhhhhhhhhhhhhhhhhhhhhhhhgggffKK",
    "KKfgghhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhgggffKK",
    "KKfgghhhhhhhhhhhhhhhhhhhhhhhhhhhhhhggggffKK",
    "KKffgghhhhhhhhhhhhhhhhhhhhhhhhhhhhhggggffKK",
    "KKKfgghhhhhhhhhhhhhhhhhhhhhhhhhhhhggggfffKK",
    ".KKfggghhhhhhhhhhhhhhhhhhhhhhhhhiiggggfffKK",
    ".KKfggghhhhhhhhhhhhhhhhhhhhhhhhhiiggggffKKK",
    ".KKffggghhhhhhhhhhhhhhhhhhhhhhhhiiggggffKK.",
    ".KKKfggggghhhhhhhhhhhhhhhhhhhhhhggggggfKKK.",
    "..KKffggggghhhhhhhhhhhhhhhhhhiiigggggffKK..",
    "..KKKffgggggghhhhhhhhhhhhhhhhiiiggggffKKK..",
    "...KKKfffgggggghhhhhhhhhhhhhgggggggfffKK...",
    "....KKKfffgggggggggghhhhhhgggggggffffKKK...",
    ".....KKfffffggggggggggggggggggggffffKKK....",
    ".....KKKffffffgggggggggggggggggfffKKKK.....",
    "......KKKffffffffgggggggggggfffffKKKK......",
    ".......KKKKffffffffggggfffffffffKKK........",
    "........KKKKKKKfffffffffffffffKKKK.........",
    "..........KKKKKKKKKffffffKKKKKKKK..........",
    "..............KKKKKKKKKKKKKKKKK............",
    "..................KKKKKKKK................."
  ] };

  const skull = { x: -12, y: -6, rows: [
    ".........KKKKKK..........",
    "......KKKCCCCCiKKK.......",
    ".....KCCCCCCCCCCCiKK.....",
    "....KCCWWWWWCCCCCCifK....",
    "...KCWWWWWWWWWCCCCCiiK...",
    "..KCWWWWWWWWWWWCCCCCifK..",
    ".KfCCWWWWWWWWWCCCCCCiifK.",
    ".KCCCCfffWWWCCCCfffCCifK.",
    ".KCCCfffffCCCCCfffffCiiK.",
    "KfCCfffffffCCCfffffffiifK",
    "KfiCfffffffCCCfffffffiifK",
    "KffCfffffffCCCfffffffiffK",
    ".KfiCfffffCCgCCfffffiifK.",
    ".KffiCfffCCgggCCfffiiffK.",
    ".KffiiCCCCCgggCCCCCiiffK.",
    "..KfffCCCCgggggCCCCfffK..",
    "...KffCCCCCCCCCCCCCffK...",
    "....KfCCCCCCCCCCCCCfK....",
    "....KfCCCffCCCffCCCfK....",
    "....KfCCCffCCCffCCCfK....",
    "....KfCCCffCCCffCCCfK....",
    "....KffCCffCCCffCCffK....",
    ".....KfffffffffffffK.....",
    "......KfffffffffffK......",
    ".......KKKKKKKKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 34, 1, 1);
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = Math.PI * t / 24;
    stretch(drop, 0, 1, 1 - .04 * Math.sin(phase), 1 + .06 * Math.sin(phase));
    for (const i of [0, 1, 2]) {
      const u = (t + i * 8) % 24;
      const y = 14 - u;
      const x = Math.round((i === 1 ? -1 : 1) * (14 - Math.abs(y) * (y < 0 ? .7 : .35)));
      disk(x, y, i === 0 ? 2 : 1, "i");
      dot(x, y, "W");
    }
    const blink = t >= 17 && t < 24;
    skull.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        dot(skull.x + i, skull.y + j, blink && (c === "C" || c === "i") ? "W" : c);
      }
    });
    return canvas;
  };
})();
return poisonstatus_16bit;
},
function(){
const zoomout_16bit = (() => {
  // 縮小　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", A: "#accafa",
    C: "#def3ff", W: "#ffffff", a: "#12286e", b: "#1252ba",
    c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };

  const handle = { x: 0, y: 0, rows: [
    ".......KKK.................",
    "......KKKKK................",
    ".....KKKDKKK...............",
    "....KKKDDBKKK..............",
    "...KKKDDBBBKKK.............",
    "..KKKDDBBABBKKK............",
    ".KKKDDBBAWABBKKK...........",
    "KKKDDBBAAAWABDKKK..........",
    "KKDDBBAAAAAWABDKKKK........",
    "KKKBBAAAAAAABBBDKKKK.......",
    ".KKKBBAAAAABBBcbDDKKK......",
    "..KKKBBAAABBBcccbDDKKK.....",
    "...KKKBBABBBbbcWcbaDKKK....",
    "....KKKDBBBbbbbcWcbaDKKK...",
    ".....KKKDBaabbbbcWcbaDKKK..",
    "......KKKDDaabbbbcdcbaDKKK.",
    ".......KKKDDabbbbbcdcbaDKKK",
    "........KKDDDabbbbbcccbaDKK",
    "........KKKDDDabbbbbcccaDKK",
    ".........KKKDDabbbbbbccaDKK",
    "..........KKKDDabbbbbbbaDKK",
    "...........KKKDDabbbbbaDDKK",
    "............KKKDDaabaaDDKKK",
    ".............KKKDDDaDDDKKK.",
    "..............KKKDDDDKKKK..",
    "...............KKKKKKKKK...",
    "................KKKKKK....."
  ] };

  const lens = { x: -26, y: -26, rows: [
    "................KKKKKKKKK..................",
    "............KKKKKKKKKKKKKKKKK..............",
    "..........KKKKKKKCCCCCABKKKKKKK............",
    "........KKKKKCCCCCCCCCCCCCABKKKKK..........",
    ".......KKKKCCCCCCCCCCCCCCCCCABKKKKK........",
    "......KKKCCCCCCCCCCaaaaaCCCCCCABKKKK.......",
    ".....KKKCCCCCCCaaadddddbaaaaCCCABDKKK......",
    "....KKKCCCCWWaadddddddddddbaaaCCABDKKK.....",
    "...KKKCCCCWWWdddddddddddddddbaaCCABDKKK....",
    "...KKCCCCWWWdddnnnnndddddddddcbaCCABDKK....",
    "..KKKCCCWWWddnnnnnnnnnddddddddccaCAABKKK...",
    "..KKCCCWWWddWWWnnWWWnnnddddddddccaCABDKKK..",
    ".KKKCCWWWddWWWWWWWWWnnnnddddddddccaAABDKK..",
    ".KKCCCWWadWWWWWWWWnnnnnnndddddddccaaABDKK..",
    ".KKCCCCaddWWWWWWWWnnnnnnnddddddddccaAABKKK.",
    ".KKCCCabdnWWWWWWWnnnnnnnnndddddddccbaABDKK.",
    "KKKCCCabdnnWWWWWnnnnnnnnnndddddddcccaABDKK.",
    "KKCCCCaddnnnWWWnnnnnnnnnnnddddddddccaABDKKK",
    "KKCCCCadddnWWnnnnnnnnnnnndddddddddccaAABDKK",
    "KKCCCabdddnWWnnnnnnnnnnnndddddddddcccaABDKK",
    "KKCCCabddddnnnnnnnnnnnnnddddddddddcccaABDKK",
    "KKCCCabdddddnnnnnnnnnnndddddddddddcccaABDKK",
    "KKACCabbdddddnnnnnnnnndddddddddddccccaABDKK",
    "KKDCCabbdddddddnnnnndddddddddddddccccaBDDKK",
    "KKDCCCabdddddddddddddddddddddddddddcaABDDKK",
    "KKKCCCabbddddddddddddddddddddddddddcaABDKKK",
    ".KKACCabbdddddddddddddddddddddddddccaABDKK.",
    ".KKDCCabbbddddddddddddddddddddddddcbaBDDKK.",
    ".KKKACCabbcddddddddddddddddddddddccaABDKKK.",
    "..KKDCCaabbcdddddddddddddddddnndccaaBDDKK..",
    "..KKDACCabbccdddddddddddddddnnndccaABDDKK..",
    "..KKKDACCabbcccdddddddddddnnnndccaABDDKKK..",
    "...KKKDACCabbcccccdddddccnnnncccaABDDKKK...",
    "....KKDDACCabbbccccccccccnncccbaABDDDKK....",
    "....KKKDDAACaabbbcccccccccccbaaABDDDKKK....",
    ".....KKKDDAAAaaabbbbcccccbbaaaABDDDKKK.....",
    "......KKKDDDAAAaaaabbbbbaaaaABDDDDKKK......",
    ".......KKKKDDDAAAAAaaaaaAAABDDDDKKKK.......",
    "........KKKKKDDDDDAAAAABDDDDDDKKKKK........",
    "..........KKKKKDDDDDDDDDDDDDKKKKK..........",
    "............KKKKKKKDDDDDKKKKKKK............",
    "..............KKKKKKKKKKKKKKK..............",
    "..................KKKKKKK.................."
  ] };

  const bar = { x: -16, y: -8, rows: [
    ".abbbbbbbbbbbbbbbbbbba.",
    "abbbbbbbbbbbbbbbbbbbbaa",
    "abbbbbbbbbbbbbbbbbbbbaa",
    "aaaaaaaaaaaaaaaaaaaaaaa",
    "aaaaaaaaaaaaaaaaaaaaaaa",
    "aabbbbbbbbbbbbbbbbbbbaa",
    ".aaaaaaaaaaaaaaaaaaaaa."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const press = pulse(t, 5, 10, 15, 22);
    const shrink = pulse(t, 8, 18, 23, 35);
    const scale = 1 - .25 * shrink;
    paint(handle);
    stretch(lens, 6, 6, scale, scale);
    stretch(bar, 6, 6, scale, scale, 0, Math.round(2 * press));
    return canvas;
  };
})();
return zoomout_16bit;
},
function(){
const textcursor_16bit = (() => {
  // 文字入力カーソル　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", W: "#ffffff", a: "#12286e", b: "#1252ba",
    c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };

  const caret = { x: -14, y: -24, rows: [
    ".KKKKKKKKKK.......KKKKKKKKKK.",
    "KKKKKKKKKKKKK...KKKKKKKKKKKKK",
    "KKaaaaaaaaKKKKKKKKKaaaaaaaaKK",
    "KKabbbbbbaaaKKKKKaaabbbbbbaKK",
    "KKabnnnnnbbaaaKaaabddddddbaKK",
    "KKabcccccccbbaaabccccccccbaKK",
    "KKabcccccccccbbccccccccccbaKK",
    "KKabbbbbbbcccccccccbbbbbbbaKK",
    "KKaaaaaaaabcccccccbaaaaaaaaKK",
    "KKKKKKKKKaabccccbbaaKKKKKKKKK",
    ".KKKKKKKKKaacccbbaaKKKKKKKKK.",
    "........KKKadcbbbaKKK........",
    ".........KKadcbbbaKK.........",
    ".........KKaWcbbbaKK.........",
    ".........KKaWcbbbaKK.........",
    ".........KKaWcbbbaKK.........",
    ".........KKaWcbbbaKK.........",
    ".........KKaWcbbbaKK.........",
    ".........KKadcbbbaKK.........",
    ".........KKadcbbbaKK.........",
    ".........KKadcbbbaKK.........",
    ".........KKadcbbbaKK.........",
    ".........KKadcbbbaKK.........",
    ".........KKadcbbbaKK.........",
    ".........KKadcbbbaKK.........",
    ".........KKadcbbbaKK.........",
    ".........KKadcbbbaKK.........",
    ".........KKadcbbbaKK.........",
    ".........KKadcbbbaKK.........",
    ".........KKadcbbbaKK.........",
    ".........KKadcbbbaKK.........",
    ".........KKadcbbbaKK.........",
    ".........KKadcbbbaKK.........",
    ".........KKadcbbbaKK.........",
    ".........KKadcbbbaKK.........",
    ".........KKaccbbbaKK.........",
    ".........KKaccbbbaKK.........",
    "........KKKaccbbbaKKK........",
    ".KKKKKKKKKaaccbbbbaKKKKKKKKK.",
    "KKKKKKKKKaabddccbbbaKKKKKKKKK",
    "KKaaaaaaaabdddccccbaaaaaaaaKK",
    "KKabbbbbbddddbbcccccbbbbbbaKK",
    "KKabnnnnddddbbbbbccccccccbaKK",
    "KKabbbbbddbbbbabbbbccbbbbbaKK",
    "KKabbbbbbbbbaaKaabbbbbbbbbaKK",
    "KKabbbbbbbaaKKKKKaabbbbbbbaKK",
    "KKaaaaaaaaKKKKKKKKKaaaaaaaaKK",
    "KKKKKKKKKKKKK...KKKKKKKKKKKKK",
    ".KKKKKKKKKK.......KKKKKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 30, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const step = pulse(t, 8, 13, 24, 31);
    const x = Math.round(8 * step);
    caret.rows.forEach((row, j) => {
      const lit = Math.abs(j - (t - 1) * 2) < 9;
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        const tint = c === "a" ? "c" : c === "b" ? "d" : c === "c" ? "n" : c;
        dot(caret.x + i + x, caret.y + j, lit ? tint : c);
      }
    });
    return canvas;
  };
})();
return textcursor_16bit;
},
function(){
const erasertool_16bit = (() => {
  // 描画を消す　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", W: "#ffffff", M: "#871742",
    a: "#12286e", b: "#1252ba", c: "#108cf1", d: "#40cdff",
    n: "#9af4ff", m: "#991647", r: "#da3973", p: "#ff84a9",
    u: "#ffced5"
  };

  const eraser = { x: -22, y: -21, rows: [
    "..........................KKKKKKKK..............",
    ".........................KKKKKKKKKK.............",
    "........................KKKaaaaaDKKK............",
    ".......................KKKaacdccaDKKK...........",
    "......................KKKaacWWdccaDKKK..........",
    ".....................KKKaacWWWnddcaDKKK.........",
    "....................KKKaacWWWnddddcaDKKK........",
    "...................KKKaacWWWnddddcccaDKKK.......",
    "..................KKKaacnWWnddddcccccaDKKK......",
    ".................KKKaacnnnnddddcccccccbaKKK.....",
    "................KKKaacnnnnddddcccccccccbaKKK....",
    "...............KKKaacnnnnddddcccccccccccbaKKK...",
    "..............KKKaacnnnnddddcccccccccccccbaKKK..",
    ".............KKKaacnnnnddddcccccccccccccbbbaKKK.",
    "............KKKaacnnnnddddcccccccccccccbbbbbaKKK",
    "............KKabcccnnddddcccccccccccccbbbbbbbaKK",
    "...........KKKDabcccddddcccccccccccccbbbbbbbbaKK",
    "..........KKKDpaabccccdcccccccccccccbbbbbabbbaKK",
    ".........KKKDpppaabccccccccccccccccbbbbbabbbbKKK",
    "........KKKDppuppaabccccccccccccccbbbbbabbbbaKK.",
    ".......KKKDppuuuppaabccccccccccccbbbbbabbbbaKKK.",
    "......KKKDppWuuuuppaabbcccccccccbbbbbabbbbaKKK..",
    ".....KKKDppWuuuuuuppaabbcccccccbbbbbabbbbaKKK...",
    "....KKKDppWuuuuuuppppaabbcccccbbbbbabbbbaKKK....",
    "...KKKDppWuuuuuuppppppambbcccbbbbbabbbbaKKK.....",
    "..KKKDppWuuuuuupppppppparbbcbbbbbabbbaaKKK......",
    ".KKKDppWuuuuuupppppppprparbbbbbbabbbaKKKK.......",
    "KKKDppWuuuuuupppppppprprrarbbbbabbbaKKKK........",
    "KKDrruuuuuuupppppppprprrrrambbbbbbaKKK..........",
    "KKKDrruuuuupppppppprprrrrMmambbbbaKKK...........",
    ".KKKDrruuupppppppprprrrrMmmmaDabaKKK............",
    "..KKDDrrupppppppprprrrrMmmmmDaDaKKK.............",
    "..KKKDDrpppppppprprrrrMmmmmDDDDKKK..............",
    "...KKKDmrpppppprprrrrMmmmmDDDDKKK...............",
    "....KKKDmrpppprprrrrMmmmmDDDDKKK................",
    ".....KKKDmrpprprrrrMmmmmDDDDKKK.................",
    "......KKDDmrrrrrrrMmmmmDDDDKKK..................",
    "......KKKDDmmmmmmmmmmmDDDDKKK...................",
    ".......KKKDDDDDDDDDDDDDDDKKK....................",
    "........KKKKKKKKKKKKKKKKKKK.....................",
    ".........KKKKKKKKKKKKKKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 27, y + 33, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const rub = pulse(t, 4, 22, 25, 43);
    const fresh = Math.max(0, Math.min(1, (t - 32) / 14));
    const cleared = t < 25 ? rub : 1;
    const x = Math.round(5 * rub);
    const y = -Math.round(4 * pulse(t, 23, 30, 36, 43));
    const start = Math.round(-20 + 25 * cleared);
    const end = t <= 32 ? 5 : -20 + Math.round(25 * fresh);
    for (let i = t <= 32 ? start : -20; i < end; i++) {
      const top = 18;
      span(i, top, 1, "a");
      span(i, top + 1, 1, "c");
      span(i, top + 2, 1, "b");
      span(i, top + 3, 1, "a");
    }
    paint(eraser, x, y);
    return canvas;
  };
})();
return erasertool_16bit;
},
function(){
const filltool_16bit = (() => {
  // 塗りつぶし　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    A: "#accafa", C: "#def3ff", W: "#ffffff", Q: "#10446e",
    Z: "#008695", X: "#16d9b2", n: "#9af4ff"
  };

  const pail = { x: -25, y: -25, rows: [
    "................KKKKKK........................",
    "...............KKKKKKKK.......................",
    "...............KKDDDDKKK......................",
    "..............KKKDDBDDKKK.....................",
    "..............KKDBWWBDDKKK....................",
    ".............KKKDDBWWWDDKKKK..................",
    ".............KKDDDDBWWWDDKKKK.................",
    "............KKKDDDDDBWWWDDDKKK................",
    "...........KKKDDADDDDBWWWBDDKKK...............",
    "..........KKKDDDACDDDDWWWWBDDKKK..............",
    ".........KKKDDDACCCDDDDWWWWBDDKKK.............",
    "........KKKDDDACCCCCDDDDWWWWBDDKKK............",
    ".......KKKDDDAACCCCCCDDDDWWWWBDDKKK...........",
    "......KKKDDDAACCCCCCCCADDDWWWWBDDKKK..........",
    "......KKDDDDACCCCCCCCCCADDDWWWWBDDKKK.........",
    ".....KKKDDDACCCCCCCCCCCCADDDWWWWBDDKKKK.......",
    "....KKKDDDACCCCCCCCCCCCAAADDDWWWWBDDKKKK......",
    "...KKKDDDAACCCCCCCCCCCAAAAAXXWWWWWBDDDKKK.....",
    "..KKKDDDDACCCCCCCCCCCAAAAXWWWWXXXWWBBDDKKK....",
    "..KKDDDDACCCCCCCCCCAAAAAXnWWWWXXXXXWBBDDKKK...",
    "..KKDDDAWCCCCCCCCCAAAAXnnnnnXXXXXXXXXBBDDKKK..",
    ".KKKDDAWWWCCCCCCCAAAXnnnnnXXXXXXXXXXXXXBDDKKK.",
    ".KKDDAWWWWWCCCCCAAAXXnnnXXXXXXXXXXXXXXXXXDDKK.",
    ".KKDDAWWWWWCCCCAAAAQXXXXXXXXXXXXXXXXXXXXXXDKK.",
    ".KKDAWWWWWWWCCAAAAQQXZZZXXXXXXBZZZZXXXXXXXZKK.",
    "KKKADWWWWWWCCAAAAAAAAXXXZZZXBBBBQZZZZZZXXXXKKK",
    "KKDDADWWWWCAAAAAAAAAAWWWCBBBBBBBBBQQQQZZXXXZKK",
    "KKDDDADWWCAAAAAAAAAAWWWCBBBBBBBBBSSSSSDZZZXZKK",
    "KKDDDBBDCAAAAAAAAAAAWWCBBBBBBBBBSSSSSSDDQZZZKK",
    "KKKDDBBBDAAAAAAAAAAWWWBBBBBBBBBSSSSSSDKKQQZKKK",
    ".KKKDDBBBDAAAAAAAAWWWBBBBBBBBBSSSSSSDKKKKQQKK.",
    "..KKKDDBBBDAAAAAAWWWBBBBBBBBBSSSSSSDKKKKKKQKK.",
    "...KKKDDBBBDAAAAWWWBBBBBBBBBBSSSSDDDKK..KKKKK.",
    "....KKKDDBBBSAAWWWBBBBBBBBBBSSSSDDDKKK...KKK..",
    ".....KKKDDABBSCWWBBBBBBBBBBSSSSDDDKKK.........",
    "......KKKDDABBCCBBBBBBBBBBSSSSDDDKKK..........",
    ".......KKKDDABBBBBBBBBBBBSSSSDDDKKK...........",
    "........KKDDDABBBBBBBBBBSSSSDDDKKK............",
    "........KKKDDDABBBBBBBBSSSSDDDKKK.............",
    ".........KKKDDDABBBBBBSSSDDDDKKK..............",
    "..........KKKDDDABBBBSSSDDDDDKK...............",
    "...........KKKDDDBBSSSSDDDDDKKK...............",
    "............KKKDDDDSSSDDDDDKKK................",
    ".............KKKDDDDDDDDDDKKK.................",
    "..............KKKDDDDDDDDKKK..................",
    "...............KKKKKKKKKKKK...................",
    "................KKKKKKKKKK...................."
  ] };

  const wire = { x: -13, y: -24, rows: [
    "....KKKK.....",
    "...KKKKKK....",
    "..KKKAKKK....",
    "..KKAKKK.....",
    ".KKKAK.......",
    ".KKAK........",
    "KKWKK........",
    "KKWK.........",
    "KKSWK........",
    ".KKWK........",
    ".KKWK........",
    ".KKWK........",
    ".KKSWK.......",
    "..KKWK.......",
    "..KKWK.......",
    "..KKSK.......",
    "..KKSKK......",
    "...KKSK......",
    "...KKSK......",
    "...KKSKK.....",
    "....KSKK.....",
    "....KSKK.....",
    "....KKSK.....",
    "....KKSKK....",
    ".....KSKK....",
    ".....KSKDK...",
    "....KDKSADK..",
    "...KDCKSKADK.",
    "..KDBCCSKABDK",
    "..KDBCKKKABDK",
    "..KDBBAKABBDK",
    "...KDBBBBBDK.",
    "....KDBBBDK..",
    ".....KDDDK...",
    "......KKK...."
  ] };

  const drop = { x: -5, y: -7, rows: [
    ".....K.....",
    "....KQK....",
    "...KQZQK...",
    "...KZXZK...",
    "..KQZXZQK..",
    ".KQZXXXZQK.",
    ".KQZnXXZQK.",
    "KQZXnXXZZQK",
    "KQZWWXXXZQK",
    "KQXWWXXXZQK",
    "KQQXXXXZZQK",
    "KQQZZXZZZQK",
    ".KQQQZZZQK.",
    "..KQQQQQK..",
    "...KKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 32, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const pour = pulse(t, 3, 13, 20, 31);
    const a = .19 * pour;
    tilt(pail, -5, 0, a);
    paint(wire);
    if (t < 24) {
      const fall = Math.max(0, (t - 10) / 14);
      paint(drop, 18, 9 + Math.round(4 * pour + 7 * fall * fall));
    } else if (t < 32) {
      const splash = pulse(t, 23, 26, 27, 32);
      stretch(drop, 0, 6, 1 + .5 * splash, .46 * (32 - t) / 8, 17, 19);
    } else {
      const form = Math.min(1, Math.max(0, (t - 35) / 14));
      stretch(drop, 0, -6, form, form, 18, 9);
    }
    return canvas;
  };
})();
return filltool_16bit;
},
function(){
const alignleft_16bit = (() => {
  // 左揃え　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", W: "#ffffff", a: "#12286e", b: "#1252ba",
    c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };

  const topLine = { x: -24, y: -21, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK.",
    "KKKbnWWWWWnnnnndddddddddddddddddddddddddddnnnbKKK",
    "KKacnnnnnnnnnnndddddddddddddddddddddddddddcccbaKK",
    "KKaccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabccccccccccccccccccccccccccccccccccccccccbbaKK",
    "KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK",
    ".KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const shortLine = { x: -24, y: -10, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKbbbbbbbbbbbbbbbbbbbbbbbbKKK.",
    "KKKbnWWWWWnnndddddddddddddnnbKKK",
    "KKacnnnnnnnnndddddddddddddccbaKK",
    "KKacccccccccccccccccccccccccbaKK",
    "KKabcccccccccccccccccccccccbbaKK",
    "KKKabbbbbbbbbbbbbbbbbbbbbbbbaKKK",
    ".KKKaaaaaaaaaaaaaaaaaaaaaaaaKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const longLine = { x: -24, y: 1, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK.",
    "KKKbnWWWWWnnnndddddddddddddddddddddddnnbKKK",
    "KKacnnnnnnnnnndddddddddddddddddddddddccbaKK",
    "KKaccccccccccccccccccccccccccccccccccccbaKK",
    "KKabccccccccccccccccccccccccccccccccccbbaKK",
    "KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK",
    ".KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const bottomLine = { x: -24, y: 12, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKbbbbbbbbbbbbbbbbbbbbbbKKK.",
    "KKKbnWWWWWnnnnddddddddddnnbKKK",
    "KKacnnnnnnnnnnddddddddddccbaKK",
    "KKacccccccccccccccccccccccbaKK",
    "KKabcccccccccccccccccccccbbaKK",
    "KKKabbbbbbbbbbbbbbbbbbbbbbaKKK",
    ".KKKaaaaaaaaaaaaaaaaaaaaaaKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 30, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const first = pulse(t, 3, 14, 18, 23);
    const second = pulse(t, 7, 16, 21, 28);
    paint(topLine);
    paint(shortLine, Math.round(8 * first));
    paint(longLine, Math.round(5 * second));
    paint(bottomLine);
    if (t >= 28 && t < 36) {
      const y = -16 + (t - 28) * 5;
      for (const v of [-16, -5, 6, 17]) {
        if (Math.abs(y - v) < 7) span(-20, v - 1, 6, "W");
      }
    }
    return canvas;
  };
})();
return alignleft_16bit;
},
function(){
const pictureinpicture_16bit = (() => {
  // ピクチャーインピクチャー　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    A: "#accafa", C: "#def3ff", W: "#ffffff", Q: "#10446e",
    a: "#12286e", b: "#1252ba", c: "#108cf1", d: "#40cdff",
    n: "#9af4ff"
  };

  const player = { x: -26, y: -20, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    ".KKKBWWWWWWWWWWWWWWWWWAAAAAAAAAAAAAAAAAAAAAAAAAABKKK.",
    "KKKBSSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKSSBBKKK",
    "KKDSSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKSSBDKK",
    "KKDSKKKKBAAAAAAASSSSSSSSSSSSSBBBBBBBBBBBBBaaKKKKSBDKK",
    "KKDSKKKBAACAAAASSSSSSSSSSSSSBBBBBBBBBBBBBaaaaKKKBBDKK",
    "KKDSKKBAACAAAASSSSSSSSSSSSSBBBBBBBBBBBBBaaaaaaKKBBDKK",
    "KKDSKKAACAAAASSSSSSSSSSSSSBBBBBBBBBBBBBaaaaaaaKKBBDKK",
    "KKDSKKACAAAASSSSSSSSSSSSSBBBBBBSSBBBBBaaaaaaaaKKBBDKK",
    "KKDSKKCAAAASSSSSSSSSSSSSBBBBBBSSSBBBBaaaaaaaaaKKBBDKK",
    "KKDSKKAAAASSSSSSSSSSSSSBBBBBBSSSBBBBaaaaaaaaaaKKBBDKK",
    "KKDSKKAAASSSSSSSSSSSSSBBBBBBSSSBBBBaaaaaaaaaaaKKBBDKK",
    "KKDSKKAASSSSSSSSSSSSSBBBBBBSSSBBBBaaaaaaaaaaaaKKBBDKK",
    "KKDSKKASSSSSSSSSSSSSBBBBBBSSSBBBBaaaaaaaaaaaaaKKBBDKK",
    "KKDSKKSSSSSSSSSSSSSBBBBBBSSSBBBBaaaaaaaaaaaaaaKKBBDKK",
    "KKDSKKSSSSSSSSSSSSBBBBBBSSSBBBBaaaaaaaaaaaaaaaKKBBDKK",
    "KKDSKKSSSSSSSSSSSBBBBBBSSSBBBBaaaaaaaaaaaaaaaaKKBBDKK",
    "KKDSKKSSSSSSSSSSBBBBBBSSSBBBBaaaaaaaaaaaaaaaaaKKBBDKK",
    "KKDSKKSSSSSSSSSBBBBBBSSSBBBBBaaaaaaaaaaaaaaaaaKKBBDKK",
    "KKDSKKSSSSSSSSBBBBBBSSSBBBBBaaaaaaaaaaaaaaaaaaKKBBDKK",
    "KKDSKKSSSSSSSBBBBBBSSSBBBBBaaaaaaaaaaaaaaaaaaaKKBBDKK",
    "KKDSKKSSSSSSBBBBBBSSSBBBBBaaaaaaaaaaaaaaaaaaaaKKBBDKK",
    "KKDSKKSSSSSBBBBBBSSSBBBBBaaaaaaaaaaaaaaaaaaaaaKKBBDKK",
    "KKDSKKSSSSBBBBBBSSSBBBBBaaaaaaaaaaaaaaaaaaaaaaKKBBDKK",
    "KKDSKKSSSBBBBBBSSSBBBBBaaaaaaaaaaaaaaaaaaaaaaaKKBBDKK",
    "KKDSKKSSBBBBBBBSSBBBBBaaaaaaaaaaaaaaaaaaaaaaaaKKBBDKK",
    "KKDSKKSBBBBBBBBBBBBBBaaaaaaaaaaaaaaaaaaaaaaaaaKKBBDKK",
    "KKDSKKBBBBBBBBBBBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaKKBBDKK",
    "KKDSKKBBBBBBBBBBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaKKBBDKK",
    "KKDSKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQaaKKBBDKK",
    "KKDSKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQaKKKSBDKK",
    "KKDSKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKSBDKK",
    "KKDSSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKSSBDKK",
    "KKDBSSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKSSBBDKK",
    "KKKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKKK",
    ".KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const smallPlayer = { x: -12, y: -11, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK.",
    "KKKbcccccccccccccccccccccccccccbKKK",
    "KKadddnWWWWWWWnnnddddddddddddddbaKK",
    "KKaddnnnnnnnnnnnddddddddddddccdbaKK",
    "KKadnnnnnnnnnCnddddddddddddccccbaKK",
    "KKadnnnnnnnnnCWCddddddddddcccncbaKK",
    "KKadnnnnnnnnnCWWWCdddddddcccnccbaKK",
    "KKadnnnnnnnndCWWWWCCddddcccncccbaKK",
    "KKadnnnnnnnddCWWWWWWCCdcccnccccbaKK",
    "KKadnnnnnddddCWWWWWWWWCCcncccccbaKK",
    "KKadnnnndddddCWWWWWWWWWCCacccccbaKK",
    "KKadnnnddddddCWWWWWWWWCCaaaccccbaKK",
    "KKadnndddddddCWWWWWWCCaaaacccccbaKK",
    "KKadnddddddddCWWWWWCCaaacccccccbaKK",
    "KKadcddddddddCWWWCCaaacccccccccbaKK",
    "KKadcddddddddCWCCaaacccccccccccbaKK",
    "KKadcddddddddCCCaanccccccccccccbaKK",
    "KKadccdddddddCaacncccccccccccccbaKK",
    "KKaddcdddddddaccncccccccccccccdbaKK",
    "KKaddddddddddccccccccccccccccddbaKK",
    "KKabdddBBBBBBBBBBBBBBBBBBBBBBBbbaKK",
    "KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK",
    ".KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const shrink = pulse(t, 3, 20, 29, 44);
    const size = 1 - .34 * shrink;
    const lift = Math.round(3 * pulse(t, 29, 34, 35, 42));
    paint(player);
    stretch(smallPlayer, 21, 14, size, size, 0, -lift);
    return canvas;
  };
})();
return pictureinpicture_16bit;
}
]);
