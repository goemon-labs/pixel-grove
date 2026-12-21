window.pixelBatch("381-16bit",[
function(){
const diva_16bit = (() => {
  // 星の歌姫　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", P: "#ff8980",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    Q: "#0b5263", Z: "#10959a", X: "#3bd7bf", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", m: "#981859",
    r: "#de4180", p: "#ff90b5", u: "#ffcedc", s: "#f39964",
    t: "#ffdab3"
  };

  const hair = { x: -3, y: 8, rows: [
    ".......KK.........",
    "......KMMKK.......",
    ".....KMMMMMKK.....",
    "....KMMrrMMMMKK...",
    "....KMrppprrMMMK..",
    "...KMMrpppppprMK..",
    "..KMMrruupppprMK..",
    "..KMrrruupppprMMK.",
    "..KMrrpuupppprMMK.",
    "..KMrrpuupppprMMK.",
    "..KMMruuupppprrMK.",
    "..KMMruuppppprrMK.",
    "..KMMruupppprrrMK.",
    "...KMruupppprrrMMK",
    "...KMrrppppprrrMMK",
    "...KMrrppppprrMMMK",
    "...KMMrppppprrMMK.",
    "...KMMrrpppprMMK..",
    "...KMMrrppppMMK...",
    "...KMMrrppprMK....",
    "...KMrrrpprMK.....",
    "..KMMrrpprMKK.....",
    "..KMrrrprrMMMK....",
    ".KMMrrprrrrrMMK...",
    ".KMrrrrrrrrMMK....",
    "KMMMrrrrrrMMK.....",
    ".KMMMMrrMMMK......",
    "..KKMMMMMKK.......",
    "....KKMMK.........",
    "......KK.........."
  ] };

  const second = { x: 32, y: 9, rows: [
    ".....KKKK.........",
    ".KKKKMMMMK........",
    "KMMMMMrrrMK.......",
    "KMMrrrrrrrMK......",
    ".KMrrrrrrrMMK.....",
    ".KMMrrpprrrMMK....",
    ".KMMrrppprrrMMK...",
    ".KMMMrrppprrMMMK..",
    "..KMMrrrpprrrMMK..",
    "..KMMrrrppprrMMK..",
    "..KMMMrrrpppMMK...",
    "...KMMrrrrppMMK...",
    "...KMMMrrrrrMMK...",
    "...KMMMrrrrrMMK...",
    "...KMMMrrrrMMK....",
    "....KMMrrrrMMK....",
    "....KMMMrrrrMK....",
    "....KMMMrrrrMMK...",
    ".....KMMrrrrrMMK..",
    ".....KMMrrrrrMMK..",
    ".....KMMMrrrrrMMK.",
    ".....KMMMrrrrMMMMK",
    "......KMMrrMMMMMK.",
    "......KMMMMMMMMK..",
    ".......KMMMMMKK...",
    "........KKMMK.....",
    "..........KK......"
  ] };

  const starlet = { x: 1, y: -1, rows: [
    ".......................KKK..............",
    "...................KKKKmmmKK............",
    "..............KKKKKmmmmrrmmmKK..........",
    ".........K..KKpmmmmmrrrrrrrmmmKK........",
    "........KOKKmmmmrrrrrrrpppprrmmmKK......",
    "........KYOmmmrrrrppppppppppprrmmmK.....",
    ".......KOYOmmrrrrppuuppppppppprrrmmK....",
    ".......KOYYOrrrppuuuupppppppppprrrmK....",
    ".KKKKKKOYYYOrrpuuuuuppppppprrpppprrmK...",
    "KOOOOOOOYYYYOOOOOOOpprpppprrrmrrpprmmK..",
    ".KOYYYYYYYYYYYYYYOpprrppprrrmmrrrrrrmmK.",
    "..KOYYYYYYYYYYYYOpprrrmprrrmmmmrrrrrmmK.",
    "...KOYYYYYYYYYYppprrrmmrrrmmmtmrrrrrrmmK",
    "....KOOYYYYYYOppprrrmmmmrmmmtttmrrrmmmK.",
    "....KOOYYYYYYOpprrrmmtmmmmmttttmmmmmmsMK",
    "....KOYYYOYYYYrrrmmmttttmmttttttmmmttsMK",
    "...KOOYOOpOOYYOrmmmtKKKtttttttttKKttttsK",
    "...KOOOmrprrOOOmmmtKKWWKtttttttKWWKtttsK",
    "...KOKMmrrrrrrOmmttKKWWKtttttttKWWKtttsK",
    "....K.KmrrrrrrmmtttKKKKKtttttttKKKKtttsK",
    "......KmrrrrrrmttttKKKKKtttttttKZZKtttsK",
    "......KmmrrrrmmttttKZZZKttttttttKKtttsK.",
    "......KmmmrrrmmtttttKKKttttttttttttttsK.",
    ".......KmmmrmmmtPPPPPttttttMttttttttssK.",
    "........KMmmmmstPPPPPtttttMMMtttttttsK..",
    ".........KMmmmrstttttttttMMMMMtttttsK...",
    "..........KMMmrsstttttttttPPPtttttssK...",
    "...........KMMMMrstttttttttMtttttsKK....",
    "............KKMMMMssttGGGttttttssK......",
    ".............KbcMMMMsYYYGGttsssbK.......",
    "............KCCCCWWWHYYYGGHscccbbK......",
    "...........KCCCCCcWWHYYYGGHcccccbaK.....",
    "..........KCCCCCCccWHHGGGHHcccccbaK.....",
    "........KKCCCCCCCcccWHHHHHccccccbaK.....",
    "....KKKKCCCCCCCCcccccWHHHcccccccbaK.....",
    "...KtttCCCCCCCCcccccccWWWcccccccbaK.....",
    "..KtttttCCCCCCcccccccccWccccccccbaK.....",
    ".KtttttttCCCCbcccccccccccccccccbbaK.....",
    "KHtttttttHCKKabcccccccccccccccbbaK......",
    "KHtttttttHK..KabbbbbbbbbbbbbbbbaK.......",
    "KHHtttttHHK...KaaaaaaaaaaaaaaaaK........",
    ".KHHtttHHK...KKKKKKKKKKKKKKKKKKKK.......",
    "..KHHHHHK...KZZZZZZK......KZZZZZZK......",
    "...KHHHK...KZddddddZK....KZddddddZK.....",
    "....KKK...KQXXXXXXXZQK..KQXXXXXXXZQK....",
    "..........KQWWWWWWWZQK..KQWWWWWWWZQK....",
    "..........KQWWWWWWWZQK..KQWWWWWWWZQK....",
    "..........KQXXXXXXXZQK..KQXXXXXXXZQK....",
    "..........KQXXXXXXXZQK..KQXXXXXXXZQK....",
    "..........KQXXXXXXXZQK..KQXXXXXXXZQK....",
    "..........KQXXXXXXXZQK..KQZXXXXXZZQK....",
    "..........KQZXXXXXZZQK...KQZZZZZZQK.....",
    "...........KQZZZZZZQK.....KQQQQQQK......",
    "............KQQQQQQK.......KKKKKK.......",
    ".............KKKKKK....................."
  ] };

  const skirt = { x: 6, y: 33, rows: [
    "........KKKKKKKKKKKKKKKKKKK.........",
    ".......KcYYYYYYYYYYYYYYYYYcK........",
    "......KQcYYYYYYYYYYYYYYYYYdcK.......",
    ".....KQcdddddddddddddddddddcQK......",
    "....KQQcdddddddcddddddddddddcQK.....",
    "....KQccddddddcddddddccdddddccQK....",
    "...KQCcddddddccddddddccddddddccK....",
    "..KQCccdddcccccddddddccccccccccQK...",
    ".KQQCccccccCCCcccccccCCCCCCcccccQK..",
    "KQQCcccCCCCCCCCCcccCCCCCCCCCCCCCCQK.",
    ".KQQCCCCCCCCQQQCCCCCCCCQQCCCCCCCQQQK",
    "..KKQQCCQQQQQQQQQQCCCQQQKQQCCCQQQQK.",
    "....KQQQQQQQKKKQQQQQQQKK.KKQQQQQKK..",
    ".....KKQQKKK...KKKQQKK.....KKQKK....",
    ".......KK.........KK.........K......"
  ] };

  const mic = { x: 29, y: 18, rows: [
    "......KKK...........",
    "...KKKBBBKK.........",
    "..KAAAAAAABK........",
    "..KACWWCCABBK.......",
    ".KAACWWCCABBK.......",
    ".KAACCCCBBABDK......",
    ".KAAAABBAAABDK......",
    ".KDABBAAAABBDK......",
    "..KBAAAAAABDK.......",
    "..KDDDBBBDDDDK......",
    "...KDDDDDDDDDK......",
    "....KKDDDAAtttK.....",
    ".KKKKKKKKDtttttK....",
    "KZZZZZKKKtttttttK...",
    "KZZZZZZZHtttttttHK..",
    "KZZZZZZZHtttttttHK..",
    "KZZZZZZZHHtttttHHK..",
    ".KKZZZZZZHHtttHHDDK.",
    "...KKKKZZZHHHHHADDK.",
    ".......KKKKHHHAAADDK",
    "...........KKKDAADDK",
    ".............KDDDDDK",
    "..............KDDDDK",
    "...............KKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 12;
    const bounce = Math.round(1.5 * Math.cos(a));
    bend(hair, (j, y) => .17 * (y - 12) * Math.sin(a), bounce);
    bend(second, (j, y) => -.14 * (y - 12) * Math.sin(a), bounce);
    paint(starlet, 0, bounce);
    paint(skirt, 0, bounce + Math.round(Math.sin(a)));
    const sing = Math.max(0, Math.min(1, (t - 8) / 5, (43 - t) / 5));
    paint(mic, Math.round(4 - 6 * sing), bounce + Math.round(7 - 7 * sing));
    if (sing > .5) disk(28, 24 + bounce, 2 + Math.round(Math.sin(a * 2)), "M");
    return canvas;
  };
})();
return diva_16bit;
},
function(){
const onimask_16bit = (() => {
  // 呪いの仮面　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", f: "#49266a",
    g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff"
  };

  const cords = { x: -1, y: 14, rows: [
    ".........KKKKK.............................KKKKK.........",
    ".......KKDDDDDKK.........................KKDDDDDKK.......",
    "......KDDgggggDDK.......................KDDgggggDDK......",
    ".....KDgggggggggDK.....................KDgggggggggDK.....",
    "....KDggggKKKggggDK...................KDggggKKKggggDK....",
    "....KDggKK...KKggDK...................KDggKK...KKggDK....",
    "...KDggK.......KggDK.................KDggK.......KggDK...",
    "...KDggK.......KggDK.................KDggK.......KggDK...",
    "...KDggK.......KggDK.................KDggK.......KggDK...",
    "....KDggKK...KKggDK...................KDggKK...KKggDK....",
    "....KDggggKKKggggDK...................KDggggKKKggggDK....",
    ".....KDggghihffgDK.....................KDgggggghhhffK....",
    "......KDDhihhffDK.......................KDDggggihhffK....",
    ".......KKhihhffK.........................KKDDDDihhhffK...",
    ".......KhihhfffK...........................KKKKhihhffK...",
    ".......KhihhfffK..............................KfihhhffK..",
    "......KhihhfffK...............................KfhihhffK..",
    ".....KhihhhfffK................................KfihfffK..",
    ".....KhihhfffK.................................KJOOOOJfK.",
    "...KKfihhffffK................................KJYYYYYYJK.",
    "..KJOOOOJfffK.................................KJOGGGOOJK.",
    ".KJYYYYYYJfK..................................KJJOOOOJJK.",
    ".KJOGGGOOJfK.................................KffJJJJJJfK.",
    ".KJJOOOOJJfK................................KffffhhhhffK.",
    ".KfJJJJJJfffK...............................KfffhhhhhhffK",
    ".KffhhhhhhfffK..............................KfffhhhhhhffK",
    ".KffhhhhhhfffK.............................KfffhhhhhhfffK",
    ".KfhhhhhhhfffK.............................KffhhhhfhfffK.",
    ".KfhhhhhhhhffK.............................KfhhhhffffffK.",
    "KffhhhhhhhhffK.............................KfffhhfffffK..",
    "KffhhhhhffhffK............................KffffffffKKfK..",
    "KffhfhhffffffK............................KffKfffffK.K...",
    "KfffffhffffffK.............................KK.KKffK......",
    "KffKffffKKfffK..................................KK.......",
    ".KK.KfffK.KKfK...........................................",
    ".....KfK....K............................................",
    "......K.................................................."
  ] };

  const mask = { x: 5, y: -2, rows: [
    "..KKK.....................................",
    ".KKKKK...............................KKK..",
    ".KKSKKK.............................KKKKK.",
    ".KKSSKK.............................KKAKK.",
    ".KKSWKKK...........................KKKAKK.",
    ".KKSWWKKK..........................KKAWKK.",
    ".KKSWWSKK.........................KKKAWKK.",
    ".KKSWWWKKK........................KKAWWKKK",
    ".KKSSWWSKKK........KKKKKKK.......KKKAWWAKK",
    ".KKSSWWWKKKKKKKKKKKKKKKKKKKKKK..KKKAWWWAKK",
    ".KKSSWWWSSKKKKKKKKKKHHHHHKKKKKKKKKAAWWAAKK",
    ".KKSSWWWWSSSKHHHHHHGGGGGGGGHHKKKKAAWWWAAKK",
    ".KKSSSWWWWWSSSGGGGGGGGGMMMMGGGHHAAWWWWAAKK",
    ".KKSSSSWWWWWWSSSGMMMMMMEEEMMMGGAWWWWWWAAKK",
    ".KKKSSSWWWWWWWWSSSEEEEEERRREMMAWWWWWWAAKKK",
    "..KKKSSSWWWWWSSSSERRRRRGGGRRRAWWWWWWAAAKK.",
    "...KKKSSSWWSSSSRRRRRRRYYYGGRRRAAWWWAAAKKK.",
    "..KKKHGGSSSSSERRRRRRRHYYYGGHRRRRAAAAAHKKK.",
    ".KKKHGGGMSSMERRRRRRRRHYYYGGHRRRRRAAAAGHKK.",
    "KKKHGGGMMMEERRRRRRRRRHHGGGHHRRRRRRRGGGHKKK",
    "KKHGGGMMMEEGGGRRRRRRRRHHHHHRRRRRRRGGGGHHKK",
    "KKHGGMMMEEEGGGGGRRRRRRRHHHRRRRRRRGGGEKGHKK",
    "KKKHGMMEEERRRGGGGGRRRRRRRRRRRRRGGGGRKKGHKK",
    ".KKHGGMEERKKRRRGGGGGGRRRRRRRRRGGGGKKKKGHKK",
    ".KKHGGMMEERKKKKRRGGGGGGRRRPRRGGGRKKKKKMHKK",
    ".KKHGGMMEERKKKKKKKKRGGGGGRPRGGGRKKKKKKMHKK",
    ".KKKHGGMEEERKKKKKKKKKKGGGPPPGGKKKKKKKEMHKK",
    "..KKHGGMEEERKKKKKKKKKKKKRPPPRKKKKKKKKEHHKK",
    "..KKHGGMMEEERKKKKKKKKKKKRPPPPKKKKKKKKMHKKK",
    "..KKKGGGMEEEEKKKKKKKKKKKPPPPPEKKKKKKKGHKK.",
    "...KKHGGMEEEEEKKKKKKKKKEPPPPPPKKKKKKKGHKK.",
    "...KKHGGGEEEEEKKKKKKKKKPPPPPPPEKKKKEMGHKK.",
    "...KKKGGGMEEEEEEEEKKKKKPPPPPPPPKKEEMGHHKK.",
    "....KKGGGMEEEEEEEEEEEEEEPPPPPPPEEEKKGHHKK.",
    "....KKHGGGEEEEKKEEEEEEEEEPPPEEEEKWWKGHHKK.",
    "....KKHGGGMEEEEKKKEEEEEEEEEEEEKWWWWGGHKKK.",
    "....KKKHGGMMEEEKFFFKKEEEEEEEKWWWWWKGHHKK..",
    ".....KKHGGGMMEEEKFFFFFKEEEKKKWWWWWGGHKKK..",
    ".....KKKHGGMMMEEKFFFFFKKKKKKKKWWWKGHHKK...",
    "......KKHHGMMMMEEKFFFFKKKKKKKKWWWGGHKKK...",
    "......KKKHHGMMMMEKFFFFKKKKKKKKKWKGHHKK....",
    ".......KKKHGMMMMMEKFFKKRRRRRKKKWGGHKKK....",
    "........KKKHGMMMMMEFFKKRRRRRKKMMGHHKK.....",
    ".........KKHHGGMMMMEFKKKKKKKMMMGGHKKK.....",
    ".........KKKHHGGGMMMMMMKKKMMMMMGHHKK......",
    "..........KKKHGGGGGMMMMMMMMMMMGGHKKK......",
    "...........KKHHGGGGGGMMMMMMMGGGHHKK.......",
    "...........KKKHHHGGGGGGMMGGGGGHHKKK.......",
    "............KKKKHHHGGGGGGGGGGHHKKK........",
    ".............KKKKKHHHHGGGGGHHKKKK.........",
    "...............KKKKKKHHHGGHKKKKK..........",
    ".................KKKKKKHHKKKKK............",
    "....................KKKKKKKK..............",
    "......................KKKK................"
  ] };

  const glow = { x: 18, y: 22, rows: [
    ".......................G",
    ".....................GGG",
    "GG..................GGG.",
    ".GGGGG............GYYYG.",
    "..GGYYGGG........GGYYY..",
    "..GGYYYYG.........GGGG..",
    "...GGYYYG.........GG....",
    "......GGG..............."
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
    const a = t * Math.PI / 24;
    const y = Math.round(1.4 * Math.sin(a));
    bend(cords, (j, v) => Math.max(0, v - 22) * .15 * Math.cos(a * 2 + v / 10), -y);
    paint(mask, 0, y);
    if (Math.cos(a) > -.6) {
      paint(glow, 0, y);
      if (Math.cos(a) > .65) {
        shine(23, 27 + y, 1);
        shine(38, 25 + y, 1);
      }
    }
    return canvas;
  };
})();
return onimask_16bit;
},
function(){
const pelican_16bit = (() => {
  // 海辺のペリカン　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", P: "#ff8980",
    H: "#733828", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", Z: "#10959a", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const body = { x: -2, y: 0, rows: [
    "......................KKKKKKK...........",
    "...................KKKKKKKKKKKKK........",
    "..................KKKKKAAAAAKKKKK.......",
    ".................KKKCCCCCCCCCAAKKK......",
    "................KKKCCCCCCCCCCCAAKKK.....",
    "...............KKKCWWWWWWWCCCCCAAKKK....",
    "..............KKKCWWWWWWWWWCCCCCAAKK....",
    "..............KKCCWWWWWWWWWYYYCCCAKKK...",
    "..............KKCWWWWWWWWYYYYYYYCAAKK...",
    ".............KKKCCWWWWWWYYYYKKKYYAAKKK..",
    ".............KKSCCWWWWWWYYYKKWWKYAASKK..",
    ".............KKSCCCWWWWYYYYKKWWKYYASKK..",
    ".............KKSCCCCCCCYYYYKKKKKYYASKK..",
    ".............KKSCCCCCCCYYYYKKKKKYYASKK..",
    ".............KKSACCCCCCCYYYKZZZKYAASKK..",
    ".............KKKSACCCCCCYYYYKKKYYASKKK..",
    "..............KKSAACCCCPPPPYYYYYAASKK...",
    "..............KKKSAACCCPPPPYYYAAASKKK...",
    "...............KKSSAAAAAAAAAAAAASSKK....",
    "...............KKKSSAAAAAAAAAAASSKKK....",
    "................KKCSSSSAAAAASSSSKKK.....",
    "..............KKKKCCCSSSSSSSSSCCKK......",
    "...........KKKKKKKCCCCCSSSSSWWCCKK......",
    "...KKKK.KKKKKKKSSSCCCCCCWWWWWWCCKK......",
    "..KKKKKKKKKKAAAAAAACCCCCWWWWWWCCKK......",
    "..KKBBKKKAAACCCCCCCCCCCCWWWWWWCCKKK.....",
    "..KKBBBAAACCSSSSSSSCCCCCWWWWWWCCCKK.....",
    "..KKBBAASSAAAACCAAASSSSCWWWWWWWCCKKK....",
    "..KKKASAAAACCCCCCCAAAASSSWWWWWWCCCKK....",
    "..KKASAACCCCCCCCCCCCAAASSSWWWWWWCCKKK...",
    "..KKSACCCCCCCCCCCCCCCCAASSSWWWWWCCCKKK..",
    ".KKKAAAACCCCCCCCCCCCCCCCASSWWWWWWCCCKK..",
    ".KKBAAAAAAACCCCCCCCCCCCCCSSBWWWWWCCCKKK.",
    ".KKBAAAAAAAACCCCCCCCCCCCASSBWWWWWWCCCKK.",
    ".KKBSAAAAAACCCCCCCCCCCCASSSBWWWWWWCCCKKK",
    ".KKBBSAAAAAAAACCCCCCCCASSSBWWWWWWWWCCCKK",
    "KKKKBBSAAAAAAAAAAACCCASSSBBWWWWWWWCCCKKK",
    "KKBBBBBBSSAAAAAAAAASSSSBBBWWWWWWCCCCKKK.",
    "KKKKBBSBBBBBSSSSSSSBBBBBCCCWWWCCCCCKKK..",
    ".KKKKBBSSBBBBBBBBBBBBBCCCCCWCCCCCCCKK...",
    "...KKKBBSSSSABBBBBAAAAASCCCCCCCCCCKKK...",
    "....KKKBBBSSSSSSSSSSSSSSSSSCCCCCCKKK....",
    "....KKKKBBBBSSSSSSSSSSSSSSSBBBCCKKKK....",
    "...KKKOOOOBBBBBSSSSSSSSSBBBBBOOOOOKKK...",
    "..KKKOOOOOTTBBBBBBBBBBBBBBBTTTTTTOOKKK..",
    "..KKOOOOOOTTTTTTBBBBBBBOOTTTTTTTTOOOKK..",
    "..KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKK..",
    "...KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKK...",
    "....KKKKKKOOOOOOOKKKKKKKKOOOOOKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    ".........KKKKKKKKK......KKKKKKK........."
  ] };

  const bag = { x: 25, y: 18, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KHMMMMMMMMMMMMMMMMMMMMMMMMMMK",
    "KHMMMMMMMMMMMMMMMMMMMMMMMMMMK",
    ".KOOGGGGGGGGGGGGGGGGGGGGGOOHK",
    ".KHOOGGGGGGGGGGGGGGGGGGGOOOHK",
    ".KHOOGYYYGGGGGGGGGGGGGGOOOHK.",
    "..KHOOYYYYYGGGGGGGGGGGOOOOHK.",
    "..KHOOOGYYYYYGGGGGGGGOOOOHHK.",
    "..KHOOOOGGYYYYYGGGGOOOOOHHK..",
    "...KHOOOGGGGYYYGGGOOOOOHHK...",
    "...KHOOOOGGGGGGGGOOOOOHHK....",
    "....KHOOOOOOGGGGOOOOHHHK.....",
    ".....KHHOOOOOOOOOOOHHKK......",
    "......KKHHOOOOOOOOHHK........",
    "........KHHHHHHHHHHK.........",
    ".........KKKKKKKKKK.........."
  ] };

  const bill = { x: 26, y: 12, rows: [
    ".....KKKKKKK..................",
    ".KKKKHHHHHHHKKKKKKKK..........",
    "KHHHHHHGGGGGGGHHHHHHKKKKK.....",
    "KHGGGGYYYYYYYGGGGGGGHHHHHK....",
    "KHHGGGYYYYYYYYYYYYYGGGGGHHKK..",
    ".KHHGGGGGGGGYYYYYYYGGGGGGGHHK.",
    ".KHHHGGGGGGGGGGGGGGGGGGGGGGGHK",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKHHHK.",
    ".........................KHK..",
    "..........................K..."
  ] };

  const fish = { x: 34, y: 10, rows: [
    ".K.....KKKKKK.....",
    "KaK..KKcccccbKK...",
    "KaaKKccddddcccbK..",
    "KaaacccddddccKcbK.",
    "KaaaccccccccKKKbaK",
    ".KaacccccccccKcbaK",
    ".KaaacccccccccbaaK",
    ".KaaaaacnnnnnnaaK.",
    ".KaaaaaannnnnnaK..",
    ".KaaKKKKKaaaKKK...",
    "..KK.....KKK......"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 12) % 60;
    const open = Math.min(1, Math.max(0, k / 10), Math.max(0, (31 - k) / 7));
    const gulp = Math.max(0, Math.min(1, (k - 23) / 7, (47 - k) / 12));
    paint(body);
    const h = Math.round(13 + 8 * gulp + 3 * open);
    for (let j = 0; j < h; j++) {
      const row = bag.rows[Math.floor(j * bag.rows.length / h)];
      for (let i = 0; i < row.length; i++) dot(bag.x + i, 18 + j, row[i]);
    }
    if (k < 27) {
      const u = Math.min(1, k / 24);
      tilt(fish, 44, 15, u * .52, 5 - Math.round(11 * u), Math.round(-12 + 17 * u));
    }
    tilt(bill, 28, 17, -.56 * open);
    return canvas;
  };
})();
return pelican_16bit;
},
function(){
const rapier_16bit = (() => {
  // 薔薇のレイピア　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", G: "#ffbf2f", Y: "#fff28a", V: "#154336",
    N: "#237942", U: "#4db349"
  };

  const blade = { x: -1, y: 1, rows: [
    ".................................................KK.",
    "...............................................KKBBK",
    ".............................................KKBBCK.",
    "...........................................KKBBCCBK.",
    ".........................................KKBBCCCBK..",
    "........................................KBBACCCBBK..",
    ".......................................KBBACCCBBK...",
    "......................................KBBAWWCBBBK...",
    ".....................................KBBAWWWSBBK....",
    "....................................KBBAWWWSBBBK....",
    "...................................KBBAWWWSBBBK.....",
    "..................................KBBAWWWSBBBK......",
    ".................................KBBAWWWSBBBK.......",
    "................................KBBAWWWSBBBK........",
    "...............................KBBAWWWSBBBK.........",
    "..............................KBBAWWWSBBBK..........",
    ".............................KBBAWWWSBBBK...........",
    "............................KBBAWWWSBBBK............",
    "...........................KBBCWWWSABBK.............",
    "..........................KBBCWWWSABBK..............",
    ".........................KBBCWWWSABBK...............",
    "...........KKKKKKK......KBBCWWWSABBK................",
    "........KKKGGGGGGGKKK..KBBCWWWSABBK.................",
    ".....KKKGGGGGGGGGGGGGKKBBCWWWSABBK..................",
    "....KVVGGGJGGYYHHGGGGGBBCWWWSABBK...................",
    "....KVVVVVVGGYYYHHHHGGGGWWWSABBK....................",
    "....KGVUVVVVVVYYYEEEEEGGWWSABBK.....................",
    "...KGGVUUVVVVVVPPPPPRREEGSABBK......................",
    "...KGGVVUUVVVVPPPPMRRRREEABBKKKKKK..................",
    "..KGGHHVUUUUVRPPPMPPPRRREENNNNNNNNK.................",
    "..KGGHKVVUUURRPPMRPPPRRRRENNNNNNNK..................",
    "..KGGHKKVVVURRRMMMMMMMRRREMNNNNNK...................",
    "..KHGGK.KKVVRRRMMRMRRRRRREMNNNNK....................",
    "...KGGHKKGGGMRRMMMRRRRRMEEMNNNK.....................",
    "...KHGGHGGGHHMRRMMMRRRMEEMNGGK......................",
    "....KGGGGGHHHMMRRMMMMMEEMMHGGGK.....................",
    "....KHHGGGGGKDMMMEMMMEMMMYYHGGK.....................",
    ".....KGHGGGGGGGMMMMMMMMMGYYYGGGK....................",
    ".....KGGHHHGGGGGGGMMMJJJGGYYYGGK....................",
    ".....KGGHKGHHHHHHHDKKKJJJGGYYGGK....................",
    ".....KGGHDGGGHHDDDK...KJJJGGGJGK....................",
    ".....KGGGHHGGGDDDK.....KJJJGGGJK....................",
    "....KKHGGHHHGGGDK.......KJJJGGGJK...................",
    "...KGGGGGGHHDGGGK........KJJJGGJK...................",
    "..KYYYGHGGGDDDGGK.......KKGJJJJJK...................",
    ".KYYEEEGHGGGGKKK.....KKKGGGGJJJJK...................",
    "KHGPPPRGGHGGGGGGKKKKKGGGGGGHKKKK....................",
    "KHGMRRRMGHHHGGGGGGGGGGGGGHHK........................",
    "KHHGRRRGHHGKHHHGGGGGGGHHHKK.........................",
    ".KHHGMGHHGGKKKKHHHHHHHKKK...........................",
    "..KHHHHHKKK....KKKKKKK..............................",
    "...KHHHK............................................",
    "....KKK............................................."
  ] };

  const petal = { x: 17, y: 34, rows: [
    ".KKKK.....",
    "KMMMMKKKK.",
    "KMRRPPPRMK",
    ".KMRPPPRMK",
    ".KMRRRRRMK",
    ".KMMRRRRMK",
    "..KMRRMMMK",
    "...KMMMKK.",
    "....KKK..."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const k = (t + 5) % 48;
    const thrust = Math.round(6 * Math.max(0, Math.min(1, (k - 10) / 3, (23 - k) / 8)));
    paint(blade, thrust, -thrust);
    if (k > 10 && k < 17) shine(47 + thrust, 4 - thrust, k === 13 ? 3 : 1);
    if (k >= 21 && k < 43) {
      const h = k - 21;
      tilt(petal, 22, 38, h / 6, Math.round(h * .65 + 3 * Math.sin(h / 3)), Math.round(h * .56));
    }
    return canvas;
  };
})();
return rapier_16bit;
},
function(){
const waffle_16bit = (() => {
  // バターのワッフル　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", f: "#49266a", h: "#9c6cfa", i: "#cbb7ff"
  };

  const waffle = { x: -2, y: 1, rows: [
    ".......................KKKKKKKKK.......................",
    "..................KKKKKKKKKKKKKKKKKKK..................",
    "...............KKKKKKKKKGGGGGGGKKKKKKKKK...............",
    ".............KKKKKKGGGGGGGGGGGGGGGGGKKKKKK.............",
    "...........KKKKKGGGGYYYYYYYGYYYYYYYGGGGKKKKK...........",
    ".........KKKKKGGGJJGYJJJJJJGYJJJJJJGYJGGGKKKKK.........",
    "........KKKKGGOOOOTGYJOOOOTGYJOOOOTGYJOOOGGKKKK........",
    ".......KKKOGGJOOOOTGYJOOOOTGYJOOOOTGYJOOOOGGOKKK.......",
    "......KKKGGGYJOOOOTGYJOOOOTGYJOOOOTGYJOOOOTGGGKKK......",
    ".....KKKGGTGYJTTTTTGYJTTTTTGYJTTTTTGYJTTTTTGYGGKKK.....",
    "....KKKGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGKKK....",
    "...KKKGGYYYGYYYYYYYGYYYYYYYGYYYYYYYGYYYYYYYGYYYGGKKK...",
    "...KKOGJJJJGYJJJJJJGYJJJJJJGYJJJJJJGYJJJJJJGYJJJGOKK...",
    "..KKKGGOOOTGYJOOOOTGYJOOOOTGYJOOOOTGYJOOOOTGYJOOGGKKK..",
    "..KKOGOOOOTGYJOOOOTGYJOOOOTGYJOOOOTGYJOOOOTGYJOOOGOKK..",
    ".KKKGGOOOOTGYJOOOOTGYJOOOOTGYJOOOOTGYJOOOOTGYJOOOGGKKK.",
    ".KKOGJTTTTTGYJTTTTTGYJTTTTTGYJTTTTTGYJTTTTTGYJTTTTGOKK.",
    ".KKOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOKK.",
    "KKKGGYYYYYYGYYYYYYYGYYYYYYYGYYYYYYYGYYYYYYYGYYYYYYGGKKK",
    "KKOGGJJJJJJGYJJJJJJGYJJJJJJGYJJJJJJGYJJJJJJGYJJJJJGGOKK",
    "KKOGYJOOOOTGYJOOOOTGYJOOOOTGYJOOOOTGYJOOOOTGYJOOOOTGOKK",
    "KKOGGJOOOOTGYJOOOOTGYJOOOOTGYJOOOOTGYJOOOOTGYJOOOOGGOKK",
    "KKOGGJOOOOTGYJOOOOTGYJOOOOTGYJOOOOTGYJOOOOTGYJOOOOGGOKK",
    "KKOOGJTTTTTGYJTTTTTGYJTTTTTGYJTTTTTGYJTTTTTGYJTTTTGOOKK",
    "KKJOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOJKK",
    "KKJOGGYYYYYGYYYYYYYGYYYYYYYGYYYYYYYGYYYYYYYGYYYYYGGOJKK",
    "KKJOOGJJJJJGYJJJJJJGYJJJJJJGYJJJJJJGYJJJJJJGYJJJJGOOJKK",
    "KKHJOGGOOOTGYJOOOOTGYJOOOOTGYJOOOOTGYJOOOOTGYJOOGGOJHKK",
    "KKHJOOGOOOTGYJOOOOTGYJOOOOTGYJOOOOTGYJOOOOTGYJOOGOOJHKK",
    "KKKJJOGGOOTGYJOOOOTGYJOOOOTGYJOOOOTGYJOOOOTGYJOGGOJJKKK",
    ".KKJJOOGGTTGYJTTTTTGYJTTTTTGYJTTTTTGYJTTTTTGYJGGOOJJKK.",
    ".KKHJJOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOJJHKK.",
    ".KKHJJJOOGGGYYYYYYYGYYYYYYYGYYYYYYYGYYYYYYYGGGOOJJJHKK.",
    ".KKKHJJJOOOGGJJJJJJGYJJJJJJGYJJJJJJGYJJJJJGGOOOJJJHKKK.",
    "..KKHHJJJOOOGGOOOOTGYJOOOOTGYJOOOOTGYJOOOGGOOOJJJHHKK..",
    "..KKKHJJTTOOOOGGGOTGYJOOOOTGYJOOOOTGYJGGGOOOOJJJJHKKK..",
    "...KKKHJTTTTOOOOGGGGYJOOOOTGYJOOOOTGGGGOOOOJJJJJHKKK...",
    "....KKHHJTTTTJOOOOOGGGGGGGGGGGGGGGGGOOOOOJJJJJJHHKK....",
    "....KKKHHJJTTTTJOOOOOOOOGGGGGGGOOOOOOOOJJJJJJJHHKKK....",
    ".....KKKHHHJTTTTJJJOOOOOOOOOOOOOOOOOJJJJJJJJHHHKKK.....",
    "......KKKHHHJJTTJJJJJJJJOOOOOOOJJJJJJJJJJJJHHHKKK......",
    ".......KKKKHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHKKKK.......",
    "........KKKKHHHHJJJJJJGGGGGGGJJJJJJJJJJHHHHKKKK........",
    "..........KKKKHHHHHJJJJJJJJJJJJJJJJJHHHHHKKKK..........",
    "...........KKKKKHHHHHHHHJJJJJJJHHHHHHHHKKKKK...........",
    ".............KKKKKKHHHHHHHHHHHHHHHHHKKKKKK.............",
    "...............KKKKKKKKKHHHHHHHKKKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKKKK..................",
    ".......................KKKKKKKKK......................."
  ] };

  const berries = { x: 30, y: 4, rows: [
    ".....KKKKK............",
    "...KKbbbbbK...........",
    "..KchhhfffbK..........",
    ".KchhhfffffbK.........",
    ".KhhhffiiiffbK........",
    "KcchhfffffffbKKKK.....",
    "KccchfffffffbbbbbK....",
    "KcccccffffchhhcccbK...",
    "KacccccffchhhhhcccbK..",
    ".KccccccchhCCChhfcbbK.",
    ".KaccccccchCCChfffcbK.",
    "..KaabbbccchhhfffffbaK",
    "...KaaaacccccccfffcbaK",
    "....KKaaacccccccfcbbaK",
    "......KKKcccccccccbaK.",
    "........KacccccccbaaK.",
    ".........KaabbbbbaaK..",
    "..........KaaaaaaaK...",
    "...........KKaaaKK....",
    ".............KKK......"
  ] };

  const butter = { x: 12, y: 10, rows: [
    "..............HHHH......",
    ".........HHHHHYYYGH.....",
    "....HHHHHYYYYYYYYYGH....",
    ".HHHYYYYYYFFFFYYYYGH....",
    "HYYYYYFFFFFFFFYYYYYGH...",
    "HYYFFFFFFFFYYYYYYYYGH...",
    "HOYIFFFYYYYYYYYYYYYYGH..",
    "HOYIYYYYYYYYYYYYYYYYGH..",
    "HOYYIYYYYYYYYYYYYYYYYGH.",
    "HOOYIYYYYYYYYYYYYYYYYGH.",
    "HOOYIYYYYYYYYYYYYYYYYYGH",
    "HOOGYIYYYYYYYYYYYYYYYYGH",
    "HOOGYIYYYYYYYYYYYYYYGGH.",
    "HOOOYYYYYYYYYYYYGGGGGOH.",
    "HOOOGYYYYYYYGGGGGGGGOH..",
    ".HOOGYYYGGGGGGGGGOOOOH..",
    "..HOOGGGGGGGGOOOOOOOH...",
    "..HOOGGGOOOOOOOOOHHH....",
    "...HOOOOOOOOOHHHH.......",
    "....HOOOHHHHH...........",
    ".....HHH................"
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = (t + 25) % 72;
    const melt = Math.min(1, k / 47, (72 - k) / 14);
    paint(waffle);
    const flow = [[17,19,8,0],[16,24,0,11],[25,25,10,0],[29,24,0,9],[13,23,-5,0]];
    for (const [x, y, dx, dy] of flow) {
      const n = Math.round((Math.abs(dx) + Math.abs(dy)) * melt);
      for (let j = 0; j <= n; j++) {
        const u = x + Math.sign(dx) * j, v = y + Math.sign(dy) * j;
        disk(u, v, 2, "Y");
        if (j % 4 < 2) dot(u, v - 1, "F");
      }
    }
    paint(berries);
    paint(butter, 0, Math.round(melt * 2));
    return canvas;
  };
})();
return waffle_16bit;
},
function(){
const paddleboat_16bit = (() => {
  // 足こぎスワン　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", Q: "#0b5263",
    Z: "#10959a", d: "#64ceff", n: "#bcf4ff"
  };

  const swan = { x: -2, y: -1, rows: [
    "......................................KKKKKKKK.............",
    "....................................KKKKKKKKKKKK...........",
    "...................................KKKKAAAAASKKKK..........",
    "..................................KKKAACCCAAAASKKK.........",
    ".................................KKKACCCCCCCAAASKKK........",
    ".................................KKAACCCCCCCAAAASKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKK.KKACCWWWWCCCAAASSKK.......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAACWWWWCCKKKASSKK.......",
    "....KKKHHHHHHHHHHHHHHHHHHHHHHHHKKKAAACCCCCCKKWWKASKKK......",
    "...KKKHHGGGGGGGGGGGGGGGGGGGGGGHHKKBAAAACCCAKKWWKSSBKKK.....",
    "...KKHHGGGGGGGGGGGGGGGGGGGGGGGGHHKBAAAAAAAAKKKKKMMBKKKK....",
    "..KKKHGGGGGGGGGGGGGYYYYYYYYYYYYGHHBAAAAAAAAKZZZKRRMMMKKK...",
    ".KKKHGGYYYYYYYYYYYYYYYYYYYYYYYYGGGHSAAAAAAAAKKKSRPPPRMKKK..",
    "KKKHGGGYYYYYYYYYYYYYGGGGGGGGGGGGGGGBSAAAAAAAAASMRRRRRRMKKK.",
    "KKHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGBBSSAAAAASSSMRRRRRRRMKKK",
    "KKKHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGBBBSSSSSSSSSMMMMMRRRRMKK",
    ".KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOBBBBBSSSSSBBBKMMMMMMMMKK",
    ".KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOBBCBBBBBBBBBKKKKKKMMMKKK",
    "..KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHBCCWWBBBBKKKKKKKKKKKKK.",
    "..KKKKKKKDDKKKKKKKKKKKKKKKKKKKDDKKKKBCCWWWWWBKKK....KKKKK..",
    "...KKKKKKDDKKKKKKKKKKKKKKKKKKKDDKKKKBBCWWWWWBBKK...........",
    ".......KKDDKKK..............KKDDKKKKBBCWWWWWBBKK...........",
    ".......KKDDKKKK.............KKDDKKKKBBCWWWWWBBKKK..........",
    ".......KKDDKZKKK............KKDDKKKKBBCWWWWWCBBKK..........",
    ".......KKDDZnZKKK...........KKDDKKKKKBBCWWWWWBBKK..........",
    ".......KKDDddZZKKK..........KKDDKK.KKBBCWWWWWCBKKK.........",
    "...KKKKKKDDdddZQKK..........KKDDKKKKKBBCWWWWWCBBKK.........",
    "..KKKKKKKDDdddZQKKKKKKKKKKKKKKDDKKKKBBCCWWWWWCBBKK.........",
    "..KKBBKKKDDdddZQKKKKKKKKKKKKKKDDKKKBBCCWWWWWWCCBKKK........",
    "..KKBBBBKDDddZZZZZZZZZZZZZZZZZDDKKKBCCWWWWWWCCCBBKK........",
    "..KKKCWWBBBZZZZnnnnnnnnnnnnnnnDDKKBCCWWWWWWWCCCCBKK........",
    "...KKBCWWWWWBQddddddddddBBBBBBBBBBCCWWWWWWWWCCCCBKK........",
    "...KKBCCWWWWWWWWBBBBBBBBBCCCCCCCCCCWWWWWWWWCCCCCBKK........",
    "...KKKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAWWWWCCCCBKKK........",
    "....KKBCCCWWWWWWWWWWWWWWWWWWWWWWWWWAAAWWWWWCCCCBKK.........",
    "....KKKBCCCWWWWWWWWWWWWWWWWWWWWWWAACCCWWWWCCCCBBKK.........",
    ".....KKBCCCCCCCWWWWWWWWWWWWWWWWAACCCCCWAAACCCCBBKK.........",
    ".....KKBBCCCCCCCCCCCCWWWWWWWWAACCCCCAAAAACCCCBBKKK.........",
    ".....KKKBBCCCCCCCCCCCCCCCCCCWAACCCAAAAAACCCCCBBKK..........",
    "......KKBBBBCCCCCCCCCCCCCCCCAAAAAAAAAACCCCCCBBBKK..........",
    "......KKKBBBBBCCCCCCCCCCCCCCAAAAAAAAABBBBBBBBBKKK..........",
    ".......KKKKBBBBBCCCCCCCBBBBBBBBBBBBBBBBBBBBBKKKK...........",
    "........KKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK............",
    "..........KKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK..............",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...............",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK................."
  ] };

  const paddle = { x: 6, y: 25, rows: [
    ".........KKKKKKK.........",
    ".......KKGHHHHHGKK.......",
    ".....KKYYGGOOOOYYGKK.....",
    "....KYYGGGGOOOGGGYYGK....",
    "....KHGGGGKKKKKGGGGGK....",
    "...KHOGGJJK...KJJGGOHK...",
    "..KHHOOKJJJKKKJJJKOOHHK..",
    "..KHOOK.KJJGGGJJK.KOOHK..",
    ".KKHOOK.KJYYYGGJK.KOOHKK.",
    "KGGGGK..KYYYYYGGK..KGGYGK",
    "KGYGGKKKHGYYYGGGHKKKGGYGK",
    "KGYGGJJJHGGGGGGGHJJJGGYGK",
    "KGYGGJJJHHGGGGGHHJJJGGYGK",
    "KGYGGKKKKHHGGGHHKKKKGGGGK",
    ".KKHOOK..KHHHHHJK.KOOHKK.",
    "..KHOOK.KJJHHHJJK.KOOHK..",
    "..KHHOOKKJJKKKJJJKOOHHK..",
    "...KHOGOKJJK..KJJJGOHK...",
    "....KHGGGJJKKKKOGGGGK....",
    "....KGYYGGGOOOGGGGYYK....",
    ".....KGGYYGOOOOGYYGK.....",
    "......KKGGHHHHHGGKK......",
    "........KKKKKKKKK........"
  ] };

  const wake = { x: 2, y: 42, rows: [
    ".......WWWWWWW..............................",
    "...WWWWWWWWWWWWWWWZZZZZnnnnnnnnnnnnnnn......",
    "..WWWWWWWWWWWWWWWWWnnnnnnnnnnnnnnnnnnnnnnnn.",
    ".ZZWWWWWWWWWWWWWWWWWWZZnnnnnnnnnnnnnnnZZZZZZ",
    "QQQQZZZWWWWWWWWWWWWWWWWZZZZZZZZZZZZZZZZZZ...",
    "..QQQQQQQQQQQZWWWWWWWZZZZZZZZZZZQQQQQQQ.....",
    "............QQQQQQQQQQQQQQQQQ..............."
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
    const t = frame % 36;
    const a = t * Math.PI / 18;
    const y = Math.round(Math.sin(a * 2));
    paint(swan, 0, y);
    tilt(paddle, 18, 36, a * 2, 0, y);
    paint(wake, Math.round(2 * Math.sin(3 * a)));
    for (let i = 0; i < 3; i++) {
      const u = (t + 4 * i) % 12 / 12;
      disk(13 - Math.round(12 * u), 45 - Math.round(6 * Math.sin(u * Math.PI)), 1, "n");
    }
    return canvas;
  };
})();
return paddleboat_16bit;
},
function(){
const firtree_16bit = (() => {
  // 山のもみの木　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", V: "#154336", N: "#237942", U: "#4db349"
  };

  const pine = { x: -1, y: -2, rows: [
    "........................KKKKKK.......................",
    ".......................KKKKKKKK......................",
    "......................KKKWWWVKKK.....................",
    "......................KKCWWWCVKK.....................",
    ".....................KKKWWWWWCKKK....................",
    ".....................KKCWWWWWCVKK....................",
    "....................KKKWWWWWWWCKKK...................",
    "....................KKCWWWWWWWCVKK...................",
    "...................KKKWWWWWWWWWCKKK..................",
    "...................KKCWWWWWWWWWCVKK..................",
    "..................KKKWWWWWWWWWWWCKKK.................",
    ".................KKKCWWWWWWWWWWWCCKKK................",
    ".................KKCWWWWWWWWWWWWWCVKK................",
    "................KKKCWWWWWWWWWWWWWCCKKK...............",
    "................KKCWWWWWWWWCCWWWWWCVKK...............",
    "...............KKKCWWWCWWWWCCCCCWWCCKKK..............",
    "...............KKCWWCCCCCWCCCCCCCCCCVKK..............",
    "..............KKKCCCCCUUCCCCCCCCCCCCCKKK.............",
    "..............KKCCVUUUUUUCCCCCUUCCCCCVKK.............",
    ".............KKKVVUUUUUUUVCCCVVUUUUVCCKKK............",
    ".............KKVVVVUUUUVVVVCVVVVVVUUVVVKK............",
    "............KKKVVVVWVUVVVVVVVVVVVVVVVVVKKK...........",
    "............KKVVWWWWVVVVVWWVVVVVVVWCVKVVKK...........",
    "............KKKWWWWVVVVWWWWWWWVVVVVWCKKKKK...........",
    "...........KKKWWWWWVVWWWWWWWWWWWWVVWWCKKK............",
    "..........KKKWWWWWWCCCCWWWWWCCWWWWWWWWVKKK...........",
    ".........KKKWWWCCCCCCCCCCWWCCCCCCCWWWWWVKKK..........",
    "........KKKCCCCCCCCCCCCCCCCCCCCCCWWWCCWWVKKK.........",
    "........KKCCCCNNNCCCCCCCNNCCCCCCWWWWWNCCCVKKK........",
    ".......KKKVNNNNNNNCCCCNNNNNNNCCWWWWWWWNNNVVKK........",
    "......KKKVNNNNNVVVCCNNNNNVVNNNNNWWWWWNNNNNVKKK.......",
    ".....KKKVNNVVVVVVVVNNNNVVVVVVNNNNWWWVVVVNNNVKKK......",
    ".....KKVVVVVVWWWWVVNNNVVVVVVVVVNNVVVVVVVVVVVVKKK.....",
    ".....KKKKKWWWWWWWVVNVVVVWWWVVVVVVVWWWWWVVVVVVVKK.....",
    "......KKKWWWWWWWVVVVVWWWWWWWWWVVVVVWWWWWWWAAKKKK.....",
    ".....KKKWWWWWWWWVVWWWWWWWWWWWWWWWVVAAWWWWWWAAKKK.....",
    "....KKKWWWWWWWWWWWWWWAWWWWWWWWWWWWWAAAAAWWWWAAKK.....",
    "...KKKWWWWWWAAWWWWWWWWAAAAWWWWWWWWAAAAAAAAAWWAKKK....",
    "...KKWWWAAAAAAAAWWWWWWWNNNAAAAWWWAAAAAAAAAAAAAAKKK...",
    "..KKKAAAAAANNAAAAWWWWWNNNNNNAAAAAAAAAAAANNAAAAAAKKK..",
    "..KKAAANNNNNVVVAAAWWWNNNNNNNNNNAAAAAAANVVNNNNVAAAKK..",
    ".KKKVNNNVVVVVVNNNNNNNVVVNNNNNNVVVAAANNNVVVVVNNVVVKKK.",
    "KKKVVVVVVVVVVNNNVVVVVVVVNNNNNVVVVVVVVNNNVVVVVVVVVVKKK",
    "KKVVVVVKKKVVVVVVVVVVVVVVVNNNVVVVVVVVVVVNNVVVVVVVVVVKK",
    "KKKKKKKKKVVVVVVVVVVVVVVVVNVVVVVVVVVVVVVVVVKKKKKKKKKKK",
    ".KKKKKKKKVVVVVVVVVKKKVVVVVVVVVVVVKKKKVVVVVVKKKKKKKKK.",
    "......KKVVVVKKKKKKKKKHVVVVVVVVVHKKKKKKKKKVVVKK.......",
    "......KKKKKKKKKKKKKKKHOOVVVVVOJHKK..KKKKKKKKKK.......",
    ".......KKKKKK......KKHOOOVVOOOJHKK......KKKKK........",
    "...................KKHOOOOOOOOJHKK...................",
    "...................KKHJOOOOOOJJHKK...................",
    "...................KKHHJJJJJJJHHKK...................",
    "...................KKKHHHHHHHHHKKK...................",
    "....................KKKKKKKKKKKKK....................",
    ".....................KKKKKKKKKKK....................."
  ] };

  const snow = { x: 31, y: 14, rows: [
    "...BBBBB...",
    "..BCCCCCB..",
    ".BCWWWCCCB.",
    "BSWWWWWCCSB",
    "BSCWWWCCCSB",
    "BSSCCCCCSSB",
    ".BSSSSSSSB.",
    "..BBSSSBB..",
    "....BBB...."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = t;
    const wind = k < 40 ? Math.sin(k * Math.PI / 20) : 0;
    bend(pine, (j, y) => -wind * 6 * Math.max(0, (46 - y) / 46) ** 2);
    if (k < 28 || k > 55) paint(snow, -Math.round(2 * wind), 0);
    else if (k <= 49) {
      const h = k - 28;
      const x = Math.round(4 + .46 * h), y = Math.round(.066 * h * h);
      paint(snow, x, y);
      disk(35 + x, 11 + y, 1, "C");
      disk(43 + x, 16 + y, 1, "W");
    }
    return canvas;
  };
})();
return firtree_16bit;
},
function(){
const typewriter_16bit = (() => {
  // 手動タイプライター　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", Q: "#0b5263",
    Z: "#10959a", X: "#3bd7bf"
  };

  const paper = { x: 1, y: -2, rows: [
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "..........KKKAAAAAAAAAAAAAAAAAAAAAAAAAAAAKKK..........",
    ".........KKKAWWWWWWWWWWWWWWWWWWWWWWWWWWWWAKKK.........",
    ".........KKSCCWWWWWWWWWWWWWWWWWWWWWWWWWWCASKK.........",
    ".........KKSCCCCWWWWWWWWWWWWWWWWWWWWWWWWCASKK.........",
    ".........KKSCCCCWWWWWWWWWWWWWWWWWWWWWWWWCASKK.........",
    ".........KKSCCCCWWWWWWWWWWWWWWWWWWWWWWWWCASKK.........",
    ".........KKSCCCCWWWWWWWWWWWWWWWWWWWWWWWWCASKK.........",
    ".........KKSCCCCWWWWWWWWWWWWWWWWWWWWWWWWCASKK.........",
    ".........KKSCCCCWWWWWWWWWWWWWWWWWWWWWWWWCASKK.........",
    ".........KKSCCCCWWWWWWWWWWWWWWWWWWWWWWWWCASKK.........",
    "..KKKKKK.KKSCCCCWWWWWWWWWWWWWWWWWWWWWWWWCASKK.KKKKKK..",
    ".KKKKKKKKKKSCCCCWWWWWWWWWWWWWWWWWWWWWWWWCASKKKKKKKKKK.",
    "KKKDBBDKKKKSCCCCWWWWWWWWWWWWWWWWWWWWWWWWCASKKKKDBBDKKK",
    "KKDCCCCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCCCCDKK",
    "KKDAAABDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDAAABDKK",
    "KKDAAABDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDAAABDKK",
    "KKDAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAABDKK",
    "KKDAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAABDKK",
    "KKDBABBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBABBDKK",
    "KKDDBBDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDBBDDKK",
    "KKKDDDDKKKKKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKKKKKDDDDKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKK....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....KKKKKK.."
  ] };

  const type = { x: -2, y: 15, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "......KKDDDDDDDDDDDDDDDDQKKKKKQDDDDDDDDDDDDDDDDKK......",
    ".....KKKQQQQQQQQQQQQQKKKKBKBBBKKKKQQQQQQQQQQQQDKKK.....",
    ".....KKDQZZZZZZZZZQKKKBBBBKBBBBKBKKKQZZZZZZZZQDDKK.....",
    ".....KKDQZZZZZZZZQKKBBKBBBKBBBBKBBBKKQZZZZZZZQDDKK.....",
    ".....KKQQZZZZZZZQKKBBBBKBBKBBBKBBBBBKKQZZZZZZQQDKK.....",
    "....KKKQZZZZZZZQQKKBBBBKBBKBBBKBBBBBKKQQZZZZZZQDKKK....",
    "....KKDQZZZZZZZQQKKBBBBBKBKBBKBBBBBBKKQQZZZZZZQDDKK....",
    "....KKDQZZZZZZZQQQKKBBBBKBKBBKBBBBBKKQQQZZZZZZQDDKK....",
    "....KKDQZZZZZZZZQQQKKKBBBBBBBBBBBKKKQQQZZZZZZZQDDKK....",
    "...KKKDQZZZZZZZZZQQQQKKKKBBBBBKKKKQQQQZZZZZZZZZQDKKK...",
    "...KKDQZZZZZZZZZZZQQQQQQQKKKKKQQQQQQQZZZZZZZZZZQDDKK...",
    "...KKDQZZZXXXXXXXXXXQQQQQQQQQQQQQQQXXXXXXXXXXZZQDDKK...",
    "...KKDQZZXXXXXXXXXXXXXXXQQQQQQQXXXXXXXXXXXXXXXZQDDKKK..",
    "..KKKDQZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZQDDKK..",
    "..KKDDQXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXQDDKK..",
    "..KKDQQXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXQDDKK..",
    "..KKDQZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXQDDKKK.",
    ".KKKDQZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZDDDKK.",
    ".KKDDQZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZQDDKK.",
    ".KKDDQZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZQDDKK.",
    ".KKDDQZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZQDDKKK",
    "KKKDQZZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZDDDKK",
    "KKDDQZZZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZZDDDKK",
    "KKDDQZZZZZXXXXXKCCCCCCCCCCCCCCCCCCCCDDDKXXXXXZZZZZQDDKK",
    "KKDDQQQQQQQQQQKSSSSSSSSSSSSSSSSSSSSSSSSSKQQQQQQQQQQDDKK",
    "KKDDDQQQQQQQQQKDBBBBBBBBBBBBBBBBBBBBBBDDKQQQQQQQQQQDDKK",
    "KKDDDQQQQQQQQQKKDDDDDDDDDDDDDDDDDDDDDDDKKQQQQQQQQQDDDKK",
    "KKKDDDQQQQQQQQQKKKKKKKKKKKKKKKKKKKKKKKKKQQQQQQQQQQDDKKK",
    ".KKDDDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQDDDKK.",
    ".KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    ".KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const key = { x: -2, y: -2, rows: [
    "..A..",
    ".WWW.",
    "AWWWA",
    "KAAAK",
    ".KAK.",
    "..K.."
  ] };

  const hammer = { x: 21, y: 11, rows: [
    "..KKKK..",
    ".KDBBDK.",
    "KDCCCCDK",
    "KDDBBDDK",
    ".KDDDDK.",
    "..KCBK..",
    "..KCBK..",
    "..KCBK..",
    "..KCBK..",
    "..KCBK..",
    "..KCBK..",
    "..KCBK..",
    "..KCBK..",
    "..KBBK..",
    "..KBBK..",
    "..KBBK..",
    "...KK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 16, 1, 1);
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
    const k = t % 10;
    const index = Math.min(5, Math.floor(t / 10));
    const offset = t < 55 ? -index * 2 : -2 * (59 - t);
    paint(paper, offset, 0);
    paint(type);
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < 7; i++) {
        const pressed = (j * 7 + i === [3, 9, 2, 11, 4, 8][index]) && k >= 2 && k < 6;
        paint(key, 6 + 6 * i + (1 - j) * 2, 30 + j * 6 + (pressed ? 2 : 0));
      }
    }
    if (k > 0 && k < 8) tilt(hammer, 25, 25, (index % 2 ? -1 : 1) * .32 * Math.abs(k - 4));
    return canvas;
  };
})();
return typewriter_16bit;
},
function(){
const bossbar_16bit = (() => {
  // 強敵の耐久ゲージ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce"
  };

  const gauge = { x: 0, y: -1, rows: [
    "............................K............................",
    "...K.......................KDK...........................",
    "..KDK......................KDK...........................",
    "..KDK.....................KDDK...........................",
    "..KDDK....................KDDK...........................",
    ".KDDDK...................KDDDK...........................",
    ".KDDDDK..................KDDDDK..........................",
    ".KDDDDK.................KDBBDDK..........................",
    ".KDDDDDK...............KKDBBDDK..........................",
    "KDDBBDDKK...KKKKK...KKKDDDBBDDK..........................",
    "KDDBBBDDDKKKCCCCCKKKDDDDDBBBDDK..........................",
    "KDDDBBBDDSCCCCCCCCCSDDDDDBBDDDK..........................",
    ".KDDDBBKCCWWWGGCCCCCCKDDDBBDDK...........................",
    ".KDDDBKCWWMMMGGMMMCCCCKDDBBDK............................",
    "..KDDKCWWWMMMGGMMMCCCCCKDDDDKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKSWWWWWWWGGWWWWCCCCSKDDBBBBBBBBBBBBBBBBBBBBBBBBBBK...",
    "...KSWWWWWWWWGGWWWWWCCCCSDCCCCCCCCCCAAAAAAAAAAAAAAAAABK..",
    "..KKSWWWWWWWWWWWWWWWCCCCSKSSSSSSSSSSSSSSSSSSSSSSSSSSSBBK.",
    "..KKCWWWWWWWWWWWWWWWCCCCCKKKKKKKKKKKKKKKKKKKKKKKKKKKKSBDK",
    "..KSCKWWWWWWWWWWWWWCCCCKCSKKKKKKKKKKKKKKKKKKKKKKKKKKKKBDK",
    ".KKSCKKKWWWWWWWWWWCCCKKKCSKDDDDDDDDDDDDDDDDDDDDDDDDDKKBDK",
    ".KKSCCKKKKWWWWWWWCCKKKKKCSKDDDDDDDDDDDDDDDDDDDDDDDDDKKBDK",
    ".KKSCCKKKKKKWWWCCKKKKKKKCSKDDDDDDDDDDDDDDDDDDDDDDDDDKKBDK",
    ".KKSSCKKKKKKKKCCKKKKKKKCSSKDDDDDDDDDDDDDDDDDDDDDDDDDKKBDK",
    ".KKKSCKKKKKKKKCCCKKKKKKCSKKDDDDDDDDDDDDDDDDDDDDDDDDDKKBDK",
    "..KKSAAKKKKKKKAAAKKKKKKSSKDDDDDDDDDDDDDDDDDDDDDDDDDDKKBDK",
    "..KKSAAKKKKKKADAAAKKKKKSSKDDDDDDDDDDDDDDDDDDDDDDDDDDKKBDK",
    "..KKKSAAAAKKKADDAAKKKAASKKDDDDDDDDDDDDDDDDDDDDDDDDDDKKBDK",
    "...KKKAAAAAAADDDAAAAAAAKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKBDK",
    "...KKKAAAAAAADDDDAAAAAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBDK",
    "....KKKAAAACDDDDDCCAAAAKSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDK.",
    ".....KKKDAACCCCCCCCAADKBBBBBBBBBBBBBBBBBBBBBBBAAAAAAADK..",
    "......KKDDACCCCCCCCADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK...",
    ".......KDDACCDCCDCCADDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".......KDDACCDCCDCCADDK..................................",
    ".......KDDACCDCCDCCADDK..................................",
    ".......KDDAAADAADAAADDK..................................",
    ".......KDDDDDDDDDDDDDDK..................................",
    ".......KDDDDDDDDDDDDDDK..................................",
    "........KKKKKKKKKKKKKK..................................."
  ] };

  const hp = { x: 27, y: 18, rows: [
    "MMMMMMMM",
    "FFFPPPPP",
    "PPPPPPPP",
    "RRRRRRRR",
    "RRRRRRRR",
    "RRRRRRRR",
    "RRRRRRRR",
    "EEEEEEEE",
    "EEEEEEEE",
    "MMMMMMMM"
  ] };

  const slash = { x: 1, y: 3, rows: [
    "...........................M.",
    ".........................MMCM",
    "........................MCWM.",
    "......................MMCWM..",
    ".....................MCWWCM..",
    "....................MCWWCM...",
    "..................MMCWWCM....",
    ".................MCWWWCM.....",
    "...............MMCWWWCM......",
    "..............MCCWWWCM.......",
    "............MMCWWWWWCM..MM...",
    "...........MCCWWWWWCM..MRRM..",
    "..........MCCWWWWWCM..MRRRM..",
    "..........MCWWWWWCM..MRRRM...",
    ".........MCCWWWWCM..MRRRM....",
    ".........MCWWWWCM..MRRRM.....",
    "........MCCWWWCCM.MRRRM......",
    "........MCWWWCCM.MRRRM.......",
    ".......MCWWWCCM.MRRRM........",
    ".......MCWWWCM.MRRRM.........",
    "......MCWWWCM.MRRRM..........",
    "......MCWWCM.MRRRM...........",
    ".....MCWWCCM.MRRM............",
    ".....MCWWCM...MM.............",
    "....MCWWCM...................",
    "....MWWCM....................",
    "...MCWCM.....................",
    "...MWWM......................",
    "..MCWM.......................",
    "..MWCM.......................",
    ".MCCM........................",
    ".MCM.........................",
    "MCM..........................",
    ".M..........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 18, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = t;
    const hits = Math.min(3, Math.floor((k + 6) / 18));
    const shake = (k + 6) % 18;
    const x = hits && k < 60 && shake < 4 ? [1, -1, 1, 0][shake] : 0;
    paint(gauge, x);
    for (let i = 0; i < 3 - hits; i++) paint(hp, 9 * i + x);
    if (hits < 3) {
      span(8 + x, 22, 4, "R");
      span(18 + x, 22, 4, "R");
      span(9 + x, 23, 2, "G");
      span(19 + x, 23, 2, "G");
    }
    if (hits > 0 && shake < 5 && k < 60) {
      paint(slash, 5 - shake, shake - 3);
      shine(53 - hits * 9, 22, 3, "Y");
    }
    return canvas;
  };
})();
return bossbar_16bit;
},
function(){
const package_16bit = (() => {
  // 荷物を発送　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const box = { x: 2, y: 8, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.......",
    "......KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK......",
    ".....KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK.....",
    "....KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK....",
    "...KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK...",
    "..KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK..",
    ".KKKHJjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJHKKK.",
    "KKKHJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJJHKKK",
    "KKHJJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJJJHKK",
    "KKHJJJjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJJJHKK",
    "KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKK",
    "KKHJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJHKK",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJOOOJHKK",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJOOOJHKK",
    "KKHOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJOOOJHKK",
    "KKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJOOJJHKK",
    "KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const left = { x: 3, y: 9, rows: [
    ".........KKKKKKKKKKKKKKK.",
    "........KHHHHHHHHHHHHHHHK",
    ".......KHHIIIIIIIIIIIIIHK",
    ".......KHIIIIIIIIIIIIIIHK",
    "......KHIIIIIIIIIIIIIIIHK",
    ".....KHIIIIIIIIIIIIIIIIHK",
    "....KHIIIIIIIIIIIIIIIIIHK",
    "....KHIIIIIIIIIIIIIIIIIHK",
    "...KHIIIIIIIIIIIIIIIIIIHK",
    "..KHIIFFFFFFFFFFFFFFFFFHK",
    ".KHIIIFFFFFFFFFFFFFFFFFHK",
    ".KIIIIIIIIIIIIIIIIIIIIIHK",
    "KHHHHHHHHHHHHHHHHHHHHHHHK",
    ".KKKKKKKKKKKHHHHHHHHHHHHK",
    "............KKKKKKKKKKKK."
  ] };

  const right = { x: 26, y: 9, rows: [
    ".KKKKKKKKKKKKKK.........",
    "KHHHHHHHHHHHHHHK........",
    "KHIIIIIIIIIIIIHHK.......",
    "KHIIIIIIIIIIIIIHK.......",
    "KHIIIIIIIIIIIIIIHK......",
    "KHIIIIIIIIIIIIIIIHK.....",
    "KHIIIIIIIIIIIIIIIIHK....",
    "KHIIIIIIIIIIIIIIIIHK....",
    "KHIIIIIIIIIIIIIIIIIHK...",
    "KHFFFFFFFFFFFFFFFFIIHK..",
    "KHFFFFFFFFFFFFFFFFIIIHK.",
    "KHIIIIIIIIIIIIIIIIIIIIK.",
    "KHHHHHHHHHHHHHHHHHHHHHHK",
    "KHHHHHHHHHHHKKKKKKKKKKK.",
    ".KKKKKKKKKKK............"
  ] };

  const arrow = { x: 13, y: 23, rows: [
    ".................K...............",
    "................KaK..............",
    "................KaaKK............",
    "................KabaaK...........",
    "................KabbaaK..........",
    "................KabcbbaK.........",
    ".KKKKKKKKKKKKKKKKabccbbaKK.......",
    "KaaaaaaaaaaaaaaaaabcncbbaaK......",
    "KacddddddddddddddddddncbbaaK.....",
    "KacddddddddddddddddddcnncbaaKK...",
    "KaccccccccccccccccccccccncbbaaK..",
    "KacccccccccccccccccccccccncbbaaK.",
    "KaccccccccccccccccccccccccccbbaaK",
    "KacccccccccccccccccccccccccbbaaK.",
    "KabbbbbbbbbbbbbbbbbcccccccbbaaK..",
    "KabbbbbbbbbbbbbbbbbcccccbbaaKK...",
    "KaaaaaaaaaaaaaaaaabccccbbaaK.....",
    "KaaaaaaaaaaaaaaaaabcccbbaaK......",
    ".KKKKKKKKKKKKKKKKabcbbbaaK.......",
    "................KabbbbaKK........",
    "................KabbaaK..........",
    "................KabaaK...........",
    "................KaaKK............",
    "................KaK..............",
    ".................K..............."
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
    const t = frame % 72;
    const k = (t + 40) % 72;
    const close = start => Math.min(1, Math.max(0, (k - start) / 12), Math.max(0, (72 - k) / 10));
    paint(box);
    tilt(left, 7, 18, -1.07 * (1 - close(2)));
    tilt(right, 45, 18, 1.03 * (1 - close(7)));
    const length = Math.round(37 * Math.max(0, Math.min(1, (k - 19) / 15, (64 - k) / 9)));
    for (let i = 0; i < length; i++) {
      span(22, 11 + i, 9, "O");
      span(23, 11 + i, 7, i < 10 ? "Y" : "G");
      dot(24, 11 + i, "F");
    }
    if (k >= 34 && k < 56) paint(arrow, Math.min(0, k - 40), 0);
    return canvas;
  };
})();
return package_16bit;
}
]);
