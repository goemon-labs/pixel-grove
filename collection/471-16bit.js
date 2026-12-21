window.pixelBatch("471-16bit",[
function(){
const knitter_16bit = (() => {
  // 編み物のおばあさん　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", f: "#49266a", g: "#7241b1",
    i: "#cbb7ff", m: "#981859", r: "#de4180", p: "#ff90b5",
    s: "#f39964", t: "#ffdab3"
  };

  const granny = { x: -3, y: -1, rows: [
    "......KKKKKK..........................................",
    "....KKAAAAASKK........................................",
    "...KAACCCAAAASK...KKKKKKK.............................",
    "..KACCCCCCCAAASKKKSSSSSSSKKK..........................",
    ".KAACCCCCCCAAAAAAAAAAAAAAASSKK........................",
    ".KACCWWWWCCAAAAAAAAAAAAAAAAASSKK......................",
    ".KAACWWWWCAAAACCCCSSSSSSAAAAASSSK.....................",
    "KAAACCCCCAAACCCCSSSCCCCCSSSSSSSSSK....................",
    "KBAAAACCAAACCCCSSCCCCCCCCCCCCSSSSSK...................",
    "KBAAAAAAAACCCSSCCCCCWWCCCCCCCCSSSSSK..................",
    "KBAAAAAAAACSSCCCCCWWWWCCCCCCCCCSSSSSK.................",
    ".KSAAAAAACSSCCCCWWWWWCCCCSSCCCCCSSSSK.................",
    ".KBSAAAAAASSCCWWWWWCCCCCSSStSSSCCSSSBK................",
    ".KBBSSAAASSCCCWWWCCCCCCSSStttSSSSSSSSK................",
    "..KBBSAAASSCCCCCCCCCCCSSSSttttSSSSSSSSK...............",
    "...KBBAAASSCCCCCCCCCCSSSStttttttSHHHSBK...............",
    "....KBAAASCCCCCCCCSSSHHHtttttttHHGGGHHK...............",
    "....KBAASSCCCCSSSSSHHGGGHHttttHGGCCCGGHK..............",
    "....KBSASCCCSSSSSSHGGCCCGGHttHGCCCCCCCGHK.............",
    "....KBSASCStttSSSHGCCCCCCCGHtHGCCCCCCCGHK.............",
    ".....KBSSStttttSSHGCCCCCCCGHHGCCCCCCKCCGHK............",
    ".....KBSStttHHHHHGCCCCCCKCCGHGCCKCCKCCCGHK............",
    ".....KBSHtttttttHGCCKCCKCCCGHGCCCKKCCCCGHK............",
    "......KBHtttttttHGCCCKKCCCCGHHGCCCCCCCGHK.............",
    "......KBHHtttttHHHGCCCCCCCGHtHGCCCCCCCGHK.............",
    ".......KBHHtttHHtHGCCCCCCCGHttHGGCCCGGHK..............",
    "........KBHHHHHtttHGGCCCGGHttttHHGGPPPK...............",
    ".........KBHHHssttPPPPGGHHtttttttHHPPPK...............",
    ".........KKBBBssstPPPPHHtHtttHttttsKKK................",
    "........KmmrrrrrssttttttttHHHttttsK...................",
    "........KrppppprrrsstttttttttttsmmmK..................",
    ".......KppppppppprrsssstttttsssrmmmmKK................",
    "......KppppppppppprMpFsssssFrrrrrmmmmmK.......KKK.....",
    "......KppppppppppprrprFGGGFFrrrrrrmmmmmK...KKKsssKK...",
    ".....KppppppppppppprsssYYGGrrrrrrrrmmmmK..KtttttttsK..",
    ".....KppppppppppptttttttsGGHrrrrrrrrmmK...KtttttttssK.",
    ".....KppppppppppptttttttssGHrrrrrrmmmmK..KtttttttttsK.",
    ".....KMppppppppptttttttttsHHrrrmmmmmmK...KtttttttttsHK",
    "......KppppppppptttttttttsHmmmmmmmmmmK...KtttttttttsHK",
    "......KMpppppppptttttttttsHmmmmmmmmmK....KHtttttttssHK",
    "......KMMrppppprHtttttttssHmmmmmmmmmK.....KtttttttsHK.",
    ".....KmrMMMrrrrrMtttttttsHiimmmmmmmK......KHHHsssHHHK.",
    ".....KmmmMMMMMMMMHHHsssHHHiiiiiimmmfK......KHHHHHHHK..",
    ".....KmmmmmmMMMrrrHHHHHHHiiiiiiiiggfK.......KKHHHKK...",
    "......KfgimmmmmmmmmmHHHiiiiiiiiiggfK..........KKK.....",
    ".......KfgiiiiiimmmmiiiiiiiiiiiggfK...................",
    "........KfgiiiiiiiiiiiiiiiiiiiggfK....................",
    ".........KfgiiiiiiiiiiiiiiiiiggfJJK...................",
    "..........KfggggggggggggggggggfJJJHK..................",
    "...........KffffffffffffffffffJJJJHK..................",
    "............KHJTTTTJJHKKKHJJJJJJJHK...................",
    ".............KHJJJJJHK...KHJJJJJHK....................",
    "..............KHHHHHK.....KHHHHHK.....................",
    "...............KKKKK.......KKKKK......................"
  ] };

  const aiguille = { x: 14, y: 22, rows: [
    "...............................KKK.",
    ".............................KKITDK",
    "............................KIITTDK",
    "..........................KKITTTDDK",
    ".........................KDITTDDDK.",
    ".......................KKIITTDDKK..",
    "......................KDITTTDDK....",
    "....................KKIITTDDKK.....",
    "...................KDITTTDDK.......",
    "..................KIITTDDKK........",
    "................KKITTTDDK..........",
    "...............KDITTDDKK...........",
    ".............KKIITTDDK.............",
    "............KDITTTDDK..............",
    "..........KKIITTDDKK...............",
    ".........KDITTTDDK.................",
    "...KKK.KKIITTDDKK..................",
    "..KGGGKDITTTDDK....................",
    ".KYYYGGITTDDKK.....................",
    "KHYYYGGHTDDK.......................",
    "KHYYYGGHDKK........................",
    "KHHGGGHHK..........................",
    ".KHHHHHK...........................",
    "..KHHHK............................",
    "...KKK............................."
  ] };

  const needle = { x: 26, y: 23, rows: [
    ".KKK......................",
    "KTIDK.....................",
    "KTTIDK....................",
    "KDTTIDK...................",
    ".KDTTIDK..................",
    "..KDTTIDK.................",
    "...KDTTIDK................",
    "....KDTTIDK...............",
    ".....KDTTIDK..............",
    "......KDTTIDK.............",
    ".......KDTTIDKK...........",
    "........KDTTIIDK..........",
    ".........KDTTTIDK.........",
    "..........KDDTTIDK........",
    "...........KKDTTIDK.......",
    ".............KDTTIDK......",
    "..............KDTTIDKKK...",
    "...............KDTTIGGGK..",
    "................KDTYYYGGK.",
    ".................KHYYYGGHK",
    ".................KHYYYGGHK",
    ".................KHHGGGHHK",
    "..................KHHHHHK.",
    "...................KHHHK..",
    "....................KKK..."
  ] };

  const stitch = { x: 27, y: 34, rows: [
    ".MMMMMMMMMMMMM.",
    "MRPPRRPPRRPPRRM",
    "MRRRRRRRRRRRRRM",
    "MEEEEEEEEEEEEEM",
    ".MMMMMMMMMMMMM."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const k = (t + 38) % 72;
    const a = t * Math.PI / 6;
    const rows = 1 + Math.min(4, Math.floor(k / 12), Math.floor((71 - k) / 4));
    paint(granny);
    tilt(aiguille, 18, 42, .2 * Math.sin(a));
    for (let i = 0; i < rows; i++) paint(stitch, i % 2, 3 * i);
    for (let i = 0; i < 4; i++) {
      const y = 35 + 3 * rows;
      for (let j = 0; j < 4; j++) span(28 + i * 4, y + j, 2, j < 3 ? "R" : "M");
    }
    tilt(needle, 46, 42, -.22 * Math.sin(a));
    return canvas;
  };
})();
return knitter_16bit;
},
function(){
const sanddragon_16bit = (() => {
  // 星砂の砂時計竜　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", C: "#daeaff",
    W: "#fffefd", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", Q: "#0b5263", Z: "#10959a",
    n: "#bcf4ff", f: "#49266a", g: "#7241b1", h: "#9c6cfa",
    i: "#cbb7ff"
  };

  const dragon = { x: 0, y: 0, rows: [
    "......................K..............................",
    ".....................KOK..................K..........",
    ".....................KOOK................KOK.........",
    ".....................KOOOK...............KOK.........",
    ".....................KOOIOK...KKKKKKK...KOOK.........",
    ".....................KOOIIOKKKgggggggKKKKOIK.........",
    ".....................KOOIIIiiiiiiiiiiiggOIIK.........",
    "......................KOIiiiiiiiiiiiiiiiggIK.........",
    "......................KOiihhhhhhhhhiiiiiiggOK........",
    ".............KK.....K.KiihhhhhhhhhhhiiiiiiggK........",
    "............KDDKK..KDKiihhhhhhhhhhhhhiiiiiiggK.......",
    "............KDDDDKKKDDiihhhhhhhhhhhKKKiiiiigKKK......",
    "............KDDgDDDDhDDihhhhhhhhhhKKWWKiiiiKWWKK.....",
    "............KDDgggDDhhDDDhhhhhhhhhKKWWKiCCCKWWKK.....",
    "............KDDggggDDhhDDDhhhhhhhhKKKKKCCCCKZZKCKK...",
    "......KKKKK.KDDgggDDDhhhhDDiiiiiiiKKKKKCCCCCKKCCCCK..",
    ".....KDDDDDKKDDgggDDDhhhhhDDiiiiiiKZZZKCCCCCCCCCCCCK.",
    ".....KDDDDDK.KDDiigDDDDDhhhiiiiiiCCKKKCCCCCCCCCBBCCCK",
    "....KDDDDgDK.KDDiiiiDDDDDDiiiiiiPPPPCCCCCCCCCCCBBCCCK",
    "....KDDDggK..KDDgiiiiDDDDDiiiiiiPPPPCCCCCCCCCCCCCCCCK",
    "...KDDDDggK..KDDgiiiiiDDDggiiiiiiiCCCCCCDDDDCCCCCCCK.",
    "...KDDDggDK..KDDgiiiiiiDfggggggggggCCCCCCCCFFFFDCCK..",
    "...KDDgggDK..KDDggiiiiigfffggggggggggCCCCCCCFFFCKK...",
    "..KDDDgggK...KDDDgggiiigDfffffgggggggfffCCCCFFFK.....",
    "..KDDggggK...KDDDDgggiiiDDDfffffffffffffKKKKKFK......",
    ".KDDDggggK....KDDDDDgggigDDDDDDfffffKKKK....KFK......",
    ".KDDDgggDK.....KKDDDDggggDDDDDDDKKKK.........K.......",
    ".KDDDgggK........KDDDDgggDDDDDDDDK...................",
    ".KDDggggK.........KKDDDDgDDDDDDDK....................",
    ".KDDggggK...K.......KDDDDDDDDDDK.....................",
    ".KDDgggDK..KQK.......KKDDDDDDDK......................",
    ".KDDghgDDKKQQK.........KDDDDKK.......................",
    "KDDDghgDDKQQQK..........KKDK.........................",
    "KDDDghhgDQQQQK............K..........................",
    "KDDgghhgDDQQQQK......................................",
    "KDDggghhgDDQQQK......KKK.............................",
    "KDDggghhgDDKQQKKKKKKKDDDK............................",
    "KDDggghhhgDDKQKDDDDDDDDDK............................",
    ".KDDgghhhhDDDDDDDDDDDggggK...........................",
    ".KDDgghhhhhhhhggggggggggggK..........................",
    "..KDDgghhhhhhhhhhhggggggggK..........................",
    "..KDDggghhhhhhhhhhhhgggggggK.........................",
    "...KDDggghhhhhhhhggggggggggK........KKKKKKK..........",
    "...KDDgggghhhgggggiiiiiggKK.......KKiiiiiggKK........",
    "....KDDDDggggggghhhhhhhiiggK.....KhhhhhhhiiggK.......",
    "....KDDDDDDDDDgihhhhhhhiiiggK...KihhhhhhhiiiggK......",
    ".....KKDDDDDDDiihhhhhhhiiiigfK.KiihhhhhhhiiiigfK.....",
    ".......KKKKDDDfiiiiiiiiiiiggfK.KfiiiiiiiiiiiggfK.....",
    "...........KKKffiiiiiiiCCCgffK.KffiiiiiiCCCCgffK.....",
    "..............KfffiiiiiCCCffK...KfffiiiiCCCCffK......",
    "...............KfffffffCCCfK.....KffffffCCCCfK.......",
    "................KKKfffffKKK.......KKKfffffKKK........",
    "...................KKKKK.............KKKKK..........."
  ] };

  const glass = { x: 18, y: 21, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKK..",
    ".KHOOOOOOOOOOOOOOOOOOOOHK.",
    "KHYYYYYYYYYYYYYYYYYYYYYYHK",
    "KHHOOOOOOOOOOOOOOOOOOOOHHK",
    ".KJGJHHHHHHHHHHHHHHHHYJJK.",
    ".KJGJQQnnnnnnnnnnnnQQYJJK.",
    ".KJGJKQWWnnnnnnnnnQQKYJJK.",
    ".KJGJKQWWWnnnnnnnnQQKYJJK.",
    ".KJGJKKQWWnnnnnnnQQKKYJJK.",
    ".KJGJKKQWWWnnnnnnQQKKYJJK.",
    ".KJGJK.KQWWnnnnnQQK.KYJJK.",
    ".KJGJK.KQWWnnnnnQQK.KYJJK.",
    ".KJGJK..KQQnnnnQQK..KYJJK.",
    ".KJGJK..KQQnnnnQQK..KYJJK.",
    ".KJGJK...KQQnnQQK...KYJJK.",
    ".KJGJK..KQQnnnnQQK..KYJJK.",
    ".KJGJK..KQQnnnnQQK..KYJJK.",
    ".KJGJK.KQQnnnnnnQQK.KYJJK.",
    ".KJGJK.KQnnnnnnnnQQKKYJJK.",
    ".KJGJKKQnnnnnnnnnQQKKYJJK.",
    ".KJGJKQQnnnnnnnnnnQQKYJJK.",
    ".KJGJKQnnnnnnnnnnnQQKYJJK.",
    ".KJGJQnnnnnnnnnnnnnQQYJJK.",
    ".KHOOOOOOOOOOOOOOOOOOOOHK.",
    "KHYYYYYYYYYYYYYYYYYYYYYYHK",
    "KHHOOOOOOOOOOOOOOOOOOOOHHK",
    ".KHHHHHHHHHHHHHHHHHHHHHHK.",
    "..KKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const star = { x: -1, y: 6, rows: [
    ".........K.........",
    "........KJK........",
    "........KGJK.......",
    ".......KJGJK.......",
    ".......KJYGJK......",
    ".......KJYGJK......",
    ".....KKJGYGJJKK....",
    ".KKKKJJJYYGGJJJKKK.",
    "KJJGGGGGYYGGGGGGGJK",
    ".KJJYYYYYYGGGGGGJK.",
    "..KJJYYYYYGGGGGJK..",
    "...KKJGYYYGGGJJK...",
    "....KJGGGYGGGJK....",
    "....KJGGGGGGGGK....",
    "....KGGGGJGGGGK....",
    "...KJGGJJKJJGGJK...",
    "...KJJJKK.KKJJJK...",
    "...KJKK.....KKJK...",
    "....K.........K...."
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
    const t = frame % 72;
    const k = t;
    const fall = Math.min(1, k / 49, (72 - k) / 8);
    paint(dragon);
    paint(glass);
    for (let j = 0; j < 7; j++) {
      const w = 1 + Math.round(j * .75);
      const color = j % 2 ? "T" : "G";
      if (j < Math.round(7 * (1 - fall))) span(30 - w, 33 - j, w * 2 + 1, color);
      if (j >= 7 - Math.round(7 * fall)) span(30 - w, 36 + j, w * 2 + 1, color);
    }
    if (k < 50) for (let i = 0; i < 3; i++) span(30, 34 + (2 * i + t) % 7, 2, "O");
    const y = Math.round(1.5 * Math.sin(t * Math.PI / 12));
    paint(star, 0, y);
    if (k >= 49 && k < 65) shine(8, 15 + y, 1 + Math.round(4 * Math.sin((k - 49) * Math.PI / 16)));
    return canvas;
  };
})();
return sanddragon_16bit;
},
function(){
const ostrich_16bit = (() => {
  // 駆け足ダチョウ　12fps・12コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    H: "#733828", O: "#ca7026", I: "#ffdf9e", s: "#f39964",
    t: "#ffdab3"
  };

  const body = { x: -2, y: 11, rows: [
    "....KKK...........KKKKKKKKKKK.............",
    "...KKKKK.......KKKKKKKKKKKKKKKKKKKKK......",
    "...KKCKKKK..KKKKKKKDDDDDDDDDKKKKKKKKKK....",
    ".KKKKCCKKKKKKKKKBBBBBBBBBBBDDDAAAAAKKKK...",
    "KKKKKCWCCKKKKBBBBBBBBBBBBBBBCCCCCCCAAKKK..",
    "KKCKKKWWCCKBBBBBBBBBBBBBBBBCWWWWWCCCAAKK..",
    "KKKCCKCWWCBBBBBBBBBBBBBBBBCWWWWWWWCCCAKKK.",
    ".KKCWWCWWBBBBBBBBBBBBBBBBBCCWWWWWCCCCASKK.",
    ".KKKCWWWBBBBBBDDDDDDDDBBBBCCCCCCCCCCCASKK.",
    "..KKCCWWBBBBBDDDDDDDDDDBBBSCCCCCCCCCAASKK.",
    ".KKKKCCWBBBBDDDDDDDDDDDBBBBSCCCCCCCAASDKK.",
    "KKKKCCCBBBCCCCCCCCDDDDDDBBBSSSAAAAASSSDKKK",
    "KKCCCCCBBCCCCCCCCDDDDDDDDBBBSSSSSSSSSDDKKK",
    "KKKCCCCKBCCCCCCCCCCCDDDDDBBBBBBSSSBDDDDKKK",
    ".KKKKCCKCCCCCCCCCCCDDDDDDDBBBBBBBBBDDDDKKK",
    "..KKKKKCDCCCCCCCCCDDDDDDDDBBBBBBBBDDDDDKKK",
    "....KKKKKBCCCCCCCCCCCCDDDDDBBBBBBDDDDDKKK.",
    "......KKKKBCCCCCCCCCCDDDDBBBBBBBDDDDDKKKK.",
    "......KKKKKDBBBCCCCDDBBBBBBBBBDDDDDDKKKKK.",
    ".......KKKKKDDBBBBBBBBBBBBBDDDDDDDDKKKKK..",
    "........KKKKKKDDDDDDBBBBBBDDDDDDDKKKKKK...",
    ".........KKKKKKKDDDDDDDDDDDDDDDKKKKKKK....",
    "..........KKKKKKKKKDDDDDDDDDKKKKKKKKK.....",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".............KKKKKKKKKKKKKKKKKKKKK........",
    "...............KKKKKKKKKKKKKKKKK..........",
    "...................KKKKKKKKK.............."
  ] };

  const neck = { x: 28, y: -3, rows: [
    ".....KK....................",
    "....KDDKKKKKKKK............",
    ".....KDDDDDssssKK..........",
    ".KKK.KDDDDDDDttssK.........",
    "KDDDKKKDDDDDDDttssK........",
    ".KDDDDDDDDDDDDDttssK.......",
    "..KDDDDDDDDDDKKKttssK......",
    "..KDDDDDDDDDKKWWKtssK......",
    "...KDDDtttttKKWWKttsHK.....",
    "...KHtttttttKKKKKtssHK.....",
    "...KHtttttttKHHHKOssHK.....",
    "....KHtttttttKKKOIIIOOKKK..",
    "...KHHHtttPPPPttOOOOIIIOOK.",
    "...KHsHHttPPPPtssOOOOOOOOK.",
    "..KHHssHHHsssssHHOOOOOOOOOK",
    "..KHssttHHHHHHHHHOOOOOOOOOK",
    ".KHHssttHKHHHHHKKKKKKKKKKK.",
    ".KHHstttHKKKKKK............",
    ".KHssttHHK.................",
    ".KHstttHHK.................",
    ".KHsttsHHK.................",
    "KHHsttsHHK.................",
    "KHssssHHK..................",
    "KHssssHHK..................",
    "KHHHssHHK..................",
    ".KKHHHHHK..................",
    "...KKKHHK..................",
    "......KK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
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
    const t = frame % 12;
    const a = t * Math.PI / 6;
    const y = -Math.round(2 * Math.abs(Math.cos(a)));
    function limb(x, y, u, v, dark) {
      const n = Math.max(1, Math.abs(u - x), Math.abs(v - y));
      for (const r of [2, 1]) {
        for (let i = 0; i <= n; i++) disk(x + Math.round(i * (u - x) / n), y + Math.round(i * (v - y) / n), r, r > 1 ? "K" : dark ? "H" : "s");
      }
    }
    for (let i = 0; i < 2; i++) {
      const stride = Math.cos(a + i * Math.PI);
      const bend = Math.max(0, Math.sin(a + i * Math.PI));
      const x = 21 + Math.round(16 * stride);
      const foot = 51 - Math.round(7 * bend + 3 * Math.abs(stride));
      const knee = 19 + Math.round(7 * stride - 8 * bend);
      limb(21 + 3 * i, 28 + y, knee, 38 + y, i);
      limb(knee, 38 + y, x, foot, i);
      limb(x, foot, x + 7, foot + 1, i);
    }
    paint(body, 0, y);
    tilt(neck, 32, 20, .14 * Math.sin(a), 0, y);
    return canvas;
  };
})();
return ostrich_16bit;
},
function(){
const pauldron_16bit = (() => {
  // 鷲紋の肩当て　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", Q: "#0b5263", X: "#3bd7bf",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const tassel = { x: -1, y: 23, rows: [
    "......KK........................................",
    ".....KMMKK......................................",
    ".....KMMMMKK....................................",
    "....KMMMMMMMKK..................................",
    "....KMMMMMMMMMK.................................",
    "....KMMMMMRRMMK.................................",
    "....KMMRPPRRMMK................KKKKKKKKK........",
    "...KMMMRPPRMMK...KKKKK........KMMMMMMMMMK.......",
    "...KMMRPPPRMMK..KMMEEMKKKKKK..KMMMRMMMMMK.......",
    "...KMMRPPRRMMK..KMMEEEEMMMMMK.KMMMRRRMMMMK......",
    "..KMMMRPPRMMMK..KMMEEEEEEMMMK..KMMMRRRMMMK......",
    "..KMMRPPPRMMK...KMMERREEEMMMK..KMMMRRRRMMMK.....",
    "..KMMRPPRRMMK...KMMERREEEMMMK..KMMMRRRRMMMK.....",
    "..KMMPPPRRMMK...KMMERREEEEMMK..KMMMMRRRRMMK.....",
    "..KMMPPRRMMMK...KMMERREEEEMMK...KMMMRRRRMMMK....",
    ".KMMRPPRRMMMK...KMMERREEEEMMK...KMMMRRRRRMMK....",
    ".KMMRRRRRMMK....KMMERREEEEMMK...KMMMMRRRRMMMK...",
    ".KMMRRMRMMMK....KMMERREEEEMMK...KMMMMRRRRRMMK...",
    ".KMRRMMRMMMK.....KMERREEEEMMMK..KMMMMRRRRRMMK...",
    ".KMRMMMMMMMK.....KMERREEEEEMMK...KMMMMRRRRRMMK..",
    ".KMMMKMMMMK......KMERRMEEEEMMK...KMMMMRRRRRMMK..",
    "KMMMK.KMMMK......KMERRMMEEEMMK...KMMMMMMRRRRMK..",
    "KMMK...KKMK......KMERRMMMMEMMK....KMMMMMKMRRMMK.",
    "KMK......K.......KMEEMMKMMMMMK.....KMMMMKKKMMMK.",
    ".K...............KMEMMK.KMMMMK.....KMMMK...KMMMK",
    ".................KMMMK...KKMMK......KMK.....KKMK",
    ".................KMMK......KMK.......K........K.",
    ".................KMK........K...................",
    "..................K............................."
  ] };

  const plate = { x: 5, y: 13, rows: [
    "...................................KKKK........",
    "...........................KKKKKKKKDDDDK.......",
    "....................KKKKKKKDDDDDDDDDDDDK.......",
    ".............KKKKKKKDDDDDDDDDDDDDDDDDDDDK......",
    ".....KKKKKKKKDDDDDDDDDDDDDDDDDDDDBBBBBDDK......",
    ".KKKKDDDDDDDDDDDDDDDDDDDBBBBBBBBBBBBBBBDDK.....",
    "KDDDDDDDDDDDDDDDBBBBBBBBBBBBBBBBBSSSSBBDDK.....",
    "KDDDDDDBBBBBBBBBBBBBBBBBBSSSSSSSSSSSSSBBDDK....",
    "KDBBBBBBBBBBBBBBBSSSSSSSSSSSSSAAAAASSSBBDDK....",
    "KDBBBBBBBSSSSSSSSSSSSSAAAAAAAAAAAASSSSSBBDDK...",
    "KDDBBSSSSSSSSAAAAAAAAAAAAAAAAAAAAASSSSSBBDDK...",
    "KDDBBSSSAAAAAAAAAAAAAAAAAAAAAAAAASSSSGGGBBDK...",
    ".KDBBSSSAAAAAAAAAAAAAAAAAAAAAAAAASSSYYYGGBDDK..",
    ".KDBBSSSSAAAAAAAAAAAAAAAAAAAAAAASSSHYYYGGHBDK..",
    ".KDDBSSSSAAAAAAAAAAAAAAAAAAAAASSSSSHYYYGGHBDDK.",
    ".KDDBSSSSSSAAAAAAAAAAAAAAASSSSSSSSSHHGGGHHBBDK.",
    ".KDDBBBBSSSSSAAAAAAAAAASSSSSSSSSSBBBHHHHHGGDDDK",
    ".KDDDDBBIIBBSSSSAAASSSSSSSSSSSSBBBBBBHHHGDDDDDK",
    "..KKDDDDDDIIIIBBBSSSSSSSSSSSBBBBBBGGGDDDDDDDKK.",
    "....KKKDDDDDDBIIIIBBBSSSSBBBBBGGGGDDDDDDKKKK...",
    ".......KKKDDDDDDDBIIBBBBBBGGGGDDDDDDKKKK.......",
    "..........KKKKDDDDDDDBBBGGDDDDDDKKKK...........",
    "..............KKKDDDDDDDDDDDKKKK...............",
    ".................KKKDDDDKKKK...................",
    "....................KKKK......................."
  ] };

  const shoulder = { x: 1, y: 0, rows: [
    "..........................KKKKK......................",
    "...................KKKKKKKaaaaaKK....................",
    "...............KKKKaaaaaaabbbbaaaKK..................",
    "..............KaaaaabbbbbbbbbbbbaaaKK................",
    "............KKaabbbbbbbbcccccccbbbaaaKK..............",
    "...........KaaabbccccccccccccccccbbbaaaKK............",
    "..........KaabbbcccccnnnccccccccccbbbbaaaKK..........",
    ".........KaabbcccnnnnnnnccccccccccccbbbbaaaK.........",
    ".......KKaabbccnnnnnnnccccccccccccccccbbbaaaK........",
    "......KaaabbHHcnnnccccccbbbbbbbccccccccbbaaaK........",
    ".....KaabbccHGGHccccccbbbbbbbbHHHHHHHbbbbbaaaK.......",
    "....KaabbcccHGGGGHHccbbbbbbbbHHGGGGGHHbbbbHaaK.......",
    "....KabbccccHHGYYYGHHbbbbbbbbHGGGKKGGGHbbHHaaaK......",
    "...KaabbcccddHGYYYYYGGHHbbbbHGGGGGGGGGGHHGHbaaaK.....",
    "...KabbccccddHGGGYYYYYGGHHbbHGGGGGHHHHHHGGHbaaaK.....",
    "...KabbcccdddHHGGGGYYYYYGGHHGGGGGGHbbHGGGHbbbaaaK....",
    "...KabcccdddcHHGGGGGGYYYYYGGGGGGGHbbHGGGGHbbbbaaK....",
    "..KabbcccddcccHHGGGGGGGYYYYYGGGGGHHHGGGGHHbbbbaaaK...",
    "..KabbccdddccccbHHGGGGGGGYYYGGGGGHHGGGHHbbbbbbbaaK...",
    "..KabcccddcccccbbbHGGGGGGGGXXXGGGGGGGHHbbbbbbbbaaaK..",
    ".KabbcccccccccbbbHHHHGGGGGXXXXXGGGGGGGHbbbbbbbbaaaK..",
    ".KabcccccccccbbbHHHGGGGGGQXXXXXQGGGGHHHbbbbbbbbaaaK..",
    ".KabcGGGcccccbbbbbHHHGGGGQXXXXXQGHHHHbbbbbbbbbbbaaK..",
    ".KbbYYYGGcccbbbbbbbbHHHHGQQXXXQQHHHbbbbbbbbbGGGbaaaK.",
    "KGGHYYYGGHccbbbbbbbbbbHHHGQQQQQGHHbbbbbbbbbYYYGGGGHHK",
    "KGGHYYYGGHcbbbbbbbbbbbbHHGGQQQHGHHbbbbbbbbHYYYGGHGHHK",
    "KHHHHGGGHHGHHbbbbbbbbbbHHGGHbbHHHHbbbbbbbbHYYYGGHHHHK",
    "KHHHHHHHHGGGGGGHHbbbbbbbHGHbbbbbHHbbbbbbGGHHGGGHHHHHK",
    ".KKHHHHHHHGGGGGGGGHHbbbbHHbbbbbbbbbbbHGGGGGHHHHHHHKK.",
    "...KKKKHHHHHHHGGGGGGGGHHHbbbbbbbbbbGGGGGGHHHHHHHKK...",
    ".......KKKHHHHHHHGGGGGGGGHHbbbbbHGGGGGGHHHHHHKKK.....",
    "..........KKaaHHHHHHHGGGGGGGGHHGGGGGHHHHHHHKK........",
    "............KKKaaHHHHHHHGGGGGGGGGGHHHHHHKKK..........",
    "...............KKKKKKHHHHHHHGGGGHHHHHHKK.............",
    ".....................KKKHHHHHHHHHHHKKK...............",
    "........................KKKKHHHHHKK..................",
    "............................KKKKK...................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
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
    const a = t * Math.PI / 24;
    const rise = phase => -Math.round(2.5 * (1 - Math.cos(phase)));
    tilt(tassel, 20, 27, .17 * Math.sin(a - .9), 0, rise(a - .9));
    paint(plate, -2, 9 + rise(a - .7));
    paint(plate, 0, 5 + rise(a - .35));
    paint(shoulder, 0, rise(a));
    if (t > 18 && t < 28) shine(28, 21 + rise(a), 2, "Y");
    return canvas;
  };
})();
return pauldron_16bit;
},
function(){
const sandwich_16bit = (() => {
  // たまごサンド　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55"
  };

  const stack = { x: -2, y: 1, rows: [
    "..........................KKKKK..........",
    "........................KKKKKKKK.........",
    ".....................KKKKKKTTHKK.........",
    "...................KKKKKKTTTTHKKK........",
    "................KKKKKKTTTTTTTHHKK........",
    ".............KKKKKKKTTTTTWWTTTHKK........",
    "...........KKKKKKTTTTTTWWWWTTTHKKK.......",
    ".........KKKKKTTTTTTTWWWWWWTTTHHKK.......",
    "........KKKKTTTTTTWWWWWWWWWWTTHHKK.......",
    "........KKTTTTTTWWWWWWWWWWWWTTTHKKK......",
    ".......KKKTTTTWWWWWWWWWWWWWWTTTHHKK......",
    ".......KKTTTWWWWWWWWWWWWWWWWTTTHHKK......",
    ".......KKTTTWWWWWWWWWWWWWWWWWTTOHKKK.....",
    "......KKKTTWWWWWWWWWWWWWWWWWWTTTHHKK.....",
    "......KKHTTWWWWWWWWWWWWWWWWWWTTTHHKK.....",
    "......KKTTWWWWWWWWWWWWWWWWWWWTTTOHKKK....",
    ".....KKKTTWWWWWWWWWWWWWWWWWWWWTTOHHKK....",
    ".....KKHTTWWWWWWWWWWWWWWWWWWWWTTTHHKK....",
    ".....KKTTWWWWWWWWWWWWWWWWWWWWWTTTOHKKK...",
    "....KKKTTWWWWWWWWWWWWWWWWWWWTTTTTOHHKK...",
    "....KKHTTWWWWWWWWWWWWWWWWWTTTTTIOOHHKK...",
    "...KKKTTWWWWWWWWWWWWWWWTTTTTTIIIOOOHKKK..",
    "...KKHTTWWWWWWWWWWWWTTTTTTGGIIIIIOOHHKK..",
    "...KKHTWWWWWWWWWWWTTTTTTGGGGIIIIIOOHHKK..",
    "..KKKHTWWWWWTTTTTTTTTGGGGGGGIIIIIOOOHKKK.",
    "..KKHTTTTTTTTTTTTTTGGGGGGGGFIIIIIIOOHHKK.",
    "..KKHTTTTTTTGGGGGGGGGGGGGGGEEEIIINOOHHKK.",
    ".KKKHGGGGGGGGGGGGGGGGGGGGGGEEEEEENNOOHKKK",
    ".KKHHGGGGGGGGGGGGGGGGGGGGGGEEEEENNNOOHHKK",
    ".KKHHGGGGGGGGGGGGGGGGGGGGEEEEENNNNNNHHHKK",
    "KKKHEGGGGGGGGGGGGGGGGEEEEEEENNNNNNNNNHKKK",
    "KKHHOEEEEEGGGGGGGEEEEEEEEEENNNNNNNNNNKKK.",
    "KKHNNEEEEEEEEEEEEEEEEEEEENNNNNNNNNNNNNKK.",
    "KKKHNNEEEEEEEEEEEEEEEEENNNNNNNNNNNNNKKKK.",
    ".KKHNNEEEEEEEEELLNNNNNNNNNNNNNNNNNKKKKK..",
    ".KKKHNNNNNNLLLLLLNNNNNNNNNNNNNNHKKKKK....",
    "..KKHNNNNNNNNNNNNNNNNNNNNNNNNHHKKKK......",
    "..KKKHNNNNNNNNNNNNNNNNNNNNHHHHKKK........",
    "...KKHHIIIIOOONNNNNNNNNNOHHHHKKK.........",
    "...KKKHOOOOOOOOOOOOOOOOOHHHKKKK..........",
    "....KKHHHHHHHHHHHHHHHHHHHHKKKK...........",
    "....KKKKKKKKKKKHHHHHHHHHHKKK.............",
    ".....KKKKKKKKKKKKKKKKKKKKKK..............",
    "..............KKKKKKKKKKKK..............."
  ] };

  const bread = { x: 8, y: 21, rows: [
    "..................KK.........................",
    ".................KHHKK.......................",
    "................KHHHHHKK.....................",
    "...............KHTTHHHHHKK...................",
    "..............KHTTIITHHHHHKKK................",
    ".............KHTTIIIIITHHHHHHKK..............",
    "............KHTTIIIIIIIITTHHHHHKK............",
    "...........KHTTIIIIIIIIIIITTHHHHHKKK.........",
    "..........KHTTIIIIIIIIIIIIIITTTHHHHHKK.......",
    ".........KHTTIIIIIIIIIIIIIIIIIITTHHHHHKK.....",
    ".........KTTIIIIIIIIIIIIIIIIIIIIITTHHHHHKK...",
    "........KHTIIIIIIIIIIIIIIIIIIIIIIIITTTHHHHKK.",
    ".......KHTIIIIIIIIIIIIIIIIIIIIIIIIIIITTTHHHHK",
    "......KHTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTHHK",
    ".....KHTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITHHK",
    "....KHTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITHHK",
    "...KHTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITHHK",
    "..KHTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTHHK",
    ".KHTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTHK.",
    "KHTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTHK.",
    "KHTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTTTHK.",
    "KHHTIIIIIIIIIIIIIIIIIIIIIIIIITTTTTTTTTTTTTHK.",
    "KHHTIIIIIIIIIIIIIIIIIIITTTTTTTTTTTTTTTHHHHHK.",
    "KHHTTTTTIIIIIIIITTTTTTTTTTTTTTTHHHHHHHHKKKK..",
    "KHHHHHTTTTTTTTTTTTTTTTTHHHHHHHHHHKKKKKK......",
    ".KKHHHHHHHTTTTTTHHHHHHHHHHHKKKKKK............",
    "...KKKHHHHHHHHHHHHHHHKKKKKK..................",
    "......KKKKHHHHHKKKKKK........................",
    "..........KKKKK.............................."
  ] };

  const green = { x: 8, y: 30, rows: [
    "..........................KKKKK...............",
    "......................KKKKVVVVVKKKKKK.........",
    "..................KKKKVVVVVVVVVVVVVVVKKKK.....",
    ".......KKK....KKKKVVVVVVVVVVVVVVVVVVVVVVVK....",
    "......KVVVKKKKVVVVVVVVVVVVVVVVVVVVVUUUUVVVK...",
    ".....KVVVVVVVVVVVVVVVVVVVVVUUUUUUUUUUUUUVVK...",
    "...KKVVVVVVVVVVVVVVUUUUUUUUUUUUUUUUUUUUUUUVK..",
    "..KVVVVVVVVVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK.",
    ".KVVVVUUUUUUUUUUUUUUUULLLLUUUUUUUUUUUUUUUVVVK.",
    "KVVUUUUUUUUUUUUUULLLLLLLLLUUUUUUUUUUUUKKKVVVVK",
    ".KVVVUUUUUUUUULLLLLLLLLUVVVVVUUUUUVVKK...KKKK.",
    "..KVVVVVVUUUUULLLLUUVVVVVVVVVVVVVVVK..........",
    "...KVVVVVVVVVUUUVVVVVVVVKKKKKVVVVVK...........",
    "....KVVVVVVVVVVVVVVVVVKK.....KKKKK............",
    ".....KVVVVVKKKKVVVVVKK........................",
    "......KVVKK....KKKKK..........................",
    ".......KK....................................."
  ] };

  const tomato = { x: 13, y: 28, rows: [
    "..............KKKKKKKKKKK..............",
    "........KKKKKKRPPPPPPPPPRKKKKKK........",
    ".....KKKRPPPPPPPPEEEEEPPPPPPPPRKKK.....",
    "...KKRRPPPPPPEEEEEEEEEEEEEPPPPPPRRKK...",
    "..KRRRPPPPPPEEEEEEEEEEEEEEEPPPPPPRRRK..",
    ".KRRRPPPPPPEEEEEEEEEEEEEEEEEPPPPPPRRRK.",
    "KRRRRRPPPPPPEEEEEEEEEEEEEEEPPPPPPRRRRRK",
    "KMRRRRRPPPPPPEEEEEEEEEEEEEPPPPPPRRRRRMK",
    "KMMRRRRRRPPPPPPPPEEEEEPPPPPPPPRRRRRRMMK",
    ".KMMMRRRRRRRRRRPPPPPPPPPRRRRRRRRRRMMMK.",
    "..KKMMMMRRRRRRRRRRRRRRRRRRRRRRRMMMMKK..",
    "....KKMMMMMMMMRRRRRRRRRRRMMMMMMMMKK....",
    "......KKKMMMMMMMMMMMMMMMMMMMMMKKK......",
    ".........KKKKKKMMMMMMMMMKKKKKK.........",
    "...............KKKKKKKKK..............."
  ] };

  const egg = { x: 10, y: 23, rows: [
    "...............KK.......................",
    "..............KOOKKKK...................",
    ".............KOOOOOOOKKKK...............",
    "...........KKOOOOOOOOOOOOKKKK...........",
    "..........KOOOOOGGGGGYYYYYOOOKKKK.......",
    ".......KKKGGGGGGGGYYYYYYYYYYYGGOOKKKK...",
    ".....KKGYYYYYGGGYYYYYYYYYYYYYFFFGGOOOKK.",
    "...KKYYYYYYYYYYYYYYYYYYYYYFFFFFFFFFGOOOK",
    "..KGYYYYYYYYYYYYYYYYYYYYYYFFFFFFFFFGGGOK",
    ".KGYYYYIIIIIIYYYYYYYYYYYYFFFFFFFFFFFGGGK",
    ".KYYYYYIIIIIIYYYYYYYYYYYYYFFFFFFFFFGGGGK",
    ".KYYYYYYYYYYYYYYYYYYYYYYYYFFFFFFFFFGGGGK",
    ".KYYYYYYYYYYYYYYYYYYYYYYYYYYYFFFGGGGGGK.",
    "KOOYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGOOK.",
    ".KOOYYYYYYYYYYYYYGGGGYYYYYGGGGGGGGOOOOK.",
    "..KOOYYYYYYYYYYYGGGGGGGGGGGGGGGOOOKKKK..",
    "...KOOOOYYYYYOOOGGGGGGGGGOKKKKKKKK......",
    "....KKOOOOOOOOOOOOOKKKKKKK..............",
    "......KOOOOKKKKKKKK.....................",
    ".......KKKK............................."
  ] };

  const topBread = { x: 10, y: 10, rows: [
    ".................K........................",
    "................KHKK......................",
    "...............KHIHHKK....................",
    "..............KHIIIIHHK...................",
    "..............KIIFIIIIHKK.................",
    ".............KHIFFFFIIIHHKK...............",
    "............KHIFFFFFFFIIIHHK..............",
    "...........KHIIFFWWFFFFFIIIHKK............",
    "...........KIIFFWWWFFFFFFIIIHHK...........",
    "..........KIIFFFWWFFFFFFFFFIIIHKK.........",
    ".........KHIFFFWWWFFFFFFFFFFFIIIHKK.......",
    "........KHIFFFWWWFFFFFFFFFFFFFIIIIHK......",
    "........KIFFFWWWFFFFFFFFFFFFFFFFIIIHKK....",
    ".......KIIFFFWWFFFFFFFFFFFFFFFFFFFIIIHKK..",
    "......KHIFFFWWWFFFFFFFFFIIIFFFFFFFFFIIIHK.",
    ".....KHIFFFWWWFFFFFFFFFFIIIFFFFFFFFFFIIIHK",
    ".....KIFFFWWWFFFFFFFFFFFFFFFFFFFFFFIIITTHK",
    "....KIFFFFWWFFFFFFFFFFFFFFFFFFFIIITTTTTTHK",
    "...KIFFFFWWWFFFFFFFFFFFFFFFIIITTTTTTTTTTHK",
    "..KHIFFFWWWFFFFFFFFFFFFIIITTTTTTTTTTTTTHHK",
    "..KIFFFFWWFFFFFFFFFIIIITTTTTTTTTTTTTTTTHK.",
    ".KIFFFFFFFFFFFFIIIITTTTTTTTTTTTTTTTTTTTHK.",
    "KHTTIIFFFFFIIIITTTTTTTTTTTTTTTTTTTTTTTTHK.",
    "KHHTTTTTIIITTTTTTTTTTTTTTTTTTTTTTTTHHHHHK.",
    "KHHHTTTTTTTTTTTTTTTTTTTTTTTHHHHHHHHHKKKK..",
    "KHHHHTTTTTTTTTTTTTTHHHHHHHHHHHKKKKKK......",
    "KHHHHHTTTTTHHHHHHHHHHHHHKKKKKK............",
    ".KKHHHHHHHHHHHHHHKKKKKKK..................",
    "...KKKHHHHHKKKKKK.........................",
    "......KKKKK..............................."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 23) % 60;
    const hop = (start, width, h) => -Math.round(h * Math.sin(Math.PI * Math.min(1, Math.max(0, (k - start) / width))));
    paint(stack);
    paint(bread);
    paint(green, 0, hop(10, 15, 4));
    paint(tomato, 0, hop(14, 17, 7));
    paint(egg, 0, hop(17, 21, 10));
    paint(topBread, 0, hop(3, 45, 20));
    return canvas;
  };
})();
return sandwich_16bit;
},
function(){
const bathhouse_16bit = (() => {
  // 湯けむりの銭湯　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", Q: "#0b5263", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff"
  };

  const building = { x: -2, y: -3, rows: [
    "....................................KKKKKKKKKKKK........",
    "...................................KKKKKKKKKKKKKK.......",
    "..................................KKKBSSSSSSSSBKKK......",
    "..................................KKBCCCCCCCCCCBKK......",
    "..................................KKBSAAAAAAASSBKK......",
    "..................................KKBBSSSSSSSSBBKK......",
    "..................................KKKBBBBBBBBBBKKK......",
    "...................................KKKDSSSSSBDKKK.......",
    "....................................KKDSSSSSBDKK........",
    ".........................KKK........KKDSSSSSBDKK........",
    "........................KKKKKK......KKDSSSSSBDKK........",
    ".......................KKKDKKKK.....KKDSSSSSBDKK........",
    ".....................KKKKDDDDKKKK...KKBBBBBBBBKK........",
    "....................KKKKDDaDDDKKKKK.KKBBBBBBBBKK........",
    "...................KKKDDaabaaDDDKKKKKKDSSSSSBDKK........",
    ".................KKKKDDabbbbbaaDDDKKKKDSSSSSBDKK........",
    "................KKKKDaabbbcDDbaaDDDKKKDSSSSSBDKK........",
    "...............KKKDDabbbccDDDDbbaaDDDKDSSSSSBDKK........",
    ".............KKKKDDabbbccDDDDDDbbaaaDDBBBBBBBBKK........",
    "............KKKKDabbbccDDDDIHDDDDaaaaDDDBBBBBBKK........",
    "..........KKKKDDabbbccDDDDIIIHDDDDaaaaaDDDSSBDKK........",
    ".........KKKKDabbbbccDDDHIIIIIIHDDDaaaaaaDDSBDKK........",
    "........KKKDDabbbcccDDDHIIIIIIIIHDDDaaaaaaDDDDKK........",
    ".......KKKDabbbbcccDDDIIIIIIIIIIIHDDDaaaaaaaDDKKK.......",
    "......KKKDabbbcccDDDDIIIIIIIIIIIIIIDDDDaaaaaaaDKKK......",
    "....KKKKabbbbcccDDDDIIIIIIIIIIIIIIIIDDDDaaaaaaaDKKKK....",
    "..KKKKKabbbbbccDDDHIIIIIIIIIIIIIIIIIIHDDDaaaaaaaDKKKKK..",
    ".KKKKDbbbbbbbbDDDHHHHHHHHHHHHHHHHHHHHHHDDDaaaaaaaaDKKKK.",
    ".KKQQccccccQQQccccccQQQccccccQQQccccccQQQccccccQQQQQQKK.",
    "KKKQQccccccQQQccccccQQQccccccQQQccccccQQQccccccQQQQQQKKK",
    "KKDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQDKK",
    "KKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKK",
    ".KKKKKHTTKKKKKFHJDDDDDDDDDDDDDDDDDDDDDJHFFKKKKKJHKKKKKK.",
    "..KKKKHTTKKKKKFHJDDDDDDDDDDDDDDDDDDDDDJHFFKKKKKJHKKKKK..",
    "....KKHTRPPPRRRHJDDDDDDDDDDDDDDDDDDDDDJHFRPPPRRRHKK.....",
    "....KKHTPPPPPRRHJDOOOOOOOOOOOOOOOOOOODJHFPPPPPRRHKK.....",
    "....KKHRPPPPPRRRJDOOOOOOOOOOOOOOOOOOODJHRPPPPPRRRKK.....",
    "....KKHRPPPPPRRRJDOOYYYYYYYYYYYYYYYOODJHRPPPPPRRRKK.....",
    "....KKHRRPPPRRRRJDOOYYYYYYYYYYYYYYYOODJHRRPPPRRRRKK.....",
    "....KKHRRRPRRRRRJDOOYYYYYYYYYYYYYYYOODJHRRRPRRRRRKK.....",
    "....KKHRRRRRRRRRJDOOYYYYYYYYYYYYYYYOODJHRRRRRRRRRKK.....",
    "....KKHTRRRRRRRHJDOOYYYYYYYYYYYYYYYOODJHFRRRRRRRHKK.....",
    "....KKHTRRRRRRRHJDOOYYYYYYYYYYYYYYYOODJHFRRRRRRRHKK.....",
    "....KKHTTKKKKKFHJDOOYYYYYYYYYYYYYYYOODJHFFKKKKKJHKK.....",
    "....KKHTTKKKKKFHJDOOYYYYYYYYYYYYYYYOODJHFFKKKKKJHKK.....",
    "....KKHTTFFJJFFHJDOOYYYYYYYYYYYYYYYOODJHFFJJFFTJHKK.....",
    "....KKHTTFFJJFFHJDOOYYYYYYYYYYYYYYYOODJHFFJJFFTJHKK.....",
    "....KKHTTFFJJFFHJDOOYYYYYYYYYYYYYYYOODJHFFJJFFTJHKK.....",
    "....KKHTTTTJJTTHJDOOYYYYYYYYYYYYYYYOODJHTTJJTTTJHKK.....",
    "....KKHJTTTJJTDBBBBBBBBBBBBBBBBBBBBBBBBBDTJJTTJJHKK.....",
    "....KKKHJJJJJDBSSSSSSSSSSSSSSSSSSSSSSSSBBDJJJJJHKKK.....",
    ".....KKKHHHHHDDBBBBBBBBBBBBBBBBBBBBBBBBBDDHHHHHKKK......",
    "......KKKKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKKK.......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............."
  ] };

  const red = { x: 13, y: 27, rows: [
    "..KKKKKKKKK..",
    ".KMEEEEEEEMK.",
    "KMPPMMPPPPPMK",
    "KMRRMMRRRREMK",
    "KMRRMMRRRREMK",
    "KMRRMMRRRREMK",
    "KMRRMMRRRREMK",
    "KMRRMMRRRREMK",
    "KMRRMMRRRREMK",
    "KMRRMMRRRREMK",
    "KMRRMMRRRREMK",
    "KMRRMMRRRREMK",
    "KMRRMMRRRREMK",
    "KMERRRRRREEMK",
    "KMMEEEEEEEMMK",
    ".KMMMMMMMMMK.",
    "..KKKKKKKKK.."
  ] };

  const blue = { x: 25, y: 27, rows: [
    "..KKKKKKKKK..",
    ".KabbbbbbbaK.",
    "KaddddddbbdaK",
    "KaccccccbbbaK",
    "KaccccccbbbaK",
    "KaccccccbbbaK",
    "KaccccccbbbaK",
    "KaccccccbbbaK",
    "KaccccccbbbaK",
    "KaccccccbbbaK",
    "KaccccccbbbaK",
    "KaccccccbbbaK",
    "KaccccccbbbaK",
    "KabccccccbbaK",
    "KaabbbbbbbaaK",
    ".KaaaaaaaaaK.",
    "..KKKKKKKKK.."
  ] };

  const steam = { x: 18, y: 31, rows: [
    "....SSS.......",
    "...SWWWS......",
    "..SWWWWWSS....",
    ".SWWWWWWWCS...",
    "SWWWWWWWWWCS..",
    "SWWWWWWWWWCCS.",
    "SWWWWWWWWWCCCS",
    ".SWWWWWWWCCCCS",
    "..SWWWWWCCCCCS",
    ".SAAWWWCCCCCAS",
    "..SAAACCCCCAS.",
    "..SAAAACCCAAS.",
    "...SSSAAASSS..",
    "......SSS....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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
    const a = t * Math.PI / 30;
    const opening = .55 * (1 - Math.cos(a));
    paint(building);
    if (opening > .45) {
      for (let i = 0; i < 2; i++) {
        const age = (t + i * 10) % 20;
        bend(steam, j => 2 * Math.sin(j / 3 + t / 4), 3 - age);
      }
    }
    tilt(red, 15, 29, opening * .47);
    tilt(blue, 35, 29, -opening * .47);
    return canvas;
  };
})();
return bathhouse_16bit;
},
function(){
const glacier_16bit = (() => {
  // 流氷のアーチ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", Q: "#0b5263", Z: "#10959a", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const arch = { x: -2, y: -2, rows: [
    "........................KKKKKKK..........................",
    "....................KKKKKKKKKKKKKKKKKK...................",
    "................KKKKKKKKKCCCCCKKKKKKKKKKKK...............",
    "..............KKKKKKKCCCCCWWWWCCCCCCCKKKKKKK.............",
    "............KKKKKCCCCCWWWWWWWWWWWWWWCCCCCKKKK............",
    ".........KKKKKKCCCWWWWWWWWWWWWWWWWWWWWWWWCCKKKK..........",
    "........KKKKKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKKKK........",
    "......KKKKQCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKKK.......",
    ".....KKKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKK......",
    ".....KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKKK....",
    "....KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKKK...",
    "....KKCWWWWWWWWWWWWWWWWCCWWWWWWWWWWWWWWWWWWWWWWWWWQQKK...",
    "....KKCWWWWWWWWWWWWWWCCCCCCCWWWWWWWWWWWCCCWWWWWWWWCQKK...",
    "...KKKCWWWWCCCWWWWWCCCCCCCCCCCCWWWWCCCCCCCCCCCWWWWWCKKK..",
    "...KKCWWWWCCCCCCCCCCCCddddddccCCCCCCCCCCCCCCCCCCCCWWCKK..",
    "..KKKCWWWCCCnCCCCCCCdccCCCccccbCbccccCCCCCCCnncCCCCCCKKK.",
    "..KKCWWCCCnnnnnCCCddcccCCWCCCCbCCCbccccCCCCnnnnccccCCCKK.",
    "..KKCWCCCdnnnnndddddccbbCWCCCCbbCCCCcccccCnnnnccccdbQKKK.",
    ".KKKCCCdddnnnndddddccbbbCCWCCCbbCCCCbcccccnnnccccddbQKK..",
    ".KKCCCbdddnnnndddddcbbbQCCWCCCQQCCCbbbbccccncccddddbQKKK.",
    ".KKCQbbdddnnnndddddbbbQQKCWCCQQQCCCbbbbbccccccdddddcQQKK.",
    ".KKQQbcdddnnndddddcbbbQQKCWCCKKKKCCbbbbbbccccddddddcQQKK.",
    ".KKQQbcdddnnndddddbbbQQKKCCWCKKKKCQQbbbbbbbccddddddcQQKK.",
    ".KKQQccdddnnnddddbbbQQKKKCCWCKKKKCQQQbbbbbbcccdddddcQQKK.",
    ".KKQQccdddnndddddbbQQQKKKKCWCKKKKKKQQQbbbbbcccdddddcQQKK.",
    ".KKQQccdddnndddddbQQQKKKKKCCCKK.KKKKQQbbbbbbccdddddcQQKKK",
    ".KKQQccdddnnddddbbQQQKK.KKCCKKK...KKQQQbbbbbcccddddcQQQKK",
    ".KKQQccdddncddddbbQQQKK.KKKCKK....KKKQQbbbbbcccdddddQQQKK",
    ".KKQQccdddncdddbbbQQQKK..KKCKK.....KKQQbbbbbcccdddddcQQKK",
    ".KKQQccdddccdddbbbQQQKK..KKKKK.....KKQQbbbbbbccdddddcQQKK",
    ".KKQQccddcccdddbbbQQKKK...KKK......KKQQbbbbbbcccddddcQQKK",
    ".KKQQccddcccddcbbbQQKK.............KKQQbbbbbbcccddddcQQKK",
    ".KKKQbcddcccddbbbbQQKK.............KKQQbbbbbbccccdddcQQKK",
    "..KKQbcddcccdcbbbbQQKK.............KKQQbbbbbbccccdddbQQKK",
    "..KKQbcdccccdcbbbQQQKK.............KKQQbbbbbbbccccddbQQKK",
    "..KKQbcdccccccbbbQQQKK.............KKQQQbbbbbbccccddbQQKK",
    "..KKQbcdccccccbbbQQQKK.............KKKQQbbbbbbcccccdbQQKK",
    "..KKQbccccccccbbbQQQKK..............KKQQbbbbbbccccbbbQKKK",
    "..KKQbccccccbbbbbQQQKKKKKKKKKKKKKKKKKKQQbbbbbbbccbbbbQKK.",
    "..KKQbccccbbbbbbbQQKKKKKKKKKKKKKKKKKKKQQbbbbbbbccbbbbQKK.",
    "..KKQbccbbbbbbbbbQQdddddddddddddddddZKQQbbbbbbbcbbbbbQKK.",
    "..KKQbbbbdddddddddddddddddddddddddddddddddddddZbbbbbbQKK.",
    ".KKKdddddddddddddddddddddddddddddddddddddddddddddddZbQKK.",
    "KKKdddddddddddddddddddddddddddddddddddddddddddddddddZZKKK",
    "KKZZdddddddddddddddddddddddddddddddddddddddddddddddZZZZKK",
    "KKQZZZZZZdddddddddddddddddddddddddddddddddddddZZZZZZZZQKK",
    "KKKQQZZZZZZZZZZZZZZdddddddddddddddddZZZZZZZZZZZZZZZZQQKKK",
    ".KKKQQQQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQQQKKK.",
    "..KKKKKQQQQQQQQQQQQQZZZZZZZZZZZZZZZZZQQQQQQQQQQQQQKKKKK..",
    "...KKKKKKKKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKKKKKKKK...",
    "......KKKKKKKKKKKKKKKQQQQQQQQQQQQQQQKKKKKKKKKKKKKKK......",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "....................KKKKKKKKKKKKKKKKK...................."
  ] };

  const floe = { x: 0, y: 36, rows: [
    "..........KKKKKK.......",
    "....KKKKKKWWWWWBKK.....",
    "...KBWWWWWWWWWWWWBK....",
    "..KBWWWWWWWWWWWWWWWKK..",
    "..KWWWWWWWWWWWWWWWWWWK.",
    ".KWWWWWWWWWWWWWWWWAABBK",
    "KBBAAAAWWWWWWWAAAAABBK.",
    ".KBBAAAAAAAAACCCCAABK..",
    "..KBBAAAAAAAAAAAAABK...",
    "...KKBBBBBBBBBBBBBK....",
    ".....KKKKKKKKKKKKK....."
  ] };

  const drop = { x: 22, y: 23, rows: [
    "...Q....",
    "..QQQ...",
    "..QQQQ..",
    ".QQdQQ..",
    ".QQddQQ.",
    ".QQddQQ.",
    "QQdWWdQQ",
    "QQddddQQ",
    ".QQQQQQ.",
    "..QQQQ..",
    "...Q...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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
    const t = frame % 48;
    const a = t * Math.PI / 24;
    paint(arch);
    const k = t % 24;
    if (k < 14) paint(drop, 0, Math.round(13 * (k / 13) ** 2) - 2);
    else {
      const radius = k - 11;
      for (let i = 0; i < 48; i++) {
        const angle = i * Math.PI / 24;
        const x = Math.round(25 + radius * Math.cos(angle));
        const y = Math.round(41 + radius * .26 * Math.sin(angle));
        span(x, y, 2, "W");
      }
    }
    paint(floe, Math.round(2 * Math.sin(a)), Math.round(Math.cos(2 * a)));
    return canvas;
  };
})();
return glacier_16bit;
},
function(){
const badminton_16bit = (() => {
  // バドミントン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    H: "#733828", G: "#ffbf2f", Y: "#fff28a", b: "#2a56ae",
    c: "#258ee8"
  };

  const racquet = { x: 1, y: 6, rows: [
    "..............................DDDDDDD.............",
    "...........................DDDBBBBBBBDDD..........",
    ".........................DDWWWWWWWCCCBBBDD........",
    ".......................DDBBCCCCCCCCCCCCCBBDD......",
    "......................DBBCCCCAC...A.CCCCCCBBD.....",
    ".....................DBBWWCCS.A..S.A..SCCCCBBD....",
    "....................DBBWWWAS...AS...AS...ACCBBD...",
    "...................DBBWWW.SA...SA...SA...SACCBBD..",
    "...................DBCWW.S..A.S..A.S..A.S..ACCBD..",
    "..................DBCWWWA....A....A....A....ACCBD.",
    "..................DBWWWS.A..S.A..S.A..S.A..S.CCBD.",
    "..................DBWWS...AS...AS...AS...AS..CCBD.",
    ".................DBCCSA...SA...SA...SA...SA...CCBD",
    ".................DBCC..A.S..A.S..A.S..A.S..A.SCCBD",
    ".................DBCC...A....A....A....A....A.CCBD",
    ".................DBCC..S.A..S.A..S.A..S.A..S.ACCBD",
    ".................DBCCAS...AS...AS...AS...AS...CCBD",
    "..................DBCSA...SA...SAAD.SA...SA..CCBD.",
    "..................DBCC.A.S..A.SAAADS..A.S..A.CCBD.",
    "..................DBCCC.A....AAAADA....A....ACCBD.",
    "...................DBCCS.A..SAAADS.A..S.A..SCCBD..",
    "...................DBBCC..ASAAAAS...AS...ASCCBBD..",
    "....................DBBCCCSAADDSA...SA...SCCBBD...",
    ".....................DBBCCCCADS..A.S..ACCCCBBD....",
    "......................DBBCCCCAC...A.CCCCCCBBD.....",
    ".......................DDBBCCCCCCCCCCCCCBBDD......",
    ".....................AAAADDBBBCCCCCCCBBBDD........",
    "....................AAAADD.DDDBBBBBBBDDD..........",
    "...................AAADDD.....DDDDDDD.............",
    "..................AAADD...........................",
    "...........GGbccbbDADD............................",
    "...........GGGccbbDDD.............................",
    "...........bGGGbbbDD..............................",
    ".........bcccGGGbbD...............................",
    "........bccccbGGGbD...............................",
    ".......bcccbbbbGGGD...............................",
    "......bcccbbbbbbGG................................",
    ".....bcccbbbbbbDD.................................",
    "...bccccbbbbbDDD..................................",
    "..bccccbbbbbDD....................................",
    ".bcccbbbbbbDD.....................................",
    "WWccbbbbbbDD......................................",
    "WWWbbbbbbDD.......................................",
    "bWWWbbbDDD........................................",
    "bbWWWbDD..........................................",
    "bbbWWWD...........................................",
    "DDDDWW............................................"
  ] };

  const birdie = { x: 7, y: -5, rows: [
    "...........KKKK.......",
    "......KKKKKBBBBK......",
    ".....KBBBBBCCCBK......",
    "....KBBCCCCCCCBK......",
    "...KBBCCCCCCCCBK......",
    "..KBCCCCCCCCCCBK......",
    ".KBCCCCWWCCCCSSK......",
    "KBCCCCCWWSSSSCBK......",
    ".KBCCSSSSWCCCCCBK.....",
    "..KSSCCCWWWCCCCBK.....",
    "...KBCCCCWWCCCCBK.....",
    "....KBCCCWWWCCCBK.....",
    "....KBBCCCWWCCCBKK....",
    ".....KBBCCWWWCCBRRK...",
    "......KBBCCWWCRGGGK...",
    ".......KBBCWRRYYYGGK..",
    "........KBRRRYYYYYGGK.",
    ".........KRRHGYYYGGGHK",
    "..........KKHGGGGGGGHK",
    "...........KHHGGGGGHHK",
    "............KHHGGGHHK.",
    ".............KHHHHHK..",
    "..............KHHHK...",
    "...............KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 19, 1, 1);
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
    const a = t * Math.PI / 24;
    const hit = Math.max(0, 1 - Math.abs(t - 24) / 5);
    tilt(racquet, 11, 43, .12 * hit - .045 * Math.cos(a));
    const height = Math.round(16 * (1 - Math.abs(t - 24) / 24) ** 2);
    tilt(birdie, 23, 13, .32 * Math.sin(a), Math.round(.45 * height), height - 6);
    if (hit > .7) shine(35, 25, 2, "Y");
    return canvas;
  };
})();
return badminton_16bit;
},
function(){
const talenttree_16bit = (() => {
  // 技能を解放　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", n: "#bcf4ff"
  };

  const skills = { x: -1, y: 0, rows: [
    ".........KKKKKKK.......................KKKKKKK.........",
    "......KKKKKKKKKKKKK.................KKKKKKKKKKKKK......",
    ".....KKKKKBBBBBKKKKK...............KKKKKBBBBBKKKKK.....",
    "....KKKSSSSSSSSSBBKKK.............KKKSSSSSSSSSBBKKK....",
    "...KKKSSSSSSSSSSSBBKKK...........KKKSSSSSSSSSSSBBKKK...",
    "..KKKSAAAAbbbbbSSSBBKKK.........KKKSAAAABBBBBSSSBBKKK..",
    ".KKKSAAAbcccWcbbbSSBBKK........KKKSAAABSSSASBBBSSBBKK..",
    ".KKSSAAccccWWWccbbSSBKKK.......KKSSAASSSSAAASSBBSSBKKK.",
    ".KKSAAcccccWWWcccbaSBBKK.......KKSAASSSSAAAAASSBDSBBKK.",
    "KKKSSAccccWWnWWccbbSBBKKK.....KKKSSASSSSAAAAAASBBSBBKKK",
    "KKDSSccccWWWnWWWccbSBBDKK.....KKDSSSSSSAAAAAAASSBSBBDKK",
    "KKDSScccWWWWnnWWWcbaBBDKK.....KKDSSSSSAAAAAAAAASBDBBDKK",
    "KKDSScccWWWWnnWWWcbaBBDKK.....KKDSSSSAAAAAAAAAAABDBBDKK",
    "KKDSSacWWWWnnnnWWWbaBBDKK.....KKDSSDSSAAAAAAAAABBDBBDKK",
    "KKDBSSccWWWnnnnWWbaBBBDKK.....KKDBSSSSSAAAAAAASBDBBBDKK",
    "KKKDBSaccWWnnnWWbbaBBDKKK.....KKKDBSDSSSAAAAAABBDBBDKKK",
    ".KKDBBaabcWnWWWbbaaBBDKK.......KKDBBDDBSAAAAABBDDBBDKK.",
    ".KKKDBBaaabWWWbaaaBBDKKK.......KKKDBBDDDBAAABDDDBBDKKK.",
    "..KKDDBBaaaaWaaaaBBDDKK.........KKDDBBDDDDADDDDBBDDKK..",
    "..KKKDDBBBBaaaBBBBDDKKK.........KKKDDBBBBDDDBBBBDDKKK..",
    "...KKKDDDDBBBBBDDDDKKK...........KKKDDDDBBBBBDDDDKKK...",
    "....KKKKDDDDDDDDDKKKK.............KKKKDDDDDDDDDKKKK....",
    ".....KKKKKDDDDDDKKKK...............KKKKKDDDDDDKKKK.....",
    ".......KKKDGGOODKK...................KKKDGGOODKK.......",
    "........KKDGGOODKK....................KKDGGOODKK.......",
    "........KKDGGOODKKKKKKKKKKKKKKKKKKKKKKKKDGGOODKK.......",
    "........KKDGGOODKKKKKKKKKKKKKKKKKKKKKKKKDGGOODKK.......",
    "........KKDGGOODDDDDDDDDDDDDDDDDDDDDDDDDDGGOODKK.......",
    "........KKDGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOODKK.......",
    "........KKDGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOODKK.......",
    "........KKDOOOOOOOOOOOOOOGGOOOOOOOOOOOOOOOOOODKK.......",
    "........KKDOOOOOOOOOOOOOOGGOOOOOOOOOOOOOOOOOODKK.......",
    "........KKDDDDDDDDDDDDDDDOOOOODDDDDDDDDDDDDDDDKK.......",
    "........KKKKKKKKKKKKKKGGGGGGGGGOOKKKKKKKKKKKKKKK.......",
    ".........KKKKKKKKKKKKGGGGGGGGGGGOOKKKKKKKKKKKKK........",
    ".................KKKGYYYYEEEEEGGGOOKKK.................",
    "................KKKGYYYERRRRREEEGGOOKK.................",
    "................KKGGYYRPPPPPRRREEGGOKKK................",
    "................KKGYYRPPPPFPPRRREFGOOKK................",
    "...............KKKGGYRPPPFFPPRRFFEGOOKKK...............",
    "...............KKHGGRRPPFFFPPFFFFEGOOHKK...............",
    "...............KKHGGRRRFFFPFFFFFREMOOHKK...............",
    "...............KKHGGRRFFFFFFFFFRREMOOHKK...............",
    "...............KKHGGMFFFFFFFFFFREEMOOHKK...............",
    "...............KKHOGGRRRRRRRFFRREMOOOHKK...............",
    "...............KKKHOGMRRRRRRFRREEMOOHKKK...............",
    "................KKHOOMMERRRFFEEEMMOOHKK................",
    "................KKKHOOMMMEEFEEMMMOOHKKK................",
    ".................KKHHOOMMMMMMMMMOOHHKK.................",
    ".................KKKHHOOOOMMMOOOOHHKKK.................",
    "..................KKKHHHHOOOOOHHHHKKK..................",
    "...................KKKKHHHHHHHHHKKKK...................",
    "....................KKKKKHHHHHKKKKK....................",
    "......................KKKKKKKKKKK......................",
    "........................KKKKKKK........................"
  ] };

  const fire = { x: 30, y: 1, rows: [
    ".........KKKKK.........",
    "......KKKOOOOOKKK......",
    ".....KGGGGGGMGGOOK.....",
    "....KGGGOOOOMMGGOOK....",
    "...KGYOOOOOMMMOJGOOK...",
    "..KGYOOOOOOMMGMOJGOOK..",
    ".KGGOOOOOOMMMGMMOJGOK..",
    ".KGYOOOMOOMMGGGMOJJOOK.",
    ".KGGOOMMOMMMGGGMMJJOOK.",
    "KHGOOOMMGMMGGGGGMOJOOHK",
    "KHGHOMMGGGMGYGGGMMJHOHK",
    "KHGHOMMGGGGGYYGGGMJHOHK",
    "KHGHMMGGGGGYYYGGGMMHOHK",
    "KHOGJMMGGGGYYYYGGMMOOHK",
    ".KHOHJMMGGGYYYYGMMHOHK.",
    ".KHOHHJMGGYYYYYGMHHOHK.",
    "..KHOHHJMGYYYYGMMHOHK..",
    "..KHHOHHHMMMYYGMHOHHK..",
    "...KHHOHHHHHMMMHOHHK...",
    "....KHHHHOHHHOHHHHK....",
    ".....KKHHHHHHHHHKK.....",
    ".......KKHHHHHKK.......",
    ".........KKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 7, 1, 1);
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
    const k = (t + 36) % 60;
    paint(skills);
    const n = Math.round(Math.min(45, Math.max(0, (k - 5) * 1.8), (60 - k) * 6));
    for (let j = 0; j < n; j++) {
      const x = 26 + Math.min(15, Math.max(0, j - 13));
      const y = 42 - Math.min(13, j) - Math.max(0, j - 28);
      disk(x, y, 1, "Y");
      if (n - j < 3) dot(x, y, "W");
    }
    if (k > 25 && k < 55) paint(fire);
    if (k > 26 && k < 36) shine(37, 7, 3);
    return canvas;
  };
})();
return talenttree_16bit;
},
function(){
const contrast_16bit = (() => {
  // 画面の明るさ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const monitor = { x: -2, y: 1, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK...",
    "..KKKnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnbKKK..",
    ".KKKbnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnbbKKK.",
    "KKKbcccccccccccccccccccccccccccccccccccccccccccccccbbKKK",
    "KKacccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaaaaaaaacbaKK",
    "KKaccaaaaaaaaaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaaaaaaaacbaKK",
    "KKaccaaaaaaaaaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbbaKK",
    "KKKabcccccccccccccccccccccccccccccccccccccccccccccbbaKKK",
    ".KKKabcccccccccccccccccccccccccccccccccccccccccccbbaKKK.",
    "..KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK..",
    "...KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK...",
    "....KKKKKKKKKKKKKKKDSSSSSSSSSSSSSSSBDKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKDSSSSSSSSSSSSSSSBDKKKKKKKKKKKKKK.....",
    ".............KKKKKKDSSSSSSSSSSSSSSSBDKKKKKK.............",
    "............KKKKKKKDBSSSSSSSSSSSSSBBDKKKKKKK............",
    "...........KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK...........",
    "..........KKKBWWWWWWWWWWWCCCCCCCCCCCCCCCCCBKKK..........",
    "..........KKDBAAAAAAAAAAAAAAAAAAAAAAAAAAABBDKK..........",
    "..........KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK..........",
    "...........KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............."
  ] };

  const sun = { x: 18, y: 11, rows: [
    "......KKKKK......",
    "....KKOOOOOKK....",
    "...KOGGGGGOOOK...",
    "..KGYYYYYGGGOOK..",
    ".KGYYFFFYYGGGOJK.",
    ".KGYYFFFYYGGGOOK.",
    "KGGYYYYYYYGGGGOK.",
    "KGGGYYYYYGGGGGOJK",
    "KGGGGGGGGGGGGGOJK",
    "KJGGGGGGGGGGGOOJK",
    ".KGGGGGGGGGGGOJK.",
    ".KJGGGGGGGGGOOJK.",
    ".KJJOGGGGGOOOJJK.",
    "..KJJJOOOOOJJJK..",
    "...KJJJJJJJJJK...",
    "....KKKJJJKKK....",
    ".......KKK......."
  ] };

  const slider = { x: 5, y: 28, rows: [
    "....KKK....",
    "...KAAAK...",
    "..KCCCAAK..",
    ".KCWWCCAAK.",
    "KBACCCAAABK",
    "KBAAAAAAABK",
    "KBBAAAAABBK",
    ".KBBAAABBK.",
    "..KBBBBBK..",
    "...KBBBK...",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 8, 1, 1);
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const light = (1 + Math.cos(t * Math.PI / 30)) / 2;
    paint(monitor);
    const levels = ["a", "b", "c", "d", "n"];
    for (let y = 8; y <= 29; y++) {
      const i = Math.min(4, Math.floor(3.3 * light + (y - 8) / 17));
      span(4, y, 44, levels[i]);
    }
    const x = Math.round(31 * light);
    span(10, 32, 32, "B");
    span(10, 32, x, "Y");
    span(10, 33, x, "G");
    paint(slider, x);
    if (light > .23) {
      const reach = Math.round((light - .23) * 4);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        for (let r = 7; r <= 7 + reach; r++) {
          const u = 26 + Math.round(r * Math.cos(a));
          const v = 19 + Math.round(r * Math.sin(a));
          disk(u, v, 1, "O");
          dot(u, v, r === 7 + reach ? "Y" : "G");
        }
      }
      paint(sun);
    } else {
      disk(26, 19, 6, "H");
      disk(26, 18, 5, "O");
      disk(25, 17, 3, "G");
    }
    if (light > .92) shine(23, 16, 2);
    return canvas;
  };
})();
return contrast_16bit;
}
]);
