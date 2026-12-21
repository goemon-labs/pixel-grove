window.pixelBatch("141-16bit",[
function(){
const detective_16bit = (() => {
  // 虫眼鏡の探偵　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", C: "#daeaff", W: "#fffefd",
    P: "#ff8980", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", I: "#ffdf9e",
    Q: "#0b5263", X: "#3bd7bf", n: "#bcf4ff", s: "#f39964",
    t: "#ffdab3"
  };

  const sleuth = { x: -4, y: -2, rows: [
    "...................KKKKKKK.......................",
    ".................KKKKKKKKKKK.....................",
    "............KKKKKKKKJJJJJKKKKKKK.................",
    "..........KKKKKKKKJHJJJJJHJKKKKKKKK..............",
    "........KKKKKOOOOOHHHHHHHHHOJJJKKKKK.............",
    ".......KKKKOOOOOOOOHHHHHHHOOOOJJJJKKKK...........",
    "......KKKOOOOTTTTTTHHHHHOOHHOOOOJJJKKKK..........",
    ".....KKKOOOTTTTTTTHHHTTTTTHHHOOOOJJJJKKK.........",
    "....KKKOOOTTTTTTTTHHTTTTTTTHHOOOOOJJJJKK.........",
    "....KKOOOOTTTTTTTHHHTTTTTTTHHHOOOOOJJJKKK........",
    "....KKOOOOTTTTTTTHHTTTTTTTTOHHOOOOOJJJJKK........",
    "...KKKOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.......",
    "...KKHOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK.......",
    "...KKHOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKK.....",
    ".KKKKHJHHHHTTTTTTTTTTTTTTTHHHHHHHHHHHHHHHKKKKK...",
    "KKKKHHHTTTJJJJJTTTTTTTTTTTTTTTTTTTTTTTTTTHHKKKKK.",
    "KKHHTTTTTJOOOOJJTTTTTTTTTTTTTTTTTTTTTTTTTTTHHKKKK",
    "KKHHHTTTHOOOOOOJHTHHHHHHHHHHHHHHTTTTTTTTTTTTTHHKK",
    "KKKHHHHTHOOOOOOJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    ".KKHHHHHHOOOOOOJHJJJJJJJJJJJJJHHHHHHHHHHHHHHHKKK.",
    ".KKKHHHHHOOOOOOJHJJJJJJJJJJJJJJHHHHHHHHHHHHKKKK..",
    "..KKHHHHHOOOOOOJHHJJJJJJJJJHHHHHHtttttHHKKKKKK...",
    "..KKKHHHHJOOOOJJHHHHHHHHHHHHHHHtttKKKttsKKKK.....",
    "...KKHDJJHJJJJJHHHHHHHHHHHtttttttKKWWKttKK.......",
    "...KKKDDJJHHHHHHHHHHtKKWWKtttttttKKWWKttKK.......",
    "....KKKDJJHHJJsHHHHttKKWWKtttttttKKKKKttKK.......",
    ".....KKDDJHJJJsHHHHttKKKKKtttttttKQQQKtKKK.......",
    ".....KKDDDJJJJsHHHtttKHHHKttttttttKKKttKK........",
    ".....KKKDDDJJJJsHHttttKKKttttttttttttttKK........",
    "......KKKDDDDJJJHttPPPPtttttttttttttttKKK........",
    ".......KKKDDDDDJJstPPPPtttttHHHHtttttKKK.........",
    ".......KKKKDDDDDDDsstttttttttttttttHHKKKK........",
    "......KKKKKKDDDDDDDDstttttttttttttIIIIIKK........",
    ".....KKKOOOOODDDDDDDDDDDstttttDDIIIIIIHKK........",
    "....KKKOIIIIIIIODDDDDDDDDDDDDIIIIIIIIHHKKK.......",
    "....KKHTTTTTTTTOHIIIDDDDDTTTTIIIIIITTTHHKKK......",
    "....KKHTTTTTTTTOHTIIIIIIITTTTIIIIIITTTTHHKK......",
    "....KKHTTTTTTTTOHTTIIIIIIITTTIIIIIIIITTHHKKK.....",
    "....KKHTTTTTTTTOHTTTTIIIIITTIIIIIIIITTTTHHKK.....",
    "....KKHTTTTTTTTOHTTTTTIIIIITIIIIIITTTTTHHKKK.....",
    "....KKHTTTTTTTTOHTTTTTTTIIITIIIITTTTTTHHKKK......",
    "....KKHTTTTTTTTOHTTTTTGGGGGGGITTTTTTTHHKKK.......",
    "....KKHOTTTTTTOOHHHHHHGJJJJJGHHHHHHHHHKKK........",
    "....KKKHOOsssssHHHHHHHGJJJJJGHHHHHHHHHKKK........",
    ".....KKKHsttttssTTTTTTGGGGGGGTTTTTTTTHHKK........",
    "......KKHsttttssHTTTTTTTHTTTTTTTTTTTTHHKKK.......",
    ".....KKKHHsssssHTTTTTTHHHTTTTTTTTTTTTHHHKK.......",
    ".....KKHHTHHHHHTTTTTTHHHKHTTTTTTTTTTTTHHKKK......",
    ".....KKHHHHHHHTTTTTHHHHKKHTTTTTTTTTTTTHHHKK......",
    ".....KKKKKKHHHHHHHHHHHjKKKHHHHHHHHHHHHHHHKK......",
    "......KKKKKKjJJJJHHHHHjKKKHHHHHHHHJJJHjKKKK......",
    "..........KKjJJJJJJJJHjKKKKjJJJJJJJJJHjKKK.......",
    "..........KKjJJJJJJJJHjKKKKjJJJJJJJJJHjKK........",
    "..........KKjHJJJJJJHHjKKKKjHJJJJJJJHHjKK........",
    "..........KKKjHHHHHHHjKKKKKKjHHHHHHHHjKKK........",
    "...........KKKjjjjjjjKKK..KKKjjjjjjjjKKK.........",
    "............KKKKKKKKKKK....KKKKKKKKKKKK..........",
    ".............KKKKKKKKK......KKKKKKKKKK..........."
  ] };

  const lens = { x: 18, y: 10, rows: [
    "..........KKKKKKK..........",
    ".......KKKKKKKKKKKKK.......",
    "......KKKKKHHHHHKKKKK......",
    ".....KKKHHHGGGGGHHHKKK.....",
    "....KKKHGGGGGGGGGGGHKKK....",
    "...KKKHGGGGHnnnHGGGGHKKK...",
    "..KKKHGGGnnnnnnnnnGGGHKKK..",
    ".KKKHGGGnnWWnnnnnnnGGGHKKK.",
    ".KKHGGGnnWWWnnnnnnnnGGGHKK.",
    ".KKHGGCnWWWnnnnnnnnnCGGHKK.",
    "KKKHGGCWWWnnnnnnnnnnCGGHKKK",
    "KKHGGHWWWnnnnnnnnnnnnHGGHKK",
    "KKHGGCWWnnnnnnnnnnnnnCGGHKK",
    "KKHGGCnnnnnnnnnnnnnnnCGGHKK",
    "KKHGGCCWWnnnnnnnnnnnCCGGHKK",
    "KKHGGHCWWnnnnnnnnnnnCHGGHKK",
    "KKKHGGCnnnnnnnnnnnnnCGGHKKK",
    ".KKHGGCCnnnnnnnnnnnCCGGHKK.",
    ".KKHGGGCCnnnnnnnnnCCGGGHKK.",
    ".KKKHGGGCCCCnnnCCCCGGGHKKK.",
    "..KKKHGGGCCCCCCCCCGGGHKKK..",
    "...KKKHGGGGHCCCHGGGGHKKK...",
    "....KKKHGGGGGGGGGGGHKKK....",
    ".....KKKHHHGGGGGHHHHKKK....",
    "......KKKKKHHHHHHOOHHKKK...",
    ".......KKKKKKKKKHOOtttKKK..",
    "..........KKKKKKHHtttttKKK.",
    "..............KKKtttttttKKK",
    "..............KKHtttttttHKK",
    "..............KKHtttttttHKK",
    "..............KKHHtttttHHKK",
    "..............KKKHHtttHHKKK",
    "...............KKKHHHHHHHKK",
    "................KKKHHHOHHKK",
    ".................KKKHHHHHKK",
    "..................KKKHHHHKK",
    "...................KKHHHHKK",
    "...................KKKKKKKK",
    "....................KKKKKK."
  ] };

  const bigEye = { x: 27, y: 18, rows: [
    ".KKKKKKK.",
    "KKKKKKWWK",
    "KKKKKWWWK",
    "KKKKKWWWK",
    "KKKKKWWWK",
    "KKKKKKKKK",
    "KKKKKKKKK",
    "KKKKKKKKK",
    "KKXXXXXKK",
    "KQXXXXXQK",
    ".KKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 10, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const lower = Math.max(0, Math.sin((t - 16) * Math.PI / 40));
    paint(sleuth);
    paint(lens, Math.round(5 * lower), Math.round(8 * lower));
    if (lower < 0.35) paint(bigEye, 0, Math.round(4 * lower));
    return canvas;
  };
})();
return detective_16bit;
},
function(){
const mimicflower_16bit = (() => {
  // 牙の花　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", G: "#ffbf2f",
    I: "#ffdf9e", F: "#fff2ce", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", Q: "#0b5263", o: "#ff6b22"
  };

  const stem = { x: -2, y: 13, rows: [
    "..................KKKKKKKKK.........................",
    ".................KKKKKKKKKKK........................",
    ".................KKNNLLNNNKK........................",
    "................KKKNNLLNNNKK........................",
    "................KKNNLLLNNNKK........................",
    "...............KKKNNLLNNNNKK........................",
    "...............KKNNLLLNNNNKK........................",
    "..............KKKNNLLNNNNNKK........................",
    "..............KKNNLLLNNNNNKK........................",
    ".............KKKNNLLNNNNNNKK........................",
    ".............KKNNLLLNNNNNKKK........................",
    "............KKKNNLLNNNNNNKKKKK......................",
    "............KKNNLLLNNNNNQQQKKKK.....................",
    "...........KKKNNLLNNNNNNNNNQQKKK....................",
    "..........KKKNNLLLNNNNNUUUUNNQKKK...................",
    ".........KKKQNNLLNNNNNNNUUUUNNQKKK..................",
    "........KKKQNNLLLNNNNNNNNNUUUNNQKKK.................",
    "........KKQNNNLLNNNNNNQQNNNNUUNNQKK.................",
    ".......KKKQNNNLLNNNNNKKQQQNNNUUNQKKK................",
    ".......KKQNNNNNNNNNNNKKKKQQNNUUUNQKK................",
    ".......KKQNNNNNNNNNNKKKKKKQQNNUUNQKK................",
    "......KKKQNNNNNNNNNNKK..KKKQNNUUNQKKK...............",
    "...KKKKKQNUNNNNNNNNKKK...KKQQNNUUNQKK........KKKKKK.",
    "..KKKKKKQNUNNNNNNNNKK....KKKQNNUUNQKKKKKKKKKKKKKKKKK",
    "..KKNNKKQNUNNNNNNNKKK.....KKQNNUUNQKKKKKKKKKKKVVVVKK",
    ".KKKNNNNNNUNNNNNNNKK.....KKKQNNUUNQKKKVVVVVVVUUUUVKK",
    ".KKNNNNNNNNNNNQQKKKK.....KKQQNNUUNVVVVVUUUUUUUUUVKKK",
    "KKKNNNNNNNNNNNNQKKK.....KKKQNNUUNVVUUUUUUULLLUUVVKK.",
    "KKNNNNNNNNNNNNNQQKKKK.KKKKQQNNUUVVUUUULLLLUUUUVVKKK.",
    "KKNNNNNNNNNNUUNNQQKKKKKKKQQNNUUVVUULLLUUUUUUUVVVKK..",
    "KKKKKNNNNNNNUUNNNQQQKKKQQQNNNUVVUUUUUUUUUUUVVVVKKK..",
    ".KKKKKKKKNNNNUUNNNNQQQQQNNNNVVUUUUUUUUUUUUVVVVVKK...",
    "....KKKKKKKQNNUUUNNNNNNNNNUVVUUUUUUUUUUUUVVVVVKKK...",
    "........KKKKQNNUUUUNNNNNUUVVUUUUUUUUUVVVVVVVVVKK....",
    "..........KKKQNNUUUUUUUUUVVUUUUVVVVVVVVVVVVVVKKK....",
    "...........KKKQQNNNUUUUUVVVVVVVVVVVVVVVVVVVVKKK.....",
    "............KKKKQQQNNNNNQQVVVVVVVVVVVVVVVVKKKK......",
    ".............KKKKKKQQQQQKKKKKKVVVVVVVVVVKKKKK.......",
    "...............KKKKKKKKKKKKKKKKKKKVVVVKKKKK.........",
    "..................KKKKKKK....KKKKKKKKKKKK...........",
    ".................................KKKKKK............."
  ] };

  const jaw = { x: 12, y: 16, rows: [
    "......KKKKKKKK.......................",
    ".KKKKKKKKKKKKKKK.....................",
    "KKKKKKKMMMMMMKKKKKKKK................",
    "KKMMMMMMMMMMMMMKKKKKKK...............",
    "KKKMoooMMMMMMMMMMKKWKKK..............",
    ".KKMMoooooooMMMMMMWWKKKKK....KKK.....",
    ".KKKMoooooooooooMWWWMMKKKKK.KKKKK....",
    "..KKMMooooooooooWWWWMMMMKKKKKKWKK....",
    "..KKKMoooooooooWWWWWoMMMMMKKKWWKK....",
    "...KKMMoooooooWWWWWWWooMMMMMWWWKKK...",
    "...KKKMMoooooWWWWWWWWoooooMWWWWKKKKK.",
    "....KKKMoooooooWWWWWWoooooWWWWWWMKKKK",
    ".....KKMMooooooooWWWWooooWWWWWWWMMMKK",
    ".....KKKMooooooooooWWoooWWWWWWWWoMKKK",
    "......KKMMooGGGooooooooWWWWWWWWWMMKK.",
    "......KKKMooGGGGGGoooooooooWWWWWMKKK.",
    ".......KKMMoooGGGGGGGGoooooooooMMKK..",
    ".......KKKMMMooooGGGGGGGooooooMMKKK..",
    "........KKKKMMMooooooGGGoooooMMMKK...",
    ".........KKKKKKMMMooooooMMMMMMMKKK...",
    "...........KKKKKKMMMMMMMMMMMKKKKK....",
    "..............KKKKKKMMMMKKKKKKKK.....",
    "................KKKKKKKKKKKKK........",
    "...................KKKKKK............"
  ] };

  const cap = { x: 1, y: -2, rows: [
    "..........................KKKKKK.....................",
    ".....................KKKKKKKKKKKKKKK.................",
    "..................KKKKKKKKKMMMMKKKKKKKKK.............",
    ".................KKKKKMMMMMMMooooooKKKKKKKK..........",
    "................KKKMMMoooooooGGGoooooMMKKKKK.........",
    ".KKKK..........KKKMMMooooGGGGGGGGGGooooMMMKKK........",
    "KKKKKKKK......KKKMMMoGGGGGGGFFFGGGGGGGoooMMKKK.......",
    "KKVVKKKKKKK...KKMMMGGGGGGGGFFFFFGGGGGGGGoooMKKK......",
    "KKKVVVVKKKKKKKKKMooGGGGGGGFFFFFFFGGGGooooooooKKK.....",
    ".KKVVVVVVVKKKKKMooGGGGGGGGFFFFFFFoooooooooooooKKK....",
    ".KKKVUVVVVVVVKMoooGGGGGGGGFFFFFFFooooooIoooooooKKK...",
    "..KKVVUUVVVVVVVoooGGGGGooooFFFFFooooooIIIooooooMKKK..",
    "..KKKVVUUUVVVVVVoGGGGGooooooFFFooooooIIIIIooooooMKK..",
    "...KKKVVUUUUVVVVoGGGGoooooooooooooooooIIIoooooooMKKK.",
    "....KKVVVUUUUUVVVGGooooooooooooooooooooIoooooooooMKK.",
    "....KKKVVUUUUUUVVVoooooooooooooooooooooooooooooooMKK.",
    ".....KKKVVUUUUUVVVooooooooooooooooooooooooooooooooKKK",
    "......KKVVVUUUUUVVVooooooooooooMMMMMMWWWMMMWWWWWWMMKK",
    "......KKKVVVUUUUUVVMMMMMMMMMMMMMMWWWWWWWMMMWWWWWWMMKK",
    "....KKKKKVVVVUUUUUVVMMMMMMMWWWMMMMWWWWWKKKKKWWWWKKKKK",
    "..KKKKKKKVVVUUUUUUVVVMMWWWWWWWMMMMWWWWWKKKKKWWWWKKKK.",
    ".KKKKVVVVVUUUUUUUUUVVMMMWWWWWWKKKKKWWWWKK.KKWWWKKK...",
    ".KKVVVVVVUUUUUUUVVVVVVMMMWWWWWKKKKKKWWWKK.KKKWWKK....",
    ".KKKVVVVUUUVVVVVVVVVVKKKKKWWWKKK..KKWWKKK..KKWKKK....",
    "..KKVVVVVVVVVVVVVVVKKKKKKKWWWKK...KKKWKK...KKKKK.....",
    "..KKKVVVVVVVVVVVVKKKKK..KKKWWKK....KKKKK....KKK......",
    "...KKKVVVVVVVVVKKKKK.....KKKWKK.....KKK..............",
    "....KKKVVVVVVKKKKK........KKKKK......................",
    ".....KKVVVVKKKKK...........KKK.......................",
    ".....KKKVKKKKK.......................................",
    "......KKKKKK.........................................",
    ".......KKK..........................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
    const t = frame % 40;
    const snap = [0.08,0.3,0.75,1,1,1,1,0.9,0.8,0.72,0.62,0.5,0.36,0.21,0.1][t - 7] || 0;
    const bob = t > 9 && t < 20 ? Math.round(2 * Math.sin((t - 10) * Math.PI / 3)) : 0;
    bend(stem, (_, y) => bob * (50 - y) / 30);
    tilt(jaw, 17, 20, -0.18 * snap, bob, 0);
    tilt(cap, 17, 20, 0.31 * snap, bob, 0);
    return canvas;
  };
})();
return mimicflower_16bit;
},
function(){
const owl_16bit = (() => {
  // 夜ふかしのフクロウ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce"
  };

  const owl = { x: -2, y: -2, rows: [
    "..............................................KKK.........",
    ".....KKK....................................KKKKKK........",
    "....KKKKKK............KKKKKKKKKKK..........KKKKHKK........",
    "....KKHKKKKK......KKKKKKKKKKKKKKKKKKK....KKKKHHHKK........",
    "....KKHHHKKKKK.KKKKKKKKJJJJJJJJJKKKKKKKKKKKKHHHHKK........",
    "....KKKHHTHKKKKKKKKOOOOOOOOOOOOOJJJJKKKKKKHHHTHHKK........",
    ".....KKHHTTTHKKKOOOOOOOOOOOOOOOOOOOJJJJKKHHHTTHHKK........",
    ".....KKHHHTTTHOOOOOOOOOOOOOOOOOOOOOOOJJHHHHTTHHKKK........",
    ".....KKKHHTTTTTHOOOOOOOOOOOOOOOOOOOOOOHHHTTTTHHKK.........",
    "......KKHHHHTTTTHHOOOOOOOOOOOOOOOOOOHHHHTTTTHHHKK.........",
    "......KKHHHHHHTTTTHHOOOOOOOOOOOOOOOHHFFFFFTTHHHKK.........",
    "......KKHHHHHHHHHTIFFFFFOOOOOOOOOOOFFFFFFFFFHHHKK.........",
    "......KKOHHHHHHIFFFFFFFFFFFOOOOOOOOFFFFFFFFFFFHKK.........",
    ".....KKKOHHHHIIFFFFFFFFFFFFFOOOOOOOOFFFFFFFFFFFKKK........",
    ".....KKHOHHHIIFFFFFFFFFFFFFOOOOOOOOOOFFFFFFFFFFIKK........",
    ".....KKOOOHIIFFFFFFFFFFFFFOOOOOOOOOOOFFFFFFFFFFFKKK.......",
    "....KKKOOOIIFFFFFFFFFFFFFFFOOOOOOOOOFFFFFFFFFFFFIKK.......",
    "....KKHOOIIIFFFFFFFFFFFFFFFOOOOOOOOOFFFFFFFFFFFFFKKK......",
    "....KKHJOIIIFFFFFFFFFFFFFFFFOOOOOOOFFFFFFFFFFFFFFIKK......",
    "....KKHJIIIFFFFFFFFFFFFFFFFFFOOOOOOFFFFFFFFFFFFFFIKK......",
    "....KKHJIIIFFFFFFFFFFFFFFFFFFOOOOOOFFFFFFFFFFFFFFIKK......",
    "....KKHJIIIFFFFFFFFFFFFFFFFFFIOOOOFFFFFFFFFFFFFFFIKK......",
    "....KKKHIIIIFFFFFFFFFFFFFFFFFIIOOOFFFFFFFFFFFFFFIIKK......",
    ".....KKHIIIIFFFFFFFFFFFFFFFFFFIOOFFFFFFFFFFFFFFFIKKK......",
    ".....KKHHIIIFFFFFFFFFFFFFFFFFFIIHHHHHFFFFFFFFFFIIKK.......",
    ".....KKKHIIIIFFFFFFFFFFFFFFHGGGGGGGGFFFFFFFFFFFIKKK.......",
    ".....KKKHHIIIIFFFFFFFFFFFFFFHGGGGGGHFFFFFFFFFFIIKK........",
    ".....KKHHHHIIIIFFFFFFFFFFFFFIHGGGGGFFFFFFFFFIIIKKK........",
    ".....KKHHJHHIIIIFFFFFFFFFFFIIJHGGGHIIFFFFFIIIIKKK.........",
    ".....KKHHJJHHIIIIIIFFFFFIIIIJJHHGHJIIIIIIIIIJKKK..........",
    "....KKKHHJTTTHHIIIIIIIIIIIJJJJJHHHJJJIIIIIIJJKK...........",
    "....KKHHTTTTTJHHHHIIIIIJJJJJJJJJHJJJHHHHHIIJJKKK..........",
    "....KKHHTTTJJJJJHHHHHHHJJJJJJJJJHHHHHHHFFIIJJHKK..........",
    "....KKHHHJJJJJJJJOOHHHHHHHHHHHHHHHHHFFFFFIITJHKK..........",
    "...KKKHHJJJJJJJOOOOHHHFFHHHHHHHFFFFFFFFFFIITJHKK..........",
    "...KKHHHJJJJJOOOOOJHHHHFFFFFFFFFFFFFFFFFFIITJHKK..........",
    "...KKHHHJJJOOOOOJJJHHHHFOOFFFFOOFFFFFFFFIIITJHKK..........",
    "...KKHHHJJOOOOJJJJHHHHFFOOOOOOOOFFFFFFFFIIITJKKK..........",
    "...KKKHHJJOOJJJJJHHHHFFFFOOOOOOFFFFFFFFIIIIJHKK...........",
    "....KKHHJJJJJJJJHHHHFFFFFFFOOFFFFFFFFFFIIITJHKK...........",
    "....KKKHJJJJJJHHHHHIIFFFFFFFFFFTTFFFFTTIIITHKKK...........",
    ".....KKHHJJJJHHHHHHTIIFFFFFFFFFTTTTTTTTIITHHKK............",
    ".....KKHHHHJHHHHHHOTTIIIFFFFFFFFTTTTTTIITTHKKK............",
    ".....KKKHHHHHHHHHJJOTTIIIIIFFFFFIITTIIITTHHKK.............",
    "......KKHHHHHHHHJJJJJTTIIIIIIIIIIIIIIITTHHKKK.............",
    "......KKKKHHHHHJJJJJJJTTTIIIIIIIIOOOOOTHHKKKKKKKKKKKKKKKK.",
    ".......KKKKKHHHHHJOOOOOTTTTIIIIIOYYYYYOKKKKKKKKKKKKKKKKKKK",
    ".........KKKKKKHHOYYYYYOJTTTTTTHGGGGGGOHKKKKKOOOOOOOOHHHKK",
    "........KKKKKKKKHGGGGGGOHJJJTTTHGGGHHGOHOOOOOOOOOOOOOHHHKK",
    ".KKKKKKKKKKKKKKKHGGGHHGOHHHHHHHHOGGHHOOHOOOOOOOOOOOOOHHHKK",
    "KKKKKKKKKTTTTTTTHOGGHHOOHHHHHHOOHOOHHOHOOOOOOOOHHHHHHHHHKK",
    "KKHOOOOOOOOOOOOOOHOOHHOHOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKKKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKKKKKKKKKKKKKKK.",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "KKHHHHHHHHHHHHKKKKKKKKKKKKKKKKKKKKKKKKK...................",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKK...............................",
    ".KKKKKKKKKKKKKK..........................................."
  ] };

  const eyes = { x: 11, y: 10, rows: [
    ".....GGGGGO.............OOOOO.....",
    "...GGYYYGGGGO.........OGGGGGOOO...",
    "..GYYYYYYKKKGO.......GYYYYYKKKOO..",
    ".GGYYYYWWWWKKKO.....GYYYYKWWWKKKH.",
    ".GYYYYKWWWWKKKKO....GYYYKKWWWKKKK.",
    ".GGYYYKWWWWKKKKO...GGYYYKKWWWKKKK.",
    "GGGYYYKWWWWKKKKO...GGGYKKKKKKKKKKK",
    "HGGGGKKKKKKKKKKKH..GGGGKKKKKKKKKKK",
    "HGGGGKKKKKKKKKKKH..HGGGKKKKKKKKKKK",
    "HGGGGKKKKKKKKKKKH...GGGGKKKKKHHHK.",
    ".OGGGGKKKKKKKKKO....HGGGKKKKKHHHK.",
    ".HOGGGKKKKKHHHKH....HHOGGKKKKKKKH.",
    ".HHOOGKKKKKHHHKH.....HHHOOOKKKHH..",
    "..HHOOOKKKKKKKH.......HHHHHHHHH...",
    "...HHHOOOKKKHH...........HHH......",
    "....HHHHHHHHH.....................",
    ".......HHH........................"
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
    const t = frame % 64;
    paint(owl);
    const slit = [7,5,2,0,0,0,0,0,1,3,6][t - 22] ?? 10;
    eyes.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const x = eyes.x + i, y = eyes.y + j;
        const dy = Math.abs(y - (x < 28 ? 18 : 17));
        const color = dy < slit ? row[i] : dy === slit ? "K" : "T";
        dot(x, y, color);
      }
    });
    return canvas;
  };
})();
return owl_16bit;
},
function(){
const quill_16bit = (() => {
  // 羽ペンとインク　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", W: "#fffefd",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    Q: "#0b5263", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", f: "#49266a", g: "#7241b1", h: "#9c6cfa",
    i: "#cbb7ff"
  };

  const bottle = { x: -1, y: 24, rows: [
    "..............KKKKKKKKK.............",
    "..........KKKKKKKKKKKKKKKKK.........",
    "........KKKKKKKKKKKKKKKKKKKKK.......",
    ".......KKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKQQQQQQQKKKKKKKK......",
    "......KKKKKQQQQQQQQQQQQQQQKKKKK.....",
    "......KKKKQQQQQQQQQQQQQQQQQKKKK.....",
    ".....KKKKKKQQQQQQQQQQQQQQQKKKKK.....",
    "....KKKKKKKKKKKQQQQQQQKKKKKKKKKK....",
    "...KKKaaaHOKKKKKKKKKKKKKKKHaaaKKK...",
    "..KKKaSSSSHOOOOKKKKKKKOOOHSSSSaKKK..",
    ".KKKaBBBBBBHHHHHHHHHHHHHHBBBBBaaKKK.",
    "KKKaBBBbbbbbbbbbbbbbbbbbbbbbBBBaaKKK",
    "KKKBBBddddcccccccccccccccccbbBBBaKKK",
    "KKKBBaddddccccccccccccccccccbaBBaKKK",
    "KKKBBBddddBBBBBBBBBBBBBBBBBBBaBBaKKK",
    "KKKBBBddddBBBBBBBBBBBBBBBBBBBaBBaKKK",
    "KKKBBBddddBBBBBBBBBBBBBBBBBBBaBBaKKK",
    "KKKBBBddddbbbbbbbbbbbbbbbbbbBaBBaKKK",
    "KKKBBBddddbbbbbbbbbbbbbbbbbbBaBBaKKK",
    "KKKBBBBBbbbbbbbbbbbbbbbbbbbbBaBBaKKK",
    "KKKBBBBBbbbbbbbbbbbbbbbbbbbbBaBBaKKK",
    "KKKBBBBBbbbbbbbbbbbbbbbbbbbbBaBBaKKK",
    "KKKBBBBBbbbbbbbbbbbbbbbbbbbbBaBBaKKK",
    "KKKaBBBBbbbbbbbbbbbbbbbbbbbbBBBaaKKK",
    "KKKKaBBaaaaaaaaaaaaaaaaaaaaaBBaaKKKK",
    ".KKKKaBBBBBBBBBBBBBBBBBBBBBBBaaKKKK.",
    "..KKKKaaaaaaaaaaaaaaaaaaaaaaaaKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const quill = { x: 13, y: 0, rows: [
    ".....................................KKK.",
    "...............................KKKKKKgggK",
    "...........................KKKKgggggggggK",
    ".........................KKgggggggghhgggK",
    "......................KKKggggggghhhhgggK.",
    "....................KKggggggghhhiihhgggK.",
    "..................KKggggghhhhiiiihffgggK.",
    ".................KgggghhhhiiWWiihfffgggK.",
    "...............K.KgghhhhiiWWWWihfffggggK.",
    "..............KgKKghhhhiiWWWWihfffggggK..",
    ".............KggggghhhiWWWWiiffffgggggK..",
    "............KgghgghhhWWWWWiiffffghhgggK..",
    "...........KghhhghhhWWWWiiifffhhhhgggK...",
    "..........KghhhhhhhhWWiiihfffhhhhgggK....",
    ".........KgghhhhihhiiiiihfffhhhggggKK....",
    "........KgghhhhiihiiiiihfffhhhgggggggK...",
    "........KgghhhiiiiiiiihfffhhhgggggggK....",
    ".......KgghhhiiiiiiiiYfffhhggggggggK.....",
    ".......KgghhhiiiiiiiYfffggggggggggK......",
    ".......KgghhiiiiiihYfffggggggggggK.......",
    "......KgghhiiiihhhYfffgggggggggKK........",
    "......KgghiihhhhhYffhgggggggggK..........",
    "......KghhhhhhhhYffggggggggggK...........",
    ".....KgghhhhhhhYffgggggKKKKKK............",
    ".....KghhhhhhhYffgggggggK................",
    ".....KghhhhhYYffggggggggK................",
    ".....KghhhhYfffggggggKKK.................",
    "....KghhhhYfffggKKKKK....................",
    "...KKgOOOYfffKKK.........................",
    "..KOOOGGOOffK............................",
    "..KOGGGOOOKK.............................",
    "..KOGGOOOOOK.............................",
    ".KOGGGOOOOK..............................",
    ".KOGGOOOKK...............................",
    ".KGGOOOK.................................",
    ".KGOOKK..................................",
    "KOOOK....................................",
    "KOKK.....................................",
    ".K......................................."
  ] };

  const rim = { x: 5, y: 29, rows: [
    ".KKK................KKK.",
    "KBBBKKKKKK.....KKKKKBBBK",
    "KBBBBBBBBBKKKKKBBBBBBBBK",
    "KBBBBBBBBBBBBBBBBBBBBBBK",
    ".KGGYYYYYYYYGGGGGGGGGGBK",
    ".KGGYYYYYYYYGGGGGGGGGGK.",
    ".KGGGGGGGGGGGGGGGGGGGGK.",
    ".KBBBBBBBBBBBBBBBBBBBBK.",
    "..KKKKKKKKKKKKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 20, 1, 1);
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
    const lift = Math.max(0, Math.min(1, (t - 5) / 11, (40 - t) / 10));
    paint(bottle);
    paint(quill, 0, -Math.round(11 * lift));
    if (t >= 17 && t < 25) {
      const y = 25 + Math.floor((t - 17) ** 2 / 7);
      disk(15, y, 2, "a");
      dot(15, y - 1, "c");
    }
    paint(rim);
    return canvas;
  };
})();
return quill_16bit;
},
function(){
const hotdog_16bit = (() => {
  // マスタードドッグ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    V: "#154336", L: "#adec55"
  };

  const dog = { x: -2, y: -2, rows: [
    "...............................................KKKKKKK.....",
    ".............................................KKKKKKKKKK....",
    "............................................KKKKEEEEEKKK...",
    "...................................KKKKKKKKKKKRPPPRRREKKK..",
    ".................................KKKKKKKKKKKKRPPPPPRRREKKK.",
    "................................KKKKHHHHHHHHHPPERRRRREEEKK.",
    "...............................KKKHHHOOOOOOORERRRRRRREEEKKK",
    ".............................KKKKHHOOGGGGGGMERRRRRRRREEEMKK",
    "............................KKKKHHOGGGGGGGMERRRRRRRRREEEMKK",
    "...........................KKKHHOOGGGGGGMERRPRRRRRRRREEEMKK",
    ".........................KKKKHHOGGIIIGGMERPPRRRRRRRREEEMKKK",
    "........................KKKKHOOGIIIIIGMERPRRRRRRRREEEEEMKK.",
    ".......................KKKHHOGGIIIIVMERRPRRRRRRRREEEEEEMKK.",
    ".....................KKKKHOOGIIIIIVMERPPRRRRRRRREEEEEEMMKK.",
    "....................KKKKHOGGIIIIIVMERPRRRRRRRREEEEEEMMMMKK.",
    "...................KKKHOOGGIIIIIMERRPRRRRRRRREEEEEEMMMMKKK.",
    ".................KKKKHOGGIIIIIIMERPPRRRRRRRREEEEEEMMMVVKK..",
    "................KKKKHOGGIIIIIMERRPRRRRRRRREEEEEEMMJMVVHKK..",
    "...............KKKHOGGIIIIVVMERPPRRRRRRRREEEEEEMJJJJJVHKK..",
    ".............KKKKHOGGIVVVVVMERPRRRRRRRRREEEEEEMJJTTJJJJKKK.",
    "............KKKKOGGIIVVVVMERRPRRRRRRRREEEEEEMJJTTTTTTJJJKK.",
    "...........KKKHOGGIIIVVLMERPPRRRRRRRREEEEEEMJJTTTTTTTTTJKK.",
    ".........KKKKOGGGIIIVVLMERPRRRRRRRREEEEEEEMJTTTTTTTTTTTJKKK",
    "........KKKKOGGIIIIIVMERRPRRRRRRRREEEEEEMJJTTTTTTTTTTTTJHKK",
    "......KKKKOGVVVVVVVVMERPPRRRRRRRREEEEEEMJJTTTTGGGTTTTTJJHKK",
    ".....KKKKOGGVVLLVVMERRPRRRRRRRREEEEEEMJJTTTTGGGGGTTTTTJJHKK",
    "....KKKOGGGIVVLLLMERPPRRRRRRRREEEEEEMJJTTTTGGGGGGTTTTTJJKKK",
    "...KKKOGGGGIVVLLMERPRRRRRRRRREEEEEEJJTTTTGGIIGGGTTTTTTJJKK.",
    "...KKHOOGGGIVVMERRPRRRRRRRREEEEEEMJJTTTTGIIIIGTTTTTTTJJJKK.",
    "...KKHOOOGGGVMERPPRRRRRRRREEEEEEMJTTTTTGIIIIGTTTTTTTTJJJKK.",
    "...KKHHOOVVVMERPRRRRRRRREEEEEEEJJTTTTGGIIIGTTTTTTTTTJJJKKK.",
    "...KKVVVVLMERRPRRRRRRRREEEEEEMJJTTTTGIIIIGTTTTTTTTJJJJKKK..",
    "...KKVVLLMERPPRRRRRRRREEEEEEJJTTTTGGIIIIGTTTTTTTJJJJJHKK...",
    "..KKKLLEEERPRRRRRRRREEEEEEMJJTTTTGIIIIGTTTTTTTTJJJJJHKKK...",
    "..KKVRRERRRRRRRRRRREEEEEEJJTTTTGGIIIIGTTTTTTTJJJJJJKKKK....",
    ".KKKPPERRRRRRRRRRREEEEEEJJTTTTGIIIIGTTTTTTTJJJJJJJKKKK.....",
    ".KKRPPERRRRRRRRREEEEEEJJTTTTGGIIIIGTTTTTTJJJJJJJKKKK.......",
    "KKKPPPERRRRRRRREEEEEEJJTTTTGGIIIGTTTTTTTJJJJJJKKKKK........",
    "KKRRPPERRRRRRREEEEEEJJTTTTGIIIIGTTTTTTJJJJJJJKKKK..........",
    "KKRRPPERRRRREEEEEEJJTTTTGGIIIITTTTTTJJJJJJJKKKK............",
    "KKRRRREEEEEEEEEEEJJTTTTGGGIIGTTTTTTJJJJJJKKKKK.............",
    "KKMRRREEEEEEEEEJJTTTTGGGGGGGTTTTTJJJJJJJKKKK...............",
    "KKKRRREEEEEEEEJJTTTTGGGGGGTTTTTJJJJJJJKKKK.................",
    ".KKMRRRRRRREEMJJTTTTGGGGGTTTTTJJJJJJJKKKK..................",
    ".KKMMRRRRREEMMMJJTTTGGGTTTTTJJJJJJJKKKK....................",
    ".KKKMMMEEEMMMOOJJTTTTTTTTTJJJJJJJKKKKK.....................",
    "..KKKMMMMMMMOOOJJTTTTTTTJJJJJJJJKKKK.......................",
    "...KKKKMMMHHHHOJJTTTTTTJJJJJJJKKKK.........................",
    "....KKKKKKHHHHHHJJTTTJJJJJJJKKKKK..........................",
    "......KKKKKHHHHHJJTJJJJJJJJKKKK............................",
    ".........KKKHHHHJJJJJJJJJKKKK..............................",
    "..........KKKKKKHHHJJJJKKKKK...............................",
    "...........KKKKKKKKKKKKKKK.................................",
    "...............KKKKKKKKK..................................."
  ] };

  const mustard = { x: 6, y: 10, rows: [
    ".................................GGGGGG....",
    ".................................YYGGGGGGGG",
    ".................................YYGGGGGGGG",
    "................................GYYG.GGGGGG",
    "................................YYYG.......",
    "................................YYG........",
    "........................GGGG....YYG........",
    "........................YYGGGGGGGGG........",
    "........................YYGGGGGGGGG........",
    ".......................GYYGGGGGGGG.........",
    ".......................YYYG...GGGG.........",
    ".......................YYG.................",
    "...............YYYY....YYG.................",
    "...............YYYYYYYGYYG.................",
    "...............GGGYYYYGGGG.................",
    "...............GGGGGGGGGG..................",
    "...............GGG...GGGG..................",
    "..............GGGG.........................",
    ".......GGGG...GGGG.........................",
    ".......YYGGGGGGGG..........................",
    "......GYYGGGGGGGG..........................",
    "......YYYGGGGGGGG..........................",
    "......YYG....GGGG..........................",
    ".....YYYG..................................",
    "GGG..YYGG..................................",
    "GGGG.YYG...................................",
    "GGGGGGGG...................................",
    ".GGGGGGG...................................",
    "..GGGGG....................................",
    "....GGG...................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(dog);
    const length = ((t + 26) % 48) * 2;
    mustard.rows.forEach((row, j) => {
      for (let i = 0; i < Math.min(row.length, length); i++) dot(mustard.x + i, mustard.y + j, row[i]);
    });
    return canvas;
  };
})();
return hotdog_16bit;
},
function(){
const castle_16bit = (() => {
  // 湖の白い城　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", j: "#482333", H: "#733828", J: "#aa5128",
    G: "#ffbf2f", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff"
  };

  const keep = { x: -3, y: -2, rows: [
    "............................KKKK...........................",
    "...........................KKKKKK..........................",
    "...........................KKHHKK..........................",
    "...........................KKHHKK..........................",
    "...........................KKHHKK..........................",
    "..........................KKKHHKK..........................",
    "..........................KKbHHKK..........................",
    ".........................KKKcHHKKK.........................",
    "........................KKKbcHHbKKK........................",
    ".......................KKKbccHHbbKKK.......................",
    ".......................KKbcddHHbbbKK.......................",
    "......................KKKcdddHHcbbKKK......................",
    "..........KKK........KKKbcddccccbbbKKK........KKK..........",
    ".........KKKKK......KKKbcdddccccbbbbKKK......KKKKK.........",
    "........KKKaKKK.....KKbcdddccccccbbbbKK.....KKKaKKK........",
    "........KKabaKK....KKKccddcccccccbbbbKKK....KKabaKK........",
    ".......KKKbbaKKK..KKKbcdddcccccccbbbbbKKK..KKKbbaKKK.......",
    ".......KKabbbaKK.KKKbcdddccccccccbbbbbbKKK.KKabbbaKK.......",
    "......KKKbccbaKKKKKbcdddccccccccccbbbbbbKKKKKbccbaKKK......",
    ".....KKKacccbbaKKKKccddcccccccccccbbbbbbKKKKacccbbaKKK.....",
    ".....KKabccbbbaaKKbcdddcccccccccccbbbbbbbKKabccbbbaaKK.....",
    "....KKKbcccbbbaaKbccddcccccccccccccbbbbbbbKbcccbbbaaKKK....",
    "....KKabccbbbbbaaccccccccccccccccccbbbbbbbabccbbbbbaaKK....",
    "...KKKbcccbbbbbaaGGGGGGGGGGGGGGGGGGGGGGGGGbcccbbbbbaaKKK...",
    "..KKKbbccbbbbbbaaaGGGGGGGGGGGGGGGGGGGGGGGbbccbbbbbbaaaKKK..",
    "..KKabcccbbbbbbbaaaCCCCCCCCCCCCCCCCCCCCAabcccbbbbbbbaaaKK..",
    ".KKKbbccbbbbbbbbaaaCCCCCCCCCCCCCCCCCCCCAbbccbbbbbbbbaaaKKK.",
    ".KKabbbbbbbbbbbbbaaaCCCCCCCCaaaCCCCCCCCabbbbbbbbbbbbbaaaKK.",
    "KKKbbbbbbbbbbbbbbaaaCCCCCCCdddaaCCCCCCCbbbbbbbbbbbbbbaaaKKK",
    "KKaGGGGGGGGGGGGGGGGGaCCCCCadddaaaCCCCCaGGGGGGGGGGGGGGGGGaKK",
    "KKKGGGGGGGGGGGGGGGGGCCCCCCadddaaaCCCCCCGGGGGGGGGGGGGGGGGKKK",
    ".KKKBCCCCCCCCCCCCABCCCCCCCadddaaaCCCCCCABCCCCCCCCCCCCABKKK.",
    "..KKBCCCCCCCCCCCCABCCCCCCCadddaaaCCCCCCABCCCCCCCCCCCCABKK..",
    "..KKBCCCCCCCCCCCCABCCCCCCCCaaaaaCCCCCCCABCCCCCCCCCCCCABKK..",
    "..KKBCCCCCaaCCCCCABCCCCCCCCCaaaCCCCCCCCABCCCCCaaCCCCCABKK..",
    "..KKBCCCCddaaWWWWWWCCCWWWWWCCCCCWWWWWCCAWWWWWWdaaCCCCABKK..",
    "..KKBCCCaddaaWWWWWWCCCWWWWWCCCCCWWWWWCCAWWWWWWdaaaCCCABKK..",
    "..KKBCCCaddaaWWWWWWCCCWWWWWCCCCCWWWWWCCAWWWWWWdaaaCCCABKK..",
    "..KKBCCCaddaaWWWWWWCCCWWWSSSSSSSSSWWWCCAWWWWWWdaaaCCCABKK..",
    "..KKBCCCaaaaaWWWWWWCCCWWSSSSSSSSSSSWWCCCWWWWWWaaaaCCCABKK..",
    "..KKBCCCCaaaaWSSSSSSSSSSSSSKKKKKSSSSSSSSSSSSSWaaaCCCCABKK..",
    "..KKBCCCCCaaCCSSSSSSSSSSSSKKKKKKKSSSSSSSSSSSSCaaCCCCCABKK..",
    "..KKBCCCCCCCCCCCCCCCCSSSSKKKKKKKKKSSSSCCCCCCCCCCCCCCCABKK..",
    "..KKBCCCCCCCCCCCCCCCSSSSKKKKKKKKKKKSSSSCCCCCCCCCCCCCCABKK..",
    "..KKBBBBBBBBBCCCCCCSSSSKKKKKKKKKKKKKSSSSCCCCCCBBBBBBBBBKK..",
    "..KKBBBBBBBBBCCCCCCSSSKKKKKKKKKKKKKKKSSSCCCCCCBBBBBBBBBKK..",
    "..KKBBBBBBBBBCCCCCCSSKKKKKKKKKKKKKKKKKSSCCCCCCBBBBBBBBBKK..",
    "..KKBCCCCCCCCCCCCCCSSKKKKKKKKKKKKKKKKKSSCCCCCCCCCCCCCABKK..",
    "..KKBCCCCCCCCCCCCCCSSKKKKKKKKKKKKKKKKKSSCCCCCCCCCCCCCABKK..",
    "..KKBCCCCCCCCCCCCCCSSKKKKKKKKKKKKKKKKKSSCCCCCCCCCCCCCABKK..",
    "..KKBCCCCCCCCCAAAAAASKKKKKKKKKKKKKKKKKSAAAAAACCCCCCCCABKK..",
    "..KKBACCCCCCCCAAAAAAAKKKKKKKKKKKKKKKKKAAAAAAACCCCCCCAABKK..",
    "..KKKBAAAAAAACAAAAAAAKKKKKKKKKKKKKKKKKAAAAAAACAAAAAAABKKK..",
    "...KKKBBBBBBBCAAAAAAAKKKKKKKKKKKKKKKKKAAAAAAACBBBBBBBKKK...",
    "....KKKKKKKKKCAAAAAAAKKKKKKKKKKKKKKKKKAAAAAAACKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "....................KKKKKKKKKKKKKKKKKKK...................."
  ] };

  const door = { x: 19, y: 39, rows: [
    ".....HHHHH.....",
    "....JJJjJJJ....",
    "...JJJJjJJJJ...",
    "..JJJJJjJJJJJ..",
    ".JJJJJJjJJJJJJ.",
    "HJJJJJJjJJJJJJH",
    "HJJJJJJjJJJJJJH",
    "HJJJJJJjJJJJJJH",
    "HJJJGGJjJGGJJJH",
    "HJJJGGJjJGGJJJH",
    "HHJJJJJjJJJJJHH",
    "HHHJJJJjJJJJHHH",
    "HHHHJJJjJJJHHHH",
    "HHHHHHHjHHHHHHH",
    "HHHHHHHjHHHHHHH"
  ] };

  const flag = { x: 26, y: -5, rows: [
    ".KKKK............",
    "KRRRRKKKKKKK.....",
    "KRPPPPRRRRRMKKKK.",
    "KRRRRRPPPPPRRRRMK",
    "KRRRRRRRRRRRRRMK.",
    "KRRRRRRRRRRRRMMK.",
    "KRRRRRRRRRRMMMK..",
    "KRRRRRRRRRRRMK...",
    "KMMMMMMRRRRRRMK..",
    ".KKKKMMMMMMMMMK..",
    ".....KKKKKKMMMMK.",
    "...........KKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(keep);
    const gap = Math.round(7 * Math.max(0, Math.sin((t - 10) * Math.PI / 32)));
    door.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (Math.abs(i - 7) >= gap) dot(door.x + i, door.y + j, row[i]);
      }
    });
    flag.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const dy = Math.round(i * Math.sin(t * Math.PI / 7 - i / 4) / 9);
        dot(flag.x + i, flag.y + j + dy, row[i]);
      }
    });
    return canvas;
  };
})();
return castle_16bit;
},
function(){
const carousel_16bit = (() => {
  // 木馬のメリーゴーランド　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce"
  };

  const stand = { x: -1, y: 8, rows: [
    ".......................KKKKKKK.......................",
    "......................KKKKKKKKK......................",
    ".....................KKKOOOOOKKK.....................",
    "....................KKKOYYYYYOKKK....................",
    "....................KKHGGGGGGOHKK....................",
    "....................KKHGGGGGGOHKK....................",
    "....................KKHGGGGGGOHKK....................",
    "....................KKHGGGGGGOHKK....................",
    "....................KKHGGGGGGOHKK....................",
    "....................KKHGGGGGGOHKK....................",
    "....................KKHGGGGGGOHKK....................",
    "....................KKHGGGGGGOHKK....................",
    "....................KKHGGGGGGOHKK....................",
    "....................KKHGGGGGGOHKK....................",
    "....................KKHGGGGGGOHKK....................",
    "....................KKHOOGGGGOHKK....................",
    "....................KKHOOOGGGOHKK....................",
    "....................KKHGOOOOGOHKK....................",
    "....................KKHGGOOOOOHKK....................",
    "....................KKHGGGGOOOHKK....................",
    "....................KKHGGGGGGOHKK....................",
    "....................KKHGGGGGGOHKK....................",
    "....................KKHGGGGGGOHKK....................",
    "....................KKHGGGGGGOHKK....................",
    "....................KKHOOGGGGOHKK....................",
    "....................KKHOOOGGGOHKK....................",
    "....................KKHGOOOOGOHKK....................",
    "....................KKHGGOOOOOHKK....................",
    "....................KKHGGGGOOOHKK....................",
    "....................KKHGGGGGGOHKK....................",
    "....................KKHGGGGGGOHKK....................",
    "....................KKHGGGGGGOHKK....................",
    "...................KKKHGGGGGGOHKKK...................",
    "..........KKKKKKKKKKKKHOOGGGGOHKKKKKKKKKKKK..........",
    "......KKKKKKKKKKKKKKRRRRRRRRRRRRRKKKKKKKKKKKKKK......",
    "...KKKKKKKKRRRRRRRGGGGGGGGGGGGGGGGGRRRRRRRKKKKKKKK...",
    "..KKKKKRRGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGRRKKKKK..",
    ".KKKRGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGRKKK.",
    "KKKRGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGRKKK",
    "KKRRRGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGRRRKK",
    "KKKRRRRRRGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGRRRRRRKKK",
    "KKHHRRRRRRRRRRRRRRGGGGGGGGGGGGGGGGGRRRRRRRRRRRRRRHHKK",
    "KKKHHHHRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRHHHHKKK",
    ".KKKHHHHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHHHHKKK.",
    "..KKKKKHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHKKKKK..",
    "...KKKKKKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKKKK...",
    "......KKKKKKKKKKKKKKHHHHHHHHHHHHHKKKKKKKKKKKKKK......",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "...................KKKKKKKKKKKKKKK..................."
  ] };

  const horse = { x: 4, y: 13, rows: [
    "..................KKK...............",
    ".................KHYHK..............",
    ".................KHYHK..............",
    ".................KHYHK..............",
    ".................KHYHK..............",
    ".................KHYHK..............",
    ".................KHYHK..............",
    ".................KHYHKK.............",
    ".................KHYHKBK............",
    ".................KHYHKBBK...........",
    ".................KHYHBRWK...........",
    ".................KHYRRRWBKKKKKK.....",
    ".................KHRRRRWWBBBBBBK....",
    ".................KHRRRRWWWWWWWWBK...",
    ".................KRRRRRWWWWKKWWWBK..",
    ".........KKKKK...KRRRRWWWWWKKWWWWK..",
    "...KK...KBBBBBKKKRRRRRWWWWWWWWWWWBK.",
    "..KEEKKKBBBWGGGGGGGGGGWWWWWBWWWWWWBK",
    "..KEEEEEBBWWGGGGGGGGGRWWWWBKBBWWWBK.",
    ".KEEEEEEEEWWWGGGGGGGGWWWWWBKKKBBKK..",
    ".KEEEEEEEEWWWGGGGGGGWWWWWBK...KK....",
    "KEEEEEEEEWWWWWGGGGGGWWWWWBK.........",
    "KEEEEKEEEWWWWWGGGGGWWWWWBKK.........",
    ".KEEEEKKBWWWBBBBBWWWWWWWWWBK........",
    "..KEEEKKWWWBBKKKKBBBBBWWWWWBKK......",
    "...KKEKBWWWBK....KHYHKBBWWWWWBK.....",
    ".....KKWWWBBK....KHYHKKKBWWWWWBK....",
    ".....KWWWBBK.....KHYHK..KBBWWBK.....",
    "....KBBBBBK......KHYHK...KKBKK......",
    ".....KKKKK.......KHYHK.....K........",
    ".................KHYHK..............",
    ".................KHYHK..............",
    ".................KHHHK..............",
    "..................KKK..............."
  ] };

  const roof = { x: -2, y: -3, rows: [
    ".........................KKKKK.........................",
    "........................KKKKKKK........................",
    ".......................KKKGGGKKK.......................",
    "......................KKKYYYGGKKK......................",
    ".....................KKKYWWYYGGKKK.....................",
    ".....................KKHGYYYGGGHKK.....................",
    ".....................KKHGGGGGGGHKK.....................",
    "....................KKKHHGGGGGHHKKK....................",
    "..................KKKKKRHHGGGHHMKKKKK..................",
    "................KKKKKRRFFHHHHHFFRMKKKKK................",
    "..............KKKKKRRRFFRRHHHRRFFRRMKKKKK..............",
    "............KKKKKRRRFFFFRRWWWRRFFFFRRMKKKKK............",
    "..........KKKKKRRRRFFFFRRRWWWRRRFFFFRRRMKKKKK..........",
    "........KKKKKRRRRFFFFFRRRWWWWWRRRFFFFFRRRMKKKKK........",
    "......KKKKKRRRRFFFFFFRRRRWWWWWRRRRFFFFFFRRRMKKKKK......",
    "....KKKKKRRRRRFFFFFFRRRRWWWWWWWRRRRFFFFFFRRRRMKKKKK....",
    "..KKKKKRRRRRFFFFFFFRRRRRWWWWWWWRRRRRFFFFFFFRRRRMKKKKK..",
    ".KKKKRRRRRRFFFFFFFFRRRRRWWWWWWWRRRRRFFFFFFFFRRRRRMKKKK.",
    "KKKRRRRRRFFFFFFFFFRRRRRWWWWWWWWWRRRRRFFFFFFFFFRRRRRMKKK",
    "KKGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGKK",
    "KKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGKK",
    "KKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGKK",
    "KKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRKK",
    "KKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRKK",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK",
    "KKKKMMMMMMMMMMMKKKMMMMMMMMMKKKMMMMMMMMMKKKMMMMMMMMMKKKK",
    ".KKKKKKKMMMKKKKKKKKKKMMMKKKKKKKKKMMMKKKKKKKKKMMMKKKKKK.",
    "...KKKKKKKKKKKKK.KKKKKKKKKKK.KKKKKKKKKKK.KKKKKKKKKKK...",
    ".......KKKKK........KKKKK.......KKKKK.......KKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 11, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const angle = t * Math.PI / 32;
    const x = Math.round(10 * Math.cos(angle)) + 3;
    const y = Math.round(2 * Math.sin(angle * 2));
    if (t >= 32) paint(horse, x, y);
    paint(stand);
    if (t < 32) paint(horse, x, y);
    paint(roof);
    return canvas;
  };
})();
return carousel_16bit;
},
function(){
const meteor_16bit = (() => {
  // 流れ星　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", b: "#2a56ae", d: "#64ceff"
  };

  const tail = { x: 0, y: 9, rows: [
    "..................................KKKKKKKKKKKK.",
    "......................KKKKKKKKKKKKMMMMMMMMMMMMK",
    ".....................KMMMMMMMMMMMMMMMMMMMMMMMMK",
    "....................KMMMMMMMMMMMMMMMMMMMMMMMMMK",
    "....................KMMMMMMMMMMMMMMMMMMMMMMMMMK",
    "...................KMRMMMMMMMMMMMMMMMMMMMMMMMK.",
    "...................KRRRRMMMMMMMMMMMMMMMMMMMMMK.",
    "..................KMRRRRRRGMMMMMMMMMMMMMMMMMMK.",
    "..................KRRRRRRGGGMMMMMMMMMMMMMMMMMK.",
    ".................KMRRRRRRGGGGGMMMMMMMMMMMMMMMK.",
    ".................KRRRRRRGGGGGGGMMMMMMMMMMMMMMK.",
    "................KMRRRRRGGGGGGGGGMMMMMMMMMMMMMK.",
    "................KRRRRRGGGGGGGGGGGGMMMMMMMMMMK..",
    "...............KMRRRRRGGGYYGGGGGGGGbMMMMMMMMK..",
    "...............KRRRRRGGGYYYGGGGGGGbbbMMMMMMMK..",
    "..............KMRRRRGGGYYYGGGGGGGbbbbMMMMMMMK..",
    "..............KRRRRGGGYYYGGGGGGbbbbbdbMMMMMMK..",
    ".............KRRRRRGGGYYGGGGGGbbbbbddbMMMMMMK..",
    ".............KRRRRGGGYYYGGGGGbbbbdddddbMMMMMK..",
    "............KRRRRGGGYYYGGGGGbbbbddddddbMMMMK...",
    "............KRRRGGGYYYGGGGGbbbbddddddbbbMMMK...",
    "...........KRRRRGGYYYGGGGbbbbddddddbbbbbMMMK...",
    "...........KRRRGGYYYGGGGbbbbddddddbbbbbMMMMK...",
    "..........KRRRGGYYYGGGGbbbbdddddbbbbbMMMMKK....",
    ".........KMRRRGYYYGGGGbbbdddddbbbbbMMMMKK......",
    ".........KRRRGGYYGGGGbbbdddddbbbbMMMMKK........",
    "........KMRRGGYYYGGGbbbddddbbbbMMMMKK..........",
    "........KRRGGYYYGGbbbdddddbbbMMMMKK............",
    ".......KMRRGYYYGGbbbddddbbbMMMMKK..............",
    ".......KRRGGYYGGbbbddddbbbMMMKK................",
    "......KRRGGGGGGbbddddbbbMMMKK..................",
    "......KRGGGGGGbbdddbbbMMMKK....................",
    ".....KRRGGGGGbbdddbbMMMKK......................",
    ".....KRGGGGbbdddbbMMMKK........................",
    "....KRGGGGbbdddbMMMKK..........................",
    "....KGGGGbbddbbMMKK............................",
    "...KRGGGbdddbMMKK..............................",
    "...KGGGbddbMMKK................................",
    "..KGGbbdbMMKK..................................",
    ".KGGbddMMKK....................................",
    ".KGbdMMKK......................................",
    "KGbMMKK........................................",
    "KMMKK..........................................",
    ".KK............................................"
  ] };

  const star = { x: 10, y: -2, rows: [
    "......................KKK......................",
    ".....................KKKKK.....................",
    "....................KKKHKKK....................",
    "....................KKHOHKK....................",
    "...................KKKHGOKKK...................",
    "...................KKHOYGHKKK..................",
    "..................KKKHGYGOHKK..................",
    "..................KKHOYYGGOKKK.................",
    ".................KKKHOYYGGOHKK.................",
    ".................KKHOYYYGGGOKKK................",
    "................KKKHOYYFFGGOHKKK...............",
    ".........KKKKKKKKKHOGYYFFGGGOHKKKKKKKK.........",
    ".KKKKKKKKKKKKKKKKKHOYYFFFGGGOOKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKHHHHHHHHOOYYFFYGGGGOHHHHHHHKKKKKKKKKK",
    "KKHHHHHHHHHOOOOOOOOYYFFFYGGGGOOOOOOOOHHHHHHHHKK",
    "KKKOOOOOOOOOOGYYYYYYYFFYYGGGGGGGGGGOOOOOOOOOKKK",
    ".KKKOOGYYYYYYYYYYYYYFFFYYGGGGGGGGGGGGGGGGGOKKK.",
    "..KKKOOGYYYWWWWWWWYYFFYYYGGGGGGGGGGGGGGGGOKKK..",
    "...KKKOOGYYWWWWWWWYFFFYYYGGGGGGGGGGGGGGOHKKK...",
    "....KKKOOOGYYYYYYYYFFYYYYGGGGGGGGGGGGGOHKKK....",
    ".....KKKOOOGYYYYYYYYYYYYYGGGGGGGGGGGGOHHKK.....",
    "......KKKHOOGYYYYYYYYYYYYGGGGGGGGGGOOHHKKK.....",
    ".......KKKHOOOGYYYYYYYYYGGGGGGGGGGOOHHKKK......",
    "........KKKHOOOGYYYYYYYGGGGGGGGGOOHHHKKK.......",
    ".........KKKHOOGYYYYYYGGGGGGGGGGOHHHKKK........",
    "..........KKHOGGYYYYYGGGGGGGGGGGOHHKKK.........",
    ".........KKKHOGYYYYYGGGGGGGGGGGGGOHKK..........",
    ".........KKHHOGYYYYGGGGGGGGGGGGGGOHKK..........",
    ".........KKHOOGYYYGGGGGGGGGGGGGGGOHKKK.........",
    ".........KKHOGGYYGGGGGGGGGGGGGGGGOHHKK.........",
    ".........KKHOGYYGGGGGGOOGGGGGGGGGOOHKK.........",
    "........KKKHOGYGGGGGOOOHOOGGGGGGGOOHKK.........",
    "........KKHHOGGGGGOOOHHHHHOOGGGGGGOHKK.........",
    "........KKHHGGGGOOOHHHKKKHHHOOGGGGOHKK.........",
    "........KKHOGGOOOHHHKKKKKKKHHHOOGGOOKKK........",
    ".......KKKHOOOOHHHKKKKK.KKKKKHHHOOOOHKK........",
    ".......KKHHOOHHKKKKKK.....KKKKKHHHOOHKK........",
    ".......KKHHHHKKKKKK.........KKKKKHHHHKK........",
    ".......KKHHKKKKK..............KKKKKHHKK........",
    ".......KKKKKKK..................KKKKKKK........",
    "........KKKK......................KKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 13, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const phase = t * Math.PI / 18;
    const cut = Math.round(7 * (1 - Math.cos(phase)));
    tail.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (i + 44 - j > cut * 2) dot(tail.x + i, tail.y + j, row[i]);
      }
    });
    paint(star, Math.round(2 * Math.sin(phase)), -Math.round(2 * Math.sin(phase)));
    for (let i = 0; i < 4; i++) {
      const age = (t + 9 * i) % 36;
      const x = 24 - Math.floor(age * 0.58) + (i % 2 ? 7 : -4);
      const y = 27 + Math.floor(age / 2) + (i % 2 ? 6 : -6);
      if (age < 31) shine(x, y, age < 22 ? 2 : 1, i % 2 ? "G" : "W");
    }
    return canvas;
  };
})();
return meteor_16bit;
},
function(){
const joystick_16bit = (() => {
  // ゲームレバー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", Q: "#0b5263",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const panel = { x: -2, y: 24, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".......KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK........",
    ".......KKDDSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSDDKKK.......",
    "......KKKDSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSDDKK.......",
    ".....KKKDSCCCCCCBDDDDDBCCCCCCCCCCCCCCCCCCCCCCCCCSDKKK......",
    "....KKKDSCCCBDDDDDDDDDDDDDBCCCCCCCCCCCCCCCCCCCCCCSDKKK.....",
    "....KKDSCCBDDDDDDKKKKKDDDDDDBCCCCCCCCCCCCBBBBBCCCCSDKKK....",
    "...KKKDSCBBDDDKKKKKKKKKKKDDDBBCCCCCCCCBBBKKKKKBBBCCSDKKK...",
    "..KKKDSCBBDDDKKKKKKKKKKKKKDDDBBCCCCCBBBKKKKKKKKKBBBCSDKKK..",
    ".KKKDSCCBBBDDDKKKKKKKKKKKDDDBBBCCCCBBBKKKKKKKKKKKBBBCSDKK..",
    ".KKDSCCCBBBDDDDDDKKKKKDDDDDDBBBCCCCBBKKKKKKKKKKKKKBBCCSKKK.",
    "KKKSCCCCCBBBBDDDDDDDDDDDDDBBBBCCCCCBBBKKKKKKKKKKKBBBCCCSKKK",
    "KKDSSCCCCCBBBBBBBDDDDDBBBBBBBCCCCCCCBBBKKKKKKKKKBBBCCCSSDKK",
    "KKDBSSCCCCCCBBBBBBBBBBBBBBBCCCCCCCCCCCBBBKKKKKBBBCCCCSSBDKK",
    "KKDBSSSCCCCCCCCCBBBBBBBCCCCCCCCCCCCCCCCCCBBBBBCCCCCCSSSBDKK",
    "KKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDKK",
    "KKDBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKK",
    "KKDBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKK",
    "KKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKDBBBBBBBBBBBBBBBBBBBBBBBKKKKKKKKKKKKKKKKKKKKKKKBBBBBBBDKK",
    "KKDBBBBBBBBBBBBBBBBBBBBBBBKKKKKKKKKKKKKKKKKKKKKKKBBBBBBBDKK",
    "KKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKK",
    "KKDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDKK",
    "KKKDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const stick = { x: 4, y: -3, rows: [
    "..........KKKKKKK..........",
    ".......KKKKKKKKKKKKK.......",
    "......KKKKKEEEEEKKKKK......",
    "....KKKKERRRRRRREEEKKK.....",
    "...KKKKRPPPPPRRRRREEKKK....",
    "...KKRPPPPPPPPPRRRRREKKK...",
    "..KKKPPPPPPPPPPPRRRREEKKK..",
    ".KKKRPPWWWWPPPPPRRRRREEKKK.",
    ".KKRRPPWWWWPPPPPRRRRRREMKK.",
    ".KKRRPPWWWWPPPPPRRRRRREEKK.",
    "KKKRRPPWWWWPPPPPRRRRRREEKKK",
    "KKMRRRPPPPPPPPPRRRRRRREEMKK",
    "KKMRRRRRPPPPPRRRRRRRRREEMKK",
    "KKMRRRRRRRRRRRRRRRRRRREEMKK",
    "KKMRRRRRRRRRRRRRRRRRRREEMKK",
    "KKMERRRRRRRRRRRRRRRRREEEMKK",
    "KKKMERRRRRRRRRRRRRRREEEMKKK",
    ".KKMERRRRRRRRRRRRRRREEEMKK.",
    ".KKMMEERRRRRRRRRRREEEEMMKK.",
    ".KKKMMEEERRRRRRREEEEEMMKKK.",
    "..KKKMMEEEEEEEEEEEEEMMKKK..",
    "...KKKMMEEEEEEEEEEEMMKKK...",
    "....KKKMMMMEEEEEMMMMKKK....",
    ".....KKKMMMMMMMMMMMKKK.....",
    "......KKKKBMMMMMBKKKK......",
    ".......KKKBAAAASBKKK.......",
    "........KKBAAAASBKK........",
    "........KKBAAAASBKK........",
    "........KKBAAAASBKK........",
    "........KKBAAAASBKK........",
    "........KKBAAAASBKK........",
    "........KKBAAAASBKK........",
    "........KKBAAAASBKK........",
    "........KKBAAAASBKK........",
    "........KKBAAAASBKK........",
    "........KKBSAASSBKK........",
    "........KKKBSSSBKKK........",
    ".........KKKBBBKKK.........",
    "..........KKKKKKK..........",
    "...........KKKKK..........."
  ] };

  const button = { x: 34, y: 26, rows: [
    "...KKKKKKKK....",
    "..KcccccccbKK..",
    ".KcdnnndcccbbK.",
    "KcddnnnddcccbK.",
    "KacdddddcccbbaK",
    ".KacccccccbaaK.",
    "KQQaaaaaaaaaQQK",
    "KQQQQaaaaaQQQQK",
    ".KQQQQQQQQQQQK.",
    "..KQQQQQQQQQK..",
    "...KKKKKKKKK..."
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
    paint(panel);
    const push = t >= 25 && t < 32;
    paint(button, 0, push ? 2 : 0);
    const angle = 0.41 * Math.sin(t * Math.PI / 24);
    tilt(stick, 17, 33, angle);
    return canvas;
  };
})();
return joystick_16bit;
},
function(){
const printer_16bit = (() => {
  // 印刷機　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", Y: "#fff28a",
    N: "#237942", U: "#4db349", L: "#adec55", Q: "#0b5263",
    d: "#64ceff", w: "#dec0a1"
  };

  const paper = { x: 8, y: -1, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABK.",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABK",
    "KBCCCCwwwwwwwwwwwwwwwwwwwwwwwwCCCCABK",
    "KBCCCCwwwwwwwwwwwwwwwwwwwwwwwwCCCCABK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABK",
    "KBCCCCAAAAAAAAAAAAAAAAAAACCCCCCCCCABK",
    "KBCCCCAAAAAAAAAAAAAAAAAAACCCCCCCCCABK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABK",
    "KBACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABK",
    "KBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBK",
    ".KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const printer = { x: -2, y: 12, rows: [
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKKKK....",
    "...KKKSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSKKK...",
    "..KKKSWWWWWBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCCCCCSKKK..",
    ".KKKSAAAWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAAAAAAAAAAASSKKK.",
    "KKKSAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAAAAAAAAAAAASSKKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADDDDDDAAAAASBKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADDDNNDDDAAAASBKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADDDNNNNDDDAAASBKK",
    "KKBAAAAASSSSSSSAABBBBBBBAAAAAAAAAAAAAAAADDDNNNNDDDAAASBKK",
    "KKBAAAAASSSSSSSAABBBBBBBAAAAAAAAAAAAAAAADDDDNNDDDDAAASBKK",
    "KKBAAAAASSSSSSSAABBBBBBBAAAAAAAAAAAAAAAAADDDDDDDDAAAASBKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADDDDDDAAAAASBKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKK",
    "KKBAAAAAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAAAASBKK",
    "KKBSAAAAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAAASSBKK",
    "KKDBSAAAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAASSBDKK",
    "KKDBBSAAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAASSBADKK",
    "KKDBBBSSSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKSSSBBADKK",
    "KKDBBBBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBADKK",
    "KKDBBBBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBADKK",
    "KKDABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAADKK",
    "KKKDABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAADKKK",
    ".KKKDABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAADKKK.",
    "..KKKDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADKKK..",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const photo = { x: 9, y: 29, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KBAAAAAAAAAAAAAAAAAAAAAAAAAAAAABK.",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABK",
    "KBCCCdddddddddddddddddddddddddCCABK",
    "KBCCCddddddddddddddddddYYYddddCCABK",
    "KBCCCdddddddddQdddddddYYYYYdddCCABK",
    "KBCCCddddddddQQQdddddYYYYYYYddCCABK",
    "KBCCCdddddddQQQQQddddYYYYYYYddCCABK",
    "KBCCCddddddQQQQQQQdddYYYYYYYddCCABK",
    "KBCCCdddddQQQQQQQQQdddYYQYYdddCCABK",
    "KBCCCddddQQUQQQQQQQddddQQQddddCCABK",
    "KBCCCdddQQUUUQQQQQQQdddQQQQQddCCABK",
    "KBCCCddQQUUUUUUQQQQQQdQQQQQQQdCCABK",
    "KBCCCdQQUUUUUUUUQQQQQQQQQQQQQQCCABK",
    "KBCCCQQUUUUUUUUUUQQQQQQQQQQQQQCCABK",
    "KBCCCQUUUUUUUUUUUUUQQQQQQQQQQQCCABK",
    "KBCCCUUUUUUUUUUUUUUUQQQQQQQQQQCCABK",
    "KBCCCQQQQQQQQUUUUUUUUQQQQQQQQQCCABK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWABK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWABK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWABK",
    "KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWABK",
    "KBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBK",
    ".KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const slot = { x: 7, y: 28, rows: [
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 7, 1, 1);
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
    const stage = (t + 34) % 56;
    const feed = Math.min(22, Math.floor(stage / 2) * 2);
    paint(paper, 0, Math.floor(feed / 2));
    paint(printer);
    photo.rows.forEach((row, j) => {
      const y = photo.y + j + feed - 22;
      if (y < 30) return;
      for (let i = 0; i < row.length; i++) dot(photo.x + i, y, row[i]);
    });
    paint(slot);
    if (stage > 23 || stage % 6 < 3) span(41, 21, 4, "L");
    return canvas;
  };
})();
return printer_16bit;
}
]);
