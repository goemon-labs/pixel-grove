window.pixelBatch("771-16bit",[
function(){
const umbrellaspin_16bit = (() => {
  // 和傘の傘回し　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", t: "#ffdab3"
  };

  const player = { x: 2, y: 11, rows: [
    "...............KKKKKKKK...............",
    "..........KKKKKDKKKKKKKKK.............",
    "........KKKKKKKKKKKKKKKKKKKK..........",
    ".....KKKKKKKKKKBBBKKKKKKKKKKKK........",
    "..KKKDDDKKKKKBBBBBKKKKKKKKKKKKKK......",
    ".KBBBBBBBDBBBBBBKKKKKKKKKKKKKKKKK.....",
    ".KBBBBBBBDDBBBKKKKKKKKKKKKKKKKKKK.....",
    "KBBBBBBBBBDKKKKKKKKKKKKKKKKKKKKKK.....",
    "KBBBBBBBBBDKKKKKKDDKKKKKKWDDKKKKK.....",
    "KBBBBGGGBBDKKKDDDWWWKKKKWWWWDDKKK.....",
    "KKBBYYYGGDDKKKKKWWWWWWKWWWWWWWKKK.....",
    ".KBHYYYGGHKWKKKWKKWWWWWWWWWKKWWKK.....",
    ".KKHYYYGGHKWWKWKWWKWWWWWWWKWWKWSK.....",
    "..KHHGGGHHWWWWWKWWKWWWWWWWKWWKWWK.....",
    "..KKHHHHHWWWWWWKKKKWWWWWWWKKKKWWK.....",
    "..KKKHHHSWWWRRRKHHKWWWWWWWKHHRWWK.....",
    "...KKDDSSSWRRRRRKKWWWWWWWWWKRRRSK.....",
    "...KKKDDSSRRRRRRRWWWWWWWWWWRRRRRK.....",
    "....KKDDSSWRRRRRWWWWWMMMWWWWRRRK......",
    "....KKKDDSSWRRRWWWWWMMMMMWWWWRK.......",
    ".....KKKDDSSWWWWWWWWWMMMWWWWWK........",
    "......KKKKDSSWWWWWWWWWWWWWWWK.........",
    ".....KKaaKKDSSSWWWWWWWWWWWSKKKKKKKK...",
    "...KKaWWaaaKKKSSSSWWWWWSSKabbbbbbbbK..",
    "..KaaaWWaaWWaKKKKSSSSSKKCCbcccccccbbK.",
    "..KaaWWWaaWWaaaKKKKKWaaaCacccWWccWWbaK",
    "..KaaWWaaWWWaaWWaaRRRaaaCacccWWccWWbaK",
    "..KaWWWaaWWaaaWWaaaOOOOOOacccWWccWWbaK",
    "..KaWWaaaWWaaWWWaaaaaYYYYacccWWccWWbaK",
    "..KaWWaaWWWaaWWaaaaaaMMMMacccWWccWWbaK",
    "...KKaaaWWaaWWWaaaaaOOOOOacccWWccWWbaK",
    ".....KKKWWaaWWaaaaaaHHHHHabccWWccWWbaK",
    "......KKaaaaWWaaaaaaCCaaaCabbbbbbbbaK.",
    ".....KKKaaCCaaaaaaaaCCaaaCCaaaaaaaaK..",
    ".....KKKaCCCaaCCaaaaCCaaaaCCaKKKKKK...",
    ".....KKKaCCaaaCCaaaaCCaaaaCCaaKK......",
    ".....KKaaCCaaaCCaaaaCCaaaaCCaaKK......",
    "....KKKaaCCaaaCCaaaaCCaaaaCCaaKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    ".....KKHOOOOOOOOJHKKHOOOOOOOOOJHK.....",
    "......KHJOOOOOOJJHKKHJOOOOOOOJJHK.....",
    "......KHHJJJJJJJHHKKHHJJJJJJJJHHK.....",
    ".......KHHHHHHHHHK..KHHHHHHHHHHK......",
    "........KKKKKKKKK....KKKKKKKKKK......."
  ] };

  const shaft = { x: 27, y: 5, rows: [
    ".KKK..............",
    "KITHK.............",
    "KITHK.............",
    "KTITHK............",
    "KHITHK............",
    ".KITHK............",
    ".KTITHK...........",
    ".KHITHK...........",
    "..KITHK...........",
    "..KTITHK..........",
    "..KHITHK..........",
    "...KITHK..........",
    "...KTITHK.........",
    "...KHITHK.........",
    "....KITHK.........",
    "....KTITHK........",
    "....KHITHK........",
    ".....KITHK........",
    ".....KTITHK.......",
    ".....KHITHK.......",
    "......KTITHK......",
    "......KHITHK......",
    ".......KITHK......",
    ".......KTITHK.....",
    ".......KtttHK.....",
    "......KFFFttK.....",
    ".....KFFFFFttK....",
    "....KHtFFFtttHK...",
    "....KHtttttttHK...",
    "...KKHHtttttHHK...",
    "..KtttHHtttHHHK...",
    "..KttttHHHHHHHK...",
    "..KttttHHHHtttHK..",
    "..KHHHHHHHFFFttK..",
    "..KHHHHHHFFFFFttK.",
    "...KKKKKHtFFFtttHK",
    ".......KHtttttttHK",
    ".......KHHtttttHHK",
    "........KHHtttHHK.",
    ".........KHHHHHK..",
    "..........KHHHK...",
    "...........KKK...."
  ] };

  const parasol = { x: 0, y: 1, rows: [
    ".........................K..........................",
    "........................KMK.........................",
    ".....................KKKOOOK........................",
    ".................KKKKMMYYYGGKKK.....................",
    "............KKKKKMMMMMHGGGGGHMMKKKKKK...............",
    "........KKKKMMMMMERRPPPGGGGGPPPPREMMMKKKKKK.........",
    ".....KKKMMMEEERRRPPPPPPPHHHPPPRRRRRRRREEEMMKKKK.....",
    "....KMMMEEERRRRPPPPPPPPPPPPPRRRRRRRRRRRRRREEEMMK....",
    "..KKMMEEERRRPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRREEEMKK..",
    ".KMMEERRRRPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMK.",
    "KMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "KMHHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHK.",
    "KMHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    ".KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const cup = { x: -2, y: -2, rows: [
    "..KKKKKKKKKKK..",
    ".KKKKKKKKKKKKK.",
    "KKKHOOOOOOOHKKK",
    "KKHYYHHHHHYYHKK",
    "KKHYYYYYYYYYHKK",
    "KKHFFFGGGTTTHKK",
    "KKHFFFGGGTTTHKK",
    "KKHOGGGGGTTTHKK",
    "KKHHOOOOOOOHHKK",
    "KKKHHHHHHHHHKKK",
    ".KKKKKKKKKKKKK.",
    "..KKKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 21, 1, 1);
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
    const t = frame % 60;
    const phase = (t + 9) % 60;
    const a = phase * Math.PI / 30;
    paint(player);
    paint(shaft);
    paint(parasol);
    for (let i = 0; i < 8; i++) {
      const x = 4 + (i * 5 + Math.floor(t * 2 / 3)) % 40;
      stroke(25 + Math.round((x - 25) * .26), 7, x, 11, 1, "M");
    }
    const f = (phase % 30) / 30;
    const x = 20 + Math.round(13 * Math.cos(a));
    const h = -3 + Math.round((Math.abs(x - 20) / 5) - 7 * Math.sin(Math.PI * f));
    tilt(cup, 5, 4, f * Math.PI * 2, x, h);
    return canvas;
  };
})();
return umbrellaspin_16bit;
},
function(){
const bambooghost_16bit = (() => {
  // 節穴の竹おばけ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", R: "#f43c49", P: "#ff8980",
    H: "#733828", J: "#aa5128", G: "#ffbf2f", Y: "#fff28a",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55"
  };

  const bamboo = { x: -2, y: 11, rows: [
    "......................................KKK................",
    ".................................KKKKKVVVK...............",
    "............................KKKKKVVVVVVVVK...............",
    "......................KKKKKKVVVVVVVVNNNNVK...............",
    ".................KKKKKVVVVVVNNUUUUUNNNNNVK...............",
    "..............KKKVVVNUUUUUUUUUUUUUUNNNNNVK...............",
    ".............KVNUUUUUUUUUUUUUUUUUUUNNNNNVK...............",
    ".............KVNUUUUUUUUUUUUUUUUUUUNNNNNVK...............",
    ".............KVNUUULLUUUUUUUUUUUUUUNNNNNVK...............",
    "............KVNNNNNNNNNNNNNNNNNNNNNNNNNVK............K...",
    "...........KVLLLLLLLLLLLLLLLLLLLLLLLLLLLVK.........KKVK..",
    "..K........KVNUUUUUUUUUUUUUUUUUUUUUUUUNNVK........KVVVK..",
    ".KVKK......KVVNNNNNNNNNNNNNNNNNNNNNNNNNVVK......KKVVUVK..",
    ".KVVVKK.....KVVVVVVVVVVVVVVVVVVVVVVVVVVVK......KVVUUUK...",
    "..KUVVVKK....KVNNUULLUVKYYYKKKKKKKGYGNNVK....KKVVUUUVK...",
    "..KUUUVVVKK..KVNNUULLVKYYYYYKKKKKGYYYGNVK...KVVVUULUVK...",
    "..KVUUUUVVVK.KVNNUULVKGWWYKYGKKKKYYYKYNVK..KVVUUULUVVK...",
    "...KULUUUUVK.KVNNUUVKKYWWYKYYKKKGYYKKKGVK..KVUUUULUVK....",
    "...KVULUUUVVK.KVNUVKKGYYYKKKYGKKGYYKKKGVK.KVVUUULUUVK....",
    "...KVUULUUUVK.KVNUVKKGYYYKKKYGKKGGYKKKGVK.KVUUUULUVVK....",
    "...KVUULUUUVVKKVNUVKKGGYYKKKGGKKKGGYKGKVKKVVUUULUUVVK....",
    "....KVUULUUUVKKVNUVKKKGYYYKYGKKKKGGGGGKVKKVUUULUUVVK.....",
    "....KVUUULUUVVKVNUVKKKGGYYKGGKKKKKGGGKKVKVVUUULUUVVK.....",
    "....KVVUUULUUVKVNNUVKKKGGGGGKKKKKKKKKKNKKVUUULUUVVK......",
    ".....KVUUULUUVVVNNULVKKKGGGKKKKKKKKKKNNKVVUUUUUVVK.......",
    ".....KVVUUULUVVVNNULLVKKKKKKKKKKKKKKNNVKVUUUUVVVK........",
    "......KVVVUUUUVVNNULLUVKKKKKKKKKKKKKKKVVVUUUVVVKKK.......",
    "......KKKVVUUUVVNNULLUUVKKKKKKKKKKKKKKVVUUUVVVNNVVKKKK...",
    ".KKKKKVVVVVVUUUVNNULLUUUKKKKKKKKKKKKKKVVUVVVNNNNNNNNVVKK.",
    "KVNNNNNNNNVVVVUVNNULLUUUUUUUUUUUUNNNNNVVVVNNNNNNNNNNNNVVK",
    ".KVNNNNNNNNNVVVVNNULLUUUUUUUUUUUUNNNNNVVNNNNNNNNNNNNVVVK.",
    "..KVNNNNNNNNNNKVNNULLUUUUUUUUUUUUUNNNNVVVVVVNNNNNNVVVKK..",
    "...KVNNNNNNNNNNVNNNNNNNNNNNNNNNNNNNNNNNNKKKKVVVVVVVKK....",
    "....KVVVVVVVVVVVVLLLLLLLLLLLLLLLLLLLLLLLNK..KKKKKKK......",
    ".....KKKKKKVNUUUUUUUUUUUUUUUUUUUUUUUUUUNNVK..............",
    "...........KVNNNNNNNNNNNNNNNNNNNNNNNNNNNVK...............",
    "............KVVVVVVVVVVVVVVVVVVVVVVVVVVVK................",
    "............KVVNNUUUUUUUUUUUUUUUUUUNNNNNVK...............",
    "............KVVNNNNNNNNNNNNNNNNNNNNNNNNNVK...............",
    "............KVVVVVVVVVVVVVVVVVVVVVVVVVVVVK...............",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKK................"
  ] };

  const top = { x: 9, y: 4, rows: [
    ".......................KKKK....",
    "....................KKKHHHHKKK.",
    ".................KKKHHHHYYYHHHK",
    ".............KKKKHHHYYYVVYYYYHK",
    "..........KKKHHHHYYYVVVVVVVYYHK",
    ".......KKKHHHYYYYVVVVVVVVVVYYHK",
    ".....KKHHYYYYVVVVVVVVVVVVVYYYHK",
    "....KHHYYYVVVVVVVVVVVVVVYYYYHK.",
    "...KHHYYVVVVVVVVVVVVVYYYYYHHVK.",
    "..KHYYYVVVVVVVVVVVYYYYYYHHHVVK.",
    ".KHYYYVVVVVVVVVYYYYYYHHHHNNVVK.",
    "KHYYYVVVVVVVYYYYYHHHHHUNNNNNVK.",
    "KHYYYYVVVYYYYYHHHHUUUUUNNNNNVVK",
    "KVYYYYYYYYYHHHHUUUUUUUUNNNNNVVK",
    "KVHHYYYHHHHHUUUUUUUUUUUNNNNNVVK",
    "KVNNHHHHLLUUUUUUUUUUUUUNNNNNVVK",
    "KVVNNNNNNNNNNNNNNNNNNNNNNNNNVVK",
    "KVLLLLLLLLLLLLLLLLLLLLLLLLLLLVK",
    "KVNUUUUUUUUUUUUUUUUUUUUUUUUNNVK",
    "KVVNNNNNNNNNNNNNNNNNNNNNNNNNVVK",
    ".KVVVVVVVVVVVVVVVVVVVVVVVVVVVK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const joint = { x: 9, y: 14, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKK.....",
    "....KNNNNNNNNNNNNNNNNNNNNNK....",
    "...KNLLLLLLLLLLLLLLLLNNNNNNK...",
    "..KVUULLLUUUUUUUUUUUUNNNNNNVK..",
    "..KVUULLLUUUUUUUUUUUUNNNNNNVK..",
    "..KVUULLLUUUUUUUUUUUUNNNNNNVK..",
    "..KNNNNNNNNNNNNNNNNNNNNNNNNNK..",
    ".KNLLLLLLLLLLLLLLLLLLLLLLLLLNK.",
    "KVNUUUUUUUUUUUUUUUUUUUUUUUUNNVK",
    ".KVNNNNNNNNNNNNNNNNNNNNNNNNNVK.",
    "..KVVVVVVVVVVVVVVVVVVVVVVVVVK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const tongue = { x: 24, y: 36, rows: [
    ".KKKKKKKKK.................",
    "KMMMMMMMMMK................",
    ".KRRRRRRRMMK............K..",
    ".KMRRRRRRRMK...........KMK.",
    "..KRRRRRRRMMK........KKMMK.",
    "..KMRRRRRRRMMK......KMMMRK.",
    "...KMRRRRRRRMKKKKKKKMMRRRK.",
    "...KMMRRPPRRMMMMMMMMRRRRRMK",
    "....KMRRPPPPRRRRRRRRRRRRRMK",
    "....KMMRRPPPPRRRRRRRRRRRRMK",
    ".....KMMRRRPPPPPPPPPPRRRMMK",
    "......KMMRRRPPPPPPPPPRMMMK.",
    ".......KMMMRRRPPRRRRRMMKK..",
    "........KKMMMMMRRRRMMMK....",
    "..........KKKKKMMMMMKK.....",
    "...............KKKKK......."
  ] };

  const chick = { x: 15, y: -3, rows: [
    "........K.................",
    ".......KCKKKKK............",
    ".KKK..KCCCCCCAKK..........",
    "KCCCKKCCCCWCCCCAK.........",
    ".KCCCCCCCCWWWCCCAK........",
    "..KCCCCCCCCWWCCCCAK.......",
    "...KCCCCCCCWWWWWCAAK......",
    "...KCCCCWWWWWKKWWWWK......",
    "..KCCCWWWWWWKWWKWWWWK.....",
    "..KSCCCCWWWWKWWKWWHWK.....",
    "..KSCCCCWWWWKJJKWWGHHKK...",
    "..KSCCCCWWWWWKKWWWGGGHHKK.",
    "...KACCCWWWWWWWWWWGGGGGHHK",
    "...KSACCCWWPPPPWWWGGGHHKK.",
    "...KSSAACWWPPPPWWWHHKKK...",
    "....KSSAAAWWWWWWWWWK......",
    ".....KSSSAAAAWWWSKK.......",
    "......KSSSSSSSSSK.........",
    ".......KKKSSSKKK..........",
    "..........KKK............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 27, 1, 1);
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor(j * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.floor(i * row.length / w)]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const phase = (t + 35) % 72;
    const a = pulse(phase, 6, 14, 53, 61);
    const b = pulse(phase, 19, 27, 45, 52);
    const bird = pulse(phase, 26, 33, 40, 46);
    const first = Math.round(6 * a), second = first + Math.round(6 * b);
    paint(bamboo);
    if (a) paint(joint, 0, -first);
    if (b) paint(joint, 0, -second);
    paint(top, 0, -second);
    if (bird) stretch(chick, 26, 14, .8 + .2 * bird, bird, 0, -second - Math.round(3 * bird));
    bend(tongue, (j, y) => (y - 36) * .19 * Math.sin(y * .36 - t * Math.PI / 9));
    return canvas;
  };
})();
return bambooghost_16bit;
},
function(){
const quetzal_16bit = (() => {
  // 長尾のケツァール　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", z: "#9cffe7"
  };

  const bough = { x: -1, y: 18, rows: [
    ".K...................................................",
    "KVKK.................................................",
    "KVUVKK...............................................",
    ".KUUVVK..............................................",
    ".KVUUVVK.............................................",
    ".KVUUUVVK............................................",
    ".KVUUUUVVK.......................................KK..",
    "..KVUUUUVK....KKKKKKKKK......................KKKKHHK.",
    "..KVUUUUUVKKKKHHHHHHHHHKKKKKKKKKK........KKKKHHHHJJK.",
    "...KVVVUUUVHHHJJJJJJJJJHHHHHHHHHHKKKKKKKKHHHHJOOOJJHK",
    "..KHHVVVVVVVTTTTTTTJJJJJJJJJJJJJJHHHHHHHHJOOOOJJJJJHK",
    "..KHJTTVVVTTTTTTTTTJJJJJJJJJJJJJJJJJJJOOOOJJJJJJJHHHK",
    "..KHJTTTTTTTTJJJJJJJJJJJJJJJJJJJJJJOOOJJJJJJJJHHHHKK.",
    "...KHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHKKKK...",
    "...KHJJJJJJJJHHHHHHHHHHHHHHHHJJJJJJJJJJHHHHKKK.......",
    "...KHHHHHHHHHKKKKKKKKKKKKKKKKHHHHHHHHHHKKKK..........",
    "....KKKKKKKKK................KKKKKKKKKK.............."
  ] };

  const long = { x: 0, y: 17, rows: [
    ".......................KK.........",
    "......................KQQKK.......",
    ".....................KQQZQQKK.....",
    "....................KQQZZZZQQKK...",
    "....................KQZZZZZZZQQKK.",
    "...................KQQXXXXZZZZZQQK",
    "..................KQQXXXXZZZZZQQK.",
    ".................KQQZXXXZZZZZQQK..",
    "................KQQZXXXXZZZZQQK...",
    "................KQZXXXXZZZZQQK....",
    "...............KQQZXXXZZZZQQK.....",
    "..............KQQZXXXZZZZQQK......",
    ".............KQQZXXXXZZZQQK.......",
    "............KQQZZXXXZZZQQK........",
    "............KQZZXXXZZZQQK.........",
    "...........KQQZXXXZZZQQK..........",
    "..........KQQZZXXXZZQQK...........",
    "..........KQZZXXXZZQQK............",
    "..........KQZZXXZZQQK.............",
    "..........KQZZXXZZQQK.............",
    "..........KQZXXZZZQQK.............",
    "..........KQZXXZZQQK..............",
    "..........KQZXXZZQQK..............",
    "..........KQZXZZZQQK..............",
    "..........KQZXZZZQQK..............",
    ".........KQQXXZZQQK...............",
    ".........KQQXZZZQQK...............",
    "........KQQQXZZZQQK...............",
    "........KQQZzZZQQK................",
    ".......KQQZzZZQQK.................",
    "......KKQZzZZQQK..................",
    ".....KQZzzZZQQK...................",
    "....KQZzZZZQQK....................",
    "..KKQZzZZZQQK.....................",
    ".KQQZZZQQQQK......................",
    "KQQQQQKKKKK.......................",
    ".KKKKK............................"
  ] };

  const short = { x: 17, y: 20, rows: [
    "..........KK.......",
    ".........KQQKKKK...",
    "........KQQZZQQQKK.",
    "........KQZZZZZZQQK",
    ".......KQQZZZZZQQK.",
    ".......KQZZZZZQQQK.",
    "......KQQZZZZZQQK..",
    "......KQZZZZZQQK...",
    ".....KQQZZZZQQK....",
    ".....KQZZZZQQQK....",
    "....KQQZZZQQQK.....",
    "....KQZZZZQQK......",
    "...KQQZZZQQK.......",
    "...KQZZZQQQK.......",
    "..KQQZZZQQK........",
    "..KQZZZZZQK........",
    "..KQZZZZZQK........",
    "..KQZZXXZQK........",
    "...KQZXXZQQK.......",
    "...KQZXXZZQK.......",
    "...KQZXXZZQK.......",
    "...KQZXXZZQK.......",
    "...KQZXXZQQK.......",
    "...KZZXXZQK........",
    "..KQZZXXQQK........",
    "..KQZZXXQK.........",
    "..KZZZZQK..........",
    ".KQZZZQQK..........",
    ".KZZZQQK...........",
    "KQZQQKK............",
    "KQQKK..............",
    ".KK................"
  ] };

  const quetzal = { x: 13, y: -1, rows: [
    "...................KKKKK..............",
    "................KKKNNNNNKKK...........",
    "...............KUUUUUUUUUNNK..........",
    "..............KUUUUUUUUUUUNNK.........",
    ".............KULLLLLLLUUUUUNNK........",
    "............KULLLLLLLLLUUUUUNNK.......",
    "...........KUULLLLLLLLLUUUUUUNK.......",
    "...........KULLLLLLLLLLLUUUUUNNK......",
    "..........KKUULLLLLLLLLKKKKUUNNK......",
    ".........KNVUULLLLLLLLKKKWWKUNNVK.....",
    "........KNNVUUULLLLLLLKKKWWKUNNVK.....",
    ".......KNNNVUUUUUUUUUUKKKKKKHHNVK.....",
    "......KVNNNVUVUUUUUUUUKKKKKKGGHHKKK...",
    "......KNNNNVVNVVUUUUUUKNNNNKGGGGGHHKK.",
    ".....KVNNNVVUUNNVUUUUUUKKKKGGGGGGGGHHK",
    ".....KVNVVNUUULLUVVUUUUUUUHHGGGGHHHHK.",
    ".....KNVVNUULLLLUUUVVUUUUPPPHHHHHHKK..",
    "....KVVVNNLLLLLUUUNNVVNNNPPPVHHHKK....",
    "....KVVNNLLLLUUUUNNVVNNNNNNVVKKK......",
    "....KVVNULLUUUUUNXNVVNNNVVVVK.........",
    "....KVNUUUUUUUUNXNVVVVVVVVPRK.........",
    "...KVVUUUUUUUNNXNNVVVVVVPPPPRK........",
    "..KVVNUUUUUNNNXNNVRPPPPPPPPPRK........",
    "..KVNUUUNVNNNXNNVVRPPPPPPPPPRK........",
    ".KVVUUNVVVNNNNVVVRRRPPPPPPPRK.........",
    ".KVNNVVVVVNNNVVVRRRRRPPPPPRRK.........",
    "KVVVVVKVVVNVVVMRRRRRRRPPPRRRK.........",
    ".KKKKK.KVVVVNNMMRRRRRRRRRRRK..........",
    "........KVVVNNGGHRRGGHRRRRK...........",
    ".........KVVVVGGHMMGGHRMMK............",
    "..........KKVGGGHVGGGHKKK.............",
    "............KGGHHVGGHHK...............",
    "............KGGHKKGGHK................",
    "............KHHHKKHHHK................",
    ".............KKK..KKK................."
  ] };

  const crown = { x: 22, y: -6, rows: [
    "............K.........",
    "...........KVK........",
    "....KK.....KVVK.......",
    "...KVVKKK.KVUVVK......",
    "...KVVVVVKKVUUVVK.....",
    "....KVUUVVVLLUUUVK....",
    ".KKKKVVUUUVLLLUUUVK...",
    "KVVVKKVUUUUULLLLUUVK..",
    ".KVUUUVVUUUUULLLLUVK..",
    "..KVUUUUUUUUUUULLUUVK.",
    "...KVVUUUUUUVVVUUUUVK.",
    "....KKVVUUVVVKKKVVVVVK",
    "......KVVKKKK...KKKVVK",
    ".......KK..........KK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 14, 1, 1);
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor(j * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.floor(i * row.length / w)]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const lift = pulse(t, 5, 14, 29, 52);
    paint(bough);
    const wave = (y, delay) => {
      const f = t - delay - (y - 22) * .51;
      return Math.max(0, y - 24) * .19 * Math.sin(f * Math.PI / 13) * pulse(f, 0, 7, 21, 35);
    };
    bend(long, (j, y) => wave(y, 7));
    bend(short, (j, y) => wave(y, 11));
    paint(quetzal);
    stretch(crown, 34, 6, 1, .46 + .54 * lift);
    return canvas;
  };
})();
return quetzal_16bit;
},
function(){
const rocketsatchel_16bit = (() => {
  // 蒸気の飛行かばん　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const harness = { x: 6, y: -1, rows: [
    "...............KKKKK...............",
    "............KKKJJJJJKKK............",
    "..........KKJJJTTTTTJJJKK..........",
    "........KKJJTTTTTTTTTTTJJKK........",
    ".......KJJTTTTTJJJJJTTTTTJJK.......",
    ".......KJTTTJJJjjjjjJJJTTTJK.......",
    "......KJTTTJjjjjjjjjjjjJTTTJK......",
    ".....KJTTTJjjjjjjjjjjjjjJTTTJK.....",
    ".....KJTTJjjjjjKKKKKjjjjjJTTJK.....",
    "....KJTTTJjjjKKKKKKKKKjjjJTTTJK....",
    "....KJTTJjJJJJJJJJJJJJJJJjJTTJK....",
    "....KJTTJJIIIIIIIIIIIIIIIJJTTJK....",
    "....KHHHJOOjjOOOOOOOOOjjOJJHHHK....",
    "...KHJJHOOOjjOOOOOOOOOjjOOJHJHHK...",
    "..KHJJJHOOOjjOOOOOOOOOjjOOJHJJHHK..",
    ".KHJJJJHOOOjjOOOOOOOOOjjOOJHJJJHHK.",
    "KjJJJJJHOOOjjOOOOOOOOOjjOOJHJJJJHjK",
    "KjJJJJJHOOOjjOOOOOOOOOjjOOJHJJJJHjK",
    "KjJJJJJHOOOjjOOOOOOOOOjjOOJHJJJJHjK",
    "KjJJJJJHOOOjjOOOOOOOOOjjOOJHJJJJHjK",
    "KjJJJJJHOOOjjOOOOOOOOOjjOOJHJJJJHjK",
    "KjJJJJJHOOOjjOOOOOOOOOjjOOJHJJJJHjK",
    "KjJJJJJHOOOjjOOOOOOOOOjjOOJHJJJJHjK",
    "KjJJJJJHOOOjjOOOOOOOOOjjOOJHJJJJHjK",
    "KjJJJJJHOOOjjOOOOOOOOOjjOOJHJJJJHjK",
    "KjJJJJJHOOOjjOOOOOOOOOjjOOJHJJJJHjK",
    "KjJJJJJHOOOjjOOOOOOOOOjjOOJHJJJJHjK",
    "KjJJJJJHOOOjjOOOOOOOOOjjOOJHJJJJHjK",
    "KjJJJJJHOOOjjOOOOOOOOOjjOOJHJJJJHjK",
    "KjJJJJJHOOOjjOOOOOOOOOjjOOJHJJJJHjK",
    "KjJJJJJHJOOjjOOOOOOOOOjjOJJHJJJJHjK",
    "KjJJJJJJHJOjjOOOOOOOOOjjJJHJJJJJHjK",
    "KjJJJJJJJHJjjJJJJJJJJJjjJHJJJJJJHjK",
    "KjJJJJJJJJHHHHHHHHHHHHHHHJJJJJJJHjK",
    "KjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjK",
    "KjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjK",
    ".KjHJJJJJJJJJJJJJJJJJJJJJJJJJJHHjK.",
    "..KjHJJJJJJJJJJJJJJJJJJJJJJJJHHjK..",
    "...KjHHHHHHHHHHHHHHHHHHHHHHHHHjK...",
    "....KjjjjjjjjjjjjjjjjjjjjjjjjjK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const tank = { x: -1, y: 1, rows: [
    "........KKKKK........",
    ".......KOOOOOK.......",
    "......KOYYYYYOK......",
    ".....KHGGGGGGOHK.....",
    ".....KHGGGGGGOHK.....",
    ".....KHGbbbbbOHK.....",
    ".....KHbdddddbHK.....",
    ".....KbccccccbbK.....",
    "....KbccccccccbbK....",
    "...KbcWWWWnncccbbK...",
    "..KbccWWWWddccccbbK..",
    ".KacccWWWWddbbcccbaK.",
    ".KjJJOOOJJJJJJJJJJjK.",
    "KjGGYYYGGGGGGGGGGGGjK",
    "KjTTHGGGHTTTTTTTTTJjK",
    "KjJTTGGGTTTTTTTTTJJjK",
    "KjjJJJHJJJJJJJJJJJjjK",
    ".KjjjjjjjjjjjjjjjjjK.",
    ".KacbdnnddddbacbcbaK.",
    ".KacbdnndddaaaabcbaK.",
    ".KacbdddddaaaaabcbaK.",
    ".KacbdddaaaaaaaacbaK.",
    ".KacbdaaaaaaaaaacbaK.",
    ".KacbaaaaaaaaaabcbaK.",
    ".KacbdaaaaaaaacbcbaK.",
    ".KacbddaaaaaabcbcbaK.",
    ".KjJJOOOJJJJJJJJJJjK.",
    "KjGGYYYGGGGGGGGGGGGjK",
    "KjTTHGGGHTTTTTTTTTJjK",
    "KjJTTGGGTTTTTTTTTJJjK",
    "KjjJJJHJJJJJJJJJJJjjK",
    ".KjjjjjjjjjjjjjjjjjK.",
    "..KabcccccccbbcbbaK..",
    "...KabccccccbbbbaK...",
    "....KaHHHHHHHHHaK....",
    "....KHHGGGGGGGHHK....",
    "....KHGYYYGGGGGHK....",
    "...KHHGYYYGGGGGHHK...",
    "...KHGGYYYGGGGGGHK...",
    "..KHHGGYYYGGGGGGHHK..",
    "..KHOOOOOOOOOOOOOHK..",
    ".KHYYYYYYYYYYYYYYYHK.",
    ".KHOGGGGGGGGGGGGOOHK.",
    ".KHHDDDDDDDDDDDDDHHK.",
    "..KHDDDDDDDDDDDDDHK..",
    "...KKKKKKKKKKKKKKK..."
  ] };

  const meter = { x: 11, y: 10, rows: [
    "..........KKKKK..........",
    ".......KKKOOOOOKKK.......",
    "......KOGGGGGGGOOOK......",
    "....KKGYYCCCCCBGGOOK.....",
    "...KGYYCCCCCCCCCBGGOK....",
    "...KYYCCWWWDDFCCCBBOOK...",
    "..KGYCCWFFFDDFFFFCBHOOK..",
    ".KGGCCWDDFFDDFFFFEEBGOHK.",
    ".KGGCCFDDDFFFFFFEEEBBOOK.",
    ".KGGCCFFDDFFFFFFEEFBBOOK.",
    "KHGHCCFFFFFFFFFFFFFBBHOHK",
    "KHGHCDDDFFFFFFFFFRRRBHOHK",
    "KHGHCDDDFFFFFFFFFRRRBHOHK",
    "KHGHCFFFFFFFFFFFFFFFBHOHK",
    "KHOHBCFFFFFFFFFFFFFBBHOHK",
    ".KHOHBFWWFFFFFFFFFFBHOHK.",
    ".KHOHHFWWWWFFFFFFFFHHOHK.",
    ".KHHOHBFWWWWFFFFFFBHOHHK.",
    "..KHHHHHFFWWFFFFFHHHHHK..",
    "...KHHHHHHBFFFBHHHHHHK...",
    "....KHHOHHHHHHHHHOHHK....",
    ".....KHHHHHHHHHHHHHK.....",
    "......KHHHHHHHHHHHK......",
    ".......KKKHHHHHKKK.......",
    "..........KKKKK.........."
  ] };

  const steam = { x: -8, y: -1, rows: [
    "......SSSS.......",
    ".....SWWWCSS.....",
    "....SWWWWWCCS....",
    "...SWWWWWWWCCS...",
    "..SWWWWWWWWWCS...",
    "..SWWWWWWWWWCCS..",
    "..SWWWWWWWWWCCS..",
    "..SWWWCWWWWCCCS..",
    ".SWWWWWCWWCCCAS..",
    "SWWWWWWWCWWWCS...",
    "SWWWWWWWWWWWWCS..",
    "SWWWWWWWWWWWWWCS.",
    "SCWWWWWWWWWWWWCCS",
    ".SCWWWCCCCWWWWCCS",
    "..SCCCCWCCCWWCCCS",
    "...SCCWWWCCCCCCS.",
    "....SWWWWWCCCCS..",
    "....SCWWWCCCCS...",
    ".....SCWCCCSS....",
    "......SCCCS......",
    ".......SSS......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 14, 1, 1);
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor(j * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.floor(i * row.length / w)]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const k = (t + 30) % 64;
    const pressure = pulse(k, 5, 21, 43, 57);
    const run = pulse(k, 18, 26, 42, 54);
    const dy = -Math.round(run * (6 + Math.sin(k * Math.PI / 8)));
    paint(harness, 0, dy);
    for (const x of [0, 28]) {
      const f = ((k + (x ? 6 : 0)) % 12) / 12;
      if (run) stretch(steam, 0, 0, .68 + .32 * f, run * (.32 + .68 * Math.sin(f * Math.PI)), x + 9, 43 + dy);
      paint(tank, x, dy);
    }
    paint(meter, 0, dy);
    const angle = 3.36 + pressure * 2.85;
    const x = Math.round(23 + 7 * Math.cos(angle));
    const y = Math.round(22 + 7 * Math.sin(angle));
    stroke(23, 22 + dy, x, y + dy, 3, "M");
    stroke(23, 22 + dy, x, y + dy, 1, "R");
    disk(23, 22 + dy, 2, "D");
    dot(22, 21 + dy, "W");
    return canvas;
  };
})();
return rocketsatchel_16bit;
},
function(){
const okonomiyaki_16bit = (() => {
  // ソースをかけるお好み焼き　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", I: "#ffdf9e",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    s: "#f39964", t: "#ffdab3"
  };

  const pancake = { x: -2, y: 5, rows: [
    "......................KKKKKKKKKKK......................",
    ".................KKKKKKKKKKKKKKKKKKKKK.................",
    "..............KKKKKKKKKTTTTTTTTTKKKKKKKKK..............",
    "............KKKKKKTTTTTHHHHFHHHHTTTTTKKKKKK............",
    "..........KKKKKTTTHHFFFFFFJJJJJHHFFFHTTTKKKKK..........",
    "........KKKKKTTHHJJJOFFFFJJJJJJJJJFFFFHHTTKKKKK........",
    ".......KKKKTTFJJJJOFFFJJFFFJHHHHFFFJJFFFHHTTKKKK.......",
    "......KKKTTHJFFFOFFFOJJJNNNEEHFFFHHHHHJFFFHHTTKKK......",
    ".....KKKTTJJJJJFFFOOOJHHNNNEEFFHHHHHHHHHHFFFHTTKKK.....",
    "....KKKTjJJJJFFFOFFFJHHHHHREEEFFFHHHHUUUNFJFFFjTKKK....",
    "...KKKTjFJJFFFOOOOJFFFHHRRRREEHHFFFHRUUUNHHJJFFjTKKK...",
    "..KKKTjJFFFFOOOJJJJHHFPRRRRMEEHHHHRRRRNNNHHHJJHFjTKKK..",
    "..KKHTHFFFFFFJJJJJJHPPRRRMMMEEHHHRRRREEHHHHHJJFFHTHKK..",
    ".KKKTjFFOOJJUUUJJJPPRRRMMMFFEEEFRRREEEFFFHHHFFFHHjTKKK.",
    ".KKHTjJJJJVVUUUFPPRRRMMMHHHFPEERRREEHHHHFFFFFJJHHjTHKK.",
    "KKKTjHJJJJVVVVVRRRRMMMHHHHHFEEEPEEEHHHHHFFFFFJJHHHjTKKK",
    "KKHTjFFFJJJJFFRRRMMMFHUUUFFRREEEPPPEHHFFFHHHFFFHHHjTHKK",
    "KKHTjHHIIIIIIJMMMMJHIIUUUIRRREEEEEEPPEIHHHHHJJIIIHjTHKK",
    "KKHTjjHHIIIIJJJJJJJJHIUUURRREEEEHHIEEPPEVVVJJHHIIjjTHKK",
    "KKHTjjIIIJJIIITTJJJIIIHRRRREEHEEIIIHHEEEVVVJHIIIHjjTHKK",
    "KKHHTjHHHHJJTIIIJIIIJJRRRREEIHIIIHHHHHHIIIJIIIHHHjTHHKK",
    "KKKHTjjHHHHHTTTIINNNNJRREEEHIIIHHHHHHHJJJIIIHHHHjjTHKKK",
    "KKTHHTjjHHHHHIIIJNNNNJEEEJIIIHIINNNJJJJIIIHIIIHjjTHHTKK",
    "KKTTHTjjjHHIIIHHHJJIIIJJIIIJJJJJNNNJHIIIOOHHHIjjjTHTTKK",
    "KKTTHHTjjjIIHHHHHHHHHIIIIJJJJJJHNNNIIIOOOHHHHjjjTHHTTKK",
    "KKJTTHHTjjjHIHHHHHHHIIIIIVVVVHHHHIIIIIIHHHHHjjjTHHTTJKK",
    "KKHTTTHHTTjjjIIHHHIIIHHHHVVVVHHIIIOOOHIIIHjjjTTHHTTTHKK",
    "KKHTTTTHHTTjjjjHIIIHHHHHHHHIIIIIOOOHHHHHjjjjTTHHTTTTHKK",
    "KKKJTTTTHHHTTjjjjjHHHHHHHHHIIIIIHHHHHjjjjjTTHHHTTTTJKKK",
    ".KKHJTOOTTHHHTTjjjjjjjjHHHHIHHHHjjjjjjjjTTHHHTTTTTJHKK.",
    ".KKKHJOOOOTTHHHTTTjjjjjjjjjjjjjjjjjjjTTTHHHTTTTTTJHKKK.",
    "..KKHHJOOOOTTTHHHHTTTTTjjjjjjjjjTTTTTHHHHTTHHHTTJHHKK..",
    "..KKKHHJJOOOOTTTTTHHHHHTTTTTTTTTHHHHHTIIIHHHHHJJHHKKK..",
    "...KKKHHJJOOOOTGGGGGGGTHHHHHHHHHTTTTTTIIIHHHJJJHHKKK...",
    "....KKKHHHJJOOTGGGGGGGTTTTJJJTTPPPTTHHHHHHJJJHHHKKK....",
    ".....KKKHHHHJJJGGGGUUUUTTTJJJTTPPPHHHHHJJJJHHHHKKK.....",
    "......KKKKHHHHJJJJJUUUUTTTJJJTTPPPHHHJJJJHHHHKKKK......",
    ".......KKKKKHHHHHJJJJJJJJJJJJJJJJJJJJJHHHHHKKKKK.......",
    ".........KKKKKHHHHHHHHHJJJJJJJJJHHHHHHHHHKKKKK.........",
    "...........KKKKKKKHHHHHHHHHHHHHHHHHHHKKKKKKK...........",
    ".............KKKKKKKKKKHHHHHHHHHKKKKKKKKKK.............",
    ".................KKKKKKKKKKKKKKKKKKKKK.................",
    "......................KKKKKKKKKKK......................"
  ] };

  const flake = { x: -7, y: -7, rows: [
    ".........HH....",
    ".....HHHHJJHH..",
    "..HHHJJsstsJJH.",
    ".HJsssstIIIIsJH",
    ".HJsstttttssJH.",
    ".HJtttttsssJJH.",
    "HJssssssssJJH..",
    "HJssssJJJJJH...",
    "HJJJJJJJJHH....",
    ".HHJJJJHH......",
    "...HHHH........"
  ] };

  const curl = { x: -7, y: -11, rows: [
    "....HHHH.......",
    "...HJJJJHHHH...",
    "..HJJsstttJJH..",
    ".HJsstttttsJJH.",
    "HJstttttssssJH.",
    "HJstttsJHHsssJH",
    ".HJssJHH.HJJJJH",
    ".HJssJJH..HHHH.",
    "..HJssJH.......",
    "..HJssJJH......",
    "..HJJsJJH......",
    "...HJsJJJH.....",
    "...HJJJJJH.....",
    "....HHHHH......"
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor(j * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.floor(i * row.length / w)]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const phase = t * Math.PI / 30;
    paint(pancake);
    const spots = [[11, 16], [20, 11], [32, 14], [41, 22], [31, 29], [15, 31]];
    for (let i = 0; i < spots.length; i++) {
      const [x, y] = spots[i];
      const f = .5 + .5 * Math.sin(phase - i);
      const h = .34 + .48 * f;
      if (f < .77) stretch(flake, 0, 0,  .85 - f * .25, h, x, y);
      else tilt(curl, 0, 0, .23 * Math.sin(3 * phase - i), x, y);
    }
    return canvas;
  };
})();
return okonomiyaki_16bit;
},
function(){
const glasslift_16bit = (() => {
  // 塔の展望エレベーター　12fps・80コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const tower = { x: -1, y: -1, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK.",
    "KDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADK",
    "KDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDK",
    "KDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDK",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    "..KKaccccbaKaaabbbbSSKKKKKKKSSbbbbaaaaaccccbaKK..",
    "...KaccccbaKKKaaabbSSaaKK.KKSSbbaaaaaKaccccbaK...",
    "...KaccccbaK..KaaabSSbbaaKbbSSbaaaaaKKaccccbaK...",
    "...KaccccbaK...KKaaSSbbbabbbSSaaaaKK.KaccccbaK...",
    "...KaccccbaK.....KaSSabbbbbaSSaaaK...KaccccbaK...",
    "...KaccccbaK......KSSabbbbbaSSaKK....KaccccbaK...",
    "...KaccccbaK......KSSbbbabbbSSaKK....KaccccbaK...",
    "...KaccccbaK.....KbSSbbaaabbSSbaaK...KaccccbaK...",
    "...KaccccbaK...KKbbSSaaaaaaaSSbbaaKK.KaccccbaK...",
    "...KaccccbaK..KbbbbSSaaaaKaaSSbbbbaaKKaccccbaK...",
    "...KaccccbaKKKbbbbaSSaaKKKKKSSabbbbaaKaccccbaK...",
    "..KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK..",
    ".KDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADK.",
    ".KDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDK.",
    "..KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    "...KaccccaaabbbbaaKSSKKKKKKKSSKKKbbbbaaaaacbaK...",
    "...KaccccaaaaabbbbaSSK.....KSSKbbbbaaaaaaacbaK...",
    "...KaccccbaKaaabbbbSSKK....KSSbbbbaaaaaccccbaK...",
    "...KaccccbaKKKaaabbSSaaKK.KKSSbbaaaaaKaccccbaK...",
    "...KaccccbaK..KaaabSSbbaaKbbSSbaaaaaKKaccccbaK...",
    "...KaccccbaK...KKaaSSbbbabbbSSaaaaKK.KaccccbaK...",
    "...KaccccbaK.....KaSSabbbbbaSSaaaK...KaccccbaK...",
    "...KaccccbaK......KSSabbbbbaSSaKK....KaccccbaK...",
    "...KaccccbaK......KSSbbbabbbSSaKK....KaccccbaK...",
    "...KaccccbaK.....KbSSbbaaabbSSbaaK...KaccccbaK...",
    "...KaccccbaK...KKbbSSaaaaaaaSSbbaaKK.KaccccbaK...",
    "...KaccccbaKKKKbbbbSSaaaaKaaSSbbbbaaKKaccccbaK...",
    "..KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK..",
    ".KDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADK.",
    ".KDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDK.",
    "..KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    "...KaccccbbbbbbaaKKSSKKKKKKKSSKKKbbbbbbbaacbaK...",
    "...KaccccaaabbbbbaaSSK.....KSSKbbbbbaaaaaacbaK...",
    "...KaccccaaaaabbbbbSSKK....KSSbbbbaaaaaaaacbaK...",
    "...KaccccbaKaaaabbbSSaaKKKKbSSbbaaaaaaaccccbaK...",
    "...KaccccbaKKKaaaabSSbbaabbbSSaaaaaaKKaccccbaK...",
    "...KaccccbaK..KKaaaSSbbbbbbbSSaaaaKK.KaccccbaK...",
    "...KaccccbaK....KKaSSabbbbaaSSaaKK...KaccccbaK...",
    "...KaccccbaK......KSSbbbbbbbSSKK.....KaccccbaK...",
    "...KaccccbaK....KKbSSbbaabbbSSaaKK...KaccccbaK...",
    "...KaccccbaK..KKbbbSSaaaaaabSSbbaaKK.KaccccbaK...",
    "..KKaccccbaKKKbbbbbSSaaaaaaaSSbbbbaaKKaccccbaKK..",
    ".KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK.",
    "KDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADK",
    "KDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDK",
    "KDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDK",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    "..KKKKKKKaaaaKKKKKKKKKKKKKKKKKKKKKKKKaaaaKKKKKK..",
    ".........KKKK........................KKKK........"
  ] };

  const cab = { x: 2, y: 17, rows: [
    "................KKKKKKKKKKK................",
    "..........KKKKKKGGGGGGGGGGGKKKKKK..........",
    ".......KKKGGGGIIIIIIIIIIIGGGGGGGGKKK.......",
    ".....KKGIIIIIIIIIIIIIIIIIIIIIIIGGGGGKK.....",
    "...KKGIIIIIIIIIIIIIIIIIIIIIIIIIIIGGGGGKK...",
    "..KOGIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGGGGGOK..",
    "..KGGGIIIIIIIIIIIIIIIIIIIIIIIIIIIGGGGGGGK..",
    ".KOOYYYGIIIIIIIIIIIIIIIIIIIIIIIGGGGGGGGOOK.",
    ".KHOYYYYYYYGGGIIIIIIIIIIIGGGGGGGGGGGGGOOHK.",
    "..KOOOYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGOOOOK..",
    "..KHHOOOOOYYYGGGGGGGGGGGGGGGGGGGGOOOOOHHK..",
    "...KKHHOOOOOOOOOGGGGGGGGGGGOOOOOOOOOHHKK...",
    "...KdddHHHOOOOOOOOOOOOOOOOOOOOOOOHHHcccK...",
    "..KadddddnHHHHHHOOOOOOOOOOOHHHHHHdddddcaK..",
    "..KadddddnnHGDDBHHHHHHHHHHHBDDOHddddddcaK..",
    ".KHaddWWdnnHGDDBCCCCCCCCCCCBDDOHddddddcaHK.",
    "KHOaddWWdnnHGDDBBBBBBBBBBBBBDDOHddddddcaOHK",
    "KHOaddWWdnnHGDDBBBBBBBBBBBBBDDOHddddddcaOHK",
    "KHOaddWWdnnHGDDBBBBBBBBBBBBBDDOHddddnncaOHK",
    "KHOaddWWdddHGDDBBBBBBBBBBBBBDDOHdddnnncaOHK",
    "KHOaddWWdddHGDDBBBBBBBBBBBBBDDOHddnnndcaOHK",
    "KHOaddWWdddHGDDBBBBBBBBBBBBBDDOHddnnddcaOHK",
    "KHOadddddddHGDDBBBBBBBBBBBBBDDOHdnnnddcaOHK",
    "KHOHdddddddHGDDBBBBBBBBBBBBBDDOHnnndddaHOHK",
    "KHHHHddddddHGDDBBBBBBBBBBBBBDDOHnndddaHHHHK",
    ".KHHHHdddddHGDDBBBBBBBBBBBBBDDOHddddaHHHHK.",
    "..KHHHHadddHGDDBBBBBBBBBBBBBDDOHddcaHHHHK..",
    ".KGGYHHHaaaHGDDBBBBBBBBBBBBBDDOHaaaHHHYGGK.",
    ".KHGGYYHHHHHODDBBBBBBBBBBBBBDDOHHHHHYYGGHK.",
    "..KGGGGYYYHHHDDDDDDDDDDDDDDDDDHHHYYYGGGGK..",
    "..KHHGGGGGYYHHHHHHHHHHHHHHHHHHHYYGGGGGHHK..",
    "...KKHHGGGGGGGGGYYYYYYYYYYYGGGGGGGGGHHKK...",
    ".....KKHHHGGGGGGGGGGGGGGGGGGGGGGGHHHKK.....",
    ".......KKKHHHHHHGGGGGGGGGGGHHHHHHKKK.......",
    "..........KKKKKKHHHHHHHHHHHKKKKKK..........",
    "................KKKKKKKKKKK................"
  ] };

  const door = { x: 14, y: 28, rows: [
    ".acccccca.",
    "acdddddGGa",
    "addddddGGa",
    "addWWdnGGa",
    "addWWnnGGa",
    "addWWnnGGa",
    "addWWnnGGa",
    "addnnndGGa",
    "adnnnddGGa",
    "adnndddGGa",
    "annndddGGa",
    "annddddGGa",
    "addddddGGa",
    "addddddGGa",
    "addddddGGa",
    "addddddGGa",
    "acdddddGGa",
    "aacccccGGa",
    ".aaaaaaGG."
  ] };

  const other = { x: 24, y: 28, rows: [
    ".accccca.",
    "GGddddcca",
    "GGdddddca",
    "GGdddddca",
    "GGdddddca",
    "GGdddddca",
    "GGddddnna",
    "GGdddnnna",
    "GGdddnnca",
    "GGddnnnca",
    "GGdnnndca",
    "GGnnnddca",
    "GGnndddca",
    "GGnndddca",
    "GGnddddca",
    "GGdddddca",
    "GGddddcca",
    "GGcccccaa",
    "GGaaaaaa."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 8, 1, 1);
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor(j * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.floor(i * row.length / w)]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 80;
    const up = pulse(t, 6, 27, 55, 76);
    const h = -Math.round(17 * up * up * (3 - 2 * up));
    const open = pulse(t, 30, 38, 46, 54);
    paint(tower);
    paint(cab, 0, h);
    if (open) {
      stroke(18, 32 + h, 28, 32 + h, 3, "W");
      stroke(18, 44 + h, 28, 44 + h, 2, "Y");
    }
    stretch(door, 14, 46, 1 - .78 * open, 1, 0, h);
    stretch(other, 32, 46, 1 - .78 * open, 1, 0, h);
    for (const x of [10, 16, 23, 30, 36]) {
      disk(x, 25 + h, 2, "H");
      disk(x, 25 + h, 1, up === 1 ? "W" : "O");
    }
    return canvas;
  };
})();
return glasslift_16bit;
},
function(){
const mossball_16bit = (() => {
  // 水槽のマリモ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", Z: "#10959a", X: "#3bd7bf",
    z: "#9cffe7", b: "#2a56ae", d: "#64ceff", n: "#bcf4ff"
  };

  const glass = { x: -1, y: 2, rows: [
    ".....................KKKKKKKKK.....................",
    "...............KKKKKKCCCCCCCCCKKKKKK...............",
    "............KKKCCCCCCCCCCCCCCCCCCCCCKKK............",
    "..........KKCCCCCCCCSSSSSSSSSSSCCCCCCCCKK..........",
    "........KKCCCWWWSSSSSSSSSSSSSSSSSSSSSCCCCKK........",
    ".......KCCCWWWWWSSSSWWWWWWWWWWWSSSSSSSSSCCCK.......",
    "......KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSSSCCCK......",
    "......KCCWWWWWWWWWWCCCCCCCCCCCWWWWWWWWWWSSCCK......",
    "......KCCCWWWWCCCCCCCCCCCCCCCCCCCCCWWWWWWCCCK......",
    "......KACCCWCCCCCCCCCCCCCCCCCCCCCCCCCWWWCCCAK......",
    ".......KAACCCCCCCCCCCCCCCCCCCCCCCCCWWCCCCAAK.......",
    "......KACCAACCCCCCCCCCCCCCCCCCWCCCCCCCCAACCAK......",
    "......KCCCCCAAACCCCCCCCCCCCCCCCCCCCCAAACCCCCK......",
    ".....KCCCCCCnnnAAAAAACCCCCCCCCAAAAAAnnnCCCCCCK.....",
    "....KACCCCCnnnnnnnnnzAAAAAAAAAznnnnnnnnnCCCCCAK....",
    "...KBCCCCnnnnnzzzzzzzzzzzzzzzzzzzzzzznnnnnCCCCBK...",
    "...KACCdnnnnzzzzzzzzzzzzzzzzzzzzzzzzzzznnnndCCAK...",
    "..KBACCnnnnzzzzzzzzzzzzzzzzzzzzzzzzzzzzznnnnCCABK..",
    "..KACCddnnnnzzzzzzzzzzzzzzzzzzzzzzzzzzznnnnddCCAK..",
    ".KBACCnddnnnnnzzzzzzzzzzzzzzzzzzzzzzznnnnnddnCCABK.",
    ".KBACCnddddnnnnnnnnnzzzzzzzzzzznnnnnnnnnddddnCCABK.",
    ".KBCCnnnndddddnnnnnnnnnnnnnnnnnnnnnnndddddnnnnCCBK.",
    ".KACCnnnnnndddddddddnnnnnnnnnnndddddddddnnnnnnCCAK.",
    "KBACCnnnnnnnnndddddddddddddddddddddddnnnnnnnnnCCABK",
    "KBACCnnnnnnnnnnnnnnndddddddddddnnnnnnnnnnnnnnnCCABK",
    "KBACnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCABK",
    "KBACnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCABK",
    "KBACnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCABK",
    "KBAAndnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndnAABK",
    "KBBAndnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndnABBK",
    ".KBACddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddCABK.",
    ".KBAAddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddAABK.",
    ".KBAAnddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddnAABK.",
    ".KBBAndddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndddnABBK.",
    "..KBAAdddddnnnnnnnnnnXXXXXXXXXnnnnnnnnnndddddAABK..",
    "..KBBAndddddnnnXXXXXXXXXXXXXXXXXXXXXnnndddddnABBK..",
    "...KBAAnddddXXXXXXXXXXXXXXXXXXXXXXXXXXXddddnAABK...",
    "...KBBAAddZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZddAABBK...",
    "....KBBAAdXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXdAABBK....",
    ".....KBAAZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZAABK.....",
    "......KBAAZZXXXXXXXXXXXXXXXXXXXXXXXXXXXZZAABK......",
    ".......KBAZZZZZXXXXXXXXXXXXXXXXXXXXXZZZZZABK.......",
    "........KBBAZZZZZZZZZXXXXXXXXXZZZZZZZZZABBK........",
    ".........KBBAAAZZZZZZZZZZZZZZZZZZZZZAAABBK.........",
    "..........KBBAAAAAnnnZZZZZZZZZnnnAAAAABBK..........",
    "...........KKBBAAAAAAAnnnnnnnAAAAAAABBKK...........",
    ".............KKBBBAAAAAAAAAAAAAAABBBKK.............",
    "...............KKKBBBBAAAAAAABBBBKKK...............",
    "..................KKKKBBBBBBBKKKK..................",
    "......................KKKKKKK......................"
  ] };

  const shineBand = { x: 4, y: 17, rows: [
    "....WW...................................",
    "...WWW...................................",
    "..WWW....................................",
    "..WW.....................................",
    ".WWW.....................................",
    "WWW......................................",
    "WW.......................................",
    ".........................................",
    "WW.......................................",
    "WW.......................................",
    "WW.......................................",
    "WW.......................................",
    "WW.....................................nn",
    "WW.....................................nn",
    "......................................nnn",
    ".....................................WWn.",
    ".....................................WWn.",
    ".....................................WW..",
    "....................................nnn..",
    "....................................nn...",
    "...................................nnn...",
    "...................................nn....",
    ".........................................",
    ".........................................",
    ".........................................",
    ".........................................",
    ".........................................",
    ".........................................",
    ".........................................",
    ".........................................",
    "..........WWWWWWW........................",
    "..........WWWWWWWWWWWWW..................",
    "................WWWWWWW.................."
  ] };

  const pearl = { x: -5, y: -5, rows: [
    "....bbb....",
    "...bAAAb...",
    "..bCCCAAb..",
    ".bCWWCCAAb.",
    "bBAWWCAAABb",
    "bBAAAAAAABb",
    "bBBAAAAABBb",
    ".bBBAAABBb.",
    "..bBBBBBb..",
    "...bBBBb...",
    "....bbb...."
  ] };

  const alga = { x: -12, y: -11, rows: [
    "...............V.........",
    ".........VVVVVVUV........",
    "......VVVUUUUUUUUVV......",
    ".....VUUUUUUUUUUNNNV.....",
    "....VUUULULLUUUUUNNNV....",
    "...VULULLLLLLLUUUUNNNV...",
    "..VUUULLLLLLLLUUUUUNNNV..",
    "..VUULLLLLLLLLLUUUUUNNNV.",
    ".VUUULLLLLLLLLUUUUUUNNNNV",
    "..VUULLLLLLLLLUUUUUUNNNV.",
    ".VNUUUULLLLLUUUUUUUUNNVV.",
    "VNNNUUUUUUUUUUUUUUUUNNNV.",
    ".VNNUUUUUUUNUUUUUUUNNNVV.",
    "..VVUUUNUUNUUUUUNUNNNNVV.",
    ".VVVVUNUUUUUUUUNUUNNNVVVV",
    "..VVVNNUUUUUNUUUNNNNVVVV.",
    "..VVVVNNNUUNUUNNNNNVVVV..",
    "...VVVVNNNNNNNNNNNVVVV...",
    "....VVVVVVNNVNNVVVVVV....",
    ".....VVVVVVVVVVVVVVV.....",
    "......VVVVVVVVVVVVV......",
    ".........VVVVVVVV........",
    "...............V........."
  ] };

  const mini = { x: -9, y: -8, rows: [
    ".......V..........",
    "......VUVVVV......",
    ".....VUUUNUNVV....",
    "....VULULUUUNNVV..",
    "...VUUULLLLUNNNNV.",
    "..VNLULLLLLUUUNNNV",
    ".VNNNLLLLLLUUUUNV.",
    ".VNNULLLLLULUUUNVV",
    "VNNNUUUUNULUUUNNNV",
    ".VNVUUNNUUUUNUNNVV",
    ".VVVVNUUUUUNUNNVV.",
    "..VVVVUUUNUUNVVVVV",
    "...VVVVNNNVNVVVVV.",
    "....VVVVVVVVVVVV..",
    ".....VVVVVVVVV....",
    "......VVVVV.......",
    ".......V.........."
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor(j * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.floor(i * row.length / w)]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const lift = pulse(t, 10, 31, 38, 54);
    const bubble = pulse(t, 1, 11, 52, 58);
    const y = 34 - Math.round(12 * lift);
    paint(glass);
    paint(mini, 34, 36);
    paint(alga, 17 + Math.round(2 * lift), y);
    if (bubble) {
      const rise = Math.max(0, t - 38);
      const h = rise ? 13 - Math.round(rise * .75) : y - 9;
      const x = 21 + Math.round(2 * lift + Math.sin(rise / 3) * 3);
      stretch(pearl, 0, 0, bubble, bubble, x, h);
    }
    paint(shineBand);
    return canvas;
  };
})();
return mossball_16bit;
},
function(){
const billiard_16bit = (() => {
  // ビリヤードの一突き　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", I: "#ffdf9e", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55"
  };

  const cue = { x: -2, y: 29, rows: [
    "..................KK....",
    ".................KBBK...",
    "................KKBBBK..",
    "...............KAAIBBBK.",
    "..............KHAAAOBBBK",
    ".............KHIIAAAKBBK",
    "............KHIIIOAAAKK.",
    "...........KHIIIOHKAAK..",
    ".........KKHIIIOHK.KK...",
    "........KHIIIIOHK.......",
    "......KKHIIIIOHK........",
    ".....KHHIIIOOHK.........",
    ".....KHHHIOHHK..........",
    "...KKHIHHHHHK...........",
    "..KHOIIIHHHK............",
    ".KJJIIIOHHHHK...........",
    "KHJJJIOHHKHHK...........",
    "KHOJJJHHK.KK............",
    ".KHOJJJK................",
    ".KHOHJJJK...............",
    "..KHHKJJK...............",
    "..KHK.KK................",
    "...K...................."
  ] };

  const white = { x: -12, y: -12, rows: [
    ".........KKKKKKK.........",
    "......KKKKKKKKKKKKK......",
    ".....KKKKKSSSSSKKKKK.....",
    "....KKKAAAAAAAAASSKKK....",
    "...KKKAAAAWWWAAAASSKKK...",
    "..KKKACWWWWWWWWWAASSKKK..",
    ".KKKACWWWWWWWWWWWAASSKK..",
    ".KKAAWWWWWWWWWWWWWAASKKK.",
    ".KKACWWWWWWWWWWWWWAASSKK.",
    "KKKAWWWWWWWWWWWWWWWASSKKK",
    "KKBAWWWWWWWWWWWWWWWASSBKK",
    "KKBAWWWWWWWWWWFFFWWASSBKK",
    "KKBAAWWWWWWWWFFFFFAASSBKK",
    "KKBAAWWWWWWWFFFFFFFASSBKK",
    "KKBSAACCCWWWFFFFFFFSSSBKK",
    "KKKBSACCCWWWFFFFFFFSSBKKK",
    ".KKBSSCCCAWWWFFFFFSSSBKK.",
    ".KKKBSSAAAAAAAFFFSSSBKKK.",
    "..KKBBSSSSSSSSSSSSSBBKK..",
    "..KKKBBSSSSSSSSSSSBBKKK..",
    "...KKKBBBBSSSSSBBBBKKK...",
    "....KKKKBBBBBBBBBKKKK....",
    ".....KKKKKBBBBBKKKKK.....",
    ".......KKKKKKKKKKK.......",
    ".........KKKKKKK........."
  ] };

  const stripe = { x: -12, y: -12, rows: [
    ".........KKKKKKK.........",
    "......KKKKKKKKKKKKK......",
    ".....KKKKKSSSSSKKKKK.....",
    "....KKKAAAAAAAAAVVKKK....",
    "...KKKAAAAAAAVVVUUVKKK...",
    "..KKKACCCVVVVLLLUUUVKKK..",
    ".KKKACVVVVWWLLLLUUUUVKKK.",
    ".KKAVVVNWWWWLLUUUUUUUVKK.",
    ".KKAVNLWWWWLUUUUUUUNNVKK.",
    "KKKVVULWWUUUUUUUUNNNNNKKK",
    "KKBVNUUUUUUUUUUNNNNNNNVKK",
    "KKBVUUUUUUUUNNNNNNNNNNVKK",
    "KKVUUWWUUUNNNNNNNNNNVVVKK",
    "KKVNNWWUNNNNNNNNNVVVVSBKK",
    "KKVNNNNNNNNNNNVVVVASSSBKK",
    "KKKVNNNNNNNNVVVAAASSSBKKK",
    ".KKVNNNNNVVVAAAAASSSSBKK.",
    ".KKKNNVVVAAAAAAASSSSBKKK.",
    "..KKVVSSSSSSSSSSSSSBBKK..",
    "..KKKBBSSSSSSSSSSSBBKKK..",
    "...KKKBBBBSSSSSBBBBKKK...",
    "....KKKKBBBBBBBBBKKKK....",
    ".....KKKKKBBBBBKKKKK.....",
    ".......KKKKKKKKKKK.......",
    ".........KKKKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 19, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const back = pulse(t, 2, 8, 10, 14);
    const jab = pulse(t, 10, 14, 16, 25);
    const move = pulse(t, 14, 20, 50, 58);
    const p = pulse(t, 20, 43, 47, 55);
    const d = 1 - (1 - p) ** 2;
    const u = Math.round(-5 + 2 * jab - 2 * back);
    paint(cue, u, -u);
    const x = 23 + Math.round(2 * move - 7 * d);
    const y = 26 - Math.round(3 * move + 11 * d);
    paint(white, x, y);
    tilt(stripe, 0, 0, d * 2.15, 43 + Math.round(4 * d), 9 - Math.round(5 * d));
    return canvas;
  };
})();
return billiard_16bit;
},
function(){
const dropattack_16bit = (() => {
  // 急降下攻撃　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    G: "#ffbf2f", Y: "#fff28a", o: "#ff6b22"
  };

  const left = { x: -1, y: 34, rows: [
    "......KKKKKKKKKKKKKKKKKKKKK..",
    ".....KDDDDDDDDDDDDDDDDDDDDDK.",
    "...KKDDSSSSSSSSSSSSSSSSSSDK..",
    "..KDDSSCCCCCCCCCCCSSSSSSDK...",
    ".KDSSSSCCCCCCCCCCCSSSSSBDK...",
    "KDSSSSSSSSSSSSSSSSSSSSBDK....",
    "KDSSSSSSSSSSSSSSSSSSSBDKK....",
    "KDSSSSSSSSSSSSSSSSSSSSBDDKK..",
    "KDSAAAAAAAAAAAAAAAAAAASBDDDK.",
    "KDSAAAAAAAADAAAAAAAAAASSBDDDK",
    "KDBBBBBBBBBBDDBBBBBBBBBBBBDDK",
    "KDBBBBBBBBBBDDDDBBBBBBBBBBDK.",
    "KDBBBBBBBBBBBDDDDBBBBBBBBDDK.",
    "KDBBBBBBBBBBDDDDBBBBBBBBBDK..",
    "KDDBBBBBBBBDDDBBBBBBBBBBDDK..",
    ".KDDBBBBBBDDBBBBBBBBBBBBDK...",
    "..KDDBBBBBBBBBBBBBBBBBBDDK...",
    "...KDDDDDDDDDDDDDDDDDDDDK....",
    "....KKKKKKKKKKKKKKKKKKKK....."
  ] };

  const right = { x: 20, y: 34, rows: [
    ".....KKKKKKKKKKKKKKKKKKKK......",
    "....KDDDDDDDDDDDDDDDDDDDDK.....",
    "...KDDSSSSSSSSSSSSSSSSSSDDK....",
    "..KDDSSSSSSSSCCCCCCCSSSSSDDK...",
    "..KDDSSSSSSSSCCCCCCCSSSSSSSDK..",
    ".KDDSSSSSSSSSSSSSSSSSSSSSSSSDK.",
    "KDDSSSSSSSSSSSSSSSSSSSSSSSSSSDK",
    ".KDDSSSSSSSSSSSSSSSSSSSSSSSSSDK",
    "..KKDBSSAAAAAAAAAAAAAAAAAAAASDK",
    "....KKDBAAAAAAAAAAAAAAAAAAAASDK",
    ".....KDBBBBBBBBBBBBBBBBBBBBBBDK",
    "....KDBBBBBBBBBBDDDDDDDBBBBBBDK",
    "....KDBBBBBBBBBDDDDDBBBBBBBBBDK",
    "...KDBBBBBBBBBDDDBBBBBBBBBBBBDK",
    "...KDBBBBBBBBDDBBBBBBBBBBBBBBDK",
    "..KDBBBBBBBBDBBBBBBBBBBBBBBBDDK",
    "..KDBBBBBBBBBBBBBBBBBBBBBBDDDK.",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDKK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const ball = { x: 7, y: -2, rows: [
    ".............KKKKKKKKK.............",
    ".........KKKKKKKKKKKKKKKK..........",
    ".......KKKKKKKBBBBBBBKKKKKK........",
    "......KKKKSSSSAAAAASSBBBKKKK.......",
    ".....KKKSSSAAAAAAAAAAASBBBKKK......",
    "....KKKSSAAAAAAAAAAAAAAABBBKKK.....",
    "...KKKSSAAAAAAAAAAAAAAAAABBBKKK....",
    "..KKKSSAAAAAWWWAAAAAAAAAAABBBKKK...",
    "..KKSSAAAAAWWWWAAAAAAAAAAAABBBKK...",
    ".KKKSAAAAAWWWWWAAAAAAAAAAAAABBKKK..",
    ".KKSSAAAAWWWWWAAAAAAAAAAAAAABBBKKK.",
    ".KKSAAAAWWWWWAAAAAAAAAAAAAAAABBDKK.",
    ".KKSAAAWWWWWAAAAAAAAAAAAAAAAABBBKK.",
    ".KKSAAWWWWWAAAAAAAAAAAAAAAAAABBBKK.",
    "KKKSAAWWWWAAAAAAAAAAAAAAAAAAABBBKKK",
    "KKDSAAWWWAAAAAAAAAAAAAAAAAAAABBBDKK",
    "KKDSSAAAAAAAAAAAAAAAAAAAAAAABBBBDKK",
    "KKDSSAAAAAAAAAAAAAAAAAAAAAAABBBBDKK",
    "KKDSSSAAAAAAAAAAAAAAAAAAAAASBBBBDKK",
    "KKDBSSSAAAAAAAAAAAAAAAAAAASBCCBBDKK",
    "KKKBSSSSAAAAAAAAAAAAAAAAASSCCCBBKKK",
    ".KKDBSSSSAAAAAAAAAAAAAAASSCCCBBDKK.",
    ".KKDBBSSSSSAAAAAAAAAAASSSBCCBBBDKK.",
    ".KKDDBBSSSSSSSAAAAASSSSSBCCCBBDDKK.",
    ".KKKDBBBSSSSSSSSSSSSSSSBCCCBBBDKKK.",
    "..KKKDBBBBSSSSSSSSSSSBBBCCBBBDKKK..",
    "...KKDDBBBBBBBBBBBBBBBBBBBBBDDKK...",
    "...KKKDDBBBBBBBBBBBBBBBBBBBDDKKK...",
    "....KKKDDBBBBBBBBBBBBBBBBBDDKKK....",
    ".....KKKDDDBBBBBBBBBBBBBDDDKKK.....",
    "......KKKKDDDDBBBBBBBDDDDKKKK......",
    ".......KKKKKDDDDDDDDDDDKKKKK.......",
    ".........KKKKKKDDDDDKKKKKK.........",
    "...........KKKKKKKKKKKKK...........",
    "..............KKKKKKK.............."
  ] };

  const arrow = { x: 11, y: 6, rows: [
    "......KKKKKKKKKKKKKKK......",
    ".....KMMMMMMMMMMMMMMMK.....",
    ".....KMoooooooooooooMK.....",
    ".....KMooYYYGGGGGoooMK.....",
    ".....KMooYYYGGGGGoooMK.....",
    ".....KMooYYYGGGGGoooMK.....",
    ".....KMooYYYGGGGGoooMK.....",
    ".....KMooYYYGGGGGoooMK.....",
    ".....KMooYYYGGGGGoooMK.....",
    ".....KMooYYYGGGGGoooMK.....",
    ".....KMooYYYGGGGGoooMK.....",
    ".KKKKKMooYYYGGGGGoooMKKKKK.",
    "KMMMMMMooGGGGGGGGoooMMMMMMK",
    ".KMooooooGGGGGGGGoooooooMK.",
    "..KMooGGGGGGGGGGGGGGGooMK..",
    "...KMooGGGGGGGGGGGGGooMK...",
    "....KMoooGGGGGGGGGoooMK....",
    ".....KMoooGGGGGGGoooMK.....",
    "......KMoooGGGGGoooMK......",
    ".......KMMoooGoooMMK.......",
    "........KMMoooooMMK........",
    ".........KMMoooMMK.........",
    "..........KMMoMMK..........",
    "...........KMMMK...........",
    "............KMK............",
    ".............K............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 13, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const f = pulse(t, 10, 20, 37, 50);
    const crack = pulse(t, 19, 25, 36, 47);
    const h = Math.round(f * f * 15);
    const gap = Math.round(5 * crack);
    tilt(left, 2, 49, .09 * crack, -gap);
    tilt(right, 47, 49, -.09 * crack, gap);
    paint(ball, 0, h);
    paint(arrow, 0, h + Math.round(2 * Math.sin(t * Math.PI / 7)));
    if (t >= 19 && t < 36) for (let i = 0; i < 6; i++) {
      const s = (t - 19) / 17, d = i % 2 ? 1 : -1;
      const x = Math.round(24 + d * (12 + (10 + i) * s));
      const y = 39 - Math.round((8 + i * 3) * Math.sin(Math.PI * s));
      disk(x, y, 2, "B");
      span(x - 1, y - 1, 3, "A");
    }
    return canvas;
  };
})();
return dropattack_16bit;
},
function(){
const colorwheel_16bit = (() => {
  // 配色を選ぶ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", N: "#237942", U: "#4db349",
    L: "#adec55", Z: "#10959a", X: "#3bd7bf", z: "#9cffe7",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", g: "#7241b1",
    h: "#9c6cfa", i: "#cbb7ff"
  };

  const spectrum = { x: 0, y: 0, rows: [
    "......................KKKKKKK......................",
    "..................KKKKDDDDDDDKKKK..................",
    "...............KKKDDDEEEEEEEEEDDDKKK...............",
    ".............KKDDEEEEEEEEPEEEEEEEEDDKK.............",
    "............KDDEEEEPPPPPPPPPPPPPEEEEDDK............",
    "..........KKDgEEPPPPPPPPPRPPPPPPPPPEEODKK..........",
    ".........KDDggiPPPPRRRRRRRRRRRRRPPPPYOODDK.........",
    "........KDgggiiPPRRRRRRRRRRRRRRRRRPPYYOOODK........",
    ".......KDgggiiihPPRRRRRRRRRRRRRRRRRYYYYOOODK.......",
    "......KDggiiihhhPPRRRRRRRRRRRRRRRRRYYGYYYOODK......",
    ".....KDggiiihhhhhPPRRRRRRRRRRRRRRRYYGGGYYYOODK.....",
    ".....KDggiihhhhhhPPREEEEEEEEEEERRRYGGGGGYYOODK.....",
    "....KDggiihhhhhhhhEEEEEDDDDDEEEEEYYGGGGGGYYOODK....",
    "...KDggiihhhhhhhhggEDDDAAAAADDDEOOGGGGGGGGYYOODK...",
    "...KDgiiihhhhhhgggDDAAACCCCCAAADDOOOGGGGGGYYYODK...",
    "..KDggiihhhhhhgggDAACCCFFFFFCCCAADOOOGGGGGGYYOODK..",
    "..KDgiiihhhhhhggDAACCFFFFFFFFFCCAADOOGGGGGGYYYODK..",
    "..KggiihhhhhhggDAACFFFFFFFFFFFFFCAADOOGGGGGGYYOOK..",
    ".KDggiihhhhhggDAACFFFFFFFFFFFFFFFCAADOOGGGGGYYOODK.",
    ".KDgiihhhhhhggDACFFFFFFFFFFFFFFFFFCADOOGGGGGGYYODK.",
    ".KDgiihhhhhggDACCFFFFFFFFFFFFFFFFFCCADOOGGGGGYYODK.",
    ".KggiihhhhhggDACFFFFFFFFFFFFFFFFFFFCADOOGGGGGYYOOK.",
    "KDggiihhhhhggDACFFFFFFFFFFFFFFFFFFFCADOOGGGGGYYOODK",
    "KDggiihhhhhgDACFFFFFFFFFFFFFFFFFFFFFCADOGGGGGYYOODK",
    "KDggiiiiiiigDACFFFFFFFFFFFFFFFFFFFFFCADOGGGGGYYOODK",
    "KDgiiiiiiiigDACFFFFFFFFFFFFFFFFFFFFFCADNLLLLLLLLNDK",
    "KDbbddcccccbDACFFFFFFFFFFFFFFFFFFFFFCADNLLLLLLLNNDK",
    "KDbbddcccccbDACFFFFFFFFFFFFFFFFFFFFFCADNUUUUULLNNDK",
    "KDbbddcccccbbDACFFFFFFFFFFFFFFFFFFFCADNNUUUUULLNNDK",
    ".KbbddcccccbbDACFFFFFFFFFFFFFFFFFFFCADNNUUUUULLNNK.",
    ".KDbddcccccbbDACCFFFFFFFFFFFFFFFFFCCADNNUUUUULLNDK.",
    ".KDbddccccccbbDACFFFFFFFFFFFFFFFFFCADNNUUUUUULLNDK.",
    ".KDbbddcccccbbDAACFFFFFFFFFFFFFFFCAADNNUUUUULLNNDK.",
    "..KbbddccccccbbDAACFFFFFFFFFFFFFCAADNNUUUUUULLNNK..",
    "..KDbdddccccccbbDAACCFFFFFFFFFCCAADNNUUUUUULLLNDK..",
    "..KDbbddccccccbbbDAACCCFFFFFCCCAADNNNUUUUUULLNNDK..",
    "...KDbdddccccccbbbDDAAACCCCCAAADDNNNUUUUUULLLNDK...",
    "...KDbbddccccccccbbZDDDAAAAADDDZNNUUUUUUUULLNNDK...",
    "....KDbbddccccccddZZZZZDDDDDZZZZZUUUUUUUULLNNDK....",
    ".....KDbbddcccccdXXXZZZZZZZZZZZXzzUUUUUULLNNDK.....",
    ".....KDbbdddcccddXXXXXXXXXXXXXXXzzUUUUULLLNNDK.....",
    "......KDbbdddcddXXXXXXXXXXXXXXXXXzzUUULLLNNDK......",
    ".......KDbbbddddXXXXXXXXXXXXXXXXXzzULLLNNNDK.......",
    "........KDbbbddzzXXXXXXXXXXXXXXXXXzzLLNNNDK........",
    ".........KDDbbdzzzzXXXXXXXXXXXXXzzzzLNNDDK.........",
    "..........KKDbZZzzzzzzzzzXzzzzzzzzzZZNDKK..........",
    "............KDDZZZZzzzzzzzzzzzzzZZZZDDK............",
    ".............KKDDZZZZZZZZzZZZZZZZZDDKK.............",
    "...............KKKDDDZZZZZZZZZDDDKKK...............",
    "..................KKKKDDDDDDDKKKK..................",
    "......................KKKKKKK......................"
  ] };

  const knob = { x: -7, y: -7, rows: [
    ".....KKKKK.....",
    "...KKOOOOOK....",
    "..KGYYYGGGOK...",
    ".KGYYYAAAGGOK..",
    ".KYYYCWWWAGOOK.",
    "KGGYCWWWWWAGOK.",
    "KGGBWWWWWWWBOHK",
    "KGGBAWWWWWABOHK",
    "KHGBBAWWWABBOHK",
    ".KGGBBAAABBOHK.",
    ".KHGGBBBBBOHHK.",
    "..KHHOBBBOHHK..",
    "...KHHHHHHHK...",
    "....KKHHHKK....",
    "......KKK......"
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
    const t = frame % 72;
    const a = t * Math.PI / 36 - Math.PI / 2;
    const n = Math.floor((t + 6) / 12) % 6;
    const color = ["R", "G", "U", "X", "c", "h"][n];
    const side = ["E", "O", "N", "Z", "b", "g"][n];
    const light = ["P", "Y", "L", "z", "d", "i"][n];
    paint(spectrum);
    disk(25, 25, 10, side);
    disk(25, 24, 9, color);
    disk(23, 21, 5, light);
    span(19, 20, 5, "W");
    span(19, 21, 4, "W");
    paint(knob, 25 + Math.round(21 * Math.cos(a)), 25 + Math.round(21 * Math.sin(a)));
    return canvas;
  };
})();
return colorwheel_16bit;
}
]);
