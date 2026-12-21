window.pixelBatch("281-16bit",[
function(){
const mariner_16bit = (() => {
  // 舵取りの水兵　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", s: "#f39964", t: "#ffdab3"
  };

  const sailor = { x: -2, y: -3, rows: [
    "...........KKKKKKKKKKKKKKK....................",
    ".......KKKKKKKKKKKKKKKKKKKKKKK................",
    ".....KKKKKKKCCCCCCCCCCCAAKKKKKKKK.............",
    "...KKKKKCCCCWWWWWWWCCCCCCCCAAKKKKKK...........",
    "..KKKKCCCWWWWWWWWWWWWWCCCCCCCAAAKKKK..........",
    "..KKCCCWWWWWWWWWWWWWWWWWCCCCCCCAAAKKK.........",
    ".KKKCCCWWWWWWWWWWWWWWWWWCCCCCCCAAAAKKK........",
    ".KKCCCCWWWWWWWWWWWWWWOOWCCCCCCCCAAAAKK........",
    "KKKCCCCCCWWWWWWWWWWWWOOCCCCCCCCCAAAAKKK.......",
    "KKSCCCCCCCCCWWWWWWWCCOOCCCCCCCCCAAAASKK.......",
    "KKSACCCCCCCCCCCCCCGGGGGGGGCCCCCAAAAASKK.......",
    "KKSACCCCCCCCCCCCCCGGGGGGGGCCCCCAAAAASKK.......",
    "KKKSAACbbbbbbbbbbbbbbOObbbbbbbbbbbASKKK.......",
    ".KKSSAAbbbbbbbbbbbYYYOOYYbbbbbbbbbSSKK........",
    ".KKKSSabbbbbbbbbbbYYYOOYYbbbbbbbbbaKKK........",
    "..KKKHaaaaaaaaaaaaaaaOOaaaaaaaaaaaaKK.........",
    "...KKHHaaaaaaaaaaaaaaaaaaaaaaaaaaatKKK........",
    "..KKKHHaaaaaaaaaaaaaaaaaaaaaaaaaatttKK........",
    "..KKHHaaaaaaaattSSSSSSSttttttttKKtttKK........",
    "..KKHHaaaaaaaattttKKWWKtttttttKWWKttKK........",
    "..KKHHaaaaaaatttttKKWWKtttttttKWWKttKK........",
    "..KKHaaaaaaaatttttKKKKKtttttttKKKKttKK........",
    "..KKHaaaaaaaatHtttKBBBKtttttttKBBKtsKK........",
    "..KKaaaaaaaattHttttKKKtttttttttKKttKKK........",
    "..KKaaaaaaaatHHPPPPPtttttttttttPPPPKK.........",
    ".KKKaaaaaaaaHHtPPPPPtttttttttHtPPPPKK.........",
    ".KKaaaHHaaaHHstttttttttHHttHHttttsKKK.........",
    ".KKaKKKHHaaHsssttttttttttHHtttttsKKK..........",
    ".KKKKKKHHaaHHssstttttttttttttttsKKK...........",
    "..KKKKKKHaHHHHHssstttttttttttsHBKKKK..........",
    ".....KKKbaHHHHHHssssstttttsssbbbbKKKK.........",
    ".....KKBBbbHHHHHHHHHsssssHHHbbbbBBBKKKK.......",
    "....KKKBBWbbbHHHHHHHHHHHHHbbbbbWWBBBKKKKK.....",
    "....KKBBWWWbbbbbbHHHHHbbbbbRbbWWWWBBBBKKKK....",
    "...KKKBWWWWWWbRRbbbbbbbbbRRbbWWWWWWWBBBBKKKK..",
    "...KKBWWWWWWWWbRRRbbbbbbRRRbWWWWWWWWWBBBBKKKK.",
    "..KKKBWWWWWWWWWRRRRRbbRRRRbWWWWWWWWWWWWBBBBKKK",
    "..KKBWWWWWWWWWWWRRRRRRRRRbWWWWWWWWWWWWWWBBBBKK",
    ".KKKWWWWWWWWWWWWRRRRRRRRRWWWWWWWWWWWWWWBBBBKKK",
    ".KKBBWWWWWWWWWWWWRRRRRRRWWWWWWWWWWWWWWBBBBBKK.",
    ".KKKBBWWWWWWWWWWWRRRRRRRWWWWWWBBWWWWWBBBBBKKK.",
    "..KKBBBWWWWWWWWWWWRRRRRRRWWWWWBBBBWWBBBBBBKK..",
    "..KKKBBWWWWWWWWWWWRRRRRRRWWWWBBBaKBBBBBBBKKK..",
    "...KKKBBWWWWWWWWWWWRRRRRRRWWWBBBaKKBBBBBKKK...",
    "....KKBBBWWWWWWWWWWRRRRRRRWWWBBbaKKKBBBBKK....",
    "....KKKBBBWWWWWWWWWWWWWWWWWWWBBbaKKKKKBKKK....",
    ".....KKBBBBBBBBBBBBBBBBBBBBBBBBbaKKKKKKKK.....",
    ".....KKKBBBBBBBBBBBBBBBBBBBBBBBbaKK..KKK......",
    "......KKKabccccccccccccccccccbbaDKKK..........",
    ".....KKKDBabbbbbbbbbbbbbbbbbbbaBDDKKK.........",
    ".....KKKBBBaaaaaaaaaaaaaaaaaaaBBBDKKK.........",
    ".....KKKBBBBBBBBBDKKKKKKBBBBBBBBBDKKK.........",
    ".....KKKBBBBBBBBBDKKKKKKBBBBBBBBBDKKK.........",
    ".....KKKBBBBBBBBBDKKKKKKBBBBBBBBBDKKK.........",
    ".....KKKDBBBBBBBDDKKKKKKDBBBBBBBDDKKK.........",
    ".....KKKKDDDDDDDDKKKKKKKKDDDDDDDDKKKK.........",
    "......KKKKKKKKKKKKKK..KKKKKKKKKKKKKK..........",
    ".......KKKKKKKKKKKK....KKKKKKKKKKKK...........",
    "........KKKKKKKKKK......KKKKKKKKKK............"
  ] };

  const helm = { x: 15, y: 17, rows: [
    "..................KKK..................",
    ".................KJJJK.................",
    ".................KOOOK.................",
    "................KHOOOHK................",
    ".................KOOOHK................",
    ".......KKK.......KKHHHK......KKK.......",
    "......KJJJK...KKKHHHHHKKK...KJJJK......",
    "......KOOOK.KKHHHOOOOOHHHKK.KOOOK......",
    ".....KHOOOHKHHOOOTTTTTOOOHHKHOOOHK.....",
    "......KOOOHHOOTTTOOOOOTTTOOHKOOOHK.....",
    ".......KHHHOOTOOOHHHHHOOOTOOHHHHHK.....",
    "........KHOOTOOHHKKTHHHHOOTOOHHHK......",
    ".......KHOOTOHHKKKHTHHKKHHOTOOHK.......",
    ".......KHOTOHHHHKKHTHHKKHHHOTOHK.......",
    "......KHOTOOHHTHHKOOOKKHTHHOOTOHK......",
    "......KHOTOHKHHGGGGGGGOTHHHHOTOHK......",
    "..KKK.KHOTOHKKHGYYYYYGOOHHKHOTOHK.KKK..",
    ".KJJJKHOTOHKKKGGYYYHYGGOHKKKHOTOHKJJJK.",
    ".KOOOKHOTOHKHHGGYYHHHGGOHHHHHOTOHKOOOK.",
    "KHOOOHHOTOHTTTGGGHHHHHGOHTTTHOTOHHOOOHK",
    ".KOOOHHOTOHHHHHGGGHHHGOOHHHHHOTOHHOOOK.",
    "..KHHHHOTOHHHHKGGGGHGGOHKKHHHOTOHHHHHK.",
    "...KKKKHOTOHKKKHHHOOOHHHHKKHOTOHKKKKK..",
    "......KHOTOHKKHTHHHHHHHTHHKHOTOHK......",
    "......KHOTOOHHTHHHHHHKHHTHHOOTOHK......",
    ".......KHOTOHHHHHKHTHKKHHHHOTOHK.......",
    ".......KHOOTOHHHKKHTHHKKHHOTOOHK.......",
    ".......KKHOOTOOHHKHTHHHHOOTOOHKK.......",
    "......KJJJHOOTOOOHHHHHOOOTOOHJJJK......",
    "......KOOOHHOOTTTOOOOOTTTOOHHOOOK......",
    ".....KHOOOHHHHOOOTTTTTOOOHHKHOOOHK.....",
    "......KOOOHHKKHHHOOOOOHHHKK.KOOOHK.....",
    ".......KHHHK..KKKHHHHHKKK....KHHHK.....",
    "........KKK......KJJJHK.......KKK......",
    ".................KOOOHK................",
    "................KHOOOHK................",
    ".................KOOOHK................",
    "..................KHKK.................",
    "...................K..................."
  ] };

  const hands = { x: 18, y: 28, rows: [
    "....KKK..........................",
    "...KtttK.........................",
    "..KtttttK........................",
    ".KtttttttK.......................",
    "KHtttttttHK...............KKK....",
    "KHtttttttHK..............KtttK...",
    "KHHtttttHHK.............KtttttK..",
    ".KHHtttHHK.............KtttttttK.",
    "..KHHHHHK.............KHtttttttHK",
    "...KHHHK..............KHtttttttHK",
    "....KKK...............KHHtttttHHK",
    ".......................KHHtttHHK.",
    "........................KHHHHHK..",
    ".........................KHHHK...",
    "..........................KKK...."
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
    const t = frame % 52;
    const angle = Math.sin(t * Math.PI / 26) * 0.6;
    paint(sailor);
    tilt(helm, 34, 36, angle);
    tilt(hands, 34, 36, angle);
    return canvas;
  };
})();
return mariner_16bit;
},
function(){
const phoenix_16bit = (() => {
  // 太陽の不死鳥　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", o: "#ff6b22"
  };

  const firetails = { x: 0, y: 24, rows: [
    ".........................KKK........",
    "........................KMMMKKKK....",
    "......................KKMMMMMMMMKKK.",
    ".....................KMMRRMMMMMMMMMK",
    "....................KMRRRRRRRRMMMMMK",
    "..................KKRRRoooRRRRRRRMK.",
    "................KKRRRRGGGGGoooRRMMK.",
    "..............KKRRRRRGGGGGoooRRRMK..",
    "..........KKKKRRRRRRGGGGGGoooRRMMK..",
    "...KKKKKKKMMRRRRRRRGGGGGGoooRRRMMK..",
    "..KMMMMMMMRRRRRRRRGGGGGGooooRRMMK...",
    "...KMMMMRRRRRRRRRGGGGGoooooRRMMMK...",
    "....KMMRRRRRRRMMGGGGoooooooRRMMK....",
    ".....KKMMMMMMMRGGGooooRoooRRMMMK....",
    ".......KMMMMRRGGooooRRooooRRMMK.....",
    ".......KKMMRRoooooRRRRoooRRMMMK.....",
    ".....KKMMMRRooooRRRRRoooRRMMMK......",
    "....KMMMMRRoooRRRRMMRooRRMMKK.......",
    "...KMMMRRRooRRRRKMMRoRRRMMK.........",
    "...KMMRRRRRRRMKKMMMRRRRMKK..........",
    "..KMMRRRRRRMKKKMMMRRRRMK............",
    "..KMRRRRMMKK.KMMMMRRMKK.............",
    ".KMRRMMMKK...KMMMRRMK...............",
    ".KMMMMKK....KMMMMRMMK...............",
    "KMMKKK......KMMMRMMK................",
    ".KK..........KMMMMK.................",
    ".............KMMMK..................",
    "..............KMMK..................",
    "..............KMK...................",
    "...............K...................."
  ] };

  const farWing = { x: 29, y: -1, rows: [
    "...............K....",
    "..............KMK...",
    ".............KMMK...",
    "............KMMMK...",
    "...........KMRMK....",
    ".........KKMRRMK....",
    "........KMMRGGMK....",
    ".......KMMRGGGMK..K.",
    "......KMMRRGGMMKKKMK",
    ".....KMMRRGGGMKKMMMK",
    "....KMMRRGGGRMMMMMK.",
    "...KMMMRRGGRMMMMMMK.",
    "...KMMRRGGGRMMMMMK..",
    "...KMMRGGGRRMMMMMK..",
    "..KMMRRGGRRRMMRMMK..",
    "..KMMRGGGRRMMRMMK...",
    "..KMMRGGRRRRRRMMK...",
    "..KMRRRRRRRRRMMMK...",
    "..KMRRRRRRRRMMMK....",
    "..KRRRRRRRRRMMMK....",
    ".KMRRRRRRRRMMMK.....",
    ".KMMMMMMMMMMMMK.....",
    ".KMMMMMMMMMMMK......",
    ".KMMMMMMMMMKK.......",
    ".KMMMMMMMKK.........",
    "KMMMMMMKK...........",
    "KMMMMKK.............",
    "KMMKK...............",
    ".KK................."
  ] };

  const body = { x: 16, y: 4, rows: [
    "........KK.........K..................",
    ".......KMMKKK.....KGK.................",
    "........KMMMMKKKK.KGGK................",
    ".........KMMMMMMMKKGGGK...............",
    "..........KMRRMMMMMMGGK...............",
    "..........KMMGGRMMMMGGGK..............",
    "...........KMMGGGGGMGGGGK.............",
    "............KMMGGGGGGGGGGK............",
    ".............KMMRGGGGGGGGKK...........",
    "..............KMMRGGGGGGGGMKKKK.......",
    "...............KMMRRRRRRRRRRMMMK......",
    "................KMMRRRRRRRRRMMMK......",
    "...............KMMRKKKKRRRRRMMMK......",
    "..............KMMRRRKKKWWKKOOMMK......",
    ".............KMMRRRRKKKWWKROYOOKK.....",
    ".............KMMRRRRRKKKKKOOYYYOOKK...",
    "............KMMRRRRRRKKKKROOYYYYYOOKK.",
    "...........KMMRRRRRRGGGGGROOYYYYYYYOOK",
    "..........KMMRRRRRRRGGGGGOOOOOOOOOOOK.",
    "........KKMMRRRRRRRGGGGGYOOOOOOOOOOOK.",
    ".......KMMMRRRRRRRRGGGYYYGRMKKKKOOOK..",
    "......KMMMRRRRRRRRGGYYYYYRKK....KKK...",
    ".....KMMRRRRRRRRRGGYYYYYRK............",
    "...KKMMRRRRRRRRRGGGYYYYGK.............",
    "..KMMMRRRRRRRRRGGGYYYYYK..............",
    ".KMMMRRRRRRRRRGGGYYYYYK...............",
    "KMMMRRRRRRRRRGGGGYYYGMK...............",
    ".KMMMRRRRRRRGGGGYYGGGK................",
    "..KMMMRRRRRGGGGGGGGGK.................",
    "...KMMRRRRGGGGGGGGGMK.................",
    "....KMMRRGGGGGGGGGMK..................",
    ".....KMMRRMMGGGGMKK...................",
    "......KMMMMMMMKKK.....................",
    ".......KMMKKKK........................",
    "........KK............................"
  ] };

  const wing = { x: 2, y: -1, rows: [
    ".K...........................",
    "KMKK.........................",
    ".KMMKK.......................",
    ".KMMMMKK.....................",
    "..KMRMMMKK...................",
    "..KMMRRMMMKK.................",
    "...KMRRRMMMMKK...............",
    "....KMRRRRMMMMK..............",
    "....KMMRRRRRMMMK.............",
    ".....KMRoRRRRMMMK............",
    ".....KMMRooRRRRMMKK..........",
    "......KMMRooRRRRMMMK.........",
    ".......KMRooooRRRMMMK........",
    ".KKK...KMMRoooooRRMMMK.......",
    "KMMMKKKKKMMRoooooRRMMMK......",
    ".KMMMMMMKMMRRGoooooRMMMK.....",
    "..KMRRMMMMMMRoGGooooRMMK.....",
    "...KMRRRRMMMMRoGGoooRMMMK....",
    "....KMRRRRRRRRRYYGGooRMMK....",
    ".....KMRoooRRRRYYYGGoRMMK....",
    "......KMRooooooRYYYGooRMMK...",
    ".......KMRRooGGooYYYYoRMMK...",
    "........KMRRRoGGGGYYYYoRMK...",
    "...KKKKKKKMRRRooGGGGYYYRMMK..",
    "..KMMMMMMMMMRRRRoGGGGYYYMMK..",
    "...KMMMMMMMMMRRRRRGGGGYYRMK..",
    "....KKMMRRRRMMRRRoooGGGoRMK..",
    "......KKMRRRRRRRoooooGGGoRMK.",
    "........KMMRRRRRRRRRoooGoRMK.",
    ".........KKMMRRRRRRRRRRRRRRK.",
    "...........KKMMRRRRRRRRRRRRMK",
    ".............KMMMMMMMMMMMMMMK",
    "..............KKMMMMMMMMMKKK.",
    "................KKMMMKKKK....",
    "..................KKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 14, 1, 1);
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
    const y = Math.round(2 * Math.cos(phase * 2));
    bend(firetails, (j) => j * Math.sin(phase * 2 - j / 5) / 6, y);
    tilt(farWing, 33, 24, 0.16 * Math.sin(phase * 2), 0, y);
    paint(body, 0, y);
    tilt(wing, 26, 28, -0.26 + 0.36 * Math.sin(phase * 2), 0, y);
    for (const i of [0, 1, 2]) {
      const age = (t + 6 * i) % 18;
      if (age < 14) disk(13 + i * 7 - Math.floor(age / 2), 36 + age, 1, "G");
    }
    return canvas;
  };
})();
return phoenix_16bit;
},
function(){
const frog_16bit = (() => {
  // 雨宿りのカエル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", H: "#733828",
    I: "#ffdf9e", F: "#fff2ce", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", Q: "#0b5263", n: "#bcf4ff"
  };

  const frog = { x: 1, y: 12, rows: [
    "...............................KKKKKKKK...........",
    "...........KKKKKKKK..........KKKKKKKKKKKK.........",
    ".........KKKKKKKKKKKKK......KKKKUUUUUNKKKK........",
    ".......KKKKKUUUUUNKKKKKKKKKKKKUUUUUUUUUNKKK.......",
    "......KKKKUUUUUUUUUNNKKKKKKKKUUUUUUUUUUUNKKK......",
    "......KKUUUUUUUUUUUUUNNNNNNNUUUUUUUUUUUUUNKKK.....",
    ".....KKKUUUUUUUUUUUUUNNUUUUUUUUUUUUUUUUUUNNKK.....",
    ".....KKUUUUUUUUUUUUUUUNVUUUUUUUUUUUUUUUUUNNKK.....",
    ".....KKUUUUUUUUUUUUUUUNNLLUUUUUUUUUUUUUUUUNKKK....",
    "....KKKUUUUUUUUUUUUUUUNNLLLVUUUUUUUUUUUUUNNVKK....",
    "....KKVUUUUUUUUUUUUUUUNNVLLVUUUUUUUUUUUUUNNVKK....",
    "....KKVUUUUUUUUUUUUUUUNNVLLVUUUUUUUUUUUUUNNVKK....",
    "....KKVNUUUUUUUUUUUUUNNNVLLLNUUUUUUUUUUUNNNKKK....",
    "....KKUVUUUUUUUUUUUUUNNVLLLLVNUUUUUUUUUNNNVKK.....",
    "...KKKUVNNUUUUUUUUUNNNNIFFFFFFFNUUUUUNNNNVVKKK....",
    "...KKVUVVNNNUUUUUNIIFFFFFFFFFFFFFFFNNNNNVVNVKK....",
    "...KKVNUVVNNNNNNIFFFFFFFFFFFFFFFFFFFFFPPPNNVKK....",
    "...KKVNUUVVVPPPIFFFFFFFFFFFFFFFFFFFFPPPPPPPVKK....",
    "...KKKVNUUPPPPPPPFFHHFFFFFFFFFFFFFFFFFPPPNVKKK....",
    "....KKVNNUUUPPPFFFFFFHHFFFFFFHHHHFFFFFFFINVKK.....",
    "....KKKVNNNUIIIFFFFFFFFHHHHHHFFFFFFFFFFFIVKKK.....",
    "...KKKKVVNNNIIIIFFFFFFFFFFFFFFFFFFFFFFFIIVKK......",
    "..KKKKUUVVVNNIIIIFFFFFFFFFFFFFFFFFFFFFIIVNKKK.....",
    "..KKUULLLVVVVNIIIIIIFFFFFFFFFFFFFFFIIIIVUNNKKK....",
    ".KKKULLLLLLVVVVNIIIIIIIIFFFFFFFIIIIIIVUUUUNVKK....",
    ".KKUULLLLLLLLVVVVVIIIIIIIIIIIIIIIIIVUUUUUUNNKK....",
    ".KKUULLLLLLLLLUUVVVVVVVIIIIIIIVVVUUUUUUUUUUNKKK...",
    "KKKUUULLLLLLLUUUUUNNFVVVVVVVFFUUUUUUUUUUUUUNVKK...",
    "KKVUUUUULLLUUUUUUUNNVFFFFFFFFFUUUUUUUUUUUUUNVKK...",
    "KKVUUUUUUUUUUUUUUUNNVFFFFFFFFFVUUUUUUUUUUUNNVKK...",
    "KKVNUUUUUUUUUUUUUNNNVFFFFFFFFFFUUUUUUUUUUUNVKKK...",
    "KKKVUUUUUUUUUUUUUNNVFFFFFFFFFFFVUUUUUUUUUNNVKK....",
    ".KKVNNUUUUUUUUUNNNNVFFFFFFFFFFFVVNUUUUUNNNVVKK....",
    "KKKVVNNNUUUUUUNNNNVVFFFFFFFFFFFFVVVUUUUUUVVKKK....",
    "KKUUUUUUUUUUUUUUNVVFFFFFFFFFFFFFUUUUUUUUUUUKKKKK..",
    "KKUUUUUUUUUUUUUUUVNFFFFFFFFFFFUUUUUUUUUUUUUUUKKKK.",
    "KKUUUUUUUUUUUUUUUUUVFFFFFFFFUUUUUUUUUUUUUUUUUUUKKK",
    "KKKUUUUUUUUUUUUUUUUUVVVFFFFFVUUUUUUUUUUUUUUUUUUUKK",
    ".KKUUUUUUUUUUUUUUUUKKVVVVVKKKKUUUUUUKKUUUUUUUUKKKK",
    ".KKUUUUKKKUUUUUUUKKKKKKKKKKKKKKKUUUKKKKKUUUKKKKKK.",
    ".KKUUKKKKKKKKUUKKKKKKKKKKKK..KKKKUKKKKKKKKKKKKK...",
    ".KKKKKKK.KKKKKKKKK.............KKKKK...KKKKK......",
    "..KKKK......KKKK................KKK..............."
  ] };

  const eyes = { x: 9, y: 16, rows: [
    "......WWW.................WWW.....",
    "...WWWWWWWWW............WWWWWWW...",
    "..WWWWWWWWWWW..........WWWWWKKKW..",
    ".WWWWWWWKKKKWW........WWWWWKKWWKW.",
    ".WWWWWWKKKWWKW........WWWWWKKWWKW.",
    ".WWWWWWKKKWWKW.......WWWWWWKKKKKWW",
    "WWWWWWWKKKKKKWW......WWWWWWKKKKKWW",
    "WWWWWWWKKKKKKWW......WWWWWWKKKKKWW",
    "WWWWWWWKKKKKKWW.......WWWWWKVVVKW.",
    ".WWWWWWKVVVVKW........WWWWWWKKKWW.",
    ".WWWWWWWKKKKWW.........WWWWWWWWW..",
    ".WWWWWWWWWWWWW..........WWWWWWW...",
    "..WWWWWWWWWWW.............WWW.....",
    "...WWWWWWWWW......................",
    "......WWW........................."
  ] };

  const closed = { x: 11, y: 22, rows: [
    ".....................VVVVVVVVVV",
    "VVVVVVVVVVV..........VVVVVVVVVV",
    "VVVVVVVVVVV...................."
  ] };

  const leaf = { x: 1, y: -1, rows: [
    "..........................KKKKKKK....................",
    "..................KKKKKKKKVVVVVVVKK..................",
    "................KKVVVVVVVVUUUUUUVVVKK................",
    "..............KKVVVVUUUUUUUUUUUUUUVVVKKK.............",
    "...........KKKVVVVUUUUUUUUUUUUUUUUUUVVVVKK...........",
    ".........KKVVVNNUUUUUUUUUULLLLUUUUUUUUVVVVKK.........",
    ".......KKVVVNNUUUUUUUUULLLLLLULLLLUUUUUVVVVVKK.......",
    "......KVVVNNUUUUUUULLLLLVLLNNNNNNNLLLLLNNVVVVVK......",
    ".....KVVNNUUUUUULLLLLLLLNVVNNNNNNNNNNNNLLLNVVVVK.....",
    "....KVVNUUUUULLLLLLLUNNNNNNVNNNNNNNNNNNNNNNNNVVVK....",
    "...KVNUUULLLLLLLLUUNNNVVVNNNVVNNNNNNNNNNNNNNNNNVVK...",
    "..KNNNLLLLLLLLUUUUNVVVVVVVVVNNVVNNNNNNNNNNNVVVVVVVK..",
    ".KNNLLLLLLNNNNNNNVVVVVVKKKKVVVVVVNNNNVVVKKKKVVVVVVVK.",
    "KVVVLLLNNNNNNNVVVVVKKKK....KKKVVVVVVVVKK....KKKKKVVVK",
    ".KKNNNNVVVVVVVVKKKK...........KKKVVVKK...........KKK.",
    "..KNNNNNNKKKKKK..................KKK.................",
    "..KNLNNKK............................................",
    "..KVLVK..............................................",
    "..KVLVK..............................................",
    "..KVLVVK.............................................",
    "..KVLVVK.............................................",
    "...KVLVK.............................................",
    "...KVLVK.............................................",
    "...KVLVK.............................................",
    "...KVLVK.............................................",
    "...KVLVK.............................................",
    "...KVLVK.............................................",
    "...KVLVK.............................................",
    "...KVLVK.............................................",
    "...KVLVVK............................................",
    "...KVVLVK............................................",
    "....KVLVK............................................",
    "....KVLVK............................................",
    "....KVLVK............................................",
    "....KVLVK............................................",
    "....KVLVK............................................",
    "....KVLVKKK..........................................",
    "....KVUUUNNK.........................................",
    "...KULLLLLUNK........................................",
    "..KUULLLLLUUNK.......................................",
    "..KUULLLLLUUNVK......................................",
    "..KUUUUUUUUUNVK......................................",
    "..KVUUUUUUUNVVK......................................",
    "...KVVUUUNNVVK.......................................",
    "....KVVVVVVVK........................................",
    ".....KVVVVKK.........................................",
    ".....KVVVK...........................................",
    "......KKK............................................"
  ] };

  const drip = { x: 46, y: 10, rows: [
    "....K....",
    "...KQK...",
    "...KQQK..",
    "..KQQQK..",
    "..KnnnQK.",
    ".KnWWnnK.",
    "KQnWWnnQK",
    "KQnnnnnQK",
    "KQQnnnQQK",
    ".KQQQQQK.",
    "..KQQQK..",
    "...KKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 8, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const k = t % 24;
    paint(frog);
    paint(k >= 14 && k <= 16 ? closed : eyes);
    paint(leaf);
    if (k < 19) {
      const y = Math.floor(Math.max(0, k - 7) ** 2 / 4);
      paint(drip, 0, y);
    }
    return canvas;
  };
})();
return frog_16bit;
},
function(){
const quiver_16bit = (() => {
  // 矢筒と矢　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", C: "#daeaff", W: "#fffefd",
    M: "#7e1933", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", a: "#202e63", c: "#258ee8",
    d: "#64ceff", o: "#ff6b22"
  };

  const strap = { x: 0, y: 19, rows: [
    ".................KKKKKKKKK.................",
    ".............KKKKHHHHHHHHHKKKK.............",
    "..........KKKHHHHNNNNNNNNNHHHHKKK..........",
    ".........KHHHNNNNLLLLLLLLLNNNNHHHK.........",
    ".......KKHHNNLLLLLNNNNNNNLLLLLNNHHKK.......",
    "......KHHNNLLNNNNNNNNNNNNNNNNNLLNNHHK......",
    ".....KHNNLLNNNNNNNHHHHHHHNNNNNNNLLNNHK.....",
    "....KHNNLNNNNNHHHHKKKKKKKHHHHNNNNNLNNHK....",
    "...KHNLLNNNHHHKKKK.......KKKKHHHNNNLLNHK...",
    "..KHNNLNNNHHKK...............KKHHNNNLNNHK..",
    ".KHHNLNNNHKK...................KKHNNNLNHHK.",
    ".KHNLNNNHK.......................KHNNNLNHK.",
    ".KHNLNNHK.........................KHNNLNHK.",
    "KHNLNNNHK.........................KHNNNLNHK",
    "KHNLNNHK...........................KHNNLNHK",
    "KHNLNNHK...........................KHNNLNHK",
    "KHNLNNHK...........................KHNNLNHK",
    "KHNLNNNHK.........................KHNNNLNHK",
    ".KHNLNNHKK........................KHNNLNHK.",
    ".KHNLNNGGGK......................KHNNNLNHK.",
    ".KHHNLGGGGGK...................KKHNNNLNHHK.",
    "..KHNGGGGGGGKK...............KKHHNNNLNNHK..",
    "...KHGGGGGGGHHKKKK.......KKKKHHHNNNLLNHK...",
    "....KGGGGGGGNNHHHHKKKKKKKHHHHNNNNNLNNHK....",
    ".....KGGGGGNNNNNNNHHHHHHHNNNNNNNLLNNHK.....",
    "......KGGGNLLNNNNNNNNNNNNNNNNNLLNNHHK......",
    ".......KKHHNNLLLLLNNNNNNNLLLLLNNHHKK.......",
    ".........KHHHNNNNLLLLLLLLLNNNNHHHK.........",
    "..........KKKHHHHNNNNNNNNNHHHHKKK..........",
    ".............KKKKHHHHHHHHHKKKK.............",
    ".................KKKKKKKKK................."
  ] };

  const white = { x: 17, y: -1, rows: [
    "..........K.....",
    ".........KBK....",
    "........KBWBK...",
    ".......KBWWBK...",
    "......KBWWWBBK..",
    ".....KBBWWWBBK..",
    "....KBBWWWWBBBK.",
    "...KBBWWWWWBCBK.",
    "...KBWWWWWWBCBBK",
    "...KBWWWWWBCCCBK",
    "...KBWWWWWBCCCK.",
    "...KBWWWWWBCCCK.",
    "...KBWWWWWBCCK..",
    "....KWWWWWCCCK..",
    "....KWWWWWCCK...",
    "....KWWWBBCCK...",
    "....KBBBBBCK....",
    "....KBBBBCCK....",
    "....KBBBBCK.....",
    "....KBBBBK......",
    "....KIBBHK......",
    "....KIBHHK......",
    "....KIHHK.......",
    "...KIHHHK.......",
    "...KIHHHK.......",
    "...KIHHK........",
    "..KIHHHK........",
    "..KIHHHK........",
    "..KIHHK.........",
    "..KIHHK.........",
    ".KIHHHK.........",
    ".KIHHHK.........",
    ".KIHHK..........",
    "KIHHHK..........",
    "KIHHHK..........",
    "KHHHK...........",
    "KHHHK...........",
    ".KKK............"
  ] };

  const blue = { x: 24, y: 10, rows: [
    ".............................KK.",
    "..........................KKKaaK",
    ".......................KKKaaaaaK",
    "....................KKKaaaaccaaK",
    "..................KKaaaaccccaaaK",
    ".................KaaaccccccaaaaK",
    ".................KacccccccaadaK.",
    "................KaccccccccaddaK.",
    "................KacccccccddddaK.",
    "...............KacccccccdddddaK.",
    "...............KaccccccddddaaaK.",
    "..............KacccccddddaaaaK..",
    "..............KacccadddaaaaKK...",
    ".............KaccaaddaaaaKK.....",
    ".............KaaaaaaaaaKK.......",
    "............KaaaaaaaaKK.........",
    ".............KKIHHHHK...........",
    "............KIIHHHHK............",
    "...........KIHHHHHK.............",
    "..........KIHHHHHK..............",
    ".........KIHHHHKK...............",
    "........KIHHHHK.................",
    ".......KIHHHHK..................",
    "......KIHHHHK...................",
    ".....KIHHHHK....................",
    "....KIHHHHK.....................",
    "...KIHHHHK......................",
    "..KIHHHHK.......................",
    ".KIHHHHK........................",
    "KIHHHHK.........................",
    "KHHHHK..........................",
    "KHHHK...........................",
    ".KKK............................"
  ] };

  const red = { x: 19, y: 2, rows: [
    "......................K...",
    ".....................KMK..",
    "...................KKMRK..",
    "..................KMMRRK..",
    ".................KMMRRRMK.",
    "...............KKMRRRRMMK.",
    "..............KMMRRPPRMMK.",
    ".............KMMRRPPPRMMHK",
    ".............KMRRRPPRRMoMK",
    ".............KMRRPPPRMooMK",
    ".............KMRPPPRRoooMK",
    ".............KMRPPRRMooMK.",
    ".............KRPPPRMoooMK.",
    "............KMRPPRMooooK..",
    "............KMRRMMooooK...",
    "............KMRMMMooMK....",
    "............KMMMMooMMK....",
    "............KMMMoMMMK.....",
    ".............KIHMMMK......",
    "............KIHHHHK.......",
    "...........KIHHHHK........",
    "...........KIHHHK.........",
    "..........KIHHHK..........",
    ".........KIHHHHK..........",
    "........KIHHHHK...........",
    "........KIHHHK............",
    ".......KIHHHK.............",
    "......KIHHHHK.............",
    ".....KIHHHHK..............",
    ".....KIHHHK...............",
    "....KIHHHK................",
    "...KIHHHHK................",
    "..KIHHHHK.................",
    "..KIHHHK..................",
    ".KIHHHK...................",
    "KIHHHHK...................",
    "KHHHHK....................",
    "KHHHK.....................",
    ".KKK......................"
  ] };

  const bag = { x: 3, y: 14, rows: [
    "..............KKKKKK.......................",
    ".............KYYOOHHKK.....................",
    ".............KYYYYOOHHKK...................",
    ".............KOYYYYYOOHHK..................",
    ".............KOOOYYYYOOHHKK................",
    ".............KHOOOOYYYYOOHHKK..............",
    "............KHHHHOOOYYYYYOOHHK.............",
    "............KHHHHHHOOOYYYYOOHHKK...........",
    "...........KHHHOOHHHOOOOYYYYOOHHKK.........",
    "...........KHHOOOOOHHHOOOYYYYYOOHHKK.......",
    "..........KHHHOOOOOOHHHHOOOYYYYYOOHHK......",
    "..........KHHOOOTTOOOOHHHOOOOYYYYOOHHKK....",
    ".........KHHHOOTTTOGGGOOHHHOOOOYYYYOOHHKK..",
    ".........KHHOOOTTOYYYGGOOHHHHOOOYYYYYOOHHK.",
    "........KHHOOOTTTYYNNNGGJJJHHHHOOOYYYYOOHHK",
    "........KHHOOOTTHGYUUUGGHJJJJHHHOOOOYYOOHHK",
    ".......KHHOOOTTTHGVUUUVGHJJJJJJHHHOOOOOOHHK",
    "......KHHHOOTTTOHHGUUUGHHJJJJJJJHHHHOOOOHHK",
    "......KHHOOOTTOOOHHGVGHHJJJJJJJJHHHHHHHHHHK",
    ".....KHHHOOTTTOOOOHHHHHJJJJJJJJHHHHKHHHHHHK",
    ".....KHHOOOTTOOOOOOHHHJJJJJJJJHHHHK.KKKKKK.",
    "....KHHJOOTTTOOOOOOOJJJJJJJJJJHHHK.........",
    "....KHHOOOTTOOOOOOOJJJJJJJJJJHHHHK.........",
    "...KHHOOOTTTOOOOOOOJJJJJJJJJHHHHK..........",
    "...KHHOOTTTOOOOOOOJJJJJJJJJJHHHK...........",
    "..KHHOOOTTOOOOOOOJJJJJJJJJJHHHHK...........",
    "..KGGHHTTTOOOOOOOJJJJJJJJJHHHHK............",
    ".KHGGGGHHOOOOOOOJJJJJJJJJJHHHK.............",
    ".KHHGGGGGHHOOOOJJJJJJJJJJHHHK..............",
    "KHHHHHGGGGHHOOOJJJJJJJJJHHHHK..............",
    ".KJJHHHHGGGGHHJJJJJJJJJJHHHK...............",
    ".KHJJOHHHGGGGGHHJJJJJJJHHHK................",
    "..KHJJOOHHHGGGGGHHJJJJHHHHK................",
    "...KHJJJOHHHHGGGGHHJJJHHHK.................",
    "...KHHJJJOOHHHHGGGGHHHHHK..................",
    "....KHHJJJOJJHHHGGGGGHHHK..................",
    ".....KHHJJJJJJJHHHGGGGHHK..................",
    ".....KHHHJJJJJJJHHHHGGHHK..................",
    "......KHHHHHHHHHHHHHHHHHK..................",
    ".......KKKKKKKHHHHHHHHHHK..................",
    "..............KKKKKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 16, 1, 1);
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
    const lift = Math.sin(t * Math.PI / 48) ** 2;
    paint(strap);
    const wiggle = Math.sin(t * Math.PI / 6) * lift;
    tilt(white, 21, 20, 0.13 * wiggle);
    tilt(blue, 35, 25, -0.15 * wiggle);
    paint(red, Math.round(7 * lift), -Math.round(10 * lift));
    paint(bag);
    return canvas;
  };
})();
return quiver_16bit;
},
function(){
const edamame_16bit = (() => {
  // 弾ける枝豆　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#fff28a", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55"
  };

  const pod = { x: -1, y: 3, rows: [
    "..................................................KK..",
    "..............................................KKKKVVK.",
    ".......................................KKKKKKKVVVNNVK.",
    ".....................................KKUUUUUNVVNNNNVK.",
    "....................................KUUUUUUUUUNNNNNVK.",
    "...................................KUUUUUUUUUUUNNNNVVK",
    "..................................KUUUUUUUUUUUUUNVNVVK",
    ".........................KKKKKKKKKUUUUUUUUUUUUUUUNNVVK",
    "........................KVVVVVVVVVUUUUUUUUUUUUUUUNNVVK",
    ".......................KVNNNNNNNNNUUUUUUUUUUUUUUUNNVVK",
    "......................KVNNNNNNNNNVUUUUUUUUUUUUUUUNNVVK",
    "....................KKVNNNUUUUUNNVUUUUUUUUUULLUUUNNVK.",
    "...................KVNNNUUUUUUUUUVUUUUUUUULLLLUUUNNVK.",
    "..................KVNNUUUUUUUUUUUVUUUUULLLLLLUUUUNNVK.",
    ".................KVNNUUUUUUUUUUUUVNUULLLLLLLLUUUNNNVK.",
    "................KVNNNUUUUUUUUUUUUUVLLLLLLLLLUUUNNNVK..",
    "..............KKVNNNUUUUUUUUUUUULLLLLLLLLLLLUUNNNVVK..",
    "............KKVVNNNNUUUUUUUUUULLLLLLLLLLLLLUNNNNNVK...",
    "..........KKUUUUUNNNUUUUUUUULLLLLLLLLLLLLLLNNNNVVVK...",
    "........KKUUUUUUUUUVUUUUUUULLLLLLLLLLLLLLLNNNVVVVK....",
    ".......KUUUUUUUUUUUVUUUUULLLLLLLLLLLLLLLVVVVVVVVK.....",
    "......KUUUUUUUUUUUUVNUUULLLLLLLLLLLLLLNVVVVVVVKK......",
    "......KUUUUUUUUUUUUUNUULLLLLLLLLLLLUNNNNNNNNVK........",
    ".....KUUUUUUUUUUUUUUVLLLLLLLLLLLLUUNNNVNNNVVK.........",
    ".....KUUUUUUUUUUUUUULLLLLLLLLLLUUNNNNVVNVVKK..........",
    "....KVUUUUUUUUUUUUULLLLLLLLLLLUNNNNNVVNVVK............",
    "....KVUUUUUUUUUUULLLLLLLLLLLNNNNNNNVVVVVK.............",
    "...KVVUUUUUUUUUULLLLLLLLLLVNNNNNVVVVVVVK..............",
    "..KVVVNUUUUUUULLLLLLLLLLVVVVVVVVVVVVVKK...............",
    "..KVVNNUUUULLLLLLLLLLLNNNNNVVVVVVVVVK.................",
    ".KVVNNVLLLLLLLLLLLLLUNNNVVVVVVVVVVVK..................",
    ".KVVNLLLLLLLLLLLLLUNNNNVVVVVVVVVVKK...................",
    "KVVNNNNVVNLLLLLLUNNNNNVVKKKKKKKKK.....................",
    ".KVVNNNNVVNNNNNNNNNNNVVK..............................",
    "..KKVVNNNVVVVNNNNNVVVVK...............................",
    "....KVVVNNVVVVVVVVVVVK................................",
    ".....KKVVVVVVVVVVVKKK.................................",
    ".......KKKKVVVVVKK....................................",
    "...........KKKKK......................................"
  ] };

  const husk = { x: -1, y: -1, rows: [
    ".......................................................K.",
    "......................................................KVK",
    ".....................................................KVVK",
    "....................................................KVVK.",
    "......................................KKKKKKKKKKKKKKVVVK.",
    ".....................................KVVVVVVVVVVVVVVVVVK.",
    "....................................KVVNUUUUUUUUUUUNVVK..",
    "...................................KVVNUUUULLLUUUUNVVVK..",
    "..................................KVVNUUULLLLLUUNNVVVK...",
    ".................................KVNNUULLLLLUUUNNVVVVK...",
    "..............................KKKVNNULLLLLUUUUNNVVVVK....",
    "..........................KKKKVVVNNUULLLUUUUNNNVVVVK.....",
    ".......................KKKVVVVVNNNUUUUUUUUUNNNNVVVK......",
    "......................KVVVVVVNNUUUUUUUUUUNNNNNVVVK.......",
    "....................KKVVVVUUUUUUUUUUUUUNNNNNNVVVK........",
    "...................KVVVUUUUULLUUUUUUUNNNNNNNVVVK.........",
    "..................KVVVUUUULLLLUUUUUNNNNNNNNLVVK..........",
    "................KKVVVUUULLLLLUUUUNNNNNNNNLLVVK...........",
    "...............KVVVNUULLLLLUUUUNNNNNNNNLLVVVK............",
    ".............KKVVNNUULLLLUUUUNNNNNNNNLLVVVVK.............",
    "...........KKVVNUUUUULLUUUUUNNNNNVVLLVVVKKK..............",
    ".........KKVUULLUUUUUUUUUUNNNNNVVLLVKKKK.................",
    ".......KKVNULLLLUUUUUUUUUNNNNNVLLKKK.....................",
    "......KVNNULLLLUUUUUUUUNNNNNNLLVK........................",
    ".....KVNNULLLUUUUUUUUNNNNNNLLVVK.........................",
    ".....KVNLLLLUUUUUUUNNNNNNLLVVVK..........................",
    "....KVNLLLLUUUUUNNNNNNNLLNVVKK...........................",
    "....KVNLLUUUUUNNNNNNNLLVVVVK.............................",
    "...KVNUUUUUNNNNNVVVLLVVVVVK..............................",
    "...KNUUUNNNNNNNVVLLVVKKKKK...............................",
    "..KVUUNNNNNNNNVVLKKKK....................................",
    "..KNNNNNNNNNNVLLK........................................",
    ".KVNNNNNNNNVLLKK.........................................",
    ".KNNNNNNNNLLVK...........................................",
    "KVVVVNNNNLVVK............................................",
    ".KKVVVVVVVVK.............................................",
    "...KKKKVVVK..............................................",
    ".......KKK..............................................."
  ] };

  const bean = { x: 16, y: 13, rows: [
    ".......KKKKK.......",
    ".....KKNNNNNKK.....",
    "....KUUUUUUUNNK....",
    "...KULLLLLUUUNNK...",
    "..KULYYYYLLUUUNNK..",
    ".KULLYYYYLLLUUUNNK.",
    ".KUULLLLLLLUUUUNNK.",
    "KUUUULLLLLUUUUUUNVK",
    "KVUUUUUUUUUUUUUNNVK",
    "KVUUUUUUUUUUUUUNNVK",
    ".KVUUUUUUUUUUUNNVK.",
    ".KVVUUUUUUUUUNNVVK.",
    "..KVVUUUUUUUNNVVK..",
    "...KVVVNNNNNVVVK...",
    "....KVVVVVVVVVK....",
    ".....KKVVVVVKK.....",
    ".......KKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 22, 1, 1);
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
    const k = (t + 9) % 48;
    const open = Math.min(1, Math.max(0, Math.min(k - 4, 40 - k) / 7));
    paint(pod);
    tilt(husk, 48, 8, 0.25 * open);
    if (open > 0.33) {
      const leap = Math.round(Math.max(0, (k - 10) * (28 - k) / 4.2));
      const bounce = [0, 2, 4, 5, 4, 2, 0][k - 28] || 0;
      paint(bean, Math.round(leap / 4), -leap - bounce);
    }
    return canvas;
  };
})();
return edamame_16bit;
},
function(){
const canoe_16bit = (() => {
  // 川下りカヌー　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    d: "#64ceff", n: "#bcf4ff"
  };

  const canoe = { x: -2, y: 7, rows: [
    "........................................................KKK.",
    ".......................................................KKKKK",
    "................................................KKKKKKKKKMKK",
    ".KKKK....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKMMKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHHHHHEGGKK",
    "KKMMKKKKKKHHHHHHHHHHHHHHHHHHHHHHHHHTTTTTTHHHHHHHHHHHHHGGGGKK",
    "KKMMHHHHHHHHHHHHHTTTTTHHHHHHHHHHHJJTTTTTTJJJJJJJJJJJHGGGGKKK",
    "KKKEGGHJJJJJJJJJJTTTTTJJJJJJJJJJJJJTTTTTTJJJJJJJJJHGGGGEMKK.",
    ".KKEGGGGHJJJJJJJJTTTTTJJJJJJJJJJJJJTTTTTTJJJJJJJHHGGGGEMMKK.",
    ".KKMEGGGGGHHJJJJJTTTTTJJJJJJJJJJJJJTTTTTTJJJJJHHGGGGRREMKKK.",
    ".KKMEERGGGGGHHHHJTTTTTJJJJJJJJJJJJJTTTTTTJJJHHHGGGGRREEMKK..",
    ".KKKMERRRGGGGGHHHTTTTTHHHHHHHHHHHHHHHHHHHHHHHGGGGRRRREMMKK..",
    "..KKMEERRRRGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGRRRREEMMKK..",
    "..KKMEERRRRRRGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGRRRRREEMMKKK..",
    "..KKKMEEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRYEEEMMKK...",
    "...KKMEEPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRYYREEMMMKK...",
    "...KKKMEEPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRYYRREEMMMKKK...",
    "....KKMEERRPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRYYRRREMMMMKKK....",
    "....KKKMEERRRPPPPPRRRRRRRRRRRRRRRRRRRRRRRYYRRREEMMMMKKK.....",
    ".....KKMMEEERRRPPPYYYYYYYYYYYYYYYYYYYYYYYRRREEEMMMKKKK......",
    ".....KKKMMEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMMMMKKKK.......",
    "......KKMMMMEEEEERRRRRRRRRRRRRRRRRRREEEEEEEMMMMMKKK.........",
    "......KKKMMMMEEEEEERRRRRRREEEEEEEEEEEEEEEMMMMMKKKK..........",
    ".......KKKKMMMEEEEEEEEEEEEEEEEEEEEEEEEMMMMMMKKKKK...........",
    "........KKKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKKKK.............",
    "..........KKKKKMMMMMMMMMMMMMMMMMMMMMMMMMKKKKK...............",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.................",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKK..................."
  ] };

  const oar = { x: 9, y: -1, rows: [
    "...........................KKK.......",
    "..........................KOOJKKK....",
    "..........................KOOOOJHK...",
    "..........................KJOOOOJKK..",
    "...........................KJJOOOOJK.",
    "..........................KTTTJOOOOJK",
    "..........................KTTHHJJOOJK",
    ".........................KTTTHHHKJJJK",
    "........................KTTTHHHK.KKK.",
    "........................KTTHHHHK.....",
    ".......................KTTTHHHK......",
    "......................KTTTHHHK.......",
    "......................KTTHHHHK.......",
    ".....................KTTTHHHK........",
    ".....................KTTHHHK.........",
    "....................KTTTHHHK.........",
    "...................KTTTHHHK..........",
    "...................KTTHHHHK..........",
    "..................KTTTHHHK...........",
    "..................KTTHHHK............",
    ".................KTTTHHHK............",
    "................KTTTHHHK.............",
    "................KTTHHHHK.............",
    "...............KTTTHHHK..............",
    "...............KTTHHHK...............",
    "..............KTTTHHHK...............",
    ".............KTTTHHHK................",
    "..........KKKKTTHHHHK................",
    ".........KHHHTTTHHHK.................",
    ".......KKHOHHHHHHHK..................",
    "......KHHOOOOHHHHHK..................",
    ".....KHHOOIIOOOHHK...................",
    "....KHHOOIIIOOOHK....................",
    "....KHOOOIIOOOHHK....................",
    "...KHHOOIIIOOOHK.....................",
    "...KHOOIIIOOOHHK.....................",
    "..KHHOOIIOOOOHHK.....................",
    "..KHOOIIIOOOHHK......................",
    ".KHOOIIIOOOOHHK......................",
    ".KHOOIIOOOOHHK.......................",
    "KHOOIIIOOOHHK........................",
    "KHHOIIOOOHHHK........................",
    ".KHHHOOOOHHK.........................",
    "..KKHHHOHHK..........................",
    "....KKHHHHK..........................",
    "......KKHK...........................",
    "........K............................"
  ] };

  const ripples = { x: -9, y: -3, rows: [
    "......ddddddd......",
    "..ddd..nnnnn..ddd..",
    ".d...nn.....nn...d.",
    "d...n.........n...d",
    ".d...nn.....nn...d.",
    "..ddd..nnnnn..ddd..",
    "......ddddddd......"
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
    const phase = t * Math.PI / 18;
    const angle = Math.sin(phase) * 0.58 - 0.46;
    const y = Math.round(3 * Math.cos(phase));
    paint(canoe, 0, Math.round(Math.cos(phase)));
    tilt(oar, 27, 20, angle, 0, y);
    if (t < 17) {
      const x = Math.round(27 - 12 * Math.cos(angle) - 21 * Math.sin(angle));
      paint(ripples, x, 39 + y);
    }
    return canvas;
  };
})();
return canoe_16bit;
},
function(){
const lavender_16bit = (() => {
  // ラベンダーの花束　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", V: "#154336", N: "#237942",
    U: "#4db349", f: "#49266a", h: "#9c6cfa", i: "#cbb7ff"
  };

  const sprig0 = { x: -1, y: 8, rows: [
    "....KKK.....................",
    "...KiiiK....................",
    "...KhiiK....................",
    "..KhihifK...................",
    "..KfhiifK...................",
    ".KhfiiifK...................",
    "KfhiffffKKKK................",
    "KfhhhfifKiiiK...............",
    "KffiiiffhhhiiK..............",
    ".KffffffhihiifK.............",
    "..KfffifhhhiifK.............",
    "...KKhhffiiiffK.............",
    "...KfhihfffffK.......K......",
    "...KfhhhifNfiiK.....KNK.....",
    "...KffiiiffNNiiK....KNK.....",
    "....KfffffhiNNNfK..KNNK.....",
    ".....KffffhhNNNNK..KNNK.....",
    "......KhhffiiUNNNK.KNK......",
    ".....KfhihffffUNNKKNNK......",
    ".....KfhhhifffUNNNKNNK......",
    ".....KffiiiffVKUNNNNNK......",
    "......KfffffNVVUNNNNK.......",
    ".......KfffKKNVKUNKK........",
    "........KKK.KNVVKK..........",
    ".............KNVK...........",
    ".............KNVVK..........",
    "..............KNVVK.........",
    "...............KNVK.........",
    "...............KNVVK........",
    "................KNVK........",
    "................KNVVK.......",
    ".................KNVVK......",
    "..................KNVK......",
    "..................KNVVK.....",
    "...................KNVK.....",
    "...................KNVVK....",
    "....................KNVK....",
    "....................KNVVK...",
    ".....................KNVVK..",
    "......................KNVK..",
    "......................KNVVK.",
    ".......................KNVK.",
    ".......................KNVVK",
    "........................KNVK",
    ".........................KK."
  ] };

  const sprig1 = { x: 23, y: 6, rows: [
    ".....................KKK..",
    "....................KhhhK.",
    "....................KihhK.",
    "..................KKiiihfK",
    ".................KhhfihhfK",
    "................KiiifhhhfK",
    "...............KfiiihfffK.",
    "...............KfiiihhfK..",
    "...............KffhhhffhK.",
    "...............KKfffffhhfK",
    "..............KhhhfffihhfK",
    ".............KiiihffhhhffK",
    "............KfiiihhfffffK.",
    "............KfiiihhffffK..",
    "..K.........KffhhhffhhK...",
    ".KNKK.......KNfffffihhfK..",
    "..KNNKK....KhNhfffiihhfK..",
    "...KNNNK..KiNNhhffhhhffK..",
    "...KNNNNKKfiNNhhffffffK...",
    "....KUNNNKfiNihhfVfffK....",
    ".....KUNNKfNNhhffVKKK.....",
    ".....KUNNNKNNfffVK........",
    "......KUNNNNNffVK.........",
    "......KUNNNNKVNVK.........",
    ".......KUNKKKNVK..........",
    "........KK.KVNVK..........",
    "...........KNVK...........",
    "..........KVNVK...........",
    ".........KVNVK............",
    ".........KNVK.............",
    "........KVNVK.............",
    "........KNVK..............",
    ".......KVNVK..............",
    "......KVNVK...............",
    "......KNVK................",
    ".....KVNVK................",
    ".....KNVK.................",
    "....KVNVK.................",
    "....KNVK..................",
    "...KVNVK..................",
    "..KVNVK...................",
    "..KNVK....................",
    ".KVNVK....................",
    ".KNVK.....................",
    "KVNVK.....................",
    "KNVK......................",
    ".KK......................."
  ] };

  const sprig2 = { x: 9, y: 2, rows: [
    "....KKK...........",
    "...KiiiK..........",
    "...KhiiK..........",
    "..KhihifK.........",
    "..KfhiifK.........",
    ".KhfiiifK.........",
    "KfhiffffKK........",
    "KfhhhfifiiK.......",
    "KffiiiffhiiK......",
    ".KfffffihiifK.....",
    "..KfffhhhiifK.....",
    "..KhhffiiiffK.....",
    ".KfhihfffffK......",
    ".KfhhhifffiiK.....",
    ".KffiiiffhhiiK....",
    "..KfffffhihiifK...",
    "...KffffhhhiifK...",
    "...KhhhffiiiffK...",
    "..KfhihifffffK.K..",
    "..KfNhhiifffK.KNK.",
    "..KffNNiffKK..KNK.",
    "...KffNNNVK..KNNK.",
    "....KfNNNNVK.KNNK.",
    ".....KKUNNNK.KNK..",
    ".......KUNNKKNNK..",
    ".......KUNNNKNNK..",
    "........KUNNNNNK..",
    "........KUNNNNK...",
    ".........KUNKK....",
    ".........KNVK.....",
    ".........KNVVK....",
    "..........KNVK....",
    "..........KNVK....",
    "..........KNVK....",
    "..........KNVVK...",
    "...........KNVK...",
    "...........KNVK...",
    "...........KNVK...",
    "...........KNVVK..",
    "............KNVK..",
    "............KNVK..",
    "............KNVK..",
    "............KNVVK.",
    ".............KNVK.",
    ".............KNVK.",
    ".............KNVK.",
    ".............KNVVK",
    "..............KNVK",
    "..............KNVK",
    "..............KNVK",
    "...............KK."
  ] };

  const sprig3 = { x: 20, y: 0, rows: [
    "..............KKK....",
    ".............KhhhK...",
    ".............KihhK...",
    "...........KKiiihfK..",
    "..........KhhfihhfK..",
    ".........KiiifhhhfK..",
    "........KfiiihfffK...",
    "........KfiiihhfhhK..",
    "........KffhhhffihhK.",
    ".........KfffffiihhfK",
    ".........KhfffiiihhfK",
    "........KiiihffhhhffK",
    ".......KfiiihhfffffK.",
    ".......KfiiihhffffK..",
    ".......KffhhhffhhK...",
    "........KfffffihhfK..",
    ".......KhhfffiihhfK..",
    "......KiiihffhhhffK..",
    ".....KfiiihhfffffK...",
    ".....KfiiihhffffK....",
    ".K...KffhhhffVKK.....",
    "KNKK..KfffffNVK......",
    ".KNNKK.KfffVNVK......",
    "..KNNNK.KKKNNK.......",
    "..KNNNNK..KNNK.......",
    "...KUNNNK.KNVK.......",
    "....KUNNKKNNVK.......",
    "....KUNNNKNNK........",
    ".....KUNNNNNK........",
    ".....KUNNNNVK........",
    "......KUNVNVK........",
    ".......KKNVK.........",
    "........KNVK.........",
    ".......KVNVK.........",
    ".......KNVK..........",
    ".......KNVK..........",
    ".......KNVK..........",
    "......KVNVK..........",
    "......KNVK...........",
    "......KNVK...........",
    "......KNVK...........",
    ".....KVNVK...........",
    ".....KNVK............",
    ".....KNVK............",
    ".....KNVK............",
    "....KVNVK............",
    "....KNVK.............",
    "....KNVK.............",
    "....KNVK.............",
    "...KVNVK.............",
    "...KNVK..............",
    "...KNVK..............",
    "....KK..............."
  ] };

  const sprig4 = { x: 16, y: -4, rows: [
    ".......KKK.....",
    "......KiiiK....",
    "......KhiiK....",
    ".....KhihifK...",
    "....KifhiifK...",
    "...KhhfiiifK...",
    "..KfhihfffKK...",
    "..KfhhhiffiiK..",
    "..KffiiiffhiiK.",
    "...KfffffihiifK",
    "....KfffhhhiifK",
    "...KhhhffiiiffK",
    "..KfhihifffffK.",
    "..KfhhhiifffK..",
    "..KffiiiffhiiK.",
    "...KfffffihiifK",
    "....KfffhhhiifK",
    "...KhhhffiiiffK",
    "..KfhihifffffK.",
    "..KfhhhiifffK..",
    "..KffiiiffKK...",
    "...KfffffVK....",
    "....KfffNVK....",
    ".....KKKNVK....",
    ".K.....KNVK.K..",
    "KNKK...KNVKKNK.",
    ".KNNKK.KNVKKNK.",
    "..KNNNKKNVKNNK.",
    "..KNNNNKNVKNNK.",
    "...KUNNNNVKNK..",
    "....KUNNNVNNK..",
    "....KUNNNVNNK..",
    ".....KUNNNNNK..",
    ".....KUNNNNK...",
    "......KUNVK....",
    ".......KNVK....",
    ".......KNVK....",
    ".......KNVK....",
    ".......KNVK....",
    ".......KNVK....",
    ".......KNVK....",
    ".......KNVK....",
    ".......KNVK....",
    ".......KNVK....",
    ".......KNVK....",
    ".......KNVK....",
    ".......KNVK....",
    ".......KNVK....",
    ".......KNVK....",
    ".......KNVK....",
    ".......KNVK....",
    ".......KNVK....",
    ".......KNVK....",
    ".......KNVK....",
    ".......KNVK....",
    ".......KNVK....",
    "........KK....."
  ] };

  const bow = { x: 6, y: 31, rows: [
    ".....KK........................KKK....",
    "....KSSKK..................KKKKSSSK...",
    "..KKSSCCSKK.......KKK...KKKSSSCWWSSK..",
    ".KSSCCCWWWSKKK...KAAAKKKSSSSCWWWWCSK..",
    "KSSCWWWWWWWWCSKKKCCCAASSSCCWWWWWWWCSK.",
    "KSSCCWWWWWWWWWCSCWWCCAACCWWWWWWWWWCSK.",
    "KSSCCWWWWWWWWWWBACCCAAABWWWWWCCCCCCSSK",
    "KSSSCCCCCCCCCCCBAAAAAAABCCCCCCCCCCCSSK",
    ".KSSCCCCCCCCCCSBBAAAAABBSCCCCCCCCCSSK.",
    ".KSSCCCCCCSSSSSSBBAAABBSSSSSCCCCCCSK..",
    ".KSSCCSSSSSSSSSSWBBBBBCCSSSSSSSSCCSK..",
    ".KSSSSSSSSSSKKSWWWBBBSCCCSKKSSSSSSK...",
    "..KKKSSSSSKKKSWWWSSSSSSCCCSKKKKSSK....",
    ".....KKKKK.KSSWWSSSKSSSSCCCSKK.KK.....",
    "...........KSWWWSSSKKSSSSCCCSSK.......",
    "..........KSWWWSSSSK.KSSSSCCCSSK......",
    ".........KSWWWSSSSSK.KSSSSSCCCSSK.....",
    "........KSSWWSSSSSK...KSSSSSCCSSSK....",
    "........KSSSSKSSSSK...KSSSSKKKKKSSK...",
    ".......KSSKKK.KSSSK....KSKK.....KK....",
    "........KK....KSSSK.....K.............",
    "...............KSK....................",
    "...............KSK....................",
    "................K....................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 12, 1, 1);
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
    const phase = t * Math.PI / 30;
    [sprig0, sprig1, sprig2, sprig3, sprig4].forEach((stem, i) => {
      const angle = Math.sin(phase + i * 0.46) * 0.085;
      tilt(stem, 24, 38, angle);
    });
    bend(bow, (_, y) => Math.max(0, y - 39) * Math.sin(phase * 2 - y / 3) * 0.16);
    return canvas;
  };
})();
return lavender_16bit;
},
function(){
const sewingmachine_16bit = (() => {
  // 足踏みミシン　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", H: "#733828", J: "#aa5128",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", Q: "#0b5263",
    Z: "#10959a", X: "#3bd7bf", n: "#bcf4ff"
  };

  const machine = { x: -2, y: -2, rows: [
    "......................KKKKKKKKKKKKKKKKK..................",
    ".....................KKKKKKKKKKKKKKKKKKK.................",
    ".....................KKJJJJJJJJJJJJJJJKK.................",
    ".....................KKJJJJJJJJJJJJJJJKK.................",
    "..................KKKKKKKMRRRRRRRREMKKKK.................",
    "..............KKKKKKKKKRRRRRRRRRRREMKKK..................",
    "...........KKKKKKKKRRRRKKMRRRRRRRREMKKK..................",
    "..........KKKKKRRRRKKKKKKMERRRRRREEMKKKKK................",
    ".........KKKRRRKKKKKKKKJJJJJJJJJJJJJJJKKKK...............",
    ".......KKKKKRKKKKKKKKKKJJJJJJJJJJJJJJJKKKKKK.............",
    "......KKKKKKRDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK............",
    ".....KKKKKKDRBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKKKK...........",
    "....KKKKKDDRGBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKKKKK.........",
    "....KKKKDDGRGBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKKKK........",
    "....KKKDDGGRBBBBBBBBBBBBBBBBBBDDDDDDDBBBBBBDDKKKKK.......",
    "....KKKDGGGRBOOOOOOOOOOOOOOOOOOOOODDDDDDDDDDDDKKKK.......",
    "....KKKDGGDRDOOOOOOOOOOOOOOOOOOOOODDDDDDDDDDDDKKKK.......",
    "....KKKDDDDRDGDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK.......",
    "....KKKDDDDRGGGDDDDDDDDDDDDDDDDDDDDOODDDDDDDDDKKKK.......",
    "....KKKDDDRGGGGGDDDDDDDDDDDDDDDDDDDOOODDDDDDDDKKKK.......",
    "....KKKDDDRDGGGDDKKKKKKKKKKKKKDDDDDDOOODDDDDDDKKKK.......",
    "....KKKDDDRDDGDDDKKKKKKKKKKKKKKDDDDDDOODDDDDDDDKKKK......",
    "....KKKDDBRSSSBDKKKKKKKKKKKKKKKKDDDDDOOODDDDDDDKKKK......",
    "....KKKDBCCCCCCBKKKKKKKKKKKKKKKKKDDDDDOOODDDDDDKKKK......",
    "....KKKDBAAAAASBKKKK.........KKKKDDDDDOOODDDDDDKKKK......",
    "....KKKKBAAAAASBKKK..........KKKKKDDDDOODDDDDDDKKKK......",
    ".....KKKBSAAASSBKKK...........KKKKDDDDOODDDDDDDKKKK......",
    "......KKBBSSSSBBKK.............KKKKDDDOODDDDDDDKKKK......",
    "......KKKBBBBBBKKK.............KKKKDDDOODDDDDDDKKKK......",
    ".......KKKKKKKKKK..............KKKKDDDOODDDDDDDKKKK......",
    "........KKKKKKKK..............KKKKKKDDOODDDDDDDKKKK......",
    "..............................KKKKKKDDOODDDDDDDKKKK......",
    "..............................KKKKKDDDOODDDDDDDKKKK......",
    "..............................KKKKKDDDOODDDDDDDDKKK......",
    "..............................KKKKDDDDOODDDDDDDDKKKK.....",
    ".............................KKKKDDDDDDDDDDDDDDDKKKK.....",
    "............................KKKKDDDDDDDDDDDDDDDDKKKK.....",
    "...........................KKKKKDGGGGGGGGGGGGDDDKKKK.....",
    "..........................KKKKKDDGGGGGGGGGGGGDDDKKKK.....",
    ".........................KKKKKDDDDDDDDDDDDDDDDDDKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    ".KKKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDKKK.",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKK",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK",
    "KKKBBYYYYYYYYYYYYYYYYYOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOBDKKK",
    "KKKBBOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOBDKKK",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKK",
    "KKKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKKK",
    ".KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const wheel = { x: 34, y: 11, rows: [
    ".......KKKKKK........",
    ".....KKSSSSSBKK......",
    "....KSSSSSSSSSBKK....",
    "...KSSAAAAASSSSBBK...",
    "..KSSAAAAAAASSSSBKK..",
    ".KSSAACDDAAADDSSSBK..",
    ".KSSAADDDAAADDDSSBBK.",
    ".KSSADDDDGGGDDDDSBBK.",
    "KKSSSDDDGGGGGDDDSBBKK",
    "KKSSAAAGGGHGGGAAABBKK",
    "KKSSAAAGGHHHGGAAABBKK",
    "KKSSAAAGGGHGGGAAABBKK",
    "KKBSSDDDGGGGGDDDBBBKK",
    ".KKBSDDDDGGGDDDDBBKK.",
    ".KKKBSDDDAAADDDBBKKK.",
    "..KKBBBDDAAADDBBBKK..",
    "..KKKKBBBAAABBBKKKK..",
    "...KKKKKBBBBBKKKKK...",
    "....KKKKKKKKKKKKK....",
    "......KKKKKKKKK......",
    "........KKKKK........"
  ] };

  const cloth = { x: 0, y: 36, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKK...",
    "KQZZZZZZZZZZZZZZZZZZZZQK..",
    "KQQXXnnnnnnnnnnnnnXXXZQQK.",
    ".KQZXnnnnnnnnnnnnnXXXZZQK.",
    ".KQQXXXXXXXXXXXXXXXXXXZQQK",
    "..KQZXXXXXXXXXXXXXXXXXZQQK",
    "..KQQXXXXXXXXXXXXXXXXZQQK.",
    "..KQQZXXXXXXXXXXXXXZZZQQK.",
    "...KQQZXXXXXXXXXXZZZZQQK..",
    "...KQQZXXXXXXXXXZZZZQQQK..",
    "....KQQZXXXXXXZZZZZZQQK...",
    "....KQQZXXXXZZZZZZZQQK....",
    ".....KQQZXZZZZZZZZQQQK....",
    "......KQZZZZZZZZZZQQK.....",
    "......KQQZZZZZZZZQKK......",
    ".......KQQQQQQQKKK........",
    "........KQQKKKK...........",
    ".........KK..............."
  ] };

  const needle = { x: 8, y: 22, rows: [
    ".KKK.",
    "KSSSK",
    "KSSSK",
    "KBWSK",
    "KBWSK",
    "KBWMK",
    "KBWMK",
    "KBWMK",
    "KBWMK",
    "KBWMK",
    "KBWMK",
    "KBWMK",
    "KBWMK",
    "KBWMK",
    ".KKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
    const t = frame % 36;
    const a = t * Math.PI / 9;
    paint(machine);
    tilt(wheel, 44, 21, a);
    paint(cloth, Math.floor(t / 6));
    for (let i = 0; i < Math.floor(t / 6); i++) span(11 + i * 3, 39, 2, "R");
    paint(needle, 0, Math.round(Math.cos(a * 3) * 3) + 1);
    return canvas;
  };
})();
return sewingmachine_16bit;
},
function(){
const healthpack_16bit = (() => {
  // 救急ポーチ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828"
  };

  const lining = { x: -1, y: 11, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEKKK.....",
    "....KKKEPHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHPEKKK....",
    "...KKKERHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHEEKKK...",
    "..KKKERHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHHEEKKK..",
    ".KKKERHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHHEEKKK.",
    "KKKERHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHHEEKKK",
    "KKMRRHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHREMKK",
    "KKMRRHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHREMKK",
    "KKMRRHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHREMKK",
    "KKMRRHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHHREMKK",
    "KKMRRRHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHHRREMKK",
    "KKMRRRRHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHHRRREMKK",
    "KKMRRRRRHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHRRRREMKK",
    "KKMRRRRRRHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHRRRRREMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMKK",
    "KKKMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMKKK",
    ".KKKMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMKKK.",
    "..KKKMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMKKK..",
    "...KKKMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMKKK...",
    "....KKKMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMKKK....",
    ".....KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const roll = { x: 9, y: 1, rows: [
    ".........KKKKK.........",
    ".....KKKKWWWWWKKKK.....",
    "....KBWWWAAAAAWWWBK....",
    "...KWWAAAWWWWWAAAWWK...",
    "..KWWAWWWWDDDWWWWAWWK..",
    ".KWWAWWWDDDDDDDWWWAWWK.",
    "KBWWAWWDDDDDDDDDWWAWWBK",
    "KBWWAWWWDDDDDDDWWWAWWBK",
    "KBBWWAWWWWDDDWWWWAWWBBK",
    "KCBBWWAAAWWWWWAAAWWBBK.",
    "KCCBBBWWWAAAAAWWWBBBSK.",
    "KCCWBBBBBWWWWWBBBBBSSK.",
    "KCCWWBBBBBBBBBBBBBSSSK.",
    "KCCWWWWWWBBBBBCCCCSSSK.",
    "KCCCCCCCCCCCCCCCCCCCCK.",
    "KCCCCCCCCCCCCCCCCCCCCK.",
    "KCCWWWWWWCCCCCCCCCSSSK.",
    "KCCWWWWWWCCCCSSSSSSSSK.",
    "KCCWWWWWWSSSSCCCCCSSSK.",
    "KCCWSSSSSCCCCCCCCCSSSK.",
    "KSSSWWWWWCCCCCCCCCSSSK.",
    "KCCWWWWWWCCCCCCCCCSSSK.",
    "KCCWWWWWWCCCCCCCCCSSSK.",
    "KCCWWWWWAAAAAAACCCSSSK.",
    "KCCWAAAAAAAAAAAAAAASSK.",
    "KCAAAAAAAAAAAAAAAAAAAK.",
    "KCAAAAAAAAAAAAAAAAAAAK.",
    "KAAAAAAAAAAAAAAAAAAAAAK",
    "KSAAAAAAAAAAAAAAAAAAAK.",
    ".KAAAAAAAAAAAAAAAAAAAK.",
    "..KKAAAAAAAAAAAAAAAKK..",
    "....KKKKAAAAAAAKKKK....",
    "........KKKKKKK........"
  ] };

  const front = { x: 0, y: 18, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    "....KSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDK....",
    "....KSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDK....",
    "....KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    "...KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEK...",
    "..KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEK..",
    ".KERRRRRRRRRRRRRRRRRRMWWWWWWWWCMRRRRRRRRRRRRRRRREEK.",
    "KMRRRRRRRRRRRRRRRRRRRMWWWWWWWWCMRRRRRRRRRRRRRRRRREMK",
    "KMRRRPPRRRRRRRRRRRRRRMWWWWWWWWCMRRRRRRRRRRRRRRRRREMK",
    "KMRRRPPRRRRRRRRRRRRRRMWWWWWWWWCMRRRRRRRRRRRRRRRRREMK",
    "KMRRRPPRRRRRRRRRRRRRRMWWWWWWWWCMRRRRRRRRRRRRRRRRREMK",
    "KMRRRPPRRRRRRRRRRRRRRMWWWWWWWWCMRRRRRRRRRRRRRRRRREMK",
    "KMRRRPPRRRRRRRRMWWWWWWWWWWWWWWWWWWWWCMRRRRRRRRRRRMMK",
    "KMRMRPPRRRRRRRRMWWWWWWWWWWWWWWWWWWWWCMRRRRRRRRRRMMMK",
    "KMRMMPPRRRRRRRRMWWWWWWWWWWWWWWWWWWWWCMRRRRRRRRRRMMMK",
    "KMRMEPPRRRRRRRRMWWWWWWWWWWWWWWWWWWWWCMRRRRRRRRRMMMMK",
    "KMRREPPRRRRRRRRMWWWWWWWWWWWWWWWWWWWWCMRRRRRRRRREMMMK",
    "KMRREPPRRRRRRRRMWWWWWWWWWWWWWWWWWWWWCMRRRRRRRREEMMMK",
    "KMRRMPPRRRRRRRRMWWWWWWWWWWWWWWWWWWWWCMRRRRRRREEEMMMK",
    "KMRRMPPERRRRRRRMCCCCCCWWWWWWWWCCCCCCCMRRRRRREEEEMMMK",
    "KMRRMPPEERRRRRRMMMMMMMWWWWWWWWCMMMMMMMRRRRRREEEEMMMK",
    "KMRRMEEEERRRRRRRRRRRRMWWWWWWWWCMRRRRRRRRRRREEEEEMMMK",
    "KMRRRMEEEEEEEEEEEEEEEMWWWWWWWWCMRRRRRRRRRREEEEEEMMMK",
    "KMRRRMEEEEEEEEEEEEEEEMWWWWWWWWCMEEEEEEEEEEEEEEEEMMMK",
    "KMRRRMEEEEEEEEEEEEEEEMCCCCCCCCCMEEEEEEEEEEEEEEEEMMMK",
    "KMERRMEEEEEEEEEEEEEEEMCCCCCCCCCMEEEEEEEEEEEEEEEEMMMK",
    ".KMERMMEEEEEEEEEEEEEEMMMMMMMMMMMEEEEEEEEEEEEEEEEMMK.",
    "..KMEMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMK..",
    "...KMEMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMK...",
    "....KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK....",
    ".....KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK.....",
    "......KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const zip = { x: 5, y: 15, rows: [
    "..KKKKKK..",
    ".KDBBBBDK.",
    "KDAAAAAADK",
    "KDSSSSSBDK",
    "KDSSSSSBDK",
    "KDBBBBBBDK",
    "KDBBBBBDDK",
    ".KBBDBBDK.",
    "KBCKKKBBK.",
    "KBCK.KBBK.",
    "KBCK.KBBK.",
    "KBCK.KBBK.",
    "KBBK.KBBK.",
    ".KBBKBBK..",
    ".KBBBBBK..",
    "..KBBBK...",
    "...KKK...."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const age = (t + 28) % 56;
    const zipX = Math.round(Math.min(1, Math.max(0, Math.min(age - 3, 52 - age) / 13)) * 33);
    const pull = Math.round(Math.min(1, Math.max(0, Math.min(age - 11, 43 - age) / 9)) * 20);
    paint(lining);
    if (pull) paint(roll, 0, 20 - pull);
    paint(front);
    for (let i = 6; i < 46; i += 3) span(i, 20, 1, "C");
    paint(zip, zipX);
    return canvas;
  };
})();
return healthpack_16bit;
},
function(){
const cloudserver_16bit = (() => {
  // 稼働中のサーバー　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", Y: "#fff28a", V: "#154336",
    U: "#4db349", L: "#adec55", Q: "#0b5263", Z: "#10959a",
    z: "#9cffe7", n: "#bcf4ff"
  };

  const housing = { x: 3, y: 0, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK.....",
    "....KBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBK....",
    "...KBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBK...",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK..",
    "..KDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDK..",
    "...KDBSSSSSSSSSSSSSSDDDDDSSSSSSSSSSSSSSBBDK...",
    "....KDBBBBBBBBBBBBBBDDSSDBBBBBBBBBBBBBBBDK....",
    ".....KDDDDDDDDDDDDDDDDSSDDDDDDDDDDDDDDDDK.....",
    "......KKKKKKKKKKKKKKDDSSDKKKKKKKKKKKKKKK......",
    "...................KDDSSDK....................",
    "...................KDAAADK....................",
    "...................KCCCAAK....................",
    ".KKKKKKKKKKKKKKKKKKCCCQCAAKKKKKKKKKKKKKKKKKKK.",
    "KDSSSSSSSSSSSSSSSSDACQQQAADSSSSSSSSSSSSSSSSSDK",
    "KDSSSSSSSSSSSSSSSSDAQQQQQADSSSSSSSSSSSSSSSSSDK",
    "KDDDDDDDDDDDDDDDDDDDAQQQADDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDAQADDDDDDDDDDDDDDDDDDDDDK",
    ".KKKKKKKKKKKKKKKKKKKDDDDDKKKKKKKKKKKKKKKKKKKK.",
    "....................KDDDK.....................",
    ".....................KKK......................"
  ] };

  const rack = { x: 1, y: 0, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK...",
    "..KBCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAAABK..",
    ".KBSCCCCCCCCCCCCCCCCCCCCCSSSSSSSSSSSSSSBBBSSSSBBK.",
    "KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBSSSSBDK",
    "KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBBBSSSBDK",
    "KDSSSBBSDDSDDSDDSDDSDDSSSSSSSSSSSSSSKBBBBBBBKSSBDK",
    "KDSSSBBSDDSDDSDDSDDSDDSSSSSSSSSSSSSSKBBBBBBBKSSBDK",
    "KDSSSBBSDDSDDSDDSDDSDDSSSSBBBBBSSSSSKKBBBBBKKSSBDK",
    "KDSSSBBSDDSDDSDDSDDSDDSSSSBBBBBSSSSSSKKBBBKKSSSBDK",
    "KDBSSBBSDDSDDSDDSDDSDDSSSSSSSSSSSSSSSSKKKKKSSSBBDK",
    ".KDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKKSSSBBDK.",
    "..KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK..",
    "...KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const led = { x: 38, y: 4, rows: [
    "..UUU..",
    ".LYYUU.",
    "VLLLUUV",
    "VLLLUUV",
    "VVUUUVV",
    ".VVVVV.",
    "..VVV.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 7, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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
    const t = frame % 36;
    paint(housing);
    for (let i = 0; i < 3; i++) {
      paint(rack, 0, 14 * i);
      const age = (t + 36 - 7 * i) % 36;
      if (age < 18) paint(led, 0, 14 * i);
      if (age < 5) span(27, 8 + 14 * i, 5, "n");
    }
    if (t >= 16) {
      const x = 5 + (t - 16) * 2;
      disk(x, 50, 2, "Z");
      span(x - 1, 50, 3, "z");
    }
    return canvas;
  };
})();
return cloudserver_16bit;
}
]);
