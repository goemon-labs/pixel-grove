window.pixelBatch("251-16bit",[
function(){
const matador_16bit = (() => {
  // 赤布の闘牛士　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", s: "#f39964", t: "#ffdab3"
  };

  const bullfighter = { x: -4, y: -3, rows: [
    "......KKKKKKK................KKKKKKK..........",
    "....KKKKKKKKKKK............KKKKKKKKKKK........",
    "...KKKKDDDDDKKKKKKKKKKKKKKKKKKDDDDDKKKK.......",
    "..KKKDBBBBBDDDKKKKKKKKKKKKKKDBBBBBDDDKKK......",
    ".KKKBBBBBBBBBDDKKKDDDDDKKKKBBBBBBBBBDDKKK.....",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBDBBBBBBBBBBDKKK.....",
    "KKKBBBBBBBBBDDBBBBBBBBBBBBDDDBBBBBBBBDDKK.....",
    "KKBBBBBBBBBDDDDDDDDDDDDDDDDDDDBBBBBBBBDKKK....",
    "KKBBBBBBBBDDDDDDDDDDDDDDDDDDDDDBBBBBBBDKKK....",
    "KKBBBBBBBBDDDDDDDDDDDDDDDDDDDDDBBBBBBBDKKK....",
    "KKKBBBBBBBDDDDDDDDDDDDDDDDDDDDDBBBBBBDDKKK....",
    "KKKBBBBBBBBDDDDDDDDDDDDDDDDDDDBBBBBBBDKKKK....",
    ".KKKBBBBBBBBDKKKKKKKKKKKKKKKKBBBBBBBDDKKK.....",
    ".KKKKDBBBBBDDKKKKKKKKKKKKKKKKBBBBBDDDKKKK.....",
    ".KKKKKKDDDDDKKKKKKKKKKKKKKKKKKDDDDDKKKKKK.....",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "...KKDDDKKKHHHHHKKKKKKKKKttttttKKKtttKK.......",
    "...KKDDDDHHHHHHHHHtttKKKttttttttKKtttKK.......",
    "...KKDDDDHHHHHHHHHttKKWWKttttttKWWKttKK.......",
    "...KKDDDDHHHHHHHHHttKKWWKttttttKWWKttKK.......",
    "...KKKDDDDHHHHHHHtttKKKKKttttttKBBKttKK.......",
    "....KKDDDDHHHHHHHtttKBBBKtttttttKKttKKK.......",
    "....KKKDDDDHHHHHPPPPPKKKttttttttttttKK........",
    ".....KKDDDDsHHHtPPPPPttttttttttttttsKK........",
    ".....KKKDDDDssstttttttttttttttttttsKKK........",
    "....KKKKGDDDDsssttttttttttHHHHHttsKKK.........",
    "...KKKGYYYDDDDssstttttttttttttttsGOKKK........",
    "...KKGGYYYYYDDDsssstttttttttttssYGGOKKK.......",
    "...KKGGYYYYYGGDDDssssstttttsssYYYGGOHKKK......",
    "...KKGGGGGGGGGOHGGDDDsssssGGGGGGGGGOHKKKKK....",
    "...KKHGGGGGGGOHHGGGFMMMMMFHGGGGGGGOHHKKKKKKK..",
    "...KKKGGGGGOOHHGGGGFFMMMMFGHHGGGOOHHKKKKKKKKK.",
    "....KKGGHGGHHHGGGGGGFMMMMFGGHHHHHHHKKKKKKKKKKK",
    "...KKKGGKGGHKKGGGGGGFFMMFGGGKKHHHKKKKKKKKKKKKK",
    "...KKKGGKGGKKKGGGGGGGFMMFGGGKKKKKKKKKKKKKKKKKK",
    "...KKKGGtttKKKGGGGGGGFFMGGGGKKKKKKKKKKKKKKKKKK",
    "...KKKKtttttKKKGGGGGGGFMGGGGKDKKKKKKKKKKKKKKK.",
    "...KKKtttttttKKGGGGGGGFGGGGGKDDKKKKKKKKKKKKKK.",
    "...KKHtttttttHRRRRRRRRREEEEEEDDKK.KKKKKKKKKK..",
    "...KKHtttttttHRRRRRRRRREEEEEEDDKKK...KKKKKKK..",
    "...KKHHtttttHHEEEEEEEEEEEEEEEDDDKK.....KKKK...",
    "...KKKHHtttHHEEEEEEEEEEEEEEEEODDKKK...........",
    "....KKKHHHHHDGGDDDDDDDDDDDDDOODDDKK...........",
    ".....KKKHHHKDGGDDDDDDDKDDDDDOOODDKKK..........",
    "......KKKKKKDGGDDDDDDDKKDDDDDOOODDKK..........",
    ".......KKKKKDGGDDDDDDDKKDDDDDDOOODKK..........",
    "..........KKDGGDDDDDDDKKKDDDDDDOODKKKKKK......",
    "..........KKDGGDDDDDDKKKKKDDDDDOOODKKKKKK.....",
    "..........KKDGGDDDDDDKK.KKDDDDDDOOODDDDKKK....",
    ".........KKKDGGDDDDDDKK.KKKDDDDDDOODBBDDKKK...",
    "........KKKDDGGDDDDDDKKK.KKDDDDDDDDDBBBDKKK...",
    "........KKKBDGGDDDDDDKKK.KKKDDDDBBBBBBBDKKK...",
    "........KKKBBBBBBBBBDKKK..KKKKBBBBBBBBBDKKK...",
    "........KKKBBBBBBBBBDKKK...KKKDBBBBBBBDDKKK...",
    "........KKKDBBBBBBBDDKKK...KKKKDDDDDDDDKKKK...",
    "........KKKKDDDDDDDDKKKK....KKKKKKKKKKKKKK....",
    ".........KKKKKKKKKKKKKK......KKKKKKKKKKKK.....",
    "..........KKKKKKKKKKKK........KKKKKKKKKK......",
    "...........KKKKKKKKKK........................."
  ] };

  const cape = { x: 12, y: 19, rows: [
    "............................KKK...........",
    "...........................KtttK..........",
    "..........................KtttttKKKKKKK...",
    "....KKK.................KKtttttttHHHHHHK..",
    "...KtttK.......KKKKKKKKKHHtttttttHHHHHHK..",
    "..KtttttKKKKKKKHHHHHHHHHHHtttttttHKKKKK...",
    ".KtttttttHHHHHHHHHHHHHHHHHHtttttHHMK......",
    "KHtttttttHHHHHHHMMMEEEEEEEHHtttHHEMMK.....",
    "KHtttttttHEEEEEEEEERRRRRRPPHHHHHREEMMK....",
    "KHHtttttHHRRRRRRRRRPPPPPPPPPHHHRREEMMK....",
    ".KHHtttHHRRRPPPPPPPPPPPPPPRRRRRRRREEMMK...",
    "..KHHHHHPPPPPPPPPPPPRRRRRRRRRRRRRRREEMMK..",
    "...KHHHRPPPPPRRRRRRRRRRRRRRRRRRRRRREEEMMK.",
    "...KMMRRRRRRRRRRRRRRRRRRMMRRRRERRRRREEMMK.",
    "....KMERRRRRMMRRRRRRRRRRMMRRRREEERRREEEMK.",
    "....KMMRRRRRMMRRRRRRRRRRMMMRREEEEEERREEMK.",
    "....KMMERRRRMMMRRRRRRRRRRMMRREEEEEEEEEEMK.",
    ".....KMERRRRRMMRRRRRRERRRMMRREEEEEEEEEEMK.",
    ".....KMMERRRRMMMRRRREERRRMMRREEEEEEEEEEMK.",
    ".....KMMERRRRRMMRRRREEERRMMMREEEEEEEEEEMK.",
    ".....KMMMERRRRMMMRREEEERRRMMEEEEEEEEEEEEMK",
    "......KMMERRRRRMMREEEEEERRMMEEEEEEEEEEEEMK",
    "......KMMMERRRRMMMEEEEEERRMMEEEEEEEEEEEEMK",
    ".......KMMERRRRRMMEEEEEEERMMMEEEMMEEEEEEMK",
    ".......KMMEERRRRMMMEEEEEERRMMEEEMMMMEEEEMK",
    "........KMMERRRREMMEEEEEEERMMEEMMMMMMMEEMK",
    "........KMMEERREEMMEEEEEEEREEEMMMKKMMMMMMK",
    ".........KMMEREEEEMEEEEEEEEEEMMMMK.KKMMMMK",
    "..........KMEEEEEMMMMEEEEEEEEMMMK....KKMMK",
    "..........KMMEEMMMMMMMMEEEEEMMMK.......KK.",
    "...........KMEMMMMMKMMMMMEEMMMK...........",
    "...........KMMMMMKK.KKMMMMMMMMK...........",
    "............KMMKK.....KKMMMMMK............",
    ".............KK.........KKMMK.............",
    "..........................KK.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 11, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    paint(bullfighter);
    cape.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const lift = Math.round((4 + j / 13) * Math.sin(phase - i / 12));
        dot(cape.x + i, cape.y + j + lift, row[i]);
      }
    });
    return canvas;
  };
})();
return matador_16bit;
},
function(){
const basilisk_16bit = (() => {
  // 毒冠の蛇　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#7e1933", R: "#f43c49", P: "#ff8980",
    H: "#733828", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", f: "#49266a", g: "#7241b1", h: "#9c6cfa",
    i: "#cbb7ff", r: "#de4180"
  };

  const coils = { x: -1, y: 23, rows: [
    "...K...........................................",
    "..KVK..........................................",
    "..KVVK.........................................",
    "..KVVK......K..................................",
    ".KVUVVK....KVK.................................",
    ".KVUUVVK..KVVVK................................",
    ".KVUUVVK.KVUVVVK...............................",
    ".KUUUUVVKKUUVVVK...............................",
    ".KUUUUVVKUUUVVVVKKKKKKKKKK.....................",
    "KVUUUUUVVUUUVVVVVNNNNNNNNNKKK..................",
    "KVVUUUUVUUUUUVNUUUUUUUUUUUNNNKK................",
    "KVVUUUUUUUUUUULLLLLLLLLUUUUUUNNKK..............",
    ".KVVUUUUUUNULLLLLLLLLLLLLUUUUUNNNK.............",
    "..KVVUUUUNUULLLLLLLLLLLLLUUUUUUNNNKKK..........",
    "..KVVUUUUUUULLLLLLLLLVVVVVUUUUUUNNVNNKKK.......",
    "...KVVUUVUUUUULLLVVVVVVVVVVVVVUUNNVVVNNNKK.....",
    "....KVUUVUUUUUUUVVVVVVVVVVVVVVVUNNVVVVVNNNK....",
    "....KUVUVNUUUUUVVVVVVVVVVVVVVVVVNNVVVVVVNNNK...",
    "....KUUVVVNUUUUUVVVVVVVVVVVVVVVNNVVVVVVVVNNNK..",
    "...KUUUVVVVVUUUUUVVVVVVVVVVVVVNVVVVVVVVVVNNNNK.",
    "..KVNUUUVVVVVVNUUUUUUVVVVVNNNVVVVNNVVVVVVNNNNVK",
    "..KVNUUUUVUNVVVVVNNNNNNNNNVVVVVNNNVVVVVVNNNNNVK",
    "..KVVNUUUUUUNNVVVVVVVVVVVVVVVNNNNVVVVVVNNNNNVVK",
    "...KVVNNUULLLUNNNNVVVVVVVNNNNNNVVVVVVNNNNNNVVK.",
    "....KVVNNNLLLLLUVVVNNNNNNNVVVVVVVVVNNNNNNNVVK..",
    ".....KVVVNNNLLLLLLUUUVVVVVVVVVNNNNNNNNNNVVVK...",
    "......KKVVVVNNLLLLLLNNNNNNNNNNNNNNNNNVVVVKK....",
    "........KKVVVVVVVLLLNNNNNNNNNNNVVVVVVVVKK......",
    "..........KKKVVVVVVVVVVVVVVVVVVVVVVVKKK........",
    ".............KKKKKKKVVVVVVVVVKKKKKKK...........",
    "....................KKKKKKKKK.................."
  ] };

  const cobra = { x: 3, y: 0, rows: [
    ".................KKKKKKKKKKKKKK...............",
    ".............KKKKgggggggNNNNGGGKKK............",
    "...........KKggggggggUUUUUUGRRRGNNKK..........",
    ".........KKgggggggUUUUUUUUGPPPRRGNNNKK........",
    "........KggggggggUUUUUUUUHMPPPRRMHLNNNK.......",
    "......KKgghhhggUUUUUULLLLHMPPPRRMHLLNNNK......",
    ".....KgghhhhhhUUUULLLLLLLHMMRRRMMHLLLNNNK.....",
    "....KgghiiihhhUUULLLLLLLLLHMMMMMHLLLLLLNNK....",
    "...KfghiiiiihUUUULLLLLLLLLLHMMMHLLLLLLLVNK....",
    "...KggiiiiifiUUULLLLLLLLLLLLHHHLLLLUUVVVNNK...",
    "..KgghiiiffffUULLVVLLLLLLLLLLLUUUUUUVYVVNNK...",
    ".KfgghiiifffVUULLVVVVVLLLLLLLUUUUUVVYYKVNNVK..",
    ".KfggiiiifffVULLLLVVVVYYKVLLUUUUUVVYYKKKNNVK..",
    ".KgggiiiffffVUUUUUVVVYYYKYVVUUUUUUVYYKKKNNVK..",
    "KfgghiiiffffVUUUUUUVYYYKKKYVUUUUUUVYYKKKNNVK..",
    "KfgghiiiffffVNUUUUUVYYYKKKYUUUUNNNNNNNKVNNVK..",
    "KfgghiiiiffffVUUUUUVYYYKKKYNUUUUUUUUUUUNNNK...",
    "KfgghhiiiffffVNUUUUUVYYYKYUUUUUUUUUUUUUUUNNK..",
    "KffghhiiifffffVNNUUUVVYYKUUUUUUUUUUUUUUUUUNNK.",
    ".KfgghiiiiifihVVNNUUUUVVVUUUUUUUUUUUUUUUUUNNVK",
    ".KfgghhiiiiihhhVVNNNNUUUVUUUUUUUUUUUUUUUUUNNVK",
    ".KffghhhiiihhhhhVVVNNNNNVVUUUKKKKKKKKKKKKKKVVK",
    "..KffhhhhhhhhhhhhVVVVNNNNVVNUKKKFFKKKKKFFKKVK.",
    "...KfghhhhhhhhhhhggVVVVVNNVVVVVNFFNNNNVFFVVK..",
    "...KffhhhhhhhhhhhggggVVVVVVVVVVVFFVVVVVFFKK...",
    "....KffhhhhhhhhhgggggggggVVVVVggVVVVVfKKK.....",
    ".....KffhhhhhhhgggggggggggggggggfffffK........",
    "......KKffhhhgggggggggggggggggfffffKK.........",
    "........KffffgggggggggggggggffffffYK..........",
    ".........KKffffffgggggggffffffffYYYYK.........",
    "...........KKKfffffffffffffffYYYYYTTK.........",
    "..............KKKKfffffffVUUUYTTTTYYK.........",
    "..................KKKKKKVVVUTTYYYYYYVK........",
    ".......................KVVVUUUYYYYYYYK........",
    "........................KVVUUUYYYYYYYK........",
    "........................KVVVUUUYYTTTYK........",
    "........................KVVVUTTTTYYYK.........",
    ".......................KVVVUUUYYYYYYK.........",
    ".......................KVVVUUUYYYYYK..........",
    "......................KVVVUTTTYYYYYK..........",
    "......................KVVUUUYYTTTTK...........",
    ".....................KVVUUUYYYYYYYK...........",
    ".....................KVVUUUYYYYYYK............",
    "....................KVVUUUYYYYYVVK............",
    "....................KVUUUYYVVVVVK.............",
    "...................KVVVVVVVVVVVK..............",
    "....................KKVVVVVVVKK...............",
    "......................KKKKVVK.................",
    "..........................KK.................."
  ] };

  const tongue = { x: 38, y: 19, rows: [
    "...............KK.",
    ".............KKrrK",
    ".KKKKKK....KKrrrrK",
    "KRRRRRMKKKKrrrrrK.",
    "KMMMMMRRRRrrrrKK..",
    ".KKKKKMMMMrrrrKK..",
    "......KKKKKrrrrrK.",
    "...........KKrrrrK",
    ".............KKrrK",
    "...............KK."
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
    const wave = Math.cos(t * Math.PI / 20);
    const rise = Math.round(3 - 3 * wave);
    paint(coils);
    paint(cobra, 0, rise);
    if (t < 9 || t > 34) {
      const wag = Math.sin(t * Math.PI / 2);
      tilt(tongue, 39, 22, 0.11 * wag, 0, rise);
    }
    return canvas;
  };
})();
return basilisk_16bit;
},
function(){
const walrus_16bit = (() => {
  // 牙のセイウチ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", I: "#ffdf9e", F: "#fff2ce"
  };

  const walrus = { x: -1, y: -1, rows: [
    ".............................KKKKKKKKK.................",
    "..........................KKKKKKKKKKKKKKK..............",
    ".......................KKKKKKKJJJJJJJKKKKKK............",
    ".....................KKKKKKOOOOOOOOOJJJJKKKKK..........",
    "....................KKKKOOOOOOOOOOOOOOOJJJKKKK.........",
    "...................KKKOOOOOTTTTTOOOOOOOOOJJJKKK........",
    "..................KKKOOOTTTTTTTTTTTOOOOOOOJJJKKK.......",
    ".................KKKOOOTTTTTTTTTTTTTOOOOOOOJJJKKK......",
    ".................KKOOOTTTTTTJJJTTTTTTOOOOOOOJJJKKK.....",
    "................KKKOOTTTTTTJJJJJTTTTTTOOOOOOJJJJKK.....",
    "................KKOOOTTTTTJJJJJJJTJJJTOOOOOOOJJJKKK....",
    "...............KKKOOOTTTTTTJJJJJTJJJJJOOOOOOOJJJJKKK...",
    "...............KKOOOOTTTTTTTKKKTTTJJJTOOOOOOKKJJJHKK...",
    "...............KKOOOOTTTTTTKKWWKTTTTTTOOOOOKWWKJJJKK...",
    "...............KKOOOOOTTTTTKKWWKTTTTTOOOOOOKWWKJJJKK...",
    "..............KKKOOOOOOTTTTKKKKKTTTTOOOOOOOKKKKJJJKKK..",
    "..............KKHOOOOOOOTTTKHHHKTTTOOOOOOOOKHHKJJJHKK..",
    "..............KKHOOOOOOOOOOTKKKTOOOOOOOOOOOOKKJJJJHKK..",
    "..............KKHOOOOOPPPPPOOOOOOOOOOOOOOOOOOPPPPPHKK..",
    "..............KKHJOOOOPPPPPOOOOOOOOOOOOOOOOOOPPPPPHKK..",
    ".............KKKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJHKK..",
    "...........KKKKKOJJOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJKKK..",
    "..........KKKKOOOHJOOOOOOOOOOOOOOOOOOOOOOOOOJSSSJHKK...",
    ".........KKKOOOOOHJJOOOOOOOOBFFFFFBOOOOOOSFFFFFSJHKK...",
    "........KKKOOOOOOHHJJOOOOOOOBFFFFFBOOOOOOSFFFFFSHHKK...",
    ".......KKKOOOOOOOOHJJJOOOOOOBFFFFFBOOOOOOSFFFFFSHKKK...",
    "......KKKOOOOOOOOOOHJJJJOOOOBFFFFBBOOOOJJSFFFFFSKKK....",
    "......KKOOOOOOOOOOOHHJJJJJJOBFFFFBOOJJJJJSSFFFFSKK.....",
    ".....KKKOOOOOOOOOOOOHHJJJJJJBFFFFBJJJJJJJJSFFFFSKK.....",
    ".....KKOOOOOOOOOOOOOOHHJJJJJBFFFFBJJJJJJJJSFFFFSKK.....",
    ".....KKOOOOOOOOOOOOOOTHHHJJJBFFFFBJJJJJJJJSFFFFSKK.....",
    "....KKKOOOOOOOOOOOOOTTTHHHHJBFFFFBJJJJJJHHSFFFFSKK.....",
    "....KKHOOOJJOOOOOOOOTTTTTHHHFFFFBBJJJHHHHHSFFFFSKK.....",
    "....KKHOOOJJJJOOOOOTTTTTTTTHFFFFBHHHHHHHTTSFFFFSKK.....",
    "....KKHJOOOJJJJOOOOTTTTTTTTTFFFFBHHHTTTTTTJFFFSKKK.....",
    "...KKKHJOOOOOJJJJOOTTTTTTTTTFFFBBTTTTTTJJJJSFFSKKKKK...",
    "..KKKHHJJOOOOOJJJJJTTTTTTTTTFFFBTTTTOOOOOOOSFFSJJKKKK..",
    "..KKHHHHJJJOOOOOJJJJTTTTTTTBFFBTTTJOOOOOOOOSFSOOJJJKK..",
    ".KKKHJJHJJJJJOOOOOJJTTTTTTTBFFBTTTOOOOOOOOOOFSOOOJJKKK.",
    "KKKJJJJHHJJJJJJOOOOOTTTTTTTBFBTTTOOOOOOOOOOOSOOOOOJJKKK",
    "KKJJJJJJHHJJJJJJJOOOOTTTTTTBBTTTHOOOOOOOOOOOSOOOOOJJHKK",
    "KKKHJJJJJHHJJJJJJOOOOTTTTTTBTTTTHOOOOOOOOOOOHHHOOOJJHKK",
    ".KKKKHJJJJHHJJJJJJJJJJTTTTTTTTTTHHOOOOOOOOOOOOOHHHHHHKK",
    "..KKKKKHHJJHHJJJJJJJJJJJTTTTTTTTTHJOOOOOOOOOOOOOJJJHKKK",
    "....KKKKKHHJHHHJJJJJJJJJJTTTTTTTTTHHOOOOOOOOOHHHHHHKKK.",
    "..KKKKKHHJJJJHHHHJJJJJJJJJJJTTTTTJHHHHHJJJJJJJHHHHKKK..",
    ".KKKKHHJJJJJJJJHHHHHHJJJJJJJJJHHHHHHHHHHHHHHHHHHHKKK...",
    ".KKHHJJJJJJJJJJJHHHHHHHHHHHHHHHHHKKKKKKKHHHHHKKKKKK....",
    ".KKKHHJJJJJJJJHHHHHHHHHHHHHHHKKKKKKKKKKKKKKKKKKKKK.....",
    "..KKKKHHJJJHHHHHHHKKKKKKKKKKKKKKKK.....KKKKKKK.........",
    "...KKKKHHHHHHHHKKKKKKKKKKKKKKK.........................",
    ".....KKKKHHKKKKKKKK....................................",
    "......KKKKKKKKKK.......................................",
    "........KKKK..........................................."
  ] };

  const snout = { x: 18, y: 13, rows: [
    ".................KKKKK................",
    "...............KKBBBDDKKKKKKK.........",
    ".........KKKKKKBBBBBBBDTTTTTTKK.......",
    ".......KKTTTTTBBBBBBBBBDFFIIITTKK.....",
    ".....KKIFFFFFIBBBBBBBBBDKFFFIIITTK....",
    "....KIFFFFFFFFBBBBBBBBBDKFFFIIIITTK...",
    "...KIIFFFFFFFFKBBBBBBBDKKFFFIIIITTK...",
    "...KIIFFFFFFFFFKKBBBDDKKFFIIIIIITTOK..",
    "..KOIIIIFFFFFIIIKKKKKKKIIIIIIIIIHHHHK.",
    "..KOIIIIIIIIIIIIOIKKKIIIIIIHHHHHTTOK..",
    ".KHHHHHHHIIIIIIIIOIIIIIIIIIIIIITTOK...",
    "..KKOIIIIIIIIIIIIOOOIIIIIIIIHHHHOOKKK.",
    "...KOHHIIIIIIIIITTOOOOTTTTTTTOOOHHHHHK",
    ".KKHHOOOOTTTTTTTOOOOOOOOOOOOOOOKKKKKK.",
    "KHHKKKKOOOOOOOOOOOKKKKKOOOOOKKK.......",
    ".KK....KKKOOOOOKKK.....KKKKK..........",
    "..........KKKKK......................."
  ] };

  const flipper = { x: 11, y: 21, rows: [
    "......KK................",
    "...KKKHHK...............",
    ".KKHHHHHHK..............",
    "KHHHHJJJHHK.............",
    "KHJJOOJJJHHKK...........",
    "KHJJJOOOJJHHHK..........",
    "KHJJJOOOOOJHHHK.........",
    "KHJJJJOOOOOJJHHK........",
    "KHJJJJJOOOOOJJHHK.......",
    ".KHJJJJOOOOOOJJHHK......",
    ".KHJJJJJOOOOOOJJHK......",
    ".KHJJJJJJOOOOOJJJHK.....",
    ".KHJJJJJJOOOOOOJJHHK....",
    ".KHJJJJJJJOOOOOOJJHHK...",
    ".KHHJJJJJJJJJOOOOJJHK...",
    ".KHHHJJJJJJJJJJJHJJHHK..",
    "..KHHHJJJJJJHJJJJHJJHHK.",
    "...KKHHJJJJJJHJJJJHJJHK.",
    ".....KHHHJJJJJHJJJJHJHHK",
    "......KHHHJJJJJHJJJJHJHK",
    ".......KKHHJJJJJHJJJJHHK",
    ".........KHHHJJJJHJJHHK.",
    "..........KHHHHHHJJHHHK.",
    "...........KKHHHHHHHHHK.",
    ".............KKKKKKKKK.."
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
    const t = frame % 36;
    paint(walrus);
    const beat = Math.max(0, Math.sin(t * Math.PI / 6)) * (t < 24 ? 1 : 0);
    tilt(flipper, 16, 26, 0.47 * beat);
    tilt(snout, 37, 20, 0.065 * Math.sin(t * Math.PI / 3), 0, -Math.round(beat));
    return canvas;
  };
})();
return walrus_16bit;
},
function(){
const divingmask_16bit = (() => {
  // 海中探検マスク　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", M: "#7e1933", R: "#f43c49", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", d: "#64ceff", n: "#bcf4ff"
  };

  const mask = { x: -1, y: 4, rows: [
    ".................................................KKKKKKK...",
    ".............................................KKKKKKKKKKKK..",
    "...........................................KKKKKKKBBBBBKKK.",
    "..........................................KKKKMMMBSSSSBBKKK",
    ".........................................KKKMMMRDSSSSSSBDKK",
    "........................................KKKMMRRRDSSSSSSBDKK",
    "........................................KKMMRRRRDSSSSSSBDKK",
    ".......................................KKKMRRRRRDBSSSSBBDKK",
    "......................................KKKMMRRRRMMDBBBBBDKKK",
    "......................................KKMMRRRRRMMMDDDDDMKK.",
    "......................................KKMRRRRRMMMKKKKKKMKK.",
    "......................................KKMRRRRMMMKKKKKKKKKK.",
    "......................................KKMRPPRMMKKK....KKK..",
    "......................................KKMRPPRMMKK..........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.KKMRPPRMMKK..........",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKMRPPRMMKK..........",
    ".....KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKKMRPPRMMKK..........",
    "...KKKKHHGGGGGGGGGGGGGGGGGGGGGGGGGOHHHKKMRPPRMMKK..........",
    "..KKKKHOGYYYYYYYYYYYYYYYYYYYYYYYYYGGOHHKMRPPRMMKK..........",
    ".KKKHHOGGYYYYYYYYYYYYYYYYYYYYYYYYYGGGGHHMRPPRMMKK..........",
    "KKKHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHPPRMMKK..........",
    "KKHOGGGGGQQQQQQQQGGGGGGGGGGGQQQQQQQQGGGGGHHPRMMKK..........",
    "KKHGGGGGQQZZZZZZZQGGGGGGGGGQZZZZZZZQQGGGGOHPRMMKKK.........",
    "KKHGGGGQQXXnnnnnXZQGGGGGGGQZXXnnnnnXQQGGGOHPRMMOKKK........",
    "KKHGGGQQXnnnnnnXXXZQGGGGGQZXXnnnnnXXXQQGGOHPRMMOOKKK.......",
    "KKHGGQQXnnnnnnXXXXXZQGGGQZXnnnnnnXXXXXQQGOHOOHMGOHKK.......",
    "KKHGGQQXnnnnnXXXXXXZQGGGQZnnnnnnXXXXXXQQGOHYYYHGOHKK.......",
    "KKHGGQQXnnnnXXXXXXXZQGGGQZnnnnnXXXXXXXQQGOHGOOHGOHKK.......",
    "KKHGGQQnnnXXXXXXXXXZQGGGQZnnnnXXXXXXXXQQGOHOOHHGOHKK.......",
    "KKHOGQQnnXXXXXXXXXXZQGGGQZnnnXXXXXXXXXQQGOHHHHGGOHKK.......",
    "KKHOGQQnXXXXXXXXXXXZQGJGQZnnXXXXXXXXXXQQGOPPMMGGOHKK.......",
    "KKHOGQQZXXXXXXXXXXZZQJJGQZnXXXXXXXXXXZQQGHPPMMGGOHKK.......",
    "KKHOGQQZZXXXXXXXXZZZQJTJQZZZXXXXXXXXZZQQGHRRMMGGOHKK.......",
    "KKHOGQQZZZZZZZZZZZZZJJTJQZZZZZZZZZZZZZQQGHRRMMGGOHKK.......",
    "KKHOGQQQZZZZZZZZZZZQJTTTJQZZZZZZZZZZZQQQOHRRMMGGOHKK.......",
    "KKHOGQQQQZZZZZZZZZQJJTTTJQQZZZZZZZZZQQQQOHRRMMGOOHKK.......",
    "KKHOOOQQQQZZZZZZZQQJTTTTJJQQZZZZZZZQQQQOOHRRMMOOHKKK.......",
    "KKHOOOOQQQQQQQQQQQJJTTTTJJQQQQQQQQQQQQOOOHRRMMOHKKK........",
    "KKHHOOOOQQQQQQQQQQJTTTTTTJJQQQQQQQQQQOOOOHRMMMHKKK.........",
    "KKKHHOOOOQQQQQQQQJJTTTTTTJJOQQQQQQQQOOOOHMMMMMKKK..........",
    ".KKKHHOOOOOOOOOOOJTTTTTTTJJJOOOOOOOOOOOHMMMMMMKK...........",
    "..KKKHHOOOOOOOOOJJTTTTTTJJJJOOOOOOOOOHHMMKKKKKKK...........",
    "...KKKHHOOOOOOOOOJJJTTJJJJJOOOOOOOOOHHKKKKKKKKK............",
    "....KKKHHHHHHHHHHHHJJJJJJKHHHHHHHHHHHKKKKK.................",
    ".....KKKHHHHHHHHHHKKKJJKKKKHHHHHHHHHKKK....................",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....................",
    ".......KKKKKKKKKKKK.KKKK..KKKKKKKKKKK......................"
  ] };

  const bubble = { x: -4, y: -4, rows: [
    "...QQQ...",
    "..QdddQ..",
    ".QnnnQdQ.",
    "QdnnnQQdQ",
    "QdQQQ.QdQ",
    "QdQ...QdQ",
    ".QdQQQdQ.",
    "..QdddQ..",
    "...QQQ..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 20, 1, 1);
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
    const t = frame % 48;
    paint(mask);
    for (const shift of [0, 19]) {
      const k = t - shift / 19 * 7;
      if (k < 0 || k > 17) continue;
      for (let y = 28; y < 39; y++) {
        const x = 4 + k - Math.floor((y - 28) / 2);
        if (x >= 7 && x <= 15) span(x + shift, y, 2, "W");
      }
    }
    const age = t % 24;
    if (age < 14) paint(bubble, 52 + Math.round(Math.sin(age / 3)), 5 - age);
    return canvas;
  };
})();
return divingmask_16bit;
},
function(){
const popcorn_16bit = (() => {
  // はじけるポップコーン　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce"
  };

  const corn = { x: 0, y: 7, rows: [
    ".............................KKK...............",
    "......................KKK.KKKTTTKK.............",
    "...................KKKTTTKIIIIIIITK............",
    "..............KKK.KIIIIIIITFWWFFITTK...........",
    ".............KIIIKKIFWWFFITTTWFFIITK...........",
    "............KFFFIIITTTWFFIITIITFTTTOKKK........",
    "...........KFWWFIIIIIIITFTTTOIIIIITTTTTK.......",
    "........KKKIIIFFIFWWFFIIIIIIITGWIFFFIIITK......",
    ".....KKKTTTFFIIIIFWWFTTTTTFFITTIFFFFFIIITK.....",
    "....KIIIIIIITFIIIFFIFFFIIITFIITTTTTTFFIITTK....",
    "....KIFWWFFITTIIIIIFFFFFIIITIITTTIIITTTTTTK....",
    "..KKITTTWFFIIFFFIITTTTTFFIIIIIIIIITIFFFIIITK...",
    ".KIIIIIIITFTFWWFFIIFIIITTTTIFWWFFITTFFFFIIITK..",
    ".KIFWWFFIIIIIIFFIIIOFIIFFFITTTWFFIITGWWFFIITTK.",
    "KIIFWWFFIGFFFIIIIIIIFIFFIIIIIIITFTTTOGWFIIIITK.",
    "KIIFFFFIYFWWFFIGFFFIIFFGIFWWFFIIIIIIITGIIIIITOK",
    "KIIIIIIGOIFFFIYYGWFFIIYIIFWWFFIGWWFFITTIIIIITOK",
    "KOIIIIIIOIIIIGYYGGFIIIOIIFFFFIYYGWFFIITIIIITTOK",
    ".KIIIIIOOOIIIIGGGIIIIIOIIIIIIGYYGGFFIITOIIITOK.",
    ".KOOOTTTIOOIIIOGIIIIIOOOIIIIIIGGGIIIIITOIITOOK.",
    "..KOOOOOOOOOOOOOOIIIOOIIIIIIIOIGIIIIITTOTTOOK..",
    "...KKOOOKOOOOOOOOOOOOOIIOOOTTTIIIIIIITOOOOOK...",
    ".....KKK.KKOOOKKKOOOOOOOTOOOOOOOOTTTOOOOOKK....",
    "...........KKK...KKOOOKOOOOOOOKOOOOOOOKKK......",
    "...................KKK.KKOOOKK.KKOOOKK.........",
    ".........................KKK.....KKK..........."
  ] };

  const cup = { x: 0, y: 23, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEK..",
    ".KEPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPEK.",
    "KMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    ".KMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMK.",
    "..KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK..",
    "..KMERRFFFFFFFRRRRRWWWWWWWRRRRRRCCCCCCEEEMMK..",
    "..KMERRRFFFFFFRRRRRWWWWWWWRRRRRRCCCCCCEEEMMK..",
    "...KERRRFFFFFFFRRRRGGGFGOWRRRRRRCCCCCEEEEMMK..",
    "...KMERRFFFFFFFRRGGYYYFGGGORRRRCCCCCCEEEEMMK..",
    "...KMERRFFFFFFFRGYYYYFFFGGGORRRCCCCCCEEEEMK...",
    "...KMERRFFFFFFFGGYYYYFFFGGGGORRCCCCCCEEEMMK...",
    "....KMERRFFFFFFGYYYYFFFFFGGGOORCCCCCCEEEMMK...",
    "....KMERRFFFFFFGGYFFFFFFFFFGOORCCCCCCEEEMMK...",
    "....KMERRFFFFFFFFFFFFFFFFFFFFFFCCCCCEEEEMK....",
    "....KMERRFFFFFHFFFFFFFFFFFFFFFHCCCCCEEEEMK....",
    ".....KMERRFFFFHGFFFFFFFFFFFFFOHCCCCCEEEMMK....",
    ".....KMERRFFFFHGGGFFFFFFFFFGOOHCCCCCEEEMMK....",
    ".....KMERRFFFFFOGGGFFFFFFFGOOOCCCCCCEEEMMK....",
    ".....KMERRFFFFFHOGGFFFFFFFOOOHCCCCCCEEEMK.....",
    "......KMERFFFFFHHOFFFFFFFFFOHHCCCCCEEEEMK.....",
    "......KMERRFFFFFHHFFFFOFFFFHHRCCCCCEEEMMK.....",
    "......KMERRFFFFFRFFFOOOOOFFFRRCCCCCEEEMMK.....",
    "......KMMERFFFFFRFHHHHHHHHHFRRCCCCCEEEMMK.....",
    ".......KMERFFFFFFRRRWHHHWWRRRRCCCCCEEEMK......",
    ".......KMERFFFFFFRRRWWWWWWRRRCCCCCCEEEMK......",
    ".......KMERRFFFFFRRRWWWWWWRRRCCCCCEEEMMK......",
    ".......KMMERFFFFFRRRWWWWWWRRRCCCCCEEEMMK......",
    "........KMERFFFFFRRRWWWWWWRRRCCCCCEEEMK.......",
    "........KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK.......",
    "........KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK.......",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const kernel = { x: -7, y: -7, rows: [
    "......HHH......",
    ".....HIIIH.....",
    "....HFFFIIH....",
    "...HFFFFFIIH...",
    "..HOIFFFIIIOH..",
    "..HWWWIIIFFFH..",
    ".HWWWWWGFFFFFH.",
    "HGWWWWYYYFFFFTH",
    "HGWWWGYYYGFFFTH",
    "HGGWWWGGGFFFTTH",
    ".HGGGGGGTTTTTH.",
    "..HGGGHHHTTTH..",
    "...HHH...HHH..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 8, 1, 1);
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
    paint(corn);
    for (let i = 0; i < 3; i++) {
      const k = (t + 30 - i * 7) % 36;
      const h = Math.round(Math.max(0, k * (14 - k) / 3.6));
      tilt(kernel, 0, 0, h ? k * Math.PI / 7 : 0, 11 + i * 12 + Math.round((i - 1) * h / 4), 18 - h);
    }
    paint(cup);
    return canvas;
  };
})();
return popcorn_16bit;
},
function(){
const drawbridge_16bit = (() => {
  // 城門の跳ね橋　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", M: "#7e1933", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a"
  };

  const gate = { x: -2, y: -2, rows: [
    "...KKKKKKKKKK....KKKKKKKKK.....KKKKKKKKK....KKKKKKKKKK...",
    "..KKKKKKKKKKKK..KKKKKKKKKKK...KKKKKKKKKKK..KKKKKKKKKKKK..",
    ".KKKBSSSSSSBKKKKKKBSSSSSBKKK.KKKBSSSSSBKKKKKKBSSSSSSBKKK.",
    ".KKBCCCCCCCCBKKKKBCCCCCCCBKK.KKBCCCCCCCBKKKKBCCCCCCCCBKK.",
    ".KKBAAAAAAASBKKKKBAAAAAASBKK.KKBAAAAAASBKKKKBAAAAAAASBKK.",
    ".KKBAAAAAAASBKKKKBAAAAAASBKKKKKBAAAAAASBKKKKBAAAAAAASBKK.",
    ".KKBAAAAAAASBKKKKBAAAAAASBKKKKKBAAAAAASBKKKKBAAAAAAASBKK.",
    ".KKBAAAAAAASBSSSSBAAAAAASBSSSSSBAAAAAASBSSSSBAAAAAAASBKK.",
    "KKKBSAAAAASSBCCCCBSAAAASSBCCCCCBSAAAASSBCCCCBSAAAAASSBKKK",
    "KKBBBSSSSSSBBAAAABBSSSSSBBAAAAABBSSSSSBBAAAABBSSSSSSBBBKK",
    "KKBABBBBBBBBAAAAAABBBBBBBAAAAAAABBBBBBBAAAAAABBBBBBBBSBKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKK",
    "KKBSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSBKK",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    "..KKBSSSSSBBSSSSSSDDDKKKKKKKKKKKKKKKDDDSSSSSSBBSSSBBBKK..",
    "..KKBSSSSSBBSSSSSDDDKKKKKKKKKKKKKKKKKDDDSSSSSBBSSSBBBKK..",
    "..KKBSSSSSBBSSSSDDDKKKKKKKKKKKKKKKKKKKDDDSSSSBBSSSBBBKK..",
    "..KKBSSSSSBBSSSDDDKKKKKKKKKKKKKKKKKKKKKDDDSSSBBSSSBBBKK..",
    "..KKBSBBBBBBBBDDDKKKKKKKKKKKKKKKKKKKKKKKDDDBBBBBBBBBBKK..",
    "..KKBSBBBBBBBBDDDKKKKKKKKKKKKKKKKKKKKKKKDDDBBBBBBBBBBKK..",
    "..KKBSAASSSSSDDDKKKKKKKKKKKKKKKKKKKKKKKKKDDDSSSSSSBBBKK..",
    "..KKBSAASSSSSDDDKKKKKKKKKKKKKKKKKKKKKKKKKDDDSSSSSSBBBKK..",
    "..KKBSAASSSSSDDDKKKKKKKKKKKKKKKKKKKKKKKKKDDDSSSSSSBBBKK..",
    "..KKBSAASSSSDDDKKKKKKKKKKKMMMMMKKKKKKKKKKKDDDSSSSSBBBKK..",
    "..KKBSAASSSSDDDKKKKKKKKMMMMMMMMMMMKKKKKKKKDDDSSSSSBBBKK..",
    "..KKBSBBBBBBDDDKKKKKKKMMMMMMMMMMMMMKKKKKKKDDDBBBBBBBBKK..",
    "..KKBSBBBBBBDDDKKKKKMMMMMMMMMMMMMMMMMKKKKKDDDBBBBBBBBKK..",
    "..KKBSSSBBSSDDDKKKKMMMMMMMOOOOOMMMMMMMKKKKDDDSSBBSBBBKK..",
    "..KKBSSSBBSSDDDKKKKMMMMMOOOOOOOOOMMMMMKKKKDDDSSBBSBBBKK..",
    "..KKBSSSBBSSDDDKKKMMMMOOOOOOOOOOOOOMMMMKKKDDDSSBBSBBBKK..",
    "..KKBSSSBBSSDDDKKKMMMOOOOOOOYOOOOOOOMMMKKKDDDSSBBSBBBKK..",
    "..KKBSSSBBSSDDDKKMMMMOOOOOOYYYOOOOOOMMMMKKDDDSSBBSBBBKK..",
    "..KKBSBBBBBBDDDKKMMMOOOOOOOYYYOOOOOOOMMMKKDDDBBBBBBBBKK..",
    "..KKBSBBBBBBDDDKKMMMOOOOOOYYYYYOOOOOOMMMKKDDDBBBBBBBBKK..",
    "..KKBSSSSSCCDDDKKMMOOOOOOYYYYYYOOOOOOOMMKKDDDSSSSSBBBKK..",
    "..KKBSSSSSCCDDDKKMMOOOOOOYYYYYYYOOOOOOMMKKDDDSSSSSBBBKK..",
    "..KKBSSSSSSSDDDKKKMOOOGGGYYYYYYYGGGOOOMKKKDDDSSSSSBBBKK..",
    "..KKBSSSSSSSDDDKKKMOOOGGGYYYYYYYGGGOOOMKKKDDDSSSSSBBBKK..",
    "..KKBSSSSSSSDDDKKKMOOOGGGYYYYYYYGGGOOOMKKKDDDSSSSSBBBKK..",
    "..KKBSBBBBBBDDDKKKMMOOGGYYYYYYYYYGGOOMMKKKDDDBBBBBBBBKK..",
    "..KKBSBBBBBBDDDKKKMMOOGGYYYYYYYYYGGOOMMKKKDDDBBBBBBBBKK..",
    "..KKBSSSSSSSDDDKKKMMMOGGYYYYYYYYYGGOMMMKKKDDDSSSSSBBBKK..",
    "..KKBBSSSSSSDDDKKKMMMOGGYYYYYYYYYGGOMMMKKKDDDSSSSBBBBKK..",
    "..KKBBBBBBBBBBBKKKKKKKOOOOOOOOOOOOOKKKKKKKBBBBBBBBBBBKK..",
    "..KKKBBBBBBBBBBBBBBBBBBBOOOOOOOOOBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKOOOOOKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".........................KKKKKKK........................."
  ] };

  const deck = { x: 11, y: 13, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KjHHHHHHHHHHHHHHHHHHHHHHHHHjK.",
    "KjOOOOOOOOOOOOOOOOOOOOOOOOOOOjK",
    "KjJDBGBBBBBBBBBBBBBBBBBBBGBDHjK",
    "KjDBGGGSSSSSSSSSSSSSSSSSGGGBDjK",
    "KjDDBGBBBBBBBBBBBBBBBBBBBGBDDjK",
    "KjJDDDDDDDDDDDDDDDDDDDDDDDDDHjK",
    "KjJTTOOHHOOOHHTTOHHOOOHHOOOJHjK",
    "KjJTTOOHHOOOHHTTOHHOOOHHOOOJHjK",
    "KjJTTOOHHOOOHHTTOHHOOOHHOOOJHjK",
    "KjJTTOOHHOOOHHTTOHHOOOHHOOOJHjK",
    "KjJTTOOHHOOOHHTTOHHOOOHHOOOJHjK",
    "KjJTTOOHHOOOHHTTOHHOOOHHOOOJHjK",
    "KjJTTOOHHOOOHHTTOHHOOOHHOOOJHjK",
    "KjJTTOOHHOOOHHTTOHHOOOHHOOOJHjK",
    "KjJTTOOHHOOOHHTTOHHOOOHHOOOJHjK",
    "KjJTTOOHHOOOHHTTOHHOOOHHOOOJHjK",
    "KjJTTOOHHOOOHHTTOHHOOOHHOOOJHjK",
    "KjJTTOOHHOOOHHTTOHHOOOHHOOOJHjK",
    "KjJTTOOHHOOOHHTTOHHOOOHHOOOJHjK",
    "KjJTTOOHHOOOHHTTOHHOOOHHOOOJHjK",
    "KjJTTOOHHOOOHHTTOHHOOOHHOOOJHjK",
    "KjJTTOOHHOOOHHTTOHHOOOHHOOOJHjK",
    "KjJDBGBBBBBBBBBBBBBBBBBBBGBDHjK",
    "KjDBGGGSSSSSSSSSSSSSSSSSGGGBDjK",
    "KjDDBGBBBBBBBBBBBBBBBBBBBGBDDjK",
    "KjJDDDDDDDDDDDDDDDDDDDDDDDDDHjK",
    "KjHTTOOHHOOOHHTTOHHOOOHHOOOHHjK",
    "KjjHHHHHHHHHHHHHHHHHHHHHHHHHjjK",
    ".KjjjjjjjjjjjjjjjjjjjjjjjjjjjK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKK.."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const u = (1 - Math.cos(t * Math.PI / 28)) / 2;
    paint(gate);
    const y = 13 + Math.round(u * 41);
    const h = Math.abs(y - 42);
    for (let j = 0; j <= h; j++) {
      const f = j / Math.max(1, h);
      const row = deck.rows[Math.floor((1 - f) * (deck.rows.length - 1))];
      const w = 30 + 2 * Math.round(u * f * 7);
      for (let i = 0; i < w; i++) dot(26 + i - w / 2, 42 + Math.sign(y - 42) * j, row[Math.floor(i * row.length / w)]);
    }
    for (const side of [-1, 1]) {
      for (let j = 11; j <= y; j++) {
        const x = 25 + side * (13 + Math.round(6 * u * (j - 11) / (y - 11)));
        span(x, j, 3, "D");
        if (j % 4 < 2) dot(x + 1, j, "A");
      }
    }
    return canvas;
  };
})();
return drawbridge_16bit;
},
function(){
const firelily_16bit = (() => {
  // ホタル草　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    n: "#bcf4ff"
  };

  const leaves = { x: 0, y: 3, rows: [
    ".......................KKKKK.....................",
    ".....................KKVVVVVKKKK.................",
    "...................KKVVVUVVVVVVVKKK..............",
    ".................KKVVVUUVVVVVVVVVVVK.............",
    "...............KKVVVUUVVVKVVVVVVVVVVK............",
    "..............KVVVUUVVVKKKKKKKVVVVVVK............",
    ".............KVVUUVVVKK.KUVVK.KKKVVVVK...........",
    ".............KVLVVVKK...KUVVK...KVVVVVK..........",
    ".............KVLVKK.....KUVVK....KVVVVK..........",
    "............KVLVVK......KUVVK.....KVVVVK.........",
    "............KLVVVK.....KUVVVK.....KVVVVK.........",
    "............KVVVK......KUVVVK......KVVVK.........",
    "............KVVVK......KUVVK........KKK..........",
    "...........KVVVVK......KUVVK.....................",
    "...........KVVVVK......KUVVK.....................",
    "...........KVVVK.......KUVVK.....................",
    "...........KVVVK.......KUVVK.....................",
    "..........KVVVVK......KUVVVK.....................",
    "..........KVVVVK......KUVVVK.....................",
    "..........KVVVK.......KUVVK....KKKKKK............",
    "..........KVVVK.......KUVVK...KNNNNNNKKKKK.......",
    "...........KKK........KUVVK.KKNNNNNNNNNNNNK......",
    "......................KUVVKKNNNNNNNNNNNNNNK......",
    "................K....KUVVVKNNNNNNKKNNNNNNNK......",
    "...............KVK...KUVVVNNNNNNK..KKKKKKK.......",
    "...............KVVK..KUVNNNNNNKK.................",
    "................KVVKKKUNNNNNNK...................",
    "................KVVVVKNNNNNNK...............KKKK.",
    "................KVVVVVNNNNKK............KKKKVVVVK",
    "................KVVVVVNNNK............KKVVVVVVVVK",
    ".....KKKKK.......KVVVUVVVK...........KVVVVVVNVVK.",
    ".KKKKVVVVVKK.....KVVUUVVVK..........KVVVVVNLNVVK.",
    "KVVVVVVVVVVVKK...KVVUUVVVK........KKVVVVNLLNUVVK.",
    ".KVVVUUUVVVVVVKK.KVVVUVVVK.......KVVVVVNLNNUVVK..",
    ".KVVNNULUUUUNVVVKKKVVUVVVK.....KKVVVVNLLNNUUVVK..",
    "..KVVNNNLLUUUUUVVVKVVUVVVVK...KVVVVNNLNNNUUVVK...",
    "..KVVVNNNNLLUUUUUVVVVUVVUVK..KVVVVNLLNNUUUVVVK...",
    "...KVVVNNNNNLLUUUUVVUVVVUVKKKVVVVNLNNNUUUNVVK....",
    "...KVVVVNNNNNULLUUUUUVVVUUVVVVVNLLNNNUUUUVVK.....",
    "....KVVVVVNNNNNULLUUUVVUUUVVVVNLNNNNUUUUVVK......",
    "....KVVVVVVNNNNNNULUUVVUUUVVVNNNNNUUUUUVVK.......",
    ".....KKVVVVVNNNNNNNUUVVUUUVNNNNNUUUUUVVKK........",
    ".......KKKVVVVNNUUUUUVVUUUNNNUUUUUUVVVK..........",
    "..........KKKKVUUUUUVVVUUUNUUUUUUVVVVK...........",
    "............KKUUUUUUVVVUUUUUUUUVVVVVK............",
    "...........KUUUUUUUUVVUUVVVVVVVVKKKK.............",
    "..........KUUUUVVVVUVVVVVVVVKKKK.................",
    ".........KUUVVVVVVVVVVVVVVKK.....................",
    ".........KVVVVVVVVVVVVVVKK.......................",
    "..........KKVVVVVVVVVVKK.........................",
    "............KKKKVVVVKK...........................",
    "................KKKK............................."
  ] };

  const flower = { x: -3, y: -2, rows: [
    ".......KKKK.........",
    ".....KKUUUVKK.......",
    "....KUUUUUUUVK......",
    "....KVVUUUVVVVK.....",
    "...KKJVVVVVVVJK.....",
    "..KJJOGGVVVGOJJK....",
    "..KJOOGGGGGGOOJK....",
    "..KJOOYYYGGGGOJK....",
    "..KJOGYYYGGGGOJK....",
    "..KOOGYYYGGGGOOJK...",
    "..KOOGYYYGGGGOOJK...",
    "..KOOGYYYGGGOOOJK...",
    "..KOGGGGGOGGOOOJK...",
    ".KOOGGGGGOOOOOOOJK..",
    ".KOOOOGGOOOJJOOOJJK.",
    "KJJJJJOOOOKJJJJOOJJK",
    ".KKJJJJOJK.KJJJJJKK.",
    "...KKKJJK...KJJKK...",
    "......KK.....KK....."
  ] };

  const lit = { x: 0, y: 4, rows: [
    "...FFFY....",
    "..FFFFFYY..",
    ".FFWWWFFYY.",
    "YFFWWWFFYYY",
    "YFFFFFFFYYY",
    "YYFFFFFYYYY",
    ".YYFFFYYYY.",
    "..YYYYYYY..",
    "....YYY...."
  ] };

  const bug = { x: -5, y: -6, rows: [
    "......K..",
    "..KKKKnK.",
    ".KnnnnnnK",
    "KnnnnnnnK",
    ".KnnnnnnK",
    "..KKYYnK.",
    "..KHYYYHK",
    "...KYYYK.",
    "....KHK..",
    ".....K..."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(leaves);
    for (const [x, y, delay] of [[6, 17, 0], [32, 23, 10], [30, 8, 20]]) {
      paint(flower, x, y);
      if (t >= delay && t < delay + 19) paint(lit, x, y);
    }
    if (t >= 23 && t < 51) {
      const k = t - 23;
      paint(bug, 32 + Math.round(k * 0.68), 17 - Math.round(k * 0.57 + 3 * Math.sin(k / 3)));
    }
    return canvas;
  };
})();
return firelily_16bit;
},
function(){
const binoculars_16bit = (() => {
  // 野鳥の双眼鏡　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", H: "#733828", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf",
    a: "#202e63", b: "#2a56ae", n: "#bcf4ff"
  };

  const body = { x: -2, y: 1, rows: [
    "..............KKKKKKKK..............KKKKKKKK...............",
    ".............KKKKKKKKKK............KKKKKKKKKK..............",
    "............KKKDDDDDDKKK..........KKKDDDDDDKKK.............",
    "...........KKKDSSSSSSDKKK........KKKDSSSSSSDKKK............",
    "..........KKKSSSSSSSSSSKKK......KKKSSSSSSSSSSKKK...........",
    ".........KKKDSSSSSSSSSSDKKK....KKKDSSSSSSSSSSDKKK..........",
    ".........KKKBBBBBBBBBBBDKKKKKKKKKKBBBBBBBBBBBDKKK..........",
    ".........KKKBBBBBBBBBBBDKKKKKKKKKKBBBBBBBBBBBDKKK..........",
    ".........KKKBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKKK..........",
    "........KKKKBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKKK........",
    ".......KKKKaaaaaabbbbbbaaaaaaaaaaaaaaaaaaaBBBBBaKKKK.......",
    ".......KKaabbbbbbbbbbbDDDDDDDDDDDDDDDBBBBBBBBBBaaaKKK......",
    "......KKKaabbbbbbbbbbbDDDOOOOOOOODDDDBBSSSBBBBBBaaaKK......",
    "......KKaabbSSSbbbbbbbDDOYYYYYYYYODDDBBSSSBBBBBBaaaKKK.....",
    "......KKaabbSSSbbbbbbbSHGGGGGGGGGOHSDBSSSSBBBBBBBaaaKK.....",
    ".....KKKabbSSSSbbbbbbbSHGGGGGGGGGOHSDBSSSSBBBBBBBaaaKK.....",
    ".....KKaabbSSSSbbbbbbbDHGGGGGGGGGOHDDSSSSBBBBBBBBBaaKK.....",
    ".....KKaabSSSSbbbbbbbbDHGGGGGGGGGOHDDSSSSBBBBBBBBBaaKKK....",
    "....KKKabbSSDDDDDDDbbbDHGGGGGGGGGOHDDSSSDDDDDDDBBBBaaKK....",
    "....KKaabSDDBBBBBDDDDbDHGGGGGGGGGOHDDSDDBBBBBDDDDBBaaKK....",
    "....KKabDBBBBBBBBBBBDDDHGGGGGGGGGOHDDBBBBBBBBBBBDDDaaKKK...",
    "...KKKaBSSSSSZZZZZBBBBDDOGGGGGGGOOHBSSSSSZZZZZBBBBDDaaKK...",
    "...KKaBSSSXXXXXXXXXZZBBDDOOOOOOOOHBSSSXXXXXXXXXZZBBDDaKK...",
    "..KKKBSSSXXXXXZZZXXXZZBBDDHHHHHHHBSSSXXXXXZZZXXXZZBBDDKKK..",
    "..KKDBSSXXXZZZZZZZZZXZZBDDDDDDDDDBSSXXXZZZZZZZZZXZZBDDDKK..",
    ".KKKBBSXXXZZZZZZZZZZZXZZBDDDDDDDBBSXXXZZZZZZZZZZZXZZBDDKKK.",
    ".KKDBBXXXZZZZZZZZZZZZZXZBDDDDDDDBBXXXZZZZZZZZZZZZZXZBDDDKK.",
    ".KKBBBXXZZZZZZZZZZZZZZZZZBDDDDDBBBXXZZZZZZZZZZZZZZZZZBDDKK.",
    "KKKBBBXXZZZZZZZZZZZZZZZZZBDDDDDBBBXXZZZZZZZZZZZZZZZZZBDDKKK",
    "KKKBBQXXZZZZZZZZZZZZZZZZZQDDKDKBBQXXZZZZZZZZZZZZZZZZZQDDKKK",
    "KKKBBQXZZZZZZZZZZZZZZZZZZQDDKaKBBQXZZZZZZZZZZZZZZZZZZQDDKKK",
    "KKKBBQXZZZZZZZZZZZZZZZZZZQDDKaKBBQXZZZZZZZZZZZZZZZZZZQDDKKK",
    "KKKDBQXZZZZZZZZZZZZZZZZZZQDDKaKDBQXZZZZZZZZZZZZZZZZZZQDDKKK",
    "KKKDBQZXZZZZZZZZZZZZZZZZZQDDKaKDBQZXZZZZZZZZZZZZZZZZZQDDKKK",
    "KKKDDBQZZZZZZZZZZZZZZZZZQDDDKKKDDBQZZZZZZZZZZZZZZZZZQDDDKKK",
    ".KKKDBQZZZZZZZZZZZZZZZZZQDDKKKKKDBQZZZZZZZZZZZZZZZZZQDDKKK.",
    ".KKKDDBQZZZZZZZZZZZZZZZQDDDKKKKKDDBQZZZZZZZZZZZZZZZQDDDKKK.",
    ".KKKKDDQQZZZZZZZZZZZZZQQDDKKKKKKKDDQQZZZZZZZZZZZZZQQDDKKKK.",
    "..KKKKDDQQZZZZZZZZZZZQQDDKKKK.KKKKDDQQZZZZZZZZZZZQQDDKKKK..",
    "..KKKKKDDQQQQZZZZZQQQQDDKKKKK.KKKKKDDQQQQZZZZZQQQQDDKKKKK..",
    "...KKKKKDDDQQQQQQQQQDDDKKKKK...KKKKKDDDQQQQQQQQQDDDKKKKK...",
    "....KKKKKKDDDQQQQQDDDKKKKKK.....KKKKKKDDDQQQQQDDDKKKKKK....",
    ".....KKKKKKKDDDDDDDKKKKKKK.......KKKKKKKDDDDDDDKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKK.........KKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKK...........KKKKKKKKKKKKKKKKK.......",
    ".........KKKKKKKKKKKKK...............KKKKKKKKKKKKK.........",
    "............KKKKKKK.....................KKKKKKK............"
  ] };

  const glint = { x: 7, y: 26, rows: [
    ".....nn..........................nn......",
    "....nnn.........................nnn......",
    ".WWWnn.......................WWWnn.......",
    ".WWWn........................WWWn........",
    ".WWW.........................WWW.........",
    "nnn.........................nnn..........",
    "nn..........................nn...........",
    ".........................................",
    ".........................................",
    ".........................................",
    ".........................................",
    ".........XXXX........................XXXX",
    ".........XXXX........................XXXX"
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    paint(body);
    const k = Math.round((1 - Math.cos(t * Math.PI / 20)) * 2);
    for (const x of [13, 41]) {
      disk(x, 32, 8 - k, "Q");
      disk(x, 32, 6 - k, "a");
      disk(x, 32, 4 - k, "b");
    }
    paint(glint);
    for (let x = 22; x <= 31; x++) {
      if ((x + Math.floor(t / 2)) % 4 < 2) {
        for (let y = 16; y < 23; y++) dot(x, y, "H");
      }
    }
    return canvas;
  };
})();
return binoculars_16bit;
},
function(){
const stamina_16bit = (() => {
  // 走力ゲージ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", E: "#bf1c39", V: "#154336",
    U: "#4db349", L: "#adec55", a: "#202e63", c: "#258ee8"
  };

  const shoe = { x: 0, y: 7, rows: [
    ".KKK...................................",
    "KBBBKKKK........KK.....................",
    "KBABBBBBK.....KKBBK....................",
    "KBCAABBBBK..KKBBBBBK...................",
    "KBCCCABBBBKKBBBBBAAK...................",
    "KBEEECAABBBBBBBACCAAK..................",
    "KBEEEWCCAABBAACCWWCABK.................",
    "KBEEEWWWCCAACCWWWWWCAK.................",
    "KBEEEWWWWWCCWWWWWWWWCAKK...............",
    "KBEEEcWWWWWWWWWWWWWWBBBBKK.............",
    "KBEEEcccWWWWWWWWWWWBBBCABBKK...........",
    "KBEEEcccccWWWWWWWWBBBWWBBABBKKK........",
    "KBAWWWccccccWWWWWBBBWWBBBccABBBKKK.....",
    "KBAWWWccccccccWWBBBccBBBccWWWABBBBKK...",
    "KBAWWWWcccccccccBBccBBBcWWWWWWWCBBBBK..",
    "KBAWWWWcccccccccccccBBWWWWWWWWWWWCBBK..",
    "KBAACCCCccccccccccccWWWWWWWWWWWWWWCABK.",
    "KBAACCCCCCCCCCCCCCCCCCCCWWWWWWWWWCCABK.",
    "KBAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAK.",
    "KBAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK.",
    "KBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBK.",
    "KBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK...",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const meter = { x: 24, y: 2, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".....KaaaaaaaaaaaaaaaaaaaaaaaaaK",
    ".....KaBBBBBBDDBBBBBBDDBBBBBBBaK",
    "....KaaBBBBBBDDBBBBBBDDBBBBBBBaK",
    "....KaBBBBBBDDDBBBBBDDDBBBBBBaK.",
    "....KaBBBBBBDDBBBBBBDDBBBBBBBaK.",
    "...KaaBBBBBBDDBBBBBBDDBBBBBBBaK.",
    "...KaBBBBBBBDDBBBBBBDDBBBBBBBaK.",
    "...KaBBBBBBDDDBBBBBDDDBBBBBBaK..",
    "...KaBBBBBBDDBBBBBBDDBBBBBBBaK..",
    "..KaBBBBBBBDDBBBBBBDDBBBBBBBaK..",
    "..KaBBBBBBDDDBBBBBDDDBBBBBBaaK..",
    "..KBBBBBBBDDBBBBBBDDBBBBBBBaK...",
    ".KaBBBBBBBDDBBBBBBDDBBBBBBBaK...",
    ".KaBBBBBBBDDBBBBBBDDBBBBBBBaK...",
    ".KBBBBBBBDDDBBBBBDDDBBBBBBaaK...",
    "KaBBBBBBBDDBBBBBBDDBBBBBBBaK....",
    "KaaaaaaaaDDaaaaaaDDaaaaaaaaK....",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const cell = { x: 26, y: 4, rows: [
    ".....UUUUUUV",
    ".....UUUUUUV",
    "....ULLLLLL.",
    "....ULLLLLL.",
    "....UUUUUUV.",
    "...UUUUUUVV.",
    "...UUUUUUV..",
    "...UUUUUUV..",
    "..UUUUUUVV..",
    "..UUUUUUV...",
    ".VUUUUUUV...",
    ".UUUUUUVV...",
    ".UUUUUUVV...",
    "VVVVVVVV....",
    "VVVVVVVV...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 20, 1, 1);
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
    const step = (t + 4) % 48;
    const beat = Math.max(0, Math.sin(step * Math.PI / 6));
    paint(meter);
    for (let i = 0; i < 3; i++) {
      if (step < 8 + (2 - i) * 12 || step > 41 + i) paint(cell, i * 8);
    }
    tilt(shoe, 32, 26, 0.24 * beat, 0, -Math.round(2 * beat));
    return canvas;
  };
})();
return stamina_16bit;
},
function(){
const hourly_16bit = (() => {
  // 履歴をさかのぼる　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    b: "#2a56ae"
  };

  const dial = { x: 7, y: 7, rows: [
    "...............KKKKKKK...............",
    "............KKKSSSSSSSKKK............",
    "..........KKSAAAAAAASSSSSKK..........",
    "........KKAAAAAAAAAAAAASSSSKK........",
    ".......KAAAAAAAAAAAAAAAAASSSSK.......",
    "......KAAAACCCCCWBBBWAAAAASSSSK......",
    ".....KAAACCCCWWWWBBBWWWWAAASSSSK.....",
    "....KAAACCCWWWWWWBBBWWWWWWAASSSSK....",
    "...KAAACCCWWWWWWWBBBWWWWWWWAASSSBK...",
    "..KAAACCCAAWWWWWWWWWWWWWWWAAAASSSK...",
    "..KAAACCWAAWWWWWWWWWWWWWWWAAWASSSSK..",
    ".KAAAACWWWWWWWWWWWWWWWWWWWWWWWASSSK..",
    ".KAAAACWWWWWWWWWWWWWWWWWWWWWWWASSSBK.",
    ".KAAAAWWWWWWWWWWWWWWWWWWWWWWWWWSSSSK.",
    ".KAAAAWWWWWWWWWWWWWWWWWWWWWWWWWSSSSK.",
    ".KAAAAWWWWWWWWWWWWWWWWWWWWWWWWWSSSSK.",
    "KBAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWSSSBK",
    "KBAAABBBBWWWWWWWWWWWWWWWWWWWBBBBSSSBK",
    "KBAAABBBBWWWWWWWWWWWWWWWWWWWBBBBSSSBK",
    "KBAAABBBBWWWWWWWWWWWWWWWWWWWBBBBSSSBK",
    "KBSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWSSSBK",
    ".KSAAAWWWWWWWWWWWWWWWWWWWWWWWWWSSSSK.",
    ".KBSAAWWWWWWWWWWWWWWWWWWWWWWWWWSSSBK.",
    ".KBSSAWWWWWWWWWWWWWWWWWWWWWWWWWSSSBK.",
    ".KBSSSAWWWWWWWWWWWWWWWWWWWWWWWSSSSBK.",
    "..KBSSSWWWWWWWWWWWWWWWWWWWWWWWSSSBK..",
    "..KBBSSSWAAWWWWWWWWWWWWWWWAAWSSSBBK..",
    "...KBSSSSAAWWWWWWWWWWWWWWWAASSSSBK...",
    "...KBBSSSSWWWWWWWBBBWWWWWWWSSSSBBK...",
    "....KBBSSSSWWWWWWBBBWWWWWWSSSSBBK....",
    ".....KBBSSSSSWWWWBBBWWWWSSSSSBBK.....",
    "......KBBBSSSSSSWBBBWSSSSSSBBBK......",
    ".......KBBBBSSSSSSSSSSSSSBBBBK.......",
    "........KKBBBBBSSSSSSSBBBBBKK........",
    "..........KKBBBBBBBBBBBBBKK..........",
    "............KKKKBBBBBKKKK............",
    "................KKKKK................"
  ] };

  const arrow = { x: -5, y: -1, rows: [
    "...........................KKKKKKK.......................",
    "......................KKKKKVVVVVVVKKKKK..................",
    "....................KKVVVVVNNNNNNNVVVVVKK................",
    "..................KKVVVLLLLLLLLLLLLLNNVVVKK..............",
    "................KKVVNNNLLLLLLLLLLLLLUUNNNVVKK............",
    "...............KVVNNUUUUUUUNNNNNNNUUUUUUUNNVVK...........",
    "..............KVVNNUUUUNNNNVVVVVVVNNNNUUUUNNVVK..........",
    ".............KVNNULLUNNVVVVKKKKKKKVVVVNNUUUUNNVK.........",
    "............KVNNULLLNVVVKKK.......KKKVVVNNUUUNNVK........",
    "...........KVNNULLLVVKKK.............KKKVVNUUUNNVK.......",
    "..........KVNNLLLLVVK...................KVVNNUUNNVK......",
    ".........KVNNLLLLVKK.....................KKVNNUUNNVK.....",
    "........KVVNLLLNVK.........................KVNNUUNVVK....",
    "........KVNLLLNVK...........................KVNUUUNVK....",
    ".......KVNNLLNVK.............................KVNUUNNVK...",
    ".......KVNUUNVVK.............................KVVNUUNVK...",
    "......KVNUUUNVK...............................KVNUUUNVK..",
    ".KKKKKKVNUUNVKKKKK.............................KVNUUNVK..",
    "KVVVVVVVVVVVVVVVVVK............................KVNUUNVVK.",
    ".KVUUUUUUUUUUUUUVK.............................KVVNUUNVK.",
    ".KVVUUUUUUUUUUUVVK..............................KVNUUNVK.",
    "..KVUUUUUUUUUUUVK...............................KVNUUNVK.",
    "..KVVUUUUUUUUUVVK...............................KVNUUNVK.",
    "...KVVUUUUUUUVVK.................................KVNUUNVK",
    "....KVUUUUUUUVK..................................KVNUUNVK",
    "....KVVUUUUUVVK..................................KVNUUNVK",
    ".....KVVUUUVVK...................................KVNUUNVK",
    "......KVUUUVK....................................KVNUUNVK",
    "......KVVUVVK....................................KVNUUNVK",
    ".......KVVVK.....................................KVNUUNVK",
    ".......KVVVK....................................KVNUUNVK.",
    "........KVK.....................................KVNUUNVK.",
    ".........K......................................KVNUUNVK.",
    "...............................................KVVNUUNVK.",
    "...............................................KVNUUNVVK.",
    "...............................................KVNUUNVK..",
    "..............................................KVNUUUNVK..",
    ".............................................KVVNUUNVK...",
    "...............K.............................KVNUUNNVK...",
    "..............KVK...........................KVNUUUNVK....",
    "..............KNVK.........................KVNNUUNVVK....",
    "..............KNNVKK.....................KKVNNUUNNVK.....",
    "..............KUNNVVK...................KVVNNUUNNVK......",
    "..............KUUUNVVKKK.............KKKVVNUUUNNVK.......",
    "..............KNUUUNNVVVKKK.......KKKVVVNNUUUNNVK........",
    ".............KVNNUUUUNNVVVVKKKKKKKVVVVNNUUUUNNVK.........",
    "..............KVVNNUUUUNNNNVVVVVVVNNNNUUUUNNVVK..........",
    "...............KVVNNUUUUUUUNNNNNNNUUUUUUUNNVVK...........",
    "................KKVVNNNUUUUUUUUUUUUUUUNNNVVKK............",
    "..................KKVVVNNNNUUUUUUUNNNNVVVKK..............",
    "....................KKVVVVVNNNNNNNVVVVVKK................",
    "......................KKKKKVVVVVVVKKKKK..................",
    "...........................KKKKKKK......................."
  ] };

  const hand = { x: 24, y: 15, rows: [
    "DBD",
    "DBD",
    "DBD",
    "DBD",
    "DBD",
    "DBD",
    "DBD",
    "DBD",
    "DBD",
    "DBD",
    "DDD",
    "DDD"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 13, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(dial);
    const turn = -t * Math.PI / 24;
    tilt(hand, 25, 25, turn);
    for (let i = 1; i <= 7; i++) {
      disk(25 + Math.round(i * Math.cos(turn + 0.46)), 25 + Math.round(i * Math.sin(turn + 0.46)), 1, "b");
    }
    disk(25, 25, 3, "D");
    disk(25, 25, 2, "G");
    tilt(arrow, 25, 25, turn);
    return canvas;
  };
})();
return hourly_16bit;
}
]);
