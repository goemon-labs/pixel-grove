window.pixelBatch("321-16bit",[
function(){
const beeknight_16bit = (() => {
  // 蜜蜂の槍兵　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", R: "#f43c49", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", Q: "#0b5263", X: "#3bd7bf", n: "#bcf4ff"
  };

  const wing = { x: -1, y: 7, rows: [
    "....KK.............",
    ".KKKQQKK...........",
    "KQQnnQQQKK.........",
    "KQQnWWnnQQKK.......",
    "KQQnWWWWnnQQK......",
    "KQnnWWWWWWnQQK.....",
    "KQnnWWWWWWnQQK.....",
    "KQnnWXWWWWWnQQK....",
    "KQQnnWXWWWWnnQQK...",
    ".KQnnnWXWWWWnQQK...",
    ".KQQnnnWXWWWnnQQK..",
    "..KQnnnnWXWWnnQQK..",
    "..KQQnnnnnXWWnnQQK.",
    "...KQnnnnnXWWnnQQK.",
    "...KQQnnnnnXWWnnQK.",
    "....KQnnnnnnXWnnQK.",
    "....KQQQQQnnnXnnQK.",
    "..KKQQQQQQQQQnXnQQK",
    ".KQQCCCCCCQQQQQnnQK",
    ".KQQCCCCCCCCCQQQnQK",
    ".KQCCCCCCCCCCCCQQQK",
    "KQQCCCCCCCCCCQQQQQK",
    "KQCCCCCCCCCQQQQKKK.",
    "KQQQCCCCQQQQQKK....",
    ".KKQQQQQQQKKK......",
    "...KKQQQKK.........",
    ".....KKK..........."
  ] };

  const knight = { x: 3, y: -5, rows: [
    "............................KKKKK......",
    "......KKKKK................KKKKKKK.....",
    ".....KKKKKKK..............KKKGGGKKK....",
    "....KKKGGGKKK............KKKYYYGGKKK...",
    "...KKKYYYGGKKK...........KKHYYYGGHKK...",
    "...KKHYYYGGHKK...........KKHYYYGGHKK...",
    "...KKHYYYGGHKK...........KKHHGGGHHKK...",
    "...KKHHGGGHHKK..KKKKKKKKKKKKHHHHHKKK...",
    "...KKKHHHHHDKKKKKKKKKKKKKKKKDHHHKKK....",
    "....KKKHHHDDDKKKKOOOOODDDKKDDDKKKK.....",
    ".....KKKKKKDDDGGGGDDDDDDOOODDKKKK......",
    "......KKKKKGDDDGDDDDDDDGGGDDDKKKK......",
    "......KKKKGGYDDDDDDDDDGGGGDDOOOKKK.....",
    ".....KKKGGGYYDDDDDDDYYGGGGGGGOOOKKK....",
    ".....KKGGGYYDDDDDDDYYYYGGGGGGGOOOKKK...",
    "....KKKGGYDDDDDDDDYYYJJJJJJJJGOOOOKKK..",
    "....KKGGGDDDDDJJJJJJJJJJJJJJJJJJJJJKKK.",
    "....KKGGGDJJGGGGGGGYYYYYYYYYGGGGGGGGKK.",
    "...KKKGGGDJJGGGGGGGGGGGGGGGGGGGGGGGGKKK",
    "...KKHGGGDDJJJJJJJJJJJJJJJJJJJJJJJJJJKK",
    "...KKHGGGDDJJJJJJJDDKKXXJJJJJKKXXXOHKKK",
    "...KKHGGGDDDDDDDDDDKKKWWXJJJKKKWWXOHKK.",
    "...KKHGGGGDDDDDDDDKKKXWWXJJJKKXWWXXHKK.",
    "...KKHOGGGDDDDDDDKKKKXXXXXJKKKXXXXXHKK.",
    ".KKKKKHGGGDDDDDDDKKKKXXXXXKKKKXXXXXKKK.",
    "KKKKKKHOGGDDDDDDDDKKKKXXXKKKKKKXXXDKK..",
    "KKMMKKKHOODDDDDDDDDKKKXXXKKKKKKXXXKKK..",
    "KKKMMMMHHODDDDDDDDDDKKKXKKKKKKKKXHKK...",
    ".KKKMMMMHHDDDDDDDGDDDKKKKKKKKKKDHKKK...",
    "..KKKMMMMHHHDDDDDOODDDDDDDDDDDDHKKK....",
    "..KKKKMMRRHHHHODDOOODDDDDDDDDDHKKK.....",
    ".KKKKMMMRROOOOOHHOOOOOOOHHHHHDDKKK.....",
    "KKKMMMMMGGGGGGGOOHHHHHHHHHHMMMMDKK.....",
    "KKMMMMMGYYYYYGGGOOHHHHHMMMMMMMDDKKK....",
    "KKKKKKGYYYYYYYGGGOMMMMMMMMMMBBDDKKK....",
    ".KKKKKGGYYYYYGGGGOHMMMMMMMGBBBDDKKK....",
    "....KKGGGGGGGGGGGOHBBMMMYYGGBBDDKKK....",
    "....KKHGGGGGGGGGOOHBBBHYYYGGHOODKKK....",
    "....KKKHGGGGGGGOOHBBBOHYYYGGHOODKKK....",
    ".....KKHHHOOOOOHHHGGGGHHGGGHHOOKKKK....",
    "...KKKKDHHHHHHHHHGGGGGGHHHHHOOOKKK.....",
    "..KKKKDDDDOHHHOOOOOOOOOOHHHOOOODKKK....",
    ".KKKDDDDDDDKKOOOOOOOOOOOOOOOKKBDDKKK...",
    ".KKDDDDDDDDDKKDDDOOOOODDDDDKKGGGDKKK...",
    ".KKKKKKKKKKGGKKKKDDDDDDDKKKKGGGGDKKK...",
    "..KKKKKKKKKGGGGKKKKKKKKKKKGGGGGGDKKK...",
    "........KKKGGGGGGGKKKKKKDBBBBBBDDKKK...",
    "........KKKBBBBBBBDKKKKKKDDDDDDDKKKK...",
    "........KKKDBBBBBDDKKKKKKKKKKKKKKKK....",
    "........KKKKDDDDDDKKKK.KKKKKKKKKKK.....",
    ".........KKKKKKKKKKKK...KKKKKKKKK......",
    "..........KKKKKKKKKK...................",
    "...........KKKKKKKK...................."
  ] };

  const spear = { x: 8, y: 21, rows: [
    "......................................KKKKK.",
    "....................................KKBBBBBK",
    ".................................KKKBBBCCBK.",
    "...............................KKBBBBCCCBK..",
    "...........................KKKKBBBCCCCBBK...",
    "..........................KGGBBBCCCCCBBK....",
    "..........................KGGBCCCCCCBBHK....",
    "..............KKKKK......KKGGGCCCCBBBHHK....",
    "............KKBBBDDK..KKKHTTGGBBBBBBHKK.....",
    "...........KBBBBBBBDKKHTTTHHGGGBBBBKK.......",
    "..........KBBBBBBBBBDTTHHHHHHGGKKKK.........",
    "..........KGGBBBBBBBDKHHHHHKKGGK............",
    ".........KKGGBBBBBBBDKHHKKK..KK.............",
    "......KKKHTGGBBBBBBDKKKK....................",
    "...KKKHTTTHGGKBBBDDKKK......................",
    ".KKHTTTHHHHGGKKKKKKKK.......................",
    "KHTTHHHHHHHKKKKKKKKK........................",
    "KHHHHHHHKKK....KKK..........................",
    "KHHHHKKK....................................",
    ".KKKK......................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 18, 1, 1);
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
    const t = frame % 36;
    const k = (t + 19) % 36;
    const phase = k * Math.PI / 18;
    const y = Math.round(2 * Math.sin(phase));
    const jab = Math.max(0, 1 - Math.abs(k - 19) / 5);
    const x = Math.round(jab * 2);
    tilt(wing, 16, 27, Math.sin(phase * 9) * .35, x + 2, y);
    paint(knight, x, y);
    paint(spear, Math.round(jab * 5), y - x);
    if (k === 19 || k === 20) shine(55, 19, 2);
    return canvas;
  };
})();
return beeknight_16bit;
},
function(){
const sandcastle_16bit = (() => {
  // 砂の城の精　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", I: "#ffdf9e",
    F: "#fff2ce", b: "#2a56ae", c: "#258ee8", r: "#de4180",
    p: "#ff90b5", u: "#ffcedc"
  };

  const left = { x: 0, y: 13, rows: [
    ".KKKK..KKKK..KKKK..",
    "KIIIIKKIIIIKKIIIIK.",
    "KIIIIKKIIIIKKIIIIHK",
    "KIIIIKKIIIIKKIIIIHK",
    "KTTTTTTTTTTTTTTTTHK",
    "KTTTTTTTTTTTTTTTTHK",
    "KTTTTTTTTTTTTTTTTHK",
    "KHHHHHHHHHHHHHHHHHK",
    "KHHHHHHHHHHHHHHHHHK",
    ".KHOTTTTTTTTOOJHKK.",
    ".KHOTTTTTTTTOOJHK..",
    ".KHOTIITHTTTOOJHK..",
    ".KHOTIIHJHTTOOJHK..",
    ".KHOTIHJJJHTOOJHK..",
    ".KHOTIHJJJHTOOJHK..",
    ".KHOTIHJJJHTOOJHK..",
    ".KHOTIHJJJHTOOJHK..",
    ".KHOTIIJJJTTOOJHK..",
    ".KHOTIITJTTTOOJHK..",
    ".KHOTIITTTTTOOJHK..",
    ".KHOTIITTTTTOOJHK..",
    ".KHOTIITTTTTOOJHK..",
    ".KHOTIITTTTTOOJHK..",
    ".KHOTIITTTTTOOJHK..",
    ".KHJTIITTTTTOJJHK..",
    "..KHTIITTTTTJJHK...",
    "...KTTTTTTTTHHK....",
    "....KKKKKKKKKK....."
  ] };

  const right = { x: 34, y: 12, rows: [
    ".KKKK..KKKK..KKKK.",
    "KTIIIKKIIIIKKIIIIK",
    "KTIIIKKIIIIKKIIIIK",
    "KTIIIKKIIIIKKIIIIK",
    "KTTTTTTTTTTTTTTTTK",
    "KTTTTTTTTTTTTTTTTK",
    "KTTTTTTTTTTTTTTTTK",
    "KHHHHHHHHHHHHHHHHK",
    "KHHHHHHHHHHHHHHHHK",
    ".KHTTTTTTTTOOOJHK.",
    ".KHTTTTTTTTOOOJHK.",
    ".KHTTTTTTTHOOOJHK.",
    ".KHTTTTTTHHHOOJHK.",
    ".KHTTTTTHHHHHOJHK.",
    ".KHTTTTTHHHHHOJHK.",
    ".KHTOOOTHHHHHOJHK.",
    ".KHTOOOTHHHHHOJHK.",
    ".KHTTTTTTHHHOOJHK.",
    ".KHTTTTTTTHOOOJHK.",
    ".KHTTTTTTTTOOOJHK.",
    ".KHTTTTTTTTOOOJHK.",
    ".KHTTTTTTTTOOOJHK.",
    ".KHTTTTTTTTOOOJHK.",
    ".KHTTTTTTTTOOOJHK.",
    ".KHTTTTTTTTOOOJHK.",
    ".KHTTTTTTTTOOJJHK.",
    ".KHTTTTTTTTJJJHHK.",
    "..KTTTTTTTTHHHHK..",
    "...KKKKKKKKKKKK..."
  ] };

  const castle = { x: -1, y: -1, rows: [
    "..........................KKKK..........................",
    ".........................KHHbbKKK.......................",
    ".........................KHHccbbbKKKK...................",
    ".........................KHHcccccbbbbKKK................",
    ".........................KHHcccccccccbbbKK..............",
    ".........................KHHcccccccccccbbbK.............",
    ".........................KHHccccccbbbbbbKK..............",
    ".........................KHHbbbbbbbbbKKK................",
    ".........................KHHbbbbbKKKK...................",
    ".........................KHHbbKKK.......................",
    "...............KKKKK.....KHHKK.....KKKKK................",
    "..............KIIIIIK...KIIIIIK...KIIIIIK...............",
    "..............KIIIIIK...KIIIIIK...KIIIIIK...............",
    "..............KTTTTTK...KTTTTTK...KTTTTTK...............",
    "..............KTTTTTKKKKKTTTTTKKKKKTTTTTK...............",
    "..............KTTTTTTTTTTTTTTTTTTTTTTTTTK...............",
    "..............KTTTTTTTTTTTTTTTTTTTTTTTTTK...............",
    "..............KTTTTTTTTTTTTTTTTTTTTTTTTTK...............",
    "..............KTTTTTTTTTTTTTTTTTTTTTTTTTK...............",
    "..............KHHHHHHHHHHHHHHHHHHHHHHHHHK...............",
    "..............KHHHHHHHHHHHHHHHHHHHHHHHHHK...............",
    "...............KKHOOOOOOOTTTTTTTTOOOJHKK................",
    "................KHOOOOOOOTTTTTTTJJJJJHK.................",
    "................KHOTTTTTTTTTTTTTJJJJJHK.................",
    "................KHOTTTTTTIIIITTTTHHOJHK.................",
    "................KHOTTTTTTIIIIHHHHHHHHHK.................",
    "................KHOTTTTTTHHTTTTTTTHHHHKK................",
    "................KHOTTHTTTIIIIIIITTTTTTTHK...............",
    "................KHOHIIIIIIIIIIIIIIIIITTTTKK.............",
    "...............KKHIIIIIIIIIIIIIIIIIIIIITTTTKK...........",
    "..............KHIIIIIIIIIIIITTTTTTTIIIIIKKKTTK..........",
    ".............KHIIIIIIIITTTKKKTTTTTTTTTTKKWWKTTK.........",
    ".............KIIIIIIITTTTKKWWKTTTTTTTTTKKWWKTTTK........",
    "...........KKTIIIIITTTTTTKKWWKTTTTTTTTTKKKKKTTTTK.......",
    "..........KOOTIIIITTTTTTTKKKKKTTTTTTTTTKKKKKTTTTK.......",
    ".........KOOOTTIIppprrTTTKKKKKTTTTTTTTTKHHHKTTTTK.......",
    "........KOOOTTTpuuuuuprTTKHHHKTTTTTTTTTTKKKTTTTTTK......",
    ".......KOOOOTTppuFuuuFprTTKKKTTTTTTTTTTTTTTTTTTTTK......",
    ".......KOOOOTTppuuFuuFprMTTTTTTTTTTTTTTTTTTTTTTTTK......",
    "......KOOOOOOTppppFpFpprMTTTTTTTHHTTTHTTTTTTTTTTOOK.....",
    "......KOOOOOOTMppppFFprMMTTTTTTTTTHHHTTTTTTTTTTTOOK.....",
    "......KOOOOOOTTMMppprrMMTTTTTTTTTTTTTTTTTTTTTTTTOOK.....",
    "......KHOOOOOOTTMMMMMMMTTTTTTTTTTTTTTTTTTTTTTTTOOHK.....",
    ".....KHHOIIIOOOTTTMMMTTTTTTTTTTTTTTTTTTTTTTTTTOOOHHK....",
    "....KHHIIIIIIIOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHHHK...",
    "...KHHIIIIIIIIIOOOTTTTTTTTTTTTIIIIITTTTTTTTTTTTTTTHHHK..",
    "..KHHHHIIIIIIIJJJOOOTTTTTTTTTTIIIIITTTTTTTTTTTTTTTTHHHK.",
    ".KHHHHHHHIIIHOJJJOOOOOTTTTTTTTTTTTTTTTTOOTTTTTTTTTHHHHHK",
    "KHHHHHHHHHHHHHHOOOOOOOOOOOOTTTTTTTOOOOOOOOHTTTTTHHHHHHK.",
    ".KHHHHHHHHHHHHHHHHOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHKK..",
    ".KHHHHHHHHHHHHHHHHHHHHHHOOOOOOOOOHHHHHHHHHHHHHHHHHKK....",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 10, 1, 1);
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
    const a = t * Math.PI / 24;
    for (const side of [-1, 1]) {
      const h = Math.round(4 + 5 * side * Math.sin(a));
      paint(side < 0 ? left : right, 0, h);
      for (let i = 0; i < 3; i++) {
        const y = 20 + (t * 2 + i * 9) % 24;
        if (y > 21 + h) disk(side < 0 ? 2 - i : 49 + i, y, 1, i % 2 ? "O" : "T");
      }
    }
    paint(castle);
    return canvas;
  };
})();
return sandcastle_16bit;
},
function(){
const lemur_16bit = (() => {
  // しま尾のワオキツネザル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    G: "#ffbf2f", F: "#fff2ce", V: "#154336", N: "#237942",
    U: "#4db349"
  };

  const tail = { x: 1, y: 0, rows: [
    "................KKKKKKKK....",
    "...............KKKKKKKKKK...",
    "..............KKKDDDDDDKKK..",
    ".............KKKDDDKKKDDKKK.",
    "...........KKKKKDKKKKKKKKKK.",
    ".........KKKKKDCCKKKKKKKKKKK",
    ".......KKKKKDCWCCCKKKKKKKDKK",
    "......KKKKDCWWWWCCKKKKKKDKKK",
    ".....KKKDKKWWWWWCCCKKKKKDKK.",
    ".....KKDKKKKWWWWWCCKKKKKKKK.",
    "....KKKDKKKKKWWWWCCCKKDDKK..",
    "....KKDCKKKKKWWWWWCCDDDKKK..",
    "...KKKCWCKKKKKWWCCDDDKKKK...",
    "...KKDWWWCKKKKCCDDDKKKKK....",
    "..KKKWWWWCCCKKDDKKKKKK......",
    "..KKWWWWWWCCCKKKKKKK........",
    ".KKKKWWWCCCCCCKKK...........",
    ".KKDKKCCCCCCCKKK............",
    ".KKDKKKCCCCCCKK.............",
    ".KKDKKKKKCCCKKK.............",
    ".KKDKKKKKKCDKK..............",
    ".KKDKKKKKKKKKK..............",
    ".KKKKKKKKKDKK...............",
    "KKKWWWWCCCDKK...............",
    "KKDWWWWCCCDKK...............",
    "KKDWWWWCCCDKK...............",
    "KKDWWWWCCCDKK...............",
    "KKDWWWWCCCDKK...............",
    "KKDDDDDDDDDKK...............",
    "KKDBDDDDDDDKKK..............",
    "KKDDBDDDDDCCKKK.............",
    "KKDDDBDDCCCCCKKK............",
    "KKKDDDCCCCCCCCKKK...........",
    ".KKDCCCCCCCCCCDKKKK.........",
    ".KKKDCCCCCCCCCCDKKKKKKK.....",
    "..KKDCCCCCCCCCDDDDKKKKKKKK..",
    "..KKKDCCCCCCDDDDDCCDDDKKKKK.",
    "...KKDCCCCDDDDDDCCCCCCDDDKK.",
    "...KKKDCDDDDDDDDCCCCCCDDDKK.",
    "....KKDDDDDDDDDCCCCCCDDDDKK.",
    "....KKKDDDDDDDDCCCCCCDDDDKK.",
    ".....KKKKDDDDDCCCCCCCDDDDKK.",
    "......KKKKDDDDCCCCCCDDDDDKK.",
    "........KKKKDCCCCCCCDDDDDKK.",
    ".........KKKKKDDDDDDDDDDDKK.",
    "...........KKKKKKKKKKKKKKKK.",
    ".............KKKKKKKKKKKKK.."
  ] };

  const body = { x: 12, y: 18, rows: [
    "...........KKKKKKK.....................",
    ".........KKKKKKKKKKK...................",
    ".......KKKKKBBBBBKKKK..................",
    "......KKKKSSSSSSSBBKKK.................",
    ".....KKKSSSSSSSSSSSBKKK................",
    ".....KKSSAAAAASSSSSSBKKK....KKKKKKKK...",
    "....KKKSAAAAAAASCCCSBBKK...KKKKKKKKKK..",
    "....KKSAAAAAAAACCCCCSBKKK..KKVNNNNNKKK.",
    "...KKKSAAAAAAACCCCCCCBBKKKKKKUUUUUUUKKK",
    "...KKSAAAAAAACCCCCCCCCBKKKKKVUUUUUUUVKK",
    "...KKSAAAAAAACCCCCCCCCBDKEEEVUUUUUUUKKK",
    "...KKSAAAAAACCCCCCCCCCCRPPPVVVEVVVKKKK.",
    "..KKKSSAAAAACCCCCCCCCCRPPPPVVRREKKKKK..",
    "..KKDSSAAABAABCCCCCCCCPPFFPVVRREEKK....",
    "..KKDSSSSSBAAAACCCCCCRRPFFPPRRRREKKK...",
    "..KKDSSSSSBBAAAABCCCCRRRPPPRRRRREMKK...",
    ".KKKSSSSSSBBBBAAABCCBBBDDRRRRRRREMKK...",
    ".KKSSSSSSSSBBBBAAABBBBBBBDRRRRREEMKK...",
    "KKKSSSSSSSSSBBBBABBBBBBSSSSRRRREMKKK...",
    "KKSSSSSSSSSSSSBBBBBBBBBBBBDKRREMMKK....",
    "KKSSSSSSSSSSSSSBBBBBBBBBBBDKEEMMDKK....",
    "KKSSSSSSSSSSSSSBBKBBBBBBBDKKMMMDDKK....",
    "KKDSSSSSSSSSSSBBDBKKBBBDDKKMMDDDDKK....",
    "KKDSSSSSSSSSSSBBDCCKKKKKKKKKKKKKKKK....",
    "KKDBSSSSSSSSSBBBDCCCBKKKKKKKKKKKKK.....",
    "KKKDBSSSSSSSBBBDCCCCCCKKKKKKK..........",
    ".KKDDBSSSSSBBBDDCCCCCDDDDDDKKK.........",
    ".KKKDDBBBDDDDDDDDDCCDDDDDDDDKKK........",
    "..KKKDDBDBBBBBBBBDDDKDDDDDDDKKK........",
    "...KKKDKDBBBBBBBBDDKKKDDDDDKKKK........",
    "....KKKKKDDDDDDDDDKKKKKKKKKKKK.........",
    ".....KKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".......KKKKKKKKKKKKK.KKKKKKK...........",
    "........KKKKKKKKKKK...................."
  ] };

  const head = { x: 13, y: 4, rows: [
    "................KKKKKKK.............",
    ".............KKKSSSSSSSKKK..........",
    "............KSSAAAAAAASSSSK.KKK.....",
    "..........KKAAAAAAAAAAAAASSKBBBKK...",
    ".....KKKKKSAAAAAAAAAAAAAAASSSAAABK..",
    "...KKBBBBBAAAAAAAAAAAAAAAAASSBCABBK.",
    "..KACCCAAAAAAAAAAAWWWWWAAAAASSDAABK.",
    ".KACCCCCAAAAAAWWWWWWWWWWWWWDDDSDABDK",
    ".KCCCCDBAAAAAWWDDDWWWWWWWDDDDDDDDBDK",
    "KAACCDDAAAAWWDDDDDDDWWWWDDDDGGGDDBDK",
    "KAAADDDAAAWWDDDDGGGDDWWWDDDGKKKGDDK.",
    "KAADDDBAAWWDDDDGKKKGDDWWDDDKKWWKDDK.",
    "KDADDDBAAWWDDDGKKWWKGDWDDDGKKWWKGDK.",
    ".KADDDBAAWDDDGGKKWWKGGDDDDGKKKKKGDK.",
    ".KDADDBSWWDDDGGKKKKKGGDDDDGKHHHKGDK.",
    "..KDDDBSWWDDDGGKHHHKGGDCCCDGKKKGDK..",
    "...KDDDBWWWDDDGGKKKGCCCCKKKCCGGGDK..",
    "....KKDBSWWDDDDGGGGCCCCKKKKKCCGDDK..",
    "......KBBWWWDDDDGGCCCCKKKKKKKCCDK...",
    ".......KBWWWWDDDDDCCCCCKKKKKCCCWK...",
    "........KBWWWWWDDDCCCCCCKKKCCCCK....",
    "........KBBWWWWWWWWCCCCCDDCCCCK.....",
    ".........KKBBWWWWWWWCCCCCCCCCK......",
    "...........KBBWWWWWWWWWCCCWKK.......",
    "............KKBBBBWWWWWBBKK.........",
    "..............KKKBBBBBKKK...........",
    ".................KKKKK.............."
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
    const t = frame % 48;
    const a = t * Math.PI / 24;
    bend(tail, (j, y) => 5 * Math.sin(a + y / 15) * (44 - y) / 44);
    paint(body);
    const look = Math.max(0, Math.sin(a));
    tilt(head, 29, 26, .29 * look, 0, Math.round(3 * look));
    return canvas;
  };
})();
return lemur_16bit;
},
function(){
const magiclamp_16bit = (() => {
  // 願いのランプ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", Q: "#0b5263",
    X: "#3bd7bf", z: "#9cffe7", f: "#49266a", g: "#7241b1",
    h: "#9c6cfa", i: "#cbb7ff", u: "#ffcedc"
  };

  const lamp = { x: -1, y: 12, rows: [
    "........................KKK.............................",
    ".......................KRRRK............................",
    "......................KPPPRRK...........................",
    ".....................KPPPPPRRK..........................",
    "....................KMRPPPRRRMK.........................",
    "....................KMRRRRRRRMK..................KKKKK..",
    "...................KKMMRRRRRMMKK................KHOOOHK.",
    "..................KGHHMMRRRMMHHOK..............KHYYYYYHK",
    ".................KGYYHHMMMMMHHGOOK.............KHHOOOHHK",
    "................KGGYYFFHMMMHGGGGOOK..........KKHHHHHHHK.",
    ".........KKKKK.KHGGYYYYYYYYYGGGGOOHK........KHHHOOOOHHK.",
    "......KKKGGGGGKGHGGGGGGGGGGGGGGGOOHGK......KHHOOOOOHHK..",
    ".....KHGGGGGGGGGHHFFFFFFFFFFGGGOOHHGGKK..KKHHOOGGOOHK...",
    "....KGGGGYYOOOOGGHHGGGGGGGGGGGOOHHGGOOOKKHHOOGGGOOHK....",
    "...KOGGOYYYHHHOOOOHHHHOOOOOOOHHHHOOOOHHHHHOGGGGOOHHK....",
    "..KOGGYYYYKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHGGGGGGOOHHK.....",
    ".KHOGYYYYK.KGGYHHHHHHHHHHHHHHHHHHHHHOOOGGGGGGOOHHK......",
    ".KOGYYYKK.KGGGYYYFFFFHHHHHHHHHGGGGGGOOOOGGGGOOHHK.......",
    "KHOGYYK..KGGGYYYYFFFFFFFYYYYYYGGGGGGGOOOGGGOOOHHK.......",
    "KHOGGK...KGGGGYYYYYYYYYYYYYYYGGGGGGGGOOOOGOOOHHK........",
    "KHOOGGK..KGGGGYYYYYYYYYYYOOOYGGGGGGGGOOOOOOOHHHK........",
    "KHOOGGK.KHGGGGGGYYYYYYGGGGGGGOGGGGGGGOOOOHOHHHK.........",
    "KHHOOGGKKHGGJJJGGGGGGGGYYXXXGOOGGGGGGOOJJJHHHK..........",
    ".KHOOGGGGHOGJJJJJGGGGGGYzzzXXGOGGGGGJJJJJJHHHK..........",
    ".KHHOOOGGGHOGGJJJJJJGGGQzzzXXQOHGJJJJJJJHHHHK...........",
    "..KHHOOOOGHOOGGGJJJJJGGQzzzXXQOHJJJJJOOOHHKK............",
    "...KHHHOOOOHOOGGGGGJJHGQQXXXQQOHJJOOOOOHKK..............",
    "....KHHHHOOHHOOOOGGGGGGGQQQQQOHOOOOOOOHHK...............",
    ".....KHHHHHHHHHOOOOOOOHHHQQQHHHOOOOOHHHK................",
    "......KKKHHHHHHHHOOOOOOHHHHHHHOOOOHHHKK.................",
    ".........KKKKKKHHHHHHOOOOHHHOOHHHHHHK...................",
    "...............KKKHHHHHHHHHHHHHHHKKK....................",
    "................KOOOJJHHHHHHHJJJOOOK....................",
    "...............KOYYYYYYYYYYYYYYYYYYOK...................",
    "..............KHOGGGGGGGGGGGGGGGGGOOHK..................",
    "...............KHOOOOOOOOOOOOOOOOOOHK...................",
    "................KHHHHHHHHHHHHHHHHHHK....................",
    ".................KKKKKKKKKKKKKKKKKK....................."
  ] };

  const curl = { x: 30, y: -3, rows: [
    ".....fffffff.............",
    "....fgghhhggf............",
    "..ffghhhhhhhgf...........",
    ".fghhhiiiiiiihf..........",
    "fgghhiiiiiiiihgf.........",
    "fgghhiigggghhhhgf........",
    "fghhiiigfgghhhhf.........",
    "fghhiiggggghhgf..........",
    "fghhiihggggggffff........",
    "fgghhhhhhggggggggff......",
    ".fgghhhhhhhiiihhhggf.....",
    "..fggghhhhhhhhiiiihgff...",
    "...ffgghhhhgggghhhhhggf..",
    ".....fggggfffffgghhhhhgf.",
    "......ffff.....ffggghhhf.",
    ".................ffgghhgf",
    "...................fghggf",
    "...................fhhggf",
    "..................fghggf.",
    "..................fghgf..",
    "..................fgff...",
    "...................f....."
  ] };

  const puff = { x: 22, y: -1, rows: [
    "...fffff...",
    "..fiiiiif..",
    ".fiuuuiiif.",
    "fguuuuuiigf",
    "fgiuuuiiigf",
    "fggiiiiiggf",
    ".fgggggggf.",
    "..ffgggff..",
    "....fff...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 13, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(lamp);
    const a = t * Math.PI / 30;
    bend(curl, (j, y) => (17 - y) * .17 * Math.sin(a + j * .15));
    for (let i = 0; i < 2; i++) {
      const k = (t + i * 15) % 30;
      if (k < 22) paint(puff, -Math.round(k / 2), 2 - Math.round(k * .22));
      else shine(27 - Math.round(k / 2), -3, k < 26 ? 2 : 1, "i");
    }
    if (t > 23 && t < 36) shine(15, 29, 1 + Math.round(2 * Math.sin((t - 24) * Math.PI / 12)));
    return canvas;
  };
})();
return magiclamp_16bit;
},
function(){
const mochi_16bit = (() => {
  // のびる焼き餅　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", I: "#ffdf9e", F: "#fff2ce",
    Q: "#0b5263"
  };

  const cake = { x: -1, y: 21, rows: [
    "...............KKKKKKKKKKKKKKK.......................",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "......KKKKKKKKKKBBBBBBBBBBBBBKKKKKKKKKKKKKKKK........",
    ".....KKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKK......",
    "....KKKBBBBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBBBKKKKK....",
    "....KKBBBBFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFBBBKKKK...",
    "...KKKBBBFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFBBBBKKK..",
    "..KKKBBBFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWOOOBBBBKK..",
    ".KKKBBBFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWOOOOOBBBKKK.",
    ".KKBBBFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWOOOOOOOBBBKK.",
    "KKKBBFFWWJJJWWWWWWWWWWWWWWWWWWWWWWWWWWWWOOOHHHOFBBKKK",
    "KKBBBFFJJJJJJJWWWWWWWWWWWWWWWWWWWWWWWWWWOOHHHHHFBBBKK",
    "KKBBCFTTTJJJTTTWWWWWWWWWWWWWWWWWWWWWWWWWWOOHHHFFBBBKK",
    "KKBCCFFTTTTTTTWWWWWWWWWWWWWWWWWWWWWWWWWWWWOOOFFFCBBKK",
    "KKBCCFFFFTTTWWKKKKKKKKKKKKKKKKKKKKKKKKWWWFFFFFFFCBBKK",
    "KKBCCCTTFFFFWWKDQQQQQQQQQQQQDDDDDDDDDKWWFFFFFFFCCBKKK",
    "KKBCCCTTFFFFFFKDQQQBBQQQQQQDDDDDDDDDDKFFFFFFFFCCCBKK.",
    "KKBCCCTTFFFFFFKDQQQBBQQQDQQDDDDDDDDDDKFFFFFFFCCCCBKK.",
    "KKBCCCCCCFFFFFKKQQBBBQQQDQDDDDDDDDDDDKFFFFOOOOOCCBKK.",
    "KKBBCCCCCCFFFFKKQQBBQQQDQDDDDDDDKKKDDKFFFFOOOOOCBBKK.",
    "KKBBBCCCCCCCCCCKDBBBQQQDQDDDDDDDKKKDDKKCCCCCCCCBBKKK.",
    "KKBBBBCCCCCCCCCKDBBQQQQQDDDDDDDDDDDDDKKCCCCCCCBBBKK..",
    "KKKBBBBCCCCCCCCKDBBQQQQDDDDDDDDDDDDDDKKCCCCCCBBBBKK..",
    ".KKKKBBBCCCCCCCKKQQQQQQDDDDDDDDDDDDDDKKCCCCCBBBBKKK..",
    "..KKKKBBBBBBBBBKKQQQQQDDDDDDDDDDDDDDDKKBBBBBBBKKKK...",
    "....KKKKBBBBBBBKKDDDDDDDDDDKKKKKKKKKKKKBBBBBKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "........................KKKKKKKKKKKKK................"
  ] };

  const bubble = { x: 7, y: 7, rows: [
    "..............KKKKKKKK...............",
    "..........KKKKWWWWWFFCKKK............",
    "........KKWWWWWIOOOTTTWFFKKK.........",
    ".......KWWWIIIOOOOOOOTTTTFFFK........",
    "......KWWWIIITTTOOOTTTTTTTFFFKK......",
    ".....KWWWIIIIITTTTTTTTTTTIWFFFCK.....",
    "....KWWWWWIIIIIIITTTTTIIIWWWFFFCK....",
    "...KWWWWWWTTTIIIIIIIIIIIWWWWWFFFCK...",
    "..KCWWWWWWTTTWWIIIIIWWWWWWWTTTFFFCK..",
    "..KWWWWWWWWWWWWWWWWWWWWWWWTTTTTFFFK..",
    ".KCWWWWWWWWWWWWWWWWWWWWWWWWTTTFFFFCK.",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWIIIFFCK.",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWIIIFFFK.",
    "KCWWWWFWWWWWWWWWWWWWWWWWWWWWWWWFFFFCK",
    "KCWWWFFFWWWWWWWWWWWWWWWWWWWWWWWFFFFCK",
    "KCWWWFFFWWWWWWWWWWWWWWWWWWWWWWWFFFFCK",
    "KCFWFFFFFWWWWWWWWWWWWWWWWWWWWWFFFFFCK",
    "KCCWFFFFFWWWWWWWWWWWWWWWWWWWWWFFFFCCK",
    "KBCFFFFFFWWWWWWWWWWWWWWWWWWWWFFFFFCBK",
    ".KCFWFFFWWWWWWWWWWWWWWWWWWWWWFFFFFCK.",
    ".KCCFFFFWWWWWWWWWWWWWWWWWWWWFFFFFCCK.",
    ".KBCCFFWWWWWWWWWWWWWWWWWWWWFFFFFCCBK.",
    "..KCCCFWWWWWWWWWWWWWWWWWWWFFFFFCCCK..",
    "..KBCCCFWWWWWWWWWWWWWWWWWFFFFFCCCBK..",
    "...KBCCCFFWWWWWWWWWWWWWFFFFFFCCCBK...",
    "....KBCCCFFFFFWWWWWFFFFFFFFFCCCBK....",
    ".....KBBCCCCFFFFFFFFFFFFFCCCCBBK.....",
    "......KKBCCCCCCCFFFFFCCCCCCCBKK......",
    "........KBBBCCCCCCCCCCCCCBBBK........",
    ".........KKKBBBCCCCCCCBBBKKK.........",
    "............KKKBBBBBBBKKK............",
    "...............KKKKKKK..............."
  ] };

  const steam = { x: 16, y: 0, rows: [
    "..CCS.",
    ".CCCS.",
    ".CCS..",
    "CCCS..",
    "CCWS..",
    ".WWS..",
    ".WWWS.",
    "..WWS.",
    "..WWWS",
    "..CWWS",
    "..CCS.",
    ".CCCS.",
    "CCCS..",
    "CCSS..",
    ".SS..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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
    const k = (t + 32) % 60;
    const inflate = (1 - Math.cos(Math.min(1, k / 35) * Math.PI)) / 2;
    const settle = Math.max(0, Math.min(1, (k - 35) / 9));
    const h = Math.round(10 + 20 * inflate - 9 * settle - Math.max(0, k - 49));
    paint(cake);
    for (let j = 0; j < h; j++) {
      const row = bubble.rows[Math.floor(j * bubble.rows.length / h)];
      for (let i = 0; i < row.length; i++) dot(bubble.x + i, 35 - h + j, row[i]);
    }
    if (k > 37 && k < 56) {
      const lift = k - 38;
      bend(steam, j => 16 + Math.sin((j + t) / 3), 8 - Math.round(lift * .65));
      if (lift > 4) paint(steam, -2, 12 - Math.round(lift * .6));
    }
    return canvas;
  };
})();
return mochi_16bit;
},
function(){
const greenhouse_16bit = (() => {
  // ガラスの温室　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", H: "#733828", J: "#aa5128",
    O: "#ca7026", F: "#fff2ce", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", Q: "#0b5263", Z: "#10959a",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", p: "#ff90b5"
  };

  const glass = { x: -1, y: 1, rows: [
    "...............KKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".............KKKQQQQQQQQQQQQQQQQQQQQQQQQQKKK...........",
    "............KKKQnnnnnnnnnnnnnnnnnnnnnnnnnQKK...........",
    "............KKQnnndddddddddddddddddddddnnnKKK..........",
    "...........KKKnncnndddddddddddddddddddddnnQKKK.........",
    "..........KKKnncccnndddddddddddddddddddddnnQKKK........",
    ".........KKKQncccccnddddddWWdddddddddddddnnnQKK........",
    "........KKKQnncccccnnddddWWWddddddddddddddnnQKKK.......",
    ".......KKKQnncccccccnndddWWddddddCCddddddddnnQKKK......",
    ".......KKQnncccccccccnndWWWdddddCCCdddddddddnnQKK......",
    "......KKKnncccccccccccnWWWddddddCCdddddddddddnnKKK.....",
    ".....KKKnnnccccccccccccWWddddddCCCdddddddddddnnQKKK....",
    "....KKKnnncccccccccccccnndddddCCCdddddddddddddnnQKK....",
    "...KKKnnncccccccccccccccnndddCCCdddddddddddddddnnKKK...",
    "..KKKQnncccccccccccccccccnnddCCdddddddddddddddddnQKKK..",
    "..KKQnnnccccccccccccccccccndCCCdddddddddddddddddnnQKKK.",
    ".KKKnnncccccccccccccccccccnnCCdddddddddddddddddddnnQKK.",
    "KKKnnncccccccccccccccccccccnndddddddddddddddddddddnQKKK",
    "KKQnnnnnnnnnnnnnncccccccccccnnnnnnnnnnnnnnnnnnnnnnnnQKK",
    "KKQnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnQKK",
    "KKQnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnQKK",
    "KKQnZnnnnnnnnnnnnnnnnnnnnnnddddddddddddddddddddddZZnQKK",
    "KKQnZnnnnnnnWWnnnnnnCCnnnnnddddddddddCCddddddddddZZnQKK",
    "KKQnZnnnnnnWWWnnnnnCCCnnnnndddddddddCCCddddddddddZZnQKK",
    "KKQnZnnnnnWWWnnnnnCCCnnnnnnddddddddCCCdddddddddddZZnQKK",
    "KKQnZnnnnWWWnnnnnCCCnnnnnnndddddddCCCddddddddddddZZnQKK",
    "KKQnZnnnWWWnnnnnCCCnnnnnnnnddddddCCCdddddddddddddZZnQKK",
    "KKQnZnnnWWnnnnnCCCnnnnnnnnndddddCCCddddddddddddddZZnQKK",
    "KKQnZnnnnnnnnnnCCnnnnnnnnnndddddCCdddddddddddddddZZnQKK",
    "KKQnZnnnnnnnnnnnnnnnnnnnnnnddddddddddddddddddddddZZnQKK",
    "KKQnZnnnnnnnnnnnnnnnnnnnnnnddddddddddddddddddddddZZnQKK",
    "KKQnZnnnnnnnnnnnnnnnnnnnnnnddddddddddddddddddddddZZnQKK",
    "KKQnZnnnnnnnnnnnnnnnnnnnnnnddddddddddddddddddddddZZnQKK",
    "KKQnZddddddddddddddddddddddddddddddddddddddddddddZZnQKK",
    "KKQnZddddddddddddddddddddddddddddddddddddddddddddZZnQKK",
    "KKQnZddddddddddddddddddddddddddddddddddddddddddddZZnQKK",
    "KKQnZddddddddddddddddddddddddddddddddddddddddddddZZnQKK",
    "KKQnZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZnQKK",
    "KKQnZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZnQKK",
    "KKQnZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZnQKK",
    "KKQnZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZnQKK",
    "KKQnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnQKK",
    "KKQnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnQKK",
    "KKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKK",
    "KKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const plants = { x: 3, y: 21, rows: [
    "................................KKK............",
    "...............................KUUUK...........",
    "..............................KLLLUUK..........",
    ".............................KLLLLLUUK.........",
    ".......KKK..................KVULLLUUUVK........",
    "......KUUUK................KKVUUUUUUUVK.KKK....",
    "....KKLLLUUK..............KUUVVUUUUUVVKKpppK...",
    "...KUVLLLUUVK............KUUUUVVUUUVVKKpppppK..",
    "..KUUVLLLUUVK...........KVUUUUUVVVVVKKMpppppMK.",
    ".KUUUVVUUUVVK...........KVUUUUUUVVVK.KMpppppMK.",
    "KVUUUUVVVVVK............KVVUUUUNNNNNKKMMpppMMK.",
    "KVUUUUUVVVK..............KVVVVUUUUUUUKKMMMMMK..",
    "KVVUUUUUVVK...............KKVVUUUUUUUVLLMMMUUK.",
    ".KVVUUUVVK..................KKUUUUUUUVULLLUUUVK",
    "..KVVVVVK....................KKVVVVKKVUUUUUUUVK",
    "...KVVVKK...................KJJVVJK.KVVUUUUUVVK",
    "..KHJVVJHK.................KJOOVVJJK.KVVUUUVVK.",
    ".KHJOVVJJHK...............KHOOOVVOJHK.KVVVVVK..",
    ".KHOOVVOJHK...............KHOOOOOOJHK.KHVVVHK..",
    ".KHOOOOOJHK...............KHOOOOOOJHKKHJOOJJHK.",
    ".KHOOOOOJHK...............KHOOOOOOJHKKHOOOOJHK.",
    ".KHJOOOJJHK...............KHJOOOOJJHKKHJOOJJHK.",
    ".KHHJJJJHHK................KHJJJJJHK.KHHJJJHHK.",
    "..KHHHHHHK..................KHHHHHK...KHHHHHK..",
    "...KKKKKK....................KKKKK.....KKKKK..."
  ] };

  const bars = { x: -1, y: 0, rows: [
    "...............QQQQQQQQQQQQQQQQQQQQQQQQQQQ............",
    "..............QWWWWWWWWWWWWWWWWWWWWWWWWWWWQ...........",
    "..............QWWWWWWWWWWWWWWWWWWWWWWWWWWWQ...........",
    ".............QCAAAAAAAAAAAAAAAAAAAAAAAAAAAQ...........",
    "............QCCAAAAAAAAAAAAAAAAAAAAAAAAAAAQ...........",
    "............QCCCWWWWQQQQQQQQQCCQQQQQQQQQQQ............",
    "...........QCCCCQWWWWQ......QCCCQ.....................",
    "..........QCCCCCQWWWWWQ......QCCCQ....................",
    ".........QCCCCCQ.QWWWWWQ......QCCCQ...................",
    "........QCCCCCQ...QWWWWQ.......QCCQ...................",
    ".......QCCCCCQ.....QWWWWQ......QCCCQ..................",
    ".......QCCCCQ......QWWWWWQ......QCCCQ.................",
    "......QCCCCQ........QWWWWWQ......QCCCQ................",
    ".....QCCCCCQ.........QWWWWQ.......QCCQ................",
    "....QCCCCCQ...........QWWWWQ......QCCCQ...............",
    "...QCCCCCQ............QWWWWWQ......QCCCQ..............",
    "..QCCCCCQ..............QWWWWWQ......QCCCQ.............",
    "..QCCCCQ................QWWWWQ.......QCCQ.............",
    ".QCCCCQQQQQQQQQQQQQQQQQQQQWWWWQQQQQQQQCCCQQQQQQQQQQQQ.",
    "QCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCWWWWWWWWWWWQ",
    "QCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWWWWWWWWWWWQ",
    "QCCCCSSSSSSSSSSSSSSSSSSSSSSCWWWSSSSSSSSCCCSSSSSSSSCCCQ",
    "QSCCCSSSSSSSSSSSSSSSSSSSSSSCCCSSSSSSSSSCCCSSSSSSSSCCCQ",
    ".QCCCQQQQQQQQQQQQQQQQQQQQQQCCCQQQQQQQQQCCCQQQQQQQQCCCQ",
    ".QCCCQ.........QQQQQQQQQQ.QCCCQ.......QCCCQ......QCCCQ",
    ".QCCCQ........QSCCCCCCCCSQQCCCQ.......QCCCQ......QCCCQ",
    ".QCCCQ.......QSCWWWWWWWCCSQCCCQ.......QCCCQ......QCCCQ",
    ".QCCCQ.......QSWWWWWWWWWCSQCCCQ.......QCCCQ......QCCCQ",
    ".QCCCQ.......QSWZZZZZZZZCSQCCCQ.......QCCCQ......QCCCQ",
    ".QCCCQ.......QSWZddddddZCSQCCCQ.......QCCCQ......QCCCQ",
    ".QCCCQ.......QSWZddddddZCSQCCCQ.......QCCCQ......QCCCQ",
    ".QCCCQ.......QSWZddddddZCSQCCCQ.......QCCCQ......QCCCQ",
    ".QCCCQ.......QSWZddddddZCSQCCCQ.......QCCCQ......QCCCQ",
    ".QCCCQ.......QSWZddddddZCSQCCCQ.......QCCCQ......QCCCQ",
    ".QCCCQ.......QSWZddddddZCSQCCCQ.......QCCCQ......QCCCQ",
    ".QCCCQ.......QSWZddddddZCSQCCCQ.......QCCCQ......QCCCQ",
    ".QCCCQ.......QSWZddddFFZCSQCCCQ.......QCCCQ......QCCCQ",
    ".QCCCQ.......QSWZddddFFZCSQCCCQ.......QCCCQ......QCCCQ",
    ".QCCCQ.......QSWZddddFFZCSQCCCQ.......QCCCQ......QCCCQ",
    ".QCCCQ.......QSWZddddddZCSQCCCQ.......QCCCQ......QCCCQ",
    ".QCCCQ.......QSWZddddddZCSQCCCQ.......QCCCQ......QCCCQ",
    ".QCCCQ.......QSWZddddddZCSQCCCQ.......QCCCQ......QCCCQ",
    ".QCCCQQQQQQQQQSWZZZZZZZZCSQCCCQQQQQQQQQCCCQQQQQQQQCCCQ",
    "QCCWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCQ",
    "QCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCQ",
    "QCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCQ",
    "QSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSQ",
    "QSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSQ",
    ".QQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ."
  ] };

  const vent = { x: 28, y: 3, rows: [
    ".KKKKKKKKKKK...........",
    "KCCCCCCCCCCCK..........",
    ".KCCCCCCCCCCCK.........",
    "..KCddddddddCCK........",
    "..KCCddddddddCK........",
    "...KCCdddddCCdCK.......",
    "....KCddddCCCdCCK......",
    ".....KCdddCCdddCCK.....",
    ".....KCCdCCCddddCK.....",
    "......KCCCCddddddCK....",
    ".......KCddddddddCCK...",
    "........KCddddddddCCK..",
    "........KCCddddddddCK..",
    ".........KCCWWWWWWWWWK.",
    "..........KCCCCCCCCCCCK",
    "...........KKKKKKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 11, 1, 1);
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
    const t = frame % 48;
    const open = (1 - Math.cos(t * Math.PI / 24)) / 2;
    paint(glass);
    bend(plants, (j, y) => Math.max(0, 37 - y) * .14 * open * Math.sin(t * Math.PI / 6));
    paint(bars);
    tilt(vent, 33, 4, -.68 * open);
    return canvas;
  };
})();
return greenhouse_16bit;
},
function(){
const peacock_16bit = (() => {
  // 扇羽のクジャク　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", C: "#daeaff", W: "#fffefd",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", Q: "#0b5263",
    Z: "#10959a", X: "#3bd7bf", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff"
  };

  const plume = { x: 18, y: 0, rows: [
    "........K........",
    "......KKVKK......",
    ".....KVVVVVK.....",
    "....KVVVUVVVK....",
    "...KVVVGGGVVVK...",
    "...KVVYYYGGVVK...",
    "..KVVYYYYYGGVVK..",
    "..KVQYYbbbGGQVK..",
    ".KVVYYbbbbbGGVVK.",
    ".KVQYYbdddbGGQVK.",
    "KVVQYbbdddbbGQVVK",
    "KVVQGbaaaaabGQVVK",
    "KVVQGbaaaaabGQVVK",
    ".KVQQGaaaaaGQQVVK",
    ".KVNQGbaaabGQNVK.",
    ".KVVQQGbabGQQNVK.",
    ".KVVNQQGGGQQNVVK.",
    ".KVXNNQQQQQNNXVK.",
    "..KVXNUQQQUNXVK..",
    "..KVXNULLLUNXVK..",
    "..KVNXULLLUXNVK..",
    "..KVNXULLLNXNVK..",
    "..KVVNXLLLXNNVK..",
    "...KVNNLLLNNNK...",
    "...KVNNLLLNNVK...",
    "...KVNNLLLNNVK...",
    "...KVNNULLNNVK...",
    "...KVVNULUNNVK...",
    "...KVVNULUNNVK...",
    "....KVNNLNNVK....",
    "....KVNNLNNVK....",
    "....KVNNLNNVK....",
    "....KVNNLNNVK....",
    "....KVVNLNVVK....",
    "....KVVNLNVVK....",
    ".....KVNLNVK.....",
    ".....KVNLNVK.....",
    ".....KVNLNVK.....",
    ".....KVVNVVK.....",
    ".....KVVNVVK.....",
    ".....KVVNVVK.....",
    "......KVVVK......",
    "......KVVVK......",
    "......KVVVK......",
    ".......KKK......."
  ] };

  const bird = { x: 10, y: 8, rows: [
    ".....................K................",
    "....................KXK...............",
    "................K..KXXXK..K...........",
    "...............KXKKXXXXXKKXK..........",
    "..............KXXXKKXXXKKXXXK.........",
    ".............KXXXXXKKXKKXXXXXK........",
    "..............KXXXK.KQK.KXXXK.........",
    "...............KXQK.KQKKKQXK..........",
    "................KKQKbbbbbKK...........",
    ".................KcccccccbbK..........",
    "................KcccccccCCCbK.........",
    "...............KcccccccCCKKKbK........",
    "..............KcccccccCCKKWWKbK.......",
    "..............KccccccCCCKKWWKCK.......",
    ".............KcccccccCCCKKKKKCaK......",
    ".............KaccccccCCCKBBBKCYKKK....",
    ".............KacccccccCCCKKKCYYYYYKK..",
    "..............KacccccccCCCCCbYYYYYYYK.",
    "..............KaaccWWWWWWCCbaOOOOOOOOK",
    "...............KaacWWWWWWbbaaOOOOKKKK.",
    "...............KaaaabbbbbaaaKKKKK.....",
    "...............KaaaaaaaaaaaK..........",
    "..........KKKKKKaaccaaaaaKK...........",
    ".......KKKXXXXXXaaccXXcaaaK...........",
    "......KXXXXXXXXaaaccXXcaaaaK..........",
    ".....KXNNNNNNNaaaaccXXccaaaaK.........",
    "...KKUUUUUUUUUNNaaccXXcccaaaaK........",
    "..KUUUUUUUUUUUUUNNccXXcccaaaaaK.......",
    ".KUUUUUUUUULLUUUUNNcXXccccaaaaK.......",
    ".KUUUUUUULLLLUUUUNNcXXcccccaaK........",
    "KVUUUUUULLLLUUUZZNNVcccccccaaK........",
    "KVUUUULLLLUUUUZZZNNVcccccccaaK........",
    "KVUUULLLLUUUUZZZUNNVcccccccaaK........",
    ".KVUULLUUUUUZZZUNNVcccccccaaK.........",
    ".KVVVUUUUUUZZZNNVVVaccccccaaK.........",
    "..KVVVVNNNZZZNVVVVaaccccccaK..........",
    "...KKVVVVVZZVVVVaaaaacccaaK...........",
    ".....KQQVVVVVZZaaaaaaaaaaK............",
    "......KKKQQQQQQQaaaaaaaaK.............",
    ".........KKKQQQQQQQKKKOOK.............",
    "............KKOOKKK..KOOK.............",
    ".............KOOKKKK.KOOKKKK..........",
    ".............KGGGGGGKKGGGGGGK.........",
    ".............KGGGGGGKKGGGGGGK.........",
    ".............KOOKKKK.KOOKKKK..........",
    "..............KK......KK.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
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
    const t = frame % 60;
    const k = (t + 29) % 60;
    const spread = Math.min(1, k / 19, (60 - k) / 17);
    for (const i of [-3, 3, -2, 2, -1, 1, 0]) {
      const angle = i * (.045 + .245 * spread);
      const dx = -Math.round(i * spread);
      const dy = Math.round(i * i * .55);
      tilt(plume, 26, 43, angle, dx, dy);
      const lit = k - (i + 3) * 3 - 19;
      if (lit >= 0 && lit < 7) {
        const x = 26 + Math.round(34 * Math.sin(angle)) + dx;
        const y = 43 - Math.round(34 * Math.cos(angle)) + dy;
        shine(x, y, lit < 2 || lit > 4 ? 1 : 3, "Y");
        dot(x, y, "W");
      }
    }
    paint(bird);
    return canvas;
  };
})();
return peacock_16bit;
},
function(){
const mortar_16bit = (() => {
  // 薬草のすり鉢　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", I: "#ffdf9e", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55"
  };

  const back = { x: -1, y: 4, rows: [
    ".............KKK...................................",
    "............KKKKK..................................",
    "............KKNKKK.................................",
    "...........KKKNNKKK................................",
    "...........KKNNNNKKK...............................",
    "...........KKNNLNNKKK..............................",
    "..KKKKK...KKKNNLLNNKKK.............................",
    ".KKKKKKKKKKKNNNNLNNNKKK............................",
    ".KKVVVKKKKKKNNNNLLNNNKKK...........................",
    ".KKVVVVVVVVNNNNNLLNNNNKK...........................",
    ".KKKUUVVVVVNNNNNLLLNNNKK...........................",
    "..KKUULUUVVVNNNNNLLNNNKK...........................",
    "..KKVUULUUUUNNNNNLLNNNKKKKKKKKKK...................",
    "..KKKUUULUUUUNNNNLLNNNKKKKKKKKKKKKKKKKK............",
    "...KKVUUULUUUNNNNLLNNNWWWWWWWWWKKKKKKKKKKK.........",
    "...KKKUUUULUUUNNNNLNNNWWWWWWWWWWWWWWWWKKKKKKK......",
    "....KKVUUUULLUNNNNLNNNSSSSSSSSSWWWWWWWWWWKKKKKK....",
    "...KKKVUUUUUULUNNNLNNNSSSSSSSSSSSSSSSSWWWWWWKKKK...",
    "..KKKWWVVUUUUULNNNNNNNBBBBBBBBBSSSSSSSSSSSWWWWKKK..",
    ".KKKWWWVVVVUUUULNNNNNUUUUUUUNBBBBBBBBBSSSSSSWWWKKK.",
    "KKKWWSSSSVVVVVUUNNUULLLLLLLUUUUNBBBBBBBBBSSSSSWWKKK",
    "KKWWWSSSBBBBVVVVUUULLLLLLLLLUUUUNNBBBBBBBBBSSSWWWKK",
    "KKWWSSSBBBBBBBVVVUUULLLLLLLUUUUUNNVVVBBBBBBBSSSWWKK",
    "KKWWWSBBBBBVVVVVVUUUUUUUUUUUUUUUNNVVVVVVBBBBBSWWWKK",
    "KKBWWSSBBBVVVVVVVVUUUUUUUUUUUUUNVVVVVVVVVBBBSSWWBKK",
    "KKKBWWWSBVVVVVVVVVVVVUUUUUUUNVVVVVVVVVVVVVBSWWWBKKK",
    ".KKKBWWWWSVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVSWWWWBKKK.",
    "..KKKBBWWWWVVVVVVVVVVVVVVVVVVVVVVVVVVVVVWWWWBBKKK..",
    "...KKKKBBBWWWWVVVVVVVVVVVVVVVVVVVVVVVWWWWBBBKKKK...",
    "....KKKKKKBBBWWWWWWWVVVVVVVVVVVWWWWWWWBBBKKKKKK....",
    "......KKKKKKKBBBBBBBWWWWWWWWWWWBBBBBBBKKKKKKK......",
    ".........KKKKKKKKKKKBBBBBBBBBBBKKKKKKKKKKK.........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "...................KKKKKKKKKKKKK..................."
  ] };

  const pestle = { x: 19, y: -1, rows: [
    ".......................KKK.....",
    "...................KKKKJJJKK...",
    "..................KHOOOOOOOJK..",
    ".................KHHOTTTTTOJJK.",
    ".................KHOOTTTTTOOJK.",
    "................KHHOOTTTTTOOJHK",
    "................KHHOOOOOOOOOJHK",
    "...............KHHHHOOOOOOOJJHK",
    "..............KHHHOTOOOOOOOJHK.",
    "..............KHHOTTHHHJJJHHHK.",
    ".............KHHHTTTTHHHHHHHK..",
    "............KHHHTIITTOOHHHHHK..",
    "...........KHHHTIIITOOOOOHHK...",
    "..........KHHHTIIITOOOOOHHK....",
    ".........KHHHTIIITOOOOOHKK.....",
    "........KHHHOIIITOOOOOKK.......",
    "........KHHOTIITOOOOOK.........",
    ".......KHHOTIIIOOOOOK..........",
    "......KHHOTIIIOOOOOK...........",
    ".....KHHOTIIIOOOOOK............",
    "....KHHOOIIIOOOOOHK............",
    "...KHHHOIIIOOOOOHK.............",
    "...KHHOOIIOOOOOHHK.............",
    "..KHHHOTTOOOOOOHK..............",
    "..KHHOTTOOOOOOHHK..............",
    "..KHHOTOOOOOOOHK...............",
    ".KHHOTOOOOOOOHK................",
    ".KHHOOOOOOOOOHK................",
    ".KHOOOOOOOOOHK.................",
    "KHHOOOOOOOOOHK.................",
    "KHOOOOOOOOOHK..................",
    ".KKKOOOOOOOHK..................",
    "....KKKKOOHK...................",
    "........KKK...................."
  ] };

  const bowl = { x: 0, y: 26, rows: [
    ".KK...........................................KK.",
    "KBBKK.......................................KKBBK",
    "KBAAAKK..................................KKKCCCBK",
    ".KAAAAAKKKKK.........................KKKKCCCCCCBK",
    ".KBAAAAAAABBKKKKKKKK.........KKKKKKKKBBCCCCCCABK.",
    ".KBBCCAAAAAABBBBBBBBKKKKKKKKKBBBBBBBCCCCCCAAABBK.",
    "..KBACCCCAAAAAWWWWWWWWWWWWWWWWWWWWCCCCCCAAAAABBK.",
    "..KBBCCWWWWAAAWWWWWWWWWWWWWWWWWWWWCCCCAAAAAAABBK.",
    "..KBBACCWWWWWWWWWWWCCCCCCCCWWWWWCCCCCCAAAAAABBK..",
    "..KBBACCCWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAAAAAABBK..",
    "...KBBACCCWWWWWWWWWWWWWWWWWWWWCCCCCCCAAAAAABBBK..",
    "...KBBACCCCCWWWWWWWWWWWWWWWWWCCCCCCCCAAAAAABBBK..",
    "...KBBBACCCCCWWWWWWWWWWWWWWWCCCCCCCCAAAAAAABBK...",
    "....KBBACCCCCCWWWWWWWWWWWWWCCCCCCCCCAAAAAABBBK...",
    "....KBBBACCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAABBK....",
    ".....KBBBAACCCCCCCCCCCCCCCCCCCCCCAAAAAAAABBK.....",
    "......KBBBBACCCCCCCCCCCCCCCCCCCCAAAAAAAABBK......",
    ".......KBBBBAACCCCCCCCCCCCCCCCCAAAAAAAABBK.......",
    "........KBBBBAAAAAAAACCCCCCCCAAAAAAAABBBK........",
    ".........KKBBBBAAAAAAAAAAAAAAAAAAAAABBBK.........",
    "..........KSBBBBBBBBBBBBBBBBBBBBBBBBBBSK.........",
    ".........KBAABBBBBBBBBBBBBBBBBBBBBBBBASBK........",
    ".........KBSAAAAAAAAAAAAAAAAAAAAAAAAASSBK........",
    "..........KBSSSSSSSSSSSSSSSSSSSSSSSSSSBK.........",
    "...........KBBBBBBBBBBBBBBBBBBBBBBBBBBK..........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 14, 1, 1);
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
    const t = frame % 36;
    const a = t * Math.PI / 18;
    paint(back);
    tilt(pestle, 25, 29, .22 * Math.cos(a), Math.round(4 * Math.cos(a)), Math.round(2 * Math.sin(a)));
    paint(bowl);
    for (let i = 0; i < 4; i++) {
      const u = (t + i * 5) % 18 / 18;
      if (u < .85) disk(Math.round(21 + (i - 1) * (2 + 9 * u)), Math.round(29 - (9 + i * 2) * Math.sin(u * Math.PI)), 1, i % 2 ? "L" : "U");
    }
    return canvas;
  };
})();
return mortar_16bit;
},
function(){
const mysterydoor_16bit = (() => {
  // 隠し扉　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", a: "#202e63", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const cave = { x: 1, y: 3, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "KKKDDDDDDDDDDDKKKKKKKKKKKKKKKKKKKKKDDDDDDDDDDDKKK",
    "KKDDDDDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDDDDKK",
    "KKDDDDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDDDKK",
    "KKDDDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDDKK",
    "KKDDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDKK",
    "KKDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDKK",
    "KKDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDKK",
    "KKDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDKK",
    "KKDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDKK",
    "KKDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDKK",
    "KKDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDKK",
    "KKDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDKK",
    "KKDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDKK",
    "KKDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDKK",
    "KKDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDKK",
    "KKDDDDDDDKKKKKKKKKKHOOOOOOOOOHKKKKKKKKKKDDDDDDDKK",
    "KKDDDDDDDKKKKKKKKKHYYYYYYYYYYYHKKKKKKKKKDDDDDDDKK",
    "KKDDDDDDDKKKKKKKKKHGGGGGGGGGGOHKKKKKKKKKDDDDDDDKK",
    "KKDDDDDDDKKKKKKKKKHOGGGGGGGGOOHKKKKKKKKKDDDDDDDKK",
    "KKDDDDDDDKKKKKKKKKHHOOOOOOOOOHHKKKKKKKKKDDDDDDDKK",
    "KKDDDDDDDKKKKKKKHOOOOOOOOOOOOOOOHKKKKKKKDDDDDDDKK",
    "KKDDDDDDDKKKKKKHYYYYYYYYYYYYYYYYYHKKKKKKDDDDDDDKK",
    "KKDDDDDDDKKKKKKHGGGGGGGGGGGGGGGGOHKKKKKKDDDDDDDKK",
    "KKDDDDDDDKKKKKKHOGGGGGGGGGGGGGGOOHKKKKKKDDDDDDDKK",
    "KKDDDDDDDKKKKKKHHOOOOOOOOOOOOOOOHHKKKKKKDDDDDDDKK",
    "KKDDDDDDDKKKKHOOOOOOOOOOOOOOOOOOOOOHKKKKDDDDDDDKK",
    "KKDDDDDDDKKKHYYYYYYYYYYYYYYYYYYYYYYYHKKKDDDDDDDKK",
    "KKDDDDDDDKKKHGGGGGGGGGGGGGGGGGGGGGGOHKKKDDDDDDDKK",
    "KKDDDDDDDKKKHOGGGGGGGGGGGGGGGGGGGGOOHKKKDDDDDDDKK",
    "KKDDDDDDDKKKHHOOOOOOOOOOOOOOOOOOOOOHHKKKDDDDDDDKK",
    "KKDDDDDDDKHOOOOOOOOOOOOOOOOOOOOOOOOOOOHKDDDDDDDKK",
    "KKDDDDDDDHYYYYYYYYYYYYYYYYYYYYYYYYYYYYYHDDDDDDDKK",
    "KKDDDDDDDHGGGGGGGGGGGGGGGGGGGGGGGGGGGGOHDDDDDDDKK",
    "KKDDDDDDDHOGGGGGGGGGGGGGGGGGGGGGGGGGGOOHDDDDDDDKK",
    "KKDDDDDDDHHOOOOOOOOOOOOOOOOOOOOOOOOOOOHHDDDDDDDKK",
    "KKDDDDDDHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHDDDDDDKK",
    "KKDDDDDHYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYHDDDDDKK",
    "KKDDDDDHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOHDDDDDKK",
    "KKDDDDDHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOHDDDDDKK",
    "KKDDDDDHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHDDDDDKK",
    "KKKDDDDHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHDDDDKKK",
    ".KKKDDDDHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDDDDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const wall = { x: 10, y: 7, rows: [
    ".DBBBBBBBBBBBD..DBBBBBBBBBBBBD.",
    "DAAAAAAABBAAAADDAAAAAAAAAAAAAAD",
    "DSSSSSSSBBSSSBDDSSSSSSSSSSSSSBD",
    "DSSSSSSSBBSSSBDDSSSSSSSSSSSSSBD",
    "DSSSSSSSBBSSSBDDSSSSSSSSSSSSSBD",
    "DSSSSSSSBBSSSBDDSSSSSSSSSSSSSBD",
    "DBSSSSSSBBSSBBDDBSSSSSSSSSSSBBD",
    "DDBBBBBBBBBBBDDDDBBBBBBBBBBBBDD",
    ".DDDDDDDDDDDDD..DDDDDDDDDDDDDD.",
    ".DBBBBBBBBBBBD..DBBBBBBBBBBBBD.",
    "DAAAAAAAAAAAAADDAAAAAAABBAAAAAD",
    "DSSSSSSSSSSSSBDDSSSSSSSBBSSSSBD",
    "DSSSSSSSSSSSSBDDSSSSSSSBBSSSSBD",
    "DSSSSSSSSSSSSBDDSSSSSSSBBSSSSBD",
    "DSSSSSSSSSSSSBDDSSSSSSSBBSSSSBD",
    "DBSSSSSSSSSSBBDDBSSSSSSBBSSSBBD",
    "DDBBBBBBBBBBBDDDDBBBBBBBBBBBBDD",
    ".DDDDDDDDDDDDD..DDDDDDDDDDDDDD.",
    ".DBBBBBBBBBBBD..DBBBBBBBBBBBBD.",
    "DAAAAAAAAAAAAADDAAAAAAAAAAAAAAD",
    "DSSSSSSSSSSSSBDDSSSSSSSSSSSSSBD",
    "DSSSSSSSSSSSSBDDSSSSSSSSSSSSSBD",
    "DSSSSSSSSSSSSBDDSSSSSSSSSSSSSBD",
    "DSSSSSSSSSSSSBDDSSSSSBSSSSSSDBD",
    "DBSSSAAASSSSBBDDBSSSSSBBSSSDBBD",
    "DDBBBBBBBBBBBDDDDBBBBBBBBBDBBDD",
    ".DDDDDDDDDDDDD..DDDDDDDDDDDDDD.",
    ".DBBBBBBBBBBBD..DBBBBBBBBBBBBD.",
    "DAAAAABBAAAAAADDAAAAAAAAAAAAAAD",
    "DSSSSSBBSSSSSBDDSSSSSSSSSSSSSBD",
    "DSSSSSBBSSSSSBDDSSSSSSSSSSSSSBD",
    "DSSSSSBBSSSSSBDDSSSSSSSSSSSSSBD",
    "DSSSSSBBSSSSSBDDSSSSSSSSSSSSSBD",
    "DBSSSSBBSSSSBBDDBSSSSSSSSSSSBBD",
    "DDBBBBBBBBBBBDDDDBBBBBBBBBBBBDD",
    ".DDDDDDDDDDDDD..DDDDDDDDDDDDDD.",
    ".DBBBBBBBBBBBD..DBBBBBBBBBBBBD.",
    "DAAAAAAAAAAAAADDAAAAAAAAAAAAAAD",
    "DSSSSSSSSSSSSBDDSSSSSSSSSSSSSBD",
    "DSSSSSSSSSSSSBDDSSSSSSSSSSSSSBD",
    "DBSSSSSSSSSSBBDDBSSSSSSSSSSSBBD",
    "DDBBBBBBBBBBBDDDDBBBBBBBBBBBBDD",
    ".DDDDDDDDDDDDD..DDDDDDDDDDDDDD."
  ] };

  const arch = { x: -3, y: -2, rows: [
    ".......KKKKKK...........................................",
    ".....KKUUUUUNKKKKK....KKKKKKKKKKKKK....KKKKKKKKKKKKK....",
    "....KULLLLLUUUNBBBK..KBBBBBBBBBBBBBK..KBBBBBBBBBBBBBK...",
    "...KULLLLLLLUUUNAABKKBAAAAAAAAAAAAABKKBAAAAAAAAAAAAABK..",
    "..KDUULLLLLUUUUNVSBDDSSSSSSSSSSSSSSBDDSSSSSSSSSSSSSSBDK.",
    "..KDUUUUUUUUUUUNVSBDDSSSSSSSSSSSSSSBDDSSSSSSUUUUUNSSBDK.",
    "..KDVUUUUUUUUUNVVSBDDSSSSSSSSSSSSSSBDDSSSSULLLLLUUUNBDK.",
    "..KDSVVUUUUUNVVVSSBDDSSSSSSSSSSSSSSBDDSSSULLLLLLLUUUNVK.",
    "..KUUUUUVVVVVVVSSSBDDSSSSSSSSSSSSSSBDDSSSUULLLLLUUUUNVK.",
    ".KUUUUUUUVVVSSSSSBBDDBSSSSSSSSSSSSBBDDBSSUUUUUUUUUUUNVK.",
    "KVUUUUUUUVBBBBBBBBDKKDBBBBBBBBBBBBBDKKDBBVUUUUUUUUUNVVK.",
    "KVUUUUUUUVVDDDDDDDK..KDDDDDDDDDDDDDK..KDDDVVUUUUUNUUUK..",
    "KVVUUUUUVVVUUUUUKK....KKKKKKKKKKKKK....KKKDVVVVVVUUUUUK.",
    ".KVVVVVVVVUUUUUUUK.......................KDSSSVVVUUUUUVK",
    "..KKVVVSVVUUUUUUUVK......................KDSSSSSVUUUUUVK",
    "...KDSSSSVUUUUUUUVK......................KDSSSSSVVUUUVVK",
    "...KDSSSSVVUUUUUVVK......................KDSSSSVVVVVVVK.",
    "...KDSSSSNVVVVVVVK.......................KDSSSSVVSVVVK..",
    "...KDSSSSNNSVVVKK........................KDSSSVVVSSBDK..",
    "...KDSUUUNNSSBDK.........................KDSSSVVSSSBDK..",
    "...KDUUUUUNDDDDK.........................KDDDDDDDDDDDK..",
    "...KVUUUUUVDDDDK.........................KDDDDDDDDDDDK..",
    "...KVUUUUUVSSBDK.........................KDSSSSSSSSBDK..",
    "...KVVUUUVVSSBDK.........................KDSSSBBBSSBDK..",
    "...KDVVVVVSSSBDK.........................KDSSSSSSSBBDK..",
    "...KDSVVVSSSSBDK.........................KDSSSSSSSBBDK..",
    "...KDSSNNSSSSBDK.........................KSSSSSSSSSBDK..",
    "...KDSSSSSSSSBDK.........................KSSSSSSSSSBDK..",
    "...KDSSSSSSSSBDK.........................KSSSSSSSSSBDK..",
    "...KDSSSSSSSSBDK.........................KDSSSSSSSBBDK..",
    "...KDSSSSSSSSBDK.........................KDSSSSSSSBDDK..",
    "...KDSSSSSSSSBDK.........................KDDDDBBBDDDDK..",
    "...KDDDDDDDDDDDK.........................KDDDDDDDDDDDK..",
    "...KDDDDDDDDDDDK.........................KDDDDDDDDDDDK..",
    "...KDSSSSSSSSBDK.........................KDSSSSSSSSBDK..",
    "...KDSSSSSSSSBDK.........................KDSSSSSSSSBDK..",
    "...KDSSSSSSSSBDK.........................KDSSSSSSSSBDK..",
    "...KDSSSSSSSSBDK.........................KDSSSSSSSSBDK..",
    "...KDSSSSSSSSBDK.........................KDSSSSSSSSBDK..",
    "...KDSSSSSSSSBDK.........................KDSSSSSSSSBDK..",
    "...KDSSSSSSSSBDK.........................KDSSSSSSSSBDK..",
    "...KDSSSSSSSSBDK.........................KDSSSSSSSSBDK..",
    "...KDSSSSSSSSBDK.........................KDSSSSSSSSBDK..",
    "...KDSSSSSSSSBDK.........................KDSSSSSSSSBDK..",
    "...KDBBBBBBBBBDK.........................KDBBBBBBBBBDK..",
    "..KDAAAAAAAAAAADK.......................KDAAAAAAAAAAADK.",
    "..KDSSSSSSSSSSBDK.......................KDSSSSSSSSSSBDK.",
    "..KDSSSSSSSSSSBDK.......................KDSSSSSSSSSSBDK.",
    "..KDSSSSSSSSSSBDK.......................KDSSSSSSSSSSBDK.",
    "..KDBSSSSSSSSBBDK.......................KDBSSSSSSSSBBDK.",
    "..KDDBBBBBBBBBDDK.......................KDDBBBBBBBBBDDK.",
    "...KDDDDDDDDDDDK.........................KDDDDDDDDDDDK..",
    "....KKKKKKKKKKK...........................KKKKKKKKKKK..."
  ] };

  const switchGem = { x: 38, y: 19, rows: [
    "......K......",
    ".....KaK.....",
    "....KacaK....",
    "...KacddaK...",
    "...KcWWdaaK..",
    "..KacWWccaK..",
    ".KacdddccaaK.",
    "KaccddccccaaK",
    ".KaccccccaaK.",
    "..KacccccaK..",
    "...KacccaaK..",
    "...KaacaaK...",
    "....KaaaK....",
    ".....KaK.....",
    "......K......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    const t = frame % 72;
    const k = (t + 34) % 72;
    const slide = Math.round(14 * Math.max(0, Math.min(1, (k - 13) / 16, (67 - k) / 16)));
    paint(cave);
    wall.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = wall.x + i;
        const u = x + (x < 25 ? -slide : slide);
        if (u >= 10 && u <= 40) dot(u, j + wall.y, row[i]);
      }
    });
    paint(arch);
    paint(switchGem, 0, k > 8 && k < 64 ? 2 : 0);
    if (k > 8 && k < 16) shine(44, 27, 3, "n");
    if (k >= 25 && k < 49) shine(24, 19, 1 + Math.round(2 * Math.sin((k - 25) * Math.PI / 24)), "Y");
    return canvas;
  };
})();
return mysterydoor_16bit;
},
function(){
const profile_16bit = (() => {
  // プロフィール編集　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", P: "#ff8980",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", V: "#154336", U: "#4db349", L: "#adec55",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const user = { x: -2, y: -2, rows: [
    "....................KKKKKKKKKKK....................",
    ".................KKKKKKKKKKKKKKKKK.................",
    "..............KKKKKKKbbbbbbbbbKKKKKKK..............",
    ".............KKKKKbbbbdddddddbbbbKKKKK.............",
    "...........KKKKbbcdddddddddddddddbbbKKKK...........",
    "..........KKKKccddddddcccccccddddddbbKKKK..........",
    ".........KKKccdddddcccccccccccccdddddbbKKK.........",
    "........KKKccdnnnnnndddddccccccccccdddbbKKK........",
    ".......KKKcdddnnnnnndddSSSSSccccccccddddbKKK.......",
    "......KKKcdddWWddddddAAWWWAASSccccccccdddbKKK......",
    ".....KKKcdddWWWddddAWWWWWWWWWASccccccccdddbKKK.....",
    "....KKKccddWWWddddAWWWWWWWWWWWASccccccccddbbKKK....",
    "....KKccddWWWdddddWWWWWWWWWWWWWSSccccccccddbbKK....",
    "...KKKcddWWWdddddAWWWWWWWWWWWWWASBcccccccdddbKKK...",
    "...KKccddWWddddddAWWWWWWWWWWWWWASSccccccccddbbKK...",
    "..KKKcdddddddddddWWWWWWWWWWWWWWWSSccccccccbddbKKK..",
    "..KKccddddddddddBWWWWWWWWWWWWWWWSSBccccccccddbbKK..",
    ".KKKcdddddddddddBWWWWWWWWWWWWWWWSSBccccccccdddbKKK.",
    ".KKacddccdddddddBAWWWWWWWWWWWWWASSBccccccccbddbaKK.",
    ".KKbcddccdddddddBAWWWWWWWWWWWWWASSBccccccccbddbbKK.",
    ".KKbcddcccddddddBSWWWWWWWWWWWWWSSSBccccccccbddbbKK.",
    "KKKbddcccccddddddBAWWWWWWWWWWWASSBcccccccccbbddbKKK",
    "KKabddccccccdddddBSAWWWWWWWWWASSSBcccccccccbbddbaKK",
    "KKabddccccccccdddBBSSAAWWWAASSSSBBcccccccccbbddbaKK",
    "KKabddccccccccccccBBSSSSSSSSSSSBBccccccccccbbddbaKK",
    "KKabddcccccccccccccBBSSSSSSSSSBBcccccccccccbbddbaKK",
    "KKabddccccccccccccccBBBSSSSSBBBccccccccccccbbddbaKK",
    "KKabddcccccccccccccBBBBBBBBBBBBBccccccccccbbbddbaKK",
    "KKabbddccccccccccBBCCBBcBBBBBBCCBBccccccccbbddbbaKK",
    "KKKbbddccccccccBBCCCCCCCBBBCCCCCCCBBcccccbbbddbbKKK",
    ".KKabddccccccBBCCWWCCCCCCCCCCWWCCCCBBBcccbbbddbaKK.",
    ".KKabdddcccccBCCWWWWWWWCCCWWWWWWCCCCCBBcbbbdddbaKK.",
    ".KKabbddccccBCCWWWWWWWWWWWWWWWWWCCCCCCBBbbbddbbaKK.",
    ".KKKabddbcccBCCWWWWWWWWWWWWWWWWWWCCCCCBBbbbddbaKKK.",
    "..KKabbddbcBCCWWWWWWWWWWWWWWWWWWWWCCCCCBBbddbbaKK..",
    "..KKKabdddbBCWWWWWWWWWWWWWWWWWWWWWCCCCCBBdddbaKKK..",
    "...KKabbddBCWWWWWWWWWWWWWWWWWWWWWWWCCCCCBBdbbaKK...",
    "...KKKabbddBCWWWWWWWWWWWWWWWWWWWWWCCCCCCBBbbaKKK...",
    "....KKaabdddBCWWWWWWWWWWWWWWWWWWWCCCCCCBBdbaaKK....",
    "....KKKaabdddCCCWWWWWWWWWWWWWWWWCCCCCBBBdbaaKKK....",
    ".....KKKaabdddCCCCCCCCCWWWWWWWWCCCCCBBBdbaaKKK.....",
    "......KKKaabbddBCCCCCCCCCCCCCCCCCCCBBdbbaaKKK......",
    ".......KKKaabbddBBCCCCCCCCCCCCCCCBBBdbbaaKKK.......",
    "........KKKaaabbddBBBCCCCCCCBBBBBBdbbaaaKKK........",
    ".........KKKaaabbbdddBBBBBBBBBBddbbbaaaKKK.........",
    "..........KKKKaaaabbbbddBBBddbbbbaaaaKKKK..........",
    "...........KKKKKaaaaabbbbbbbbbaaaaaKKKKK...........",
    ".............KKKKKaaaaaaaaaaaaaaaKKKKK.............",
    "...............KKKKKKKaaaaaaaKKKKKKK...............",
    ".................KKKKKKKKKKKKKKKKK.................",
    ".....................KKKKKKKKK....................."
  ] };

  const pencil = { x: 25, y: 17, rows: [
    "....................KKKK......",
    "...................KRRRRK.....",
    "..................KRRPPRRK....",
    ".................KRRPPPRRRK...",
    "................KRRPPPRRRRRK..",
    "...............KRSPPPRRRRRRRK.",
    "..............KCCRSPRRRRRRRRRK",
    ".............KGCCCRSRRRRRRRRRK",
    "............KGYYCCCRSRRRRRRRRK",
    "...........KGYYYGCCCRSRRRRRRRK",
    "..........KGYYYGGGCCCRSRRRRRK.",
    ".........KGYYYGGGGGCCCRSRRRK..",
    "........KGYYYGGGGGGGCCCRSRK...",
    ".......KGYYYGGGGGGGGOCCCRK....",
    "......KGYYYGGGGGGGGOOOCCK.....",
    ".....KGYYYGGGGGGGGOOOHHK......",
    "....KGYYYGGGGGGGGOOOHHK.......",
    "...KGYYYGGGGGGGGOOOHHK........",
    "..KHIYYGGGGGGGGOOOHHK.........",
    "..KHIIGGGGGGGGOOOHHK..........",
    "..KHIIIGGGGGGOOOHHK...........",
    ".KHIIIIIGGGGOOOHHK............",
    ".KKIIIIIHGGOOOHHK.............",
    ".KKKIIIIIHGOOHHK..............",
    ".KKKKIIIIIHGHHK...............",
    "KKKKKKIIIIIHHK................",
    "KKKKKKKHHHHHK.................",
    "KKKKHHHHHHHK..................",
    ".KKKKKKKKKK..................."
  ] };

  const ok = { x: 26, y: 27, rows: [
    "......................KKKKK..",
    ".....................KULLUUK.",
    "....................KULLLUUVK",
    "...................KULLLUUUVK",
    "..................KULLLUUUUVK",
    ".................KULLLUUUUUVK",
    "................KULLLUUUUUVVK",
    ".KKKKK.........KULLLUUUUUVVVK",
    "KLLUUUK.......KULLLUUUUUVVVK.",
    "KLLLUUUK.....KULLLUUUUUVVVK..",
    "KULLLUUUK...KULLLUUUUUVVVK...",
    "KUULLLUUUK.KULLLUUUUUVVVK....",
    "KUUULLLUUUKULLLUUUUUVVVK.....",
    "KVUUULLLUUULLLUUUUUVVVK......",
    "KVVUUULLLULLLUUUUUVVVK.......",
    ".KVVUUULLLLLUUUUUVVVK........",
    "..KVVUUULLLUUUUUVVVK.........",
    "...KVVUUUUUUUUUVVVK..........",
    "....KVVUUUUUUUVVVK...........",
    ".....KVVUUUUUVVVK............",
    "......KVVVVVVVVK.............",
    ".......KVVVVVVK..............",
    "........KKKKKK..............."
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
    const k = (t + 12) % 60;
    paint(user);
    const length = Math.round(12 * Math.min(1, Math.max(0, (k - 9) / 16)));
    if (k > 9 && k < 33) {
      for (let j = 0; j < length; j++) disk(20 + j, 44 - Math.round(j * .6), 1, "a");
    }
    if (k >= 4 && k < 33) paint(pencil, length - 6, (k < 9 ? k - 9 : 0) - Math.round(length * .6));
    if (k >= 33 && k < 56) {
      paint(ok, 0, k < 39 ? -Math.round(3 * Math.sin((k - 33) * Math.PI / 6)) : 0);
      if (k > 36 && k < 45) shine(45, 24, 2, "Y");
    }
    return canvas;
  };
})();
return profile_16bit;
}
]);
