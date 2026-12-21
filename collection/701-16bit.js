window.pixelBatch("701-16bit",[
function(){
const flutist_16bit = (() => {
  // 森の横笛奏者　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", s: "#f39964",
    t: "#ffdab3"
  };

  const piper = { x: -1, y: 0, rows: [
    "....................KKKKK................",
    ".............KKKKKKKVVVVVKKKK............",
    ".........KKKKVVVVVVVNNUUUVVVVKKKK........",
    "......KKKVVVVNNNNNUULLLLLUUUUVVVVKKK.....",
    ".....KVVVNNNNNULLLLLLLLLLLUUUUUUNVVVK....",
    "....KVVNNNUUULLLLLLLLLLLLLLUUUUUUNNVVK...",
    "...KVVNUUUULLLLLUUUUUUUUUUUUUUUUUUNNVVK..",
    "..KVNNUUULLLLUUUUUUUUUUUUUUUUUUUUUUNNVK..",
    ".KVNNUULLUUUUUUUUUUUUUUUUUUUUUUUUUUUNNVK.",
    "KVVNNUUUUGGGUUUNNNNNNNNNNNNNNNNNNNNNNNNVK",
    "KVVNUUUUYYYGGNNNNNNNNNVVYYYYYYYYYNNNNNVK.",
    "KVNUUUNHYYYGGHYYYYYYYYYYVVVVVVVVNNNNVVVK.",
    ".KNNNNNHYYYGGHVVVVVVVVJHHHHHHHVVVVVVVVK..",
    ".KVVVVVHHGGGHHJJJJJJJJHHtHHHHHHHHHVVVK...",
    ".KVVVVVVHHHHHHJJJJJJHHHttHHHHHttHHHHHK...",
    "KHjjVVVVVHHHHHHHJJHHHtttttHHHtttttHHHK...",
    "KHjjJJVVJJHHHHHHtHHKKKttttHtttttKKttHHK..",
    "KHjjJJJJJJHHHHHtHHKKWWKttttttttKWWKtsK...",
    "KHjjJJJJJJHHHHHtHtKKWWKttttttttKWWKtsK...",
    "KHjjJJOOJtttHHttttKKKKKttttttttKKKKttK...",
    ".KjjJJOOtsttttttttKKKKKttttttttKNNKttK...",
    ".KjjJJOtssstttttttKNNNKtttttttttKKtttK...",
    ".KjjJJJssssstttttttKKKttttttttttttPPPK...",
    ".KjjJJJtssstttttPPPttttttttttttttPPPPPK..",
    ".KjjJJJOtsttttPPPPPPPttttttHHHttttPPPK...",
    ".KjjJJJOOtttssttPPPtttttttHHHHHttttjjK...",
    ".KjjJJJJOOEEEEEttttttttttttHHHttttjjjK...",
    ".KjjjJJJRPPPRRREstttttttttttttttsjjjjK...",
    "..KKjjjRPPPPPRRREstttttttttttttjjjjjjjK..",
    "....KKjPPPPPPPRRECCCCstttttsssjjjjjjjjK..",
    ".....KRRPPPPPRRRCCCCCsssssjjjjjjjjjjKK...",
    ".....KRRRPPPRRCCCCCCCjjjjjjjjjjjjjKK.....",
    ".....KRRRRRRRCCCCCCCCjjjjjjjjjjjEMK......",
    ".....KMRRRRRRCCCCCCCRRFFFRRRRRRREMK......",
    "......KRRRRRRCCCCCCRRRGGGRRRRRRREMK......",
    "......KMRRRRRCCCCMRRRYYYGGRRRRREEMK......",
    ".......KMMEEEEEMMRRRHYYYGGHRRREEMK.......",
    ".......KVMMMMMMMGGGGHYYYGGHGGGGGGVK......",
    ".......KVVVMMMGGGGGGHHGGGHHGGGGGGVK......",
    ".......KVVVNMMMMMMMMMHHHHHMMMMNNVVK......",
    "......KVVVVNNNUUUUUUUUHHHNNNNNNNVVK......",
    "......KVVVVNNNNUUUUUUUUUUNNNNNNNNVVK.....",
    "......KVVVVNNNNUUUUUUUUUUNNNNNNNNVVK.....",
    "......KVVVVVVVVVVVVVVVVVVVVVVVVVVVVK.....",
    ".......KKKKHOOOOOOJHKKKKHOOOOOJHKKK......",
    "..........KHOOOOOOJHK..KHOOOOOJHKKKK.....",
    "..........KHHHHHHHHHHK.KHHHHHHHHHHHHK....",
    ".........KHJTTTTTJJJHHKKHJTTTTTJJJJHHK...",
    "........KDJJTTTTTJJJJHDDJJTTTTTJJJJJHDK..",
    "........KDJJJJJJJJJJJHDDJJJJJJJJJJJJHDK..",
    "........KDHJJJJJJJJJHHDDHJJJJJJJJJJHHDK..",
    ".........KDHHHHHHHHHHDKKDHHHHHHHHHHHDK...",
    "..........KDDDDDDDDDDK..KDDDDDDDDDDDK....",
    "...........KKKKKKKKKK....KKKKKKKKKKK....."
  ] };

  const feather = { x: -7, y: -4, rows: [
    ".KK...............",
    "KBBKKK............",
    "KBCCBBKKK.........",
    ".KCWWCBBBKK.......",
    ".KBCWWWCBBBK......",
    ".KBCCWWWWCBBK.....",
    ".KBCCCWWWWCBK.KK..",
    "..KCCCCWWWCBBKBBK.",
    "..KBCCSCWWWCBBBBK.",
    "..KBCCCSCWWWBBCBK.",
    "...KBCCCSCWWCCCBBK",
    "....KBCCCSCCWCCBBK",
    ".....KBCCCSSCCBBBK",
    ".....KBBCCCCSCBBBK",
    "......KBBBBCCSBBK.",
    ".......KBBBBBBSBK.",
    "........KKKBBBBK..",
    "...........KKKK..."
  ] };

  const pipe = { x: 17, y: 23, rows: [
    "..................................KKKK...",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKBSSBKK.",
    "....KKCWWWWWWWWWWWWWWWWWWWWWWWWWWBCCCCBBK",
    "..KKtttssCCCDDCCCCDDCCCCCDDCCCDDCBAAASBBK",
    ".KtFFFFFtsBBDDBBBBDDBBBtttssBBDDBBSASSBBK",
    "KttFFFFFttsBBBBBBBBBBtFFFFFtsBBBBBBSSBBBK",
    "KttFFFFFttsHKKKKKKKKttFFFFFttsKKKKBBBBKK.",
    "KtttttttttsHK......KttFFFFFttsHK..KKKK...",
    "KHtttttttsHHK......KtttttttttsHK.........",
    ".KHHtttssHHK....KKKRHtttttttsHHK.........",
    "..KHHHHHHHK...KKRRRRRHHtttssHHK..........",
    "...KKHHHKK...KRRRRRRRRHHHHHHHMK..........",
    ".....KKK.....KRRRRRRRMMMHHHMKK...........",
    ".............KRRRRMMMMMMMKKK.............",
    ".............KMMMMMMMMMKK................",
    ".............KMMMMMMKKK..................",
    "..............KKKKKK....................."
  ] };

  const finger = { x: -1, y: -1, rows: [
    "..KK..",
    ".KHHK.",
    "KHFFHK",
    "KHtsHK",
    "KHtsHK",
    "KHssHK",
    "KHHHHK",
    ".KHHK.",
    "..KK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 19, 1, 1);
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
    const a = t * Math.PI / 24;
    const breath = Math.round(Math.sin(a * 2));
    paint(piper);
    tilt(feather, 8, 12, .21 * Math.sin(a * 3));
    paint(pipe, 0, breath);
    for (let i = 0; i < 4; i++) {
      const lifted = Math.sin(a * 4 + i * 2.1) > .16;
      paint(finger, [21, 27, 38, 44][i], 25 + breath - (lifted ? 3 : 0));
    }
    return canvas;
  };
})();
return flutist_16bit;
},
function(){
const peapod_16bit = (() => {
  // さや豆の三兄弟　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", P: "#ff8980",
    H: "#733828", Y: "#fff28a", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", r: "#de4180"
  };

  const shell = { x: 0, y: 6, rows: [
    ".........KKK...........................................",
    ".......KKNNNKK.........................................",
    "......KNNNNNNNK........................................",
    ".....KNNNKKKNNNK.......................................",
    "....KVNNK...KNNK.......................................",
    "....KNNVK....KNNK......................................",
    "...KVNNVK....KNNK......................................",
    "...KUNNVK....KNNK......................................",
    "..KVUUNNK...KNNK.......................................",
    "..KVUUNNNK...KNK.....................................K.",
    ".KVVUUKNNNK...K....................................KKVK",
    ".KVVUUKKKNK......................................KKVVVK",
    ".KVVUUK..K.....................................KKVVNNVK",
    "KVVVUUVK.................KKKKKKKKKKKKKKKKKKKKKKVVNNNNVK",
    "KVVVUUVKKKK......KKKKKKKKVVVVVVVVVVVVVVVVVVVVVVNNNNNVK.",
    ".KVNVVVVVVVKKKKKKVVVVVVVVNNNNNNNNNNNNNNNNNNNNNNNLNNNVK.",
    ".KVVVVVVNNNVVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNLLLNNNVK.",
    ".KVVNVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNLLLNNNNVK.",
    "..KVNVVVNNNNNNNNNNNNNULLLLLLLLLLLNNNNNNNNNNLLLLLNNNVVK.",
    "..KVVNNNNNNNNNUUUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLNNNNVVK.",
    "...KVNNNNNUUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLNNNNVK..",
    "...KVVNNUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLNNNNVVK..",
    "...KVVUUUUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUNNNVVK..",
    "....KVUUUUUUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUNNVVK...",
    "....KUUUUUUUUUULLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUVVK....",
    "....KVUUUUUUUUUUULLLLLLLLLLLLLLLLLLLLLUUUUUUUUUVVK.....",
    ".....KUUUUUUUUUUUUULLLLLLLLLLLLLLLUUUUUUUUUUUUUKK......",
    ".....KVVUUUUUUUUUUUUULLLLLLLLLUUUUUUUUUUUUUUUVK........",
    "......KVVVUUUUUUUUUUUUULLLUUUUUUUUUUUUUUUUUVVK.........",
    ".......KKVVVNNUUUUUUUUUUUUUUUUUUUUUUUUUVVVVKK..........",
    ".........KKVVVNNNNNNNUUUUUUUUUUUNVVVVVVKKKK............",
    "...........KKVVVVVVVVNNNNNNNNVVVVVVKKKK................",
    ".............KKVVVVVVVVVVVVVVVVKKKK....................",
    "...............KKKKKKKKKKKKKKKK........................"
  ] };

  const eldest = { x: 1, y: 14, rows: [
    "........KKKKK........",
    "......KKNNNNNKK......",
    "....KKUULLLLLNNK.....",
    "...KUUYYYLLLLLLNK....",
    "..KUUYYYYYLLLLLLNK...",
    "..KUYYYYYYYLLLLLLNK..",
    ".KULLYYYYYLLLLLLLLVK.",
    ".KULLLYYYKKLLLLLKLNK.",
    ".KLLLLLLKWWKLLLWWKLK.",
    "KVLLLLLLKWWKLLLWWKLVK",
    "KVLLLLLLKKKKLLLKNKLVK",
    "KVULLLLLKNNKLLLLKLNVK",
    "KVULLLPPPKKLLLLLLLNVK",
    "KVNULPPPPPLLLVLLLNNVK",
    ".KVUULPPPLLLVVVLNNVK.",
    ".KVNUULLLLLLLVLNNNVK.",
    ".KVVNNUULLLLLNNNNVVK.",
    "..KVVNNNNNNNNNNNVVK..",
    "...KVVNNNNNNNNNVVK...",
    "....KVVVNNNNNVVVK....",
    ".....KVVVVVVVVVK.....",
    "......KKKVVVKKK......",
    ".........KKK........."
  ] };

  const middle = { x: 16, y: 5, rows: [
    "..............K........",
    ".............KVKK......",
    "......KK...KKVVVVK.....",
    ".....KVVKKKVVVVVK......",
    ".....KVVVVVVVVVK.......",
    ".....KVVVVVVVVK........",
    "......KKVVVVVNKK.......",
    ".....KKUULVVLLNNKK.....",
    "....KULYYYLLLLLLNNK....",
    "...KUYYYYYYYLLLLLLNK...",
    "..KUYYYYYYYYYLLLLLLVK..",
    "..KLLYYYYYYYLLLLLLLNK..",
    ".KULLLLYYYLLLLLLLLLLVK.",
    ".KULLLLLLKKKLLLLLKKLNK.",
    ".KLLLLLLKKWWKLLLKWWKLK.",
    "KVLLLLLLKKWWKLLLKWWKLVK",
    "KVLLLLLLKKKKKLLLKKKKLVK",
    "KVLLLLLLKKKKKLLLKHHKLVK",
    "KVLLLLLLKHHHKLLLLKKLLVK",
    "KVNLLLPPPKKKLLLLLLLLNVK",
    ".KVLLPPPPPLLLLMMLLLLVK.",
    ".KVNLLPPPLLLLMMMMLLNVK.",
    ".KVVLLLLLLLLLMrMMLLVVK.",
    "..KVNLLLLLLLLrrrLLNVK..",
    "..KVVNNLLLLLLLrLNNVVK..",
    "...KVVVNNLLLLLNNVVVK...",
    "....KVVVVNNNNNVVVVK....",
    ".....KKVVVVVVVVVKK.....",
    ".......KKVVVVVKK.......",
    ".........KKKKK........."
  ] };

  const tiny = { x: 34, y: 13, rows: [
    ".......KKKKK.......",
    ".....KKUUUNNKK.....",
    "...KKUUULLLUNNK....",
    "..KUULYYYLLLLLNK...",
    "..KULYYYYYLLLLLNK..",
    ".KULLLYYYLLLLLLLK..",
    ".KULLLLLLLLLLLLLNK.",
    ".KULLLLLLLLLLLLLNK.",
    "KULLLLVVLLVLLVVLLVK",
    "KVLLLLVVVVLLLVVVVVK",
    "KVLLLLLVVVLLLLVVVVK",
    "KVULLLPPPVLLHLLLNVK",
    "KVNLLPPPPPLHHHLLNVK",
    ".KVLLLPPPLLLHLLLVK.",
    ".KVNLLLLLLLLLLLNVK.",
    "..KVNLLLLLLLLLNVK..",
    "..KVVNNNLLLNNNVVK..",
    "...KVVVNNNNNVVVK...",
    "....KVVVVVVVVVK....",
    ".....KKKVVVKKK.....",
    "........KKK........"
  ] };

  const lip = { x: 0, y: 16, rows: [
    ".....................................................K.",
    "....................................................KVK",
    "...................................................KVVK",
    ".K.................................................KVVK",
    "KVK...............................................KVNVK",
    "KVVKK............................................KVNNK.",
    ".KNVVK...........................................KVNNK.",
    ".KNNNVK.........................................KVNNVK.",
    ".KVNNNVK.......................................KVNNNVK.",
    ".KVNLNNVK.....................................KVNNUNVK.",
    "..KNNLLNNKK.................................KKKVNUUNVK.",
    "..KVNLLLLNVK............................KKKKVVVUUUNVVK.",
    "..KVNNLLLLLVKKKK...................KKKKKVVVVLLLUUUNVVK.",
    "..KVNNULLLLLLVVVKKKKKKKK.......KKKKVVVVVLLLLLLUUUNNVK..",
    "...KVNNLLLLLLLLLLLVVVVVVKKKKKKKVVVVVLLLLLLLLUUUUUNNVK..",
    "...KVNNULLLLLLYYYYYLLLLLLLVVVVVVLLLLLLLLLLUUUUUUNNVVK..",
    "...KVNNNUULLLLYYYYYYYYYLLLLLLLLLLLLLLLLLUUUUUUUUNNVVK..",
    "...KVVNNUUUULLLLLLYYYYYLLLLLLLLLLLLLLLUUUUUUUUUNNVVK...",
    "....KVNNNUUUUULLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUNNNVVK....",
    "....KVVNNUUUUUUULLLLLLUUUUUUUUUUUUUUUUUUUUUNNNVVKK.....",
    "....KVVVNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNVVK.......",
    ".....KVVVNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNVVK........",
    "......KKVVVNNNNNUUUUUUUUUUUUUUUUUUUUUNNNNNVVVK.........",
    "........KVVVNNNNNNUUUUUUUUUUNNNNNNNNNNNNNVVKK..........",
    ".........KKVVVVNNNNNNNNNNNNNNNNNNNNNNNVVVVK............",
    "...........KKVVVVVVNNNNNNNNNNNNNNVVVVVVKKK.............",
    ".............KKKKVVVVVVNNNNNVVVVVVKKKKK................",
    ".................KKKKKKVVVVVVKKKKK.....................",
    ".......................KKKKKK.........................."
  ] };

  const closedPod = { x: 0, y: 14, rows: [
    "....................................................KK.",
    ".................................................KKKVVK",
    "..............................................KKKVVVNVK",
    ".KKK.....................KKKKKK............KKKVVVVNNVK.",
    "KVVVKKKK........KKKKKKKKKVVVVVVKKKK....KKKKVVVVNNNNNVK.",
    ".KNNVVVVKKKKKKKKVVVVVVVVNNNNNNVVVVVKKKKVVVVNNNNNUUNVK..",
    "..KNNNNNVVVVVVVNNNNNNNNNNUUUUNNNNNNVVVVNNNNNUUUUUNNVK..",
    "...KNUUUNNNNNNNNNNNNNNUUUULLLLUUUUNNNNNUUUUUUUUUNNVVK..",
    "....KVUULLLUUUNNNNUUUUUULLLLLLLLLLLUUUUUUUUUUUUNNNVK...",
    ".....KVNUULLLLLLYYYYYYYLLLLLLLLLLUUUUUUUUUUUUUUNNVVK...",
    "......KVNUUULLLLYYYYYYYLLLLLLUUUUUUUUUUUUUUUUUNNNVK....",
    ".......KVNUUUULLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUNNNVVK....",
    "........KVVNUUUULLLLLUUUUUUUUUUUUUUUUUUUUUUUNNNVVK.....",
    ".........KVVNNUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNVVKK......",
    "..........KVVVNNNUUUUUUUUUUUUUUUUUUUUNNNNNNVVVK........",
    "...........KKVVVNNNNNUUUUUUUUUUUNNNNNNNNNVVVKK.........",
    ".............KKVVVNNNNNNUUUUNNNNNNNNNNVVVVKK...........",
    "...............KKVVVVNNNNNNNNNNNNVVVVVVKKK.............",
    ".................KKKVVVNNNNVVVVVVKKKKKK................",
    "....................KKVVVVVKKKKKK......................",
    "......................KKKKK............................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 14, 1, 1);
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
    const t = frame % 64;
    const k = (t + 20) % 64;
    const open = pulse(k, 6, 14, 49, 58);
    paint(shell);
    if (open > 0) {
      const peas = [eldest, middle, tiny];
      for (let i = 0; i < 3; i++) {
        const age = k - 12 - 10 * i;
        const hop = Math.sin(Math.PI * Math.max(0, Math.min(1, age / 13)));
        const y = Math.round((1 - open) * 10 - hop * (i === 1 ? 10 : 12));
        const seat = [11, 27, 43][i];
        stretch(peas[i], seat, 25, .65 + open * .35, open, 0, y);
      }
    }
    stretch(lip, 26, 42, 1, 1.22 - .22 * open);
    if (open < 1) {
      const cap = 1 - open;
      stretch(closedPod, 27, 29, 1, cap);
    }
    return canvas;
  };
})();
return peapod_16bit;
},
function(){
const mandrill_16bit = (() => {
  // 森のマンドリル　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    M: "#7e1933", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff", k: "#4a4641", y: "#837452",
    w: "#bc936a"
  };

  const ape = { x: -1, y: 0, rows: [
    "..........................K.....................",
    ".........................KDK....................",
    "........................KDDDK.....KK............",
    "...............KK......KDDkDDK..KKDDK...........",
    "..............KDDKKKK..KDkkkDDKKDDDDDK..........",
    "..............KDDDDDDKKDDkkkDDDDDDDkDDK.........",
    "..............KDkkDDDDDDkkkkDDDDDkkkkDDK........",
    ".......KKKK..KDDkkkkkkDDkDDDDHHHHHDDkkDDKKKKKK..",
    "......KDDDDKKKDDkkkkkkkDDDHHHHHHHHHHHDkkDDDDDDK.",
    "......KDDDDDDDDDkkkkkkDDDHHHHHHHHHHHHHBBBBDDDDK.",
    ".......KDkkkkDDDkkkkDBBBBBBBBBHHHHHBBBBBBBDDDDK.",
    ".......KDkkkkkkkykkkDBBBBBBBBBHHHHHBBBBHHkDDDDK.",
    ".......KDDkkkkkyyykDDDHHHKKKHHHHHHHHHKKKHDDDDK..",
    ".......KDDkkkkkyyyDDDHHHKKWWKHHHHHHHKKWWKHDDDK..",
    "........KDkkkkyyyyDDDHHHKKWWKHMMMMMMKKWWKHDDDK..",
    "....KKKKKDkkkkkkyyDDHHHHKKKKKHMRRRRMKKKKKHHDDK..",
    "...KDDDDDyyyyyyykDDDHHHHKHHHKHMRPPRMMHHHbbbDDK..",
    "....KDkkyyyyyyyyyDDDHHHbbbbbHMMRPPRRMKcdddcbbK..",
    "....KDDkyyyykkkyyDDDHcdddcccbMMRPPRRMMdddddcbaK.",
    "....KDDyyyykkkkkyDDDcdddddcccMMRPPRRMMdnnddccbK.",
    "....KDDyyykkkkkkkDDDddnnnddccMMRPPRRRMdnnddcbbK.",
    "....KDDyyykkkkkkkyDccbbnndcccMRRPPRRRMMdddbbcbaK",
    ".....KDDyykkkkkkkkDcccdbbbccMMRRPPRRRMMcbbcccbaK",
    ".....KDDyyykkkkkykDcccccccbbMMRRPPRRRMMMcccccbaK",
    ".....KDDDyyykkkykDJacbbcccccMMRKPPRRKRMMccccbaK.",
    ".....KDDkDDkkkkkDDkJcccbbbccMMKKKRRKKKMMcccbbaK.",
    ".....KDDkkDDDDDDDkkJacccccbbbMRKRRRRKMMabbbaaaK.",
    ".....KDDkkkDDDDkkkkJJaabbbbbaMMMMRRRMMMaaaaaaK..",
    "..KKK.KkkkkkDDDkkkkkJGaaaaaaaDMMMMMMMMGGaaaJK...",
    ".KDDDKKkkkkkkDDDkkkkJJGGaaaDDDMMMMMMMMGGGGGJK...",
    ".KDDDDDkkkkkkkkDDDkkJJGGYYYGDDDDMMMMMMGGGGJK....",
    "..KDDDDyyyyyyyyyDDDkJJGGGYYYGGGMMMMMMMMGGJJK....",
    "..KDkyyyyyyyyyyyyDDDkJJGGGYYGGGGMMMMMMGGJJJK....",
    "..KDyyyyyyyyyyyyyyDDDJJGGGYYYGGGGGGGGJJJJJJK....",
    "..KyyyyyyyyyyyyyyyyyDDJJGGGYYGGGGGGGGJJKKKK.....",
    "..KyyyyyyyyyyyyyyyyykkJJGGGYYYJGGGGGJJK.........",
    ".KyyyyyyyyyyyyyyyyyyykkJJGGGYYJJGGGGJJDK........",
    ".KyyyyyyyyyyyyyyyyyyykkkJGJJJJJJJJGGJDDK........",
    "KDyyyyyyyyyyyyyyyyyyykkDJJJJJkkJJJJGJDDK........",
    "KDyyyyyyyyyyyyyyyyyyykkDkJJkkkkkkJJJDDDK........",
    "KDyyyyyyyyyyyyyyyyyyykkDkkkkkkkkkkDJDDK.........",
    "KDkyyyyyyyyyyyyyyyyykkkDkkkkkkkkkkDDDDK.........",
    "KDkyyyyyyyyyyyykkkkkkkkDkkkkkkkHHHHHHHKK........",
    ".KDkyyyyyyykyyyyyyyyyyykkkkkkkkkkkkkkkHHK.......",
    ".KDkkyyyyyyyyyyyyyyyyyyyykkkkkkkkkkkkkkkHK......",
    "..KDkkkyyyyyyyyyyyyyyyyyyykkkkkkkkkkkkkkHHK.....",
    "..KDDkkkDyyyyyyyDyyyyDyyyykkkkkkkkkkkkkkkHDK....",
    "...KDDDkDyyyyyyyDyyyyDyyyyDkkkkkkkkkkkkkHHDK....",
    "....KKDDDDyyyyyyyDyyyyDyykDkkkkkkkkkkkkkHDDK....",
    "......KDDDDkyyyyyDyyyyDkkkDDDkkkkkkkkkHHDDK.....",
    ".......KKKDDDDDkkDkkkkDDDDDKDDDHHHHHHHDDDK......",
    "..........KKDDDDDDDDDDDDDKK.KDDDDDDDDDDDK.......",
    "............KKKKDDDDDKKKK....KKKDDDDDKKK........",
    "................KKKKK...........KKKKK..........."
  ] };

  const cheeks = { x: 14, y: 15, rows: [
    ".......aaaaa.............aaaaa.....",
    ".....aabbbbbaa.........aabbbbba....",
    "....acccccccbba.......acdddcccba...",
    "...acdddddcccbba.....acdddddcccba..",
    "..acdnnnnddcccbba....addnnnddccbba.",
    ".acddnnnndddcccbba..accdnnndccccba.",
    ".accdddddddccccbba..acccdddcccbbbaa",
    "acccbbbdddccccccbaa.accccccbbbbbbaa",
    "aaccbbbbbccccccbbaa.aacccbbbbbbbbaa",
    "aaccccbbbbbbcccbbaa..acccbbbcccbaa.",
    ".aacccccbbbbbbbbaa...aacccccccbaaa.",
    ".aaacccccccbbbbaaa....aaabbbbbaaa..",
    "..aaacccccccbbaaa......aaaaaaaaa...",
    "...aaaabbbbbaaaa........aaaaaaa....",
    "....aaaaaaaaaaa...........aaa......",
    ".....aaaaaaaaa.....................",
    ".......aaaaa......................."
  ] };

  const fruit = { x: 30, y: 29, rows: [
    "............KKKKK...",
    "...........KNNNNNK..",
    "..........KLLLLLUUK.",
    ".......KKKVUUUUUUUVK",
    ".....KKOOOHUUUUUUUK.",
    "....KGGGGGHHOVVVKK..",
    "...KGYYYYHHHGOOK....",
    "..KGYFFFFHHGGGOOK...",
    ".KGYYFFFFYYYGGGOOK..",
    ".KGGYYYYYYYGGGGOOK..",
    "KGGGGYYYYYGGGGGGOHK.",
    "KHGGGGGGGGGGGGGOOHK.",
    "KHGGGGGGGGGGGGGOOHK.",
    ".KHGGGGGGGGGGGOOHK..",
    ".KHHGGGGGGGGGOOHHK..",
    "..KHHGGGGGGGOOHHK...",
    "...KHHHOOOOOHHHK....",
    "....KHHHHHHHHHK.....",
    ".....KKHHHHHKK......",
    ".......KKKKK........"
  ] };

  const hands = { x: 24, y: 36, rows: [
    ".....................KKKKK....",
    "...................KKyyykkK...",
    "....KKKKKK........KywwwwwykK..",
    "..KKyyyyykKK.....KyywwDwwyykK.",
    ".KywwwwwyyykK....KyywwDwwyykDK",
    "KywwwwwwwyDykK...KyyyyyDyyykDK",
    "KyywwwwwyyDykDK..KDyyyyDyykDDK",
    "KyyyyyyyyyDykDK...KDDyyDkkDDK.",
    "KDyyyyyyyyDkDDK....KDDDDDDDK..",
    ".KDDyyyyykDDDK......KKDDDKK...",
    "..KDDDDDDDDDK.........KKK.....",
    "...KKKDDDKKK..................",
    "......KKK....................."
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
    const lift = pulse(t, 6, 20, 26, 38);
    const full = pulse(t, 20, 24, 42, 51);
    const x = -Math.round(4 * lift);
    const y = -Math.round(7 * lift);
    paint(ape);
    if (full > .35) {
      paint(cheeks, 0, Math.round(Math.sin(t * Math.PI / 4)));
      span(30, 31, 8, "H");
    }
    stroke(14, 34, 30 + x, 43 + y, 11, "D");
    stroke(14, 33, 30 + x, 42 + y, 8, "k");
    stroke(15, 32, 30 + x, 41 + y, 3, "y");
    const bite = pulse(t, 19, 23, 51, 62);
    stretch(fruit, 39, 43, 1 - bite * .23, 1 - bite * .39, x, y);
    paint(hands, x, y);
    return canvas;
  };
})();
return mandrill_16bit;
},
function(){
const sunfan_16bit = (() => {
  // 日輪の軍配　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    H: "#733828", J: "#aa5128", G: "#ffbf2f", Y: "#fff28a"
  };

  const fan = { x: 2, y: -1, rows: [
    "...................................KK............",
    ".................................KKHHKK..........",
    "..................KKKKKK.......KKHHGHHHKK........",
    "................KKHHHHHHKKKKKKKHHGGGGGHHHKK......",
    "...............KHHHGGGGGHHHHHHHGGGGGGGGGHHHK.....",
    ".............KKHHGGYYYYYYYGGGGGGGGGDGGGGGGHHK....",
    "............KHHHGYYYYYYYGGGGGGGGGDDDDDGGGGGHHK...",
    "..........KKHHGYYYYYDDDDDGGGGGGDDDDKDDDGGGGGHHK..",
    ".........KHHHYYYYYDDDDDDDDDDDDDDDDKKKDDDDGGGGHK..",
    "........KHHGYYYYDDDDDDKKKKKDDDDDKKKKKKKDDDGGGHHK.",
    "........KHGYYYDDDDKKKKKKKKKKKKKKKKKKKKKKDDGGGGHHK",
    ".......KHGGYYDDDKKBBKKKKRRRRREKKKKKKKKKKKDDGGGGHK",
    ".......KHGYYDDDKKBBBKKRRRRRRRRREKKKKKKKKDDDGGGGHK",
    "......KHGYYYDDKBBBBKKRRPPPPPRRRREEKKKKKKDDDDGGGHK",
    "......KHGYYDDKBBBBKKRRPPWPPPPRRRREMKKKKDDDDDGGHK.",
    ".....KHGYYYDKBBBKKKRRPPWWWPPPPRRRREKKKKDDDDGGGHK.",
    "......KHGYDKKBBKKKKRRPWWWWWPPPRRRREEKKDDDDGGGGHK.",
    "......KHGGYDKKKKKKKRRPPWWWPPPPRRRREEKKDDDGGGGHHK.",
    ".......KHGGDDKKKKKMRRRPPWPPPPRRRRREEMDDDGGGGHHK..",
    ".......KHGGGDKKKKKMRRRRPPPPPRRRRRREEMDDGGGGHHK...",
    "........KHGGDDKKKKMRRRRRRRRRRRRRRREEMDDGGGHKK....",
    "........KHGGGDDKKKMRRRRRRRRRRRRRRREEMDDGGGHK.....",
    ".........KHGGDDDKKMERRRRRRRRRRRRREEEMDDGGGHK.....",
    ".........KHGGGDDDKKMERRRRRRRRRRREEEMKDDGGGHK.....",
    ".........KHGGGGDDDKMMERRRRRRRRREEEMMKDDGGGHK.....",
    ".........KGGGGGGGGDKMEEERRRRREEEEEMKKDDGGGHK.....",
    "........KHGGGGYYYGGDMMMEEEEEEEEEMMMKKDDGGGHK.....",
    "........KHGGGYYEEEGGKMMMMEEEEEMMMMKKKDDGGGHK.....",
    "........KHHGHGPPPRGGHKKMMMMMMMMMKKKKKDDGGGHK.....",
    ".........KHHHGMRRRMGHDKKKMMMMMKKKKKKKDDGGGHK.....",
    "..........KHHHGRRRGHHDDKKKKKKKKKKKBBDDGGGGHK.....",
    "...........KHHHGMGHHGDDDKKKKKKKKBBBBDGGGGHK......",
    "...........KYHHHHHHGGGDDDKKKKKBBBBBDDGGGHK.......",
    "...........KYYYHHHDHGGGGDDDDKBBBBDDDGGGHK........",
    "..........KDJYYYJDDDHGGGGDDDDBBDDDDGGGHHK........",
    ".........KDBBJYYYJDHHHGGGGDDDDDDDDGGGHHK.........",
    "........KDBBBDJYYYJHKKHGGGGGDDDGGGGGHHK..........",
    "......KKDBBBDDDJYYYJK.KHHGGGGGGGGGGHHK...........",
    ".....KGGJBBDDDDDJYYJK..KKHGGGGGGGHHHK............",
    ".....KGGGJDDDDDHHJJJK....KHHGGHHHHKK.............",
    "....KDJGGGJDDDHHKKKK......KKHHKKKK...............",
    "...KGGGJGGGJDHHK............KK...................",
    "..KYYYGGJGGGJHK..................................",
    ".KYYYYYGGJGGGJK..................................",
    "KHGYYYGGGHJGGJK..................................",
    "KHGGGGGGGHHJJJK..................................",
    "KHHGGGGGHHKKKK...................................",
    ".KHHGGGHHK.......................................",
    "..KHHHHHK........................................",
    "...KHHHK.........................................",
    "....KKK.........................................."
  ] };

  const cord = { x: 2, y: 43, rows: [
    "....KKK...................",
    "...KMMMK..................",
    "..KMMMMMK.................",
    ".KRRMKMMMK................",
    ".KRRK.KMMK................",
    "KMRRK..KMMKK..............",
    "KMRRK..KMRRRK.KK..........",
    "KMRRK..KPPPRRKMMKKK.......",
    ".KRRK.KMPPPRRMMRRMMKKKK...",
    ".KMMMKMMPPPMMRRRRRRRRMMKK.",
    "..KMMMMMMRMRRRPPPPPRRRRMMK",
    "...KMMMKMMMMRRRRRRRRRRMMK.",
    "....KKK.KMMMMRRRRRRRMMKK..",
    ".........KKKKMRRRRRRRMKK..",
    ".............KMMMMRRRRRMK.",
    "..............KKKKKMMMMMMK",
    "...................KKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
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
    const t = frame % 56;
    const strike = pulse(t, 9, 17, 21, 37);
    const prep = pulse(t, 3, 8, 10, 14);
    const angle = .69 * strike - .14 * prep;
    const swing = pulse(t, 17, 24, 26, 41);
    tilt(fan, 7, 44, angle);
    tilt(cord, 7, 44, -.64 * swing + .18 * Math.sin(t * Math.PI / 14));
    if (t > 36 && t < 45) shine(26, 15, 3);
    return canvas;
  };
})();
return sunfan_16bit;
},
function(){
const eggtoast_16bit = (() => {
  // 卵のせトースト　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", C: "#daeaff", W: "#fffefd",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", o: "#ff6b22"
  };

  const bread = { x: -1, y: 0, rows: [
    ".......................................KKK............",
    "..................KKKK...............KKHHHKK..........",
    "............KKKKKKHHHHKKK.........KKKHHOOJHHKKK.......",
    "........KKKKHHHHHHOOOOHHHKKKK...KKHHOOOOOOOJHHHKK.....",
    ".......KHHHHOOOOOOOOOOOOOHHHHKKKHHOOOOOOOOOOOJHHHK....",
    "......KHJOOOOOOOOOOOOOOOOOOOJHHOOOOOOOOOTTOOOOOJHHK...",
    ".....KHJOOOOOOOTTTTTTOOOOOOOOOOOOOOOTTTTTTTOOOOOJHK...",
    "....KHJOOOOTTTTTTIIIITTTTTTOOOOOTTTTTTTIITTTOOOOOHHK..",
    "...KHJOOOOTTTIIIIIIIIIIIITTTTTTTTTTTIIIIIITTTTOOOJHK..",
    "..KHJOOOTTIIIIIIIIIIIIIIIIIIITTTIIIIIIIIIIITTTTOOOJHK.",
    ".KHJOOOTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTOOJHK.",
    ".KHOOOTTTIIIITIIIIIIIIWWWWWIIIIIIIIIIIIIIIIIITTTOOOJHK",
    ".KHOOOTTIIIITTTIIIWWWWWWWWWWWWWIIIIIIIIIIIIIIITTOOOJHK",
    ".KHOOOTTIIITTTTTWWWWWWWWWWWWWWWWWIIIIIIIIIIIIITTTOOJHK",
    "KHJOOTTIIIIITTTWWWWWWWWWWWWWWWWWWWCCUUIITIIIITTTTOJJHK",
    "KHJOOTTTIIIIITWWWWWWWWWWWWWWWWWWWWWUUUITTTIIITTTTOJHK.",
    "KHJOOOTTTIIIIWWWWWWWWWWWWWWWWWWWWWUUUCTTTTTITTTTOOJHK.",
    ".KHJOOOTTTIIWWWWNNWWWWWWWWWWWWWWWUUUWCCTTTITTTTOOJJHK.",
    "..KHJOOOTTTIWWWWNNNNWWWWWWWWWWWWWUUWWCCCTIITTTOOOJHHK.",
    "..KHJJOOOTTWWWWWWNNNNWWWWWWWWWWWWWWWWWCCCITTOOOOJHHK..",
    "...KHJOOOOTWWWWWWWWNNWWWWWWWWWWWWWWWWWCCCCTOOOOJHHK...",
    "....KHJOOOWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCTOOJJHHK....",
    "....KHJJOOWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCTOOJJHK.....",
    "....KHJJOOWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCOOJJHK.....",
    "....KHJJOOWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCOOJJHK.....",
    "....KHJJOTWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCTOJJHK.....",
    "....KHJJOTCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWTOJJHK.....",
    "....KHJJOTCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWTOJJHK.....",
    "....KHJJOTAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWTOJJHK.....",
    "....KHJJOAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWOJJHK.....",
    "....KHJJOAWWWWWWVVVWWWWWWWWWWWWWWWWWWWLLLWWWOJJHK.....",
    "....KHJJOAWWWWVVVVVWWWWWWWWWWWWWWWWWWWLLLWWWAJJHK.....",
    "....KHJJOTAWWWVVVWWWWWWWWWWWWWWWWWWWWWWWWWWAAJJHK.....",
    "....KHJJOTAWWWWWWWWWWWWWWWWWWWWWWWWWNNNWWWWAAJJHK.....",
    ".....KHJOOAAWWWWWWWWWWWWWWWWWWWWWWWWNNNWWWWAOJJHK.....",
    ".....KHJOOTAAWWWWWWWCCUUWWWWWWWWWWWWWWWWWWAAOJJHK.....",
    ".....KHJOOTTAAAWWWCCUUUUCCCCWWWWWWWWWWWWWAATOJJHK.....",
    ".....KHJOOTTTTTAAAAUUUUCCCCCCCCCCAAWWWAAAATOOJJHK.....",
    ".....KHJOOTTTTTTTTAUUAAACCCCCAAAAAAAAAAAATTOOJJHK.....",
    ".....KHJOOTTTIITTTTTAAAAAAAAAAAAATAAAAATTTTOOJJHK.....",
    ".....KHJOOTTTIIIIIOOTTTTAAAAATTTTIITTTTIITTOOJJHK.....",
    ".....KHJOOTTTIIIIOOOOOITTTTTTTIIIIIIIIIIITTOOJJHK.....",
    ".....KHJOOTTTIIIIIOOOIIIIIIIIIIIIIIIIIIIITTOOJJHK.....",
    ".....KHJOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJJHK.....",
    ".....KHJOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOJJHK.....",
    ".....KHJJOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOJJHK.....",
    ".....KHJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJHK.....",
    ".....KHHJJJIIIIIIIIIIIIIIIOOOOOTTTTTTTTTTTJJJJJHK.....",
    "......KHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHK.....",
    ".......KHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHK......",
    "........KHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHK.......",
    ".........KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  const yolk = { x: 14, y: 13, rows: [
    "..........OOOOO..........",
    ".......OOOOOOOOOOO.......",
    ".....OOGGGGGGGGGOOOO.....",
    "....OGGGYYYGGGGGGGOOO....",
    "...OGYYWWWYYYYGGGGGOOO...",
    "..OGGYWWWWWYYYGGGGGGOOO..",
    "..OGYWWWWWWWYYYGGGGGOOO..",
    ".OGGGYWWWWWYYYGGGGGGGOOO.",
    ".OGGGYYWWWYYYYGGGGGGGOOO.",
    "OJGGIIGGYYYGGGGGGGGGGOOJO",
    "OJGGIIGGGGGGGGGGGGGGGoOJO",
    "OJGGGGGGGGGGGGGGGGGGooOJO",
    "OJOGGGGGGGGGGGGGGGGGoooJO",
    "OJOGGGGGGGGGGGGGGGGooooJO",
    ".OJOGGGGGGGGGGGGGGoooooO.",
    ".OJOOGGGGGGGGGGGGoooooJO.",
    "..OJOOOooGGGGGooooooooO..",
    "..OJJOOOoooooooooooooJO..",
    "...OJJJOOOoooooooooJJO...",
    "....OOJJJJOOoooooJJOO....",
    "......OJJJJJJJJJJJO......",
    ".......OOOJJJJJOOO.......",
    "..........OOOOO.........."
  ] };

  const trail = { x: 24, y: 28, rows: [
    "......JJJJ.",
    "..JJJJOOOOJ",
    ".JOGGGGGGOJ",
    ".JOGGYYGGOJ",
    ".JOGGYYGGOJ",
    ".JOGGYYGOOJ",
    ".JOOGYYGOOJ",
    "..JOYYYGOOJ",
    "..JOYYGGOJ.",
    "..JOYYGOOJ.",
    "..JOYYGOJ..",
    "..JOYYOJ...",
    "..JGGGOJ...",
    ".JOGGGOJ...",
    ".JGGGGOJ...",
    "JOGGGGGOJ..",
    "JOGGGGGOJ..",
    ".JOGGGGOJ..",
    ".JOGGOOOJ..",
    "..JOOOOJ...",
    "..JOOJJ....",
    "...JJ......"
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
    const t = frame % 60;
    const bounce = pulse(t, 2, 8, 12, 24) * Math.sin(t * Math.PI / 6);
    const drip = pulse(t, 20, 38, 42, 55);
    paint(bread);
    if (drip > 0) {
      stretch(trail, 29, 30, 1, drip);
      const y = 30 + Math.round(17 * drip);
      disk(28, y, 3, "J");
      disk(28, y, 2, "G");
      dot(27, y - 1, "Y");
    }
    stretch(yolk, 26, 33, 1 - .08 * bounce, 1 + .09 * bounce, 0, -Math.round(3 * Math.max(0, bounce)));
    return canvas;
  };
})();
return eggtoast_16bit;
},
function(){
const tuktuk_16bit = (() => {
  // 南国の三輪タクシー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", z: "#9cffe7", d: "#64ceff", n: "#bcf4ff"
  };

  const cab = { x: -1, y: 0, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKKKK....................",
    "......KKQQQQQQQQQQQQQQQQQQQQQQQQKKKK................",
    "....KKQQZZZZZZZZXXXXXXXXXZZZZZZZQQQQKK..............",
    "..KKQQZXXXXXXzzzzXXXXXXXXXXZZZZZZZZQQQK.............",
    ".KQQZZXXXzzzzzzzzXXXXXXXXXXXXZZZZZZZZQQK............",
    ".KQQZZzzzzzzzzXXXXXXXXXXXXXXXXZZZZZZGGGK............",
    ".KQZZXzzzzXXXXXXXXXXXXXZZZZZZZZZZZZYYYGGK...........",
    ".KQZXXXXXXXZZZZZZZZZZZZZZZZZZZZZZZHYYYGGHK..........",
    "KQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZHYYYGGHK..........",
    "KQZYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYHHGGGHHK..........",
    "KQQYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYHHHHHK...........",
    ".KQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQHHHK............",
    "..KKIDDKKKKKKKKKKKKKKKKKCDDKKKQQQQQdnnnQK...........",
    "...KDIDDKKKK...........KCDDK..KKQQQddnnQQK..........",
    "...KDIDDKEEEK..........KCDDK...KQQQQdnnnQK..........",
    "....KIDDEPPPEK.........KCDDK....KQQQddnnQQK.........",
    "....KIDMRPPREMK........KCDDK.....KQQQdnnnQK.........",
    "....KIDMRPPREMK........KCDDK....KKKKQdKKKQQK........",
    "....KIDMRPPREMK.......KDCDDK....KKKKKKKKKdQKK.......",
    "....KIDMRPPREMK.......KCDDDK.....KKKKKKKKKHHHK......",
    "....KIDMRPPREMK.......KCDDK.......KKKHHHHHOYYYK.....",
    "....KIDMRRRREMKKKKKKKKKCDDK......KHHHHOOOOFFFYYK....",
    "....KIDMRRRREEEEEEEEEEECDDK......KHOOOOGGFFFFFYYK...",
    "....KDIMERREPPPPPPPPPPPEDDK......KHOGGGGHYFFFYYYHK..",
    ".KKKKDIDMEMRRRRRRRRRRRREMDK.....KKKOOGGGHYYYYYYYHK..",
    "KHHHHHHHHHHHHHHHHHHHHHHEMDK....KKKKHOGGGHHYYYYYHHK..",
    "KHGGGGGGGGGGGGGGGGGGGOHEMDK....KKKKHOOGGGHHYYYHHK...",
    "KHGGYYYYYYYYYYYYYYGGGOHHDDK....KKKKHOOGGGBBBBHHOHK..",
    "KHOGYYYYYYYYYYYYYYGGGGOHDDK.....KKKHOOOGGBCCBBOOHK..",
    "KHMEMGGGGGGGGGGGGGGGGGOHHDK.......KHOOOGGBCCCBOHK...",
    "KMPPPMGGGGGGGGGGGGGGGGGOHDK........KOOOOGBBCCBBK....",
    "KMMEMMGGGGGGGGGGGGGGGGGOHHKKKKKKKKKKHOOOGOBCCCBK....",
    ".KMMMGGGGGGGGGGGGGGGGGGOOHHHHHHHHHHHHOOOOOBBCCBBK...",
    ".KHOGGGGGGGGGGGGGGGGGGGGOOOOOOOOOOOOOOOOOOHBCCCBK...",
    ".KHOGGGGGGGGGGGGGGGGGGGGOOOOOOOOOOOOOOOOOHKBBCCCBK..",
    ".KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK.KBBCCBK..",
    ".KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK..KBBCCCBK.",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK....KBBCCBK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....KBBCCCBK",
    ".............................................KBBCCBK",
    ".............................................KBBBBBK",
    "..............................................KBBBBK",
    "...............................................KKKK."
  ] };

  const hub = { x: 2, y: 28, rows: [
    "......KKKKKK.......",
    "....KKBBBBBDKK.....",
    "...KBBBBBBBBBDK....",
    "..KBBBBBBBBBBBDK...",
    ".KBBBBBBSSSBBBBDK..",
    ".KBBBAAAAAAASBBDDK.",
    ".KBBBACWWCCASSBDDK.",
    "KBBBAACWZZZAASBBDK.",
    "KKBBAACCXXXAASBDDKK",
    "KKBBAAAQXXXQASBDDKK",
    "KKBBBAAAXXXASSBDDKK",
    ".KDBBAAAAQAASBDDDK.",
    ".KKDBBBBSSSBBBDDKK.",
    ".KKKDDBBBBBBBDDKKK.",
    "..KKKDDDBBBDDDKKK..",
    "...KKKKDDDDDKKKK...",
    "....KKKKKKKKKKK....",
    ".....KKKKKKKKK.....",
    "........KKK........"
  ] };

  const front = { x: 36, y: 26, rows: [
    ".......KKKKKKK.......",
    ".....KKJJJJJJJK......",
    "...KKJJJJGGGGJJK.....",
    "..KJJGGGGYYYGGJJKK...",
    ".KJJGGGYYYYYGGGJJJK..",
    ".KJJGYYYYYGGGGGGGJJK.",
    ".KJGGYYYGGGGGGGGGGJJK",
    "KJGGGGGGGGGGGGGGGGGJK",
    "KJJJJJJJJJJJJJJJJJJJK",
    "KJJJJJJJJJJJJJJJJJJJK",
    ".KKKKKKKKKKKKKKKKKKK."
  ] };

  const tassel = { x: -2, y: 9, rows: [
    "....KK....",
    "...KHHK...",
    "...KHHK...",
    "...KHHK...",
    "...KEEEK..",
    "..KPPPRK..",
    "..KMRRRMK.",
    "...KRRRK..",
    "...KMRMK..",
    "...KRRMK..",
    "..KMRRRMK.",
    ".KMRRRRMK.",
    ".KMRRRRMMK",
    "KMMMMMMMMK",
    ".KKKKKKKK."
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
    const phase = t * Math.PI / 8;
    const bump = Math.round(Math.sin(phase) * 1.3);
    paint(cab, 0, bump);
    tilt(tassel, 3, 10, .24 + .45 * Math.sin(phase - 1.35), 0, bump);
    for (const x of [11, 46]) {
      paint(hub, x - 11);
      for (let j = 0; j < 3; j++) {
        const a = phase * 2 + j * Math.PI * 2 / 3;
        disk(x + Math.round(4 * Math.cos(a)), 37 + Math.round(4 * Math.sin(a)), 1, "B");
      }
    }
    paint(front, 0, bump);
    return canvas;
  };
})();
return tuktuk_16bit;
},
function(){
const pussywillow_16bit = (() => {
  // 春のネコヤナギ　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e"
  };

  const sprig = { x: -1, y: -4, rows: [
    ".........................................KKKK......",
    ".......................................KKCCCAKK....",
    "......................................KCWWWCCCAK...",
    "..................KKKK...............KCWWWWWCCCAK..",
    "................KKAAASKK.............KWWWWWWWCCAK..",
    "...............KAAAAAAASK...........KCWWWWWWWCCCAK.",
    "..............KACCCCCAAASK..........KCWWWWWWWCCCAK.",
    ".............KACCCCCCCAAASK.........KCCWWWWWCCCCASK",
    ".............KACCWWWCCAAASBK........KCCCWWWCCCCCASK",
    ".............KACWWWWCCAAASSK........KCCCCCCCCCCCASK",
    "............KAACWWCCCCAAAASK........KSCCCCCCCCCAASK",
    "............KAAWWWCCCCAAAASBK.......KSCCCCCCCCCAASK",
    "............KAAWWCCCCAAAAASBK.......KOSCCCCCCCAASK.",
    "............KBAAAAAAAAAAASSBK......KHOSAACCCAAAASK.",
    "............KBAAAAAAAAAAASSBJKK....KHOOSAAAAAAASK..",
    "............KBAAAAAAAAAAASSBOJJK..KHHOOSSSAAASSSK..",
    ".............KBAAAAAAAAASSBOOOJHK.KHJHOOSSSSSSSK...",
    ".............KBSAAAAASSSSSBOOOOJKKHHJHHJJJSSSKK....",
    "........KKK..KBBSSAAASSSSBBOOOOJKHHJTJHHHHHKK......",
    ".....KKKSSSKK.KBBSSSSSSSBBOOOOOJHHJTJJJHHHK........",
    "....KAAAAAAASK.KBBBSSSBBBOOOOOOJHJTJJJJHKK.........",
    "...KAAAAAAAAASK.KBBBBBBBOOOOOOOJHTJJJJHK...........",
    "...KACCCCCAAASSK.KKBBBKOOOOOOOJHTJJJJHK............",
    "..KACCWWWCCAAASK...KKKKHOOOOOJJHJJJJHK.............",
    "..KACCWWWCCAAASSK.....KHHHJJJHHHHJJHKKKKKK.........",
    "..KACWWWWCCAAASSK......KHHHHHHHOHHHHHHHHHHKKKKKKKK.",
    ".KAACWWCCCCAAAASK.......KHHHHJHHHTTTTTTTTTTTTTHHHHK",
    ".KAAWWWCCCCAAAASBK.....KHHJTTJJHHHHHHHHHHHHHHHHHHHK",
    ".KAAWWCCCCAAAAASBK.....KHJTTTJJHKKKKKKKKHHHHHHHHHHK",
    ".KBAAAAAAAAAAASSBK....KHJJTTJJHK........KKKKKKKKKK.",
    ".KBAAAAAAAACCCSSBK...KHHJTTTJHK....................",
    ".KBAAAAAAAACCCSSBK..KHHJTTTJHK.....................",
    "..KSAAAAAAACCCSSK...KHJJTTJHK......................",
    "..KBAAAAAAAAASSBK..KHHJTTTJHK......................",
    "..KBSAAAAAAASSSBHKKHHJTTTJHKKKKK...................",
    "...KBSSSSSSSSSBJHKHHHJTTJJHJJJJJKKKKKKKKK..........",
    "...KBBSSSSSSSBBJHKHHJTTTJOOOOOOOJJAAAAAAAKKK.......",
    "....KBBBSSSBBBJHHHHJTTTJOOOOOOOWWWWWWWCCCCAAKK.....",
    ".....KBBBBBBBJJHJHHJTTHOOOOOOAWWWWWWWWWCCCCAAAK....",
    "......KHBBBJJHHHJHJTTTHOOOOOOWWWWWWWWWWWWCCCAAK....",
    ".......KHHHHHHHJJJHTTJHOOOOOCCWWWWWWWWWWWCCCCAAK...",
    "........KKHHHKHHJJHJJJJHOOOSCCCWWWWWWWCCCCCCCAASK..",
    "..........KKKHHHJJJHJJHKHOOSCCCCCCCCCCCCCCCCCAASK..",
    "...........KHHHHHJJHJJHKHHHSSCCCCCCCCCCCCCCCAASSK..",
    "..........KHHHJHHJJHJHK.KHHHSACCCCCCCCCCCCCAAASK...",
    ".........KHHJJTTHHHHHK...KKKHSSCCCCCCCCCCCAASSK....",
    ".......KKHHJJTTTHHHHK.......KKSSSSAAAAAAASSSSK.....",
    "......KHHHJJTTTJJJHK..........KSSSSSSSSSSSSSK......",
    ".....KHHHJTTTTJJHHK............KKKKSSSSSKKKK.......",
    "....KHHHJTTTTJJHKK.................KKKKK...........",
    "...KHHHJTTTJJJHK...................................",
    "..KHHJJTTTJJJHK....................................",
    ".KHHJJTTTJJJHK.....................................",
    "KHHJJTTTJJJHK......................................",
    ".KJJTTTJJJHK.......................................",
    "..KJTTJJHHK........................................",
    "..KHJJJHKK.........................................",
    "...KHJHK...........................................",
    "....KHK............................................",
    ".....K............................................."
  ] };

  const bud = { x: 32, y: 14, rows: [
    "........KKKKKKK........",
    ".....KKKSSSSSSSKKK.....",
    "....KSAAAAAAAAASSSK....",
    "...KACCCCCCCAAAWWWSK...",
    "..KACCWWWWCCCAWWWWWSK..",
    ".KACCCWWWWCCCWWWWWWWSK.",
    ".KAACCCCCCCCWWWWWWWWWK.",
    "KBAAACCCCCCCWWWWWWWWWBK",
    "KBAAAAAAAAAAWWWWWCWWWBK",
    "KBAAAAAAAAAAAWWWCCCWSBK",
    ".KBAAAAAAAAAAAWCCCCCBK.",
    ".KBBAAAAAAAAAAAWCCCBBK.",
    "..KBBSAAAAAAAAASSCBBK..",
    "...KBBBBSSSSSSSBBBBK...",
    "....KKBBBBBBBBBBBKK....",
    "......KKKBBBBBKKK......",
    ".........KKKKK........."
  ] };

  const scale = { x: 32, y: 15, rows: [
    "...........KKKK.......",
    ".......KKKKHHHHKK.....",
    "......KHHHHHJJJJHKK...",
    ".....KHHJOOIOOOOOJHKK.",
    "....KHHJOOIOOOOOJJJJHK",
    "...KHHOOIIOOOOOJJJJHHK",
    "..KHHOOIOOOOOOJJJJJHK.",
    ".KHHOOOOOOOOOJJJJJHHK.",
    "KHHJJJJJJJJJJJJJJHHK..",
    ".KHHJJJJJJJJJJJJJHHK..",
    "..KHHJJJJJJJJJJJHHK...",
    "...KHHHJJJJJJJHHKK....",
    "....KKHHJJHHHKKK......",
    "......KHHKKKK.........",
    ".......KK............."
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
    const t = frame % 68;
    const opening = pulse(t, 8, 28, 51, 65);
    paint(sprig);
    stretch(bud, 34, 22, .65 + .35 * opening, .58 + .42 * opening);
    if (t < 29) {
      const drop = Math.max(0, t - 9);
      tilt(scale, 43, 22, .16 * drop, Math.round(4 * Math.sin(drop * .22)), Math.round(.075 * drop ** 2));
    } else if (t > 56) stretch(scale, 34, 22, 1 - opening, 1);
    if (opening > .7) for (let i = 0; i < 8; i++) {
      const a = -1.8 + i * .48;
      const x = 43 + Math.round(Math.cos(a) * 10);
      const y = 22 + Math.round(Math.sin(a) * 7);
      disk(x, y, 1, "G");
      dot(x, y - 1, "Y");
    }
    return canvas;
  };
})();
return pussywillow_16bit;
},
function(){
const cafemill_16bit = (() => {
  // 手回しコーヒーミル　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    t: "#ffdab3"
  };

  const mill = { x: 1, y: 8, rows: [
    "...................KKKKKKKKKKK...................",
    "..................KHOOOOOOOOOHK..................",
    ".................KHYYYYYYYYYYYHK.................",
    "................KKHGGGGGGGGGGOHK.................",
    "..............KKGGHOGGGGGGGGOOHOKK...............",
    "............KKYYYYHHOOOOOOOOOHHGOOKK.............",
    "..........KKYYYYYYYHHHHHHHHHHHGGOOOOKK...........",
    ".........KYYYYYWWWYYYYYYYYYYYYYGGOOOOOK..........",
    "........KYYYYWWWWWWWYYYYYYYYYYYYGOOOOOOK.........",
    "........KYYYWWWWWWWWWYYYYYYYYYYYGOOOOOOOK........",
    ".......KYYYYYWWWWWWWYYYYYYYYYYYYYOOOOOOOK........",
    ".......KYYYtttYWWWYYYYYYYYYYYYYYYGOOOOOOOK.......",
    "......KHYYYtttYYYYYYYYYYYYYYYYYYYGOOOOOOOHK......",
    "...KKKKGGYYtttYYYYYYYYYYYYYYYYYYGGOOOOOOOOKKKK...",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    ".KHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIHK.",
    "KjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjK",
    "KjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjK",
    "KjJJJOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOJJHjK",
    "KjHJYYYGJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJYYYGJHHjK",
    ".KjHHGGGHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHGGGHHjK.",
    "..KjjGGGjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjGGGjjK..",
    "...KHOHTOHOOGGGGGGGGGGGGGGGGGGGGGGGOOOOHJJHJHK...",
    "...KHOTTOjHOOOGGGGGGGGGGGGGGGGGGGOOOOOHOJJJJHK...",
    "...KHOTTOjjHHOOOGGGGGGGGGGGGGGGOOOOOHHjOJJJJHK...",
    "...KHOTTOjjjHHHOOOOOGGGGGGGOOOOOOOHHHjjOJJJJHK...",
    "...KHOTTOjjjDDHHHOOOOOOOOOOOOOOOHHHDDjjOJJJJHK...",
    "...KHOTTOjjjDDDDDHHHHOOOOOOOHHHHDDDDDjjOJJJJHK...",
    "...KHOTTOjjjDDDDDDDDDHHHHHHHDDDDDDDDDjjOJJJJHK...",
    "...KHOTTOjjjDDDDDDDDDDDDDDDDDDDDDDDDDjjOJJJJHK...",
    "...KHOTTOjjjDDDDDDDDDDDDDDDDDDDDDDDDDjjOJJJJHK...",
    "...KHOTTOjjjDDDDDDDDDDDDDDDDDDDDDDDDDjjOJJJJHK...",
    "...KHOTTOjjjDDDDDDDDDDDDDDDDDDDDDDDDDjjOJJJJHK...",
    "...KHOTTOjjjDDDDDDDDDDDDDDDDDDDDDDDDDjjOJJJJHK...",
    "...KHOTTOjjjDDDDDDDDDDDDDDDDDDDDDDDDDjjOJJJJHK...",
    "...KHOTTOjjjDDDDDDDDDDDDDDDDDDDDDDDDDjjOJJJJHK...",
    "...KHOOOOjjjDDDDDDDDDDDDDDDDDDDDDDDDDjjOJJJJHK...",
    "...KHOOOOjjjDDDDDDDDDDDDDDDDDDDDDDDDDjjOJJJJHK...",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    "..KHOOIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOOOOOHK..",
    ".KjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjK.",
    ".KjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjK.",
    "..KjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjK..",
    "...KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const drawer = { x: 10, y: 31, rows: [
    ".jHHHHHHHHHHHHHHHHHHHHHHHHHHHj.",
    "jHJJOOOOOOOOOOOOOOOOOOOOOOOJHHj",
    "jJJIIIHHHHHHjjjjjjjHHHHHHIIIJHj",
    "jJJTTHHHjjOHHHHHHHJHjjjHHHTOJHj",
    "jJJTHHjHHOOOHHHHHJJJHHHHjHHOJHj",
    "jJJTHjHHHHOHJJJHHHJHHOHHHjHOJHj",
    "jJJTjjjHHHHJJJJJHHHHOOOHjjjOJHj",
    "jJJTHjjjjjjHJJJHHHHHjOjjjjHOJHj",
    "jJJOTHjjjjjjjjjjjjjjjjjjjHOOJHj",
    "jJJJOOHHjjjjjjjjjjjjjjjHHOOJJHj",
    "jHJJJJJJJJJJjjjjjjjJJJJJJJJJHHj",
    "jjHHHHHHHHHHHHHHHHHHHHHHHHHHHjj",
    ".jjjjjjjjjjjjjjjjjjjjjjjjjjjjj."
  ] };

  const front = { x: 9, y: 32, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    ".KHOOOOOOOOOOOOOOOOOOOOOOOOOOOHK.",
    "KjJJHJJJJJJJJJJGGGJJJJJJJJJJHJHjK",
    "KjJHTTTTTTTTTTYYYGGTTTTTTTTTTHHjK",
    "KjJHOOOOOOOOOYFFYYGGOOOOOOOOJHHjK",
    "KjJHOOOOOOOOHGYYYGGGHOOOOOOOJHHjK",
    "KjJHOOOOOOOOHGGGGGGGHOOOOOOOJHHjK",
    "KjJHOOOOOOOOHHGGGGGHHOOOOOOOJHHjK",
    "KjJHJOHHHHHHHHHGGGHHHHHHHHHJJHHjK",
    "KjJHHJHHHHHHHHHHHHHHHHHHHHHJHHHjK",
    "KjJJHHHHHHHHHHHHHHHHHHHHHHHHHJHjK",
    "KjHJJJJJJJJJJJJJJJJJJJJJJJJJJHHjK",
    ".KjHHHHHHHHHHHHHHHHHHHHHHHHHHHjK.",
    "..KjjjjjjjjjjjjjjjjjjjjjjjjjjjK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const crank = { x: -7, y: -6, rows: [
    ".....KKKKK.....",
    "...KKJJJJJKK...",
    "..KOOOOOOOJJK..",
    ".KOIIIIIOOOJJK.",
    "KOIIIIIIIOOOJK.",
    "KOOIIIIIOOOOJHK",
    "KOOOOOOOOOOOJHK",
    "KHOOOOOOOOOJJHK",
    ".KHOOOOOOOJJHK.",
    ".KHHHJJJJJHHHK.",
    "..KHHHHHHHHHK..",
    "...KKKHHHKKK...",
    "......KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 15, 1, 1);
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
    const wind = Math.min(1, t / 42);
    const angle = Math.PI * (4 * wind - .16);
    const x = 25 + Math.round(20 * Math.cos(angle));
    const y = 10 + Math.round(5 * Math.sin(angle));
    const pull = pulse(t, 38, 49, 60, 69);
    paint(mill);
    if (pull > 0) stretch(drawer, 25, 31, 1, pull);
    paint(front, 0, Math.round(9 * pull));
    stroke(25, 11, x, y, 5, "H");
    stroke(25, 10, x, y - 1, 3, "G");
    stroke(25, 9, x, y - 2, 1, "Y");
    stroke(x, y, x, y - 6, 4, "D");
    stroke(x, y, x, y - 6, 2, "O");
    paint(crank, x, y - 6);
    return canvas;
  };
})();
return cafemill_16bit;
},
function(){
const turnbalance_16bit = (() => {
  // 行動順の天秤　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", Q: "#0b5263", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const balance = { x: 9, y: 1, rows: [
    "................KKKKK................",
    "..............KKOOOOOKK..............",
    ".............KOGGGGGOOOK.............",
    "............KGYYYYYGGGOOK............",
    "...........KGYYYYdddGGGOHK...........",
    "...........KGYYYnnnddGGOOK...........",
    "..........KGGYYnWWnnddGGOK...........",
    "..........KGGGQdnnndddQGOHK..........",
    "..........KGGGQdddddddQGOHK..........",
    "..........KHGGQQdddddQQOOHK..........",
    "...........KGGGQQdddQQGOHK...........",
    "...........KHGGGQQQQQGOOHK...........",
    "...........KHHOGGQQQOOOHHK...........",
    "............KHHHOOOOOHHHK............",
    ".............KHHHHHHHHHK.............",
    "..............KHYHHHOHK..............",
    "..............KHYYGGOHK..............",
    "..............KHYYGGOHK..............",
    "..............KHYYGGOHK..............",
    "..............KHYYGGOHK..............",
    "..............KHYYGGOHK..............",
    "..............KHYYGGOHK..............",
    "..............KHYYGGOHK..............",
    "..............KHYYGGOHK..............",
    "..............KHYYGGOHK..............",
    "..............KHYYGGOHK..............",
    "..............KHYYGGOHK..............",
    "..............KHYYGGOHK..............",
    "..............KHYYGGOHK..............",
    "..............KHYYGGOHK..............",
    "..............KHYYGGOHK..............",
    "..............KHYYGGOHK..............",
    "..............KHYYGGOHK..............",
    "..............KHYYGGOHK..............",
    "..............KHYYGGOHK..............",
    "..............KHYYGGOHK..............",
    "..............KHYYGGOHK..............",
    "..............KHYYGGOHK..............",
    "...........KKKKHYYGGOHKKKK...........",
    "..........KHHHHHHHHHHHHHHHK..........",
    ".........KHHGGGGGGGGGGGGGHHK.........",
    "........KHHGGGGGGGGGGGGGGGHHK........",
    ".......KHHGGGGGGGGGGGGGGGGGHHK.......",
    "......KHGGGGGGGGGGGGGGGGGGGGGHK......",
    "...KKKHGGGGGGGGGGGGGGGGGGGGGGGHKKK...",
    "..KJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJK..",
    ".KJYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYJK.",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGJHK",
    "KHJGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGJJHK",
    ".KHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHK.",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const hanger = { x: -1, y: 7, rows: [
    "..........KKK...........",
    ".........KGGGK..........",
    "........KYYYGGK.........",
    ".......KHYYYGGHK........",
    ".......KHYYYGGHK........",
    ".......KHHGGGHHK........",
    "........KHHHHHK.........",
    ".........KHHHYK.........",
    "........KYHHHHYK........",
    "........KYHKKHYK........",
    ".......KYHHKKHHYK.......",
    ".......KYHK..KHYK.......",
    ".......KYHK..KHYK.......",
    "......KYHHK..KHHYK......",
    "......KYHK....KHYK......",
    ".....KYHHK....KHHYK.....",
    ".....KYHK......KHYK.....",
    "....KYHHK......KHHYK....",
    "....KYHK........KHYK....",
    "...KYHHK........KHHYK...",
    "...KYHK..........KHYK...",
    "...KYHK..........KHYK...",
    "..KYHHK..........KHHYK..",
    "..KYHK............KHYK..",
    ".KYHHK............KHHYK.",
    ".KYHKKKKKKKKKKKKKKKKHYK.",
    "KYHOOOOOOOOOOOOOOOOOOHYK",
    "KYOYYYYYYYYYYYYYYYYYYOYK",
    "KHOGGGGGGGGGGGGGGGGGOOHK",
    ".KHOOOOOOOOOOOOOOOOOOHK.",
    ".KHHGGGGGGGGGGGGGGGGHHK.",
    "..KHHGGGGGGGGGGGGGGHHK..",
    "...KHHGGGGGGGGGGGGHHK...",
    "....KHHGGGGGGGGGGHHK....",
    ".....KHHGGGGGGGGHHK.....",
    "......KHHHHHHHHHHK......",
    ".......KKKKKKKKKK......."
  ] };

  const bladeToken = { x: -1, y: 15, rows: [
    ".........KKKKK.........",
    "......KKKEEEEEKKK......",
    ".....KRRRRRRRRREEK.....",
    "....KRRRRRRRRRRREEK....",
    "...KRPPPPPPPRRRRREEK...",
    "..KRPPPPPPPPPRRRRWWEK..",
    ".KRRPPPPPPPPPRRRWWWEK..",
    ".KRPPPPPPPPPPPRWWWKEEK.",
    ".KRRPPPPPPPPPRWWWKKEEK.",
    "KMRRPPPPPPPPPWWWKKREEMK",
    "KMRRRYYHPPPPKWWKKRREEMK",
    "KMRRRYYYHRRRWWWKRRREEMK",
    "KMRRRHYYYHRWWWKRRRREEMK",
    "KMERRRHYYYHWWKKRRREEEMK",
    ".KMERRRHYYYHKKRRREEEMK.",
    ".KMEEOOOHYYYHRRREEEEMK.",
    "..KMYYYGKHYYYHREEEEMK..",
    "..KMHGGGHKHYYHEEEEMMK..",
    "...KMGGGEEEHHHEEEMMK...",
    "....KMHMMEEEEEMMMMK....",
    ".....KKMMMMMMMMMKK.....",
    ".......KKMMMMMKK.......",
    ".........KKKKK........."
  ] };

  const guardToken = { x: -1, y: 15, rows: [
    ".........KKKKK.........",
    "......KKKbbbbbKKK......",
    ".....KcccccccccbbK.....",
    "....KcccccccccccbbK....",
    "...KcdddddDDDccccbbK...",
    "..KcddnnDDWWWDDcccbbK..",
    ".KccddDWWWWAAWWWDccbK..",
    ".KcdDWWWWWWAAAAWWWDbbK.",
    ".KccDWWWWWWAAAAAAWDbbK.",
    "KaccdDWWWWWAAAAAADcbbaK",
    "KacccDWWWWWAAAAAWDcbbaK",
    "KacccDWWWWWAAAAAWDcbbaK",
    "KacccDWWWWWAAAAWWDcbbaK",
    "KabcccDWWWWAAAAWDcbbbaK",
    ".KabccDWWWWAAAWWDbbbaK.",
    ".KabbcDDWWWAAWWDbbbbaK.",
    "..KabbcDDWWAWWDbbbbaK..",
    "..KaabbbDDDWDDbbbbaaK..",
    "...KaabbbbDDDbbbbaaK...",
    "....KaaaabbDbbaaaaK....",
    ".....KKaaaaaaaaaKK.....",
    ".......KKaaaaaKK.......",
    ".........KKKKK........."
  ] };

  const pointer = { x: 4, y: -1, rows: [
    ".KKKKKKKKKKK.",
    "KSWWWWWWWWWSK",
    ".KSWWWWWWWSK.",
    "..KSWWWWWSK..",
    "...KSWWWSSK..",
    "...KSSWSSK...",
    "....KSSSK....",
    ".....KSK.....",
    "......K......"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const offset = Math.round(6 * Math.sin((t + 14) * Math.PI / 32));
    const u = 11 + offset, v = 11 - offset;
    stroke(10, u, 44, v, 6, "H");
    stroke(10, u, 44, v, 4, "G");
    stroke(10, u - 1, 44, v - 1, 1, "Y");
    paint(balance);
    paint(hanger, 0, offset);
    paint(hanger, 34, -offset);
    paint(bladeToken, 0, offset);
    paint(guardToken, 34, -offset);
    const active = offset > 0 ? 0 : 34;
    const drop = Math.round(2 * Math.sin(t * Math.PI / 8));
    paint(pointer, active, Math.abs(offset) - 3 + drop);
    return canvas;
  };
})();
return turnbalance_16bit;
},
function(){
const browserhistory_16bit = (() => {
  // 閉じたタブを復元　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff"
  };

  const windowBack = { x: -2, y: 2, rows: [
    ".......KKKKKKKKKKKKKKKKKKK..............................",
    "......KKKKKKKKKKKKKKKKKKKKK.............................",
    ".....KKKSSSSSSSSSSSSSSSSSKKK............................",
    "....KKKSWWWWWWWWCCCCCCCCCSKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "...KKKSAAAAAAAAAAAAAAAAAASSKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKBAAAAAAAAAAAAAAAAAAAASBbbbbbbbbbbbbbbbbbbbbbbKKK...",
    "..KKKBAAAAccccccccccccAAAASBddddddddddddddddddddddbKKK..",
    ".KKKbBAAAAccccccccccccAAAASBccccccccccccccccccccccbbKKK.",
    "KKKbcBAAAAccccccccccccAAAASBcccccccccccccccccccccccbbKKK",
    "KKaccBAAAAAAAAAAAAAAAAAAAASBCCCCCCCCCCCCCCCCCCCCccccbaKK",
    "KKaccCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCcccbaKK",
    "KKaccCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCccbaKK",
    "KKaccCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCcbaKK",
    "KKaccCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAAACcbaKK",
    "KKaccAAAAAbAAAAAbAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcbaKK",
    "KKaccAAAAbbbAAAbbbAAAAWWWWWWWWWWWWWWWWWWWWWWWWWAAAAcbaKK",
    "KKaccAAAbbbbbAbbbbbAAWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAcbaKK",
    "KKaccAAAAbbbAAAbbbAAAAWWWWWWWWWWWWWWWWWWWWWWWWWAAAAcbaKK",
    "KKaccAAAAAbAAAAAbAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcbaKK",
    "KKaccCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACcbaKK",
    "KKaccCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCcbaKK",
    "KKaccCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCcbaKK",
    "KKaccCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCcbaKK",
    "KKaccCCWWWAAAAAAAAAAAAAAAAAAAAWWWWWWWWWWWWWWWWWWWCCcbaKK",
    "KKaccCCWWWAAAAAAAAAAAAAAAAAAAAWWWWWWWWWWWWWWWWWWWCCcbaKK",
    "KKaccCCWWWAAAAAAAAAAAAAAAAAAAAWWWWWWWWWWWWWWWWWWWCCcbaKK",
    "KKaccCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCcbaKK",
    "KKaccCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCcbaKK",
    "KKaccCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCcbaKK",
    "KKaccCCWWWCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCcbaKK",
    "KKaccCCWWWCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCcbaKK",
    "KKaccCCWWWCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCcbaKK",
    "KKaccCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCcbaKK",
    "KKaccCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCcbaKK",
    "KKaccCCWWWCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCcbaKK",
    "KKaccCCWWWCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCcbaKK",
    "KKaccCCWWWCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCcbaKK",
    "KKaccCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCcbaKK",
    "KKacccCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCccbaKK",
    "KKaccccCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCcccbaKK",
    "KKabccccCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCcccbbaKK",
    "KKKabcccccccccccccccccccccccccccccccccccccccccccccbbaKKK",
    ".KKKabcccccccccccccccccccccccccccccccccccccccccccbbaKKK.",
    "..KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK..",
    "...KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const newTab = { x: 24, y: -1, rows: [
    "....KKKKKKKKKKKKKKKKKK....",
    "...KSSSSSSSSSSSSSSSSSSK...",
    "..KSWWWWWWWWCCCCCCCCCCSK..",
    ".KSAAAAAAAAAAAAAAAAAAASSK.",
    "KBAAAAAAAAAAAAAAAAAAAAASBK",
    "KBAAAAAAAAAAAAAAAAAAAAASBK",
    "KBAAAAcccccccccccAAAAAASBK",
    "KBAAAAcccccccccccAAAAAASBK",
    "KBAAAAcccccccccccAAAAAASBK",
    "KBAAAAcccccccccccAAAAAASBK",
    "KBAAAAAAAAAAAAAAAAAAAAASBK",
    "KBWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBWWWWWWWWWWWWWWWWWWWWWSBK",
    ".KWWWWWWWWWWWWWWWWWWWWWBK.",
    ".KWWWWWWWWWWWWWWWWWWWWWK..",
    "..KKBBBBBBBBBBBBBBBBBBK...",
    "....KKKKKKKKKKKKKKKKKK...."
  ] };

  const returning = { x: 18, y: 14, rows: [
    "................K....................",
    "..............KKHK...................",
    ".............KHHHK...................",
    "............KHHOHK...................",
    "..........KKHHOOHK...................",
    ".........KHHOOGOHK...................",
    "........KHHOGGGOHK...................",
    "......KKHHOGGGGOHHKKKK...............",
    ".....KHHOOGGYYGOOOHHHHKKKK...........",
    "....KHHOGGGWWWGOOOOOOOOOHHKKK........",
    "..KKHHOGGYYWWWGGGGGOOOOOOOOHHK.......",
    ".KHHOGGGYYYYGGGYYYYYYGGGGOOOHHK......",
    "KHHOGGGYYYGGGGGYYYYYYYYYYYOOOHHK.....",
    ".KHHOGGYYGGGGGGGGGGGYYYYYYGOOOHHK....",
    "..KKHOOGGGGGGGGGGGGGGGGGGGGGGOOHHK...",
    "....KHHOGGGGGGGOOOOGGGGGGGGGGGOOHHK..",
    ".....KHHOGGGGGGOOOOOOOOOOGGGGGGOOHK..",
    "......KKHOOGGGGOHHHHOOOOOOGGGGGOOHHK.",
    "........KHHOGGGOHKKKHHHHHOOGGGGGOOHK.",
    ".........KHHOOGOHK..KKKKKHOOGGGGOOHK.",
    "..........KKHOOOHK......KHOOOGGGOOHK.",
    "............KHHOHK.......KHOOGGGOOHHK",
    ".............KHHHK.......KHHOGGGGOOHK",
    "..............KKHK........KHOGGGGOOHK",
    "................K.........KOOGGGOOHHK",
    ".........................KHOGGGOOOHK.",
    ".........................KHOGGGOOHHK.",
    "........................KHHOGGOOHHK..",
    "........................KHOOGOOHHHK..",
    ".......................KHHOOOOOHHK...",
    "......................KKHOOOOOHHK....",
    "....................KKHOOOOOHHKK.....",
    "..................KKHHOOOOHHHK.......",
    ".................KHHHOOHHHHKK........",
    "................KHHHHHKKKKK..........",
    ".................KKKKK..............."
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
    const k = (t + 29) % 60;
    const restore = pulse(k, 20, 32, 47, 56);
    const arrow = pulse(k, 4, 15, 33, 43);
    paint(windowBack);
    if (restore > 0) stretch(newTab, 37, 16, 1, restore);
    if (arrow > 0) tilt(returning, 39, 34, (1 - arrow) * .8, 0, Math.round(4 * (1 - arrow)));
    if (k > 30 && k < 41) shine(28, 3, 3);
    return canvas;
  };
})();
return browserhistory_16bit;
}
]);
