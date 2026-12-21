window.pixelBatch("621-16bit",[
function(){
const teapicker_16bit = (() => {
  // 新茶の摘み手　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", s: "#f39964", t: "#ffdab3"
  };

  const picker = { x: -3, y: -3, rows: [
    "......................KKKKKKK................",
    "..................KKKKKKKKKKKKKKK............",
    "................KKKKKKKCCCCCKKKKKKK..........",
    "..............KKKKKCCCWWWWWWCCCCKKKKK........",
    ".............KKKKCCWWWWWWWWWWWWWCCKKKK.......",
    "............KKKSCWWWWWWWWWWWWWWWWWCSKKK......",
    "...........KKKCCWWWWWWWWWWWWWWWWWWWWCKKKK....",
    "..........KKKCWWWWWWWWWWWWWWWWWWWWWWWWKKKK...",
    ".........KKKSWWWWWWWWWWWWWAAAWWWWWWWWWWWKKK..",
    ".........KKSCWWWWWWWWWWWAAAAAWWWWWWWWWWWWKK..",
    "........KKKCWWWWWWWWWWAAAAAWWWWWWWWWWWWWWKKK.",
    "........KKSCWWWWWWWWAAAAAWWWWWKKWWWWWWWWWWKK.",
    "........KKSWWWWWWWAAAAAWWWWWKKKKKKKWWWWWWWKKK",
    ".......KKKCWWWWWWAAAAWWWWWKKKKKKKKKKKKWWWWWKK",
    ".......KKSWWWWWWWAAWWWWWKKKKKKKKKKKKKKKKDWWKK",
    "......KKKSWAAAWWAAAWWWKKKKKKKKKKKKKttKKKKDKKK",
    "......KKCCCCCCCAAAWWWKKKKKKKKtKKKKKttttKKKDKK",
    ".....KKKCWWWWWCAAWWWKKKKKKKKtttKKKtttttttKKKK",
    ".....KKCCWWWWWCCAWWWKKKKKKKttttKKKttttttttDKK",
    ".....KKCCWWWWWCCCCCKKKKKKKKKKtttKtttttKKttDKK",
    "....KKKCCCCCCCCWWWCCKKKKKKKWWKtttttttKWWKtsKK",
    "...KKKUSCCCCCCWWWWWCCKKKtKKWWKtttttttKWWKttKK",
    "...KKULLCCCCCSCWWWCCCSKKtKKKKKtttttttKKKKttKK",
    "..KKKLLLSSSAASCCCCCCCSKttKKKKKtttttttKHHKttKK",
    ".KKKVULLLSSSSSSCCCCCSSKttKHHHKttttttttKKttKKK",
    "KKKHOOOOOOOSSSSSCCCSSKtPPPKKKtttttttttttttKK.",
    "KKHIIIIIIIIIIISSSSSStKPPPPPtttttttttttttttKK.",
    "KKHOGGGGGGGGGGGSSSSstttPPPtttttHtttHtttttKKK.",
    "KKHHOOOOOOOOOOOODSDbbbbbttttttttHHHtttttKKK..",
    "KKKHHHHHHHHHHHHHDcccccccbtttttttttttttKKKK...",
    ".KKKHOOVVVOOVVVVcccccccccbtttttttttttKKKK....",
    "..KKHOOOJOOIIVVVcccccCcccbbstttttCCCDKK......",
    "..KKHIIIJIIIIJIccccccCccccbabbbbCCCDDKK......",
    "..KKKIIIJIIIOJOccccCCCCCccbaCbbCCCaDDKK......",
    "...KKHOOJOOOOJOccccccCccccbaCCCCCbaDDKKK.....",
    "...KKHOOOJOOOJOacccccCcccbbaCCCCbbaaDDKK.....",
    "...KKHOOOJOOTJTDcccccccccbabCCCCbbaaDDKK.....",
    "...KKKTTTJTTTTJDacccccccbaaMMMMMMMMMMDKK.....",
    "....KKTTTJTTTOJDaaabbbbbaaRRRRRRRRRRMDKK.....",
    "....KKHOOOJOOOJDaMaaaaaaaRRRRRRRRRRRMDKK.....",
    "....KKHOOOJOOOJDaMMRaaaRRRRRRRRRRRRRMDKKK....",
    "....KKKHOOJOOIJDaMMMMMMMMMMMMMMMMMMMMDDKK....",
    ".....KKIIIJIIIJDaaabbbbbbbbbbbbbbbbaaDDKK....",
    ".....KKIIIIJIIODaaabbWWbbbbbbWWbbbbaaDDKK....",
    ".....KKHOOOJOODaaabbbWWbbbbbbWWbbbbaaaDKK....",
    ".....KKKHOOJOODaaabbbbbbbbbbbbbbbbbaaaDKKK...",
    "......KKHOOOOODaaabbbbbbbbbbbbbbbbbaaaDDKK...",
    "......KKHHHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDKK...",
    "......KKKKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDKK...",
    ".......KKKKKKKKKKKDJJJJJJHDKKKDJJJJJHDKKKK...",
    ".............KKKKKDJJJJJJHDKKKDJJJJJHDKKKKK..",
    "................KKDDDDDDDDDDDKDHDDDDDDDDDKKK.",
    "...............KKKDBBBBBBBBBDDKDBBBBBBBBDDKKK",
    "...............KKKDBBBBBBBBBDDKDBBBBBBBBDDKKK",
    "...............KKKKDDDDDDDDDDKKKDDDDDDDDDKKKK",
    "................KKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".................KKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "..................KKKKKKKKKKKK.KKKKKKKKKKK..."
  ] };

  const bush = { x: 30, y: 35, rows: [
    ".........................KK....",
    "......................KKKNNK...",
    "...............KKKKKKKNNNNNK...",
    ".KKKK........KKNNNNNNNNNLLK....",
    "KNNNNKKKKKK.KUUUUNNNNNLLLNK....",
    ".KNNNNNNNNNKULLLLNNNLLLLNK.....",
    ".KNNNNLLNNNULLLLNNNLLLLNNK.....",
    "..KNNNNLLLLNLLLLNNNLLLNNNK.....",
    ".KULNNNNNLLLNLLLNNLLLNNNNNKK...",
    "KUULLNNNNNNLLNLLNNLLNNNUUUNNK..",
    "KUUULNNNNNNNNLNNNLLNNNLLUUUNNK.",
    "KUUUUUNNNNNNNNNNNLNNNLLLLUUUNK.",
    "KVUUUUUUNNNNNNNNLNNLLLLLUUUUNVK",
    ".KVUUUUUUUVNNNNNNNUUUUUUUUUUNVK",
    ".KVVUUUUUUUVVUUNNVUUUUUUUUUNNVK",
    "..KVVVNNNNNVVVVNNNVUUUUUUUNNVK.",
    "...KVVVVVVVVVVVVVVVVVNNNNNVVVK.",
    "....KKKVVVKKKKKVVVVVVVVVVVVVK..",
    ".......KKK.....KKKKKKKVVVKKK...",
    "......................KKK......"
  ] };

  const shoot = { x: 33, y: 26, rows: [
    ".................KKK.",
    "..............KKKVVVK",
    ".KKKK........KVVVUUVK",
    "KVVVVKKKK...KVVUUUUK.",
    ".KVLLLVVVK..KVUUYUVK.",
    ".KVVLLLLLVKKVVUYUUVK.",
    "..KVLLLLLLKVVUYUUVK..",
    "..KVVLLLLLVVVYUUUVK..",
    "...KVVVLLLLVUUUUVK...",
    "....KKKVVLLVUUVKK....",
    ".......KKVVUVKK......",
    "........KVVVVK.......",
    ".........KVVVK.......",
    ".........KVVVK.......",
    ".........KVVVK.......",
    ".........KVVVK.......",
    "..........KKK........"
  ] };

  const fist = { x: 37, y: 33, rows: [
    "....KKK....",
    "...KtttK...",
    "..KFFFttK..",
    ".KFFFFFttK.",
    "KHtFFFtttHK",
    "KHtttttttHK",
    "KHHtttttHHK",
    ".KHHtttHHK.",
    "..KHHHHHK..",
    "...KHHHK...",
    "....KKK...."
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
    const t = frame % 56;
    const reach = pulse(t, 3, 13, 33, 48);
    const pick = pulse(t, 14, 24, 32, 46);
    const dx = -Math.round(13 * (1 - reach) + 6 * pick), dy = -Math.round((1 - reach) * 5 + pick * 10);
    paint(picker);
    paint(bush);
    paint(shoot, t < 14 ? 0 : -Math.round(6 * pick), -Math.round(10 * pick));
    stroke(20, 32, 42 + dx, 38 + dy, 9, "K");
    stroke(20, 32, 42 + dx, 38 + dy, 7, "a");
    stroke(20, 30, 42 + dx, 36 + dy, 3, "b");
    paint(fist, dx, dy);
    return canvas;
  };
})();
return teapicker_16bit;
},
function(){
const magnetbeetle_16bit = (() => {
  // 磁石のコガネムシ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", G: "#ffbf2f", Y: "#fff28a",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff", f: "#49266a", g: "#7241b1", h: "#9c6cfa",
    i: "#cbb7ff"
  };

  const legs = { x: 3, y: 31, rows: [
    "...........KKKK............................",
    "..........KGGHHK.KKKK......KKKK............",
    "........KKGHHHHHKHGGHK..KKKGGHHKK..........",
    ".......KHHHHGGHHKHGGHK.KHHHHGHHHHKK........",
    ".....KKHHHHHGGHHHGGGHK.KHGGHGHGGHHHKK......",
    "....KHHHHHHGGGHHHGGHHK.KHGGHGHGGGGHHHKKK...",
    "...KHHHHHHHGGHHHHGGHHKKHHGGHGHHGGGGHHGGGK..",
    "..KHHHHHHHHGGHHKHGGHK.KHGGGHGGHHHGGGYYYGGK.",
    ".KHHGHHHHHHGGHHHGGGHK.KHGGHHHGGHHHGHYYYGGHK",
    ".KHGGGHHHKGGGHHHGGHHK.KHGGHKHGGHHKHHYYYGGHK",
    ".KHGGHHKGGGGHHHHGGHHK.KHGGHKHGGGHKKHHGGGHHK",
    ".KHGGHKYYYGGHHHGGGHK.KGGGGHKHHGGHK.KHHHHHHK",
    "KHHGGHHYYYGGHHHGGHHKKYYYGGHKKHGGHK..KHHHKK.",
    "KHGGGHHYYYGGHHHGGHHKHYYYGGHKKHHHHK...KKK...",
    "KHGGHHHHGGGHHHHHHHKKHYYYGGHKKHHHHK.........",
    "KHGGHKKHHHHHHKHHHHKKHHGGGHHK.KKKK..........",
    "KHGGHK.KHHHHHKKKKK..KHHHHHK................",
    "KHHHHK..KKKKK........KHHHHK................",
    "KHHHHK................KKKK.................",
    ".KKKK......................................"
  ] };

  const body = { x: -2, y: 10, rows: [
    "...............KKKKKKKKKKK......................",
    "...........KKKKKKKKKKKKKKKKKK...................",
    "........KKKKKKKKfffffffffKKKKKKK................",
    ".......KKKKKgggggggggggggfffKKKKK...............",
    ".....KKKKgggggggggggggggggggfffKKKK.............",
    "....KKKKggggffhhhhhggggggggggfffKKKK............",
    "...KKKggghhhffffhhhhhhgggggggggfffKKK...........",
    "...KKggghhhhhfffffhhhhhgggggggggfffKKK..........",
    "..KKKgghhhhWWWWfffffhhhhggggggggffffKK..........",
    "..KKggghhhhWWWWiifffffhhgggggggggfffKKKKK.......",
    ".KKKgghhhhiiiiiiiihfffffhgggggggbbbbbKKKKKK.....",
    ".KKgggghhiiiiiiiiihhhfffgggggcccccccccbbKKKK....",
    ".KKgggghiiihhhhhhhhhhhfffggcccccccccccccbbKKK...",
    "KKKggggiiihhhhhhhhhhhhhffgccdddddddccccccbbKKK..",
    "KKaggggiihhhhhhhhhhhhhgffccddnnnndddccccccbbKK..",
    "KKaggggggggghhhhhhhgggggfcdddnnnnddddcccccbbKKK.",
    "KKafggggggggggggggggggggccdddnnnKKKKdcccccKKbKK.",
    "KKafggggggggggggggggggggccdddddKKKWWKccccKWWKKKK",
    "KKaaaggggggggggggggggggacccddddKKKWWKccccKWWKaKK",
    "KKKaaaaggggggggggggggggaccccdddKKKKKKccccKKKKaKK",
    ".KKaabbbaggggggggggggggacccccccKKKKKKccccKBBKaKK",
    ".KKaabbbbbaggggggggggggabccccccKKKKKKcccccKKbaKK",
    ".KKKaaabbbbbbaaggggggaaabccccccKBBBBKcccccbbbaKK",
    "..KKKaaaabbbbbbaaaaaaaaaabccccccKKKKcccccbbbaKKK",
    "...KKaaaaaaabbbbbaaaaaaaabbcccPPPcccccccbbbbaKK.",
    "...KKKaaaaaaaabbbaaaaaaaaabbbPPPPPccccbbDDbaKKK.",
    "....KKKKaaaaaaaaaaaaaaaaaaabbbPPPbbbbbDDbbaaKK..",
    ".....KKKKaaaaaaaaaaaaaaaaaaaabbbbbbbbbbbaaaKKK..",
    ".......KKKKaaaaaaaaaaaaaaaaaaaaabbbbbaaaaKKKK...",
    "........KKKKKaaaaaaaaaaaaaaaKaaaaaaaaaaaKKKK....",
    "..........KKKKKKKaaaaaaaKKKKKKKKaaaaaKKKKK......",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "................KKKKKKKKK......KKKKKKK.........."
  ] };

  const horn = { x: 23, y: 1, rows: [
    "...........KKK...................",
    "..........KWWBK..................",
    "..........KWWWBK.................",
    ".........KaBWWWBK................",
    "........KaabBWWWBK...............",
    ".......KaabbnBWWWBK..............",
    "......KaabbnccBWWWBK.............",
    ".....KaaabnccccBWWWBK..KKK.......",
    "....KaaabnccccbbBWWBK.KWWBK......",
    "...KaaabcncccbbaaBBBKKMWWWBK.....",
    "..KaaabbncccbbaaKKKKKMMBWWWBK....",
    "..KaabbncccbbaaK...KMMRRBWWWBK...",
    ".KaaabnccccbaaK...KMMRRPPBWWWBK..",
    ".KaabcccccbaaK...KMMRRPPPRBWWWBK.",
    ".KaacccccbaaK...KMMRRPPPRRRBWWWBK",
    "KaabccccbaaMMKKKMMRRPPPRRRRMBWWBK",
    "KaabcccbbbMMMMMMMRRPPPRRRRMMKBBBK",
    ".KaabbbbbbMRRMMMRRPPPRRRRMMK.KKK.",
    ".KaabbbbbMRRRRRRRPPPRRRRMMK......",
    "..KaabbbMMRRRRRRPPPRRRMMMK.......",
    "...KaabMMRRRRRRRPPRRRMMMK........",
    "....KabMMRRRRRRRRRRRMMMK.........",
    "....KaMMRRRRRRRRRRRMMMK..........",
    ".....KaKMMMMRRRRRMMMMK...........",
    "......K.KKMMMMMMMMMKK............",
    "..........KKKMMMKKK..............",
    ".............KKK................."
  ] };

  const bolt = { x: 43, y: 1, rows: [
    "..KKKKKKKKKK..",
    ".KDBBBDDBBBDK.",
    "KDWWWWDDCCCCDK",
    "KDBAAADDAABBDK",
    "KDDBBBBBBBBDDK",
    ".KDDBBBBBBDDK.",
    "..KKBCCBDDKK..",
    "...KBCDDBBK...",
    "...KDDCBBBK...",
    "...KBCCBDDK...",
    "...KBCDDBBK...",
    "...KDDCBBBK...",
    "...KBBBBBBK...",
    "....KKKKKK...."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const pull = pulse(t, 3, 16, 30, 45);
    const fall = pulse(t, 30, 41, 43, 49);
    paint(legs);
    paint(body);
    paint(horn);
    const x = Math.round(5 * (1 - pull) - 3 * pull);
    const y = Math.round(23 * (1 - pull) + 9 * fall);
    if (t < 45 || t > 49) tilt(bolt, 49, 7, .7 * pull + fall * 2, x, y);
    if (t >= 7 && t < 30 && t % 6 < 4) {
      shine(46, 5, 3, "Y");
      shine(53, 14, 2, "n");
    }
    return canvas;
  };
})();
return magnetbeetle_16bit;
},
function(){
const hummingbird_16bit = (() => {
  // 花蜜のハチドリ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff", o: "#ff6b22"
  };

  const bloom = { x: 38, y: -1, rows: [
    "........KKKKK.....KKK.",
    "...KKKKKVVVVVKK..KNNNK",
    "..KVVVVVVLLLVVVKKKNNNK",
    "...KVVLLLLLLLVVVVKNNNK",
    "....KVVLLLLLLLLVVVNNNK",
    ".....KVVVLLLLLLLVVNNNK",
    "......KKVVVVVLLLLVNNNK",
    "........KVVVVVVVVVNNNK",
    ".........KKKKKKKKNNNK.",
    ".........KNNNNKKNNNNK.",
    ".........KNNNNNNNNNNK.",
    ".........KNNMNNNNNNNK.",
    ".........KNMoMNNNNNK..",
    "........KKMGYYMNNNNNK.",
    ".......KMoGYYYoMNNNNK.",
    "......KMoGYYYoooMNNNK.",
    ".....KMoGGYYoooooMNNK.",
    "....KMoGGGGooooooMKK..",
    "....KMoGGGGooooooMK...",
    "...KMoGGGGoooooooMK...",
    "...KMoGGGGoooooooMK...",
    "..KMoGGGGoooooooMMK...",
    "..KMoGGooooMooooMK....",
    ".KMooMMooooMMoooMK....",
    ".KMMMMMoooMMKMMoMK....",
    "KMMMKKMMooMMKKMMMK....",
    ".KKK..KMoMMK..KKMK....",
    "......KMMMK.....K.....",
    ".......KMMK...........",
    ".......KMK............",
    "........K............."
  ] };

  const tail = { x: 1, y: 27, rows: [
    "...................K.",
    ".................KKaK",
    "...............KKaaaK",
    "..............KaaaaK.",
    "............KKaabaaK.",
    "..........KKaabbbaaK.",
    ".........KaabbbbbaK..",
    ".......KKaabbbbbaaK..",
    ".....KKaabbbddbbaaK..",
    "....KaabbbddddbbaaK..",
    "...KaabbbddddbbbaK...",
    "...KabbbdddbbbbaaK...",
    "..KaabddddaabbbaaK...",
    "..KabddddaaabbbaK....",
    ".KaabddaaKabbbaaK....",
    ".KabaaaKKKabbaaK.....",
    "KaaaaKK..KabaaK......",
    "KaaKK...KaaaaK.......",
    ".KK.....KaaaK........",
    "........KaaK.........",
    "........KaK..........",
    ".........K..........."
  ] };

  const body = { x: 6, y: 7, rows: [
    "................KKKKK................",
    ".............KKKNNNNNKKK.............",
    "............KUUUUUUUUUNNK............",
    "...........KUUUUUUUUUUUNNK...........",
    "..........KULLLLLLLUUUUUNNK..........",
    ".........KULLLLLLLLLKKKKUNNK.........",
    "........KUULLLLLLLLKKKWWKUNK.........",
    "........KULLLLLLLLLKKKWWKUNNK........",
    "........KUULLLLLLLLKKKKKKUNNK........",
    ".......KZZULLLLLLLLKKKKKKUNNVK.......",
    ".......KVZZZZLLLLLLKKKKKKUKKKKKKKK...",
    ".......KVUZZZZZZZZUKZZZZKUKKSSSSSSKK.",
    ".......KVUUUZZZZZZZZKKKKMUKKKKKKKKKKK",
    ".......KVNUUUZZZZZZZZZZZMMKKKKKKKKKK.",
    "........KVNUUUZZZZZZZZZZEEMMMKK......",
    ".......KbVNNUUUUZZZZZZRRREEMMK.......",
    "......KbbbVNNUUUUZZPPPPRRREEMMK......",
    ".....KbbccVVNNNNNRRPPPRRRREEMMK......",
    ".....KbccccVVNNNNRRRRRRRRREEMMK......",
    "....KbbcccccVVVVNNRRRRRRREEMMK.......",
    "....KbccccccccVVVVMERRREEEMMMK.......",
    "...KbbcccccccdddVVVMMEEEMMMMK........",
    "...KbcccccccddddddFFbbMMMKKK.........",
    "...KbccccccdddddFFFFbKKKK............",
    "..KbcccccccddddFFFFbbK...............",
    "..KbccccccddddFFFFFbK................",
    ".KbccccccddccFFFFFKK.................",
    ".KbccccccccFFFFFbK...................",
    "KbbbbbbbbbFFFFbKK....................",
    "KbbbbbbbbFFbbKK......................",
    ".KKKKKKKKKKKK........................"
  ] };

  const wing = { x: -2, y: 3, rows: [
    ".KK....................",
    "KQQKK..................",
    "KQQQQKK................",
    ".KZQQQQKK..............",
    ".KZZZQQQQK.............",
    ".KQZZZZQQQK............",
    "..KZZXZZZQQK...........",
    "..KQZZnnZZQQKK.........",
    "..KQZZnnnnZQQQK........",
    "..KQZZZnnnnXZQQK.......",
    "...KQZZZXnnnnXQQK......",
    "...KQZZZXXnnnnXQQK.....",
    "...KQQZZZXXXnnXXQK.....",
    "..KaaQZZZZXXXXXXZQK....",
    "...KaaaZZZXXXXXXXQK....",
    "...KaadaaZZXXXXXXXQK...",
    "....KaaddaaZXXXXXXQK...",
    "....KaaaaddaZZXXXXXQK..",
    ".....KaaaaadaZZZXXXQK..",
    "......KKaaaaaaZZZZXXQK.",
    "........KKKaaaaQZZZZQK.",
    "...........KKKaaQQQZZQK",
    "..............KKKKKQQQK",
    "...................KKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 19, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const sip = pulse(t, 6, 17, 30, 42);
    const x = Math.round(7 * sip);
    const y = Math.round(2 * Math.sin(phase * 2) - sip);
    tilt(tail, 16, 33, Math.sin(phase) * .27, x, y);
    paint(body, x, y);
    tilt(wing, 17, 24, .47 * Math.sin(phase * 8) + .22, x, y);
    paint(bloom, 1, Math.round(sip));
    if (t > 18 && t < 28) shine(47, 15, 2, "Y");
    return canvas;
  };
})();
return hummingbird_16bit;
},
function(){
const foldingladder_16bit = (() => {
  // からくりはしご　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e"
  };

  const rear = { x: 9, y: 0, rows: [
    "...KKK........................KKK...",
    "..KJJJK......................KJJJK..",
    ".KJTTTJK....................KJTTTJK.",
    "KHIIOOJHK..................KHIIOOJHK",
    "KHIIOOJHKKKKKKKKKKKKKKKKKKKKHIIOOJHK",
    "KHIIOOJHJJJJJJJJJJJJJJJJJJJJHIIOOJHK",
    "KHIIHOJHIIIIIIIIIIIITTTTTTTTHIIHOJHK",
    "KHIHHHJHOOOOOOOOOOOOOOOOOOOOHIHHHJHK",
    "KHIIHOJHJJJJJJJJJJJJJJJJJJJJHIIHOJHK",
    "KHIIOOJHHHHHHHHHHHHHHHHHHHHHHIIOOJHK",
    "KHIIOOJHKKKKKKKKKKKKKKKKKKKKHIIOOJHK",
    "KHIIOOJHK..................KHIIOOJHK",
    "KHIIOOJHKKKKKKKKKKKKKKKKKKKKHIIOOJHK",
    "KHIIOOJHJJJJJJJJJJJJJJJJJJJJHIIOOJHK",
    "KHIIHOJHIIIIIIIIIIIITTTTTTTTHIIHOJHK",
    "KHIHHHJHOOOOOOOOOOOOOOOOOOOOHIHHHJHK",
    "KHIIHOJHJJJJJJJJJJJJJJJJJJJJHIIHOJHK",
    "KHIIOOJHHHHHHHHHHHHHHHHHHHHHHIIOOJHK",
    "KHIIOOJHKKKKKKKKKKKKKKKKKKKKHIIOOJHK",
    "KHIIOOJHK..................KHIIOOJHK",
    "KHIIOOJHKKKKKKKKKKKKKKKKKKKKHIIOOJHK",
    "KHIIOOJHJJJJJJJJJJJJJJJJJJJJHIIOOJHK",
    "KHIIHOJHIIIIIIIIIIIITTTTTTTTHIIHOJHK",
    "KHIHHHJHOOOOOOOOOOOOOOOOOOOOHIHHHJHK",
    "KHIIHOJHJJJJJJJJJJJJJJJJJJJJHIIHOJHK",
    "KHIIOOJHHHHHHHHHHHHHHHHHHHHHHIIOOJHK",
    "KHIIOOJHKKKKKKKKKKKKKKKKKKKKHIIOOJHK",
    "KHIIOOJHK..................KHIIOOJHK",
    "KHIIOOJHKKKKKKKKKKKKKKKKKKKKHIIOOJHK",
    "KHIIOOJHJJJJJJJJJJJJJJJJJJJJHIIOOJHK",
    "KHIIHOJHIIIIIIIIIIIITTTTTTTTHIIHOJHK",
    "KHIHHHJHOOOOOOOOOOOOOOOOOOOOHIHHHJHK",
    "KHJOHJJHJJJJJJJJJJJJJJJJJJJJHJOHJJHK",
    ".KHJJJHHHHHHHHHHHHHHHHHHHHHHHHJJJHK.",
    "..KHHHKKKKKKKKKKKKKKKKKKKKKKKKHHHK..",
    "...KKK........................KKK..."
  ] };

  const ladder = { x: 4, y: 19, rows: [
    "....KKK................................KKK....",
    "...KJJJK..............................KJJJK...",
    "..KJTTTJK............................KJTTTJK..",
    ".KHIIOOJHK..........................KHIIOOJHK.",
    ".KHIIOOJHKKKKKKKKKKKKKKKKKKKKKKKKKKKKHIIOOJHK.",
    ".KHIIOOJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJHIIOOJHK.",
    ".KHIIHOJHIIIIIIIIIIIIIIIIIIIITTTTTTTTHIIHOJHK.",
    ".KHIHHHJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOHIHHHJHK.",
    ".KHIIHOJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJHIIHOJHK.",
    ".KHIIOOJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIIOOJHK.",
    ".KHIIOOJHKKKKKKKKKKKKKKKKKKKKKKKKKKKKHIIOOJHK.",
    ".KHIIOOJHK..........................KHIIOOJHK.",
    ".KHIIOOJHKKKKKKKKKKKKKKKKKKKKKKKKKKKKHIIOOJHK.",
    ".KHIIOOJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJHIIOOJHK.",
    ".KHIIHOJHIIIIIIIIIIIIIIIIIIIITTTTTTTTHIIHOJHK.",
    ".KHIHHHJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOHIHHHJHK.",
    ".KHIIHOJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJHIIHOJHK.",
    ".KHIIOOJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIIOOJHK.",
    ".KHIIOOJHKKKKKKKKKKKKKKKKKKKKKKKKKKKKHIIOOJHK.",
    ".KHIIOOJHK..........................KHIIOOJHK.",
    ".KHIIOOJHKKKKKKKKKKKKKKKKKKKKKKKKKKKKHIIOOJHK.",
    ".KHIIOOJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJHIIOOJHK.",
    ".KHIIHOJHIIIIIIIIIIIIIIIIIIIITTTTTTTTHIIHOJHK.",
    ".KHIHHHJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOHIHHHJHK.",
    ".KHIIHOJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJHIIHOJHK.",
    ".KHIIOOJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIIOOJHK.",
    ".KHIIOOJHKKKKKKKKKKKKKKKKKKKKKKKKKKKKHIIOOJHK.",
    ".KHIIOOJHK..........................KHIIOOJHK.",
    ".KHIIOOJHKKKKKKKKKKKKKKKKKKKKKKKKKKKKHIIOOJHK.",
    ".KHIIOOJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJHIIOOJHK.",
    ".KHBBBBBHIIIIIIIIIIIIIIIIIIIITTTTTTTTHBBBBBHK.",
    ".KBAAAAABOOOOOOOOOOOOOOOOOOOOOOOOOOOOBAAAAABK.",
    "KDSSSSSSBDJJJJJJJJJJJJJJJJJJJJJJJJJJDSSSSSSBDK",
    "KDBSSSSBBDHHHHHHHHHHHHHHHHHHHHHHHHHHDBSSSSBBDK",
    ".KDBBBBBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBBBBBDK.",
    "..KDDDDDK............................KDDDDDK..",
    "...KKKKK..............................KKKKK..."
  ] };

  const leftClip = { x: 5, y: 11, rows: [
    "...KKKK...",
    "..KEEEEK..",
    ".KEPPPPEK.",
    "KMRRRRREMK",
    "KMRRRRREMK",
    "KMRRRRREMK",
    "KMRRRRREMK",
    "KMRRRRREMK",
    "KMRRRRREMK",
    "KMRRRRREMK",
    "KMRRGGGEMK",
    "KMRYYYGGMK",
    "KMHYYYGGHK",
    "KMHYYYGGHK",
    "KMHHGGGHHK",
    ".KMHHHHHK.",
    "..KMHHHK..",
    "...KKKK..."
  ] };

  const rightClip = { x: 39, y: 11, rows: [
    "...KKKK...",
    "..KEEEEK..",
    ".KEPPPPEK.",
    "KMRRRRREMK",
    "KMRRRRREMK",
    "KMRRRRREMK",
    "KMRRRRREMK",
    "KMRRRRREMK",
    "KMRRRRREMK",
    "KMRRRRREMK",
    "KMRGGGREMK",
    "KMYYYGGEMK",
    "KHYYYGGHMK",
    "KHYYYGGHMK",
    "KHHGGGHHMK",
    ".KHHHHHMK.",
    "..KHHHMK..",
    "...KKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 7, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const k = (t + 31) % 64;
    const up = pulse(k, 6, 25, 46, 61);
    const lock = pulse(k, 25, 30, 40, 46);
    paint(rear, 0, Math.round((1 - up) * 18));
    paint(ladder);
    tilt(leftClip, 10, 24, lock * Math.PI / 2);
    tilt(rightClip, 43, 24, -lock * Math.PI / 2);
    if (k === 30 || k === 31) {
      shine(19, 24, 2, "Y");
      shine(34, 24, 2, "Y");
    }
    return canvas;
  };
})();
return foldingladder_16bit;
},
function(){
const lobster_16bit = (() => {
  // グリルロブスター　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce"
  };

  const dish = { x: -2, y: -2, rows: [
    ".........................KKKK............................",
    ".....................KKKKKKKKK...........................",
    "...................KKKKKKKMMKK...........................",
    "..................KKKKMMMRRMKK..........KKKK.............",
    ".................KKKMMRRRRRKKKKK.......KKKKKK............",
    "................KKKMRRRRRRMKKKKKK.....KKKMMKK............",
    "...............KKKMRRRPPRRMKKMMKK.....KKMMMKK............",
    "..............KKKMRRRPPPRMKMMMMKKK...KKKMMKKK...KKKK.....",
    "..............KKMRRRWPPRRMMMMRRMKK..KKKMMMKK..KKKKKKK....",
    "..............KKMRRWPPRRMRRRRRRMKKKKKKMMMKKK.KKKKMMKK....",
    "..............KKMRRPPRRRRRRRRRRRMKKKKMMMKKKKKKKMMMMKK....",
    "..............KKKMRRRRRRRRRRRRRRMKKWKMMKKKKKKKMMMMKKK....",
    "............KKKKKMRRRRRRRRRRRRRREKWWWMMKKKKKMMMMKKKK.....",
    "...........KKKKKWMRRRRRRRRRRRRERKKKWKEEWWKKMMMMKKKK......",
    ".........KKKKWWWWMMRRRRRRRRRRRPPPKKKRREEWWMMMKKKK........",
    "........KKKKWWWWWWMMMRRRRRRRRPPPPPKPRRREMMMMWKKKK..KKK...",
    ".......KKKWWWWWWWWWWMMRRRRRRRPPPPPPPRRRKWMMMMMWKKKKKKKK..",
    "......KKKWWWWWWWWAAAAMMMRRRRMMMMPPPPRRKWWWRRRMWWKKKKMKK..",
    ".....KKKWWWWWWWAAAAACCCMMMMMMRRMMPPRRKKKWKRRRMMWWKKMMKK..",
    "....KKKWWWWMWAAAACCCCCCMMMMRRRRRMMRRRRKKKMPRRRMWWWMMRKK..",
    "...KKKWWWWWMMAACCCCCCCMMMRRRRRIRRMRRRRRKEMPPRRMWWMMRRKKK.",
    "..KKKWWWWWMRMMCCCCCCCCMMRRRRIIIIRRMRRRREMRPPRRRMMMRRRMKK.",
    ".KKKWWWWWWMRRMMCCCCCCMMRRRIIIFFIIRMMRREEMRPPPRRMMRRRRMKK.",
    ".KKMMWWWWMRRRRMMCCCCMMRRRIFFFFFFIRRMMEEMMRRPPRRRRRRRRMKK.",
    ".KKMRMMWAMRRRRRMCCCMMRRRIFFFFFFFIIRRMMMMRRRRRRRRRRRRRMKK.",
    ".KKMRRRMMMRRPPRMCCCMRRRIFTFFFFFFFIIRRMMRRRRRRRRRRRRRMWKK.",
    ".KKMRRRRRRRPPPRMCCMMRRIIFFTFFFFFIIRRMRMMRRRRRRRRRRRRMWKK.",
    "KKKWMRRRRRRPPRRCCMMRRIIFFFFTFFFIIRRMCMMMMRRRRRRRRRRMWWKKK",
    "KKBWMRRRRRPPPRMCMMRRRITFFFFTFFIIRRMMCCMMMMRRRRRRRRMMWWBKK",
    "KKBWMRRRRPPPRRMMMRRRIFFTFFFFTIIRRMMRCCCMMMMRRRRMMMMWWWBKK",
    "KKBSMMRRRPPRRRRMRRRIFFFFTFFFITIRRMRRRCCCMMMMMMMRCWWWWSBKK",
    "KKBSWMMMRRRRRRMRRRIIFFFFTFFIIIRRMMMRRRCCCMMMMMMOOOWWWSBKK",
    "KKBSWWWMMRRRRMRRRIIFFFFFFTIIIRRMMMMMRRCCCCCOOOGGGOWWWSBKK",
    "KKKBSWWWWMMRRRMRIIFFFFFFFITIRRMCCMMMRRROGGGGGGFFFOWWSBKKK",
    ".KKBSSWWMMRRRMRMRIIFFFFFIIIRRMMCCMMMOGGGFFFFFFGGGGOSSBKK.",
    ".KKBBSMMRRRRRRMRMRIIIFIIIIRRMMCCCCMMOFFFFGFGGGGGGGOSBBKK.",
    ".KKKBMMRRRRRRRMMMRRRIIIRRRMMMCCCCCMMOGGGFGGFGGGGGOOSBKKK.",
    "..KKKMMRRRRRRRRMMMRRRRRRMMMMCCCCCCCMOGGFGGGFGGGGOOSBKKK..",
    "...KKBMRRRRRRRMMCCMRRMMMMMCCCCCCCCCMOGGFGGGFGGGGOSBBKK...",
    "...KKKMMMMMMMMMWWCCMMMCCCCCCCCCCCCCCOGFGGGGGFGGOOBBKKK...",
    "....KKKBBMMMMWWWWWWWCCCCCCCCCCCCCCCCOGGGGGGGFGOOBBKKK....",
    ".....KKKBBBSSSSSWWWWWWWWWCCCCCCCWWWWOGGGGGGGGOOBBKKK.....",
    "......KKKKBBBSSSSSSWWWWWWWWWWWWWWWWWWWOGGGGOOOBKKKK......",
    ".......KKKKBBBBSSSSSSSSSWWWWWWWWWSSSSSSSSOOOBBKKKK.......",
    ".........KKKKBBBBBSSSSSSSSSSSSSSSSSSSSSBBBBBKKKK.........",
    "..........KKKKKKBBBBBBBSSSSSSSSSSSBBBBBBBKKKKKK..........",
    "............KKKKKKKBBBBBBBBBBBBBBBBBBBKKKKKKK............",
    "...............KKKKKKKKKBBBBBBBBBKKKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKKKKKK..................",
    ".......................KKKKKKKKKKK......................."
  ] };

  const cube = { x: 17, y: 13, rows: [
    "...HHHHHHHH...",
    "..HGGGGGGGGH..",
    ".HGWWWWWFFFGH.",
    "HOYWWWWWYGGGOH",
    "HOYYYYYYYGGGOH",
    "HOYYYYYYYGGGOH",
    "HOYYYYYYYGGGOH",
    "HOYYYYYYYGGGOH",
    "HOGYYYYYYGGGOH",
    ".HOGGGGGGGGGH.",
    "..HOOOOOOOOH..",
    "...HHHHHHHH..."
  ] };

  const drizzle = { x: 17, y: 21, rows: [
    "......TTTTTT..",
    "....TTYYYYYYT.",
    "..TTYFFFYYYYT.",
    ".TYFFFFFFFYYYT",
    ".TYYYFFFYYYYYT",
    ".TYYYYYYYYYTT.",
    "TYYYYTTTTTT...",
    "TYYYTT........",
    ".TYYT.........",
    "..TTT.........",
    "...T.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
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
    const t = frame % 66;
    const settle = pulse(t, 2, 14, 60, 66);
    const melt = pulse(t, 15, 41, 54, 63);
    paint(dish);
    if (melt > 0) {
      stretch(drizzle, 24, 22, .6 + .52 * melt, melt);
      const x = 19 - Math.round(4 * melt);
      const y = 24 + Math.round(9 * melt);
      disk(x, y, 2, "G");
      disk(x, y - 1, 1, "Y");
    }
    stretch(cube, 24, 23, 1 - melt * .36, 1 - .82 * melt, 0, -Math.round((1 - settle) * 16));
    return canvas;
  };
})();
return lobster_16bit;
},
function(){
const rickshaw_16bit = (() => {
  // 観光の人力車　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a"
  };

  const chassis = { x: 1, y: 12, rows: [
    ".....KKKKK.................................................",
    "....KKKKKKK................................................",
    "...KKKEEEKKK...............................................",
    "..KKKEPPPEKKK..............................................",
    ".KKKERRRREEKKK.............................................",
    "KKKMRRRRRREMKK.............................................",
    "KKKMRRRRRREMKK.............................................",
    "KKKMRRRRRREMKK.............................................",
    "KKKMRRRRRREMKK.............................................",
    ".KKMRRRRRREMKK.............................................",
    ".KKMRRRRRREMKK.............................................",
    ".KKMRRRRRREMKKKKKKKKKKKKKKKKKK..................KKKKKKKKK..",
    ".KKMRRRRRREMKKKKKKKKKKKKKKKKKKK.........KKKKKKKKKKKKKKKKKK.",
    ".KKMRRRRRREEEEEEEEEEEEEEEEEEEKKKKKKKKKKKKKKKKKKKKDDDDDDDKK.",
    ".KKMRRRRRREPPPPPPPPPPPPPPPPPPEKKKKKKKKKKKDDDDDDDDTTTTTDDKK.",
    ".KKMERRRRMRRRRRRRRRRRRRRRRRRREMKKDDDDDDDDTTTTTTTTDDDDDDDKK.",
    ".KKKMERREMRRRRRRRRRRRRRRRRRRREMDDTTTTTTTTDDDDDDDDDDKKKKKKK.",
    "..KKKHOOOOOOOOOOOOOOOOOOOOOOOOHTTDDDDDDDDDDKKKKKKKKKKKKKK..",
    "..KKHYYYYYYYYYYYYYYYYYYYYYYYYYYHDDDKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKHHOOOOOOOOOOOOOOOOOOOOOOOOHHKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKKKKKKKKKKKKKKTTTTTKDDKK",
    "...KKKKKKJJJRRRRRRRRRRRRRRRRRJJKKKKKKKKKKKDDDDDDKKKKKKKDDKK",
    "....KKKKKJJJRRRRRRRRRRRRRRRRRRJKKKKDDDDDDDOOOOOOKKKKKKKDDKK",
    "......KKKKJJJJJJJJJJJJJJJJJDDDDDDDDOOOOOOOOOOOOOKKKKKKKDDKK",
    "......KKKKJJJJJJJJJJJJJDDDDDOOOOOOOOOOOOOOODDDDDDDDDDKKKKKK",
    "......KKKKKKKKKKKKKKKKKDOOOOOOOOOOOODDDDDDDDDKKKKKKKKKKKKK.",
    ".......KKKKKKKKKKKKKKKKDOOOOODDDDDDDDDKKKKKKKKKKKKKKKK.....",
    ".......KKKKKKKKKKKKKKKKDDDDDDDKKKKKKKKKKKKKKKK.............",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....................",
    "......................KKKKKKKKK............................"
  ] };

  const canopy = { x: -1, y: -1, rows: [
    "...............KKKKKKKK...............",
    ".........KKKKKKKKKKKKKKKKKKKKK........",
    "......KKKKKKKKDDDDDDDDKKKKKKKKK.......",
    ".....KKKKKDDDDDDBBBBBBBDDDDDDKKK......",
    "....KKKDDBBBBBBBBBBBBBBBBBBDDDDKKK....",
    "...KKKDDBBBBBBBBBBBBBSSSBBBBBBDDKKK...",
    "...KKDDBBBBBBBBSSSSSSBDDDDDDDDDDDDKK..",
    "..KKDDBBBBBSSSSDBBBDDDDDDDDDDDDDDDDKK.",
    ".KKDDBBBBBBDDDDDBBDDDDDDDDDDDDDDDDDKK.",
    "KKDDBBBBBBDDDDDBBBDDDDDDDDDDDDDDDDDDK.",
    "KKDDBBBBDDDDDDDBBDDDDDDDDDDDDDDDDDDDKK",
    "KKDDBBBDDDDDDDBBBDDDDDDDDDDDDDKTDDDDKK",
    "KKDDBBDDDDDDDDBTTTTTTTTTTTTTTKTKTTTTTK",
    "KKDDBDDDDDDDDBBTTTTTTTTTTTTTKTKTTTTTTK",
    "KKDDDDDDDDDDDBBKKKKKKKKKKKKKTKKKKKKKK.",
    "KKDDDDDDDDDDKBBK........KKKTKK........",
    "KKDDDDDDDDKKBBBK.......KKTTKK.........",
    "KKDDDDDDDKKKBBK.......KKTKKK..........",
    "KKKDDDDDDKKBBBK......KKTKKK...........",
    ".KKDDDDDDKKBBK......KKTKK.............",
    ".KKKDDDDDKBBBK.....KKTKK..............",
    "..KKDDDDDKBBK.....KKTKK...............",
    "..KKKDDDDBBBK....KKTKK................",
    "...KKDDDKBBK....KKTKK.................",
    "...KKKDDKBBK..KKKTKK..................",
    "....KKDDKKKK.KKTTKK...................",
    "....KKKDKGGGKKTKKK....................",
    ".....KKDYYYGGTKKK.....................",
    ".....KKHYYYGGHK.......................",
    "......KHYYYGGHK.......................",
    "......KHHGGGHHK.......................",
    ".......KHHHHHK........................",
    "........KHHHK.........................",
    ".........KKK.........................."
  ] };

  const rim = { x: 2, y: 23, rows: [
    "............KKKKKKK............",
    ".........KKKKBBBBBKKKK.........",
    ".......KKKBBBCCCCCBBBKKK.......",
    "......KKBBCCCBBBBBCCCBBKK......",
    ".....KBBCCBBBKKKKKBBBCCBBK.....",
    "....KBBCBBKKK.....KKKBBCBBK....",
    "...KBBCBBK...........KBBCBBK...",
    "..KKBCBBK.............KBBCBKK..",
    "..KBCBBK...............KBBCBK..",
    ".KKBCBK.................KBCBKK.",
    ".KBCBK...................KBCBK.",
    ".KBCBK........GGG........KBCBK.",
    "KKBCBK.......YYYGG.......KBCBKK",
    "KBCBK.......YYSSSGG.......KBCBK",
    "KBCBK......HGCWWAGGH......KBCBK",
    "KBCBK......HGBAAABGH......KBCBK",
    "KBCBK......HHGAAAGHH......KBCBK",
    "KBCBK.......HHGBGHH.......KBCBK",
    "KKBCBK.......HHHHH.......KBCBKK",
    ".KBCBK........HHH........KBCBK.",
    ".KBCBK...................KBCBK.",
    ".KKBCBK.................KBCBKK.",
    "..KBCBBK...............KBBCBK..",
    "..KKBCBBK.............KBBCBKK..",
    "...KBBCBBK...........KBBCBBK...",
    "....KBBCBBKKK.....KKKBBCBBK....",
    ".....KBBCCBBBKKKKKBBBCCBBK.....",
    "......KKBBCCCBBBBBCCCBBKK......",
    ".......KKKBBBCCCCCBBBKKK.......",
    ".........KKKKBBBBBKKKK.........",
    "............KKKKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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
    const t = frame % 60;
    const fold = pulse(t, 11, 27, 43, 56);
    paint(chassis);
    canopy.rows.forEach((row, j) => {
      const y = j + canopy.y;
      for (let i = 0; i < row.length; i++) {
        const x = i + canopy.x;
        const u = x + Math.round(fold * ((9 - x) * .73 - (27 - y) * .27));
        const v = y + Math.round(fold * (27 - y) * .42);
        dot(u, v, row[i]);
      }
    });
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6 + t * Math.PI / 15;
      const x = 17 + Math.round(Math.cos(a) * 13), y = 38 + Math.round(Math.sin(a) * 13);
      stroke(17, 38, x, y, 2, "B");
      stroke(17, 38, x, y, 1, "C");
    }
    paint(rim);
    return canvas;
  };
})();
return rickshaw_16bit;
},
function(){
const starfruit_16bit = (() => {
  // 星形のスターフルーツ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55"
  };

  const fruit = { x: 0, y: -2, rows: [
    "................KKK............................",
    "..............KKVVVKKKKKK......................",
    ".............KVVVUUUUUVVVKKKK..................",
    "....KKK....KKVVUULLLLLLUUUUVVK.................",
    "...KTHHK..KVVUULLLLLLUUUUUVVK..................",
    "...KHTHHKKVUULLLLLUNNUUUVVVK...................",
    "...KHHTHVUULLLLUUNNUUUUVVKK....................",
    "....KHHVUULLUUNNNUUUUUVVK......................",
    ".....KHHVUUUNNUUUUUUVVVK.......................",
    "......KHHVUHHHUUUUVVVKK........................",
    ".......KHTGGOHHHHHKKK..........................",
    ".......KHGGGYYGGOHHHHKK........................",
    "......KHTGGGYYYYYGGOHHHK.......................",
    "....KKHTTGGGGFFYYYYGOOHHK......................",
    "...KHHGTTTGGGFFFFYYYGGOHHKK....................",
    "..KHOGTTTTGGGYFFFFFYYYGOHHHK...................",
    ".KHOYTTTTTGGGGYYFFFFYYYGOOHHK.K................",
    ".KHGYYTTTTTGGGYYYYFFYYYYGGOHHKTK...............",
    ".KHGYYYTTTTGGGGYYYYYYYYYYYGOOHTK...............",
    ".KHGYYYTTTTTGGGGGYYYYYYYYYYGOTYTKK.............",
    ".KHGYYYYTTTTTGGGGGGYYYYYYYYYGTYYHHK............",
    ".KHOYYFFYTTTTTTGGGGGYYYYYYYYTYYYTHHK...........",
    "KHOOYYFFFYTTTTTTGGGGGGYYYYYYTYYYYOHHKK.........",
    "KHONYYYFFFYTTTTTTGGGGGGGYYYTTYYYYTOOHHK........",
    "KHNNNYYYFFFYTTTTTTGGGGGGGYYTYYYYYYGOOHHK.......",
    "KNNNNNYYYFFFYTTTTTTGGGGGGGTTYYYYYYTOOHHK.......",
    "KHNNNNNYYYFFFYTTTTTTTTTTTTTYYYYYYYYTTTTTKKKKKK.",
    "KHHNNNNNYYYFFYYTYYYYYYYYYYYYYYYYYYYYYYYTTTTTTTK",
    ".KHHNNNNNYYYYYYYTYYYYYYYYYYYFFFYYYYYYYYYYYYYTK.",
    "..KHHNNNNNYYYYYYYTYYYYYYYYFFTFFFFYYYYYYYYYYTK..",
    "...KHHONNNNNYYYYYYTYYYYYYFFTTTFFFFYYYYYYYYTK...",
    "....KHHHNNNNNYYYYYTTYYYYFFFTTTFFFFFYYYYYYTK....",
    ".....KKHHNNNNNYYYYYTTYYYFFFTTTFFTFFYYYYTTK.....",
    ".......KHHNNNNNYYYYYTTYYFFFFTFFTTTFYYYTTK......",
    "........KHHNNNNNGYYYYTYYYFFFFFFTTTYYYTTK.......",
    ".........KHHNNNNNGYYYTYYYYFFFFFTTTYYYTHK.......",
    "..........KHHNNNNNGGGTYYYYYYFFFYTYYYYTK........",
    "...........KHHNNNNNNGTYYYYYYYYYYYYYYYYK........",
    "............KHHHNNNNNYYYYYYYYYYYYYYYYYTK.......",
    ".............KKHHNNNNYYYYYYYYTYYYYYYYYTK.......",
    "...............KHHNNTYYYYYYTTTTTYYYYYYTK.......",
    "................KHHNTYYYYTTTOOTTTTYYYYYK.......",
    ".................KKKTYYTTTHHHHHHTTTTYYYK.......",
    "...................KTTTTKKKKKHHHHKTTTTYTK......",
    "...................KTTKK.....KKKK.KKTTTTK......",
    "....................KK..............KKTTK......",
    "......................................KK......."
  ] };

  const slice = { x: 13, y: 14, rows: [
    ".................K................",
    "................KHK...............",
    "...............KHGHK..............",
    "...............KHGHK..............",
    "..............KHGGGHK.............",
    "..............KHGGGHK.............",
    ".............KHGGYGGHK............",
    ".............KHGGYYGHK............",
    "............KHGGYFYGGHK...........",
    ".KKKKKKKKKKKKHGGYFYYGHKKKKK.......",
    "KHHHHHHHHHHHHGGYFFYYGGHHHHHKKKKKK.",
    ".KGGGGGGGGGGGGGYFFYYYGGGGGHHHHHHHK",
    "..KGGGYYYWWWWWWFOFYYYYYYGGGGGGGGK.",
    "...KGGGYYWWWWWWOOOYYYYYYYYYYYGGK..",
    "....KGGGYYFFFFFOOOYYYYYYYYYYGGK...",
    "....KHGGGYYFFFFOOOYYYYYYYYGGHK....",
    ".....KHGGGYYYFFFOYYTYYYYGGGHK.....",
    "......KHGGGYYFTFYYTTTYGGGGHK......",
    ".......KHGGYFTTTYYYTYYGGHHK.......",
    ".......KHGGYFFTYYYYYYYYGHK........",
    ".......KHGGFFYYYYYYYYYYGHK........",
    "......KHGGYFYYYYYYYYYYYGGK........",
    "......KHGGYYYYYYGGYYYYYGGHK.......",
    "......KHGGYYYYGGGGGGYYYYGHK.......",
    "......KHGGYYGGGHHHGGGGYYGHK.......",
    "......KGGGGGGHHHKHHHGGGGGGK.......",
    "......KGGGGHHHKK.KKHHHGGGGK.......",
    ".....KHGGHHHKK.....KKHHHGGHK......",
    ".....KHHHHKK.........KKHHHHK......",
    ".....KHHKK.............KKHHK......",
    "......KK.................KK......."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const k = (t + 28) % 56;
    const roll = pulse(k, 5, 25, 39, 53);
    const bounce = pulse(k, 20, 22, 23, 26);
    paint(fruit);
    tilt(slice, 29, 29, roll * 1.43, Math.round(14 * roll), Math.round(11 * roll - 3 * bounce));
    if (k > 19 && k < 39) {
      shine(24, 27, k < 28 ? 3 : 1);
      disk(23, 33 + Math.round((k - 20) / 4), 1, "W");
    }
    return canvas;
  };
})();
return starfruit_16bit;
},
function(){
const spinningwheel_16bit = (() => {
  // 足踏みの糸車　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce"
  };

  const stand = { x: 5, y: -1, rows: [
    "................................KKKKKKKKKKKK........",
    "...............................KKKKKKKKKKKKKK.......",
    "..............................KKKOOOOOOOOOOKKK......",
    ".............................KKKOYYYYYYYYYYOKKK.....",
    ".............................KKHGGGGGGGGGGGOHKK.....",
    ".............................KKHGGGGGGGGGGGOHKK.....",
    ".............................KKHOGGGGGGGGGOOHKK.....",
    ".............................KKKHOOOOOOOOOOHKKK.....",
    "..............................KKKHHDBBBBDHHKKK......",
    "..............................KKKKDWWWCCCDKKKKKKKKK.",
    ".............................KKKKKDAAAAABDKKKKKKKKKK",
    ".............................KKHHHHHHHHHHHHHHHHHHHKK",
    ".............................KKHHHHHHHHHHHHHHHHHHHKK",
    ".............................KKHHHHHHHHHHHHHHHHHHHKK",
    ".............................KKKKKDAAAAABDKKKKKKKKKK",
    "..............................KKKKDAAAAABDKKKKKKKKK.",
    "................................KKDAAAAABDKK........",
    "................................KKDAAAAABDKK........",
    "...............................KKKDBAAABBDKKK.......",
    "..............................KKKODDBBBBDDOKKK......",
    ".............................KKKOYYDDDDDDYYOKKK.....",
    ".............................KKHGGGGGGGGGGGOHKK.....",
    ".............................KKHOGGGGGGGGGOOHKK.....",
    "............KKKKKKK..........KKKHOOOOOOOOOOHKKK.....",
    "...........KKKKKKKKK..........KKKHHHHHHHHHHKKK......",
    "...........KKHHHHHKK...........KKKHOTTOJHKKKK.......",
    "..........KKKHTTHHKKK...........KKHOTTOJHKKK........",
    "..........KKHHTTHHHKK...........KKHOTTOJHKK.........",
    ".........KKKHTTTTHHKKK..........KKHOTTOJHKK.........",
    ".........KKHHTTTTHHHKK..........KKHOTTOJHKK.........",
    "........KKKHTTTTTTHHKK..........KKHOTTOJHKK.........",
    "........KKHHTTHHTTHHKKK.........KKHOTTOJHKK.........",
    "........KKHHTTHHTTHHHKK.........KKHOTTOJHKK.........",
    ".......KKKHTTTHHTTTHHKK.........KKHOTTOJHKK.........",
    ".......KKHHTTHHHHTTHHKKK........KKHOTTOJHKK.........",
    "......KKKHTTTHHHHTTTHHKK........KKHOTTOJHKK.........",
    "......KKHHTTHHHKHHTTHHKKK.......KKHOTTOJHKK.........",
    "......KKHHTTHHHKHHTTHHHKK.......KKHOTTOJHKK.........",
    ".....KKKHTTTHHKKHHTTTHHKK.......KKHOTTOJHKK.........",
    ".....KKHHTTHHHKKKHHTTHHKKK......KKHOTTOJHKK.........",
    "....KKKHTTTHHKKKKHHTTTHHKK......KKHOTTOJHKK.........",
    "....KKHHTTHHHKKKKKHHTTHHKKKKKKKKKKHOTTOJHKK.........",
    "...KKKHHTTHHHKK.KKHHTTHHHKKKKKKKKKHOTTOJHKKK........",
    "...KKHHTTTHHKKK.KKHHTTTHHJJJJJJJJJJJJJJJJHKKK.......",
    "...KKHHTTHHHKK..KKKHHTTHIIIIIIIIIIIIIIIIIIHKK.......",
    "..KKKHTTTHHKKK...KKHHTTHJOOOOOOOOOOOOOOOJJHKK.......",
    "..KKHHTTHHHKK....KKKHHTHHJJJJJJJJJJJJJJJJHHKK.......",
    ".KKKHHTTHHKKK.....KKHHTTHHHHHHHHHHHHHHHHHHKKK.......",
    ".KKHHTTTHHKK......KKHHTTTHHKKKKKKKHOOOOJHKKK........",
    "KKKHHTTHHHKK......KKKHHTTHHKKKKKKKHJOOJJHKK.........",
    "KKHHTTTHHKKK.......KKHHTTTHHKK..KKKHJJJHKKK.........",
    "KKHHTTHHHKK........KKHHHTTHHKK...KKKHHHKKK..........",
    "KKHHTTHHKKK........KKKHHTTHHKK....KKKKKKK...........",
    "KKHHHHHHKK..........KKHHHHHHKK.....KKKKK............",
    "KKHHHHHKKK..........KKKHHHHHKK......................",
    "KKHHHHHKK............KKHHHHHKK......................",
    "KKKKKKKKK............KKKKKKKKK......................",
    ".KKKKKKK..............KKKKKKK......................."
  ] };

  const wheel = { x: -1, y: 3, rows: [
    "................KKKKKKK................",
    ".............KKKHHHHHHHKKK.............",
    "...........KKHHHJJJJJJJHHHKK...........",
    ".........KKHHJJJTTTTTTTJJJHHKK.........",
    "........KHHJJTTTTTTTTTTTTTJJHHK........",
    ".......KHJJTTTTTTJJJJJTTTTTTJJHK.......",
    "......KHJJTTTTJJJHHHHHJJJTTTTJJHK......",
    ".....KHJTTTTJJHHHKKKKKHHHJJTTTTJHK.....",
    "....KHJTTTJJHHKKK.....KKKHHJJTTTJHK....",
    "...KHJJTTJJHKK...........KKHJJTTJJHK...",
    "...KHJTTJJHK...............KHJJTTJHK...",
    "..KHJTTTJHK.................KHJTTTJHK..",
    "..KHJTTJHK.......KKKKK.......KHJTTJHK..",
    ".KHJTTTJHK.....KKJJJJJK......KHJTTTJHK.",
    ".KHJTTJHK.....KOTTTOOOJK......KHJTTJHK.",
    ".KHJTTJHK....KOTTTTTOOOJK.....KHJTTJHK.",
    "KHJTTTJHK....KTTTTGGGOOJJK....KHJTTTJHK",
    "KHJTTJHK....KOOTTYYYGGOOJK.....KHJTTJHK",
    "KHJTTJHK....KOOOHYYYGGHOJHK....KHJTTJHK",
    "KHJTTJHK....KOOOHYYYGGHOJHK....KHJTTJHK",
    "KHJTTJHK....KHOOHHGGGHHJJHK....KHJTTJHK",
    "KHJTTJHK.....KOOOHHHHHOJHK.....KHJTTJHK",
    "KHJTTTJHK....KHOOOHHHOJHHK....KHJTTTJHK",
    ".KHJTTJHK.....KHHJJJJJHHK.....KHJTTJHK.",
    ".KHJTTJHK......KHHHHHHHK......KHJTTJHK.",
    ".KHJTTTJHK......KKHHHKK......KHJTTTJHK.",
    "..KHJTTJHK........KKK........KHJTTJHK..",
    "..KHJTTTJHK.................KHJTTTJHK..",
    "...KHJTTJJHK...............KHJJTTJHK...",
    "...KHJJTTJJHKK...........KKHJJTTJJHK...",
    "....KHJTTTJJHHKKK.....KKKHHJJTTTJHK....",
    ".....KHJTTTTJJHHHKKKKKHHHJJTTTTJHK.....",
    "......KHJJTTTTJJJHHHHHJJJTTTTJJHK......",
    ".......KHJJTTTTTTJJJJJTTTTTTJJHK.......",
    "........KHHJJTTTTTTTTTTTTTJJHHK........",
    ".........KKHHJJJTTTTTTTJJJHHKK.........",
    "...........KKHHHJJJJJJJHHHKK...........",
    ".............KKKHHHHHHHKKK.............",
    "................KKKKKKK................"
  ] };

  const treadle = { x: 9, y: 43, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KHJJJJJJJJJJJJJJJJJJJJJJJJJJJJHK.",
    "KHTTTTTIIIIIIIIIITTTTTTTTTTTTTTTHK",
    "KHJOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHK",
    "KHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHK",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const skein = { x: 34, y: 6, rows: [
    "...SSSSSSSSSSS...",
    "..SWWWWWWCCCCCS..",
    ".SAAAAAAAAAAAASS.",
    "BAAAAAAAAAAAWWWWB",
    "BAAAAAAAWWWWWWWWB",
    "BAAAWWWWWWWWWAASB",
    "BWWWWWWWWAAAAAWWW",
    "BWWWWAAAAAAWWWWWW",
    "BAAAAAAWWWWWWWWSB",
    "BAAAWWWWWWWWAASSB",
    "BSWWWWWWAASSSSSSB",
    ".BWWWASSSSAAASSB.",
    "..BSSSSSSSSSSSB..",
    "...BBBBBBBBBBB..."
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
    const t = frame % 48;
    const phase = t * Math.PI / 12;
    paint(stand);
    const crankX = 18 + Math.round(Math.cos(phase) * 12);
    const crankY = 22 + Math.round(Math.sin(phase) * 12);
    for (let i = 0; i < 10; i++) {
      const angle = phase + i * Math.PI / 5;
      const x = 18 + Math.round(Math.cos(angle) * 15);
      const y = 22 + Math.round(Math.sin(angle) * 15);
      stroke(18, 22, x, y, 3, "H");
      stroke(18, 22, x, y, 1, "T");
    }
    paint(wheel);
    const pedal = -Math.sin(phase) * .15;
    stroke(crankX, crankY, 15, 46 - Math.round(25 * pedal), 3, "H");
    disk(crankX, crankY, 3, "J");
    disk(crankX, crankY, 1, "G");
    tilt(treadle, 40, 46, pedal);
    const thread = .43 + .57 * pulse(t, 0, 32, 39, 48);
    stretch(skein, 42, 12, thread, 1);
    stroke(22, 6, 42, 8 + t % 8, 1, "F");
    return canvas;
  };
})();
return spinningwheel_16bit;
},
function(){
const breathmeter_16bit = (() => {
  // 水中の息継ぎ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", Q: "#0b5263",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const silver = { x: -2, y: 0, rows: [
    "...........................KKKKK...........................",
    "........................KKKKKKKKKK.........................",
    ".......................KKKKKcccKKKK........................",
    "...................KKKKKKdddddddcKKKKKKK...................",
    "..................KKKKKKKdnWWnndccKKKKKKK..................",
    ".................KKKSSSSddnWWnnddcSSSSSKKK.................",
    ".........KKKKKKKKKKSWWWWddnnnnnddcQCCCCSKKKKKKKKKK.........",
    "........KKKKKKKKKKBAAAAAdddddddddcQAAAASBKKKKKKKKKK........",
    ".......KKKBBBBBBBBBSAAAAQdddddddccQAAASSBBBBBBBBBKKK.......",
    "......KKKBWWWWWWWWWBSSSSSdddddddcQSSSSSBCCCCCCCCCBKKK......",
    ".....KKKBAAAAAAAAAAABBBBBQQQcccQQQBBBBBAAAAAAAAAABBKKK.....",
    "....KKKBAAAAAAAAAAAAAAAAAAQQQQQQQAAAAAAAAAAAAAAAAABBKKK....",
    "...KKKBAAAAQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQAAABBKKK...",
    "..KKKBAAAAQQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQAAABBKKK..",
    ".KKKBAAAAQQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQAAABBKKK.",
    "KKKBAAAAQQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQAAABBKKK",
    "KKDAAAAQQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQAAABDKK",
    "KKDAAAQQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQAABDKK",
    "KKDAAQQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQABDKK",
    "KKDAAQQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQABDKK",
    "KKDAAQQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQABDKK",
    "KKDAAQQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQABDKK",
    "KKDAAQQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQABDKK",
    "KKDAAQQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQABDKK",
    "KKDAAQQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQABDKK",
    "KKDAAQQQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQQABDKK",
    "KKDBAAQQQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQQABBDKK",
    "KKKDBAAQQQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQQABBDKKK",
    ".KKKDBAAQQQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQQABBDKKK.",
    "..KKKDBAAQQQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQQABBDKKK..",
    "...KKKDBAAQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQABBDKKK...",
    "....KKKDBAAQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQABBDKKK....",
    ".....KKKDCCCCCCCCCCCAAAAAAAAAAAAAAAAAAWWWWWWWWAABBDKKK.....",
    "......KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK......",
    ".......KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  const air = { x: 3, y: 12, rows: [
    ".....KKKKKK......",
    "....KcccccbK.....",
    "...KcdddcccbK....",
    "..KcdWdddcccbK...",
    ".KcdWWWdddcccbK..",
    ".KcWWWWWdddccbbK.",
    "KccdWWWddddddcbK.",
    "KcccdWddddddddbQK",
    "KccWWdddddddddbQK",
    "KQcWWddddddddddQK",
    "KQccdddddddddddQK",
    "KQbcdddddddddddQK",
    ".KQbcdddddnnndQK.",
    ".KQQbddddnnnnnQK.",
    "..KQQbddddnnnQK..",
    "...KQQbbdddQQK...",
    "....KQQQQQQQK....",
    ".....KKQQQKK.....",
    ".......KKK......."
  ] };

  const wave = { x: -1, y: 32, rows: [
    "........KKK................KKK................KKK........",
    "......KKQQQKK............KKQQQKK............KKQQQKK......",
    "...KKKQQdnndQKK.......KKKQQdnndQKK.......KKKQQdnnQQKKK...",
    ".KKQQQdnnnndddQKK...KKQQQdnnnndddQKK...KKQQQdnnnnddQQQKK.",
    "KQQQdnnnnncdddddQKKKQQcdnnnnncdddddQKKKQQcdnnnnndddddQQQK",
    "KQdddnnncccccdddddQQcdddnnncccccdddddQQcdddnnnccccdddddQK",
    "KQdddccccccccccdddddddddccccccccccdddddddddcccccccccdddQK",
    "KQcccccccccccccccdddddccccccccccccccdddddccccccccccccccQK",
    "KQccccccccccccccccccccccccccQQQccccccccccccccccccccccccQK",
    "KQccccccQQQcccccccccccccccQQQQQQQccccccccccccQQQcccccccQK",
    "KQccQQQQQQQQQQcccccccccQQQQQKKKQQQQccccccccQQQQQQQQQcccQK",
    "KQQQQQQQKKKQQQQQQQcccQQQQQKK...KKQQQQcccQQQQQKKKKQQQQQQQK",
    "KQQQKKKK...KKKQQQQQQQQQKKK.......KKQQQQQQQQKK....KKKKQQQK",
    ".KKK..........KKKKQQQKK............KKQQQKKK..........KKK.",
    "..................KKK................KKK................."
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
    const t = frame % 60;
    paint(silver);
    const tide = pulse(t, 38, 45, 47, 55);
    for (let i = 0; i < 3; i++) {
      const size = 1 - .82 * pulse(t, 3 + 13 * (2 - i), 13 + 13 * (2 - i), 44, 49);
      stretch(air, 11, 21, size, size, i * 16);
    }
    bend(wave, (j, y) => Math.sin(y * .21 + t * Math.PI / 15), -Math.round(tide * 13));
    if (t > 46 && t < 55) {
      for (const x of [12, 28, 44]) shine(x, 65 - t, 2);
    }
    return canvas;
  };
})();
return breathmeter_16bit;
},
function(){
const webcam_16bit = (() => {
  // カメラをオン　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", N: "#237942",
    L: "#adec55", Q: "#0b5263", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const camera = { x: -2, y: 0, rows: [
    "........................KKKKKKKKK.........................",
    "....................KKKKKKKKKKKKKKKK......................",
    "..................KKKKKKKBBBBBBBKKKKKK....................",
    "........KKKKKKKKKKKKKSSSSSSSSSSSBBBKKKKKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKSSSSSSSKKKKKSSSBBBKKKKKKKKKKKKKK.......",
    "......KKKDDDDDDDDDSSAAAKKKKKKKKKKKSBBBDDDDDDDDDDDKKK......",
    ".....KKKDSSSSSSSSSSAAKKKKKbbbbbKKKKKBBBSSSSSSSSSSDKKK.....",
    "....KKKDBBBBBBBBSSAAKKKbcccccccbbbKKKBBBBBBBBBBBBDDKKK....",
    "...KKKDBBBKKKKKSSAAKKKcdddddcccccbbKKKBBBKKKKKKKBBDDKKK...",
    "..KKKDBBBKKKKKKSSAKKcdddddddddcccccbKKKBBKKKKKKKKBBDDKKK..",
    ".KKKDBBBKKKKKKSSSKKKdddWnnnQQQdccccbbKKKBBKKKKKKKKBBDDKKK.",
    "KKKDBBBKKKKKKKSSSKKcddWWWnnnQQQQQcccbbKKBBDKKKKKKKKBBDDKKK",
    "KKKBBBKKKKKKKKSSKKccdWWWWWnnnKQQQQcccbaKKBBKKKKKKKKKBBDKKK",
    "KKKBBKKKKKKKKKSSKKccddWWWnnnnKKKQQQccbbKKBBKKDDDKKKKKBDKKK",
    "KKKBKKKKKKKKKKSSKKccdQnWnnnnnKKKKQQQcbbKKBBKDDDDDKKKKKDKKK",
    "KKKBKKBBBBBBKDSKKacccQQnnnnnbbbKKKQQcbbaKKBDDDDDDDKKKKDKKK",
    "KKKBKKBBBBBBKDSKKacccQQKnnnbbbbbKKQQcbbaKKBDDDDDDDDKKKDKKK",
    "KKKBKKBBBBBBKDSKKaccQQKKKKbbbbbbbKKQQbbaKKBDDDDDDDDKKKDKKK",
    "KKKBKKKKKKKKKDSKKaccQQKKKbbbbbbbbbKQQbbaKKBDDDDDDDDKKKDKKK",
    "KKKBKKKKKKKKKDBKKabcQQKKKbbbbbbbdbKQQbbaKKBDDDDDDDKKKKDKKK",
    "KKKBKKBBBBBBKKBSKKabcQQKKbbbbbbdddQQbbaKKBBKDDDDDKKKKKDKKK",
    "KKKBKKBBBBBBKKDBKKabcQQKKKbbbbdddddQWWaKKBDKKDDDKKKKKKDKKK",
    "KKKBBKBBBBBBKKDBKKaabQQQKKKbbbbdddQWWWaKKBDKKKKKKKKKKBDKKK",
    "KKKDBBKKKKKKKKDDBKKaabQQQKKKbbbKdQWWWaKKBDDKKKKKKKKKBDDKKK",
    "KKKKDBBKKKKKKKKDBKKKaabQQQQKKKQQQWWWaKKKBDKKKKKKKKKBDDKKKK",
    ".KKKKDBBKKKKKKKKDBKKKaabQQQQQQQQQWWaKKKBDKKKKKKKKKBDDKKKK.",
    "..KKKKDBBKKKKKKKDDBKKKaaaabQQQbaaaaKKKBDDKKKKKKKKBDDKKKK..",
    "...KKKKDBBKKKKKKKDDBKKKaaaaaaaaaaaKKKBDDKKKKKKKKBDDKKKK...",
    "....KKKKDBBBBBBBBBDDBKKKKKaaaaaKKKKKBDDBBBBBBBBBDDKKKK....",
    ".....KKKKDDDDDDDDDDDDDBKKKKKKKKKKKBDDDDDDDDDDDDDDKKKK.....",
    "......KKKKKKKKKKKKKKKDDDDBKKKKKBDDDDKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKDSSSKBBDDDDDDDDDDDBBDKSSBDKKKKKKKKK.......",
    "........KKKKKKKKDSSSKBBBBBDDDDDBBBBBDKSSBDKKKKKKKK........",
    "..............KKDSSSKDBBBBBBBBBBBBBDDKSSBDKK..............",
    "..............KKDSSSSKDBBBBBBBBBBBDDKSSSBDKK..............",
    "..............KKDSSSSSKDDDDDDDDDDDDKSSSSBDKK..............",
    "..............KKDSSSSSSKKKKKKKKKKKKSSSSSBDKK..............",
    "..............KKDBSSSSSSSSSSSSSSSSSSSSSBBDKK..............",
    "..............KKKDBSSSSSSSSSSSSSSSSSSSSBDKKK..............",
    "...............KKKDBSSSSSSSSSSSSSSSSSBBDKKK...............",
    "................KKKDBBBBBBBBBBBBBBBBBBDKKK................",
    ".................KKKDDDDDDDDDDDDDDDDDDKKK.................",
    "..................KKKKKKKKKKKKKKKKKKKKKK..................",
    "...................KKKKKKKKKKKKKKKKKKKK..................."
  ] };

  const cover = { x: 10, y: 1, rows: [
    ".......KKKKKKKKKKKKKKKKKKK.......",
    "......KBBBBBBBBBBBBBBBBBBBK......",
    ".....KBCCCCCCCCCCCAAAAAAAABK.....",
    "....KBSSSSSSSSSSSSSSSSSSSSBBK....",
    "...KBSSSSSSSSSSSSSSSSSSSSSSBBK...",
    "..KBSSSSSSSSSSSSSSSSSSSSSSSSBBK..",
    ".KBSSSSSSSSSSSSSSSSSSSSSSSSSSBBK.",
    "KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK",
    "KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK",
    "KDSSSSSSSSWWWWWWWWWWWWWSSSSSSSBDK",
    "KDSSSSSSSAAAAAAAAAAAAAASSSSSSSBDK",
    "KDSSSSSSAAAAAAAAAAAAAAAASSSSSSBDK",
    "KDSSSSBAAAACSSACSSACSSAAASBSSSBDK",
    "KDSSSSBAAAACSSACSSACSSAAASBSSSBDK",
    "KDSSSSBAAAACSSACSSACSSAAASBSSSBDK",
    "KDSSSSBAAAACSSACSSACSSAAASBSSSBDK",
    "KDSSSSBAAAACSSACSSACSSAAASBSSSBDK",
    "KDSSSSBAAAACSSACSSACSSAAASBSSSBDK",
    "KDSSSSBAAAACSSACSSACSSAAASBSSSBDK",
    "KDSSSSBAAAACSSACSSACSSAAASBSSSBDK",
    "KDSSSSBSAAACSSACSSACSSAASSBSSSBDK",
    "KDSSSSSBSAAAAAAAAAAAAAASSBSSSSBDK",
    "KDSSSSSSBSAAAAAAAAAAAASSBSSSSSBDK",
    "KDSSSSSSSBSSSSSSSSSSSSSBSSSSSSBDK",
    "KDSSSSSSSSBBBBBBBBBBBBBSSSSSSSBDK",
    "KDBSSSSSSSSSSSSSSSSSSSSSSSSSSBBDK",
    ".KDBSSSSSSSSSSSSSSSSSSSSSSSSBBDK.",
    "..KDBSSSSSSSSSSSSSSSSSSSSSSBBDK..",
    "...KDBSSSSSSSSSSSSSSSSSSSSBBDK...",
    "....KDBSSSSSSSSSSSSSSSSSSBBDK....",
    ".....KDBBBBBBBBBBBBBBBBBBBDK.....",
    "......KDDDDDDDDDDDDDDDDDDDK......",
    ".......KKKKKKKKKKKKKKKKKKK......."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const k = (t + 23) % 56;
    const on = pulse(k, 6, 17, 39, 50);
    paint(camera);
    const x = Math.round(29 * on);
    cover.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const u = cover.x + i - x;
        if (u >= 1) dot(u, cover.y + j, row[i]);
      }
    });
    if (on === 1) {
      disk(44, 17, 3, "N");
      disk(44, 16, 2, "L");
      dot(43, 15, "W");
      if (k < 26) shine(22, 12, 3);
    }
    return canvas;
  };
})();
return webcam_16bit;
}
]);
