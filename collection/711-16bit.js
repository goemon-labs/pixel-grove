window.pixelBatch("711-16bit",[
function(){
const goldfishscoop_16bit = (() => {
  // 夏祭りの金魚すくい　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", Q: "#0b5263", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", s: "#f39964",
    t: "#ffdab3"
  };

  const summer = { x: -1, y: -2, rows: [
    "......KKKKK............................",
    "....KKDDDDDKK...KKKKK..................",
    "...KDBBBBBDDDKKKDDDDDKKKK..............",
    "..KBBBBBBBBBDDDDDDDDDDDDKKK............",
    ".KBBBBBBBBBBBDKDDDDDDDDDDDKK...........",
    ".KBBBBBBBBBBBDDDDDDDDDDDDDDDK..........",
    "KBBBBBBBBBBBBBDDDDDDDDDDDDDDDK.........",
    "KBBBBBBBBBBBBBDKDBBDDDDDDDDDDDK........",
    "KBBBBBBBBGGGBBDBSSBDDDDDDDDDDDDK.......",
    "KKBBBBBBYYYGGDSSBBDDDDDDDDDDHDDKK......",
    ".KBBBBBYYYYYGGBBDDDDDDDDDDDDDDDDK......",
    ".KKBBBHGYYYGGGHDDDDDDDDDDDDDDDDHKK.....",
    ".KKKGGHGGGGGGGHDDDDDDDDDDDDDDDDDKK.....",
    "..KYYYHRRRGGGHHDDDDDDDDDDDDDDDDDDK.....",
    ".KYYYYPPPRRGGHDDDDDDDDDDDDDDDDDDDDK....",
    "KHGYYMPPPRRMGGDDDDDDDDtDDDDDDDDDDDK....",
    "KHGGGMPPPRRMYGGDDDDDttttDDDttDDDDDK....",
    "KHHGGMMRRRMMGGGHDDttttttDDDttttDDtHK...",
    ".KHHGGMMMMMGGGGHttKKKttttDttttKKDtsK...",
    "..KHHHHMMMGGGGHHtKKWWKtttttttKWWKttK...",
    "...KHHHtHHGGGHHttKKWWKtttttttKWWKttK...",
    "...KKKtttHHHHHtttKKKKKtttttttKKKKttK...",
    "....KtttttHHHttttKKKKKtttttttKHHKtsK...",
    "....KtttttttsttttKHHHKttttttttKKttK....",
    "....KtttttttsttPPPKKKttttttttttPPPK....",
    ".....KtttttHsPPPPPPPttttttttttPPPPPK...",
    "......KtttKHHssPPPtttttHtttHtttPPPK....",
    ".......KKKKHHHssttttttttHHHttttHKK.....",
    ".....KKbbbbbKHHssstttttttttttsKK.......",
    "....KcccccccbbHHHsssstttttssHK.........",
    "...KcccccccccbbCHHHHsssssHHCaKKKKK.....",
    "..KcccccccccccbbCCaHHHHHCCCaabbbbbK....",
    ".KcccccccccccccbCCCCaaCCCCacccccccbK...",
    ".KcccccccccccccbaCCCCCCCCacccccccccbK..",
    ".KcccccccccccccbabaCCCCaaacccccccccbbK.",
    ".KaccccccccccCCbaEEEEEEEEcccccccccccbK.",
    "..KacccccccccCCaPPPPPPPPPcccccccccccbaK",
    "..KaacccccccbCCCRRRRRRRRRcccccccccccbaK",
    "...KaaabbbbbaaCCGGGGGGGGGacccccccccbbaK",
    "....KaaaaaaaaaCCRRRRRRRRRRcccccccccbaK.",
    ".....KKKaaaEEECCEEEEEEEEEEacccccccbaaK.",
    "......KKaaMMMMMMMMMMMMMMMMMaabbbbbaaK..",
    "......KKaabbbbbbaaaaaaaaaaaaaaaaaaaK...",
    "......KKaabbbbWbaaaaaaaaaaaaaaaaaKK....",
    "......KKaabbbWPWaaaaaaaaaaaaaaaKK......",
    "......KKaabbWPPPWaaaaaaaWaaaaaaKK......",
    "......KaaabbbWPWaaaaaaaWPWaaaaaKK......",
    "......KaabbbbbWaaaaaaaWPPPWaaaaaK......",
    ".....KKaabbbbbbaaaaaaaaWPWaaaaaaKK.....",
    ".....KKaabbbbbbaaaaaaaaaWaaaaaaaKK.....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKHK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKHK....",
    "......KDJJOOOOOJJJJHDJJOOOOOJJJJHHDK...",
    ".......KDDJJJJJJJHDDDDDJJJJJJJHDDDK....",
    "........KDDDDDDDDDDDKKDDDDDDDDDDDK.....",
    ".........KKKDDDDDKKK..KKKDDDDDKKK......",
    "............KKKKK........KKKKK........."
  ] };

  const bowl = { x: 24, y: 35, rows: [
    "...........KKKKKKKKK.........",
    "......KKKKKnnnnnnnnnKKKKK....",
    "....KKnnnnndddddddddnnnnnKK..",
    "...KnndddddddddddddddddddnnK.",
    "..KnndddddddddddddddddddddnnK",
    "..KQtttddddddddddddddddddnnQK",
    "..KFFFttnnndddddddddnnnnnQQK.",
    ".KFFFFFttQQnnnnnnnnnQQQQQQQK.",
    "KHtFFFtttHQQQQQQQQQQQQQQccQK.",
    "KHtttttttHddQQQQQQQddcccccK..",
    "KHHtttttHHWWdddddddddccccQK..",
    ".KHHtttHHWWWWdddddddcccccQK..",
    "..KHHHHHcddWWdddddddccccQK...",
    "...KHHHQccdddddddddcccccQK...",
    "....KKKQQcccccdddddccccQK....",
    ".......KKQQccccccccccQQK.....",
    ".........KKQQQQQQQQQQKK......",
    "...........KKKKKKKKKK........"
  ] };

  const scoop = { x: 12, y: 15, rows: [
    "............................KKKKK..........",
    "........................KKKKRRRRRKKKK......",
    "......................KKRRRRFFFFFRRRRKK....",
    ".....................KRRRFFFFWWWWWFFRRRK...",
    "....................KRRFFFWWWWWWWWWWWFRRK..",
    "...................KRRFFFWWWWWWWWWWWWWFRRK.",
    "...................KRRFFWWWWWWWWWWWWWWWRRK.",
    "..................KRRFFFWWWWWWWWWWWWWWWFRRK",
    "..................KRRFFFWWWWWWWWWWWWWWWFRRK",
    "..................KRRFFFFWWWWWWWWWWWWWFFRRK",
    "..................KMRRFFFFWWWWWWWWWWWFFRRMK",
    ".................KKKRRFFFFFFFWWWWWFFFFFRRK.",
    ".....KKK.......KKTTTMRRFFFFFFFFFFFFFFFRRMK.",
    "..KKKsssKK..KKKTTHHHHMRRRFFFFFFFFFFFRRRMK..",
    ".KtttttttsKKHTTHHHHHHHMMRRRRFFFFFRRRRMMK...",
    ".KtFFFFFtssTTHHHHHHKKKKMMMMMRRRRRMMMMMK....",
    "KttFFFFFttsHHHHHHKK....KKMMMMMMMMMMMKK.....",
    "KttFFFFFttsHHHKKK........KKKMMMMMKKK.......",
    "KtttttttttsHKK..............KKKKK..........",
    "KHtttttttssHK..............................",
    ".KtttttttsHK...............................",
    ".KHHHsssHHHK...............................",
    "..KHHHHHHHK................................",
    "...KKHHHKK.................................",
    ".....KKK..................................."
  ] };

  const rim = { x: 24, y: 39, rows: [
    "...KKKK....................K.",
    "..KQtttK.................KKQK",
    "..KFFFttKKKKKKKKKKKKKKKKKQQQK",
    ".KFFFFFttQQQQQQQQQQQQQQQQccK.",
    "KHtFFFtttHddddQQQQQQQQQccccK.",
    "KHtttttttHddddddddddddccccQK.",
    "KHHtttttHHWWdddddddddcccccK..",
    ".KHHtttHHWWWWddddddddccccQK..",
    "..KHHHHHcddWWdddddddcccccK...",
    "...KHHHQccddddddddddccccQK...",
    "....KKKQQcccccdddddccccQK....",
    ".......KKQQccccccccccQQK.....",
    ".........KKQQQQQQQQQQKK......",
    "...........KKKKKKKKKK........"
  ] };

  const fish = { x: 31, y: 17, rows: [
    ".K..................",
    "KMKK.....KKKKKK.....",
    "KMMMKK.KKRRRRREKK...",
    ".KMRMMKRPPPPPRRKEK..",
    ".KMMRRRPPPPPPPKWWEK.",
    ".KMMRRRRPPPPPKKWWKMK",
    "..KMMRRRRRRRRRKKKEMK",
    "..KMMRMRRRRRRRRKEMMK",
    "..KMRRRMMRRRRREMMMK.",
    ".KMMRRRMMMMMMMMMMK..",
    ".KMRRMMMKKKMMMKKK...",
    "KMMMKKKK...KKK......",
    ".KKK................"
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
    const k = (t + 20) % 64;
    const lift = pulse(k, 5, 18, 25, 38);
    const tip = pulse(k, 25, 33, 38, 50);
    const y = Math.round((1 - lift) * 9);
    paint(summer);
    paint(bowl);
    const released = pulse(k, 32, 42, 56, 63);
    tilt(scoop, 18, 33, .14 * tip - .045 * released, Math.round(2 * released), y - Math.round(11 * released));
    if (k > 3 && k < 59) {
      const fall = pulse(k, 26, 37, 58, 63);
      const py = k < 26 ? y : Math.round(fall * 16) - Math.round(3 * Math.sin(fall * Math.PI));
      tilt(fish, 42, 23, Math.sin(k * .9) * .17, 3 - Math.round(8 * fall), py - 1);
    }
    paint(rim);
    if (k > 36 && k < 43) shine(44, 37, 2);
    return canvas;
  };
})();
return goldfishscoop_16bit;
},
function(){
const quiltwyrm_16bit = (() => {
  // 毛糸玉の竜　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", H: "#733828", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", N: "#237942", Q: "#0b5263", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff",
    m: "#981859", r: "#de4180", p: "#ff90b5", u: "#ffcedc"
  };

  const yarn = { x: 1, y: 12, rows: [
    ".................KKKKKKKKK.................",
    ".............KKKKKKKKKKKKKKKKK.............",
    "...........KKKKKKKmmmmmmmKKKKKKK...........",
    ".........KKKKKmmrrrrrrpppmmmmKKKKK.........",
    "........KKKKmrrrrrrppppmmrrrmmmKKKK........",
    ".......KKKmrrrrrrpppurrrrrrrmmmmmKKK.......",
    "......KKKrrppppppprrrrrrrrpmmmpppmKKK......",
    ".....KKKrrpppprrrrrrrrmmpppmmuuppppKKK.....",
    "....KKKrrprrrrrrrrruummpppmmuuupppppKKK....",
    "...KKKrrrrrrrrrppuuummpppmmmuuppppmmmKKK...",
    "...KKrrprrrpuuuppuummmppmmmuuupppmmmpMKK...",
    "..KKKrrpppuuuuupuuummpppmmuuurpppmmppmKKK..",
    "..KKrrppuuuuupppuummmppmmuuurrrrmmppppmKKK.",
    ".KKKrruuuuuppppuuummppmmmuurrrrmmmppppmmKK.",
    ".KKrrpuuupppppuuummpppmmuuurrrmmmpppmmmmKK.",
    ".KKrppprppppppuummmppmmuuurrrrmmppprmmmmKK.",
    ".KKrpprrrppppuuummppmmmuurrrrmmppprrmmmmKK.",
    "KKKprrrrrrppuuummpppmmuuurrrmmmpprrmmmmmKKK",
    "KKMrrrrrrrrpuummmppmmuuurrrrmmppprrmmmmmMKK",
    "KKMrmmrrrrruuummrrmmmuurrrrmmppprrmmmmmmMKK",
    "KKMrmmmrrruuummrrmmmuuurrrmmmpprrmmmmmmmMKK",
    "KKMmppmmmruummmrrmmuuurrrmmmppprmmmmmmmmMKK",
    "KKMmppppmmuummrrmmuuurrrrmmppprrmmrmmmmmMKK",
    "KKKmmppppmmmmrrmmmuurrrrmmmpprrmmmmmmmmmKKK",
    ".KKMMMrpppmmmrrmmuuurrrmmmppprmmmrmmmmmMKK.",
    ".KKMMMMMppppmmmmuuurrrmmmppprrmmrmmmmmmMKK.",
    ".KKMmMMMMppppmmmuurrrrmmppprrmmmmmmmmmmMKK.",
    ".KKKMmuMMMmpppmmuurrrmmmpprrmmmmmmmmmmMKKK.",
    "..KKMMuuMMMMppppmmrrmmmppprrmmmmmmmmmMMKK..",
    "..KKKMmmmMMMMppppmmrmmppprrmmmmmmmmmmMKKK..",
    "...KKMMmmmmMMMMpppmmmmpprrmmmmmmmmmmMMKK...",
    "...KKKMMmmmmMMMMppppmmppmmmmmmmmmmmMMKKK...",
    "....KKKMMmmmuuMMMMpppmmmmmmmmmmmmmMMKKK....",
    ".....KKKMmmmmmmMMMMpppmmmmmmmmmmmMMKKK.....",
    "......KKKMMMmmmmmMMMppppmmmmmmmMMMKKK......",
    ".......KKKKMMMmmmmMMMMpppmmmmMMMKKKK.......",
    "........KKKKMMMMMMpMMMMppmmmMMMKKKK........",
    "..........KKKKKMMMMMMMMmMMmmKKKKK..........",
    "...........KKKKKKKKMMMMMKKKKKKKK...........",
    "..............KKKKKKKKKKKKKKK..............",
    "..................KKKKKKK.................."
  ] };

  const head = { x: 20, y: -2, rows: [
    "...KKKK..............KKK............",
    "..KKKKKKK...........KKKKK...........",
    "..KKHHKKKKK.........KKHKK...........",
    "..KKHYHHKKKKK......KKKHKKK..........",
    "..KKKYYYHHKKKK.....KKHFHKK..........",
    "...KKHYYYYHHKKK....KKHFHKKK.........",
    "...KKHYYYYYHHKKKKKKKKHFFHKK.........",
    "...KKKHYYYYYHKKKKKKKKFFFHKK.........",
    "....KKHYYYYYHHbbbbbbHFFFFKKK........",
    "....KKKHYYYYYHHcccccHFFFFHKK........",
    ".....KKHYYYYYHHdcccccHFFFFKKK.......",
    ".KKKKKKHHYYYYYHHddcccccHFFHKK.......",
    "KKKKKKKcHYYYHHdddddcccccbHHKK.......",
    "KKaaaaccHHnnnnnddddccccccbbKK.......",
    "KKKaaacdddnnnnndKKKKcccccbbKKK......",
    ".KKKacccddnnnnnKKKWWKcccccbbKK......",
    "..KKKcccdddddddKKKWWKcccccbbKKK.....",
    ".KKKaccccddddddKKKKKKcccccbbaKK.....",
    "KKKKaccccccddddKKKKKKbbbbbbbaKKKK...",
    "KKaaaccccccccccKKKKKKddddcccbbKKKK..",
    "KKKaabcccccccccKNNNNKddddddcccbbKKK.",
    ".KKKabccccccccccKKKKdddddddccKcbbKK.",
    "..KKaabccccccPPPccdddddddddcKKKbbKKK",
    "..KKKabbccccPPPPPcccdddddccccKcbbQKK",
    "...KKKabbccccPPPcccccccccccccccbbQKK",
    "....KKaabbbccccQcccccccccccccccbbQKK",
    "....KKKaabbbbbbbQcccccKKKKKKKKKKQKKK",
    ".....KKKaaabbbbbQQQcccccFFFFbbQQQKK.",
    "......KKaaaaabbbbQQQQbbbbFFFQQQQKKK.",
    ".....KKKabbaaaaaaaaQQQQQQFFQQQKKKK..",
    ".....KKaabbbbIaaaaaIKKQQQQFKKKKKK...",
    ".....KKaabbbbIIIIIIaKKKKKKKKKKK.....",
    ".....KKaabbbbIIIIIIaKKKKKKKK........",
    ".....KKabbbbbIIIIIIaKK..............",
    "....KKKabbbbbIIIIIIKKK..............",
    "....KKaabbbbbIIIIIIKK...............",
    "....KKaaabbbbIIIaaKKK...............",
    "....KKaaaaabbbbaaaKK................",
    "....KKKKaaaaabaaaKKK................",
    ".....KKKKKKaaaaaaKK.................",
    ".......KKKKKKKaaKKK.................",
    "..........KKKKKKKK..................",
    ".............KKKK..................."
  ] };

  const tail = { x: -1, y: 13, rows: [
    ".......K..........",
    "......KaK.........",
    ".....KaaK.........",
    "....KacaK.........",
    "...KaccYYK........",
    "..KaccYYYK........",
    ".KaacYYYK.........",
    "KaacYYYaK.........",
    "KacYYYaaK.........",
    "KacYYcaaaKK.......",
    "KaccccccaaaK......",
    ".KaccccccaaaK.....",
    ".KacccccccaaaKK...",
    ".KacccccccccaaaK..",
    ".KaccccccccccaaaK.",
    ".KaacccccccccccaaK",
    "..KaaaccccccccccK.",
    "...KaaaccccccccK..",
    "....KKaacccccaK...",
    "......KaaacaaK....",
    ".......KaaaaK.....",
    "........KKaK......",
    "..........K......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 15, 1, 1);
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
    const k = (t + 24) % 60;
    const out = pulse(k, 4, 20, 40, 54);
    const sneeze = pulse(k, 27, 30, 32, 37);
    const shift = Math.round(10 * (1 - out));
    const shake = Math.round(2 * Math.sin(k * 2.1) * sneeze);
    tilt(tail, 11, 31, -.36 * Math.sin(k * Math.PI / 15), -1);
    const thread = Math.round(23 * out);
    stroke(21, 49, 28 + thread, 48, 4, "M");
    stroke(21, 49, 28 + thread, 48, 2, "p");
    if (out < .95) {
      stretch(head, 29, 26, .57 + .43 * out, .57 + .43 * out, -shift, shift);
    } else tilt(head, 34, 31, .29 * sneeze);
    tilt(yarn, 22, 32, 1.45 * out, shake);
    if (k > 29 && k < 38) {
      const age = k - 30;
      const x = 50 + age;
      disk(x, 28, 3, "A");
      disk(x, 27, 2, "W");
      disk(x + 2, 32, 1, "n");
    }
    return canvas;
  };
})();
return quiltwyrm_16bit;
},
function(){
const frigatebird_16bit = (() => {
  // のど袋のグンカンドリ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", F: "#fff2ce", Z: "#10959a", d: "#64ceff"
  };

  const bird = { x: -1, y: 0, rows: [
    "...............................KKKKKK.....................",
    ".............................KKBBBBBDKK...................",
    "............................KBBBBBBBBBDKK.................",
    "...........................KBBBBBBBBBBBDDK................",
    "..........................KBBBBBBBBBBBBBDKK...............",
    ".........................KBBBBBBBBBBBBBBBDK...............",
    ".........................KBBBBBBBBKKKBBBBDDK..............",
    ".........................KBBBBBBBKKWWKBBBDDK..............",
    "........................KKBBBBBBBKKWWKBBBDDKKKK...........",
    "........................KKBBBBBBBKKKKKdBSSSSSSSKKKKKKK....",
    "........................KKBBBBBBBKKKKdddFFFFFFSSSSSSSSK...",
    "........................KKBBBBBBBKZZZKdSFFFFFFFFFFFFFFSK..",
    ".......................KKKDBBBBBBBKKKBBSFFFFFFFFFFFFFFFSK.",
    ".......................KKKKDBBBBBBBBBBSSSSSSSSSSFFFFFFFFSK",
    "....................KKKKKDKKDBBBBBBBBBDDDKKKKSSSSSSSSSSSK.",
    "..................KKDBBKDDDKDDDWWWWBDDDDDKK..KKKKKKKSSSSK.",
    "................KKBBBBKKDDDKKKDWWWWWWWWKKKK.........KSSK..",
    "...............KBBBBBBKDDDDDKKKWWWWWWWKKKK..........KSSK..",
    ".............KKBBBBBBKKDDDDDDDKWWWWWKKKKK...........KSK...",
    "............KBBBBBBBBKKDDDDDDDDWWWWKKKK..............K....",
    "............KBBBBBBBBKKDDDDDDDDWWWKDDK....................",
    "...........KBBBBBBBBKKKDDDDDDKKWKKKDDDK...................",
    "..........KBBBBBBBBBKKDDDDDDKKKKKKBBDDK...................",
    "..........KBBBBBBBBBKKDDDDKKKKKKKKBBDDDK..................",
    "..........KBBBBBBBBBKKDDDKKKKKKKKKBBDDDK..................",
    ".........KBBBBBBBBBBKKDKKKKKKKKKKBBBBDDK..................",
    ".........KBBBBBBBBBBKKKKKKKKKKKKKBBBBDDDK.................",
    ".........KBBBBBBBBBKKKKKKKKKKKKKBBBBBDDDK.................",
    ".........KBBBBBBBBBKKKKKKKKKKKKKBBBBBDDDK.................",
    ".........KBBBBBBBBBKKKKKKKBBBBBBBBBBBDDDK.................",
    "..........KBBBBBBBBBBBBBBBBBBBBBBBBBDDDDK.................",
    "..........KBBBBBBBBBBBBBBBBBBBBBBBBBDDDK..................",
    "..........KBBBBBBBBBBBBBBBBBBBBBBBBBDDDK..................",
    "..........KKBBBBBBBBBBBBBBBBBBBBBBBDDDDK..................",
    "........KKKKKBBBBBBBBBBBBBBBBBBBBBDDDDK...................",
    "......KKKKKKKBBBBBBBBBBBBBBBBBBBBBDDDDK...................",
    "....KKKKKKBBBBDBBBBBBBBBBBBBBBBBDDDDDK....................",
    "..KKKKKKBBBBDDDDBBBBBBBBBBBBBBBDDDDDDK....................",
    ".KKKKKBBBDDDDDDDDDBBBBBBBBBBBDDDDDDDK.....................",
    "KKKKKKKKKKKKDDDDDDDDDBBBBBDDDDDDDDDK......................",
    ".KKKKKK.KKKDDDDDKKDDDDDDDDDDDDDDDKK.......................",
    ".......KKKDDDDDDKKKKDDDDDDDDDDDKK.........................",
    "......KKKDDDDDDKKK..KKKDDDDDKKK...........................",
    ".....KKKKDDDDDKKK......KKKKK..............................",
    "....KKKKDDDDKKKK..........................................",
    "...KKKKDDDKKKK............................................",
    "...KKKDDDKKK..............................................",
    "..KKKDDKKK................................................",
    ".KKKDKKK..................................................",
    ".KKKKK....................................................",
    "KKKK......................................................",
    ".K........................................................"
  ] };

  const pouch = { x: 22, y: 12, rows: [
    "............KKKKKKK............",
    ".........KKKEEEEEEEKKK.........",
    ".......KKRRRRRRRRRRREEK........",
    "......KRRRRRRRRRRRRRRREKK......",
    ".....KRRPRRRRRRRRRRRRRRREK.....",
    "....KRRPRRRRRRRRRRRRRRRRREK....",
    "...KRRPRRRRRRRRRRRRRPPPRRRMK...",
    "...KRPRRRRRRRRRRRPPPWWWWPPRK...",
    "..KRRRRRRRRRRRRRRPPPWWWWPPRRK..",
    "..KRPRRRRRRRRRRRPPPPPPPPPPPRK..",
    ".KERRRRRRRRRRRRRRPPPPPPPPPRRRK.",
    ".KRRRRRRRRRRRRRRRPPPPPPPPPRRRK.",
    ".KRRRRRRRRRRRRRRRRRRPPPRRRRRRK.",
    "KMRRRRRRRRRRRRRRRRRRRRRRRRRRRMK",
    "KMERRRRRRRRRRRRRRRRRRRRRRRRRRMK",
    "KMERRRRRRRRRRRRRRRRRRRRRRRRREMK",
    "KMERRRRRRRRRRRRRRRRRRRRRRRRREMK",
    "KMEERRRRRRRRRRRRRRRRRRRRRRREEMK",
    ".KEERRRRRRRRRRRRRRRRRRRRRREEEK.",
    ".KMEERRRRRRRRRRRRRRRRRRRREEEMK.",
    ".KMEEERRRRRRRRRRRRRRRRRREEEEMK.",
    "..KMEEERRRRRRRRRRRRRRREEEEEMK..",
    "..KMMEEEERRRRRRRRRRREEEEEEMMK..",
    "...KMEEEEEEEEEEEEEEEEEEEEEMK...",
    "...KMMEEEEEEEEEEEEEEEEEEEMMK...",
    "....KMMMEEEEEEEEEEEEEEEMMMK....",
    ".....KMMMEEEEEEEEEEEEEMMMK.....",
    "......KKMMMMEEEEEEEMMMMKK......",
    "........KKMMMMMMMMMMMKK........",
    "..........KKKMMMMMKKK..........",
    ".............KKKKK............."
  ] };

  const wing = { x: 0, y: 17, rows: [
    "...................KKK.........",
    ".................KKKKKKK.......",
    "..............KKKKKDDKKKKK.....",
    "............KKKKKDDBBDDKKKKK...",
    "...........KKKKDDDBBSSSBDKKKK..",
    "..........KKKDDDBBSSSSSBBBDKK..",
    ".........KKKDDDBSSSSSBBBBDDKKK.",
    "........KKKDDDBBSSSBBBBBBDDKKK.",
    ".......KKKDDDBBBBBBBBBBBDDDKKK.",
    ".......KKKDBBBBBBBBBBBBDDDDDKK.",
    "......KKKDBBBBBBBBBBBBDDDDDDKKK",
    ".....KKKDBBDDDBBBBBBDDDKDDDDKKK",
    "....KKKDDDDDDDBBBBDDDKKDDDDDKKK",
    "...KKKDDDDDDDBBBDDDDKDDDDDDKKK.",
    "..KKKKKKDDDDBBDDDDKKDDDDDDKKK..",
    "...KKKKDDDDDDDDDKKDDDDDDDKKK...",
    "...KKKDDDDDDKKKKDDDDDDDDKKK....",
    "..KKKDDDKKKKKKKDDDDDDDDKKK.....",
    ".KKKKKKKKKKKKKDDDDDDDKKKK......",
    "KKKKKKKKKKKKKDDDDDKKKKKK.......",
    ".KKKK....KKKDDKKKKKKKKK........",
    "........KKKKKKKKKKKK...........",
    ".......KKKKKKKKK...............",
    "........KKK...................."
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
    const t = frame % 56;
    const swell = pulse(t, 3, 23, 33, 50);
    const tremble = pulse(t, 16, 22, 36, 41);
    paint(bird);
    stretch(pouch, 35, 15, .36 + .64 * swell, .32 + .68 * swell);
    tilt(wing, 24, 23, Math.sin(t * Math.PI / 2) * .16 * tremble);
    return canvas;
  };
})();
return frigatebird_16bit;
},
function(){
const greatscythe_16bit = (() => {
  // 星刈りの大鎌　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", f: "#49266a", g: "#7241b1",
    h: "#9c6cfa", i: "#cbb7ff"
  };

  const scythe = { x: -1, y: 0, rows: [
    "..............................KKK.........................",
    "...........................KKKDDDKKKK.....................",
    "........................KKKDDDBBBDDDDKKKK.................",
    ".....................KKKDDOOOOOBBBBBBDDDDKKK..............",
    "...................KKDDBOGGGGGOOOAAAABBBBDDDK.............",
    "..................KDDBBGYYYgggGGOOAAAAABBBBBDK............",
    "...................KDDGYiiiWiiigGOHAAAAAAABBBDK...........",
    "....................KDGYihWWWhiggOOAAAAAAAAABBDK..........",
    "....................KGGiiWWWWWiigGOAAAAAAAAAAABDK.........",
    "....................KGGiihWWWhiigfOHCCAAAAAAAAABDK........",
    "....................KGGiiiiWiiiigfOHCCCCAAAAAAABBDK.......",
    "....................KHGfiiiiiiiggfOHWCCCCCAAAAAABBDK......",
    ".....................KGGiiiiiiigfOHWWWWWCCCCAAAAABBDK.....",
    ".....................KHGfffgggfffOHCWWWWWWWCCCAAABBBDK....",
    ".....................KHHOfffffffOHHCCCCWWWWWWCCAAABBDK....",
    "......................KHHHOfffOHHHDDDBCCCCWWWCCCAAABBDK...",
    "......................KgHHHHHHHHHKKKKDDDCCCCCWCCAAABBDK...",
    ".....................KghhhgHHHfKK....KKKDBCCCCWCCAAABDK...",
    ".....................KghhggggffK........KDDBCCWCCCAAABDK..",
    "....................KghhhgggffK..........KDDBCCWCCAAABDK..",
    "...................KghhhggggfK............KKDCCCWCCAAADK..",
    "...................KghhggggffK..............KDCCCWCAAABDK.",
    "..................KghhhggggfK................KDCCWCCAABDK.",
    ".................KghhhggggffK.................KDCCWCAABDK.",
    ".................KghhggggffK..................KDBCCCCABBDK",
    "................KghhhggggfK....................KDCCCCABBDK",
    "...............KghhhggggffK....................KDBCCCAABDK",
    "...............KghhggggffK......................KDBCCCABDK",
    "..............KGGDhggggfK.......................KDBBCCABDK",
    ".............KgGGGGDggffK........................KDBCCABDK",
    ".............KgDGGGGDffK.........................KDBBCABDK",
    "............KghhDDGGGGDK.........................KDBBCCDK.",
    "...........KghhhggDGGGGDK........................KDBBBCDK.",
    "...........KghhggggDDGGDK........................KDBBBBDK.",
    "..........KghhhggggfKDDDK........................KDBBBBDK.",
    ".........KghhhggggffKKKK.........................KDBBBBDK.",
    ".........KghhggggffK.............................KDBBBBDK.",
    "........KghhhggggfK..............................KDBBBDK..",
    ".......KKghhggggffK..............................KDBBBDK..",
    "......KGGDhhgggffK...............................KDBBDK...",
    "......KGGGGDgggfK................................KDBBDK...",
    "......KDGGGGDgffK................................KDBDK....",
    ".....KghDDGGGGDK.................................KDDK.....",
    "....KghhhgDGGGGDK................................KDDK.....",
    "....KghhgggDDGGDK................................KDK......",
    "...KghhhggggfDDDK.................................K.......",
    "..KgGGGggggffKKK..........................................",
    "..KYYYGGggffK.............................................",
    ".KYYYYYGGgfK..............................................",
    "KHGYYYGGGHfK..............................................",
    "KHGGGGGGGHK...............................................",
    "KHHGGGGGHHK...............................................",
    ".KHHGGGHHK................................................",
    ".KfHHHHHK.................................................",
    "..KKHHHK..................................................",
    "....KKK..................................................."
  ] };

  const star = { x: 24, y: 21, rows: [
    "...........K...........",
    "..........KHK..........",
    "..........KHHK.........",
    ".........KHGHK.........",
    ".........KHYGHK........",
    "........KHGYGHK........",
    ".KKKKKKKKHYYGGHKKKKKKK.",
    "KHHHHHHHHGWWYGHHHHHHHHK",
    ".KHGGGGGGWWWYGGGGGGGHK.",
    "..KHGGGYWWWYYGGGGGGHK..",
    "...KHGYYWWYYYGGGGGHK...",
    "....KHGGGGGGGGGGGHK....",
    ".....KHGGGGGGGGGHK.....",
    ".....KHGGGGGGGGGHK.....",
    ".....KHGGGGGGGGGGHK....",
    ".....KGGGGGHGGGGGHK....",
    "....KHGGGHHKHHGGGGK....",
    "....KHGHHKK.KKHHGGK....",
    "....KHHKK.....KKHHHK...",
    ".....KK.........KKHK...",
    "..................K...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 12, 1, 1);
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
    const cut = pulse(t, 10, 21, 28, 44);
    const shrink = pulse(t, 16, 22, 42, 52);
    if (shrink < 1) stretch(star, 35, 31, 1 - shrink, 1 - shrink, Math.round(4 * cut), 0);
    tilt(scythe, 22, 24, .38 * cut, Math.round(2 * cut), Math.round(4 * cut));
    if (t > 18 && t < 35) {
      const age = t - 19;
      for (const [u,v] of [[1,-1],[0,1],[-1,-1],[1,.4],[-1,.3]]) {
        const x = 35 + Math.round(u * age), y = 32 + Math.round(v * age);
        shine(x, y, age < 8 ? 2 : 1, "G");
        dot(x, y, "W");
      }
    }
    return canvas;
  };
})();
return greatscythe_16bit;
},
function(){
const peachbun_16bit = (() => {
  // 桃の中華まん　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    I: "#ffdf9e", F: "#fff2ce", N: "#237942", U: "#4db349",
    L: "#adec55", p: "#ff90b5", u: "#ffcedc"
  };

  const steamer = { x: 0, y: 20, rows: [
    ".....................KKKKKKKKKKK.....................",
    "..............KKKKKKKIIIIIIIIIIIKKKKKKK..............",
    "..........KKKKIIIIIIIJJJJJJJJJJJIIIIIIIKKKK..........",
    ".......KKKIIIIJJJJJJJJJJJJJJJJJJJJJJJJJIIIIKKK.......",
    ".....KKIIIIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIIIKK.....",
    "....KIIIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIIK....",
    "...KIIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIK...",
    "..KIIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIK..",
    ".KIIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIK.",
    "KIIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIK",
    "KIIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIK",
    "KIIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIK",
    "KHIIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIHK",
    "KHHIIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIHHK",
    "KHHHIIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIHHHK",
    "KHOHHIIIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIIHHOHK",
    "KHOTHHHIIIIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIIIHHHOOHK",
    "KHOTTTHHHHIIIIJJJJJJJJJJJJJJJJJJJJJJJJJIIIIHHHHOOOOHK",
    "KHOTTTTTHHHHHHIIIIIIIJJJJJJJJJJJIIIIIIIHHHHHHOOOOOOHK",
    ".KHTTTTTTTTHHHHHHHHHHIIIIIIIIIIIHHHHHHHHHHOOOOOOOOHK.",
    ".KHTTJJJTTTTTTTHHHHHHHHHHHHHHHHHHHHHHHTTTOOOOOOJJJHK.",
    ".KHTTJJJJJTTTTTTTJJTTHHHHHHHHHHHTTTHHTTTTOOOJJJJJJHK.",
    ".KHTTTTJJJJJJTTTTJJTTTTTTTTTTTTTTTTHHTTTTJJJJJJJOOHK.",
    ".KHTTTTTTJJJJJJJJJJJJJJJJJJJJJJJJJJHHJJJJJJJJOOOOOHK.",
    ".KHTTTTTTTTTJJJJJJJJJJJJJJJJJJJJJJJHHJJJJJOOOOOOOOHK.",
    ".KHTTTTTIIIITTTTTJJTTTTTTTTTTTTTTTTHHTTTTOOOOOOOOOHK.",
    ".KHHTTTTIIIIIIIITJJTTTTTTTTTTTTTTTTHHTTTOOOOOOOOOHK..",
    "..KHHHTTTTTIIIIIIJJIIIIIIIIIIIIIIIIHHTTTOOOOOOOHKK...",
    "...KKHHHTTTTTTTIIJJIIIIIIIIIIIIIIIIHHTTTOOOOOHHK.....",
    ".....KKHHHOOTTTTTJJTTTTTTTTTTTTTTTTHHTTTOOOHHHK......",
    ".......KKHHHHHOOOTTTTTTTTTTTTTOOOOOHHOHHHHHHKK.......",
    ".........KKKKKKHHHHHOOOOOOOOHHHHHHHHHHHHKKKK.........",
    "...............KKKKKKKKKHHHHHHHHKKKKKKKK.............",
    "........................KKKKKKKK....................."
  ] };

  const buns = { x: 3, y: 12, rows: [
    ".................................K.............",
    "................................KTK............",
    "............K..................KTpTK...........",
    "...........KTK.................KTppK...........",
    "..........KTpTK...............KTpppTK..........",
    ".........KTFppKK.............KTTupppTK.........",
    ".........KTpupFTKKKK........KTTuupppFTK........",
    "........KTpuuppTTTTTKK....KKKWuuuupppTK........",
    "......KKTpuuuppppTTTTTK..KWWWuuuuuppppTKK......",
    ".....KTTpuuuuppppppFTTTKKWWpuuuuppppppppTKK....",
    "...KKTTpuuupppWWppppFFTKWWpuupWpppppWFppppTKK..",
    "..KTTTpuuWWppWWWWFFFFFFTWppWWWWWpppWWFFFFFFTTK.",
    ".KTTFppWWWWppWWWWWFFFFTFWWWWWWWWpppWWFFFFFFFTK.",
    ".KTFFWWWWWWppWWWWWFFFFTWWWWWWWWWpppWWWFFFFFFTK.",
    ".KTFWWWWWWWpWWWWWWWFFTFWWWWWWWWWpppWWWFFFFFFTK.",
    ".KTFWWWWWWWpWWWWWWWFFTFWWWWWWWWWWpWWWWFFFFFFFTK",
    ".KTFWWWWWWWWWWWWWWWFFTFFWWWWWWWWWpWWWFFFFFFFFTK",
    ".KTFFWWWWWWWWWWWWWFFFTFFWWWWWWWWWWWWWFFFFFFFFTK",
    ".KTFFWWWWWWWWWWWWNNNNFFFWWWWWWWWWWWWWFFFFFFFFTK",
    "KNNNNNNNWWWWWWWWWNNNNNNNNNWWWWWWWWWWFNNNNNNNNNK",
    ".KNLLLNNNWWWWWWNNNNNNLLLNNNNWWWWWWWNNNNNUUUNNK.",
    "..KLLLLLLNNWWNNNNNNNNLLLLLNNNWWWFFNNNNUUUUUNK..",
    "..KNNLLLLLLNNNNNNNNNNNNLLLLLNNNFNNNNUUUUUNTK...",
    "...KNNNNLLLNNNNNTTTKNNNNNLLLLLNNNNNNUUUNNTK....",
    "....KNNNNKTTTTTTKKK.KNNNNNNLLLNNNNNNNTTKKK.....",
    ".....KKKK.KKKKKK.....KKKKKKKKTTTTTKKKKK........",
    ".............................KKKKK............."
  ] };

  const cover = { x: -1, y: -3, rows: [
    ".........................KKKKK.........................",
    ".....................KKKKHHHHHKK.......................",
    ".............KKKKKKKKTTHHHTTTHHHKKKKKKKK...............",
    ".........KKKKTTTTTTTTIHHTTHHHTTHHTTTTTTTKKKK...........",
    "......KKKTTTTIIIIIOOIIHTHHIIIHHTHJIIIIIITTTTKKK........",
    "....KKTTTTIIIIJJIOOOIHTHHJJIOOHHTHJIIIIOOIITTTTKK......",
    "...KTTTTIIIIIIJJOOOIIHTHIJJOOOIHTHJJIIOOOIIIITTTTK.....",
    "..KTTTTIIIIIIIOOOOIIIHTHHIOOOIHHTHJJJOOOIIIIIITTTTK....",
    ".KTTTTIIIIIIIOOOOJJIIIHTHHOOJHHTHIIJOOOIIIIIIIITTTTK...",
    ".KTTTTTIIIIIOOOIIJJJIIHHTTHHHTTHHIIOOOJJIIIIIITTTTTHK..",
    "KOTTTTTTIIIOOOIIIIJJJIOHHHTTTHHHIIOOOIJJJIIIITTTTTTOHK.",
    "KOOTTTTTTTIOOIIIIIIJJOOOIHHHHHJJJOOOIIIJJJITTTTTTTOOHHK",
    "KOOOTTTTTTTTTIIIIIIIOOOIIIIIIIIJOOOIIIIIJJJTTTTTTOOOHHK",
    "KHOOOOTTTTTTTTTTTTTOOOJJIIIIIIIOOOJTTTTTTJJTTTTOOOOHHHK",
    ".KHOOOGGGGTTTTTTTTTOOTJJTTTTTTTOOJJTTTTTTTTTOOOOOOHHHK.",
    "..KHOOGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOHHHK..",
    "...KHHOOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOOOHHHHK...",
    "....KHHHHOOOOOOGGGGGGGGGGGGGGGGGGGGGGGGGGOOOHHHHHHK....",
    ".....KKKHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHKKK.....",
    "........KKHHHHHHHHHHHOOOOOOOOOOOHHHHHHHHHHHHHKK........",
    "..........KKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKK..........",
    "..............KKKKKKKKHHHHHHHHHHHKKKKKKKK..............",
    "......................KKKKKKKKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 21, 1, 1);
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
    const t = frame % 68;
    const k = (t + 24) % 68;
    const lift = pulse(k, 6, 21, 43, 61);
    paint(steamer);
    if (lift > .5) {
      for (const x of [13,25,37]) {
        const start = Math.round(22 - lift * 13);
        for (let j = 0; j < 8; j++) {
          const u = Math.round(2 * Math.sin((j + x) * .7 + t * Math.PI / 8.5));
          span(x + u, start + j, 2, "C");
          dot(x + u, start + j, "W");
        }
      }
    }
    paint(buns);
    paint(cover, 0, 20 - Math.round(29 * lift));
    return canvas;
  };
})();
return peachbun_16bit;
},
function(){
const grainmill_16bit = (() => {
  // 谷の粉ひき小屋　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", Q: "#0b5263",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", k: "#63515a",
    y: "#9b7d71", w: "#dec0a1"
  };

  const mill = { x: -1, y: 1, rows: [
    "..........KKKKKKK...................................",
    "........KKVVVVVVVKK.................................",
    ".......KVVVNUUNNNVVKK...............................",
    ".....KKVVNNUUUUUUNNVVKK.............................",
    "....KVVNNNUUUUUUNNNNVVVK............................",
    "...KVNNNUUUUUUUUNNNNNNVVK...........................",
    "...KVNNUUUUUUUUNNNNNNNNVK...........................",
    "..KVNNUUUUUUUUUNNNNNNNNNVK..........................",
    "..KVNUUUUUUUUUNNNNNNNNNNVK..........................",
    ".KVNNNNNNNNNNNNNNNNNNNNNNK..........................",
    ".KVNNNNNNNNNNNNNNNNNNNNNNVKKKKKKKKKKKKKKKKKK........",
    "KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK.......",
    ".KKKKBCCCCCCCCCCCCCSBVNNNNNNNNNNNNNNNNNNNNNVVK......",
    "...KBSCWWWCCCCCCCCCSVNNULLLLLLLLLLLVLLLLLLNNVK......",
    "..KBBBBBBBBBBBBBBBBVNNNNLLLLLLLLLLLLVLLLLLUNVVK.....",
    "..KBBBBBBBBBBBBBBBBVNNNNNUUUUUUUUUUUVUUUUUUNNVK.....",
    "..KDSSCWWWCCCCCCCCVNNNVNNNUUUUUUUUUUUVUUUUUUNVVK....",
    "..KDSSCWWWCCCCCCCVNNNVVVNNNUUUUUUUUUUVUUUUUUNNVK....",
    "..KDSSCWWWCCCCCCVNNNNVVDVVNNUUUUUUUUUUVUUUUUUNVVK...",
    "..KDSSCWWWCCCCCVNNNNVVBDKVVVVVVVVVVVVVVVVVVVVVVVK...",
    "..KDSSCWWWCCCCVNNNNVVSBDKKVVVVVVVVVVVVVVVVVVVVVVVK..",
    "..KDSSCWWWCCCVVNNNVVVSBDK.KVVNNNNNNNNNNVNNNNNNNNVK..",
    "..KDSSCWWWCCCVNNNNVVSSBDKKKKKVVNNNNNNNNNNNNNNNNNVVK.",
    "..KBBBBBBBBBVNNNNVVyyyyyyyyyyyVVNNNNNNNNNNNNNNNNNVK.",
    "..KBBBBBBBBVNNNNVVFFFFFFFFFFFFFVVVVVVVVVVVVVVVVVVVVK",
    "..KDSSCWWWVVVVVVVFFFFFFFFFFFFFFFVVVVVVVVVVVVVVVVVVVK",
    "..KDSSCWWWCCCCCkwFFFFFFFFFFFFFFFFFwwwwwwwwwwykKKKKK.",
    "..KDSSCWWWCCCCCkwFFFFFFFFFFFFFFFFFwwwwwwwwwwykK.....",
    "..KDSSCWWWCCCCCkwFFFFFFFFFFFFFFFFFwwwwwwwwwwykK.....",
    "..KDSSCWWWCCCCCkwFFFFFFFFFFFFFFFFFwwwwwwwwwwykK.....",
    "..KDSSCWWWCCCCCkwFFFFFFJJJJJFFFFFFwQcccQwwwwykK.....",
    "..KDSSCWWWCCCCCkwFFFFFJTHHTTJFFFFFQnnnnnQwwwykK.....",
    "..KDSSCWWWCCCCCkwFFFFJOOHHOOJJFFFFQddddcQwwwykK.....",
    "..KBBBBBBBBBBBBkwFFFHOOOHHOOOJHFFFQddddcQwwwykK.....",
    "..KBBBBBBBBBBBBkwFFFHOOOHHOOOJHFFFQcddccQwwwykK.....",
    "..KDSSCWWWCCCCCkwFFFHOOOHHOOOJHFFFQQcccQQwwwykK.....",
    "..KDSSCWWWCCCCCkwFFFHOOOHHOOOJHFFFwQQQQQwwwwykK.....",
    "..KDSSCWWWCCCCCkwFFFHOOOHHOOOJHFFFwwwwwwwwwwykK.....",
    "..KDSSCWWWCCJJJkwFFFHOOOHHOGGJHFFFwwwwwwwwwwykK.....",
    "..KDSSCWWWCJTTTkwFFFHOOOHHOGGJHFFFwwwwwwwwwwykK.....",
    "..KDBSCCCCHOOOOkwFFFHOOOHHOOOJHFFFwwwwwwwwwwykK.....",
    "...KDBCCCCHOOOOkwJJJHOOOHHOOOJHJJJJJJJJJJJJJJkK.....",
    "....KDCCCCHOOOOkSSSSHOOOHHOOOJHAASSSSSSSSSSSSkK.....",
    ".....KCCCCHOOOOkSSSSHOOOHHOOOJHAASSSSSSSSSSSSkK.....",
    "......KDDDHOOOOkSSSSHJOOHHOOJJHAASSSSSSSSSSSSkK.....",
    ".......KKKHOOOOkSSSSSHJOHHOJJHAAASSSSSSSSSSSSkK.....",
    ".........KHJOOOkBBBBBBHJHHJJHBBBBBBBBBBBBBBBBkK.....",
    "..........KHJJJJBBBBBBBHHHHHBBBBBBBBBBBBBBBBBK......",
    "...........KHHHHKkkkkkkkkkkkkkkkkkkkkkkkkkkkK.......",
    "............KKKK.KKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const chute = { x: 24, y: 19, rows: [
    "..KKKKKKK....................",
    ".KHJJJJJHK...................",
    "KHTTTTTTTHK..................",
    "KHOOOOOOJHK..................",
    "KHOOOOOOJHK..................",
    "KHJOOOOJJHKK.................",
    "KHHJJJJJHHHHKK...............",
    ".KHHHHHHHIITHHKKK............",
    "..KKHHTTTTTIITTHHKK..........",
    "...KHHHHTTTTTIIITHHKKK.......",
    "....KKHHHHTTTTTTIITTHHKK.....",
    "......KKHHHHHTTTTTIITTHHKK...",
    "........KKHHHHHTTTTTIITTHHKK.",
    "..........KKKHHHHHTTTTIITTHHK",
    ".............KKHHHHHTTTTTTHHK",
    "...............KKKHHHHTTTTHHK",
    "..................KKHHHHHHHHK",
    "....................KKHHHHHHK",
    "......................KKKKKK."
  ] };

  const sack = { x: 32, y: 32, rows: [
    ".........KKKKKKK........",
    "......KKKJJJJJJJKKK.....",
    "....KKJJJGGGGGGGJJJKK...",
    "...KBJJGGGGGGGGGGGJJBK..",
    "....KBJJJGGGGGGGJJJBK...",
    ".....KBCWJJJJJJJCCBBK...",
    ".....KBBWWWWWWWCCCBK....",
    "......KBWWWWWWCCCBK.....",
    ".....KBWWWWWWWWCCCBK....",
    ".....KBWWWWWWWWCCCBBK...",
    "....KBCWWWWWWWWWCCCBBK..",
    "...KBBCWWWWWWWWWCCCCBK..",
    "..KBBCWWWWWWWWWWWCCCCBK.",
    "..KBCCWWWWWWWWWWWCCCCBBK",
    ".KBCCWWWWWWWWWWWWWCCCCBK",
    "KBCCCWWWWWWWWWWWWWCCCCBK",
    ".KBCWWWWWWWWWWWWWCCCCBBK",
    ".KBCCCCCCWWWWWWCCCCCCBK.",
    "..KBCCCCCCCCCCCCCCCCBBK.",
    "..KBBBBBBBBBBBBBBBBBBBK.",
    "...KKKKKKKKKKKKKKKKKKK.."
  ] };

  const tie = { x: 36, y: 35, rows: [
    ".......KKK.......",
    "..KKKKKGGGKKKKK..",
    ".KHJJJYYYGGJJJHK.",
    "KHIIIHYYYGGHIIIHK",
    "KHHJJHYYYGGHJJHHK",
    ".KHHHHHGGGHHHHHK.",
    "..KKKKHHHHHKKKK..",
    "......KHHHK......",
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
    const grain = pulse(t, 5, 45, 57, 68);
    paint(mill);
    paint(chute);
    stretch(sack, 44, 52, .79 + .21 * grain, .65 + .35 * grain);
    if (t > 4 && t < 46) {
      for (let j = 0; j < 3; j++) {
        const v = (t + j * 3) % Math.max(3, 8 - Math.round(grain * 5));
        const x = 48 - Math.round(v / 2) + j - 1;
        disk(x, 33 + v, 1, "T");
        dot(x, 33 + v, "Y");
      }
    }
    if (t > 45 && t <= 61) stretch(tie, 44, 38, Math.min(1, (t - 45) / 7), 1);
    return canvas;
  };
})();
return grainmill_16bit;
},
function(){
const persimmon_16bit = (() => {
  // 秋の柿の実　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", E: "#bf1c39", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", o: "#ff6b22"
  };

  const branch = { x: -4, y: 0, rows: [
    "...........KK....................................KK...",
    "..........KHHKKK...............................KKHHK..",
    "..........KHTTTHKKK.........................KKKHHHOHK.",
    "..........KHTTTTTTHKKKK...................KKHHHHOOHHK.",
    ".........KHHHHTTTTTTHHHKKK........KKKKKKKKHHHHOOHHHHHK",
    ".........KHHHHHVVVTTTTTHHHKKKKKKKKHHHHHHHHHHOOHHHHHHK.",
    "........KKKVVVUUUVVVTTTTTTHHHHHHHHHJJJJJJJOOHHHHHHKK..",
    ".......KVVUUUUUUUUUVVVTTTTTJJJJJJJJJJJJJJJJHHHHHKK....",
    "......KVUUUUUUUUUUUUUUVVHTTJJJJJJJJJHHHHHHHHHHKK......",
    ".....KVUUUUUUUUUUUUUUUUUVHHJJHHHHHHHHHHHHHHHKK........",
    "....KVUUUUUUUUUUULLLNNNNNHHJJHHHHHHHHHHHKKKK..........",
    "....KVUUUUULLLLLLNNNNNNNVVHJJHHHHHKKKKKK..............",
    "...KVUUULLLNNNNNNNNNNNNVVVHJJHHHKK....................",
    "..KVUUNNNNNNNNNNNNNNNNVVVHJJJHHHK.....................",
    ".KVNNNNNNNNNNNNNNNNNNVVVKHJJHHHHK.....................",
    "KVVVVNNNNNNNNNNNNNNNVVVKKHJJHHHHK.....................",
    ".KKVVVVVNNNNNNNNNNVVVVK.KHJJHHHK......................",
    "...KKVVVVVVNNNVVVVVVVK..KHJJHHHK......................",
    ".....KKKVVVVVVVVVVKKK...KHHHHHHK......................",
    "........KKVVVVKKKK......KHHHHHHK......................",
    "..........KKKK...........KKKKKK......................."
  ] };

  const blade = { x: -1, y: -3, rows: [
    ".....KKKK...............",
    "...KKVVVVKKKK...........",
    ".KKVVNUUUUVVVKKK........",
    "KVNUUUUUUUUUUUVVK.......",
    "KVVNLUUUUUUUUUUUVK......",
    "KVVNNLLUUUUUUUUUUVK.....",
    ".KVVNNNLLUUUUUUUUUVK....",
    ".KVVVNNNULUUUUUUUUVK....",
    ".KVVVNNNNNLLUUUUUUUVK...",
    "..KVVVNNNNVNLNNNNNNUVK..",
    "...KVVNNNNVNNLLUUUUUVK..",
    "....KVVNNNNVNNNLLUUUUVK.",
    ".....KVVNNNVNNNNNLUUUVK.",
    "......KKVVNNNNNNNNNNUVK.",
    "........KKVVNNNNNNNNNNK.",
    "..........KKVVVVVNNNNNVK",
    "............KKKKKKVVVVVK",
    "..................KKKKK."
  ] };

  const fruit = { x: 0, y: 9, rows: [
    "..........KKKKKK.............KKKKKK............",
    "........KKKKKKKKKKKK.......KKKKKKKKKKKK........",
    "......KKKKKVVVVKKKKKK.KKKKKKKKVVVVKKKKKK.......",
    ".....KKKKVVVVVVVVVVKKKKKKKKKVVVNNNVVVVKK.......",
    "....KKKVVVVVVVNNUUUVKKKJJJKNNNNNNVVVVKKK.......",
    "....KKVVVNNNUUUUUUUUVVOOOOONNNNVVVVKKKK........",
    "....KKKVVVNNNNUUUUUUUHOOOOOHNNVVVKKKKK.........",
    ".....KKKKVVVNNNNUUUUUUOOOOONUUNNVVVKKKK........",
    "......KKKKVVVNNNNNNNNNNHHHNNUUUUNNVVVKKK.......",
    ".......KKKKVVVVNNNNNNNNNNNNNNUUUUUNVVVKK.......",
    "......KKKTTTTVVVVVVVNNNNNNVVNNNUUUUUVVKKK......",
    ".....KKKTTTTGGGGVVVVNNNNNVVTVVVNNUUUVVVKK......",
    "....KKKTTTGGGGGGGGVNNNNNVVGGGTVVVVVNNVVKKK.....",
    "...KKKTTTGGGGGGGGVVNNNVVVGGGGGGTVVVVVVVVKKK....",
    "..KKKTTGGGGGGGGGGVNNVVVGGGTTTTTPPTTTTTooEKKK...",
    "..KKTTGGGGGGGGIIVVVVGTTTTTTTTTTPPPTTTTToEEKKK..",
    ".KKKTTGGGGGGIIFVVGGGGTTTTTTTTTTTPPPToTTooEEKK..",
    ".KKoTGGGGGIIFFFFITTTTTTTTTTTTTTTTPPPooToooEKKK.",
    ".KKTTGGGGIFFFFFITTTTTTTTTTTTTTTTTTPPoooTooEEKK.",
    "KKKTTGGGGIFFFITTTTTTTTTTTTTTTTTTTTTooooTooEEKK.",
    "KKoTTGGGGIIITTTTTTTTTTTTTTTTTTTTTTTooooooooEKKK",
    "KKooGGGGGGGTTTTTTTTTTTTTTTTTTTTTTToooooooooEEKK",
    "KKooGGGGGGTTTTTTTTTTTTTTTTTTTTTTTToooooooooEEKK",
    "KKooTGGIIITTTTTTTTTTTTTTTTTTTTTTTooooooooooEEKK",
    "KKoooTTIIITTTTTTTTTTTTTTTTTTTTTToooooooooooEEKK",
    "KKEoooTTTTTTTTTTTTTTTTTTTTTTTTTooooooooTToEEEKK",
    "KKJooooTTTTTTTTTTTTTTTTTTTTTTTooooooooTTToEEJKK",
    "KKKoooooTTTTTTTTTTTTTTTTTTTToooooooooTTTooEEKKK",
    ".KKEoooooTTTTTTTTTTTTTTTTToooooooooooTTooEEEKK.",
    ".KKJEooooooTTTTTTTTTTTTTooooooooooooTTToEEEJKK.",
    ".KKKEoooooooooTTTTTTTToooooooooooooTTTooEEEKKK.",
    "..KKJEooooooooooooTToooooooooooooooTTooEEEJKK..",
    "..KKKJEoooooooooooooooooooooooooooooooEEEJKKK..",
    "...KKJJEEoooooooooooooooooooooooooooEEEEJJKK...",
    "...KKKJJEEoooooooooooooooooooooooPPPEEEJJKKK...",
    "....KKKJJEEEoooooooooooooooooooooEEEEEJJKKK....",
    ".....KKKJJJEEEEoooooooooooooooEEEEEEJJJKKK.....",
    "......KKKKJJJEEEEEEooJJJooEEEEEEEEJJJKKKK......",
    ".......KKKKJJJJEEEJJJJJJJJEEEEEEJJJJKKKK.......",
    ".........KKKKJJJJJJJJJJJJJJJJJJJJJKKKK.........",
    "..........KKKKKKJJJJJJJJJJJJJJJKKKKKK..........",
    "............KKKKKKKKJJJJJJJKKKKKKKK............",
    "...............KKKKKKKKKKKKKKKKK...............",
    "...................KKKKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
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
    paint(branch);
    const drop = Math.min(1, Math.max(0, (t - 30) / 29));
    const yellow = pulse(t, 6, 25, 59, 63);
    if (t < 60) {
      const autumn = { V: "H", N: "O", U: "G", L: "Y" };
      const leaf = { ...blade, rows: blade.rows.map(row => [...row].map((c, i) =>
        i < yellow * 24 ? autumn[c] || c : c).join("")) };
      const x = Math.round(27 + 5 * Math.sin(drop * 8));
      const y = Math.round(8 + 33 * drop);
      if (drop < .38) {
        tilt(leaf, 10, 6, .12 * Math.sin(t / 4) + drop * 5.8, x, y);
        paint(fruit);
      } else {
        paint(fruit);
        tilt(leaf, 10, 6, drop * 5.8, x, y);
      }
    } else {
      stretch(blade, 0, 0, (t - 59) / 13, (t - 59) / 13, 27, 8);
      paint(fruit);
    }
    return canvas;
  };
})();
return persimmon_16bit;
},
function(){
const sundial_16bit = (() => {
  // 庭の日時計　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", a: "#202e63"
  };

  const dial = { x: -1, y: 17, rows: [
    ".......................KKKKKKKKKKK.......................",
    ".................KKKKKKKKKKKKKKKKKKKKKKK.................",
    ".............KKKKKKKKKKKCCCCCCCCCKKKKKKKKKKK.............",
    "...........KKKKKKKCCCCCCCCCCCCCCCCCCCCCKKKKKKK...........",
    ".........KKKKKACCCCCCCBCCCCCDDCCCCBCCCCCCCAKKKKK.........",
    ".......KKKKKCCCCCBCCCCCBSSSSDDSSSSBCCCCBCCCCCKKKKK.......",
    "......KKKKCCCCCCCCBWWWSBCCCCDDCCCBSSSSBCCCCCCCCKKKK......",
    ".....KKKCCCCDDCWWWWBWWCCCCCCDDCCCCCCCBCSSSCCDDCCCKKK.....",
    "....KKKCCCCCDDDDWWWWCCCCCCCCDDCCCCCCCCCCCCDDDDCCCCKKK....",
    "...KKKCCCCCSSDDDDDCCCCCCCCCCDDCCCCCCCCCCDDDDDSBBCCCKKK...",
    "..KKKCCCCBBWCCCDDDDCCCCCCCAAAAACCCCCCCCDDDDCBBSCCCCCKKK..",
    ".KKKCCCCCWWBBCCCCDDCCCCAAAAAAAAAAACCCCCDDCCCCCCSCCCCCKKK.",
    ".KKACCCBBWWCCCCCCCCCCAAAAAAAAAAAAAAACCCCCCCCCCCCBBCCCAKK.",
    ".KKACCCWWBBCCCCCCCCCAAAAAAAAAAAAAAAAACCCCCCCCCBBSCCCCAKK.",
    "KKKCCCWWWCCCCCCCCCCAAAAAAAAAAAAAAAAAAACCCCCCCCCCCSCCCCKKK",
    "KKACCCDDDDDDDDCCCCCAAAAAAAAAAAAAAAAAAACCCCCCDDDDDDDDCCAKK",
    "KKACCCDDDDDDDDCCCCCAAAAAAAAAAAAAAAAAAACCCCCCDDDDDDDDCCAKK",
    "KKAACCCCSBBCCCCCCCCCAAAAAAAAAAAAAAAAACCCCCCCCCBBSCCCCAAKK",
    "KKDACCCBBCCCCCCCCCCCCAAAAAAAAAAAAAAACCCCCCCCCCCCBBCCCADKK",
    "KKBACCCCCSCBBCCCCCCCCCCAAAAAAAAAAACCCCCCCCCCBBCSCCCCCABKK",
    "KKBAACCCCBBCCCCCCDDCCCCCCCAAAAACCCCCCCCDDCCCCCBBCCCCAABKK",
    "KKSDAACCCCCSSCCDDDDCCCCCCCCCCCCCCCCCCCCDDDDCSSCCCCCAADSKK",
    "KKSSDAACCCCCCDDDDDCCCCCCCCCCDDCCCCCCCCCCDDDDDCCCCCAADSSKK",
    "KKSSSDAACCCCDDDDSSCBCCCCCCCCDDCCCCCCCBCSSSDDDDCCCAADSSSKK",
    "KKBSSSDAAACCDDCCCCBSSSSBCCCCDDCCCBSSSSBCCCCCDDCAAADSSSBKK",
    "KKBSSSSDAAAACCCCCBCCCCCBSSSSDDSSSSBCCCCBCCCCCAAAADSSSSBKK",
    "KKKSSSSADDAAAAACCCCCCCBCCCCCDDCCCCBCCCCCCCAAAAADDSSSSSKKK",
    ".KKBSSSAAADDAAAAAACCCCCCCCCCDDCCCCCCCCCAAAAAADDSSSSSSBKK.",
    ".KKBBSSAAAACDDAAAAAAAAAACCCCCCCCCAAAAAAAAAADDSSSSSSSBBKK.",
    ".KKKBBSAAAACCCDDDDAAAAAAAAAAAAAAAAAAAAADDDDBSSSSSSSBBKKK.",
    "..KKKBBBSSSCCCCAAADDDDDDAAAAAAAAADDDDDDSSBBBSSSSSBBBKKK..",
    "...KKKBBBSSCCCCAAASSSSSSDDDDDDDDDSSSSSSSSBBBSSSSBBBKKK...",
    "....KKKKBBBCCCCAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBKKKK....",
    ".....KKKKBBBBBSAAASSSSSSSSSSSSSSSSSSSSSSSSSBBBBBKKKK.....",
    ".......KKKKBBBBBBSSSSSSSSSSSSSSSSSSSSSSSBBBBBBKKKK.......",
    "........KKKKKKBBBBBBBBBBSSSSSSSSSBBBBBBBBBBKKKKKK........",
    "..........KKKKKKKBBBBBBBBBBBBBBBBBBBBBBBKKKKKKK..........",
    ".............KKKKKKKKKKKBBBBBBBBBKKKKKKKKKKK.............",
    "................KKKKKKKKKKKKKKKKKKKKKKKKK................",
    ".......................KKKKKKKKKKK......................."
  ] };

  const needle = { x: 17, y: 10, rows: [
    ".............KKK....",
    "............KHHHK...",
    "............KHOHK...",
    "...........KHHOHK...",
    "...........KHGOHK...",
    "..........KHHGOHHK..",
    "..........KHGGOOHK..",
    ".........KHHYYOOHK..",
    ".........KHGYYOOHK..",
    "........KHHYYYOOHK..",
    "........KHWYYGOOHK..",
    ".......KHHWYYGOOHK..",
    ".......KHWYYGGOOOHK.",
    "......KHHWYYGGOOOHK.",
    "......KHWYYGGOOOOHK.",
    ".....KHHWYYGGOOOOHK.",
    ".....KHWYYGGGOOOOHK.",
    "....KHHYYYGGGOOOOHK.",
    "....KHGYYGGGGOOOOOK.",
    "...KHHYYYGGGGOOOOOHK",
    "...KHGYYGGGGGOOOOOHK",
    "..KHHYYYGGGGGOOOOOHK",
    "..KHGYYGYYYGGGOOOHHK",
    ".KHHYYHYYYYYGGHHHHK.",
    ".KHGYYHGYYYGGGHHKK..",
    "KHHOOOHHGGGGGHHK....",
    "KHHHHHHHHHHHHHK.....",
    ".KKKKKKKKHHHKK......",
    ".........KKK........"
  ] };

  const sun = { x: -7, y: -7, rows: [
    ".....KKKKK.....",
    "...KKOOOOOK....",
    "..KGYYYGGGOK...",
    ".KGYYYYYGGGOK..",
    ".KYYWWWYYGGOOK.",
    "KGGYWWWYGGGGOK.",
    "KGGGYYYGGGGGOHK",
    "KGGGGGGGGGGGOHK",
    "KHGGGGGGGGGOOHK",
    ".KGGGGGGGGGOHK.",
    ".KHGGGGGGGOHHK.",
    "..KHHOOOOOHHK..",
    "...KHHHHHHHK...",
    "....KKHHHKK....",
    "......KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 16, 1, 1);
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
    const t = frame % 72;
    const angle = Math.PI * (.5 - .5 * Math.cos(t * Math.PI / 36));
    const x = 27 - Math.round(19 * Math.cos(angle));
    const y = 13 - Math.round(10 * Math.sin(angle));
    paint(dial);
    const sx = 27 + Math.round(17 * Math.cos(angle));
    const sy = 33 + Math.round(8 * Math.sin(angle));
    stroke(27, 34, sx, sy, 3, "a");
    stroke(27, 33, sx, sy - 1, 1, "B");
    paint(needle);
    for (let j = 0; j < 8; j++) {
      const a = j * Math.PI / 4 + t * Math.PI / 36;
      stroke(x + Math.round(9 * Math.cos(a)), y + Math.round(9 * Math.sin(a)),
        x + Math.round(10 * Math.cos(a)), y + Math.round(10 * Math.sin(a)), 2, "G");
    }
    paint(sun, x, y);
    return canvas;
  };
})();
return sundial_16bit;
},
function(){
const manaorbit_16bit = (() => {
  // 精霊を召喚　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", C: "#daeaff", W: "#fffefd",
    P: "#ff8980", H: "#733828", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", z: "#9cffe7"
  };

  const triangle = { x: -3, y: 0, rows: [
    "...........................KKKKK...........................",
    ".........................KKOOOOOK..........................",
    "........................KGYYYGGGOK.........................",
    ".......................KGYYYXXXGGOK........................",
    ".......................KYYYXXXXXGOOK.......................",
    "......................KGGYXXXXXXXGOK.......................",
    "......................KGGQXXXXXXXQOHK......................",
    "......................KGGQXXXXXXXQOHK......................",
    "......................KHGQQXXXXXQQOHK......................",
    ".......................KGGQQXXXQQOHK.......................",
    ".......................KHGGQQQQQOHHK.......................",
    "......................KHHHHOQQQOHHHK.......................",
    "......................KHYYHHHHHHHGHK.......................",
    ".....................KHHYYGGHHHYYYHHK......................",
    "....................KHHYYYGGGGGGYYGHHK.....................",
    "....................KHYYYGGGHHGGYYYGHK.....................",
    "...................KHHYYGGGGHHGGGYYYHHK....................",
    "...................KHYYYGGGHHHHGGGYYGHK....................",
    "..................KHHYYGGGHHKKHHGGYYYHHK...................",
    "..................KHYYYGGGHK..KHGGGYYGHK...................",
    ".................KHGYYGGGHHK..KHHGGYYYGHK..................",
    ".................KHYYYGGGHK....KHGGGYYGHK..................",
    "................KHYYYGGGHHK....KHHGGYYYGHK.................",
    "...............KHHYYGGGHHK......KHHGGYYYHHK................",
    "...............KHYYYGGGHHK......KHHGGGYYGHK................",
    "..............KHHYYGGGHHK........KHHGGYYYHHK...............",
    "..............KHYYYGGGHHK........KHHGGGYYGHK...............",
    ".............KHGYYGGGHHK..........KHHGGYYYGHK..............",
    ".............KHYYYGGGHK............KHGGGYYGHK..............",
    "............KHGYYGGGHHK............KHHGGYYYGHK.............",
    "...........KHHYYYGGHHK..............KHHGGYYGHHK............",
    "...........KHYYYGGGHHK..............KHHGGYYYGHK............",
    "..........KHHYYGGGHHK................KHHGGYYYHHK...........",
    "..........KHYYYGGGHHK................KHHGGGYYGHK...........",
    ".........KHGYYGGGHHK..................KHHGGYYYGHK..........",
    ".........KHYYYGGGHK....................KHGGGYYGHK..........",
    "........KHGYYGGGHHK....................KHHGGYYYGHK.........",
    "........KHYYYGGHHK......................KHHGGYYGHK.........",
    ".......KHYYYGGGHHK......................KHHGGYYYGHK........",
    "......KHGYYGGGHHK........................KHHGGYYYGHK.......",
    ".....KKHYYYGGGHHK........................KHHGGGYYGHKKK.....",
    "...KKOOOOOGGGHHK..........................KHHGGYYOOOOOK....",
    "..KGYYYGGGOGHHHK..........................KHHHGGYYYGGGOK...",
    ".KGYYYXXXGGOHHK............................KHHGYYYXXXGGOK..",
    ".KYYYXXXXXGOOKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHYYYXXXXXGOOK.",
    "KGGYXXXXXXXGOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGYXXXXXXXGOK.",
    "KGGQXXXXXXXQOHYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGQXXXXXXXQOHK",
    "KGGQXXXXXXXQOHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGQXXXXXXXQOHK",
    "KHGQQXXXXXQQOHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHGQQXXXXXQQOHK",
    ".KGGQQXXXQQOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHGGQQXXXQQOHK.",
    ".KHGGQQQQQOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHGGQQQQQOHHK.",
    "..KHHOQQQOHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHOQQQOHHK..",
    "...KHHHHHHHK...................................KHHHHHHHK...",
    "....KKHHHKK.....................................KKHHHKK....",
    "......KKK.........................................KKK......"
  ] };

  const gem = { x: 12, y: 13, rows: [
    "..............K.............",
    ".............KVK............",
    "............KVVVK...........",
    "..........KKVVLVVK..........",
    ".........KVVVLLLVVK.........",
    "........KVVLLLLLLVVK........",
    ".......KVVLLLLLLLLVVKK......",
    "......KVVLLWWLLLLLLVVVK.....",
    "....KKVVLLWWWLULLLLLNVVK....",
    "...KVVVLLWWWXXUUULLLLNVVK...",
    "..KVVLLLWWWXXXUUUULLLLNVVK..",
    ".KVVLLLWWWXXXXUUUUUULLLNVVK.",
    "KVVLLLWWWXXXXXUUUUUUUNNNNVVK",
    "KVUUUWWWXXXXXXUUUUUUUNNNNNVK",
    "KVUUUWWUXXXXXXUUUUUUUNNNNNVK",
    "KVUUUUUUYYXXXXUUUUUUUNNNNNVK",
    "KVUUUUUUYYXXXXUUUUUUNNNzNNVK",
    "KVUUUUUUXXXXXXUUUUUUNNzNNNVK",
    ".KVUUUUUXXXXXXUUUUUUNzNNNVK.",
    ".KVUUUUVVXXXXXUUUUUUzNNNNVK.",
    ".KVUUUVVVVXXXXUUUUUzQQQNNVK.",
    ".KVUVVVVVVVXXXUUUUQQQQQQNVK.",
    ".KVVVVVVVVVVUXUUNQQQQQQQQVK.",
    ".KVNVVVVVVVVUUUNNQQQQQQQVVK.",
    ".KVVNNVVVVVVVUUNNQQQQQQVVK..",
    "..KVVVNVVVVVVUUNQQQQQVVVK...",
    "...KKVVNVVVVVUUNQQQQVVKK....",
    ".....KVVVNVVVVUQQQQVVK......",
    "......KKVVVVVVUQQQVVK.......",
    "........KVVVVVQQVVVK........",
    ".........KKVVVQVVVK.........",
    "...........KVVVVKK..........",
    "............KKVK............",
    "..............K............."
  ] };

  const pearl = { x: -5, y: -5, rows: [
    "....KKK....",
    "...KCCCK...",
    "..KWWWCCK..",
    ".KWWWWWCCK.",
    "KZCWWWCCCZK",
    "KZCCCCCCCZK",
    "KZZCCCCCZZK",
    ".KZZCCCZZK.",
    "..KZZZZZK..",
    "...KZZZK...",
    "....KKK...."
  ] };

  const spirit = { x: 17, y: 8, rows: [
    "........K..........",
    ".......KGK.........",
    ".......KGGK........",
    "......KGYYK........",
    "......KGYYGK...K...",
    ".....KGGYYYK.KKGK..",
    ".....KGGGYYGKGGGK..",
    "....KGGGGYYGGGGK...",
    "...KKGGGGYYGGGGK...",
    "..KGGYYGGGGGGGOK...",
    "..KGYYYYYYYGGGOOK..",
    ".KGGYFFFFYYGGGGOK..",
    ".KGYYFFFFYYYGGGOOK.",
    ".KGGYKKYYYYGGKKOOK.",
    "KGGGKWWKYYYGKWWKOHK",
    "KHGGKWWKYYGGKWWKOHK",
    "KHGGKKKKGGGGKKKKOHK",
    "KHGGKHHKGGGGKHHKOHK",
    "KHOGGKKGGGGGGKKOOHK",
    ".KPPPPGGGGGGGPPPPK.",
    ".KPPPPGGHHHGOPPPPK.",
    "..KHOOOGGGOOOOOHK..",
    "..KHHOOOOOOOOOHHK..",
    "...KHHHOOOOOHHHK...",
    "....KHHHHHHHHHK....",
    ".....KKKHHHKKK.....",
    "........KKK........"
  ] };

  const wings = { x: 4, y: 10, rows: [
    "..K.......................................K..",
    ".KSK.....................................KSK.",
    ".KSSK...................................KSSK.",
    ".KWSSK.................................KSSWK.",
    ".KWWSSK................................KSWWK.",
    "KSWWWSK...............................KSWWWSK",
    "KSSWWWSK.............................KSWWWWSK",
    "KSSWWWWSKK.........................KKSWWWWSSK",
    "KSSWWWWWSSKK.....................KKSSWWWWWSSK",
    ".KSWWWWWWWSSK...................KSSWWWWWWWSK.",
    "..KSWWCCWWWSSKK...............KKSSWWCCWWWSSK.",
    "..KSSWCCCCWWWSSKK...........KKSSWWCCCCWWSSK..",
    ".KSSSSWCCCCCWWSSSK.........KSSSWWCCCCWWSSSSK.",
    "..KSSWWWWCCCCCWWSSK.......KSSWWCCCCWWWWWSSK..",
    "...KSSWWWWWCCCCWWSK.......KSWWCCCCWWWWWSSK...",
    "...KSSSWWWWWWCCWWSK.......KSWWCCWWWWWWSSSK...",
    "....KSSSSWWWWWWWWSK........KSWWWWWWWSSSSK....",
    ".....KSSSSSWWWWWSK.........KSWWWWWSSSSSK.....",
    "......KKKSSWWWWWSK.........KSWWWWWSSKKK......",
    ".......KSSWWWSSSSK.........KSSSSWWWSSK.......",
    ".......KSSSSSKKKK...........KKKKSSSSSK.......",
    "........KKKKK...................KKKKK........"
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
    const t = frame % 64;
    paint(triangle);
    paint(gem);
    const gather = pulse(t, 7, 24, 48, 61);
    const fly = pulse(t, 22, 29, 46, 53);
    if (fly < .8) for (const [x, y] of [[26, 7], [4, 47], [48, 47]]) {
      paint(pearl, Math.round(x + (26 - x) * gather), Math.round(y + (29 - y) * gather));
    }
    if (fly) {
      const h = Math.round(6 - fly * 13 + 2 * Math.sin(t * Math.PI / 8));
      stretch(wings, 26, 24, fly, fly * (.72 + .34 * Math.cos(t * Math.PI / 3)), 0, h);
      stretch(spirit, 26, 24, fly, fly, 0, h);
    }
    if (t > 18 && t < 31) shine(26, 29, Math.round(10 * pulse(t, 18, 23, 24, 31)));
    return canvas;
  };
})();
return manaorbit_16bit;
},
function(){
const dualcheck_16bit = (() => {
  // 既読になる　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", X: "#3bd7bf",
    z: "#9cffe7", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const speech = { x: -2, y: -2, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK......",
    ".....KKKbbccccccccccccccccccccccccccccccccccccbbKKK.....",
    "....KKKbbcdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnccbbKKK....",
    "...KKKbbcddnWWWWWWWWWWnnnnnnnnnnnnnnnnnnnnnnndccbbKKK...",
    "..KKKbbcdddWWWWWWWWWWWnnnnnnnnnnnnnnnnnnnnnnnddccbbKKK..",
    ".KKKbbcdddWWWdddddddddddddddddddddddddddddddddddccbbKKK.",
    "KKKbbcdddWWWdddddddddddddddddddddddddddddddddddddccbbKKK",
    "KKabcccdWWWdddddddddddddddddddddddddddddddddddddccccbaKK",
    "KKabcccWWWdddddddddddddddddddddddddddddddddddddcccccbaKK",
    "KKabcccWWdddddddddddddddddddddddddddddddddddddccccccbaKK",
    "KKabccccccdddddddddddddddddddddddddddddddddddcccccccbaKK",
    "KKabccccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabccccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabccccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabccccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabccccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabccccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabccccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabccccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabccccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabccccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabccccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabccccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabccccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabbccccccccccccccccccccccccccccccccccccccccccccccbbaKK",
    "KKabbbccccccccccccccccccccccccccccccccccccccccccccbbbaKK",
    "KKabbbbccccccccccccccccccccccccccccccccccccccccccbbbbaKK",
    "KKaabbbbccccccccccccccccccccccccccccccccccccccccbbbbaaKK",
    "KKKaabbbbcccccccccccccccccccccccccccccccnnnnnnnbbbbaaKKK",
    ".KKKaabbbbccccccccccccccccccccccccccccccccccccbbbbaaKKK.",
    "..KKKaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbccccccccbbbbbaaKKK..",
    "...KKKaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbcccccccbbbbaaKKK...",
    "....KKKaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbccccccbbbaaKKK....",
    ".....KKKaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbcccccbbaaKKK.....",
    "......KKKaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbcccccbaaKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKaabbbcccccbaaKK......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKaabbbccccbaaKK......",
    "..................................KKKaabbbcccbaaKK......",
    "...................................KKaaabbbccbaaKK......",
    "...................................KKKaaabbbcbaaKK......",
    "....................................KKKaaabbbbaaKK......",
    ".....................................KKKaaabbbaaKK......",
    "......................................KKKaaabbaaKK......",
    ".......................................KKKaaabaaKK......",
    "........................................KKKaaaaaKK......",
    ".........................................KKKaaaaKK......",
    "..........................................KKKKKKKK......",
    "...........................................KKKKKK......."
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
    const length = pulse(t, 8, 24, 43, 52);
    const glow = pulse(t, 24, 28, 37, 44);
    paint(speech);
    function tick(x, f) {
      const a = Math.min(1, f * 2.8), b = Math.max(0, (f - .36) / .64);
      const line = (color, width, dy) => {
        stroke(x, 17 + dy, x + Math.round(7 * a), 17 + dy + Math.round(7 * a), width, color);
        if (b > 0) stroke(x + 7, 24 + dy, x + 7 + Math.round(13 * b), 24 + dy - Math.round(15 * b), width, color);
      };
      line("a", 7, 1);
      line(glow > .5 ? "X" : "C", 5, 0);
      line(glow > .5 ? "z" : "W", 3, -1);
    }
    tick(8, 1);
    if (length > 0) tick(22, length);
    if (glow) {
      shine(15, 23, Math.ceil(4 * glow));
      shine(42, 8, Math.ceil(5 * glow));
    }
    return canvas;
  };
})();
return dualcheck_16bit;
}
]);
