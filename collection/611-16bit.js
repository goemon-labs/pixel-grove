window.pixelBatch("611-16bit",[
function(){
const cellist_16bit = (() => {
  // 夕べのチェロ奏者　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", f: "#49266a", g: "#7241b1",
    h: "#9c6cfa", i: "#cbb7ff", p: "#ff90b5", u: "#ffcedc",
    s: "#f39964", t: "#ffdab3"
  };

  const musician = { x: -2, y: -2, rows: [
    ".............KKKKKKKKK..................",
    "..........KKKKKKKKKKKKKKKK..............",
    "........KKKKKKBDDDDDKKKKKKKK............",
    "......KKKKKDDDDDDDDDDDDDKKKKK...........",
    ".....KKKKDDDDDDDDDDDDDDDDDKKKK..........",
    "....KKKBDDDDDDDDDDBBBBBBDDDKKKK.........",
    "...KKKDDDDDDBBBBBBBBBBBBBBDDDKKK........",
    "...KKDDDDDDiiiBBBBBSSBBBBBBBDDKKK.......",
    "..KKKDDDDDuuuiiBBSSBBBBDDDDDDDKKKK......",
    ".KKKDDDDDuuuuuiiBBDDDDDDDDDDDDDKKK......",
    ".KKDDDDDgiuuuiiigDDDDDDDDDDDDDDDKKK.....",
    ".KKDDDDigiiiiiiigDDDDDDDDDDDDDDDKKK.....",
    "KKKDDDuuggGGGiiggDDDDDDDDDtDDDDDDKK.....",
    "KKDDDuuuugYYYiggDDDDtDDDDttttDDDDKKK....",
    "KKDDgiuuuJYYYJgDDDDtttDDDtttttttDDKK....",
    "KKDDgiiiiiYYYgDDDDttttDDtttttttttKKK....",
    "KKDDggiiiiiJgDDDDttttttDtttttttttsKK....",
    "KKDDDggiiiggDDDDttttttttttttttttttKK....",
    "KKBDDDgggggDDDDtttKKKttttttttKKtttKK....",
    "KKDDDDDgggssDDtttKKWWKttttttKWWKttKK....",
    "KKDDDDDDsstssDtttKKWWKttttttKWWKttKK....",
    "KKKBDDDsstttsstttKKKKKttttttKKKKttKK....",
    ".KKDBDDstttttstttKKKKKttttttKBBKtKKK....",
    ".KKDBDDsstttsstttKBBBKtttttttKKttKK.....",
    ".KKDDBDDsstsstttttKKKtttttttttttKKK.....",
    ".KKKDBBKDsssDttpppptttttttttttttKK......",
    "..KKDDBBKDDDDstppppttttHHHtttttKKK......",
    "..KKKDDBBKKDDssstttttttttttttsKKK.......",
    "...KKKDDDBKKKKssstttttttttttsKKK........",
    "....KKDDDDghKKKKsssstttttssggKKK........",
    "....KKKDDghhhhhhKKKssssshhhhggKKK.......",
    ".....KKKghhhhhhhHYYpppGGHhhhhggKKK......",
    ".....KKfhhhhhhhhHGfpppfGHhhhhhgfKK......",
    ".....KKfhhhhhhhhHHGpppGHHhhhhhgfKK......",
    ".....KKfghhhDDDDDHHHfHHHDDDDDggfKK......",
    ".....KKKfghDgggggggHHHggggDDDDfKKK......",
    "......KKKfggghhhhhhhhhhhgggDDDKKK.......",
    ".......KKKDgghhhhhhhhhhhgggDDDDKK.......",
    ".......KKKgghhhiiihhhhhhhgggDDDKKK......",
    "......KKKDgghhhiiihhhhhhhgggDDDDKK......",
    "......KKDgghhhiiihhhhhhhhggggDDDKKK.....",
    ".....KKKggghhhiiihhhhhhhhgggggDDDKKK....",
    "....KKKDggghhiiiihhhhhhhhhggggDDDDKK....",
    "....KKDggghhhiiihhhhhhhhhhgggggDDDKKK...",
    "...KKKDggghhiiiihhhhhhhhhhgggggDDDDKK...",
    "...KKDggghhhiiiihhhhhhhhhhggggggDDDKKK..",
    "..KKKgggghhiiiihhhhhhhhhhhhggggggDDDKK..",
    ".KKKDgggghhiiiihhhhhhhhhhhhggggggDDDKKK.",
    ".KKDgggghhiiiiihhhhhhhhhhhhgggggggDDDKK.",
    "KKKDgCCghhiiiihhhhhhhhhhhhhgggggggDDDKKK",
    "KKDggggCCWWWWWWWhhhhhhhhhhhhgggggggDDDKK",
    "KKKDgggWWWWDDDDDDDWWWWWWhhhDDDDDDDDDKKKK",
    ".KKKDDgggBBBBBBBBBDDWWWWgBBBBBBBBBDDKKK.",
    "..KKKKDDBBBBBBBBBBBKKDDDBBBBBBBBBBBKKKK.",
    "...KKKKDDBBBBBBBBBKKDDDDDBBBBBBBBBKKKKK.",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "...........KKKKKKK.........KKKKKKK......"
  ] };

  const cello = { x: 25, y: 1, rows: [
    "...........KKK...........",
    "..........KJJJK..........",
    ".........KOOOOOK.........",
    "........KOTTTOOOK........",
    "........KTTTHTOOK........",
    ".......KHOTHHHOOHK.......",
    ".......KHOHHHHHOHK.......",
    ".......KHOOHHHOOHK.......",
    ".......KKHOOHOOHKKK......",
    "......KHHHHJJJHHHHHK.....",
    "......KHHHHHHHHHHHHK.....",
    ".......KKKDYHIDKKKK......",
    ".......KKKDYDIDKKKK......",
    "......KHHHHYHIHHHHHK.....",
    "......KHHHHYHIHHHHHK.....",
    ".......KKKDYDIDKKKK......",
    ".........KDYDIDK.........",
    ".........KDYDIDK.........",
    ".........KDYDIDK.........",
    ".........KDYDIDK.........",
    ".........KDYDIDK.........",
    "........KKDYDIDKK........",
    "......KKHHDYDIDHHKK......",
    ".....KHHJODYDIDJJHHK.....",
    "....KHHOOODYDIDJJJHHK....",
    "...KHHOOIIDYDIDJJJJHHK...",
    "...KHOOIIIDYDIDOJJJJHK...",
    "...KHOOIIODYDIDOJJJJHK...",
    "..KHOOOOOODYDIDOOJJJJHK..",
    "..KHOOOOOODYDIDOOJJJJHK..",
    "..KHOOOOOODYDIDOOJJJJHK..",
    "...KHOOOOODYDIDOJJJJHK...",
    "...KHOOHHODYDIDOJJJJHHK..",
    "...KHHOHHODYDIDJJJJHHHK..",
    "....KHHHHODYDIDJJJJHHHK..",
    "...KJOHHOODYDIDOJJJHHK...",
    "..KHOHHHOODYDIDOOJHHHHK..",
    ".KHJOHHTTODYDIDOOJHHJJHK.",
    ".KHJOHHTFFFYFIFFFJHHJJHK.",
    ".KJOOOTTFFFYFIFFFOJJJJJK.",
    "KHJOOTTTODDYDIDDOOJJJJJHK",
    "KHJOOTTOODDDDDDDOOJJJJJHK",
    "KHHJOOOOOODDDDDDOJJJJJHHK",
    ".KHJOOOOOODDDDDOOJJJJJHK.",
    ".KHHOOOOOODDDDDOOJJJJHHK.",
    ".KHHJOOOOODDDDDOJJJJJHHK.",
    "..KHHHOOOOODDDDJJJJHHHK..",
    "...KHHHJJOODDDJJJJHHHK...",
    "....KHHHHHJDDDJHHHHHK....",
    ".....KKHHHHHHHHHHHKK.....",
    ".......KKKHHHHHKKK.......",
    "..........KKBBK..........",
    "...........KBBK..........",
    "...........KBBK..........",
    "............KK..........."
  ] };

  const fingers = { x: 36, y: 16, rows: [
    "....KKK....",
    "...KtttK...",
    "..KFFFttK..",
    ".KFFFFFttK.",
    "KHtFFFtttHK",
    "KHHHHHtttHK",
    "KHHtttttHHK",
    ".KHHtttHHK.",
    "..KHHHHHK..",
    "...KHHHK...",
    "....KKK...."
  ] };

  const bow = { x: 9, y: 28, rows: [
    "...................................KKKKK.",
    "............................KKKKKKKHHHHHK",
    "....KKK...............KKKKKKHHHHHHHHHHHHK",
    "...KtttK.......KKKKKKKHHHHHHHHHHHHHHFFFFK",
    "..KFFFttKKKKKKKHHHHHHHHHHHHHHFFFFFFFFFFFK",
    ".KFFFFFttHHHHHHHHHHHHHHFFFFFFFFFFFFFKKKK.",
    "KHtFFFtttHHHHHHHFFFFFFFFFFFFFKKKKKKK.....",
    "KHtttttttHFFFFFFFFFFFFFKKKKKK............",
    "KHHtttttHHFFFFFFKKKKKKK..................",
    ".KHHtttHHKKKKKKK.........................",
    "..KHHHHHK................................",
    "...KHHHK.................................",
    "....KKK.................................."
  ] };

  const sleeve = { x: 2, y: 25, rows: [
    ".....KKKKK.....",
    "...KKgggggKK...",
    "..KhhhhhhhggK..",
    ".KhiiiiihhhggK.",
    "KhiiiiiiihhhgK.",
    "KhhiiiiihhhhgfK",
    "KhhhhhhhhhhhgfK",
    "KfhhhhhhhhhggfK",
    ".KfhhhhhhhggfK.",
    ".KfffgggggfffK.",
    "..KfffffffffK..",
    "...KKKfffKKK...",
    "......KKK......"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const phase = Math.PI * t / 32;
    const dx = Math.round(5 * Math.sin(2 * phase));
    const dy = -Math.round(dx / 4);
    bend(musician, (j, y) => Math.sin(phase) * Math.max(0, (29 - y) / 22));
    paint(cello);
    paint(fingers, 0, Math.round(Math.sin(phase * 3) * 3));
    stroke(9, 31, 14 + dx, 35 + dy, 7, "K");
    stroke(9, 31, 14 + dx, 35 + dy, 5, "t");
    paint(sleeve);
    paint(bow, dx, dy);
    return canvas;
  };
})();
return cellist_16bit;
},
function(){
const coinroot_16bit = (() => {
  // 金貨のヤドリギ　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", r: "#de4180"
  };

  const root = { x: 5, y: 15, rows: [
    "..............KKKKKKKK..............",
    "..........KKKKKKKKKKKKKKKK..........",
    ".........KKKKKKTTTTTJKKKKKKK........",
    ".......KKKKTTTIIIIITTTTTJKKKK.......",
    "......KKKKTIIIIIIIIIIITTTJJKKKK.....",
    ".....KKKTIIIIIIIIIIIIIIITTTJKKKK....",
    "....KKKTIIIIIIIIIIIIIIIIITTTJHKKK...",
    "....KKTIIIIIIIIIIIIIIIIIIITTTJHKK...",
    "...KKKTIIIIIIIIIIIIIIIIIIITTTJJKKK..",
    "..KKKTIIIIIIIIIIIIIIIIIIIIITTTJHKKK.",
    "..KKHTIIIIIIIIIIIIIIIIIIIIITTTJJHKK.",
    "..KKTTIIIIIIIIIKKKIIIIIIIIKKKTTJHKK.",
    ".KKKTTTIIIIIIIKKWWKIIIIIIKKWWKTJJKKK",
    ".KKHTTTIOOIIIIKKWWKIIIIIIKKWWKTJJHKK",
    ".KKHTTTTOOIIIIKKKKKIIIIIIKKKKKTJJHKK",
    ".KKHTTTTOOOIIIKKKKKIIIIITKKKKKTJJHKK",
    ".KKHJTTTTOOIIIKHHHKIIITTTKHHHKJJJHKK",
    ".KKHHTTTTOOPPPIKKKITTTTTTTKKKPPPHHKK",
    ".KKKHJTTTPPPPPPPTTTTTMMMTTTTPPPPPKKK",
    "..KKHHTTTTOPPPTTTTTTMMMMMTTTTPPPHKK.",
    "..KKHHJTTTOOTTTTTTTTMrrrMTTTJJJHHKK.",
    "..KKKHHJTTTTTTTTTTTTrrrrrTTJJJHHKKK.",
    "...KKKHHJJTJTTTTTTTTTrrrTJJJJHHKKK..",
    "....KKHHHJJTJJTTTTTTTTTTJJJJHHHKK...",
    "....KKKHHHJJJJJJTTTTJJJJJJJHHHKKK...",
    ".....KKKKHHHJJJJJJJJJJJJJHHHKKKK....",
    "......KKKKHHHHHHJJJJJHHHHHHKKKK.....",
    "........KKKKHHHHHHHHHHHHHHHKK.......",
    ".......KKKKHHHTTHHHHHTTTTTHKKK......",
    "......KKKHHHHTTTHHHHHTTTTTHHKK......",
    "....KKKKHHHHTTTHHHKHHTTTTTTHKKK.....",
    "...KKKKHHHTTTTHHHKKKHHTTTTTHHKKK....",
    "..KKKHHHHTTTTHHHKKKKKHHTTTTTHHKK....",
    ".KKKHHHHTTTTHHKKKK.KKHHHTTTTHHKKK...",
    ".KKHHHHTTTHHHKKKK..KKKHHHHTTTHHKK...",
    "KKKHHHHHHHHHKKK.....KKKHHHHHHHHKKK..",
    "KKHHHHHKKKKKKK.......KKKKKKHHHHHKK..",
    "KKKKKKKKKKKKK.........KKKKKKKKKKKK..",
    ".KKKKKKK..................KKKKKKK..."
  ] };

  const branch = { x: 0, y: -2, rows: [
    "....................................KKKKKK.......",
    ".........................KKK......KKUUUUUNKK.....",
    "...........K....KKKKKKKKKOOOKK...KULLLLLUUUNK....",
    "..........KHKK.KUUUUUUUGGGGGOOKKKULLLLLLLUUUNK.K.",
    "..........KHHHKULLLLLUYYYTTTGOOHKUULLLLLUUUUNVKHK",
    "...........KHHULLLLLLGYYTWYGTGOOHUUUUUUUUUUUNVHHK",
    ".KKK.KKKKKKKHHVULLLLLYYTWYYYGTOOHVUUUUUUUUUNVVHHK",
    "KHHHKGGGGGOKHHTVUUUUGGYWYYYGGTGOHKVVUUUUUNVVVHHHK",
    ".KHHGYYYGGGOKHHTVVVVGGWYYYYGGGTOHKKVVVVVVVVVHHHK.",
    "..KGYYYJJJGGOHHTTHVVGGTGGGGGGGTOHKKHHHVVVHHHHHHK.",
    ".KGYYJJYYYJJGOTTTTHHHGTGGGGGGGTOHHHHHHHHTTTTHHHK.",
    ".KGYJJYYYYGJJOOTTTTHHGGTGGGGGTOOHHTTTTTTTTTHHHHK.",
    "KGGYJYYYYYYGJGOTTTTTHHGTGGGGGTOHTTTTTTTTTTHHHKK..",
    "KGGJJYYYYYYGJJOHHHTTTHHGTGGGTOHHTTTTTTTTHHHKK....",
    "KGGJGYYYYYGGGJOHHHHTTHHHHTTTHHHTTTHHHHHHHKK......",
    "KHGJGGYYOOGGGJOHHHHTTTHHHHHHHHHHHHHHHHHKK........",
    "KHGJGGGGOOGGGJOHKHHTTLLLLHHHUUNNHHKKKKK..........",
    "KHOJJGGGOOGGJJOHKHHTULLLLLLLUUVVNK...............",
    ".KHOJGGGOOGOJOHKKHHUULLLLLVVVVUUNVK..............",
    ".KHHJJGGGGOJJHHK.KHVUUUUVVUUUUUNNVK..............",
    "..KHHJJOOOJJHHK..KHVVUUUUUUUUUNNVVK..............",
    "...KHHOJJJOHHK...KHHVVVUUUUUNNVVVK...............",
    "....KHHHHHHHK....KHHHVVVVVVVVVVVK................",
    ".....KKHHHKK......KHHTTTVVVVVKKK.................",
    ".......KKK........KHHHHKKKKKK....................",
    "...................KKKK.........................."
  ] };

  const leaves = { x: 19, y: 32, rows: [
    ".................................KK.",
    "...............................KKVVK",
    ".............................KKVVVVK",
    "...........................KKVVVUUVK",
    ".KKKKKKKKKKKKK...........KKVVUUUUUK.",
    "KNNNNNNNNNNNNNKK........KVVUUUUUUVK.",
    ".KNLLLLLLLLLNNNNK.......KVUUUUUUUVK.",
    ".KNNLLLLLLLLLLNNNK.....KVUUUUUUUVVK.",
    "..KNNLLNNLLLLLLLNNKK...KUUUUUUUUVK..",
    "...KNLLLLNNNLLLLLNNNK.KUUUUUUUUVVK..",
    "....KNLLLLLLNNNLLLLNNKUUUUUUUUVVK...",
    "....KNNNLLLLLLLNNLLLLNNUUUUUVVKK....",
    ".....KNNNNLLLLLLLLLLLLNNUUVVKK......",
    "......KKNNNNNLLLLLNNNNNUVVKK........",
    "........KKKKNNNNNNNNNVVVKK..........",
    "............KKKKNNNKKKKK............",
    "................KKK................."
  ] };

  const coin = { x: 37, y: 7, rows: [
    "......KKK......",
    "....KKOOOKK....",
    "...KGGGGGOOK...",
    "..KYYYWWJGOOK..",
    ".KGYYWWWGJGOOK.",
    ".KYYWWWYYGJOOK.",
    "KGGWWWOYOGJGOK.",
    "KGGWWYOYOGGJOHK",
    "KGGJGGOYOGGJOHK",
    "KHGJGGOYOGGJOHK",
    ".KGGJGOOOGJOOK.",
    ".KHGJGOOOGJOHK.",
    ".KHHGJGGGJOHHK.",
    "..KHHHJJJHHHK..",
    "...KHHHHHHHK...",
    "....KKHHHKK....",
    "......KKK......"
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 66;
    const shake = Math.round(3 * Math.sin(t * 1.3) * pulse(t, 4, 9, 16, 21));
    const catchIt = pulse(t, 15, 25, 42, 56);
    const fall = Math.min(1, Math.max(0, (t - 15) / 13));
    const bounce = Math.round(4 * pulse(t, 28, 31, 32, 36));
    paint(root);
    bend(branch, (j, y) => shake * (21 - y) / 20);
    const y = Math.round(21 * fall ** 2) - bounce;
    if (t < 50 || t >= 58) paint(coin, shake - Math.round(2 * catchIt), t < 50 ? y : 0);
    paint(leaves, 0, Math.round(2 - 2 * catchIt + 2 * pulse(t, 26, 29, 30, 33)));
    if (t >= 46 && t < 55) shine(41, 34, 4 - Math.abs(t - 50), "Y");
    return canvas;
  };
})();
return coinroot_16bit;
},
function(){
const dragonfly_16bit = (() => {
  // 水辺のギンヤンマ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#85bee0d9", W: "#fffefd", P: "#ff8980",
    Y: "#fff28a", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf",
    z: "#9cffe7", d: "#64ceff", n: "#a8eeffe0"
  };

  const abdomen = { x: -1, y: 20, rows: [
    "......KKKKKKKKKKKKK..................",
    "....KKQQQQQQQQQQQQQKKKKKKKKKKKKK.....",
    "..KKQQQddddQddddQdZQQQQQQQQQQQQQK....",
    ".KQQddQddddQnnndQnnndQddddQddZZQQKK..",
    "KQddddQddddQddddQddddQddddQdddZZZQQK.",
    "KQQZdQddddQddddQddddQddddQdddddZZZQQK",
    "KQQQQQZZZZQZZZZQZZZZQZZZZQZZZZZZQQQK.",
    ".KKKQQQQQQQQQQQQQZZZQZZZZQZZZZQQQKK..",
    "....KKKKKKKKKKKKKKQQQQQQQQQQQQQKK....",
    "..................KKKKKKKKKKKKK......"
  ] };

  const farWing = { x: 33, y: 0, rows: [
    "............KK....",
    "...........KQQKKK.",
    "..........KQAAQQQK",
    "........KKQAAnAAQK",
    ".......KQQAAWWAAQK",
    "......KQQAnWWWAAQK",
    ".....KQQAnWWWnAQQK",
    ".....KQAAWWWnnAQQK",
    "....KQQAnWWnnnAQK.",
    "....KQAAnnnnnAQQK.",
    "....KQAnnnnnAAQK..",
    "....KQAnnnnAAQK...",
    "...KQAAnnnAAAQK...",
    "...KQAnnnnAAQK....",
    "...KQAnnnAAQK.....",
    "..KQAnnnAAAQK.....",
    "..KQAnnAAAQK......",
    "..KQnnAAAQK.......",
    ".KQAnAAAQK........",
    ".KQAAAAKK.........",
    ".KQAAQK...........",
    ".KAAQK............",
    "KQAKK.............",
    "KQK...............",
    ".K................"
  ] };

  const farRear = { x: 20, y: -3, rows: [
    "...KKKKKK........",
    "..KQQQQQQK.......",
    "..KQAAAAAQK......",
    ".KQQAAAnAAQK.....",
    ".KQAAAnnnAQK.....",
    "KQQAAWWnnnAQK....",
    "KQAAnWWnnnAQQK...",
    "KQAAnWWWnnnAQK...",
    ".KQAAnWWnnnAQQK..",
    ".KQAAnWWWnnAAQK..",
    ".KQAAAnWWnnAAQK..",
    ".KQQAAnWWnnAAQK..",
    "..KQAAAnnnnZAQQK.",
    "..KQQAAnnnZnAAQK.",
    "...KQAAAZZnnAAQK.",
    "...KQQAZAnnnAAQK.",
    "....KQQAAnnnAAQQK",
    ".....KQAAAnnAAAQK",
    ".....KQQAAnnAAAQK",
    "......KQQAAnAAAQK",
    ".......KQAAAAAQK.",
    "........KQAAAAQK.",
    "........KQQAAAQK.",
    ".........KQAAQK..",
    "..........KQAQK..",
    "..........KQQK...",
    "...........KQK...",
    "............K...."
  ] };

  const thorax = { x: 24, y: 10, rows: [
    "................KKKKKK............",
    "...............KXXXXXZK...........",
    "..............KXzzzXXXZK..KKK.....",
    ".............KXzzzzzXXXZKKZZZK....",
    "............KXzzzzzzzXXXZXXXXZK...",
    "............KXzzzzzzzXXXZZzzXXZK..",
    "........KKKKXXzzzzzzKKKKXZzzzWZZK.",
    ".....KKKNNNNXXXzzzzKKKWWKZQzWWWZK.",
    "....KNUUUUUUXXXXzzzKKKWWKZQzWWWZQK",
    "...KUVLLLLYLQXXXXXXKKKKKKZQzWWWZQK",
    "..KULVLLLYYYQXXXXXXKKKKKKZQXXWXZQK",
    ".KUUVVVLYYYYQZXXXXXKKKKKKZQXXXXZQK",
    ".KUUVVVLLYYYVQZXXXXKZZZZKQXXXXZZQK",
    "KVUUVVVLLLYLVQQZXXXXKKKKQQXXXXZQK.",
    "KVUUVVVUUUUUVNQQZZZZZZZQQXXXXZQQK.",
    "KVUUVVVUUUUUUVUQQZZPPPQQQQZKKQQK..",
    ".KVUUVUUUUUUUVNNQQPPPPPUUKKQQQK...",
    ".KVVUVUUUUUUUVVNNNQPPPUNNNQQQVK...",
    "..KVVNUUUUUUUNVVNNNNNNNNNNNVVK....",
    "...KVVVVNNNNNVVVVVVNNNNNVVVVK.....",
    "....KVVVVVVVVVVVKVVVVVVVVVKK......",
    ".....KKKVVVVVKKKKKKVVVVVKK........",
    "......KKKKKKK..KKKKKKKKK..........",
    ".....KKKKK.....KKKK...............",
    ".....KKKK......KKKKKK.............",
    ".....KKKKKKK...KKKKKKK............",
    "......KKKKKKK...KKKKK.............",
    ".........KKK......................"
  ] };

  const wing = { x: 5, y: 3, rows: [
    "...KKKKKKKK....................",
    "..KQQQQQQQQKK..................",
    "..KQZZZZZZZQQKK................",
    ".KQZZnnnnnnZZQQK...............",
    ".KQZnnnnnnnnnZQQKK.............",
    "KQZnnWWWWWWWWnZZQQKK...........",
    ".KQZnWWWWWWWWWnnZQQQK..........",
    ".KQZnnnnnnnnnnWnnnZQQK.........",
    "..KQZnnnnnnnnnZWWnnZQQK........",
    "..KQZnnnnnnnnnZnnWnnZQK........",
    "...KQZnnnnnXXZnnnnnnnZQK.......",
    "....KQQZnnnnnZXnnnnnnZQQK......",
    ".....KKQQZnnZnnXXnnnnnZQK......",
    ".......KKQZZnnnnnXXnnnnZQK.....",
    ".........KQQZZnnnnnXXnnnZQK....",
    "..........KKQQZZnnnnnXXnZZQK...",
    "............KQQQZZZnnnnnnZZK...",
    ".............KKQQQZZZZZnnnZQK..",
    "...............KKQQQQQZZZZZZQK.",
    ".................KKKQQQQQQZZZK.",
    "....................KKKKKKQQQQK",
    "..........................KKKK."
  ] };

  const lowerWing = { x: 7, y: 24, rows: [
    ".........................KK.",
    ".....................KKKKQQK",
    ".................KKKKQQddQK.",
    ".............KKKKQQQdnndQK..",
    "...........KKQQQdddnnndQK...",
    ".........KKQQdddnnnnndQK....",
    ".......KKQQddnnnnnnndQK.....",
    ".....KKQQddnnnnnnnddQK......",
    "...KKQQdnnWWnnnnnddQK.......",
    "..KQQdnnnWWWnnnnddQK........",
    ".KQQdnnWWWWnnnndQQK.........",
    ".KQQdnWWWZnnnndQQK..........",
    ".KQdnWWWnZnnddQQK...........",
    "KQQnnWWnnZnddQQK............",
    "KQddnnnnnZddQQK.............",
    "KQQddnnddddQQK..............",
    ".KQQdddddQQQK...............",
    "..KQQddQQQKK................",
    "...KKQQKKK..................",
    ".....KK....................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 16, 1, 1);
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
    const t = frame % 36;
    const phase = Math.PI * t / 18;
    const beat = Math.sin(phase * 6);
    const y = Math.round(Math.sin(phase) * 2);
    tilt(farRear, 33, 23, -.23 * beat, 0, y);
    tilt(farWing, 34, 23, .24 * beat, 0, y);
    tilt(abdomen, 31, 25, -.33 * pulse(t, 4, 13, 21, 34), 0, y);
    paint(thorax, 0, y);
    tilt(lowerWing, 33, 25, -.29 * beat, 0, y);
    tilt(wing, 34, 23, -.31 * beat, 0, y);
    return canvas;
  };
})();
return dragonfly_16bit;
},
function(){
const sling_16bit = (() => {
  // 羊飼いの石投げひも　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", E: "#bf1c39", P: "#ff8980",
    H: "#733828", J: "#aa5128", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e"
  };

  const loop = { x: 4, y: 19, rows: [
    ".......KKKKK........",
    ".....KKGGGGGKK......",
    "....KGGGGGGGGGK.....",
    "...KGGYYGGGGGGGK....",
    "..KGGYYYHHHGGGGGK...",
    ".KHGYYYHHHHHHGGGHK..",
    ".KGYYYHHKKKHHGGGGK..",
    "KHGYYHHK...KHHGGGHK.",
    "KHGGGHK.....KGGGGHK.",
    "KHGGGHK....KYYYGGHK.",
    "KHGGGGK...KYYYYYGGK.",
    "KHHGGGHK.KHGYYYGGGHK",
    ".KHGGGGGKKHGGGGGGGHK",
    ".KHHGGGGGGHHGGGGGHHK",
    "..KHHGGGGGGHHGGGHHK.",
    "...KHHHGGGGGHHHHHK..",
    "....KHHHHHHHHHHHK...",
    ".....KKHHHHHKKKK....",
    ".......KKKKK........"
  ] };

  const pouch = { x: 21, y: 12, rows: [
    "...KKK................KKK...",
    "..KGGGK..............KGGGK..",
    ".KYYYGGK............KYYYGGK.",
    "KHYYYGGHK..........KHYYYGGHK",
    "KHYYYGGHK..........KHYYYGGHK",
    "KHHGGGHHKK.......KKHHHGGGHHK",
    ".KHHHHHHHHKK...KKHHHHHHHHHK.",
    "..KHHHTTJHHHKKKHHHHJJTHHHK..",
    "...KHJJTTTJHHHHHHJJTTTJHK...",
    "...KHJJITTTTJHHJJTTTIIJHK...",
    "....KHJJIITTTTJTTTIITJJHK...",
    "....KHJJJTIITTTTIITTJJJK....",
    "....KHHJJJTTIITTTTTTJJHK....",
    ".....KHHJJJTTTTTTTTJJJHK....",
    "......KHHJJJJJJJJJJJJHK.....",
    ".......KHHJJJJJJJJJHKK......",
    "........KHHHHJJJJHHK........",
    ".........KKKKHHHHKK.........",
    ".............KKKK..........."
  ] };

  const pebble = { x: 24, y: 4, rows: [
    "..........KK.........",
    "......KKKKDDKK.......",
    "....KKDDDDSSDDK......",
    "...KDDDBSAAASBDKK....",
    "...KDBAAACCASSBBDK...",
    "..KDDSAACCCAASSBBDK..",
    "..KDBAACCCAAASSSBDK..",
    "..KDSACCCAAASSSSBBDK.",
    ".KDBAACCAAASSSSBBBDK.",
    ".KDSAAAAASSSSSSBBBDK.",
    "KDBSSSSSSSSSSSBBBBDK.",
    "KDSSSSSSBBSSSSBBBBBDK",
    ".KDSSSSSBBSSSBBBBBBDK",
    "..KDBSSSSSSSSBBBBBDK.",
    "...KDBBSSSBBBBBBBDK..",
    "...KDDBBBBBBBBBBDDK..",
    "....KDDBBBBBBBBDDK...",
    ".....KDDDDDDDDDDK....",
    "......KKKKKKKKKK....."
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
    const lift = pulse(t, 2, 15, 18, 26);
    const hang = pulse(t, 20, 31, 40, 54);
    const x = Math.round(4 * lift - 18 * hang);
    const y = Math.round(-5 * lift + hang * 21);
    const hold = Math.round(22 * hang);
    const startY = 35 - hold;
    for (const [u, sign] of [[25,-1],[44,1]]) {
      const mx = Math.round((11 + u + x) / 2 + sign * (4 + 3 * hang));
      const my = Math.round((startY + y + 16) / 2 + sign * 8 * (1 - hang));
      for (const [w, color] of [[5, "K"], [3, "E"], [1, "P"]]) {
        stroke(11, startY, mx, my, w, color);
        stroke(mx, my, x + u, y + 16, w, color);
      }
    }
    paint(loop, -6, 4 - hold);
    if (t < 18 || t >= 53) paint(pebble, x, y);
    else if (t < 22) paint(pebble, 4 + (t - 18) * 3, -5 - (t - 18));
    else if (t > 47) paint(pebble, x, y - (53 - t) * 3);
    paint(pouch, x, y);
    return canvas;
  };
})();
return sling_16bit;
},
function(){
const millefeuille_16bit = (() => {
  // 木いちごのミルフィーユ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", N: "#237942", L: "#adec55"
  };

  const pastry = { x: -1, y: 22, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK",
    "KKHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIHKK",
    "KKHTTTFFFFFFFFFFFFTGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTJHKK",
    "KKHTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOIIIIIIIIIIIIITTJHKK",
    "KKHJTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTJJHKK",
    "KKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKK",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    ".KKKKKGFFFFFFFFFYYYFFFFFFFFFYYYFFFFFFFFFYFFFFFFFKKKK.",
    "..KKKGFFFFFFFFFFFYFFFFFFFFFFFYFFFFFFFFFFFFFFFFFFFKK..",
    "..KKOYFFFFFFFFFFFYFFFFFFFFFFFYFFFFFFFFFFFFFFFFFFFKK..",
    "..KKOGFFFFFFFFFFFYFFFFFFFFFFFYFFFFFFFFFFFFFFFFFFFKK..",
    "..KKKOGFFFFFFFFFYYYFFFFFFFFFYYGGGFFFFFFFYFFFFFFFKKK..",
    "...KKKOGFFFFFFGGGYYYFFFFFFFYYGGGGGFFFFFYYYFFFFFKKK...",
    "..KKKKKOGGFFFGGGGGGGGGFFFGGGGGGGGGFFFGGGGGGFFFKKKKK..",
    ".KKKJJJJOOOOOOGGGOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJKKK.",
    "KKKJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJKKK",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHKK",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHKK",
    "KKHOOOOFFFFFFFFOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHKK",
    "KKHJTTTTTTTTTTTTTTTTTTTTTTTTFFFFFFFFFTTTTTTTTTTTTJHKK",
    "KKKHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHKKK",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const filling = { x: 2, y: 15, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KGGFFFGGGGGGGGGFFFGGGGGGGGGGFFFGGGGGGFFFK...",
    "..KGFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFK..",
    ".KGFFFFFFFFRRRRRFFFFFFFFYYYYFFFFFRRRRRFFFFFFFK.",
    "KOFFFFFFFFRPPPRRRFFFFFFFFYYFFFFFRPPPRRRFFFFFFFK",
    "KOFFFFFFFMPPPPPRRMFFFFFFFYYFFFFMPPPPPRRMFFFFFFK",
    "KOFFFFFFFMRPPPRRRMFFFFFFFYYFFFFMRPPPRRRMFFFFFFK",
    ".KOFFFFFFMMRRRRRMMFFFFFFYYYYFFFMMRRRRRMMFFFFFK.",
    "..KOFFFFFFMMMMMMMFFFFFFGGGGGGFFFMMMMMMMFFFFFK..",
    "...KOOFFFOOOMMMOOOFFFOOOOOOOOOOFFFMMMOOOFFFK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const top = { x: -1, y: -5, rows: [
    "...................KKK........KKK....................",
    ".........KKKKKK...KRRRK......KRRRK...................",
    "....KKKKKNNNNNNKKKPPPRRK...KKPPPRRKKKK...............",
    "...KNNNNNNNLLLNNNPPPPPRRKKKPMPPPRRMRRRK..............",
    "....KNNLLLLLLLLLMRPPPRRRRRPPMPPPWRMPPRRK.............",
    ".....KNNLLLLLLLPMRRRRRPPPRRPMMRWWWMPPPRRK............",
    "......KNNLLLLLRRMMRRRPPPPPRRPMMMWMPPPRRRMK...........",
    "......KNNNNLLRPPPWMRMRPPPRRRMPMMMRRRRRRRMK...........",
    ".......KNNNNNPPPWWWMMRRRRRRRMRRRMMRRRRRMMK...........",
    "........KNNNMRPPPWRMPPPRRRRMMPPRRPPPRRMMK............",
    ".........KKKMRRRRRRPPPPPRRMMPPPPRRPPPRRKKKKKKK.......",
    "........KKTTMMRRRRMRPPPRRRMRPPPRRRMPRRRMFTTTTTK......",
    ".......KTTTIIMMRRRMRRRRRRRMRRRRRRRMRRRRMFFIIITTK.....",
    ".....KKTTIIIFFMMMMMMRRRRRMMMRRRRRMMRRRMMFFFIIITTK....",
    "...KKTTIIIIIIFFMMMMMMRRRMMFMMRRRMMRRRMMFFFIIIIIITK...",
    "..KTTIIIIIIIIIFFFFFMMMMMMFFFMMMMMMMMMMFFFIIIIIIIITK..",
    ".KTTTTTTTTTTTTTTTFFFFMMMFFFFFMMMFFMMMFTTTTTTTTTTTTTK.",
    ".KJIIIIIIIIIIIIIIIIIIIIFFFFFFFFFIIIIIIIIIIIIIIIIIIJK.",
    "KHOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOJHK",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHK",
    "KHJOOOOOFFFFFFFFFFOOOOOOOOOOOOTTTTTTTTTTTTTOOOOOOJJHK",
    ".KHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHK.",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 19, 1, 1);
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
    const t = frame % 60;
    const lift = pulse(t, 3, 13, 17, 27);
    const squish = pulse(t, 24, 28, 32, 46);
    paint(pastry);
    stretch(filling, 25, 24, 1 + .16 * squish, 1 - .22 * squish);
    paint(top, -Math.round(2 * lift), -Math.round(7 * lift) + Math.round(2 * squish));
    for (const [x, start, dir] of [[4, 26,-1],[46, 28,1],[43, 33,1]]) {
      const v = t - start;
      if (v < 0 || v > 11) continue;
      const px = x + dir * Math.round(v * .73);
      const py = 15 + Math.round(.28 * v * v);
      disk(px, py, 2, "H");
      disk(px, py - 1, 1, "T");
    }
    return canvas;
  };
})();
return millefeuille_16bit;
},
function(){
const dovecote_16bit = (() => {
  // 庭の鳩小屋　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55"
  };

  const house = { x: -3, y: -4, rows: [
    ".....................KKKKK.......................",
    "....................KKKKKKK......................",
    "...................KKKGGGKKK.....................",
    "..................KKKYYYGGKKK....................",
    "..................KKHYYYGGHKK....................",
    "..................KKHYYYGGHKK....................",
    ".................KKKHHGGGHHKKK...................",
    "................KKKVVHHHHHVVKKK..................",
    "...............KKKVVNUHHHVNNVKKK.................",
    "..............KKKVVNUVVVVVVNNVKKK................",
    "............KKKKVNUULVVUUVVNNNVKKKK..............",
    "...........KKKKVNUULVVVUUVVVNNNVKKKK.............",
    "..........KKKVVNUULVVVUUUUVVVNNNVVKKK............",
    ".........KKKVVNUULLVVUUUUUUVVNNNNNVKKKK..........",
    ".......KKKKVVNUULLVVVUUUUUUVVVNNNNNVKKKK.........",
    "......KKKKVVNUULLVVVUUUUUUUUVVVNNNNNVVKKKK.......",
    ".....KKKVVNNUULLLVVUUUUUUUUUUVVNNNNNNNVKKKKK.....",
    "...KKKKVVNUUULLLVVVUUUUUUUUUUVVVNNNNNNNVVKKKK....",
    "..KKKKVVNUUULLLVVVUUUUUUUUUUUUVVVNNNNNNNNVVKKKK..",
    ".KKKVVNNUUULLLLVVUUUUUUUUUUUUUUVVNNNNNNNNNVVKKKK.",
    "KKKVVNNUUUUUUUVVVUUUUUUUUUUUUUUVVVNNNNNNNNNNVVKKK",
    "KKVVNNNNNUUUUVVLLLLLLLLLLLLLLUUUVVVNNNNNNNNNNVVKK",
    "KKVVVVNNNNNNNVVLLLLLLLLLLLLLLUUUUVVNNNNNNNNVVVVKK",
    "KKVVVVVVVNNNVVVNNNNNNNNNNNNNNNNNNVVVNNNVVVVVVVVKK",
    "KKVVVVVVVVVVVVNNNNNNNNNNNNNNNNNNNNVVVVVVVVVVVVVKK",
    "KKKKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKKK",
    ".KKKKKHOHHHVVVVVVVVVVVVVVVVVVVVVVVVVVVHHOOHKKKKK.",
    "....KKHHHHHHJJIFFTHKKKKKKKKKKKHTFJJOHHHHHOHKK....",
    "....KKHHHHHHJJIFTHHKKKKKKKKKKKHHTJJOHHHHHOHKK....",
    "....KKHHHHHHJJIFTHHKKKKKKKKKKKHHTJJOHHHHHOHKK....",
    "....KKHHHHHHJJIFTHKKKKKKKKKKKKKHTJJOHHHHHOHKK....",
    "....KKHHHHHHJJIFTHKKKKKKKKKKKKKHTJJOHHHHHOHKK....",
    "....KKHOHHHOJJIFTHKKKKKKKKKKKKKHTJJOOHHHOOHKK....",
    "....KKHHHHHOJJIFFTHKKKKKKKKKKKHTFJJOOHHHOHHKK....",
    "....KKKHOHOOJJIFFTHKKKKKKKKKKKHTFJJOOOHOOHKKK....",
    ".....KKHOOOOJJIFFFTKKKKKKKKKKKTFFJJOOOOOOHKK.....",
    "....KKKHOOOOJJIFFFTTKKKKKKKKKTTFFJJOOOOOOHKKK....",
    "...KKKKHOOOOJJIFFFFTTKKKKKKKTTFFFJJOOOOOOHKKKK...",
    "..KKKHJJJJJJJJJJJJJJHJJJJJJJJJJJJJJJJJJJHJJHKKK..",
    "..KKHIIIIIIIIIIIIIIHIIIIIIIIIIIIIIIIIIIIIHIIHKK..",
    "..KKHJOOOOOOOOOOOOOHHJJJJJJJJJJJJJJJJJJJHHJJHKK..",
    "..KKHHJJJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHHJJHHKK..",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    "...KKKKKKKKKKKKKKKHOOTTOOOOJHKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKHOOTTOOJOJHKKKKKKKKKKKKKKKK....",
    "................KKHOOTTOOJOJHKK..................",
    "................KKHOOTTOOJOJHKK..................",
    "................KKHOOTTOOJOJHKK..................",
    "................KKHOOTTOOJOJHKK..................",
    "................KKHOOTTOOJOJHKK..................",
    "................KKHOOTTOOJOJHKK..................",
    "................KKHOOTTOOJOJHKK..................",
    "................KKHOOTTOOJOJHKK..................",
    "................KKHOOTTOOJOJHKK..................",
    "................KKHOOTTOOOOJHKK..................",
    "................KKHJOTTOOOJJHKK..................",
    "................KKHHJJJJJJJHHKK..................",
    "................KKKHHHHHHHHHKKK..................",
    ".................KKKKKKKKKKKKK...................",
    "..................KKKKKKKKKKK...................."
  ] };

  const bird = { x: 13, y: 14, rows: [
    "..................KKKKK.........",
    "................KKAAAAAK........",
    "...............KCWWWCCCAK.......",
    "..............KCWWWWWCCCAK......",
    "..............KWWWWWWWKKAAK.....",
    ".............KCCWWWWWKWWKAK.....",
    ".............KCCCWWWWKWWKASK....",
    "..........KKKSCCCWWWWKBBKTTKK...",
    ".........KACCCSCWWWWWWKKATTTTKK.",
    "........KACCCCCWWWWWWWWWATTTTTTK",
    ".......KACCWWWWWWWWWWWWWSTTTKKK.",
    ".KKKKK.KAACWWWWWWWWWWWWWSKKK....",
    "KSSSSSKAAAACCCCCWWWWWWWSK.......",
    ".KSSSSSBAAAAAAAAAWWWWWSBK.......",
    "..KSSSSBAAAAAAAAAAWWWSSBK.......",
    "..KSSSSSBAAAAAAAAAAASSBK........",
    "...KSSSSBBAAAAAAAAASSBBK........",
    "....KKKKKBBBBSSSSSBBBBK.........",
    ".........KKBBBBBBBBBKK..........",
    "...........KKBBBBBOOOK..........",
    ".............KOOKKKOOK..........",
    ".............KOOK.KOOK..........",
    "..............KK...KK..........."
  ] };

  const wing = { x: 11, y: 20, rows: [
    ".KKKKKKKKKK.........",
    "KBBBBBBBBBBK........",
    ".KBCCCCCCCBBK.......",
    "..KKCCWWWCCBBK......",
    "....KBWWWWWWCBKK....",
    ".KKKKBBBWWWWWWBBK...",
    "KBBBBBBBCAAWWWCBBK..",
    ".KBBCCCCCCCAACCCCBK.",
    "..KBBCCCCCCCCCCCCCBK",
    "...KKBBCCCCCCCCCCBK.",
    ".....KBBBBCCCCCBBK..",
    "......KKKKBBBBBKK...",
    "..........KKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 12, 1, 1);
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
    const flight = pulse(t, 9, 21, 46, 56);
    paint(house);
    if (flight > 0) {
      const dx = -Math.round(11 * (1 - flight));
      const flap = Math.sin(t * Math.PI / 6) * pulse(t, 20, 25, 39, 46);
      const size = .43 + .57 * flight;
      stretch(bird, 29, 27, size, size, dx);
      if (flight === 1) tilt(wing, 27, 28, .41 + flap * .63);
      else stretch(wing, 27, 28, size, size, dx);
    }
    return canvas;
  };
})();
return dovecote_16bit;
},
function(){
const lilyvalley_16bit = (() => {
  // 初夏のすずらん　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", C: "#daeaff", W: "#fffefd",
    G: "#ffbf2f", Y: "#fff28a", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55"
  };

  const foliage = { x: -1, y: 0, rows: [
    "................................KKKKKK...............",
    "..............................KKVVVVVVKKKK...........",
    "...........................KKKVVVLLLLVVVVVKKK........",
    ".........................KKVVVVLLVVVNNLLLVVVVK.......",
    ".......................KKVVVLLLVVVKKNNNNVLLLVVK......",
    "......................KVVVLLVVVVKK..KNNNNVVVLVVK.....",
    ".....................KVVNNNNVKKK.....KKNNNNVVLVVK....",
    ".....................KVLNNNNNNNNKKK....KNNNNVVLVVK...",
    "....................KVVLVKKNNNNNNNNK....KKNNKVVLVVK..",
    "...................KVVLVVK.KKKKNNNNK......KK.KVVLVVK.",
    "..................KVVLVVK......KKKK...........KVVLVVK",
    "..................KVLVVK.......................KVVLVK",
    ".................KVVLVK.........................KVVVK",
    "................KVVLVVK..........................KKK.",
    ".K..............KVLVVKKKKKKK.........................",
    "KVKK............KVNNNNNNNNNNK........................",
    "KVVVKK..........KVNNNNNNNNNNK........................",
    "KVNVVVKK........KVLVKKKKKKKK.........................",
    "KVNUNVVVKK......KVLVK................................",
    "KVNUUNNVVVKK....KVLVK................................",
    ".KNUUUNNNVVVK...KVLVK................................",
    ".KNNLUUUNNNVVK..KVNNKK.........................KK....",
    ".KVNLLUUUNNNVVK.KVNNNNK......................KKVVK...",
    ".KVNULUUUUNNNVK.KVLNNNNK..................KKKVVVVK...",
    ".KVNULLUUUUNNVVKKVLVKNNNKK.............KKKVVVVUUVK...",
    ".KVNNULLUUUUNNVVKVLVKKNNNNK..........KKVVVVVUUUUK....",
    ".KVNNULLUUUUNNNVVVLVK.KNNNNK.......KKVVVVVUUUUUVK....",
    ".KVNNUULLUUUUNNNVVLVK..KKNNK......KVVVVUUUULLUUVK....",
    ".KVNNUULLLUUUUNNVVLVK....KK......KVVVUUUULLLUUVVK....",
    ".KVNNNULLLLUUUNNNVVLK...........KVVUUULLLLLUNUVK.....",
    "..KNNNUULLLUUUUNNVVLVK.........KVVUULLLLLLUNNUVK.....",
    "..KVNNUULLLLUUUUNVVLVK........KVVUULLLLLLUNNNVVK.....",
    "..KVNNNUULLLLUUUNNVLVK........KVUUULLLLUUNNNNVVK.....",
    "..KVNNNUULLLLUUUUNVLVVK......KVVUULLLLUUNNNNVVK......",
    "..KVNNNNUULLLLUUUNVLVVK.....KVVUULLLLUUNNNNNVVK......",
    "..KVNNNNUULLLLLUUUVVLVK....KVVUUULLLUUNNNNNNVVK......",
    "...KVNNNNUULLLLUUUVVLVK...KVVUUULLLUUNNNNNNVVK.......",
    "...KVNNNNUUULLLLUUVVLVVK.KVVUUULLLUUNNNNNNVVVK.......",
    "....KVNNNNUUULLLUUNVLVVK.KVVUUULLUUNNNNNNNVVK........",
    "....KVNNNNUUUULLLUUVLVVKKVVUUULLLUNNNNNNNVVK.........",
    ".....KVNNNNUUULLLUUVLVVKKVVUULLLUNNNNNNNVVK..........",
    ".....KVVNNNUUUULLLUVLVVVVVUUULLUNNNNNNNVVVK..........",
    "......KVNNNNUUUULLUVVLVVVVUULLUUNNNNNNUVVK...........",
    "......KVVNNNNUUUULLVVLVVVUULLUUNNNNNNNVVK............",
    ".......KVNNNNNUUUULUVLVVVUULUUNNNNNNNVVK.............",
    ".......KVVNNNNNNUUUUVLVVVULLUNNNNNNNUVVK.............",
    "........KVVNNNNNNUUUVLVVULLUNNNNNNNUVVK..............",
    ".........KVVVNNNNNUUVLVVULUNNNNNNUVVVK...............",
    "..........KKVVVNNNNNVVLVLUUNNNNUVVVKK................",
    "............KKVVVNNNVVLVUUNNNVVVVKK..................",
    "..............KKVVVNNVLVUNNVVVVKK....................",
    "................KKVVVVLVNVVVVKK......................",
    "..................KKVVVVVVVKK........................",
    "....................KVVVVKK..........................",
    ".....................KKKK............................"
  ] };

  const bell = { x: -6, y: -2, rows: [
    ".....KKK.....",
    "....KUUUK....",
    "...KUUUUUK...",
    "...KWUUUCKK..",
    "..KWWWWWCCBK.",
    ".KWWWWWWWCBK.",
    ".KWWWWWWWCBK.",
    ".KWWWWWWWCCBK",
    ".KCWWWWWCCCBK",
    "KBCCWWYCCCCBK",
    "KBBCCYYYCCBK.",
    "KBBKBBYKBBBK.",
    ".KK.KBK.KBK..",
    ".....K...K..."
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
    const t = frame % 72;
    paint(foliage);
    const flowers = [[24, 26],[24, 15],[32, 8],[41, 7],[49, 12]];
    flowers.forEach(([x, y], i) => {
      const age = t - 8 * i;
      const swing = Math.sin(age * .38) * pulse(age, 0, 5, 15, 29);
      tilt(bell, 0, 0, swing * .38 - .14, x, y);
      if (age > 9 && age < 23) {
        const px = x + 3 + Math.round(2 * Math.sin(age * .44));
        const py = y + age;
        disk(px, py, 1, "G");
        dot(px, py - 1, "Y");
      }
    });
    return canvas;
  };
})();
return lilyvalley_16bit;
},
function(){
const levelmeter_16bit = (() => {
  // 電波の強さ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", Q: "#0b5263",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff"
  };

  const aerial = { x: -1, y: 15, rows: [
    ".....KKKKK.....",
    "...KKbbbbbK....",
    "..KcdddcccbK...",
    ".KcdddddcccbK..",
    ".KddWWCCdccbbK.",
    "KccdWCCCccccbK.",
    "KcccdCCcccccbQK",
    "KcccCCCcccccbQK",
    "KQccCCcccccbbQK",
    ".KcccccccccbQK.",
    ".KQcccccccbQQK.",
    "..KQQbbbbbQQK..",
    "...KQQQQQQQK...",
    "....KDQQQBDK...",
    "....KDAAABDK...",
    "....KDAAABDK...",
    "....KDAAABDK...",
    "....KDAAABDK...",
    "....KDAAABDK...",
    "....KDAAABDK...",
    "....KDAAABDK...",
    "....KDAAABDK...",
    "....KDAAABDK...",
    "....KDAAABDK...",
    "....KDAAABDK...",
    "....KDAAABDK...",
    "....KDAAABDK...",
    "....KDAAABDK...",
    "....KDBABBDK...",
    ".....KDBBDK....",
    "......KDDK.....",
    ".......KK......"
  ] };

  const bar0 = { x: 12, y: 31, rows: [
    "....KKK....",
    "...KSSSK...",
    "..KSWWWSK..",
    ".KSAAAASSK.",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBSAAAASSBK",
    ".KBSAASSBK.",
    "..KBSSSBK..",
    "...KBBBK...",
    "....KKK...."
  ] };

  const signal0 = { x: 12, y: 31, rows: [
    "....KKK....",
    "...KNNNK...",
    "..KNLLLNK..",
    ".KNWWWWNNK.",
    "KVUWWWWUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVNLLUUNNVK",
    ".KVNUUNNVK.",
    "..KVNNNVK..",
    "...KVVVK...",
    "....KKK...."
  ] };

  const bar1 = { x: 23, y: 21, rows: [
    "....KKK....",
    "...KSSSK...",
    "..KSWWWSK..",
    ".KSAAAASSK.",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBSAAAASSBK",
    ".KBSAASSBK.",
    "..KBSSSBK..",
    "...KBBBK...",
    "....KKK...."
  ] };

  const signal1 = { x: 23, y: 21, rows: [
    "....KKK....",
    "...KNNNK...",
    "..KNLLLNK..",
    ".KNWWWWNNK.",
    "KVUWWWWUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVNLLUUNNVK",
    ".KVNUUNNVK.",
    "..KVNNNVK..",
    "...KVVVK...",
    "....KKK...."
  ] };

  const bar2 = { x: 34, y: 11, rows: [
    "....KKK....",
    "...KSSSK...",
    "..KSWWWSK..",
    ".KSAAAASSK.",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBSAAAASSBK",
    ".KBSAASSBK.",
    "..KBSSSBK..",
    "...KBBBK...",
    "....KKK...."
  ] };

  const signal2 = { x: 34, y: 11, rows: [
    "....KKK....",
    "...KNNNK...",
    "..KNLLLNK..",
    ".KNWWWWNNK.",
    "KVUWWWWUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVNLLUUNNVK",
    ".KVNUUNNVK.",
    "..KVNNNVK..",
    "...KVVVK...",
    "....KKK...."
  ] };

  const bar3 = { x: 45, y: 1, rows: [
    "....KKK....",
    "...KSSSK...",
    "..KSWWWSK..",
    ".KSAAAASSK.",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBAAAAAASBK",
    "KBSAAAASSBK",
    ".KBSAASSBK.",
    "..KBSSSBK..",
    "...KBBBK...",
    "....KKK...."
  ] };

  const signal3 = { x: 45, y: 1, rows: [
    "....KKK....",
    "...KNNNK...",
    "..KNLLLNK..",
    ".KNWWWWNNK.",
    "KVUWWWWUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVULLUUUNVK",
    "KVNLLUUNNVK",
    ".KVNUUNNVK.",
    "..KVNNNVK..",
    "...KVVVK...",
    "....KKK...."
  ] };

  const arc = { x: -5, y: 10, rows: [
    ".........QQQQQ........",
    "......QQQcccccQQQ.....",
    "....QQQccccccccccQQ...",
    "...QQcccccQQQccccccQ..",
    "..QQQcccQ.....QQcccQQ.",
    ".QQQQQQ.........QQQQQQ",
    ".QQQQQ...........QQQQQ",
    "QQQQQ.............QQQQ"
  ] };

  const echo = { x: -4, y: 3, rows: [
    ".......QQQQQQQ..............",
    "....QQddddddddddd...........",
    ".QQQdddddddddddddddQ........",
    "QQdddddQQQQQQQQQddddd.......",
    "dddddQQ.......QQQQddddd.....",
    "dddQ.............QQQdddQ....",
    "QQ.................QQQQQQ...",
    "Q...................QQQQQQ..",
    ".....................QQQQQ..",
    "......................QQQQQ.",
    ".......................QQQQQ",
    "........................QQQQ"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 14, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const k = (t + 33) % 64;
    paint(aerial);
    const bars = [bar0, bar1, bar2, bar3];
    const lit = [signal0, signal1, signal2, signal3];
    for (let i = 0; i < 4; i++) {
      const age = k - i * 11;
      paint(bars[i]);
      if (age > 3 && k < 57) stretch(lit[i], 0, 46, 1, Math.min(1, (age - 3) / 6));
    }
    if (k < 46) {
      if (k % 11 < 8) paint(arc);
      if (k % 11 >= 3) paint(echo);
    }
    return canvas;
  };
})();
return levelmeter_16bit;
},
function(){
const repairaxe_16bit = (() => {
  // 装備を修理　12fps・58コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce"
  };

  const haft = { x: -1, y: 25, rows: [
    "....................KK.....",
    "...................KHHKK...",
    "..................KHOHHHKK.",
    ".................KHOTOHHHHK",
    "................KHOTTTHHHHK",
    "...............KHOTTTTOHHHK",
    "..............KHOTTTTOOOHHK",
    ".............KHOTTTTOOOOOHK",
    "............KHOTTIIOOOOOHHK",
    "...........KHOHHIIIOOOOHHHK",
    "..........KHOTHHHIOOOOOHHK.",
    ".........KHHTTIHHHOOOOHHK..",
    "........KHHHTIIIHHHOOHHK...",
    ".......KHHHHHIIOOHHHHHK....",
    "......KHHOTHHHOOOOHHHHK....",
    ".....KGGHHIIHHHOOOHHHK.....",
    "....KHGGGHHIOHHHOOHHK......",
    "...KHHHGGGHHOOHHHHHK.......",
    "..KHHOHHGGGHHOOHHHK........",
    ".KHHOTTHHGGGHHOHHK.........",
    "KHHOTTTTHHGGGHHHK..........",
    ".KHHOTTTOHHGGGHHK..........",
    "..KHHOTOOOHHGGHHK..........",
    "...KHHOOOOOHHHHHK..........",
    "...KHHHHOOOHHHHHK..........",
    "....KHHHHOHHKKKK...........",
    ".....KHHHHHK...............",
    "......KKKKK................"
  ] };

  const head = { x: 13, y: 1, rows: [
    ".....KKK.................................",
    "....KKKKK................KKK.............",
    "....KKDKKK..............KKKKK............",
    "...KKKDDKKKK...........KKKHKKK...........",
    "...KKDDBDKKKK.........KKKHHHKKK..........",
    "...KKDDABDDKKK.......KKKHHHOHKKK.........",
    "..KKKDBAABDDKKKKKKKKKKKHHHOOOHKKK........",
    "..KKDDAAAABBDKKKKKKKKKHHHTTTOOHKKK.......",
    "..KKDBAAWWABBDDDDKOOOOOHTTTTOOHHKKK......",
    ".KKKDBAWWWAABBBBOGGGGGOOOTTTOOOHHKK......",
    ".KKDBAAWWAAAAAAGYYYYYGGGOOTOOOHHKKK......",
    ".KKDBAWWWAAAAAGYYYYGGGGGGOHOOHHKKK.......",
    "KKKBAAWWAAAAAAGYYYYYYGGGGOOOHHKKK........",
    "KKDBAAAAAAAAAGGYYYYYYYGGGGOHHKKK.........",
    "KKDDBAAAAAAAAGGGHGYYYGGGHGOHKKK..........",
    "KKKDDDBAAAAAAGGGHGGGGGGGHGOHKK...........",
    ".KKKKDDDBAAAAHGGHHGGGGGHHOOHKKK..........",
    "..KKKKKDDDBAABGGGHHGGGHHGOHDDKK..........",
    "....KKKKKDDBBBHGGGHHHHHGOOHBDKK..........",
    "......KKKKDDDBHHOGGHHHOOOHHBDKK..........",
    ".......KKKHODDBHHHOOOOOHHHSBDKKK.........",
    "......KKKHOTTDDDHHHHHHHHHSSBDDKKK........",
    ".....KKKHOTTTTTDDBBHHHSSSSSBBDKKKKK......",
    "....KKKHOTTTTTOODDDBSSSSSSSSBDDDKKKKK....",
    "...KKKHOTTTTTOOOOHDBSSSSSSSSBBBDDDKKKKK..",
    "...KKHOOTTTTOOOOOHDBSSSSSSSSSSBBBDDDKKKK.",
    "...KKKHOTTTOOOOOHKDBSSSSSSSSSSSBBBBDDDKKK",
    "....KKKHOOOOOOOHHKDBSSSSSSSSSSSSSCCBBDDKK",
    ".....KKKKOOOOOHHKKBSSSSSSSSSSSSSCCCCCCDKK",
    "......KKKKOOOHHKKDBSSSSSSSSSSSSSCCCCCCDKK",
    "........KKHOHHKKKDBSSSSSSSSSSSSCCCCCCBDKK",
    "........KKKHHKKKKDBSSSSSSSSSSSCCCCCCCDKKK",
    ".........KKHKKKKKDDBSSSSSSSSSSCWWCCCBDKK.",
    ".........KKKKK.KKKDBSSSSSSSSSWWWWCCCDDKK.",
    "..........KKK...KKDDBSSSSSSSWWWWCCCDDKKK.",
    "................KKKDDSSSSSWWWWCCCCDDKKK..",
    ".................KKDDBSSSWWWWCCCDDDKKK...",
    ".................KKKDDSSCWWCCCBDDKKKK....",
    "..................KKDDBCCCBBBDDDKKKK.....",
    "..................KKKDDBBDDDDDKKKK.......",
    "...................KKDDDDDDKKKKKK........",
    "...................KKKDDKKKKKKK..........",
    "....................KKKKKKKK.............",
    ".....................KKKK................"
  ] };

  const wrapOne = { x: 14, y: 24, rows: [
    ".KKKKK..............",
    "KCWWCBK.............",
    "KCWWWCBK............",
    "KCCWWWCBK...........",
    "KCCCWWWCBK..........",
    "KBCCCWWWCBK.........",
    ".KBCCCWWWWBKK.......",
    "..KBCCCWWWWCBK......",
    "...KBCCCCWWWCBK.....",
    "....KBCCCCWWWCBK....",
    ".....KBCCCCWWWCBK...",
    "......KBBCCCWWWCBK..",
    ".......KKBCCCWWCCBK.",
    ".........KBCCCCCCCBK",
    "..........KBCCCCCCBK",
    "...........KBCCCCCBK",
    "............KBCCCCBK",
    ".............KBBBBBK",
    "..............KKKKK."
  ] };

  const wrapTwo = { x: 15, y: 25, rows: [
    ".............KKKKKK.",
    "...........KKWWFFSSK",
    ".........KKWWWWFFSSK",
    ".......KKWWWWWFFFSSK",
    ".....KKWWWWWFFFFFSSK",
    "...KKWWWWWFFFFFFSSSK",
    ".KKWWWWWFFFFFFSSSSSK",
    "KFWWWWFFFFFFSSSSSSK.",
    "KFWWFFFFFFSSSSSSKK..",
    "KFFFFFFFSSSSSSKK....",
    "KFFFFFSSSSSSKK......",
    "KSSSSSSSSSKK........",
    "KSSSSSSSKK..........",
    ".KKKKKKK............"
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
    const t = frame % 58;
    const join = pulse(t, 4, 16, 51, 57);
    const gap = Math.round((1 - join) * 3);
    paint(haft, -gap, gap);
    paint(head, gap, -gap);
    if (t > 15 && t < 51) {
      stretch(wrapOne, 22, 31, 1, Math.min(1, (t - 15) / 6));
      if (t > 22) stretch(wrapTwo, 22, 31, Math.min(1, (t - 22) / 6), 1);
      if (t > 31 && t < 44) {
        const step = t - 32;
        shine(36 + step, 39 - Math.round(step * .76), step < 3 || step > 8 ? 2 : 4);
      }
    }
    return canvas;
  };
})();
return repairaxe_16bit;
},
function(){
const paperclipnote_16bit = (() => {
  // コメントを追加　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", Q: "#0b5263", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const note = { x: -2, y: 3, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKK....",
    "...KKKOFFFFFFFFFFFFFFFYYYYYYYYYYYYYYYYYYOKKK...",
    "..KKKOGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOOKKK..",
    ".KKKOGFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOKKK.",
    "KKKOGYFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOOKKK",
    "KKHGYFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYOHKK",
    "KKHGYFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYYOHKK",
    "KKHGYFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYYOHKK",
    "KKHGYFFFFFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOHKK",
    "KKHGYFFFFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOHKK",
    "KKHGYFFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOHKK",
    "KKHGYFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOHKK",
    "KKHGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOHKK",
    "KKHGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOHKK",
    "KKHGYYYYYGGGGGGGGGGGGGGGGGYYYYYYYYYYYYYYYYYOHKK",
    "KKHGYYYYYGGGGGGGGGGGGGGGGGYYYYYYYYYYYYYYYYYOHKK",
    "KKHGYYYYYGGGGGGGGGGGGGGGGGYYYYYYYYYYYYYYYYYOHKK",
    "KKHGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOHKK",
    "KKHGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOHKK",
    "KKHGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOHKK",
    "KKHGYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYYYYYOHKK",
    "KKHGYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYYYYYOHKK",
    "KKHGYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYYYYYOHKK",
    "KKHGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOHKK",
    "KKHGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOHKK",
    "KKHGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOHKK",
    "KKHGYYYYYGGGGGGGGGGGGGGGYYYYYYYYYYYYYYYYYYYOHKK",
    "KKHGYYYYYGGGGGGGGGGGGGGGYYYYYYYYYYYYYYYYYYYOHKK",
    "KKHGYYYYYGGGGGGGGGGGGGGGYYYYYYYYYYYYYYYYYYYOHKK",
    "KKHGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOHKK",
    "KKHGYYIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIYYOHKK",
    "KKHGYYIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIYYOHKK",
    "KKHGYYIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIYYOHKK",
    "KKHGYYIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIYYOHKK",
    "KKHGYYIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIYYOHKK",
    "KKHGGYIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIYGOHKK",
    "KKHOGGIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIGOOHKK",
    "KKKHOGIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOHKKK",
    ".KKKHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHKKK.",
    "..KKKHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHKKK..",
    "...KKKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK...",
    "....KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const curl = { x: 23, y: 31, rows: [
    ".KKKKKKKKKKKKKKKKKKK.",
    "KHHHHHHHHHHHHHHHHHHHK",
    "KHTFFFFFFFFFFFFFTTTK.",
    "KHTFFFFFFFFFFFFTTTK..",
    "KHTFWWWWWWWWFFTTTK...",
    "KHTFWWWWWWWWTTTKK....",
    "KHTFFFFFFFFTTTK......",
    "KHTFFFFFFFTTTK.......",
    "KHTFFFFFTTTHK........",
    "KHTFFFFTTTHK.........",
    "KHTFFFTTTKK..........",
    "KHTFTTTHK............",
    "KHTTTTHK.............",
    "KHTTTHK..............",
    "KHTHHK...............",
    "KHHKK................",
    "KHK..................",
    ".K..................."
  ] };

  const clip = { x: 11, y: -4, rows: [
    ".....KKKKK.....",
    "...KKQQQQQKKK..",
    "..KccccccccccK.",
    "..KcnnnnnccccK.",
    ".KccQQKKKQQccK.",
    "KQccQK...KQccQK",
    "KQccK.....KccQK",
    "KQccK..KKKKccQK",
    "KQccK.KQccKccQK",
    "KQccK.KQccKccQK",
    "KQccK.KQccKccQK",
    "KQccK.KQccKccQK",
    "KQccK.KQccKccQK",
    ".KccK.KQccKccQK",
    "..KK..KQccKccQK",
    "......KQccKccQK",
    ".....KKQccQccQK",
    "...KKQKQccQccK.",
    "..KQQQQQccQccK.",
    "...KQQQQccQccK.",
    "....KQQQQQKKK..",
    ".....KKKKK....."
  ] };

  const chat = { x: 20, y: 18, rows: [
    "........KKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKSSSSSSSSSSSSSSSSSSSKKK......",
    ".....KKKSWWWWWWWWWWWCCCCCCCCSKKK.....",
    "....KKKSAWWWWWWWWWWWWWWWWWWASSKKK....",
    "...KKKSAWWWWWWWWWWWWWWWWWWWWASSKKK...",
    "..KKKSAWWWWWWWWWQQQQQWWWWWWWWASSKKK..",
    ".KKKSAWWWWWWWWWQcnndcQWWWWWWWWASSKKK.",
    "KKKSAWWWWWWWWWWQcnndcQWWWWWWWWWASSKKK",
    "KKBAWWWWWWWWWWWQcnndcQWWWWWWWWWWASBKK",
    "KKBAWWWWWWWWWWWQcnndcQWWWWWWWWWWASBKK",
    "KKBAWWWWWWWQQQQQcnndcQQQQQWWWWWWASBKK",
    "KKBAWWWWWWQcdddddddddddddcQWWWWWASBKK",
    "KKBAWWWWWWQcdddddddddddddcQWWWWWASBKK",
    "KKBAWWWWWWQcdddddddddddddcQWWWWWASBKK",
    "KKBAWWWWWWQccccccdddccccccQWWWWWASBKK",
    "KKBAWWWWWWQccccccdddccccccQWWWWWASBKK",
    "KKBAWWWWWWWQQQQQcdddcQQQQQWWWWWWASBKK",
    "KKBAAWWWWWWWWWWQcdddcQWWWWWWWWWAASBKK",
    "KKBSAAWWWWWWWWWQcdddcQWWWWWWWWAASSBKK",
    "KKKBSAAWWWWWWWWQcccccQWWWWWWWAASSBKKK",
    ".KKKBSAAWWWWWWWQcccccQWWWWWWAASSBKKK.",
    "..KKKBSAAWWWWWWWQQQQQWWWWWWAASSBKKK..",
    "...KKKBSAABBWWWWWWWWWAAAAAAASSBKKK...",
    "....KKKBSABBWWWWWWWBBBBAAAASSBKKK....",
    ".....KKKBBBWWWWWWWBBBBSSSSSSBKKK.....",
    "......KKKBBWWWWWWBBBBBBBBBBBKKK......",
    ".......KKBBWWWWBBBKKKKKKKKKKKK.......",
    "......KKKBBWWWBBBKKKKKKKKKKKK........",
    "......KKBBWWWBBKKKK..................",
    "......KKBBWBBKKKKK...................",
    ".....KKKBBBBKKKK.....................",
    ".....KKBBBKKKK.......................",
    ".....KKBKKKKK........................",
    ".....KKKKKK..........................",
    "......KKK............................"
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
    const t = frame % 52;
    const k = (t + 24) % 52;
    const flat = pulse(k, 3, 14, 41, 49);
    const pop = pulse(k, 11, 18, 37, 44) + .09 * pulse(k, 16, 19, 20, 23);
    paint(note);
    paint(clip);
    if (flat < 1) stretch(curl, 42, 46, 1 - flat, 1 - flat);
    if (pop > 0) stretch(chat, 29, 44, pop, pop);
    return canvas;
  };
})();
return paperclipnote_16bit;
}
]);
