window.pixelBatch("311-16bit",[
function(){
const potter_16bit = (() => {
  // ろくろの陶工　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", V: "#154336", N: "#237942", U: "#4db349",
    Q: "#0b5263", Z: "#10959a", X: "#3bd7bf", s: "#f39964",
    t: "#ffdab3"
  };

  const potter = { x: -5, y: -2, rows: [
    "................KKKKKKKKKKKKK..............",
    "..............KKKKKKKKKKKKKKKKK............",
    "....KKK.....KKKKKDDDDDDDDDDDKKKKK..........",
    "..KKKKKK...KKKKDDDDDDDDDDDDDDDKKKKK........",
    ".KKKKAKKKKKKKDDDDDDDDDDDDDDDDDDDKKKK.......",
    "KKKAAAAKKKKKDDDDDDDDDDDDDDDDDDDDDDKKK......",
    "KKAAAAAAKKDDDDDDDDDDDDDDDDDDDDDDDDDKK......",
    "KKKAAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWCKKK.....",
    ".KKKAAAAAWWWWWWWWWWWWWSWWWWWWWWWWWCCKKK....",
    "..KKAAAAAAWWWWWWWWWWWSWWWWWWWWWWWWCCCKK....",
    "..KKKAAAAAWWWWWWWWWWSWWWWWWWWWWWWWCCCKK....",
    "..KKAAAAACCCCCCCCCCSCCCCCCCCCCCCCCCCCKK....",
    ".KKKAAAAACCCCCCCCCSCCCCCCCCCCCCCCCCCDKK....",
    "KKKAAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCDDKK....",
    "KKAAAAAADDDDDDDDDDDDDttttttttDtttDDtsKK....",
    "KKKAAAAADDDDDDDDDDDDDDDttttttttDDttttKK....",
    ".KKKAAADDDDDDDDDDDDttttDDDtttttttKKttKKK...",
    "..KKKKADDDDDDDDttDttttKKKtttttttKWWKttKK...",
    "...KKKHDDDDDDDDttttttKKWWKttttttKWWKttKK...",
    "....KKHHHDDDDDDttHtttKKWWKttttttKKKKttKK...",
    "....KKHHHHDDDDDttHtttKKKKKttttttKHHKttKK...",
    "....KKKHHHHDDDttHHtttKHHHKtttttttKKtttKK...",
    ".....KKHHHHHtDtHHtttttKKKttttttttttttKKK...",
    ".....KKHHHHHHHHHttPPPPPttttttttttttttKK....",
    ".....KKKHHHHHHHtttPPPPPtttttttttttttsKK....",
    "......KKHHHHHsstttttttttttttttttttttKKK....",
    "......KKKHHHHHsstttttttttttHHHHttttKKK.....",
    ".......KKKHHHHssstttttttttttttttttsKK......",
    "........KKKHHHHHsstttttttttttttttKKKK......",
    "........KKKKHHHHHssstttttttttttsVVKKKK.....",
    ".......KKKKVVHHHHHHsssstttttssVVVVVKKKK....",
    ".......KKVVVVVNHHHHHHHsssssHCNVVVVVVVKKKK..",
    ".......KKVVVNNNNNCCHHHHHCCCCCNNVVVVVVVKKKK.",
    "......KKKVNNNUUNNNCCCCCCCCCCNNNNVVVVVVVVKKK",
    "......KKVVNNUUUUUNCCCCCCCCCNNNNNNVVVVVVVVKK",
    "......KKVNNNUUUUUUUUCCCCCCCNNNNNNNVVVVVVVKK",
    "......KKVNNUUUUUUUUUUUCCCCNNNNNNNNNVVVVVKKK",
    "......KKVNUUUUUUUUUUUUCCCNNNNNNNNNNNVVVVKK.",
    ".....KKKNNUUUUUUUUUUUUCCCNNNNNNNNNVVVVVKKK.",
    ".....KKVNUUUUUUUUUUUUCCCNNNNNNNNVVVVVVVKK..",
    ".....KKVNNUUUUUUUUUUUCCNNNNNNNVVVVVVVVKKK..",
    ".....KKNNNUUUUUUUUUUUCCNNNNNVVVVVVVVVVKK...",
    "....KKKNNNNUUUUUUUUUUCNNNNVVVVVVVVVVVKKK...",
    "....KKVVVVVNUUUUUUUUNNNNVVVVVVVVVVVVVKK....",
    "....KKVVVVVVVUUUUUUUNNVVVVVVVVVVVVVVKKK....",
    "....KKVVVVVVVUUUUUVVVVVVVVVVVVVVVVKKKK.....",
    "...KKKNUQVVVVVUUVVVVVVVVVVVVVVVVUNNKKK.....",
    "...KKVUUQXXXXXVVVVVVVVVVVVVVVVVUUUNVKK.....",
    "...KKVUUUQXXXXXXXXXVVVVVVVVVVUUUUUNVKK.....",
    "...KKVNUUQQXXXXXXXXXXXXXVVVQUUUUUNNVKK.....",
    "...KKKVNUUQQZXXXXXXXXXZZZQQUUUUUNNVKKK.....",
    "....KKKVNUUQQQQZZZZZZZQQQQUUUUUNNVKKK......",
    ".....KKKVNNNNQQQQQQQQQQQNNNNNNNNVKKK.......",
    "......KKKVVVVVVVQQQQQVVVVVVVVVVVKKK........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "........KKKKKKKKKKKKKKKKKKKKKKKKK.........."
  ] };

  const wheel = { x: 21, y: 36, rows: [
    ".............KKKKKKKKK.............",
    ".......KKKKKKAAAAAAAAAKKKKKK.......",
    "....KKKAAAAAAAAAAAAAAAAAAAAAKKK....",
    "..KKBAAAAAAAAAAAAAAAAAAAAAAAAABKK..",
    ".KBBAAAAAAAAAAAAAAAAAAAAAAAAAAABBK.",
    ".KBAAAAAAAAAAAAAAAAAAAAAAAAAAAAABK.",
    "KBBBAAAAAAAAAAAAAAAAAAAAAAAAAAABBBK",
    ".KBBBAAAAAAAAAAAAAAAAAAAAAAAAABBBK.",
    "KDBBBBBAAAAAAAAAAAAAAAAAAAAABBBBBDK",
    ".KDDBBBBBBBBBAAAAAAAAABBBBBBBBBDDK.",
    ".KDDDDDBBBBBBBBBBBBBBBBBBBBBDDDDDK.",
    "..KKDDDDDDDDDBBBBBBBBBDDDDDDDDDKK..",
    "....KKKDDDDDDDDDDDDDDDDDDDDDKKK....",
    ".......KKKHJODDDDDDDDDJJHKKK.......",
    "..........KHJJJJJJJJJJJHK..........",
    "...........KHHHHHHHHHHHK...........",
    "............KKKKKKKKKKK............"
  ] };

  const clay = { x: 26, y: 17, rows: [
    ".........KKKKKKK.........",
    ".....KKKKTTTTTTTKKKK.....",
    "....KTTTTHHHHHHHTTTTK....",
    "...KTTHHHHHHHHHHHHHTTK...",
    "..KTTHHHHjjjjjjjHHHHTTK..",
    "...KTTHjjjjjjjjjjjHTTK...",
    "....KTTTTjjjjjjjTTTTK....",
    ".....KKHHTTTTTTTJHHK.....",
    "......KHHJOOOOOJJHHK.....",
    "......KHHJOOOOOJJHHK.....",
    "......KHHJOOOOOJJHHK.....",
    "......KHHJJOOOOOJHHK.....",
    ".....KHHHJJOOOOOJHHHK....",
    "....KHHHJJJOOOOOJHHHHK...",
    "...KHHJJJJJOOOOOJJHHHHK..",
    "..KHHJJJJJOOOOOOJJJHHHHK.",
    ".KHHHJJJOOOOOOOOJJJJHHHHK",
    ".KHHTTTTTTTTTTTTTTJJJHHHK",
    ".KHHJJOOOOOOOOOJJJJJJJHHK",
    ".KHJOOOOOOOOOOJJJJJJJJHHK",
    "KHHOOOOOOOOOOOJJJJJJJJHHK",
    "KHJJOOOOOOOOOOOOOOOOJHHHK",
    "KHHJJOOOOOOOOJJJJJJJJHHHK",
    ".KHHJJJJOOOOJJJJJJJJJHHK.",
    "..KHHHJJJJJJJJHHHHHHHKK..",
    "...KKHHHHHHHHHHHHHHHK....",
    ".....KHHHHHHHHHHHHKK.....",
    "......KKKKKKKKKKKK......."
  ] };

  const hands = { x: 8, y: 29, rows: [
    ".......................................KKK....",
    "......................................KsssK...",
    ".....................................KtttttK..",
    "...............KKKKKK...............KtttttttK.",
    "....KKKKKKKKKKKtttttsKK.............KtttttttK.",
    "...KNNNNNNNNNtttttttttsK...........KHtttttttHK",
    "..KNUUUUUUUUtttttttttttsK..........KHJJJJtttHK",
    ".KNUUUUUUUUUtttttttttttsHK.........KHtttttttHK",
    "KVUUUUUUUUUUttttttJJJJJJHK..........KHtttttHK.",
    "KVUUUUUUUUUUHtttttttttsHHK..........KHHsssHHK.",
    "KVNUUUUUUUUUUHHtttttsHHHK............KHHHHHK..",
    ".KVNUUUUUUUUUNHHHHHHHHHK..............KHHHK...",
    "..KVNNNNNNNNNNVKKHHHKKK................KKK....",
    "...KVVVVVVVVVVK..KKK..........................",
    "....KKKKKKKKKK................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 12, 1, 1);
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
    const t = frame % 60;
    const rise = (1 + Math.cos(t * Math.PI / 30)) / 2;
    paint(potter);
    paint(wheel);
    const h = 11 + Math.round(16 * rise);
    for (let j = 0; j < h; j++) {
      const row = clay.rows[Math.floor(j * clay.rows.length / h)];
      for (let i = 0; i < row.length; i++) dot(clay.x + i, 44 - h + j, row[i]);
    }
    paint(hands, 0, 3 - Math.round(6 * rise));
    const a = t * Math.PI / 6;
    if (Math.sin(a) >= 0) span(36 + Math.round(12 * Math.cos(a)), 43 + Math.round(3 * Math.sin(a)), 4, "W");
    return canvas;
  };
})();
return potter_16bit;
},
function(){
const lanternfish_16bit = (() => {
  // 深海のチョウチンアンコウ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", C: "#daeaff", W: "#fffefd",
    M: "#7e1933", R: "#f43c49", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", Q: "#0b5263",
    Z: "#10959a", X: "#3bd7bf", z: "#9cffe7", a: "#202e63",
    b: "#2a56ae", c: "#258ee8"
  };

  const tail = { x: -1, y: 18, rows: [
    "....K..............",
    "...KQK.............",
    "...KQQKK...........",
    "..KQQQQQK..........",
    "..KQQZQQQK.........",
    ".KQQQZZQQQKK.......",
    ".KQQQQZZZQQQK......",
    ".KQQQQXZZZQQQK.....",
    "..KQQQZXZZZQQQKK...",
    "..KQQQZZXZZZQQQQK..",
    "..KQQQQZZXXZZZQQQK.",
    "..KQQQQZZZZXZZZQQK.",
    "...KQQQZZZZZXZZZQK.",
    "...KQQQZZZZZZZZZQQK",
    "...KQQZZZZZZZZZQQQK",
    "..KQQQZZZZZXZZZQQQK",
    "..KQQZZZZXXZZQQQQQK",
    "..KQQZZXXZZQQQQQQK.",
    ".KQQZXXZQQQQQQQKK..",
    ".KQQZZQQQQQQQKK....",
    ".KQQQQQQQQQKK......",
    "KQQQQQQQQKK........",
    "KQQQQKKKK..........",
    ".KKKK.............."
  ] };

  const fish = { x: 9, y: 1, rows: [
    "...........................KKKKKKKKKKKK.....",
    "..........................KKKKKKKKKKKKKK....",
    ".........................KKKXXXXXXXXXXKKK...",
    ".......................KKKKXXXXXXXXXXZZKKK..",
    "......................KKKKXXXKKKKKKKKZZZKKK.",
    "....................KKKKXXXXKKKKKKKKKKZZZKK.",
    "...................KKKKXXXXKKK......KKKZZKKK",
    "...............KKK.KKZXXXKKKK........KKZZZKK",
    "..............KKKKKKKZXXKKKK.........KKKZZKK",
    ".....KKK.....KKKQKKKZZZKKK............KKKKKK",
    "....KKKKK....KKQQQKKZZKKK..............KKKK.",
    "....KKQKKK..KKKQQQKKZZKK.KKK................",
    "....KKQQKKKKKKQQQQQKZZKKKKKKKKK.............",
    "....KKQQQKKKKQQZQQQZZZKKKKQKKKKK............",
    "...KKKQQQQKKQQZZZbbZZbbbQQQDDDKK............",
    "...KKQQZQQQKQccccccZZcccDDDDDDKKK...........",
    "...KKQQZZZccccccccZZZcDDDDDDGGKKKK..........",
    "...KKQQZccccccccccZZccDDDFFFYYGGKKK.........",
    "...KKQQcccccccccczZZccFFFFFKKKKKGKKK........",
    "...KKQcccccccccczzzccYFFFFKKKKWWKGKKK.......",
    "..KKKcccccccXcccczccYYFFFFKKKKWWKGbKKK......",
    "..KKcccccccXXXccccccYYYFFFKKKKKKKGHbKKK.....",
    ".KKKccccbbXXXXXbbccaYYYYYYKKKKKKKGHbbKK.....",
    ".KKccccbbbbXXXbbbbaaHYYYYYKKKKKKKGHbbKKK....",
    ".KKcccbbbbbbXbbbbbbaaHYYYYKZZZZZKHbbbaKKK...",
    ".KKcccbXbbbbbbbbbbbaaHHYYYYKKKKKHHbbbbKKKK..",
    "KKKcccXXXbbbbbbbbbbaaaHHHGGGGGHHHaKKKWWKKK..",
    "KKaccbbXbbbbbbbbbbbbaaaHHHHHHHHWWKWWWWWKKK..",
    "KKaccbbbbbbbQQQbbbKKKWWWWWHHWWWWWKWWWWWKKK..",
    "KKaccbQQQQQQQXXQbbKKKKWWWWKKKWWWKKKWWWWKKK..",
    "KKaQQQQQQXXXXXXQQbbKKKWWWWKKKWWWKKKWWWWKK...",
    "KKabQQXXXXXXXXXQQbbKKKKWWKKKKKWKKMMMWWKKK...",
    "KKKaQQQXXXXXXXXQQQbKKKKWWMMMMMWMMMMMWWKKK...",
    ".KKabQQXXXXXXXXQQbaKMMMMWMMMMMMMMMMMMWKKK...",
    ".KKabQQQXXXXQQQQbaaaKMMMMMMMMMMMMMMMKWKK....",
    ".KKKabQQQQQQQQQQaaaaKKMMMMMMMMMMMMMKKKKK....",
    "..KKaaQQQQQQQQQaaaaaKKKMMMMMMMMMMMKKKKKK....",
    "..KKKaabaaQQQQaaaaaaKKKKMMMMMMMMMMKKKKKK....",
    "...KKKaabaaaaaaaaaaaaKKKKMMMMMMMMKKKKKK.....",
    "....KKKaabaaaaaaaaaaaKKKKKMMMMKKKKKKKKK.....",
    ".....KKKaaaaaaaaaaaaaaKKKKKKKKKKKKKKKKK.....",
    "......KKKaaaaaaaaaaaaaaaKKKKKKKKKKKKKK......",
    ".......KKKKaaaaaaaaaaaaaaaKKKKKKKKKKK.......",
    "........KKKKKaaaaaaaaaaaaaaaKKKKKKK.........",
    "..........KKKKKKKaaaaaaaaaKKKKKKK...........",
    "............KKKKKKKKKKKKKKKKKKK.............",
    "................KKKKKKKKKKK................."
  ] };

  const jaw = { x: 27, y: 30, rows: [
    "....................K..",
    "...................KWK.",
    ".......K...........KWK.",
    "..KKKKKCKKKKKKKKKKKWWK.",
    ".KKKKKKCKKKKKKKWKKKWWK.",
    ".KKKKKCCCRRKKKKWKKWWWK.",
    "KQKKKKCCCRRRRRWWKKWWQK.",
    ".KQQKRCCCRRRRRWWWWWQQK.",
    "..KQQQCCCRRRRWWWWQQQQQK",
    "..KQQQQQCCRRRQQQQQQQQQK",
    "...KQQQQQQQQQQQQQQQQQQK",
    "....KQXXXXXXXXXXQQQQQK.",
    ".....KXXXXXXXXXXQQQKK..",
    ".....KQQQQQQQQQQQQK....",
    "......KQQQQQQQQQKK.....",
    ".......KKKKKKKKK......."
  ] };

  const bulb = { x: 44, y: 7, rows: [
    ".....KKK.....",
    "..KKKOOOKK...",
    ".KGGGGGGGOK..",
    ".KGYYYYYGOOK.",
    "KGGYYYYYGGOK.",
    "KGGYYYYYGGOHK",
    "KGGGGGGGGGOHK",
    "KHGGGGGGGOOHK",
    ".KGGGGGGGOHK.",
    ".KHHHOOOHHHK.",
    "..KHHHHHHHK..",
    "...KKHHHKK...",
    ".....KKK....."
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
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const y = Math.round(1.6 * Math.sin(a));
    tilt(tail, 14, 32, .24 * Math.sin(2 * a), 0, y);
    paint(fish, 0, y);
    tilt(jaw, 29, 36, -.32 + .58 * Math.max(0, Math.cos(a)), 0, y);
    const dx = Math.round(Math.sin(a) * 2);
    paint(bulb, dx, y);
    const light = Math.cos(2 * a);
    if (light > -.6) disk(50 + dx, 13 + y, 3, "Y");
    if (light > 0) shine(49 + dx, 12 + y, 2);
    if (light > .6) shine(55 + dx, 7 + y, 1, "Y");
    return canvas;
  };
})();
return lanternfish_16bit;
},
function(){
const redpanda_16bit = (() => {
  // 木登りレッサーパンダ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", F: "#fff2ce",
    N: "#237942", U: "#4db349"
  };

  const branch = { x: 21, y: 2, rows: [
    "................................KK.",
    "............................KKKKNNK",
    "..........................KKNNNNUUK",
    ".........................KNNNNUUUNK",
    ".........................KNNUUUUNNK",
    "........................KNNUUUUNNK.",
    "........................KNNUUUNNNK.",
    ".......................KNNUUUNNNNK.",
    ".......................KNNUUNNNNK..",
    "......................KHNUUNNNKK...",
    ".....................KHNNUNNKK.....",
    ".....................KHNUNNK.......",
    "....................KHNNNHHK.......",
    "...................KHHNOOHK........",
    "...................KHOOOHHK........",
    "..................KHHOOHHK.........",
    ".................KHHTOOHHK.........",
    "................KHHTOOHHHK.........",
    "................KHHTOOHHK..........",
    "...............KHHTOOHHHK..........",
    "..............KHHHTOHHHK...........",
    "..............KHHTOOHHHK...........",
    ".............KHHHTOHHHK............",
    "............KHHHTOOHHHK............",
    "............KHHOTOHHHHK............",
    "...........KHHHTOHHHHK.............",
    "...........KHHOTOHHHHK.............",
    "..........KHHHTOHHHHK..............",
    "..........KHHOOOHHHHK..............",
    ".........KHHHOOHHHHK...............",
    ".........KHHOOOHHHHK...............",
    "........KHHOOOHHHHK................",
    "........KHHOOHHHJJK................",
    ".......KHHOOOHHJJJK................",
    ".......KHHOOHHHJJK.................",
    "......KHHOOOHHJJJK.................",
    ".....KHHOOOHHHJJK..................",
    ".....KHHOOHHHJJJK..................",
    "....KHHOOOHHJJJK...................",
    "....KHHOOHHHJJK....................",
    "...KHHOOOHHJJJK....................",
    "...KHOOOHHHJJK.....................",
    "..KHHOOHHHHHHK.....................",
    "..KHOOOHHHHHK......................",
    ".KHHOOHHHHHHK......................",
    ".KHOOOHHHHHK.......................",
    "KHHOOHHHHHHK.......................",
    ".KKHHHHHHHK........................",
    "...KKKKHHHK........................",
    ".......KKK........................."
  ] };

  const tail = { x: -1, y: 19, rows: [
    "......KKK....................",
    "....KKJJJKK..................",
    "...KJOOOJJJK.................",
    "..KJOOOOOJJJK................",
    "..KOOOOOOOJJK................",
    ".KOOOOOOOOOJK................",
    ".KOOOOOOOOOJJK...............",
    ".KOOOOOOOOOJJK...............",
    ".KJOOOOOOOJJJK...............",
    ".KHJOOOOOJJJK................",
    ".KHJJOOOJJJJK................",
    ".KHJJJJJJJJJK............K...",
    "KHHHJJJJJJJHK..........KKJK..",
    "KHOOOOJJJHHK..........KJJJK..",
    "KHOOOOOOOOOK.........KJJJJJK.",
    "KHOOOOOOOOOK.......KKJJJJJJK.",
    "KOOOOOOOOOOOK....KKJJJJJJJJK.",
    "KOOOOOOOOOOOKKKKKHJJJJJJJJJJK",
    "KOOOOOOOOOOOHHHHJJJJJJJJJJJJK",
    "KHHHHHHHHHHHHHHJJJJJJJJJJJJK.",
    "KHHHHHHHHOOOHHHJJJJJJJJJJJK..",
    "KHHHHOOOOOOOOHHHJJJJJJJJKK...",
    "KHOOOOOOOOOOOHHHJJJJJJJK.....",
    "KHHOOOOOOOOOOOHHJJJJJJK......",
    ".KHHOOOOOOOOOHHHJJJJJK.......",
    "..KHHOOOOOOOHHHHHJJKK........",
    "...KHOOOOOOHHHHHHJK..........",
    "...KHHOOOHHHHHHHHK...........",
    "....KHHOHHHHHHHHK............",
    ".....KHHHHHHHHHK.............",
    "......KKKKKKKKK.............."
  ] };

  const panda = { x: 10, y: -1, rows: [
    "............................KKKK.....",
    "...KKK.....................KKKKKKKK..",
    "..KKKKKK........KKKKKKKK..KKKHHKKKKK.",
    ".KKKHKKKKK..KKKKKKKKKKKKKKKKHHHHHHKK.",
    "KKKHHHHKKKKKKKKKKJOOOOOKKKKHHHFHHHKK.",
    "KKHHFHHHHKKKKJOOOOOOOOOOOOOHHFFHHHKK.",
    "KKHHFFFHHHHJOOOOOOOOOOOOOOOOOFFHHHKK.",
    "KKHHFFFFHHJOOOOOOOOOOOOOOOOOOOFHHHKK.",
    "KKKHHFFFHJOOOOOOOOOOOOOOOOOOOOOHHHKK.",
    ".KKHHFFHJOOOOOOOOOOOOOOOOOOOOOOOHHKK.",
    ".KKHHFFJOOOOOOOOOOOOOOOOOOFFFFFOOHKK.",
    ".KKHHFHJOOOOOOOFFFOOOOOOOOFFFFFOOHKK.",
    ".KKKHHJJOOOOFFFFFFOOOOOOOOOOOOOOOHKK.",
    "..KKHHJOOOOOFFFFOOOOOOOOOOOOKKOOOOKK.",
    "..KKHJJOOOOOOOOKKKOOOOOOOOOKWWKOOOKKK",
    "..KKHJJOOOOFOOKKWWKOOOOOOOOKWWKOFOHKK",
    "..KKHJJJOFFFOOKKWWKOOOOOOOOKKKKFFJHKK",
    "..KKHJJFFFFFHOKKKKKOOOFFFOOKHHKFFFHKK",
    "..KKHFFFFFFFHHKHHHKFFFFFKKKFKKHHHFHKK",
    "..KKFFFFFFFHHHHKKKFFFFFKKKKKFHHHHFHKK",
    "..KKKFFFFFFHHHHHOFFFFFKKKKKKKFHHFFKKK",
    "...KKFFFFFHHHHHOOFFFFFFKKKKKFFHHFFFKK",
    "...KKHFFFFHHHHHFFFFFFFFFKKKFFFHFFFFKK",
    "...KKKFFFHHHHHHFFFFFFFFFFFFFFHHFFFKKK",
    "...KKJOFFFHHHHFFFFFFFFHHHFFFFFFFFKKK.",
    "..KKKOOFFFFFHHFFFFFFFFFFFFFFFFFFKKK..",
    "..KKJOOOHFFFFFFFFFFFFFFFFFFFFFHKKK...",
    "..KKJOOOOOHFFFFFFFFFFFFFFFFFFKKKK....",
    "..KKJJOOOOOHHFFFFFFFFFHHHHHHKKKK.....",
    ".KKKJJOOOOOOOHHHHHHHHHHHHHKKKK.......",
    ".KKKJJOOOOOOOOOOOHHHHHOJJKKKK........",
    ".KKKDJJOOOOOOOOOOOOOOOJJjKKK.........",
    ".KKKDJJJOOOOOOOOOOOOOJJJjKKK.........",
    ".KKKDDJJJJOOOOOOOOOJJJJjjKKK.........",
    ".KKKjDJJJJJJOOOOOJJJJJJjjKKK.........",
    ".KKKjDDJJJJJJJJJJJJJJJjjjKKK.........",
    "..KKKjDDJJJJJJJJJJJJJjjjKKK..........",
    "..KKKjjDDDJJJJJJJJJDjjjjKKK..........",
    "..KKKKjjDDDDJJJJJDDDDDDDDKKK.........",
    "...KKKKjjjDDDDDDDDBBBBBBDDKKK........",
    "...KKKKKjjjjjjjjKBBBBBBBBDKKK........",
    "....KKKKKjjjjjjjKDBBBBBBDDKKK........",
    ".....KKKKKKKjjjjjKDDDDDDDKKKK........",
    "......KKKKKKKKKKKKKKKKKKKKKK.........",
    ".......KKKKKKKKKKKKKKKKKKKK..........",
    ".........KKKKKKKKKKKKKKKKK...........",
    "...........KKKKKKK..................."
  ] };

  const arm = { x: 23, y: 25, rows: [
    "..............KKKKK....",
    "............KKBBBDDK...",
    ".KKKKKKKKKKKBBBBBBBDK..",
    "KDDDDDDDDDDBBBBBBBSSDK.",
    "KDDDDDDDDDDBBBBBBBSSDKK",
    "KDDDDDDDDDDBBBBBBBBBDKK",
    "KDDDDDDDDDDKBBBBBBBDKKK",
    "KKKKKKKKDDDDKKBBBDDKKK.",
    "KKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKK.",
    "........KKKKKKKKKKKKK.."
  ] };

  const paw = { x: 39, y: 13, rows: [
    "....KKK....",
    "...KDDDK...",
    "..KBBBBBK..",
    ".KBBAAABBK.",
    ".KBBBBBBBK.",
    "KKBBBBBBBKK",
    "KKBBBBBBBKK",
    "KKBBBBBBBKK",
    ".KKBBBBBKK.",
    ".KKKDDDKKK.",
    "..KKKKKKK..",
    "...KKKKK...",
    "....KKK...."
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
    const a = t * Math.PI / 18;
    const climb = (1 - Math.cos(a)) / 2;
    const x = Math.round(3 * climb), y = -Math.round(5 * climb);
    tilt(tail, 22, 36, .32 * Math.sin(a), x, y);
    paint(branch);
    paint(panda, x, y);
    paint(paw, x, y - Math.round(2 * Math.sin(a)));
    tilt(arm, 25, 30, .17 * Math.sin(a), x, y);
    return canvas;
  };
})();
return redpanda_16bit;
},
function(){
const warhorn_16bit = (() => {
  // 角笛の号令　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce"
  };

  const horn = { x: -2, y: 4, rows: [
    "..................................KKKKKK................",
    ".................................KKKKKKKKKKK............",
    "................................KKKHHHHKKKKKKK..........",
    "................................KKHGGGGHHHHKKKK.........",
    "...............................KKKHGGGGGGGGHHKKK........",
    "...............................KKHGGHHHHHHGGGHKKKK......",
    "..............................KKKHGGHHHjjHHHGGHKKKK.....",
    "..............................KKHGGGHHHHjjjHHGGGHKKKK...",
    ".............................KKKHYYGGHHHjjjjjHHGGHKKKK..",
    ".............................KKHGYYYGHHHHjjjjjHHGGGHKKK.",
    ".............................KKKHGYYYHHHHHjjjjjHHHGGHKK.",
    "..............................KKJHGYYYHHHHjjjjjjHHHGHKK.",
    ".............................KKKIIHGYYYGHHHjjjjjjHHGHKKK",
    ".............................KKIIIFHGYYYGGHHHHjjjjHGGHKK",
    "............................KKKIIFFHHGYYYGGGHHHHHHHGGHKK",
    "..........................KKKKIIFFFFHHGYYGGGGGHHHHHGGHKK",
    ".........................KKKKIIFFFFFFHHGGGGGGFFGGGGGGHKK",
    ".................KKKKKKKKKKJIIIFFFFFFFHHHGGGGGGFFFGGHKKK",
    "...............KKKKKKKKKKKHGYYHFFFFFFFFHHHHHGGGGGGGHKKK.",
    "..KKKKKK.....KKKKKRRRRRKKJHGYYYHFFFFFFFFFHHHHHHGGHHKKK..",
    ".KKKKKKKK...KKKKRRRRRRRJJIHGGYYHFFFFFFFFFFIIHHHHHHKKK...",
    "KKKHOOHKKKKKKKMRRRHHMJJIIFHHGYYYHFFFFFFFFIIIIITHHJKK....",
    "KKHYYYYHKKKKKMRHHHHHIIIFFFHHGGYYGHFFFFFFIIIIIITTJJKK....",
    "KKHGGGOHJJJJJJJHGGHHHFFFWWWHHGYYYHFFFFFIIIIIITTJJKKK....",
    "KKHGGGOHIIIIIFFHYYYHHFWWWWWHHHGYYGHFFIIIIIIIITTJJKK.....",
    "KKHGGGOHIFFFFFFFYYYHHWWWWFFFHHGGGGGHIIIIIIIITTJJKKK.....",
    "KKHGGGOHIIFFFFFFHGGHHWWFFFFFFHHGGGGGIIIIIIITTTJJKK......",
    "KKHGGGOHIIIIFFFFHGGHHHFFFFFFFHHHGGGGHIIIITTTTJJKKK......",
    "KKHOGOOHIIIIIIFFHGGGHHFFFFFFIIHHHGGGGIIITTTTJJKKK.......",
    "KKHHOOHHTTTTIIIIHHGGPPPIIIIIIIIHHGGGGGTTTTTJJKKK........",
    "KKKHHHHJJJJTTTTTHHGPPPPPIIIIIIIHHHGGGGHTTJJJKKK.........",
    ".KKKKKKKKKJJJJTTTHPPPPPPPIIIIIITHHHGGGGTJJJKKK..........",
    "..KKKKKKKKMMRJJJJMPPPPPPPMTTTTTTHHHGGGGHJJKKK...........",
    "........KKKMRRMKJMPPPPPPPMTTTTTTTHHHGGGHJKKK............",
    ".........KKMRRRKKMMPPPPPMMJJJJJJJJHHHHHHKKK.............",
    ".........KKMMRRMKKMMPPPMMMJJJJJJJJHHHHHHKK..............",
    ".........KKKMMRRRKKMMMMMRRRMMKKKKKKHHHHHKK..............",
    "..........KKMMMRRRRKMMMRRRMMMKKKKKKKKKKKKK..............",
    "..........KKKMMMRRRRRRRRRMMMKKK...KKKKKKK...............",
    "...........KKKMMMMRRRRRMMMMKKK..........................",
    "............KKKKMMMMMMMMMKKKK...........................",
    ".............KKKKKMMMMMKKKKK............................",
    "...............KKKKKKKKKKK..............................",
    ".................KKKKKKK................................"
  ] };

  const tassel = { x: 18, y: 37, rows: [
    ".KKK..........",
    "KMMMK.........",
    "KMMMK.........",
    "KMMMMK........",
    "KMMMMKK.......",
    "KGGGGGGK......",
    "KGGGGGGEK.....",
    "KEEEPPEEEK....",
    "KEEEPPEEEEK...",
    "KEEEPPPEEEEK..",
    ".KEEEPPEEEEK..",
    ".KEEEPPEEEEEK.",
    ".KEEEEKKKEEEEK",
    ".KEEEK...KKKK.",
    ".KEKK.........",
    "..K..........."
  ] };

  const wave = { x: 38, y: 1, rows: [
    ".KKKKKKK..........",
    "KYYYYYYYK.........",
    "KYYYYYYYYKK.......",
    "KOOOOOOYYYYK......",
    ".KKKKKKOYYYYK.....",
    ".......KOOYYYKK...",
    "........KKOYYYYK..",
    "..........KOYYYYK.",
    "...........KOOYYK.",
    "............KKYYYK",
    ".............KOYYK",
    "..............KYYK",
    "..............KYYK",
    "..............KOOK",
    "...............KK."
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
    const t = frame % 48;
    const lift = Math.max(0, Math.sin((t + 1) * Math.PI / 39));
    tilt(horn, 19, 37, -.19 * lift);
    tilt(tassel, 19, 37, .32 * Math.sin(t * Math.PI / 12));
    for (const start of [8, 16]) {
      const k = t - start;
      if (k >= 0 && k < 16) paint(wave, Math.round(k * .38) - 4, -Math.round(k * .42) - 3);
    }
    return canvas;
  };
})();
return warhorn_16bit;
},
function(){
const omeletrice_16bit = (() => {
  // 洋食屋のオムライス　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", V: "#154336", U: "#4db349", L: "#adec55"
  };

  const dish = { x: -2, y: 5, rows: [
    "......................KKKKKKKKK........................",
    ".................KKKKKKKKKKKKKKKKKKK...................",
    "..............KKKKKKKKKGGGGGGGKKKKKKKKK................",
    "............KKKKKKGGGYYYYYYYGGGGGGGKKKKKK..............",
    "..........KKKKKGYYYYYFFFFFYYYYYYYGGGGGKKKKK............",
    ".........KKKKGYYYYFFFFFFFFYYYYYYYYYGGGGGKKKK...........",
    "........KKKOYYYYFFFFFYYGGGGGGGYYYYYYYGGGGOKKK..........",
    ".......KKKOYYYFFFFFGGGGGGGGGGGGGGGYYYYGGGGOKKK.........",
    ".......KKOYYYYFFFGGGGGGGGGGGGGGGGGGGGYYGGGGOKKKK.......",
    "......KKKGYYYYYGGGGGGGGGGGGGGGGGGGGGGGYGGGGGKKKKK......",
    "....KKKKOGYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGUUUKKK.....",
    "...KKKKWGGGYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGLLLUUKKK....",
    "..KKKWWOGGGGYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGLLLLLUUKKK...",
    ".KKKWWWOGGGGGGYGGGGGGGGGGGGGGGGGGGGGGGGGYVULLLUUUVKKK..",
    ".KKWWWWOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYVUUUUUUUUUKKK.",
    "KKKWWWWJOGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYUUUUUULLLUUKKK",
    "KKWWWWWJOOTIIGGGGGGGGGGGGGGGGGGGGGGGYYYYLLLUUUVLLLUUVKK",
    "KKWWWWWAJOOIIIIGGGGGGGGGGGGGGGGGGGGYYYTVLLLUUVVLLLUUVKK",
    "KKWWWWAAJOOOIIIIIGGGGGGGGGGGGGGGGGGYYTTVLLLUUVVVUUUVVKK",
    "KKCWWWAAWJOOOTIIIGGGGGGGGGGGGGGGGGTTTTTVVUUUVVWVVVVVCKK",
    "KKCWWWAAWHJOOOTTTTTTTGGGGGGGGGTTTTTTTTTTVVVVVCCAVVVCCKK",
    "KKSCWWWAAWHHOOOOTTTTTTTTTTTTTTTTTTTTTTTTOVVVCCCAWCCCSKK",
    "KKBCCWWWAACHOOOOOOOTTTTTTTTTTTTTTTTTTTOOOHCCCCCWCCCCBKK",
    "KKKSCCCWWAACCHHHHJOOOOTTTTTTTTTTTTTJHHHHCCCCCCCCCCCSKKK",
    ".KKBSCCCCWAACCCHHHHHHHJOOOOOOOJHHHHHHHCCCCCCCCCCCCSBKK.",
    ".KKBSSCCCCCWWCCCCHHHHHHHOOOOHHHHHHHHCCCCCCCCCCCCCSSBKK.",
    ".KKKBBSSCCCCCCCCCCCCCCCHHHHHHHCCCCCCCCCCCCCCCCCSSBBKKK.",
    "..KKKBBSSSCCWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSBBKKK..",
    "...KKKBBSSSSWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSBBKKK...",
    "....KKKBBBSSSSWWWWWCCCCCCCCCCCCCCCCCCCCSSSSSSBBBKKK....",
    ".....KKKKBBBBSSSWWWSSSSCCCCCCCCCSSSSSSSSSSBBBBKKKK.....",
    "......KKKKKBBBBBBSSSSSSSSSSCCCCCCCCSSSBBBBBBKKKKK......",
    "........KKKKKKBBBBBBBBBSSSSSSSSSBBBBBBBBBKKKKKK........",
    "..........KKKKKKKBBBBBBBBBBBBBBBBBBBBBKKKKKKK..........",
    ".............KKKKKKKKKKBBBBBBBBBKKKKKKKKKK.............",
    "................KKKKKKKKKKKKKKKKKKKKKKK................",
    "......................KKKKKKKKKKK......................"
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(dish);
    const stage = (t + 24) % 60;
    const end = Math.min(28, Math.max(0, stage - 3));
    const start = Math.max(0, (stage - 45) * 2);
    const points = [];
    for (let j = start; j <= end && stage >= 3; j++) {
      const x = 10 + j, y = Math.round(18 - 3 * Math.sin(j * Math.PI / 28) - 3 * Math.sin(j * Math.PI / 6));
      points.push([x, y]);
    }
    for (const [x, y] of points) disk(x, y + 1, 2, "M");
    for (const [x, y] of points) disk(x, y, 2, "R");
    for (const [x, y] of points) if (x % 6 < 4) dot(x, y - 1, "P");
    if (stage < 4) disk(10, stage * 5 + 2, 2, "R");
    return canvas;
  };
})();
return omeletrice_16bit;
},
function(){
const airship_16bit = (() => {
  // 旅の飛行船　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", Q: "#0b5263", Z: "#10959a",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff"
  };

  const ship = { x: 0, y: 0, rows: [
    ".KKKKK................KKKKKKKKKKKK.KKK................",
    "KBBBBBK............KKKaaaIIIIIIIIIKaaaKKK.............",
    "KccccBBK........KKKaaccaaIFFFFFFFFFaccaaaKK...........",
    "KcccccBBK.....KKIIIccccaFFFFFFFFFFFFacccaaIKK.........",
    "KccccccBBK..KKIIIFacccaaFFFFFFFFFFFFacddaaFFIKK.......",
    "KcccccccBBKKIIFFFFccccaFFFFFFFFFFFFFFadddaaFFFFKK.....",
    "KccccccccBTIIFFFFacccaaFFFFFFFFFFFFFFacddaaFFFFFTK....",
    "KBcccccccTIIFFFFFaddcaTTTTTTTTTTTTTTTTadddaaFFFFFTK...",
    "KBccccccTIIFFFFFacddaaFFFFFFFFFFFFFFFFacddaaFFFFFFTK..",
    "KBccccccIIFFTTTTacddaaFFFFFFOOOFFFFFFFaaddcaaFFFFFFK..",
    "KBcccccTIITTFFFaadddaaFFFGGGGGGGOFFFFFaacccaaTTTFFFTK.",
    ".KcccccIIIFFFFFaaddcaaFFFGYYbbbGOOFFFFaacccaaFFFTTFIK.",
    ".KBcccTIIIIFFFFaaddcaaFFGGYbdbbbGOFFFFaacccaaFFFFFIITK",
    ".KBBBcTIIIIIFFFacddcaaFFGGbdddbbbOJFFFaacccaaFFFFIIITK",
    ".KBBBBTOOOOOOOOaccccaaOOGGbbdbbbbOJOOOaacccaaOOOOOOOTK",
    ".KBBBBHTYYYYYIFaccccaaFFJGbbbbbbbOJFFFaacccaaFFYYYYTHK",
    ".KBBBBBTTYYYYYYaccccaaFFFGGbbbbbOJFFFFaacccaaYYYYYTTK.",
    "..KBBBBHTTYYYYYaccccaaFFFJJJbbbJJJFFFFaacccaaYYYITTHK.",
    "..KBBBbHTTTYYYYaacccaaYYYYJJJJJJJYYYYYaacccaaYYITTTHK.",
    "..KBbbbbHTTTIYYaacccaaYYYYYYJJJYYYYYYYaccccaYIITTTHK..",
    "..KBbbbbbHTTTTIIaccccaYYYYYYYYYYYYYYYaacccaaITTTTHK...",
    "..KBbbbbbbHHTTTTaacccaaYYYYYYYYYYYYYYaccccaTTTTHHK....",
    ".KBBbbbbbBBHHHTTTaccccaIIIIIIIIIIIIIaccccaaTTHHHK.....",
    ".KBbbbbbBBBKHHHHTaaaccaaTIIIIIIIIITTaccccaTHHHHK......",
    ".KBbbbBBBKK.KKHHHHaaaaaaTTTTTTTTTTTaccccaaHHHKK.......",
    ".KBbBBBBK.....KKHHaaaaaaaTTTTTTTTTHaaaaaaHHHK.........",
    "KBBBBBBK........KHHKHaaaaHHHHHHHHHaaaaHKKHHHK.........",
    "KBBBBBK.........KHHHKKKKKHHHHHHHHHKKKKK.KHHK..........",
    ".KKKKK...........KHHK....KKKKHHKKK......KHHK..........",
    ".................KHHK.......KHHK.......KHHHK..........",
    ".................KHHHKKKKKKKKHHKKKKKKKKKHHK...........",
    "..................KHHJJJJJJJJJJJJJJJJJJHHHK...........",
    "..................KGGGGGGGGGGGGGGGGGGGGGGK............",
    "..................KGGGGGGGGGGGGGGGGGGGGGGK............",
    ".............KKKKKHOOOQZQOOOOQZQOOOOQZQOJHK...........",
    "............KJJJJJHOOQZZZQOOQZZZQOOQZZZQJHK...........",
    "............KJJJJJHOOQQZQQOOQQZQQOOQQZQQJHK...........",
    ".............KKKKKHJOOQQQOOOOQQQOOOOQQQJJHK...........",
    "..................KHJOOOOOOOOOOOOOOOOOJJHK............",
    "...................KHJJJJJJJJJJJJJJJJJJHK.............",
    "....................KHHHHTTTTTTTTTHHHHHK..............",
    ".....................KKHHHHHHHHHHHHHHKK...............",
    ".......................KKKKKKKKKKKKKK................."
  ] };

  const blade = { x: 7, y: 24, rows: [
    "...KK......",
    ".KKHHK.....",
    "KHHHHHK....",
    "KHTTHHK....",
    "KHTTHHHK...",
    "KHTTTHHK...",
    "KHHTTHHK...",
    "KHHTTTHK...",
    ".KHHTTHK...",
    ".KHHTTHK...",
    "..KHHHHK...",
    "..KHHHHK...",
    "...KHHHK...",
    "...KHHHHK..",
    "...KHHOOHK.",
    "...KHHOOHK.",
    "...KHHOOHHK",
    "...KHHOOOHK",
    "...KHHHOOHK",
    "....KHHOOHK",
    "....KHHOOHK",
    ".....KHOOHK",
    ".....KHHKK.",
    "......KK..."
  ] };

  const cap = { x: 8, y: 31, rows: [
    "...KKK...",
    "..KGGGK..",
    ".KYYYGGK.",
    "KHYYYGGHK",
    "KHYYYGGHK",
    "KHHGGGHHK",
    ".KHHHHHK.",
    "..KHHHK..",
    "...KKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 10, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const y = Math.round(2 * Math.sin(a));
    paint(ship, 0, y);
    const scale = Math.cos(a * 8);
    for (let j = 0; j < blade.rows.length; j++) {
      const row = blade.rows[j];
      const py = Math.round((blade.y + j - 35) * scale);
      for (let i = 0; i < row.length; i++) dot(blade.x + i, py + 35 + y, row[i]);
    }
    paint(cap, 0, y);
    return canvas;
  };
})();
return airship_16bit;
},
function(){
const waterfall_16bit = (() => {
  // 岩間の滝　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", Q: "#0b5263", Z: "#10959a",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const cliff = { x: -2, y: -2, rows: [
    "....................................KKKKKKKKK..........",
    "..................................KKKKKKKKKKKKK........",
    ".........KKKKKKKKKK.............KKKKKNNNNNNNKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKUUUUUUUUUNNKKK......",
    ".....KKKKKNNNNNKDDKKKKKKKKKKKKKKKUULLLLLLLUUUUNKKK.....",
    "....KKKUUUUUUUUUNDDDDDKdddddddddKULLLLLLLLLUUUNNKKK....",
    "...KKKULLLLLLLUUUNWdddddddddddddddddWLLLLLUUUUUNVKKK...",
    "...KKUULLLLLLLUUUWWWWWWdddddddddWWWWWWUUUUUUUUNUUUKKK..",
    "...KKUULLLLLLLUUUUWWWWWWWWWWWWWWWWWWWUUUUUUUUUUUUUUKKK.",
    "...KKUUUUUUUUUUUUUbccdnWWWWWWWWWddccbUUUUUUUNUUUUUUUKKK",
    "..KKKUUUUUUUUUUUUNbccdnnnnnnddddddccbNNNNNNNVUUUUUUUVKK",
    ".KKKUUUUUUUUUUUUNVbccdnnnnnnddddddccbbVVVVVVVUUUUUUUVKK",
    ".KKVUUUUUUUVNNNVVVbccdnnnnnnddddddcccbVVVVVAVVUUUUUVVKK",
    ".KKVUUUUUUUVVVVVVBccddnnnnnnddddddcccbDAAAAAAVVUUUVVKKK",
    ".KKVVUUUUUVVVVVSBBccdnnnnnnndddddddccbDAAAAAAAVVVVVKKK.",
    ".KKKVVUUUVVSSSSSBBccdnnnnnnndddddddccbDAAAAAAABVVVKKK..",
    "..KKKVVVVVSSSSSBBbccdnnnnnnndddddddccbDAAAAAAABBDKKK...",
    "...KKKVVVSSSSSSBBbccdnnnnnnndddddddccbDAAAAAAABBDKK....",
    "....KKDBSSSSSSSBBbccdnnnnnnndddddddccbDAAAAAAABBDKK....",
    "...KKKDBSSSSSSSBBbccdnnnnnnndddddddccbbDAAAAABBBDKK....",
    "...KKDDSSSSSSSSBBbccdnnnnnnndddddddccbbDAAAAABBBDKK....",
    "...KKDBSSSSBBBBBBbccdnnnnnnndddddddccbbDAAAAABBBDKK....",
    "...KKDBBUUUUUUUNBbccdnnnnnnndddddddcccbDAAAAABBDKKK....",
    "..KKKDBULLLLLUUUNbccdnnnnnnndddddddcccbDAAAABBBDKK.....",
    "..KKDDULLLLLLLUUUbccdnnnnnnddddddddcccbDAAAABBBDKK.....",
    "..KKDDVULLLLLUUUNccddnnnnnnddddddddcccbDAABBBBBDKKKK...",
    "..KKDDDVUUUUUUUNVccddnnnnnndddddddddccbDDBBUUUUUNKKKK..",
    "..KKKDDDVVVVVVVVVccddnnnnnndddddddddccbbDUUUUUUUUUNKK..",
    "...KKKKDDDVVVVVSbccddnnnnnndddddddddccbbDUUUUUUUUUNKKK.",
    "....KKKDDDSSSSSSbccddnnnnnndddddddddcccbDUUUUUUUUUNVKK.",
    "....KKKDDBSSSSSSbccdnnnnnnndddddddddcccbDDVUUUUUNVVKKK.",
    "....KKDDDSSSSSSSbccdnnnnnnndddddddddcccbDDVVVVVVVVVKKK.",
    "....KKDDSSSSSSSSbccdnnnnnnndddddddddcccbDDSSSVVVSBBBKK.",
    "....KKDDSSSSSSSBbccdnnnnnnndddddddddccccbDSSSSSSSSBBKK.",
    "....KKDSSSSSSSBbbccdnnnnnnnddddddddddcccbSSSSSSSBBBBKKK",
    "...KKKDSSSSSBBBbbccdnnnnnnnddddddddddcccbbSSSBBBBBBBDKK",
    "...KKDSSBBBBBBBbbcddnnnnnnnddddddddddcccbbBBBBBBBBBBDKK",
    "...KKDBBBBBBBBBbccddnnnnnnndddddddddddcccbBBBBBBBBBBDKK",
    "...KKDBBBBBBBBBbccdddnnnnnndddddddddddcccbbBBBBBBBBBDKK",
    "..KKKDBBBBBBBBBbccdddddnnnndddddddddddcccbbBBBBBBBBBDKK",
    "..KKDDDBBBBZZZbbccdddddddnndddddddddddcccbbZBBBBBBBBDKK",
    "..KKDDDZZZZZZcbbccdddddddddddddddddddddcccbbZZZZBBBBKKK",
    ".KKKZZZZZcccccbbccccccccccccdddddddddddcccbbccZZZZZDKK.",
    "KKKZZZZcccccccbbbbbbbbbbbbbbbcccccccccccccbbbcccZZZZKKK",
    "KKZZZZcccccccccccccccccccccccbbbbbbbbbbbbbbbbccccZZZZKK",
    "KKQZZZZcccccccccccccccccccccccccccccccccccccccccZZZZQKK",
    "KKKQZZZZZcccccccccccccccccccccccccccccccccccccZZZZZQKKK",
    ".KKKQQQZZZZZZcccccccccccccccccccccccccccccZZZZZZQQQKKK.",
    "..KKKQQQQQQZZZZZZZZZZcccccccccccccZZZZZZZZZZQQQQQQKKK..",
    "...KKKKKQQQQQQQQQQQQZZZZZZZZZZZZZZZQQQQQQQQQQQQKKKKK...",
    "....KKKKKKKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKKKKKKK....",
    ".......KKKKKKKKKKKKKKQQQQQQQQQQQQQKKKKKKKKKKKKKK.......",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "....................KKKKKKKKKKKKKKK...................."
  ] };

  const spray = { x: 5, y: 32, rows: [
    "................ccc.....................",
    ".............cccWWWccc....ccccc.........",
    ".......ccc..cWWWWWWWWWc.ccWWWWWcc.......",
    "....cccWWWccWWWWWWWWWWWcWWWWWWWWWc......",
    "...cWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWc.....",
    "..cWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWc....",
    ".cWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWc...",
    ".cWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWnc..",
    "cnWWnnnWWWWWWWWWWWWWWWWWWWWWWWWWWWWWnnc.",
    ".cnnnnnnnWWWdddddddWWWWWWWWWWdddddddncc.",
    "..cnnnnWWWdddddddddddWnWWWdddddddddddddc",
    "...ccccWWWnndddddddnnnnnWWWWWdddddddccc.",
    ".......cccccccWWWWWWWWWnncWWWWWccccc....",
    "..........cWWWWWWWWWWWWWWWccccc.........",
    "...........cccWWWWWWWWWccc..............",
    "..............ccccccccc................."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    paint(cliff);
    for (let i = 0; i < 6; i++) {
      const x = 17 + i * 3;
      const top = (t * (i % 2 ? 2 : 3) + i * 7) % 36;
      for (let j = 0; j < 11; j++) {
        const y = 6 + (top + j) % 36;
        span(x + Math.round((i - 2) * y * y / 1050), y, j < 6 ? 2 : 1, i % 2 ? "n" : "W");
      }
    }
    bend(spray, (j) => Math.sin((j + t) * Math.PI / 6), Math.round(Math.cos(t * Math.PI / 6)));
    for (let i = 0; i < 5; i++) {
      const u = ((t + i * 7) % 12) / 12;
      disk(Math.round(9 + 8 * i + (i - 2) * 3 * u), 37 - Math.round(8 * Math.sin(u * Math.PI)), 1, "W");
    }
    return canvas;
  };
})();
return waterfall_16bit;
},
function(){
const chalkboard_16bit = (() => {
  // 授業の黒板　12fps・84コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", C: "#daeaff",
    W: "#fffefd", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", V: "#154336", N: "#237942"
  };

  const board = { x: -2, y: -2, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKK.",
    "KKKJIIIIIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJKKK",
    "KKHOITTTTTTTTIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTJHKK",
    "KKHOITHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHTTJHKK",
    "KKHOIHJVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVJHTJHKK",
    "KKHOIHVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVHTJHKK",
    "KKHOIHHVVVVVVVVVVVVVVVVVVVVVVVVVVVVCCCCCCVPPPPPVVHHTJHKK",
    "KKHOITHHHHHHHHHHHHHHHHHHHHHHHHHHHHHCCCCCCHPPPPPHHHTTJHKK",
    "KKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKK",
    "KKHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJJIHKK",
    "KKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKK",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const eraser = { x: 5, y: 9, rows: [
    "..KKKKKKKK.",
    ".KHOOOODDDK",
    "KHYYYYYSDDK",
    "KHGGGGGSDDK",
    "KHGGGGGSDDK",
    "KHGTGGGSDDK",
    "KHGTGGGSDDK",
    "KHGTGGGSDDK",
    "KHGTGGGSDDK",
    "KHGTGGGSDDK",
    "KHGTGGGSDDK",
    "KHGTGGGSDDK",
    "KHGTGGGSDDK",
    "KHGTGGGSDDK",
    "KHGTGGGSDDK",
    "KHGGGGGSDDK",
    "KHGGGGGSDDK",
    "KHOGGGOSDDK",
    "KHHOOOOSDDK",
    ".KHHHHHDDDK",
    "..KKKKKKKK."
  ] };

  const chalk = { x: -1, y: -9, rows: [
    "......K.....",
    ".....KSKK...",
    "....KSWSSKK.",
    "....KWWWWSSK",
    "...KSWWWSSK.",
    "...KWCWSSK..",
    "..KWWWCSK...",
    ".KWWWWSCK...",
    ".KWWWSSK....",
    "KWWWSSK.....",
    ".KKSSK......",
    "...KK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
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
    const t = frame % 84;
    paint(board);
    const k = (t + 39) % 84;
    const path = [[25, 8], [33, 29], [14, 16], [37, 16], [20, 29], [25, 8]];
    const swipe = Math.min(29, Math.max(0, (k - 54) * 2));
    for (let j = 0; j <= Math.min(120, 3 * k); j++) {
      const seg = Math.min(4, Math.floor(j / 24)), u = j / 24 - seg;
      const x = Math.round(path[seg][0] * (1 - u) + path[seg + 1][0] * u);
      const y = Math.round(path[seg][1] * (1 - u) + path[seg + 1][1] * u);
      if (x >= swipe + 12) disk(x, y, 1, j % 7 ? "W" : "C");
      if (j === 3 * k) paint(chalk, x, y);
    }
    if (k < 49) {
      tilt(eraser, 10, 19, Math.PI / 2, 1, 13);
    } else if (k < 54) {
      const u = (54 - k) / 5;
      tilt(eraser, 10, 19, u * Math.PI / 2, Math.round(u), Math.round(13 * u));
    } else if (k <= 69) {
      paint(eraser, swipe, Math.round(3 * Math.sin((k - 54) * Math.PI / 3)));
    } else {
      const u = Math.min(1, (k - 69) / 12);
      tilt(eraser, 10, 19, u * Math.PI / 2, 29 - Math.round(28 * u), Math.round(13 * u));
    }
    return canvas;
  };
})();
return chalkboard_16bit;
},
function(){
const levelstairs_16bit = (() => {
  // 階段を上がる　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", V: "#154336", U: "#4db349", L: "#adec55"
  };

  const steps = { x: -2, y: 11, rows: [
    "...................................KKKKKKKKKKKKKKKKK...",
    "..................................KKKKKKKKKKKKKKKKKKK..",
    ".................................KKKBBBBBBBBBBBBBBBKKK.",
    "................................KKKBCCCCCCCCCCCCCCCBKKK",
    "................................KKDSCCCCCCCCCCCCCCCBDKK",
    "................................KKDSSSSSSSSSSSSBSSSBDKK",
    "................................KKDSSSSSSSSSSSSBSSSBDKK",
    "................................KKDSSSSSSSSSSSBSSSSBDKK",
    "................................KKDSSSSSSSSSSSBSSSSBDKK",
    "................................KKDSSSSSSSSSSBSSSSSBDKK",
    "................................KKDSSSSSSSSSSSSSSSSBDKK",
    "................................KKDSSSSSSSSSSSSSSSSBDKK",
    "...................KKKKKKKKKKKKKKKDSSSSSSSSSSSSSSSSBDKK",
    "..................KKKKKKKKKKKKKKKKDSSSSSSSSSSSSSSSSBDKK",
    ".................KKKBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDDDKK",
    "................KKKBCCCCCCCCCCCCCCDDDDDDDDDDDDDDDDDDDKK",
    "................KKDSCCCCCCCCCCCCCCDAAAAAAAAAAAAAAAAADKK",
    "................KKDSSSSSSSSSSSSSSSDAAAAAAAAAAAAAAAAADKK",
    "................KKDSSSSSSSSSSSSSSSDSSSSSSSSSSSSSSSSBDKK",
    "................KKDSSSSSSSSSSSSSSSDSSSSSSSSSSSSSSSSBDKK",
    "................KKDSSSSSSSSSSSSSSSDSSSSSSSSSSSSSSSSBDKK",
    "................KKDSSSSSSSSSSSSSSSDSSSSSSSSSSSSSSSSBDKK",
    "................KKDSSSSSSSSSSSSSSSDSSSBBBBBSSSSSSSSBDKK",
    "................KKDSSBBBBBSSSSSSSSDSSSBBBBBSSSSSSSSBDKK",
    "...KKKKKKKKKKKKKKKDSSBBBBBSSSSSSSSDSSSSSSSSSSSSSSSSBDKK",
    "..KKKKKKKKKKKKKKKKDSSSSSSSSSSSSSSSDSSSSSSSSSSSSSSSSBDKK",
    ".KKKBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKKBCCCCCCCCCCCCCCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDSCCCCCCCCCCCCCCDAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAADKK",
    "KKDSASSSSSSSSSSSSSDAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAADKK",
    "KKDSASSSSSSSSSSSSSDSSSSSSSSSSSSSSSDSSSSSSSSSSSSSSSSBDKK",
    "KKDSASSSSSSSSSSSSSDSSSSSSSSSSSBSSSDSSSSSSSSSSSSSSSSBDKK",
    "KKDSASSSSSSSSSSSSSDSSSSSSSSSSBSSSSDSSSSSSSSSSSSSSSSBDKK",
    "KKDSASSSSSSSSBBBBBDSSSSSSSSBBSSSSSDSSSSSSSSSSSSBBBBBDKK",
    "KKDBSSSSSSSSSBBBBBDBSSSSSSBSSSSSSSDBSSSSSSSSSSSBBBBBDKK",
    "KKKDBBBBBBBBBBBBBBBDBBBBBBBBBBBBBBBDBBBBBBBBBBBBBBBDKKK",
    ".KKKDDDDDDDDDDDDDDDKDDDDDDDDDDDDDDDKDDDDDDDDDDDDDDDKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const print = { x: 1, y: 21, rows: [
    "......KKKKK......",
    "....KKOOOOOKK....",
    "...KOGGGGGOOOK...",
    "..KGYYYYWGGGOOK..",
    ".KGYYFFWWWGGWOJK.",
    ".KGYYFFFWFGWWWOK.",
    "KGGYYHFFFFFHWGOK.",
    "KGGGHFFFFFFFHGOJK",
    "KGGGHFFFFFFHWGOJK",
    "KJGGFFFFFFHWWWOJK",
    ".KGFFFFFHHHHWOJK.",
    ".KJHFFFHHHGGOOJK.",
    ".KJJHFHGGGOOOJJK.",
    "..KJJHOOOOOJJJK..",
    "...KJJJJJJJJJK...",
    "....KKKJJJKKK....",
    ".......KKK......."
  ] };

  const up = { x: 15, y: 2, rows: [
    "...........K...........",
    "..........KVK..........",
    ".........KVVVK.........",
    "........KVVUVVK........",
    ".......KVVUUUVVK.......",
    "......KVVUWWWUVVK......",
    ".....KVVULWWWUUVVK.....",
    ".....KVULLLUUUUUVK.....",
    "....KVULLLUUUUUUUVK....",
    "...KVULLLUUUUUUUUUVK...",
    "..KVULLLUUUUUUUUUUUVK..",
    ".KVUULLULLUUUUUUUUUUVK.",
    "KVVVVVVVLLUUUUUVVVVVVVK",
    ".KKKKKVVLLUUUUUVVKKKKK.",
    ".....KVVLLUUUUUVVK.....",
    ".....KVVLLUUUUUVVK.....",
    ".....KVVUUUUUUUVVK.....",
    ".....KVVVVVVVVVVVK.....",
    ".....KVVVVVVVVVVVK.....",
    "......KKKKKKKKKKK......"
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(steps);
    const k = (t + 27) % 60;
    const step = Math.min(2, Math.max(0, (k - 5) / 12));
    const u = Math.max(0, Math.min(1, (k - 43) / 15));
    const x = Math.round(16 * step - 32 * u);
    const y = Math.round(-12 * step - 6 * Math.abs(Math.sin(step * Math.PI)) + 24 * u - 12 * Math.sin(u * Math.PI));
    paint(print, x, y);
    if (k >= 29 && k <= 43) {
      paint(up, 0, Math.round(4 - 7 * Math.sin((k - 29) * Math.PI / 14)));
      if (k > 31 && k < 39) shine(48, 2, 2);
    }
    return canvas;
  };
})();
return levelstairs_16bit;
},
function(){
const basket_16bit = (() => {
  // 買い物かごに追加　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const basket = { x: -2, y: 22, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.",
    "KKKRPPFFFFFFFFFFFFPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPRRKKK",
    "KKMRPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPRRMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK",
    ".KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.",
    "..KKKMMRRPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPREMMKKK..",
    "...KKMMRRPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPREMMKK...",
    "...KKMMRRRRRKKKRRRRKKKRRRRKKKRRRRKKKRRRRKKKRRRRMMMKK...",
    "...KKKMMRRRKKKKKRRKKKKKRRKKKKKRRKKKKKRRKKKKKRRRMMKKK...",
    "....KKMMRRRKK.KKRRKK.KKRRKK.KKRRKK.KKRRKK.KKRRRMMKK....",
    "....KKMMRRRKK.KKRRKK.KKRRKK.KKRRKK.KKRRKK.KKRREMMKK....",
    "....KKMMMRRKK.KKRRKK.KKRRKK.KKRRKK.KKRRKK.KKRRMMMKK....",
    "....KKKMMRRKK.KKRRKK.KKRRKK.KKRRKK.KKRRKK.KKRRMMKKK....",
    ".....KKMMRRKK.KKRRKK.KKRRKK.KKRRKK.KKRRKK.KKRRMMKK.....",
    ".....KKMMRRKKKKKRRKKKKKRRKKKKKRRKKKKKRRKKKKKREMMKK.....",
    ".....KKMMMRRKKKRRRRKKKRRRRKKKRRRRKKKRRRRKKKRRMMMKK.....",
    ".....KKMMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMKK.....",
    ".....KKKMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMKKK.....",
    "......KKMMMEPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPEEEMMKK......",
    "......KKMMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMKK......",
    "......KKKMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMKKK......",
    ".......KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.......",
    "........KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........."
  ] };

  const parcel = { x: 14, y: 4, rows: [
    "...KKKKKKKKKKKKKKKKK...",
    "..KbbbbbbCCCCCbbbbbbK..",
    ".KbnnnnnnWWCCCddddddbK.",
    "KacccccccWWCCCccccccbaK",
    "KacccccccWWCCCccccccbaK",
    "KacccccccWWCCCccccccbaK",
    "KacccccccWWCCCccccccbaK",
    "KacccccccWWCCCccccccbaK",
    "KacccccccWWCCCccccccbaK",
    "KacccccccWWCCCccccccbaK",
    "KacccccccWWCCCccccccbaK",
    "KacccccccWWCCCccccccbaK",
    "KacccccccWWCCCccccccbaK",
    "KacYIIYYcWWCCCccccccbaK",
    "KacYIIYYcWWCCCccccccbaK",
    "KacYIIYYcWWCCCccccccbaK",
    "KacYYYYYcWWCCCccccccbaK",
    "KacccccccWWCCCccccccbaK",
    "KabccccccAAAAAcccccbbaK",
    ".KabbbbbbAAAAAbbbbbbaK.",
    "..KaaaaaaaaaaaaaaaaaK..",
    "...KKKKKKKKKKKKKKKKK..."
  ] };

  const left = { x: 6, y: 4, rows: [
    ".............KKKKKKK..",
    "............KDBBBBBDK.",
    "...........KDAAAAAAADK",
    "...........KDSSSSSSBDK",
    "...........KDBSSSSBBDK",
    "...........KDDBBBBBDDK",
    "..........KDCDDDDDDDK.",
    "..........KSCSDDKKKK..",
    ".........KDCSDDDK.....",
    "........KDCSSDDK......",
    "........KDCSDDDK......",
    ".......KDCSSDDK.......",
    ".......KCSSDDK........",
    "......KDCSDDDK........",
    ".....KDCSSDDK.........",
    ".....KSCSDDDK.........",
    "....KDCSDDDK..........",
    "....KCSSDDK...........",
    "...KDCSDDDK...........",
    "..KDCSSDDK............",
    "..KSSSDDDK............",
    ".KDSSDDDK.............",
    ".KSSSDDK..............",
    "KDSSDDDK..............",
    "KDDDDDK...............",
    "KDDDDDK...............",
    "KDDDDK................",
    ".KKKK................."
  ] };

  const right = { x: 24, y: 4, rows: [
    "..KKKKKKK............",
    ".KDBBBBBDK...........",
    "KDAAAAAAADK..........",
    "KDSSSSSSBDK..........",
    "KDBSSSSBBDDK.........",
    "KDDBBBBBDDDK.........",
    ".KDDDDDDDWADK........",
    "..KKKKKDDWADK........",
    "......KDDAWADK.......",
    ".......KDDWADK.......",
    ".......KDDAWADK......",
    "........KDDWADK......",
    "........KDDAWADK.....",
    ".........KDDWADK.....",
    ".........KDDAWADK....",
    "..........KDDWADK....",
    "..........KDDAWADK...",
    "...........KDDWADK...",
    "...........KDDAWADK..",
    "............KDDAADK..",
    "............KDDAAADK.",
    ".............KDDAADK.",
    ".............KDDAAADK",
    "..............KDDAADK",
    "..............KDDAADK",
    "...............KDDDDK",
    "................KKKK."
  ] };

  const pin = { x: 5, y: 24, rows: [
    "...KKK..............................KKK...",
    "..KGGGK............................KGGGK..",
    ".KYYYGGK..........................KYYYGGK.",
    "KHYYYGGHK........................KHYYYGGHK",
    "KHYYYGGHK........................KHYYYGGHK",
    "KHHGGGHHK........................KHHGGGHHK",
    ".KHHHHHK..........................KHHHHHK.",
    "..KHHHK............................KHHHK..",
    "...KKK..............................KKK..."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 13) % 60;
    const u = Math.max(0, Math.min(1, (k - 9) / 13));
    const lift = Math.max(0, Math.min(1, (k - 42) / 14));
    const y = Math.round(-6 + 25 * u * u - 25 * lift);
    const fold = Math.min(1, Math.max(0, (k - 20) / 9), Math.max(0, (54 - k) / 10));
    const bounce = k >= 22 && k < 30 ? Math.round(2 * Math.sin((k - 22) * Math.PI / 4)) : 0;
    paint(parcel, 0, y + bounce);
    paint(basket, 0, bounce);
    for (const handle of [left, right]) {
      const dir = handle === left ? -1 : 1;
      handle.rows.forEach((row, j) => {
        const h = 28 - (handle.y + j);
        const y = 28 - Math.round(h * (1 - .8 * fold));
        const shift = Math.round(.88 * dir * h * fold);
        for (let i = 0; i < row.length; i++) dot(handle.x + i + shift, y + bounce, row[i]);
      });
    }
    paint(pin, 0, bounce);
    return canvas;
  };
})();
return basket_16bit;
}
]);
