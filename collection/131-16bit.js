window.pixelBatch("131-16bit",[
function(){
const chef_16bit = (() => {
  // フライパンの料理人　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", I: "#ffdf9e",
    s: "#f39964", t: "#ffdab3"
  };

  const chef = { x: -2, y: -3, rows: [
    "...............KKKKKKKKKK....................",
    ".............KKKKKKKKKKKKKK..................",
    "............KKKKWWWWWWWCKKKKKKKKKK...........",
    "......KKKKKKKKWWWWWWWWWWWCKKKKKKKKKK.........",
    "....KKKKKKKKKWWWWWWWWWWWWWCWWWWWCKKKK........",
    "...KKKKWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKK.......",
    "..KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKK......",
    ".KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKK.....",
    ".KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCKK.....",
    ".KKWWWWWWWAWWWWWWWWWWWWWWWWWWWWWWWWWCCKK.....",
    "KKKWWWWWWWAWWWWWWWWWWWWWWWWWWWWWWWWWWCKKK....",
    "KKWWWWWWWWACWWWWWWWWWWAWWWWWWWWWWWWWCCAKK....",
    "KKAWWWWWWWWWWWWWWWWWWWWWWWCCWWWWWWWWCCAKK....",
    "KKAWWWWWWWWWCCWWWWWWWWWWWWCCWWWWWWWWCCAKK....",
    "KKAWWWWWWWWWCCWWWWWWWWWWWWCCWWWWWWWCCCKKK....",
    "KKKCWWWWWWWWCCWWWWWWWWWWWWCCWWWWWWCCCAKK.....",
    ".KKACWWWWWWWCCWWWWWWWWWWWWCCWWWWCCCCAAKK.....",
    ".KKAACCWWWWWCCWWWWWWWWWWWWCCWWWCCCCAAKKK.....",
    ".KKKAACCCWWWWWWWWWWWWWWWWWWWWWWCCAAAKKK......",
    "..KKKAAACCCCCAAACCCCCCCCCCAAAAAAAAAKKK.......",
    "...KKHAAAAAAAAAAAAAAAAAAAAAAAAAAASKKK........",
    "...KKHHAAAAAAAAAAAAAAAAAAAAAAAAAAHKK.........",
    "..KKKHOOSSSSSSSSSSSSSSSSSSSSSSSSttKKK........",
    "..KKHOOOOOJJJJtttttttttttttttKKtttHKK........",
    "..KKHJOOOJJJJJttttKKKtttttttKWWKtttKK........",
    "..KKHJJOJJJJJJtttKKWWKttttttKWWKtttKK........",
    "..KKKHJJJJJJJttttKKWWKttttttKKKKtttKK........",
    "...KKHHJJJJJsttttKKKKKttttttKHHKttsKK........",
    "...KKHHHJJJssttttKHHHKtttttttKKtttKKK........",
    "...KKKHHHHHsssPPPPPKKttttttttPPPPsKK.........",
    "....KKKHHHHHssPPPPPttttHHHHttPPPPKKK.........",
    ".....KKKHHHHHssstttttttttttttttsKKK..........",
    "...KKKKKKKHHHHsssstttttttttttssKKK...........",
    "..KKKKKKKBBBHHHHssssstttttsssMMBKKK..........",
    ".KKKCCCCCCCCMMMMHHHHsssssRMMMMCBBKKK.........",
    "KKKCWWWWWWCCMMMMMMRRRRRRRRMMMMCCBBKKKKKKKKKK.",
    "KKAWWWWWWWWCAMMMMMMMMRRRRRRMMMCCCBBKKKKKKKKKK",
    "KKAWWWWWWWWCAMMMMMMMMMMMMRRMWCCCCBBBBBBBBBBKK",
    "KKAWWWWWWWWCACCWWWWWWMMMMRRMWCCCCCBBBBCCCBBKK",
    "KKAWWWWWWWWCACCWWWBBWWWMMRRRWCCCCCCCCCCCCBBKK",
    "KKAWWWWWWWWCACCWWWBBWWWWMMRRMCCCCCCCCCCCCBBKK",
    "KKACWWWWWWCCACCWWWWWWWWWWWRRMCCCCCCCCCCCCBBKK",
    "KKKACCCssssACCCWWWWWWWWWWWWMMMCBBBBBBBBBBBBKK",
    ".KKKAAstttssCCCWWWWWWWWWWWWWWMCBBBBBBBKKKKKKK",
    "..KKKHtttttsHCCWWWBBWWWWWWBBWCCBBKKKKKKKKKKK.",
    "...KKHstttssHCCWWWBBWWWWWWBBWCCCBBKKKKK......",
    "..KKKCHssssHCCCCWWWWWWWWWWWWCCCCBBKK.........",
    "..KKBCCHHHHCCCCCCWWWWWWWWWWCCCCCBBKK.........",
    "..KKBBBCCCCCCCCCCCWWWWWWWWCCCCCCBBKKK........",
    "..KKKKBBBCCCCCCCCCCCCBBBBBBBBBBBBBBKK........",
    "...KKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBKK........",
    ".....KKKKBBBBBBBBBBBBBBKKBBBBBBBBDKKK........",
    "......KKKBBBBBBBBDKKKKKKKBBBBBBBBDKKK........",
    "......KKKBBBBBBBBDKKKKKKKBBBBBBBBDKKK........",
    "......KKKDBBBBBBDDKKK.KKKDBBBBBBDDKKK........",
    "......KKKKDDDDDDDKKKK.KKKKDDDDDDDKKKK........",
    ".......KKKKKKKKKKKKK...KKKKKKKKKKKKK.........",
    "........KKKKKKKKKKK.....KKKKKKKKKKK..........",
    ".........KKKKKKKKK.......KKKKKKKKK..........."
  ] };

  const pan = { x: 30, y: 27, rows: [
    "...................KKKKKKKK.",
    "..........KKKKKKKKKKKKKKKKKK",
    "....KKKKKKKKKKKKKKKKAAAAADKK",
    "...KKKKKKKKAAAAAAAAABBBBBDKK",
    "...KKDAAAAABBBBBBBBBBBBBDKKK",
    "...KKKBBBBBBBBBBBBBBBBBDDKK.",
    "....KKKBBBBBBBBBBBBBBBBDDKK.",
    ".KKKKKKKDBBBBBBBBBBBBBDDKKK.",
    "KKKKKDDDDDDBBBBBBBBBBDDDKK..",
    "KKDDDDDDDDDDDDDDDDDDDDKKKK..",
    "KKDDDDKKKKKDDDDDDDDDKKKKK...",
    "KKKKKKKKKKKKKKKKKKKKKKK.....",
    ".KKKKKK...KKKKKKKKKKK......."
  ] };

  const hand = { x: 29, y: 32, rows: [
    "....KKK....",
    "...KtttK...",
    "..KtttttK..",
    ".KtttttttK.",
    "KHtttttttHK",
    "KHtttttttHK",
    "KHHtttttHHK",
    ".KHHtttHHK.",
    "..KHHHHHK..",
    "...KHHHK...",
    "....KKK...."
  ] };

  const cake = { x: 36, y: 23, rows: [
    "....KKKKKKKKKK.....",
    "..KKTTTTTTTTTOKK...",
    ".KTTTGGGGGGGGTTOK..",
    "KTTIIGGGGGGGGTTTOK.",
    "KJTTTIIIIITTTTTOJJK",
    ".KJJTTTTTTTTTOJJJK.",
    "..KJJJJJJJJJJJJJK..",
    "...KKKKJJJJJKKKK...",
    ".......KKKKK......."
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
    const age = t - 6;
    const h = age >= 0 && age < 16 ? age * (16 - age) / 4 : 0;
    paint(chef);
    tilt(pan, 33, 36, t < 5 || t > 23 ? 0 : -0.15 * Math.cos((age + 1) * Math.PI / 9));
    tilt(cake, 45, 27, h ? age * Math.PI / 16 : 0, 0, -Math.round(h));
    paint(hand);
    return canvas;
  };
})();
return chef_16bit;
},
function(){
const treant_16bit = (() => {
  // 森の長老樹　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55"
  };

  const oak = { x: -2, y: 0, rows: [
    ".................KKKKKKKKKKK....................",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "...KKKKKKKKKKKKKKKHHHHHHHHHKKKKKKKKK............",
    "..KKKKLLLUUKKHHHHHOOOOOOOOOHHHHHKKKKKK..........",
    ".KKKLLLLLLLUHOOOOOOIIIIIIIOOOOOOHHHKKKK.........",
    ".KKLLLLLLLLLUOIIIIIIJJJJJIIIIIIOOOHHHKKK........",
    ".KKLLLLLLLLLUNNNJJJJTTTTTJJJJIIIIOOOHHKKK.......",
    ".KKLLLLLLLLLUNUUNNTHHHHHHTTTJJIIIIOOHHHKK.......",
    ".KKNLLLLLLLUNNUUUUNHHHHHHTTTTJJIIIIOOHHKK.......",
    ".KKKNNLLLUUNNUUUUUNNTTTTTTTTJJIIIIOOHHHKK.......",
    "..KKUNNNNNNNUUUUUUUNVTTTTJJJJIIIIOOOHHHKK.......",
    "..KKVUUNNNUUUUUUUUNNVJJJJIIIIIIOOOHHHHHKK.......",
    "..KKVUUUUUUUUUUUUUNVVIIIIIOOOOOOHHHHHHKKKKK.....",
    "..KKKVVUUUUUUUUUNNVVOOOOOOOHHHHHJJJHHHKKKKKK....",
    "...KKKVVVNNNNNNNVVVHHHHHHHHHJJJJJJJVVVVVVVKK....",
    "....KKKVVVVVVVVVVVOVVVJJJJHHJJJJJJVVLLLLLVKK....",
    ".....KKKKKVVVVVVVUUUUUVJJHHHJJJJJVLLLLLLVKKK....",
    "......KKKKKVUUUUUUUUUUUVJHHJJJJVVLLLLLVVVKK.....",
    ".........KKVVVUUUUUUUUUUVHHJJJVLLLLLVVVVKKK.....",
    ".........KKHVVVVUUUUUUUUVHHJJVLLVVVVVVVVKK......",
    ".........KKHVVVVVVVVVUUUUVKKVVVVVVVVVVVKKK......",
    ".........KKHHVVVVVVVVVVVVVVKKKKOYYYOKKKKK.......",
    ".....KKKKKKHHVVVVVVVGGGOKKKKKKOYYYYYOKKK........",
    "...KKKKKKKKHHHKKKKOGGGGGOKKKKKOOYYYOOKKK........",
    "..KKKKOOOJKHHHKKKKOOGGGOOKKKKKOOOYOOOKKK........",
    ".KKKOOOOOOOJHHKKKKOOOGOOOKKKKKKOOOOOKKKK........",
    ".KKOOOOOOOOOJHJKKKKOOOOOKKKKKKKKOOOKKHKK........",
    "KKKOOOOOOOOOJHJJKKKKOOOKKKKKKKKKKKKHHHKK........",
    "KKOOOOOOOOOOOJJJOOOJJJJHHHHJJJJHHHHHHHKK........",
    "KKOOOOOOOOOOOJJOOOOHHHHHHHHHHHHHHHHHHHKKK.......",
    "KKOOOOOOOOOOOJHOHHHHHHHHHKKKKKKKKHHHHHHKK.......",
    "KKOOOOOOOOOOOJHOOHHHHHHHOKKKKKKKKHHHHHHKK.......",
    "KKOOOOOOOOOOOJHOOOHHHHHHOOHHHHHHHHHHHHHKK.......",
    "KKHOOOOOOOOOJJHTTOHHHHHHOOHHHHHHHHHHHHHKK.......",
    "KKHOOOOOOOOOJJHTTOJHHHHHOOHHHHHHHHHHHHHKKK......",
    "KKKHOOOOOOOJJHTHHOJJHHHOOOHHHHHHHHHHHHHHKK......",
    ".KKHJJOOOJJJJHTHHHJJJHHOOHHHOHHHHHHHHHHHKK......",
    ".KKKHJJJJJJJHTTTHHHJJHHOOHHOOHHHJHHHHHHHKK......",
    "..KKHHHJJJHHHTTJJHHHJJHOOHHOOJHJJHHJHHHHKK......",
    "..KKKHHHHHHHTTTJJJHHHJHHHHOOJJJJHHHJHHHHKKK.....",
    "...KKKKHHHHHTTJJJJJHHHJHHJOOJJJHHHJJJHHHHKK.....",
    "....KKKKKHHTTTJJJJJJHHJHJJOOJJJHHJJJJHHHHKK.....",
    ".....KKKHJJTTJJJJJJJJJJJJOOOJHHJJJJJJHHHHKKK....",
    "....KKKHJJJTTJJJJJJJJJJJJOOJJHHHHJJJJHHHHHKKK...",
    "...KKKHJJJJJJJJJJJJJJJJJJOOJJHHHHHJJJJHHHHHKKK..",
    "..KKKJJJJJJJJJJJJHHHJJJJJOOJHHHHHHHHJJHHHHHHKK..",
    ".KKKJJJJJJJJJJJJHHHHJJJJJJJJHHHHHHHHHHHHHHHHKKK.",
    ".KKHHHJJJJJJJJHHHHHHJJJJJJJHHHHHHHHHHHHHHHHHHKKK",
    ".KKKHHHHHHJJHHHHHHHHJJJJJJJHHHHHHHHHHHHHHHHHHHKK",
    "..KKKKHHHHHHHHHHHHHHHJJJJJJHHHKKKHHHHHHHHHHKKKKK",
    "...KKKKKHHHHHHHHKKHHHJJJJJHHHHKKKKKHHHKKKKKKKKK.",
    ".....KKKKKHHKKKKKKKHHHHJJJHHHHKKKKKKKKKKKKKK....",
    ".......KKKKKKKKKKKKHHHHHHHHHHKKK..KKKKK.........",
    ".........KKKK....KKKHHHHHHHHHKK.................",
    "..................KKKKKKKKKKKKK.................",
    "...................KKKKKKKKKKK.................."
  ] };

  const twig = { x: 32, y: 7, rows: [
    "..........KKKKKKK...........",
    "........KKKKKKKKKKK.........",
    ".......KKKKNNNNNKKKK........",
    "......KKKUUUUUUUNNKKK.......",
    ".....KKKUUUUUUUUUNNKK.......",
    ".....KKUUUUUUUUUUUNKKKK.....",
    ".....KKUUUUUUUUUUUNVKKKK....",
    ".....KKUUUUUUUUUULLLUUKKK...",
    ".....KKVUUUUUUULLLLLLLUKKK..",
    ".....KKKVUUUUULLLLLLLLLUKKK.",
    "......KKVVVNNNLLLLLLLLLUNKK.",
    "......KKKVVVVVLLLLLLLLLUNKK.",
    ".......KKKKHVVNLLLLLLLUNNKK.",
    "........KKKKTTTNNLLLUUNNKKK.",
    "..........KKHTTHNNNNNNNKKK..",
    "..........KKHTTHOONNNHHKKKK.",
    ".........KKKHTTHHOOHHHHKKKKK",
    "........KKKHHTTHHOHHHJJJJJKK",
    "......KKKKHOHHHHHJJJJJJJJJKK",
    ".....KKKKOOOOJJJJJJJJJJJJJKK",
    "....KKKHOOOJJJJJJJJJJJJJJJKK",
    "..KKKKHOOOOJJJJJJJJJJJJJKKKK",
    ".KKKKOOOOOOJJJJJJJJJKKKKKKK.",
    "KKKHOOOOOOHJJJJJKKKKKKKKK...",
    "KKHOOOOOOHHHHHHKKKKKK.......",
    "KKHOOOOHHHHHHHKKK...........",
    "KKHOOOHHHHHHKKKK............",
    "KKHHHHHHHHHKKKK.............",
    "KKHHHHHHHHKKK...............",
    "KKHHHHHHKKKK................",
    "KKKKKKKKKKK.................",
    ".KKKKKKKK..................."
  ] };

  const leaf = { x: 44, y: 10, rows: [
    "......KK...",
    ".....KNNKK.",
    "...KKNNNNNK",
    "..KNNNNLNNK",
    ".KNNNLLNNK.",
    "KNNLLNNNNK.",
    ".KNNNNNNK..",
    ".KNNNNNNK..",
    "..KNNNKK...",
    "...KKK....."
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
    const stretch = Math.max(0, Math.sin(t * Math.PI / 36));
    paint(oak);
    tilt(twig, 36, 33, 0.27 - 0.61 * stretch);
    if (t >= 13 && t <= 44) {
      const age = t - 13;
      tilt(leaf, 49, 15, age / 6, Math.round(4 * Math.sin(age / 3)), age - 3);
    }
    return canvas;
  };
})();
return treant_16bit;
},
function(){
const otterhound_16bit = (() => {
  // 名犬の配達　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", Q: "#0b5263",
    c: "#258ee8"
  };

  const tail = { x: -1, y: 14, rows: [
    "......KKK...........",
    "....KKKKKK..........",
    "..KKKKKHKK..........",
    ".KKKKHHFKKK.........",
    ".KKHHFFFHKK.........",
    ".KKFFFFFFKKK........",
    ".KKFFFFFFHKK........",
    "KKKFFFFFFFKKK.......",
    "KKHFFFFFFFHKK.......",
    "KKHFFFFFFFFKKK......",
    "KKHHFFFFFFFHKKKKK...",
    "KKKHHFFFFFOHHKKKKKK.",
    ".KKHHHOFOOOHHHHHKKKK",
    ".KKKHHOOOOOOOHHHHHKK",
    "..KKHHHOOOOOOOOHHHKK",
    "..KKKHHOOOOOOOOOHHKK",
    "...KKHHHOOOOOOOOHKKK",
    "...KKKHHOOOOOOOOHKK.",
    "....KKHHHHOOOOOHHKK.",
    "....KKKKHHHHHOOHHKK.",
    ".....KKKKKKHHHHHKKK.",
    ".......KKKKKKKHHKK..",
    "..........KKKKKKKK..",
    ".............KKKK..."
  ] };

  const dog = { x: 5, y: -1, rows: [
    ".......................KKKKKKKKK................",
    "...................KKKKKKKKKKKKKKKK...KKKKK.....",
    ".................KKKKKKKJJFFJJJKKKKKKKKKKKKK....",
    "...........KKKKKKKKKOOOFFFFFOOOJJJKKKKKJJJKKK...",
    ".........KKKKKKKKKOOOOOFFFFFFOOOOJJJKKJJJJJKKK..",
    "........KKKKJJJKOOOTTTTTFFFFFOOOOOOJJJJJJJJJKK..",
    ".......KKKJOOOJJJOTTTTTTFFFFFOOOOOOOJJJJJJJJKKK.",
    ".......KKOOOOOOOJHTTTTTTFFFFFFOOOOOOJJJJJJJJJKK.",
    "......KKKOOOOOOOJJTTTTTTFFFFFFTOOOOOJJJJJJJJJKK.",
    ".....KKKOOOOOOOOOJJTTTTTTFFFFFTOOOOOJJJJJJJJJKKK",
    ".....KKOOOOOOOOOOOJTTTTTTFFFFFFTOOOHJJJJJJJJJHKK",
    ".....KKOOOOOOOOOOOJHTTTTTFFFFFFOOOOHJJJJJJJJJHKK",
    ".....KKOOOOOOOOOOOJJTTTTTFFFFFFOOOOHJJJJJJJJJHKK",
    "....KKKOOOOOOOOOOOJJTTTTTTFFFFFFOOOHJJJJJJJJJHKK",
    "....KKOOOOOOOOOOOOOJTTKKKTFFFFFFOOOKKKJJJJJJJHKK",
    "....KKOOOOOOOOOOOOOJHKKWWKFFFFFFFOKKWWKJJJJJJKKK",
    "....KKOOOOOOOOOOOOOJHKKWWKFFFFFFFFKKWWKJJJJJHKK.",
    "....KKOOOOOOOOOOOOOJHKKKKKFFFFFFFFKKKKKJJJJJHKK.",
    "....KKOOOOOOOOOOOOOJHKKKKKFFFFFFFFKKKKKKKJJHKKK.",
    "....KKHOOOOOOOOOOOJJHKHHHKFFFFFFFFFFKKSSSKKHKK..",
    "....KKHOOOOOOOOOOOJJHOKKKFFFFFFFFFFKKKSSSKKKKK..",
    "....KKHOOOOOOOOOOOJJHOOFFFFFFFFFFFFKKKKKKKKKKK..",
    "....KKKOOOOOOOOOOOJPPPPPFFFFFFFFFFFKKKKKKKKKKKK.",
    ".....KKHOOOOOOOOOJJPPPPPFFFFFFFFFFFFKKKKKKKFFKKK",
    ".....KKHJOOOOOOOJJJHOOFIFFFFFFFFFFFFFFKKKFFFFIKK",
    ".....KKHJOOOOOOOJJJHOFFIFFFFFFFFFFFFFFFFFFFFFIKK",
    "....KKKKHJJOOOJJJJHJJJFIIFFFFKKKKFFFFFFFFFFFIIKK",
    "...KKKKOHHJJJJJJJHHJJJJJIIFFFKKKKKKKKKFFFFFIIKKK",
    "..KKKOOOTHJJJJJJJHHJJJJJJIIIFFFFKKKKKKKKKIIIKKK.",
    "..KKOOOTTHHHJJJHHHHHHJJJJJIIIIIIFFFFFKKKKIIKKK..",
    ".KKKOOTTTTHHHHHHHccHHHHHJJJJIIIIIIIIIIIIIKKKK...",
    ".KKOOOTTTTTTHHHccccccHHHHHHHHHHHIIIIIKKKKKKK....",
    ".KKOOOTTTTTTTTTQQQcccYYYQHHHHHIIIKKKKKKKKK......",
    "KKKOOOOTTTTTTTTTTIQQYYYYYccQQQQQIIKKKK..........",
    "KKHOOOOOTTTTTTTTTIIOYYYYYOccccQQQQKK............",
    "KKHOOOOOOTTTTTTTTIIOYYYYYOccccccQQKK............",
    "KKHOOOOOOOOOOOOOOIIOOYYYOOQQQcccQQKK............",
    "KKHOOOOOOOOOOOOOOIIIOOOOOIIIIQQQQQKK............",
    "KKHJOOOOOOOOOOOOOOIIIOOOIIIIIIIIIKKK............",
    "KKKHOOOOOOOOOOOOOOIIIIIIIIIIIIIIIKK.............",
    ".KKHJOOJJJJJJOOOOOIIIIIIIIIIIIIIIKK.............",
    ".KKKHJJIIIIIJJOOOOOIIIIIIIIIIIIIKKK.............",
    "..KKHHIIIIIIIJHOOOOIIIIIIIIIIIIIKKK.............",
    "..KKKHIIIIIIIJHOOOOOIIIIIIIIIIIJHKK.............",
    "...KKHIIIIIIIJHJJJJJJJIIIIIIIIIJHKK.............",
    "...KKHIIIIIIIJHJJJJJJJHIIIIIIIIJHKK.............",
    "...KKHIIIIIIIJHJJJJJJHHIIIIIIIIJHKK.............",
    "...KKHIFFFFFFFHHHHHHHHHIIFFFFFFFHKK.............",
    "...KKHIFFFFFFFHHHHHHKKHIIFFFFFFFHKK.............",
    "...KKHJFFFFFFFHKKKKKKKHIIFFFFFFFHKK.............",
    "...KKKHJJJJJJHKKKKKKKKHJIFFFFFFFHKK.............",
    "....KKKHHHHHHKKK....KKKHJJJJJJJHKKK.............",
    ".....KKKKKKKKKK......KKKHHHHHHHKKK..............",
    "......KKKKKKKK........KKKKKKKKKKK...............",
    ".......................KKKKKKKKK................"
  ] };

  const news = { x: 24, y: 22, rows: [
    "....KKK........................",
    "...KSSSK.......................",
    "..KAAAAAKKKKKK.................",
    ".KACCBAAAWWWWWKKKKKK...........",
    ".KCCBBBAAWWWWWRRWWWWKKKKKK.....",
    "KBABWWBBABWWWWRRWWWWWWWWWWKKKK.",
    "KBABWWBBABWWWWRRWSSSSSWWWWWWWWK",
    "KBABBBBBABWWWWRRWWWWWWSSSSSWWWK",
    ".KBABBBABWWWWRRRWSSSSSWWWWWWWWK",
    ".KBBSBSBBAAAARRWWWWWWWSSSSSWWAK",
    "..KBBBBBAAAAARRAAAAWWWWWWWWWWAK",
    "...KBBBAAAAAARRAAAAAAAAAAWWWWK.",
    "....KKKKKKKKKRRAAAAAAAAAAAAAAK.",
    ".............KKKKKKAAAAAAAAAAK.",
    "...................KKKKKKAAAAK.",
    ".........................KKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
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
    const beat = Math.sin(t * Math.PI / 4);
    tilt(tail, 14, 30, 0.34 * beat);
    paint(dog);
    tilt(news, 40, 28, 0.07 * Math.sin(t * Math.PI / 8));
    return canvas;
  };
})();
return otterhound_16bit;
},
function(){
const boomerang_16bit = (() => {
  // 飛鳥のブーメラン　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a"
  };

  const wood = { x: -1, y: -2, rows: [
    "......KKKKKK.......................................",
    ".....KKKKKKKKKKKK..................................",
    "....KKKMMMMKKKKKKKK................................",
    "...KKKMMMEEMMMMMKKKKK..............................",
    "..KKKMMEERREEEEMMMKKKK.............................",
    ".KKKMEERRRRRRRREEMMMKKKK...........................",
    ".KKMERRRRRPPRRRRRREMMKKKKK.........................",
    ".KKMMERRRRPPPPRRRYGGGMMKKKK........................",
    ".KKKMERRRRRPPPPPYGGGGOOMMKKKK......................",
    "..KKMMERRRRRRPPYGGGGGOOEMMKKKK.....................",
    "..KKKMERRRRRRRYPGGGGOOOREMMMKKKK...................",
    "...KKMMERRRRRRYGGGGOOORRRREMMKKKKK.................",
    "...KKMMERRRRRYGGGGGOOPWRRRREMMMKKKK................",
    "...KKKMMERRRYGGGGGOOOWWWWRRRREMMMKKKK..............",
    "....KKMMMEEYRGGGGOOORWWWWWPRRREEMMKKKKK............",
    "....KKKMMMMEGGGGOOORWWWWWWWPPRRREMMMKKKK...........",
    ".....KKKKMMGGGGGOORWWWWWWWWWWPRRRREMMMKKKK.........",
    "......KKKKKGGGGOOORRWWWWWWWWWWPPRRREMMMKKKKK.......",
    "........KKKGGGOOORRRRWWWWWWWWWWWPPRRREMMMKKKK......",
    ".........KKKKOOOMRRRRRWWRWWWWRRWWPPPRREEMMMKKK.....",
    "..........KKKKKKMMMRRRRWRRRWWRRRRPPPPPRREMMMKKK....",
    "............KKKKKMMMRRRRRRRRRWRRRRRPPPPRREEMMKKK...",
    "...............KKKKMMRRRRRRRRRRRRRRRRPPRRRREMMKKK..",
    "................KKKKKMMRRRRRRRRRRRRRROOORRRREMMKKK.",
    "..................KKKKKMRRRRRRRRRRGGGGGGGORREEMMKKK",
    "....................KKKKMRRRRRRRRRGYYRRRGOORREEMMKK",
    "......................KKKKMRRRRRRGGYPPPRRGORREEEMKK",
    ".......................KKKKKRRRRRGGMPPPRRMOHREEEMKK",
    "......................KKKKMMMRRRRGGMPPPRRMOHEEEEMKK",
    ".....................KKKKMMMRRRRPHGMMRRRMMOHEEEMMKK",
    "....................KKKMMMERRRPPPPGGMMMMMOHEEEEMMKK",
    "..................KKKKMMMRRRRPPPPRHHHMMMHHHEEEMMMKK",
    ".................KKKKMMERRRPPPPRRRRHHHHHHHEEEMMMKKK",
    "...............KKKKMMMERWRPPPPRWRRRRRHHHEEEEMMMKKK.",
    "..............KKKKMMERRWWPPPRWWRRRRRRRREEEEMMMKKK..",
    "............KKKKMMMERRWWWPPWWWRRRRRRRREEEMMMKKKK...",
    "...........KKKKMMMRRRWWWPWWWWWRRRRRREEEEMMMKKKK....",
    "..........KKKMMMERRRWWWWWWWWWRRRRREEEEEMMMKKK......",
    "........KKKKMMOOORPWWWWWWWWWRRRREEEEEEMMMKKK.......",
    ".......KKKKMMEOOOOPPWWWWWWWRRREEEEEEMMMKKKK........",
    ".....KKKKMMMGGGOOOPRRWWWWWRREEEEEEMMMKKKKK.........",
    "....KKKKMMERGGGGOOORRWWWRREEEEEEMMMMKKKK...........",
    "...KKKMMMERYGGGGOOOORRWREEEEEEMMMMKKKK.............",
    "...KKMMERRRRYGGGGOOORRREEEEEEMMMMKKKK..............",
    "..KKKMERRRRRYGGGGGOOOEEEEEEMMMMKKKK................",
    "..KKMMERRRRRRYGGGGOOOOEEEMMMMKKKKK.................",
    ".KKKMEERRRRRRRYGGGGOOOEMMMMMKKKK...................",
    ".KKMMEEERRRRRRRYGGGGOOOMMMKKKK.....................",
    "KKKMMEEERRRRREEYGGGGOOOMKKKKK......................",
    "KKMMEEEERRREEEEEYGGGGOOKKKK........................",
    "KKMMEEEEREEEEEEEMGGGGKKKK..........................",
    "KKKMMMEEEEEEEEMMMMGGGKKK...........................",
    ".KKKMMMMMMEEMMMMMMKKKKK............................",
    "..KKKKMMMMMMMMMMKKKKKK.............................",
    "...KKKKMMMMMKKKKKKK................................",
    ".....KKKKKKKKKKKK..................................",
    "......KKKKKKK......................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 13, 1, 1);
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
    const turn = Math.min(1, Math.max(0, (t - 4) / 25));
    tilt(wood, 19, 26, turn * Math.PI * 4);
    return canvas;
  };
})();
return boomerang_16bit;
},
function(){
const pear_16bit = (() => {
  // 洋梨のしずく　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", O: "#ca7026",
    T: "#ea9647", Y: "#fff28a", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", b: "#2a56ae",
    d: "#64ceff"
  };

  const fruit = { x: -1, y: -1, rows: [
    "...........................KKKKK.......................",
    ".................KKKKKK...KKKKKKK......................",
    "............KKKKKKKKKKKKK.KKHHHKK......................",
    ".........KKKKKKKKKVVVVKKKKKKOHHKKK.....................",
    "........KKKKKVVVVVNNNVVVKKKKHOHHKK.....................",
    ".......KKKVVVVNNNNNNNNNNVVVKHOHHKKK....................",
    "......KKKVVNNNNNNUUUNNNNNNNVVHOHHKKKKK.................",
    ".....KKKVVNNNNNUUUUULLNNNNNNNVVHHVKKKKKK...............",
    "....KKKVVNNNUUUUUULLNNNNNNNNVVHOHVNVVKKKK..............",
    "....KKVVNNUUUUULLLNNNNNNNNVVKVHOHHNUUVVKK..............",
    "...KKKVNNNUULLLNNNNNNNNNVVVKVVHHHHLLUNVKKK.............",
    "..KKKVNNNNLLNNNNNNNNNNNVVVKVVUUHHHHLUNNVKK.............",
    ".KKKVNNNLLNNNNNNNNNNNVVVKKKVNULHHHHLUUNVKK.............",
    "KKKVNNNNNNNNNNNNNNNVVVVKKKVVNULLHHHLUUNNKK.............",
    "KKVVVVVVVVNNNNNNNVVVVKKKKKVNULLLHHHLUUNNKKK............",
    "KKKKKKVVVVVVVVVVVVVKKKKKKKVNULLLLLLLUUNNVKK............",
    ".KKKKKKKKKKKKVVVVKKKKK.KKKVNULLLLLLLUUUNVKK............",
    ".....KKKKKKKKKKKKKKK...KKVVNULLLLLLUUUUNNKKK...........",
    "............KKKKKK.....KKVNULLLLLLLUUUUNNVKK...........",
    ".......................KKVNULLLLLLLUUUUNNVKK...........",
    "......................KKKVNULLLLLLLUUUUUNVKK...........",
    "......................KKVVNLLLLLLLLUUUUUNNKKK..........",
    ".....................KKKVNULLLLLLLLUUUUUNNVKK..........",
    "....................KKKVVNLLLLLLLLLUUUUUUNVKKK.........",
    "...................KKKVVNLLLLLLLLLLLUUUUUUNVKKK........",
    "..................KKKVVNULLLLLLLLLLLLUUUUUUNVKKK.......",
    ".................KKKVNNULLLLLLLLLLLLLUUUUUUNNVKKK......",
    "................KKKVNNULLYYYLLLLLLLLLLUUUUUUNNVKKK.....",
    "...............KKKVNNULYYYYYYYLLLLLLLLLUUUUUUNVVKKK....",
    "..............KKKVNNUYYYYYYYYYYYLLLLLLLLUUUUUUNVVKKK...",
    "..............KKVVNUYYYYWWWFYYYYYLLLLLLLLUUUUUNNVVKKK..",
    "..............KKVVNUYYYYWWWFYYYYYLLLLLLLLUUUUUUNNVVKK..",
    "..............KKVNNYYYYYFFFFYYYYYYLLLLLLLLUUUUUNNNVKK..",
    ".............KKKVNUYYYYFFFFYYYYYYYLLLLLLLLLUUUUNNNVKK..",
    ".............KKVVNUYYYFFFFFYYYYYYYLLLLLLLLLUUUUUNNVKKK.",
    ".............KKVVNYYYYFFFFYYYYYYYYYLLLLLLLLUUUUUNNNVKK.",
    ".............KKVVNYYYFFFFYYYYYYYYYYLLLLLLLLUUUUUNNNVKK.",
    ".............KKVNUYYYFFFFYYYYYYYYYYLLLLLLLLNNUUUNNNVKK.",
    ".............KKVNUYYYFFFYYYYYYYYYYYLLLLLLLLNNUUUUNNVKK.",
    "............KKKVNLYYYYYYYYYYYYYYYYYLLLLLLLLLUUUUUNNVKK.",
    "............KKVVNLLYYYYYYYYYYYYYYYLLLLLLLLLLUUUUUNNNKKK",
    "............KKVNULLYYYYYYYYYYYYYYYLLLLLLLLLLUUUUNNNNVKK",
    "............KKVNUULYYYYYYYYYYYYYYYLLLLLLLLLUUUUUNNNNVKK",
    "............KKVNUULLYYYYYYYYYYYYYLLLOOLLLLUUUUUNNNNVVKK",
    "............KKKVNULLYYYYYYYYYYYYYLLLOOLLLUUUUUUNNNNVVKK",
    ".............KKVNUULLYYYYYYYYYYYLLLLLLLLLUUUUUUNNNVVKKK",
    ".............KKVVNULLLLYYYYYYYLTTLLLLLLLUUUUUUNNNNVVKK.",
    ".............KKKVVUUULLLLYYYLLLTTLLLLLLUUUUUUUNNNVVKKK.",
    "..............KKVVNUUUULLLLLLLLLLLLLLLUUUUUUUNNNVVVKK..",
    "..............KKVVVUUUUUULLLLLLLUUUUUUUUUUUUUNNNVVKKK..",
    "..............KKKVVNNUUUUUUUUUUUUUUUUUUUUUNNNNNVVKKK...",
    "...............KKVVVNNNUUUUUUUUUUUUUNNNNNNNNVVVVVKK....",
    "...............KKKVVVVVVNUUUUUNNNNNNNNNNVVVVVVVVKKK....",
    "................KKKKVVVVVVVVVVNNNNNNVVVVVVVVVVKKKK.....",
    ".................KKKKKVVVVVVVVKKKVVVVVVVVVVKKKKKK......",
    "...................KKKKKVVVKKKKKKKKKVVVKKKKKKKK........",
    ".....................KKKKKKKKKK.KKKKKKKKKKKK...........",
    ".......................KKKKK.......KKKKK..............."
  ] };

  const drop = { x: 0, y: 13, rows: [
    ".....K.....",
    "....KbK....",
    "....KbbK...",
    "...KbdbK...",
    "...KdddbK..",
    "..KbdddbK..",
    "..KdddddbK.",
    ".KbWWdddbK.",
    ".KdWWddddbK",
    "KbbWWddddbK",
    ".KbdddddbK.",
    ".KbbbddbbK.",
    "..KbbbbbK..",
    "...KKKKK..."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(fruit);
    if (t < 36) {
      const rows = Math.min(drop.rows.length, 4 + Math.floor(t / 2));
      const fall = Math.round(Math.max(0, t - 22) ** 2 / 6);
      for (let j = 0; j < rows; j++) {
        const row = drop.rows[drop.rows.length - rows + j];
        for (let i = 0; i < row.length; i++) dot(drop.x + i, 15 + j + fall, row[i]);
      }
    }
    return canvas;
  };
})();
return pear_16bit;
},
function(){
const submarine_16bit = (() => {
  // 黄色い潜水艇　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", a: "#202e63",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const tube = { x: 24, y: -2, rows: [
    "....KKKKKKKKKKKKKKKK.",
    "...KKKKKKKKKKKKKKKKKK",
    "..KKKAAAAAAAAADDDDDKK",
    ".KKKACCCCCCCCCDDDDDKK",
    "KKKASSSSSSSSSSDDdddKK",
    "KKDSSSSSSSSSSSDDdddKK",
    "KKDSSSSSSSSSSSDDdddKK",
    "KKDASSSSSSSSSSDDdddKK",
    "KKKDASSSSSSSSSDDdddKK",
    "KKBADAAAAAAAAADDDDDKK",
    "KKBAADDDDDDDDDDDDDDKK",
    "KKBAAAASBKKKKKDDDDDKK",
    "KKBAAAASBKKKKKKKKKKKK",
    "KKBAAAASBKK..KKKKKKK.",
    "KKRRRRRRRKK..........",
    "KKRRRRRRRKK..........",
    "KKRRRRRRRKK..........",
    "KKBAAAASBKK..........",
    "KKBAAAASBKK..........",
    "KKBAAAASBKK..........",
    "KKBAAAASBKK..........",
    "KKBSAASSBKK..........",
    "KKKBSSSBKKK..........",
    ".KKKBBBKKK...........",
    "..KKKKKKK............",
    "...KKKKK............."
  ] };

  const body = { x: 2, y: 12, rows: [
    "...................KKKKKKKKKKKKKKKK....................",
    "..................KKKKKKKKKKKKKKKKKK...................",
    ".................KKKOOOOOOOOOOOOOOKKK..................",
    "................KKKOYYYYYYYYYYYYYYOKKK.................",
    "...............KKKOIIIIIIIIIIIGGGGOOKKK................",
    "......KKK.....KKKOGIIIIIIIIIIIGGGGGOOKKK...............",
    ".....KKKKKK...KKHGGGGGGGGGGGGGGGGGGGOHKKK..............",
    ".....KKHKKKKK.KKHGGGGGGGGOOOOOOOOOOOOHKKKKKK...........",
    ".....KKHHHKKKKKKHGGGGGGGGGGGGGGGGGGGGOOOKKKKKK.........",
    ".....KKHHHHHKKKKHGGGGGGGGGGGGGGGGGGGGGGGOOOKKKKK.......",
    ".....KKGHHHHHKKGGGGGYIIIIIIIIIIIIIIIIGGGGGOOOKKKK......",
    ".....KKGGHHHHHGGGYYYYIIIIIIIIIIIIIIIIGGGGGGOOOOKKK.....",
    "....KKKGGGHHHGGYYYYYYYYYYYYYYYYYYYGGGGGGGGGGOOOOKKK....",
    "....KKHHGGGGGGYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGGOOOOKKK...",
    "....KKHHGGGGGGYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGGGOOOOKKK..",
    "....KKHHGGGGGYBBBBBYYYYYYYYYBBBBBYYYGGGGGGBBBBBOOOOKK..",
    "....KKHHGGGGSSSSSSSBYYYYYYSSSSSSSBYGGGGGSSSSSSSBOOOKKK.",
    "...KKKHHGOGSSSScccSSBYYYYSSSScccSSBGGGGSSSScccSSBOOOKK.",
    "..KKKKHHGOGSSSdddccSBBYYYSSSdddccSBBGGGSSSdddccSBBOOKKK",
    ".KKKSSSSSSSSSdnnddccSBYYSSSdnnddccSBGGSSSdnnddccSBOOHKK",
    "KKKSCCCCCCSSacdddcccaBHYSSacdddcccaBHGSSacdddcccaBHOHKK",
    "KKBSAAAAASSBacccccccaBHGSSacccccccaBHGSSacccccccaBHOHKK",
    "KKKBSSSSSSBSaacccccaaBHGHSaacccccaaBHGHSaacccccaaBHOHKK",
    ".KKKBBBBBBOSSaacccaaBHGGGSSaacccaaBHGGGSSaacccaaBHOOHKK",
    "..KKKKKHHHOHSSaaaaaBHHGGGHSSaaaaaBHHGGGHSSaaaaaBHHOHKKK",
    "...KKKKKHHOOHHBaaaBHHGGGGGHHBaaaBHHGGGGGHHBaaaBHHOOHKK.",
    "......KKHHHOOHHHHHHHGGGGGGGHHHHHHHGGGGGGGHHHHHHHOOHKKK.",
    "......KKHHHHOOOHHHGGGGGGGGGGGHHHOOOOOOOOOOOHHHOOOHHKK..",
    "......KKHHGHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHKKK..",
    "......KKKHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK...",
    ".......KKHHHKHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKK....",
    ".......KKHKKKKKHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKKK.....",
    ".......KKKKKKKKKHHHHHOOOOOOOOOOOOOOOOOOOOOOOHKKKK......",
    "........KKK...KKKKKHHHOOOOOOOOOOOOOOOOOOOOKKKKK........",
    "...............KKKKKKHHOOOOOOOOOOOOOOOOOKKKKKK.........",
    "..................KKKKKKKKKHHHHHHHKKKKKKKKK............",
    "....................KKKKKKKKKKKKKKKKKKKKK..............",
    "..........................KKKKKKKKK...................."
  ] };

  const propeller = { x: 1, y: 21, rows: [
    "....K....",
    "..KKEK...",
    ".KPPPRK..",
    ".KPPPRRK.",
    ".KPPPRRK.",
    "KMPPPRRMK",
    "KMPPPRRMK",
    "KMRRRRRMK",
    "KMRRRRRMK",
    "KMRGGGRMK",
    ".KYYYGGK.",
    "KHYYYGGHK",
    "KHYYYGGHK",
    "KHHGGGHHK",
    ".KHHHHHK.",
    "KMPHHHRMK",
    "KMPPPRRMK",
    "KMRRRRRMK",
    "KMRRRRRMK",
    "KMRRRRRMK",
    ".KMRRRMK.",
    ".KMMEMMK.",
    "..KMMMK..",
    "...KMK...",
    "....K...."
  ] };

  const bubble = { x: -2, y: -2, rows: [
    ".ccc.",
    "cnncc",
    "cnn.c",
    "cc.cc",
    ".ccc."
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
    const y = Math.round(1.5 * Math.sin(t * Math.PI / 24));
    const lift = Math.max(0, Math.sin(t * Math.PI / 24));
    paint(tube, 0, y + 6 - Math.round(7 * lift));
    paint(body, 0, y);
    tilt(propeller, 5, 33, 0.32 * Math.sin(t * Math.PI / 2), 0, y);
    const age = t % 12;
    if (age > 1) paint(bubble, 3 - Math.floor(age / 2), 31 - age);
    return canvas;
  };
})();
return submarine_16bit;
},
function(){
const cherryblossom_16bit = (() => {
  // 桜の花　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", m: "#981859", r: "#de4180",
    p: "#ff90b5", u: "#ffcedc"
  };

  const leaves = { x: 23, y: 27, rows: [
    "....................KKKKKKKK..",
    ".............KKKKKKKKKKKKKKKK.",
    "..........KKKKKKKKKKKVVVVVVKK.",
    "......KKKKKKKKVVVVVVVVVVVVVKK.",
    "...KKKKKKKKVVVVVVVVVNNNNNVVKK.",
    ".KKKKKKVVVNNNNNNNNNNNNNNNVVKK.",
    "KKKKVNNNNNNNNNNNNNNNNLLNNVVKKK",
    "KKVVVVNNNNNNNNNNNNNLLUUUNNVVKK",
    "KKVVVVNNNNNNNNNNNLLNUUUUNNVVKK",
    "KKKVVVVNNNNNNNNLLNNUUUUUNNVVKK",
    ".KKVVVVNNNNNNLLNNNUUUUUNNVVVKK",
    ".KKKVVVVNNNLLNNNNUUUUUNNVVVVKK",
    "..KKVVVVVNNNNNNNUUUUUNNVVVVKKK",
    "..KKKVVVVNNNNNNUUUUUNNNVVVKKK.",
    "...KKVVVVVNNNNUUUUUNNNVVVKKK..",
    "...KKKVVVVVNNUUUUUNNNVVVKKK...",
    "....KKVVVVVNUUUUUNNNVVKKKK....",
    "....KKKVVVVVUUUUNNNVVKKKK.....",
    ".....KKKKVVVUUUNNVVVKKK.......",
    "......KKKKVVVNNVVVVKKK........",
    "........KKKVVVVVVKKKK.........",
    ".........KKKKVVKKKKK..........",
    "..........KKKKKKKK............",
    "............KKKK.............."
  ] };

  const petal = { x: 15, y: 0, rows: [
    "........K......K.......",
    "......KKmK....KmK......",
    "....KKmmmmK..KmrmKK....",
    "...KmmmpmmK.KmrrpmmK...",
    "...KmmpupmmKKrrpurmmK..",
    "..KmmruWupmKmppWuurmK..",
    "..KmmpuWWupmpuWWuurmmK.",
    ".KmmpuWWWWupuWWWuuurmK.",
    ".KmrpuWWWWWuWWWWuuurrK.",
    "KmrruWWWWWWWWWWWWuuurmK",
    "KmrruWWWWWWWWWWWWuuurmK",
    "KmruuWWWWWWWWWWWWuupmmK",
    "KmrpuuWWWWWWWWuuWuurmmK",
    "KmmpuuWWWWWWWWuuuuprmK.",
    ".KmppuWWWWWWWuuuuuprmK.",
    ".KmrpuuuWWWWWuuuuprmmK.",
    ".KmrppuuuuppuuuuuprmmK.",
    ".KmrrpuuuuppuuuuprrmK..",
    ".KmmrppuuupppuuurrmmK..",
    ".KmmmrpuuuuppuurrrmmK..",
    "..KmmrrppuuppuurrmmK...",
    "...KmmrppppppurrmmmK...",
    "....KmmrpppppprrmmK....",
    ".....KmmppprpprmmK.....",
    ".....KmmmprrppmmmK.....",
    "......KmmrrrppmmK......",
    ".......KmmrrrmmK.......",
    "........KmmrmmmK.......",
    ".........KmmmmK........",
    "..........KKKK........."
  ] };

  const center = { x: 18, y: 18, rows: [
    "...Y.............",
    "..YYY.ppppp...Y..",
    ".YYYYYpppppppYYY.",
    "..YYYpppppppYYYYY",
    "..rYGppYYYpppYYY.",
    "..pppGFFFYYpGpY..",
    "..pppFFFFFYYppp..",
    ".rppOYFFFYYYOppr.",
    ".rppOYYYYYYYOppr.",
    ".rppOOYYYYYOOppr.",
    "..YpGOOYYYOOppY..",
    ".YYYppOOOOOpGYYY.",
    "YYYYYppOOOppYYYYY",
    ".YYYrrppppprrYYY.",
    "..Y.rrrrrrrrr.Y..",
    ".......rrr......."
  ] };

  const bud = { x: 14, y: 8, rows: [
    ".........KKKKKKK.........",
    ".......KKKKKKKKKKK.......",
    "......KKKKrrrrrKKKK......",
    ".....KKKrppppprrrKKK.....",
    "....KKKppppppppprrKKK....",
    "...KKKuuuuuuupppprrKKK...",
    "..KKKuuuuuuuuupppprrKKK..",
    "..KKpuuuuuuuuuppppprmKK..",
    ".KKKuuuuuuuuuuupppprrKKK.",
    ".KKpuuuuuuuuuuuppppprrKK.",
    ".KKpuuuuuuuuuuuppppprrKK.",
    ".KKppuuuuuuuuuppppprrrKK.",
    "KKKrpuuuuuuuuuppppprrrKKK",
    "KKmrrpuuuuuuuppppprrrrmKK",
    "KKmprrppppppppppprrrrrmKK",
    "KKmprrrppppppppprrrrrrmKK",
    "KKmprrrrrpppppprrrrrrrmKK",
    "KKmpprrrrrpppprrrrrrrrmKK",
    "KKKrprrrrrrppprrrrrrrrKKK",
    "KKUmpprrrrrrprrrrrrrrmKK.",
    "KKKUrprrrrrrrrrrrrrrrmKK.",
    ".KKUUUrrrrrrrrrrrrrrrUKK.",
    ".KKKUUUrrrrrrrrrrrrUUKKK.",
    "..KKUUUUrrrrrrrrrUUUUKK..",
    "..KKKUUUUUrrrrrUUUUUKKK..",
    "...KKUUUUUUrrUUUUUUUKK...",
    "...KKKUUUUUUUUUUUUUKKK...",
    "....KKUUUUUUUUUUUUKKK....",
    "....KKKUUUUUUUUUUUKK.....",
    ".....KKKKUUUUUUUUKKK.....",
    "......KKKKKUUUUUUKK......",
    "........KKKKKKUUKKK......",
    "..........KKKKKKKK.......",
    ".............KKKK........"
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
    const t = frame % 64;
    const time = (t + 24) % 64;
    paint(leaves);
    if (time < 7) paint(bud);
    else {
      const spread = Math.min(1, (time - 7) / 13);
      for (let i = 0; i < 5; i++) {
        const angle = (i - 2) * Math.PI * 0.4 * spread;
        const fall = i === 4 ? Math.max(0, time - 47) : 0;
        tilt(petal, 26, 26, angle - fall * 0.04, Math.round(fall / 2), Math.round(fall * 0.82));
      }
      paint(center);
    }
    return canvas;
  };
})();
return cherryblossom_16bit;
},
function(){
const bonfirework_16bit = (() => {
  // 打ち上げ花火　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", M: "#7e1933", R: "#f43c49", J: "#aa5128",
    G: "#ffbf2f", Y: "#fff28a", o: "#ff6b22"
  };

  const star = { x: 23, y: 20, rows: [
    "..JJJJJ..",
    ".JGGGGGJ.",
    "JGYWWWYGJ",
    "JGWWWWWGJ",
    "JGWWWWWGJ",
    "JGWWWWWGJ",
    "JGYWWWYGJ",
    ".JGGGGGJ.",
    "..JJJJJ.."
  ] };

  const spark = { x: -1, y: -1, rows: [
    "..MMM..",
    ".MRRRM.",
    "MRGYGRM",
    "MRGYGRM",
    "MRGGGRM",
    ".MRRRM.",
    "..MMM.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 6, 1, 1);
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
    const t = frame % 48;
    const age = (t + 30) % 48;
    if (age < 16) {
      for (let i = 0; i < 10; i++) {
        const y = 51 - age * 2 + i;
        if (y < 56) disk(27, y, i < 4 ? 1 : 0, i < 4 ? "G" : "o");
      }
      paint(star, 0, 27 - age * 2);
    } else {
      const u = age - 16;
      if (u < 18) paint(star);
      for (let j = 0; j < 18; j++) {
        const angle = j * Math.PI / 9;
        const radius = (j % 2 ? 25 : 17) * (1 - (1 - u / 32) ** 3);
        for (let k = 3; k >= 0; k--) {
          const r = Math.max(0, radius - k * 2);
          const x = 27 + Math.round(r * Math.cos(angle));
          const y = 24 + Math.round(r * Math.sin(angle) + u * u / 96);
          if (k === 0 && u < 21) {
            if (j % 2) paint(spark, x - 2, y - 2);
            else shine(x, y, 2, "G");
          } else if (k < (32 - u) / 4) {
            disk(x, y, k === 0 ? 1 : 0, j % 2 ? "R" : "G");
          }
        }
      }
    }
    return canvas;
  };
})();
return bonfirework_16bit;
},
function(){
const trophy_16bit = (() => {
  // 優勝トロフィー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce"
  };

  const cup = { x: -2, y: -2, rows: [
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "........KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKK........",
    ".......KKKOFFFFFFFFFFFFFFYYYYYYYYYYYYYYYYYYYYYYYOKKK.......",
    ".......KKHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOHKK.......",
    "......KKKHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOHKKK......",
    "....KKKKHHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHHKKKK....",
    "...KKKKHGYHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHYGHKKKK...",
    "...KKHHGYYYHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHYYYGHHKK...",
    "..KKKHGYYYGHHOGGYWWYYYYYYGGGGGGGGGGGGGGGGGOOOOHHGYYYGHKKK..",
    "..KKHGGYYHHKHOGGYWWYYYYYYGGGGGGGGGGGGGGGGGOOOOHKHHYYYGHKK..",
    ".KKKHGYYYKKKHHOGYWWYYYYYYGGGGGGGJGGGGGGGGGOOOOHKKKHYYYHKKK.",
    ".KKHGYYYHKKKHHOGYWWWYYYYYGGYYYGGGGJGGGGGGGOOOHHKKKHHYYYHKK.",
    ".KKHGYYHKKKKKHOGYYWWYYYYGYYYEEEEEGGJGGGGGGOOOHHKKKKHGYYHKK.",
    "KKKHGGGHKK.KKHOGYYWWYYYGGYRPPPRRREGGJGGGGGOOOHKKKKKHGGGHKKK",
    "KKHGGGHKKK.KKHHOYYWWYYYGYRPPPPPRRREGJJGGGOOOOHKK.KKKHGGGHKK",
    "KKHGGGHKK..KKHHOYYWWWYYGGPPWWWPPRREEJJGGGOOOHHKK..KKHGGGHKK",
    "KKHGGGHKK..KKHHOGYYWWYGGRRPWWWPRRRREGJGGGOOOHHKK..KKHGGGHKK",
    "KKHGGGHKK..KKHHOGYYWWYHGRRRPPPRRRRREMJHGGOOOHHKK..KKHGGGHKK",
    "KKHGGGHKKK.KKKHOOYYWWYHGRRRRRRRRRRREMJHGGOOOHHKK.KKKHGGGHKK",
    "KKKHGGGHKK..KKHHOYYYYYHGMRRRRRRRRREEMJHGGOOOHKKK.KKHGGGHKKK",
    ".KKHGGGHKKK.KKHHOGYYYYYJGRRRRRRRRREMJJGGOOOHHKK.KKKHGGGHKK.",
    ".KKHGGGHHKKKKKHHOGYYYYYHJMRRRRRRREMMJHGGOOOHHKKKKKHHGGGHKK.",
    ".KKKHGGGHKKKKKKHOOGYYYYHHJMMEEEEEMMJHHGGOOOHKKKKKKHGGGHKKK.",
    "..KKHGGGGHHKKKHHHOGYYYYYHHJMMMMMMMJHHGGOOOHHHKKKHHGGGGHKK..",
    "..KKKHGGGGGHHHGGHOGGYYYYYHHHJMMMJHHHGGOOOHHGGHHHGGGGGHKKK..",
    "...KKHHGGGGGGGGGHOOGYYYYYYHHHHHHHHHGGOOOHHHGGGGGGGGGHHKK...",
    "...KKKKHGGGGGGGGGHOOGGYYYYYYGHHHGGGGGOOHHHGGGGGGGGGHKKKK...",
    "....KKKKHHGGGGGHHHHOOOGGYYYYYGGGGGGGOOHHHKHHGGGGGHHKKKK....",
    "......KKKKHHHHHKKKHHHOOGGGYYYGGGGGGOOHHHHKKKHHHHHKKKK......",
    ".......KKKKKKKKKKKKHHHOOGGGGYYGGGGOOHHHHKKKKKKKKKKKK.......",
    ".........KKKKKKK.KKKKHHOOOGGGGGGOOOHHHHKKK.KKKKKKK.........",
    "..................KKKKHHHOOGGOOOOHHHHKKKK..................",
    "....................KKKHHHOOOHHHHHHHKKKK...................",
    ".....................KKKKHHHHHHHHHKKKK.....................",
    "......................KKGGHHHHHHGOKKK......................",
    "......................KKGGYYYYYGGOHKK......................",
    "......................KKGGGGGGGGGOHKK......................",
    "......................KKHGGGGGGGOOHKK......................",
    "......................KKKGGGGGGGOHKKK......................",
    ".....................KKKKHHHOOOHHHKKKK.....................",
    "...................KKKKKHGHHHHHHHHHKKKKK...................",
    ".................KKKKKHGGGGGHHHGGGHHHKKKKK.................",
    "...............KKKKKHGGGGGGGGGGGGGGGGGHKKKKK...............",
    "............KKKKKKHGGGGGGGGGGGGGGGGGGGGGHKKKKKK............",
    "...........KKKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKKK...........",
    "..........KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..........",
    ".........KKKHOOOOOOOOOHOOOOOOOOOOOOOHOOOOOOOOOHKKK.........",
    ".........KKjJJJJJJJJJHYYYYYYYYYYYYYYYHJJJJJJJJHjKK.........",
    ".........KKjJJJJJJJJJHGGGGGGGGGGGGGGOHJJJJJJJJHjKK.........",
    ".........KKjJJJJJJJJJHOGGGGGGGGGGGGOOHJJJJJJJJHjKK.........",
    ".........KKjJJJJJJJJJHHOOOOOOOOOOOOOHHJJJJJJJJHjKK.........",
    ".........KKjHJJJJJJJJJHHHHHHHHHHHHHHHJJJJJJJJHHjKK.........",
    ".........KKKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK.........",
    "..........KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK..........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 14, 1, 1);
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
    const y = -Math.round(4 * Math.max(0, Math.sin(t * Math.PI / 24)));
    paint(cup, 0, y);
    if (t >= 6 && t <= 21) {
      const radius = [1,2,3,2][t % 4];
      shine(7 + Math.round(2.6 * (t - 6)), y + 2, radius);
    }
    return canvas;
  };
})();
return trophy_16bit;
},
function(){
const linkchain_16bit = (() => {
  // リンクをつなぐ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const left = { x: -1, y: 17, rows: [
    ".................KKKKKKKKKKKKK.......",
    "................KKKKKKKKKKKKKKK......",
    "...............KKKaKKaaKKaKKaKKK.....",
    "..............KKKaabbbbbbabbaaKKK....",
    ".............KKKaabcdccdccccbaaKKK...",
    "............KKKaabcddddddddccbaaKKK..",
    "...........KKKaabcddddddddddccbaaKKK.",
    "..........KKKaabnddddddddddddccbaaKKK",
    ".........KKKaabnnnddddddddddddccbaaKK",
    "........KKKaabnnnddddKdddKdddddccbKKK",
    ".......KKKaabnnnddddKKKKKKKdddddcbKKK",
    "......KKKaabnnnddddKKKKKKKKKddddcaaKK",
    ".....KKKaabnnnddddKKK....KKdddddcbKKK",
    "....KKKaabnnnddddKKK.....KKddddddbKKK",
    "...KKKaabnnnddddKKK......KKdddddcbaKK",
    "..KKKaabnnnddddKKK.......KKKddddcbaKK",
    ".KKKaabnnnddddKKK.......KKKddddddbKKK",
    "KKKaabnnnddddKKK.......KKKddddddcbKKK",
    "KKaabnnnddddKKK.......KKKddddddcbaaKK",
    "KKKbcnnddddKKK.......KKKddddddcbaaKKK",
    "KKKbddddddKKK.......KKKddddddcbaaKKK.",
    "KKabcddddKKK.......KKKddddddcbaaKKK..",
    "KKabcdddddKK......KKKddddddcbaaKKK...",
    "KKKbddddddKK.....KKKddddddcbaaKKK....",
    "KKKbcdddddKK....KKKddddddcbaaKKK.....",
    "KKaacddddKKKKKKKKKddddddcbaaKKK......",
    "KKKbcdddddKKKKKKKddddddcbaaKKK.......",
    "KKKbccdddddKdddKddddddcbaaKKK........",
    "KKaabccddddddddddddddcbaaKKK.........",
    "KKKaabccddddddddddddcbaaKKK..........",
    ".KKKaabccddddddddddcbaaKKK...........",
    "..KKKaabccddddddddcbaaKKK............",
    "...KKKaabccccdccdcbaaKKK.............",
    "....KKKaabbabbbbbbaaKKK..............",
    ".....KKKaKKaKKaaKKaKKK...............",
    "......KKKKKKKKKKKKKKK................",
    ".......KKKKKKKKKKKKK................."
  ] };

  const right = { x: 17, y: -1, rows: [
    ".................KKKKKKKKKKKKK.......",
    "................KKKKKKKKKKKKKKK......",
    "...............KKKQKKQQKKQKKQKKK.....",
    "..............KKKQQZZZZZZQZZQQKKK....",
    ".............KKKQQZXdXXdXXXXZQQKKK...",
    "............KKKQQZXddddddddXXZQQKKK..",
    "...........KKKQQZXddddddddddXXZQQKKK.",
    "..........KKKQQZWddddddddddddXXZQQKKK",
    ".........KKKQQZWWWddddddddddddXXZQQKK",
    "........KKKQQZWWWddddKdddKdddddXXZKKK",
    ".......KKKQQZWWWddddKKKKKKKdddddXZKKK",
    "......KKKQQZWWWddddKKKKKKKKKddddXQQKK",
    ".....KKKQQZWWWddddKKK....KKdddddXZKKK",
    "....KKKQQZWWWddddKKK.....KKddddddZKKK",
    "...KKKQQZWWWddddKKK......KKdddddXZQKK",
    "..KKKQQZWWWddddKKK.......KKKddddXZQKK",
    ".KKKQQZWWWddddKKK.......KKKddddddZKKK",
    "KKKQQZWWWddddKKK.......KKKddddddXZKKK",
    "KKQQZWWWddddKKK.......KKKddddddXZQQKK",
    "KKKZXWWddddKKK.......KKKddddddXZQQKKK",
    "KKKZddddddKKK.......KKKddddddXZQQKKK.",
    "KKQZXddddKKK.......KKKddddddXZQQKKK..",
    "KKQZXdddddKK......KKKddddddXZQQKKK...",
    "KKKZddddddKK.....KKKddddddXZQQKKK....",
    "KKKZXdddddKK....KKKddddddXZQQKKK.....",
    "KKQQXddddKKKKKKKKKddddddXZQQKKK......",
    "KKKZXdddddKKKKKKKddddddXZQQKKK.......",
    "KKKZXXdddddKdddKddddddXZQQKKK........",
    "KKQQZXXddddddddddddddXZQQKKK.........",
    "KKKQQZXXddddddddddddXZQQKKK..........",
    ".KKKQQZXXddddddddddXZQQKKK...........",
    "..KKKQQZXXddddddddXZQQKKK............",
    "...KKKQQZXXXXdXXdXZQQKKK.............",
    "....KKKQQZZQZZZZZZQQKKK..............",
    ".....KKKQKKQKKQQKKQKKK...............",
    "......KKKKKKKKKKKKKKK................",
    ".......KKKKKKKKKKKKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 18, 1, 1);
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
    const apart = Math.round(6 * Math.max(0, Math.sin((t - 19) * Math.PI / 20)));
    paint(left, -apart, apart);
    paint(right, apart, -apart);
    if (apart < 6) {
      // 下側の交点では紺色の輪を手前に通す。
      left.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = left.x + i - apart, y = left.y + j + apart;
          if (x + y > 52) dot(x, y, row[i]);
        }
      });
      if (t > 4 && t < 12) shine(30, 21, 4 - Math.abs(t - 8));
    }
    return canvas;
  };
})();
return linkchain_16bit;
}
]);
