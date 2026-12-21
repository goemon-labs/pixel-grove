window.pixelBatch("941-16bit",[
function(){
const lemon_16bit = (() => {
  // レモン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#9e541a", O: "#dc8813",
    T: "#eba013", G: "#ffb90d", Y: "#ffde13", I: "#fff154",
    F: "#fffaae"
  };

  const lemon = { x: -2, y: -2, rows: [
    "............................KKKKKKK........................",
    "......................KKKKKKKKKKKKKKKKK....................",
    "....................KKKKKKKKKHHHHHKKKKKKKK.................",
    "..................KKKKKHHOOOOOOOOOOOHHKKKKK................",
    "................KKKKKHHOOOOOOGGGGGGOOOHHHKKK...............",
    "...............KKKKHOOOGGYYYYYYYYYYGGOOOHHKKKK.............",
    "..............KKKHOOOGGYYYYYIIIYYYYYYGGGOOHKKKK............",
    "............KKKKHOOGGYYYIIIIIIIIIIIYYYYGGGOHHKKK...........",
    "...........KKKKHOGGYYIIIIFFFFFFIIIIIIYYYYGGOHHKKK..........",
    "..........KKKHOOGGYIIIIFFFFFFFFIIIIIYYYYYYGGOHHKKK.........",
    ".........KKKHOGGGYIIIFFFFFFFFFFIIIIYYYYYYYYGGOHHKKK........",
    "........KKKHOGGYIIIFFWWFFFFFFIIIIIYYYYYYYYYYGGOHHKK........",
    "........KKHHGGYIIFFFWWWFFIIIIIYYYYYYYYYYYYYYYGGOHKKKK......",
    ".......KKKHGGYIIFFWWWWFIIIYYYYYYYYGGYYYYYYYYYYGGOHKKKKKK...",
    "......KKKHHGYYIIFWWWWFIIIYYYYYYYYYGGYYYYYYYYYYGGGOHHKKKKK..",
    "...KKKKKKHGGYIIFFWWFFIIYYYYYYYYYYYFFYYYYYYYYYYYGGOOOHHHKKK.",
    "..KKKKKHHGGYYIFFFFFFIIYYYYYYYYYYYYYYYYYYYYYYYYYGGGGOOOOHKK.",
    ".KKKHHHHOGGYIIFFFFFIIYYYYYYYYYYYYYYYYYYYYYYYYYYYGGIIGGOHKKK",
    ".KKHHOOOGGYIIFFFFFIYYYYYYGGYYYYYYYYYYYYYYYYYYYYYGGGGIIOOHKK",
    "KKKHOOIIIYYIIIIIIIIYYYYYYGGYYYYYYYYYYYYYYYYYYYYYYGGGGGGOHKK",
    "KKHOIIIIIYIIIIIIIIYYYYYYYIIYYYYYYYYYYYYYYYYYOOYYYGGGGGGHHKK",
    "KKHOIIIYYYIIFFFIIIYYYYYYYYYYYYYYYYYYYYYYYYYYOOYYYGGGGOHOHKK",
    "KKHOGYYYYYIIFFFIIYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGOOHOHKKK",
    "KKHHOYYYYYYYIIIIIYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGOOOOHHKK.",
    "KKHHOGGGGGGYYYGGYYYYYYYYYYYYYYYYYYYYYYYYOOYYYYYGGOOOHHHKKK.",
    "KKKHOGGGGGGGYYYYYYYGGYYYYYYYYYYYYYYYYYYYOOYYYYYGGOHHHKKKK..",
    ".KKHOOOGGGGGYYYYYYYGGYYYYYYYYYYYYGGYYYYYIIYYYYGGOOHKKKKK...",
    ".KKKHHOOOGGGGYYYYYYYYYYYYYYYYYYYYGGYYYYYYYYYYGGGOHHKKK.....",
    "..KKKKHHHOOGGGYYYYYYYYYYYYYYYYYYYIIYYYYYYYYGGGGOOHKKK......",
    "...KKKKKKHOOGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGOOHKKK.......",
    ".....KKKKHHOOGGGGYYYYYYYYYYYYYYYYYYYYYTTGGGGGOOOHKK........",
    ".......KKKHHOOGGGGGYYYYYYYYYYYYYYYYYYGTTGGGGOOOHKKK........",
    "........KKHHHOOGGGGGGGGGGYYYYOOYYGGGGGYYGGGOOOHKKK.........",
    "........KKKHHHOOGGGGGGGGGGGGGOOGGGGGGGGGGOOOHHKKK..........",
    ".........KKKHHHOOOGGGGGGGGGGGYYGGGGGGGGOOOOHHKKK...........",
    "..........KKKKHHOOOOOGGGGGGGGGGGGGGGGOOOOOHKKKK............",
    "...........KKKKHHHOOOOOOGGGGGGGOOOOOOOOOHHKKKK.............",
    ".............KKKKHHHOOOOOOOOOOOOOOOOOOHHKKKK...............",
    "..............KKKKKHHHOOOOOOOOOOOOHHHHKKKKK................",
    "................KKKKKKHHHHHHHHHHHHHHKKKKK..................",
    "..................KKKKKKKKKKKKKKKKKKKKK....................",
    ".....................KKKKKKKKKKKKKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 19, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const roll = pulse(t, 3, 11, 13, 20) - .72 * pulse(t, 14, 22, 24, 32) + .23 * pulse(t, 28, 34, 35, 42);
    lemon.rows.forEach((row, j) => {
      const y = lemon.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = lemon.x + i;
        dot(x + Math.round(roll * 1.2), y + Math.round(Math.sign(x - 27) * Math.max(0, Math.abs(x - 27) - 6) * .16 * roll), row[i]);
      }
    });
    return canvas;
  };
})();
return lemon_16bit;
},
function(){
const peach_16bit = (() => {
  // 桃　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffae8", M: "#9c2443", E: "#da3f58",
    R: "#f86b76", P: "#ff9c9b", I: "#ffc6ac", F: "#ffe0c3"
  };

  const fruit = { x: -2, y: -1, rows: [
    "...............................KKKKKKKKKKK..............",
    "...............KKKKKKKKKK....KKKKKKKKKKKKKKK............",
    ".............KKKKKKKKKKKKKKKKKKKMMMMMMMMMKKKKK..........",
    "...........KKKKKMMMMMMMMKKKKKKMMMEEEEEEEEMMKKKKK........",
    ".........KKKKKMMMEEEEEMMMMKKMMMMEERRRREEEEEMMKKKK.......",
    "........KKKKMMMEERRPPPEEEEMMMMEERRPPPPPRRREEMMMKKK......",
    ".......KKKMMEEEPPPPPPPPPRRRERRRRPPPPPIIPPPPREEMMKKK.....",
    "......KKKMEEEPPPPIIIIIIIPPRREPPPPPPIIIIIIPPPREEMMKK.....",
    ".....KKKMEEEPPPIIIIFFFIIIPPPREPPPIIIIIIIIIIPPRREMKKK....",
    ".....KKMEEEPPIIIIFFFFFFFPIIPRREPIIIIIIIIIIIIPPRRMMKKK...",
    "....KKKMEPPIIIIFFFFFFFFFFPIIPRRRIIIIIIIIIIIIPPPREMMKK...",
    "...KKKMEPPIIIFFFFFFFFFFFFFPIIRRRIIIIIIIIIIIIIPPPREMKKK..",
    "..KKKMEPPIIIFFFFFFFFFFFFFFFPIPRRRIIIIIIIIIIIIIPPREMMKK..",
    "..KKMERPPIIIFFFFFFFFFFFFFFFIPPRRRIIIIIIIIIIIIIPPPREMKKK.",
    ".KKKMEPPIIIFFFFFFFFFFFFFFFFFIIRERIIIIIIIIIIIIIIPPREMMKK.",
    ".KKMERPPIIIFFFFFFFFFFFFFFFFFIIRERRIIIIIIIIIIIIIPPRREMKK.",
    ".KKMERPIIIFFFFFFFFFFFFFFFFFFFIPRERIIIIIIIIIIIIPPPRREMKK.",
    ".KKMEPPIIIFFFFFFFFFFFFFFFFFFFIPRERIIIIIIIIIIIIPPPPREMKKK",
    "KKKERPIIIFFFFFFFFFFFFFFFFFFFFIIRERIIIIIIIIIIIPPPPPREEMKK",
    "KKMEPPIIIFFFFFFFFFFFFFFFFFFFIIIRRRIIIIIIIIIIIPPPPPREEMKK",
    "KKMEPPIIIFFFFFFFFFFFFFFFFFFFIIIRRRIIIIIIIIIIPPPPPPREEMKK",
    "KKMEPPIIIFFFFFFFFFFFFFFFFFFIIIRRRRIIIIIIIIIPPPPPPRREEMKK",
    "KKMMEPIIIIFFFFFFFFFFFFFFFFFIIIRRRRIIIIIIIPPPPPPPPRREEMKK",
    "KKKMEPIIIIFFFFFFFFFFFFFFFFIIIIRRRRIIIIIIPPPPPPPPPRREEMKK",
    ".KKMEPIIIIFFFFFFFFFFFFFFFFIIIIRRRRIIIIIPPPPPPPPPPRREMKKK",
    ".KKMEEPIIIFFFFFFFFFFFFFFFIIIIIRRRIIIIPPPPPPPPPPPRREEMKK.",
    ".KKMMEPPIIIFFFFFFFFFFFFFIIIIIRRRRIIIPPPPPPPPPPPPRREEMKK.",
    ".KKKMERPPIIIIFFFFFFFFFIIIIIIIRRRIIIPPPPPPPPIIPPRREEEMKK.",
    "..KKMEERPPIIIPPFFFFFIIIIIIIIIRRRIIPPPPPPPPIIIPPRREEMKKK.",
    "..KKMMERPPPIIPPIIPPIIIIIIIIIPRRPIPPPPPPPPIIIPPRREEEMKK..",
    "..KKKMEERPPPIIIIIIIIIIIIIIIIRRRPPPPPPPPPIIIPPRREEEMKKK..",
    "...KKMMEERPPPIIIIIIIIIIIIIIPRRRPPPPPPPPIIIPPRRREEMMKK...",
    "...KKKMEERRPPPPIIIIIIIIIIIIPRRRPPPPPPPPIIPPPRREEMMKKK...",
    "....KKKMEERRRPPPIIIIIIIIIIPPPRPPPPPPPPPPPPPRREEEMKKK....",
    ".....KKMEEERRRPPPPPPIIIIIPPPPRPPPPPPPPPPPRRREEEMMKK.....",
    ".....KKKMEEEERRRPPPPPPPPPPPPPRPPPPPPPPPRRRREEEMMKKK.....",
    "......KKMMEEEERRRPPPPPPPPPPPPPPPPPPPPRRRREEEMMMKKK......",
    "......KKKMMEEEERRRRPPPPPPPPPPPPPPPPRRRRREEEMMKKKK.......",
    ".......KKKMMEEEEERRRPPPPPPPPPPPPPRRRRREEEMMMKKKK........",
    "........KKKKMMEEEEERRRPPPPPPPPPRRRRREEEEMMKKKK..........",
    ".........KKKKMMEEEEEERRRPPPPPPRRRREEEEMMMKKKK...........",
    "...........KKKMMMEEEEEEERRPPRRRREEEEEMMKKKK.............",
    "............KKKKMMMEEEEEEERRRRREEEEMMMKKKK..............",
    ".............KKKKKMMMMEEEEERRREEEMMMKKKK................",
    "...............KKKKKKMMMEEEEREEMMMKKKKK.................",
    ".................KKKKKKKMMEEEEMMKKKKK...................",
    "....................KKKKKKMMEMMKKKK.....................",
    ".......................KKKKMMMKKK.......................",
    ".........................KKKMKKK........................",
    "..........................KKKKK.........................",
    "...........................KKK.........................."
  ] };

  const highlight = { x: 8, y: 8, rows: [
    ".............................FF....",
    "..........................FFFFFF...",
    ".......WWWWWW.............FFFFFFF..",
    ".....WWWWWWW..............FFFFFFFF.",
    "...WWWWWWWWW..................FFFFF",
    "..WWWWWWWWW...................FFFF.",
    "..WWWWWWWW.....................F...",
    ".WWWWWWW...........................",
    ".WWWWW.............................",
    "WWWWWW.............................",
    "WWWWW..............................",
    "..WW...............................",
    "...................................",
    ".W.................................",
    "WWW................................",
    ".W................................."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const phase = t * Math.PI / 32;
    const sway = Math.round(Math.sin(phase));
    paint(fruit, sway);
    paint(highlight, sway + Math.round(1.8 * Math.sin(phase - 1)), Math.round(Math.cos(phase)));
    return canvas;
  };
})();
return peach_16bit;
},
function(){
const cherry_16bit = (() => {
  // さくらんぼ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#740f34", E: "#bb0836",
    R: "#f1193b", P: "#ff5a5d", H: "#733828", O: "#ca7026",
    F: "#ffd6ac", V: "#1e4329", N: "#2f8335", U: "#5aab33",
    L: "#a7d53b"
  };

  const stem = { x: 4, y: -1, rows: [
    ".KKKKKK....",
    "KHOOOOHK...",
    "KHOOOOHVK..",
    "KHHHHHHNVK.",
    ".KVNNLLNVK.",
    "..KVNLLNNVK",
    "..KVNLLNNVK",
    "..KVNLLNNVK",
    "...KVLLLNVK",
    "...KVNLLNVK",
    "...KVNLLNVK",
    "...KVNLLNVK",
    "...KVNUUNVK",
    "...KVNUUNVK",
    "...KVNLUNVK",
    "...KVNLUNVK",
    "...KVULUNVK",
    "...KVULNVK.",
    "...KVULNVK.",
    "...KVLUNVK.",
    "...KVLUNVK.",
    "...KNLNNVK.",
    "..KVNLNVK..",
    "..KVNNNVK..",
    "..KVNNNVK..",
    "..KNNNVVK..",
    ".KVNNNVK...",
    ".KVVVVVK...",
    "..KKKKK...."
  ] };

  const fruit = { x: -12, y: 19, rows: [
    "..........................KKKKKK...........",
    "............KKKKK.....KKKKKKKKKKKKK........",
    ".........KKKKKKKKKK.KKKKKKKMMMMKKKKKK......",
    ".......KKKKKKMMMKKKKKKKMMMEEEEMMMMKKKK.....",
    "......KKKKMMMEEMMMKKKMMMEEERRREEEEMMKKK....",
    ".....KKKMMMEERREEEMMMEEEERRRPPRRRREMMKKK...",
    "....KKKMMEERPPPRREEEEEEERMMPFFFPPRREMMKK...",
    "...KKKMEERPPPMMMPRRREMMMMMPPFFFPPPRREMKKK..",
    "..KKKMERPPPPPPMMMMMMMMMMMRPPPPPPPPPREEMKKK.",
    "..KKMERPPWWWWWWMMMMMMMMMRRRRPPPPPPPRREEMKK.",
    ".KKKMERPWWWWWWWPPMMMMMRRRRRRRRRRPPPPRREMKK.",
    ".KKMERPWWWWWWWWPPPPRRRRRRRRRRRRRRRRRRREMKK.",
    "KKKMEPPWWWWWWWWPPPRRRRRRRRRRRRRRRRRRRREMKKK",
    "KKMERPPWWWWWWWPRRRRRRRRRRRRRRRRRRRRRRREEMKK",
    "KKMERPPPWWWWWRRRRRRRRRRRRRRRRRRRRRRRRREEMKK",
    "KKMERPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRREEMKK",
    "KKMEEPWWWPPRRRRRRRRRRRRRRRRRRRRRRRRREREEMKK",
    "KKMEEPWWWPRRRRRRRRRRRRRRRRRRRRRRRRRREREEMKK",
    "KKKEEPWWWRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMKKK",
    ".KKEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRPEEEEMKK.",
    ".KKEEERRRRRRRRRRRRRRRRRRRRRRRRRRRPPPEEEMKK.",
    ".KKMEERRRRRRRRRRRRRRRRRRRRRRRRRRPPPPEEEMKK.",
    ".KKKEERRRRRRRRRRRRRRRRRRRRRRRRRPPPPEEEMKKK.",
    "..KKMEERRRRRRRRRRRRRRRRRRRRRRRPPPPPEEEMKK..",
    "..KKKEEERRRRRRRRRERRRRRRRRRRRRREPPEEEMKKK..",
    "...KKMEEERRRRRREEEEERRRRRRRRRRREEEEEMMKK...",
    "...KKKMEEEERREEEEEEEEERRRREERREEEEEEMKKK...",
    "....KKMMEEEERRREEEEEEEEEEEERREEEEEEMKKK....",
    "....KKKMMEEEEERRREEEEEEEEERREEEEEEMMKK.....",
    ".....KKKMMEEEEEEERRREEEEERREEEEEEMMKKK.....",
    "......KKKKMEEEEEEEEERREEEEEEEEEMMMKKK......",
    ".......KKKKMEEEEEEEEEEEEEEEEEMMMKKKK.......",
    ".........KKKKMEEEEEEEEEEEEEMMMKKKKK........",
    "..........KKKKKMMEEEEEMMMMMMKKKKK..........",
    "............KKKKKKMMMMMKKKKKKKK............",
    "..............KKKKKKKKKKKKKKK..............",
    ".................KKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 8, 1, 1);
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
    const t = frame % 56;
    const phase = t * Math.PI / 28;
    const sway = .175 * Math.sin(phase);
    const x = Math.round(-38 * Math.sin(sway));
    const y = Math.round(38 * (Math.cos(sway) - 1));
    paint(fruit, x, y);
    bend(stem, (i, v) => x * v / 26);
    return canvas;
  };
})();
return cherry_16bit;
},
function(){
const melon_16bit = (() => {
  // メロン　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", Y: "#b7dc6d", I: "#dbec94",
    F: "#faffbd", V: "#23512a", N: "#3c823a", U: "#77aa49",
    L: "#9ccc5b", X: "#9fbd60"
  };

  const melon = { x: 0, y: 5, rows: [
    "......................KKKKK......................",
    "....................KKKKKKKKK....................",
    "................KKKKKKKNNNKKKKKKK................",
    "..............KKKKKKKNNNNNNNKKKKKKK..............",
    "............KKKKKVVVNNNNNNNNNVVVKKKKK............",
    "..........KKKKKVVNVVVNNNNNNNVVVNVVKKKKK..........",
    ".........KKKKVVNNFLVVVVNNNVVVVIINNVVKKKK.........",
    "........KKKVVNNLLFLLLLVVVVVLLLILUUNNVVKKK........",
    ".......KKKVVNLLYYYFYLLLLILLLLLLILUUUNVVKKK.......",
    "......KKKVNNYYYYYYIFYYYLILLLLLLILLUUUNNVKKK......",
    ".....KKKVNNFYYYYFFYIFFFFLILLLIIIXILUUINNVKKK.....",
    "....KKKVNNYYFYFFFYYIYYYYFIIIILLLLXIIIUINNVKKK....",
    "....KKVVNFFFFWWWFYYYIYYYYYILLLLLLXLLUIXINVVKK....",
    "...KKKVNFYYYFWWWYYYYIYYYYYYILLLLLLXLLUUXUNVKKK...",
    "...KKVNLYYYFFFFYYYYYYIYYYYYLILLLLLXLLLUUXUNVKK...",
    "..KKKVNYYYYWWFYFYYYYYIYYYYYYLILLLLLXLLUUXUNVKKK..",
    "..KKVNLYYYFWWYYFIFYYYYIYYYYYLIIILLLXLLUUUXNNVKK..",
    ".KKKVNLYYYFFFFFYIYFFFFIYYIIIILILIILLXLUUUXXNVKKK.",
    ".KKVNLLLFFFYYYYIYYYYYYFIIYYLLLILLLIIXLLXXUXXNVKK.",
    ".KKVNFFFYFYYYYYIYYYYYYYIYYYLLILLLLLLIXXUUUXNNVKK.",
    ".KKVNLLLLFYYYYIYYYYYYYIYYYLLLILLLLLLLXLUUUXUNVKK.",
    "KKKVNLLLLFYYYYIYYYYYYYIYYYLLLILLLLLLXLLUUXUUNVKKK",
    "KKVNLLLLFLLYYIYYYYYYYIYYLLLLLILLLLLLXLLUUXUUNNVKK",
    "KKVNULLLFLLFFIIYYYYYYIYLLLLLILLLLLLLXLUUUXUUNNVKK",
    "KKVNULLLIFFLLILIIIIYILLLLIIIXILLLLLLXLUUXXXUNNVKK",
    "KKVNULFFILLLLLILLLLIXIIIILLLLXIIIILXLXXXUXUXXNVKK",
    "KKVNFFLLLILLLLILLLLLLXLLLLLLLXLLLLIXXLUUUUXUNNVKK",
    "KKVNUULLLILLLLLILLLLLXLLLLLLLLXLLLLXLUUUUUXNNNVKK",
    "KKVNUUULLILLLLLILLLLLLXLLLLLLLXLLLLLXUUUUUXNNNVKK",
    "KKKVNUULLILLLLLLILLLLLXLLLLLLLLXLLLLXUUUUUXNNVKKK",
    ".KKVNUUULLILLLLIXILLLLLXLLLLLLXXXLLUXUUUUUNXNVKK.",
    ".KKVNFUUULILIIILXLIIIILXLLXXXXLLXXXXUXUUUXXXNVKK.",
    ".KKVNUFFFFIILLLLLXLLLLIIXXLLLLLLXUUUXXXXXUNNNVKK.",
    ".KKKVNUUUUILLLLLLXLLLLLLLXLLLLLLUXUUUUXUUNNNVKKK.",
    "..KKVNNUUUUIULLLLLXLLLLLLXLLLLUUUUXUUUXUNNNNVKK..",
    "..KKKVNUUUUIUUULLLXLLLLLLLXLUUUUUUXUUUUXNNNVKKK..",
    "...KKVNNUIIIIIIUUUUXLLLLUUUXUUUUUUXXXUUXNNNVKK...",
    "...KKKVNIUUUUUUIIIIXXXXXUUUXUUXXXXXUUXXNXNVKKK...",
    "....KKVVNNUUUUUUUUUXUUUUXXXXXXUUUXUUUNNXNVVKK....",
    "....KKKVNNNUUUUUUUXUUUUUUUUXUUUUUXUUNNNNNVKKK....",
    ".....KKKVNNNNUUUUUXUUUUUUUXUUUUUXUNNNXNNVKKK.....",
    "......KKKVNNNNUIIXXUUUUUUXUUUUUXUNXXXNNVKKK......",
    ".......KKKVVNIINNUUXXXUUXUUXXXXXXXNNNVVKKK.......",
    "........KKKVVNNNNNNNNUXXXXXNNNNNNNNNVVKKK........",
    ".........KKKKVVNNNNNNNNNNNNNNNNNNNVVKKKK.........",
    "..........KKKKKVVNNNNNNNNNNNNNNNVVKKKKK..........",
    "............KKKKKVVVVNNNNNNNVVVVKKKKK............",
    "..............KKKKKKKVVVVVVVKKKKKKK..............",
    "................KKKKKKKKKKKKKKKKK................",
    "....................KKKKKKKKK...................."
  ] };

  const vine = { x: 9, y: -3, rows: [
    "......................KKKKKKK.",
    "..................KKKKVVVVIIVK",
    ".KKKK........KKKKKVVVLLLVNIIVK",
    "KVVVVKKKKKKKKVVVVLLLLNNNNNIIVK",
    "KVLLLLVVVVVVLLLLLNNNNNNNNNIIVK",
    "KVNNNNLLLLLLNNNNNNNNNNNNNNVVVK",
    "KVNNNNNNNNNNNNUNNNNNNNVVVVKKK.",
    "KVVVNNNNNNNNNNUNNNVVVVKKKK....",
    ".KKKVVVVVVVVVNUNNVVKKK........",
    "....KKKKKKKKVNUNNVK...........",
    "...........KVVUNNVK...........",
    "............KVUNNVK...........",
    "............KVNNNVK...........",
    "............KVVVVVK...........",
    ".............KKKKK............"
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const a = Math.sin(t * Math.PI / 30);
    paint(melon);
    bend(vine, (i, y) => (10 - y) * a * .19);
    if (t >= 5 && t < 38) {
      const k = (t - 5) * 2 + 10;
      melon.rows.forEach((row, j) => {
        const y = melon.y + j;
        for (let i = 0; i < row.length; ++i) {
          const c = row[i], x = melon.x + i;
          if (Math.abs(x + y - k) <= 2 && (c === "F" || c === "I" || c === "X")) dot(x, y, "W");
        }
      });
    }
    return canvas;
  };
})();
return melon_16bit;
},
function(){
const kiwifruit_16bit = (() => {
  // キウイフルーツ　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", H: "#713222",
    J: "#995126", O: "#c58139", T: "#daa355", Y: "#d3e541",
    I: "#edf58f", F: "#fffeca", N: "#498219", U: "#75b31a",
    L: "#add62d"
  };

  const slice = { x: -2, y: -2, rows: [
    "......................KKKKKKKKK......................",
    "..................KKKKKKKKKKKKKKKKK..................",
    "...............KKKKKKKKTTTTTTTKKKKKKKK...............",
    ".............KKKKKKTTTTTTTTTTTTTTTKKKKKK.............",
    "............KKKKTTTTTTTNNNNNNNTTTTTTTKKKK............",
    "...........KKKTTTTTNNNNUUUUUUUNNNNTTTTTKKK...........",
    ".........KKKKTTTNNNUUUUUUUUUUUUUUUNNNTTTKKKK.........",
    "........KKKKTTNNNUUUUUUULLLLLUUUUUUUNNNTTKKKK........",
    ".......KKKTTTNNUUUUULLLULLLLLULLLUUUUUNNTTTKKK.......",
    "......KKKTTTNNUUUFFLLLLLLLLLLFLLLLLUUUUNNTTTKKK......",
    "......KKTTNNNUUWWWFLLLLILLLLLFLLLLULLUUUNNNTTKK......",
    ".....KKKTNNNUUFWWWLLLLLIYDKYYFLLLLLLLLUUUNNNTKKK.....",
    "....KKKTTNNUUFFFFLLLLYYIYKKYDKYYLLLLLLLLUUNNTTKKK....",
    "...KKKTTNNUUFFFLLLLFYDKYIKKYKKYYYDKLLLLLLUUNNTTKKK...",
    "...KKTTNNUUUFFILDKYYFKKYIYYYKKYYKKKYLLLUUUUUNNTTKK...",
    "..KKKTTNNUULLLLIKKKYFKKYIYYYFYYYKKYYYFLLLLUUNNTTKKK..",
    "..KKTTNNUULLLLLYIKKYYFYYIYYYFYYIYYYYFYLLLLLUUNNTTKK..",
    ".KKKTTNNUULLLLYYYIIYYYFYFFFIIYIYYYYDKYYLLLLUUNNTTKKK.",
    ".KKTTNNUULLLLLDKKYYIYFFWWWFFFFIYYFKKKYYLLLLLUUNNTTKK.",
    ".KKTTNNUUUULFFKKKYYYFWWWWWWWFFFIFYKKYYYYIIUUUUNNTTKK.",
    ".KKTTNNUULLLLYFFYYYFWWWWWWWWWFFFIYYYYIIILLLLUUNNTTKK.",
    "KKKTTNNUULLLDKKYFFFWWWWWWWWWWWFFIIIIIKDKLLLLUUNNTTKKK",
    "KKTTNNUULLLLKKKYYYFWWWWWWWWWWWFFFIYYYKKKYLLLLUUNNTTKK",
    "KKTTNNUULLLLYYYYYYFWWWWWWWWWWWFFFIIYYYYYYLLLLUUNNTTKK",
    "KKTTNNUUUULLIIIIIIFFWWWWWWWWWFFFFIIFKDKFFLLUUUUNNTTKK",
    "KKTTNNUULLLLYDKKYYIFFWWWWWWWFFFFIIIYKKKYYLLLLUUNNTTKK",
    "KKTTNNUULLLLYKKKYYYFFFFWWWFFFFFFIIYYYYYYYLLLLUUNNTTKK",
    "KKTTTNNUULLLLYYYFFFIFFFFFFFFFFFIIIIIYYYYLLLLUUNNTTTKK",
    "KKTTTNNUULLLLFFFYYYYIFFFFFFFFFIIIYYYKDKYLLLLUUNNTTTKK",
    "KKOTTNNUULUFFYYKKYYYIIIIFFFIIIIIFYYYKKKIILULUUNNTTOKK",
    "KKJTTNNUUULLLLDKKYYIYYIIIIIIIIIYYFYYYYYLLLLUUUNNTTJKK",
    "KKHTTTNNUULLLLKKYIKKYYFYIIIIIYIYKKFFYYYLLLLUUNNTTTHKK",
    "KKKTTTNNUULLLLLYIDKKYFYYIYYYFYYIKDKYFYLLLLLUUNNTTTKKK",
    ".KKOTTTNNUULLLLIYKKYFKKYIKKYFKKYIKKYYFLLLLUUNNTTTOKK.",
    ".KKJTTTNNUUULULLLYYYFDKYIDKYFDKYIYYYLLFULUIINNTTTJKK.",
    ".KKHOTTTNNUUULLLLLLFYKKYIKKYFKKYYILLLLLLUIIINTTTOHKK.",
    ".KKKJTTTTNNUULLLLLLLLYYYIYYYYFYYLLLLLLLLIIINTTTTJKKK.",
    "..KKHOTTTNNNUUULLLLLLLLIYYYYYFLLLLLLLLUIIINNTTTOHKK..",
    "..KKKJOTTTNNNUUULLULLLLILLLLLFLLLLLULUIIINNTTTOJKKK..",
    "...KKHJOTTTTNNUUUULLLLLILLLLLLLLLLLUUUIINTTTTOJHKK...",
    "...KKKHJOTTTTNNUUUUULLLULLLLLULLLUUUUUNNTTTTOJHKKK...",
    "....KKHHJOTTTTNNNUUUUUUULLLLLUUUUUUUNNNTTTTOJHHKK....",
    "....KKKHHJOTTTTTNNNUUUUUUUUUUUUUUUNNNTTTTTOJHHKKK....",
    ".....KKKHHJOTTTTTTTNNNNUUUUUUUNNNNTTTTTTTOJHHKKK.....",
    "......KKKHHJOOTTTTTTTTTNNNNNNNTTTTTTTTTOOJHHKKK......",
    ".......KKKHHJJOOTTTTTTTTTTTTTTTTTTTTTOOJJHHKKK.......",
    "........KKKHHHJJOOOTTTTTTTTTTTTTTTOOOJJHHHKKK........",
    ".........KKKKHHHJJJOOOOTTTTTTTOOOOJJJHHHKKKK.........",
    "..........KKKKHHHHHJJJJOOOOOOOJJJJHHHHHKKKK..........",
    "............KKKKHHHHHHHJJJJJJJHHHHHHHKKKK............",
    ".............KKKKKKHHHHHHHHHHHHHHHKKKKKK.............",
    "...............KKKKKKKKHHHHHHHKKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKK..................",
    "......................KKKKKKKKK......................"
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    paint(slice);
    if (t < 36) {
      for (let i = 0; i < 8; ++i) {
        const a = (t - i) * .146 - 3.2;
        const x = 24 + Math.round(Math.cos(a) * 17);
        const y = 22 + Math.round(Math.sin(a) * 16);
        if (i <= t && t - i < 30) disk(x, y, i > 4 ? 0 : 1, i < 3 ? "W" : "F");
      }
    }
    return canvas;
  };
})();
return kiwifruit_16bit;
},
function(){
const onion_16bit = (() => {
  // 玉ねぎ　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#702e1b", J: "#9f471c",
    O: "#c56925", T: "#e18c35", G: "#ffb952", I: "#ffda83",
    F: "#fff0ba"
  };

  const onion = { x: -2, y: 4, rows: [
    "....................KKKK........................",
    "...................KKKKKKKK.....................",
    "..................KKKHHKKKKK....................",
    ".................KKKHHJJHHKKKK..................",
    ".................KKHHJOOJJHKKKK.................",
    "................KKKHJOTTOOJHHKKK................",
    "...............KKKHJJTGTTTTJHHKKKK..............",
    ".............KKKKHJJTGGGGOTTJJHKKKKK............",
    "...........KKKKKHJJTTGGGGOOTOJJHHKKKKK..........",
    ".........KKKKKHJJOOTGIIIIOOGJOJJJHHKKKKK........",
    "........KKKKHHJJOOTGIIIIIIOOTJOOJJJHHKKKK.......",
    ".......KKKHHJJJOOOGIITFFIIIOGTJOOJJJJHHKKK......",
    "......KKKHHJJJTOOIIITTFFIIIOOGTJOOOJJJJHKKK.....",
    ".....KKKHHJJOTOOIIFFTFFIIIIOOGGJJJOOJJJJHKKK....",
    ".....KKHHJJOTOOOIFFTTFFIIIIOOOGTJJJOOOJJHHKK....",
    "....KKKHJJTTOOOIIFTTFFFIIIIOOOGGTJJJOOOJJHKKK...",
    "...KKKHJOTTOOOWWFFTTFFFIIIIOOOGGTTJJJOOOJJHKKK..",
    "..KKKHJOOTTOOWWWFTTFFFFIIIIOOOGGGTJJJJOOJJJHKK..",
    "..KKHJJOTTOOOWWFFTTFFFIIIIIIOOOGGTTJJJOOOJJHKKK.",
    ".KKKHJOOTOOOWWWFTTFFFFIIIIIIOOOGGGTJJJJOOJJJHKK.",
    ".KKHJJOTTOOWWWFFTTFFFIIIIIIIOOOGGGTGJJJOOOJJHKK.",
    ".KKHJOOTOOOWWFFTTTFFFIIIIIIIOOOIGGGGJJJJOOJJHKK.",
    ".KKHJOTTOOOOFFFTTTFFIIIIIIIIOOOIGGGGTJJJOOJJJKKK",
    "KKKHOOTGOOOOFFTTTTFIIIIIIIIIOOOIGGGTGJJJJOJJJHKK",
    "KKHJOTTGOOOIFFTTTTFIIIIIIIGIOOOOGGGTGJJJJOJJJHKK",
    "KKHJOTTGOOOIFFTTTFIIIIIIIIGIOOOOGGGTGJJJJOOJJHKK",
    "KKHJJOTTOOOIIFTTTIIIIIIIIIGIOOOOGGGTGJJJJOOJJHKK",
    "KKKHJOTTOOOIIITTTIIIIIIIIIGIOOOOGGGTTJJJJOOJJHKK",
    ".KKHJOOTOOOOIIITTIIIIIIIIIGIOOOOGGGTTJJJJOOJHHKK",
    ".KKHHJOTOOOOGIITTIIIIIIIIIGIOOOGGGGTTJJJOOOJHKKK",
    ".KKHHJOTTOOOOGGTTIIIIIIIIIGGOOOGGGGTTJJJOOJJHKK.",
    ".KKKHJJOTTOOOGGTTTIIIIIIIGGGOOOGGGTTTJJJOOJJHKK.",
    "..KKHHJJTTTTOOGTTTGIIIGGGGGGOOOGGTTTJJJJOJJHHKK.",
    "..KKKHJJJTTTTOGGTTTGGGGGGGGOOOGGGTTTJJJOJJJHKKK.",
    "...KKKHJJOOTTTTGGTTGGGGGGGGOOOGGTTTJJJOOJJHKKK..",
    "....KKHHJJOOTTTTTGTTGGGGGGGOOGGTTTTJJOOJJHHKK...",
    "....KKKHHJJOOOTTTTTTGGGGGGGOOGTTTTJJOOJJHHKKK...",
    ".....KKKHHJJOOOOTTTTTTTTTTOOTTTTOJJOJJHHHKKK....",
    "......KKKHHJJJOOOOTTTTTTTTOOTOOOOJJJJHHHKKK.....",
    ".......KKKKHHJJJOOOOOOTTTTOOOOOOJJJHHHKKKK......",
    "........KKKKKHHJJJOOOOOOOJJJJJJJJHHHKKKKK.......",
    "..........KKKKKHHHJJJJJJJJJJJJHHHHKKKKK.........",
    "............KKKKKKKTHHHHHHHHHHKKKKKKK...........",
    "..............KKKKTKKKKHTKKKKKTKKKK.............",
    "...............KKHKKKKKHKKKKKKKKK...............",
    "...............KKKKK.KKHKK...KKK................",
    "................KKK..KKKKK......................",
    "......................KKK......................."
  ] };

  const skin = { x: 13, y: -3, rows: [
    ".K...........KK.",
    "KHKK.......KKHHK",
    "KHHHKK...KKHHHHK",
    ".KHOOHKKKHHHOHK.",
    ".KHOGGOHHHOOOHK.",
    "..KHGGGOOOOJHHK.",
    "..KHOGGOOOOJHK..",
    "..KHHGGGOOJOHK..",
    "...KHOGIOOJHHK..",
    "...KHHGIGJOHHK..",
    "....KHOIGOOHHK..",
    "....KHOGIOOOHK..",
    "....KHOOIOOOHK..",
    "....KHHOIOOOHHK.",
    "....KHHOOOOOOHHK",
    ".....KHOOHHOOOHK"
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const phase = t * Math.PI / 26;
    paint(onion);
    bend(skin, (i, y) => Math.max(0, 12 - y) * (.14 * Math.sin(phase) + .065 * Math.sin(phase * 3)));
    return canvas;
  };
})();
return onion_16bit;
},
function(){
const cabbage_16bit = (() => {
  // キャベツ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#d0f087", F: "#f5ffba", V: "#16472c",
    N: "#2f8637", U: "#69b844", L: "#9bda5e"
  };

  const head = { x: 1, y: -1, rows: [
    "...................KKKKKKKKKKK...................",
    "................KKKKKKKKKKKKKKKKK................",
    "..............KKKKKKNNNNNNNNNKKKKKK..............",
    "............KKKKKNNULLLLLLLLLNNNKKKKK............",
    "..........KKKKKUUULLLLLLYYYLLLLNNNKKKKK..........",
    ".........KKKKUUULLLLYYYYYYYYYLLLLNNNKKKK.........",
    "........KKKUUULLLYFFYYYYYYYYYYYLLLLNNNKKK........",
    ".......KKKUUULLLFFUUUYYYYYYYUUUUUULLLNNKKK.......",
    "......KKKUUULLLFFFUUUUYYYYYUUUUUUUULLLNNKKK......",
    ".....KKKUUULLFFFFUUUUUUUYUUUUUUUUUUULLLNNKKK.....",
    "....KKKUUULLFFFFYYYYUUUUUUUUUUUUUUUUULLLNNKKK....",
    "....KKUUULLFFFNNNYYYYUUUUUUUUUUYYYUUULLLNNVKK....",
    "...KKKUULNNFFNUUUNNYYNUUUUUUUUNNYYYYUUUULNNKKK...",
    "...KKUULNNNUUUUUUUUNUUUUUUUUUNNNNYYYUUUUUUUNKK...",
    "..KKKUUNNUUUUUUUUUUUUUUUUUUNNNNNNNYYUUUUUUUNKKK..",
    "..KKUUNNUUUUUUUUUUUUUUUUUNNNNLLNNNNUUUUUUUUNNKK..",
    ".KKKUNNNNNUUUUUUUUUUUUNNNNNLLLLLLLNUUYUUUUUNNKKK.",
    ".KKVUULLNNNNNNYYYYYYYYYNNYLLLLLLLLUUYYUUUUULNVKK.",
    ".KKNUULLLYYYYYYYYYYYYYYYYYLLLLLLLLUYYUUUUUULNNKK.",
    ".KKNUULLLYYYYYYYYYYYYYYYYLLUUUUUUUYYYUUUUUULNNKK.",
    "KKKNULLLLYYYYYYYYYYYYYYYLUYYYYYYYYYYYUUUUULLNNKKK",
    "KKVNULLLLLLLYYYYYYYYYYYLYYYYYYYYYYYYUUUUULLNNNVKK",
    "KKVNULLLLLLLLLUULLLLLLUYYYYYYYYYYYYYUUULLLNNNNVKK",
    "KKVNUULLLLLLLLUUUULLUYYYYYYYYYYYYYUUUULLLLNNNNVKK",
    "KKVNUUUULLLLLLLUUUUYYYYYYYYYYYUUUUUUULLLLNNNNNVKK",
    "KKVNUUUUULLLLLLUUUYYYYYYYYYYYUUUUUULLLLLUNNNNNVKK",
    "KKVNNUUUUUULLLLUUUUYYYYYYYYYUUULLLLLLLLUNNNNNNVKK",
    "KKVNNUUUUUUUULLUUUUUUYYYYYYYLLLLLLLLLUUUNNNNNNVKK",
    "KKKNNNUUUUUUUULLUUUUUUYYYYYLLLLLLLLUUUUNNNNNNNKKK",
    ".KKVNNUUUUUUUUUUUUUUUUUYYYYLLLLLUUUUUUUNNNNNNVKK.",
    ".KKVNNNUUUUUUUUUUUUUUUUUUYUUUUUUUUUUUUNNNNNNNVKK.",
    ".KKVNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNNNVKK.",
    ".KKKVNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNNNVKKK.",
    "..KKVNNNNNUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNNNNVKK..",
    "..KKKVNNNNNUUUUUUUUUUUUUUUUUUUUUUUNNNNNNNNNVKKK..",
    "...KKVVNNNNNNUUUUUUUUUUUUUUUUUUUNNNNNNNNNNVVKK...",
    "...KKKVNNNNNNNNUUUUUUUUUUUUUUUNNNNNNNNNNNNVKKK...",
    "....KKVVNNNNNNNNNNNUUUUUUUNNNNNNNNNNNNNNNVVKK....",
    "....KKKVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVKKK....",
    ".....KKKVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVKKK.....",
    "......KKKVVNNNNNNNNNNNNNNNNNNNNNNNNNNNVVKKK......",
    ".......KKKVVVNNNNNNNNNNNNNNNNNNNNNNNVVVKKK.......",
    "........KKKVVVVNNNNNNNNNNNNNNNNNNNVVVVKKK........",
    ".........KKKKVVVVNNNNNNNNNNNNNNNVVVVKKKK.........",
    "..........KKKKKVVVVVNNNNNNNNNVVVVVKKKKK..........",
    "............KKKKKVVVVVVVVVVVVVVVKKKKK............",
    "..............KKKKKKKVVVVVVVKKKKKKK..............",
    "................KKKKKKKKKKKKKKKKK................",
    "....................KKKKKKKKK...................."
  ] };

  const right = { x: 16, y: 10, rows: [
    ".............................K.......",
    "............................KVK......",
    "...........................KVVVK.....",
    "...........................KVNVVK....",
    ".........................KKVNNNVVK...",
    ".......................KKVVNNNUNVK...",
    "....................KKKVVNNNNUUNNVK..",
    "..................KKVVVNNNNNNUUUNNVK.",
    ".................KVVVNNNNLNUUUUUNNVK.",
    ".................KVNNNNLLLUUUUUUNNK..",
    "................KVVNNLLLLUUUUUUUNVK..",
    "................KVNNLLLLLUUUUUUNNVK..",
    "...............KVVNNLLLLUUUUUUUNNVK..",
    "...............KVVNLLLLLUUULUUUNNK...",
    ".............KKVVNNLLLLLUULLUUUNVK...",
    "...........KKVVVNNLLLLLUULLUUUNNVVK..",
    ".........KKVVVNNLLLLLLLUULLUUUNNNVK..",
    "........KVVVNNLLLLLLLLLULLUUUUUNNNVK.",
    ".......KVVVNLLLLLLLLLLULLLUUUUUNNNVK.",
    ".......KVVLLLLLLLLLLLLLLLUUUULLUNNNVK",
    "......KVVLLLLLLLLLLLUULLLULLLUUNNNVK.",
    ".....KVVNLLLLLLUUUULULLLLLUUUNNNNVVK.",
    "....KVVNLLLLLLUUUUULLLLUUUUNNNNNNVK..",
    "....KVNNLLLLLUUUUUULLLUUNNNNNNNNVK...",
    "...KVVNNLLLLUUUUUUULLNNNNNNNNNNVVK...",
    "..KVVNNLLLUUUUUUUULLNNNNNNNNNVVVK....",
    "..KVVNNLLUUUUUUUUYYLNNNNNNVVVVKK.....",
    "..KVNNLLUUUUUUUYYYYYYNNNNVVVKK.......",
    ".KVVNNLUUUUUULYYYYNNNNNNVVVK.........",
    ".KVVNNUUUUUUYYYYLNNNNNNNVVK..........",
    ".KVNNNUUUULYYYYLNNNNNNNVVVK..........",
    ".KVNNNUULYYYYLLNNNNNNNNVVK...........",
    "KVNNNNNLYYYYLLNNNNNNNVVVVK...........",
    "KVNNNNNNYYLLNNNNNNNVVVVKK............",
    ".KKVNNNNNNLNNNNNNVVVVKK..............",
    "...KKVVNNNNNVVVVVVVKK................",
    ".....KKVVVVVVKKKKKK..................",
    ".......KKKKKK........................"
  ] };

  const left = { x: -1, y: 11, rows: [
    "....K..............................",
    "...KVKK............................",
    "...KVVVKK..........................",
    "..KVVNVVVKK...KKK..................",
    "..KVNNUNVVVKKKVVVK.................",
    ".KVVNUUUUNVVVVNNNVKK...............",
    ".KVNNUUUUUUNNNNUUUVVK..............",
    "KVVNULLLUUUUULLLUUUVVK.............",
    "KVNUUULLLLLLLLLLLUUNVVK............",
    ".KVNUULLLLLFFFFLLLUUNVK............",
    ".KVNUUULFFFFFFFLLLLUNVK............",
    "..KVNUULFFFFLLLLLLLUNVVK...........",
    "..KVNNUULLLLLLLLLLLUNNVK...........",
    "...KVNUULLLLLLLLLLLUUNVK...........",
    "...KVNNUULLLLLLLLLLLUNVKK..........",
    "...KVNNUUULLLLLLLLLLUNVVVK.........",
    "..KVNNUUUUULLLLLLLLLUNNNVVKK.......",
    "..KVNNUUULUULYYLLLLLUUUNNVVVK......",
    ".KVNNUULLLLLUYYYLLLLLLUUNNNVVK.....",
    ".KVNNULLLLLLLLYYYLLLLLLUUUNNVK.....",
    ".KVNNNULLLLLLLLYYYLLLLLUUUUNVK.....",
    "..KVNNUULLLLLLLLYYYLLLUULUUNVK.....",
    "..KVNNNUUULLLLLLLYYLLLUULUUNVK.....",
    "..KVVNNNNLLLLLLLLLYLYLUULUNNVK.....",
    "...KVNNNNNNNNUUUULLYYYLULUNNVK.....",
    "...KVVVNNNNNNNNUUULLYYYLLUNNVK.....",
    "....KKVVVNNNNNNNUUULLYYYLLUNNVK....",
    "......KKVVVNNNNNUUUULLYYLLLNNVK....",
    "........KKVNNNNNNUUUULLYYYYLNNVK...",
    ".........KVVNNNNNNUUUULLYYYYLLNVK..",
    "..........KVNNNNNNNNUUUULLYYYLLNVK.",
    "..........KVVNNNNNNNNNNNULLYYYNNVK.",
    "...........KKVVNNNNNNNNNNNLLYYUNNVK",
    ".............KKVVNNNNNNNNNNNLNNVVK.",
    "...............KKVVNNNNNNNNNNVVVK..",
    ".................KKVVVVVVVVVVVKK...",
    "...................KKKKKKKKKKK....."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const open = .5 - .5 * Math.cos(t * Math.PI / 30);
    paint(head);
    bend(right, (i, y) => (45 - y) * .095 * open, Math.round(1.5 * open));
    bend(left, (i, y) => (45 - y) * -.08 * open, Math.round(1.2 * open));
    return canvas;
  };
})();
return cabbage_16bit;
},
function(){
const cucumber_16bit = (() => {
  // きゅうり　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#afe756", F: "#deff92", V: "#073720",
    N: "#086134", U: "#15913c", L: "#56c335"
  };

  const fruit = { x: -2, y: -2, rows: [
    "...................................................KKKK....",
    "..................................................KKKKKKKK.",
    ".................................................KKKVVKKKKK",
    ".................................................KKVVLVVVKK",
    "........................................KKKKKKKKKKKVLUUUVKK",
    "......................................KKKKKKKKKKKKVLUUUVVKK",
    "....................................KKKKKVVVVVVVKVLUUUVVVKK",
    "..................................KKKKKVVVNNNNVVVLUUUVVKKKK",
    "................................KKKKKVVVNNNUUVVVUUUUVVKKKK.",
    "..............................KKKKKVVNNNULLLUUVVVUUUVKKK...",
    ".............................KKKKVVNNUULLLLLLLLUVVUVVKK....",
    "............................KKKVVNNUULLLLLLLLLLLUVVVNKKK...",
    "..........................KKKKVNNUULLLLLLLLLUUVVUUUVNVKK...",
    ".........................KKKKVNUULLLLLLLLLUUUUVVUUUNNVKK...",
    ".......................KKKKVVNULLLLLLLLLLLUUUUUUUUUNNVKK...",
    "......................KKKKVNULLLLLLLLUUUVVUUUUUUUUNNVVKK...",
    ".....................KKKVVUULLLLLLLLUUUUVVUUUUUUUNNNVKKK...",
    "....................KKKVNULLLLLLLUNNUUUUUUNNNUUNNNNNVKK....",
    "...................KKKVNLLLLLLLUUUNNUUNNNNNNVUNNNNNVKKK....",
    "..................KKKVNLLLLLLUUUUUUUNNNNNNVVNNNNNNVVKK.....",
    ".................KKKVNLLLLLLUUUUUUNNNNNNVVNNNNNNNVVKKK.....",
    "................KKKVNLLLLYYUUUUUUNNNNNNNNNNNNNNVVKKKK......",
    "................KKVNLLLLLNNUUUULLNNNNNNNNNNNVVVKKKKK.......",
    "...............KKKNLLLLLLNNUUNNNNNNNNNNNNVVVKKKKKK.........",
    "..............KKKVLLLLLUUUUUNNNNNNNNNNNVVVKKKKKK...........",
    ".............KKKVULLLLUUUUUNNNNNNNNNNVVVKKKKK..............",
    "............KKKVULLLLUUUUUNNNNNNNNNNVVKKKKK................",
    "...........KKKVULLLLLUUUUNNNNNNNNNVVVKKKK..................",
    "..........KKKVULLLLVVUUUNNNNNNNNVVVKKKK....................",
    ".........KKKVULLLLUVVUUUNNNNNVNVVKKKKK.....................",
    "........KKKVNLLLLLUUUUUNLLNNVNVVKKKK.......................",
    ".......KKKVNLLLLLUUUUUNNVVNVNNVKKK.........................",
    ".......KKVNULLLLUUUUUNNNVVVNNVKKK..........................",
    "......KKKVULLLLLUUUUNNNNNNVNVKKK...........................",
    ".....KKKVULLLLLUUUUNNNNNNVNVKKK............................",
    "....KKKVUULLLLUUUUNNNNNNVNVVKK.............................",
    "...KKKVNULLLYYUUUNNNNNNVNVVKKK.............................",
    "...KKVNULLLLNNUUUNNNNNNNNVKKK..............................",
    "..KKKVNLLLLLNNUUUUNNNNNNVKKK...............................",
    "..KKVNULLLLLUUUNVVNNNNNVKKK................................",
    ".KKKVNLLLLLUUUNNVVNNNNVKKK.................................",
    ".KKVNULLLLUUUUNNNNNNNVKKK..................................",
    "KKKVNULLLUUUUNNNNNNNVKKK...................................",
    "KKVNUULLLUUUNNNNNNNVVKK....................................",
    "KKVNNULVVUUNNNUNNNVVKKK....................................",
    "KKVNNULVVUUNNNNNNNVKKK.....................................",
    "KKKNNNUUUUNNNNNNNVKKK......................................",
    ".KKVNNUUUNNNNNNNVKKK.......................................",
    ".KKVNNNUUUNNNNNVKKK........................................",
    ".KKKNNNUNNNNNNVVKK.........................................",
    "..KKVNNNNNNNNVVKKK.........................................",
    "..KKKVVNNNNVVVKKK..........................................",
    "...KKKKVVVVKKKKK...........................................",
    "....KKKKKKKKKKK............................................",
    "......KKKKKK..............................................."
  ] };

  const gloss = { x: 8, y: 11, rows: [
    ".........................YY",
    ".......................YY..",
    ".....................YY....",
    "...................YY......",
    "...........................",
    "................YY.........",
    "...............YYY.........",
    "..............YYY..........",
    ".............YYY...........",
    "...........YYYY............",
    "..........FFYY.............",
    ".........FFF...............",
    "........FFF................",
    ".......FFF.................",
    "......FFF..................",
    ".....YFF...................",
    "....YYY....................",
    "...YYY.....................",
    "...YY......................",
    "..YYY......................",
    ".YYY.......................",
    "YYY........................",
    "YY........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const a = Math.sin(t * Math.PI / 26);
    const roll = Math.round(.75 * a);
    bend(fruit, (i, y) => (25 - y) * .055 * a);
    bend(gloss, (i, y) => (25 - y) * .055 * a + roll + 1, 1 + Math.round(.62 * Math.sin(t * Math.PI / 26 - 1)));
    return canvas;
  };
})();
return cucumber_16bit;
},
function(){
const daikon_16bit = (() => {
  // 大根　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#6f7784", A: "#9ab6c1", C: "#daebe1",
    W: "#fffef4", Y: "#cef78b", F: "#f3ffcc", V: "#13422f",
    N: "#297c33", U: "#4ab033", L: "#93d64a"
  };

  const left = { x: -1, y: 10, rows: [
    "...........K..........",
    ".....KK...KVK.........",
    "....KVVKKKVVVK........",
    "..KKVVNVVVVNVVK.......",
    ".KVVNNNNNVVNNVKK......",
    "KVVNNUUUUUUNNNVVKKK...",
    ".KVVNLLLUUUUUNNVVVVK..",
    "..KVVLLLLLUUUUUNNNNK..",
    "..KKVVNLLLLLUUUUUNVVK.",
    ".KVVNNNNULLLLLLUUUVVK.",
    "KVVNNNNNNNNLLLLLLUVVVK",
    ".KVVNNNNNNNNNNLLLLLVVK",
    "..KVVVNNNNNNNNNNLLLVK.",
    "...KKVVVVVVVVVVVVVVK..",
    ".....KKKKKKVVVVVVKK...",
    "...........KKKKKK....."
  ] };

  const middle = { x: 4, y: 0, rows: [
    "......K......K........",
    ".....KVK....KVK.......",
    "...KKVVVKK.KVVVK......",
    "..KVVVNVVVKVVNVVK.....",
    ".KVVNNNNVVVVNNNVVK....",
    ".KVVNNLLNNVNNNUNVVK...",
    ".KVNNNLYLNNNLUUNNVK...",
    "KVVNNNNLYUUNLUUNNVK...",
    "KVVVVVNLYLUULUUNNK....",
    ".KKKVVNNLYLLUUUNVK....",
    "....KVVNUYLLUUUNVK....",
    "....KVVNNLYLUUUNNVKK..",
    ".....KVNNULLLUUNNVVVK.",
    ".....KVVNNULLUUUNNVVVK",
    "......KVVNULLLUUNNVVVK",
    ".......KVVNULLLUUNNVK.",
    "........KVNUULLUUNNVK.",
    ".........KVNULLLUUNVK.",
    "..........KVNNLLUUVVK.",
    "...........KVVVNNNVK..",
    "............KKKVVVVK..",
    "...............KKKK..."
  ] };

  const right = { x: 20, y: -1, rows: [
    "......K........",
    "....KKVK.......",
    "...KVVVVK..KK..",
    "..KVVVNVVKKVVK.",
    "..KVNNNNVVVVVK.",
    "..KVNNNNNVVNVK.",
    "...KVNNNNNNNVVK",
    "...KVNNNLUUNNVK",
    "..KKVVNNLUUNNVK",
    ".KVVVVNLUUUNVK.",
    "KVVVNNNLUUUVK..",
    "KVNNNNLUUUUK...",
    "KVNNNNLUUUVK...",
    "KVNNNNLUUUVK...",
    ".KVNNLUUUUVK...",
    ".KVNNLUUUUVK...",
    ".KVNLNUUUNVK...",
    ".KVNLNUUUVK....",
    ".KVVVNUUUK.....",
    "..KVVVVVK......",
    "...KKVVK.......",
    ".....KK........"
  ] };

  const root = { x: 10, y: 11, rows: [
    "...........KKKKKKKKK............................",
    ".........KKKKKKKKKKKKK..........................",
    ".......KKKKKNNNNNNNKKKKK........................",
    ".....KKKKKNNUUULLLUUNKKKK.......................",
    "....KKKKNNUUULLLLYYLUNNKKKK.....................",
    "...KKKNNUUULLYYYYYYYYLUNKKKK....................",
    "...KKNNUULLYYYYFFFYYYYLUBBKKK...................",
    "..KKKNUULLYYYFFFFFYYYLLLUBBKKK..................",
    ".KKKNNULLLYYFFFFYYYYLLLLLABBKK..................",
    ".KKNNUULLYYFFFYYYYYLLLLLLCABKKK.................",
    "KKKNUULLYYYFFYYYYYLLLLLLLCABBKK.................",
    "KKNNULLYYYFFFYYYYLLLLLLLLWCABKKK................",
    "KKNULLLYYFFFYYYYLLLLLULLWWCCBBKK................",
    "KKBULLYYFFFYYYYLLLLLUWLLWWWCABKKK...............",
    "KKBUULYYFFYYYYLLLLLWWWWLWWWCAABKK...............",
    "KKBUULLYYYYYYYLLLUWWWWWWWWWAAABKK...............",
    "KKBUULLYYYYYYLLLUWWWWWWWWWAWCCBKK...............",
    "KKBUUULLYYYYYLLUWWWWWWWWWWWCCABKKK..............",
    "KKBBUULLYYYYLLWWWWWWWWWWWWCWCAABKK..............",
    "KKKBAUULLYYLLWWWWWWWWWWWWWWWCAABKK..............",
    ".KKBBAAULYLWWWWAWWWWWWWWWWWWCAABKK..............",
    ".KKKBAAACLWWWWAWCWWWWWWWWWWWWCABKK..............",
    "..KKKBAAACCWWAWCWWWWWWWWWWWWWCABKKK.............",
    "...KKKAAACCCAWCWWWWWWWWWWWWWWCAABKK.............",
    "....KKBAAACCCCWWWWWWWWWWWWWWWCCABKK.............",
    "....KKKBAAACCCCWWWWWWWWWWWWWWWCABKK.............",
    ".....KKKBAAACCCCWWWWWAWWWWWWWWACBKKK............",
    "......KKKBAAACCCCCWWAWCWWWWWWWWCABKK............",
    ".......KKKBBAACCCCCAWCWWWWWWWWWWCBKKK...........",
    "........KKKKBAAACCCCCWWWWWWWWWWWCABKK...........",
    ".........KKKKBAAACCCCCCWWWWWWWWWWCBKKK..........",
    "...........KKKBAAAACCCCCCCCWWWWWWCABKK..........",
    "............KKKBBAAAAACCCCCCCCCWWWCBKKK.........",
    ".............KKKKBBAAAAAAACCCCCCCCCCBKK.........",
    "..............KKKKKBBAAAAAAAAACCCCCCBKKK........",
    "................KKKKKBBBBAAAAAAAAACCCBKKKK......",
    "..................KKKKKKKBBBBAAAAAAAAABKKKKKKKK.",
    "....................KKKKKKKKKBBBBAAAAAAABKKKKKKK",
    "........................KKKKKKKKKBBBAAAAABKKBBKK",
    "............................KKKKKKKBBBBBAABBBKKK",
    "................................KKKKKBBBBBBBBKK.",
    "..................................KKKKKKKBBBKKK.",
    "....................................KKKKKKKKKK..",
    "........................................KKKKK..."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const a = t * Math.PI / 26;
    bend(right, (i, y) => (17 - y) * Math.sin(a - 2.3) * .15);
    bend(left, (i, y) => (24 - y) * Math.sin(a) * .16, Math.round(Math.cos(a)));
    bend(middle, (i, y) => (18 - y) * Math.sin(a - 1.2) * .14);
    paint(root);
    return canvas;
  };
})();
return daikon_16bit;
},
function(){
const eggplant_16bit = (() => {
  // なす　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21132e", W: "#f8efff", a: "#281459", f: "#321443",
    g: "#4b2297", h: "#7440d7", i: "#b68fff"
  };

  const eggplant = { x: 5, y: 5, rows: [
    "............KKKKK.................................",
    "........KKKKKKKKKKK...............................",
    ".....KKKKKKKKfffKKKKK.............................",
    "....KKKKKffffaaaffKKKKK...........................",
    "...KKKfffaggggaaaaffKKKK..........................",
    "...KKffaagggggggggaaffKKK.........................",
    "..KKKfaagggghhhggggaaafKKK........................",
    ".KKKfaggggghhhhhhhhgaaafKKK.......................",
    ".KKffgggghhhhhhhhhhhggaafKK.......................",
    "KKKfgggghhhhhhhhhhhhhggaaKKK......................",
    "KKfaagghhhhhhhhhhhhhhhhgafKKKK....................",
    "KKfaaagghhhhhhhhiiiiihhhgafKKKK...................",
    "KKKfaaggghhhhhhhhiiiiihhhgaffKKKK.................",
    ".KKfaaagggghhhhhhiiiiiihhhgaffKKKKK...............",
    ".KKfaaaagggghhhhhhiiiiiihhhgaaffKKKKKK............",
    ".KKfaaaaagggghhhhhhiiiiiihhhgaafffKKKKKKK.........",
    ".KKKfaaaaaggggghhhhhiiiiiihhgggaaffffKKKKKK.......",
    "..KKfaaaaaagggghhhhhiiiiiiiihhgggaafffffKKKK......",
    "..KKKfaaaaaggggghhhhhiiiiiiiiihhggggaaafffKKK.....",
    "...KKffaaaaggggghhhhhhiiiiiiiiiihhhgggaaaafKKK....",
    "...KKKfaaaaaggggghhhhhiiiiiiiiiiiihhhgggaaafKKK...",
    "....KKKfaaaaggggghhhhhhiiiiiiiiiiiiihhhggaaafKK...",
    ".....KKffaaagggggghhhhhhiiiiiiiiiiiiiihhgggafKKK..",
    ".....KKKfaaaaggggghhhhhhhhiiiiiiiiiiiiihhgggafKKK.",
    "......KKffaaagggggghhhhhhhhiiiiiiiiiiiihhgggaafKK.",
    "......KKKfaaagggggghhhhhhhhhhiiiiiiiiiiihhgggafKK.",
    ".......KKfaaaagggggghhhhhhhhhhhiiiiiiiiihhhggafKK.",
    ".......KKKfaaagggggghhhhhhhhhhhhhhiiiihhhhhggafKKK",
    "........KKfaaaggggggghhhhhhhhhhhhhhhhhhhhhhggaafKK",
    "........KKfaaaagggggggghhhhhhhhhhhhhhhhhhhhgggafKK",
    "........KKKaaaaggggggggghhhhhhhhhhhhhhhhhhggggafKK",
    ".........KKfaaaagggggggggghhhhhhhhhhhhhhghgggaafKK",
    ".........KKKaaaaagggggggggghhhhhhhhhhhhgghgggaafKK",
    "..........KKfaaaagggggggggggghhhhhhhhggghgggaaaKKK",
    "..........KKKfaaaaggggggggggggggggggggggggggaafKK.",
    "...........KKKfaaggggggggggggggggggggggggggaaafKK.",
    "............KKfaaggggggggggggggggggggggggggaaffKK.",
    "............KKKfaaggggggggggggggggggggggggaaafKKK.",
    ".............KKKfaaggggggggggggggggggggggaaaffKK..",
    "..............KKKfaaggaggggggggggggggggaaaaffKKK..",
    "...............KKffaaaaaagggggggghhhhaaaaaffKKK...",
    "...............KKKfffaaaaaaaaghhhhhhhaaaaffKKK....",
    "................KKKfffaaaaaaaahhhhaaaaaaffKKK.....",
    ".................KKKKfffaaaaaaaaaaaaaaaffKKK......",
    "..................KKKKKfffffaaaaaaaaffffKKK.......",
    "....................KKKKKfffffffffffffKKKK........",
    "......................KKKKKKKfffffKKKKKKK.........",
    "........................KKKKKKKKKKKKKKK...........",
    "............................KKKKKKK..............."
  ] };

  const cap = { x: -1, y: -1, rows: [
    "......KK..........................",
    "....KKKKKK........................",
    "..KKKKffKKKK......................",
    ".KKKffggffKKK.....................",
    "KKfghhhhgfffKK....................",
    "KKKfffgggggffKK...................",
    ".KKfffKKfgggfKKK......KK..........",
    ".KKKKKKKKfgggfKK..KKKKKKKK........",
    "..KKK..KKKfgggfKKKKKKfffKKKK......",
    "........KKKgggfKKffffffffffKKK....",
    ".........KKKgggfffghhgfffffffKK...",
    "........KKKKfgghhhhggggggfffffKK..",
    ".......KKKffgghhhggggggfffffffKK..",
    ".......KKfffhhhhgggffffKKffffffKK.",
    "......KKKffhhhhggfffffKKKKKKKffKK.",
    "......KKffghhgggffffKKKK..KKKKKKKK",
    "......KKffgggfgffffKKKK.......KKK.",
    "......KKfggggffffffKKK............",
    ".....KKffgggffKfffffKK............",
    ".....KKfffggffKKKfffKK............",
    "......KKffgffKKKKKfffKK...........",
    "......KKfffffKKKKKKKfKK...........",
    ".......KKfffKK...KKKKKK...........",
    ".......KKfffKK.....KKKK...........",
    "........KKfKK........K............",
    "........KKKKK.....................",
    ".........KKK......................",
    "..........K......................."
  ] };

  const glint = { x: 24, y: 19, rows: [
    "WW...................",
    ".WWW.................",
    "..WWW................",
    "...WWWW..............",
    "...WWWWWW............",
    "....WWWWWWW..........",
    ".....WWWWWWWW........",
    "......WWWWWWWWW......",
    "........WWWWWWWW.....",
    "..........WWWWWW.....",
    "............WWWWW....",
    "..................WWi",
    "..................WWi",
    "..................iii"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
    const wave = t * Math.PI / 28;
    const sway = Math.sin(wave);
    const drift = (i, y) => (10 - y) * .059 * sway;
    bend(eggplant, drift);
    bend(cap, drift);
    bend(glint, drift, Math.round(1.65 * Math.cos(wave)));
    return canvas;
  };
})();
return eggplant_16bit;
}
]);
