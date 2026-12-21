window.pixelBatch("111-16bit",[
function(){
const astronaut_16bit = (() => {
  // 月面の飛行士　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", E: "#bf1c39", R: "#f43c49",
    H: "#733828", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", X: "#3bd7bf", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff"
  };

  const suit = { x: -2, y: 18, rows: [
    "....KKKKKKKKKK...................................",
    "...KKKKKKKKKKKK..................................",
    "..KKKSSSSSSSSKKK.................................",
    ".KKKSCCCCCCCCSKKK................................",
    "KKKSAAAAAAAAASSKKK....KKKKKKKKKKKKKK.............",
    "KKBAAAAAAAAAAASBKKKKKKKKKKKKKKKKKKKKK............",
    "KKBAAAAAAAAAAASBKKKKKKKBBBBBBBBBBBBKKKK..........",
    "KKBEEEEEAABBBBBBBBBBBBBBBBBBBBBBBBBBKKKK.........",
    "KKBEEEEEAABBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK........",
    "KKBEEEEEAABBBBBBBAAAAAAAAAAAAAAAAABBBBBKKKK......",
    "KKBEEEEEAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK.....",
    "KKBEEEEEABBSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    "KKBAAAAAABSWWWBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK..",
    "KKBAAAAAASAAAASSCCCCCCCCCCCCCCCCCCCCAABBBBBBKKKK.",
    "KKBAAAAASAAAAAASSCCCCCCaaaaaaaaaaaCCCASBBBBBBBKKK",
    "KKBAAAABAAAAAAAASBCCCCadddddccccccaCCASBBBBBBBBKK",
    "KKBAAAABRRRRRRRRRBCCCBbYYYYYbRRRbbaBCASBBBBBBBBKK",
    "KKBAAAABRRRRRRRRRBCCCBbYYYYYbRRRbbaBCASBBBBBBBKKK",
    "KKBRRRRBRRRRRRRRRBCCCBbbbbbbbbbbbbaBCASBBBBBBBKK.",
    "KKBRRRRBAAAAAAAASBCCCBaXXXXXXXXXXaaBCASBBBBBBKKK.",
    "KKBRRRRBSAAAAAASSBCCCCBaaaaaaaaaaaBSSSSBBBBBBKK..",
    "KKBAAAAABSAAAASSBSSSSSCBBBBBBBBBBBWCCCCSBBBBKKK..",
    "KKBSAAAAABSAASSBWWWWCCSCCCCCCBAAAAAAAAASBBBBKK...",
    "KKKBSAAAAABSSSBAAAAAAASBCCCCCBAAAAAAAAASBKKKKK...",
    ".KKKBSSSSSSBBBBAAAAAAASBCCCCCBARRRRRRRRRBKKKK....",
    "..KKKBBBBBBBBBBAAAAAAASBAAAAABARRRRRRRRRBKK......",
    "...KKKKKKKKKBBBAAAAAAASBSSSSSBAAAAAAAAASBKK......",
    "....KKKKKKKKKBBRRRRRRRRBBBBBBBAAAAAAAAASBKK......",
    "...........KKBBRRRRRRRRBKKKKKBAAAAAAAAASBKK......",
    "...........KKKBAAAAAAASBKKKKKBSAAAAAAASSBKKK.....",
    "............KKBAAAAAAASBKK.KKBBBBBBBBBBBBBKK.....",
    "...........KKKBAAAAAAASBKKKKKBBBBBBBBBBBBBKK.....",
    "...........KKBBBBBBBBBBBBKKKKBBBBBBBBBBBBBKK.....",
    "...........KKBBBBBBBBBBBBKKKKKKKKKKKKKKKKKKK.....",
    "...........KKBBBBBBBBBBBBKK.KKKKKKKKKKKKKKK......",
    "...........KKKKKKKKKKKKKKKK......................",
    "............KKKKKKKKKKKKKK......................."
  ] };

  const helmet = { x: 2, y: -2, rows: [
    ".................KKKKKKKKK.................",
    ".............KKKKKKKKKKKKKKKKK.............",
    "..........KKKKKKKKSWWWWWSKKKKKKK...........",
    "........KKKKKKAWWWWWWWWWWWWWSKKKKK.........",
    ".......KKKKAAWWWWWWWWWWWWWWWWWSKKKK........",
    "......KKKAAAWWWWWWWWWWWWBBBBBWWSSKKK.......",
    ".....KKKAAWWWWWWWWWWBBBBBKKKKKBBBSKKK......",
    "....KKKAAWWWWWWWWWBBBKKKKGGYYYOKKKBKKK.....",
    "...KKKAACWWWWWWWWBBBKGGGGYYYYYYYYGKBKKK....",
    "...KKAAAWWWWWWWWBBKKGGGYYWWWWYYYYYYOKKKK...",
    "..KKKAAWWWWWWWWBBKKGGYYYFWWWWYYYYYGGOKKKK..",
    "..KKAAAWWWWWWWBBKKGGYYYFFFYYYYYYGGGGGOKKK..",
    "..KKAAAWWWWWWWBBKGGGYYFFFYYYYYYGGGGGGGOKKK.",
    ".KKKAAAAWWWWWBBKKGGYYFFFYYYYYGGGGGGGGGOHKK.",
    "KKKAWWWWAWWWWBBKKGGYFFFYYYYYGGGGGGGGGGOOKKK",
    "KKBCCCCCABWWBBKKHOYYFFYYYYGGGGGGGGGGGOOOHKK",
    "KKBCRRRRABWWBBKKHOOYYYYYYGGGGGGGGGGGOOOOHKK",
    "KKBCRRRRABWWBBKKHHOOGYYGGGGGGGGGGGGOOOOHHKK",
    "KKBCRRRRABWWBBKKHHOOOGGGGGGGGGGGGGOOOOOHHKK",
    "KKBCRRRRABWWBBKKHHHOOOOOOGGGGGOOOOOOOOHHHKK",
    "KKBCRRRRABWWWBBKKHHHOOOOOOOOOOOOOOOOOHHHKKK",
    "KKBCRRRRABWWWBBKKHHHHOOOOOOOOOOOOOOTTHHHKK.",
    "KKBACCCAABWWWWBBKKHHHHHOOOOOOOOOOTTTTHHKKK.",
    "KKKBAAAABWWWWWBBKKKHHHHHHHOOOOOTTTTTHHKKK..",
    ".KKKBBBBSSWWWWWBBKKKHHHHHHHHHTTTTTHHHKKKK..",
    "..KKKKBBSSSSWWWWBBKKKHHHHHHHHTTTHHHHKKKK...",
    "...KKKKBBSSSSWWWWBBBKKKHHHHHHHHHHHKBKKK....",
    ".....KKKBBSSSSSWWWBBBKKKKKHHHHHKKKBKKK.....",
    "......KKKBBBSSSSSSSWBBBBBKKKKKBBBBKKK......",
    ".......KKKBBBBSSSSSSSSSSBBBBBBBBBKKK.......",
    "........KKKKBBBBBBSSSSSSSBBBBBBKKKK........",
    ".........KKKKKBBBBBBBBBBBBBBBKKKKK.........",
    "...........KKKKKKKBBBBBBBKKKKKKK...........",
    ".............KKKKKKKKKKKKKKKKK.............",
    ".................KKKKKKKKK................."
  ] };

  const hand = { x: 35, y: 17, rows: [
    ".......KKKKKK....",
    "......KKKKKKKK...",
    ".....KKKSWWSKKK..",
    "....KKKWSWWSWKKK.",
    "...KKKWWSWWSWWKKK",
    "..KKKAWWSWWSWWAKK",
    ".KKKCCWWSWWSWWAKK",
    "KKKCCCCWWWWWWWAKK",
    "KKCCCCCCWWWWWAAKK",
    "KKCCCCCCWWWWAAAKK",
    "KKKCCCCAAAAAAAKKK",
    ".KKKCCKAAAAAAKKK.",
    ".KKKKKSSAAAAKKK..",
    ".KKEEEEEEEEEEKK..",
    ".KKEEEEEEEEEEKK..",
    ".KKEEEEEEEEEEKK..",
    ".KKBAAAAAAASBKK..",
    ".KKBAAAAAAASBKK..",
    ".KKBSAAAAASSBKK..",
    ".KKKBSAAASSBKKK..",
    "..KKKBSSSSBKKK...",
    "...KKKBBBBKKK....",
    "....KKKKKKKK.....",
    ".....KKKKKK......"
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
    const bob = Math.round(2 * Math.sin(t * Math.PI / 24));
    paint(suit, 0, bob);
    paint(helmet, 0, bob);
    const wave = 0.31 * Math.sin(t * Math.PI / 6) * Math.max(0, Math.sin(t * Math.PI / 24));
    tilt(hand, 41, 36, 0.15 + wave, 0, bob);
    return canvas;
  };
})();
return astronaut_16bit;
},
function(){
const cyclone_16bit = (() => {
  // つむじ風の精　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", G: "#ffbf2f", Y: "#fff28a",
    V: "#154336", L: "#adec55"
  };

  const vortex = { x: -2, y: -2, rows: [
    "..................KKKKKKKKKKKKKKKK...................",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    ".........KKKKKKKKKKAAAAAAAAAAASSSKKKKKKKKKKK.........",
    "......KKKKKKKAAAAAAAAAAAAAAAAAAAAAAASSSKKKKKKK.......",
    ".....KKKKKAAAACCCCCCCBBSSSSSSSSSSSAAAAASSSSKKKKK.....",
    "...KKKKAAACCCCBBBSSSSSSSSSSSSSSSSSSSSSSSAASSSKKKKK...",
    "..KKKKAAACCBBBSSSSSSSSSSSDDDDDDDDDSSSSSSSSSSSSSKKKK..",
    ".KKKSAAACBBBBSSSSSSDDDDDDDDDDDDDDDDDDDDDSSSSSSSSSKKK.",
    ".KKSAAAABBBBSSSSSSDDDDDDDDDDDDDDDDDDDDDDDSSSSSSSSSKK.",
    "KKKSAAABBBBBBSSSSSSDDDDDDDDDDDDDDDDDDDDDSSSSBBSSSSKKK",
    "KKBSAAAABBBBBBSSSSSSSSSSSDDDDDDDDDSSSSSSSSSBBSSSSSBKK",
    "KKBSSAAAABBBBBBBBSSSSSSSSSSSSSSSSSSSSSSSBBBBSSSSSSBKK",
    "KKBSSSAAAAABBBBBBBBBBBBSSSSSSSSSSSBBBBBBBBASSSSSSSBKK",
    "KKBBSSSAAAAAAABBBBBBBBBBBBBBBBBBBBBBBBBAAASSSSSAABBKK",
    "KKKBBBSSSSAAAAAAAAAAABBBBBBBBBBBAAAAAAASSSSSAAAAABKKK",
    ".KKBBBBBSSSSSAAAAAAAAAAAAAAAAAAAAAAASSSSSAAAAAAABBKK.",
    ".KKBBSBBBBSSSSSSSSSAAAAAAAAAAASSSSSSSSAAAAAAAAAABKKK.",
    ".KKKBBAAAABBBBSSSSSSSSSSSSSSSSSSSSAAAAAAAAAAAAAABKK..",
    "..KKBBSAAAAAAAAABBBBSSSSSSSSSSSAAAAAAAAKKKKKKAABKKK..",
    "..KKBBBSAAAAAAAAAAAAAAABBBBBKKKKKKKKKKKKKKKKKAABKK...",
    "..KKKBBSSAAAAAAAKKKKKKKKKKKKKKKKKKKKKKKKKGKKKABKKK...",
    "...KKBBBSSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKGYGKKKABKK....",
    "...KKBBBSSKKKKKKKKKKKKKKKKKKKKKKKKKKKGYYGKKKKBKKK....",
    "...KKKBBBSSKKKKKYYGKKKKKKKKKKKKKKKKGYYYYGKKKBBKK.....",
    "....KKBBBBSKKKKKKYYYYYGGKKKKKKKKKGYYYYYGGKKKBKKK.....",
    "....KKBBBBSSKKKKKGYYYYYYYGGKKKKKKGGGGGGGKKKKBKK......",
    "....KKKBBBBSKKKKKKGYYYGGGGKKKKKKKKGGGGGGKKKCCKK......",
    ".....KKBBBBSSKKKKKGGGGGGGGKKKKKKKKGGGKKCCCCCKKK......",
    ".....KKBBBBBSKKKKKKKKGGGGKKKKKKKKKKCCCCCCCCKKK.......",
    ".....KKKBBBCCCCCCCCCKKKKKKKKKKKCCCCCCCCCCBKKK........",
    "......KKBBBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCBKKK.........",
    "......KKKBBBBCCCCCCCCCCCCCCCCCCCCCCCCCCBKKK..........",
    ".......KKKBBBBBCCCCCCCCCCCCCCCCCCCCCCBBKKK...........",
    "........KKKBBBBBCCCCCCCCCCCCCCCCCCCCBBKKK............",
    ".........KKKBBBBBBCCCCCCCCCCCCCAAAAABKKK.............",
    "..........KKKBBBBBBBBAAAAAAAAAAAAAABKKK..............",
    "...........KKKKBAAAAAAAAAAAAAAAAAABKKK...............",
    "............KKKKBAAAAAAAAAAAAAAABBBKK................",
    "..............KKKBAAAAAAAAAAAAABBBKKK................",
    "...............KKKAAAAAAAAAAAABBBBKK.................",
    "................KKKAAAAAAAAASSBBBKKK.................",
    ".................KKBAAAASSSSCCCBBKK..................",
    ".................KKKBBBSSSCCCCCBKKK..................",
    "..................KKBBBSCCCCCBBBKK...................",
    "..................KKBBCCCCCBBBBKKK...................",
    "..................KKKBCCCBBBBBBKK....................",
    "...................KKBSSSBBBBBKKK....................",
    "...................KKBSSBBBBBBKK.....................",
    "...................KKKSBBBBSSBKK.....................",
    "....................KKBBBSSBBBKK.....................",
    "...................KKKBSSBBBBBKK.....................",
    "...................KKSSBBBBBBBKK.....................",
    "..................KKKBBBBBBBBBKK.....................",
    "..................KKBBBBBBBBKKKK.....................",
    ".................KKKBBBBBKKKKKK......................",
    ".................KKBBKKKKKKKK........................",
    ".................KKKKKKKKK...........................",
    "..................KKKK..............................."
  ] };

  const leaf = { x: -1, y: -1, rows: [
    ".KKKKKK...",
    "KVVVVVVK..",
    ".KLLVVVVK.",
    ".KVVLLVVK.",
    "..KVVVVVVK",
    "...KKKVVVK",
    "......KKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 11, 1, 1);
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
    const t = frame % 36;
    const phase = t * Math.PI / 18;
    const bob = Math.round(Math.sin(phase));
    const vx = Math.round(25 * Math.cos(phase));
    const vy = Math.round(24 - 14 * Math.sin(phase * 2));
    if (Math.sin(phase) < 0) paint(leaf, 21 + vx, vy);
    bend(vortex, (_, y) => Math.max(0, y - 16) / 6 * Math.sin(phase * 2 - y / 9), bob);
    if (Math.sin(phase) >= 0) paint(leaf, 21 + vx, vy);
    return canvas;
  };
})();
return cyclone_16bit;
},
function(){
const squirrel_16bit = (() => {
  // くるみリス　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    I: "#ffdf9e", F: "#fff2ce"
  };

  const tail = { x: -2, y: 3, rows: [
    "..........KKKKKKKKK............",
    ".......KKKKKKKKKKKKKK..........",
    "......KKKKKOOOOOHHKKKK.........",
    "....KKKKOTTTTTTTOOOHKKK........",
    "...KKKKTGGGGGTTTTTOOHKKKK......",
    "...KKTGGGGGGGGGTTTTTOHKKKK.....",
    "..KKKGGGGGGGGGIITTTTOOHHKKK....",
    ".KKKTGGGGGGGIIIITTTTTOOHHKK....",
    ".KKTTGGGJGIIIIIGTTTTTTOJHKK....",
    "KKKTTGJJJIIIIGGGTHHHTTOOHKK....",
    "KKHTJJJJGIIGGGGHHHHHHHOOHKK....",
    "KKJJJJJJGGGGGGHHHJJJHHHOJKK....",
    "KKJJJJJJGGGGGTHHJJJJJHHOJKKK...",
    "KKJJJJJTTTTTTHHJJJOOOJHHJHKK...",
    "KKJJJJJTTTTTTHJJJOOOOOJHJHKK...",
    "KKJJJJJTTTTTTHJJOOOOOOOHJHKK...",
    "KKHJJHHHTTTTTTJJOOOOOOOJHHKK...",
    "KKHJJHHHHHTTTTHJOOOOOOOJHHKK...",
    "KKHJJHHHHHHTTTTHJOOOOOJJHHKK...",
    "KKHJJJHHHHHHHTTTOJOOOJJHHKKK...",
    "KKHJJJJOHHHHHHHOOOOOJJHKKKK....",
    "KKHJJJJJOHHHHHHHOOOJJKKKKK.....",
    "KKHJJJJJJJJHHHHHJJJJKKKK.......",
    "KKHJJJJHJJJJJHHHJJJKKK.........",
    "KKHJJJJGGGHJJJJJKKKKK..........",
    "KKHJJJJGGGGHHHKKKKKK...........",
    "KKHJJJJGGGGHHHKKK..............",
    "KKKHJJJJGGGGHHKKKK.............",
    ".KKHJJJJGGGGHHHHKKK............",
    ".KKHJJJJJGGGGHHHHKKKK..........",
    ".KKKHJJJJGGGGHHHHHKKKK.........",
    "..KKHJJJJJGGGGHHHHHHKKK........",
    "..KKHJJJJJGGGGHHHHHHHKKK.......",
    "..KKKJJJJJJGGGGHHHHHHHKKK......",
    "...KKHJJJJJGGGGHHHHHHHHKKK.....",
    "...KKHJJJJJJGGGHHHHHHHHHKKK....",
    "...KKKHJJJJJJJJJJJJHHHHHHKKK...",
    "....KKHHHJJJJJJJJJJJJJJJJHKKK..",
    "....KKKHHHHJJJJJJJJJJJJJJJHKKK.",
    ".....KKKKHHHJJJJJJJJJJJJJJJHKKK",
    "......KKKKKHHHJJJJJJJJJJJJJJHKK",
    "........KKKKHHHHJJJJJJJJJJJJJKK",
    "..........KKKKHHHHHHHHHKKKKKKKK",
    "...........KKKKKHHHKKKKKKKKKKK.",
    ".............KKKKKKKKKKK.......",
    "...............KKKKK..........."
  ] };

  const body = { x: 14, y: -2, rows: [
    "............................KKK..........",
    ".....KKK...................KKKKK.........",
    "....KKKKK.................KKKHKK.........",
    "....KKHKKKK...............KKHHKK.........",
    "....KKHHKKKK.............KKKHHKKK........",
    "....KKHHTHKKK...........KKKHHTHKK........",
    "....KKHHTTHKKKK.KKKKKKKKKKHHHTHKK........",
    "....KKHHTTTHKKKKKKKKKKKKKHHHTTHKK........",
    "....KKKHTTTHHHKKKJJJJJJJKHHHTTHKK........",
    ".....KKHTTTTHHJOOOOOOOJJJJJTTTHKKK.......",
    ".....KKHTTTTOOOOOOOOOOOOOJJJJTTHKK.......",
    ".....KKHHTOOOOOOOOOOOOOOOOOJJJJHKK.......",
    ".....KKHHOOOOOOOOTTTOOOOOOOOJJJJKKK......",
    ".....KKHOOOOOOOTTTTTOOOOOOOOOJJJJKK......",
    ".....KKOOOOOOTTTTTOOOOOOOOOOOOJJJKKK.....",
    "....KKKOOOOOOTTTOOOOOOOOOOOOOOJJJJKKK....",
    "....KKOOOOOOOOOOOOOOOOOOOOOOOOOKKJHKK....",
    "....KKOOOOOOOOOOOOOOKKKKOOOOOOKWWKJKK....",
    "...KKKOOOOOOOOOOOOOKKKWWKOOOOOKWWKJKKK...",
    "...KKHOOOOOOOOOOOOOKKKWWKOOOOOKKKKJHKK...",
    "...KKHOOOOOOOOOOOOOKKKKKKOOOOOKHHKJHKKK..",
    "...KKHOOOOOOOOOOOOOKKKKKKFFFFFIKKIKKKKKK.",
    "...KKHOOOOOOOOOOOOOKHHHHKFFFFFFFFKKKKKKKK",
    "...KKHJOOOOOOOOOOOOOKKKKFFFFFFFFKKKKKKKKK",
    "...KKKHOOOIIIOOOOOOOFFFFFFFFFFFFFKKKKKKKK",
    "....KKHJOOOIIIIPPPPPFFFFFFFFFFFFFFKKKKKK.",
    "....KKHHJOOIIIIPPPPPFFFFFFFFFFFFFFHFIKK..",
    "....KKKHJJOOIIIIIIIFFFFFFFFFFFFFFHFFKKK..",
    "....KKKOHJJJOIIIIIIIFFFFFFFFFFFHHFFIKK...",
    "...KKKOOHHJJJJIIIIIIIFFFFFFFFFHFFFIKKK...",
    "..KKKOOOOHHHJJIIIIIIIIFFFFFFFWWWFKKKK....",
    "..KKJOOOOOOHHHJIIIIIIIIIIFFFFWWWKKKK.....",
    ".KKKOOOOOOOOHHHHHIIIIIIIIIIIIWWWKK.......",
    ".KKJOOOOOOOOOOHHHHHHIIIIIIIIKKKKKK.......",
    ".KKOOOOOOOOOOOIIIFHHHHHFIIFFIKKKK........",
    "KKKOOOOOOOOOOOIIIFFFFFFFFFFFIKK..........",
    "KKHOOOOOOOOOOOIIFFFFFFFFFFFFFKKK.........",
    "KKHOOOOOJJJJJIIIFFFFFFFFFFFFFIKK.........",
    "KKHOOOTTTTTTTJJIFFFFFFFFFFFFFIKK.........",
    "KKHJOTTTTTTTTTJJFFFFFFFFFFFFFIKK.........",
    "KKHJTTTTTTTTTTTJJFFFFFFFFFFFFIKK.........",
    "KKKTTTTTTTTTTTTTJJFFFFFFFFFFIIKK.........",
    "KKKTTTTTTTTTTTTTJJFFFFFFFFFFIKKK.........",
    "KKTTTTTTTTTTTTTTTJHFFFFFFFFFIKK..........",
    "KKHTTTTTTTTTTTTTJJHFFFFFFFFIIKK..........",
    "KKHTTTTTTTTTTTTTJJHFFFFFFFFIKKKK.........",
    "KKKHTTTTTTTTTTTJJHIFFFFFFFIIKKKKK........",
    ".KKHHTTTTTTTTTJJHHIIIFFJJJJJJJJKKK.......",
    ".KKKHHTJJJJJJJJJJJIIIIJOOOOOOOJJKKK......",
    "..KKKHJOOOOOOOOOOJJIIHOOOOOOOOOJHKK......",
    "...KKHOOOOOOOOOOOOJHIHJOOOOOOOJJHKK......",
    "...KKHJOOOOOOOOOOJJHKKHJJJJJJJJHKKK......",
    "...KKKHJJJJJJJJJJJHKKKKHHHHHHHHKKK.......",
    "....KKKHHHHHHHHHHHKKKKKKKKKKKKKKK........",
    ".....KKKKKKKKKKKKKKK..KKKKKKKKKK.........",
    "......KKKKKKKKKKKKK......................"
  ] };

  const nut = { x: 27, y: 27, rows: [
    ".............KKKKKK..........",
    "...........KKOOOOOJKK........",
    "..........KOOOOOOOOOJK.......",
    ".........KOOOOOOOOOOOJK......",
    "........KOOOHHOOOOOHOOJKK....",
    "........KOOOHHOOOOOHOOTTTK...",
    "....KKKKKOOOHHTTOOOHOTTTTTK..",
    "..KKTTTTTJOOHHTTOOOHTTTTTTTK.",
    ".KTTTTTTTTTJHHTTOOOHTTTTTTTHK",
    "KTTTTTTTTTTTJHTTOOOHTTTTTTTHK",
    "KTTTTTTTTTTTJHTTOOOHHTTTTTHHK",
    "KTTTTTTTTTTTJHTTOOOOHHTTTHHK.",
    "KHTTTTTTTTTJHHTTOOOOJHHHHHK..",
    ".KHHTTTTTJHHHHTTOOJJJJHHHK...",
    "..KHHHHHHHHHHHTTJJJJJHHKK....",
    "...KKKHHHKKHHHJJJJJHHHK......",
    "......KKK..KHHHHHHHHHK.......",
    "............KKKHHHKKK........",
    "...............KKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    bend(tail, (_, y) => (44 - y) * Math.sin(phase - y / 13) / 12);
    paint(body);
    const nibble = [0, 1, 2, 4, 3, 2, 4, 3, 2, 4, 2, 1][t % 24] || 0;
    paint(nut, 0, -nibble);
    return canvas;
  };
})();
return squirrel_16bit;
},
function(){
const backpack_16bit = (() => {
  // 冒険のリュック　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", d: "#64ceff"
  };

  const bag = { x: -2, y: -2, rows: [
    ".......................KKKKKKK.......................",
    ".....................KKKKKKKKKKK.....................",
    "...................KKKKKHHHHHKKKKK...................",
    "..................KKKKHHTTTTTHHKKKK..................",
    "........KKKKKKKKKKKKHHTTTTTTTTTHHKKKKKKKKKKKKK.......",
    ".......KKKKKKKKKKKKHHTTTTHHHTTTTHHKKKKKKKKKKKKK......",
    "......KKKOOHJJJHOOOOOOOOOOOOOOOHJJJHOOOOOOOOOKKK.....",
    ".....KKKOIIHJJJHIIIIIIIIIIIIIIIHJJJHIIGIIIGGGOKKK....",
    "....KKKOTTTHJJJHTTTTTTTTTTTTTTTHJJJHTGIIIJJJGGOKKK...",
    "...KKKOTTTTHJJJHTTTTTTTTTTTTTTTHJJJHTIIIJJJJJGOOKK...",
    "..KKKOTTTTTHJJJHTTTTTTTTTTTTTTTHJJJHGGIJJJIJJJGOKKK..",
    "..KKHTTTTTTHJJJHTTTTTTTTTTTTTTTHJJJHGGJJJIIIJJJOHKK..",
    "..KKHTTTTTTHJJJHTTTTTTTTTTTTTTTHJJJHGGJJIIIIIJJOHKK..",
    "..KKHTTTTTTHJJJHTTTTTTTTTTTTTTTHJJJHHGJJJIIIJJJOHKK..",
    "..KKHOTTTTTHJJJHTTTTTTTTTTTTTTTHJJJHTGGJJJIJJJOHKKK..",
    "..KKKHOTTTTHJJJHTTTTTTTTTTTTTTTHJJJHTHGGJJJJJOHHKK...",
    "...KKKHOTTTHJJJHTTTTTTTTTTTTTTTHJJJHTTHHOJJJOHHKKK...",
    "....KKKHOTTHJJJHTTTTTTTTTTTTTTTHJJJHTTTHHHHHHHKKK....",
    "....KKKVHOOHHHHHOOOOOOOOOOOOOOOHHHHHOOOOOHHHUVKK.....",
    "...KKKNVUHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHUVVKKK....",
    "...KKVUVUUUUjJJJJHjUUUUUUUUUUUUUUjJJJJHjUUUUVVVKK....",
    "...KKVUVUUUUjJJJJHjUUUUUUUUUUUUUUjJJJJHjUUUUVNVKK....",
    "...KKVUVVUUUjJJJJHjLLLLLLLLLLLLLLjJJJJHjUUUUVNVKK....",
    "...KKVUUVUUUjJJJJHjLLLLLLLLLLLLLLjJJJJHjUUUVVNVKK....",
    "...KKVUUVUUUjJJJJHjUUUUUUUUUUUUUUjJJJJHjUUUVVNVKK....",
    "...KKVUUVUUUjJJJJHjUUUUUUUUUUUUUUjJJJJHjUUUVVNVKK....",
    "...KKVUUVUUUjOOOOOjUUUUUUUUUUUUUUjOOOOOjUUVVVNVKK....",
    "...KKVUUVUUUOYYYYYOUUUUUUUUUUUUUUOYYYYYOUUVVUNVKK....",
    "...KKVUUVVVHGGGGGGOHUUUUUUUUUUUUHGGGGGGOHVVVUNVKK....",
    "...KKVUUVVVHGHHHHHOHUUUUUUUUUUUUHGHHHHHOHVVVUNVKKK...",
    "..KKKVUUUUVHGHHHHHOHUUUUUUUUUUUUHGHHHHHOHVUUUNVKKKK..",
    ".KKKHHHHHHUHOHHHHHOHVVVVVVVVVVVVHOHHHHHOHUUUHHHHHKKK.",
    "KKKHOOOOOOHUHOOOOOHVVVVVVVVVVVVVVHOOOOOHUUUHOOOOOHKKK",
    "KKjJJJJJJJHjjHHHHHjVVVVVVVVVVVVVVjHHHHHjUUjJJJJJJHjKK",
    "KKjJJJJJJJHjNjHHHjUUUUUUUUUUUUUUUUjHHHjNUUjJJJJJJHjKK",
    "KKjJJJJJJJHNUUjjjUUUUUUUUUUUUUUUUUUjjjUNNUjJJJJJJHjKK",
    "KKjJJJJJJJVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNVjJJJJJJHjKK",
    "KKjJJJJJJJVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNVjJJJJJJHjKK",
    "KKjJJJJJJJVUUUUUUUUUUUHHHHHHHHUUUUUUUUUUNVjJJJJJJHjKK",
    "KKjJJJJJJJVNUUUUUUUUUUHHHHHHHHUUUUUUUUUNNVjJJJJJJHjKK",
    "KKjJJJJJJJQVNUUUUUUUUUGGGGGGGGUUUUUUUUNNVQjJJJJJJHjKK",
    "KKjJJJJJJJQNVNNNNNNNNNGGHHHHGGNNNNNNNNNVVQjJJJJJJHjKK",
    "KKjJJJJJJJQNNVVVVVVVVVGGHHHHGGVVVVVVVVVNVQjJJJJJJHjKK",
    "KKjJJJJJJJQNNNNNNNNNNNGGGGGGGGNNNNNNNNNNVQjJJJJJJHjKK",
    "KKjJJJJJJJQNNNNNNNNNNNHHHHHHHHNNNNNNNNNNVQjJJJJJJHjKK",
    "KKjHJJJJJHQNNNNNNNNNNNHHHHHHHHNNNNNNNNNNVQjHJJJJHHjKK",
    "KKKjHHHHHHQNNNNNNNNNNNHHHHHHHHNNNNNNNNNNVQUjHHHHHjKKK",
    ".KKKjjjjjjQVNNNNNNNNNNHHHHHHHHNNNNNNNNNVVQUNjjjjjKKK.",
    "..KKKKKVNUUQVNNNNNNNNNNNNNNNNNNNNNNNNNVVQUNNVKKKKKK..",
    "...KKKKKVNUUQVNNNNNNNNNNNNNNNNNNNNNNNVVQUNNVKKKKKK...",
    "......KKKVNUUQVVVVVVVVVVVVVVVVVVVVVVVVQUNNVKKK.......",
    ".......KKKVNUUQQQQQQQQQQQQQQQQQQQQQQQQUNNVKKK........",
    "........KKKVNNNNNNNNNNNNNNNNNNNNNNNNNNNNVKKK.........",
    ".........KKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK..........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............"
  ] };

  const flask = { x: 38, y: 24, rows: [
    "......KKKKKK.......",
    ".....KKKKKKKK......",
    "....KKKHOOHKKK.....",
    "....KKHOJOOHKK.....",
    "....KKHJJJOHKK.....",
    "...KKKHXXXZHKKK....",
    "..KKKXXXXXXXZKKK...",
    ".KKKXdddddXXXZKKK..",
    ".KKXdddddddXXXZKKK.",
    ".KKXddWWWddXXXZQKK.",
    "KKKXddWWWddXXXZZKK.",
    "KKXXdddddddXXXXZKKK",
    "KKHTTTTTGGGGTTTTHKK",
    "KKHHHHHHGGGGHHHHHKK",
    "KKHHHHHHGGGGHHHHHKK",
    "KKHHHHHHGGGGHHHHHKK",
    "KKQXXXXXXXXXXXZZQKK",
    "KKKQXXXXXXXXXZZQKKK",
    ".KKQZXXXXXXXZZZQKK.",
    ".KKQQZZXXXZZZZQQKK.",
    ".KKKQQZZZZZZZQQKKK.",
    "..KKKQQQZZZQQQKKK..",
    "...KKKQQQQQQQKKK...",
    "....KKKKQQQKKKK....",
    ".....KKKKKKKKK.....",
    ".......KKKKK......."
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
    const step = t * Math.PI / 16;
    const dy = Math.round(1.5 * Math.cos(step * 2));
    const dx = Math.round(1.5 * Math.sin(step));
    paint(bag, dx, dy);
    tilt(flask, 45, 28, 0.22 * Math.sin(step - 0.5), dx, dy);
    return canvas;
  };
})();
return backpack_16bit;
},
function(){
const pudding_16bit = (() => {
  // 喫茶店のプリン　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", C: "#daeaff",
    W: "#fffefd", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce"
  };

  const plate = { x: -2, y: 27, rows: [
    ".....................KKKKKKKKKKKKKKK.....................",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    ".........KKKKKKKKKKKKKWWWWWWWWWWWCCKKKKKKKKKKKK..........",
    "......KKKKKKKKWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKKKKKKK.......",
    "....KKKKKKWWWWWWWWWWWWWHHHHHHHHHHHWWWWWWWWWWWCKKKKKK.....",
    "...KKKKWWWWWWWWHHHHHHHHOOOOOOOOOOOHHHHHHHHWWWWWWCKKKKK...",
    "..KKKWWWWWWHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHWWWWCKKKK..",
    ".KKKWWWWWHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHWWWCCKKK.",
    "KKKWWWWHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHWWCCKKK",
    "KKCWWWWHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHWWCCCKK",
    "KKCWWWHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHWCCCKK",
    "KKCCWWWHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHWCCCCKK",
    "KKSCCWWHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHCCCCSKK",
    "KKSSCCCWWHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHCCCCCSSKK",
    "KKBSSSCCCCWHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHCCCCCSSSBKK",
    "KKKBSSSSCCCCCCWHHHHHHHHOOOOOOOOOOOHHHHHHHHCCCCCCCSSSSBKKK",
    ".KKKBBSSSSSCCCCCCCCCCCWHHHHHHHHHHHCCCCCCCCCCCCSSSSSBBKKK.",
    "..KKKBBBSSSSSSSCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSSSSBBBKKK..",
    "...KKKBBBBBSSSSSSSSSSSCCCCCCCCCCCCCSSSSSSSSSSSBBBBBKKK...",
    "....KKKKKBBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBBKKKKK....",
    ".....KKKKKKBBBBBBBBBBBSSSSSSSSSSSSSBBBBBBBBBBBKKKKKK.....",
    "........KKKKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKKKK........",
    "..........KKKKKKKKKKKKKBBBBBBBBBBBKKKKKKKKKKKKK..........",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "......................KKKKKKKKKKKKK......................"
  ] };

  const custard = { x: 4, y: -2, rows: [
    "......................KKK....................",
    ".....................KKKKK...................",
    "..................KKKKKWKKK..................",
    "................KKKKKKWWWKKK.................",
    "...............KKKKFFWWWWKKKK................",
    "..............KKKFFFWWWWWWFKKK...............",
    "..............KKFFFWWWWWWWFFKKK..............",
    "..............KKFFWWWWWWWWWFIKK..............",
    "............KKKKFFFFFFFFFFFFIKKKK............",
    "..........KKKKKFIFFFFFFFFFFIIKKKKKK..........",
    "........KKKKKJFFFIIFFFFFFIIIFFFJKKKKK........",
    ".......KKKKJJJFFFFIIIIIIIIIFFFFJJJKKKK.......",
    ".......KKJJJJIFFFFFFFIIIFFFFFFFIJJJJKK.......",
    "......KKKJJJJJIFFFFFFFFFFFFFFIIJJJJJKKK......",
    ".....KKKJJJJTTIIIIFFFFFFFFIIIIIJJJJJJKKK.....",
    ".....KKHHJTTTTTJIIIIIIIIIIIIIJJJJJJJHHKK.....",
    ".....KKHHJTTTJJJJJJJIIIIIJJJJJJJJJJJHHKK.....",
    ".....KKHHHHHHHHJJJJJJJJJJJJJJJJJJJHHHHKK.....",
    ".....KKOHHHHHHHHHHHHHHHHHHHHHJJJHHHHHOKK.....",
    "....KKKOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOKKK....",
    "....KKOOGHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOKK....",
    "....KKOOGIHHHHHHHHHHHHHHHHHHHHHHHHHGOOOKK....",
    "....KKOGGIHHHWHHHHHHHHHHHHHHHHHHHGGGOOOKK....",
    "...KKKOGGIYHFWWWYYYHHHHHHHIIIIIIGGGGGOOKKK...",
    "...KKOOGIIYYFWWWYYYYYYHHHYIIIIIIGGGGGOOOKK...",
    "...KKOGGIYYYFWWWYYYYYYYHHYIIIIIIGGGGGOOOKK...",
    "...KKOGGIYYFFFFYYYYYYYYHYYIIIIIIGGGGGOOOKK...",
    "..KKKOGGIYYFFFFYYYYYYYYYYYIIIIIIGGGGGGOOKKK..",
    "..KKOOGIIYYFFFYYYYYYYYYYYIIIIIIIGGGGGGOOOKK..",
    "..KKOGGIYYYFFFYYYYYYYYYYYIIIIIIIGGGGGGOOOKK..",
    "..KKOGGIYYYFFFYYYYYYYYYYYIIIIIIIGGGGGGOOOKK..",
    ".KKKOGIIYYFFFFYYYYYYYYYYYIIIIIIIGGGGGGGOOKKK.",
    ".KKOGGIIYYFFFFYYYYYYYYYYYIIIIIIIGGGGGGGOOOKK.",
    ".KKOGGIIYYFFFYYYYYYYYYYYYIIIIIIIIGGGGGGOOOKK.",
    ".KKOGGIYYYFFFYYYYYYYYYYYYIIIIIIIIGGGGGGOOOKK.",
    "KKKOGIIYYYFFFYYYYYYYYYYYYIIIIIIIIGGGGGGGOOKKK",
    "KKOGGIIYYYYYYYYYYYYYYYYYYIIIIIIIIGGGGGGGOOOKK",
    "KKOGGGIIYYYYYYYYYYYYYYYYYIIIIIIIIGGGGGGGOOOKK",
    "KKKOGGGGIIYYYYYYYYYYYYIIIIIIIIIIGGGGGGGOOOKKK",
    ".KKKOOGGGGGGYYYYGGGIIIIIIIIIIIGGGGGGGGOOOKKK.",
    "..KKKOOOOOGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOKKK..",
    "...KKKOOOOOOOOOOGGGGGGGGGGGGGGGGGOOOOOOKKK...",
    "....KKKKKOOOOOOOOOOOOOGGGGGOOOOOOOOOOKKKK....",
    ".....KKKKKKKKOOOOOOOOOOOOOOOOOOOOKKKKKKK.....",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "............KKKKKKKKKKKKKKKKKKKKKK..........."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    paint(plate);
    const ripple = t < 24 ? Math.sin(t * Math.PI / 4) * (24 - t) / 24 : 0;
    bend(custard, (_, y) => ripple * (41 - y) / 8);
    return canvas;
  };
})();
return pudding_16bit;
},
function(){
const airplane_16bit = (() => {
  // プロペラ飛行機　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const plane = { x: -2, y: 0, rows: [
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "............KKKEEEEEEEEEEEEEEEEEEEEEEEEEEEEEKKK...........",
    "...........KKKEPPWWWWWWWWWPPPPPPPPPPPPPPPPPPEKKK..........",
    ".....KKKKKKKKERRRWWWWWWWWWRRRRRRRRRRRRRRRRRREEKKK.........",
    "..KKKKKKKKKKMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMKK.........",
    ".KKKKKMMMKKKKMERRRRRRRRRRRRRRRRRRRRRRRRRRRREEMKKK.........",
    ".KKMMMMMRMKKKKMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMKKK..........",
    ".KKMMMRRRRKKKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK...........",
    ".KKMRRRRRRMKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".KKMRRRRRRRMKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".KKMRRRRRRRRMKK.KKKKKKK.KKKKKKKKKK.....KKKKKK.KKKK........",
    ".KKMRWWWWRRRRKKKKKKKKKKKKKKccccKKKK...KKKKKKKKKKKKKKKK....",
    "KKKMRWWWWWWWRMKKKKKKKKKKKDcddddcDKKK..KKKKKKKKKOOKKKKKK...",
    "KKMMRRRRWWWWRRMKKKKKKKKKDbnnnnncbDKKKKKKKKKKKMOYYOOOOKKK..",
    "KKMMRRRRRRRRRRRMKKKKKKKDDbnnnnncbDDKKKKKKKRRROGGGGGGGGKKK.",
    "KKMMRRRRRRRRRRRRKKKKKKKDDbcnnnccbDDRRRRRKKRRHGGGOGGGGGOKK.",
    "KKMMRRRRRRRRRRRRMMMMKKRDDDbccccbDDDRRRRKKKRRHGGGGGGGGGGKKK",
    "KKMMRRRRRRRRRRRRRRRRKKRDDDDbbbbDDDDRRRRKKRRRHGGHGGGGGGGHKK",
    "KKMMRRRRRRRRRRRRRPPPKKPDDDDDDDDDDDDRRRRKKRRRHGGHGGGGGGGHKK",
    "KKKMMRRRRRRRRRRRRPPPKKKPDDDDDDDDDDRRRRRKKRRRHGGHGGGGGGGHKK",
    ".KKKMMMRRRRRRRRRRRRRRKKRRDDDDDDDDRRRRRKKKRRRHGGHGGGGGGGHKK",
    "..KKKKMMMRRRRRRRRRRRRKKRRRRRRRRRRRRRRRKKRRRRHGGHOGGGGGOHKK",
    "...KKKKMMMMRRRRRRRRRRKKMMMMMMMMMMMMMMMMMMMMMMMMMHGGGGGHKKK",
    ".....KKKMMMMMRRRRRRRRMMMRRRRRRRRRRRRRRRRRRRRRRMGHHOOOHHKK.",
    "......KKKKMMMMMMRRRRMMRRRRRRRRRRRRRPPPPPPRRRRMGGGHHHHHKKK.",
    ".......KKKKKMMMMMMMMRRRRRRPPPPPPPPPPPPPPPRRMMHOGOOHHHKKK..",
    ".........KKKKKMMMMRRRPPPPPPPPPPPPPPPRRRRRMMMMMHOOHKKKKK...",
    "...........KKKKKRRRRRPPPPPPRRRRRRRRRRRRMMMMMMMKHHKKKKK....",
    "...........KKKRRRRRRRRRRRRRRRRRRRRRRRMMMMMMMKKKKKKK.......",
    "..........KKKRRRRRRRRRRRRRRRRRRRRRRMMMMMMMMKKKKKKK........",
    "..........KKMMMMMMMMMMMRRRRRRRRRRMMMMMMMMMKKK.............",
    "..........KKKMMMMMMMMMMMMMMMMMMMMMMMMDKKKKKK..............",
    "...........KKMMMMMMMMMMMMMMMMMMMMMMMSBKKKKK...............",
    "...........KKKKKKKKKKKSSSSSSSBSSSSSSSBBKK.................",
    "............KKKKKKKKKKSSSSSSSSSSSSSSSSBKKK................",
    "...................KKSSSSSSSSSSSSSSSSSBKKK................",
    "...................KKSSSSSSSSSSSSSSSSSBKKK................",
    "...................KKSSSSSSSSKSSSSSSSBBKKK................",
    "...................KKKSSSSSSSBSSSSSSSBKKKK................",
    "...................KKKSSSSSSSBKKKBBBKKKKK.................",
    "....................KKKKKBBBKKKKKKKKKKKKK.................",
    "....................KKKKKKKKKKKKKKKKKKKK..................",
    ".....................KKKKKKKKKKKKKKKKKK...................",
    "......................KKKKKKKKK.KKKKK.....................",
    "........................KKKKK............................."
  ] };

  const prop = { x: 49, y: 3, rows: [
    "...K...",
    "..KBK..",
    ".KGGGK.",
    ".KGGGK.",
    ".KGGGK.",
    ".KGGGK.",
    ".KSSBK.",
    ".KSSBK.",
    ".KSSBK.",
    ".KSSBK.",
    "KBSSBBK",
    "KBSSBBK",
    "KBSSBBK",
    "KBSSBBK",
    "KBSSBBK",
    "KBSSBBK",
    "KBSSBBK",
    "KBSSBBK",
    "KBSSBBK",
    "KBSSBBK",
    "KBSSBBK",
    "KBSSBBK",
    "KBSSBBK",
    "KBSSBBK",
    "KBSSBBK",
    ".KSSBK.",
    ".KSSBK.",
    ".KSSBK.",
    ".KSSBK.",
    ".KGGGK.",
    ".KGGGK.",
    ".KGGGK.",
    ".KGGGK.",
    "..KBK..",
    "...K..."
  ] };

  const hub = { x: 48, y: 16, rows: [
    "...KKK...",
    "..KAAAK..",
    ".KCWWAAK.",
    "KBCWWAABK",
    "KBCCCAABK",
    "KBBAAABBK",
    ".KBBBBBK.",
    "..KBBBK..",
    "...KKK..."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const y = Math.round(2 * Math.sin(t * Math.PI / 18));
    paint(plane, 0, y);
    const h = [16, 12, 4, 2, 8, 14][t % 6];
    for (let j = -h; j <= h; j++) {
      const row = prop.rows[Math.round((j + h) * (prop.rows.length - 1) / (2 * h))];
      for (let i = 0; i < row.length; i++) dot(prop.x + i, 20 + y + j, row[i]);
    }
    paint(hub, 0, y);
    return canvas;
  };
})();
return airplane_16bit;
},
function(){
const volcano_16bit = (() => {
  // 噴火する火山　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    M: "#7e1933", R: "#f43c49", G: "#ffbf2f", Y: "#fff28a",
    o: "#ff6b22"
  };

  const peak = { x: -2, y: 11, rows: [
    ".........................KKKKKKKKK..........................",
    ".....................KKKKKKKKKKKKKKKKK......................",
    "..................KKKKKKKKoooooooKKKKKKKK...................",
    ".................KKKKKoooooGGGGGoooooKKKKK..................",
    "................KKKMRoooGGGGGGGGGGGoooRMKKK.................",
    "...............KKKMRoooGGGGGGGGGGGGGoooRMKKK................",
    "...............KKMRRRoooGGGGGGGGGGGoooRRRMKK................",
    "...............KKMMRRRoooooGGGGGoooooRRRMMKK................",
    "...............KKMMMRRRRRRoooooooRRRRRRMMMKKK...............",
    "...............KKDMMMMRRRRRRRRRRRRRRRMMMMDDKK...............",
    "..............KKKDBMMMMMMMRRRRRRRMMMMMMMMMDKKK..............",
    "..............KKDDBSSMMMMMMMMMMMMMMMMMMMMMDDKK..............",
    "..............KKDBBSSMMMMMMMMMMMMMMMMMMMMMMDKKK.............",
    ".............KKKDBSSMMMMMMMMMMMMMMMMMMMMMMMDDKK.............",
    ".............KKDDBSSMMMMMMMMMMMMMMMMMMMMMMMMDKK.............",
    ".............KKDBSSMMMMMMMMMMMMMMMMMMMMMMMMMDKKK............",
    "............KKKDSSSMMMMMMMMMMMMMMMMMMMMMMMMMMDKK............",
    "............KKDBSSMMMMMMMMMMMMMDMMMMMMMMMMMMMDKKK...........",
    "...........KKKDSSSMMMBMMMMMMMMMDBMMMMMMMMMMMMMDKK...........",
    "...........KKDDSSMMMMBMMMMMMMMMBBBMMMMDMMMMMMMDKK...........",
    "...........KKDSSSMMMBBMMMMMMMMDBBBBMMMDDMMMMMMMKKK..........",
    "..........KKKSSSSMMBBBMMMMMMMMDBBBBMMBBDDMMMMMMDKK..........",
    "..........KKDSSSMMMBBBMMMMMMMMBBBBBBMBBDDMMMMMMMKKK.........",
    ".........KKKSSSSMMBBBBMMMMMMMMBBBBBBBBBBDDMMMMMMDKK.........",
    ".........KKDSSSMMMBBBBMMDMMMMDBBBBBBBBBBDDMMMMMMMKKK........",
    "........KKKSSSSMMDBBBDMDDMMMMBBBBBBBBBBBBDDMMMMMMDKKK.......",
    ".......KKKSSSSMMDDDBBDDDDMMMMBBBBBBBBBDBBBDDMMMMMMDKKK......",
    "......KKKDSSSSMMDDDBDDDDDMMMDBBBBBBBBBDDDBDDMMMMMMDDKKK.....",
    ".....KKKDSSSSMMDDDDDDDDDDMMMBBBBBBBBBBBDDDBDDMMMMMMDDKKK....",
    ".....KKDBSSSDMDDDDDDDDDDDDMMBBBBDBBBBBBDDDDDDDMMMMMDDDKK....",
    "....KKKBSSSDMMDDDDDDDDDDDDMDBBBDDDDBBBBDDDDDDDDDMMMMDDKKK...",
    "...KKKBSSSDDMDDDDDDDDDDDDDMBBBDDDDDDDBBBDDDDDDDDDDMMDDDKKK..",
    "..KKKDBSSDDMMDDDDDDDDDDDDDDBBBDDDDDDDDDBDDDDDDDDDDDDDDDDKKK.",
    ".KKKDBSSDDDMDDDDDDDDDDDDDDDBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKKDBDSDDDDDDDDDDDDDDDDDDDBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDBDSDDDDDDDDDDDDDDDDDDDDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    "..KKDDDDDDDDDDDDKKKKKDDDDDDDDDDDDDDDDDDDKKKKKKKKDDDDDDDDKKK.",
    "..KKKDDDDKKKKKKKKKKKKKKKKDDDDDDDDDDDKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKK...KKKKKKKKKDDDKKKKKKKKK......KKKKKKKKKK...",
    "....KKKKKK..............KKKKKKKKKKKKK.......................",
    "............................KKKKK..........................."
  ] };

  const lava = { x: 13, y: 19, rows: [
    ".........o.....RR.....ooo........",
    "........oooo..YRRRRooGooo........",
    "........ooooooYRRRRRooGooo.......",
    ".......ooooooYRRRRR.oooGoo.......",
    ".......ooooo.YRRRRR..ooGooo......",
    "......ooGGo..YRRRRR...ooGoo......",
    "......oGGGo..YRRRR....oooGoo.....",
    ".....ooGGo..YRRRRR.....oooGo.....",
    ".....oGGGo..YRRRRR.....oooGo.....",
    "....ooGGo...RRRRR.......oooGo....",
    "....oGGGo...RRRRR........oooo....",
    "....oGGo...RRRRRR........ooooo...",
    "...ooooo...RRRRR..........oooo...",
    "...oooo....RRR.R...........ooo...",
    "...oooo....RRR..............ooo..",
    "..oooo.....RRR...............oo..",
    "..oooo.....RR................ooo.",
    "..ooo......RR.................oo.",
    ".ooo.......RR..................oo",
    ".oo........R....................o",
    ".oo........R.....................",
    "oo...............................",
    "o................................"
  ] };

  const burst = { x: 11, y: -2, rows: [
    "...................R.............",
    "...................R.............",
    "..................RRR............",
    ".........R........RRR............",
    ".........RR......RRRo............",
    ".........RR......RRRo..........RR",
    "R........RRR....RRRooR.....RRRRR.",
    ".RR......RRRR...RRRooR.RRRRRRRRR.",
    ".RRR....RRRRRR.RRRoooRRRRRRRRRR..",
    "..RRRR..RRRRRRoRRRoooRRRRRRRRRR..",
    "..RRRRRRRRRRRRooRooGRRRRRRRoRR...",
    "...RRooRRRRRRoooRoGGRRRRRooRRR...",
    "...RRRoooRRRRoooooGGGRRooooRR....",
    "....RRoooooRoooooGGGGoooooRR.....",
    "....RRRooooooGooGGGGGoooooRR.....",
    ".....RRRoooooGGoGGGYYGooGGR......",
    ".....RRRooooGGGGGYYYYGGGGRR......",
    "......RRRoooGGGYYYYYGGGGRR.......",
    "........RRRGGGGYYYGGGGGR.........",
    "............RRRRGGGGGG...........",
    "................RRR.............."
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const time = (t + 10) % 48;
    if (time < 22) paint(burst, 0, Math.round(Math.abs(11 - time) * 1.5));
    paint(peak);
    const limit = Math.min(43, 17 + time, 17 + (48 - time) * 2);
    lava.rows.forEach((row, j) => {
      if (lava.y + j > limit) return;
      for (let i = 0; i < row.length; i++) dot(lava.x + i, lava.y + j, row[i]);
    });
    if (time < 25) {
      for (const vx of [-4, -2, 1, 3]) {
        const x = 27 + Math.round(vx * time / 4);
        const y = 14 + Math.round(time * (time - 22) / 8) + vx;
        disk(x, y, 1, "o");
        dot(x, y, "Y");
      }
    }
    return canvas;
  };
})();
return volcano_16bit;
},
function(){
const poison_16bit = (() => {
  // 毒の小瓶　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", I: "#ffdf9e", n: "#bcf4ff",
    f: "#49266a", g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff"
  };

  const flask = { x: -2, y: -2, rows: [
    "..................KKKKKKKKKKKKKKK..................",
    ".................KKKKKKKKKKKKKKKKK.................",
    "................KKKJJJJJJJJJJJJJKKK................",
    "...............KKKJIIIIIIIIIIIIIJKKK...............",
    "...............KKHOOOOOOOOOOOOOOJHKK...............",
    "...............KKHOOOOOOOOOOOTTOJHKK...............",
    "...............KKHOOOOOOOOOOOTTOJHKK...............",
    "...............KKHOOHHHOOOOOOTTOJHKK...............",
    ".............KKKKHOOHHHOOOOOOTTOJHKKKK.............",
    "............KKKKKHOOOOOOOOOOOTTOJHKKKKK............",
    "...........KKKSSSSSSSSSSSSSSSSSSSSSSSKKK...........",
    "..........KKKSWWWWWWWWWCCCCCCCCCCCCCCSKKK..........",
    "..........KKBAAAAAAAAAAAAAAAAAAAAAAAASBKK..........",
    "..........KKBAAAAAAAAAAAAAAAAAAAAAAAASBKK..........",
    "..........KKBSAAAAAAAAAAAAAAAAAAAAAASSBKK..........",
    "..........KKKBSSSSSSSSSSSSSSSSSSSSSSSBKKK..........",
    "...........KKKBBBBBBBBBBBBBBBBBBBBBBBKKK...........",
    "............KKKSCCCnnnnnnnnnnCCCCCCSKKK............",
    ".............KKSCCCnnnnnnnnnnCCCCCCSKK.............",
    ".............KKSCCCnnnnnnnnnnCCCCCCSKKK............",
    "............KKKSCCCnnnnnnnnnnCCCCCCSSKKK...........",
    "...........KKKSSCCCnnnnnnnnnnCCCCCCSSSKKK..........",
    "..........KKKSWWCCCnnnCCCCCCCCCCCCCCSSSKKKK........",
    "........KKKKSWWWCCCCCCCCCCCCCCCCCCCWCCSSKKKK.......",
    ".......KKKKWWWWCCCCCCCCCCCCCCCCCCCCCWWCSSSKKK......",
    "......KKKSWWWCCCCCCCCCCCCCCCCCCCCCCCCCWCCSSKKK.....",
    ".....KKKSWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCWCCSSKKK....",
    "....KKKSWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWCCSSKKK...",
    "...KKKSWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWCCSSKK...",
    "...KKSSWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSKKK..",
    "..KKKSWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSKK..",
    "..KKSSWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSKK..",
    "..KKSCWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSKK..",
    "..KKSWACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCACSKKK.",
    ".KKKSWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSKK.",
    ".KKSCWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSKK.",
    ".KKSCACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCACSKK.",
    "KKKSCACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCACSKKK",
    "KKSSCACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCACSSKK",
    "KKSSCAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAACSSKK",
    "KKSSSAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAASSSKK",
    "KKKSSCACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCACSSSKK",
    ".KKSSCAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAACSSKKK",
    ".KKSSSAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAASSSKK.",
    ".KKKSSCAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAACSSKKK.",
    "..KKSSSCAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAACSSSKK..",
    "..KKKSSCAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCAAAACSSSKK..",
    "...KKSSSCAAAACCCCCCCCCCCCCCCCCCCCCCCCCAAAACSSSKKK..",
    "...KKSSSSCAAAAACCCCCCCCCCCCCCCCCCCCCAAAAACSSSSKK...",
    "...KKKSSSSCCAAAAAACCCCCCCCCCCCCCCAAAAAACCSSSSKKK...",
    "....KKSSSSSSCAAAAAAAAACCCCCCCAAAAAAAAACSSSSSSKK....",
    "....KKKSSSSSSCCAAAAAAAAAAAAAAAAAAAAACCSSSSSSKKK....",
    ".....KKKKSSSSSSCCCAAAAAAAAAAAAAAACCCSSSSSSKKKK.....",
    "......KKKKSSSSSSSSCCCCAAAAAAACCCCSSSSSSSSKKKK......",
    "........KKKSSSSSSSSSSSCCCCCCCSSSSSSSSSSSKKK........",
    ".........KKKKSSSSSSSSSSSSSSSSSSSSSSSSSKKKK.........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKK............"
  ] };

  const brew = { x: 3, y: 24, rows: [
    ".................ggggggg.................",
    "........KKKKgghhhhhhhhhhhggggKKKK........",
    "......KKhhhhiiiiiiiiihhhhhhhhhhgKKK......",
    ".....hiiiiiiiiiiiiiiiiiiiiihhhhhhhKK.....",
    "...hiiiiiiiiiiiiiiiiiiiiiiiiihhhhhhhK....",
    "..hiiiiiiiiiiiiiiiiiiiiiiiiiiihhhhhhhKK..",
    ".hhhiiiiiiiiiiiiiiiiiiiiiiiiihhhhhhhhhKK.",
    ".KhhhhiiiiiiiiiiiiiiiiiiiiihhhhhhhhhhgfK.",
    ".KghhhhhhhhhiiiiiiiiihhhhhhhhhhhhhhhgggK.",
    ".fggghhhhhhhhhhhhhhhhhhhhhhhhhhhhhgggggf.",
    ".fgggggghhhhhhhhhhhhhhhhhhhhhhhggggggggf.",
    "fggggggggggggghhhhhhhhhhhgggggggggggggggf",
    "fgggggggggggggggggggggggggggggggggggggggf",
    "fgggggggggggggggggggggggggggggggggggggggf",
    "ffgggggggggggggggggggggggggggggggggggggff",
    "ffgggggggggggggggggggggggggggggggggggggff",
    ".fgggggggggggggggggggggggggggggggggggggf.",
    ".ffgggggggggggggggggggggggggggggggggggff.",
    ".Kffgggggggggggggggggggggggggggggggggff..",
    "..fffgggggggggggggggggggggggggggggggfff..",
    "...fffgggggggggggggggggggggggggggggfff...",
    "....fffgggggggggggggggggggggggggggfff....",
    "....KKfffgggggggggggggggggggggggfffK.....",
    ".....KKfffffgggggggggggggggggfffffKK.....",
    "......KKKffffffffgggggggffffffffKKK......",
    ".......KKKKKfffffffffffffffffKKKKK.......",
    ".................fffffff................."
  ] };

  const skull = { x: 12, y: 25, rows: [
    "........KKKKKK.........",
    "......KKCCCCCCKKK......",
    "....KKCCCCCCCCCCCK.....",
    "...KCCWWWWWCCCCCCCK....",
    "..KCWWWWWWWWWCCCCCCK...",
    "..KCWWWWWWWWWCCCCCCCK..",
    ".KCWWWWWWWWWWWCCCCCCCK.",
    ".KCCWWKKKWWWWCKKKCCCCK.",
    ".KCCWKKKKKWWWKKKKKCCCK.",
    "KACCKKKKKKKCKKKKKKKCCAK",
    "KACCKKKKKKKCKKKKKKKCCAK",
    "KACCKKKKKKKCKKKKKKKCCAK",
    ".KCCCKKKKKCCCKKKKKCCCK.",
    ".KACCCKKKCCBCCKKKCCCAK.",
    ".KAACCCCCCBBBCCCCCCAAK.",
    "..KAACCCCBBBBBCCCCAAK..",
    "...KAACCCCCCCCCCCAAK...",
    "...KAAAAACCCCCAAAAAK...",
    "...KAAAAAAAAAAAAAAAK...",
    "...KAAAAKKAAAKKAAAAK...",
    "...KAAAAKKAAAKKAAAAK...",
    "....KAAAKKAAAKKAAAK....",
    ".....KKKKKKKKKKKKK....."
  ] };

  const glint = { x: 5, y: 25, rows: [
    "....WW...............................",
    "...WWW...............................",
    "...WW................................",
    "..WWW................................",
    ".WWW.................................",
    ".WW..................................",
    "WWW..................................",
    "WW...................................",
    ".....................................",
    ".....................................",
    "WW...................................",
    "WW...................................",
    "WW...................................",
    "WW...................................",
    ".....................................",
    "...................................CC",
    "..................................CCC",
    "..................................CC.",
    ".................................CCC.",
    "................................CCC..",
    "................................CC...",
    "...............................CCC...",
    "...............................CC...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 10, 1, 1);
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
    const t = frame % 36;
    paint(flask);
    brew.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const dy = Math.round(Math.max(0, 1 - j / 10) * Math.sin((t + i) * Math.PI / 9));
        dot(brew.x + i, brew.y + j + dy, row[i]);
      }
    });
    for (const [x, delay] of [[11, 0], [36, 8], [34, 14]]) {
      const age = (t + delay) % 18;
      if (age < 15) disk(x, 41 - age, age > 10 ? 1 : 2, "i");
      else if (age < 17) shine(x, 26, 1);
    }
    paint(skull);
    paint(glint);
    return canvas;
  };
})();
return poison_16bit;
},
function(){
const basketball_16bit = (() => {
  // 弾むバスケットボール　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", o: "#ff6b22"
  };

  const ball = { x: -2, y: -2, rows: [
    ".....................KKKKKKKKKKK.....................",
    ".................KKKKKKKKKKKKKKKKKK..................",
    "..............KKKKKKKKJJJJJJJJJKKKKKKK...............",
    "............KKKKKKoooooooooooooJJJKKKKKK.............",
    "...........KKKKoooooooooooooooooooJJJKKKK............",
    "..........KKKoooooooooooooooooooooooJJJKKKK..........",
    "........KKKKoooooTTTTTTToooooooooooooJJJKKKK.........",
    ".......KKKKoooTTTTTTTTTTTTToooooooooooJJJJKKK........",
    ".......KKooooTTTTTTTTTTTTTTTooooooooooooJJJKKK.......",
    "......KKKooTTTTTTTTTTTTTTTTTTTooooooooooJJJJKKK......",
    ".....KKKooTTTTTTTTTTTTTTTTTTTTTooooooooooJJJJKKK.....",
    "....KKKoooTTTTTYYYYYTTTTTTTTTTToooooooooooJJJHKK.....",
    "....KKoooTTTTTIYYYYYTTTTTTTTTTTToooooooooooJJJKKK....",
    "...KKKoooTTTTIIIGGGGGGGTTTTTTTTToooooooooooJJJJKKK...",
    "...KKooooTTTTIIGGGGGGGGTTTTTTTTTooooooooooooJJJHKK...",
    "..KKKoooTTTTIIIGGGGGGGGTTTTTTTTTToooooooooooJJJJKKK..",
    "..KKHooooTTIIIGGGGGGGGGTTTTTTTTTooooooooooooJJJJHKK..",
    "..KKoooooTIIITGGGGGGGGGTTTTTTTTToooooooooooooJJJJKK..",
    ".KKKoooooTIITTTTTTTTTTTTTTTTTTTToooooooooooooJJJJKKK.",
    ".KKHoooooIIITTTTTTTTTTTTTTTTTTTooooooooooooooJJJJHKK.",
    ".KKJoooooIITTTTTTTTTTTTTTTTTTTTooooooooooooooJJJJJKK.",
    ".KKJoooooooTTTTTTTTTTTTTTTTTTToooooooooooooooJJJJJKK.",
    "KKKJoooooooooTTTTTTTTTTTTTTToooooooooooooooooJJJJJKKK",
    "KKHJooooooooooTTTTTTTTTTTTTooooooooooooooooooJJJJJHKK",
    "KKHJoooooooooooooTTTTTTToooooooooooooooooooooJJJJJHKK",
    "KKHJoooooooooooooooooooooooooooooooooooooooooJJJJJHKK",
    "KKHJJoooooooooooooooooooooooooooooooooooooooJJJJJJHKK",
    "KKHJJoooooooooooooooooooooooooooooooooooooooJJJJJJHKK",
    "KKHJJoooooooooooooooooooooooooooooooooooooooJJJJJJHKK",
    "KKHJJJoooooooooooooooooooooooooooooooooooooJJJJJJJHKK",
    "KKKJJJoooooooooooooooooooooooooooooooooooooJOJJJJJKKK",
    ".KKHJJJoooooooooooooooooooooooooooooooooooJOOJJJJHKK.",
    ".KKHJJJJoooooooooooooooooooooooooooooooooJOOOJJJJHKK.",
    ".KKHJJJJJoooooooooooooooooooooooooooooooJOOOOJJJJHKK.",
    ".KKKHJJJJoooooooooooooooooooooooooooooooOOOOOOJJHKKK.",
    "..KKHJJJJJJoooooooooooooooooooooooooooJJOOOOOOJJHKK..",
    "..KKHHJJJJJJoooooooooooooooooooooooooJJOOOOOOOJHHKK..",
    "..KKKHJJJJJJJoooooooooooooooooooooooJJOOOOOOOOJHKKK..",
    "...KKHHJJJJJOOJoooooooooooooooooooJJJOOOOOOOOJHHKK...",
    "...KKKHHJJJJJOOOJJoooooooooooooJJJJJOOOOOOOOJHHKKK...",
    "....KKKHJJJJJJOOOOOJJJJJJJJJOOOOOOOOOOOOOOOJJHKKK....",
    ".....KKHHJJJJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHHKK.....",
    ".....KKKHHJJJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOJHHKKK.....",
    "......KKKHHJJJJJOOOOOOOOOOOOOOOOOOOOOOOOOJHHKKK......",
    ".......KKKHHHJJJJOOOOOOOOOOOOOOOOOOOOOOOHHHKKK.......",
    "........KKKHHHJJJJJOOOOOOOOOOOOOOOOOOOJHHHKKK........",
    ".........KKKKHHHJJJJJOOOOOOOOOOOOOOJJHHHKKKK.........",
    "..........KKKKHHHHHJJJJJOOOOOOOOJJHHHHHKKKK..........",
    "............KKKKHHHHHHJJJJOOOJJHHHHHHKKKK............",
    ".............KKKKKKHHHHHHHHHHHHHHHKKKKKK.............",
    "...............KKKKKKKKHHHHHHHKKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKK..................",
    "......................KKKKKKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 17, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    const age = t % 16;
    const squash = [4,2,0,0,0,0,0,0,0,0,0,0,0,0,0,2][age];
    const dy = -Math.round(age * (16 - age) / 9);
    const angle = t * Math.PI / 16;
    const c = Math.cos(angle), s = Math.sin(angle);
    const width = 53 + squash, height = 53 - squash;
    for (let y = 0; y < height; y++) {
      const v = y * 52 / (height - 1);
      const row = ball.rows[Math.round(v)];
      for (let x = 0; x < width; x++) {
        const u = x * 52 / (width - 1);
        let color = row[Math.round(u)];
        const a = (u - 26) * c + (v - 26) * s;
        const b = (v - 26) * c - (u - 26) * s;
        if (color !== "." && color !== "K" &&
            (Math.abs(a) < 1.1 || Math.abs(b) < 1.1 || Math.abs(Math.abs(a) - 11 - b * b / 24) < 1.25)) color = "j";
        dot(x - 2 - squash / 2, y - 2 + dy + squash, color);
      }
    }
    return canvas;
  };
})();
return basketball_16bit;
},
function(){
const battery_16bit = (() => {
  // 充電中の電池　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", a: "#202e63"
  };

  const caseMetal = { x: -2, y: -2, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "....KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK.........",
    "...KKKSWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCSKKK........",
    "..KKKSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSKKK.......",
    ".KKKSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSKKK......",
    "KKKSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSKKK.....",
    "KKBAAAAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAAASBKK.....",
    "KKBAAAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAASBKK.....",
    "KKBAAAKKKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKKKAASBKK.....",
    "KKBAAAKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKAASBKKKK...",
    "KKBAAAKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKAASBKKKKK..",
    "KKBAAAKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKAASBSSSKKK.",
    "KKBAAAKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKAASBCCCSKKK",
    "KKBAAAKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKAASBAAASBKK",
    "KKBAAAKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKAASBAAASBKK",
    "KKBAAAKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKAASBAAASBKK",
    "KKBAAAKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKAASBAAASBKK",
    "KKBAAAKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKAASBAAASBKK",
    "KKBAAAKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKAASBAAASBKK",
    "KKBAAAKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKAASBAAASBKK",
    "KKBAAAKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKAASBAAASBKK",
    "KKBAAAKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKAASBAAASBKK",
    "KKBAAAKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKAASBAAASBKK",
    "KKBAAAKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKAASBAASSBKK",
    "KKBAAAKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKAASBSSSBKKK",
    "KKBAAAKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKAASBBBBKKK.",
    "KKBAAAKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKAASBKKKKK..",
    "KKBAAAKKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKKAASBKKKK...",
    "KKBAAAKKKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKKKAASBKK.....",
    "KKBAAAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAASBKK.....",
    "KKBSAAAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAASSBKK.....",
    "KKKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKKK.....",
    ".KKKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKKK......",
    "..KKKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKKK.......",
    "...KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK........",
    "....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.........",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........."
  ] };

  const cell = { x: 6, y: 7, rows: [
    ".VNNNNV.",
    "VLLLLLLV",
    "VUUUUUNV",
    "VLYYLLNV",
    "VLYYLLNV",
    "VLYYLLNV",
    "VLLLLLNV",
    "VLLLLLNV",
    "VUUUUUNV",
    "VUUUUUNV",
    "VUUUUUNV",
    "VUUUUUNV",
    "VUUUUUNV",
    "VUUUUUNV",
    "VUUUUUNV",
    "VUUUUUNV",
    "VUUUUUNV",
    "VUUUUUNV",
    "VNUUUNNV",
    "VVNNNNVV",
    ".VVVVVV."
  ] };

  const bolt = { x: 12, y: -6, rows: [
    "................KKKKKKKK.....",
    "...............KKKKKKKKKK....",
    "..............KKKHHHHHHKK....",
    "..............KKHHGGGOHKK....",
    ".............KKKHGYGGOKKK....",
    "............KKKHHYYGOHKK.....",
    "............KKHHGYGGOHKK.....",
    "...........KKKHGYYGOOKKK.....",
    "..........KKKHOGYYGOHKK......",
    "..........KKHHGYWWGOKKK......",
    ".........KKKHGYWWWOHKK.......",
    "........KKKHOGYWWGOHKK.......",
    "........KKHHGYWWWOOKKK.......",
    ".......KKKHOGYWWGOHKK........",
    ".......KKHOGYWWWOOHKK........",
    "......KKKOGYWWWGOOKKK........",
    ".....KKKHOGYWWYGOHKKKKKKKKKK.",
    ".....KKHOGYWWWGOOKKKKKKKKKKKK",
    "....KKKOGYYWWYGOHHHHHHHHHHHKK",
    "...KKKHOGYYYYYOOOOOOOOOOOOKKK",
    "...KKHOGYYYYYGGGGGGGGGGGOHKK.",
    "..KKKOGGYYYYYGGGGGGGGGGOOKKK.",
    ".KKKOOGYYYGGGGGGGGGGGGGOKKK..",
    ".KKHOGGGGGGGGGGGGGGGGGOHKK...",
    "KKKOOOOOOOOOOOGGGGGGGOHKKK...",
    "KKHHHHHHHHHHHGGGGGGGOOKKK....",
    "KKKKKKKKKKKKHGGGGGGGOKKK.....",
    ".KKKKKKKKKKKOGGGGGGOHKK......",
    ".........KKHOGGGGGOHKKK......",
    ".........KKHGGGGGGOKKK.......",
    ".........KKHGGGGGOHKK........",
    ".........KKOGGGGOHKKK........",
    "........KKKOGGGOOKKK.........",
    "........KKHGGGGOHKK..........",
    "........KKHGGGOHKKK..........",
    "........KKOGGOHKKK...........",
    ".......KKKOGOOHKK............",
    ".......KKHGGOHKKK............",
    ".......KKHGOHKKK.............",
    ".......KKOOHKKK..............",
    ".......KKOOHKK...............",
    "......KKKOHKKK...............",
    "......KKHHKKK................",
    "......KKHHKK.................",
    "......KKHKKK.................",
    "......KKKKK..................",
    ".......KKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 20, 1, 1);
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
    const t = frame % 48;
    paint(caseMetal);
    const charge = (t + 24) % 48;
    const count = Math.min(5, 1 + Math.floor(charge / 7));
    for (let i = 0; i < count; i++) paint(cell, i * 8);
    paint(bolt, 0, charge >= 29 && charge < 34 ? -1 : 0);
    if (charge >= 28 && charge <= 34) shine(32, 0, 3 - Math.abs(charge - 31));
    return canvas;
  };
})();
return battery_16bit;
}
]);
