window.pixelBatch("721-16bit",[
function(){
const shogiplayer_16bit = (() => {
  // 盤上の棋士　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    f: "#49266a", g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff",
    s: "#f39964", t: "#ffdab3"
  };

  const sage = { x: -1, y: -1, rows: [
    "........KKKKK........................",
    ".....KKKSSSSSKKK.....................",
    "....KACCCCCAAASSK....................",
    "...KACCCCCCCAAASSK...................",
    "..KACCWWWWCCCAAASSK..................",
    "..KAACWWWWCCAAAASSK..................",
    ".KAAAACCCCCAAAAAASBKK................",
    ".KBAAAAAAAAAAACCCCCCCKKK.............",
    ".KBAAAAAAAACCCCWWWWCCCCCKKK..........",
    "..KBAAAACCCCCWWWWWWWWWWWCCCK.........",
    "..KBBAACCCCWWWWWWAAACCCCAACCK........",
    "...KBBCCCAAAAACCCCCCCCCCCCAACK.......",
    "....KCCWAACCCCCWWCCCCCCCCCCCAAKK.....",
    "...KCCCWACCCCWWWWCCCAAACCCCCCCAAKK...",
    "..KCCCWACCCWWWWWCCCAAAAAAAAAACCCAAK..",
    ".KSCCCWCCCWWWWCCCCAAAAAAAAAAAAAAAAK..",
    ".KSCCWACCCWWCCCCAAAAttAAAttAAAAAAAAK.",
    ".KCCCWCCCCCCCCCAAAAtttAttttttASSSSDK.",
    "KSCCWCCCCAACCCDDSSSStttttttttDDDDDDAK",
    "KSCCCCCCCAAAAADDDDDDDDDDtttDDDDDDDDAK",
    "KSSCCCCCAAAAAADDDDDDDDDDtttDDDDDDttK.",
    "KSSCCCCCAAAtAAttttDDDDDDtttDDDDttttK.",
    "KSSAAACAtttttttttKKKtttttttttKKttttK.",
    ".KSSAAAtttttttttKKWWKtttttttKWWKtttK.",
    ".KSSSCHtttttHtttKKWWKtttttttKWWKtttK.",
    ".KSSSSHtttttHtttKKKKKtttttttKKKKttK..",
    "..KSSSHHtttHHtttKHHHKtttttttKHHKttK..",
    "...KSSSHHHHHtttttKKKtttttttttKKttK...",
    "....KSSSHHHsstPPPPtttttttttttttPPPK..",
    ".....KSSSSSsssPPPPtttttttttttttsKK...",
    "......KSSSSSssstttttttttHHHHttsK.....",
    ".......KSSSSSSssstttttttttttsKK......",
    ".......KKDDSSSSssssstttttsssfK.......",
    "......KhhhhhgDDSSSSsssssDfiffK.......",
    ".....KhiiihhhgiiDDDDDWWWfiigffK......",
    "....KhiiiiihhhgiigggWWWffiiiffK......",
    "...KhiiiiiiihhhgiigggWWfiiiigfK......",
    "...KhiiiiiiihhhggiigggfiiiiiiffK.....",
    "..KhhiiiiiiihhhhgiiiggfiiiiiiffK.....",
    "..KhhhiiiiihhhhhgfgigggiiiiiigffK....",
    "..KhhhhiiihhhtttssJJJJJJJJJJDiffK....",
    "..KfhhhhhhhtFFFFFtsGGGGGGGGGDifffK...",
    "..KfhhhhhhttFFFFFttsJJJJJJJJDggffK...",
    "..KfghhhhhttFFFFFttsHgggJJJJDggffK...",
    "..KffghhhhtttttttttsHhhhhggDDggfK....",
    "..KfffghhhHtttttttsHHiihhhggggffK....",
    "..KfhffggggHHtttssHHiiihhhhgggfK.....",
    "..KfhhffggggHHHHHHHiiiihhhhggffK.....",
    "..KSSSSfffffffHHHhhhhhhhhhhggfK......",
    ".KSWWWWWWffffhhhhhhhhhhhhhggffK......",
    "KBAAAAAAAAAAffhhhhhhhhhhhggffK.......",
    "KBSAAAAAAAASSffffgggggggffffK........",
    ".KBSSSSSSSSSBggfffffffffffKK.........",
    "..KBBBBBBBBBfffffffffffffK...........",
    "...KKKKKKKKKKKKKKKKKKKKKK............"
  ] };

  const board = { x: 25, y: 31, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKK....",
    "....KHHHHHHHHHHHHHHHHHHHHHHHK...",
    "....KHIIIIOIIIIIOIIIIIOIIIIHK...",
    "...KHIIIIIOIIIIIOIIIIIOIIIIHHK..",
    "...KHOOOOOOOOOOOOOOOOOOOOOOOHK..",
    "..KHIIIIIOIIIIIIOIIIIIIOIIIIHHK.",
    "..KHIIIIIOIIIIIIOIIIIIIOIIIIIHK.",
    ".KHOOOOOOOOOOOOOOOOOOOOOOOOOOOK.",
    ".KHIIIIIOIIIIIIIOIIIIIIIOIIIIIHK",
    "KHIIIIIIOIIIIIIIOIIIIIIIOIIIIIHK",
    "KHIIIIIIIIIIIIIIIIIIIIIIIIIIIIHK",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOJHK",
    "KHOOTTIIIIIIIIIITTTTTTTTTTTTOJHK",
    "KHOOTTTTTTTTTTTTTTTTTTTTTTTTOJHK",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOJHK",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOJHK",
    "KHJOOOOOOOOOOOOOOOOOOOOOOOOOJJHK",
    "KHHJJJJJJJJJJJJJJJJJJJJJJJJJJHHK",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "..KKKHHHHHHKKKKKKKKKKKHHHHHHKK..",
    "....KHHHHHHK.........KHHHHHHK...",
    "....KHHHHHHK.........KHHHHHHK...",
    ".....KKKKKK...........KKKKKK...."
  ] };

  const arm = { x: 19, y: 28, rows: [
    "............KKKKKKK....",
    "......KKKKKKKKKKKKKK...",
    ".....KKKKKKKKfffffKK...",
    "....KKKfffffiiiCCfKKK..",
    "...KKKfiiiiiiWBCCffKK..",
    "..KKKfiiiWWWWWBCCCfKKK.",
    ".KKKfiiiiWWWWWBBCCffKK.",
    "KKKfiiiiiiiiiiBBCCCfKK.",
    "KKfiiiiiiiiiiiiBBCCfKKK",
    "KKfggiiiiiiiiggBBCCffKK",
    "KKKfgggiiiggggggBCCCfKK",
    ".KKfggggggggggggBBCCKKK",
    ".KKffgggggggggggBBCCKK.",
    ".KKffggggggggggggBBBKK.",
    ".KKKffffggggggggfBBBKK.",
    "..KKffffffffgggffKKKKK.",
    "..KKKKKKKKffffffKKKKK..",
    "...KKKKKKKKKKKKKKK.....",
    ".........KKKKKKKK......"
  ] };

  const piece = { x: 36, y: 29, rows: [
    "......K......",
    "....KKHKK....",
    "..KKHHIHHKK..",
    ".KHHIIIIIHHK.",
    ".KHIFFFFIIHK.",
    ".KHIIIIIIIHK.",
    ".KIIIIIIIITHK",
    "KHIIIIIIIITHK",
    "KHTTTTTTTTTHK",
    "KHHHHHHHHHHHK",
    ".KKKKKKKKKKK."
  ] };

  const hand = { x: 31, y: 24, rows: [
    ".......KKKKKK...",
    "....KKKssssssK..",
    "..KKttsFFFFFFsK.",
    ".KtFFHtttttttsHK",
    "KttFFHstttttssHK",
    "KttFFFHssHssHHK.",
    "KttttttHHstssHK.",
    "KHttttttHHssHHK.",
    ".KHHtttssHHHHK..",
    "..KHHHHHHHKKK...",
    "...KKHHHKK......",
    ".....KKK........"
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
    const t = frame % 60;
    const lift = pulse(t, 2, 14, 20, 24);
    const reach = pulse(t, 27, 36, 44, 59);
    const h = Math.round(8 * lift);
    const u = Math.round(3 * lift - 9 * reach);
    const y = -h - Math.round(4 * reach);
    paint(sage);
    paint(board);
    tilt(arm, 23, 35, -.36 * lift - .21 * reach, Math.round(u / 2), Math.round(y * .48));
    paint(piece, Math.round(3 * lift), -h);
    paint(hand, u, y);
    if (t >= 24 && t <= 27) {
      const i = t - 24;
      stroke(48 + i, 34 - i, 51 + i, 31 - i, 2, "G");
      stroke(49 + i, 38, 52 + i, 38, 2, "Y");
    }
    return canvas;
  };
})();
return shogiplayer_16bit;
},
function(){
const chimneyimp_16bit = (() => {
  // レンガの煙突ぼうや　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", I: "#ffdf9e"
  };

  const boots = { x: 2, y: 40, rows: [
    "......KKKK..........................",
    ".....KKKKKK...........KKKK..........",
    "....KKBBBKKK.........KKKKKK.........",
    "...KDBBBBBKDK.......KKBBBKKK........",
    "...KDBBBBBKDK......KDBBBBBKDK.......",
    "...KDBBBBBKDK......KDBBBBBKDKKKK....",
    "...KKKKKKKKKKK.....KDBBKKKKKKKKKK...",
    "..KDDDDDSSSSSDK....KDBDDDDSSSSSDDK..",
    ".KDDDDDDSSSSSDDK...KDDDDDDSSSSSDDDK.",
    "KKDDDDDDDDDDDDDKK..KKDDDDDDDDDDDDDKK",
    ".KKDDDDDDDDDDDKK....KKDDDDDDDDDDDKK.",
    "..KKKKKKKKKKKKK......KKKKKKKKKKKKK..",
    "...KKKKKKKKKKK........KKKKKKKKKKK...",
    "....KKKKKKKKK..........KKKKKKKKK...."
  ] };

  const brick = { x: -2, y: -2, rows: [
    "...............KKKKKKKKKKK.................",
    "........KKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".....KKKKKKKKKKKTTTTTTTTTKKKKKKKKKKK.......",
    "....KKKKKTTTTTTTTTTTTTTTTTTTTTTTKKKKK......",
    "...KKKTTTTTTTTTTJJJJJJJJJTTTTTTTTTTKKK.....",
    "..KKKTTIIIIIIJJJJJJJJJJJJJJJJJJTTTTTKKK....",
    ".KKKTTTIIIIIIJJKKKKKKKKKKKJJJJJJJTTTTKKK...",
    "KKKTTTTJJJKKKKKKKKKKKKKKKKKKKKKJJJTTTTKKK..",
    "KKHHTTTTKKKKKKKKKKKKKKKKKKKKKKKKKTTTTHHKK..",
    "KKKHHTTTTTKKKKKKKKKKKKKKKKKKKKKTTTTTHHKKK..",
    "KKHOHHTTTTTTTTTKKKKKKKKKKKTTTTTTTTTHHJHKK..",
    "KKHOOOHHHTTTTTTTTTTTTTTTTTTTTTTTHHHOOJHKK..",
    "KKHOOOOOOHHHHHHHTTTTTTTTTHHHHHHHOOOOOJHKK..",
    "KKHOOOOOOOOOOOHHHHHHHHHHHHOOOOHHOOOOOJHKK..",
    "KKHOOOOOOOOOOOHHOOOOOOOOOOOOOOHHOOOOOJHKK..",
    "KKHOOOOOOOOOOOHHOOOOOOOOOOOOOOHHOOOOOJHKK..",
    "KKHJOOOOOOOOOOHHOOOOOOOOOOOOOOHHOOOOJJHKK..",
    "KKKHJJJJJJJJJJHHJJJJJJJJJJJJJJHHJJJJJHKKK..",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK...",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK....",
    "...KKHHHHHHHHHHHHHHHHHHHHHHHHHKKKHHHKK.....",
    "...KKHHJOOOOOOOOOOJKKKJOOOOOOKKWKKHHKK.....",
    "...KKHHHJJJJJJJJJJKWWWKJJJJJKKWWWKKHKK.....",
    "...KKHTHHHHHHHHHHKWWWWWKHHHHKWWWWWKHKK.....",
    "...KKHTHJJJJJHTTKWWWWWWWKJJHKWWWKWKHKK.....",
    "...KKHHJTTTTJJHHKWWWWWKWKOJKWWWKKKWKKK.....",
    "...KKHHTTTTTTJHKWWWWWKKKWKOKWWWKCCWKKK.....",
    "...KKHHTTTTTTJHKWWWWWCCKWKOKWWKKCCKKKK.....",
    "...KKHHJTTTTJJHKWWWWKCCKKKJKWWKKKKKKKK.....",
    "...KKHHHJJJJJHHKWWWWKKKKKKJKWWKKKKKKKK.....",
    "...KKHTHHHHHHHTKWWWWKKKKKKHHKWWKKKKHKK.....",
    "...KKHTHJJJJJJJJKWWWWKKKKHJJKWWKKKKHKKKK...",
    "...KKHHJOOOOOOOOKWWWWKKKKJOOKKWWJJJJJKKKK..",
    "...KKHHOOOOOOOOOOKWWWWKKHOOOOKOOOOOOOJJKKK.",
    "...KKHHOOOOOPPPPPPKWWWKHHOOOOOOOOOODKKKJKK.",
    "...KKHHJOOOOPPPPPPOKKKJHHJOOOOOOODDKKKKKKKK",
    "...KKHHHJJJJJJJJJJJJJJHHHHJJOOOODDKKKKKKKKK",
    "...KKHTHHHHHHHHHHHHHHHHTTHHHOOOODDKKKKKKKKK",
    "...KKHTHJJJJJHTTHJJJJJJJJJJHHOOODDKKKKKKKKK",
    "...KKHHJTTTTJJHHJOOOOOOOOOJJHHOOODDKKKKKKKK",
    "...KKHHTTTTTTJHHOOOOOOOOOOOJHHHHJJJDKKKHKK.",
    "...KKHHTTTTTTJHHOOOOOOOOOOOJHHHHHHHHHHHKKK.",
    "...KKHHJTTTTJJHHJOOOOOOOOOJJHHJOJHHHKKKKK..",
    "...KKHHHJJJJJHHHHJJJJJJJJJJHHHHJJHHHKKKK...",
    "...KKKHHHHHHHHTTHHHHHHHHHHHHTTHHHHHKKK.....",
    "....KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const puff = { x: -11, y: -11, rows: [
    "........KKKKKK........",
    "......KKBBBBBBKKKK....",
    ".....KBBWWWWWCBBBBK...",
    "....KBWWWWWWWWWWWWBK..",
    "...KBWWWWCCCWWWWWWWBK.",
    "..KBWWWCCCBBBWWWWWWWBK",
    "..KBWWCCBBBBBCWWWWWCBK",
    ".KBWWWCBBBKKBCCWWWCCBK",
    ".KBWWCCBBK..KBCCCCCCBK",
    ".KBWWCBBBK...KBCCCCCBK",
    ".KBWWWBBK.....KBWWCCBK",
    "KBWWWWWBK....KBWWWCCBK",
    "KBCWWWCBK...KKBWWCCCBK",
    "KBCCWCCBBKKKBBWWWCCBBK",
    ".KBCCCWWWBBBWWWWCCCBK.",
    "..KBCCWWWWWWWWWCCCBBK.",
    "...KBBCCWWWWWWWCCBBK..",
    "...KBBBCCCCWWWWWCBBK..",
    "....KBBBBCCCWWWCCCBK..",
    ".....KBBBBBBCCCCCBK...",
    "......KBBBBBBCCCBK....",
    ".......KKBBBBBBBK.....",
    ".........KKKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 16, 1, 1);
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
    const push = pulse(t, 2, 10, 11, 15) + pulse(t, 20, 26, 27, 31);
    const pop = pulse(t, 11, 14, 15, 20) + pulse(t, 27, 30, 31, 36);
    paint(boots);
    stretch(brick, 18, 43, 1 + .07 * push, 1 - .12 * push + .055 * pop, -Math.round(pop), 0);
    for (const start of [12, 28]) {
      const f = ((t - start + 60) % 60) / 29;
      if (f >= 1) continue;
      const size = (.18 + Math.min(.82, f * 2.3)) * (start === 12 ? 1 : .68) * Math.min(1, (1 - f) * 5);
      const x = Math.round(37 + 16 * Math.sin(f * 1.86));
      const y = Math.round(35 - 33 * f ** 1.6);
      stretch(puff, 0, 0, size * .8, size, x, y);
    }
    return canvas;
  };
})();
return chimneyimp_16bit;
},
function(){
const wildebeest_16bit = (() => {
  // 草原のヌー　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", J: "#aa5128",
    k: "#63515a", y: "#9b7d71", w: "#dec0a1"
  };

  const bull = { x: -2, y: 1, rows: [
    "..............................K......K.....",
    ".............................KKK....KKK....",
    ".............................KKKK.KKKKK....",
    "............................KKKKKKKKKKKK...",
    "........................KK..KKKKKKDKKKKK...",
    ".......................KKKKKKkkkDDDDKKKK...",
    ".......................KKKkkkkkkkkkDDKKKK..",
    "..................KKK..KkkkyyyyykkkkkDKKK..",
    ".................KKKKKKkyyyyyyywwwykkkKKKK.",
    ".................KKKKKKyyyyywwwwwwwykkDKKK.",
    "................KKKkkkyyyyywwwwwwwwwwkkDKK.",
    ".............KKKkkkkkyyyyywwwwwwwwwwwwkkDKK",
    "............KkkkkkkkyyyywwwkkyyyDDyyyyykDKK",
    "...........KkkkkkyyyyyDDwwykkyyyDDyyyyykkK.",
    "..........KkkyyyyywwwwDDyyykkyyyDDyyyyykkK.",
    ".........KkyywwwwwwwwwDDyyykkyyyDDyyyyyykK.",
    "........KkyywwwwwwwwwyDDyyykkyyyDDDyyyyykK.",
    ".......KkyyywwwwwwwyyyDDDyykkkyyyDDyyyyykkK",
    ".......KkyywwwwwwyyyyyyDDyyykkyyyDDyyyykkkK",
    ".....KKDyyywwwwyyyyyyyyDDyyykkyyyDDyyyykkkK",
    "...KKKKkyywwyyyyyyyyyyyDDyyykkyyyDDyyyykkkK",
    "..KKKKKkyyyyyyyyyyyyyyyDDyyykkyyyDDyyykkkkK",
    "..KKKKDkkyyyyyykkDyyyyyDDyyykkyyyyyyykkkkK.",
    "..KKKKDDkyyyyyykkkkkkDyyyyyykkyyyyyykkkkkK.",
    ".KKKKKDDkkyyyyykkkkkkkkDDyyyyyyyyyykkkkkkK.",
    ".KKKKKKDkkkyyyykkkkkkkkDDyyyyyyykkkkkkkkkK.",
    ".KKKKKKDDkkkkyykkkkkkkDDyykkkkkkkkkkkkkkK..",
    ".KKKKKKDDDkkkkkkkkkkkkDDkkkkkkkkkkkkkkkkK..",
    "KKKKKKKKDDDkkkDkkkkkkDDDkkkkkkkkkkkkkkkK...",
    "KKKKKKK.KDDDkkDkkkkkkDDkkkkkkkkkkkkkkkK....",
    "KKKKKK...KDDDkDkkkkkDDDkkkkkkkkkkkkkkkK....",
    "KKKKKK....KDDDDkkkkkDDkkkkkkkkkkkkkkkK.....",
    "KKKKK....KDDDDkkkkkDDDkkkkkkkkkkkkkDK......",
    "KKKK.....KDDDDkkkkkDDDDDDDDDDkkkDDDDK......",
    "KKKK....KDDDDkkkkkDDDDDDDDKKKKDDDDDDK......",
    "KKK.....KDDDDkkkkDDDDKKKKK...KDDDDDDK......",
    ".K.....KDDDDkkkkDDDDK........KDDDDDDK......",
    ".......KDDDDkkkDDDDK.........KDDDDDDK......",
    ".......KDDDDDkkkDKK..........KDDDDDDK......",
    "........KDDDDkkkDDK..........KDDDDDK.......",
    "........KDDDDkkkkDK..........KDDDDDK.......",
    "........KDDDDkkkkDDKKK.......KDDDDDK.......",
    "........KDDDDDkKKKKKKKK......KDDDDDKKK.....",
    ".........KDDDDKKBBBBKKKK....KKKKKKKKKKK....",
    ".........KDDDDKKKKKKKKKK....KKKKKKKKKKK....",
    ".........KDDDDKKKKKKKKKK....KKKKKKKKKKK....",
    "..........KKKKKKKKKKKKKK....KKKKKKKKKKDK...",
    "..............KKKKKKKKK......KKKKKKKKKK....",
    "...............KKKKKKK....................."
  ] };

  const leg = { x: 25, y: 24, rows: [
    "..KK.........",
    ".KDDKKKK.....",
    ".KDkDDDDKK...",
    ".KDkkkDDDDK..",
    ".KDkkkkkDDK..",
    ".KDkkkkkDDK..",
    ".KDkkkkkDDK..",
    "..KDkkkkDDK..",
    "..KDkkkkDDK..",
    "..KDkkkDDK...",
    "..KDkkkDDK...",
    "..KDkkkDDK...",
    "..KDkkkDDK...",
    "..KDkkkDDK...",
    ".KDkkkkDDK...",
    ".KDkkkDDK....",
    ".KDkkkDDK....",
    "KDkkkkDDK....",
    "KDkkkDDK.....",
    "KDDkkDDKKKK..",
    "KDDKKKKKKKKK.",
    ".KKKBBBBKKKKK",
    ".KKKKKKKKKKKK",
    ".KKKKKKKKKKKK",
    ".KDKKKKKKKKDK",
    "..KKKKKKKKKK."
  ] };

  const mask = { x: 23, y: -1, rows: [
    "...K...............................",
    "..KDK..............................",
    ".KDDDK........................K....",
    "KDSDDK.......................KDKK..",
    "KDSSDDK......................KDDDK.",
    "KDDSSDK.....................KDADDK.",
    "KDDSSDDK....................KDADDK.",
    ".KDSSSDDKK....KKK..........KDAADDK.",
    ".KDDSSSSDDKKKKDDDK..KKKK..KKDAADK..",
    ".KDDSCCCSSSDDDDSSDKKDDDDKKDDAAADK..",
    ".KDDDCCCCCSSSSSSSSDDkkkDDDAAAAADK..",
    "..KDDDSCCCCCSSSSSSDkkkDDAAAAAADDK..",
    "...KDDDDSCCCSSSSSDDyDDAAAAAAADDK...",
    "...KKKDDDDDSSSSDDDkyyDDDAAADDDK....",
    "..KDDDKDDDDDDDDDDkkkyDDDDDDDKK.....",
    "...KDDDDDDkDDDDDDDDDDyDDDDDDK......",
    "...KDwwDDDDDDkkkDDDDDyyyyykDK......",
    "....KDwwwDDDDkkKKWWKkyyyyykkDK.....",
    "....KDwwwwwDDkkKKWWKkyyyyyykDK.....",
    ".....KDwwwwwDDkKKKKKkkyyyyykkDK....",
    ".....KDDDwwwDDkKJJJKkkyyyyyykDK....",
    "......KKDDDDDDkkKKKkkkkykkkkkDDK...",
    "......KDDDDDDDDDkkkkkyyyyyyyyykK...",
    "......KDDDDDDDDDDkkkyyyyyyyyyyykK..",
    ".......KKKKDDDDDDDkyyyyyyyyyyyyKkK.",
    "..........KKDKKDDDDyyyyKKKyyyyKKKDK",
    ".........KKKDDDKDDDyyyKKKKKyyyyKkDK",
    ".........KKKDDDDDDDDyyyKKKyyyyykDDK",
    ".........KKKKDDDDDDDDyyyyyyyyykDDK.",
    ".........KKKKDDDDDDDDDDDkKKKKKDDK..",
    ".........KKKKDDDDDDDDDDDDDDDDDDK...",
    ".........KKKKDDDDDDDKKKKDDDDDKK....",
    ".........KKKKDDDDDDDKKKKKKKKK......",
    "..........KKKKDDKDDKKKKKK..........",
    "..........KKKKDDKKDKKKKKK..........",
    "...........KKKDKKKKKKKKK...........",
    "............KKKKKKKKKKKK...........",
    "............KKKKKKKKKKK............",
    ".............KKKK.KKKK.............",
    "..............K...KKKK.............",
    "..................KKK..............",
    "...................K..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 20, 1, 1);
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
    const t = frame % 56;
    const kick = Math.sin(Math.PI * 2 * (t % 12) / 12) * pulse(t, 0, 4, 20, 24);
    const lower = pulse(t, 13, 26, 31, 36);
    const lift = pulse(t, 31, 36, 39, 53);
    paint(bull);
    tilt(leg, 30, 29, .37 * kick, 0, -Math.round(3 * Math.abs(kick)));
    tilt(mask, 34, 18, .41 * lower - .36 * lift, Math.round(2 * lower), Math.round(4 * lower - 4 * lift));
    return canvas;
  };
})();
return wildebeest_16bit;
},
function(){
const coralwand_16bit = (() => {
  // 泡立つサンゴの杖　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", R: "#f43c49", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", Q: "#0b5263",
    X: "#3bd7bf", z: "#9cffe7", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", o: "#ff6b22"
  };

  const rod = { x: -2, y: 1, rows: [
    ".......................KKKK...............................",
    "......................KMMMMK..............................",
    "......................KMRRMK..............................",
    ".....................KMMRRMK..............................",
    "................KK...KMRRRMK..............................",
    "...............KMMKK.KMRRRMK..............................",
    "...............KRMMMKMMRRRMK..............................",
    "..............KMRRRMMMMRRRMK..............................",
    "..............KMRRRRRMRRRRK...............................",
    "...............KMRRRRRRRRMK...............................",
    "................KMMRRRRRRMK...............................",
    ".................KKMMRPPRMK...............................",
    "...................KMRPPRMK...............................",
    "...................KMRPPRMK...............................",
    "...................KMRPPRMK...............................",
    "...................KMRPPRMMK..............................",
    "...................KMRPPRRMK..............................",
    "...................KMRPPRRMMK.............................",
    "...................KMRPPRRRMMK............................",
    "..................KKMRRRRRRRMK..................KKKK......",
    ".................KRRMMRRRRRRMMK................KMMMMK.....",
    ".................KRRMKRRRRRRRMK...............KMMRRMK.....",
    "..............KKKKRRMKMRRRROOOMKK............KMMRRRMK.....",
    ".............KRRRMRRMKKMGGGGGGGOBK..........KMMRRRMMK.....",
    ".............KRRRRRRMMKKGYYXXXGOOKKKK......KMRRRRRMMK.....",
    ".............KMMRRRRRRMGGYzzzXXGOMMMMKKKKKKMRRRRRMMK..KK..",
    ".............KMMMMMRRRRGGQzzzXXQOHRRRMMMMMMRRRRRMMKKKKMMK.",
    "..............KKMMMMMRRGGQzzzXXQOHRRRRRRRRRRRRRRMKMMMRRRK.",
    "................KKKMMMMHGQQXXXQQOHRRRRRRRRRRRRRMRRRRRRRRMK",
    "...................KKMMMGGQQQQQOHRPPPPPPPPPPPRRRRRRRRRRRMK",
    "..................KWWWWWHHHQQQHHHRPPPPPPPPPPPRRRRRRRRRMMK.",
    "..................KWWWWWWHHHHHHHRRRRRRRRRRRRRRRRRRRRMMKK..",
    ".................KCWSSWWWWHHHHRRRRRRRRRRRRRRRRRRRRMMKK....",
    "................KCWWSSSSSSSHGGMRRRRRRMMMMMMMMMMMMMKK......",
    "...............KCWWWCCCSSSSSHGMRRRRRMMKKKKKKKKKKKK........",
    ".............KKCWWWCCCCCBBKKKHHMRRRMMK....................",
    "............KWWWWWCCCCCBBK...KKMMRMMK.....................",
    "............KWWWWWWWWCBBK......KKMMK......................",
    "...........KCWSSWWWWWSBK.........KK.......................",
    "..........KCWWSSSSSSSSK...................................",
    ".........KCWWWCCCSSSSSK...................................",
    ".......KKCWWWCCCCCBBKK....................................",
    "......KWWWWWCCCCCBBK......................................",
    "......KWWWWWWWWCBBK.......................................",
    ".....KCWSSWWWWWSBK........................................",
    "....KCWWSSSSSSSSK.........................................",
    "...KXXXWCCCSSSSSK.........................................",
    "..KdddXXCCCCBBKK..........................................",
    ".KdWWddXXCCBBK............................................",
    "KQXdddXXXQBBK.............................................",
    "KQXXXXXXXQBK..............................................",
    "KQQXXXXXQQK...............................................",
    ".KQQXXXQQK................................................",
    "..KQQQQQK.................................................",
    "...KQQQK..................................................",
    "....KKK..................................................."
  ] };

  const foam = { x: -14, y: -14, rows: [
    "...........aaaaaaa...........",
    ".........aadddddddaa.........",
    ".......aadddnnnnndddaa.......",
    "......addnnnnnnnnnnndda......",
    ".....adnnWWWnnnnnnnnnnda.....",
    "....adnnWWWWnnnnnnnnnnnda....",
    "...adnnWWWWWnnnnnnnnnnnnda...",
    "..adnnWWWWWnndddddnnnnnnnda..",
    "..adnWWWWWndddddddddnnnnnda..",
    ".adnnWWWWdddddddddddddnnnnda.",
    ".adnnWWWdddddddddddddddnnnda.",
    ".adnWWnndddddddddddddddnnnda.",
    "acnnWWndddddddddddddddddnnnca",
    "acnnWWndddddddddddddddddnnnca",
    "acnnnndddddddddddddddddddnnca",
    "acnnnndddddddddddddddddddnnca",
    "acnnnndddddddddddddddddddnnca",
    ".adnnnddddddddddddddddddnnda.",
    ".acnnnddddddddddddddddddnnca.",
    ".acnnnndddddddddddddddddnnca.",
    "..acnnnddddddddddddddddzzca..",
    "..acnnnnddddddddddddddzzzca..",
    "...acnnnddddddddddddzzzzca...",
    "....acnnnddddddddddzzzzca....",
    ".....acnnnnndddddnnzznca.....",
    "......accnnnnnnnnnnncca......",
    ".......aacccnnnnncccaa.......",
    ".........aaacccccaaa.........",
    "............aaaaa............"
  ] };

  const fish = { x: -10, y: -5, rows: [
    ".K......KKKKKK.....",
    "KMKK..KKooooooKK...",
    "KMTMKKoGGFFGooooK..",
    "KMTTMoGGGFFGGooooK.",
    ".KMTTooGGFFGooKKoJK",
    ".KMTTooooFFoooKKoJK",
    ".KMTTJoooFFoooooJJK",
    ".KMTTTJJoFFoooJJJK.",
    ".KTTTMMJJFFJJJJJK..",
    "KMTMMMMKKKJJJKKK...",
    "KMMKKKK...KKK......",
    ".KK................"
  ] };

  const small = { x: -6, y: -6, rows: [
    ".....aaa.....",
    "..aaacccaa...",
    ".adddnnndca..",
    ".adWWWnnnnca.",
    "addWWWnndnca.",
    "adnnnnnnddnba",
    "adndddddddnba",
    "abnddddddcnba",
    ".adndddddnba.",
    ".abnncccnnba.",
    "..abbnnnbba..",
    "...aabbbaa...",
    ".....aaa....."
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
    const a = t * Math.PI / 32;
    const split = pulse(t, 17, 31, 43, 57);
    const y = Math.round(13 - split * 4 + 1.5 * Math.sin(a));
    paint(rod);
    stretch(foam, 0, 0, 1 - .28 * split, 1 - .28 * split, 37, y);
    for (const sign of [-1, 1]) if (split > 0) {
      const x = 37 + sign * Math.round(9 + split * 6);
      const dy = sign < 0 ? Math.round(8 - split * 15) : Math.round(7 + 3 * Math.sin(a * 3));
      stretch(small, 0, 0, split, split, x, y + dy);
    }
    tilt(fish, 0, 0, .13 * Math.sin(4 * a), 38 - Math.round(3 * Math.cos(a)), y + Math.round(1.5 * Math.sin(a * 2)));
    return canvas;
  };
})();
return coralwand_16bit;
},
function(){
const galette_16bit = (() => {
  // そば粉のガレット　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", m: "#981859",
    r: "#de4180", p: "#ff90b5", u: "#ffcedc", o: "#ff6b22"
  };

  const crust = { x: -2, y: -2, rows: [
    "......................................KKKKKKKKK............",
    ".........................KKKKKKKKKKKKKKKKKKKKKKK...........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKHHHHHHHKKKK.........",
    ".....KKKKKKKKKKKKKKKKKKKKKHHHHHHHHHHHHJJJJJJJJJKKKK........",
    "....KKKKKKKKKHHHHHHHHHHHHHJJJJJJJJJJJJJJTTTTTJHHHKKK.......",
    "...KKKHHHHHHHJJJJJJJJJJJJJJJJJJTTTTTTIIIIIITJTTJHHKKK......",
    "...KKHJJJJJJJJJJJJJJJTTTTTIIIIIIIIIIIIIIIITJJIIHJHHKK......",
    "..KKKJTJJJJJTTIIIIIIIIIIIIIIIIIIIIIIIIIITTJJIHHTJJHKK......",
    ".KKKHJJTIIIIIIIIIIIIIIIIIIIIIIIIIJJJIITTTJJrHHTTTJHKKK.....",
    ".KKHHHJJTTIIIIIIIIIIIOOOOOIIIIIIIJJJTTTTJJrHTTITHJHHKK.....",
    "KKKHTHHHJJTTTIIIIIIIIOOOOOITTTTTTTTTTTTJJHHTTIITTJJHKK.....",
    "KKHJTTTHHHJTTTTTIIIIITTTTTTTTTTTTTTTTTJJHHTTIIITTTJHKK.....",
    "KKHJTITTTHHHJTTTTTTTTTTTTTTTTTTTTTTTTJJHHTTIIITTTTJHKK.....",
    "KKHJTIIITTTHHHJTTTTTTTTTTTTTTTTTTTTTJHHTTTTIIITTTTJHKKK....",
    "KKHJHIIIITTTTHHHTTTTTTTTTTTTTTTJJJJJHHTTTTIIIITTTHJHHKK....",
    "KKHJHIIIIITTTTTHHHTTTTTJJJJJJJJJJJJJHTTTTIIIIITTTTTJHKK....",
    "KKHJHTIIIIIITTTTTHJJJJJJJJJYYYYYYYYYYTTTIIIIIITTTTTJHKK....",
    "KKKHHTIIIIIIITTTTHYYYYYYYYYYYYYYYYYYYHTTIIIIIITTTTTJHKK....",
    ".KKHHTIIIIIIITTTTHYYYYYYYYYYYYYYYYYYYHTTTIIIITTTTTTJHKK....",
    ".KKHHTIIIIIIITTTTHYYYYYYYYYYYYYYYYYYYHTTTIIIITTTTTTJHKKK...",
    ".KKHHTIOOOIITTTTTTHYYYYYYYYYYYYYYYYYYYHTTIIIITTTTTTTJHKK...",
    ".KKHHTIOOOIITTTTTTHYYYYYYYYYYYYYYYYYYYHTTTIIITTTTTTTJHKK...",
    ".KKHJHIOOOIITTTTTTHYYYYYYYYYYYYYYYYYYYHTTTIIITTTTTTTJHKK...",
    ".KKHJHIOOOIITTTTTTHYYYYYYYYYYYYYYYYYYYYHTTIITTTTTTTTJHKK...",
    ".KKHJHTIIIIITTTTTTHYYYYYYYYYYYYYYYYYYYYHTTTITTTTTTTTJHKKK..",
    ".KKHJHTIIIITTTTTTTHYYYYYYYYYYYYYYYYYYYYHTTTITTTTTTTTTJHKK..",
    ".KKHJHTIIIJJTTTTTTHYYYYYYYYYYYYYYYYYYYYHTTTTTTTTTTTTTJHKK..",
    ".KKHHHTIIIJJTTTTTTHYYYYYYYYYYYYYYYYYYYYYHTTTTTTTTTTTTJHKK..",
    ".KKKHHTIIIITTTTTTTTYYYYYYYYYYYYYYYYYYYYYHTTTTTTTTTTTTJHKK..",
    "..KKHHTIIITTTTTTTTTHYYYYYYYYYYYYYYYJJJJJJTTTTTTTTTTTTTHKKK.",
    "..KKHHHIIITTTTTTTTTHYYYYJJJJJJJJJJJTTTTTTJJTTTTTTTTTTTJHKK.",
    "..KKHHHIIITTTTTTTTJJJJJJJTTTTTTTTTTIIIIIITTJTTTTTTTTTTJHKK.",
    "..KKHHHTIITTOOTTTJJTTTTTTIIIIIIIIIIIIIIIIITTJJTTTTTTTTJHKK.",
    "..KKHHHTIITTOOTTTJTIIIIIIIIIIIIIIIIIIIIIIIITTJJTTTTTTTJHKK.",
    "..KKHHHTITTTOOTTJTIIIIIIIIIIIIIIIIIIIIIIIIIITTTJTTTTTTTHKK.",
    "..KKHHHTITTTTTTJTIIIIIIIIIIIIIIIIIIIIITTTTTTTTTTJJTTTTTJKKK",
    "..KKHJHTITTTTTJTTIIIIIIIIIIITTTTOOOOOOOTTTTTTTTTTJJTTTTJHKK",
    "..KKHHHTTTTTTTTTIIIIITTTTTTTTTTTOOOOOOOTJJJTTTTTTTTJJTJJHKK",
    "..KKHHHHTTTTIIIIIIITTTTTTTTTTTTTTTTTTTTTJJJTTTTTTTTTJJJHHKK",
    "..KKKHTHTTTTTTIITTTTJJJJJTTTTTTTTTTTTTTTTTTTTTTTTTJJJJHHKKK",
    "...KKHTHTTTTTTTTTTTTJJJJJTTTTTTTTTTTTTTTTTTTTTTTJJJJHHHKKK.",
    "...KKHTHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJJJJJJJJJJJJJHHHKKK..",
    "...KKHJTTTTTTTTTTTTJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHKKK...",
    "...KKHHJHJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHHHHKKK....",
    "...KKHHHJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHHKKKKKKKK.....",
    "...KKKHHHJJJJJJHHHHHHHHHHHHHHHHHHHHHKKKKKKKKKKKKKKKKK......",
    "....KKKHHHHHHHHHHHHHHHHHHKKKKKKKKKKKKKKKKKKKKKK............",
    ".....KKKKHHHHHHKKKKKKKKKKKKKKKKKKKKKK......................",
    "......KKKKKKKKKKKKKKKKKKKK.................................",
    "........KKKKKKKK..........................................."
  ] };

  const egg = { x: 12, y: 10, rows: [
    "..........WWWWWF...........",
    "....WWWWWWWWWWWWWWWF.......",
    "...WWWWWWWoooooWWWWWFF.....",
    "..WWWWWWTTTTTTTooWWWWWF....",
    ".WWWWWWTGGGGGTTTooWWWWWF...",
    ".WWWWWTGWWWYGGTTTooWWWWWF..",
    ".WWWWTGGWWWYGGGTTTooWWWWFF.",
    ".WWWWTTGGGGGGGTTTTooWWWWFF.",
    "WWWWTTTTGGGGGTTTTTToJWWWWF.",
    "WWWWJTTTTTTTTTTTTTooJWWWWFF",
    "WWWWJTTTTTTTTTTTTTooJWWWWFF",
    "FWWWWJTTTTTTTTTTTooJWWWWFFF",
    "TWWWWJJTTTTTTTTTooJJWWWWWFT",
    "TWWWWWJJTTTTTTTooJJWWWWWWWT",
    ".FWWWWWJJJoooooJJJWWWWWWWW.",
    ".TFWWWWWJJJJJJJJJWWWWWWWWW.",
    "..TFFWWWWWJJJJJWWWWWWWWWW..",
    "..TTFFWWWWWWWWWWWWWWWWWWT..",
    "...TTFFFFFWWWWWFFFFFWWWT...",
    "....TTTFFFFFFFFFFFFFTTT....",
    "......TTTTTFFFFFTTTTT......",
    ".......TTTTTTTTTTTTT.......",
    "...........TTTTT..........."
  ] };

  const flap = { x: 30, y: 3, rows: [
    "..............j.........",
    ".............jHj........",
    "...........jjHHHj.......",
    "..........jHHHTHj.......",
    ".........jHHJTIHj.......",
    ".......jjHHTTITHHj......",
    "......jHHHTIIITTHj......",
    ".....jHHJTIIITTTHj......",
    "...jjHHJTIIIITTTHj......",
    "..jHHHTIIIIITTTTHHj.....",
    ".jHHJTIIIJJJTTTTTHj.....",
    "jHHJTIIIIJJJTTTTTHj.....",
    "jHHJTIIIIIITTTTTTHj.....",
    "jHHHJTIIIITTTTTTTHHj....",
    ".jHHJTIIIITOOOTTTHHj....",
    ".jHHJTIIITTOOOTTTTHj....",
    ".jHHJTIIITTOOOOTTTHj....",
    ".jHHHJTITTTOOOOTTTHHj...",
    "..jHHJTITTTTOOOTTTHHj...",
    "..jHHJTTTTTTOOOOTTTHj...",
    "..jHHJTTTTTTOOOOTTTHj...",
    "..jHHHJTTTTTTOOOTTTHj...",
    "...jHHJTTTTTTOOOTTTHHj..",
    "...jHHJJTTTTTTTJJJTHHj..",
    "...jHHHJJJTTTTTJJJTTHj..",
    "....jHHHHJJJTTTTTTTTHj..",
    ".....jHHHHHJJTTTTTTTHHj.",
    "......jjHHHHHJJTTTTTHHj.",
    "........jjHHHHJJTTTTTHj.",
    "..........jjHHHHJJTTTHj.",
    "............jjHHHHJJTHHj",
    "..............jjHHHHJHHj",
    "................jjHHHHHj",
    "..................jjHHj.",
    "....................jj.."
  ] };

  const ham = { x: 28, y: 8, rows: [
    "...............mm....",
    ".............mmppm...",
    "..........mmmppppm...",
    "........mmppppuuum...",
    ".....mmmppppuuuuupm..",
    "...mmpppppuuuuupppm..",
    ".mmppppuuuuuupppppm..",
    "mppppuuuuuupppppppm..",
    "mppuuuuuppppppppppm..",
    "mppuuuppppppppppppm..",
    "mppppppppppppppppppm.",
    ".mpppppppppppppppppm.",
    ".mpppppppppppppppppm.",
    ".mpppppppppppppppppm.",
    ".mpppppppppppppppppm.",
    ".mpppppppppppppppppm.",
    ".mppppppppppppppppppm",
    "..mpppppppppppppppppm",
    "..mpppppppppppppprrpm",
    "..mpppppppppppprrrrpm",
    "..mpppppppppprrrrrpm.",
    "...mmppppppprrrrpmm..",
    ".....mmmpppprrppm....",
    "........mmmmppmm.....",
    "............mm......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 16, 1, 1);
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
    paint(crust);
    paint(ham);
    paint(egg);
    const lift = pulse(t, 8, 23, 37, 52);
    const x = Math.round(5 * lift), y = -Math.round(9 * lift);
    if (lift) for (const [u, v] of [[35, 19], [39, 23], [42, 28]]) {
      stroke(u, v + 2, u + x + 2, v + y - 1, 3, "G");
      stroke(u, v + 2, u + x + 2, v + y - 1, 2, "Y");
    }
    tilt(flap, 45, 20, .35 * lift, x, y);
    if (t > 19 && t < 33) {
      const s = t - 26;
      shine(24 + s, 16 + Math.round(s / 3), Math.round(4 - Math.abs(s) / 2));
    }
    return canvas;
  };
})();
return galette_16bit;
},
function(){
const speedskiff_16bit = (() => {
  // 水面を駆けるモーターボート　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const hull = { x: -1, y: 8, rows: [
    "...........................KKKKK..........................",
    "......................KKKKKDDDDDK.........................",
    ".....................KDDDDDbbBCDDK........................",
    "....................KDDbdddnnBCbDDK.......................",
    "....................KDDbWWnnnBCbbDDK...................KK.",
    "...KKKKKKK.........KDDbdWWnndBBCbDDK...............KKKKMMK",
    "..KDDDDDDDK........KDDbWWWnnddBCbbDDK...........KKKMMMRRMK",
    ".KDSSSSSSSDK......KDDbdWWnnnddBCdbbDDK......KKKKMMMRRRRMK.",
    "KKBBBBBBBBDKK.....KDDbWWWnndddBCddbbDDK..KKKMMMMRRRRPPRMK.",
    "KKBBBBBBBBDKK....KDDbdWWnnndddBBCddbbDDKKMMMRRRRPPPPPRMMK.",
    "KKBBBBBBBBDKKKKKKDDDbnWWnnndddBBCddbbMMMMRRRRPPPPPPPCCMK..",
    "KKBBBBBBBBMMMMMMMMMMMMMMMMMMMMMMMMMMMMRRRPPPPPPPCCWWWMMK..",
    "KKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPPPPPCCWWWWWWCMK...",
    "KKRRRRRRRRRRPPPPPPPPPPPPPPPPPPPPPPPPPPPPCCWWWWWWWWWCMMK...",
    "KKDBBBBBBDMRPPPPPPPPPPPPPPPPPPPPPPPPCCWWWWWWWWWWWCCCMK....",
    ".KKDDDDDDDMCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCMK.....",
    "..KKKKKKKKMMCWWWWWKKKWWWKKKWWWWWWWWWWWWWWCCCCCCBBMMK......",
    "...KKDDDDDMMCWWWWWKKKWWWKKKWWWWWWWWWWCCCCCCRBBBBMKK.......",
    ".....KDDDDMMMCCCCCCCCCCCCCCCCCCCCCCCCRRRBBBBBBBMK.........",
    ".....KDDSSDMMRRRRRRRRRRRRRRRRRRRRRRRRBBBBBBBBBMK..........",
    ".....KDDSSDMMMRRRRRRRRRRRBWWWWWWWWWBBBBBBBBBBMK...........",
    ".....KDDSSDDMMBBBWWWWWWWWWWWWWWWWWWBBBBBBBBMMK............",
    ".....KDDSSDDDMBBBWWWWWWWWWWBBBBBBBBBBBBBBBMKK.............",
    ".....KDDSSDDDDMBBBBBBBBBBBBBBBBBBBBBBBBBBMK...............",
    "......KDSSDDDKMBBBBBBBBBBBBBMMMMMMMMMMMMMK................",
    "......KDSSDDDKKMMMMMMMMMMMMMKKKKKKKKKKKKK.................",
    "......KDSSDDDK.KKKKKKKKKKKKK..............................",
    "......KDSSDDDK............................................",
    "......KDDDDDK.............................................",
    "......KDDDDDK.............................................",
    "......KDDDKK..............................................",
    ".......KKK................................................"
  ] };

  const prop = { x: 0, y: 30, rows: [
    ".KKKK......",
    "KBBBBK.....",
    "KBCCBBK....",
    "KBCCCBBK...",
    "KBBCCCBK...",
    ".KBBCBBBK..",
    "..KBCSSSK..",
    "...KKSSSKK.",
    "....KSSSBK.",
    ".....KKBBK.",
    ".....KSSBK.",
    "....KBSSBBK",
    "....KBBBBBK",
    "....KBBBKK.",
    ".....KKK..."
  ] };

  const splash = { x: -7, y: 31, rows: [
    "......b.................................",
    ".....bcb................................",
    ".....bccb...........................bbb.",
    ".....bcccbb.....................bbbbcccb",
    ".bbbbbbccccb.........bbbbbbbbbbbccccccb.",
    "bcccddbcccccbbbbbbbbbccccccWWWWddddccb..",
    ".bcccdddddcccccccccdddWWWWWddddddcccb...",
    "..bccccddddddnnnnnnnnnnddddddddccccb....",
    "...bcccccddddnnnnnnnnnnddddddcccbbb.....",
    "....bccccccdddddddddccccccbbbbbb........",
    ".....bbbbbbcccccccccbbbbbb..............",
    "...........bbbbbbbbb...................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 16, 1, 1);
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
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const run = pulse(t, 4, 14, 32, 45);
    const lift = -.14 * run + .024 * Math.sin(4 * a);
    const y = Math.round(Math.sin(3 * a));
    paint(splash, Math.round(2 * Math.cos(a * 3)), 0);
    tilt(hull, 8, 30, lift, 0, y);
    tilt(prop, 6, 37, a * 7, 0, y);
    if (run) for (let i = 0; i < 6; i++) {
      const f = ((t + i * 2) % 12) / 12;
      const x = 6 - Math.round(13 * f);
      const v = 37 - Math.round((6 + i % 3 * 3) * Math.sin(f * Math.PI) * run);
      disk(x, v, 1 + i % 2, "d");
      dot(x, v - 1, "W");
    }
    return canvas;
  };
})();
return speedskiff_16bit;
},
function(){
const oystercap_16bit = (() => {
  // きのこの胞子紋　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", y: "#9b7d71",
    w: "#dec0a1"
  };

  const log = { x: -1, y: 0, rows: [
    ".............KKK.........",
    "............KUUUK........",
    "...........KUUUUUK.......",
    "...KKKKKKKKUUUUUUUK......",
    "..KjUUUUUNVUUUUUUUVK.....",
    ".KULLLLLUUVUUUUUUUVK.....",
    "KULLLLLLLUVVUUUUUVVK.....",
    "KUULLLLLUUUVVUUUVVjK.....",
    "KUUUUUUUUUUUVVVVVjjK.....",
    "KVUUUUUUUUUNVVVVjjjjK....",
    ".KVVUUUUUNVVVjHHjjjjK....",
    ".KjVVVVVVVVVjjHHHjjjK....",
    ".KjHHJVVVJJjjHHHHjjjK....",
    ".KjHHOJJJJJjjHHHHjjjK....",
    ".KjHHOJJJJHjjHHHHjjK.....",
    ".KjHHOJJJJHjjHHHHjjK.....",
    ".KjHHOJJJJHjjHHHHjjK.....",
    ".KjHHOJJJJjjjHHHHjjK.....",
    ".KjHOJJJJJjjHHHHHjjK.....",
    ".KjHOJJJJJjjHHHHHjjK.....",
    ".KjHOJJJJHjjHHHHHjjK.....",
    ".KjHOJJJJHHHHHHHHjjK.....",
    ".KHHOJJJJHHHHHHHjjK......",
    ".KHHJJJJJHHHHHHHjjK......",
    "KjHHJJJJJHHHHHHHjjK......",
    "KjHHJJJJJHHHHHHHjjK......",
    "KjHHJJJJJJHHHHHHjjK......",
    "KjHHHJJJJJHHHHHHjjjK.....",
    "KjHHHJJJJJHHHHHHjjjK.....",
    "KjjHHJJJJjjHHHHHjjjK.....",
    "KjjHHHJJJjjHHHHHjjjK.....",
    ".KjjHHJJJjjjHHHHjjjjK....",
    ".KjjHHJJJJjjHHHHjjjjK....",
    "..KjjHHJJJjjjHHHHjjjK....",
    "..KjjHHJJJJjjHHHHjjjjK...",
    "...KjjHJTJJjjHHHHjjjjK...",
    "...KjjHHTJJjjjHHHHjjjK...",
    "...KjjHHTJJHjjHHHHjjjK...",
    "...KjjHHTJJJjjHHHHjjjjK..",
    "..KjjjHHTJJJjjjHHHHjjjK..",
    "..KjjHHHTJJJHjjHHHHjjjK..",
    "..KjjHHHJJJJHjjjHHHjjjjK.",
    "..KjjHHHJJJHHHjjHHHjjjjK.",
    "..KjUUUHJJJHHjjjHHHHjjjK.",
    "..KLLLUUJJHHHjjHHHHHjjjK.",
    ".KLLLLLUUJHHjjjHHHHHjjjjK",
    "KVULLLUUUVHHjjHHHHHHHjjjK",
    "KVUUUUUUUVHHjjHHHHHHHjjjK",
    "KVVUUUUUVVHHjjHHHHHHHjjK.",
    ".KVVUUUVVHHjjjHHHHHHHHjK.",
    "KjjVVVVVHHHjjHHHHHHHHHK..",
    "KjjjVVVHHHHjjjjjjjjjjjK..",
    "KjjjjjjjjjjjjjjjjjjjjK...",
    ".KKKKKKKKKKKKKKKKKKKK...."
  ] };

  const high = { x: 7, y: 0, rows: [
    "............................KKKKK............",
    "......................KKKKKKyyyyyKK..........",
    "....................KKyyywwwwyyyyyyKK........",
    "..................KKyyywwwwwwwwwwwyyyKK......",
    "................KKyyywwwwFFFFFFFwwwwyyyKK....",
    "..............KKyyywwwwwwFFFFFFFwwwwwwyyyK...",
    "............KKyyywwwIIwwwwwwwwwwwwwwwwwwyyK..",
    "..........KKyyywwwIIIIwwwwwwwwwwwwwwwwwwwyK..",
    "........KKyyywwwIIIIIwwwwwwwwwwwwwwwwwwwwwyK.",
    ".......KyyywwwIIIIIwwwwwwwwwwwwwwwwwwwwwwwyK.",
    "......KyywwwIIIIIwwwwwwwwwyyyyyyyyyywwwwwwwyK",
    "......KywwIIIIIwwwwwyyyyyyyyyyyyyyyyyyyyyyyK.",
    ".....KyywwIIIwwwwyyyyyyyyyyFFyFFyyyyyyyyyyHK.",
    "....KHywwwwwwwyyyyyyyyyFFFFyyFFFFFyyFwyyyHK..",
    "...KHyywwwwwyyyyyyyFyyFFFyyFFFyyyyFwwHHHKK...",
    "...KHywwwwyyyyyFHFFyFFFyyFFyyyFFFwwHHHKK.....",
    "...KyywwyyyyyFHHFyyFFyyyyyywwwwwwHHHKK.......",
    "..KHywyyyyyFFHFFyHHyyyyHHHHHHHHHHHKK.........",
    "..KHyyyyyFFFHFyyyyyyKKKKKKKKKKKKKK...........",
    "..KHyyyyFFHHFyyyyKKK.........................",
    "..KHwyyyFHFyyyyHK............................",
    ".KHwwyyHHFyyyHHK.............................",
    ".KHwwyHFyyyHHHK..............................",
    ".KHwFFFyFFHHHK...............................",
    ".KHwFFFFFHHHK................................",
    "KHwFFFwHHHHK.................................",
    "KHwwHHHHKKK..................................",
    "KHHHKKKK.....................................",
    ".KKK........................................."
  ] };

  const middle = { x: 9, y: 17, rows: [
    "..........................KKKKKK..............",
    ".......................KKKyyyyyyKKKKKK........",
    "....................KKKyyywwwwwwyyyyyyKK......",
    ".................KKKHyyywwwwwwwwwwwwwyyyK.....",
    "................KHyyywwwwwIIIwFFFFFFwwwyyKK...",
    "..............KKyyywwwwIIIIIIwFFFFFFwwwwwyyK..",
    ".............KyywwwIIIIIIIIwwwwwwwwwwwwwwwyyK.",
    "...........KKywwwIIIIIIIwwwwwwwwwwwwwwwwwwwyK.",
    ".........KKywwwwwIIIwwwwwwwwwwwwwwwwwwwwwwwyyK",
    "........KyywwwwwwwwwwwwwwyyyyyywwwwwwwwwwwwwyK",
    ".......KyywwwwwwwwwyyyyyyyyyyyyyyyyywwwwwyyyyK",
    ".......KyywwwwwyyyyyyyyyyyyFFFFyyyyyyyyyyyyHHK",
    "......KyywwwwyyyyyyyyFFFyyFFFFFyyFFyyyyIIHHKK.",
    ".....KHywwwyyyyyFFFyFFFyFFFFFyyFFFFFyyIHHKK...",
    "....KHywwyyyyyyFFyyFFyyFFFFyyFFFFyyyIHHKK.....",
    "....KHyyyyyyyyFFyFFFyFFFyyyFFyyyyIIHHKK.......",
    "...KHyyyyyyyyFFyFFyyFFyyIIyyyHHHHHHKK.........",
    "...KHyyyyyyFFyyFyyFyyyHyyyHHHKKKKKK...........",
    "..KHHIyyyyFFyFFyFyyyyyyKKKKKK.................",
    "..KHHIIIyFFyFyyyyyyHHKK.......................",
    "..KHIIIFFyyIyyyIHHHKK.........................",
    ".KHHIIFFyIyyIIHHHKK...........................",
    ".KHIIIIyIyIIHHHKK.............................",
    "KHHIIIIIIIHHHKK...............................",
    "KHHHHIIIHHHKK.................................",
    ".KKKHHHHHKK...................................",
    "....KKKKK....................................."
  ] };

  const low = { x: 7, y: 34, rows: [
    "...................KKKKKKK............",
    "..............KKKKKHyyyyyyKKKKK.......",
    "............KKyyyyyywwwwwyyyyyHKKK....",
    "..........KKyyyywwwIIIwwwwwwwwyyyHK...",
    "........KKyywwwwIIIIIIwwwwwwwwwwyyHK..",
    "......KKyywwwIIIIIIIwwwwwwwwwwwwwwyK..",
    ".....KHyywwIIIIIIwwwwwwwwwwwwwwwwwwyK.",
    "....KHHywwwIIIwwwwwyyyyyyyyyyyyyyyyyyK",
    "...KHHywwwwwwwwyyyyyyyyyyyyyyyyyyyyyyK",
    "...KHHwwwwwyyyyyyyyyFFyyFFFFFyyyyyyyHK",
    "..KHHwwyyyyyyyFyyFFFyyFFFFFyyyFFFHHKK.",
    "..KHHyyyyyyyFyyFFyyyFFyyyyyFFFFHHKK...",
    ".KHHyyyyyyFyyFyyyyyyyyFFFFFFFHHKK.....",
    ".KHHwyyyFyyFyyyyyFFFHHHHHHHHHKK.......",
    "KHHwwFFyyFyyHHHHHHHHHKKKKKKKK.........",
    ".KHHFFyFFFHHHHKKKKKKK.................",
    "..KHHFFFwHHHKK........................",
    "...KKHwHHHKK..........................",
    ".....KHHKK............................",
    "......KK.............................."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(log);
    paint(high);
    paint(middle);
    paint(low);
    for (let i = 0; i < 8; i++) {
      const j = t - i * 4;
      if (j < 0 || j >= 40) continue;
      const k = j % 20;
      const start = j < 20 ? 15 : 30;
      const x = 22 + (i * 7) % 22 + Math.round(2 * Math.sin(j / 3)) - (j < 20 ? 0 : 4);
      const y = start + Math.round(13 * ((k + 1) / 20) ** 1.4);
      if (k < 16) {
        span(x, y, 2, "G");
        dot(x, y - 1, "Y");
      } else shine(x, y, 2, "Y");
    }
    return canvas;
  };
})();
return oystercap_16bit;
},
function(){
const threadneedle_16bit = (() => {
  // 糸を通す　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980"
  };

  const needle = { x: 1, y: -1, rows: [
    ".........................................KK......",
    ".......................................KKBBKK....",
    ".....................................KKBBBSBBKK..",
    "....................................KBBBSSCCSBBK.",
    "...................................KBBSCCWWCCSBK.",
    "..................................KBBSCCWWWCCCBK.",
    "..................................KBSCCWWWCCCCSBK",
    ".................................KBSSCWWBKKKCSSBK",
    "................................KBBSCCWBK..KCSSBK",
    "...............................KBBSCCCBK...KSSBK.",
    "...............................KBSCCCBK...KBSSBK.",
    "..............................KBSCCWWBK..KBSSBK..",
    ".............................KBSCCWWBK..KBCSBBK..",
    "............................KBSSCWWBK...KCSSBK...",
    "............................KBSCCWBK...KBASBBK...",
    "...........................KBSCCWWBK..KBAABBK....",
    "..........................KBSCCWWWBKKKBAABBK.....",
    ".........................KBSCCWWWCBBBBAABBK......",
    ".........................KSCCWWWCCCCAAABBK.......",
    "........................KBSCWWWCCCCAAABBK........",
    ".......................KBSCCWWCCCCAAABBK.........",
    "......................KBSCCWWWCCCAAABBK..........",
    "......................KSCCWWWCCCAAABBK...........",
    ".....................KBCCWWWCCCCAABBK............",
    "....................KBSCWWWCCCSSSBBK.............",
    "....................KSCWWWCCCSSSBBK..............",
    "...................KSCCWWCCCSSSBBK...............",
    "..................KBCCWWWCCSSBBBK................",
    ".................KBSCWWWCCSSBBKK.................",
    ".................KSCWWWCCSSBBK...................",
    "................KSCWWWCCSSBBK....................",
    "...............KBCWWWCCSSBBK.....................",
    "..............KBSCWWCCSSBBK......................",
    "..............KSCWWWCSSBBK.......................",
    ".............KBCWWWCSSBBK........................",
    "............KBCWWWCSSBBK.........................",
    "............KSCWWCSSBBK..........................",
    "...........KSCCCCSSBBK...........................",
    "..........KBCCCCSSBBK............................",
    ".........KBCCCCSSBBK.............................",
    ".........KSCCCSSBBK..............................",
    "........KSCCCSSBBK...............................",
    ".......KBCCCSBBBK................................",
    ".......KCCCSBBBK.................................",
    "......KSCCSBBBK..................................",
    ".....KSCCSBBBK...................................",
    "....KBCCSBBKK....................................",
    "....KCCSBBK......................................",
    "...KSCSBBK.......................................",
    "..KSCBBBK........................................",
    ".KBCBBBK.........................................",
    ".KSBBBK..........................................",
    "KBBBKK...........................................",
    ".KKK............................................."
  ] };

  const loop = { x: 0, y: 6, rows: [
    "...........KKKKK.......................",
    "........KKKRRRRRKKK....................",
    "......KKRRRPPPPPRRRKK..................",
    ".....KRRPPPMMMMMPPPRRK.................",
    "....KRRPMMMMMMMMMMMPRRK................",
    "...KRRPMMMMKKKKKMMMMPRRK...............",
    "..KRRPMMMKK.....KKMMMPRRK..............",
    "..KRPMMMK.........KMMMPRK..............",
    ".KRPMMMK...........KMMMPRK.............",
    ".KRPMMMK...........KMMMPRK.............",
    ".KRPMMK.............KMMPRK.............",
    "KRPMMMK.............KMMMPRK............",
    "KRPMMK...............KKKKK.............",
    "KRPMMK.................................",
    "KRPMMK.................................",
    "KRPMMK.................................",
    "KMRPMK.................................",
    ".KRPMMK................................",
    ".KRPMMK................................",
    ".KMRPMMK...............................",
    "..KRRPMK...........K.KKKKKKK...........",
    "..KMRRPMK........KKMKRRPRMMMK..........",
    "...KMRRPMKK.....KRRRRRRRPPRMMK.........",
    "...KMMRRPPPKKKKKPRRRRRMMRRPRMMKK.......",
    "....KMMMRRRPPPPPRMMMMMMMMMRPPRMMKK.....",
    ".....KKMMMMRRRRRMMMMMMMMMMMRRPPRMMK....",
    ".......KMMMMMMMMMMMKKKKKKKMMMRRPRMMKK..",
    "........KKKMMMMMKKK.......KMMMMRRRRMMK.",
    "...........KKKKK...........KKMMMRRRRMMK",
    ".............................KKMMMRRMMK",
    "...............................KMMMMMMK",
    "................................KKMMMMK",
    "..................................KKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 10, 1, 1);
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
    const t = frame % 72;
    const pull = pulse(t, 5, 36, 48, 68);
    const through = Math.max(0, (pull - .45) / .55);
    const finish = Math.min(1, pull / .45);
    let x = 23, y = 15;
    const path = [[x, y]];
    for (let i = 1; i <= 22; i++) {
      const f = i / 22;
      path.push([Math.round(23 + f * (7 + 11 * finish)), Math.round(15 - (3 + finish * 2) * f - Math.sin(f * 3.14) * 4)]);
    }
    for (const [c, w] of [["K", 5], ["M", 4], ["R", 3], ["P", 1]]) {
      for (let i = 1; i < path.length; i++) stroke(...path[i - 1], ...path[i], w, c);
    }
    paint(loop);
    paint(needle);
    if (through) {
      for (const [c, w] of [["K", 5], ["M", 4], ["R", 3], ["P", 1]]) {
        for (let i = 0; i < Math.round(14 * through); i++) {
          const a = i / 14;
          const b = (i + 1) / 14;
          stroke(40 + i, 10 + Math.round(15 * a + 3 * Math.sin(4 * a)),
            41 + i, 10 + Math.round(15 * b + 3 * Math.sin(4 * b)), w, c);
        }
      }
      if (through < .36) shine(40, 10, 3);
    }
    return canvas;
  };
})();
return threadneedle_16bit;
},
function(){
const guardstack_16bit = (() => {
  // 防御を重ねる　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const barrier = { x: 8, y: 11, rows: [
    "..................K..................",
    "................KKaKK................",
    "..............KKaaaaaKK..............",
    ".............KaaaabaaaaK.............",
    "...........KKaaabbnbbaaaKK...........",
    ".........KKaaabbnnnnnbbaaaKK.........",
    ".......KKaaaabbnnnnnnnbbaaaaKK.......",
    "......KaaaabbnWWnnnnnnnnbbaaaaK......",
    "....KKaaabbbWWWWnnnnnnnnnbbbaaaKK....",
    "..KKaaaabbWWWWWnnnannnnnnnnbbaaaaKK..",
    ".KaaaabbnWWWWnnnaaaaannnnnnnnbbaaaaK.",
    "KaaabbbWWWWnnnaaaanaaaannnnnnnbbbaaaK",
    "KaabbWWWWWnnnaaannnnnaaannnnnnnnbbaaK",
    "KaabWWWWnnnaaaannnAnnnaaaannnnnnnbaaK",
    "KaabWWnnnaaaannnWWAAAnnnaaaannnncbaaK",
    "KaabdddnaaannnnWWWAAAAnnnnaaancccbaaK",
    "KaabddddaannnWWWWWAAAAAAnnnaaccccbaaK",
    "KaabWWddaannWWWWWWAAAAAAAnnaaccccbaaK",
    "KaabWWddaannWWWWWWAAAAAAAnnaaccccbaaK",
    "KaabWWddaannWWWWWWAAAAAAAnnaaccccbaaK",
    "KaabWWddaannWWWWWWAAAAAAAnnaaccccbaaK",
    "KaabWWddaannWWWWWWAAAAAAAnnaaccccbaaK",
    "KaabWWddaannWWWWWWAAAAAAAnnaaccccbaaK",
    "KaabddddaannWWWWWWAAAAAAAnnaaccccbaaK",
    "KaabddddaannWWWWWWAAAAAAAnnaaccccbaaK",
    "KaabddddaannnWWWWWAAAAAAnnnaaccccbaaK",
    "KaabddddaaannnnWWWAAAAnnnnaaabcccbaaK",
    "KaabdddddaaaannnWWAAAnnnaaaabbbbcbaaK",
    "KaabdddddddaaannnnAnnnnaaabbbbbbbbaaK",
    "KaabbddddddddaaannnnnaaabbbbbbbbbbaaK",
    "KaaabbbdddddddaaaanaaaabbbbbbbbbbaaaK",
    ".KaaaabbddddddddaaaaabbbbbbbbbbaaaaK.",
    "..KKaaaabbddddddddabbbbbbbbbbaaaaKK..",
    "....KKaaabbdddddddbbbbbbbbbbaaaKK....",
    "......KaaaabbdddddbbbbbbbbaaaaK......",
    ".......KKaaaabbdddbbbbbbaaaaKK.......",
    ".........KKaaabbddbbbbbaaaKK.........",
    "...........KKaaabbbbbaaaKK...........",
    ".............KaaaabaaaaK.............",
    "..............KKaaaaaKK..............",
    "................KKaKK................",
    "..................K.................."
  ] };

  const stone = { x: -6, y: -6, rows: [
    "......KK.....",
    "....KKMMK....",
    "..KKMMMRMKK..",
    ".KMMMRPPRRMK.",
    ".KMRWWPPRRRMK",
    ".KMPWWPRRRRMK",
    "KMRPPRRRRRRMK",
    "KMRRRRRRRRMK.",
    "KMMRRRRRRRMK.",
    ".KMMMRRRMMMK.",
    "..KKMMMMMMK..",
    "....KKMMKK...",
    "......KK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 17, 1, 1);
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
    const phase = (t + 25) % 64;
    paint(barrier);
    for (let j = 0; j < 2; j++) {
      const f = pulse(phase, 3 + j * 9, 10 + j * 9, 54 - j * 6, 61 - j * 6);
      const points = [[26, 9], [46, 20], [46, 43], [26, 54], [6, 43], [6, 20], [26, 9]]
        .map(([x, y]) => [x + 4 * j * Math.sign(x - 26), y + 4 * j * Math.sign(y - 31)]);
      for (const [color, width] of [["K", 5], ["O", 4], ["G", 3], ["Y", 1]]) {
        for (let i = 0; i < f * 6; i++) {
          const [x, y] = points[i], [u, v] = points[i + 1], k = Math.min(1, f * 6 - i);
          stroke(x, y, x + Math.round((u - x) * k), y + Math.round((v - y) * k), width, color);
        }
      }
    }
    if (phase >= 18 && phase < 48) {
      const f = (phase - 18) / 30;
      const x = 2 + Math.round(38 * f);
      const y = Math.round(f < .5 ? 1 + 2 * (f * 2) ** 2 : 3 - 5 * Math.sin((f - .5) * 5));
      const scale = pulse(phase, 17, 21, 43, 48);
      stretch(stone, 0, 0, scale, scale, x, y);
      if (phase > 30 && phase < 38) shine(22, 7, 6 - Math.abs(34 - phase));
    }
    return canvas;
  };
})();
return guardstack_16bit;
},
function(){
const lineheight_16bit = (() => {
  // 行間の調整　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const page = { x: 10, y: -2, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..........",
    ".KKKBCCCCCCCCCCCCCCCCCCCCCCCACBBKKK.........",
    "KKKBCCWWWWWWWWWWWWWWWWWWWWWSCACBBKKK........",
    "KKBCCWCCWWWWWWWWWWWWWWWWWWWSCCACBBKKK.......",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWSCCCACBBKKK......",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWSCCCCACBBKKK.....",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWACCCCCACBBKKK....",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWSAACCCCCAABBKKK...",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWSAACCCCCCAABBKKK..",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWSAACCCCCCCAABBKKK.",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWSAACCCCCCCCAABBKKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWSSACCCCCCCCCAABBKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWSSAAAAAAAAAAAABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWSSSSSSSSSSSCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCABKK",
    "KKBCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCABKK",
    "KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCABKK",
    "KKBCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAABKK",
    "KKBACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAABKK",
    "KKBAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAABBKK",
    "KKKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBKKK",
    ".KKKBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBKKK.",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const tip = { x: -1, y: -11, rows: [
    "..........K..........",
    ".........KaK.........",
    "........KacaK........",
    ".......KacdcaK.......",
    "......KacdddcaK......",
    ".....KacddnndcaK.....",
    ".....KcddnnnddcaK....",
    "....KacdnnnddddaK....",
    "...KacdnnndddddcaK...",
    "..KacdnnndddddddcaK..",
    ".KacdnnndddddddddcaK.",
    "KacddnndddddddddddcaK",
    "KacccccccccccccccccaK",
    "KacccccccccccccccccaK",
    "KaaaaaaaaaaaaaaaaaaaK",
    ".KKKKKKKKKKKKKKKKKKK."
  ] };

  const rule = { x: 22, y: 24, rows: [
    ".aSSSSSSSSSSSSSSSSSbba.",
    "abbbbbbbbbbbbbbbbbbbbba",
    "aabbbbbbbbbbbbbbbbbbbaa",
    "aaaaaaaaaaaaaaaaaaaaaaa",
    ".aaaaaaaaaaaaaaaaaaaaa."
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
    const t = frame % 56;
    const delta = Math.round(12 - 4 * Math.cos(t * Math.PI / 28));
    paint(page);
    for (const y of [-delta, 0, delta]) paint(rule, 0, y);
    stroke(9, 28 - delta, 9, 24 + delta, 9, "K");
    stroke(9, 28 - delta, 9, 24 + delta, 7, "b");
    stroke(8, 28 - delta, 8, 24 + delta, 4, "c");
    stroke(7, 28 - delta, 7, 24 + delta, 2, "d");
    paint(tip, 0, 27 - delta);
    tilt(tip, 9, 0, Math.PI, 0, 25 + delta);
    return canvas;
  };
})();
return lineheight_16bit;
}
]);
