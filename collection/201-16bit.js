window.pixelBatch("201-16bit",[
function(){
const samurai_16bit = (() => {
  // 若武者　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    s: "#f39964", t: "#ffdab3"
  };

  const legs = { x: 1, y: 34, rows: [
    "................KKKKKKKKKKK...........",
    ".......KKKKKKKKKKKKKKKKKKKKK..........",
    "......KKKKKKKKKKKDDDDDDDDDKKK.........",
    "......KKDDDDDDDDDDDDDDDDDDDKK.........",
    ".....KKKDDDDDDDDDDDDDDDDDDDKKK........",
    ".....KKDDDDDDDDDDDDDDDDDDDDDKK........",
    "....KKKDDDDDDDDDDDDDDDDDDDDDKKK.......",
    "....KKDDDDDDDDDDDDDDDDDDDDDDDKKK......",
    "....KKDDDDDDDDDDDDDDDDDDDDDDDDKKK.....",
    "...KKKDDDDDDDDDDDDDDDDDDabbbbbaKKK....",
    "...KKDbBBBBBbDDDDDDDDDDabSSSSbbaKK....",
    "..KKKbBCCCCBBbDDDDDKDDDaSSSSSSbaKK....",
    "..KKDGGGGGGGGbDDDDKKDDDaSGGGGGGGKK....",
    "..KKDbCCCCCCBbDDDKKKDDDaSSSSSSbaKKK...",
    ".KKKDbBCCCCBBbDDDKKKKDDabSSSSbbaDKKK..",
    ".KKDDbbBBBBBbbDDKKKKKDDaabbbbbaaDDKKK.",
    "KKKDDDbbbbbbbDDKKK.KKDDDaaaaaaaDDDDKK.",
    "KKDDDDDDDDDDDDDKK..KKKDDDDDDDDDDDDDKKK",
    "KKDDDDDDDDDDDDKKK...KKDDDDDDDDDDDDDDKK",
    "KKKKKKKKKKKKKKKK....KKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKK......KKKKKKKKKKKKKKKK."
  ] };

  const armor = { x: -1, y: -2, rows: [
    "........KKK........................KKK..",
    ".......KKKKK......................KKKKK.",
    ".......KKOKKK....................KKKOKK.",
    ".......KKKOKKK..................KKKOOKK.",
    "........KKGOKKKKKKKKKKK........KKKOGOKK.",
    "........KKKGKKKKKKKKKKKKK.....KKKOGGKKK.",
    ".........KKGGGKKDDDKKKKKKKKKKKKKOGGOKK..",
    ".........KKKGGGDKKKKKKKKKKKKKKKOGGGOKK..",
    ".......KKKKKGGGGGOKKKKKKKKBDKOGGGGOOKK..",
    "......KKKKDDDYYYGGGOOKKKKOOOGGGGGGOKKK..",
    ".....KKKDDDBBYYYYYGGGGOOOGGGGGGGGOOKK...",
    "....KKKDDBBBBKGYYYYYYGGGGGGGGGGOOOKKK...",
    "...KKKKDBBBBBKOOGYYYYYGGGGGGGGOODKKK....",
    "..KKKKDDBBBBBKKOOOGGYYYYGGGGOOODDKKK....",
    "..KKKDDBBBBBKKKKKOOOHYYYGGHOODDDDDKKK...",
    ".KKKKDBBBBBBKKKKKKKOHYYYGGHDDDDDDDDKKK..",
    ".KKKDDBBBBBBDDDDDDDDHHGGGHHDDDDDDDDDKKK.",
    ".KKKDBBBBBBDBGGGGGGGGHHHHHGGGGGGGGGGDKKK",
    "KKKKbbbbbbKDBBBBBBBBBBHHHBBBBBBBBBBDDKKK",
    "KKKbSSSSSSSKDDDDDDDDDDDDDDDDDDDDDDDDKKKK",
    "KKaSSRRSSSSSKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKaSSRRSSSSSbaDDDKKKKKKttttttKKKKKtKKK..",
    "KKaSSRRSSSSSbaDDDttKKKKttttttKKKtttKK...",
    "KKaaaRRaaaaaaaDDDtKWWKtttttttKWWKttKK...",
    "KKaaaRRaaaaaaaDDttKWWKtttttttKWWKtsKK...",
    "KKaSSRRSSSSSbaDDttKKKKtttttttKKKKtKKK...",
    "KKaSSRRSSSSSbaDDttKBBKtttttttKBBKtKK....",
    "KKaaaRRaaaaaaaDPPPPKKtttttttttKKtsKK....",
    "KKaaaRRaaaaaaaDPPPPtttttHHHtttttsKKK....",
    "KKabSRRSSSSbbaDstttttttttttttttsKKK.....",
    "KKKabRRbbbbbaDKssstttttttttttsKKKKKKK...",
    ".KKKaaaaaaaaDDKKssssstttttsssKKKKKKKKK..",
    "..KKKKKaKKKKKKKKKKKKsssssKKKKbaKKKKKKKK.",
    "...KKKKaaaKKKKKKKKKKKKKKKKKaaaaKKKKKKKK.",
    "..KKKKKaaaRRKKKKKKKKKKKKKaaaaaaKKKKKKKK.",
    "..KKKKKRRRRRRSSSKKKKKSSSSSSSSbaKKKKKKKK.",
    "..KKKRRRRRRSSSSSSSSSSSSSSSSSSbaKKKKKKKK.",
    "..KKKRRRaaaaaaaaaaaaaaaaaaaaaaaKKKKKKKK.",
    ".KKKKKKaaaaaaaaaaaaaaaaaaaaaaaaKKKKKKK..",
    ".KKKKKKabGGGGGGGGGGGGGGGGGGGGGaKKKKKKK..",
    ".KKKKKKKaGGGGGGGGGGGGGGGGGGGGGKKKKKKKK..",
    "KKKKKKKKKGMMMMMMMMMMMMMMMMMMMMKKKKKKKK..",
    "KKKKKKKKKKMMMMMMMMMMMMMMMMMMMMKKKKKKKK..",
    "KKKKKKBBBBBBBBBBBKKKKKKBBBBBBBBBBKKKKK..",
    "KKKKKKBBBBBBBBBBBKKKKKKBBBBBBBBBBKKKK...",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKK...KKKKKKKKKKKKKK......",
    "......KKKKKKKK........KKKKKKKKK.........",
    "........KKKK...........KKKK............."
  ] };

  const blade = { x: 14, y: 22, rows: [
    "..........................................K.",
    "........................................KKBK",
    ".......................................KBBBK",
    "......................................KBBCK.",
    "....................................KKBCCBK.",
    "...................................KBCCCBBK.",
    ".................................KKCCCCBBK..",
    "...............................KKCCCCCCBBK..",
    "............................KKKCCWWCCCBBK...",
    "............KKK.........KKKKCWWWWCCCCBBK....",
    "...........KGGGK.....KKKCCWWWCCCCCCCBBK.....",
    "...........KGGGK..KKKCCWWWCCCCCCCCBBKK......",
    "...........KGGGGKKCWWWWCCCCCCCBBBBBK........",
    "...........KGGGGCWWCCCCCCCCBBBBBBKK.........",
    "........KKKKRGGGDDCCCCCBBBBBBBKKK...........",
    "....KKKKRRRRRGGGGDCCBBBBBBKKKK..............",
    ".KKKRRRRRRRRRGGGGDBBBBBKKK..................",
    "KRRRRRRRRDDDDDGGGDBBKKK.....................",
    "KRRRRDDDDDDDDDGGGGKK........................",
    "KDDDDDDDDDDKKKGGGGK.........................",
    "KDDDDDDKKKK...KGGGK.........................",
    ".KKKKKK.......KGGGK.........................",
    "...............KKK.........................."
  ] };

  const arm = { x: 5, y: 29, rows: [
    "....KKKKKK............",
    "...KbbbbbbK...........",
    "..KbcccccbbK..........",
    ".KbcccccccbbK.KKK.....",
    "KacccccccccbaKDDDKK...",
    "KacaaaaaaaaBBBBBBBDK..",
    "KacaaaaaaaaBSYYYYBDDK.",
    "KabcccccccBBSSSSSBBDK.",
    ".KabcccccbBBSSSSSBBDKK",
    "..KabbbbbbBBBBBBBBBDKK",
    "...KaaaaaaKBBBBBBBDDKK",
    "....KKKKKKKBBBBBBBDKK.",
    "..........KKKKDDDKKKK.",
    "...........KKKKKKKKK..",
    "............KKKKKKK...",
    "..............KKK....."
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
    const t = frame % 48;
    const stage = (t + 16) % 48;
    const slash = Math.min(1, Math.max(0, Math.min((stage - 6) / 4, (34 - stage) / 10)));
    const y = Math.round(3 * Math.min(1, Math.max(0, Math.min(stage - 1, 36 - stage) / 5)));
    paint(legs);
    paint(armor, 0, y);
    blade.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = blade.x + i - Math.round(19 * (1 - slash));
        if (x > 14) dot(x, blade.y + j + y, row[i]);
      }
    });
    paint(arm, Math.round(2 * slash) - 2, y);
    if (stage >= 11 && stage <= 17) {
      const n = stage - 11;
      shine(32 + 4 * n, 38 - Math.round(n * 1.7), 3);
    }
    return canvas;
  };
})();
return samurai_16bit;
},
function(){
const jellymage_16bit = (() => {
  // 深海のクラゲ姫　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", G: "#ffbf2f",
    X: "#3bd7bf", z: "#9cffe7", a: "#202e63", n: "#bcf4ff",
    f: "#49266a", g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff",
    p: "#ff90b5"
  };

  const tendrils = { x: 0, y: 21, rows: [
    ".......KKK....................................",
    "......KhhhKKKK................................",
    "......KhhhhhhhKKKK.......KKK......KKKKKKK.....",
    "......KhihhhhhKgggKKK...KhhhKKK..KgggggggK....",
    "......KhiiihhKKggggggK..KhhhhhhK.KgggggggK....",
    "......KhiiihhKKggggggK...KhhhhhK.KggghhggK....",
    "......KhiihhhKKggggggK...KhhiihhKKggghhggK....",
    "......KhiihhhKKgghhggK...KhhiihhK.KgghhggK....",
    "......KiiihhK.KgghhggK....KhiihhK.KgghhggK....",
    "......KiihhhK.KgghhggK....KhiiihK.KgghhggK....",
    "......KiihhhKKggghhgK......KhiihhKKgghhggK....",
    ".....KhiihhK.KgghhhgK......KhiihhKKgghiiggK...",
    "....KhhihhhK.KgghhggK......KhiihhK.KggiiiggK..",
    "...KhhiihhK..KgghhggK.......KiiihK..KggiiggK..",
    "..KhhiihhK...KggiiggK.......KhiihhK..KgiiiggK.",
    ".KhhiihhhK...KggiiigK......KhhiihhK..KggiigggK",
    ".KhhihhhK.....KggiiggK.....KhiiihhK...KgiiiggK",
    ".KhhihhK......KggiiigK....KhhiihhK.....KgiiggK",
    ".KhiihK........KggiiigK...KhiiihhK.....KgggggK",
    "KhhiihhK........KggiigK..KhhiihhK.....KggggggK",
    "KhhiiihK........KggiiigK.KhiiihhK.....KgggggK.",
    "KhhhiihhK........KghhigKKhhiihhK......KgggggK.",
    ".KhhiihhK........KghhggK.KhiihhK.....KgggggK..",
    ".KhhhihhhK.......KghhggK.KhhhhK......KggggK...",
    "..KhhhhhK........KghhggK..KhhhhK......KKKK....",
    "...KhhhhK.......KgghhggK..KhhhhhK.............",
    "...KhhhK........KgghhgK....KhhhhK.............",
    "....KhK.........KgggggK.....KKhhhK............",
    ".....K...........KggggK.......KKK.............",
    "..................KKggK.......................",
    "....................KK........................"
  ] };

  const hood = { x: -2, y: -1, rows: [
    "....................KKKKKKKKKKK....................",
    "................KKKKKKKKKKKKKKKKKKK................",
    "..............KKKKKKKgggggggggKKKKKKK..............",
    "............KKKKKggghhhhhhhgggggggKKKKK............",
    "..........KKKKKghhhhhhhhhhhhhhhgggggKKKKK..........",
    ".........KKKKhhhhhhhhhhhhhhhXXhhhhggggKKKK.........",
    "........KKKhhhiiiiiiiiiiihhhXXhhhhhhggggKKK........",
    ".......KKKhhiiiiinnnnniiiinnnnnhhhhhhggggKKK.......",
    "......KKKhiiiiizznnnnniiiznnnnnzzhhhhhggggKKK......",
    ".....KKKhhiiiizzziiiiiiiiznnnnnzzhhhhhhggggKKK.....",
    "....KKKhhiiiizzziiiiiiiiiinnnnnhhhhhhhhzzgggKKK....",
    "....KKhhhiiizzziiiiiiiiiiiiiXXhhhhhhhhhzzggggKK....",
    "...KKKhhiiiizziiiiiiiiiiiiiiiiihhhhhhzzzzzzggKKK...",
    "...KKhhhhiiiiiiiiiiiiiiifffffihhhhhhhzzzzzzgggKK...",
    "..KKKhhhhiiiiiiiihhhfffffffffffffhhhhhhzzhggggKKK..",
    "..KKghhhhhihhhhhhhfffffffffffffffffhhhhzzhgggggKK..",
    "..KKghhhhnnnnhhhffffffKKKffffffffKKKfhhhhhgggggKK..",
    ".KKKghhhhnnnnhhffffffKKGKKffffffKKGKKfhhhhgggggKKK.",
    ".KKfhhhhhhhhhhhffffffKWWGKffffffKWWGKfhhhggggggfKK.",
    ".KKfhhhhhhhhhhffffffKGWWGGKffffKGWWGGKfhhggggggfKK.",
    ".KKhhhhhhhhhhhffffffKGGGGGKffffKGGGGGKfhhhhhhggfKK.",
    ".KKfiiiiiiihhBffffffKGGGGGKffffKGGGGGKfiiiiiihhfKK.",
    "KKKiiiiiiiiihhaffffffKGGGKffffffKGGGKfiiiiiiiihhKK.",
    "KKiiiiiiiiiiihaffppppKKGKKffffffKKGKKpppiiiiiiihKKK",
    "KKiiiiiiiiiiihfafppppfKKKffffffffKKKfpppiiiiiiihfKK",
    "KKiiiiiiiiiiihfaaafffffffffffffffffaiiiiiiiiiiihfKK",
    "KKfiiiiiiiiihhfaaaaafffffffffffffaaafiiiiiiiiihhfKK",
    "KKKfiiiiiiihhfaaaaaaaaaafffffaaaaaaaafiiiiiiihhfKKK",
    ".KKfffhhhhhfffaaaaaaaaaaaaaaaaaaaaaaafffhhhhhfffKK.",
    ".KKKfffffffffggaaaaaaaaaaaaaaaaaaaaaaafffffffffKKK.",
    "..KKKKKfffgggggghhhhggaaaaaaaaaggggggggggfffKKKKK..",
    "...KKKKKffgggggggggghhhhhhhggggggggggggggffKKKKK...",
    "......KKKffgggggggggggggggggggggggggggggffKKK......",
    ".......KKKfffgggggggggggggggggggggggggfffKKK.......",
    "........KKKffffgggggggggggggggggggggffffKKK........",
    ".........KKKKffffgggggggggggggggggffffKKKK.........",
    "..........KKKKKffffffgggggggggffffffKKKKK..........",
    "............KKKKKfffffffffffffffffKKKKK............",
    "..............KKKKKKKKfffffffKKKKKKKK..............",
    "................KKKKKKKKKKKKKKKKKKK................",
    ".....................KKKKKKKKK....................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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
    const t = frame % 36;
    const phase = t * Math.PI / 18;
    const squeeze = Math.round(3 * (1 - Math.cos(phase * 2)) / 2);
    const y = Math.round(2 * Math.sin(phase * 2 + 0.6));
    bend(tendrils, (j) => Math.sin(phase * 2 - j / 5) * j / 7, y);
    hood.rows.forEach((row, j) => {
      const w = row.length - squeeze * 2;
      for (let i = 0; i < w; i++) dot(hood.x + squeeze + i, hood.y + j + y, row[Math.floor(i * row.length / w)]);
    });
    if (t % 18 < 5) shine(27 - Math.round(squeeze / 4), 7 + y, 3 - Math.abs(2 - t % 18));
    return canvas;
  };
})();
return jellymage_16bit;
},
function(){
const beaver_16bit = (() => {
  // 丸太のビーバー　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", I: "#ffdf9e"
  };

  const fur = { x: -3, y: -2, rows: [
    "...........................KKK.........................",
    "..........................KKKKK.....KKK..KKKKK.........",
    "...................KKKKKKKKKOKKK..KKKKKKKKKKKKKK.......",
    ".................KKKKKKKKKKOOOKKKKKKKOKKKKJJJKKKK......",
    "................KKKKJJJJJKKOOOOKKKKOOOOOOOOOOOJKKK.....",
    "...............KKKOOOOOOOJOOOOOOJOOOOOOOOOPPPOJJKK.....",
    "...............KKOOOOOOOOOOOOOOOOOOOOOOOJPPPPPOJKKK....",
    "..............KKKOOOOPPPOOOOOOOOOOOOOOOOOJJPPPPJHKK....",
    "..............KKOOOOPPPOOOOOOOOOOOOOOOOOOOJJJPPJHKK....",
    "..............KKOOOPPPOOOTTTTTTTTTTTOOOOOOOJJJPJHKK....",
    "..............KKOOOPPOOOTTTTTTTTTTTTTOOOOOOOJJJHKKK....",
    "..............KKHOOPOOOTTTTTTTTTTTTTTTOOOOOOOJJJKKK....",
    "..............KKKOOOOOOTTTTTTTTTTTTTTTOOOOOOOJJJJKK....",
    "...............KKHOOOOTTTTTTTTTTTTTTTTTOOOOOOOJJJKKK...",
    "...............KKKHOOOOTTTTTTTTTKKKTTTOOOOOOOKKJJHKK...",
    "................KKKOOOOTTTTTTTTKKWWKTTOOOOOOKWWKJJKK...",
    "................KKKOOOOOTTTTTTTKKWWKTTTOOOOOKWWKJJKKK..",
    "................KKHOOOOOOTTTTTTKKKKKTTTTIIIIKKKKJJHKK..",
    "................KKHOOOOOOTTTTTTKHHHKIIIIIBBBBBHKIJHKK..",
    "................KKHOOOOOTTTTTTTTKKKIIIIIBBBBBBBIIIHKK..",
    "................KKHJOOOOTTTTTTTTTTIIIIIKBBBBBBBKIIIKKK.",
    "................KKHJOOOTTTPPPPPTTIIIIIIKBBBBBBBKIIIIKKK",
    "................KKKHJOOTTTPPPPPTIIIIIIIKKBBBBBKKIIIIIKK",
    ".....KKKKK.......KKHJJOTTTTTTTTTIIIIIIHHHHHKKKKIIIIIIKK",
    "....KKKKKKKKKK..KKKHJJJOTTTTTTTTIIIIHHHHHHHHHIIIIIIIIKK",
    "...KKKHHHKKKKKKKKKOOHJJJTTTTTTTTTIIHHHHHHHHHHHIIIIIIKKK",
    "..KKKHHHHHHHHKKKKOOOHHJJJTTTTTTTTTHHHHHHHHHHHHHIIIIKKK.",
    ".KKKHHHHJJHHHHKKKOOOOHHJJJTTTTTTTTTHHHHHHHHHHHIIIIKKK..",
    "KKKHHHJJJHJHJHHKOOOOOOHHJJJJTTTTTTTTHHHHHHHHHIIIIKKK...",
    "KKHHJJJJJJHJJJHHOOOOOOOHHHJJJJJTTTTTJJHHHHHIIHKKKKK....",
    "KKHHJJHJJHJHJJHHOOOOOOOOHHHHJJJJJJJJJJJJJHHHHKKKKK.....",
    "KKHHJJJHHJJHJJJHOOOOOOOOOOHHHHHJJJJJJJHHHHHITKK........",
    "KKKHJJHJHJJJHJHHOOOOOOOOOOOOHHHHHHHHHHHHHIIITKKK.......",
    ".KKHHHJJJHJJJHJHOOOOOOOOOOOOTTTIHHHHHIIIIIIITHKK.......",
    ".KKHHJJJJHJJHJHHOOOOOOOOOOOTTTIIIIIIIIIIIIIIITKK.......",
    ".KKHHJJJJJHHJJJHOOOOOOOOOOOTTTIIIIIIIIIIIIIIITKK.......",
    ".KKHHJJJJJHHJJJHOOOOOOOOOOOTTTIIIIIIIIIIIIIIITKK.......",
    ".KKKHJJJJHJJHJJHJOOOOOOOOOOTTTIIIIIIIIIIIIIIITKK.......",
    "..KKHHJJHJJJJHJJJOOOOOOOOOOTTTIIIIIIIIIIIIIIITKK.......",
    "..KKHHHHJJJJJJHJHJOOOOOOOOOOTTTIIIIIIIIIIIIITKKK.......",
    "..KKKHHHJJJJJJHHHJJOOOOOOOOOTTTIIIIIIIIIIIIITKK........",
    "...KKKHHHJJJJJHHHHJJOOOOOOOOTTTIIIIIIIIIIIIITKK........",
    "....KKKHHHHJJJHJHHJJJOOOOOOOTTTTIIIIIITTTTTJTKKK.......",
    ".....KKKHHHHJHJJJHHJJJTTTTTJJTTTIIIITTTTTTTTTJKKK......",
    "......KKKHHHHJJJJJHHTTTTTTTTTJJTTIITTTTTTTTTTTJKKK.....",
    ".......KKKHHHHHHHHHTTTTTTTTTTTJJTTITTTTTTTTTTTJHKK.....",
    "........KKKHHHHHHHTTTTTTTTTTTTTJHTTTTTTTTTTTTTJHKK.....",
    ".........KKKKKKKHHHTTTTTTTTTTTJJHTTHTTTTTTTTTJHHKK.....",
    "..........KKKKKKKKHHTTTTTTTTTJJHHJHTHHTTTTTJHHHKKK.....",
    "...............KKKKHHHTTTTTJJHHHHHHHKHHHHHHHHHKKK......",
    ".................KKKHHHHHHHHHHHHHKKKKKKKHHHKKKKK.......",
    "..................KKKKKHHHHHKKKKKKKKKKKKKKKKKKK........",
    "...................KKKKKKKKKKKKKKK.....KKKKK...........",
    "......................KKKKKKK.........................."
  ] };

  const wood = { x: 16, y: 24, rows: [
    "..............................KK........",
    "..........................KKKKHHKK......",
    ".....KKKKK............KKKKHHHHHJJHKK....",
    "...KKJJJJJKK......KKKKHHHHHHJTTTOOOOK...",
    "..KOOOOOOOJJK.KKKKHHHHHHHTTTTOOJJJOOHK..",
    ".KOOOOOOOOOJJKOOOHHHHTTTTOOOOOOOOOOJHHK.",
    "KOOOOOOOOOOOJGGGGOOTTOOOOOOOOOOOOOOJJHK.",
    "KOOOOOOOOOOOJHJJJGOOOOOOOOOOOOOOOOOOJJK.",
    "KOOOOOOOHHOOJHGGGJGOOOOOJJJOOOHOOOOOJHK.",
    "KHOOOOOOOOHHJHGGGGJOOJJJJJJOOOOHHOOOJHHK",
    ".KHOOOOOOOJJHGTGGGJGOJJJJJJHOOOOOOOJJHHK",
    ".KHHHJJJJJHHHTTTGGGJOHJJJJJJOOOOOOOJHHHK",
    "..KHHHHHHHHHTTTTTGGJOHJJJJJJHHHJJJHHHHHK",
    "...KKKHHHHGJGTTTGGGJOHJJJHHHJHHHHHHHHHHK",
    "......KKKKGGJGTGGGJOOJJHHJJJJJJHHHHHHKK.",
    ".........KHGJGGGGGJOHJJJJJJHHHHHHKKKK...",
    ".........KHHGJGGGJOHHJJJHHHHHKKKK.......",
    "..........KHHHJJJHHHJHHHHHKKK...........",
    "...........KHHHHHHHHHHKKKK..............",
    "............KKHHHHKKKK..................",
    "..............KKKK......................"
  ] };

  const teeth = { x: 33, y: 22, rows: [
    "..HHHHHH..",
    ".HWWWWWWH.",
    "HWWWBWWWWH",
    "HWWWBWWWWH",
    "HWWWBWWWWH",
    "HWWWBWWWWH",
    ".HWWBWWWH.",
    "..HHHHHH.."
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    paint(fur);
    const bite = t < 24 ? Math.round(2 - 2 * Math.cos(t * Math.PI / 4)) : 0;
    paint(wood, 0, -bite);
    paint(teeth, 0, bite > 2 ? 1 : 0);
    if (t >= 4 && t < 28) {
      const k = (t - 4) % 8;
      if (k < 6) {
        disk(41 + 2 * k, 26 - k + Math.floor(k * k / 3), 1, "I");
        disk(38 + k, 27 + k, 1, "T");
      }
    }
    return canvas;
  };
})();
return beaver_16bit;
},
function(){
const crossbow_16bit = (() => {
  // 鋼の弩　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce"
  };

  const bow = { x: -2, y: -2, rows: [
    "...................KKKKK........................",
    "..................KKKKKKK.......................",
    ".................KKKOOOKKKKK....................",
    "................KKKOYYYOKKKKKK..................",
    "................KKHGGGGOHDDKKKK.................",
    "................KKHOGGOOHSSDDKKKK...............",
    "................KKKHOOOHDSCCSDKKKK..............",
    ".................KKKHHHKDDCCCSDDKKK.............",
    "..................KKKKKKKDDCCCSDDKKKK...........",
    "...................KKKKKKKDDCCCSDDKKKK..........",
    "........................KKKDDCCCCSDDKKK.........",
    ".........................KKDDDCCCCSDDKKK........",
    ".........................KKKDDDSCCCSDDKK........",
    "..........................KKKDDDSCCCSDKKK.......",
    "...........................KKKDDDSWWSDDKK.......",
    "............................KKKDDSWWSSDKKK......",
    ".............................KKDDDWWWSDDKK......",
    ".............................KKKDDSWWSSDKK......",
    "..............................KKKDSWWWSDKKK.....",
    "...............................KKDDSWWSDDKK.....",
    "...............................KKDDSWWSSDKKK....",
    "...............................KKKDSWWWSDDKK....",
    "................................KKDDSWWSDDKK....",
    "................................KKDDSWWSDDKK....",
    "................................KKDDSSSSDDKK....",
    "...........KKKKKKKKKKKKKKKKKKKKKKKDDSOOODDKKKK..",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKDOYYYODKKKKK.",
    "......KKKKKKHHHHHHHHHHHHHHHHHHHHHHHHGGGGOHHHHKK.",
    "...KKKKKKHHHHHTIIIIIIIIIIIIIIIIIIIIHGGGGOHJJJKK.",
    ".KKKKKKHHHTTTTTIIIIIIIIIIIIIIIIIIIIHGGGGOHJJJKKK",
    "KKKKHHTTTTTTTTTJJJJJJJJJJJJJJJJJJJJHGGGGOHJJJHKK",
    "KKHJTTTTTTTJJJJJJJJJJJJJJJJJJJJJJJJHGGGGOHHHHHKK",
    "KKHJTTTJJJJJJJJJJJJJJJJJJHHHHHHHHHHHOGGOOHHHHHKK",
    "KKKJJJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHOOOHDKKKKKK",
    ".KKHJJJJJJJJJHHHHHHHHHHHHHKKKKKKKKDSSHHHDDKKKKK.",
    ".KKHJJJJJJHHHHHKHHHHHHHHHKKKKKKKKKDSSAASDDKK....",
    ".KKHJJHHHHHHKKKKHHHHHHHHHKK....KKDSSSAASDKKK....",
    ".KKKHHHHHKKKKKKKHHHHHHHHKKK....KKDSSAAADDKK.....",
    "..KKHHKKKKKKK.KKHHHHHHHHKK....KKKDSSAASDKKK.....",
    "..KKKKKKKK....KKHHHHHHHKKK....KKDSSAAADDKK......",
    "...KKKK.......KKHHHHHHHKK....KKKDSSAASDKKK......",
    "..............KKHHHHHHKKK...KKKDSSAAADDKK.......",
    "..............KKKKKKKKKK...KKKDSSSAASDKKK.......",
    "...............KKKKKKKK....KKDDSSAAADDKK........",
    "..........................KKKDSSSAADDKKK........",
    ".........................KKKDSSSSDDKKKK.........",
    "...................KKKKKKKKDSSSSDDKKKK..........",
    "..................KKKKKKKKDSSSSDDKKK............",
    ".................KKKOOOKDDSSSDDKKKK.............",
    "................KKKOYYYODDSSDDKKKK..............",
    "................KKHGGGGOHSSDKKKK................",
    "................KKHOGGOOHDDKKKK.................",
    "................KKKHOOOHDDKKK...................",
    "................KKDDHHHDKKKK....................",
    "................KKKKKKKKKKK.....................",
    ".................KKKKKKKK......................."
  ] };

  const bolt = { x: 2, y: 17, rows: [
    "....................................KK...........",
    ".KKKKKKKKK.........................KBBKK.........",
    "KMRRRRRRRMK........................KBWBBKK.......",
    ".KMRRRRRRRMKK.......................KBWWBBKK.....",
    "..KMRRRRRRRRMKKKKKKKKKKKKKKKKKKKKKKKKBWWWWBBKK...",
    "...KMMRRRRRRRMIIIIIIIIIIIIIIIIIIIIIIIIBWWWWWBBKK.",
    "...KHMMMMMMMMMMIIIIIIIIIIIIIIIIIIIIIIIBWWWWWWWBBK",
    "...KMMMMMMMMMMHHHHHHHHHHHHHHHHHHHHHHHHBBBBBBBBKK.",
    "..KMMMMMMMMMKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBBBKK...",
    ".KMMMMMMMMMK........................KBBBBBKK.....",
    "KMMMMMMMMKK........................KBBBBKK.......",
    ".KKKKKKKK..........................KBBKK.........",
    "....................................KK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 17, 1, 1);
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
    const t = frame % 40;
    const age = (t + 12) % 40;
    const fired = age >= 20 && age < 29;
    const tension = fired ? 0 : Math.max(0, Math.min(12, age - 4));
    const middle = 16 - tension;
    for (let y = 3; y <= 48; y++) {
      const x = Math.round(middle + Math.abs(y - 24) * (19 - middle) / 22);
      span(x, y, 2, "D");
      dot(x + 1, y, "F");
    }
    paint(bow);
    if (age < 23 || age >= 29) {
      const dx = fired ? 5 * (age - 19) : 12 - tension;
      paint(bolt, dx);
    }
    return canvas;
  };
})();
return crossbow_16bit;
},
function(){
const donut_16bit = (() => {
  // いちごドーナツ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", X: "#3bd7bf", z: "#9cffe7", c: "#258ee8",
    d: "#64ceff", i: "#cbb7ff", m: "#981859", r: "#de4180",
    p: "#ff90b5", u: "#ffcedc", y: "#9b7d71"
  };

  const ring = { x: -2, y: 2, rows: [
    "....................KKKKKKKKKKKK.......................",
    "...............KKKKKKKKKKKKKKKKKKKKKK..................",
    ".............KKKKKKKKGGppppppprKKKKKKKKK...............",
    "...........KKKKKGGppppppppppppppppprKKKKKKK............",
    ".........KKKKKGppuuuuuuupppppppppppppprKKKKK...........",
    "........KKKKGpuuuuuuuuudduupppGGpppppppprrKKKK.........",
    ".......KKKGuuuuuuuuuudddduuuuuGGpppppppppprKKKK........",
    "......KKKpuuuuuuuuuddddduuuuuuGGGpppppzzzppprKKK.......",
    ".....KKKpuuuuuuWWWWddduuuuuuuuuGGpppzzzzzpppprKKK......",
    "....KKKpuuuuuuWWWWWWupppppuuuuuGGpppzzzppppppprKKK.....",
    "...KKKppuuuuuWWWupppppppmmmmmpuuupppppppppppppprKKK....",
    "...KKGpuuuuuWWWppppppmmmmrrrrrmmuuppppppppppppprrKKK...",
    "..KKKppuuuuWWWpppppmmmrrrrrrrrrrrmpppppppppppppprrKK...",
    "..KKpppuuuWWWpppppmmmrrrrHHHHHrrrrmppppppYYpppppprKKK..",
    ".KKKppppuWWWpppppmmrrrHHHHHHHHHHHrrrpppppYYYYpppprrKK..",
    ".KKGppppuWWuppppmmmrrHHHHHHHHHHHHHrrmpppppYYYYppprrKK..",
    ".KKppppppuuuppppmmrrHHHHHTTTTTHHHHHrrpppppppYYpppprKKK.",
    "KKKpppppppuuupppmmrHHHHTTKKKKKTTHHHHrppppppppppppprrKK.",
    "KKGppppppppuuupmmrrHHTKKKKKKKKKKKTHHrrpppppppccppprrKK.",
    "KKGpppppppppppummrHHTKKKKK...KKKKKTHHrppppppcccppprrKK.",
    "KKGppppppppppppmmrHHKKK.........KKKHHrpppppcccpppprrKK.",
    "KKGrpppiiiiiipppmmHKKK...........KKKHppppppccpppprrrKKK",
    "KKGmpppiiiiiipppmmrKK.............KKrpppppppppppprrmJKK",
    "KKOGppppppppppppmmmKKK...........KKKmpppppppppppprrJJKK",
    "KKOGrppppppppppYYmmrKKK.........KKKrppppWWWppppprrrJJKK",
    "KKJGmrppppppppYYYpmmTKKKKK...KKKKKTppWWWWWWpppprrrmJJKK",
    "KKJOGrppppppppYYpppmmTKKKKKKKKKKKTpppWWWWpppppprrrJJJKK",
    "KKHOGmrppppppYYYpppppmmTTKKKKKTTppppppprpppppprrrmJJHKK",
    "KKHOOGmrpppppYYprpppppppmTTTTTppppppppprrpppprrrmOJJHKK",
    "KKKJOGmmrppppppprrppppppppppppppppppYYpprppprrrmmJJJKKK",
    ".KKJOOGmmppppppprrppppXXppppppppppYYYYpprrrrrrmmOJJJKK.",
    ".KKHJOOGmrppppprrrppppXXXpppppppppYYYppprrrrrmmOJJJHKK.",
    ".KKHJJOOGmppppprrmpppppXXpppppppprppppprrrrmmmOJJJJHKK.",
    ".KKKHJJOOmWppprrmmpppppXXXpppppppmppppprrmmmOOJJJJHKKK.",
    "..KKHHJJOOmWWrrmmrrrrrrpXXpppprrrmrppprrrmmOOJJJJHHKK..",
    "..KKKHJJJOOmmmmmmmmrrrrrrrrrrrrrrrmrrrrrmOOOJJJJJHKKK..",
    "...KKKHJJJOOmmmGmmmmmmmmrrrrrrrmmmmmrrrmmOOJJJJJHKKK...",
    "....KKHHJJJOOOOOGGGmmmmmmmmmmmmmmmmmmmmmOOJJJJJHHKK....",
    "....KKKHHJJJJOOOOOOOOGGGmmmmmmmOOOOOmmmOJJJJJJHHKKK....",
    ".....KKKHHHJJJJOOOOOOOOOOOOOOOOOOOOOOOJJJJJJHHHKKK.....",
    "......KKKHHHJJJJJJOOOOOOOOOOOOOOOOOJJJJJJJJHHHKKK......",
    ".......KKKKHHHJJJJJJJJJOOOOOOOJJJJJJJJJJJHHHKKKK.......",
    "........KKKKHHHHJJJJJJJJJJJJJJJJJJJJJJJHHHHKKKK........",
    "..........KKKKHHHHHJJJJJJJJJJJJJJJJJHHHHHKKKK..........",
    "...........KKKKKHHHHHHHHJJJJJJJHHHHHHHHKKKKK...........",
    ".............KKKKKKHHHHHHHHHHHHHHHHHKKKKKK.............",
    "...............KKKKKKKKKHHHHHHHKKKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKKKK..................",
    ".......................KKKKKKKKK......................."
  ] };

  const chip = { x: -2, y: -2, rows: [
    ".jjj.",
    ".yyH.",
    "KHHHK",
    ".HHH.",
    "..K.."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    paint(ring);
    for (const [x, y, delay] of [[40, 19, 0], [29, 13, 5], [24, 32, 10]]) {
      const age = (t + 24 - delay) % 44;
      const lift = age < 8 ? y - Math.round(y * age * age / 64) : [0, 3, 4, 3, 0][age - 8] || 0;
      paint(chip, x + Math.round(lift / 3), y - lift);
    }
    if (t >= 9 && t < 16) shine(9 + t - 9, 16 - (t - 9), 4 - Math.abs(12 - t));
    return canvas;
  };
})();
return donut_16bit;
},
function(){
const well_16bit = (() => {
  // つるべ井戸　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    a: "#202e63", d: "#64ceff", n: "#bcf4ff"
  };

  const house = { x: -1, y: -2, rows: [
    "....................KKKKKKKKKKKKK....................",
    "..................KKKKKKKKKKKKKKKKK..................",
    ".................KKKKHHHHHHHHHHHKKKK.................",
    "................KKKHJJJJJJJJJJJJJHKKK................",
    "..............KKKKHJJRPPRRRRRRJJJJHKKKK..............",
    ".............KKKKJJRPPPPRREERRRJJJJMKKKK.............",
    "............KKKHJJRPPPPRRREERREEJJJJJHKKK............",
    "..........KKKKHJJRPPPRRRREEERREEEJJJJJHKKKK..........",
    ".........KKKKHJRPPPPRRRRREERRRREERJJJJJHKKKK.........",
    "........KKKHJJRPPPPRRRRREEERRRREEERJJJJJHHKKK........",
    "......KKKKHJRRPPPRRRRRRREERRRRRREERJJJJJJMHKKKK......",
    ".....KKKKHJRPPPPRRRRRRREEERRRRRREEERJJJJJJMHKKKK.....",
    "....KKKHMJRPPPPRRRRRRRREERRRRRRRREERRJJJJJJJHHKKK....",
    "..KKKKHJRRRPPRRRRRRRRREEERRRRRRRREEERRJJJJJJJHHKKKK..",
    ".KKKKHJRRRRRRRRRRRRRRREERRRRRRRRRREERRRJJJJJJJMHKKKK.",
    "KKKHMJJJJJJJJJJJJJJJJJEEJJJJJJJJJJEEJJJJJJJJJJJMHHKKK",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKK",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKK",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    ".KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK.",
    ".KKKKKKHTTTJHKKKKKKKKKKKKKKKKKKKKKKKKKKHOOOJHKKKKKKK.",
    "..KKKKKHTTHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHJHKKKKKK..",
    ".....KKHTTHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHJHKK......",
    ".....KKHTTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJHKK......",
    ".....KKHTTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJHKK......",
    ".....KKHTTTJHKKKKKKKKKKKKKKKKKKKKKKKKKKHOOOJHKK......",
    ".....KKHTTTJHKKKKKKKKKKKKKKKKKKKKKKKKKKHOOOJHKK......",
    ".....KKHTTTJHKK......................KKHOOOJHKK......",
    ".....KKHTTTJHKK.....KKKKKKKKKKKKK....KKHOOOJHKK......",
    ".....KKHTTTJHKKKKKKKKKKKKKKKKKKKKKKKKKKHOOOJHKK......",
    ".....KKHTTTJHKKKKKKKKAAAAAAAAAAAKKKKKKKHOOOJHKK......",
    ".....KKHTTTJHKAAAAAAAAAAAAAAAAAAAAAAAAAHOOOJHKK......",
    ".....KKHTTTAAAAAAAAAADDDDDDDDDDDAAAAAAAAAAOJHKKK.....",
    "....KKKHAAAAAAADDDDDDDDDDDDDDDDDDDDDDDAAAAAAAKKKK....",
    "...KKKAAAAAADDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAAAAAKKK...",
    "..KKKAAAAADDDDDDDDDDDaaaaaaaaaaaDDDDDDDDDDDAAAAAKKK..",
    ".KKKAAAADDDDDDaaaaaaaaaaaaaaaaaaaaaaaaaDDDDDDAAAAKKK.",
    ".KKAAAAADDDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDDDAAAAAKK.",
    ".KKAAAADDDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDDDAAAAKK.",
    ".KKAAAAADaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDAAAAAKK.",
    ".KKBAAAADDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDDAAAABKK.",
    ".KKBBAAAAADaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDAAAAABBKK.",
    ".KKKBBAAAAAADDaaaaaaaaaaaaaaaaaaaaaaaaaDDAAAAAABBKKK.",
    "..KKKBBBAAAAAAADDDDDDaaaaaaaaaaaDDDDDDAAAAAAABBBKKK..",
    "...KKKBBBBBAAAAAAAAAADDDDDDDDDDDAAAAAAAAAABBBBBKKK...",
    "....KKKHBBBBBBAAAAAAAAAAAAAAAAAAAAAAAAABBBBBBKKKK....",
    ".....KKKHHHBBBBBBBBBBAAAAAAAAAAABBBBBBBBBBHHKKKK.....",
    "......KKKKKKKKBBBBBBBBBBBBBBBBBBBBBBBBBKKKKKKK.......",
    ".......KKKKKKKKKKKKKKBBBBBBBBBBBKKKKKKKKKKKKK........",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "....................KKKKKKKKKKKKK...................."
  ] };

  const wheel = { x: 19, y: 14, rows: [
    ".....KKK.....",
    "..KKKOOOKK...",
    ".KGGGGHGGOK..",
    ".KGGGGHGGOOK.",
    "KGGGGWDGGGOK.",
    "KGGGWWWDGGOHK",
    "KGHHDWDDDHHHK",
    "KHGGGDDDGOOHK",
    ".KGGGGDGGOHK.",
    ".KHHHOHOHHHK.",
    "..KHHHHHHHK..",
    "...KKHHHKK...",
    ".....KKK....."
  ] };

  const pail = { x: 17, y: 21, rows: [
    ".......KKK.......",
    ".....KKDDDKK.....",
    "....KDDKKKDDK....",
    "...KDKK...KKDK...",
    "..KDKKKKKKKKKDK..",
    "..KDKDDDDDDDKDK..",
    ".KDDDnnnndddDDDK.",
    "KDdddddddddddddDK",
    ".KDDDdddddddDDDK.",
    "KHOTTDDDDDDDOOJHK",
    "KHOTTTOOOOOOOOJHK",
    "KHOTTTOOOOOOOOJHK",
    "KHOTTTOOOOOOOOJHK",
    "KHOTTTOOOOOOOOJHK",
    "KHOTTTOOOOOOOOJHK",
    "KBSSSSSSSSSBBBBBK",
    "KBBBBBBBBBBBBBBBK",
    ".KHJJJJJJJJJJJHK.",
    "..KHHHHHHHHHHHK..",
    "...KKKKKKKKKKK..."
  ] };

  const wall = { x: 1, y: 35, rows: [
    ".K............................................KK.",
    "KBKK........................................KKBBK",
    "KBBBKK...................................KKKBBBBK",
    "KBSCCCKKKK.............................KKBBBSSBBK",
    "KBSCCCCCCCKKKK....................KKKKKBBSSSSSBBK",
    "KBSAACCCCCCCCCKKKKKK.......KKKKKKKBBBSSSSSSSSSBBK",
    "KBSAAAAAACCBBCCCCBBBKKKKKKKBBBBBBBSSSSBBSSSSSSBBK",
    "KBSAAAAAAAABBCCCCCCCCCCCCCCCCCSSSSSSSSBBSSSSSSBBK",
    ".KBBBAAAAAABBAAAAAAAAAAAABBSSSSSSSSSSSBBSSSSBBBK.",
    ".KBBBBBBBAABBAAAAAAAAAAAABBSSSSSSSSSSSBBSBBBBBBK.",
    ".KSABBBBBBBBBAAAAAAAAAAAABBSSSSSSSSSSBBBBBBBBBBK.",
    ".KSAAAAABBBBBBBAAAAAAAAAABBSSSSSSSBBBBBBBBSSSBBK.",
    ".KSAAAAAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSBBK.",
    ".KSSSAAAAAAAAABBBBBBBBBBBBBBBBBBBBBSSSSSSSSBBBBK.",
    ".KBBSSSAAAAAAAAAAABBAAAASSSSSSSBBSSSSSSSSBBBBBK..",
    "..KBBBBSSAAAAAAAAABBAAAASSSSSSSBBSSSSSBBBBBBKK...",
    "...KKBBBBBBSSSSSSABBAAAASSSSSSSBBBBBBBBBBBKK.....",
    ".....KKBBBBBBBBBBSBBSSSSSBBBBBBBBBBBBBBBKK.......",
    ".......KKBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK.........",
    ".........KKKKKKKKKBBBBBBBBBBBKKKKKKK.............",
    "..................KKKKKKKKKKK...................."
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
    const t = frame % 56;
    const phase = t * Math.PI / 28;
    const depth = Math.round(8 - 8 * Math.cos(phase));
    paint(house);
    for (let y = 21; y < 24 + depth; y++) span(24, y, 2, "H");
    tilt(wheel, 25, 20, depth * 0.23);
    paint(pail, 0, depth);
    if (t < 7) {
      const x = 33 + Math.floor(t / 3);
      disk(x, 29 + t, 1, "d");
      dot(x, 29 + t, "W");
    }
    paint(wall);
    return canvas;
  };
})();
return well_16bit;
},
function(){
const dandelion_16bit = (() => {
  // 綿毛のたんぽぽ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", I: "#ffdf9e", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55"
  };

  const plant = { x: 0, y: 30, rows: [
    "..........K...................................",
    ".KK......KVK..................................",
    "KVVKKK...KVVK.............................KKK.",
    "KVUUVVKKKKKVVK......................KKKKKKVVVK",
    ".KVUUUUVVVKVUVK..................KKKVVVVVNNVK.",
    ".KVUUUUUUUUVUUVK................KVVVVVVNNNVVK.",
    "..KVUUUUUUUUUUUVK...............KVVVVNNNVVVK..",
    "..KVUUULUUUUUUUUVK...............KVNNNNLVVVK..",
    "..KVVUUULUUUUUUUUVK........KKKKKKKVNNLLVVVK...",
    "...KVVVUULUUUUUUUVVK......KVVVVVVVVNLVVVVK....",
    "...KVVVVVULUUUUUUVVK.....KVVVVVVNNLLVVVVVK....",
    "....KKKVVVULUUUUUUVVK....KVNNNNNNLNVVKVVK.....",
    ".......KKVUULUUUUUVVK...KVVNNNNNLNVVK.KK......",
    "........KVUUVLUUUUVVK..KVVNNNNLLNNVVK.........",
    "........KVVVVVLUUUVVVK.KVVNNNLNNNVVK..........",
    "........KVVVVVULUUVVVKKVVNNLLNNNVVVK..........",
    ".........KKKKKVULUVVVKVVVNLNNNVVVVK...........",
    ".............KVVULUVVVVVNNNNNVKKKK............",
    "..............KVVULVVVVVNNNNKK................",
    "...............KVUUVVVVNNNKK..................",
    "................KVUVVVVNNVK...................",
    "................KVVVVVNVVK....................",
    ".................KVVVVVVVK....................",
    "..................KKKKKKK....................."
  ] };

  const stem = { x: 14, y: 14, rows: [
    "......K........",
    ".....KLKK......",
    ".....KLVVK.....",
    ".....KLVVK.....",
    ".....KLVVK.....",
    ".....KLVVK.....",
    ".....KLVVK.....",
    "...KKKNNNKKK...",
    "..KNNNNNNNNNK..",
    ".KNNNNNNNNNNNK.",
    ".KNNNNNNNNNNNK.",
    "KNNNNNNNNNNNNNK",
    "KNNNNNNNNNNNNNK",
    "KNNNNNNNNNNNNNK",
    ".KNNNNNNNNNNNK.",
    ".KNNNNNNNNNNNK.",
    "..KNNNNNNNNNK..",
    "...KKKNNNKKK...",
    ".....KLVVK.....",
    ".....KLVVK.....",
    ".....KLVVK.....",
    ".....KLVVK.....",
    ".....KLVVK.....",
    ".....KLVVK.....",
    ".....KLVVK.....",
    ".....KLVVK.....",
    ".....KLVVK.....",
    ".....KLVVK.....",
    ".....KLVVK.....",
    ".....KLVVK.....",
    ".....KLVVK.....",
    ".....KLVVK.....",
    ".....KLVVK.....",
    ".....KLVVK.....",
    ".....KLVVK.....",
    ".....KVVVK.....",
    ".....KVVVK.....",
    ".....KVVVK.....",
    ".....KVVVK.....",
    "......KKK......"
  ] };

  const puff = { x: 3, y: -3, rows: [
    "...........KKK.KKK.....KKK............",
    "..........KCCCKCCCKKKKKCCCK...........",
    ".........KCCCCCCCCWCCCCCCCCK..........",
    "........KCCCCWCCCWWWCCCWCCCCK.........",
    "........KCCCWWWCWWWWWCWWWCCCCK........",
    ".......KCWCWWWWWCWWWCWWWWWCWCCK.......",
    ".....KKCWWWCWWWCCCWCCCWWWCWWWCCK......",
    "....KCCWWWWWCWSCCCWCWCSWCWWWWWCK......",
    "...KCCCCWWFCCASAAAWWWWSACCWWWCCK......",
    "..KCCCWCCFFFCKASKAWWWWWAKWCWCCWCK.....",
    "..KCCWWWFFFFFKASCCCWWWAAKWCCCWWWCK....",
    "..KCWWWWWFFFWACCCCCCWCCCWACCWWWWWCK...",
    ".KCCCWWWSAFKACCCCCCCCCCCCACWWWWWCCCK..",
    "KCCCCCWCKSSACCCCCOOOCCCCCCWWWWWCCCCCK.",
    "KCCCWCCCKKACCCTTTTTTTOCCCCAWWWCCWCCCK.",
    "KCCWWWCCAACCCCTIIIIITOOCCCCAWCCWWWCCK.",
    ".KWWWWWWAACCCTTIIIIITTOCCCCAAWWWWWWCK.",
    ".KCWWWCCWCCCCTTIIIIITTOJCCCCWKCWWWCCCK",
    ".KCCWCCCCACCCTTTTTTTTTOJCCCAAACCWCCCCK",
    ".KCWWWCCSCCCCJTTTTTTTOOJCCCCSACWWWCCCK",
    ".KWWWWWSKKCCCATTTTTTTOJACCCAKSWWWWWCK.",
    ".KCWWWCCCAACCCJJJOOOJJJCCCAACCCWWWCK..",
    ".KCCWCCCCACCCCCJJJJJJJCCCCCACCCCWCCK..",
    ".KCCCCWCCWWCCCCCCJJJWCCCCCWWCCWCCCCK..",
    "..KCCWWWWAACCCCCCCCCCCCCCCCCWWWWCCK...",
    ".KCCWWWWWAAKCCCCCCCCCCCCCACCWWWWWK....",
    ".KCCCWWWCCCSACCCCCCCCCCCASACCWWWCK....",
    ".KCCCCWCCWCSCKAWCACAACAAKSCWCCWCK.....",
    "..KCCCCCWWWCCCWAKASCCCWCCCWWWCCCK.....",
    "...KCCCWWWWWCWWKKASCCCWWCWWWWWCCK.....",
    "....KKKCWWWCWWWCCCWCCCWWWCWWWCCCK.....",
    ".......KCWCWWWWWCWWWCWWWWWCWCCCK......",
    "........KCCCWWWCWWWWWCWWWCCCCCK.......",
    ".........KCCCWCCCWWWCCCWCCCKKK........",
    "..........KCCCCCCCWCCCKCCCK...........",
    "...........KKKCCCCCKKK.KKK............",
    "..............KCCCK...................",
    "...............KKK...................."
  ] };

  const seed = { x: -1, y: -3, rows: [
    ".....S...",
    "....SWS..",
    "..SSSWSS.",
    ".SWWWWWWS",
    "..SSHSSS.",
    "..SHS....",
    "..SHS....",
    ".SHS.....",
    "SHS......",
    ".S......."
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
    const t = frame % 60;
    const gust = Math.sin(t * Math.PI / 30);
    const x = Math.round(4 * gust);
    paint(plant);
    bend(stem, (_, y) => x * (50 - y) / 26);
    paint(puff, x);
    for (let i = 0; i < 3; i++) {
      const k = t - 8 - i * 6;
      if (k < 0 || k > 25) continue;
      const dx = 31 + Math.round(k * 0.76);
      const dy = 6 + i * 6 - Math.round(4 * Math.sin(k / 6) + k / 5);
      tilt(seed, 3, 1, 0.28 * Math.cos(k / 4), dx, dy);
    }
    return canvas;
  };
})();
return dandelion_16bit;
},
function(){
const slotmachine_16bit = (() => {
  // 絵合わせスロット　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    V: "#154336", N: "#237942", U: "#4db349", f: "#49266a",
    g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff"
  };

  const caseRed = { x: -2, y: -1, rows: [
    "..............KKKKKKKKKKKKKKKKKKKKKKK...................",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKK..................",
    "............KKKOOOOOOOOOGGGOOOOOOOOOKKK.................",
    "...........KKKOYYYYYYYYYYYGGYYYYYYYYOKKK................",
    "..........KKKOGGGGGGGGYYYYYGGGGGGGGGOOKKK...............",
    ".........KKKOGGGGEYEGHGYYYGGGHGEYEGGGOOKKK..............",
    ".........KKHGGGGEYYYEHGGGGGGGHEYYYEGGGOHKK..............",
    "......KKKKKHGGGEYYYYYHHGGGGGHHYYYYYEGGOHKKKKK...........",
    ".....KKKKKKHGGGEEYYYEEHHGGGHHEEYYYEEGGOHKKKKKK..........",
    "....KKKEEEEHGGGEEEYEEEGHHHHHGEEEYEEEGGOHEEEEKKK.........",
    "...KKKEPPPPHOGGGEEEEEGGGHHHGGGEEEEEGGOOHPPPPEKKK........",
    "..KKKERRRRRRHOGGGEEEGGGGGGGGGGGEEEGGOOHRRRRREEKKK.......",
    ".KKKERRRRRRRRHOGGGGGGGGGGGGGGGGGGGGOOHRRRRRRREEKKK......",
    "KKKERRHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHREEKKK.....",
    "KKMRRHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIHREMKK.....",
    "KKMRHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHEMKK.....",
    "KKMKOOODDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDOOHKMKK.....",
    "KKMKOODDBBBBBBBBBDDDDBBBBBBBBBDDDDBBBBBBBBBDDOHKMKK.....",
    "KKMKODDFFFFFFFFFFFDDFFFFFFFFFFFDDFFFFFFFFFFFDDHKMKK.....",
    "KKMKODDFFFFFFFFFFFDDFFFFFFFFFFFDDFFFFFFFFFFFDDHKMKK.....",
    "KKMKODDFFFFFFFFFFFDDFFFFFFFFFFFDDFFFFFFFFFFFDDHKMKK.....",
    "KKMKODDFFFFFFFFFFFDDFFFFFFFFFFFDDFFFFFFFFFFFDDHKMKKKK...",
    "KKMKODDFFFFFFFFFFFDDFFFFFFFFFFFDDFFFFFFFFFFFDDHKMKKKKK..",
    "KKMKODDFFFFFFFFFFFDDFFFFFFFFFFFDDFFFFFFFFFFFDDHKMBBBKKK.",
    "KKMKODDFFFFFFFFFFFDDFFFFFFFFFFFDDFFFFFFFFFFFDDHKBSSBBKKK",
    "KKMKODDFFFFFFFFFFFDDFFFFFFFFFFFDDFFFFFFFFFFFDDHDSSSSBDKK",
    "KKMKODDFFFFFFFFFFFDDFFFFFFFFFFFDDFFFFFFFFFFFDDHDSSSSBDKK",
    "KKMKODDFFFFFFFFFFFDDFFFFFFFFFFFDDFFFFFFFFFFFDDHDSSSSBDKK",
    "KKMKODDFFFFFFFFFFFDDFFFFFFFFFFFDDFFFFFFFFFFFDDHDSSSSBDKK",
    "KKMKODDFFFFFFFFFFFDDFFFFFFFFFFFDDFFFFFFFFFFFDDHDSSSSBDKK",
    "KKMKODDFFFFFFFFFFFDDFFFFFFFFFFFDDFFFFFFFFFFFDDHDSSSSBDKK",
    "KKMKODDDBBBBBBBBBDDDDBBBBBBBBBDDDDBBBBBBBBBDDDHDBSSBBDKK",
    "KKMKOODDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDOHKDBBBDKKK",
    "KKMKHOODDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDOHHKMDDDKKK.",
    "KKMRKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHKEMKKKKK..",
    "KKMRRKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKREMKKKK...",
    "KKMRRRKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKRREMKK.....",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK.....",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK.....",
    "KKMRRRRRROOOOOORRRRRRROOOOOORRRRRRRDDDDDDDDRRRREMKK.....",
    "KKMRRRRROGGGGGOORRRRROGGGGGOORRRRRDBBBBBBBDDRRREMKK.....",
    "KKMRRRRHGGGGGGGOHRRRHGGGGGGGOHRRRKBKKKKKKKKDKRREMKK.....",
    "KKMRRRRHOGGGGGOOHRRRHOGGGGGOOHRRRKBKKKKKKKKDKRREMKK.....",
    "KKMRRRRRHOOOOOOHRRRRRHOOOOOOHRRRRKDKKKKKKKKDKRREMKK.....",
    "KKMERRRRRHHHHHHRRRRRRRHHHHHHRRRRRRKDDDDDDDDKRREEMKK.....",
    "KKKMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRKKKKKKKKRREEMKKK.....",
    ".KKKMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMKKK......",
    "..KKKMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMKKK.......",
    "...KKKMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMKKK........",
    "....KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.........",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........."
  ] };

  const cherries = { x: 0, y: 0, rows: [
    ".....VUUUU",
    "....V.UUUU",
    "...V..V...",
    "...V..RRR.",
    ".RRR..PRR.",
    ".PRR.PPPRM",
    "PPPRMMPRRM",
    "MPRRMMRRRM",
    "MRRRM.MMM.",
    ".MMM...M..",
    "..M......."
  ] };

  const lemon = { x: 0, y: 0, rows: [
    "......UUU..",
    "...GGUUUUU.",
    ".GYYYYUUU..",
    "GGYYYYYGGO.",
    "GGYYYYYGGOH",
    "GGGGGGGGGOH",
    "HGGGGGGGOHH",
    ".HHGGGOOHH.",
    "..HHHHHHH..",
    "....HHH...."
  ] };

  const plum = { x: 1, y: 0, rows: [
    "....NN...",
    "...gNN...",
    "..hhNNh..",
    ".hiiihhh.",
    ".iiiiihh.",
    "fhiiihhhf",
    "fhhhhhhhf",
    "fhhhhhhhf",
    ".fhhhhhf.",
    ".ffgggff.",
    "..fffff..",
    "...fff..."
  ] };

  const ball = { x: 46, y: -1, rows: [
    ".....KKK.....",
    "..KKKEEEKK...",
    ".KRRRRRRREK..",
    ".KRPPPPPREEK.",
    "KRRPPPPPRREK.",
    "KRRPPPPPRREMK",
    "KRRRRRRRRREMK",
    "KMRRRRRRREEMK",
    ".KRRRRRRREMK.",
    ".KMMMEEEMMMK.",
    "..KMMMMMMMK..",
    "...KKMMMKK...",
    ".....KKK....."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const age = (t + 43) % 64;
    const lever = Math.round(15 * Math.max(0, Math.sin(age * Math.PI / 14)));
    for (let y = 6 + lever; y < 30; y++) {
      span(49, y, 5, "D");
      span(50, y, 2, "A");
    }
    paint(caseRed);
    paint(ball, 0, lever);
    for (let i = 0; i < 3; i++) {
      const motion = Math.max(0, Math.min(age - 7, 18 + i * 6));
      const shift = Math.round(motion * [7, 5.25, 8.4][i]);
      for (let j = 0; j < 12; j++) {
        const index = (j + shift) % 42;
        const symbol = [cherries, lemon, plum][Math.floor(index / 14)];
        const row = symbol.rows[index % 14 - symbol.y];
        if (row) for (let k = 0; k < row.length; k++) dot(5 + i * 13 + k + symbol.x, 18 + j, row[k]);
      }
    }
    if (age >= 38 && age < 55 && age % 6 < 3) {
      for (const x of [16, 23, 30]) shine(x, 6, 3);
    }
    return canvas;
  };
})();
return slotmachine_16bit;
},
function(){
const clipboard_16bit = (() => {
  // チェックリスト　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", I: "#ffdf9e", V: "#154336",
    U: "#4db349", L: "#adec55"
  };

  const board = { x: -1, y: -2, rows: [
    ".....................KKKKK.....................",
    "..................KKKKKKKKKK...................",
    ".................KKKKKBBBKKKK..................",
    ".................KKSSSSSSSBKKK.................",
    ".....KKKKKKKKKKKKKKSAAAKASBBKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKSSAAKKKSSBKKKKKKKKKKKKKKK....",
    "...KKKJJJJJJJJJJJJSSAKKKKKSBDJJJJJJJJJJJJKKK...",
    "..KKKJIIIIIIIIBBBBSSSSKKKSSBDBBBBIIIIIIIIJKKK..",
    ".KKKJOOOOOOOOBCCCCDSSSSKSSBBDCCCCBOOOOOOOJJKKK.",
    "KKKJOOOOOOOODSSSSSSSSSSSSSBDSSSSSBDOOOOOOOJJKKK",
    "KKHOOOOOSSSSDSSWWWWWCCCCCCCCCCCCSBDSSSSOOOOJHKK",
    "KKHOOOOSCCCCDSSWWWWWCCCCCCCCCCCCSBDCCCCSOOOJHKK",
    "KKHOOOBAWWWWDSSCCCCCCCCCCCCCCCCCSBDWWWASBOOJHKK",
    "KKHOOOBWWWWWDBSSSSSSSSSSSSSSSSSSBBDWWWWSBOOJHKK",
    "KKHOOOBWWWWWWDBBBBBBBBBBBBBBBBBBBDWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWDDDDDDDDDDDDDDDDDDDWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBOOJHKK",
    "KKHOOOBWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWSBOOJHKK",
    "KKHOOOBSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSBOOJHKK",
    "KKHOOOOBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBOOOJHKK",
    "KKHJOOOOBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBOOOJJHKK",
    "KKKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHKKK",
    ".KKKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHKKK.",
    "..KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK..",
    "...KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const row = { x: 9, y: 17, rows: [
    ".BBBBBBB..................",
    "BCCCCCCCB....SSSSSSSSSSSS.",
    "BCWWWWWWB...SSSSSSSSSSSSSS",
    "BCWWWWWWB....SSSSSSSSSSSS.",
    "BCWWWWWWB.................",
    "BCWWWWWWB...AAAAAAAAAA....",
    "BCWWWWWWB...AAAAAAAAAA....",
    "BCWWWWWWB.................",
    ".BBBBBBB.................."
  ] };

  const tick = { x: 9, y: 15, rows: [
    ".........ULU",
    "........ULUU",
    "........ULUU",
    ".......ULUUV",
    "......ULUUU.",
    "UUU..ULUUUV.",
    "UUUU.ULUUV..",
    "UUUUULUUV...",
    "VUUULUUU....",
    ".VUUUUUV....",
    "..VUUUV.....",
    "...VVV......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 10, 1, 1);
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
    const phase = (t + 33) % 60;
    paint(board);
    for (let i = 0; i < 3; i++) {
      paint(row, 0, 10 * i);
      const amount = Math.min(12, Math.max(0, phase - i * 11 - 3) * 2);
      tick.rows.forEach((line, j) => {
        for (let x = 0; x < amount; x++) dot(tick.x + x, tick.y + j + i * 10, line[x]);
      });
    }
    if (phase >= 33 && phase <= 40) shine(20, 37, 4 - Math.abs(36 - phase), "L");
    return canvas;
  };
})();
return clipboard_16bit;
},
function(){
const forecast_16bit = (() => {
  // 晴れ時々くもり　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", H: "#733828", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce"
  };

  const sun = { x: 5, y: 5, rows: [
    "............KKKKKKK............",
    ".........KKKOOOOOOOKKK.........",
    ".......KKGGGGGGGGGGGOOK........",
    "......KGGGGYYYYYGGGGGGOKK......",
    ".....KGGGYYYYYYYYYGGGGGOOK.....",
    "....KGGYYYYYYYYYYYYYGGGGOOK....",
    "...KGGYYYYYYYYYYYYYYYGGGGOHK...",
    "...KGGYYYWWWWWYYYYYYYGGGGGOK...",
    "..KGGYYYFWWWWWYYYYYYYYGGGGOOK..",
    "..KGGYYYFFYYYYYYYYYYYYGGGGGOK..",
    ".KOGYYYFFFYYYYYYYYYYYYYGGGGOOK.",
    ".KGGYYYFFYYYYYYYYYYYYYYGGGGOOK.",
    ".KGGYYFFFYYYYYYYYYYYYYYGGGGGOK.",
    "KHGGYYFFYYYYYYYYYYYYYYYGGGGGOHK",
    "KHOGYFFFYYYYYYYYYYYYYYYGGGGGOHK",
    "KHOGGFFYYYYYYYYYYYYYYYGGGGGGOHK",
    "KHOGGYYYYYYYYYYYYYYYYYGGGGGGOHK",
    "KHOOGGYYYYYYYYYYYYYYYGGGGGGOOHK",
    ".KOOGGYYYYYYYYYYYYYYYGGGGGGOOK.",
    ".KHOGGGYYYYYYYYYYYYYGGGGGGGOHK.",
    ".KHOOGGGGYYYYYYYYYGGGGGGGGOOHK.",
    "..KHOGGGGGGYYYYYGGGGGGGGGGOHK..",
    "..KHHOGGGGGGGGGGGGGGGGGGGOHHK..",
    "...KHOOGGGGGGGGGGGGGGGGGOOHK...",
    "...KHHOOGGGGGGGGGGGGGGGOOHHK...",
    "....KHHHOOGGGGGGGGGGGOOHHHK....",
    ".....KHHHOOOOGGGGGOOOOHHHK.....",
    "......KKHHHHOOOOOOOHHHHKK......",
    "........KKHHHHHHHHHHHKK........",
    "..........KKKHHHHHKKK..........",
    ".............KKKKK............."
  ] };

  const cloud = { x: 9, y: 16, rows: [
    ".....................KKKKKKK...................",
    "..................KKKKKKKKKKKKK................",
    "................KKKKKKBBBBBKKKKKK..............",
    "...............KKKKBBWWWWWABBBKKKK.............",
    "..............KKKBBWWWWWWWWWAABBKKK............",
    ".............KKKBWWWWWWWWWWWWWABBKKK...........",
    "............KKKBWWWWWWWWWWWWWWWABBKKK..........",
    ".........KKKKKBWWWWWWWWWWWWWWWWWABBKK..........",
    ".......KKKKKKKBWWWWWWWWWWWWWWWWWAABKKK.........",
    ".....KKKKKBBBBWWWWWWWWWWWWWWWWWWWAABKKK........",
    "....KKKKBBCWWWWWWWWWWWWWWWWWWWWWWAABKKKKK......",
    "...KKKBBWWWWWWWWWWWWWWWWWWWWWWWWWWABBBKKKKK....",
    "..KKKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWABBBKKKK...",
    "..KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWABBKKK..",
    ".KKKBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWABBKK..",
    ".KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWABKKK.",
    "KKKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAABKK.",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAABKKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWABBKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAABKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAABKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAABKK",
    "KKKACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWWWWWAABBKK",
    ".KKBCCWWWWCWWWWWWWWWWWWWWWWWWWWWCCCCCCCWWAABKKK",
    ".KKKBCCWWCCCCCCCCWWWWWWWWWCCCCCCCCCCCCCCAAABKK.",
    "..KKBCCCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAABKKK.",
    "..KKKBCCCCCWWCCCCCCCCCCCCCCCCCCCCCCCCAAAABBKK..",
    "...KKKBBCCCCCCCCCAACCCCCCCCCCCAAAAAAAAAABBKKK..",
    "....KKKKBBCCCCCAAAAAAAAAAAAAAAAAABAAABBBKKKK...",
    ".....KKKKKBBBBBBBBAAAAAAAAABBBBBBBBBBBKKKKK....",
    ".......KKKKKKKKKKKBBBBBBBBBKKKKKKKKKKKKKK......",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".................KKKKKKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 17, 1, 1);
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
    const phase = t * Math.PI / 30;
    for (let i = 0; i < 10; i++) {
      const angle = (i * 2 + 1) * Math.PI / 10;
      const len = 20 + Math.round(2 * Math.sin(phase * 2 - angle));
      for (let w = 2; w >= 1; w--) {
        for (let r = 17; r <= len; r++) {
          disk(20 + Math.round(r * Math.cos(angle)), 20 + Math.round(r * Math.sin(angle)), w, w === 2 ? "H" : "G");
        }
      }
    }
    paint(sun);
    paint(cloud, Math.round(5 * Math.sin(phase)), Math.round(Math.cos(phase)));
    return canvas;
  };
})();
return forecast_16bit;
}
]);
