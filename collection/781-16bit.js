window.pixelBatch("781-16bit",[
function(){
const bellringer_16bit = (() => {
  // 鐘楼の鐘つき　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", z: "#9cffe7", s: "#f39964", t: "#ffdab3",
    k: "#63515a", y: "#9b7d71"
  };

  const brother = { x: -2, y: 7, rows: [
    "............KKKKKKK.............",
    "......KKKKKKHHHHHHHKKK..........",
    ".....KHHHHHHHHHJJJHHHHKKK.......",
    "....KHHHHHHJJJJOOOJJJHHHHKK.....",
    "....KHHHJJJOOOTTOOOOJJJJHHHK....",
    "...KHHHJJOOOTTTTOjjjjjOJJJHK....",
    "..KHHHJJOOOTTTjjjjjjjjjjjJJHK...",
    "..KHHJJOOTTTTjjjjjjjjHHjjjJHK...",
    ".KHHJJJOTTTTjjjjjjsHHHHHHjjJHK..",
    ".KHJJJOOTTOjjjjsHHHHHHHHHHjjHK..",
    ".KHJJOOOOOjjjjHHHHHHHHHHHHHHjHK.",
    ".KHJOOOOOjjjHHHHHHHHHHHHHHHHHjK.",
    ".KHJOOOOJjjjHHHHHHHHHHHttttttjHK",
    "KjHJJOOJJjjsHHHHHHtHHHttttttttHK",
    "KjHJJOJJjjjHHHHHHKKHttttttKKttjK",
    "KjHJJJJJjjjHHHHHKWWKtttttKWWKtjK",
    "KjHJJJJJjjsHHHttKWWKtttttKWWKttK",
    "KjHHJJJJjjssttttKKKKtttttKKKKttK",
    ".KjHJJJJjjssttttKHHKtttttKHHKttK",
    ".KjHHJJJJjjssttttKKtttttttKKttK.",
    ".KjjHHJJJjjsstPPPPtttFFFttPPPPK.",
    "..KjHHHJHHHHHtPPPPttMMMMMtPPPPK.",
    "..KjjHJOOOJJJHttttttMMMMJJJttK..",
    "...KjJOOOOOJJJHttttttOOOOOOOJK..",
    "...KjOOOOOOOJJHHsttttOOOOOOOJJK.",
    "...KJJOOOOOJJJJHssstOOOOIIOOOJK.",
    "...KJJJOOOJJJJJHjjssOOOOIIIOOJHK",
    "...KJJJJJJJJJJJHjjjjOOOOOIIIOJHK",
    "...KjJJJJJJJJJHHjHHHHOOOOOIIIJHK",
    "....KJJJJJJJJJHjjjJJHOOOOOOIIHK.",
    "....KjJJJJJJJHjjIIIIIHHHJJJHHHK.",
    "....KjjjHHHHHjjTTTTTGGHHHHHHHK..",
    "....KjHjjjjjjjTTTTTTGGTTHHHTjK..",
    "....KjHHHjjjJJJJJJJJGGGHHHHHjK..",
    "....KjHHHjjJJJJJJJJJHGGHjjHHjK..",
    "...KjjHHjjjJJJJJJJJJJGGHjjHHjK..",
    "...KjjHHjjJJJJJJJJJJJGGGjjHHjjK.",
    "...KjHHjjjJJJJJJJJJJJHGGjjjHHjK.",
    "...KjHHjjHJJJJJJJJJJJHGGHjjHHjK.",
    "..KjjHHjjHJJJJJJHHHHHHHHHjjHHjK.",
    "..KjjjjjjjjjjjjjjjjjjjjjjjjjjjjK",
    "..KjjjjjjjjjjjjjjjjjjjjjjjjjjjjK",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const shoes = { x: 2, y: 45, rows: [
    "...KKKKKKKK......KKKKKKK...",
    "..KkkkkkkkkK....KkkkkkkkK..",
    ".KkyyyyyyykkK..KkyyyyyykkK.",
    "KDyyyyyyyyykDKKDyyyyyyyykDK",
    "KDyyyyyyyyykDKKDyyyyyyyykDK",
    "KDkyyyyyyykkDKKDkyyyyyykkDK",
    ".KDkkkkkkkkDK..KDkkkkkkkDK.",
    "..KDDDDDDDDK....KDDDDDDDK..",
    "...KKKKKKKK......KKKKKKK..."
  ] };

  const bell = { x: 25, y: -4, rows: [
    ".............KKKKK.............",
    "...........KKKKKKKKK...........",
    "..........KKKKGGGKKKK..........",
    "..........KKGGGGGGGKK..........",
    ".........KKKGGHHHGGKKK.........",
    ".........KKGGHHKHHGGKK.........",
    ".........KKGGHKKKHGGKK.........",
    ".........KKGGHKKKHGGKK.........",
    ".........KKHGGKKKGGHKK.........",
    ".........KKKGGGGGGGKKK.........",
    "........KKKQQQQQQQQQKKK........",
    ".......KKKQQZXXXXXZZQKKK.......",
    "......KKKQQZXzzXXXZZZQKK.......",
    ".....KKKQZZzzzzXXXZZZZKKK......",
    ".....KKQZZzzzzXXXXZZZZQKKK.....",
    ".....KKQZXzzXXXXXXZZZZZQKK.....",
    ".....KKQZXXXXXXXXXZZZZZQKKK....",
    "....KKKQXXXXXXXXXXZZZZZQKKKK...",
    "....KKQGGYYYYYYGGGGGGGGGHHKK...",
    "....KKQGGGGGGGGGGGGGGGGGHHKK...",
    "....KKQHHHHHHHHHHHHHHHHHHHKK...",
    "...KKKQXXXXXXXXXXZZZZZZZQKKK...",
    "...KKQZXXXYYYYYYYYYGZZZZQKKK...",
    "..KKKQYYYYYYYYYYYYYYYYYGGQKKK..",
    ".KKKYYYYYYYYYYYYYYYYYYYYYGGKKK.",
    "KKKYYYYYYYYHHHGGGHHHYYYYYYGGKKK",
    "KKGGYHHHHHHDDYYYGGDDHHHHHHGGGKK",
    "KKQGHHHDDDDDYYYYYGGDDDDDHHHGQKK",
    "KKKQGHDDDDDHGYYYGGGHDDDDDHGQKKK",
    ".KKKQQGDDDDHGGGGGGGHDDDDGQQKKK.",
    "..KKKKQQQQQHHGGGGGHHQQQQQKKKK..",
    "...KKKKKKKKQHHGGGHHQKKKKKKKK...",
    ".....KKKKKKKKHHHHHKKKKKKKK.....",
    "..........KKKKHHHKKKK..........",
    "............KKKKKKK............",
    ".............KKKKK............."
  ] };

  const palms = { x: 22, y: 29, rows: [
    "........KKK....",
    ".......KtttK...",
    "......KFFFttK..",
    ".....KFFFFFttK.",
    "....KHtFFFtttHK",
    "....KHtttttttHK",
    "....KHHtttttHHK",
    "...KtttHtttHHK.",
    "..KFFFttHHHHK..",
    ".KFFFFFttHHK...",
    "KHtFFFtttHK....",
    "KHtttttttHK....",
    "KHHtttttHHK....",
    ".KHHtttHHK.....",
    "..KHHHHHK......",
    "...KHHHK.......",
    "....KKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 17, 1, 1);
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
    const t1 = t % 32;
    const pull = pulse(t1, 1, 10, 13, 25);
    const angle = .33 * Math.sin((t1 - 3) * Math.PI / 16);
    const x = 43 - Math.round(22 * Math.sin(angle));
    const y = 3 + Math.round(22 * Math.cos(angle));
    const dy = Math.round(6 * pull);
    paint(shoes);
    stretch(brother, 16, 48, 1 + pull * .03, 1 - .095 * pull);
    stroke(9, 36 + Math.round(dy / 2), 26, 40 + dy, 8, "j");
    stroke(9, 36 + Math.round(dy / 2), 26, 40 + dy, 6, "J");
    stroke(22, 36, 31, 34 + dy, 6, "H");
    for (const [c, w] of [["K", 6], ["O", 4], ["I", 2]]) {
      stroke(x, y, 31, 34 + dy, w, c);
      stroke(31, 34 + dy, 24, 49 + Math.round(dy / 2), w, c);
    }
    paint(palms, 0, dy);
    tilt(bell, 40, 3, angle, 3);
    return canvas;
  };
})();
return bellringer_16bit;
},
function(){
const snowsnake_16bit = (() => {
  // 雪だるまヘビ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", o: "#ff6b22"
  };

  const end = { x: -7, y: -7, rows: [
    ".....KKKKK.....",
    "...KKSSSSSK....",
    "..KACCWWWASK...",
    ".KACWWWWWWWSK..",
    ".KCWWWWWWWWWSK.",
    "KAWSSWWWWWWWWK.",
    "KAWSSWWWWWCWWBK",
    "KAWWWWWWWCCCWBK",
    "KBAWWWWWCCACCBK",
    ".KAAWWWWWACCBK.",
    ".KBAAAWWAACBBK.",
    "..KBBSSSSSBBK..",
    "...KBBBBBBBK...",
    "....KKBBBKK....",
    "......KKK......"
  ] };

  const ball = { x: -9, y: -9, rows: [
    "......KKKKKK.......",
    "....KKAAAAASKK.....",
    "...KAACWWWWWASK....",
    "..KACWWWWWWWWWSK...",
    ".KAAWWWWWWWWWWWSK..",
    ".KAWWWWWWWWWWWWWSK.",
    ".KWWWWWWWWWWWWWWWK.",
    "KAWWWWWWWWWCCCWWWK.",
    "KBWWWWWWWWCCCCCWWBK",
    "KBAWWWWWWCCCKCCCSBK",
    "KBAAWWWWWCCKKKCCSBK",
    ".KSAAWWWWCCCKCCCSK.",
    ".KBSAAAWWWCCCCCSBK.",
    ".KBBSSAAAAACCCSBBK.",
    "..KBBSSSSSSSSSBBK..",
    "...KBBBSSSSSBBBK...",
    "....KBBBBBBBBBK....",
    ".....KKKBBBKKK.....",
    "........KKK........"
  ] };

  const collar = { x: 12, y: 13, rows: [
    ".KKKKKKK...............",
    "KMMMMMMMK..............",
    "KMRRRRRMMK.............",
    ".KMRYYRRMMK............",
    ".KMRYYYRRMMK...........",
    ".KMMRYYRRRMK...........",
    "..KMRYYYRRRMKKK........",
    "..KMMRYYRRRRRRMKKKK....",
    "...KMMYYRRRRRRRRRRMKKK.",
    "....KKMMMRRRRRRRRRRRRMK",
    "......KKMMMRRRRRRMMMMMK",
    "........KKMMMMMMMMMMMMK",
    "..........KKKMMMMMMMMK.",
    ".............KKKKKMMMK.",
    "..................KKK.."
  ] };

  const snowman = { x: 25, y: 4, rows: [
    "..........KKKKK................",
    ".......KKKSSSSSKKK.............",
    "......KSAAWWWWWSSSK............",
    "....KKAWWWWWWWWWWWSK...........",
    "...KACWWWWWWWWWWWWWSK..........",
    "...KWWWWWWWWWWWWWWWWWK.........",
    "..KAWWWWWWWWWWWWWWWWWSK........",
    ".KAWWWWWWWWWWWWWWWWWWWBK.......",
    ".KAWWWWWWWKKWWWWWWWKKWSK.......",
    ".KWWWWWWWKWWKWWWWWKWWKWK.......",
    "KBWWWWWWWKWWKWWWWWKWWKWBK......",
    "KBWWWWWWWKKKKWWHHHHKKKWBKK.....",
    "KBAWWWWWWKBBKWWHGGGGGGHHHHKKKK.",
    "KBAWWWPPPWKKWWWHGGGGGGooooooHHK",
    "KBSAWPPPPPWWWWWWoooooooooHHKKK.",
    ".KBSWWPPPWWWWWWWoooHHHHKKKK....",
    ".KBSAAWWWWWKKWWWHHHSSSBK.......",
    ".KBBSSAWWWWWWWKKWWSSSBBK.......",
    "..KBBSSSAAWWWWWSSSSSBBK........",
    "..KKRRREESSSSSSSSSSBBK.........",
    ".KRPPPPPREEEEEEEEEEEK..........",
    "KRRPPPPPRREPPPYYPPPPEK.........",
    "KRRPPPPPRREMRRYYRRRREEK........",
    "KRRRRRRRRREMRRYYORRREEMK.......",
    "KMRRRRRRREMMRRYYORREEMK........",
    ".KMMRRREEMMEEEYYOEEEMK.........",
    "..KMMMMMMMMMMMMMMMMMK..........",
    "...KKMMMKKKKKKKKKKKK...........",
    ".....KKK......................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 21, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const bounce = j => {
      const f = Math.max(0, Math.min(1, (t - 8 * j) / 19));
      return -Math.round((13 - 2 * j) * Math.sin(Math.PI * f));
    };
    const head = bounce(0);
    tilt(end, 0, 0, Math.PI * 2 * Math.max(0, Math.min(1, (t - 24) / 24)), 4, 33 + bounce(3));
    paint(ball, 14, 31 + bounce(2));
    paint(ball, 25, 29 + bounce(1));
    bend(collar, (j, y) => Math.sin(t * Math.PI / 6 + y / 3) * 1.5, head);
    paint(snowman, 0, head);
    return canvas;
  };
})();
return snowsnake_16bit;
},
function(){
const shoebill_16bit = (() => {
  // じっと待つハシビロコウ　12fps・80コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e"
  };

  const body = { x: 0, y: 0, rows: [
    ".......................KKKKKKK...........",
    "..............KK....KKKSSSSSSSKKK........",
    ".............KBBKK.KSSAAAAAAASSSSK.......",
    "........KK...KBBSBKAAAAAAAAAAAAASSKK.....",
    ".......KBBKK..KBSSAACCCCCCCAAAAAASSSK....",
    "........KBSBKKKBBACCCCCCCCCCCAAAAASSBK...",
    ".........KBSSBBKACCCWWWWWCCCCCAAAAASSK...",
    ".........KBBSSSAACCCWWWWWCCCCCAAAAAASSK..",
    "..........KBBSBAACCCWWWWWCCCCCAAAAAASSBK.",
    "...........KBSAAACCCCCCCCCCCCCAAAAAAASSK.",
    "............KBAAACCCCCCCCCCCCCAAAAAAASSK.",
    "............KBAAAACCCCCCCCCCCAAAAAAAASSBK",
    "............KBAAAAAACCCCCCCAAAAAAAAAASSBK",
    "............KBAAAAAAAAAAAAAAAAAAAAAAASSBK",
    "............KBSAAAAAAAAAAAAAAAAAAAAASSSBK",
    "............KBSAAAAAAAAAAAAAAAAAAAAASSSBK",
    "..........KKBBBSAAAAAAAAAAAAAAAAAAASSSBK.",
    "........KKBBBSSSSAAAAAAAAAAAAAAAAASSSSBK.",
    ".......KBBBSSSSSSAAAAAAAAAAAAAAAASSSSBBK.",
    "......KBBSSSSSSSSSAAAAAAAAAAAAAASSSSBBK..",
    "......KBBSSSSSSSSSAASSAAAAAAASSSSSSSBK...",
    ".....KBBSSSSSSSSSSSSSSSSSSSSSSSSSSBBBK...",
    ".....KBBSSSSSSSSSSSSSSSSSSSSSSSSSBBKK....",
    ".....KBBSSSSSSSSSASSSSSSSSSSSSBBBBK......",
    ".....KBBSSSSSSSSAAASSSSBBBBBBBBBBK.......",
    "....KBBSSSSSSSAAAAASSSSBBBBBBAABBK.......",
    "....KBBSSSSSSAAAAAASSSSBBAAAAAABBBK......",
    "....KBBSSSSSAAAAASSSSSSBBAAAAAASBBK......",
    "....KBBSSSSAAAAASSSSSSSBBAAAAAAABBK......",
    "...KBBSSSSASAAASSBBSSSSBBAAAAAAABBK......",
    "...KBSSSAASSASSSBBBSSSSBBAAAAAAASBBK.....",
    "...KBSSAASSBSSSBBBSSSSBBSAAAAAAAABBK.....",
    "...KBSASSSBSSBBBBSSSSBBBSAAAAAAAABBK.....",
    "...KSSSSSBSSBBBBSSSSBBBSSAAAAAAABBK......",
    "..KBSSSSSBSBBBSSSSBBBBSSSAAAAAASBBK......",
    "..KBSSSSBSSBBSSSSBBBBSSSAAAAAASBBK.......",
    "..KBSSSBSSSSSSSSBBBBBSSAAAAAAASBBK.......",
    "..KBSSBSSBBBBBBBBBBBSSSAAAAAASBBK........",
    ".KBSSSSBBBBBBBBBBBBSSSAAAAAASSBBK........",
    ".KBSSSBBKBBBSSSSSSSSSAAAAAASSBBK.........",
    ".KBSBBKK.KKBBBSSSSSSAAAASSBBBBBK.........",
    ".KBBBK.....KBBBBSSSSBBBBBBBBBBK..........",
    "KBBBK.......KKBBBBBBBBBBBBKKKK...........",
    "KBKK..........KKBBBBKKKKKK...............",
    ".K..............KKKK....................."
  ] };

  const eye = { x: 18, y: 8, rows: [
    "BBBB...........",
    "BBBBBBBBHH.....",
    "BBBBBBBBBBBB...",
    "..BBBBBBBBBBBBB",
    "....HGBBBBBBBBB",
    "...HGGKKKWBBBBB",
    "...HGGKKKKKKKH.",
    "...HGGKKKKKKKH.",
    "....HGGKKKKKH..",
    "....HHGGKKKHH..",
    ".....HHGGGHH...",
    ".......HHH....."
  ] };

  const lid = { x: 21, y: 12, rows: [
    "DDD........",
    "DDDDDD.....",
    "..DDDDDDD..",
    ".....DDDDDD",
    "........DDD"
  ] };

  const bill = { x: 28, y: 10, rows: [
    "..........KKK............",
    "....KKKKKKHHHKK..........",
    ".KKKHHHHHHTTTHHK.........",
    "KHHHHTTTTTIIITHHK........",
    "KHTTTTIIIIIIIITHHKK......",
    "KHTIIIIIIIIIIIITTHHK.....",
    "KHTTIIHHHHIIIIIIITHHK....",
    "KHTTIIHHHHTTTIIIIITHHK...",
    "KHTTTIITTTTTTTTTTIITHK...",
    "KHTTTTTTTTTTTTTTTTTTHHK..",
    "KHTTJJJTTTTTTTTTTTTTTHK..",
    "KHOOJJJJJJJTTTTTTTTTTOHK.",
    "KHHOOOJJJJJJJJTTTTTTTTHK.",
    ".KKHHOOOTTJJJJTTTTTTTTOHK",
    "...KKHHOOOTTTTTTTOOOOOOHK",
    ".....KKHHOOOOOOOOOOOOOOHK",
    ".......KKHHHHHHHHHOOOOHK.",
    ".........KKKKKKKKHHOOOHK.",
    "................KHHOOHHK.",
    ".................KHOHHK..",
    ".................KHHHK...",
    ".................KHKK....",
    "..................K......"
  ] };

  const chin = { x: 27, y: 19, rows: [
    ".KKKK.................",
    "KHHHHKKKKKK...........",
    ".KTTTHHHHHHKKKKKK.....",
    ".KHTTTTTTTTHHHHHHKKKK.",
    "..KHTTTTTTTTTTTTTHHHHK",
    "..KHTTTIIIIITTTTTTTTHK",
    "...KHTTTTIIIIIIIIITHK.",
    "...KHHHTTTTIIIIIITTHK.",
    "....KKHHHTTTTTIITTHK..",
    "......KKHHHTTTTHHHHK..",
    "........KKKHHHHHKKK...",
    "...........KKKKK......"
  ] };

  const foot = { x: -3, y: -1, rows: [
    "...KKK..........",
    "..KSDDK.........",
    "..KSDDK.........",
    "..KSDDK.........",
    "..KSDDK.........",
    "..KSDDK.........",
    "..KSDDK.........",
    "..KDSDDK........",
    "..KDSDDK........",
    "...KSDDK........",
    "...KSDDK........",
    "...KDDDKKK......",
    "..KDDDDDDDKKK...",
    ".KDDSSSSSDDDDK..",
    "KDDDSSSSSSSSSDK.",
    "KDDDDDDDSSSSSDDK",
    "KDDKKDDDDKKKKKK.",
    ".KK..KKDK.......",
    ".......K........"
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 80;
    const step = pulse(t, 8, 32, 53, 74);
    const snap = pulse(t, 44, 50, 51, 53);
    paint(foot, 15, 37);
    tilt(foot, 0, 0, -.51 * step, 24, 36 - Math.round(6 * step));
    paint(body);
    paint(t > 34 && t < 39 ? lid : eye, -2);
    tilt(chin, 29, 21, .36 * snap);
    paint(bill);
    if (t === 53 || t === 54) {
      stroke(50, 30, 53, 32, 2, "G");
      stroke(51, 26, 55, 26, 2, "Y");
    }
    return canvas;
  };
})();
return shoebill_16bit;
},
function(){
const pocketknife_16bit = (() => {
  // 折り畳みの万能ナイフ　12fps・80コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    G: "#ffbf2f", Y: "#fff28a"
  };

  const grip = { x: -2, y: 27, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKEPPPPPPPPPPPPPPPPPPEKKK.....",
    "....KKKEPPWWWWWWWWWWWPPPPPPPEKKK....",
    "...KKKEPPPWWWWWWWWWWWPPPPPPPPEKKK...",
    "..KKKERRPPPPPPPPPPPPPPPPPPPPRREKKK..",
    ".KKKERRRRPPPPPPPPPPPPPPPPPPRRRREKKK.",
    "KKKERRRGGGRRRRRRRRRRRRRRRRGGGRRREKKK",
    "KKMERRYYYGGRRRRRRRRRRRRRRYYYGGRREMKK",
    "KKMEEHYYYGGHRRRRRRRRRRRRHYYYGGHEEMKK",
    "KKMEEHYYYGGHRRRRRRRRRRRRHYYYGGHEEMKK",
    "KKMMEHHGGGHHRRRRRRRRRRRRHHGGGHHEMMKK",
    "KKDMMEHHHHHRRRRRRRRRRRRRRHHHHHEMMDKK",
    "KKKDMMEHHHRRRRRRRRRRRRRRRRHHHEMMDKKK",
    ".KKKDMMEEEEEEEEEEEEEEEEEEEEEEMMDKKK.",
    "..KKKDMMEEEEEEEEEEEEEEEEEEEEMMDKKK..",
    "...KKKDMMMMMMMMMMMMMMMMMMMMMMDKKK...",
    "....KKKDMMCCCCCCCCCCCCCCCCCMDKKK....",
    ".....KKKDDDDDDDDDDDDDDDDDDDDKKK.....",
    "......KKKDDDDDDDDDDDDDDDDDDKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKK........"
  ] };

  const knife = { x: 24, y: 30, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKK.",
    ".....KKDDDDDDDDDDDDDDDDDDDDDDDDK",
    "...KKDSSAAAAAACCCCCCCCAAAAAAAADK",
    ".KKDSSAAAAAAACCCCCCCCAAAAAAAASDK",
    "KDSSAAAAABBBBBBBBCCCAAAAAAAAWDK.",
    "KDSSAAAAABSSSSSBBCCAAAAAAAWWSDK.",
    "KDSSAAAAACCCCCCCCAAAAAAAAWWSDK..",
    "KDSSAAAACCCCCCCCAAAAAAAWWWWDK...",
    "KDSSAAAAAAAAAAAAAAAAAWWWWWDDK...",
    "KDDSSSSWWWWWWWWWWWWWWWWWWDDK....",
    ".KDDDSSWWWWWWWWWWWWWWWWWDDK.....",
    "..KKDDDWWWWWWWWWWWWWWWDDDK......",
    "....KKDDDDDDDDDDDDDDDDDKK.......",
    "......KKKKKKKKKKKKKKKKK........."
  ] };

  const saw = { x: 2, y: 32, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KBBBBBBBBBBBBBBBBBBBBBBBBBBBK.",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    "KBBSSSSSSSSWWWWWWWWWWWWWSSSSBBK",
    "KBBSSCCCCCCCCCCCCCCCCCCCCCCSBBK",
    ".KBSSCCCCCCCCCCCCCCCCCCCCCCBBBK",
    ".KBSSSSSSSSSSSSSSSSSSSSSSSSBBK.",
    ".KBSSSSSSSSSSSSSSSSSSSSSSSSSBK.",
    ".KBBBBBBSSSSSSSSSSSSSSSSSSSBBK.",
    "..KBBBBBBSSBBSSBBSSBBSSBBSSBK..",
    "...KKKKKBSBKBSBKBSBKBSBKBSBK...",
    "........KBK.KBK.KBK.KBK.KBK....",
    ".........K...K...K...K...K....."
  ] };

  const opener = { x: 3, y: 28, rows: [
    "......KKK.................",
    "...KKKBBBKK...............",
    ".KKBBBSSBBBK..............",
    "KBBBSSSSSSBK..............",
    "KBSWSSSSSBBK..............",
    "KBSWSSSBBBBK.KKKKKKKKKK...",
    "KBSWSBBBKKK.KBBBBBBBBBBKK.",
    "KBSWSBKK...KBBSSSSSSSSSBBK",
    "KBSSSSBKKKKKBSCCCCCCCCSBBK",
    "KBSSSSBBBBBBBSCCCCCCCCSSBK",
    ".KBSSSSSSSSSSSSSSSSSSSSSBK",
    "..KKBSSSSSSSSSSSSSSSSSSSBK",
    "....KKBBBBBBBBBBBBBBBBBBBK",
    "......KKKKKKKKKKKKKKKKKKK."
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
    const t = frame % 80;
    const k = (t + 44) % 80;
    const blade = pulse(k, 4, 23, 55, 76);
    const bottle = pulse(k, 19, 34, 55, 68);
    const teeth = pulse(k, 26, 42, 50, 62);
    if (blade) tilt(knife, 25, 37, -Math.PI * (1 - blade));
    if (bottle) tilt(opener, 25, 37, 1.77 * bottle);
    if (teeth) tilt(saw, 6, 37, -1.36 * teeth);
    paint(grip);
    if (k > 38 && k < 51) shine(40 + k - 38, 34, 3);
    return canvas;
  };
})();
return pocketknife_16bit;
},
function(){
const warabimochi_16bit = (() => {
  // 黒糖のわらび餅　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", I: "#ffdf9e",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", y: "#9b7d71"
  };

  const leaf = { x: -1, y: 16, rows: [
    ".KKK....................................................",
    "KVVVKKKK................................................",
    "KVNNNVVVKKKK............................................",
    ".KVUUNNNNVVVKKKK........................................",
    ".KVNUUUUNNNNNVVVKKK.....................................",
    "..KVNNUUUUUNNNNNNVVKK...................................",
    "..KVNNLLUUUUUUNNNNNVVKKK................................",
    "..KVVNLLLLUUUUUUUNNNNNVVKKK.............................",
    "...KVNNLLLLLUUUUUUUUNNNNVVVKKK..........................",
    "...KVVNNNLLLLLUUUUUUUUNNNNNVVVKKK.......................",
    "....KVNNNNNLLLLUUUUUUUUUUNNNNNVVVKK.....................",
    "....KVVNNNNNNLLLLUUUUUUUUUUNNNNNVVVKKK..................",
    ".....KVVNNNNNNLLLLLUUUUUUUUUUUNNNNNVVVKK................",
    ".....KVVNNNNNNNNLLLLLUUUUUUUUUUUNNNNNVVVK...............",
    "......KVVNNNNNNNNNLLLLUUUUUUUUUUUUUNNNNVVK..............",
    ".......KVNNUUNNNNNNNLLLLUUUUUUUUUUUUUNNNVK..............",
    "........KVNNNUUNNNNNNLLLLLUUUUUUUUUUUUUNNVK.............",
    "........KVNNNNNUUNNNNNNLLLLLUUUUUUULUUUUNVVK............",
    ".........KVNNNNNNUUNNNNNNLLLLUUUUUUULUUUUNVVK...........",
    "..........KNNNNVVNNUUUNNNNNLLLLUUUUUULUUUUNVK...........",
    "..........KVNNNNNVVNNNUUNNNNLLLLLUUUUULUUUNNVK..........",
    "...........KVNNNNNNVVNNNUUNNNNLLLLLUUUULUUUNNVK.........",
    "............KVVNNNNNNVVNNNUUNNNNLLLLUUUULLUUNVVK........",
    ".............KKVVNNNNNNVVNNNUUNNNNLLLLUUUULUUNVK........",
    "...............KKVNNNNNNNVVNNNNNNNNLLLLLUUULUUNVK.......",
    ".................KKVNNNNNNNVVNNNNNNNNLLLLLUULUUNVK......",
    "...................KKVNNNNNNNVVNNNNNNNNLLLLUULUNVVK.....",
    ".....................KVVNNNNNNNNNNNNNNNNNLLLLUUUNVK.....",
    "......................KKVNNNNNNNNNNNNNNNNNLLLLLUUNVK....",
    "........................KKVNNNNNNNNNNNNNNNNNLLLLLUNVK...",
    "..........................KKVNNNNNNNNNNNNNNNNNLLLLNVK...",
    "............................KKVVVVVVVVVVVVVVVVNNLLNNVK..",
    "..............................KKKKKKKKVVVVVVVVVVNNNNVK..",
    "......................................KKKKKKKKKKVVVNNVK.",
    "................................................KKVVVVK.",
    "..................................................KKKVVK",
    ".....................................................KK."
  ] };

  const sweet = { x: -12, y: -10, rows: [
    ".........KKKKKKK.........",
    "......KKKJJJJJHHKK.......",
    ".....KJJJJJJJJJJJHKK.....",
    "....KJTTyyyTTTTJJJHHK....",
    "...KJyTTTIITTTTTJJJHHK...",
    "..KJyyTIIIITTTTTTJJJHHK..",
    ".KJyyIIIIITTTTTTTTJJJHjK.",
    ".KJyyIIITTTTTTTTTyJJJHHK.",
    ".KJyFFFTTTTTTTTyyyJJJHHK.",
    "KjJJFFFTTTTTTyyyyJJJJHHjK",
    "KjJTTTTTyyyyyyyyJJJJJHHjK",
    "KjHJJJJJyyyyyJJJJJJJOOHjK",
    ".KjHJJJJJJJJJJJJJJJOOOjK.",
    ".KjHHJJJJJJJJJJJGGGOOHjK.",
    ".KjjHHJJJJJJJJJJGGGOHjjK.",
    "..KjjHHHHJJJJJHOOOHHjjK..",
    "...KjjjHHHHHHHHOOHjjjK...",
    "....KjjjjHHHHHHHjjjjK....",
    ".....KKjjjjjjjjjjjKK.....",
    ".......KKKjjjjjKKK.......",
    "..........KKKKK.........."
  ] };

  const dust = { x: -12, y: -11, rows: [
    "..........KKKKK..........",
    ".......KKKJJJJJKKK.......",
    ".....KKOOTTTTTOOJJKK.....",
    "....KTTIIIIITTTTTTJJK....",
    "...KTIIIIIIIIITTTTTJJK...",
    "..KTIIFFFIIOOIITTTTTJJK..",
    ".KTIIIFFFIIOOIIITTTTTJK..",
    "KTTTIIIIIIIIIIITJJTTTTJK.",
    "KTTTTIIOOIIIIITTJJTTTTJK.",
    "KTTTTTTIIIIIITTTTTIITTJHK",
    "KHTTTTTTTTTIITTTTTIITJJHK",
    "KHOTTGGGTTTTTTTTTTIIOJJHK",
    "KHJOTGGGTTTTTTIITTTOJJJHK",
    "KHJOOTTTTTTTTTIITTOOJJJHK",
    ".KHJOOOOOTTTTTOOOOOJJJHK.",
    ".KHJJOOOOOJJJOOOOOOOJJHK.",
    "..KHJJJOOOOOOOOOJOOOJHK..",
    "..KHHJJJJJJJJJJJJJJJHHK..",
    "...KHHHJJJJJJJJJJJHHHK...",
    "....KKHHHHJJJJJHHHHKK....",
    "......KHHHHHHHHHHHK......",
    ".......KKKHHHHHKKK.......",
    "..........KKKKK.........."
  ] };

  const pick = { x: 25, y: -1, rows: [
    "................KKK....",
    "...............KjjjKKK.",
    "..............KjHHTTjjK",
    "..............KHHTTTHjK",
    ".............KjHTTTHHjK",
    "............KjHHTTHHHjK",
    "...........KjHHTTTHHjK.",
    "...........KjHTTTHHjK..",
    "..........KjHTTTHHjK...",
    ".........KjHHTTHHjK....",
    ".........KHHTTTHjK.....",
    "........KjHTTTHjK......",
    ".......KjHTTTHjK.......",
    "......KjHTTTHjK........",
    "......KjHTTHHK.........",
    ".....KjHTTTHjK.........",
    "....KjHTTTHjK..........",
    "....KjHTTHjK...........",
    "...KjHHHHjK............",
    "..KjHHHHjK.............",
    ".KjHHHHjK..............",
    ".KjHHHjK...............",
    "KjHHHjK................",
    ".KjHjK.................",
    "..KjK..................",
    "...K..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 20, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const lift = pulse(t, 14, 30, 47, 66);
    const press = pulse(t, 3, 12, 60, 70);
    const x = 26 + Math.round(2 * Math.sin(t * Math.PI / 9) * lift);
    const y = 23 - Math.round(11 * lift);
    paint(leaf);
    paint(sweet, 15, 29);
    paint(sweet, 36, 36);
    if (lift) for (let i = y; i <= 36; i++) {
      const f = (i - y) / (36 - y);
      const w = Math.round(2 + 6 * (1 - f) ** 3 + 2 * f ** 8);
      const u = Math.round(x * (1 - f) + 26 * f + 2 * lift * Math.sin(f * Math.PI));
      span(u - w, i, w * 2 + 1, "H");
      span(u - w + 1, i, w, "T");
      dot(u - w + 1, i, "I");
    }
    paint(dust, x, y);
    paint(pick, x - 26 + Math.round(6 * (1 - press)), y - 23 - Math.round(7 * (1 - press)));
    return canvas;
  };
})();
return warabimochi_16bit;
},
function(){
const skytrain_16bit = (() => {
  // 空港のモノレール　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const track = { x: -1, y: 33, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK.",
    "KDCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCDK",
    "KDCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCDK",
    "KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK",
    "KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK",
    "KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDK",
    "KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDK",
    "KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK",
    "KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const car = { x: -1, y: 5, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....................",
    "...KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK...................",
    "..KDDSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADDKKK................",
    "..KDSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAADDDKK..............",
    ".KDDCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASDDK.............",
    "KDDCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASDK............",
    "KDAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCASDK...........",
    "KDACCCCCCCCCCCCCCCCCCCCCCCCCCCCCaaaaaaaaaaCASDK..........",
    "KDACCabbbbaCCCabbbbaCCCabbbbaCCCaaaddddbbaaCASDK.........",
    "KDACaddddddaCaddddddaCaddddddaCCaaabnnddbbaaASDDK........",
    "KDACacnnnnbaCacnnnnbaCacnnnnbaCCCaabnnndbbbaaASDDK.......",
    "KDACacnnnnbaCacnnnnbaCacnnnnbaCCCaabbnnndbbbaaASDK.......",
    "KDACacccccbaCacccccbaCacccccbaCCCaabbdnnndbbbaaASDK......",
    "KDACacccccbaCacccccbaCacccccbaCCCaabbbdnnnbbbbaCASDK.....",
    "KDACabcccbbaCabcccbbaCabcccbbaCCCCaabbbbnndbbbbaAASDK....",
    "KDCCaabbbbaaCaabbbbaaCaabbbbaaCCCCCCaabbbbbbbbbbaASDDK...",
    "KDCCCaaaaaaCCCaaaaaaCCCaaaaaaCCCCCCCCCaabbbbbbbbbaASDDK..",
    "KDCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCaaaaabbbbbaASDK..",
    "KDCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCaaaaaaSDDK.",
    "KDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaCCCCCCCCCCCCCCCASDK.",
    "KDddddddddddddddddddddddddddddccccccccaaaaaCCCCCCCCCASDK.",
    "KDcccccccccccccccccccccccccccccccccccccccccBBBBBBBBCCSDK.",
    "KDccccccccccccccccccccccccccccccccccccccccBBSSSSSSBBccDDK",
    "KDccccccccccccccccccccccccccccccccccccccccBSSSSSSSSBccSDK",
    "KDccccccccccccccccccccccccccccccccccccccccBSSSSSSSSBccSDK",
    "KDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBSSSSSSBBaaDDK",
    "KDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBBBBBBBaaaDK.",
    "KDAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAASSSDDK.",
    "KDSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAASSSSSDK..",
    "KDDSSAAAADDDDDDDAAAAAAAAAAAAAAAAAAADDDDDDDAAAASSSSSSDDK..",
    ".KDDSSSSDDDDDDDDDSSSSSSSSSSSSSSSSSDDDDDDDDDSSSSSSSSDDK...",
    "..KDDDSSDDDDDDDDDSSSSSSSSSSSSSSSSSDDDDDDDDDSSSSSSDDDK....",
    "...KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 11, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(track);
    for (let i = 0; i < 3; i++) {
      const x = 1 + ((i * 17 + 51 - Math.floor(t * 51 / 24) % 51) % 51);
      stroke(x, 35, x + 2, 42, 2, "D");
      stroke(x + 1, 35, x + 3, 42, 1, "S");
    }
    const h = Math.round(.62 * Math.sin(t * Math.PI / 6));
    paint(car, 0, h);
    const lamp = (t + 20) % 48;
    if (lamp >= 8 && lamp < 42) {
      for (let j = 0; j < 3; j++) span(42, 27 + h + j, 8, j === 2 ? "G" : "Y");
      span(43, 27 + h, 5, "W");
      if (lamp < 17) shine(49, 27 + h, 5 - Math.abs(lamp - 12));
    }
    return canvas;
  };
})();
return skytrain_16bit;
},
function(){
const cocoon_16bit = (() => {
  // まゆから羽化　12fps・80コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    E: "#bf1c39", R: "#f43c49", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", o: "#ff6b22"
  };

  const twig = { x: -1, y: 0, rows: [
    "............................................KK.......",
    ".........................................KKKHHK......",
    "......................................KKKHHHJJHKK....",
    "...........KKKKK....................KKHHHOOJJJJJHK...",
    ".....KKKKKKHHHHHKKKKK............KKKHHOOOJJJJJJJJHK..",
    ".KKKKHHHHHHHTTTTTTHHHKKKKK....KKKHHOOOJJJJJJJJJHKK...",
    "KHHHHHJTTTTTTTTTTTJJJHHHHHKKKKHHOOOJJJJJJJJJHHKK.....",
    "KHJJJJJTTTTTTJJJJJJJJJJJOOOHHOOOJJJJVVVVVVVVKK.......",
    ".KJJJJJJJJJJJJJJJJJJJJJOOOOOOJJJJJJJJVUUUUUUVK.......",
    ".KHJJJJJJJJHHHHHHJJJJJHOOOOOHJJJJJJJHHVULLUUUVK......",
    "..KJJJHHHHHKKKKKKHHHHHHOOOOOHJJHHHHHHKKVUULLUUVKK....",
    "..KHHHKKKKK......KKKKKHHOOOHHHHHKKKKK.KVVVUULLUUVK...",
    "...KKK................KHHHHHKKKK.......KVVVVUUUUUVK..",
    ".......................KHHHK............KVVVVVVVUUVK.",
    "........................KKK..............KKKKKVVVVVVK",
    "..............................................KKKKKK."
  ] };

  const caseHalf = { x: 13, y: 10, rows: [
    "...........K...",
    ".........KKVK..",
    ".......KKVNVK..",
    ".....KKVVNNK...",
    "....KVVNNUVK...",
    "...KVVNNLUK....",
    "...KVNULLUK....",
    "..KVNUULLUVK...",
    ".KVVNULLUUVK...",
    ".KVNUULLUUNVK..",
    "KVVNULLLUNNVK..",
    "KVNUULLLUNNNVK.",
    "KVNUYYYLUNNVK..",
    "KVNUYYYUUNNVK..",
    ".KVNUULUUNVK...",
    ".KVNUULUUNNVK..",
    ".KVNUUUUUNNVK..",
    ".KVNNUUUUNNNVK.",
    "..KVNUUUUUNNVK.",
    "..KVVNUUUUNNNVK",
    "...KVNNUUUNNNVK",
    "...KVVNNNUNNNVK",
    "....KVVNNNNNNK.",
    ".....KVVVNNNVK.",
    "......KKVVVNK..",
    "........KKVVK..",
    "..........KK..."
  ] };

  const otherHalf = { x: 21, y: 10, rows: [
    "...K...........",
    "..KVKK.........",
    "..KUVVKK.......",
    ".KVUUUVVKK.....",
    ".KVULUUVVVK....",
    "KVUULLUUUVVK...",
    "KVUUULLLUUVK...",
    ".KVUULLLLUVVK..",
    ".KVUULLLLUUVK..",
    "..KVULYYYYYVVK.",
    "..KVUUYYYYYUVK.",
    "...KVULLLLLUVK.",
    "..KVUULLLLLUUVK",
    "..KVUULLLLLUUVK",
    ".KVUULLLLLLUUVK",
    "..KUULLLLLUUVK.",
    "..KVUULLLNNUVK.",
    "...KUUUNNLUVVK.",
    "...KVNNUUUUVK..",
    "....KUUUUUVVK..",
    "....KVUUUUVK...",
    "....KVUUUVVK...",
    "...KVVUUVVK....",
    "...KVUVVKK.....",
    "..KVVVKK.......",
    "..KVKK.........",
    "...K..........."
  ] };

  const west = { x: 0, y: 24, rows: [
    "...KKKKK...................",
    "..KKKKKKKKKKK..............",
    "..KKKKKKKKKKKK.............",
    ".KKKEEEEKKKKKKK............",
    ".KKKEoooEEEKKKKK...........",
    "KKKWWooooooKKKKKKK.........",
    "KKKWWooGGoooKKKKKKK........",
    "KKKWWoooGGGGKKKEKKKK.......",
    ".KKEEooooGGGGKKoEKKKK......",
    ".KKKEoooooGGGKKKoEKKKK.....",
    ".KKKEooooooGGGKKooEKKKK....",
    ".KKKKFFoooooGGKKoooEKKK....",
    "..KKKFFEoooooGGGGooEKKKK...",
    "..KKKKEEKKKKKKoGGGooEKKK...",
    "...KKKKKKKKKKKKKKKKKoEKKK..",
    "....KKKKKKEEoKKKKKKKooKKK..",
    "......KKKKKKEEEoooooGoEKKK.",
    ".......KKKKKKKEEEEEEoooKKK.",
    "........KKKKKKKRRKKEEEEEKKK",
    ".......KKKKKKRRRKKRRRKKKKKK",
    "......KKKKKRRRRTKKTTTRRRKKK",
    ".....KKKKRRRRTTTKKTTRRRKKKK",
    "....KKKKRRRTTTTTKKTRRRKKKKK",
    ".....KKKKRTTTTTKKKTRRRKKKKK",
    ".....KKKKKRYYTTKKTRRRKKKKK.",
    "......KKKKRYYRRKKRRRKKKKK..",
    ".......KKKKRRRRKKRRKKKK....",
    ".......KKKKKKKKKKKKKKK.....",
    "........KKKKKKKKKKKKK......",
    ".........KKKKKKKKKK........"
  ] };

  const east = { x: 24, y: 24, rows: [
    "...................KKKKK...",
    "..............KKKKKKKKKKK..",
    ".............KKKKKKKKKKKK..",
    "............KKKKKKKEEEEKKK.",
    "...........KKKKKEEEoooEKKK.",
    ".........KKKKKKKooooooWWKKK",
    "........KKKKKKKoooGGooWWKKK",
    ".......KKKKEKKKGGGGoooWWKKK",
    "......KKKKEoKKGGGGooooEEKK.",
    ".....KKKKEoKKKGGGoooooEKKK.",
    "....KKKKEooKKGGGooooooEKKK.",
    "....KKKEoooKKGGoooooFFKKKK.",
    "...KKKKEooGGGGoooooEFFKKK..",
    "...KKKEooGGGoKKKKKKEEKKKK..",
    "..KKKEoKKKKKKKKKKKKKKKKK...",
    "..KKKooKKKKKKKoEEKKKKKK....",
    ".KKKEoGoooooEEEKKKKKK......",
    ".KKKoooEEEEEEKKKKKKK.......",
    "KKKEEEEEKKRRKKKKKKK........",
    "KKKKKKRRRKKRRRKKKKKK.......",
    "KKKRRRTTTKKTRRRRKKKKK......",
    "KKKKRRRTTKKTTTRRRRKKKK.....",
    "KKKKKRRRTKKTTTTTRRRKKKK....",
    "KKKKKRRRTKKKTTTTTRKKKK.....",
    ".KKKKKRRRTKKTTYYRKKKKK.....",
    "..KKKKKRRRKKRRYYRKKKK......",
    "....KKKKRRKKRRRRKKKK.......",
    ".....KKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKK........",
    "........KKKKKKKKKK........."
  ] };

  const insect = { x: 19, y: 29, rows: [
    "..K...............",
    ".KKK...........K..",
    "KKKKK.........KKK.",
    ".KKKK..KKK...KKKKK",
    "..KKKKKBBBK.KKKKK.",
    "....KKBBBKKKKKKK..",
    "....KBBBKWWKK.....",
    "...KKBBBKWWKKK....",
    "...KKBBBKNNKKK....",
    "...KKKBBBKKKKK....",
    "...KDKKBBBKKK.....",
    "..KDDHKKKKKK......",
    "..KDDHHKKKK.......",
    "..KDDGGGDDK.......",
    "..KDDGGGDDK.......",
    "..KDDHHHDDK.......",
    "..KDDHHHDDK.......",
    "..KDDTTTDDK.......",
    "..KDDTTTDDK.......",
    "..KDDHHHDDK.......",
    "...KDDDDDK........",
    "....KDDDK.........",
    ".....KKK.........."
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
    const t = frame % 80;
    const k = (t + 39) % 80;
    const crack = pulse(k, 5, 20, 56, 73);
    const leave = pulse(k, 13, 31, 54, 67);
    const spread = pulse(k, 25, 39, 51, 63);
    paint(twig);
    tilt(caseHalf, 24, 13, .39 * crack);
    tilt(otherHalf, 24, 13, -.39 * crack);
    if (leave > 0) {
      const dy = Math.round((leave - 1) * 20);
      const scale = .21 * leave + .79 * spread;
      const width = scale * (.9 + .1 * Math.cos(k * Math.PI / 5));
      stretch(west, 25, 41, width, .5 + .5 * scale, 0, dy);
      stretch(east, 25, 41, width, .5 + .5 * scale, 0, dy);
      stretch(insect, 25, 40, Math.min(1, leave * 2), leave, 0, dy);
    }
    return canvas;
  };
})();
return cocoon_16bit;
},
function(){
const reflector_16bit = (() => {
  // 野外の反射望遠鏡　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    G: "#ffbf2f", Y: "#fff28a", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const tripod = { x: -1, y: 23, rows: [
    ".................KKKKKKKKKKKKKKK................",
    "................KSSSSSSSSSSSSSSSK...............",
    "...............KSCCCCCCCCCCCCCCCSK..............",
    "..............KBAAAAAAAAAAAAAAAASBK.............",
    "..............KBAAAAAAAAAAAAAAAASBK.............",
    "..............KBSAAAAAAAAAAAAAASSBK.............",
    "...............KBSSSSSSSSSSSSSSSBK..............",
    "................KBBBBBBBBBBBBBBBK...............",
    ".................KKWABAAAASBSSDDK...............",
    ".................KWAABAAAASBCSSDDK..............",
    "................KWAAABAAAASBCSSDDK..............",
    "...............KWAAAABAAAASBSCSSDDK.............",
    "..............KWAAAADBAAAASBSSCSSDDK............",
    ".............KWAAAADDBAAAASBDSSCSSDDK...........",
    ".............KWAAADDDBAAAASBDDSSCSSDDK..........",
    "............KWAAADDDDBAAAASBKDDSCSSDDK..........",
    "...........KWAAAADDDKBAAAASBKKDDSCSSDDK.........",
    "..........KWAAAADDDKKBAAAASBK.KDSSCSSDDK........",
    ".........KWAAAADDDDKKBAAAASBK..KDSSCSSDDK.......",
    "........KWAAAADDDDK.KBAAAASBK..KDDSCSSDDK.......",
    ".......KWAAAADDDDK..KBAAAASBK...KDDSCSSDDK......",
    "......KWAAAADDDDK...KBAAAASBK....KDSSCSSDDK.....",
    "......KWAAADDDDK....KBAAAASBK.....KDSSCSSDDK....",
    "..KKKKWAAADDDDK.....KBAAAASBK.....KDDSCSSDDKKK..",
    ".KDBBBBBDADDDK......KBAAAASBK......KDDSDBBBBBDK.",
    "KDBSSSSBBDDDK.......KDBBBBBDK.......KDDBSSSSBBDK",
    "KDBSSSSBBDDDK......KDBSSSSBBDK.......KDBSSSSBBDK",
    "KDDBBBBBDDDK.......KDSSSSSSBDK.......KDDBBBBBDDK",
    ".KDDDDDDDDK........KDBSSSSBBDK........KDDDDDDDK.",
    "..KKDDDDDK.........KDDBBBBBDDK.........KDDDDDK..",
    "....KKKKK...........KDDDDDDDK...........KKKKK...",
    ".....................KKKKKKK...................."
  ] };

  const tube = { x: 0, y: 2, rows: [
    "...................................KKK............",
    ".............KKKKK................KDDDKKK.........",
    "...........KKCSSKKK.............KKDSSSDDDK........",
    "..........KDCSSSKKK...........KKaDSSaaSSSDK.......",
    "........KKCCSSSSKKK.........KKaaDSSaaaaaaSDK......",
    ".......KDCSSSSSKKKK.......KKaabDSSSaacdccaSDK.....",
    "......KDCSSSSSKKKKK.....KKYGGHDSSSaccdddccaSDK....",
    ".....KCCSSSSKKKKKDK...KKaaGYGGDSSaccdnnddcaaSDK...",
    "....KCSSSSSKKKKKDDDKKKaabcGYGGHDSacccnnnddcaaSDK..",
    "....KSSSSSKKKKCDDDDDaabcddHGYGGDSSaccdnnndccaSDK..",
    "....KSSSKKKKKCCDDDaabcddddHGYGGDSSacccdnnndcaSDK..",
    "....KKKKKKKKCCCCaabcdddddddHGYGGDSaaccddnnndcaSDK.",
    "....KKKKKKKDCCaabcdddddddddHGYGGDSaacccddnndcaSDK.",
    ".....KKKKKKKaabcdddddddddddcHGYGDSSaaccdddddcaSDK.",
    "........KKaabcddWWdddddddcccHGGYGDSaacccddddccSDK.",
    "......KKaabcddWWWWdddddccccccHGYGDSSaaccccddccaSDK",
    "....KKaabcddWWWWWddddccccccccHHGYGDSSaacccccccaSDK",
    "..KKCAADddWWWWWdddddccccccccccHGYGGDSSSaaccccaaSDK",
    ".KaaACAADWWWWdddddcccccccccccccHGYGGDSSSaacaaaSDK.",
    "KabcACAADWWdddddcccccccccccccbbHGYGGHDDSSSaaSSSK..",
    "KabdDACAADddddcccccccccccccbbbbbHGYGGHDDSSSSSSDK..",
    "KabbdACAADddcccccccccccccbbbbbbbHGYGGHHDDDSSSDK...",
    "KaabdDACAADccccccccccccbbbbbbbbbbHGYGGHHaaDDDK....",
    ".KabcdACAADccccccccccbbbbbbbbbbbbHGGGGHHKKKKK.....",
    ".KabcdDACAADcccccccbbbbbbbbbbbbbbbHGGGHHK.........",
    ".KabbccACAADcccccbbbbbbbbbbbbbbbbaHHHHHHK.........",
    ".KabbccDACAADccbbbbbbbbbbbbbbbbaaaKHHHHHK.........",
    ".KabbcccACAADbbbbbbbbbbbbbbbbaaaKK.KKKKK..........",
    ".KaabcccDACAADbbbbbbbbbbbbbaaaKK..................",
    "..KabbcccACAADbbbbbbbbbbbaaaKK....................",
    "..KabbcbbDACAADbbbbbbbbaaaKK......................",
    "..KabbbbbbACAADbbbbbbaaaKK........................",
    "..KaabbbbbDACAADbbbaaaKK..........................",
    "...KaaabbbbACAADbaaaKK............................",
    "....KKaaabbDAAADaaKK..............................",
    "......KaaaabAAADKK................................",
    ".......KKaaaDDDDK.................................",
    ".........KKaKKKK..................................",
    "...........K......................................"
  ] };

  const pivot = { x: 15, y: 19, rows: [
    ".....KKKKK.....",
    "...KKBBBBBK....",
    "..KSAAASSSBK...",
    ".KSAAAAASSSBK..",
    ".KAAAAGGGSSBBK.",
    "KSSAAYYYGGSSBK.",
    "KSSSHYYYGGHSBDK",
    "KSSSHYYYGGHSBDK",
    "KDSSHHGGGHHBBDK",
    ".KSSSHHHHHSBDK.",
    ".KDSSSHHHSBDDK.",
    "..KDDBBBBBDDK..",
    "...KDDDDDDDK...",
    "....KKDDDKK....",
    "......KKK......"
  ] };

  const star = { x: 42, y: -5, rows: [
    ".......K.......",
    "......KHK......",
    "......KGHK.....",
    ".....KHGGK.....",
    "....KKHGGHK....",
    ".KKKHHGGGGHKKK.",
    "KHHHHGYYYGGGGHK",
    ".KGGGGYYYGGGHK.",
    "..KGGGYYYGGHK..",
    "...KHGYYYGHK...",
    "...KHGGGGGHK...",
    "...KHGGGGGGK...",
    "..KHGGGHGGGHK..",
    "..KHGHHKHHGHK..",
    "..KHHKK.KKHHK..",
    "...KK.....KK..."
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
    const t = frame % 72;
    const rise = pulse(t, 8, 26, 45, 64);
    const angle = .39 - .55 * rise;
    paint(tripod);
    tilt(tube, 22, 26, angle);
    paint(pivot);
    paint(star);
    if (rise > .9) {
      const size = Math.round(2 + Math.sin(t * Math.PI / 5));
      shine(49, 2, 2 + size, "Y");
      shine(38, 10, size + 1, "Y");
      shine(38, 10, 1);
    }
    return canvas;
  };
})();
return reflector_16bit;
},
function(){
const dodge_16bit = (() => {
  // 攻撃をかわす　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", H: "#733828", G: "#ffbf2f",
    Y: "#fff28a", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55"
  };

  const hood = { x: 1, y: 9, rows: [
    ".......................KKKKK...............",
    ".....................KKVVVVVKKKKK..........",
    "...................KKVVNNNNVVVVVVK.........",
    "..................KVVVNNUUUUNNNNVVK........",
    ".................KVVNNUUUUUUUUUUNVVK.......",
    ".................KVNUUULLUUUUUUUUNVVK......",
    "................KVVUUULLLUUUUUUUUUUNVK.....",
    "................KVNUULLLUUUUUUUUUUUUNVK....",
    "...............KVVUULLLUUUUKKDDDDDUUUNVK...",
    "...............KVNULLLUUKKDDDDDDDDDDDNNVK..",
    ".............KKVVULLLUKKDDDDDDDDDDDDDDDVK..",
    "...........KKVVVUULLNKKDDDDDDDDDDDDDDDDDK..",
    ".........KKVVVVNUUNNKKKDDDKKKDDDDDDDKKDDK..",
    ".......KKVVNNNNUNNNKKKDDDKKWWKDDDDDKWWKDDK.",
    "......KVVNNNNNNNNNNKKKDDDKKWWKDDDDDKWWKDDK.",
    ".....KVVVVVVVVNNNNKKKKDDDKKKKKDDDDDKKKKDDK.",
    "......KKKKKVVNNNNNKKKKKDDKYYYKDDDDDKYYKDKK.",
    ".........KVNNNNNNNKKKKKDDKYYYKDDDDDKYYKDKK.",
    "........KVNNNNNNNNNKKKKKDDYYYDDDDDDDYYDKVK.",
    ".......KVNNNNNNNNNNKKKKKKKDDDDDDDDDDDKKKVK.",
    "......KVVVVNNNNNNNNNKKKKKKKKKDDDDDKKKKKVK..",
    ".......KMMMMMMMMMNNNNKKKKKKKKKKKKKKKBBBK...",
    "......KMMRRRRRRMMMMMMMMMMMMMKKKKKKKBBBBBK..",
    "....KKMMPPPPRRRRRNNNRRRRRRRMMMMMMUBBBBBBBK.",
    "...KMMRRPPPPPPUUUUUUUNRRRRRRRRRRLKBBBBBBBKK",
    "..KMMRRRRRRPPPULLLLLUNNRRRRRRRRLLKBBBBBBBKK",
    ".KMMRRRRRRRRRUULLLLLUUNMMRRRRRVULKKBBBBBKKK",
    "KMMMMMMMMMMRRUULAAALUUNVNNNMMMVUUUKKBBBKKK.",
    ".KKKKKKKKMMMRUUAAAAAUUNVNNNNNNVVUUUKKKKKK..",
    ".........KKMMVAAAAAAANNVNNNNNNNVVUUUKKKK...",
    "...........KKDAAAAAAADVNNNNNNNNNVVVVVKK....",
    "............KDAAAAAAADVNNNNNNNNNNVVVK......",
    "............KDDAAAAHGGGGGGGGGGGHHVKK.......",
    ".............KDDAAAHHHHHHHHHHHHHHK.........",
    "..............KDDDDHHHHHHHHHHHHHHK.........",
    "...............KDDDKKKKKKKKKKKKKK..........",
    "................KKK........................"
  ] };

  const feet = { x: 16, y: 41, rows: [
    "...KKKKK.......KKKKKK...",
    "..KDDDDDK.....KDDDDDDK..",
    ".KDBBBBDDK...KDBBBBBDDK.",
    "KKBBBBBBDKK.KKBBBBBBBDKK",
    "KKBBBBBBDKK.KKBBBBBBBDKK",
    "KKBBBBBBDKK.KKBBBBBBBDKK",
    "KKBBBSSSSKK.KKBBBSSSSDKK",
    "KKBBBSSSSKK.KKBBBSSSSDKK",
    "KKDBBBBDDKK.KKDBBBBBDDKK",
    ".KKDDDDDKK...KKDDDDDDKK.",
    "..KKKKKKK.....KKKKKKKK..",
    "...KKKKK.......KKKKKK..."
  ] };

  const arrow = { x: -1, y: 35, rows: [
    "...................K...............",
    "..................KMKK.............",
    ".KKKK.............KMMMKK...........",
    "KMMMMKKKK..........KRMMMKK.........",
    ".KMRRMMMMK.........KRRRMMMK........",
    ".KMMRRRRMMK........KMRPRRMMKK......",
    "..KMRRRRRMMK.......KMRPPPRRMMKK....",
    "..KMMRRRRRMMKKKKKKKKKRRPPPPRRMMKK..",
    "...KMRRRRRRMMGGGGGGGGMRPPPPPPRRMMK.",
    "...KMMRRRRRRMMGGGGGGGMRPPPPPPPRRMMK",
    "...KMRRRRRRMMHHHHHHHHMRRRRRRRRRMMK.",
    "..KMMRRRRRMMHHHHHHHHHRRRRRRRRMMKK..",
    "..KMRRRRRMMKKKKKKKKKMRRRRRRMMKK....",
    ".KMMRRRRMMK........KMRRRRMMKK......",
    ".KMRRRMMMK.........KRRRMMMK........",
    "KMMMMKKKK..........KRMMMKK.........",
    ".KKKK.............KMMMKK...........",
    "..................KMKK.............",
    "...................K..............."
  ] };

  const dust = { x: -5, y: -4, rows: [
    "...SSSS.....",
    "..SWWWCSS...",
    ".SWWWWWCWS..",
    "SWWWWWWWWWS.",
    "SCWWWWWWWWWS",
    "SCCWWWCWWWS.",
    ".SCCCCCCWS..",
    "..SSCCCSS...",
    "....SSS....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 18, 1, 1);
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
    const k = (t + 23) % 56;
    const air = Math.max(0, Math.min(1, (k - 9) / 27));
    const lift = Math.sin(air * Math.PI);
    const dy = -Math.round(19 * lift);
    const duck = pulse(k, 4, 7, 9, 12) + pulse(k, 34, 36, 37, 43);
    const x = Math.round(3 * lift);
    if (k >= 10 && k < 36) {
      const progress = (k - 10) / 26;
      const px = Math.round(-23 + progress * 63);
      const from = Math.max(0, -px - arrow.x);
      const to = Math.min(arrow.rows[0].length, 55 - px - arrow.x);
      const trail = { x: arrow.x + from, y: arrow.y, rows: arrow.rows.map(row => row.slice(from, to)) };
      paint(trail, px);
    }
    stretch(feet, 27, 42, 1 + lift * .3, 1 - lift * .5, x, dy);
    stretch(hood, 25, 42, 1, 1 - .15 * duck, x, dy);
    if (k >= 36 && k < 46) for (const s of [-1, 1]) {
      const f = (k - 36) / 10;
      stretch(dust, 0, 0, 1 - f, 1 - f, 27 + Math.round((12 + 10 * f) * s), 48 - Math.round(7 * f));
    }
    return canvas;
  };
})();
return dodge_16bit;
},
function(){
const deskshare_16bit = (() => {
  // 画面共有を始める　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", X: "#3bd7bf", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const monitor = { x: -1, y: 6, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KbbbbbbbbbbbbbbbbbbbbbbbbbbbbK....",
    "...KbddddddddddddddddddddddddddddbK...",
    "..KbcaaaaaaaaaaaaaaaaaaaaaaaaaaaabbK..",
    ".KbcaccccccccccccccccccccccccccccabbK.",
    "KacacddddddddddddddddddddddddddddcabaK",
    "KacacddddddddddddddddddddddddddddcabaK",
    "KacacddddddddddddddddddWWWdddddddcabaK",
    "KacacdddddddYYYGdddddddWWWdddddddcabaK",
    "KacacdddddYYYYYYYGGWWWWWWWWddddddcabaK",
    "KacacddddYYYYYYYYYGWWWWWWWWddddddcabaK",
    "KacacdddYYYYYYYYYYYGGddddddddddddcabaK",
    "KacacdddYYYYYYYYYYYGGddddddddddddcabaK",
    "KacacddYYYNNYYYYYYYYGdddddVVVVVVVcabaK",
    "KacacddNNUUUNNYYYYYYGGdddVLLLLLLLcabaK",
    "KacacUUUUUUUUUNNYYYYGGddVLLLLLLLLcabaK",
    "KacacUUUUUUUUUUUNNYGGGVVLLLLLLLLLcabaK",
    "KacacUUUUUUUUUUUUUNGGVLLLLLLLLLLLcabaK",
    "KacacUUUUUUUUUUUUUUUVLLLLLLLLLLLLcabaK",
    "KacacUUUUUUUUUUUUUUVLLLLLLLLLLLVVcabaK",
    "KacacUUUUUUUUUUUUVLLLLLLLLLVVVVVVcabaK",
    "KacacUUUUUUUUUUVVLLLLLLVVVVVVVVVVcabaK",
    "KacacUUUUUUUUVVLLLLLVVVVVVVVVVVVVcabaK",
    "KacacUUUUUUVVLLLLVVVVVVVVVVVVVVVVcabaK",
    "KacacUUUUUVVLLVVVVVVVVVVVVVVVVVVVcabaK",
    "KacaaccccccccccccccccccccccccccccaabaK",
    "KacaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabaK",
    "KabaaaaaaaaaaaaannnnnnaaaaaaaaaaaaabaK",
    ".KabaaaaaaaaaaaannnnnnaaaaaaaaaaaabaK.",
    "..KabaaaaaaaaaaaaaaaaaaaaaaaaaaaabaK..",
    "...KabbbbbbbbbbbbbbbbbbbbbbbbbbbbaK...",
    "....KaaaaaaaaaaaaaaaaaaaaaaaaaaaaK....",
    ".....KKKKKKKKDBBBBBBBBBBDKKKKKKKK.....",
    "............KDSSSSSSSSSBDK............",
    "............KDSSSSSSSSSBDK............",
    "............KDSSSSSSSSSBDK............",
    "........KKKKDBSSSSSSSSSBBDKKK.........",
    "......KKDBBBBBBBBBBBBBBBBBBDDKK.......",
    ".....KDBBAAAAAAAAAAAAAAAAAABBDDK......",
    ".....KDBBAAAAAAAAAAAAAAAAAABBDDK......",
    ".....KDBBBBBBBBBBBBBBBBBBBBBBDDK......",
    ".....KDDDDDDDDDDDDDDDDDDDDDDDDDK......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const phone = { x: 36, y: 17, rows: [
    "....KKKKKKKKKKKK....",
    "...KBBBBBBBBBBBBK...",
    "..KBAAAAAAAAAAAABK..",
    ".KBSaaaSSSSSSaaaBBK.",
    "KDSaaaaaaaaaaaaaaBDK",
    "KDaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaCCCCaaaaaaDK",
    "KDBaaaaaCCCCaaaaaBDK",
    ".KDBaaaaaaaaaaaaBDK.",
    "..KDBBBBBBBBBBBBDK..",
    "...KDDDDDDDDDDDDK...",
    "....KKKKKKKKKKKK...."
  ] };

  const scene = { x: 38, y: 22, rows: [
    ".aaaaaaaaaaaaaa.",
    "acccccccccccccca",
    "adddddddddddddda",
    "adddddddddddddda",
    "adddddddWWWWWdda",
    "adddYYYdWWWWWdda",
    "addYYYYYddddddda",
    "adYYYYYYYdddddda",
    "aGYYYYYYYGddddda",
    "aGYYYYYYYGdddVVa",
    "aUUUUYYYGGdVVLLa",
    "aUUUUUUGGVVLLLLa",
    "aUUUUUUUVLLLLLLa",
    "aUUUUUUVLLLLLLLa",
    "aUUUUUVLLLLLLLLa",
    "aUUUUULLLLLLLVVa",
    "aUUUULLLLLLVVVVa",
    "aUUULLLLLVVVVVVa",
    "aUULLLVVVVVVVVVa",
    "aULLVVVVVVVVVVVa",
    ".aaaaaaaaaaaaaa."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 11, 1, 1);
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
    const link = pulse(k, 3, 24, 52, 69);
    const show = pulse(k, 23, 32, 47, 56);
    paint(monitor);
    paint(phone);
    const route = [[26, 4], [31, 2], [37, 2], [42, 3], [46, 7], [46, 12]];
    for (let i = 0; i < route.length * link; i++) {
      const [x, y] = route[i];
      disk(x, y, 2, "a");
      disk(x, y, 1, k % 18 < 3 * i ? "c" : "X");
    }
    if (show) stretch(scene, 45, 32, 1, show);
    if (show === 1) shine(50, 23, 3 + Math.round(Math.cos(k * Math.PI / 4)));
    return canvas;
  };
})();
return deskshare_16bit;
}
]);
