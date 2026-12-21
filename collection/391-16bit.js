window.pixelBatch("391-16bit",[
function(){
const postman_16bit = (() => {
  // 手紙の配達員　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", s: "#f39964",
    t: "#ffdab3"
  };

  const carrier = { x: -3, y: -2, rows: [
    "..................KKKKKKK...................",
    "...........KKKKKKKKKKKKKKKKK................",
    ".......KKKKKKKKKKKKKKKKKKKKKKKK.............",
    ".....KKKKKKKKKKKKKKKaaaaaKKKKKKKKK..........",
    "....KKKKKKKKKaaaaaabbbbaaaaKKKKKKKKK........",
    "..KKKKKKKaaaabbbbcccbbGGGbaaaaKKKKKKK.......",
    ".KKKKKKaabbbbbccccccbYYYGGbbbaaaKKKKK.......",
    "KKKKKaaabbccccccccbbYYYYYGGbbbbaaaKKK.......",
    "KKKaaaabcccccccbbbbHGYYYGGGHbbaaaaKKKK......",
    "KKKaaabbcccbbbbbbbbHGGGGGGGHaaaaaaKKKK......",
    "KKKKabbbbbbbbbbbbbbHHGGGGGHHGGGGGGaKKK......",
    ".KKKaaaaabbbbbbbbbbbHHGGGHHGGGGGGGaKKKK.....",
    ".KKKKaaaaaaaGGGGGGGGGHHHHHGGGaaaaaaKKKKKK...",
    "..KKKaaGGGGGGGGGGGGGGaHHHBBBKKKKKKKKKKKKKKK.",
    "..KKKKaGGGGGGaaaKKKKKKKBBBBBBBBBBBBKKKKKKKKK",
    "..KKOKaaaaKKKKKKKKKKKKKKKKKBBBBBBBBBBBBKKKKK",
    ".KKKOKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBKKKKK",
    ".KKHOOOHHHHHHHHHHHHHHtttttttttKKtKKKKKKKKKK.",
    ".KKHOOOHHHHHHHHHHHHHHKKKtttttKWWKttKKKKKKK..",
    ".KKHOOHHHHtttHHtHHHHKKWWKttttKWWKttKKKKKK...",
    ".KKHOOHHHtttttHtHHHtKKWWKttttKKKKttKK.......",
    ".KKHJOOHtttttttttHHtKKKKKttttKBBKttKK.......",
    ".KKKHOOHtttttttHtHttKBBBKtttttKKtttKK.......",
    "..KKHJOHtttttttHtttttKKKttttttttttKKK.......",
    "..KKHHJHHtttttHHPPPPttttttttttttttKK........",
    "..KKKHJJHHtttHHtPPPPtttttttttttttsKK........",
    "...KKKHJJHHHHHtttttttttttHHHHttttKKK........",
    "....KKHHJJHHHtttttttttttttttttttKKK.........",
    "....KKKHbbbbbstttttttttttttttttsKK..........",
    "....KKKbbbbbbbstttttttttttttttCKKK..........",
    "...KKKbbbbbbbbbsstttttttttttsCbbKKK.........",
    "...KKbbbbbbbbbbbsssstttttssCCccbbKKK........",
    "..KKKbbbbbbbbbbbHHHsssssCCCCacccbaKK........",
    "..KKabbbbbbbbbbbaOODDCCCCCCCccccbaKK........",
    "..KKabbbbbbbbbbbaOOODDCCCCCaccccbaKK........",
    "..KKabbbbbbbbbbbaDOOODDCCCacccccbaKK........",
    "..KKKabbbbbbbbbaDDDOOODDCaacccccbaKK........",
    "...KKaabbbbbbbaaaaDDOOOODDccccccbaKK........",
    "...KKKaabbbbbaaaaaaDDOOOODDGGcccbaKK........",
    "....KKKaaaaaaaaaaaaaDDDOOODGGcccbaKK........",
    ".....KKKKaaaaaaaaaaaaDDDOOOODDccbaKK........",
    "......KKKacaaaaaaaaaaaaDDOOOODDcbaKK........",
    ".......KKaaaaaaaaaaaaaaaDDDOOODDbaKKK.......",
    ".......KKaaaaaaaaaaaaaaaaDDGGODDbaKKKK......",
    ".......KKaaaaaaaaaaaaaaaaaaGGDDDbaDDKKK.....",
    ".......KKKabcccccccaaaaaaaaaDDDDaBBDDKKK....",
    "........KKKabbbbbbbbbbbbbbbbbbbaBBBBDKKK....",
    "........KKKBaaaaaaaaaaaaaaaaaaaBBBBBDKKK....",
    "........KKKBBBBBBBBDKKKKKKBBBBBBBBBBDKKK....",
    "........KKKBBBBBBBBDKKKKKKBBBBBBBBBBDKKK....",
    "........KKKBBBBBBBBDKKKKKKBBBBBBBBBBDKKK....",
    "........KKKDBBBBBBDDKKKKKKDBBBBBBBBDDKKK....",
    "........KKKKDDDDDDDKKKKKKKKDDDDDDDDDKKKK....",
    ".........KKKKKKKKKKKKK..KKKKKKKKKKKKKKK.....",
    "..........KKKKKKKKKKK....KKKKKKKKKKKKK......",
    "...........KKKKKKKKK......KKKKKKKKKKK......."
  ] };

  const satchel = { x: 0, y: 34, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKK..",
    "KHHHHHHHHHHHHHHHHHHHHHHHK.",
    "KHOOOOOOOOOOOOOOOOOOOOOOK.",
    "KHOOOOOOOOOOOOOOOOOOOOOHHK",
    ".KHOOOOOOOOOOOOOOOOOOOOHHK",
    "KjHOOOOOOOOOOOOOOOOOOOHHHK",
    "KjHHHOOOOOOHOOHOOOOOHHHHjK",
    "KjJHHHHHOOHYYYYHOHHHHHJHjK",
    "KjJJJHHHHHHGGGOHHHHHJJJHjK",
    "KjJJJJJHHHHGGGOHHHJJJJJHjK",
    "KjJJJJJJJHHOGOOHJJJJJJJHjK",
    "KjJJJJJJJJHHOOHHJJJJJJJHjK",
    "KjHJJJJJJJJHHHHJJJJJJJHHjK",
    ".KjHJJJJJJJJJJJJJJJJJHHjK.",
    "..KjHHHHHHHHHHHHHHHHHHjK..",
    "...KjjjjjjjjjjjjjjjjjjK...",
    "....KKKKKKKKKKKKKKKKKK...."
  ] };

  const letter = { x: 4, y: 30, rows: [
    "...KKKKKKKKKKKKKKKKK...",
    "..KSSSSSSSSSSSSSSSSSK..",
    ".KWWWWWWWWWWWWWWWWWWWK.",
    "KBSWWWWWWWWWWWWWWWWWSBK",
    "KBWSWWWWWWWWWWWWWWWSWBK",
    "KBWWSSWWWWWWWWWWWSSWWBK",
    "KBWWWWSWWWRRRWWWSWWWWBK",
    "KBWWWWWSWPPPRRWSWWWWWBK",
    "KBWWWWWWMPPPRRMWWWWWWBK",
    "KBWWWWWAMPPPRRMAWWWWWBK",
    "KBWWWAAWMMRRRMMWAAWWWBK",
    "KBWWAWWWWMMMMMWWWWAWWBK",
    "KBWAWWWWWWMMMWWWWWWAWBK",
    ".KBSSSSSSSSSSSSSSSSSBK.",
    "..KBBBBBBBBBBBBBBBBBK..",
    "...KKKKKKKKKKKKKKKKK..."
  ] };

  const hand = { x: 16, y: 38, rows: [
    "....KKKKK....",
    "..KKtttssK...",
    ".KtttttttsK..",
    "KtttttJtttsK.",
    "KttttttJJtsHK",
    "KtttttttttsHK",
    "KHtttttttsHHK",
    ".KHHtttssHHK.",
    "..KHHHHHHHK..",
    "...KKHHHKK...",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const t = frame % 72;
    const k = (t + 33) % 72;
    const out = Math.min(1, Math.max(0, (k - 17) / 14), Math.max(0, (61 - k) / 12));
    const lift = Math.min(1, Math.max(0, (k - 4) / 11), Math.max(0, (69 - k) / 8));
    const x = Math.round(out * 29);
    const y = Math.round(5 - 19 * lift + 7 * out);
    paint(carrier);
    const ux = 13 + x, uy = 43 + y;
    for (let j = 0; j <= 20; j++) {
      const ax = Math.round(26 + (ux - 26) * j / 20), ay = Math.round(33 + (uy - 33) * j / 20);
      disk(ax, ay, 4, "a");
      disk(ax, ay, 3, "b");
    }
    if (lift > 0) paint(letter, x, y);
    paint(satchel);
    paint(hand, x - 8, y);
    return canvas;
  };
})();
return postman_16bit;
},
function(){
const pumpkinbat_16bit = (() => {
  // かぼちゃコウモリ　12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce",
    V: "#154336", U: "#4db349", f: "#49266a", g: "#7241b1",
    h: "#9c6cfa"
  };

  const left = { x: -5, y: 7, rows: [
    ".....K..............",
    "....KKKK............",
    "....KKKKKK..........",
    "...KKfKKKKKK........",
    "...KKfffKKKKKK......",
    "..KKffffffKKKKK.....",
    "..KKffgfffffKKK.....",
    ".KKfffghgffffKKK....",
    ".KKffggghgffffKK....",
    "KKfffgggghgfffKKK...",
    "KKfffggggghhfffKK...",
    "KKffgggggggghffKKK..",
    "KKffggggggggghffKK..",
    "KKfgggffgggggghfKKK.",
    "KKfgffffgggggggffKK.",
    "KKffffffggggggggfKKK",
    "KKffffffgggfffgggfKK",
    "KKffffffggffffffffKK",
    "KKffKKffgffffffffKKK",
    "KKKKKKKffffKfffffKKK",
    "KKKKKKKfffKKKfffKKKK",
    "KKKK.KKKfKKKKKKfKKK.",
    ".K...KKKKKKKKKKKKKK.",
    "......KKKKK...KKKKK.",
    ".......KKK.....KKKK.",
    "........K........K.."
  ] };

  const right = { x: 33, y: 8, rows: [
    "..............KK.......",
    "..........KKKKKKK......",
    ".......KKKKKKKKKKK.....",
    "......KKKKKKKKffKK.....",
    "......KKKKfffffgfKK....",
    ".....KKKfffffhggfKKK...",
    ".....KKKfffghggggfKK...",
    "....KKKfffghgggggfKKK..",
    "....KKKffhhgggggggfKK..",
    "...KKKffhgggggggggfKK..",
    "...KKKfhggggggggggfKK..",
    "..KKKffggggggggggggKKK.",
    "..KKKfgggggggggffggKKK.",
    ".KKKfgggffgggggfffffKK.",
    ".KKKggfffffgggffffffKK.",
    "KKKffffffffgggffffffKK.",
    "KKKffffffKffggffffffKK.",
    ".KKKffffKKfffgffKKffKKK",
    ".KKKffKKKKKffffKKKKKKKK",
    ".KKKfKKKKKKfffKKKKKKKKK",
    ".KKKKKKK..KKfKKKK.KKKKK",
    "..KKKKK...KKKKKK....KK.",
    "..KKK......KKKK........",
    "...K.......KKK.........",
    "............K.........."
  ] };

  const pumpkin = { x: 4, y: -1, rows: [
    ".....................KK....................",
    "...................KKVVKK..................",
    ".................KKVVVVVVKK................",
    "...............KKVVVVUUVVVVK...............",
    "..............KVVVVUUUVVVVK................",
    "..............KVVUUUUUVVKK.................",
    "...............KVUUUUVVK...................",
    "...............KVVUUUVVK...................",
    "...............KVVUUUVVK...................",
    "...............KKOOOOOVK..KKKKKKK..........",
    "..........KKKKKOGGGGGOOOKKOOOJJJJKK........",
    "........KKJJJJGGGGGGGGGOGGGGGOOOOJJK.......",
    "......KKOOOOOGGGGGGGGGGGGGGGGGOOOOOJK......",
    ".....KOOOOOOGGGGGGGGGGGGGGGYYYGOOOOOJK.....",
    "....KOOOOOOGGGTTTGGGGGGGGGYYYYYOOOOOOJK....",
    "...KOOOOOOOGTTTTTTTGGGGGGYYYYYYYOJOOOJJK...",
    "...KOOOOOOGTTTTTTTTTGGGGGGYYYYYGOOOOOOJHK..",
    "..KOOOOOOOGGTTTTTTTGGGGGGGGYYYGGGOOOOOJJK..",
    "..KOOOOOOOGGGGTTTGGGGGGGGGGGGGGGGOJOKOOJK..",
    ".KOOOOOOOKKGGGGGGGGGGGGGGGGGGGGGGOKKKOOJJK.",
    ".KOOOOOOOKKKKGGGGGGGGGGGGGGGGGGGKKKKKOOJJK.",
    ".KOOOOOOOGKKKKKGGGGGGGGGGGGGGGKKKKYKKOOJJK.",
    ".KOOOOOOOGKKYKKKKGGGGGGGGGGGKKKKYYYKKOOJJHK",
    "KHOOOOOOJGKKKYYKKKKGGGGGGGGKKKYYYYYKOOOJJHK",
    "KHOOOOOOJGKKKYYYYKKKKGGGGGGKKYYYYYKKOOOJJHK",
    "KHOOOOOOJGGKKKYYYYYKKGGGGGGGKKKYYYKKOOOJJHK",
    "KHOOOOOOJGGKKKYYYKKKGGGKGGGGKKKKKKKKOOOJJHK",
    "KHOOOOOOJGGKKKKKKKKKGGGKKGGGGKKKKKOJOOJJJHK",
    "KHJOOOOOJOGGGGGKKKKJGGKKKKGGGKKGGOOJOOJJJHK",
    "KHJOOOOOJOGGGGGGGGGJGGKKKKGGGGGGGOOJKJJJJK.",
    ".KJJOOOOOOGGGGGGGGGKOKKKKKKGKGGGOOKKOJJJHK.",
    ".KHJOOOOOJOGGKKGGGGKKKGGGGGKKKGGKKKKJJJJHK.",
    ".KHJJOOOOJOGGGKKKKGKKKKKGKKKKKKKKKKJJJJHK..",
    "..KHJJOOOJOOGGKKKKKKKKKKKKKKKKKOOKKJJJJHK..",
    "..KHJJJJOOJOOGGKKOOKKKKKKKKKKOOOKKJJJJHHK..",
    "..KHHJJJJJJOOOGGKKOOOOOKKKOOOOOKKJJJJHHK...",
    "...KHHJJJJJJOOOOGKKOOOOOOOOOOOKKKJJJHHK....",
    "....KHHJJJJJOOOOOKKKKOOOOOKKKKKKJJJHHK.....",
    ".....KHHJJJJJOOOOOKKKKKKKOOOOOOOJHHHK......",
    "......KHHHJJJJOOOOOOOOOJOOOOOOOJHHHK.......",
    ".......KHHHHHJJOOOOOOOOJJJOOOJJJKKK........",
    "........KKKHHHJJJOOOOOJJJJJJJJJK...........",
    "...........KKKKJJJJJJJJJKKJJJKK............",
    "...............KKKJJJKKK..KKK..............",
    "..................KKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 18, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const t = frame % 24;
    const a = t * Math.PI / 12;
    const y = Math.round(2 * Math.sin(a));
    const flap = .51 * Math.cos(a * 3);
    tilt(left, 12, 24, flap, 0, y);
    tilt(right, 37, 24, -flap, 0, y);
    paint(pumpkin, 0, y);
    const light = Math.sin(a * 4) + .5 * Math.sin(a * 7);
    span(24, 34 + y, 9, light < -.4 ? "O" : "Y");
    if (light > .1) span(27, 34 + y, 4, "F");
    return canvas;
  };
})();
return pumpkinbat_16bit;
},
function(){
const giraffe_16bit = (() => {
  // 首を伸ばすキリン　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", V: "#154336", U: "#4db349",
    L: "#adec55", s: "#f39964", t: "#ffdab3"
  };

  const body = { x: -1, y: 25, rows: [
    "..............KKKKKKKKKKK.............",
    "...........KKKKKKKKKKKKKKKKKK.........",
    "..........KKKKKGGGGGGGGGKKKKKKK.......",
    ".........KKKGGGYYYYYGGGGGGGOKKKK......",
    "........KKKGYYYYYYYYYYHGGGGGOOKKK.....",
    ".......KKKGYYYYYYYYYYHHHGGGGGOOKKK....",
    "......KKKGGYHHHYYYYYHHHHHGGGGGOOKKK...",
    "......KKGGGHHHHHYYYYYHHHGGGGGGGOOKK...",
    ".....KKKGGHHHHHHHYYYYYHGGGGGHHHOOKKK..",
    ".....KKJGGGHHHHHYYYYGGGGGGGHHHHHOJKK..",
    ".....KKJOGGGHHHGGGGGGGGGGGHHHHHHHJKK..",
    "...KKKKJOOGGGGGGGGGJJJGGGGHHHHHHHJKK..",
    "..KKKKHHJOOGGGGGGJJJJJJJGGHHHHHHHKKK..",
    "..KKHHHHJJOOGGGGJJJJJJJJJGGHHGGGGKK...",
    "..KKHHHKKGGGGOOGJJJJJJJJJOOOHGGGGKK...",
    "..KKHHKKKGGGGOOOJJJJJJJJJOOOJGGGGKKK..",
    ".KKKDHKKKGGGGJJJJJJJJJJJJJJJJGGGGGKK..",
    "KKKDDDKKKGGGGTJJJJJJJJJJJJJOOGGGGGKK..",
    "KKDDDDDKKGGGGTTTJJJJJJJJKHOOOGGGGGKK..",
    "KKDDDDDKKGGGGTTTJHKKKKKKKHOOOJGGGGKK..",
    "KKDDDDDKKGGGGTTTJHKKKKKKKHOOOJGGGGKKK.",
    "KKKDDDKKKGGGGTTTJHKK...KKHOOOJGGGGGKK.",
    ".KKKDKKKKGGGGTTTJHKK...KKHOOOJGGGGGKKK",
    "..KKKKKKKHHHHHDDDDKK...KKDDDDDGHHHHHKK",
    "...KKK.KKHHHHHDDDDKK...KKDDDDDDHHHHHKK",
    ".......KKHHHHHDDDDKK...KKDDDDDDHHHHHKK",
    ".......KKHHHHHDDDDKK...KKDDDDDDHHHHHKK",
    ".......KKKKKKKKKKKKK...KKKKKKKKKKKKKKK",
    "........KKKKKKKKKKK.....KKKKKKKKKKKKK."
  ] };

  const neck = { x: 18, y: 12, rows: [
    ".......KKKKKKKKKK.",
    "......KHHHHHHHHHHK",
    "......KHJJGGGGGGHK",
    "....KKJJJJGGGGGGHK",
    "...KJJJJJGGGGGGGHK",
    "...KJJJJJGGGGYGGK.",
    "....KJJJJGHGGYGHK.",
    "....KJJJGHHHGYGHK.",
    "....KHJJHHHHHYGHK.",
    "..KKKJJGHHHHHYGHK.",
    ".KJJJJJGHHHHYGGHK.",
    "..KJJJJGGHHHYGGHK.",
    "...KJJGGGGHGYGHK..",
    ".KKKJJGGGGGGYGHK..",
    "KJJJJJJJJGGGGGHK..",
    ".KJJJJJJJJGGGGHK..",
    ".KJJJJJJJJJGGGHK..",
    "..KJGJJJJJGGGGHK..",
    "..KJGGJJJGGGGHHK..",
    "..KHGGGGGGGGGHK...",
    ".KHGGGGGGGGGGHK...",
    ".KHGGGGGGGGGGHK...",
    ".KHHHHHHHHHHHHK...",
    "..KKKKKKKKKKKK...."
  ] };

  const head = { x: 15, y: -1, rows: [
    "...........K............K...........",
    "..........KJK..........KJK..........",
    ".........KJJJK........KJJJK.........",
    "........KJJJJJK......KJJJJJK........",
    "...K.....KJJJK.KKKKKKKKJJJK.........",
    "..KOKK....KJHKKGJGGGOOHHJK..........",
    ".KOOOOKK..KHGGGJJJGGGGGOKK..........",
    "KOOPOOOOKKKGYYJJJJJGGGGGOOK.........",
    "KOOPPPOOOOGYYYYJJJYYGGGGGOOK........",
    ".KOOPPPPOGYYYYYYJYYYYGGGGGKKK.......",
    ".KOOPPPPGGYYYYYYYYYYYGGGGKWWKK......",
    "..KOOOOOGGYYYYYYYKKKYGGGGKWWKK......",
    "..KOOOOOGGGHYYYYKKWWKGGGGKKKKK......",
    "...KKOOJGGHHHYYYKKWWKGGssKHHKsKK....",
    ".....KKJGHHHHHGGKKKKKtttttKKttssK...",
    "......KJOGHHHGGGKHHHKtttttttttttsK..",
    ".......KJOGHGGGGGKKKtttttttttttHHsK.",
    ".......KJOOGGGPPPPtttttttttttttHHsHK",
    ".......KJJOOGGPPPPHtttttttttttttssHK",
    "........KJJOOOOGGGHtttttttttttttsHHK",
    ".........KJJJOOOOOOHHttttJJJJJJsHHK.",
    "..........KJJJJOOOOOHHHsssssssHHHK..",
    "...........KKJJJJJJJJHHHHHHHHHHHK...",
    ".............KKKJJJJJKKKHHHHHKKK....",
    "................KKKKK...KKKKK......."
  ] };

  const twig = { x: 47, y: 0, rows: [
    "...KKKKK...",
    "..KUUUUUK..",
    ".KULLLUUUK.",
    "KVLLLLLUUVK",
    "KVULLLUUUVK",
    "KVVUUUUUVVK",
    ".KVVVVVVVK.",
    "KHHHVVVKK..",
    "KHHKKKK....",
    ".KK........"
  ] };

  const leaf = { x: 44, y: 5, rows: [
    ".......KK.",
    ".....KKVVK",
    "...KKVVVVK",
    ".KKVVVVUVK",
    "KVVVVULUVK",
    "KVVUULUUVK",
    "KVVULUUVVK",
    "KVVLUUUVVK",
    "KVLUUUVVK.",
    "KVUUVVVK..",
    "KVVVVVK...",
    ".KKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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
    const k = (t + 25) % 72;
    const reach = Math.min(1, Math.max(0, (k - 9) / 18), Math.max(0, (49 - k) / 14));
    const dy = Math.round(10 - 11 * reach);
    paint(body);
    const h = neck.rows.length - dy;
    for (let j = 0; j < h; j++) {
      const row = neck.rows[Math.floor(j * neck.rows.length / h)];
      for (let i = 0; i < row.length; i++) dot(neck.x + i, neck.y + j + dy, row[i]);
    }
    paint(head, 0, dy);
    paint(twig);
    if (k < 32 || k >= 65) paint(leaf);
    else if (k < 58) tilt(leaf, 46, 15, .2 * Math.sin(k * Math.PI / 3), 0, dy + 3);
    return canvas;
  };
})();
return giraffe_16bit;
},
function(){
const greaves_16bit = (() => {
  // 竜鱗のすね当て　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", z: "#9cffe7"
  };

  const boot = { x: 2, y: 24, rows: [
    ".....................KKKKKKK.......................",
    "...........KKKKKKKKKKKKKKKKKK......................",
    ".....KKKKKKKKKKKKKKKKKDDDDDKK......................",
    "....KKKKKKKKDDDDDDDDDDDDDDDKKK.....................",
    "....KKDDDDDDDDDDDDDDDDDDDDDDKK.....................",
    "....KKDDQQQQQQQQQQQQQQQQDDDDKKK....................",
    "...KKKDDQQQQQQQQQQQQQQQQQDDDDKK....................",
    "...KKDDDQQQQQQQQQQQQQQQQQDDDDKK....................",
    "...KKDDQQQQQQQQQQQQQZZZZQQDDDKKK...................",
    "...KKDDQQQQQQQZZZZZZZZZZQQDDDDKK...................",
    "..KKKDDQQQZZZZZZZZZZZZZZZQQDDDKKKKKKKKKKKK.........",
    "..KKDDDQQQZZZZZZZZZZZZZZZQQDDDDKKKKKKKKKKKKK.......",
    "..KKDDDQQZZZZZZZZZZZZZZZZZQQDDDDDDDKKQQQQKKKKK.....",
    "..KKDDDQQZZZZZZZZZZZZZZZZZQQDDDDJGGQQQQQQQQKKKKK...",
    ".KKKDDQQQZZZZZZZZZZZZZZZZZQQQQQJGGGQXXXQQQQQQKKKK..",
    ".KKDDDQQQZZZZZZZZZZZZZZZZZZQQQJGGGJQXXXXXXXQQQQKK..",
    ".KKDDDQQZZZZZZZZZZZZZZZZZZZZZZJGGJQXzzzzzzzXQQQKKK.",
    ".KKDDDQQZZZZZZZZZZZZZZZZZZZZZJGGGQQXzzzzzzzXXQQQKKK",
    "KKKDDDQQZZZZZZZZZZZZZZZZZZZZJGGGJQXXXXXXXXXXXXQQDKK",
    "KKDDDDQZZZZZZZZZZZZZZZZZZZZJGGGJZQXXXXXXXXXXXXXQQKK",
    "KKDDDQQZZZZZZZZZZZZZZZZZZZZJGGJZQQQQQQQQQQQQQQQQQKK",
    "KKDDDQQQQQQQQQQQQQQQQQQQQQQJJJQQQQQQQQQQQQQQQQDDDKK",
    "KKKDDOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOODDKKK",
    ".KKDOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYODKK.",
    ".KKHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOHKK.",
    ".KKHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHKK.",
    ".KKKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK.",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const plate = { x: 4, y: 13, rows: [
    "..............KKKKKKKKKKKKK....",
    ".KKKKKKKKKKKKKDDDDDDDDDDDDDK...",
    "KDDDDDDDDDDDDDQQQQQQQQQQQQDK...",
    "KDZZZZZZZZZZZZZZZZZZZZZZZQDDK..",
    "KDQZZZXXzzzzXXXXXXXXXXXXZQQDK..",
    ".KDQZZZZXXXXzzzzXXXXXXXZZZQDDK.",
    ".KDQZZZZZZXXXXXXXXXXXZZZZZQDDK.",
    ".KDQQZZZZZZZXXXXXXXZZZZZZZQGDDK",
    ".KDQQQZZZZZZZZZZZZZZZZZZQGGQDDK",
    "..KDQOOQQZZZZZZZZZZZZZQGGQDDDK.",
    "..KDQQQOOOOQQQQZZZZQQGGQDDDKK..",
    "..KDDDDDQQQOOOOQQQQGGDDDDKK....",
    "...KKKDDDDDDDDQOOGGDDDDKK......",
    "......KKKKKDDDDDDDDDDKK........",
    "...........KKKKKDDDKK..........",
    "................KKK............"
  ] };

  const knee = { x: 2, y: -1, rows: [
    "..............KKKK..................",
    "............KKHDDDKKK...............",
    ".........KKKDDDHHODDDKKK............",
    "......KKKDDDOOOHHHOOODDDKKK.........",
    "...KKKDHHDOOGGGGGHHHGOODDDDKKK......",
    ".KKDDDDOHHHGGGGQGGGHHHGGOODDDDKK....",
    "KDDDOOGGHGHHHQQQQGGGHHHGGGGOODDDK...",
    "KDOOGGGGQHGGHHHQQGYYGGHHQGGGGOODK...",
    "KDOOGGQQQQGGGGHHHXYYYGGHHQQGGOODK...",
    "KDOOGGGQQXHGGGGGHHGYYYGGMQQGGOODK...",
    "KDOYYYGGXXXHGGGGGGHGYYYMPPQGGOODK...",
    "KDJYYYGGJXXXHGGGGGGGGYMMMMMHHHODKKK.",
    ".KJYYYGGJXXXHGGGGGGGGGYMMMGGGHHHHHHK",
    ".KJJGGGJJQXXXHGGGGHHGGGGMGGGGGHHGGHK",
    ".KDJJJJJQQQXXXHGGGHHHGGGGGGGGGGGGGHK",
    ".KDOJJJQQQQQXXXHGGGHHHGHHHHHGGGGGHK.",
    ".KDOOOOGQQQQQQXHHGGGHHHHHHHHHHHHHHK.",
    ".KDDDOOOOGGQQQQQHGGGGHHHOOODDHHHHHK.",
    "..KKDDDOOOOOGGQQQHGGGHHOOODDKKKKKK..",
    "....KKDDDDOOOOOGGQHGHHOODDDK........",
    "......KKDDDDOOOOOGHHHODDDKK.........",
    "........KKDDDDDOOOOHODDDK...........",
    "..........KKKDDDDOODDDKK............",
    ".............KKDDDDDDK..............",
    "...............KKDDKK...............",
    ".................KK................."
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
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const flex = (1 - Math.cos(a)) / 2;
    paint(boot);
    for (let i = 2; i >= 0; i--) {
      const overlap = Math.round((3 - i) * flex);
      tilt(plate, 18, 38, flex * (.22 - i * .05), i, 7 * i + overlap);
    }
    tilt(knee, 18, 38, .27 * flex, 0, Math.round(4 * flex));
    if (t > 16 && t < 28) shine(28, 21, 2, "Y");
    return canvas;
  };
})();
return greaves_16bit;
},
function(){
const ramune_16bit = (() => {
  // 夏のラムネ瓶　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", Q: "#0b5263",
    Z: "#10959a", X: "#3bd7bf", z: "#9cffe7", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const soda = { x: 8, y: -2, rows: [
    "......KKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKbbbbbbbbbbbbbbbbbbbKKK....",
    "...KKKbccccccccccccccccccbbKKK...",
    "...KKacdnnnnnnndddddddddddbaKK...",
    "...KKacdnnnnnnndddddddddddbaKK...",
    "...KKacdddddddddddddddddddbaKK...",
    "...KKaccccccccccccccccccccbaKK...",
    "...KKabccQQcccQQcccQQccQQbbaKK...",
    "...KKKabbQQbbbQQbbbQQbbQQbaKKK...",
    "....KKKaaQQaaaQQaaaQQaaQQaKKK....",
    ".....KKQQZXWWzzzzzzzzzXZZQKK.....",
    ".....KKQZZXWWzzzzzzzzzXZZQKK.....",
    "....KKKQZZXWWzzzzzzzzzXZZQKKK....",
    "...KKKQQZZXWWzzzzzzzzzXZZQQKKK...",
    "..KKKQQZZXzWWzzzzzzzzzXXZZQQKKK..",
    ".KKKQQZZXWWzzzzzzzzzzzzXXZZQQKKK.",
    "KKKQQZZXWWWzzzzzzzzzzzzzzXZZQQKKK",
    "KKQQZZXWWWzzzzzzzzzzzzzzzzXZZQQKK",
    "KKQZZXWWWzzzzzzzzzzzzzzzzzzXZZQKK",
    "KKQZZWWWzzzzzzzzzzzzzzzzzzzXZZQKK",
    "KKQZZWWzzzzzzzzzzzzzzzzzzzzXZZQKK",
    "KKQZZXzzzzzzzzzzzzzzzzzzzzzXZZQKK",
    "KKQZZXXzzzzzzzzzzzzzzzzzzzXXZZQKK",
    "KKQZZZXXzzzzzzzzzzzzzzzzXXXZZZQKK",
    "KKQQZZZXXXzzzzzzzzzzzzzXXXZZZQQKK",
    "KKKQQZZZXXXXXXXzzzzzzXXXXZZZQQKKK",
    ".KKKQQZZZXXXXXXXXXXXXXXXZZZQQKKK.",
    "..KKKKQQZZXXXXXXXXXXXXXZZQQKKKK..",
    "...KKKKQQZZXXXXXXXXXXXZZQQKKKK...",
    "....KKKQZZZXXXXXXXXXXXZZZQKKK....",
    "....KKQQZZnnXXXXXXXXXXXZZQQKK....",
    "...KKKQZZZnnXXXXXXXXXXXZZZQKKK...",
    "...KKQQZZnnnZZXXXXXXXXXXZZZQKK...",
    "..KKKQZZZnnZZZddddXXXXZZZZZQKKK..",
    "..KKQQZZXnndddddddddZZZZZZZQQKK..",
    "..KKQZZddnnddddddddddddZZZZZQKK..",
    "..KKQZZdnnnddddddddddddddZZZQKK..",
    "..KKQZZdnndddddddddddddddZZZQKK..",
    "..KKQZZWWnddddddzzzddddddZZZQKK..",
    "..KKQZZWWnddddzzdddzzddddZZZQKK..",
    "..KKQZZWWndddzzdddddzzdddZZZQKK..",
    ".KKKQZZWWndddzdddddddzddddZZQKKK.",
    ".KKQZZZWWndddzzdddddzzddddZZQQKK.",
    ".KKQZZZZnnddddzzdddzzdddddZZQQKK.",
    ".KKQZZZZnnddddddzzzdddddddZZQQKK.",
    ".KKQZZZZnnddddddddddddddddZZQQKK.",
    ".KKQZZZZddddddddddddddddddZZQQKK.",
    ".KKQZZZZZZZZZZZZZXXXXXXXXXZZQQKK.",
    ".KKQZZZZXzzzzzzzzzzzzzZZZZZZQQKK.",
    ".KKKQZZZZzzzzzzzzzzzzzZZZZZQQKKK.",
    "..KKKQZZZZZZZZZZZZZZZZZZZZQQQKK..",
    "...KKQQZZZZZZZZZZZZZZZZZZQQQKKK..",
    "...KKKQQQQQQQQQQQQQQQQQQQQQKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const marble = { x: 18, y: 5, rows: [
    ".....bbb.....",
    "..bbbZZZbb...",
    ".bXXCCCXXZb..",
    ".bXCWCCCXZZb.",
    "bXCWWWCCCXZb.",
    "bXCCWCCCCXZQb",
    "bXCCCCCCCXZQb",
    "bQXCCCCZZZZQb",
    ".bXXCCCZZZQb.",
    ".bQQQZZZQQQb.",
    "..bQQQQQQQb..",
    "...bbQQQbb...",
    ".....bbb....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 9, 1, 1);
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
    const t = frame % 72;
    const k = (t + 22) % 72;
    paint(soda);
    const fall = Math.max(0, Math.min(1, (k - 8) / 7, (66 - k) / 14));
    const y = Math.round(10 * fall * fall - (k >= 15 && k < 22 ? 3 * Math.sin((k - 15) * Math.PI / 7) : 0));
    paint(marble, Math.round(2 * Math.sin(k * Math.PI / 12) * fall), y);
    if (k >= 13 && k < 56) {
      for (let i = 0; i < 10; i++) {
        const age = k - 13 - 2 * i;
        if (age < 0 || age > 23) continue;
        const r = i % 3 ? 1 : 2;
        const x = 24 + Math.round((6 - age * .16) * Math.sin(i * 2 + age * .22));
        const y = 43 - Math.round(1.5 * age);
        disk(x, y, r, "W");
        if (r > 1) disk(x, y, 1, "X");
      }
    }
    return canvas;
  };
})();
return ramune_16bit;
},
function(){
const caravan_16bit = (() => {
  // 幌馬車　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349"
  };

  const canopy = { x: -1, y: 0, rows: [
    ".............KKKKKKKKKKKKKKKKKKKKKK.............",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".........KKKKKHHHHHHHHHHHHHHHHHHHHKKKKKK........",
    ".......KKKKKHHHIIIIIIIIIIIIIIIIIIHJJJKKKKK......",
    ".....KKKKKHHTIIFFFFFFFFFFFFOOFFFJJFFFJJKKKK.....",
    "....KKKKHTTFFFFFFOOFFFFFFFOOOFJJFFFFFFFJJKKK....",
    "....KKHTTFFFFFFFFOOFFFFFFFOOFJJFFFFFFFFFJJKKK...",
    "...KKKHTFFFFFFFFOOOFFFFFFOOOFJFFFFFFFFFFFJHKK...",
    "...KKHTIFFFFFFFFOOFFFFFFFOOFJFFFFIFFFFFFFFJKKK..",
    "..KKKHTFFFFFFFFOOOFFFFFFOOOFJFFFFIIHHHFFFFJHKK..",
    "..KKHTFFFFFFFFFOOFFFFFFFOOFJFFFFIIIIHHHFFFFJKKK.",
    ".KKKHTFFFFFFFFOOOFFFFFFOOOIJFFFFIIIIHHHTFFFJHKK.",
    ".KKHTFFFFFFFFFOOFFFFFFFOOFIJFFFIIIIIHHHTTFFJHKKK",
    "KKKHTFFFFFFFFOOOFFFFFFOOOFIFFFHIIIIHHHHTTHFFHHKK",
    "KKHTIFFFFFFFFOOFFFFFFFOOFFJFFHIIIIIHHHHTTTHFJHKK",
    "KKHTIFFFFFFFFOOFFFFFFFOOFFJFFHIIIIIHHHHTTTHFJHKK",
    "KKHTIFFFFFFFFOOFFFFFFFOOFFJFFHIIIIIHHHHTTTTFJHKK",
    "KKHTIFFFFFFFFOOFFFFFFFOOFIJFFHIIIIIHHHHTTTTFJHKK",
    "KKHTIFFFFFFFFOOFFFFFFFOOFIJJFHIIIIIHHHHTTTTJJHKK",
    "KKHTIFFFFFFFFOOFFFFFFFOOFIJJFHIIIIHHHHHTTTTJJHKK",
    "KKHTIFFFFFFFFOOFFFFFFFOOFIJJFHIIIIHHHHHTTTTJJHKK",
    "KKHTTFFFFFFFFOOFFFFFFFOOFIJJJIIIIIHHHHHTTTTJJHKK",
    "KKKHTIIIIIIIIOOIIIIIIIOOIIJJJIIIIHHHHHHTTTTJJHKK",
    ".KKHTIIIIIIIIOOIIIIIIIOOIIJJJIIIHHHHHHHTTTTJJHKK",
    ".KKHTIITTTTTTTTTTTTTTTOOIIJJJIIIHHHHHHHHTTTJJHKK",
    ".KKHTIITTTTTTTTTTTTTTTOOIIJJJIIHHHHHHHHHHTTJJHKK",
    ".KKHTIIIIIIIIOOIIIIIIIOOIIJJJIHHHHHHHHHHHTTJJHKK",
    ".KKHTIIIIIIIIOOIIIIIIIOOIIJJJHHHHHHHHHHHHHTJJHKK",
    ".KKHTIIIIIIIIOOIIIIIIIOOTTJJJHHHHHHHHHHHHHHJJHKK",
    ".KKHTTTTTTTTTTTTTTTTTTTTTHHHHHHHHHJJJHHHHHHHHHKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKHHHHHHHHHHHHHHHHHHHHHHKK",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".......................KKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const wagon = { x: 1, y: 24, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "..KJJJJDDDJJJJJJJJJJJJJJJJJJJJJJJJJDDDJJJJK..............",
    ".KJTTTIDDDIIIIIIIIIITTTTTTTTTTTTTTTDDDTTTTJK.............",
    "KHOTTTTBBDTTTTTTTTTTTTTTTTTTTTTTTTTBBDTTTTJHK............",
    "KHOOOOOBBDOOOOOOOOOOOOOOOOOOOOOOOOOBBDOOOOJHK............",
    "KHOOOOODDDOOOOOOOOOOOOOOOOOOOOOOOOODDDOOOOJHK............",
    "KHOHHHHDDDHHHHHHHHHHHHHHHHHHHHHHHHHDDDHHHHHHK............",
    "KHOHHHHDDDHHHHHHHHHHHHHHHHHHHHHHHHHDDDHHHHHHK............",
    "KHOOOOODDDOOOOOOOOOOOOOOOOOOOOOOOOODDDOOOOJHKK...........",
    "KHOOOOODDDOOOOOOOOOOOOOOOOOOOOOOOOODDDOOOOJHTTKKKKKK.....",
    "KHJOOOODDDOOOOOOOOOOOOOOOOOOOOOOOOODDDOOOJJHTTTTTTTTKKKK.",
    ".KHJJJJDDDJJJJJJJJJJJJJJJJJJJJJJJJJDDDJJJJHHHTTTTTTTTTTHK",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHTTTTHK",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHHHHHHHHHHHHK",
    "...........................................KKKKKKHHHHHHHK",
    ".................................................KKKKKKK."
  ] };

  const load = { x: 0, y: 17, rows: [
    ".....KKKKK.....................KKKKKKK...",
    "...KKNNNNNK...................KJJJJJJJK..",
    "..KUUUUUUUNK.................KJHHTTTTTJK.",
    ".KUUUUUUUUUNK...............KHOHHOOOOOJHK",
    ".KUUUUUUUUUNNK..............KHOHHOOOOOJHK",
    "KUUUUUUUUUUUNK..............KHOHHOOGGGJHK",
    "KUUTTTTTTTTUNVK.............KHOHHOOGGGJHK",
    "KUUTTTTTTTTUNVK.............KHOHHOOOOOJHK",
    "KVUUUUUUUUUNNVK.............KHJHHOOOOJJHK",
    ".KUUUUUUUUUNVK...............KHHHJJJJJHK.",
    ".KVUUUUUUUNVVK................KHHHHHHHK..",
    "..KVVNNNNNVVK..................KKKKKKK...",
    "...KVVVVVVVK.............................",
    "....KKVVVKK..............................",
    "......KKK................................"
  ] };

  const wheel = { x: -11, y: -11, rows: [
    ".........KKKKK.........",
    "......KKKHHHHHKKK......",
    ".....KHHHTTTTTHHHK.....",
    "....KHHTTTTTJTTTHHK....",
    "...KHTTTTKKTJKTTTTHK...",
    "..KHTTJKK.KTJKKKTTJHK..",
    ".KHHTJTJK.KTJK.KTJJHHK.",
    ".KHTTKJTJKGGGKKTJJTTHK.",
    ".KHTTKKJTYYYGGTJJKTTHK.",
    "KHTTK..KYYYDYGGJK.KTTHK",
    "KHTTKKKHGYDDDGGHKKKTTHK",
    "KHTTTTTHGDDDDDGHTTTTJHK",
    "KHTJJJJHHGDDDGHHJJJJJHK",
    "KHTTKKKKHHGDGHHKKKKTTHK",
    ".KHTTK.KTHHHHHTJKKTTHK.",
    ".KHTTKKTJJHHHKJTJKTTHK.",
    ".KHHTTTJJKKTJKKJTJTHHK.",
    "..KHTTJJK.KTJKKKJTJHK..",
    "...KHJJTTKKTJKTTTJJK...",
    "....KHHTTTTTJTTTHHK....",
    ".....KHHHTTJJTHHHK.....",
    "......KKKHHHHHKKK......",
    ".........KKKKK........."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const y = Math.round(Math.sin(3 * a));
    bend(canopy, (j, v) => Math.sin(3 * a) * (28 - v) / 23, y);
    paint(load, 0, y + Math.round(Math.cos(3 * a)));
    paint(wagon, 0, y);
    tilt(wheel, 0, 0, a, 12, 39);
    tilt(wheel, 0, 0, a, 36, 39);
    return canvas;
  };
})();
return caravan_16bit;
},
function(){
const tulip_16bit = (() => {
  // 朝のチューリップ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55"
  };

  const stem = { x: -1, y: 0, rows: [
    ".........................K......................",
    "........................KMK.....................",
    "......................KKMMMK....................",
    ".....................KMMEMMMK...................",
    "....................KMMEEEMMK...................",
    "...................KMMEEEEMMMK..................",
    "..................KMMMEEFGEMMMK.................",
    ".................KMMMEEFFFGEMMMK................",
    "................KMMMEEEGFGGGEMYMK...............",
    "................KMMYEEEEGGGEEYYYMK..............",
    "...............KMMYYYEEEYGEEYYYYYK..............",
    "..............KMMYYYYYEEYYEEYYYYYMK.............",
    ".............KMMMYYYYYEEYYEEYYYYYMMK............",
    "............KMMMEYYYYYEEYYEEGYYYMMMK............",
    ".............KMMMEYYYGEEYYEEGGYEMMK.............",
    "..............KMMEEYGGGEYYEGGGEEMMK.............",
    "...............KMMEEEGGEYYEGGEEEMK..............",
    "................KMMEEGGGYYGGGEEEMK..............",
    ".................KMMEEGGYYGGEEEMMK..............",
    "..................KMEEGGYYGGEEEMK...............",
    "..................KMMEEGYYGEEEEMK...............",
    "...................KMMEGYYGEEEEK................",
    "....................KMMEGGEEEEMK.............KK.",
    ".....................KMEEEEEMMK...........KKKVVK",
    "......................KMEEMMKK..........KKVVVVK.",
    ".KK...................KNMMVVK........KKKVVVVNK..",
    "KVVKKKK...............KNLNVVK......KKVVVVVUNNK..",
    "KVVVVVVKKKK...........KNLNVVK.....KVVVVVNUUNK...",
    ".KVVNNVVVVVKK.........KNLNVVK....KVVVVNUUUNNK...",
    ".KVVNUNNNVVVVK........KNLNVVK....KVVNNUUUUNNK...",
    "..KVVNULLNNNVVK.......KNLNVVK...KVVNNUUUUNNK....",
    "..KVVNULLLNNNNVK......KNLNVVK..KVVNUUUUUUNNK....",
    "..KVVNNULLLUNNNVKK....KNLNVVK.KVVNUUULLUNNK.....",
    "...KVNNUULLLUUNNVVK...KNLNVVK.KVVUUULLLUNNK.....",
    "...KVVNNUULLLUUNVVVK..KNLNVVKKVVNUUULLUNNNK.....",
    "...KVVNNUUULLLUNNVVVK.KNLNVVKVVNUUULLLUNNK......",
    "...KVVNNNUUULLUUNNVVVKKNLNNVVVNNUULLLUNNNK......",
    "....KVVNNUUULLLUNNNVVKKNLNNVVVNUUULLUUNNNK......",
    "....KVVNNNUUULLLUNNVVVKVLNNVVVNUULLLUNNNVK......",
    "....KVVNNNUUUULLLUNNVVKVLNNVVNNULLLUNNNNK.......",
    "....KVVNNNNUUUULLLNNVVVKLNNVVNULLLUNNNNVK.......",
    ".....KVVNNNUUUUULLLNNVVKLNNVVNULLUNNNNNVK.......",
    ".....KVVNNNNUUUUULLUNVVKLNNVVULLLNNNNNVVK.......",
    "......KVVNNNUUUUUUUUNNVVLNNVNULLNNNNNVVK........",
    ".......KVVNNNNUUUUUUUNVVLNNVUUNNNNNNVVK.........",
    "........KVVNNNNNNUUUUNNVLNNVUNNNNNNVVK..........",
    "........KVVVNNNNNNNNUUNVVNNVNNNNNNVVK...........",
    ".........KVVVNNNNNNNNNNNVNVNNNNNNVVK............",
    "..........KVVVVNNNNNNNNNVVVNNNVVVVK.............",
    "...........KVVVVVVVNNNNNNVVVVVVVVK..............",
    "............KKKVVVVVVVVNNVNVVKKKK...............",
    "...............KKKKVVVVVVVVVVK..................",
    "...................KKKKKVVVVVK..................",
    "........................KKKKK..................."
  ] };

  const left = { x: 8, y: 1, rows: [
    ".......K.............",
    "......KMKK...........",
    ".....KMEMMKK.........",
    "....KMEREMMMK........",
    "....KMERREMMMK.......",
    "...KMERRRREEMMK......",
    "..KMMERPPRREEMK......",
    ".KMMERRPPRREEEMK.....",
    ".KMMERRPPRRREEEK.....",
    ".KMMRRRPPRRRREEMK....",
    ".KMERRRPPRRRREEEMK...",
    ".KMERRPPPRRRREEEMK...",
    "KMMERRPPRRRRREEEEMK..",
    "KMMERRPPRRRRREEEEMK..",
    "KMEERRPPRRRRREEEEEMK.",
    "KMEERRPPRRRRREEEEEMK.",
    "KMEERRRRRRRREEEEEEEMK",
    ".KMEERRRRRRREEEEEEMMK",
    "..KMEEERRRRREEEEEEMK.",
    "...KMEEERRRREEEEEMMK.",
    "...KMMEEERRREEEEEMK..",
    "....KMMEEEEREEEEMMK..",
    ".....KMMMEEEEEEEMK...",
    "......KMMMMMMEEMMK...",
    ".......KKMMMMMMMK....",
    ".........KKKKMMMK....",
    ".............KKK....."
  ] };

  const right = { x: 18, y: 0, rows: [
    "............K........",
    "...........KMK.......",
    "..........KMMMK......",
    ".........KMEMMMK.....",
    "........KMEREMMMK....",
    ".......KMMERREMMK....",
    "......KMMERPPEEMMK...",
    ".....KMMMERPPREEMMK..",
    ".....KMMERPPPRREEMMK.",
    "....KMMEERPPRRREEEMK.",
    "....KMMERPPPRRRREEMK.",
    "...KMMEERPPRRRRREEMK.",
    "..KMMEERPPPRRRRREEMK.",
    "..KMMEERPPRRRRRREEEMK",
    ".KMMEERRRRRRRRRREEEMK",
    ".KMMEERRRRRRRRREEEEMK",
    "KMMEERRRRRRRRRREEEEMK",
    "KMMEEERRRRRRRRREEEMMK",
    ".KMMEERRRRRRRRREEMMK.",
    ".KMMEEERRRRRRREEEMMK.",
    "..KMEEERRRRREEEEMMK..",
    "..KMMEEERREEEEEMMK...",
    "..KMMEEEEEEEEEMMMK...",
    "...KMEEEEEEEMMMMK....",
    "...KMMEEEEMMMMKK.....",
    "....KMEEMMMKKK.......",
    "....KMMKKKK..........",
    ".....KK.............."
  ] };

  const front = { x: 13, y: 14, rows: [
    "..................MM.",
    ".....MM.........MMMMM",
    "....MMMMMMM...MMMMRMM",
    "..MMMMRMMMMMMMMMRRRMM",
    ".MMMRRRRRMMMMMRRRRMMM",
    "MMMRRPPRRRRMRRRRRRMM.",
    ".MMMRPPPRRRRRRRRRRMM.",
    "..MMMRPPPRRRRRRRRMMM.",
    "...MMRRPPPRRRRRRRMM..",
    "...MMMRRPPRRRRRRMM...",
    "....MMMRRRRRRRMMM....",
    ".....MMMMRRRMMMM.....",
    "......MMMMMMMMM......",
    ".......MMMMMMM......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 7, 1, 1);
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
    const k = (t + 33) % 72;
    const bloom = start => Math.min(1, Math.max(0, (k - start) / 22), Math.max(0, (72 - k) / 16));
    paint(stem);
    tilt(left, 23, 24, -.67 * bloom(4));
    tilt(right, 23, 24, .63 * bloom(12));
    paint(front, 0, Math.round(2 * bloom(15)));
    return canvas;
  };
})();
return tulip_16bit;
},
function(){
const thermometer_16bit = (() => {
  // 温度の表示　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", J: "#aa5128",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce"
  };

  const thermo = { x: 5, y: 0, rows: [
    "...........KKKKK.....................",
    "..........KBBBBBK....................",
    ".........KBACCCABK...................",
    "........KBACWCCCABK..................",
    ".......KBACWWWCCCABK.................",
    "......KBACWWWWWCCCABK................",
    ".....KBACWWWWWWWCCCABK.....KKKKKKKK..",
    "....KBACWWWWWSWWWCCCABK...KDBBBBBBDK.",
    "...KBACWWWWWSSSWWWCCCABK.KDBAAAAABBDK",
    "...KBACWWWWCCCCCWWCCCABK.KDDBBBBBBDDK",
    "...KBACWWWSCCCCCSWCCCABK..KDDDDDDDDK.",
    "...KBACWWWSCCCCCSWCCCABK...KKKKKKKK..",
    "...KBACWWWSCCCCCSWCCCABK.............",
    "...KBACWWWSCCCCCSWCCCABK...KKKK......",
    "...KBACWWWSCCCCCSWCCCABK..KDBBDK.....",
    "...KBACWWWSCCCCCSWCCCABK.KDBABBDK....",
    "...KBACWWWSCCCCCSWCCCABK.KDDBBDDK....",
    "...KBACWWWSCCCCCSWCCCABK..KDDDDK.....",
    "...KBACWWWSCCCCCSWCCCABK...KKKK......",
    "...KBACWWWSCCCCCSWCCCABK.............",
    "...KBACWWWSCCCCCSWCCCABK...KKKKKKKK..",
    "...KBACWWWSCCCCCSWCCCABK..KDBBBBBBDK.",
    "...KBACWWWSCCCCCSWCCCABK.KDBAAAAABBDK",
    "...KBACWWWSCCCCCSWCCCABK.KDDBBBBBBDDK",
    "...KBACWWWSCCCCCSWCCCABK..KDDDDDDDDK.",
    "...KBACWWWSCCCCCSWCCCABK...KKKKKKKK..",
    "...KBACWWWSCCCCCSWCCCABK.............",
    "...KBACWWWSCCCCCSWCCCABK...KKKK......",
    "...KBACWWWSAAAAASWCCCABK..KDBBDK.....",
    "...KBACWAAACCCCCAAACCABK.KDBABBDK....",
    "...KBABAACWWWWWCCCAABABK.KDDBBDDK....",
    "....KBACWWWWWWWWWCCCABK...KDDDDK.....",
    "...KBAWWWWRRRRREWWWCCABK...KKKK......",
    "..KBAWWWRRPPPRRRREWWCCABK............",
    "..KAAWWRPPWPPPPRRREWCCAAK............",
    ".KBAWWRRPWWWPPPRRRREWCCABK...........",
    ".KBAWWRPWWWWWPPPRRREECCABK...........",
    ".KAWWWRRPWWWPPPRRRREEWCCAK...........",
    "KBAWWRRRPPWPPPPRRRRREWCCABK..........",
    "KBAWWMRRRRPPPRRRRRREEMCCABK..........",
    "KBAWWMRRRRRRRRRRRRREEMCCABK..........",
    "KBAWWMRRRRRRRRRRRRREEMCCABK..........",
    "KBBAWWERRRRRRRRRRREEECCABBK..........",
    ".KBAWWMERRRRRRRRREEEMCCABK...........",
    ".KBAAWMMEERRRRREEEEMMCAABK...........",
    ".KBBAWWMMEEEEEEEEEMMCCABBK...........",
    "..KBBAWWMMMEEEEEMMMCCABBK............",
    "..KBBBACWMMMMMMMMMCCABBBK............",
    "...KBBBAACWWMMMCCCAABBBK.............",
    "....KBBBAAACCCCCAAABBBK..............",
    ".....KBBBBBAAAAABBBBBK...............",
    "......KKBBBBBBBBBBBKK................",
    "........KKKBBBBBKKK..................",
    "...........KKKKK....................."
  ] };

  const sun = { x: 34, y: -1, rows: [
    "..........KKK..........",
    ".........KOOOK.........",
    "....KKK..KOOOK...KKK...",
    "...KGGGKKOOOOOKKKGGGK..",
    "...KGGGOGGGGGOOOGGGGK..",
    "...KGGGYYYYYGGGOOGGGK..",
    "....KGYYFFFYYGGGOJGK...",
    "....KGYYFFFYYGGGOOK....",
    ".KKKGGYYYYYYYGGGGOKKKK.",
    "KOOOGGGYYYYYGGGGGOJOOOK",
    "KOOOGGGGGGGGGGGGGOJOOOK",
    "KOOOJGGGGGGGGGGGOOJOOOK",
    ".KKKKGGGGGGGGGGGOJKKKK.",
    "....KJGGGGGGGGGOOJK....",
    "....KJJOGGGGGOOOJJK....",
    "....KGJJJOOOOOJJJGK....",
    "...KGGGJJJJJJJJJGGGK...",
    "...KGGGGKKJJJKKGGGGK...",
    "...KGGGK.KOOOK.KGGGK...",
    "....KKK..KOOOK..KKK....",
    ".........KOOOK.........",
    ".........KOOOK.........",
    "..........KKK.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 6, y + 12, 1, 1);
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
    const phase = t * Math.PI / 30;
    const heat = (1 + Math.cos(phase)) / 2;
    paint(thermo);
    const level = 28 - Math.round(18 * heat);
    for (let y = level; y <= 36; y++) {
      span(16, y, 5, "M");
      span(16, y, 4, "R");
      dot(17, y, "P");
    }
    disk(18, level, 2, "R");
    if (heat > .55) {
      tilt(sun, 45, 9, phase, 0, -Math.round(2 * heat));
      if (heat > .88) shine(43, 5, 2);
    }
    return canvas;
  };
})();
return thermometer_16bit;
},
function(){
const shieldcheck_16bit = (() => {
  // 保護の確認　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", Q: "#0b5263",
    X: "#3bd7bf", z: "#9cffe7", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const shield = { x: 0, y: -2, rows: [
    "........................KKK.........................",
    "......................KKKKKKK.......................",
    "....................KKKKKaKKKKK.....................",
    "...................KKKKaabaaKKKKK...................",
    ".................KKKKaabbdbbaaKKKKK.................",
    "...............KKKKKaabddnddbbaaKKKKK...............",
    "............KKKKKKaabbdnnnddddbaaaKKKKKK............",
    "........KKKKKKKKaaabdnnnnnddddddbaaaKKKKKKKK........",
    "....KKKKKKKKKaaaabdnnnnnnnddddddddbaaaaKKKKKKKKK....",
    ".KKKKKKKKaaaaabddnnnnnnnaaaddddddddddaaaaaaKKKKKKKK.",
    "KKKKKaaaaabdddnnnnnnnnaaaaaaadddddddddddaaaaaaaKKKKK",
    "KKaaaabdnnnnnnnnnnnnaaaaccbaaaaadddddddddddbbbaaaaKK",
    "KKabnnnnnnnnnnnnnnaaaaccccbbbaaaaaddddddddddddbbbaKK",
    "KKabnnnnnnnnnnnaaaaccdddccbbbbbbaaaaddddddddddddbaKK",
    "KKabdnnnnnnnnaaaaccdddddccbbbbbbbbaaaaadddddddddbaKK",
    "KKKabnnnnnnaaaccddddddccccbbbbbbbbbbbaaaadddddddbaKK",
    ".KKabnnnnaaaccddddddccccccbbbbbbbbbbbbbaaaaddddbaaKK",
    ".KKabnnnnaccdddddcccccccccbbbbbbbbbbbbbbbaaddddbaKKK",
    ".KKabdnnnaccdddcccccccccccbbbbbbbbbbbbbbbaaddddbaKK.",
    ".KKabdnnnaccccccccccccccccbbbbbbbbbbbbbbbaaddddbaKK.",
    ".KKabbnnnnacccccccccccccccbbbbbbbbbbbbbbbadddddbaKK.",
    ".KKaabdnnnacccccccccccccccbbbbbbbbbbbbbbaadddddbaKK.",
    ".KKaabdnnnacccccccccccccccbbbbbbbbbbbbbbaaddddbaaKK.",
    ".KKKabdnnnacccccccccccccccbbbbbbbbbbbbbbaaddddbaaKK.",
    "..KKabddnnacccccccccccccccbbbbbbbbbbbbbbaaddddbaaKK.",
    "..KKabbdnnacccccccccccccccbbbbbbbbbbbbbbaaddddbaaKK.",
    "..KKabbdnnaaccccccccccccccbbbbbbbbbbbbbbaaddddbaaKK.",
    "..KKaabdnnaaccccccccccccccbbbbbbbbbbbbbaaadddbbaKKK.",
    "..KKaabddndaccccccccccccccbbbbbbbbbbbbbaaddddbaaKK..",
    "..KKaabddndaccccccccccccccbbbbbbbbbbbbbaaddddbaaKK..",
    "..KKaabbdddaacccccccccccccbbbbbbbbbbbbbaaddddbaaKK..",
    "..KKKabbdddaacccccccccccccbbbbbbbbbbbbaaadddbbaaKK..",
    "...KKabbddddaaccccccccccccbbbbbbbbbbbbaaddddbaaaKK..",
    "...KKaabbdddaaccccccccccccbbbbbbbbbbbaaadnnbbaaKKK..",
    "...KKaabbddddabcccccccccccbbbbbbbbbbbaadnnnbaaaKK...",
    "...KKaabbbdddaacccccccccccbbbbbbbbbbaaddnnbbaaKKK...",
    "...KKKaabbbdddabccccccccccbbbbbbbbbbaddnnnbaaaKK....",
    "....KKaaabbdddaabcccccccccbbbbbbbbbaadnnnbbaaKKK....",
    "....KKKaabbbdddaabbcccccccbbbbbbbbaadnnndbaaaKK.....",
    ".....KKKaabbbdddaaabccccccbbbbbbbaaddnndbbaaKKK.....",
    "......KKKaabbddddaaabcccccbbbbbaaaddnnnbbaaaKK......",
    ".......KKaaabbdddddaabccccbbbbaadddnnnbbaaaKKK......",
    ".......KKKaabbbdddddaabbccbbbaaddddnnbbaaaKKK.......",
    "........KKKaabbbbddddaaabcbaaadddddbbbaaaKKK........",
    ".........KKaaabbbbddddaaabaaadddddbbbaaaKKK.........",
    ".........KKKaaabbbbdddddaaadddddbbbaaaaKKK..........",
    "..........KKKaaaabbbbddddadddddbbbaaaKKKK...........",
    "...........KKKKaaabbbbdddddddbbbbaaaKKKK............",
    "............KKKKKaaabbbdddddbbbbaaaKKK..............",
    "..............KKKKaaaabbbdbbbbbaaaKKK...............",
    "................KKKKaaabbbbbbaaaaKKK................",
    ".................KKKKaaaabbaaaaKKKK.................",
    "...................KKKKaaaaaaKKKKK..................",
    "....................KKKKKaaKKKKK....................",
    "......................KKKKKKKK......................",
    "........................KKKK........................"
  ] };

  const tick = { x: 11, y: 14, rows: [
    "........................aaaaaa.",
    ".......................aWWWWCCa",
    "......................aWWWWWCCa",
    ".....................aWWWWWWCCa",
    "....................aWWWWWWWCCa",
    "....................aWWWWWWCCCa",
    "...................aWWWWWWCCCCa",
    ".aaaaaa...........aWWWWWWCCCCQa",
    "aWWWWCCa.........aWWWWWWWCCCQQa",
    "aWWWWWCCa.......aWWWWWWWCCCQQa.",
    "aWWWWWWCCa.....aWWWWWWWCCCCQa..",
    "aWWWWWWWCCa...aWWWWWWWCCCCQa...",
    "aCWWWWWWWCCa.aWWWWWWWCCCCQQa...",
    "aCCWWWWWWWCCaaWWWWWWCCCCQQa....",
    "aQCCWWWWWWWCCWWWWWWCCCCQQa.....",
    "aQQCCWWWWWWWWWWWWWCCCCQQa......",
    ".aQQCCWWWWWWWWWWWWCCCQQa.......",
    "..aQQCCWWWWWWWWWWCCCQQa........",
    "...aQQCCWWWWWWWWCCCCQa.........",
    "....aQQCCWWWWWWCCCCQa..........",
    ".....aQQCCWWWWCCCCQQa..........",
    "......aQQCCCCCCCCQQa...........",
    ".......aQQCCCCCCQQa............",
    "........aQQQQQQQQa.............",
    ".........aQQQQQQa..............",
    "..........aaaaaa..............."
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 35) % 60;
    paint(shield);
    const y = 5 + Math.round(38 * Math.abs(Math.sin(t * Math.PI / 60)));
    const row = shield.rows[y - shield.y];
    for (let i = 0; i < row.length; i++) {
      if (["b", "c", "d"].includes(row[i])) {
        dot(shield.x + i, y, "z");
        dot(shield.x + i, y + 1, "X");
      }
    }
    const w = Math.round(tick.rows[0].length * Math.max(0, Math.min(1, (k - 8) / 20, (58 - k) / 8)));
    tick.rows.forEach((row, j) => {
      for (let i = 0; i < w; i++) dot(tick.x + i, tick.y + j, row[i]);
    });
    if (k >= 27 && k < 38) shine(37, 17, 1 + Math.round(3 * Math.sin((k - 27) * Math.PI / 11)));
    return canvas;
  };
})();
return shieldcheck_16bit;
},
function(){
const storybook_16bit = (() => {
  // ページを読む　12fps・84コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", I: "#ffdf9e", F: "#fff2ce",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    Z: "#10959a", d: "#64ceff", n: "#bcf4ff"
  };

  const book = { x: -1, y: 18, rows: [
    "......................................KKKKKKK...........",
    ".........KKKKKK.....................KKWWWWWWWKKKKKK.....",
    "....KKKKKFFFFFFKKK................KKWWWWWWWWWWWWWWWK....",
    "...KFFFFFFFFFFFFFFKKKK..........KKWWWWWWnnnnnWWWWWWK....",
    "...KFFFFFFFFFFFFFFFFFFKKK.....KKWWWWWWnnnnnnnnnnnWWK....",
    "..KIFFFFFFFFFFFMFFFFFFFFFKK.KKWWWWWWnnnnnnnGGGnnnWWIK...",
    "..KIFFFFFFFFFFMRMFFFFFFFFFFKWWWWWWnnnnnnnnGGGGGnnWWIKK..",
    ".KKIFFFFFFFFFMRRRMFFFFFFFFOOWWWWnnnnnnnnnGGGGGGGnWWIMMK.",
    "KMMIFFFFFFFFMRRRRRMFFFFFFFOOWWnnnnnnnnnnWWWGGGGGnWWIEMK.",
    "KMEIFFFFFFMRRRRRRRRMFFFFFFOOWWnnnnnnnnnWWWWWGGGGnWWIEMK.",
    "KMEIFFFFFMRRRRRRRRRRMFFFFFOOWWnnnnnnnnWWWWWWWGGnnWWIEMK.",
    "KMEIFFFFMRRRRRRRRRRRRMFFFFOOWWnnnnnnnWWWWWWWWGnnnWWIEMK.",
    "KMEIFFFMRRRRRRRRRRRRRRMFFFOOWWnnnnnWWWWWWWWWWnnnnWWIEMK.",
    "KMEIFFMMMMMMMMMMMMMMMMMMFFOOWWnnnnWWWWWWWWWWWnnnnWWIEMK.",
    "KMEIFFFFFFOIIIIIIIZZOFFFFFOOWWnnnnnWWWWWWWWWnnnnnWWIEMK.",
    "KMEIFFFFFFOIIIHHHIZZOFFFFFOOWWnndddddWWWWWddddddnWWIEMK.",
    "KMEIFFFFFFOIIIHHHIZZOFFFFFOOWWnnddddddddddddddddnWWITMK.",
    "KMEIFFFFFFOIIIHHHIIIOFFFFFOOWWnnddddddddddddddddnWWITMK.",
    "KMEIFFFFFUOIIIHHHIIIOUFFFFOOWWnnddddddddddddddddnWWITEK.",
    "KMEIFFUUUUOOOOHHHOOOOUUUUFOOWWnnnnnnnnnnWWWWnnnnnWWITEMK",
    "KMEIFFUUUUUUUUUUUUUUUUUUUFOOWWnnnnnnnnWWWWWWWWWWWWWITEMK",
    "KMEIFFUUUUUFFFFFUUUUUUUUUFOOWWnnnnnnWWWWWWWWWWWWWWWITEMK",
    "KMEIFFFFFFFFFFFFFFFUUUUUUFOOWWnnnnWWWWWWWWWWWWWWWWWITEMK",
    "KMEIFFFFFFFIIIIIIIIFFFFUUFOOWWnnWWWWWWIIIIIIIIIIIIIITEMK",
    "KMEIITTTTTTTTTTTTIIIIFFFFFOOWWWWWWWIIIIIIIIIIIIIIIIITEMK",
    "KMEIIIIIIIIIIIIIIIIIIIIFFFOOWWWWWIIIIIITTTTTTTIIIIIITEMK",
    "KMETTTTTTTTTTTTTTTTIIIIIIFOOWWIIIIIIITTTTTTTTTTTTTTTTEMK",
    "KMETTTTTTTTTTTTTTTTTTIIIIIOOIIIIIITTTTTEEEEEEEEEEEEEEEMK",
    "KMEEEEEEEEEEEEEEEETTTTTTIIOOIIITTTTTTEEEEEEEEEEEEEEEEEMK",
    "KMEEEEEEEMMMMMMMMEEEETTTTTOOITTTTTEEEEEMMMMMMMMMMMMMMMMK",
    "KMMMMMMMMMMMMMMMMMMEEEETTTTTTTTEEEEEEMMMMMMMMMMMMMMMMMMK",
    "KMMMMMMMKKKKKKKKMMMMMEEEEETTTEEEEEMMMMMMMKKKKKKKKKKKKKK.",
    ".KKKKKKK........KKKMMMMMEEEEEEEMMMMMMKKKK...............",
    "...................KKKMMMMEEEMMMMMKKK...................",
    "......................KKKMMMMMMMKK......................",
    ".........................KKMMMKK........................",
    "...........................KKK.........................."
  ] };

  const tree = { x: 6, y: -1, rows: [
    ".............KKKKK......................",
    "..........KKKNNNNNKKK...................",
    ".........KNUUUUUUUNNNK..................",
    "........KULLLLLLLUUUNNK.................",
    ".......KULLLLLLLLLUUUNNKKKKK............",
    "......KUULLLLLLLLLLUUUNNUUUNKKK.........",
    "......KUULLLLLLLLLUUUUNNLUUUUNNK........",
    ".....KVUUULLLLLLLUUUUUNNVLLUUUUNK.......",
    ".....KVUUUUUUUUUUUUUUUNNVLLLUUUNNK......",
    "..KKKNEEEUUUUUUUUUUUUUNNVLLLUUUUNVK.....",
    ".KUUUPPPRNUUUUUUUUUUUNNVEEELUUUUNNK.....",
    ".KULLMRRRMNUUUUUUUUUNNVPPPRUUUUUNNK.....",
    "KUULLLRRRUNUUUUUUUNNNVVMRRRMUUUUNNVK....",
    "KUULLLLMUUNVVNNNNNVNNNNNRRRUUUUUNNVK....",
    "KUUUUUUUUUNEEEVVVUULLLUUNMUUUUUNNNVK....",
    "KVUUUUUUUNPPPRVVULLLLLLLUNNUUUUNNVK.....",
    "KVUUUUUUUNMRRRMUUUULLLUUUUNUUNNNNVK.....",
    "KVVVVNNNVVVRRRUUUUUUUUUUUUNVNNNNVVK.....",
    ".KVVVVVVVVUUMUUUUUUUUUUUUUNVNNNVVK......",
    ".KVVUVVVUUUUUUUVUUUUUUUUUNNVVVVVK.......",
    "..KVVNUUUUUUUUUNVUUUUUUUNNVVVVKK...KKKK.",
    "...KVVVVNNNNNNNVVVVNNNNNVVVVKKKKKKKHHHHK",
    "....KKVVVVVVVVVVVVVVVVVVVVKKKKHHHHOOHHHK",
    "......KKKVVVVVHHHHHOVVVHKKKKHHHHOOOHHHK.",
    ".........KKKKKKKHHHOOOOHKHHHHHOOOHHHHHK.",
    "................KHHOOOOHHHHHOOOHHHHHKK..",
    "................KHHOOOOHHHOOOOHHHKKK....",
    "................KHHOOOOHOOOOHKKKK.......",
    "................KHHTOOOOOOOKK...........",
    "................KHHTOOOOOHK.............",
    "................KHHTOOOHHK..............",
    "................KHHTOOOHK...............",
    "................KHHTOOOHK...............",
    "................KHHTOOOHK...............",
    "...............KHHOTOOOHHK..............",
    "..............KHHHOTOOOHHK..............",
    ".............KHHHOOTOOOHHK..............",
    "............KHHHHOOTOOOHHHKK............",
    "...........KHHHHHHHHHHHHHHHHK...........",
    "..........KHHHHHHHHHHHHHHHHHHK..........",
    "...........KKHHHHHHHHKKKKHHHHHK.........",
    ".............KKKKHHKK....KKKKK..........",
    ".................KK....................."
  ] };

  const bird = { x: 33, y: 7, rows: [
    "............KKK.......",
    "...........KRRRK......",
    "........KKKRRRRRK.....",
    ".K....KKEERRRRKRRK....",
    "KMKK.KRRRRRRRKKKRRK...",
    "KMMMKRPPPRRRRRKRGRK...",
    "KMMMRPPPPRRRRRRRGGGKK.",
    ".KMMRRPPPPRRRRRRGGGGGK",
    ".KMMRRRRRRRRRRRRGGGKK.",
    ".KMMMRRRRRRRRRREMKK...",
    "..KMMMRRRRRRREEMK.....",
    "...KKMMMEEEEEMMMK.....",
    ".....KMMOOMMOOMK......",
    "......KKOOMMOOK.......",
    ".......KOOKKKK........",
    "........KK............"
  ] };

  const wing = { x: 34, y: 8, rows: [
    ".KK.........",
    "KMMKKK......",
    "KMPMMMKK....",
    "KMRPPMMMK...",
    "KMRRRPPMMK..",
    "KMRRRRRMMK..",
    "KMMRRRRRMMK.",
    ".KMMRRRRRMK.",
    "..KMMRRMMMMK",
    "...KMMMMMKK.",
    "....KMMKK...",
    ".....KK....."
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
    const t = frame % 84;
    const k = (t + 48) % 84;
    const rise = Math.max(0, Math.min(1, (k - 5) / 19, (80 - k) / 13));
    paint(book);
    if (rise > 0) {
      const h = Math.round(tree.rows.length * Math.sin(rise * Math.PI / 2));
      for (let j = 0; j < h; j++) {
        const row = tree.rows[Math.floor(j * tree.rows.length / h)];
        const shift = Math.round((1 - rise) * (h - j) * .4);
        for (let i = 0; i < row.length; i++) dot(tree.x + i + shift, 41 - h + j, row[i]);
      }
    }
    if (k >= 23 && k < 68) {
      const air = Math.max(0, 1 - (k - 23) / 15, (k - 58) / 10);
      const x = Math.round(4 * air);
      const y = -Math.round(11 * air + Math.sin(air * Math.PI) * 2);
      paint(bird, x, y);
      tilt(wing, 42, 15, air > 0 ? Math.sin(k * Math.PI / 2) * .83 : -.86, x, y);
    }
    return canvas;
  };
})();
return storybook_16bit;
}
]);
