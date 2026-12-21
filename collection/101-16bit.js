window.pixelBatch("101-16bit",[
function(){
const pirate_16bit = (() => {
  // 隻眼の海賊船長　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce",
    Z: "#10959a", a: "#202e63", s: "#f39964", t: "#ffdab3"
  };

  const coat = { x: 1, y: 23, rows: [
    ".................KKKKK.......................",
    "..............KKKKKKKKKK.....................",
    "...........KKKKKKKMMMKKKKKKKKK...............",
    "........KKKKKKKMMMMMMMMKKKKKKKK..............",
    "...KKKKKKKKKMMFFFFFFFFFFFFFFFKK..............",
    "..KKKKKKKMMMMMFFFFFFFFFFFFFFFKKK.............",
    ".KKKEEEEEEEMMEEFFFFFFFFFFFFFMKKKKKKK.........",
    "KKKEPPPPPPPEEEEFFFFFFFFFFFFFEEEKKKKKKKKKKK...",
    "KKMRRRRRRRREMGEFFFFFFFFFFFFFEGRRRRRKKKKKKKK..",
    "KKMRRRRRRRREMGEEFFFFFFFFFFFEEGRRRRRGGRRRRKK..",
    "KKMRRRRRRRREMGGEFFFFFFFFFFFEGGRRRRRGGRRRRKKK.",
    "KKMRRRRRRRREMGGEEFFFFFFFFFEEGGRRRRRGGRRRRRKK.",
    "KKMRRRRRRRREMGGEEFFFFFFFFFEEGRRRRRRGGRRRRRKK.",
    "KKMRRRRRRRREMGGGEFFFFFFFFFEGGRRRRRRGGRRRRRKK.",
    "KKMERRRRRREEMEGGEEFFFFFFFEEGGRRRRRRGGRRRRRKKK",
    "KKKMEOOOOOEMjjjjjjjGGGGGGjjjjRRRRRRGGRRRRRRKK",
    ".KKKOTTTTOOjjjjjjjjGHHHHGjjjjjjjEEMMRRRRRRRKK",
    "..KKHOOOOOHjjjjjjjjGHHHHGjjjjjjjEEMMMKKKKKKKK",
    ".KKKMHssssEjjjjjjjjGGGGGGjjjjjjjEEMMMKKKKKKK.",
    ".KKMMstttssEEEEGGGMMMMMEEGGGEEEEEEMMMKK......",
    ".KKMHstttssHEEEEGGMMMMMMEGGEEEEEEEMMMKKK.....",
    ".KKMMHssssHEEEEEGGMMMMMMMGGEEEEEEEMMMMKK.....",
    "KKKMMMHHHHEEEEEEOHMMMMMKHOOOOOOEEEMMMMKK.....",
    "KKMMMMMMjJJJJJJJJHjKKKKjJJJJJJJJJHjKMMKK.....",
    "KKMMMMMMjJJJJJJJJHjKKKKjJJJJJJJJJHjKKKKK.....",
    "KKKKKMMMjJJJJJJJJHjKKKKjJJJJJJJJJHjKKKK......",
    ".KKKKKKKjJJJJJJJJHjKKKKjJJJJJJJJJHjKK........",
    "....KKKKjJJJJJJJJHjKKKKjJJJJJJJJJHjKK........",
    "......KKjHJJJJJJHHjKKKKjHJJJJJJJHHjKK........",
    "......KKKjHHHHHHHjKKKKKKjHHHHHHHHjKKK........",
    ".......KKKjjjjjjjKKK..KKKjjjjjjjjKKK.........",
    "........KKKKKKKKKKK....KKKKKKKKKKKK..........",
    ".........KKKKKKKKK......KKKKKKKKKK..........."
  ] };

  const captain = { x: -2, y: 0, rows: [
    "........................KKKKK...................",
    "....................KKKKKKKKKKK.................",
    ".................KKKKKKKKOOOKKKKK...............",
    "................KKKKKOOOOOaaOOKKKKK.............",
    "...............KKKOOOOaaaaBBaOOOKKKK............",
    "..............KKKOOaaaBBBBBaaaOOOOKKK...........",
    "..............KKOOaaBBBBBGGGaaaaOOOKKK.....KKKK.",
    ".............KKKOOaBBBBBYYYGGaaaaOOOKKK..KKKKKKK",
    ".KKKK......KKKKOOaBBBBBYWWYYGGaaaaOOOKKKKKKKOOKK",
    "KKKKKKKK..KKKKOOaBBBBBHGYYYGGGHaaaaOOKKKKKOOOOKK",
    "KKOOKKKKKKKKJOOOaBBBBaHGGGGGGGHaaaaaOOKKOOOaOKKK",
    "KKKOOOOKKKKJJOOaBBBBBaHHGGGGGHHaaaaaOOOOOaaOOKK.",
    ".KKOaaOOOOJJOOaBBBBBBaaHHGGGHHaaaaaaaOOOaaaOKKK.",
    ".KKKOYaaOOOOOaBBBBBBaaaaHHHHHaaaaaaaaOaaaaOOKK..",
    "..KKOOYaaaaOOaaaaBBBaaaaaHHHaaaaaaaaaaaaaOOKKK..",
    "..KKKOOYYaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaOOKK...",
    "...KKOOOOYaaaaaaaaaaaaaaaGGGGGGGGGGGGGGaOOKKK...",
    "...KKKOOOOYGGGGGGGGGGGGGGOOOOOOOOOOOOOOOOOKK....",
    "....KKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKK....",
    "....KKjJJJOOOOOOOOOOOOOOOOOJttttttKKKJJtjKK.....",
    "....KKjJJJJJJJJJJJJKKDDDDKKKKttttKKWWKJJjKK.....",
    "....KKjJJJJJJJJJJJKKKDDDDKKKKKKttKKWWKttjKK.....",
    "....KKjJJJJJGGGJJJKKKKKKKKKKKKKKKKKKKKttjKK.....",
    "....KKKjJJJGGGGGJJKKKKKKKKKKKtKKKKZZZKttKKK.....",
    ".....KKjJJJGGJGGJJtKKKKKKKKKttttKKKKKttsKK......",
    ".....KKKJJGGJJJGGsttKKKKKKKtttttttPPPPPKKK......",
    "......KKJjGGJJJGGsstttKKKtttttttttPPPPPKK.......",
    "......KKKjGGHHJGGssttttttttttttttHttttKKK.......",
    ".......KKKjGGHGGHHsstttttttHHttHHttttKKK........",
    "........KKKGGGGGHHHssstttttttHHttttsKKK.........",
    ".........KKKGGGjHHHHssstttttttttttsKKK..........",
    "..........KKKKjjjjjHHHsssstttttssKKKK...........",
    "...........KKKKKjjjjjjjjjsssssjKKKKK............",
    ".............KKKKKKKjjjjjjjKKKKKKK..............",
    "...............KKKKKKKKKKKKKKKKK................",
    "...................KKKKKKKKK...................."
  ] };

  const feather = { x: 0, y: -1, rows: [
    "..KKKK.............",
    ".KMMMMKKKKK........",
    ".KRRMMMMMMMK.......",
    ".KMRPPPRMMMMK......",
    "KMMRPPPPPRRMMK.....",
    "KMMMRRPPPPPMMMK....",
    ".KMMMRRRPPPMMMMK...",
    ".KMMMRRRERRRRMKK...",
    "..KMMMRRRERRRRRMKK.",
    "...KMMRRRRERRRRMMMK",
    "....KMMRRRREERRRMMK",
    "....KMMMMRRRRERRMK.",
    ".....KMMMMMMMRERMK.",
    "......KKKMMMMMMEK..",
    ".........KKKKMMMK..",
    ".............KKK..."
  ] };

  const hook = { x: 38, y: 15, rows: [
    ".......KKKKK......",
    ".....KKKKKKKKK....",
    "...KKKKKGGGKKKKK..",
    "..KKKKGGYYGGGKKKK.",
    "..KKOGGYYYGGGGOKK.",
    ".KKKGGYYYOOGGGGKKK",
    ".KKOGYYYKKKOGGGOKK",
    "KKKGYYYKKKKKGGGGKK",
    "KKOGYYOKK.KKKKKKKK",
    "KKOGGGKKK..KKKKKK.",
    "KKOGGGKKK.........",
    "KKOGGGGKK.........",
    "KKOOGGGKKKKKKKKKK.",
    "KKKOGGGGKKKKKKKKKK",
    ".KKOOGGGGGGGGGOOKK",
    ".KKKOOGGGGGGGOOKKK",
    "..KKOOOOOOOOOOOKK.",
    ".KKKKKOOOOOOOKKKK.",
    "KKKKJJJJJJJJKKKK..",
    "KKGGGGGGGGGGGKKK..",
    "KKGGGGGGGGGGGjKK..",
    "KKjOOOOOOOOOJjKK..",
    "KKjOOOOOOOOOJjKK..",
    "KKjJOOOOOOOJJjKK..",
    "KKKjJJJJJJJJjKKK..",
    ".KKKjjjjjjjjKKK...",
    "..KKKKKKKKKKKK....",
    "...KKKKKKKKKK....."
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
    const lift = Math.max(0, Math.sin(t * Math.PI / 18));
    paint(coat);
    paint(captain);
    tilt(feather, 15, 12, 0.15 * Math.sin(t * Math.PI / 9));
    paint(hook, 0, -Math.round(5 * lift));
    return canvas;
  };
})();
return pirate_16bit;
},
function(){
const slimeking_16bit = (() => {
  // 王冠スライム　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55"
  };

  const jelly = { x: -1, y: 11, rows: [
    ".........................KKK........................",
    "........................KKKKKK......................",
    ".......................KKKVKKKKK....................",
    "......................KKKVVVVKKKKK..................",
    ".....................KKKVVVVVVVKKKKK................",
    "..................KKKKKVVVVVVVVVVKKKKK..............",
    "................KKKKKKVVUUUUUUUVVVVKKKK.............",
    "...............KKKKLLLLLLLLLLLLLUUVVVKKK............",
    "..............KKKLLLLLLLLLLLLLLLLLUUVVKK............",
    ".............KKKLLLLLLLLLLLLLLLLLLLUUUKKK...........",
    "............KKKLLLLLLLLLLLLLLLLLLLLLUUUKKK..........",
    "...........KKKLLLLLLLLLLLLLLLLLLLLLLLUUUKKK.........",
    "...........KKLLLLLLLLLLLLLLLLLLLLLLLLLUUUKKK........",
    "..........KKKLLLLLLLLLLLLLLLLLLLLLLLLLUUUUKK........",
    ".........KKKLLLLLLLLLLLLLLLULLLLLLLLLLLUUUKKK.......",
    "........KKKKLLLLLLLLLLLLLLLLLLLUUULLLLLUUUNKK.......",
    ".......KKKVVLLLLLWWWWWLLLLLLLLLLLUULLLLUUUUKKK......",
    "......KKKVVVLLLLLWWWWWLLLLLLLLLLLLUULLLUUUUVKK......",
    "......KKVVVNLLLLLWWWWWLLLLLLLLLLLLLUULLUUUUNKKK.....",
    ".....KKKVNUNLLLLYYYYLLLLLLLLLLLLLLLLUULUUUUNVKKK....",
    "....KKKVUUUNLLLLYYYYLLLLLLLLLLLLLLLLUUKKUUUNVVKKK...",
    "...KKKNUULLNLLLYYYYLLLLKKKLLLLLLLLLLLKWWKUUNNVVKK...",
    "..KKKNUULLLULLYYYYYLLLKKWWKLLLLLLLLLLKWWKUUNNNVKKK..",
    "..KKNUUULLLULLYYYYLLLLKKWWKLLLLLLLLLLKKKKUNNNNNVKK..",
    ".KKKUUUULLLUUYYYYLLLLLKKKKKLLLLLLLLLUKKKKUUNNNNVKK..",
    ".KKNUUUUULLUUYYYYLLLLLKKKKKLLLLLLLLLUKVVKUUUNNNNKK..",
    "KKKNUUUUUUUUUYYYLLLLLLKVVVKLLLLLLLLUUUKKUUUUNNNNKKK.",
    "KKVNUUUUUUUUUUULLLLLLLLKKKLLLWWWKKWWWUUPPPPPNNNNVKK.",
    "KKVNUUUUUUUUUUUULLPPPPPPLLLLLWWWKKWWWUUPPPPPNNNNVKK.",
    "KKVNNUUUUUUUUUUUUUPPPPPPLLLLKKWKKKKWKUUUUUUUNNNNVKK.",
    "KKKVNNUUYYYUUUUUUUUUUULLLLLUKKWRRRRWKUUUUUUUUNNVVKKK",
    ".KKVNNNUYYYUUUUUUUUUUUUUUUUUUKRRRRRKUUUUUUUUUNNVVVKK",
    ".KKVVNNNYYYUUUUUUUUUUUUUUUUUUURRRRRUUUUUUUUUUNVVVVKK",
    "KKKVVVNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVVVVKK",
    "KKVVVVVVNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVVVKKK",
    "KKVVVVVVVNNNNNUUUUUUUUUUUUUUUUNUUUUUUUUUUUUUUVVVVKK.",
    "KKVVVVVVVVVVNNNNUUUUUUUUUNNNNNNNNUUUUUUUUUUVVVVVVKK.",
    "KKKVVVVVVVVVVVVNNNUUUNNNNNNNNNNNNNNUUUUVVVVVVVVVKKK.",
    ".KKKKVVVVVVVVVVVVVVVNNNNNNNNNNNVVVVVVVVVVVVVVVVVKK..",
    "..KKKKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKKK..",
    "....KKKKKVVVVVVVVVVVVVVVVVVVVVKKKKKVVVVVKKKKKKKKK...",
    "......KKKKKKKKKVVVVVVVVKKKKKKKKKKKKKKKKKKKKKKK......",
    "........KKKKKKKKKKKKKKKKKKKKKKK...KKKKKKK...........",
    "..............KKKKKKKKKK............................"
  ] };

  const crown = { x: 8, y: -2, rows: [
    "...............KKKKK................",
    "..............KKKKKKK...............",
    ".............KKKOOOKK...............",
    ".............KKYYYGKKK.......KKKKK..",
    "..KKKKK......KKHGGGHKK......KKKKKKK.",
    ".KKKKKKK.....KKKGGGKKK.....KKKOOOKK.",
    "KKKOOOKK.....KKKHHHKKK.....KKYYYGKKK",
    "KKYYYGKKK....KKHHGGHKKK....KKHGGGHKK",
    "KKHGGGHKK...KKKHGGGHHKK...KKKKGGGKKK",
    "KKKGGGHKKKK.KKHHGYYGHKKK.KKKHHGHKKK.",
    ".KKKHGHHKKKKKKHGGYYGGHKKKKKHHGGKKK..",
    "..KKHGGGHHKKKHHGYYYGGHHKKKHHGGHKK...",
    "..KKKGGYYHHHKHGGYYGGGGHKHHGGGGHKK...",
    "...KKHGYYGGHHHGYYMGGGGGHHGGGGGHKK...",
    "...KKHGYYYGGGGGYMRMGGGGHGGGGGGHKK...",
    "...KKHGGYYGGGGYMPPRMGGGGGGGGGHKKK...",
    "...KKHGGYYGGGGMRPPRRMGGGGGGGGHKK....",
    "...KKHGGYYYGGMRRRRRRRMGGGGGGGHKK....",
    "...KKHHOOOOOOOMRRRRRMOOOOOOOHHKK....",
    "...KKHYYYYYYYYYMRRRMYYYYYYYYYHKK....",
    "...KKHGGGGGGGGGMMRMMGGGGGGGGOHKK....",
    "...KKHOGGGGGGGGGMMMGGGGGGGGOOHKK....",
    "...KKHHOOOOOOOOOOMOOOOOOOOOOHHKK....",
    "...KKKHHHHHHHHHHHHHHHHHHHHHHHKKK....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 17, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const dy = [0,0,1,2,2,0,-3,-5,-6,-6,-5,-3,0,3,4,3,1][t] || 0;
    const squash = Math.max(0, dy);
    const w = jelly.rows[0].length + squash * 2;
    const h = jelly.rows.length - squash;
    for (let j = 0; j < h; j++) {
      const row = jelly.rows[Math.floor(j * jelly.rows.length / h)];
      for (let i = 0; i < w; i++) {
        dot(jelly.x + i - squash, jelly.y + j + dy, row[Math.floor(i * row.length / w)]);
      }
    }
    const crownY = [0,0,1,1,2,0,-2,-4,-6,-7,-7,-6,-4,-1,2,4,3,0][t] || 0;
    paint(crown, 0, crownY);
    return canvas;
  };
})();
return slimeking_16bit;
},
function(){
const panda_16bit = (() => {
  // 笹を食べるパンダ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55"
  };

  const panda = { x: -2, y: -2, rows: [
    ".................................KKKKKKK......",
    "......KKKKKKK..................KKKKKKKKKKK....",
    "....KKKKKKKKKKK...............KKKKDDDDDKKKK...",
    "...KKKKDDDDDKKKK.............KKKDBBBBBDDDKKK..",
    "..KKKDBBBBBDDDKKK.KKKKKKKKKKKKKBBBBBBBBBDDKKK.",
    ".KKKBBBBBBBBBDDKKKKKKKKKKKKKKKBBBBBBBBBBBDKKK.",
    ".KKBBBBBBBBBBBDKKKKCCCCCCCCCKKBBBBDDDBBBBDDKK.",
    "KKKBBBBBDDDBBBDWWWWWWWWWWWWWCCCBBDDDDDBBBBDKKK",
    "KKBBBBBDDDDDBWWWWWWWWWWWWWWWWWCCCCDDDDDBBBDKKK",
    "KKBBBBDDDDDWWWWWWWWWWWWWWWWWWWWWCCCCDDDDBBDKKK",
    "KKBBBDDDDWWWWWWWWWWWWWWWWWWWWWWWWWCCCDDDBDDKKK",
    "KKKBBDDDWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCDDBDKKKK",
    "KKKBBDDWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCBDDKKK.",
    ".KKKBBDWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCDKKKK.",
    ".KKKKDWWWWWWWWWWDDDWWWWWWWWWWWWWWWDDDCCCAKKKK.",
    ".KKKKKWWWWWWWWDDDDDDDWWWWWWWWWWWDDDDDDDCCKKK..",
    "..KKKWWWWWWWWDDDDDDDDDWWWWWWWWWDDDDKKKDDCAKK..",
    "...KKWWWWWWWDDDDDKKKDDDWWWWWWWWDDDKKWWWDCCKK..",
    "..KKKWWWWWWWDDDKKWWWKKDWWWWWWWWDDKKKWWWKCCKKK.",
    "..KKAWWWWWWWDDKKKWWWKKKWWWWWWWDDDKKKWWWKDCAKK.",
    "..KKAWWWWWWDDDKKKWWWKKKDWWWWWWDDKKKKKKKKKCAKK.",
    "..KKACWWWWWDDKKKKKKKKKKKWWWWWWDDKKKKKKKKKCAKK.",
    "..KKACWWWWWDDKKKKKKKKKKKWWWKKKWDKKKKKBBKKCAKK.",
    "..KKACCWWWWWDKKKKKKKBBKKWWKKKKKDDKKKKBBKCCAKK.",
    "..KKKACWWWWWDDKKKKKKBBKWWKKKKKKKDKKKKKKKCAKKK.",
    "...KKACCWWWWDDKKKKKKKKKWWWKKKKKWDDKKKPPPPAKK..",
    "...KKAACCWWWWDDKKKKKKKWWWWWKKKWWWWDKKPPPPAKK..",
    "...KKKACCCCPPPPPPKKKDWWWWWWKWWWWCCCCCCCCAKKK..",
    "....KKAACCCPPPPPPDDWWWWWWWKKWWCCCCCCCCCAAKK...",
    "....KKKAACCCCCCWWWWWWWWWKKWWKKCCCCCCCCAAKKK...",
    ".....KKKAACCCCCCCCCCCCCCCCCCCCKKCCCCCAAKKK....",
    "......KKKAACCCCCCCCCCCCCCCCCCCCCCCCCAAKKK.....",
    "......KKBBAAACCCCCCCCCCCCCCCCCCCCCAAAKKK......",
    ".....KKKBBBBAAAACCCCCCCCCCCCCCCAAAADDKKK......",
    ".....KKBBBBBBAAAAAACCCCCCCCCAAAAAADDDKKK......",
    ".....KKBBBBBBBBCAAAAAAAAAAAAAAAWWWDDDDKK......",
    "....KKKBBBBBBBCCWWWWAAAAAAAWWWWWWWWDDDKKK.....",
    "....KKKBBBBBBCCCWWWWWWWWWWWWWWWWWWWCDDKKK.....",
    "....KKKBBBBBBCCCWWWWWWWWWWWWWWWWWWWCDDKKK.....",
    "....KKKBBBBBCCCWWWWWWWWWWWWWWWWWWWWWCDKKK.....",
    "....KKKBBBBBCCCWWWWWWWWWWWWWWWWWWWWWCDKKK.....",
    "....KKKDBBBBCCCWWWWWWWWWWWWWWWWWWWWWCDKKK.....",
    "....KKKKBDDDDDCCWWWWWWWWWWWWWWDDDDDCCKKKK.....",
    "...KKKBBBBBBBBBDDWWWWWWWWWWBBBBBBBBBDDKKK.....",
    "..KKKBBBBBBBBBBBDDWWWWWWWWBBBBBBBBBBBDDKKK....",
    "..KKBBBBBBBBBBBBBDDWWWWWWBBBBBBBBBBBBBDDKK....",
    ".KKKBBBBBBBBBBBBBDDWWWWWWBBBBBBBBBBBBBDDKKK...",
    ".KKBBBBBBBBBBBBBBBDKWWWWBBBBBBBBBBBBBBBDKKK...",
    ".KKKBBBBBBBBBBBBBBDKWWWWKBBBBBBBBBBBBBBDKKK...",
    ".KKKBBBBBBBBBBBBBBDKCCCWKBBBBBBBBBBBBBBDKKK...",
    ".KKKKBBBBBBBBBBBBBKCCCCCCKBBBBBBBBBBBBBKKKK...",
    "..KKKKBBBBBBBBBBBKKKKKCCCKKBBBBBBBBBBBKKKK....",
    "..KKKKKKKDDDBBBKKKKKKKKKKKKKKKDDDBBBKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "......KKKKKKKKKKK..........KKKKKKKKKKK........",
    "........KKKKKKK..............KKKKKKK.........."
  ] };

  const bamboo = { x: 16, y: 5, rows: [
    "............................K............",
    "...........................KNK...........",
    "..........................KNNK...........",
    "..........................KNNLK..........",
    ".........................KNNLLK..........",
    "........................KNNLLLK..........",
    "........................KNNLLLK..........",
    ".......................KNNNLLLNK....KKKK.",
    ".......................KNNNLLLNKKKKKVVVVK",
    ".......................KNNNLLLNVVVVVVUUK.",
    "........................KNNLLNVVVVUUUUVK.",
    "........................KNNLLNVVVUUUUVK..",
    "........................KNNLNVVUUUUUVK...",
    "........................KNNLVVUUUUUVVK...",
    ".........................KNNVUUUVVVVK....",
    "........................KLUUUVVVVVKK.....",
    ".......................KLUNUUUUUUUKKK....",
    "......................KLUUUUUUUUUUUUUK...",
    "....................KKLUUUUVVUUUUUUUUUK..",
    "...................KNNUUUUVVVUUUUUUUUUK..",
    "..................KLNNNUUVVVVKUUUUUUUUUK.",
    ".................KLUUNNNVVVVK.KUUUUUUUUK.",
    "................KLUUUUNNNVVK...KKKKUUUUUK",
    "...............KLUUUUVVNNNK........KKKKK.",
    "..............KLUUUUVVVVNNK..............",
    ".............KLUUUUVVVVKKK...............",
    "............KLUUUUVVVVK..................",
    "...........KLUUUUVVVVK...................",
    "..........KLUUUUVVVVK....................",
    ".........KLUUUUVVVVK.....................",
    ".......KKLUUUUVVVVK......................",
    "......KLNNUUUVVVVK.......................",
    ".....KLUNNNUVVVVK........................",
    "....KLUUUNNNVVVK.........................",
    "...KLUUUUVNNNVK..........................",
    "..KLUUUUVVVNNNK..........................",
    ".KLUUUUVVVVKNNK..........................",
    "KLUUUUVVVVK.KK...........................",
    "KUUUUVVVVK...............................",
    "KUUUVVVVK................................",
    "KVVVVVVK.................................",
    "KVVVVVK..................................",
    ".KKKKK..................................."
  ] };

  const paw = { x: 8, y: 26, rows: [
    "............................KKK.....",
    "..........................KKDDDKK...",
    ".........................KBBBBBDDK..",
    "........................KBBBBBBBDKK.",
    ".......................KBBBBBBBBBDK.",
    ".......................KBBBBBBBBBDK.",
    ".......................KBBBBBBBBBDKK",
    "......KKKKKKK..........KBBBBBBBBBDKK",
    "....KKDDDDDDDKK........KBBBBBBBBBDKK",
    "..KKBBBBBBBBBDDK........KBBBBBBBDKK.",
    ".KBBBBBBBBBBBBBDK.......KKBBBBBDDKK.",
    ".KBBBBBBBBBBBBBDDK......KKKKDDDKKKK.",
    "KBBBBBBBBBBBBBBBDKK......KKKKKKKKK..",
    "KKBBBBBBBBBBBBBDDKK.......KKKKKKK...",
    "KKBBBBBBBBBBBBBDKKK.........KKK.....",
    ".KKKBBBBBBBBBDDKKK..................",
    "..KKKKDDDDDDDKKKK...................",
    "...KKKKKKKKKKKKK....................",
    "....KKKKKKKKKKK.....................",
    ".......KKKKK........................"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const bite = [0,0,0,1,2,3,4,5,5,5,4,3,5,5,4,3,5,5,4,3,2,1][t] || 0;
    paint(panda);
    tilt(bamboo, 25, 36, -0.014 * bite, -Math.round(bite / 2), -bite);
    paint(paw, -Math.round(bite / 2), -bite);
    return canvas;
  };
})();
return panda_16bit;
},
function(){
const trident_16bit = (() => {
  // 海王の三つ又槍　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff"
  };

  const spear = { x: -1, y: -2, rows: [
    "...................................................KKKK.",
    "................................................KKKKKKKK",
    "..............................KKKK...........KKKKKKKOOKK",
    "............................KKKKKKK.......KKKKKKKOOYYOKK",
    "...........................KKKKHHKK....KKKKKKKOOYYYYOKKK",
    "..........................KKKHHGHKK..KKKKKKOYYYYYYYOOKK.",
    "........................KKKKHHGGKKK.KKKKOYYYYYYYYYOOOKK.",
    ".......................KKKKHHGGHKK..KKOYYYYYYYYYYOOOKKK.",
    "......................KKKHHHGGGHKK..KKKOOOYYYYYYOOOOKK..",
    ".....................KKKHHHGGGGHKK...KKKKOOOYYYOOOOOKK..",
    "....................KKKHHHYYGGHKKK....KKKKOOYYOOOOOOKK..",
    "..................KKKKHHGYYYGGHKK......KKKOYYOOOOOOKKK..",
    ".................KKKKHHGYYYGGHHKK.....KKKOOYOOOOOOOKK...",
    "................KKKHHHGYYYHHGHHKK....KKKGOOOOOOOOOOKK...",
    "...............KKKHHHGYYYHKHHHKKK..KKKKGGOOOOOOOOOKKK...",
    "...............KKHHHGYYYHHKKKHKK..KKKKGGGGGOOOOOOOKK....",
    "...............KKHHGYYYHHKKKKKKK.KKKGGGGGGOOOOKOOOKK....",
    "...............KKHHYYYGHHKK.KKK.KKKGGGGGGOOOOKKKOKKK....",
    "...............KKKHYYGHHKKKKKKKKKKGGGGGGOOOOKKKKOKK.....",
    "................KKHGGGGHHKKKKKKKKGGGGGOOOOOKKKKKKKK.....",
    "................KKHGGGGGHKOOOOOKGGGGGOOOOOKKK..KKK......",
    "................KKHHGGGGOGGGGGOOOGGGOOOOQQKK.....KKKKK..",
    "................KKKHHGGGYYYbbbGGOOGOOOOQQKKKKKKKKKKKKKK.",
    ".................KKHHGGYcccccccbGOHOOOQQKKKKKKKKKKHHHKK.",
    ".................KKKHHGYcdWWddcbbOOOOQQKKKKKHHHHHGGGKKK.",
    "..................KKKGGccdWWddccbGOOQQKKHHHHHGGGGGGHKK..",
    "...................KKGGccdddddccbaOHQKKKKHGGGGGGGGHKKK..",
    "...................KKGGcccccccccbaOHKKKKKKHHGGGGGGHKK...",
    "...................KKHGacccccccbbaOHKK.KKKKHGGGGGHKKK...",
    "...................KKKGGcccccccbaOHKKKKKKKHGGGGGHKKK....",
    "...................KKKHGaaabbbaaaOHKKKKKHHGGGGGHHKK.....",
    "..................KKKQHHOaaaaaaaOHHHHKKHHGGGGYYHKKK.....",
    ".................KKKQQXHHHOaaaOHHHGGGGHHGGGYYYYKKK......",
    "................KKKQQXXXHHHHHHHHHGGGGGGGGYYYYYHKK.......",
    "...............KKKQQXXXZZZZHHHHHGGGGGGGYYYYYHHKKK.......",
    "..............KKKQQXXXZZZZQQKKKHHHGGGGGYYYHHHHKK........",
    ".............KKKQQXXXZZZZQQKKKKKKHHHGGGHHHHHHKKK........",
    "............KKKQQXXXZZZZQQKKK.KKKKKHHHHHHHHKKKK.........",
    "...........KKKQQXXXZZZZQQKKK....KKKKKHHKKKKKKK..........",
    "..........KKKQQXXXZZZZQQKKK.......KKKKKKKKKK............",
    ".........KKKQQXXXZZZZQQKKK..........KKKK................",
    "........KKKQQXXXZZZZQQKKK...............................",
    ".......KKKQQXXXZZZZQQKKK................................",
    "......KKKQQXXXZZZZQQKKK.................................",
    ".....KKKQQXXXZZZZQQKKK..................................",
    "....KKKQQXXXZZZZQQKKK...................................",
    "...KKKQQXXXZZZZQQKKK....................................",
    "..KKKGGXXXZZZZQQKKK.....................................",
    ".KKKQGGGXZZZZQQKKK......................................",
    "KKKOOXGGGZZZQQKKK.......................................",
    "KKQOOOXGGGZQQKKK........................................",
    "KKQZOOOZGGGQKKK.........................................",
    "KKQZZOOOZGGGKK..........................................",
    "KKQZZZOOOQGGKK..........................................",
    "KKQZZZZOOOKKKK..........................................",
    "KKQQQQQQOOKKK...........................................",
    "KKKKKKKKKKKK............................................",
    ".KKKKKKKKKK............................................."
  ] };

  const flash = { x: 0, y: 0, rows: [
    "W"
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
    const t = frame % 40;
    paint(spear);
    if (t < 10) {
      shine(10 + 2 * t, 44 - 2 * t, 2);
    } else if (t < 22) {
      const phase = (t - 10) / 11;
      for (const [x, y] of [[30, 4], [51, 1], [50, 22]]) {
        const u = Math.round(27 + phase * (x - 27));
        const v = Math.round(25 + phase * (y - 25));
        shine(u, v, t === 20 ? 3 : 1);
      }
    }
    if (t >= 22 && t < 26) paint(flash, 27, 24);
    return canvas;
  };
})();
return trident_16bit;
},
function(){
const burgerset_16bit = (() => {
  // チーズバーガー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", V: "#154336", U: "#4db349", L: "#adec55"
  };

  const bottom = { x: 1, y: 35, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJKKK...",
    "..KKKJTOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOTJKKK..",
    ".KKKJOOTTTTIIIIIIIIIIIIIIIIITTTTTTTTTTTTTTTOOJJKKK.",
    "KKKJOJTTTTTIIIIIIIIIIIIIIIIITTTTTTTTTTTTTTTTOJJJKKK",
    "KKHOOJOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJOJHKK",
    "KKHOOOJOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJOOJHKK",
    "KKHJOOOJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJOOJJHKK",
    "KKKHJOOOJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOJJHKKK",
    ".KKKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHKKK.",
    "..KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK..",
    "...KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const meat = { x: 0, y: 25, rows: [
    "........................KKKKKKKKKKKKKKKKKKKKKKK........",
    ".KKKKKKKKKKKKKKKKKKKKKKKOOOOOOOOOOOOOOOOOOOOOOOKK......",
    "KOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGKK....",
    ".KOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOKK..",
    "..KOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOK.",
    "...KOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOOOOK",
    "..KHJOOGGGGGGGGGGOOOOOOOOOOOOOOOOGGGGGGGGGGOOOOOOOOOKK.",
    ".KHJJJJOGGGGGGGOOOJJJJJJJJJJJJJJOOOGGGGGGGOOOOOOJHHK...",
    "KjJJJJJJOOGGOOOOJJJJJJJJJJJJJJJJJOOOGGGGGGOOOJJJJJHjK..",
    "KjHJJJJJJOOOOOJJJJJJJJJJJJJJJJJJJJJOOGGGGOOOJJJJJHHjK..",
    ".KjHJJJJJJOOJJJJJJJJJJJJJJJJJJJJJJJJOOOGOOOJJJJJHHjK...",
    "..KjHJJJJJJJJJJJJJJJJjjjjjjjJJJJJJJJJOOOOJJJJJJHHjK....",
    "...KjHJJJJJJJJJJJJJJJjjjjjjjJJJJJJJJJJJOJJJJJJHHjK.....",
    "....KjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjK......",
    ".....KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const salad = { x: 0, y: 16, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "...KVVVVVVUUUUUUUUUUUUUUUUUUUVVVVVVVVVVVVVVVVVVVVK.....",
    "..KVVVVVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVK....",
    "..KVVUUUUUUULLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK...",
    ".KVUUUULLLLLLLLLUUUUUUUUUULLUUUUUUUULLLLLLLLLLUUUUUUK..",
    "KUUULLLLLLLLLUUUUUUUUUUULLLLUUUUUUUULLLLLLLLLLUUUUUUUK.",
    "KVUULLLLUUUUUUUUUUUUUULLLLLUUUUUUUUUUUUUUUUUUUUUUUUUVVK",
    ".KVUUUUUUUUVVVUUUUUUULLLLUVVVUUUUUUUUUUUUUVVUUUUUUUVVK.",
    "..KVVUUVVVVVVVVVUUUUULLUVVVVVVVVUUUUUUUUVVVVVVVUUVVVK..",
    "..KMEVVVVVRRVVVVVVUUUVVRRRVVVVVVVVVVUUVVRRRVVVVVVVVK...",
    "...KMEVVRRRRRRVVVVVVVRRRRRRRRVVVVVVVVVRRRRRRRRRVVVK....",
    "....KMEEEEEEEEEEVVEEEEEEEEEEEEEEEVVVEEEEEEEEEEEEMK.....",
    ".....KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const bun = { x: -1, y: -1, rows: [
    "........................KKKKKKKKKKK.....................",
    "................KKKKKKKKKKKKKKKKKKKKKK..................",
    "..............KKKKKKKKKKKOOOOOOJJJKKKKKKKK..............",
    "............KKKKKJJJJOOGGGGTTTTTOOOOOKKKKKKK............",
    "..........KKKKKJJTTTGGGGGGGGGGGGGTTTOOOOOKKKKK..........",
    "........KKKKKJOTTTGGGGGGGGGGGGGGGGGGGTTTTOJKKKK.........",
    ".......KKKKJJTTGGGGGGGGGGGGGGGGGGGGGGGGTTTTTJKKK........",
    "......KKKJJOTGGGGGGGGFFFGGGGGGGGGGGGGGGGTTTTTJKKK.......",
    ".....KKKJJTTGGGGGGGFFFFFGGGGGGGGGGFFGGGGGGTTTTJKKK......",
    ".....KKJTTTGGGGGGGGFFFGGGGGGGGGGGGFFFFGGGGGTTTTOKKK.....",
    "....KKKTTTGGGGGGGGGGGGGGGGGTTTTTTTTFFFTTTTTTTTTOOKKK....",
    "...KKKOTTGGGGFFGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTOOKKK...",
    "..KKKJTTGGGFFFFGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTOJKKK..",
    "..KKJOTGGGFFFFGGGGGGTTTTTTTTYYTTTTTTTTTTIITTTTTTTTOJKK..",
    ".KKKJOTTTTFFGGGGGGTTTTTTTTYYYYTTTTTTTTTTIIIITTTTTOOJKKK.",
    ".KKJJTTTTTTTTTTTTTTTTTTTTTYYYTTTTTTTTTTTTIIITTTOOOOJJKK.",
    ".KKJOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOJJKK.",
    ".KKJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOJKKK",
    "KKKJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOJJKK",
    "KKJOOOOOOOOOOOTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOOOOOOOOJJKK",
    "KKJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJKKK",
    "KKKJJJJJJJJJJJJJJJJJJJJOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJKK.",
    ".KKKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 19, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const pop = (delay, height) => {
      const age = t - delay;
      if (age < 0 || age > 20) return 0;
      return -Math.round(height * Math.sin(age * Math.PI / 20));
    };
    paint(bottom);
    paint(meat, 0, pop(3, 3));
    paint(salad, 0, pop(5, 6));
    paint(bun, 0, pop(7, 10));
    return canvas;
  };
})();
return burgerset_16bit;
},
function(){
const igloo_16bit = (() => {
  // 雪のかまくら　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", j: "#482333", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", Q: "#0b5263"
  };

  const snow = { x: -2, y: 1, rows: [
    ".......................KKKKKKKKKKKK........................",
    "....................KKKKKKKKKKKKKKKKK......................",
    ".................KKKKKKKSSSSSSSSSSKKKKK....................",
    "...............KKKKKKAAACCCCCCWWAASSKKKKK..................",
    "..............KKKKSAAACCCCWWWWWWWAAASSKKKKK................",
    ".............KKKSSAAACWWWWWWWWWWWAAWCASSKKKK...............",
    "............KKKSSACAAWWWWWWWWWWWWAAWWWAASSKKK..............",
    "...........KKKSAACWAAWWWWWWWWWWWWAAAWWWWAASKKK.............",
    "..........KKKSACWWAAAWWWWWWWWWWWWWAAWWWWCAAAKKK............",
    ".........KKKSACWWWAAWWWWWWWWWWWWWWAAWWWCCCAAAKKK...........",
    "........KKKAACWWWWAAWWWWWWWWWWWWWWAAWWWCCCCCASKKK..........",
    ".......KKKACWWWWWWAAWWWWWWWWWWWWWWAAAWCCCCCCCASKKK.........",
    "......KKKACWWWWWWAAAWWWWWWWWWWWWWWWAAWCCCCCAAAAAKK.........",
    "......KKSAAAAAAWWAAWWWWWWWWWWWWWWWWAAAAAAAAAAAAAKKK........",
    ".....KKKAAAAAAAAAAAAAAAAAWWWWWWAAAAAAAAAAAAACAASSKKK.......",
    ".....KKSCCWAAWAAAAAAAAAAAAAAAAAAAAAAAACCAACCCAASSSKK.......",
    "....KKKACWWAAWWWWWWWWWWWAAAAAAAAWWWWCCCCAACCCAAASSKKK......",
    "....KKAACWWAAWWWWWWWWWWWWWAAWWWWWWWCCCCCAACCCAAASSSKK......",
    "...KKKACWWAAAWWWWWWWWWWWWWAAWWWWWCCCCCCCAACCCAAAASSKK......",
    "...KKAACWWAAWWWWWWWWWWWWWWAAWWWCCCCCSSSWWAAWCAAAASSKKK.....",
    "..KKKAAWWWAAWWWWWWWWWWWWWWAACCCCSSSWWWWWWAAWWWWWASSSKK.....",
    "..KKAACWWWAAWWWWWWWWWWWWWWAACCSSSWWWWWWWWAAWWWWWWWSSKK.....",
    ".KKKAACCCAAAWWWWWWWWWWWWCCAASSSWWWWWWWWWCAACCWWWWWWWKKK....",
    ".KKSAACCCAACWWWWWWWWWCCCCCASSSWWWWWWCCCCCAACCCCCCWWWWKKK...",
    ".KKSSSSSSAACCCCCWWWCCCCCCCSSSWWWWWWCCCCCCAACCCCCCCWWWWKKK..",
    ".KKSSSSSSAASSSSSSSSSSSSCCSSSWWWWWCCCCCCQQQQQQCCCCCCCWWWKK..",
    ".KKSACCCCCSSSSSSSSSSSSSSSSSSWWWWCCCCCCQQQQQQQQCCCCCCCWWKKK.",
    ".KKSCCCCCCCCCCCCCSSCCCSSSSSWWWWCCCCCCQQHHHHHHQQCCCCCCCWWKK.",
    ".KKSCCCCCCCCCCCCCSSCCCCCSSSWWWWCCCCCQQHOOOOOHHQQCCCCCCWWKKK",
    ".KKSCCCCCCCCCCCCCSSCCCCSSSWWWWCCCCCQQHOOOOOOOHHQQCCCCCCWWKK",
    ".KKACCCCCCCCCCCCCSSCCCCSSSWWWWCCCCQQHOOOOOOOOOHHQQCCCCCWWKK",
    "KKKACCCCCCCCCCCCSSSCCCCSSSWWWCCCCQQHOOOOOOOOOOOHHQQCCCCCWKK",
    "KKSACCCCCCCCCCCCSSCCCCCSSSAAAAAAQQjOOOOOOOOOOOOOHjQQAAAAAKK",
    "KKSACCCCCCCCCCCCSSCCCCCSSSAAAAAAQQjOOOOOOOOOOOOOHjQQAAAAAKK",
    "KKSAAAAAAACCCCCCSSCCCCCSSSCCCCCCQQjOOOOOOOOOOOOOHjQQCCCCCKK",
    "KKSAAAAAAAAAAAAASSAAACCSSSCCCCCCQQHHHHHHHHHHHHHHHHQQCCCCCKK",
    "KKSAAAASAAAAAAAAAAAAAAASSSCCCCCCQQHHHHHHHHHHHHHHHHQQCCCCCKK",
    "KKSAAAASAAAAAAAAAAAAAAASSSCCCCCCQQHHHHHHHHHHHHHHHHQQCCCCCKK",
    "KKSSSAASAAAAAAAAAAAAAAASSSCCCCCCQQHHHHHHHHHHHHHHHHQQCCCCCKK",
    "KKKKSSSSAAAAAAAAAAAAAAASSSCCCCCCQQHHHHHHHHHHHHHHHHQQCCCCCKK",
    ".KKKKKKSSSSSSSSSAAAAAAASSSCCCCCCQQHHHHHHHHHHHHHHHHQQCCCCCKK",
    "...KKKKKKSSSSSSSSSSSSSSSSSCCCCCCQQHHHHHHHHHHHHHHHHQQCCCCCKK",
    "......KKKKKKSSSSSSSSSSSSSSCCCCCCQQHHHHHHHHHHHHHHHHQQCCCCCKK",
    "........KKKKKKKKKKKKKKKKKKCCCCCCQQHHHHHHHHHHHHHHHHQQCCCCCKK",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKCCCCCKKKKKKKKKKKKKK",
    ".........................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".......................................KKKKKKK............."
  ] };

  const glow = { x: 33, y: 30, rows: [
    ".......OOO....",
    "...OOOOOOOO...",
    "..OOOOGOOOOO..",
    "..OOOGGGOOOO..",
    ".OOOGGYGGGOOO.",
    "OOOGGGYYGGGOOO",
    "OOOGGYYYYGGGOO",
    "OOOGGYYYYGGGOO",
    "OOGGGYYYYYGGOO",
    "OOGGYYYYYYYGOO",
    "OOGGYYYYYYYGGO",
    "OOGGYYYYYYYYGO",
    "OGGYYYYYYYYYGO",
    "OGGYYYYYYYYYGO"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    paint(snow);
    const pulse = Math.sin(t * Math.PI / 6) + Math.sin(t * Math.PI / 18);
    glow.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let color = row[i];
        if (color === "Y" && pulse < -0.25) color = "G";
        if (color === "O" && pulse > 1) color = "G";
        dot(glow.x + i, glow.y + j, color);
      }
    });
    return canvas;
  };
})();
return igloo_16bit;
},
function(){
const acorn_16bit = (() => {
  // どんぐりの枝　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", I: "#ffdf9e",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55"
  };

  const branch = { x: -1, y: -2, rows: [
    "..............................................KKKKKKKKK...",
    ".......................................KKKKKKKKKKKKKKKKK..",
    ".....................................KKKKKKKKKKHHHHHHHKK..",
    "...................................KKKKKHHHHHHHHHHHHHHKKK.",
    ".KKKK............................KKKKKHHHHHHHHHHHHHHHHHKK.",
    "KKKKKKKKK....................KKKKKKKHHHHHHHHHHHHHHHHHHHKK.",
    "KKHHKKKKKKKKK.........KKKKKKKKKKKKHJJJJHHHHHHHHHHHHHKKKKK.",
    "KKKHHHHHKKKKKKKKKKKKKKKKKKKKKKJJJJJVVVVVHHHHHHHKKKKKKKKK..",
    ".KKKHOOOOHHHKKKKKKKKKKKHHHJJJJVVUUUUUUUUUVHKKKKKKKKKK.....",
    "..KKKOOOOOOOOOHHHHHHHJJJJJJJJJJVVNUUUUUUUUUVVKKKKK........",
    "...KKKHHOOOOOOOOOHJJJJJJJJJHHHHHVVNNULLLUUUUUVVKKKK.......",
    "....KKKHHHHHHOOOOHJJJJHHHHHHHHHHKVVVNNLLLLLLUUUVVKKK......",
    ".....KKKHHHHHHHHHHHHHHHHHHHHHHKKKKVVVUNNLLLLLLLUUVKKK.....",
    "......KKKHHHHHHHHHHHHHHHHHHHKKKKKKVVVVVUNNULLLLUUUVKK.....",
    ".......KKKKKKKKKKKHHHKKKKKKKKKK.KKKVVVVVUUNNUUUUUUUKKK....",
    "........KKKKKKKKKHHHHKKKKKKKK....KKKVVVVVUUUNNUUUUUUKKK...",
    "...............KKHHHHKK...........KKKVVVVVVUUUNNUUUUVKKK..",
    "...............KKHHHKKK............KKHVVVVVVVVUUNNUUUVKK..",
    "...............KKHHHKK.............KKKHHVVVVVVVVVVNNUUKKK.",
    "...............KKHHHKK..............KKHHHKVVVVVVVVVVVVVKKK",
    "..............KKKHHHKK..............KKKKKKKKKKKKKVVVVVVVKK",
    "..............KKHHHHKK...............KKKKKKKKKKKKKKKKKKKKK",
    "..............KKHHHHKK..........................KKKKKKKKK.",
    "..............KKHHHKKK....................................",
    "..............KKHHHKK.....................................",
    "..............KKHHHKK.....................................",
    "..............KKKKKKK.....................................",
    "...............KKKKK......................................"
  ] };

  const large = { x: 1, y: 15, rows: [
    ".........KKKKKKKKKKK...........",
    "......KKKKKKKKKKKKKKKKKK.......",
    ".....KKKKKJJJJJJJJJKKKKKKK.....",
    "....KKKJJJOOOOOJJJJJJJHKKKK....",
    "...KKKJOOOOOOOOOOOJJJJJHHKKK...",
    "..KKKJOOOOOOOOOOOOOJJJJJHHKKK..",
    ".KKKJJOOOOOOOOOOOOOJJJJJJHHKKK.",
    ".KKJJJOOOTTOOOOOOOOJJJJOJJHHKK.",
    "KKKJJJJOTTTOOOOOOOJJJJOJJJHHKKK",
    "KKjJJJJTTTOOOJJJJJJJJOJJJJHHjKK",
    "KKjHJJTTTJJJJJJJJJJJJJJJJHHHjKK",
    "KKjHHJTTJJJJJJJJJJJJJJJJHHHHjKK",
    "KKKjHHJJJJJJJJJJJJJJJJJHHHHjKKK",
    ".KKjjjjjjJJjjjjjjJJjjjjjjjjjKK.",
    ".KKjjjjjjjjjjjjjjjjjjjjjjjjjKK.",
    ".KKjjjjjjjjjjjjjjjjjjjjjjjjjKK.",
    ".KKKHHjjjjjjHHHHHHHjjjjjjHHKKK.",
    "..KKHHOTTjjjjjjjjjjjjjJJHHHKK..",
    "..KKHHOTTTTTjjjjjjjOOJJJJHHKK..",
    "..KKHOTTIITTTTTTTOOOOOJJJHHKK..",
    "..KKHOTTIITTTTTTTOOOOOJJJJHKK..",
    "..KKHOTTIIITTTTTTOOOOOJJJJHKK..",
    "..KKHOTTTIITTTTTTOOOOOJJJJHKK..",
    "..KKHOTTTIITTTTTTOOOOOJJJJHKK..",
    "..KKHJOTTIITTTTTOOOOOJJJJJHKK..",
    "..KKHHOTTTTTTTTTOOOOOJJJJHHKK..",
    "..KKKHOTTTTTTTTTOOOOOJJJJHKKK..",
    "...KKHHOTTTTTTTOOOOOJJJJHHKK...",
    "...KKKHOOTTTTTOOOOOOJJJJHKKK...",
    "....KKHHOOTTTOOOOOOJJJJHKKK....",
    "....KKKHHJOOOOOOOJJJJJHHKK.....",
    ".....KKKHHHJOOOJJJJJHHHKKK.....",
    "......KKKKHHHJJJJJHHHHKKK......",
    ".......KKKKHHHHHHHHHKKKK.......",
    ".........KKKHHHHHHKKKKK........",
    "..........KKKKHHKKKKK..........",
    "...........KKKKKKKK............",
    ".............KKKK.............."
  ] };

  const small = { x: 26, y: 10, rows: [
    "........KKKKKKKKK........",
    ".....KKKKKKKKKKKKKKK.....",
    "...KKKKKKHHHHHHHKKKKKK...",
    "..KKKKOOOOOOOJJJJHHKKKK..",
    "..KKHOOOOOOOOOJJJJHHHKK..",
    ".KKKOOOOTTOOOOOJJJJHHKKK.",
    "KKKJJOOTTTOOOOJJJJJJHHKKK",
    "KKjJJJTTTOOOOJJJJJOJHHjKK",
    "KKjJJTTTJJJJJJJJJJOJHHjKK",
    "KKjjJTTJJJJJJJJJJOJHHjjKK",
    "KKKjHJJJJJJJJJJJJJHHHjKKK",
    ".KKKjjJJJJJJJHHHHHHHHHHKK",
    "..KKHHHHHHHHHHHHHHHHHHHKK",
    "..KKHHHHHHHHHHjjjjjJJHKKK",
    "..KKKHOOIIjjjjjOOOOJJHKK.",
    "...KKJOGIIGGGGOOOOOJJJKK.",
    "...KKJOGIIGGGGOOOOOJJJKK.",
    "...KKJOGIIGGGGOOOOOJJJKK.",
    "...KKJOOGGGGGOOOOOOJJJKK.",
    "...KKJJOGGGGGOOOOOJJJJKK.",
    "...KKKJOGGGGGOOOOOJJJHKK.",
    "....KKJJOOGOOOOOOJJJJHKK.",
    "....KKKJOOOOOOOOOJJJHKKK.",
    ".....KKJJOOOOOOOJJJJKKK..",
    ".....KKKJJJOOOJJJJJHKK...",
    "......KKKJJJJJJJJJHKKK...",
    ".......KKKKKJJJHHHKKK....",
    "........KKKKKKKHHKKK.....",
    "...........KKKKKKKK......",
    "..............KKKK......."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const phase = t * Math.PI / 28;
    paint(branch);
    tilt(small, 37, 14, 0.17 * Math.sin(phase - 1.1));
    tilt(large, 16, 18, 0.13 * Math.sin(phase));
    return canvas;
  };
})();
return acorn_16bit;
},
function(){
const dice_16bit = (() => {
  // 転がるサイコロ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980"
  };

  const cube = { x: -1, y: -2, rows: [
    "......................KKKKKKKKKKKKK.................",
    "....................KKKKKKKKKKKKKKKKK...............",
    "..................KKKKKCCCCCCCCCCCKKKK..............",
    "................KKKKKCCCCWWWWWCCCCCCKKKK............",
    "..............KKKKKCCCCWWWWWWWWWWWCCCKKKKK..........",
    "............KKKKKCCCCWWWWWWWWWWWWWWWCCCKKKK.........",
    "..........KKKKKCCCCWWWWWWWWWWWWWWWWWWWCCCKKKK.......",
    "........KKKKKCCCCWWWWWWWWWWWWWWWDDDWWWWWCCKKKK......",
    "......KKKKKCCCWWWWWWWWWWWWWWWWDDDDDDDWWWWWCCKKKK....",
    "...KKKKKKCCCWWWWWBBBWWWWWWWWWDDDDDDDDDWWWWWWCKKKKK..",
    ".KKKKKKCCCWWWWWBBBBBBBWWWWWWWWDDDDDDDWWWWWWWWWCKKKK.",
    "KKKKBCCCWWWWWWBBBBBBBBBWWWWWWWWWDDDWWWWWWWWWWWWCCKKK",
    "KKBCCCWWWWWWWWWBBBBBBBWWWWWWWWWWWWWWWWWWWWWWWCCCCCKK",
    "KKBCCCCCCWWWWWWWWBBBWWWWWWWWWWWWWWWWWWWWWWWCCCCCSSKK",
    "KKBWWWCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAASSKK",
    "KKBWWWWWWWWWCCCCCCWWWWWWWWWWWWWWWWWWWCCCCCCCAAAASSKK",
    "KKBWWWWWWWWWWWWCCCCCCCCWWWWWWWWWWWWCCCCCCSAAAAAASSKK",
    "KKBWWWWWWWWWWWWWWWWCCCCCCCCCWWWWCCCCCCCAAAAAAAAASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCSAAAAAAADAAASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCSAAAAAAAADDDAASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSAAAAAAAAADDDDDASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSAAADAAAAADDDDDASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSAADDDAAAADDDDDASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSADDDDDAAAADDDAASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSADDDDDAAAAADAAASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSADDDDDAAAAAAAAASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSAADDDAAAAAAAAAASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSAAADAAAAAAAAAAASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSAAAAAAAAAAAAAAASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSAAAAAAAAAAAAAAASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSAAAAAAAAAAAAAAASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSAAAAAAAAAAAAAAASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSAAAAAAAAAAAAAAASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSAAAAAAAAAAAAAAASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSAAAAAAAAAAAAAAASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSAAAAAAAAAAADAAASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSAAAAAAAAAADDDAASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSAAAAAAAAADDDDDASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSAAADAAAAADDDDDASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSAADDDAAAADDDDDASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSADDDDDAAAADDDAASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSADDDDDAAAAADAAASSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSADDDDDAAAAAAASSSSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSAADDDAAAAAASSSSSSKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSAAADAAAAASSSSSSBBKK",
    "KKBBWWWWWWWWWWWWWWWWWWWWWWWWWCCSSAAAAAASSSSSSSBBKKKK",
    "KKKBBBWWWWWWWWWWWWWWWWWWWWWWWCCSSAAAASSSSSSBBKKKKKK.",
    ".KKKKBBBWWWWWWWWWWWWWWWWWWWWWCCSSAASSSSSSBKKKKKKK...",
    "..KKKKKBBBWWWWWWWWWWWWWWWWWWWWWSSSSSSSBKKKKKKK......",
    "....KKKKKBBBWWWWWWWWWWWWWWWWWWBSSSSBKKKKKKK.........",
    "......KKKKKBBBWWWWWWWWWWWWWBBBBSSKKKKKKK............",
    "........KKKKKBBBWWWWWWWWBBBBBBKKKKKKK...............",
    "..........KKKKKBBBWWWBBBBBBKKKKKKK..................",
    "............KKKKKBBBBBBBKKKKKKK.....................",
    "..............KKKKKBBKKKKKKK........................",
    "................KKKKKKKKK...........................",
    "..................KKKK.............................."
  ] };

  const one = { x: 9, y: 24, rows: [
    ".....EEEEE.....",
    "...ERRRRREEE...",
    "..RPPPPPRRREE..",
    ".RPPPPPPPRRREM.",
    ".RPPPPPPPRRREE.",
    "RRPPPPPPPRRRRE.",
    "RRRPPPPPRRRRREM",
    "RRRRRRRRRRRRREM",
    "MRRRRRRRRRRREEM",
    ".RRRRRRRRRRREM.",
    ".MRRRRRRRRREEM.",
    ".MMERRRRREEEMM.",
    "..MMMEEEEEMMM..",
    "...MMMMMMMMM...",
    "......MMM......"
  ] };

  const six = { x: 5, y: 18, rows: [
    "..DDD................",
    ".DDDDD...............",
    "DDDDDDD..............",
    "DDDDDDD.........DDD..",
    "DDDDDDD........DDDDD.",
    ".DDDDD........DDDDDDD",
    "..DDD.........DDDDDDD",
    "..............DDDDDDD",
    "...............DDDDD.",
    "..DDD...........DDD..",
    ".DDDDD...............",
    "DDDDDDD..............",
    "DDDDDDD.........DDD..",
    "DDDDDDD........DDDDD.",
    ".DDDDD........DDDDDDD",
    "..DDD.........DDDDDDD",
    "..............DDDDDDD",
    "...............DDDDD.",
    "..DDD...........DDD..",
    ".DDDDD...............",
    "DDDDDDD..............",
    "DDDDDDD.........DDD..",
    "DDDDDDD........DDDDD.",
    ".DDDDD........DDDDDDD",
    "..DDD.........DDDDDDD",
    "..............DDDDDDD",
    "...............DDDDD.",
    "................DDD.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 19, 1, 1);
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
    const cycle = t % 24;
    const progress = Math.min(1, Math.max(0, (cycle - 3) / 14));
    const angle = progress * Math.PI * 2;
    const lift = -Math.round(6 * Math.sin(progress * Math.PI));
    const face = (t >= 10 && t < 34) ? six : one;
    tilt(cube, 25, 26, angle, 0, lift);
    tilt(face, 25, 26, angle, 0, lift);
    return canvas;
  };
})();
return dice_16bit;
},
function(){
const trashbin_16bit = (() => {
  // ごみ箱に捨てる　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd"
  };

  const bin = { x: 3, y: 11, rows: [
    "...............KKKKKKKKKKKKK...............",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".....KKKKKKKKKKKDDDDDDDDDDDKKKKKKKKKKK.....",
    "...KKKKKKDDDDDDDKKKKKKKKKKKDDDDDDDKKKKKK...",
    ".KKKKKDDDDKKKKKKKKKKKKKKKKKKKKKKKDDDDKKKKK.",
    "KKKKDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDKKKK",
    "KKBDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDBKK",
    "KKDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDKK",
    "KKBDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDBKK",
    "KKBSDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDBBKK",
    "KKBBAADDDDKKKKKKKKKKKKKKKKKKKKKKKDDDDSSBBKK",
    "KKKBAACCCDDDDDDDKKKKKKKKKKKDDDDDDDSSSSSBKKK",
    ".KKBSACCCCCCCCCCDDDDDDDDDDDAAAAAAASSSSBBKK.",
    ".KKBSAACCCCCCCCCCCCCCCAAAAAAAAAAAASSSSBBKK.",
    ".KKBSAACCCCCCCCCCCCCCCAAAAAAAAAAAASSSSBBKK.",
    ".KKBSAACCCWSSSCCCCCWBBBAAAAAACBBBASSSSBBKK.",
    ".KKBBAACCCWSSSCCCCCWBBBAAAAAACBBBSSSSSBBKK.",
    ".KKBBAACCCWSSSCCCCCWBBBAAAAAACBBBSSSSSBBKK.",
    ".KKBBSACCCWSSSCCCCCWBBBAAAAAACBBBSSSSSBBKK.",
    ".KKKBSACCCWSSSCCCCCWBBBAAAAAACBBBSSSSSBKKK.",
    "..KKBSACCCCWSSSCCCCWBBBAAAAAACBBBSSSSBBKK..",
    "..KKBSAACCCWSSSCCCCWBBBAAAAACBBBBSSSSBBKK..",
    "..KKBBAACCCWSSSCCCCWBBBAAAAACBBBBSSSSBBKK..",
    "..KKBBAACCCWSSSCCCCWBBBAAAAACBBBASSSSBBKK..",
    "..KKBBSACCCWSSSCCCCWBBBAAAAACBBBASSSSBBKK..",
    "..KKBBSACCCWSSSCCCCWBBBAAAAACBBBASSSSBBKK..",
    "..KKBBSACCCWSSSCCCCWBBBAAAAACBBBASSSSBBKK..",
    "..KKBBBACCCWSSSCCCCWBBBAAAAACBBBASSSSBBKK..",
    "..KKKBBAACCWSSSCCCCWBBBAAAAACBBBASSSBBKKK..",
    "...KKBBAACCWSSSCCCCWBBBAAAAACBBBASSSBBKK...",
    "...KKBBAACCCWSSSCCCWBBBAAAAACBBBASSSBBKK...",
    "...KKBBSACCCWSSSCCCWBBBAAAACBBBBASSSBBKK...",
    "...KKBBSACCCWSSSCCCWBBBAAAACBBBBSSSSBBKK...",
    "...KKBBBACCCWSSSCCCWBBBAAAACBBBASSSSBBKK...",
    "...KKBBBACCCWSSSCCCWBBBAAAACBBBASSSSBBKK...",
    "...KKBBBACCCWSSSCCCWBBBAAAACBBBASSSSBBKK...",
    "...KKKBBAACCCSSSCCCCBBBAAAAABBBASSSBBKKK...",
    "....KKBBSACCCSSSCCCCCCAAAAAABBBASSSBBKK....",
    "....KKBBSACCCCCCCCCCCCAAAAAAAAAASSSBBKK....",
    "....KKBBBACCCCCCCCCCCCAAAAAAAAAASSSBBKK....",
    "....KKBBBAAAAAAAAAAAASSSSSSSSSSSSSSBBKK....",
    "....KKKBBSSSSSSSSSSSSSBBBBBBBBBBBBBBKKK....",
    ".....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.....",
    "......KKKBBBBBBBBBBBBBBBBBBBBBBBBBKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const paper = { x: 14, y: -1, rows: [
    "..............K........",
    "............KKAK.......",
    "...KKK....KKAAWAK......",
    "..KAAAKKKKAAAWWWWKK....",
    "..KAWAAAAAAAWWWWWWAK...",
    ".KAAWWWCCAAWWWWWWWWWK..",
    ".KAWWWWWCCCCCWWWWWWWWK.",
    ".KAWWWWWCCCCCCCWWWWWAK.",
    "KAWWWWWWWCCCCCCWWWAAAK.",
    "KAWWWWWWWWCCCCCWWAAAK..",
    "KAAWCCCCWWCCCCCCAAAAK..",
    ".KAAWCCCCCCCCCCCAAAAK..",
    ".KAAWWCCCCCCCCCCWAAAAK.",
    "..KAAWWCCCCCCCCWWAAAAK.",
    "..KAAAWWWCCCCWWWWWAAAAK",
    "..KAAAAWWWCWWWWWWWWAAAK",
    "...KAAAWWWWWWWWWAAAAKK.",
    "...KAAAAWWWAAAAAAAKK...",
    "....KKAAAAAAAAAAKK.....",
    "......KKKKAAAAKK.......",
    "..........KKKK........."
  ] };

  const cover = { x: 0, y: 4, rows: [
    "..................KKKKKKKKKKKKK..................",
    ".................KKKKKKKKKKKKKKK.................",
    "................KKKSSSSSSSSSSSKKK................",
    "...............KKKSWWWWWWWWWWWSKKK...............",
    "...............KKBAAAAAAAAAAAASBKK...............",
    "...............KKBAAAAAAAAAAAASBKK...............",
    "...............KKBAAAKKKKKKKAASBKK...............",
    "....KKKKKKKKKKKKKBAAAKKKKKKKAASBKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKBAAAKKKKKKKAASBKKKKKKKKKKKKKK...",
    "..KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK..",
    ".KKKSWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCSKKK.",
    "KKKSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSKKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKK",
    "KKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKK",
    "KKKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKKK",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    "..KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 19, 1, 1);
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
    const up = Math.max(0, Math.min(1, (t - 3) / 7, (35 - t) / 6));
    paint(bin);
    if (t >= 9 && t < 24) {
      const fall = Math.floor((t - 9) ** 2 / 6);
      paper.rows.forEach((row, j) => {
        const y = paper.y + j - 6 + fall;
        if (y > 18) return;
        for (let i = 0; i < row.length; i++) dot(paper.x + i + 10 - Math.round(fall / 4), y, row[i]);
      });
    }
    tilt(cover, 3, 18, -0.47 * up, -Math.round(12 * up), -Math.round(4 * up));
    return canvas;
  };
})();
return trashbin_16bit;
},
function(){
const bookmark_16bit = (() => {
  // ページを保存　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff"
  };

  const page = { x: -2, y: -2, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    ".KKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCKKK............",
    "KKKBCCCCCCCCCCCCCCCWWWWWWWWWWWWWSACKKK...........",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWSAACKKK..........",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWSAAACKKK.........",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWSACCACKKK........",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWSACCCACKKK.......",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWSAACCCACKKK......",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSAACCCABKKK.....",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSAAACCCABKKK....",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSAAAACCCABKKK...",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSAAAAACCCABKKK..",
    "KKBCWWWWWWcccccccccccccccWWWWWWWSSAAAAAACCAABKKK.",
    "KKBCWWWWWcdddddddddddddddcWWWWWWSSAAAAAAAAAAABKKK",
    "KKBCWWWWbddddddddddddddddcbWWWWWSSSSSSSSSSSSSSBKK",
    "KKBCWWWWbcddddddddddddddccbWWWWWSSSSSSSSSSSSSSSKK",
    "KKBCWWWWWbcccccccccccccccbWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCWWWWWWbbbbbbbbbbbbbbbWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCWWWWcccccccccccccccccccccccccccccccWWWCCCCBKK",
    "KKBCWWWWcccccccccccccccccccccccccccccccWWWCCCCBKK",
    "KKBCWWWWcccccccccccccccccccccccccccccccWWWCCCCBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCCWWWcccccccccccccccccccccccccccccccWWWCCCCBKK",
    "KKBCCWWWcccccccccccccccccccccccccccccccWWWCCCCBKK",
    "KKBCCWWWcccccccccccccccccccccccccccccccWWWCCCCBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCCWWWccccccccccccccccccccccccWWWWWWWWWWCCCCBKK",
    "KKBCCWWWccccccccccccccccccccccccWWWWWWWWWWCCCCBKK",
    "KKBCCWWWccccccccccccccccccccccccWWWWWWWWWWCCCCBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCCWWWAAAAAAAAAAAAAAWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCCWWWAAAAAAAAAAAAAAWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBKK",
    "KKBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBKK",
    "KKBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBKK",
    "KKBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBKK",
    "KKBBCCCCCCCCCCCCCCCCCCCCCBBBBBBBBBBBBBBBBBBBBBKKK",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const tab = { x: 6, y: -2, rows: [
    "..KKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKK.",
    "KKKHOOOOOOOOOOOOOOHKKK",
    "KKHYYYYYYYYYYYYYYYYHKK",
    "KKHGGGGGGGGGGGGGGGOHKK",
    "KKHOGGGGGGGGGGGGGOOHKK",
    "KKHHOOOOOOOOOOOOOOHHKK",
    "KKKHHHHHHHHHHHHHHHHKKK",
    ".KKMRWWPRRRRRRRREEMKK.",
    ".KKMRWWPRRRRRRRREEMKK.",
    ".KKMRWWPRRRRRRRREEMKK.",
    ".KKMRWWPRRRRRRRREEMKK.",
    ".KKMRPPPRRRRRRRREEMKK.",
    ".KKMRPPPRRRRRRRREEMKK.",
    ".KKMRPPPRRRRRRRREEMKK.",
    ".KKMRPPPRRRRRRRREEMKK.",
    ".KKMRPPPRRRRRRRREEMKK.",
    ".KKMRPPPRRRRRRRREEMKK.",
    ".KKMRPPPRRRRRRRREEMKK.",
    ".KKMRPPPRRRRRRRREEMKK.",
    ".KKMRPPPRRRRRRRREEMKK.",
    ".KKMRPPPRRRRRRRREEMKK.",
    ".KKMRPPPRRRRRRRREEMKK.",
    ".KKMRPPPRRRRRRRREEMKK.",
    ".KKMRPPPRRRRRRRREEMKK.",
    ".KKMRPPPRRRRRRRREEMKK.",
    ".KKMRPPPRRRERRRREEMKK.",
    ".KKMRPPPRREEERRREEMKK.",
    ".KKMRRRRREEMEERREEMKK.",
    ".KKMRRRREEMMMEEREEMKK.",
    ".KKMRRREEMMKMMEEEEMKK.",
    ".KKMRREMMMKKKMMMEEMKK.",
    ".KKMREMMMKKKKKMMMEMKK.",
    ".KKMEMMMKKK.KKKKMMMKK.",
    ".KKMMMKKKK...KKKKMMKK.",
    ".KKMMKKKK......KKKMKK.",
    ".KKMKKK.........KKKKK.",
    ".KKKKK...........KKK..",
    "..KKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 10, 1, 1);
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
    paint(page);
    const progress = (t + 22) % 48;
    const length = Math.min(38, progress * 2 + 6);
    tab.rows.forEach((row, j) => {
      const offset = Math.max(0, tab.rows.length - length);
      if (j >= 10 && j - offset < 10) return;
      for (let i = 0; i < row.length; i++) dot(tab.x + i, tab.y + j - (j < 10 ? 0 : offset), row[i]);
    });
    if (progress >= 17 && progress <= 25) shine(21, 4, 4 - Math.abs(progress - 21));
    return canvas;
  };
})();
return bookmark_16bit;
}
]);
