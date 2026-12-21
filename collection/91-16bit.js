window.pixelBatch("91-16bit",[
function(){
const miko_16bit = (() => {
  // 鈴を鳴らす巫女　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", j: "#482333",
    H: "#733828", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    X: "#3bd7bf", g: "#7241b1", h: "#9c6cfa", s: "#f39964",
    t: "#ffdab3"
  };

  const hair = { x: -2, y: 16, rows: [
    "..............KKK........",
    ".............KKKKK.......",
    "...KKKK.KKKKKKKCKKK......",
    "..KKKKKKKKKKKKCCKKKK.....",
    "..KKCCKKKKKKCCCWKKKK.....",
    ".KKKCWWCCKKCCWWKKKKKK....",
    ".KKCCWWWRRRWWWWKKKKKK....",
    ".KKCCCWWRRRWWWCKKKKKKK...",
    ".KKCCCWWRRRWWCCKKKKKKK...",
    "KKKCCCCCRRRCCCDDKKKKKKK..",
    "KKCCCCCKBBBCCCDDKKKKKKK..",
    "KKCCKKKKBBBBBDDDDKKKKKKK.",
    "KKKKKKKKBBBBBDDDDKKKKKKK.",
    ".KKKKKKKBBBBBDDDDKKKKKKKK",
    "..KKKKKDBBBBBDDDDDKKKKKKK",
    "..KKKKKDBBBBBDDDDDKKKKKKK",
    "..KKKKKDBBBBBDDDDDKKKKKKK",
    "..KKKKKDBBBBBDDDDDDKKKKKK",
    "..KKKKKDBBBBBDDDDDDKKKKK.",
    "..KKKKKDBBBBBDDDDDKKKKKK.",
    "...KKKKDBBBBDDDDDKKKKKK..",
    "...KKKKDBBBDDDDDDKKKKKK..",
    "...KKKKDBBBDDDDDKKKKKKK..",
    "...KKKDDBBDDDDDKKKKKKK...",
    "..KKKKDDBDDDDDKKKKKKKK...",
    "..KKKKDDDDDDDDKKKKKKK....",
    ".KKKKKDDDDDDDKKKKKKKK....",
    ".KKKKKKKKDDDKKKKKKKK.....",
    "KKKKKKKKKKKKKKKKKKKK.....",
    "KKKKKKKKKKKKKKKKKKK......",
    "KKKKKKKKKKKKKKKKK........",
    ".KKKK.KKKKKKKKK..........",
    "......KKKKKKK............",
    ".......KKKK.............."
  ] };

  const garb = { x: 4, y: 21, rows: [
    "..............KKKKKKK.....................",
    "............KKKKKKKKKKKKKKK...............",
    "..........KKKKKAAAAAKKKKKKKK..............",
    "........KKKKKAAAAAAAAAAAAAKKKK............",
    "......KKKKKAAAAAAAAAWWWWAAAKKKK..KKKKKK...",
    ".....KKKKAAAWWWRRWWWWWWWWEEAAKKKKKKKKKKK..",
    ".....KKAWWWWWWWRRRWWWWWWEEEWAAKKKKAAAAKK..",
    "....KKKAWWWWWWWWRRRWWWWEEEWWWWAAAAWWWWKK..",
    "....KKAWWWWWWWWWWRRRWWEEEWWWWWWWWWWWWWKKK.",
    "...KKKAWWWWWWWWWWWRRREEEWWWWWWWWWWWWWWAKK.",
    "...KKAWWWWWWWWWWWWWREEEWWWWWWWWWWWWWWWAKK.",
    "...KKAWWRRRWWWWWWWWEEERWWWWWWWWWWWWWWWAKK.",
    "..KKKWWWRRRRRRRRRYYYYRRRRRRAWWWWWWWWWWAKK.",
    "..KKAWWWWWRRRRRRRYYYYRRRRRRMAWWWWWWWWWAKK.",
    "..KKWWWWWsttttsMMYYYYMMMMMMMAAWWWWWWWWAKKK",
    ".KKKWWWWWsttttsMMMMMMMMMMMMMAAWWWWWWWWAAKK",
    ".KKWWWWWWsttttsAEERREEERREEEMAAWWWWWAAAAKK",
    "KKKPPWWWWssssssEERRREEERREEEMAAAWWAAAAAAKK",
    "KKAAAPPPWWAAAREEERRREEERRREEMMAAAAAAAAKKKK",
    "KKAAAAAAPPAARREEERRRREERRREEEMAAAAAAKKKKK.",
    "KKKKAAAAAAARRREEERRRREEERRREEMMAAKKKKKK...",
    ".KKKKKKAAERRRREEERRRREEERRREEEMMKKKKK.....",
    "...KKKMMERRRRREEERRRREEERRREEEMMKKK.......",
    "....KKMMERRRREEEERRRRREERRRREEMMMKK.......",
    "...KKKMERRRRREEERRRRRREERRRREEEMMKKK......",
    "...KKMMERRRRREEERRRRRREERRRRREEMMMKK......",
    "..KKKMERRRRRREEERRRREEEERRRRREEEMMKKK.....",
    "..KKMMEEEEEEEEEERRMMMMEEEEEEEEEEMMMKK.....",
    "..KKMMMMMMMEEEEEMMMjKMMMMMMMMMMMMMMKK.....",
    "..KKKKKKKKMMMMMMMWCjKKCMMMMMMMCjKKKKK.....",
    "...KKKKKKKjCWEEWWWjjKKjCWEEWWWjjKKKK......",
    "........KKKjjjjjjjjKKKKjjjjjjjjKKK........",
    ".........KKKjjjjjjKKKKKKjjjjjjKKK.........",
    "..........KKKKKKKKKK..KKKKKKKKKK..........",
    "...........KKKKKKKK....KKKKKKKK..........."
  ] };

  const head = { x: 4, y: -2, rows: [
    ".............KKKKKKKKKKK..............",
    "..........KKKKKKKKKKKKKKKKK...........",
    "........KKKKKKDDDDDDDDDKKKKKK.........",
    ".......KKKKDDDDDDDDDDDDDDDKKKK........",
    ".....KKKKDDDDDDDDDDDDDDDDDDDKKKK......",
    "....KKKKDDDDDDDDDDBBBDDDDDDDDKKKK.....",
    "...KKKDDDDDDDDBBBBBBBBBBDDDDDDDKKK....",
    "...KKDDDDDDBBBBBBBBBBBBBBBDDDDDDKK....",
    "..KKKDDDDDBBBBBBBBBBBDDDDDDDDKKDKKK...",
    ".KKKDDDDDBBBSBBBDDDDDDDDDDDDDDKKDKKK..",
    ".KKDDDDDDBBSDBBDDDDDDDDDDKDDDDKKKDKK..",
    ".KKDDDWWBSSWWBDDDDDDDDDDKKKKDDDKKDKK..",
    "KKKDKDWWWWWWWDDDDDDDDDDDKKKKKDDKKKKKK.",
    "KKKDRRWYYWWRRDDDDKDDDDDKKKKKKKKDKKKKK.",
    "KKKDDRWYGYWRDDDKKKKKDDKKKKKKKKKKKKKKK.",
    "KKKDDWWWYWWWDKKKKKKtKKKKKKKKttKKKKKKKK",
    "KKKDDWWWDWWWKKKKKKttttttKKKKttttKKKKKK",
    "KKKDDDDDDDDKKKttttttttttttttttttttKKKK",
    "KKKDDDDDDDDKKKttWWKKttttttttWWKKttKKKK",
    "KKKDDDDDDDKKKKttWWKKttttttttWWKKttsKK.",
    "KKKKDDDDDDKKKKttKKKKttttttttKKKKttKKK.",
    ".KKKKKDDDKKKKKttKKKKttttttttKKKKttKK..",
    ".KKKKKKKDKKKKtttHHHKttttttttHHHKttKK..",
    ".KKKKKKKKKKKKtttHHHKttttttttHHHKtsKK..",
    ".KKKKKKKKKKKKtPPPPPtttttttttttPPPKKK..",
    ".KKKKKKKKKKKKtPPPPPtttttttttttPPPKK...",
    "..KKKKKKKKKKKstttttttttHHHtttttKKKK...",
    ".....KKKKKKKKsstttttttttttttttKKKK....",
    ".....KKKKKKKKKKsstttttttttttKKKK......",
    "......KKKKKKKKKKKssstttttsKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKK.........",
    ".......KKKK.KKKKKKKKKKKKKKK..........."
  ] };

  const bells = { x: 34, y: 6, rows: [
    "........KKKKK........",
    ".......KHHHHHK.......",
    "......KHGYYYGHK......",
    "......KHGYYYGHK......",
    "......KGGGGGGGK......",
    ".....KKHGjjjGHKK.....",
    "....KHHHHHGHHHHHK....",
    "...KHGYYYGHGYYYGHK...",
    "...KHGYYYGHGYYYGHK...",
    "...KGGGGGGGGGGGGGK...",
    "...KHGjjjGHGjjjGHK...",
    "..KKHGGGGGHGGGGGHKK..",
    ".KHHHHHHHHHHHHHHHHHK.",
    "KHGYYYGHGYYYGHGYYYGHK",
    "KHGYYYGHGYYYGHGYYYGHK",
    "KGGGGGGGGGGGGGGGGGGGK",
    "KHGjjjGHGjjjGHGjjjGHK",
    "KHGGGGGHGGGGGHGGGGGHK",
    ".KHHHHHKHHHHHKHHHHHK.",
    "..KKKKK.KHTTHKKKKKK..",
    "........KHTTHK.......",
    ".......KKHTTHK.......",
    "......KttttttK.......",
    ".....KsttttttsK......",
    ".....KsttsssssK......",
    ".....KsttttttsK......",
    ".....KssssssssK......",
    "......KssssssK.......",
    ".......KKHTTHK.......",
    "........KHHHHK.......",
    ".........KKKK........"
  ] };

  const silk = { x: 38, y: 33, rows: [
    "......KK........",
    ".....KggK.......",
    ".....KgggK......",
    "....KRhggK......",
    "....KXGgggK.....",
    "...KRXGhgggK....",
    "...KRXGhhgggK...",
    "..KRRXXGhhggK...",
    "..KRRXXGhhgggK..",
    ".KRRXXXGGhhgggK.",
    ".KRRXXKGGhhKggK.",
    "KRRRXXKGGhhhgggK",
    "KRRKXXKKKKhhKggK",
    "KRRKKK...KhhKKK.",
    ".KK.......KK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const shake = t < 19 ? Math.sin(t * Math.PI / 3) : 0;
    const lean = 0.14 + 0.17 * shake;
    paint(hair);
    paint(garb);
    paint(head);
    bend(silk, j => j * 0.32 * Math.sin(t * Math.PI / 6 - j / 6));
    tilt(bells, 44, 31, lean);
    return canvas;
  };
})();
return miko_16bit;
},
function(){
const hermit_16bit = (() => {
  // 貝殻の宿屋　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", C: "#daeaff", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", I: "#ffdf9e", F: "#fff2ce",
    a: "#202e63", d: "#64ceff", n: "#bcf4ff"
  };

  const cottage = { x: -2, y: 3, rows: [
    "........KKKKKKKKKKKK..........................",
    ".......KKKKKKKKKKKKKK.........................",
    "......KKKRPPPPPPRRRKKK........................",
    "......KKHRPPPPPPRRRHKK........................",
    "......KKHRRRRRRRRRRHKKKKKKK...................",
    "......KKHHHHHHHHHHHHKKKKKKKKKK................",
    "......KKKHHHHHHHOOOOOOOJJHKKKKKK..............",
    ".......KKKJTTOGGGGGGGGGOOOJJHKKKKK............",
    "......KKKKOGGGGGGGGGGGGGGGOOOJHKKKK...........",
    ".....KKKKGGGGGGIIIIIIIIIIGGGOOJJHKKK..........",
    "....KKKOGGGGGIIIIIIIIIIIIIGGGOOOJHKKK.........",
    "...KKKOGGGGIIIIIJTTTTTJJJIIIGGOOOJHKKK........",
    "...KKOGGGIIIIJTGGGGGGGGGTJJJIGGOOOJHKKK.......",
    "..KKKGGGIIIITGGGGHHHHHGGGGTJJIGGOOJJHKKK......",
    ".KKKGGGGIIITGGGHHHOOOHHHGGGTJJGGGOOJHHKKK.....",
    ".KKOGGGIIITGGHHOOOHHaOOOHHGGTJJGGOOOJHHKK.....",
    ".KKOGGGIITGGGHOOaaHHdaaOOHGGGTJJGOOOJJHKKK....",
    ".KKGGGIITTGGHOOaddHHdddaOOHGGTTJJGOOJJHHKK....",
    "KKKGGGIITGGGHOadnnHHddddaOHGGGTJJGOOJJHHKK....",
    "KKOGGIITTGGHHOadnnHHddddaOHHGGTTJGGOOJHHKK....",
    "KKOGGIITTGGHOHHHHHHHHHHHHHOHGGTTJGGOOJJHKKK...",
    "KKOGIGGTTGGHOHHHHHHHHHHHHHOHGGTTGGGGOJJHHKK...",
    "KKJGGGGTTGGHOaddddHHdddddaOHGGTTGGHHHJJHHKK...",
    "KKJGGGGTTGGHHOadddHHddddaOHHGGTHHHHHHHHHHKK...",
    "KKJOGGGJTGGGHOadddHHddddaOHGGGHHHHHjjjHHHKKK..",
    "KKHOGGGGTTGGHOOaddHHdddaOOHGGHHHHjjjjjjjHHKK..",
    "KKKJGGGGJTGGGHOOaaHHdaaOOHGGGHHHjjjjjjjjjHKKK.",
    ".KKJJGGGJJTGGHHOOOHHaOOOHHGGHHHHjjjjjjjjjHHKK.",
    ".KKJJOGGGJJTGGGHHHOOOHHHGGGGHHHjjjjjjjjjjjHKKK",
    ".KKHJJOGGGJJTGGGGHHHHHGGGGGHHHHjjjjjjjjjjjHHKK",
    ".KKKHJJOGGGJJJTGGGGGGGGGGGGHHHjjjjjjjjjjjjjHKK",
    "..KKHJJJJGGGJJJJJTTTTGGGGIIHHHjjjjjjjjjjjjjHKK",
    "..KKKHJJJJOGGJJJGGGGGIIIIIIHHHjjjjjjjjjjjjjHKK",
    "...KKKHJJJJGGGGGGIIIIIIIIIIHHHjjjjjjjjjjjjjHKK",
    "....KKKHJJJJGGGIIIIIIIIIGGGGHHjjjjjjjjjjjjjKKK",
    ".....KKKHJJJJJGGGGGGGGGGGGJJHHHjjjjjjjjjjjHKK.",
    "......KKKHHJJJJJGGGGJJJJJJJJJHHjjjjjjjjjjjKKK.",
    ".......KKKHHHJJJJJJJJJJJJJJJHHHHjjjjjjjjjHKK..",
    "........KKKKHHHHJJJJJJJJJHHHHHHHjjjjjjjjjKKK..",
    ".........KKKKKHHHHHHHHHHHHHHHKKHHjjjjjjjKKK...",
    "...........KKKKKKHHHHHHHHHKKKKKKKKHjjjKKKK....",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "................KKKKKKKKKKK......KKKKKK......."
  ] };

  const crab = { x: 10, y: 27, rows: [
    "..................KKKKKKKKKKKKK.................",
    "...............KKKKKKKKKKKKKKKKKKK..............",
    "..............KKKKKRRRRRRRRRRRKKKKK.............",
    ".............KKKRRRRRRRRRRRRRRRRRKKKKKK.........",
    "............KKKRRRRRRRRRRRRRRRRRRRKKKKKKKKKK....",
    "............KKRRRPPPPPPPRRRRRRRRRRRRRRKKKKKKK...",
    "...........KKKRRRPPPPPPPRRRRRRRRPPPPPRRRRRRKK...",
    "........KKKKKRRRRRRRRRRRRRRRRRRRPPPPPRRRRREKKKK.",
    "......KKKKKKKRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEKKKK",
    "....KKKKKMKKKRRRRRRRRRRRRRRRMERRRRRRRRRRMMMMMMKK",
    "...KKKKMMMMKEERRRRRRRRRRjRRMEERRRRRMMMMMMMMMMMKK",
    "...KKMMRRMRRRRRRRRRRRRRRRjRMEEERRRRMMMMMMRRREKKK",
    "..KKKMRRRRPPPPPRRRERRRRRRRjMEEERRRRRRRRRRRRREKK.",
    "..KKMMRRRRPPPPPRRRRERRRRRRRMMEEERRRRRRRRRRREKKK.",
    "..KKMRRRRRRRRRRRRRREERRRRRRMMEEERRRRRRRRRREEKK..",
    ".KKKRRRMRRRRRRRRRRREEEEEEEEEMMEEERRRRREEEEEKKK..",
    ".KKMRRMKERRRRRRRRREEEEEEEEEEEMMMEEEEEEEEEMKKK...",
    "KKKRRRMKKERRRRRRREEEEEEEEEEEEEMMMMMMMMMMMKKK....",
    "KKMRRMKKKKEEEEEEEEEKMRRMKKKKKKKKMMMMMMMKKKK.....",
    "KKMMMMKKKKKMMEEEKKKKMMMMKKKKKKKKKKKKKKKKKK......",
    "KKKMMKKK.KKKMMKKKKKKKMMKKK.....KKKKKKKKK........",
    ".KKKKKK...KKKKKKK..KKKKKK.......................",
    "..KKKK.....KKKK.....KKKK........................"
  ] };

  const eyes = { x: 29, y: 20, rows: [
    "..............KKKKK...",
    "...KKKKK.....KMMMMMK..",
    "..KMMMMMK...KMFFFFFMK.",
    ".KMFFFFFMK.KMFFKKKKKMK",
    "KMFFKKKKKMKKMFFKKWKKMK",
    "KMFFKKWKKMKKFFFKKKKKFK",
    "KFFFKKKKKFKKMFFKKKKKMK",
    "KMFFKKKKKMKKMFFKKKKKMK",
    "KMFFKKKKKMK.KMFFFFFMK.",
    ".KMFFFFFMK...KMMMMMK..",
    "..KMMMMMK.....KPEEK...",
    "...KPEEK......KPEEK...",
    "...KPEEK......KPEEK...",
    "...KPEEK......KPEEK...",
    "...KPEEK......KPEEK...",
    "...KPEEK......KPEEK...",
    "...KPEEK......KPEEK...",
    "...KEEEK......KEEEK...",
    "...KEEEK......KEEEK...",
    "...KEEEK......KEEEK...",
    "....KKK........KKK...."
  ] };

  const smoke = { x: 7, y: -1, rows: [
    "WWWWWCCC..",
    "WWWWWCWWW.",
    "WWWWWWWWWW",
    "WWWWWWWWWW",
    "WWWWWWWWWW",
    "SSCCCCWWW.",
    ".SSCCCCC.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 16, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const stretch = Math.min(1, Math.max(0, (t - 5) / 7), Math.max(0, (31 - t) / 6));
    paint(cottage);
    if (t >= 9 && t <= 25) {
      const age = t - 9;
      if (age < 13) paint(smoke, -Math.floor(age / 3), 1 - Math.floor(age * 0.64));
      else disk(7, 3 - Math.floor(age * 0.64), age < 15 ? 2 : 1, "C");
    }
    paint(eyes, 0, -Math.round(stretch * 5));
    paint(crab);
    return canvas;
  };
})();
return hermit_16bit;
},
function(){
const whale_16bit = (() => {
  // 潮吹きクジラ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", W: "#fffefd", P: "#ff8980",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const tail = { x: -2, y: 12, rows: [
    "....................KKK..",
    "..................KKKKKK.",
    "................KKKKKaKK.",
    "..............KKKKKaaaKK.",
    ".............KKKKaaacaKK.",
    ".KKKKKKKKK...KKaaacccaKKK",
    "KKKKKKKKKKKKKKKabcddcaaKK",
    "KKaaaaaaaKKKKKaacdddbbaKK",
    "KKabbbdddddKKKabdddcbbaKK",
    "KKKabbdddddaKKadddccbbaKK",
    ".KKaabbbbbbaaacddccbbaKKK",
    ".KKaabbbbbbbbacccccbaKKK.",
    ".KKKaabbbbbbbcccccbbaKK..",
    "..KKaaaabbbbbbccccbaKKK..",
    "..KKKKaaaabbbbbbcbaKKKK..",
    "...KKKKKKaaabbbbbbbaKKKK.",
    ".....KKKKKKaabbbbbbaaaKKK",
    "........KKKaabbbbbbbaaaKK",
    ".........KKKaabbbaaaaaKKK",
    "..........KKKaaaaaaaKKKK.",
    "...........KKaaaaaKKKKK..",
    "...........KKKaaKKKKK....",
    "............KKKKKKK......",
    ".............KKKK........"
  ] };

  const whale = { x: 10, y: 14, rows: [
    "...................KKKKKKKKKKKKKKK..............",
    "..................KKKKKKKKKKKKKKKKKKK...........",
    "................KKKKbbbbbbcccccccKKKKKK.........",
    "..............KKKKKcbbbbbbdddddcccccKKKKK.......",
    ".............KKKKdddddWWWWWdddddddccccKKKK......",
    "............KKKcdddddnWWWWWddddddddcccccKKK.....",
    "...........KKKddddddnnnddddddddddddddccccKKK....",
    "..........KKKdddddnnnndcccccccccccccddccccKKK...",
    ".........KKKcddddnnnnccccccccccccccccccccccKK...",
    "........KKKbddddnnnccccccccccccccccccccccccKKK..",
    ".KKKKKKKKKbcddddnnccccccccccccccccccccccccccKK..",
    "KKKKKKKKKKbcddddccccccccccccccccccccccccccccKKK.",
    "KKaaaaaKKbcccddcccccccccccccKKKccccccccccccccKK.",
    "KKaccaaaabcccddccccccccccccKWWWKcccccccccccccKK.",
    "KKKaccccccccccdcccccccccccKKWWWKKccccccccccccKK.",
    ".KKaccccccccccccccccccccccKKWWWKKccccccccccccKK.",
    ".KKKacccccccccccccccccccccKKKKKKKccccccccccccKK.",
    "..KKacccccccccccccccccccccKKKKKKKccccccccccccKK.",
    "..KKaaccccccccccccccccccccKKbbbKKccccccccccccKK.",
    "..KKKacccccccccccccaaccccccKbbbKcccccccccccccKKK",
    "...KKaacccccccccacccbcPPPPPPKKKcccccccccAAWaaaKK",
    "...KKaacccccaabcccccbaPPPPPPccccaaAAWWWWaaaaaaKK",
    "...KKKaaccabbcccccbbbaccccccccccaaaaWaaaaaaabKKK",
    "....KKaaacacccccbbbbbaacccccWWWWWaaaaaaaaWWWaKK.",
    "....KKKaabbcccbbbbbbbaacWWWWWWWWWWWaaaWWWWWAKKK.",
    ".....KKaaabbbbbbbbbbaaWWWWWWWWWAWWWWAWWWWWWAKK..",
    ".....KKKaabbbbbbbbaaaWWWWWAWWWWAWWWWAWWWWWAKKK..",
    "......KKKbbbbbbbaaaaWWWWWWAWWWWAWWWWWAWWWAAKK...",
    ".......KKbbbbbaaaaAAWWWWWWAWWWWWAWWWWAWAAAKKK...",
    ".......KKaaaaaaaaAAAAWWWWWWAWWWWAWWWWAAAaKKK....",
    ".......KKKKKaabbAAAAAAAWWWWAWWWWAWWAAAAaKKK.....",
    "........KKKKKaaaAAAAAAAAWWWAWWWWAAAAAAaKKK......",
    "...........KKKKKaaAAAAAAAWWWAAAAAAAAaKKKK.......",
    "............KKKKKKKKbAAAAAAAAAAAAKKKKKKK........",
    "...............KKKKKKKKKAAAAaKKKKKKKKK..........",
    "...................KKKKKKKKKKKKKKK..............",
    ".......................KKKKKKK.................."
  ] };

  const spout = { x: 18, y: 0, rows: [
    "........................bb......",
    "......bb............bbbbccb.....",
    "....bbccbb........bbccWWWWcbb...",
    "..bbcnnnncbb.....bcccdWWWWcccb..",
    ".bccdnnnnddcbb...bcddnndddddccb.",
    ".bcdddddddddccb.bcddnnndccdddccb",
    ".bcdddcdddddddcbbcdnnncccccccccb",
    "bcddccbccddddddbcddnncccbbcccccb",
    "bcccbb.bcccddddccdnnnbbb..bcccb.",
    "bcbb....bbcddddddnnnb......bbcb.",
    ".b........bcddddnnncb........b..",
    "..........bcddddnncb............",
    "...........bcdddddb.............",
    "...........bcddddcb.............",
    "...........bccddccb.............",
    "............bcdccb..............",
    "............bccccb..............",
    ".............bbbb..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const swing = Math.sin(t * Math.PI / 20);
    tilt(tail, 16, 30, 0.26 * swing);
    paint(whale);
    const spray = (t + 9) % 40;
    if (spray < 20) {
      const h = Math.min(16, (spray + 1) * 3, (20 - spray) * 3);
      const width = Math.round(h * 0.95);
      for (let y = 0; y < h; y++) {
        const row = spout.rows[Math.floor(y * spout.rows.length / h)];
        for (let i = -width; i <= width; i++) {
          const k = Math.floor((i + width) * (row.length - 1) / (2 * width));
          dot(33 + i, 17 - h + y, row[k]);
        }
      }
    }
    if (spray >= 7 && spray < 19) {
      const y = 8 + Math.floor((spray - 7) ** 2 / 12);
      disk(18, y, 1, "d");
      disk(49, y, 2, "d");
      dot(49, y - 1, "W");
    }
    return canvas;
  };
})();
return whale_16bit;
},
function(){
const shuriken_16bit = (() => {
  // 紅芯の手裏剣　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    G: "#ffbf2f", Y: "#fff28a"
  };

  const steel = { x: -2, y: -2, rows: [
    "....................KKK..................................",
    "...................KKKKKK................................",
    "...................KKBKKKKK..............................",
    "...................KKBABKKKKK............................",
    "...................KKBAAABKKKK...........................",
    "...................KKKBAAABBKKK..........................",
    "....................KKBCAAAABKKK.........................",
    "....................KKBWCAAAABKKK........................",
    "....................KKBWWCASAABKKK.......................",
    "....................KKKWWCASSABBKK.......................",
    ".....................KKWWWCASSSBKKK......................",
    ".....................KKBWWCCSSSSBKKK.....................",
    "....................KKKBWWCCASSSSBKKK....................",
    "....................KKBBWWCCASSSSSBKK....................",
    "....................KKBBWWWCAASSSSBKKK...................",
    "....................KKBBWWWCAASSSSSBKK...................",
    "...................KKKBBWWWCCAASSSSBKK...................",
    "...................KKBBWWWWCCAABSSSSKKK..................",
    ".................KKKKBBWWWCCCABBBBSSBKK..................",
    "..............KKKKKKBBBBWCCCCBBABBBBBKKKK..........KKKKK.",
    "............KKKKKKBBBBBBBBBBBBAAWWBBBBKKKKKKK..KKKKKKKKKK",
    "...........KKKKBBSSSSSSBBBBBBBACCWWWBBBBKKKKKKKKKKKKBBBKK",
    "..........KKKBBSSSSSSSBBBBBBBAACCCWWWWBBBBBBKKKKBBBBAAKKK",
    "........KKKKBSSSSSSSSAAABBBBBACCCCCWWWWWBBBBBBWWWWCAABKK.",
    ".......KKKKBSSSSSSSSAAAABBBBAACCCCCCCWWWWWWWWWWWWCAAAKKK.",
    "......KKKBBSSSSSSSAAAAAABBBBAAACCCCCCCWWWWWWWWWCCAAABKK..",
    ".....KKKBBSSSSSSAAAAAABBBBBAAAAAACCCCCCWWWWCCCCAAAABKKK..",
    "....KKKBAASSSSAAAAAAAABBBBBAAAAAAACCCCCCCCCCCCASSAABKK...",
    "...KKKBAASSSAAAACCCCCBBBBBBBAAAAAAAACCCCCAAAASSSAABKKK...",
    "...KKBAASSACCCCCCCCCCBBBBBBBAAAAAAAAAAAAAAASSSSAABKKK....",
    "..KKKBAAAACCCCWWWWCCBBBAABBBBAAAAAAAAAAAASSSSSSBBKKK.....",
    "..KKBAAACCWWWWWWWWWCBBBAABBBBAAAAAAAAAASSSSSSSBBKKK......",
    ".KKKAAACWWWWWWWWWWWWBBBAAABBBBAAAAAAASSSSSSSSBKKKK.......",
    ".KKBAACWWWWBBBBBBWWBBBBAAABBBBAAAAAASSSSSSSSBKKKK........",
    "KKKAABBBBKKKKBBBBBBBBSBAAABBBBBBBBBSSSSSSSBBKKK..........",
    "KKBBBKKKKKKKKKKKKBBBBSSAAAAABBBBBBSSSSSSBBKKKK...........",
    "KKKKKKKKKK..KKKKKKKBBSSSAAAACCBBBBBBBBBKKKKKK............",
    ".KKKKK..........KKKKBSSSSAAACCCCWBBBBKKKKKK..............",
    "..................KKBSSSSAAACCCWWWBBKKKK.................",
    "..................KKKSSSSSAACCWWWWBBKK...................",
    "...................KKBSSSSAACCWWWBBKKK...................",
    "...................KKBSSSSSAACWWWBBKK....................",
    "...................KKKBSSSSAACWWWBBKK....................",
    "....................KKBSSSSSACCWWBBKK....................",
    "....................KKKBSSSSACCWWBKKK....................",
    ".....................KKKBSSSSCCWWBKK.....................",
    "......................KKKBSSSACWWWKK.....................",
    ".......................KKBBASSACWWKKK....................",
    ".......................KKKBAASACWWBKK....................",
    "........................KKKBAAAACWBKK....................",
    ".........................KKKBAAAACBKK....................",
    "..........................KKKBBAAABKKK...................",
    "...........................KKKKBAAABKK...................",
    "............................KKKKKBABKK...................",
    "..............................KKKKKBKK...................",
    "................................KKKKKK...................",
    "..................................KKK...................."
  ] };

  const ruby = { x: 13, y: 13, rows: [
    "...........KKKKK...........",
    "........KKKDDDDDKKK........",
    "......KKDDDDDDDDDDDKK......",
    ".....KDDDCCCCCCCSSDDDK.....",
    "....KDDCCCCHHHHHCCSSDDK....",
    "...KDDCCCHHYYYGHHHCSSDDK...",
    "..KDDCCHYYYYEEEYYGHHSSDDK..",
    "..KDCCHYYRRRRRRREYGHHSSDK..",
    ".KDDCCYYRRRRRRRRREYGHSSDDK.",
    ".KDCCHYYRPWWWPRRREEGGHSSDK.",
    ".KDCCHYMRPWWWPRRREEMGHSSDK.",
    "KDDCHYYRRPPPPPRRRREEGHHSDDK",
    "KDDCHYYERRRRRRRRREEEGGHSDDK",
    "KDDCHYYERRRRRRRRREEEGGHSDDK",
    "KDDCHGYMRRRRRRRRREEMGGHSDDK",
    "KDDCHHYMERRRRRRPPEEMGHHSDDK",
    ".KDSCHYMMEEEEEEPPEMMGHSSDK.",
    ".KDSCHGYMMEEEEEEEMMGGHSSDK.",
    ".KDDSCHGYMMMEEEMMMGGHSSDDK.",
    "..KDSSHHGGMMMMMMMGGHHSSDK..",
    "..KDDSSHHGGGGGGGGGHHSSDDK..",
    "...KDDSSSHHHGGGHHHSSSDDK...",
    "....KDDSSSSHHHHHSSSSDDK....",
    ".....KDDDSSSSSSSSSDDDK.....",
    "......KKDDDDDDDDDDDKK......",
    "........KKKDDDDDKKK........",
    "...........KKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    const spin = t * Math.PI / 16;
    tilt(steel, 26, 26, spin);
    paint(ruby);
    const phase = t % 8;
    if (phase >= 1 && phase <= 5) {
      const angle = phase * Math.PI / 16 - 0.24;
      shine(26 + Math.round(24 * Math.sin(angle)), 26 - Math.round(24 * Math.cos(angle)), 4 - Math.abs(phase - 3));
    }
    return canvas;
  };
})();
return shuriken_16bit;
},
function(){
const melonsoda_16bit = (() => {
  // メロンクリームソーダ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", C: "#daeaff", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    H: "#733828", I: "#ffdf9e", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", X: "#3bd7bf",
    z: "#9cffe7", b: "#2a56ae", d: "#64ceff", n: "#bcf4ff",
    w: "#dec0a1"
  };

  const glass = { x: 2, y: 10, rows: [
    "...........KKKKKKKKKKKKKKKKKKKKKKK...........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".....KKKKKKKVVVVVVVVVVVVVVVVVVVVVKKKKKKK.....",
    "...KKKKKVVVVXXXXXXXXXXXXXXXXXXXXXVVVVKKKKK...",
    ".KKKKKVVXXXXLLLLLLLLLLLLLLLLLLLXXXXXXVVKKKKK.",
    "KKKKVXXXLLLLLLLLLLLLLLLLLLLLLLLLLLLXXXXXVKKKK",
    "KKbVXLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLXXXVbKK",
    "KKVXLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLXXXVKK",
    "KKVXLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLXXXVKK",
    "KKVXnnnLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLXXXVKK",
    "KKKVnnnLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLXXXVKKK",
    ".KKbVXXXLLLLLLLLLLLLLLLLLLLLLLLLLLLXXXXXVbKK.",
    ".KKbdnVWWXXXLLLLLLLLLLLLLLLLLLLXXXXXXVVddbKK.",
    ".KKbbdNWWVVVXXXXXXXXXXXXXXXXXXXXXVVVVNNdbbKK.",
    ".KKbbdnWWWLLVVVVVVVVVVVVVVVVVVVVVUUUUNNdbKKK.",
    ".KKKbdnNWWLLLLLLLLLLLLLLLLLLLLLLUUUUNNNdbKK..",
    "..KKbddNWWWLLLLLLLLLLLLLLLLLLLLLUUUUNNddbKK..",
    "..KKbddnNWWLLLLLLLLLLLLLLLLLLLLLUUUUzzdbbKK..",
    "..KKbbdnNWWLLLLLLLLLLLLLLLLLLLLLUUUNzzdbbKK..",
    "..KKbbdnNWWWLLLLLLLLLLLLLLLLLLLLUUUzzzdbKKK..",
    "..KKbbddnNWWLLLLLLLLLLLLLLLLLLLUUUUzzddbKK...",
    "..KKKbddnNWWLLLLLLLLLLLLLLLLLLLUUUzzzdbbKK...",
    "...KKbbdnNNUULLLLLLLLLLLLLLLLLLUUUzzddbKKK...",
    "...KKbbdnnNWWLLLLLLLLLLLLLLLLLLUUzzzdbbKK....",
    "...KKKbbdnNWWULLLLLLLLLLLLLLLLUUUzzddbKKK....",
    "....KKbbdnnWWUUULLLLLLLLLLLLLUUUzzzdbKKK.....",
    "....KKKbddnnNUUUUULLLLLLLLLLUUUNzzdbbKK......",
    ".....KKbbddnnNNUUUUULLLLUUUUUNNNNdbbKKK......",
    ".....KKKbdddnnnNUUUUUUUUUUUUNNNNddbKKK.......",
    "......KKbbdddnnnNNUUUUUNNNNNNNNddbbKK........",
    "......KKKbbbddnnnNNNNNNNNNNNNdddbbKKK........",
    ".......KKKbbbdddnnnnnnnnnnnddddbbKKK.........",
    "........KKKKbbddddddnnnndddddbbbKKK..........",
    ".........KKKKbbbdddddddddddbbbbKKK...........",
    "...........KKKKbbbbbbbbbbbbbbbKKK............",
    "............KKKKKKSnWWWnnSSKKKKK.............",
    "..............KKKKSnWWWnnSSKKKK..............",
    "..............KKKKSnWWWnnSSKKKK..............",
    "........KKKKKKKKSSnnWWWnnnSSSKKKKKKKK........",
    ".......KKKKKKKKSSnnnWWWnnnnSSSKKKKKKKK.......",
    "......KKKCCWWSSSnnnnWWWnnnnnSSSSCCCCKKK......",
    ".....KKKSCCWSSSSSSSSSSSSSSSSSSSSSCCCSKKK.....",
    ".....KKSSCCCCCCCCCCCCCCCCCCCCCCCCCCCSSKK.....",
    ".....KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK.....",
    "......KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const straw = { x: 33, y: -1, rows: [
    "...........KKKKK..",
    "..........KRRWWMK.",
    "..........KRRRRMK.",
    ".........KMWRRRRRK",
    ".........KMWWWRRRK",
    "........KMWWWWMMK.",
    "........KMWWWWMMK.",
    ".......KRRWWWMMK..",
    ".......KRRRRWMMK..",
    "......KMWRRRRRK...",
    "......KMWWWRRRK...",
    ".....KMWWWWMMK....",
    ".....KMWWWWMMK....",
    "....KRRWWWMMK.....",
    "....KRRRRWMMK.....",
    "...KMWRRRRRK......",
    "...KMWWWRRRK......",
    "..KMWWWWMMK.......",
    "..KMWWWWMMK.......",
    ".KRRWWWMMK........",
    ".KRRRRWMMK........",
    "KMWRRRRRK.........",
    "KMWWWRRRK.........",
    "KMWWWMMK..........",
    "KMMMMMMK..........",
    "KMMMMMK...........",
    ".KKKKK............"
  ] };

  const scoop = { x: 8, y: -4, rows: [
    ".........................KK....",
    "........................KHHK...",
    "......................KKHHHK...",
    "...............KKKKK.KHHHHK....",
    ".............KKRRRRRKHHHHK.....",
    "..........KKKRRRRRRRRRHKK......",
    ".......KKKFFFRRRRRRRRRHK.......",
    ".....KKFWWWWRPWWWRRRRRRK.......",
    "....KFWWWWWWRPWWWRRRRRRK.......",
    "...KWWWWWWWMRPPPPRRRRRRMK......",
    "..KWWWWWWWWMRPPPPRRRRRRMIK.....",
    ".KFWWWWWWWWMRRRRRRREEERMFIK....",
    ".KWWWWWWWWWWMRRRRRREEEMFFIIK...",
    "KFWWWWWWWWWWMRRRRRRRRRMFFFIK...",
    "KFWWWWWWWWWWWMMRRRRRMMWFFFIIK..",
    "KFWWWWWWWWWWWWMMMMMMMWWFFFIIK..",
    "KFWWWWWWWWWWWWWWMMMWWWWFFFIIK..",
    "KFFWWWWWWWWWWWWWWWWWWWFFFFFFK..",
    "KFFWWWWWWWWWWWWWWWWWWWFFFFFFFK.",
    "KFFFFFFFWWWWWWWWWWWWWFFFFFFFFK.",
    "KIFFFFFFFWWWWWWWWWFFFIFFFFFFFIK",
    "KwFFFFFFFWFFFFFWWFFFFIFFFFFFFIK",
    "KIFFFFFFFFFFFFFFFFFFFIFFFFFFFIK",
    "KIFFFFFFFFFFFFFFIFFFFFIFFFFFIK.",
    "KIFFFFFFIFFFFFFFIFFFFFFIIIIIK..",
    ".KIFFFFFIFFFFFFFIFFFFFFFIIIK...",
    "..KIIIIIIFFFFFFFIIFFFFFIKKK....",
    "...KIIIwwIFFFFFIIIIIIIIK.......",
    "....KKKKKwIIIIIwwwwIIIK........",
    ".........KKIIIKKKKKKKK.........",
    "...........KKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 13, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(glass);
    for (let i = 0; i < 9; i++) {
      const y = 38 - (t + i * 7) % 24;
      const x = 16 + i * 7 % 18 + Math.round(Math.sin((t + i * 8) * Math.PI / 12));
      if (y < 21 || Math.abs(x - 24) + y > 43) continue;
      disk(x, y, i % 3 ? 1 : 2, "z");
      dot(x, y - 1, "W");
    }
    paint(straw);
    paint(scoop, 0, Math.round(Math.sin(t * Math.PI / 24)));
    return canvas;
  };
})();
return melonsoda_16bit;
},
function(){
const excavator_16bit = (() => {
  // 小さなショベルカー　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", E: "#bf1c39", R: "#f43c49",
    j: "#482333", H: "#733828", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", a: "#202e63", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const machine = { x: -2, y: 5, rows: [
    "........KKKKKKKKKKKKKKKKKK..............",
    ".......KKKKKKKKKKKKKKKKKKKK.............",
    "......KKKGGYYYYYYYYYGGGGGKKK............",
    "......KKHGGGGGGGGGGGGGGGGHKK............",
    "......KKHHHHHHHHHHHHHHHHHHKK............",
    "......KKKHHHHHHHHHHHHHHHHHKKK...........",
    "......KKKHHGaadddaadddaaGHHKK...........",
    "......KKHHGGaddddaadddcaaGHKKK..........",
    "......KKHGGaddddnaaddcccaGGHKKK.........",
    "......KKHGGadddnnaaddccccaGGHKK.........",
    "......KKHGGaddnnnaadcccccaGGHKK.........",
    "......KKHGGadnnndaadcccccaGGHKK.........",
    "......KKHGGadnnddaaccccccaGGHKK.........",
    "......KKHGGadddddaaccccccaGGHKK.........",
    "......KKHGGadddddaaccccccaGGHKK.........",
    "......KKHGGacccccaaccccccaGGHKK.........",
    "...KKKKKHGGaaaaaaaaccccccaGGHKK.........",
    "..KKKKKKHGGGGGGGGaaccccccaGGHKKK........",
    "..KKYYYYHHHHHHHHGGaaaaaaaaGGHGKKK.......",
    ".KKKYYYYYYYYYYYHGGaaaaaaaaGGHGOKKK......",
    "KKKOGGGGGGGGGGGHHGGHHHHGGGGGHGOOKKK.....",
    "KKHOGGjjGjjGjjGGHGGHHHHGGGGGHGOOHKK.....",
    "KKRRRGjjGjjGjjGGHGGGGGGGGGGGHGOOHKK.....",
    "KKRRRGjjGjjGjjGGHGGGGGGGGGGGHGOOHKK.....",
    "KKEEEGjjGjjGjjGGHHHHHHHHHHHHHGOOHKK.....",
    "KKEEEOjjOjjOjjOOOOOOOOOOOOOOOOOOHKK.....",
    "KKHHOOOOOOOOOOOOOOOOOOOOOOOOOOOHHKK.....",
    "KKKHHOOOOOOOOOOOOOOOOOOOOOOOOOHHKKK.....",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK......",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHKKKK......",
    "...KKKKKKKjjjjjjjjjjjjjjjjjjjjKKKKK.....",
    "....KKKKKKjjjjjjjjjjjjjjjjjjjjKKKKKK....",
    "...KKKKBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK...",
    "..KKKKBKKKBBBBBKKKBBBBBKKKBBBBBKKKKKKK..",
    ".KKKKKKSSSKKDKKSSSKKDKKSSSKKDKKSSSKKKKK.",
    "KKKKBKSAASSKDKSAASSKDKSAASSKDKSAASSKKKKK",
    "KKKBKSSAABSSKSSAABSSKSSAABSSKSSAABSSKKKK",
    "KKKBKSBBBBBSKSBBBBBSKSBBBBBSKSBBBBBSKKKK",
    "KKKBKSSBBBSSKSSBBBSSKSSBBBSSKSSBBBSSKKKK",
    "KKKKBKSSBSSKDKSSBSSKDKSSBSSKDKSSBSSKKKKK",
    ".KKKKKKSSSKKDKKSSSKKDKKSSSKKDKKSSSKKKKK.",
    "..KKKKBKKKBBBBBKKKBBBBBKKKBBBBBKKKKKKK..",
    "...KKKKBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const boom = { x: 19, y: 0, rows: [
    "................KKKKKKKK...",
    "...............KKKKKKKKKK..",
    "..............KKKHHHHHHKK..",
    ".............KKKHHGGOOHKKK.",
    "............KKKHHGGGGGOHKK.",
    "...........KKKHHYYGGGOOHKKK",
    "..........KKKHHYYYGGGOOOHKK",
    ".........KKKHHYYYGGGOOOOHKK",
    ".........KKHHYYYGGGOOOOHKKK",
    "........KKKHYYYGGGOOOOHKKK.",
    ".......KKKHYYYGGGGOOOHKKK..",
    "......KKKHYYYGGGGOOOHHKK...",
    ".....KKKHYYYGGGGOOOHHKKK...",
    "....KKKHYYYGGGGOOOCCKKK....",
    "...KKKHYYYGGGGGOOCCCKK.....",
    "...KKHGYYGGGGGOODCCDKK.....",
    "...KKHGGGGGGGOOOCCCDKK.....",
    "..KKKHGGGGGGOOODCCDKKK.....",
    "..KKHGGGGGGGOOHCCCDKK......",
    "..KKHGGGGGGOOHCCCDKKK......",
    "..KKHGGGGGOOHHCCDDKK.......",
    ".KKKHGGGGGOOHCCCDKKK.......",
    ".KKHGGGGGOOHDCCDDKK........",
    ".KKHGGGGGOOHCCCDKKK........",
    ".KKHjjjjjOODCCDKKK.........",
    "KKKjOYYYOjHDDDDKK..........",
    "KKjOYYYYYOjDDDKKK..........",
    "KKjOYYYYYOjDDDKK...........",
    "KKjOYYYYYOjDDKKK...........",
    "KKjOOYYYOOjHKKK............",
    "KKjOOOOOOOjKKK.............",
    "KKKjOOOOOjHKK..............",
    ".KKKjjjjjKKKK..............",
    "..KKKKKKKKKK...............",
    "...KKKKKKK................."
  ] };

  const arm = { x: 33, y: -1, rows: [
    "...KKKKKKK...............",
    "..KKKKKKKKKK.............",
    ".KKKHHHHHKKKKK...........",
    "KKKHGGGGGHHKKKK..........",
    "KKHGGGjGGGHHHKK..........",
    "KKHGGjjjGGHGHKKK.........",
    "KKHGjjjjjGHGHHKK.........",
    "KKHGGjjjGGHYGHKKK........",
    "KKHGGGjGGGHYYHHKK........",
    "KKKHGGGGGHGYYGHKKK.......",
    ".KKKHHHHHGGYYYHHKK.......",
    "..KKKHHHGGGGYYGHKK.......",
    "...KKKHHHGGGYYYHKKK......",
    "....KKKSSGGGGYYHHKK......",
    "....KKBSSSGGGYYYHKKK.....",
    "....KKBKSSGGGGYYHHKK.....",
    "....KKKBSSSGGGYYYHKK.....",
    ".....KKBKSSHGGGYYHKKK....",
    ".....KKKBSSSGGGYYYHKK....",
    "......KKBKSSHGGGYYHKKK...",
    "......KKKBSSSGGGGGHHKK...",
    ".......KKBKSSHGGGGGHKKK..",
    ".......KKKBSSSGGGGGHHKK..",
    "........KKBKSSHGGGGGHKK..",
    "........KKKBSSSHGGGGHKKK.",
    ".........KKBKSSHGGGGGHKK.",
    ".........KKKKSSHHGGGGHKKK",
    "..........KKKKKHHGGGHHHKK",
    "............KKKKHHGHHHHKK",
    "..............KKHHHHHKKKK",
    "..............KKKHHKKKKK.",
    "...............KKKKKKK...",
    "................KKKK....."
  ] };

  const bucket = { x: 36, y: 24, rows: [
    "...............KKK....",
    "..............KDDDKK..",
    "............KKDDDDDKK.",
    "...........KKDDAAADDK.",
    "...........KKDAAAAADK.",
    "...........KKDDAAADDK.",
    "...........KKBDDDDDKK.",
    "..........KKKBBDDDSBKK",
    ".KK.......KKBBSSSSSBKK",
    "KKKKKK...KKKBBSSSSBBKK",
    ".KKKKKKKKKKBBSSSSSBBKK",
    ".KKBCCBKKKKBBSSSSSBKKK",
    "..KKBBCCCBBBBSSSSBBKK.",
    "..KKKKBBBCCBSSSBBBKKK.",
    "...KKKKKBBBBSBBBBKKK..",
    "....KKKKKKBBBBKKKKKK..",
    "......KKKKKKKKKKKKK...",
    "........KKKKKKKKKK....",
    "..........KKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const lift = Math.pow(Math.sin(t * Math.PI / 56), 2);
    const curl = Math.max(0, Math.sin((t + 2) * Math.PI / 56));
    const boomAngle = -0.18 * lift;
    const armAngle = 0.18 * lift;
    const dx = Math.round(14 * (Math.cos(boomAngle) - 1) + 23 * Math.sin(boomAngle));
    const dy = Math.round(14 * Math.sin(boomAngle) - 23 * (Math.cos(boomAngle) - 1));
    const handX = dx + Math.round(13 * (Math.cos(armAngle) - 1) - 23 * Math.sin(armAngle));
    const handY = dy + Math.round(13 * Math.sin(armAngle) + 23 * (Math.cos(armAngle) - 1));
    paint(machine);
    tilt(boom, 25, 28, boomAngle);
    tilt(arm, 39, 5, armAngle, dx, dy);
    tilt(bucket, 52, 28, 0.93 * curl, handX, handY);
    return canvas;
  };
})();
return excavator_16bit;
},
function(){
const gramophone_16bit = (() => {
  // 真鍮の蓄音機　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", E: "#bf1c39", R: "#f43c49", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e"
  };

  const player = { x: -2, y: 12, rows: [
    "................KKKKKKKK.................................",
    "..........KKKKKKKKKKKKKKK................................",
    ".........KKKKKKKKHHHHHHKKK...............................",
    "........KKKHHHHHHHOOOOOOKK...............................",
    ".......KKKHHOOOOOOOOOOOOKKK..............................",
    "......KKKHHOOGGOOOOOOOOOHKK..............................",
    ".....KKKHHOOGGGOOOOOOOOOOKKK.............................",
    "....KKKHOOOGGGOOOOOOOOOOOHKK.............................",
    "...KKKHOOOGGGOOOOOOOOOOOOHKKK............................",
    "...KKHOOOGGGOOOOOOOOHHHHHHHKK............................",
    "...KKHOOGGGOOOOHHHHHHHHHHHHKK............................",
    "...KKHOGGGOOOOHKKKKKKKKKKKKKK............................",
    "...KKHOYGOOOHHHKKKKKKKKKKKKKKKK..........................",
    "...KKHOYOOOHHHKKKKKKKKKKKKKKKKKKKKKK.....................",
    "...KKHOYOOOHHHKKKDDDDDDDDDDDDDKKKKKKKKK..................",
    "...KKHOYOOOHDDDDDDDKKKKKKKKKDDDDDDDKKKKKK................",
    "...KKHOYODDDDKKKKKKKKRRRRRKKKKKKKKDDDDKKKKK..............",
    "...KKHODDDKKKKKKKKKRRRGGGRRRKKKKKKKKKDDDKKKK.............",
    "...KKKDDDKKKKKKKKERRRRGGGRRRREKKKKKKKKDDDKKK.............",
    "..KKKKDDDKKKKKKKKEERRRGGGRRREEKKKKKKKKDDDKKKKKKK.........",
    ".KKKKKDDDKKKKKKKKEEEERRRRREEEEKKKKKKKKDDDKKKKKKKK........",
    "KKKHHKKDDDKKKKKKKKKEEEEEEEEEKKKKKKKKKDDDKKHHHHHKKK.......",
    "KKHOOKKKKDDDDKKKKKKKKKKKKKKKKKKKKKDDDDKKKKOOOOOHKK.......",
    "KKHOOOOKKKKKDDDDDDDKKKKKKKKKDDDDDDDKKKKKOOOOOOOHKK.......",
    "KKHOOOOOOKKKKKKKKDDDDDDDDDDDDDKKKKKKKKOOOOOOOOOHKK.......",
    "KKHHHHHHHHHHKKKKKKKKKKKKKKKKKKKKKKKHHHHHHHHHHHHHKK.......",
    "KKKHHHGGOOHHHHHHHHKKKKKKKKKKKHHHHHHHHHHHGGOOHHHKKK.......",
    ".KKjjHGGOOjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjGGOOHjjKK..KKKKK.",
    ".KKjjHGGOOjHHHHHHHHOOOOOOOOOOOHHHHHHHHjjGGOOHjjKKKKKKKKKK",
    ".KKjjHGGOOjHHHHHHHOGYYYYYYYYGGOHHHHHHHjjGGOOHjOOKKKKHHHKK",
    ".KKjjHGGOOjHHHHHHHOGYYYYYYYYGGOHHHHHHHjjGGOOHjOOOKKKHHHKK",
    ".KKjjHGGOOjHHHHHHHOGGGGGGGGGGGOHHHHHHHjjGGOOHjjOOOGGHHHKK",
    ".KKjjHGGOOjHHHHHHHOGGGGGGGGGGGOHHHHHHHjjGGOOHjjKOOGGHHHKK",
    ".KKjjHGGOOjHHHHHHHHOOOOOOOOOOOHHHHHHHHjjGGOOHjjKKKGGHHHKK",
    ".KKjjHGGOOjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjGGOOHjjKKKKKKKKKK",
    ".KKjjHOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOOHjjKKKKKKKKK.",
    ".KKjOOOTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOOjKK........",
    ".KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKK........",
    "..KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK.........",
    "...KKKjjjjjjjKKKKKKKKKKKKKKKKKKKKKKKKjjjjjjjKKK..........",
    "....KKjjjjjjjKKKKKKKKKKKKKKKKKKKKKKKKjjjjjjjKK...........",
    "....KKKjjjjjKKK....................KKKjjjjjKKK...........",
    ".....KKKKKKKKK......................KKKKKKKKK............",
    "......KKKKKKK........................KKKKKKK............."
  ] };

  const horn = { x: 10, y: -2, rows: [
    "......................KKKKKKKK..................",
    ".................KKKKKKKKKKKKKKK................",
    "................KKKKKKKHHHHHHKKKKKK.............",
    "................KKHHHHHYYYYYGHHKKKKKK...........",
    "...............KKKYYYYYWWWWYYYGHHHKKKKK.........",
    "..............KKKHYWWWWWWWWYYYYYGHHHKKKK........",
    ".............KKKHYYWWWWWOOOOYYYYYYGHHHKKK.......",
    ".............KKHHYYOOOOOOOOOOOYYYYYYGHHKKK......",
    "............KKKHHYYOOOOOOJJJJOOOYYYYYGHHKKK.....",
    "...........KKKHHYYYOOJJJJJJJJJJOOOYYYYGHHKKK....",
    "..........KKKHHHYYYOOJJJJJJJJJJJJOOOYYYGHHKK....",
    "..........KKHHHHYYYYOOJJJJHHHJJJJJJOOYYYGHKKK...",
    "........KKKKHHGGHYYYOOHHHHHHHHHJJJJJJOYYIIHKKK..",
    "......KKKKKHOGGGHYYYOOOHHHHHHHHHJJJJJJOYIIIHKKK.",
    "...KKKKKKHOGGYYYYHYYOOOHHjjjjjjjHHJJJJJGGIIGHKK.",
    ".KKKKKKOGGYYYYYYYHYYYOOJHjjjjjjjHHHHJJJOGIIIHKK.",
    "KKKKHHHYYYYYYYGGGHYYYOOOjjjjjjjjjHHHHJJJOGIIHKK.",
    "KKHGGHHYYYYGGGGGGGHYYYOOjjjjjjjjjHHHHJJJOOIIHKK.",
    "KKKGGHHHGGGGGGGGGGHYYYYOjjjjjjjjjHHHHJJJJOGGHKKK",
    ".KKGGGHHGGGGGGGGGGGHYYYOOjjjjjjjHHHHHJJJJOGGGHKK",
    ".KKGGGHHGGGGGGGGGGGGHGYYOjjjjjjjHHHHHJJJJJGGGHKK",
    ".KKKOOHHHOOOOOOOOOGGGHGYYOOOOJHHHHHHJJJJJJOGGHKK",
    "..KKOOOHHOHHHHHHOOOOGHHGGYGOOOOJHHJJJJJJJOOGGHKK",
    "..KKKHHHHHHHHHHHHHHOOOHHGGGGGOOOOOJJJJJJOOOGGHKK",
    "...KKKKKKKKKKKKKKKHHHHOHHGGGGGGOOOOOOJJOOOOGGHKK",
    "....KKKKKKKKKKKKKKKKHHHHHHGGGGGGGOOOOOOOOOGGHKKK",
    ".................KKKKKHHHHHHGGGGGGGGGOOOGGGGHKK.",
    "...................KKKKKKHHHHHGGGGGGGGGGGGGHKKK.",
    ".....................KKKKKKHHHHHGGGGGGGGGGHHKK..",
    "........................KKKKKKKHHHHHHHHHHHHKKK..",
    "..........................KKKKKKKKKKHHHKKKKKK...",
    "..............................KKKKKKKKKKKKKK....",
    "...................................KKKKK........"
  ] };

  const needle = { x: 35, y: 29, rows: [
    "..KKKKK..",
    ".KGGGGGK.",
    "KHGYYGGHK",
    "KGGYYGGGK",
    "KHGGGGGHK",
    "KHGGGGGHK",
    "KHHHHHHHK",
    ".KHHHHHK.",
    "..KKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    paint(player);
    const phase = t * Math.PI / 8;
    for (let i = 0; i < 2; i++) {
      for (let k = 8; k < 16; k++) {
        const angle = phase + i * Math.PI + k / 50;
        const x = 21 + Math.round(k * Math.cos(angle));
        const y = 31 + Math.round(k * 0.28 * Math.sin(angle));
        dot(x, y, k < 13 ? "B" : "S");
      }
    }
    const inward = Math.min(t / 54, (64 - t) / 10);
    const x = 34 - Math.round(8 * inward);
    const y = 33 - (t > 54 ? 2 : 0);
    for (let i = x; i <= 39; i++) {
      dot(i, y - 1, "Y");
      dot(i, y, "O");
      dot(i, y + 1, "H");
    }
    disk(x, y, 2, "B");
    dot(x, y - 1, "W");
    paint(needle);
    paint(horn);
    return canvas;
  };
})();
return gramophone_16bit;
},
function(){
const rating_16bit = (() => {
  // 三つ星の評価　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", a: "#202e63"
  };

  const hollow = { x: -1, y: -1, rows: [
    "..........KKK..........",
    ".........KaBaK.........",
    ".........KaCBaK........",
    "........KaBASaK........",
    "........KaAASBaK.......",
    ".......KaBAASSaK.......",
    ".....KKKaAABSSBaKK.....",
    ".KKKKaBBBABBBSSBBaKKKK.",
    "KaSCAAAAAABBBSSSSSSSSaK",
    "KaBSCAAABBBBBBBSSSSSBaK",
    "KaBBSaBBBBBBBBBBBaSBBaK",
    ".KaBBCaaBBBBBBBaaSBBaK.",
    "..KaBBCaaaBBBaaaBBBaK..",
    "...KaaBCaaaaaaaBBaaK...",
    "....KaBSaaaaaaaBBaK....",
    "....KaBSaaaBaaaBBaK....",
    "....KaSSaSSBBBaBBBK....",
    "....KBSSSBBaBBBBBBaK...",
    "...KaBSBBaaaaaBBBBaK...",
    "...KaBBaaaaKaaaaBBaK...",
    "...KaaaaaKK.KKaaaaaK...",
    "....KaaKK.....KKaaK....",
    ".....KK.........KK....."
  ] };

  const filled = { x: -1, y: -1, rows: [
    "..........KKK..........",
    ".........KHOHK.........",
    ".........KHYOHK........",
    "........KHOIGHK........",
    "........KHIIGOHK.......",
    ".......KHOIIGGHK.......",
    ".....KKKHIIIGGOHKK.....",
    ".KKKKHOOOIIYGGGOOHKKKK.",
    "KHGYIIIIWWIYGGGGGGGGGHK",
    "KHOGYIIIWWIYGYYYYGGGOHK",
    "KHOOGYIIIYYYGGGGGGGOOHK",
    ".KHOOYYYYYYOOOGGGGOOHK.",
    "..KHOOYYYYYOOOOOOOOHK..",
    "...KHHOYYGGOOOOOOHHK...",
    "....KHOGGGGOOOOOOHK....",
    "....KHOGGGGOOOOOOHK....",
    "....KHGGGGGOOOOOOOK....",
    "....KOGGGOOHOOOOOOHK...",
    "...KHOGOOHHHHHOOOOHK...",
    "...KHOOHHHHKHHHHOOHK...",
    "...KHHHHHKK.KKHHHHHK...",
    "....KHHKK.....KKHHK....",
    ".....KK.........KK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 31, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const stage = (t + 38) % 60;
    for (let i = 0; i < 3; i++) {
      const age = stage - (6 + i * 10);
      const y = i === 1 ? 0 : 5;
      const hop = [0, -2, -4, -5, -4, -2, 0, 1, 0][age] || 0;
      const x = i * 22;
      paint(age >= 0 ? filled : hollow, x, y + hop);
      if (age > 2 && age < 9) shine(x + 15, y + hop + 3, 3 - Math.abs(5 - age));
    }
    return canvas;
  };
})();
return rating_16bit;
},
function(){
const paintbrush_16bit = (() => {
  // 色を塗る筆　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    I: "#ffdf9e", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf",
    z: "#9cffe7"
  };

  const brush = { x: -1, y: -2, rows: [
    "....................................KKKKKK....",
    "..................................KKKKKKKKK...",
    ".................................KKKKjjjjKKK..",
    "...............................KKKKjjjJOjjKKK.",
    ".............................KKKKKjjJOOIOJjKKK",
    "............................KKKKjjJOOOIOOOjjKK",
    "...........................KKKjjJOOOIIOOOJJjKK",
    "..........................KKKjjJOOOITTOOJJJjKK",
    "..........................KKjjJOOOTTTOOJJJjKKK",
    ".........................KKKjjJOOTTTOJJJJjjKK.",
    "........................KKKjjJOOTTTOJJJJjjKKK.",
    "........................KKjjJOOTTTOJJJJJjKKK..",
    ".......................KKKjJOOOTTOJJJJJjKKK...",
    "......................KKKjjJOOTTTJJJJJjjKK....",
    "......................KKjjJOOTTTJJJJJjjKKK....",
    ".....................KKKjJOOTTTJJJJJjjKKK.....",
    "...................KKKKjJOOTTTJJJJJjjKKK......",
    "..................KKKKjjJOTTTJJJJJjjKKK.......",
    ".................KKKBjjJOOTTJJJJJJjKKK........",
    "................KKKBCBBOOOJJJJJJJjKKK.........",
    "...............KKKBCCWWBOJJJJJJJjjKK..........",
    "..............KKKBCCWCWCBJJJJJJjjKKK..........",
    ".............KKKBCCWWWCCCBBJJJjjKKK...........",
    "............KKKBSSWWWCCCCCBBJjjKKK............",
    "...........KKKBCSSSWCCCCCCAABjKKK.............",
    "..........KKKBDCWSSSSCCCAACAABBKKK............",
    "..........KKBCCDWWSSSSCAAAACAABBKK............",
    ".........KKKKBCWDCCCSSSAAAAAABBKKK............",
    "........KKKHHJBCCDCCASSSSAAABBKKK.............",
    ".......KKKHHJJTBCCDAAASSSSABBKKK..............",
    ".......KKHHJTTTTBCADAAAASSSBKKK...............",
    "......KKKJJTTTTTTBAADAAAASSBKK................",
    ".....KKKJJTTTTTTTTBAADAABBBKKK................",
    ".....KKHJTTTTTTTTJJBAADBBBKKK.................",
    ".....KKHJTTTTTTQQJJJBABBBKKK..................",
    ".....KKQJTTTTTQQQQQQJBBBKKK...................",
    "....KKKXQQTTQQQZZQQQJHBKKK....................",
    "....KKQXXXQQQXXXZZZJHHKKK.....................",
    "....KKXXXzzXXXXZZZQHHHKK......................",
    "...KKKXXzzzXXXZZZQQHHKKK......................",
    "...KKQXXzzXXXZZZZQQHKKK.......................",
    "..KKKZXzzzXZZZZZQQKKKK........................",
    "..KKQXzzzZZZZZZQQQKKK.........................",
    ".KKKZXzzZZZZQQQQQKKK..........................",
    "KKKQZZZQQQQQQQQKKKK...........................",
    "KKQQQQQQQQQQQKKKKK............................",
    "KKKKKKKKKKKKKKKK..............................",
    ".KKKKKKKKKKKKK................................"
  ] };

  const paintLine = { x: -1, y: 39, rows: [
    "............KKKKK................",
    "........KKKKQQQQQKKKKKK..........",
    ".....KKKQQQQZZZZZZZQQQQKKKK......",
    "....KQQZZZZZXXXXXXXZZZZZZQQKK....",
    "...KQQZZZXXXXXXXXXXXXXXXXZZZZKK..",
    "..KQZZXzzzzzXZZZZZXXXXXXXXXXXZQK.",
    ".KQZXXXXXXZZZZZZZZZZZZZZXXXXXZZQK",
    "KQZZXXXZZZZZQQQQZZZZZZZZZZZZZZZZK",
    ".KQQZZZZQQQQQQQQQQQQZZZZZZZQQQQK.",
    "..KQQQQQQQQKKKKQQQQQQQQQQQQQQQQK.",
    "...KQQQKKKK....KKKQQQQQQQKKKKKK..",
    "....KKK...........KKKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 19, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = (t + 23) % 48;
    const draw = Math.min(1, phase / 23);
    const lift = Math.max(0, Math.min(1, (phase - 23) / 6, (48 - phase) / 7));
    const retreat = Math.max(0, Math.min(1, (phase - 32) / 12));
    const x = Math.round(21 * (draw - retreat));
    const limit = Math.round(draw * 31);
    const erase = Math.max(0, (phase - 37) * 3);
    paintLine.rows.forEach((row, j) => {
      for (let i = erase; i < limit; i++) dot(paintLine.x + i, paintLine.y + j, row[i]);
    });
    paint(brush, x, -Math.round(6 * lift + Math.sin(draw * Math.PI)));
    return canvas;
  };
})();
return paintbrush_16bit;
},
function(){
const paperplane_16bit = (() => {
  // 紙飛行機で送信　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", C: "#daeaff", W: "#fffefd",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const plane = { x: 1, y: -2, rows: [
    "...............................................KKKK...",
    ".............................................KKKKKKKK.",
    "..........................................KKKKKKaaKKKK",
    ".......................................KKKKKKKaWWCcaKK",
    ".....................................KKKKKKaaWWWCncaKK",
    "..................................KKKKKKaaWWWWCCWncaKK",
    "................................KKKKKKaWWWWWWCCWncaKKK",
    ".............................KKKKKKaaWWWWWWCCCWWncaKK.",
    "..........................KKKKKKKaWWWWWWWWCCCWWnncaKK.",
    "........................KKKKKKaWWWWWWWWWCCCCWWWndcaKK.",
    ".....................KKKKKKaaWWWnnnWWWWCCCcWWWnncaKKK.",
    "..................KKKKKKKaWWWWnnWWnWWWCCCcWWWWndcaKK..",
    "................KKKKKKaWWWWnnnWWnWWWCCCCcWWWWnndcaKK..",
    ".............KKKKKKaaWWWnnnWWWnWWWWCCCCcWWWWnnndcaKK..",
    "...........KKKKKKaWWWWnnWWWnWWWWWCCCCCcWWWWWnndcaKKK..",
    "........KKKKKKaWWWWnnnWWnWWWWWWWCCCCCcWWWWWnnndcaKK...",
    ".....KKKKKKKaWWWWnnWWWnWWWWWWWCCCCCdcWWWWWWnnndcaKK...",
    "...KKKKKKaWWWWnnWWWnWWWWWWWWWCCCCCdnWWWWWWnnnddcaKK...",
    ".KKKKKaWWWWnnnWWnnWWWWWWWWWCCCCCCdWWWWWWWWnnndcaKKK...",
    "KKKKaWWWWnnWWWnWWWWWWWWWWWCCCCCCdWWWWWWWWnnnddcaKK....",
    "KKaWWWWnnWWnWWWWWWWWWWWWCCCCCCddWWWWWWWWWnnnddcaKK....",
    "KKaCWWWnnnWWWWWWWWWWWWWCCCCCCddWWWWWWWWWnnnnddcaKK....",
    "KKaCCCWWWWWWWWWWWWWWWCCCCCCCddWWWWWWWWWnnnnddcaKKK....",
    "KKaCCCCCWWWWWWWWWWWWCCCCCCddcWWWWWWWWWWnnnnddcaKK.....",
    "KKKaCCCCCCWWWWWWWWCCCCCCCddcWWWWWWWWWWnnnnnddcaKK.....",
    ".KKKKaCCCCCCWWWWWCCCCCCCddcWWWWWWWWWWWnnnnddccaKK.....",
    "..KKKKKaCCCCCCWCCCCCCCdddcWWWWWWWWWWWnnnnnddcaaKK.....",
    "....KKKKKaCCCCCCCCCCCdddcWWWWWWWWWWWWnnnndddcaKKK.....",
    "......KKKKKaCCCCCCCCdddcWWWWWWWWWWWWnnnnndddcaKK......",
    "........KKKKKaCCCCddddcWWWWWWWWWWWWnnnnnnddccaKK......",
    "..........KKKKabCddddcWWWWWWWWWWWWWnnnnndddcaaKK......",
    "............KKaabdddddcWWWWWWWWWWWnnnnnndddcaKKK......",
    "............KKaabdddddAccCCWWWWWWWnnnnnndddcaKK.......",
    "............KKaabdddddACcCCCWWWWWnnnnnndddccaKK.......",
    "............KKaabddddACCCcCCCCWWWnnnnnndddcaaKK.......",
    "............KKaabddddACCCCCCCCCWnnnnnnddddcaKKK.......",
    "............KKaabdddACCCCCAAcCCCnnnnnnddddcaKK........",
    "............KKaabbddACCCAAaaacCCCCnnnndddccaKK........",
    "............KKaabbdACCCAAKaaaacCCCCnnddddcaaKK........",
    "............KKaaabdCCCAaKKKaaaaccCCCnddddcaKKK........",
    "............KKaaabACAAaKKKKKKaaaccCCCCdddcaKK.........",
    "............KKaaabCAbaKKK.KKKKaaaccCCCCdccaKK.........",
    "............KKaaaAbaKKKK....KKKaaaaccCCdcaaKK.........",
    "............KKaaabaKKKK......KKKKaaacccccaKKK.........",
    "............KKaaaaKKK.........KKKKaaaccccaKK..........",
    "............KKKaaKKK............KKKaaaccaaKK..........",
    ".............KKKKKK..............KKKKaaaKKKK..........",
    "..............KKKK................KKKKKKKKK...........",
    "....................................KKKKK............."
  ] };

  const speed = { x: -4, y: 27, rows: [
    "............KKK...",
    ".........KKKdddK..",
    "......KKKddddddK..",
    "....KKdddddddbbK..",
    "...KddddddbbbKK...",
    "...KdddbbbbKK.....",
    "....KbbbKKK..KKK..",
    ".....KKK...KKdddK.",
    "........KKKdddddK.",
    ".....KKKddddddbbK.",
    "...KKdddddddbbKK..",
    ".KKddddddbbbKK....",
    "KdddddbbbbKK......",
    "KdddbbbKKK.....KK.",
    ".KbbbKK......KKnnK",
    "..KKK......KKnnnnK",
    ".........KKnnnnnbK",
    ".......KKnnnnnbbK.",
    "......KnnnnnbbKK..",
    "......KnnnbbKK....",
    "......KbbbKK......",
    ".......KKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 19, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const arc = t * Math.PI / 20;
    const rush = Math.max(0, Math.sin(arc));
    const x = Math.round(4 * rush * rush - 1);
    const y = Math.round(-4 * rush * rush + 1.5 * Math.sin(arc * 2));
    if (t < 22 || t > 34) {
      paint(speed, -Math.round(2 * rush), -Math.round(rush));
    }
    paint(plane, x, y);
    return canvas;
  };
})();
return paperplane_16bit;
}
]);
