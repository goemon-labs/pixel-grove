window.pixelBatch("741-16bit",[
function(){
const ribbonathlete_16bit = (() => {
  // 新体操のリボン選手　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", P: "#ff8980", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", X: "#3bd7bf",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff", m: "#981859", r: "#de4180", p: "#ff90b5",
    u: "#ffcedc", s: "#f39964", t: "#ffdab3"
  };

  const athlete = { x: -5, y: -3, rows: [
    ".........KKKKK...........................",
    ".......KKHHHHHKK.........................",
    "......KOOOOOJJHHK........................",
    ".....KOOOOOOOJJHHK.......................",
    "....KJOOOOOOOJJJHHK......................",
    "...KJJOOOOOOOJJJJHK......................",
    "...KJJJOOOOOJJJJJHjKK....................",
    "...KJJJJJJJJJJJJJHjHHKKKK................",
    "...KjJJJJJJJJJJJHHjjjjjHHKK..............",
    "....KjJJJJJJJJJGGGHHHHHjjHjK.............",
    "....KjjJJJJJJJYYYGGHHHHHHjjHK............",
    ".....KjjjmrrrHYYYGGHHTTTHHjjjK...........",
    "......KjmuuuuHYYYGTTTTTTHHHHjjK..........",
    ".....KjjmmrrrHHGGGTTTTjjjHHHHjjK.........",
    ".....KjjHmmmmmHHHHHHHjjjjjjjjjjjK........",
    "....KjjHHHHHHHHHHHHHjjjjjjjjjjjjK........",
    "....KjjHHHHHHHHjHHjjjjjjjjjjjjjjjK.......",
    "...KjjjHHHHHHHHjHjjjjttjjjjtttjjjjK......",
    "...KjjjHHHHHHHjjjjjjtttjjjttttttjK.......",
    "...KjHjHHHHHHjjjjjKKKttjttttKKttsK.......",
    "...KjHjjHHHHHjjtjKKWWKtttttKWWKttK.......",
    "...KjjjjjjHHjjttjKKWWKtttttKWWKttK.......",
    "....KjjjjjjjjttttKKKKKtttttKKKKttK.......",
    "....KjjHjjjjjttttKbbbKtttttKbbKtsK.......",
    ".....KjHHHjjstttttKKKtttttttKKttK........",
    ".....KjjHHHssttPPPPPtttttttttPPPK........",
    "......KjjHHHsstPPPPPttMMMMMttPPPK........",
    ".......KjjjHsssttttttttPPPMtttsK....K....",
    "........KjjjHssstttttttMMMtttsK....KHK...",
    "...KKK...KjjjjjsstttttttttttdK....KHtHK..",
    "..KtttKKKKKKjjjjsssstttttssnddK..KHtttHK.",
    ".KFFFtttttttttttjjjsssssnnndddbK.KtttttHK",
    "KHFFFttHttttttttttHdddbdddddddbKKHttttHK.",
    "KHFFFttHttttttttttHdddbbdddddbbHHttttHHK.",
    "KHHtttHHttttttttttHddddbbdddbbttttttHHK..",
    ".KHHHHHHHHHHHHHHHHHWdcccbbbbbttttttHHK...",
    "..KHHHWWWAKKKKKKaWWWWWcccbbbttttttHHK....",
    "...KSCCCCASKK..KabcWWWWWcbaHHHHttHHHK....",
    "...KSCCCCASsHKKabbbccWWWWWbaKHHHHHHK.....",
    "...KSCCCCASttsabbbbbcccWWWbbaKKKHHK......",
    "...KSACCAAStaabbbbXXbcbbbbbbaaK.KK.......",
    "....KSAAAStaabbbXXXXbbbbbbbbbaaK.........",
    ".....KSSSsaabbbXXXXbbbaaaabbbbaaK........",
    "......KHsssaaaaXXbbbaHsaaaaaaaKK.........",
    ".......KHHsssaaaaaattsHsHaaaKK...........",
    "........KKHHsssaattttsHsHKKK.............",
    "..........KKHssssstttsHsHK...............",
    "............KHHsssssssHsHK...............",
    ".............KKHHsssssHsHK...............",
    "...............KKHHHHHHsHK...............",
    ".................KHtttssHKKKK............",
    ".................KHtAAAAAAAAAK...........",
    ".................KHAWWWWWWWWWAK..........",
    ".................KSCCCCCCCCCCASK.........",
    ".................KSACCCCCCCCAASK.........",
    ".................KHSAAAAAAAAASK..........",
    ".................KHHSSSSSSSSSHK..........",
    "..................KKKKKKKKKKKK..........."
  ] };

  const hand = { x: 26, y: 23, rows: [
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
    ctx.fillRect(x + 13, y + 12, 1, 1);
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
    const t = frame % 48;
    const a = t * Math.PI / 12;
    const x = 41 + Math.round(4 * Math.sin(a));
    const y = 25 + Math.round(8 * Math.cos(a));
    const path = [[x, y]];
    for (let i = 1; i <= 56; i++) {
      const s = i / 56, u = a - 6.28 * s;
      const k = Math.min(1, s * 6);
      path.push([Math.round(x + (44 + 9 * Math.sin(2 * u) - x) * k),
        Math.round(y + (25 + 20 * Math.cos(u) - y) * k)]);
    }
    for (const [color, width] of [["m", 5], ["r", 3], ["p", 2]]) {
      for (let i = 1; i < path.length; i++) stroke(...path[i - 1], ...path[i], width, color);
    }
    paint(athlete);
    stroke(31, 28, x, y, 4, "K");
    stroke(31, 28, x, y, 2, "Y");
    paint(hand);
    return canvas;
  };
})();
return ribbonathlete_16bit;
},
function(){
const woodpeckerbot_16bit = (() => {
  // ねじ巻きキツツキ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    X: "#3bd7bf", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff"
  };

  const body = { x: -3, y: 14, rows: [
    "....................KKKKKKK.............",
    ".................KKKKKKKKKKKKK..........",
    "...............KKKKKKbbbbbKKKKKK........",
    "..............KKKKcccccccccbbKKKK.......",
    ".............KKKcccccccccccccbbKKK......",
    "............KKKcccdddddcccccccbbKKK.....",
    "...........KKKccbbbbbddddcccSScbbKKK....",
    "......KKKKKKKccccccccbbdddccSSSSSbKKK...",
    ".....KKKKKKKcccccccccccbdddSSSSSSSSKK...",
    "....KKKHOOOOHdddddddccccbddSSCSSSSSKKK..",
    "....KKHYYYYYYHdddddGGGccbbSSSCCCSSSaKK..",
    "....KKHOGGGOOHddddYYYGGccbaSSCCCCCSSKK..",
    "....KKHHOOOOHHdddYYYYYGGcbbSSCCCCCSSKK..",
    "....KKKHHHHHHdddHGDDDDDGHbbSSSCCCCSSKKK.",
    ".....KKKKaccddddHGDDDDDGHbbaSSCCCCSSaKK.",
    "......KKKacccdddHHGGGGGHHbbaSSCCCCSSaKK.",
    ".......KKacccccccHHGGGHHcbbaSSCCCCCSaKK.",
    ".......KKacccccccaHHHHHccbbaSSCCCCCSSKK.",
    ".......KKabccccaaaaHHHaabbbaSSCCCCCSSKK.",
    ".......KKKaccaaaaaccaaaabbacSSCCCCCSSKK.",
    ".......KKKabaaaacccaaaabbbacSSCCCCCSSKK.",
    ".......KKKaaaacccaaaabbbbaacSSCCCCSSKKK.",
    "......KKKaaaabbaaaaabbbbaaccSSCCCSSaKK..",
    ".....KKKKaabaaaaaabbbbbaaccbSSCCCSSKKK..",
    "....KKKKaabbbaaabbbbbaaabbbSSSCCSSKKK...",
    "....KKKaabbbaaaaaaaaaaabbbbSSSCSSaKK....",
    "...KKKaaabbaaaaabaaaGGHHbbbSSGGHHKKK....",
    "..KKKKaabbbaaaKaaabbGGHHbbbSSGGHHKK.....",
    ".KKKKaabbbaaaKKKaaaaGGHHbbaSSGGHHKK.....",
    ".KKKaaabbaaKKKKKKKaGGGHHaaaaaGGHHKK.....",
    "KKKKKKKKKKKKKKKKKKKGGHHHaaKKKGGHHKKKKK..",
    "KKKKKKKKKKKKKKKKKKKGGHHHKKKKKGGHHKKKKKK.",
    "KKKKKKKKKKKKKKKKHOOOOOOHKKKKHOOOOOOOHKKK",
    ".KKKKKKKKKKK.KKHYYYYYYYYHKKHYYYYYYYYYHKK",
    ".............KKHOGGGGGOOHKKHOGGGGGGOOHKK",
    ".............KKHHOOOOOOHHKKHHOOOOOOOHHKK",
    ".............KKKHHHHHHHHKKKKHHHHHHHHHKKK",
    "..............KKKKHHHHKKKKKKKKKKKKKKKKK.",
    "...............KKKKKKKKKK..KKKKKKKKKKK..",
    ".................KKKKKK................."
  ] };

  const key = { x: -3, y: 11, rows: [
    ".....KKK.....",
    "...KKGGGKK...",
    "..KGGYYGGGK..",
    ".KGGYYYHGGGK.",
    ".KGYYYKHHGGK.",
    "KGGYYK.KHHGGK",
    "KGGHK...KHGGK",
    "KGGHK...KHGGK",
    "KHGGK...KGGHK",
    "KHGGGKKKGGGHK",
    ".KHGGGGGGGHK.",
    ".KHHYYYGGHHK.",
    "..KHYYYGGHK..",
    "..KHYYYGGHK..",
    "..KHHGGGHHK..",
    "..KGHHHHHGK..",
    ".KGGYHHHGGGK.",
    ".KGYYYKHHGGK.",
    "KGGYYK.KHHGGK",
    "KGGHK...KHGGK",
    "KGGHK...KHGGK",
    "KHGGK...KGGHK",
    "KHGGGKKKGGGHK",
    ".KHGGGGGGGHK.",
    ".KHHHGGGHHHK.",
    "..KHHHHHHHK..",
    "...KKHHHKK...",
    ".....KKK....."
  ] };

  const wood = { x: 39, y: 5, rows: [
    ".........KK.....",
    "........KHHKK...",
    "........KHHHHKK.",
    ".......KHJJHHHHK",
    ".......KHJJJJJHK",
    "......KHHJJJJJHK",
    "....KKHHJJJJJJHK",
    "..KKHHHJJJJTJJHK",
    ".KHHHJJJJTTTJJHK",
    ".KHJJJJTTTTTJJHK",
    ".KHJJTTTTTTTJJHK",
    ".KHTTTTTTTTTJJHK",
    "KHJJTTTTTTTTJJHK",
    "KHJJTTTTTTTJJJHK",
    "KHJJJTTTTTTJJJHK",
    "KHHJJTTTTTTJJJHK",
    ".KHHJJTTTTTJJJHK",
    "..KHHJTTTTTJJJHK",
    "...KKHJTTTTJJJHK",
    ".....KHTTTJJJJHK",
    "....KHJTTTJJJJHK",
    "....KHTTTJJJJJHK",
    "...KHJTTTJJJJJHK",
    "..KHHTTTJJJJJJHK",
    "..KHJTTJJHHTJJHK",
    ".KHHTTJJJHHTJJHK",
    ".KHJTJJJJHHTJJHK",
    ".KHJJJJJJHHTJJHK",
    ".KHJJJJJJHHTJJHK",
    ".KHJOOJJHHHTJJHK",
    ".KHJOOJJHHJTJJHK",
    ".KHJOOJJHHJTJJHK",
    ".KHJOOJJHHJTJJHK",
    ".KHJOOJJHHJTJJHK",
    ".KHJOOJJHHJJJJHK",
    ".KHJOOJJHHJJJJHK",
    "KHJJOOJJHHJJJJHK",
    "KHJJOOJHHHJJJJHK",
    "KHJJOOJHHJJJJJHK",
    "KHJJOOJHHJJJJJHK",
    "KHJJOOJHHJJJJJHK",
    "KHJJJJJHHJJJJJHK",
    "KHJJJJJHHJJJJJHK",
    "KHJJJJJJJJJJJJHK",
    "KHJJJJJJJJJJJJHK",
    "KHHHHHHHHHHHHHHK",
    ".KKKKKKKKKKKKKK."
  ] };

  const head = { x: 7, y: -1, rows: [
    "..............K........................",
    ".............KMK.......................",
    "..KKK.......KMMMK......................",
    ".KMMMKKKK...KMRMK......................",
    "..KMMRRMMKKKMMRRMK.....................",
    "...KMMRRRMMMMRRRRMK....................",
    "....KMMRRRRMMRRRRMMK...................",
    ".....KMMMRRRRRRRRRMK...................",
    ".....KKMMMRRRRRbbbbbKKK................",
    "....KMMMRRPPcccccccccbbKK..............",
    "..KKMMRRRRcccccccccccccbbK.............",
    ".KMMRRRRRccdddddOOOOOcccbbK............",
    "KMMMMMMRccddddGYYYGGGOcccbbK...........",
    ".KKKMMMMcddddGYYYYAAAGOccbbK...........",
    "....KKKccddddYYYYAKKKAOOccbbK..........",
    "......KccdddGGYYAKKWWKAOccbbK..........",
    ".....KacccddGGGDAKKWWKADHWbbaK.........",
    ".....KaccccdGGGDAKKKKKADHHWbaK.........",
    ".....KacccccHGGDDKXXXKDDHGGHaKK........",
    ".....KabcccWWGGGDDKKKDDHHGYYGGHKKK.....",
    ".....KabcccWWHGGGDDDDDHHHGGGYYGGHHKK...",
    "......KabccWWWHHOODDDHHWWGGGGGYYGGGHKK.",
    "......KabbccWWWHHHHHHHWWWGGGGGGGGGGGGHK",
    ".......KabbbWWWWWHHHWWWWWGGGGGGHHHHHKK.",
    ".......KaabbbWWWWWWWWWWWWHHHHHHHKKKK...",
    "........KaaabbbWWWWWWWWWaHHHKKKK.......",
    ".........KKaaaabbWWWWWaaKKKK...........",
    "...........KaaaaaaaaaaaK...............",
    "............KKKaaaaaKKK................",
    "...............KKKKK..................."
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
    const k = t % 20;
    const peck = pulse(k, 6, 9, 10, 14);
    const recoil = pulse(k, 0, 5, 6, 9);
    paint(wood);
    paint(body);
    stretch(key, 3, 24, 1, .21 + .79 * Math.abs(Math.cos(t * Math.PI / 20)));
    tilt(head, 21, 27, .18 * peck - .14 * recoil, -Math.round(7 * (1 - peck)), -Math.round(2 * peck));
    if (k >= 9) for (let i = 0; i < 3; i++) {
      const u = k - 9;
      const x = 45 - Math.round(u * (1.2 + .32 * i));
      const y = 23 - Math.round((2 + i) * u - .35 * u * u);
      stroke(x, y, x + 2, y + i - 1, 2, "J");
      span(x, y, 2, "I");
    }
    return canvas;
  };
})();
return woodpeckerbot_16bit;
},
function(){
const porcupine_16bit = (() => {
  // 森のヤマアラシ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    I: "#ffdf9e"
  };

  const belly = { x: 4, y: 19, rows: [
    "..............KKKKKKKKK...........................",
    "...........KKKDDDDDDDDDKKK........................",
    ".........KKDDBBBBBBBDDDDDDKKKKK...................",
    ".......KKBBBBBBBBBBBBBBBDDDDJJJKK.................",
    "......KBBBBBBBBBBBBBBBBBBOOOOOOOJKKKK.............",
    ".....KBBBBBBBBBBBBBBBBBBBOOOOOOOJJJJJKKK..........",
    "....KBBBBBBBBBBBBHHHHHHHOOOOjjjOOJOOOOJJKK........",
    "...KBBBBBBBBBHHHHHHHHHHHOOOjjjjjOJjOOOOOJJK.......",
    "..KBBBBBBBBHHHHHHHHHHHHHOOjjjjjjjJjOOOOOOJJK......",
    ".KBBBBBBBHHHHHHHHHHHHHHHjOjjjjjjjJjOOOOOOOJJK.....",
    ".KBBBBBBHHHHHHHHHHHHHHHHHOjjjjjjjjOOOOOOOOJJK.....",
    ".KBBBBBHHHHHHHHHHHHHHHHHOjjjjjjjjjOOOOOOOOOJJK....",
    "KKBBBBHHHHHHHHHHHHHHHHHHOOjjjjjjjOOOOKKKOOOJJK....",
    "KKBBBjHHHHHHHHHHHHHHHHHHOOOOjjjOOOHHKKWWKOOJJHK...",
    "KKBBBjHHHHHHHHHHHHHHHHHHOOOOOOOOOHHHKKWWKHHHJHK...",
    "KKBBBHHHHHHHHHHHHHHHHHHHOOOOOOOOOHHHKKKKKHHHHHK...",
    "KKDBjHHHHHHHHHHHHHHHHHHHJOOOOOOOHHHHKHHHKTTTHHK...",
    ".KKDjHHHHHHHHHHHHHHHHHHHJOOOOOOHHHHHHKKKTTTTTHHK..",
    ".KKDjjHHHHHHHHHHHHHHHHHHHJOOOOHHHHHHTTTTTTTTTTHK..",
    "..KKDjHHHHHHHHHHHHHHHHHHHJJOOOHHHHHPPPPIIIIITTHHK.",
    "..KKKjHHHHHHHHHHHHHHHHHHHHJJJHHHHHHPPPPIIIIIIITHHK",
    "...KKjjHHHHHHHHHHHHHHHHHHHHJJJHHHHTTIIIIIIIIIIITHK",
    "....KKjjHHHHHHHHHHHHHHHHHHHHHJJHHHHHTIIHHIIIIIHHK.",
    ".....KKjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIIHHHHHHHK.",
    "......KKjjjHHHHHHHHHHJJJHHHHHHHHHHHHHHHHHHHHHHHK..",
    ".......KKjjjjHHHHHHjJJJJJHjHjjjjHHHHJJJHHHHHHHHK..",
    "........KKKjjjjjjHHjJJJJJHjjjjJJJHjJJJJJHjKKKKK...",
    "........KKKKKjjjjjjjJJJJJHjjJJJJJHjJJJJJHjK.......",
    "........KKKKKKKKKjjjJJJIIHjHJJJJHHjJJIIIHjK.......",
    "........KKKKKKKKKKKjHJJIIHjjHHHHHjjHJIIIHjK.......",
    "........KKKKKKKKKKKKjHHHHjKKjjjjjKKjHHHHjK........",
    ".........KKKKKKKKKK.KjjjjK..KKKKK..KjjjjK.........",
    ".....................KKKK...........KKKK.........."
  ] };

  const quill = { x: -4, y: -24, rows: [
    "....K....",
    "...KKK...",
    "...KCK...",
    "...KCK...",
    "..KKCKK..",
    "..KKCKK..",
    "..KCCCK..",
    "..KCCCK..",
    "..KCCCK..",
    "..KCCCK..",
    ".KKDDDKK.",
    ".KKDDDKK.",
    ".KKDDDKK.",
    ".KKDDDKK.",
    ".KWWWSSK.",
    ".KWWWSSK.",
    ".KWWWSSK.",
    ".KWWWSSK.",
    ".KDDDDKK.",
    "KKDDDDKKK",
    "KKDBDDKKK",
    "KKDBDDKKK",
    "KKDBDDKKK",
    "KKDBDDKKK",
    "KKDDDDKKK",
    "KKKKKKKKK",
    ".KKKKKKK."
  ] };

  const nose = { x: 45, y: 35, rows: [
    "...KKKKK...",
    "..KBBBBBK..",
    ".KBSSSBBBK.",
    "KKSSSSSBBKK",
    "KKBSSSBBBKK",
    "KKKBBBBBKKK",
    ".KKKKKKKKK.",
    "..KKKKKKK..",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const fan = pulse(t, 15, 24, 34, 60);
    const sniff = Math.round(1.5 * Math.sin(t * Math.PI / 4) * pulse(t, 0, 3, 12, 17));
    for (let j = 0; j < 10; j++) {
      const f = j / 9;
      tilt(quill, 0, 0, -1.65 + .8 * f + fan * (f * 1.14 - .09),
        Math.round(21 + 9 * f), Math.round(39 - 10 * f));
    }
    paint(belly);
    for (let j = 0; j < 7; j++) {
      const f = j / 6;
      tilt(quill, 0, 0, -1.92 + f * .91 + fan * .74 * f,
        Math.round(21 + 8 * f), Math.round(36 - 6 * f));
    }
    paint(nose, Math.abs(sniff), sniff);
    return canvas;
  };
})();
return porcupine_16bit;
},
function(){
const masquerade_16bit = (() => {
  // 舞踏会の仮面　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", Q: "#0b5263",
    Z: "#10959a", X: "#3bd7bf", z: "#9cffe7", f: "#49266a",
    g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff"
  };

  const mask = { x: 0, y: 15, rows: [
    ".K...............................................K.",
    "KHKK...........................................KKHK",
    "KHHHKK.......................................KKHHHK",
    "KHGGHHKK...................................KKHHGGHK",
    "KHGYGGHHKKKKKK.......................KKKKKKHHGGYGHK",
    "KHGYYYGGHHHHHHKKKKK.............KKKKKHHHHHHGGYYYGHK",
    ".KGYfGGGGGGGGHHHHHHKK....K....KKHHHHHHGGGGGGGGfYGK.",
    ".KHGYYYGGYYYYYGGGGHHHK..KHK..KHHHGGGGYYYYYGGYYYGHK.",
    ".KHHYYYGGHYYYYYYYYYGHHKKHGHKKHHGYYYYYYYYYHGGYYYHHK.",
    ".KHHYYYGGHfffffffYYYYHHHGGGHHHYYYYfffffffHGGYYYHHK.",
    ".KHHHGGGHHhhhhhffffYOOOGiiiGHOOYffffhhhhhHHGGGHHHK.",
    ".KHGHHHHHhhhhhhhgffYYYHWWWiiHYYYffghhhhhhhHHHHHGHK.",
    ".KHGGHiHgHHHHHHHHhfHGHfWWWiifHGHfhHHHHHHHHgHiHGGHK.",
    "..KHGYfigHGGGGGGGHHgHGfWWWiifGHgHHGGGGGGGHgifYGHK..",
    "..KHGYfigHGKKKKKKGGHgHffiiiffHgHGGKKKKKKGHgifYGHK..",
    "...KHGYfigHK.....KKGHHGfffffGHHGKK.....KHgifYGHK...",
    "...KHGYfigHGK......KKGHGfffGHGKK......KGHgifYGHK...",
    "...KHHGYffHGK........KGHGGGHHK........KGHffYGHHK...",
    "....KHGYffHHGK.......KGHGGGHGK.......KGHHffYGHK....",
    "....KHHGGffHHGKKKKKKKGHHHGHHHGKKKKKKKGHHffGGHHK....",
    ".....KHGGfffHHGGGGGGGGHgHHHgHGGGGGGGGHHfffGGHK.....",
    ".....KHHGGfIIIHHHHHHHHHggHggHHHHHHHHHIIIfGGHHK.....",
    "......KHHGGYYYfiiiiiigggggggggiiiiiifYYYGGHHK......",
    ".......KHHHYYYHfggggfffgggggfffggggfHYYYHHHK.......",
    "........KKHYYYGfffffffffgggfffffffffGYYYHKK........",
    "..........KHHGGGGGGGGGGffgffGGGGGGGGGGHHK..........",
    "...........KHHGGGGGGGGGGfffGGGGGGGGGGHHK...........",
    "............KKHHHHHHHHGGfffGGHHHHHHHHKK............",
    "..............KKKKKKKKHGGfGGHKKKKKKKK..............",
    "......................KHGGGHK......................",
    ".......................KHGHK.......................",
    "........................KHK........................",
    ".........................K........................."
  ] };

  const plume = { x: 0, y: -4, rows: [
    "..........KK........",
    "........KKQQKK......",
    "......KKQQQZQQKK....",
    "....KKQQQZZZZZQQKK..",
    "...KQQQZZZZXXZZZQQK.",
    "...KQZZZZXWXXXXZZQK.",
    "..KQQZZXWWzXXXZZZQK.",
    "..KQZZZXzzzXXZZZZZQK",
    ".KQQZZXXzzXZZZZZZZQK",
    ".KQQZZXzzzXQQZQQQQQK",
    "KQQQZXzzzXZQQZZQQKK.",
    "KQQZZXzzXXZQQZZQK...",
    "KQQZXXXXXZQQQZKK.K..",
    ".KQZXXXXXZQQKKKKKQK.",
    ".KQQZXXXZZQQKZZZZQK.",
    "..KQZXXXXZQQZZZZQK..",
    "...KKZXZZQQQZXZZQK..",
    "..KK.KXZZQQZXZZKK...",
    ".KQQKKKZZQQZXKK.....",
    ".KQQQQZZZQQXKK......",
    "..KQQZQZZQQXZZK.....",
    "..KQQQZZQQXZZQK.....",
    "...KQQZZQQZZZQK.....",
    "....KQQZQQZZQK......",
    ".....KQQQQZQK.......",
    "......KQQQZQK.......",
    "......KQQZQK........",
    "......KQQQQK........",
    "......KQQQK.........",
    ".......KKK.........."
  ] };

  const drop = { x: 35, y: 31, rows: [
    "......KKKKK......",
    ".....KKKKKKK.....",
    "....KKKHYHKKK....",
    "....KKHYHYHKK....",
    "...KKKYHKHYKKK...",
    "...KKHYKKKYHKK...",
    "...KKHYKKKYHKK...",
    "...KKHHYMYHHKK...",
    "...KKKHMEMHKKK...",
    "....KKHEREHKK....",
    "...KKKMEREMKKK...",
    "..KKKMERRREMKK...",
    "..KKMMEPPREEKKK..",
    ".KKKMERPPRREMKKK.",
    "KKKMMEWWPRREEMKK.",
    "KKMMERWWRRRREMKKK",
    "KKMMEPPPRRRREEMKK",
    "KKMERPPRRRREEEMKK",
    "KKMMERRRRREEEMMKK",
    "KKMMEEERREEEEMKKK",
    "KKKMMEEEEEEEMMKK.",
    ".KKKMMMEEEMMMKKK.",
    "..KKKKMMMMMKKKK..",
    "...KKKKKKKKKKK...",
    ".....KKKKKKK....."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const a = t * Math.PI / 28;
    bend(plume, (i, y) => .17 * (24 - y) * Math.sin(a * 2 + .058 * y));
    tilt(drop, 43, 36, .38 * Math.sin(a * 2 - 1.1) + .08 * Math.sin(a));
    paint(mask);
    if (t > 8 && t < 19) shine(24, 27, Math.round((5 - Math.abs(13 - t)) * .8));
    return canvas;
  };
})();
return masquerade_16bit;
},
function(){
const cannoli_16bit = (() => {
  // クリームのカンノーリ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", C: "#daeaff", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", I: "#ffdf9e", F: "#fff2ce", V: "#154336",
    U: "#4db349", L: "#adec55"
  };

  const roll = { x: -1, y: 4, rows: [
    "..............................KKKKKKKKKKKK...........",
    "............................KKKKKKKKKKKKKKKK.........",
    "...........................KKKKHHHHHHHHHHKKKK........",
    "..........................KKKHHHOOOOOOOOJHHKKK.......",
    "........................KKKKHHOTTTTTTTOOOJJHKKKK.....",
    ".......................KKKKHHTTTTTIITTTOOOJJHKKKK....",
    "......................KKKHHHTTTTIIIITTTTTOOOJJHKKK...",
    "....................KKKKHHOTTTIIIIITTTTTTTOOOJJHKK...",
    "...................KKKKHHTTTIIIIITTTTTTTTTTOOOJHKKK..",
    "..................KKKHHOTTTFFFITTTTTTTTTTTOOOOJJHKK..",
    "................KKKKHHTTTTTFFFTTTJJTTTTTOOOOOOOJHKK..",
    "...............KKKKHOTTTIITTTTTTTJJTTFFOOOOOOOOJHKK..",
    ".............KKKKHHOTTTIIITTTTTTTTTTOFFOOOOOOOOJJKKK.",
    "............KKKKHHTTTIFFITTTTTTTTTOOOOOOOOOOOOOJJHKK.",
    "...........KKKHHOTTTIIFFTTTTTTTTTOOOOOOOOOOOOJOOJHKK.",
    ".........KKKKHHOTTTIIITTTTTJJJTOOOOOOOOOOOOJTJOOJHKK.",
    "........KKKKHOTTTIIIITTTTTTJJJOOOOOOOOOOOOTTJOOJJJKKK",
    ".......KKKHHOTTTIIIITTTTTTTJJJOOOOOOOOOOTTTJJJJJJJHKK",
    ".....KKKKHOHHHHHIITTTTTTTOOOOOOOOOOOOOTTTTJJJJJJJHHKK",
    "....KKKKHHHTTTTTHHTTOOOTOOOOOOOOOOOOTTTTTTJJJJJJHHKKK",
    "...KKKHHHTTTIIITTTHHOOOOOOOOOOOOOOTTTTTTTJJJJJJHHKKK.",
    "...KKHHTTIIIJJJIIITTHTOOOOFFOOOOTTTTTTTTJJJJJHHHKKK..",
    "..KKKHTTIJJJjjjJJJITTHOOOOFFOTTTTTTTTTHJJJJJHHHKKK...",
    "..KKHTTIJJjjjjjjjJJITTHOTTTTTTTTTTTTHHJJJJJHHHKKK....",
    ".KKKHTIJJjjjjjjjjjJJITHTTTTTTTTTTTHHJJJJJHHHHKKK.....",
    ".KKHTIIJjjjjjjjjjjjJIITHTTTTTTTTHHHJJJJJHHHKKKK......",
    ".KKHTIJjjjjjjjjjjjjjJITHTTTTTTTHTHHJJJHHHHKKKK.......",
    "KKKHTIJjjjjjjjjjjjjjJITHTTTTTHHTJJJJJHHHKKKK.........",
    "KKHTIJjjjjjjjjjjjjjjjJITHTTHHTJJJJJHHHHKKKK..........",
    "KKHTIJjjjjjjjjjjjjjjjJITHHHTTJJJJJHHHKKKK............",
    "KKHTIJjjjjjjjjjjjjjjjJITHTTJJJJJHHHHKKKK.............",
    "KKHTIJjjjjjjjjjjjjjjjJITHTJJJJJHHHKKKK...............",
    "KKHTIJjjjjjjjjjjjjjjjJITHJJJJHHHHKKKK................",
    "KKKHTIJjjjjjjjjjjjjjJITHJJJJHHHHKKK..................",
    ".KKHTIJjjjjjjjjjjjjjJITHJJHHHHKKKK...................",
    ".KKHTIIJjjjjjjjjjjjJIITHJHHHHKKKK....................",
    ".KKKHTIJJjjjjjjjjjJJITHHHHHKKKK......................",
    "..KKHTTIJJjjjjjjjJJITTHHHHKKKK.......................",
    "..KKKHTTIJJJjjjJJJITTHHHKKKK.........................",
    "...KKKHTTIIIJJJIIITTHHHKKKK..........................",
    "....KKKHHTTTIIITTTHHHKKKK............................",
    ".....KKKKHHTTTTTHHKKKKKK.............................",
    "......KKKKKHHHHHKKKKKK...............................",
    "........KKKKKKKKKKK..................................",
    "..........KKKKKKK...................................."
  ] };

  const cream = { x: 0, y: 22, rows: [
    "............KKKKK......",
    "..........KKCCCCCKK....",
    ".........KWWWWWWWCCK...",
    "........KWWWWWWWWWCCK..",
    ".......KWWWWWWWWWWWCCK.",
    ".....KKWCCCCCWWWWWWWCK.",
    "....KCWWWWWWWCCCWWWWCSK",
    "...KWWWWWWWWWWWCCWWWCSK",
    "..KWWWWWWWWWWWWWCCWCCSK",
    ".KWWWWWWWWWWWWWWWCCCSK.",
    ".KWWWWWWWWWWWWWWWCCSSK.",
    "KSWWWWWWWWWWWWWWWCCSK..",
    "KSWWWWWWWWWWCCCCCCCSK..",
    "KSWWWWWWWWWWWWWWWWCSK..",
    ".KSWWWWWWWWWWWWWWWWCK..",
    ".KWWWWWWWCWWWWWWWWWWCK.",
    "KWWWWWWWWWCWWWWWWWWWCSK",
    "KWWWWWWWWWCSWWWWWWWWCSK",
    "KWWWWWWWWWCSWWWWWWWCSSK",
    "KSWWWWWWWCSSWWWWWWCSSK.",
    ".KSSWWWCCSSSCCCCCSSSK..",
    "..KSSSSSSSSSSSSSSSSK...",
    "...KKSSSKKKKSSSSSKK....",
    ".....KKK....KKKKK......"
  ] };

  const back = { x: 31, y: 3, rows: [
    ".......KKKKK..........",
    "....KKKCCCCCKKK.......",
    "...KWWWWWWWWWCCK......",
    "..KWWWWWWWWCCCCCKK....",
    ".KWWWWWWWWWWWWWWCCK...",
    ".KWWWWWWWWWWWWWWWCCK..",
    "KWWWWWWWWWWWWWWWWWCCK.",
    "KSWWWWWWWWWWWWWWWWWCK.",
    "KSWWWWWWWWWWWWWWWWWCSK",
    ".KSWWWWWWWCCCCCWWWWWSK",
    ".KSSWWSWWWWWWWWWCCWWSK",
    "..KSSSWWWWWWWWWWWCCSK.",
    "...KKWWWWWWWWWWWWWCCK.",
    "....KWWWWWWWWWWWWWCCK.",
    "...KWWWWWWWWWWWWWWWCSK",
    "...KSWWWWWWWWWWWWWCCSK",
    "...KSWWWWWWWWWWWWWCCSK",
    "....KSWWWWWWWWWWWCCSK.",
    "....KSSWWWWWWWWWCCSSK.",
    ".....KSSSSCCCCCSSSSK..",
    "......KKSSSSSSSSSKK...",
    "........KKSSSSSKK.....",
    "..........KKKKK......."
  ] };

  const red = { x: 1, y: 24, rows: [
    "........KK...",
    ".......KVVK..",
    "......KVVVK..",
    ".....KVVVK...",
    "....KVVVK....",
    "...KVVVK.....",
    "...KVVK......",
    "...KVVK......",
    "...KVVVK.....",
    "....KVVK.....",
    "..KKKEEEKK...",
    ".KRRRRRRREK..",
    ".KRPWWPPREEK.",
    "KRRPWWPPRREK.",
    "KRRPPPPPRREMK",
    "KRRRRRRRRREMK",
    "KMRRRRRRREEMK",
    ".KRRRRRRREMK.",
    ".KMMMEEEMMMK.",
    "..KMMMMMMMK..",
    "...KKMMMKK...",
    ".....KKK....."
  ] };

  const nut = { x: -2, y: -2, rows: [
    "VV...",
    "VULLV",
    "VUUUV",
    "VVVV.",
    "..VV."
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
    const k = (t + 34) % 60;
    const fill = pulse(k, 3, 20, 48, 57);
    const garnish = pulse(k, 19, 28, 45, 53);
    stretch(back, 37, 18, .55 + .45 * fill, .55 + .45 * fill, Math.round(2 * fill), -Math.round(3 * fill));
    paint(roll);
    stretch(cream, 12, 34, .6 + .4 * fill, .6 + .4 * fill, -Math.round(3 * fill), Math.round(2 * fill));
    if (garnish) {
      const y = -Math.round(15 * (1 - garnish));
      stretch(red, 7, 39, garnish, garnish, -2, y + 1);
      for (const [u, v] of [[10, 34], [14, 42], [42, 3], [49, 9], [51, 17]]) paint(nut, u, v + y);
    }
    return canvas;
  };
})();
return cannoli_16bit;
},
function(){
const iceyacht_16bit = (() => {
  // 氷上のそり帆船　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", G: "#ffbf2f", Y: "#fff28a", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff",
    o: "#ff6b22"
  };

  const runner = { x: 2, y: -3, rows: [
    "..............................KKK....................",
    ".............................KGGGK...................",
    "............................KYYYGGK..................",
    "...........................KHYYYGGHK.................",
    "...........................KHYYYGGHK.................",
    "...........................KHHGGGHHK.................",
    "............................KHHHHHK..................",
    ".............................KHHHBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK..................",
    ".............................KBASBK.............KK...",
    ".............................KBASBK..........KKKaaK..",
    ".............................KBASBK.......KKKaaabbK..",
    ".............................KBASBK.....KKaaaabbbbaK.",
    ".............................KBASBK..KKKaaabbbccbbaK.",
    ".............................KBASBKKKaaaabbccccbbaaK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKBASBaaaabbcccccccbbaK..",
    ".KaaaaaaaaaaaaaaaaaaaaaaaaaaaaBSSBaabcccccccccbbaK...",
    ".KabbbbbbbbbbbbbbbbbbbbbbbbbbbBBBBcccccccccccbbaK....",
    ".KacccdddddddddddddddddddddddddBBccccccccccbbbaK.....",
    ".KabccddddddddddddddddddddddddYYYYYYcccccbbbbaaK.....",
    ".KabccccccccccccccccYYYYYYYYYYYYYYYYccbbbbbbaaK......",
    ".KabbccccccccccYYYYYYYYYYYYYYYYbbbbbbbbbbbbaaK.......",
    ".KaabbbbbbbbbbbYYYYYYbbbbbbbbbbbbbbbbbbbbbaaK......K.",
    "..KaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaDK.....KBK",
    "...KKaaabbbbbbbbbbaaaaaaaaaaaaaaaaKKKKDAADDDK....KBBK",
    ".....KKaaaaaaaaaaKKKKBKKKKKKKKKKKK...KDAADDDK...KBBBK",
    ".......KDAADDDKKK..KBBK..........KKKKKDAADDDKKKKBBWBK",
    ".KKKKKKKDAADDDKKKKKBCBK.........KBBBBBDDDDDDBBBBWWBBK",
    "KBBBBBBBDDDDDDBBBBBCBK..........KBWWWWWWWWWWWWWWWWBK.",
    "KBCCCCCCCCCCCCCCCCCCBK..........KWWWWWWWWWWWWWWWWBK..",
    ".KCCCCCCCCCCCCCCCCCBBK.........KBBBBBBBBBBBBBBBBBK...",
    ".KBBBBBBBBBBBBBBBBBBK..........KBBBBBBBBBBBBBBBBK....",
    ".KBBBBBBBBBBBBBBBBKK............KKKKKKKKKKKKKKKK.....",
    "..KKKKKKKKKKKKKKKK..................................."
  ] };

  const sail = { x: 3, y: 0, rows: [
    "............................K.",
    "...........................KBK",
    "..........................KBBK",
    "..........................KBBK",
    ".........................KBABK",
    "........................KBAABK",
    ".......................KBBWABK",
    ".......................KBWWABK",
    "......................KBWWWABK",
    ".....................KBAWCWABK",
    "....................KBBWWCWABK",
    "....................KBWWWCWABK",
    "...................KBWWWoCWABK",
    "..................KBAWWoCCWABK",
    ".................KBBWWoJCCWABK",
    ".................KBWWooWCCWABK",
    "................KBWWoGGWCCWABK",
    "...............KBAWoGGGCCCWABK",
    "..............KBBWoGGGWCCCWABK",
    ".............KBBWoGGGWWCCWWABK",
    "............KBBWoGGGJJJJJJWABK",
    "............KBWooGGooooooWWABK",
    "...........KBAooooooooooCWWABK",
    "..........KBAJJJJJJJoooCCWWABK",
    ".........KBAWWWWWWJooWCCCWWABK",
    "........KBAWWWWWWJooWWCCCWWABK",
    ".......KBAWWWWWWJooWWCCCCWWABK",
    "......KBAWWWWWWJooWWWCCCCWWABK",
    ".....KBAAWWWWWJoWWWWWCCCCWWABK",
    "....KBAAWWWWWJoWWWWWWWWWWWWABK",
    "...KBAAWWWWWJWWWWWWWWWAAAAAABK",
    "..KBAAWWWWWWAAAAAAAAAAAAAAAABK",
    ".KBAAAAAAAAAAAAAAAAAAAAAAAAABK",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const jib = { x: 35, y: 5, rows: [
    ".K..............",
    "KSK.............",
    "KSSK............",
    "KSSK............",
    "KSCSK...........",
    "KSWCK...........",
    "KSWWSK..........",
    "KSWWCSK.........",
    "KSWWWCK.........",
    "KSWWWWSK........",
    "KSWWWWCSK.......",
    "KSWWWWWCK.......",
    "KSWWWWWWSK......",
    "KSWWWWWWCK......",
    "KSWWWWWWWSK.....",
    "KSWWWWWWWCSK....",
    "KSWWWWWWWWCK....",
    "KSWWWWWWWWWSK...",
    "KSWWWWWWWWWCSK..",
    "KSWWWWWWWWWWCK..",
    "KSWWWWWWWCCCCSK.",
    "KSWWWCCCCCCCCCK.",
    "KSCCCCCCCCCCSSSK",
    "KSCCCCCCSSSSSKK.",
    "KSCCSSSSSSKKK...",
    "KSSSSSKKKK......",
    "KSSKKK..........",
    ".KK............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const wind = .5 + .5 * Math.sin(a);
    const h = Math.round(Math.sin(a * 3));
    paint(runner, 0, h);
    stretch(sail, 31, 32, .82 + .27 * wind, 1, 0, h);
    bend(jib, (i, y) => wind * Math.sin(i / 8) * 3, h);
    for (let j = 0; j < 7; j++) {
      const k = (t + 2 * j) % 12;
      const x = 12 - k * 2 + Math.round(k * .65);
      const y = 49 - Math.round((3 + j % 4) * wind * Math.sin(k * Math.PI / 12));
      stroke(x, y, x + 2, y, 2, j % 2 ? "n" : "d");
      dot(x, y - 1, "W");
    }
    return canvas;
  };
})();
return iceyacht_16bit;
},
function(){
const lotuspod_16bit = (() => {
  // 蓮の実のシャワー　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", C: "#daeaff",
    Y: "#fff28a", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55"
  };

  const lotus = { x: 7, y: 11, rows: [
    "......KKKKK...................................",
    ".....KVVVVVK..................................",
    ".....KNNNVVK..................................",
    ".....KNNNVVK..................................",
    ".....KNNNVVK..................................",
    "....KVNNNVVK..................................",
    "....KVNNNVVK..................................",
    "....KNNNNVVK..................................",
    "....KNNNNVVK..................................",
    "....KNNNVVK...................................",
    "....KNNNVVK...................................",
    "....KNNNVVK...................................",
    "....KNNNVVK...................................",
    "...KVNNNVVK...................................",
    "...KVNLNVVK...................................",
    "...KVNLNVVK...................................",
    "...KNNLNVVK...................................",
    "...KNNLNVK............KKKKKKK.................",
    "...KNLNVVK......KKKKKKNNNNNNNKKKKKK...........",
    "...KNLNVVK....KKNNNNNUUUUUUUUUNNNNNKK.........",
    "...KNLNVVK.KKKNNLLLYYLLLLLLLLLLLLLUNNK........",
    "..KVNLNVVKKNNUULYYYLLLLLLLLLLLLLLUUKK.........",
    "..KVNLNVVKNUULYYLLLLLLLLLLLLLLLLUUK...........",
    "..KVNLNVVNUULLLLLLLLLLLLLLLLLLUUKK............",
    "..KVNLNVNUULLLLLLLLLLLLLLLLLLUUK..............",
    "..KVNLNNULLLLLLLLLLLLLLLLLLLNKK...............",
    "..KNLNNULLLLLLLLLLLLLLLLLLNKK...KKKKKKKKKKKKK.",
    "..KNLNNUUUUUUUUULLLLLLNNNLLLLKKKNNNNNNNNNNNUNK",
    ".KVNLNNUUUUUUUUUUUNNNNUNUNUUULLLLLLLLUUUUUUUNK",
    ".KVNLNNNUUUUUNNNNNUUUUUNUUNNUUUUUUUUULLLLLUNNK",
    ".KVNNNVNNUNNNUUUUUUUUUNUUUUUNUUUUUUUUUUUUUNNVK",
    ".KVNNNVNNNUUUUUUUUUUUNUUUUUUUNUUUUUUUUUUUNNNK.",
    ".KVNNNVVNNNUUUUUUUUUNUUUUUUUUUNNUUUUUUUUNNNVK.",
    ".KVNNVVUVNNNNUUUUUUUNUUUUUUUUUUUNUUUUUNNNNVK..",
    ".KVVUUUUUVNNNNNNUUUNUUUUUUUUUUUUUNUNNNNNNVK...",
    ".KVVUUUUVVVNNNNNNNNNNUUUUUUUUUNNNNNNNNNNVK....",
    "KVVVVVVVVVVVVVNNNNNNNNNNNNNNNNNNNNNNNVVVK.....",
    "KVVVVVVVKKKKKKVVNNNNNNNNNNNNNNNNNNNVVKKK......",
    "KVNNNVVK......KKVVVVVVNNNNNNNVVVVVVKK.........",
    "KVNNNVVK........KKKKKKVVVVVVVKKKKKK...........",
    "KVNNNVK...............KKKKKKK.................",
    "KVNNNVK.......................................",
    "KVVVVVK.......................................",
    "KVVVVVK.......................................",
    ".KKKKK........................................"
  ] };

  const pod = { x: -2, y: -1, rows: [
    "............KKKKKKK............",
    "........KKKKLLLLLLLKKKK........",
    "......KKLLLYYYVVVLLLLLLKK......",
    "....KKLYYYYYYVVVVVYYLLLLLKK....",
    "...KLYYYYYYYVVNNNVVYYYLLLLLK...",
    "..KLYYYVVVYYYVNNNVYYYVVVLLLLK..",
    ".KUYYYVVVVVYYYVVVYYYVVVVVLLLUK.",
    ".KLYYVVNNNVVYVVVYYYVVVVVVVLLLK.",
    "KULYYYVNNNVYVVVVVYYYVVVVVLLLLUK",
    "KULLYYYVVVYVVUUUUVYYYVVVLVLLLUK",
    "KUULLYYYYVYYVUUUUYYYYYLLVVVLUUK",
    "KVULLLLYVVVYYVVVYYVVVLLVVVVVUVK",
    ".KUULLLVVVVVYYYYLVVVVVLLVVVUUK.",
    ".KVUUULLVVVLLLLLVVVVVVVLLVUUVK.",
    "..KVUUUULVLLLLLLLVVVVVLUUUUVK..",
    "...KVVUUUUUULLLLLLVVVUUUUVVK...",
    "...KVVVVUUUUUUUUUUUUUUUVVVK....",
    "....KVVVVVVVUUUUUUUVVVVVVK.....",
    "....KVVNVVVVVVVVVVVVVVVNVK.....",
    ".....KVVNUULVVVVVVVUNNNNK......",
    "......KVNNULLLUUNUUUNNNVK......",
    ".......KVNNULLUUNUUNNNNK.......",
    "........KVNNUUUUNUUNNNVK.......",
    ".........KVVNUUUNNNNNVK........",
    "..........KVVNNNNNNVKK.........",
    "...........KKVVNNVVK...........",
    ".............KKVVKK............",
    "...............KK.............."
  ] };

  const seed = { x: -4, y: -5, rows: [
    "...KKK...",
    "..KBBBK..",
    ".KSSSBBK.",
    ".KSCCBBK.",
    "KKSSSBBKK",
    "KKBBBBBKK",
    "KKBBBBBKK",
    ".KKBBBKK.",
    ".KKKKKKK.",
    "..KKKKK..",
    "...KKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 8, 1, 1);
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
    const t = frame % 72;
    const lean = pulse(t, 4, 17, 32, 48);
    paint(lotus);
    tilt(pod, 13, 22, .54 * lean);
    for (let j = 0; j < 2; j++) {
      const age = t - 15 - j * 7;
      if (age < 0) {
        const a = .54 * lean, u = 7 - 4 * j, v = -16 + 6 * j;
        paint(seed, 13 + Math.round(u * Math.cos(a) - v * Math.sin(a)), 22 + Math.round(v * Math.cos(a) + u * Math.sin(a)));
      } else if (age < 38) {
        const f = Math.min(1, age / 18);
        const hop = Math.max(0, age - 18);
        const x = Math.round(26 - j * 6 + f * 11 + hop * .33);
        const y = Math.round(12 + j * 4 + (21 - j * 3) * f * f - 12 * Math.sin(f * Math.PI)
          - Math.abs(Math.sin(hop * Math.PI / 9)) * (8 - .4 * hop));
        tilt(seed, 0, 0, age * .31, x, y);
      } else {
        const size = Math.min(1, (age - 37) / 9);
        stretch(seed, 0, 0, size, size, 20 - 4 * j, 6 + 6 * j);
      }
    }
    return canvas;
  };
})();
return lotuspod_16bit;
},
function(){
const pincushion_16bit = (() => {
  // 針山のまち針　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", C: "#daeaff", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const cushion = { x: -1, y: 16, rows: [
    "...............KKKK........KKKK....................",
    "..............KKKKKKKKKKKKKKKKKK...................",
    "..............KKVVKKKKKKKKKKVVKK...................",
    "..............KKKVVVVVKUUUVVUVKKK..................",
    "...............KKKVVUUUUUUUUUVVKK..................",
    "..............KKKKKVVVUUUUUVUUVKKKKKK..............",
    "...........KKKKKKVVVVVUUUUUVUUVVKKKKKKKK...........",
    ".........KKKKKKVVVUUUVVUUUVVUUUUVVVVKKKKK..........",
    ".......KKKKKRVVVUUUUUUVVVVVUUUUUUUUVVVVKKKK........",
    "......KKKKRRPPPPPPPVVVVVVVUUUVVVVVVRRRREKKKK.......",
    ".....KKKRRPPPPPPPPPPPVVVVVUUUVRRRRRRRRRRREKKKK.....",
    "....KKKRRPPPPPPPPPVVVVEEVVVUVVRRRRRRRRRRRREKKKK....",
    "...KKKRRPPPPPPPPVVMMEEPPPVVUVMMRRRRRRRRRRRREEKKK...",
    "..KKKRRRPPPPPPPMMMEEEPPPPPVVVEMMMRRRRRRRRRRREEKKK..",
    "..KKRRRRPWWPPMMMEEEPPPPPPPPVPEEMMMRRRRRRRRRRREEKK..",
    ".KKKRRRRWWWMMMEEEEPPPPPPPPPPRREEMMMRRRRRRRRRREEKKK.",
    ".KKERRRWWWPMEEEEPPPPPPPPPPPRRREEEMMRRRRRRRRRREEEKK.",
    "KKKRRRWWWRMMEEEPPPPPPPPPPRRRRRREEMMMRRRPPRRRRREEKKK",
    "KKERRRWWRRMEEEERPPPPPRRRRRRRRRREEEMMRRRPPPRRRREEEKK",
    "KKERRRRRRMMEEERRRRRRRRRRRRRRRRRREEMMMRRRPPRRRREEEKK",
    "KKEERRRRRMMEERRPPPRRRRRRRRRRRRRREEMMMRRRPPPRREEEEKK",
    "KKEERRRRMMEEERRPPPRRRRRRRRRRRRRREEMMMMRRRPPRREEEEKK",
    "KKEERRRRMMEERRRPPPRRRRRRRRRRRRRREEEMMMRRRPPRREEEEKK",
    "KKMEERRRMEEERRRRRRRRRRRRRRRRRRRRREEMMMRRRRRREEEEMKK",
    "KKKEEERRMEEERRRRRRRRRRRRRRRRRRRRREEMMMRRRRREEEEEKKK",
    ".KKMEEERRMEEERRRRRRRRRRRRRRRRRRRREEMMMRRRREEEEEMKK.",
    ".KKKEEEERMEEERRRRRRRRRRRRRRRRRRRREEMMRRRREEEEEEKKK.",
    "..KKMEEEEMMEERRRRRRRRRRRRRRRRRRRREMMMRREEEEEEEMKK..",
    "..KKKMEEEMMEERRRRRRRRRRRRRRRRRRRREMMMEEEEEEEEMKKK..",
    "...KKKMMEEMMEEERRRRRRRRRRRRRRRRREEMMMEEEEEEMMKKK...",
    "....KKKKMEEMEEEEEEEERRRRRRRRREEEEEMMEEEEEEMKKKK....",
    ".....KKKKMMEEEEEEEEEEEEEEEEEEEEEEMMEEEEEMMKKKK.....",
    ".......KKKKMMEEEEEEEEEEEEEEEEEEEEMEEEEMMKKKK.......",
    "........KKKKKMMMEEEEEEEEEEEEEEEEMEEMMMKKKKK........",
    "..........KKKKKKMMMMMEEEEEMMMMMMMMMKKKKKK..........",
    "............KKKKKKKKKMMMMMMMMMKKKKKKKKK............",
    "...............KKKKKKKKKKKKKKKKKKKKK...............",
    "....................KKKKKKKKKKK...................."
  ] };

  const yellowPin = { x: 0, y: 2, rows: [
    ".....KKK..........",
    "..KKKOOOKK........",
    ".KGGGGGGGOK.......",
    ".KGYWWYYGOOK......",
    "KGGYWWYYGGOK......",
    "KGGYYYYYGGOHK.....",
    "KGGGGGGGGGOHK.....",
    "KHGGGGGGGOOHK.....",
    ".KGGGGGGGOHK......",
    ".KHHHOOOHHHK......",
    "..KHHHHHHHK.......",
    "...KKHHHWCBK......",
    ".....KKBWCBK......",
    ".......KWCBK......",
    ".......KCWCBK.....",
    ".......KBWCBK.....",
    "........KCWBK.....",
    "........KCWCBK....",
    "........KBWCBK....",
    ".........KCWCBK...",
    ".........KBWCBK...",
    "..........KWCBK...",
    "..........KCWCBK..",
    "..........KBWCBK..",
    "...........KCWBK..",
    "...........KCWCBK.",
    "...........KBCCBK.",
    "............KCCCBK",
    "............KBCCBK",
    ".............KCCBK",
    ".............KBBBK",
    "..............KKK."
  ] };

  const bluePin = { x: 18, y: -1, rows: [
    ".....KKK.....",
    "..KKKbbbKK...",
    ".KcccccccbK..",
    ".KcdnnddcbbK.",
    "KccdnnddccbK.",
    "KccdddddccbaK",
    "KcccccccccbaK",
    "KacccccccbbaK",
    ".KcccccccbaK.",
    ".KaaabbbaaaK.",
    "..KaaaaaaaK..",
    "...KKaaaKK...",
    "....KWCBK....",
    "....KWCBK....",
    "....KWCBK....",
    "....KWCBK....",
    "....KWCBK....",
    "....KWCBK....",
    "....KWCBK....",
    "....KWCBK....",
    "....KWCBK....",
    "....KWCBK....",
    "....KCCBK....",
    "....KCCBK....",
    ".....KKK....."
  ] };

  const greenPin = { x: 33, y: 5, rows: [
    "...........KKK.....",
    "........KKKNNNKK...",
    ".......KUUUUUUUNK..",
    ".......KULWWLLUNNK.",
    "......KUULWWLLUUNK.",
    "......KUULLLLLUUNVK",
    "......KUUUUUUUUUNVK",
    "......KVUUUUUUUNNVK",
    ".......KUUUUUUUNVK.",
    ".......KVVVNNNVVVK.",
    "........KVVVVVVVK..",
    "........KWCVVVKK...",
    ".......KWCCBKK.....",
    ".......KWCBBK......",
    "......KWCCBK.......",
    "......KWCBBK.......",
    ".....KWCCBK........",
    "....KWCCBBK........",
    "....KWCBBK.........",
    "...KWCCBK..........",
    "...KWCBBK..........",
    "..KWCCBK...........",
    "..KWCBBK...........",
    ".KWCCBK............",
    ".KWCBBK............",
    "KWCCBK.............",
    "KCCBBK.............",
    "KBBBK..............",
    ".KKK..............."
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
    const thrust = pulse(t, 9, 18, 38, 55);
    const hit = pulse(t, 16, 19, 20, 26);
    const y = Math.round(3 * hit);
    paint(bluePin, 0, y);
    stretch(cushion, 24, 51, 1 + .025 * hit, 1 - .1 * hit);
    paint(yellowPin, 0, y);
    const shake = Math.sin((t - 17) * Math.PI / 2) * pulse(t, 16, 18, 19, 31);
    const x = Math.round(5 * (1 - thrust));
    const h = y - Math.round(10 * (1 - thrust));
    tilt(greenPin, 35, 30, .14 * shake, x, h);
    return canvas;
  };
})();
return pincushion_16bit;
},
function(){
const walljump_16bit = (() => {
  // 壁を蹴って跳ぶ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a"
  };

  const wall = { x: 39, y: -1, rows: [
    "..KKKKKKKKKKK..",
    ".KDBBBBBBBBBDK.",
    "KDAAAAAAAAAAADK",
    "KDCCSSSSSSSSBDK",
    "KDCCSSSSDSSSBDK",
    "KDCCSSSSSDSSBDK",
    "KDCCSSSSSSDSBDK",
    "KDCCSSSSSSSSBDK",
    "KDCCSSSSSSSSBDK",
    "KDBSSSSSSSSBBDK",
    "KDDBBBBBBBBBDDK",
    ".KDDDDDDDDDDDK.",
    ".KDBBBBBBBBBDK.",
    "KDAAAAAAAAAAADK",
    "KDCCSSSSSSSSBDK",
    "KDCCSSSSSSSSBDK",
    "KDCCSSSSSSSSBDK",
    "KDCCSSSSBBBSBDK",
    "KDCCSSBBBBBSBDK",
    "KDCCSSBBBSSBBDK",
    "KDDBBBBBBBBBDDK",
    ".KDDDDDDDDDDDK.",
    ".KDBBBBBBBBBDK.",
    "KDAAAAAAAAAAADK",
    "KDCCSSSSSSSSBDK",
    "KDCCSSSSSSSSBDK",
    "KDCCSSSSSSSSBDK",
    "KDCCSSSSSSSSBDK",
    "KDSSSSSSSSSSBDK",
    "KDBSSSSSSSSBBDK",
    "KDDBBBBBBBBBDDK",
    ".KDDDDDDDDDDDK.",
    ".KDBBBBBBBBBDK.",
    "KDAAAAAAAAAAADK",
    "KDCCSSSSSSSSBDK",
    "KDCCSSSSSSDSBDK",
    "KDCCSSSSSDSSBDK",
    "KDCCSSSSDSSSBDK",
    "KDCCSSSDSSSSBDK",
    "KDCCSSSSSSSSBDK",
    "KDCCSSSSSSSBBDK",
    "KDDBBBBBBBBBDDK",
    ".KDDDDDDDDDDDK.",
    ".KDBBBBBBBBBDK.",
    "KDAAAAAAAAAAADK",
    "KDCCSSSSSSSSBDK",
    "KDCCSSSSSSSSBDK",
    "KDCCSSSSAAAABDK",
    "KDCCSSSSAAAABDK",
    "KDCCSSSSSSSSBDK",
    "KDCCSSSSSSSBBDK",
    "KDDBBBBBBBBBDDK",
    ".KDDDDDDDDDDDK.",
    "..KKKKKKKKKKK.."
  ] };

  const arrow = { x: 1, y: 0, rows: [
    ".KKKK..............................",
    "KHHHHKKKKKK........................",
    "KHGGGHHHHHHKKKKKKK.................",
    "KHGYYYYGGGGHHHHHHHKKKK.............",
    "KHGYYYYYYYYYYGGGGHHHHHK............",
    ".KHYYYYYYYYYYYYYYGGGHK.............",
    ".KHGYYYYYYYYYYYGGGGHK..............",
    ".KHGYYYYYYYGGGGGGGHK...............",
    ".KHGYYYYYGGGGGGGGHK................",
    ".KHGYYYYGGGGGGGGHK.................",
    ".KHGYYYYGGGGGGGHHHK................",
    "..KHYYYYGGGGGGHGGHHK...............",
    "..KHGYYGGGGGGHYGGGHHK..............",
    "..KHGYYGGGGGHYYYGGGHHK.............",
    "..KHGYGGGGGHHGYYYGGGHHK............",
    "..KHGYGGGGHKHHGYYYGGGHHK...........",
    "..KHGGGGGHK.KHHGYYYGGGHHK..........",
    "..KHHGGGHK...KHHGYYYGGGHHK.........",
    "...KHGGHK.....KHHGYYYGGHHHK........",
    "...KHGHK.......KHHGYYYGGHHHK.......",
    "...KHHK.........KHHGYYYGGHHHK......",
    "...KHK...........KHGGYYYGGHHHK.....",
    "....K.............KHGGYYYGGHHHK....",
    "...................KHGGYYYGGHHHK...",
    "....................KHGGYYYGGHHHK..",
    ".....................KHGGYYYGGHHHK.",
    "......................KHGGYYYGGHHHK",
    ".......................KHGGYYYYGGHK",
    ".....................KKHHHYYYYYGGHK",
    "...................KKHHHYYYYYGGGGHK",
    ".................KKHHHYYYYYGGGGGGHK",
    "..............KKKHHGYYYYYGGGGGGHHHK",
    "............KKHHHGYYYYYGGGGGGHHHKK.",
    "..........KKHHHYYYYYYGGGGGGHHHKK...",
    "........KKHHHYYYYYYGGGGGGHHHKK.....",
    "......KKHHGYYYYYGGGGGGHHHHKK.......",
    "....KKHHGYYYYYGGGGGGHHHHKK.........",
    "..KKHHGYYYYYGGGGGGHHHHKK...........",
    ".KHHGYYYYYGGGGGGHHHKKK.............",
    ".KGYYYYYGGGGGHHHHKK................",
    ".KGYYYGGGGGHHHHKK..................",
    ".KGGGGGGGHHHHKK....................",
    ".KGGGGGHHHHKK......................",
    ".KHHHHHHHKK........................",
    "..KKKKKKK.........................."
  ] };

  const boot = { x: -1, y: -1, rows: [
    "..KKKKKKKKKKKKK...........",
    ".KHOOOOOOOOOOOHK..........",
    "KHYYYYYYYYYYYYYHK.........",
    "KHGGGGGGGGGGGGOHK.........",
    "KHOGGGGGGGGGGOOHK.........",
    "KHHOOOOOOOOOOOHHK.........",
    ".KHHHHHHHHHHHHHK..........",
    ".KMERRRRRRRREEMK..........",
    ".KMERRRRRRRREEMK..........",
    ".KMERRRRRRRREEMK..........",
    ".KMHYYYYYYYYYYHK..........",
    ".KMHYYYYYYYYYYHMKKK.......",
    ".KMHHHHHHHHHHHHMMMMKK.....",
    ".KMERRRRRRRRRRREEEEMMK....",
    ".KMERPPRRRRRRRRRRRREEMK...",
    ".KMERPPRRRRRRRRRRWWWEEMK..",
    ".KMERPPRRRRRRRRRRWWWRREMK.",
    ".KMERPPRRRRRRRRRRRRRRRREMK",
    ".KMERPPRRRRRRRRRRRRRRREEMK",
    ".KDTTTTTTTTTTTTTTTTTTTHDMK",
    "KDHJJJJJJJJJJJJJJJJJJJHHDK",
    "KDHJJJJJJJJJJJJJJJJJJJHHDK",
    "KDDHHHHHHHHHHHHHHHHHHHHDDK",
    ".KDDDDDDDDDDDDDDDDDDDDDDK.",
    "..KKKKKKKKKKKKKKKKKKKKKK.."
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
    const t = frame % 56;
    const run = pulse(t, 3, 15, 16, 37);
    const t2 = pulse(t, 16, 30, 34, 50);
    paint(arrow);
    paint(wall);
    const x = Math.round(2 + 14 * run - t2 * 2);
    const y = Math.round(29 - 6 * run - t2 * 26);
    tilt(boot, 11, 12, -.25 * run + .44 * t2, x, y);
    if (t > 14 && t < 23) {
      shine(39, 35, 7 - Math.abs(t - 18), "Y");
      shine(36, 41, 2);
    }
    return canvas;
  };
})();
return walljump_16bit;
},
function(){
const bugreport_16bit = (() => {
  // 不具合を報告　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce"
  };

  const board = { x: 1, y: -1, rows: [
    "...................KKKKK...................",
    ".................KKBBBBBKK.................",
    "................KAAAAAAABBK................",
    "...............KACCCKKKAABBK...............",
    "..............KACCCKFFFKAABK...............",
    ".....KKKKKKKKKKAACKFFFFFKABDKKKKKKKKKK.....",
    "....KJJJJJJJJBBAAAAKFFFKAABDBBJJJJJJJJK....",
    "...KJIIIIIIIBAADAAAAKKKAABBDAABIIIIIIIJK...",
    "..KJOOSSSSSDSSSSDAAAAAAABBDSSSBDSSSSSOJJK..",
    ".KJOOSWCCCCDSSWWWWWWAAAAAAAAASBDCCCCWSOJJK.",
    "KHOOBACCCCCDSSWWWWWWAAAAAAAAASBDCCCCCSBOJHK",
    "KHOOBCCCWWWDSSAAAAAAAAAAAAAAASBDWWCCCCBOJHK",
    "KHOOBCCWWWWDBSAAAAAAAAAAAAAAABBDWWWCCCBOJHK",
    "KHOOBCWWWWWWDBBBBBBBBBBBBBBBBBDWWWWWCCBOJHK",
    "KHOOBCWWWWWWWDDDDDDDDDDDDDDDDDWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWAAAAAAAAAAAAAAAAAAWWWWWWWWWCCBOJHK",
    "KHOOBCWWWAAAAAAAAAAAAAAAAAAWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWSSSSSSSSSSSSSSSSWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWSSSSSSSSSSSSSSSSWWWWWWWWWWWCCBOJHK",
    "KHOOBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBOJHK",
    "KHOOBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCBOJHK",
    "KHOOBCCCWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBOJHK",
    "KHOOBACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSBOJHK",
    "KHJOBSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSBJJHK",
    ".KHJOBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBJJHK.",
    "..KHJOBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBJJHK..",
    "...KHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHK...",
    "....KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const bug = { x: 11, y: 19, rows: [
    "........KKKKK........",
    "......KKDDDDDKK......",
    ".....KBBBBBBBDDK.....",
    "....KBBBBBBBBBDDK....",
    "...KBBBBBBBBBBBDK....",
    "...KBBBRRRRREBBDKK...",
    "...KBRRPPPRRRREEKK...",
    "..KRRPPPPMMMRRRREK...",
    "..KRPWWWPMKMPRRREEK..",
    ".KRRPWWWPMKMPRRRREMK.",
    ".KRRPKPPPMKMPRRRREEK.",
    ".KRRKKKPPMKMRRRRREEK.",
    "KMRKKKKKPMKMRRRRREEMK",
    "KMRRKKKRRMKMRRRKREEMK",
    "KMERRKRRRMKMRRKKKEEMK",
    ".KMRRRRRRMKMRKKKKKMK.",
    ".KMEERRRRMKMRRKKKEMK.",
    ".KMMEEERRMKMEEEKEMMK.",
    "..KMMEEEEMKMEEEEMMK..",
    "...KMMMMEMKMEMMMMK...",
    "....KKMMMMKMMMMKK....",
    "......KKMMMMMKK......",
    "........KKKKK........"
  ] };

  const warning = { x: -15, y: -14, rows: [
    "...............KKKK.............",
    "..............KHHHHK............",
    ".............KHOOOHHK...........",
    ".............KOGGGOHK...........",
    "............KHGYYYGHHK..........",
    "...........KHOGYYYYOHK..........",
    "...........KHGYYYYYGHHK.........",
    "..........KHOGYYYYYYOHK.........",
    "..........KOGYYDDDYYGHHK........",
    ".........KHOGYDDKDDYYOHK........",
    "........KHOGYYDKKKDYYGOHK.......",
    "........KOOGYYDKKKDYYYOHK.......",
    ".......KHOGYYYDKKKDYYYGOHK......",
    "......KHOOGYYYDKKKDYYYYOHHK.....",
    "......KHOGFFYYDKKKDYYYYGOHK.....",
    ".....KHOGFFFYYDKKKDYYYYYOHHK....",
    "....KHOOGFFYYYDDKDDYYYYYGOHK....",
    "....KHOGFFFYYYYDDDYYYYYYYOOHK...",
    "...KHOOGFFYYYYYYYYYYYYYYYGOHK...",
    "...KOOGFFFGGGGGKKKGGGGGGGGOOHK..",
    "..KHOOFFFGGGGGKKKKKGGGGGGGGOHK..",
    ".KHOOGFFGGGGGGKKKKKGGGGGGGGOOHK.",
    ".KHOOFFFGGGGGGGKKKGGGGGGGGGGOHK.",
    "KHOOGFFGGGGGGGGGGGGGGGGGGGGGOOHK",
    ".KHOOOOOOOOOOOOOOOOOOOOOOOOOOHK.",
    ".KHHOOOOOOOOOOOOOOOOOOOOOOOOHHK.",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 6, y + 10, 1, 1);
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
    const t = frame % 48;
    paint(board);
    const step = Math.round(2 * Math.sin(t * Math.PI / 4));
    for (const s of [-1, 1]) for (let j = 0; j < 3; j++) {
      const x = 21 + 11 * s;
      const y = 26 + j * 6;
      stroke(21 + s * 5, y, x, y + (j === 1 ? -step : step) * s, 3, "K");
    }
    stroke(20, 23, 15 + step, 20, 2, "K");
    stroke(22, 23, 27 + step, 20, 2, "K");
    paint(bug);
    const size = pulse((t + 24) % 48, 12, 17, 38, 44);
    const pop = pulse((t + 24) % 48, 15, 17, 18, 22);
    stretch(warning, 0, 0, size + .15 * pop, size + .15 * pop, 38, 15);
    return canvas;
  };
})();
return bugreport_16bit;
}
]);
