window.pixelBatch("301-16bit",[
function(){
const falconer_16bit = (() => {
  // 風の鷹匠　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", V: "#154336",
    N: "#237942", U: "#4db349", s: "#f39964", t: "#ffdab3"
  };

  const keeper = { x: -2, y: -2, rows: [
    ".KK..................................",
    "KCCKK................................",
    "KCCCCKK.........KK...................",
    "KCWWCCCK.....KKKVVKK.................",
    "KCWWWCCCKKKKKVVVNNVVKK...............",
    ".KCWWWCCKVVVVNNNUUNNVVKK.............",
    ".KCCWWCCCVCNUUUUUUUUNVVVKK...........",
    ".KCCWWWCCNCUUUUUUUUUUUNVVVK..........",
    ".KCCCWWWCCCCUUUUUUUUUUUNVVVK.........",
    "..KCCCWWWCCCUUUUUUUNNNNNNNVVK........",
    "...KCCCWWCCCCUNNNNNNNNNJJJJJK........",
    "...KVVCWWWGGGNNNNJJJJJJJGGGGVKKK.....",
    "..KVVNUCWYYYGGJJGGGGGGGGJJJJVVVVKKK..",
    "..KVVNUUHYYYGGHGJJJJJJJJJVVVVVVVVVVK.",
    ".KVVNUNNHYYYGGHJJJJVVVVVVVVVVVVVVVK..",
    "..KVVVVVHHGGGHHVVVVVVVVVVVVVVVVVVVK..",
    "..KVVVVVVHHHHHVVVVVVVVVVVVVVVVVVVK...",
    "...KVVVVVVHHHJJJJtJJJJttttttttttK....",
    "..KHVVVVVVOJJJJJttttttttttttKKtttK...",
    "..KHOVVJOOJJJJJJttKKKttttttKWWKttK...",
    "..KHJJJJJJJJJJJttKKWWKtttttKWWKttK...",
    "..KHJJJJJJJJJJJttKKWWKtttttKKKKttK...",
    "..KHJJJJJJJtJJtttKKKKKtttttKHHKttK...",
    "...KHJJJJJJttJtttKHHHKttttttKKttsK...",
    "...KHJJJJJJtttttttKKKtttttttttttK....",
    "...KHHJJJJssttPPPPPttttttttttttsK....",
    "....KHJJJJssttPPPPPttttttttttttK.....",
    "....KHHJJJssstttttttttHHHHttttsK.....",
    ".....KHHJJJsssstttttttttttttssK......",
    "......KHHJJJsssstttttttttttssK.......",
    "......KKHHHJJsssssstttttssssVVKK.....",
    ".....KVVHTHHHHJsssssssssssNNVVVVK....",
    "...KKJJJHHTTHHHHHHsssssNNNNNNVVVVKK..",
    "..KOOOOOJJHHTTTHHHHHUNNNNNNNNNNVVVVK.",
    ".KOOOOOOOJHHHTTTTHUUUUUNNNNNNNNNNVVVK",
    "KOOOOOOOOOJHHHTTTTHUUUUNNNNNNNNNNNVVK",
    "KOOOOOOOOOJUHHHHTTTHUUNNNNNNNNNNVVVK.",
    "KOOOOOOOOOJHUHHHHTTTTHNNNNNNNNVVVVVK.",
    "KOOOOOOOOOJHUUUHHGGGTTHNNNNNNNVVVVK..",
    "KOOOOOOOOOJHHHHHYYYGGHHHHHHHHVVVVVK..",
    ".KOOOOOOOJHHHHHHYYYGGHHHHHHHHVKVVK...",
    ".KHOOOOOJJHHHHHHYYYGGHHHHHHHHVKKK....",
    ".KHHHJJJHHHHHHHHHGGGHHHHHHHHHVVK.....",
    "..KHHHHHHHUUUUUUHHHHHNHHHTTTTHVHK....",
    "...KKHHHUUUNNNVVVHHHNNNHHHHTTHVOHK...",
    "....KVVVVVVVVVVVVVVVVVVVHHHHHHVVHjK..",
    "....KVVVVVVVVVVVVVVVKKjGGGHHHHVVHjK..",
    ".....KKjVVVVVVVVVVKK.KjGGGGGGGGJHjK..",
    "......KjJJJJJVVVHjK..KjJJJJJJJJJHjK..",
    "......KjJJJJJJJJHjK..KjJJJJJJJJJHjK..",
    "......KjJJJJJJJJHjK..KjJJJJJJJJJHjK..",
    "......KjHJJJJJJHHjK..KjHJJJJJJJHHjK..",
    ".......KjHHHHHHHjK....KjHHHHHHHHjK...",
    "........KjjjjjjjK......KjjjjjjjjK....",
    ".........KKKKKKK........KKKKKKKK....."
  ] };

  const glove = { x: 21, y: 25, rows: [
    ".................KKKKKKKKKK...",
    "................KJJJJJJJJJJK..",
    "...............KJOOOOOOOOOJJK.",
    ".......KK..KKKKHOOOOOOOOOOOJHK",
    ".....KKGGKKTTTTHOOOOOOOOOOOJHK",
    ".KKKKHTGGTTTTTTHOOOOOOHHHHHHHK",
    "KHHJJJTGGGTTJJJHJOOOOOOOOOJJHK",
    "KHHJJJJJGGJJJJJJHJJJJJJJJJJHHK",
    "KHHJJJJJGGJJJJJJJHHHHHHHHHHHHK",
    "KHHJJJJJGGJJJJJJJJHHHHHHHHHHHK",
    "KHHJJJJJGGGHHHHHHHHHHHHHHKKKK.",
    "KHHHHHHHHGGHHHHHHHKKKKKKK.....",
    "KHHHHHHHHGGKKKKKKK............",
    ".KKKKKKKKKK..................."
  ] };

  const hawk = { x: 29, y: 5, rows: [
    "..............KKKKK.........",
    "............KKBBBBBKK.......",
    "...........KAAAAASSBBK......",
    "..........KAAAAAAASSBBK.....",
    ".........KSAAAAAAASSSBBK....",
    "........KSSAAAAAAAYSSSBK....",
    "........KSSSAAAAAYYKSSBDK...",
    "........KSSSSSSSYYKKKGBDK...",
    ".......KSDSSSSSSSYYKGGGGGKK.",
    "......KSSSDSSSSSSSYSGGGGGGGK",
    "......KSSSDDSSSSSSSBGGGGGGGK",
    ".....KSSSSSDDDBBBBBDGGGGGGK.",
    ".....KSSSSSSDDDDDDDDDDKKGGK.",
    ".....KSSSSSCCCCDDDCCCCK.KK..",
    "....KDSSSSSCCCCCCCCCCCK.....",
    "....KDSSSSSCCCCCBBCCCCK.....",
    "...KDDDSSSSSCCCCBBCCCK......",
    "...KDDDSSSSSCCCCCCCCCK......",
    "...KDDDDSSSSCCCCCCCCCK......",
    "..KDDDDDDSSSSCCCCCCCK.......",
    "..KDDDDDDDOOOSSCOOOK........",
    ".KDDDDDDDDOOOSSKOOOK........",
    ".KDDDDDDDKOOOKKKOOOK........",
    "KDDDDDKKK.KKK...KKK.........",
    "KDDKKK......................",
    ".KK........................."
  ] };

  const wing = { x: 28, y: 1, rows: [
    ".....K..........",
    "....KDK.........",
    ".K..KDDK........",
    "KDK.KDDDK.......",
    "KDDKKDDDDK......",
    ".KDDDDDBDDK.....",
    ".KDDDDDBBDDK....",
    ".KDBDDDBBBDDK...",
    "..KBBDDAABBDDK..",
    "..KDBBBAAABBDDK.",
    "..KDBBBBAAABDDK.",
    ".KDKDBBBBAABBDK.",
    "..KDDBBBBAAABDK.",
    "..KDDBBBBBAAADDK",
    "...KDDBBBBBAABDK",
    "...KDDDBBBBBBBDK",
    "....KDDBBBBBBDDK",
    "....KDDDBBBBDDK.",
    ".....KDDDBDDDDK.",
    ".....KDDDDDDDK..",
    "......KKDDDDDK..",
    "........KKDDK...",
    "..........KK...."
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
    const open = Math.max(0, Math.sin((t - 6) * Math.PI / 30));
    const y = Math.round(2 * open + 2 * (t > 28 && t < 39 ? Math.sin((t - 28) * Math.PI / 11) : 0));
    paint(keeper);
    paint(glove, 0, y);
    paint(hawk, 0, y);
    tilt(wing, 40, 18, -1.52 * (1 - open), 0, y);
    return canvas;
  };
})();
return falconer_16bit;
},
function(){
const clockcrab_16bit = (() => {
  // 歯車ガニ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    Q: "#0b5263", Z: "#10959a", X: "#3bd7bf"
  };

  const crab = { x: 1, y: 3, rows: [
    "......................KKKKK..........KKKKK.............",
    "...................KKKKKKKKKK.....KKKKKKKKKK...........",
    "..................KKKKKOOOKKKK...KKKKKOOOKKKK..........",
    "..................KKGGGGGGGOKKK..KKGGGGGGGOKKK.........",
    ".................KKKGGGGKKKOOKK.KKKGGGGKKKOOKK.........",
    ".................KKGGGGKKWWKOKKKKKGGGGKKWWKOKKK........",
    ".................KKGGGGKKWWKOHKKKKGGGGKKWWKOHKK........",
    ".................KKGGGGKKKKKOHKKKKGGGGKKKKKOHKK........",
    ".................KKHGGGKKKKKOHKKKKHGGGKKKKKOHKK........",
    ".................KKKGGGKHHHKHKKKKKKGGGKHHHKHKKK........",
    "...............KKKKKHHHOKKKHHZZKKKKHHHOKKKHHKK.........",
    ".............KKKKKZZXHHHHHHHXZZZZZZKHHHHHHHKKK.........",
    "............KKKKZXXXXXQHHHXXXXXXZZZZQQHHHKKKK..........",
    "...KKKKKK..KKKZXXXXXXXQQQQXXXXXXXXZQQQQQQKKK....KKKKKK.",
    "..KKKKKKKKKKKXXXXXXXXXQQQQQQQXXXXXXQQQQQKKK....KKKKKKKK",
    "..KKQQQQKKKKXXXXXXXXQQQQQQQQQQQQQXXQQQQQZKKK..KKKQQQQKK",
    "..KKQQQQQKKXXXXXXXXQQQQQQQQQQQQQQQQQQQQZZZKKKKKKQQQQQKK",
    "..KKQQQQQQXXXXXXXQQQQQQQQQQQQQQQQQQQQQQZZZZKKKKQQQQQQKK",
    "..KKQQQQQQQXXXXXQQQQQQQQQQQQQQQQQQQQQQQZZZZKKKQQQQQQQKK",
    "..KKKQQQQQQQQXXQQQQQQQQQQQQQQQQQQQQQQQXXZZZZQQQQQQQQKKK",
    "...KKKQQQQQQQQXQQQQQQQQQQQQQQQQQQQQQQQXXZZZQQQQQQQQKKK.",
    "....KKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXZZQQQQQQQQKKK..",
    ".....KKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXZQQQQQQQQKKK...",
    "......KKQXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQZQQQQQQKKKK....",
    "......KKQZXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQZQQQQQKKKK.....",
    ".....KKKQZXXQQQQQQQQQQQQQQQQQQQQQQQQQQQQZQQQQHHKKK.....",
    "...KKKKZZQZXXQQQQQQQQQQQQQQQQQQQQQQQQQQQZZZQZZHHKKK....",
    "..KKKKZZZQZZXQQQQQQQQQQQQQQQQQQQQQQQQQQQZZZQZZZHHKKK...",
    "..KKHHZZHHQZZXQQQQQQQQQQQQQQQQQQQQQQQQQZZZQHHZZZHHKKK..",
    "..KKHXHHHHQQZZQQQQQQQQQQQQQQQQQQQQQQQQQZZQQKHHZZZHHKK..",
    ".KKKHXHHHHKQQZZQQQQQQQQQQQQQQQQQQQQQQQZZQQKKKHHZZZHKK..",
    ".KKHXHHHHKKKQQZQQQQQQQQQQQQQQQQQQQQQQQZQQHHKKKHHZZHKK..",
    ".KKHXHHKKKKKKQQQQQQQQQQQQQQQQQQQQQQQQQQQOOHKKKKHHHHKKK.",
    ".KKHXHKKKKKKHHOQQQQQQQQQQQQQQQQQQQQQQQHHOOHHKKKKHHHHKK.",
    "KKKXHHKK.KKHHOOOQQQQQQQQQQQQQQQQQQQQQKKHOOOHHKKKHHHHKKK",
    "KKHXHHKKKKKHOOOHHKKQQQQQQQQQQQQQQQHKKKKHHOOOHKKKKHHHHKK",
    "KKHHHHKKKKHHOOHHKKKKGGGQQQQQQQKHGGGKKKKKHHOOOHKKKHHHHKK",
    "KKHHHKKKKKHOOOHKKKKKGGHHKKKKKKKHHGGHKKKKKHHOOHKKKKHHHKK",
    "KKHHHKK.KKHOOHHKKKKHGGHHKKKKKKKHHGGHKK.KKHHHHHKKKKHHHKK",
    "KKKKKKK.KKHHHHKKKKKHGGHHKK...KKHHGGHKK.KKKHHHHKKKKKKKKK",
    ".KKKKK.KKKHHHHKK.KKGGGHHKK...KKKHGGGKKK.KKHHHHKKKKKKKK.",
    ".......KKHHHHKKKKKKGGHHKKK....KKHHGGHKK.KKKHHHHKK......",
    ".......KKHHHHKK.KKHGGHHKK.....KKHHGGHKK..KKHHHHKK......",
    ".......KKHHHKKK.KKHGGHHKK.....KKHHGGHKK..KKKHHHKK......",
    ".......KKHHHKK..KKHHHHHKKK....KKKHHHHKK...KKHHHKK......",
    ".......KKKKKKK..KKHHHHHHKK....KKHHHHHKK...KKKKKKK......",
    "........KKKKK...KKHHHHHHKK....KKHHHHHKK....KKKKK.......",
    "................KKKKKKKKKK....KKKKKKKKK................",
    ".................KKKKKKKK......KKKKKKK................."
  ] };

  const gear = { x: 14, y: 15, rows: [
    "...........KKKKK...........",
    ".......K..KTTTTTK..K.......",
    "......KTK.KTTTTTK.KTK......",
    ".....KTTTKKOOOOOKKTTTK.....",
    "....KTTTOOOGGGGGOOOTTTK....",
    ".....KTOOGGGGGGGGGOOTK.....",
    ".....KOGGGGGGGGGGGGGOK.....",
    "..KKKOGGGGGGGGGGGGGGGOKKK..",
    ".KTTOOGGGGGGGGGGGGGGGOOTTK.",
    ".KTTOGGGGGOOGGGOOGGGGGOTTK.",
    "KTTTOGGGGOKYYYGGKOGGGGOTTTK",
    "KTTOGGGGGOYYYDYGGOGGGGGOTTK",
    ".KKOGGGGGHGYDDDGGHGGGGGOKK.",
    "..KOGGGGGHGDDDDDGHGGGGGOK..",
    ".KKOGGGGGHHGDDDGHHGGGGGOKK.",
    "KTTOGGGGGOHHGDGHHOGGGGGOTTK",
    "KTTTOGGGGOKHHHHHKOGGGGOTTTK",
    ".KTTOGGGGGOOHHHOOGGGGGOTTK.",
    ".KTTOOGGGGGGGGGGGGGGGOOTTK.",
    "..KKKOGGGGGGGGGGGGGGGOKKK..",
    ".....KOGGGGGGGGGGGGGOK.....",
    ".....KTOOGGGGGGGGGOOTK.....",
    "....KTTTOOOGGGGGOOOTTTK....",
    ".....KTTTKKOOOOOKKTTTK.....",
    "......KTK.KTTTTTK.KTK......",
    ".......K..KTTTTTK..K.......",
    "...........KKKKK..........."
  ] };

  const claw = { x: -1, y: -1, rows: [
    "......K..........",
    ".....KEK.........",
    "....KEEK.........",
    "...KEREK.........",
    "..KERREEK........",
    ".KEERREEK........",
    "KEERRREEK........",
    "KERRRREEK........",
    "KERPPRREK........",
    "KERPPRREK........",
    "KEEPPRREEKK......",
    "KEEPPRREEEEKK....",
    ".KEPPRREERREEK...",
    ".KEPPRREEPRREEK..",
    ".KEPPEEEEERRREEK.",
    "KREEEEEEEERRRREK.",
    "KREEEEEEEERRRREMK",
    "KREEEERRRRRRRREMK",
    "KMRRRRRRRRRRREEMK",
    ".KMRRRRRRRRREEMK.",
    ".KMMRRRRRRREEMMK.",
    "..KMMMEEEEEMMMK..",
    "...KMMMMMMMMMK...",
    "....KKKMMMKKK....",
    ".......KKK......."
  ] };

  const finger = { x: 5, y: 0, rows: [
    "........K...",
    ".......KMK..",
    "......KMMK..",
    ".....KMMRK..",
    "....KMMRRMK.",
    "....KMRPRMK.",
    "...KMMRPRMK.",
    "...KMRRPRRK.",
    "...KMRRPRRMK",
    "..KMMRRPRRMK",
    "..KMMRRRRRMK",
    "..KMRRRRRMK.",
    ".KMMRRRRRMK.",
    ".KMMRRRRMK..",
    ".KMRRRRMMK..",
    "KMMRRMMMK...",
    "KMMMMKKK....",
    ".KKKK......."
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
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    paint(crab);
    tilt(gear, 27, 28, phase);
    for (const dir of [1, -1]) {
      const pinch = Math.round(5 * Math.max(0, dir * Math.sin(phase * 2)));
      for (const part of [claw, finger]) {
        part.rows.forEach((row, j) => {
          const shift = part === finger ? Math.round(pinch * (16 - part.y - j) / 16) : 0;
          for (let i = 0; i < row.length; i++) {
            const x = part.x + i - shift;
            dot(dir === 1 ? x : 54 - x, part.y + j, row[i]);
          }
        });
      }
    }
    return canvas;
  };
})();
return clockcrab_16bit;
},
function(){
const capybara_16bit = (() => {
  // ゆず湯カピバラ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", V: "#154336", U: "#4db349",
    Q: "#0b5263", Z: "#10959a", X: "#3bd7bf", n: "#bcf4ff"
  };

  const bath = { x: 1, y: 35, rows: [
    "...................XXXXXXXXXXXXX...................",
    "............XXXXXXXXXXXXXXXXXXXXXXXXXXX............",
    "........QXXXXXXXXX.nnnnnnnnnnnnn.XXXXXXXXXQ........",
    ".....QXXXXXX.nnnnnn.............nnnnnn.XXXXXXQ.....",
    "...QXXXX..nn...........................nn..XXXXQ...",
    "..QXXX..n.................................n..XXXQ..",
    ".QXXX..n...................................n..XXXQ.",
    "QQXX..n.....................................n..XXQQ",
    "QQXXX..n...................................n..XXXQQ",
    "QQ.XXX..n.................................n..XXX.QQ",
    ".QQ.XXXX..nn...........................nn..XXXX.QQ.",
    "..QQQ.XXXXXX.nnnnnn.............nnnnnn.XXXXXX.QQQ..",
    "...QQQQ..XXXXXXXXX.nnnnnnnnnnnnn.XXXXXXXXX..QQQQ...",
    ".....QQQQQQ.XXXXXXXXXXXXXXXXXXXXXXXXXXX.QQQQQQ.....",
    "........QQQQQQQQQQ.XXXXXXXXXXXXX.QQQQQQQQQQ........",
    "............QQQQQQQQQQQQQQQQQQQQQQQQQQQ............",
    "...................QQQQQQQQQQQQQ..................."
  ] };

  const capy = { x: 1, y: 11, rows: [
    ".............KKK....................................",
    "..........KKKJJJKK......KKKKKKK......KKK............",
    ".........KTTTTTTTJK.KKKKJJJJJJJKKKK.KTTTK...........",
    ".........KTTTHHHTJJKOOOOOOOOOOOJJJJKTTTTTK..........",
    "........KTTTHHHHHTJOOOOOOOOOOOOOOJJTTTHTTTK.........",
    "........KTTHHHHHHHJHOOOOOOOJJJJJOOHTTHHHTTHK........",
    "........KTTHHHHHHHJJOOOOOOOJJJJJJJHTHHHHHTHK........",
    "........KHTHHHHJJJJOTTTTTTTTTTTTTTOJTHHHTHHK........",
    ".........KTTHHHJJJJOTTTTTTTTTTTTTTTOJJHTHHK.........",
    ".........KHHHHJJJJOTTTTTTTTTTTTTTTTTOJJJHJK.........",
    "..........KHHHJJJOOTTTTTTTTTTTTTTTTTTOJJJJJK........",
    "..........KOOJJJOOTTTTTTTTTTTTTTTTTTTTOOJJJK........",
    "..........KOOJJJOOTTTTTTTTTTTTTTTTTTTTTOOJJJK.......",
    "..........KOOJJOOTTTTTTTTTTTTTTTTTTTTTTKKKJJK.......",
    ".........KKOJJOOOTTTTTKKKKTTTTTTTTTTTKKKKKOJK.......",
    ".......KKOHOJJJOTTTTTTKKKKKKKKTTTTTOOKKKOOJOJKK.....",
    "......KOOOHJJJJOOTTTTTTTTKKKKKTTOOOOOOOOOOOOOJJKK...",
    ".....KOOTTHJJJJJOOTTTTTTTTTTTTTOOOOOOOOOHHHOOOJJJKK.",
    "....KOOTTTHJJJJJOOOTTPPPTTTTTTOOOOOOOOHHHKKKHOOJJJJK",
    "...KOOTTTTHJOJJJJOOPPPPPPPTTTOOOOOOOOHHHKKKKKHOOJJJK",
    "..KOOOTTTTTTTOJJJOOOOPPPTTTTTOOOOOOOOHHHHKKKHHOOJJJK",
    ".KOOOOTTTTTTTJOJJJOOOOOOOOOOOOOOOOOOOHHHHHHHHHOOJJJK",
    ".KOOOOOTTTTTJJJOJJOOOOOOOOOOHOOOOOOOOOHHHHHHHOOOJJHK",
    ".KOOOOTTTTTTHJJJOJJOOOOOOOOOHOOOOOOOOOOOHHHOOOOOJJHK",
    "KHOOOTTTTOTTHHJJJJJJOOOOOOOOHJOOOOOOOOOOOOOOHHOJJJHK",
    "KHOOOTTOOOOOOHJJJJJJJJOOOOOOOHJOOOOOHHOOOOHHOOJJJHK.",
    "KHJOOOOOOOOOOOHHJJJJJJJOOOOOOHHJOOOOOOHHHHOOOJJJHHK.",
    ".KJJOOOOOOOOOOOHHJJJJJJJOOOOOOHHJJJOOOOOOOJJJJJHHJK.",
    ".KHJJOOOOOOOOOOOHHJJJJJJJJOOOOOHHJJJJJJJJJJJJJHHJJK.",
    ".KHHJJOOOOOOOOOOOHHHJJJJJJJJJJJJHHHHJJJJJJJHHHHJKK..",
    "..KHHJJOOOOOOOOOOOOHHHHHJJJJJJJJJJHHHHHHHHHHHJKK....",
    "...KHHJJJOOOOOOOOOOOOHHHHHHHHHHJJJJJJHHHHHJKKK......",
    "....KHHJJJJJJOOOOOOOOOOOJHHHHHJJJJHHKJJJJKK.........",
    ".....KHHHJJJJJJJJJJJJJJJJJJJJJJJHHHK.KKKK...........",
    "......KHHHHHJJJJJJJJJJJJJJJJJHHHHHK.................",
    ".......KKHHHHHHHJJJJJJJJJHHHHHHHKK..................",
    ".........KKKHHHHHHHHHHHHHHHHHKKK....................",
    "............KKKKKHHHHHHHKKKKK.......................",
    ".................KKKKKKK............................"
  ] };

  const yuzu = { x: 18, y: -1, rows: [
    "............KKKKKKKK.",
    "...........KVVVVVVVVK",
    "..........KVVVVUUUVK.",
    ".......KKKKVUUUUUUVK.",
    ".....KKOOOUUUUUUVVK..",
    "....KGGGGVUUUVVVVK...",
    "...KGYYYYYGGGOOKK....",
    "..KGYYYYYYYGGGOOK....",
    ".KGYYYYYYYYYGGGOOK...",
    ".KGGYYYYYYYGGGGOOK...",
    "KGGGGYYYYYGGGGGGOJK..",
    "KJGGGGGGGGGGGGGOOJK..",
    "KJGGGGGGGGGGGGGOOJK..",
    ".KJGGGGGGGGGGGOOJK...",
    ".KJJGGGGGGGGGOOJJK...",
    "..KJJGGGGGGGOOJJK....",
    "...KJJJOOOOOJJJK.....",
    "....KJJJJJJJJJK......",
    ".....KKJJJJJKK.......",
    ".......KKKKK........."
  ] };

  const wave = { x: 3, y: 43, rows: [
    "ZZ...........................................ZZZ",
    "ZZZZ......................................ZZZZZZ",
    ".ZZZZZ......................WWWWWWWWW..ZZZZZZZ..",
    "...ZZZZZ............................ZZZZZZZ.....",
    ".....ZZZZXXXnnnnnnnnnnnnXXXXXXXXXZZZZZZZ........",
    ".......ZZXXXXXXXXXXXXXXXXXXXXXXZZZZZZ...........",
    ".........ZZ....................ZZZ.............."
  ] };

  const steam = { x: 1, y: 0, rows: [
    "..CC.",
    "..CC.",
    ".CCC.",
    ".CC..",
    "WWC..",
    "WWW..",
    ".WWW.",
    "..WW.",
    "..WCC",
    "...CC",
    "..CCC",
    "..CC.",
    ".CCC.",
    ".CC..",
    ".CC.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 9, 1, 1);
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
    const t = frame % 56;
    const phase = t * Math.PI / 28;
    const y = Math.round(Math.sin(phase));
    paint(bath);
    paint(capy, 0, y);
    tilt(yuzu, 27, 16, 0.22 * Math.sin(phase * 2), 0, y);
    paint(wave);
    for (let i = 0; i < 2; i++) {
      const age = (t + 14 * i) % 28;
      if (age < 22) bend(steam, (j) => 4 + i * 39 + Math.sin(j / 3 + age / 4), 12 - Math.floor(age * 0.65));
    }
    return canvas;
  };
})();
return capybara_16bit;
},
function(){
const kukri_16bit = (() => {
  // 月牙の曲刀　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    V: "#154336", U: "#4db349", L: "#adec55", f: "#49266a",
    g: "#7241b1", i: "#cbb7ff"
  };

  const blade = { x: -2, y: -2, rows: [
    "...................................................KKK..",
    "..................................................KKKKK.",
    ".................................................KKKBKK.",
    ".................................................KKBBKK.",
    "................................................KKKBBKK.",
    "................................................KKBBBKKK",
    "...............................................KKKBSBWKK",
    "..............................................KKKBSSBWKK",
    ".............................................KKKBSSSWWKK",
    "............................................KKKBSSSSWWKK",
    "...........................................KKKBSSSCWWBKK",
    "..........................................KKKBBSSCCWWBKK",
    ".........................................KKKBBSCCCSWWBKK",
    "........................................KKKBBSCCCCWWWBKK",
    ".......................................KKKBBSCCCCSWWWBKK",
    ".....................................KKKKBBSCCCCCWWWWBKK",
    "....................................KKKKBBSCCCCCSWWWWKKK",
    "..................................KKKKBBSCCCCCCCWWWWBKK.",
    ".................................KKKKBBSCCCCCCCSWWWWBKK.",
    "...............................KKKKBBSSCCCCCCCCWWWWWBKK.",
    ".............................KKKKKBBSCCCCCCCCCWWWWWWKKK.",
    "............................KKKKBBSCCCCCCCCACWWWWWWBKK..",
    "..........................KKKKBBSSCCCCCCCAASWWWWWWSBKK..",
    ".........................KKKKBBSCCCCCCCAASSWWWWWWSBKKK..",
    "........................KKKBBSCCCCCCCCASSWWWWWWWWSKKK...",
    ".......................KKKBBCCCCCCCCAASSWWWWWWWWSKKK....",
    ".........KKKK..........KKBBCCCCCCCAASSSWWWWWWWWBBKK.....",
    "........KKKKKKKKK.....KKKBCCCCCCCAASSWWWWWWWWWBBKKK.....",
    "........KKHHKKKKKKKKKKKKBBCCCCCCAAASWWWWWWWWWBBKKK......",
    "........KKHGGHHHKKKKKKKBBCCCCCCAAAWWWWWWWWWBBBKKK.......",
    "........KKKGGGGHHHKOOOOOCCCCCCAAAWWWWWWWWBBBBKKK........",
    ".........KKHGGGGGGYYYGGGOCCCCAAAWWWWWWWSBBBKKKK.........",
    ".........KKHGGGGGYYYUUUGGOCCAAAWWWWWWSBBBKKKKK..........",
    ".........KKHGGGGYYYLLLUUGOOAAAWWWWWSSBBKKKKK............",
    ".........KKKHGGGGYLLLLLUUGOAASWWWSSBBKKKKK..............",
    "..........KKHGHGGVULLLUUUVOHSWWSSSBKKKKK................",
    "..........KKHHHGGVUUUUUUUVOHWWSSKKKKKK..................",
    "..........KKKKfHGVVUUUUUVVOHWSKKKKKK....................",
    "..........KKKfggGGVVUUUVVOHSSKKKK.......................",
    ".........KKKfgggHGGVVVVVOHHHKKK.........................",
    "........KKKfggGGiHHOVVVOHHGHHKKK........................",
    ".......KKKfgggGGGgHHHHHHHHGGHHKKK.......................",
    "......KKKffggiiGGGgfHHHKHHHGGHHKKK......................",
    ".....KKKffggiiigGGGfffKKKHHHHGHHKKK.....................",
    "....KKKffOOiiigggGGGKKKKKHHHHHHHHKKK....................",
    "...KKKffgOOOigggffGGGKKKKKHHHHHHHHKK....................",
    "..KKKGGGgiOOOgffffKGGKK.KKKHHHHKKKKK....................",
    ".KKKYYYGGiiOOOfffKKKKKK..KKKKKKKKKK.....................",
    "KKKYYYYYGGggOOOfKKKKKK....KKKKKK........................",
    "KKHGYYYGGGHffOOOKK......................................",
    "KKHGGGGGGGHfffOOKK......................................",
    "KKHHGGGGGHHffKKKKK......................................",
    "KKKHHGGGHHfKKKKKK.......................................",
    ".KKKHHHHHfKKKK..........................................",
    "..KKKHHHfKKK............................................",
    "...KKKKfKKK.............................................",
    "....KKKKKK..............................................",
    "......KKK..............................................."
  ] };

  const cord = { x: 23, y: 38, rows: [
    ".KK.......................",
    "KMMKK.....................",
    "KMMMMKK...................",
    ".KMMMMMKK..KKK............",
    "..KKMMMMMKKGGGK...........",
    "....KKMMMMMYYYK...........",
    "......KKMMHYYYHKKK........",
    "........KKMYMMMMMMK.......",
    "..........KKMRRMMMMK......",
    "............KRRRMMMMKK....",
    "............KMRRRMMMMMK...",
    "............KMMRRRRMMMMK..",
    ".............KMMRRRRMMMMK.",
    ".............KMMMMRRRMMMMK",
    "..............KKMMMRRMKKK.",
    "................KKMMMMMK..",
    "..................KKKMMK..",
    ".....................KK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 10, 1, 1);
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
    paint(blade);
    tilt(cord, 25, 39, 0.19 * Math.sin(t * Math.PI / 12));
    const path = [[24,34],[26,32],[29,31],[32,29],[35,28],[38,26],[41,24],[44,21],[46,18],[48,15],[49,12],[50,8],[50,5]];
    const k = t - 6;
    if (path[k]) shine(path[k][0], path[k][1], k > 8 ? 3 : 2);
    if (k > 20 && k < 28) shine(17, 32, 4 - Math.abs(k - 24));
    return canvas;
  };
})();
return kukri_16bit;
},
function(){
const dumplings_16bit = (() => {
  // 花見だんご　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", T: "#ea9647",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", m: "#981859",
    r: "#de4180", p: "#ff90b5", u: "#ffcedc"
  };

  const stick = { x: 0, y: 2, rows: [
    "...............................................KKKK.",
    "..............................................KTTHHK",
    ".............................................KTITHHK",
    "............................................KTITHHHK",
    "...........................................KTITHHHHK",
    "..........................................KTITHHHHK.",
    ".........................................KTITHHHHK..",
    "........................................KTITHHHHK...",
    ".......................................KTITHHHHK....",
    "......................................KTITHHHHK.....",
    ".....................................KTITHHHHK......",
    "....................................KTITHHHHK.......",
    "...................................KTITHHHHK........",
    "..................................KTITHHHHK.........",
    ".................................KTITHHHHK..........",
    "................................KTITHHHHK...........",
    "...............................KTITHHHHK............",
    "..............................KTITHHHHK.............",
    ".............................KTITHHHHK..............",
    "............................KTITHHHHK...............",
    "...........................KTITHHHHK................",
    "..........................KTITHHHHK.................",
    ".........................KTITHHHHK..................",
    "........................KTITHHHHK...................",
    ".......................KTITHHHHK....................",
    "......................KTITHHHHK.....................",
    ".....................KTITHHHHK......................",
    "....................KTITHHHHK.......................",
    "...................KTITHHHHK........................",
    "..................KTITHHHHK.........................",
    ".................KTITHHHHK..........................",
    "................KTITHHHHK...........................",
    "...............KTITHHHHK............................",
    "..............KTITHHHHK.............................",
    ".............KTITHHHHK..............................",
    "............KTITHHHHK...............................",
    "...........KTITHHHHK................................",
    "..........KTITHHHHK.................................",
    ".........KTITHHHHK..................................",
    "........KTITHHHHK...................................",
    ".......KTITHHHHK....................................",
    "......KTITHHHHK.....................................",
    ".....KTITHHHHK......................................",
    "....KTITHHHHK.......................................",
    "...KTITHHHHK........................................",
    "..KTITHHHHK.........................................",
    ".KTITHHHHK..........................................",
    "KTITHHHHK...........................................",
    "KTTHHHHK............................................",
    "KHHHHHK.............................................",
    "KHHHHK..............................................",
    ".KKKK..............................................."
  ] };

  const green = { x: 6, y: 22, rows: [
    "..........KKKKK..........",
    ".......KKKNNNNNKKK.......",
    "......KNLLLLLUUNNNK......",
    "....KKLLLLLLLLLUUNNK.....",
    "...KULYYYLLLLLLLUUUNK....",
    "...KYYFFFFYLLLLLLUUNNK...",
    "..KYYYFFFFYYLLLLLLUUNNK..",
    ".KUYYYYYYYYYLLLLLLUUUNVK.",
    ".KLYYYYYYYYYLLLLLLLUUNNK.",
    ".KLLYYYYYYYLLLLLLLLUUNNK.",
    "KVLLLLYYYLLLLLLLLLLUUNNVK",
    "KVULLLLLLLLLLLLLLLUUUNNVK",
    "KVULLLLLLLLLLLLLLLUUUNNVK",
    "KVUULLLLLLLLLLLLLUUUUNNVK",
    "KVNUULLLLLLLLLLLUUUUUNNVK",
    ".KVNUULLLLLLLLLUUUUUUNVK.",
    ".KVNUUUULLLLLUUUUUUUNNVK.",
    ".KVVNNUUUUUUUUUUUUUNNVVK.",
    "..KVVNNNUUUUUUUUUUNNVVK..",
    "...KVVNNNNNNNNNUUNNVVK...",
    "....KVVNNNNNNNNNNNVVK....",
    ".....KVVVVNNNNNVVVVK.....",
    "......KVVVVVVVVVVVK......",
    ".......KKKVVVVVKKK.......",
    "..........KKKKK.........."
  ] };

  const white = { x: 18, y: 10, rows: [
    "..........KKKKK..........",
    ".......KKKSSSSSKKK.......",
    "......KSWWWWWAASSSK......",
    "....KKWWWWWWWWWAASSK.....",
    "...KWWWWWWWWWWWWWAASK....",
    "..KWWWWWWCCWWWWWWWASSK...",
    ".KWWWWWWCCCWWWWWWWWASSK..",
    ".KWWWWWCCCWWWWWWWWWAASBK.",
    ".KWWWWCCCWWWWFFFWWWAASSK.",
    "KWWWWWCCWWWWFFFFFWWWASSK.",
    "KWWWWWWWWWWFFFFFFFWWASSBK",
    "KWWWWWWWWWFFFFFFFFFWASSBK",
    "KBWWWWWWWWFFFFFFFFFAASSBK",
    "KBWWWWWWWWFFFFFFFFFAASSBK",
    "KBWWWWWWWWWFFFFFFFWASSSBK",
    ".KBWWWWWWWWWFFFFFWASSSBK.",
    ".KBSWWWWWWWWWFFFWAASSSBK.",
    ".KBBSSWWWWWWWWWAASSSSBBK.",
    "..KBBSSSWWWWWAASSSSSBBK..",
    "...KBBSSSSSSSSSSSSSBBK...",
    "....KBBSSSSSSSSSSSBBK....",
    ".....KBBBBSSSSSBBBBK.....",
    "......KBBBBBBBBBBBK......",
    ".......KKKBBBBBKKK.......",
    "..........KKKKK.........."
  ] };

  const pink = { x: 30, y: -2, rows: [
    "..........KKKKK..........",
    ".......KKKrrrrrKKK.......",
    "......KrppppppprrrK......",
    "....KKpuuuuuppppprrK.....",
    "...KpuuuuuuuuuppppprK....",
    "...KuuuuuuuuuuupppprrK...",
    "..KpuuuuWFFFFuuppppprrK..",
    ".KpuuuuWWFFFFuuuppppprmK.",
    ".KpuuuWWWuuuuuuuppppprrK.",
    ".KuuuWWWuuuuuuuuupppprrK.",
    "KmuuuWWuuuuuuuuuupppprrmK",
    "KmuuuuuuuuuuuuuuupppprrmK",
    "KmpuuuuuuuuuuuuuppppprrmK",
    "KmpuuuuuuuuuuuuupppppprmK",
    "KmrpuuuuuuuuuuuppppppprmK",
    ".KmrpuuuuuuuuuppppppprmK.",
    ".KmrppppuuuppppppppprrmK.",
    ".KmmrrpppppppppppppprmmK.",
    "..KmmrrrppppppprppprmmK..",
    "...KmmrrrrrrrrrppprmmK...",
    "....KmmrrrrrrrrpprmmK....",
    ".....KmmmmrrrrrmmmmK.....",
    "......KmmmmmmmmmmmK......",
    ".......KKKmmmmmKKK.......",
    "..........KKKKK.........."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    paint(stick);
    for (const [i, candy] of [green, white, pink].entries()) {
      const age = t - i * 6;
      const hop = Math.round(Math.max(0, age * (10 - age) / 6));
      const squash = [1, 2, 1][age - 10] || 0;
      const height = candy.rows.length - squash;
      for (let j = 0; j < height; j++) {
        const row = candy.rows[Math.floor(j * candy.rows.length / height)];
        for (let x = 0; x < row.length; x++) dot(candy.x + x, candy.y + j - hop + squash, row[x]);
      }
    }
    if (t >= 22 && t <= 30) shine(38, 6, 4 - Math.abs(26 - t));
    return canvas;
  };
})();
return dumplings_16bit;
},
function(){
const pagoda_16bit = (() => {
  // 朱の三重塔　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    M: "#7e1933", R: "#f43c49", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    a: "#202e63", b: "#2a56ae", c: "#258ee8"
  };

  const tower = { x: 1, y: -2, rows: [
    "........................K........................",
    ".......................KGK.......................",
    "......................KGGGK......................",
    ".....................KGGGGGK.....................",
    "......................KGGGK......................",
    "......................KHGHK......................",
    ".....................KKHGHKK.....................",
    "....................KOOOOOOOK....................",
    "..................KKaaaaaaaaaKK..................",
    ".................KaabbbbbbbbbaaK.................",
    "................KabbSSbbbbbbbbbaK................",
    "..............KKabScSSbbbbbbbbbbaKK..............",
    ".....KK......KabSScSSbbbbbbbbbbbbbaK......KK.....",
    "....KaaKK..KKaSSScSbbbbbbbbbbbbbbbbaKK..KKaaK....",
    ".....KabbKKabSSScbbbbbbbbbbbbbbbbbbbbaKKbbaK.....",
    ".....KaabbbbbSScbbbbbbbbbbbbbbbbbbbbbbbbbaaK.....",
    "......KaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaK......",
    "......KaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaK......",
    ".......KaTYYYYYYYYYYYTTTTTTTTTTTTTTTTTTTaK.......",
    "........KKKKaaaaaaaaaaaaaaaaaaaaaaaaaKKKK........",
    "...........KMMRRDDJJJDDJJJDDJJJDDRRMMK...........",
    "...........KMMRRDDJJJDDJJJDDJJJDDRRMMK...........",
    "...........KMMRRDDJJJDDJJJDDJJJDDRRMMK...........",
    "...........KMMRRDDJJJDDJJJDDJJJDDRRMMK...........",
    "...KK......KMMRRDDJJJDDJJJDDJJJDDRRMMK......KK...",
    "..KaaKK..KKaMMGGGGGGGGGGGGGGGGGGGGGMMaKK..KKaaK..",
    "...KabbKKabSMMRRRRRRRRRRRRRRRRRRRRRMMbbaKKbbaK...",
    "...KaabbbbbSMMMMMMMMMMMMMMMMMMMMMMMMMbbbbbbaaK...",
    "....KaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaK....",
    "....KaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaK....",
    ".....KaTYYYYYYYYYYYTTTTTTTTTTTTTTTTTTTTTTTaK.....",
    "......KKKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKKK......",
    ".........KMMRRRDDJJJDDJJJDDJJJDDDDRRRMMK.........",
    ".........KMMRRRDDJJJDDJJJDDJJJDDDDRRRMMK.........",
    ".........KMMRRRDDJJJDDJJJDDJJJDDDDRRRMMK.........",
    ".........KMMRRRDDJJJDDJJJDDJJJDDDDRRRMMK.........",
    ".KK......KMMRRRDDJJJDDJJJDDJJJDDDDRRRMMK......KK.",
    "KaaKK...KKMMGGGGGGGGGGGGGGGGGGGGGGGGGMMKK...KKaaK",
    ".KabbKKKaSMMRRRRRRRRRRRRRRRRRRRRRRRRRMMbaKKKbbaK.",
    ".KaabbbbbSMMMMMMMMMMMMMMMMMMMMMMMMMMMMMbbbbbbaaK.",
    "..KaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaK..",
    "..KaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaK..",
    "...KaTYYYYYYYYYYYTTTTTTTTTTTTTTTTTTTTTTTTTTTaK...",
    "....KKKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKKK....",
    ".......KMMRRRRDDJJJDDJJJDDJJJDDJJJDRRRRMMK.......",
    ".......KMMRRRRDDJJJDDJJJDDJJJDDJJJDRRRRMMK.......",
    ".......KMMRRRRDDJJJDDJJJDDJJJDDJJJDRRRRMMK.......",
    ".......KMMRRRRDDJJJDDJJJDDJJJDDJJJDRRRRMMK.......",
    ".......KMMRRRRDDJJJDDJJJDDJJJDDJJJDRRRRMMK.......",
    "...KKKKHMMGGGGGGGGGGGGGGGGGGGGGGGGGGGGGMMHKKKK...",
    "..KDBBBHMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMHBBBDK..",
    ".KDBSSSHMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMHSSBBDK.",
    ".KDSSSSSHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHSSSSBDK.",
    ".KDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDK.",
    ".KDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDK.",
    "..KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const bell = { x: -3, y: -1, rows: [
    "...K...",
    "..KHK..",
    "..KHK..",
    ".KGGGK.",
    ".KYYYK.",
    "KHYYYHK",
    ".KYYYK.",
    "..KHK..",
    "...K..."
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
    const t = frame % 64;
    paint(tower);
    for (let i = 0; i < 3; i++) {
      const y = 40 - 12 * i;
      if (t >= 5 + 10 * i && t < 57) {
        for (let x = 17 + i; x <= 33 - i; x += 5) {
          for (let j = 2; j <= 6; j++) span(x, y + j, 3, j < 5 ? "Y" : "G");
        }
      }
      const angle = 0.36 * Math.sin(t * Math.PI / 16 - i);
      tilt(bell, 0, 0, angle, 6 + 2 * i, y);
      tilt(bell, 0, 0, angle, 44 - 2 * i, y);
    }
    return canvas;
  };
})();
return pagoda_16bit;
},
function(){
const ladybug_16bit = (() => {
  // 朝露のテントウムシ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    Q: "#0b5263", Z: "#10959a", n: "#bcf4ff", w: "#dec0a1"
  };

  const leaf = { x: -1, y: 30, rows: [
    "......................................................K.",
    "....................................................KKVK",
    "...................................................KVVVK",
    ".................................................KKVVVVK",
    "..........................KKKKKK................KVVVNVK.",
    "......................KKKKVVVVVVKKKKKKKKK.....KKVVNNNVK.",
    "..................KKKKVVVVVVVVNNNNNVVVVVVKKKKKVVVNNNVVK.",
    "..............KKKKVVVVVVNNNNUUUUUUUNNNNVVVVVVVVVNNNNVVK.",
    "............KKVVVVNNUUUUUUUUUUUUUUUUUUUUUNNVVVNNNNNVVVK.",
    "...........KVVVNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNUUUNNVVK..",
    ".........KKnnnNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNVVVK..",
    "........KVWWWnnUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNVVVK..",
    ".......KVQWWWnnQUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNVVVK...",
    "......KVVQWWWnnQUUUUUUUUUUUUULLLLUUUUUUUNNNNNNNNNVVK....",
    ".....KVVVQQnnnQQUUUUUULLLLLLLLLLLUUUNNNNNNNNNNNNVKK.....",
    "...KKVVNUUQQQQQLLLLLLLLLLLLLLLNNNNNNNNNNNNNNNNVVK.......",
    "..KVVVNULLLQQQLLLLLLLLLNNNNNNNNNNNNNNNNNNNNVVVVK........",
    ".KVVLLLLLLLLLLLLNNNNNNNNNNNNNNNNNNNNNNNNNVVVVKK.........",
    "KVVVLLLLLNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVVK...........",
    ".KKKKKVVVVVVVVNNNNNNNNNNNNNNNNNNNNNVVVVVVVKK............",
    "......KKKKKKKVVVVVVVVVVVVVVVVVVVVVVVVVKKKK..............",
    ".............KKKKKKVVVVVVVVVVVVVVVKKKK..................",
    "...................KKKKKKVVVVVKKKK......................",
    ".........................KKKKK.........................."
  ] };

  const body = { x: 10, y: 7, rows: [
    "..................................K..........",
    ".................................KKK.........",
    "................................KKKKK....K...",
    "...............................KKKKKKK..KKK..",
    "................................KKKKK..KKKKK.",
    "................................KKKK..KKKKKKK",
    "................................KKKK...KKKKK.",
    "............................KKKKKKKK..KKKKK..",
    "..........................KKBBBBKKKK.KKKKK...",
    ".........................KBBBBBBKKBDKKKKK....",
    "........................KBBBBBBBKKBBDKKKK....",
    ".......................KBBBBBBBKKKWWWKKK.....",
    "..........KKKKKKKKKKKKKBBBBBBBBKKWWWWWDK.....",
    ".......KKKBBBBBBBBBBBDKBBBBBBBBKWWWWWWWDK....",
    ".....KKBBBBBBBBBBBBBBBBBBBBBBBBBWWWWKWWDK....",
    "...KKBBBBBBBBBBBBBBBBBKBBBBBBBBWWWWwwKWWKK...",
    "..KBBBBBBBBBBBBBBBBBBBKBBBBBBBBWWWKKKKKWKK...",
    ".KBBBBBBBBBBBBBBBBBBBBKBBBBBBBBWWWKKKKKWKK...",
    ".KBBBBBBBBBBBBBBBBBBBBKBBBBBBBBBWWKKKKKDKK...",
    ".KBBBBBBBBBBBBBBBBBBBBKDBBBBBBBBWWWKKKWDKK...",
    "KKBBBBBBBBBBBBBBBBBBBBBKDBBBBPPPBWWWKWDKK....",
    "KKBBBBBBBBBBBBBBBBBBBBBKKDBBPPPPPBWWWDKKK....",
    "KKDBBBBBBBBBBBBBBBBBBBBBKDDDBPPPBDDDDDKK.....",
    ".KKDDBBBBBBBBBBBBBBBBBBBKKKDDDDDDDDDKKKK.....",
    ".KKKDDDBBBBBBBBBBBBBBBBBDKKKKDDDDDKKKKK......",
    "..KKKKDDDDBBBBBBBBBBBDDDDDDKKKKKKKKKKK.......",
    "...KKKKKDDDDDDDDDDDDDDDDDDDKKKKKKKKK.........",
    ".....KKKKKKKKDDDDDDDDDKKKKKKKDDKKK...........",
    ".....KDDDKKKKKKKKKKKKKKKKKKKDDDDK............",
    "....KDDDKKKKKKKKKKKKKKKKKK..KKDDDK...........",
    "....KDDK......KKKKKKK.........KDDDK..........",
    "...KDDDK.......KKKKK...........KDDK..........",
    "...KDDK........KKKK.............KK...........",
    "....KK.........KKKK..........................",
    "................KK..........................."
  ] };

  const caseWing = { x: 8, y: 9, rows: [
    "...............KKKKK...............",
    ".............KKMMMMMKKKKK..........",
    "..........KKKMMMMEEEMMKMMKK........",
    "........KKMMMMEEEERRRKKKDMMK.......",
    "......KKMMMMRRKRRRRRKKKKKEEMK......",
    ".....KMMMEWWPKKKRRRRDKKKRRREEKK....",
    "....KMMEWWWWKKKKKPDDRRKRRRRRREMK...",
    "....KMEWWWWPPKKKDDPRRRRRRRRRREMMK..",
    "...KMMEWWPPPPPKDPPKPRRRRRKKKRREMK..",
    "..KMMEKKKPPPDDPPPKKKRRRRKKKKKREMMK.",
    "..KMMKKKKKDDPPPPKKKKKRRKKKKKKKEEMK.",
    ".KMMERKKKDRPPPPPRKKKRRRKKKKKKKEEMK.",
    ".KMMERDKRRRRRRRRRRKRRRRKKKKKKKREEK.",
    ".KMMDDRRRRRRRRRRRRKKKRRRKKKKKRREEMK",
    ".KMDRRRRKKKRRRRRRKKKKKRRRKKKRREEMMK",
    ".KMERRRKKKKKRRRRKKKKKKKRRRRREEEMMMK",
    "KMMERRKKKKKKKRRRKKKKKKKRRREEEEMMMK.",
    "KMMRRRKKKKKKKRRRKKKKKKKREEEEEMMMK..",
    "KMERRRKKKKKKKRRRRKKKKKEEEEEEMMMK...",
    "KMERRRRKKKKKEEEEEEKKKEEEEEEMMMK....",
    "KMEEEEEEKKKEEEEEEEEEEEEEMMMMMK.....",
    ".KMMEEEEEEEEEEEEEEEMMMMMMMMMK......",
    "..KMMMMMEEEEEMMMMMMMMMMMKKKK.......",
    "...KKMMMMMMMMMMMMMKKKKKK...........",
    ".....KKKKKKKKKKKKK................."
  ] };

  const silk = { x: 2, y: 8, rows: [
    ".....KK...............................",
    "...KKZZKKKK...........................",
    ".KKZZZZZZZZKKKK.......................",
    "KZZnnnnnnnnZZZZKK.....................",
    "KZZnnnnnnnnnnZZZZKK...................",
    "KZZnnnWWnnnnnnnZZZZK..................",
    ".KZnnnnnWWnnnnnnZZZZK.................",
    ".KZnnnnnnnWWnnnnnnZZZKK...............",
    ".KZZnnnnnnnnWWnnnnnnZZZK..............",
    "..KZZZnnnnnnnnWWnnnnnZZZKK............",
    "...KZZZnnnnnnnnnWWWnnnnZZZK...........",
    "....KZZZZnnnnnnnnnnWWnnnZZZKK.........",
    ".....KKZZZZnnnnnnnnnnWWnnnZZZK........",
    ".......KZZZZZZnnnnnnnnnWWnnnZZK.......",
    "........KKKZZZZZZZnnnnnnnWWnnZZKK.....",
    "...........KKKKKKZZZZZnnnnnnnnnZZK....",
    ".................KKKKKZZZZZnnnnnnZKK..",
    "......................KKKKKKZZZnnnZZK.",
    "............................KKKKKKZZZK",
    "..................................KKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 15, 1, 1);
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
    const spread = Math.min(1, Math.max(0, Math.min(t - 7, 40 - t) / 8));
    const y = -Math.round(6 * Math.max(0, Math.sin((t - 12) * Math.PI / 24)));
    paint(leaf);
    paint(body, 0, y);
    if (spread > 0.4) tilt(silk, 38, 26, 0.04 + 0.28 * Math.sin(t * Math.PI / 2), 0, y);
    tilt(caseWing, 39, 24, spread * 0.57, 0, y);
    return canvas;
  };
})();
return ladybug_16bit;
},
function(){
const dungeonmap_16bit = (() => {
  // 探索中の小地図　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    G: "#ffbf2f", Y: "#fff28a", a: "#202e63"
  };

  const map = { x: 0, y: 1, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK....",
    "...KBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABK...",
    "..KBSGAAAAAAAAAAAAAAAASSSSSSSSSCCCCCCCCCCCCCCCCGBBK..",
    ".KBSGGGSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSGGGBBK.",
    "KDSGGGGGKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKGGGGGBDK",
    "KDSSGGGaaaaaDaaaaaaaaaaaaaaaaDaaaaaaaaaaaaDaaaGGGSBDK",
    "KDSSSGaaaaaaDaaaaaaaaaaaaaaaaDaaaaaaaaaaaaDaaaaGSSBDK",
    "KDSSSKaaCCCCCCCCCaaaaaaaaaaaaDaaaaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaCCCCCCCCCCCaaaaaaaaaaaDaaaaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaCCCCCCCCCCCaaaaaaaaaaaDaaaaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaCCCCCCCCCCCaaaaaaaaaaaDaaaaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaCCCCCCCCCCCaaaaaaaaaaaDaaaaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaCCCCCCCCCCCaaaaaaaaaaaDaaaaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaCCCCCCCCCCCaaaaaaaaaaaDaaaaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaaCCCCCCCCCaaaaaaaaaaaaDaaaaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaaaaAAAAaaaaaaaaaaaaaaaDaaaaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaaaaAAAAaaaaaaaaWWWWWWWWWWaaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaaCCCCCCCCCaaaaWWWWWWWWWWWWaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaCCCCCCCCCCCaaaWWWWWWWWWWWWaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaCCCCCCCCCCCaaaWWWWWWWWWWWWaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaCCCCCCCCCCCAAAWWWWWWWWWWWWaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaCCCCCCCCCCCAAAWWWWWWWWWWWWaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaCCCCCCCCCCCAAAWWWWWWWWWWWWaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaCCCCCCCCCCCAAAWWWWWWWWWWWWaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKDCCCCCCCCCCCDDDWWWWWWWWWWWWDDDDDDDDDDDDDDKSSBDK",
    "KDSSSKaCCCCCCCCCCCaaaWWWWWWWWWWWWaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaaCCCCCCCCCaaaaaWWWWWWWWWWaaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaaaaAAAAaaaaaaaaaaaAAAADaaaaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaaaaAAAAaaaaaaaaaaaAAAADaaaaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaaaaAAAAaaaaaaaaaaaAAAADaaaaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaaaaAAAAaaaaaaaaCCCCCCCCCCaaaaaaaaaaDaaaaKSSBDK",
    "KDSSSKaaaCCCCCCCCCaaaCCCCCCCCCCCCaaaSSSSSSSaaaaKSSBDK",
    "KDSSSKaaCCCCCCCCCCCaaCCCCCCCCCCCCaaSSSSSSSSSaaaKSSBDK",
    "KDSSSKaaCCCCCCCCCCCaaCCCCCCCCCCCCaaSSSSSSSSSaaaKSSBDK",
    "KDSSSKaaCCCCCCCCCCCAACCCCCCCCCCCCAASSSSSSSSSaaaKSSBDK",
    "KDSSSKaaCCCCCCCCCCCAACCCCCCCCCCCCAASSSSSSSSSaaaKSSBDK",
    "KDSSSKaaCCCCCCCCCCCAACCCCCCCCCCCCAASSSSSSSSSaaaKSSBDK",
    "KDSSSKaaCCCCCCCCCCCAACCCCCCCCCCCCAASSSSSSSSSaaaKSSBDK",
    "KDSSSKaaCCCCCCCCCCCaaCCCCCCCCCCCCaaSSSSSSSSSaaaKSSBDK",
    "KDSSSKaaCCCCCCCCCCCaaCCCCCCCCCCCCaaaSSSSSSSaaaaKSSBDK",
    "KDSSSKaaaCCCCCCCCCaaaaCCCCCCCCCCaaaaaaaaaaDaaaaKSSBDK",
    "KDSSSGaaaaaaDaaaaaaaaaaaaaaaaDaaaaaaaaaaaaDaaaaGSSBDK",
    "KDSSGGGaaaaaDaaaaaaaaaaaaaaaaDaaaaaaaaaaaaDaaaGGGSBDK",
    "KDBGGGGGKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKGGGGGBDK",
    ".KDBGGGSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSGGGBDK.",
    "..KDBGSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSGBDK..",
    "...KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK...",
    "....KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const room = { x: 25, y: 7, rows: [
    "........KKKKKKKKKKKK..",
    ".......KWWWWWWWWWWWWK.",
    "......KWWWEEEEEEEEWWWK",
    ".KKKKKKWWEPPPPPPPPEWWK",
    "KAAAAAAWMRRRRGGGRREMWK",
    "KAAAAAAWMRRRRGGGRREMWK",
    "KAAAAAAWHHHHHGGGHHHHWK",
    "KAAAAAAWHHHHHGGGHHHHWK",
    "KAAAAKKWMERRRGGGREEMWK",
    "KAAAAKKWWMEEEGGGEEMWWK",
    "KAAAAKKWWWMMMMMMMMWWWK",
    "KAAAAK.KWWWWWWWWWWWWK.",
    "KAAAAK..KKKKKKKKKKKK..",
    "KAAAAK................",
    "KAAAAK................",
    ".KKKK................."
  ] };

  const arrow = { x: -5, y: -6, rows: [
    ".K...........",
    "KHKK.........",
    "KHGHKK.......",
    ".KHGGHKK.....",
    ".KHYYGGHKK...",
    "..KHYYYYGHKK.",
    "..KHGYYYYYGHK",
    "..KHGGGGGGHK.",
    ".KHGGGGGHKK..",
    ".KHGGGHKK....",
    "KHGGHKK......",
    "KHHKK........",
    ".KK.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 7, 1, 1);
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
    const t = frame % 64;
    const age = (t + 31) % 64;
    paint(map);
    const x = 12 + Math.round(15 * Math.min(1, Math.max(0, (age - 4) / 12)));
    const y = 37 - Math.round(14 * Math.min(1, Math.max(0, (age - 18) / 11)));
    if (age >= 29) paint(room);
    paint(arrow, x, y);
    if (age >= 32 && age < 41) shine(39, 9, 4 - Math.abs(36 - age));
    return canvas;
  };
})();
return dungeonmap_16bit;
},
function(){
const mouseclick_16bit = (() => {
  // クリック操作　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", X: "#3bd7bf",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff"
  };

  const mouse = { x: 5, y: 1, rows: [
    "................KKKKKKKKKK................",
    "...............KKKKKKKKKKKK...............",
    "..............KKKSCCCCCASKKK..............",
    ".............KKKSCCDDDDCASKKK.............",
    "............KKKSCCCDDDDWWASKKKK...........",
    "...........KKKSCCCCDDDDWWWWWKKKK..........",
    "..........KKKSCCCCCDDDDWWWWWWWKKK.........",
    ".........KKKSCCCCCCDDDDWWWWWWWWKKK........",
    "........KKKSCCCCCCCDDDDWWWWWWWWWKKK.......",
    ".......KKKSCCCCCCCCDDDDWWWWWWWWWWKK.......",
    "......KKKSCCCCCCCCCDDDDWWWWWWWWWWKKK......",
    ".....KKKSCCCCCCCCCCDDDDWWWWWWWWWCWKKK.....",
    "....KKKSCCCCCCCCCCCDDDDWWWWWWWWWCCWKKK....",
    "...KKKSCCCCCCCCCCCCDDDDWWWWWWWWWCCCSKKK...",
    "..KKKSCCCCCCCCCCCCCDDDDWWWWWWWWWCCCASKKK..",
    ".KKKSCCCCCCCCCCCCCCDDDDWWWWWWWWWCCCCASKKK.",
    "KKKSCCCCCCCCCCCCCCCDDDDWWWWWWWWWCCCCCASKKK",
    "KKBSCCCCCCCCCCCCCCCDDDDWWWWWWWWWCCCCCASBKK",
    "KKBSCCCCCCCCAAAAACCDDDDWWWWWWWWWCCCCCASBKK",
    "KKBSCCCCCCAAAAAAAAADDDDWWWWWWWWWCCCCCASBKK",
    "KKBSCCCCAAAAAAAAAAADDDDWWWWWWWWWCCCCCASBKK",
    "KKBSCCAAAAAAAAAAAAADDDDWWWWWWWWWCCCCCASBKK",
    "KKBSAAAAAAAAAAAAAAADDDDWWWWWWWWWWCCCCASBKK",
    "KKBSAAAAAAAAAAAAAAADDDDWWWWWWWWWWWWCCASBKK",
    "KKBSAAAAAAAAAAAAAAADDDDWWWWWWWWWWWWWWASBKK",
    "KKBSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSBKK",
    "KKBSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSBKK",
    "KKBSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSBKK",
    "KKBSCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACASBKK",
    "KKBSCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACASBKK",
    "KKBSCAAAAAACCCCCCCAAAAAAAAAAAAAAAAAACASBKK",
    "KKBSCWWWCCCCCCCCCCCCCCCAAAAAAAACCCCCCASBKK",
    "KKBSCWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCASBKK",
    "KKBSACWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCAASBKK",
    "KKBSAAWWWWWWWWWWWWWCCCCCCCCCCCCCCSSAAASBKK",
    "KKBSSAAWWWWWWWWWWWWWWWCCCCCCCCCCCSSAASSBKK",
    "KKBSSSAWWWWWWWWWWWWWWWWWCCCCCCCCCSSASSSBKK",
    "KKBBSSSAWWWWWWWWWWWWWWWWWCCCCCCCASSSSSBBKK",
    "KKBBBSSSWWWWWWWWWWWWWWWWWCCCCCCAASSSSBBBKK",
    "KKKBBBSSSWWWWWWWWWWWWWWWWWCCCCAAASSSBBBKKK",
    ".KKKBBBSSWWWWWWWWWWWWWWWWWWCCAAASSSBBBKKK.",
    "..KKKBBBSSWWWWWWWWWWWWWWWWWCAAASSSBBBKKK..",
    "...KKKBBBSWWWWWWWWWWWWWWWWWWAASSSBBBKKK...",
    "....KKKBBBSWWWWWWWWWWWWWWWWWASSSBBBKKK....",
    ".....KKKBBBSSWWWWWWWWWWWWWWWWSSBBBKKK.....",
    "......KKKBBBSSSWWWWWWWWWWWASSSBBBKKK......",
    ".......KKKBBBSSSAWWWWCCAAASSSBBBKKK.......",
    "........KKKBBBSSSAAAAAAAASSSBBBKKK........",
    ".........KKKBBBSSSAAAAAASSSBBBKKK.........",
    "..........KKKBCCCCCCCCCCCCCBBKKK..........",
    "...........KKKBBBSSSSSSSSBBBKKK...........",
    "............KKKBBBBBBBBBBBBKKK............",
    ".............KKKBBBBBBBBBBKKK.............",
    "..............KKKBBBBBBBBKKK..............",
    "...............KKKKKKKKKKKK...............",
    "................KKKKKKKKKK................"
  ] };

  const button = { x: 9, y: 4, rows: [
    ".............WW",
    "..........WWWWW",
    "........WWWWCCW",
    "......WWWWCCCCW",
    "....WWWWCCCCCCW",
    "...WWWCCCCCCCCW",
    "...WWCCCCCCCCCW",
    "..WWWCCCCCCCCCW",
    "..WWCCCCCCCCCCW",
    ".WWCCWWCCCCCCCW",
    ".WWCCWWCCCCCCCW",
    "WWCCCWWCCCCCCCW",
    "WWCCCWWCCCCCCCW",
    "WWCCCWWCCCCCCCW",
    "WWCCCWWCCCCCCCW",
    "WWCCCWWCCCCCCCW",
    "WCCCCCCCCCCCCCW",
    "WCCCCCCCCCCCCCW",
    "WCCCCCCCCCCCCCW",
    "WCCCCCCCCCCCCCW",
    "WWWWWWWCCCCCCCW",
    "WWWWWWWWWWWWWWW"
  ] };

  const wheel = { x: 21, y: 9, rows: [
    "....KK....",
    "...KDDK...",
    "..KDSSDK..",
    ".KDBBBDDK.",
    "KKBAAAADKK",
    "KKBAAAADKK",
    "KKBBBBBDKK",
    "KKBBBBBDKK",
    "KKBSSSSDKK",
    "KKDSSSSDKK",
    ".KKDBDDKK.",
    "..KKDDKK..",
    "...KKKK...",
    "....KK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 6, 1, 1);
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
    const t = frame % 36;
    const age = t % 36;
    const press = age >= 4 && age < 10;
    paint(mouse);
    button.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let c = row[i];
        if (press && c !== ".") c = c === "W" ? "c" : "d";
        dot(button.x + i, button.y + j + (press ? 1 : 0), c);
      }
    });
    paint(wheel);
    for (const n of [0, 5]) {
      const r = age - 4 - n;
      if (r < 1 || r > 12) continue;
      for (let i = 0; i < 72; i++) {
        const a = i * Math.PI / 36;
        disk(15 + Math.round(r * Math.cos(a)), 14 + Math.round(r * Math.sin(a)), 1, n ? "X" : "b");
      }
    }
    return canvas;
  };
})();
return mouseclick_16bit;
},
function(){
const equalizer_16bit = (() => {
  // 音の調整　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    Q: "#0b5263", Z: "#10959a", X: "#3bd7bf", b: "#2a56ae",
    n: "#bcf4ff"
  };

  const rail = { x: -1, y: 4, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK...",
    "..KBCCCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAABK..",
    ".KBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBK.",
    "KDSbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbBDK",
    "KDBbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbBDK",
    ".KDbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbDK.",
    "..KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK..",
    "...KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const low = { x: -8, y: 0, rows: [
    "......KKKKK......",
    "....KKEEEEEKK....",
    "...KERRRRREEEK...",
    "..KRPPPPPRRREEK..",
    ".KRPPPPPPPRRREMK.",
    ".KRPIIIPPPRRREEK.",
    "KRRPIIIPPPRRRREK.",
    "KRRRPPPPPRRRRREMK",
    "KRRRRRRRRRRRRREMK",
    "KMRRRRRRRRRRREEMK",
    ".KRRRRRRRRRRREMK.",
    ".KMRRRRRRRRREEMK.",
    ".KMMERRRRREEEMMK.",
    "..KMMMEEEEEMMMK..",
    "...KMMMMMMMMMK...",
    "....KKKMMMKKK....",
    ".......KKK......."
  ] };

  const mid = { x: -8, y: 0, rows: [
    "......KKKKK......",
    "....KKOOOOOKK....",
    "...KOGGGGGOOOK...",
    "..KGYYYYYGGGOOK..",
    ".KGYYYYYYYGGGOHK.",
    ".KGYWWWYYYGGGOOK.",
    "KGGYWWWYYYGGGGOK.",
    "KGGGYYYYYGGGGGOHK",
    "KGGGGGGGGGGGGGOHK",
    "KHGGGGGGGGGGGOOHK",
    ".KGGGGGGGGGGGOHK.",
    ".KHGGGGGGGGGOOHK.",
    ".KHHOGGGGGOOOHHK.",
    "..KHHHOOOOOHHHK..",
    "...KHHHHHHHHHK...",
    "....KKKHHHKKK....",
    ".......KKK......."
  ] };

  const high = { x: -8, y: 0, rows: [
    "......KKKKK......",
    "....KKZZZZZKK....",
    "...KZXXXXXZZZK...",
    "..KXnnnnnXXXZZK..",
    ".KXnnnnnnnXXXZQK.",
    ".KXnWWWnnnXXXZZK.",
    "KXXnWWWnnnXXXXZK.",
    "KXXXnnnnnXXXXXZQK",
    "KXXXXXXXXXXXXXZQK",
    "KQXXXXXXXXXXXZZQK",
    ".KXXXXXXXXXXXZQK.",
    ".KQXXXXXXXXXZZQK.",
    ".KQQZXXXXXZZZQQK.",
    "..KQQQZZZZZQQQK..",
    "...KQQQQQQQQQK...",
    "....KKKQQQKKK....",
    ".......KKK......."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = t * Math.PI / 30;
    for (const [i, thumb] of [low, mid, high].entries()) {
      const x = 26 + Math.round(18 * Math.sin((i + 1) * k + [-1, 1.3, -0.11][i]));
      const y = i * 17;
      paint(rail, 0, y);
      span(3, y + 7, x - 3, ["P","Y","n"][i]);
      span(3, y + 8, x - 3, ["R","G","X"][i]);
      paint(thumb, x, y);
    }
    return canvas;
  };
})();
return equalizer_16bit;
}
]);
