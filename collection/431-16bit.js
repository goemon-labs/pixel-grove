window.pixelBatch("431-16bit",[
function(){
const saxophonist_16bit = (() => {
  // 街角のサックス奏者　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", a: "#202e63",
    b: "#2a56ae", f: "#49266a", g: "#7241b1", i: "#cbb7ff",
    s: "#cc7751", t: "#ffdab3"
  };

  const shoes = { x: 1, y: 37, rows: [
    "......KKKKKKKKKKKKKKKKKKK...........",
    ".....KDDDDDDDDDDDDDDDDDDDK..........",
    ".....KDDDDDDDDDDDDDDDDDDDDK.........",
    "....KDDDDDDDDDDDDDDDDDDDDDK.........",
    "....KDDDDDDDDDDDDDDDDBBDDDDK........",
    "....KDDDDBBDDDDDDDDDDBBBDDDDK.......",
    "...KDDDDBBBDDDDDDDDDDDBBBDDDK.......",
    "...KDDDDBBDDDDDDDDDDDDDBBDDDDK......",
    "..KDDDDBBBDDDDDDDDDDDDDBBBDDDKK.....",
    "..KDDDBBBDDDDDDDDKDDDDDDBBBDDDDKK...",
    "..KDDDBBDDDDDDDDDKKDDDDDDBBDDDDDDKK.",
    ".KDDDDDDDDDDDDDDK..KDDDDDDDDDDDDDDDK",
    ".KDDCCCCCCCCCCDDK...KDDDDDDDDDDDDDDK",
    "KDDDCCCCCCCCCCDK....KDDCCCCCCCCCCCDK",
    ".KKKKKKKKKKKKKK......KDCCCCCCCCCCCDK",
    "......................KKKKKKKKKKKKK."
  ] };

  const music = { x: -1, y: 0, rows: [
    "............KKKK..........KK............",
    ".........KKKKKKKKKKK...KKKKKKK..........",
    "........KKKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKKKKKKKKKaaKKKK.......",
    "......KKKaaaKKKKKKKKKKKKKaaaaKKKKK......",
    ".....KKKaabbbaaaaaKKKKKaaaaaaaKKKK......",
    ".....KKKabbbbbbbbbaaaaaaaaaaaaKKKK......",
    "....KKKaabbbbbbbbbbbbaaaaaaaaaaKKK......",
    "....KKKabbbbbbbbbbbbaaaaaaaaaaaKKKK.....",
    "....KKabbbbbbbbbbbbaaaaaaMMMMMMMMKK.....",
    "...KKKaaaaaabMMMMMMRRRRRRRRRRRMMMKKKKKK.",
    "..KDKaMMRRRRRRRRRRRMMMMMMMMMMMMMMKKKKKKK",
    "..KKKKMMMMMMMMMMMMMMMMMMMMMBBBBBBBKKKKK.",
    ".KKKKKMMMMMMMBBBBBBBBBBBBBBKKKKKKKKKKKK.",
    "KKKKKKBBBBBBBKKKaaaaaKKKKKKKKKKKKKKKKK..",
    ".KDDKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDK...",
    "..KDDDDKKKKKKKKKKDDDDDDDDDDDDDDSDDDDK...",
    ".KDDDDDDKKKDDDDDDDDSDDDDDDsKKSSKKKKK....",
    "KDDDDDDDDDDtDDDKKSSKKKKKKssKKKKKKKKK....",
    "KDDDDDDDDDttttsKKKKKKKKKKsssKKKKKKsK....",
    "KDDDDDDDDDttttHsKKKKKKKKsssssKKKKssK....",
    ".KDDDDDDDtttttHssKKKKKKsssssssssssK.....",
    "..KDDDDDtttttHHsssssssssssssssssssK.....",
    "...KDDDHHtttHHsssssssssssssHHHsssK......",
    "....KKKKHHHHHsssssssssssssHHHHHsHK......",
    "......KKKHHHHHsssssssssssssHHHsHK.......",
    "......KDKKKDHHHsssssssssssssssHK........",
    "......KDffKKKKHHHsssssssssssHDKK........",
    ".....KDffgggKKKHHHHHsssssHHHDDDDKK......",
    "....KDDffgiiiiiKKKKHHHHHWfffffDDDDK.....",
    "...KDDfffggiiiiiiiiWDDDWWfffffffDDDK....",
    "...KDDfffgggiiiiiiggWDDDWffffffffDDK....",
    "..KDDffffggggiiiiigggWDDWffffffffDK.....",
    "...KDDfffggggiiiiiggggDDDfffffffDDK.....",
    "....KDDffggiiiiiiiggggWDDgffffffDK......",
    "....KDDDfgggiiiiiggggggWggfffffDDK......",
    ".....KDDfgggggiiigggggggggfffffDK.......",
    ".....KDffggggggGGfffggggggfffffDK.......",
    "....KDDffggggggGGfffffgggggfffDK........",
    "....KDfffggggffffDDffffffggfffDK........",
    "...KDDfffggffGGfDDDKKDDffffffDK.........",
    "...KDffffffffGGDDDK..KKKDDDffDK.........",
    "..KDDffffffffDDDDK......KKKDDK..........",
    "..KDDDDDDDDDDDDDK..........KK...........",
    "...KKKKKKDDDDDDK........................",
    ".........KKKKKK........................."
  ] };

  const sax = { x: 8, y: 22, rows: [
    "...................KKKK.........................",
    "..................KDDDDKK...........KKKKK.......",
    "..................KDDDDDDKKKKKK..KKKYYYYYKKK....",
    "..................KDDDDDDHHHHHHKKYYYYYYYYYYYKK..",
    "...................KKDDDDHYYOOHYYYYjjjjjHYYYYYK.",
    "....................KKKDHHYtttYYYjjjjjjjjjHHYYYK",
    "...................KOOOKHYtttttYHHHjjjjjHHHHHYYK",
    "...................KGGGKHtttttttYHHHHHHHHHHHYYYK",
    "..................KHGGGHHtttttttHYYYHHHHHYYYYYJK",
    ".KKKKKKK......KKK..KGGGHHtttttttHYYYYYYYYYYYJJK.",
    "KggggDDDKK.KKKsssKKKDHKHHHtttttHHJJJYYYYYJJJKK..",
    "KgggiiggDDKtttttttsOOOKHYHHtttHHKKHHJJJJJGHHK...",
    "KgggggiiggDtttttttssGGHHYYHHHHHK.KHHGGGGGGHHK...",
    ".KDgggggiitttttttttsGGHYYYOHHHK...KHHGGGGGHHK...",
    ".KDDDDggggtttttttttsHGHYYOOOHK....KHHGGGGGHK....",
    "..KKDDDDggtttttttttsHKHYYOOOHK....KHHGGGGGHK....",
    "....KKDDDDHtttttttssHHYYYOOHHK....KHHGGGGHHK....",
    "......KKKDDtttttttsHGHYYGOOHK.....KHGGGGGHHK....",
    ".........KKHHHsssHHHGHHYGGOHK....KHHGGGGGHK.....",
    "...........KHHHHHHHDKHHHGGGHK...KKHGGGGGHHK.....",
    "............KKHHHKKKKHHHHGGGKKKKGGGGGGGHHK......",
    "..............KKK...KHHHHGGGGGGGGGGGGGGHHK......",
    "....................KHHHHGGGGGGGYYYYGGHHK.......",
    ".....................KKKHHGGYYYYYYYYGHHHK.......",
    ".......................KHHHGYYYYYGGHHHHK........",
    "........................KKHHHGGHHHHHHKK.........",
    "..........................KKHHHHHHHKK...........",
    "............................KKHHHKK.............",
    "..............................KKK..............."
  ] };

  const finger = { x: 24, y: 29, rows: [
    "..........HHHH.",
    ".........HssssH",
    ".........HssssH",
    "..........HHHH.",
    "...............",
    "...............",
    ".HHHH..........",
    "HssssHHH.......",
    "HsssssssH......",
    ".HHHssssH......",
    "....HHHH......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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
    const t = frame % 48;
    const a = t * Math.PI / 12;
    const sway = .079 * Math.sin(a);
    paint(shoes);
    tilt(music, 16, 40, sway);
    tilt(sax, 16, 40, sway);
    tilt(finger, 16, 40, sway, 0, t % 8 < 4 ? 1 : -1);
    if (t % 12 < 5) shine(43, 26 + Math.round(27 * sway), 1, "F");
    return canvas;
  };
})();
return saxophonist_16bit;
},
function(){
const icetortoise_16bit = (() => {
  // 氷山ガメ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", C: "#daeaff",
    W: "#fffefd", P: "#ff8980", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const tortoise = { x: -1, y: -1, rows: [
    ".....................K..................",
    "....................KQK.................",
    "...................KQQQK................",
    "..................KQQcQK................",
    ".................KQQcncQK...............",
    "................KQQQnncQQK..............",
    "...............KQQQcWnccQK..............",
    "...............KQQcnWnccQQK........K....",
    ".....K.........KQQcWnncccQQK......KQK...",
    "....KQK........KQcnWnncccQQK.....KQQQK..",
    "...KQQQK.......KQcnWnnccccQQK...KQQcQK..",
    "..KQQdcQK......KQdnWnnccccQQK..KQQcdQQK.",
    ".KQQdddcQK.....KcdWnnnccccQQK.KQQcddcQK.",
    "KQcdWWdccQKK.KKQcnWnnndcccQQK.KQcddccQQK",
    "KQcdWWWdccQQKccQcnnnnndcccQQKKQcdWdccQQK",
    ".KQcdWWdcccQQcccdnnnnndcccQbbQcdWdcccQK.",
    ".KQcdWWWdcccQQccnnnnnndccQQcQcddWdccQQK.",
    ".KQQcdWWdccccQQcnnnnnddccQQQccdWddccQQK.",
    "..KQcdWWWdccccccdnnnnddccQQccddWdcccQK..",
    "..KQcddWWdccccccdnnnnddccQcccdWddcccQK..",
    "..KQQcdddddcccccddnnnddcccccddddcccQQK..",
    "...KQcdddddccccdddnndddcccccddddcccQQK..",
    "...KQQcccddddddddddndddccccddddccccQbK..",
    "..KaQQcccccccdddddddddddcccddddcccQQbaK.",
    "..KacQQQcccccccdccccddddddddddccccQQbaK.",
    "..KacQQQQQQQccccccccccccdddddcccQQQDbaK.",
    "..KabcccQQQQQQQQcccccccccdccQQQQQQQDDaK.",
    "..KabccbbbbbQQQQQQQQccccQQQQQQQQQbbDDaK.",
    "...KabbbbbbbbbbbQQQQQQQQQQQQQQQbbbDDDZK.",
    "..KKaDXXXbbbbbbQQQbbQQQQQbbbbQQbbbDDDZK.",
    ".KQQQaXXXXXbbbbQQbbbbbbbbbbbbQQbbbDDDDQK",
    "KQQQQaaDXXXXXXbQQbbbbbbXXXXXXXXQbbDDDDQK",
    ".KQQQZaaDDXXXXXXXXXXXXXXXXXXXXXQDDDDDDQK",
    "..KKQQZaaDDDDXXXXXXXXXXXbbbbDDQQDDDDZQK.",
    "....KQQZZaaaDDQQDDDDbbbbDDDDDDDDZZZZQQK.",
    ".....KQQZZZaaaQQDDDDDDDDDDDDDaZZZZZQQQK.",
    "......KQQQZZZaaaaaaaaDDDDaaaZZZZZQQQZQK.",
    "......KQQQQQZZZZZaaaaaaaZZZZZZZQQQQdZQK.",
    "......KQddQQQQQQQZZZZZZZZZQQQQQQQdddZQK.",
    "......KQdddddQQQQQQQQQQQQQQQQQddddddZQK.",
    "......KQddddddddZQQQQQQQQQddddddddddZQK.",
    "......KQZCCCQCCCZQKKKKKKKQZddddddddZZQK.",
    ".......KQCCCQCCCQK.......KQZCCCCQCCCQK..",
    "........KQZZQZZQK.........KQCCCCQCCCK...",
    ".........KQQQQQK...........KQZZZQZQK....",
    "..........KKKKK.............KQQQQQK.....",
    ".............................KKKKK......"
  ] };

  const neck = { x: 28, y: 10, rows: [
    "..............K..........",
    ".............KBK.........",
    ".............KBBK........",
    ".............KBCK........",
    "............KBBCBK.......",
    "............KBCCCBK......",
    "............KBCCCBK......",
    "...........KKBCCCBBK.....",
    ".........KKddBCCCCBK.....",
    "........KdddBCCCCCBBK....",
    ".......KddnnBCCCBBdZZK...",
    "......KddnnnBBnnddddZQK..",
    ".....KddnnnnnnKKKddddZK..",
    ".....KddnnnnnKKWWKdddZZK.",
    ".....KddnnnnnKKWWKdddZZK.",
    "....KQdddnnnnKKKKKdddZZQK",
    "...KZQddddnnnKBBBKdddZZQK",
    "..KZdQddddddddKKKddddZZQK",
    ".KZddQdddddddddddddddZZQK",
    "KQdddQZddddPPPddddddZZZQK",
    "KQddddQZdddPPPdddddZZZQK.",
    "KQZdddQQZddddddQQQQQQQQK.",
    ".KQZdddQZZZdddddZZZZZQK..",
    "..KQZddQQQZZZZZZZZZQQQK..",
    "...KQZddQQQQZZZZZQQQQK...",
    "....KQZZZZQQQQQQQQQKK....",
    ".....KQQQQQQQQQQQKK......",
    "......KKKKKKKKKKK........"
  ] };

  const breath = { x: 45, y: 23, rows: [
    "........ddd....",
    ".......dWWWd...",
    "......dWWWWWd..",
    "....ddWWWWWWWd.",
    "..ddnWWWWWWWWWd",
    ".dnnnWWWWWWWWWd",
    "dnnnnWWWWWWWWWd",
    "dnnnnnWWWnnnWd.",
    "dnnnnnnWnnnnnd.",
    ".dnnnnnnnnnnnnd",
    "..ddnnnnnnnnnnd",
    "....dddnnnnnnnd",
    ".......dnnnnnd.",
    "........dnnnd..",
    ".........ddd..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 17, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 22) % 60;
    const stretch = Math.min(1, Math.max(0, (k - 5) / 13), Math.max(0, (52 - k) / 14));
    paint(tortoise);
    paint(neck, Math.round(7 * (stretch - 1)), -Math.round(2 * stretch));
    if (k >= 18 && k < 38) {
      const x = Math.floor(((k - 18) % 10) / 2);
      paint(breath, x - 3, -18 - x);
      disk(46 + x, 12 - x, 2, "W");
      shine(55 + x, 6 + x, 2, "n");
    }
    if (k > 9 && k < 21) shine(19, 6, 2);
    return canvas;
  };
})();
return icetortoise_16bit;
},
function(){
const meerkat_16bit = (() => {
  // 見張りのミーアキャット　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", P: "#ff8980",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", I: "#ffdf9e", F: "#fff2ce"
  };

  const tail = { x: -1, y: 34, rows: [
    "......................K.......",
    ".....................KHKK.....",
    ".....................KHHHK....",
    "....................KHHHHHKK..",
    "....................KHHHTHHHK.",
    ".KK.................KHHHTTTHHK",
    "KHHKKK.............KHHHTTTTTHK",
    "KHDDHHK............KHHHTTTTHK.",
    "KHDDDDHKK......KKKKHHHTTTTHHK.",
    ".KDDDDDDHKKKKKKHHHHHTTTTTTHK..",
    ".KDDDDDDDDTTHHHHHHTTTTTTTHHK..",
    ".KDDDDDDDDTTTTTTTTTTTTTTHHK...",
    "..KDDDDDDTTTTTTTTTTTTTTHHHK...",
    "...KKDDDDHTTTTTTTHHHHHHHKK....",
    ".....KKDHHHHHHHHHHHHHHKK......",
    ".......KKKKKHHHHHHHKKK........",
    "............KKKKKKK..........."
  ] };

  const legs = { x: 14, y: 31, rows: [
    ".....KKKKKKKK...................",
    "....KKKKKKKKKK..KKKKKKKK........",
    "...KKKOOOOOJKKKKKKKKKKKKK.......",
    "..KKKOOOOOOOJKKKKTTTTTJKKK......",
    ".KKKOOOOOOOOOJKKTTTTTTTJKKK.....",
    ".KKOOOOOOOOOOOJTTTTTTTTTJKKK....",
    "KKKOOOOOOOOOOOTTTTTTTTTTTJKKK...",
    "KKOOOOOOOOOOOOTTTTTTTTTTTJJKK...",
    "KKOOOOOOOOOOOTTTTTTTTTTTTTJKKK..",
    "KKOOOOOOOOOOOTTTTTTTTTTTTTJHKK..",
    "KKHOOOOOOOOOOTTTTTTTTTTTTTJHKK..",
    "KKHOOOOOOOOOOHTTTTTTTTTTTJJHKK..",
    "KKHJOOOOOOOOOHTTTTTTTTTTTJJHKK..",
    "KKKHJOOOOOOOJHJTTTTTTTTTJJJHKK..",
    ".KKHHJOOOOOJJJHJTTTTTTTJJJHKKK..",
    ".KKKHHJJJJJJJHHHJTTTTTJJJHHKKK..",
    "..KKKHHHHHHHHHKHHJJJHHHHHHHHKKK.",
    "..KKKHJJJJJJHHKKHHJHJJJJJJJHHKKK",
    "..KKjHJJJJJJHHjKKHjHJJJJJJJHHjKK",
    "..KKKjHHHHHHHjKKKKKjHHHHHHHHjKKK",
    "...KKKjjjjjjjKKKKKKKjjjjjjjjKKK.",
    "....KKKKKKKKKKK...KKKKKKKKKKKK..",
    ".....KKKKKKKKK.....KKKKKKKKKK..."
  ] };

  const body = { x: 17, y: 16, rows: [
    "..........KKKKK..........",
    "........KKJJJJJKK........",
    "......KKTTTTTTTJJK.......",
    ".....KTTTTTTTTTTTJK......",
    "....KTTTTTTTTIIITTJK.....",
    "...KTTTTTTTIIIIIIITJK....",
    "...KTTTTTTIIIIIIIIIJJK...",
    "..KTTTTTTIIIIFFFIIIIJHK..",
    "..KTTTTTIIIFFFFFFFIIIJK..",
    ".KTTTTTTIIFFFFFFFFFIIJK..",
    ".KTTTTTTIFFFFFFFFFFFIJJK.",
    ".KTTTTTIFFFFFFFFFFFFFIJK.",
    ".KTTTTTIFFFFFFFFFFFFFIJK.",
    "KHTTTTTIFFFFFFFFFFFFFIJHK",
    "KHTTTTIFFFFFFFFFFFFFFFIHK",
    "KHTTTTIFFFFFFFFFFFFFFFIHK",
    "KHJJJJIFFFFFFFFFFFFFFFIHK",
    "KHJJJJIFFFFFFFFFFFFFFFIHK",
    "KHJJJJIFFFFFFFFFFFFFFFIHK",
    "KHJTTTIIFFFFFFFFFFFFFIIHK",
    ".KJJTTIIFFFFFFFFFFFFFIIK.",
    ".KHJTTTIFFFFFFFFFFFFFIHK.",
    ".KHJJJJIIFFFFFFFFFFFIIHK.",
    "..KHJJJIIIFFFFFFFFFIIIK..",
    "..KHJJJJIIIFFFFFFFIIIHK..",
    "..KHHJJJIIIIIFFFIIIIIHK..",
    "...KHHJJIIIIIIIIIIIIIK...",
    "....KHHJJIIIIIIIIIIIK....",
    ".....KHHJJIIIIIIIIIK.....",
    "......KHHHJIIIIIIIK......",
    ".......KHHHHHIIIHK.......",
    "........KKKHHHKKK........",
    "...........KKK..........."
  ] };

  const head = { x: 12, y: 0, rows: [
    "...............KKKKKKKKK............",
    "............KKKKKKKKKKKKKKK.........",
    "..........KKKKKKJJJJJJJKKKKKK.......",
    ".....KKKKKKKKJTTTTTTTTTJJJKKKKK.....",
    "...KKKKKKKKJTTTTTTTTTTTTTJJJKKKKK...",
    "..KKKKJJJJTTIIIITTTTTTTTTTTJJJKKKK..",
    ".KKKOOOOOTIIIIITTTTTTTTTTTTTJJOJKKK.",
    ".KKOOOOOTIIIITTTTTTTTTTTTTTTDDDJJKK.",
    "KKKOOOOTTIIITTTTDDDTTTTTTTTDDDDDJKKK",
    "KKOOOODTIIITTTDDDDDDDTTTTTDDDDDDDHKK",
    "KKOOODJTTIIITDDDDDDDDDTTTTDDDKKDDHKK",
    "KKOODDTTTIIIIDDDDKKKDDTTTDDDKWWKDDKK",
    "KKHODHTTTTIIIDDDKKWWKDTTIDDDKWWKDDKK",
    "KKKODHTTTTTTDDDDKKWWKDDTIDDDKKKKDDKK",
    ".KKHOHJTTTTTDDDDKKKKKDDIIDDDKHHKDDKK",
    ".KKKHHJTTTTIDDDDKHHHKDDFFKKKDKKDDDKK",
    "..KKKHJTTTTIIDDDDKKKFFFFKKKKKFFDDIKK",
    "...KKKHJTTTIIDDDDDDFFFFKKKKKKKFFDIKK",
    "....KKHJJTTTIDDDDDFFFFFFKKKKKFFFFKKK",
    "....KKKHJJTTIPPPDDFFFFFFFKKKFFFFFKK.",
    ".....KKHHJJJIPPPDDFFFFFFFFFFFFFFFKK.",
    ".....KKKHHJJJIIIIIIFFFFFHHHHFFFFKKK.",
    "......KKKHHJJJIIIIIIFFFFFFFFFFFKKK..",
    ".......KKKHHHJJIIIIIIIIFFFFFIIKKK...",
    "........KKKHHHHHJIIIIIIIIIIIKKKK....",
    ".........KKKKHHHHHHHIIIIIHKKKKK.....",
    "..........KKKKKKKHHHHHKKKKKKK.......",
    "............KKKKKKKKKKKKKKK.........",
    "................KKKKKKK............."
  ] };

  const paws = { x: 20, y: 27, rows: [
    ".................KKKK...",
    ".KKKKK..........KHOOHK..",
    "KHTTTHK.........KHOOHK..",
    "KHTTTTHK........KHOOHK..",
    "KHTTTTHKKKK.....KHOOOK..",
    "KHHTTTTHOOOK....KOOOOHK.",
    "KHHTTTTOOOOOK..KOOOOOHK.",
    ".KHHTTOOOOOOOKKOOOOOOOK.",
    ".KHHHHOOOOOOOHHOOOOOOOHK",
    "..KHHHOOOOOOOHHOOOOOOOHK",
    "..KHHHHOOOOOHHHHOOOOOHHK",
    "...KHHHHOOOHHKKHHOOOHHK.",
    "...KHHHHHHHHK..KHHHHHHK.",
    "....KHHHHHHK....KHHHKK..",
    ".....KKKKKK......KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 7, 1, 1);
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
    const t = frame % 60;
    const k = (t + 24) % 60;
    const up = Math.max(0, Math.min(1, (k - 6) / 11, (52 - k) / 13));
    const y = Math.round((1 - up) * 10);
    tilt(tail, 22, 42, .14 * Math.sin(t * Math.PI / 15));
    paint(legs);
    for (let j = y; j < body.rows.length; j++) {
      const row = body.rows[Math.floor((j - y) * body.rows.length / (body.rows.length - y))];
      for (let i = 0; i < row.length; i++) dot(body.x + i, body.y + j, row[i]);
    }
    tilt(head, 31, 22, .2 * up * Math.sin(k * Math.PI / 10), 0, y);
    paint(paws, -Math.round(3 * up), Math.round(y * .64) - Math.round(up * 3));
    return canvas;
  };
})();
return meerkat_16bit;
},
function(){
const vikingaxe_16bit = (() => {
  // 北海の両刃斧　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf",
    z: "#9cffe7", n: "#bcf4ff"
  };

  const axe = { x: -1, y: -2, rows: [
    ".............KKKKKKKKKKKKKKK..........................",
    "...........KKKKKKKKKKKKKKKKKKK........................",
    "..........KKKKDDDDDDDDDDDDDKKKKK...........KKKKKK.....",
    ".........KKKDDDSSSSSSSSSSSSDDKKKKK........KKKKKKKKKK..",
    ".......KKKKDDSSSSSCCCCCCCSSSSDDKKKK......KKKOOOOKKKKK.",
    "......KKKKDSSCCWWWWWWCCCCCCCCCSDDKK.....KKKOYYYYOHDKK.",
    ".....KKKDSSSCWWWWWWCCCCCCCCCSSDDKKK.....KKJGGGGGOJDKK.",
    ".....KKDSSSWWWWWWCCCCCCCCBBBSDDDKK......KKJGGGGGOJDKK.",
    ".....KKDSSCWWWWCCCCCCBBBBBBBSDDKKK.....KKKJGGGGGOJDKK.",
    ".....KKDSCWWWCCCSSSBBBBBBBBBDDKKK.....KKKHJOGGGOOJDKK.",
    ".....KKDCCWWCCCSSBBBBBBAABBDDDKK.....KKKHJTJOOOOJDDKK.",
    "....KKKSCWCCCCSBBBBBBAAABBBDDDKKKKKKKKKHJTJJJJJJDDKKK.",
    "....KKDSCCCCCSSBBBBAAAAABOBSDDDKKKKKKKHJTJJJHHHDDKKK..",
    "....KKDSSCCCSSSBBAAAAAABBOOBDDDOOOOOKHJTJJJHHHDDKKK...",
    "....KKDSSCCCSSSBAAAAAABBOOOBGOGGGGGOOOTJJJHHHDDKKK....",
    "....KKDDSCCSSSBAAAAAAABBOOOOGYYYZZZGGOOJJHHHDDKKK.....",
    "....KKKDSCSSSSAAAAAAABBBOOOGYXXXXXXXZGOHHHHDDKKK......",
    ".....KKDDSSSSSBBBBBBBBBOOOOGYXzzzzzXZZOOHHDDKKK.......",
    ".....KKKDDSSSSSBBBBBBBBOOOGGXXzWWzzXXZGOHDDKKK........",
    "......KKDDSSSSSSBBBBBBBSSOGGXXzWWzzXXZQOHDKKK..KKK....",
    "......KKKDDSSSSSSBBBBSSSSSGGXXXXXXXXXZQOHKKK..KKKKK...",
    ".......KKDDDDSSSSSBSSSDDDDHGQXXXXXXXZZQOHKK.KKKKDKKK..",
    ".......KKKDDDDDSSSSSSDDDDDDGGXXXXXXXZQOHKKKKKKKDDDKK..",
    "........KKKKDDDDDSSDDDDDKKKHGQQQZZZQQQOHHKKKKDDDSDKKK.",
    ".........KKKKKKDDDDDDDDKKKHHHOQQQQQQQOHHHHDDDDDSCDDKK.",
    "...........KKKKKKKKDDKKKKHJTHHHOQQQOHHHGGHHDDSSSCSDKKK",
    "..............KKKKKKKKKKHJTJJHHHHHHHHHHGGGHHBBBCCSDDKK",
    "..................KKKKKHJTJJJHHDHHHOOOHHGGHHBBBCCSSDKK",
    "...................KKKHJTJJJHHHDDSOOOOOHHHHHBBBCCCSDKK",
    "..................KKKHJTJJJHHHDDDSSOOOOOHHHHBBBCCCSDKK",
    "...............KKKKKHJTJJJHHHDDDDSSOOBBBBAAABBCCCCSDKK",
    "..............KKKKKHJTJJJHHHDDDDDSBBBBBBAAABBBCCCCSDKK",
    "..............KKDTHJTJJJHHHDDDDDSSBBBBAAAAABBBCCCCSDKK",
    "..............KKDDTTJJJHHHDDDDDDSBBBBAAAAABBBBCCWCSDKK",
    "...........KKKKKHDDTJJHHHDDKDDDSSBBBBAAAAABBBCCCWCSDKK",
    "..........KKKKKHJTDDTHHHDDKKKDSSBBBBBAAAABBBBCCWWCSDKK",
    "..........KKDTHJTJJDDTHDDKKKKDSSSBBBBAAAABBBSCCWWCSDKK",
    "..........KKDDTTJJJHDDTDKKKKKDDSSSBBBAAABBBBSCWWWSSDKK",
    ".......KKKKKHDDTJJHHHDDDKK.KKKDSSSSBBAABBBBSCCWWWSSDKK",
    "......KKKKKHJTDDTHHHDDDDKK..KKDDSSSSBABBSSSCCWWWCSDDKK",
    "......KKDTHJTJJDDTHDDKKKKK..KKDDSSSSSSSSSSCCCWWWCSDKKK",
    "......KKDDTTJJJHDDTDKKKKK...KKDDDSSSSSSSSCCCWWWCSDDKK.",
    ".....KKKHDDTJJHHHDDDKK......KKKDDSSSSSSSCCCCWWWSSDKKK.",
    ".KKKKKKHJTDDTHHHDDDDKK.......KKDDDSSSSCCCCCWWWSSDKKK..",
    "KKKKKKHJTJJDDTHDDKKKKK.......KKKDDDDSCCCCCWWCSSSKKK...",
    "KKYYOHJTJJJHDDTDKKKKK.........KKKKDDDSSSCCCCSSSDKK....",
    "KKYYYOTJJJHHHDDDKK.............KKKKKDDDSSSSDDDDKKK....",
    "KKOYYYOJJHHHDDDDKK...............KKKKKDDDDDKKKKKK.....",
    "KKKOYYYOHHHDDKKKKK.................KKKKKKKKKKKKK......",
    ".KKKOYYYOHDDKKKKK....................KKKKKKK..........",
    "..KKHOYYYODKKK........................................",
    "..KKDDOYYYOKKK........................................",
    "..KKKKKOYYYOKK........................................",
    "...KKKKKOYYOKK........................................",
    "......KKKOOOKK........................................",
    ".......KKKKKKK........................................",
    "........KKKKK........................................."
  ] };

  const arc = { x: 43, y: 22, rows: [
    ".......CC....",
    ".......CCC...",
    "........CC...",
    "........CCC..",
    ".........CC..",
    ".........CCC.",
    "..........CC.",
    "..........WW.",
    "..........WW.",
    "..........WW.",
    "..........WW.",
    "..........WWW",
    "...........WW",
    "...........WW",
    "...........WW",
    "...........CC",
    "...........CC",
    "..........CCC",
    "..........CC.",
    "..........CC.",
    ".........CCC.",
    ".........CC..",
    "........CCC..",
    ".......nnC...",
    "......nnnC...",
    ".....nnn.....",
    "...nnnn......",
    "..nnnn.......",
    ".nnn.........",
    "nnn..........",
    "nn..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 15, 1, 1);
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
    const t = frame % 48;
    const k = t;
    const swing = Math.max(0, Math.min(1, (k - 12) / 6, (37 - k) / 13));
    const windup = k < 12 ? Math.sin(k * Math.PI / 12) : 0;
    tilt(axe, 17, 35, .48 * swing - .14 * windup);
    if (k >= 14 && k <= 20) paint(arc, 0, (k - 17) * 2);
    if (k === 18 || k === 19) shine(49, 49, 3);
    return canvas;
  };
})();
return vikingaxe_16bit;
},
function(){
const oyakodon_16bit = (() => {
  // 親子丼　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", V: "#154336",
    U: "#4db349", L: "#adec55"
  };

  const rice = { x: 0, y: 14, rows: [
    ".........................KKKKK.....................",
    "........................KKKKKKK....................",
    ".......................KKKUUUKKK...................",
    "......................KKKLLLUUKKK..................",
    "..................KKKKKKLLLLLUUKKK.................",
    "............KKKKKKKKKKKVULLLUUUVKKKKK..............",
    "..........KKKKKKKKKUUUUVUUUUUUUVKKKKKKKK...........",
    ".........KKKKOOOJJUUUUUVVUUUUUUUUUGGKKKKKK.........",
    "........KKKOTTTTYVUUUUUUVVUUULLLUUUGGGGKKKK........",
    ".......KKKOOTTTYYVUUUUUUUVVVLLLLLUUVOJGGGKKK.......",
    "......KKKGOOTTYYYVVUUUUUVVVVULLLUUUVOOOJGGKKK......",
    ".....KKKGGOOOHHYYYVVVVVVVVVVVUUUUUVVTOOOJGGKKK.....",
    "....KKKGGGHHHOOOYYYYVVVYVVVGVVVVVVVTOOOOJHGGKKK....",
    "...KKKIGGGGHHOOOJJYYYYYGVVGGGOVVVJOOOOOOJHGGIKKK...",
    "..KKKWIGGGGGHYYYYYHGOOOVVVOJGHJJOOOOOOOJHHGGIWKKK..",
    ".KKKRWIIGFFFFFYYYYYYOOOVVOOOJYYYYYOOOJHHHGGIIWRKKK.",
    "KKKRRWWIIFFFFFYYYYYYYOOVVOOYYYYYYYYYHHHHGGIIWWRRKKK",
    "KKDRRAWWIIGYYYYYYYYYOOOOOOYYYYYYYYYYYGGGGIIWWARRDKK",
    "KKDRRRAWWIIIGYYYYYGHOOOOOOOYYYYYYYYYGGGIIIWWARRRDKK",
    "KKDDRRRAAWWWIIIGGGGGHHHHHHHHHYYYYYGGIIIWWWAARRRDDKK",
    "KKKDDRRRRAAWWWWIIIIIIGHHHHHGGGIIIIIIWWWWAARRRRDDKKK",
    ".KKKDDRRRRRAAAWWWWWWWIIIIIIIIIWWWWWWWAAARRRRRDDKKK.",
    "..KKKDDDRRRRRRAAAAAAAWWWWWWWWWAAAAAAARRRRRRDDDKKK..",
    "...KKKKDDDRRRRRRRRRRRAAAAAAAAARRRRRRRRRRRDDDKKKK...",
    "....KKKKKKDDDDRRRRRRRRRRRRRRRRRRRRRRRDDDDKKKKKK....",
    "......KKKKKKKDDDDDDDRRRRRRRRRRRDDDDDDDKKKKKKK......",
    ".........KKKKKKKKKKKDDDDDDDDDDDKKKKKKKKKKK.........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "...................KKKKKKKKKKKKK..................."
  ] };

  const bowl = { x: 1, y: 30, rows: [
    ".KK...........................................KK.",
    "KKKKK.......................................KKKKK",
    ".KKMMKKK.................................KKKMMKKK",
    ".KKDMMMMKKKK...........................KKMMMMMKK.",
    "..KKMRRRMMMMKKK...................KKKKKMMMMRRRKK.",
    "..KKDRRRRRRMMMMKKKKKKKKKKKKKKKKKKKKKMMMMRRRRRRK..",
    "...KKMMRPPPPPPRMMMMMMMMMMMMMMMMMMMMMMRRRRRRRMKK..",
    "...KKKMMPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMKK...",
    "....KKMMMMMMMMRRRRRRRRRRRRRRRRRRRRRRRRMMMMMMKK...",
    "....KKKDMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK....",
    ".....KKKDDDBBBMMMMMMMMMMMMMMMMMMMMMMMMDDDDKKK....",
    ".....KKKDDDBBBBBMMMMMMMMMMMMMMMMMMDDDDDDDKKK.....",
    "......KKKDDDDBBBBBBDDDDDDDDDDDDDDDDDDDDDKKKK.....",
    ".......KKKDDDDDBBBBBBDDDDDDDDDDDDDDDDDKKKKK......",
    ".........KKKDDDDDDBBBDDDDDDDDDDDDDDDDKKKKK.......",
    "..........KKKKDDDDDDDDDDDDDDDDDDDDDKKKKKK........",
    "...........KKKKKDGGGGGGGGGGGGGGGDKKKKKK..........",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "............KKBBKKKKKKKKKKKKKKKKKKKKK............",
    "............KKDBBBBBBBBBBBBBBBBBBDDKK............",
    ".............KKDDDDDDDDDDDDDDDDDDDKK.............",
    "..............KKKKKKKKKKKKKKKKKKKKK..............",
    "...............KKKKKKKKKKKKKKKKKKK..............."
  ] };

  const lid = { x: 0, y: 14, rows: [
    "....................KKKKKKKKKKK....................",
    "...................KDDDDDDDDDDDK...................",
    "..................KDBBBBBBBBBBDDK..................",
    ".................KKBBBBBBBBBBBBDKK.................",
    "................KKKGGGGGGGGGGGGGKKK................",
    "..............KKKKKGGGGGGGGGGGGGKKKKK..............",
    "...........KKKKKKKKKDDDDDDDDDDDKKKKKKKKK...........",
    ".........KKKKKKKKKBBKKKKKKKKKKKKKKKKKKKKKK.........",
    ".......KKKKKBBBBBBBBBBBBBBBBBBBBBDDDDDKKKKKK.......",
    "......KKKBBBBBCCCBBBBBBBBBBBBBBBBBBBDDDDDDKKK......",
    ".....KKDBBBBCCCCCBBBBBBDDDDDDDDDBBBBBDDDDDDDKK.....",
    "....KDDBBBCCCCCBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    "...KKDDDCCCCCBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK...",
    "..KKDDDDCCCBBDDDDDDKKKKKKKKKKKKKDDDDDDDDDDDDDDDKK..",
    ".KKKKDDDDDKKKKKKKKMMMMMMMMMMMMMMMKKKKKKKKDDDDDKKKK.",
    "KKKKKDKKKKMMMMMMMEEEEEEEEEEEEEEEMMMMMMMMMKKKKDKKKKK",
    ".KKKKKMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMKKKKK.",
    ".KKKMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMKKK.",
    "KKKMMMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMMMMKKK",
    ".KKKMMMMMMMMMMMMMEEEEEEEEEEEEEEEMMMMMMMMMMMMMMMKKK.",
    "..KKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKKK..",
    "...KKKKKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKKKKKK...",
    "......KKKKKKKKKKKKMMMMMMMMMMMMMMMKKKKKKKKKKKK......",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "...................KKKKKKKKKKKKK..................."
  ] };

  const steam = { x: 0, y: -8, rows: [
    "CCS...",
    "CCCS..",
    ".CCCS.",
    "..CCS.",
    "..CCCS",
    "..WCCS",
    "..WWS.",
    ".WWWS.",
    "WWWS..",
    "WWS..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 15, 1, 1);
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
    const t = frame % 60;
    const k = (t + 26) % 60;
    const lift = Math.max(0, Math.min(1, (k - 6) / 11, (53 - k) / 13));
    paint(rice);
    paint(bowl);
    if (k >= 13 && k < 42) {
      const age = (k - 13) % 15;
      for (const sign of [-1, 1]) {
        const x = 23 + sign * (10 + Math.round(age / 2));
        bend(steam, j => x + Math.sin(j + t), 26 - age);
      }
    }
    tilt(lid, 25, 28, -.18 * lift, Math.round(3 * lift), 4 - Math.round(24 * lift));
    return canvas;
  };
})();
return oyakodon_16bit;
},
function(){
const lodge_16bit = (() => {
  // 山の丸太小屋　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", Q: "#0b5263", b: "#2a56ae"
  };

  const cabin = { x: -1, y: 2, rows: [
    "...................................KKKKKKKKKKK..........",
    "..................................KBSSSSSSSSSBK.........",
    "................KKKKKKKKKKKKKK...KBCCCCCCCCCCCBK........",
    "...............KWWWWWWWWWWWWWWKK.KBSAAAAAAAASSBK........",
    "..............KWWWWWWWWWWWWWWWWWKKBBSSSSSSSSSBBK........",
    ".............KWWWWWWWWWWWWWWWWWWWKKBBBBBBBBBBBK.........",
    ".............KWWWWWWWWWWWWWWWWWWWWWKDSSSAASBDK..........",
    "............KWWWWWWWCCWWWWWWWWWWWWWWDSSSAASBDK..........",
    "...........KWWWWWWWWCCCWWWWWWWWWWWWWDSSSAASBDK..........",
    "..........KWWWWWWWAAWCCCWWWWWWWWWWWWDDDDDDDDDK..........",
    "..........KWWWWWAAJAAWCCCWWWWWWWWWWWDDDDDDDDDK..........",
    ".........KWWWWAAAJDDAAWCCCWWWWWWWWWWDSSSSSSBDK..........",
    "........KWWWWWAAJDDODAAACCCWWWWWWWWWWWWAAAAAAK..........",
    ".......KWWWWWAAJDDOOODAAACCCCWWWWWWWWWWWWWWWAAK.........",
    "......KWWWWWAAJDDOOOOODDAACCCCWWWWWWWWWWWWWWWAAK........",
    "......KWWWWAAJDDDOOOOOODDAAWCCCWWWWWWWWWWWWWWWWAK.......",
    ".....KWWWWWAJDDDOOOOOOOODDAAWCCCWWWWWWWWWWWWWWWWAK......",
    "....KWWWWWAAJDDOOOOOOOOOODDAAWCCCWWWWWWWWWWWWWWWWAK.....",
    "...KWWWWWAAJDDOOOOOOOOOOOODDAAACCCWWWWWWWWWWWWWWWWWK....",
    "...KWWWWAAJDDOOOOOOOOOOOOODDDAAACCWWWWWWWWWWWWWWWWWWK...",
    "..KWWWWWAJDDOOOOOOOOOOOOOOODDDAAAWWWAAAWWWWWAAAAWWWWWK..",
    ".KWWWWWAJDDOOOOOOOOOOOOOOOOODDDJAAAAAAAAWWWWAAAAAAAAAAK.",
    "KAAAWWAJDDOOOOOOOOOOOOOOOOOOODDDJAAAAAAJJAWAAJJJJJAAAAAK",
    ".KAAAAJDDDOOOOOOOOOOOOOOOOOOOODDDJAAJJJJJJAAAJJJJJJJKKK.",
    "KDJJAJDDDTTTTTTTTTTTTTTTTTTTTTTDDDDDDDDDDDDADDDDDDDDDK..",
    ".KDJJDDDTTTHTTTTHHHHHHHTTTTTTTTTDDDDDDDDDDDDDDDDDDDDDDK.",
    "..KDDDDTTTTHOOOHOOOOOOOHOOOOOOOOODDDDDDDDDDDOOOOOHKKKK..",
    "...KKDHTTTHHHHHJJJJJJJJHHHHHHHHjHHHHHHHHHjHHHOOOHHK.....",
    ".....KHHHHHHHjJJJJJJJJJJHjHHHHjHHHHHHHHHHHjHHHHHHK......",
    ".....KHTTTOOOjJJJJJJJJJJHjOOOOjHQQQQQQQQQHjOOOOOHK......",
    ".....KTTTTTTTjJJJJJJJJJJHjTTTTjHQQQQQQQQQHjTOOOOOK......",
    "....KHTTTTTHTjJJJJJJJJJJHjTTTTjHQQQQQQQQQHjHOOOOOHK.....",
    "....KHTTTTTHOjJJJJJJJJJJHjOOOOjHQQQQQQQQQHjHOOOOOHK.....",
    "....KHHTTTHHHjJJJJJJJJJJHjHHHHjHQQQQQQQQQHjHHOOOHHK.....",
    ".....KHHHHHHHjJJJJJJJOOOHjHHHHjHQQQQQQQQQHjHHHHHHK......",
    ".....KHTTTOOOjJJJJJJYYYGHjOOOOjHQQQQQQQQQHjOOOOOHK......",
    ".....KTTTTTTTjJJJJJJHGGGHjTTTTjHQQQQQQQQQHjTOOOOOK......",
    "....KHTTTTTHTjJJJJJJJGGGHjTTTTjHQQQQQQQQQHjHOOOOOHK.....",
    "....KHTTTTTHOjJJJJJJJJHJHjOOOOjHQQQQQQQQQHjHOOOOOHK.....",
    "....KHHTTTHHHjJJJJJJJJJJHjHHHHjjHHHHHHHHHjjHHOOOHHK.....",
    ".....KHHHHHHHjJJJJJJJJJJHjHHHHHjjjjjjjjjjjHHHHHHHK......",
    ".....KHTTTOOOjJJJJJJJJJJHjOOOOOOOOOOOOOOOOOOOOOOHK......",
    ".....KTTTTTOOjJJJJJJJJJJHjOOOOOOOOOOOOOOOOOOOOOOOK......",
    "...KKCCCCCCCAjHJJJJJJJJHHjOOOOOOOOOWWWWWWWWWWWCOOHK.....",
    "..KCCWWWWWCCCCAAJJJJJJHHjOOOOOOOWWWWWWWWWWWWWWWWWCK.....",
    ".KCCWWWWWWWCCCCAHHJJHHHjJJJJJJJJWWWWWWWWWWWWWWWWWCCK....",
    ".KSCCWWWWWCCCCAASjjjjjjHHHHHHHHAWWWWWWWWWWWWWWWWWCAAK...",
    "..KSSCCCCCCCASSSKKKKKKKKKKKKKKKKAAAWWWWWWWWWWWCAAAAK....",
    "...KSSSSSSSSSSSK................KAAAAAAAAAAAAAAAAAK.....",
    "....KKKSSSSSKKK..................KKKKKAAAAAAAKKKKK......",
    ".......KKKKK..........................KKKKKKK..........."
  ] };

  const smoke = { x: -6, y: -6, rows: [
    "......BBB....",
    "....BBCCCB...",
    "..BBACCCCCB..",
    ".BAACCCCCCCB.",
    "BAAACCCCCCCB.",
    "BAAACCCCCCCB.",
    "BAAAACCCCCSSB",
    ".BAAAACCCSSB.",
    ".BSSAAASSSSB.",
    "..BBBSSSBBB..",
    ".....BBB....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 19, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(cabin);
    const k = (t + 18) % 60;
    for (let y = 31; y <= 40; y++) {
      const lit = k > 5 && k < 47;
      const color = y === 35 || y === 36 ? "H" : lit ? (y < 35 ? "Y" : "G") : "b";
      span(31, y, 4, color);
      span(36, y, 4, color);
      dot(35, y, "H");
    }
    for (let i = 0; i < 2; i++) {
      const age = (t + i * 10) % 20;
      if (age < 16) paint(smoke, 39 - Math.round(age * .9), 1 - Math.round(age * .42));
    }
    return canvas;
  };
})();
return lodge_16bit;
},
function(){
const fern_16bit = (() => {
  // 巻き葉のシダ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55"
  };

  const fronds = { x: -4, y: 9, rows: [
    "...K...................................................K...",
    "..KVKK.........K...........................K.........KKVK..",
    "..KVVVKK......KVK.........................KVK......KKVVVK..",
    "...KVVVVKK...KVUK.........................KUVK...KKVVVVK...",
    "...KVUUVVVK.KVUUK.........................KUUVK.KVVVUUVK...",
    "...KVVUUUVVKVUUUVK.......................KVUUUVKVVUUUVVK...",
    "....KVVUUUUKUUUUVKK.....................KKVUUUUKUUUUUVK....",
    "....KVVUUUUVUUUVVKVK...................KVKVVUUUUUUUUVVK....",
    "....KVVVUUUVUUUVKVUK...................KUVKVUUUVUUUVVVK....",
    ".....KVVVLNNUUVKVUUK...................KUUVKVUUVNLVVVK.....",
    ".....KVVVVLNNUVVUUUVK.................KVUUUVVUUNLNVVVK.....",
    ".....KKVVVLNNVKUUUUVKK...............KKVUUUUKVUNLVVVKK.....",
    "...KKVNNNVVLNNUUUUVVKVK.............KVKVVUUUUVNLNVNNNVKK...",
    ".KKVNNNUUUNVLNUUUUVKVUK.............KUVKVUUUUVLNNUUUNNNVKK.",
    "KVNNUUUNNNNVLNNUUVKVUUK.............KUUVKVUUUNLNNNNNUUUNNVK",
    ".KKVVVNNNNVVVLNNUVVUUUVK...........KVUUUVVUUNLNVVNNNNVVVKK.",
    "...KKKKVVVVVVKLNVKUUUUVKK.........KKVUUUUKVULNVVVVVVKKKK...",
    "......KKVNNNVVLNNUUUUVVKVK.......KVKVVUUUUVNLNVNNNVKK......",
    "....KKVNNNUUUNNLNNUUUVKVUK.......KUVKVUUUUNLNNUUUNNNVKK....",
    "...KVNNUUUNNNNVLNNUUVKVUUK.......KUUVKVUUUNLVNNNNUUUNNVK...",
    "....KKVVVNNNNVVVLNNUVVUUUVK.....KVUUUVVUUNLNVVNNNNVVVKK....",
    "......KKKKVVVVVVKLNVKUUUUVKK...KKVUUUUKVULNVVVVVVKKKK......",
    ".........KKVNNNVVLNNUUUUVVKVK.KVKVVUUUUVNLNVNNNVKK.........",
    ".......KKVNNNUUUNNLNNUUUVKVUK.KUVKVUUUUNLNNUUUNNNVKK.......",
    "......KVNNUUUNNNNVVLNUUVKVUUK.KUUVKVUUULNVNNNNUUUNNVK......",
    ".......KKVVVNNNNVVVLNNUVVUUUVKVUUUVVUUNLNVVNNNNVVVKK.......",
    ".........KKKKVVVVVVKLNVKUUUUVKVUUUUKVULNVVVVVVKKKK.........",
    "............KKVNNNVVNLNUUUUVVKVVUUUUVLNNVNNNVKK............",
    "..........KKVNNNUUUNNLNNUUUVUVUVUUUUNLNNUUUNNNVKK..........",
    ".........KVNNUUUNNNNVVLNUUVKUUVKVUUULNVNNNNUUUNNVK.........",
    "..........KKVVVNNNNVVVNLNUVVUUUVVUULNNVVNNNNVVVKK..........",
    "............KKKKVVVVVVKLNVKVUUUUKVULNVVVVVVKKKK............",
    "...............KKVNNNVVNLNUVVUUUUVLNNVNNNVKK...............",
    ".............KKVNNNUUUNNLNNUVUUUUNLNNUUUNNNVKK.............",
    "............KVNNUUUNNNNVVLNUUVUUULNVNNNNUUUNNVK............",
    ".............KKVVVNNNNVVVNLNUVUULNNVVNNNNVVVKK.............",
    "...............KKKKVVVVVVKLNNKVNLNVVVVVVKKKK...............",
    "..................KKVNNNVVVLNKVLNVVNNNVKK..................",
    "................KKVNNNUUUNNNLNLNNNUUUNNNVKK................",
    "...............KVNNUUUNNNNVVLNLNVNNNNUUUNNVK...............",
    "................KKVVVNNNNVVVNLNNVVNNNNVVVKK................",
    "..................KKKKVVVVKKKNNKKVVVVKKKK..................",
    "......................KKKK...KK..KKKK......................"
  ] };

  const tip = { x: 17, y: 0, rows: [
    "........KKKKK........",
    "......KKLLLLLKK......",
    "....KKLLLLLLLLLKK....",
    "...KNLLLLUUULLLLNK...",
    "..KNLLLUUNNNUULLLNK..",
    "..KULLUNNKKKNNULLUK..",
    ".KNLLLNKK.KUUUNLLLNK.",
    ".KULLUK..KLLLUUULLUK.",
    "KUUNLNK.KLLLLLUULLUNK",
    "KUUNLK.KVULLLUUUVLUNK",
    "KUUUNLKKVUUUUUUUVLUNK",
    "KNUUNK.KVVUUUUUVVUUNK",
    ".KUUUNK.KVVUUUVVLUNNK",
    ".KNUUNKKLKVVVVVLUUNK.",
    "..KUUNKKLLLVVVLUUNNK.",
    "..KUUUNKLLLLLUUUNNK..",
    "..KNUUNKUUUUUUUNNNK..",
    "...KUUNKUUUUUNNNNK...",
    "...KNNNKNNNNNNNKK....",
    "....KKKKNNNNNKK......",
    "........KKKKK........"
  ] };

  const bud = { x: 17, y: -11, rows: [
    ".KK.......",
    "KVVKK.....",
    "KVUVVKK...",
    "KVUUVVVK..",
    "KVUUUVVK..",
    "KVULUUVVK.",
    "KVUULUVVK.",
    "KVUUULVVVK",
    ".KVUULUVVK",
    "..KVUULVVK",
    "...KVUUVK.",
    "....KVUVK.",
    ".....KVK..",
    "......K..."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const t = frame % 72;
    const k = (t + 31) % 72;
    const u = Math.max(0, Math.min(1, (k - 4) / 26, (69 - k) / 17));
    const y = 37 - Math.round(22 * u);
    paint(fronds);
    for (let j = 49; j >= y; j--) {
      const x = 23 - Math.round(1.5 * Math.sin((j - y) / 7));
      span(x - 2, j, 5, "V");
      span(x - 1, j, 3, "U");
      dot(x - 1, j, "L");
    }
    const spread = Math.min(1, Math.max(0, (k - 22) / 15, 0), Math.max(0, (61 - k) / 14));
    if (spread > 0) {
      for (let i = 0; i < 3; i++) tilt(bud, 23, 0, spread * (i - 1) * .96, 0, y + i * 5);
    }
    tilt(tip, 22, 16, -.84 * spread, 0, y - 16);
    return canvas;
  };
})();
return fern_16bit;
},
function(){
const yoyo_16bit = (() => {
  // 星のヨーヨー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce"
  };

  const loop = { x: 18, y: -1, rows: [
    ".....KKKKK.....",
    "....KWWWWWK....",
    "...KCWWWWWCK...",
    "..KCCCBBBCCCK..",
    ".KBCCBKKKBCCBK.",
    ".KCCBK...KBCCK.",
    "KBCCK.....KCCBK",
    "KBCCK.....KCCBK",
    "KBBCCK...KCCBBK",
    ".KBCCCKKKCCCBK.",
    ".KBBCCCCCCCBBK.",
    "..KBBBCCCBBBK..",
    "...KBBBBBBBK...",
    "....KKBBBKK....",
    "......KKK......"
  ] };

  const disc = { x: 5, y: 15, rows: [
    ".................KKKKKKKKKK...............",
    ".............KKKKKKKKKKKKKKKKKK...........",
    "...........KKKKKKKMMMRRRRRKKKKKKK.........",
    ".........KKKKKMMMRRRRRRRRRRRRRKKKK........",
    "........KKKKMMMRRRRRRRRRRERRRRRRKKK.......",
    "......KKKKMMMMRRRRRRRGGGGGRRERRRRKKK......",
    ".....KKKKMMMDRRRRPPGGOOOOOGGGRERRRKKK.....",
    "....KKKMMMMDRRRRWPPOOOOOOOOOOGGEERRKKK....",
    "....KKMMMMDRRRWWPPOOORRRRROOOOGGEERRKKK...",
    "...KKKMMMMRRRWPPPORRRRRRRRRRROOGGEERRKKK..",
    "..KKKMMMMRRRPPPPORRRRRRRRRRRRROOGGERRRKK..",
    "..KKMMMMDRRPPPOORRRRRRRRRRRRRRROOGEERRKKK.",
    ".KKKMMMMRRRPPOORRRRRRRRRRRRRRRRROOGERRRKK.",
    ".KKMMMMDRRRRGORRRRRRRRRRRRRRRRRRROGEERRKK.",
    ".KKMMMMDPPRRGORRRRRRRRRRRRRRRRRRROGEERRKK.",
    ".KKMMKKDPPRGOORRRRRRRRRRRRRRRRRRROOGERRKKK",
    "KKKMMKKRPPRGORRRRRRRRRRRRRRRRRRRRROGEERRKK",
    "KKMMMKKRPPRGORRRRRRRRRRRRRRRRRRRRROGEERRKK",
    "KKMMMKKRPPRGORRRRRRRRRRRRRRRRRRRRROGEERRKK",
    "KKMMMKKRPPRGORRRRRRRRRRRRRRRRRRRRROGEERRKK",
    "KKMMMKKRPPROGRRRRRRRRRRRRRRRRRRRRRGOEERRKK",
    "KKMMMKKDRRRRGORRRRRRRRRRRRRRRRRRROGEERRKKK",
    "KKKMMKKDRRRRGORRRRRRRRRRRRRRRRRRROGEERRKK.",
    ".KKMMKKDRREROGRRRRRRRRRRRRRRRRRRRGOEERRKK.",
    ".KKMMKKDRRRRRGGRRRRRRRRRRRRRRRRRGGEERRRKK.",
    ".KKMMMMDDRREROGGRRRRRRRRRRRRRRRGGOEERRKKK.",
    ".KKKMMMMDRRREROGGRRRRRRRRRRRRRGGOEERRRKK..",
    "..KKMMMMDDRREEROGGRRRRRRRRRRRGGOEEERRKKK..",
    "..KKKMMMMDDRREEROOGGGRRRRRGGGOOEEERRKKK...",
    "...KKKMMMMDDRREEEROOOGGGGGOOOEEEERRKKK....",
    "....KKMMMMDDDRRREEEEROOOOOEEEEERRRMKK.....",
    "....KKKMMMMDDDRRRREEEEEEEEEEERRRRMKKK.....",
    ".....KKKKMMMDDDRRRRRREEEEERRRRRRKKKK......",
    "......KKKKMMMMDDDRRRRRRRRRRRRRMKKKK.......",
    "........KKKKMMMMDDDDDRRRRRDMMKKKK.........",
    ".........KKKKKMMMMMDDDDDMMMKKKKK..........",
    "...........KKKKKKKMMMMMKKKKKKK............",
    ".............KKKKKKKKKKKKKKK..............",
    ".................KKKKKKK.................."
  ] };

  const star = { x: 15, y: 20, rows: [
    ".............M.............",
    "............MHM............",
    "............MHM............",
    "...........MHGHM...........",
    "...........MHYHM...........",
    "...........MGYGHM..........",
    "..........MHYYGHM..........",
    "..........MHYYGGM..........",
    "......MMMMHHYYGGHMMMM......",
    ".MMMMMHHHHHGFYYGGHHHHMMMMM.",
    "MHHHHHHHGGGFFFYGGGGGHHHHHHM",
    ".MHGGYYYYYFFFFFGGGGGGGGGHM.",
    "..MMGGGYYYYFFFYGGGGGGGGMM..",
    "....MHGGGGYYFYYGGGGGGHM....",
    ".....MHGGGGGGYYGGGGGHM.....",
    "......MMHGGGGGGGGGHMM......",
    ".......MHGGGGGGGGGHM.......",
    ".......MGGGGGGGGGGGM.......",
    "......MHGGGGGGGGGGGHM......",
    "......MHGGGGGHGGGGGHM......",
    "......MHGGGHHMHHGGGHM......",
    "......MGGGHMM.MMHGGGM......",
    ".....MHGHHM.....MHHGHM.....",
    ".....MHHHM.......MHHHM.....",
    ".....MHMM.........MMHM.....",
    "......M.............M......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 14, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const t = frame % 48;
    const k = (t + 16) % 48;
    const down = Math.max(0, Math.min(1, (k - 3) / 12, (44 - k) / 14));
    const y = Math.round((down - 1) * 11);
    const x = Math.round(3 * Math.sin(t * Math.PI / 24));
    paint(loop, 0, -5);
    for (let j = 6; j < 32 + y; j++) {
      const u = 25 + Math.round((x - 12) * (j - 6) / (26 + y));
      span(u, j, 3, "B");
      dot(u + 1, j, "W");
    }
    paint(disc, x, y);
    tilt(star, 28, 33, k * Math.PI / 6, x, y);
    return canvas;
  };
})();
return yoyo_16bit;
},
function(){
const partyorder_16bit = (() => {
  // 隊列を入れ替える　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", M: "#7e1933", R: "#f43c49", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    s: "#f39964", t: "#ffdab3"
  };

  const helmet = { x: -1, y: 9, rows: [
    "............KKK...........",
    ".........KKKYYGK..........",
    "......KKKcccYYGKKK........",
    ".....KccccccYYGccbKK......",
    "....KcccccccYYGcccbbK.....",
    "...KccccccccYYGccccbbK....",
    "..KcccccccccGGGcccccbbK...",
    ".KacccccccccGGGcccccbbaK..",
    ".KbDSSSSSSSSSSSSSSSSSSSDK.",
    "KaDDSGGGSSSSSSSSSSSSSSSDDK",
    "KaDDYYYGGDDDDDDDDDDDDDDDDK",
    "KaaHYYYGGHDDDDDDDDDDDDDDK.",
    ".KaHYYYGGHccccbbbbbbKKaK..",
    ".KaHHGGGHHbbKKbbbbbKWWKK..",
    ".KHBHHHHHbbKWWKbbbbKWWKK..",
    ".KHBBHHHBbbKWWKbbbaKKKKK..",
    ".KHBBBBBBabKKKKaaaaKBBKK..",
    "..KBBBBBBaaKBBKaaattKKsK..",
    "..KHBBBBttaaKKatttttttK...",
    "...KHBBstPPPPttttttttsK...",
    "...KHHsssPPPPtttHHHtsK....",
    "....KHsssstttttttttssK....",
    ".....KHsssssstttssssK.....",
    "......KKHsssssssssKK......",
    "........KKHsssssKK........",
    "..........KKKKKK.........."
  ] };

  const hat = { x: 25, y: 4, rows: [
    "..........KKKK..............",
    ".........KMMMMKKKK..........",
    "..........KMMRRMMMK.........",
    "...........KMMRRRMMK........",
    "...........KMMRRRRRK........",
    "...........KKMMRRRRMK.......",
    "..........KMMRRRRRRRMK......",
    "........KKMMRRRPPRRRMK......",
    ".......KMMRRRRPPPRRRMMK.....",
    "......KMMRRRPPPPRRRRRMK.....",
    "......KMRRRPPPPRRRRRRMMK....",
    ".....KMMRRPPPRRRGGGRRMMK....",
    ".....KMRRRPPRRRYYYGGRMMK....",
    "...KKMRGGGGGGGHYYYGGHGGMK...",
    "..KMMMMGGGGGGGHYYYGGHGGMMK..",
    ".KRRRRRRRRRRRRHHGGGHHRRRRRK.",
    "KMRRRRRRRRRRRRRHHHHHRRRRRRMK",
    ".KMMMMMMMMMMMMMMHHHMMMMMMMK.",
    "..KMMMJJJMMMMMMMMMMMMKKMMHK.",
    "..KHHJJJJJtttKKtttttKWWKttK.",
    "..KHJJJJJJJtKWWKttttKWWKttK.",
    "..KHJJJJJJJtKWWKttttKHHKttK.",
    "..KHJJJJJJJtKHHKtttttKKttHK.",
    "...KHJJJJJtttKKttttttttttK..",
    "...KHOJJJtPPPPtttttttttttK..",
    "....KOOOOtPPPPttttHHttttK...",
    "....KHOOOOttttttHHtttttHK...",
    ".....KHOOOOOtttttttttOHK....",
    "......KKOOOOOOtttttOOKK.....",
    "........KOOOOOOOOOOOK.......",
    ".........KKKOOOOOKKK........",
    "............KKKKK..........."
  ] };

  const turn = { x: 8, y: -2, rows: [
    ".................KKKKKKKK.............",
    "........KKKKKKKKKHHHHHHHHKK......K....",
    "......KKHHHHHHHHHGGGGGGGHHHKK...KHK...",
    ".....KHHHYYYYYYYYYYYYGGGGGHHHKKKHHK...",
    "....KHHGGYYYYYYYYYYYYGGGGGGGHHHKHGHK..",
    "..KKHGGGGGGGGGGGGGGGGGGGGGGGGGHHGGHK..",
    ".KHGGGGGGGHHHHHHHHHHHHHHGGGGGGGGGGGK..",
    "KHGGGGGGHHKKKKKKKKKKKKKKHHGGGGGGGGGHK.",
    ".KHGGGGHKK..............KKKHHGGGGGGHK.",
    "..KHGHHK..................KHGGGGGGGHK.",
    "...KHKK..................KHGGGGGGGGGK.",
    "....K...................KHHHHHHGGGGGHK",
    ".........................KKKKKKHHHHHHK",
    "...............................KKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 15, 1, 1);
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
    const t = frame % 72;
    const half = t % 36;
    const u = Math.min(1, Math.max(0, (half - 8) / 18));
    const step = t < 36 ? u : 1 - u;
    const x = Math.round(28 * (1 - Math.cos(step * Math.PI)) / 2);
    const y = Math.round(12 * Math.sin(u * Math.PI)) * (t < 36 ? 1 : -1);
    const lift = Math.round(Math.sin(u * Math.PI) * 3);
    paint(turn, 0, -3 - lift);
    tilt(turn, 26, 23, Math.PI, 0, -3 + lift);
    paint(helmet, x, -y);
    paint(hat, -x, y);
    return canvas;
  };
})();
return partyorder_16bit;
},
function(){
const fingerprint_16bit = (() => {
  // 指紋で認証　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", Y: "#fff28a", V: "#154336",
    L: "#adec55", Z: "#10959a", z: "#9cffe7", a: "#202e63",
    c: "#258ee8"
  };

  const corners = { x: -1, y: -1, rows: [
    "..KKKKKKKKKKK...........................KKKKKKKKKKK..",
    ".KDBDBBBBBBBDK.........................KDBBBBBBBDBDK.",
    "KDCCCDCCCCCCCDK.......................KDCCCCCCCDCCCDK",
    "KDAABDAAAAABBDK.......................KDBAAAAAADAABDK",
    "KDAABDBBBBBBDDK.......................KDDBBBBBBDAABDK",
    "KDAABDDDDDDDDK.........................KDDDDDDDDAABDK",
    "KDAABDKKKKKKK...........................KKKKKKKDAABDK",
    "KDAABDK.......................................KDAABDK",
    "KDAABDK.......................................KDAABDK",
    "KDAABDK.......................................KDAABDK",
    "KDAABDK.......................................KDAABDK",
    "KDBBBDK.......................................KDBBBDK",
    "KDDBDDK.......................................KDDBDDK",
    ".KDDDK.........................................KDDDK.",
    "..KKK...........................................KKK..",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    "..KKK...........................................KKK..",
    ".KDBDK.........................................KDBDK.",
    "KDCCCDK.......................................KDCCCDK",
    "KDAABDK.......................................KDAABDK",
    "KDAABDK.......................................KDAABDK",
    "KDAABDK.......................................KDAABDK",
    "KDAABDK.......................................KDAABDK",
    "KDAABDK.......................................KDAABDK",
    "KDAABDKKKKKKK...........................KKKKKKKDAABDK",
    "KDAABDBBBBBBDK.........................KDBBBBBBDAABDK",
    "KDAABDCCCCCCCDK.......................KDCCCCCCCDAABDK",
    "KDBBBDAAAAABBDK.......................KDBAAAAAADBBBDK",
    "KDDBDDBBBBBBDDK.......................KDDBBBBBBDDBDDK",
    ".KDDDDDDDDDDDK.........................KDDDDDDDDDDDK.",
    "..KKKKKKKKKKK...........................KKKKKKKKKKK.."
  ] };

  const print = { x: 4, y: 4, rows: [
    "....................aaaa...................",
    "................aaaacccaaaaa...............",
    ".............aaaccccaaaccccaaaa............",
    "...........aacccaaaaaaaaaaacccaa...........",
    "..........accaaaaaaaa..aaaaaaacaa..........",
    ".........acaaaaaa....aaaa..aaaacaaa........",
    ".......aacaaaa...aaaacccaaa...aaccaa.......",
    "......accaaa...aaccccaaaccaaa..aaacaa......",
    ".....acaaaa..aaccaaaaaaaaaccaaa.aaacaa.....",
    "....acaaaa.aaccaaaaaaa..aaaaccaaa.aacaa....",
    "....acaa..accaaaaa...aaa..aaaaccaa.aacaa...",
    "...acaaa.acaaaaa..aaaccaaa..aaaacaa.acaa...",
    "...acaa..acaaa..aacccaaccaaa..aacaa.aacaa..",
    "..acaaa.acaaa..accaaaaaaaccaaa.aacaa.acaa..",
    "..acaa.acaaa..acaaaaaa.aaaaccaa.acaa.aacaa.",
    ".acaaa.acaa..acaaaa......aaaacaaaacaa.acaa.",
    ".acaa.acaaa..acaa...aaaaaa.aacaa.acaa.aacaa",
    ".acaa.acaa..acaaa..acccccaa.aacaaaacaa.acaa",
    ".acaa.acaa.acaaa..acaaaaacaa.acaa.acaa.aaaa",
    "acaaa.acaa.acaa..acaaaaaacaa.aacaaacaa..aa.",
    "acaa..acaa.acaa.acaaa...aacaa.acaaacaa.....",
    "acaa.acaaa.acaa.acaa..aa.acaa.acaaaacaa....",
    "acaa.acaa..acaa.acaa.acaaacaa.acaa.acaa....",
    "aaaa.acaa..acaa.acaa.acaaacaa.acaa.acaa....",
    ".aa..acaa.acaaa.acaa.acaaacaa.acaa.acaa....",
    ".....acaa.acaa..acaa.acaaacaa.acaa.aacaa...",
    "....acaaa.acaa.acaaa.acaaacaa.acaa..aacaa..",
    "....acaa..acaa.acaa.acaaaacaa.acaa...acaa..",
    "...acaaa..acaa.acaa.acaa.acaa.aacaa..aacaa.",
    "...acaa..acaaa.acaa.acaa.aacaa.aacaa..aacaa",
    "..acaaa..acaa..acaa.acaa..acaa..aacaa..aaaa",
    "..acaa..acaaa..acaa.acaa..aacaa..acaa...aa.",
    "..aaaa..acaa..acaaa.acaa...acaa..aacaa.....",
    "...aa..acaaa..acaa.acaaa...aacaa..aacaa....",
    ".......acaa..acaaa.acaa.....acaa...aaaa....",
    "......acaaa..acaa.acaaa.....aacaa...aa.....",
    "......acaa..acaaa.acaa.......acaa..........",
    ".....acaaa..acaa..acaa.aa....aacaa.........",
    ".....aaaa..acaaa.acaaaacaa....aaaa.........",
    "......aa...acaa..acaa.aacaa....aa..........",
    "..........acaaa.acaaa..aacaa...............",
    "..........aaaa..acaa....aacaa..............",
    "...........aa...aaaa.....aacaa.............",
    ".................aa.......aaaa.............",
    "...........................aa.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 8, 1, 1);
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 13) % 60;
    paint(corners);
    const y = Math.round(3 + Math.min(1, k / 37, (60 - k) / 12) * 45);
    const green = {a: "V", c: "L"};
    print.rows.forEach((row, j) => {
      const v = print.y + j;
      for (let i = 0; i < row.length; i++) {
        const color = row[i];
        dot(print.x + i, v, v < y ? green[color] || color : color);
      }
    });
    if (k < 38 || k >= 48) {
      span(2, y, 47, "Z");
      span(2, y - 1, 47, "z");
      span(6, y - 1, 13, "W");
    } else shine(40, 39, k < 43 ? 3 : 1, "Y");
    return canvas;
  };
})();
return fingerprint_16bit;
}
]);
