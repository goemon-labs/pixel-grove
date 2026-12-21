window.pixelBatch("691-16bit",[
function(){
const candymaker_16bit = (() => {
  // あめ細工師　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", G: "#ffbf2f",
    I: "#ffdf9e", F: "#fff2ce", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", p: "#ff90b5", u: "#ffcedc",
    s: "#f39964", t: "#ffdab3"
  };

  const artisan = { x: -4, y: -2, rows: [
    ".....................KKK..............................",
    ".................KKKKHHHKK............................",
    ".............KKKKHHHHHHHHHKKK.........................",
    "..........KKKjHHHHHHJJJHHHHHHKK.......................",
    ".........KjjjHHHHJJJJJJJJJJHHHHKK.....................",
    "........KjjjHHJJJOOJJJJJJJJJJHHHHK....................",
    ".......KjjHHJJJJOOOJJJJJJJJHHHHHHHK...................",
    "......KjjHHJJJJOOOJJJJJJJHHHHHHHHHKK..................",
    ".....KjjHHHJJJOOOHHHHHHHHMMMMMMMMMMMKK................",
    "....KjjHHHJJJMMMMMMMMMMMMRRWWRRRRRRRRRK...............",
    "...KRRRHHJJMMWWRRRRRCCRRRRRWWWWRRRRRRRK...............",
    "..KPPPRRMMMRRWWWWRRRCCCCRRRRWWWWRRRRRRK...............",
    ".KPPPPPRRRRRRRWWWWRRRCCCCRRMMMWWMMMMMMK...............",
    "KMRPPPRRRMRRRRRMWWMMMMMCCMMMMMMMMMMMMMK...............",
    "KMRRRRRRRMWRRMMMMMMMMMMMMMMHtHHHHHHHHK................",
    "KMMRRRRRMMWWMMHHHHHHHHHHHHHtttHHHHHHK.................",
    ".KMMRRRMMMWWHHHHHHHHtHHHHHHttttHHHttK.................",
    "..KMMMMMMHHHHHHHHHHtttHHHHttttttHKKtK.................",
    "..KDMMMHtttHHHHHHHttKKKtHtttttttKWWKtK................",
    "...KjHHtttttHHHHHttKKWWKttttttttKWWKtK................",
    "...KjjtttstttHHHtttKKWWKttttttttKKKKtK................",
    "...KDtttssstttHttttKKKKKttttttttKKKKtK................",
    "....KttsssssttHttttKKKKKttttttttKHHKtK................",
    "....KtttssstttHttttKHHHKtttttttttKKtK.................",
    ".....KtttstttHttPPPtKKKtttttttttttttK.................",
    "......KtttttHHPPPPPPPtttttHHHttttttK...........KKK....",
    ".......KtttjsHstPPPttttttHHHHHttttsK..........KHHHK...",
    "........KDDDDsssttttttttttHHHttttsK...........KIHHK...",
    ".......KKbbbbbssstttttttttttttttsbK...........KIHHK...",
    "......KcdddcccbDssstttttttttttsWWbbK..........KIHHK...",
    ".....KcdddddcccbCssssstttttsssWWaaaaK.........KIHHK...",
    ".....KdddddddccbbCCaassssscccWWWaaaaK.........KIHHK...",
    "....KccdddddccccbCCCaaccccccWWWaaaaaK.........KIHHK...",
    "....KcccdddcccccbaCCCaacccccWWaaaabaK.........KIHHK...",
    "....KcccccccccccbaaCCCaccccWWWaaaabaK.........KIHHK...",
    "....KacccccccccbbaaaCCaacccWWaaaacbaKKKK......KIHHK...",
    ".....KcccccccccbaaaaCCCaacWWWaaaaacccaaKKK....KIHHK...",
    ".....KacccccccbaaaaaaCCCaWWWaaaaaacccccaaKKK.KKIHHK...",
    "......KaabbbbbaaaaaaaaCCCWWaaaaaaacccccccaaKKtttssK...",
    ".......KaaaaaaaaaaaaaaaCWWWaaaacaaacccccccctFFFFFtsK..",
    ".......KaMaaaMMMMMMMMMMMMMMMMMMMaaaaacccccttFFFFFttsK.",
    ".......KaMRRRRRRRRRRRRRRRRRRRRRRaaaaaaacccttFFFFFttsHK",
    ".......KaMRRRRRRRRRRRRIIIIRRRRRRKKaaaaaaactttttttttsHK",
    "........KMMMMMMMMMMMMMIIIIMMMMMMMMKKaaaaaaHtttttttsHHK",
    "........KMMMMMMMMMMMMMIIIIMMMMMMMMMMKKaaaaaHHtttssHHK.",
    ".........KKabbbbbbbbbbbbbbbbbbbbaKKKKKKKKaaaHHHHHHHK..",
    ".........KKBaaaaaaaaaaaaaaaaaaaaDKK...KKKKKaaaHHHHKK..",
    ".........KKBBBBBBBBDKKKKBBBBBBBBDKK......KKKKKKIHHKK..",
    ".........KKBBBBBBBBDKKKKBBBBBBBBDKKK.......KKKKIHHK...",
    ".........KHHHHHHHHHHHKKKDHHHHHHHHHHHK.........KHHHK...",
    "........KHJJJJJJJJJJHHKKHJJJJJJJJJJHHK........KHHHK...",
    ".......KDJJJJJJJJJJJJHDDJJJJJJJJJJJJHDK.......KHHHK...",
    ".......KDHJJJJJJJJJJHHDDHJJJJJJJJJJHHDK........KKK....",
    "........KDHHHHHHHHHHHDKKDHHHHHHHHHHHDK................",
    ".........KDDDDDDDDDDDK..KDDDDDDDDDDDK.................",
    "..........KKKKKKKKKKK....KKKKKKKKKKK.................."
  ] };

  const sugar = { x: 34, y: 12, rows: [
    ".......KKKKKK........",
    ".....KKCCCCCAKK......",
    "....KCCCWWWCCCAKK....",
    "...KCWWWWWWWWWCAAK...",
    "..KCWWWWWWWWWWWCASK..",
    ".KCWWWWWWWWWWWWWCAK..",
    ".KCWWWWWWWWWWWWWCAAK.",
    ".KCWWWWWWWWWWWWWCAAK.",
    "KSWWWWWWWWWWWWWWWAASK",
    "KSWWWWWWWWWWWWWWWAASK",
    "KSWWWWWWWWWWWWWWWAASK",
    "KSCWWWWWWWWWWWWWCAASK",
    "KSAWWWWWWWWWWWWWAAASK",
    ".KSWWWWWWWWWWWWWAASK.",
    ".KSSWWWWWWWWWWWAASSK.",
    "..KSAWWWWWWWWWAAASK..",
    "..KSSSAAWWWAAAASSSK..",
    "...KSSSSAAAAASSSSK...",
    "....KKSSSSSSSSSKK....",
    "......KKSSSSSKK......",
    "........KKKKK........"
  ] };

  const ears = { x: 34, y: -1, rows: [
    "................KK...",
    "..............KKBBK..",
    "..KKKKK.....KKBBBWK..",
    ".KBBBBBK...KBBBWWWBK.",
    ".KBWWWBK...KBWWWWWWK.",
    ".KBWWWBBK..KBWWWWWWBK",
    "KBBWWWWBK.KBBWWuuWWBK",
    "KBWWuuWBBKKBWWWuuWWBK",
    "KBWWuuWWBKKBWWuuuWBK.",
    "KBWWuuuWBKKBWWuuWWBK.",
    ".KBWWuuWWBKBWWuuWBBK.",
    ".KBWWuuuWBBWWuuuWBK..",
    "..KBWWuuWBBWWuuWWBK..",
    "..KBWWuuWWBWWuuWBBK..",
    "...KBWuuuWBWuuuWBK...",
    "...KBWWuuWWWuuWWBK...",
    "...KBBWuuWWWuuWBK....",
    "....KBWWWWWWWWWBK....",
    "....KBBWWWWWWWBBK....",
    ".....KBWWWWWWWBK.....",
    ".....KBBBBBBBBBK.....",
    "......KKKKKKKKK......"
  ] };

  const snout = { x: 37, y: 19, rows: [
    ".............KKK....",
    "............KCCCK...",
    "...........KWWWCCK..",
    "..........KWWWWWCpK.",
    ".........KSCWWWCpppK",
    "...KKK...KSCCCCCCpSK",
    ".KKPPPKK.KSSCCCCCSSK",
    "KPPPPPPPK.KSSCCCSSK.",
    ".KKPPPKK...KSSSSSK..",
    "...KKK......KSSSK...",
    ".............KKK...."
  ] };

  const scissors = { x: 10, y: 24, rows: [
    ".........KKK.............",
    ".......KKMMMKK...........",
    "......KMMRRRMMK..........",
    ".....KMRRKKKRRMK.........",
    ".....KMRK...KRMK.........",
    "....KMRK.....KRMK........",
    "....KMRK.....KRMKKKKKKKK.",
    "..KKKsssKK..KBBBBBBBBBBBK",
    ".KtttttttsK.KBBBBBBBBBBBK",
    ".KtFFFFFtssKRBBBBBBBBBBBK",
    "KttFFFFFttsMMMKKKBBBBBBK.",
    "KttFFFFFttsHRRMMBBBBBBK..",
    "KtttttttttsHKKRBBBBBBK...",
    "KHtttttttssHKKBBBBBKK....",
    ".KtttttttsHK.KBBBBK......",
    ".KHHHsssHHHK.KBBBMK......",
    "..KHHHHHHHK...KKRMK......",
    "...KKHHHMRK...KRMK.......",
    ".....KKKMRRKKKRRMK.......",
    "........KMMRRRMMK........",
    ".........KKMMMKK.........",
    "...........KKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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
    const k = (t + 43) % 72;
    const long = pulse(k, 12, 29, 55, 64);
    const snip = pulse(k, 3, 11, 19, 32);
    const x = Math.round(6 * snip), y = -Math.round(10 * snip);
    paint(artisan);
    paint(sugar);
    if (long > 0) stretch(ears, 43, 18, 1, long);
    if (long > .6) paint(snout);
    if (k >= 33 && k < 60) {
      disk(48, 20, 2, "E");
      dot(48, 19, "W");
    }
    stroke(7, 33, 16 + x, 36 + y, 8, "K");
    stroke(7, 33, 16 + x, 36 + y, 6, "b");
    stroke(7, 32, 16 + x, 35 + y, 3, "c");
    paint(scissors, x, y);
    for (const side of [-1,1]) {
      const u = 36 + x, v = 25 + y + side * Math.round((1 - snip) * 5);
      stroke(31 + x, 32 + y, u, v, 3, "D");
      stroke(31 + x, 32 + y, u, v, 1, "W");
    }
    disk(31 + x, 32 + y, 2, "G");
    return canvas;
  };
})();
return candymaker_16bit;
},
function(){
const onionsoldier_16bit = (() => {
  // 鍋かぶりのタマネギ兵　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    V: "#154336", U: "#4db349", L: "#adec55", r: "#de4180"
  };

  const onion = { x: 4, y: 14, rows: [
    "..................KKKKKK.................",
    "..............KKKKTTTTTOKKKK.............",
    "............KKTTTTTTTGTTTTTOKK...........",
    "...........KTTTTTTTGGGGTTTTTTOKK.........",
    ".........KKTTTTTTTGGGGGGGTTTTTOOK........",
    "........KTTTTTTTGGGIGGGGGGTTTTTTOK.......",
    ".......KTTTTTTTGGIIIGGGGGGGTTTTTTOK......",
    "......KTTTTTTGGGIIIGGGYGGGGGGTTTTTOK.....",
    "......KTTTTTGGGGIIIGGGYYGGGGOGTTTTOOK....",
    ".....KTTTTTTGGGIIIIGGYYYGGGGOGGTTTTOHK...",
    ".....KTTTTTGGGIIIIGGGYYYYGGGGOGTTTTOOK...",
    "....KTTTTTTGGGIIIIGGGYYYYYGGGOGGTTTTOOK..",
    "....KTTTTTGGGIIIIGGGYYYYYYGGGGOGGTTTOOK..",
    "...KHTTTTTGGIIIIIGGGYYYYYYYGGGOGKKKTOOHK.",
    "...KTTTTTGGGIIIIIGGKKKYYYYYGGGOKKWWKTOHK.",
    "...KTTTTTGGIIIIIGGKKWWKYYYYYGGGKKWWKTOOK.",
    "..KHTTTTGGGIIIIIGGKKWWKYYYYYGGGKKKKKTOOHK",
    "..KHTOOOOOGIIIIIGGKKKKKYYYYYGGGKKKKKTOOHK",
    "..KGYYYGGGOIIIIIGGKKKKKYYYYYGGGKHHHKTOOHK",
    ".KGYYYYYGGGOIIIIIGKHHHKYYYYYGGGGKKKTOOOHK",
    ".KYYYYYYYGGOOIIPPPYKKKYYYYYYGGGGOGPPPOHHK",
    "KGGYYYYYGGGGOPPPPPPPYYYYYYMMGGGOGPPPPPHK.",
    "KGGGYYYGGGGGOHIPPPGYYYYYYMMMMGGOGTPPPOHK.",
    "KGGGGGGGGGGGOHIIIGGYYYYYMMrrrMOGTTTOOOHK.",
    "KHGGGGGGGGGOOHIIIGGYYYYYYrrrrrOGTTOOOHK..",
    ".KGGGGGGGGGOHIIIIIGYYYYYYYrrrOGGTTOOHHK..",
    ".KHGGGGGGGOHHGGIIIGYYYYYYYYYGOGTTOOOHK...",
    "..KHHOOOOOHHGGGGGIGGYYYYYYYGOGGTOOOHHK...",
    "...KHHHHHHHTTTGGGGGGYYYYYGGGOGOOOOHHK....",
    "....KKHHHHOOTTTGGGGGYYYGGGGGTOOOOHHHK....",
    "....KJJOOHHOOOTTTGGGYGGGGGGOOOOOHHJJHK...",
    "....KJJOOOOHHOOOOOTTTGGGGOOOOOHHJJJJHDK..",
    "....KJJJJJJJHHHOOOOOOOOOOOOOHHHJJJJJHDK..",
    "....KDJJJJJJJJJHHHHOOOOOHHHHJJJJJJJHDDK..",
    ".....KDJJJJJJJJJHDDHHHHHDJJJJJJJJJHDDK...",
    "......KDDDHHHHHDDDKKKKKKKDDDHHHHHDDDK....",
    ".......KDDDDDDDDDK.......KDDDDDDDDDK.....",
    "........KKDDDDDKK.........KKDDDDDKK......",
    "..........KKKKK.............KKKKK........"
  ] };

  const helmet = { x: -1, y: -1, rows: [
    "...................................KKK..........",
    "...............................KKKKVVVK.........",
    ".............KKKK.............KVVVVUUVK.........",
    "............KVVVVKKKKK.......KVVUULLVK..........",
    ".............KVUUUVVVVK......KVUULLLVK..........",
    ".............KVVUUUUUVVK....KVVULLLVVK..........",
    "..............KVVUUUUUVK....KVULLLVVK...........",
    "..............KVVUUUUUUVK..KVVLLLVVVK...........",
    "...............KVVUUUUUVVK.KVULLVVVK............",
    "................KVVUUUUUVVKVUUUUVVK.............",
    ".................KKVUUUUUVKVUUUVVK..............",
    "..............KKKKKKVUUUUUVUUUUVKKKKKKK.........",
    ".............KBBBBBBBBBBBBBBBBBBBBBBBBBK........",
    "............KBWWWWWWWWWWWWCCCCCCCCCCCCCBK.......",
    "...........KBAAAAAAAAAWWWWWAAAAAAAAAAAABBK......",
    "..KKKKKKKKKBAABBBBCCCCWWWWWAAAAAAAAAAAAABBK.....",
    ".KDBBBBBBBBBBBAAABCCCCWWWWWAAAAAAAAAAAAAABBK....",
    "KDBSSSSSSSSSSCWWAACCCCWWWWWAAAAAAAAAAAAAAABDK...",
    "KDSSSSSSSSSSDCWWAADCCCWWWWWAAAAAAAAAAAAAAABDK...",
    "KDBSSSSSSSSSDCCCAADCCCWWWWWAAAAAAAAAAAAAAABDK...",
    "KDDBBBBBBBBBDDAAADDCCCWWWWWAAAAAAAAAAAAAAABDK...",
    ".KDDDDDDDDDDDDDDDDCCCCWWWWWAAAAAAAAAAAAAABBDK...",
    "..KKKKKKKKDBAADDDBCCCCWWWWWAAAAAAAAAAAAABBDK....",
    ".........KKDBABBBBCCCCWWWWWAAAAAAAAAAAABBDKKK...",
    "........KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK..",
    ".......KBWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCBK.",
    "......KDBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBDK",
    ".......KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK.",
    "........KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const spoon = { x: 37, y: 1, rows: [
    "..........KKKK......",
    ".........KOOOJKK....",
    "........KOOOOOJJK...",
    ".......KOTTTJJJJHK..",
    "......KOTTTJOOOJJK..",
    "......KTTTJOOOOOJHK.",
    ".....KOTTTJOOOOOJJK.",
    ".....KOTTJOOOOOOOJK.",
    ".....KOOTJOOOOOOOJHK",
    ".....KOOOJOOOOOOOJHK",
    ".....KOOOJJOOOOOJJHK",
    ".....KHOOJJOOOOOJJHK",
    ".....KHOOOJJOOOJJJHK",
    "......KHOOJJJJJJJHK.",
    "......KHJOOJJJJJJHK.",
    "......KHHJOOJJJJHHK.",
    ".......KHJJJJJJJHK..",
    ".......KHHHJJJHHHK..",
    "........KHHHHHHHK...",
    "........KTTHHHKK....",
    ".......KTTTTHHK.....",
    ".......KTTTTHK......",
    "......KTTTTHHK......",
    "......KTTTTHHK......",
    "......KTTTHHK.......",
    ".....KTTTTHHK.......",
    ".....KTTTTHK........",
    "..KKKOOOTHHK........",
    ".KGGGGGGGOHK........",
    ".KGYYYYYGOOK........",
    "KGGYYYYYGGOK........",
    "KGGYYYYYGGOHK.......",
    "KGGGGGGGGGOHK.......",
    "KHGGGGGGGOOHK.......",
    ".KGGGGGGGOHK........",
    ".KHHHOOOHHHK........",
    "..KHHHHHHHK.........",
    "...KKHHHKK..........",
    ".....KKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 21, 1, 1);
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
    const t = frame % 54;
    const jump = pulse(t, 7, 16, 18, 28);
    const y = -Math.round(8 * Math.sin(jump * Math.PI / 2));
    const raise = pulse(t, 2, 11, 21, 36);
    const slip = pulse(t, 25, 30, 40, 51);
    paint(onion, 0, y);
    tilt(helmet, 24, 23, .32 * slip, 0, y + Math.round(3 * slip - jump));
    tilt(spoon, 42, 33, .39 - .57 * raise, 0, y - Math.round(4 * raise));
    return canvas;
  };
})();
return onionsoldier_16bit;
},
function(){
const glidinglizard_16bit = (() => {
  // 帆を広げるトビトカゲ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", H: "#733828",
    J: "#aa5128", G: "#ffbf2f", Y: "#fff28a", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", o: "#ff6b22"
  };

  const lizard = { x: -1, y: 11, rows: [
    "...........................................KKKKK...........",
    ".........................................KKNNNNNK..........",
    "........................................KULLLUUUNK.........",
    ".......................................KULLLLLUUUNK........",
    ".......................................KLLLLLKKKUNNKK......",
    "......................................KUULLLKKWWKUNVVK.....",
    "......................................KUUULLKKWWKUNVUVK....",
    "................................KKKKKKKUUUUUKKKKKUNVUUVKK..",
    "............................KKKKUUUUUUUVUUUUKKKKKNNVUVUUVK.",
    "..........................KKUUUULLLLLLLUUUUUKHHHKNVUVVVUUVK",
    ".........................KUULLLLLLLLLLLVVUUUUKKKNVVUUVUUUVK",
    "........................KUULLLLLLLLLNNNVUVVNNNNNVVUUUDDDUK.",
    ".......................KUULLLLNNNLLNNNVUUUVVVVVVVUDDDYYYVK.",
    "......................KNUUULLNNNNNLLNNVUUUUUVVVYYYYYYYYUK..",
    "....................KKVNUUUULLNNNLLLLLLVUUUYYYYYYYYYYYYVK..",
    "...................KVUUNNUUUUUUULLLLLLLUUVUUYYYYYYYYVVKK...",
    ".................KKVUULLNNUUUUUUUUUUUUUUUUVVUYYYVVKKKK.....",
    "................KVUUULLLLNNNUUUUUUUUUUUUUUUNVVKKKK.........",
    "...............KVUULLLLUUUNNNNNNUUUUUUUNNNNNNK.............",
    ".............KKVUULLLLUVVVVVNNNNNNNNNNNNNNNKK..............",
    "............KVUULLLLUVVKKKKKKKKKNNNNNNNKKKK................",
    "...........KVULLLLLVVKK.........KKKKKKK....................",
    ".........KKVULLLLUVKK......................................",
    ".KKKKKKKKVUUULLUVVK........................................",
    "KVVVVVUUUUUUUUUVKK.........................................",
    ".KUUUUUUUUUUUVVK...........................................",
    "..KVVVUUUUUVVKK............................................",
    "...KKVVVVVVKK..............................................",
    ".....KKKKKK................................................"
  ] };

  const far = { x: 17, y: 4, rows: [
    "................KK.......",
    "............KKKKHHK......",
    ".........KKKHHHooHK......",
    ".....KKKKHHHooHHoHHK.....",
    "...KKHHHHoGoooHHooHK.....",
    "..KHHHoooGGoooHHooHHK....",
    "..KHoooGGGGoooHHoGGHK....",
    "..KHooGGGGGoooHHoGGHHK...",
    ".KHooGGGGGGGooHHoGGoHK...",
    ".KHooGGGGGGGooHHoGGoHK...",
    ".KHooGGGGGGGooHHoGGooHK..",
    ".KooooGGGGGGooHHoGGGoHK..",
    "KHooooGGGGGGooHHooGGooHK.",
    "KHooooGGGGGGooHHooGGooHK.",
    "KHHoooGGGGGGooHHooGGoooHK",
    ".KHoooGGGGGGooHHooGGoooHK",
    ".KHHooGGGGGGGoHHooGGooHK.",
    "..KHoooGGGGGGoHHooGGoHHK.",
    "..KHHooGGGGGGoHHooooHHK..",
    "...KHooGGGGGGoHHoHHHHK...",
    "...KHHoGGGoooHHHHHKKK....",
    "....KHoooHHHHKKKKK.......",
    "....KHHHKKKKK............",
    ".....KKK................."
  ] };

  const near = { x: 15, y: 24, rows: [
    "....................KKK........",
    "...............KKKKKHHHK.......",
    "..........KKKKKHHHHoooHHK......",
    ".......KKKHHHHHooooooooHK......",
    "......KHHHHoooooooGooooHHK.....",
    ".....KHHooGGGGGJJoGGooooHK.....",
    ".....KHoooGGGGGJJoGGGGooHHK....",
    "....KHHooGGGYYGJJoGGGGGooHK....",
    "....KHoooGGYYYGJJooGGGGGooHK...",
    "...KHHooGGGYYGGJJJoGGGGGooHK...",
    "...KHoooGGYYYGGoJJoGGGGGGooHK..",
    "..KHooooGYYYGGGoJJoGGGGGGooHK..",
    "..KHoooGGYYGGGooJJoGGGGGGGooHK.",
    ".KHooooGYYYGGGooJJoGGGGGGGooHK.",
    ".KHooooYYYGGGGooJJoGGGGGGGGooHK",
    "KHooooGYYGGGGGooJJoGGGGGGGGoHHK",
    "KHooooYYYGGGGoooJJooGGGGGGoHHK.",
    "KHHooGYYGGGGGoooJJJoGGGGoHHHK..",
    ".KHooGGGGGGGGooooJJoGGGoHHKK...",
    ".KHoooGGGGGGGooooJJoGoHHHK.....",
    ".KHHHoooGGGGoooooJJoHHHKK......",
    "..KKHHHHooGGoooooJJHKKK........",
    "....KKKKHHHHoooHHHKK...........",
    "........KKKKHHHKKK.............",
    "............KKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 14, 1, 1);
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
    const glide = pulse((t + 28) % 60, 5, 21, 41, 56);
    const x = Math.round(4 * glide);
    const y = -Math.round(3 * Math.sin(t * Math.PI / 30));
    const s = .19 + .81 * glide;
    stretch(far, 28, 23, 1, s, x, y);
    stretch(near, 28, 27, 1, s, x, y);
    for (const dir of [-1, 1]) {
      if (dir === 1) paint(lizard, x, y);
      for (const [joint, side] of [[24, -1], [39, 1]]) {
        const ux = joint + x + side * Math.round(5 + 4 * glide);
        const vy = 25 + y + dir * Math.round(6 + 10 * glide);
        stroke(joint + x, 25 + y, ux, vy, 5, "V");
        stroke(joint + x, 25 + y, ux, vy, 3, "U");
        disk(ux, vy, 2, "N");
        for (const d of [-2,0,2]) stroke(ux, vy, ux + d, vy + 3 * dir, 1, "L");
      }
    }
    return canvas;
  };
})();
return glidinglizard_16bit;
},
function(){
const dowsingrod_16bit = (() => {
  // 探水のＹ字枝　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", Q: "#0b5263", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const fork = { x: -3, y: -3, rows: [
    ".................................................KKKKK.....",
    "...............................................KKcccccK....",
    "..............................................KdnnndddcK...",
    ".............................................KdnnnnndddcK..",
    "............................................KKnnWWWnnddccK.",
    "...........................................KGddnWWWnddddcK.",
    "..........................................KGYdddnnndddddcQK",
    "....KK....................................KYYdddddddddddcQK",
    "...KaaKKK................................KGGYQdddddddddccQK",
    "...KabbaaKKK.............................KGGGYdddddddddcQK.",
    "..KaaddccbaaKKKK.........................KGGGGQdddddddcQQK.",
    "..KabccddaccaaaaKKKK....................KHHGGGGQQcccccQQK..",
    "..KabccccadddcbaaaGGK.................KKHTTGGGGGQQQQQQQK...",
    ".KabbbbcaccccdaccbGGaK...............KHHTTYHGGGGGGQQQHK....",
    ".KabbbbbabccccaccGGGaK..............KHJTTYYYHHOOOOOHHK.....",
    ".KbbbbbabbbbcacccGGHJHKK...........KHJTTYYYTJHHHHHHHK......",
    "KabbbbbabbbbbabccGGaTTHHK.........KHJTTYYYTJJJJHHHKK.......",
    "KaaabbabbbbbabbbGGGTIITJHKK......KHJTTTYYTJJJJHKKK.........",
    ".KKaaaabbbbbabbbGGHTIIITJHHK....KHJTTTYYYJJJJHK............",
    "...KKaaabbbabbbGGGaTTIIIITJHKK.KHJTTTYYYJJJHHK.............",
    ".....KKKaababbbGGHTTTTIIIITJHHKHJTTTYYYJJJHHK..............",
    "........KKaabbbGGaJTTTTTIIITJJHJTTTYYYJJJHHK...............",
    "..........KKKabHHKHHJTTTTIIIITJTTTYYYJJJHHK................",
    ".............KKaaKKHHJTTTTIIIITTTYYYJJJHHK.................",
    "...............KK..KKHJJTTTTIITTYYYJJJHHK..................",
    ".....................KHHJJTTTTTYYYJJJHHK...................",
    "......................KHHJJJTTYYYJJJHHK....................",
    ".......................KKHHJTTYYTJJJHK.....................",
    ".........................KHJTTTTTJJJHK.....................",
    ".........................KHJTTTTTJJJHK.....................",
    ".........................KHJTTTTTJJJHK.....................",
    ".........................KHJTTTTTJJJHK.....................",
    ".........................KHJJTTTTJJJHK.....................",
    "..........................KHJTTTTJJJHK.....................",
    "..........................KHJTTTTJJJHK.....................",
    "..........................KHJTTTTJJHHK.....................",
    ".........................KGGGGGGTJJHK......................",
    ".........................KGGGGGGGGGGGK.....................",
    ".........................KHHHHHGGGGGGK.....................",
    ".........................KabdccHHHHHHK.....................",
    "........................KaabdccbbbbbaK.....................",
    "........................KabbdccbbbbbaK.....................",
    "........................KabbdccbbbbbaK.....................",
    "........................KaaaaaabbbbaK......................",
    "........................KabdcccaaaaaK......................",
    "........................KabdccbbbbbaK......................",
    ".......................KabbdccbbbbbaK......................",
    ".......................KabbdccbbbbbaK......................",
    ".......................KaaaaaabbbbbaK......................",
    ".......................KabdcccaaaaaaK......................",
    ".......................KabdcccbbbbbaK......................",
    ".......................KbbdccbbbbbaK.......................",
    "......................KabbcccbbbbbaK.......................",
    "......................KabbcccbbbbbaK.......................",
    "......................KaaacccbbbbbaK.......................",
    ".......................KKKKKKaaaaaaK.......................",
    ".............................KKKKKK........................"
  ] };

  const water = { x: -15, y: -5, rows: [
    "..........QQQQQQQQQQQ..........",
    ".....QQQQQnnnnnnnnnnnQQQQQ.....",
    "...QQnnnnnnnnnnnnnnnnnnnnnQQ...",
    ".QQnnnnnn...WWWWWWW...nnnnnnQQ.",
    "QQnn.....WW.........WW.....nnQQ",
    "Qnn.....W.............W.....nnQ",
    "QQnn.....WW.........WW.....nnQQ",
    ".QQnnnnnn...WWWWWWW...nnnnnnQQ.",
    "...QQnnnnnnnnnnnnnnnnnnnnnQQ...",
    ".....QQQQQnnnnnnnnnnnQQQQQ.....",
    "..........QQQQQQQQQQQ.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 21, 1, 1);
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
    const t = frame % 60;
    const drop = pulse(t, 16, 28, 39, 53);
    const shaking = pulse(t, 3, 7, 15, 21);
    const angle = .89 * drop + .08 * Math.sin(t * 2.1) * shaking;
    const dx = -Math.round(drop * 6);
    tilt(fork, 25, 22, angle, dx, 0);
    if (t > 27 && t < 46) {
      const radius = Math.min(1, (t - 27) / 13);
      stretch(water, 0, 0, radius, radius, 47, 39);
      disk(47, 32 + (t - 28) % 8, 2, "d");
      dot(46, 32 + (t - 28) % 8, "W");
    }
    return canvas;
  };
})();
return dowsingrod_16bit;
},
function(){
const churros_16bit = (() => {
  // チュロスとチョコのカップ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", C: "#daeaff",
    W: "#fffefd", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", I: "#ffdf9e",
    F: "#fff2ce"
  };

  const extra = { x: 0, y: 1, rows: [
    ".....KKKKKKK.............",
    "....KHHHHHHHK............",
    "...KHHJJJJJJHK...........",
    "...KHJJJJJJJHK...........",
    "..KHHJJJJOOOJHK..........",
    "..KHJJJJJOGOJHK..........",
    ".KHJJIJJJOGOOJHK.........",
    ".KHJTITJJOOGOJHK.........",
    "KHJJTTIJJJOGOJHK.........",
    "KHJJTTITHJOGOJJHK........",
    ".KHJTTITHJOGOOJHK........",
    ".KHJJTITJHOOGOJHK........",
    ".KHJJTFFJHJOGOJHK........",
    ".KHJJTFFTHJOGOJJHK.......",
    "..KHJTTITHJOGOOJHK.......",
    "..KHJJTITJHOOGOJHK.......",
    "..KHJJTTIJHJFFOJHK.......",
    "..KHHJTTITHJFFOJJHK......",
    "...KHJTTITHJOGOOJHK......",
    "...KHJJTITJHOOGOJHK......",
    "...KHJJTTIJHJOGOJHK......",
    "....KHJTTITHJOGOJJHK.....",
    "....KHJTTITHJOGOOJHK.....",
    "....KHJJTITJHOOGOJHK.....",
    "....KHHJTTIJHJOGOJHK.....",
    ".....KHJTTFFHJOGOJJHK....",
    ".....KHJTTFFHJOGOOJHK....",
    ".....KHJJTITJHOOGOJHK....",
    "......KHJTTIJHJOGOJHK....",
    "......KHJTTITHJOGOJJK....",
    "......KHJTTITHJFFOOJHK...",
    "......KHJJTITJHFFGOJHK...",
    ".......KHJTTIJHJOGOJHK...",
    ".......KHJTTITHJOGOJJK...",
    ".......KHJTTITHJOGOOJHK..",
    ".......KHHJTITJHOOGOJHK..",
    "........KHJTTIJHJOGOJHK..",
    "........KHJTTITHJOGOJJK..",
    "........KHJTTITHJOGOOJHK.",
    ".........KHJTITJHOOGOJHK.",
    ".........KHJTTIJHJOGOJHK.",
    ".........KHJTTITHJOGOJJK.",
    ".........KHHTTTTJJOOOOJHK",
    "..........KHJTTTJJOOOOJHK",
    "..........KHJTTTJJJOOOHHK",
    "..........KHJTTTTJJOOOHK.",
    "..........KHHTTTTJJOOOK..",
    "...........KHJTTTJJJHK...",
    "...........KHHTTTJJHK....",
    "............KKKHHHHK.....",
    "...............KKKK......"
  ] };

  const cup = { x: 15, y: 24, rows: [
    ".............KKKKKKKKK...................",
    "........KKKKKWWWWWWWWWKKKKK..............",
    ".....KKKWWWWWWWWWWWWWWWWWWWKKK...........",
    "...KKWWWWWWWWHHHHHHHHHWWWWWWWWKK.........",
    "..KWWWWHHHHHHHHHHHHHHHHHHHHHWWWWK........",
    ".KWWWHHHHHHHHHjjjjjjjjjHHHHHHHWWWK.......",
    "KWWWHHHHHjIIIjjjjjjjjjjjjjjjHHHWWWK......",
    "KWWHHHHIIIIIIjjjjjjjjjjjjjjjjjHHWWK......",
    "KWWWHHjIIIIjjjjjjjjjjjjjjjjjjjjWWWKK.....",
    "KBWWWHHjjjjjjjjjjjjjjjjjjjjjjjWWWBWWKK...",
    ".KBWWWWHHjjjjjjjjjjjjjjjjjjjWWWWBSWWWBK..",
    "..KBBWWWWWWWWHjjjjjjjjjWWWWWWWBBSWWWWWK..",
    "..KSCBBBWWWWWWWWWWWWWWWWWWWBBBCCSBBWWWBK.",
    "..KSCWWWBBBBBWWWWWWWWWBBBBBCCCCCSBBBWWWK.",
    "..KSCWWWWWWWWBBBBBBBBBWWWWCCCCCCSKBBWWWBK",
    "..KSCCWWWWWWWWWWWWWWWWWWWWCCCCCCSKKBWWWBK",
    "...KSCWWWWWWWWWWWWWWWWWWWCCCCCCSKKBWWWBBK",
    "...KSCWWWWWWWWWWWWWWWWWWWCCCCCCSKWWWWWBK.",
    "...KSCWWWWWWWWWWWWWWWWWWWCCCCCCSWWWWWBBK.",
    "...KSCWWWWWWWWWWWWWWWWWWWCCCCCCSWWWWBBK..",
    "...KSCCWWWWWWWWWWWWWWWWWWCCCCCCSWWBBBBK..",
    "...KSSCWWWWWWWWWWWWWWWWWWCCCCCSBBBBBKK...",
    "....KSCWWWWWWWWWWWWWWWWWWCCCCCSBBBKK.....",
    "....KSCCWWWWWWWWWWWWWWWWWCCCCCSKKK.......",
    "....KSSCCCWWWWWWWWWWWWCCCCCCCSK..........",
    ".....KSSCCCCWWWWCCCCCCCCCCCSSK...........",
    "......KSSSCCCCCCCCCCCCCCCSSSK............",
    ".......KKSSSSSSSSSSSSSSSSSSK.............",
    ".........KKKKKKKKKKKKKKKKKK.............."
  ] };

  const stick = { x: 21, y: -3, rows: [
    "...............KK........",
    ".............KKHHKK......",
    "...........KKHHHJHHKK....",
    "..........KHHHJJJJJHHKK..",
    "..........KHJJJJJJJJJHHK.",
    ".........KHHOOOJGGJJJJHK.",
    ".........KHJOOOJGGJJJJHHK",
    ".........KHOIOOGGGJTTTJHK",
    "........KHJOIOOGGJJTTTJHK",
    "........KHJIOFFGGJTTTTJHK",
    ".......KHHOIOFFGGJTTTTHK.",
    ".......KHJOIOOGGHTTTTJHK.",
    ".......KHOIOOGGGHTTTTJHK.",
    "......KHHOIOOGGHFFTTJHK..",
    "......KHJIOOJGGHFFTTJHK..",
    "......KHOIOOGGGHTTTTHHK..",
    ".....KHJOIOOGGHJTTTJHK...",
    ".....KHJIOOJGGHTTTTJHK...",
    "....KHHOIOOGGGHTTTTHHK...",
    "....KHJOIOOGGHTTTTJHK....",
    "....KHJIOOGGGHTTTTJHK....",
    "...KHJOIFFGGJHTTTJHHK....",
    "...KHJOIFFGGHTTTTJHK.....",
    "...KHJIOOGGGHTTTTJHK.....",
    "..KHJOIOOGGHTTTTJHK......",
    "..KHJIOOOGGHTTTTJHK......",
    ".KHHOIOOGGGHTFFJJHK......",
    ".KHJOIOOGGHTTFFJHK.......",
    ".KHJIOOGGGHTTTTJHK.......",
    "KHJOIOOGGJHTTTJHHK.......",
    "KHJOOOOGGHTTTTJHK........",
    "KHHOOOGGGHTTTTJHK........",
    ".KHOOOGGJTTTTJHHK........",
    ".KHHJJGGJTTTTJHK.........",
    "..KHJJJJJTTTJHHK.........",
    "..KHHHJJJTTTHHK..........",
    "...KKHHHJJHHKK...........",
    ".....KKKHHKK.............",
    "........KK..............."
  ] };

  const dip = { x: 22, y: 20, rows: [
    "...j.............",
    "..jjj............",
    "..jjHjj..........",
    "..jjHHjj.........",
    ".jjjHHHjjjjjjjjj.",
    ".jjHHHHHjjjjjjjjj",
    ".jjHHHHHHHHHHHHjj",
    ".jjHTHHHHHHHHHHj.",
    ".jjHHTTHHHHHHHjj.",
    ".jHHHHHTHHHHHHjj.",
    "jjHHHHHHHHHHHjj..",
    "jjHHHHHHHHHHHjj..",
    "jjjjHHHHHHHjjj...",
    ".jjjjjHHHjjjjj...",
    "..jjjjjjjjjjj....",
    "....jjjjjjj......",
    "......jj........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 22, 1, 1);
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
    const t = frame % 72;
    const down = pulse(t, 4, 18, 26, 42);
    const lifted = pulse(t, 27, 43, 50, 68);
    const y = Math.round(7 * down - 10 * lifted);
    paint(extra);
    paint(cup);
    if (t >= 29 && t < 54) {
      const start = 32 + y;
      if (start < 33) {
        stroke(30, start, 31, 33, 3, "j");
        stroke(30, start, 31, 32, 1, "J");
      }
    }
    for (const layer of t > 22 && t < 66 ? [stick, dip] : [stick]) {
      layer.rows.forEach((row, j) => {
        const v = layer.y + j + y;
        if (v > 32) return;
        for (let i = 0; i < row.length; i++) dot(layer.x + i, v, row[i]);
      });
    }
    return canvas;
  };
})();
return churros_16bit;
},
function(){
const phonebooth_16bit = (() => {
  // 赤い電話ボックス　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    G: "#ffbf2f", Y: "#fff28a", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", a: "#202e63"
  };

  const booth = { x: 2, y: -1, rows: [
    "..................KKKKKKKKK...................",
    "............KKKKKKRRRRRRRRRKKKKKK.............",
    ".........KKKRPPPPPPPPPRRRRRRRRRRRKKK..........",
    "......KKKPPPPPPPPPPPPPPPPPRRRRRRRRRRKKK.......",
    ".....KRPPPPPPPPWWWWPPPPPPPPPRRRRRRRRRRRK......",
    "....KRPPPPPWWWWWWWWPPPPPPPPPPRRRRRRRRRRRK.....",
    "...KRRRPPPPWWWWWPPPPPPPPPPPPRRRRRRRRRRRRRK....",
    "..KREEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEK...",
    ".KMEPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPEK..",
    ".KERRRRRRRSSSSSSSSSSSSSSSSSSSSSSSSSSRRRRRREEK.",
    "KMRRRRRRRSWWWWWWWWWWCCCCCCCCCCCCCCCCSRRRRRREMK",
    "KMRRRRRRBAAAAAAAAAAAAAAAAAAAAAAAAAAASBRRRRREMK",
    "KMRRRRRRBAAAAAAAAAAAAAAAAAAAAAAAAAAASBRRRRREMK",
    "KMRRRRRRBSAAAAAAAAAAAAAAAAAAAAAAAAASSBRRRRREMK",
    "KMERRRRRRBSSSSSSSSSSSSSSSSSSSSSSSSSSBRRRRREEMK",
    ".KMERRRRRRBBBBBBBBBBBBBBBBBBBBBBBBBBRRRRREEMK.",
    "..KMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMK..",
    "...KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK...",
    "...KMEEEKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKEEEMK...",
    "...KMEEEKaaaaaaaaaaaaaaaaaaaaaaaaaaaaKEEEMK...",
    "...KMEEEKaACCCCCCCAAAAAAAAASSSSSSSSSaKEEEMK...",
    "...KMEEEKaACCCCCCCAAAAAAAAASSSSSSSSSaKEEEMK...",
    "...KMEEEKaACCCCCCCAAAAAAAAASSSSSSSSSaKEEEMK...",
    "...KMEEEKaACCCCCCCAAAAAAAAASSSSSSSSSaKEEEMK...",
    "...KMEEEKaACCDDDDCANNNNNNNNNNNSSSSSSaKEEEMK...",
    "...KMEEEKaACDBBBDDNLLLLLLLLLLLNSSSSSaKEEEMK...",
    "...KMEEEKaAKBBBBBDKUUUUUUUUUUUNNSSSSaKEEEMK...",
    "...KMEEEKaAKDBBBDDKUUKKKKKKKUUUNVSSSaKEEEMK...",
    "...KMEEEKaACKDDDDKUUNKKKKKKKNUUNVSSSaKEEEMK...",
    "...KMEEEKaACCKKKKUUVUKKKKKKKNVUNVSSSaKEEEMK...",
    "...KMEEEKaACCKKKKUUVUUUUUUUUNVUNVSSSaKEEEMK...",
    "...KMEEEKaACCKKKKUUVUWWUWWUWWVUNVSSSaKEEEMK...",
    "...KMEEEKaACCKKKKDUVUWWUWWUWWVUNVSSSaKEEEMK...",
    "...KMEEEKaACCKKKKDDDUUUUUUUUNVUNVSSSaKEEEMK...",
    "...KMEEEKaACCKKKKUDDUUUUUUUUNVUNVSSSaKEEEMK...",
    "...KMEEEKaACDDDDDUUDDWWUWWUWWVUNVSSSaKEEEMK...",
    "...KMEEEKaACDBBBDDUDDWWUWWUWWVUNVSSSaKEEEMK...",
    "...KMEEEKaAKBBBBBDKUDDNNNNNNVUNNVSSSaKEEEMK...",
    "...KMEEEKaAKDBBBDDKUDDVVVVVVUNNVSSSSaKEEEMK...",
    "...KMEEEKaADKDDDDKVNDDNNNNNNNNVSSSSSaKEEEMK...",
    "...KMEEEKaADDKKKKCAVDDVVVVVVVVSSSSSSaKEEEMK...",
    "...KMEEEKaADDCCCCCAADDAAAAASSSSSSSSSaKEEEMK...",
    "...KMEEEKHHHHHHHHHHHHHHHHHHHHHHHHHHHHKEEEMK...",
    "...KMEEEKHHHHHHHHHHHHHHHHHHHHHHHHHHHHKEEEMK...",
    "...KMEEEKHHHHHHHHHHHHHHHHHHHHHHHHHHHHKEEEMK...",
    "...KMEEEKaACCDDDDDDDAAAAAAASSSSSSSSSaKEEEMK...",
    "...KMEEEKaACCCCDDDAAAAAAAAASSSSSSSSSaKEEEMK...",
    "...KMEEEKaACCCCCCCAAAAAAAAASSSSSSSSSaKEEEMK...",
    "...KMEEEKaAAAAAAAAAAAAAAAAASSSSSSSSSaKEEEMK...",
    "...KMEEEKaSSSSSSSSSSSSSSSSSSSSSSSSSSaKEEEMK...",
    "...KMEEEKaSSSSSSSSSSSSSSSSSSSSSSSSSSaKEEEMK...",
    "..KMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMK..",
    ".KMPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPMK.",
    ".KMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK.",
    ".KMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMK.",
    "..KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const door = { x: 9, y: 15, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KMEEEEEEEEEEEEEEEEEEEEEEEEEEMK.",
    "KMPPPPPPPPPPPPMMMMPPPPPPPPPPPPMK",
    "KMRKKKKKKKKKKKMRRMKKKKKKKKKKKEMK",
    "KMRK..KWK....KMRRMK..KWK....KEMK",
    "KMRK.KWK.....KMRRMK.KWK.....KEMK",
    "KMRKKWK......KMRRMKKWK......KEMK",
    "KMRKWK.......KMRRMKWK.......KEMK",
    "KMRKK........KMRRMKK........KEMK",
    "KMRK.........KMRRMK.........KEMK",
    "KMRKKKKKKKKKKKMRRMKKKKKKKKKKKEMK",
    "KMRRRRRRRRRRRRRRRRRRRRRRRRRRREMK",
    "KMRRRRRRRRRRRRRRRRRRRRRRRRRRREMK",
    "KMMMMMMMMMMMMMMMMMMMMMMMMMMMMEMK",
    "KMRGGGKKKKKKKKMRRMKKKKKKKKKKKEMK",
    "KMRGGGK......KMRRMK.........KEMK",
    "KMRGGGK......KMRRMK.........KEMK",
    "KMRGGGK......KMRRMK.........KEMK",
    "KMRGGGK......KMRRMK.........KEMK",
    "KMRGGGK......KMRRMK.........KEMK",
    "KMRGGGK......KMRRMK.........KEMK",
    "KMRGGGKKKKKKKKMRRMKKKKKKKKKKKEMK",
    "KMRRRRRRRRRRRRRRRRRRRRRRRRRRREMK",
    "KMRRRRRRRRRRRRRRRRRRRRRRRRRRREMK",
    "KMMMMMMMMMMMMMMMMMMMMMMMMMMMMEMK",
    "KMRKKKKKKKKKKKMRRMKKKKKKKKKKKEMK",
    "KMRK.........KMRRMK.........KEMK",
    "KMRK.........KMRRMK.........KEMK",
    "KMRK.........KMRRMK.........KEMK",
    "KMRK.........KMRRMK.........KEMK",
    "KMRK.........KMRRMK.........KEMK",
    "KMRK.........KMRRMK.........KEMK",
    "KMRK.........KMRRMK.........KEMK",
    "KMEKKKKKKKKKKKMRRMKKKKKKKKKKKEMK",
    "KMMEEEEEEEEEEEMRRMEEEEEEEEEEEMMK",
    ".KMMMMMMMMMMMMMMMMMMMMMMMMMMMMK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 8, 1, 1);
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
    const open = pulse(t, 13, 29, 43, 57);
    paint(booth);
    if (t > 6 && t < 55) {
      span(13, 9, 24, "Y");
      for (let j = 10; j <= 12; j++) span(12, j, 26, "W");
      if (t < 15) shine(14, 10, 3);
    }
    stretch(door, 39, 34, 1 - open * .8, 1);
    if (open > 0) {
      const x = 24 + Math.round(12 * open);
      stroke(x, 18, x, 49, 2, "M");
      stroke(x + 1, 19, x + 1, 48, 1, "P");
    }
    return canvas;
  };
})();
return phonebooth_16bit;
},
function(){
const morningglory_16bit = (() => {
  // 朝顔のつる　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", T: "#ea9647", Y: "#fff28a", I: "#ffdf9e",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", f: "#49266a",
    g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff"
  };

  const vine = { x: -5, y: 0, rows: [
    "...................KK..................................",
    "..................KJJK.................................",
    ".................KJIIJK................................",
    "................KHTTTJHK...............................",
    "................KHTTTJHK...............................",
    "................KHTTTJHK...............................",
    "................KHTTTJHK...............................",
    "................KHTTTJHK...............................",
    "................KHTTTJHK...............................",
    ".......KKKK.....KHTTTJHK...............................",
    "...KKKKVVVVKK...KHTTTJHK...............................",
    "..KVVVVVUUUVVKK.KHTTTJHKKK.............................",
    "...KVUUUUUUUVVVKKHTTTJHVVVK............................",
    "...KVVUUUUUUVVVKKHTTTJVVLVK............................",
    "....KVVUUUUUUVVVKHTTTVVLVVK............................",
    ".....KVUUUUUUUVVKHTTVVLVVK.............................",
    "......KVUUUUUUVVKHTTVLVVK..............................",
    "......KVVUUUUUUVKHTVLVVK...............................",
    ".......KVVVUUUUVVHVLVVVK...............................",
    "........KKVVVVUUVVLVVVHK...............................",
    "..........KKKKVVVLUVVJHK...............................",
    "..............KKVUUUTJHK...............................",
    "...............KVVUUUUHK..........KKKK.................",
    "................KVVUUUUK........KKNUUNK................",
    "................KHVVVUUUKK.....KNUUUUNK................",
    "................KHTTVVUUUUK..KKNUUUUNNK................",
    "................KHTTTVVUUUUKKNUUUUNNNNK................",
    "................KHTTTJVVVUUUNUUUUNNNNK.................",
    "................KHTTTJHKVUNUUUUNNNNKK..................",
    "................KHTTTJVUUNUUUUNNNNK....................",
    "................KHTTTVUNUUUUNNNNKK.....................",
    "...........KK...KHTTVUNUUUUNNNNK.......................",
    ".........KKVVKKKKHTVNUUUUNNNNKK........................",
    ".......KKVVUUVVVVVUNUUUUNNNNK..........KKKKKKK.........",
    ".....KKVVUUUUUUUVVVNUUNNNNKK....KKKKKKKVVVVVVVK........",
    "....KVVUUUUUUUUULLVNNNNNNK.....KVVVVVVVNNNNNVVK........",
    "...KVVUUUUUUUUULLLVNNNNKK.....KVVNNUUUUUUUNNVK.........",
    "....KKVVUUUUUULLLVUVTJHK.....KVVNNUUUUUUUUNVVK.........",
    "......KVVUUULLLLUVUUVVHK...KKVVNUUUUUUUUUNNVK..........",
    ".....KVVUUULLLLUUVUUUVVKK.KVVNNUUUUUUUUUUNVVVKKK.......",
    ".....KVUUULLLUUUVVVUUUUVVKVVNNUUUUUUUUUUUNNNVVVVKKKK...",
    "....KVUUULLLUUUUVHTTUUUUVVVNUUUUUUUUUUUUUUUUUNNNVVVVKK.",
    "...KVUUUULLUUUUUVHTTTVUUVVNLLLLLLLLLLLLLLUUUUUUUNNNVVVK",
    "..KVUUUUUUVUUUUVVHTTTJHUUVVLLLLLLLLLLLLLLUUUUNNNNVVVKK.",
    "..KUUUVVVVVVUUUVKHTTTJHKVUUVNNNNNNUUUUUNNNNNNVVVVKKK...",
    ".KVVVVVVKKKVUUUVKHTTTJVLLVVVVVNNNNNNNNNNNNNNVVKKK......",
    "KVVVKKKK..KVVUVKKHTTTVLVVVVKKVVNNNNNNNNNNNNNVVK........",
    ".KKK.......KVUVKKHTTVLVVVVK..KKVNNNNNNNNNNNNNVK........",
    "...........KVVK.KHTVLVVVKK.....KVVNNNNNNNNNNNVVK.......",
    "............KVK.KVLLVVVK........KVVNNNNNNNNNNNVK.......",
    ".............K.KVLVVVVHK.........KKVVVVVNNNNNNVVK......",
    "..............KVLVVVVJHK...........KKKKKKVVVVVVVK......",
    "..............KVVVVJJHK..................KKKKKKK.......",
    "..............KVVVKHHK.................................",
    "...............KKK.KK.................................."
  ] };

  const flower = { x: 17, y: 2, rows: [
    "...............KKKKKK................",
    "...........KKKKggCggfKKKK............",
    ".........KKggggggChhhhhgfKK..........",
    "........KggggghhhChhhhhhhhhKK........",
    "......KKgggghhiihCChhhhhhhhhhKK......",
    ".....KgggghhiiiiCCChhhhhhhhhhhhK.....",
    "....KgggghiiiiihCCChhhhhhhhhhhhhK....",
    "...KggggiiiiihhhCCWgghhhhhhhhhhhK....",
    "...KggggiiihhgggCCWCgggghhhhhhhhhK...",
    "..KggggiiihhggggCCWCgggggcchhhhhhK...",
    "..KgggiiihhgggggCCWCggggggcccchhCCK..",
    ".KggggiihhgggggCCCWCgggggggccCCCChfK.",
    ".KgCCCiihggggggCCWWWCggggCCCCCCChhfK.",
    ".KggCCCCCCCCgggCCWWWCgCCCCCWWCcchffK.",
    "KgggiiCWWWWWCCCCCWWWCCCCWWWWCcdccgfK.",
    "KggbbbbCWWWWWWWWWYYYCWWWWWCCgccdcgffK",
    "KggbbbbbCCWWWWWWYYYYYWWWWCCggccdccffK",
    "KgbbbbbbggCCWWWYYYTYYYWWCggggcccdcffK",
    "KgbbbbbbbggCCCWYYTTTYYCCggggccccdcffK",
    "KbbbbbbbbggggCWYYYTYYYWCCgggccccccffK",
    "KbbbbbbbbgggCCWWYYYYYWWCCgggccccccfK.",
    "KbbbbbbbbbggCWWWWYYYWWWWCCgccccccffK.",
    ".KbbbbbbbbbCCWWWCCgCCWWWWCcccccccffK.",
    ".KbbbbbbbbbCWWWCgggggCCWWCCcccccfffK.",
    "..KbbbbbbbCCWWCgggggggCCCWCcccccffK..",
    "..KbbbbbbCCWCCbbgggggccCCCCCcccffK...",
    "...KbbbbbCCCbbbbbbbbbccccCCCccfffK...",
    "....KfbbCCCbbbbbbbbbbbbgccCCCfffK....",
    ".....KffCCbbbbbbbbbbbggggggfCffK.....",
    "......KCfgggbbbbbgggggggggffffK......",
    ".......KfffgggggggggggggfffffK.......",
    "........KKfffffgggggfffffffKK........",
    "..........KKfffffffffffffKK..........",
    "............KKKKfffffKKKK............",
    "................KKKKK................"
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
    const t = frame % 72;
    const k = (t + 34) % 72;
    const open = pulse(k, 8, 30, 49, 66);
    paint(vine);
    stretch(flower, 24, 24, .42 + open * .58, .27 + open * .73);
    const turn = pulse(k, 19, 37, 47, 66);
    for (let i = 0; i <= Math.floor(52 * turn); i++) {
      const a = i * .143;
      const x = 14 + Math.round(Math.cos(a) * 6);
      const y = 14 - Math.round(2 * Math.sin(a) + i / 5);
      disk(x, y, 2, "V");
      disk(x, y - 1, 1, "U");
    }
    if (k > 32 && k < 44) shine(31, 17, 2);
    return canvas;
  };
})();
return morningglory_16bit;
},
function(){
const broadcast_16bit = (() => {
  // 生放送を開始　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", E: "#bf1c39",
    R: "#f43c49", Y: "#fff28a", N: "#237942", Q: "#0b5263",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff"
  };

  const cam = { x: 9, y: 5, rows: [
    "..........KKKKKKKKK..........................",
    ".........KBBBBBBBBBK.........................",
    "........KBccccccccBBK.KKK....................",
    ".......KaccccccccccBaKKKKKK..................",
    ".......KaccccccccccBaKKKKKDK.............K...",
    "......KDaccccccccccBKKKKKKKDK..........KKKKK.",
    ".....KDaaaaaaaaaaaaKKKKKKKKKDK........KKKKKKK",
    "....KDaabbbbbbbbbbbKKKKKKKKKDDKK....KKKKKBKKK",
    "...KKaaabbddddddbbbKKKKKKKKKaDDDK..KKKKBBBKKK",
    "...KKaaabbddddddbbbbKKKKKKKaDBBDDKKKKKBBBccKK",
    "...KKaaabbbbbbbbbbbbbKKKKKbKBBBBDKKKBBBBBccKK",
    "...KKaaaaaaaaaaaaaaaaaKKKaaKBBBBKKBBBBBBBccKK",
    "...KKaaaaaaaaaaaaaaaaaaaaaaKBBBBKBBBBBBBBccKK",
    "...KKaaaaSSSSSSSSSSSSSSaaaaKBBBBKBBBBBBBBccKK",
    "...KKaaaSCCCCCCCCCCCCCCSaaaKBBBBKBBBBBBBBccKK",
    "...KKaaBAAAAAAAAAAAAAAASBaaKBBBBKBBBBBBBBccKK",
    "...KKaaBAAAAAAAAAAAAAAASBaaKBBBBKBBBBBBBBccKK",
    "...KKaaBAAAAAAAAAAAAAAASBaaKBBBBKBBBBBBBBccKK",
    "...KKaaBAAAAAAAAAAAAAAASBaaKBBBBKBBBBBBBBccKK",
    "...KKaaBSAAAAAAAAAAAAASSBaaKDBBDKBBBBBBBBccKK",
    "...KKDaaBSSSSSSSSSSSSSSBaaaaKDDDKKBBBBBBBccKK",
    "....KKDaaBBBBBBBBBBBBBBaaaaaDKKKKKKKBBBBBccKK",
    ".....KKDaaaaaaaaaaaaaaaaaaaDKKKK.KKKKKBBBBKKK",
    "......KKDDDDDDDDDDDDDDDDDDDKK......KKKKKBBKKK",
    ".......KKKKKKKKKKKKKKKKKKKKK........KKKKKKKKK",
    "........KDAAAAAAAAAAAAAAABDK..........KKKKKK.",
    "........KDAAAAAAAAAAAAAAABDK............KK...",
    "........KDBAAAAAAAAAAAAABBDK.................",
    ".........KDBAAAAAAAAAAABBDK..................",
    "..........KDBBBBBBBBBBBBDK...................",
    "...........KDDDDDDDDDDDDK....................",
    "...........KDAADDDSSDCCCDK...................",
    "..........KDAAADDDSSDDCCCDK..................",
    ".........KDAAADDKDSSDDDCCDK..................",
    "........KDAAADDDKDSSDDDCCCDK.................",
    "........KDAADDDKKDSSDKDDCCCDK................",
    ".......KDAAADDK.KDSSDKDDDCCCDK...............",
    "......KDAAADDK..KDSSDKKDDDCCCDK..............",
    ".....KDAAADDDK..KDSSDK.KDDDCCDK..............",
    ".....KDAADDDKKKKKDSSDKKKKDDCCCDK.............",
    "....KDAKKKKKKKKKKKKKKKKKKKKKKCCDK............",
    "...KDAAKKKKKKKKKKKKKKKKKKKKKKCCCDK...........",
    "..KDAAADDDKKKKKKKDSSDKKKKKKDDDCCCDK..........",
    "..KDAADDDK......KDSSDK.....KDDDCCDK..........",
    ".KDAAADDK.......KDSSDK......KDDCCCDK.........",
    "KDAAADDK........KDSSDK.......KDDCCCDK........",
    "KDAADDDK........KDSSDK.......KDDDCCDK........",
    "KDDDDDK.........KDDDDK........KDDDDDK........",
    "KDDDDK..........KDDDDK.........KDDDDK........",
    ".KKKK............KKKK...........KKKK........."
  ] };

  const screen = { x: -1, y: 14, rows: [
    "....KKKKKKKKKKKKKKKKKK....",
    "...KDDDDDDDDDDDDDDDDDDK...",
    "..KDSSSSSSSSSSSSSSSSSSDK..",
    ".KDBBBBBBBBBBBBBBBBBBBDDK.",
    "KKBBBBQQQQQQQQQQQQQQBBBDKK",
    "KKBBBQdddddddddddYdddBBDKK",
    "KKBBQQddddddddddYYYddQBDKK",
    "KKBBQQdddddNdddYYYYYdQBDKK",
    "KKBBQQddddNNNdddYYYddQBDKK",
    "KKBBQQddddNNNNdddYNddQBDKK",
    "KKBBQQdddNNNNNdddNNddQBDKK",
    "KKBBQQddNNNNNNNdNNNNdQBDKK",
    "KKBBQQdNNNNNNNNNNNNNdQBDKK",
    "KKBBQQdNNNNNNNNNNNNNNQBDKK",
    "KKBBQQNNNNNNNNNNNNNNNQBDKK",
    "KKBBBQQQQQQQQQQQQQQQQBBDKK",
    "KKDBBBQQQQQQQQQQQQQQBBDDKK",
    ".KKDBBBBBBBBBBBBBBBBBDDKK.",
    "..KKDDDDDDDDDDDDDDDDDDKK..",
    "...KKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKK...."
  ] };

  const signals = { x: 36, y: 2, rows: [
    "Q.......",
    "ccQQ....",
    "ccccQ...",
    ".ccccc..",
    "...ccdQ.",
    "....QQdQ",
    ".....QdQ"
  ] };

  const wave = { x: 36, y: -5, rows: [
    "QQ.............",
    "cccQQ..........",
    "ccccccc........",
    "QQccccccc......",
    ".QQQQQcccc.....",
    "....QQQQccc....",
    "......QQQccc...",
    ".......QQQccQ..",
    "........QQccc..",
    ".........QQddc.",
    "..........Qddd.",
    "..........QQddQ",
    "...........Qddd",
    "...........QQdd"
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
    const k = (t + 29) % 60;
    const extend = pulse(k, 7, 18, 47, 56);
    paint(cam);
    if (extend > 0) stretch(screen, 23, 23, extend, 1);
    if (k > 17 && k < 48) {
      disk(32, 12, 3, "E");
      disk(32, 11, 2, "R");
      dot(31, 10, "W");
      const stage = (k - 18) % 14;
      if (stage < 12) paint(signals);
      if (stage >= 5) paint(wave);
    }
    return canvas;
  };
})();
return broadcast_16bit;
},
function(){
const warppath_16bit = (() => {
  // 次の島へ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", C: "#daeaff", W: "#fffefd",
    M: "#7e1933", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55"
  };

  const isles = { x: -1, y: -3, rows: [
    "...........................................KKK............",
    "..........................................KOOOK...........",
    ".........................................KYYYGK...........",
    ".........................................KHGGGHK..........",
    "..........................................KGGGK...........",
    "...........................................KHHK...........",
    "...........................................KIHK...........",
    "...........................................KIHK...........",
    "...........................................KIHK...........",
    "...........................................KIHK...........",
    "...........................................KIHK...........",
    "...........................................KIHK...........",
    "...........................................KIHK...........",
    ".......................................KKKKKIHKK..........",
    "...................................KKKKLLLLLIHUUKKKK......",
    "..................................KLLLLLLLLLIHLLUUUUKKK...",
    ".................................KLLLLLLLLLLIHLLLUUUUUNK..",
    "................................KLLLLLLLLLLLIHLLLLUUUUUNK.",
    "...............................KNULLLLLLLLLLHHLLLUUUUUUUNK",
    "...............................KNNULLLLLLLLLHHLLUUUUUUUNNK",
    "...............................KNNNUUUULLLLLUUUUUUUUUUNNNK",
    "...............................KVNNNNUUUUUUUUUUUUUUUUUNNVK",
    "................................KVNNNNNNNUUUUUUUUUUUUUNVK.",
    ".................................KVVVNNNNNNNNNNNUUUUUNVK..",
    "..................................KVVVVVVNNNNNNNNUUUNVHK..",
    "...................................KHVVVVVVVVVVVVNNNJHHK..",
    "....................................KJOOOVVVVVVVJJJJJHK...",
    "....................................KHJOOOOOOJJJJJJJHHK...",
    ".....................................KHJOOOOOJJHHJJJHK....",
    ".....................................KHJJOOOOJHHKKHHHK....",
    "......................................KHJJOOJJHK..KKK.....",
    "......................................KHHJJOJHK...........",
    ".......................................KHJJJHK............",
    ".......................................KHHJHK.............",
    ".........KKKKKKKK.......................KHHK..............",
    ".....KKKKLLLLLUUUKKKK...................KHK...............",
    "...KKLLLLLLLLLLLLLUUUKKK.................K................",
    "..KNLLLLLLLLLLLLLLLUUUUNK.................................",
    ".KNLLLLLLLLLLLLLLLLLUUUUNK................................",
    "KNUULLLLLLLLLLLLLLLUUUUUUNK...............................",
    "KNNUUNUNLLLLLLLLLLUUUUUUNNK...............................",
    "KNNNNUUUNLLLLLUUUUNNNUUNNNK...............................",
    "KVNNUUUUULLLUUUUUNNNNNNNNVK...............................",
    ".KVNNUUULLLLLUUUNNNNNNNNVK................................",
    "..KNNNUNNLLLNNNNNNNNNNVVK.................................",
    "...KNNNNNVLNNNNNNVNNNVVHK.................................",
    "...KHNNNVVVVVVVVVVVVVJHHK.................................",
    "....KHJTTTVVVVVVVJJJJHHHK.................................",
    "....KHJTTTTTTTTTTJJJJHHK..................................",
    "....KHHJTTTTTTTTTJJJHHHK..................................",
    ".....KHJTTJJJTTTTTJHHHK...................................",
    ".....KHHJJJJJJJJTTJHHK....................................",
    "......KHJJHHJJJJJJHHK.....................................",
    "......KHHHHHHJJJJHHHK.....................................",
    ".......KKKKHHHJJJHHK......................................",
    "...........KHHHJHHK.......................................",
    "............KKHHHK........................................",
    "..............KHK.........................................",
    "...............K.........................................."
  ] };

  const flag = { x: 43, y: 0, rows: [
    ".KKKKKK........",
    "KMRRRMMKKKKKK..",
    "KMRRRRRRRMMMMK.",
    "KMRPPPPRRRRRMK.",
    "KMRPPPPPPPRMK..",
    "KMRRRRPPPPMMK..",
    "KMRRRRRRRMMK...",
    "KMRRRRRRRRMMK..",
    "KMRRRRRRRRRMMK.",
    "KMMMMMMRRRRRMK.",
    ".KKKKKKMMMMMMMK",
    ".......KKKKKKK."
  ] };

  const tile = { x: -6, y: -4, rows: [
    "...KKKKKK....",
    ".KKGGGGGOKK..",
    "KGGGYYYGGGOK.",
    "KGGIIIIIIGOK.",
    "KGGGYYYGGGOHK",
    ".KHGGGGGOHHK.",
    ".KHHHHHHHHHK.",
    "..KKKHHHKKK..",
    ".....KKK....."
  ] };

  const step = { x: -3, y: -4, rows: [
    "...B...",
    "..BWB..",
    ".BWWWB.",
    "BWWWWWB",
    "BWWWWWB",
    "BWWWWWB",
    ".BWWWB.",
    ".BBWB..",
    "BCCB...",
    "BCCB...",
    ".BB...."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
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
    const t = frame % 72;
    const k = (t + 32) % 72;
    paint(isles);
    bend(flag, (j, v) => .81 * Math.sin(t * Math.PI / 9 + v * .4));
    const route = [[13, 35],[21, 30],[26, 25],[34, 21],[41, 15]];
    for (let i = 1; i < 4; i++) {
      const size = pulse(k, i * 5, i * 5 + 6, 54 + i * 2, 62 + i * 2);
      if (size > 0) stretch(tile, 0, 0, size, size, route[i][0], route[i][1] + Math.round(5 * (1 - size)));
    }
    for (let i = 0; i < 5; i++) {
      const age = k - 13 - 7 * i;
      if (age >= 0 && age < 14) {
        const [u, v] = route[i];
        tilt(step, 0, 0, .65, u + (i % 2 ? 1 : -1), v - 3);
      }
    }
    if (k >= 46 && k < 57) shine(46, 8, 3, "Y");
    return canvas;
  };
})();
return warppath_16bit;
},
function(){
const finishline_16bit = (() => {
  // 目標に到達　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", X: "#3bd7bf", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", h: "#9c6cfa"
  };

  const poles = { x: -1, y: -1, rows: [
    ".....KKK........................................KKK.....",
    "..KKKOOOKK...................................KKKOOOKK...",
    ".KGGGGGGGOK.................................KGGGGGGGOK..",
    ".KGYFFYYGOOK................................KGYFFYYGOOK.",
    "KGGYFFYYGGOK...............................KGGYFFYYGGOK.",
    "KGGYYYYYGGOHK..............................KGGYYYYYGGOHK",
    "KGGGGGGGGGOHK..............................KGGGGGGGGGOHK",
    "KHGGGGGGGOOHK..............................KHGGGGGGGOOHK",
    ".KGGGGGGGOHK................................KGGGGGGGOHK.",
    ".KHHHOOOHHHK................................KHHHOOOHHHK.",
    "..KHHHHHHHK..................................KHHHHHHHK..",
    "..KHYHHHOHK..................................KHYHHHOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    "..KHYYGGOHK..................................KHYYGGOHK..",
    ".KJJJJJJJJJK................................KJJJJJJJJJK.",
    ".KJGGGGGGGJK................................KJGGGGGGGJK.",
    ".KJGGGGGGGJK................................KJGGGGGGGJK.",
    ".KJJJJJJJJJK................................KJJJJJJJJJK.",
    "..KKKKKKKKK..................................KKKKKKKKK.."
  ] };

  const left = { x: 2, y: 18, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKK..",
    ".KMEEEEEEEEEEEEEEEEEEEEEMK.",
    "KMPPPPWWWWWWPPPPPPWWWWWWPMK",
    "KMRRRRWWWWWWRRRRRRWWWWWWEMK",
    "KMRRRRWWWWWWRRRRRRWWWWWWEMK",
    "KMRRRRWWWWWWRRRRRRWWWWWWEMK",
    "KMRRRRWWWWWWRRRRRRWWWWWWEMK",
    "KMRRRRWWWWWWRRRRRRWWWWWWEMK",
    "KMERRRCCCCCCRRRRRRCCCCCCEMK",
    "KMMEEECCCCCCEEEEEECCCCCCMMK",
    ".KMMMMMMMMMMMMMMMMMMMMMMMK.",
    "..KKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const right = { x: 25, y: 18, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKK..",
    ".KMEEEEEEEEEEEEEEEEEEEEEMK.",
    "KMPPPPWWWWWWPPPPPPWWWWWWPMK",
    "KMRRRRWWWWWWRRRRRRWWWWWWEMK",
    "KMRRRRWWWWWWRRRRRRWWWWWWEMK",
    "KMRRRRWWWWWWRRRRRRWWWWWWEMK",
    "KMRRRRWWWWWWRRRRRRWWWWWWEMK",
    "KMRRRRWWWWWWRRRRRRWWWWWWEMK",
    "KMERRRCCCCCCRRRRRRCCCCCCEMK",
    "KMMEEECCCCCCEEEEEECCCCCCMMK",
    ".KMMMMMMMMMMMMMMMMMMMMMMMK.",
    "..KKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const medal = { x: 9, y: 7, rows: [
    "..............KKKKKKK..............",
    "...........KKKOOOOOOOKKK...........",
    ".........KKGGGGGGGGGOOOOKK.........",
    ".......KKGGGGGGHHHHHGGOOOOK........",
    "......KGWGGYHHYYYaYGHHHGOOOK.......",
    ".....KGWWWHYYYYYYaaYYYGHHOOOK......",
    "....KGWWWWWYYYYYabaYYYYGGHOOOK.....",
    "...KGGYWWWYYYYYYacaaYYYYGGHOOOK....",
    "..KGGGYHWYYYYYYYbcbaYYYYYGGHOOOK...",
    "..KGGGHYYYYYYYYaccbaaYYYYYGGHOOHK..",
    ".KGGGYYYYYYYYYYaccbbaYYYYYYGHOOOK..",
    ".KGGGHYYYYYYYYaaccddaaYYYYYGGHOOHK.",
    ".KGGaaaaaaaaaaabcdddbaaaaaaaaaaOOK.",
    ".KGGGabbbbbbbbbcdddbbbbbbbbbbaOOOK.",
    ".KGGHYabccccccccddcbbbccccbbaGHOOK.",
    "KHGGHYYabbcccccdddcccccccbbaGGHOOHK",
    "KHGGHYYYYbbbbcdddcccccccbbYYGGHOOHK",
    "KHGGHYYYYYabbdddccccccbbaYYYGGHOOHK",
    "KHGGHGYYYYYabddccccccbbaYYYGGGHOOHK",
    "KHOGGHYYYYYabcccccccccbaYYYGGHOOOHK",
    ".KOGGHYYYYYbccccccccccbbYYYGGHOOOK.",
    ".KHOGHGYYYabcccccbbccccbaYGGGHOOHK.",
    ".KHOOGHGYYaccccbbabbbccbaGGGHOOOHK.",
    ".KHHOOHGGYaccbbaaYaabbbbaGGGHOOHHK.",
    "..KHOOOHGGbbbaaYYYYYaabbbGGHOOOHK..",
    "..KHHOOOHabaaaYYYYYYYaaabaHOOOHHK..",
    "...KHHOOOaaaGGYYYYYGGGGaaaOOOHHK...",
    "....KHHOOaHHGGGGGGGGGGGHHaOOHHK....",
    ".....KHHOOOOHHHGGGGGHHHOOOOHHK.....",
    "......KHHOOOOOOHHHHHOOOOOOHHK......",
    "......KMHHHOOOOOOOOOOOOOHHHMK......",
    "......KMRHHHHHOOOOOOOHHHHHRMMK.....",
    ".....KMRRRRHHHHHHHHHHHHHRRRRMK.....",
    "....KMRRRRRRRRRHHHHHRRRRRRRRMMK....",
    "....KRRRRRRRRRRMMKMRRRRMRRRRRMK....",
    "...KMRRMMMRRRRRMKKMMRRRMMMRRRMMK...",
    "..KMRMMMKMRRRRMK..KMRRMMKMMMRRMK...",
    "..KMMMKK.KRRRMMK..KMMRMK.KKMMMMMK..",
    ".KMMKK...KMRRMK....KMRMK...KKKMMK..",
    "..KK.....KMRMK.....KMMMK......KK...",
    "..........KMMK......KMK............",
    "..........KMK.......KMK............",
    "...........K.........K............."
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
    const k = (t + 27) % 64;
    const finish = pulse(k, 11, 21, 39, 54);
    const swing = .82 * pulse(k, 16, 24, 43, 57);
    paint(poles);
    tilt(left, 6, 23, swing);
    tilt(right, 47, 23, -swing);
    if (finish > 0) {
      const s = finish + .11 * pulse(k, 18, 22, 23, 28);
      stretch(medal, 26, 24, s, s);
    }
    if (k > 22 && k < 33) shine(17, 13, 3);
    const colors = ["R","G","c","X","h"];
    for (let i = 0; i < 10; i++) {
      const age = k - 18 - i % 5 * 2;
      if (age < 0 || age > 20) continue;
      const x = 26 + (i % 2 ? 1 : -1) * Math.round(12 + age * .72 + Math.sin(i * 3 + age * .49) * 2);
      const y = 20 - Math.round(.22 * age * (16 - age)) + (i % 5 - 2) * 3;
      stroke(x, y, x + (age % 2 ? 2 : -2), y + 2, 2, colors[i % 5]);
    }
    return canvas;
  };
})();
return finishline_16bit;
}
]);
