window.pixelBatch("761-16bit",[
function(){
const newsboy_16bit = (() => {
  // 新聞売りの少年　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", V: "#154336", N: "#237942", s: "#f39964",
    t: "#ffdab3"
  };

  const lad = { x: -2, y: 4, rows: [
    "............KKKKKKKKKKKKK.............",
    "..........KKjjjjjjjjjjjjjKK...........",
    "........KKjjjjjHJJJJJHHHHjjK..........",
    "......KKjjjHJJJJTTOOOOJJJJHjKK........",
    ".....KjjHHJJJJTTOOOOOJJJJJJJjjKK......",
    "....KjjHHJJJTTOOOOOJJJJJJJJJJHjjK.....",
    "...KjjHHJJOOOOOOOJJJJJJJJJJJJJJHjKK...",
    "...KjHJJOOOOOOJJJJJJJJJJJJJJJJJJHHjKK.",
    "..KjHJJOOOJJJJJJJJJJJJJJJJHHOOOOOOOOjK",
    ".KjHJJJOOOJJJJJJJJHHOOOOOOOOOOOOOOOOjK",
    "..KHJJJTTTJJJJJJHHHHOOOOOOOOOHHHHjjjjK",
    "..KjHJjTTTjJJHHHHHHHHHHHjjjjjjjjjjjjjK",
    "...KHJJTTTHHHHjjjjjjjjHHtttttttttKKKK.",
    "...KjHHHjHHjjjjjHHtttHHtttttttKKtK....",
    "...KjHHjjjjjHHtHHttKKKtttttttKWWKsK...",
    "...KjjjjHHHHHHtHttKKWWKttttttKWWKtK...",
    "...KjHHHHHttttttttKKWWKttttttKKKKtK...",
    "....KjHHHtttttttttKKKKKttttttKJJKtK...",
    "....KjHHHtttttHtttKJJJKtttttttKKtsK...",
    ".....KjHHtttttHttttKKKtttttttttttK....",
    ".....KjHHHtttHHttttttttMWWWWMttPPPK...",
    "......KjHHHHHHstPPPPPttMMMMMMttPPPK...",
    ".......KCCCHHsssPPPPPtttMMMMMttsKK....",
    "....KKKWWWCCHHssstttttttMPPMttsAKK....",
    "...KSSWWWWWCCSSSssttttttMMMMtHHHCAK...",
    "..KSWSCWWWCCCSWWSsssstttttssTTHHCAAK..",
    ".KBAASCCCCCCCtttSBjjsssssHHTTTHHCCAK..",
    ".KBAASSCCCCCFFFttAASNCWWHTTTTHHHCCASK.",
    ".KBAASSSCCCFFFFFttWWSNWHTTTTHHHCCCASK.",
    ".KBAASCSSSHtFFFtttHASHHTTTHHHHCCCAASK.",
    ".KBAASCWSSHtttttttHASTTTTHHHCCCCCASK..",
    ".KBAASCCCCHHtttttHHASTTTHHHSSAAASSSK..",
    ".KBHHJJJJJJHHtttHHHASTHHHHGSSSSSSSK...",
    ".KHHJTTTTTTTHHHHHJJHSHHHNGGNNSSSKK....",
    "KjJHTTTTTTGGGHHHTTJHjHHNNNNNNNNVK.....",
    "KjJHJTTTTYYYGGTTTJJHjHNNNNNNNNNVK.....",
    "KjJHHJJJHYYYGGHJJJHHjNNNNNGGNNNVVK....",
    "KjJJHHHHHYYYGGHHHHHHjNNNNNGGNNNNVK....",
    "KjJJJJJJHHGGGHHJJJJHjNNNNNNNNNNNVK....",
    "KjJJJJJJJHHHHHJJJJJHjNVVVVVVVVVVVVK...",
    "KjJJJJJJJJHHHJJJJJJHjVVVVVVVVVVVVVK...",
    "KjJJJJJJJJJJJJJJJJJHjKKKKjJJJJHjKK....",
    "KjHJJJJJJJJJJJJJJJHHjK..KjJJJJHjK.....",
    ".KjHHHHHHHHHHHHHHHHjK...KjJJJJHjK.....",
    "..KjjjjjjjjjjjjjjjjjK...KjHJJHHjKKK...",
    "...KKKKKKKKHHHHHHHHHK...KjHHHHHHHHHK..",
    ".........KHJOOOOOJJHHK..KHJOOOOOJJHHK.",
    "........KDJJOOOOOJJJHDKKDJJOOOOOJJJHDK",
    "........KDHJJJJJJJJHHDKKDHJJJJJJJJHHDK",
    ".........KDHHHHHHHHHDK..KDHHHHHHHHHDK.",
    "..........KDDDDDDDDDK....KDDDDDDDDDK..",
    "...........KKKKKKKKK......KKKKKKKKK..."
  ] };

  const paper = { x: 29, y: 1, rows: [
    ".......KKKKKKK........KKKKK.",
    ".KKKKKKKKKKKKKKK..KKKKKKKKKK",
    "KKKKKKKKBBBBBKKKKKKKKKKBBBKK",
    "KKBBBBBBCCCCCBBKKKKBBBBCCBKK",
    "KKBCWWWWWWWWWCCBBBBCCCWWCBKK",
    "KKBCWWWWWWWWWWCACCCWWWWWCBKK",
    "KKBCWWWWWWWWWWWACWWWWWWWCBKK",
    "KKBCWWWWWWWWWWWACWWWWWWWCBKK",
    "KKBCWWWWWWWWWWWACWWWWWWWCBKK",
    "KKBCWWWWWWWWWWWACWWWWWWWCBKK",
    "KKBCWWWWWWWWWWWACWWWWWWWCBKK",
    "KKBCWWWWWWWWWWWACWWWWWWWCBKK",
    "KKBCWWWWWWWWWWWACWWWWWWWCBKK",
    "KKBCWWWWWWWWWWWACWWWWWWWCBKK",
    "KKBCWWWWWWWWWWWACWWWWWWWCBKK",
    "KKBCWWWWWWWWWWWACWWWWWWWCBKK",
    "KKBCWWWWWWWWWWWACWWWWWWWCBKK",
    "KKBCWWWWWWWWWWWACWAWWWWWCBKK",
    "KKBCWWWWWWWWWWWACWAAWWWWCBKK",
    "KKBCWWWWWWWWWWWACWAAAAWWCBKK",
    "KKBCWWWWWWWWWWWACWAAAAAWCBKK",
    "KKBCWWWWCCCWWWWACWAAAAAACBKK",
    "KKBCCCCCCCCCCWWACWAAACCCCBKK",
    "KKBCCCCCBBBBBCCACCCCCCCBBBKK",
    "KKBBBBBBKKKKKBBCCCCBBBBKKKKK",
    "KKKKKKKKKKKKKKKBBBBKKKKKKKK.",
    ".KKKKKKKK...KKKKKKKKKKKK....",
    "..............KKKKKK........"
  ] };

  const hand = { x: 29, y: 20, rows: [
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
    ctx.fillRect(x + 11, y + 16, 1, 1);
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
    const k = (t + 24) % 64;
    const raise = pulse(k, 4, 16, 40, 56);
    const fold = pulse(k, 11, 19, 37, 46);
    const wave = Math.sin(k * Math.PI / 6) * raise;
    const x = Math.round(3 * raise + wave);
    const y = Math.round(11 - 15 * raise + wave);
    paint(lad);
    stroke(29, 33, 34 + x, 25 + y, 7, "H");
    stroke(29, 33, 34 + x, 25 + y, 5, "t");
    if (fold < 1) stretch(paper, 34, 25, .5 + .5 * fold, .72 + .28 * fold, x, y);
    else tilt(paper, 34, 25, .12 * wave, x, y);
    paint(hand, x, y);
    return canvas;
  };
})();
return newsboy_16bit;
},
function(){
const oilooze_16bit = (() => {
  // 虹油のしずく怪　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", U: "#4db349",
    L: "#adec55", X: "#3bd7bf", a: "#202e63", g: "#7241b1",
    i: "#cbb7ff"
  };

  const pool = { x: -2, y: 31, rows: [
    "....................KKKKKKKKKKKKKK.....................",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    ".........KKKKKKKKKKKKaaaaaaaaaaaDKKKKKKKKKKKK..........",
    ".......KKKKKKKaaaaaaaggKKDDDDDDDXXaaaaaDKKKKKKKK.......",
    ".....KKKKKaaaaaggUKKKDDDDDDDDDDDDDDDKXXUaaaDKKKKKK.....",
    "....KKKKaaaaggUUKKKDDDDDDDDDDDDDDDDDDDKXXUUaaDDKKKK....",
    "...KKKaaaaggUUKKKKKDDDDDDDDDDDDDDDDDDDKKKXXUUaaDDKKK...",
    "..KKKaaagggUUXKKKKDDDDDDDDDDDDDDDDDDDDDKKXXXUUgaDDKKK..",
    ".KKKaaagggUUWWWWWKKDDDDDDDDDDDDDDDDDDDKKKKXXUUUgaDDKKK.",
    "KKKDaaggggUUWWWWWKKDDDDDDDDDDDDDDDDDDDKKKXXXaUUggDDDKKK",
    "KKKDaagggaUUUaKKKKKKKDDDDDDDDDDDDDDDKKKKKXLLLUUggDDDKKK",
    "KKKDDaggiiiUUUaaKKKKKKKKKDDDDDDDKKKKKKKXLLLLLUgggDDDKKK",
    "KKKKDDagiiiiiUUUUaKKKKKKKKKKKKKKKKKKKXLLLLLUUgggDDDKKKK",
    "KKKKKDDDggiiiiiUUUUUUUUKKKKKKKKKXXUUUULLLUUggggDDDKKKKK",
    ".KKKKKDDDDggiiiggUUUUUUUUUUUUUUUUUUUUUUUgggggDDDDKKKKK.",
    "..KKKKKKDDDDgggggggggggUUUUUUUUUUUgggggggggDDDDKKKKKK..",
    "...KKKKKKKKDDDDgggggggggggggggggggggggggDDDDKKKKKKKK...",
    "....KKKKKKKKKKKDDDDDDgggggggggggggDDDDDDKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKDDDDDDDDDDDKKKKKKKKKKKKKKKKK.....",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    ".....................KKKKKKKKKKKKK....................."
  ] };

  const drop = { x: 9, y: 4, rows: [
    "..................K..................",
    ".................KKK.................",
    ".................KKK.................",
    "................KKKKK................",
    "................KKDKK................",
    "................KKaKK................",
    "...............KKaaDKK...............",
    "...............KKaaaKK...............",
    "...............KaaaaKK...............",
    "..............KKaaBaKKK..............",
    "..............KaaBBaDKK..............",
    ".............KKaBBBBaKKKK............",
    "...........KKKaBBBBXXDKKKK...........",
    "..........KKKaBBBBBXXXDDKKK..........",
    ".........KKKKBBBBBBBXXXaDKKKK........",
    "........KKKKaBBBBBBBBXXXXDKKKK.......",
    ".......KKKKDBBWWWBBBBBXXXXDDKKK......",
    "......KKKKDBBWWWWBBBBBBBXXXaDKKK.....",
    ".....KKKDDBBWWWWWBBBBBBBBXXaaDKKK....",
    "....KKKDDBBWWWWWBBBKKKKKaaaaaaDKKK...",
    "...KKKDDBBWWWWWKKKKKKKKKKKKKaaDKKKK..",
    "..KKKDDDBWWWWWKYYYKKKKKKKKKKKYaDKKK..",
    "..KKKDDBBWWWWKYYYKYKKKKKKKKGYYKGDKKK.",
    "..KKKDaBBWWWKGYWWKYGKKKKKKKGWWKGKKKKK",
    ".KKKDDBiiBKKKYYWWKKYKKKKKKKYWWKKKDKKK",
    ".KKKDDBiiKKKGYYYKKKYGKKKKKGYYKKKGKKKK",
    ".KKKDBBaaKKKGYYYKKKYGKKKKKGYYKKKGKKKK",
    ".KKKgLLaKKKKGGYYYKYGGKKKKKGGYYKGGKKKK",
    "KKKDgLLLKKKKKGYYYKYGKKKKKKKGYYKGKKKKK",
    "KKKDggLLKKKKKGGYYYGGKKKKKKKGGYGGKKKKK",
    "KKKDggLLLKKKKKGGGGGKKKKKKKKGGGGGKKKKK",
    ".KKKDggLLKKKKKKGGGKKPPPPPPPKKGKKKKKKK",
    ".KKKDggLLaKKKKKKKKKKKPPPPPKKKKKKKKKK.",
    "..KKDggggggKKKKKKKKKKPPPPPKKKKKKKKKK.",
    "..KKKggggggggKKKKKKKKKPPPKKKKKKKKKK..",
    "...KKDgggggggggKKKKKKKKggggggKKKKK...",
    "...KKKDDggggggggggggggggggggDKKKKK...",
    "....KKKKDgggggggggggggggggDKKKKKK....",
    ".....KKKKKDgggggggggggggDKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKK.........",
    "..........KKKKKKKKKKKKKKKK..........."
  ] };

  const bead = { x: -4, y: -4, rows: [
    "...KKK...",
    "..KBBBK..",
    ".KiWWBBK.",
    "KKiWWBBKK",
    "KKiiiBBKK",
    "KKKBBBKKK",
    ".KKKKKKK.",
    "..KKKKK..",
    "...KKK..."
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
    const t = frame % 56;
    const up = pulse(t, 8, 19, 24, 32);
    const squash = pulse(t, 1, 6, 7, 10) + pulse(t, 30, 34, 35, 42);
    const dy = -Math.round(21 * up);
    paint(pool);
    stretch(drop, 27, 43, 1 - .26 * up + .26 * squash, .83 - .18 * up - .29 * squash, 0, dy);
    if (t > 30 && t < 48) for (let j = 0; j < 6; j++) {
      const k = (t - 30) / 18;
      const x = Math.round(25 + (j % 2 ? 1 : -1) * (14 + k * (10 + j)));
      const y = 42 - Math.round((11 + j * 2) * Math.sin(k * Math.PI));
      const s = Math.sin(k * Math.PI) * (.6 + j % 3 * .25);
      stretch(bead, 0, 0, s, s, x, y);
    }
    return canvas;
  };
})();
return oilooze_16bit;
},
function(){
const grebe_16bit = (() => {
  // 湖のカイツブリ　12fps・76コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    W: "#fffefd", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", G: "#ffbf2f", I: "#ffdf9e", b: "#2a56ae",
    d: "#64ceff", n: "#bcf4ff", y: "#9b7d71", w: "#dec0a1"
  };

  const bird = { x: 0, y: 2, rows: [
    "...............................KKKKKKKK.................",
    ".............................KKjjjjjjjjK................",
    "............................KjjjjjjjjjjjK...............",
    "..........................KKjjjjjjjjjjjjjKK.............",
    ".........................KjjjjjjjjjjjjjjjjjK............",
    "........................KjjjjjjjjjjjjjjjjjjjK...........",
    "........................KjjjjjjjjjjGGGjjjjjjK...........",
    ".......................KjjjjjjjjjjGGKGGjjjjjjK..........",
    ".......................KjjjjjjjjjGGKWWGGjjjjjK..........",
    "......................KjjjjjjjjjjGKKKKKGjjjjjjK.........",
    "......................KjjjjjjjjjjGGKKKGGKKKjjjK.........",
    "......................KjjjjjjjjjjjGGKGGHKKDDDKKKKKKK....",
    "......................KjjjjjjjjjjjjGGGHHKKDDDDDDDDDKKKK.",
    "......................KjjHjjjjjjjjHHHHHGGGGDDDDDDDDDDDKK",
    ".......................KjHHHHHjjjHHHHHHGGGGGGGGDDKKKKKK.",
    ".......................KjjHHHHHHHHHHHHHKKKGGGGGKKKKKKK..",
    "..................KKKKKKjjjHHHHHHHHHHHHKKKKKKKKKKKKK....",
    "..KK.........KKKKKHHHHHHHjjjHHHHHHHHHHHHHjjKKKKKKK......",
    ".KjjKKK...KKKHHHHHHHHHHHHjjjjHHHHHHHHHHHjjjKKKKK........",
    "..KjjjjKKKjHHHHHHHHHHHHHHjjjjjjjHHHHHjjjjJjjK...........",
    "..KjjjjjjHjjjjjjjjHHHHHHHjjjjjjjjjjjjjjjOJjjK...........",
    ".KKKjjjjjjHHHHHHHjjjjjjjHjjjjJJJjjjjjOOOOJjjK...........",
    "KjjjjjHHHHHJJJJJJJHHHHHjjjjjjJJJJJJOOOOOOJjjK...........",
    ".KjHHHJJJJJJJJJJJJJJJJJHHjjjjJJJJJJOOOOOOJjjK...........",
    "..KjHHHHHJJJJJJJyyyyJJJJHHjjjJJJJJJOOOOOOJjjK...........",
    ".KjjHjHHHHHHHHHJyyyyyyyJJHHHjJJJJJJOOOOOOJjjK...........",
    ".KjjHHjjHHHHHHHHHHHyyyyJJJHHHjJJJJJOOOOOOjjK............",
    ".KjHHHHjjjHHHHHHHHHHHHHHHHHHjjJJJJJOOOOOOjjK............",
    "KjjHHHHHHjjHHHHHHHHjjjjHHHHHjJJJJJJOOOOOJjjK............",
    "KjjHHHHjjHHHHHjjjjjHHHHHHHHjjjJJJJJJOOOOJjjK............",
    "KjjjHjjjjjjjHHHHHHHHHHHHHHjjjjJJJJJJOOOJJjjK............",
    ".KjjHHHHHjjjjjHHHHHHHHHHjjjjjjJJJJJJJOOJjjjK............",
    ".KjjHHHHHHjjjHHHHHHHHjjjjjIjjjJJJJJJJOJjjjK.............",
    ".KjjjHHHHjjjjjjjjjjjjjjjIIIjjjJJJJJJJjjjjK..............",
    "..KjjjHHHHwwwwwjjjjjjjIIIIIIjjjjjJJJjjjjIK..............",
    "...KjjjHHHHwwwwwwIIIIIIIIIIIjjjjjjjjjjIIK...............",
    "....KjjjjHHwwwwwwwIIIIIIIIIIjjjjjjjjjIIwK...............",
    ".....KjjjjjHwwwwwwwIIIIIIIIIIIIIIIIIIIwK................",
    "......KKjjjjjwwwwwwwwIIIIIIIIIIIIIIIwwK.................",
    "........KKjjjjjwwwwwwwwwwIIIIIIIwwwwKK..................",
    "..........KKKjjjjjwwwwwwwwwwwwwwwKKK....................",
    ".............KKKKKjjjjwwwwwwwKKKK.......................",
    "..................KKKKKKKKKKK..........................."
  ] };

  const fish = { x: 43, y: 15, rows: [
    ".....K......",
    "....KBK.....",
    "....KABK....",
    "...KBAABK...",
    "...KAWWAK...",
    "..KBAWKKBK..",
    "..KBAWKKABK.",
    ".KBAAWWAABK.",
    ".KBAAWWABK..",
    ".KBBAWWABK..",
    "..KBBAABK...",
    "..KBBBABK...",
    "..KBBBBBBK..",
    "..KBBBBBBK..",
    ".KBBBBBBBBK.",
    ".KBBBBBBBBK.",
    "KBBBKKKBBBBK",
    ".KKK...KKBBK",
    ".........KK."
  ] };

  const water = { x: 0, y: 36, rows: [
    ".bbbb..........bbbbbbbb............................",
    "bdddbbbbbbbbbbbbbbbbbbbbbbbbbbb.......bbbbbbb......",
    ".bddddddbbbbbbbdddddddbbbbbbbbbbbbbbbbbbbbbbbbbbbb.",
    "..bbddddnnnnnnnnddddddddddddbbbbbbbbbbbddddddddbbbb",
    "...bbbddnnnnnnnnddddddddWWWWWWWWWWdddddddddddbbbbb.",
    "....bbbbddddddddddddddddddddddddddddddddddbbbbbbb..",
    ".....bbbbbbbbbbbbddddddddddddddddbbbbbbbbbbbbbb....",
    ".......bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb......",
    "...........bbbbbbbbbbbbbbbbbbbbbbbbbbbbb...........",
    "....................bbbbbbbbbbbb..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 12, 1, 1);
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
    const t = frame % 76;
    const k = (t + 52) % 76;
    const turn = pulse(k, 5, 17, 25, 37);
    const dive = pulse(k, 10, 24, 33, 47);
    const dy = Math.round(36 * dive + Math.sin(k * Math.PI / 9.5) * 1.5);
    const angle = 1.48 * turn;
    const c = Math.cos(angle), s = Math.sin(angle);
    if (dive < 1) {
      for (let y = 0; y <= 39; y++) {
        const v = y - 30 - dy;
        for (let x = 0; x <= 55; x++) {
          const u = x - 24;
          const i = Math.round(24 + u * c + v * s) - bird.x;
          const j = Math.round(30 - u * s + v * c) - bird.y;
          if (bird.rows[j] && bird.rows[j][i]) dot(x, y, bird.rows[j][i]);
        }
      }
      if (k >= 40 && k < 65) {
        const until = Math.max(0, 39 - dy - fish.y);
        const catchFish = { ...fish, rows: fish.rows.slice(0, until) };
        if (until) bend(catchFish, j => j * .13 * Math.sin(k * Math.PI / 5), dy);
      }
    }
    paint(water);
    if (k >= 12 && k < 46) for (let j = 0; j < 6; j++) {
      const f = ((k + j * 3) % 16) / 16;
      const x = 24 + Math.round((4 + f * 19) * (j % 2 ? 1 : -1));
      const y = 38 - Math.round(Math.sin(f * Math.PI) * (4 + 2 * j));
      disk(x, y, 2, "d");
      dot(x, y - 1, "W");
    }
    return canvas;
  };
})();
return grebe_16bit;
},
function(){
const thunderdrum_16bit = (() => {
  // 雷鳴の背負い太鼓　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", a: "#202e63", c: "#258ee8",
    d: "#64ceff"
  };

  const rim = { x: 4, y: 4, rows: [
    "...................KKKKKKK...................",
    "...............KKKKYYYYYYYKKKK...............",
    ".............KKGYYYGGGGGGGYYYGKK.............",
    "...........KKYYYGGGGGGGGGGGGGYYYKK...........",
    "..........KGYYGGGGGGGGGGGGGGGGGYYGK..........",
    "........KKYYGGGGGGGOOOOOOOGGGGGGGYYKK........",
    ".......KHYYGGGGGOOOHHHHHHHOOOGGGGGYYHK.......",
    "......KHYYGGGGOOHHHKKKKKKKHHHOOGGGGYYHK......",
    ".....KHYYGGGGOHHKKK.......KKKHHOGGGGYYHK.....",
    ".....KGYGGGOOHKK.............KKHOOGGGYGK.....",
    "....KGYGGGOOHK.................KHOOGGGYGK....",
    "...KHYYGGGOHK...................KHOGGGYYHK...",
    "...KGYYYGOHK.....................KHOGGGYGK...",
    "..KHGYYYOHK.......................KHOGGIGHK..",
    "..KGYYYYOK.........................KOGGIYGK..",
    ".KHGYYYOHK.........................KHOGGIGHK.",
    ".KHGYYYOK...........................KOGGIGHK.",
    ".KHYYYGOK...........................KOGGGIHK.",
    ".KGYYYOHK...........................KHOGGIGK.",
    "KHGYGGOK.............................KOGGYGHK",
    "KHGYGGOK.............................KOGGYGHK",
    "KHGYGGOK.............................KOGGYGHK",
    "KHGYGGOK.............................KOGGYGHK",
    "KHGYGGOK.............................KOGGYGHK",
    "KHGGYGOK.............................KOGYGGHK",
    "KHHGYGGOK...........................KOGGYGHHK",
    ".KHGYGGOK...........................KOGGYGHK.",
    ".KHGGYGOK...........................KOGYGGHK.",
    ".KHGGYGGOK.........................KOGGYGGHK.",
    ".KHHGYYGOK.........................KOGYYGHHK.",
    "..KHGGYGGOK.......................KOGGYGGHK..",
    "..KHHGGYGGOK.....................KOGGYGGHHK..",
    "...KHGGYYGOOK...................KOOGYYGGHK...",
    "...KHHGGYYGOOK.................KOOGYYGGHHK...",
    "....KHHGGYYGGOKK.....KKK.....KKOGGYYGGHHK....",
    ".....KHHGGYYGGOOKKKKKOOOKKKKKOOGGYYGGHHK.....",
    ".....KHHHGGGYYGGOOGGGGGGGOOOOGGYYGGGHHHK.....",
    "......KHHHGGGYYYGGGYYRRRGOOGGYYYGGGHHHK......",
    ".......KHHHGGGGGYGGYPWWRRGOYYGGGGGHHHK.......",
    "........KKHHHGGGGGGMPWWRRMOHGGGGHHHKK........",
    "..........KHHHHGGGGMPPPRRMOHGGHHHHK..........",
    "...........KKHHHHHGMMRRRMMOHHHHHKK...........",
    ".............KKHHHGGMMMMMOHHHHKK.............",
    "...............KKKHHHMMMHHHKKK...............",
    "..................KHHHHHHHK..................",
    "...................KKHHHKK...................",
    ".....................KKK....................."
  ] };

  const taiko = { x: -10, y: -10, rows: [
    ".......KKKKKK........",
    ".....KKRGGJGGKK......",
    "....KRGGHJJJHGGKK....",
    "...KRGHHHPJRHHHGEK...",
    "..KRGHHPPPPPRRHHGMK..",
    ".KRGHHPPPPPPPRRHHGK..",
    ".KRGHPPPPPPPPRRRHGEK.",
    ".KGHHPPPPPPPPRRRHHGK.",
    "KMGJRPPPPPPPRRRRRJGMK",
    "KMJJJRPPPPPRRRRRJJJMK",
    "KMGJRRRRRRRRRRRRRJGMK",
    "KMGHHRRRRRRRRRRRHHGMK",
    "KMEGHRRRRRRRRRRRHGEMK",
    ".KMGHHRRRRRRRRRHHGMK.",
    ".KMMGHHRRRRRRRHHGMMK.",
    "..KMEGHHHRJRHHHGEMK..",
    "..KMMMGGHJJJHGGMMMK..",
    "...KMMMMGGJGGMMMMK...",
    "....KKMMMMMMMMMKK....",
    "......KKMMMMMKK......",
    "........KKKKK........"
  ] };

  const skin = { x: -6, y: -7, rows: [
    ".....FFF.....",
    "..FFWDDDFFF..",
    ".FDDDDDDDDFF.",
    ".WDDDDWWWWFF.",
    "FWDDDDDWWDFFF",
    "FDWDDDWWDDDFF",
    "FDDDDWWDDDDDF",
    "IFDDDWWFDDDDI",
    ".FDDDDFFFDDF.",
    ".IDDDDDFDDDI.",
    "..IDDDFDDDI..",
    "...IDIDDII...",
    ".....III....."
  ] };

  const bolt = { x: 14, y: 9, rows: [
    "..........aaaaaaaaaaaa....",
    ".........aaaaaaaaaaaaaa...",
    ".........aacccccccccaa....",
    "........aaacdddddddaaa....",
    "........aaccddWWWdcaa.....",
    ".......aaacdddWWddaaa.....",
    ".......aaccddWWWdcaa......",
    "......aaacdddWWdcaaa......",
    "......aaccddWWWdcaa.......",
    ".....aaacdddWWdcaaa.......",
    ".....aaccddWWWdcaa..aaaaa.",
    ".....aacdddWWdcaaaaaaaaaaa",
    "....aaacddWWWccaaacccccaa.",
    "....aacdddWWdcccccccccaa..",
    "...aaacddWWWddddddddcaaa..",
    "...aacdddWWWWWWWWWdccaa...",
    "..aaacddWWWWWWWWWdccaa....",
    "..aacddddddddWWWddcaa.....",
    ".aaacddddcccWWWWdcaa......",
    ".aacccccccadWWWdcca.......",
    "aaacccaaaaadWWdccaa.......",
    "aaaaaaaaaacWWddcaa........",
    ".aaaaa..aacWWdcaa.........",
    ".......aaaWWdcaa..........",
    ".......aaaWdcca...........",
    ".......aacddcaa...........",
    ".......aaddcaa............",
    "......aaadcaa.............",
    "......aaacca..............",
    "......aacca...............",
    "......aaca................",
    ".....aaaaa................",
    ".....aaaa.................",
    ".....aaa..................",
    "......a..................."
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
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
    const k = (t + 36) % 72;
    const rumble = pulse(k, 30, 34, 42, 49);
    const shake = Math.round(Math.sin(k * 2.35) * rumble);
    paint(rim, shake);
    const points = [[11, 39], [8, 19], [26, 7], [44, 19], [41, 39]];
    points.forEach(([x, y], i) => {
      const p = pulse(k, 4 + i * 6, 6 + i * 6, 7 + i * 6, 12 + i * 6);
      paint(taiko, x + shake, y);
      stretch(skin, 0, 0, 1 - .33 * p, 1 - .3 * p, x + shake, y + Math.round(p));
      if (p > .6) shine(x - 4, y - 6, 3, "Y");
    });
    if (rumble) {
      stretch(bolt, 26, 10, 1, rumble, shake, 0);
      if (rumble === 1) shine(22, 40, 4);
    }
    return canvas;
  };
})();
return thunderdrum_16bit;
},
function(){
const pavlova_16bit = (() => {
  // ベリーのパブロバ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", I: "#ffdf9e", F: "#fff2ce",
    V: "#154336", U: "#4db349", f: "#49266a", g: "#7241b1",
    h: "#9c6cfa", i: "#cbb7ff", m: "#981859", r: "#de4180",
    p: "#ff90b5", y: "#9b7d71"
  };

  const meringue = { x: 0, y: 11, rows: [
    "....................KKKKKKKKKK.....................",
    "..............KKKKKKWWWWWWWWWCKKKKKK...............",
    "...........KKKWWWWWWWWWWWWWWWWWWWWWCKKK............",
    ".........KKWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKK.........",
    ".......KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCKK.......",
    "......KWWWWWWWWWWWWWWIIIIIIIIIWWWWWWWWWWWWCCK......",
    "....KKWWWWWWWWWIIIIIIIIIIIIIIIIIIIIIWWWWWWWCCKK....",
    "...KCWWWWWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWWWCCCK...",
    "..KCWWWWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWWCCCK..",
    "..KWWWWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWWCCK..",
    ".KCWWWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWCCCK.",
    ".KWWWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWCCK.",
    "KCWWWWyIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIyWWCCCK",
    "KCWWWWyIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIyWWCCCK",
    "KCCWWWyyIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIyyWCCCCK",
    "KACWWWWyyIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIyyWWCCCAK",
    ".KCCWWWWyyIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIyyWWCCCCK.",
    ".KACCWWWWyyyIIIIIIIIIIIIIIIIIIIIIIIIIIIyyyWWCCCCAK.",
    ".KWCCCWWWWyyyyyIIIIIIIIIIIIIIIIIIIIIyyyyyWWCCCCCK..",
    ".KWACCCWWWWWyyyyyyyyyIIIIIIIIIyyyyyyyyyWWWCCCCCAAK.",
    "KWWWAACCCWWWWWWyyyyyyyyyyyyyyyyyyyyyWWWWCCCCCAACAK.",
    "KWWWWWACCCCWWWWWWWWWWyyyyyyyyyWWWWWWWWCCCCCCACCCAK.",
    "KWWWWWWAACCCCCWWWWWWWWWWWWWWWWWWWWWCCCCCCCAACCCCCK.",
    ".KWWWWWWWAAACCCCCCCCWWWWWWWWWCCCCCCCCCCAAAWCCCCCCK.",
    ".KWWWWWWWWWWAAACCCCCCCCCCCCCCCCCCCCCAAAWWWWCCCCCCK.",
    ".KAWWWWWWIIWWWWAAAAAACCCCCCCCCAAAAAAWWWWWWCCCCCCAK.",
    ".KAWWWWWWIIIWWWWWWWWWAAAAAAAAAWWWWWWWWWWWWCCCCCCAK.",
    ".KAACWWWWWIIIWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAK.",
    ".KBAACWWWWWIIIWWWWWWWWWWWWWWWWIIIIIWWWWCCCAACCAABK.",
    "..KAAACCWWWWIIWWFFFFFFFWWWWWWWIIIIIWWCCCCAAACAAAK..",
    "..KBAAACCCWWIIIWFFFFFFFWWWWWWWIIIIICCCCCAAACAAABK..",
    "...KBAAAACCCCIIIFFFFFFFWWWWWWWWWCCCCCCCAAAAAAABK...",
    "....KBBAAAAACCIIFFFFFFFWWWWCCCCCCCCCCCAAAAAABBK....",
    ".....KKBBAAAAAACCCCCCCCCCCCCCCCCCCCCAAAAAABBKK.....",
    ".......KKBBAAAAAAAAAACCCCCCCCCAAAAAAAAAABBKK.......",
    ".........KKBBBAAAAAAAAAAAAAAAAAAAAAAABBBKK.........",
    "...........KKKBBBBBBBAAAAAAAAABBBBBBBKKK...........",
    "..............KKKKKKKBBBBBBBBBKKKKKKK..............",
    ".....................KKKKKKKKK....................."
  ] };

  const cream = { x: 6, y: 0, rows: [
    "............KKKKKKK...................",
    "...........KVVVVVVVK..................",
    "............KVUUUUUVK........KKKK.....",
    "............KVVUUUUUVK......KUUVVK....",
    ".............KVUUUUUVVK...KKUUUVVK....",
    ".............KVVUUUUUVK..KUUUUVVVK....",
    "..............KVVVUUUVVKKUUUUVVVK.....",
    ".............KKKKVVVUUVEUUUVVVKK......",
    "...........KKmmmmmWWWVVUUUVVVK........",
    "..........KrppprrrmWRUUUUVVRREK.......",
    ".........KrppppprrrmPUUVVVPRREEK......",
    "......KKKKppWWWpprrRRVVVWPRRRREK......",
    "....KKgggrrpWWWprrrRRRPPPRRRRREMK.....",
    "...KhiiihrrrppprrrrRRRRRRRRRRREMK.....",
    "..KhiiiiirrrrrrrrrrMRRRRRRRRREgggKK...",
    "..KiiiiiWWrrrrrrrrEEEEERRRRhhhhhhhgK..",
    ".KhhiiiiWWrrrrrrRPPPRRRERRRhiiiiihggK.",
    ".KhhhiiihhMrrrrRPPPPPRRREEhhiiiiihhgK.",
    ".KhhhhhhhhhMMmmPPWWWPPRREEhhiiiiihhgfK",
    ".KfhhhhhhhhmmmRRPWWWPRRRREhhhhhhhhhgfK",
    ".KChhhhhrrrrrrrmRPPPRRRRREMhhhhhhhggfK",
    "KCCfhhhhrpWWpprmmRRRRRRRREMhhhhhhhgfK.",
    "KCCWffgrrpWWpprrmRRRRRRREEMfffgggfffK.",
    "KCCCWffrrppppprrmMRRRRRREMWWfffffffK..",
    ".KCCCWWrrrrrrrrrmMRRRRREMMWWWWfffSSK..",
    "..KCCCCMrrrrrrrmmMEEEEEMMWWWWWCCSSK...",
    "...KCCCCrrrrrrrmMMMMMMMMWWWWCCCSSK....",
    "....KSCCMMMmmmMMMWWMMMWCCCCCCSSSK.....",
    ".....KKSCMMMMMMMCCCCCCCCCCCSSSKK......",
    ".......KKSSMMMCCCCCCCSSSSSSSKK........",
    ".........KKKKKKSSSSSSSKKKKKK..........",
    "...............KKKKKKK................"
  ] };

  const flute = { x: 4, y: 22, rows: [
    ".......................................FFFS..",
    "....WWW..............................FFFFFFF.",
    "WWWWWWWWW...........................FFFFFFFFF",
    "WWWWWWWWWW........................WWFFFFFFFFF",
    "WWWWWWWWWWW..................FFWWWWWFFFFFFFFF",
    "WWWWWWWWWFFF..WWW..........FFFFWWWWWWFFFFFFF.",
    "WWWWWWFFFFFFWWWWWWWFFF..WWFFFFWWWWWWWWWFFFS..",
    ".WWWWWFFFFFWWWWWWFFFFFWWWFFFFFFWWWWWWWWWWSS..",
    ".SWWWFAFFFWWWWWWFFFFFWWWWFFFFFFWWWWWWWWWSS...",
    "..SSWWFAAFWWWWWFFFFFWWWWWFFFFFFFFFWWWSSS.....",
    "....SSFFFAWWWWWFFFFFWWWWWWFFIIIIFFFSSSS......",
    "......SSSFFWCCCFFFFFWWWWWWWFIIIIFFSSSS.......",
    "........SSSSCCCCCCFFFWWWWWWWWFFFSSSS.........",
    "...........SSSCCCCFFFFWWWWWWWSSSSS...........",
    "................SSSFFFSSWWWSSS...............",
    ".....................SSSSS..................."
  ] };

  const chip = { x: 34, y: 23, rows: [
    ".....S......",
    "....SASS....",
    "..SSAWAASS..",
    ".SAWWWWWAAS.",
    "SAWWWWWWWWAS",
    "SAWWWWWWWAAS",
    "SAWWWWWWWAS.",
    "SAAWWWWWAAS.",
    ".SAWWWWWAS..",
    ".SAWWWWAAS..",
    ".SAWWAAAS...",
    ".SAAAAAAS...",
    "..SSSSSS...."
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
    const t = frame % 60;
    const crack = pulse(t, 8, 23, 48, 57);
    const drip = pulse(t, 15, 41, 47, 59);
    paint(meringue);
    paint(cream);
    paint(flute);
    if (crack) {
      stroke(31, 23, 38, 29, 6, "m");
      stroke(31, 23, 38, 29, 4, "R");
      const end = 29 + Math.round(drip * 14);
      stroke(38, 29, 38, end, 5, "M");
      stroke(38, 28, 38, end, 3, "R");
      disk(38, end, 2, "E");
      dot(37, end - 1, "P");
    }
    if (t < 24) tilt(chip, 39, 28, crack * 2.1, Math.round(10 * crack), Math.round(crack * crack * 18));
    else if (t > 48) stretch(chip, 39, 28, 1 - crack, 1 - crack);
    return canvas;
  };
})();
return pavlova_16bit;
},
function(){
const streetcleaner_16bit = (() => {
  // 街路の清掃車　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const truck = { x: -1, y: 3, rows: [
    "...............................KKKK................",
    "..............................KOOOOK...............",
    ".....KKKKKKKKKKKKKKKKK.......KOYYYYOK..............",
    "....KSSSSSSSSSSSSSSSSSK.....KHGGGGGOHK.............",
    "...KSCCCCCCCCCCCCCCCCCSK....KHOGGGOOHK.............",
    "..KBAAAAAAAAAAAAAAAAAASBK..KKKHOOOOHK..............",
    "..KBSAAAAAAAAAAAAAAAASSBK.KBBBBHHHHBBK.............",
    "...KBSSSSSSSSSSSSSSSSSBK.KBBCWWWWWWWBBK............",
    "....KBBBBBBBBBBBBBBBBBcK.KBCWWWWWWWWWBBK...........",
    "...KcdddddddddddddddddccKBBWWWWWWWWWWWCBK..........",
    "..KcdddddWWWWWWWWWWddddcBBWWWWWWWWWWWWWCBK.........",
    ".KbdddnndWWWWWWWWWWdddddBCWWaaaaaaaaaaWCBK.........",
    ".KbdddnnddddddddddddddddBCWWacddddddcaWWCBK........",
    ".KbdddnnddddddddddddddddBCWWacddnnddcaaWCBK........",
    ".KbdddnnddddddddddddddddBCWWacddnndcccaWCCBK.......",
    ".KbdddnnddddbbddbbddddddBCWWacdnnndcccaWWCBK.......",
    ".KbdddnnddddbbddbbddddddBCWWacdnndcccccaWCBBK......",
    ".KbdddnnddddbbddbbddddddBCWWadnnndcccccaWCCBK......",
    ".KbdddnnddddbbddbbddddddBCWWadnndccccccaaCCBK......",
    ".KbdddnnddddbbddbbddddddBCWWaddddcccccccaWCBBK.....",
    ".KbdddnnddddbbddbbddddddBCWWadddccccccccaWCCBK.....",
    ".KbdddnnddddbbddbbddddddBCWWaaaaaaaaaaaaaaCCBBK....",
    ".KbdddnnddddbbddbbddddddBCWWaaaaaaaaaaaaaaWCCBK....",
    ".KbdddnnddddbbddbbddddddBCWWWWWWWWWWWWWWWWWCCBK....",
    ".KbdddddddddbbddbbddddddBCWWWWWWWWWWWWWWWYYYYBK....",
    ".KbcddddddddbbddbbdddddcBCWWBBBBBWWWWWWWWYYYYBK....",
    ".KDbcdddddddddddddddddccBCWWBBBBBWWWWWWWWYYYYBK....",
    ".KDAbcdddddddddddddddccbBCWWWWWWWWWWWWWWCYYYYBK....",
    ".KDBBBBBBBBBBBBBBBBBBBBBBCWWWWWWWWWWWWWWCCCCCBK....",
    ".KBSSSSSSSSSSSSSSSSSSSSSBCWWWWWWWWWWWWWCCCCCCBK....",
    "KDSSSSSSSSSSSSSSSSSSSSSSBCWWWWWWWWWWCCCCCCCCCBK....",
    "KDSSSSSSSSSSSSSSSSSSSSSSBCWWWWCCCCCCCCCCCCCCCBK....",
    "KDSSSSSSSSSSSSSSSSSSSSSSBCCCCCCCCCCBBBBBBBBBBBK....",
    "KDBSSSSSSSSSSSSSSSSSSSSSBBBBBBBBBBBSSSSAADDKKK.....",
    ".KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAAADDK.....",
    "..KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAAADDK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDAAADDKK..",
    ".......................................KDDDAAAADDK.",
    "........................................KKDDAAAADDK",
    "..........................................KDDDAADDK",
    "...........................................KDDDDDDK",
    "............................................KKDDDDK",
    "..............................................KKKK."
  ] };

  const wheel = { x: -8, y: -8, rows: [
    "......KKKKK......",
    "....KKDDDDDKK....",
    "...KDBBBBBDDDK...",
    "..KBBBBBBBBBDDK..",
    ".KBBBBBAAABBBDKK.",
    ".KBBBBCCCAABBDDK.",
    "KBBBBCCBBBAABBDK.",
    "KBBBBACSSSAABBDKK",
    "KBBBBADSSSDABBDKK",
    "KKBBBBASSSABBDDKK",
    ".KBBBBBADABBBDKK.",
    ".KKBBBBBBBBBDDKK.",
    ".KKKDBBBBBDDDKKK.",
    "..KKKKDDDDDKKKK..",
    "...KKKKKKKKKKK...",
    "....KKKKKKKKK....",
    ".......KKK......."
  ] };

  const brush = { x: -9, y: -4, rows: [
    ".......KKKKK.......",
    "....KKKGGGGGKKK....",
    "...KGYYYYYYGGGGK...",
    "..KGGYYYYYYGGGGGK..",
    ".KJJGGGGGGGGGGGJJK.",
    "KTTJJJJGGGGGJJJJTTK",
    "KOTTJJJJJJJJJJJTTOK",
    "KOOTTTTJJJJJTTTTOOK",
    "KHOOOOOTTTTTOOOOOHK",
    ".KHHOOOOOOOOOOOHHK.",
    "..KKHHHOOOOOHHHKK..",
    "....KKKHHHHHKKK....",
    ".......KKKKK......."
  ] };

  const leaf = { x: -5, y: -6, rows: [
    "........KK.",
    ".....KKKHHK",
    "...KKHHTTHK",
    ".KKHTTTTTHK",
    "KHTTTTTYTHK",
    "KHTTTTYTTHK",
    "KHTTYYTTHK.",
    "KHHYTTTHK..",
    ".KHHTHHK...",
    ".KHHHKK....",
    "..KKK......"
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
    const t = frame % 48;
    const y = Math.round(.7 * Math.sin(t * Math.PI / 6));
    paint(truck, 0, y);
    for (const x of [10, 31]) tilt(wheel, 0, 0, t * Math.PI / 12, x, 38);
    for (let j = 0; j < 2; j++) {
      const f = ((t + 24 * j) % 48) / 48;
      const x = 54 - Math.round(11 * f), h = 44 - Math.round(5 * f ** 3);
      if (f < .9) tilt(leaf, 0, 0, -.9 * f, x, h - 3 * j);
    }
    for (const [x, h, spin] of [[45, 36, 1], [42, 42, -1]]) {
      paint(brush, x, h);
      for (let j = 0; j < 3; j++) {
        const u = x - 7 + (j * 5 + 15 + spin * (Math.floor(t * 2.5) % 15)) % 15;
        stroke(u, h + 2, u - spin, h + 5, 1, "H");
      }
    }
    return canvas;
  };
})();
return streetcleaner_16bit;
},
function(){
const snowbridge_16bit = (() => {
  // 雪のアーチ橋　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", Q: "#0b5263",
    Z: "#10959a", X: "#3bd7bf", z: "#9cffe7"
  };

  const river = { x: 2, y: 31, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "......KKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKK........",
    "....KKQQQZZZZZZZZQQQQQQQQQQQQQZZZZZZZZZZZZQQKKK.....",
    "..KKQQQZZZZZQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQZZQQQKK...",
    ".KQQZZZQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQZZZZZQQQK..",
    "KQZZXXzzzzXXXXXQQQQQQQQQQQQQQQQQQQQQQQQQZZZZZZZZQK..",
    ".KQZXXXXXXXXXXXQQQQQZZZZZZZZZQQQQQQQQQQZZZZZZZZQK...",
    "..KQQZZZQQQQQQQQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQK...",
    "..KQQQQZZZZQQQQQQZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQK....",
    "...KQQZZZZZQQQQQQQQQZZZZZZZZZZZZZZZZZZZZZZZZQQQQK...",
    "..KQQZZZZZXXXXXXXXXXQQQZZZZZZZZZZZZZZZZZZZZZZZQQQK..",
    ".KQQZZZZZZXXXXXXXXXXQQQQQZZZZZZXXXXXXXXXXzzzXZZZQK..",
    "KQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZXXXXXXXXXXXXXXZZZZQK.",
    ".KKQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQK",
    "...KKKQQZZZZZZZZZZZZZZZQQQQQQQQQQZZZZZZZZZZQQQQQQKK.",
    "......KKKQQQZZZZZZZZZZZQQQQQQQQQQZZZZZZZQQQQQKKKK...",
    ".........KKKQQQQQQQQQQQQZZZZZZZZZZZZQQQQQKKKK.......",
    "............KKKKKKKKKKKKQQQQQQQQQQQQQKKKK...........",
    "........................KKKKKKKKKKKKK..............."
  ] };

  const stone = { x: -1, y: -3, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK...",
    "..KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK..",
    ".KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCK.",
    "KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCK",
    "KDCWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCWWWWWWWWWWWWWWWCCCCCCDK",
    "KDCCWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCWWWWWWWWWWWWWCCCCCCBDK",
    ".KDCCCWWWWWCCCBBBBBBBBBBBBBBBBBBBBCCCCWWWWWCCCCBBBBBBDK.",
    "..KDCCCCCCCCCDDDDDDDDDDDDDDDDDDDDDDDDDCCCCCDDDDDDDDDDK..",
    "..KBAACCCCCKKKBAAASBKKKKKBAAASBKKKKKBAAASBKKKKBAAAASBK..",
    "..KBAAAASBK..KBAAASBK...KBAAASBK...KBAAASBK..KBAAAASBK..",
    "..KBAAAASBK..KBAAASBK...KBAAASBK...KBAAASBKKKKBAAAASBK..",
    "..KBAAAASBKKKKBAAASBKKKKKBAAASBKKKKKBAAAWWWWWWWAAAASBK..",
    "..KBSAAWWWWWBBBSASSBBBBBBBSASSBBBBBBWWWWWWWWWWWWWWWSBK..",
    ".KBWWWWWWWWWWWWWSSBBAAAAABBSSBBAAAAWWWWWWWWWWWWWWWWWBBK.",
    "KDWWWWWWWWWWWWWWWBBSSSSSSSBBBBSSSSWWWWWWWWWWWWWWWWWWWBDK",
    "KWWWWWWWWWWWWWWWWWSSSSSSSSSSSSSSSSSWWWWWWWWWWWWWWWWWSBDK",
    "KCWWWWWWWWWWWWWWWCSSSSSSSSSSSSSSSSCCWWWWWWWWWWWWWWWCCBDK",
    ".KCWWWWWWWWWWWWWCBBBBBBBBBBBBBBBBBBCCCCCWWWWWWWCCCCCBDK.",
    ".KDCCCCWWWWWCCCCDDDDDDDDDDDDDDDDDDDDCCCCCCCCCCCCCCCDDDK.",
    ".KDBSSBCCCCCSSSSDDBBAAABCCCCCCCCBAAAABBDCCCCCCCSSSSSBDK.",
    ".KDBSSBBSSSSSSSDDBAAAAAABCCCCCCCBAAAAAABDDBBSSSSSSSSBDK.",
    ".KDBSSBBSSSSSSDBBBBAAAAABCCCCCCCBAAAAAABBBDBSSSSSSSSBDK.",
    ".KDBSSBBSSSSSDBBABBBAAAABBCCCCCBBAAAAABBBBBDSSSSSSSSBDK.",
    ".KDBSSBBSSSSDDBAAABBBAADDBCCCCCBDDAAABBBAABDDSSSSSSSBDK.",
    ".KDBSSBBSSSSDBAAAAABBBDDDBBBBBBBDDDDBBBAAAABDSSSSSSSBDK.",
    ".KDBBBBBBBBDBAAAAAADBBBKKKKKKKKKKKDBBBAAAAAABDBBBBBBBDK.",
    ".KDBBBBBBBDBBAAAAADDDBBK..........KBBDDAAAAABBDBBBBBBDK.",
    ".KDBSSSSSSDBBBAAADDDKKK............KKDDDAAAABBDBBSSSBDK.",
    ".KDBSSSSSDBBBBBAADDK.................KDDAAABBBBDBSSSBDK.",
    ".KDBSSSSSDBAABBBBDK...................KDDBBBBABDBSSSBDK.",
    ".KDBSSSSSDBAAABBBBK...................KDBBBBAABDBSSSBDK.",
    ".KDBSSSSDBAAAAADBBK....................KBBAAAAABDSSSBDK.",
    ".KDBBBBBDBAAAADDKK......................KDDAAAABDBBBBDK.",
    ".KDBSSSSDBAAAADDK.......................KDDAAAABDSSSBDK.",
    ".KDBSSSBBBBBBBDDK.......................KDDBBBBBBSSSBDK.",
    ".KDBBBBBBBBBBBDDK.......................KDDBBBBBBDBBBDK.",
    ".KDBBBBDBAAAADDK.........................KDDAAAABDBBBDK.",
    ".KDDDDDDBAAAADDK.........................KDDAAAABDDDDDK.",
    "..KKKKKKKKKKKKK...........................KKKKKKKKKKKK.."
  ] };

  const clump = { x: 18, y: -3, rows: [
    "........KKK......",
    ".....KKKWWWKKK...",
    "....KWWWWWWWWWK..",
    "...KWWWWWWWWWWWK.",
    "..KWWWWWWWWWWWWWK",
    ".KWWWWWWWWWWWWWWK",
    "KWWWWWWWWWWWWWWWK",
    "KWWWWWWWWWWWWWWK.",
    "KWWWWWWWWWWWWWSK.",
    ".KWWWWWCWWWCAASK.",
    "..KWWWCCCCCAASK..",
    "..KSSSAAAAASSSK..",
    "...KSSSSSSSSSK...",
    "....KKKSSSKKK....",
    ".......KKK......."
  ] };

  const ring = { x: -12, y: -4, rows: [
    "........zzzzzzzzz........",
    "....zzzzXXXXXXXXXzzzz....",
    "..zzXXX...........XXXzz..",
    ".Xz...................zX.",
    "Xz.....................zX",
    ".Xz...................zX.",
    "..zzXXX...........XXXzz..",
    "....zzWWWWWWWWXXXzzzz....",
    "........zzzzzzzzz........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 12, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    paint(river);
    paint(stone);
    const age = t - 12;
    if (t < 25) {
      const y = Math.round(.22 * Math.max(age, 0) ** 2);
      paint(clump, age > 0 ? Math.round(2 * Math.sin(age / 3)) : 0, y);
    }
    for (const start of [24, 32]) {
      const f = (t - start) / 21;
      if (f >= 0 && f < 1) stretch(ring, 0, 0, .24 + f, .4 + .67 * f, 27, 40);
    }
    if (t >= 25 && t < 35) for (const s of [-1, 1]) {
      const k = t - 25;
      const y = 39 - Math.round(6 * Math.sin(k * Math.PI / 10));
      disk(27 + s * k, y, 2, "z");
    }
    if (t > 50) stretch(clump, 26, 2, (t - 50) / 14, (t - 50) / 14);
    return canvas;
  };
})();
return snowbridge_16bit;
},
function(){
const stereoscope_16bit = (() => {
  // 立体写真ビューア　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", F: "#fff2ce",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const disc = { x: 3, y: -1, rows: [
    "...................KKKKK...................",
    "...............KKKKAAAAAKKKK...............",
    "............KKKAAAAFFFFFAAAAKKK............",
    "...........KAAAFFFFFFFFFFFFFAAAK...........",
    ".........KKAAFFFFFBBBBBBBFFFFFAAKK.........",
    "........KAAFFFFBFFBaaaaaBFFBFFFFAAK........",
    ".......KAFFFFBBaBFBaaadaBFBaBBFFFFAK.......",
    "......KAFFFBBaaaaFBaddaaBFBaaaBBFFFAK......",
    ".....KAFFFBaaadaaBBdaaaaBBaaaaaaBFFFAK.....",
    "....KAFFFFFBaadaaaBaaaaaBBddddaaFFFFFAK....",
    "....KAFFBFFBadaaaaBBBBBBBaaaaaaBFFBFFAK....",
    "...KAFFBaBBFBdaaaBFCCCCCFBaaaaaFBBaBFFAK...",
    "..KAFFFBaaaBBaaBCCCCCCCCCCCBaaBBaaaaFFFAK..",
    "..KAFFBaadaaaBFCCCCFFFFFCCCCFBaddaaaBFFAK..",
    "..KAFFBaadaaaFCCCFFFFFFFFFCCCFBaaddaaFFAK..",
    ".KAFFBaaadaaBCCCFFFFBBBFFFFCCCBaaaaaaBFFAK.",
    ".KAFFFBaadaaCCCFFFBBBBBBBFFFCCCBaaaaBFFFAK.",
    ".KAFFFFFBaaBCCFFFBBBFFFBBBFFFCCBaaBFFFFFAK.",
    "KAFFBBBBBBBFCCFFBBFFFFFFFBBFFCCFBBBBBBBFFAK",
    "KAFFBaaaaaBCCFFFBBFFFSFFFBBFFFCCBadaaaBFFAK",
    "KAFFBadaaaBCCFFBBFFFSSSFFFBBFFCCBaadaaBFFAK",
    "KAFFBaadaaBCCFFBBFFSSSSSFFBBFFCCBaadaaBFFAK",
    "KAFFBaadaaBCCFFBBFFFSSSFFFBBFFCCBaaadaBFFAK",
    "KAFFBaaadaBCCFFFBBFFFSFFFBBFFFCCBaaaaaBFFAK",
    "KAFFBBBBBBBFCCFFBBFFFFFFFBBFFCCFBBBBBBBFFAK",
    "KBAFFFFFBBaBCCFFFBBBFFFBBBFFFCCBaBBFFFFFABK",
    ".KAFFFBBaaaaCCCFFFBBBBBBBFFFCCCBadaBBFFFAK.",
    ".KAFFBaaaaaaBCCCFFFFBBBFFFFCCCBaadaaaBFFAK.",
    ".KBAFFBaddaaaFCCCFFFFFFFFFCCCFBaadaaaFFABK.",
    "..KAFFBaaaddaBFCCCCFFFFFCCCCFBaaadaaBFFAK..",
    "..KAFFFBaaaaBaBBCCCCCCCCCCCBBaBaaaaaFFFAK..",
    "..KBAFFBaaBFBaaaBBFCCCCCFBBaadaFBaaBFFABK..",
    "...KBAFFBFFBaaaaaaBBBBBBBaaaadaBFFBFFABK...",
    "....KAFFFFFBaddddaBaaaaaBBaadaaaFFFFFAK....",
    "....KBAFFFBaaaaaaBBaaaadBBaadaaaBFFFABK....",
    ".....KBAFFFBaaaaaFBaaddaBFBaaaaBFFFABK.....",
    "......KBAFFFFBaaBFBadaaaBFBaaBFFFFABK......",
    ".......KBAAFFFFBFFBaaaaaBFFBFFFFAABK.......",
    "........KBBAAFFFFFBBBBBBBFFFFFAABBK........",
    ".........KKBAAAFFFFFFFFFFFFFAAABKK.........",
    "...........KBBBAAAAFFFFFAAAABBBK...........",
    "............KKKBBBBAAAAABBBBKKK............",
    "...............KKKKBBBBBKKKK...............",
    "...................KKKKK..................."
  ] };

  const box = { x: -2, y: 14, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "...KKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK......",
    "..KKKKMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMKKK.....",
    ".KKKMMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMKKKKKK.",
    "KKKMEEERPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPREEEMKKKKKK",
    "KKMEEERPPWWWWWWWWWWPPPPPPPPPPPPPPPPPPPPPPPPPREEEMMMMKK",
    "KKMEERPPPWWWWWWWWWWPPPPPPPPPPPPPPPPPPPPPPPPPPREEMMMMKK",
    "KKMERRPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPRREMMMMKK",
    "KKMERRRPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPRRREMMMMKK",
    "KKMERREEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEREMMMMKK",
    "KKMERREEEEEDDDDDEEEEEEEEEEEEEEEEEEEEDDDDDEEEEEREMMMMKK",
    "KKMERRRRBBBBBBBBBDDRRRRRRRRRRRRRRBBBBBBBBBDDRRREMMMMKK",
    "KKMERRRBBBBBBBBBBBDDRRRRRRRRRRRRBBBBBBBBBBBDDRREMMMMKK",
    "KKMERRBSSSSbbbbbBBBDDRRRRRRRRRRBSSSSbbbbbBBBDDREMMMMKK",
    "KKMERBSSSbcccccbbbBBDDRRRRRRRRBSSSbcccccbbbBBDDEMMMMKK",
    "KKMEBBSScdddddcccbbBBDMMMMMMMBBSScdddddcccbbBBDEMMMMKK",
    "KKMEBSScddnWWaaaccbaBDDMMMMMMBSScddnWWaaaccbaBDDMMMMKK",
    "KKMEBBScddWWWaaaaabbBDDRRRRRRBBScddWWWaaaaabbBDDMMMMKK",
    "KKMKBBccdWWWaaaaaaabBDDKRRRRKBBccdWWWaaaaaaabBDDMMMMKK",
    "KKMKBBccWWWaaaaaaaabaDDKRRRRKBBccWWWaaaaaaaabaDDMMMMKK",
    "KKMKBBccWWaaaaaaaaaaaDDKMMMMKBBccWWaaaaaaaaaaaDDMMMMKK",
    "KKMKBBaccaaaaaaadaaaaDDKMMMMKBBaccaaaaaaadaaaaDDMMMMKK",
    "KKMKDBBccaaaaaadddaaDDDKRRRRKDBBccaaaaaadddaaDDDMMMMKK",
    "KKMEKDBaccaaaadddddaDDKRRRRRRKDBaccaaaadddddaDDKMMMMKK",
    "KKMEKDDaabaaaaadddaaDDKRRRRRRKDDaabaaaaadddaaDDKMMMMKK",
    "KKMEEKDDaaaaaaaadaaDDKMMMMMMMMKDDaaaaaaaadaaDDKEEMKKKK",
    "KKMEEKKDDaaaaaaaaaDDKKMMMMMMMMKKDDaaaaaaaaaDDKKEEMKKK.",
    "KKMEEEKKDDDDaaaDDDDKKRRRRRRRRRRKKDDDDaaaDDDDKKEEEMKK..",
    "KKMEEEEKKKKDDDDDKKKKEEEEEEEEEEEEKKKKDDDDDKKKKEEEEMKK..",
    "KKMEEEEEEKKKKKKKKKEEEEMMMMMMMEEEEEKKKKKKKKKEEEEEMKKK..",
    "KKMEEEEEEEEKKKKKEEEEEMKKKKKKKMEEEEEEKKKKKEEEEEEEMKK...",
    "KKKMEEEEEEEEEEEEEEEEEMKKKKKKKMEEEEEEEEEEEEEEEEEMKKK...",
    ".KKKMEEEEEEEEEEEEEEEMKKK...KKKMEEEEEEEEEEEEEEEEKKK....",
    "..KKKMEEEEEEEEEEEEEMMKK.....KKMMEEEEEEEEEEEEEEMKK.....",
    "...KKKMMMMMMMMMMMMMMKKK.....KKKMMMMMMMMMMMMMMMKKK.....",
    "....KKKKKKKKKKKKKKKKKK.......KKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKK.........KKKKKKKKKKKKKKKKK......."
  ] };

  const lever = { x: 45, y: 20, rows: [
    "..KKKKKK..",
    ".KDBBBBDK.",
    "KDAWWWWADK",
    "KDSWWWWBDK",
    "KDSSSSSBDK",
    "KDBSSSBBDK",
    "KDDBBBBDDK",
    ".KDDDDDDK.",
    "..KKKKKK.."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const pull = pulse(t, 6, 18, 23, 35);
    const click = pulse(t, 13, 19, 47, 48);
    tilt(disc, 24, 20, click * Math.PI / 6);
    paint(box);
    paint(lever, 0, Math.round(12 * pull));
    if (t >= 18 && t < 28) {
      const r = Math.round(4 * pulse(t, 17, 20, 22, 28));
      shine(9, 32, r);
      shine(34, 32, r);
    }
    return canvas;
  };
})();
return stereoscope_16bit;
},
function(){
const lootchoice_16bit = (() => {
  // 報酬を選ぶ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", V: "#154336", U: "#4db349",
    L: "#adec55", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const jewel = { x: -1, y: 8, rows: [
    ".....KKKKKKKKK.....",
    "....KaaaaaaaaaK....",
    "...KannnnccccbaK...",
    "...KnWWWcdccccbK...",
    "..KanWWWdddcccbaK..",
    ".KannnncdddccccbaK.",
    ".KannnndddddcccbaK.",
    "KannnnnnnnnnnnncbaK",
    ".KabccdddddddccbaK.",
    ".KabbcdddddddcbbaK.",
    "..KabbcdddddcbbaK..",
    "...KabcdddddcbaK...",
    "...KaabcddddbbaK...",
    "....KabbdddbbaK....",
    ".....KabdddbaK.....",
    ".....KaabdbaaK.....",
    "......KabdbaK......",
    ".......KabaK.......",
    ".......KaaaK.......",
    "........KaK........",
    ".........K........."
  ] };

  const coin = { x: 17, y: 8, rows: [
    ".......KKKKK.......",
    ".....KKGGGOOKK.....",
    "...KKGGGGGGGOOK....",
    "..KGGYYYYYYGGGOK...",
    "..KGWWWYJJJYYGOOK..",
    ".KGGWWWJYJYJYYGOK..",
    ".KGYYYJYJYJYJYGOOK.",
    ".KGGYYYYYYYGGYYOOK.",
    "KGGGYJYJYYYJGJYGOHK",
    "KHGGYYYYYYYYGGYOOHK",
    "KHGGYGJJYYYJJGYOOHK",
    "KHGGYYGJYYYJGYYOOHK",
    "KHOGJYGGJYJJGYJOOHK",
    ".KHGGYYGJJJGYYOOHK.",
    ".KHOOJYYGJGYYJOOHK.",
    "..KHOOJJYYYJJOOHK..",
    "..KHHOOOJJJOOOHHK..",
    "...KHHHOOOOOHHHK...",
    "....KHHHHHHHHHK....",
    ".....KKKHHHKKK.....",
    "........KKK........"
  ] };

  const berry = { x: 35, y: 4, rows: [
    "...............KKK.",
    "...........KKKKVVVK",
    "........KKKVVVVUUVK",
    ".......KHHKVVUUUVK.",
    ".......KHHVVUUUUVK.",
    ".......KHHVUUUUVK..",
    "......KKKVUUUVVVK..",
    "....KKRRVVVEVKKK...",
    "...KRRVVLLLVVVKK...",
    "..KRVVLLLLLLLVVVK..",
    ".KRRPVVVLLLVVRREK..",
    ".KRPPPVVVVPPRRREEK.",
    ".KRRWWWVVVPRRRREEK.",
    "KRRRWWWPVPPRRRRREK.",
    "KMRRWWWPPRRRRRREEMK",
    "KMRRRRRRRRRRRRREEMK",
    "KMRRRRRRRRRRRRREEMK",
    ".KERRRRRRRRRRREEEK.",
    ".KMERRRRRRRRREEEMK.",
    ".KMMEERRRRREEEEMMK.",
    "..KMMEEEEEEEEEMMK..",
    "...KMMMEEEEEMMMK...",
    "....KMMMMMMMMMK....",
    ".....KKKMMMKKK.....",
    "........KKK........"
  ] };

  const finger = { x: 10, y: 26, rows: [
    ".......KKKKK...........",
    "......KSSSSSK..........",
    "......KSWWWSK..........",
    "......KSWWWSK..........",
    "......KSWWWSSK.........",
    "......KSWWWWSK.........",
    "...KK.KSWWWWSKK........",
    ".KKSSKKSWWWWSSSKKKK....",
    "KSSSSSKSWWWWAWWSSSSK...",
    "KSWWWSSSWWWWAWWWAWWSK..",
    "KSWWWWSSWWWWAWWWAWWWSK.",
    "KSWWWWWWWWWWAWWWAWWWWSK",
    ".KSWWWWWWWWWWWWWAWWWWSK",
    ".KSSWWWWWWWWWWWWWWWWSK.",
    "..KSSWWWWWWWWWWWWWWWSK.",
    "...KSWWWWWWWWWWWWWWSSK.",
    "....KSWWWWWWWWWWWWWSSK.",
    "....KSSWWWWWWSSSSSSSK..",
    "....KBSSSSSSSSSSSSSSK..",
    "....KBGGGGGGGGGGGGBK...",
    "....KBGGGGGGGGGGGGBK...",
    "....KBSAAAAAAAAASSBK...",
    ".....KBSSSSSSSSSSBK....",
    "......KBBBBBBBBBBK.....",
    ".......KKKKKKKKKK......"
  ] };

  const frameGold = { x: -4, y: 4, rows: [
    "....KKKKKKKKKKKKKKKKK....",
    "...KHHHHHHHHHHHHHHHHHK...",
    "..KHGGGGGGGGGGGGGGGGGHK..",
    ".KHGYYYYYYYYYYYYYYYYYGHK.",
    "KHGYYKKKKKKKKKKKKKKKYYGHK",
    "KHGYK...............KYGHK",
    "KHGYK...............KYGHK",
    "KHGYK...............KYGHK",
    "KHGYK...............KYGHK",
    "KHGYK...............KYGHK",
    "KHGYK...............KYGHK",
    "KHGYK...............KYGHK",
    "KHGYK...............KYGHK",
    "KHGYK...............KYGHK",
    "KHGYK...............KYGHK",
    "KHGYK...............KYGHK",
    "KHGYK...............KYGHK",
    "KHGYK...............KYGHK",
    "KHGYK...............KYGHK",
    "KHGYK...............KYGHK",
    "KHGYK...............KYGHK",
    "KHGYK...............KYGHK",
    "KHGYK...............KYGHK",
    "KHGYYKKKKKKKKKKKKKKKYYGHK",
    ".KHGYYYYYYYYYYYYYYYYYGHK.",
    "..KHGGGGGGGGGGGGGGGGGHK..",
    "...KHHHHHHHHHHHHHHHHHK...",
    "....KKKKKKKKKKKKKKKKK...."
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
    const pick = pulse(t, 35, 40, 59, 67);
    const hop = Math.round(7 * Math.sin(Math.PI * pulse(t, 38, 47, 48, 57)));
    const seek = pulse(t, 2, 12, 16, 25);
    const left = pulse(t, 24, 34, 60, 71);
    const x = Math.round(19 * seek - 18 * left);
    if (pick) stretch(frameGold, 8, 18, pick, pick);
    paint(jewel, 0, -hop);
    paint(coin);
    paint(berry);
    paint(finger, x + 6, 3 + Math.round(Math.sin(t * Math.PI / 9) * 2) - Math.round(3 * pick));
    if (pick > .75) shine(1, 6, 3 + Math.round(Math.sin(t * Math.PI / 4)), "Y");
    return canvas;
  };
})();
return lootchoice_16bit;
},
function(){
const wordwrap_16bit = (() => {
  // 折り返して表示　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", H: "#733828", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", a: "#202e63", b: "#2a56ae", d: "#64ceff",
    n: "#bcf4ff", o: "#ff6b22"
  };

  const input = { x: -1, y: 4, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK....",
    "...KBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABK...",
    "..KBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBK..",
    ".KBSSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaSSBBK.",
    "KDSSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaSSBDK",
    "KDSSaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaSBDK",
    "KDSSaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaSBDK",
    "KDSSaabbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbaaSBDK",
    "KDSSaabaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabaaSBDK",
    "KDSSaaaaaannnnnnnnnnnnnnnnnnnnnnnndaaaaaaaaaSBDK",
    "KDSSaaaaadnnnnnnnnnnnnnnnnnnnnnnnnddaaaaaaaaSBDK",
    "KDSSaaaaadddddddddddddddddddddddddddaaaaaaaaSBDK",
    "KDSSaaaaadddddddddddddddddddddddddddaaaaaaaaSBDK",
    "KDSSaaaaaadddddddddddddddddddddddddaaaaaaaaaSBDK",
    "KDSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaSBDK",
    "KDSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaSBDK",
    "KDSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaSBDK",
    "KDSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaSBDK",
    "KDSSaaaaaannnnnnnnnnnnnnnnnnnnnnnnnnnnnndaaaSBDK",
    "KDSSaaaaadnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddaaSBDK",
    "KDSSaaaaadddddddddddddddddddddddddddddddddaaSBDK",
    "KDSSaaaaadddddddddddddddddddddddddddddddddaaSBDK",
    "KDSSaaaaaadddddddddddddddddddddddddddddddaaaSBDK",
    "KDSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaSBDK",
    "KDSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaSBDK",
    "KDSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaSBDK",
    "KDSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaSBDK",
    "KDSSaaaaaannnnnnnnnnnndaaaaaaaaaaaaaaaaaaaaaSBDK",
    "KDSSaaaaadnnnnnnnnnnnnddaaaaaaaaaaaaaaaaaaaaSBDK",
    "KDSSaaaaadddddddddddddddaaaaaaaaaaaaaaaaaaaaSBDK",
    "KDSSaaaaadddddddddddddddaaaaaaaaaaaaaaaaaaaaSBDK",
    "KDSSaaaaaadddddddddddddaaaaaaaaaaaaaaaaaaaaaSBDK",
    "KDSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaSBDK",
    "KDSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaSBDK",
    "KDSSaabaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabaaSBDK",
    "KDSSaabbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbaaSBDK",
    "KDSSaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaSBDK",
    "KDBSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaSBBDK",
    ".KDBSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaSBBDK.",
    "..KDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDK..",
    "...KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK...",
    "....KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const tip = { x: -1, y: -9, rows: [
    ".........K.",
    "........KHK",
    ".......KHHK",
    "......KHOHK",
    ".....KHGOHK",
    "....KHGYYHK",
    "...KHGYYYHK",
    "..KHOYYYOHK",
    ".KHOYYYGOHK",
    "KHOYYYGGOHK",
    ".KHYYGGGOHK",
    "..KHOGGGOHK",
    "...KHGGGOHK",
    "....KHGGOHK",
    ".....KHGOHK",
    "......KHOHK",
    ".......KHHK",
    "........KHK",
    ".........K."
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
    const phase = (t + 25) % 60;
    const bend = pulse(phase, 7, 23, 31, 39);
    const insert = pulse(phase, 30, 39, 49, 58);
    paint(input);
    const over = Math.round(13 * (1 - Math.max(bend, insert)));
    if (over > 0) {
      stroke(37, 25, 40 + over, 25, 6, "b");
      stroke(37, 25, 40 + over, 25, 4, "d");
      stroke(37, 24, 40 + over, 24, 2, "n");
    }
    if (bend > 0) {
      const height = Math.round(10 * Math.min(1, bend * 2));
      const left = Math.round(37 * Math.max(0, 2 * bend - 1));
      const x = 50 - left;
      for (const [c, w] of [["H", 7], ["o", 5], ["G", 3]]) {
        stroke(39, 25, 50, 25, w, c);
        stroke(50, 25, 50, 25 + height, w, c);
        stroke(50, 25 + height, x, 25 + height, w, c);
      }
      if (left > 6) paint(tip, x - 5, 25 + height);
    }
    if (insert) {
      const x = Math.round(8 + 16 * insert);
      stroke(x, 34, x + 13, 34, 5, "d");
      stroke(8, 34, x, 34, 5, "n");
    }
    return canvas;
  };
})();
return wordwrap_16bit;
}
]);
