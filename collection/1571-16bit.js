window.pixelBatch("1571-16bit",[
function(){
const loquat_16bit = (() => {
  // びわ　12fps・58コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", j: "#5e2223", H: "#79351b", J: "#a44411",
    O: "#e56a0d", T: "#ff8b12", G: "#ffaf21", Y: "#ffd449",
    I: "#ffe88a", F: "#fff6c3"
  };

  const fruit = { x: -22, y: -21, rows: [
    "....................KKKKKKK................",
    ".................KKKKKKKKKKKKKK............",
    "...............KKKKKKHHOOOKKKKKK...........",
    "..............KKKKHOTTTTTOOOOHKKK..........",
    ".............KKKOTTTTTHHHHHHHOOKKK.........",
    "............KKKTTTTTTTHHHHHHHTOOKKK........",
    "..........KKKKTTTTTTTYHHHHHHHTTOHKKK.......",
    ".........KKKKTTGGGGYYYYYYTTIITTTOHKKK......",
    "........KKKHYYYGGGGYYYGTTTTIIITTTOHKKK.....",
    ".......KKKYYYYYYYGGGGGGGTTTTIIIITOHHKK.....",
    "......KKKYYYYFFYYYGGGGGGGGTTTIIIITOHKKK....",
    ".....KKKYYYYFFFYYYYGGGGGGGGTTTTIITTHHKK....",
    ".....KKYYYYFFFYYYYYYGGGGGGGTTTTTTTTOHKKK...",
    "....KKKYYYFFFYYGGGYYGGGGGGGGTTTTTTTOHHKK...",
    "....KKGYYFFFGGGGGGGGGGGGGGGGGTTTTTTOOHKKK..",
    "...KKKYYYFFGGGGGGGGGGGGGGGGGGTTTTTTTOHHKK..",
    "...KKGYYIIIGGGGGGGGGGGGGGGGGGGTTTTTTOOHKKK.",
    "...KKGYYIIIGGGGGGGGGGGGGGGGGGGTTTTTTOOHHKK.",
    "..KKKGYYIIIGGGGGGGGGGGGGGGGGGGTTTTTTOOOHKK.",
    "..KKTGYYYGGGGGGGGGGGGGGGGGGGGGTTTTTTTOOHKK.",
    ".KKKGGGYYGGGGGGGGGGGGGGGGGGGGGGTTTTTTOOHKK.",
    ".KKJGGGIIGGGGGGGGGGGGGGGGTTTGGGTTTTTTOOJKK.",
    "KKKJGGGIIYGGGGGGGGGGGGTTTTTTTTTTTTTTTOOJKK.",
    "KKHTGGGGYYGGGGGGGGGGGTTTTTTTTTTTTTTTTTOJKK.",
    "KKHTGGGGGYGGGGGGGGGGTTTTTTTTTTTTTTTTTTOJKKK",
    "KKJTTGGGGGYGGGGGGGGTTTTTTTTTTTTTTTTTTTOOJKK",
    "KKJTTOGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTOOJKK",
    "KKJTTOGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTOOJKK",
    "KKJOTGOGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTOOOJKK",
    "KKJOTTOGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTOOOJKK",
    "KKHOTTGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTOOOHKK",
    "KKHOTTTGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTOOOHKK",
    "KKHJOTTTGGGGGGGGGOOOOHTTTTTTTTTTTTTTOOOJHKK",
    "KKHJOOTTGGGGGGHHOOOOHHOOOTTTTTTTTTTOOOOJKKK",
    "KKKHJOTTGGGGGOOHHHOjjjHOOOTTTTTTTTTTOOJHKK.",
    ".KKHJOOTTGTGOOOHHHjjjjjHOOOTTTTTTTTTOOJKKK.",
    ".KKKHJOOTTGTOOOOHjjjjjjjHHHTTTTTTTTOOJHKK..",
    "..KKKHOOOTTGOOHHHHjjjjjHHHOTTTTTTTOOOHKKK..",
    "...KKKHOOOTTTHHHHHHjjjHHOOTTTTTTOOOOHHKK...",
    "....KKHHJOOOTTOOTTOHHHOOOTTTTOOOOOJHHKKK...",
    "....KKKHHJJOOOTTTOTTHHTTTTTOOOOOJJHHKKK....",
    ".....KKKKHJJJOOOOOTTHTTOOOOOOOJJJHKKKK.....",
    "......KKKKKHJJJOOOOOOOOJJJJJJJJHHKKKK......",
    "........KKKKKHJJJJJJJJJJJJJJJHHKKKK........",
    "..........KKKKKHHHJJJJJJJHHHKKKKKK.........",
    "............KKKKKKKKKKKKKKKKKKKK...........",
    "..............KKKKKKKKKKKKKKK.............."
  ] };

  const stem = { x: 0, y: -27, rows: [
    ".....KK..",
    "..KKKHHK.",
    ".KHHHIHK.",
    ".KHIIJHK.",
    ".KHHJJHHK",
    "..KHJJHHK",
    "..KHJJHHK",
    "..KJJJHHK",
    "..KJJHHHK",
    ".KHJJHHK.",
    ".KHJJHHK.",
    "KHHHHHK..",
    ".KKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 35, 1, 1);
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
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
    const t = frame % 58;
    const rock = pulse(t, 4, 15, 19, 31) - .45 * pulse(t, 30, 36, 38, 47);
    const drag = Math.sin((t - 3) * Math.PI / 29);
    tilt(fruit, -1, 21, -.147 * rock, Math.round(2 * rock));
    const x = -Math.round(3.5 * rock);
    bend(stem, (_, y) => x + drag * .18 * (y + 16), -Math.round(rock));
    return canvas;
  };
})();
return loquat_16bit;
},
function(){
const lychee_16bit = (() => {
  // ライチ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", S: "#bb877b", A: "#f0cfba", C: "#ffe9d6",
    W: "#fffefa", M: "#861432", E: "#be1839", R: "#f03348",
    P: "#ff7082", I: "#fff8ce", F: "#fff5e7", p: "#ff80a2",
    u: "#ffbdbe"
  };

  const flesh = { x: -19, y: -25, rows: [
    "...............KKKKKKKK................",
    "...........KKKKKKKKKKKKKKKK............",
    ".........KKKKKKKCCCCCAKKKKKKK..........",
    "........KKKKCCFFFFFCCCCCCAKKKKK........",
    "......KKKKCFFFFFFFFFFFCCCCCAKKKK.......",
    ".....KKKKFFFFFFFFFFFFFFFCCCCAAKKK......",
    "....KKKFFFFFFWWWFFFFFFFFFFCCCCAKKK.....",
    "...KKKFFFFWWWWWWWWWFFFFFFFFCCCCAKKK....",
    "..KKKFFFFWWWWWWWWWWWFFFFFFFICCCCAKKK...",
    "..KKFFFFWWWWWWWWWWWWWFFFFFFFICCCAAKK...",
    ".KKKFFFFWWWWWWWWWWWWWFFFFFFFFICCCAKKK..",
    ".KKFFFFWWWWWWWWWWWWWWFFFFFFFWICCCAAKK..",
    ".KKFFFFWWWWWWWWWWWWWFFFFFFFFFWICCCAKKK.",
    "KKKFFFWWWFWWWWWWWWWFFFFFFFFFFWFICCAAKK.",
    "KKFFFFWWFFFFFWWWFFFFFFFFFFFFFFWCCCAAKK.",
    "KKFFFFWWFFFFFFFFFFFFFFFFFFFFFFWFCCCAKK.",
    "KKFFFFWWFFFFFFFFFFFFFFFFFFFFFFFFCCCAKKK",
    "KKFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCAAKK",
    "KKFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCAAKK",
    "KKCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCAAKK",
    "KKAFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCAAAKK",
    "KKAFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCAAAKK",
    "KKSCFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCAASKK",
    "KKSAFFFFFFFFFFFFFFFFFFFFFFFFFFCCCAAASKK",
    "KKKACFFFFFFFFFFFFFFFFFFFFFFFFFCCCAAAKKK",
    ".KKAACFFFFFFFFFFFFFFFFFFFFFFFCCCAAAAKK.",
    ".KKSACCFFFFFFFCFFFFFFFFFFFFFCCCCAAASKK.",
    ".KKKAACCCFFFFFFCCFFFFFFFFFCCCCCAAAAKKK.",
    "..KKSAACCCCFFFFFCCCFFFFFCCCCCCAAAASKK..",
    "..KKKAAAACCCCCFFFFCCCCCCCCCCAAAAAAKKK..",
    "...KKSAAAACCCCCCCCCCCCCCCCCAAAAAASKK...",
    "...KKKSAAAAACCCCCCCCCCCCCAAAAAAASKKK...",
    "....KKKSAAAAAAAACCCCCAAAAAAAAAASKKK....",
    ".....KKSSAAAAAAAAAAAAAAAAAAAAASSKK.....",
    ".....KKKSSSAAAAAAAAAAAAAAAAASSSKKK.....",
    "......KKKKSSSAAAAAAAAAAAAASSSKKKK......",
    ".......KKKKSSSSSSAAAAASSSSSSKKKK.......",
    ".........KKKKSSSSSSSSSSSSSKKKK.........",
    "..........KKKKKKKSSSSSKKKKKKK..........",
    "............KKKKKKKKKKKKKKK............",
    "................KKKKKKK................"
  ] };

  const skin = { x: -23, y: -7, rows: [
    ".....KKKK.........................KKK....KKK..",
    "...KKKKKKK...KKK.................KKKKK..KKKKK.",
    "..KKKKMEKKKKKKKKK................KKEKKKKKKMKK.",
    "..KKMKEEKKKKKKEKK...KKK....KKK..KKKEKKKKKMMKK.",
    "..KKMMEEEEEKKEEKKKKKKKKK..KKKKKKKKEEEMMMRRMKK.",
    "..KKMRRREEEEKEEKKKKKKEKKKKKKEKKKKKEEEERRRRMKK.",
    "..KKMPPPPPRRREEEEEKKEEKKKKKEEEEEEEEPPPPRRRMKK.",
    "..KKEPPPPPPPPPPPPPKKEEEEEKKEPPPPPPPPPPRRRRMKKK",
    "..KKERPPPuuPEPPPPPPPPPPPPPPPPPPPPPPRMRRRRMMMKK",
    ".KKKEEPPPPPPPEPuuPEPPPPPPPPuuPEPRRRRRMRRRMMMKK",
    ".KKEEEuuPEPPEEPPPPPEPuuPEPPPPPPEPRRRMMRRRMMMKK",
    ".KKEEPPPPPEEEEPPPPEEPPPPPEPPPPEEPMMMPPRMRMMMKK",
    ".KKEEEPPPEEEEPPEEEEEPPPPEEPEEEPPRMMRRRRRMMMMKK",
    "KKKuuPEEEEEPuuPEEEuuPEEEEEPPERRRRRMRRRRPPRMMKK",
    "KKPPPPPEEEPPPPPPEPPPPPEEuuPERRRRRMMRMMRRRRRMKK",
    "KKKPPPEERRRPPPPEEPPPPEEPPPPPERMMMMMRRMMRRRMMKK",
    ".KKEEEEERuuPEEEEEREEEEERPPPEERRMMPPRMRRMMMMMKK",
    ".KKKEEERPPPPPEEuuPEEEERREEEuuPERRRRRRMRMMMMKKK",
    "..KKMEPPRMPPEEPPPPPERuuPEEPPPPPERRRRMMMMMMMKK.",
    "..KKMRRRRRMEEERPPPEEPPPPPERPPPEERMMMPPRMMMKKK.",
    "..KKMMRRRMMEERREEEEERPPPEEREEEPPRMMRRRRRMMKK..",
    "..KKKMMMMMMRPPRMEEPPRMEEEERRERRRRRMERRRMMKKK..",
    "...KKKMMMMERRRRRMRRRRRMEPPRMRRRRRMMEMMMMMKK...",
    "....KKKMEEEERRRMMRRRRMMRRRRRMRMMMMMMMMMMKKK...",
    ".....KKKMEEEMMMMMRMMMMMRRRRMMEEMMMMMMMMKKK....",
    "......KKKMMEEMMPPRMMMMRRMMMPPRMEMMMMMMKKK.....",
    ".......KKKMMEERRRRRMRPPRMMRRRRRMMMMMMKKK......",
    "........KKKMMMMRRRMMRRRRRMERRRMMMMMKKKK.......",
    ".........KKKKMMMMMMMERRRMMMMMMMMMMKKKK........",
    "..........KKKKKMMMMMMMMMMMMMMMMMKKKK..........",
    "............KKKKKMMMMMMMMMMMMKKKKKK...........",
    "..............KKKKKMMMMKKKKKKKKKK.............",
    "................KKKKKKKKKKKKKK................",
    "..................KKKKKK......................"
  ] };

  const edgeSkin = { x: -20, y: -8, rows: [
    "....K................................K....",
    "...KMK..............................KMKK..",
    "..KMMMK............................KMMPMK.",
    ".KMpMMMK...KK.....................KMMPPMMK",
    "KMMMpuuMKKKMMK...............KKKKKMMPPMMMK",
    ".KMMMppuuppppMK.............KMMMMMMPPPMMMK",
    "..KKMMMppuupppMK.............KMPPPPPPMMMMK",
    "....KMMMpppppppMK............KMMPPPPMMMMMK",
    ".....KKMMMMMMMMMMK............KMPPMMMMMMMK",
    ".......KKMMMMMMMMMK............KMMMMMMMMMK",
    ".........KKKKKKKKK..............KMMMMMMMMK",
    ".................................KMMMMMKK.",
    "..................................KMMKK...",
    "...................................KK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 35, 1, 1);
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
    const t = frame % 48;
    const rise = pulse(t, 3, 15, 18, 30) - .18 * pulse(t, 29, 33, 34, 40);
    paint(flesh, 0, -Math.round(4 * rise));
    stretch(skin, 0, 17, 1 + .055 * rise, 1);
    stretch(edgeSkin, 0, 0, 1 + .12 * rise, 1, 0, Math.round(rise));
    return canvas;
  };
})();
return lychee_16bit;
},
function(){
const olive_16bit = (() => {
  // オリーブ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", J: "#b2501e", T: "#f59330",
    Y: "#dbf275", F: "#fffab7", V: "#233620", N: "#466226",
    U: "#779c2c", L: "#b0cd39"
  };

  const olive = { x: -24, y: -24, rows: [
    "................................KKKKKK............",
    "...........................KKKKKKKKKKKKK..........",
    ".........................KKKKKKKKVVVVKKKKK........",
    ".......................KKKKKVVVVVNNNNVVKKKKK......",
    ".....................KKKKKVVVNNNUUUNNNNVVKKKKK....",
    "...................KKKKKVVVNNNUUUUUUUUNNNVVKKKK...",
    ".................KKKKKVVVNNUUUUUUUUNVVVUNNNVVKKK..",
    "...............KKKKKVVVNNUUULLLLLNVVVJVVVNNNVVKK..",
    "..............KKKKVVVNNUUULLLLLLNVVVTTJVVVNNVVKKK.",
    ".............KKKVVVNNUUULLLLLLLNNVVJJJJJVVNNNVVKK.",
    "............KKKVVNNNUULLLLLLLLLNNVVVJJJVVVLNNVVKKK",
    "...........KKKVVNNNULLLLLLLLLLLNNNVVVJVVVNLNNNVVKK",
    "..........KKKVVNNUYYYYYLLLLLLLLLNNNNVVVNNLLNNNVVKK",
    "..........KKVVNYYYYYYYYYYYLLLLLLLNNNNNNNLLNNNNVVKK",
    ".........KKKVNYYYYYYYWWYYYYLLLLLLLLNNNLLLLNNNNVVKK",
    "........KKKVNYYYYYYWWWWYYLLLLLLLLLLLLLLLLUNNNNVVKK",
    ".......KKKVNYYYYYYFWWWYLLLLLLLLLLLULLLUUUUNNNVVVKK",
    "......KKKVNUYYYYYFFFFFLLLLLLLLLLUUUUUUUUUNNNNVVVKK",
    ".....KKKVNUUYYYYFFFFFLLLLLLYYLLUUUUUUUUUUNNNNVVVKK",
    ".....KKVVUUULYYFFFFFLLLLLLYYLUUUUUUUUUUUUNNNNVVVKK",
    "....KKKVNUULLLYFFFFLLLLLLYYUUUUUUUUUUUUUUNLNNVVVKK",
    "....KKVVUUULLLLFFFLLLLLYYYUUUUUUUUUUUUUUNNLUNVVVKK",
    "...KKKVNUUULLLLLLLLLLLYLLLUUUUUUUUUUUUUUNLUUVVVKKK",
    "...KKVVUUULLLLLLLLLLLLLLLUUUUUUUUUUUUUUUNLUNVVVKK.",
    "...KKVVUUULLYYLLLLLLLLLLUUUUUUUUUUUUUUUNLUUNVVKKK.",
    "..KKKVNUUULLYYLLLLLLLLLUUUUUUUUUUUUUUUNNLUNVVVKK..",
    "..KKVVNUULLLYYLLLLLLLLLUUUUUUUUUUUUUUUNUUUNVVKKK..",
    "..KKVNNUULLLLLLLLLLLLLUUUUUUUUUUUUUUUNNUUNVVVKK...",
    ".KKKVNNUULLLLLLLLLLLLUUUUUUUUUUUUUUUNNUUUVVVKKK...",
    ".KKVNNUULLLLLLLLLLLLUUUUUUUUUUUUUUUNNNUUNVVVKK....",
    "KKKVNNUULLLLLLLLLLLLUUUUUUUUUUUUUUNNNUUUVVVKKK....",
    "KKVVNNUULLLLLLLLLLLUUUUUUUUUUUUUUUNNNUUVVVKKK.....",
    "KKVVNNULLLLLLLLLLLUUUUUUUUUUUUUUNNNNNNVVVKKK......",
    "KKVVNUULLLLLLLLLUUUUUUUUUUUUUUNNNNNNNNVVKKK.......",
    "KKVVNUUULLLLLLLUUUUUUUUUUUUUUNUNNNNNNVVVKK........",
    "KKVVNUUUULLLLUUUUUUUUUUUUUUNNUNNNNNNVVVKKK........",
    "KKVNUUUUUULUUUUUUUUUUUUUUUNUNNNUUNVVVVKKK.........",
    "KKVNUUUUUUUUUUUUUUUUUUUUUUNNNUUNNVVVVKKK..........",
    "KKVNNNUUUUUUUUUUUUUUUUUUNNNUUNNVVVVVKKK...........",
    "KKVNNNNNUUUUUUUUUUUUUUNNNUUNNNVVVVKKKK............",
    "KKVNNNNNNNNUUUUUUNNNNNNNNNNNVVVVKKKKK.............",
    "KKVNNNNNNNNNNNNNNNNNNNNNNNVVVVKKKKK...............",
    "KKVVVVVNNNNNNNNNNNNNNNVVVVVVKKKKK.................",
    "KKKKVVVVVVVVVNNNNNVVVVVVVVKKKKK...................",
    ".KKKKKKKKKVVVVVVVVVVKKKKKKKKK.....................",
    "...KKKKKKKKKKKKKKKKKKKKKKKK.......................",
    ".........KKKKKKKKKKKK............................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 34, 1, 1);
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
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const roll = pulse(t, 2, 14, 17, 31) - .42 * pulse(t, 29, 36, 38, 46);
    tilt(olive, -7, 14, .138 * roll, -Math.round(2 * roll), -Math.round(roll));
    if (t >= 12 && t < 35) {
      const u = (t - 12) / 22;
      const x = Math.round(-11 + 18 * u);
      const y = Math.round(7 - 14 * u);
      shine(x, y, t >= 16 && t < 29 ? 2 : 1, "Y");
    }
    return canvas;
  };
})();
return olive_16bit;
},
function(){
const broadbean_16bit = (() => {
  // そら豆　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", Y: "#dff788", I: "#efff9f", F: "#fcffe0",
    V: "#294424", N: "#468536", U: "#7abc47", L: "#afe85f",
    y: "#ba7746"
  };

  const bean = { x: -27, y: -18, rows: [
    "............KKKKKKK....................................",
    "..........KKKKKKKKKKKKK................................",
    "........KKKKKVVVVVKKKKKKK..............................",
    "......KKKKKVVVNNNUUVVVKKKKK........KKKKK...............",
    ".....KKKKVVVNNLLLLLUUNVVKKKKK..KKKKKKKKKKKKK...........",
    "....KKKVVVNLYYYYYLLLLLNNVVKKKKKKKKKKVVVKKKKKKK.........",
    "....KKVVNLYYYYYYYYYLLLLLNNVVKKKKVVVNNNVVVVVKKKK........",
    "...KKKVNLYYYYFFFFYYYLLLLLNNNVVVNNNNNNUUUNNVVVKKK.......",
    "...KKVLLYYYYFFFFFYYYYLUULLLNNNNUUUUYYYYLUUNNNVKKKK.....",
    "..KKKVLYYYYFFFYYLLLYYYLUUUUUUUUUUUUYIIIIIYLUNNVKKKK....",
    "..KKVLLYYYFFFLLLLLLLLLLLUUUUUUUUUUYYIIIIIYYLUUNVVKKK...",
    ".KKKLLYYYFFFLLLLLLLLLLLLUUUUUUUUUULLLLLLLLLYLUUNVVKKK..",
    ".KKVLLYYFFFLLLLLLLLLLLLLLUUUUUUUULLLLLLLLLLLYLUUVVVKK..",
    ".KKVLLYYFFYLLLLLLLLLLLLLLLUUUUUUULLLLLLLLLLLLLLUNVVKKK.",
    ".KKLLLLYYYLLLLLLLLLLLLLLLLUUUUUULLLLLLLLLLLLLLLLUNVVKK.",
    ".KKLLLLYYYLLLLLLLLLLLLLLLLUUUUULLLLLLLLLLLLLLLLLUNVVKK.",
    "KKKLLLLLYYLLLLLLLLLLLLLLLLUUUUYLLLLLLLLLLLLLLLLLUUVVKK.",
    "KKVLLLLLLYYLLLLLLLLLLLLLLUUUULLLLLLLLLLLLLLLLLLLLUVVKKK",
    "KKVLLLLLLLYLLLLLLLLLLLLLLUUULLLLLLLLLLLLLLLLLLLLLUNVVKK",
    "KKVNLLLLLLLLLLLLLLLLLLLLLUULLLLLLLLLLLLLLLLLLLLLLUNVVKK",
    "KKVNLLLLLLLLLLLLLLLLLLLLLULLLLLLLLLLLLLLLLLLLLLLLNNVVKK",
    "KKVNLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLNNVVKK",
    "KKKNNLLLLYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLYYLLUNNVKKK",
    ".KKVNULLLYYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLYYYLLUNVVKK.",
    ".KKKNULLLLYYYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLYYLLLNNVVKK.",
    "..KKVNUULLLYYYYLLLLLLLLLLLLLLLLLLLLLLLLLLLYYYLLUNNVVKK.",
    "..KKKVNNULLLLYYLLLLLLLLLLLLLLLLLLLLLLLLLLYYYLLUUNVVKKK.",
    "...KKVVNNUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLYYLLUUNNVVKK..",
    "...KKKVNNNNUUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUNNNVVVKK..",
    "....KKKVNNNNUUUULLLLLLLLLLLLLLLLLLLLLLLLLLLUNNNVVVKKK..",
    ".....KKKVNNNNNUUUULLLLLLLLLLLLLLLUULLLLLUUNNNNVVVKKK...",
    "......KKKKVNNNNNUUUUUULLLLLLLUUUUUUUULLUUNNNVVVVKKK....",
    ".......KKKKVVNNNNNNNUUUUUUUUUUUUUUULLUUNNNNVVVKKKK.....",
    ".........KKKVVVNNNNNNNNNUUUUUUUUNLLNNNNNNNVVVKKKK......",
    "..........KKKKVVVNNNNNNNNNNNNNNNNNNNNNNNVVVVKKK........",
    "...........KKKKKKVVNNNNNNNNNNNNNNNNNVVVVVVKKKK.........",
    ".............KKKKKKVVVVVVNNNNNNNVVVVVVVKKKKKK..........",
    "................KKKKKKVVVVVVVVVVVVVVKKKKKKK............",
    "..................KKKKKKKKKKKKKKKKKKKKKK...............",
    ".....................KKKKKKKKKKKKKKKK.................."
  ] };

  const hilum = { x: -13, y: 0, rows: [
    "N........................N..",
    "NVN....................NNNV.",
    ".NVVNN...............NNNVVVN",
    ".NVVVVNNNN......NNNNNVyVVVNN",
    ".NNVVVVVVVVNNNNNNVVVyyVVVVN.",
    "..NVVVVVVVVVVVVVVVyyVVVVVNN.",
    "..NNNVVVVVVVVVLLVVVVVVVNNN..",
    "...YYNNNVVVVVVVVVVVVVNNN....",
    ".....YYUUUUUVVVVNNNNNN......",
    ".......YYNNUUUUNNNNN........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 35, 1, 1);
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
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
    const t = frame % 56;
    const lift = pulse(t, 5, 15, 18, 30);
    const a = .136 * lift - .04 * pulse(t, 29, 34, 36, 44);
    tilt(bean, 16, 10, a);
    stretch(hilum, 0, 4, 1 - .165 * lift, 1, Math.round(lift), -Math.round(2 * lift) - 8);
    return canvas;
  };
})();
return broadbean_16bit;
},
function(){
const myoga_16bit = (() => {
  // みょうが　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", E: "#ab163c", H: "#8e3920", T: "#f59330",
    I: "#ffe0bb", F: "#fff8e4", f: "#521637", m: "#841c43",
    r: "#ba2759", p: "#ff7091", u: "#ffc2bc", s: "#f99286",
    t: "#ffdab7"
  };

  const core = { x: -24, y: -24, rows: [
    "........................................KKKKKK....",
    "..................................KKKKKKKKKKKKK...",
    "............................KKKKKKKKKKKKKmmmmKKKK.",
    "........................KKKKKKKKKKKmmmmmmmmmKKKKKK",
    "......................KKKKKKKmmmmmmmmpprmmKKmmmmKK",
    "....................KKKKKmmmmmmmmmpppprmmmmmmmmmKK",
    "..................KKKKKmmmmmmmmrppppprmmmmmrrmmKKK",
    "................KKKKKmmmmmmmrppppppprrmmmrfrrmmKK.",
    "..............KKKKKmmmmmmrppppppppprrmrrffrrmmmKK.",
    "............KKKKKmmmmrrppppppppppprrrrrfffrrmmKKK.",
    "...........KKKKmmmmrrpppppppppppprrrrffffrrmmmKK..",
    "..........KKKmmmmmrppppppppppppprrrrffffrrrmmmKK..",
    ".........KKKmmmmrpppppppppppspprrrffffffrrmmmKKK..",
    ".........KKmmmmpppppppppppsspprrrffffffrrEmmmKK...",
    "........KKKmmppppppppppppsssprrfffffffrEEEmmmKK...",
    ".......KKKmmmpppppppppppsssprrfffffffEEEEmmmKKK...",
    "......KKKmmmppppppppppssssppfffffffEEEEEEmmmKK....",
    ".....KKKmmrrpppppppppssssppffffffEEEEEEEEmmKKK....",
    "....KKKmmrrrpppppppssssssppffffEEEEEEEEEmmmKK.....",
    "....KKmmrrrrppppppssssssppfffEEEEEEEEEEEmmKKK.....",
    "...KKKmmrrrppppppsssssspppfEEEEEEEEEEEEEmmKK......",
    "..KKKmmmrrrppppssssssspppEEEEEEEEEEEEEEEmmKK......",
    "..KKmmmrrrrpppssssssssppEEEEEEEEEEEEEEEmmmKK......",
    "..KKmmmrrrppppsssssssppEEEEEEEEEEEEEEEEmmmKK......",
    "..KKmmmrrrpppssssssspppEEEEEEEEEEEEEEEEmmKKK......",
    "..KKmmmrrrpppsssssspppEEEEEEEEEEEEEEEEmmmKK.......",
    ".KKKmmmrrrppssssssspppEEEEEEEEEEEEEEEEmmmKK.......",
    ".KKmmmrrrpppsssssspppEEEEEEEEEEEEEEEEmmmmKK.......",
    ".KKmmmrrrpppsssssspppEEEEEEEEEEEEEEEmmmmKKK.......",
    ".KKmmmrrrppsssssspppEEEEEEEEEEEEEEEEmmmmKK........",
    ".KKmmmrrpppssssssppEEEEEEEEEEEEEEEEmmmmKKK........",
    ".KKmmmrrpppssssssppEEEEEEEEEEEEEEEmmmmmKK.........",
    ".KKmmrrrppssssssspEEEEEEEEEEEEEEEmmmmmKKK.........",
    ".KKmmrrpppssssssppEEEEEEEEEEEEEEmmmmmKKK..........",
    ".KKmmrrppsssssssrEEEEEEEEEEEEEEmmmmmmKK...........",
    "KKKmmrrppsssssssrEEEEEEEEEEEEEEmmmmmKKK...........",
    "KKmmmrrppssssssrEEEEEEEEEEEEEEmmmmmmKK............",
    "KKmmrrppsssssssEEEEEEEEEEEEEEmmmmmmKKK............",
    "KKmmrrppsssssssEEEEEEEEEEEEEmmmmmmKKK.............",
    "KKmmrrrrssssssEEEEEEEEEEEEmmmmmmKKKK..............",
    "KKmmmrrsssssssEEEEEEEEEmmmmmmmKKKKK...............",
    "KKKmmmmsssssssEEEEEEmmmmmmmmKKKKK.................",
    ".KKKmmssssssssEEErmmmmmmmmKKKKK...................",
    "..KKKKsssssssErrmmmmmmmmKKKKK.....................",
    "...KKKKmmssssrmmmmmmmKKKKKK.......................",
    ".....KKKmmmmmmmmmKKKKKKKK.........................",
    "......KKKKmmmKKKKKKKKK............................",
    ".......KKKKKKKKKKK................................",
    ".........KKKKK...................................."
  ] };

  const back = { x: -23, y: -24, rows: [
    "..............................KK.",
    "...........................KKKmmK",
    ".........................KKmmmmK.",
    "......................KKKmmrrmK..",
    "...................KKKmmmrrrmmK..",
    ".................KKmmmmrrrrmmK...",
    "...............KKmmmmrrrrrmmK....",
    ".............KKmmmrrrprrrmmK.....",
    "...........KKmmmrrrpprrrmmK......",
    ".........KKmmmrrrppprrrrmK.......",
    "........KmmmrrrrppprrrrmmK.......",
    ".......KmmmrrrppppprrrmmK........",
    "......KmmmrrpppppprrrmmK.........",
    "......KmmmruupppprrrmmK..........",
    ".....KmmmruuuppprrrmmmK..........",
    "....KmmmruuuppprrrmmmK...........",
    "....KmmruuuppprrrrmmK............",
    "...KmmrruupppprrrmmmK............",
    "..KmmrruuuppprrrrmmK.............",
    ".KmmmruuuppprrrrmmK..............",
    ".KmmruuuppprrrrrmmK..............",
    "KmmrpuuppprrrrrrmK...............",
    "KmmrpppppprrrrrmK................",
    "KmmrppppprrrrrrmK................",
    "KmmrpppprrrrrrmK.................",
    ".KmrpppprrrrrrmK.................",
    ".KmrppprrrrrrmmK.................",
    ".KmrpprrrrrrrmmK.................",
    ".KmrpprrrrrrrmK..................",
    ".KmrprrrrrrrmmK..................",
    ".KmrrrrrrrrrmmK..................",
    ".KmrrrrrrrrmmmK..................",
    "..KrrrrrrrrmmmK..................",
    "..KmmmmmmmmmmmK..................",
    "..KmmmmmmmmmmmK..................",
    "..KmmmmmmmmmmmK..................",
    "...KKmmmmmmmmK...................",
    ".....KKmmmmmmK...................",
    ".......KKmmmmK...................",
    ".........KKmmK...................",
    "...........KK...................."
  ] };

  const fold = { x: -15, y: -17, rows: [
    ".....................................KKK.",
    "....................................KKKKK",
    "..................................KKKKmKK",
    ".................................KKKKmmKK",
    "...............................KKKKmrmKKK",
    ".............................KKKKKrrrmKK.",
    "..........................KKKKKKrrrrmmKK.",
    "........................KKKKKKmrrrrrmmKK.",
    "......................KKKKKmmrrrrrrmmKKK.",
    "....................KKKKKmmrrrrrrrrmmKK..",
    "...................KKKKmmrrrrrrrrrmmmKK..",
    ".................KKKKmmmrrrrrrrrrrmmmKK..",
    "...............KKKKKmmmrrrrrrrrrrmmmKKK..",
    "..............KKKKmmmrrrrrrrrrrrrmmmKK...",
    ".............KKKmmmmrrprrrrrrrrrmmmKKK...",
    ".............KKmmmmrppprrrrrrrrmmmmKK....",
    "............KKKmmrpppprrrrrrrrrmmmKKK....",
    "............KKmmrppppprrrrrrrrmmrrKK.....",
    "...........KKKmrpppppsrrrrrrrmmrrrKK.....",
    "...........KKmmrppppsrrrrrrrrmrrrKKK.....",
    "..........KKKmrppppssrrrrrrrmmrrKKK......",
    "..........KKmmrppsssrrrrrrrmmrrrKK.......",
    ".........KKKmrppsssrrrrrrrrmrrrKKK.......",
    ".........KKmmrpssssrrrrrrrmrrrmKK........",
    "........KKKmrpssssrrrrrrrmmrrmKKK........",
    "........KKmmpssssrrrrrrrmmrrrKKK.........",
    ".......KKKmrsssssrrrrrrmmrrrKKK..........",
    ".......KKmrsssssrrrrrrmmmrrKKK...........",
    "......KKKmpssssrrrrrrmmmmmKKK............",
    ".....KKKmpsssssrrrrrmmmmKKKK.............",
    ".....KKmrsssttrrrrrmmmmKKKK..............",
    "....KKKrssstttrrrmmmmmKKK................",
    "...KKKmssstttrrmmmmmmKKK.................",
    "..KKKmssstttrmmmmmmKKKK..................",
    "..KKmrsstttmmmmmmKKKKK...................",
    ".KKKrsstttmmmmmKKKKK.....................",
    "KKKmsstttmmmmKKKKK.......................",
    "KKmssmttmmmKKKKK.........................",
    "KKKKKmmmmKKKKK...........................",
    ".KKKKKKKKKKK.............................",
    "....KKKKKK..............................."
  ] };

  const base = { x: -26, y: -15, rows: [
    "...........................K...",
    ".........................KKHK..",
    "........................KHHHK..",
    "......................KKHIHK...",
    ".....................KHHIIHK...",
    "...................KKHIIIHHK...",
    "..................KHHIIpIHK....",
    "..........K......KHHIIppHHK....",
    ".........KHK.....KHHIIpIHHK....",
    "........KHHK....KHHIIppIHK.....",
    ".......KHHIK....KHHIpppHHK.....",
    ".......KHIuHK...KHIIppIHHK.....",
    "......KHHuuHK..KHHIpppHHK......",
    ".....KHHuuuHK..KHIppppHHK......",
    ".....KHuuuuHK..KHIpppIHHK......",
    ".....KHuuuuHK.KHIppppHHK.......",
    ".....KHuuuuIK.KHIppppHHK.......",
    ".....KHuuuuIHKHHppppHHK........",
    "....KHHuuuIIHHHIppppHHK........",
    "....KHuuuuIIHHHIpppIHK.........",
    "....KHuuuuIIHHIppppHHK.........",
    "....KHuuuuIIIIIpppIHHK.........",
    "....KHuuuuIIIIpppIHHK..........",
    "....KHuuuuFFIIppIIHHK.......KK.",
    "...KHHIIIFFFIIppIHHK......KKHHK",
    "...KHIIIFFFIIppIIHHK...KKKHHHK.",
    "...KHIIIFFIIIpIIHHK.KKKHHHIIHK.",
    "...KHIIFFFIIIIIIHHKKHHHHIIIHK..",
    "..KHIIFFFIIIIIIHHKHHHHIIIIIHK..",
    "..KHIFFFIIIIIIIHHHHIIIIIIIHK...",
    "..KHIFIIIIIIIIHIIIIIIIIIIHK....",
    "..KIIIIIIIIIIIIIIIIIIIIIHK.....",
    ".KHIIFFIIIIIIIIIIIIIIIHKK......",
    ".KIIIFFFIIIIIIIIIIIIIHK........",
    "KTIIIIFFFIIIIIIIIIIHHK.........",
    "KTIIIIIFFFIIIIIIIIHKK..........",
    "KTTIIIIIFFFIIIIIHHK............",
    ".KTTIIIIIFFIIHHHKK.............",
    "..KTTTIIITHHHHKK...............",
    "...KKTTTKHHKKK.................",
    ".....KKK.KK...................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 35, 1, 1);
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
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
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
    const t = frame % 60;
    paint(core);
    const wave = Math.sin(t * Math.PI / 30);
    const out = pulse(t, 4, 16, 21, 34);
    tilt(back, -16, 9, -.116 * out);
    tilt(fold, -12, 16, .12 * pulse(t, 11, 23, 27, 42));
    bend(base, (_, y) => Math.max(0, 12 - y) * wave * .05);
    return canvas;
  };
})();
return myoga_16bit;
},
function(){
const kingoyster_16bit = (() => {
  // エリンギ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", H: "#683822", J: "#94562e",
    O: "#d68e53", T: "#cd9058", I: "#fff1cd", F: "#fffbeb",
    y: "#b97d5c", w: "#edd0a3"
  };

  const stem = { x: -16, y: -13, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKK......",
    "....KKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKyyyyyyyyyyyyyyyyyyyyyKK.....",
    "....KKwwwwwwwwwwwwwwwwwwwyyKK.....",
    "....KKwwIIIIIIIIIIIIIIwwwyyKK.....",
    "....KKwwIFFIIIIIIIIIIIwwwyyKK.....",
    "....KKwwIFFFFFIIIIIIIIwwwyyKK.....",
    "...KKKwwIFFFFFIIIIIIIIIwwyyKK.....",
    "...KKwwwIFFFFFIIIIIIIIIwwyyKK.....",
    "...KKwwIIFFFFFIIIIIIIIIwwwyKK.....",
    "...KKwwIIFFFFFIIIIIIIIIwwwyKK.....",
    "...KKwwIIFFFFFIIIIIIIIIIwwyKK.....",
    "...KKwwIIFFFFFIIIIIIIIIIwwyKKK....",
    "...KKwwIIFFFFFIIIIIIIFIIwwyyKK....",
    "...KKwwIFFFFFFIIIIIIIFwIwwyyKK....",
    "...KKwwIFFFFFFIIIIIIIFwIwwyyKK....",
    "...KKwwIFFFFFIIIIIIIIFwIIwwyKKK...",
    "..KKKwwIFFFFFIIIIIIIIIFIIwwyyKK...",
    "..KKwwIIFFFFFIIIIIIIIIFIIwwyyKK...",
    "..KKwwIIFWWFFIwIIIIIIIFIIwwyyKKK..",
    "..KKwwIIFWWFFIwIIIIIIIFwIwwwyyKK..",
    "..KKwwIIFWWFFIwIIIIIIIIwIIwwyyKK..",
    ".KKKwwIIWWWFFIwIIIIIIIIwIIwwyyKKK.",
    ".KKywwIIWWFFFIwIIIIIIIIwIIwwyyyKK.",
    ".KKywwIIWWFFFwIIIIIIIIIwIIwwwyyKK.",
    ".KKywwIIWWFFFwIIIIIIIIIwIIwwwyyKK.",
    "KKKywIIWWWFFIwIIIIIIIIIwIIwwwyyKKK",
    "KKywwIIWWFFFIwIIIIIIIIIIIIIwwyyyKK",
    "KKywwIIWWFFFIwIIIIIIIIIIIIIwwwyyKK",
    "KKywwIIWWFFFIIIIIIIIIIIIIIIwwwyyKK",
    "KKywwIIFFFFIIIIIIIIIIIIIIIIwwwyyKK",
    "KKywwwIIIFFIIIIIIIIIIIIIIIwwwyyyKK",
    "KKKywwwIIIIIIIIIIIIIIIIIIwwwwyyKKK",
    ".KKyywIIIIIIIIIIIIIIIIIIIwwwyyyKK.",
    ".KKyyyIIIIIIIIIIIIIIIIIIwwwwyyyKK.",
    ".KKyyyywIIIIIIIIIIIIIIIwwwyyyyKKK.",
    ".KKKyyyyyyyIIIwwwwwwwwwyyyyyyKKK..",
    "..KKKKyyyyyyyyyyyyyyyyyyyyyKKKK...",
    "...KKKKKyyyyyyyyyyKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKK..............."
  ] };

  const cap = { x: -23, y: -24, rows: [
    "...............KKKKKKKKKKKKKKK..................",
    "...........KKKKKKKKKKKKKKKKKKKKKKKK.............",
    "........KKKKKKKKHHJJJJJJJHHHHKKKKKKKKK..........",
    "......KKKKKKHHJJTTTTTTTTJJJJJJJJHHKKKKKK........",
    "....KKKKKHHTTTTIIIFFFFTTTTTTTTTJJJJHHKKKKK......",
    "...KKKKHHJTTIIIIIIFFFFTTTTTTTTTTTTTJJJJKKKKK....",
    "..KKKHHHJTIIIIIITTTTTTTTTTTOOOOTTTTTTJJJJKKKK...",
    "..KKHHJTTTIIITTTTTTTTTTTTTTOOOOTTTTTTTJJJJHKKK..",
    ".KKKHJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJJJJHKK..",
    ".KKHJTTTTTTTTJJJJJTTTTTTTJJJJJJJJTTTTTTJJJJHKKK.",
    "KKKHTTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKK.",
    "KKHJJJJJJJJJJJJHHHHHHHHHJJJJJJJJJJHHHHHHHJJJJKKK",
    "KKHHHJJJJHHHHHFFFFHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHFFFFFFFFFFFFFHHHHHHHFFFFFFHHHHHHHHKKK",
    "KKKHIHHFFFyyyyyyFFFFFFFFFFFFFFFFFFFFFFIIIHHHKKK.",
    ".KKKHIFFFFFFFyyywFFwFFFFFwFFyFyyyyyFFIIIIIHKKK..",
    "..KKKHHFFyyyyFFwFFFwFFFFFwFFFyyFFFFyyyyyHHKKK...",
    "...KKKKHHFFFFFFwFFFwFFFFFwFFFFFyyFIIIIHHKKKK....",
    "....KKKKKHHHFFwFFFwFFFFFFwFFFFFIIyIHHHKKKKK.....",
    "......KKKKKKHHHHHFwFFFFFFFIIHHHHHHHKKKKKK.......",
    "........KKKKKKKKKKKHHHHHHHHHKKKKKKKKKKK.........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKK............",
    "..................KKKKKKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 34, 1, 1);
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
    const t = frame % 56;
    const rise = pulse(t, 4, 17, 25, 40);
    stretch(stem, 0, 25, 1 - .04 * rise, 1 + .11 * rise);
    const spring = pulse(t, 9, 22, 28, 45);
    cap.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = cap.x + i;
        const y = cap.y + j - Math.round(4 * rise - 4 * (rise - spring) * (x / 23) ** 2);
        const seam = cap.y + j > -9 && Math.abs(x) <= 10 && row[i] === "K";
        dot(x, y, seam ? "y" : row[i]);
      }
    });
    return canvas;
  };
})();
return kingoyster_16bit;
},
function(){
const almond_16bit = (() => {
  // アーモンド　12fps・58コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", H: "#612722", J: "#973f1c", O: "#ca6225",
    T: "#ef8d3a", G: "#ffb257", I: "#ffd488"
  };

  const nut = { x: -23, y: -24, rows: [
    ".....................................KKKKKKKKK..",
    ".............................KKKKKKKKKKKKKKKKKK.",
    "..........................KKKKKKKKKKKKHHHJJJHKK.",
    "........................KKKKKKHHHHHHJJJTTOOJHKK.",
    ".....................KKKKKKHHHHJJOOTTTTTOOOJHKKK",
    "...................KKKKKKHHJOOOOTTTTTTTOOOJJHHKK",
    ".................KKKKKHHHOOOTTTTTTTTTTOOOOJJHHKK",
    "................KKKKHHOOOTTTTTTTTTTTTOOOOJJJHHKK",
    "..............KKKKHHOOOTTTTTTTTTTTTOOOOOOJJHHHKK",
    "............KKKKKHOOOTTTTTTTTTTTTTOOOOOOOJJHHKKK",
    "...........KKKKHJOOTTITTTTTTTTTTTOOOOOOOJJJHHKK.",
    "..........KKKHHOOTTIITTTTTTTTTTOOOOOOOOOJJJHHKK.",
    ".........KKKHHOTTIITTTTTTTTTTOOOOOOOOOOOJJJHHKK.",
    "........KKKHOTTIITTTTTTTTTTTOOOOOOOOOOOOJJJHKKK.",
    ".......KKKHOTTTTTTTTTTTTGTTOOOOOOOTOOOOJJJJHKK..",
    ".......KKHOTTIITTTTTTTTGTOOOOOOOTTOOOOOJJJHHKK..",
    "......KKKOTTIIITTOTTTTGTOOOOOJTTTTOOOOOJJJHKKK..",
    ".....KKKJTTIIITOOTTTTGTTOOOOJTTTTOOOOOJJJHHKK...",
    "....KKKHTTIIIOOTTTTTTGTOOOOJTTTTOOOOOOJJJHHKK...",
    "....KKHTTIIITTTTTTTTGTOOOOJJTTTTOOOOOOJJJHHKK...",
    "...KKKTTIIITTTTTTTTGTTOOOJJTTTTOOOJOOJJJHHKKK...",
    "...KKHTTIITTTTTTTJGTTOOJJJTTTTOOOJOOOJJJHHKK....",
    "..KKKOTTTTTTTGTTJGTTTOJJJTTTTOOOJJOOOJHJHHKK....",
    "..KKHOTTTTTTGTTJJTTTOJJJJTTTOOOJJOOOJHHHHKKK....",
    ".KKKHTTTTTTTGTJJJTTOJJJJTTTOOOOJJOOOJHJHHKK.....",
    ".KKHJTTTTTTGTJJJTTTJJJJTTTOOOOJJOOOJHHHHKKK.....",
    "KKKHOTTTTTGTJJJJTTJJJJJTTOOOOJJOOOOJHJHHKK......",
    "KKHJOTTTTTGJJJJTTJJJJJTTOOOOJJOOOOJHHHHKKK......",
    "KKHJOTTTTGJJJJJTJJJJJTTTOOOJJOOOOJHHJHHKK.......",
    "KKHJOTTTTJJJJJTJJJJJTTTOOOJJOOOOJJHHHHKKK.......",
    "KKHOTTTTTJJJJJJJJJJOTTOOOOJJOOOOJHHHHHKK........",
    "KKHOTTTTJJJJJJJJJOOTTOOOHJJOOOOJHHHHHKKK........",
    "KKHOTTTJJJJJJJJJOOTTOOOHJJOOOOJHHHHHHKK.........",
    "KKKOTTJJJJJJJJJOOTTOOHHHJOOOJJHHHHHHKKK.........",
    ".KKJOOJJJJJJJJOOOTOOHHHJOOJJJHHHHHHKKK..........",
    ".KKJOJJJJJJJOOOOTOOHHHJJJJJJJHHHHHKKK...........",
    ".KKHJJJJJJOOOOOOOOHHHHJJJJJJHHJHHKKK............",
    ".KKHOOJJJOOOOOOOOHHHHJJJJJJHHJHHHKK.............",
    ".KKKHHOOOOOOOHHOHHHHJJJJJJHHHHHHKKK.............",
    "..KKKHOOJOOHHJJHHHJJJJJJJHHHHHHKKK..............",
    "...KKKHHOOOOJJHHJJJJJJJJHHHHHHKKK...............",
    "....KKHHHHJJOOOJJJJJJJJHHHHHKKKK................",
    "....KKKHHHHJJJJJJJJJJHHHHHKKKKK.................",
    ".....KKKHHHHHHHHHHHHHHHHKKKKK...................",
    "......KKKHHHHHHHHHHHHHKKKKK.....................",
    ".......KKKKKKKHHHHHHKKKKK.......................",
    "........KKKKKKKKKKKKKKK.........................",
    ".............KKKKKKKK..........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 34, 1, 1);
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 58;
    const tip = pulse(t, 3, 16, 17, 34);
    const angle = -.143 * tip + .039 * pulse(t, 34, 39, 40, 48);
    tilt(nut, -9, 16, angle, Math.round(tip), -Math.round(1.5 * tip));
    if (t > 11 && t <= 30) {
      const x = -13 + (t - 12);
      const y = Math.round(-1 - (t - 12) * .9);
      stroke(x, y, x + 3, y - 3, 1, "I");
    }
    return canvas;
  };
})();
return almond_16bit;
},
function(){
const cashew_16bit = (() => {
  // カシューナッツ　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", H: "#8c4528", J: "#bd6f35",
    T: "#efad5b", G: "#f5bc5c", I: "#ffdc8d", F: "#fff2c7"
  };

  const kernel = { x: -24, y: -26, rows: [
    "......................KKKKKKKKKKKKKK.............",
    "...................KKKKKKKKKKKKKKKKKKK...........",
    "................KKKKKKKHHHHHHHHHHHHKKKKK.........",
    "..............KKKKKKHHHTTTTTTTTTTTTHHKKKKK.......",
    ".............KKKKHHTTTTTIIIIIIIIIIITTHHKKKKK.....",
    "............KKKHTTTTTIIIIIIIIIIIIIIIITTTHKKKK....",
    "..........KKKKHTTTIIIIIIIFFFFFIIIIIIIIITTTHKKK...",
    ".........KKKKHTTIIIIFFFFFFFFFFFFFFIIIIIIITTHKKK..",
    "........KKKHTTTIIIFWWWFFFFFFFFFFFFFFFIIIIIIHHKK..",
    ".......KKKHTTTIIFWWWWWFFFFFFFFFFFFFFFFIIIIITHKKK.",
    "......KKKHTTTIFFFWWWFFFFFFFIIIIIIFFFFFFIIIIITHKKK",
    ".....KKKHTTTFFFWWWFFFFFFFIIIIIIIIIIITTIITIIITHHKK",
    ".....KKHTTTFFFWWWWFFFFIIIIIIIIIIIIIIIITTITIITTHKK",
    "....KKKHTTFFFWWWWWFFIIIIIIIIIIIIIIIIIIIIIITIIHKKK",
    "....KKHTTIFFWWWWWFIIIITTIIIIIIIITTTIIIIIIIIIIHKK.",
    "...KKKHTIFFWWWWWFIITTTTIIIIITTTTTTTTTIIIIIIIHHKK.",
    "...KKHTIFFWWWWWFIITTTTIIITTTTTTHHTTTTTTTIITTHKKK.",
    "..KKKTTFFFWWWWFFITTTTIIIITTTTHHHHHHHTTTTTTTHHKK..",
    "..KKHTIFFFWWWFFTTTTIIIIITTTHHHKHHHHHHHHHHHHHKKK..",
    ".KKKTTIFFFFFFFTTTTIIIIITTTTHHKKKKHHHHHHHHHHKKK...",
    ".KKHTTFFFFFFFTTTTTIIIIITTTTKKKKKKKKKKHHHHKKKK....",
    ".KKHTTFFFFFFITTTTIIIIIITTTHKKK..KKKKKKKKKKKK.....",
    ".KKHTIFFFFFFTTTTTIIIIIITTTHKK.......KKKKKK.......",
    ".KKHTIFFFFFFTTTTIIIIIIITTTHKK....................",
    ".KKHTFFFFFFFTTTTIIIIIITTTTKKK....................",
    "KKKTIFFFFFFFTTTIIIIIIITTTHKK.....................",
    "KKHTIFFFFFFTTTTIIIIIIITTTHKK.....................",
    "KKHTIFFFFFFTTTTIIIIIIITTTHKKK....................",
    "KKHTTIFFFFFITTTIIIIIIITTTHHKK....................",
    "KKHTTIFFFFFIITTIIIIIIIITTTHKKK...................",
    "KKHTTTFFFFFIITTIIIIIIIITTTHHKK............KKKK...",
    "KKHHTGFFFFFFIIFIIIIIIIIITTTHKKKK.......KKKKKKKK..",
    "KKKHTTGFFFFFIIIFIIIIIIIITTTHHKKKKK.KKKKKKKKHHKKK.",
    ".KKHHTTGFFFFFIIIFIIIIIIIITTTHHHKKKKKKKKKHHTTHHKK.",
    ".KKHHTTGFFFFFIIIIFIIIIIIITTTHHHHHKKKHHHHTTTTTHKKK",
    ".KKKHHTTGFFFFFIIIIFIIIIIIITTTHHHHHHHHTTTTTITTHHKK",
    "..KKHHTTTGFFFFIIITIIIIIIIIITTTTHHTTTTTTTIIITTTHKK",
    "..KKHHHTTTFFFIIIIITIIIIIIIITTTTTTTTTTTIIIITTTTHKK",
    "..KKHHHTTTTFFFIIIIITIIIIIIIIITTTTTIIIIIIIITJJHKKK",
    "..KKKHHHTTTTFFFIIIIITIIIIIIIIIIIIIIIIIIIIIJJJHKK.",
    "...KKHHHHTTTTFFFIIIIIIIIIIIIIIIIIIIIIIIIIJJJHKKK.",
    "...KKKHHHHTTTTFFIIIFFIIIIIIIIIIIIIIGGIIIIJJTHKK..",
    "....KKKHHHHTTTTIIIIIIFFFFIIIIIIIGGGIIIIIJJJHKKK..",
    ".....KKKHHHHTTTTTIIIIIIIIFFFIIIIIIIIIIIJJJTHKK...",
    "......KKKKHHHTTTTTTIIIIIIIIIIIIIIIIITTTJJTHKKK...",
    ".......KKKKHHHHTTTTTTIIIIIIIIIIIITTTTTTTTHKKK....",
    ".........KKKHHHHHTTTTTTIIIIITTTTTTTTTTTHHHKK.....",
    "..........KKKKHHHHHTTTTTTTTTTTTTTTTTTHHHHKKK.....",
    "...........KKKKKHHHHHTTTTTTTTTTTTTTHHHHKKKK......",
    ".............KKKKKHHHHHHHHHHHHHHHHHHKKKKKK.......",
    "...............KKKKKHHHHHHHHHHHHHKKKKKKK.........",
    ".................KKKKKKKKKKKKKKKKKKKK............",
    "...................KKKKKKKKKKKKKKK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 34, 1, 1);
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
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const sway = .088 * Math.sin(t * Math.PI / 26);
    const angle = -.34 + sway;
    tilt(kernel, 0, 0, angle, Math.round(12 * sway));
    const shineAt = pulse(t, 5, 18, 20, 35);
    if (shineAt) {
      const a = 3.19 + 1.1 * shineAt + angle;
      const x = Math.round(17 * Math.cos(a) + 13 * sway);
      const y = Math.round(19 * Math.sin(a));
      shine(x, y, t < 10 ? 1 : 2);
    }
    return canvas;
  };
})();
return cashew_16bit;
},
function(){
const prune_16bit = (() => {
  // プルーン　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211225", D: "#29152b", B: "#633851", W: "#f6c3da",
    f: "#542348", g: "#77385f", h: "#a45384", i: "#dd91b3"
  };

  const plum = { x: -23, y: -26, rows: [
    "................................KKKK............",
    "..............................KKKKKKKK..........",
    "............................KKKKKDDKKKKKK.......",
    "...................KKKKKKKKKKKKDDDfDDKKKKKK.....",
    ".................KKKKKKKKKKKKDDDfffffDDDKKKK....",
    "..............KKKKKKDDDDDDDDDDDDfffffffDDDKKK...",
    "............KKKKKKDDfffffDDDDfDfffggfffffDDKK...",
    "...........KKKKDDDffgggfffffDDDDggfgggfffDDKKK..",
    "...........KKDDDffhhgggggggDDDDDfffgggggffDDKK..",
    "..........KKKDffhiihggggggDDDDDfffffgggggfDDKKK.",
    "..........KKDDffiiihggggggDDDDDfffffgggggffDDKK.",
    ".........KKKDffhiihhgggggDDDDDDffffgggggggfDDKK.",
    ".........KKDDffiiihgggggDDDDDDDffffggggggffDDKK.",
    "........KKKDffiiihhgffffDDDDDDfffffggggggffDDKK.",
    ".......KKKDDffiihhhffffDDDDDDDffhhhhhgggffDDKKK.",
    "......KKKDDffhhhhffgffDDDDDDDffhhihhgggfffDDKK..",
    ".....KKKDDfffhhhfggfffDDDDDgffhiihhggggfffDDKK..",
    "....KKKDDDffhhhfhggffDDDDDggffihhhggggfffffDKKK.",
    "....KKDDDffhhhhhggfffDDDDggffhhhhggffffffffDDKK.",
    "...KKKDDfhhhhhhggfffDDDDDggfhhhfffffffffffffDKKK",
    "...KKDDDhhhhhhgfffffDDDDggfhhgffffffffffDDffDDKK",
    "..KKKDDhhhWWhffffffDDggggggggffffffffggDDfffDDKK",
    "..KKDDDhhWWWffffffgghggggfggfffffffggggDDffDDDKK",
    "..KKDDfhWWWgfffffghhhggggggffffffDggggDDfffDDKKK",
    ".KKKDDhhWWgfffffhihhggggfgffffffggggDDDffffDDKK.",
    ".KKDDfhhgggffffhihhhgggfggffffgggggDDDffffDDDKK.",
    "KKKDDfhggggfffgihhhgggffgffffggghDDDDfffffDDKKK.",
    "KKDDfggggggffDhhhggggffggffffgghiDDDfffffDDDKK..",
    "KKDDfghgggffDghhggggfffggfffDhiiDDffffffDDDKKK..",
    "KKDfgghgggffDhgggggfffgggffDhDDDDfffBffDDDKKK...",
    "KKDfffhffffDDgggggffffggfffhDDDDDfffBfDDDKKK....",
    "KKDfffhffffDDggggffffgggffDDDDDDfffBBfDDKKK.....",
    "KKKfffhfffDDggggDffffgghffDDDDDDfffBfDDDKK......",
    ".KKDffhfffDDgggDDfffgfhffDDDDDDfffBBfDDDKK......",
    ".KKDffffffDDggDDffffffhfgDDDDDDffBBffDDKKK......",
    ".KKDfffffDDggDDDfffffhffgDDDDDDfBBBfDDDKK.......",
    ".KKDfffffDDgDDDDfffffhffgDDDDDDfBBffDDDKK.......",
    ".KKDDffffDDDDDDDffffhffDgDDDDDfffffDDDDKK.......",
    ".KKKDffffDDDDDDfffggffDDgDDDDDfffffDDDKKK.......",
    "..KKDDffggDDDDDffgfffDDDDDDffffBffDDDDKK........",
    "..KKKDffgggDfffffffDDDDffffffBBfDDDDDKKK........",
    "...KKDDffgggffffffDDhffffffBBffDDDDDKKK.........",
    "...KKDDfffgggffffDhhffffffffffDDDDDKKK..........",
    "...KKKDDfffgggfffhffffffffffDDDDDDKKK...........",
    "....KKDDDfffggfffffffffDDDDDDDDDDKKK............",
    "....KKKDDDfffffffffffDDDDDDDDDDDKKK.............",
    ".....KKKDDDDggggggggDDDDDDDDDKKKKK..............",
    "......KKKKDDDDDffDDDDDDDDKKKKKKKK...............",
    ".......KKKKDDDDDDDDDDDDKKKKKKK..................",
    ".........KKKKKKDDDDDDKKKKK......................",
    "..........KKKKKKKKKKKKKK........................",
    "..............KKKKKKKK.........................."
  ] };

  const groove = { x: -10, y: -12, rows: [
    "..............DDD",
    "..............fDD",
    ".............DfDD",
    ".............fDDD",
    ".............fDD.",
    "............DfDD.",
    "............fDDD.",
    "...........DfDD..",
    "..........DfDDD..",
    "........DDfDDD...",
    ".......DffDDD....",
    "......DfDDDD.....",
    ".....DfDDD.......",
    ".....fDDD........",
    "....DfDD.........",
    "....fDDD.........",
    "....fDD..........",
    "...DfDD..........",
    "...fDDD..........",
    "..DfDD...........",
    ".DfDDD...........",
    "DfDDD............",
    "fDDD.............",
    "DDD.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 33, 1, 1);
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const t = frame % 50;
    const squeeze = pulse(t, 5, 15, 22, 32);
    const squash = 1 - .096 * squeeze;
    stretch(plum, 0, 15, 1 + .066 * squeeze, squash);
    if (squeeze > .1) stretch(groove, 0, 15, 1 + squeeze * .34, squash);
    if (squeeze > .48) span(-9, 2, 3, "i");
    return canvas;
  };
})();
return prune_16bit;
},
function(){
const kombu_16bit = (() => {
  // 昆布　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1a2a", V: "#133732", N: "#205442", U: "#387d48",
    L: "#86ac50"
  };

  const kelp = { x: -19, y: -26, rows: [
    "...........KKK..........................",
    "..........KKKKKK.....KKKK...............",
    "....KKK..KKKVKKKKK.KKKKKKKK.....KKK.....",
    "...KKKKKKKKVVVVKKKKKKKVVKKKKK..KKKKK....",
    "...KKVKKKKKVNNVVVKKKVVVVVVKKKKKKKVKKK...",
    "..KKKVVVKKVVNNNNVVNVVVVVNVVVKKKKVVVKK...",
    "..KKVVNNVVVVNUNNNNNVVVNNNNNVVVKVVNVKKK..",
    ".KKKVVNNNNVVVUUUNNNNNNNNNNNNNVVVNNVVKKK.",
    ".KKVVNNUNNNVVVUUUUNNNNNNNUUVNNNVNNNVVKK.",
    "KKKVVNNUUUNVVVVUUUNNNNNUUUUUVNNNNNNVVKKK",
    "KKVVNNULUUUUVVVVUUNNNNNUUUUUUVNNNNNNVVKK",
    "KKVVNNUULUUUVVVVLLNNNNUUULUUUUVVNNNNVKKK",
    "KKKVVNNUULUUVVVVLLNNNNUUULUUVVVVVNNVVKK.",
    ".KKVVNNNUUUUVVVVLLLNNNNULUUNVVVVVVVVKKK.",
    ".KKKVVNNNUUUVVVVVLLNNNNUUUNNNVVVVVVVKK..",
    "..KKKVNNNNUUUVVVVLLNNNNUUUNNNVVVVVVKKK..",
    "...KKVVNNNUUUVVVVLLNNNNUUNNNNVVVNVVKKK..",
    "...KKKVNNUUUUUVVVLLLNNUUUNNNVVVVNVVVKK..",
    "....KKVVNUUUUUVVVVUUNNUUUNNVVVVNNNVVKKK.",
    "...KKKVVUUUUUUVVVVUUNNUUNNVVVVVVNNVVVKK.",
    "...KKVVNUULUUVVVVNUUNNUUUUVVVVVVVNNVVKKK",
    "...KKVVNNUULUVVVVNUUUUUUUUUUVVVVVVNVVVKK",
    "...KKVNNNNULUVVVVNNLUUUUUUUUUVVVVNNNVVKK",
    "..KKKVNNNNNUUVVVVNNLUUUUUUUUVVVNNNNVVKKK",
    "..KKVVVNNNNUUVVVVNNLUUUUUUUVVNNNNNVVKKK.",
    "..KKVVVNNNNNVVVVVNNLNUUUUUUVVNNNNVVKKK..",
    "..KKKVVVNNNNVVVVVVNLUNUUUUVVVNNNVVKKK...",
    "...KKKVVNNUUVVVVVVNLUNUUUUVVNNNVVKKK....",
    "....KKKVVNUUUVVVVVNLUNUUUVVVNNVVKKK.....",
    ".....KKKVNNUUUVVVVNLUNUUUVVVNNVVKK......",
    "......KKVVNUUUVVUVVLUNUUUVVVNNVVKKK.....",
    "......KKKVNUUUUVUVVLUNNVVVVVNNVVVKK.....",
    ".......KKVVNUUUUUVVLUNNVVVVNNNVVVKK.....",
    ".......KKKVNNUUVUVVUUNNVVVVNNNVVVKK.....",
    "........KKVVNNUVVUVUUNNVVVVNNNVVKKK.....",
    "........KKKVNNVVVUVUUUNVVVVNNVVKKK......",
    "........KKKVNNNVVUVNLUNVVVVVVVVKK.......",
    "........KKVNNNNUUUVNLUNVVVVVVVKKK.......",
    ".......KKKVNNNNUUUNNLUNVVVVVVKKK........",
    ".......KKVVNNNUUUUNNLUNVVVVVKKK.........",
    ".......KKKVVNNNUUUNNLUNVVVVVKK..........",
    "........KKKKVNNNUUNNLUNVVVVKKK..........",
    ".........KKKKVNNUUNNUUNVVVVKK...........",
    "...........KKKKNNUNNUUNVVVVKK...........",
    "............KKKKNNNNNUNVVVKKK...........",
    "..............KKNNNNNNNVVVKK............",
    "..............KKKNNNNNVVVVKK............",
    "...............KKVNNNNVVVKKK............",
    "...............KKKVVNNVVVKK.............",
    "................KKVVNNVVKKK.............",
    "................KKKVNNVVKK..............",
    ".................KKVVVVKKK..............",
    ".................KKKKKKKK...............",
    "..................KKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 33, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const phase = t * Math.PI / 32;
    kelp.rows.forEach((row, j) => {
      const y = kelp.y + j;
      const drift = Math.round((25 - y) * .094 * Math.sin(phase + y * .18));
      const scale = 1.43 + .13 * Math.cos(phase + y * .28);
      for (let x = -15; x <= 15; x++) {
        const col = row[Math.round(x * scale) - kelp.x];
        if (col) dot(x + drift, y, col);
      }
    });
    return canvas;
  };
})();
return kombu_16bit;
}
]);
