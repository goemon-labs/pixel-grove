window.pixelBatch("81-16bit",[
function(){
const ninja_16bit = (() => {
  // 風走りの忍者　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", a: "#202e63", b: "#2a56ae",
    s: "#f39964", t: "#ffdab3"
  };

  const scarf = { x: -2, y: 12, rows: [
    "......KKKK.....................",
    ".....KKKKKKKKK.................",
    ".....KKMMKKKKKKK...............",
    ".....KKMRRMMMKKKK..............",
    ".....KKKMRRRRMMKKK.............",
    ".KKKKKKKMRRPPRRMKK.............",
    "KKKKKKKKKMRPPPRRKKK............",
    "KKMMMMMMMMMRPPPRMKKK...........",
    "KKKMRRRRMMMRRPPPRMKKK..KKKKKKK.",
    ".KKKMRRRRRRRRRPPRRMKKKKKKKKKKKK",
    "..KKKMMRRRRRRRPPPRRKKKKKMMMMMKK",
    "...KKKMMMRRRRRRPPPRMMMMMMMMMKKK",
    "....KKKKMMMRRRRRPPRRRRMMMMMMKK.",
    ".....KKKKMMMMRRRRRRRRRRRRRMKKK.",
    ".......KKKMMMMMRRRRRRRRRMMKKK..",
    ".......KKKKMMEEEEEEEEEEEEEKK...",
    ".....KKKKKKEEEEEEEEEERRREEKKK..",
    "....KKKKEEEEEEEEERRRRRRREEEKK..",
    "....KKEEEEEEEERRRRRRRREEEEEKKK.",
    "....KKKKKEEEEERRRREEEEEEEEEEKK.",
    ".....KKKKKKEEEEEEEEEEEEEEEEEKK.",
    "........KKKEEEEEKKKKKKKKKKKKKK.",
    "........KKEEEEKKKKKKKKKKKKKKK..",
    "........KKEEKKKKK..............",
    "........KKKKKKK................",
    ".........KKKK.................."
  ] };

  const boots = { x: 4, y: 31, rows: [
    "......................KKKKKKK...............",
    ".................KKKKKKKKKKKKKK.............",
    "...............KKKKKKKKaaaaaKKKK............",
    ".............KKKKKaaaaaaaaaaaaKKKK..........",
    "............KKKKaaaaaaaaaaaaaaaKKKKK........",
    "..........KKKKaaaabbbaaaaaaaaaaaaKKKK.......",
    ".........KKKKaaabbbbbbbbaaaaaaaaaaaKKKK.....",
    ".......KKKKaaaabbbbbbbbaaaaaaaaaaaaaKKKK....",
    ".....KKKKKaCabbbbbbbbaaaaaaDDDDDDDaaaaKKK...",
    "....KKKKaaabCbbbbbbaaaaaaaaaDDDDDDDaaaaKK...",
    "...KKKaaaSSbbCbbbaaaaaaaaaaaDDDDDDDDDaaKK...",
    "...KKaaabSSSbbCaaaaaaaaaaaaaaDDDDDDDDDaKK...",
    "..KKKaabbbSSSbaaaaaaKKKKKKKaaDDDDDDDDaaKK...",
    "..KKaaabbbbSSSaaaaKKKKKKKKKKaaDDDDDDDaaKK...",
    ".KKKaabbbbaaSSaaaKKKK.....KKaaDDDDDDaaKKKK..",
    ".KKaCCCCCCCKaaaaKKK.......KKKaaDCCCCCCCKKKK.",
    "KKKaCCSSSSSSKaKKKK.........KKaaaCCSSSSSSKKKK",
    "KKKaaaBBBBBBKKKKK..........KKKKaaaBBBBBBKKKK",
    "KKKaaaBBBBBBKKKK............KKKaaaBBBBBBKKKK",
    "KKKaaaBBBBBBKKKK............KKKaaaBBBBBBKKKK",
    "KKKKKKKKKKKKKKKK............KKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKK..............KKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKK................KKKKKKKKKKKK..",
    "...KKKKKKKKKK..................KKKKKKKKKK..."
  ] };

  const ninja = { x: 8, y: -1, rows: [
    ".............KKKKKKKKKKKKKKK.............",
    "...........KKKKKKKKKKKKKKKKKKK...........",
    ".........KKKKKbbbbbbbbbbbaaKKKKK.........",
    "........KKKKbbbbbBBBBBbbbbbaaKKKKK.......",
    ".......KKKbbbbbBBBBBBBBBBBBbbaaKKKK......",
    "......KKKbbbbBBBSSBBBBBBBbbbbbaaaKKK.....",
    ".....KKKbbbBBBBSSSBBBbbbbbbbbbbaaaKKK....",
    "....KKKbbbbBBSSSSBbbbbbbbbbbbbKKKaaKK....",
    "....KKbbbbBBSSSSBBbbbbbbKKKKKKSSSKaKKK...",
    "...KKKbbbbBSSSBBBbbKKKKKKSWWWSSSSSKaKKK..",
    "...KKbbbbBBSSBKKKKKSSWWWWWSSSSSSSSKaaKK..",
    "...KKbbbKKKKKKKKSSWWWSSSaaaSSSSSSSSKaKK..",
    "...KKKKKKKKKKKKKSSSSSSSSaWaSSSSSSSSKKKKK.",
    "...KKKKKKKKKKKKKSSSSSSSSaaaSSSSSKKsssaKK.",
    "...KKKKKKKKKKKKKSSSSSSSSSSKKsssttKKtsKKK.",
    "...KKbKKKKKKKKKKSSSSKKtttttttttKKWKtsKKK.",
    "...KKbKKKKKKKKKKtKKKKKKKtttttKKtWWKttKKK.",
    "...KKaKKKKbbKKsstttKKKKKKtttttttKKKttKKKK",
    "...KKabbbbbbbKssttttKKKKKtttttttKKKttKKKK",
    "...KKaabbbbbbKKsstttKKKKttttttttKKKssKKKK",
    "...KKKaabbbbbbKKstttKKKKaaaaaaattssKKKKKK",
    "....KKaaabbbbbKKsttaaaaaaaBBBaaaaaaaKKKKK",
    "....KKaaaabbbbaaaaaaaaBBBBBBBBBaaaaKaKKK.",
    "....KKKaaaaaaaaaaaBBBBBBBBBBBaaaaaaaKKK..",
    ".....KKMMaaaaaaaBBBBBBBBBaaaaaaaaaaKKK...",
    ".....KKRRMMaaaaaaaaaaaaaaaaaaaaaaaaKK....",
    ".....KKMRRRMMMaaaaaaaaaaaaaaMMMMaaKKK....",
    ".....KKKMRPPRRMMaaaaaMMMMMMRRRMMaKKK.....",
    "......KKMMRRPPPPMMMMMRRRRRRRRMMKKKK......",
    "......KKMMMMRRRRPPRRRRRRRRRRMMMKKK.......",
    "...KKKKKMMMMMRRRRRRRRRRRRRMMMMaaKKK......",
    "..KKKKKaaaMMMMRRRRRRMMMMMMMMMMaaaKKK.....",
    ".KKKDDDDDaaaMMMMMMMMMMMMMMMMMaaaaaKKK....",
    "KKKBBBBCCCaabbbMMMMMMMMaaaaaaaaaaaaKKK...",
    "KKDBBBBCCCDabbbbBBBBbaaaaaaaaaaaaaaaKKK..",
    "KKDBBBBCCCDabbbbbBBBBbbaaaaaaaaaaaaaaKK..",
    "KKDBBBBCCCDbbbbbbbbBBBbaaaaaaaaaaaaaKKK..",
    "KKDBBBBBBDDbKKKKKKbbBBBaaaaaaaaaaaKKKK...",
    "KKKDDDDDDDKKMMMMMKOYYYOBaaaaaaaaKKKKK....",
    ".KKKDDDDDKKKMMMMMMOYYYOKKKKaaaKKKKK......",
    "..KKaKKKKKKKKKKKMMOOOOOMMMMKKKKKK........",
    "..KKKKKKKKKKaaaKKKOOOOOMMMMKKKKK.........",
    "...KKK....KKKKKaaaaKKKKKKKKKKKKK.........",
    "...........KKKKKKKKKaaaaKKKKKKKK.........",
    "..............KKKKKKKKKKKaaaKKKK.........",
    "...................KKKKKKKKKKKK..........",
    "........................KKKKK............"
  ] };

  const kunai = { x: 35, y: 15, rows: [
    "..................KKK.",
    ".................KKKKK",
    "................KKKWKK",
    "...............KKKWWKK",
    "...............KKWWBKK",
    "..............KKKWWBKK",
    ".............KKKWWBBKK",
    "............KKKWWWBBKK",
    "...........KKKWWWBBBKK",
    "..........KKKWWWWBBBKK",
    "..........KKWWWWBBBBKK",
    ".......KKKKKWWWWBBBBKK",
    "......KKKKKWWWWBBBBBKK",
    "......KKGGWWWWWBBBBKKK",
    "......KKGGGWWWBBBBKKK.",
    "....KKKKKGGGBWBBBKKK..",
    "...KKKKKHHGGGBBBKKK...",
    "..KKKSSSSHHGGGBKKK....",
    ".KKKBSSSSBHKGGGKK.....",
    ".KKDBBBBBBDKKGGKK.....",
    ".KKDBBBBBBDKKKKKK.....",
    "KKKDBBBBBBDKKKKK......",
    "KKHHDDDDDDKKK.........",
    "KKHHHDDDDKKK..........",
    "KKHHHKKKKKK...........",
    "KKKKKKKKKK............",
    ".KKKKK................"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    const wind = t * Math.PI / 16;
    const crouch = Math.round(1.5 - 1.5 * Math.cos(wind));
    scarf.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const dy = Math.round(3 * (1 - i / row.length) * Math.sin(2 * wind + i / 6));
        dot(scarf.x + i, scarf.y + j + dy + crouch, row[i]);
      }
    });
    paint(boots);
    paint(ninja, 0, crouch);
    paint(kunai, 0, crouch);
    return canvas;
  };
})();
return ninja_16bit;
},
function(){
const scorpion_16bit = (() => {
  // 砂漠のサソリ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", f: "#49266a", g: "#7241b1", h: "#9c6cfa",
    i: "#cbb7ff", o: "#ff6b22"
  };

  const tail = { x: -2, y: -1, rows: [
    "................KKK....KKK.............",
    "..............KKKKKKKKKKKKKK...........",
    ".............KKKgggKKKKgggKKK..........",
    "............KKfhhhggKfhhhggfKK.........",
    ".........KKKKfhiiihKfhiiihMMMMKKKK.....",
    ".......KKKKKKhhhhhhKhhhhhhMMRRMMMMK....",
    "......KKKggKfghhhhKfghhhhhgMRPPPPMMK...",
    ".....KKfhhhKfgghhhKfgghhhggMRPPPPRMMK..",
    "....KKfhiiiKffggggKffggggggMRRRRRRRMK..",
    "....KKhhhhhhKffggggKffgggggMRRRRRRRMMK.",
    "...KKfghhhhhKfffgggKfffgggffRRRRRRRRMMK",
    "...KKfgghhhggKffffffKfffffffMMRRRRRRMMK",
    "...KKffgggggggKKfffKKKKfffKKMMMMMRRRMMK",
    "...KKKffgggggffKKKKKKKKKKKKKKKKMMMMRMMK",
    "..KKfKfffgggfffKKKK....KKK.....KKKMMMK.",
    ".KKfhiKfffffffKK..................KMMK.",
    ".KKhhhhKKfffKKK...................KMMK.",
    "KKfghhhhhKKKfKK....................KMK.",
    "KKfgghhhggggfKK.....................K..",
    "KKffgggggggffKK........................",
    ".KKffgggggffKK.........................",
    ".KKfffgggfffKK.........................",
    "..KKfffffffKfKK........................",
    "...KKKfffKKggfKK.......................",
    "...KKhKKKhhhggKKK......................",
    "..KKfghhhhhgggfKKKK....................",
    "..KKfgghhhggggfKgKKK...................",
    "..KKffgggggggffKggfKK..................",
    "...KKffgggggffKihggfKK.................",
    "...KKfffgggfffKhhhggKK.................",
    "....KKfffffffKhhhgggfKK................",
    ".....KKKfffKKhhhggggfKK................",
    "......KKKKKfgggggggffKK................",
    "........KKKffgggggffKK.................",
    ".........KKfffgggfffKK.................",
    "..........KKfffffffKK..................",
    "...........KKKfffKKK...................",
    "............KKKKKKK....................",
    "..............KKK......................"
  ] };

  const legs = { x: 6, y: 18, rows: [
    ".................................KKKKKKK.",
    "........................KKKKKKKKKKKKKKKKK",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKfffffKK",
    ".....KKKKKKKKKKKKKKKKKKKKgggggggffhhfffKK",
    "....KKKgggggKggggggggggggggggggggghhfffKK",
    "...KKKfgiiggfgiiggfgiigghhhhhhhhgggffffKK",
    "...KKfggiigfggiigfggiggghhhhhhhhggggfffKK",
    "..KKKfgghhgfgghhgfggfgggggggggggggggffKKK",
    "..KKffghhhffghhhffghgggggKKKKKKKKKKKgKKK.",
    ".KKKffghhgffghhgffgfggggKKYYoKKKKYYoKfKK.",
    ".KKffghhhgfghhhgfghfgggKKKYYoKKKKYYoKKKK.",
    "KKKfffhhggffhhggffhffggKKKYYoKKKKYYoKKKK.",
    "KKffffggggffggggffgffggKKKoooKKKKoooKKKK.",
    "KKffffggggffggggffgfffggKKKKKKKKKKKKKfKK.",
    "KKffffggggffggggffgffffggKKKKKKKKKKKffKK.",
    "KKKffffgggfffgggfffffffffgggggggffffffKK.",
    ".KKffffgggfffgggfffghhhffffffffffffffKKK.",
    ".KKKffffffffffffffffhhhhhffffffffffffKK..",
    "..KKKfffffffffffffffffhhhhhfffffffffKKK..",
    "..KKKDffffffffffffffffffhhhhhfffffKKKK...",
    ".KKKDDDfffffffffffffffffffhhhhhffKKKKK...",
    "KKKgggDDKKKgggfffffffgDDffffhhhhhffKKKK..",
    "KKDgggDKKKDgggDKKKDgggDKKKffffhhhhhffKK..",
    "KKDghhKKKKDghhKKKKDghhKKKKKKffffhhhffKK..",
    "KKDghhgKKKDghhgKKKDghhgKKKKKKKfffffffKK..",
    "KKKghhgKKKKghhgKKKKghhgKK..KKKKKfffffKK..",
    ".KKKgggKKKKKgggKKKKKgggKK....KKKKKKKKKK..",
    "..KKgggKK.KKgggKK.KKgggKK......KKKKKKK...",
    "..KKgggKK.KKgggKK.KKgggKK................",
    "..KKKKKKK.KKKKKKK.KKKKKKK................",
    "...KKKKK...KKKKK...KKKKK................."
  ] };

  const claw = { x: 34, y: 32, rows: [
    ".....KKKKKKKKKKK.........",
    "....KKKKKKKKKKKKKK.......",
    "...KKKHHHHHHHHHKKKK......",
    "..KKKHHHHHHHHHHHHKKKK....",
    ".KKKHHHOOOHHHHHHHHKKKKK..",
    "KKKHHHOOGGGOOOHHHHHHKKKK.",
    "KKHHOOYYYYYGGGGOOOHHHHKKK",
    "KKHOOGYYYYYGGGGGGGOOOHHKK",
    "KKHHOOGGGGGGGGGGGOOOHHKKK",
    "KKKHHOGGGGGGGGGGOOOHHKKK.",
    ".KKHHHOGGGGGGGOOOHHHKKK..",
    ".KKHHHHHOOOOOOOOHHHKKK...",
    ".KKKHHHHHOOOOHHHHHKKK....",
    "..KKKKHHHHHHHHHHKKKK.....",
    "...KKKKKHHHHKKKKKKK......",
    ".....KKKKKKKKKKKK........",
    ".......KKKKKK............"
  ] };

  const pincer = { x: 36, y: 28, rows: [
    ".......KKKKKKKK.......",
    ".....KKOOOOOOOOK......",
    "...KKOOGYYGGGGOOK.....",
    "..KOOGYYYYGGGGGOOK....",
    ".KOGYYYYYGGGGGGGGOK...",
    ".KOGYYYGOOOOOGGGGGOK..",
    ".KOGGGOOOOOOOOOOOOOOK.",
    ".KGGGOOOKOOOOOKKKOOOOK",
    "KOGOOOOOKKKOKK...KKKK.",
    "KOOOOOOK...K..........",
    "KOOOOOK...............",
    ".KKKKK................"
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
    const t = frame % 40;
    const alert = (1 - Math.cos(t * Math.PI / 20)) / 2;
    const snap = [0,0.12,0.22,0.27,0.16,0][t % 10] || 0;
    tilt(tail, 13, 29, 0.11 - 0.29 * alert);
    paint(claw, -2, -20);
    tilt(pincer, 38, 37, -snap, -2, -20);
    paint(legs);
    paint(claw);
    tilt(pincer, 38, 37, -snap);
    return canvas;
  };
})();
return scorpion_16bit;
},
function(){
const rabbit_16bit = (() => {
  // にんじんウサギ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", G: "#ffbf2f", N: "#237942", U: "#4db349",
    L: "#adec55", p: "#ff90b5", u: "#ffcedc", o: "#ff6b22"
  };

  const ears = { x: 2, y: -2, rows: [
    "..........................KKKK......",
    ".....KKKK...............KKKKKKKKK...",
    "...KKKKKKKKK...........KKKKWWKKKKK..",
    "..KKKKWWKKKKK.........KKKAWWWWWAKK..",
    ".KKKAWWWWWAKK.........KKAWWWWWWAKKK.",
    ".KKAWWWWWWAKKK........KKAWWWWWWWAKK.",
    ".KKAWWWWWWWAKK........KKAWWWpWWWAKK.",
    ".KKAWWWpWWWAKK.......KKKAWWWppWWAKKK",
    "KKKAWWWppWWAKKK......KKAWWWpppWWWAKK",
    "KKAWWWpppWWWAKK......KKAWWWpuppWWAKK",
    "KKAWWWpuppWWAKK......KKAWWppuppWWAKK",
    "KKAWWpppupWWAKKK.....KKAWWppuppWWAKK",
    "KKKAWWpppupWWAKK.....KKAWWpupppWAKKK",
    ".KKAAWpppupWWAKK.....KKAWWpupppWAKK.",
    ".KKKAWWpppupWWKKK....KKAWWpuppWWAKK.",
    "..KKKAWWpppuWWAKK....KKAWWpuppWWAKK.",
    "...KKAAWWpppuWAKKK...KKAAWupppWWAKK.",
    "...KKKAAWpppuWWAKK...KKKAWupppWAKKK.",
    "....KKKAAWpppuWAKK....KKAWupppWAKK..",
    ".....KKKAAWpppWAKKK...KKAWppppWAKK..",
    "......KKAAWWpppWAKK...KKAWpppWWAKK..",
    "......KKKAAWpppWAKK...KKAWpppWAAKK..",
    ".......KKKAAWpppWKKK..KKAWpppWAKKK..",
    "........KKAAAAppWAKK..KKAAAppWAKK...",
    "........KKKAAAAAAAKK..KKAAAAAAAKK...",
    ".........KKKKKKKKKKK..KKKKKKKKKKK...",
    "..........KKKKKKKKK....KKKKKKKKK...."
  ] };

  const bunny = { x: -2, y: 8, rows: [
    "..........................KKK................",
    "..................KKKK...KKKKK...............",
    ".................KKKKKKKKKKWKKK..............",
    ".................KKWWKKKKKWWWKKKKKK..........",
    "...............KKKKWWWWCCWWWWWKKKKKKK........",
    ".............KKKKKCCWWWWWWWWWWWWWWKKKKK......",
    "............KKKKCCCWWWWWWWWWWWWWWWWWKKKK.....",
    "...........KKKCCCWWWWWWWWWWWWWWWWWWWWWKKK....",
    "..........KKKCCCWWWWWWWWWWWWWWWWWWWWWWWKKK...",
    ".........KKKCCCWWWWWWWWWWWWWWWWWWWWWWWWWKKK..",
    ".........KKCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWKK..",
    "........KKKCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWKKK.",
    "........KKCCCWWWWWWWWWWWWWWWWWWWWWKKKWWWWWKK.",
    ".......KKKCCCWWWWWWWKKKWWWWWWWWWWKWWKKWWWWKK.",
    ".......KKCCCCWWWWWWKWWKKWWWWWWWWWKWWKKWWWWKKK",
    ".......KKCCCWWWWWWWKWWKKWWWWWWWWWKKKKKWWWWWKK",
    ".......KKCCCWWWWWWWKKKKKWWWWWWWWWKKKKKWWWWWKK",
    ".......KKCCCWWWWWWWKKKKKWWWWWWWWWKHHHKWWWWWKK",
    ".......KKCCCCWWWWWWKHHHKWWWWWWWWWWKKKWWWWWKKK",
    ".......KKACCCWWWWWWWKKKWWWWPPPPPWWWWppppWWKK.",
    ".......KKACCCWWWWWWWWWWWWWWWPPPWWWWWppppWWKK.",
    ".......KKKACCCWWWpppppWWWWWWWHWWWWWWWWWWWKKK.",
    "........KKACCCWWWpppppWWWWWWHWHWWWWWWWWWWKK..",
    "........KKKACCCWWWWWWWWWWWWHWWWHWWWWWWWWKKK..",
    ".........KKAACCCWWWWWWWWWWWWuuuWWWWWWWWAKK...",
    ".........KKKAACCCWWWWWWWWWWWWWWWWWWWWWAKKK...",
    ".........KKKAAAACCCWWWWWWWWWWWWWWWWWAKKKK....",
    "....KKKKKKKAACCAAACCCWWWWWWWWWWWWWAAKKKK.....",
    "...KKKKKKKKAACCCCAAAACCCCWWWWWAAAAWWKKK......",
    "..KKKWWWWWKACCCCCWWWAAAAAAAAAAAWWWWWCKK......",
    ".KKKWWWWWWAACCCCCWWWWWWWWWWWWWWWWWWWCKK......",
    "KKKWWWWWWWAACCCCCWWWWWWWWWWWWWWWWWWWCKK......",
    "KKAWWWWWWWAACCCCCWWWWWWWWWWWWWWWWWWWCKK......",
    "KKAWWWWWWWAACCCCCWWWWWWWWWWWWWWWWWWWCKK......",
    "KKAWWWWWWWAAACCCCWWWWWWWWWWWWWWWWWWWAKK......",
    "KKAWWWWWWWWAACCCCCWWWWWWWWWWWWWWWWWCKKK......",
    "KKAAWWWWWWWAAACCCCWWWWWWWWWWWWWWWWWAKKK......",
    "KKKAAWWWWWAACCCCCCCCCWWWWWWCCCCCCCCCKKKK.....",
    ".KKKAAAAAACCWWWWWWWWWCCWWCCWWWWWWWWWCCKK.....",
    "..KKKAAAAACWWWWWWWWWWWCWWCWWWWWWWWWWWCKKK....",
    "...KKKKKKCCWWWWWWWWWWWCCCCWWWWWWWWWWWCCKK....",
    "....KKKKKBCWWWWWWWWuuuCBBCWWWWWWWWuuuCBKK....",
    ".......KKBCCWWWWWWWuuuCBBCCWWWWWWWuuuCBKK....",
    ".......KKKBBCCCCCCCCCBBAABBCCCCCCCCCBBKKK....",
    "........KKKKBBBBBBBBBKKKKKKBBBBBBBBBKKKK.....",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "...........KKKKKKKKKKK....KKKKKKKKKKK........"
  ] };

  const carrot = { x: 20, y: 22, rows: [
    "..........................KK.....",
    ".......................KKKNNK....",
    "......................KNNNNNK....",
    "......................KNNLLNK....",
    "..................KK.KNNNLLNK....",
    "................KKNNKKNNLLLNK..K.",
    "...............KNNNNNKNNLLNK.KKNK",
    "...............KNNUUNKNLLLNKKNNNK",
    "...............KNNUUNNNLLNNNNNNNK",
    "..............KKNNUUUNLLLNNNNNNK.",
    ".............KJJNNNUUNLLNNNNNNNK.",
    "............KJJooJJJUNLLNNNNNNNK.",
    "...KKKKKK..KJJoooooJJJNNNNNNNNK..",
    "..KWWWWWAKKKJooGGooooJJNNNNNKK...",
    ".KWWWWWWWAAJooGGGoooooCWCNNK.....",
    "KWWWWWWWWWAoooGGoooooWWWWWK......",
    "KWWWWWWWWWAAoGGGoooooWWWWWK......",
    "KWWWWWWWWWAAGGGoooooCWWWWWCK.....",
    "KAWWWWWWWAAAGGoooJooCWWWWWCK.....",
    ".KAWWWWWAAAGGGooooJJCWWWWWCK.....",
    ".KAAAAAAAAAOGoooooooJCCWCCK......",
    "..KKAAAAAoGGOOooooJJJCCCCCK......",
    "....KKKKoGGGoooooJJJKKCCCK.......",
    "......KJoGGooooJJJKK..KKK........",
    "......KJoooooJJJKK...............",
    "......KooooJJKKK.................",
    ".....KJooJKKK....................",
    ".....KJJKK.......................",
    "......KK........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 15, 1, 1);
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
    const jump = [0,0,1,2,1,-1,-4,-6,-7,-7,-6,-4,-1,1,2,1][t] || 0;
    const bendEar = [0,0,0,0,0.09,0.16,0.21,0.16,0.08,0,-0.1,-0.16,-0.14,-0.09,0,0.09,0.05][t] || 0;
    tilt(ears, 22, 19, bendEar, 0, jump);
    paint(bunny, 0, jump);
    paint(carrot, 0, jump + (t === 13 ? 1 : 0));
    return canvas;
  };
})();
return rabbit_16bit;
},
function(){
const spellbook_16bit = (() => {
  // 風の魔導書　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", j: "#482333", H: "#733828", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    Q: "#0b5263", Z: "#10959a"
  };

  const cover = { x: -2, y: 3, rows: [
    ".................KKKKKK..............KKKKKK................",
    ".............KKKKKKKKKKKK..........KKKKKKKKKKKK............",
    "........KKKKKKKKKKVVVVKKKKK.....KKKKKKVVVVKKKKKKKKK........",
    "....KKKKKKKKKKVVVVVVVVVVKKKKKKKKKKKKVVVVVVVVVVKKKKKKKKK....",
    ".KKKKKKKKVVVVVVVVVVVVVVVVVKKKKKKKVVVVVVVVVVVVVVVVVKKKKKKKK.",
    "KKKKKVVVVVVVVVVVVNNNNNNVVQQQQQQQQQVVVNNNNNNVVVVVVVVVVVKKKKK",
    "KKGGGGGGGNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNGGGGGGGKK",
    "KKGGGGGGGNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNGGGGGGGKK",
    "KKGGGGGGGNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNGGGGGGGKK",
    "KKGGGGGGGNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNGGGGGGGKK",
    "KKGGGGGGGNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNGGGGGGGKK",
    "KKOOOOOOONNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNOOOOOOOKK",
    "KKOOOOOOONNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNOOOOOOOKK",
    "KKOOOOOOONNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNOOOOOOOKK",
    "KKVNNNNNNNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKVNNNNNNNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKVNNNNNNNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKVNNNNNNNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKVNNNNNNNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKVNNNNNNNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKVNNNNNNNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKVNNNNNNNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKVNNNNNNNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKVNNNNNNNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKVNNNNNNNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKVNNNNNNNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKVNNNNNNNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKVNNNNNNNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKVNNNNNNNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKVNNNNNNNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKVNNNNNNNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKVNNNNNNNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKVNNNNNNNNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNNNNNNNVKK",
    "KKOOOOOOONNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNOOOOOOOKK",
    "KKOOOOOOONNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNOOOOOOOKK",
    "KKGGGGGGONNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNGGGGGGOKK",
    "KKGGGGGGONNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNGGGGGGOKK",
    "KKGYYYGGONNNNNNNNNNNNNNNNQQZZZQQQQNNNNNNNNNNNNNNNNGYYYGGOKK",
    "KKGYYYGGONNNNNNNVVVVVNNNNQQZZZQQQQNNNVVVVVVNNNNNNNGYYYGGOKK",
    "KKGYYYGGOVVVVVVVVVVVVVVVNQQZZZQQQQVVVVVKKKVVVVVVVVGYYYGGOKK",
    "KKGGGGGGOVVVVVVKKKKKKVVVVQQZZZQQQQVVVKKKKKKKKKKKVVGGGGGGOKK",
    "KKOOOOOOOKKKKKKKKKKKKKKVVQQZZZQQQQVKKKKK.KKKKKKKKKOOOOOOOKK",
    "KKKKKKKKKKKKKKKK....KKKKKVVVVVVVVKKKKK.........KKKKKKKKKKKK",
    ".KKKKKKKKK............KKKKKKKKKKKKKK.............KKKKKKKKK.",
    "........................KKKKKKKKKK........................."
  ] };

  const pages = { x: 2, y: 4, rows: [
    ".........KKKKKKKKKK.............KKKKKKKKKK.........",
    ".....KKKKIFFFFFFIIIKK.........KKIIIFFFFFFIKKKK.....",
    "..KKKIFFFFFWWWWFFFFFIKK.....KKIFFFFFWWWWFFFFFIKKK..",
    ".KIFFFWWWWWWWWWFFFFFFFHKK.KKHFFFFFFFWWWWWWWWWFFFIK.",
    "KHIWWWWWWWWWFFFFFFFFFFFIHKHIFFFFFFFFFFFWWWWWWWWWIHK",
    "KHIWWWWFFFFFFFFFFFFFFFFIIOIIFFFFFFFFFFFFFFFFWWWWIHK",
    "KHIFFFFFFOOOOOOOFFFFFFFIjOjIFFFFFFFOOOOOOOFFFFFFIHK",
    "KHIFOOOOOFFFFFFFOOOOFFFIjOjIFFFOOOOFFFFFFFOOOOOFIHK",
    "KHIFFFFFFFFFFFFFFFFFFFFIjOjIFFFFFFFFFFFFFFFFFFFFIHK",
    "KHIFFFGGFFFFFFFFFFFFFFFIjOjIFFFFFFFFFFFFFFFGGFFFIHK",
    "KHIFFFGGFFFFFGFFFFFFFFFIjOjIFFFFFFFFFGFFFFFGGFFFIHK",
    "KHIFFFGGFFFFTGTFFFFFFFFIjOjIFFFFFFFFTGTFFFFGGFFFIHK",
    "KHIFFFFFFFTTGGGTTFFFFFFIjOjIFFFFFFTTGGGTTFFFFFFFIHK",
    "KHIFFFFFFTFFGUGFFTFFFFFIjOjIFFFFFTFFGUGFFTFFFFFFIHK",
    "KHIFFFFFTFFGGUUGFFTFFFFIjOjIFFFFTFFGUUGGFFTFFFFFIHK",
    "KHIFFFFFTFFGUUUGFFTFFFFIjOjIFFFFTFFGUUUGFFTFFFFFIHK",
    "KHIFFFFTFGGGUUUUGGFTFFFIjOjIFFFTFGGUUUUGGGFTFFFFIHK",
    "KHIFFFFGGGGUUUUUGGGGFFFIjOjIFFFGGGGUUUUUGGGGFFFFIHK",
    "KHIFFFFTGGGGUUUUGGGTFFFIjOjIFFFTGGGUUUUGGGGTFFFFIHK",
    "KHIFFFFFTFGGUUUGGFTFFFFIjOjIFFFFTFGGUUUGGFTFFFFFIHK",
    "KHIFFFFFTFFGGUUGFFTFFFFIjOjIFFFFTFFGUUGGFFTFFFFFIHK",
    "KHIFFFFFFTFFGUGFFTFFFFFIjOjIFFFFFTFFGUGFFTFFFFFFIHK",
    "KHIFFFFFFFTTGGGTTFFFFFFIjOjIFFFFFFTTGGGTTFFFFFFFIHK",
    "KHIFFFFFFFFFTGTFFGGFFFFIjOjIFFFFGGFFTGTFFFFFFFFFIHK",
    "KHIFFFFFFFFFFGFFFGGFFFFIjOjIFFFFGGFFFGFFFFFFFFFFIHK",
    "KHIFFFFFFFFFFFFFFGGFFFFIjOjIFFFFGGFFFFFFFFFFFFFFIHK",
    "KHIFFFFFFFFFFFFFFFFFFFFIjOjIFFFFFFFFFFFFFFFFFFFFIHK",
    "KHIFFFFFFOOOOOOOFFFFFFFIjOjIFFFFFFFOOOOOOOFFFFFFIHK",
    "KHIFOOOOOFFFFFFFOOOOFFFIjOjIFFFOOOOFFFFFFFOOOOOFIHK",
    "KHIFFFFFFFFFFFFFFFFFFFFIjOjIFFFFFFFFFFFFFFFFFFFFIHK",
    "KHIFFFFFFFFFFFIIIFFFFFFIjOjIFFFFFFIIIFFFFFFFFFFFIHK",
    "KHIFFFFFFFIIIIIIIIIIIFFIjOjIFFIIIIIIIIIIIFFFFFFFIHK",
    "KHIFFFIIIIIIIIIIIIIIIIIIjOjIIIIIIIIIIIIIIIIIIFFFIHK",
    "KHIIIIIIITTTTTTTTTTIIIIIjOjIIIIITTTTTTTTTTIIIIIIIHK",
    "KHIIITTTTTTTHHHHHTTTTTTIjOjITTTTTTHHHHHTTTTTTTIIIHK",
    "KHTTTTHHHHHHHHHHHHHHTTTTjjjTTTTHHHHHHHHHHHHHHTTTTHK",
    "KHHHHHHHHHKKKKKHHHHHHHHHTTTHHHHHHHHHKKKKKHHHHHHHHHK",
    "KHHHKKKKKK.....KKKKKHHHHHHHHHHHKKKKK.....KKKKKKHHHK",
    ".KKK................KKKKHHHKKKK................KKK.",
    "........................KKK........................"
  ] };

  const ribbon = { x: 23, y: 35, rows: [
    ".KKKKKKK.",
    "KMRRRRMMK",
    "KMRRRRMMK",
    "KMPPRRMMK",
    "KMPPRRMMK",
    "KMPPRRMMK",
    "KMPPRRMMK",
    "KMPPRRMMK",
    "KMPPRRMMK",
    "KMPPRRMMK",
    "KMRRRRMMK",
    "KMRRRRMMK",
    "KMRRRRMMK",
    "KMMMMMMMK",
    "KMMMKMMMK",
    "KMMK.KMMK",
    "KMK...KMK",
    ".K.....K."
  ] };

  const lift = { x: 26, y: 4, rows: [
    "................KKKK.",
    "............KKKKWWWTK",
    "........KKKKWWWWWWWTK",
    "....KKKKWWWWWWWWWWWTK",
    ".KKKWWWWWWWWWWWWWWWTK",
    "KWWWWWWWWWWWWWWWWWWTK",
    "KWWWWWWWWWWWWWWWWWWTK",
    "KWWWWWWWWWWWWWWWWWWTK",
    "KWWWWWWWWWWWWWWWWWWTK",
    "KWWWWWWWWWWWWWWWWWWTK",
    "KWWWWWWWWWWWWWWWWWWTK",
    "KWWWWWWWWWWWWWWWWWWTK",
    "KWWWWWWWWWWWWWWWWWWTK",
    "KWWWWWWWWWWWWWWWWWWTK",
    "KWWWWWWWWWWWWWWWWWWTK",
    "KWWWWWWWWWWWWWWWWWWTK",
    "KWWWWWWWWWWWWWWWWWWTK",
    "KWWWWWWWWWWWWWWWWWWTK",
    "KWWWWWWWWWWWWWWWWWWTK",
    "KWWWWWWWWWWWWWWWWWWTK",
    "KWWWWWWWWWWWWWWWWWWTK",
    "KWWWWWWWWWWWWWWWWWWTK",
    "KWWWWWWWWWWWWWWWWFFFK",
    "KWWWWWWWWWWWWWFFFFFFK",
    "KWWWWWWWWWWFFFFFFFWTK",
    "KWWWWWWWWFFFFFFWWWWTK",
    "KWWWWWFFFFFFWWWWWWWTK",
    "KWWFFFFFFFWWWWWWWIITK",
    "KFFFFFFWWWWWWWIIIIITK",
    "KFFFWWWWWWWIIIIIIIITK",
    "KWWWWWWWWIIIIIIIIIITK",
    "KWWWWWIIIIIIIIIITTTTK",
    "KWWIIIIIIIIITTTTTKKK.",
    "KIIIIIIITTTTTKKKK....",
    "KIIITTTTKKKKK........",
    "KTTTKKKK.............",
    ".KKK................."
  ] };

  const arch = { x: 26, y: -1, rows: [
    ".........KK.",
    "........KWTK",
    ".......KWWTK",
    "......KWWWTK",
    ".....KWWWWTK",
    "....KWWWWWTK",
    "....KWWWWWTK",
    "...KWWWWWWTK",
    "..KWWWWWWWTK",
    ".KWWWWWWWWTK",
    "KWWWWWWWWWTK",
    "KWWWWWWWWWTK",
    "KWWWWWWWWWTK",
    "KWWWWWWWWWTK",
    "KWWWWWWWWWTK",
    "KWWWWWWWWWTK",
    "KWWWWWWWWWTK",
    "KWWWWWWWWWTK",
    "KWWWWWWWWWTK",
    "KWWWWWWWWWTK",
    "KWWWWWWWWWTK",
    "KWWWWWWWWWTK",
    "KWWWWWWWWFFK",
    "KWWWWWWWFFFK",
    "KWWWWWWWFFTK",
    "KWWWWWWFFFTK",
    "KWWWWWFFFWTK",
    "KWWWWFFFWITK",
    "KWWWWFFWWITK",
    "KWWWFFFWIITK",
    "KWWFFFWIIITK",
    "KWFFFWIIITTK",
    "KWFFWWIITTK.",
    "KFFFWIITTK..",
    "KFFWIITTK...",
    "KWWIIITK....",
    "KWWIITK.....",
    "KWIITK......",
    "KIITK.......",
    "KITK........",
    "KTK.........",
    ".K.........."
  ] };

  const vertical = { x: 26, y: -4, rows: [
    "..KK.",
    ".KWTK",
    ".KWTK",
    ".KWTK",
    ".KWTK",
    ".KWTK",
    ".KWTK",
    ".KWTK",
    "KWWTK",
    "KWWTK",
    "KWWTK",
    "KWWTK",
    "KWWTK",
    "KWWTK",
    "KWWTK",
    "KWWTK",
    "KWWTK",
    "KWWTK",
    "KWWTK",
    "KWWTK",
    "KWWTK",
    "KWWTK",
    "KWFFK",
    "KWFFK",
    "KWFFK",
    "KWFFK",
    "KWFFK",
    "KWFFK",
    "KWFFK",
    "KWFFK",
    "KFFFK",
    "KFFTK",
    "KFFTK",
    "KFFTK",
    "KFFTK",
    "KFFK.",
    "KFFK.",
    "KFFK.",
    "KWTK.",
    "KWTK.",
    "KWTK.",
    "KIK..",
    "KIK..",
    "KTK..",
    ".K..."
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
    paint(cover);
    paint(pages);
    const index = [0,0,1,1,2,2,1,1,0,0][t - 5];
    if (index !== undefined) {
      const sheet = [lift, arch, vertical][index];
      const side = t < 10 ? 1 : -1;
      sheet.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          dot(27 + (sheet.x + i - 27) * side, sheet.y + j, row[i]);
        }
      });
    }
    paint(ribbon);
    return canvas;
  };
})();
return spellbook_16bit;
},
function(){
const taiyaki_16bit = (() => {
  // あんこのたい焼き　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e"
  };

  const waffle = { x: -2, y: 3, rows: [
    ".............................KKK...........................",
    "............................KKKKKK....KKK..................",
    "............................KKHKKKKKKKKKKK.................",
    "...........................KKKHHHKKKKKKHKKK................",
    "...........................KKHOHHHHKKHHOHKK................",
    "..........................KKKHOOOHHHHHOOHKKK...............",
    "..KKKK....................KKHOOOOOOHHOOOOHKK...............",
    ".KKKKKKK.................KKKHOOOOOOOOOOOOHKKK..............",
    ".KKHHKKKKK...............KKHOOOOOOOOOOOOOOHKK..............",
    ".KKHHHHKKKKK...........KKKKHOOOOOOOOOOOOOOHKKK.............",
    ".KKHOHHHHKKKKK......KKKKKKHGGGGGGGGGGGGGTTHHKKKKK..........",
    "KKKHOOOHHHHKKKKK...KKKKKGGGGGGGGGGGGGGGGGGGTTKKKKKKK.......",
    "KKHHGOOOOHHHHKKKKKKKKGGGGGGIIIGGGOOGGGGGGTTTTGGGKKKKK......",
    "KKHHGGGOOOOHHHHKKKKKGGGGGIIIIIGOOOOGGGGJJTGGGGGGGGGKKK.....",
    "KKHHHTTGOOOOOHHHKKGGGGGIIIIIOGOOIOOGGGTJJGGGGGGGGGGGKKK....",
    "KKKHHTTTGGOOOOOHHGGGGIIIIIOOOGOIGOOOGGJJJGGGGIIIGGGGGKKK...",
    ".KKHHHTTTTGGOOOOHGGGGIIIOOIOOGIGGGOOGTJJGGIIIIIIGGGGGGKKK..",
    ".KKKHHGTTTTGGOOOGGGGGGGGOIGOOOGGGGOOTTJJGGIIOOOOOGGGGGGKK..",
    "..KKHHOGGTTTGGGGGGGGGOOGIGGGOOGGGGGGTJJJGGGOIIIIIOGGGGGKK..",
    "..KKKHHGYGTTTGGGGGGOOOOGGGGGOOGGGGGGTJJGGGOIIHYYHHOGGGGKKK.",
    "...KKHHOGYGTTTTGGGOOIOOGGGGGGGGGGOOTJJJGGGOIIHYYHHOGGGGGKK.",
    "...KKKHOGGYYTTTGGGOIGOOOGGGGGGGOOOOTJJGGGGOIIHHHHHOGGGGGKKK",
    "....KKHHOGGGYGJGGGIGGGOOGGGOOGOOIOOTJJGGGGOIIHHHHHOGGGGGHKK",
    "....KKKHOGGGGGJGGGGGGGOOGOOOOGOIGOOOJJJGGGOIIHHHHHOGGGGGHKK",
    "....KKKHOGGGGGJGGGGGGGGGOOIOOGIGGGOOTJJGGGGOIIIIIOGGGGGJJKK",
    "....KKHOGGGGGGJTGGGGGGGGOIGOOOOOOOOOTJJGGGGGOOOOOGGGJJJJKKK",
    "...KKKHOGGGGOOJTTGGGGOOGIGGGOOOOGGGOOOOOOOGGGJJJJJJJJJJKKK.",
    "...KKHHOGGOOGGGTTGGOOOOGGGGGOOOOGGGGGGGOOGGGGJJJJJJJJJGKK..",
    "..KKKHOGOOGGGGOJTTOOIOOGGGGGGGGGGGGGGGOOGGGGGGJJJJJJJGHKKK.",
    "..KKHHOOGGGGOOHOTTOIGOOOGGGOOGGGGGGGOOOOGGGGGGGGGGGGGOHHKK.",
    ".KKKHHGGGGGOOHHHJTITTGOOGOOOOGGGGGGOOOOOOOGGGGGGGGGGJOHKKK.",
    ".KKHHHGGGGOHHHHHHJTTTTOOOOIOOGGGGOOOOGGOOOOGGGGGGGGJOHKKK..",
    "KKKHHOGGGOHHHHKHHHJTTTTTOITOOOOOOOOOGGGGTOOOOGGGTTJHHHKK...",
    "KKHHHGGOOHHHKKKKHHHJTTTTITTTOOOOOOOOTTTTTTOOOOTTTJHHHKKK...",
    "KKHHHGOOHHHKKKKKKHHHJJTTTTTOJOOTTTTTTTTTTTTTOOTJJHHHKKK....",
    "KKKHOOHHHHKKK..KKKKHHJJJTTTJTTTTTTTTTTTTTTTTTJJJHHHKKK.....",
    ".KKHOHHHKKKK....KKKKHHOJJJJJTTTTTTJTTTTTTTJJJJHHHKKKK......",
    ".KKKHHHKKKK.......KKKHHOOOJJJJJJJJJJJJJJJJJHHKKKKKKK.......",
    "..KKHKKKK..........KKHHHOOOOOOJJJJJJJJJOHHKKKKKKKK.........",
    "..KKKKKK...........KKKHHOOOOOOHHOOOOOOOOHHKKKK.............",
    "...KKK..............KKKHHOOHHHHHHHOOOOOHHKKK...............",
    ".....................KKHHHHHHKKKHHHHOOHHKKK................",
    ".....................KKKHHKKKKKKKKHHHHHHKK.................",
    "......................KKKKKKKK.KKKKKKHHKKK.................",
    ".......................KKKK......KKKKKKKK..................",
    "....................................KKKK..................."
  ] };

  const curl = { x: 16, y: 0, rows: [
    "..CC",
    ".CW.",
    "CWW.",
    "WW..",
    ".WW.",
    "..WW",
    "..CW",
    ".CW.",
    ".W.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 17, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    paint(waffle);
    for (let i = 0; i < 2; i++) {
      const age = (t + i * 19) % 40;
      if (age >= 32) continue;
      curl.rows.forEach((row, j) => {
        if (j < 7 - age || j > 31 - age) return;
        const x = 14 + i * 21 + Math.round(Math.sin((j + age) / 3));
        const y = j + 5 - i * 6 - Math.floor(age / 4);
        for (let k = 0; k < row.length; k++) dot(x + k, y, row[k]);
      });
    }
    return canvas;
  };
})();
return taiyaki_16bit;
},
function(){
const torii_16bit = (() => {
  // 竹林の鳥居　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55"
  };

  const bamboo = { x: -1, y: 11, rows: [
    "....KKKK..................................................",
    "...KVUUVK....................................K............",
    "...KVUUVK...................................KLK..KKKK.....",
    ".K.KVUUVK...................................KLNKKVUUVK....",
    "KLKKVUUVK...................................KNLKKVUUVK....",
    "KNLKVUUVK...................................KNLNKVUUVK..K.",
    ".KNLNUUVK....................................KNLNVUUVK.KLK",
    ".KNLNNLNNK...................................KNLNNUUVKKNLK",
    ".KNNLNNNNK...................................KNNLNUUVKNLNK",
    "..KNNNNVK....................................KNNLNNLNNNLNK",
    "...KNNNVK.....................................KNNNNNNNLNNK",
    "...KVNNVK....K.................................KNNNUNNNNK.",
    "...KVUNVK...KLK.................................KNNNNNNK..",
    "...KVUUVK..KNLK.................................KNNNNKK...",
    "...KVUUVK..KLNK.................................KVNNVK....",
    "...KVUUVK.KNLNK.................................KVUNVK....",
    "..KKVUUVKKNLNK..................................KVUUVK....",
    ".KLNLLLNNNNLNK..................................KVUUVK....",
    ".KLNNNNNNNLNNK..................................KVUUVK.K..",
    ".KNLNUUVNNLNNK.................................KNLLLNNKLK.",
    ".KNLNUUVNNNNK..................................KNNNNNNNLK.",
    ".KNNLNUNNNNK....................................KVUUVKLNK.",
    ".KNNLNNNNNK.....................................KVUUVNLNK.",
    "..KNNNNNNNK.....................................KVUUVNLNK.",
    "...KNNNNNK......................................KVUUNNLNK.",
    "...KNNNNK.......................................KVUUNLNNK.",
    "...KVNNVK..................................K....KVUNNLNNK.",
    "..KNLLNNNK................................KLK...KVUNNNNK..",
    ".KKNNNNNNK................................KNLK..KVUNNNK...",
    "KLKKVUUVK..................................KNLKKNLLNNNK...",
    "KNLKVUUVK..................................KNLNNNNNNNNK...",
    ".KNLNUUVK...................................KNLNNVNNVK....",
    ".KNLNNUVK...................................KNNLNNNUVK....",
    ".KNNLNNVK....................................KNNNNUUVK....",
    "..KNNNNVK.....................................KNNNUUVK....",
    "...KNNNVK......................................KNNNUVK....",
    "...KVNNVK.......................................KNNUVK....",
    "..KNLLNNNK......................................KVNUVK....",
    "..KNNNNNNK......................................KVUUVK....",
    "...KVVVVK.......................................KVVVVK....",
    "....KKKK.........................................KKKK....."
  ] };

  const gate = { x: -2, y: -2, rows: [
    ".KKKKK...............................................KKKKK.",
    "KKKKKKKKKK.......................................KKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKKKK",
    ".KKKKDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDKKKK.",
    ".KKKKKDDDDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDKKKK.",
    "..KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK..",
    "..KKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKRRPPPPPPPPPPPPPPHHHHHHHHHHHPPPPPPPPPPPPPPPRKKKK....",
    ".....KKKRRRRRRRRRRRRRRRRHGGGGGGGGGHRRRRRRRRRRRRRRRRKKK.....",
    "......KKKKKEEEEEEEEEEEEEHGMMMMMMMGHEEEEEEEEEEEEEKKKKK......",
    ".......KKKKEEEEEEEEEEEEEHGMMMYMMMGHEEEEEEEEEEEEEKKKK.......",
    ".........KKKMRRREEMMKKKKHGMMYYYMMGHKKKKMRRREEMMKKK.........",
    "......KKKKKKMRRREEMMKKKKHGMMYYYMMGHKKKKMRRREEMMKKKKKK......",
    ".....KKKKKKKMRRREEMMKKKKHGMYYYYYMGHKKKKMRRREEMMKKKKKKK.....",
    ".....KKRRPPPPPPPPPPPPPPPHGMMYYYMMGHPPPPPPPPPPPPPPPRRKK.....",
    ".....KKRRRRRRRRRRRRRRRRRHGMMYYYMMGHRRRRRRRRRRRRRRRRRKK.....",
    ".....KKRRRRRRRRRRRRRRRRRHGMMMYMMMGHRRRRRRRRRRRRRRRRRKK.....",
    ".....KKRRRRRRRRRRRRRRRRRHGMMMMMMMGHRRRRRRRRRRRRRRRRRKK.....",
    ".....KKMMMMMMMMMMMMMMMMMHGGGGGGGGGHMMMMMMMMMMMMMMMMMKK.....",
    ".....KKMMMMMMMMMMMMMMMMMHHHHHHHHHHHMMMMMMMMMMMMMMMMMKK.....",
    ".....KKKKKKMRPREEEMKKKKKKKKKKKKKKKKKKKKKPRRREEMMKKKKKK.....",
    "......KKKKKMRPREEEMKKKKKKKKKKKKKKKKKKKKKPRRREEMMKKKKK......",
    ".........KKMRPREEMMKK.................KKPRRREEMMKK.........",
    ".........KKMRPREEMMKK.................KKPRRREEMMKK.........",
    ".........KKMRPREEMMKK.................KKPRRREEMMKK.........",
    ".........KKMRPREEMMKK.................KKMPRREEMMKK.........",
    ".........KKMPRREEMMKK.................KKMPRREEMMKK.........",
    ".........KKMPRREEMMKK.................KKMPRREEMMKK.........",
    ".........KKMPRREEMMKK.................KKMPRREEMMKK.........",
    ".........KKMPRREEMMKK.................KKMPRREEMMKK.........",
    ".........KKMPRREEMMKK.................KKMPRREEMMKK.........",
    ".........KKMPRREEMMKK.................KKMPRREEMMKK.........",
    ".........KKMPRREEMMKK.................KKMPRREEMMKK.........",
    ".........KKMPRREEMMKK.................KKMPRREEMMKK.........",
    ".........KKMPRREEMMKK.................KKMPRREEMMKK.........",
    ".........KKRPRREEMMKK.................KKMRPRREMMKK.........",
    ".........KKPRRREEMMKK.................KKMRPRREMMKK.........",
    ".........KKPRREEEMMKK.................KKMEPRREEMKK.........",
    "........KKKPRREEEMMKK.................KKMEPRREEMKKK........",
    "........KKMPRREEEMKKK.................KKKEPRREEMMKK........",
    "........KKMPRREEEMKK...................KKEPRREEMMKK........",
    "........KKMRRREEMMKK...................KKMRRREEMMKK........",
    "........KKGGGGGGGGKK...................KKGGGGGGGGKK........",
    ".......KKKGGGGGGGGKKK.................KKKGGGGGGGGKKK.......",
    ".......KKKDBBBDDDDKKK.................KKKDBBBDDDDKKK.......",
    ".......KKKDBBBDDDDKKK.................KKKDBBBDDDDKKK.......",
    ".......KKKDBBBDDDDKKK.................KKKDBBBDDDDKKK.......",
    ".......KKKDBBBDDDDKKK.................KKKDBBBDDDDKKK.......",
    ".......KKKDBBBDDDDKKK.................KKKDBBBDDDDKKK.......",
    ".......KKKDDDDDDDDKKK.................KKKDDDDDDDDKKK.......",
    ".......KKKDDDDDDDDKKK.................KKKDDDDDDDDKKK.......",
    ".......KKKKKKKKKKKKKK.................KKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKK...................KKKKKKKKKKKK........",
    ".........KKKKKKKKKK.....................KKKKKKKKKK........."
  ] };

  const rope = { x: 12, y: 20, rows: [
    ".KK.........................KK.",
    "KGGKK.....................KKGGK",
    "KGGOGKKK...............KKKGOGGK",
    "KOOOGGGOKKK.........KKKOGGGOOOK",
    "KHHOOGGOGGGKKKKKKKKKGGGOGGOOHHK",
    ".KKHHOOOGGGOGGGOGGGOGGGOOOHHKK.",
    "...KKHHHOOOOGGGOGGGOOOOHHHKK...",
    ".....KKKHHHOOOOOOOOOHHHKKK.....",
    "........KKKHHHHHHHHHKKK........",
    "...........KKKKKKKKK..........."
  ] };

  const paper = { x: -1, y: -1, rows: [
    "..KKKK..",
    ".KWWWCK.",
    ".KWWCCK.",
    "KWWWCK..",
    ".KWWWCK.",
    "..KWWWCK",
    "..KWWCK.",
    ".KWWCK..",
    ".KWCCCK.",
    "..KWWCK.",
    "..KCCAK.",
    "...KKK.."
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
    const t = frame % 48;
    paint(bamboo);
    paint(gate);
    for (const [x, y] of [[16, 25], [24, 28], [32, 25]]) {
      const phase = t * Math.PI / 24 + x / 7;
      tilt(paper, 2, 0, 0.24 * Math.sin(phase), x, y);
    }
    paint(rope);
    return canvas;
  };
})();
return torii_16bit;
},
function(){
const cactus_16bit = (() => {
  // 花咲くサボテン　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", m: "#981859",
    r: "#de4180", p: "#ff90b5", u: "#ffcedc"
  };

  const plant = { x: -2, y: 6, rows: [
    ".....................KKKKKKKK.....................",
    "....................KKKKKKKKKK....................",
    "...................KKKUNNNNVKKK...................",
    "..................KKKUUUNNNNVKKK..................",
    ".................KKKUUUUUNNNNVKKK.................",
    "................KKKUUUUUUUNNNNVKKK......KKKKK.....",
    "...............KKKULLUUUUUUNNNNVKKK....KKKKKKK....",
    "..............KKKULLLLUUUUUUVVNNVKKK..KKKVVVKKK...",
    ".............KKKNULLLLWUUUUUVVNNNVKKKKKKUUNVVKKK..",
    "............KKKNNULLLLVIIUUUVVUNNNVKKKKUUUUNVVKKK.",
    "............KKVNNULLLLUIIUUUVVUNNNVVKKULLUFFNVVKKK",
    "............KKVWNULLLLUVUUUUVVWNNNVVKVULLUFFNNVVKK",
    ".....KKKKK..KKVVIILLLLUUUUUUVVVIINVVKVULLUUUNNVVKK",
    "....KKKKKKK.KKVNIILLLLUUUUUUVVUIINVVKVULLUUUNNVVKK",
    "...KKKVVVKKKKKVNVULLLLUUUUUUVVUVNNVVNVULLUUUNNVVKK",
    "..KKKUUNVVKKKKVNNULLLLUWUUUUVVUNNNVVNVUUUUUIIVVVKK",
    ".KKKUUUUNVVKKKVNNULLLLUVIIUUVVUNNNVVNVVUUUUIIVVVKK",
    "KKKULLUFFNVVNNVNNULLLLUUIIUUVVUNNNVVNNVVUUNVVVVKKK",
    "KKVULLUFFNVVVNVNNWLLLLUUVUUUVVUNNNVVNNNVVVVVVVVVKK",
    "KKVVLLUUNVVVVNVNNVIILLUUUUUUVVUNNNVVNNNNVVVVVVVKKK",
    "KKKVLLUNVVVVNNVNNUIILLUUUUUUNVWUNNVVNNNNNVVVVVKKK.",
    "KKVVLLVVVVVNNNVNNUVLLLUUUUUUNVVIINVVVVVVVVVVVKKK..",
    "KKKVVVVVIINNNNVNNULLLLUUUUUUNVVIINVVVVVVVVVVKKK...",
    ".KKKVVVVIINNNNVNNULLLLUWUUUUNVVVNNVVKKKKKKKKKK....",
    "..KKKVVVVVVVVVVNNULLLLUVIIUUNVVUNNVVKKKKKKKKK.....",
    "...KKKVVVVVVVVVNNULLLLUUIIUUNVVUNNVVKK............",
    "....KKKKKKKKKKVNNWLLLLUUVUUUNVVUNNVVKK............",
    ".....KKKKKKKKKVNNVIILLUUUUUUNVVUNNVVKK............",
    "............KKKVNUIILLUUUUUUNVVUNVVKKK............",
    ".............KKKVNVLLLUUUUUNNVVUVVKKK.............",
    "..............KKKVNLLUUUUUNNNVVUVKKK..............",
    "...............KKKVNUUUUUNNNNVVUKKK...............",
    "................KKKVNUUUNNNNNVVKKK................",
    ".................KKKVNUNNNNNVVKKK.................",
    "..................KKKVNNNNNVVKKK..................",
    "...................KKKVVVVVVKKK...................",
    "....................KKKKKKKKKK....................",
    ".....................KKKKKKKK....................."
  ] };

  const pot = { x: 3, y: 32, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKTTIIIIIIIIIIIIIIIIIITTTTTTTTTTTTKKK.",
    "KKKJTTIIIIIIIIIIIIIIIIIITTTTTTTTTTTTJKKK",
    "KKJJTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOJKK",
    "KKJJTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOJKK",
    "KKHJJJJJJJJJJJJJJJJJJJJJJJJJJOOOOOOOOHKK",
    "KKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKK",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKHJJOOTTOOOOOOOOOOOOOOOOOJJJJJHHKK..",
    "...KKHHHHHHHRHHHHHHRHHHHHHRHHHHHHJHKKK..",
    "...KKHHHIIIIRRIIIIIRRIIIIIRRIIIIIJHKK...",
    "...KKHHHIIIRRRRIIIRRRRIIIRRRRIIIIHHKK...",
    "...KKKHHIIIIRRIIIIIRRIIIIIRRIIIIIHHKK...",
    "....KKHHHHHHRHHHHHHRHHHHHHRHHHHHHHKKK...",
    "....KKHHJJOOTTOOOOOOOOOOOOOOJJJJJHKK....",
    "....KKHHJJOOTTOOOOOOOOOOOOOOJJJJHHKK....",
    "....KKKHHJOOOOOOOOOOOOOOOOOOJJJJHHKK....",
    ".....KKHHJJJJJJJJJJJJJJJJJJJJJJJHKKK....",
    ".....KKHHHHHHHHHHHHHHHHHHHHHHHHHHKK.....",
    ".....KKKHHHHHHHHHHHHHHHHHHHHHHHHKKK.....",
    "......KKKKHHHHHHHHHHHHHHHHHHHHKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".........KKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  const bud = { x: 17, y: -1, rows: [
    "....KKKK.....",
    "...KrrrmKK...",
    "..KppprrmmK..",
    ".KpuupprrmmK.",
    ".KpuupprrmmK.",
    "KrpuupprrrmmK",
    "KrppppprrrmmK",
    "KrppppprrrmmK",
    "KmrppprrrmmmK",
    "KmrrrrrrrmmmK",
    ".KmrrrrrmmmK.",
    ".KmmrrrmmmmK.",
    "..KmmmmmmmK..",
    "...KKmmmKK...",
    ".....KKK....."
  ] };

  const petal = { x: 15, y: -2, rows: [
    "...K.......",
    "..KmK......",
    "..KrmKK....",
    ".KmrrmmK...",
    ".KrpprmmK..",
    "KmrppprmK..",
    "KmrrpprmmK.",
    "KmmrppprmK.",
    ".KmrrpprmmK",
    ".KmrrrrrrmK",
    ".KmmrrrrrK.",
    "..KKmmrrmK.",
    "....KKmmK..",
    "......KK..."
  ] };

  const center = { x: 17, y: 5, rows: [
    ".....GGG.....",
    "...YWWYGGG...",
    ".mGYWWYGGGGm.",
    "mmGYYYYGGGGmm",
    "mmGGGGGGGGGmm",
    "mmmGGGGGGGmmm",
    ".mmmmGGGmmmm.",
    "...mmmmmmm..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 9, 1, 1);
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
    const open = Math.pow(Math.sin(t * Math.PI / 64), 2);
    paint(plant);
    paint(pot);
    paint(bud);
    if (open > 0.15) {
      tilt(petal, 23, 10, -1.1 * open);
      tilt(petal, 23, 10, 0.98 + 1.1 * open);
      if (open > 0.4) {
        tilt(petal, 23, 10, -0.34 * open);
        tilt(petal, 23, 10, 0.98 + 0.34 * open);
        paint(center, 0, Math.round(2 - open * 2));
      }
    }
    return canvas;
  };
})();
return cactus_16bit;
},
function(){
const hourglass_16bit = (() => {
  // 時の砂時計　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", a: "#202e63", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const frameGold = { x: -2, y: -2, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGKKK..",
    ".KKKGGYYYYYWWWWWWWWYYYYYYYYYYYYYYGGGGGGGGGGGKKK.",
    "KKKOGGYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGGGOKKK",
    "KKHOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHKK",
    "KKKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK",
    ".KKHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHKK.",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    "KKHYYYGGGaccccccccccccccccccccccccccccaYYYGGGHKK",
    "KKHYYYGGGaccddnnnnnnnnnnnnnnnnnnddddccaYYYGGGHKK",
    "KKHGGGGGGaccddnnnnnnnnnnnnnnnnnnddddccaGGGGGGHKK",
    "KKHHHHHHHaccWWnnnnnnnnnnnnnnnnnnddddccaHHHHHHHKK",
    "KKKHHHHHHKacWWdnnnnnnnnnnnnnnnnnddddcaKHHHHHHKKK",
    ".KKHYYOOHKacWWWnnnnnnnnnnnnnnnnndddccaKHYYOOHKK.",
    ".KKHYYOOHKaccWWnnnnnnnnnnnnnnnnndddccaKHYYOOHKK.",
    ".KKHYYOOHKaccWWdnnnnnnnnnnnnnnnddddccaKHYYOOHKK.",
    ".KKHYYOOHKKacWWddnnnnnnnnnnnnnddddccaKKHYYOOHKK.",
    ".KKHYYOOHKKKaccddnnnnnnnnnnnnndddccaKKKHYYOOHKK.",
    ".KKHYYOOHKKKaccdddnnnnnnnnnnnddddccaKKKHYYOOHKK.",
    ".KKHYYOOHKKKKaccdddnnnnnnnnnddddccaKKKKHYYOOHKK.",
    ".KKHYYOOHKKKKKaccdddnnnnnnnddddccaKKKKKHYYOOHKK.",
    ".KKHYYOOHKK.KKKaccdddnnnnnddddccaKKK.KKHYYOOHKK.",
    ".KKHYYOOHKK..KKKaccddnnnnndddccaKKK..KKHYYOOHKK.",
    ".KKHYYOOHKK...KKKaccddnnndddccaKKK...KKHYYOOHKK.",
    ".KKHYYOOHKK....KKaccdddnddddccaKK....KKHYYOOHKK.",
    ".KKHYYOOHKK....KKKaccddddddccaKKK....KKHYYOOHKK.",
    ".KKHYYOOHKK.....KKKaccddddccaKKK.....KKHYYOOHKK.",
    ".KKHYYOOHKK......KKaccddddccaKK......KKHYYOOHKK.",
    ".KKHYYOOHKK.....KKKaccddddccaKKK.....KKHYYOOHKK.",
    ".KKHYYOOHKK....KKKaccddddddccaKKK....KKHYYOOHKK.",
    ".KKHYYOOHKK....KKaccdddnddddccaKK....KKHYYOOHKK.",
    ".KKHYYOOHKK...KKKaccddnnndddccaKKK...KKHYYOOHKK.",
    ".KKHYYOOHKK..KKKaccddnnnnndddccaKKK..KKHYYOOHKK.",
    ".KKHYYOOHKK.KKKaccdddnnnnnddddccaKKK.KKHYYOOHKK.",
    ".KKHYYOOHKKKKKaccWWdnnnnnnnddddccaKKKKKHYYOOHKK.",
    ".KKHYYOOHKKKKaccWWWnnnnnnnnnddddccaKKKKHYYOOHKK.",
    ".KKHYYOOHKKKaccdWWnnnnnnnnnnnddddccaKKKHYYOOHKK.",
    ".KKHYYOOHKKKaccWWWnnnnnnnnnnnndddccaKKKHYYOOHKK.",
    ".KKHYYOOHKKaccWWWnnnnnnnnnnnnnddddccaKKHYYOOHKK.",
    ".KKHYYOOHKaccdWWnnnnnnnnnnnnnnnddddccaKHYYOOHKK.",
    ".KKHYYOOHKaccddnnnnnnnnnnnnnnnnndddccaKHYYOOHKK.",
    ".KKHYYOOHKacWWdnnnnnnnnnnnnnnnnndddccaKHYYOOHKK.",
    "KKKHHHHHHKacWWdnnnnnnnnnnnnnnnnnddddcaKHHHHHHKKK",
    "KKHYYYGGGaccWWnnnnnnnnnnnnnnnnnnddddccaYYYGGGHKK",
    "KKHYYYGGGaccddnnnnnnnnnnnnnnnnnnddddccaYYYGGGHKK",
    "KKHGGGGGGaccddnnnnnnnnnnnnnnnnnnddddccaGGGGGGHKK",
    "KKHHHHHHHaccccccccccccccccccccccccccccaHHHHHHHKK",
    "KKKHHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHKKK",
    ".KKHGGYYYYYWWWWWWWWYYYYYYYYYYYYYYGGGGGGGGGGGHKK.",
    "KKKOGGYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGGGOKKK",
    "KKHOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHKK",
    "KKKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK",
    ".KKKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK.",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 14, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    // 砂が落ちきってから、容器ごと半回転する。
    const flip = Math.max(0, (t - 56) / 16);
    const angle = Math.PI * (1 - Math.cos(flip * Math.PI)) / 2;
    const c = Math.cos(angle), s = Math.sin(angle);
    const level = Math.min(t / 55, 1);
    for (let y = -34; y <= 34; y++) {
      for (let x = -34; x <= 34; x++) {
        const u = Math.round(21.5 + (x + 0.5) * c + y * s);
        const v = Math.round(26 + y * c - (x + 0.5) * s);
        const row = frameGold.rows[v - frameGold.y];
        if (!row || !row[u - frameGold.x]) continue;
        let color = row[u - frameGold.x];
        const distance = Math.abs(u - 21.5);
        const width = Math.min(11, Math.abs(v - 26) * 0.8);
        if (distance <= width && v >= 11 && v <= 41) {
          const top = 11 + 15 * (1 - Math.sqrt(1 - level));
          const heap = 42 - Math.round(15 * level + (1 - distance / 11) * 4 * Math.sin(level * Math.PI));
          if (v < 26 && v >= top || v >= heap) {
            const edge = distance > width - 2;
            color = edge ? "O" : v === Math.ceil(top) || v === heap ? "Y" : "G";
          }
        }
        if (t < 55 && u === 21 + t % 2 && v >= 25 && v <= 41 && (t - v) % 3 !== 0) color = "G";
        dot(x + 22, y + 26, color);
      }
    }
    return canvas;
  };
})();
return hourglass_16bit;
},
function(){
const camera_16bit = (() => {
  // シャッターカメラ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", Y: "#fff28a", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const body = { x: -2, y: -1, rows: [
    ".....................KKKKKKKKKKKKKKKK......................",
    "....................KKKKKKKKKKKKKKKKKK.....................",
    "...................KKKWWWWWWWWWWWWWAKKK....................",
    "..................KKKAWWWWWWWWWWWWWAAKKK...................",
    ".................KKKAAAAAAAAAAAAAAAAAAKKK..................",
    ".................KKBAAAAKKKKKKKKKKAAAABKK..................",
    ".................KKBAAAKbnnnnnbbbbKAAABKK..................",
    ".................KKBAAAKbnnnnnbbbbKAAABKK..................",
    "......KKKKKKKKKKKKKBAAAKbnnnnnbbbbKAAABKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKBAAAKbbbbbbbbbbKAAABKKKKKKKKKKKKKKK.....",
    "....KKKSSSSSSSSSSSSBAAAKbbbbbbbbbbKAAABSSSSSSSSSSSSSKKK....",
    "...KKKWWWWWWWWWWWWWWBAAAKKKKKKKKKKAAABCCCCCCCCCCCCCSSKKK...",
    "..KKKSWKKKKKKKKKKWWWCBAAAAAAAAAAAAAABCCCCCCCCCCCCCCCSSKKK..",
    ".KKKSAWKYWWWWYYYKWWWAAAAAAAAAAAAAAAAAAAAAAAAAMMMMMAAAASKKK.",
    "KKKSCAAKYWWWWYYYKAAAAAAAAAAAAAAAAAAAAAAAAAAAAMRRRMAAAASSKKK",
    "KKBSCAAKYWWWWYYYKAAAAAAAAAAAAAAAAAAAAAAAAAAAAMRRRMAAAASSBKK",
    "KKBSCAAKYYYYYYYYKAAAAAAAAAAAAAAAAAAAAAAAAAAAAMMMMMAAAASSBKK",
    "KKBSCAAKKKKKKKKKKAAAAAAAAAAAAAAAAAAAAAAAAAAAAMMMMMAAAASSBKK",
    "KKBSCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKK",
    "KKBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBKK",
    "KKBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBKK",
    "KKBaBBBaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDaaBKK",
    "KKBaBBBaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDaaBKK",
    "KKBaBBBaKaaKaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDDKDDDaaBKK",
    "KKBaBBBaKaaKaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDDKDDDaaBKK",
    "KKBaBBBaKaaKaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDDKDDDaaBKK",
    "KKBaBBBaKaaKaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDDKDDDaaBKK",
    "KKBaBBBaKaaKaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDDKDDDaaBKK",
    "KKBaBBBaKaaKaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDDKDDDaaBKK",
    "KKBaBBBaKaaKaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDDKDDDaaBKK",
    "KKBaBBBaKaaKaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDDKDDDaaBKK",
    "KKBaBBBaKaaKaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDDKDDDaaBKK",
    "KKBaBBBaKaaKaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDDKDDDaaBKK",
    "KKBaBBBaKaaKaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDDKDDDaaBKK",
    "KKBaBBBaKaaKaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDDKDDDaaBKK",
    "KKBaBBBaKaaKaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDDKDDDaaBKK",
    "KKBaBBBaKaaKaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKDDKDDDaaBKK",
    "KKBaDaaaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDaaBKK",
    "KKBaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDaaBKK",
    "KKBaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDaaBKK",
    "KKBBSCCWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSBBKK",
    "KKKBBCCWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSBBKKK",
    ".KKKBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBKKK.",
    "..KKKBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKKK..",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK...",
    "....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const button = { x: 38, y: 3, rows: [
    "..KKKKKKKKK..",
    ".KPWWWPPPPRK.",
    "KRPWWWPPPPRRK",
    "KRRRRRRRRRRRK",
    "KRRRRRRRRRRRK",
    "KMRRRRRRRRRMK",
    "KMMMMMMMMMMMK",
    ".KMMMMMMMMMK.",
    "..KKKKKKKKK.."
  ] };

  const lens = { x: 8, y: 7, rows: [
    "...............KKKKKKK.................",
    "............KKKKKKKKKKKKKKK............",
    "..........KKKKKKCCCCCKKKKKKKK..........",
    "........KKKKKCCCCCCCCCCCSBKKKK.........",
    ".......KKKKCCCCCCCCCCCCCCCSSKKKK.......",
    "......KKKCCCCCCKKKKKKKKKCCCCSKKKK......",
    ".....KKKCCCCKKKKaaaaaaaKKKKCCSBKKK.....",
    "....KKKCCCWWKKaaaaaaaaaaaKKKCCSBKKK....",
    "....KKCCCWWWaaabbbbbbbbbaaaKKCCSBKK....",
    "...KKKCCWWWaabbbbbbbbbbbbbaaKKCSSKKK...",
    "..KKKCCWWWaabbbbbcccccccbbbaaKKCSSKKK..",
    "..KKCCWWWaabbbbcccccccccccbbaaKKCSBKK..",
    ".KKKCCWWKabbbbcccccccccccccbbaKKCSBKKK.",
    ".KKBCCKKaabbbcccccccccccccccbaaKKSSBKK.",
    ".KKBCCKKabbbcccccccdddddddcccbaKKSSBKK.",
    ".KKCCCKaabbbcccccdddddddddddcbaaKCSBKK.",
    "KKKCCCKaabbcccccdddddddddddddcaaKCSSKKK",
    "KKBCCCKaabbcccccdddddddddddddcaaKCSSBKK",
    "KKBCCCKaabbccccdddddddddddddddaaKCSSBKK",
    "KKBCCCKaabbccccdddddddddddddddaaKCSSBKK",
    "KKBSCCKaabbccccdddddddddddddddaaKSSSBKK",
    "KKBBCCKaabbccccdddddddddddddnnaaKSSBBKK",
    "KKKBCCKKabbccccddddddddddddnnnaKKSSBKKK",
    ".KKBCCKKaabbcccddddddddddddnndaKKSSBKK.",
    ".KKBBCCKKabbcccdddddddddddnnndKKSSBBKK.",
    ".KKBBSCKKaabbcccdddddddddnnndaKKSSBBKK.",
    ".KKKBSCCKKaabbccdddddddddnnddKKSSSBKKK.",
    "..KKBBSCCKKaabbccdddddddddddKKSSSBBKK..",
    "..KKKBBSCCKKaaabbccdddddddaKKSSSBBKKK..",
    "...KKKBBSCCKKKaaaaaaaaaaaKKKSSSBBKKK...",
    "....KKBBBSSCKKKKaaaaaaaKKKKSSSBBBKK....",
    "....KKKBBBSSSCCKKKKKKKKKSSSSSBBBKKK....",
    ".....KKKBBBSSSSSCCCCCSSSSSSSBBBKKK.....",
    "......KKKKBBBBSSSSSSSSSSSBBBBKKKK......",
    ".......KKKKBBBBBBBBBBBBBBBBBKKKK.......",
    ".........KKKKBBBBBBBBBBBBBKKKK.........",
    "..........KKKKKKKKKKKKKKKKKKK..........",
    "............KKKKKKKKKKKKKKK............"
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
    const t = frame % 40;
    const click = t >= 7 && t <= 13;
    paint(button, 0, click ? 3 : 0);
    paint(body);
    paint(lens);
    const aperture = [7, 6, 4, 2, 1, 2, 5, 7][t - 7] || 8;
    disk(27, 25, aperture, "a");
    disk(27, 25, Math.max(0, aperture - 2), "K");
    disk(22, 19, 3, "n");
    disk(22, 19, 2, "W");
    dot(31, 28, "W");
    if (t >= 9 && t <= 14) {
      const radius = [3, 7, 10, 7, 3, 1][t - 9];
      disk(9, 13, Math.floor(radius / 2), "Y");
      shine(9, 13, radius, "W");
      for (let i = -Math.floor(radius / 2); i <= radius / 2; i++) {
        dot(9 + i, 13 + i, "W");
        dot(9 - i, 13 + i, "W");
      }
    }
    return canvas;
  };
})();
return camera_16bit;
},
function(){
const wifi_16bit = (() => {
  // 無線の接続　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const signal = { x: 20, y: 33, rows: [
    "...KKKKKKKK....",
    "..KKKKKKKKKK...",
    ".KKKdddddcKKK..",
    ".KKdWWndddcKKK.",
    ".KKdWWndddccKK.",
    "KKKdnnndddccKKK",
    "KKadddddddccaKK",
    "KKadddddddccaKK",
    "KKacdddddcccaKK",
    "KKKacccccccaKKK",
    ".KKaacccccaaKK.",
    ".KKKaaaaaaaKKK.",
    "..KKKKaaaKKKK..",
    "...KKKKKKKKK...",
    ".....KKKKK....."
  ] };

  const near = { x: 13, y: 21, rows: [
    ".........KKKKKKKKKKK.........",
    "......KKKKKKKKKKKKKKKKK......",
    "....KKKKKKCCCCCCCCCKKKKKK....",
    "...KKKKCCAAAAAAAAAAACCKKKK...",
    "..KKKCCAAAAAAAAAAAAAAACCKKK..",
    ".KKKCAAAAAAAAAAAAAAAAAAACKKK.",
    "KKKAAAAAASSSSSSSSSSSAAAAAAKKK",
    "KKAAAAASSSBBKKKKKBBSSSAAAAAKK",
    "KKBAAABSBKKKKKKKKKKKBSBAAABKK",
    "KKBBBBBKKKKKK...KKKKKKBBBBBKK",
    "KKKBBBKKKK.........KKKKBBBKKK",
    ".KKKKKKK.............KKKKKKK.",
    "..KKKKK...............KKKKK.."
  ] };

  const middle = { x: 6, y: 9, rows: [
    "..............KKKKKKKKKKKKKKK..............",
    "...........KKKKKKKKKKKKKKKKKKKKK...........",
    "........KKKKKKKCCCCCCCCCCCCCKKKKKKK........",
    "......KKKKKKCCAAAAAAAAAAAAAAACCKKKKKK......",
    ".....KKKKCCAAAAAAAAAAAAAAAAAAAAACCKKKK.....",
    "...KKKKCCAAAAAAAAAAAAAAAAAAAAAAAAACCKKKK...",
    "..KKKKCAAAAAAASSSSSSSSSSSSSSSAAAAAAACKKKK..",
    ".KKKCAAAAAAASSSBBKKKKKKKKKBBSSSAAAAAAACKKK.",
    "KKKAAAAAASSSBBKKKKKKKKKKKKKKKBBSSSAAAAAAKKK",
    "KKAAAAAASSBKKKKKKK.......KKKKKKKBSSAAAAAAKK",
    "KKBAAABSBKKKKKK.............KKKKKKBSBAAABKK",
    "KKBBBBBBKKKK...................KKKKBBBBBBKK",
    "KKKBBBKKKK.......................KKKKBBBKKK",
    ".KKKKKKKK.........................KKKKKKKK.",
    "..KKKKK.............................KKKKK.."
  ] };

  const far = { x: -2, y: -3, rows: [
    ".....................KKKKKKKKKKKKKKKKK.....................",
    ".................KKKKKKKKKKKKKKKKKKKKKKKKK.................",
    "..............KKKKKKKKCCCCCCCCCCCCCCCKKKKKKKK..............",
    "...........KKKKKKKCCCAAAAAAAAAAAAAAAAACCCKKKKKKK...........",
    ".........KKKKKKCCAAAAAAAAAAAAAAAAAAAAAAAAACCKKKKKK.........",
    "........KKKKCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCKKKK........",
    "......KKKKCCAAAAAAAAASSSSSSSSSSSSSSSSSAAAAAAAAACCKKKK......",
    "....KKKKKCAAAAAAASSSSBBBKKKKKKKKKKKBBBSSSSAAAAAAACKKKKK....",
    "...KKKKCAAAAAAASSSBBKKKKKKKKKKKKKKKKKKKBBSSSAAAAAAACKKKK...",
    "..KKKCCAAAAAASSBBKKKKKKKK.........KKKKKKKKBBSSAAAAAACCKKK..",
    ".KKKCAAAAAASSBKKKKKKK.................KKKKKKKBSSAAAAAACKKK.",
    "KKKAAAAAASSBKKKKKK.......................KKKKKKBSSAAAAAAKKK",
    "KKAAAAAASBBKKKK.............................KKKKBBSAAAAAAKK",
    "KKBAAABSBKKKK.................................KKKKBSBAAABKK",
    "KKBBBBBBKKKK...................................KKKKBBBBBBKK",
    "KKKBBBKKKK.......................................KKKKBBBKKK",
    ".KKKKKKKK.........................................KKKKKKKK.",
    "..KKKKK.............................................KKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 15, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(signal);
    const stage = (t + 24) % 48;
    const active = { B: "b", S: "c", A: "d", C: "n", K: "K" };
    [near, middle, far].forEach((arc, i) => {
      const delay = stage - (i + 1) * 7;
      arc.rows.forEach((row, j) => {
        for (let x = 0; x < row.length; x++) {
          const color = row[x];
          if (color === ".") continue;
          const lit = delay < 0 ? color : delay < 3 && color === "C" ? "W" : active[color];
          dot(arc.x + x, arc.y + j, lit);
        }
      });
    });
    return canvas;
  };
})();
return wifi_16bit;
}
]);
