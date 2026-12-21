window.pixelBatch("631-16bit",[
function(){
const hatmaker_16bit = (() => {
  // 帽子仕立て職人　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", s: "#f39964", t: "#ffdab3"
  };

  const maker = { x: -3, y: -2, rows: [
    "...............KKKKKKKKKKKKKK..................",
    "...........KKKKKKKKKKKKKKKKKKKK................",
    "........KKKKKKKKHHHHHJJJJJJJKKKKK..............",
    ".....KKKKKKKJJJJJHHOOOOOOOOOJJKKKK.............",
    "....KKKKKOOOOOOOOOOOOOOOOOOOOOJJKKK............",
    "...KKKOOOTTTTTTTOOOOOOOOOOOOOOOJJKKKK..........",
    "..KKKOOOOTTTTTTTOOOOOOOOTTTOOOOJJJKKKK.........",
    ".KKKOOOOOTTTTTTHOOOOOTTTTTTOOOOOOOOJKKK........",
    ".KKOOOOOOOOOOOOHOOOOOTTTTOOOOTTTTTOJJKK........",
    "KKKOOOOHOOOOOOOHOJJJOOOOOOOOOTTTTTOOJKKK.......",
    "KKOOOOOOHOOOOJJJJJJJOOOOOOOOOTTTTTOOJHKK.......",
    "KKOOOOOOOHJJJJJJJJHOOHHOOOOOOOOOOOOOJHKK.......",
    "KKOOOOOOOOJJJJHHHHHHHHJJJJJHOOOOOOOJJHKK.......",
    "KKHOOOOOOOOOHHHHHHHHHHHHHHHHOOOOOOOJHKKK.......",
    "KKHOOOOOOOOHHHHHDDDHHtHHHHHtHHHDDDHHHKK........",
    "KKHJOOOOOHHHHHDDDDDDDttttttttDDDDDDDKKK........",
    "KKKHJOOOOHHHHDDDHWHDDDttttttDDDHHHDDDKKK.......",
    ".KKHHJOOOOHHDDHHWtHttDDttttDDttWttttDDKK.......",
    ".KKHHHJJJJHHDDHWttKKtDDttttDDtWtKKttDDKKK......",
    ".KKKHHHJJJJDDHWttKWWKtDKKKKKtWtKWWKttDDKK......",
    "..KKHHHHHHHDDWtttKWWKtDKKKKKWttKWWKttDDKK......",
    "..KKHHttHHHDDHtttKKKKtDDttDDtttKKKKtsDDKK......",
    "..KKKHttttttDDtttKHHKDDtPPPDDttKHHKtDDKKK......",
    "...KKHttttttDDttttKKtDDPPPPPDtttKKttDDKK.......",
    "...KKKHttttttDDDtttDDDttPPPtDDDtttDDDKKK.......",
    "....KKKHtttsstDDDDDDDttttttttDDDDDDDKKK........",
    ".....KKKHHHsssttDDDttttHHttttttDDDKKKK.........",
    "......KKKHHHHssttttttttttHHtttttKKKKK..........",
    ".....KKKKSSSSSssstttttttttttttsHHHKK...........",
    "....KKKCCCCCAASSssssstttttsssTTTTHKKK..........",
    "...KKKCCCCCCCAASSHHHsssssEEEEETTTHSKKK.........",
    "..KKKACCWWWCCAAASSEEEEEEEEEEEEETTHSBKK.........",
    "..KKAACCWWWCCAAAASGEEEEEAEEEEETTTHHBKK.........",
    "..KKAAACCCCCAAAAASBGEEEHAHEEETTTTTHBKK.........",
    "..KKAAAAAAAAAAAAASBGGGGHAHTTTTTTTTHBKK.........",
    "..KKBAAAAAAAAAAASSBGGGGGHHTTTTTTTTHBKK.........",
    "..KKKBAAAAAAAAASSBGGGGGGHTTTTTTTTTHBKKKKKK.....",
    "...KKBBAAAAAAASSBBGGHHGGHTTTTTTTTTHBKKKKKKKK...",
    "...KKKBBBSSSSSBBBGGGHHGGHTTTTTTTTTHKKKsssKKKK..",
    "....KKKBBBBBBBBBGGGGGGGGHTTTTTTTTTHtttttttsKKK.",
    ".....KKKKKBBBGGGGGGGHHGGHTTTTTTTTTTtFFFFFtssKK.",
    "......KKKKKBGGGGGGGGHHGGHTTTTTTTTTttFFFFFttsKKK",
    ".........KKHGGGGGGGGGGGHHHTTTTTTTTttFFFFFttsHKK",
    ".........KKHGGGGGGGGGHHHBHTTTTTTTTtttttttttsHKK",
    ".........KKHHHHGGGGHHHKKBBHTTTTHHHHtttttttssHKK",
    ".........KKKBBBHHHHHKKKKBBBHHHHHKKKtttttttsHKKK",
    ".........KKKBBBBBBBDKKKKBBBBBBBDKKKHHHsssHHHKK.",
    ".........KKKBBBBBBBDKKKKBBBBBBBDKKKKHHHHHHHKKK.",
    ".........KKKBBBBBBBDKKKKBBBBBBBDKKKKKKHHHKKKK..",
    "........KKKHHHHHHHHHHKKKDBHHHHHHHHHHHKKKKKKK...",
    ".......KKKHJJJJJJJJJHHKKKHJJJJJJJJJJHHKKKK.....",
    ".......KKDJJJJJJJJJJJHDKDJJJJJJJJJJJJHDKK......",
    ".......KKDHJJJJJJJJJHHDKDHJJJJJJJJJJHHDKK......",
    ".......KKKDHHHHHHHHHHDKKKDHHHHHHHHHHHDKKK......",
    "........KKKDDDDDDDDDDKKKKKDDDDDDDDDDDKKK.......",
    ".........KKKKKKKKKKKKKK.KKKKKKKKKKKKKKK........",
    "..........KKKKKKKKKKKK...KKKKKKKKKKKKK........."
  ] };

  const hat = { x: 26, y: 16, rows: [
    "............KKKKKKK............",
    ".......KKKKKBBBBBBBKKKKK.......",
    "......KBBBBBDDDDDDDBBBBBK......",
    ".....KBBDDDDDDDDDDDDDDDBBK.....",
    "....KBBDSSSSSDDDDDDDDDDDBBK....",
    ".....KBBDDDDDDDDDDDDDDDBBKK....",
    ".....KKBBBBBDDDDDDDBBBBBDKK....",
    ".....KKDDBBBBBBBBBBDDDDDDKK....",
    ".....KKDDBBBBBBDDDDDDDDDDKK....",
    "......KKDBBBBBBDDDDDDDDDKK.....",
    "......KKDBBBBBBDDDDDDDDDKK.....",
    "......KKDDBBBBBDDDDDDDDDKK.....",
    "......KKDDBBBBDDDDDDDDDDKK.....",
    "......KKDDBBBBDDDDDDDDDDKK.....",
    "......KKDDBBBBDDDDDDDDDDKK.....",
    "......KKDDBBBBDDDDDDDDDDKK.....",
    "......KKMEEEEEEEEEEEEEEMKK.....",
    "......KMPPPPPPPPPPPPPPPPMK.....",
    "......KMRRRRRRRRRRRRRRREMK.....",
    "....KKKMERDDDDDDDDDDDREEMKK....",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDKK..",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    "KDDDBBBBBBBBBBBBDDDDDDDDDDDDDDK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKKKKKDDDDDDDDDDDKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".....KKKKKKKKKKKKKKKKKKKKK.....",
    "...........KKKKKKKKK..........."
  ] };

  const plume = { x: 30, y: 6, rows: [
    "...........K...",
    "..........KMK..",
    ".........KRMK..",
    ".......KKRRMK..",
    "......KMRRRMK..",
    ".....KMMRRRMMK.",
    "....KMMRRPPRMK.",
    "...KMMRRPPPRMK.",
    "...KMRRRPPRRMK.",
    "...KMRRPPPRRMK.",
    "..KMMRPPPRRMMK.",
    "..KMRRPPRRRMKMK",
    "..KMRPPPRRMMMMK",
    "..KMRPPFRRMMMK.",
    "..KMRRRFRMRMMK.",
    ".KMRRRFRRRMMK..",
    ".KMRRRFRRRMMK..",
    ".KMRRRFRRMMK...",
    ".KMRRRFRRMMK...",
    ".KMRRFRRMMK....",
    "..KRRFRRMK.....",
    "..KMRFRMK......",
    "..KMRFRK.......",
    "..KMFRK........",
    "..KMFRK........",
    "..KGGGK........",
    ".KYYYGGK.......",
    "KHYYYGGHK......",
    "KHYYYGGHK......",
    "KHHGGGHHK......",
    ".KHHHHHK.......",
    "..KHHHK........",
    "...KKK........."
  ] };

  const finger = { x: 21, y: 30, rows: [
    "....KKKKK.........",
    "..KKtttssK........",
    ".KtFFFFFtsK.......",
    "KttFFFFFttsKKKKKK.",
    "KttFFFFtttttttttHK",
    "KtttttttttttttttHK",
    "KHtttttHHHHHHHHHHK",
    ".KHHtttssHHKKKKKK.",
    "..KHHHHHHHK.......",
    "...KKHHHKK........",
    ".....KKK.........."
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
    const k = (t + 27) % 60;
    const insert = pulse(k, 3, 19, 50, 58);
    const trim = pulse(k, 24, 32, 36, 45);
    const x = -Math.round(9 * (1 - insert) + trim * 3);
    const y = -Math.round(8 * (1 - insert)) + Math.round(trim * 5);
    paint(maker);
    paint(hat);
    if (insert > 0) paint(plume, -Math.round(9 * (1 - insert)), -Math.round(8 * (1 - insert)));
    stroke(9, 33, 27 + x, 35 + y, 9, "K");
    stroke(9, 33, 27 + x, 35 + y, 7, "A");
    stroke(9, 32, 27 + x, 34 + y, 4, "W");
    paint(finger, x, y);
    return canvas;
  };
})();
return hatmaker_16bit;
},
function(){
const puddleghost_16bit = (() => {
  // 水たまりのぞき　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#85e6ffab", W: "#fffefd", Q: "#0b5263",
    a: "#202e63", c: "#258ee8", d: "#64ceff", n: "#bcf4ff",
    p: "#ff90b5"
  };

  const pool = { x: 0, y: 36, rows: [
    "..................KKKKKKKKKKKKKK...................",
    "...........KKKKKKKdddddddddddddcKKKKKKKK...........",
    ".......KKKKdddddddddddddddddddddddddddccKKKK.......",
    "....KKKdddddddddddddddddddddddddddddnnnnnnncKKK....",
    "...KcddddcccddddddddddddddddddddnnnnnnnnnnnnnnnK...",
    "..KcdddcccccccnnnnnddddddddddddnnnnnnnnnnnnnnnnnK..",
    ".KcdddcccccccccnnnnnnnndddddddnnnnnnnnnnnnnnnnnnnK.",
    "KcccdWWWccccccnnnnnnnnnndddddddnnnnnnnnnnnnnnnnnccK",
    "KQccWWWWWcccnnnnnnnnnnnnndddddddnnnnnnnnnnnnnnnccQK",
    "KQQccWWWnnnnnnnnnnnnnnnnddddddddddddnnnnnnncccccQQK",
    ".KQQccccnnnnnnnnnnnnnnndddddddddddddddcccccccccQQK.",
    "..KQQQQcccccnnnnnnnddddddddddddcccccccccccccQQQQK..",
    "...KKQQQQQQcccccccccccccccccccccccccccccQQQQQQKK...",
    ".....KKKQQQQQQQQQQQcccccccccccccQQQQQQQQQQQKKK.....",
    "........KKKKQQQQQQQQQQQQQQQQQQQQQQQQQQQKKKK........",
    "............KKKKKKKKQQQQQQQQQQQKKKKKKKK............",
    "....................KKKKKKKKKKK...................."
  ] };

  const neck = { x: 12, y: 15, rows: [
    ".................KKKKKKK.",
    "..........KKKKKKKQQQQQQQK",
    ".........KQQQQQQQQcccccQK",
    ".........KQQcccccccccccQK",
    ".........KQQcccccccccccQK",
    ".........KQQccAAAAAAAccK.",
    ".........KQQccAAAAAAAcQK.",
    ".........KQQccAAAAAAAcQK.",
    ".........KQQccAAAAAAAcQK.",
    ".........KQQccAAAAAAAcQK.",
    ".........KQQccAAAAAAccQK.",
    ".........KQQccAAAAAAccK..",
    ".........KQQcnnAAAAAcQK..",
    ".........KQQcnnAAAAAcQK..",
    "........KQQcWnnAAAAAcQK..",
    ".......KQQcWWWAAAAAcQK...",
    "......KQQccnWnAAAAccQK...",
    ".....KQQcccnnAAAAccQK....",
    "....KQQcccnnnAAAAcQK.....",
    "...KQQcccnnnAAAAcQK......",
    "...KQQcccnnAAAAccQK......",
    "..KQQcccnnnAAAccQK.......",
    "..KQQcccnnAAAAccQK.......",
    "..KQQccnnnAAAAccQK.......",
    "..KQcccnnAAAAAccQK.......",
    ".KQQcccAAAAAAAccQK.......",
    ".KQQccAAAAAAAAccQK.......",
    ".KQcccAAAAAAAAcccQKK.....",
    "KQQcccccccAAAAcccccQKK...",
    "KQQQQQQQQQQQcccccccccQKK.",
    ".KKKKKKKKKKKQQQQQQQQQQQQK",
    "............KKKKKKKKKKKK."
  ] };

  const head = { x: 13, y: -1, rows: [
    ".............KKKKKKK.............",
    ".........KKKKcccccccKKK..........",
    ".......KKdddddddddddcccKK........",
    ".....KKdddddnnnnndddddcccK.......",
    "....KdddnnnnnnnnnnnnndddccK......",
    "...KddnnnnnnnnnnnnnnnnnddccK.....",
    "...KdnnWWWnnnnnnnnnnnnnndcccK....",
    "..KdnnWWWWnnnnnnnnnnnnnnndcccK...",
    ".KdnnWWWWWWWnnnnnnnnnnnnnndcccK..",
    ".KdnnnWWWWWnnnnnnnnnnnnnnndcccK..",
    ".KdnnnnWWWnnnnnnnnnnnnnnnndccccK.",
    ".KddnnnnnnnnnnnnnnnnnnnnndddcccK.",
    ".KdddnnnnnnnnnnnnnnnnnnnddddcccK.",
    "KQddddnnnnnnKKKKnnnnnnnddKKKdccQK",
    "KQddddddnnnKKKWWKnnnndddKKWWKccQK",
    "KddddddddddKKKWWKdddddddKKWWKdcQK",
    "KddddddddddKKKKKKdddddddKKKKKdcQK",
    "KddddddddddKKKKKKdddddddKKKKKdcQK",
    "KddddddddddKKKKKKdddddddKKKKKdcK.",
    "KddddddddddKKKKKKdddddddKaaaKdQK.",
    ".KdddddddddKaaaaKddddddddKKKdcQK.",
    ".KdddddpppddKKKKddddaddddddpppK..",
    "..KddpppppppdddddddaaaddddpppppK.",
    "..KddddpppddddddddaadaaddddpppK..",
    "...KdddddddddddddddddddddddQKK...",
    "....KKdddddddddddddddddddQQK.....",
    "......KdddddddddddddddddQQK......",
    ".......KQdddddddddddddQQQK.......",
    "........KKQQQdddddQQQQQKK........",
    "..........KKKKQQQQQKKKK..........",
    "..............KKKKK.............."
  ] };

  const fin = { x: 3, y: 9, rows: [
    ".....KK...........",
    "....KQQKK.........",
    ".....KQQQKKK......",
    ".KKKKKKQdQQQKK....",
    "KQQQQQQQQddQQQK...",
    ".KQddddQQddddQK...",
    "..KQdddddddddQQK..",
    "..KQQdnnddddddQK..",
    "...KQQnnnnddddQQK.",
    "....KQdnnnnndddQK.",
    ".....KQddnnndddQQK",
    ".....KQQddddQQQQQK",
    "......KQQQQQKKKKK.",
    ".......KKKKK......"
  ] };

  const rings = { x: -1, y: 36, rows: [
    "...................QQQQQQQQQQQQQQQ...................",
    "............QQQQQQQnnnnnnnnnnnnnnnQQQQQQQ............",
    "........QQQQnnnnnnn...............nnnnnnnQQQQ........",
    "......QQnnnQ.........WWWWWWWWWWW.........QnnnQQ......",
    "...QQnnQ........WWWWW...........WWWWW........QnnQQ...",
    "..Qnn........WW.......................WW........nnQ..",
    ".QQn........W...........................W........nQQ.",
    "QQn........W.............................W........nQQ",
    "QQ.n........W...........................W........n.QQ",
    "QQQnn........WW.......................WW........nnQQQ",
    ".QQ..nn.........WWWWW...........WWWWW.........nn..QQ.",
    "..QQQ...nnn..........WWWWWWWWWWW..........nnn...QQQ..",
    "...QQQQQ....nnnnnnn...............nnnnnnn....QQQQQ...",
    "......QQQQQQ.......nnnnnnnnnnnnnnn.......QQQQQQ......",
    "........QQQQQQQQQQQ...............QQQQQQQQQQQ........",
    "............QQQQQQQQQQQQQQQQQQQQQQQQQQQQQ............",
    "...................QQQQQQQQQQQQQQQ..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 8, 1, 1);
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
    const t = frame % 64;
    const k = (t + 25) % 64;
    const peek = pulse(k, 7, 22, 39, 46);
    const y = Math.round(37 * (1 - peek));
    const sway = Math.round(3 * Math.sin(k * Math.PI / 16));
    paint(pool);
    if (peek > 0) {
      if (peek > .38) stretch(neck, 24, 44, 1, Math.max(.15, peek * 1.5 - .5), sway);
      const h = Math.min(1, peek * 1.45);
      stretch(head, 27, 14, h, h, sway, y - Math.round(8 * (1 - peek)));
      if (peek > .37) tilt(fin, 17, 18, Math.sin(k * .63) * .41, sway, Math.round(y * .74));
    }
    if (k >= 43 && k < 59) {
      const s = Math.min(1, (k - 42) / 10);
      stretch(rings, 25, 44, s, s);
      const age = k - 43;
      for (const side of [-1, 1]) {
        const x = 25 + side * (age + 5);
        const v = 41 - Math.round(.22 * age * (15 - age));
        disk(x, v, 2, "c");
        disk(x, v - 1, 1, "n");
      }
    }
    return canvas;
  };
})();
return puddleghost_16bit;
},
function(){
const flapjack_16bit = (() => {
  // 海のメンダコ　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", f: "#49266a",
    m: "#981859", r: "#de4180", p: "#ff90b5", u: "#ffcedc"
  };

  const arms = { x: -1, y: 21, rows: [
    ".................................KKKKKKK..............",
    "........................KKKKKKKKKmmmmmmmK.............",
    "....................KKKKmmmmmmmmmmmmmmmmmK............",
    "................KKKKmmmmrrrrrrrrrrrrrrrmmK............",
    ".............KKKmmmmmrrrrrrrrrrrrrrrrrrrmmK...........",
    "...........KKmmmmmrrrrrrrrrrrrrrrrrrrrrrrmmK..........",
    ".........KKmmmmrrrrrrrrrrrrrrrrrrrrrrrrrrmmK..........",
    "........KmmmmrrrrrrrrrrrrrrrrrrrrrrrrrrrrrmmKK........",
    "......KKmmmrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrmmmKK......",
    "....KKmmmmrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrmmmKKK...",
    "...KmmmmrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrmpppK..",
    "..KmmmrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrppppppppK.",
    "..KmmppppprrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrpppppuuupppK",
    ".KmppppppuuuppprrrppprrrrppprrrrppprrrppppppppuuuuupmK",
    ".KppppppuuuuuppppppppprrppppprrppppppppppppppppuuupmmK",
    "KmmppppppuuuppppppppppppppppppppppppppppuuupppppppmmmK",
    ".KmmmppppppppppppppppppppppppppppppppppuuuuupppppmmmmK",
    "..KKmmrrrpppppppppuuupppppppppppuuupppppuuupppprmmmKK.",
    "....KKmrrppppppppuuuuupppppppppuuuuuppppppprrrrmKKK...",
    ".....KmrrrmmppprppuuuppppuuuppppuuupprpppmmrrrmmK.....",
    "......KmmmmmmmrrrpppppmpuuuuuprppppprrrmmmmmmmmK......",
    ".......KKKKKKmmmrrpppmmppuuuppmmppprrmmKKKKKKKK.......",
    ".............KmmmmmmKKmmpppppmmmmmrrmmK...............",
    "..............KKmmKK..KKmpppmmmKKKmmmK................",
    "................KK......KKmmmKK...KKK.................",
    "..........................KKK........................."
  ] };

  const mantle = { x: 6, y: 4, rows: [
    "................KKKKKKKK.................",
    ".............KKKpppppppmKKKK.............",
    ".........KKKKuuuuuppppppppmmKK...........",
    ".......KKuuuuuuuuuuuuupppppppmKK.........",
    "......KuuuuuuuuuuuuuppppppppppmmK........",
    ".....KuuuuWWWuuuupppppppppppppppmK.......",
    "....KuuuuWWWWWuppppppppppppppppppmK......",
    "....KuuuWWWWWWWpppppppppppppppppppmK.....",
    "...KuuuuuWWWWWpppppppppppppppppppppmK....",
    "...KuuuuuuWWWppppppppppppppppppppppmmK...",
    "..KpuuWuuuuuppppppppppppppppppppppppmmK..",
    "..KppWWWuuuuppppppppppppppppppppppppmmK..",
    ".KrppuWuuuuppppppppppppppppppppppppprmmK.",
    ".KppppuuuuuppppppppppppppppppppppppppmmK.",
    ".KpppppuuuuppppppppppppppppppppppppppmmK.",
    "KrpppppppuuupppppppppppppppppppppKKKprmK.",
    "KrppppppppppppppppppppppppppppppKKWWKrmmK",
    "KrppppppppppppppppKKKKppppppppppKKWWKrmmK",
    "KrrppppppppppppppKKKWWKpppppppppKKKKKrmmK",
    "KrrppppppppppppppKKKWWKpppppppppKKKKKrmmK",
    "KmrppppppppppppppKKKKKKpppppppppKfffKmmmK",
    ".KrrpppppppppppppKKKKKKppppppppppKKKrmmK.",
    ".KrrpppppppppppppKKKKKKppppmpppppprrrmmK.",
    ".KmrrppppppppppppKffffKpppmmmppprrrrrrrK.",
    ".KmrrrppppppppppppKKKKpppmmummppprrrrmmK.",
    "..KmrrrpppppprrrrrppppppppuuuppprrrmmmK..",
    "..KmrrrrrpprrrrrrrrrpppppppupprrrrrmmmK..",
    "...KmrrrrrppprrrrrppppppppppprrrrrmmmK...",
    "....KmrrrrrrrppppppppppppprrrrrrrmmmK....",
    ".....KmrrrrrrrrrppppppprrrrrrrrrmmmK.....",
    "......KmmrrrrrrrrrrrrrrrrrrrrrmmmmK......",
    ".......KmmrrrrrrrrrrrrrrrrrrrmmmmK.......",
    "........KmmmmrrrrrrrrrrrrrmmmmmmK........",
    ".........KKmmmmmmrrrrrmmmmmmmmKK.........",
    "...........KKmmmmmmmmmmmmmmmKK...........",
    ".............KKKKmmmmmmmKKKK.............",
    ".................KKKKKKK................."
  ] };

  const leftFin = { x: -1, y: 0, rows: [
    "....KKKKKKK........",
    "...KMMMMMMMK.......",
    "..KMMrrrrrrMK......",
    "..KMrrrppprrMK.....",
    ".KMrppppppprrMK....",
    "KMrrrpuupppprrMK...",
    "KMMrrpuuuuppprMMK..",
    ".KMrrrpuuuuupprMMK.",
    ".KMMrrpppuuupprrMK.",
    "..KMrrrppppppprrMK.",
    "..KMMrrppppppprrMK.",
    "...KMrrrppppprrrrMK",
    "...KMMrrrrppprrrrMK",
    "....KMMrrrrrprrrrMK",
    ".....KKMMrrrrrrMMMK",
    ".......KKMMrrMMMKK.",
    ".........KKMMKKK...",
    "...........KK......"
  ] };

  const rightFin = { x: 32, y: -1, rows: [
    "..........KKK....",
    ".........KuuuK...",
    "......KKKuuuuuK..",
    "....KKrruuuuuuuK.",
    "...KuuuuuuuuuuuK.",
    "..KuuuuuuuuuuuuK.",
    ".KpuuuuuuuuuuurK.",
    "KppuuuuuuuuuuprK.",
    "KpppuuuuuppppprMK",
    "KppppppppppppprMK",
    "KMppppppppppprrMK",
    ".KMppppppppprrMK.",
    ".KMMppppppprrMMK.",
    "..KMMMrrrrrMMMK..",
    "...KMMMMMMMMMK...",
    "....KKKMMMKKK....",
    ".......KKK......."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const phase = t * Math.PI / 21;
    const flap = Math.sin(phase * 3);
    const spread = .5 + .5 * Math.cos(phase * 2);
    const y = Math.round(3 * Math.sin(phase * 2));
    stretch(arms, 25, 24, .71 + .29 * spread, 1.1 - .32 * spread, 0, y);
    tilt(rightFin, 35, 12, -.51 * flap, 0, y);
    paint(mantle, 0, y);
    tilt(leftFin, 15, 13, .57 * flap, 0, y);
    return canvas;
  };
})();
return flapjack_16bit;
},
function(){
const spearflag_16bit = (() => {
  // 騎兵の旗槍　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", W: "#fffefd",
    H: "#733828", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", Q: "#0b5263",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const spear = { x: 0, y: -2, rows: [
    ".....................................................KK.",
    "..................................................KKKHHK",
    "................................................KKHHGGHK",
    ".............................................KKKHHGGGTK.",
    "..........................................KKKHHHGGYYTHK.",
    "........................................KKHHHGGYYYYTTHK.",
    ".......................................KHHHGYYYYYGTTHK..",
    "......................................KHHGYYYYYYGTTTHK..",
    ".....................................KHHGYYYFFGGTTTTHK..",
    "....................................KHHGYYYFFFGTTITHK...",
    "...................................KHHGYYYFFFGTTITTHK...",
    "..................................KHHGGYFFFFGTTITTHK....",
    ".................................KHHGGYFFFFGTTTITTHK....",
    "................................KHHGGYFFFGGTTTITTHHK....",
    "................................KHGGYGFFGGTTTITTTHK.....",
    ".................................KTGGGGGGTTTITTTHHK.....",
    ".............................KKKKOOOGGGGGTTTTTTHHK......",
    "............................KGGGGGGGGOGGTTTTTTHHK.......",
    "............................KGGYYdddGOOTTTTTTHHK........",
    "............................KGGYnnnddGOTTTTTHHK.........",
    "............................KGGQnnnddQOHTTTHHK..........",
    "............................KGGQnnnddQOHHHHHK...........",
    "............................KHGQQdddQQOHHHHK............",
    "............................KSGGQQQQQOHKKKK.............",
    "...........................KSDHHHQQQHHHK................",
    "..........................KSDDDHHHHHHHGHK...............",
    ".........................KSDDDDDDHHHHGGHK...............",
    "........................KSDDDDDDKKKKKHHHK...............",
    ".......................KSDDDDDDKKK...KKK................",
    "......................KSDDDDDDKKK.......................",
    ".....................KSDDDDDDKKK........................",
    "....................KSDDDDDDKKK.........................",
    "...................KSDDDDDDKKK..........................",
    "..................KSDDDDDDKKK...........................",
    ".................KSDDDDDDKKK............................",
    "................KSDDDDDDKKK.............................",
    "...............KSDDDDDDKKK..............................",
    "..............KSDDDDDDKKK...............................",
    ".............KSDDDDDDKKK................................",
    "............KSDDDDDDKKK.................................",
    "...........KSDDDDDDKKK..................................",
    "..........KSDDDDDDKKK...................................",
    ".........KSDDDDDDKKK....................................",
    "........KSDDDDDDKKK.....................................",
    ".......KSDDDDDDKKK......................................",
    "......KSDDDDDDKKK.......................................",
    "..KKKKSDDDDDDKKK........................................",
    ".KGGHHDDDDDDKKK.........................................",
    ".KGGGHHDDDDKKK..........................................",
    ".KHGGGHHDDKKK...........................................",
    ".KHHGGGHHKKK............................................",
    "KSDHHGGGHHK.............................................",
    "KDDDHHGGGHHK............................................",
    "KDDDDHHGGGHHK...........................................",
    "KDDDDKHHGGHHK...........................................",
    "KKKKKKKHHHHHK...........................................",
    ".KKKKK.KHHHHK...........................................",
    "........KKKK............................................"
  ] };

  const fork = { x: 16, y: 18, rows: [
    ".................K....",
    "...............KKaK...",
    "..............KaaaK...",
    "............KKabaK....",
    "...........KabcbaK....",
    ".........KKabccaaK....",
    "........KabbccbaK.....",
    ".......KabbddcbaK.....",
    "......KabbdddcaaK.....",
    "......KabdddcbaK......",
    ".....KabdddccaaK......",
    "....KabbddccbaaK......",
    "...KabbdddccbaK.......",
    "...KabdddcccaaK.......",
    "..KabdddcccbaaaK......",
    ".KabbddccccbbaaK......",
    ".KabbcccccccbaaaK.....",
    ".KabccccccccbbaaK.....",
    ".KabcccccccccbbaaK....",
    ".KabcccccccccbbbaK....",
    "KaabcccbbbccccbbaaK...",
    "KaabbccbGGbbccbbbaK...",
    "KaabbccbGaGGbbcbbbaK..",
    "KaabbccbGKaaGGabbbaK..",
    "KaaabcbbGKKKKaGGabbaK.",
    ".KaabcbGK....KKKGGaaK.",
    ".KaaabbGK.......KKKaaK",
    "..KaabbGK..........KK.",
    "...KaabGK.............",
    "...KaabaK.............",
    "....KaaK..............",
    "....KaaK..............",
    ".....KaK..............",
    "......K..............."
  ] };

  const flag = { x: -1, y: 8, rows: [
    ".KKKKK..............................",
    "KaaaaaKKKKK.........................",
    ".KabbbbaaaaKK.......................",
    "..KGbbbbbbbaaKK.....................",
    "..KaGbbbbbbbbaaKK...................",
    "...KaGbbbbbbbbbaaKK....K.KKKK.......",
    "....KaGcccccbbbbbaaKKKKHKaaaaKK.....",
    ".....KGbccccccbbbbbaaaaGHbbbbaaKK...",
    ".....KaGbcccccccbbbbbbbGGbbbbbbaaKK.",
    "......KaGbbcccccccbbbbHGGHbbbbbbbaaK",
    ".....KaGbbcccccddHHHHHGYGGHHcccccbaK",
    ".....KaGbbcccccdddHGGGYYYGGGGHHcbaK.",
    "....KaGbbccccccccddHGYYYYYGGHHcbbaK.",
    "...KaGbbcccccccccccHHGYYYGHHHcbbaK..",
    "...KGbbbcccccbbcccccHGGYGGHcccbbaK..",
    "..KaGbbccbbbbbbbccccHGGGGGGccbbaK...",
    ".KaGbbbbbbaaabbbcccHGGGHGGGcbbaK....",
    ".KGbbbaaaKKKaabbbccHGHccHHGHbaK.....",
    "KaaaKKKKK...KKabbbHHcccccHHHaK......",
    ".KKK..........KaabbbbbbbbbaHK.......",
    "...............KaabbbbbbbaaK........",
    "................KKaaaaaaaaK.........",
    "..................KKKKKKKK.........."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    bend(fork, (j, y) => (y - 19) * .13 * Math.sin(phase * 2 + j * .18));
    flag.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = flag.x + i;
        const y = Math.round((33 - x) * .13 * Math.sin(phase * 2 + x * .2));
        dot(x, flag.y + j + y, row[i]);
      }
    });
    paint(spear);
    if (t >= 12 && t < 23) shine(22, 20, Math.round(3 * Math.sin((t - 12) * .3)));
    return canvas;
  };
})();
return spearflag_16bit;
},
function(){
const bakedpotato_16bit = (() => {
  // じゃがバター　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce"
  };

  const jacket = { x: -1, y: 11, rows: [
    "......................KKKKKKKKK.........................",
    ".................KKKKKOOOOOOOJHKKKKK....................",
    "..............KKKOOOTTTTTTTOOOOOOOJHKKK.................",
    "............KKOTTTTTTTTTTTTTTTTTOOOOOJHKK...............",
    "...........KOTTTTTTTTTTTTTTTTTTTTTOOOOOJHKKK............",
    ".........KKTTTTTTTTTTTTTTTTTTTTTTTTTOOOOJHBBK...........",
    "........KOTTTTIIIIITTTTTTTTTTTTTTTTTTOOOOOJHK...........",
    ".......KTTTTIIIIIIIIITTTTTTTTTTTTTTTTTTOOOOJHK..........",
    "......KOTTTIIIIIIIIIIITTTTTTTTTTTTTTTTTOOOOOJHK.........",
    "......KTTTTTIIIIIIIIITTTTTTTTTTTTTTTTTTTOOOOJHHK........",
    "...KKKOTTTTTTTIIIIITTTTTTTTTTTTTTTTTTTTTOOOOOJHHK.......",
    "..KBBBTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOJJHK.KKK...",
    "..KBAOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOJHHKBBBK..",
    "..KBAOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOJHHBBABK..",
    "..KBAOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOJJHAAABK..",
    "..KBBOOTTTTJJJTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOJJHHABK...",
    "..KBBOOOTTJJJJJTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOJJHHABK.K.",
    ".KKBBJOOTTTJJJTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOJJJHHABKKBK",
    "KBBBBJOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOJJJHHBBKBBK",
    ".KSBBHJOOOOTTTTTBTTTTTTTTTTTTTTTTTTTOOOOOOOOJJJHHHBKBBK.",
    ".KBCSBBBOOOOOTBBSBTJTTTTTTTTTTTTTTTTTTOOOOOOJJJHHABBSBK.",
    "..KSCCSBBBOOBBBWSSBJJTTTTTTBBTTTTTTTTTTOOBBBBJJHHABSSBK.",
    "..KBSCCSSBBBBSWWSSBJTTTTTBBBBBOTTTTTTTOOBBBBBBBBBBSSBK..",
    "..KBBSCCCSSBWWWWCSSBOOBBBBBSBBBOOTTTOOBBBSSBBBBBSSSSBK..",
    "..KBBBCCCCSWWWWWCCSBBBBBBSSSSBBBOOOOOBBSSSCSSBBSSSSBBK..",
    "...KBBSCCCSSWWWCCCCCBBBSSSSCSSBBOOOOBBSSWWWWWWWWWSSBK...",
    "....KBBSCSSSSWWCCCCCCSSSSCCSSSSSBOBBSSSSWWWWWWWWSSSBK...",
    "....KBBBCCSSSWWCCCCCCCSCCCCSSSSSSBSSSSSWWWWWWWWWSSBK....",
    ".....KBBSSCCCSWCCCCCCCCCCCSSSSSSSSSSSSSWWWWWWWWSAABK....",
    "......KBBSSCCCCCCCCCCCCCCCSSSSCSSSSSSSCWWWWWWWSSAABK....",
    ".......KBBSCCCCDDCCCCCCCCSSSSCCCCSSSSCCWWWWWSSSAAAK.....",
    ".......KBBBSCCCCCDDDDCCCCSSSCCCCCCCSCCWWWWSSSSSAABK.....",
    "........KBBSSCCCCCCCCDDCSSSSCCCCCCCCCCWWCSSSSSAAAK......",
    ".........KBBSSSSSSSSSSSSSSSCCCCCCCCCCCCCSSSSSBAAK.......",
    "..........KBBBBSSSSSSSSSSSCCCCCCCCCCCCSSSSSBBBAAK.......",
    "...........KKBBBBBBSSSSSSCCCCCCCCCCCSSSSSBBBKKKK........",
    ".............KKBBBBBBBBSSSSSSSSSSSSSSSBBBBKK............",
    "...............KKBBBBBBBBBBSSSSSBBBBBBBKKK..............",
    ".................KKKKKKKKKKKBBBBBKKKKKK.................",
    "............................KKKKK......................."
  ] };

  const split = { x: 8, y: 12, rows: [
    "....................H................",
    "...................HH................",
    "...................HIH...............",
    "..................HHIH...............",
    "..................HIIH...............",
    "HH...............HHFIH...............",
    ".HHIIH.FF........HIFIIH..........HHHH",
    "...HHIIIFFF.....HHFFIIH...HHHHHIIII..",
    ".....HHIIIFFFF..HIFFFIHHHIIIIIIII....",
    ".......HHIIFFFFFHFFFFIIIIIIFFFI......",
    ".........HHIFFFFFFFFFIIFFFFFH........",
    "...........HHIFFFFFFFFFFFFH..........",
    "...........HHFFFFFFFFFFFH............",
    "..........HHFFFFIFFFFFIHH............",
    ".........HHFFFIIHIIFFFIHH............",
    "........HHFFIIHH.HHIFFFIHH...........",
    "........HIIIHH.....HHIFFIH...........",
    ".......HIIHH.........HIIFIH..........",
    "......HIHH............HHIIH..........",
    ".....HHH................HHIH.........",
    "....HH....................HH.........",
    "............................H........"
  ] };

  const butter = { x: 18, y: 9, rows: [
    "...HHHHHHHHHHH...",
    "..HGGGGGGGGGGGH..",
    ".HGWWWWWWWFFFFGH.",
    "HOYWWWWWWWYGGGGOH",
    "HOYYYYYYYYYGGGGOH",
    "HOYYYYYYYYYGGGGOH",
    "HOYYYYYYYYYGGGGOH",
    "HOYYYYYYYYYGGGGOH",
    "HOYYYYYYYYYGGGGOH",
    "HOGYYYYYYYYGGGGOH",
    ".HOGGGGGGGGGGGOH.",
    "..HOOOOOOOOOOOH..",
    "...HHHHHHHHHHH..."
  ] };

  const steam = { x: 16, y: 0, rows: [
    "..WWS.",
    ".WWWS.",
    ".WWSS.",
    "WWWS..",
    "WWWS..",
    "SWWWS.",
    ".SWWS.",
    "..WWWS",
    "..WWWS",
    "..WWSS",
    ".WWWS.",
    ".WWSS.",
    "WWWS..",
    "WWSS..",
    "SSS..."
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
    const k = (t + 23) % 64;
    const open = pulse(k, 5, 17, 50, 60);
    const slide = pulse(k, 18, 30, 49, 57);
    paint(jacket);
    stretch(split, 25, 23, 1, .18 + .82 * open);
    if (open > .38) {
      stretch(butter, 26, 20, 1, 1 - .32 * slide, Math.round(4 * (1 - slide)), Math.round(5 * slide - 4 * (1 - slide)));
    }
    for (let i = 0; i < 2; i++) {
      const rising = pulse(k, 20 + i * 5, 32 + i * 5, 40 + i * 5, 52 + i * 5);
      if (rising > 0) stretch(steam, 17, 12, 1, rising, 15 * i + Math.round(Math.sin(k * .45 + i)), -Math.round(rising * 4));
    }
    return canvas;
  };
})();
return bakedpotato_16bit;
},
function(){
const cinema_16bit = (() => {
  // 町の映画館　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", Q: "#0b5263", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const cinema = { x: -2, y: -3, rows: [
    "..........................KKKKK..........................",
    ".........................KHOOOHK.........................",
    "........................KHYYYYYHK........................",
    ".......................KKHGGWWOHKK.......................",
    "......................KOOHGGWWOHOOK......................",
    ".....................KOYYHGGWWOHYYOK.....................",
    "..................KKKHGGGHJGWWOHGGOHKKK..................",
    ".......KKKKKKKKKKKOOOHGGGHJGWWOHGGOHOOOKKKKKKKKKKK.......",
    "......KJJJJJJJJJJOYYYHGGGHJGWWOHGGOHYYYOJJJJJJJJJJK......",
    ".....KJIIIIIIIIIHGGGGHGGGHJGWWOHGGOHGGGOHIIIIIIIIIJK.....",
    "....KHOOIIIIIIIIHGGGGHGGGHJGWWOHGGOHGGGOHIIIIIIIIOJHK....",
    "....KHOOIIIEEEEEHGGGGHGGGHJGWWOHGGOHGGGOHEEEEEIIIOJHK....",
    "....KHOOIIERRRRRHGGGGHGGGHJGWWOHGGOHGGGOHRRRREEIIOJHK....",
    "....KHOOIMRRRRRRHGGGGHGGGHJGGGOHGGOHGGGOHRRRRREMIOJHK....",
    "....KHOOIMRRRRRRHGGGGHGGGHJGGGOHGGOHGGGOHRRRRREMIOJHK....",
    "....KHOOIMRRRRRRHGGGGHGGGHJGGGOHGGOHGGGOHRRRRREMIOJHK....",
    "....KHOOIMRRRRRRHGGGGHGGGHJGGGOHGGOHGGGOHRRRRREMIOJHK....",
    "....KHOOIMRRRRRRHGGGGHGGGHJGGGOHGGOHGGGOHRRRRREMIOJHK....",
    "....KHOMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMJHK....",
    "....KHMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMHK....",
    "....KMMPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPMMK....",
    "...KMMRPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPRMMK...",
    "..KMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMK..",
    ".KEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEK.",
    "KMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMK",
    "KMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMK",
    "KMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMK",
    "KMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMK",
    "KMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMK",
    "KMEGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGEMK",
    "KMMHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHMMK",
    "KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK",
    ".KKKKHOOHHYYIIMEMIKKKDDDDDDDDDDDDDDDKKKIMEMIIYYHHOJHKKKK.",
    "....KHOOHHYYIMPPPMKKKDDDDDDDDDDDDDDDKKKMPPPMIYYHHOJHK....",
    "....KHOOHHYYIMRREMKKKDDDDDDDDDDDDDDDKKKMRREMIYYHHOJHK....",
    "....KHOOHHYYIMRREMKKKDDDDDDDDDDDDDDDKKKMRREMIYYHHOJHK....",
    "....KHOOHHYYIMRREMKKKDDDDDDDDDDDDDDDKKKMRREMIYYHHOJHK....",
    "....KHOOHHYYIMRREMKKKDDDDDDDDDDDDDDDKKKMRREMIYYHHOJHK....",
    "....KHOOHHYYIMRREMKKKDDDDDDDDDDDDDDDKKKMRREMIYYHHOJHK....",
    "....KHOOHHYYIMRREMKKKDDDDDDDDDDDDDDDKKKMRREMIYYHHOJHK....",
    "....KHOOHHYYIMRREMKKKDDDDDDDDDDDDDDDKKKMRREMIYYHHOJHK....",
    "....KHOOHHYYIMRREMKKKDDDDDDDDDDDDDDDKKKMRREMIYYHHOJHK....",
    "....KHOOHHYYIMRREMKKKDDDDDDDDDDDDDDDKKKMRREMIYYHHOJHK....",
    "....KHOOHHYYIMRREMKKKDDDDDDDDDDDDDDDKKKMRREMIYYHHOJHK....",
    "....KHOOHHYYIMRREMKKKDDDDDDDDDDDDDDDKKKMRREMIYYHHOJHK....",
    "....KHOOHHYYIMEEEMKKKDDDDDDDDDDDDDDDKKKMEEEMIYYHHOJHK....",
    "....KHOOHHYYIMMEMMKKKDDDDDDDDDDDDDDDKKKMMEMMIYYHHOJHK....",
    "....KHOOHHYYIIMMMIKKKDDDDDDDDDDDDDDDKKKIMMMIIYYHHOJHK....",
    "....KHOOHHYYIIIIIIKKKDDDDDDDDDDDDDDDKKKIIIIIIYYHHOJHK....",
    "....KHJOHHYYIIIIIIKKKDDDDDDDDDDDDDDDKKKIIIIIIYYHHJJHK....",
    ".....KHSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSHK.....",
    "......KSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK......",
    "......KSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const left = { x: 15, y: 25, rows: [
    "..KKKKKKKKK..",
    ".KHOOOOOOOHK.",
    "KHYYYYYYYYYHK",
    "KHGQQQQQQQOHK",
    "KHGQcccncQOHK",
    "KHGQccnccQOHK",
    "KHGQccnccQOHK",
    "KHGQcnccddOHK",
    "KHGQnccdddOHK",
    "KHGQcccddQOHK",
    "KHGQccddYYYHK",
    "KHGQcdddYYYHK",
    "KHGQcddcYYYHK",
    "KHGQdddcYYYHK",
    "KHGQddcccQOHK",
    "KHGQcccccQOHK",
    "KHGQcccccQOHK",
    "KHGQcccccQOHK",
    "KHGQQQQQQQOHK",
    "KHOGGGGGGOOHK",
    "KHHOOOOOOOHHK",
    ".KHHHHHHHHHK.",
    "..KKKKKKKKK.."
  ] };

  const right = { x: 25, y: 25, rows: [
    "..KKKKKKKKK..",
    ".KHOOOOOOOHK.",
    "KHYYYYYYYYYHK",
    "KHGQQQQQQQOHK",
    "KHGQcccncQOHK",
    "KHGQccnccQOHK",
    "KHGQccnccQOHK",
    "KHGQcnccddOHK",
    "KHGQnccdddOHK",
    "KHGQcccddQOHK",
    "KHYYYcdddQOHK",
    "KHYYYdddcQOHK",
    "KHYYYddccQOHK",
    "KHYYYddccQOHK",
    "KHGQddcccQOHK",
    "KHGQcccccQOHK",
    "KHGQcccccQOHK",
    "KHGQcccccQOHK",
    "KHGQQQQQQQOHK",
    "KHOGGGGGGOOHK",
    "KHHOOOOOOOHHK",
    ".KHHHHHHHHHK.",
    "..KKKKKKKKK.."
  ] };

  const bulb = { x: 3, y: 21, rows: [
    ".OOO.",
    "YYYG.",
    "HGGGH",
    ".GGG.",
    "..H.."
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
    const t = frame % 64;
    const open = pulse(t, 15, 26, 46, 57);
    paint(cinema);
    stretch(left, 16, 36, 1 - .79 * open, 1);
    stretch(right, 36, 36, 1 - .79 * open, 1);
    for (let i = 0; i < 8; i++) {
      const x = 5 + i * 6;
      paint(bulb, i * 6);
      if ((Math.floor(t / 2) + 8 - i) % 4 < 2) {
        disk(x, 23, 2, "Y");
        disk(x, 22, 1, "W");
      }
    }
    return canvas;
  };
})();
return cinema_16bit;
},
function(){
const bottlegourd_16bit = (() => {
  // ひょうたん棚　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", Y: "#fff28a",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55"
  };

  const tendril = { x: -3, y: -3, rows: [
    "................................KK.......................",
    "..............................KKVVKKK............KKK.....",
    ".....K.......................KVVVVVVVKK........KKNNNKK...",
    "....KVKK....................KVVVVUUVVVVKKK....KNNNNNNNK..",
    "...KVUVVK.................KKVVVLLLUUUUUVVVKK.KNNNKKKNNNK.",
    "..KVUULVVK...............KVVVLLLLLLLLLUUUUVVKKNNK...KNNK.",
    ".KVUULLLVVKK............KVVLLLLLLLLLLUUUUVVKKNNK.....KNNK",
    "KVUULLLLLUVVKK.....KKKKKVLLLLLLLLLLUUUUVVVK.KNNK.....KNNK",
    "KVUUULLLLLLVVVKKKKKUUUVLLLLLLLLLLUUUUUVVVKKKKNNK.....KNNK",
    ".KVUUULLLLLLUVVVUUUUUVLLNNLLLLLUUUUUUVVUUUUUUHNNKKKKKNNK.",
    ".KVUUUULLLLLLUUUVVUUHHVUUUNNUUUUUUUVVVUUUUUUUUNNNUUUNNNK.",
    "..KVUUUULLLUUUUVVHHHHKVUUUUUNNNUUUUUVVVHHHHHUUUNNNNNNNHK.",
    "..KVUUUUUUUUUUVVKKKKK.KVUUUUUUUNNUUUUUVVVKKKKHHHHNNNHHHK.",
    "..KVVUUUUUUUUVVK......KVUUUUUUUUUNNUUUUVVVK..KKKKKKKKKK..",
    "...KVUUUUUUUVVVK.......KVUUUUUUUUUUUUUUUVVVK.............",
    "...KVVUUUUUVVVK........KVVUUUUUUUUUUUUVVVKK..............",
    "....KVVVUUVVVK..........KKVVUUUUUUUVVVKKK................",
    ".....KKVVVVVK.............KKVVUUVVVVKK...................",
    ".......KKVVK................KKVVVKKK.....................",
    ".........KK...................KKK........................"
  ] };

  const big = { x: 1, y: 6, rows: [
    ".............KKK.............",
    "............KHUHK............",
    "............KHUHK............",
    "............KHUHK............",
    "............KHUHK............",
    "............KHUHK............",
    "............KHUHK............",
    "..........KKKNNNKKK..........",
    ".........KNLLLUNNNNK.........",
    "........KLLLLLLLUUNNK........",
    ".......KLYYYLLLLLUUNNK.......",
    "......KYYYYYYYLLLLUUNNK......",
    ".....KYYYYYYYYYLLLLUNNNK.....",
    ".....KYYYYYYYYYLLLLUUNNK.....",
    "....KLYYYYYYYYYLLLLLUNNK.....",
    "....KLLYYYYYYYLLLLLLUUNNK....",
    "....KLLLLYYYLLLLLLLLUUNNK....",
    "....KLLLLLLLLLLLLLLLUUNNK....",
    "....KLLLLLLLLLLLLLLLUUNNK....",
    "....KULLLLLLLLLLLLLUUUNNK....",
    ".....KLLLLLLLLLLLLLUUNNK.....",
    ".....KULLLLLLLLLLLUUUNNK.....",
    ".....KLLLLLLLLLLLLLUUNNK.....",
    "....KLLLLLLLLLLLLLLLUUNK.....",
    "...KLLLYYYLLLLLLLLLLLUUNK....",
    "..KLLLYYWYYLLLLLLLLLLLUUNK...",
    ".KLLLYYWWWYYLLLLLLLLLLLUNNK..",
    ".KLLYYWWWWWYYLLLLLLLLLLUUNK..",
    ".KLLYYYWWWYYYLLLLLLLLLLUUNNK.",
    "KLLLYYYYWYYYYLLLLLLLLLLLUNNK.",
    "KLLLLYYYYYYYLLLLLLLLLLLLUUNK.",
    "KLLLLLYYYYYLLLLLLLLLLLLLUUNNK",
    "KLLLLLLYYYLLLLLLLLLLLLLLUUNNK",
    "KLLLLLLLLLLLLLLLLLNLLLLLUUNNK",
    "KULLLLLLLLLLLLLLLNNNLLLUUUNNK",
    "KNLLLLLLLLLLLLLLLLNLLLLUUNNNK",
    ".KLLLLLLLLLLLLLLLUUULLLUUNNK.",
    ".KULLLLLLLLLLLLLUUUUULUUUNNK.",
    ".KNULLLLLLLLLLLLLUUULUUUNNNK.",
    "..KUULLLLLLLLLLLLLLLUUUUNNK..",
    "..KNUULLLLLLLLLLLLLUUUUNNNK..",
    "...KNUULLLLLLLLLLLUUUUNNNK...",
    "....KNUUUULLLLLUUUUUUNNNK....",
    ".....KNNUUUUUUUUUUUNNNNK.....",
    "......KNNNNUUUUUNNNNNNK......",
    ".......KKNNNNNNNNNNNKK.......",
    ".........KKKNNNNNKKK.........",
    "............KKKKK............"
  ] };

  const small = { x: 30, y: 7, rows: [
    "..........KKK..........",
    ".........KHUHK.........",
    ".........KHUHK.........",
    ".........KHUHK.........",
    ".........KHUHK.........",
    ".........KHUHK.........",
    ".........KHUHK.........",
    ".......KKKNNNKKK.......",
    "......KNLLLUNNNNK......",
    ".....KLLYLLLLUNNNK.....",
    "....KLLYYYLLLLUNNNK....",
    "....KLYYYYYLLLUUNNK....",
    "...KLLLYYYLLLLLUNNK....",
    "...KLLLLYLLLLLLUUNNK...",
    "...KLLLLLLLLLLLUUNNK...",
    "...KULLLLLLLLLUUUNNK...",
    "....KLLLLLLLLLUUNNK....",
    "....KULLLLLLLUUUNNK....",
    "....KLLLLLLLLLUNNNK....",
    "...KLLLLLLLLLLLUUNNK...",
    "..KLLYYYLLLLLLLLUUNNK..",
    ".KLLYYWYYLLLLLLLLUNNK..",
    ".KLYYWWWYYLLLLLLLUUNNK.",
    ".KLYYYWYYYLLLLLLLUUNNK.",
    "KLLYYYYYYYLLLLLLLLUUNNK",
    "KLLLYYYYYLLLLLLLLLUUNNK",
    "KLLLLYYYLLLLLLLLLLUUNNK",
    "KULLLLLLLLLLLLLLLUUUNNK",
    "KULLLLLLLLLLLLLLLUUUNNK",
    ".KLLLLLLLLLLLLLLLUUNNK.",
    ".KULLLLLLLLLLLLLUUUNNK.",
    "..KULLLLLLLLLLLUUUNNK..",
    "..KUULLLLLLLLLUUUUNNK..",
    "...KUUUULLLUUUUUUNNK...",
    "....KNUUUUUUUUUNNNK....",
    ".....KKNUUUUUNNNKK.....",
    ".......KKNNNNNKK.......",
    ".........KKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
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
    const lean = .16 * pulse(t, 5, 13, 14, 22);
    const rebound = .21 * Math.sin((t - 14) * .24) * pulse(t, 13, 16, 23, 57);
    tilt(small, 41, 8, -rebound);
    tilt(big, 15, 7, -lean + .47 * rebound);
    paint(tendril);
    return canvas;
  };
})();
return bottlegourd_16bit;
},
function(){
const xylophone_16bit = (() => {
  // 虹の木琴　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", C: "#daeaff", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    Q: "#0b5263", Z: "#10959a", X: "#3bd7bf", z: "#9cffe7",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    f: "#49266a", g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff",
    t: "#ffdab3", o: "#ff6b22"
  };

  const rack = { x: -1, y: 17, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHK.",
    "KHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHK",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHK",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHK",
    "KHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHK",
    "KHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHK",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".........................................................",
    ".........................................................",
    ".........................................................",
    ".........................................................",
    ".........................................................",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHK.",
    "KHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHK",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHK",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHK",
    "KHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHK",
    "KHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHK",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const key0 = { x: 2, y: 8, rows: [
    "...KKK...",
    "..KEEEK..",
    ".KEPPPEK.",
    "KMRRRREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMPRCREMK",
    "KMPDDDEMK",
    "KMPRDREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMPRCREMK",
    "KMPDDDEMK",
    "KMPRDREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMPRRREMK",
    "KMRRRREMK",
    "KMERREEMK",
    ".KMEEEMK.",
    "..KMMMK..",
    "...KKK..."
  ] };

  const key1 = { x: 9, y: 9, rows: [
    "...KKK...",
    "..KJJJK..",
    ".KJtttJK.",
    "KHooooJHK",
    "KHtoooJHK",
    "KHtoooJHK",
    "KHtoooJHK",
    "KHtoooJHK",
    "KHtoooJHK",
    "KHtoooJHK",
    "KHtoCoJHK",
    "KHtDDDJHK",
    "KHtoDoJHK",
    "KHtoooJHK",
    "KHtoooJHK",
    "KHtoooJHK",
    "KHtoooJHK",
    "KHtoooJHK",
    "KHtoooJHK",
    "KHtoooJHK",
    "KHtoooJHK",
    "KHtoooJHK",
    "KHtoooJHK",
    "KHtoooJHK",
    "KHtoooJHK",
    "KHtoCoJHK",
    "KHtDDDJHK",
    "KHtoDoJHK",
    "KHtoooJHK",
    "KHtoooJHK",
    "KHtoooJHK",
    "KHtoooJHK",
    "KHtoooJHK",
    "KHooooJHK",
    "KHJooJJHK",
    ".KHJJJHK.",
    "..KHHHK..",
    "...KKK..."
  ] };

  const key2 = { x: 16, y: 10, rows: [
    "...KKK...",
    "..KGGGK..",
    ".KGFFFGK.",
    "KOYYYYGOK",
    "KOFYYYGOK",
    "KOFYYYGOK",
    "KOFYYYGOK",
    "KOFYYYGOK",
    "KOFYYYGOK",
    "KOFYCYGOK",
    "KOFDDDGOK",
    "KOFYDYGOK",
    "KOFYYYGOK",
    "KOFYYYGOK",
    "KOFYYYGOK",
    "KOFYYYGOK",
    "KOFYYYGOK",
    "KOFYYYGOK",
    "KOFYYYGOK",
    "KOFYYYGOK",
    "KOFYYYGOK",
    "KOFYYYGOK",
    "KOFYYYGOK",
    "KOFYYYGOK",
    "KOFYCYGOK",
    "KOFDDDGOK",
    "KOFYDYGOK",
    "KOFYYYGOK",
    "KOFYYYGOK",
    "KOFYYYGOK",
    "KOFYYYGOK",
    "KOYYYYGOK",
    "KOGYYGGOK",
    ".KOGGGOK.",
    "..KOOOK..",
    "...KKK..."
  ] };

  const key3 = { x: 23, y: 11, rows: [
    "...KKK...",
    "..KNNNK..",
    ".KNLLLNK.",
    "KVUUUUNVK",
    "KVLUUUNVK",
    "KVLUUUNVK",
    "KVLUUUNVK",
    "KVLUUUNVK",
    "KVLUCUNVK",
    "KVLDDDNVK",
    "KVLUDUNVK",
    "KVLUUUNVK",
    "KVLUUUNVK",
    "KVLUUUNVK",
    "KVLUUUNVK",
    "KVLUUUNVK",
    "KVLUUUNVK",
    "KVLUUUNVK",
    "KVLUUUNVK",
    "KVLUUUNVK",
    "KVLUUUNVK",
    "KVLUUUNVK",
    "KVLUUUNVK",
    "KVLUCUNVK",
    "KVLDDDNVK",
    "KVLUDUNVK",
    "KVLUUUNVK",
    "KVLUUUNVK",
    "KVLUUUNVK",
    "KVUUUUNVK",
    "KVNUUNNVK",
    ".KVNNNVK.",
    "..KVVVK..",
    "...KKK..."
  ] };

  const key4 = { x: 30, y: 12, rows: [
    "...KKK...",
    "..KZZZK..",
    ".KZzzzZK.",
    "KQXXXXZQK",
    "KQzXXXZQK",
    "KQzXXXZQK",
    "KQzXXXZQK",
    "KQzXCXZQK",
    "KQzDDDZQK",
    "KQzXDXZQK",
    "KQzXXXZQK",
    "KQzXXXZQK",
    "KQzXXXZQK",
    "KQzXXXZQK",
    "KQzXXXZQK",
    "KQzXXXZQK",
    "KQzXXXZQK",
    "KQzXXXZQK",
    "KQzXXXZQK",
    "KQzXXXZQK",
    "KQzXXXZQK",
    "KQzXXXZQK",
    "KQzXCXZQK",
    "KQzDDDZQK",
    "KQzXDXZQK",
    "KQzXXXZQK",
    "KQzXXXZQK",
    "KQXXXXZQK",
    "KQZXXZZQK",
    ".KQZZZQK.",
    "..KQQQK..",
    "...KKK..."
  ] };

  const key5 = { x: 37, y: 13, rows: [
    "...KKK...",
    "..KbbbK..",
    ".KbdddbK.",
    "KaccccbaK",
    "KadcccbaK",
    "KadcccbaK",
    "KadcCcbaK",
    "KadDDDbaK",
    "KadcDcbaK",
    "KadcccbaK",
    "KadcccbaK",
    "KadcccbaK",
    "KadcccbaK",
    "KadcccbaK",
    "KadcccbaK",
    "KadcccbaK",
    "KadcccbaK",
    "KadcccbaK",
    "KadcccbaK",
    "KadcccbaK",
    "KadcccbaK",
    "KadcCcbaK",
    "KadDDDbaK",
    "KadcDcbaK",
    "KadcccbaK",
    "KaccccbaK",
    "KabccbbaK",
    ".KabbbaK.",
    "..KaaaK..",
    "...KKK..."
  ] };

  const key6 = { x: 44, y: 14, rows: [
    "...KKK...",
    "..KgggK..",
    ".KgiiigK.",
    "KfhhhhgfK",
    "KfihhhgfK",
    "KfihChgfK",
    "KfiDDDgfK",
    "KfihDhgfK",
    "KfihhhgfK",
    "KfihhhgfK",
    "KfihhhgfK",
    "KfihhhgfK",
    "KfihhhgfK",
    "KfihhhgfK",
    "KfihhhgfK",
    "KfihhhgfK",
    "KfihhhgfK",
    "KfihhhgfK",
    "KfihhhgfK",
    "KfihhhgfK",
    "KfihChgfK",
    "KfiDDDgfK",
    "KfihDhgfK",
    "KfhhhhgfK",
    "KfghhggfK",
    ".KfgggfK.",
    "..KfffK..",
    "...KKK..."
  ] };

  const ball = { x: -6, y: -6, rows: [
    ".....KKK.....",
    "..KKKJJJKK...",
    ".KOOIIIOOJK..",
    ".KOIWWWIOJJK.",
    "KOIIWWWIIOJK.",
    "KOOIIIIIOOJHK",
    "KOOOIIIOOOJHK",
    "KHOOOOOOOJJHK",
    ".KOOOOOOOJHK.",
    ".KHHHJJJHHHK.",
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
    const keys = [key0, key1, key2, key3, key4, key5, key6];
    const tune = [0, 4, 1, 5, 2, 6, 3, 5];
    const beat = Math.floor(t / 7), age = t % 7;
    const tap = pulse(age, 1, 4, 5, 7);
    paint(rack);
    keys.forEach((key, i) => paint(key, 0, tune[beat] === i ? Math.round(tap * 2) : 0));
    for (let side = 0; side < 2; side++) {
      const active = beat % 2 === side;
      const target = active ? tune[beat] : tune[(beat + 1) % tune.length];
      const previous = tune[(beat + tune.length - 1) % tune.length];
      const x = 6 + Math.round(7 * (active ? target : previous + (target - previous) * age / 6));
      const y = 6 + (active ? Math.round(tap * 20) : 0);
      const grip = side ? 54 : 1;
      stroke(grip, 0, x, y, 5, "K");
      stroke(grip, 0, x, y, 3, "O");
      stroke(grip, 0, x, y, 1, "I");
      paint(ball, x, y);
    }
    return canvas;
  };
})();
return xylophone_16bit;
},
function(){
const restcamp_16bit = (() => {
  // 野営して回復　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    o: "#ff6b22"
  };

  const blanket = { x: -1, y: 16, rows: [
    "....................KKKKKKKKKKKKKK.....................",
    "..................KKcccccbaaaaaaaaKKKKKKKKKKKKK........",
    ".................KccdddccccbbbbbbHHHHHaaaaaaaaaKK......",
    "................KcdddddddcccbccccHTTTHbbbbbbbbbaaKK....",
    "...............KccddddbbbccccbcccHYYTHcccccccccbaaaKK..",
    "...............KcdddbbbbbbbccbbddHYYTHcccccccccccbaaaK.",
    "...............KccdbbbddabbbcbbddHYYTHddddddddccccbaaK.",
    "..............KcccdbbddaaabbccbccHYYTHddddddddccccbaaK.",
    "..............KaccbbddaaaaabbbbacHYYTHcccccccccccbbaaK.",
    "..............KaccbbcccaaacbbbbacHGGGHcccccccccccbbaaK.",
    "..............KaccbbccccaccbbbbacYYYGGccccccccccbbbaaK.",
    ".............KHHbccbbcccccbbbbbcHYYYGGHcccccccccbbaaaK.",
    "...........KKHHOabcbbbcccbbbbbabHYYYGGHccccccccbbbaaHK.",
    ".........KKHHOOOaabbbbbbbbbbbaabHHGGGHHbbbbbbbbbbbaaHK.",
    "........KHHOOOTTTaabbbbbbbbbaabbbHHHHHbbbbbbbbbbbbaaHK.",
    "......KKHHOOTTJIITaaabbbbbaaaaaaaHHHHHbbbbbbbbbbbbaaHK.",
    "....KKHHOOTTTIIIIJTaaaaaaaaaaaaaaHHHHHaaaaaaaaaaaaaaJK.",
    "..KKHHOOTTTIIIIIJJJJTTaaaTTTTTTTTTTTJaaaaaaaaaaaaaaaJHK",
    ".KHHOOTTTIIIIITTTJJJJJTTTTTTTTTTTTOOOOJJJHYYYGGHHJJJJHK",
    "KHHOOTTIIIIITTTTTTTJJJJJTTTTTTTTTOOOOOOOJHHGGGHHJJJJHHK",
    "KHJJOTTIIITTTTTTTTTTTJJJJJTTTTTOOOOOOOOHGGHHHHHJJJHHHK.",
    ".KJJOTTTTTTTTTTTTTTTTTTJJJJJTTOOOOOOOOGGGGHHHHJJHHHKK..",
    ".KHJJOTTTTTTTTTTTTTTTTTTTJJJJJOOOOOOGGGGHHHJJJHHHKK....",
    "..KJJOTTTTTTTTTTTTTTTTTTTTTJJJJJOOOGGGGHHJJJHHHKK......",
    "..KHJJTTTTTTTTTTTTTTTTTTTTOOOJJJJGGGGHHHJJHHHKK........",
    "...KJJOOOOOOOOOTTTTTTTTTOOOOOOOHGGGHHHJJHHHKK..........",
    "...KHJJOOOOOOOOOOOOOOOOOOOOOOOGGGHHHJJJHHKK............",
    "....KJJOOOOOOOOOOOOOOOOOOOOOGGGGHHHJJHHHK..............",
    "....KHJJJJJOOOOOOOOOOOOOOOOGGGHHHJJHHHKK...............",
    ".....KJJJJJJJJJJJOOOOOOOOOOGHHHHJHHHKK.................",
    ".....KHHHHJJJJJJJJJJJJJJOOOHHHJHHHKK...................",
    "......KKKKHHHHHHJJJJJJJJJJJHJHHHKK.....................",
    "..........KKKKKKKHHHHHHJJJJHHHKK.......................",
    ".................KKKKKKKHHHHKK.........................",
    "........................KKKK..........................."
  ] };

  const moon = { x: 5, y: -2, rows: [
    "........K............",
    ".....KKKYK...........",
    "....KYYYYK...........",
    "...KYYYYK............",
    "..KYYYYYK............",
    ".KYYYYYK.............",
    ".KYYWWWK.............",
    ".KYWWWWWK............",
    "KYYYWWWK.............",
    "KYYYYYYK.............",
    "KYYYYYYYK............",
    "KGYYYYYYK............",
    "KOYYYYYYYK...........",
    "KOYYYYYYYK...........",
    ".KGYYYYYYYKK.........",
    ".KOGYYYYYYYYKK.....K.",
    "..KOGYYYYYYYYYKKKKKOK",
    "..KOOGGGYYYGGGGGGGOOK",
    "...KOOGGGGGGGGGGGOOK.",
    "....KOOOOGGGGGOOOOK..",
    ".....KKOOOOOOOOOKK...",
    ".......KKOOOOOKK.....",
    ".........KKKKK......."
  ] };

  const sun = { x: 17, y: -5, rows: [
    ".................KK.................",
    "................KGGK................",
    "................KGGK................",
    "................KGGK................",
    "................KGGK................",
    "...............KKGGK................",
    ".............KKGGGGGKK..............",
    "...........KKGGGGGGGGGKK.....KK.....",
    "....KK....KGGGGGGGGGGGGGK..KKTTK....",
    "...KTTKK.KGGGGYYYGGGGGGGGKKTTTTK....",
    "...KTTTTKOGGYYYYYYYGGGGGGOTTTTK.....",
    "....KTTTTGGYYYYYYYYYGGGGGGTTKK......",
    ".....KKTTGGYYYYYYYYYooGGGGOK........",
    ".......KGGGYYYYYYYYYooooGGGK........",
    "......KOGGooYYYYYYYooooooGGOK.......",
    "......KOGGooooYYYooooooooGGOK.......",
    ".KKKKKKOGoooooooooooooooooGOKKKKKKK.",
    "KGGGGGKOGoooooooooooooooooGOKGGGGGGK",
    "KGGGGGKOOoooooooooooooooooOOKGGGGGGK",
    ".KKKKK.KOGoooooooooooooooGOK.KKKKKK.",
    ".......KOOoooooooooooooooOOK........",
    "........KOGoooooooooooooGOK.........",
    "........KOOGGoooooooooGGOOK.........",
    ".........KOOOGGoooooGGOOOK..........",
    "..........KOOOOGGGGGOOOOK...........",
    "...........KKOOOOOOOOOKK............",
    ".............KKOOOOOKK..............",
    "...............KKKKK................"
  ] };

  const love = { x: 10, y: 4, rows: [
    "....KKKKK....KKKKK....",
    "...KMMMMMK..KMMMMMK...",
    "..KMMEREEMKKMEEREEMK..",
    ".KMEERRREEKMEERRREEMK.",
    "KMERRRWRREMERRRRRREMMK",
    "KMRRRWWWRRERRRRRRRREMK",
    "KMRRWWWWWRRRRRRRRRREMK",
    "KMERRWWWRRRRRRRRRREEMK",
    "KMERRRWRRRRRRRRRRREEMK",
    "KMERRRRRRRRRRRRRREEEMK",
    ".KMERRRRRRRRRRRRREEMK.",
    "..KMEERRRRRRRRRREEMK..",
    "...KMEERRRRRRREEMMK...",
    "....KMEERRRRREEMMK....",
    ".....KMMEEREEEMMK.....",
    "......KMMEEEMMKK......",
    ".......KMMEMMK........",
    "........KMMMK.........",
    ".........KMK..........",
    "..........K..........."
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
    const sunrise = pulse(t, 23, 36, 58, 68);
    const down = pulse(t, 10, 26, 58, 71);
    if (down < .97) paint(moon, 6, Math.round(23 * down));
    if (sunrise > 0) paint(sun, 0, Math.round(25 * (1 - sunrise)));
    if (down < .3) shine(34, 8, t % 8 < 4 ? 3 : 1, "Y");
    paint(blanket);
    const heart = pulse(t, 34, 43, 51, 60);
    if (heart > 0) stretch(love, 20, 21, heart, heart, -4, 5 - Math.round((t - 34) * .54));
    return canvas;
  };
})();
return restcamp_16bit;
},
function(){
const autosave_16bit = (() => {
  // 自動保存中　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", E: "#bf1c39",
    R: "#f43c49", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    V: "#154336", U: "#4db349", L: "#adec55", a: "#202e63",
    b: "#2a56ae", c: "#258ee8"
  };

  const diskette = { x: -2, y: -2, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "..KKKaaaaaKKKKSSSSSSSSSSSSSSSSSSSSSSKKKKKK.........",
    ".KKKabbbbbKKKSWWWWWWWWWCCCCCCCCCCCCCSKKaKKK........",
    "KKKabbccccKKBAWWWAAAAAAAAAAABBBBBBBASBKaaKKK.......",
    "KKabbcccccKKBAWWWAAAAAAAAAAABaaaaaBASBKbaaKKK......",
    "KKabccccccKKBAWWWAAAAAAAAAAABaaaaaBASBKbbaaKKK.....",
    "KKabccccccKKBAWWWAAAAAAAAAAABaaaaaBASBKbbbaaKKK....",
    "KKabccccccKKBAWWWAAAAAAAAAAABaaaaaBASBKbbbbaaKKK...",
    "KKabccccccKKBAWWWAAAAAAAAAAABaaaaaBASBKbbbbbaaKKK..",
    "KKabccccccKKBAWWWAAAAAAAAAAABaaaaaBASBKbbbbbbaaKKK.",
    "KKabccccccKKBAWWWAAAAAAAAAAABaaaaaBASBKbbbbbbbaaKKK",
    "KKabccccccKKBAWWWAAAAAAAAAAABaaaaaBASBKbbbbbbbbaaKK",
    "KKabccccccKKBAWWWAAAAAAAAAAABaaaaaBASBKbbbbbbbbaaKK",
    "KKabccccccKKBAWWWAAAAAAAAAAABaaaaaBASBKbbbbbbbbaaKK",
    "KKabccccccKKBAWWWAAAAAAAAAAABaaaaaBASBKbbbbbbbbaaKK",
    "KKabccccccKKBAAAAAAAAAAAAAAABaaaaaBASBKbbbbbbbbaaKK",
    "KKabccccccKKBSAAAAAAAAAAAAAAAAAAAAASSBKbbbbbbbbaaKK",
    "KKabccccccKKKBSSSSSSSSSSSSSSSSSSSSSSBKKbbbbbbbbaaKK",
    "KKabccccccKKKKBBBBBBBBBBBBBBBBBBBBBBKKKbbbbbbbbaaKK",
    "KKabccccccKKKKKKKKKKKKKKKKKKKKKKKKKKKKKbbbbbbbbaaKK",
    "KKabccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaKK",
    "KKabccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaKK",
    "KKabccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaKK",
    "KKabccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaKK",
    "KKabccccccbbSSSSSSSSSSSSSSSSSSSSSSSSSSbbbbbbbbbaaKK",
    "KKabccccccbSWWWWWWWWWWWCCCCCCCCCCCCCCCSbbbbbbbbaaKK",
    "KKabccccccSAERRRRRRRRRRRRRRRRRRRRRRRRESSbbbbbbbaaKK",
    "KKabcccccBAAERRRRRRRRRRRRRRRRRRRRRRRREASBbbbbbbaaKK",
    "KKabcccccBAWEEEEEEEEEEEEEEEEEEEEEEEEEEWSBbbbbbbaaKK",
    "KKabcccccBAWEEEEEEEEEEEEEEEEEEEEEEEEEEWSBbbbbbbaaKK",
    "KKabcccccBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBbbbbbbaaKK",
    "KKabcccccBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBbbbbbbaaKK",
    "KKabcccccBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBbbbbbbaaKK",
    "KKabcccccBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBbbbbbbaaKK",
    "KKabcccccBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBbbbbbbaaKK",
    "KKabcccccBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBbbbbbbaaKK",
    "KKabcccccBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBbbbbbbaaKK",
    "KKabcccccBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBbbbbbbaaKK",
    "KKabcccccBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBbbbbbbaaKK",
    "KKabcccccBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBbbbbbbaaKK",
    "KKabKSSScBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBbbbbbbaaKK",
    "KKabKSSScBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBbbbbbbaaKK",
    "KKabKKKKcBAAWWWWWWWWWWWWWWWWWWWWWWWWWWASBbbbbbbaaKK",
    "KKabKKKKcBSAAWWWWWWWWWWWWWWWWWWWWWWWWASSBbbbbbbaaKK",
    "KKabbbccccBSAAAAAAAAAAAAAAAAAAAAAAAAASSBbbbbbbbaaKK",
    "KKaabbbbbbbBSSSSSSSSSSSSSSSSSSSSSSSSSSBbbbbbbbaaaKK",
    "KKKaabbbbbbbBBBBBBBBBBBBBBBBBBBBBBBBBBbbbbbbbaaaKKK",
    ".KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.",
    "..KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const button = { x: 26, y: 24, rows: [
    "............KKKKKKK............",
    ".........KKKDDDDDDDKKK.........",
    ".......KKaaaaaaaaaaaDDK........",
    "......KaaaaaaaaaaaaaaaDKK......",
    ".....KaaaaaaaaaaaaaaaaaDDK.....",
    "....KaaaaaaaaaaaaaaaaaaaDDK....",
    "...KaaaaaaaaaaaaaaaaaaaaaDKK...",
    "...KaaaaaaaaaaaaaaaaaaaaaDDK...",
    "..KaaaaaaaaaaaaaaaaaaaaaaaDDK..",
    "..KaaaaaaaaaaaaaaaaaaaaaaaDDK..",
    ".KDaaaaaaaaaaaaaaaaaaaaaaaaDDK.",
    ".KaaaaaaaaaaaaaaaaaaaaaaaaaDDK.",
    ".KaaaaaaaaaaaaaaaaaaaaaaaaaDDK.",
    "KKaaaaaaaaaaaaaaaaaaaaaaaaaaDKK",
    "KKDaaaaaaaaaaaaaaaaaaaaaaaaaDKK",
    "KKDaaaaaaaaaaaaaaaaaaaaaaaaaDKK",
    "KKDaaaaaaaaaaaaaaaaaaaaaaaaaDKK",
    "KKDaaaaaaaaaaaaaaaaaaaaaaaaaDKK",
    ".KDDaaaaaaaaaaaaaaaaaaaaaaaDDK.",
    ".KKDaaaaaaaaaaaaaaaaaaaaaaaDKK.",
    ".KKDaaaaaaaaaaaaaaaaaaaaaaaDKK.",
    "..KKDaaaaaaaaaaaaaaaaaaaaaDKK..",
    "..KKKaaaaaaaaaaaaaaaaaaaaaKKK..",
    "...KKDaaaaaaaaaaaaaaaaaaaDKK...",
    "...KKKDaaaaaaaaaaaaaaaaaDKKK...",
    "....KKKKaaaaaaaaaaaaaaaKKKK....",
    ".....KKKKDaaaaaaaaaaaDKKKK.....",
    "......KKKKKKDaaaaaDKKKKKK......",
    "........KKKKKKKKKKKKKKK........",
    "..........KKKKKKKKKKK..........",
    ".............KKKKK............."
  ] };

  const tick = { x: 31, y: 31, rows: [
    "...................KKKKK.",
    "..................KLLUUVK",
    ".................KLLLUUVK",
    "................KLLLUUUVK",
    "...............KLLLUUUUVK",
    "..............KLLLUUUUVVK",
    ".KKKKK.......KLLLUUUUVVK.",
    "KULLUVK......KLLUUUUVVK..",
    "KULLLUVK....KLLLUUUUVK...",
    "KUULLLUVK..KLLLUUUUVVK...",
    "KUUULLLUVKKLLLUUUUVVK....",
    "KVUUULLLUVLLLUUUUVVK.....",
    ".KVUUULLLLLLUUUUVVK......",
    "..KVUUULLLLUUUUVVK.......",
    "...KVUUULLUUUUUVK........",
    "....KVUUUUUUUUVVK........",
    ".....KVUUUUUUVVK.........",
    "......KVUUUUVVK..........",
    ".......KVVVVVK...........",
    "........KKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
    const t = frame % 54;
    paint(diskette);
    paint(button);
    if (t < 36) {
      for (let j = 0; j < 47; j++) {
        const a = t * Math.PI / 18 - Math.PI / 2 - j * .093;
        const x = 41 + Math.round(10 * Math.cos(a));
        const y = 39 + Math.round(10 * Math.sin(a));
        disk(x, y, j < 32 ? 2 : 1, j < 8 ? "Y" : j < 30 ? "G" : "O");
      }
    } else {
      const s = Math.min(1, (t - 35) / 4) + .1 * pulse(t, 38, 40, 41, 44);
      stretch(tick, 41, 39, s, s);
      if (t < 44) shine(49, 33, 2);
    }
    return canvas;
  };
})();
return autosave_16bit;
}
]);
