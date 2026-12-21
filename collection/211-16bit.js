window.pixelBatch("211-16bit",[
function(){
const clown_16bit = (() => {
  // 玉乗り道化師　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", s: "#f39964", t: "#ffdab3"
  };

  const globe = { x: 13, y: 31, rows: [
    "..........KKKKK..........",
    ".......KKKOOOOOKKK.......",
    "......KOGGGGGGGOOOK......",
    "....KKGYYYYMGGGGGOOK.....",
    "...KGYYYYYYRMYGGGGGOK....",
    "...KYWWWWYMRMYYGGGGOOK...",
    "..KGYWWWWYMRRMYGGGGGOOK..",
    ".KGGYYYYYMRRRMYGGGGGGOHK.",
    ".KGGYYMMMMRRRRMMMGGGGOOK.",
    ".KMMMMMMRRRRRRRRMMMMMOOK.",
    "KHGMRRRRRRRRRRRRRRRMGOOHK",
    "KHGGMRRRRRRRRRRRRRMGGOOHK",
    "KHGGGGMRRRRRRRRRMMGGGOOHK",
    "KHGGGGGMRRRRRRRMMGGGGOOHK",
    "KHOGGGGMRRRRRRRRMGGGOOOHK",
    ".KHOGGGRRRRMRRRRMGGOOOHK.",
    ".KHOGGGRRRMMMMRRRMGOOOHK.",
    ".KHHOOMRMMMGMMMMRMOOOHHK.",
    "..KHHOMMMGGGGGMMMMOOHHK..",
    "...KHHMOOOOOOOOOMMOHHK...",
    "....KHHOOOOOOOOOOOHHK....",
    ".....KHHHHOOOOOHHHHK.....",
    "......KHHHHHHHHHHHK......",
    ".......KKKHHHHHKKK.......",
    "..........KKKKK.........."
  ] };

  const body = { x: 2, y: -1, rows: [
    ".............KK...............KK..............",
    ".........KKKKMMKK...........KKMMKKKK..........",
    ".......KKMMMRRRMMKK.......KKMMcccMMMKKK.......",
    "......KMRRRPPPPRRMMKK...KKMMccccccccMMMK......",
    "......KRPPPPPPPRRRRMMKKKMMccccccccccccMK......",
    ".....KMRPPPPRRRRRRRRRMMMcccccccccccccccMK.....",
    "...KKKRRRRRRMRRRRRRRRRcccccccccccccccccMKKK...",
    "..KYYYRRRRMMKMRRRRRRRRcccccccccccMccccccYYYK..",
    ".KYYYYYMMKKEEMRRRRRRRRRcccccccccMcMMMMcYYYYYK.",
    "KJYYYYYJKRRRRMYYYYYYYYYYYYYYYYYYMsccbMJYYYYYJK",
    "KJYYYYYJRRRRtMYYYYYYYYYYYYYYYYYYMsJcbbJYYYYYJK",
    "KJJYYYJJRRRRtMYYYYYYYYYYYYYYYYYYMFsccbJJYYYJJK",
    ".KJJJJJRRRRRttFFFFFFFFFFFFFFFFFFFFFccbaJJJJJK.",
    "..KJJJKRRRRJttFFFFFFFKKFFFFFFFFFKFFJcbaKJJJK..",
    "...KKKKRRRRJtFFFFFFFKWWKFFFRRRFWWKFFbbaKKKK...",
    "......KMRRRJsFFFFFFFKWWKFFPPPRRWWKFFbaK.......",
    ".......KRRRRJFFFFFFFKBBKFMPPPRRMBKFFaaK.......",
    ".......KMRRRJsFPPPPPFKKFFMPPPRRMKFFaaK........",
    "........KMMEJJFPPPPPFFFFFMMRRRMMFFFaK.........",
    ".........KMMMJJFFFFFFFMFFFMMMMMFFFCK..........",
    ".........KCCMMJJFFFFFFFMMFFMMMFFFCCCK.........",
    ".........KCCCCCCJFFFFFFFFMMFFFFFCCCCK.........",
    "........KCCCCCCCCJJFFFFFFFFFFFCCCCCCCK........",
    "........KCCCCCCCCCCCCJFFFFFCCCCCCCKKK.........",
    ".........KKKKKKRCCCCCCCcCCCCCCKKKK............",
    ".............KcRRCCCCCRcccCCCCaK..............",
    ".............KaRRRRCRRRYccccCbaK..............",
    ".............KacRRRRRRYYYcccbbaK..............",
    "..............KaRRRRRRcYcccbbaK...............",
    "..............KaRRRRRRccccbbaaKK..............",
    "...............KRRRRRRcYcbbaabbbK.............",
    "..............KEPaaRRRYYYaaacccbbK............",
    ".............KMRRRaaaaaYaaacccccbaK...........",
    ".............KMERRRRaaaaabcccccbbaK...........",
    "..............KMEEEEEMKKKabbbbbbaK............",
    "...............KMMMMMK...KaaaaaaK.............",
    "................KKKKK.....KKKKKK.............."
  ] };

  const left = { x: -2, y: 15, rows: [
    "....KKK................",
    "...KAAAK...............",
    "..KWWWAAK..............",
    ".KWWWWWAAK.............",
    "KBAWWWAAABK............",
    "KBAAAAAAABMKKKK........",
    "KBBAAAAABBRRRMMKKKK....",
    ".KBBAAABBRRRRRRRRMMKKK.",
    "..KBBBBBMMMMRRRRRRRMMMK",
    "...KBBBKMMMMMMMMRRRMMMK",
    "....KKK.KKKKMMMMMMMMMMK",
    "............KKKKMMMMMMK",
    "................KKKKKK."
  ] };

  const right = { x: 33, y: 15, rows: [
    ".............KKK....",
    "............KAAAK...",
    "...........KWWWAAK..",
    "..........KWWWWWAAK.",
    ".........KBAWWWAAABK",
    ".......KKKBAAAAAAABK",
    "...KKKKcccBBAAAAABBK",
    ".KKccccccccBBAAABBK.",
    "KcccccccbbbbBBBBBK..",
    "KcccbbbbbbbbbBBBK...",
    "KbbbbbbbbbbKKKKK....",
    "KbbbbbbKKKK.........",
    ".KKKKKK............."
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
    const t = frame % 40;
    const sway = Math.sin(t * Math.PI / 20);
    const x = Math.round(2 * sway);
    tilt(globe, 25, 43, 0.5 * sway, x, 0);
    paint(body, x);
    tilt(left, 16, 24, 0.48 * sway, x);
    tilt(right, 34, 24, 0.48 * sway, x);
    return canvas;
  };
})();
return clown_16bit;
},
function(){
const eyebook_16bit = (() => {
  // 封印の一つ目本　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    G: "#ffbf2f", F: "#fff2ce", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", z: "#9cffe7", w: "#dec0a1"
  };

  const pages = { x: -1, y: 0, rows: [
    "....................................................K...",
    ".KK................................................KSK..",
    "KSSKK............................................KKSSK..",
    "KSSSSKK.........................................KSSWSK..",
    "KSCCSSSK.......................................KSSWWSK..",
    "KSCCCCSSK.....................................KSSWWWSK..",
    "KSCCCWCCSK..................................KKSSWWWWSK..",
    "KSCCCWWCCSK................................KSSSWWAWWSSK.",
    "KSCCCWWWCCSK..............................KSSWWWWAWWSSK.",
    "KSCCCWWAWCCSK...........................KKSSWWWWWAWWSSK.",
    "KSCCCWWAWWCCK..........................KSSSWWWAWWAWWSSK.",
    "KSCCCWWAWWWCSK........................KSSSWWWWAWWAWWSSK.",
    "KSCCCWWAWAWCCSK......................KSSSWWWWWAWWAWWSSK.",
    "KSCCCWWAWAWWCCSK.....................KSSWWWWWWAWWAWWWSK.",
    "KSCCCWWAWAWWWCCSK....................KSSWWWWWWAWWAWWWSK.",
    "KSCCCWWAWAWWWWCCK....................KSSWWWWWWAWWAWWWSK.",
    "KSCCCWWAWAWWWWWCK....................KSSWWWWWWAWWAWWWSK.",
    "KSCCCWWAWAWWWWWCK....................KSSWWWWWWAWWAWWWSK.",
    "KSCCCWWAWAWWWWWCK....................KSSWWWWWWAWWAWWWSSK",
    "KSCCCWWAWAWWWWWCK....................KSSWWWWWWAWWAWWWSSK",
    "KSCCCWWAWAWWWWWCK....................KSSWWWWWWAWWAWWWSSK",
    "KSCCCWWAWAWWWWWCK....................KSSWWWWWWAWWAWWWSSK",
    "KSCCCWWAWAWWWWWCK....................KSSWWWWWWAWWAWWWSSK",
    "KSCCCWWAWAWWWWWCK....................KSSWWWWWWAWWWWWSSSK",
    "KSSCCCWAWAWWWWWCK....................KSSWWWWWWAWWWWSSSK.",
    ".KSSCCCAWAWWWWWCK....................KSSWWWWWWAWWWSSKK..",
    "..KSSCCCWAWWWWWCK....................KSSWWWWWWWWSSSK....",
    "...KSSCCCWWWWWWCK....................KSSWWWWWWWSSKK.....",
    "....KSSCCCWWWWWCK....................KSSWWWWWWSSK.......",
    ".....KSSCCCWWWWCK....................KSSWWWWWSKK........",
    "......KSSCCCWWWCK....................KSSWWWWSK..........",
    ".......KSSCCCWWCK....................KSSWWSSK...........",
    "........KSCCCCWCK....................KSSWSSSK...........",
    ".........KSCCCCCK....................KSSSSSK............",
    ".........KSSCCCCK....................KSSSSK.............",
    "..........KSSCCCK....................KSSSK..............",
    "...........KSCCCK....................KSSSK..............",
    "............KSCCK....................KSSK...............",
    "............KSSCK....................KSK................",
    ".............KSSK.....................K.................",
    "..............KSK.......................................",
    "...............K........................................"
  ] };

  const tome = { x: 8, y: 3, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "..KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMKKKK.",
    ".KKKHOOOOHEHHEEEEEEEEEEEEGGGGGGGGGKK.",
    "KKKHOGGGOOHHHEEEEEEEEEEEEEGGGGGGGGKKK",
    "KKjHGGGGGOHHHEEEEEEEEEEEEEEGGGGGGGjKK",
    "KKjHGGGGGOHHHEEEEEEEEEEEEEEEGGGGGGjKK",
    "KKjHGGGGGOHHHEEEEEEEHEEEEEEEEGGGGGjKK",
    "KKjHGGGGGOHHHEEEEEEHHHEEEEEEEEGGGGjKK",
    "KKjHGMMMMOHHHEEEEEHHGHHEEEEEEEEGGGjKK",
    "KKjHGMMMMOHHHEEEEHHKKKKKEEEEEEEEGGjKK",
    "KKjHGMMMMOHHHEEEKKKKKKKKKKKEEEEEEGjKK",
    "KKjHGMMMMOHHHEEKKKKFFNNNKNKKEEEEEMjKK",
    "KKjHGMMMMOHHHKKKFFFULLWKKKNKKKEEEMjKK",
    "KKjHGGGGGOHHHKFFFFULLWWWKKKNFKEEEMjKK",
    "KKjHGGGGGOHHKFFFFFLLWWWWWKKNNFKEEMjKK",
    "KKjHGGGGGOHHKFFFFUULLWWWKKKKNFKEEMjKK",
    "KKjHGGGGGOHKFFFFFUUULKWKKKKKNVFKEMjKK",
    "KKjHGGGGGHGKFFFFFUUUUKKKKKKKNVFKEMjKK",
    "KKjHGGGGGOHKFFFFFVUUUKKKKKKKNVFKEMjKK",
    "KKjHGGGGGOHHKFFFFFUUUKKKKKKKVFKEEMjKK",
    "KKjHGGGGGOHHKFFFFFVUUUKKKKzzVFKEEMjKK",
    "KKjHGGGGGOHHHKFFFFFVVNKKKKzzFKEEEMjKK",
    "KKjHGGGGGOHHHKKKFFFFVVVKKKVKKKEEEMjKK",
    "KKjHGMMMMOHHHEEKKKKFFFVVKKKKEEEEEMjKK",
    "KKjHGMMMMOHHHEEEKKKKKKKKKKKEEEEEEMjKK",
    "KKjHGMMMMOHHHEEEEHHKKKKKHEEEEEEEEMjKK",
    "KKjHGMMMMOHHHEEEEEHHGGGHEEEEEEEEEGjKK",
    "KKjHGMMMMOHHHEEEEEEHHGHHEEEEEEEEGGjKK",
    "KKjHGGGGGOHHHEEEEEEEHHHEEEEEEEEGGGjKK",
    "KKjHGGGGGOHHHEEEEEEEEHEEEEEEEEGGGGjKK",
    "KKjHGGGGGOHHHEEEEEEEEEEEEEEEGGGGGGjKK",
    "KKjHOGGGOOHHHEEEEEEEEEEEEEEGGGGGGGjKK",
    "KKjHHOOOOHHHHEEEEEEEEEEEEEGGGGGGGGjKK",
    "KKjCHHHHHHMMMMMMMMMMMMMMMGGGGGGGGGjKK",
    "KKjCCjjjjjjjjjjjjjjjjjjjjjjjjjjjCCjKK",
    "KKjCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCjKK",
    "KKjJCwwwwwwwwwwwwwwwwwwwwwwwwwwwwwjKK",
    "KKjJJwwwwwwwwwwwwwwwwwwwwwwwwwwwwwjKK",
    "KKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjKK",
    "KKKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK",
    ".KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const lid = { x: 19, y: 13, rows: [
    "........MMMMM........",
    ".....MMRRRRRMMMM.....",
    "....RRRRRRRRRRRMM....",
    "..RRRRRRRRRRRRRRRMM..",
    ".RRRRRRRRRRRRRRRRRM..",
    "RRRRRRRRRRRRRRRRRRRM.",
    "RRRRRRRRRRRRRRRRRRRM.",
    "RRRRRRRRRRRRRRRRRRRMM",
    "MHHHRRRRRRRRRRRRRRHHH",
    "MHHHHHHRRRRRRRRHHHHHH",
    ".MMHHHHHHHRRHHHHHHHM.",
    ".MMMMMHHHHHHHHHHMMMM.",
    "..MMMMMMMHHHHMMMMMM..",
    "..MMMMMMMMMMMMMMMMM..",
    "....MMMMMMMMMMMMM....",
    ".....MMMMMMMMMMM.....",
    "........MMMMM........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 13, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const phase = t * Math.PI / 18;
    const lift = Math.round(3 * Math.sin(phase * 2));
    pages.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const dy = Math.round(Math.max(0, 15 - Math.min(i, row.length - 1 - i)) * Math.cos(phase * 2) * 0.47);
        dot(pages.x + i, pages.y + j + lift + dy, row[i]);
      }
    });
    paint(tome, 0, lift);
    if (t >= 19 && t < 23) paint(lid, 0, lift);
    return canvas;
  };
})();
return eyebook_16bit;
},
function(){
const chameleon_16bit = (() => {
  // 虹のカメレオン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", H: "#733828",
    O: "#ca7026", T: "#ea9647", Y: "#fff28a", F: "#fff2ce",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    Z: "#10959a", X: "#3bd7bf", m: "#981859", r: "#de4180",
    p: "#ff90b5", u: "#ffcedc"
  };

  const lizard = { x: -2, y: -2, rows: [
    "...................................KKK....................",
    ".................................KKKKKK...................",
    "...............................KKKKKVKKK..................",
    "..............................KKKKVVNVKKK.................",
    ".............................KKKVVVNNNVKKK................",
    ".............................KKVVNNNNNVKKKKK..............",
    ".............................KKVNUUUUUUUNKKKK.............",
    "............................KKKVNUUUUUUUUUNKKK............",
    "............................KKVVUUUUUYYYUUUNKKK...........",
    "...........................KKKVUUUUYYFFFYYUUNKKK..........",
    "....................KKK...KKKKVUUUYFFFFFFFYUNNKK..........",
    "...................KKKKK.KKKVKVUUYFFFFFFFFFYNNKK..........",
    "...................KKVKKKKKVVVUUUYFFFFFFFFFYUNKKK.........",
    "..................KKKVVKKKKVVVVUYFFFFFFFFFFFYNVKKK........",
    ".............KKKKKKKVVNNNNNNNVVUYFFFFFFFFFFFYNVVKKK.......",
    "............KKKKKKKNUUZZZZUUUVVUYFFFFFFFFFFFYNVVVKKK......",
    "...........KKKVVVNUUUUZZZZUUUVUNUYFFFFFFFFFYNNUUVVKKK.....",
    "...........KKVVVUUXLLLZZZZZUUVUVNYFFFFFFFFFYNVUUUVVKK.....",
    "..........KKKVVULXXLLLLZZZZUVNUVVNYFFFFFFFYNVVUUUNVKKK....",
    "..........KKVVUXXXXXLLLZZZZLVNUUVVNYYFFFYYNVVUUUUUNVKK....",
    ".......KKKKKVUXXXXXXLLLZZZZLVUUUUVVVNYYYNVVVUUUUUUNVKK....",
    "......KKKKKVVUXXXXXXLLLZZZZZVUUUUUVVVVVVVVVUUUUUUUUVKK....",
    "....KKKKNUVVNUUXXXXXXLLZZZZZNNNUUUUUUVVVUUUUUUUUKKKKKKK...",
    "...KKKKUUUVVUUUXXXXXXLLLZZZVNNNNNUUUUUUUUKKKKKKKYYYYVKK...",
    "...KKUUUUVVVUUUUXXXXXLLLZZZVNNNNNNNNUKKKKYYYYYYYYYYVVKK...",
    "..KKKUUUUVVVUUUUXXXXXLLLZZZVVVNNNNNNYYYYYYYYYYYYYYNVVKK...",
    ".KKKUUUUVVVVNUUUUXXXXXUUZZZZVVVVVNNNNYYYYYYYYYYYYVVVKKK...",
    ".KKUUUUVVVVVNUUUUXXXXXUUZZZZZUVVVVVVVNNYYYYYYYYVVVKKKK....",
    ".KKUUUVVVUVVNUUUUXXXXXUUUZZZZUUVVVVVVVVVNYYVVVVVKKKKK.....",
    "KKKUUVVVUUUVVNUUUUXXXNNNUZZZZZUUUVVVVVVVVVVVVVKKKKK.......",
    "KKVUUVVUUUVVVNNUUUXULLLUNNZZZZUUUULVVVVVVVVVKKKKK.........",
    "KKVUUVVUUVLVVVNNUUULLLLLUNVZZZUUULLLLLUNKKKKKKK...........",
    "KKVUVVUUUVVLVVVNNUULLLLLUUNZZUUNNLLLLLUUKKKKK.............",
    "KKVUVVUUUVVVVVVVNUULLLLLUUNZZNNNVLLLLLUUVKK.....KKKKK.....",
    "KKVNVVUUUUVVVVVVVUUULLLUUUNVNNNNVULLLUUUVKK...KKKKKKKKKK..",
    "KKKVNVVUUUUVVVVVVUUUUUUUUUNVNNNNVUUUUUUUVKK..KKKKVVVKKKKK.",
    ".KKVNVVUUUUUVVVUVUUULLLUUUNVNVVVVULLLUUUVKK.KKKVVVVVUVVKK.",
    ".KKVVVVVUUUUUUUUUVUULLLUUNVVVVVVVNLLLUUNVKKKKKVVVVUUVVKKK.",
    ".KKKVVVVVUUUUUUUVVVULLLLNNVVKKKKKVLLLUUVKKKKKVVVUUUUVVKKKK",
    "..KKKVVVVVVUUUVVVVVVLLLLVVVKKKKKKVLLLLVVKKKVVVUUUUUVVHHHKK",
    "...KKKVVVVVVVVVVVNNVVLLLVVKKKKKKKKLLLLVOOOVVUUUUUUVVVHHHKK",
    "....KKKVVVVVVVNNVVVVKLLLLOOOTTTTTTOLLLOOVVVVVVVVVVVVOHHHKK",
    "....KKKKVVVVVVVVVVVTTLLLLTTTOOOOOOOLLLOVVVVVVVOHHHHHHHHHKK",
    "...KKKOOOTTVVVVVOOOOOOLLLOOOOOOOOOOLLLHHHHHHHHHHHHHHHHHHKK",
    "...KKHOOOOOOOOOOOOOOOOLLLHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "...KKHOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKKK",
    "...KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKKKKKKKKKKK.",
    "...KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKKKKKKKKKKKKKKK......",
    "...KKHHHHHHHHHHHHHHHHHHHKKKKKKKKKKKKKKKKKKK...............",
    "...KKHHHHHHHHHHKKKKKKKKKKKKKKKKKKK........................",
    "...KKKKKKKKKKKKKKKKKKKKKK.................................",
    "....KKKKKKKKKKKK.........................................."
  ] };

  const eye = { x: 36, y: 9, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KKKKK",
    "KVVVK",
    ".KKK."
  ] };

  const tip = { x: -4, y: -3, rows: [
    "...MMM...",
    "..MpppM..",
    ".MuuuuuM.",
    "MruuuuurM",
    ".MuuuuuM.",
    "..MrrrM..",
    "...MMM..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 18, 1, 1);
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
    const t = frame % 48;
    paint(lizard);
    const watch = Math.round(1.2 * Math.sin(t * Math.PI / 12));
    paint(eye, watch);
    const reach = [0, 3, 8, 12, 12, 10, 6, 3][t - 12] || 0;
    if (reach) {
      span(45, 20, reach + 3, "m");
      span(45, 21, reach + 3, "p");
      span(46, 22, reach + 2, "r");
      paint(tip, 47 + reach, 21);
    }
    return canvas;
  };
})();
return chameleon_16bit;
},
function(){
const flail_16bit = (() => {
  // 鎖付きの鉄球　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e"
  };

  const haft = { x: 1, y: 2, rows: [
    ".........................KKK.....",
    "......................KKKOOOKK...",
    ".....................KGGGGGGGOK..",
    ".....................KGYYYYYGOOK.",
    "....................KGGYYYHYGGOK.",
    "....................KGGYYHHHGGOHK",
    "....................KGGGHHHHHGOHK",
    "...................KKHGGGHHHGOOHK",
    "..................KOYYGGGGHGGOHK.",
    "..................KOYYHHHOOOHHHK.",
    "..................KOOYYHHHHHHHK..",
    "..................KOOOOYYHHHOHK..",
    "...................KOOOOOYYYYYOK.",
    "..................KHHIOOOOOYYYOOK",
    "..................KHTITTOOOOOOOOK",
    ".................KHTITTTTHOOOOOOK",
    ".................KHITTTTTHHHOOOOK",
    "................KHTITTTTHHHKKKKK.",
    "...............KHHITTTTHHHHK.....",
    "...............KHTITTTTHHHK......",
    "..............KHHITTTTHHHHK......",
    "..............KHTITTTTHHHK.......",
    ".............KHHITTTTHHHHK.......",
    ".............KHITTTTTHHHK........",
    "............KHTITTTTHHHK.........",
    "............KHITTTTTHHHK.........",
    "...........KHDDDDDDHHHK..........",
    "..........KHDDHHHDDHHHK..........",
    "..........KHDHHHHDDHHK...........",
    ".........KHGGHHHHDDHHK...........",
    ".........KHGGGGHDDDHK............",
    "........KHDDGGGGGDDHK............",
    "........KHDHHHGGGGGK.............",
    ".......KHDDHHHHDGGGK.............",
    ".......KHDHHHHDDDHK..............",
    "......KHDDHHHHDDDK...............",
    "......KGGHHHHDDDHK...............",
    ".....KHGGGGHHDDDK................",
    "....KHDDGGGGGDDHK................",
    "....KHDDHHGGGGGK.................",
    "...KHDDHHHHDGGGK.................",
    "...KHDDHHHHDDDK..................",
    "..KHDDHHHHDDDHK..................",
    "..KGGDHHHHDDHK...................",
    ".KHGGGGHHDDDK....................",
    ".KHDGGGGGDDHK....................",
    "KHDDHHGGGGGK.....................",
    "KHDDHHHHGGGK.....................",
    "KHDDHHHDDDK......................",
    "KHDDDDDDDHK......................",
    "KHDDDDDDDK.......................",
    "KHDDDDDDHK.......................",
    "KHHHHHHHK........................",
    ".KKKKKKK........................."
  ] };

  const link = { x: -5, y: -4, rows: [
    "....KKK....",
    "..KKDDDKK..",
    ".KDAAAAADK.",
    "KDDAAAAADDK",
    "KDDKKKKKDDK",
    "KDDDKKKDDDK",
    ".KDDDDDDDK.",
    "..KKDDDKK..",
    "....KKK...."
  ] };

  const iron = { x: -17, y: -17, rows: [
    ".................K.................",
    "................KBK................",
    "................KCBK...............",
    "...............KBCBK...............",
    "...............KBBCBK..............",
    "......KK......KBBBCBK......KK......",
    ".....KCCKKK.KKKDDDDDBKK.KKKBCK.....",
    ".....KBBCCCKDBBBBBBBDDDKBBBBCK.....",
    "......KBBBBBSSSSSBBBBBDDBBBCK......",
    "......KBBBSSSSSSSSSBBBBBDBBCK......",
    "......KBBSSSSSSSSSSSBBBBDDBCK......",
    ".......KBSSWWWWSSSSSBBBBBDDK.......",
    "......KBBSSWWWWSSSSSBBBBBBDKK......",
    "......KBBSSSSSSSSSSSBBBBBBDDK......",
    ".....KKBBSSSSSSSSSCSBBBBBBDDKK.....",
    "...KKBKBBBSSSSSSSCCABBBBBBDDKBKK...",
    ".KKBCCKBBBBBSSSSCCCAAABBBBDDKBBBKK.",
    "KBCCBBKBBBBBBBBCCCCAAAABBBDDKBBCCBK",
    ".KBBBBKBBBBBBBAACCCAAAAABBDDKCCBBK.",
    "..KKBBKDBBBBBBBAAACAAAABBDDDKBBKK..",
    "....KKBKDBBBBBBBAAAAAABBDDDKBKK....",
    "......KKDBBBBBBBAAAAABBBDDDKK......",
    "......KKKDDBBBBBBAAABBDDDDKKK......",
    ".......KKKDDDBBBBBABDDDDDKKK.......",
    "......KCBKKDDDDDDDDDDDDDKKBBK......",
    "......KCBBKKDDDDDDDDDDDKKBBBK......",
    "......KCBBBKKKKDDDDDKKKKBBBBK......",
    ".....KCBBBBKKKKKKKKKKKKKCCCBBK.....",
    ".....KCBKKK.KKKKKKKKBKK.KKKCCK.....",
    "......KK......KBCBBBK......KK......",
    "...............KCBBBK..............",
    "...............KBCBK...............",
    "................KCBK...............",
    "................KBK................",
    ".................K................."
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
    const angle = 0.49 + 0.29 * Math.sin(t * Math.PI / 24);
    paint(haft);
    for (let j = 0; j < 4; j++) {
      const x = 27 + Math.round(5 * j * Math.sin(angle));
      const y = 8 + Math.round(5 * j * Math.cos(angle));
      tilt(link, 0, 0, Math.PI / 2 - angle + (j % 2 ? 0.6 : 0), x, y);
    }
    paint(iron, 27 + Math.round(26 * Math.sin(angle)), 8 + Math.round(26 * Math.cos(angle)));
    return canvas;
  };
})();
return flail_16bit;
},
function(){
const bento_16bit = (() => {
  // 幕の内弁当　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55"
  };

  const lunch = { x: -2, y: 7, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRKKK....",
    "...KKKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRKKK...",
    "..KKKRRHHHHHHHHHHHHHHHHHHHHEEHHHHHHHHHHHHHHHHHHHRRKKK..",
    ".KKKRRHHHHHHHHHHHHHHHHHHHHHEEHHHHHHHHHHHHHHHHHHHHRRKKK.",
    "KKKRRHHHCWWWWWWWWWWWWWWCHHHEEHHHHHHHHHHHHHHHHHHHHHRRKKK",
    "KKRRHHHCWWWWWWWWWWWWWWWWCHHEEHHHHHHHHHHHHHHHHHHHHHHRRKK",
    "KKRRHHCWWWWWWWWWWWWWFFFFWCHEEHHHOOOOOHHHHHHHHHHHHHHRRKK",
    "KKRRHCWWCCCWWWWWWWWWFFFFWWCEEHHOYYYYYOHHHHHHHHHHHHHRRKK",
    "KKRRHCWWCCCWWWWWWWWWWWWWWWCEEHJGYGOGGOJHHHHHHHHHHHHRRKK",
    "KKRRHCWWWWWWWWWWWWWWWWWWWWCEEHJGYGOGGOJNNNHHHHHHHHHRRKK",
    "KKRRHCWWWWWWWWWWWWCCCWWWWWCEEHJGYGOGGOJNNNNHHHHHHHHRRKK",
    "KKRRHCWWWWWWWWEEEEECCWWWWWCEEHJGYGOGGOJNNNNNHHHHHHHRRKK",
    "KKRRHCWWWWWWRPPPRRREWWWWWWCEEHJGYGOGGOJNNNNNNHHHHHHRRKK",
    "KKRRHCWWWWWRPPPPPRRREWWWWWCEEHJOYGOGOOJNNNNVVVHHHHHRRKK",
    "KKRRHCWWWWWPPPPRRRRREEWWWWCEEHLJOOOOOJNNNVVVVVVVHHHRRKK",
    "KKRRHCWWWWRRPPRRRRRRREWWWWCEELLLJJJJJUNNVVVVVVVVVHHRRKK",
    "KKRRHCWWWWRRRPRRRRRRREMWWWCEELLLLLLLUUUVVVVVVVVVVVHRRKK",
    "KKRRHCWWWWRRRRRRRRRRREMWWWCEELLLLLLLUUEEEEEVVVVVVVHRRKK",
    "KKRRHCWWWWMRRRRRRRRREEMWWWCEEULLLLLURPPPRRREVVVVVVVRRKK",
    "KKRRHCWWWWWRRRRRRRRREMWWWWCEEUULLLURPPPPPRRREVVVVVVRRKK",
    "KKRRHCWWWWWMRRRRRRREMMWWWWCEEUUUUUUPPPPPPPRREEVVVVVRRKK",
    "KKRRHCWWWWWWMMEEEEEMMWWWWWCEEHUUUURRPPPPPRRRREVVVVHRRKK",
    "KKRRHCWCCCWWWMMMMMMMWWWWWWCEEHUUUURRRPKPRRRKREMVVVHRRKK",
    "KKRRHCWCCCWWWWWMMMWWWWWWWWCEEHHUUURRRKKKRRKKKEMVVHHRRKK",
    "KKRRHCWWWWWWWWWWWWWWWWWWWWCEEHHHHUMRRRKRRRRKEEMVHHHRRKK",
    "KKRRHCWWWWWWWWWWWWWCCCWWWWCEEHHHHHMRRRRRRRRREMMHHHHRRKK",
    "KKRRHCWWWWWWWWWWWWWCCCWWWWCEEHHHHMMRRRRRRRRERRMHHHHRRKK",
    "KKRRHCWWWWWWWWWWWWWWWWWWWWCEEHHHHMRRRMEERREMRRRMHHHRRKK",
    "KKRRHCWWWWWWCCCWWWWWWWWWWWCEEHHHMMRRMMMMRRMMMRRRHHHRRKK",
    "KKRRHCCWWWWWCCCWWWWWWWWWWCCEEHHHMRRRHMMMRRMMMMRRMHHRRKK",
    "KKRRHCCCWWWWWWWWWWWWWWWWCCCEEHHMRRRMHMMRRRHMMMRRRHHRRKK",
    "KKRRHHCCCWWWWWWWWWWWWWWCCCHEEHHHRRMHHHMRRHHMMMMRRMHRRKK",
    "KKRRHHHCCCCCCCCCCCCCCCCCCHHEEHHHMMMHHHMRRHHHMMMMMHHRRKK",
    "KKMRRHHHCCCCCCCCCCCCCCCCHHHEEHHHHMHHHHHRRHHHHMMHHHRRMKK",
    "KKMMRRHHHHHHHHHHHHHHHHHHHHHEEHHHHHHHHHHHHHHHHHHHHRRMMKK",
    "KKMMMRRHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHRRMMMKK",
    "KKKMMMPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPRRRRRRRRMMMKKK",
    ".KKKMMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMKKK.",
    "..KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK..",
    "...KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK...",
    "....KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const egg = { x: 36, y: 13, rows: [
    "...KKKKKK...",
    "..KOOOOOOK..",
    ".KOYYYYYYOK.",
    "KJFFFYYYYOJK",
    "KJYYTTTTTOJK",
    "KJYYTTTTTOJK",
    "KJYYYYYTTOJK",
    "KJYYYYYTTOJK",
    "KJYYYYYTTOJK",
    "KJOYYYYYOOJK",
    ".KJOOOOOOJK.",
    "..KJJJJJJK..",
    "...KKKKKK..."
  ] };

  const sticks = { x: 36, y: -1, rows: [
    ".............KK......",
    "............KOHK.....",
    "...........KOHHK..KK.",
    "...........KOHK..KTHK",
    "..........KOHHK..KTHK",
    ".........KOHHK..KTHHK",
    ".........KOHK...KTHK.",
    "........KOHHK..KTHHK.",
    ".......KOHHK...KTHK..",
    ".......KOHHK..KTHHK..",
    "......KOHHK...KTHK...",
    ".....KOHHK...KTHHK...",
    ".....KOHHK...KTHK....",
    "....KOHHK...KTHHK....",
    "...KOHHK....KTHK.....",
    "...KOHHK...KTHHK.....",
    "..KOHHK....KTHK......",
    ".KOHHHK...KTHHK......",
    ".KOHHK....KTHK.......",
    "KOHHK....KTHHK.......",
    "KHHHK....KTHK........",
    "KHHK.....KHHK........",
    ".KK.......KK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 19, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const h = Math.round(10 * (1 - Math.cos(t * Math.PI / 26)) / 2);
    const x = -Math.round(h / 3);
    paint(lunch);
    paint(egg, x, -h);
    paint(sticks, x, -h);
    return canvas;
  };
})();
return bento_16bit;
},
function(){
const steamtrain_16bit = (() => {
  // 小さな蒸気機関車　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", H: "#733828", J: "#aa5128",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", Q: "#0b5263", X: "#3bd7bf", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", n: "#bcf4ff"
  };

  const engine = { x: -2, y: 8, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKK...................................",
    "..KKKKKKKKKKKKKKKKKKKKKKKK..........KKKKKKKKKKKKKKKK........",
    ".KKKBBBBBBBBBBBBBBBBBBBBKKK........KKKKKKKKKKKKKKKKKK.......",
    "KKKBSSSSSSSSSSSSSSSSSSSBBKKK.......KKDDBBBBBBBBBBBDKK.......",
    "KKDSSSSSSSSSSSSSSSSSSSSSBDKK.......KKKDBBBBBBBBBBBKKK.......",
    "KKDBSSSSSSSSSSSSSSSSSSSBBDKK........KKDGGGGGGGGGGBKK........",
    "KKKDBBBBBBBBBBBBBBBBBBBBDKKK........KKKGGGGGGGGGGKKK........",
    ".KKKDDDDDDDDDDDDDDDDDDDDKKK..........KKDDDDDDDDDDKK.........",
    "..KKKacccccccccccccccccbaKK....KKKKK.KKKDDSSDDDDKKK.........",
    "...KKaccccQQQQQQQQQccccbaKK...KKKKKKK.KKDDSSDDDDKK..........",
    "...KKacccCCCCXXXXXQQcccbaKK..KKKOOOKKKKKKDSSDDDKKKKKKKK.....",
    "...KKaccKCCCCnnnnnXQKccbaKK.KKKOGGOOKKKKKDSSDDDKKKKKKKKK....",
    "...KKaccKXnnnnnnnXXQKccbaKK.KKHGGGGOHKKKKDSSDDDKKKKYYYKKK...",
    "...KKaccKXnnnnnnXXXQKccbaKKKKKHOGGOOHKKKKDSSDDDKKKFFFYYKKK..",
    "...KKaccKXnnnnnXXXXQKccbaKKKKKKHOOOHKKKKKDSSDDDKKFFFFFYYKKK.",
    "...KKaccKXnnnnXXXXXQKccbaOIIODDDHHHDDDDDDDDDDDDDJYFFFYYYJKK.",
    "...KKaccKXnnnXXXXXXQKccbaOIIOSSSSSSSSSSSSSOIIBBBJYYYYYYYJKK.",
    "...KKaccKXnnXXXXXXXQKccbDOIIOBBBBBBBBBBBBBOIBBSSJJYYYYYJJKK.",
    "...KKaccKXnXXXXXXXXQKccDBOIIOBBBBBBBBBBBBBOIBSSSSJJYYYJJKKK.",
    "...KKaccKQXXXXXXXXQQKcKBBOIIOBBBBBBBBBBBBBOBBSSSSSJJJJJKKK..",
    "...KKacccKQQQQQQQQQKccKBBOIIOBBBBBBBBBBBBBOBBSSSSSBJJJKKK...",
    "...KKaccccKKKKKKKKKcccKBBOOOOBBBBBBBBBBBBBOBBBSSSBBBDKKK....",
    "...KKaccccccccccccccccKBBOOOOBBBBBBBBBBBBBOBBBBBBBBBDKKK....",
    "...KKaccccccccccccccccKBBOOOOBBBBBBBBBBBBBOBBBBBBBBBDKKK....",
    "...KKaYYYYYYYYYYYYYYYYKBBOOOOBBBBBBBBBBBBBOKBBBBBBBDDKKK....",
    "...KKaYYYYYYYYYYYYYYYYKDBOOOOBBBBBBBBBBBBBOOBBBBBBBDKKKK....",
    "...KKabcccccccccccccccbKDOOOOBBBBBBBBBBBBBOOKBBBBBDKKKK.....",
    "...KKDabcccccccccccccbbaKOOOOBBBBBBBBBBBBBOOOKKDDDKKKKK.....",
    "...KKDSabbbbbbbbbbbbbbaSSOOOODDDDDDDDDDDDDOOOOKKKKKDKK......",
    "..KKKDSSaaaaaaaaaaaaaaSSSOOOOKKKKKKKKKKKKKOOOOSKKKBDKKK.....",
    "..KKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK.....",
    "..KKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKKK....",
    "..KKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMKK....",
    "..KKKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBMMRRRMMKKK...",
    "...KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDMMMRRMMMKK...",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKMMMRRRMMKKK..",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKMMMMMRRMMMKK..",
    "............................................KKMMMMMRRRMMKKK.",
    "............................................KKMMMMMMRRMMMKK.",
    "...........................................KKKMMMMMMRRRMMKKK",
    "...........................................KKMMMMMMMMRRMMMKK",
    "...........................................KKMMMMMMMMMMMMMKK",
    "...........................................KKKKKKKKKKKKKKKKK",
    "............................................KKKKKKKKKKKKKKK."
  ] };

  const wheel = { x: -9, y: -9, rows: [
    "......KKKKKK.......",
    "....KKMMMMMDKK.....",
    "...KMMMMMMMMMDK....",
    "..KMMMMMRRRMMMDK...",
    ".KMMMMEERRREEMMDK..",
    ".KMMMRRERRREERRDDK.",
    ".KMMERRRSSSERRRDDK.",
    "KMMMEERAAASSRREMDK.",
    "KKMRRRDAAASSDRRRDKK",
    "KKMRRRDAAASSDRRRDKK",
    "KKMRRRDDSSSDDRRRDKK",
    ".KDMEEEDDDDDREEDDK.",
    ".KKDEERRDDDRRREDKK.",
    ".KKKDRRRRRRERRRKKK.",
    "..KKKRRERRREERRKK..",
    "...KKKKDRRRDKKKK...",
    "....KKKKKKKKKKK....",
    ".....KKKKKKKKK.....",
    "........KKK........"
  ] };

  const rod = { x: 9, y: 40, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KCCCBBBBBBBBBBBBBBBBBBBBBBBBBBBCCCK.",
    ".KSSSAAAAAAAAAAAAAAAAAAAAAAAAAAASSSK.",
    "KDSSSDSSSSSSSSSSSSSSSSSSSSSSSSSDSSSDK",
    ".KSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSK.",
    "..KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const steam = { x: -8, y: -6, rows: [
    "....BBBB.......",
    "..BBCWWWBBBB...",
    ".BCCWWWWWCCCB..",
    "BCCWWWWWWWCCCB.",
    "BCCCWWWWWCCCCCB",
    "BCCCCWWWCCCCCCB",
    ".BCCCCCCCCCCCCB",
    "..BBCCCSCCCCCB.",
    "...BSSSSSCCCSB.",
    "....BBBSSSBBB..",
    ".......BBB....."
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
    const angle = t * Math.PI / 6;
    for (let n = 0; n < 2; n++) {
      const age = (t + n * 9) % 18;
      if (age < 3) disk(41 - age, 10 - age, age + 1, "C");
      else paint(steam, 42 - age, 10 - Math.round(age * 0.7));
    }
    paint(engine, 0, Math.round(Math.sin(angle)));
    for (const x of [11, 27, 43]) tilt(wheel, 0, 0, angle, x, 43);
    paint(rod, Math.round(Math.cos(angle) * 4), Math.round(Math.sin(angle) * 4));
    return canvas;
  };
})();
return steamtrain_16bit;
},
function(){
const aurora_16bit = (() => {
  // 極夜のオーロラ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", Q: "#0b5263",
    Z: "#10959a", X: "#3bd7bf", z: "#9cffe7", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", n: "#bcf4ff", f: "#49266a",
    g: "#7241b1", h: "#9c6cfa"
  };

  const summits = { x: -1, y: 17, rows: [
    "................................K..........................",
    "...............................KWK.........................",
    "..............................KWWCK........................",
    ".............................KgWWCCK.......................",
    ".............................KWWWCCK.......................",
    "............................KWWWWCCCK......................",
    "............................KWWWWCCCCK.....................",
    "..............K............KWWWWCCCCCCK....................",
    ".............KCK..........KWWWWCCCCCCCK....................",
    "............KaCCK.........KWWWCCCCCCCCCK...................",
    "............KCCCCK.......KWWWCCCCCCCCCCCK..................",
    "...........KaCCCCCK.....KCCCCCgCCCCCCCCCCK.................",
    "...........KCCCCCCaK....KCCCCggaCCCffCCCCaK................",
    "..........KaCCCCCCCaK..KCCCCCgaaaCCCfffCCCK.........K......",
    "..........KCCCCCaCCCaKKCCCCCggaaafCCfffffCCK.......KnK.....",
    ".........KaCCCCbaaaCCaKCCChhggaaaafCfffffffaK....KKnnK.....",
    ".........KCCbCCbaaaaaaCChhhgggaaaaffffffffffaK.KKfnnnnK....",
    "........KaCbbCbbaaaaaagghhhgggaaaafffffffffffKKffnnnnnK....",
    "........KCCbbbbbaaaaagghhgggggaaaaffffffffffffffnnnnnnK....",
    ".......KaCbbbbbbaaaagghhgggggaaaaafffffffffffffnnnnnnnnK...",
    ".......KabbbbbbbaaaagghhgggggabaaaffffffffffffnnnnnnnnnK...",
    "......KabbbbbbbbaaagghhaggggbbbbbafffffffffffnnnnnnnfnnK...",
    ".....KaabbbbbbbnbbagghhaaabbbbbbbbbfffffffffnnnnffnnffnnK..",
    ".....KabbbbbbbnnnnbghhhabbbbbbbbbbbbbffffffnnnffffnffffnK..",
    "....KaabbbbbcnnnnnnbbhbbbbbbbbbbbbbbbbbfffnnfffffffbbffaK..",
    "....KaabbbbnnnnccnnnnbbbbbbbbbbbbbbbbbbbbfffffffbbbbbbffaK.",
    "...KaabbbbnnncccccccnnbbbbbbbbbbbbbbbbbbbbbffbbbbbbbbbbfaK.",
    "...KaabbcnncbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaK.",
    "..KaabbcccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbfaK",
    "..KabbccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaK",
    ".KbbccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbK",
    "KbbcbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKKKK.",
    "KaabbbbbbbbbbbbbbbbbbbbbbaKKKKbbbbbbbbbbbbbbbbbbaaaKKK.....",
    ".KKaaaabbbbbbbbbbbbbbaKKKK....KKKKKKbbbbbbaaaaaaaKK........",
    "...KKKKaaaabbbbbaaaKKK..............KKKKKKKKKKKKK..........",
    ".......KKKKaaaaKKKK........................................",
    "...........KKKK............................................"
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const phase = t * Math.PI / 32;
    for (let x = 1; x <= 54; x++) {
      const h = Math.sin(phase - x / 8);
      const edge = Math.round(16 + h * 5 + Math.cos(x / 4 + phase) * 3);
      const height = 11 + Math.round(3 * Math.sin(phase * 2 - x / 3));
      for (let y = 0; y <= height; y++) {
        const tint = y < 2 ? "z" : y < 5 ? "X" : y < 8 ? "Z" : y < 11 ? "Q" : "a";
        dot(x, edge - y, x % 5 === 1 && y > 2 ? "Z" : tint);
      }
    }
    for (const [x, y] of [[10, 1], [40, 4], [49, 24]]) shine(x, y, Math.round(1.6 + Math.sin(phase * 2 + x)), "n");
    paint(summits);
    return canvas;
  };
})();
return aurora_16bit;
},
function(){
const spyglass_16bit = (() => {
  // 海賊の遠眼鏡　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", Q: "#0b5263",
    X: "#3bd7bf", z: "#9cffe7", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff"
  };

  const lens = { x: 20, y: -2, rows: [
    ".......................KKKKKKK.........",
    "....................KKKKKKKKKKKKK......",
    "..................KKKKKKOOOOOKKKKK.....",
    ".................KKKKGGGcccccbOOKKK....",
    "................KKKHGGccdddccccbOKKK...",
    "...............KKKHGYcdddddddcccbOKKK..",
    "..............KKKHGYccdddddddccccbOKK..",
    ".............KKKHGGYcddWWWWdddcccbbKKK.",
    "............KKKHGGYYccdWWWWddccccbbOKK.",
    "............KKHGGGGcccdWWWdddcccccbOKKK",
    "............KKKHHGGaccWWWddccccccbbaHKK",
    "............KKKJHGGaccWWcccccccccbbaHKK",
    "...........KKKJJHGGacccccccccccccbbaHKK",
    "..........KKKJJTHGGGbcccccccccccbbbOHKK",
    ".........KKKJJTTHOGGabcccccccccbbbaOHKK",
    "........KKKJJTTTGHOGaabbccccczzzbaaHKKK",
    ".......KKKJJTTTGGHOOGaabbbbbbzzzaaOHKK.",
    "......KKKJJTTTGGGYHOOGaaabbbbbaaaOHKKK.",
    ".....KKKJJTTTGGYYYHHOOOaaaaaaaaaOHHHKK.",
    "....KKKJJTTTGGYYYYGHHOOOOOaaaOOOHHHKKK.",
    "...KKKJJTTTGGYYYGGGGHHHHOOOOOHHHHHJKK..",
    "..KKKJJTTTGGYYYGGGGGTTHHHHHHHHHGHJKKK..",
    ".KKKJJTTTGGYYYGGGGGTTTTTHHHHHGGHHKKK...",
    "KKKJJTTTGGYYYGGGGGTTTTTTTTHHHGHHKKK....",
    "KKJJTTTGGYYYGGGGGTTTTTTTTTJHHHHKKK.....",
    "KKKTTTGGYYYGGGGGTTTTTTTTTJJJJHKKK......",
    ".KKKTGGYYYGGGGGTTTTTTTTTJJJJJKKK.......",
    "..KKKTYYYGGGGGTTTTTTTTTJJJJJKKK........",
    "...KKTYYGGGGGTTTTTTTTJJJJJJKKK.........",
    "...KKKTGGGGGTTTTTTTTJJJJJJKKK..........",
    "....KKKTGGGTTTTTTTTJJJJJKKKK...........",
    ".....KKKTGTTTTTTTTJJJJJKKKK............",
    "......KKKTTTTTTTTJJJJJKKK..............",
    ".......KKKTTTTTTJJJJJKKK...............",
    "........KKTTTTTJJJJJKKK................",
    "........KKKTTTJJJJJKKK.................",
    ".........KKKTJJJJJKKK..................",
    "..........KKKKJJJKKK...................",
    "...........KKKKJKKK....................",
    ".............KKKKK.....................",
    "..............KKK......................"
  ] };

  const middle = { x: 11, y: 15, rows: [
    ".................K...............",
    "...............KKHKKKKKKK........",
    "..............KGGHOGYYGGGK.......",
    "..............KGGGHYYYGGGK.......",
    ".............KHHGGGHYGGGGK.......",
    "............KHHHHGGGHGGGGK.......",
    "...........KHHOHHHGGGHGGGK.......",
    "..........KHHOGYHHHGGGHGGK.......",
    ".........KHHOGYYYHHHGGGHOHK......",
    "........KHHOGYYYGGHHHGGGHOHK.....",
    ".......KHHOGYYYGGGGHHHGGGHOHK....",
    "......KHHOGYYYGGGGGGHHHGGGHOHK...",
    ".....KHHOGYYYGGGGGGGOHHHGGGHOHK..",
    "....KHHOGYYYGGGGGGGOOOHHHGGGHOHK.",
    "...KHHOGYYYGGGGGGGOOOOOHHHGGGHHHK",
    "..KHHOGYYYGGGGGGGOOOOOOOHHHGGHHK.",
    ".KHHOGYYYGGGGGGGOOOOOOOOOHHHHHHK.",
    "KHHOGYYYGGGGGGGOOOOOOOOOOOHHHHHK.",
    ".KOOGYYGGGGGGGOOOOOOOOOOOHHHHHHK.",
    "..KOGGGGGGGGGOOOOOOOOOOOHHHKKKK..",
    "...KGGGGGGGGOOOOOOOOOOOHHHK......",
    "...KGGGGGGGOOOOOOOOOOOHHHK.......",
    "...KGGGGGGOOOOOOOOOOOHHHK........",
    "....KKKOOOOOOOOOOOOOHHHHK........",
    ".......KOOOOOOOOOOOHHHHK.........",
    "........KOOOOOOOOOHHHHK..........",
    ".........KOOOOOOOHHHHK...........",
    "..........KOOOOOHHHHK............",
    "...........KOOOHHHHK.............",
    "............KOHHHHK..............",
    ".............KHHHK...............",
    "..............KHK................",
    "...............K................."
  ] };

  const grip = { x: -1, y: 24, rows: [
    "..................KKK..............",
    "................KKKKKK.............",
    "...............KKKKDKKKKKK.........",
    "...............KKGGODKKKKKK........",
    "..............KKKGGGOJJJJKK........",
    ".............KKKDOGGGOJJJKK........",
    "............KKKDHJOGGGOJJKK........",
    "...........KKKDHJTTOGGGOJKKK.......",
    "..........KKKDHJTTTJOGGGODKKK......",
    ".........KKKDHJTTTJJJOGGGODKKK.....",
    "........KKKDHJTTTJJJJJOGGGODKKK....",
    ".......KKKDHJTTTJJJJJJJOGGGODKKK...",
    "......KKKDHJTTTJJJJJJJHHOGGGODKKK..",
    "....KKKKDHJTTTJJJJJJJHHHHOGGGODKKK.",
    "...KKKKDHJTTTJJJJJJJHHHHHHOGGGODKKK",
    "...KKYYOOTTTJJJJJJJHHHHHHHHOGGGODKK",
    "..KKKYYYOOTJJJJJJJHHHHHHHHHHOGGGOKK",
    "..KKDHYYYOOJJJJJJHHHHHHHHHHHDOGGOKK",
    "..KKKDBBBBBOJJJJHHHHHHHHHHHDDDOOOKK",
    ".KKKSSSSSSSBOJJHHHHHHHHHHHDDDKKKKKK",
    ".KKSSSSSSSSSBOHHHHHHHHHHHDDKKKKKKK.",
    "KKKSSSQQQSSSBBOHHHHHHHHHDDKKKK.....",
    "KKSSSQQXQQSSSBOOHHHHHHDDDKKK.......",
    "KKSSQQXXXQQSSBDOOHHHHDDDKKK........",
    "KKSQQXXXXXQQSBDYOOHHDDDKKK.........",
    "KKDQQQXXXQQQBBDYYOODDDKKK..........",
    "KKKQQQQXQQQQBDHYYYOODKKK...........",
    ".KKDQQQQQQQBDDHHYYYOOKK............",
    ".KKKDQQQQQBDDKKHDYYOOKK............",
    "..KKKDQQQDDDKKKKDKOOOKK............",
    "...KKKKDDDKKKKKKKKKKKKK............",
    "....KKKKKKKKK..KKKKKKK.............",
    "......KKKKK........................"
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
    const t = frame % 48;
    const k = (t + 25) % 48;
    const extend = v => Math.round(6 * Math.min(1, Math.max(0, Math.min(k - v, 46 - k - v / 2) / 6)));
    const a = extend(3) - 6, b = a + extend(10) - 6;
    paint(lens, b, -b);
    paint(middle, a, -a);
    paint(grip);
    if (k >= 18 && k < 29) shine(43, 6, 5 - Math.abs(k - 23));
    return canvas;
  };
})();
return spyglass_16bit;
},
function(){
const savepoint_16bit = (() => {
  // 記憶の羽根台　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", C: "#daeaff",
    W: "#fffefd", G: "#ffbf2f", Y: "#fff28a", Q: "#0b5263",
    Z: "#10959a", X: "#3bd7bf", z: "#9cffe7", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const altar = { x: 1, y: 33, rows: [
    "..................KKKKKKKKKKK..................",
    "...........KKKKKKKZZZZZZZZZZZKKKKKKK...........",
    ".......KKKKZZZZZZZdddddddddddZZZZZZZKKKK.......",
    ".....KKZZZZZdddddddbbbbbbbbbdddddddZZZZZKK.....",
    "...KKZZZZddddbbbbbbbbbbbbbbbbbbbbbddddZZZZKK...",
    "..KZZZZddddbbbbbbbbbbbbbbbbbbbbbbbbbddddZZZZK..",
    ".KQZZZddddbbbbbbbbbbbbbbbbbbbbbbbbbbbddddZZZQK.",
    ".KZZZddddbbbbbbbbbbbbbbbbbbbbbbbbbbbbbddddZZZK.",
    "KQQZZZddddzbbbbbbbbbbbbGbbbbbbbbbbbbXddddZZZQQK",
    "KaQZZZZddzzzbbbbbbbbbbGGGbbbbbbbbbbXXXddZZZZQaK",
    ".KQQQZZZzzzzzbbbbbbbbGGYGGbbbbbbbbXXXXXZZZQQQaK",
    ".KbbQQQZzzzzzddddddGGGYYYGGGddddddXXXXXZQQQbaK.",
    ".KabbbQzzzzzzzZZZZGGYYYYYYGGGZZZZXXXXXXXQbbbaK.",
    ".KabbbzzzzzzzzzQQGGYYYYYYYYGGGQQXXXXXXXXXccbaK.",
    "..KbbbbzzzzzzzQQQQGGYYYYYYGGGbbbcXXXXXXXccbaaK.",
    "..KbbbbbzzzzzQQQQQQGGYYYYGGGbbbcccXXXXXcbbbaK..",
    "..KaaabbbzzzbQQQQQQQGGGYGGGbbbcccccXXXbbbaaaK..",
    "...KKaaaaazbbQQQQQQQbGGGGGbbbcccccccXaaaaaKK...",
    ".....KKaaaaaaaQQQQaaaaGGGaaaaaaaaaaaaaaaKK.....",
    ".......KKKaaaaQQaaaaaaaGaaaaaaaaaaaaaKKK.......",
    "..........KKaaaaaaaaaaaaaaaaaaaaaaaKK..........",
    "............KKKKKKKKKKKKKKKKKKKKKKK............"
  ] };

  const feather = { x: 10, y: -1, rows: [
    "..............................KKKK.",
    ".........................KKKKKSSSSK",
    ".......................KKSSSSSCCCSK",
    "......................KSSSCCWWWCCSK",
    "....................KKSSCWWWWWCCSSK",
    "...................KSSSCWWWWWCCCSSK",
    ".................KKSSCCWWWWWCCCCSSK",
    "................KSSSCCWWWWWCCCCCSK.",
    "...............KSSCCWWWWWWCCCCCSSK.",
    ".............KKKSCCWWWWWWYCCCCCSSK.",
    "...........KKSSKSCWWWWWWYBBCCCCSSK.",
    "..........KSSSSKSWWWWWWYBBBCCCSSSK.",
    ".........KSSCSSSSWWWWWCYBBCCCCSSSK.",
    ".........KSCCCSSSWWWWCYBBCCCCSSSK..",
    "........KSSCWCCSWWWWCYBBBCCCSSSK...",
    "........KSCWWWCSWWWCYBBBCCCSSSK....",
    ".......KSCWWWWCCWWCYBBBCCCSSKKKK...",
    "......KSCCWWWWWCWCYBBBCCSSSKKSSSK..",
    "......KSCWWWWWWWCCYBBCCSSSSCCCSK...",
    ".....KSCWWWWWWWWCYBBCCSCCCCCCSK....",
    "....KKKSCWWWWWCCYBBBCCCCCCCCSSK....",
    "...KSSKKCWWWWCCYBBBCCCCCCCCSSK.....",
    "...KSSSSKCWWCCYBBBCCCCCCCSSSK......",
    "...KSSCSSSWCCYBBBCCCCCCCSSSK.......",
    "...KSSCCCWWWCYBBCCCCCCSSSKK........",
    "...KSSCCWWWWYBBCCCCSSSKKK..........",
    "....KSCWWWWYBBBSSSSSKKK............",
    "....KSWWWWYBBBSSSSSSSSSK...........",
    "....KCCCCYBBBSSSSSSSSSK............",
    "....KCCCYBBBSSSSSSSSKK.............",
    "....KCCCYBBSSSSSSSSK...............",
    "....KCCYBBSSSSSSSKK................",
    "...KSCYBBBSSSKKKK..................",
    "...KSYBBBKKKK......................",
    "...KYBBBK..........................",
    "..KYBBBK...........................",
    "..KYBBK............................",
    ".KYBBK.............................",
    "KYBBBK.............................",
    "KBBBK..............................",
    "KBBK...............................",
    ".KK................................"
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
    const phase = t * Math.PI / 24;
    paint(altar);
    const r = 4 + (t % 16);
    for (let i = 0; i < 60; i++) {
      const a = i * Math.PI / 30;
      dot(24 + Math.round(r * Math.cos(a)), 40 + Math.round(r * Math.sin(a) / 4), "z");
    }
    tilt(feather, 20, 19, 0.09 * Math.sin(phase), 0, Math.round(3 * Math.cos(phase)));
    for (let i = 0; i < 3; i++) {
      const age = (t + 8 * i) % 24;
      shine(8 + i * 14 + Math.round(2 * Math.sin(phase + i)), 36 - age, age > 19 ? 1 : 2, "n");
    }
    return canvas;
  };
})();
return savepoint_16bit;
},
function(){
const toggle_16bit = (() => {
  // 切り替えスイッチ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", Y: "#fff28a",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55"
  };

  const off = { x: -2, y: -1, rows: [
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "........KKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKK........",
    "......KKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK......",
    ".....KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK.....",
    "....KKKDDDDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDKKK....",
    "...KKKDDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDKKK...",
    "...KKDDDDBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBDDDDKK...",
    "..KKKDDDBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBDDDKKK..",
    "..KKDDDBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBDDDKK..",
    ".KKKDDBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBDDKKK.",
    ".KKDDDBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDDDKK.",
    ".KKDDBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBDDKK.",
    "KKKDDBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDDKKK",
    "KKDDDBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDDDKK",
    "KKDDBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDDKK",
    "KKDDBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDDKK",
    "KKDDBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDDKK",
    "KKDDBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDDKK",
    "KKKDBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKKK",
    ".KKDDBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDDKK.",
    ".KKDDBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDDKK.",
    ".KKKDBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBDKKK.",
    "..KKDDBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDDKK..",
    "..KKKDBBBSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBBBDKKK..",
    "...KKDDBBBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBBBDDKK...",
    "...KKKDDBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBDDKKK...",
    "....KKKDDBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBDDKKK....",
    ".....KKKKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKKK.....",
    "......KKKKKDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDKKKKK......",
    "........KKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKK........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............."
  ] };

  const on = { x: -2, y: -1, rows: [
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "........KKKKKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKKKK........",
    "......KKKKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKKK......",
    ".....KKKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKK.....",
    "....KKKVVVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVVVKKK....",
    "...KKKVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVKKK...",
    "...KKVVVVNNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNVVVVKK...",
    "..KKKVVVNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNVVVKKK..",
    "..KKVVVNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNVVVKK..",
    ".KKKVVNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNVVKKK.",
    ".KKVVVNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNVVVKK.",
    ".KKVVNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNVVKK.",
    "KKKVVNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNVVKKK",
    "KKVVVNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNVVVKK",
    "KKVVNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNVVKK",
    "KKVVNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNVVKK",
    "KKVVNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNVVKK",
    "KKVVNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNVVKK",
    "KKKVNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNVKKK",
    ".KKVVNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNVVKK.",
    ".KKVVNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNVVKK.",
    ".KKKVNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNVKKK.",
    "..KKVVNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNVVKK..",
    "..KKKVNNNUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUNNNVKKK..",
    "...KKVVNNNULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUNNNVVKK...",
    "...KKKVVNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNVVKKK...",
    "....KKKVVNNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNVVKKK....",
    ".....KKKKVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVKKKK.....",
    "......KKKKKVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVKKKKK......",
    "........KKKKKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKKKK........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............."
  ] };

  const button = { x: 1, y: 2, rows: [
    "...........KKKKK...........",
    "........KKKSSSSSKKK........",
    "......KKSAWWWWWASSSKK......",
    ".....KSWWWWWWWWWWWSSSK.....",
    "....KAWWWWWWWWWWWWWASSK....",
    "...KAWWWWWWWWWWWWWWWASSK...",
    "..KBWWWWWWWWWWWWWWWWWSSBK..",
    "..KWWWWWWWWWWWWWWWWWWWSSK..",
    ".KBWWWWWWWWWWWWWWWWWWWSSBK.",
    ".KAWWWWWWWWWWWWWWWWWWWASSK.",
    ".KWWWWWWWWWWWWWWWWWWWWWSSK.",
    "KBWWWWWWWWWWWWWWWWWWWWWSSBK",
    "KBWWWWWWWWWWWWWWWWWWWWWSSBK",
    "KBAWWWWWWWWWWWWWWWWWWWASSBK",
    "KBSWWWWWWWWWWWWWWWWWWWSSSBK",
    "KBSWWWWWCCCWWWWWWWWWWWSSSBK",
    ".KBSWWCCCCCCCWWWWWWWWSSSBK.",
    ".KBSAWWWCCCWWWWWWWWWASSSBK.",
    ".KBBSAWWWWWWWWWWWWWASSSBBK.",
    "..KBSSSWWWWWWWWWWWSSSSSBK..",
    "..KBBSSSSAWWWWWASSSSSSBBK..",
    "...KBBSSSSSSSSSSSSSSSBBK...",
    "....KBBBSSSSSSSSSSSBBBK....",
    ".....KBBBBBSSSSSBBBBBK.....",
    "......KKBBBBBBBBBBBKK......",
    "........KKKBBBBBKKK........",
    "...........KKKKK..........."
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const k = (t + 15) % 48;
    const u = Math.min(1, Math.max(0, Math.min(k - 5, 35 - k) / 8));
    const x = Math.round(25 * (1 - Math.cos(u * Math.PI)) / 2);
    paint(x < 11 ? off : on);
    paint(button, x);
    if (k >= 12 && k <= 18) shine(9, 14, 4 - Math.abs(k - 15), "Y");
    return canvas;
  };
})();
return toggle_16bit;
}
]);
