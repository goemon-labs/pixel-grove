window.pixelBatch("451-16bit",[
function(){
const firefighter_16bit = (() => {
  // 放水する消防士　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff", s: "#f39964", t: "#ffdab3"
  };

  const fighter = { x: -2, y: 3, rows: [
    "..............KKKKKKKKK..............",
    "...........KKKKKKKKKKKKKKK...........",
    ".........KKKKKKJJJJJJJKKKKKK.........",
    "........KKKKJJOOOOOOOJJJJKKKK........",
    ".......KKKJOOOOOOOOOOOOOJJJKKK.......",
    "......KKKJOOOOOOOOOOOOOOOJJJKKK......",
    ".....KKKJOOOOOOOOOOstttttOJJJKKK.....",
    "....KKKJOOOOOOOsstttttttttttJJKKK....",
    "....KKHOOOOOOOstttttttttttttttHKKK...",
    "...KKKOOOOOOssttDDDDDDDDDDtttttKKKK..",
    "...KKDDDDDDDDDDDDDDDDDDDDtttttttHKK..",
    "...KKDDDDDDDDDDDDDHHHDDDttttttHHtKKK.",
    "..KKKDDDDDDDDDDDDDDDDHHHttttHHttttKK.",
    "..KKHDDDDDDDDDDDDDDDDtttttttttKKttKKK",
    "..KKHDDDDDDDDDDDDDDDKKKttttttKWWKttKK",
    "..KKHDDDDDtttDtDDDtKKWWKtttttKWWKttKK",
    "..KKHDDDDtttttttDttKKWWKtttttKKKKttKK",
    "..KKHDDDHtttttHttttKKKKKtttttKKKKttKK",
    "..KKKDDDHtttttHttttKKKKKtttttKHHKttKK",
    "...KKDDDHHtttHHttttKHHHKttttttKKttsKK",
    "..KKKHHJJHHHHHttttttKKKtttttttttttKKK",
    ".KKKDBHJJsHHHttPPPPttttttttttttttsKK.",
    "KKKDBBHHJJsssttPPPPtttttttttttttsKKK.",
    "KKKBBBBHHJssssttttttttttHHHHtttssKK..",
    "KKKBBBBBHHJsssstttttttttttttttssKKK..",
    "KKKBBBBBBHHHssssstttttttttttsssKKK...",
    "KKKBBBBBBDKHHHsssssstttttssssabbKKK..",
    "KKKBBBBBBDKccHHsssssssssssssaacbaKK..",
    "KKKBBBBBBDKcccccHHHsssssaaaaaacbaKK..",
    "KKKBBBBBBDKcccccaDDDDaaaaaaaaacbaKK..",
    "KKKBBBBBBDKcaaaaaDDDDaaaaaaaaaabaKK..",
    "KKKBBBBBBDKaaaaaaDDDDaaaaaaaaaabaKK..",
    "KKKDBBBBDDKaaaaaaDDDDaaaaaaaaaabaKK..",
    "KKKKDBBDDKaaaaaaaDDDDaaaaaaaaaabaKK..",
    ".KKKKDDDKaaaaaaaaDDDDaaaaaaaaaabaKK..",
    "..KKKKKKaaaaaaaaaDDDDaaaaaaaaaabaKK..",
    "...KKabaaaaaaaaaaDDDDaaaaaaaaaabaKK..",
    "...KKKYYYYYYYYYYYDDDDYYYYYYGGGGaDKKK.",
    "....KKGGGGGGGGGGGDDDDGGGGGGGGGGaDDKKK",
    "....KKGGGGGGGGGGGDDDDGGGGGGGGGGaBDKKK",
    "....KKKBaaaaaaaaaDDDDaaaaaaaaaaaBDKKK",
    "....KKKBBBaaaaaaaaaaaaaaaaaaBBBBBDKKK",
    "....KKKBBBBBBBBBDKKKKKBBBBBBBBBBBDKKK",
    "....KKKBBBBBBBBBDKKKKKBBBBBBBBBBBDKKK",
    "....KKKBBBBBBBBBDKKKKKBBBBBBBBBBBDKKK",
    "....KKKBBBBBBBBBDKKKKKBBBBBBBBBBBDKKK",
    "....KKKDBBBBBBBDDKKKKKDBBBBBBBBBDDKKK",
    "....KKKKDDDDDDDDKKKKKKKDDDDDDDDDDKKKK",
    ".....KKKKKKKKKKKKKK.KKKKKKKKKKKKKKKK.",
    "......KKKKKKKKKKKK...KKKKKKKKKKKKKK..",
    ".......KKKKKKKKKK.....KKKKKKKKKKKK..."
  ] };

  const helmet = { x: 0, y: -1, rows: [
    "..............KKKKKKK..................",
    "..........KKKKEEEEEEEKKKK..............",
    "........KKERRRRRRRRREEEEEKK............",
    "......KKRRRRRRRRRRRRRRREEEEKK..........",
    ".....KRRRPPPPPPPPPRRRRRHHHEEEK.........",
    "....KRRPPPPPPPPPPPPHHHGGGGGHHEK........",
    "...KRRPPPPPPPPPPPHGGGGGOOOGGGGHK.......",
    "..KRRRPPPPPPPPPPPHGGGWWOYOOGGGHEK......",
    ".KRRRPPPPPPPPPPPPHGGGWWYYYOOGGHEK......",
    ".KRRRRPPPPPPPPPPPHHGGOYYYYYOGGHEEK.....",
    ".KRRRRPPPPPPPPPPPPHGGOOYYYOOGHEEEK.....",
    "KMRRRRGGGGGGGGGGGGHGGGOOYOOGGHGGGMK....",
    "KMRRRRGGGGGGGGGGGGHGGGGOOOGGGHGGGMKK...",
    "KMRRRMMPPPPPPPRRRRHHHGGGGGGGHRRRRRRRK..",
    "KMRMRMMMMPPPPPRRRRRHHHHGGGHHRRRRRRRRMK.",
    "KMMMRMMMMMMRRRRRRRRRRHHHHHRRRRRRRRRRMMK",
    ".KKMRRRRRMMMMMMMMMMMMMMHHMMMMMMMMMMMMK.",
    "...KRRRRRMMMMMMMMMMMMMMMMMMMMMMMMMMMK..",
    "...KRRRRMMKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KRRRRRMMK............................",
    "..KRRRRRMMK............................",
    "..KRRRRRMK.............................",
    "..KRRRRMMK.............................",
    "..KRRRRMMK.............................",
    ".KMRRRRMMK.............................",
    ".KRRRRRMK..............................",
    ".KRRRRMMK..............................",
    ".KRRRRMMK..............................",
    "KMMMMMMMK..............................",
    "KMMMMMMK...............................",
    ".KKKMMMK...............................",
    "....KKK................................"
  ] };

  const hose = { x: -2, y: 26, rows: [
    ".........KKKKK...................................",
    ".......KKbbbbbK.......................KKK........",
    "......KcccccccbK.....................KBCCKKKKKKK.",
    ".....KcccccccccbK....................KBCCSWWWSDDK",
    ".....KccccccGGcbbKKK.........KKKKKKKKKBCCCWWWSDDK",
    "....KcccccccGGccbsssKK...KKKKHHHtttSWWBBCCWSSSDDK",
    "....KcccccccGGtttttttsKKKHHHHHTtttttWWWBCCBSSSDDK",
    "....KcccccccGGtttttttssHHHTTSWtttttttSSBCCCSDDDDK",
    "....KaccccccGGttttttttsTDSSWWHtttttttHSSBCCBDDDDK",
    ".....KccccccGGttttttttsHSSSWWHtttttttHDDBCCBDDKK.",
    ".....KacccccGGttttttttsHSSSSSHHtttttHHDDDBBBKK...",
    "......KaabbbGGtttttttssHSSSSSSHHtttHHDDKKBBBK....",
    ".......KaaaaaatttttttsHSSSSSDDDHHHHHKKK..KKK.....",
    "......KKHHaaaOHHHsssHHHDDDDDDDDDHHHK.............",
    ".....KHHHHHHOOOHHHHHHHDDDDDDDKKKKKK..............",
    "....KHHHHHOOOOOOHHHHKKKKKKKKK....................",
    "....KHHHHOOOOOOKKKKK.............................",
    "...KHHHHOOOOOOK..................................",
    "...KHHOOOOOOKK...................................",
    "..KHHOOOOOOK.....................................",
    "..KHHOOOOOK......................................",
    ".KHHHOOOHK.......................................",
    ".KHHHHHHK........................................",
    "KHHHHHHHK........................................",
    ".KKKHHHK.........................................",
    "....KKK.........................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 14, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const k = (t + 22) % 48;
    const flow = Math.max(0, Math.min(1, (k - 6) / 9, (43 - k) / 7));
    const recoil = Math.round(2 * flow);
    paint(fighter);
    paint(helmet, 0, -2);
    paint(hose, -recoil, 0);
    const arc = j => Math.round(30 - j * .81 + j * j * .033);
    for (let j = 0; j < 15 * flow; j++) disk(43 + j - recoil, arc(j), 2, "c");
    for (let j = 0; j < 15 * flow; j++) {
      const x = 43 + j - recoil;
      const y = arc(j);
      span(x, y - 1, 2, (j + k) % 7 < 4 ? "n" : "d");
      if ((j - k) % 7 === 0 && j > 8) disk(x, y + 5, 1, "d");
    }
    return canvas;
  };
})();
return firefighter_16bit;
},
function(){
const mossdeer_16bit = (() => {
  // 森角のしか神　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", C: "#daeaff", W: "#fffefd",
    P: "#ff8980", H: "#733828", O: "#ca7026", T: "#ea9647",
    Y: "#fff28a", U: "#4db349", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", m: "#981859", r: "#de4180", p: "#ff90b5"
  };

  const doe = { x: -1, y: 17, rows: [
    "................................KK........",
    "...............................KZZKK......",
    "...............................KZZZZKKK...",
    "..............................KZZXXZZZZKK.",
    "..............................KZZXXXXXZZZK",
    ".............................KZZXXXXXXZZZK",
    "....K.............KKKKKKKKKK.KZZXXXXXXZZZK",
    "..KKCKK......KKKKKXXXXXXXZZZKKZZXXXXXXZZZK",
    ".KCCCCCK...KKXXXXXXXXXXXXXXXXZZXXXXXXZZZZK",
    "KCCCCCCCKKKXXXXXXXXXXXXXXXXXXYYXXXXXXZZZK.",
    "KCCCCCCCCXXXXXXXXXXXWXXXXXXXZYYYYXXXXZZZK.",
    ".KCCCCCCXXXXXXXXXXXWWWXXXXXXZZYYYYXXXZZZK.",
    ".KCCXXCXXXXXXXXWXXXXWXXXXXXXZZXXYYYYXZZZK.",
    ".KCCCXXXXXXXXXWWWXXXXXXXXWXZZZXXXYYYYYZZK.",
    ".KCCCCXXXXXXXWWWWWXXXXXXWWWZZXXXXXXYYYYZK.",
    "..KCCCQXXXXXXXWWWXXXXXXWWWWWZXXXXXXXZYYZQK",
    "..KCCCQXXXWXXXXWXXXXXXXXWWWZZZZXXXXXZZZZQK",
    "...KKCQZXWWWXXXXXXXXXXCCCWCZZZZZZZXXZZZZQK",
    ".....KKQZXWXXXXXXXXXCCCCCCCCZZZZZZZZZZZQK.",
    "......KQQZZXXXXXXXXXCCCCCCCCCZZZZZZZZZZQK.",
    ".......KQQZZZXXXXXXCCCCCCCCCCCZZZZZZZZZK..",
    "........KQQQZZZZZZXXCCCCCCCCCCZZZZZZZZK...",
    ".........KQQQQZZZZZZCCCCCCCCCCCZZZZZZK....",
    ".........KQZQQQQQQQZZZCCCCCCCCCCZZZQQK....",
    "........KQZZZZQQQQQQQQQQQQCCCCCQKZQQQQK...",
    "........KQZZZZQKKKKKQQQQQQQKKKKKKQQQQQK...",
    "........KQZZZQQK...KQQQQKKK.....KQQQQQK...",
    "........KQZZZQQK...KQQQQQK.......KQQQQK...",
    ".......KQZZZZQK....KQQQQQK.......KQQQQQKK.",
    ".......KQZZZZQK....KQQQQQKK......KQHHHHHHK",
    ".......KHHHHHHHK....KHHHHHHK.....KQHHHHHHK",
    ".......KHHHHHHHK....KHHHHHHK......KHHHHHHK",
    ".......KHHHHHHHK....KHHHHHHK......KHHHHHHK",
    ".......KQQQQQKK.....KQQQQKK........KKKKKK.",
    ".......KQQQQQK.......KKKK.................",
    "........KKKKK............................."
  ] };

  const foreleg = { x: 27, y: 32, rows: [
    ".KKK.......",
    "KQQQKKKK...",
    "KQQQQQQQK..",
    "KQXXXXQQK..",
    "KQXXXXQQK..",
    "KQXXXXQQK..",
    "KQXXXQQQK..",
    "KQXXXQQQK..",
    "KQQXXQQQK..",
    "KQQXXQQK...",
    "KQQXXQQK...",
    "KQQXQQQK...",
    "KQQXQQQK...",
    "KQQXQQQKK..",
    "KHHHHHHHHK.",
    "KHHHHHHHHK.",
    "KHHHHHHHHQK",
    "KHHHHHHHHK.",
    ".KKKKKKKK.."
  ] };

  const stag = { x: 9, y: -1, rows: [
    "...K........................................",
    "..KUK.........K.............................",
    ".KUUUK.......KUKK.................K.........",
    "KUUUUUK.....KUUUHK...............KUK....K...",
    ".KUUUHHK...KUUUUUK..............KUUUK..KUK..",
    "..KUHHHK....KUUUHK.............KUUUUUKKUUUK.",
    "...KHHHHK....KUHHK..............KUUUHKUUUUUK",
    "...KHHHHKK...KTHHK..............KHUOHKKUUUK.",
    "....KHHHHHKK.KTHHK...............KHOHKHHUK..",
    "....KHOOHHHHKKTHHK...............KHOHKHHK...",
    ".....KHHOOHHHHTHHK...............KHOHHHHK...",
    "......KKHHOOHHTHHK...............KHHOHHK....",
    "........KKHHOOHHHHK.....KKKKKKK...KHOHK.....",
    "..........KKKHHTTHHK.KKKXXXXXZZKKKHOHHK.....",
    "...........KKQQTTTHHKXXXXXXXXXXXZKOHHHK.....",
    ".........KKQQQQQTTTHXXXXXXXXXXXXXZZHHK......",
    "........KQQXQQQQQQTXXXXXXXXXXXXXXXZZHK......",
    ".........KQQXXQQQQXXXXXXXXXXXXXXXXXZZK......",
    ".........KQQQXXXQXXXXXXXXXXXXXXXXXXXKKK.....",
    "..........KQQXXXXXXXXXXXXXXKKKXXXXXKWWKK....",
    "..........KQQQXXXXXXXXXXXXKKWWKXXXXKWWKK....",
    "...........KQQQXQXXXXXXXXXKKWWKCCCCKHHKK....",
    "...........KQQQQQXXXXXXXXXKKKKKCCCCCKKCKK...",
    "............KQQQQZXXXXXXXXKHHHKCCCCCCCDDDK..",
    ".............KKQQQZXXXXXXXCKKKCCCCCCCDDDDDK.",
    "...............KKQZZXXXPPPCCCCCCCCCCDDDDDDDK",
    "................KQQZZXXPPPCCCCCCCCCCCDDDDDK.",
    ".................KQQZZZZXCCCCCCCCCCCCCDDDCK.",
    "..................KQQQZZZZCCCCCCCHHHHHCCCK..",
    "...................KQQQQZZZCCCCCCCCCCCCCK...",
    "....................KKQQQQQQCCCCCCCCCCCK....",
    "......................KKKQQQQQKCCCCCKKK.....",
    ".........................KKKKK.KKKKK........"
  ] };

  const bloom = { x: -5, y: -5, rows: [
    "....mmm....",
    "...mrrrm...",
    "...mpppm...",
    "..mmpppmm..",
    ".mrrrYrrrm.",
    ".mppYYYppm.",
    "mmpprYrppmm",
    ".mpppppppm.",
    "..mmpppmm..",
    "...mpppm...",
    "....mmm....",
    ".....m....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 17, 1, 1);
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
    const k = (t + 28) % 72;
    const bow = Math.min(1, Math.max(0, (k - 6) / 15), Math.max(0, (56 - k) / 16));
    const angle = .34 * bow;
    paint(doe);
    tilt(foreleg, 30, 35, -.87 * bow);
    tilt(stag, 32, 25, angle);
    for (const [i, point] of [[12,2],[23,3],[43,4],[49,5]].entries()) {
      if (k < 15 + i * 4 || k > 63 - i * 2) continue;
      const [x, y] = point;
      const u = Math.round(32 + (x - 32) * Math.cos(angle) - (y - 25) * Math.sin(angle));
      const v = Math.round(25 + (x - 32) * Math.sin(angle) + (y - 25) * Math.cos(angle));
      paint(bloom, u, v);
    }
    return canvas;
  };
})();
return mossdeer_16bit;
},
function(){
const axolotl_16bit = (() => {
  // えらを揺らすウーパールーパー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", F: "#fff2ce", m: "#981859", r: "#de4180",
    p: "#ff90b5", u: "#ffcedc"
  };

  const tail = { x: -1, y: 4, rows: [
    ".........K..................",
    ".......KKMK.................",
    "......KMMMK.................",
    "....KKMMpMMK................",
    "...KMMMppMMK................",
    "..KMMMppppMK................",
    "..KMMMpuppMK................",
    "..KMMppuppMMK...............",
    ".KMMpppuupMMKK..............",
    ".KMpppuuuppMMMKK............",
    ".KMpppuuuppMMMMMKK..........",
    ".KMpprruuppMMMMMMMK.........",
    ".KMpprrruupppMMMMMMK........",
    ".KMppurruupppppMMMMMK.......",
    "KMMppurrrupppppppMMMMK......",
    "KMMpppurrruuppppppMMMMK.....",
    "KMMpppuurruuuupppppMMMMK....",
    ".KMMpppurrruuuuuppppMMMK....",
    ".KMMppppurruuuuuupppppMMK...",
    "..KMMpppurrruuuuuupppppMMK..",
    "..KMMMpppurrruuuuuppppppMMK.",
    "...KMMppppprruuuuuuppppppMMK",
    "...KMMMpppprrruuuuupppppppK.",
    "....KMMppppprrppuuuupppppMK.",
    "....KMMMppppppppppuupppppK..",
    ".....KMMMMppppppppppppppK...",
    "......KKMMMMMppppppppppMK...",
    "........KKKMMMMMMppppppK....",
    "...........KKMMMMMMMppK.....",
    ".............KKKMMMMMMK.....",
    "................KKKMMK......",
    "...................KK......."
  ] };

  const leg = { x: -7, y: -1, rows: [
    ".......KKK.",
    "......KppmK",
    "......KppmK",
    ".....KpppmK",
    ".....KppmmK",
    "....KpppmK.",
    "....KppmmK.",
    "...KpppmmK.",
    "...KppmmK..",
    "..KKpmmmKK.",
    ".KmmpmmmmmK",
    "KmmmpmmmmmK",
    "KmmKKmmmKK.",
    ".KK..KmmK..",
    ".....KmmK..",
    "......KK..."
  ] };

  const gills = { x: 12, y: 8, rows: [
    "........KKK......................KK.KKK.......",
    ".......KrrrK..KK................KrrKrrrK......",
    ".......KrPrK.KrrK...............KrrrrPrK......",
    ".......KrPrrKrrrK................KrrrPrKKK....",
    "...KKK.KrrPrKrrK.................KrrPrrKrrK...",
    "..KrrrKKKrPrrrrK.................KrrPrrrrrK...",
    "..KrrrrrrrPrrrK..................KrPrrrrrK....",
    "...KKrrrrrrPrrK.................KrrPrrrKK.....",
    ".....KKKKrrPrrK.................KrPrrrK.......",
    "..KK.....KrrPrK................KrrPrrK........",
    ".KrrK....KrrPrK................KrPrrK.....KKK.",
    ".KrrrK....KrPrrK..............KrrPrK....KKrrrK",
    "..KrrK....KrrPrK..............KrPrrK..KKrrPrrK",
    ".KKrrrK....KrPrK.............KrrrrK.KKrrPPrrrK",
    "KrPPPrKKKKKKrrrK.............KrrrrKKrrPPrrrrK.",
    "KrrrrPPPPrrKKrrrK............KrrrKrrPPrrrrKK..",
    "KrrrrrrrrPPPrrrrK............KrrrrrPrrrrrrK...",
    ".KKKrrrrrrrrPrrrK.............KKrrrrrrKKrrrK..",
    "....KrrrrrrPrrrK...............KrrrrrKK.KrrK..",
    "...KrrrrKKrPrrrK................KKrrrrrKKKK...",
    "...KrrKK.KPrrrK..................KrrrrrrrKK...",
    "....KK..KrPrrK....................KrrrrrrrrK..",
    ".......KrPrrrrK....................KKrrrrrrrK.",
    ".......KrPrrrrK......................KKrrrrrK.",
    "......KrPrrKrrK........................KKrrrK.",
    "......KrrrrKrrK..........................KKK..",
    "......KrrrK.KK................................",
    ".......KKK...................................."
  ] };

  const newt = { x: 8, y: 8, rows: [
    "........................KKKKKKK.............",
    ".....................KKKpuuuuupKKK..........",
    "..................KKKuuuuuuuuuuuuuKKK.......",
    ".................KpuuuFFFFFuuuuuuuuupK......",
    "................KuuuFFFFFFFFFuuuuuuuuuK.....",
    "...............KuuuFFFFFFFFFFFuuuuuuuuuK....",
    "..............KuuuFFFFFFFFFFFFFuuuuuuuuuK...",
    ".............KuuuuuFFFFFFFFFFFuuuuuuuuuuuK..",
    "............KpuuuuuuFFFFFFFFFuuuuuuuuuuuupK.",
    "............KpuuuuuuuuFFFFFuuuuuuuuuKKuuupK.",
    "...........KKuuuuuuuuuuuKKKuuuuuuuuKWWKuuuK.",
    ".......KKKKppuuuuuuuuuuKKWWKuuuuuuuKWWKuuupK",
    ".....KKppppppuuuuuuuuuuKKWWKuuuuuuuKKKKuuupK",
    "....KpppppppppuuuuuuuuuKKKKKuuuuuuuKBBKuuppK",
    "...KppppppppmpuuuuuuuuuKBBBKuuuuuuuuKKuuupmK",
    "..KpppppppppmpuuuuuuuuuuKKKuuuuuuuuuPPPPupmK",
    ".KpppppppppppppuuuPPPPPPuuuuuuuuumuuPPPPppK.",
    ".KpppppppppppmppuuPPPPPPuuuumuummuuuuuuppmK.",
    ".KpppppppppppumppuuuuuuuuuuuummuuuuuuuppmK..",
    "KmppppppppppuummpppuuuuuuuuuuuuuuuuupppmmK..",
    "KmpppppppppuuuummppppuuuuuuuuuuuuuppppmmK...",
    "KmrpppppppuuuuuummpppppppuuuuupppppppmmK....",
    ".KmrpppppuuuuuuuummmmpppppppppppppmmmmK.....",
    ".KmmrppppuuuuuuuuuummmmmpppppppmmmmmKK......",
    "..KmmrrppuuuuuuuuuuuummmmmmmmmmmmmKK........",
    "...KmmrrrruuuuuuuuuuuuuuummmmmKKKK..........",
    "....KmmmrrruuuuuuuuuuuuuuuuuKK..............",
    ".....KKmmmmmuuuuuuuuuuuuuuuK................",
    ".......KKmmmmuuuuuuuuuuuuuK.................",
    ".........KKKKmmmmuuuuuKKKK..................",
    ".............KKKKKKKKK......................"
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
    const x = Math.round(1.5 * Math.sin(a));
    const y = Math.round(Math.cos(a * 2));
    tilt(tail, 19, 28, .22 * Math.sin(a), x, y);
    for (let i = 0; i < 2; i++) tilt(leg, 0, 0, .47 * Math.sin(2 * a + Math.PI * i), 22 + i * 19 + x, 28 + y);
    bend(gills, (j, v) => x + 2 * Math.sin(v * .25 + a * 3), y);
    paint(newt, x, y);
    for (let i = 0; i < 2; i++) tilt(leg, 0, 0, .47 * Math.sin(2 * a + Math.PI * (i + 1)), 17 + i * 15 + x, 32 + y);
    return canvas;
  };
})();
return axolotl_16bit;
},
function(){
const feathercollar_16bit = (() => {
  // 羽飾りの首輪　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", R: "#f43c49", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", Q: "#0b5263",
    Z: "#10959a", X: "#3bd7bf", z: "#9cffe7", a: "#202e63",
    c: "#258ee8", n: "#bcf4ff"
  };

  const collar = { x: -1, y: -2, rows: [
    ".....................KKKKKKKKKKK.....................",
    "................KKKKKKKKKKKKKKKKKKKKK................",
    ".............KKKKKKKKKOOOOOOOOOKKKKKKKKK.............",
    "..........KKKKKKKOOOOOOOOOOOOOOOOOOOKKKKKKK..........",
    ".........KKKKKOOOOOOOOHHHHHHHHHOOOOOOOOKKKKK.........",
    ".......KKKKOOOOOOHHHHHKKKKKKKKKHHHHHOOOOOOKKKK.......",
    "......KKKKOOIIHHHKKKKKKKKKKKKKKKKKKKHHHOIOOKKKK......",
    ".....KKKOOOIIIKKKKKKKKK.......KKKKKKKKKHHIOOOKKK.....",
    "....KKKOOOIIIKKKKK.................KKKKKKHIOOOKKK....",
    "...KKKHOIIIIKKK.......................KKKKKIOOHKKK...",
    "...KKHOIIIIKKK..........................KKKKIOOHKK...",
    "..KKKHIIIKKKK.............................KKKIOHKKK..",
    "..KKHOIIKKKK...............................KKHOOHKK..",
    "..KKHGGGKKK...............................KKKGGGHKK..",
    ".KKKYYYGGKKK.............................KKKYYYGGKKK.",
    "KKKYYYYYGGKKK...........................KKKYYYYYGGKKK",
    "KKHGYYYGGGHKK...........................KKHGYYYGGGHKK",
    "KKHGGGGGGGHKK.KKKKK...............KKKKK.KKHGGGGGGGHKK",
    "KKHHGGGGGHHKKKKKKKKK.............KKKKKKKKKHHGGGGGHHKK",
    "KKBHHGGGHHOOKKKGGGKKK...........KKKGGGKKKOOHHGGGHHAKK",
    "KKBFHHHHHBOOOOYYYGGKKKK.......KKKKYYYGGOOOOAHHHHHWAKK",
    "KKKBFHHHBBHOBYYYYYGGKKKKKKKKKKKKKYYYYYGGBOHAAHHHWAKKK",
    ".KKBFFFFBBHHHGYYYGGGHOKKKKKKKKKOHGYYYGGGHHHAAWWWWAKK.",
    ".KKBFFFFBBKHHGGGGGGGHOOOOOOOOOOOHGGGGGGGHHKAAWWWWAKK.",
    ".KKBFFFFBBKKHHGGGGGHHHOOOOOOOOOHHHGGGGGHHKKAAAWWWAKK.",
    ".KKBFFFBBBKKBHHGGGHHBHHHHHHHHHHHBHHGGGHHBKKAAAWWWAKK.",
    ".KKBFFFBBBKKBCHHHHHBBKHHHHHHHHHKBBHHHHHFBKKAAAWWAAKK.",
    ".KKBBFFBBBKKBCWHHHCBKKKKKKKKKKKKKBBHHHFFBKKAAAAWAAKK.",
    ".KKBBFFBBBKKBCWWWCBBKKKKKKKKKKKKKBBFFFFFBKKKAAAWAAKK.",
    ".KKKBFBBBKKKBBWWCCBBKK.........KKBBBFFFFBKKKKAAAAKKK.",
    "..KKBFBBKKKKKBWWCBBBKK.........KKBBBFFFBKKKKKKAAAKK..",
    "..KKBBBKKK.KKBWCCBBKKK.........KKBBBBFFBKK..KKKAAKK..",
    "..KKBBKKK..KKBWCBBBKK..........KKKBBBFFBKK...KKKAKK..",
    "..KKBKKK...KKBCCBBKKK...........KKKBBFFBKK....KKKKK..",
    "..KKKKK....KKBCBBKKK.............KKKBBFBKK.....KKK...",
    "...KKK.....KKBCBKKK...............KKBBFBKK...........",
    "...........KKBBBKK................KKKBBBKK...........",
    "...........KKBBKKK.................KKKBBKK...........",
    "...........KKBKKK...................KKKBKK...........",
    "...........KKKKK.....................KKKKK...........",
    "............KKK.......................KKK............"
  ] };

  const red = { x: 10, y: 26, rows: [
    "..........K...",
    "........KKMK..",
    ".......KMMMK..",
    ".....KKMMYMMK.",
    "....KMMMRYMMK.",
    "...KMMMMYRMMK.",
    "...KMMMRYRRMK.",
    "..KMMMRYPPRMMK",
    "..KMMRRYPPRMMK",
    ".KMMMRYPPRMMMK",
    ".KMMRRYPPMMMK.",
    "KMMRRYPPMMMK..",
    "KMMRRYPRMMMK..",
    "KMMRYRRMMMK...",
    "KMMRYRMMMK....",
    "KMMYRMKMK.....",
    "KMMYMMKK......",
    "KMYMMK........",
    "KMYMK.........",
    "KYMK..........",
    "KMK...........",
    ".K............"
  ] };

  const blue = { x: 27, y: 25, rows: [
    "...K............",
    "..KaKK..........",
    "..KaaaK.........",
    ".KaaaaaK........",
    ".KaacaaaKK......",
    ".KaaccaaaaK.....",
    "KaaacnccaaaK....",
    "KaaaacnccaaK....",
    "KaaaacncccaaK...",
    ".KaaaccnccaaK...",
    ".KaaaccncccaK...",
    ".KaaaaccnccaK...",
    ".KaaaaccnccaaK..",
    "..KaaacccnccaK..",
    "..KaaaaccnccaK..",
    "...KaaaaacccaaK.",
    "....KKaaaacccaK.",
    "......KaaaaacaK.",
    ".......KaaaaaaK.",
    "........KKaKKaaK",
    "..........K..KaK",
    "..............K."
  ] };

  const gold = { x: 19, y: 25, rows: [
    "......K.......",
    ".....KJK......",
    "....KJJJK.....",
    "....KJJJK.....",
    "...KJJOJJK....",
    "...KJOYOJK....",
    "..KJJOYOJJK...",
    ".KJJOOYOOJK...",
    ".KJOOGYOOJJK..",
    "KJJOOGYOOOJK..",
    "KJOOGGYOOOJJK.",
    "KJOOGGYOOOOJK.",
    "KJOGGGYOOOOJJK",
    "KJJGGGYOOOJJJK",
    "KJJOGGYOOOJJJK",
    "KJJOGGYOOOJJK.",
    "KJJOGGYOOJJJK.",
    ".KJOGGYOOJJJK.",
    "..KJOGYOOJJJK.",
    "..KJOGYOJKJK..",
    "..KJJGYOJKJK..",
    "..KJJGYOJKK...",
    "...KJOYOJK....",
    "...KJJGJK.....",
    "....KJOJK.....",
    "....KJJJK.....",
    ".....KJK......",
    ".....KJK......",
    "......K......."
  ] };

  const stone = { x: 15, y: 14, rows: [
    ".......KKKKKK........",
    ".....KKGGGGGOKK......",
    "....KGGGGGGGGGOKK....",
    "...KGGYYYHHHGGGOOK...",
    "..KGGYHHZZZZZHHGOHK..",
    ".KGGYHXzzzXXXZHHGOK..",
    ".KGGHXzzzzzXXXZHHOOK.",
    ".KGGHzzWWWzzXXZZHOOK.",
    "KHGGXXzWWWzXXXXZHOOHK",
    "KHGHXXXWWWXXXXXZQHOHK",
    "KHGHXXXXXXXXXXXZQHOHK",
    "KHGHQXXXXXXXXXZZQHOHK",
    "KHOGHXXXXXXXXXZQHOOHK",
    ".KHOHQXXXXXXXZQQHOHK.",
    ".KHHHHQQZZZZZQQHHHHK.",
    "..KHOHHQQQQQQQHHOHK..",
    "..KHHHHHHQQQHHHHHHK..",
    "...KHHHHOHHHOHHHHK...",
    "....KKHHHHHHHHHKK....",
    "......KKHHHHHKK......",
    "........KKKKK........"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const a = t * Math.PI / 30;
    paint(collar);
    tilt(red, 20, 27, .21 * Math.sin(a * 2));
    tilt(blue, 30, 27, .16 * Math.sin(a * 3 + .9));
    tilt(gold, 25, 27, .25 * Math.sin(a - .6));
    paint(stone);
    if (t > 21 && t < 34) shine(23, 22, 1 + Math.round(3 * Math.sin((t - 22) * Math.PI / 11)));
    return canvas;
  };
})();
return feathercollar_16bit;
},
function(){
const cannele_16bit = (() => {
  // 銅色のカヌレ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", I: "#ffdf9e",
    F: "#fff2ce"
  };

  const pastry = { x: 0, y: 6, rows: [
    ".................KKKKKKKKKK..................",
    ".............KKKKKKKKKKKKKKKKKKK.............",
    "..........KKKKKKKKOOOOOOOJKKKKKKKK...........",
    ".........KKKKKOOTTTOOOOOOOOOOJJKKKKK.........",
    "........KKKOOOTTTTTOHHHHHOOOOOOOJKKKK........",
    ".......KKKOOTTTTTHHHHHHHHHHHOOOOOJJKKKK......",
    "......KKKOOOTTTHHHHHHjjjjjHHHHOOOOJJKKKK.....",
    ".....KKKJOOOOOHHHHHjjjjjjjjjHHHOOOJJJKKK.....",
    "....KKKHJOOOOOHHHHjjjjjjjjjjjHHOOOJJJHKK.....",
    "....KKKHJJOOOOHHHjjjjjjjjjjjjjHOOJJJJHKKK....",
    "....KKKHHJTTTTTTHHjjjjjjjjjjjHOOJJJJHHKKK....",
    "....KKjJHHTTTTTTOHHjjjjjjjjjOJJJJJJHHHKKK....",
    "...KKKjJOHHHJJJJJJOOHjjjjTTTTTJJJHHHHHKKK....",
    "...KKKjJOOHHHHJJJJJJJJJJJJJJJJJHHHHOHHKKK....",
    "..KKKHjJOOJJHHHHHHHJJJJJJJHHHHHHHOOOOHKKK....",
    "..KKHHjJOOJJjHHHHHHHHHHHHHHHHHHHOOOOOHKKKK...",
    "..KKHjjJOOJJjjjOOOJHHHHHHHJJjjjHOOOOOHHKKK...",
    "..KKHjJJOOJJjjjOOOJjjjjJTTJJjjjHHOOOOHHKKK...",
    "..KKHjJJOOJjjjJOOJJjjjjjTTJJjjjHHOOOOHHKKK...",
    "..KKHjJJOOJjjjJOOJJjjjjjTTJJjjjHHOOOOHHKKK...",
    "..KKHjJOOJJjjjJOOJJjjjjjTTJJjjjHHOOOOOHKKKK..",
    "..KKHjJOOJJjjjJOOJJjjjjjJTJJjjjHHOOOOOHHKKK..",
    "..KKHjJOOJJjjjJOOJJjjjjjJTTJjjjHHOOOOOHHKKK..",
    "..KKHjJOOJJjjjJOOJJjjjjjJTTJjjjHHHOOOOHHKKK..",
    ".KKKjjJOOJjjjjJOOJJjjjjjJTTJjjjHHHOOOOHHKKK..",
    ".KKKjjJOOJjjHjJOOJJjjjjjJTTJJjjHHHOOOOOHKKK..",
    ".KKKjjJOJJjjjjJOJJjjjjHjJTTJJjjHHHOOOOOHKKKK.",
    ".KKKjjJOJJjjjjJOJJjjjHHjJTTJJjjHHHOOOOOHHKKK.",
    ".KKKjjJOJJjjjjJOJJjjjHHjJTTJJjjHHHHOOOOHHKKK.",
    ".KKKjJJOJjjjjjJOJJjjjHHjJJTJJjjHHHHOOOOHHKKK.",
    "KKKKjJJJJjjjjjJJJJjjjHHjJJTJJjjHHHHOOOOHHKKK.",
    "KKKKjJJJJjjjjJJJJJjjjHHjJJTJJjjHHHHOOOOOHKKK.",
    "KKKjjJJJJjjjjJJJJJjjjHHjjJTJJjjjHHHOOOOOHKKKK",
    "KKKjjJJJJjjjjJJJJJjjjHHjjJTJJjjjHHHOOOOOHHKKK",
    "KKKjjJJJJjjjjJJJJJjjjHHjjJJJJjjjHHHHOOOHHHKKK",
    "KKKjjjJJjjjHjJJJJjjjjHHjjJJJJjjjHHHHOOHHHHKKK",
    ".KKjjjJJjjjjjJJJJjjjjHHjjJJJJjjjHHHHOHHHHKKKK",
    ".KKKKjjJjjjjjJJJJjjjjHHjjJJJJjjjHHHHHHHKKKKK.",
    "..KKKKKjjjjjjjJJJjjjjHHjjJJJJjjjHHHHHKKKKKK..",
    "....KKKKHjjjjjjjJjjjjHHjjjjJJjjjHKHKKKKKKK...",
    ".....KKKKKKjjjjjjjjjjKKjjjjjjjjjKKKKKKKK.....",
    ".......KKKKKKKKKjjjjjKKjjjjjKKKKKKKKKKK......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  const slice = { x: 19, y: 16, rows: [
    "................KK......",
    ".............KKKHHK.....",
    "..........KKKHHHHHK.....",
    ".......KKKHHHHOJJHK.....",
    "....KKKHHHHOOOOJJJJK....",
    "..KKHHHHHOOOOOOJJJJK....",
    ".KHHHHOOOOIIIIOJJJJK....",
    ".KHHOIIIIIIFIIOOJJJJK...",
    ".KHHOIIIIFFFIIOOJJJJK...",
    ".KHHOIIFFFFFIIOOJJJJK...",
    ".KHHOIFFFFFFIIIOJJJJK...",
    ".KHHOIFFFFFFFIIOJJJJK...",
    ".KHHIIFTTFFFFIIOJJJJJK..",
    ".KHOIIFTTFFFFIIOOJJJJK..",
    ".KHOIIFFFFFFFIIOOJJJJK..",
    ".KHOIIFFFFFFFIIOOJJJJK..",
    ".KHOTTFFFFTTFIIIOJJJJK..",
    ".KHOTTFFFFTTFIIIOJJJJK..",
    "KHHOIIFFFFTTFIIIOJJJJJK.",
    "KHHOIFFFFFFFFFIIOOJJJJK.",
    "KHHOIFTTFFFFFFIIOOJJJJK.",
    "KHHOIFTTFFFFFFIIOOJJJJK.",
    "KHHIIFFFFFFFFFIIIOJJJJK.",
    "KHOIIFFFFFTTTFIIIOJJJJJK",
    "KHOIIFFFFFTTTIIIIOJJJJJK",
    "KHOIIFFFFFIIIIIIIOOJJJJK",
    "KHOIIFFIIIIIIIIOOOOJJJHK",
    "KHOOOIIIIIIIIOOOOOHJJHK.",
    "KHOOOOOIIIOOOOOOHHHJKK..",
    "KHHHOOOOOOOOOOHHHHKK....",
    ".KKHHHHHOOOOHHHHKK......",
    "...KKKHHHHHHHHKK........",
    "......KKKKHHKK..........",
    "..........KK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 11, 1, 1);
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
    const k = (t + 23) % 60;
    const split = Math.min(1, Math.max(0, (k - 4) / 13), Math.max(0, (54 - k) / 12));
    paint(pastry);
    paint(slice, Math.round(12 * split), 0);
    for (let i = 0; i < 14; i++) {
      const age = k - i - 10;
      if (age < 0 || k > 52 + i % 5) continue;
      const x = 9 + 5 * i % 26;
      const y = Math.min(11 + i * 3 % 7, age * 2 - 3);
      span(x, y, 2, "W");
      dot(x, y + 1, "I");
    }
    return canvas;
  };
})();
return cannele_16bit;
},
function(){
const windturbine_16bit = (() => {
  // 海辺の風力発電機　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", G: "#ffbf2f", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55"
  };

  const mast = { x: 17, y: 15, rows: [
    ".....KKKKKKKK.....",
    "....KKKKKKKKKK....",
    "....KKBBBBBBKK....",
    "....KKBBBBBBKK....",
    "....KKBAAAABKK....",
    "....KKBAAAABKK....",
    "...KKKBAAAABKKK...",
    "...KKBBAAAABBKK...",
    "...KKBACCCABBKK...",
    "...KKBACCCAABKK...",
    "...KKBACCCAABKK...",
    "...KKBAWCCAABKK...",
    "...KKBAWCCAABKK...",
    "...KKBCWCCAABKK...",
    "..KKKBCWCCAABKKK..",
    "..KKBBCWCCAABBKK..",
    "..KKBACWCCAABBKK..",
    "..KKBAWCCCAABBKK..",
    "..KKBAWCCCAABBKK..",
    "..KKBAWCCCAAABKK..",
    "..KKBAWCCCAAABKK..",
    "..KKBCWCCCAAABKK..",
    ".KKKBCWCCCAAABKKK.",
    ".KKBACWCCCAAABBKK.",
    ".KKBASSSSSSSSSBKK.",
    ".KKBASSSSSSSSSBKK.",
    ".KKBACWCCCAAABBKK.",
    ".KKBADBVVVBDABBKK.",
    ".KKBDAVVVVVADBBKK.",
    ".KKBDVVVVVVVDABKK.",
    "KKKBDVVVVVVVDABKKK",
    "KKBADVVVVVVVDABBKK",
    "KKBADSVVVVVBDABBKK",
    "KKBADBSVVVBBDABBKK",
    "KKBADDGGGGGDDABBKK",
    "KKBBBDDDDDDDBBBBKK",
    "KKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKK."
  ] };

  const blade = { x: 18, y: -8, rows: [
    ".....KKK...",
    "....KMMMK..",
    "....KMRMK..",
    "...KMMRMK..",
    "...KMPPMK..",
    "...KMPPRMK.",
    "...KRRRRMK.",
    "..KMRRRRMK.",
    "..KMMMMMMK.",
    "..KBWWWCBK.",
    ".KBCWWWCBK.",
    ".KBCWWWCBK.",
    ".KBCWWWCBK.",
    ".KBCWWCCBK.",
    ".KBWWWCCBK.",
    ".KBWWWCCBK.",
    ".KCWWWCCBK.",
    "KBCWWWCCBK.",
    "KBCWWWCCBK.",
    "KBCCWWCCBBK",
    "KBCCWWCCBBK",
    "KBBCCWCCBBK",
    ".KBCCCCCBBK",
    "..KBCCCCBBK",
    "..KBCCCCBBK",
    "...KBCCBBBK",
    "....KBBBKK.",
    ".....KKK..."
  ] };

  const hub = { x: 18, y: 12, rows: [
    ".....KKKKK.....",
    "...KKSSSSSK....",
    "..KACCCAAASK...",
    ".KACCCCCAAASK..",
    ".KCCWWRRRAASSK.",
    "KAACWPPPRRAASK.",
    "KAAAMPPPRRMASBK",
    "KAAAMPPPRRMASBK",
    "KBAAMMRRRMMSSBK",
    ".KAAAMMMMMASBK.",
    ".KBAAAMMMASBBK.",
    "..KBBSSSSSBBK..",
    "...KBBBBBBBK...",
    "....KKBBBKK....",
    "......KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 16, 1, 1);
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
    const t = frame % 72;
    const a = t * Math.PI / 36;
    paint(mast);
    for (let i = 0; i < 3; i++) tilt(blade, 25, 19, a + i * Math.PI * 2 / 3);
    paint(hub);
    const pulse = Math.cos(a * 3);
    disk(25, 45, 2, pulse > -.45 ? "U" : "N");
    if (pulse > .2) shine(25, 45, pulse > .7 ? 2 : 1, "L");
    return canvas;
  };
})();
return windturbine_16bit;
},
function(){
const soapbubble_16bit = (() => {
  // 虹のソープバブル　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    Q: "#0b5263", X: "#3bd7bf", a: "#202e63", b: "#2a56ae",
    d: "#64ceff", n: "#bcf4ff", h: "#9c6cfa", i: "#cbb7ff",
    p: "#ff90b5"
  };

  const bubble = { x: 1, y: 1, rows: [
    "...................aaaaaaa...................",
    "...............aaaabbbbbbbaaaa...............",
    ".............aabbbbdddddddbbbbaa.............",
    "...........aabbbddnnnnnnnnnndbbbaa...........",
    "..........abbdddnnnnnnnnnnnnnnddbba..........",
    "........aabbddnnnnnnnnnnnnnnnnnndbbaa........",
    ".......aQbddnnnnnnnnnnnaaaannnnnnndbQa.......",
    "......aQbddXXXnnnnnnnaa....aaaaCnnndbQa......",
    ".....aQbddXXXXXannnWWa.........aCCYddbQa.....",
    ".....abddXXXXXaaaWWWWa..........aaYYddba.....",
    "....abbXXXXXXaaWWWWWa.............aYYYbba....",
    "...aQbXXXXXXaWWWWWaa..............aYYYYbQa...",
    "...abdXXXXXXWWWWaa.................aYYYYba...",
    "..aQbXXXXXXaWWWWa..................aYYYYbQa..",
    "..abbXXXXXXWWWWa....................aYYYYba..",
    ".aQbdXXXXXWWWWWa....................aYYYYbQa.",
    ".aQbXXXXXXWWWWa......................aYYYYQa.",
    ".aQbXXXXXWWWWa.......................aYYYYQa.",
    ".abdXXXXXWWWWa........................aYYdba.",
    "aQbXXXXXaWWWa.........................aYddbQa",
    "aQbXXXXXaaaa..........................aCddbQa",
    "aQbdXXXXaWa...........................aCddbQa",
    "aQbddXXXWWWa..........................aCidbQa",
    "aQbddCXWWWWWa......................a..aCiibQa",
    "aQbddYaXWWWa......................aWa.aiiibQa",
    "aQQbdYYaXWa......................aWWWaCiiiiQa",
    ".aQbddYYaa......................aWWWWWiiiiia.",
    ".aQbddYYa.......................aWWWWWiiiiia.",
    ".aQbbddYYa......................aWWWWWiiiiQa.",
    ".aQQbddYYYa......................aWWWiiiiiQa.",
    "..aQbddYYYYa.....................aaWCiiiiQa..",
    "..aQQbddYYYYa..................aannCiiiiiQa..",
    "...aQbbdYYYYa................aannnnCiiiiQa...",
    "...aQQbpddYYYa.............aannnnnCiiiiiQa...",
    "....aQQbppdCYYa...........annnnnCCiiiiQQa....",
    ".....aQQbdpdCCaa..........annnaCiiiibQQa.....",
    ".....aQQQbdppdCCaaa.......aaaCCiiipbQQQa.....",
    "......aQQQbbpppdCCCaaaaaaaCCCpiippbQQQa......",
    ".......aQQQbbdpppppCCCCCCppppppppbQQQa.......",
    "........aaQQQbbpppppppppppppppppQQQaa........",
    "..........aQQQQbppppppppppppppQQQQa..........",
    "...........aaQQQQQpppppppppppQQQaa...........",
    ".............aaQQQQQQQQQQQQQQQaa.............",
    "...............aaaaQQQQQQQaaaa...............",
    "...................aaaaaaa..................."
  ] };

  const small = { x: -9, y: -9, rows: [
    ".......aaaaa.......",
    ".....aaQQQQQaa.....",
    "....aQQXXXXXQQa....",
    "...aQXWXXXXXXXQa...",
    "..aQXWWWpppXXXXQa..",
    ".aQXWWWWWaappXXXQa.",
    ".aQXXWWWa..aapXXQa.",
    "aQXXXpWa....apXXXQa",
    "aQXXpaa......apXXQa",
    "aQXXpa.......apXXQa",
    "aQXXpa.......apXXQa",
    "aQXXXpa.....apXXXQa",
    ".aQXXpaa...aapXXQa.",
    ".aQXXXppaaannnXXQa.",
    "..aQXXXXpppnnnXQa..",
    "...aQXXXXXXXXXQa...",
    "....aQQXXXXXQQa....",
    ".....aaQQQQQaa.....",
    ".......aaaaa......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 8, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 8) % 60;
    const a = t * Math.PI / 30;
    const y = Math.round(2 * Math.sin(a));
    bend(bubble, (j) => Math.sin(a + j / 9), y);
    if (k < 32) {
      const x = Math.round(44 - k * .33 + 1.6 * Math.sin(k / 5));
      paint(small, x, 45 - k);
    } else if (k < 48) {
      for (let i = 0; i < 6; i++) {
        const angle = Math.PI * i / 3;
        const r = 6 + (k - 32) * .61;
        const x = 34 + Math.round(r * Math.cos(angle));
        const v = 14 + Math.round(r * Math.sin(angle) + (k - 32) ** 2 / 37);
        disk(x, v, k < 40 ? 2 : 1, ["d","p","G","X","h","p"][i]);
        dot(x, v - 1, "W");
      }
    }
    if (t % 30 < 8) shine(15, 12 + y, 2);
    return canvas;
  };
})();
return soapbubble_16bit;
},
function(){
const filmreel_16bit = (() => {
  // 映写フィルム　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd"
  };

  const disc = { x: -1, y: -1, rows: [
    "...................KKKKK...................",
    "...............KKKKDDDDDKKKK...............",
    "............KKKDDDCCCCCADDDDKKK............",
    "...........KDDCCCCCCCCCCCCCADDDK...........",
    ".........KKDCCCCCCCCBBBCCCCCCADDKK.........",
    "........KDCCCCCCCCBBKKKBBCCCCCCADDK........",
    ".......KDCCCCCCSABKKKKKKKBASCCCCABDK.......",
    "......KDCCCCCSAABKKK...KKKBAASCCCABDK......",
    ".....KDCCCCCAAAABKK.....KKBAAAACCCABDK.....",
    "....KDCCCCCAAAABKK.......KKBAAAACCCABDK....",
    "....KDCCCCAAAAABKK.......KKBAAAAACCAADK....",
    "...KDCCCCAAAAAABKK.......KKBAAAAAACCABDK...",
    "..KDBCCCSABBBAAWBKK.....KKBWAABBBASCAABDK..",
    "..KDCCCSBBKKKBBABKKK...KKKBABBKKKBBSCABDK..",
    "..KDCCCBKKKKKKKBWBKKKKKKKBWBKKKKKKKBCAADK..",
    ".KDBCCBKKK...KKKBWBBKKKBBWBKKK...KKKBAABDK.",
    ".KDBCCBKK.....KKBAWWBBBWWABKK.....KKBAABDK.",
    ".KDCCBKK.......KKAAAAAAABBKK.......KKBABDK.",
    "KDBCCBKK.......KKACWWCCABBKK.......KKBAABDK",
    "KDBCCBKK.......KAACWWKCAABKK.......KKBAABDK",
    "KDBCCWBKK.....KKAACCKKKAABDKK.....KKBWAABDK",
    "KDBCCSBKKK...KKKAAAKKKKKABDKKK...KKKBSAABDK",
    "KDBACSWBKKKKKKKBDAAAKKKABBDBKKKKKKKBWSAABDK",
    "KDBBCSSWBBKKKBBWAAAAAKAABDAWBBKKKBBWSSABBDK",
    "KDBBCCSAWWBBBWWBBDDDBBBDDDBBBWBBBWWASAABBDK",
    ".KDBCCSAAAWWWBKKKBDDDDDDDBKKKBBWWAAASAABDK.",
    ".KDBACSAAAABKKKKKKKBDDDBKKKKKKKBAAAASAABDK.",
    ".KDBBCSSAABKKK...KKKBABKKK...KKKBAASSABBDK.",
    "..KDBACSSABKK.....KKBABKK.....KKBASSAABDK..",
    "..KDBBCSSBKK.......KKBKK.......KKBSSABBDK..",
    "..KDBBACSBKK.......KKBKK.......KKBSAABBDK..",
    "...KDBBACBKK.......KKBKK.......KKBAABBDK...",
    "....KDBBAWBKK.....KKBWBKK.....KKBWABBDK....",
    "....KDBBBABKKK...KKKBABKKK...KKKBABBBDK....",
    ".....KDBBBWBKKKKKKKBWAWBKKKKKKKBWBBBDK.....",
    "......KDBBBWBBKKKBBWAAAWBBKKKBBWBBBDK......",
    ".......KDBBBWWBBBWWSSSSSWWBBBWWBBBDK.......",
    "........KDDBBBWWWAASSSSSAAWWWBBBDDK........",
    ".........KKDDBBBBBBAAAAABBBBBBDDKK.........",
    "...........KDDDBBBBBBBBBBBBBDDDK...........",
    "............KKKDDDDBBBBBDDDDKKK............",
    "...............KKKKDDDDDKKKK...............",
    "...................KKKKK..................."
  ] };

  const rim = { x: 5, y: 3, rows: [
    ".........CCCCCCCC.................",
    ".........CCCCCCCC.................",
    "......WW..........................",
    ".....WWW..........................",
    "....WWW...........................",
    "...WWW............................",
    "..WWW.............................",
    ".WWW..............................",
    "WWW...............................",
    "WW................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "................................SS",
    "................................SS",
    "...............................SSS",
    "...............................SS.",
    "...............................SS.",
    "..............................SSS.",
    "..............................SS..",
    ".............................SSS..",
    ".............................SS...",
    ".............................SS..."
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
    const a = t * Math.PI / 30;
    const length = 31 + Math.round(4 * Math.sin(a));
    for (let j = 0; j < length; j++) {
      const x = 20 + j;
      const y = Math.round(33 + 6 * Math.sin(j / 7 + .5) + 1.5 * Math.cos(a - j / 6));
      for (let i = 0; i < 13; i++) {
        let color = "K";
        if (i >= 3 && i <= 9 && (j - t) % 10 !== 0) color = i < 5 ? "B" : "D";
        if ((i === 1 || i === 11) && (j + 60 - t) % 5 < 3) color = "C";
        if (j === length - 1) color = "K";
        dot(x, y + i, color);
      }
    }
    tilt(disc, 20, 20, -a);
    paint(rim);
    return canvas;
  };
})();
return filmreel_16bit;
},
function(){
const stealth_16bit = (() => {
  // 隠密状態　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    H: "#733828", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce",
    Z: "#10959a", X: "#3bd7bf", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff"
  };

  const hood = { x: -2, y: -2, rows: [
    "..........................KKKKK........................",
    ".......................KKKKKKKKKKK.....................",
    "....................KKKKKKKaaaKKKKKK...................",
    ".................KKKKKKKaaaaaaaaaKKKKKK................",
    "..............KKKKKKKaaaaabbbaaaaaaKKKKKK..............",
    "............KKKKKKaaaaabbbbbbbbbaaaaaaKKKK.............",
    "...........KKKKaaaaaabbbbccccbbbbbbaaaaaKKK............",
    "..........KKKaaaaabbbbbccccccccccbbbbaaaaKK............",
    ".........KKKaaaabbbbbcccccccccccbbbbbbaaaKKK...........",
    ".........KKaaaabbbbcccddccccccbbbbbbbbbaaaKKK..........",
    "........KKKaaabbbcccddddccccbbbbbbbbbbbbaaaKK..........",
    ".......KKKaaabbcccdddddcccbbbbbDDbbbbbbbbaaKKK.........",
    "......KKKaaabcccdddddccccbbbbbDDDDDbbbbbbbaaKKK........",
    "......KKaaabccdddddcccccbbbbbDDDDDDDDbbbbbaaaKK........",
    ".....KKKaabbcddddcccccccbbbDDDDDKDDDDDDbbbbaaKKK.......",
    "....KKKaabbccddccccccccbbbDDDDDKKKKDDDDDDbbbaaKKK......",
    "....KKaaabbccccccccccccbbDDDDKKKKKKKKDDDDDDbbaaKK......",
    "....KKaaabccccccccccccbbDDDDKKKKKKKKKKKDDDDDbbaKKK.....",
    "....KKaabbccccccccccccbDDDDKKKKKKKKKKKKKKDDDbbaaKK.....",
    "...KKKaabccccccccccccDDDDKKKKKKKKKKKKKKKKKKDDbaaKK.....",
    "...KKaaabcccccccccbbDDDDKKKKKKKKKKKKKKKKKKKKDaaaKK.....",
    "...KKaaaccccccccbbbDDDDKKKKKKKKKKKKKKKKKKKKKDDaaKKK....",
    "...KKaabccccccccbbDDDKKKKKKKKKKKKKKKKKKKKKKKKDDaaKK....",
    "...KKaabccccccccbDDDKKKKKKKKKKKKKKKKKKKKKKKKKKDaaKK....",
    "...KKaabcccccccDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKDDaKK....",
    "..KKKaabbcccccDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDaKK....",
    "..KKaabbbccccDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDKK....",
    "..KKaabbbcccccDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDKK....",
    "..KKaaabbcccccDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDKK....",
    "..KKKaabbbcccccDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDaKKK...",
    "...KKKaabbbccccDDDKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDaaKK...",
    "....KKaaabbGGGDDDDDKKKKKKKKKKKKKKKKKKDDDDDDDDDDDaaKK...",
    "....KKKaabYYYGGDDDDDDDDDDDKKKKKKKDDDDDDDDDDDBBDDaaKK...",
    ".....KKKaYYYYYGGDDDDDDDDDDDDDDDDDDDDDDDDDBBBBDDDaaKK...",
    "......KKHGYYYGGGHDDBBBBDDDDDDDDDDDDDDBBBBBBBBDDDaaKK...",
    "......KKHGGGGGGGHDDDBBBBBBBBBDDDDDBBBBBBBBBBDDDDaKKK...",
    "......KKHHGGGGGHHDDDDDBBBBBBBBBBBBBBBBBBBBBBDDDDaKK....",
    "......KKKHHGGGHHbDDDDDDDBBBBBBBBBBBBBBBBBBBKKDDDDKK....",
    "......KKKaHHHHHbbbDDDDDKKBBBBBBBBBBBBBBBKKKKDDDDDKK....",
    ".....KKKaabHHHXbbbDDDDDDKKKKBBBBBBBBDKKKKKKDDDDDDKK....",
    "....KKKaabbbZZZXXbbDDDDDDDKKKKKBDDKKKKKKKDDDDDDDKKK....",
    "....KKaabbbbbbZZZXbDDDDDDDDDKKKKKKKKKKKKDDDDDDDKKK.....",
    "...KKKabbbbbbbbZZZZbDDDDDDDDDDKKKKKKKKKDDDDDDaKKK......",
    "..KKKabbbbbbbbbbZZZZDDDDDDDDDDDDKKKKKDDDDDDDaaaKKKK....",
    ".KKKaabbbbbbbbbbbbZZZDDDDDDDDDDDDDKKDDDDDDDaaaaaKKKK...",
    ".KKaabbbbbbbbbbbbbbZZZZDDDDDDDDDDDDDDDDDDaaaaaaaaaKKK..",
    "KKKabbbbbbbbbbbbbbbbZZZZbbbDDDDDDDDDDDDDaaaaaaaaaaaKKK.",
    "KKaaaaabbbbbbbbbbbbbbbZZZaaaaaaDDDDDDDDaaaaaaaaaaaaaKKK",
    "KKKKaaaaaaaabbbbbbbbbbbZZaaaaaaaaaaDDaaaaaaaaaaaaaaaaKK",
    ".KKKKKKaaaaaaaaaabbbbaaaaaaaaaaKKKaaaaaaaaaaaaaaaaaKKKK",
    "...KKKKKKKaaaaaaaaaaaaaaaaaaaKKKKKKKKaaaaaaaaaaKKKKKKK.",
    "......KKKKKKKKaaaaaaaaaaaaaKKKKK.KKKKKKKaaaKKKKKKKKK...",
    ".........KKKKKKKKaaaaaaaaKKKKK......KKKKKKKKKKKK.......",
    ".............KKKKKKKaaaKKKKK...........KKKKK...........",
    "................KKKKKKKKKK.............................",
    "...................KKKKK..............................."
  ] };

  const eyes = { x: 17, y: 19, rows: [
    "..........................K.",
    ".KK.....................KKGK",
    "KGGKKKK...............KKGGGK",
    "KGGGGGGKKKK.........KKGGGYK.",
    ".KGGYYGGGGGKK.....KKGGGYYYK.",
    ".KGGGYYYYYGGGK...KGGGWWYYGK.",
    "..KGGYYFFFYYGK...KGYYWWYYGK.",
    "..KGGGYFFFYYGK....KGYYYYGK..",
    "...KGGYYYYYGK.....KGYYGGGK..",
    "...KGGGGYYYGK.....KGGGKKK...",
    "....KKKKGGGGK......KKK......",
    "........KKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = t;
    const hide = Math.min(1, Math.max(0, (k - 8) / 21), Math.max(0, (55 - k) / 18));
    const edge = Math.round((1 - hide) * (hood.rows.length + 5)) - 3;
    hood.rows.forEach((row, j) => {
      if (j > edge + 2) return;
      for (let i = 0; i < row.length; i++) {
        const u = edge + ((i + t) % 4) - 1;
        if (j > u || row[i] === ".") continue;
        dot(hood.x + i, hood.y + j, j === u && hide > 0 ? "d" : row[i]);
      }
    });
    const blink = Math.round(eyes.rows.length * (1 - hide * .62));
    for (let j = 0; j < blink; j++) {
      const row = eyes.rows[Math.floor(j * eyes.rows.length / blink)];
      for (let i = 0; i < row.length; i++) dot(eyes.x + i, 25 - Math.floor(blink / 2) + j, row[i]);
    }
    return canvas;
  };
})();
return stealth_16bit;
},
function(){
const scanpay_16bit = (() => {
  // かざして支払う　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", V: "#154336", N: "#237942", L: "#adec55",
    Q: "#0b5263", Z: "#10959a", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const reader = { x: 2, y: 7, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKbbbbbbbbbbbbbbbbbbbbbbbbKKK...",
    "..KKKbcbbbbbbbbbbbbbbbbbbbbccbbKKK..",
    ".KKKbcbbbbbbbbbbbbbbbbbbbbbbccbbKKK.",
    "KKKbcbccZZZZZZZZZZZZZZZZZZccbccbbKKK",
    "KKDcbbcZdddddddddddddddddZZcbbccbDKK",
    "KKDDbbQdQQQQQQQQQQQQQQQQQQZQbbDcbDKK",
    "KKDDbbQdQQQQQQQOOOOOQQQQQQZQbbDcbDKK",
    "KKDDbbQdQQQQQGYYYGGGOQQQQQZQbbDcbDKK",
    "KKDDbbQdQQQQGYYYYYGGGOQQQQZQbbDcbDKK",
    "KKDDbbQdQQQQYYFFFYYGGOOQQQZQbbDcbDKK",
    "KKDDbbQdQQQGGYFFFYGGGGOQQQZQbbDcbDKK",
    "KKDDbbQdQQQGGGYYYGGGGGOHQQZQbbDcbDKK",
    "KKDDbbQdQQQGGGGGGGGGGGOHQQZQbbDcbDKK",
    "KKDDbbQdQQQHGGGGGGGGGOOHQQZQbbDcbDKK",
    "KKDDbbQdQQQQGGGGGGGGGOHQQQZQbbDcbDKK",
    "KKDDbbQdQQQQHGGGGGGGOHHQQQZQbbDcbDKK",
    "KKDDbbQdQQQQQHHOOOOOHHQQQQZQbbDcbDKK",
    "KKDDbbQdQQQQQQHHHHHHHQQQQQZQbbDcbDKK",
    "KKDDbbQZddddddddHHHddddddZZQbbDcbDKK",
    "KKDDbbcQZZZZZZZZZZZZZZZZZZQcbbDcbDKK",
    "KKDDbbccQQQQQQQQQQQQQQQQQQccbbDcbDKK",
    "KKDDbbccccccccccccccccccccccbbDcbDKK",
    "KKDDbbccccccccccccccccccccccbbDcbDKK",
    "KKDDbbcccDBDccccDBDccccDBDccbbDcbDKK",
    "KKDDbbccDBBBDccDBBBDccDBBBDcbbDcbDKK",
    "KKDDbbccDDBDDccDDBDDccDDBDDcbbDcbDKK",
    "KKDDbbcccDDDccccDDDccccDDDccbbDcbDKK",
    "KKDDbbccccccccccccccccccccccbbDcbDKK",
    "KKDDbbcccDBDccccDBDccccVNVccbbDcbDKK",
    "KKDDbbccDBBBDccDBBBDccVNNNVcbbDcbDKK",
    "KKDDbbccDDBDDccDDBDDccVVNVVcbbDcbDKK",
    "KKDDbbcccDDDccccDDDccccVVVccbbDcbDKK",
    "KKDDDbbbbbbbbbbbbbbbbbbbbbbbbDDcbDKK",
    "KKDcDDbbbbbbbbbbbbbbbbbbbbbbDDccbDKK",
    "KKDccDDbbbbbbbbbbbbbbbbbbbbDDcccbDKK",
    "KKDcccDDDDDDDDDDDDDDDDDDDDDDccccbDKK",
    "KKDbcccDDDDDDDDDDDDDDDDDDDDDcccbbDKK",
    "KKKDbccDDDDDDDDDDDDDDDDDDDDDccbbDKKK",
    ".KKKDbcccccccccccccccccccccccbbDKKK.",
    "..KKKDbbbbbbbbbbbbbbbbbbbbbbbbDKKK..",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const card = { x: 24, y: -1, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KSSSSSSSSSSSSSSSSSSSSSSSSK...",
    "..KSWWWWWWWWWWCCCCCCCCCCCCCCSK..",
    ".KSAWWWWWWWWWWWWWWWWWWWWWWWASSK.",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWWWJOOOOJWWWWWWWWWWWWWWWASBK",
    "KBAWWWJYYYOYYJWWWWWWWWWWWWWWASBK",
    "KBAWWWJOOOOOOJWWWWWWWWWWWWWWASBK",
    "KBAWWWJOGGOOOJWWWWWWWWWWWWWWASBK",
    "KBAWWWJJOOOOJJWWWWWWWWWWWWWWASBK",
    "KBAWWWWJJJJJJWWWWWWWWWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWCCCCCCCCCWWASBK",
    "KBAAWWWWWWWWWWWWWWWWWWWWWWWAASBK",
    "KBSAAAAAAAAAAAAAAAAAAAAAAAAASSBK",
    ".KBSAAAAAAAAAAAAAAAAAAAAAAASSBK.",
    "..KBSSSSSSSSSSSSSSSSSSSSSSSSBK..",
    "...KBBBBBBBBBBBBBBBBBBBBBBBBK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const waves = { x: -1, y: -1, rows: [
    ".KKKK.......",
    "KnnnnKKK....",
    "KnnnnnnnK...",
    ".KKQnnnnnK..",
    "...KKKQnnK..",
    "......KnnnK.",
    ".......KnnK.",
    ".......KnnQK",
    ".......KnnQK",
    "........KQQK",
    ".........KK."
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
    const k = (t + 23) % 60;
    const approach = Math.min(1, Math.max(0, (k - 3) / 13), Math.max(0, (51 - k) / 14));
    tilt(reader, 19, 21, .14);
    if (k >= 30 && k <= 54) {
      disk(19, 21, 5, "N");
      disk(19, 20, 4, "L");
      dot(17, 19, "W");
    }
    tilt(card, 40, 10, -.21, -Math.round(3 * approach), Math.round(6 * approach));
    for (let i = 0; i < 3; i++) {
      if (k > 12 + i * 4 && k < 36) paint(waves, 17 + 3 * i, 14 - 3 * i);
    }
    return canvas;
  };
})();
return scanpay_16bit;
}
]);
