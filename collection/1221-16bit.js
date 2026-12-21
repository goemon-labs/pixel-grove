window.pixelBatch("1221-16bit",[
function(){
const protractor_16bit = (() => {
  // 分度器　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", C: "#dbf1ff", W: "#fffef9", a: "#183783",
    b: "#196da1", c: "#128fea", d: "#2d99db", n: "#9afaff",
    x: "#8addffce"
  };

  const arc = { x: -2, y: -2, rows: [
    "........................KKKKKKKKK........................",
    "....................KKKKKKKKKKKKKKKKK....................",
    ".................KKKKKKKKdddddddKKKKKKKK.................",
    "...............KKKKKKddddnnnnnnnddddKKKKKK...............",
    ".............KKKKKdddnnnnbnnannbnnnndddKKKKK.............",
    "............KKKKddnnnnbWWbxxaxxbnnbnnnnddKKKK............",
    "...........KKKddnnnaWWbWWbxxaxxbxxbxnannnddKKK...........",
    ".........KKKKddWbWWaWWWbxbxxaxxbxbxxxannbnddKKKK.........",
    "........KKKKdnWWbWWWaxxbxxxxaxxxxbxxaxxbnnnndKKKK........",
    ".......KKKddnbWWxbxxaxxxxxxxaxxxxxxxaxxbxxnbnddKKK.......",
    ".......KKddnWWbxxbxxxaxxxxxxaxxxxxxaxxbxxxbnnnddKK.......",
    "......KKKdnaWWxbxxxxxaxxxxxxxxxxxxxaxxxxxbxxnandKKK......",
    ".....KKKdnnWaxxxxxxxxxxxxxKKKKKxxxxxxxxxxxxxannndKKK.....",
    "....KKKdnbWWWaxxxxxxxxKKKKKKKKKKKKKxxxxxxxxaxxnbndKKK....",
    "....KKddnWbWxxaxxxxxKKKKKKK...KKKKKKKxxxxxaxxxbnnddKK....",
    "...KKKdnWWWbxxxaxxxKKKK...........KKKKxxxaxxxbxxnndKKK...",
    "...KKdnbWWxxxxxxxxKKK...............KKKxxxxxxxxxnbndKK...",
    "..KKKdnWbbxxxxxxxKKK.................KKKxxxxxxxbbnndKKK..",
    "..KKdnnnxxbxxxxxKKK...................KKKxxxxxbxxnnndKK..",
    "..KKdnaaxxxxxxxKKK.....................KKKxxxxxxxaandKK..",
    ".KKKdnnxaaxxxxKKK.......................KKKxxxxaaxnndKKK.",
    ".KKdnnxxxxaaxxKK.........................KKxxaaxxxxnndKK.",
    ".KKdnbbxxxxxxKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKxxxxxxbbndKK.",
    "KKKdnnxbbxxxxKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKxxxxbbxnndKKK",
    "KKdnWWWWWWWWWWWWWWWWWWWWWWWcCcWWWWWWWWWWWWWWWWWWWWWWWndKK",
    "KKdnbbbbnnnnnnnnnnnnnnnnnnncCcnnnnnnnnnnnnnnnnnnnbbbbndKK",
    "KKdnnnnnnnnnnnnnnnnnnnnnnnncCcnnnnnnnnnnnnnnnnnnnnnnnndKK",
    "KKdnccccccccnnnnnnnnnnnnnnncccnnnnnnnnnnnnnnnccccccccndKK",
    "KKdddddddddddddddddddddddddcccdddddddddddddddddddddddddKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 22, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    paint(arc);
    const a = Math.PI * pulse(t, 3, 42, 52, 53);
    if (t > 3 && t < 43) {
      arc.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = arc.x + i, y = arc.y + j;
          if (row[i] === "K" || row[i] === "." || row[i] === "a") continue;
          const s = Math.abs(Math.atan2(26 - y, 26 - x) - a);
          if (s < .16) dot(x, y, s < .09 ? "W" : "C");
        }
      });
    }
    return canvas;
  };
})();
return protractor_16bit;
},
function(){
const artpalette_16bit = (() => {
  // 絵の具パレット　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#703422", J: "#9c4926",
    O: "#c36b32", T: "#e99147", G: "#ffcf17", Y: "#fff27a",
    I: "#ffc779", F: "#ffe6a9", V: "#154336", N: "#237942",
    U: "#2ac953", L: "#adec55", a: "#202e63", b: "#2a56ae",
    c: "#0c70ed", d: "#64ceff", f: "#49266a", g: "#7241b1",
    h: "#9c6cfa", i: "#cbb7ff", r: "#de4180"
  };

  const wood = { x: -2, y: -2, rows: [
    ".......................KKKKKKKKK........................",
    "....................KKKKKKKKKKKKKKKKKKK.................",
    "................KKKKKKKKOOOOOOOKKKKKKKKKK...............",
    "..............KKKKKKKOOOTTTTTTTOOOOOOOKKKKK.............",
    "............KKKKKOOOOTTTFFIIIIITTTTTTOOOKKKKK...........",
    "...........KKKKOOOTTTFFFIIIIIIIIIIIIITTOOOKKKKK.........",
    ".........KKKKOOOTTFFFIIIIIIIIIIIIIIIIIITTOOOKKKK........",
    ".......KKKKKOOTFFFIIIIIIIIIIIIIIIIIIIIIIITTOOOKKK.......",
    "......KKKKOOOFFFFIIIIIIIIIIIIIIIIIIIIIIIIIITTOOKKK......",
    ".....KKKOOOTFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIITOOKKK.....",
    "....KKKOOTIFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITOOKKK....",
    "....KKOOTFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITOOKK....",
    "...KKKOTFFFFIIIIIIIIIIIIIIIITTTTIIIIIIIIIIIIIIIIOOKKK...",
    "...KKOOTFFIIIIIIIIIIIIIIIITTTTTTTTTTIIIIIIIIIIIIIOOKKK..",
    "..KKKOTIIIIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTOOKKK.",
    ".KKKOTIIIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOKK.",
    ".KKOTIIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOKK.",
    "KKKOTIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOKK.",
    "KKOTIIIIIIIIIIIIIITTTTTTTTTTTTTOOTTTTTTTTTTTTTTTTTTOOKKK",
    "KKOTIIIIIIIIIIIIITTTTTTTTTTOOOOTTTTIITTTTTTTTTTTTTTTOOKK",
    "KKOTIIIIIIIIIIIIITTTTTTOOOOTTTTTIIITTTTTTTTTTTTTTTTTOOKK",
    "KKOTIIIIIIIIIIIITTTTTOOTTTTTIIIITTTTTTTTTTTTTTTTTTTTOOKK",
    "KKOOIIIIIIIIIIITTTTTTTTTTIIITTTTTOOTTTTTTIITTTTTTTTTOOKK",
    "KKOOIIIIIIIIIITTTTTTTTTIITTTTOOOOTTTTTTIITTTTTTTTTTOOOKK",
    "KKHOIIIIIIIIITTTHHHTTTTTTTOOOTTTTTTTIIITTTTTTTTTTTTOOHKK",
    "KKHOIIIIIIIIITHHHHHHHTTTTTTTTTTTTTIITTTTTTTTTTTTTTOOOKKK",
    "KKHOTIIIIIIIIHHHKKKHHHTTTTTTTTTTIITTTTTTTTTTTTTTTTOOHKK.",
    "KKHOOTIIIIIIIHHKKKKKHHTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOHKK.",
    "KKKOOTTIIIIIIHKKK.KKKHTTTTOOTTTTTTTTTTTTTTTTTTTTOOOHKKK.",
    ".KKOOOTTIIIIHHKK...KKHHTTOOOOOOTTTTTTTTTTTTTTTTTOOOHKK..",
    ".KKHOOTTTTIIHKKK...KKKHTOOOHHOOOTTTTTTTTTTTTTTTOOOHHKK..",
    ".KKHHOOTTTTTHKK.....KKHOOOHHHHHOTTTTTTTTTTTTTTOOOHHKKK..",
    ".KKKHHOTTTTTTKKK...KKKTOOHHHHHHOOTTTTTTTTTTTOOOOHHHKK...",
    "..KKHHOOTTTTTHKK...KKHTOOHHHKHHHOOTTTTTTTTOOOOHHHHKKK...",
    "..KKKHHOOTTTTHKKK.KKKHTOOHHKKKHHOOOOOOOOOOOOOHHHHKKK....",
    "...KKKHHOOTTTTHKKKKKHTTOOHHKKKKHHHOOOOOOOOOHHHHHKKK.....",
    "....KKKHHOOOTTTTKKKTTTTOOHHKKKKKHHHHOOOHHHHHHHKKKK......",
    ".....KKHHHOOOTTTTTTTTTTOOHHKK.KKHHHHHHHHHHHHHKKKK.......",
    ".....KKKHHHHOOTTTTTTTTOOHHHKK.KKKHHHHHHHHHHKKKK.........",
    "......KKKHHHHOOOOTTTOOOHHHHKK..KKKKHHHHKKKKKKK..........",
    ".......KKKHHHHHOOOOOOOHHHHKKK...KKKKKKKKKKKK............",
    "........KKKHHHHHHHHHHHHHHHKK......KKKKKK................",
    ".........KKKKHHHHHHHHHHHHKKK............................",
    "..........KKKKKHHHHHHHHHKKK.............................",
    "............KKKKKKKKKKKKKK..............................",
    "..............KKKKKKKKKKK..............................."
  ] };

  const red = { x: 3, y: 12, rows: [
    "....EEEEE....",
    "..RRRRRRREE..",
    ".RPWWWPRRREE.",
    "RPPWWWPPRRRE.",
    "RRPPPPPRRRREM",
    "RRRRRRRRRRREM",
    "MRRrrrRRRREEM",
    ".MrrrrrRREEM.",
    ".MMrrrEEEMMM.",
    "..MMMMMMMMM..",
    ".....MMM....."
  ] };

  const amber = { x: 12, y: 5, rows: [
    "...TTTTTO....",
    ".TYYYYYTTTO..",
    "TYYFWWWYTTTO.",
    "TTYYYYYTTTTOJ",
    "TTTTTTTTTTTOJ",
    "JTTTTTTTTTOJJ",
    ".JJTTTTTOJJJ.",
    "..JJJJJJJJJ..",
    ".....JJJ....."
  ] };

  const yellow = { x: 24, y: 3, rows: [
    "...GGGGGT....",
    ".GYYYYYGGGT..",
    "GYYWWWYYGGGT.",
    "GGYYYYYGGGGTO",
    "GGGGGGGGGGGTO",
    "OGGGGGGGGGTOO",
    ".OOGGGGGTOOO.",
    "..OOOOOOOOO..",
    ".....OOO....."
  ] };

  const green = { x: 36, y: 7, rows: [
    "....NNN....",
    ".UUUUUUUN..",
    ".ULWWLLUNN.",
    "UULWWLLUUN.",
    "UULLLLLUUNV",
    "UUUUUUUUUNV",
    "VUUUULLUNNV",
    ".UUUUUUUNV.",
    ".VVVNNNVVV.",
    "..VVVVVVV..",
    "....VVV...."
  ] };

  const blue = { x: 38, y: 17, rows: [
    "....bbb....",
    ".cccccccb..",
    ".cdWWddcbb.",
    "ccdWWddccb.",
    "ccdddddccba",
    "cccccccccba",
    "accccddcbba",
    ".cccccccba.",
    ".aaabbbaaa.",
    "..aaaaaaa..",
    "....aaa...."
  ] };

  const violet = { x: 30, y: 23, rows: [
    "...hhhgg...",
    ".hiiiiihg..",
    "hhiWWiihhg.",
    "hhiiiiihhgf",
    "hhhhhhhhhgf",
    "fhhhhhhhgff",
    ".ffhhhggff.",
    "..fffffff..",
    "....fff...."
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
    paint(wood);
    [red, amber, yellow, green, blue, violet].forEach((part, i) => {
      const k = t - i * 7;
      const lift = pulse(k, 3, 7, 8, 13);
      const dip = pulse(k, 0, 2, 2, 4) + pulse(k, 12, 14, 14, 18);
      const swell = lift - dip * .48;
      const x = part.x + Math.floor(part.rows[0].length / 2);
      const y = part.y + part.rows.length - 1;
      stretch(part, x, y, 1 - .13 * swell, 1 + .29 * swell);
    });
    return canvas;
  };
})();
return artpalette_16bit;
},
function(){
const crayon_16bit = (() => {
  // クレヨン　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#9b1136", E: "#cd1737",
    R: "#fa3745", P: "#ff7371", I: "#ffada0"
  };

  const wax = { x: -2, y: -2, rows: [
    "...........................................KKKKKK...",
    ".....................................KKKKKKKKKKKKK..",
    "..................................KKKKKKKKKKEEEMKKK.",
    ".................................KKKKKEEEEPPPREEEKKK",
    "................................KKKEEEPPPIIIIREEEEKK",
    "...............................KKKEPPPIIIIIIIREEEEKK",
    "..............................KKKEPPPPIIIIRRRREEEMKK",
    ".............................KKKMMPPPPPPRRRRREEEEMKK",
    "............................KKKMMMMPPPRRRRRRREEEMKKK",
    "...........................KKKMPIMMMPRRRRRRRREEEMKK.",
    "..........................KKKMPIIIMMMMRRRRRREEEEMKK.",
    ".........................KKKMEIIIIIMMMMRRRREEEEMMKK.",
    "........................KKKMMMEIIIPRMMMMRREEEEEMMKK.",
    ".......................KKKMPIMMEIPPPRMMMMEEEEEMMMKK.",
    "......................KKKMPIIIMMEPPPPRMMMMEEEEMMKKK.",
    ".....................KKKMPIIIIIMMMPPPPRMMMPEEMMMKK..",
    "....................KKKMPIWWIIPPMMMPPPPRMMMPEMMMKK..",
    "...................KKKMPIWWWIPPPPMMMPPPPRMMMMMMKKK..",
    "..................KKKMPIWWWIPPPPPPMMMPPRRRMMMMKKK...",
    ".................KKKMPIWWWIPPPPPPPPMMMRRRRMMMMKK....",
    "................KKKMPIWWWIPPPPPPPPPPMMMRRMMMMMKK....",
    "...............KKKMPIWWWIPPPPPPPPPPPRMMMMMMKKKKK....",
    "..............KKKMPIWWWIPPPPPPPPPPPRRRMMMMKKKKK.....",
    ".............KKKMPIWWWIPPPPPPPPPPPRRRRMMMMKK........",
    "............KKKMPIWWWIPPPPPPPPPPPRRRRMMMMMKK........",
    "...........KKKMPIWWWIPPPPPPPPPPPRRRRMMMKKKKK........",
    "..........KKKMPIWWWIPPPPPPPPPPPRRRRMMMKKKKK.........",
    ".........KKKMPIWWWIPPPPPPPPPPPRRRRMMMKKK............",
    "........KKKMPIWWWIPPPPPPPPPPPRRRRMMMKKK.............",
    ".......KKKMEIIWWIPPPPPPPPPPPRRRRMMMKKK..............",
    "......KKKMMMEIIIPPPPPPPPPPPRRRRMMMKKK...............",
    ".....KKKMPIMMEIPPPPPPPPPPPRRRRRMMKKK................",
    "....KKKMRIIIMMEPPPPPPPPPPRRRRRMMKKK.................",
    "...KKKERMRIIIMMMPPPPPPPPRRRRRMMKKK..................",
    "..KKKERPPMRIPPMMMPPPPPPRRRRRMMKKK...................",
    ".KKKERPPPPMRRPPMMMPPPPRRRRRMMKKK....................",
    "KKKMRPPPPPRMRRPPMMMPPRRRRRMMKKK.....................",
    "KKERMPPPPRRRMRRPPMMMRRRRRMMKKK......................",
    "KKIPPMPPRRRRRRRRPPMMMRRRMMKKK.......................",
    "KKEIPPMRRRRRRRRRRPRMMMRMMKKK........................",
    "KKEEIPPMRRRRRRERRRRRMMMMKKK.........................",
    "KKMEEIPPMRRRREEERRRRRMMMKK..........................",
    "KKKMMEPPPMRREEEEERRRMMMMKK..........................",
    ".KKKMMEPPPMEEEEEEERMMKKKKK..........................",
    "..KKKMMMPPPMEEEEEMMMKKKKK...........................",
    "...KKKMMMPPPMEEEMMMKKK..............................",
    "....KKKMMMPPEMEMMMKKK...............................",
    ".....KKKMMMMMEMMMKKK................................",
    "......KKKMMMMMMMKKK.................................",
    ".......KKKMMMMMKKK..................................",
    "........KKKKKKKKK...................................",
    ".........KKKKKKK...................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const roll = Math.round(2 * Math.sin(t * Math.PI / 22));
    paint(wax, roll, roll);
    const seam = Math.round(3 * Math.sin(t * Math.PI / 22));
    const x = 17 + seam + roll, y = 32 + seam + roll;
    stroke(x, y, x + 15, y - 15, 1, "E");
    stroke(x, y + 1, x + 15, y - 14, 1, "R");
    return canvas;
  };
})();
return crayon_16bit;
},
function(){
const backpack_plain_16bit = (() => {
  // リュックサック　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", a: "#0e2452",
    b: "#1646a0", c: "#1077d7", d: "#32b9ff", n: "#9afaff"
  };

  const bag = { x: -2, y: -2, rows: [
    ".....................KKKKKKKKKK.....................",
    "....................KKKKKKKKKKKK....................",
    "...................KKKKKKKKKKKKKK...................",
    "..................KKKKKKKKKKKKKKKK..................",
    ".................KKKKKAAAAAAABKKKKK.................",
    "................KKKKKBBBBBBBBBBKKKKK................",
    "...............KKKKKBBBBKKKKBBBBKKKKK...............",
    "..............KKKKKKBBBKKKKKKBBBKKKKKK..............",
    ".............KKKabccccccccccccccbbaaKKK.............",
    "............KKKabccnnnnnnnnndccccbbaaKKK............",
    "...........KKKabcccnnnnnnnnnddccccbbaaKKK...........",
    "..........KKKabccnnddddddddddddccccbbaaKKK..........",
    ".......KKKKKabccnnnddcccccccccccccccbbaaKKKKK.......",
    "......KKKKKabccnnndKKKKKKKKKKKKKKccccbbaaKKKKK......",
    ".....KKKKKabccnnnSSSSSSSSSSSSSSSSSBcccbbaaKKKKK.....",
    "....KKKKKabccnnnAKKbbbbbbbbbbbbbbKKBcccbbaaKKKKK....",
    "...KKKKKabccnnnAKKbbccccccccccccbbKKBcccbbaaKKKKK...",
    "..KKKKKabcccnnAKKbbddddddddddddccbbKKBcccbbaaKKKKK..",
    ".KKKKKBabcccdAKKbbcddddddddddddcccbbKKBccbbaaBKKKKK.",
    ".KKKKBBabcccAKKbbccccccccccccccccccbbKKBcbbaaBBKKKK.",
    ".KKKKBBabcccKKbbccccccccccccccccccccbbKKcbbaaBBKKKK.",
    ".KKKKBDabccKKbbccccccccccccccccccccccbbKKbbaaDBKKKK.",
    ".KKKKBDabcKKbbccccccccccccccccccccccccbbKKbaaDBKKKK.",
    ".KKKKBDabcKbbccccccccccccccccccccccccccbbKbaaDBKKKK.",
    ".KKKKBDabcKbbccccccccccccccccccccccccccbbKbaaDBKKKK.",
    ".KKKKBDabcKbbccccccccccccccccccccccccccbbKbaaDBKKKK.",
    ".KKKKBDabcKbbccccccccccccccccccccccccccbbKbaaDBKKKK.",
    ".KKKKBDabcKbbccccccccccccccccccccccccccbbKbaaDBKKKK.",
    ".KKKKBDabcKbbccccccccccccccccccccccccccbbKbaaDBKKKK.",
    ".KKKKBDabcKbbccaaaaaaaaaaaaaaaaaaaaaaccbbKbaaDBKKKK.",
    ".KKKKaaaacKbbcaddddddddddddddddddddccacbbKbaaaaKKKK.",
    ".KKKabbbaaKbbadWWWWWWWWWddddddddddddcaabbKabbbaaKKK.",
    "KKKcccccccKbaddWWWWWWWWWdddddddddddddcaabKcccccccKKK",
    "KKacccccccKKcddddddddddddddddddddddddccaKKcccccccaKK",
    "KKacccccccKKcddddddddddddddddddddddddccaKKcccccccaKK",
    "KKabbbbbbbKKcKAAAAAAAAAAAAAAAAAABBAAAKKaKKbbbbbbaaKK",
    "KKabbbbbbbKKcKKKKKKKKKKKKKKKKKKCCBBKKKKaKKbbbbbbaaKK",
    "KKabbbbbbbKKcccddddddddddddddddCCBBccccaKKbbbbbbaaKK",
    "KKabbbbbbbaKcccccccccccccccccccCCBBccccaKbbbbbbbaaKK",
    "KKabbbbbbbaKcccccccccccccccccccCCBBccccaKbbbbbbbaaKK",
    "KKabbbbbbbaKcccccccccccccccccccBBBBccccaKbbbbbbbaaKK",
    "KKabbbbbbbaKccccccccccccccccccccBBcccccaKbbbbbbbaaKK",
    "KKabbbbbbbaKbcccccccccccccccccccccccccbaKbbbbbbbaaKK",
    "KKabbbbbbbaKbbcccccccccccccccccccccccbbaKbbbbbbbaaKK",
    "KKaabbbbbaaKabbcccccccccccccccccccccbbaaKabbbbbaaaKK",
    "KKaaabbbaaaaKabbbbbbbbbbbbbbbbbbbbbbbaaKaaabbbaaaaKK",
    "KKKaaaaaaaaaaKabbbbbbbbbbbbbbbbbbbbbaaKaaaaaaaaaaKKK",
    ".KKKaaaaaaKaaaKaaaaaaaaaaaaaaaaaaaaaaKaaaKaaaaaaKKK.",
    "..KKKaaaaKKKaaaKKKKKKKKKKKKKKKKKKKKKKaaaKKKaaaaKKK..",
    "...KKKKKKKKKKaaaabbbbbbbbbbbbbbbbbaaaaaKKKKKKKKKK...",
    "....KKKKKK.KKKaaaaaaaaaaaaaaaaaaaaaaaaKKK.KKKKKK....",
    "............KKKaaaaaaaaaaaaaaaaaaaaaaKKK............",
    ".............KKKaaaaaaaaaaaaaaaaaaaaKKK.............",
    "..............KKKKKKKKKKKKKKKKKKKKKKKK..............",
    "...............KKKKKKKKKKKKKKKKKKKKKK..............."
  ] };

  const pull = { x: -1, y: -1, rows: [
    ".KKKK..",
    "KWWAAK.",
    "KWWAABK",
    "KWWAABK",
    "KWWAABK",
    "KWKKABK",
    "KWKKABK",
    "KAKKABK",
    "KBBBBBK",
    ".KBBBK.",
    "..KKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 9, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const open = pulse(t, 4, 22, 32, 51);
    const x = Math.round(35 - open * 22);
    const y = 12 + Math.max(0, x - 31, 16 - x);
    paint(bag);
    for (let i = x; i < 37; i++) {
      const z = 12 + Math.max(0, i - 31, 16 - i);
      const gap = Math.round(4 * open * Math.sin(Math.PI * (i - x) / (37 - x)));
      for (let j = 0; j <= gap; j++) dot(i, z + j, "K");
      dot(i, z + gap + 1, "S");
    }
    const swing = Math.sin(t * Math.PI / 6) * Math.min(1, 5 * open, 5 - 5 * open);
    bend(pull, (j) => x - 2 + swing * j * .3, y);
    return canvas;
  };
})();
return backpack_plain_16bit;
},
function(){
const suitcase_16bit = (() => {
  // スーツケース　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", W: "#fffef9", H: "#692125", J: "#af3919",
    O: "#e45e18", T: "#ff8b19", G: "#ffac27", I: "#ffcb63",
    F: "#fff3ba"
  };

  const handle = { x: 6, y: -2, rows: [
    "...KKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKDDDDDDDDDDDDDDDDDDKKK.",
    "KKKDAAAAAAAAAAAAAAAAAADKKK",
    "KKKBBBSSSSSSSSSSBBBBBBDKKK",
    "KKKDBBBBBBBBBBBBBBBBBDDKKK",
    "KKKKDDDDDDDDDDDDDDDDDDKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKBAASBKKKKKKKKBAASBKK..",
    "..KKBBBBBKKKKKKKKBBBBBKK..",
    "..KKBBBBBKK....KKBBBBBKK..",
    "..KKBAASBKK....KKBAASBKK..",
    "..KKBAASBKK....KKBAASBKK..",
    "..KKBAASBKK....KKBAASBKK..",
    "..KKBAASBKK....KKBAASBKK..",
    "..KKBAASBKK....KKBAASBKK..",
    "..KKBAASBKK....KKBAASBKK..",
    "..KKBAASBKK....KKBAASBKK..",
    "..KKBAASBKK....KKBAASBKK..",
    "..KKBAASBKK....KKBAASBKK..",
    "..KKBAASBKK....KKBAASBKK..",
    "..KKBSSSBKK....KKBSSSBKK..",
    "..KKBBSBBKK....KKBBSBBKK..",
    "..KKKBBBKKK....KKKBBBKKK..",
    "...KKKKKKK......KKKKKKK...",
    "....KKKKK........KKKKK...."
  ] };

  const shell = { x: -2, y: 8, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "...KKKJJKKKJJJBBBBDOOOOOOOOOOOOOOOODBBBKKK..",
    "..KKKJJJKKKJJBAABDDFFFFFFIIIIIIIIIIDDBBBKKK.",
    ".KKKJJJJKKKJBAAADDDWWWWWWWWIIIIIITTDDDBBBKKK",
    "KKKJJJOOKKKBAAABDDDWWWWWWWWIIIIIITTDDDDBBBKK",
    "KKHDDJOOKKBBAABDDDGGGGGGGGGGGGGGGTTDDDDDBBKK",
    "KKDDDDOOKKBBBBDDDGGGGGGGGGGGGGGGGGTTDDDDDBKK",
    "KKDDDDOOKKBBBDDDGGGGGGGGGGGGGGGGGGTTTDDDDDKK",
    "KKDDDDOOKKDDDDDGTTJTTTTJTTTTJTTTGJTTTTDDDDKK",
    "KKDDDDOOKKDDDDGTTJOITTJOITTJOITTJOITTTODDDKK",
    "KKDDDDOOKKHTOTTTTJOITTJOITTJOITTJOITTTOOOHKK",
    "KKHDDJOOKKHTOTTTTJOITTJOITTJOITTJOITTTOOOHKK",
    "KKHJJJOOKKHTOTTTTJOITTJOITTJOITTJOITTTOOOHKK",
    "KKHJJJOOKKHTOTTTTJOITTJOITTJOITTJOITTTOOOHKK",
    "KKHJJJOOKKHTOTTTTJOITTJOITTJOITTJOITTTOOOHKK",
    "KKHJJJOOKKHTOTTTTJOITTJOITTJOITTJOITTTOOOHKK",
    "KKHDDDDOKKHTOTTTTJOITTJOITTJOITTJOITTTOOOHKK",
    "KKHBBDDOKKHTOTTTTJOITTJOITTJOITTJOITTTOOOHKK",
    "KKHBBDDOKKHTOTTTTJOITTJOITTJOITTJOITTTOOOHKK",
    "KKHBBDDOKKHTOTTTTJOITTJOITTJOITTJOITTTOOOHKK",
    "KKHBBDDOKKHTOTTTTJOITTJOITTJOITTJOITTTOOOHKK",
    "KKHDDDDOKKHTOTTTTJOITTJOITTJOITTJOITTTOOOHKK",
    "KKHDDDDOKKHTOTTTTJOITTJOITTJOITTJOITTTOOOHKK",
    "KKHJJJOOKKHTOTTTTJOITTJOITTJOITTJOITTTOOOHKK",
    "KKHJJJOOKKHTOTTTTJOITTJOITTJOITTJOITTTOOOHKK",
    "KKHJJJOOKKHTOTTTTJOITTJOITTJOITTJOITTTOOOHKK",
    "KKHDDJOOKKHTOTTTTJOITTJOITTJOITTJOITTTOOOHKK",
    "KKDDDDOOKKHTOTTTTJOOTTJOOTTJOOTTJOOTTTOOOHKK",
    "KKDDDDOOKKDDDDTTTJJJTTJJJTTJJJTTJJJTTTODDDKK",
    "KKDDDDOOKKDDDDDTTTJTTTTJTTTTJTTTTJTTTODDDDKK",
    "KKDDDDOOKKDBBDDDTTTTTTTTTTTTTTTTTTTTODDDDDKK",
    "KKDDDDOOKKDBBBDDDTTTTTTTTTTTTTTTTTTOODDDDDKK",
    "KKDDDDOOKKDDBBBDDDOOOOOOOOOOOOOOOOOODDDDDDKK",
    "KKKDDJOOKKDDDBBBDDDOOOOOOOOOOOOOOOODDDDDDDKK",
    ".KKKHJJJKKKDDDBBBDDTTTTTTTTTTTTTTTTDDDDDDDKK",
    "..KKKHJJKKKJDDDBBDDOOOOOOOOOOOOOOOODDDDDDKKK",
    "...KKKHHHHHHHDDDDDDHHHHHHHHHHHHHHHHDDDDKKKK.",
    "....KKDSSDDDDKKKKKKKKKKKKKKKKKDSSDDDDKKKKK..",
    "....KKDSSDDDDKKKKKKKKKKKKKKKKKDSSDDDDKKK....",
    "....KKKSSDDDKKK.............KKKSSDDDKKK.....",
    ".....KKKDDDKKK...............KKKDDDKKK......",
    "......KKKKKKK.................KKKKKKK.......",
    ".......KKKKK...................KKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 13, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const low = pulse(t, 5, 10, 41, 46);
    const high = pulse(t, 14, 19, 32, 37);
    const extension = Math.round(3 * low + 2 * high);
    paint(handle, 0, -extension);
    paint(shell);
    return canvas;
  };
})();
return suitcase_16bit;
},
function(){
const desklamp_16bit = (() => {
  // 電気スタンド　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", T: "#ff8c22",
    G: "#ffbd2b", Y: "#fff076", F: "#fffbd0", V: "#12482e",
    N: "#18733a", U: "#39ad32", L: "#91df38"
  };

  const foot = { x: -2, y: 15, rows: [
    ".....KKKK..........................",
    "...KKKKKKKK........................",
    ".KKKKKBBKKKK.......................",
    "KKKKBBBBDDKKK......................",
    "KKBBBBBBDDDKK......................",
    "KKKBWAABBDDKKK.....................",
    ".KKBAWAABDDDKK.....................",
    ".KKKAWAABBDDKKK....................",
    "..KKBAWAABDDDKK....................",
    "..KKKAWAABBDDKKK...................",
    "...KKBAWAABDDDKKK..................",
    "...KKKAWAABBDDDKK..................",
    "....KKBAWAABBDDKKK.................",
    "....KKKAAWAABDDDKK.................",
    ".....KKBAWAABBDDKKK................",
    ".....KKKBAWAABDDDKKK...............",
    "......KKKAWAABBDDDKK...............",
    ".......KKBAWAABBDDKKK..............",
    ".......KKKAWAAABDDDKK..............",
    "........KKBAWAABBDDKKK.............",
    "........KKKBAAAABDDDKK.............",
    ".........KKBAAAABBDDKKK............",
    ".........KKKBAAAABDDDKK............",
    ".....KKKKKKKBAAAABBDDKKKKKKKK......",
    "...KKKKKKKKKUBAAAABBKNKKKKKKKKKK...",
    "..KKKKUUUUUUUBAAAASBKUUUUUUNKKKKK..",
    ".KKKUUUUULLLLKBAAABBKUUUUUUUUNNKKK.",
    "KKKUUULLLLLLLLKBBBBKUUUUUUUUUUNNKKK",
    "KKNNUULLLLLLUUUKKKKUUUUUUUUUUNNNNKK",
    "KKVNNNUUUUUUUUUUUUUUUUUUUUUNNNNNVKK",
    "KKKVNNNNNNNNUUUUUUUUUNNNNNNNNNNVKKK",
    "KKBVVVVNNNNNNNNNNNNNNNNNNNNNVVVVKK.",
    "KKKBBVVVVVVVVNNNNNNNNNVVVVVVVVBKKK.",
    ".KKKBBBBVVVVVVVVVVVVVVVVVVVBBBKKK..",
    "..KKKBBBBBBBBVVVVVVVVVBBBBBBBKKK...",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const arm0 = { x: -1, y: -3, rows: [
    "........................KKKKK.....",
    "......................KKKKKKKKK...",
    ".....................KKKKDDDKKKK..",
    "....................KKKDDAAADDKKK.",
    "..................KKKKDDWWWAADDKK.",
    ".................KKKKBDWWWWWAADKKK",
    "...............KKKKBBDBAWWWAAABDKK",
    "..............KKKKBBADBAAAAAAABDKK",
    ".............KKKBBAAWDBBAAAAABBDKK",
    "...........KKKKBBAWWAADBBAAABBDKKK",
    "..........KKKKBAAWAAAADDBBBBBDDKK.",
    "........KKKKBBAWWAAABBBDDBBBDDKKK.",
    ".......KKKKBBAWAAAABBBDBKDDDKKKK..",
    ".....KKKKBBAWWAAABBBDDBKKKKKKKK...",
    "....KKKKBBAWAAAABBBDBKKKKKKKK.....",
    "..KKKKBBAAWAAAABBBDBKKKK..........",
    ".KKKKBBAWWAAABBBDDBKKK............",
    "KKKBBBAWAAAABBBDBKKKK.............",
    "KKBBAWWAAABBBBDBKKKK..............",
    "KKKAWAAAABBBDDBKKK................",
    ".KKAAAAABBBDBKKKK.................",
    ".KKAAABBBBDBKKKK..................",
    ".KKKKBBBDDBKKK....................",
    "..KKKKBDBKKKK.....................",
    "....KKKBKKKK......................",
    ".....KKKKK........................",
    "......KKK........................."
  ] };

  const arm1 = { x: -1, y: -2, rows: [
    "........................KKKKK.....",
    "......................KKKKKKKKK...",
    ".....................KKKKDDDKKKK..",
    "....................KKKDDAAADDKKK.",
    "...................KKKDDWWWAADDKK.",
    ".................KKKKBDWWWWWAADKKK",
    "...............KKKKKBDBAWWWAAABDKK",
    "..............KKKKBBADBAAAAAAABDKK",
    "............KKKKBBAAWDBBAAAAABBDKK",
    "...........KKKKBBAWWAADBBAAABBDKKK",
    ".........KKKKBBAAWAAAADDBBBBBDDKK.",
    ".......KKKKKBBAWWAAABBBDDBBBDDKKK.",
    "......KKKKBBAWWAAAABBDDBKDDDKKKK..",
    "....KKKKBBBAWAAAABBBDBKKKKKKKKK...",
    "..KKKKKBBAWWAAAABBDDBKKKKKKKK.....",
    ".KKKKBBAAWAAAABBBDBKKKK...........",
    "KKKBBBAWWAAAABBDDBKKKK............",
    "KKBBAWWAAAABBBDBBKKK..............",
    "KKKAWAAAABBBBDBKKKK...............",
    ".KKAAAAABBBDDBKKKK................",
    ".KKAAABBBBDBKKKK..................",
    ".KKKKBBBDDBKKKK...................",
    "..KKKKBDBBKKK.....................",
    "....KKKBKKKK......................",
    ".....KKKKKK.......................",
    "......KKK........................."
  ] };

  const arm2 = { x: -1, y: -1, rows: [
    ".........................KKKKK.....",
    ".......................KKKKKKKKK...",
    "......................KKKKDDDKKKK..",
    "....................KKKKDDAAADDKKK.",
    "..................KKKKKDDWWWAADDKK.",
    ".................KKKKBBDWWWWWAADKKK",
    "...............KKKKBBADBAWWWAAABDKK",
    ".............KKKKKBBAWDBAAAAAAABDKK",
    "...........KKKKKBBAWWADBBAAAAABBDKK",
    ".........KKKKKBBAAWAAAADBBAAABBDKKK",
    "........KKKKBBBAWWAAAABDDBBBBBDDKK.",
    "......KKKKBBBAWWAAAABBBDDDBBBDDKKK.",
    "....KKKKKBBAWWAAAABBBDDBKKDDDKKKK..",
    "..KKKKKBBAAWAAAAABBBDBKKKKKKKKKK...",
    ".KKKKBBBAWWAAAABBBDDBKKKKKKKKK.....",
    "KKKBBBAWWAAAABBBDDBKKKK............",
    "KKBBAWWAAAABBBBDBBKKKK.............",
    "KKKAWAAAAABBBDDBKKKK...............",
    ".KKAAAAABBBBDBBKKKK................",
    ".KKAAABBBBDDBKKKK..................",
    ".KKKKBBBDDBKKKKK...................",
    "..KKKKBDBBKKKK.....................",
    "....KKKBKKKK.......................",
    ".....KKKKKK........................",
    "......KKK.........................."
  ] };

  const arm3 = { x: -1, y: 0, rows: [
    ".........................KKKKK.....",
    ".......................KKKKKKKKK...",
    "......................KKKKDDDKKKK..",
    ".....................KKKDDAAADDKKK.",
    "...................KKKKDDWWWAADDKK.",
    ".................KKKKKBDWWWWWAADKKK",
    "...............KKKKKBBDBAWWWAAABDKK",
    ".............KKKKKBBAWDBAAAAAAABDKK",
    "...........KKKKKBBAWWADBBAAAAABBDKK",
    ".........KKKKKBBAWWAAAADBBAAABBDKKK",
    ".......KKKKKBBAWWAAAAABDDBBBBBDDKK.",
    ".....KKKKKBBAWWAAAAABBDDDDBBBDDKKK.",
    "...KKKKKBBAWWAAAAABBBDBBKKDDDKKKK..",
    ".KKKKKBBAWWAAAAABBBDDBKKKKKKKKKK...",
    "KKKKBBAWWAAAAABBBDDBKKKKKKKKKK.....",
    "KKBBAWWAAAAABBBDDBBKKKK............",
    "KKKAWAAAAABBBBDBBKKKK..............",
    ".KKAAAAABBBBDDBKKKKK...............",
    ".KKAAABBBBDDBKKKKK.................",
    ".KKKKBBBDDBBKKKK...................",
    "..KKKKBDBBKKKK.....................",
    "....KKKBKKKKK......................",
    ".....KKKKKK........................",
    "......KKK.........................."
  ] };

  const arm4 = { x: 0, y: 1, rows: [
    "........................KKKKK.....",
    "......................KKKKKKKKK...",
    ".....................KKKKDDDKKKK..",
    "...................KKKKDDAAADDKKK.",
    "................KKKKKKDDWWWAADDKK.",
    "..............KKKKKKBBDWWWWWAADKKK",
    "............KKKKKBBBADBAWWWAAABDKK",
    "..........KKKKKBBBAAWDBAAAAAAABDKK",
    ".......KKKKKKBBBAAWWADBBAAAAABBDKK",
    ".....KKKKKKBBBAAWWAAAADBBAAABBDKKK",
    "...KKKKKBBBBAWWWAAAABBDDBBBBBDDKK.",
    ".KKKKKBBBBAWWAAAAABBBDDDDBBBDDKKK.",
    "KKKKBBBBAWWAAAAABBBDDBKKKDDDKKKK..",
    "KKBBBBAWWAAAAABBBDDBKKKKKKKKKKK...",
    "KKKBAWWAAAAABBBDDBKKKKK.KKKKK.....",
    "KKAWWAAAAABBBDDBBKKKK.............",
    "KKAAAAAABBBDDBBKKKK...............",
    "KKAAAABBBDDBBKKKKK................",
    "KKKKKBBDDBBKKKKK..................",
    ".KKKKBDBBKKKKK....................",
    "...KKKBKKKKK......................",
    "....KKKKKK........................",
    ".....KKK.........................."
  ] };

  const pivot = { x: -2, y: 12, rows: [
    ".....KKK.....",
    "..KKKBBBKK...",
    ".KSSSSSSSBK..",
    ".KSACCAASBBK.",
    "KSSACCDASSBK.",
    "KSSAACCDSSBKK",
    "KSSSDCCDDSBKK",
    "KKSSSDDDSBBKK",
    ".KSSSSDSSBKK.",
    ".KKKKBBBKKKK.",
    "..KKKKKKKKK..",
    "...KKKKKKK...",
    ".....KKK....."
  ] };

  const shade = { x: 19, y: -1, rows: [
    "....KKKKKKKKK......................",
    "...KKKKKKKKKKKK....................",
    "..KKKVVVVVVVKKKK...................",
    "..KKVNLLLLLLVVKKK..................",
    ".KKKVULLWWLLLNVKKKK................",
    ".KKVNLLLWWWWLLNVKKKKK..............",
    "KKKVULLLLWWWWWLVVVKKKKKK...........",
    "KKVULLLLLLLWWWVVVNNVKKKKKKK........",
    "KKVULLLLLLLLLVVVLLLNNVVKKKKKK......",
    "KKVNULLLLLLLVVVLLYYYLUNNVVKKKK.....",
    "KKVNUULLLLLVVVLLLYYYYYYLUNVVKKK....",
    "KKKVUUUULVVVVLLLLLLYYYYLLLUNVKK....",
    ".KKVNUUUVVVVUULLLLLLLLLLLLUUNKKK...",
    ".KKVNUUVVVUUUUUULLLLLLLLLUUVVVKKK..",
    ".KKVNNVVVUUUUUUUUUUULLLVVVVVVVVKKK.",
    ".KKKVVVVUUUUUUUUUUUUUUVVVVVVKKVVKK.",
    "..KKVVVUUUUUUUUUUUUUVVVVVKKKKNKVKKK",
    "..KKKVVNUUUUUUUUUUUVVVVVKKKNNNKVVKK",
    "...KKKVVNUUUUUUUUUVVVVKKKNNNNNKKVKK",
    "....KKVVNUUUUUUUVVVVVKKNNNNNNKKKVKK",
    "....KKKVNUUUUUUVVVVVKKNNNNNNNKKVKKK",
    ".....KKVNUUUUUVVVVKKKNNNNNNNNKKVKK.",
    ".....KKVNUUUUVVVVKKNNNNNNNNNKKVKKK.",
    ".....KKVNUUUUVVVKKNNNNNNNNNKKVKKK..",
    ".....KKVNUUUVVVKKNNNNNNNNNKKKKKK...",
    ".....KKVNUUVVVVKNNNNNNNNNKKKVKK....",
    ".....KKVNUUVVVKKNNNNNNNNKKKVKKK....",
    ".....KKVNNVVVKKNNNNNNNKKKKVKKK.....",
    ".....KKVNNVVVKKNNNNNKKKKVVKKK......",
    ".....KKVVNVVVKNNNNKKKKKVVKKK.......",
    ".....KKKVVVVKKNNKKKKKKVKKKK........",
    "......KKKVVVKKKKKKKKVVKKKK.........",
    ".......KKKVVVKKKKKKVKKKK...........",
    "........KKKVVVVKKVVKKKK............",
    ".........KKKVVVVVKKKK..............",
    "..........KKKKKKKKKK...............",
    "...........KKKKKKK................."
  ] };

  const bulb = { x: 32, y: 15, rows: [
    "..............KK...",
    "............KKKK...",
    "..........KKKKKK...",
    "........KKKKKKK....",
    "......KLLKKKKKK....",
    ".....KLLLKKKKKKK...",
    "....KLLLKKKKKSKKK..",
    "...LLLLKKKKCCCSKKK.",
    "..LLLLKKKKCCCCCSKK.",
    ".LLLKKKKKCWWWCCSKKK",
    "LLLKKKKKCWWWWWCCSKK",
    "LLKKKKCCWWWWWWWCSKK",
    "KKKKKCCCWWWWWWWCSKK",
    "KKKKKSCCWWWWWWWSKKK",
    "KKKKKSCCCWWWWWCSKK.",
    "K..KKKSCCCWWWCSKKK.",
    "....KKKSSCCCSSKKK..",
    ".....KKKKSSSKKKK...",
    "......KKKKKKKKK....",
    "........KKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const aim = pulse(t, 5, 17, 39, 52);
    const drop = Math.round(4 * aim);
    const dx = Math.round(2 * aim);
    const light = pulse(t, 14, 17, 39, 43);
    paint(foot);
    paint([arm0, arm1, arm2, arm3, arm4][drop]);
    paint(pivot);
    paint(shade, dx, drop);
    bulb.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let c = row[i];
        if (light > .28) {
          if (c === "S") c = "T";
          if (c === "C") c = light > .8 ? "Y" : "G";
          if (c === "W") c = "F";
        }
        dot(bulb.x + i + dx, bulb.y + j + drop, c);
      }
    });
    return canvas;
  };
})();
return desklamp_16bit;
},
function(){
const baseballcap_16bit = (() => {
  // キャップ帽　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", B: "#59587b", W: "#fffefd", a: "#143478",
    b: "#1959be", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const cap = { x: -2, y: -2, rows: [
    "..................KKKKK.....................",
    "................KKKKKKKKK...................",
    "...............KKKKBBBKKKK..................",
    "..............KKKKdddBBKKKK.................",
    "..............KKKBBBBBBBKKKKK...............",
    ".............KKKKKaaaaaKKKKKKKK.............",
    "...........KKKKKaacccccaaaaaKKKKK...........",
    "..........KKKKaaccbbdbddccccbaKKKKK.........",
    ".........KKKaacccbbbddbdddddccbaKKKKK.......",
    ".......KKKKacccddbbdddbWWWddddcbbaKKKK......",
    "......KKKKaccdddbbbdddWbWWWWWddccbbaKKK.....",
    ".....KKKaaccddnbbbdddddbdWWWWddddcbbaKK.....",
    "....KKKabccddnbbbndcccddbdddddddddcbaKKK....",
    "...KKKabccddnnbbndccccccbccdddddcccbbaKKK...",
    "...KKabccddnnbbbddcccccccbccccccccccbbaKK...",
    "..KKKabcddnndbbddccccacccbcccccccacccbaKKK..",
    "..KKabcddddddbbdccccaaaccbccccccaaaccbbaKK..",
    "..KKabccaccccbbccccccacccbcccccccaccccbaKKK.",
    ".KKKaccaaaccbbbcccccccccccbcccccccccccbbaKK.",
    ".KKabcccacccbbccccccccccccbccccccccccccbaKK.",
    ".KKaccccccccbbccccccccccccbccccccccccccbaKK.",
    "KKKbccccccccbbccccccccccccbccccccccccccbaKKK",
    "KKaccccccccbbbccccccccccccbccccccccccccbbaKK",
    "KKabbccccccbbcccccccccccccbccccccccccccbbaKK",
    "KKaaaabbbbcbbccccccccccccccbcccccccccccbbaKK",
    "KKaaaaaaaaaabbbbcccccccccccbccccccccbbbbbaKK",
    "KKbbbaaaaaaaaaaaaabbbbbccccbccbbbbbbbbbbbaKK",
    "KKaabbbbbbbaaaaaaaaaaaaabbbbbbbbbbbbbbbaaKKK",
    "KKaaaaaaabbbbbbbbaaaaaaaaaaabbbbbbbbaaaKKKK.",
    "KKKaaaaaaaaaaabbbbbbbbbaaaaabbbbbbaaaKKKKK..",
    ".KKKaaaaaaaaaaaaaaaaaaabbbbbbbbaaaaaKKKK....",
    "..KKKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKKK......",
    "...KKKKKKKKaaaaaaaaaaaaaaaaaaaaaKKKKK.......",
    ".....KKKKKKKKKKKKKKKKKKaaaaaaaKKKKK.........",
    "..........KKKKKKKKKKKKKKKKKKKKKKK...........",
    "......................KKKKKKKKK............."
  ] };

  const brim0 = { x: 11, y: 19, rows: [
    ".......................KKKKKKKK............",
    ".................KKKKKKKKKKKKKKKKK.........",
    "..............KKKKKKKKKKaaaaaaKKKKKKK......",
    "...........KKKKKKKabbcdnndddcccaaKKKKKK....",
    ".........KKKKKKabbcdnnnddddddddddcbaKKKK...",
    "......KKKKKKabbcdnnndddccccddddddcccbaKKK..",
    "...KKKKKKKbcdddnndddcccccccccccccccccbaKKK.",
    ".KKKKKKbcddddddddcccccccccccccccccccccbaKKK",
    "KKKKbccddddddccccccccccccccccccccccccccbaKK",
    "KKbccccdddccccccccccccccccccccccccccbbbbaKK",
    "KKKaabbbbbbbbbbbbbbbbccccccccccbbbbbbbbaKKK",
    ".KKKaaaaaabbbbbbbbbbbbbbbbbbbbbbbbbbbaaaKK.",
    "..KKKKaaaaaaaaabbbbbbbbbbbbbbbbbbaaaaaaKKK.",
    "...KKKKKKKKaaaaaaaaaaaaaaaaaaaaaaaaaaKKKK..",
    ".....KKKKKKKKKKKKKKKaaaaaaaaaaaKKKKKKKKK...",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "...................KKKKKKKKKKKKK..........."
  ] };

  const brim1 = { x: 11, y: 19, rows: [
    ".........................KKKKKK............",
    ".....................KKKKKKKKKKKK..........",
    ".................KKKKKKKKKaaaaKKKKK........",
    ".............KKKKKKKKKaaabccccbaKKKKK......",
    "..........KKKKKKKKabbcnnnddddddddaKKKKK....",
    ".......KKKKKKKabbcnnnndddddddddddcbaKKKK...",
    "...KKKKKKKKabcdnnndddddcccccccccccccbaKKK..",
    ".KKKKKKKbcdddddddddccccccccccccccccccbaKKK.",
    "KKKKbccddddddddcccccccccccccccccccccccbaKKK",
    "KKbccccddddccccccccccccccccccccccccccccbaKK",
    "KKKaabbbbbbbbbbbbbbbbcccccccccccccbbbbbbaKK",
    ".KKKaaaaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK",
    "..KKKKaaaaaaaaabbbbbbbbbbbbbbbbbbbbaaaaaKK.",
    "...KKKKKKKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.",
    ".....KKKKKKKKKKKKKaaaaaaaaaaaaaaaaaaaKKKK..",
    "..........KKKKKKKKKKKKKaaaaaaaaKKKKKKKKK...",
    ".................KKKKKKKKKKKKKKKKKKKKK.....",
    "......................KKKKKKKKKK..........."
  ] };

  const brim2 = { x: 11, y: 20, rows: [
    ".......................KKKKKKKK............",
    ".................KKKKKKKKKKKKKKKK..........",
    ".............KKKKKKKKKKKaaaaaaKKKKK........",
    "..........KKKKKKKKabbcnnndddccbaKKKKK......",
    ".......KKKKKKKabbcnnnndddddddddddaKKKKK....",
    "...KKKKKKKKabcdnnndddddccccddddddcbaKKKK...",
    ".KKKKKKKbcdddddddddcccccccccccccccccbaKKK..",
    "KKKKbccddddddddccccccccccccccccccccccbaKKK.",
    "KKbccccddddcccccccccccccccccccccccccccbaKKK",
    "KKKaabbbbbbbbbbbbbcccccccccccccccccccccbaKK",
    ".KKKaaaaaabbbbbbbbbbbbbbbcccccccccbbbbbbaKK",
    "..KKKKaaaaaaaaabbbbbbbbbbbbbbbbbbbbbbbbaKKK",
    "...KKKKKKKKaaaaaaaaaaaaabbbbbbbbbbbaaaaaKK.",
    ".....KKKKKKKKKKKKKaaaaaaaaaaaaaaaaaaaaaKKK.",
    "..........KKKKKKKKKKKKKaaaaaaaaaaaaaaKKKK..",
    ".................KKKKKKKKKKKKKKKKKKKKKKK...",
    "......................KKKKKKKKKKKKKKKK....."
  ] };

  const brim3 = { x: 11, y: 21, rows: [
    ".................KKKKKKKKKKKKKK............",
    ".............KKKKKKKKKKKKKKKKKKKK..........",
    "..........KKKKKKKKabbcnnndaaaaKKKKK........",
    ".......KKKKKKKabbcnnnnddddddddbaKKKKK......",
    "...KKKKKKKKabcdnnndddddccddddddddaKKKKK....",
    ".KKKKKKKbcdddddddddccccccccccddddcbaKKKK...",
    "KKKKbccddddddddcccccccccccccccccccccbaKKK..",
    "KKbccccddddccccccccccccccccccccccccccbaKKK.",
    "KKKaabbbbbbbbbbbbcccccccccccccccccccccbaKKK",
    ".KKKaaaaaabbbbbbbbbbbccccccccccccccccccbaKK",
    "..KKKKaaaaaaaaabbbbbbbbbbbccccccccbbbbbbaKK",
    "...KKKKKKKKaaaaaaaaaabbbbbbbbbbbbbbbbbbaKKK",
    ".....KKKKKKKKKKKKKaaaaaaaaaabbbbbbbaaaaaKK.",
    "..........KKKKKKKKKKKKKaaaaaaaaaaaaaaaaKKK.",
    ".................KKKKKKKKKKKKKaaaaaaaKKKK..",
    "......................KKKKKKKKKKKKKKKKKK...",
    ".............................KKKKKKKKK....."
  ] };

  const brim4 = { x: 11, y: 21, rows: [
    ".......................KKKKKKK.............",
    "................KKKKKKKKKKKKKKKK...........",
    "............KKKKKKKKKKKKaaaaaKKKKK.........",
    "........KKKKKKKKKabbnnnnndddccaKKKKK.......",
    "....KKKKKKKKKabnnnnndddddddddddddKKKKK.....",
    ".KKKKKKKKbddddddddddddcccccddddddbaKKKK....",
    "KKKKKbcddddddddddccccccccccccccccccbaKKK...",
    "KKbccccddddcccccccccccccccccccccccccbaKKK..",
    "KKKaabbbbbbbbbbbbccccccccccccccccccccbaKKK.",
    ".KKKaaaaaabbbbbbbbbbbcccccccccccccccccbaKKK",
    "..KKKKaaaaaaaaabbbbbbbbbbbcccccccccccccbaKK",
    "...KKKKKKKKaaaaaaaaaabbbbbbbbbbbbbbbbbbbaKK",
    ".....KKKKKKKKKKKKaaaaaaaaaaabbbbbbbbbbbaKKK",
    "..........KKKKKKKKKKaaaaaaaaaaaaaaaaaaaaKK.",
    "................KKKKKKKKaaaaaaaaaaaaaaaKKK.",
    "...................KKKKKKKKKKKaaaaaaaKKKK..",
    ".......................KKKKKKKKKKKKKKKKK...",
    ".............................KKKKKKKKK....."
  ] };

  const brim5 = { x: 11, y: 22, rows: [
    "................KKKKKKKKKKKKKK.............",
    "............KKKKKKKKKKKKKKKKKKKK...........",
    "........KKKKKKKKKabbnnnnndaaaKKKKK.........",
    "....KKKKKKKKKabnnnnnddddddddddaKKKKK.......",
    ".KKKKKKKKbddddddddddddcccddddddddKKKKK.....",
    "KKKKKbcddddddddddccccccccccccddddcaKKKK....",
    "KKbccccddddcccccccccccccccccccccccccaKKK...",
    "KKKabbbbbbbbbbbbcccccccccccccccccccccaKKK..",
    ".KKKaaaabbbbbbbbbbbbccccccccccccccccccaKKK.",
    "..KKKKaaaaaabbbbbbbbbbbcccccccccccccccbaKKK",
    "...KKKKKKKKaaaaabbbbbbbbbbbccccccccccccbaKK",
    ".....KKKKKKKKKKKKaaaabbbbbbbbbbbbbbbbbbbaKK",
    "..........KKKKKKKKKKaaaaaaaabbbbbbbbbbbaKKK",
    "................KKKKKKKKaaaaaaaaaaaaaaaaKK.",
    "...................KKKKKKKKKKKaaaaaaaaKKKK.",
    ".......................KKKKKKKKKKKKKKKKKK..",
    ".............................KKKKKKKKKK...."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const flap = 3 * pulse(t, 4, 11, 13, 21) - 2 * pulse(t, 20, 24, 25, 31) + pulse(t, 30, 34, 34, 39);
    paint(cap);
    paint([brim0, brim1, brim2, brim3, brim4, brim5][2 + Math.round(flap)]);
    return canvas;
  };
})();
return baseballcap_16bit;
},
function(){
const necktie_16bit = (() => {
  // ネクタイ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", M: "#9b1136", E: "#cd1737", R: "#fa3745",
    P: "#ff7371", I: "#ffada0"
  };

  const blade0 = { x: -4, y: 6, rows: [
    "...........KKKKKKKKKKK.....",
    "..........KKKKKKKKKKKKK....",
    "..........KKMMMMMMMMMKK....",
    ".........KKKMEEEEEEEMKK....",
    ".........KKMMEEEEEEEMKK....",
    ".........KKMEEEEEEEEMKK....",
    "........KKKMEEEEEEEEMKKK...",
    "........KKMMERREEEREMMKK...",
    "........KKMEEPPEEEREMMKK...",
    "........KKMERPPEEEREEMKK...",
    ".......KKKMEPPPEEEREEMKK...",
    ".......KKMEEPPPEEEREEMKK...",
    ".......KKMERPPPEEEREEMKK...",
    "......KKKEEPIIPEEEREEMKK...",
    "......KKMERPIIREERREEMKKK..",
    "......KKMERPIIREERREEMMKK..",
    ".....KKKEEPIIPREERREEMMKK..",
    ".....KKMERPIIRREERREEMMKK..",
    ".....KKMERPIIRREERREEMMKK..",
    ".....KKEEPPIIRRRERREEEMKK..",
    "....KKKERPIIPRRRERREEEMKK..",
    "....KKMERPIIRRRRERRREEMKK..",
    "....KKERPPPPRRRRRRRREEMKKK.",
    "...KKKERPPPPRRRRRRRREEMMKK.",
    "...KKMEPPPPRRRRRRRRREEMMKK.",
    "...KKERPPPPRRRRRRRRREEMMKK.",
    "..KKKERPPPPRRRRRRRRREEMMKK.",
    "..KKEEPPPPRRRRRRRRRREEMMKK.",
    "..KKERPPPPRRRRRRRRRREEMMKK.",
    ".KKKERPPPPRRRRRRRRRREEEMKK.",
    ".KKERPPPPPRRRRRRRRRREEEMKKK",
    ".KKERPPPPRRRRRRRRRRREEEMMKK",
    "KKKERPPPPRRRRRRRRRRREEEMMKK",
    "KKERPPPPRRRRRRRRRRRREEEMMKK",
    "KKERPPRRRRRRRRRRRRRREEEMMKK",
    "KKMERPRRRRRRRRRRRRREEEMMMKK",
    "KKKMERPRRRRRRRRRREEEEMMMKKK",
    ".KKKMERPRRRRRRRREEEMMMKKKK.",
    "..KKMMRPRRRRRRREEEMMMKKKK..",
    "..KKKMERPRRRREEEEMMMKKK....",
    "...KKKMERPRREEEMMMKKKK.....",
    "....KKKMEREEEEMMMKKKK......",
    ".....KKKMEEEEMMKKKK........",
    "......KKMMEMMMKKKK.........",
    "......KKKMMMMKKK...........",
    ".......KKKMKKKK............",
    "........KKKKKK.............",
    ".........KKK..............."
  ] };

  const blade1 = { x: -4, y: 6, rows: [
    "...........KKKKKKKKKKK.....",
    "..........KKKKKKKKKKKKK....",
    "..........KKMMMMMMMMMKK....",
    ".........KKKMEEEEEEEMKK....",
    ".........KKMMEEEEEEEMKK....",
    ".........KKMEEEEEEEEMKK....",
    "........KKKMEEEEEEEEMKKK...",
    "........KKMMERREEEREMMKK...",
    "........KKMEEPPEEEREMMKK...",
    "........KKMERPPEEEREEMKK...",
    ".......KKKMEPPPEEEREEMKK...",
    ".......KKMEEPPPEEEREEMKK...",
    ".......KKMERPPPEEEREEMKK...",
    "......KKKEEPIIPEEEREEMKK...",
    "......KKMERPIIPEERREEMKKK..",
    "......KKMERPIIREERREEMMKK..",
    ".....KKKEEPIIPREERREEMMKK..",
    ".....KKMERPIIPREERREEMMKK..",
    ".....KKMERPIIPREERREEMMKK..",
    ".....KKEEPPIIRRRERREEEMKK..",
    "....KKKERPIIPRRRERREEEMKK..",
    "....KKMERPIIPRRRERRREEMKK..",
    "....KKERPPPPPRRRRRRREEMKKK.",
    "...KKKERPPPPRRRRRRRREEMMKK.",
    "...KKMEPPPPPRRRRRRRREEMMKK.",
    "...KKERPPPPPRRRRRRRREEMMKK.",
    "..KKKERPPPPPRRRRRRRREEMMKK.",
    "..KKEEPPPPPRRRRRRRRREEMMKK.",
    "..KKERPPPPPRRRRRRRRREEMMKK.",
    ".KKKERPPPPPRRRRRRRRREEEMKK.",
    ".KKERPPPPPPRRRRRRRRREEEMKKK",
    ".KKERPPPPPRRRRRRRRRREEEMMKK",
    "KKKERPPPPPRRRRRRRRRREEEMMKK",
    "KKERPPPPRRRRRRRRRRRREEEMMKK",
    "KKERPPRRRRRRRRRRRRRREEEMMKK",
    "KKMERPRRRRRRRRRRRRREEEMMMKK",
    "KKKMERPRRRRRRRRRRREEEMMMKKK",
    ".KKKMERPRRRRRRRREEEMMMMKKK.",
    "..KKKMERPRRRRRREEEMMMKKKK..",
    "...KKKEERPRRRREEEMMMKKKK...",
    "....KKKEERPREEEMMMMKKK.....",
    ".....KKMEEREEEMMMKKKK......",
    ".....KKKMEEEEMMMKKKK.......",
    "......KKKMEMMMMKKK.........",
    ".......KKKMMMKKKK..........",
    "........KKKMKKKK...........",
    ".........KKKKK.............",
    "..........KKK.............."
  ] };

  const blade2 = { x: -3, y: 6, rows: [
    "..........KKKKKKKKKKK......",
    ".........KKKKKKKKKKKKK.....",
    ".........KKMMMMMMMMMKK.....",
    "........KKKMEEEEEEEMKK.....",
    "........KKMMEEEEEEEMKK.....",
    "........KKMEEEEEEEEMKKK....",
    "........KKMEEEEEEEEMMKK....",
    ".......KKKMERREEEREEMKK....",
    ".......KKMEEPPEEEREEMKK....",
    ".......KKMERPPEEEREEMKK....",
    ".......KKMEPPPEEEREEMKK....",
    "......KKKEEPPPEEEREEMKKK...",
    "......KKMERPPPEEEREEMMKK...",
    "......KKMEPIIPEEEREEMMKK...",
    ".....KKKEEPIIPEERRREMMKK...",
    ".....KKMERPIIREERRREEMKK...",
    ".....KKMERIIPREERRREEMKK...",
    ".....KKEEPIIPREERRREEMKK...",
    "....KKKERPIIPREERRREEMKKK..",
    "....KKMERPIIRRRERRREEMMKK..",
    "....KKMEPIIPRRRERRREEMMKK..",
    "....KKERPIIPRRRERRREEMMKK..",
    "...KKKERPPPPRRRRRRREEMMKK..",
    "...KKMEPPPPRRRRRRRREEEMKK..",
    "...KKERPPPPRRRRRRRREEEMKK..",
    "..KKKERPPPPRRRRRRRREEEMKKK.",
    "..KKMEPPPPPRRRRRRRREEEMMKK.",
    "..KKERPPPPRRRRRRRRREEEMMKK.",
    "..KKERPPPPRRRRRRRRRREEMMKK.",
    ".KKKERPPPPRRRRRRRRRREEMMKK.",
    ".KKERPPPPPRRRRRRRRRREEMMKK.",
    ".KKERPPPPRRRRRRRRRRREEEMKKK",
    "KKKERPPPPRRRRRRRRRRREEEMMKK",
    "KKERPPPPRRRRRRRRRRRREEEMMKK",
    "KKERPPRRRRRRRRRRRRRREEEMMKK",
    "KKMERPRRRRRRRRRRRRREEEMMMKK",
    "KKKMERPRRRRRRRRRRREEEMMMKKK",
    ".KKKMERPRRRRRRRREEEMMMMKKK.",
    "..KKKMERPRRRRRREEEMMMKKKK..",
    "...KKKEERPRRRREEEMMMKKKK...",
    "....KKKEERPREEEMMMMKKK.....",
    ".....KKMEEREEEMMMKKKK......",
    ".....KKKMEEEEMMMKKKK.......",
    "......KKKMEMMMMKKK.........",
    ".......KKKMMMKKKK..........",
    "........KKKMKKKK...........",
    ".........KKKKK.............",
    "..........KKK.............."
  ] };

  const blade3 = { x: -3, y: 6, rows: [
    "..........KKKKKKKKKKK......",
    ".........KKKKKKKKKKKKK.....",
    ".........KKMMMMMMMMMKK.....",
    "........KKKMEEEEEEEMKK.....",
    "........KKMMEEEEEEEMKK.....",
    "........KKMEEEEEEEEMKKK....",
    "........KKMEEEEEEEEMMKK....",
    ".......KKKMERREEEREEMKK....",
    ".......KKMEEPPEEEREEMKK....",
    ".......KKMERPPEEEREEMKK....",
    ".......KKMEPPPEEEREEMKK....",
    "......KKKEEPPPEEEREEMKKK...",
    "......KKMERPPPEEEREEMMKK...",
    "......KKMEPIIPEEEREEMMKK...",
    ".....KKKEEPIIPEEERREMMKK...",
    ".....KKMERPIIPEEERREEMKK...",
    ".....KKMERPIIREEERREEMKK...",
    ".....KKEEPPIIREEERREEMKK...",
    "....KKKERPIIPRREERREEMKKK..",
    "....KKMERPIIPRREERREEMMKK..",
    "....KKMEPPIIPRRRERREEMMKK..",
    "....KKERPPIIRRRRERREEMMKK..",
    "...KKKERPPPPRRRRRRREEMMKK..",
    "...KKMEPPPPPRRRRRRREEEMKK..",
    "...KKERPPPPPRRRRRRREEEMKK..",
    "..KKKERPPPPRRRRRRRREEEMKKK.",
    "..KKMEPPPPPRRRRRRRREEEMMKK.",
    "..KKERPPPPPRRRRRRRREEEMMKK.",
    "..KKERPPPPPRRRRRRRRREEMMKK.",
    ".KKKERPPPPPRRRRRRRRREEMMKK.",
    ".KKERPPPPPRRRRRRRRRREEMMKK.",
    ".KKERPPPPPRRRRRRRRRREEEMKKK",
    "KKKERPPPPPRRRRRRRRRREEEMMKK",
    "KKERPPPPRRRRRRRRRRRREEEMMKK",
    "KKERPPRRRRRRRRRRRRRREEEMMKK",
    "KKMERPRRRRRRRRRRRRREEEMMMKK",
    "KKKMERPRRRRRRRRRRREEEMMMKKK",
    ".KKKMERPRRRRRRRRREEMMMMKKK.",
    "..KKKMERPPRRRRRREEMMMMKKK..",
    "...KKKMEERPRRREEEMMMKKKK...",
    "....KKKMEERPREEEMMMKKKK....",
    ".....KKKMEEREEEMMMKKK......",
    "......KKKMEEEMMMMKKK.......",
    ".......KKKMEMMMMKKK........",
    "........KKKMMMKKKK.........",
    ".........KKKMKKKK..........",
    "..........KKKKK............",
    "...........KKK............."
  ] };

  const blade4 = { x: -2, y: 6, rows: [
    ".........KKKKKKKKKKK.......",
    "........KKKKKKKKKKKKK......",
    "........KKMMMMMMMMMKK......",
    "........KKMEEEEEEEMKK......",
    ".......KKKMEEEEEEEMKKK.....",
    ".......KKMEEEEEEEEMMKK.....",
    ".......KKMEEEEEEEEMMKK.....",
    ".......KKMERREEEREEMKK.....",
    "......KKKMEPPEEEREEMKK.....",
    "......KKMERPPEEEREEMKK.....",
    "......KKMEPPPEEEREEMKKK....",
    "......KKMEPPPEEEREEMMKK....",
    ".....KKKEEPPPEEERREMMKK....",
    ".....KKMERIIPEEERREEMKK....",
    ".....KKMEPIIPEEERREEMKK....",
    ".....KKMEPIIPEEERREEMKKK...",
    "....KKKERPIIREEERREEMMKK...",
    "....KKMERPIIREEERREEMMKK...",
    "....KKMEPIIPRREERREEMMKK...",
    "....KKERPIIPRREERREEEMKK...",
    "...KKKERPIIPRRRERREEEMKK...",
    "...KKMERPIIRRRRERRREEMKKK..",
    "...KKEEPPPPRRRRRRRREEMMKK..",
    "...KKERPPPPRRRRRRRREEMMKK..",
    "..KKKERPPPPRRRRRRRREEMMKK..",
    "..KKMEPPPPRRRRRRRRREEEMKK..",
    "..KKERPPPPRRRRRRRRREEEMKKK.",
    "..KKERPPPPRRRRRRRRREEEMMKK.",
    ".KKKERPPPPRRRRRRRRREEEMMKK.",
    ".KKERPPPPPRRRRRRRRREEEMMKK.",
    ".KKERPPPPRRRRRRRRRRREEMMKK.",
    ".KKERPPPPRRRRRRRRRRREEEMKK.",
    "KKKERPPPPRRRRRRRRRRREEEMKKK",
    "KKERPPPPRRRRRRRRRRRREEEMMKK",
    "KKERPPRRRRRRRRRRRRRREEEMMKK",
    "KKMERPRRRRRRRRRRRRREEEMMMKK",
    "KKKMERPRRRRRRRRRRREEEMMMKKK",
    ".KKKMERPRRRRRRRREEEMMMMKKK.",
    "..KKKMERPRRRRRREEEMMMMKKK..",
    "...KKKMERPRRRREEEMMMKKKK...",
    "....KKKMERPREEEEMMMKKKK....",
    ".....KKKMEREEEEMMMKKK......",
    "......KKKMEEEMMMMKKK.......",
    ".......KKKMEMMMMKKK........",
    "........KKKMMMKKKK.........",
    ".........KKKMKKKK..........",
    "..........KKKKK............",
    "...........KKK............."
  ] };

  const blade5 = { x: -2, y: 6, rows: [
    ".........KKKKKKKKKKK.......",
    "........KKKKKKKKKKKKK......",
    "........KKMMMMMMMMMKK......",
    "........KKMEEEEEEEMKK......",
    ".......KKKMEEEEEEEMKKK.....",
    ".......KKMEEEEEEEEMMKK.....",
    ".......KKMEEEEEEEEMMKK.....",
    ".......KKMERREEEREEMKK.....",
    "......KKKMEPPEEEREEMKK.....",
    "......KKMERPPEEEREEMKK.....",
    "......KKMEPPPEEEREEMKKK....",
    "......KKMEPPPEEEREEMMKK....",
    ".....KKKEEPPPEEERREMMKK....",
    ".....KKMERIIPEEERREEMKK....",
    ".....KKMEPIIPEEERREEMKK....",
    ".....KKMEPIIPEEERREEMKKK...",
    "....KKKERPIIPEEERREEMMKK...",
    "....KKMERPIIPEEERREEMMKK...",
    "....KKMEPIIPRREERREEMMKK...",
    "....KKERPIIPRREERREEEMKK...",
    "...KKKERPIIPRRRERREEEMKK...",
    "...KKMERPIIPRRRERRREEMKKK..",
    "...KKEEPPPPPRRRRRRREEMMKK..",
    "...KKERPPPPPRRRRRRREEMMKK..",
    "..KKKERPPPPRRRRRRRREEMMKK..",
    "..KKMEPPPPPRRRRRRRREEEMKK..",
    "..KKERPPPPPRRRRRRRREEEMKKK.",
    "..KKERPPPPPRRRRRRRREEEMMKK.",
    ".KKKERPPPPPRRRRRRRREEEMMKK.",
    ".KKERPPPPPPRRRRRRRREEEMMKK.",
    ".KKERPPPPPRRRRRRRRRREEMMKK.",
    ".KKERPPPPPRRRRRRRRRREEEMKK.",
    "KKKERPPPPPRRRRRRRRRREEEMKKK",
    "KKERPPPPRRRRRRRRRRRREEEMMKK",
    "KKERPPRRRRRRRRRRRRRREEEMMKK",
    "KKMERPRRRRRRRRRRRRREEEMMMKK",
    "KKKMERPRRRRRRRRRRREEEMMMKKK",
    ".KKKMERPRRRRRRRRREEEMMMKKK.",
    "..KKKMERPPRRRRRREEEMMMKKK..",
    "...KKKMEERPRRREEEEMMMKKK...",
    "....KKKMMERPREEEMMMMKKK....",
    ".....KKKKMEREEEMMMKKKK.....",
    "......KKKKMEEEMMMKKKK......",
    "........KKKMEMMMKKK........",
    ".........KKKMMMKKK.........",
    "..........KKKMKKK..........",
    "...........KKKKK...........",
    "............KKK............"
  ] };

  const blade6 = { x: -1, y: 6, rows: [
    "........KKKKKKKKKKK........",
    ".......KKKKKKKKKKKKK.......",
    ".......KKMMMMMMMMMKK.......",
    ".......KKMEEEEEEEMKK.......",
    "......KKKMEEEEEEEMKKK......",
    "......KKMEEEEEEEEMMKK......",
    "......KKMEEEEEEEEEMKK......",
    "......KKMERREEEREEMKK......",
    "......KKMEPPEEEREEMKK......",
    ".....KKKERPPEEEREEMKKK.....",
    ".....KKMERPPEEEREEMMKK.....",
    ".....KKMEPPPEEERREEMKK.....",
    ".....KKMEPPPEEERREEMKK.....",
    "....KKKERIIPEEERREEMKKK....",
    "....KKMERIIPEEERREEMMKK....",
    "....KKMEPIIPEEERREEMMKK....",
    "....KKMEPIIPEEERREEEMKK....",
    "....KKERPIIPEEERREEEMKK....",
    "...KKKERIIPRREERRREEMKKK...",
    "...KKMEPIIPRREERRREEMMKK...",
    "...KKMEPIIPRRRERRREEMMKK...",
    "...KKERPIIPRRRERRREEMMKK...",
    "...KKERPPPPRRRRRRREEEMKK...",
    "..KKKERPPPPRRRRRRREEEMKKK..",
    "..KKMEPPPPRRRRRRRRREEMMKK..",
    "..KKERPPPPRRRRRRRRREEMMKK..",
    "..KKERPPPPRRRRRRRRREEMMKK..",
    ".KKKERPPPPRRRRRRRRREEEMKKK.",
    ".KKMEPPPPPRRRRRRRRREEEMMKK.",
    ".KKERPPPPPRRRRRRRRREEEMMKK.",
    ".KKERPPPPRRRRRRRRRREEEMMKK.",
    ".KKERPPPPRRRRRRRRRRREEMMKK.",
    "KKKEPPPPPRRRRRRRRRRREEEMKKK",
    "KKERPPPPRRRRRRRRRRRREEEMMKK",
    "KKERPPRRRRRRRRRRRRRREEEMMKK",
    "KKMERPRRRRRRRRRRRRREEEMMMKK",
    "KKKMERPRRRRRRRRRRREEEMMMKKK",
    ".KKKMERPRRRRRRRRREEEMMMKKK.",
    "..KKKMERPPRRRRRREEEMMMKKK..",
    "...KKKMEERPRRREEEEMMMKKK...",
    "....KKKMMERPREEEMMMMKKK....",
    ".....KKKKMEREEEMMMKKKK.....",
    "......KKKKMEEEMMMKKKK......",
    "........KKKMEMMMKKK........",
    ".........KKKMMMKKK.........",
    "..........KKKMKKK..........",
    "...........KKKKK...........",
    "............KKK............"
  ] };

  const blade7 = { x: 0, y: 6, rows: [
    ".......KKKKKKKKKKK.........",
    "......KKKKKKKKKKKKK........",
    "......KKMMMMMMMMMKK........",
    "......KKMEEEEEEEMKK........",
    ".....KKKMEEEEEEEMKKK.......",
    ".....KKMMEEEEEEEMMKK.......",
    ".....KKMEEEEEEEEEMKK.......",
    ".....KKMERREEEREEMKK.......",
    ".....KKMEPPEEEREEMKKK......",
    ".....KKMEPPEEEREEMMKK......",
    "....KKKERPPEEERREEMKK......",
    "....KKMEPPPEEERREEMKK......",
    "....KKMEPPPEEERREEMKKK.....",
    "....KKMEIIPEEERREEMMKK.....",
    "....KKMRIIPEEERREEMMKK.....",
    "...KKKERIIPEEERREEEMKK.....",
    "...KKMEPIIPEEERRREEMKKK....",
    "...KKMEPIIPEEERRREEMMKK....",
    "...KKMEIIPRREERRREEMMKK....",
    "...KKERIIPRREERRREEEMKK....",
    "...KKERIIPRRRERRREEEMKKK...",
    "..KKKERIIPRRRERRRREEMMKK...",
    "..KKMEPPPPRRRRRRRREEMMKK...",
    "..KKERPPPPRRRRRRRREEEMKK...",
    "..KKERPPPRRRRRRRRREEEMKKK..",
    "..KKERPPPRRRRRRRRREEEMMKK..",
    ".KKKERPPPRRRRRRRRRREEMMKK..",
    ".KKMEPPPPRRRRRRRRRREEMMKK..",
    ".KKERPPPPRRRRRRRRRREEEMKKK.",
    ".KKERPPPPRRRRRRRRRREEEMMKK.",
    ".KKERPPPRRRRRRRRRRREEEMMKK.",
    "KKKERPPPRRRRRRRRRRREEEMMKK.",
    "KKERPPPPRRRRRRRRRRRREEEMKKK",
    "KKERPPPRRRRRRRRRRRRREEEMMKK",
    "KKERPRRRRRRRRRRRRRRREEEMMKK",
    "KKMERPRRRRRRRRRRRRREEEMMMKK",
    "KKKMERPRRRRRRRRRRREEEMMMKKK",
    ".KKKMERPRRRRRRRRREEEMMMKKK.",
    "..KKKMERPPRRRRRREEEMMMKKK..",
    "...KKKMEERPRRREEEEMMMKKK...",
    "....KKKMMERPREEEMMMMKKK....",
    ".....KKKKMEREEEMMMKKKK.....",
    "......KKKKMEEEMMMKKKK......",
    "........KKKMEMMMKKK........",
    ".........KKKMMMKKK.........",
    "..........KKKMKKK..........",
    "...........KKKKK...........",
    "............KKK............"
  ] };

  const blade8 = { x: 0, y: 6, rows: [
    ".......KKKKKKKKKKK.........",
    "......KKKKKKKKKKKKK........",
    "......KKMMMMMMMMMKK........",
    "......KKMEEEEEEEMKK........",
    ".....KKKMEEEEEEEMKKK.......",
    ".....KKMMEEEEEEEMMKK.......",
    ".....KKMEEEEEEEEEMKK.......",
    ".....KKMERREEEREEMKK.......",
    ".....KKMEPPEEEREEMKKK......",
    ".....KKMEPPEEEREEMMKK......",
    "....KKKERPPEEERREEMKK......",
    "....KKMEPPPEEERREEMKK......",
    "....KKMEPPPEEERREEMKKK.....",
    "....KKMEIIPEEERREEMMKK.....",
    "....KKMRIIPEEERREEMMKK.....",
    "...KKKERIIPEEERREEEMKK.....",
    "...KKMEPIIPEEERRREEMKKK....",
    "...KKMEPIIPEEERRREEMMKK....",
    "...KKMEIIPPREERRREEMMKK....",
    "...KKERIIPPREERRREEEMKK....",
    "...KKERIIPPRRERRREEEMKKK...",
    "..KKKERIIPRRRERRRREEMMKK...",
    "..KKMEPPPPRRRRRRRREEMMKK...",
    "..KKERPPPPRRRRRRRREEEMKK...",
    "..KKERPPPPRRRRRRRREEEMKKK..",
    "..KKERPPPPRRRRRRRREEEMMKK..",
    ".KKKERPPPPRRRRRRRRREEMMKK..",
    ".KKMEPPPPPRRRRRRRRREEMMKK..",
    ".KKERPPPPPRRRRRRRRREEEMKKK.",
    ".KKERPPPPRRRRRRRRRREEEMMKK.",
    ".KKERPPPPRRRRRRRRRREEEMMKK.",
    "KKKERPPPPRRRRRRRRRREEEMMKK.",
    "KKERPPPPPRRRRRRRRRRREEEMKKK",
    "KKERPPPPRRRRRRRRRRRREEEMMKK",
    "KKERPPRRRRRRRRRRRRRREEEMMKK",
    "KKMERPRRRRRRRRRRRRREEEMMMKK",
    "KKKMERPPRRRRRRRRRREEEMMMKKK",
    ".KKKMMERPRRRRRRRREEEMMMKKK.",
    "..KKKMMERPRRRRRREEEMMMKKK..",
    "...KKKKMERPPRRREEEMMMKKK...",
    "....KKKKMEERPREEEMMMKKK....",
    "......KKKMEEREEEMMMKKK.....",
    ".......KKKMMEEEMMMKKK......",
    "........KKKMMEMMMKKK.......",
    ".........KKKKMMMKKK........",
    "..........KKKKMKKK.........",
    "............KKKKK..........",
    ".............KKK..........."
  ] };

  const blade9 = { x: 1, y: 6, rows: [
    "......KKKKKKKKKKK..........",
    ".....KKKKKKKKKKKKK.........",
    ".....KKMMMMMMMMMKK.........",
    ".....KKMEEEEEEEMKKK........",
    ".....KKMEEEEEEEMMKK........",
    "....KKKMEEEEEEEEMKK........",
    "....KKMEEEEEEEEEMKK........",
    "....KKMERREEEREEMKKK.......",
    "....KKMEPPEEEREEMMKK.......",
    "....KKMEPPEEEREEEMKK.......",
    "....KKMRPPEEERREEMKK.......",
    "...KKKERPPEEERREEMKKK......",
    "...KKMEPPPEEERREEMMKK......",
    "...KKMEIIPEEERREEEMKK......",
    "...KKMEIIPEEERRREEMKKK.....",
    "...KKMEIIPEEERRREEMMKK.....",
    "...KKERIIPEEERRREEMMKK.....",
    "...KKERIIPEEERRREEEMKK.....",
    "..KKKEIIPPREERRREEEMKKK....",
    "..KKMEIIPPREERRRREEMMKK....",
    "..KKMEIIPPRRERRRREEMMKK....",
    "..KKMRIIPRRRERRRREEEMKK....",
    "..KKERPPPRRRRRRRREEEMKKK...",
    "..KKERPPPRRRRRRRRREEMMKK...",
    "..KKERPPPRRRRRRRRREEMMKK...",
    ".KKKEPPPPRRRRRRRRREEEMKKK..",
    ".KKMRPPPPRRRRRRRRREEEMMKK..",
    ".KKERPPPPRRRRRRRRREEEMMKK..",
    ".KKERPPPPRRRRRRRRRREEMMKK..",
    ".KKERPPPRRRRRRRRRRREEEMKKK.",
    ".KKERPPPRRRRRRRRRRREEEMMKK.",
    "KKKEPPPPRRRRRRRRRRREEEMMKK.",
    "KKERPPPPRRRRRRRRRRRREEMMKK.",
    "KKERPPPRRRRRRRRRRRRREEEMKKK",
    "KKERPRRRRRRRRRRRRRRREEEMMKK",
    "KKMERPRRRRRRRRRRRRREEEMMMKK",
    "KKKMERPRRRRRRRRRRREEEMMMKKK",
    ".KKKMMRPRRRRRRRRREEEMMMKKK.",
    "..KKKMMRPPRRRRRREEEMMMKKK..",
    "...KKKKMERPRRREEEEMMMKKK...",
    "....KKKKMERPREEEEMMMKKK....",
    "......KKKMEREEEEMMMKKK.....",
    ".......KKKMMEEEMMMKKK......",
    "........KKKMMEMMMKKK.......",
    ".........KKKKMMMKKK........",
    "..........KKKKMKKK.........",
    "............KKKKK..........",
    ".............KKK..........."
  ] };

  const blade10 = { x: 1, y: 6, rows: [
    "......KKKKKKKKKKK..........",
    ".....KKKKKKKKKKKKK.........",
    ".....KKMMMMMMMMMKK.........",
    ".....KKMEEEEEEEMKKK........",
    ".....KKMEEEEEEEMMKK........",
    "....KKKMEEEEEEEEMKK........",
    "....KKMEEEEEEEEEMKK........",
    "....KKMERREEEREEMKKK.......",
    "....KKMEPPEEEREEMMKK.......",
    "....KKMEPPEEEREEEMKK.......",
    "....KKMRPPEEERREEMKK.......",
    "...KKKERPPEEERREEMKKK......",
    "...KKMEPPPEEERREEMMKK......",
    "...KKMEIIPEEEEREEEMKK......",
    "...KKMEIIPEEEERREEMKKK.....",
    "...KKMEIIPEEEERREEMMKK.....",
    "...KKERIIPEEEERREEMMKK.....",
    "...KKERIIPREEERREEEMKK.....",
    "..KKKEPIIPREEERREEEMKKK....",
    "..KKMEPIIPRREERRREEMMKK....",
    "..KKMEPIIPRREERRREEMMKK....",
    "..KKMRPIIPRRRERRREEEMKK....",
    "..KKERPPPPRRRRRRREEEMKKK...",
    "..KKERPPPPRRRRRRRREEMMKK...",
    "..KKERPPPPRRRRRRRREEMMKK...",
    ".KKKEPPPPPRRRRRRRREEEMKKK..",
    ".KKMRPPPPPRRRRRRRREEEMMKK..",
    ".KKERPPPPRRRRRRRRREEEMMKK..",
    ".KKERPPPPRRRRRRRRRREEMMKK..",
    ".KKERPPPPRRRRRRRRRREEEMKKK.",
    ".KKERPPPPRRRRRRRRRREEEMMKK.",
    "KKKEPPPPPRRRRRRRRRREEEMMKK.",
    "KKERPPPPPRRRRRRRRRRREEMMKK.",
    "KKERPPPPRRRRRRRRRRRREEEMKKK",
    "KKERPPRRRRRRRRRRRRRREEEMMKK",
    "KKMERPRRRRRRRRRRRRREEEMMMKK",
    "KKKMERPPRRRRRRRRRREEEMMMKKK",
    ".KKKMMERPRRRRRRRREEEMMMKKK.",
    "..KKKKMERPRRRRRREEEMMMKKK..",
    "...KKKKMERPPRRREEEEMMKKK...",
    ".....KKKMMERPREEEEMMMKK....",
    "......KKKKMEREEEEMMMKKK....",
    ".......KKKKMEEEEMMMKKK.....",
    ".........KKKMMEMMMKKK......",
    "..........KKKKMMMKKK.......",
    "...........KKKKMKKK........",
    ".............KKKKK.........",
    "..............KKK.........."
  ] };

  const blade11 = { x: 2, y: 6, rows: [
    ".....KKKKKKKKKKK...........",
    "....KKKKKKKKKKKKK..........",
    "....KKMMMMMMMMMKK..........",
    "....KKMEEEEEEEMKKK.........",
    "....KKMEEEEEEEMMKK.........",
    "....KKMEEEEEEEEMKK.........",
    "...KKKMEEEEEEEEMKKK........",
    "...KKMERREEEREEMMKK........",
    "...KKMEPPEEEREEMMKK........",
    "...KKMEPPEEERREEMKK........",
    "...KKMEPPEEERREEMKKK.......",
    "...KKMRPPEEERREEMMKK.......",
    "...KKMRPPEEERREEEMKK.......",
    "...KKEIIPEEEERREEMKKK......",
    "..KKKEIIPEEEERREEMMKK......",
    "..KKMEIIPEEEERREEMMKK......",
    "..KKMEIIPEEEERREEEMKKK.....",
    "..KKMEIIPREEERRREEMMKK.....",
    "..KKMRIIPREEERRREEMMKK.....",
    "..KKERIIPRREERRREEEMKK.....",
    "..KKERIIPRREERRREEEMKKK....",
    "..KKERIIPRRRERRRREEMMKK....",
    ".KKKEPPPPRRRRRRRREEEMKK....",
    ".KKMEPPPPRRRRRRRREEEMKKK...",
    ".KKMRPPPPRRRRRRRREEEMMKK...",
    ".KKERPPPPRRRRRRRRREEMMKK...",
    ".KKERPPPPRRRRRRRRREEEMKKK..",
    ".KKERPPPRRRRRRRRRREEEMMKK..",
    ".KKERPPPRRRRRRRRRREEEMMKK..",
    ".KKERPPPRRRRRRRRRRREEEMKK..",
    "KKKEPPPPRRRRRRRRRRREEEMKKK.",
    "KKERPPPPRRRRRRRRRRREEEMMKK.",
    "KKERPPPPRRRRRRRRRRREEEMMKK.",
    "KKERPPPRRRRRRRRRRRRREEEMKKK",
    "KKERPRRRRRRRRRRRRRRREEEMMKK",
    "KKMERPRRRRRRRRRRRRREEEMMMKK",
    "KKKMERPPRRRRRRRRRREEEMMMKKK",
    ".KKKMMERPRRRRRRRREEEMMMKKK.",
    "..KKKKMERPRRRRRREEEMMMKKK..",
    "...KKKKMERPPRRREEEEMMKKK...",
    ".....KKKMMERPREEEEMMMKK....",
    "......KKKKMEREEEEMMMKKK....",
    ".......KKKKMEEEEMMMKKK.....",
    ".........KKKMMEMMMKKK......",
    "..........KKKKMMMKKK.......",
    "...........KKKKMKKK........",
    ".............KKKKK.........",
    "..............KKK.........."
  ] };

  const blade12 = { x: 2, y: 6, rows: [
    ".....KKKKKKKKKKK...........",
    "....KKKKKKKKKKKKK..........",
    "....KKMMMMMMMMMKK..........",
    "....KKMEEEEEEEMKKK.........",
    "....KKMEEEEEEEMMKK.........",
    "....KKMEEEEEEEEMKK.........",
    "...KKKMEEEEEEEEMKKK........",
    "...KKMERREEEREEMMKK........",
    "...KKMEPPEEEREEMMKK........",
    "...KKMEPPEEERREEMKK........",
    "...KKMEPPEEERREEMKKK.......",
    "...KKMRPPEEERREEMMKK.......",
    "...KKMRPPEEERREEEMKK.......",
    "...KKEIIPEEEERREEMKKK......",
    "..KKKEIIPEEEERREEMMKK......",
    "..KKMEIIPEEEERREEMMKK......",
    "..KKMEIIPEEEERREEEMKKK.....",
    "..KKMEIIPPEEERRREEMMKK.....",
    "..KKMRIIPPEEERRREEMMKK.....",
    "..KKERIIPPREERRREEEMKK.....",
    "..KKERIIPPREERRREEEMKKK....",
    "..KKERIIPRRRERRRREEMMKK....",
    ".KKKEPPPPRRRRRRRREEEMKK....",
    ".KKMEPPPPRRRRRRRREEEMKKK...",
    ".KKMRPPPPRRRRRRRREEEMMKK...",
    ".KKERPPPPRRRRRRRRREEMMKK...",
    ".KKERPPPPRRRRRRRRREEEMKKK..",
    ".KKERPPPPRRRRRRRRREEEMMKK..",
    ".KKERPPPPRRRRRRRRREEEMMKK..",
    ".KKERPPPPRRRRRRRRRREEEMKK..",
    "KKKEPPPPPRRRRRRRRRREEEMKKK.",
    "KKERPPPPPRRRRRRRRRREEEMMKK.",
    "KKERPPPPPRRRRRRRRRREEEMMKK.",
    "KKERPPPPRRRRRRRRRRRREEEMKKK",
    "KKERPPRRRRRRRRRRRRRREEEMMKK",
    "KKMERPRRRRRRRRRRRRREEEMMMKK",
    "KKKMEEPPRRRRRRRRRREEEMMMKKK",
    ".KKKKMERPRRRRRRRREEEMMMKKK.",
    "..KKKKMERPPRRRRRREEMMMMKK..",
    "....KKKMEERPPRRREEEMMMKKK..",
    ".....KKKKMERRPREEEMMMKKK...",
    "......KKKKMEEREEEMMMKKK....",
    "........KKKKEEEEMMMKKK.....",
    ".........KKKKMEMMMMKK......",
    "...........KKKMMMMKKK......",
    "............KKKKMKKK.......",
    ".............KKKKKK........",
    "...............KKK........."
  ] };

  const knot = { x: -2, y: -2, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKK...",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKERRRRRRRRRRRRRRRRRREEEKKK.",
    "KKKEPPIIIIIIIPPPPPPPPREEEMKK.",
    "KKERRPIIIIIIIPPPPPPRREEEEMKKK",
    "KKERRPPPPPPPPPPRRRRRREEEEMMKK",
    "KKMERRPPPPPPRRRRRRRREEEEEMKKK",
    "KKKMERRPPPPRRRRRRRRREEEEMMKK.",
    ".KKMMERPPPRRRRRRRRREEEEEMKKK.",
    ".KKKMMRRPRRRRRRRRREEEEEMMKK..",
    "..KKKMERRRRRRRRREEEEEEMMKKK..",
    "...KKMMERRRRRRREEEEEMMMKKK...",
    "...KKKMMERRRREEEEEMMMMMKK....",
    "....KKKMMEEEEEEEEMMMMMKKK....",
    ".....KKMMMMMMMMMMMMMMMKK.....",
    ".....KKKMMMMMMMMMMMMMKKK.....",
    "......KKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 23, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const a = t * Math.PI / 30;
    const sway = Math.round(5 * Math.sin(a) + Math.sin(a * 2));
    paint([blade0, blade1, blade2, blade3, blade4, blade5, blade6, blade7, blade8, blade9, blade10, blade11, blade12][6 + sway]);
    paint(knot);
    return canvas;
  };
})();
return necktie_16bit;
},
function(){
const sock_16bit = (() => {
  // 靴下　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", S: "#8089a9", A: "#acbad3", C: "#dee8fc",
    W: "#fffef9"
  };

  const knit0 = { x: -2, y: 1, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKK........................",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKK.......................",
    "....KKSSSSSSSSSSSSSSSSSSSSSSSKK.......................",
    "....KKSAAAAAAAAAAAAAAAAAAAAASKK.......................",
    "....KKSAAAAAAAAAAAAAAAAAAAAASKK.......................",
    "....KKSACCCCCCCCCCCCCCCCCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSAACWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSAACWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACCWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACCWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACCWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACWWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACWWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACWWWWWWWWWWWWWWWWWCCASKK.......................",
    "...KKSACWWWWWWWWWWWWWWWWWCCASKK.......................",
    "..KKKAACWWWWWWWWWWWWWWWWWCCASKKKK.....................",
    "..KKAACCAAAWWWWWWWWWWWWWWCCCASKKKK....................",
    ".KKKACCCCCCAAAWWWWWWWWWWWWCCCASSKKKK..................",
    ".KKAACCCCCCCCAAWWWWWWWWWWWACCASSSKKKKKKK..............",
    "KKKACCCCCCCCCCAAWWWWWWWWWAWCCCASSSSKKKKKKKKK..........",
    "KKACCCCCCCCCCCCAWWWWWWWWAWWWACCCAASSSSSKKKKKKK........",
    "KKAACCCCCCCCCCCAAWWWWWWAWWWAWWCCCCCAAASSSSSKKKK.......",
    "KKAAACCCCCCCCCCCAAWWWWWWWWAWWWWCCCCCCCCAAAASSKKKK.....",
    "KKAAAACCCCCCCCCCAAWWWWWWWAWWWWWWWCCCCCCCACCAASKKKK....",
    "KKSAAAACCCCCCCCCAAWWWWWWWWWWWWWWWWWWWCAACCCCCAASKKK...",
    "KKSASAAAACCCCCCAAAWWWWWWWWWWWWWWWWWWWACCWWWCCCCASKKK..",
    "KKSAASSAAAAAACCAAAWWWWWWWWWWWWWWWWWWACCCWWWWWCCCASKKK.",
    "KKKSASSSAAAAAAAAAAAWWWWWWWWWWWWWWWWWACCCCCWWWWWCCASKK.",
    ".KKSSASSSSAAAAAAAAAWWWWWWWWWWWWWWWWACCCCCCCCWWWCCAAKKK",
    ".KKKSSSSSSSSSAAAAAACWWWWWWWWWWWWWWWACCCCCCCCCCCCCCASKK",
    "..KKSSSSSSSSSSSSSAACCCWWWWWWWWWWWWACCCCCCCCCCCCCCAASKK",
    "..KKKSSSSSSSSSSSSAACCCCCCWWWWWWWWWACCCCCCCCCCCCCCAASKK",
    "...KKKKSSSSSSSSSSAACCCCCCCCCWWWWWACCCCCCCCCCCCCCAAASKK",
    "....KKKKKSSSSSSSSSAAAACCCCCCCCCCCAACCCCCCCCCCAAAAAAKKK",
    "......KKKKKKKSSSSSSSAAAACCCCCCCCCAAAACCCAAAAAAAAAAAKK.",
    "........KKKKKKKKKKSSSSAAAAACCCCCCAAAAAAAAAAAAAAAAASKK.",
    "............KKKKKKKKSSSSAAAAACCCCAAAAAAAAAAAAAAAASKKK.",
    ".................KKKKKSSSSAAAAAAAAAAAAAAAAAAAAAASSKK..",
    "...................KKKKKSSSSSSAAAAAAAAAAAAAAAAASSKKK..",
    ".....................KKKKKSSSSSSSSSSAAAAAAASSSSSKKK...",
    ".......................KKKKKKKSSSSSSSSSSSSSSSSKKKK....",
    ".........................KKKKKKKKKKKSSSSSSKKKKKKK.....",
    ".............................KKKKKKKKKKKKKKKKKK.......",
    "...................................KKKKKKKK..........."
  ] };

  const knit1 = { x: -2, y: 1, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKK........................",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKK.......................",
    "....KKSSSSSSSSSSSSSSSSSSSSSSSKK.......................",
    "....KKSAAAAAAAAAAAAAAAAAAAAASKK.......................",
    "....KKSAAAAAAAAAAAAAAAAAAAAASKK.......................",
    "....KKSACCCCCCCCCCCCCCCCCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSAACWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSAACWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACCWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACCWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACCWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACWWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACWWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACWWWWWWWWWWWWWWWWWCCASKK.......................",
    "...KKSACWWWWWWWWWWWWWWWWWCCASKK.......................",
    "..KKKAACWWWWWWWWWWWWWWWWWCCASKKKK.....................",
    "..KKAACCAAAWWWWWWWWWWWWWWCCCASKKKK....................",
    ".KKKACCCCCCAAAWWWWWWWWWWWWCCCASSKKKKK.................",
    ".KKAACCCCCCCCAAWWWWWWWWWWWACCASSSKKKKKKKKKK...........",
    "KKKACCCCCCCCCCAAWWWWWWWWWAWCCCASSSSSKKKKKKKKKK........",
    "KKACCCCCCCCCCCCAWWWWWWWWAWWWACCCCAASSSSSSSKKKKK.......",
    "KKAACCCCCCCCCCCAAWWWWWWAWWWAWWCCCCCCCAAAAAASSKKKK.....",
    "KKAAACCCCCCCCCCCAAWWWWWWWWAWWWWCCCCCCCCCACCAASKKKK....",
    "KKAAAACCCCCCCCCCAAWWWWWWWAWWWWWWWWCCCCCACCCCCAASKKK...",
    "KKSAAAACCCCCCCCCAAWWWWWWWWWWWWWWWWWWWWACWWWCCCCASKKK..",
    "KKSASAAAACCCCCCAAAWWWWWWWWWWWWWWWWWWWACCWWWWWCCCASKKK.",
    "KKSAASSAAAAAACCAAAWWWWWWWWWWWWWWWWWWACCCCCWWWWWCCASKK.",
    "KKKSASSSAAAAAAAAAAAWWWWWWWWWWWWWWWWWACCCCCCCWWWCCAAKKK",
    ".KKSSASSSSAAAAAAAAAWWWWWWWWWWWWWWWWACCCCCCCCCCCCCCASKK",
    ".KKKSSSSSSSSSAAAAAACWWWWWWWWWWWWWWWACCCCCCCCCCCCCAASKK",
    "..KKSSSSSSSSSSSSSAACCCWWWWWWWWWWWWACCCCCCCCCCCCCCAASKK",
    "..KKKSSSSSSSSSSSSAACCCCCCWWWWWWWWWACCCCCCCCCCCCCAAASKK",
    "...KKKKSSSSSSSSSSAACCCCCCCCCWWWWWACCCCCCCCCCCCAAAAAKKK",
    "....KKKKKSSSSSSSSSAAAACCCCCCCCCCCAACCCCCCCCAAAAAAAAKK.",
    "......KKKKKKKSSSSSSSAAAACCCCCCCCCAAAACCAAAAAAAAAAASKK.",
    "........KKKKKKKKKKSSSSAAAAACCCCCCAAAAAAAAAAAAAAAASKKK.",
    "............KKKKKKKKSSSSAAAAACCCCAAAAAAAAAAAAAAASSKK..",
    ".................KKKKKSSSSAAAAAAAAAAAAAAAAAAAAASSKKK..",
    "...................KKKKKSSSSSSAAAAAAAAAAAAAAASSSKKK...",
    ".....................KKKKKSSSSSSSSSSAAAAASSSSSKKKK....",
    ".......................KKKKKKKSSSSSSSSSSSSSSKKKKK.....",
    ".........................KKKKKKKKKKKSSSSSKKKKKK.......",
    ".............................KKKKKKKKKKKKKKKK.........",
    "...................................KKKKKKK............"
  ] };

  const knit2 = { x: -2, y: 1, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKK........................",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKK.......................",
    "....KKSSSSSSSSSSSSSSSSSSSSSSSKK.......................",
    "....KKSAAAAAAAAAAAAAAAAAAAAASKK.......................",
    "....KKSAAAAAAAAAAAAAAAAAAAAASKK.......................",
    "....KKSACCCCCCCCCCCCCCCCCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSAACWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSAACWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACCWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACCWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACCWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACWWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACWWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACWWWWWWWWWWWWWWWWWCCASKK.......................",
    "...KKSACWWWWWWWWWWWWWWWWWCCASKK.......................",
    "..KKKAACWWWWWWWWWWWWWWWWWCCASKKKK.....................",
    "..KKAACCAAAWWWWWWWWWWWWWWCCCASKKKK....................",
    ".KKKACCCCCCAAAWWWWWWWWWWWWCCCASSKKKKK.................",
    ".KKAACCCCCCCCAAWWWWWWWWWWWACCASSSKKKKKKKKKK...........",
    "KKKACCCCCCCCCCAAWWWWWWWWWAWCCCASSSSSKKKKKKKKKK........",
    "KKACCCCCCCCCCCCAWWWWWWWWAWWWACCCCAASSSSSSSKKKKKK......",
    "KKAACCCCCCCCCCCAAWWWWWWAWWWAWWCCCCCCCAAAAAAASKKKKK....",
    "KKAAACCCCCCCCCCCAAWWWWWWWWAWWWWCCCCCCCCCACCCAAAKKKK...",
    "KKAAAACCCCCCCCCCAAWWWWWWWAWWWWWWWWCCCCAACCCCCCCASKKK..",
    "KKSAAAACCCCCCCCCAAWWWWWWWWWWWWWWWWWWWACCWWWCCCCCASKKK.",
    "KKSASAAAACCCCCCAAAWWWWWWWWWWWWWWWWWWACCCWWWWWCCCCASKK.",
    "KKSAASSAAAAAACCAAAWWWWWWWWWWWWWWWWWWACCCCCWWWWWCCAAKKK",
    "KKKSASSSAAAAAAAAAAAWWWWWWWWWWWWWWWWACCCCCCCCWWWCCCASKK",
    ".KKSSASSSSAAAAAAAAAWWWWWWWWWWWWWWWWACCCCCCCCCCCCCAASKK",
    ".KKKSSSSSSSSSAAAAAACWWWWWWWWWWWWWWACCCCCCCCCCCCCCAASKK",
    "..KKSSSSSSSSSSSSSAACCCWWWWWWWWWWWWACCCCCCCCCCCCCAAASKK",
    "..KKKSSSSSSSSSSSSAACCCCCCWWWWWWWWACCCCCCCCCCCCAAAAAKKK",
    "...KKKKSSSSSSSSSSAACCCCCCCCCWWWWWAACCCCCCCCAAAAAAAAKK.",
    "....KKKKKSSSSSSSSSAAAACCCCCCCCCCCAAAACCAAAAAAAAAAASKK.",
    "......KKKKKKKSSSSSSSAAAACCCCCCCCCAAAAAAAAAAAAAAAASKKK.",
    "........KKKKKKKKKKSSSSAAAAACCCCCCAAAAAAAAAAAAAAASSKK..",
    "............KKKKKKKKSSSSAAAAACCCCAAAAAAAAAAAAAASSKKK..",
    ".................KKKKKSSSSAAAAAAAAAAAAAAAAAAASSSKKK...",
    "...................KKKKKSSSSSSSSSAAAAAAAAASSSSKKKK....",
    ".....................KKKKKSSSSSSSSSSSSSSSSSSKKKKK.....",
    ".......................KKKKKKKKKKSSSSSSSSKKKKKK.......",
    ".........................KKKKKKKKKKKKKKKKKKKK.........",
    "................................KKKKKKKKKK............"
  ] };

  const knit3 = { x: -2, y: 1, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKK........................",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKK.......................",
    "....KKSSSSSSSSSSSSSSSSSSSSSSSKK.......................",
    "....KKSAAAAAAAAAAAAAAAAAAAAASKK.......................",
    "....KKSAAAAAAAAAAAAAAAAAAAAASKK.......................",
    "....KKSACCCCCCCCCCCCCCCCCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSAACWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSAACWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACCWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACCWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACCWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACWWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACWWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACWWWWWWWWWWWWWWWWWCCASKK.......................",
    "...KKSACWWWWWWWWWWWWWWWWWCCASKKK......................",
    "..KKKAACWWWWWWWWWWWWWWWWWCCASKKKKK....................",
    "..KKAACCAAAWWWWWWWWWWWWWWCCCASSKKKKKK.................",
    ".KKKACCCCCCAAAWWWWWWWWWWWWCCCASSSKKKKKKKKKK...........",
    ".KKAACCCCCCCCAAWWWWWWWWWWWACCASSSSSSKKKKKKKKKK........",
    "KKKACCCCCCCCCCAAWWWWWWWWWAWCCCASSSSSSSSSSSKKKKKK......",
    "KKACCCCCCCCCCCCAWWWWWWWWAWWWACCCCCAAAASSSAASSKKKKK....",
    "KKAACCCCCCCCCCCAAWWWWWWAWWWAWWCCCCCCCCCCACCAASSKKKK...",
    "KKAAACCCCCCCCCCCAAWWWWWWWWAWWWWCCCCCCCCACCCCCAASSKKK..",
    "KKAAAACCCCCCCCCCAAWWWWWWWAWWWWWWWWWWWCACWWWCCCCASSKKK.",
    "KKSAAAACCCCCCCCCAAWWWWWWWWWWWWWWWWWWWACCWWWWWCCCAASKK.",
    "KKSASAAAACCCCCCAAAWWWWWWWWWWWWWWWWWWACCCCCWWWWWCCAAKKK",
    "KKSAASSAAAAAACCAAAWWWWWWWWWWWWWWWWWWACCCCCCCWWWCCCASKK",
    "KKKSASSSAAAAAAAAAAAWWWWWWWWWWWWWWWWACCCCCCCCCCCCCCASKK",
    ".KKSSASSSSAAAAAAAAAWWWWWWWWWWWWWWWWACCCCCCCCCCCCCAASKK",
    ".KKKSSSSSSSSSAAAAAACWWWWWWWWWWWWWWACCCCCCCCCCCCCCAASKK",
    "..KKSSSSSSSSSSSSSAACCCWWWWWWWWWWWWACCCCCCCCCCCCCAAAKKK",
    "..KKKSSSSSSSSSSSSAACCCCCCWWWWWWWWACCCCCCCCCCCCAAAAAKK.",
    "...KKKKSSSSSSSSSSAACCCCCCCCCWWWWWAACCCCCCCCAAAAAAASKK.",
    "....KKKKKSSSSSSSSSAAAACCCCCCCCCCCAAAACCAAAAAAAAAASKKK.",
    "......KKKKKKKSSSSSSSAAAACCCCCCCCCAAAAAAAAAAAAAAAASKK..",
    "........KKKKKKKKKKSSSSAAAAACCCCCCAAAAAAAAAAAAAAASKKK..",
    "............KKKKKKKKSSSSAAAAACCCCAAAAAAAAAAAAAASSKK...",
    ".................KKKKKSSSSAAAAAAAAAAAAAAAAAAASSSKKK...",
    "...................KKKKKSSSSSSSSSAAAAAAAASSSSSKKKK....",
    ".....................KKKKKSSSSSSSSSSSSSSSSSSKKKKK.....",
    ".......................KKKKKKKKKKSSSSSSSSKKKKKK.......",
    ".........................KKKKKKKKKKKKKKKKKKKK.........",
    "................................KKKKKKKKKK............"
  ] };

  const knit4 = { x: -2, y: 1, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKK........................",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKK.......................",
    "....KKSSSSSSSSSSSSSSSSSSSSSSSKK.......................",
    "....KKSAAAAAAAAAAAAAAAAAAAAASKK.......................",
    "....KKSAAAAAAAAAAAAAAAAAAAAASKK.......................",
    "....KKSACCCCCCCCCCCCCCCCCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "....KKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKKSACWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSAACWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSAACWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACCWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACCWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACCWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACWWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACWWWWWWWWWWWWWWWWCCCASKK.......................",
    "...KKSACWWWWWWWWWWWWWWWWWCCASKK.......................",
    "...KKSACWWWWWWWWWWWWWWWWWCCASKKK......................",
    "..KKKAACWWWWWWWWWWWWWWWWWCCASKKKKK....................",
    "..KKAACCAAAWWWWWWWWWWWWWWCCCASSKKKKKKKKK..............",
    ".KKKACCCCCCAAAWWWWWWWWWWWWCCCASSSKKKKKKKKKKKKK........",
    ".KKAACCCCCCCCAAWWWWWWWWWWWACCAASSSSSSSSKKKKKKKKK......",
    "KKKACCCCCCCCCCAAWWWWWWWWWAWWCCAAAAAAAASSSSSSSKKKKK....",
    "KKACCCCCCCCCCCCAWWWWWWWWAWWWACCCCCCCCAAAAAAAASSKKKK...",
    "KKAACCCCCCCCCCCAAWWWWWWAWWWAWWWCCCCCCCCCACCCAAASSKKK..",
    "KKAAACCCCCCCCCCCAAWWWWWWWWAWWWWWWWCCCCCACCCCCCCASSKKK.",
    "KKAAAACCCCCCCCCCAAWWWWWWWAWWWWWWWWWWWWCCWWWWCCCCAASKK.",
    "KKSAAAACCCCCCCCCAAWWWWWWWWWWWWWWWWWWWCCCWWWWWWWCCAAKKK",
    "KKSASAAAACCCCCCAAAWWWWWWWWWWWWWWWWWWACCCCCCWWWWCCCASKK",
    "KKSAASSAAAAAACCAAAWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCASKK",
    "KKKSASSSAAAAAAAAAAAWWWWWWWWWWWWWWWWACCCCCCCCCCCCCAASKK",
    ".KKSSASSSSAAAAAAAAAWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCAASKK",
    ".KKKSSSSSSSSSAAAAAACWWWWWWWWWWWWWWACCCCCCCCCCCCCAAAKKK",
    "..KKSSSSSSSSSSSSSAACCCWWWWWWWWWWWWCCCCCCCCCCCCAAAAAKK.",
    "..KKKSSSSSSSSSSSSAACCCCCCWWWWWWWWACCCCCCCCCAAAAAAASKK.",
    "...KKKKSSSSSSSSSSAACCCCCCCCCWWWWWAAACCCAAAAAAAAAASKKK.",
    "....KKKKKSSSSSSSSSAAAACCCCCCCCCCCAAAAAAAAAAAAAAAASKK..",
    "......KKKKKKKSSSSSSSAAAACCCCCCCCCAAAAAAAAAAAAAAASKKK..",
    "........KKKKKKKKKKSSSSAAAAACCCCCCAAAAAAAAAAAAAASSKK...",
    "............KKKKKKKKSSSSAAAAACCCCAAAAAAAAAAAASSSKKK...",
    ".................KKKKKSSSSAAAAAAAAAAAAAAASSSSSKKKK....",
    "...................KKKKKSSSSSSSSSSSSSSSSSSSSKKKKK.....",
    ".....................KKKKKSSSSSSSSSSSSSSSKKKKKK.......",
    ".......................KKKKKKKKKKKKKKKKKKKKKK.........",
    ".........................KKKKKKKKKKKKKKKKK............"
  ] };

  const cuff = { x: 0, y: -2, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKAAAAAAAAAAAAAAAAAAAAAAKKK.",
    "KKKAWWWWWWWWWWWWWWWWAAWWAAAKKK",
    "KKSCCWWCCWWCCWWCCWWCAACCAAASKK",
    "KKSCCWWCCWWCCWWCCWWCAACCAAASKK",
    "KKSCCWWCCWWCCWWCCWWCAACCAAASKK",
    "KKSCCWWCCWWCCWWCCWWCAACCAAASKK",
    "KKSCCWWCCWWCCWWCCWWCAACCAAASKK",
    "KKSCCWWCCWWCCWWCCWWCAACCAAASKK",
    "KKSAAAAAAAAAAAAAAAAAAAAAAAASKK",
    "KKKAAAAAAAAAAAAAAAAAAAAAAAAKKK",
    ".KKSSSSSSSSSSSSSSSSSSSSSSSSKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKK.."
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
    const t = frame % 52;
    const flex = pulse(t, 3, 14, 18, 30) + .4 * pulse(t, 29, 33, 36, 45);
    const rise = Math.round(3 * flex);
    paint([knit0, knit1, knit2, knit3, knit4][Math.round(4 * flex)]);
    stretch(cuff, 15, 10, 1 + flex * .1, 1 + rise * .075);
    return canvas;
  };
})();
return sock_16bit;
},
function(){
const skirt_16bit = (() => {
  // スカート　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#292e5a", S: "#5975b5", A: "#91ace1",
    a: "#181935", b: "#32457f", c: "#455fa2"
  };

  const folds0 = { x: -2, y: 1, rows: [
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "..........KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK...........",
    ".........KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK..........",
    ".........KKaaaaabBBBBBBBaaaaaaaaaaaaaaaaaaaaKK..........",
    ".........KKaabbbbBBBBBBBaaaaaaaaaaaaaaaBBBaaKK..........",
    ".........KKaabSSSBBSSSSSabbbbbbaBbbbbBBBBBaaKKK.........",
    "........KKKabbSSSBBSbbbbBbbbbbbBBbbbbBBBBBBaaKK.........",
    "........KKaabSSSbBBSbbbbBSSSbbbBBbbbbBBabbBaaKK.........",
    "........KKaabSSSbBSSbccbBSSSbbbBBcccbbBBbbBaaKK.........",
    ".......KKKaabSSSBBSbbccbBSSSbbbBBcccbbBBbbbBaKKK........",
    ".......KKaabSSSSBBSbAccbBSSSbbbBaSccbbBBBbbBaaKK........",
    ".......KKaabASSbBBSbAccbbSSSbbbBaScccbBBabbBaaKK........",
    "......KKKaabASSbBSSbAcbbbSSSbbbBBScccbBBabbbBaKKK.......",
    "......KKaabbASSbBSSAccbbbSSSbbbBBbSccbBBBbbbBaaKK.......",
    "......KKaabASSbbBSbAccbBSSSbbbbBBBSccbbBBBbbBaaKK.......",
    "......KKaabASSbbBSbAccbBSSSbbbbBBBSccbbBBabbbBaKKK......",
    ".....KKKaabSSSbbBSbcccbBSSSbbbbBBBSccbbBBabbbBaaKK......",
    ".....KKaabSSSbbbSSbcccbBSSSbbbbBBBccccbBBabbbBaaKK......",
    ".....KKaabSSSbbbSSbcccbBSSSbbbbBBaccccbBBBBbbbBaKKK.....",
    "....KKKaabSSSbbBSbbcccbBSSSbbbbBBaccccbBBBabbbBaaKK.....",
    "....KKaabSSSSbbBSbcccbbBSSSbbbbBBaccccbbBBabbbBBaKK.....",
    "....KKaabSSSbbbSSbcccbbBSSSbbbbBBaccccbbBBabbbbBaKK.....",
    "....KKaabSSSbbbSSbcccbbbSSSbbbbbBBccccbbBBaBbbbBaKKK....",
    "...KKKabSSSSbbaSSbcccbbbSSSbbbbbBBbccccbBBBBbbbBBaKK....",
    "...KKaabSSSbbbaSbbcccbbbSSSbbbbbBBbccccbBBBabbbbBaKK....",
    "...KKaabSSSbbbSSbccccbbbSSSbbbbbBBbccccbbBBabbbbBaKKK...",
    "..KKKaaSSSSbbbSSbccccbbbSSSbbbbbBBbccccbbBBaBbbbBBaKK...",
    "..KKaabSSSbbbbSSbccccbbSSSbbbbbbBBbccbbbbBBaBbbbbBaKK...",
    "..KKaabSSSbbbaSSbcccbbbSSSbbbbbbBBbbbbbbbBBBabbbbBaKKK..",
    ".KKKaabSSSbbbaSbccccbbaSSSbbbbbbBBbbbbbbbBBBabbbbBBaKK..",
    ".KKaabSSSSbbbSSbccccbbBSSSbbbbbbBBabbbbbbBBBaBbbbbBaKK..",
    ".KKaabSSSbbbbSSbccccbbBSSSbbbbbbBBabbbbbbbBBaBbbbbBaKK..",
    ".KKaabSSSbbbaSSbbbbbbbbSSSbbbbbbBBabbbbbbbBBaabbbbBBKKK.",
    "KKKaaSSSbbbbaSSbbbbbbbbSSSbbbbbbBBBbbbbbbbBBBabbbbbBaKK.",
    "KKaabSbbbbbbSSSSSSSSbbbbbbbbbbbbBBBbbbbbbbBBBaBbbbbBaKK.",
    "KKaabbbbaaaaSSbbbbbbbbbSSSbbbbbbBBBbbbbbbbBBBaBbbbBBBKKK",
    "KKKaaaaaaaaaSSbbbbbbbbbbbbSSSSbbBBBbBBBBBBBBBaabBBBBBaKK",
    ".KKKKaaaaaKKKaaaaaaaaabbbbbbbbbbBBBbbbbbbbbBBaaBBBBaaaKK",
    "..KKKKKKKKKKKKKaaaaaaaaaaaabbbbbBBBbbbbbbbbBBBaBBaaaKKKK",
    "....KKKKKKK.KKKKKKaaaaaaaaaKaaaaaaaaBBBbbbbBBBaaaaKKKKK.",
    "..............KKKKKKKKaaaKKKKKaaaaaaaaaaaBBBBBaaKKKKK...",
    ".................KKKKKKKKKKKKKKKKKaaaaaaKKKKKKKKKKK.....",
    ".....................KKKKK...KKKKKKKKKKKKKKKKKKKK.......",
    ".................................KKKKKKKK..............."
  ] };

  const folds1 = { x: -1, y: 1, rows: [
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".........KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK............",
    "........KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK...........",
    "........KKaaaaabBBBBBBBaaaaaaaaaaaaaaaaaaaaKK...........",
    "........KKaabbbbBBBBBBBaaaaaaaaaaaaaaaBBBaaKK...........",
    "........KKaabSSSBBSSSSSabbbbbbaBbbbbBBBBBaaKKK..........",
    ".......KKKabbSSSBBSbbbbBbbbbbbBBbbbbBBaBBBaaKK..........",
    ".......KKaabSSSSBBSbbbbBSSSbbbBBbbbbBBabbBaaKK..........",
    ".......KKaabSSSbBSSbccbBSSSbbbBBcccbbBBbbBBaKKK.........",
    ".......KKaabSSSbBSSbccbBSSSbbbBacccbbBBBbbBaaKK.........",
    "......KKKabbSSSbBSbAccbBSSSbbbBBSccbbBBabbBaaKK.........",
    "......KKaabASSSBBSbAccbBSSSbbbBBScccbBBabbBBaKKK........",
    "......KKaabASSbBBSbAccbBSSSbbbBBScccbBBBbbbBaaKK........",
    "......KKaabASSbBSSAcccbbSSSbbbbBBSccbbBBBbbBaaKK........",
    ".....KKKabASSSbBSSAccbbbSSSbbbbBBSccbbBBabbbBaKKK.......",
    ".....KKaabASSSbBSSAccbbbSSSbbbbBaSccbbBBabbbBaaKK.......",
    ".....KKaabSSSbbBSbbccbbbSSSbbbbBaSccbbBBBbbbBBaKK.......",
    ".....KKaabSSSbbBSbcccbbbSSSbbbbBaccccbbBBBbbbBaKKK......",
    "....KKKabSSSSbbSSbcccbbbSSSbbbbBBccccbbBBabbbBaaKK......",
    "....KKaabSSSSbbSSbcccbbbSSSbbbbBBccccbbBBabbbBBaKK......",
    "....KKaabSSSbbbSSbcccbbbSSSbbbbBBccccbbBBaBbbbBaKKK.....",
    "....KKaabSSSbbbSSbcccbaSSSbbbbbBBccccbbBBBabbbBaaKK.....",
    "...KKKabSSSSbbaSbbcccbBSSSbbbbbBBacccbbbBBabbbbBaKK.....",
    "...KKaabSSSSbbaSbccccbBSSSbbbbbBBaccccbbBBabbbbBaKKK....",
    "...KKaabSSSbbbSSbccccbBSSSbbbbbBBaccccbbBBaBbbbBBaKK....",
    "...KKaaSSSSbbbSSbccccbBSSSbbbbbBBaccccbbBBBabbbbBaKK....",
    "..KKKabSSSSbbbSSbcccbbBSSSbbbbbBBBccbbbbBBBabbbbBaKKK...",
    "..KKaabSSSSbbaSSbcccbbBSSSbbbbbBBBbbbbbbbBBaBbbbBBaKK...",
    "..KKaabSSSbbbaSbbcccbbBSSSbbbbbBBBbbbbbbbBBaBbbbbBaKK...",
    "..KKaaSSSSbbbSSbccccbbbSSSbbbbbbBBbbbbbbbBBaabbbbBaKKK..",
    ".KKKabSSSSbbbSSbccccbbbSSSbbbbbbBBbbbbbbbBBBabbbbbBaKK..",
    ".KKaabSSSSbbbSSbccccbbbSSSbbbbbbBBbbbbbbbbBBaBbbbbBaKK..",
    ".KKaabSSSbbbaSSbbbbbbbbSSSbbbbbbBBabbbbbbbBBaBbbbbBBKKK.",
    ".KKaaSSSSbbbaSSbbSSSbbbSSSbbbbbbBBabbbbbbbBBaabbbbbBaKK.",
    "KKKabSSbbbbbSSSSSbbbbbbSSSbbbbbbBBBbbbbbbbBBBabbbbbBaKK.",
    "KKaabbbbaaaaSSbbbbbbbbbbbbSSSSbbBBBbBBBbbbBBBaBbbbBBBKKK",
    "KKaaaaaaaaaaSSbbbbbbaabbbbbbbbbbBBBbbbbBBBbBBaBbBBBBBaKK",
    "KKKaaaaaaaaaaabbaaaaaaaaaaabbbbbBBBbbbbbbbbBBaaBBBBaaaKK",
    ".KKKKaaaaaKKKaaaaaaaaaaaaaaaaaaaaaaaBBBbbbbBBBaBBaaaKKKK",
    "..KKKKKKKKKKKKKaaaaaaaaaaaKKKaaaaaaaaaaBBBBBBBaaaaKKKKK.",
    "....KKKKKKK.KKKKKKKKKKKKKKKKKKKKaaaaaaaaaKKBBBaaKKKKK...",
    "..............KKKKKKKKKKKKK.KKKKKKKKaaaKKKKKKKKKKKK.....",
    "...............................KKKKKKKKKKKKKKKKKK.......",
    "...................................KKKKK................"
  ] };

  const folds2 = { x: -1, y: 1, rows: [
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".........KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK............",
    "........KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK...........",
    "........KKaaaaabBBBBBBBaaaaaaaaaaaaaaaaaaaaKK...........",
    "........KKaabbbbBBBBBBBaaaaaaaaaaaaaaaBBBaaKK...........",
    "........KKaabSSSBBSSSSSabbbbbbaBbbbbBBBBBaaKKK..........",
    ".......KKKaabSSSBBSbbbbBbbbbbbBBbbbbBBaBBBaaKK..........",
    ".......KKaabSSSSBBSbbbbBSSSbbbBBbbbbBBabbBaaKK..........",
    ".......KKaabSSSbBSSbccbBSSSbbbBBcccbbBBbbBaaKKK.........",
    ".......KKaabSSSbBSSbccbBSSSbbbBacccbbBBBbbBaaKK.........",
    "......KKKaabSSSbBSbAccbBSSSbbbBBSccbbBBabbBaaKK.........",
    "......KKaabASSSBBSbAccbBSSSbbbBBScccbBBabbBBaKKK........",
    "......KKaabASSbBBSbAccbBSSSbbbBBScccbbBBbbbBaaKK........",
    "......KKaabASSbBBSAcccbbSSSbbbbBBSccbbBBBbbBaaKK........",
    ".....KKKaaASSSbBSSAccbbbSSSbbbbBBSccbbBBabbbBaKKK.......",
    ".....KKaabASSSbBSSAccbbbSSSbbbbBaScccbBBabbbBaaKK.......",
    ".....KKaabSSSbbBSbbccbbbSSSbbbbBaScccbBBBbbbBaaKK.......",
    ".....KKaabSSSbbBSbcccbbbSSSbbbbBabcccbbBBabbbBaKKK......",
    "....KKKaabSSSbbBSbcccbbbSSSbbbbBBbcccbbBBabbbBaaKK......",
    "....KKaabSSSSbbSSbcccbbbSSSbbbbBBbccccbBBabbbBaaKK......",
    "....KKaabSSSbbbSSbcccbbbSSSbbbbBBbccccbBBBBbbbBaKK......",
    "....KKaabSSSbbbSSbcccbbSSSbbbbbBBaccccbbBBabbbBaKKK.....",
    "...KKKaaSSSSbbaSSbcccbBSSSbbbbbBBaccccbbBBabbbbBaKK.....",
    "...KKaabSSSSbbaSbccccbBSSSbbbbbBBabccccbBBabbbbBaKK.....",
    "...KKaabSSSbbbSSbccccbBSSSbbbbbBBabccccbBBaBbbbBaKKK....",
    "...KKaabSSSbbbSSbccccbBSSSbbbbbBBBbccccbBBBabbbbBaKK....",
    "..KKKaaSSSSbbbSSbcccbbBSSSbbbbbBBBbbbbbbbBBabbbbBaKK....",
    "..KKaabSSSSbbbSSbcccbbBSSSbbbbbBBBbbbbbbbBBaBbbbBaKKK...",
    "..KKaabSSSbbbaSSbcccbbBSSSbbbbbBBBbbbbbbbBBaabbbbBaKK...",
    "..KKaabSSSbbbaSbccccbbbSSSbbbbbbBBbbbbbbbBBBabbbbBaKK...",
    ".KKKaaSSSSbbbSSbccccbbbSSSbbbbbbBBbbbbbbbBBBabbbbbaKKK..",
    ".KKaabSSSSbbbSSbccccbbbSSSbbbbbbBBabbbbbbbBBaBbbbbBaKK..",
    ".KKaabSSSbbbbSSbbbbbbbbSSSbbbbbbBBabbbbbbbBBaabbbbBaKK..",
    ".KKaabSSSbbbaSSbbbbbbbbSSSbbbbbbBBBbbbbbbbBBBabbbbbBKKK.",
    "KKKaaSSSSbbbaSSbbSSSbbbSSSbbbbbbBBBbBBBbbbBBBabbbbbBaKK.",
    "KKaabSSbbbbbSSSSSbbbbbbbbbSSSSbbBBBbbbbBBBbBBaBbbbBBaKK.",
    "KKaabbbbaaaaSSbbbbbbbbbbbbbbbbbbBBBbbbbbbbbBBaabBBBBBKKK",
    "KKKaaaaaaaaaSSbbbbbbaaaaaaabbbbbaaaaBBBbbbbBBBaBBBBBBaKK",
    ".KKKaaaaaaaaaabbaaaaaaaaaaaKKaaaaaaaaaaBBBBBBBaaaaaaaaKK",
    "..KKKKaaaaKKKKaaaaaaaaaaaKKKKKKKaaaaaaaaaKKBBBaaaaKKKKKK",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaaKKKKKKKKKKKKKKKK.",
    ".....KKKKKK..KKKKKKKKKKKKK.....KKKKKKKKKKKKKKKKKKKK.....",
    "...................................KKKKK................"
  ] };

  const folds3 = { x: -1, y: 1, rows: [
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".........KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK............",
    ".........KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK...........",
    "........KKKaaaabBBBBBBBaaaaaaaaaaaaaaaaaaaaKK...........",
    "........KKaabbbbBBBBBBBaaaaaaaaaaaaaaaBBBaaKK...........",
    "........KKaabSSSBBSSSSSabbbbbbaBbbbbBBBBBaaKKK..........",
    "........KKaabSSSBBSbbbbBbbbbbbBBbbbbBBaBBBaaKK..........",
    ".......KKKabSSSSBBSbbbbBSSSbbbBBbbbbBBabbBaaKK..........",
    ".......KKaabSSSbBSSbccbBSSSbbbBBcccbbBBbbBBaKKK.........",
    ".......KKaabSSSbBSSbccbBSSSbbbBacccbbBBBbbBaaKK.........",
    ".......KKaabSSSbBSbAccbBSSSbbbBBScccbBBabbBaaKK.........",
    "......KKKabASSSBBSbAccbBSSSbbbBBScccbBBabbBBaKKK........",
    "......KKaabASSbBBSbAccbBSSSbbbBBScccbbBBbbbBaaKK........",
    "......KKaabASSbBBSAcccbBSSSbbbbBBSccbbBBabbBaaKK........",
    "......KKaaASSSbBSSAcccbbSSSbbbbBBScccbBBabbbBaKKK.......",
    ".....KKKabASSSbBSSAccbbbSSSbbbbBaScccbBBabbbBaaKK.......",
    ".....KKaabSSSbbBSbbccbbbSSSbbbbBaScccbBBBBbbBBaKK.......",
    ".....KKaabSSSbbBSbbccbbbSSSbbbbBBbcccbbBBabbbBaKKK......",
    ".....KKaabSSSbbBSbcccbbbSSSbbbbBBbccccbBBabbbBaaKK......",
    "....KKKabSSSSbbSSbcccbbbSSSbbbbBBbccccbBBabbbBBaKK......",
    "....KKaabSSSbbbSSbcccbbbSSSbbbbBBbccccbBBBabbbBaKKK.....",
    "....KKaabSSSbbbSSbcccbbSSSbbbbbBBaccccbbBBabbbBaaKK.....",
    "....KKaaSSSSbbbSSbcccbBSSSbbbbbBBacccccbBBabbbbBaKK.....",
    "...KKKabSSSSbbaSbbcccbBSSSbbbbbBBabccccbBBaBbbbBaKKK....",
    "...KKaabSSSbbbaSbccccbBSSSbbbbbBBabccccbBBBabbbBBaKK....",
    "...KKaabSSSbbbSSbccccbBSSSbbbbbBBBbccbbbBBBabbbbBaKK....",
    "...KKaaSSSSbbbSSbccccbBSSSbbbbbBBBbbbbbbbBBabbbbBaKKK...",
    "..KKKabSSSSbbbSSbcccbbBSSSbbbbbBBBbbbbbbbBBaBbbbBBaKK...",
    "..KKaabSSSbbbaSSbcccbbBSSSbbbbbBBBbbbbbbbBBBabbbbBaKK...",
    "..KKaabSSSbbbaSbbcccbbBSSSbbbbbbBBbbbbbbbBBBabbbbBaKKK..",
    "..KKaaSSSSbbbSSbccccbbbSSSbbbbbbBBbbbbbbbBBBaBbbbbBaKK..",
    ".KKKabSSSSbbbSSbccccbbbSSSbbbbbbBBabbbbbbbBBaabbbbBaKK..",
    ".KKaabSSSbbbbSSbccccbbbSSSbbbbbbBBBbbbbbbbBBBabbbbBBKKK.",
    ".KKaabSSSbbbbSSbbbbbbbbSSSbbbbbbBBBbbbbbbbBBBabbbbbBaKK.",
    ".KKaaSSSSbbbaSSbbbbbbbbbbbbSSSbbBBBbBBBBBBBBBaBbbbbBaKK.",
    "KKKabSSbbbbbaSSSSSSSbbbSSSSbbbbbBBBbbbbbbbbBBaabbBBBBKKK",
    "KKaabbbbbbbbSSbbbbbbbbbbbbbbbbbbaaabbbbbbbbBBBaBBBBBBaKK",
    "KKaaaaaaaaaaSSbbbbbbaabbbbbaaaaaaaaaBBBbbbbBBBaaaaaaaaKK",
    "KKKaaaaaaaaaSSbbaaaaaaaaaaaaKKaaaaaaaaaaaBBBBBaaaaKKKKKK",
    ".KKKaaaaaaaaaaaaaaaaaaaaaaaKKKKKKKKaaaaaKKKKKKKKKKKKKKK.",
    "..KKKKaaaaKKKKaaaaaaaaaaaaKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKK......KKKKKKK...............",
    ".....KKKKKK..KKKKKKKKKKKKKK............................."
  ] };

  const folds4 = { x: -1, y: 1, rows: [
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".........KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK............",
    "........KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK...........",
    "........KKaaaaabBBBBBBBaaaaaaaaaaaaaaaaaaaaKK...........",
    "........KKaabbbbBBBBBBBaaaaaaaaaaaaaaaBBBaaKK...........",
    "........KKaabSSSBBSSSSSabbbbbbaBbbbbBBBBBaaKKK..........",
    ".......KKKaabSSSBBSbbbbBbbbbbbBBbbbbBBaBBBaaKK..........",
    ".......KKaabSSSSBBSbbbbBSSSbbbBBbbbbBBBbbBaaKK..........",
    ".......KKaabSSSbBSSbccbBSSSbbbBBcccbbBBbbBBaKKK.........",
    ".......KKaabSSSbBSSbccbBSSSbbbBacccbbBBBbbBaaKK.........",
    "......KKKaabSSSbBSbAccbBSSSbbbBBScccbBBabbBaaKK.........",
    "......KKaabASSSbBSbAccbBSSSbbbBBScccbBBBbbbBaKKK........",
    "......KKaabASSbBBSbAccbBSSSbbbBBScccbbBBbbbBaaKK........",
    "......KKaabASSbBBSAcccbBSSSbbbbBBSccbbBBabbBaaKK........",
    ".....KKKaaASSSbBSSAcccbbSSSbbbbBBScccbBBabbbBaKKK.......",
    ".....KKaabASSSbBSSAccbbbSSSbbbbBaScccbBBBbbbBaaKK.......",
    ".....KKaabSSSbbBSbbccbbbSSSbbbbBaccccbBBBBbbBBaKK.......",
    ".....KKaabSSSbbBSbbccbbbSSSbbbbBBbcccbbBBabbbBaKKK......",
    "....KKKaabSSSbbBSbcccbbbSSSbbbbBBbccccbBBabbbBaaKK......",
    "....KKaabSSSSbbSSbcccbbbSSSbbbbBBbccccbBBBbbbbBaKK......",
    "....KKaabSSSbbbSSbcccbbbSSSbbbbBBBccccbBBBabbbBaKKK.....",
    "....KKaabSSSbbbSSbcccbbSSSbbbbbBBaccccbbBBabbbBBaKK.....",
    "...KKKaaSSSSbbbSSbcccbaSSSbbbbbBBacccccbBBabbbbBaKK.....",
    "...KKaabSSSSbbaSbbcccbBSSSbbbbbBBabccccbBBBBbbbBaKKK....",
    "...KKaabSSSbbbaSbccccbBSSSbbbbbBBabccccbBBBabbbbBaKK....",
    "...KKaabSSSbbbSSbccccbBSSSbbbbbBBBbccbbbbBBabbbbBaKK....",
    "..KKKaaSSSSbbbSSbccccbBSSSbbbbbBBBbbbbbbbBBabbbbBBKKK...",
    "..KKaabSSSSbbbSSbcccbbBSSSbbbbbBBBbbbbbbbBBBBbbbbBaKK...",
    "..KKaabSSSbbbaSSbcccbbBSSSbbbbbBBBbbbbbbbBBBabbbbBaKK...",
    "..KKaabSSSbbbaSSbcccbbBSSSbbbbbbBBbbbbbbbBBBabbbbBBKKK..",
    ".KKKaaSSSSbbbSSbccccbbbSSSbbbbbbBBabbbbbbbBBaBbbbbBaKK..",
    ".KKaabSSSSbbbSSbccccbbbSSSbbbbbbBBabbbbbbbBBBabbbbBaKK..",
    ".KKaabSSSbbbbSSbccccbbbSSSbbbbbbBBBbbbbbbbBBBabbbbbBKKK.",
    ".KKaabSSSbbbbSSbccbbbbbSSSbbbbbbBBBbBBBbbbBBBabbbbbBaKK.",
    "KKKaaSSSSbbbaSSbbbbbbbbSSbbbbbbbBBBbbbbBBBbBBaBbbbBBBKK.",
    "KKaabSSbbbbbaSSbbSSSbbbbbbbSSSbbBBBbbbbbbbbBBBabBBBBBKKK",
    "KKaabbbbbbbbSSSSSbbbbbbSSSSbbbbbBaaaBBBbbbbBBBaBBBaaaaKK",
    "KKKaaaaaaaaaSSbbbbbbbbbbbbbbbaaaaaaaaaaaaBBBBBaaaaaaaaKK",
    ".KKKaaaaaaaaSSbbbbbbaabbbaaaaaaaaaaaaaaaKKKKKKKKKKKKKKKK",
    "..KKKaaaaaaaaabbaaaaaaaaaaaKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "...KKKaaaaKKKaaaaaaaaaaaaKKKKKKKKKKKKKKKK...............",
    "....KKKKKKKKKKKaaaaaKKKKKKKK............................",
    ".....KKKKKK.KKKKKKKKKKKKKK..............................",
    "..............KKKKKKK..................................."
  ] };

  const folds5 = { x: -1, y: 1, rows: [
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".........KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK............",
    "........KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK...........",
    "........KKaaaaabBBBBBBBaaaaaaaaaaaaaaaaaaaaKK...........",
    "........KKaabbbbBBBBBBBaaaaaaaaaaaaaaaBBBaaKK...........",
    "........KKaabSSSBBSSSSSabbbbbbaBbbbbBBBBBaaKKK..........",
    ".......KKKaabSSSBBSbbbbBbbbbbbBBbbbbBBaBBBaaKK..........",
    ".......KKaabSSSSBBSbbbbBSSSbbbBBbbbbBBBbbBaaKK..........",
    ".......KKaabSSSbBSSbccbBSSSbbbBBcccbbBBbbBBaKKK.........",
    ".......KKaabSSSbBSSbccbBSSSbbbBacccbbBBBbbBaaKK.........",
    "......KKKaabSSSbBSbAccbBSSSbbbBBSccbbBBabbBaaKK.........",
    "......KKaabASSSbBSbAccbBSSSbbbBBScccbBBBbbbBaKKK........",
    "......KKaabASSbBBSbAccbBSSSbbbBBScccbbBBbbbBaaKK........",
    "......KKaabASSbBBSAcccbBSSSbbbbBBSccbbBBabbBaaKK........",
    ".....KKKaaASSSbBSSAcccbbSSSbbbbBBSccbbBBabbbBaKKK.......",
    ".....KKaabASSSbBSSAccbbbSSSbbbbBaSccbbBBBbbbBaaKK.......",
    ".....KKaabSSSbbBSSbccbbbSSSbbbbBaScccbbBBBbbbBaKK.......",
    ".....KKaabSSSbbBSbbccbbbSSSbbbbBaccccbbBBabbbBaKKK......",
    "....KKKaabSSSbbBSbcccbbbSSSbbbbBBccccbbBBabbbBaaKK......",
    "....KKaabSSSSbbBSbcccbbbSSSbbbbBBccccbbBBBBbbbBaKKK.....",
    "....KKaabSSSbbbSSbcccbbbSSSbbbbBBccccbbbBBabbbBaaKK.....",
    "....KKaabSSSbbbSSbcccbbSSSbbbbbBBacccbbbBBabbbbBaKK.....",
    "...KKKaaSSSSbbbSSbcccbbSSSbbbbbBBaccccbbBBabbbbBaKKK....",
    "...KKaabSSSSbbaSSbcccbBSSSbbbbbBBaccccbbBBBabbbBaaKK....",
    "...KKaabSSSbbbaSbccccbBSSSbbbbbBBaccccbbBBBabbbbBaKK....",
    "...KKaabSSSbbbSSbccccbBSSSbbbbbBBBccbbbbbBBabbbbBaKKK...",
    "..KKKaaSSSSbbbSSbccccbBSSSbbbbbBBBbbbbbbbBBaBbbbbBaKK...",
    "..KKaabSSSSbbbSSbcccbbBSSSbbbbbBBBbbbbbbbBBBabbbbBaKK...",
    "..KKaabSSSbbbbSSbcccbbBSSSbbbbbBBBbbbbbbbBBBabbbbBaKKK..",
    "..KKaabSSSbbbaSSbcccbbBSSSbbbbbbBBbbbbbbbbBBaBbbbbBaKK..",
    ".KKKaaSSSSbbbaSbccccbbBSSSbbbbbbBBbbbbbbbbBBaabbbbBaKK..",
    ".KKaabSSSSbbbSSbccccbbbSSSbbbbbbBBabbbbbbbBBBabbbbbaKKK.",
    ".KKaabSSSbbbbSSbccccbbbSSSbbbbbbBBabbbbbbbBBBabbbbbBaKK.",
    ".KKaabSSSbbbbSSbccccbbbSSSbbbbbbBBBbbbbBBBbBBaBbbbBBaKK.",
    "KKKaaSSSSbbbbSSbbbbbbbbSSSbbbbbbBBBbBBBbbbbBBaabBBBBBKKK",
    "KKaabSSbbbbbaSSbbbbbbbbbbbbSSSbbBBBbbbbbbbbBBBaBBBBBBaKK",
    "KKaabbbbbbbbaSSSSSSSbbbSSSSbbbbbBBBbbbbBBBBBBBaaaaaaaaKK",
    "KKKaaaaabbbbSSbbbbbbbbbbbbbbbbbbBaaaaaaaaBBBBBaaaaKKKKKK",
    ".KKKaaaaaaaaSSbbbbbbbbbbbbbbbaaaaaaaaaaKKKKKKKKKKKKKKKK.",
    "..KKKKaaaaaaSSbbbbbbaabbbaaaaaaaaaaKKKKKKKKKKKKKKKK.....",
    "...KKKKKKaaaaabbaaaaaaaaaaaKKKKKKKKKKKKK................",
    ".....KKKKKKKKaaaaaaaaaaaaKKKKKKKKKKK....................",
    "........KKKKKKKaaaaaKKKKKKKK............................",
    "............KKKKKKKKKKKKKK..............................",
    "..............KKKKKKK..................................."
  ] };

  const folds6 = { x: -2, y: 1, rows: [
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "..........KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK...........",
    ".........KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK..........",
    ".........KKaaaaabBBBBBBBaaaaaaaaaaaaaaaaaaaaKK..........",
    ".........KKaabbbbBBBBBBBaaaaaaaaaaaaaaaBBBaaKK..........",
    ".........KKaabSSSBBSSSSSabbbbbbaBbbbbBBBBBaaKKK.........",
    "........KKKabbSSSBBSbbbbBbbbbbbBBbbbbBBaBBBaaKK.........",
    "........KKaabSSSbBBSbbbbBSSSbbbBBbbbbBBabbBaaKK.........",
    "........KKaabSSSbBSSbccbBSSSbbbBBcccbbBBbbBaaKKK........",
    ".......KKKaabSSSBBSbbccbBSSSbbbBacccbbBBBbbBaaKK........",
    ".......KKaabSSSSBBSbAccbBSSSbbbBaSccbbBBabbBaaKK........",
    ".......KKaabASSbBBSbAccbbSSSbbbBBScccbBBabbBBaKKK.......",
    "......KKKaabASSbBBSbAccbbSSSbbbBBScccbBBBbbbBaaKK.......",
    "......KKaabbASSbBSSAccbbbSSSbbbBBBSccbbBBBbbBaaKK.......",
    "......KKaabASSSbBSSAccbbbSSSbbbBBBSccbbBBabbbBaKKK......",
    "......KKaabASSbbBSbAccbBSSSbbbbBBBSccbbBBabbbBaaKK......",
    ".....KKKaabSSSbbBSbcccbBSSSbbbbBBBScccbBBabbbBaaKK......",
    ".....KKaabSSSSbbSSbcccbBSSSbbbbBBaccccbBBBBbbbBaKKK.....",
    ".....KKaabSSSbbbSSbcccbBSSSbbbbBBaccccbbBBabbbBaaKK.....",
    "....KKKaabSSSbbbSSbcccbBSSSbbbbBBaccccbbBBabbbBBaKK.....",
    "....KKaabSSSSbbBSSbcccbBSSSbbbbBBaccccbbBBabbbbBaKK.....",
    "....KKaabSSSSbbBSbcccbbBSSSbbbbBBBbcccbbBBBabbbBaKKK....",
    "....KKaabSSSbbbSSbcccbbBSSSbbbbbBBbccccbBBBabbbBBaKK....",
    "...KKKabSSSSbbbSSbcccbbbSSSbbbbbBBbccccbbBBabbbbBaKK....",
    "...KKaabSSSSbbbSSbcccbbbSSSbbbbbBBbccccbbBBabbbbBaKKK...",
    "...KKaabSSSbbbaSSbcccbbbSSSbbbbbBBbccbbbbBBBabbbBBaKK...",
    "..KKKaaSSSSbbbaSbccccbbbSSSbbbbbBBbbbbbbbBBBabbbbBaKK...",
    "..KKaabSSSSbbbSSbccccbbbSSSbbbbbBBbbbbbbbBBBabbbbBaKKK..",
    "..KKaabSSSSbbbSSbccccbbbSSSbbbbbBBbbbbbbbbBBabbbbbBaKK..",
    ".KKKaabSSSbbbaSSbcccbbbSSSbbbbbbBBabbbbbbbBBaabbbbBaKK..",
    ".KKaabSSSSbbbaSSbcccbbbSSSbbbbbbBBabbbbbbbBBBabbbbBBKKK.",
    ".KKaabSSSSbbbSSSccccbbBSSSbbbbbbBBBbbbbbbbBBBabbbbbBaKK.",
    ".KKaabSSSSbbbSSbccccbbBSSSbbbbbbBBBbbbbbbbBBBabbbbbBaKK.",
    "KKKaaSSSSbbbbSSbccccbbBSSSbbbbbbBBBbbbbbbbbBBaabbbBBBKKK",
    "KKaabSSSSbbbaSSbbbbbbbbSSSbbbbbbBBBbBBBBBBbBBBabBBBBBaKK",
    "KKaabbbbbbbbaSSbbbbbbbbSSSbbbbbbBBBbbbbbbbbBBBaaaaaaaaKK",
    "KKKaaaaabbbbSSSSSSSSbbbbbbbSSSbbBBBbbbbBBBBBBBaaaaKKKKKK",
    ".KKKaaaaaaaaSSSbbbbbbbbSSSSbbbbbBaaaBBBBBKKKKKKKKKKKKKK.",
    "..KKKaaaaaaaSSbbbbbbbbbbbbbbbbbbaaaaaaaaKKKKKKKKKKK.....",
    "...KKKaaaaaaaabbbbbbaabbbbbaaaaaaaaaaaaKKK..............",
    "....KKKKKaaaaabbaaSSaaaaaaaaaaaaaaaKKKKKK...............",
    ".....KKKKKKKKaaaaaaaaaaaaaaKKKKKKKKKKKKK................",
    "........KKKKKKKaaaaaaaaaaKKKKKKKKKKK....................",
    "............KKKKKKKKKKKKKKKK............................",
    "..............KKKKKKKKKKKK.............................."
  ] };

  const folds7 = { x: -3, y: 1, rows: [
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "...........KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK..........",
    "..........KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.........",
    "..........KKaaaaabBBBBBBBaaaaaaaaaaaaaaaaaaaaKK.........",
    "..........KKaabbbbBBBBBBBaaaaaaaaaaaaaaaBBBaaKK.........",
    ".........KKKaabSSSBBSSSSSabbbbbbaBbbbbBBBBBaaKK.........",
    ".........KKaabbSSSBBSbbbbBbbbbbbBBbbbbBBBBBBaKKK........",
    ".........KKaabSSSbBBSbbbbBSSSbbbBBbbbbBBabbBaaKK........",
    "........KKKaabSSSBBSSbccbBSSSbbbBBcccbBBBbbBaaKK........",
    "........KKaabbSSSBBSbbccbBSSSbbbBBcccbbBBbbbBaKKK.......",
    "........KKaabSSSbBBSbAccbbSSSbbbBBSccbbBBBbbBaaKK.......",
    ".......KKKaabASSbBBSbAccbbSSSbbbBaScccbBBabbBaaKK.......",
    ".......KKaabbASSbBSSbAcbBSSSbbbbBaScccbBBabbbBaKKK......",
    ".......KKaabSASbbBSSAccbBSSSbbbbBabSccbBBBbbbBaaKK......",
    "......KKKaabASSbbBSbAccbBSSSbbbbBBbSccbBBBBbbBaaKK......",
    "......KKaabbASSbbBSbAccbBSSSbbbbBBbSccbbBBabbbBaKK......",
    "......KKaabSSSbbBSSbcccbBSSSbbbbBBbSccbbBBabbbBaKKK.....",
    ".....KKKaabSSSbbBSSbcccbBSSSbbbbBBbccccbBBabbbBaaKK.....",
    ".....KKaabbSSSbbBSbbccbbBSSSbbbbBBbccccbBBBbbbbBaKK.....",
    ".....KKaabSSSSbbBSbcccbbbSSSbbbbBBbccccbBBBabbbBaKKK....",
    "....KKKaabSSSbbbSSbcccbbbSSSbbbbBBbccccbBBBabbbBaaKK....",
    "....KKaaaSSSSbbbSSbcccbbbSSSbbbbBBBccccbbBBabbbBBaKK....",
    "....KKaabSSSSbbaSSbcccbbSSSbbbbbBBabcccbbBBabbbbBaKK....",
    "...KKKaabSSSbbbaSbccccbaSSSbbbbbBBabccccbBBaBbbbBaKKK...",
    "...KKaaaSSSSbbbSSbcccbbBSSSbbbbbBBabccccbBBBabbbBBaKK...",
    "...KKaabSSSSbbbSSbcccbbBSSSbbbbbBBabccccbBBBabbbbBaKK...",
    "..KKKaabSSSbbbaSSbcccbbBSSSbbbbbBBabccbbbBBBabbbbBaKKK..",
    "..KKaaaSSSSbbbaSSccccbbbSSSbbbbbBBabbbbbbbBBabbbbBBaKK..",
    "..KKaabSSSSbbbSSbccccbbbSSSbbbbbBBabbbbbbbBBaabbbbBaKK..",
    ".KKKaabSSSbbbbSSbccccbbbSSSbbbbbBBabbbbbbbBBBabbbbBaKKK.",
    ".KKaaaSSSSbbbaSSbcccbbbbSSSbbbbbBBBbbbbbbbBBBabbbbBBaKK.",
    ".KKaabSSSSbbbaSSccccbbbSSSbbbbbbBBBbbbbbbbBBBabbbbbBaKK.",
    "KKKaabSSSbbbbSSbccccbbbSSSbbbbbbBBBbbbbbbbBBBaabbbbBaKK.",
    "KKaaaSSSSbbbbSSbccccbbbSSSbbbbbbBBBbbbbbbbbBBaabbbBBBKKK",
    "KKaabSSbbbbbaSSbbbbbbbaSSSbbbbbbBBBbbbbBBBbBBBabBBBBBaKK",
    "KKKabbbbbbbbaSSbbbbbbbBSSSbbbbbbBBBbBBBbbbbBBBaaaaaaaaKK",
    ".KKKaaaabbbbSSSSSbbbbbbbbbbbbbbbBBBbbbbbbbbBBBaaaaKKKKKK",
    "..KKKaaaaaaaSSbbbSSSbbbbbbbSSSbbBBBbbbbBBBBaKKKKKKKKKKK.",
    "...KKKaaaaaaSSbbbbbbbbbSSSSbbbbbBaaaBBBaaKKKKKKKKKK.....",
    "....KKKKKaaaaabbbbbbbbbbbbbbbbbbaaaaaaaKKKKKK...........",
    ".....KKKKKKKKaaaaaSSaabbbbbaaaaaaaaaaKKKKK..............",
    "........KKKKKKKaaaaaaaaaaaaKKaaaaKKKKKKK................",
    "............KKKKKKaaaaaaaaKKKKKKKKKKKK..................",
    "..............KKKKKKKKaaaKKKKKKKKK......................",
    ".................KKKKKKKKKK.............................",
    ".....................KKKKK.............................."
  ] };

  const folds8 = { x: -3, y: 1, rows: [
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "...........KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK..........",
    "..........KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.........",
    "..........KKaaaaabBBBBBBBaaaaaaaaaaaaaaaaaaaaKK.........",
    "..........KKaabbbbBBBBBBBaaaaaaaaaaaaaaaBBBaaKK.........",
    ".........KKKaabSSSBBSSSSSabbbbbbaBbbbbBBBBBaaKKK........",
    ".........KKaabbSSSBBSbbbbBbbbbbbBBbbbbBBBBBBaaKK........",
    ".........KKaabSSSBBBSbbbbBSSSbbbBBbbbbBBabbBaaKK........",
    "........KKKaabSSSBBSSbccbBSSSbbbBBcccbBBBbbBaaKK........",
    "........KKaabbSSSBBSbbccbBSSSbbbBBcccbbBBbbbBaKKK.......",
    "........KKaabSSSbBBSbAccbbSSSbbbBBSccbbBBBbbBaaKK.......",
    ".......KKKaabASSbBBSbAccbbSSSbbbBaSccbbBBabbBaaKK.......",
    ".......KKaabbASSbBSSbAcbBSSSbbbbBaSccbbBBabbbBaKKK......",
    ".......KKaabSASbbBSbAccbBSSSbbbbBacSccbBBBbbbBaaKK......",
    "......KKKaabASSbbBSbAccbBSSSbbbbBBcSccbBBBBbbBaaKK......",
    "......KKaabSASSbBBSbAccbBSSSbbbbBBcSccbbBBBbbbBaKKK.....",
    "......KKaabSSSbbBSSbcccbBSSSbbbbBBcSccbbBBabbbBaaKK.....",
    ".....KKKaabSSSbbBSSbcccbBSSSbbbbBBccccbbBBabbbBaaKK.....",
    ".....KKaabSSSSbbBSbbccbbBSSSbbbbBBbcccbbBBabbbbBaKK.....",
    ".....KKaabSSSbbbBSbcccbbbSSSbbbbBBbcccbbBBBBbbbBaKKK....",
    "....KKKaabSSSbbbSSbcccbbbSSSbbbbBBbcccbbBBBabbbBBaKK....",
    "....KKaabSSSSbbbSSbcccbbbSSSbbbbBBbccccbbBBabbbBBaKK....",
    "....KKaabSSSbbbaSSbcccbbSSSbbbbbBBaccccbbBBabbbbBaKKK...",
    "...KKKaabSSSbbbBSbccccbaSSSbbbbbBBaccccbbBBaBbbbBBaKK...",
    "...KKaabSSSSbbbSSbcccbbBSSSbbbbbBBaccccbbBBBabbbBBaKK...",
    "...KKaabSSSbbbbSSbcccbbBSSSbbbbbBBaccccbbBBBabbbbBaKKK..",
    "..KKKaabSSSbbbaSSbcccbbBSSSbbbbbBBacccbbbBBBabbbbBBaKK..",
    "..KKaabSSSSbbbaSbccccbbbSSSbbbbbBBacbbbbbBBBabbbbBBaKK..",
    "..KKaabSSSbbbbSSbccccbbbSSSbbbbbBBabbbbbbbBBaBbbbbBaKK..",
    ".KKKaaSSSSbbbbSSbccccbbbSSSbbbbbBBabbbbbbbBBBabbbbBBKKK.",
    ".KKaabSSSSbbbaSSbcccbbbbSSSbbbbbBBBbbbbbbbBBBabbbbBBaKK.",
    ".KKaabSSSbbbbaSSccccbbbSSSbbbbbbBBBbbbbbbbBBBabbbbbBaKK.",
    "KKKaaSSSSbbbbSSbccccbbbSSSbbbbbbBBBbbbbbbbBBBaBbbbbBBKKK",
    "KKaabSSbbbbbbSSbccccbbaSSSbbbbbbBBBbbbbbbbBBBaabbbBBBaKK",
    "KKaabbbbbbbbaSSbbbbbbbaSSSbbbbbbBBBbbbbbbbbBBaabBBBaaaKK",
    "KKKaaaaabbbbaSSSSbbbbbBSSSbbbbbbBBBbbbbBBBbBBBaBBaaaKKKK",
    ".KKKaaaaaaaaSSbbbSSSbbbbbbbbbbbbBBBbBBBbbbbBBBaaaaKKKKK.",
    "..KKKKaaaaaaSSbbbbbbbbbbbbbSSSbbBBBbbbbbbbbBBBaaKKKKK...",
    "...KKKKKKaaaaabbbbbbbbbSSSSbbbbbBBBbbbbBBBBaKKKKKKK.....",
    ".....KKKKKKKKaaaaaSSaabbbbbbbbbbaaaaBBBaaKKKKKKKK.......",
    "........KKKKKKaaaaaaaabbbbbaaaaaaaaaaaaKKKKKK...........",
    "............KKKaaaaaaaaaaaaaaaaaaaaaaKKKKK..............",
    ".............KKKKKaaaaaaaaaKKaaaaKKKKKKK................",
    "..............KKKKKKKKaaaKKKKKKKKKKKKK..................",
    ".................KKKKKKKKKKKKKKKKK......................",
    ".....................KKKKK.............................."
  ] };

  const folds9 = { x: -3, y: 1, rows: [
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "...........KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK..........",
    "..........KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.........",
    "..........KKaaaaabBBBBBBBaaaaaaaaaaaaaaaaaaaaKK.........",
    "..........KKaabbbbBBBBBBBaaaaaaaaaaaaaaaBBBaaKK.........",
    ".........KKKaabSSSBBSSSSSabbbbbbaBbbbbBBBBBaaKK.........",
    ".........KKaabbSSSBBSbbbbBbbbbbbBBbbbbBBBBBBaKKK........",
    ".........KKaabSSSBBSSbbbbBSSSbbbBBbbbbBBabbBaaKK........",
    "........KKKaabSSSBBSSbccbBSSSbbbBBcccbBBBbbBaaKK........",
    "........KKaabbSSSBBSbbccbBSSSbbbBBcccbbBBbbbBaKKK.......",
    "........KKaabSSSbBBSbAccbbSSSbbbBBSccbbBBBbbBaaKK.......",
    ".......KKKaabASSbBSSbAccbbSSSbbbBaSccbbBBabbBaaKK.......",
    ".......KKaabbASSbBSSbAcbBSSSbbbbBaSccbbBBabbbBaKKK......",
    ".......KKaabSASbbBSbAccbBSSSbbbbBacSccbBBabbbBaaKK......",
    "......KKKaabASSbbBSbAccbBSSSbbbbBacSccbBBBBbbBaaKK......",
    "......KKaabSASSbBSSbAccbBSSSbbbbBBcSccbbBBBbbbBaKK......",
    "......KKaabSSSbbBSSbcccbBSSSbbbbBBcSccbbBBabbbBaKKK.....",
    ".....KKKaabSSSbbBSSbcccbBSSSbbbbBBccccbbBBabbbBaaKK.....",
    ".....KKaabSSSSbbBSbbccbbbSSSbbbbBBbcccbbBBabbbbBaKK.....",
    "....KKKaabSSSbbbSSbcccbbbSSSbbbbBBbcccbbBBBBbbbBaKKK....",
    "....KKaaabSSSbbbSSbcccbbbSSSbbbbBBbcccbbBBBabbbBaaKK....",
    "....KKaabSSSSbbaSSbcccbbbSSSbbbbBBbcccbbbBBabbbBBaKK....",
    "...KKKaabSSSbbbaSSbcccbbSSSbbbbbBBaccccbbBBabbbbBaKK....",
    "...KKaaabSSSbbbSSbccccbBSSSbbbbbBBaccccbbBBabbbbBaKKK...",
    "...KKaabSSSSbbbSSbcccbbBSSSbbbbbBBaccccbbBBaBbbbBBaKK...",
    "..KKKaabSSSbbbaSSbcccbbBSSSbbbbbBBaccccbbBBBabbbbBaKK...",
    "..KKaaabSSSbbbaSSbcccbbBSSSbbbbbBBaccccbbBBBabbbbBaKKK..",
    "..KKaabSSSSbbbSSbccccbbbSSSbbbbbBBaccbbbbBBBabbbbBBaKK..",
    ".KKKaabSSSbbbbSSbccccbbbSSSbbbbbBBabbbbbbbBBaBbbbbBaKK..",
    ".KKaaaSSSSbbbaSSbccccbbbSSSbbbbbBBabbbbbbbBBaBbbbbBaKKK.",
    ".KKaabSSSSbbbaSSbcccbbbbSSSbbbbbBBabbbbbbbBBBabbbbBBaKK.",
    "KKKaabSSSbbbbSSSccccbbbSSSbbbbbbBBBbbbbbbbBBBabbbbbBaKK.",
    "KKaaaSSSSbbbbSSbccccbbbSSSbbbbbbBBBbbbbbbbBBBabbbbbBaKK.",
    "KKaabSSbbbbbaSSbbbbbbbaSSSbbbbbbBBBbbbbbbbBBBaBbbbBBBKKK",
    "KKKabbbbbbbbaSSbbbbbbbBSSSbbbbbbBBBbbbbbbbbBBaabbBBBBaKK",
    ".KKKaaaaaaaaSSSSSSSSbbbSSSbbbbbbBBBbbbbbbbbBBaabBBBaaaKK",
    "..KKKKaaaaaaSSbbbbbbbbbbbbbbbbbbBBBbBBBBBBbBBBaBBaaaKKKK",
    "...KKKKKKaaaaabbbbbbbbbSSSbbbbbbBBBbbbbbbbbBBBaaaaKKKKK.",
    ".....KKKKKKKKabbbbbbbbbbbbSSSSbbBBBbbbbBBBBBBBaaKKKKK...",
    "........KKKKKaaaaaSSaabbbbbbbbbbBBBaBBBBBaaaKKKKKKK.....",
    "...........KKKaaaaaaaaaaaaabbbbbaaaaaaaaaKKKKKKKK.......",
    "............KKKKKaaaaaaaaaaaaaaaaaaaaaaKKKKKK...........",
    ".............KKKKKKKKaaaaKKKaaaaaaKKKKKKKK..............",
    "................KKKKKKKKKKKKKKKKKKKKKKKK................",
    "....................KKKKKK.KKKKKKKK....................."
  ] };

  const folds10 = { x: -3, y: 1, rows: [
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "...........KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK..........",
    "..........KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.........",
    "..........KKaaaaabBBBBBBBaaaaaaaaaaaaaaaaaaaaKK.........",
    "..........KKaabbbbBBBBBBBaaaaaaaaaaaaaaaBBBaaKK.........",
    ".........KKKaabSSSBBSSSSSabbbbbbaBbbbbBBBBBaaKK.........",
    ".........KKaabbSSSBBSbbbbBbbbbbbBBbbbbBBBBBBaKKK........",
    ".........KKaabSSSBBSSbbbbBSSSbbbBBbbbbBBabbBaaKK........",
    "........KKKaabSSSBBSSbccbBSSSbbbBBcccbBBBbbBaaKK........",
    "........KKaabbSSSBBSbbccbBSSSbbbBBcccbbBBbbbBaKKK.......",
    "........KKaabSSSbBBSbAccbbSSSbbbBBSccbbBBBbbBaaKK.......",
    ".......KKKaabASSbBSSbAccbbSSSbbbBaSccbbBBabbBaaKK.......",
    ".......KKaabbASSbBSSbAcbBSSSbbbbBaSccbbBBabbbBaKKK......",
    ".......KKaabSASbbBSbAccbBSSSbbbbBaScccbBBabbbBaaKK......",
    "......KKKaabASSbbBSbAccbBSSSbbbbBacSccbBBBBbbBaaKK......",
    "......KKaabSASSbBSSbAccbBSSSbbbbBBcSccbbBBBbbBBaKK......",
    "......KKaabSSSbbBSSbcccbBSSSbbbbBBcSccbbBBabbbBaKKK.....",
    ".....KKKaabSSSbbBSSbcccbBSSSbbbbBBcSccbbBBabbbBaaKK.....",
    ".....KKaabSSSSbbBSbcccbbbSSSbbbbBBbcccbbBBabbbBBaKK.....",
    ".....KKaabSSSbbbSSbcccbbbSSSbbbbBBbcccbbBBaBbbbBaKKK....",
    "....KKKaabSSSbbbSSbcccbbbSSSbbbbBBbcccbbBBBabbbBaaKK....",
    "....KKaabSSSSbbaSSbcccbbSSSSbbbbBBbcccbbBBBabbbBaaKK....",
    "....KKaabSSSbbbBSbccccbaSSSbbbbbBBBccccbbBBabbbbBaKK....",
    "...KKKaabSSSbbbSSbccccbBSSSbbbbbBBaccccbbBBabbbbBaKKK...",
    "...KKaabSSSSbbbSSbcccbbBSSSbbbbbBBaccccbbBBaBbbbBaaKK...",
    "...KKaabSSSbbbaSSbcccbbBSSSbbbbbBBaccccbbBBBabbbbBaKK...",
    "..KKKaabSSSbbbaSbccccbbbSSSbbbbbBBaccccbbBBBabbbbBaKKK..",
    "..KKaabSSSSbbbSSbccccbbbSSSbbbbbBBaccbbbbBBBabbbbBaaKK..",
    "..KKaabSSSbbbbSSbccccbbbSSSbbbbbBBabbbbbbBBBaBbbbBBaKK..",
    ".KKKaaSSSSbbbaSSbccccbbbSSSbbbbbBBabbbbbbbBBaBbbbbBaKKK.",
    ".KKaabSSSSbbbaSSccccbbbSSSSbbbbbBBabbbbbbbBBaabbbbBaaKK.",
    ".KKaabSSSbbbbSSbccccbbbSSSbbbbbbBBBbbbbbbbBBBabbbbBBaKK.",
    "KKKaaSSSSbbbbSSbbbccbbaSSSbbbbbbBBBbbbbbbbBBBabbbbbBaKK.",
    "KKaabSSbbbbbaSSbbbbbbbBSSSbbbbbbBBBbbbbbbbBBBaBbbbbBaKKK",
    "KKaabbbbbbbbaSSSSbbbbbbSSSbbbbbbBBBbbbbbbbBBBaabbbBBBaKK",
    "KKKaaaaaaaaaSSbbbSSSbbbbSSbbbbbbBBBbbbbbbbbBBaabBBBBBaKK",
    ".KKKKaaaaaaaSSbbbbbbbbbSSSbbbbbbBBBbbbbBBBbBBaaBBBaaaKKK",
    "..KKKKKKKaaaaabbbbbbbbbbbbSSSSbbBBBbBBBbbbbBBBaaaaaKKKK.",
    "....KKKKKKKKKaaaaaSSaabbbbbbbbbbBBBbbbbbbbbBBBaaaKKKKK..",
    "........KKKKKKKaaaaaaaaaabbbbbbbBBBbbbbBBBBBBBaKKKKK....",
    "............KKKKKaaaaaaaaaaaabbbaaaaBBBBBKKKKKKKKK......",
    "..............KKKKKKaaaaaaaKaaaaaaaaaaaaKKKKKKKK........",
    "................KKKKKKKaaKKKKKaaaaaaaaaKKK..............",
    "...................KKKKKKKKKKKKKKKKKKKKKK...............",
    "......................KKKK...KKKKKKKKKKK................"
  ] };

  const folds11 = { x: -3, y: 1, rows: [
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "...........KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK..........",
    "..........KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.........",
    "..........KKaaaaabBBBBBBBaaaaaaaaaaaaaaaaaaaaKK.........",
    "..........KKaabbbbBBBBBBBaaaaaaaaaaaaaaaBBBaaKK.........",
    ".........KKKaabSSSBBSSSSSabbbbbbaBbbbbBBBBBaaKK.........",
    ".........KKaabbSSSBBSbbbbBbbbbbbBBbbbbBBBBBBaKKK........",
    ".........KKaabSSSBBSSbbbbBSSSbbbBBbbbbBBabbBaaKK........",
    "........KKKaabSSSBBSSbccbBSSSbbbBBcccbBBBbbBaaKK........",
    "........KKaabbSSSBBSbbccbBSSSbbbBBcccbbBBbbbBaKKK.......",
    "........KKaabSSSbBBSbAccbbSSSbbbBBSccbbBBBbbBaaKK.......",
    ".......KKKaabASSbBSSbAcbbbSSSbbbBaScccbBBBbbBaaKK.......",
    ".......KKaabbASSbBSSbAcbBSSSbbbbBaScccbBBabbBBaKK.......",
    ".......KKaabSASbbBSbAccbBSSSbbbbBabSccbBBabbbBaKKK......",
    "......KKKaabASSbbBSbAccbBSSSbbbbBBbSccbBBBbbbBaaKK......",
    "......KKaabSASSbBSSbAccbBSSSbbbbBBbSccbBBBBbbBBaKK......",
    "......KKaabSSSbbBSSbcccbBSSSbbbbBBbSccbbBBabbbBaKKK.....",
    ".....KKKaabSSSbbBSbbccbbBSSSbbbbBBbccccbBBabbbBaaKK.....",
    ".....KKaabSSSSbbBSbcccbbbSSSbbbbBBbccccbBBabbbBBaKK.....",
    ".....KKaabSSSbbbSSbcccbbbSSSbbbbBBbccccbBBabbbbBaKK.....",
    "....KKKaabSSSbbaSSbcccbbbSSSbbbbBBbccccbBBBBbbbBaKKK....",
    "....KKaabSSSSbbaSSbcccbbSSSbbbbbBBbccccbBBBabbbBaaKK....",
    "....KKaabSSSbbbSSbccccbBSSSbbbbbBBBccccbbBBabbbBBaKK....",
    "...KKKaabSSSbbbSSbcccbbBSSSbbbbbBBabccccbBBabbbbBaKKK...",
    "...KKaabSSSSbbaSSbcccbbBSSSbbbbbBBabccccbBBaBbbbBaaKK...",
    "...KKaabSSSbbbaSSbcccbbBSSSbbbbbBBabccccbBBBBbbbBBaKK...",
    "..KKKaabSSSbbbSSbccccbbbSSSbbbbbBBabccccbBBBabbbbBaKK...",
    "..KKaabSSSSbbbSSbccccbbbSSSbbbbbBBabccbbbBBBabbbbBaKKK..",
    "..KKaabSSSbbbaSSbccccbbbSSSbbbbbBBabbbbbbBBBabbbbBBaKK..",
    ".KKKaaSSSSbbbaSSbcccbbbbSSSbbbbbBBabbbbbbbBBaBbbbbBaKK..",
    ".KKaabSSSSbbbSSbccccbbbSSSbbbbbbBBBbbbbbbbBBaabbbbBaKKK.",
    ".KKaabSSSbbbbSSbccccbbbSSSbbbbbbBBBbbbbbbbBBBabbbbBBaKK.",
    "KKKaaSSSSbbbaSSbbbbbbbBSSSbbbbbbBBBbbbbbbbBBBabbbbBBaKK.",
    "KKaabSSbbbbbaSSbbbbbbbBSSSbbbbbbBBBbbbbbbbBBBabbbbbBaKK.",
    "KKaabbbbaaaaSSSSSSSSbbbSSSbbbbbbBBBbbbbbbbBBBaBbbbbBBKKK",
    "KKKaaaaaaaaaSSbbbbbbbbbbbbbbbbbbBBBbbbbbbbBBBaabbbBBBaKK",
    ".KKKaaaaaaaaaabbbbbbbbbSSSbbbbbbBBBbBBBbbbbBBaabBBBaaaKK",
    "..KKKKaaaaKKKaaaaaSSaabbbbSSSSbbBBBbbbbBBBbBBBaBBaaaKKKK",
    "...KKKKKKKKKKKKaaaaaaaaaabbbbbbbBBBbbbbbbbbBBBaaaaKKKKK.",
    ".....KKKKKK.KKKKKaaaaaaaaaaaabbbaaaaBBBbbbbBBBaaKKKKK...",
    "..............KKKKKKaaaaaaaKaaaaaaaaBBBBBaaaKKKKKKK.....",
    "................KKKKKKKaaKKKKKaaaaaaaaaaaKKKKKKKK.......",
    "...................KKKKKKKKKKKKKKKaaaaaKKKKKK...........",
    "......................KKKK...KKKKKKKKKKKKK..............",
    ".................................KKKKKKK................"
  ] };

  const waist = { x: 8, y: -1, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK..",
    ".KBSAAAAAAAAAAAcccccccccccccccccBK.",
    "KabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbBaK",
    "KabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbBaK",
    "KabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbBaK",
    "KabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbBaK",
    "KaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaK",
    ".KaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const a = t * Math.PI / 27;
    const cloth = [folds0, folds1, folds2, folds3, folds4, folds5, folds6, folds7, folds8, folds9, folds10, folds11][Math.round(t * 12 / 54) % 12];
    cloth.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = cloth.x + i;
        const c = row[i];
        const gleam = Math.cos(a - x / 9) > .73;
        dot(x, cloth.y + j, gleam && c === "b" ? "c" : c);
      }
    });
    paint(waist);
    return canvas;
  };
})();
return skirt_16bit;
}
]);
