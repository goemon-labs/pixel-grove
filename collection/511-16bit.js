window.pixelBatch("511-16bit",[
function(){
const bagpiper_16bit = (() => {
  // 高原のバグパイプ奏者　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", Z: "#10959a", s: "#f39964",
    t: "#ffdab3"
  };

  const player = { x: -1, y: -2, rows: [
    "........................KKK......................",
    ".......................KRRRK.....................",
    "......................KPPPRRKKKKKKKK.............",
    "...................KKKPPPPPRRBBBBBDDKKKK.........",
    ".............KKKKKKBBMRPPPRRRMBBBBBBBBDDKKK......",
    "............KHOOOBBBBMRRRRRRRMBBBBBBBBBBDDDKK....",
    "......KKKKKKHYYBBBBBBMMRRRRRMMBBBBBBBBBBBBDDDK...",
    ".....KHOOOHKHOGBBBBBBBMMRRRMMBBBBBBBBBBBBBDDDDK..",
    "....KHYYYYYHHHBBBBBBBBBMMMMMBBBBBBBBBBBBBBBDDDDK.",
    "....KHOGGOOHKHBBBBBBBBBBMMMBBBBBBBBBBBBBBBBDDDDK.",
    "....KHHOOOHHKKBBBBBBBBBBBBBBBBBBBBBBBBBGGGBDDDDKK",
    ".....KHHHHHDKKDBBBBBBBBBBBBBBBBBBBBBBBYYYGGDDDDKK",
    "..KKKKKDDDSDDKDBBBBBBBBBBBBBBBBBBBDDDHYYYGGHDDDKK",
    ".KHOOOHKDDSDDKKDDBBBBBBBBBBBDDDDDDDDDHYYYGGHDDDDK",
    "KHYYYYYHDDDSDDKKDDDBBDDDDDDDGGGGGGGGGHHGGGHHDDDDK",
    "KHOGGOOHKDDDSDDKKDDDDDGGGGGGDDDDDDDDDDHHHHHDDDDK.",
    "KHHOOOHHKDDDSDDHOKDDDDDDDDDDDDDDDDDDDDDHHHDDDDDK.",
    ".KHHHHHK.KDDDSDHOOHKDDDDDDDDDKKKDDDDKKKKKKKtJJtK.",
    ".KDDDSDDK.KDDSDHOOHHHKKKKKKKKKWWKKKKKKKKKWWKtttK.",
    "..KDDDSDDKKDDDSHJOHHtttHHJHKKKWWKKtttttKKWWKtttK.",
    "..KDDDSDDK.KDDSDHOHtttttHHHtKKKKKttttttKKKKKttsK.",
    "...KDDDSDDKKDDDGHJtttttttHttKKKKKttttttKZZZKttK..",
    "....KDDDSDDKKGGGGHtttttttHttKZZZKtttttttKKKtttK..",
    "....KDDDSDDGGGGGSHtttttttttttKKKtttttttttttttsK..",
    ".....KDDDSGGGGDDDSHtttttsPPPPPttttttttttttttsK...",
    "......KDDDGGDKKDDSDHtttssPPPPPtttttHHHHtttssK....",
    "......KDDDDSDDKDDDSDHHHHsssstttttttHHHHttssK.....",
    ".......KDDDSDDKKDDDSKBHHHssssssstttttsssssK......",
    "........KDDDSDDKDDDSKBBBHHHsssssssssssssKK.......",
    ".........KDDDSDDKDDDKBBBBBBEHHHsssssDKKK.........",
    ".........KDDDSDDKKDDKDBBBBBBEEGEEBBDDKK..........",
    "..........KDDDSDDKDDDKDBBBBBBEEGEEEDKK...........",
    "...........KDDDSDDKDDVKDBBBBBBEEGEEEK............",
    "...........KDDDSDDKDVNNKDBBBBBBEEGEEEK...........",
    "............KDDDSDDKVNNNKDDDDDDDDEEEEK...........",
    ".............KDDDSDVNNGNVKKKKKKKKVEEEK...........",
    ".............KDDDSDVNNGNVVVVUUNNVVVVNVK..........",
    "..............KDDDVNGGGGGGGGGGGGGGGGNVK..........",
    "...............KDDVVVVGVVVVVUUVVVVVVVVVK.........",
    "...............KDVVVVVGVVVVVUUVVVVVVVNVK.........",
    "................KVVVVVGVVVVVUUVVVVVVVNVK.........",
    "...............KVVVVVVGVVVVVUUVVVVVVVNVVK........",
    "...............KVUUUUUGUUUUUUUUUUUUUUUNVK........",
    "..............KVVUUUUUGUUUUUUUUUUUUUUUNVVK.......",
    "..............KVNNNNNNGNVVVVUUNNVVVVNNNNVK.......",
    ".............KVVNNNNNNNNVVVVUUNNVVVVNNNNVVK......",
    ".............KVVVVVVVVVVVVVVVVVVVVVVVVVVVVK......",
    "..............KKKKKDAAAAABDKKKKKKKKKKKKKKK.......",
    "..................KDAAAAABDK.....................",
    "..................KDDDDDDDDDK....................",
    ".................KDSSSSSSSSSDK...................",
    "................KKBBBBBBBBBBDKK..................",
    "................KKDBBBBBBBBDDKK..................",
    ".................KKDDDDDDDDDKK...................",
    "..................KKKKKKKKKKK....................",
    "...................KKKKKKKKK....................."
  ] };

  const heel = { x: 28, y: 40, rows: [
    "....KKK.........",
    "...KBBBK........",
    "..KBCCCBK.......",
    ".KDAAAABDK......",
    ".KDAAAABDK......",
    ".KDAAAABDK......",
    ".KDAAAABDKKKK...",
    ".KDDDDDDDDDDDK..",
    ".KDSSSSSSSSSSDK.",
    "KKBBBBBBBBBBBDKK",
    "KKDBBBBBBBBBDDKK",
    ".KKDDDDDDDDDDKK.",
    "..KKKKKKKKKKKK..",
    "...KKKKKKKKKK..."
  ] };

  const bag = { x: 3, y: 22, rows: [
    ".........KKKKKKKK..........",
    "......KKKRRRRRRREKKK.......",
    "....KKRRPPPPPRRRRRREKK.....",
    "...KRGGPPPPPPPPRRRRRREK....",
    "..KRRGGPPPPPPPPPRRRRRREK...",
    "..KRPGGPPPPPPPPPPRRRRREEK..",
    ".KRRRGGPPPPPPPPPRRRRRRREEK.",
    ".KRRRGGPPPPPPPPRRRRRRRREEK.",
    "KMRRRGGGPPPPPRRRRRRRRRREEMK",
    "KMERRRGGRRRRRRRRRRRRRREEEMK",
    "KMERRRGGRRRRRRRRRRRRRREEEMK",
    ".KMERRGGRRRRRRRRRRRRREEEMK.",
    ".KMMEEGGRRRRRRRRRRREEEEMMK.",
    "..KMMEGGGGRRRRRREEEEEEMMK..",
    "...KMMGGGGGGGGGGEEEEMMMK...",
    "....KMMMMGGGGGGGGGGGMMK....",
    ".....KKMMMMMMMMGGGGGKK.....",
    ".......KKKKMMMMMKKKK.......",
    "...........KKKKK..........."
  ] };

  const arm = { x: 10, y: 21, rows: [
    "....KKKKK..............................",
    "..KKSSSBBK.............................",
    ".KSSSSSSSBK..............KKK...........",
    "KSSSSSSSSSBK............KTHHK..........",
    "KSSSSSSSSSBDK..........KTHHHK..........",
    "KSSSSSSSSSBDK.........KTHHHHK..........",
    "KDSSSSSSSBDDBKK.....KKTHHHHK...........",
    ".KDDSSSBBDDCCCBKKKKKTTHHHHK............",
    "..KDDDDDDDCCCCCtttssHHHHHKKKK..........",
    "...KBDDDCCCCCtFFFFFtsDHHtttttK.........",
    "....KBBCCCCCttFFFFFttsDtFFFtttK........",
    ".....KKBCCCCttFFFFFttsHFFFFFttHK.......",
    ".......KBBCCtttttttttsHtFFFtttHK.......",
    "........KKBBHtttttttsHHHtttttHHK.......",
    "..........KKBHHtttssHHDHHHHHHHKKK......",
    "............KKHHHHHHHKDDDHHHIIDGGK.....",
    "..............KKHHHKK.KKDDDDDDGGGKK....",
    "................KKK.....KKDDDDGGIDDKK..",
    "..........................KDDGGGDIIDDK.",
    "...........................KGGGDDDDIDDK",
    "...........................KGGDDDDDDDDK",
    "............................KKKKDDDDDDK",
    "................................KKDDDDK",
    "..................................KKKK."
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
    const beat = t * Math.PI / 9;
    const press = .5 + .5 * Math.sin(beat);
    tilt(heel, 32, 44, -.32 * Math.max(0, Math.cos(beat * 2)));
    paint(player);
    bag.rows.forEach((row, j) => {
      const y = bag.y + j + Math.round(press * 4 * (1 - j / bag.rows.length));
      for (let i = 0; i < row.length; i++) dot(bag.x + i, y, row[i]);
    });
    tilt(arm, 35, 24, -.12 * press);
    return canvas;
  };
})();
return bagpiper_16bit;
},
function(){
const reedlurker_16bit = (() => {
  // かくれ蓮の妖怪　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const round = { x: -2, y: 17, rows: [
    "...................KKKKKKKKKKKKK...............",
    "...............KKKKKKKKKKKKKKKKKKKKK...........",
    "............KKKKKKKKbbbbaaaaaaaKKKKKKKK........",
    "...........KKKKKccccaaaaaaaaaaaaaaaKKKKK.......",
    ".........KKKKccccaaaaaaaaaaaaaaaaaaaaaKKKK.....",
    "........KKKKccccaaaaaaaaaaaaaaaaaaaaaaaKKKK....",
    ".......KKKcccdaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK...",
    ".......KKcccdaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK...",
    "......KKKccddaaaaaaaaaaaaaaaaaaaaaaaaaaaaGKKK..",
    "......KKcccdaYYaaaaaaaaaaaaaaaaaaaaaaaaGYYaKK..",
    ".....KKKccddaGYYYYYaaaaaaaaaaaaaaaaaaGYYYYaKKK.",
    ".....KKccccaaGYYYYYYYYYaaaaaaaaaaaaGYKWWYGaaKK.",
    ".....KKccccaaGGYYYYYKWWYYGaaaaaaaGYYYKWWYGaaKK.",
    "....KKKccccaaaGYYYYYKWWYGGaaaaaaaGYYYKKKGGaaKK.",
    "....KKacccccaaGGYYYYKKKYGaaaaaaaaGGYYKKKGGaKKK.",
    "....KKacccccaaGGYYYYKKKGGaaaaaaaaaGYYKKKGaaKK..",
    "....KKabcccccaGGGGGGKKKGGaaaaaaaaaGGGGGGaaaKK..",
    "....KKabaccccaaGGGGGGGGGaaaaaaaaaaGGGGGPPPPKK..",
    "....KKaabbaccPPPPPGGGGGGaaaaaaaaaaaaaaaPPPPKK..",
    "...KKKabbbbbbPPPPPaaaaaaaaKKKKKKKKKaaaabbaKKK..",
    "..KKKabbbbbbbbbbcaaaaaaaaKKKKKKKKKKKaabbbaKK...",
    ".KKKaabbbbbbbbbcccccaaaaKKKKKKKKKKKKKbbbaaKK...",
    "KKKaabbbbbbbbaaaccccccccKKMMMMMMMMMKKbbbaKKK...",
    "KKaabbbbbbbbaaabcccccccccKMMMMMMMMMKbbbaKKKK...",
    "KKKbbbbbbbaaacccccbbbbbbbbKKKKKKKKKccccbbKKKK..",
    ".KKaaaaaaaadddddddccbbbbbbbbbbbbdddddddccbbKKK.",
    ".KKKaaaaaacddnnnddcccbbbbbbbbbbcddnnnddcccbbKKK",
    "..KKaaaaKccdddddddccccbabbbbbbccdddddddccccbaKK",
    "..KKKKKKKacccccccccccbbabbbbbaacccccccccccbbaKK",
    "...KKKKKKaacccccccccbbaaaaaaaaaacccccccccbbaaKK",
    ".......KKKaaacccccbbaaaaaaaaKKKaaacccccbbaaaKKK",
    "........KKKaaaaaaaaaaaKKKKKKKKKKaaaaaaaaaaaKKK.",
    ".........KKKKKaaaaaKKKKKKKKKK.KKKKKaaaaaKKKKK..",
    "..........KKKKKKKKKKKKK........KKKKKKKKKKKKK...",
    ".............KKKKKKK..............KKKKKKK......"
  ] };

  const leaf = { x: -1, y: -1, rows: [
    ".................................KKKK..........",
    ".............................KKKKNNNNK.........",
    "............................KNNNNNNNK..........",
    "...........................KNNNNNLNNK..........",
    "..........................KKNNNLLNNK...........",
    ".........................KUNNLLNNNNK...........",
    ".........................KULLNNNNNK............",
    "........................KUNNNNKKKK.............",
    ".................KKKKKKKKUUVVVK................",
    "...........KKKKKKLLLLLLLUUUVVVKKKKK............",
    ".......KKKKLLLLLLLLLLLLLUUUVVUUUUUUKKKK........",
    "......KLLLLLLLLLLLLLLLLLUUVVVUUUUUNNUUUKK......",
    "....KKLLLLLLLLLLLLLLLLLUUUVVVUUNNNUUUUUUUKK....",
    "...KULLLLLLLLLLLLLLUUUUUUVVVNNNUUUUUUUUUUUUK...",
    "..KULLLLLLLLLLLLUUUUUUUUUVVVUUUUUUUUUUUUUUUUK..",
    ".KULLLLLLLLLLLLUUUUUUUUUUVVVUUUUUUUUUUUUUUUUUK.",
    "KNLLLLLLLLLLLLUUUUUUUNUUVVVLLLLLLUUUUUUUUUUUUNK",
    "KNULLLLLLLLLLUUUUUUNNUUUVVVKUUUUULLLLLLLLUUUUNK",
    "KNNLLLLLLLLLUUUUUNNUUUVVVVVKKKUUUUUUUUUNNNNUNNK",
    "KVNNLLLLUUUUUUUNNUUUUVVVVVK...KKUUUUUUUUUUUNNVK",
    "KVVNNNUUUUUUUNNUUUUUUVVVVVK.....KKUUUUUUUNNNVVK",
    ".KVVNNNNUUUNNUUUUUUUVVVKKK........KKUUUNNNNVVK.",
    "..KVVVNNNNNNUUUUUUUVVVK.............KKNNNVVVK..",
    "...KVVVVNNNNNNNNNNUVVUK.............KNNVVVVK...",
    "....KKVVVVVVNNNNNNVVVK.............KVVVVVKK....",
    "......KKVVVVVVVVVVVVNK.............KVVVKK......",
    "........KKKKVVVVVVVVVK..............KKK........",
    "............KKKKKKVVK..........................",
    "..................KK..........................."
  ] };

  const tongueTip = { x: 42, y: 34, rows: [
    "....KKKKK....",
    "..KKRRREEK...",
    ".KRPPPPPREK..",
    "KRRPPPPPRREK.",
    "KRRPPPPPRREMK",
    "KRRRRRRRRREMK",
    "KMRRRRRRREMMK",
    ".KMMRRREEMMK.",
    "..KMMMMMMMK..",
    "...KKMMMKK...",
    ".....KKK....."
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
    const t = frame % 54;
    const k = (t + 25) % 54;
    const peek = Math.max(0, Math.min(1, (k - 6) / 9, (47 - k) / 9));
    const reach = Math.max(0, Math.min(1, (k - 19) / 4, (36 - k) / 6));
    paint(round);
    if (reach > 0) {
      const end = 30 + Math.round(18 * reach);
      for (let x = 28; x <= end; x++) {
        const y = 39 + Math.round(2 * Math.sin((x - 28) * .31));
        disk(x, y, 4, "K");
      }
      for (let x = 28; x <= end; x++) {
        const y = 39 + Math.round(2 * Math.sin((x - 28) * .31));
        disk(x, y, 3, "E");
        disk(x, y - 1, 2, "R");
        dot(x, y - 2, "P");
      }
      paint(tongueTip, end - 48, Math.round(2 * Math.sin((end - 28) * .31)));
    }
    tilt(leaf, 16, 20, -.1 * peek, 0, Math.round((1 - peek) * 12));
    return canvas;
  };
})();
return reedlurker_16bit;
},
function(){
const wombat_16bit = (() => {
  // 穴掘りウォンバット　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", I: "#ffdf9e",
    F: "#fff2ce", s: "#f39964", k: "#63515a", y: "#9b7d71",
    w: "#dec0a1"
  };

  const body = { x: 1, y: 10, rows: [
    "................KKKKKKKKK................",
    "............KKKKkkkkkkkkkKKK.............",
    "..........KKyyyyyyyyyyyyykkkKKK..........",
    "........KKyyyyyyyyyyyyyyyyykkkkKK........",
    "......KKyywwwwwwwwwwwyyyyyyyykkkkK.......",
    ".....KyywwwwwwwwwwwwwwwyyyyyyyykkkK......",
    "....KyywwwwwwwwwwwwwwwwwyyyyyyyykkkK.....",
    "...KyyywwwwwwwwwwwwwwwwwyyyyyyyyykkkK....",
    "...KyywwwwwkwwwwwwwwwwwwwyyyyyyyykkkkK...",
    "..KyyywwwwykwwwwwwwwwwwwwyyyyyyyyykkkDK..",
    "..KykywwyykkwwwwwwwwwwwwwyyyyyyyyykkkkK..",
    ".KyyyyyyyykwwwwwwwwwwwwwyyyyyyyyyyykkkDK.",
    ".KykyyyyyykwwwwwwwwwwwwwyyyyyyyyyyykkkkK.",
    ".KykyyyyyykwwwwwwwwwwwwyyyyyyyyyyyykkkkK.",
    "KDyyyyyyykkwwwwwwwwwwyyyyyyyyyyyyyykkkkDK",
    "KDkyyyyyykkyyyyyyyyyyyyyyyyyyyyyyyykkkkDK",
    "KDkyyyyyykkkyyyyyyyyyyyyDDyyyyyyyykkkkkDK",
    "KkyyyyyyyykkkyyyyyyyyyyDDDyyyyyyyykkkkkDK",
    "KkyyyyyyyyyykkkyyyyyyyyDDyyyyyyyykkkkkkDK",
    "KkyyyyyyyyyyykkkyyyyyyDDDyyyyyyyykkkkkDK.",
    "KkyyyyyyyyyyyykkkyyyyDDDyyyyyyyykkkkkkDK.",
    "KkkyyyyyyyyyyykkkyyyyDDyyyyyyyykkkkkkDDK.",
    ".KkyyyyyyyyyyykkkyyyyyyyyyyyykkkkkkkkDK..",
    ".KkyyyyyyyyyyyyykyyyyyyyyyykkkkkkkkkDDK..",
    ".KkyyyyyyyyyyyyyyyyyyyyyykkkkkkkkkkDDK...",
    ".KkyyyyyyyyyyyyyyykkkkkkkkkkkkkkkkDDK....",
    ".KkyyyyyyyyyyyyyyyykkkkkkkkkkkkkkDDK.....",
    ".KkDyyyyyyyyyyyyyyyDkkkkkkkkkkkDDDK......",
    ".KkDyyyyyyyyyyyyyyyDkkkkkkkkDDDDKK.......",
    "..KDDyyyyyyyyyyyyyIDkkkkkDDDDDDK.........",
    "..KkDDyyyyyyyyFyyIIIDDDDDDDDKKK..........",
    "..KkkDDyyyyyyFFFDDIDDDDDKKKK.............",
    "..KkkkDDDyyyyyFDDDKKKKKK.................",
    "...KKKKKKDDDDDKKKK.......................",
    ".........KKKKK..........................."
  ] };

  const face = { x: 16, y: 4, rows: [
    "......KKKKK.............KKKKK.........",
    "....KKKKKKKKK.........KKKKKKKKK.......",
    "...KKKKkkkKKKK.......KKKKkkkKKKK......",
    "..KKKyyyyykkKKK.....KKKywwwykkKKK.....",
    ".KKKwwwwwyykkKKKKKKKKKywwwwwykDKK.....",
    ".KKywwwwwyyykkKKKKKKKyywwwwwyykKK.....",
    "KKKwwwwwkkkykkKKkkkkkkkwwwwsyykKKK....",
    "KKyywwwkkkkkkkyyyyyyykkkkkkssykDKK....",
    "KKyywwwkkkkyyyyyyyyyyyyykkkkkskDKK....",
    "KKyyyykkkywwwwwwwwwwyyyyyykkkkkDKK....",
    "KKDyyykyywwwyyyyyyyyyyyyyyyykkkKKK....",
    "KKKyyyyyyyyyyyyyyyyyyyyyyyyyykkkKKK...",
    ".KKDyyyyyyyyyyyyyyyyyyyyyyyyyykkkKKK..",
    ".KKDDyywyyyyyyyyyyyyyyyyyyyyyykkkkKKK.",
    ".KKKyyyywyyyyyyyyyyyyyyyyyyyyyykkkDKK.",
    "..KKyyyywyyyyyyyyyyyyyyyyyyyyKKKkkkKK.",
    ".KKKyyyyywyyKKKKyyyyyyyyyyyyKKWWKkkKKK",
    ".KKDyyyyyyyKKKWWKyyyyyyyyyyyKKWWKkkDKK",
    ".KKDyyyyyyyKKKWWKyyyyyyyyyyyKKKKKkkDKK",
    ".KKDyyyyyyyKKKKKKyyyywwwwwyyKHHHKkkDKK",
    ".KKDyyyyyyyKHHHHKwwwwwDDDDDwwKKKykkDKK",
    ".KKDkyyyyyyyKKKKwwwwwDSSSSSDwwwyykkDKK",
    ".KKKDyyyyPPPPPywwwwwDBBBBBBDDwwwykDKKK",
    "..KKDkyyyPPPPPwwwwwKBBBBBBBBDKwwwkDKK.",
    "..KKDDkyyyyyywwwwwwKDBBBBBBDDKwwwwDKK.",
    "..KKKDDkkyyyywwwwwwwKDBBBBDDKwwwwwKKK.",
    "...KKKDDkkkyywwwwwwwwKDDDDDKwwwwwwKK..",
    "....KKKDDkkkkkwwwwwwwwKKDKKwwwwwwKKK..",
    ".....KKKDDkkkkkwwwwwwDDwDwwwwwwwKKK...",
    "......KKKDDDkkkkwwwwwwwDDwwwwwwKKK....",
    ".......KKKDDDDDDkwwwwwwwwwwwwwKKK.....",
    "........KKKKKDDDDDDDDwwwwwKKKKKK......",
    ".........KKKKKKKKDDDDDKKKKKKKKK.......",
    "............KKKKKKKKKKKKKKK...........",
    "................KKKKKKK..............."
  ] };

  const far = { x: 35, y: 29, rows: [
    "....KK.....",
    "...KDDK....",
    "..KDDDDK...",
    ".KDDkkDDK..",
    "KDDkkkkDDK.",
    "KDkkkkkkDK.",
    "KDkkkkkkDK.",
    "KDkkkkkkDK.",
    "KDkkkkkkDK.",
    "KDkkkkkkDK.",
    "KDDkkkkDAK.",
    ".KDDkCDAAAK",
    "..KDCCCAAAK",
    "...KCCCKAK.",
    "....KCK.K..",
    ".....K....."
  ] };

  const arm = { x: 20, y: 28, rows: [
    "....KKKKKK............",
    "...KDDDDkDK...........",
    "...KDDDkkkDK..........",
    "..KDDkkykkkDK.........",
    "..KDkkyyykkDK.........",
    ".KDkyyyyyykkDK........",
    ".KDyyyyyyyykkDK.......",
    "KDDyyyyyyyyykkDK......",
    "KDDDyyyyyyyyykDWKK....",
    ".KDDyyyyyyyyykkDWWK...",
    ".KDDkyyyyyyyCCCCWWWK..",
    "..KDDyyyFFFFkCCCDWWWK.",
    "..KDDkkkyFFFkCCCCWWWK.",
    "...KDkkkkFFFFkCCCKKWWK",
    "...KDDDDDkFFFkCCCCKKK.",
    "....KKKDDDFFFFDKCCK...",
    ".......KKKKDFFK.KK....",
    "...........KKK........"
  ] };

  const dirt = { x: 21, y: 38, rows: [
    "..HHH..",
    ".HJJJH.",
    ".HOOOH.",
    "HHOOOHH",
    ".HOOOH.",
    "..HHH..",
    "...H..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 6, y + 7, 1, 1);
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
    const t = frame % 42;
    const a = t * Math.PI / 7;
    const scoop = Math.sin(a);
    tilt(far, 38, 31, -.42 * scoop, 0, Math.round(1.5 * Math.cos(a)));
    paint(body);
    tilt(arm, 25, 31, .63 * scoop, 0, -Math.round(1.5 * Math.cos(a)));
    tilt(face, 28, 24, .075 * Math.cos(a), 0, Math.round(Math.sin(a * 2)));
    for (let i = 0; i < 2; i++) {
      const j = (t + 5 * i + 1) % 14;
      if (j < 12) paint(dirt, -2 * j + i, Math.round(2 - (4 + 4 * i) * Math.sin(j * Math.PI / 11)));
    }
    return canvas;
  };
})();
return wombat_16bit;
},
function(){
const runechain_16bit = (() => {
  // 封魔の手かせ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", n: "#bcf4ff",
    f: "#49266a", h: "#9c6cfa", i: "#cbb7ff"
  };

  const left = { x: -1, y: 5, rows: [
    "...........KKKKK............",
    "........KKKSSSSSKKK.........",
    ".......KDSSCCCCCSSDK........",
    "......KSSCWWCCCCCCSSK.......",
    ".....KSSCWWWSSSCCCCSSK......",
    "....KSCWWWWSDDDSSSCCCSK.....",
    "...KSSWWWWDDDDDDDSSCCSSK....",
    "..KDSWWWSDDDKKKDDDSSCCSDK...",
    "..KSSWWSDDKK...KKDDSCCSSK...",
    ".KDSCCSDDK.......KDDSCCSDK..",
    ".KDSCCSDK.........KDSCCSDK..",
    ".KSWWCSDK.........KDSCCSSK..",
    "KDSWWSDDK.........KDDSCCSDK.",
    "KDSWWSDK...........KDSCCSDK.",
    "KDSWWSDK...........KDSCCSDK.",
    "KDSWWSDK...........KDSCCSDK.",
    "KDSCCSDK...........KDSCCSDK.",
    "KDSSCCSK...........KSCCSSDK.",
    "KDDSCCSDK.........KDSCCSDDK.",
    ".KDSCCSDK.........KBBBBBBK..",
    ".KDSSCCSK........KBAAAAAABK.",
    ".KDDSCCSSK......KDSCCCAASBDK",
    "..KDSSCCSSKK...KKDDCCDDADBDK",
    "..KDDSCCCSSSKKKSSDDCCDDADBDK",
    "...KDDSSCCCCSSSCCDDDADDDDBDK",
    "....KDDSSCCCCCCCCDSDDDDDSBDK",
    ".....KDDDSSCCCCCSDBSDDDSBBDK",
    "......KDDDDSSSSSDDDBBBBBBDK.",
    ".......KDDDDDDDDDDDDDDDDDK..",
    "........KKKDDDDDKKKKKKKKK...",
    "...........KKKKK............"
  ] };

  const rightBase = { x: 27, y: 16, rows: [
    ".......................KKK...",
    "...KKK................KAAAK..",
    "..KBBBK..............KCCCAAK.",
    ".KBAAABK............KDCCCAADK",
    "KDSSSSBDK...........KDCCCAADK",
    "KDSSSSBDK...........KDDAAADDK",
    "KDSSSSBDK...........KSDDDDDK.",
    "KDSSSSBDDK.........KDSCDDDDK.",
    "KDBSSBBDDK.........KDSCCSDK..",
    ".KDBBBDCSK.........KSCCSSDK..",
    "..KDDDCCSSK.......KSSCCSDDK..",
    "...KDSSCCSSKK...KKSSCCSSDK...",
    "...KDDSCCCSSSKKKSSSCCCSDDK...",
    "....KDDSSCCCCSSSCCCCSSDDK....",
    ".....KDDSSCCCCCCCCCSSDDK.....",
    "......KDDDSSCCCCCSSDDDK......",
    ".......KDDDDSSSSSDDDDK.......",
    "........KDDDDDDDDDDDK........",
    ".........KKKDDDDDKKK.........",
    "............KKKKK............"
  ] };

  const arc = { x: 28, y: 5, rows: [
    "...........KKKKK...........",
    "........KKKSSSSSKKK........",
    ".......KDSSCWWWWWSDK.......",
    "......KSSCCCWWWWWCSSK......",
    ".....KSSCWWCSSSCCCCSSK.....",
    "....KSCCWWWSDDDSSSCCCSK....",
    "...KSSWWWWDDDDDDDSSCCSSK...",
    "..KDSWWWWDDDKKKDDDSSCCSDK..",
    "..KSSWWSDDKK...KKDDSCCSSK..",
    ".KDSCCSDDK.......KDDSCCSDK.",
    ".KDSCCSDK.........KDSCCSDK.",
    ".KSSCCSDK.........KDSCCSSK.",
    "KDSCCSDDK.........KDDSCCSDK",
    "KDSCCSDK...........KDSCCSDK",
    "KDSCCSDK...........KDSCCSDK",
    ".KKKKKK.............KKKKKK."
  ] };

  const gem = { x: 23, y: 14, rows: [
    "......K.....",
    "....KKDK....",
    "..KKDDhDK...",
    ".KDDDhiiDK..",
    "KDDhiiiifK..",
    "KDhiiiihhDK.",
    "KDfiihhhhfDK",
    "KDDfhhhhfDK.",
    ".KDDffhffDK.",
    "..KDDfffDK..",
    "...KDDfDK...",
    "....KDDDK...",
    ".....KDK....",
    "......K....."
  ] };

  const link = { x: 19, y: 28, rows: [
    "....KKK....",
    "...KBBBK...",
    "..KBABBBK..",
    ".KBABDBBBK.",
    ".KABDKDBBK.",
    "KBBDK.KDBBK",
    "KBBDK.KDBBK",
    "KBBDK.KDBBK",
    "KDBBK.KBBDK",
    "KDBBBKBBBDK",
    ".KDBBBBBDK.",
    ".KDDBBBDDK.",
    "..KDDDDDK..",
    "...KDDDK...",
    "....KKK...."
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
    const k = (t + 30) % 60;
    const lift = Math.max(0, Math.min(1, (k - 14) / 12, (51 - k) / 10));
    paint(left);
    const y = -Math.round(3 * lift);
    tilt(arc, 51, 20, .88 * lift, 0, y);
    paint(rightBase, 0, y);
    paint(gem, 0, y);
    tilt(link, 24, 35, -.68, -2, -1);
    tilt(link, 24, 35, .42, 7, -3 + y);
    tilt(link, 24, 35, 1.43, 3, 2 + Math.round(4 * lift));
    if (k >= 8 && k < 23) shine(28, 19 + y, 1 + Math.round(3 * Math.sin((k - 8) * Math.PI / 15)), "n");
    return canvas;
  };
})();
return runechain_16bit;
},
function(){
const eclair_16bit = (() => {
  // チョコエクレア　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", I: "#ffdf9e",
    F: "#fff2ce"
  };

  const pastry = { x: -1, y: 0, rows: [
    "....................................KKKKKKKKK..........",
    "..................................KKKKKKKKKKKKKK.......",
    "................................KKKKKTTTjjjjKKKKK......",
    "..............................KKKKKjjjjjjjHHjjTKKKK....",
    "............................KKKKKjjjjJJJJTTTJJjjKKKK...",
    "..........................KKKKKjjjjJJJJTTTTTJJJjjjKKK..",
    "........................KKKKKjjjjJJJJTTTTTJJJJJJHjjKK..",
    "......................KKKKKjjjjJJJJTTTTTJJJJJJJJJHjKK..",
    "....................KKKKKjjjjJJJJJJTTTJHHHHHHHHHHHjKKK.",
    "..................KKKKKjjjjJJJJJJJJJJHHHHHHHHHHHHHHjKKK",
    "................KKKKKjjjjJJJJJJJJJJHHHHHHHHHHHHHHHHjTKK",
    "..............KKKKKjjjjJJJJJJJJJJHHHHHHHHHHHHHHHHHHjTKK",
    "............KKKKKjjjjHJJJJJJJJJJHHHHHHHHHHHjjjjjjjjjHKK",
    "..........KKKKKTjjjHJJJJJJJJJJHHHHHHHHHHHHjjjjjjjjjTHKK",
    "........KKKKKTjjjHJJJJJJJJJJHHHHHHHHHHHHHjjjjjjjjjTTHKK",
    "......KKKKKTjjjHJJJJJJJJJJHHHHHHHHHHHHHHjjjjTjjjTTTWHKK",
    ".....KKKKTjjjHJJTTJJJJJJHHHHHHHHHHHHHHHjjjjTTTTTTTTWHKK",
    "....KKKTjjjHJJTTTTJJHHHHHHHHHHHHHHHHHHjjjjjTTTTTWWWWHKK",
    "...KKKjjjHJJTTTTTHHHHHHHHHHHHHHHHHjjjjjjjjTWWWWWWWWJHKK",
    "...KKjjHJJTTTTTHHHHHHHHHHHHHHHjjjjjjjjjjjjWWWWWWWWFJHKK",
    "..KKKjHJTTTTTHHHHHHHHHHHHHHHHjjjjjjjjjjWWWWWWWWWWIIJHKK",
    ".KKKjHJTTTTHHHHHHHHHHHHHHHHjjjjjjjjTWWWWWWWWWWWIIIOJHKK",
    "KKKTjHJTTHHHHHHHHHHHHHHHHjjjjjjjjjWWWWWWWWWWWWIIIOOJHKK",
    "KKTjHJJHHHHHHHHHHHHHHHHjjjjjjjjjjWWWWWWWWWWWWIIIOOOJHKK",
    "KKTjJHHHHHHHHHHHHHHHHjjjjjjjjjjjWWWWWFFWWWIIIIITOOJJHKK",
    "KKjHHHHHHHHHHHHHHHjjjjjjjTTTWWWWWWWWWFFFIIIIITOOOJJHKKK",
    "KKTjHHHHHHHHHHHjjjjjjjjjTTTWWWWWWWWWWFIIIIIIOOOOJJHKKK.",
    "KKTjjHHHHHHHjjjjjjjjjjjTTWWWWWWWWWWWFIIIIIIOOOJJJHHKK..",
    "KKTTjHHHHHjjjjjjjjjjjTTWWWWWWWWWWWWIIIIIIOOOOJJJHHKKK..",
    "KKTTjjHHHjjjjjjjjjjjTWWWWWWWFWWWIIIIIIIOOOOOJJJHHKKK...",
    "KKTTTjjHjjjjjjjjTTTWWWWWWWWWFIIIIIIIIOOOOOJJJJHHKKK....",
    "KKHTTjjjjjTTTTTTTWWWWWWWWWWFIIIIIIIOOOOOJJJJHHHKKK.....",
    "KKHJJTjjTTTTTTTWWWWWWWWWWWFIIIIIIOOOOOJJJJHHHKKKK......",
    "KKHJJJWTTTTTWWWWWWWFWWWFFFIIIIIOOOOOJJJJHHHKKKKK.......",
    "KKHJOOWWWWWWWWWWWWWIIIIIIIIIIOOOOOJJJJHHHKKKKK.........",
    "KKHJJOOWWWWWWWWWWWIIIIIIIIIOOOOOJJJJHHHKKKKK...........",
    "KKHJJTTFWWWWWWWWWIIIIIIIIOOOOOJJJJHHHKKKKK.............",
    "KKHJJJTTIIIWWWFIIIIIIIIOOOOOJJJJHHHKKKKK...............",
    "KKHHJJJTTIIIIIIIIIIIIOOOOOJJJHHHHKKKKK.................",
    "KKKHHJJOTTTTTIIIIIIOOOOOJJJHHHHKKKKK...................",
    ".KKKHHJJOTTTTTTOOOOOOOJJJHHHHKKKKK.....................",
    "..KKKHJJOOOOOOOOOOOOJJJHHHHKKKKK.......................",
    "...KKHHJJOOOOOOOOOJJJHHHHKKKKK.........................",
    "...KKKHHJJJJOOOOJJJHHHHKKKKK...........................",
    "....KKKHHHHHJJJJJHHHHKKKKK.............................",
    ".....KKKHHHHHHHHHHHKKKKK...............................",
    "......KKKKKKHHHHHKKKKK.................................",
    ".......KKKKKKKKKKKKK...................................",
    "...........KKKKKKK....................................."
  ] };

  const glaze = { x: 7, y: 5, rows: [
    "..................................WWI......",
    "..................................WWWWI....",
    ".................................WWWWWWI...",
    "........................WWI......WWIIWWWWI.",
    "........................WWWI.....WWI.IWWWWI",
    ".......................WWWWWI...WWWI..IIWWI",
    ".......................WWIWWWWI.WWII....III",
    ".......................WWIIWWWWIWWI........",
    ".............WWI.......WWI.IIWWWWWI........",
    ".............WWWI.....WWWI...IWWWII........",
    ".............WWWWWI...WWII....IWWI.........",
    "............WWWWWWWI..WWI......III.........",
    "............WWIIIWWWI.WWI..................",
    "..WWI.......WWI..IWWWWWWI..................",
    "..WWWWI.....WWI...IWWWWII..................",
    "..WWWWWI....WWI....IIWWI...................",
    ".WWWIWWWWI..WWI......III...................",
    ".WWIIIWWWWIWWWI............................",
    ".WWI..IIWWWWWII............................",
    ".WWI....IWWWWI.............................",
    "WWWI.....IIWWI.............................",
    "WWII.......III.............................",
    "WWI........................................",
    "III........................................"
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 34) % 60;
    paint(pastry);
    const reach = Math.min(49, k * 2, (60 - k) * 5);
    glaze.rows.forEach((row, j) => {
      for (let i = 0; i < reach && i < row.length; i++) dot(glaze.x + i, glaze.y + j, row[i]);
    });
    if (k > 22 && k < 46) {
      const u = k - 23;
      const y = 11 + Math.round(Math.min(u, 10) * .87 + Math.max(0, u - 10) ** 2 * .19);
      if (u < 11) for (let j = 11; j < y; j++) span(48, j, 2, "W");
      disk(49, y, 3, "O");
      disk(49, y - 1, 2, "F");
      dot(48, y - 2, "W");
    }
    return canvas;
  };
})();
return eclair_16bit;
},
function(){
const planetarium_16bit = (() => {
  // 夜のプラネタリウム　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", f: "#49266a", h: "#9c6cfa",
    i: "#cbb7ff"
  };

  const hall = { x: -2, y: -1, rows: [
    "........................KKKKKKKKK.........................",
    "....................KKKKKKKKKKKKKKKKKKK...................",
    ".................KKKKKKKKDDDDDDDKKKKKKKKK.................",
    "...............KKKKKKDDDDDffffffDDDDDDKKKK................",
    "..............KKKKDDDDffiiibbaaaaaffffDDKKK...............",
    "............KKKKDDDfiiiiiiibbbbbbbbafffDDKKKK.............",
    "...........KKKKDDfiiiiiiibbbbbbbbbbbbbfffDKKKK............",
    ".........KKKKDDDhhiiibbbbbbbbbbbbbbbaaaaffDDKKKK..........",
    "........KKKKDDfhhhbbbbbbbbbbbbbbaaaaaaaaaafDDKKKK.........",
    ".......KKKDDfahhhbbbbbbbbbbbaaaaaaaaaaaaaaaffDDKKK........",
    "......KKKDDfhhhhbbbbbbbbbaaaaaaaaaaaaaaaaaaaffDDKKK.......",
    "......KKDDfhhhhbbbbbbbbaaaaaaaaaaaaaaaaaaaaaaffDDKK.......",
    ".....KKKDfhhhbbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaafffDKKK......",
    "....KKKDDhhhbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaffDDKKK.....",
    "...KKKDDfhhbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaffDDKK.....",
    "...KKDDfabbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaffDKKK....",
    "..KKKDfabbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaffDDKK....",
    "..KKDDfabbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaafffDKKK...",
    "..KKDfabbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaffDDKK...",
    ".KKKDfabbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaafffDKKK..",
    ".KKDDfbbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaafffDDKK..",
    ".KKDfabbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaffffDKK..",
    ".KKDfaaabbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaffffDKKK.",
    "KKKDaaaaaabbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaafffDKKKK",
    "KKDBCCCaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaafSSSBBKK",
    "KKDBCCCCCCCaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaSSSSSSSBBKK",
    "KKDBBBCCCCCCCCCaaaaaaaaaaaaaaaaaaaaaaaaaaaaSSSSSSSSSBBBBKK",
    "KKKKDBBBBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSSSSSBBBBBBKKKK",
    ".KKKKHDDBBBBBBCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSBBBBBBDDKKKKK.",
    "...KKHOOODDfBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDHKKKK...",
    "...KKHOIFFFFDffBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDOOHKK.....",
    "...KKHOIFFFFFFDDDDDDDDDDDDDDDDDFFFFIIIIIIIIIIIIOOOHKK.....",
    "...KKHOIFFFFbbbbFFFFFFTTIIITTTTJJFFIIIIIbbbbIIIOOOHKK.....",
    "...KKHOIFFFbYYYYbFFFTTIIIIIIITTTTJFIIIIbYYYYbIIOOOHKK.....",
    "...KKHOIFFacYYYcbaFFTIIIIIIIIITTTJJIIIacGGGcbaIOOOHKK.....",
    "...KKHOIFFacYYYcbaFTTIIIIIIIIITTTTJHIIacGGGcbaIOOOHKK.....",
    "...KKHOIFFacYYYcbaFTTIIIIIIIIITTTTJJIIacGGGcbaIOOOHKK.....",
    "...KKHOIFFabYYYbbaFTTTIIbbbbbbbTTTJJIIabGGGbbaIOOOHKK.....",
    "...KKHOIFFFabbbbaFHJJJJbcccIccbbJJJJHIIabbbbaIIOOOHKK.....",
    "...KKHOIFFFFaaaaFFJJJJacccWWcccbaJJJJIIIaaaaIIIOOOHKK.....",
    "...KKHOHHHFFFFFFFFJJJHaccWWWcccbaHJJJIIIIIIIIIIHHHHKK.....",
    "...KKHOHHHHHHFFFFFJJJHaccWWIcccbaHJJJIIIIIIHHHHHHHHKK.....",
    "...KKHOOOHHHHHHHHFJJJHacWWWIcccbaHJJJIIHHHHHHHHHHHHKK.....",
    "...KKHHHOOOOHHHHHHJJJHacWWcIcccbaHJJJHHHHHHHIOHHHHKKK.....",
    "...KKKKHHHHOOOOIHHJJJHaccccIcccbaHJJJHHHIIIOHHHHKKKK......",
    "....KKKKKHHHHOOOOOJJJHabcccIccbbaHJJJIIIOOHHHHHKKKK.......",
    "......KKKKKKHHHHOOJJJJHabbbIbbbaHJJJJIHHHHHHHKKKK.........",
    "........KKKKKKKHHHJJJJJHaaaaaaaHJJJJJHHHHHHKKKKK..........",
    "...........KKKKKKHHJJJJJHHHHHHHJJJJJKKKKKKKKKK............",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "................KKKKKKKKKKKKKKKKKKKKK....................."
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = (t + 48) % 72;
    paint(hall);
    const stars = [[9,19],[17,13],[23,19],[33,16],[32,8],[42,13],[41,20],[33,16]];
    for (let i = 0; i < stars.length; i++) {
      const age = k - i * 6;
      if (age < 0 || k > 63 + i) continue;
      const [x, y] = stars[i];
      if (i && k < 63) {
        const [u, v] = stars[i - 1];
        for (let j = 0; j <= Math.min(age * 2, 10); j++) {
          dot(u + Math.round((x - u) * j / 10), v + Math.round((y - v) * j / 10), "d");
        }
      }
      shine(x, y, age < 4 ? 2 : 1, "W");
      dot(x, y, "Y");
    }
    return canvas;
  };
})();
return planetarium_16bit;
},
function(){
const ginkgo_16bit = (() => {
  // 銀杏の秋枝　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e"
  };

  const limb = { x: 0, y: 12, rows: [
    ".............KK............K...................",
    "............KJJK..........KHKK.................",
    "............KJJK..........KHHHK................",
    "............KJJJK........KHHHHHK...............",
    ".............KJJK........KHHHHHK...............",
    ".............KJJJK......KHHHHHHK...............",
    "..............KJJK......KHHHHHK................",
    "..............KJJK.....KHHHHHHK................",
    "..............KJJJK....KHHHHHHK....KKKKKKKKKKK.",
    "...............KJJK...KHHHHHHHKKKKKHHHHHOOOHHHK",
    "...............KJJK...KHTTHHHKKHHHHOOOOOHHHHKK.",
    "...............KJJJK.KHTTTHHHHOOOOOHHHHHHHKK...",
    "................KJJKKHTTTHHOOOHHHHHHHHHKKK.....",
    "................KJJJHTTTHHHHHHHHHHHHHKK........",
    ".................KJJTTTHHHHJJHHHHKKKK.KKK......",
    "................KHJJTTHHHHHJJJKOK...KKOOOKK....",
    "...............KHHJJJHHHHHKKJJKKOK.KTGGGTOOK...",
    ".............KKHHTTJJHHHHK.KJJJKKOKTGGGGGTOJK..",
    "...........KKHHHTTTJJHHHK...KJJJJKTTGYYGGTTOK..",
    ".........KKHHHOTTTHHHHHK...KOTTTOJTTGYYGGTTOK..",
    ".......KKHHHOOOTTHHHHHK...KOTTTTTOTTTGGGTTTOJK.",
    ".....KKHHOOOOOOHHHHHHK...KOOTIITTOTTTTTTTTTOJK.",
    "...KKHOOOOOOOHHHHHHHK....KOOTIITTOTTTTTTTTTOJK.",
    ".KKHOOOOOOHHHHHHHHHK.....KOOOTTTOOOTTTTTTTOJK..",
    "KHOOOOOHHHHHHHHHHHK......KOOOOOOOOOJTTTTTOOJK..",
    ".KOOOHHHHHHHHHHHHK.......KOOOOOOOOOJJJOOOJJJK..",
    ".KHHHHHHHHHHHHHKK.........KOOOOOOOJHJJJJJJJK...",
    "..KHHHHHHHHHKKK...........KHOOOOOJJHKKJJJKK....",
    "..KHHHHHHKKK..............KHHHJJJHHHK.KKK......",
    "...KHHKKK..................KHHHHHHHK...........",
    "....KK......................KKHHHKK............",
    "..............................KKK.............."
  ] };

  const left = { x: -1, y: 7, rows: [
    ".............KKKKKKKK....",
    ".........KKKKOOOOOOOOK...",
    ".....KKKKOOOKOGYYYYYOOK..",
    "....KOOOOYGOKOGYYYYYYOOK.",
    "...KOOOYYYGOOOGYYYYYYGOK.",
    "..KOOYYYYYYGOOGYYYYYYYGOK",
    "..KYYYYYYYYGOOGYYYYYYGOOK",
    ".KOYYYYYYYYGGOGYYIYYGGOK.",
    "KOGYYYYGYYYYGOGYYIYGGOOK.",
    "KOYYYGGTGGYYGGGYYIGGGOK..",
    "KOYGGGGGTGGGGGGYIGGGOOK..",
    "KOGGGGGGGTGGGGGYIGGGOK...",
    "KOGGGGGGGGTGGGGGIGGOOK...",
    "KOOOGGGGGGGTGGGGIGGOK....",
    ".KKOOOOOGGGGTGGIGGOOK....",
    "...KKKKOOOGGGTGIGGOK.....",
    ".......KKKOOGGTIGOOK.....",
    "..........KKOGGGGOK......",
    "............KOOGOOK......",
    ".............KOOOK.......",
    "..............KKOK.......",
    "................K........"
  ] };

  const top = { x: 17, y: -1, rows: [
    "......KKK.......KK.........",
    ".....KJJJKKK...KJJKK.......",
    "...KKJYYYYJJK..KJGYJKKK....",
    "..KJJYYYYYGJK.KJJGYYJJJKK..",
    ".KJGYYYYYYGJJKKJGYYYYYJJJK.",
    "KJGYYYYYYYYGJKJJGYYYYYYGJK.",
    "KJYYYYYYYYYGJKJGYYYYYYYYJJK",
    ".KJYYYYYYYYGGJJGYYYYYYGGGJK",
    ".KJGYYTYYYYGGJGYYYYYGOGGGJK",
    ".KJGYYGTYYYYGGGYYYGGOGGGJK.",
    ".KJGGYGTGGYYGGYYGGOOGGJKK..",
    "..KJGGGGTGGYGGGGGOGGGJK....",
    "..KJGGGGGTGGGGGGOGGJJK.....",
    "..KJJGGGGGTGGGOOGGJKK......",
    "...KJJJGGGTGGOGGGJK........",
    "....KKJJGGGTOGGJKK.........",
    "......KJJGGGGGJK...........",
    ".......KKJJGJJK............",
    ".........KKJKK.............",
    "...........K..............."
  ] };

  const free = { x: -1, y: -13, rows: [
    ".........KKKKKKK........",
    "........KOOOOOOOK.......",
    ".......KOOGGGYGGOK......",
    ".......KOGGGYYYYGOK.....",
    "......KOOGYYYYYYYYGK....",
    ".....KOOGYYYYYYYYYYGK...",
    ".....KOGYYYYYTYYYGGOOK..",
    "....KOGGGGYYTYGGGOOOK...",
    "...KOOGGGGTTGGGOOOKKKK..",
    "...KOGGGGTGGGOOOOOOOOOK.",
    "..KOGGGGTGGGGGGGGGGYYOK.",
    ".KOGGGTTGGGGGGGYYYYYYOK.",
    ".KOGGTGGGGGYYYYYYYYYYOOK",
    "KOGGTGGGGYYYYYYYYYYYYYOK",
    ".KOOGTTTGGGGYYYYYYYYYYOK",
    "..KKOOGGTTTTTTGYYYYYYYOK",
    "....KKOOGGGGGGTTTTYYYYOK",
    "......KKOOGGGGGGYYYYYOK.",
    "........KKOOOGGGGYYGOOK.",
    "..........KKOOOGGGGGOK..",
    "............KKKOOGGOOK..",
    "...............KKKOOK...",
    "..................KK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    const a = t * Math.PI / 36;
    paint(limb);
    tilt(left, 15, 27, .13 * Math.sin(2 * a));
    tilt(top, 28, 17, .11 * Math.sin(2 * a - 1));
    if (t < 62) {
      const fall = Math.max(0, (t - 21) / 40);
      const x = Math.round(32 + 5 * Math.sin(fall * 3 * Math.PI) - 9 * fall);
      const y = 24 + Math.round(fall * (19 + 6 * fall));
      tilt(free, 9, 0, fall * 5.2 + .16 * Math.cos(2 * a), x, y);
    }
    return canvas;
  };
})();
return ginkgo_16bit;
},
function(){
const kettlegrill_16bit = (() => {
  // 炭火の丸いグリル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    G: "#ffbf2f", Y: "#fff28a", o: "#ff6b22"
  };

  const grill = { x: -1, y: 5, rows: [
    "......................KKKKKKKKK......................",
    "...................KKKEEEEEEEEEKKK...................",
    "................KKKERRRRRRRRREEEEEKKK................",
    "...............KERRRRRRRRRRRRRRREEEEEK...............",
    ".............KKRRRRRRRRRRRRRRRRRRREEEEKK.............",
    "............KRRRRPPPPPPPPPRRRRRRRRRREEEEK............",
    "...........KRRRPPPPPPPPPPPPPRRRRRRRRREEEEK...........",
    "..........KRRPPPPPPPPPPPPPPPPPRRRRRRRREEEEK..........",
    ".........KRRRPPPPPPPPPAAAAAAAAARRRRRRRREEEEK.........",
    "........KRRRPPPPAAAAAAAAAAAAAAAAAAAAARRREEEEK........",
    ".......KRRRRPAAAAAAAAAKKKKKKKKKAAAAAAAAAREEEK........",
    ".......KRRAAAAAAKKKKKKKKKKKKKKKKKKKKKAAAAAAEEK.......",
    ".......KRAAAAKKKKKKKKKKKKKKKKKKKKKKKKKKKAAAAEK.......",
    "......KRAAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAAEK......",
    "......KAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAK......",
    ".....KAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAK.....",
    ".....KAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAK.....",
    "....KKAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAKK....",
    "..KKBBDAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAADBBKK..",
    ".KBBBBMDAAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAADMBBBBK.",
    "KBBBKKMMDAAAAKKKKKKKKKKKKKKKKKKKKKKKKKKKAAAADMMKKBBBK",
    "KBBK..KMMDAAAAAAKKKKKKKKKKKKKKKKKKKKKAAAAAADMMK..KBBK",
    "KBBBKKKMMMDDDAAAAAAAAAKKKKKKKKKAAAAAAAAADDDMMMKKKBBBK",
    ".KBBBBBMEMMMMDDDAAAAAAAAAAAAAAAAAAAAADDDMMMMEMBBBBBK.",
    "..KKBBBBMEMMMMMMDDDDDDAAAAAAAAADDDDDDMMMMMMEMBBBBKK..",
    "....KKKKMEEEEMMMMMMMMMDDDDDDDDDMMMMMMMMMEEEEMKKKK....",
    "........KMEEPPERMMMMMMMMMMMMMMMMMMMMMEEEEEEMK........",
    "........KMMEPPPEERRRRRMMDDDDDDDREEEEEEEEEEMMK........",
    ".........KMMEPPPPEEERRRDSSBBSSDDEEEEEEEEEMMK.........",
    "..........KMMEPPPPEEEEKDSSBBSSDDKEEEEEEEMMK..........",
    "...........KMMMEPPPEEEEKDDDDDDDKEEEEEEMMMK...........",
    "............KMMMEPPEEEEEKKKKKKKEEEEEEMMMK............",
    ".............KKMMMMEEEEEEEEEEEEEEEMMMMSDK............",
    "..............KDAMMMMMEEEEEEEEEMMMMMDSSDK............",
    ".............KDAAADMMMMMMMMMMMMMMMKDDSSSDK...........",
    ".............KDAADDKKKKMMMMMMMKKKK.KDDSSDK...........",
    ".............KDAADDK...KKDBBDK.....KDDSSSDK..........",
    "............KDAAADK.....KDBBDK......KDDSSDK..........",
    "............KDAADDK.....KDBBDK......KDDSSDK..........",
    "..........KKDAAADDK.....KDBBDK.......KDSSSDKK........",
    ".........KBBBAADDK......KDBBDK.......KDDSSBBBK.......",
    "........KBBBBBADDK......KDBBDK.......KDDSBBBBBK......",
    ".......KBBBABBBDK.......KDBBDK........KDBBBABBBK.....",
    "......KKBBAAABBKK.......KDDDDK........KKBBAAABBKK....",
    "......KKBAAAAABKK.......KDDDDK........KKBAAAAABKK....",
    "......KKKBAAABKKK........KKKK.........KKKBAAABKKK....",
    ".......KKKBABKKK.......................KKKBABKKK.....",
    "........KKKKKKK.........................KKKKKKK......",
    ".........KKKKK...........................KKKKK.......",
    "..........KKK.............................KKK........"
  ] };

  const heat = { x: 9, y: 16, rows: [
    "...........RRRRRRRE.............",
    "..........RPPPPPRRREE...........",
    "..RRRRRE.RPPPPPPPRRRE..RRRRRE...",
    "RRRPPPRRRMRPPPPPRRREERRRPPPRRRE.",
    "RRPPPPPRBBBBBBBDRRBBBBBDPPPPRRE.",
    "RRRPPPRBBBBBBBBBBBBBBBBBBDPRRREM",
    ".MRRRRBBBBBBBBBBBBBBBBBBBDRREMM.",
    ".MMMMMKBBBBBBBBBBBBBBBBBBDKMMMM.",
    "....MMMKBBBBBBBDKKBBBBBDKKMM....",
    "........KKKKKKKKKKKKKKKKKK......",
    "..........KKKKK.....KKK........."
  ] };

  const fire = { x: 11, y: 0, rows: [
    ".............H................",
    "............HMH...............",
    "............HMMH..............",
    "............HMRMH.............",
    "............HMRRMH............",
    "............HMRRMMH...........",
    ".....H.....HMMRRRMMH..........",
    "....HMH....HMMRRRRMMH.........",
    "...HMMH....HMMRRRRMMH...H.....",
    "...HMMMH...HMRRRRRRMH..HMH....",
    "..HMMRMH.HHMRRoRRRRMH.HMMMH...",
    "..HMMRMHHMMRRoooRRRMHHMMMMH...",
    ".HMMRRRMMMRRRooooRRMHHMMRMMH..",
    ".HMMRRRMMRRRoooooRRMHMMRRMMH..",
    "HMMRRRRRRRRRooooooRMMMRRRRMMH.",
    ".HMRRRRRRRRoooGoooRMRRRRoRMMH.",
    ".HMMRRRoRRoooGGGooRRRRoooRRMMH",
    "..HMRRRooRoooGGGGoRRRooooRRMMH",
    "..HMRRRoooooGGYGGGRRoooooRRMH.",
    "...HMRooooooGGYYGGooooGoRRMMH.",
    "...HMRoooooGGYYYYGGooGooRRMH..",
    "....HMoooooGGYYYYGGGGGooRMMH..",
    ".....HMMMoGGYYYYYYGGGoRMMMH...",
    "......HHMMMGYYYYYGGGMMMMHH....",
    "........HMMMMGYYGMMMMMHH......",
    ".........HHHHHMMMMMMHH........",
    "..............HHHHHH.........."
  ] };

  const mesh = { x: 7, y: 17, rows: [
    "..............AA.....AA...............",
    "..............AA.....AA...............",
    ".......AA.....AA.....AA.....AA........",
    "CCCCCCCAACCCCCAACCCCCAACCCCCAACCCCCCCB",
    "BBBBBBBAABBBBBWABBBBBCABBBBBAABBBBBBBB",
    ".......WA.....WA.....CA.....AA........",
    ".......WA.....WA.....CA.....AA........",
    "..CCCCCWACCCCCWACCCCCCACCCCCAACCCCCB..",
    "..BBBBBWABBBBBWABBBBBCABBBBBAABBBBBB..",
    ".......WA.....WA.....CA.....AA........",
    ".......AA.....WA.....AA.....AA........",
    "..............AA.....AA..............."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const fuel = .5 + .5 * Math.cos(a);
    paint(grill);
    if (fuel > .14) paint(heat);
    if (fuel > .25) {
      const scale = (fuel - .25) / .75;
      fire.rows.forEach((row, j) => {
        const y = fire.y + j + Math.round(17 * (1 - scale));
        if (y > 23) return;
        const drift = Math.round((23 - y) * .15 * Math.sin(a * 4 + j * .23));
        for (let i = 0; i < row.length; i++) dot(fire.x + i + drift, y, row[i]);
      });
    }
    paint(mesh);
    return canvas;
  };
})();
return kettlegrill_16bit;
},
function(){
const checkpointtimer_16bit = (() => {
  // 残り時間の延長　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", a: "#202e63"
  };

  const watch = { x: 0, y: -2, rows: [
    "...................KKKKKKKKKKKKKK....................",
    "..................KKKKKKKKKKKKKKKK...................",
    ".................KKKBBBBBBBBBBBBKKK..................",
    "................KKKBAAAAAAAAAAAABKKK.................",
    "................KKDSSSSSSSSSSSSSBDKK.................",
    "................KKDBSSSSSSSSSSSBBDKK.................",
    "................KKKDBBBBBBBBBBBBDKKK....KKKKKK.......",
    ".................KKHDDDDDDDDDDDDHKK....KKKKKKKK......",
    ".................KKHGGGGGGGGGGGOHKK....KKHTTTKKKKK...",
    "................KKKHGGGGGGGGGGGOHKK....KKHTTTTKKKKK..",
    "..............KKKKKHJGYYYYYGJGOOHKK....KKHTTTTTGHKK..",
    "............KKKKKGYYYYYYYYYYYYYGKKKKK..KKHHTTTTTHKK..",
    "..........KKKKKYYYYYYYYYYYYYYYYYYYKKKKKKKKHHTTTTTKKK.",
    ".........KKKKGYYYYYYYYHHHHHYYYYYYYYGKKKKKHGHHTTTTTKKK",
    "........KKKOYYYYYYHHHHSSSSSHHHHYYYYYYJKKHGGGHHTTTTHKK",
    ".......KKKOYWWYYHHSSSSSSSSSSSSSHHYYYYYJHGGGGGHHTTTHKK",
    "......KKKGYWWWHHSSSSSSWWWWWSSSSSSHHYYYYGGGGGHHHHHHHKK",
    ".....KKKOYWWWHSSSSCWWWWWaaWWWWCSSSSHYYYYJGGHHHKHHHHKK",
    "....KKKOYWWWHSSSCWWWWWWWaaWWWWWWCSSSHYYYYJHHHKKKKKKKK",
    "....KKOGWWWHSSSWWSSWWWWWaaWWWWWSSWSSSHYYYGHHKKKKKKKK.",
    "...KKKGWWWHSSSWWWSSSWWWWaaWWWWWSSWWSSSHYYYGKKK.......",
    "...KKOWWWHSSSWWWWWSSWWWWWWWWWWSSSWWWSSSHYYYJKK.......",
    "..KKKWWWYHSSWWWWWWSSWWWWWWWWWWSSWWWWWSSHYYYGKKK......",
    "..KKOWWYHSSCWWWWWWWWWWWWWWWWWWWWWWWWWCSSHYYGJKK......",
    ".KKKGYYYHSCWSSWBBBWWWWWWWWWWWWWWWWWWSSCSHYYYGKKK.....",
    ".KKHGYYHSSWWSSSBBBBWWWWWWWWWWWWWWWSSSSWSSHYYGHKK.....",
    ".KKJGYYHSCWWWSSBBBBBBWWWWWWWWWWWWWSSSWWCSHYYGJKK.....",
    ".KKJYYYHSCWWWWWWBBBBBBWWWWWWWWWWWWWWWWWCSHYYYJKK.....",
    "KKKGYYYHSCWWWWWWWBBBBBBWWWWWWWWWWWWWWWWCSHYYYGKKK....",
    "KKHGYYHSSWWWWWWWWWWBBBBBBWWWWWWWWWWWWWWWSSHYYGHKK....",
    "KKHGYYHSCWWWWWWWWWWWBBBBBBWWWWWWWWWWWWWWCSHYYGHKK....",
    "KKHGYYHSCWaaaaWWWWWWWBBBBBBWWWWWWWWWaaaaCSHYYGHKK....",
    "KKHGYYHSCWaaaaWWWWWWWWWBBBBWWWWWWWWWaaaaCSHYYGHKK....",
    "KKHGYYHSCWWWWWWWWWWWWWWWBBBWWWWWWWWWWWWWCSHYYGHKK....",
    "KKHGGYYHCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCHYYGGHKK....",
    "KKHJGYYHSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSHYYGJHKK....",
    "KKKJGYYHSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSHYYGJKKK....",
    ".KKHGGYHSCWWWWSSWWWWWWWWWWWWWWWWWWSSWWWCSHYGGHKK.....",
    ".KKHGGYYHCCWSSSSWWWWWWWWWWWWWWWWWWSSSSCCHYYGGHKK.....",
    ".KKHJGYYHSCCSSSWWWWWWWWWWWWWWWWWWWWSSSCSHYYGJHKK.....",
    ".KKKHGGYYHCCWWWWWWWWWWWWWWWWWWWWWWWWWCCHYYGGHKKK.....",
    "..KKHJGGYHSCCWWWWWSSWWWWWWWWWWSSWWWWCCSHYGGJHKK......",
    "..KKKHGGYYHSCCWWWWSSWWWWWWWWWWSSSWWCCSHYYGGHKKK......",
    "...KKHHOOYYHSCCWWSSSWWWWaaWWWWWSSWCCSHYYGGHHKK.......",
    "...KKKHOOOYYHSCCCSSWWWWWaaWWWWWSSCCSHYYGGJHKKK.......",
    "....KKHHOOOYYHSCCCCWWWWWaaWWWWCCCCSHYYGGJHHKK........",
    "....KKKHHOOOYYHHCCCCCCWWaaWCCCCCCHHYYGGGHHKKK........",
    ".....KKKHHOOOGYYHHCCCCCCCCCCCCCHHYYGGGJHHKKK.........",
    "......KKKHHOOOGYYYHHHHCCCCCHHHHYYYGGGJHHKKK..........",
    ".......KKKHHOOOGGGYYYYHHHHHYYYYGGGGGHHHKKK...........",
    "........KKKHHOOGGGGGGGYYYYYGGGGGGGHHHHKKK............",
    ".........KKKKHHHHGGGGGGGGGGGGGGGHHHHKKKK.............",
    "..........KKKKKHHHHHJGGGGGGGJHHHHHKKKKK..............",
    "............KKKKKHHHHHHHHHHHHHHHKKKKK................",
    "..............KKKKKKKHHHHHHHKKKKKKK..................",
    "................KKKKKKKKKKKKKKKKK....................",
    "....................KKKKKKKKK........................"
  ] };

  const hand = { x: 20, y: 14, rows: [
    "....K....",
    "...KMK...",
    "...KMK...",
    "...KMK...",
    "...KRRK..",
    "..KMRRK..",
    "..KMRRK..",
    "..KMRRK..",
    "..KMRRK..",
    "..KMRRK..",
    "..KMRRK..",
    "..KMRRK..",
    ".KMAAAMK.",
    ".KCCCAAK.",
    "KDCCCAADK",
    "KDCCCAADK",
    "KDDAAADDK",
    ".KDDDDDK.",
    "..KDDDK..",
    "...KMK...",
    "....K...."
  ] };

  const plus = { x: 30, y: 30, rows: [
    "..........KKKKK..........",
    ".........KVVVVVK.........",
    "........KUUUUUNNK........",
    ".......KVWWWWUNNVK.......",
    ".......KVWWWWUNNVK.......",
    ".......KVLLUUUNNVK.......",
    ".......KVLLUUUNNVK.......",
    "...KKKKKVLLUUUNNVKKKKK...",
    "..KVVVVVVLLUUUNNVVVVVVK..",
    ".KULLLLLLLLLLLLLLLLLLLNK.",
    "KVULLLLLLLLLLLLLLLLLLLNVK",
    "KVUUUUUUULLUUUUUUUUUUUNVK",
    "KVUUUUUUULLUUUUUUUUUUUNVK",
    "KVUUUUUUULLUUUUUUUUUUUNVK",
    "KVNNNNNNNLLUUUNNNNNNNNNVK",
    ".KNNNNNNNLLUUUNNNNNNNNNK.",
    "..KVVVVVVLLUUUNNVVVVVVK..",
    "...KKKKKVLLUUUNNVKKKKK...",
    ".......KVLLUUUNNVK.......",
    ".......KVUUUUUNNVK.......",
    ".......KVUUUUUNNVK.......",
    ".......KVUUUUUNNVK.......",
    "........KNNNNNNNK........",
    ".........KVVVVVK.........",
    "..........KKKKK.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    const k = (t + 36) % 60;
    paint(watch);
    const rewind = Math.min(1, Math.max(0, (k - 6) / 23));
    tilt(hand, 24, 29, (1 - Math.cos(rewind * Math.PI)) * -Math.PI + .48);
    if (k >= 25 && k < 56) {
      const bounce = Math.sin((k - 25) * Math.PI / 8) * Math.max(0, 1 - (k - 25) / 19);
      paint(plus, 0, -Math.round(6 * bounce));
      if (k >= 32 && k < 40) shine(39, 33, 2);
    }
    return canvas;
  };
})();
return checkpointtimer_16bit;
},
function(){
const splitpane_16bit = (() => {
  // 二画面に分ける　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff",
    f: "#49266a", g: "#7241b1", h: "#9c6cfa"
  };

  const display = { x: -2, y: 4, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK...",
    "..KKKbWWWWWWWWWWWWWWWWWWdddddddddddddddddddddddddddbKKK..",
    ".KKKbccccccccccccccccccccccccccccccccccccccccccccccbbKKK.",
    "KKKbccccccccccccccccccccccccccccccccccccccccccccccccbbKKK",
    "KKaccccDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDcccbaKK",
    "KKacccDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDccbaKK",
    "KKaccDDnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnDDcbaKK",
    "KKaccDDnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnDDcbaKK",
    "KKaccDDnnnnnnnYYYGnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnDDcbaKK",
    "KKaccDDnnnnnYYYYYYYGnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnDDcbaKK",
    "KKaccDDnnnnYYFFFFYYYGnnnnnnnnnnnnnnWnnnnnnnnnnnnnnDDcbaKK",
    "KKaccDDnnnnYYFFFFYYYGGnnnnnnnnnnnnWWWnnnnnnnnnnnnnDDcbaKK",
    "KKaccDDnnnYYYYYYYYYYYGnnnnnnnnnnnWWWWWnnnnnnnnnnnnDDcbaKK",
    "KKaccDDnnnYYYYYYYYYYYGGnnnnnnnnnnWWWWWWnnnnnnnnnnnDDcbaKK",
    "KKaccDDnnnYYYYYYYYYYYGGnnnnnnnnnWWWWWWWWnnnnnnnnnnDDcbaKK",
    "KKaccDDnnnGYYYYYYYYYGGGnnnnnnnnWWWWWWWWWWnnnnnnnnnDDcbaKK",
    "KKaccDDnnnnYYYYYYYYYGGnnnnnnnnWWWWWWWWWWWWnnnnnnnnDDcbaKK",
    "KKaccDDnnnnGYYYYYYYGfGnnnnnnnWWWgWWWWWWWWWWnnnnnnnDDcbaKK",
    "KKaccDDnnnnnGGYYYGGfffnnnnnnnWWgggWWWWffWWWWnnnnnnDDcbaKK",
    "KKaccDDnnnnnnGGGGGffhfnnnnnnWggghggfWffffffWWnnnnnDDcbaKK",
    "KKaccDDnnnnnnnnGGffhhgfnnnnWggghhgfffffffffffnnnnnDDcbaKK",
    "KKaccDDnnnnnnnnnffhhggffnnngggghhhffffffffffffnnnnDDcbaKK",
    "KKaccDDnnnnnnnnffhhhgggffngggghhhhfffffffffffffnnnDDcbaKK",
    "KKaccDDnnnnnnnffhhhhggggfnggghhhhhhfffffffffffffnnDDcbaKK",
    "KKaccDDnnnnnnffhhhhgggggfggghhhhhhhffffffffffffffnDDcbaKK",
    "KKaccDDnnnnnfghhhhhggggggggghhhhhhhfffffffffffffffDDcbaKK",
    "KKaccDDnnnnfghhhhhhgggggggghhhhhhhhhfffffffffffhhdDDcbaKK",
    "KKaccDDnnnfghhhhhhgggggggghhhhhhhhhhfffffffhhhhdddDDcbaKK",
    "KKaccDDnnfghhhhhhhggggggghhdddddddddhffhhhhhhdddddDDcbaKK",
    "KKaccDDnfghhhhhhhhhhgggdddddddddddddddddddddddddddDDcbaKK",
    "KKaccDDdddddhhhhhhhdddddddddddddddddddddddddddddddDDcbaKK",
    "KKaccDDddddddddddddCCCCCCCCCCdddddddddddddddddddddDDcbaKK",
    "KKaccDDdddddddddddddddddddddddddddddddddddddddddddDDcbaKK",
    "KKaccDDdddddddddddddddddddddddddddddddddddddddddddDDcbaKK",
    "KKacccDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDccbaKK",
    "KKabcccDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDccbbaKK",
    "KKKabccccccccccccccccccccccccccccccccccccccccccccccbbaKKK",
    ".KKKabccccccccccccccccccccccccccccccccccccccccccccbbaKKK.",
    "..KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK..",
    "...KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const forest = { x: 16, y: 12, rows: [
    "dddddddddddddddddddddddddddddddd",
    "dddddddddddddddddddddddddddddddd",
    "dddddddddddddddddWWWdddddddddddd",
    "dddddddddddddddWWWWWWWdVdddddddd",
    "ddddddddddddddWWWWWWWWWLVddddddd",
    "dddddddddddWWWWWWWWWWWVLVddddddd",
    "ddddddddWWWWWWWWWWWWWWLLVVdddddd",
    "dddddddWWWWWWWWWWWWWWVLUVVdddddd",
    "ddddddddWWWWWWWWWWWWdLLUVVVddddd",
    "dddddddddVdWWWWWddddVLLUVVVddddd",
    "dddddddddLddddddddddLLLUVVVVdddd",
    "nnnnnnnnVLVnnnnnnnnVLLUUVVVVnnnn",
    "nnnnnnnnLLVnnnnnnnnLLLUUVVVVVnnn",
    "nnnnnnnVLLVVnnnnnnVLLUUUVVVVVnnN",
    "nnnnnnnLLLVVnnnnnnVUUUNNVVVVVVNN",
    "nnnnnnVLLVVVVnnnnVVVNNNNVVVVVVNN",
    "nnnnnnLLLVVVVNnnnnnVNNNVVVVVNNNN",
    "nnnnnVLLLVVVVNNNNNnNNNNVVVVVNNNN",
    "nnnnnLLLLVVVVVNNNNNNNNNVVVVVVNUU",
    "nnnnVLLLLVVVVVNNNNNNNNNVVVVVVVUU",
    "nnnnLLLVVVVVVVVNNNNNNNNVVVVVVVVU",
    "nnNVVVVVVVVVVVVNNVVVVVVVVVVVVVVU",
    "NNNNUUUUHHUUUUUUVVVVVVVVVVVVVVVV",
    "UUUUUUUUHHUUUUUUUUUUUUHHHUUUUUUU",
    "UUUUUUUUHHUUUUUUUUUUUUHHHUUUUUUU",
    "UUUUUUUUHHUUUUULLLLUUUHHHUUUUUUU",
    "UUUUUUUUUUUUUUUUUUUUUUHHHUUUUUUU",
    "UUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUU"
  ] };

  const handle = { x: -1, y: -1, rows: [
    "....K....",
    "...KSKK..",
    "..KSWWWK.",
    ".KSAASSK.",
    "KBAAAASBK",
    "KBAABASBK",
    "KBAABASBK",
    "KBAABASBK",
    "KBAABASBK",
    "KBAABASBK",
    "KBSAASSBK",
    ".KBSSSBK.",
    "..KBSBK..",
    "...KBK...",
    "....K...."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 24) % 60;
    paint(display);
    const progress = Math.max(0, Math.min(1, (k - 3) / 10, (56 - k) / 8));
    const split = 26 + Math.round(7 * Math.sin(Math.max(0, k - 15) * Math.PI / 18));
    const h = Math.round(28 * progress);
    for (let j = 0; j < h; j++) {
      const row = forest.rows[j];
      for (let x = split; x < 48; x++) dot(x, 12 + j, row[x - forest.x]);
      span(split - 2, 12 + j, 5, "B");
      span(split - 1, 12 + j, 3, "W");
    }
    if (progress === 1) paint(handle, split - 3, 20);
    return canvas;
  };
})();
return splitpane_16bit;
}
]);
