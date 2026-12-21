window.pixelBatch("801-16bit",[
function(){
const capybara_plain_16bit = (() => {
  // カピバラ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#e58a60", j: "#452324",
    H: "#743d26", J: "#a35c32", O: "#bd733a", T: "#e29c54",
    I: "#ffd18a", F: "#fff2ce", y: "#925334"
  };

  const farEar = { x: 33, y: 0, rows: [
    "...KKKK...",
    "..KHHHHK..",
    ".KHHJJHHK.",
    "KHJJJjJHHK",
    "KHJJjjjJHK",
    "KHJjjjjjHK",
    "KHJJjjjJHK",
    "KHHJJjJHHK",
    "KHHHHJJHK.",
    ".KKHHHHHK.",
    "...KKHHK..",
    ".....KK..."
  ] };

  const turnedFarEar = { x: 34, y: 1, rows: [
    "....KKKKK...",
    "...KHHHHHK..",
    "..KHHJJJJHK.",
    ".KHJjjjjJJHK",
    "KHJJjjjjjJHK",
    "KHJjjjjjjHK.",
    "KHJjjjjjJHK.",
    "KHJJJjjJHK..",
    "KHHHHHHHK...",
    ".KKKHHHK....",
    "....KKK....."
  ] };

  const capybara = { x: -2, y: 3, rows: [
    "................................KKKKKKKKK.................",
    "............................KKKKKKKKKKKKKKKKK.............",
    "..........................KKKKKKKHHHHHHHKKKKKKK...........",
    ".........................KKKKHHHHHJJJJJJHHHHKKKKK.........",
    ".......................KKKKHHHOOOOOOTTTTTTJJHHKKKK........",
    ".............KKKKKKKKKKKKKHHOOOTTTTTIIIIITTTJJHHKKK.......",
    "..........KKKKKKKKKKKKKKHHJOOOTTIIIIIIIIITTTTTJJHKKK......",
    "........KKKKKKHHHHHHHHHHJJOOOTTTIIIIITTTTTTTTTTTJJKKK.....",
    ".......KKKKHHHHHJJJJJJJJOOOTTTTTTTTTTTTTTTTTTTTTOJJKKK....",
    ".....KKKKHHHJJJJJJOOOOOOOOTTTTTTTTTTTTTTTOOOOTTTTOJHKKK...",
    "....KKKKHHJJOOOTIIIITTTTTTTTTTTTTTTTTTTOOOOOOOOTTOJJHKK...",
    "...KKKHHHJJOIIIIIIIITTTTTTTTTTTTTTTTTTTTOOOOOOOJJJOJHKKK..",
    "..KKKHHJJOOTIIIIITTJTTTTTOTTTTTTOOOOTTTTOOOOOJJJHHHHHHKKK.",
    "..KKHHJJOTTTTTTTTTTJTTTTTOTTTTTOOOOOOOOOOOOJJJHHHHHHHHHKK.",
    ".KKKHJJOTTTTTTTTTTJTTTTTTOOTTOOOOOOOOOOOOOJJHHyyHHKKKHHKKK",
    ".KKHHJJTTTTTTTTTTTTTTTTOOOOTOOOOOOOOOOOOOJJHyyyyyKKKKKHHKK",
    ".KKHJJOTTTTTTTTTTTTTOOOOOOOOOOOOOOOOOOOOJJHyyyyyyHKKKHHHKK",
    "KKKHJJTTTTTTTTTTTTTTOOOOOOOOOOOOOPPPOOOJJHyyyyyyyHHHHHHKKK",
    "KKHJJOTTTTTOOOOTTTTTTOOOOOOOOOOPPPPPPPOJHyjjyyyyyHHHHHHKK.",
    "KKHJJTTTTTOOOOOOOOOOOOJOOOOOOOOOOPPPOOOJHyyyyyyyyyyHHHHKK.",
    "KKHJOOTTTTOJJOOOOOOOOOJOOOOJOOOOOOOOOOOJHyyyjjyyyyyyyyJKK.",
    "KKHJOOOTTOOJJJJOOOOOOJOOOOOJOOOOOOOOOOOJHyyyyKKyyyyyKKKKK.",
    "KKHJJOOTOOOJJJJJJOOOOOOOOOJJJOOOOTTTOOOJHHyyyyyKKKKKyHKK..",
    "KKHJJOOTOOOJJJJJJJOOOOOOOOJJJOOOOTTTTTTTJHHyyyyyyyyyHJKK..",
    "KKHJJOOTOOOOOJJJJJOOOOOOOJJJJJOOOTTTTTTTTJHHHyyyyHHHHKKK..",
    "KKHJJJOOOOOOOOOOJJJOOOOOOOJJJJJJOOTTTTTTTJJHHHHHHHHHKKK...",
    "KKHJJJOOOOOOOOOOJJJOOOOOOOOJJJJJJJTTTTTTTTJJJJHHHHJKKK....",
    "KKHJJJJOOOOOJOOOOJJOOOOOOOOOJJJJJJTTTTTTTTJJJJJJJJKKK.....",
    "KKKHJJJJJOJJJOJJJJJOOOOOOOOOOJJJJTTTTTTTTJHHHHHKKKKK......",
    ".KKHJJJJJJJJJJJJJJJOOOOOOOOOHJJJJTTTTTTTHHHHHHjKKKK.......",
    ".KKKHJJJJJJJJJJJJJJOOOOOOOOOHJJJJJTHTTJHHHHHHHjKK.........",
    "..KKHJJJJJJJJJJJJJJJJJJOOOOOJHJJJJHHJHHHKHHHHHjKK.........",
    "..KKHJJJJJJJJHHJJJJJJJJJJJJJJHJJJJHHJHHKKHHHHHjKK.........",
    "..KKHHJJJJJJJHHHHHHHHHHHHHHHHHJJJJHHHHHKKjHHHHjKK.........",
    "..KKKHHJJJJJHHKKHHHHHHHHHHHHHHJJJJHHHHKKKjHHHHjKK.........",
    "...KKHHJJJJJHKKKKKjjHHHjKKKKHHHJJJHHHKKKKKKHHHjKK.........",
    "...KKHHJJJJHHKKKKKKjHHHjKKKKKHHJJJHHHKK.KKKJJHjKKK........",
    "...KKHHHHHHHHKK..KKjJJHjKKKKKHHHHHHHjKK..KKJJHjjKKK.......",
    "...KKKHHHHHHHKK..KKjJJHHHKKKKKHHHHHHHKKK.KKJJHHHjKKK......",
    "....KKHHHHHHHKKK.KKjJJHHHKK.KKHHHHHHHHKK.KKHHHHHHjKK......",
    "....KKKHHHjHHHKK.KKjjjjjjKK.KKKHHHjHHHKK.KKjjjjjjjKK......",
    ".....KKjHHHHHHKK.KKjjjjjjKK..KKjHHHHHHKK.KKjjjjjjjKK......",
    ".....KKjHHHHjjKK.KKKKKKKKKK..KKjHHHHjjKK.KKKKKKKKKKK......",
    ".....KKjjjjKjjKK..KKKKKKKK...KKjjjjKjjKK..KKKKKKKKK.......",
    ".....KKKKKKKKKKK.............KKKKKKKKKKK..................",
    "......KKKKKKKKK...............KKKKKKKKK..................."
  ] };

  const ear = { x: 18, y: 0, rows: [
    "....KKKKK....",
    "...KHHHHHK...",
    "..KHHTTTTHK..",
    ".KHOOOOOOOHK.",
    "KHOOHHHHHOOHK",
    "KHOOHHjHHOOHK",
    "KHOHjjjjjHOHK",
    ".KOOHjjjjHOHK",
    ".KOOHjjjHOOHK",
    ".KHOOHjjHOOHK",
    ".KHHOHjHOOOHK",
    "..KHOOJJJJHK.",
    "...KHOJJJJHK."
  ] };

  const earHalf = { x: 16, y: 0, rows: [
    "....KKK.......",
    "..KKHHHKKK....",
    ".KHHHTOOHHK...",
    ".KHOTOOOOOHK..",
    "KHHTHHHHHOOHK.",
    "KHOOHjjjjHOOHK",
    ".KHOHjjjjjHOHK",
    ".KHOOHjjjjHOHK",
    "..KHOOHjjjHOHK",
    "..KHOOOHjHHOHK",
    "...KHOOOHHHOHK",
    "....KHOOJJJJHK",
    ".....KKHJJJJK."
  ] };

  const earFlick = { x: 15, y: 0, rows: [
    "....KKK........",
    "..KKHHHKKK.....",
    ".KHHHTOOHHK....",
    ".KHOTOOOOOHK...",
    "KHHTHHHHOOOHK..",
    "KHOOHjjjjHOOHK.",
    ".KHOHjjjjjHOHK.",
    ".KHOOHjjjjHOHK.",
    "..KHOOHjjjHHOHK",
    "..KHOOOOHjHHOHK",
    "...KHHOOOHHHOHK",
    "....KKHHOOJJJHK",
    "......K...JJJ.."
  ] };

  const eye = { x: 32, y: 14, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KHHHK",
    ".KKK."
  ] };

  const halfLid = { x: 32, y: 16, rows: [
    ".KKF.",
    "KKKKK",
    "KHHHK",
    ".KKK."
  ] };

  const closed = { x: 31, y: 17, rows: [
    "KK...KKK",
    "KKKKKKKK",
    ".KKKKK.."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const flick = pulse(t, 6, 9, 10, 15) + .6 * pulse(t, 17, 19, 20, 24);
    const far = pulse(t, 43, 46, 47, 52);
    if (far > .66) paint(turnedFarEar);
    else paint(farEar, Math.round(1.75 * far));
    paint(capybara);
    paint(flick > .77 ? earFlick : flick > .29 ? earHalf : ear);
    const blink = Math.min(Math.abs(t - 32.5), Math.abs(t - 60.5));
    paint(blink < 1 ? closed : blink < 2 ? halfLid : eye);
    return canvas;
  };
})();
return capybara_plain_16bit;
},
function(){
const dog_16bit = (() => {
  // 犬　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", j: "#482333", H: "#673326",
    J: "#914628", O: "#bf6e31", T: "#efa242", I: "#ffdb90",
    F: "#fff2ce", p: "#ff90b5", u: "#ffcedc"
  };

  const tail = { x: -1, y: 9, rows: [
    "....K..............",
    "...KHKK............",
    "..KHOHHK...........",
    ".KHOTOHHK..........",
    "KHOOTTOHHK.........",
    "KHOTIIOOHK.........",
    "KHOTIITOHHK........",
    "KHOOIIIOOHK........",
    ".KHOTIITOHHK.......",
    ".KHOOIITOOHHKKKK...",
    ".KHOOIITTTTHHHHHKK.",
    ".KHOOOTTTTTTTTOHHHK",
    "..KHOOTTTTTTTOOOOHK",
    "...KHOOOTTTTTOOOOK.",
    "....KHOOOOTTOOOOHK.",
    "....KHHOOOOOOOOOHK.",
    ".....KHHOOOOOOOOK..",
    "......KHHOOOOOOOK..",
    ".......KHHHOOOOHK..",
    "........KKHHHOOK...",
    "..........KKKHHK...",
    ".............KK...."
  ] };

  const pup = { x: 4, y: 0, rows: [
    "............................KKKKK.....KKK.........",
    "........................KKKKTTTTTKKKKKHHHKK.......",
    "......................KKTTTTTTTIIITTTHHHHHHKK.....",
    "...................KKKHTTTTIIIIIFFFFTTHHHHHHHK....",
    "................KKKHHHTTIIIIIIIIFFFFIITTHHHHHHK...",
    "..............KKHHHJJJHHIIIIIIIIFFFFIIIITHHHHHK...",
    ".............KHHHJJJOOOJHHIIIIIIFFFFFIIIITHHHHHK..",
    "............KHHJOOOOOOJJHHTTTTTIIFFFFIIIITOHHHHK..",
    "............KHJOOTTOOOJHHTTTTTTTTFFFFIIIIITHjHHK..",
    "...........KHHJOTTTOOJJHHTTTTTTTTFFFFTTIIITOjjHHK.",
    "..........KHHJOTTTOOJJHHTTTTTTTTTFFFFTTTKKITHjjHK.",
    "..........KHHJOTTOOJJJHHTTTKKKTTTFFFFTTKWWKTHjjjK.",
    ".........KHHJOTTTOOJJHHTTTKKWWKTTFFFFFTKWWKTOjjjK.",
    "........KHHJJTTTOOJJJHHTTTKKWWKTFFFFFFTKKKKTOHjjK.",
    "........KHHJOTTOOOJJHHTTTTKKKKKTFFFFFFFKJJKTOHjjjK",
    ".......KHHJJOOOOOJJJHHTTTTKKKKKFFFFFBBBBBKFOOHjjjK",
    ".......KHHJJOOOOOJJJHHTTTTKJJJKFFFWBBBBBBBWWWHjjjK",
    ".......KHHJOOOOOOJJJHHTTTTFKKKFFFWKBBBBBBBKPPWFjjK",
    ".......KHHJOOOOOOJJJHHTTIFFFFFFFWWKBBBBBBBKPPPWFjK",
    "........KHJOOOOOJJJJJHIIIPPPFFFFWWKKBBBBBKKPPWWFK.",
    "........KHJJJOOOJJJJJHIPPPPPPPFFWWWKKKKKKKWWWWWFFK",
    ".......KHHJJJJJJJJJJJHIIFPPPFFFFFWWWWKKKWWWKWWFFFK",
    ".......KHHHJJJJJJJJJJHIIFFFFFFFFKKWWWWWWWKKKWFFFFK",
    "......KHJJHHHJJJJJJHHHIIIFFFFFFFKKKKKWWKKKMKFFFFK.",
    "......KHOOIIHHHJJHHHHIIIIFFFFFFFKKMMKKKKMMMFFFFFK.",
    ".....KHOTIIIIHHHHHHTHIIIIIFFFFFFFKMMMMMMMMKFFFFK..",
    ".....KOTTIITTTTHHTTTTIIIIIIIFFFFFKKMMMMMMMKFFIK...",
    "....KHTTTTTTTTTTTTTTFFIIIIIIIIFFFKKMMMMMMKFIIK....",
    "....KJTTTTTTTTTTTTTTFFFFIIIIIIIIIIKKMMMKIIIKK.....",
    "...KHJTTTTTTTTTTTTTTTFFFFFIIIIIIIIIIKKIIIKK.......",
    "...KJJTTTTTTTTTTTTTTOFFFFFFFFFIIIIIIIHKKK.........",
    "..KHJOTTTTTTTTTTTTTTOOFFFFFFFFFFFJHHJHK...........",
    "..KJJOTTTTTTTTTTTTTOOOFFFFFFFFFFFJHOJHK...........",
    ".KHJJOTTTTOOOOOOOOOOOOOFFFFFFFFFFHHOJHK...........",
    ".KHJJOTTTOOOOOOOOOOOOOOFFFFFFFFFJHHOJHK...........",
    ".KHHJJTOOOOOJJJJJJJJJJFFFFFFFFFFHHOOJHK...........",
    ".KHHJJOOOOOJJJJJJJJJJJFFFFFFFFFJHHOOJHK...........",
    "..KHHJJOOJJHHHHHHHHHKKKFOOFFFFFHHOOOJHK...........",
    "..KHHJJOJJJKKKHJJJHK..KOOOFFFFKKKOOOJHK...........",
    "..KHHJJJJJHK.KHJJJK...KOOOFFJJK.KOOOJHK...........",
    "..KHJJJJJJHK.KHJJHK...KOOOJJJHK.KOOOJHK...........",
    "..KHJJJJJHHK.KHJJHKK..KJOOJJJHK.KOOOJHKK..........",
    ".KHJIFFFFIIK.KIIIIIHK.KJOFFFFFKK.KIIIIIIK.........",
    ".KHIFFFFFFIK.KIIIIIIK.KJFFFFFFFIKKIIIIIIIK........",
    ".KIIFFFFFFIK.KIIIIIIK.KIFFFFFFFIKKIIIIIIIK........",
    ".KIIIFFFFIIK.KIIIIIHK.KIIFFFFFIIKKIIIIIIK.........",
    "KHHIIIIJIIIK..KKKKKK..KHIIIIJIIIK.KKKKKK..........",
    "KHHHIIIJIIIK..........KHHIIIJIIHHK................",
    ".KKKKKKKKKK............KKKKKKKKKK................."
  ] };

  const tongue = { x: 39, y: 25, rows: [
    "...Rp...",
    "..pRpp..",
    ".ppRppp.",
    "MppRpupM",
    "MppRpupM",
    "MppppupM",
    ".MppppM.",
    "..MppM..",
    "...MM..."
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
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const wave = Math.sin(t * Math.PI / 6);
    tilt(tail, 12, 24, wave * .43);
    paint(pup);
    const pant = pulse(t, 5, 12, 33, 44);
    if (pant) stretch(tongue, 42, 25, .9 + .1 * pant, pant * (.85 + .15 * wave));
    return canvas;
  };
})();
return dog_16bit;
},
function(){
const cat_16bit = (() => {
  // 猫　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#535165", S: "#888c9e",
    A: "#b8bfcb", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", N: "#237942", p: "#ff90b5"
  };

  const tail = { x: -1, y: 1, rows: [
    "............KK.....",
    ".........KKKDDKK...",
    ".......KKDDDBBDDKK.",
    "......KDDDBDDBBBDDK",
    ".....KDDBBBDDSSBBDK",
    ".....KDBBSSDDDSSBDK",
    "....KDBBSSSSDDSSBDK",
    "...KDDBBSSSSDDBBBDK",
    "..KDDBBSSSBDDDDDDDK",
    "..KDBBSSSBDKKKKKKK.",
    ".KDBBBSSSBDK.......",
    ".KDDDSSSBDK........",
    ".KDDDDDSBDK........",
    ".KDBDDDDDK.........",
    ".KDBBSDDDK.........",
    "KDBBSSSBDK.........",
    "KDBBSSSBDDK........",
    "KDBBSSSSBDK........",
    "KDBBSSDDDDK........",
    "KDDDDDDDDDKK.......",
    ".KDDDDDSBDDDKK.....",
    ".KDDBBBSSBBDDDKK...",
    "..KDBBBBSBBBBDDDK..",
    "..KDDBBBSSBBBBBDDK.",
    "...KDBBBBSSBBBBBK..",
    "...KDDBBBBSBBBBDK..",
    "....KDBBBBBSBBBK...",
    "....KDDDBBBBBBDK...",
    ".....KKDDDDBBDK....",
    ".......KKDDDDDK....",
    ".........KKDDK.....",
    "...........KK......"
  ] };

  const tabby = { x: 5, y: -1, rows: [
    "................KK.........................K......",
    "...............KDDKK......................KDKK....",
    "...............KDSDDK...................KKDDSDK...",
    "...............KDSSDDKK................KDDDSSDK...",
    "...............KDSSSSDDK..............KDDDSSSDK...",
    "...............KDSSSSSDDK...........KKDDDSSpSDK...",
    "...............KDSpSSSSDDKK.KKKKKK.KDDDDSSppSDK...",
    "...............KDSppSSSSDDDKADDDDDKDDDDSSpppSDK...",
    "...............KDSpppSSSADAAADDDDDAAADSSSpppSDK...",
    "...............KDSpppDADDDDAADDDDAAADDADppppSDK...",
    "..............KDSSppSADDDDDAADDDDAAADDDDSpppSDK...",
    "..............KDSSpSAAADDDDDADDDDAAADDDAASppSDK...",
    "..............KDSSSAAAAADDDDADDDDAADDDAAAASpSDK...",
    "..............KDSSAAAAAAADDDDADDAAADDAAAAAASSDK...",
    "..............KDDSAAAAAAAAADDAADAAADAAAAAAASDDK...",
    "..............KDSSAAAAAAAAAAAAAAAAAAAAAAAAASSDK...",
    "..............KDSAAAAAAAAAAAAAAAAAAAAAAAAAAASDK...",
    "..............KDDDAAAAAAAAAAAAAAAAAAAAAAAAAASSK...",
    ".............KDDDDDDAAAAAAAAAAACCCCCAAAAAAAASSDK..",
    ".............KDSSDDDDDAAAAACCWWWCCCCCWWWAAASSSDK..",
    ".............KDSSSADDDAAACWWWWWWWWWWWWWWWWWSSSDK..",
    "..........KKKKDSSSAAAAAACWWWWWWWWWWWWWWWWWWWSSDK..",
    ".......KKKDDDDDDSSSAAAAPPPWWWWWWMMMMMWWWWPPPPDDK..",
    "......KDDDBBBBDDDDDDDPPPPPPPWWWWWMMMWWWWWPPPPDKKK.",
    ".....KDDDBDDSSDDDDDDDDDDDDWWWWWWWWDWWWWWWWWWWDDDDK",
    ".....KDDDDDDAADDDSDDDDCCWWWWWWWWDDWDDWWWWWDDDDKKK.",
    "....KDDBDDDDDADDDDSSSSCCDDWWWWWDWWWWWDWWWWWWCK....",
    "...KDDBSADDDDAADDDDSSDDDCWWWWWWWWWWWWWWWWWDDKK....",
    "...KDBSAADDDDAADDADDDSSCCCWWWWWWWWWWWWWWWWWCDDKK..",
    "..KDBSAAADDDDAADDAADDDSSCCCCCWWWCCCCCWWWCCCKKKDDK.",
    "..KDSAAAADDDAAADAAACDDDDSCCCCCCCCCCCCCCCCCK...KK..",
    ".KDDSSSSSSDDSSSSSSSSCDDDDDDCCCCCCCCCCCCCKK........",
    ".KDDSSSSSSDSSSSSSSSSCCCCDDDDDDDCCCCCDKKK..........",
    "KDDDSSSSSSDSSSSSSSSSSCCCCCCCDDDDDDDBDK............",
    "KDDBSSSSSSSSSSSSSSSSSCCCCCCCCCCBDDSBBDK...........",
    "KDBBBBSSSSSSSSSSSSBBBCCCCCCCCCBBDDSSBDK...........",
    "KDBBBBBBBSSSSBBBBBBBBBCCCCCCCCBBDSSSBDK...........",
    "KDDSSBBBBSSBBBBBBBBBBBCCCCCCCBBDDSSSBDK...........",
    "KDDSSSSSSSBBBBBBBDDDDDBSSCCCCBBDSSSSBDK...........",
    ".KDSSSSSBBBDDDDDDDDDDDBSSCCCBBBDSSSSBDK...........",
    ".KDBBBBBBKKKDDDDBDKKKDDBSCBBBBKKKSSSBDK...........",
    ".KDBBBBBBK.KSSSSBDK.KDDBSBBBBBK.KSSSBDK...........",
    ".KDBBBBBBK.KSSSSBDK.KDDBBBBBBDK.KSSSBDK...........",
    ".KDBBBBBDK.KSSSSBDK.KDDBBBBBBDK.KSSSBDK...........",
    ".KDCWWWWWK.KSSSSBDK.KDDDCWWWWCK.KSSSBDKK..........",
    ".KCWWWWWWK.KBCCCCCK..KDCWWWWWWK.KCCCCCCCK.........",
    "KCWWWWWWWK.KDCCCCCK..KCWWWWWWWK.KCCCCCCCK.........",
    "KCCWWWWWWK..KCCCCCK..KCCWWWWWWK.KCCCCCCCK.........",
    "KDCCWWBWWK...KKKKK...KDCCWWWBCKKKKKKKKKK..........",
    "KDDCCCBCCK...........KDDCCCCBCDDDK................",
    "KDDDDDDDDK...........KDDDDDDDDDDK.................",
    ".KKKKKKKK.............KKKKKKKKKK.................."
  ] };

  const eyes = { x: 30, y: 14, rows: [
    ".KKK..........KKK.",
    "KKWWK........KKWWK",
    "KKWWK........KKWWK",
    "KKKKK........KKKKK",
    "KKKKK........KKKKK",
    "KNNNK........KNNNK",
    ".KKK..........KKK."
  ] };

  const blink = { x: 29, y: 17, rows: [
    "KK...KKK.....KK..KKK",
    "KKKKKKKK.....KKKKKKK",
    ".KKKKK........KKKK.."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const a = t * Math.PI / 32;
    bend(tail, (j, y) => (29 - y) * .14 * Math.sin(2 * a - .07 * y));
    paint(tabby);
    paint(t >= 20 && t <= 22 || t === 50 || t === 51 ? blink : eyes);
    return canvas;
  };
})();
return cat_16bit;
},
function(){
const rabbit_plain_16bit = (() => {
  // ウサギ　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", H: "#733828",
    p: "#ff90b5", u: "#ffcedc"
  };

  const far = { x: 28, y: -1, rows: [
    "...........KK.....",
    ".........KKBBK....",
    ".......KKBBBABK...",
    "......KBBBAWWABK..",
    "......KBAWWWWWABK.",
    ".....KBAWWWWWWABBK",
    ".....KBAWWWWWWWABK",
    "....KBAWWWpppWWABK",
    "....KBAWWppppWWABK",
    "...KBAWWWppppWWABK",
    "...KBAWWpppppWWABK",
    "..KBAWWWpppppWWABK",
    "..KBAWWppppppWAABK",
    "..KBAWWppppppWABBK",
    "..KAWWpppppppAABK.",
    ".KBAWWppppppWABBK.",
    ".KBAWWppppppAABBK.",
    ".KBAWWpppppWABBK..",
    ".KBAWWpppppAABBK..",
    ".KBAWWppppWABBK...",
    ".KAWWWppppAABBK...",
    "KBAWWWpppWABBK....",
    "KBAWWWpppABBBK....",
    "KBBAAAppAABBK.....",
    ".KBBAAAAABBK......",
    "..KKBBAAABK.......",
    "....KKBABBK.......",
    "......KKBK........",
    "........K........."
  ] };

  const bun = { x: -2, y: 14, rows: [
    "..............................KKKKKK...............",
    "..........................KKKKCWWWWWKKKK...........",
    "........................KKCWWWWWWWWWWWWWK..........",
    "......................KKCCWWWWWWWWWWWWWWWKK........",
    ".....................KCCWWWWWWWWWWWWWWWWWWWK.......",
    "....................KCCWWWWWWWWWWWWWWWWWWWWWK......",
    "...................KCCWWWWWWWWWWWWWWWWWWWWWWWK.....",
    "..................KCCCWWWWWWWWWWWWWWWWWWWWWWWCK....",
    "..................KCCWWWWWWWWWWWWWWWWWWWWWWWWWK....",
    ".................KCCCWWWWWWWWWWWWWWWWWWWWWWKKWCK...",
    ".................KCCWWWWWWWWWWKKKKWWWWWWWWKWWKWK...",
    "................KCCCWWWWWWWWWKKKWWKWWWWWWWKWWKWCK..",
    "................KCCCWWWWWWWWWKKKWWKWWWWWWCKKKKWCK..",
    "..............KKACCCWWWWWWWWWKKKKKKWWWCWWWKHHKWWK..",
    ".............KACCCCCWWWWWWWWWKKKKKKWWCWWWWWKKWWWWK.",
    "...........KKCWWWCCCWWWWWWWWWKHHHHKWCCWWWWWWWWWWWK.",
    "..........KCCWWWWBCWWWWWWWpppWKKKKWWCWWWWWWWWpppWWK",
    ".........KCCWWWWWWCWWWWWpppppppWWWWWCWWWWWWWWpppWWK",
    "........KCCCWWWWWWBWWWWpppppppppWWWWCWWWWWWWWWWWWWK",
    "........KCCWWWWWWWBCWWWWpppppppWWWWCCCWBWWWWWWWWWCK",
    ".......KCCCCWWWWWWWBWWWWWWpppWWWWWWWCCBWBWWWWWWWWK.",
    ".....KKKCCCCWWWWAAAABWWWWWWWWWWWWWWWCBCWWBWWWWWWCK.",
    "...KKAAACCCCCWAAAAAABBCWWWWWWWWWWWWWWCCCCCWWWCCCK..",
    "..KCWWWSCCCCAACCCCCAABBBCWWWWWCWWWWWCCCCCCCCCCCK...",
    ".KCWWWWSCCCACCCCCCCCCAABBBCCCCCCCCCCCCCBBCCCKKK....",
    ".KWWWWWSCCCACCWWWWCCCAAABBBBBBCCCCCBBBBBBKKK.......",
    "KCCWWWWSCCACCCWWWWCCCCAAAABBBBBBBBBBBBBSK..........",
    "KCCCWWWSACAACCCCCCCCCAAAAAASSWBBBBBAAAASK..........",
    "KCCCCCCCSCAACCCCCCCCCAAAAAASSWWWCBBAAASK...........",
    "KSCCCCCCSBAAAACCCCCAAAAAAAASSBWWCBBAAASK...........",
    ".KCCCCCCSBAAAAAAAAAAAAAAAAASSBWWCBBSSSSSK..........",
    ".KSCCCCCCBSAAAAAAAAAAAAAAASSSBWWCBBWWWCCSK.........",
    "..KSSAAAAASAAAAAAAAAAAAAAASSSWWWCBBBAAAASSK........",
    "...KSSSSSSBSAAAAAAAAAAAAASSSBWWWCCCBBBAAASBK.......",
    "....KKSSSKBBSSAAAAAAAAAAAAABBWWWWWCCBBBAASBK.......",
    "......KKK.KBBSSSAAWWWWWWWWWAWWWWWWWWCCBBSSBK.......",
    "...........KBBSSSCCCCCCCCCCASWWWWWWWWCCBSBK........",
    "............KBBBSACCCCCCSCAASCCCCCCSCCCBBK.........",
    ".............KBBBSAAAAAASAASCCCCCCCSCCBBK..........",
    "..............KKKBSSSSSSSSSBBBBBBBBSBBBK...........",
    ".................KKKKKKKKKKKKKKKKKKKKKK............"
  ] };

  const near = { x: 9, y: -1, rows: [
    ".....KK..............",
    "....KBBKKK...........",
    "...KBCCBBBK..........",
    "..KBCCCWWCBK.........",
    ".KBCWWWWWWCBK........",
    "KBCCWWWWWWWCBK.......",
    "KBCCWWWppWWWBBK......",
    "KBCWWpppppWWWBBK.....",
    "KBCWWppuuppWWWBK.....",
    "KBCWWppuuupWWWBBK....",
    "KBCWWWppuuppWWWBK....",
    "KBCCWWppuuuppWWBBK...",
    ".KBCWWpppuuppWWCBK...",
    ".KBCCWWppuuuppWWBBK..",
    "..KBCWWWppuuppWWCBK..",
    "..KBCCWWpppppppWCBK..",
    "...KBCWWWppppppWWBK..",
    "...KBCCWWWpppppWWCBK.",
    "....KBCCWWWpppppWCBK.",
    "....KBBCCWWpppppWCBK.",
    ".....KBBCCCWppWWWWBK.",
    "......KBBCCCWWWWWWCBK",
    ".......KBBCCCWWWWWCBK",
    "........KKBCCCCCCBBBK"
  ] };

  const nose = { x: 35, y: 31, rows: [
    "MpppM",
    ".MMM.",
    "..M.."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 68;
    const a = pulse(t, 6, 12, 14, 24);
    const b = pulse(t, 24, 29, 32, 44);
    tilt(far, 33, 23, .33 * b);
    paint(bun);
    tilt(near, 23, 21, -.37 * a + .1 * b);
    const sniff = t % 17;
    paint(nose, 0, sniff === 2 || sniff === 5 ? -1 : 0);
    return canvas;
  };
})();
return rabbit_plain_16bit;
},
function(){
const horse_16bit = (() => {
  // 馬　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    P: "#ff8980", j: "#351b28", H: "#703329", J: "#a04b2c",
    O: "#c66f35", T: "#ea9647", I: "#e6a05d", F: "#fff2ce",
    w: "#b4734b"
  };

  const tail = { x: -2, y: 19, rows: [
    "..........K.........",
    ".........KjKK.......",
    ".......KKjHjjKK.....",
    "......KjjHHJHjjKK...",
    ".....KjjHHJJHHHjjK..",
    "....KjjHHOJHHHHjjjK.",
    "....KjHHOJJHHHHHjjK.",
    "...KjjHJOJHHHHHHjjjK",
    "...KjHHOJJHHHHHjjjjK",
    "..KjjHJJJHHHHjjjjKK.",
    "..KjjHJJJHHjjjKKK...",
    ".KjjHJJJJHHjjK......",
    ".KjjHJJJJHHjjK......",
    ".KjjHJJJJHHjjK......",
    "..KjjHJJHHHjjK......",
    "..KjjHJJHHHjjK......",
    "..KjjHHJHHHjjK......",
    "..KjjHHJHHHjjK......",
    "...KjjHHHHHjjK......",
    "...KjjHHHHjjK.......",
    "...KjHHHHHjjK.......",
    "..KjjHHHHjjK........",
    "..KjHHHHHjK.........",
    ".KjjHHHjjjK.........",
    ".KjHHjjjjK..........",
    "KjjjjKKKK...........",
    ".KKKK..............."
  ] };

  const body = { x: 8, y: 5, rows: [
    ".........................KKK..........",
    ".......................KKjjjKKKK......",
    ".....................KKjjjjjjjjjK.....",
    "...................KKjjjjHHjjjjK......",
    ".................KKjjjjHHHHHHjjKK.....",
    "................KjjjjHHHHHHHjjjjjK....",
    "...............KjjjHHHHHHHHHjjHjjjK...",
    "................KKjjjjHHHHHjjJHHjjjK..",
    ".................KjjjHHHHHjjjJJHHjjjK.",
    "................KjjHHHHHHHjjJJJJHHjjK.",
    "................KjHHHHHHHjjjJJJJHHjK..",
    "...............KjHHHjHHHHjjJJJJJJHjK..",
    "..............KjjjjjHHHHjjJJJJJJJjjK..",
    "..........KKKKjjjKjjHHHjjjOJJJJJHjjK..",
    "......KKKKjjjjjjjKjHHHHjjOOJJJJJHjK...",
    ".....KjjjjjJJJJJJjHHHHjjjOOJJJJJHjK...",
    "....KjjHJJTTTOOJjjjjjjjjOOOJJJJHHjK...",
    "...KjJJOTTTTTOOOOJjjjjjjOOJJJJJHjjK...",
    "..KjJJTTTTTOOOOOOOOJJjjJOOJJJJJHjK....",
    ".KjJJOTTTOOOOOOOOOOOOJJJOOJJJJHHjK....",
    "KjJJJOOOOOHHOOOJJJJJJJJOOOJJJJHHjK....",
    "KjJJOOOOOJHHJJJJJJJJJJJOOJJJJJHHjK....",
    "KJJOOOOOOJHHHJJJJJJJJJJOOJJJJHHjK.....",
    "KJOOOOOOJJJHHJJJJJJJJJJOOJJJJHHjK.....",
    "KJJOOOOOJJJHHJJJJJJJJJJJJJJJJJHjK.....",
    ".KJJJOOJJJJHHJJJJJJJJJJJJJJJJJJHjK....",
    ".KJJJJJJJJJHHHJJJJJJJJJJJJJJJJJHjK....",
    ".KjJJJJJJJJJHHJJJJJJJJJJJJJJJJJJHjK...",
    "..KjJJJJJJJJHHJJJJJJJJJJJJJJJJJJHjK...",
    "..KjHJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjK..",
    "..KjHHHHJJJJJJJJJJJJJJJJJJJJJJJHHHjK..",
    "..KjHHHHHHjJJJJJJJHHHHHHHHJJJJJHHHjK..",
    ".KjHHHHHHHjHHjjjjjHHHHHHHjjjHHHHHHjK..",
    ".KjHHHHKKKjHjjKKKjjjjjjjHHKKKHHHHjjK..",
    ".KjHHHHK.KHHjK...KKKKjjHHHK.KHHHHjjK..",
    ".KjHHHHK.KHjjK......KjjHHHK.KHHHHjjK..",
    "KjHHHHHK.KHjjK......KjjHHHK.KHHHHjjK..",
    "KjHHHHHK.KHHjjK.....KjjHHHK.KHHHHjK...",
    "KjHHHHHK.KHHjjK.....KjjHHHK.KHHHHjK...",
    "KjIIIIIK.KHHjjK.....KjjHHHK.KFFFFjK...",
    "KjIIIIIK.KHHjjK.....KjjHHHK.KFFFFjK...",
    "KjIIIIIK.KHHHjjK....KjjHHHK.KFFFFjK...",
    "KjIIIIIK.KHHHjjKK...KjjHHHK.KFFFFjKK..",
    ".KIIIIIK.KHKKKKKKK...KjKKKK.KFKDDDDKK.",
    ".KKDDDDK.KKKKKKKKKK..KKKKKK.KKDBBBDDKK",
    "KKDBBBDK.KKKKKKKKKK..KKKKKK.KKBBBBBDKK",
    "KKDBBBDK.KKKKKKKKKK..KKKKKK.KKDBBBDDKK",
    "KKKDDDDK.KjKKKKKKK....KKKKK.KKKDDDDKKK",
    ".KKKKKKK..KKKKKKK......KKK..KjKKKKKKK.",
    "..KKKKK......................KKKKKKK.."
  ] };

  const head = { x: 29, y: -1, rows: [
    "..KK..............KK.......",
    ".KjjKK...........KjjKK.....",
    ".KjjjjKK.........KjJjjK....",
    ".KjJjjjjK.......KjJJjjK....",
    ".KjJJJjjjK..KKK.KjJJjjK....",
    "KjjPJJJjjjKKjjjKjJJJJjK....",
    "KjJPPJJJjjjjHHHjJJJJJjK....",
    "KjJPPPJjjHJJJHHHjJJJJjK....",
    "KjJJPPjjJJJJJHHHHjJJJjK....",
    ".KjJPjJJJJJjjjjjjjjJjjK....",
    ".KjJjHJJJjjJFFFFFJJJjjK....",
    "..KjHHHHjjJJJFFFFOJjjK.....",
    "..KjjHHjjKKKJFFFFOJjjK.....",
    "..KjjjjjKKWWKFFFFOJJK......",
    "..KjjJjKKKWWKFFFFOOJjK.....",
    "..KjKjJKKKKKKJFFFFOJJK.....",
    "...KKjJKKKKKKJFFFFOJJjK....",
    "....KjJKKKKKKJFFFFFOJJK....",
    "....KjJKJJJJKJJFFFFOJJjK...",
    "....KjJJKKKKJJJFwwwwwJJK...",
    "....KjJPPPJJJIIIIIIIIIwjK..",
    "....KPPPPPPPIIIIIIIIIIIwK..",
    "....KjJPPPJIIIIIIIIIIIjIwK.",
    "....KjjJJJJIIIIIIIIIIjjjwHK",
    ".....KjjjJJIIIIIIIIIIIjIwHK",
    "......KKjjJHIIIIIIIIIIIwHHK",
    "........KKjjHIIIIIIIIHHHHK.",
    "..........KjjHHHwwHHHHHHK..",
    "...........KKjHHHHHHHHHK...",
    ".............KKjHHHHHKK....",
    "...............KKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 11, 1, 1);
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
    const t = frame % 72;
    const swish = pulse(t, 7, 16, 24, 36);
    const dip = pulse(t, 32, 45, 49, 65);
    bend(tail, (j, y) => (.17 * (y - 21) * Math.sin(t * Math.PI / 8 + j * .09) - 2) * swish);
    paint(body);
    tilt(head, 35, 16, dip * .29, 0, Math.round(dip * 2));
    return canvas;
  };
})();
return horse_16bit;
},
function(){
const cow_16bit = (() => {
  // 牛　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", j: "#482333",
    H: "#733828", I: "#ffdf9e", F: "#fff2ce", m: "#981859",
    r: "#de4180", p: "#ff90b5", u: "#ffcedc"
  };

  const tail = { x: -1, y: 19, rows: [
    "..............KKK.",
    "............KKDDDK",
    "...........KDCCDDK",
    "..........KDCCCDDK",
    "........KKCCCCDDK.",
    ".......KDCCCCDKK..",
    "......KDCCCDDK....",
    "......KDCCDDK.....",
    "......KDCDKK......",
    ".....KDDCDK.......",
    ".....KDCDDK.......",
    ".....KDCDK........",
    ".....KDCDK........",
    ".....KDCDK........",
    "....KDDCDK........",
    "....KKDCDK........",
    "...KKDKDK.........",
    "...KKDDKK.........",
    "..KKDDDKK.........",
    ".KKKDDDDKK........",
    ".KKDDDDDKK........",
    "KKKDDDDKK.........",
    "KKDDDDKKK.........",
    "KKDDDKKK..........",
    ".KKKKKKK..........",
    ".KKKKKK...........",
    ".KKKKK............",
    "..KK.............."
  ] };

  const cow = { x: 5, y: -1, rows: [
    "............................................KK.....",
    "..............KKKK.........................KDDKK...",
    ".............KDDDDK........................KDIDDK..",
    ".............KDIDDDK.......................KDIDDK..",
    ".............KDIIDDK..........KKKKK.......KDDIDDK..",
    ".............KDIIIDDK......KKKDDDDDKKK....KDIIIDK..",
    ".............KDIIIDDKKKKKKKDDWWWWWCDDDKKKKDDIIIDK..",
    ".............KDIIIIDDDDDDDWWWKKKWWWWWCDDDDIIIIIDKK.",
    ".............KDDDDIIIIIDWKKKFFFFFFFWWWWCDDIIIIDKDDK",
    "............KKDDDDDDIIDWKKKKFFFFFFFWWWWWCDDIDDDDDDK",
    "..........KKDDDDDppDDDWWDDDKKKKKKWWWWWWWWCCDDDDppDK",
    ".........KDDDDDpppppDWDDDDDDDKKKKKWWWWWWWWCDDpppDK.",
    "..........KDDpppppppWDDDDDDDDDKKKKWWWWWWWWWCDpppDK.",
    "..........KDDDpppppDDDDDDDKKKDDKKKWWWWWKKKWCCDpDDK.",
    "..........KKDDDppppWDDDDDKKWWKDKKWWWWWKKWWKWCDDDK..",
    "........KKCCCDDDpppDDDDDDKKWWKDDKWWWWWKKWWKWCDKK...",
    ".......KCCCWWDDDDDDDDDDDDKKKKKDDWWWWWWKKKKKWCCDK...",
    ".....KKCCWWDDWDDDDDDDDDDDKKKKKDDWWWWWWKKKKKWCCDK...",
    "....KCCWDDDDDWWWWDDWDDDDDKHHHKDWWWWWWWKHHHKWCCDK...",
    "...KCCDDDBBDDWWWWDDKDDDDDDKKKDDWWWWWWWWKKKWCCCDK...",
    "..KCCDBBBBBDDDWWWDDKKDDDDDDDDDWWWWWWWWWWWWWCCCDK...",
    "..KCDDBBBBBDDDWWWDDDKKDDDDDDDKWWWWWWWWWWWWCCCDK....",
    ".KCCDBBBBBBDDDWWWDDDCKKKDDDKWWWWWWWWWWWWWCCCCDK....",
    ".KCDDBBBBBBDDDWWDDDDCCCKKWWWWWWWWWWWWWWWCCCCCDK....",
    "KCDDBBBBBBDDDDWWDDDDDCCCWWWWWWWWWWWWWWWCCCCCDK.....",
    "KCDDBBBBDDDDDWWWWDDDDDCCCCWWWWWWWWWWWCCCCCCDDK.....",
    "KCDBBBDDDDDDDWWWWWWDDDCCCCCCCWWWWWCCCCCCCCCDK......",
    "KCDBDDDDDDDDWWWWWWWWWDDDCCCCCCCCCCCCCCCCCDDK.......",
    "KCDDDDDDDDDDWWWWWWWWWWWDDCCCCCCCCCCCCCCCDDK........",
    "KADDDDDDDDDWWWWWWWWWWWWWWDDCCCCCCCCCCCDDKK.........",
    "KADDDDDDDDDDWWWWWWWWWWWWWWWDDDCCCCCDDDKK...........",
    "KDDDDDDDDDDDDWWWWWWKKWWWWWWWWCDDDDDDDDK............",
    ".KDDDDDDDDDDDWWWWWKKKKKKWWWWCCCCAAADDDK............",
    ".KDDDDDDDDDDDDWWWWKKKKKKKKCCCCCAAADDDBDK...........",
    ".KDDDDDDDDDDDWWWWKKKKKKKKKWCDDDDAADDDBDK...........",
    ".KDDDDDDDDDDCCCWKKKKKKKKKKWWWWDDADDDABDK...........",
    ".KDDDDDDDDDCCCCCCKKKKKKKKKWWWWDDDDDAABDK...........",
    ".KDDDDDDDDDCCCCCCKKKKKKKKKKWWWDDDDDAABDK...........",
    ".KDDCCDDDCKKKACCCCKKKKKKKKKWWWDKKKAAABDK...........",
    ".KDDCCCCCCK.KAAAAAAKKKKKKKKWWWDK.KAAABDK...........",
    "..KDCCCCCCK.KAAAAAAKKKKKKKKWWWDK.KAAABDK...........",
    "..KDCCCCCDK.KDDAppppKKKKDWWWWDDK.KAAABDK...........",
    "..KDCCCCCDK.KDjjppppKKKDDWWWWDDK.KAAABDK...........",
    "..KDCCCCCDK..KjjjjppK..KDWWWWDK..KAAABDK...........",
    "..KDCCCCCDK..KjjjjppK..KDWWWWDK..KAAABDK...........",
    "..KKDDDDDKK..KKKKKKKK..KKDDDDDKK.KKKKKKKK..........",
    ".KKDBBBBDDK..KKKKKKKK.KKDBBBBDDK.KKKKKKKK..........",
    ".KKBBBBBBDK..KKKKKKKK.KKBBBBBBDK.KKKKKKKK..........",
    ".KKDBBBBDDKK.KKKKKKKK.KKDBBBBDDK.KKKKKKKK..........",
    ".KKKDDDDDKKDK.KKKKKK..KKKDDDDDKK..KKKKKK...........",
    "..KKKKKKKKKK...........KKKKKKKKK...................",
    "...KKKKKKK..............KKKKKKK...................."
  ] };

  const jaw = { x: 27, y: 16, rows: [
    ".........KKKKKKKK..........",
    "......KKKppppppprKKK.......",
    "....KKppuuuuuuupppprKK.....",
    "...KppuuuuuuuuuuuuupprK....",
    "..KpuuuuuuuuuuuuuuuuuprK...",
    "..KpuuuuuuuuuuuuuuuuupprK..",
    ".KpuuuuHHHuuuuuuuuHHHupprK.",
    ".KppuuHHHHHuuuuuuHHHHHpppK.",
    "KmppuuuHHHuuuuuuuuHHHppppmK",
    "KmppppuuuuuuuuuuuuuppppppmK",
    "KmrpppppppuuuuuppppppppprmK",
    ".KmrpppppppppppppppMppprmK.",
    ".KmmrpppppMMMppppMMppprmmK.",
    "..KmmrrppppppMMMMppprrmmK..",
    "...KmmmrrrrppppprrrrmmmK...",
    "....KmmmmmrrrrrrrmmmmmK....",
    ".....KKmmmmmmmmmmmmmKK.....",
    ".......KKKKmmmmmKKKK.......",
    "...........KKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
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
    const t = frame % 68;
    const wave = pulse(t, 32, 42, 49, 64);
    const chew = t < 42 ? Math.sin(t * Math.PI / 7) : 0;
    tilt(tail, 10, 22, .2 * wave);
    paint(cow);
    paint(jaw, Math.round(chew), Math.round(1 - Math.abs(chew)));
    return canvas;
  };
})();
return cow_16bit;
},
function(){
const pig_16bit = (() => {
  // 豚　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    M: "#7e1933", P: "#ff82a0", H: "#733828", m: "#933154",
    r: "#e8597f", p: "#ffa4b6", u: "#ffe1dc"
  };

  const curl = { x: -2, y: 6, rows: [
    ".....KKK..........",
    "...KKmmmKK........",
    "..KmmpppmmK.......",
    ".KmmpppppmmK......",
    ".KmpppKpppmK......",
    "KmmppK.KppmmK.....",
    "KmppK.KppppmK.....",
    "KmppK.KppppmK.....",
    "KmppK..KpppK......",
    "KmmppK.KpppK......",
    ".KmpppKppKK.......",
    ".KmmpppppmmK......",
    "..KmmpppmmK.......",
    "...KKmmmPMKK......",
    "....KMPPPPPMKK....",
    ".....KMMPPPPPMKK..",
    "......KKMMPPPPPMK.",
    "........KKMMPPPPMK",
    "..........KKMMPPMK",
    "............KKMMMK",
    "..............KKK."
  ] };

  const pig = { x: 4, y: -1, rows: [
    "............................................K...",
    "...............KKKK........................KMK..",
    "..............KMMMMKKKK...................KMMMK.",
    "..............KMrrrMMMMK.................KMMPMK.",
    "..............KMrprrrrrMK...............KMMPPMMK",
    "..............KMrrpprrrrMK...KKKKKKK..KKMMPPPMMK",
    "...............KrrpppprrrMKKKrrrrrrrKKMMMPPPPMMK",
    "...............KMrrppppprrMpppppupppprrMPPPPPMMK",
    "...............KMrrrpppppprMppuuuuupppppPPPPPPMK",
    "...............KMrrrppppppppMuuuuuuuupppprPPPPMK",
    "...........KKKKKMrrrrppppppppMuuuuuuuuuppppPPPMK",
    ".........KKppppppMrrrrrrrrrrrrMuuuuuuuuuupppPPMK",
    ".......KKpppppppppMrrrrrrrrrrMuuuuuuuuuuuKKppPMK",
    "......KppppuuuuuuuuMrrrrrrrMKKKppppuuuuuKWWKpPMK",
    ".....KpppuuuuuuuuuuMrrrrrrMKKWWKpppppppuKWWKppMK",
    "....KppuuuuuuuuuuuurMrrrrMpKKWWKppppppppKKKKppMK",
    "...KpppuuuuuuuuuuuuppMrMMppKKKKKppppppppKHHKpppK",
    "..KpppuuuuuuuuuuuuupppMppppKKKKKpppppppppKKppppK",
    "..KpppuuuuuuuuuuuumppppppppKHHHKpppppppppppppppK",
    ".KppppuuuuuuuuuuuumrppppppppKKKppppppppppppppppK",
    ".KpppppuuuuuuuuuuumrppppppppppppppppppppppPPPppK",
    ".KpppppuuuuuuuuuuumrppppPPPppppppppppppppPPPPPmK",
    "KmpppppppuuuuuuuuumrrppPPPPPppppppppppppppPPPpmK",
    "KmpppppppppuuuuuuuurrpPPPPPPPpppppppppppppppprK.",
    "KmrppppppppppppppppmrrpPPPPPpppppppppppppppppmK.",
    "KmrppppppppppppppppmrrrpPPPppppppppppppppppprmK.",
    "KmrrppppppppppppppppmrrrppppppppppppppppppprmK..",
    "KMmrppprppppppppppppmmrrrrppppppppppppppprrmmK..",
    ".KmppppprppppppppppppmrrrrrppMpppppppppprrrmK...",
    ".KppppppprpppppppppppmmrrrrrrrMMppppMMMrrrmmK...",
    ".KppppppprrpppppppppppmmmrrrrrrrMMMMrrrrmmmK....",
    ".KppppppprrppppppppppppmmmrrrrrrrrrrrrrmmmK.....",
    ".KppppppprrrrrrrrrrrrrrppmmmmrrrrrrrmmmmKK......",
    ".KppppppprrrrrrrrrrrrrrppppmmmmmmmmmmmMK........",
    ".KppppppprrrrrrrrrrrrrrpppppppmmmmmMMrMK........",
    ".KppppppprrmrrrrrrrrrrrppppppprmmMMpprMK........",
    ".KppppppprrmmmmmrrrrrrrppppppprMMpppprMK........",
    ".KppppppprrMMmmmmmmmmmrppppppprMMpppprMK........",
    ".KppppppprrMMMMMMmmmmmrpppppppKKKpppprMK........",
    ".KrppppprKKKMrpprrMKKKrpppppppK.KpppprMK........",
    ".KKDDDDDKK.KDDDDDDDK.KrKDDDDDKK.KDDDDDDK........",
    "KKDBBBBDDK.KDDDDDDDK.KKDBBBBDDK.KDDDDDDK........",
    "KKDBBBBDDK.KDDDDDDDK.KKDBBBBDDK.KDDDDDDK........",
    "KKKDDDDDKK..KKKKKKK..KKKDDDDDKK..KKKKKK.........",
    ".KKKKKKKKK............KKKKKKKKK.................",
    "..KKKKKKK..............KKKKKKK.................."
  ] };

  const nose = { x: 32, y: 16, rows: [
    "........KKKKKKK........",
    ".....KKKrrPPPPPKKK.....",
    "...KKuuPPuuuuuPPPPKK...",
    "..KruWWWWmuuuuuumPPrK..",
    "..KuuPuummmuuuummmPPK..",
    ".KppPuummmmmuummmmmPPK.",
    "KmppPPummmmmuummmmmPPmK",
    "KmppPPPmmmmmuummmmmPPmK",
    "KmmppPPPmmmuuuPmmmPPmmK",
    ".KmrppPPPmPPPPPPmPPrmK.",
    "..KmmppPPPPPPPPPPPmmK..",
    "...KmmmmrrPPPPPmmmmK...",
    "....KmmmmmmmmmmmmmK....",
    ".....KKKKmmmmmKKKK.....",
    ".........KKKKK........."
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
    const sniff = pulse(t, 4, 7, 10, 14) + pulse(t, 16, 20, 21, 28);
    const curlUp = pulse(t, 18, 27, 37, 52);
    tilt(curl, 12, 23, -.26 * curlUp + .08 * Math.sin(t * Math.PI / 7));
    paint(pig);
    tilt(nose, 36, 24, -.12 * sniff, 0, 1 - Math.round(sniff));
    return canvas;
  };
})();
return pig_16bit;
},
function(){
const sheep_16bit = (() => {
  // 羊　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#75647c", S: "#9b8490",
    A: "#cdb8af", C: "#f2e1cb", W: "#fffdf4", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#e5ad76",
    I: "#ffdf9e", F: "#fff2ce", s: "#f39964"
  };

  const hooves = { x: 6, y: 27, rows: [
    "................................KKKK..",
    ".............KKKK..............KHJJHK.",
    "...KKKK.....KHJJHK....KKKK....KHJOJJHK",
    "..KHOOHK...KHJOJJHK..KHOOHK...KHOOOJHK",
    ".KHOTOOHK..KHOOOJHK.KHOTOOHK..KHOOOJHK",
    ".KHTTTOHK..KHOOOJHK.KHTTTOHK..KHOOOJHK",
    ".KHTTTOHK..KHOOOJHK.KHTTTOHK..KHOOOJHK",
    ".KHTTTOHK..KHOOOJHK.KHTTTOHK..KHOOOJHK",
    ".KHTTTOHK..KHOOOJHK.KHTTTOHK..KHOOOJHK",
    ".KHTTTOHK..KHOOOJHK.KHTTTOHK..KHOOOJHK",
    ".KHTTTOHK..KHOOOJHK.KHTTTOHK..KHOOOJHK",
    ".KHTTTOHK..KHOOOJHK.KHTTTOHK..KHOOOJHK",
    ".KHTTTOHK..KHOOOJHK.KHTTTOHK..KHOOOJHK",
    ".KHTTTOHK..KHOOOJHK.KHTTTOHK..KHOOOJHK",
    ".KHTTTOHK..KHKDDKHK.KHTTTOHK..KHKDDKHK",
    ".KKDDDKHK..KKDHDDKK.KHKDDDKK..KKDHDDKK",
    "KKDBBDDKK..KKDHDDKK.KKDBBDDKK.KKDHDDKK",
    "KKBBBBDKK..KKKDDKKK.KKBBBBDKK.KKKDDKKK",
    "KKDBBDDKK...KKKKKK..KKDBBDDKK..KKKKKK.",
    "KKKDDDKKK....KKKK...KKKDDDKKK...KKKK..",
    ".KKKKKKK.............KKKKKKK..........",
    "..KKKKK...............KKKKK..........."
  ] };

  const fleece = { x: -2, y: 1, rows: [
    "...................KKKKKKK.......................",
    "................KKKKKKKKKKKK.....................",
    "...............KKKKKWWWCCKKKKKKKKKK..............",
    "..............KKKWWWWWWWWWCKKKKKKKKKK............",
    ".............KKKWWWWWWWWWWWCCCWWWCKKKKK..........",
    "...........KKKKWWWWWWWWWWWWWWWWWWWWWKKKK.........",
    "........KKKKKKWWWWWWWWWWWWWWWWWWWWWWWCKKK........",
    ".......KKKKKCCWWWWWWWWWWWWWWWWWWWWWWWWCKK........",
    "......KKKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKK.......",
    ".....KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKK.......",
    "....KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKK......",
    "....KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKK......",
    "....KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKK......",
    "...KKKWWWWWWWWWWWWWWWWWCWWWWWWWWWWWWWWWWCKK......",
    "...KKWWWWWWWWWWWWWWWWWWCCWWWWWWWWWWWWWWCCKK......",
    "...KKWWWWWWWWWWWWWWWWWWWCWWWWWWWWWWWWWWCCKKK.....",
    "..KKKWWWWWWWWWWWWWWWWWWWCCWWWWWWWWWWWWWCCCKKK....",
    ".KKKCWWWWWWWWWWWWWWWWWWWCCWWWWWWWWWWWWWCCCCKK....",
    ".KKCWWWWWWWWWWWWWWWWWWWCCCWWWWWWWWWWWWWCCCCKK....",
    "KKKWWWWWWWWWWWWWWWWWWWWCCWWWWWWWWWWWWWWCCCCKKK...",
    "KKCCWWWWWWCWWWWWWWWWWWCCCWWWWWWWWWWWWWWCCCCCKK...",
    "KKCCCWWWWCWWWWWWWWWWCCCCWWWWWWWWWWWWWWCCCCCCKK...",
    "KKCCCWWWCWWWWWWWWWWCCCWWWWWWWWWWWWWWWWCCCCCCKK...",
    "KKSCCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCKKK..",
    "KKKCCCWCCWWWWWWWWWWWWWWWWWWWWWWCCCWWWCCCCCCCAKKK.",
    ".KKSCCWCCCWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCAAKK.",
    ".KKKSSCWCCCWWWWWWWWWWWWWWWWACCCCCCCCCCCCCCCCAAKK.",
    "..KKKSCCWCCCWWWWWWWWWWWWWWAACCCCCCCCCCCCCCCCCAKKK",
    "...KKSCCCWCCCWWWWWWWWWWWWWACCCCCCCCCCCCCCCCCAASKK",
    "...KKSCCCCWWWWWWWWWWWWWWWAACCCCCCCCCCCCCCCCCAASKK",
    "...KKSACCCWWWWWWWWWWWWWWWAACCCCCCCCCCCCCCCCCAASKK",
    "...KKKACCCWWWWWWWWWWWWWWWAAACCCCCCCCCCCCCCCAAAKKK",
    "....KKSACCCWWWWWWWWWWWWWWWAACCCCCCCCCCCCCCAAASKK.",
    "....KKSSAACCWWWWWWWWWWWWWWAAACCCCCCCCCCCAAAASSKK.",
    "....KKKSSAAACCCWWWCCCWWWWWWAAAACCCCAAAAAAAASSKKK.",
    ".....KKKSSAAAAAAAACCCCWWWWWWWAAACSSSAAAAASSSKKK..",
    "......KKKSSSSAAAAASSSACCCWWWCAAASSSSSSSSSSSKKK...",
    ".......KKKSSSSSSSSSSSSSSAAAAASSSSKKKKSSSKKKKK....",
    "........KKKKKSSSSSKKKKSSSSSSSSSKKKKKKKKKKKKK.....",
    ".........KKKKKKKKKKKKKKKSSSSSKKKKK..KKKKK........",
    "............KKKKKKK..KKKKKKKKKKK.................",
    ".......................KKKKKKK..................."
  ] };

  const ear = { x: 17, y: 8, rows: [
    "........KKK.......",
    "....KKKKHHHKK.....",
    ".KKKHHHTTTHHHKK...",
    "KHHHTTTTTTTTTTHKK.",
    "KHTTTssssTTTTTTTHK",
    ".KHTTTsssssssTTHK.",
    ".KHHTTTsssssTTHK..",
    "..KHTTTTsssTTHK...",
    "..KHHTTTTsTTHK....",
    "...KKHHHTTTHK.....",
    ".....KKKKHHK......",
    ".........KK......."
  ] };

  const far = { x: 41, y: 6, rows: [
    "........KKKKKK.",
    "......KKHHHHHHK",
    "....KKHHHTTTTHK",
    "..KKHHHTTIITTHK",
    ".KHHTTTIIIITTK.",
    "KHTTTIIIIITTHK.",
    ".KHTTIIITTTTHK.",
    "..KHTTTTTTHHK..",
    "...KKHTTHHKK...",
    ".....KHHKK.....",
    "......KK......."
  ] };

  const face = { x: 23, y: -2, rows: [
    "............KKKKKK............",
    "..........KKCCCCCAKK..........",
    ".........KCCWWWCCCCAK.........",
    "........KCWWWWWWWCCCAK........",
    ".......KCCWWWWWWWCCCCAK.......",
    "......KKCWWWWWWWWWCWWWAKK.....",
    "....KKAAWWWWWWWWWWWWWWWWAKK...",
    "...KWWWWWWWWWWWWWWWWWWWWWAAK..",
    "..KWWWWWWWWWWWWWWWWWWWWWWWAAK.",
    ".KCWWWWWWWWWWWWWWWWWWWWWWWCAK.",
    "KCCWWWWWWWWWWWWWWWWWWWWWWWCASK",
    "KCCCWWWWWWWWWWWWWWWWWWWWWCCASK",
    "KCCCCCCCWWWWWWWWWWWWWWWWCCAASK",
    "KSCCCCCCSWWWWWWWWWCWWWCCCAASK.",
    ".KSCCCCCCSSWWWWWASSSAAAAASSSK.",
    ".KSSCCCCCCSSSAAAAASSSSSSSSSK..",
    "..KSSSAAAAASSSSSSSSSTSSSTTHK..",
    "...KSSSSSSSSSTSSSTTTTTKKTTOK..",
    "..KHOOTSSSKWWKIIIIITTKWWKTTHK.",
    "..KHOOTTTKKWWKIIIIIIIKWWKTTHK.",
    "..KHOOTTTKKKKKIIIIIIIKKKKTTHK.",
    "..KHOOTTTKKKKKIIIIIIIKHHKTTHK.",
    "..KHHOTTIKHHHKIIFFIIIIKKITTHK.",
    "...KHOOTIIKKKIIFFFFFFIIIITHK..",
    "...KHOOPPPIIIFFHHHHHFFFIIIHK..",
    "...KHHPPPPPIFFFFHHHFFFFIIIHK..",
    "....KHOPPPIIFFFFFHFFFFFFIIK...",
    "....KHHOIIIIFFFFHHHFFFFFIHK...",
    ".....KHHIIIIFFFHFFFHFFFIIK....",
    "......KHHIIIIIFFFFFFFFIIK.....",
    "......KHHHIIIIIIIIFFIIIHK.....",
    ".......KKHHIIIIIIIIIIIKK......",
    ".........KHHHHIIIIIHHK........",
    "..........KKKHHHHHKKK.........",
    ".............KKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 14, 1, 1);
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
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const puff = Math.round(1 + Math.sin(t * Math.PI / 15));
    const flick = pulse(t, 10, 14, 16, 23) + pulse(t, 38, 43, 44, 49);
    paint(hooves, 0, 3);
    stretch(fleece, 22, 37, 1 + puff * .022, 1 + puff * .029);
    tilt(far, 44, 12, .31 * flick, 0, -puff);
    tilt(ear, 32, 13, -.42 * flick, 0, -puff);
    paint(face, 0, -puff);
    return canvas;
  };
})();
return sheep_16bit;
},
function(){
const chicken_16bit = (() => {
  // ニワトリ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    G: "#ffbf2f", Y: "#fff28a", a: "#202e63", b: "#2a56ae"
  };

  const feet = { x: 12, y: 36, rows: [
    "....KKKK.....................",
    "...KHHHHK........KKKK........",
    "...KGGHHK.......KGGHHK.......",
    "...KGGHHK.......KGGHHK.......",
    "...KGGHHK.......KGGHHK.......",
    "...KGGHHK.......KGGHHK.......",
    "...KGGHHK.......KGGHHK.......",
    "...KGGHHK.......KGGHHK.......",
    "..KGGGHHK.......KGGHHK.......",
    "..KGGHHHK.......KGGHHK.......",
    "..KGGHHHK.......KGGHHK.......",
    "..KGGHHK........KGGHHK.......",
    ".KKGGHHKKKKK....KGGHHKKKKKKK.",
    "KHGGGGGGGGGHK..KHGGGGGGGGGHHK",
    "KHGGJJGGGGGHK..KHGGJJGGGGGHHK",
    "KHJJJJHHHHHHK..KHJJJJHHHHHHHK",
    "KJJJJHHKKKKK...KJJJJHKKKKKKK.",
    "KJJKKKK........KJJKKK........",
    ".KK.............KK..........."
  ] };

  const hen = { x: -2, y: 9, rows: [
    "....KKKK.....................................",
    "...KKKKKKKKKK................................",
    "....KKKKKKKKKKK..............................",
    "....KKaaaKKKKKKK.............................",
    ".....KKaBBaaaKKKK............................",
    "......KaaBBBaaaKKKK..........................",
    "......KKaaBBBBaaKKKK.........................",
    ".......KaaaBBBaaaaKKK........................",
    ".KKKKKKKKaaaBBBaaaaKK........................",
    "KKKKKKKKKaaaBBBaaaaKKKKKKKKKKKK..KKK.........",
    ".KKaaKKKKKaaaBBBaaaaKKAAABBAAAAKKWWWKKK......",
    "..KKbbaaaKaaaaBBaaaCCBBBBCCBCCWWWWWWWWWK.....",
    "...KKbbbBBBBBBBBBBBBBBBWWWCCBWWWWWWWWWWWK....",
    "....KKbbbBCCCCCBBBBWWWWWWWWWCBWWWWWWWWWWWK...",
    ".....KKbbbBBCCCCWWWWWWWWWWWWWCBWWWWWWWWWWWK..",
    "..KKKKKKbbbBBBCCCWWWWWWWWWWWWWBWWWWWWWWWWWWK.",
    ".KKKKKKKKKbCBBBBCCCWWWWWWWWWWWWWWWWWWWWWWWWK.",
    "..KKKKaaaKBBBCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWK.",
    "...KKKKaaBBCCCWWWWWWWWWWWWWWWWWWCBWWWWWWWWWWK",
    "....KKKKKaBBBCCCCCWWWWWWWAAWWWWCBWWWWWWWWWWWK",
    ".....KKKKSCCBBBCCCCCCWWAAAAWWWCBWWWWWWWWWWWWK",
    "......KKKSCCCCBBBBCWWAAAAAWWCCBWWWWWWWWWWWWWK",
    "........KSCCCBBBCCWWWAAAWWWCCCBWWWWWWWWWWWWWK",
    "........KSACBBCCCWWWWWWWWWCCCBWWWWWWWWWWWWWSK",
    "........KSACCBBCCCCCCCCCCCCCBWWWWWWWWWWWWWWSK",
    ".........KSACCCBBCCCCCCCCCCBWWWWWWWWWWWWWWWK.",
    ".........KSSACCCCBBBBBBBBBBWWWWWWWWWWWWWWWSK.",
    "..........KSAACCCCCBBBBBCCCCWWWWWWWWWWWWWSK..",
    "..........KSSAAACCCCCCCCCCCCCWWWWWWWWWWWSSK..",
    "...........KSSSAAAACCCCCCCCCCCWWWWWWWWWSSK...",
    "............KSSSAAAAAAAAAAAAAAAAAWWWASSSK....",
    ".............KKSSSSAAAAAAAAAAAAAAASSSSKK.....",
    "...............KKSSSSSAAAAAAAAASSSSSKK.......",
    ".................KKSSSSSSSSSSSSSSSKK.........",
    "...................KKKKSSSSSSSKKKK...........",
    ".......................KKKKKKK..............."
  ] };

  const neck = { x: 21, y: -1, rows: [
    "............KKK.................",
    ".........KKKEEEKK..KKK..........",
    "........KRRRRRRREKKEEEK.........",
    "......KKKRPPPPPREERRRRRK........",
    ".....KRRRRPPPPPRRRPPPRRRK.......",
    "....KPPPRRPPPPPRRPPPPPRRK.......",
    "...KPPPPRRRRRRRRRRPPPRRRMK......",
    "..KMRPPPRRRRRRRRRRRRRRRRMK......",
    "..KMRRRRRRRRRRRRRRRRRRRRMK......",
    "..KMMRRRRRRRRRRRRRRRRRRMK.......",
    "...KMMRRRMMRRRRRRRMEEEMMK.......",
    "....KMMMMMWWMMMWWWMMMMMK........",
    ".....KMMMWWWWWWWWWWMMMWSK.......",
    "....KSWWWWWWKKKKWWWWWWWSSK......",
    "....KSWWWWWKKKWWKWWWWWWCSK......",
    "....KWWWWWWKKKWWKWWWWWHHHKK.....",
    "....KWWWWWWKKKKKKWWHHHHGGHHK....",
    "....KWWWWWWKKKKKKWWHGGYYGGGHKK..",
    "....KWWWWWWKJJJJKWWHHGGGYYYGGHK.",
    "....KWWWWWWWKKKKWWWHHGGGGGGGGGHK",
    "....KSWWWPPPWWWWWWPHHHGGGGGGHHK.",
    "...KSCWPPPPPPPWWWPPHHHGGHHHHKK..",
    "...KSCWWWPPPWWWWWPPHHHHHHHKK....",
    "..KSCCWWWWWWWWWWMPPPPHHHMK......",
    "..KCCCWWWWWWWWWWMRPPPRRRMK......",
    ".KSCCWWWWWWWWWWWMRRRRRRRMK......",
    ".KCCCCCCCCWWWWWWMRRRRRRRMK......",
    "KSSCCCCCCCSCCWWWMERRRRREMK......",
    ".KSSCCCCCSSSCWCCSMRRRRRMK.......",
    "..KSSSCSSKKSCCCSSMMEEEMMK.......",
    "...KKSSKK.KSSCSSKKMMMMMK........",
    ".....KK....KSSSK..KMMMK.........",
    "...........KSSSK...KKK..........",
    "............KSK.................",
    ".............K.................."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(feet);
    paint(hen);
    const nod = pulse(t, 8, 13, 14, 22) + pulse(t, 23, 28, 30, 40);
    tilt(neck, 31, 25, nod * .22, Math.round(nod * 3), Math.round(2 * nod));
    return canvas;
  };
})();
return chicken_16bit;
},
function(){
const chick_16bit = (() => {
  // ヒヨコ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    o: "#ff6b22"
  };

  const chick = { x: 1, y: -2, rows: [
    "..........................KKK................",
    "...................KKK..KKKKKK...............",
    "..................KKKKKKKKKTKK...............",
    ".......KKKKK....KKKKTKKKKTTTKKKKK............",
    "......KKKKKKKKKKKKKTTGGGGGGGKKKKKKK..........",
    "......KKTTTKKKKKKGGGYYYYYYYGGGGGKKKKK........",
    "......KKKTGGTTTGYYYYYYYYYYYYYYYGGGKKKK.......",
    ".......KKKYYYYYYYYYYYYYYYYYYYYYYYGGGKKK......",
    "........KKTGYYYYYYYYIIIIIIIIYYYYYYGGGKKK.....",
    "........KKKYYYYYYYFFIIIIIIIIYYYYYYYYGGKKK....",
    ".......KKKYYYYYYYFFFFYYYYYYYYYYYYYYYYGGKKK...",
    "......KKKYYYYYYYFFFFFYYYYYYYYYYYYYYYYYGGKKK..",
    "......KKGYYYYYFFFFFFYYYYYYYYYYYYYYYYYYGGGKK..",
    ".....KKKYYYYYFFFFFFYYYYYYYYYYYYYYYYYYYYGGKKK.",
    ".....KKGYYYYFFFFFFYYYYYYYYYYYYYYYYYKKKYGGGKK.",
    ".....KKYYYYYFFFFYYYYKKKKYYYYYYYYYYKKWWKYGGKK.",
    "....KKKYYYYYFFFYYYYKKKWWKYYYYYYYYYKKWWKYGGKKK",
    "....KKGYYYYYYYYYYYYKKKWWKYYYYYYYYYKKKKKYGGGKK",
    "....KKGYYYYYYYYYYYYKKKKKKYYYYYYYYYKKKKKYGGGKK",
    "....KKGYYYYYYYYYYYYKKKKKKYYYYYYYYYKHHHKYGGGKK",
    "....KKGGYYYYYYYYYYYKKKKKKYYYYYYYYYYKKKYGGGGKK",
    "....KKGGYYYYYYYYYYYKHHHHKYYYYYYYYYYYYYYGGGGKK",
    "....KKOGGYYYYYYYYYYYKKKKYYYYYYYYYYYYYPPPGGOKK",
    ".KKKKKKGGYYYYYYYPPPYYYYYYYYYYYYYYYYYPPPPPGKKK",
    "KKKKKKKGGGYYYYPPPPPPPYYYYYYYYYYYYYYPPPPPPPKK.",
    "KKJKKKKOGGGYYPPPPPPPPPYYYYYYYYYYYYYYPPPPPOKK.",
    "KKJJJKKKGGGGGYPPPPPPPYYYYYYYYYYYYYGGGPPPGKKK.",
    "KKJGJJKKOGGGGGYYPPPYYYYYYYYYYYYYYGGGGGGGOKK..",
    "KKJGGGJTTOGGGGGGYYYYYYYYYYYYYYYGGGGGGGGOKKK..",
    "KKJGGGTTGGOGGGGGGGGGYYYYYYYGGGGGGGGGGGOKKK...",
    "KKJJGGTTGGGOGGGGGGGGGGGGGGGGGGGGGGGGGOGKKK...",
    "KKJJGGTGGGGGOGGGGGGGGGGGGGGGGGGGGGGGOGGGKK...",
    "KKJJGJTGGGGGGOOGGGGGGGGGGGGGGGGGGGOOYGGGKK...",
    "KKJJGJTGGGGGGGGOOGGGGGGGGGGGGGGGOOFYYYGGKK...",
    "KKKJJJTGGGGGGGGGGOOOOGGGGGGGOOOOFFFFYYGGKK...",
    ".KKKJJTGGGGGGGGGYYYFFOOOOOOOFFFFFFFFYYYGKK...",
    "..KKKJOTGGGGGGGGYYYFFFFFFFFFFFFFFFFFYYYJKK...",
    "...KKKJOGGGGGGGGYYYYFFFFFFFFFFFFFFFYYYYKKK...",
    "....KKJOOGGGGGGGGYYYFFFFFFFFFFFFFFFYYYJKK....",
    "....KKKJOGGGGGGGGYYYYFFFFFFFFFFFFFYYYYKKK....",
    ".....KKJJOGGGGGGGGYYYYYFFFFFFFFFYYYYYJKK.....",
    ".....KKKJJOGGGGGGGGYYYYYYFFFFFYYYYYYJKKK.....",
    "......KKKJJOOGGGGGGGYYYYYYYYYYYYYYYJKKK......",
    ".......KKKJJJOGGGGGGGGYYYYYYYYYYYJJKKK.......",
    "........KKKJJJJOGGGGGGGGGYYYYYGJJJKKK........",
    ".........KKKKJJJJJOOGGGGGGGJJJJJJKKK.........",
    "..........KKKKKJJJJJJJJJJJJJJJTJJKKKKK.......",
    "............KKKKKTTJJJJJJJKKKTTJJKKKKKK......",
    "............KKKJJJJJJJJKKKKKKJJJJJJJJKKK.....",
    "...........KKKJGGGGGGGGJKKKKJGGGGGGGGJKKK....",
    "...........KKHJoooooooJJHKKHJoooooooJJHKK....",
    "...........KKKHJJJJJJJJHKKKKHJJJJJJJJHKKK....",
    "............KKKHHHHHHHHKKKKKKHHHHHHHHKKK.....",
    ".............KKKKKKKKKKKK..KKKKKKKKKKKK......",
    "..............KKKKKKKKKK....KKKKKKKKKK......."
  ] };

  const wing = { x: -1, y: 24, rows: [
    ".............KK.......",
    "...........KKOOKKK....",
    ".........KKOOGGOOOKK..",
    ".......KKOOGGGGGGOOOK.",
    "......KOOOGGYFFFYYGOK.",
    ".....KOOGGYFFFFFYYGOK.",
    "....KOOGGYYFFFYYYYGOOK",
    "...KOOGGYYYYYYYYYGGGOK",
    "..KOGGYYYYYYYYYYYGGGOK",
    ".KOGGYYYGGYYYYYYYGGGK.",
    "KOOOOOOOGYYYYYYGGGGOK.",
    ".KKOOOOGGYYYYGGGGGGK..",
    "...KKOOGYYGGGGGGGGK...",
    "...KOOGGGGOOGGGGGOK...",
    "...KOOOOOOOGGGGOOK....",
    "....KKKKKKOGGOOKK.....",
    ".........KOOKKK.......",
    "..........KK.........."
  ] };

  const backWing = { x: 27, y: 25, rows: [
    ".......KKKKKKK.......",
    "....KKKOOOOOOOKKK....",
    "...KGGGGGGGGGGGOOK...",
    "..KGYYYYYYYYYGGGOOK..",
    ".KGGYYYYYYYYYGGGGOOK.",
    "KJGGYYYYYYYYYGGGGOOJK",
    "KJGGGGGGGGGGGGGGGOOJK",
    "KJJGGGGGGGGGGGGGOOJJK",
    ".KJJGGGGGGGGGGGOOJJK.",
    "..KJJJJOOOOOOOJJJJK..",
    "...KKJJJJJJJJJJJKK...",
    ".....KKKJJJJJKKK.....",
    "........KKKKK........"
  ] };

  const beak = { x: 27, y: 19, rows: [
    "....KKKKKK.......",
    "...KHHHHHHKK.....",
    "..KHHGGGGGoHKK...",
    ".KHHoGGGGGoooHKK.",
    "KHHooooooooooooHK",
    ".KHHHHooooooHHKK.",
    ".KHHHHHHHHHKKK...",
    "..KKKKKKKKK......"
  ] };

  const chin = { x: 29, y: 22, rows: [
    ".......KKKKK.",
    ".KKKKKKHHHHHK",
    "KHooooooooHK.",
    ".KHooooooHK..",
    ".KHoooooHHK..",
    "..KHoooHHK...",
    "..KHHHHHK....",
    "...KKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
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
    const flap = pulse(t, 4, 9, 26, 32);
    const angle = flap * (.68 + .6 * Math.cos(t * Math.PI / 3));
    tilt(backWing, 34, 30, -angle * .8);
    paint(chick);
    tilt(wing, 16, 29, angle);
    const peep = pulse(t, 8, 11, 14, 17) + pulse(t, 19, 21, 23, 27);
    if (peep) disk(34, 25, 3, "M");
    paint(chin, 0, 1 + Math.round(3 * peep));
    paint(beak, 0, 1);
    return canvas;
  };
})();
return chick_16bit;
}
]);
