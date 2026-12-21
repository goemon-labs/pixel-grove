window.pixelBatch("541-16bit",[
function(){
const stationmaster_16bit = (() => {
  // 出発合図の駅長　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", H: "#733828", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", s: "#f39964", t: "#ffdab3",
    y: "#9b7d71"
  };

  const uniform = { x: -1, y: -1, rows: [
    ".................KKKKKKKKK................",
    ".........KKKKKKKKDDDDDDDDDKKKK............",
    ".......KKDDDDDDDDDaaaaaaaaaDDDKKKK........",
    "......KDDDabbbSSSbbbbbbGGGaaaaDDDDKK......",
    "....KKDDabSSSSSSSbbbbbYYYGGaaaaaaDDDK.....",
    "..KKDDaSSSSSSSSbbbbbbYYYDYGGaaaaaaaDK.....",
    ".KDDaabSSSSbbbbbbbbbHGYyyDGGHaaaaaDK......",
    "KDaabbbbbbbbbbbbaaaaHGDyyDDGHaaaaaDK......",
    "KDabbbbbbbbbaaaaaaaaHHGDDDGHHaaaaDK.......",
    ".KDaaaaaaaGGGGGGGGGGGHHGDGHHaaaaaDK.......",
    ".KDaGGGGGGGGGGGGGGGGGGHHHHHaaaaaDK........",
    ".KDDGGGGGGGDDDDDDDDDDDDHHHBBBBBBBBKK......",
    "..KDDDDDDDDDDBBBBBBBBBBBBBBBBBBBBBDDKK....",
    "..KDDDDDDDDDDBBBBBBBBBBBDDDDDDDDDDDDDDK...",
    "..KHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK....",
    ".KHHHHDDDDDDDDDDDIDDDDDDDDDDDDItKKK.......",
    ".KHHHtDDDDDDDDDKKKIDDDIIIKKWWKIttK........",
    ".KHHtttDDDDDDDKKWWKIDIIIIKKWWKIItK........",
    ".KHttttDDDDIIDKKWWKIIIIIIKKKKKIItK........",
    ".KtttsssDDtIIIKKKKKIIIIIIKKKKKIItK........",
    ".KtttsssDDttIIKKKKKIIIIIIKBBBKIttK........",
    ".KtttssstDttIIKBBBKIIIIIIIKKKIItK.........",
    "..KttttttttttIIKKKIIIIIIIIIPPPPtK.........",
    "...KtttttstPPPPPIIIIIIIIIIIPPPPK..........",
    "....KtttHssPPPPPIIIIIHHHHHIIttK...........",
    ".....KHHHHssttttIIIIIHHHHHIttK............",
    "......KHHHHssttttttIIIIIttttbK............",
    ".....KacHHHHHsstttttttttttccbaK...........",
    ".....KaccaHHHHHHHstttttWWDbbbbDKK.........",
    ".....KaccaaaaBHHHHHWMMMWWDbbbbbbDKK.......",
    ".....KaccaaaaaBBBWWWMMWWcDbbbbbbbbDK......",
    ".....KacaaaaaaaBBBWMMMWccDbbbbbbbbbDKK....",
    ".....KacaaaaaaaaBBBMMMMcBDDbbbbbbbbbbDKK..",
    ".....KacaaaaaaaaaBBMMMMcBDDDDbbbbbbbbbbDK.",
    ".....KacaaaaaaaaaBBBMMcBBBDDDDDbbbbbbbbbDK",
    ".....KacaaaaaaaaaaBBBMcBBcccDDDDbbbbbbbbDK",
    ".....KacaaaaaaaaaacGGBBBBcccbaDDDDbbbbbbDK",
    ".....KacaaaaaaaaaacGGBBBccccbaKDDDDDbbbbDK",
    ".....KabaaaaaaaaacccccBBcccbbaKKKDDDDDDDDK",
    "......KaaaaaaaaaaccGGcccccbbaK...KKDDDDDDK",
    "......KaaaaaaaaaaccGGccccbbaDK.....KKKKKK.",
    "......KaaaaaaaaabbbbbbbbbbaaDK............",
    "......KaaaaaaaaaaaaaaaaaaabaDK............",
    "......KDbbbbbbbaDKKDbbbbbbbaDK............",
    "......KDbbbbbbbaDKKDbbbbbbbaDK............",
    "......KDbbbbbbbaDKKDbbbbbbbaDK............",
    "......KDDDDDDDDaDKKDbbDDDDDDDDK...........",
    "......KDSSSSSSSDDKKDaDSSSSSSSSDK..........",
    ".....KDBBBBBBBBDDK.KDBBBBBBBBBDDK.........",
    ".....KKDBBBBBBDDKK.KKDBBBBBBBDDKK.........",
    "......KKDDDDDDDKK...KKDDDDDDDDKK..........",
    ".......KKKKKKKKK.....KKKKKKKKKK...........",
    "........KKKKKKK.......KKKKKKKK............"
  ] };

  const whistle = { x: 7, y: 22, rows: [
    "...............KKKKKK...",
    "..........KKKKKSSSSSSK..",
    "........KKAAASSWWWWCCSK.",
    ".......KACCCCCASAAAASSBK",
    "......KAACWWCCAASSSSSBK.",
    "......KAACCCCCAASBBBBK..",
    ".....KKAAAAAAAAASBDKK...",
    "...KKbGBAAAAAAASBBDK....",
    ".KKbbbGGBBAAASSBBDDK....",
    "KbbbbbGGbBBBBBBBDDDK....",
    "KbbbbbGGbbDBBBDDDDK.....",
    "KbbbbbGGDDDDDDDDKK......",
    "KbbbbbGGDDDDDDKK........",
    "KDDDDDDDDDDDKK..........",
    "KDDDDDDDDDKK............",
    "KDDDDDDDKK..............",
    ".KKKKKKK................"
  ] };

  const flag = { x: 30, y: 6, rows: [
    ".........KKK............",
    "........KOOOK...........",
    ".......KYYYGK..KK.......",
    ".......KHGGGHKKVVKK.....",
    "........KGGGVUUUNVVKK...",
    "........KVHUUULLLNNVVK..",
    "........KVULLLLLLNNNNVK.",
    ".......KTVULLLLUUNNNNVK.",
    ".......KTVUUUUUUUUNNNVK.",
    ".......KTVUUUUUUUUNNNVK.",
    ".......KTNUUUUUUUUUNNNK.",
    ".......KVNUUUUUUUUUNNNVK",
    ".......KVNUUUUUUUNNNNNVK",
    "......KTVNUUUNNVVVNNNNVK",
    "......KTVNNVVVVVVVVVNNVK",
    "......KTVVVVVVVKKKKVVVVK",
    "......KTVVVKKKK....KKVVK",
    "......KTTHK..........KK.",
    ".....KTTTHK.............",
    ".....KTTHHK.............",
    ".....KTTHK..............",
    ".....KTTHK..............",
    "....KKTTHK..............",
    "..KKAAASSK..............",
    ".KACCCCCASK.............",
    "KAACWWCCAASK............",
    "KAACCCCCAASBK...........",
    "KAAAAAAAAASBK...........",
    "KBAAAAAAASBBK...........",
    ".KBBAAASSBBK............",
    "..KBBBBBBBK.............",
    "...KTBBBKK..............",
    "...KTTHK................",
    "...KHHHK................",
    "....KKK................."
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
    const t = frame % 60;
    const k = (t + 29) % 60;
    const up = Math.max(0, Math.min(1, (k - 12) / 10, (53 - k) / 9));
    const blow = Math.max(0, Math.min(1, k / 9, (53 - k) / 8));
    paint(uniform);
    tilt(whistle, 9, 32, .65 * (1 - blow));
    tilt(flag, 36, 33, .54 * (1 - up) + up * .14 * Math.sin(.55 * k));
    if (k >= 8 && k < 17) shine(28, 23, 2);
    return canvas;
  };
})();
return stationmaster_16bit;
},
function(){
const mimicchair_16bit = (() => {
  // いたずら椅子　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce"
  };

  const feet = { x: 3, y: 30, rows: [
    "...KKKKK..........KKKKKKKK..........KKKKKK........",
    "..KHHHHHKKKKK....KHHHHHHHHK........KHHHHHHK.......",
    "..KHHHHHHHHHHK...KHHHHHHHHK........KHHHHHHK.......",
    "...KHHHHHHHHHK...KHHHHHHHK...KKKK...KOOOOHHK......",
    "...KOOOOOOOHK....KHHHHHHHKKKKHHHHK..KHOOOOHK......",
    "...KOOOOOOOHK....KHHHHTTHHHHHHHHHHK..KOOOOHHK.....",
    "...KHOOOOOHHK....KHHHHTTKHHHHHHHHHK..KHOOOOHK.....",
    "....KOOOOOHK.....KHHHTTTKKHHHHHHHHHK..KOOOOHHK....",
    "....KOOOOHHK.....KHHHTTK.KHHOOHHHHHK..KHOOOOHK....",
    "....KHOOOHK......KHHHTTK..KHOOOHHHHHK..KOOOOHHK...",
    "....KHOOHHK......KHHTTTK...KHOOOHHHHK..KHOOOHHK...",
    ".....KOOHHK......KHHTTK.....KHOOHHHHHKKHHOOHHK....",
    ".....KOOOHHK.....KHTTTK.....KHOOOHHHHKKHOOOHHK....",
    ".....KHOOHHK.....KHTTHHK.....KHOTTHHKKHHOOHHK.....",
    "....KHHOOHHK....KHHTTHHK....KHHHTTHK.KHHOOHHKKK...",
    "...KHHOOOOHHK...KHHHHHHHK...KHHTTTHKKHHOOOHHHHHKK.",
    "..KHHHOOOOHHK..KHHHHHHHHK..KHHHTTHK..KHOOOOOOHHHHK",
    ".KHHHOOOOHHK..KHHHHHKKKK...KHHTTTHKKK.KHHHHHHHHKK.",
    "KHHHHOOHHKK....KKKKK......KHHHTTHHHHHKKKHHHKKKK...",
    ".KHHOHHHK..................KHHTTHHHHHHHKKKK.......",
    "..KKHHKK....................KHHHHHHHHKK...........",
    "....KK.......................KHHHKKKK.............",
    "..............................KKK................."
  ] };

  const jaw = { x: 5, y: 27, rows: [
    "......................KKKKKKKKKKKKKKKK......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHK.....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKFKKKHKK...",
    ".....KKKKKKKKWKKKKKKKKKKKKKKKKKKKKFFKKKHHK..",
    "....KHKKKKKKWWKKKKRRRRRRRRRKKKKKKFFFKKKKHHK.",
    "...KHHKKKKKKWWWRRRRRRRRRRRRRRRRRRFFFFKKKKHHK",
    "..KHHHKKKKKWWWWRRRRRRRRRRRRRRRRRFFFFFKKJHHHK",
    ".KHHHHKKKKKWWWWWRRRRRRRRRRRRRRRRFFFKJJJTTHHK",
    "KHHJJJKKKKWWWWWWKKRRRRRRRRRKKKKKJJJTTTTJJHK.",
    ".KHHJJKKKKKKKKKKKKKKKKKKKKKKKJJTTTTJJJJJJHK.",
    ".KHHJJGGGGGGGGGGGGGGGGGGGGGGTTTJJJJJJJJHHHK.",
    "..KHHJGGGGGGGGGGGGGGGGGGGGGGGJJJJJJHHHHHKK..",
    "...KHJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHKKKK....",
    "...KHHJJJJJJJJJJJJJJJJJJJJJJHHHHHKKK........",
    "....KHHHHHHHHHHHHHHHHHHHHHHHHKKKK...........",
    ".....KKKKKKKKKKKKKKKKKKKKKKKK..............."
  ] };

  const seat = { x: 0, y: 0, rows: [
    "..............KKKKK...............................",
    "...........KKKOOOOOKK.............................",
    "..........KGGGGGGGGGOKKK..........................",
    ".......KKKGYYYYYYYGGGOHHKKK.......................",
    ".....KKHHGGYYYYYYYGGGGOHHHHK......................",
    "....KHHHOGGYYYYYGGGGGGGHHHHHK.....................",
    "..KKHHHOOGGGGGGGGGGGGGGGHHHHK.....................",
    ".KHHHHOOGGMMMMMMMMMMMMMGGHHHHK....................",
    "KHHHOOGGGMMMMEERREEEEEEMGGHHHK....................",
    "KHHOOGGGMMMEERRRRRREEEEMMGGHHHK...................",
    "KHHOGGGMMEEERRPPPRRRREEMMGGGHHK...................",
    ".KHOGGMEEERPPPPPPRRREEEEMMGGOHHK..................",
    ".KHHGGMEERRPPPPRRRRREEKKKMGGOHHK..................",
    ".KHHOGMMERRRRKKKRRREEKKWWKGGOHHK..................",
    ".KHHOGGMEERRKKWWKREEEKKWWKGGOHHK..................",
    ".KHHOGGMEERRKKWWKREEEKKKKKGGOHHK..................",
    "..KHHGGMMERRKKKKKEEEEKKKKKGGOHHK..................",
    "..KHHGGMMEERKKKKKEEEEKKKKKGGOHHK..................",
    "..KHHOGGMMERKKKKKEEEEKGGGKGGGHHK..................",
    "..KHHOGGMMERKGGGKEEEEEKKKMMGGOHK..................",
    "..KHHHGGMMERRKKKEEEEEEEEEMMGGOHK..................",
    "...KHHGGMMMERREEEEEEEEEEEMMGGOHK..................",
    "...KHHOGGMMEREEEEEEEEEEEEMMGGOHK...KKKKK..........",
    "...KHHOGGMMEEEEEEEEEEEEEEMMGGOHKKKKMMMMMKK........",
    "...KHHHGGMMMEEEEEEEEEEEEEMMMMMMMMMEEEEEEEMKKKK....",
    "...KHHHGGMMMEEEEEMMMMMEEEEEEEEEERRRRRRRRREEMHHK...",
    "....KHHGGGMMMMMEEEEEEERRRRRRRRRRRRRRRRRRRREEEMHK..",
    "....KHHOGGMMMEEEEERRRRRPPPPRRRRRRRRRRRRRRRRREEEMK.",
    "....KHHHGMMEEEERRPPPPPPPPPPRRRRRRRRRRRRRRRRRREEMK.",
    "....KHHMMEERRPPPPPPPPPPPRRRRRRRRRRRRRRRRRREEEEEMK.",
    "....KHMEERRRRPPPPPRRRRRRRRRRRRRRRRRRRREEEEEEEEEMHK",
    ".....KHMEERRRRRRRRRRRRRRRRRRRRRRREEEEEEWWWEEEEEMK.",
    ".....KHMEERRRRRRRRRRREEEEEEEEEEEEEEEWWWWWEEEMMMMK.",
    ".....KHHMEEEEEEEEEEEEEEEEEEEEEEEEEEEEWWWWMMMMMKK..",
    "......KHHEEEEEEWWWWWWEEEEFFFFFFEEEEMMWWWMMKKKK....",
    ".......KKMEEEEEEWWWWWEMMMMFFFFFMMMMMMMWWKK........",
    ".........KMMMMMMWWWWMMMMMMFFFFMMMMKKKKWK..........",
    "..........KKKKKKKWWWKKKKKKKFFFKKKK....K...........",
    "................KWWK......KFFK....................",
    ".................KWK.......KFK....................",
    "..................K.........K....................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 18, 1, 1);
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
    const jump = Math.max(0, Math.sin((t - 12) * Math.PI / 22));
    const y = -Math.round(6 * jump);
    const snap = Math.max(0, Math.min(1, (t - 4) / 11, (35 - t) / 6));
    tilt(feet, 25, 36, -.12 * jump, 0, y - Math.round(2 * jump));
    paint(jaw, 0, y);
    tilt(seat, 10, 32, -.31 * snap, 0, y - 3);
    return canvas;
  };
})();
return mimicchair_16bit;
},
function(){
const pufferfish_16bit = (() => {
  // まんまるハリセンボン　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", Z: "#10959a", b: "#2a56ae",
    n: "#bcf4ff"
  };

  const tail = { x: -1, y: 16, rows: [
    "...K...............",
    ".KKHKK.............",
    "KHHOHHKK...........",
    "KHHOOOHHK..........",
    ".KHHOOOHHKK........",
    ".KHHOOOOOHHK.......",
    ".KHHOOGGOOHHKK.....",
    ".KHHOOGGGGOOHHKK...",
    "..KHHOOGGGGOOHHHK..",
    "..KHHOOOOGGGGOOHHK.",
    "..KHHOOOOOGGGGOOHK.",
    "..KHHOOOOOOOGGOHHHK",
    "..KHOOOOOOGGGGHHHHK",
    "..KHOOOOGGGGGHHHHK.",
    "..KHOOGGGGGHHHHKK..",
    ".KHHOOGGGHHHHKK....",
    ".KHOOOOHHHHKK......",
    ".KHOOHHHHKK........",
    ".KHHHHHKK..........",
    "..KKKKK............"
  ] };

  const balloonFish = { x: 9, y: 7, rows: [
    ".................KKKKKKK....................",
    ".............KKKKJGGGGGJKKKK................",
    "...........KKJGGGGGGGGGGGGGJKK..............",
    ".........KKGGGGGGGGGGGGGGGGGGGKK............",
    "........KJGGGGGGGJJJGGGGGGGGGGGJK...........",
    ".......KGGGGGGGGJJJJJGGGGGGGGGGGGK..........",
    "......KGGGGGGGGJJJJJJJGGGGJGGGGGGGK.........",
    ".....KGGGGGGGGGGJJJJJGGGGJJJGGGGGGGK........",
    "....KGGGGOHHGGGGGJJJGGGGJJJJIIIGGGGGK.......",
    "...KOGGGOOOHHGGGGGGGGGGGGJIIIIIIIGGGHK......",
    "...KGGGOOOOOHHGGGGGGGGGGGIIIIIIIIIGGGK......",
    "..KOGGGHOOOHHHGGGGGGGGGGIIIIKKKKKIIGGJK.....",
    "..KGGGGHHOHHHHGGGGGGGGGGIIIKKKKWWKIGGGK.....",
    ".KOGGGGGHHHHHGGGGHGGGGGGIIIKKKKWWKIGGGHK....",
    ".KOGGGGGGHHHGGGGHHHGGGGIIIIKKKKKKKIIGGJK....",
    ".KGGGOGGGGGGGGGHHHHHGGGIIIIKKKKKKKIIGGGK....",
    ".KGGOOOGGGGGGGGGHHHGGGGIIIIKKKKKKKIIGGGKK...",
    "KHGOOOOOGGGGGGGGGHGGGGGGIIIKKKKKKKIIPPPPPK..",
    "KHGGOOOGGGGGIIIIGGGGGGGGIIIKZZZZZKIPPPPPPPK.",
    "KHGGGOGGIGGGGGOOIIIIIIGGIIIIKKKKKIHPPPPPPPHK",
    "KHJGIIFYYYYYYYGGOOFIIIIIIIIIIIIIIIHPPPHHHHHK",
    "KHIFFFGYYYYYYYGGGOOFFFFIIIIPPPPPIFHHPPPPPHHK",
    ".KJIFGGYIIIIYYGGGGOHFFFFFFFPPPPPFFFHHHHHHHK.",
    ".KHIFHGGIIIIIIIIGOOHFWWWWWFFFFFFFFFFFHHHKK..",
    ".KHJIHHGGGGIIIIIOOHHWWWWWWWWWWFFFFFFFFHK....",
    ".KHJIFHHHGGGGGOOHHHWWWWWWWWWWWWWFFFFFIHK....",
    "..KHJIFHHHHHHHHHHHWWWWWWWWWWWWWWFFFFIHK.....",
    "..KHHIFFFFHHHHHWWWWWWWWWWWWWWWWWWFFIIHK.....",
    "...KHJIFFFFFFFFWWWWWWWWWWWWWWWWWFFIIHK......",
    "...KHHIFFFFFFFFWWWWWWWWWWWWWWWWWFIIHHK......",
    "....KHHIFFFFFFFFFWWWWWWWWWWWWWFFIIIHK.......",
    ".....KHIIIFFFFFFFFFFFWWWWWFFFFFIIIHK........",
    "......KHIIIIFFFFFFFFFFFFFFFFFIIIIHK.........",
    ".......KHHIIIIFFFFFFFFFFFFFIIIIHHK..........",
    "........KKHIIIIIIIIFFFFFFIIIIHHKK...........",
    "..........KHHIIIIIIIIIIIIIIHHHK.............",
    "...........KKKHIIIIIIIIIIHHKKK..............",
    "..............KKKKHHHHHKKKK.................",
    "..................KKKKK....................."
  ] };

  const spine = { x: -4, y: -8, rows: [
    "....K....",
    "...KHK...",
    "...KHK...",
    "..KHIHK..",
    "..KHIHK..",
    ".KHIIIHK.",
    ".KHIIIHK.",
    "KHIIIIHHK",
    "KHHHHHHHK",
    ".KKKKKKK."
  ] };

  const bubble = { x: -4, y: -4, rows: [
    "...bbb...",
    "..bZZZb..",
    ".bnnbbZb.",
    "bZnnb.bZb",
    "bZbb..bZb",
    "bZb...bZb",
    ".bZbbbZb.",
    "..bZZZb..",
    "...bbb..."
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
    const t = frame % 72;
    const k = (t + 28) % 72;
    const puff = Math.max(0, Math.min(1, (k - 6) / 19, (59 - k) / 17));
    const scale = .62 + .38 * puff;
    tilt(tail, 14, 26, .24 * Math.sin(k * Math.PI / 9), Math.round(6 * (1 - puff)));
    if (puff > .22) {
      for (let i = 1; i < 13; i++) {
        const a = i * Math.PI / 7;
        if (Math.abs(Math.cos(a)) > .95 || Math.abs(Math.sin(a)) > .94) continue;
        const r = 18 * scale - Math.round(7 * (1 - puff));
        tilt(spine, 0, 0, a, 29 + Math.round(Math.sin(a) * r), 26 - Math.round(Math.cos(a) * r));
      }
      paint(spine, 29, 27 - Math.round(scale * 18));
      tilt(spine, 0, 0, Math.PI, 29, 25 + Math.round(scale * 18));
    }
    const sx = .89 + .11 * puff;
    for (let y = -19; y <= 19; y++) {
      const row = balloonFish.rows[Math.round(y / scale) + 26 - balloonFish.y];
      if (!row) continue;
      for (let x = -20; x <= 24; x++) {
        const c = row[Math.round(x / sx) + 29 - balloonFish.x];
        if (c) dot(29 + x, 26 + y, c);
      }
    }
    for (let i = 0; i < 2; i++) {
      const age = k - 41 - i * 8;
      if (age >= 0 && age < 16) paint(bubble, 54 + Math.round(2 * Math.sin(age * .4)), 26 - age);
    }
    return canvas;
  };
})();
return pufferfish_16bit;
},
function(){
const healingcharm_16bit = (() => {
  // 白羽の護符　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    W: "#fffefd", M: "#7e1933", R: "#f43c49", P: "#ff8980",
    H: "#733828", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", V: "#154336", N: "#237942", U: "#4db349"
  };

  const knot = { x: 12, y: 0, rows: [
    ".......KKKKK.........KKKKK.......",
    "....KKKRRRRRKKK...KKKRRRRRKKK....",
    "...KMRRRRRRRRRMK.KMRRRRRRRRRMK...",
    "..KRRRRMMMMMRRRRKRRRRMMMMMRRRRK..",
    ".KMRRMMKKKKKMMRRMRRMMKKKKKMMRRMK.",
    ".KRRMKK.....KKMGGGMKK.....KKMRRK.",
    "KMRRK........KYYYGGK........KRRMK",
    "KMRRK.......KYYYYYGGK.......KRRMK",
    "KMMRRKK....KHGYYYGGGHK....KKRRMMK",
    ".KMRRRRKKKKKHGGGGGGGHKKKKKRRRRMK.",
    ".KMMMRRRRRRRHHGGGGGHHRRRRRRRMMMK.",
    "..KMMMMRRRRRMHHGGGHHMRRRRRMMMMK..",
    "...KMMMMMMMMMRHHHHHRRMMMMMMMMK...",
    "....KKKMMMMMRRRHHHMRRRMMMMKKK....",
    ".......KKKRRRRMMMMMMRRRMKK.......",
    "........KRRRRMMMMKMMMRRRMK.......",
    ".......KRRRMMMMMK.KMMMRRRMK......",
    "......KRRRMMMMMK...KMMMRRRMK.....",
    ".....KRRRMMMMKK.....KMMMRRRMK....",
    "....KRRRMMMMK........KMMMRRRMK...",
    "....KRRMMMMK..........KMMMRRMK...",
    "....KMMMMMK............KMMMMMK...",
    "....KMMMMK..............KMMMMK...",
    ".....KKKK................KKKK...."
  ] };

  const wing = { x: -1, y: 13, rows: [
    "...............KKK...",
    "..............KRRRK..",
    ".............KPPPRRK.",
    "...........KKMPPPRRMK",
    ".........KKBBMPPPRRMK",
    "........KBBBAMMRRRMMK",
    "........KBAWWWMMMMMK.",
    ".......KBBWWWWSMMMBK.",
    ".......KBWWWWSWWWABBK",
    "......KBBWWWWSWWWWBBK",
    "......KBAWWWSWWWWWBBK",
    ".....KBBWWWWSAWWWWBK.",
    ".....KBAWWWSAAWWWBBK.",
    "....KBBAWWWSAAWWWBK..",
    "....KBBAWWSAAWWWBK...",
    "....KBBWWASAWWWWK....",
    ".....KBWASAWWWWBK....",
    ".....KBBASAWWWWKK....",
    ".....KBASAWWWWBBBK...",
    ".....KBASWWWWWBBK....",
    "....KBASWWWWWBBK.....",
    "....KBASWWWAABBK.....",
    "...KBASWWAAABBK......",
    "...KBAWAAAABBK.......",
    "..KBAAAAABBBK........",
    "..KBAAABBBKK.........",
    ".KBAABBBKK...........",
    ".KBBBKKK.............",
    "KBBKK................",
    ".KK.................."
  ] };

  const bag = { x: 8, y: 12, rows: [
    "..........KKKKKKKKKKKKKKKKKKKK..........",
    ".........KKKKKKKKKKKKKKKKKKKKKK.........",
    "........KKKVVVVVVVVGGGVVVVVVVKKK........",
    ".......KKKVVNNNNNNYYYGGNNNNNVVKKK.......",
    ".....KKKKVVNUUUUUHYYYGGHUNNNNVVKKKK.....",
    "....KKKKVNNUUUUUUHYYYGGHUUNNNNNVKKKK....",
    "...KKKVVNNUUUUUUUHHGGGHHUUUUNNNNVVKKK...",
    "..KKKVVNNGGGGGGGGGHHHHHGGGGGGGGNNVVKKK..",
    ".KKKVNNNUGGGGGGGGGGHHHGGGGGGGGGNNNNVKKK.",
    ".KKVNNOOOOOOOOOOOOOOOOOOOOOOOOOOOONNVKK.",
    ".KKVNNOOOOOOOOOOOOOOOOOOOOOOOOOOOONNVKK.",
    ".KKVNUUYUUUUUUUUUUUNNNNNNNNNNNNNGNNNVKK.",
    ".KKVNUUYUUUUUUUUUNNNNNNNNNNNNNNNGNNNVKK.",
    ".KKVNUUYUUUUUUNNNNNNNNNNNNNNNNNNGNNNVKK.",
    ".KKVNUUYUUUUUNNNNNNNNNNNNNNNNNNNGNNNVKK.",
    ".KKVNUUYUUUUUNNNNNNNNNNNNNNNNNNNGNNNVKK.",
    ".KKVNUUYUUUUUNNNNNNNNNNNNNNNNNNNGNNNVKK.",
    ".KKVNUUYUUUUUNNNNNNNNNNNNNNNNNNNGNNNVKK.",
    ".KKVNUUYUUUUNNNNNNNNNNNNNNNNNNNNGNNNVKK.",
    ".KKVNUUYUUUUNNNNNNNNNNNNNNNNNNNNGNNNVKK.",
    ".KKVNUUYUUUUNNNNNNNNNNNNNNNNNNNNGNNNVKKK",
    "KKKNNUUYUUUUNNNNNNNNNNNNNNNNNNNNGNNNVVKK",
    "KKVNUUUYUUUUNNNNNNNNNNNNNNNNNNNNGNNNVVKK",
    "KKVNUUUYUUUUNNNNNNNNNNNNNNNNNNNNGNNNVVKK",
    "KKVNUUUYUUUUNNNNNNNNNNNNNNNNNNNNGNNNVVKK",
    "KKVNUUUYUUUUNNNNNNNNNNNNNNNNNNNNGNNNVVKK",
    "KKVNUUUYUUUNNNNNNNNNNNNNNNNNNNNNGNNNVVKK",
    "KKVNUUUYUUUNNNNNNNNNNNNNNNNNNNNNGNNNVVKK",
    "KKVNUUUYUUUNNNNNNNNNNNNNNNNNNNNNGNNNVVKK",
    "KKVNUUUYUUUNNNNNNNNNNNNNNNNNNNNNGNNNVVKK",
    "KKVNUUUYUNNNNNNNNNNNNNNNNNNNNNNNGNNNVVKK",
    "KKVNUUNNNNNNNNNNNNNNNNNNNNNNNNNNNTTNVVKK",
    "KKVNNNTTNNNNNNNNNNNNNNNNNNNNNNNNTTTNVVKK",
    "KKVVNNTTTTNNNNNNNNNNNNNNNNNNNNNTTTNNVVKK",
    "KKKVVVNTTTTTNNNNNNNNNNNNNNNNNNTTTNNVVKKK",
    ".KKKKVVNNTTTTTTTTTTTTTTTTTTTTTTTNNVVKKK.",
    "..KKKKVVVNNTTTTTTTTTTTTTTTTTTTTNVVVKKK..",
    "....KKKVVVVVVVVVVVVVVVVVVVVVVVVVVKKKK...",
    ".....KKKKVVVVVVVVVVVVVVVVVVVVVVVKKKK....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const petal = { x: -4, y: -12, rows: [
    "....H....",
    "..HHHHH..",
    ".HHHGHHH.",
    ".HGYYGGHH",
    ".HGYYGGHH",
    "HHGYYGGHH",
    "HHGYYGGHH",
    ".HHYYGGHH",
    ".HHGGGHH.",
    "..HHGGHH.",
    "..HHGHH..",
    "...HHH...",
    "....H...."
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
    const a = t * Math.PI / 30, sway = .135 * Math.sin(a);
    paint(knot);
    tilt(bag, 28, 16, sway);
    tilt(wing, 15, 17, .19 * Math.sin(a - .84));
    const x = 28 - Math.round(17 * Math.sin(sway));
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * .4 + sway;
      tilt(petal, 0, 0, angle, x, 34);
      if (t >= i * 10 && t < 8 + i * 10) {
        const u = x + Math.round(8 * Math.sin(angle)), v = 34 - Math.round(8 * Math.cos(angle));
        shine(u, v, 2);
      }
    }
    disk(x, 34, 3, "O");
    disk(x, 33, 2, "Y");
    return canvas;
  };
})();
return healingcharm_16bit;
},
function(){
const crabcroquette_16bit = (() => {
  // かにクリームコロッケ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    I: "#ffdf9e", F: "#fff2ce", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55"
  };

  const plate = { x: -1, y: 3, rows: [
    ".................................KKK...................",
    ".........................K.....KKHHHKKKK...............",
    "..............K.........KVKKKKKHOOOHHHHHKKK............",
    ".............KVKK.....KKVVVNHHOOOTTTTOOHHHHK...........",
    ".............KVVVKK..KVVVHHHOOOTTTTTTTTTOJHHK..........",
    "............KVNNVVVKKVVHHHOOTTTTTTTTTTTTOOJHHK.........",
    "............KVNNNNVVHHHHOOTTTTGGGTTTTTTTOOOJHHK........",
    "...........KVVNNNUHHHHOTTIIIIGGGGTTTTTTTOOOJJHKK.......",
    "........KKKKVVNNNHHHOTTTTIIIIGGTTTTTTTTOOOOOJJHVK......",
    "....KKKKVVVVVNNNUHOTTTGGGGGGTTTTTTTTTTTOOOOOJJJHK......",
    "...KVVVVVVVVVNNNHJTTGGGGGGTTTTTJJJTTTTTOOOOJJJJHK......",
    "...KVNNNNVVVVNNHJOTTGGGTTTTTTTTJJJTTTTGGGOOJJJJHK......",
    "....KVNUUNNNNNHHJTTTTTTTTTTTTTTTTTTTOOGGGOJJJJJHK......",
    "....KVNLLUUUUNHJOTTTTTTTTTTTTTTTTTOOOOOOOOJJJJHK.......",
    ".....KVLLLUUUHJJTTTTTTTTTTTTTTTTOOOOOOOOOJJJJJHK.......",
    ".....KVNLLLUHJJOOOOTTTTTTTTTTTOOOOOOOOOOTTTTJJHK.......",
    "...KKVVVNLLLUHJJOOOOOOOHHHTTOOOOOOOOOOJJTTTTJHHK.......",
    "..KVVVVVNNLLLUHJJOOOOOOHHHOOOOOOOOOOJJJJJJJHHVVVKK.....",
    ".KVNNNNNNUULLLHHJJOOOOOOOOOOOOOOOOJJJJJJJHHUNVVVVVK....",
    "..KVNUUUUUUULLUHHJJOOOOOOOOOOOOOJJJJJJJHHUUNNVVVVVVK...",
    "..KVNNUUUUUULLLUHJJJOOOOOOOOOOJJJJJJJHHUUUUNVVVNNNVK...",
    "..KAVNNUUUUUULLLUHJJJJJOOOOOJJJJJJJHLLUUUUUNNNNNNVWAK..",
    "..KCVVNNUUUUUULLLHHJJJJJJJJJJJJJJHULLUUUUUUNNNNNNVWCK..",
    ".KAWWVNNNUUUUUULLLHHJJJJJJJJJJJHUUUUUUUUUUUNNNNNVWWWAK.",
    ".KCWWVVNNNUUUUUULLUHHHHHHHHHHHUUUUUUUUUUUUUNNNNVVWWWCK.",
    "KACWWWVNNNNUUUUUUUUUUUUUUUUNNNNNNNNNNNNNNNNNNNVVVWWWCAK",
    "KACWWWVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVCWWWCAK",
    "KACWWWCVVVVVVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVCWWWCAK",
    "KACCWWWCWWWWWWWWWVVVVVVVVVVVVVVVVVVNNNNNNNNNVVVCWWWCCAK",
    "KAACWWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVVVVVVVVVVCWWWCAAK",
    "KBACCWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWWCCABK",
    ".KAACWWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWWWCAAK.",
    ".KBACCWWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWWWCCABK.",
    "..KAACCWWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWWWCCAAK..",
    "..KBAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAABK..",
    "...KBAACCWWWWWWCWWWWWWWWWWWWWWWWWWWWWWWCWWWWWWCCAABK...",
    "....KBAACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAABK....",
    ".....KBBAACCCWWWWWWWWWWCWWWWWWWCWWWWWWWWWWCCCAABBK.....",
    "......KKBAAACCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCAAABKK......",
    "........KBBAAACCCCWWWWWWWWWWWWWWWWWWWCCCCAAABBK........",
    ".........KKBBBAAAACCCCCWWWWWWWWWCCCCCAAAABBBKK.........",
    "...........KKKBBBAAAAAACCCCCCCCCAAAAAABBBKKK...........",
    "..............KKKBBBBBBAAAAAAAAABBBBBBKKK..............",
    ".................KKKKKKBBBBBBBBBKKKKKK.................",
    ".......................KKKKKKKKK......................."
  ] };

  const leftHalf = { x: 6, y: 18, rows: [
    "..........KKK...........",
    "........KKHHHKKKK.......",
    ".......KHHOTJJHHHKKK....",
    ".....KKHOTTTTTOOJJIHK...",
    "....KHOOTTTTGGGTIIIFIK..",
    "...KHOTTTTTTGGGTIIFFFK..",
    "..KHJTIIIIITTTTIIFFFFFK.",
    "..KHOTIIIIITTTTIIFFFFFK.",
    ".KHJTTTTTTTTTTTIFFFFFFFK",
    "KHJOTTTTTTTTTTIIFFFFRRFK",
    "KHJTTTTTTTTTTTIIFFFRRRFK",
    "KHJTTTTTTTTTTTIIFRRRRFFK",
    "KHJOTTTTJJJJTOIIRRRRFFFK",
    ".KHOOTTTJJJJOOIIRRFFFFIK",
    ".KHOOOTTOOOOOOOIIFFFFFK.",
    ".KHJOOOOOOOOOOOIIIFFFIK.",
    ".KHJJOOOOOOOOOOIIIIFIIK.",
    "..KHJJJOOOOOOJJJIIIIIHK.",
    "...KHJJJOOJJJJJJIIIIIK..",
    "....KHJJJJJJJJJJJHIHHK..",
    ".....KHJJJJHHHHHHKKKK...",
    "......KHHHHKKKKKK.......",
    ".......KKKK............."
  ] };

  const rightHalf = { x: 23, y: 19, rows: [
    ".KKKKKKKKKKKKKK........",
    "KHHHHHHHHHHHHHHKK......",
    ".KJTTTTTTTTTTTOHHK.....",
    ".KHTTGGGGGGGTTTOJHKK...",
    "..KIIGGGGGGGTTTTOJJHK..",
    "..KIITTTTTTTIIITTOJJHK.",
    "..KIITTTTTTTIIITOOOJHK.",
    "..KIIITTTOOOTTTTOOOJHK.",
    "...KIITTTOOOTTTOOOOJHK.",
    "...KIITTTOOOTTTJJOOJJHK",
    "...KIITTTTTTTTOJJOOJJHK",
    "...KIIIOOOOOOOOJJOOJJHK",
    "...KHIIOOTTTTOOOOOJJJHK",
    "...KHIIOOTTTTOOOOJJJHHK",
    "...KHIIOOOOOOOOJJJJHHK.",
    "...KJJJJJJOOOOJJJHHHK..",
    "..KHJJJJJJJJJJJJHHKK...",
    "..KHJJJJJJHHHHHHHK.....",
    "..KHHHHHHHKKKKKKK......",
    "...KKKKKKK............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 9, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 33) % 60;
    const open = Math.max(0, Math.min(1, (k - 8) / 14, (54 - k) / 10));
    const gap = Math.round(5 * open);
    paint(plate);
    tilt(leftHalf, 24, 35, -.19 * open, -gap);
    tilt(rightHalf, 26, 35, .16 * open, gap);
    if (open > .2) {
      const ooze = Math.round(12 * Math.max(0, Math.min(1, (k - 16) / 19, (50 - k) / 7)));
      for (let j = 0; j <= ooze; j++) {
        const x = 25 + Math.round(1.4 * Math.sin(j * .5));
        disk(x, 28 + j, j === ooze ? 4 : 3, "T");
      }
      for (let j = 0; j <= ooze; j++) {
        const x = 25 + Math.round(1.4 * Math.sin(j * .5));
        disk(x, 28 + j, j === ooze ? 3 : 2, "F");
      }
      span(22, 30, 4, "R");
      span(24, 31, 3, "P");
    }
    return canvas;
  };
})();
return crabcroquette_16bit;
},
function(){
const roadroller_16bit = (() => {
  // 黄色いロードローラー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce"
  };

  const cab = { x: -1, y: 1, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KOOOOOOOOOOOOOOOOOOOOOOOOK......",
    ".......KOFFFFFFFFFFYYYYYYYYYYYYYYOK.....",
    "......KOGGGGGGGGGGGGGGGGGGGGGGGGGOOK....",
    ".....KHOGGGGGGGGGGGGGGGGGGGGGGGGGOOHK...",
    "......KHOGGGGGGGGGGGGGGGGGGGGGGGOOHK....",
    ".......KHOOOOOOOOOOOOOOOOOOOOOOOOHK.....",
    "........KHHHHHHHHHHHHHHHHHHHHHHHHDK.....",
    ".........KDBBDKKKKKKKKKKKKKKKKDBBDK.....",
    ".........KDBBDK..............KDBBDK.....",
    ".........KDBBDK..............KDBBBDK....",
    ".........KDBBDKKKK...........KDDBBDK....",
    ".........KDBBDKKDKK..........KDDBBDK....",
    ".........KDBBDKDDDKK..........KDBBDK....",
    ".........KDBBDKBBDKK.......KKKKDBBDK....",
    ".........KDBBDKBBDKK...KKKKDDDKDBBDK....",
    ".........KDBBDKBBDKK.KKDDDDDDDKDBBDK....",
    ".........KDBBDKBBDKKKDDDDDDDKKKDBBDK....",
    ".........KDBBDKBBDKKKDDDKDDK..KDBBDK....",
    ".........KDBBDKBBDKK.KKKKDDDK.KDBBDK....",
    ".........KDBBDKBBDKKKKKK.KDDK.KDBBBDK...",
    ".........KDBBDKDDDDDDDDDKKDDDKKDDBBDK...",
    ".........KDBBDKDDDDDDDDDK.KOOOOOOOOOK...",
    "......KKKKDBBDKDDDDDDDDDKKOYYYYYYYYYOK..",
    ".....KOOOODBBDOOOOOOOOOOOHGGGGGGGGGGOHK.",
    "....KOYYYYDBBDYYYYYYYYYYYHGGGGGGGGGGOHK.",
    "...KOGGGGGDBBDGGGGGGGGGGGHOGGGGGGGGOOHK.",
    ".KKOHHHHHHDDDDGGGGGGGGGGGGHOOOOOOOOOHOK.",
    "KMMMMHHHHHDBBBBBDGGGGGGGGGGHHHHHHHHHGOHK",
    "KMMMMGGGGBBBBBBBBBDGGGGGGGGGGGGGGGGGGOHK",
    "KMMMMHHHBBBBBBBBBBBDDGGGGGGGGGGGGGGGGOHK",
    "KMMMMHHBBBBBBBBBBBBBDKGGGGGGGGGGGGGGGOHK",
    ".KHGTTBBBBBBBOOOBBBBBDTTTTTTTTTTTTTGGOHK",
    ".KHOTTBBBBGGGGGGGOBBBDDTTTTTTTTTTTTGOOHK",
    "..KHTTBBBBGYYYYYGOOBBDDTTTTTTTTTTTTOOHK.",
    "...KTKBBBGGYYBBBGGOBBDDKTTTTTTTTTTTOHK..",
    "...KTKBBBGGYYAAAGGOHBDDKTTTTTTTTTTTHK...",
    "....KKBBBGGGDAAADGOHBDDKHHHHHHHHHHHK....",
    "....KKBBBHGGGAAAGOOHBDDKKKKKKKKKKKK.....",
    "....KKDBBBGGGGDGGOHBDDDKK...............",
    ".....KKDBBHHHOOOHHHDDDKK................",
    ".....KKKDBBHHHHHHHDDDKKK................",
    "......KKDDDBBHHHDDDDDKK.................",
    "......KKKKDDDDDDDDDKKKK.................",
    ".......KKKKKDDDDDKKKKK..................",
    "........KKKKKKKKKKKKK...................",
    "..........KKKKKKKKK.....................",
    "............KKKKK......................."
  ] };

  const wheel = { x: 25, y: 22, rows: [
    "...........KKKKK............",
    "........KKKBBBBBKKK.........",
    "......KKBSSSSCCCAABKK.......",
    ".....KBSSSCCCCCCCCCASK......",
    "....KSSAACCCCCCCCCCCAAK.....",
    "...KSSAACCCCBBBBBCCCCAAK....",
    "..KDSAACCCBBBBBBBBBCCCAAK...",
    "..KSSASCCBBBBCCCBBBBCCAASK..",
    ".KDSASACBBBCCBBBCCBBBCAAASK.",
    ".KSSSSCBBBSSSSSSSBCBBBCAASK.",
    ".KSSSACBBCSAAAAASBBCBBCAAAK.",
    "KDSSSABBBSSAAAAASSBCBBBAAASK",
    "KDSSSABBCSSAAAAASSBDCBBAAASK",
    "KDSSSABBCSSSSSSSSSBDCBBAAASK",
    "KDBSSABBCDSSSSSSSBBDCBBAAASK",
    "KDBSSSBBBCSSSSSSSBDCBBBAASSK",
    ".KDBSSABBCDDDBBBDDDCBBAAASK.",
    ".KDBSSSBBBCDDDDDDDCBBBAASSK.",
    ".KDDBSSABBBAADDDAABBBAAASSK.",
    "..KDBBSSABBBBAAABBBBAAASSK..",
    "..KDDBBSSABBBBBBBBBAAASSK...",
    "...KDDBBSSSABBBBBAAASSSK....",
    "....KDDDBSSSSAAAAASSSSK.....",
    ".....KDDDDSSSSSSSSSSSK......",
    "......KKDDDDDSSSSSDKK.......",
    "........KKKDDDDDKKK.........",
    "...........KKKKK............"
  ] };

  const arm = { x: 21, y: 30, rows: [
    ".................KKK....",
    ".KKKKKKKK.......KGGGK...",
    "KGGYYYYHHKKKKKKKYYYGGK..",
    "KGGGGGGYYYYYYYGYYBBBGGK.",
    "KGGGGGGGGGGGGGHGYAAAGGHK",
    "KHHHHGGGGGGGGGHGDAAADGHK",
    "KHHHHHHHHHHHHGHHGAAAGHHK",
    ".KKKKHHHHHHHHHHHHGDGHHK.",
    ".....KKKKKKKKHHHHHHHHHK.",
    ".............KKKKHHHKK..",
    ".................KKK...."
  ] };

  const earth = { x: 38, y: 37, rows: [
    "..........H..........",
    ".........HHHH..HH....",
    "........HHHHHHHHHH...",
    "........HHJJHHHJJHH..",
    ".......HHJJTTJJJJJH..",
    ".....HHHHJTTTJJJJJHH.",
    "....HHHHJTTTJJOOOJJH.",
    "...HHHHJTTTJJJOOOJJHH",
    "..HHHJJJTTJJJJJJJJJJH",
    ".HHJJJJJJJJJJJJJJJJJH",
    "HHHHHHHHHHHHHHHHHHHHH",
    ".HHHHHHHHHHHHHHHHHHH."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 16, 1, 1);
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
    const k = t < 30 ? t / 30 : (48 - t) / 18;
    const x = Math.round(k * 7) - 5;
    const level = Math.max(0, Math.min(1, (k - .17) / .74));
    earth.rows.forEach((row, j) => {
      const y = 47 - Math.round((47 - earth.y - j) * (1 - level));
      for (let i = 0; i < row.length; i++) dot(earth.x + i, y, row[i]);
    });
    paint(cab, x);
    paint(wheel, x);
    for (let i = 0; i < 4; i++) {
      const a = 1.25 * k + Math.PI * i / 2;
      const u = 39 + x + Math.round(8 * Math.cos(a)), v = 35 + Math.round(8 * Math.sin(a));
      disk(u, v, 1, "W");
    }
    paint(arm, x);
    return canvas;
  };
})();
return roadroller_16bit;
},
function(){
const lavarock_16bit = (() => {
  // ころがる軽石　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", T: "#ea9647",
    G: "#ffbf2f", F: "#fff2ce", o: "#ff6b22"
  };

  const rock = { x: -2, y: 15, rows: [
    ".........................KKKKKKKKKK...................",
    ".................KKKKKKKKKKKKKKKKKKKK.................",
    "...............KKKKKKKKKKKDDDDDDDDKKKK................",
    "..............KKKKDDDDDDDDDBBBBBBBDDKKKK..............",
    ".............KKKDDDBBBMMMMMMMSBBBBBBDKKKKK............",
    "...........KKKKDDMMMMoooooooRMMMMMSSSBDKKKK...........",
    "..........KKKKDMMooooooGGGGGooooRMMMSSBDDKKKK.........",
    "........KKKKDMMMooooGGGGGGGGGGGooRRMMMSBBDKKKK........",
    ".......KKKKDDMMooooGGGGGGGGGGGGGooRRMMDSBBBDKKK.......",
    "......KKKDDDMRRRooooGGGGGGGGGGGooRRRRMMDSBBBDKKK......",
    "......KKDDBDDRRGRooooooGGGGGooooRRRRMMDDSSBBDDKK......",
    ".....KKKDBBDDRRRGRRRRoooooooRRRRRREEMMDDKKKBBDKKK.....",
    ".....KKDDBSSDDRRRGRRRRRRRRRRRRRRRMEEDDDKKKKKBDDKK.....",
    "....KKKDBBSSSDDRRRGGRMRRRRRRRMMMMEEEDDKKKKKKKBDKKK....",
    "....KKDDBSSSSSSDRRRRGRMMMMMMMDDDDEEDSDKKKKKKKDDDKK....",
    "....KKDBBKKKSSSSSDRRRGRDDDDDDDDDDEEBBDKKKKKKKDBDKKK...",
    "...KKKDBKKKKKSSSSSSRRRRDDDDDDSBBBEEBBDDKKKKKDDBDDKK...",
    "...KKDDDKKKKKDSSSSSRRTRSKKKSSSBBEEEBBBDDKKKDDBBDDKKK..",
    "..KKKDBKKKKKKKSSSSRRTRKKKKKKKBBBEEBBBBBDDDDDBBBBDDKK..",
    "..KKDDDKKBKKKKDSBBRRTKKKDDDKKKBBEEEEBBBBDDDBBBBBDDKKK.",
    "..KKDDDKBBBKKKDBBRRTRKKDDDDDKKBBBEEEEBBBBBBBBBBBBDDKK.",
    ".KKKDBDBBBBBKDDBBRRTRKDDDDDDDKBBBBBEEEBBBBBBBBBBBDDKKK",
    ".KKDDBBDBBBKKDBBMMTRBBKDDDDDKBBBBBBBEEEEBBBKKKBBDDDDKK",
    "KKKDBBBDDBKKDDBBMMTRBBBBDDDBBBBBBBBBBEEREBKKKKKBDDDDKK",
    "KKDDBBBBDDDDDBBBMTMBBBBBBBBBBBBBBBBBBBBREKKKKKKKDDDKKK",
    "KKDDDBBBBDDDBBBBBMMBBBBBBBBBKDDBBBBBBBBRBBKKKKKDDDDKK.",
    "KKKDDDDBBBBBBBBBBMMBBBBBBBBKKKDDBBBBBBRBBBBKKKDDDDDKK.",
    ".KKDDDDDDBBBBBBBBMMMBBBBBBKKKKKDDBBBBBRBBBBBBDDDDDKKK.",
    ".KKKDDDDDDDBBBBBBBMMKBBBBBDKKKDDDBBBBBRBBBBBDDDDDDKK..",
    "..KKDDDDDDDBBBBBBBMKKKBBBBDDKDDDDBBBBBBBBDDDDDDDDDKK..",
    "..KKKDDDDDDDBBBDDBKKKKKBBBBDDDDDBBBBBDDDDDDDDDDDDKKK..",
    "...KKDDDDDDDDBDDDDDKKKBBBBBBDDDBDDDDDDDDDDDDDDDDDKK...",
    "...KKKKDDDDDDDDDDDDMKDDDBBBBDDDDDDDDDDDDDDDDDDDKKKK...",
    "....KKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKK....",
    "......KKKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKKK......",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK............."
  ] };

  const stone = { x: -5, y: -5, rows: [
    "....KKK....",
    "...KBBBK...",
    "..KSSSBBK..",
    ".KSSSSSBBK.",
    "KKBSSSBBBKK",
    "KKBBBBBBBKK",
    "KKKBBBBBKKK",
    ".KKKBBBKKK.",
    "..KKKKKKK..",
    "...KKKKK...",
    "....KKK...."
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
    const t = frame % 54;
    const k = (t + 19) % 54;
    paint(rock);
    for (let i = 0; i < 3; i++) {
      const u = k - i * 9;
      if (u < 0 || u >= 27) continue;
      const x = [17, 28, 23][i];
      if (u < 17) {
        const r = 2 + Math.round(u * .32), y = 22 - Math.round(u * .6);
        disk(x, y, r + 1, "M");
        disk(x, y, r, "R");
        disk(x, y - 1, r - 1, "o");
        disk(x - 1, y - 2, Math.max(1, r - 3), "G");
        span(x - 2, y - r + 1, 3, "F");
      } else {
        const j = u - 17;
        for (let side of [-1,1]) {
          const y = 9 - Math.round(j * (8 - j) / 3);
          disk(x + side * j, y, 2, "R");
          disk(x + side * j, y - 1, 1, "G");
        }
      }
    }
    if (k >= 27) {
      const u = k - 27;
      const x = Math.min(51, 28 + Math.round(1.1 * u));
      const y = u < 16 ? 21 + Math.round(.18 * u * u - 1.2 * u) : 45 - Math.round(4 * Math.abs(Math.sin((u - 16) * .3)));
      tilt(stone, 0, 0, u * .36, x, y);
    }
    return canvas;
  };
})();
return lavarock_16bit;
},
function(){
const sextant_16bit = (() => {
  // 航海士の六分儀　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", n: "#bcf4ff"
  };

  const frameGold = { x: -5, y: 2, rows: [
    "............................KKKK............................",
    "...........................KYGHHK...........................",
    "..........................KYGYGHHK..........................",
    "..........................KYHGYGHHK.........................",
    ".........................KYGHHGYGHHK........................",
    "........................KYGGHHHYGHHK........................",
    ".......................KYGGHHHHGYGHHK.......................",
    "..................KKKKKKYGHHHHKHGYGHHK............KKKK......",
    ".................KBBBBBBBBHHHKKHHGYGHHK..........KOOOOK.....",
    "................KBSCCCCCCBBHK..KHHGYGHHK........KOYYYYOK....",
    "...............KDSCCCCCCCCBDK...KHHOHGHHKKKKKKKKHGGGGGOHK...",
    "...............KDSCCCCCnnCBDK...KHYYYHaaaaaaaaaaHGGGGGOHK...",
    "...............KDSCCCCnnnaBDK...KHGGOHccCCCCCCCcHGGGGGOHK...",
    "...............KDSCCCnnnaaBDK...KHGGOHbbCCCCCCCbHGGGGGOHK...",
    "...............KDSCCnnnaaCBDK...KHGGOHbbbbbbbbbbHGGGGGOHK...",
    "...............KDSCnnnaaCCBDK...KHGGOHbbbbbbbbbbHGGGGGOHK...",
    "...............KDSnnnaaCCCBDK...KHGGOHbbbbbbbbbbHGGGGGOHK...",
    "...............KDSnnaaCCCCBDK...KHOOOHaaaaaaaaaaHGGGGGOHK...",
    "...............KDSSaaCCCCSBDK...KHHOHHDDDDDDDDDDHGGGGGOHK...",
    "..............KYDBSSSSSSSBBDK....KHHHKKKKHHGYGHHHOGGGOOHK...",
    ".............KYGGDBBBBBBBBDK......KKK....KHHGYGHHHOOOOHK....",
    ".............KYGHHDDDDDDDDKKKKKKKKKKKKKKKKKHHYGHHKHHHHK.....",
    "............KYOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOHHKKKK......",
    "...........KYGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHK........",
    "..........KYGGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHK.......",
    "..........KYGHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHGHHK......",
    "......KK.KYGGHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHYGHHK.....",
    ".....KHHKYGGHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHGYGHHK....",
    "....KHHHHYGHHHHK................................KHHGYGHHK...",
    "...KHHYYYGGHHHK.................................KHHHYGHHK...",
    "...KHGOYGGHHHK................................KKHHYHGYGHHK..",
    "..KHHOYGGHHHHHK..............................KHHYYYYHGYGHHK.",
    ".KHHHOYGHHHHYHHKKK........................KKKHHYYYYHHHGYGHHK",
    "KHHHOYGGHHHHYYYHHHKKK..................KKKHHHYYYYYGGHHHGGHHK",
    "KHHOOGGHHHHGOYYYYYHHHKKK............KKKHHHYYYHYYYHGGHGHHHHHK",
    ".KHOOHHHHHHGGYYYYYYYHHHHKKKKKKKKKKKKHHHHYYYYYHYYGHOGGHHHHHHK",
    "..KHOHHHHHGOGHYYHYYYYYYYHHHHHHHHHHHHYYYYHYYYYGHGGGHOOOOOHKK.",
    "...KHHOOOHGGGOGGOYYYYYHYYYYYYYYYYYYYYYYYHYYGGGHHGGHHOOHHK...",
    "....KKHOOOOGHGGHGGGYYYHYYYYYHYYYYYHYYYYYHHGGHGGHOOOOOHKK....",
    "......KHHOOOOGGHGGHGGGGGYYYYHYYYYYHGOHOOGHGGHGOHHOOHHK......",
    ".......KKHHOOOOOGGHGGHGGGHGGHGGHGGHOGHHGGHGOHHOOOHHKK.......",
    ".........KKHHOOOOOHGGHGOOHGGHGGHGGGHGGHGOHHOOOOHHKK.........",
    "...........KKHHOOOOOOHOOOHGGHGGHGGGHOOHOOOOOOHHKK...........",
    ".............KKHHHHOOOOOOHOOHOOHOOOHOOOOOHHHHKK.............",
    "...............KKKHHHHHOOOOOOOOOOOOOOHHHHKKKK...............",
    "..................KKKKKHHHHHHHHHHHHHHKKKK...................",
    ".......................KKKKKKKKKKKKKK......................."
  ] };

  const arm = { x: 19, y: 2, rows: [
    "....KKKKK....",
    "...KHHHHHK...",
    "...KHTTTHK...",
    "...KHTTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHYTTHK...",
    "...KHTTTHK...",
    "..KKHOOOHK...",
    ".KGGGGGGGOK..",
    ".KGYYYYYGOOK.",
    "KGGYYBBBGGOK.",
    "KGGYYAAAGGOHK",
    "KGGGKAAAKGOHK",
    "KHGGGAAAGOOHK",
    ".KGGGGKGGOHK.",
    ".KHHHOOOHHHK.",
    "..KHHHHHHHK..",
    "...KHHHHHK...",
    "....KKKKK...."
  ] };

  const hub = { x: 18, y: -2, rows: [
    ".....KKKKK.....",
    "...KKOOOOOK....",
    "..KGYYYGGGOK...",
    ".KGYYYYYGGGOK..",
    ".KYYYYAAAGGOOK.",
    "KGGYYCWWAAGGOK.",
    "KGGGDCWWAADGOHK",
    "KGGGDCCCAADGOHK",
    "KHGGDDAAADDOOHK",
    ".KGGGDDDDDGOHK.",
    ".KHGGGDDDGOHHK.",
    "..KHHOOOOOHHK..",
    "...KHHHHHHHK...",
    "....KKHHHKK....",
    "......KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 14, 1, 1);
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
    const t = frame % 60;
    const a = Math.max(-1, Math.min(1, 1.38 * Math.cos(t * Math.PI / 30)));
    paint(frameGold);
    tilt(arm, 25, 5, .52 * a);
    paint(hub);
    if (t > 22 && t < 35) shine(17, 15, 1 + Math.round(2 * Math.sin((t - 22) * Math.PI / 13)));
    return canvas;
  };
})();
return sextant_16bit;
},
function(){
const shopprice_16bit = (() => {
  // お店の値下げ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const tag = { x: -1, y: -2, rows: [
    "..............................KKKKKKK........",
    "............................KKKKKKKKKKK......",
    "..........................KKKKKHHHHHKKKKK....",
    ".........................KKKKHHTTTTTHHKKKK...",
    "........................KKKHHTTHHHHHTTHHKKK..",
    "........................KKHHTHHHKKKHHHTHHKK..",
    ".......................KKKHTHHKKKKKKKHHTHKKK.",
    ".......................KKHTHHKKKK.KKKKHHTHKK.",
    "......................KKKHTHKKK.....KKKHTHKKK",
    "......................KKHTHHKK......KKKHHTHKK",
    "....................KKKKHTHKKK.....KKKOOHTHKK",
    "...................KKKKKHTHKKKKKKKKKKOOOHTHKK",
    "..................KKKMMMMMMMMKKKKKKKOOOKHTHKK",
    ".................KKKMMEEEEEEEMMMMMMMOOKHHTHKK",
    "................KKKMMERRRRRRREEEEEEOOOKHTHKKK",
    "...............KKKMMEPPRRRRRRRHHHROOOKHHTHKK.",
    "..............KKKMMEPPPRRRRRRHIIIOOOMMHTHKKK.",
    ".............KKKMMEPPPRRRRRRHIIDIOOREMTHHKK..",
    "............KKKMMEPPPRRRRRRHIIDDOOOHEMHHKKK..",
    "...........KKKMMEPPPRRRRRRRHIDDOOOIHEMKKKK...",
    "..........KKKMMEPOOOOORRRRRHIIDOOIIHEMMKK....",
    ".........KKKMMGGGGGGGGGOORRRHIIDIIHREEMKK....",
    "........KKKMEGGGGGGGGGGGOORRRHIIIHRREEMKK....",
    ".......KKKMEGYYYYYGGGGGGGOORRRHHHRRREEMKK....",
    "......KKKMEGYYFOGYYYGGGOGGOORRRRRRRREEMKKK...",
    ".....KKKMEGGYYOGGYYYYYYGOGGORRRRRRRREEEMKK...",
    "....KKKMERGYYOGGGYYYYYYYGOGOORRRRRREEEEMKK...",
    "...KKKMERPGGYOGGYYOOOYYYGOGOORRRRREEEEEMKK...",
    "..KKKMERPHGGYGGGYYOOOYYYYGGOOHRRREEEEEMKKK...",
    ".KKKMERPPHGGOGGGYYOOOYYYYGOOOHRREEEEEMKKK....",
    "KKKMERPPPHGGOGGGYYOOOYYYGGOOOHRREEEEMKKK.....",
    "KKMERPPPRHGGOOGYYYOOOYYGGOOOOHREEEEMKKK......",
    "KKMEEPPRRHOGGOGYYYYYYYGGGOOOOHEEEEMKKK.......",
    "KKMMEERRRRHOGOOGYYYYYGGGOOOOHEEEEMMKK........",
    "KKMMEEERRRHOOOOOGGYYGGGOOOOOHEEEMMKKK........",
    "KKMMEEEERRRHOOOOOOGGGOOOOOOHEEEMMKKK.........",
    "KKKMMEEEERRHHOOOOOOOOOOOOOHHEEMMKKK..........",
    ".KKKMMEEEERRHHOOOOOOOOOOOHHEEEMKKK...........",
    "..KKKMMMEEERRHHHHOOOOOHHHHEEEMKKK............",
    "...KKKMMMEEEERRHHHHHHHHHEEEEMKKK.............",
    "....KKKMMMEEEERRRHHHHHREEEEMKKK..............",
    ".....KKKMMMEEEERRRRRRREEEEMKKK...............",
    "......KKKMMMMEEERRRRREEEEMKKK................",
    ".......KKKKMMMEEERRREEEEMMKK.................",
    "........KKKKMMMEEEREEEEMMKKK.................",
    "..........KKKMMMEEEEEEMMKKK..................",
    "...........KKKMMMMEEEMMKKK...................",
    "............KKKMMMMEMMKKK....................",
    ".............KKKMMMMMKKK.....................",
    "..............KKKKKKKKK......................",
    "...............KKKKKKK......................."
  ] };

  const arrow = { x: 27, y: 25, rows: [
    ".......KKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKK......",
    "......KKaaaaaaaaaaaaaaKK......",
    "......KKabbbbbbbbbbbbaKK......",
    "......KKabdnnnnnnndcbaKK......",
    "......KKabdnnnnnnndcbaKK......",
    "......KKabdnnnnnnnccbaKK......",
    "......KKabddddddddccbaKK......",
    "......KKabddddddddccbaKK......",
    "......KKabdddddddcccbaKK......",
    "......KKabdddddddcccbaKK......",
    ".KKKKKKKabdddddddcccbaKKKKKKK.",
    "KKKKKKKKabdddddddcccbaKKKKKKKK",
    "KKaaaaaaabddddddccccbaaaaaaaKK",
    "KKKabbbbbbddddddccccbbbbbbaKKK",
    ".KKKabcccccdddddccccccccbaKKK.",
    "..KKKabcccccdddccccccccbaKKK..",
    "...KKKabccccccdcccccccbaKKK...",
    "....KKKabcccccccccccbbaKKK....",
    ".....KKKabcccccccccbbaKKK.....",
    "......KKKaabccccccbbaaKK......",
    ".......KKKaabcccbbbaaKKK......",
    "........KKKaabcbbbaaKKK.......",
    ".........KKKaabbbaaKKK........",
    "..........KKKaabaaKKK.........",
    "...........KKKaaaKKK..........",
    "............KKKaKKK...........",
    ".............KKKKK............",
    "..............KKK............."
  ] };

  const coin = { x: 11, y: 21, rows: [
    ".....KKKKK.....",
    "...KKOOOOOK....",
    "..KGYYYGGGOK...",
    ".KGYYYGGGGGOK..",
    ".KYYFYYYGGGOOK.",
    "KGGYYYYYYGGGOK.",
    "KGGJGYYYGGGJOHK",
    "KGGJGGGGGGGJOHK",
    "KHGJJGGGGGJJOHK",
    ".KGGJJGGGJJOHK.",
    ".KHGGJJJJJOHHK.",
    "..KHHOJJJOHHK..",
    "...KHHHHHHHK...",
    "....KKHHHKK....",
    "......KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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
    const t = frame % 60;
    const k = (t + 34) % 60;
    const a = .13 * Math.sin(k * Math.PI / 30);
    tilt(tag, 33, 4, a);
    if (k > 14 && k < 37) {
      const age = k - 14;
      const y = Math.round(Math.min(24, age * age * .12) - (age > 14 ? 4 * Math.sin((age - 14) * Math.PI / 8) : 0));
      tilt(coin, 18, 28, .25 * age, Math.round(age * .18), y);
    }
    const jump = Math.max(0, 1 - ((k - 35) / 7) ** 2);
    paint(arrow, 0, -Math.round(6 * jump));
    if (k >= 10 && k < 16) shine(14, 23, 2);
    return canvas;
  };
})();
return shopprice_16bit;
},
function(){
const reorder_16bit = (() => {
  // 項目を並べ替える　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const blue = { x: 2, y: 1, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbK...",
    "..KbnnnnnnnnnnnnnnddddddddddddddddddddddbK..",
    ".KbcccccccccccccccccccccccccccccccccccccbbK.",
    "KacccccccccccccccccccccccccccccccccccccccbaK",
    "KaccccccnnnnnnnnnnnnnnnnnnAAAAcccccWcccccbaK",
    "KaccccccAAAAAAAAAAAAAAAAAAAAAAccccWWWccccbaK",
    "KacccccccccccccccccccccccccccccccWWWWWcccbaK",
    "KaccccccccccccccccccccccccccccccccWWWccccbaK",
    "KaccccccWWWWWWWWWWWccccccccccccccccWcccccbaK",
    "KabcccccccccccccccccccccccccccccccccccccbbaK",
    ".KabcccccccccccccccccccccccccccccccccccbbaK.",
    "..KabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaK..",
    "...KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const yellow = { x: 2, y: 18, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOK...",
    "..KOFFFFFFFFFFFFFFYYYYYYYYYYYYYYYYYYYYYYOK..",
    ".KOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOK.",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOHK",
    "KHGGGGGGOOOOOOOOOOOOOOOOGGGGGGGGGGGHGGGGGOHK",
    "KHGGGGGGOOOOOOOOOOOOOOOOGGGGGGGGGGHHHGGGGOHK",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHHHHGGGOHK",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHHGGGGOHK",
    "KHGGGGGGIIIIIIIIIIIIIGGGGGGGGGGGGGGHGGGGGOHK",
    "KHOGGGGGIIIIIIIIIIIIIGGGGGGGGGGGGGGGGGGGOOHK",
    ".KHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHK.",
    "..KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHK..",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const green = { x: 2, y: 35, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNK...",
    "..KNYYYYYYYYYYYYYYLLLLLLLLLLLLLLLLLLLLLLNK..",
    ".KNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNK.",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNVK",
    "KVUUUUUUNNNNNNNNNNNNNNNNNNNNNNNUUUUWUUUUUNVK",
    "KVUUUUUUNNNNNNNNNNNNNNNNNNNNNNNUUUWWWUUUUNVK",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUWWWWWUUUNVK",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUWWWUUUUNVK",
    "KVUUUUUUYYYYYYYYYYYYYYYYUUUUUUUUUUUWUUUUUNVK",
    "KVNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNVK",
    ".KVNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNVK.",
    "..KVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVK..",
    "...KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const hand = { x: 27, y: 15, rows: [
    "...........K...............",
    ".........KKBKK.............",
    "........KBBCBBK............",
    ".......KBBWWWBBK...........",
    ".......KBCWWWCBK...........",
    ".......KBCWWWCBK...........",
    ".......KBCWWWCBK...........",
    ".......KBCWWWCBK...........",
    ".......KBCWWWCBKKKK........",
    ".......KBCWWWCBBBBBK.......",
    "...KK..KBCWWWCBCCCCBKKKK...",
    ".KKBBK.KBCWWWCBCWWCBBBBBK..",
    "KBBBCBKKBCWWWCBWWWWBWCCCBK.",
    "KBCCWCBBBCWWWCBWWWWBWWWCBK.",
    "KBWWWWCCBCWWWWBWWWWBWWWCCBK",
    "KBCWWWWCCCWWWWBWWWWBWWWCCBK",
    "KBCCWWWWCCWWWWWWWWWBWWWCCBK",
    ".KBCCWWWWCWWWWWWWWWWWWWCCBK",
    "..KBCCWWWWWWWWWWWWWWWWWCCBK",
    "...KCCWWWWWWWWWWWWWWWWWCCBK",
    "....KCCWWWWWWWWWWWWWWWWCBBK",
    ".....KCCWWWWWWWWWWWWWWWCBBK",
    "......KCCWWWWWWWWWWWCCCCBBK",
    "......KBCCWWWWCCCCCCCCCCBBK",
    ".......KCCCCCCCCCCCCCCCCBBK",
    ".......KBCCCaaaaaaaaaaCBBBK",
    "........KBCaccccccccccaBBK.",
    "........KBDbbbbbbbbbbbaDBK.",
    ".........KDbbbbbbbbbbbaDK..",
    ".........KDbbbbbbbbbbbaDK..",
    ".........KDabbbbbbbbbaaDK..",
    "..........KDaaaaaaaaaaDK...",
    "...........KDDDDDDDDDDK....",
    "............KKKKKKKKKK....."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 16) % 60;
    const p = Math.max(0, Math.min(1, (k - 12) / 12, (53 - k) / 12));
    const dx = -Math.round(4 * Math.sin(p * Math.PI));
    const dy = Math.round(17 * p);
    paint(green);
    paint(blue, -dx, dy);
    paint(yellow, dx, -dy);
    const press = Math.max(0, Math.min(1, (k - 3) / 6, (38 - k) / 6));
    const release = Math.max(0, 1 - Math.abs(k - 33) / 6);
    paint(hand, dx - 1, 3 - dy + Math.round(release * 5 - press));
    return canvas;
  };
})();
return reorder_16bit;
}
]);
