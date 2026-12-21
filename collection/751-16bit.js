window.pixelBatch("751-16bit",[
function(){
const netcaster_16bit = (() => {
  // 湖の投網漁師　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff",
    s: "#f39964", t: "#ffdab3"
  };

  const fisher = { x: -5, y: -1, rows: [
    "..................KKKKKKK..............",
    "............KKKKKKaaaaaaaKKK...........",
    "...........KaaaaaaabbbbbbaaaKKK........",
    "..........KaabbbbcdddcccccbaaaaKK......",
    "........KKaabbbcdddddccccccbbbaaaK.....",
    ".......KaaabbcdddddccccccccccbbbaaK....",
    "......KaabbcdddddcccccccccccccbbbaK....",
    "..K..KaabbccdddcccccccccccccbbbbbbaK...",
    ".KbKKKabbcccccccccccccccbbbbbbbbbbaaK..",
    ".KbbbKabbcccccccccccbbbbbbbbbbbbbbbaK..",
    "..KbbbbbccccccccbbbbbbbbbbbbbbbbbbbbaK.",
    "..KbbbGGGccbbbbbbbaaddddddddaabbbbbbaK.",
    "..KbbYYYGGbbbbbaadddaaaaaaaaddddddaaaaK",
    "..KbHYYYGGHbbddddaaaaaaaaaaaaaaaaaaaaaK",
    "...KHYYYGGHddaaaaaaattttttttaaaaaaaaaaK",
    "...KHHGGGHHaaaaaajjjttttttttttttttttKK.",
    "..KbbHHHHHaaaaaajjjjKKKtttttttttKKttsK.",
    "..KbbbHHHaaaaaajjjjKKWWKtttttttKWWKttK.",
    ".KbbbbHHHHjaattjjjtKKWWKtttttttKWWKttK.",
    "KbbKKKjHHHjFFFtttttKKKKKtttttttKKKKttK.",
    ".KK..KjHHHJFFFttJttKKKKKtttttttKKKKtsK.",
    ".....KjHHHJFFFttJttKHHHKtttttttKHHKtK..",
    "......KjHHJJtttJJtttKKKtttttttttKKttK..",
    "......KjHHHJJJJJtPPPPPtttttttttttPPPK..",
    ".......KjHHjJJJjsPPPPPtttHHHHHtttPPPK..",
    "........KjHjjjJJssttttttHHFFFFFHtJKK...",
    ".........KjHOOOOOssstttHHHHHHHHHHJK....",
    ".........KGYYYGGGOJsssstHHHHHHHHOOK....",
    "........KGYYYYYGGGOJJJssHHHHHHHHGOHK...",
    "........KYYYYYYYGGOOJJJJJHHHHHHYGGOK...",
    ".......KGGYYYYYGGGGOjJJJJJGYYYYYGGOK...",
    ".......KGGGYYYGGGGGOHGGGYGGGYYYGGGOHK..",
    ".......KGGGGGGGGGGGOHGGGGGGGGGGGGGOHK..",
    ".......KHGGGGGGGGGOOHGGGGGGGGGGGGGOHK..",
    "........KGGGGGGGGGOHGGGGGYGGGGGGGOHK...",
    "........KHGGGGGGGOHHGGGGGYHGGGGGOOHK...",
    "........KHHHOOOOOHHYGGGGGYHHHOOOHHHK...",
    ".......KHOGHHHHHHHYYGGGGGYHHHHHHHHHK...",
    ".......KHOGIIHHHIIIIGGGGGYHHGHHHGOHHK..",
    ".......KHOGOOOOOOOOOGGGGGYHHGGGGGGOHK..",
    ".......KHGGOOOOOOOOOGGGGGGYHHGGGGGOHK..",
    "......KHOGGOOOOOOOOOGGGGGGYHHGGGGGOHK..",
    "......KHOOGGGGGGGGGGGGGGGGYHHGGOOOOOHK.",
    ".......KHOOOOOOOOOGGGGGGGGYHHOOOOOOOHK.",
    "........KHOOOOOOOOOOOOOOOOYHHOOOOOOHK..",
    "........KHHOOOOOOOOOOOOOOOOHHOOOOHHK...",
    "........KDHHHHHHHHHHHHHHHHHHHHHHHKK....",
    "........KGGGGGGGGDDKKKKKDGGGGGGGDDDK...",
    ".......KDGGGGGGGGSSDK..KDGGGGGGGSSSDK..",
    "......KKBBBBBBBBBBBDKKKKBBBBBBBBBBBDKK.",
    "......KKBBBBBBBBBBBDKKKKBBBBBBBBBBBDKK.",
    "......KKDBBBBBBBBBDDKKKKDBBBBBBBBBDDKK.",
    ".......KKDDDDDDDDDDKK..KKDDDDDDDDDDKK..",
    "........KKKKKKKKKKKK....KKKKKKKKKKKK...",
    ".........KKKKKKKKKK......KKKKKKKKKK...."
  ] };

  const hand = { x: -5, y: -5, rows: [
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

  const weight = { x: -3, y: -3, rows: [
    "..KKK..",
    ".KBBBK.",
    "KCCCSK.",
    "KDSSSDK",
    ".KSSSK.",
    "..KDK..",
    "...K..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 13, 1, 1);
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
    const t = frame % 64;
    const k = (t + 24) % 64;
    const throwNet = pulse(k, 7, 23, 36, 58);
    const wave = pulse(k, 6, 14, 15, 26);
    const x = 25 + Math.round(16 * throwNet);
    const y = 30 + Math.round(3 * throwNet - 12 * wave);
    const width = 4 + 9 * throwNet;
    const hx = 18 + Math.round(12 * throwNet);
    const hy = 36 - Math.round(8 * wave + 2 * throwNet);
    paint(fisher);
    stroke(10, 32, hx, hy, 10, "H");
    stroke(10, 32, hx, hy, 8, "G");
    stroke(11, 30, hx, hy - 2, 3, "Y");
    stroke(hx, hy, x, y, 3, "B");
    stroke(hx, hy, x, y, 1, "W");
    paint(hand, hx, hy);
    const rim = (j, s) => {
      const v = (j - 3) / 3;
      return [x + Math.round(v * width * s), y + Math.round((16 - v * v * 5) * s)];
    };
    for (const [c, w] of [["S", 3], ["W", 1]]) {
      for (let j = 0; j <= 6; j++) {
        stroke(x, y, ...rim(j, 1), w, c);
        if (j > 0) for (const s of [.46, .74, 1]) stroke(...rim(j - 1, s), ...rim(j, s), w, c);
      }
    }
    for (let j = 0; j <= 6; j++) paint(weight, ...rim(j, 1));
    if (k >= 24 && k < 37) {
      for (let j = 0; j < 7; j++) {
        const h = Math.round(Math.sin((k - 24) * Math.PI / 12) * (4 + j % 3 * 3));
        disk(29 + j * 4, 48 - h, 2, "d");
        disk(29 + j * 4, 47 - h, 1, "n");
      }
    }
    return canvas;
  };
})();
return netcaster_16bit;
},
function(){
const cuckoohouse_16bit = (() => {
  // からくり家の精　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const house = { x: -2, y: -1, rows: [
    "....................KKKKKKK..................",
    "...................KMMMMMMMK.................",
    "..................KMMRRRRRMMK................",
    ".................KMMRRRRRRRMMK...............",
    "................KMMPPRRRRRRRMMK..............",
    "...............KMMPPPRRRRRRRRMMK.KK..........",
    "..............KMRPPPRRRRRRRRRRMKKMMK.........",
    ".............KMRPPPRRRRERRRRRRRMMMMK.........",
    "............KMRPPPRRRREMERRRRRRMMMK..........",
    "..........KKMRPPPRRRREMMMERRRRMMMMK..........",
    ".........KMMPPPPRRREEMMIMMERRRMMRRMK.........",
    "........KMMPMMPRRREEMMIIIMMEERRRRREMK........",
    ".......KMMPPMMMRREMMMIIIIIMMEERRRRRMMK.......",
    "......KMMPPPRMMMEMMMIHHHHHHHMEERRRRRMMK......",
    ".....KMMPPPRRRMMMMIIHHKKKKKHHMEERRRRRMMK.....",
    "....KMRPPPRRREEMMIIHHKKKKKKKHHMEERRRRRMMK....",
    "...KMRPPPRRREEMMIIHHKKKKKKKKKHHMMERRRRRMK....",
    "..KMRRPPRRREEMMIIHHKKKKKKKKKKKHHMMERRRRRMK...",
    ".KMRRRRRRREEMMIIIHKKKKKKKKKKKKKHIMMEERRRRMK..",
    "KMRRRRRRREEMMOOOOHKKKKKKKKKKKKKHOOMMEERRRRMK.",
    "KMERRRREEMMMOOOOOHKKKKKKKKKKKKKHOOOMMEERRREMK",
    "KMEEEREETTTOOOOOOHKKKKKKKKKKKKKHOOOOMMEEREMK.",
    "KMEEEEETTTTTOOOOOHHKKKKKKKKKKKHHOOOOOMMEEEMK.",
    "KMMMEETTTTTTTOOOOOHHKKKKKKKKKHHOOOJHJHMMEMK..",
    "KMMMMjTTTTTTTjjHHHHHHHHHHHHHHHHHHjJHJHjMMMK..",
    ".KKMMjTTTTTTTjOOOOOOOOOOOOOOOOOOOOjHJHjKMK...",
    "...KKjjTTTTTjjjHHHHHHHHHHHHHHHHHHjjHJHjKK....",
    ".....KjjTTTjjOjjjjjjjjjjjjjjjjjjjjJHJHjK.....",
    ".....KjjjjjjOOOOOOOOOOOOOOOOOOOOOOJHJHjK.....",
    ".....KjJjjjOOOOOKKKKKOOOOOOOOOOKKKKHJHjK.....",
    ".....KjJJHJJJJJKKKKWWKJJJJJJJJKKKWWKJHjK.....",
    ".....KjJJHJJJJJKKKKWWKJJJJJJJJKKKWWKJHjK.....",
    ".....KjJJHOOOOOKKKKKKKOOOOOOOOKKKKKKJHjK.....",
    ".....KjJJHTTTTTKKKKKKKTTTTTTTTKKKKKKJHjK.....",
    ".....KjJJHTTOOOKKKKKKKTTTTTTTTKKKKKKJHjK.....",
    ".....KjJJHTTTTTKbbbbbKTTTTTTTTKbbbbKJHjK.....",
    ".....KjJJHOOOOOOKKKKKOOOOOOOOOOKKKKHJHjK.....",
    ".....KjJJHOOOOPPPOOOOOOOOOKOOOOOOOJHJHjK.....",
    ".....KjJJHOJPPPPPPPJJJJJJKKKJJJJJPPPPPjK.....",
    ".....KjJJHOJJJPPPJJJJJJJKKKKKJJJJPPPPPjK.....",
    ".....KjJJHJOOOOOOOOOOOOOORRROOOOOJJHJHjK.....",
    ".....KjJJHHJJJJJJJJJJJJJJJKOOOOOJJHHJHjK.....",
    ".....KjJJJHHHHHHHHHHHHHHHHHHHHHHHHHJJHjK.....",
    ".....KjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjK.....",
    "......KjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjK......",
    ".......KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const feet = { x: 5, y: 41, rows: [
    ".......KKKK...........KKKK.......",
    "......KHGGHK.........KHGGHK......",
    "......KHGGHK.........KHGGHK......",
    "......KHGGHK.........KHGGHK......",
    "......KHGGHK.........KHGGHK......",
    "......KHGGHK.........KHGGHK......",
    "......KHGGHK.........KHGGHK......",
    "....KKGGGHHK........KKGGGHKK.....",
    "..KKGGGGGGHKK.....KKGGGGGGGHKK...",
    ".KGGGGGHGGGGHK...KGGGGGHGGGGGHKK.",
    "KGGGGHHHHGGGGHK.KGGGGHHHHHGGGGGHK",
    "KGGHHHKHHHHGGHK.KGGHHHHHHHHHGGGHK",
    "KHHHKK.KKKKHHHK.KHHHKKKKKKKKHHHHK",
    ".KKK.......KKK...KKK........KKKK."
  ] };

  const door = { x: 15, y: 12, rows: [
    "....KKKKKKK....",
    "...KJJJJJJJK...",
    "..KJIIIHHIIJK..",
    ".KJOOOOHHOOJJK.",
    "KHOOOOOHHOOOJHK",
    "KHOOOOOHHOOOJHK",
    "KHOOOOOHHOOOJHK",
    "KHOYYYGHYYYGJHK",
    "KHJHGGGHHGGGHHK",
    ".KHJGGGHHGGGHK.",
    "..KHJHJHHJHHK..",
    "...KHHHHHHHK...",
    "....KKKKKKK...."
  ] };

  const bird = { x: 11, y: 6, rows: [
    "............KKKKK..........",
    "..........KKcccccK.........",
    ".........KdnnndddcK........",
    "........KdnnnnndddcK.......",
    "........KnnnnnnKKdccK......",
    ".......KddnnnnKWWKdcK......",
    ".K....KddddnnnKWWKdcbK.....",
    "KaKK.KddddddddKbbKdHHKKK...",
    "KaaaKcccccbddddKKdcHGGHHKK.",
    "KaacccdddcccbdddddcHGGGGGHK",
    "KaaccdddddccbddddcbHGGGHKK.",
    ".KacccdddcccbacccbbHHKKK...",
    ".KaaacccccbaabbbbbaKK......",
    ".KaaaaaaaaaaabbbnaK........",
    ".KaaaaaaaannnnnnnnK........",
    "..KKaaaaabnnnnnnnK.........",
    "....KKKaaaaannnaK..........",
    ".......KKKaaaKKK...........",
    "..........KKK.............."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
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
    const pop = pulse(t, 13, 20, 35, 45);
    const open = pulse(t, 5, 14, 45, 53);
    const j = Math.max(0, Math.min(1, (t - 15) / 15));
    const y = -Math.round(7 * Math.sin(Math.PI * j));
    paint(feet, 0, y);
    paint(house, 0, y);
    stretch(door, 16, 17, 1 - open, 1, 0, y);
    if (pop) {
      const x = Math.round(pop * 19);
      stroke(22, 22 + y, 25 + x, 22 + y, 5, "H");
      stroke(22, 21 + y, 25 + x, 21 + y, 2, "G");
      stretch(bird, 23, 22, .4 + .6 * pop, pop, x, y);
      disk(24, 38 + y, 3, "K");
      span(23, 39 + y, 3, "P");
    }
    return canvas;
  };
})();
return cuckoohouse_16bit;
},
function(){
const chinchilla_16bit = (() => {
  // 砂浴びチンチラ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", T: "#ea9647",
    I: "#ffdf9e", b: "#2a56ae", r: "#de4180", p: "#ff90b5",
    u: "#ffcedc"
  };

  const tail = { x: -3, y: 8, rows: [
    ".........KKKKK.................",
    ".....KKKKKKKKKK................",
    "....KKKKKKBBBKKK...............",
    "...KKKBBBBSSSBKKKK.............",
    "...KKBBSSSSSSSBKKKK............",
    "..KKKBBSSAAAAASSBKKK...........",
    "..KKBBSSAAAAAAASSBKKK..........",
    ".KKKBBSSAACCAAASSSBKK..........",
    ".KKBBSSAAACCCAAASSBKK..........",
    ".KKBBSSAAAACCAAASSBKKK.........",
    ".KKKBBSSAAACCCAAASSBKK.........",
    "..KKBBSSAAAACCAAASSBKK.........",
    "..KKKBBSSAAAAAAASSSBKK.........",
    "...KKBBSSAAAAAAASSBBKK.........",
    "..KKKBSSAAAAAAASSSBKKK.........",
    "..KKBBSSAAAAAAASSBBKK..........",
    ".KKKBSSAAAAAAASSSBKKK..........",
    ".KKBBSAAAAAAAASSBBKK...........",
    "KKKBSSSSSAAAAASSBKKK...........",
    "KKBBBBBSSSSAAASBBKK............",
    "KKKKKBBBBSAAAASBKKK............",
    ".KKKKKBBSSAAASBBKKK............",
    "...KKKBBSAAAASBBBKK............",
    "...KKBBSSAAAASSBBKKK...........",
    "..KKKBBSAAAAASSBBBKK...........",
    "..KKBBSSAAAAASSSBBKK...........",
    "..KKBBSSAAAAAASSBBKKK..........",
    "..KKKBSSAAAAAAASSBBKKKKK.......",
    "...KKBBSAAAAAAAASSBBKKKKKKKK...",
    "...KKBBSSAAAAAAAASSSSSBKKKKKKK.",
    "...KKBBSSSAAAAAAAASSSSSSSSBKKKK",
    "...KKKBBSSAAAAAAAAASSSSSSSSSBKK",
    "....KKBBBSSAAAAAAAAASSSSSSSBKKK",
    "....KKKBBBSSAAAAAAAAASSSSBBKKK.",
    ".....KKKBBBSSSSSSSSSSSSSBBKKK..",
    "......KKKBBBSSSSSSSSSSBBKKKK...",
    ".......KKKKBBBBBSSSSBBBKKKK....",
    "........KKKKBBBBBBBBBBKKK......",
    "..........KKKKKKKKKKKKKK.......",
    "...........KKKKKKKKKKKK........"
  ] };

  const mouse = { x: 8, y: -2, rows: [
    "..........KKKKKKK.............................",
    ".......KKKKKKKKKKKKK..........................",
    "......KKKKKSSSSSKKKKK.........KKKKKKK.........",
    ".....KKKSAAAAAAASSSKKK......KKKKKKKKKKK.......",
    "....KKKAAAAAAAAAAASSKKK...KKKKKSSSSSKKKK......",
    "...KKKACCCWWrrrAAAASSKKK.KKKKAAAAAAASSKKK.....",
    "..KKKACCCWWWuurrrrAASSKKKKKAAAAAuuuAAASKKK....",
    "..KKACCCWWWuuuuuprrAASSKKKAACCuuuuuuuAASKKK...",
    ".KKKACCWWWuuuuuuuprrASSKKKACCuuuuuuuuuASSKKK..",
    ".KKAACWWWuuuuuuuuuprAASSKAACuuuuuuuuuuuASBKK..",
    ".KKAApWWuuuuuuuuuupprASSKAApuuuuuuuuuuupSSKK..",
    "KKKAApuuuuuuuuuuuuuprASSKAAuuuuuuuuuuuuuSSKKK.",
    "KKBAApuuuuuuuuuuuuuprrSSBSSSSSuuuuuuuuuupSBKK.",
    "KKBAppuuuuuuuuuuuuupprSSBAAASSSSSuuuuuuupSBKK.",
    "KKBApppuuuuuuuuuuuppprSSBAAAAAASSSSuuuuppSBKK.",
    "KKBApppuuuuuuuuuuuppprSSBCCAAAAAASSSSuuppSBKK.",
    "KKBSApppuuuuuuuuuppprrSSBCCCCAAAAASSSSpppSBKK.",
    "KKKSAppppuuuuuuupppprSSSCCCCCAAAAAASSSSpSBKKK.",
    ".KKBSppppppuuupppppprSSBCCCCCCAAAAAASSSpSBKK..",
    ".KKBSSppppppppppppprSSSBCCCCCCAAAAAASSSSBBKK..",
    ".KKKBSSppppppppppprrSSBCCCCCCKKKKAAAASSSBKKK..",
    "..KKBBSSppppppppprrSSBBCCCCCKKKWWKAAASSSSKK...",
    "..KKKBBSSrrppprrrrSSBBCCCCCCKKKWWKAAASSSSKKK..",
    "...KKKBBSSSSrrrSSSSBBCCCCCCAKKKKKKAAASSSSBKK..",
    "....KKKBBBBSSSSSBBBBAAAAAAAAKKKKKKAAAASSSBKK..",
    "....KKKAABBBBBBBBBAAAAAAAAAAKKKKKKWCCCAASBKK..",
    "...KKKACCCCBBBBBAAAAAAAAAAACKbbbbKWWWCCCAAKKK.",
    "..KKKAACCCCBSAAAAAAAAAAAPPPCWKKKKWWWWCCCKKKKKK",
    "..KKAACCCCCCBAAAAAAAAAPPPPPPPWWWWWWWWCCKKKKKKK",
    ".KKKAACCCCCCBSAAAAAAAPPPPPPPPPWWWWWCCCCCKKKSKK",
    ".KKAAACCCCCCBBSAAAAAAAPPPPPPPCCCCCCCCCCCCAASKK",
    ".KKAAAACCAAAABSSAAAAAAAAPPPCCCCCCCCCBBBCCAASKK",
    "KKKAAAAAAAAAAABSSSAAAAAAAASCCCCCCCBBCCCBBASKKK",
    "KKBAAAAAAAAAAABBSSSSSAAAAASSSSCCCCCCCCAASSSKK.",
    "KKBAAAAAAAAAAAABBBSSSSSSSSCCCCCAAAAAAASSSSKKK.",
    "KKBAAAAAAAAAAAAAABBBSSSSSCWWWCCCSSSSSSSSKKKK..",
    "KKBAAAAAAAAAAAAAAABBBBBSSWWWWWCCSSSSSKKKKKK...",
    "KKBSAAAAAAAAAAAAAAASBBBBBCWWWCCCBCKKKKKKK.....",
    "KKKBAAAAAAAAAAAAAAASSBWWBCCCCCCCBCKKKK........",
    ".KKBAAAAAAAAAAAAAAASSBWWBCCCCCCCBKKK..........",
    ".KKBSAAAAAAAAAAAAASSSBWWWBCCCCCBCKK...........",
    ".KKKBAAAAAAAAAAAAASSBWWWWBBSSSBBCKKK..........",
    "..KKBSSAAAAAAAAASSSSBWWWWCBBBBBCSKKKK.........",
    "..KKBBSSSAACCCCCCCSBBWWWCWWBBBCCCSSKK.........",
    "..KKKBBSSSCWWWWWCCCSSWWCWWWWWWWCCCSKKK........",
    "...KKKBBBCWWWWWWWCCCSCCBCWWWWWCCCSSBKK........",
    "....KKKKBBCWWWWWCCCSSBCCBCCCCCCCSBBKKK........",
    ".....KKKKKBCCCCCCCSBBCCCCBBBBBBBBBKKK.........",
    ".......KKKKBBBBBBBBBKKKKKKKBBBBBKKKK..........",
    ".........KKKKBBBBBKKKKKKKKKKKKKKKKK...........",
    "..........KKKKKKKKKKK.....KKKKKKK.............",
    "............KKKKKKK..........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 17, 1, 1);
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
    const roll = Math.max(0, Math.min(1, (t - 13) / 28));
    const tucked = pulse(t, 6, 16, 38, 50);
    const x = Math.round(4 * Math.sin(roll * Math.PI));
    const y = -Math.round(tucked * (1 + 7 * Math.sin(roll * Math.PI) ** 2));
    if (tucked < .96) stretch(tail, 23, 36, 1 - .7 * tucked, 1 - .55 * tucked, x, 0);
    tilt(mouse, 28, 26, roll * Math.PI * 2, x, y);
    for (let j = 0; j < 14; j++) {
      const seed = (j * 7 + t) % 17;
      const dust = Math.round(Math.sin(seed * Math.PI / 17) * tucked * (4 + (j % 4) * 4));
      const u = 3 + j * 4;
      const v = 48 + (j * 7) % 4 - dust;
      disk(u, v, j % 3 ? 1 : 2, "T");
      dot(u, v - 1, "I");
    }
    return canvas;
  };
})();
return chinchilla_16bit;
},
function(){
const embertongs_16bit = (() => {
  // 火蜥蜴の火ばさみ　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", o: "#ff6b22"
  };

  const upper = { x: 6, y: 8, rows: [
    "...............................KK.",
    "...........................KKKKKKK",
    "........................KKKKKDDKK.",
    ".......................KKKKDDDDKK.",
    ".......................KKDDADDKK..",
    "......................KKDDADDDKK..",
    "......................KKDADDDKK...",
    ".....................KKDABDDDKK...",
    ".....................KKDBBDDKKK...",
    "....................KKDBBBDDKKK...",
    "....................KKDBBDDDKK....",
    "...................KKDBBBDDDKK....",
    "...................KDDBBDDDDKK....",
    "..................KKDBBBDDDKKK....",
    "..................KDDBBDDDKKK.....",
    ".................KKDBBBDDDKK......",
    ".................KDDBBDDDKKK......",
    "................KKDBBBDDKKK.......",
    "................KDDBBDDKKK........",
    "...............KKDBBBDDKK.........",
    "...............KDDBBDDKKK.........",
    "..............KKDBBBDKKK..........",
    "..............KDDBBDKKK...........",
    ".............KKDBBBDKK............",
    "............KKDDBBDKKK............",
    "............KKDDDDKKK.............",
    "...........KKDDDDDKK..............",
    "..........KKKDDDDKKK..............",
    ".........KRRRRDDDKK...............",
    "........KRPRRREMMKK...............",
    "........KPRRRREMMK................",
    ".......KRPRRRREMMK................",
    "......KRPRRRREEMMK................",
    "......KPRRRRREEMMK................",
    ".....KRPRRRREEMMMK................",
    "....KRPRRRREEEMMMK................",
    "....KRPRRRREEMMMK.................",
    "...KRPRRRREEMMMMK.................",
    "..KRPRRRREEEMMMK..................",
    "..KRPRRRREEMMMK...................",
    ".KRPRRRREEMMMMK...................",
    ".KRRRRREEEMMMK....................",
    ".KRRRRREEMMMK.....................",
    "KKRRRREEMMMMK.....................",
    ".KEEEEEEMMMK......................",
    ".KEEEEEMMMK.......................",
    ".KMMMMMMMMK.......................",
    ".KMMMMMMMK........................",
    "..KKKKKKK........................."
  ] };

  const lower = { x: -1, y: 15, rows: [
    ".................................................K...",
    "................................................KKK..",
    "................................................KKK..",
    "...............................................KKDKK.",
    "...............................................KKDKK.",
    "..............................................KKDDDKK",
    "............................................KKKKDDDKK",
    "........................................KKKKKKKDDDKK.",
    "......................................KKKKKKKDDDDDKK.",
    "....................................KKKKDDDAABDDDKK..",
    "..................................KKKKDDDAABBBDDKKK..",
    "................................KKKKDDDAABBBDDKKKK...",
    "..............................KKKKDDBAABBBDDKKKKK....",
    "............................KKKKDDBBBBBBDKKKKKK......",
    ".........................KKKKKDBBBBBBDDKKKKK.........",
    "......................KKKKKKDBBBBBBDKKKKKK...........",
    "...................KKKKKKDDBBBBBDDKKKKK..............",
    "................KKKKKKDDDBBBBBDDKKKK.................",
    "..............KKKKKKDDDDDBBBDDKKKK...................",
    "............KKRRRREEMDDDDDDKKKKK.....................",
    "...........KRPPRRREEMDDDDKKKK........................",
    ".........KKPPPPRRREEMDDKKKK..........................",
    "........KRPPPPRRRREEMKKKK............................",
    ".......KRPPPRRRRREEEMKK..............................",
    ".....KKPPPPRRRREEEEEMK...............................",
    "....KRPPPPRRRREEEEEMMK...............................",
    "..KKRPPPRRRREEEEEMMMK................................",
    ".KRPPPPRRRREEEEEMMKK.................................",
    "KRPPPPRRRREEEEMMMK...................................",
    "KRPPRRRREEEEEMMKK....................................",
    "KRRRRRREEEEEMMK......................................",
    "KRRRREEEEEMMMK.......................................",
    "KEEEEEEEEMMKK........................................",
    "KEEEEEEMMMK..........................................",
    "KMMMMMMMKK...........................................",
    ".KKKKKKK............................................."
  ] };

  const coal = { x: 30, y: 8, rows: [
    "..........KKKK......",
    "......KKKKMMMMK.....",
    ".....KMMMMEEEEMK....",
    "....KMEoGGGoooEMK...",
    "...KMEoGGGGGGGoEMK..",
    "...KEooGYYYYYYGoEMK.",
    "..KMEoGGYYYYYYGoEEMK",
    ".KMEoGGGGGGGGGGGDEMK",
    "KMEDDDoDDGGGGGDDDMK.",
    "KMMoDDDoDDGGDDDDDMK.",
    ".KMEDDDoDDGDDDDDEMK.",
    ".KMMoDDDoDDoDDDDMMK.",
    "..KMEDDDoDDoDDDDMK..",
    "..KMMoDDDDDDEDDMMK..",
    "...KMEDDDDDDEEMMK...",
    "...KMMMEEEEEMMKK....",
    "....KKMMMEEMMK......",
    "......KKKMMKK.......",
    ".........KK........."
  ] };

  const joint = { x: 14, y: 28, rows: [
    ".....KKK.....",
    "..KKKOOOKK...",
    ".KGGGGGGGOK..",
    ".KGYWAAAGOOK.",
    "KGGYCCCKAGOK.",
    "KGGDCCKAADOHK",
    "KGGDCKCAADOHK",
    "KHGDKAAADDOHK",
    ".KGGDDDDDOHK.",
    ".KHHHDDDHHHK.",
    "..KHHHHHHHK..",
    "...KKHHHKK...",
    ".....KKK....."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 68;
    const close = pulse(t, 6, 19, 51, 59);
    const lift = pulse(t, 19, 30, 40, 51);
    const y = -Math.round(10 * lift);
    const gap = .21 * (1 - close);
    paint(coal, 0, y);
    tilt(upper, 20, 34, -gap, 0, y);
    tilt(lower, 20, 34, gap, 0, y);
    paint(joint, 0, y);
    if (lift > 0) {
      for (let j = 0; j < 4; j++) {
        const f = (t + j * 4) % 16;
        const x = 39 + Math.round(6 * Math.sin(j * 2 + f / 5));
        const h = 22 + y + Math.round(f * f / 10);
        disk(x, h, 1, "o");
        dot(x, h - 1, "Y");
      }
    }
    return canvas;
  };
})();
return embertongs_16bit;
},
function(){
const samosa_16bit = (() => {
  // 三角のサモサ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55"
  };

  const sauce = { x: -1, y: 15, rows: [
    "............KKKKK............",
    "........KKKKRRRRRKKKK........",
    "......KKRRRRRRRRRRRRRKK......",
    "....KKRRRRRRIIIIIRRRRRRKK....",
    "...KRRRRIIIUUUUUNIIIIRRRRK...",
    "..KRRRIIUUULLLUUUUUNVIIRRRK..",
    "..KRRIIUULLLLLLLUUUUNNIIRRK..",
    ".KRRIIUULLLLLLLLLUUUUNNIIRRK.",
    ".KRRINUUULLNNNLLUUUUUNNNIRRK.",
    "KRRIVNYYYYUNNNUUUUUUUNNNVIRRK",
    "KRRIVNNUUUUUUUUUUUUUNNNNVIRRK",
    "KRRIVVNNVVVVUUUUUUUNNNNVVIRRK",
    "KERRIVVNNNNUUUUUNNNNNNVVIRREK",
    "KMRRIIVVVNNNNNNNNNNNVVVIIRRMK",
    "KMERRIIVVVVVNNNNNVVVVVIIRREMK",
    ".KERRRIIVVVVVVVVVVVVVIIRRREK.",
    ".KMERRRRIIIIVVVVVIIIIRRRREMK.",
    ".KMMEERRRRRRIIIIIRRRRRREEMMK.",
    "..KMMEEERRRRRRRRRRRRREEEMMK..",
    "...KMMEEEEEERRRRREEEEEEMMK...",
    "....KMMMEEEEEEEEEEEEEMMMK....",
    ".....KMMMMMMEEEEEMMMMMMK.....",
    "......KKMMMMMMMMMMMMMKK......",
    "........KKKKMMMMMKKKK........",
    "............KKKKK............"
  ] };

  const inside = { x: 20, y: 8, rows: [
    "........HHH............",
    ".......HOOOHHH.........",
    ".......HOOOOOOH........",
    "......HOGGGOOOH........",
    "......HOGGGGGGOH.......",
    "......HOGGGGGGOH.......",
    "......HGGGGGGGGH.......",
    ".....HOGGGGGGGGOH......",
    ".....HOGGGGYYYGOH......",
    ".....HOGGGFFFYYGH......",
    ".....HGGGFFFFFYYOH.....",
    "....HOGGOYFFFYYYOH.....",
    "....HOGGOYYYYYYYOH.....",
    "....HOGGOOYYYYYOOOH....",
    "....HGGGGOOYYYOOGOH....",
    "...HOGGGGGOOOOOGGGOH...",
    "...HYYYYYYYOOUUUGGOH...",
    "..HYYYYYYYYYLLLUUGOH...",
    ".HYYYYYYYYYLLLLLUUGOH..",
    ".HYYYYYYYYVULLLUUUVOH..",
    ".HYYYYYYYYVUUUUUUUVOH..",
    ".HOYYYYYYYVVUUUUUVVGOH.",
    "..HOUUUYYYYVVUUUVVGGOH.",
    ".HOLLLUUGGGYVVVVVGGGOH.",
    ".HVLLLUUVYYYYVVVGGGGGOH",
    ".HVLLLUUVYYYYYYYYGGGGOH",
    ".HVVUUUVVYYYYYYYYGOGGH.",
    "HOGVVVVVYYYYYYYYYGOGOH.",
    "HOGGVVVGOYYYYYYYGOOGH..",
    ".HOGGGGGGOOYYYGGOOGOH..",
    "..HOGGGGGGOOOOOOOGGH...",
    "...HOGGGGGGGOOOGGGOH...",
    "....HOGGGGGGOOOOOOH....",
    ".....HOOOOOOHHHHHH.....",
    "......HHHHHH..........."
  ] };

  const left = { x: 6, y: 2, rows: [
    "........................K...",
    "......................KKHK..",
    "....................KKHHHK..",
    "...................KHHHOOK..",
    "..................KHHOTOOHK.",
    "..................KHOTTOOHK.",
    ".................KHHOTTOOHK.",
    ".................KHOTTGOOHK.",
    "................KHOOTGGTOOK.",
    "...............KHHOTTGTTOOK.",
    "...............KHOTTGGTTOOHK",
    "..............KHOOTGGTTTOOHK",
    ".............KHHOTTGGTTTOOHK",
    ".............KHOTTGGGTTOOHK.",
    "............KHOOTGGGTTOOHK..",
    "............KHOTTOOGTTOOHK..",
    "...........KHOOTGOOTTOOHK...",
    "..........KHHOTTGGGTOOHK....",
    "..........KHOTTYYGGTTOOHK...",
    ".........KHOOTYYYGGGTOOHK...",
    "........KHHOTTYYGGGGTTOOHK..",
    "........KHOTTYYYGGGGGTOOHK..",
    ".......KHOOTYYYGGGGGGTTOOHK.",
    ".......KHOTFFYGOGGGGTTOOHK..",
    "......KHOOFFFYOOOGGGTOOHHK..",
    ".....KHOOTFFYGOOOGGTOOOHK...",
    ".....KHOTFFFGGOOOGTTOOHK....",
    "....KHOOTFFYGGGOGTTOOHK.....",
    "...KHOOTYYYGGGGGGTOOHHK.....",
    "...KHOTTYYGGGGGGTOOOOK......",
    "..KHOOTYYYGGGGGTTTOOOHK.....",
    "..KHOTGYYGTGGGGGTTOOOOK.....",
    ".KHOTGGGGTTTGGGGGTTOOOHK....",
    ".KHOTGGGTTTTTGGGGGTTOOOHK...",
    "KHOTGGGGGTTTGGGGGGGTOOOHK...",
    "KHOOTGGGGGTGGGGGGTTTTOOOHK..",
    "KHOOOTTGGGGGGGTTTTTTOOOHK...",
    "KHOOOOOTTHGTTTTTTTTOOOHHK...",
    "KHOOOOOHHTTTTTTHTTOOOOHK....",
    "KHHHOOHOOOOOOHHOOOOOOHK.....",
    ".KKHHHOOOOOOHOOOOOOOHHK.....",
    "...KKKHHHHHHHHHHHHHHHK......",
    "......KKKKKKKKKKKKKKK......."
  ] };

  const right = { x: 25, y: 2, rows: [
    ".....KK.....................",
    "....KHHKKK..................",
    "....KHOHHHK.................",
    "....KHOOOHHK................",
    ".....KOOOOHK................",
    ".....KHOTOHHK...............",
    ".....KHOTTOHK...............",
    ".....KHOOTOHHK..............",
    ".....KHOOTTOHK..............",
    ".....KHOOTGOHHK.............",
    "......KHOTGGOHHK............",
    "......KHOOGGOOHK............",
    "......KHOGGGGOHHK...........",
    ".....KHOOGGGGOOHK...........",
    "....KHOOTGGGGGOHHK..........",
    "....KHOOTGGGGGTOHK..........",
    "...KHOOTGGGGGGGOHHK.........",
    "..KHOOTTGGGGGGGTOHHK........",
    "...KHOOTTGGGOOGGOOHK........",
    "...KHOOTTGGGOOGGTOHHK.......",
    "....KHOOTTGGGGGGGOOHK.......",
    "....KHOOTTGGGGGGGTOHHK......",
    ".....KHOOTTGGGGGGGOOHK......",
    "....KHOOTTGGGGGGGGTOHHK.....",
    "....KHOOTTGGGGGGGGGTOHHK....",
    "...KHOOTTYYGGGGGGGGTOOHK....",
    "..KHOOOTTYYGGGGOOOGGTOHHK...",
    ".KHOOOTTYYYGGGGOOOGGTOOHK...",
    ".KHOOOTTYYGGGGGOOOGGGTOHHK..",
    "KHOOOTTYYYGGGGGGGGGGGTOOHK..",
    ".KHOOOTYYGGGGGGGGGGGGGTOHHK.",
    ".KHOOOTYYGGTTTTGGGGGGGTOOHK.",
    "..KHOOOTGGGTTTTGGGGGGGTTOHK.",
    "...KHOOTGGGGGGGGGGGGGTTTOHK.",
    "...KHOOOTGGGGGGGGGGGGTTOOOHK",
    "....KHOOTGGGGGGGGGGGTTTOOOHK",
    "...KHOOTTTTTTTTTTTTTJTOOOOHK",
    "...KHOOTTTTTTTTJTTTJTTOOOOHK",
    "..KHOOTTTTTTTTJOOOJOOOOOOHK.",
    ".KHHOOOOOOOOOJOOOOOOOOOHHK..",
    ".KHOOOOOOOOOOHHHHHHHHHHHK...",
    "KHHHHHHHHHHHHKKKKKKKKKKK....",
    ".KKKKKKKKKKKK..............."
  ] };

  const pea = { x: -5, y: -5, rows: [
    "....KKK....",
    "...KUUUK...",
    "..KLLLUUK..",
    ".KLWWLLUUK.",
    "KVULLLUUUVK",
    "KVUUUUUUUVK",
    "KVVUUUUUVVK",
    ".KVVUUUVVK.",
    "..KVVVVVK..",
    "...KVVVK...",
    "....KKK...."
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
    const k = (t + 29) % 64;
    const split = pulse(k, 8, 17, 46, 60);
    const f = Math.max(0, Math.min(1, (k - 16) / 26));
    const x = Math.round(5 * split);
    paint(sauce, -2, -9);
    if (split > 0) paint(inside);
    tilt(left, 28, 37, -.11 * split, -x);
    tilt(right, 31, 37, .11 * split, x);
    if (k >= 16 && k < 52) {
      const hop = Math.abs(Math.sin(f * Math.PI * 2)) * (1 - f) * 9;
      const size = Math.min(1, (52 - k) / 6);
      stretch(pea, 0, 0, size, size, 30 + Math.round(f * 17), 33 + Math.round(14 * Math.min(1, f * 2) - hop));
    }
    return canvas;
  };
})();
return samosa_16bit;
},
function(){
const lumberyard_16bit = (() => {
  // 丸太の製材所　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e"
  };

  const shed = { x: -1, y: -1, rows: [
    "...........................................KK........",
    ".......................................KKKKDDKK......",
    "....................................KKKDDDSSBDDK.....",
    "................................KKKKDDSSSSSAAABDK....",
    "............................KKKKDDSSSSSAAAAAAASBDKK..",
    ".........................KKKDDDSSSSAAAABAAAASSSSSBDK.",
    ".....................KKKKDDSSSSAAAAAAAAABSSSSSSSSSBDK",
    "..................KKKDDDSSSAAAAAAAAASSSSSBBSSSSBBBBDK",
    "..............KKKKDDSSSAAAABAAAASSSSSSSSSSSBBBBBBBBDK",
    "........KKKKKKDDSSSAAAAAAAAABSSSSSSSSSSBBBBBBBBBBBBDK",
    "......KKjHDDBSSAAAAAAAAASSSSSBSSSSBBBBBBBBBBBBBBDDDDK",
    "...KKKHDBSSAAAAAAAAASSSSSSSSSSBBBBBBBBBBBBBDDDDDDKKK.",
    ".KKDBSSAAAAAAAABSSSSSSSSSSBBBBBBBBBBBDDDDDDDJHKKK....",
    "KDBSSAAAAAAASSSSBSSSSSBBBBBBBBBBDDDDDDDOOJJJJHK......",
    "KDBBSAAASSSSSSSSSBBBBBBBBBBDDDDDDDJJJJJOOJJJJHK......",
    "KDBBBSSSSSSSSBBBBBBBBDDDDDDDDJJJJJJJJJJOOJJJJHK......",
    "KDBBBBSSSBBBBBBBDDDDDDDDOOJHHJJJJJJJJJJOOJJJJHK......",
    "KDBBBBBBBBBDDDDDDDDJJJJJOOJHHJJJJJJJJJJOOJJJJHK......",
    "KDBBBDDDDDDDDDHHJJJJJJJJOOJHHJJJJJJJJJJOOJJJJHK......",
    "KDDDDDDDDJJOHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHJJHK......",
    "KDDDKKHJJJJHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIHJHK......",
    ".KKK.KHJJJJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHJHK......",
    ".....KHJJJJHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHHjK......",
    ".....KHJJJJHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHjK......",
    "......KjJJJOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJHjK......",
    "......KjJJJOOJDDjjjjjjjjjjjjjjjjjjjjjjjDDJJJHjK......",
    "......KjJJJOOJDDjjjjjjjjjjjjjjjjjjjjjjjDDJJJHjK......",
    "......KjJJJOOJDDjjjjjjjjjjjjjjjjjjjjjjjDDJJJHjK......",
    "......KjJJJOOJDDjjjjjjjjjjjjjjjjjjjjjjjDDJJJHjK......",
    "......KjJJJOOJDDjjjjjjjjjjjjjjjjjjjjjjjDDJJJHjK......",
    "......KjJJJOOJDDjjjjjjjjjjjjjjjjjjjjjjjDDJJJHjK......",
    "......KjJJJOOJDDjjjjjjjjjjjjjjjjjjjjjjjDDJJJHjK......",
    "......KjJJJOOJDDjjjjjjjjjjjjjjjjjjjjjjjDDJJJHjK......",
    "......KjJJJOOJDDjjjjjjjjjjjjjjjjjjjjjjjDDJJJHjK......",
    "......KjJJJOOJDDjjjjjjjjjjjjjjjjjjjjjjjDDJJJHjK......",
    "......KjJJJOOJDDjjjjjjjjjjjjjjjjjjjjjjjDDJJJHjK......",
    "......KjJJJOOJDDjjjjjjjjjjjjjjjjjjjjjjjDDJJJHjK......",
    "......KjJJJOOJDDjjjjjjjjjjjjjjjjjjjjjjjDDJJJHjK......",
    "......KjJJJOOJDDjjjjjjjjjjjjjjjjjjjjjjjDDJJJHjK......",
    "......KjJJJOOJDDjjjjjjjjjjjjjjjjjjjjjjjDDJJJHjK......",
    "......KjHJJOOJDDjjjjjjjjjjjjjjjjjjjjjjjDDJJHHjKKK....",
    ".....KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK...",
    "....KBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBK..",
    "...KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK.",
    "...KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK.",
    "...KDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDK.",
    "....KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK..",
    ".....KDjHHHHHjDDDDDDDDDDDDDDDDDDDDDDDDDDDjHHHHHjDK...",
    ".....KjHJJJJHHjKKKKKKKKKKKKKKKKKKKKKKKKKjHJJJJHHjK...",
    ".....KjJJJJJJHjK.......................KjJJJJJJHjK...",
    ".....KjHJJJJHHjK.......................KjHJJJJHHjK...",
    ".....KjjHHHHHjjK.......................KjjHHHHHjjK...",
    "......KjjjjjjjK.........................KjjjjjjjK....",
    ".......KKKKKKK...........................KKKKKKK....."
  ] };

  const log = { x: -5, y: 30, rows: [
    ".....KKK...................",
    "..KKKJJJKKKKKKKKKKKKKKKK...",
    ".KTTTTTTTJJJJJJJJJJJJJJJK..",
    ".KTIIOOOTJJIIIIIIIIIIIIIJK.",
    "KTTIOIIIOTJTTTTTTTTTOOOOJHK",
    "KTTOIIHITOJHTTTTTTTTOOOOJHK",
    "KTTOTHHHTOJHOOOOOOOOOOOOJHK",
    "KHTOTTHTTOJHJJJJJJJJJJOOJHK",
    ".KTTOTTTOJHJJJJJJJJJJJOOJHK",
    ".KHHHOOOHHHOOOOOOOOOOOOJJHK",
    "..KHHHHHHHJJJJJJJJJJJJJJHK.",
    "...KKHHHHHHHHHHHHHHHHHHHK..",
    ".....KKKKKKKKKKKKKKKKKKK..."
  ] };

  const saw = { x: 14, y: 20, rows: [
    "...............K...........",
    ".........K....KBK..........",
    "........KBKK.KBCBK.........",
    "........KCBBKKCCBK..KK.....",
    "....KK.KBCAAAAASBBKKBBK....",
    "...KBBKKAAAAAAAAASBCCBK....",
    "...KBCBAACCWWCAAAASSCBK....",
    "....KCAACCWWWCCAAAASBKK....",
    "....KAACWWWWBBBCAAAASBBKK..",
    "...KKAAWWWWSSSSSBAAASSCCBK.",
    ".KKBBAAWWSAAGGGSBBAASSCCK..",
    "KBCCBAAASSAYYYGGSBAASSBBK..",
    ".KBCBAAASSHYYYGGHBDASSBK...",
    "..KKBAAASSHYYYGGHBDASSBKK..",
    "...KBAAADSHHGGGHHBDASSBCBK.",
    "..KBBSAAASSHHHHHBDASSSBCCBK",
    "..KBCBSAADDDHHHDDDSSSBBBBK.",
    ".KBCCBBSAADDDDDDDSSSBBBKK..",
    "..KKKKBSSSAADDDSSSSSBBK....",
    ".....KBBBSSSSSSSSSBBBCBK...",
    ".....KBBBBBSSSSSBBBBCCBK...",
    "....KBCCBBBBBBBBBBBKBBBK...",
    "....KBBBKKBBBBBBCCBKKKK....",
    ".....KKK.KBCCKKBCCK........",
    "..........KCBK.KKBK........",
    "..........KBK....K.........",
    "...........K..............."
  ] };

  const rail = { x: 0, y: 39, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KDBBBBBCCCBBBBBBBBBBBBBBBBBBBBBBBBBBBCCCBBBBBBBDK.",
    "KDAAAAAASSSAAAAAAAAAAAAAAAAAAAAAAAAAAASSSAAAAAAAADK",
    "KDBSSSSDSSSDSSSSSSSSSSSSSSSSSSSSSSSSSDSSSDSSSSSBBDK",
    "KDDBBBBBSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSBBBBBBBDDK",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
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
    const t = frame % 56;
    const cut = pulse(t, 4, 34, 40, 54);
    paint(shed);
    paint(log, Math.round(8 * cut));
    if (cut > .28) {
      const x = 30 + Math.round(30 * (cut - .28));
      stroke(30, 37, x, 37, 6, "H");
      stroke(30, 36, x, 36, 4, "T");
      stroke(30, 35, x, 35, 1, "I");
    }
    tilt(saw, 27, 33, t * Math.PI / 7);
    paint(rail);
    if (t > 9 && t < 39) for (let i = 0; i < 4; i++) {
      const k = (t + i * 3) % 12;
      const x = 20 - k, y = 32 - Math.round(Math.sin(k * Math.PI / 12) * (9 + i * 2));
      stroke(x, y, x + 1, y + i % 2, 2, "T");
      dot(x, y, "Y");
    }
    return canvas;
  };
})();
return lumberyard_16bit;
},
function(){
const balloonflower_16bit = (() => {
  // 星のキキョウ　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", f: "#49266a",
    g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff"
  };

  const bough = { x: 2, y: 14, rows: [
    "................................KKKK...........",
    "...............................KUUVVK..........",
    "...............................KUUVVK..........",
    "..............................KUUUVVK..........",
    "..............................KUUVVVK..........",
    ".............................KUUUVVVK..........",
    "........KKK..................KUUVVVK...........",
    ".......KVLVK.................KUUVVVK...........",
    ".......KVVLVK...............KUUUVVK............",
    ".......KVVLVK...............KUUVVVK............",
    "........KVVLVK.............KUUUVVVK............",
    "........KVVLVK.............KUUVVVK.............",
    ".........KVVLVK...........KUUUVVVK.............",
    ".........KVVVLVK..........KUUVVVK..............",
    "..........KVVLVK..........KUUVVVK..........KKK.",
    "...........KVVLVK........KUUUVVK.......KKKKVVVK",
    "...........KVVLVK........KUUVVVK...KKKKVVVNNVK.",
    "............KVVLVK......KUUUVVVKKKKVVVVNNUUVK..",
    "............KVVVLVK.....KUUVVVKKVVVNNNUUUUNVK..",
    ".............KVVLVK.....KUUVVVKVVNNUULUUNNVK...",
    "..............KVVLVK...KUUUVVKVVNUULLUUNNVK....",
    "..............KVVLVK...KUUVVVKVNUULUUUNNVK.....",
    ".KKKKKKKKKKK...KVVLVK.KUUUVVVVNULLUUNNNNVK.....",
    "KVVVVVVVVVVVKK.KVVLVK.KUUVVVVNULUUUNNNNVK......",
    ".KVUUUUUVVVVVVKKKVVLVKKUUVVVVLLUUNNNNNVK.......",
    "..KVUUUUUUUUUVVVKVVVLVUUUVVVLUUNNNNNVVK........",
    "...KVUULLUUUUUVVVVVVLVUUVVVUUUNNNVVVKK.........",
    "....KVUUULLUUUUVVVVVVLVUVVUUNNVVVVKK...........",
    ".....KVVUUULLUUUVVVVVLVVVUNVVVVVKK.............",
    "......KVVUUUULLUUVVVVVLVVVVVVVKKVVKKKK.........",
    ".......KVVUUUUULLUVVVVVVVKKKKKVVVVVVVVKKK......",
    "........KVVVVUUUUUUVVVVVVKKKVVVNNNNNNNNVVK.....",
    ".........KVVVVVVVUUUVVVVKKVVNNNNNNNNNNVVK......",
    "..........KKKKKKVVVVVVVVVNNNNNNNNNNNVVKK.......",
    "................KKUUUVVNNNNNNNNNNNVVVK.........",
    ".................KUUVVVVVVVNNNNNVVVKK..........",
    ".................KUUVVVVVVVVVVVVVKK............",
    ".................KVVVVKKKKKKKKKKK..............",
    ".................KVVVVK........................",
    "..................KKKK........................."
  ] };

  const violet = { x: -3, y: 5, rows: [
    "...............K...................",
    "..............KfK..................",
    "..............KffK.................",
    ".............KfgffK................",
    ".............KfhgfK................",
    "............KfghhgfK...............",
    "............KfghhgffK..............",
    "...........KffgiihgffK.............",
    "...........KfggiihggfK.............",
    "..........KffghiihhggfKKKKKK.......",
    ".......KKKffgghiihhggfffffffKKKKKK.",
    "...KKKKffffggghiiihhggggggffffffffK",
    ".KKfffffgggghhhhggghhhhhhhhhhhhgfK.",
    "KffffgghhhhhhiiiiiiighhiihhhhhgffK.",
    ".KfghhhhiiihhiWWYYYiggiiihhhhgffK..",
    "..KfgghhiiiiiiWFFFYYigiihhhggffK...",
    "...KffggghiiiiOFFFYYOgfhhhggffK....",
    "....KKffggggiiOFFFYYOgfhhggfffK....",
    "......KfffggfiOOYYYOOgfgggfffK.....",
    ".......KffgghiiOOOOOgfhgggffK......",
    ".......KffgghfffOOOfffghggffK......",
    ".......KffgghhfffffffgggggffK......",
    ".......KffghhgggfffhhhggggffK......",
    ".......KffghgggggggghhhggggfK......",
    ".......KfgghgggggffgghhhhggfK......",
    ".......KfghhhggffffffgghhhgfK......",
    ".......KfghgggfffKKffffgghgfK......",
    ".......KfgggfffKK..KKffffggfK......",
    ".......KfgfffKK......KKKffffK......",
    ".......KfffKK...........KKffK......",
    ".......KfKK...............KK.......",
    "........K.........................."
  ] };

  const bud = { x: 26, y: 1, rows: [
    "..........K...........",
    "........KKaK..........",
    ".......KaabaKK........",
    ".....KKaabbbaaK.......",
    "....KaaabdbbbbaK......",
    "...KaaabddbbcbbaKK....",
    "..KaabcdddbbdccbaaK...",
    "..KabnnnddbbdcccbbaK..",
    ".KabcnnndbbbccccbbbaK.",
    "KabbbddddbbdccbbcbbaK.",
    "KabcdbbbdbbbbbcccbbaK.",
    "KabcddddbbbccccccbbaK.",
    "KabcdddddbbbcccccbbbaK",
    "KabbddddbcbbbccccbbbaK",
    "KabbddccbccbbbbccbbbaK",
    "KabbccccbcccbbbbcbbbaK",
    "KabbcccbccccccbbbbbbaK",
    "KaabbccbcccccccbbbbaK.",
    ".KaabbbcccccccbbbbaK..",
    "..KaabbbccccbbbbbaK...",
    "...KabbbbbcbbbbaaK....",
    "....KabbbbbbbbaaK.....",
    ".....KabbbbaaaaK......",
    "......KaaaaKKKK.......",
    ".......KKKK..........."
  ] };

  const lobe0 = { x: -7, y: -16, rows: [
    ".......a......",
    "......aaa.....",
    ".....aaaaa....",
    "....aaacaaa...",
    "...aabccbaaa..",
    "..aabccccbaa..",
    "..aacnndcbbaa.",
    ".aabcnndccbbaa",
    ".aabcnndccbbaa",
    "aabcccddcccbaa",
    "aabcccdddccbaa",
    ".aabcccddcbbaa",
    "..aabccddcbbaa",
    "...aaccddbbaa.",
    "....aacddbaa..",
    ".....aacaaa...",
    "......aaa.....",
    ".......a......"
  ] };

  const lobe1 = { x: -1, y: -9, rows: [
    ".....a..a........",
    ".....aaaaaa......",
    "....abbabaaaa....",
    "...aaccbbccbbaaa.",
    "...aabcccnnccaaaa",
    "..aabcccnnncccaa.",
    "..acccddndddcbaa.",
    ".aacccdddccccaaa.",
    ".aadddddcccbbaa..",
    "aacdddccccbbbaa..",
    ".aabbbcbccbba....",
    "...aabbbbbaaa....",
    "...aaabaaaaa.....",
    ".....aaaaa......."
  ] };

  const lobe2 = { x: -2, y: -1, rows: [
    "...a..........",
    "..aaaaaaa.a...",
    ".aacccabaaaa..",
    ".adddcccbcbaa.",
    "aabddcccccbaa.",
    "abbcdddcccbaa.",
    "aabcddddncbba.",
    "abbbccdnnncaaa",
    "aabccccdnnnba.",
    "aaabbcccdccaa.",
    ".aabbbbccccaa.",
    "..aabbbbbcaaa.",
    "..aaaaaaaaaa..",
    "......aaaaaa..",
    "..........aaa."
  ] };

  const lobe3 = { x: -10, y: -1, rows: [
    "....a.aa.a...",
    "..aaaaabaaa..",
    "..aabbbbdcaa.",
    ".aabbbcdddca.",
    "aaabccdddcaa.",
    "aabcccddccca.",
    "abbbccddccba.",
    ".abcccddccbaa",
    "aabbcdncccca.",
    "aabcdnnnccbaa",
    "aabccnncbbbaa",
    "aaacccccbaa.a",
    ".aaabbbaaaa..",
    ".aaaaaaaa....",
    "aaa.........."
  ] };

  const lobe4 = { x: -15, y: -9, rows: [
    "........a........",
    ".......aaaaa.....",
    "....aaaabaaaaa...",
    ".aaaaabbbbbbaaa..",
    "aaaabbbcbccbbaa..",
    ".aaccccccccbbba..",
    ".aaccdddccdccbaa.",
    ".aabcnnnddddddba.",
    "..aacnnnddcdddaa.",
    "..aacccncccccccaa",
    "...aabbccccccaaa.",
    "....aaaccbbaa....",
    ".....aabbaaa.....",
    "......aaa.a......",
    ".......a........."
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
    const t = frame % 68;
    const f = pulse(t, 7, 29, 44, 63);
    paint(bough);
    paint(violet);
    if (f < .9) stretch(bud, 36, 13, 1 - .54 * f, 1 - .5 * f);
    const petals = [lobe0, lobe1, lobe2, lobe3, lobe4];
    if (f > 0) for (let j = 0; j < 5; j++) {
      const size = Math.min(1, .18 + Math.max(0, 1.2 * f - j * .09));
      stretch(petals[j], 0, 0, size, size, 36, 13);
    }
    if (f > .42) {
      disk(36, 13, 5, "b");
      disk(36, 13, 3, "n");
      disk(36, 13, 2, "G");
      shine(35, 12, 1, "F");
    }
    return canvas;
  };
})();
return balloonflower_16bit;
},
function(){
const bunsen_16bit = (() => {
  // 実験のガスバーナー　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce",
    X: "#3bd7bf", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", o: "#ff6b22"
  };

  const burner = { x: -1, y: 15, rows: [
    "...............KKKKK.......................................",
    ".............KKAAAAAKK.....................................",
    "............KAAADDDAAAK....................................",
    "...........KAADDDDDDDAAK...................................",
    "..........KAADDDDDDDDDAAK..................................",
    "..........KBAADDDDDDDAABK..................................",
    "...........KBAAADDDAAABK...................................",
    "...........KBBBAAAAABBBK...................................",
    "...........KBAWBBBBBSSBK...................................",
    "...........KBAWWWAAASSBK...................................",
    "...........KBAWWWAAASSBK...................................",
    "...........KBAWWWAAASSBK...................................",
    "...........KBAWWWAAASSBK...................................",
    "...........KBAWWWAAASSBK...................................",
    "...........KBAWWWAAASSBK...................................",
    "...........KBAWWWKKASSBK...................................",
    "...........KBAWWKKKKSSBK...................................",
    "...........KBAWWKKKKSSBK...................................",
    "...........KBAWWKKKKSSBK...................................",
    "...........KBAWWKKKKSSBK...................................",
    "..........KBBSWWWKKASSBBK..................................",
    ".........KDSBBWWWSSSSBJJJKK................................",
    ".........KDSSBBBBBBOOOOOOOJK..KKK..........................",
    ".........KDSSCCCCSSOGGGGGOJJKKOOOK.........................",
    ".........KDSSCCCCSOOGGGGGOOJKOYYYOKKKKKKKKKK...............",
    "........KKDSSCCCCSOOGGGGGOOJHGGGGOHMMMMMMMMMK..............",
    ".....KKKBBDSSCCCCSOOOOOOOOOJHGGGGOHRPRRRRMMMMK.............",
    "...KKDBBBBDSSCCCCSHOOOOOOOJJHDGGGOHRRPRRRRMMMMK............",
    "..KDBBBBAADSSCCCCSSOOOOOOOJHBBBDGOHRRRPRRRRMMMMK...........",
    ".KDDBBAAAADSSCCCCSSHHHJJJHHHBBBDDOHRRRRPRRRRMMMMK..........",
    "KDDBAAAAADDBSCCCCSSSHHHHHHHDBBBBDDHMMMRRPRRRRMMMMK.........",
    "KDDDAAABDDDDBBBBBBBBBBHHHDDBBBBDDDMMMMMRRPPRRRMMMMK........",
    "KDDDBBBBBDDDDDDDDDDDDDDDDDBBBBBDDDKKKKMMRRRPRRRMMMMKKKKKKK.",
    "KKDDDDBBBBBBBBDDDDDDDBBBBBBBBDDDDKK...KMMRRRPRRRMMMMMMMMMMK",
    "KKKDDDDDBBBBBBBBBBBBBBBBBBBDDDDDKKK....KMMRRRPRRRRRRRRRMMMK",
    ".KKKKDDDDDDDDBBBBBBBBBDDDDDDDDKKKK......KMMRRRPRRRRRRRRMMMK",
    "..KKKKKKDDDDDDDDDDDDDDDDDDDKKKKKK........KMMRRRRRRRRRRRMMMK",
    "...KKKKKKKKKKDDDDDDDDDKKKKKKKKKK..........KMMRRRRRRRRRRMMMK",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKK.............KMMMMMMMMMMMMMMK",
    "........KKKKKKKKKKKKKKKKKKK.................KMMMMMMMMMMMMMK",
    ".............KKKKKKKKK.......................KKKKKKKKKKKKK."
  ] };

  const tap = { x: 18, y: 37, rows: [
    "...RRR...",
    "..PPFFR..",
    ".PPPFFRR.",
    "MRPPFFRRM",
    "MRRRFFRRM",
    "MMRRFFRMM",
    ".MMRRRMM.",
    "..MMMMM..",
    "...MMM..."
  ] };

  const warm = { x: 11, y: 5, rows: [
    "....H......",
    "....HH.....",
    "....HoH....",
    "....HooH...",
    "....HooH...",
    "...HHoooH..",
    "H..HHYoooH.",
    "HHHHoYYooH.",
    "HoHHoYYooo.",
    "HooooYYYooH",
    "HoooYYYYooH",
    "HHooYYYYYoH",
    ".HHoYYYYoH.",
    "...HHYYHHH.",
    ".....HHHH.."
  ] };

  const hot = { x: 9, y: -5, rows: [
    ".......a......",
    ".......b......",
    "......aba.....",
    "......bcb.....",
    ".....abcba....",
    ".....bcccb....",
    "....abcccba...",
    "....bbcdcba...",
    "...abccdcbba..",
    "...bbcdddcba..",
    "..abccdddcba..",
    "..abccdddcba..",
    "..abcddddcbba.",
    ".abbcddWddcba.",
    ".abcdddWddcba.",
    ".abcddWWWdcba.",
    ".abcddWWWdcba.",
    "abbdddWWWddcba",
    "abcdddWXWWdcba",
    "abcddWWXWWdcba",
    ".abcdWWXWWdcba",
    ".aabdWXXXWcba.",
    "..abWWXXXWWba.",
    "..aaWWXXXWWa..",
    "...aaaaaaaaa.."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const flow = pulse(t, 10, 21, 46, 56);
    const drift = Math.sin(t * Math.PI / 4);
    paint(burner);
    tilt(tap, 22, 41, flow * Math.PI * .8);
    if (flow < .43) bend(warm, (j, y) => (18 - y) * .12 * drift);
    else {
      const h = Math.round((1 - flow) * 12);
      const rows = Array.from({ length: hot.rows.length - h }, (_, i) => hot.rows[Math.round(i * (hot.rows.length - 1) / (hot.rows.length - 1 - h))]);
      bend({ ...hot, rows }, (j, y) => (18 - y - h) * .06 * Math.sin(j * .3 + t * Math.PI / 4), h);
    }
    return canvas;
  };
})();
return bunsen_16bit;
},
function(){
const cursebreak_16bit = (() => {
  // 呪いを解く　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", G: "#ffbf2f", Y: "#fff28a", f: "#49266a",
    g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff"
  };

  const swirl = { x: -1, y: 0, rows: [
    "...................KKKKKKKKKKKKKK.....................",
    ".................KKffffffffffffffKK...................",
    "...............KKffffffgggggggfffffKK.................",
    ".............KKfffffggggggggggggggggfKK...............",
    "...........KKffffggggggghhhhhhhhhgggggfKK.............",
    "..........KffffggggghhhhhhhhhhhggggggggffKK...........",
    ".........KffffgggiihhhhhhhhhhggggggggggggffKK.........",
    "........KfffgggiiiihhhhhhhggggggggggggggggfffK........",
    ".......KfffgggiiiihhhhhgggggggggggggggggggggffK.......",
    "......KfffggiiiihhhhhggggggfffffgggggggggggggfK.......",
    ".....KffgggiiiihhhgggggggfffKKKKffffffggggggggfK......",
    "....KffggggiihhhgggggggffKKK....KKKKKKffggggggfK......",
    "...KffgggghhhgggggggfffKK.............KKKfgggggfK.....",
    "...KffggghhgggggggffKKK..................KKfgggfK.....",
    "...KffgfggggggggffKK......................KfKfggfK....",
    "...KffffggggggffKK.......................KfffKKffK....",
    "...KffffggggfffK.........................KffgfKKKfK...",
    "...KffgfggfffKK.........................KffgggffKK....",
    "...KfggffffKK..........................KfffggggffK....",
    "..KfgggffKK............................KffggggggffK...",
    ".KfggggfK.............................KffggggggggffK..",
    "KfgggggfK............................KfffgggggggggfK..",
    "KfgggggfK............................KffggggghggggfK..",
    "KfgggggfK...........................KffgggggghhgggffK.",
    "KfgggggffK.........................KffggggggghhggggfK.",
    "KfggggggffK........................KffggggggghhhgggfK.",
    "KfgggggggffK......................KffgggggggghhhgggfK.",
    "KffgggggggffK......................KfgggggggghhhhggffK",
    ".KfggggggggfK......................KffggggggghhhhgggfK",
    ".KfgggggggggfK......................KfgggggghhhiihggfK",
    ".KfggggggggggfKK....................KffggggghhhiihggfK",
    ".KfgggghggggggffKKK..................KfggggghhhiihggK.",
    ".KfgggghhggggggffffKKK...............KfggggghhiiiggfK.",
    ".KfggggghhgggggggfffffKKK.............KfgggghhiihggfK.",
    ".KffgggghhhhggggggggfffffKK...........KfgggghhiihgfK..",
    "..KfgggghhhhhgggggggggggfffK..........KfgggghhiiggfK..",
    "..KffggghhhhhhggggggggggggfK.........KfggggghhhhgfK...",
    "...KffggghhhhhhgggggggggggffK........KfgggghhhhggfK...",
    "....KfggghhhhhhhhggggggggggfK........KfgggghhhhgffK...",
    ".....KfgghhiihhhhhhggggggggfK.......KffggghhhhggfK....",
    ".....KffgghiiiihhhhhhggggggffK......KfgggghhhggffK....",
    "......KfggggiiiiihhhhhhgggggfK.....KffggghhgggffK.....",
    ".......KfgggggiiiiihhhhhhgggffK....KfgggghggfffK......",
    ".......KffggggggiiihhgggggggffK...KfggggggffffK.......",
    "........KfffgggggggggggggggggfK..KffggggfffffK........",
    ".........KKfffgggggggggggggggffKKffgggfffffKK.........",
    "...........KKffggggggggggggffffKffggffffffK...........",
    ".............KKffgggggggfffffKKffgfffffffK............",
    "...............KKffggfffffKKKKffffffffKKK.............",
    ".................KKfffKKKK..KfffKKKKKK................",
    "...................KKK.......KKK......................"
  ] };

  const skull = { x: 8, y: 5, rows: [
    "...............fffff...............",
    "...........ffffDDDDDffff...........",
    ".........ffDDDDBBBBBDDDDff.........",
    "........fDDBBBBBBBBBBBBBDDf........",
    "......ffDBBBBBBBBBBBBBBBBBDff......",
    ".....fDDBBBSSSBBBBBBBBBBBBBDDf.....",
    "....fDDBBBSSSSBBDDDDDBBBBBBBDDf....",
    "....fDBBBSSSSSDDDDDDDDDDDBBBBDf....",
    "...fDBBBSSSSSDDDDDDDDDDDDDDBBBDf...",
    "..fDDBBSSSSSDDDDDDDDDDDDDDDDBBDDf..",
    "..fDDBSSSSSDDDDDDDDDDDDDDDDDDBDDf..",
    ".fKDBBSSSSDDDDDDDDDDDDDDDDDDDDBDKf.",
    ".fDDBBSSSKKKDDDDDDDDDDDKKKDDDDDDDf.",
    ".fDDBBKKKKKKKKKDDDDDKKKKKKKKKDDDDf.",
    "fKDDDKKKKKKKKKKKDDDKKKKKKKKKKKDDDKf",
    "fKDDDKgggKKKKKKKDDDKKKKKKKgggKDDDKf",
    "fKDDKKgggggKKKKKKDKKKKKKgggggKKDDKf",
    "fKKDKKggggiiiKKKKDKKKKiiiggggKKDKKf",
    "fKKDKKKgggiiiggKKDKKggiiigggKKKDKKf",
    ".fKDDKKKKggggggKDDDKggggggKKKKDDKf.",
    ".fKKDKKKKKKggggKDKDKggggKKKKKKDKKf.",
    ".fKKKDKKKKKKKKKDKKKDKKKKKKKKKDKKKf.",
    "..fKKDDDDKKKDDDDKKKDDDDKKKDDDDKKf..",
    "..fKKKDDDDDDDDDKKKKKDDDDDDDDDKKKf..",
    "...fKKKKDDDDDDDKKKKKDDDDDDDKKKKf...",
    "....fKKKKDDDDDKKKKKKKDDDDDKKKKf....",
    ".....fKKKKKDDDDDDDDDDDDDKKKKKf.....",
    "......fKKSSSSKKSSSSDKSSSSKKKf......",
    ".......fKSSSSKKSSSSKKSSSSKKf.......",
    ".......fKSSSSKKSSSSKKSSSSKKf.......",
    ".......fKSSSSKKSSSSKKSSSSKKf.......",
    "........fSSSSKKSSSSKKSSSSKf........",
    ".........fKKKKKKKKKKKKKKKf.........",
    "..........fKKKKKKKKKKKKKf..........",
    "...........fffffffffffff..........."
  ] };

  const left = { x: 14, y: 28, rows: [
    "...........K...",
    ".........KKfK..",
    "........KfffK..",
    ".......KffhfK..",
    ".....KKfhhhffK.",
    "....KffhiifffK.",
    "..KKfhhiiifffK.",
    ".KfhhiiiihffK..",
    "KfhhiiiihgffK..",
    "KffgiihhhffK...",
    ".KfggggggfK....",
    ".KffggggggfKK..",
    "..KfggggggggfK.",
    "..KffggggggggfK",
    "...KfggggggggfK",
    "...KffggggggffK",
    "....KffgggggfK.",
    ".....KffggggfK.",
    "......KffggffK.",
    ".......KKfgffK.",
    ".........KffK..",
    "..........KfK..",
    "...........K..."
  ] };

  const right = { x: 22, y: 28, rows: [
    "...K...........",
    "..KfKK.........",
    "..KfffK........",
    "..KfhffK.......",
    "...KhihfKK.....",
    "...KfiiiffK....",
    "...KfiiiihfKK..",
    "..KffhiiiiihfK.",
    "..KfhhiiiiiihfK",
    ".KffhhiiihhhhfK",
    "KffhhhhhhhhhfK.",
    ".KffhhhhhhhhfK.",
    "..KffhhhhhhffK.",
    "...KKfhhhhhfK..",
    "....KfhhhhffK..",
    "....KhhhhhfK...",
    "...KfhhhhffK...",
    "...KfhhhffK....",
    "...KhhffKK.....",
    "...KhffK.......",
    "..KfffK........",
    "..KfKK.........",
    "...K..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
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
    const breakApart = pulse(t, 8, 23, 53, 69);
    const fade = pulse(t, 29, 40, 53, 64);
    const y = Math.round(6 * breakApart);
    tilt(swirl, 25, 25, t * Math.PI / 36);
    stretch(skull, 25, 22, 1 - fade, 1 - fade);
    tilt(left, 22, 39, -.65 * breakApart, -2 * y, -y);
    tilt(right, 28, 39, .65 * breakApart, 2 * y, -y);
    if (t >= 15 && t < 44) for (let i = 0; i <= Math.min(75, (t - 15) * 3); i++) {
      const a = i * Math.PI / 37.5;
      const x = 25 + Math.round(20 * Math.sin(a));
      const v = 24 - Math.round(20 * Math.cos(a));
      disk(x, v, 1, "W");
      if (i === (t - 15) * 3) shine(x, v, 4);
    }
    if (fade) for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 + .063 * t;
      const r = (10 + 8 * (i % 2)) * fade;
      const x = 25 + Math.round(Math.cos(a) * r), v = 24 + Math.round(Math.sin(a) * r);
      disk(x, v, i % 2 + 1, "G");
      shine(x, v, 1, "Y");
    }
    return canvas;
  };
})();
return cursebreak_16bit;
},
function(){
const offlineread_16bit = (() => {
  // オフラインで読む　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", I: "#ffdf9e",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff"
  };

  const right = { x: 21, y: 11, rows: [
    "........KKKKKKKKKKKKKKKK....",
    ".......KBBBBBBBBBBBBBBBBK...",
    "......KBBIIaaaaaaaaaIIIBK...",
    "....KKBIIFFacddccccaFFIBK...",
    "...KBBIIFFFacddccccaFFIBK...",
    "..KBIIFFFFFacddccccaFFIBHK..",
    ".KBIIFFFFFFacddccccaFFIBHHK.",
    "KjBIFFTFFFFacddccccaFFIBJHjK",
    "KjBIFFTFFFFacddccccaFFIBJHjK",
    "KjBIFFTFFFFacddccccaFFIBJHjK",
    "KjBIFFTFFFFacddccccaFFIBJHjK",
    "KjBIFFTFFFFacddccccaFFIBJHjK",
    "KjBIFFTFFFFacddccccaFFIBJHjK",
    "KjBIFFTFFFFacddccccaFFIBJHjK",
    "KjBIFFTFFFFacddccccaFFIBJHjK",
    "KjBIFFTFFFFacddccccaFFIBJHjK",
    "KjBIFFTFFFFacddccccaFFIBJHjK",
    "KjBIFFTFFFFacddccccaFFIBJHjK",
    "KjBIFFTFFFFacccccccaFFIIBHjK",
    "KjBIFFTFFFFacccccccaFFIIBHjK",
    "KjBIFFTFFFFacccacccaFFIIBHjK",
    "KjBIFFTFFFFaccaIaccaFFIIBHjK",
    "KjBIFFTFFFFacaIIIacaFFIIBHjK",
    "KjBIFFTFFFFaaIIIIIaaFFIIBHjK",
    "KjBIFFTFFFFaIIIIIIIaFFIIBHjK",
    "KjBIFFTFFFFIIIIIIIIFFFIIBHjK",
    "KjBIFFTFFFFFFFFFFFFFFFIIBHjK",
    "KjBIFFTFFFFFFFFFFFFFFFIIBHjK",
    "KjBIFFTFFFFFFFFFFFFFFFIIBHjK",
    "KjBIFFTFFFFFFFFFFFFFFFIIBHjK",
    "KjBIFFTFFFFFFFFFFFFFFFIIBHjK",
    "KjBIFFFFFIIIIIIIIIIIIIIIBHjK",
    "KjBIFFFIIIIIIIIIIIIIIIIIBHjK",
    "KjBIFIIIIIIIIIIIIIIIIIIIBHjK",
    "KjBIIIIIIBBBBBBBBBBBBBBBBHjK",
    ".KBIIIIBJJJJJJJJJJJJJJJHHjK.",
    ".KBIIBHHHHHHHHHHHHHHHHHHjK..",
    ".KBBjjjjjjjjjjjjjjjjjjjjK...",
    "..KKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const left = { x: -1, y: 11, rows: [
    "...KKKKKKKKKKKKKKKK........",
    "..KBBBBBBBBBBBBBBBBKK......",
    "..KBIFFFFFFFFFFFFFBBBKK....",
    "..KBIFWWWWWWWWWWFFFFBBBKK..",
    "..KBIFWWWWWWWWWWFFFFFIBBBK.",
    ".KHBIFWWWWWWWWWWFFFFFFFIBBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIFFFFFFFFFFFFFFFFTFFIBK",
    "KjJBIIIIIIIIIIIIIIFFFFFFIBK",
    "KjJBIIIIIIIIIIIIIIIIFFFFIBK",
    "KjJBIIIIIIIIIIIIIIIIIIFFIBK",
    "KjJBBBBBBBBBBBBBBBBIIIIIIBK",
    "KjHJJJJJJJJJJJJJJJJJBIIIIBK",
    ".KjHHHHHHHHHHHHHHHHHHHBIIBK",
    "..KjjjjjjjjjjjjjjjjjjjjKBBK",
    "...KKKKKKKKKKKKKKKKKKKK.KK."
  ] };

  const cover = { x: 22, y: 12, rows: [
    "...KKKKKKKKKKKKKKKKKKKK...",
    "..KJJJJJaaaaaaaaJJJJJJJK..",
    ".KJIIIIIacddcccaIIIIIIIJK.",
    "KHOOOOTTacddcccaTTTTTTOJHK",
    "KHOOOTFFacddcccaFFFFFFTJHK",
    "KHOOJIIIacddcccaIIIIIITJHK",
    "KHOOJIIIacddcccaIIIIIITJHK",
    "KHOOJIIFacddcccaFFFFFITJHK",
    "KHOOJIIFacddcccaFFFFFITJHK",
    "KHOOJIIFacddcccaFFFFFITJHK",
    "KHOOJIIFacddcccaFFFFFITJHK",
    "KHOOJIIFacddcccaFFFFFITJHK",
    "KHOOJIIFacddcccaFFFFFITJHK",
    "KHOOJIIFacddcccaFFFFFITJHK",
    "KHOOJIIFacddcccaFFFFFITJHK",
    "KHOOJIIFacddcccaFFFFFITJHK",
    "KHOOJIIFaccccccaFFFFFITJHK",
    "KHOOJIIFaccccccaFFFFFITJHK",
    "KHOOJIIFacccaccaFFFFFITJHK",
    "KHOOJIIFacaaFacaFFFFFITJHK",
    "KHOOJIIFaaaFFFaaFFFFFITJHK",
    "KHOOJIIFaFFFFFFaFFFFFITJHK",
    "KHOOJIIFFFFFFFFFFFFFFITJHK",
    "KHOOJIIFFFFFFFFFFFFFFITJHK",
    "KHOOJIIFFFFFFFFFFFFFFITJHK",
    "KHOOJIIFFFFFFFFFFFFFFITJHK",
    "KHOOJIIFFFFFFFFFFFFFFITJHK",
    "KHOOJIIFFFFFFFFFFFFFFITJHK",
    "KHOOJIIFFFFFFFFFFFFFFITJHK",
    "KHOOJIIIIIIIIIIIIIIIIITJHK",
    "KHOOJTIIIIIIIIIIIIIIITTJHK",
    "KHOOOJTTTTTTTTTTTTTTTTJJHK",
    "KHOOOOJJJJJJJJJJJJJJJJOJHK",
    "KHJOOOOOOOOOOOOOOOOOOOJJHK",
    ".KHJJJJJJJJJJJJJJJJJJJJHK.",
    "..KHHHHHHHHHHHHHHHHHHHHK..",
    "...KKKKKKKKKKKKKKKKKKKK..."
  ] };

  const signal = { x: 27, y: 0, rows: [
    "..KKKK...................",
    ".KPRRMK...KKKKK..........",
    ".KRPRRMKKKaaaaaKKK.......",
    ".KRRPRRMaacccccaaaKK.....",
    ".KMRRPRRMcccccccccaaKK...",
    "..KMRRPRRMaaaaacccccaaK..",
    ".KaaMRRPRRMKKKKaaacccaaK.",
    "KaaccMRRPRRMKKKKKKacccaaK",
    "KacccaMRRPRRMaaKK.KacccK.",
    ".KKcaKKMRRPRRMdaaK.KacK..",
    "...KK.KaMRRPRRMddaK.KK...",
    ".....KaddMRRPRRMddaK.....",
    "......KddaMRRPRRMdK......",
    ".......KKKKMRRPRRMK......",
    "..........KbMRRPRRMK.....",
    "..........KddMRRPRRMK....",
    ".........KadddMRRPRRMK...",
    "..........KdddKMRRPRRMK..",
    "...........KaK.KMRRPRRMK.",
    "............K...KMRRPRRMK",
    ".................KMRRRRMK",
    "..................KMRRRMK",
    "...................KMMMMK",
    "....................KKKK."
  ] };

  const done = { x: -12, y: -12, rows: [
    "..........KKKKK..........",
    ".......KKKNNNNNKKK.......",
    "......KNUUUUUUUNNNK......",
    "....KKULLLLLUUUUUNNK.....",
    "...KULLLLLLLLLUUUUUNK....",
    "...KLLLLLLLLLLLUUUWWWK...",
    "..KULLLLLLLLLLLUUWWWWVK..",
    ".KUULLLLLLLLLLLUWWWWWVVK.",
    ".KUULLLLLLLLLLLWWWWWVVNK.",
    ".KUULLLLLLLLLLWWWWWVVVNK.",
    "KVUUUWWWLLLLLLWWWWVVVNNVK",
    "KVUUUWWWWLLLUWWWWVVVUNNVK",
    "KVUUUWWWWWUUWWWWWVVUUNNVK",
    "KVUUUVWWWWVWWWWWVVUUUNNVK",
    "KVNUUVVWWWWWWWWVVVUUNNNVK",
    ".KVNUUVWWWWWWWVVVUUNNNVK.",
    ".KVNUUUVWWWWWVVVUUUNNNVK.",
    ".KVVNNUVVWWWVVVUUNNNNVVK.",
    "..KVVNNNVVVVVVUNNNNNVVK..",
    "...KVVNNNVVVVNNNNNNVVK...",
    "....KVVNNNNNNNNNNNVVK....",
    ".....KVVVVNNNNNVVVVK.....",
    "......KVVVVVVVVVVVK......",
    ".......KKKVVVVVKKK.......",
    "..........KKKKK.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 7, 1, 1);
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
    const t = frame % 68;
    const shut = pulse(t, 6, 23, 46, 62);
    const dx = -Math.round(11 * shut);
    paint(right, dx);
    if (shut <= .5) stretch(left, 23, 20, 1 - 2 * shut, 1, dx);
    else stretch(cover, 23, 20, 2 * shut - 1, 1, dx);
    paint(signal);
    const k = pulse(t, 23, 30, 43, 50) + .14 * pulse(t, 27, 30, 31, 35);
    stretch(done, 0, 0, k, k, 37, 41);
    return canvas;
  };
})();
return offlineread_16bit;
}
]);
