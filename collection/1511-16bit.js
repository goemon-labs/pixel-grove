window.pixelBatch("1511-16bit",[
function(){
const babyrattle_16bit = (() => {
  // ガラガラ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", W: "#fffefa", M: "#781935", E: "#bb1531",
    R: "#fa3a48", P: "#ff827e", H: "#773520", G: "#ffbf24",
    Y: "#fff18b", I: "#ffe1a0", Q: "#154765", X: "#17c7cc",
    z: "#89ffec"
  };

  const rattle = { x: -24, y: -25, rows: [
    "..........................KKKKKKKKKKKK.............",
    "........................KKKKKKKKKKKKKKKKK..........",
    "......................KKKKKHHGGGGGGGHKKKKKK........",
    ".....................KKKKGGGYYYYYGGGGGGGKKKK.......",
    "....................KKKHGYYYYYYYYYYYGGGGGEKKK......",
    "...................KKKHWWWYYYYYYYYYYKYGGGGGKKK.....",
    "...................KKHWWWWWYYYYYYYYKKKYGGGGGKKK....",
    "..................KKKWWWWWWWYYYYYYYKKKYYGGGGGKKK...",
    ".................KKKGYWWWWWYYYYYYYHKKKHYGGGGGGKKK..",
    ".................KKHGYYWWWYYYYYYYYYHKHYYGKGGGGHKK..",
    ".................KKGGGYYYYYYYYYYYYYYHYYGKKKGGGGKKK.",
    "................KKKGGGGHHHHHHYYYYYYYYYGGKKKGGGGHKK.",
    "................KKHHHHHIIIIIIHHHHYYYGGGHKKKHGGGGKK.",
    "................KKIIWWWWWWWWIIIIHHHGGGGGHKHGGGGGKKK",
    "................KKIIIIIIIIIIIIIIIIHHHGGGGHGGGGGGHKK",
    "................KKIIIIIIIIIIIIIIIIIIHHHGGGGGGGGGHKK",
    "................KKHHHHHHIIIIIIIIIIIIIIHHHGGGGGGGHKK",
    "................KKHHHHHHPPPPPHHHIIIIIIIIHHHHHGGGHKK",
    "................KKERRRRRRRRKPPPHHHIIIIIIIIIIHHHHHKK",
    "................KKMEPPRRRRKKKRRRRHHHHIIIIIIIIIIIIKK",
    "................KKKEPPPRRRKKKRRRRRRHHHHIIIIIIIIIIKK",
    ".................KKEEPPRRMKKKMRRRKRRRRHHHHHHIIIIHKK",
    "................KKKMEPPPRRMKMRRRKKKRRRRRRRHHHHHMKKK",
    "...............KKKQMEEPPRRRMRRRRKKKRRRRRREEEEEEMKK.",
    "..............KKKQXXMEEEEERRRRRMKKKMRRREEEEEEEMKKK.",
    "..............KKQQXzzMEEEEEEEERRMKMEEEEEEEEEEMKKK..",
    ".........KKKKKKKQXYYzMMEEEEEEEEEEMEEEEEEEEEEMMKK...",
    "......KKKKKKKKKQXzYYYXMMEEEEEEEEEEEEEEEEEEEMMKKK...",
    ".....KKKKKXXXXQXzzQYYYXMMEEEEEEEEEEEEEEEEEMMKKK....",
    "....KKKXXzzzzQXzzzQQYYGXMMMEEEEEEEEEEEEEMMMKKK.....",
    "...KKKXzzzzzzQzzzXXQQGGGXXMMMMMEEEEEMMMMMKKKK......",
    "..KKKzzzzXXXQzzzXXXXQQGGGXXQMMMMMMMMMMMKKKKK.......",
    ".KKKzzzXXXXQXzzXXXXXXQQGGGQQQKKMMMMMKKKKKK.........",
    ".KKXzzXXWWQQQXXXXXXXXXQQGGGKKKKKKKKKKKKK...........",
    ".KKzzXXWWWQQQQXXXXXXXXXQQGGQKKKKKKKKK..............",
    "KKKzzXWWWQQKKKQXXXXXXXXQQQQQKK.....................",
    "KKzzXWWWQKKKKKKXXXXXXXQQKQQQKK.....................",
    "KKzzXWWQQKKK.KKQXXXXXQQKKKKKKK.....................",
    "KKzzXXQQKKK..KKKQXXXQXXKKKKKK......................",
    "KKzzXXQQKK....KKKQXQzXXKK..........................",
    "KKzzXXXQKKK...KKKQQzzXXKK..........................",
    "KKQzzXXQQKKK.KKKQQzzXXQKK..........................",
    "KKKzzXXXQKKKKKKKQXzzXXKKK..........................",
    ".KKXzzXXXQQKKKQQXzzXXXKK...........................",
    ".KKQzzzXXXXQQQXXzzzXXQKK...........................",
    ".KKKQzzzzXXXXXzzzzXXQKKK...........................",
    "..KKKQXzzzzzzzzzXXXQKKK............................",
    "...KKKQXXzzzzzXXXXQKKK.............................",
    "....KKKQQQXXXXXQQQKKK..............................",
    ".....KKKKKQQQQQKKKKK...............................",
    "......KKKKKKKKKKKKK................................",
    ".........KKKKKKK..................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 34, 1, 1);
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const shake = pulse(t, 3, 9, 17, 24);
    const angle = .18 * shake * Math.sin((t - 7) * Math.PI / 4);
    tilt(rattle, -12, 14, angle);
    return canvas;
  };
})();
return babyrattle_16bit;
},
function(){
const pacifier_16bit = (() => {
  // おしゃぶり　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241628", W: "#fffefa", J: "#af5126", O: "#e67926",
    G: "#ffbf24", Y: "#fff18b", I: "#ffe1a0", F: "#fff4d0",
    Q: "#13518c", Z: "#198bd9", X: "#53cbfe", z: "#b5f6ff"
  };

  const shield = { x: -28, y: -23, rows: [
    ".............................................KKKKK.......",
    "............................................KKKKKKKKK....",
    "...........................................KKKOOOKKKKK...",
    "..........................................KKKOOIIOOOKKK..",
    ".........................................KKKOOIIIIIIOKKK.",
    "........................................KKKOOIIIWWIIIOKK.",
    "..................KKKKKKKKKKKK..........KKOOIIWWFIIIIOKKK",
    ".............KKKKKKKKKKKKKKKKKKKKKK....KKKOIIIFFFIIIIIOKK",
    "..........KKKKKKKKKXXXXXXXXXZKKKKKKKKK.KKOOIIIFFIIIIIIOKK",
    "........KKKKKKXXXzzzzzzzXXXXXXXXXZKKKKKKKOOIIFFFIIIIIIOKK",
    "......KKKKKXzzzzzzzzzzzzzzzzzXXXXXXXZKKKKOOIIFFIIIIIIOKKK",
    ".....KKKKzzzzWWWWzzzzzzzzzzzzzzzXXXXXXZKKOIIIIIIIIIIIOKK.",
    "....KKKXzzWWWWWWWzzzXXXXXXXzzzzzzXXXXXXXZOIIIIIIIIIIOOKK.",
    "...KKKzzzzWWWWzXXXXXXXXXXXXXXXXXzzzXXXXXXZIIIIIIIIOOOKKK.",
    "..KKKzzzzzzzzXXXXXXXXQQQQQXXXXXXXXzzXXXXXXZIIIIIOOOKKKK..",
    ".KKKXzzzzKKKXXXXXXQQQQQQQQQQQXXXXXXXXXXXXXXZIIOOOOKKKK...",
    ".KKXzzzKKKKKKKXXXQQQQQQQQQQQQQXXXXXXXXXXXXXXZIOOKKKK.....",
    ".KKXzzKKKK.KKKKXQQQQQQQQQQQQQQQXXXXXXXXXXXXXZZOOKKK......",
    "KKKXzzKK....KKKQQQQQQQQQQQQQQQQQXXXXXXXXXXXXZZOOKK.......",
    "KKXXXKKK....KKQQQQQQQQQQQQQQQQQQQXXXXKKKXXXXXZOKKK.......",
    "KKXXXKK.....KKQQQQQQQQQQQQQQQQQQQXXKKKKKKKXXXZZKK........",
    "KKXXXKKK...KKKQQQQQQQQQQQQQQQQQQQXKKKK.KKKKXXZZKK........",
    "KKZXXXKK...KKQQQQQQQQQQQQQQQQQQQQQKK.....KKXZZZKK........",
    "KKQXXXKKKK.KKQQQQQQQQQQQQQQQQQQQQQKK.....KKKZZQKK........",
    "KKQXXXXKKKKKKQQQQQQQQQQQQQQQQQQQQQKK......KKZZQKK........",
    "KKKZXXXXXKKKXXQQQQQQQQQQQQQQQQQQQKKK.....KKKZZKKK........",
    ".KKQZXXXXXXXXXQQQQQQQQQQQQQQQQQQQXKK.....KKZZQKK.........",
    ".KKQQZXXXXXXXXQQQQQQQQQQQQQQQQQQQXKKKK.KKKKZQQKK.........",
    ".KKKQQZXXXXXXXXQQQQQQQQQQQQQQQQQXXXKKKKKKKZQQKKK.........",
    "..KKKQQZZXXXXXzzQQQQQQQQQQQQQQQXXXXXXKKKZZQQKKK..........",
    "...KKKQQZZZXXXzzzQQQQQQQQQQQQQXXXXXXZZZZZQQKKK...........",
    "....KKKQQQZZZZXXzzQQQQQQQQQQQXXXXZZZZZZQQQKKK............",
    ".....KKKQQQQZZZZZZzzzQQQQQXXZZZZZZZZZQQQQKKK.............",
    "......KKKKQQQQQZZZZZZZZZZZZZZZZZZZQQQQQKKKK..............",
    ".......KKKKKQQQQQQQQZZZZZZZZZQQQQQQQQKKKKK...............",
    ".........KKKKKKQQQQQQQQQQQQQQQQQQQKKKKKK.................",
    "...........KKKKKKKKKQQQQQQQQQKKKKKKKKK...................",
    "..............KKKKKKKKKKKKKKKKKKKKK......................",
    "...................KKKKKKKKKKK..........................."
  ] };

  const handle = { x: -14, y: -3, rows: [
    "...........KKKKKKK...........",
    "........KKKKKKKKKKKKK........",
    ".......KKKKKGGGGGKKKKK.......",
    ".....KKKKGGGYYYYYGGGKKKK.....",
    "....KKKKGYYYYYYYYYYYGKKKK....",
    "...KKKGGYYYYGGGGGYYYYGGKKK...",
    "...KKGGYYYGGJJJJJGGYYYGGKK...",
    "..KKKGYYYGJJJJJJJJJGYYYGKKK..",
    "..KKGYYYGJJJJKKKJJJJGYYYGKK..",
    ".KKKGYYGJJJKKKKKKKJJJGYYGKKK.",
    ".KKGWWGGJKKKKK.KKKKKJGGYYGKK.",
    ".KKGWWGJJKKK.....KKKJJGYYGKK.",
    "KKKWWWGJKKK.......KKKJGYYGKKK",
    "KKGWWGJJKK.........KKJJGYYGKK",
    "KKGWWGJKKK.........KKKJGYYGKK",
    "KKGYYGJKK...........KKJGYYGKK",
    "KKGYYGJKK...........KKJGYYGKK",
    "KKGYYGJKK...........KKJGYYGKK",
    "KKJGYYGKKK.........KKKGYYGJKK",
    "KKKGYYGJKK.........KKJGYYGKKK",
    ".KKGYYGGKKK.......KKKGGYYGKK.",
    ".KKJGYIIJKKK.....KKKJGYYGJKK.",
    ".KKKGYIIIIKKKK.KKKKKGYYYGKKK.",
    "..KKJGYIIIIKKKKKKKJGYYYGJKK..",
    "..KKKGGYYIIGJKKKJGGYYYGGKKK..",
    "...KKJGGYYYYGGGGGYYYYGGJKK...",
    "...KKKJJGYYYYYYYYYYYGJJKKK...",
    "....KKKKJGGGYYYYYGGGJKKKK....",
    ".....KKKKJJJGGGGGJJJKKKK.....",
    ".......KKKKKJJJJJKKKKK.......",
    "........KKKKKKKKKKKKK........",
    "...........KKKKKKK..........."
  ] };

  const fastener = { x: -15, y: -9, rows: [
    ".......KKKKKK........",
    ".....KKYYYYYGKKK.....",
    "....KYYYYYYYYYGGK....",
    "...KYYYYYYYYYYYGGK...",
    "..KYYWWWWYGGGYYYGGK..",
    ".KYYYWWWWGGGGGGGYGGK.",
    ".KYYYYGGGGGGGGGGGGGK.",
    "KGYYYGGGGGGGGGGGGGGGK",
    "KGGYYGGGGGGGGGGGGGGGK",
    "KGGGYGGIIIIIIIGGGGGGK",
    "KOGGGYGIIIIIIIGGGGGOK",
    ".KGGGGJJJJJJJJJGGGGK.",
    ".KOGGGGJJJJJJJGGGGOK.",
    ".KOOGGGGGJJJGGGGGOOK.",
    "..KOOGGGGGGGGGGGOOK..",
    "...KOOOOGGGGGOOOOK...",
    "....KKOOOOOOOOOKK....",
    "......KKOOOOOKK......",
    "........KKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 33, 1, 1);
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
    const t = frame % 54;
    paint(shield);
    const a = .26 * Math.sin(t * Math.PI / 27) + .045 * Math.sin(t * Math.PI / 9);
    tilt(handle, 0, 0, a, -5, 0);
    paint(fastener);
    return canvas;
  };
})();
return pacifier_16bit;
},
function(){
const feedingbottle_16bit = (() => {
  // 哺乳瓶　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", O: "#cb6e2a", I: "#ffbe7e",
    F: "#fff1ce", a: "#15295e", b: "#1552af", c: "#148cef",
    d: "#4dcfff", n: "#a6f2ff"
  };

  const bottle = { x: -16, y: -28, rows: [
    ".............KKKKKKK.............",
    "............KKKKKKKKK............",
    "...........KKKOOIOOKKK...........",
    "..........KKKOIIIIIOKKK..........",
    "..........KKOIIIIIIOOKK..........",
    "..........KKOIWWIIIOOKK..........",
    "..........KKOIWWIIIOOKK..........",
    "..........KKOIWWIIIOOKK..........",
    ".........KKKIIWWIIIOOKKK.........",
    ".........KKOIIIIIIIIOOKK.........",
    ".......KKKKOIIIIIIIIOOKKKK.......",
    "......KKKKOIIFFIIIIIIOOKKKK......",
    ".....KKKOIIFFFFIIIIIIIIOOKKK.....",
    ".....KKOIIFFFFIIIIIIIIIIOOKK.....",
    "....KKKOIIFFIIIIIIIIIIIIIOKKK....",
    "...KKKbbbbbbbbbbbbbbbbbbbbbKKK...",
    "..KKKbddWWWWWddnnnnnnnnnnnnbKKK..",
    ".KKKbcdnnndnndddccddccddbbcbbKKK.",
    ".KKaccdnnndnndddccddccddbbccbaKK.",
    ".KKaccdnnndnndddccddccddbbccbaKK.",
    ".KKaccdnnndnndddccddccddbbccbaKK.",
    ".KKaccccccccccccccccccccccccbaKK.",
    ".KKabbcccccccccccccccccccbbbbaKK.",
    ".KKKabbbbbbbbbbbbbbbbbbbbbbbaKKK.",
    "..KKKabbbbbbbbbbbbbbbbbbbbbaKKK..",
    "..KKKKaaaaaaaaaaaaaaaaaaaaaKKKK..",
    ".KKKSBBBBBBBBBBBBBBBBBBBBBBBSKKK.",
    ".KKSSACCCCCCCCCCCCCCCCCCCAASSSKK.",
    "KKKSACCnnnnnnnnnnnnnnnnnCCAASSKKK",
    "KKSAWWnnnnnnnnnnnnnnnnnnnCCAASSKK",
    "KKACWWnnnnnnnnnnnnnnnnnnnnCCAASKK",
    "KKACWWnnnnnnnnnnnnnnnnnnnnCCAASKK",
    "KKACWWnnnnnnnnnnnnnnnnnnnnCCAASKK",
    "KKACWWnnnnnnnnnnnnnnnnnnnnCCAASKK",
    "KKACWWnnnnnnnnnnnnnnnnnnnnCCAASKK",
    "KKACWWnnnnnnnnnnnnnnnnnnnnCCAASKK",
    "KKACWWnnnnnnnnnnnnnnnnnnnnCCAASKK",
    "KKACWWnnnnnnnnnnnnnnnnnnnnCCAASKK",
    "KKACWWnnnnnnnnnnnnnnnnnnnnCCAASKK",
    "KKACWWnnnnnnnnnnnnnnnnnnnnCCAASKK",
    "KKACWWnnnnnnnnnnnnnnnnnnnnCCAASKK",
    "KKACWWnnnnnnnnnnnnnnnnnnnnCCAASKK",
    "KKACWWnnnnnnnnnnnnnnnnnnnnCCAASKK",
    "KKACWWnnnnnnnnnnnnnnnnnnnnCCAASKK",
    "KKACWWnnnnnnnnnnnnnnnnnnnnCCAASKK",
    "KKACCnnnnnnnnnnnnnnnnnnnnnCCAASKK",
    "KKACCnnnnnnnnnnnnnnnnnnnnnCCAASKK",
    "KKACCWnnnnnnnnnnnnnnnnnnnCCCAASKK",
    "KKSACCWnnnnnnnnnnnnnnnnnCCCAASSKK",
    "KKSSACCWCCCCCCCCCCCCCCCCCCAASSSKK",
    "KKKSSACCCCCCCCCCCCCCCCCCCAASSSKKK",
    ".KKKSSAAAAAAAAAAAAAAAAAAAASSSSKK.",
    "..KKSSSSSSSSSSSSSSSSSSSSSSSSSKKK.",
    "..KKKSSSSSSSSSSSSSSSSSSSSSSSKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const milk = { x: -11, y: 5, rows: [
    "...WWWWWWWWWWWWFFFF...",
    "..WWWWWWWWWWWWWWFFFF..",
    ".WWWWWWWWWWWWWWWWFFFF.",
    "IWWWWWWWWWWWWWWWWFFFFI",
    "IWWWWWWWWWWWWWWWWFFFFI",
    "IWWWWWWWWWWWWWWWWFFFFI",
    "IWWWWWWWWWWWWWWWWFFFFI",
    "IWWWWWWWWWWWWWWWWFFFFI",
    "IWWWWWWWWWWWWWWWWFFFFI",
    "IWWWWWWWWWWWWWWWWFFFFI",
    "IWWWWWWWWWWWWWWWWFFFFI",
    "IWWWWWWWWWWWWWWWWFFFFI",
    "IFWWWWWWWWWWWWWWFFFFFI",
    "IFFWWWWWWWWWWWWFFFFFFI",
    ".IFFFFFFFFFFFFFFFFFFI.",
    "..IFFFFFFFFFFFFFFFFI..",
    "...IIIIIIIIIIIIIIII..."
  ] };

  const scale = { x: -11, y: 1, rows: [
    "...............bbbbb",
    "...............bbbbb",
    "CC..................",
    "WW..................",
    "WW...............ccc",
    "WW..................",
    "WW..................",
    "WW.............bbbbb",
    "CC.............bbbbb",
    "WW..................",
    "WW..................",
    "WW...............ccc",
    "CC..................",
    "CC..................",
    "CC.............bbbbb",
    "CC.............bbbbb",
    "CC.................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 35, 1, 1);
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
    const pour = pulse(t, 2, 16, 21, 38);
    const angle = .14 * pour;
    tilt(bottle, 0, 0, angle);
    tilt(milk, 0, 0, angle);
    const wave = Math.sin((t - 8) * Math.PI / 12) * pulse(t, 3, 12, 35, 48);
    for (let x = -10; x <= 9; x++) {
      const y = Math.round(3 + wave * x / 7);
      for (let i = y; i < 9; i++) dot(x, i, i === y || x > 5 ? "F" : "W");
    }
    tilt(scale, 0, 0, angle);
    return canvas;
  };
})();
return feedingbottle_16bit;
},
function(){
const babybib_16bit = (() => {
  // よだれかけ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", H: "#8e3920", J: "#b2501e", O: "#e87518",
    T: "#f59330", G: "#ffb42b", Y: "#ffde60", I: "#fff19c",
    F: "#fffdd3"
  };

  const bib = { x: -23, y: -27, rows: [
    "........................KKK....................",
    "..................KKKKKKHHHKK..................",
    "...............KKKHHHHHHYYYHKK.................",
    "..............KHHHHOOOHFFFYYHKKK...............",
    ".............KHHOOOOOHJFFFYYJHKKKK.............",
    "............KHHOOOOOOHJFFFYYJHKKKKKK...........",
    "...........KHHOOOOOOOHJJYYYJJHKOOKKKK..........",
    "..........KKHOOOOOOOOOHJJJJJHKGOOOOKKK.........",
    ".........KKKHHOOOOOOHHHHJJJHKKYGGOOOKK.........",
    "........KKKOKHHOOHHHHKKKHHHKKYYYGGGOKKK........",
    "........KKOOGKHHHHKKKKKKKKKKOOYYYGGGOKKK.......",
    ".......KKKOGGYKKKKKKKK...KKKKKOYYGGGOOKKK......",
    ".......KKOOGGYYOKKKK.......KKKKOYYGGGOOKK......",
    "......KKKOGGYYOOKK...........KKOOYYGGOOKKK.....",
    "......KKOOGGYOOKKK...........KKKOOYYGGOOKK.....",
    ".....KKKOOGYYOOKK.............KKOOYYGGOOKK.....",
    ".....KKOOGGYYOKKK.............KKKOYYYGGOKKK....",
    "....KKKOOGGYOOKK...............KKOOYYGGOOKK....",
    "....KKOOGGYYOOKK...............KKOOYYGGOOKK....",
    "....KKOOGGYYOOKK...............KKOOYYGGOOKK....",
    "....KKOOGGYYOOKKK.............KKKOOYYYGGOKKK...",
    "...KKKOOGFFYOOOKK.............KKOOOYYYGGOOKK...",
    "...KKOOGGFFYYOOKKK...........KKKOOYYYYGGOOKK...",
    "...KKOOGYFFYYOOOKK...........KKOOOGGYYGGOOKK...",
    "..KKKOGGFFFIIOOOKKKK.......KKKKOOGGGYYGGGOKKK..",
    "..KKOOGYFFIIIYOOOKKKKK...KKKKKOOOGGYYYGGGOOKK..",
    ".KKKOGGYFFIIYYYOOOOKKKKKKKKKOOOOGGGYYYYGGGOKKK.",
    ".KKOOGYYFFIIYYYYOOOOOKKKKKOOOOOGGGYYYYYGGGOOKK.",
    ".KKOOGYFFFIIYYYYYOOOOOOOOOOOOOYGGYYYYYYGGGOOKK.",
    ".KKOOGYFFIIYYYYYYYOOOOOOOOOOOYGGGYYYYYYGGGOOKK.",
    "KKKOGYYFFIIYYYYYYYYYYOOOOOYYYYGGYYYYYYGGGGGOKKK",
    "KKOOGYYYIIIYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGOOKK",
    "KKOOGYYYIIIYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGOOKK",
    "KKOOGYYYIIIYYYYYYYYYYYYYYYYYYYYYYYYYYGYYGGGOOKK",
    "KKOOGYYYIIIIYYYYYYYYYYYYYYYYYYYYYYYYYGYYYGGOOKK",
    "KKOOGGYYYIIIYYYYYYYYYYYYYYYYYYYYYYYYGYYYYGGOOKK",
    "KKOOGTYYYIIIYYYYYYYYYYYYYYYYYYYYYYYYGYYYYTGOOKK",
    "KKOOGTTYYIIIIYYYYYYYYYYYYYYYYYYYYYYYYYYYTTGOOKK",
    "KKOOGGTYYYIIIYYYYYYYYYYYYYYYYYYYYYYYYYYYTGGOOKK",
    "KKOOOGGYYYIFFIYYYYYYYYYYYYYYYYYYYYYYYYYYGGOOOKK",
    "KKOOOOGTYYYFFFIIYYYYYYYYYYYYYYYYYYYYYYYTGOOOOKK",
    "KKKOOOOTTYYYFFFIIIYYYYYYYYYYYYYYYYYYYYTTOOOOKKK",
    ".KKKOOOOGYYYYFFFIIYYYYYYYYYYYYYYYYYYYGGOOOOKKK.",
    "..KKKOOOOGTYYYFFYFFFFYYYYYYYYYYYYYYYTGOOOOKKK..",
    "...KKKOOOOTTYYYYYYYYYFFFFFYYYYYYYYYTTOOOOKKK...",
    "....KKKOOOOGGYYYYYYYYYYYYYYYYYYYYYGGOOOOKKK....",
    ".....KKKOOOOGTTTYYYYYYYYYYYYGGGTTTGOOOOKKK.....",
    "......KKKOOOOOGGGTTYYYYYGGGGTTGGGOOOOOKKK......",
    ".......KKKOOOOOOGGTTGGTTTGGTTGGOOOOOOKKK.......",
    "........KKKKKOOOOOOOGGGGGGGOOOOOOOKKKKK........",
    ".........KKKKKKKOOOOOOOOOOOOOOOKKKKKKK.........",
    "............KKKKKKKKOOOOOOOKKKKKKKK............",
    "...............KKKKKKKKKKKKKKKKK...............",
    "...................KKKKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 34, 1, 1);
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
    const a = Math.sin(t * Math.PI / 24);
    bend(bib, (_, y) => (y + 22) * (.056 * a + .014 * Math.sin(t * Math.PI / 12 - y / 7)));
    return canvas;
  };
})();
return babybib_16bit;
},
function(){
const diaper_16bit = (() => {
  // おむつ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", B: "#485184", S: "#7b8fb4", A: "#acc9eb",
    C: "#dbf3ff", W: "#ffffff", Q: "#104a64", Z: "#1398b5",
    X: "#46d9cd", z: "#9cfcef", n: "#a6f2ff"
  };

  const pad = { x: -24, y: -19, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "..KKKKKKSSSSSSSSSSSAAAAAAAAAAASSSSSSSSSSKKKKKKK..",
    ".KKKKSSSSSSAWWWWWWWWWWWWWWWWWBBAAAAAAASSSSSSKKKK.",
    ".KKSSSSAWWWWBBBBBBBBBBBBBBBBBBBBBBBBBBAAAASSSSKK.",
    ".KKSSWWWBBBBBBBBBBSSSSSSSSSSSSSBBBBBBBBBBAAASSKKK",
    "KKKAAABBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBAAASKK",
    "KKSWWBBSSSSSSSSSSSSCCCCCCCCCCCSSSSSSSSSSSSBBWWSKK",
    "KKAWWWWWSSSSSSCCCCCCCCCCCCCCCCCCCCCSSSSSSSWWWWAKK",
    "KKSCWWWWWWSSCCCCCCCCCCCCCCCCCCCCCCCCCSSWWWWWWWSKK",
    "KKSCWWWWWWWWWSCCCCCCCCCCCCCCCCCCCCCSSWWWWWWWCCSKK",
    "KKSCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCKKK",
    "KKSSZZZZZZZZZWWWWWWWWWWWWWWWWWWWWWWWZZZZZZZZZCKK.",
    "KKSZnnnnnzzzzZWWWWWWWWWWWWWWWWWWWWWZnnnnnzzzzZKKK",
    "KKQXXXXXXXXXXZQWWWWWWWWWWWWWWWWWWWQXXXXXXXXXXZQKK",
    "KKQXXXzzzzXXXZQWWWWWWWWWWWWWWWWWWWQXXXzzzzXXXZQKK",
    "KKQXXXzzzzXXXZQWWAAAAAAAAAAAAAAWWWQXXXzzzzXXXZQKK",
    "KKQZXXXXXXXXZZQWWWWWWWWWWWWWWWWWWWQZXXXXXXXXZZQKK",
    "KKSQZZZZZZZZZQWWWWWWWWWWWWWWWWWWWWWQZZZZZZZZZQKKK",
    "KKSSQQQQQQQQQCWWWWWWWWWWWWWWWWWWWWWCQQQQQQQQQKKK.",
    "KKKSSWWCCCCCCCWWWWWWWWWWWWWWWWWWCCWCCCCCCWWCCKK..",
    ".KKSCCCCCCCCCCWWWWWWWWWWWWWWWWWWCCWCCCCCCCCCCKK..",
    ".KKKSCCCCCCCCCWWWWWWWWWWWWWWWWWCCCWCCCCCCCCCSKK..",
    "..KKSAAWWCCCCCCWWWWWWWWWWWWWWWWCCWWCCCSWWCASKKK..",
    "..KKKSCCCCCCCCCWWWWWWWWWWWWWWWWCCWWCCCCCCCCKKK...",
    "...KKKSCCCCSSCCWWCCWWWWWWWWWWWCCCWCCCSCCCCSKK....",
    "....KKKAAWWCSCCWWCCCWWWWWWWWWWCCWCCCSWWCASKKK....",
    ".....KKKCCCCCSCCWWCCWWWWWWWWWWCCWCCSCCCCCKKK.....",
    "......KKSCCCCSCCCCCCCWWWWWWWWWWWCCCSCCCCSKK......",
    "......KKKAAWWCSCCCCCCWWWWWWWWWWCCASWWCASKKK......",
    ".......KKKCCCCCSACCCCWWWWWCCCCCCASCCCCCKKK.......",
    "........KKSCCCSSSAACCCCCCCCCCCCASSSCCCSKK........",
    "........KKKAASSSSSSAACCCCCCCCCASSSSAASKKK........",
    ".........KKKSKKSSSSSCACCCCCCCCSSSSKKSKKK.........",
    "..........KKKKKKKSSSSSSSSSSSSSSSSKKKKKK..........",
    "...........KKKKKKKSSSSSSSSSSSSSKKKKKKK...........",
    "................KKKKSSSSSSSSSKKKKK...............",
    ".................KKKKKKKKKKKKKKK.................",
    "...................KKKKKKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 32, 1, 1);
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const spread = pulse(t, 2, 16, 22, 38);
    const waist = 1 + .077 * spread;
    stretch(pad, 0, 16, waist, 1 - .056 * spread);
    return canvas;
  };
})();
return diaper_16bit;
},
function(){
const cradle_16bit = (() => {
  // ゆりかご　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", A: "#acbfdf", W: "#fffefa", H: "#7e3823",
    J: "#ab4e27", O: "#cd702f", T: "#ec9345", I: "#ffd588",
    F: "#fff1c0"
  };

  const basket = { x: -4, y: -2, rows: [
    "........KKKKK........................................",
    "......KKKKKKKKK......................................",
    ".....KKKKHHHKKKK.....................................",
    "....KKKHOOOHHHKKK....................................",
    "...KKKOOOOOOOHHKKK...................................",
    "..KKKOOOOIIOOOHHKKK..................................",
    "..KKHOOIIIIOOOHHHKK..................................",
    "..KKOOIIIIOOOOOHHKK..................................",
    ".KKKOOIIOOOOOOOHHKKK.................................",
    ".KKOOOOOOOOOOOOOHHKK.................................",
    ".KKOOTTOOOOOOOOOHHKKKKKKKKKKKKK......................",
    ".KKOOTTOOOOJOOOOHHTKKKKKKKKKKKKKKKKKKKKKKK...........",
    ".KKOOTTOOOOJOOOOHHTTTTTTTTTTTTKKKKKKKKKKKKKKKKKK.....",
    ".KKOOTTOOOOJOOOOHHTFFFFFFFFFFTTTTTTTTTTTTKKKKKKKK....",
    ".KKKOTTOOOOJOOOOHWWWWWWWWWWWWWWWWFFFFFFTTTOOOHTKKK...",
    "..KKOTTOOOOJOOOOHWWWWWWWWWWWWWWWWFFFFFFFFOOOOOHHKKK..",
    "..KKHTTOOOOJOOOOHWWWWWWWWWWWWWWWWFFFFFFFOOIIIOOHHKK..",
    "..KKHTTOOOOJOIOOHFFFFFFFFFFFFFFFFFFFFFFIOOOOOOOHHKK..",
    "..KKHTTTOOOJIIIHJJJJJJJJJJJJJJJJJJJJJJIIIHHOOOOOHKKK.",
    "..KKHOTTOOOHIIHHIIIIIIITTTTTTTTTTTTTTTTIHHTHOOOOHHKK.",
    "..KKHOTTOOOHHHHHJJJJJJJJJJJJJJJJJJJJJJJHHHHHOOOOHHKK.",
    "..KKHOTTOOOJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOOOHHKK.",
    "..KKHOTTOOOJOOTTOHAATTOHAATTOHAATTOHAATTOHTOOOOOHHKK.",
    "..KKHOTTOOOJOOTTOHAATTOHAATTOHAATTOHAATTOHTOOOOOHHKK.",
    "..KKHHTTOOOJOOTTOHAATTOHAATTOHAATTOHAATTOHTOOOOOHHKK.",
    "..KKHHTTOOOJOOTTOHAATTOHAATTOHAATTOHAATTOHTOOOOOHHKK.",
    "..KKHHTTOOOOHHOOOHHHOOOHHHOOOHHHOOOHHHOOOHHHOOOOHHKK.",
    "..KKHHOOOOOOHTOOOHTTOOOHTTOOOHTTOOOHTTOOOHTHOOOOHHKK.",
    ".KKKKHOOOOOOHTHHHHTTHHHHTTHHHHTTHHHHTTHHHHTHOOOOHHKK.",
    "KKKTTTHHHHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHOOOTTTKKK",
    "KKHTTTTHHHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHTTTTHKK",
    "KKHTTIITHHOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHTTTTTHKK",
    "KKHTTTIIITOOHHKKKKKKKKKKKKKKKKKKKKKKKKKKHOOTTTTTTTHKK",
    "KKHHTTTTIIIHHKKKKKKKKKKKKKKKKKKKKKKKKKKKHHTTTTTTTHHKK",
    "KKKHHTTTTTIIITKKKKKKKK.........KKKKKKKKTTTTTTTTTHHKKK",
    ".KKKHHHTTTTTIIIITKKKKKKKKKKKKKKKKKKKTTTTTTTTTTHHHKKK.",
    "..KKKKHHHTTTTTTIIIIITKKKKKKKKKKKTTTTTTTTTTTTHHHKKKK..",
    "...KKKKHHHHTTTTTTTTIIIITTTTTTTTTTTTTTTTTTTHHHHKKKK...",
    ".....KKKKHHHHHTTTTTTTTTTTTTTTTTTTTTTTTTHHHHHKKKK.....",
    "......KKKKKHHHHHHHHTTTTTTTTTTTTTTTHHHHHHHHKKKKK......",
    "........KKKKKKHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKK........",
    "..........KKKKKKKKKHHHHHHHHHHHHHHHKKKKKKKKK..........",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "..................KKKKKKKKKKKKKKKKK.................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 15, 1, 1);
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const rocking = Math.sin(t * Math.PI / 30);
    tilt(basket, 22, 37, .092 * rocking, -Math.round(2 * rocking));
    return canvas;
  };
})();
return cradle_16bit;
},
function(){
const toybrick_16bit = (() => {
  // 組み立てブロック　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", W: "#fffefa", M: "#781935", E: "#bb1531",
    R: "#fa3a48", P: "#ff827e"
  };

  const brick = { x: -2, y: -1, rows: [
    "...............KKKKKKKKK............................",
    "..............KKKKKKKKKKK...........................",
    ".............KKKMMPPPMMKKKK.........................",
    "...........KKKKMWWWRRRPMKKKKKKKKKK..................",
    "..........KKKKMPPRRRRRRRMPKKKKKKKKK.................",
    "........KKKKPPMMPPPRRRPMMPMMPPPMMKKKKK..............",
    ".......KKKKPPPMRMMPPPMMMMMWWWRRRPMKKKKKKKKKK........",
    ".....KKKKPPPPPMRPPRRRRRRMPPRRRRRRRMPPKKKKKKKK.......",
    "....KKKKPMMPPPMMRRRRRRRMMMPPPRRRPMMPMMPPPMMKKKKKK...",
    "..KKKKPPMWWWRRRPMMRRRMMMMRMMPPPMMMMMWWWRRRPMKKKKKKK.",
    ".KKKKPPMPPRRRRRRRMMMMMMMMRPPRRRRRRMPPRRRRRRRMPPPKKKK",
    "KKKPPPPMMPPPRRRPMMMMMPPPMMRRRRRRRMMMPPPRRRPMMPPPPPKK",
    "KKWWRRRMRMMPPPMMMMMWWWRRRPMMRRRMMMMRMMPPPMMMMPPPPMKK",
    "KKEPWWWMRPPRRRRRRMPPRRRRRRRMMMMMMMMRPPRRRRRRMPPMMMKK",
    "KKEPPRRMMRRRRRRRMMMPPPRRRPMMMMMPPPMMRRRRRRRMMPMMRMKK",
    "KKEPPRRRMMMRRRMMMMRMMPPPMMMMMWWWRRRPMMRRRMMMMMRREMKK",
    "KKEPPRRRMMMMMMMMMMRPPRRRRRRMPPRRRRRRRMMMMMMMRREEEMKK",
    "KKEPPRRRRRRMMMRRPMMRRRRRRRMMMPPPRRRPMMMMMPMREEEEEMKK",
    "KKEPPRRRRRRRRRRRRRMMMRRRMMMMRMMPPPMMMMPPMRREEEEEEMKK",
    "KKEPPRRRRRRRRRRRRRMMMMMMMMMMRPPRRRRRRMPMREEEEEEEEMKK",
    "KKEPPRRRRRRRRRRRRRRRRMMMRRPMMRRRRRRRMMREEEEEEEEEEMKK",
    "KKEPPRRRRRRRRRRRRRRRRRRRRRRRMMMRRRMMMEEEEEEEEEEEEMKK",
    "KKEPPRRRRRRRRRRRRRRRRRRRRRRRMMMMMMMMMEEEEEEEEEEEEMKK",
    "KKEPPRRRRRRRRRRRRRRRRRRRRRRRRRRMMMMREEEEEEEEEEEEEMKK",
    "KKEPPRRRRRRRRRRRRRRRRRRRRRRRRRRREPMREEEEEEEEEEREEMKK",
    "KKEPPRRRRRRRRRRRRRRRRRRRRRRRRRRREPMREEEEEEEERREEEMKK",
    "KKEPPRRRRRRRRRRRRRRRRRRRRRRRRRRREPMREEEEEEEREEEEEMKK",
    "KKEPPRRRRRRRRRRRRRRRRRRRRRRRRRRREPMREEEEERREEEEEEMKK",
    "KKERRRRRRRRRRRRRRRRRRRRRRRRRRRRREPMREEERREEEEEEEMMKK",
    "KKEEERRRRRRRRRRRRRRRRRRRRRRRRRRREPMREEREEEEEEEMMMMKK",
    "KKMMEEEEERRRRRRRRRRRRRRRRRRRRRRREPMRRREEEEEEMMMMMKKK",
    "KKKKMMMMEEEEERRRRRRRRRRRRRRRRRRREPMREEEEEEEMMMMKKKK.",
    ".KKKKKKKMMMMEEEEERRRRRRRRRRRRRRREPMREEEEEMMMMMKKKK..",
    "...KKKKKKKKMMMMMEEEEERRRRRRRRRRREPMREEERMMMMKKKK....",
    ".......KKKKKKKKMMMMMEEEEERRRRRRREPMRERMMMMKKKKK.....",
    "..........KKKKKKKKMMMMMMEEEEERRREPMRMMMMMKKKK.......",
    "..............KKKKKKKMMMMMMMEEEEEEMMMMMKKKK.........",
    ".................KKKKKKKKMMMMMMMEEMMMMKKKK..........",
    "....................KKKKKKKKMMMMMMMMKKKK............",
    "........................KKKKKKKKMMKKKKK.............",
    "...........................KKKKKKKKKK...............",
    "...............................KKKK................."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const height = pulse(t, 3, 8, 10, 15);
    const y = -Math.round(4 * height);
    paint(brick, 0, y);
    for (const [i, x, j] of [[14,10,9], [16,17,3], [18,20,12], [20,27,6], [22,30,15], [24,37,9]]) {
      if (t >= i && t < i + 6) span(x + t - i - 3, j + y, 2, "W");
    }
    return canvas;
  };
})();
return toybrick_16bit;
},
function(){
const pinwheel_16bit = (() => {
  // かざぐるま　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#25162c", W: "#fffefa", M: "#7a1536", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d", H: "#773520", J: "#af5126",
    O: "#e67926", T: "#f6a454", G: "#ffbf24", Y: "#fff18b",
    I: "#ffe1a0", F: "#fff4d0", V: "#124135", N: "#167341",
    U: "#43b746", L: "#b1ed58", z: "#9dffeb", a: "#1b2b61",
    b: "#1a54b2", c: "#198be8", d: "#55cdff", n: "#bdffff"
  };

  const shaft = { x: -3, y: -2, rows: [
    "..KKK..",
    ".KHJHK.",
    "KHIITHK",
    "KHOOJHK",
    "KHOOJHK",
    "KHOOJHK",
    "KHOOJHK",
    "KHOOJHK",
    "KHOOJHK",
    "KHOOJHK",
    "KHOOJHK",
    "KHOOJHK",
    "KHOOJHK",
    "KHIOJHK",
    "KHIOJHK",
    "KHIOJHK",
    "KHIOJHK",
    "KHIOJHK",
    "KHIOJHK",
    "KHIOJHK",
    "KHIOJHK",
    "KHIOJHK",
    "KHIOJHK",
    "KHIOJHK",
    "KHIOJHK",
    "KHIOJHK",
    "KHIOJHK",
    "KHIOJHK",
    "KHIOJHK",
    "KHIOJHK",
    "KHIOJHK",
    "KHOOJHK",
    "KHJJJHK",
    "KHHJHHK",
    ".KHHHK.",
    "..KKK.."
  ] };

  const rotor = { x: -21, y: -21, rows: [
    ".................KKKKKKKKKKKKKKKK..........",
    "...............KKKKKKKKKKKKKKKKKKK.........",
    "..............KKKKKKKKKKPPPPPPPRKK.........",
    ".............KKKEPWWWWWWPPPPPRREK..........",
    ".............KKEPWWWWPPPPRRRRRRKK..........",
    "............KKEEPPPPPRRRRRRRRREK...........",
    "...........KKKEPPPRRRRRRRRRRRRKK...........",
    "...........KKEPPRRRRRRRRRRRRREK............",
    "..........KKEMERRRRRRRRRRRRRRKK............",
    ".K........KKEEMRRRRRRRRRRRRREK.............",
    "KKKK......KKEEEERRRRRRRRRRRRKKKKKKK........",
    "KKGKKK....KKEEMEERRRRRRRRRREKKKKKKKKK......",
    "KKYGGKKK..KKEEMEEERRRRRRRRRKKKbbbbbKKK.....",
    "KKYGGGGKKK.KKEMMEEEERRRRRREKKbbbbbabKKKK...",
    "KKYYGGGGGKKKKKEMMEEEERRRRRKKbaaababnbbKKK..",
    "KKYYGGGGGGGKKKKMMMEEERRRREKaaabbbccnnbbKKK.",
    "KKYYGGGGGGGGGKKKMMMEERRRKKaaabbbccccnnnbKK.",
    "KKYYGGGGGGGGGGGKKMMEEERKbbaabbbcccccnndnKKK",
    "KKYYYGGGGGGGGGGGGKEMEEKbbaabbbcccccccnddKKK",
    "KKKFYGGGGGGGGGGGGGGKMJbbabbbbbcccccccnddKKK",
    "KKKFYGGGGGGGGGGGGGGJJKKabbbbbccccccccnndKKK",
    "KKKFYGGGGGGGGGGGGOOOJOOKbbccccccccccccndKKK",
    "KKKFFYGGGGGGGGOOOOOJOOKNKcccccccccccccndKKK",
    "KKKFFYGGGGGGGOOOOOJOOKVNNKccccccccccccndKKK",
    "KKKFFYGGGGGGGOOOJJOOKNNVNNKcccccccccccnnnKK",
    "KKKYFYYGGGGGOOOJJJOKUNNNVNNbcccccccccccnnKK",
    ".KKOYYYGGGGOOOJJJOKUUUNNVVVKKbcccccccccnnKK",
    ".KKKOYYYGGOOOJJJKKUUUUNNNVVVKKKbcccccccnnKK",
    "..KKKOOYOJOJJJOKKUUUUUNNNNVVNKKKKbcccccnnKK",
    "...KKKKOJOOOOOKKKUUUUUUNNNNVVNKKKKKbccccnKK",
    ".....KKKOOOOOKKKUUUUUUUUUNNNVNNKK.KKKbccnKK",
    "......KKKKKKKKKKUUUUUUUUUUNNVNNKK...KKKbcKK",
    "........KKKKK.KUUUUUUUUUUUUNNNNKK.....KKKKK",
    ".............KKUUUUUUUUUUUUUVNNKK.......KK.",
    ".............KUUUUUUUUUUUUUUNVNKK..........",
    "............KKUUUUUUUUUUUUULLNKK...........",
    "............KUUUUUUUUUUUULLLNKKK...........",
    "...........KKUUUUUUUUULLLLLLNKK............",
    "...........KUUUUUULLLLLzzzLNKK.............",
    "..........KKUULLLLLzzzzzzLNKKK.............",
    "..........KULLLLLLLKKKKKKKKKK..............",
    ".........KKKKKKKKKKKKKKKKKKK...............",
    "..........KKKKKKKKKKKKKKKK................."
  ] };

  const cap = { x: -5, y: -5, rows: [
    "....KKK....",
    "...KGGGK...",
    "..KYYYGGK..",
    ".KYWWYYGGK.",
    "KHGYYYGGGHK",
    "KHGGGGGGGHK",
    "KHHGGGGGHHK",
    ".KHHGGGHHK.",
    "..KHHHHHK..",
    "...KHHHK...",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 29, 1, 1);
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
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    paint(shaft);
    const w = t * Math.PI / 32;
    tilt(rotor, 0, 0, w + .52 * Math.sin(w));
    paint(cap);
    return canvas;
  };
})();
return pinwheel_16bit;
},
function(){
const rockinghorse_16bit = (() => {
  // 木馬　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", W: "#fffefa", M: "#7a1536", R: "#f33743",
    P: "#ff7f7d", j: "#541f25", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f", T: "#ec9345", G: "#ffbf55", Y: "#fff393",
    I: "#ffd588", F: "#fff1c0"
  };

  const horse = { x: -4, y: -2, rows: [
    ".............................KKK...........KKK.........",
    "............................KKKKKK.......KKKKKK........",
    "............................KKHKKKKK..KKKKKKHKK........",
    "............................KKHHHKKKKKKKKKHHHKK........",
    "...........................KKKHHOHHKKKKHHHHHHKK........",
    "..........................KKKKHHOOHHHHHHHHHHHKK........",
    ".........................KKKHHHHHOOOHHHHHHHHHKK........",
    "........................KKKHHHHHHTTTTTTTTOHHHKK........",
    ".......................KKKHHHHHHHOTTTTTTTTOHHKKK.......",
    ".......................KKHHHHHJJHOTTTTTTTTOHHHKK.......",
    ".......................KKKKHHJJJHOOTTTWWKTTOHHKKK......",
    "......................KKKHHHJJJHHOOTTKWWKKTOHHHKKK.....",
    ".....................KKKHHHJJJHHHOOTTKKKKKTOOHHKKKKK...",
    ".....................KKHHHHJJHHHHOOTTKKKKKTOOHHHHKKKK..",
    ".....................KKKKHHHHHHHHOOTTTKKKTIIIOOHHHHKKK.",
    ".....................KKKKKHHHHHHOOTTTTTTTTIIIIIIIHHHKK.",
    "...............KKKKKKKKKKKHHHMMHOOTTTTOOOOIIIIIIIIIHKK.",
    "..............KKKKKKKKOOOHHHMMRMMOTTTOOOOOIIIIIIHHIIKK.",
    ".............KKKMRRRMMTTHHHHMRRMMOTTTOOOOOIIIIIIHHIIKK.",
    "............KKKOMRRRRRRRRRMMMRRMOOTTTOOHHHIIIIIJIIIHKK.",
    ".........KKKKKOIMRRRPPPPPPPRRRRMOOTTOOOHHHHOIJJIIIIHKK.",
    "......KKKKKKKOIIMMRRPPPPPPPRRRRMOTTTOOHHHHHHHHIIIHHKKK.",
    ".....KKKKKHHOIIIMMRRRRRGGGRRRRMOOTTOOOHHHHKKKHHHHKKKK..",
    ".....KKHHHHOIIITMMRRRRFFFYRRRRMOOTOOOOHHHKKKKKKKKKKK...",
    "....KKKHHHHOIITTTMMRRRJYYYJRRMMOOOOOOOHHHKK.KKKKKK.....",
    "....KKHHOOHOOOTTTTMMRRRYYYRRMMOOOOOOOHHHKKK............",
    "...KKKHHOOHHOOOTTTMMGGGGJGGGMMHHHOOOOHHHKK.............",
    "...KKHHHOOHHHOOOOOTMGGGGGGGGMTTHHHHHHHHKKK.............",
    "...KKHHOOOHHHHOOOOOOOOMMMMMTTOOHHHHOOHHKK..............",
    "...KKKHOOHHHKHHOOOOOOOOOOOOOOOOOOOOOHHHKK..............",
    "...KKKHOOHHHKKHHHHOOOOOOOOOOOOOOOHHHHOOKKK.............",
    "...KKHHHHHHKKKOOHHHHHHOOOOOOOHHHHHHTOOOHKK.............",
    "..KKKHHHHHKKKOOOTTHHHHHHHHHHHHHHHOTTOOOHKKK............",
    ".KKKHHHHHKKKKOOTTTOOHHHHHHHHHKKKKOTTTOOOHKK.....KKKKKK.",
    "KKKKKKKKKKKKKOOTTOOOHHHHKKKKKKKKKOOTTOOOHKK....KKKKKKKK",
    "KKOOOHKKKKKKOOTTTOOHHHHHKKKKKK.KKOOTTTOOHKKK..KKKHOOOKK",
    "KKOOTOHKKKKKOOTTOOOHHHHKKK.....KKKOOTTOOOHKKKKKKHOTOOKK",
    "KKOOTTOHKKKOOTTTOOHHHHHKK.......KKOOTTTOOHKKKKKHOTTOOKK",
    "KKHOOOTTHHKjjjjjjOHHHHHKK.......KKOOOTTOOHHKKHHTTTOOHKK",
    "KKHOOOOTFOHHjjjjjHHHHHHKK.......KKOjjjjjjjHHHOTTOOOOHKK",
    "KKjHOOOOFFFOHHjjjHHHHHKKK.......KKKjjjjjjHHOTTTOOOOHjKK",
    "KKKjHHOOOOFFFOHHHHHHHHKKKKKKKKKKKKKjjjHHHOTTTOOOOHHjKKK",
    ".KKKKjHOOOOOFFFFOHHHHHKKKKKKKKKKKHHHHHOTTTTOOOOOHjKKKK.",
    "..KKKKjHHOOOOOOFFFFFFOHHHHHHHHHHHOTTTTTOOOOOOOHHjKKKK..",
    "....KKKjjHHOOOOOOOOOFFTTTTTTTTTTTTOOOOOOOOOOHHjjKKK....",
    ".....KKKKjjHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHjjKKKK.....",
    "......KKKKKKjjHHHHHOOOOOOOOOOOOOOOOOHHHHHjjKKKKKK......",
    "........KKKKKKKjjjjjHHHHHHHHHHHHHHHjjjjjKKKKKKK........",
    "...........KKKKKKKKjjjjjjjjjjjjjjjjjKKKKKKKK...........",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "..................KKKKKKKKKKKKKKKKKKK.................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const rocking = Math.sin(t * Math.PI / 30);
    const dx = Math.round(rocking * 1);
    tilt(horse, 23, 43, rocking * .106, dx, -Math.round(rocking * rocking));
    return canvas;
  };
})();
return rockinghorse_16bit;
},
function(){
const trampoline_16bit = (() => {
  // トランポリン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#28233e", B: "#424264", S: "#848ab3",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", a: "#15295e",
    b: "#1552af", c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };

  const legs = { x: -22, y: 0, rows: [
    "..KKKKKKK..........KKKKKKK..........KKKKKKK..",
    ".KKKKKKKKK........KKKKKKKKK........KKKKKKKKK.",
    ".KKDDDDDKK........KKDDDDDKK........KKDDDDDKK.",
    ".KKDDDDDKK........KKDDDDDKK........KKDDDDDKK.",
    ".KKDDDDDKK........KKDDDDDKK........KKDDDDDKK.",
    ".KKDAAADKK........KKDAAADKK........KKDAAADKK.",
    ".KKDAAADKK........KKDAAADKK........KKDAAADKK.",
    ".KKDWAADKK........KKDWAADKK........KKDWAADKK.",
    ".KKDWAADKK........KKDWAADKK........KKDWAADKK.",
    ".KKDWAADKK........KKDWAADKK........KKDWAADKK.",
    ".KKDWAADKK........KKDWAADKK........KKDWAADKK.",
    ".KKDWAADKK........KKDWAADKK........KKDWAADKK.",
    "KKKSSSSBKKK......KKKSSSSBKKK......KKKSSSSBKKK",
    "KKBSSSSBBKK......KKBSSSSBBKK......KKBSSSSBBKK",
    "KKBBBBBBBKK......KKBBBBBBBKK......KKBBBBBBBKK",
    "KKKBBBBBKKK......KKKBBBBBKKK......KKKBBBBBKKK",
    ".KKKKKKKKK........KKKKKKKKK........KKKKKKKKK.",
    "..KKKKKKK..........KKKKKKK..........KKKKKKK.."
  ] };

  const rim = { x: -28, y: -17, rows: [
    "....................KKKKKKKKKKKKKKKKK....................",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "............KKKKKKKKKnnnnnnnnnndddddKKKKKKKKK............",
    "..........KKKKKKdnnnnncccccccccccccddddddKKKKKK..........",
    ".......KKKKKKnnnncccccccccccccccccccccccddddKKKKKK.......",
    "......KKKKKnnncccccccccbbbbbbbbbbbcccccccccdddKKKKK......",
    ".....KKKcnnnccccccbbbbbbbbbbbbbbbbbbbbbccccccdddcKKK.....",
    "....KKKcnncccccbbbbbbbbaaaaaaaaaaabbbbbbbbcccccddcKKK....",
    "...KKKcnnccccbbbbbaaaaaWCCCDDDDDCCaaaaabbbbbccccddcKKK...",
    "..KKKcdccccbbbbaaaCCDDDDDCCDDDDCCCDDDDCaaabbbbccccdcKKK..",
    ".KKKcddccbbbbaaSDDCCCDDDBBBBBBBBBDDDDCCCDSaabbbbccddcKKK.",
    ".KKbcdcccbbaaCCCDDDBBBBBBBBBBBBBBBBBBBCDDDCCaabbcccccbKK.",
    "KKKcdcccbbaSSCCCBBBBBBBBBBBBBBBBBBBBBBBBBCCCCSabbcccccKKK",
    "KKbccccbbaCSDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDSSabbccccbKK",
    "KKbccccbaCCCCDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDCCCCabccccbKK",
    "KKbcccbbWSCCDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDCCCWbbcccbKK",
    "KKbccccaCCCCDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDCCCCaccccbKK",
    "KKbccccbCCCCDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDCCCCbccccbKK",
    "KKbcccccSSSCCDDDBBBBBBBBBBBBBBBBBBBBBBBBBDDDCCCSScccccbKK",
    "KKbbcccccCCCCCDDDDDBBBBBBBBBBBBBBBBBBBDDDDDDCCCCcccccbbKK",
    "KKabcccccbCCSDDCDDDDDDDDBBBBBBBBBDDDDDDDDCCDSSCbcccccbaKK",
    "KKKbbcccddcSSCCCCDDDDDDDDDDDDDDDDDDDDDDDDCCCCSccccccbbKKK",
    ".KKabbcccdnncCCCDDDDCCDDDDDDDDDDDDDDDCCDDSCCcddccccbbaKK.",
    ".KKKabbccccnnncSSSSCCCDDDCCDDDDCCDDDDCCCSScdddccccbbaKKK.",
    "..KKKabbcccccnnnncCCCSSSDCCDDDDCCCSSSSCcdddccccccbbaKKK..",
    "...KKKabbbbcccccnnndddcSCCCSSSSSCCcdddddccccccbbbbaKKK...",
    "....KKKabbbbbccccccccdddddddddddddddccccccccbbbbbaKKK....",
    ".....KKKaaabbbbbcccccccccccccccccccccccccbbbbbaaaKKK.....",
    "......KKKKKaabbbbbbbbcccccccccccccccbbbbbbbbaaKKKKK......",
    ".......KKKKKKaaabbbbbbbbbbbbbbbbbbbbbbbbbaaaKKKKKK.......",
    "..........KKKKKKaaaaabbbbbbbbbbbbbbbaaaaaKKKKKK..........",
    "............KKKKKKKKKaaaaaaaaaaaaaaaKKKKKKKKK............",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "....................KKKKKKKKKKKKKKKKK...................."
  ] };

  const fabric = { x: -16, y: -7, rows: [
    "............BDDDDDDDB............",
    ".......BBDDDDBBBBBBBDDDDBB.......",
    "....DBBDDBBBBBBBBBBBBBBBDDBBD....",
    "..DBBBDDBBBBBBSSSSSBBBBBBDDBBBD..",
    ".DDBBDDBBBBBSSSSSSSSSBBBBBDDBBDD.",
    "DDBBBBDDBBBBBBSSSSSBBBBBBDDBBBBDD",
    "DDDBBBBDDBBBBBBBBBBBBBBBDDBBBBDDD",
    "DDDBBBBBBDDDDBBBBBBBDDDDBBBBBBDDD",
    ".DDDDBBBBBBBBDDDDDDDBBBBBBBBDDDD.",
    "..DDDDDBBBBBBBBBBBBBBBBBBBDDDDD..",
    "....DDDDDDDDBBBBBBBBBDDDDDDDD....",
    ".......DDDDDDDDDDDDDDDDDDD.......",
    "............DDDDDDDDD............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 35, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(legs);
    paint(rim);
    const spring = 6 * pulse(t, 4, 14, 16, 20) - 4 * pulse(t, 19, 23, 24, 29)
      + 2 * pulse(t, 28, 32, 33, 37) - pulse(t, 36, 38, 40, 43);
    paint(fabric);
    const depth = Math.round(spring);
    for (let y = -7; y <= 6; y++) {
      for (let x = -16; x <= 16; x++) {
        const k = (x / 16) ** 2 + ((y + 1) / 6) ** 2;
        if (k > 1) continue;
        const d = (x / 12) ** 2 + ((y + 2 - depth * .65) / 4) ** 2;
        dot(x, y, k > .83 ? "D" : d > .78 && d < 1.4 ? "S" : d < .78 ? "D" : "B");
      }
    }
    return canvas;
  };
})();
return trampoline_16bit;
}
]);
