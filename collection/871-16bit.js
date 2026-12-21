window.pixelBatch("871-16bit",[
function(){
const apple_16bit = (() => {
  // りんご　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#770f2d", E: "#b70a2b",
    R: "#f62e36", P: "#ff7572", H: "#733828", O: "#ca7026",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#59bc2e", L: "#b6eb44"
  };

  const apple = { x: -2, y: 1, rows: [
    "...................KKK............................",
    ".................KKKKKK...........................",
    "................KKKKHKKK..........................",
    "...............KKKHHIHKKK.........................",
    "...............KKHOIOOHKKK........................",
    "...............KKKHOOOOHKKK.......................",
    "................KKKHOOOHHKKK......................",
    ".................KKHOOOOHHKK......................",
    ".................KKKHOOOOHKK......................",
    "..................KKKHOOOHKKK.....................",
    "..............KKKKKKKHOOOHHKK.KKKKK...............",
    "..........KKKKKKKKKKKHOOOHHKKKKKKKKKKKK...........",
    "........KKKKKKKMMMKKKHOOOHHKKKKMMMKKKKKKKK........",
    ".......KKKKMMMEEEEMMKKHOOHHKKMMMEEEMMMKKKKK.......",
    "......KKKMMEEEEERRRREMHOOHHMMMEERRRPEEMMMKKK......",
    ".....KKKMMEEEPPPPPRRRRHOOHHEEEREEPPPPPREMMKKK.....",
    "....KKKMEEEPPPPEEEEEEEHOOHEEEEMMPPPPPPPPRMMKKK....",
    "...KKKMEEPPPPPPPEEMMMEHOOHMMMMMEPRRRRRPPPREMKKK...",
    "..KKKMEEPPPPPPPPPPEMMMMMHHMMMMERRRRRRRRRRREEMKKK..",
    "..KKMMERPPPPPPPPPRRREMMMMMMMEERRRRRRRRRRRRREEMKK..",
    ".KKKMEEPPPPPPPPRRRRRREEMMMEERRRRRRRRRRRRRRRREMKKK.",
    ".KKMMERPPPPPPPRRRRRRRRREERRRRRRRRRRRRRRRRRRREEMKK.",
    ".KKMMEPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK.",
    ".KKMERPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK.",
    "KKKMEPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKKK",
    "KKMERPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMKK",
    "KKMERRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMKK",
    "KKMEERRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMKK",
    "KKMEERRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMKK",
    "KKMEERRRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMMKK",
    "KKKMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMMKK",
    ".KKMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKKK",
    ".KKMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMKK.",
    ".KKMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMMKK.",
    ".KKMEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMMKK.",
    ".KKKMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPREEMMKK.",
    "..KKMEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPEEEMKKK.",
    "..KKKMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPREEMMKK..",
    "...KKMEEERRREERRRRRRRRRRRRRRRRRRRRRRRRPPPEEEMKKK..",
    "...KKMMEEERREEEERRRRRRRRRRRRRRRRRRRRRPPPREEMMKK...",
    "...KKKMEEEERREEEERRRRRRRRRRRRRRRRRRRRPPREEEMMKK...",
    "....KKMMEEERRRREEEERRRRRRRRRRRRRRRRRRRREEEMMKKK...",
    "....KKKMEEEERRRREEEERRRRRRRRRRRRPPPPRREEEEMMKK....",
    ".....KKMMEEEERRRRREERRRRRRRRRRRRPPPPEEEEEMMKKK....",
    ".....KKKMMEEEEERRRRRRRRREEEEEERRRRREEEEEEMMKK.....",
    "......KKKMMEEEEEERRREEEEEEEEEEEEEEEEEEEEMMKKK.....",
    ".......KKKMMEEEEEEEEEEEEEEEEEEEEEEEEEEEMMKKK......",
    "........KKKMMEEEEEEEEEEEEEEEEEEEEEEEEEMMKKK.......",
    ".........KKKMMEEEEEEEEEEMMMEEEEEEEEEEMMKKK........",
    "..........KKKMMMMEEEEEMMKKKMMMEEEEMMMMKKK.........",
    "...........KKKKKMMMMMKKKKKKKKKMMMMMKKKKK..........",
    "............KKKKKKKKKKKKK.KKKKKKKKKKKKK...........",
    "...............KKKKKKK.......KKKKKKK.............."
  ] };

  const leaf = { x: 21, y: -1, rows: [
    "...................KKKK.",
    "............KKKKKKKVVVVK",
    "........KKKKVVVVVUUUUUVK",
    ".......KVVVNUULLLLLLUNK.",
    "......KVVNUUYLLLLLUUNVK.",
    ".....KVVNUYYLLLLUUUNNK..",
    "....KVNUYYLLLLUUVVUNVK..",
    "...KVNULLLLLUUVVVUNNK...",
    "..KVVUULLLUUVVVVUNNVK...",
    "..KVNULLUUVVVVUUNNVK....",
    ".KVVULUUVVVVVUNNNVVK....",
    ".KVNUUVVVVVVNNNNVVK.....",
    ".KVUVVVVVVNNNNNVVK......",
    "KVVVVVVVNNNNNVVKK.......",
    "KVVVVVNNNNNVVKK.........",
    ".KKKKVVVVVVKK...........",
    ".....KKKKKK............."
  ] };

  const shineSkin = { x: 5, y: 19, rows: [
    ".......FFF..",
    "....FFFFWWF.",
    "...FFWWWWWFF",
    "...FWWWWWWF.",
    "..FWWWWWWFF.",
    ".FWWWWWWFF..",
    ".FWWWWFFF...",
    ".FWWFFFF....",
    ".FFFFFF.....",
    ".FFFF.......",
    "............",
    ".WW.........",
    "WWWW........",
    "WWWW........",
    ".WW........."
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
    const sway = Math.sin(t * Math.PI / 30);
    paint(apple);
    tilt(leaf, 23, 13, sway * .13);
    paint(shineSkin, Math.round(sway), Math.round(.65 * Math.sin(t * Math.PI / 15)));
    return canvas;
  };
})();
return apple_16bit;
},
function(){
const banana_16bit = (() => {
  // バナナ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#5c3023", J: "#98431b",
    O: "#b56111", T: "#e48d10", G: "#ffcf25", Y: "#ffeb68",
    I: "#ffdf9e", F: "#fff4b3"
  };

  const fruit = { x: -2, y: -2, rows: [
    "..........................................KKKK..........",
    "........................................KKKKKKKKK.......",
    "......................................KKKKKHHKKKKK......",
    ".....................................KKKKHHJTHHHKK......",
    "....................................KKKHHHTTJJJHKK......",
    "....................................KKHHTTJJJJHHKK......",
    "....................................KKHJJJJJJHHHKK......",
    "....................................KKKHJJJHHHHHKK......",
    ".....................................KKHHHHHHHOHKK......",
    ".....................................KKKHHHHGTOHKK......",
    "......................................KKHOGYGTOHKK......",
    ".....................................KKKOGJYGGOHKKK.....",
    ".....................................KKHOGJYGGOHHKKK....",
    ".....................................KKHOYJYYGTOHHKKK...",
    "....................................KKKOGYYYYGTTOHHKK...",
    "....................................KKHOYYYYYGGTTOHKKK..",
    "...................................KKKOGYYYYYGGGTOHHKKK.",
    "..................................KKKOOYYYYYYGGGGTOHHKK.",
    ".................................KKKHOGYYYYYYGGGGGTOHKK.",
    ".................................KKHOGYYYYYYGGGGGGTOHKKK",
    "................................KKKOOFFFYYYYGGGGGGTOHHKK",
    "...............................KKKOOFFFYYYYGGGGGGGTTOHKK",
    "..............................KKKHOFFFYYYYYGGGGGTGTTOHKK",
    "............................KKKKHFFFFFYYYYGGGGGTGTTTOHKK",
    "...........................KKKKHFFFFFYYYYYGGGGGTGTTOOHKK",
    "..........................KKKHOFFFFFYYYYYGGGGGTGGTOOOKKK",
    "........................KKKKHFFFFFFYYYYYGGGGGTTGGTOOHKK.",
    ".......................KKKKHFFFFFFYYYYYGGGGGTTGGTOOOHKK.",
    ".....................KKKKHOFFFFFFYYYYYGGGGGGTTGGTOOOHKK.",
    "...................KKKKKHFFFFFFYYYYYYGGGGGGTTGGTOOOHKKK.",
    "................KKKKKKHHFFFFFFYYYYYYGGGGGGTTTGTTOOOHKK..",
    ".............KKKKKKKHHYFFFFFFYYYYYYGGGGGTTTTGGTOOOHKKK..",
    "......KKKKKKKKKKKHHHYFFFFFFYYYYYYYGGGGGTTTTGGTOOOOHKK...",
    "....KKKKKKKKKKHHHOYFFFFFFYYYYYYYGGGGGGTTTGGGTOOOOHKKK...",
    "..KKKKKHHHHHHHOYFFFFFFFYYYYYYYGGGGGGTTTTGGGTOOOOHKKK....",
    ".KKKKHHHHHHOFFFFFFFFFYYYYYYYGGGGGGGTTTTGGGTTOOOHHKK.....",
    "KKKHHJJHOYFFFFFFFFFYYYYYYYGGGGGGGTTTTGGGGTTOOOHHKKK.....",
    "KKHJIIJJHYYFFFFFYYYYYYYYGGGGGGTTTTTTGGGTTTOOOHHKKK......",
    "KKHJJJJJHHYFFYYYYYYYYGGGGGTTTTTTTTGGGGTTTOOOHKKKK.......",
    "KKKJJJHHHHYYYYYYYYGGGGTTTTTTTTTTGGGGGTTTTOOHKKKK........",
    ".KKHHHHHHHTTTTTTTTTTTTTTTTTTTGGGGGGTTTTOOOHKKK..........",
    ".KKHHHHHHTGGTTTTTTTTTTTTTTGGGGGGTTTTTOOOHKKKK...........",
    ".KKKHHHHHOTTTTGGGGGGGGGGGGGGGTTTTTTOOOHKKKKK............",
    "..KKKKHHHHOOOTTTTTTTGGGGGGTTTTTTTOOOHKKKKK..............",
    "...KKKKKKKHHHHOOOTTTTTTTTTOOOOOOOOHKKKKK................",
    ".....KKKKKKKKKHHHHOOOOOOOOOHHHHHHKKKKK..................",
    ".........KKKKKKKKKKHHHHHHHHKKKKKKKKK....................",
    ".............KKKKKKKKKKKKKKKKKKKKK......................",
    "..................KKKKKKKKKK............................"
  ] };

  const gloss = { x: 19, y: 19, rows: [
    "................FF",
    "...............FFF",
    "..............FFF.",
    ".............FFF..",
    "............FFF...",
    "...........FFF....",
    ".........WWFF.....",
    "........WWWW......",
    ".......WWW........",
    ".....WWWW.........",
    "....WWWW..........",
    "....WW............",
    "..................",
    "YYYY.............."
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
    const s = Math.sin(t * Math.PI / 30);
    tilt(fruit, 25, 26, .052 * s);
    paint(gloss, Math.round(s * 2), -Math.round(s * 1.5));
    return canvas;
  };
})();
return banana_16bit;
},
function(){
const mandarin_16bit = (() => {
  // みかん　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", J: "#8e391d", O: "#c94f0f", T: "#ff9211",
    G: "#ffb61f", Y: "#ffdb61", F: "#fff1ad", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", o: "#ef650a"
  };

  const rind = { x: -2, y: 2, rows: [
    "...................KKKKKKK.....KKKKKKK..................",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKK................",
    "............KKKKKKKKJJJJJKKKKKKKJJJJJKKKKK..............",
    "...........KKKKKJJJJOOOOOJJJJJJJJJJOOJJKKKKK............",
    "..........KKKJJOOOooTTTooooJJJJOOOTTTOOJJKKKKK..........",
    "........KKKKJOOOooTTGGGGTToooOTTTTTGGTTOOJJKKKK.........",
    ".......KKKKJOOoTTGGGGGGGGGGGGTTTTGGGGGGTooOJJKKK........",
    "......KKKJJOoTTGGYYYYYYYYGGGGGGGGGGGGGGGGTooOJKKK.......",
    ".....KKKJOooTTGGYYYYYYYYGGGGGGGGGGGGGGGGGGGToOJKKK......",
    "....KKKJOooTTGGYYYYYYYYYGGGGGGGGGGGGGGGGGGGGToOJKKK.....",
    "....KKJOOoTGGYYYFFYYYYYGGGGGGGGGGGGGGGGGGGGGTToOJKKK....",
    "...KKKJOoTGGYFFFFFYYYGGGGGGGGGGGGGGGGGGGGGGGTToOJJKKK...",
    "..KKKJOoTGGYFFFFFFYGGGGGGGGGGGGGGGGGGGGGGGGGGTToOJJKK...",
    "..KKJOoTGGGYFFFFFFGGGGGGGGGGGGGGGGGGGGGGGGGGGTTooOJKKK..",
    ".KKKJOoTGGGFFFFFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTooOJKK..",
    ".KKJOooTGGYFFFFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTooOJKKK.",
    ".KKJOoTGGGFFFFFGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTToOOJKK.",
    ".KKJOoTGGGYYFFGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTToOOJKK.",
    ".KKJOoTGGGYYYYGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTToOOJKKK",
    "KKKJooTGGYYYYGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTooOJJKK",
    "KKJOoTGGGYYYYGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTooOOJKK",
    "KKJOoTGGGYYYGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTToooOOJKK",
    "KKJOoTGGGYYYGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTToooOOJKK",
    "KKJOoTTGGYYYGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTToooOOJKK",
    "KKJOooTGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTToooOOJKK",
    "KKJJOoTTGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTToooOOJKKK",
    "KKKJOoTTGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTooooOOJKK.",
    ".KKJOoTTTGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTToooooOOJKK.",
    ".KKJOooTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTooToOOOJKK.",
    ".KKJJOooTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTooTooOOJJKK.",
    ".KKKJOoooTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToooTooOOJKKK.",
    "..KKJJOoooTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToooTooOOJJKK..",
    "..KKKJJOooooTTTTTTTTTTTTTTTTTTTTTTTTTTTTooooToooOJJKKK..",
    "...KKJJJOoooooTTTTTTTTTTTTTTTTTTTTTTTooooooooooOJJKKK...",
    "...KKKJJOoooooooTTTTTTTTTTTTTTTTToooooooGGGooOOOJJKK....",
    "....KKKJJOoooooooooooooTTTTTTTooooooooGGGGGoOOOJJKKK....",
    ".....KKKJJOOooooooooooooooooooooooooGGGGGooOOOJJKKK.....",
    "......KKKJJOOOooooooooooooooooooooooGGGooOOOOJKKKK......",
    ".......KKKKJJOOOoooooooooooooooooooooooOOOOJJKKKK.......",
    "........KKKKJJJOOOoooooooooooooooooOOOOOOJJJKKK.........",
    "..........KKKKJJJOOOOOOOoooooooOOOOOOOOJJJKKKK..........",
    "...........KKKKKKJJOOOOOOOOOOOOOOOOOOJJJKKKKK...........",
    ".............KKKKKKKJJJJJJJJJJJJJJJJKKKKKKK.............",
    "................KKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "...................KKKKKKKKKKKKKKKKKK..................."
  ] };

  const pores = { x: 13, y: 21, rows: [
    ".........................oo",
    ".........................GG",
    "......oo...................",
    "......YY...................",
    "...........................",
    "...........................",
    "...........................",
    "........................oo.",
    "..........oo............oo.",
    "OO........GG............YY.",
    "OO.........................",
    "YY.................oo......",
    ".....ooo...........oo......",
    ".....ooo...........GG......",
    ".....GGG...................",
    ".............OO............",
    ".............OO............",
    ".............TT............"
  ] };

  const calyx = { x: 16, y: -1, rows: [
    ".........KKKKK........",
    "........KVVVVVK.......",
    "........KVLUNVK.......",
    "........KVLUNVK.......",
    ".......KVVLUNVK.......",
    ".....KKKVNUUNVKKKKKKK.",
    ".KKKKVVVVNUUNVVVNNNVVK",
    "KVNNNLLLLNUUNNNNNVVVK.",
    ".KKVVNNNNNUUNNVVVVKK..",
    "...KKVVNNNNNNNVVKK....",
    "....KVNNNVVNNNVVK.....",
    "....KNNVVKKKVNNVK.....",
    "...KVVKKK...KKKVVK....",
    "....KK.........KK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 15, 1, 1);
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
    const t = frame % 72;
    const wave = Math.sin(t * Math.PI / 36);
    const dx = Math.round(2 * wave);
    paint(rind, dx);
    bend(pores, (j, y) => dx + .12 * wave * (23 - y));
    paint(calyx, dx + Math.round(wave * 2), -1);
    return canvas;
  };
})();
return mandarin_16bit;
},
function(){
const strawberry_16bit = (() => {
  // いちご　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#941137", E: "#c92240",
    R: "#fb3447", P: "#ff7782", G: "#ffa52d", Y: "#ffdc65",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55"
  };

  const berry = { x: -2, y: 7, rows: [
    "...................KKKKKKKKKKK...................",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "..........KKKKKKKKKKMMMMMMMMMKKKKKKKKKKK.........",
    "........KKKKKKMMMMMMMMMEEEEEEEEEEMMMMKKKK........",
    ".......KKKKMMEEEEEEEEEEEEERRRRRRRRRMMMMKKK.......",
    "......KKKMMEEEERRRRRRRRRRRRRRRRRRRRRREMMKKKK.....",
    "....KKKKMMEERRRRRRRRRRRRRRRRRRRRRRRRRREEMKKKK....",
    "...KKKKMERRRRRRRPPPPRRRRRRRRRRRRRRRRRRREEEMKKK...",
    "..KKKMERRRRPPPPPPPPPPRRRRRRRRRRRRRRRRRRRREEMKK...",
    "..KKMEERRRPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRREMKKK..",
    ".KKKMERRRPPPPPPPPPPPPPPPRRRRRRRRYRRRRRRRRREEMKK..",
    ".KKMEERRPPPPPPPPPPPPPRRRRRRRRRRYYYRRRRRRRRREMKKK.",
    ".KKMEERPPPPPPPPPPRRRRRRRYRRRRRRYYYRRREEERRREEMKK.",
    ".KKMERPPPPPPPPPPRRRRRRRYYYRRRRMYGYMRREEEYEEREMKKK",
    "KKKMERPPPPPPPPRRRRRRRRRYYYRRRRRMGMRRREEYYYEREEMKK",
    "KKMERRPPPPPPPRRRYRRRRRMYGYMRRRRPPRRRRREYYYEREEMKK",
    "KKMERRPPPPPPPRRYYYRRRRRMGMRRRRRRRRRRRRMYGYMREEMKK",
    "KKMERRPPPPPPRRRYYYRRRRRPPRRRRRRRRRRRRREMGMREEMMKK",
    "KKKMERPPPYPPRRMYGYMRRRRRRRRRRRRYRRRRRREPPEREEMKKK",
    ".KKMERPPYYYRRRRMGMRRRRRRRRRRRRYYYRRRRRREEEREEMKK.",
    ".KKMEERPYYYRRRRPPRRRRRRYRRRRRRYYYRRRRRREERREEMKK.",
    ".KKMMERMYGYMRRRRRRRRRRYYYRRRRMYGYMRRRRRRERREMMKK.",
    ".KKKMEERMGMRRRRRRRRRRRYYYRRRRRMGMRRRRYRRRREEMKKK.",
    "..KKMMERPPRRRRRYRRRRRMYGYMRRRRPPRRRRYYYRRREEMKK..",
    "..KKMMEERRRRRRYYYRRRRRMGMRRRRRRRRRRRYYYRRREMMKK..",
    "..KKKMEERRRRRRYYYRRRRRPPRRRRRRRRRRRMYGYMREEMKKK..",
    "...KKMMEERRRRMYGYMRRRRRRRRRRRRRRRRRRMGMRREMMKK...",
    "...KKKMEERRRRRMGMRRRRRRRRRRRYRRRRRRRPPRREEMKKK...",
    "....KKMMEERRRRPPRRRRRRRRRRRYYYRRRRRRRRRREMMKK....",
    "....KKKMEEERRRRRRRRRYRRRRRRYYYRRRRYRRRREEMKKK....",
    ".....KKKMEEERRRRRRRYYYRRRRMYGYMRRYYYRREEMMKK.....",
    "......KKMMEERRRRRRRYYYRRRRRMGMRRRYYYRREEMKKK.....",
    "......KKKMMEERRRRRMYGYMRRRRPPRRRMYGYMEEMMKK......",
    ".......KKKMEEERRRRRMGMRRRRRRRRRRRMGMEEMMKKK......",
    "........KKKMEEPPRRRPPRRRRYRRRRRRRPPEEMMKKK.......",
    ".........KKMMEEPPPRRRRRRYYYRRRRRRREEMMKKK........",
    ".........KKKMMEEPPPPPRRRYYYRRRRRREEMMKKK.........",
    "..........KKKMEEEPPPPPPMYGYMRRREEEMMKKK..........",
    "...........KKMMEEEPPPPPPMGMRRREEEMMKKK...........",
    "...........KKKMMEEEPPPPPPPRRREEEMMKKK............",
    "............KKKMMEEEEPPPRRRREEEMMKKK.............",
    ".............KKKKMEEEERRREEEEEMMKKK..............",
    "..............KKKKMMEEEEEEEEMMKKKK...............",
    "................KKKMMEEEEEEMMKKKK................",
    ".................KKKKMMMMMMKKKK..................",
    "..................KKKKKKKKKKKK...................",
    "....................KKKKKKKK....................."
  ] };

  const green = { x: 1, y: -1, rows: [
    "..........................KK................",
    ".......................KKKVVK...............",
    "...........KKKK.......KVVVNVK...............",
    "..........KVVVVKKKKK..KVNNNVK...............",
    "...........KVNNVVVVVK.KVNNNVK...KKKK........",
    "............KVNNNNVVVKKVNNNK..KKVVVVKKKK....",
    ".............KVNNNNNVVVVNNNKKKVVVNNVVVVVK...",
    "........KKKKKKKVUUNNNNVVNNVKVVVNLLUNNNVK....",
    ".......KVVVVVVVVVUUUNNNNNNVVVULLUUNNNKK.....",
    "......KVVNNUUUNNNNUUUUNNNUUULLUUNNNVK.......",
    ".....KVVNUUUULLLLUNUUUUUUUUUUUUNNVVK........",
    "....KVVNULLLLLLLLUUUUUUUUUUUUUNVVVKK........",
    "...KVNUUULLLLLUUUUUULLUUUUUUUUUUUUNVKKK.....",
    "..KVNUUUUUUUNVVVVNUULLUUUVVNNNNUUUUUUNNKK...",
    ".KVNNNNVVVVVKKKKVNNULLLUNVKVVNNNNNNNNNNNNKK.",
    "KVVVVKKKKKKK....KVNUULLUVK.KKVVNNNNNNVVVVVVK",
    ".KKKK............KVNULLNVK...KKKVVVVVVKKKKK.",
    "..................KVNUNVVK......KKKKKK......",
    "...................KNNNVK...................",
    "...................KVNVVK...................",
    "....................KVVK....................",
    ".....................KVK....................",
    "......................K....................."
  ] };

  const glint = { x: 5, y: 16, rows: [
    ".....WWWWW...",
    "....WWWWWW.FF",
    "..WWWWWWW..FF",
    ".WWWWWWWW....",
    "WWWWWWWW.....",
    "WWWWWWW......",
    "WWWWW........",
    "WWWW........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 11, 1, 1);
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
    const t = frame % 54;
    const lift = pulse(t, 8, 13, 15, 25);
    paint(berry);
    stretch(green, 23, 12, 1 - .1 * lift, 1 + .155 * lift, 0, -Math.round(lift));
    paint(glint, Math.round(Math.sin(t * Math.PI / 27)), -Math.round(lift));
    return canvas;
  };
})();
return strawberry_16bit;
},
function(){
const grapes_16bit = (() => {
  // ぶどう　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", Y: "#d8fc56", V: "#154336",
    N: "#237942", L: "#a0d335", f: "#431960", g: "#6525a8",
    h: "#9346d9", i: "#c78bff"
  };

  const stem = { x: 5, y: -1, rows: [
    "..........................KKKKKK.",
    "......................KKKKVVVVVVK",
    ".KK...............KKKKVVVLLLLNNVK",
    "KVVKKKKKK....KKKKKVLLLLLLLLLLNNVK",
    "KVNLLYYYYKKKKLLLLLLLLLLLLLNNNNNVK",
    "KVNLLLLLLLLLLLLLLLLLNNNNNNNNNVVVK",
    "KVNNNNLLLLLLLLNLNNNNNNNNNVVVVVKK.",
    "KVVVNNNNNNNNNNNLNNNNNVVVVVKKKK...",
    ".KKVVVVNNNNNVVVLNNNVVVKKKK.......",
    "...KKKKVVVVVKKVLNNNVKK...........",
    ".......KKKKK.KVLNNVVK............",
    ".............KVLNNVK.............",
    ".............KVNNNVK.............",
    ".............KVNNNVK.............",
    ".............KVNNVVK.............",
    ".............KVNNVK..............",
    ".............KVVVVK..............",
    "..............KKKK..............."
  ] };

  const bottom = { x: 13, y: 37, rows: [
    "......KKKK.......",
    "....KKhhhgKKK....",
    "...KhhhhhhhgfK...",
    "..KhhhhhhhhhgfK..",
    ".KhhhiiihhhhggfK.",
    ".KhhhiiihhhhhgfK.",
    ".KhhhhhhhhhhhggK.",
    "KfhhhhhhhhhhhggfK",
    "KfghhhhhhhhhgggfK",
    "KffhhhhhhhhhggffK",
    ".KfghhhhhhhgggfK.",
    ".KffgghhhgghhffK.",
    ".KfffgggggggfffK.",
    "..KffffgggffffK..",
    "...KfffffffffK...",
    "....KKKfffKKK....",
    ".......KKK......."
  ] };

  const lowFar = { x: 18, y: 28, rows: [
    ".......KKKK........",
    ".....KKhhhgKKK.....",
    "....KhhhhhhhggK....",
    "...KhhhhhhhhhggK...",
    "..KhhhhhhhhhhhggK..",
    ".KfhhhiiihhhhhggfK.",
    ".KhhhhiiihhhhhhgfK.",
    ".KhhhhhhhhhhhhhggK.",
    "KfhhhhhhhhhhhhhggfK",
    "KfghhhhhhhhhhhgggfK",
    "KffhhhhhhhhhhhggffK",
    ".KfghhhhhhhhhgggfK.",
    ".KfgghhhhhhhhhggfK.",
    ".KffggghhhgggggffK.",
    "..KffgggggggggffK..",
    "...KffffgggffffK...",
    "....KfffffffffK....",
    ".....KKKfffKKK.....",
    "........KKK........"
  ] };

  const lowNear = { x: 6, y: 28, rows: [
    ".......KKKK........",
    ".....KKhhhgKKK.....",
    "....KhhhhhhhggK....",
    "...KhhiiihhhhggK...",
    "..KhiiiiiiihhhggK..",
    ".KfiiiWWWiiihhggfK.",
    ".KhiiiWWWiiihhhgfK.",
    ".KhiiiiiiiiihhhggK.",
    "KfhhiiiiiiihhhhggfK",
    "KfghhhiiihhhhhgggfK",
    "KffhhhhhhhhhhhggffK",
    ".KfghhhhhhhhhgggfK.",
    ".KfgghhhhhhhhhggfK.",
    ".KffggghhhgggggffK.",
    "..KffgggggggggffK..",
    "...KffffgggffffK...",
    "....KfffffffffK....",
    ".....KKKfffKKK.....",
    "........KKK........"
  ] };

  const midLeft = { x: 0, y: 18, rows: [
    ".......KKKK........",
    ".....KKhhhgKKK.....",
    "....KhhhhhhhggK....",
    "...KhhhhhhhhhggK...",
    "..KhhhhhhhhhhhggK..",
    ".KfhhhiiihhhhhggfK.",
    ".KhhhhiiihhhhhhgfK.",
    ".KhhhhhhhhhhhhhggK.",
    "KfhhhhhhhhhhhhhggfK",
    "KfghhhhhhhhhhhgggfK",
    "KffhhhhhhhhhhhggffK",
    ".KfghhhhhhhhhgggfK.",
    ".KfgghhhhhhhhhggfK.",
    ".KffggghhhgggggffK.",
    "..KffgggggggggffK..",
    "...KffffgggffffK...",
    "....KfffffffffK....",
    ".....KKKfffKKK.....",
    "........KKK........"
  ] };

  const midRight = { x: 24, y: 18, rows: [
    ".......KKKK........",
    ".....KKhhhgKKK.....",
    "....KhhhhhhhggK....",
    "...KhhiiihhhhggK...",
    "..KhiiiiiiihhhggK..",
    ".KfiiiWWWiiihhggfK.",
    ".KhiiiWWWiiihhhgfK.",
    ".KhiiiiiiiiihhhggK.",
    "KfhhiiiiiiihhhhggfK",
    "KfghhhiiihhhhhgggfK",
    "KffhhhhhhhhhhhggffK",
    ".KfghhhhhhhhhgggfK.",
    ".KfgghhhhhhhhhggfK.",
    ".KffggghhhgggggffK.",
    "..KffgggggggggffK..",
    "...KffffgggffffK...",
    "....KfffffffffK....",
    ".....KKKfffKKK.....",
    "........KKK........"
  ] };

  const midFront = { x: 12, y: 19, rows: [
    "........KKKKK........",
    ".....KKKhhhgfKK......",
    "....KhhhhhhhhhgKK....",
    "...KhhhhhhhhhhhgfK...",
    "..KhhhhiiihhhhhhgfK..",
    "..KhhiiiiiiihhhhggK..",
    ".KfhiiiWWWiiihhhggfK.",
    ".KhhiiiWWWiiihhhhgfK.",
    "KfhhiiiiiiiiihhhhggfK",
    "KfhhhiiiiiiihhhhhggfK",
    "KfghhhhiiihhhhhhgggfK",
    "KffhhhhhhhhhhhhhggffK",
    "KffhhhhhhhhhhhhhggffK",
    ".KfghhhhhhhhhhhgggfK.",
    ".KffghhhhhhhhhgggffK.",
    "..KffggghhhgggggffK..",
    "..KfffgggggggggfffK..",
    "...KfffffgggfffffK...",
    "....KKfffffffffKK....",
    "......KKfffffKK......",
    "........KKKKK........"
  ] };

  const topBack = { x: 11, y: 8, rows: [
    ".......KKKK........",
    ".....KKhhhgKKK.....",
    "....KhhhhhhhggK....",
    "...KhhhhhhhhhggK...",
    "..KhhhhhhhhhhhggK..",
    ".KfhhhiiihhhhhggfK.",
    ".KhhhhiiihhhhhhgfK.",
    ".KhhhhhhhhhhhhhggK.",
    "KfhhhhhhhhhhhhhggfK",
    "KfghhhhhhhhhhhgggfK",
    "KffhhhhhhhhhhhggffK",
    ".KfghhhhhhhhhgggfK.",
    ".KfgghhhhhhhhhggfK.",
    ".KffggghhhgggggffK.",
    "..KffgggggggggffK..",
    "...KffffgggffffK...",
    "....KfffffffffK....",
    ".....KKKfffKKK.....",
    "........KKK........"
  ] };

  const topRight = { x: 25, y: 7, rows: [
    ".......KKKK........",
    ".....KKhhhgKKK.....",
    "....KhhhhhhhggK....",
    "...KhhiiihhhhggK...",
    "..KhiiiiiiihhhggK..",
    ".KfiiiWWWiiihhggfK.",
    ".KhiiiWWWiiihhhgfK.",
    ".KhiiiiiiiiihhhggK.",
    "KfhhiiiiiiihhhhggfK",
    "KfghhhiiihhhhhgggfK",
    "KffhhhhhhhhhhhggffK",
    ".KfghhhhhhhhhgggfK.",
    ".KfgghhhhhhhhhggfK.",
    ".KffggghhhgggggffK.",
    "..KffgggggggggffK..",
    "...KffffgggffffK...",
    "....KfffffffffK....",
    ".....KKKfffKKK.....",
    "........KKK........"
  ] };

  const topLeft = { x: -1, y: 7, rows: [
    ".......KKKK........",
    ".....KKhhhgKKK.....",
    "....KhhhhhhhggK....",
    "...KhhiiihhhhggK...",
    "..KhiiiiiiihhhggK..",
    ".KfiiiWWWiiihhggfK.",
    ".KhiiiWWWiiihhhgfK.",
    ".KhiiiiiiiiihhhggK.",
    "KfhhiiiiiiihhhhggfK",
    "KfghhhiiihhhhhgggfK",
    "KffhhhhhhhhhhhggffK",
    ".KfghhhhhhhhhgggfK.",
    ".KfgghhhhhhhhhggfK.",
    ".KffggghhhgggggffK.",
    "..KffgggggggggffK..",
    "...KffffgggffffK...",
    "....KfffffffffK....",
    ".....KKKfffKKK.....",
    "........KKK........"
  ] };

  const topFront = { x: 11, y: 8, rows: [
    "........KKKKK........",
    ".....KKKhhhgfKK......",
    "....KhhhhhhhhhgKK....",
    "...KhhhhhhhhhhhgfK...",
    "..KhhhhiiihhhhhhgfK..",
    "..KhhiiiiiiihhhhggK..",
    ".KfhiiiWWWiiihhhggfK.",
    ".KhhiiiWWWiiihhhhgfK.",
    "KfhhiiiiiiiiihhhhggfK",
    "KfhhhiiiiiiihhhhhggfK",
    "KfghhhhiiihhhhhhgggfK",
    "KffhhhhhhhhhhhhhggffK",
    "KffhhhhhhhhhhhhhggffK",
    ".KfghhhhhhhhhhhgggfK.",
    ".KffghhhhhhhhhgggffK.",
    "..KffggghhhgggggffK..",
    "..KfffgggggggggfffK..",
    "...KfffffgggfffffK...",
    "....KKfffffffffKK....",
    "......KKfffffKK......",
    "........KKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 8, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const wave = t * Math.PI / 30;
    const sway = (i) => Math.round((.8 + .59 * i) * Math.sin(wave - i * .67));
    paint(stem);
    paint(bottom, sway(3));
    paint(lowFar, sway(2));
    paint(lowNear, sway(2), Math.round(.6 * Math.sin(wave)));
    paint(midLeft, sway(1));
    paint(midRight, sway(1));
    paint(midFront, sway(1), Math.round(.6 * Math.cos(wave)));
    paint(topBack);
    paint(topRight, sway(0));
    paint(topLeft, sway(0));
    paint(topFront, sway(0));
    return canvas;
  };
})();
return grapes_16bit;
},
function(){
const carrot_16bit = (() => {
  // にんじん　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#8c3117", J: "#c94b15", O: "#d95d10",
    T: "#ff901f", G: "#ffb932", Y: "#ffe986", V: "#154336",
    N: "#237942", U: "#62bf29", L: "#b1e947", o: "#f66a13"
  };

  const carrot = { x: 11, y: 12, rows: [
    "...........KKKKKKKKK.......................",
    ".........KKKKKKKKKKKK......................",
    ".......KKKKKHHHHHHHKKK.....................",
    ".....KKKKKHHHoooJHHHKKKK...................",
    "....KKKKHJJoooTTTTooJKKKK..................",
    "...KKKHJJoTTGGGGGGGooJHKKK.................",
    "...KKHHooTTGYYYYYYYGooJHKKK................",
    "..KKKHJoTGGGYYYYYYYYGooJHKKK...............",
    "..KKHHooGGGGGGGGGGYYYGoJHHKK...............",
    ".KKKHJoTTGGGGGGGGGGYYGGoJHKKK..............",
    ".KKHHoTTTTTGGGGGGGGYYYGGoJHKK..............",
    "KKKHJTTTTTTTTGGGGGGGYYGGoJHKKK.............",
    "KKHHooTTTTTTTTTGGGGGGGGGGoJHKK.............",
    "KKHJooTTTTTTTTTTTGGGGGGGGoOOKKK............",
    "KKHJJooTTTTTTTTTTTTGGGGGOOOOHKK............",
    "KKKHJoooTTTJJTTTTTTTTGOOOOGJHKKK...........",
    ".KKHJJooTJJJJTTTTTTTOOOOGGGoJHKK...........",
    ".KKHJJooJJJGTTTTTTTOOOGGTGGoJHKKK..........",
    ".KKHJJJJJJGooTTTTTTOOGTTTTTGoJHKK..........",
    ".KKKHJJJGGoooooooTTTTTTTTTTToJHKKK.........",
    "..KKHJJGooooooooooTTTTTTTTTTTJJHKK.........",
    "..KKHHJJoooooooooooTTTTTTTTTToJHKK.........",
    "..KKKHHJJoooooooooooTTTTTTTTToJHKKK........",
    "...KKKHHJJoooooooooooTTTTTTTTToJHKK........",
    "....KKKHHHJJooooooooJJTTTTTTTToOOKK........",
    ".....KKKKHHJJooooooJJToTTTTTTTOOOKKK.......",
    "......KKKKHHJJooooJJToooTTTTOOOOJHKK.......",
    "........KKKHHJJJoJJToooooTTOOOOooHKKK......",
    ".........KKKHHHJJJTooooooooOOTTToJHKK......",
    "..........KKKKHHJJJJooooooooTTTTooHKKK.....",
    "...........KKKKKHHJJJJoooooooTTTToJHKK.....",
    ".............KKKKKHHJJJJooooooTGTooHKKK....",
    "...............KKKKKHJJJJJooooJTGToJHKKK...",
    ".................KKKKHHJJJJJoJooTGToHHKK...",
    "...................KKKKHHJJJJJooooTToHKKK..",
    "....................KKKKKHJJJJJJoooToJHKKK.",
    "......................KKKKHHJJJJJJooToHHKK.",
    "........................KKKKHHJJJJJJooJHKKK",
    ".........................KKKKKHHJJJJJJoHHKK",
    "...........................KKKKKHHHHJJJJHKK",
    ".............................KKKKKKKHHHHKKK",
    "...............................KKKKKKKKKKK.",
    "...................................KKKKKK.."
  ] };

  const greens = { x: -1, y: -1, rows: [
    "............KK........K.....",
    "...........KVVKK.....KVK....",
    "...........KNVVVKK...KVVK...",
    "..........KVNUNVVVK.KVVNVK..",
    "..........KVLLUUNVK.KVVLNVK.",
    ".........KVNLLLUUVVKVVNLNVVK",
    ".........KVNULLUUVVKVVLUNNVK",
    "..........KVNLLLUNVVVULUNNVK",
    "..KKKKKKKKKVNULLUUVVULUUNNVK",
    ".KVVVVVVVVKKVNLLUUVUUUUUNVK.",
    "..KVNNNNNNVKVNUUUUUUUUUUNVK.",
    "...KVLLUUNNNVVNUUUUUUUUNNVK.",
    "....KKVLLLUUNVNUUUUUUUNNVK..",
    "...KKKVVNULLUNVNUUUUUNNVVK..",
    ".KKVVVVNNUUUUNNNUUUNNNVVK...",
    "KVVNNNUUUUUUUUNNNUNNNVVK....",
    ".KVVNNNNNNUUUUNNNNNVVVK.....",
    "..KVVNNNNNNNNNNNNNNNKK......",
    "...KKVNNNVVNNNNNNNNNNKK.....",
    ".....KVVVKKVVNNNNNNNNNVK....",
    "......KKK..KKVVNNNNNNVK.....",
    ".............KKVVNNVVK......",
    "...............KKVVKK.......",
    ".................KK........."
  ] };

  const tuft = { x: 2, y: 17, rows: [
    "....KKKKKK.....",
    "...KVVVVVVKK...",
    "..KVVUUUUVVVKK.",
    ".KVULLLLUUUUUVK",
    "KVUUUUUUUUUVKK.",
    ".KKVUUUUVVKK...",
    "...KKVVVKK.....",
    ".....KKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    const t = frame % 56;
    const sway = Math.sin(t * Math.PI / 28);
    tilt(carrot, 32, 34, .047 * sway);
    const x = Math.round(sway * .9);
    const y = Math.round(-sway * .8);
    bend(greens, (j, v) => x + (18 - v) * Math.sin(t * Math.PI / 14 - .5) * .127, y);
    tilt(tuft, 15, 20, .13 * sway, x, y);
    return canvas;
  };
})();
return carrot_16bit;
},
function(){
const potato_16bit = (() => {
  // じゃがいも　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#734022", J: "#9a582c", O: "#c68948",
    T: "#e3aa62", I: "#f6cb84", F: "#ffe0ab"
  };

  const tuber = { x: -2, y: -2, rows: [
    "...............................KKKKKK...................",
    "...........................KKKKKKKKKKKKKK...............",
    "........................KKKKKKKKHHHHKKKKKKKK............",
    ".......................KKKKKHHHHJOOOJHHHKKKKK...........",
    "......................KKKHHHJOOOOTTTOOJJJHHKKK..........",
    ".....................KKKHJOOOTTTTIIITTOOOJJHKKKK........",
    "....................KKKHJOOTTTTIIIIIIITTTOOJHKKKK.......",
    "...................KKKHJOOTTIIIIFFIIIIIITTTOJHHKKK......",
    ".................KKKKHHJOTIIIIFFFFIIIIIIITTTOJJHKKK.....",
    ".............KKKKKKKHHJOTIIIFFFFFIIJJJIIIITTOOJJHKK.....",
    "...........KKKKKKKHHHJOTIIFFFFFIIIJJJJJIIITTTOJJHKKK....",
    "..........KKKKHHHHJJOOIIIIFFFIIIIOOJJJOOIIITTTOJJHKK....",
    ".........KKKHHJJOOOOTIIIIIIIIIIIIIOOOOOIIIIITTOOJHKKK...",
    ".......KKKKHJJOOOTTIIIIIIIIIIIIIIIIIIIITTTTTTTTOJJHKK...",
    "......KKKKHJOOOTIIIIIIIIIIIIIIIIIITTTTTTTTTTTTTOOJHKK...",
    ".....KKKHHJOTIIFFFFFFIIIIIIIIIIIITTTTTTTTTTTTTTOOJHKKK..",
    "....KKKHJOTIIIFFFFFFIIIIIOOIIIIITTTTTTTTTTTTTTTOOJJHKK..",
    "....KKHJOTTIIFFFFFFIIIIITOOTTTTTTTTTTTTTTTTTTTTOOJJHKKK.",
    "...KKKHJOTIIFFFFFFIIIIIITTTTTTTTTTTTTOTTTTTTTTOOOOJHHKK.",
    "...KKHJOTTIIIIIIIIIIIIITTTTTTTTTTTTTOOOOTTTTTTOOOOJJHKKK",
    "..KKKHJOTIIIIIIIIIIIIITTTTTTTTTTTTTOOOOOOOTTTTOOOOJJHHKK",
    "..KKHJOTTIIIIIIIIIIIIITTTTTOOTTTTOOOHHHHOOOTTTOOOOJJJHKK",
    ".KKKHJOTIIIIITTTTIJJJTTTTTTTTTTTOOOOHHHHOOOTTTTOOOJJJHKK",
    ".KKHJOTTIIITTTTTTJJJJJTTTTTTTTTOOOOOOTTTTOOTTTTOOOOJJHKK",
    "KKKHJOTIITTTTTTTOOJJJOOTTTTTTTTTTOOOTTTTTTTTTTTTOOOJJHKK",
    "KKHJOTTTTTTTTTTTTOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTOOOJJHKK",
    "KKHJOTTTTTTTTTTTTIIIITTTTTTTTTTTTTTTTTTTTTTTTTTOOOOJHKKK",
    "KKHJOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOJJHKK.",
    "KKHHJOTTOTTTTTTTTTTTTTTTTTTTTTTTTTIITTTTTTTTTOOOOOJJHKK.",
    "KKKHJOOTTOOTTTTTTTTTTTTTTTTTTTTTIIIIIIITTTTOHHOOOJJJHKK.",
    ".KKHJJOTTOOOJJTTTTOOOOTTTTTTTTIIIIIIIITTTTOOHHOOJJJHKKK.",
    ".KKHJJOOTTOOJJJJOOOOOOOOTTTTTTTTTIIITTTOOOOOOTTTJJHKKK..",
    ".KKHHJJOTTTOOJJJOOOOOOOTTOTTTTTTTTTOOOOOOOOOOOOJJJHKK...",
    ".KKKHJJOOTTOTTTTOOOOOOOTTTTTTTTJJTOOOOOOOOOOOJJJJHKKK...",
    "..KKHJJJOOTTOOOOOOOOOOOOTTTTTJJJJOOOOOOJJOOJJJJJHKKK....",
    "..KKKHJJOOOOTTOOOOOOOOTTTTTTTJJJOOOOOOOOOJJJJJHKKKK.....",
    "...KKKHJJOOOOOTTTTOOOTTTTTTTTTTOOOOOOOJJJJHHHKKKKK......",
    "....KKHHJOOOOOOOTTTTTTTTTTTTOOOOOOOOJJJHHHHKKKKK........",
    "....KKKHHJJOOOOOOOOTTTTOOOOOOOOOOOJJJHHHHKKKKK..........",
    ".....KKKHHJJJOOOOOOOOOOOOOOOOOOOJJJHHHHKKKKK............",
    "......KKKKHJJJJJOOOOOOOOJJJJJJJJJHHHHKKKKK..............",
    ".......KKKKKHJJJJJJJJJJJJJJJJJJHHHHKKKKK................",
    ".........KKKKKHHHJJJJJJJJHHHHHHHHKKKKK..................",
    "...........KKKKKKKKHHHHHHHHHKKKKKKKK....................",
    ".............KKKKKKKKKKKKKKKKKKKKK......................",
    "..................KKKKKKKKKKK..........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 17, 1, 1);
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
    const t = frame % 64;
    const roll = pulse(t, 6, 19, 23, 38) - .49 * pulse(t, 30, 39, 41, 53);
    tilt(tuber, 25, 39, .107 * roll, 0, -Math.round(roll));
    return canvas;
  };
})();
return potato_16bit;
},
function(){
const tomato_16bit = (() => {
  // トマト　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#92122a", E: "#c41824",
    R: "#f32a2d", P: "#ff8471", F: "#fff2ce", V: "#0d3928",
    N: "#0f652c", U: "#3a9c31", L: "#adec55", o: "#ff4128"
  };

  const fruit = { x: -2, y: 7, rows: [
    "................KKKKKK...........KKKKKK..................",
    "..............KKKKKKKKKKKK...KKKKKKKKKKKKKK..............",
    "...........KKKKKKMMMMKKKKKKKKKKKKKMMMMKKKKKKKK...........",
    ".........KKKKKKMMEEEEMMMMKKKKKMMMMMEEREMMMKKKKK..........",
    "........KKKKMMMRRRREEEEEEEEEEEEEEEERRRoREMMMMKKK.........",
    ".......KKKMMMERRRRooREEEEEEEEEEEEEEERooooREEMMKKKK.......",
    "......KKKMMERRRRoPPEEEEEEEEEEEEEEEEEEEPPPPPREEMKKKK......",
    ".....KKKMMERRPPPPPPEEEEEEEEEEEEEEEEEEEPPPPPPoREMMKKK.....",
    "....KKKMMERPPPPPPPEEEEEEEEEEEEEEEEEEEEEPPPPPPoREMMKKK....",
    "...KKKMERPPPPPPPPPPEEEEEEEEEEEEEEEEEEEoooPPPPPPREMMKKK...",
    "..KKKMERPPPPPPWWPPPEEEEEEEEEEEEEEEEEEEoooooPPPPPREMMKK...",
    "..KKMEERPPPWWWWWWPoooEEEEEEEEEEEEEEEoooooooooooPPREMKKK..",
    "..KKMERPPPWWWWWWWWoooRRRREEEEEEEoooooooooooooooooRREMKK..",
    ".KKKMERPPPWWWWWWWooooRRRRRRRRRRooooooooooooooooooRRRMKKK.",
    ".KKMEERPPWWWWWWWooooRRRRRRRRRRRRooooooooooooooooooRREMKK.",
    ".KKMERPPWWWWWWWoooooRRRRRRRRRRRRRoooooooooooooooooRREMKK.",
    ".KKMERPPWWWWWWoooooRRRRRRRRRRRRRRoooooooooooooooooRREMKKK",
    "KKKMRPPPPWWWWooooooRRRRRRRRRRRRRRRRRRooooooooooooooREEMKK",
    "KKMERPPPPWWoooooooRRRRRRRRRRRRRRRRRRRRRRRRoooooooooREEMKK",
    "KKMERRPPPPPoooooooRRRRRRRRRRRRRRRRRRRRRRRRoooooooooREEMKK",
    "KKMEERRoPFFooooooRRRRRRRRRRRRRRRRRRRRRRRRRRooooooooREEMKK",
    "KKMEERRoFFFFoooooRRRRRRRRRRRRRRRRRRRRRRRRRRoooooooRREMMKK",
    "KKMEERRoFFFFooooRRRRRRRRRRRRRRRRRRRRRRRRRRRoooooooREEMMKK",
    "KKMEEERRoFFoooooRRRRRRRRRRRRRRRRRRRRRRRRRRRooooooRREEMKKK",
    "KKMEEERRRooooooRRRRRRRRRRRRRRRRRRRRRRRRRRRRRooooRREEEMKK.",
    "KKMEEEERRRoooooRRRRRRRRRRRRRRRRRRRRRRRRRRRRRooRRRREEMMKK.",
    "KKMEEEERRRRoooooRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPEEMMKK.",
    "KKKMEEERRRRRooooooRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPEEMMMKK.",
    ".KKMMEEERRRRRRoooooRRRRRRRRRRRRRRRRRRRRRRRRRRPPPPEEMMKKK.",
    ".KKKMEEERRRRRRRRooooRRRRRRRRRRRRRRRRRRRRRRRRPPPPEEMMKKK..",
    "..KKMMEEERRRRRRRRRoooRRRRRRRRRRRRRRRRRRRRRRRPPPPEMMMKK...",
    "..KKKMMEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPPEMMMKKK...",
    "...KKKMMEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPEEEMMKKK....",
    "....KKKMMEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMKKK.....",
    ".....KKKMMEEEEERRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMMKKK......",
    "......KKKMMEEEEEERRRRRRRRRRRRRRRRRRRRREEEEEEMMKKKK.......",
    ".......KKKMMEEEEEEEERRRRRRRRRRRRRRRREEEEEEEMMKKKK........",
    "........KKKMMMEEEEEEEEERRRRRRREEEEEEEEEEEMMMKKK..........",
    ".........KKKKMMMMEEEEEEEEEEEEEEEEEEEEEEMMMKKKK...........",
    "..........KKKKKKMMMMEEEEEEEEEEMMMMMMMMMKKKKKK............",
    "............KKKKKKKMMMMMMMMMMMMMMMMKKKKKKKK..............",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKK.................",
    "..................KKKKKKKKKKKKKKKKKK....................."
  ] };

  const stem = { x: 7, y: -1, rows: [
    "..................K....................",
    ".................KVKK..................",
    "................KNVVVK.................",
    "...............KVLNNVVK................",
    "...............KVLUNVVK................",
    ".KKKKK.........KVLUUVVK................",
    "KVVVVVKKKKK....KVLUUVVK......KKKK......",
    ".KVVNNNNVVVK...KVLUUVVK.KKKKKVVVVK.....",
    "..KKVNNNNNNNK..KNLUUNK.KVVVVVNVVK......",
    "....KVNNUNNNNKKVNLUUNKKVVVVNNVVK.......",
    ".....KVVNUUNNNKVNUUUNVVVVUUNVKK........",
    "......KKVNNUUNNVNUUUNVVUUUNVK..........",
    "........KVNNNUUNNUUUNUUUUVVKKKKK.......",
    ".........KVVNNNNUUUUUUUUVVVVVVVVKK.....",
    ".......KKKKVNNNUUUUUUUUNNNNNNNNVVVK....",
    "...KKKKVNNNNNNUUUUUUUUNNNNNNNNNNNVVKK..",
    ".KKVVNNNNNNVVVUUNNNNVVUNNNVVVNNNNNNVVK.",
    "KVVVVVVVVVVVVUUNNNVKVVVUUNVVKKKKVVVVVVK",
    ".KKKKKKKKKKVUNNNNVK.KKVVNUUVK...KKKKKK.",
    "..........KUNNNVVK....KVVVNNVK.........",
    ".........KVNNNVVK......KKVVNVK.........",
    "........KVVNNVKK.........KKVNVK........",
    ".......KVVNVKK.............KVVK........",
    ".......KVVKK................KKVK.......",
    "......KVKK....................K........",
    ".......K..............................."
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
    const hop = pulse(t, 9, 15, 16, 22);
    const rebound = pulse(t, 19, 22, 23, 28);
    const y = -Math.round(3 * hop);
    stretch(fruit, 26, 47, 1 + .034 * rebound, 1 - .063 * rebound, 0, y);
    const delay = pulse(t, 15, 19, 21, 26);
    paint(stem, 0, y + Math.round(2 * rebound - 2 * delay));
    return canvas;
  };
})();
return tomato_16bit;
},
function(){
const bread_16bit = (() => {
  // 食パン　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffce9", H: "#7f3a19", J: "#b25919",
    O: "#d9802c", T: "#f6a33c", Y: "#ffcf78", I: "#ffe29b",
    F: "#fff3cf"
  };

  const slice = { x: -2, y: -2, rows: [
    "......................KKKKKKKKKKK.....................",
    "................KKKKKKKKKKKKKKKKKKKKKKK...............",
    ".............KKKKKKKKKKHHHHHHHHHKKKKKKKKK.............",
    "..........KKKKKKKHHHJJJOOOOOOOOJJJHHHHKKKKK...........",
    "........KKKKKKHHHOOOIIITTTTTTTTTOOOOOOHHKKKKK.........",
    ".......KKKKHHJOOTIIITTTTTTTTTTTTTTTTTTTOJHKKKKK.......",
    "......KKKHHJOYYTTTTTTTIIIIIIIITTTTTTTTTTOOJHKKKK......",
    ".....KKKHHJYYYYTIIFFFFFFFFFFFFFFFIIITTTTTTOOHHKKK.....",
    "....KKKHHYYYYYIIFFFWWWWWWWWWWWWWWFFFFFITTTTOOOHKKK....",
    "...KKKHOYYYYIIFFFWWWWWWWWWWWWWWWWWWWWWFFITTTOOOHKKK...",
    "..KKKHOTYYIIFFFWWWWWWWWWWWWWWWWWWWWWWWWFFFITTTOJHKK...",
    "..KKHJOTTIFFFWWWWWWWWWWWWWWFFFFFFFWWWWWWWFFFITTOJKKK..",
    ".KKKHOTTTFFWWWWWWWWWWWFFFFFFFFFFFFFFFFFWWWFFFITOOHKKK.",
    ".KKHJOTTIFWWWWWWWWWWFFFFFFFFFFFFFIIIFFFFFFFFFITOOJHKK.",
    ".KKHOTTTFFWWWWWWWWFFFFFFFFFFFFFFFIIIFFFFFFFFFFIOOOHKK.",
    "KKKHOTTIFWWWWWWWFFFFIIFFFFFFFFFFFFFFFFFFFFFFFFITOOHKKK",
    "KKHOTTTFFWWWWWWFFFFFIIFFFFFFFFFFFFFFFFFFFFFFFFITOOHHKK",
    "KKHOTTIFWWWWWWIIIFFFFFFFFFFFFFFFFFFFFIIFFFFFFFFIOOJHKK",
    "KKHOTTIFFWWWWWIIIFFFFFFFFFFFFFFFFFFFFIIFFFFFFFFIOOJHKK",
    "KKHJOTIFFFFWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIOOJHKK",
    "KKHJOTIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIOOOJHKK",
    "KKHJOTIIFFFFFFFFFIIFFFFFFFFFFFFFFFFFFFFFFFFFFFIOOOHHKK",
    "KKHJOOTIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIFIOOOJHKKK",
    "KKHJJOOTIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIOOOJJHKK.",
    "KKKHJJOOTIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIOOOJJHKKK.",
    ".KKKHJJOOTIFFWWFFFFFFFFFFFFFFFFFFFFFFFFFFIIIOOJJHKKK..",
    "..KKHHJJOTIFFWWFFFFFFFFFFFFFFFFFFFFFFFFFFIIIOJJJHKK...",
    "..KKKHHJOTIFFWWFFFFFFFFFFFFFFFFFFFFFFFFFFIIIOJJHKKK...",
    "...KKKHJOTIFFWWFFFFFFFFFFFFFFFFFFFFFFFFFFIIIOJHKKK....",
    "....KKHJOTIFFWWFFFFFFFFFFFFFFFFFFFFFFFFFIIITJJHKK.....",
    "....KKHJOTIFFWWFFFFFFFFFFFFFFFFFFFFFFFFFIIITJJHKK.....",
    "....KKHJOTIFFWWFFFFFFFFFFFFFFFFFFFFFFFFFIIIOJJHKK.....",
    "....KKHJOTIFFWWFFFFFFFFFFFFFFFFFFFFFFFFFIIIOJJHKK.....",
    "....KKHJOTIFFWWFFFFFFFFFFFFFFFFFIIFFFFFFIIIOJJHKK.....",
    "....KKHJJTIFFWWFFFFFFFFFFFFFFFFFIIFFFFFFIIIOJJHKK.....",
    "....KKHJJTIFFWWFFFFFFFFFFFFFFFFFFFFFFFFFIIIOJJHKK.....",
    "....KKHJJTIFFWWFFIIFFFFFFFFFFFFFFFFFFFFFIIIOJJHKK.....",
    "....KKHJJTIFFWWFFIIFFFFFFFFFFFFFFFFFFFFFIIIOJJHKK.....",
    "....KKHJJTIFFWWFFFFFFFFFFFFFFFFFFFFFFFFIIIIOJJHKK.....",
    "....KKHJJTIFFWWFFFFFFFFFFFFFFFFFFFFIIIFIIIIOJJHKK.....",
    "....KKHJJTIFFWWFFFFFFFFFFFFFFFFFFFFIIIFIIIIOJJHKK.....",
    "....KKHJJTIFFWWFFFFFFFFFFFFFFFFFFFFFFFFIIIIOJJHKK.....",
    "....KKHJJTIFFWWFFFFFFIIFFFFFFFFFFFFFFFFIIIIOJJHKK.....",
    "....KKHJJTIFFWWFFFFFFIIFFFFFFFFFFFFFFFIIIIIOJJHKK.....",
    "....KKHJJTIFFWWFFFFFFFFFFFFFFFFFFFFFFFIIIIIOJJHKK.....",
    "....KKHJJTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIOJJHKK.....",
    "....KKHJJTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIOJJHKK.....",
    "....KKHJJTIIFFFFFFFFFFFFFFFFFFFFFFFFIIIFFIIOJJHKK.....",
    "....KKHJJTTIFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIOOJJHKK.....",
    "....KKHJJOOOIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOOJJHKK.....",
    "....KKHJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHHKK.....",
    "....KKKHJJTTTTTTTTTTTTTTTTTTJJJJJJJJJJJJJJJJJHKKK.....",
    ".....KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKK......",
    "......KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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
    const t = frame % 44;
    const compress = pulse(t, 5, 13, 15, 23);
    const spring = pulse(t, 15, 22, 24, 32);
    const delta = compress * .083 - spring * .032;
    stretch(slice, 25, 50, 1 + .64 * delta, 1 - delta);
    return canvas;
  };
})();
return bread_16bit;
},
function(){
const egg_16bit = (() => {
  // 卵　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#716681", S: "#aaa1b8", A: "#cbc7d6",
    C: "#e9e3e6", W: "#ffffff", F: "#fff8ec"
  };

  const shell = { x: -2, y: -2, rows: [
    "..................KKKKKKKKK..................",
    "................KKKKKKKKKKKKK................",
    "...............KKKKBBBBBBBKKKK...............",
    ".............KKKKBBSACFFCCBBKKKK.............",
    "............KKKKBSAFFFFFFFCSBKKKK............",
    "...........KKKBSAFFFFFFFFFFCSBBKKK...........",
    "..........KKKBACFFFFFFFFFFFFFCBBKKK..........",
    "..........KKBACFFFFFFFFFFFFFFFCSBKK..........",
    ".........KKKBCFFFFFWWFFFFFFFFFFCSKKK.........",
    "........KKKBAFFFFWWWWWWFFFFFFFFCCSKKK........",
    ".......KKKBAFFFWWWWWWWWWFFFFFFFFCABKKK.......",
    ".......KKBACFFWWWWWWWWWFFFFFFFFFFCSBKK.......",
    "......KKKBCFFFWWWWWWWWWFFFFFFFFFFCABKKK......",
    "......KKBACFFWWWWWWWWWFFFFFFFFFFFFCSBKK......",
    ".....KKKBCFFWWWWWWWWWFFFFFFFFFFFFFCABKKK.....",
    ".....KKBACFWWWWWWWWWFFFFFFFFFFFFFFFCSBKK.....",
    "....KKKBCFFWWWWWWWWWFFFFFFFFFFFFFFFCABKKK....",
    "....KKBACFWWWWWWWWWFFFFFFFFFFFFFFFFCASBKK....",
    "....KKBAFFWWWWWWWWWFFFFFFFFFFFFFFFFFAABKK....",
    "...KKKACFWWWWWWWWWFFFFFFFFFFFFFFFFFFCABKKK...",
    "...KKBAFFWWWWWWWWWFFFFFFFFFFFFFFFFFFCASBKK...",
    "..KKKACFFWWWWWWWWWFFFFFFFFFFFFFFFFFFCAABKKK..",
    "..KKBACFFWWWWWWWWWFFFFFFFFFFFFFFFFFFCAABBKK..",
    "..KKBACFWWWWWWWWWFFFFFFFFFFFFFFFFFFFCAASBKK..",
    "..KKBAFFWWWWWWWWWFFFFFFFFFFFFFFFFFFFFAASBKK..",
    ".KKKACFFWWWWWWWWWFFFFFFFFFFFFFFFFFFFFCAABKKK.",
    ".KKBACFFWWWWWWWWFFFFFFFFFFFFFFFFFFFFFCAASBKK.",
    ".KKBACFWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFCAASBKK.",
    ".KKBAFFWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFCAASBKK.",
    ".KKBAFFWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFCAAABKK.",
    "KKKBACFFWWWWWFFWFFFFFFFFFFFFFFFFFFFFCCAAABKKK",
    "KKBACCFFWWWWFWWWFFFFFFFFFFFFFFFFFFFFCCAAASBKK",
    "KKBACCCFFFFWWWWWWFFFFFFFFFFFFFFFFFFFCCAAASBKK",
    "KKBACCCFFFFWWWWWWFFFFFFFFFFFFFFFFFFFCAAAASBKK",
    "KKBACCCCFFFFWWWWWFFFFFFFFFFFFFFFFFFCCAAAASBKK",
    "KKBAACCCFFFFWWWFFFFFFFFFFFFFFFFFFFCCCAAASSBKK",
    "KKBBACCCCFFFFFFFFFFFFFFFFFFFFFFFFCCCCAAASSBKK",
    "KKKBACCCCCFFFFFFFFFFFFFFFFFFFFFFFCCCCAAASSBKK",
    ".KKBAACCCCCFFFFFFFFFFFFFFFFFFFFFCCCCAAAASBKKK",
    ".KKBAAACCCCCCFFFFFFFFFFFFFFFFFFCCCCCAAAASBKK.",
    ".KKBSAACCCCCCCFFFFFFFFFFFFFFFFCCCCCAAAASSBKK.",
    ".KKBBAAACCCCCCCCCCFFFFFFFFCCCCCCCCAAACCSSBKK.",
    ".KKKBAAAACCCCCCCCCCCCCCCCCCCCCCCCCAACCCSBBKK.",
    "..KKBSAAAACCCCCCCCCCCCCCCCCCCCCCCAAACCSSBKKK.",
    "..KKKBSAAAAACCCCCCCCCCCCCCCCCCCCAAACCCSBBKK..",
    "...KKBSSAAAAAACCCCCCCCCCCCCCCCAAAACCCSBBKKK..",
    "...KKKBSSAAAAAAACCCCCCCCCCCCAAAAAACCSSBBKK...",
    "....KKBBSSAAAAAAAAAACCCCCCAAAAAAAAASSBBKKK...",
    "....KKKBBSSSAAAAAAAAAAAAAAAAAAAAASSSBBKKK....",
    ".....KKKBBSSSSAAAAAAAAAAAAAAAAASSSSBBKKK.....",
    "......KKKBBSSSSSAAAAAAAAAAAAASSSSBBBKKK......",
    ".......KKKKBSSSSSSSSSSSSSSSSSSSSBBKKKK.......",
    "........KKKKBBSSSSSSSSSSSSSSSSBBBKKKK........",
    "..........KKKKBBBSSSSSSSBBBBBBBKKKK..........",
    "...........KKKKKKBBBBBBBBBBBKKKKKK...........",
    ".............KKKKKKKKKKKKKKKKKKK.............",
    "................KKKKKKKKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 9, 1, 1);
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
    const lean = pulse(t, 3, 11, 12, 20) - .84 * pulse(t, 12, 21, 22, 29)
      + .52 * pulse(t, 22, 29, 30, 37) - .34 * pulse(t, 30, 37, 38, 45);
    const swing = Math.round(5 * lean);
    bend(shell, (j, y) => {
      const steps = [4, 10, 17, 23, 28].filter(cut => y < cut).length;
      return swing * steps / 5;
    });
    return canvas;
  };
})();
return egg_16bit;
}
]);
