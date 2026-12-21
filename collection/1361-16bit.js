window.pixelBatch("1361-16bit",[
function(){
const badger_16bit = (() => {
  // アナグマ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211725", D: "#30263a", B: "#514956", S: "#827883",
    A: "#ada7a8", C: "#efe5d7", W: "#fffefa", P: "#fc9373",
    J: "#a95c31", I: "#ffde9b"
  };

  const body = { x: -2, y: 1, rows: [
    "....................KKKKKKK....................",
    "...............KKKKKKKKKKKKKKKK................",
    ".............KKKKKKKKDDDDDKKKKKKKK.............",
    "............KKKKDDDBSSSSSDDDDDKKKKK............",
    "...........KKKDDSSAAAAAAAAAASDDDDKKK...........",
    ".........KKKKDSSAAACCCAAAAAAAASDDDKKK..........",
    "........KKKKDSSACCCCCCAAAAAAAAAADDDKKKK........",
    ".......KKKDBSACCCCCCAAAAAAAAAAAAAADDKKKK.......",
    "......KKKDDSAACCCAAASSSAAAAASSSSSSDDDDKKK......",
    "....KKKKBDSSAAAAASSSSSSSSSSAASSSSSSDDDDKKK.....",
    "...KKKKBDBSAAAASSSSSSSSSSSSSSSSSSSSDDDDDKKK....",
    "..KKKBBBDBSAAASSSSSSSSSSSSSSSSSSSSSDDDDDDKK....",
    ".KKKBSSADSAAASSSSSSSSSSSSSSSSSSSSSSSDDDDDKK....",
    ".KKBBSASBSASBBBBSSSBSSSSSSSSSSSSSSSSDDDDDKK....",
    ".KKBSASBBASBBBBBSBBBSSSSSSSSSSSSSSSSDDDDDKK....",
    "KKKBASBBBBBBBBBSBBBSSBBBSSSSSSSSSSSDDDDDDKKK...",
    "KKBSBBBBBBBBBBBBBBBBBBBSSSSSSSSSSSSDDDDDDDKK...",
    "KKBBBBBBBBBBBBBBBBBBBBBSSSBBSSSSSSSDDDDDDDKK...",
    "KKBBBBBDBBBBDDDBBBBBBBBBBBBBBSSSSSDDDDDDDDKK...",
    "KKKBBBBBBBDDDBBDDBBBBBBBBBBBBBSSSBDDDDDDDDKK...",
    ".KKBBBBBDDBBBBBBBDDBBBBBBBBBBBBKBBDDDDDDDDKK...",
    ".KKKBBKKDDBBBBBBBBDBBBBBBBBBBKKKKKDDDDDDDDKK...",
    "..KKKKKKDDBBBBBBBDDDBBBBBBBDDKKKKKKKDDDDDKKK...",
    "...KKKKKKDBBBBBBBDDDBBBBBBBDDDDDKKKKKDDDKKKK...",
    ".......KKDBBBBBBDDDBBBBBBBBDBBDDKKKKKDDDKKKK...",
    ".......KKKBBBBBDDDBBBBBBBBKDBBDDKKKKDDDDKKK....",
    "........KKBBBBDDDDBBBBBBBBKDBBDDDKKKDDDDKKK....",
    ".......KKKBBBDDDDDDBBBBBDDKDBBBDDKKDDDDDKKKK...",
    ".......KKDBBBDDDDDDDDKKKKKKDDBBDDKKKDDDDKKKKKK.",
    "......KKKDBDDDDDDDDDDKKKKKKDDBBDDDKKDDDDDKKKKKK",
    "......KKDDDBBBBBDDDDDKK..KKKDBBDDDDKKDDDDDDKKKK",
    "......KKDDDDDDCDADDDDKK..KKKDDDDDDADKKKKKKKKKKK",
    "......KKKDDDDDDCDAKKKKK..KKKKDADCDDAAKKKKKKKKKK",
    ".......KKDDDDDDCDDAKKKK..KKKKKKAKCCKKAAKKKKKKK.",
    ".......KKKKKKKKKKKKKKKK..KKKKKKAKKKCKKKKKKKKK..",
    "........KKKKKKKKKKKKKK....KKKKKKKKKKKKKK.......",
    "...........................KKKKKKKKKKKK........"
  ] };

  const head = { x: 18, y: 0, rows: [
    "....................KKKKK............",
    "......KKKKK.......KKKKKKKKK..........",
    "....KKKKKKKKK.KKKKKKKDDDKKKK.........",
    "...KKKKCCCKKKKKKKKKDDCCCDDKKK........",
    "..KKKCCCCCCCKKKBBBDDCCCCCDDKK........",
    ".KKKCCCDDDCCCBBCCCCBBBBBCCDKKK.......",
    ".KKBCCDDDDDCCBCCWWWCCCCBBCCDKK.......",
    "KKKCCDDDBBBDCCCWWWWWWWDCBBCDKK.......",
    "KKBCDDDBBBBBDCBWWWWWWWWDDBCDKK.......",
    "KKBCDDBBBBBBBCBWWWWWWWWDDDDKKK.......",
    "KKBBDDBBBBBDBBBDDWWWWWWWDDDDKKK......",
    "KKKBCDBBBBDDDBBBBBDWWWWWDDDDDKK......",
    ".KKBBCDBBDDDDDBBBBBBBWWWWDDDDKKK.....",
    ".KKKBBBDBBDDDBBBBBBBBBBWWWDDDDKK.....",
    "..KKKBBBBBBDBBBBBBBBBBBBWWDDDDKK.....",
    "...KKKBBBBDDBBBBBBBBBBBBWWWDDDKKK....",
    "....KKBDDDDDBBBBBBBBBBBBBWWDDDDKK....",
    "....KKBDDDDBBDBBBBBBBBBBBDWWDDDKKK...",
    "....KKKBDDDBBBBBBBBBBBBBBBCWDDDBKKK..",
    ".....KKBBWDDBBBBBBBBBBBBBBDCWDKKKKKK.",
    ".....KKBBBWWBBBBBBBDBBBBDDDDDKAAAKKKK",
    ".....KKKBBCWWWWPPPBDDDDDDDDDKKSKKKKKK",
    "......KKBBBCCWWWWWWWDDDDDDDDDKKKKKBKK",
    "......KKKBBBBCWWWWWWWWWWDDDDDDKKKBKKK",
    ".......KKKBBBBBCWWWWWWWWWWWDDDDCCBKK.",
    "........KKKKBBBBBBCCWWWWWCCCCCCCBKKK.",
    ".........KKKKKBBBBBBBBCCCCCCBBBBBKK..",
    "...........KKKKKKBBBBBBBBBBBBBBKKKK..",
    ".............KKKKKKKKKBBBBBBKKKKKK...",
    "................KKKKKKKKKKKKKKKK.....",
    ".....................KKKKKKKK........"
  ] };

  const eye = { x: 35, y: 12, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KJIIJK",
    ".KKKK."
  ] };

  const closed = { x: 35, y: 16, rows: [
    "KKK..KKK",
    "KKKKKKKK",
    "..KKKK.."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    paint(body);
    const sniff = pulse(t, 3, 12, 15, 21) + .72 * pulse(t, 23, 27, 29, 35) + .36 * pulse(t, 45, 49, 50, 56);
    const blink = pulse(t, 12, 14, 15, 18) + pulse(t, 39, 40, 41, 43);
    for (const part of [head, blink > .5 ? closed : eye]) {
      part.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = part.x + i;
          dot(x, j + part.y + Math.round(sniff * (x - 25) * .16), row[i]);
        }
      });
    }
    return canvas;
  };
})();
return badger_16bit;
},
function(){
const hyena_16bit = (() => {
  // ハイエナ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291826", D: "#433244", B: "#605365", S: "#90849c",
    W: "#fffef8", R: "#f43c49", P: "#ff956e", j: "#512629",
    H: "#633021", J: "#9b4924", O: "#c47534", T: "#eea44e",
    I: "#ffdf97"
  };

  const tail = { x: -2, y: 17, rows: [
    "...........KK...",
    "........KKKHHK..",
    "......KKHHHHHHK.",
    ".....KHHHHHHHHK.",
    "....KBBDDDHHHHHK",
    "...KBBBBBDHHHHK.",
    "..KHBBBBDDHHKK..",
    ".KHBBBDDDDHK....",
    ".KDBBBDDDHK.....",
    ".KBBBDDDDHK.....",
    ".KDBBDDDDK......",
    "KDDBDDDDDK......",
    "KDDDDDDDK.......",
    "KDKDDDDHK.......",
    ".KKDDHHK........",
    "..KDHKK.........",
    "...KK..........."
  ] };

  const body = { x: 4, y: 5, rows: [
    "......................KKKKKKKKKK.........",
    ".....................KKKKKKKKKKKK........",
    "....................KKKDDDDDDDDKKK.......",
    "...................KKKDDDDDDDDKKKKK......",
    "...............KKKKKKDDDDDDDDDHHHKK......",
    "..............KKKKKKDDBBDDDDDHHHHKK......",
    ".............KKKDKKDBBBDDDDDDJJJHKKK.....",
    "..........KKKKKDDKBBBBDDDDDDOOOJHHKK.....",
    ".........KKKKKDDDBBBBDDDDDDDOOOJHHKK.....",
    "........KKKDKKDBBBBDDDDDDDDOOOOJHHKK.....",
    ".......KKKDDKDBBBDDDDDDTTOOOOOOJHHKKK....",
    ".....KKKKDDDDBBDDDTjTTTTTTOOOOJJHHHKK....",
    "....KKKKDDDDDDDDTTjjjTTTTTOOOOJJHHHKK....",
    "...KKKHDDDDDDDTTTjjjjjTTTTOOOOJJJHHKK....",
    "...KKHHHOTTTTTTTTTjjjTTTOOOOOOJJJHHKK....",
    "..KKKHJJJTTTTTjTTTTjTTOOOJOOOOJJJHHKKK...",
    "..KKHJTTOJJJTjjjTTTOOOOOJJJOOOJJJHHHKK...",
    ".KKKHTTTTTOJjjjjjOOOOOOJJJJJJOJJJHHHKK...",
    ".KKHJTTTTOOJJjjjOOOOOOJJTTJJJJJJJHHHKK...",
    ".KKJTTTTjOOJJJjOOOOOOTTjTTJJJJJJJHHHKK...",
    ".KKJOTTjjjOOJJOOOjOOJTjjjTJJJJJJHHHHKK...",
    ".KKKOOjjjjjOJJJOjjjOJjjjjjJJJJJHHHHHKK...",
    "..KKJOOjjjOOJJIIIjOOJTjjjTTJJJHHHHHHKK...",
    "..KKJOOOjOOJJJIIIIIIJTTjTTTJJJHHHHHHKK...",
    "..KKJJOOOOJJJJIIIIIIJTTTTTTJJJHHHHHHKK...",
    "..KKKJOjOOJJHHHIIIIIJTTTjTTJJJHHHHHHKK...",
    "...KKJjjjJJJHHHHHIIIJJTjjjTJJHHHHHHHKK...",
    "...KKOOjJJJHHHKKKKKHJJTTjTTJJHHHHHHKKK...",
    "..KKKOOOJJHHHHKKKKKKJJTTTTJJJHHHHHHKK....",
    "..KKOOOJJJHHHHKK..KKKJTTTTJJJHHHHHHKK....",
    ".KKKOOOJJKHHHHKKK..KKJTTTTJJHHHHHHHKK....",
    ".KKOOOJJKHHHHHHKK..KKJTTTTJJHHHHHHHKK....",
    ".KKDDOJJKHHHHHHKK..KKJDDDDDDKHHHHHHKKK...",
    "KKKDDDDDKHHHHHHKK..KKJDDDDDDKHHHHHHKKKK..",
    "KKJDDDDDJKHDDDDKKK.KKJDDDDDDDHHHDDDDDKKK.",
    "KKDDDDDDDKHDDDDDKK.KKDDBBDDDDHHDDDDDDDKKK",
    "KKDDBBBDDKHDDDDDKKKKKDDBBBBDDHDDDDDDDDDKK",
    "KKDDBBBBBDJDDDDDDKKKKDDDBBBBBDDDDDDDDDDKK",
    "KKDDDDBBBDDDDDDDDKKKKKDDDDBBBDDDJDDDDDKKK",
    "KKKDDDDDKDDDKDDDKKK.KKDDDDDKDDDDJDDDDKKK.",
    ".KKDDDDDKDDKKKKKKK..KKKDDDDKDDDDKKKKKKK..",
    ".KKKKKKKKKKKKKKKK....KKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKK..........KKKKKKKKKKK........"
  ] };

  const ear = { x: 35, y: -2, rows: [
    "......KKK......",
    "....KKHHHKK....",
    "...KHHOOOHHK...",
    "..KHOOOOOOOHK..",
    ".KHOOODDDOOOHK.",
    ".KHOODDDDDOOHK.",
    ".KHODDDDDDDOHK.",
    "KHOODDBBBDDOOHK",
    "KHODDBBBBBDDOHK",
    "KHODBBBBBBBDOHK",
    ".KHDBBBBBBBDHK.",
    ".KHOBBBBBBBOHK.",
    ".KHODBBBBBDOHK.",
    "..KHODBBBDOHK..",
    "...KHHDDDHHK...",
    "....KKHHHKK....",
    "......KKK......"
  ] };

  const jaw = { x: 36, y: 18, rows: [
    "........KKKKKK.",
    ".KKKKKKKDDDDDDK",
    "KDDDDDDDDRRRRDK",
    "KDDDRRRRRRRRRDK",
    "KDDDDRRRRRRRDK.",
    ".KDDDRRRRRRRDK.",
    ".KDDDDDRRRDDDK.",
    ".KDDDDDDDDDKK..",
    "..KKKDDDDKK....",
    ".....KKKK......"
  ] };

  const head = { x: 21, y: 5, rows: [
    ".............KKKKKKK.............",
    "...........KKHHHHHHHK............",
    ".........KKHHTTTOOHHHKK..........",
    ".......KKHHTTTTTTTTOOHHK.........",
    "......KHHOTTIIIIIIITOOHHK........",
    ".....KHOTTIIIIIIIIIIITOHHK.......",
    "....KHOTIIIIIIIIIIIIIITOHK.......",
    "....KOOTTIIIIITIITTTTHHTOHK......",
    "...KOOOTTTIITTTITTTTTHHTOHKKKK...",
    "..KOOOOTTTTTTTTTTTTTTTTTTOKKKKK..",
    ".KHHOOOTTTjTTTTTTTTTTTDDTOKKKKKK.",
    ".KHHHOOTTjjjTTTTTTTTDDBBBKKSSSKKK",
    ".KHHHHOTjTjTTTTTTTDDDBBBBKKKKKKKK",
    ".KHHHHOjjjTTTTTTDDDBBBBBBKKKKKKKK",
    "KHHHHHIIjOTTPPPPIDBBBBBBBBKKKKKK.",
    "KHHHHHOIIIIIPPPPIDDDBBBBBDDKKKDK.",
    "KHHKKHOOIIIIIIIIIIDDDDBBDDDDDDK..",
    ".KK.KHHOOIIIIIIIIIIDDDDDDDDDDK...",
    ".....KHHHOOIIIIIIKHHHDDDDDDDK....",
    "......KKHHHOIIHKK.KKKHHHHKKK.....",
    "........KKKKHHK......KKKK........",
    "............KK..................."
  ] };

  const nearEar = { x: 19, y: -1, rows: [
    ".......KKK.......",
    "....KKKTTTKKK....",
    "...KHTIIITTTHK...",
    "..KHIIIDDDITTHK..",
    ".KHIIDDDDDDDTTHK.",
    ".KHTDDDDBBBDDTHK.",
    ".KTTDDDBBBBBDTTK.",
    "KHTDDDBBBBBBBDTHK",
    "KHTDDBBBBJJJBBTHK",
    "KHHDDBBBJJJJJBHHK",
    ".KHTDBBJJJJJJJHK.",
    ".KHHDDBJJJJJJJTK.",
    ".KHHHTTJJJJJJTTK.",
    "..KHHTTTTTJJTTTK.",
    "...KHTTTTTTTTTK..",
    "....KTTTTTTTTTK..",
    ".....KKKKTTTTTK..",
    ".........KKKKK..."
  ] };

  const eye = { x: 35, y: 12, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KJJJJK",
    ".KKKK."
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
    const t = frame % 72;
    const wag = Math.sin(t * Math.PI / 18);
    const open = pulse(t, 6, 11, 18, 23) + pulse(t, 25, 29, 32, 37);
    const perk = pulse(t, 15, 19, 20, 25) + pulse(t, 48, 51, 54, 60);
    bend(tail, (j,y) => (y - 20) * wag * .18, Math.round(wag));
    paint(body);
    paint(ear, Math.round(perk));
    paint(jaw, -Math.round(open), Math.round(2 * open));
    paint(head);
    bend(nearEar, (j, y) => -.22 * perk * (15 - y), Math.round(perk));
    const blink = pulse(t, 40, 42, 43, 45);
    if (blink > .75) stroke(36, 16, 40, 16, 2, "K");
    else stretch(eye, 38, 16, 1, 1 - blink);
    return canvas;
  };
})();
return hyena_16bit;
},
function(){
const flyingsquirrel_16bit = (() => {
  // モモンガ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", S: "#90849c", W: "#fffef8", P: "#ff956e",
    H: "#6b2d24", J: "#913d22", O: "#bc6234", T: "#ef9854",
    I: "#ffd29a", F: "#fff1d1", p: "#ffac92"
  };

  const tail = { x: -2, y: 3, rows: [
    "....KKKKKKKKK..............",
    "...KKKKKKKKKKKK............",
    "..KKKHHHHHHHKKKK...........",
    "..KKHHOOOOOOHHKKKK.........",
    ".KKKHOOOIITTOHHKKKK........",
    "KKKHOOTIIITTTOOHHKKK.......",
    "KKHOOOIIITTTTTTOHHKK.......",
    "KKHOOIIITTTTTTTTOHKKK......",
    "KKHHOIITTTTTTTTTTHHKK......",
    "KKKHOOTTTTTTTOTTOOHKKK.....",
    ".KKHOOTTTTTTTOOOOOHHKKKK...",
    ".KKHHOOTTTTTTOOOOOOHHKKKKK.",
    ".KKHHHOOTTTTTTOOOOOHHHHKKKK",
    ".KKKHHIIOOTTTTTTOOOOHHHHHKK",
    "..KKKHHIIIITTTTTTOOOOHHHKKK",
    "...KKKHHOIIIIIIIIIIIOOHHKK.",
    "....KKKHHHIIIIIIIIIOOHHKKK.",
    ".....KKKKHHHIIIIIIOHHHKKK..",
    "......KKKKKHHHOOOHHHKKKK...",
    "........KKKKKHHHKKKKKKK....",
    "..........KKKKKKKKKKK......",
    "............KKKKK.........."
  ] };

  const back = { x: 10, y: -1, rows: [
    "....KKKKK........................KKKKK....",
    "..KKKKKKKKK....................KKKKKKKK...",
    ".KKKKHIIKKKK..................KKKKIIIKKK..",
    "KKKJIHIIIJKKK................KKKHIIIHIKKK.",
    "KKJIIIIIIIJKK...............KKKHIIIIHIIKKK",
    "KKJJIIIIIJJKKK.............KKKHJIIIIIIIJKK",
    "KKJJJIIIJJJKKKKK........KKKKKHHJIIIIIIIJKK",
    "KKKJJJJJJJHHHKKKKK..KKKKKKKKHHHJJIIIIIJJKK",
    ".KKHHJJJOOOOHHHKKKKKKKKKKHHHHHHOJJIIIJJKKK",
    ".KKKHHOOOOOOOHHHHKKKKHHHHHHHHOOOOJJJJJKKK.",
    "..KKKHOOTOOOOOHHHHHHHHHHHHHHOOOOOOJJJKKK..",
    "...KKHHOTTTOOOOOOHHHHHHHHHOOOOOOOOOOKKK...",
    "...KKKHOTTTTTOOOOOTTTTHHOOOOOOOOOOOHKK....",
    "....KKHOTTTTTTTTTTTTTOOOOOOOOOOOOOOHKK....",
    "....KKHOTTTTTTTTTTTTOOOOOOOOOOOOOOHHKK....",
    "....KKHOTTTTTTTTTTTTTTTOOOOOOOOOOOHHKK....",
    "....KKHOHTTTTTTTTTTTTTTTHOOOOOOOOOHKKK....",
    "....KKHTTTTTTTTTTTTTTTTTTTOOOOOOOHHKK.....",
    "...KKKTTTTTTTTTTTTTTTTTTTTTOOOOOOHHKK.....",
    "..KKKTTTTTTTTTTIFFFFFTTTTTTTOOOOHHHKK.....",
    "..KKHTTTTTTIIFFFFFFFFFFFTTTTHOOOHHKKK.....",
    "..KKHTTTTIIFFFFFFFFFFFFFFFTTHOOHHKKK......",
    ".KKKTTTTIIFFFFFFFFFFFFFFFFFTTOHHKKK.......",
    ".KKHTTTIIIFFFFFFFFFFFFFFFFFITHHHKK........",
    ".KKHTTTIIFFFFFFFFFFFFFFFFFFFTHHKKK........",
    ".KKHHTIIIFFFFFFFFFFFFFFFFFFFIHKKK.........",
    ".KKKHTIIIFFFFFFFFFFFFFFFFFFFIKKK..........",
    "..KKHTIIIIFFFFFFFFFFFFFFFFFIIKK...........",
    "..KKHHTIIIFFFFFFFFFFFFFFFFFIHKK...........",
    "..KKKHHIIIIFFFFFFFFFFFFFFFIIKKK...........",
    "...KKKHHIIIIIFFFFFFFFFFFIIIKKK............",
    "....KKKHHIIIIIIIFFFFFIIIIIKKK.............",
    ".....KKKHHHIIIIIIIIIIIIIHKKK..............",
    "......KKKKHHHHHIIIIIHHHKKKK...............",
    ".......KKKKKKKHHHHHKKKKKKK................",
    ".........KKKKKKKKKKKKKKK..................",
    ".............KKKKKKK......................"
  ] };

  const wing = { x: 5, y: 21, rows: [
    ".........KKKK...................................",
    ".......KKHHFFKKKK...............................",
    ".....KKHHHOOFFFFFKKKK...........................",
    "...KKHHHJJJOTTFFFFFFFKKKKKKKKK..................",
    "..KHIIIJJJJJOTTFFFFFFFFFFIIIIIK.....KKKKKKKK....",
    ".KJIIIIIJJJJJOTTTFFFFFFFFFFIIIIKKKKKHHHHHIIIKK..",
    "KJIIIIIIIJJJJJOOTTFFFFFFFFFFFIIIHHHHHHOJIIIIIJK.",
    "KJJIIIIIJJHHJJJOOTTFFFFFFFFFFFIIITTTTTJIIIIIIIJK",
    "KJJJHIIJJJKHHJJJOOTTFFFFFFFFFFFFTTTTOJJJIIIIIJJK",
    ".KJJHJJJJK.KHHJJJOOOTTTTTTFFFFFFFOOJJJJJJIIHJJJK",
    "..KKJJJKK...KHHJJJOOOOOOTTTTTOOOOOJJJJJJJJJHJJK.",
    "....KKK......KHHJJJOOOOOOOOOOOOOJJJJJJJJJJJJKK..",
    "..............KHHJJJJOOOOOOOOOJJJJJJJJKKKKKK....",
    "...............KHHJJJJOOOOJJJJJJJJJJKK..........",
    "................KHHHJJJJJJJJJJJJJKKK............",
    ".................KKHHHJJJJJHHHHKK...............",
    "...................KHHHHHHKKKKK.................",
    "....................KKKKKK......................"
  ] };

  const head = { x: 19, y: 2, rows: [
    ".....................KKKK.........",
    "....................KJTTTK........",
    ".....KKKK....KKKKKKKJTTTTTK.......",
    "....KIIITKKKKTTTTTOJJTTHTTK.......",
    "...KIIIIITTTTTIIIITTTTOHHTTK......",
    "..KIIIJJJITTIIIIIIIIIITOHHTK......",
    ".KHIIJJJJJTTHIIIIIIIIIITTOTK......",
    ".KTIJJPPPJJTTIIIIIIIIIIITTOK......",
    "KHTJJPPPPPJJTHITIIIIIIIIITTOK.....",
    "KHTJPPPPPPPJTHTTTIITTTIIIITOK.....",
    "KHHJPPPPPTPJHHTTTITTTTTTTTTOOK....",
    ".KHTPPPPPTTTHTTTFFFFFTTTTTTTOK....",
    ".KHHTPPPTTTTTTFFFFFFFFFFFTTTOOK...",
    "..KHHHPPTTTTTFFFFFFFFFFFFFFTOOK...",
    "..KOHHHTTTTTFFFFFFFFFFFFFFFFKKKK..",
    "..KOTTHHTTFFFFFFFFFFFFFFFFFKKSSKK.",
    "..KOTIIFTFFFFFFFFFFFFFFFWWKKKKKKKK",
    "..KHOIFFFFFFFFFFFFFFFFFWWWWKKKKKK.",
    "...KIIFFFFFFFFFFFFFFFFWWWWWWKKKK..",
    "...KIIFFFFpppppFFFFFFWWWWWWWHWFK..",
    "...KIIIFFFpppppFFFFFWWHHWWHHWWIK..",
    "....KIIFFFWWWWWWWWWWWWWWHHWWWFK...",
    "....KIIIFFFFWWWWWWWWWWWWWWWWFIK...",
    ".....KIIIIFFFFWWWWWWWWWWWWFIIK....",
    "......KKIIIIFFFFFFFWWWWWFIIKK.....",
    "........KHIIIIIIFFFFFIIIIKK.......",
    ".........KKHHHIIIIIIIHKKK.........",
    "...........KKKHHHHHKKK............",
    "..............KKKKK..............."
  ] };

  const eye = { x: 31, y: 10, rows: [
    ".....KKK.....",
    "...KKKKWWK...",
    "..KKKKWWWWK..",
    ".HKKKKWWWWKH.",
    ".KKKKKKWWKKK.",
    "HKKKKKKKKKKKH",
    "HKKWWKKKKKKKH",
    "HKKWWKKKKKKKH",
    ".HKKKKKKKKKH.",
    ".HJKKKKKKKJH.",
    "..KJJKIIIJK..",
    "...KKJJJKK...",
    ".....KKK....."
  ] };

  const blink = { x: 32, y: 16, rows: [
    ".........KK",
    "KK.....KKKK",
    "KKKK.KKKKK.",
    ".KKKKKKK...",
    "...KKK....."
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
    const t = frame % 64;
    const phase = t * Math.PI / 32;
    const drift = Math.round(1.4 * Math.cos(phase));
    const wink = pulse(t, 17, 19, 21, 23) + pulse(t, 52, 54, 55, 57);
    for (const part of [tail, back, wing]) {
      part.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = part.x + i;
          const flap = part === tail ? Math.max(0, 20 - x) * .27 * Math.sin(phase - .08 * x)
            : part === wing ? 2 * Math.sin(phase * 2 - x * .14) : Math.sin(phase + x * .12);
          dot(x, j + part.y + Math.round(flap) + drift, row[i]);
        }
      });
    }
    paint(head, 0, drift);
    if (wink === 1) paint(blink, 0, drift);
    else stretch(eye, 37, 16, 1, 1 - wink, 0, drift);
    return canvas;
  };
})();
return flyingsquirrel_16bit;
},
function(){
const raccoon_plain_16bit = (() => {
  // アライグマ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#342a39", B: "#564653", S: "#96898a",
    A: "#bfb4a8", C: "#ffeccf", W: "#fffefa", J: "#a95c31",
    I: "#ffde9b", p: "#ffbfa5"
  };

  const tail0 = { x: -5, y: 14, rows: [
    "......KKKKKKKKKK............",
    "...KKKKKKKKKKKKKKK..........",
    "..KKKKKDDKAADDDKKKKKK..KKKK.",
    ".KKKDDDDDAADDAAADKKKKKKKKKKK",
    ".KKDDDBBCCCDDDAAAADDKKKKDDKK",
    "KKKDBBBBDDAADDAAAAAABDDDDDKK",
    "KKDBBBBDDDAADDDCCCAABBBDDDKK",
    "KKDBBDDDDDAAADDAAAAAABBBDDKK",
    "KKDDDDDDDDDAADDAAAAAAABBDDKK",
    "KKDDDDDDDDDAAADDAAAAAABDDDKK",
    "KKDDDDDDDDDAAADDAAAAAABDDKKK",
    "KKDDDDDDDDAAAADDAAAAAADDDKK.",
    "KKKDDDDDDDAAADDAAAAAABDDKKK.",
    ".KKDDDDDDDAAADDAAAAAADDDKK..",
    ".KKKDDDDDAAAADDAAAAAADDKKK..",
    "..KKKKDDDAAADDDAAAAADDDKK...",
    "...KKKKKDAAADDAAAAAADDKKK...",
    ".....KKKKKDDDAAAADDDKKKK....",
    ".......KKKKKKDDDKKKKKKK.....",
    ".........KKKKKKKKKKKK.......",
    "............KKKKK..........."
  ] };

  const tail1 = { x: -5, y: 13, rows: [
    "...KKKKKKKKKKKK.............",
    "..KKKKKKKKKKKKKKK...........",
    ".KKKDDDDDAAADDKKKKK.........",
    ".KKDDDBBDAADDAAAKKKKK..KKKK.",
    "KKKDBBBBCCCDDDAAAAKKKKKKKKKK",
    "KKDBBBBDDDAADDAAAAADKKKKDDKK",
    "KKDBBDDDDDAADDDCCCAABDDDDDKK",
    "KKDDDDDDDDAAADDAAAAABBBDDDKK",
    "KKDDDDDDDDDAADDAAAAAABBBDDKK",
    "KKDDDDDDDDDAAADDAAAAAABBDDKK",
    "KKDDDDDDDDDAAADDAAAAAABDDDKK",
    "KKKDDDDDDDAAAADDAAAAAABDDKKK",
    ".KKDDDDDDDAAADDAAAAAAADDDKK.",
    ".KKKDDDDDDAAADDAAAAAABDDKKK.",
    "..KKKDDDDAAAADDAAAAAADDDKK..",
    "...KKKKDDAAADDDAAAAAADDKKK..",
    "....KKKKDAAADDAAAAAADDDKK...",
    "......KKKKDDDAAAAAAADDKKK...",
    ".......KKKKKKDDDDDKKKKKK....",
    ".........KKKKKKKKKKKKKK.....",
    "............KKKKKKK........."
  ] };

  const tail2 = { x: -4, y: 11, rows: [
    ".....KKKK..................",
    "...KKKKKKKKKKK.............",
    "..KKKKDDKKKKKKKK...........",
    ".KKKDDDDDAADDKKKK..........",
    "KKKDDBBCDADAABDKKKK........",
    "KKDBBBBDCCDDDAABKKKKK.KKKK.",
    "KKDBBBDDDAADDAAAADKKKKKKKKK",
    "KKDDDDDDDAADDDAAAAADKKKDDKK",
    "KKDDDDDDDDAADDCCCAABBDDDDKK",
    "KKDDDDDDDDAADDAAAAAABBDDDKK",
    "KKDDDDDDDDAAADAAAAAABBBDDKK",
    "KKKDDDDDDDAAADDAAAAAABBDDKK",
    ".KKDDDDDDAAAADDAAAAAABDDDKK",
    ".KKKDDDDDAAADDDAAAAAABDDKKK",
    "..KKDDDDAAAADDAAAAAAADDDKK.",
    "..KKKKDDAAAADDAAAAAADDDKKK.",
    "...KKKKAAAADDDAAAAAADDDKK..",
    ".....KKKDAADDAAAAAADDDKKK..",
    "......KKKKDAAAAAAAADDDKK...",
    ".......KKKKKDAADDDDDDKKK...",
    ".........KKKKKKKKKKKKKK....",
    "...........KKKKKKKKKKK....."
  ] };

  const tail3 = { x: -4, y: 10, rows: [
    "...KKKKKKKKK...............",
    "..KKKKKKKKKKKK.............",
    ".KKKDDDDDAAKKKKK...........",
    "KKKDDDBBDAAAAKKKK..........",
    "KKDDBBBBCCCDAADKKKK........",
    "KKDBBBBDDDADDDAAKKKKK......",
    "KKDBBDDDDDAADAAAADKKKKKKKK.",
    "KKDDDDDDDDAADAAAAADDKKKKKKK",
    "KKDDDDDDDDDADDCCCAADDDDDDKK",
    "KKDDDDDDDDDADDAAAAABBDDDDKK",
    "KKKDDDDDDDDAADAAAAAABBDDDKK",
    ".KKDDDDDDDAAADDAAAAAABBDDKK",
    ".KKKDDDDDDAAADDAAAAAABBDDKK",
    "..KKDDDDDDAAADDAAAAAABDDDKK",
    "..KKKDDDDAAADDAAAAAAABDDKKK",
    "...KKKKDDAAADDAAAAAABDDDKK.",
    "....KKKKAAADDDAAAAAADDDKKK.",
    "......KKKDADDDAAAAAADDKKK..",
    ".......KKKDDAAAAAAADDDKK...",
    "........KKKKDAAAAAADDKKK...",
    ".........KKKKDDDDKKKKKK....",
    "...........KKKKKKKKKKK.....",
    "............KKKKKK........."
  ] };

  const tail4 = { x: -4, y: 8, rows: [
    "...KKKK....................",
    "..KKKKKKKKKK...............",
    ".KKKDDKKKKKKKKK............",
    "KKKDDDDDDAAKKKKK...........",
    "KKDDDBBBDAAADDKKK..........",
    "KKDBBBBBCCCDADDKKKK........",
    "KKDBBBDDDDADDDADKKKK.......",
    "KKDDDDDDDDAADDAADDKKK......",
    "KKDDDDDDDDAADDAAADDKKKKKKK.",
    "KKDDDDDDDDDAADCAAABDKKKKKKK",
    "KKKDDDDDDDDAADDCCAABDDDDDKK",
    ".KKDDDDDDDDAADDAAAABBDDDDKK",
    ".KKKDDDDDDAAAADAAAAABBDDDKK",
    "..KKDDDDDDAAAADAAAAAABBDDKK",
    "..KKKDDDDDAAAADAAAAAABBDDKK",
    "...KKKDDDAAAADDAAAAAABDDDKK",
    "....KKKKDAAAADDAAAAAABDDKKK",
    ".....KKKDDAADDAAAAAABDDDKK.",
    "......KKKDDADDAAAAAADDDKKK.",
    ".......KKKKDAAAAAAAADDKKK..",
    "........KKKKDDAAAAADDDKK...",
    "..........KKKKDDAAADDKKK...",
    "...........KKKKKKKKKKKK....",
    ".............KKKKKKKKK....."
  ] };

  const tail5 = { x: -4, y: 6, rows: [
    "...KKKK....................",
    "..KKKKKKKK.................",
    ".KKKDDKKKKKK...............",
    "KKKDDDDDDKKKKKK............",
    "KKDDDBBBDAAKKKKK...........",
    "KKDBBBBBCDAADDKKK..........",
    "KKDBBBDDDCCDADDKKK.........",
    "KKDDDDDDDDADDDADKKK........",
    "KKDDDDDDDDAADDADDKKK.......",
    "KKDDDDDDDDDADDAAADKKK......",
    "KKKDDDDDDDDAADACAADKKKKKKK.",
    ".KKDDDDDDDDAADAACAADKKKKKKK",
    ".KKKDDDDDDDAADDAAAABDDDDDKK",
    "..KKDDDDDDAAAADAAAAABDDDDKK",
    "..KKKDDDDDAAAADAAAAABBDDDKK",
    "...KKKDDDAAAAADAAAAAABBDDKK",
    "....KKKADAAAADDAAAAAABBDDKK",
    ".....KKKAAAAADDAAAAAABDDDKK",
    "......KKKDAADDDAAAAAADDDKKK",
    ".......KKKDADDAAAAAABDDDKK.",
    "........KKKDDDAAAAAADDDKKK.",
    ".........KKKKDAAAAAADDKKK..",
    "..........KKKKDDAAADDDKK...",
    "............KKKKKDDDDKKK...",
    ".............KKKKKKKKKK....",
    "................KKKKKK....."
  ] };

  const tail6 = { x: -3, y: 5, rows: [
    "...KKKK...................",
    ".KKKKKKKK.................",
    "KKKKDDKKKKK...............",
    "KKDDDDDDKKKK..............",
    "KKDBBBBDAAKKKK............",
    "KKDBBBBCDADKKKK...........",
    "KKDDDDDDCCDDDKKK..........",
    "KKDDDDDDDAADDAKKK.........",
    "KKDDDDDDDAADDAAKKK........",
    "KKDDDDDDDDADDAAAKKK.......",
    "KKKDDDDDDDAADDAAAKKK......",
    ".KKDDDDDDDAADDCAAAKKKKKKK.",
    ".KKKDDDDDDAADDACCABKKKKKKK",
    "..KKDDDDDAAAADAAAAABDDDDKK",
    "..KKKDDDDAAAADDAAAABBDDDKK",
    "...KKKDDAAAAADDAAAAABDDDKK",
    "....KKKDAAAADDDAAAAABBDDKK",
    ".....KKDAAAADDAAAAAABBDDKK",
    ".....KKKDAADDDAAAAAABDDDKK",
    "......KKKDADDDAAAAAADDDKKK",
    ".......KKKDDDAAAAAABDDDKK.",
    "........KKKKDAAAAAADDDKKK.",
    ".........KKKKDAAAADDDKKK..",
    "...........KKKKDAADDDKK...",
    "............KKKKKKDDKKK...",
    "..............KKKKKKKK....",
    ".................KKKK....."
  ] };

  const tail7 = { x: -3, y: 3, rows: [
    "...KKKK...................",
    "..KKKKKKK.................",
    ".KKKDDKKKK................",
    "KKKDDDDDKKK...............",
    "KKDBBBBBKKKKK.............",
    "KKDBBBBBAAKKKK............",
    "KKDDDDDDCADDKKK...........",
    "KKDDDDDDDCDDDKKK..........",
    "KKDDDDDDDAADDAKKK.........",
    "KKDDDDDDDAADDAAKKK........",
    "KKKDDDDDDDADDAAAKKK.......",
    ".KKDDDDDDDAADDAAAKKK......",
    ".KKKDDDDDDAADDCAABKK......",
    "..KKDDDDDDAADDACCAKKKKKKK.",
    "..KKKDDDDAAAADAAAABKKKKKKK",
    "...KKKDDDAAAADDAAAABDDDDKK",
    "....KKKDAAAAADDAAAABBDDDKK",
    ".....KKDAAAADDDAAAAABDDDKK",
    ".....KKKDAAADDDAAAAABBDDKK",
    "......KKKDADDDAAAAAABBDDKK",
    ".......KKKDDDDAAAAAABDDDKK",
    "........KKKDDAAAAAAADDDKKK",
    ".........KKKDAAAAAADDDDKK.",
    "..........KKKDAAAAADDDKKK.",
    "...........KKKDDAADDDKKK..",
    "............KKKKDDDDDKK...",
    ".............KKKKKDDKKK...",
    "...............KKKKKKK....",
    ".................KKKK....."
  ] };

  const body = { x: 11, y: 6, rows: [
    "...........KKKKKKKKK.................",
    "........KKKKKKKKKKKKKKK..............",
    "......KKKKKKSSSSSBDKKKKKK............",
    ".....KKKKSSSSSSSSSSSBDKKKKK..........",
    "....KKKSSSSAAAAAAAASSSBDKKKK.........",
    "...KKKSSSAAAAAAAAAAASSSBDDKKK........",
    "..KKKSSSAAAAAAAAAAAAASSSBBDKKK.......",
    ".KKKSSAAAAAAAASSAAAAASSSSBDDKKK......",
    ".KKSSAAAAAAAASSSSSSSAASSSSBDDKK......",
    "KKKSSAAASSAASSSSSSSSSSSSSSBBDKKK.....",
    "KKSSSAASSBSSSSSBSSSSSSSSSSSBDDKK.....",
    "KKSSAAASBBSSSBBBSSSSSSSSSSSBDDKK.....",
    "KKSSAASBBBSBBBBSSSSSSSSSSSSBBDKKK....",
    "KKSSASSBBBBBBBBSSSSSSSSSSSSBBDDKK....",
    "KKSSSSBBSSSBBBSSSSSSSSSSSSSBBDDKK....",
    "KKBSSBSSSSSSSBBSSSSSSSSSSSBBBDDKK....",
    "KKBSSSSSSSSSSSBBBSSSSSSSSSBBBDDKK....",
    "KKDBSSSSSSSSSSSBBBBSSSSDDBBBDDDKKK...",
    "KKKBSSSSSSSSSSSBBBBDDDDDDBBBDDKKKKK..",
    ".KKSSSSSSSSSSSSSDDDDDDDDDBBBDDBBBKK..",
    ".KKSSSSSSSSSSSSSDBBDDDDDDBBDDDBBBKK..",
    ".KKSDSSSSSSSSSSSDBBBBBDDDBDDDBBBBKK..",
    ".KKKDDSSSSSSDDSBDBBBBBDDDDDDDBBBKKK..",
    ".KKKDDDDSSDDDSSBDDBBBBDDDDDDBBBBKK...",
    ".KKDDDDDDDDDDSBBDDBBBBDDDDDBBBBBKK...",
    ".KKDDDDDDDDDSBBBBDBBBBBDDDBBBBBBKK...",
    ".KKDDDDDDDDDBBBBBDBBBBBDDDBBBBBKKKK..",
    ".KKDDDDDDDDBBBBDDDBBBBBDDDBBBBBKKKKK.",
    ".KKDDDDDDDDDKKKKKKDBBBBDDBKKKKKKKKKKK",
    "KKKDDDDDDDDDKKKKKKDBBBDDDBKKBBBBKKBKK",
    "KKDDBBBBBBBDKK..KKDBDDDDKBBKKKKKKKKKK",
    "KKDBBBBBBBBBKK..KKDAAAADDDKKKKKKKKKKK",
    "KKDBBBBBBBBBKK..KKDDDDDDDDKKKBBBBBBKK",
    "KKKDBBBBKBBDKK..KKDDDDDKDDKKKKKKKKKKK",
    ".KKKDDDDKDDDKK..KKKDDDDKDDDKKKKKKKKK.",
    "..KKKKKKKKKKKK...KKKKKKKKKKKK........",
    "...KKKKKKKKKK.....KKKKKKKKKK........."
  ] };

  const head = { x: 20, y: -1, rows: [
    "....KKK...........................",
    "..KKDDDKKK...............KKK......",
    ".KDDDDDDDDK.............KAAAKK....",
    "KDCCCCCCDDDK...........KAAAAADK...",
    "KDCCCCCCCDDDK....KKKK.KAAAAAAAK...",
    "KDCCDDDDCCDDDKKKKBBBBKDAADDDAAK...",
    "KDCCDDDDDCCCDDBSSSSAABBADDDDDAAK..",
    "KDCCDBDDDDCCCDDAAAAAAAASDDDDDAAK..",
    "KDCCDBBBDDDCCCDDAAAAAAAASDDDDDAK..",
    "KDDCCDBBBBDDCCDAAAAAAAAAAASDDDAK..",
    ".KDCCDBBBBBDSSSAAAAAAAAAAAASDDAK..",
    ".KDDCDBBSSSSSSAAAAAAAAASSSSSSAK...",
    "..KDCDDSSSSSSCCWWWSAAASSCCSSSAK...",
    "..KDDDSSSSSDWWWWWWCSSACCCCCCSSK...",
    "...KDSSSSSCCWWWWCCCCCCCCCCCCCSK...",
    "...KSSSSCCCDDDDDDDCCCCCCCCDDDDSK..",
    "..KSSSCCCDDDDDDDDDDDCCCCCDDDDDSK..",
    "...KSCCCDDDDDDDDDDDDDCCCDDDDDDDK..",
    "..KBSCCDDDDDDDDDDDDDDDCCDDDDDDDK..",
    "..KBCCDDDDDBDDDDDDDDDDCDDWWDDDDBK.",
    ".KBCCDDDDBBBBDDDDDDDDDDWWWWWKKKDK.",
    "KBBBDDDBBBBBBBBDDDDDDDWWWWWKAAKKBK",
    ".KKBCCDDDBBBBBBBDDDDWWWWWWKKKKKKKK",
    "..KBBCCCDDDBBBDDDDDWWWWWWWWKKKKKCK",
    ".KBBBBCCCCppppDDDWWWWWWWWWWWKKKWK.",
    "KBBBBBBBCCCCCDDDWWWWWWWDDWWWDWWK..",
    ".KKKKKBBBBCCCCCCCWWWWWWWWDDDWBBK..",
    "......KKBBBSCCCCCCCWWWWWWWWCBBK...",
    "........KKBBBBBCCCCCCCWWWCBBKK....",
    "..........KKKKBBBBBCCCCBBBKK......",
    "..............KKKKKBBBBKKK........",
    "...................KKKK..........."
  ] };

  const eye = { x: 35, y: 14, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KJIIJK",
    ".KKKK."
  ] };

  const shut = { x: 34, y: 16, rows: [
    ".......KK",
    "KKK..KKKK",
    "KKKKKKKK.",
    "..KKKK..."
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
    const t = frame % 72;
    const rise = pulse(t, 5, 27, 34, 60);
    const blink = pulse(t, 11, 13, 14, 16) + pulse(t, 49, 51, 53, 55);
    paint([tail0, tail1, tail2, tail3, tail4, tail5, tail6, tail7][Math.round(rise * 7)]);
    paint(body);
    paint(head);
    if (blink > .75) paint(shut);
    else stretch(eye, 37, 17, 1, 1 - blink);
    return canvas;
  };
})();
return raccoon_plain_16bit;
},
function(){
const skunk_16bit = (() => {
  // スカンク　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211729", D: "#322538", B: "#4f435b", S: "#837890",
    A: "#b0aabf", C: "#ebeefa", W: "#fffefa", P: "#fc9373",
    J: "#a95c31", I: "#ffde9b", p: "#ffbfa5"
  };

  const brush = { x: -2, y: -1, rows: [
    "...............KKKKKKKKKK........",
    ".............KKKKKKKKKKKKKK......",
    "...........KKKKKDDDDDDDDKKKKK....",
    ".........KKKKKDDDCCCCCCCDDKKKK...",
    "........KKKKDDDCCCWWWWCCCCDDKKK..",
    ".......KKKDDDCCWWWWWWWWWWCCCDKK..",
    ".....KKKKDDCCWWWWWWWWWWWWWCCCKKK.",
    "....KKKKDDCCWWWWWWWWWCCCWWWCCDKK.",
    "...KKKDKDDCWWWWWWWWCCCCCCCCCCDKKK",
    "..KKKDDDDCWWWWCCCCCCCCCCCCCCCCDKK",
    "..KKDDDDBWWWCCCCCCBCCCCCCCCCCCDKK",
    ".KKKDDDDWWCCCDDDDCCCCAACCCCDDCKKK",
    ".KKDDDDBCCCCDDDDCCCAAACCDCCDDDKK.",
    "KKKDDDBCBCCDDDDCCAAAAADDDCDKDKKK.",
    "KKDDDDBBBCDDDDDCAAAAADKDDDDKKKK..",
    "KKDDDBBBCDDDDDCCAAAAKKKDDDKKKK...",
    "KKDDDBBBDDDDDCCAAAAAKKDDDKKK.....",
    "KKDDDSSBDDDDDCAAAAAKKKDKKKK......",
    "KKDDDSSBDDDDDCAAAAAKKKKKKK.......",
    "KKKDDSSDDDDDDCCAAAKKKKKK.........",
    ".KKDDSSSDDDDDCCAAAKKK............",
    ".KKDDBSSDDDDDCCCACDKK............",
    ".KKDDDSSDDDDDCCCACDKK............",
    ".KKKDDSSDDDDDDCCCCCKKKKK.........",
    "..KKKDDBDDDDDDCCCCCCKKKKKK.......",
    "...KKKDDBDDDDDDCCCCCDDDKKKK......",
    "....KKDDDBDDDDDCCCCCCDDDDKKK.....",
    "....KKKDBDDDDDDDCCCCCCDDDDKK.....",
    "....KKDDDBBDDDDDDDCCCCCDDDKKK....",
    "....KKKDDDBBBDDDDDDBCCCDDDDKK....",
    ".....KKKDDDBBBBDDDDDDDCCDDDKKK...",
    "......KKKDDDBBBBBBDDDDDDDDDDKK...",
    ".......KKKDDDBBBBBBBDDDDDDDDKK...",
    "........KKKDDDDBBBBBBBDDDDDKKK...",
    ".........KKKKDDDDDBBBBDDDDKKK....",
    "..........KKKKDDDDDDDBBDDKKK.....",
    "............KKKKDDDDDDDDKKK......",
    ".............KKKKKKDDDDKKK.......",
    "...............KKKKKKKKKK........",
    "..................KKKKKK........."
  ] };

  const body = { x: 11, y: 18, rows: [
    ".........................KKK...........",
    ".......................KKKKKK..........",
    ".....................KKKKKDKKK.........",
    "...........KKKKKKKKKKKKKDDDDKK.........",
    ".........KKKKKKKKKKKKKDDDDDDKKK........",
    ".......KKKKKDWWWWWCCCCCCDDDDDKK........",
    ".....KKKKKDWWWWWWWWWWWWCCDDDDKKK.......",
    "....KKKKCWWWWWWWWWWWWWCCCDDDDDKKK......",
    "....KKDCWWWCCCCWWWWWCCCCCCDDDDDKK......",
    "...KKKCCCCCCCBBCCCCCCCCCCCCDDDDKKK.....",
    "...KKDCCCCCBBBBBBBCCCCCCCCCDDDDDKK.....",
    "..KKKCCCCBBBBDBBBBBBBBBCCCCCDDDDKKK....",
    "..KKCCBBBBBDDDDDBBBBBBBBDDDDDDDDDKK....",
    ".KKKBBBBBBBDDDDDDBBBBBBBBDDDDDDDKKK....",
    ".KKDBBBBBBBBBDDDDDBBBBBBBDDDDDDKKKKK...",
    ".KKDBBBBBBBBBDDDDDDDBBDDDBBBBDDDDDKK...",
    ".KKKBBBBDDBBBDDDDDDDBBBBBBDDBDDDDDKK...",
    "..KKBBDDDDDBBDDDDDDDBBBDDDDDBDDDDDKK...",
    "..KKDDDDDDDBBDDDDDDDBBBDDDDDDDDDDDKK...",
    "..KKDDDDDDDDBDDDDDDDBBBDDDDBDDDDDDKK...",
    "..KKDDDDDDDBDDDDDDDDBBBDDDDBDDDDDKKK...",
    ".KKKDDDDDDDBDDDDDDDDBBBDDDDBDDDDDKK....",
    ".KKDDDDDDDBDDDDDKKKKKBBDDDDDDDDDDKKKKK.",
    ".KKDDDDDDDBDDDDDKKKKKBDDDDBDDDDDDDKKKKK",
    ".KKDDDDDDBKDDDDDKK.KKBDDDDBBDDDBBBBDDKK",
    "KKKDDSSSDDBDDDDDKK.KKBDSSSSBDDDDDDDDDKK",
    "KKBBDDDDDDBKDDDDKK.KKBDDDDDDDDDDDDDDDKK",
    "KKKBDDDKDDDBKDDDKK.KKBDDDDKDDDDDDDDDDKK",
    ".KKBBBBKBBBKKKKKKK.KKBBBBBKBBBKKKKKKKKK",
    ".KKKKKKKKKKKKKKKK..KKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKK........KKKKKKKKKKK........"
  ] };

  const head = { x: 26, y: 11, rows: [
    ".................KKK.........",
    ".....KKK.......KKBBBKK.......",
    "...KKBBBKK....KDBBBBBDK......",
    "..KDBBBBBDK.KKDBBBDDDBDK.....",
    ".KDBBBDDDBDKDDWWBDDDDDBK.....",
    ".KBBBDDPDDBCWWWWWWWDDDDDK....",
    "KDBBDDPPPDDDWWWWWWWWDDDDK....",
    "KDBBDPPPPPDDWWWWWWWWWDDDK....",
    "KDDBDDPPPDDDWWWWCCWWWDDK.....",
    ".KDDBDBBDDDCCCCCCCWWWWDK.....",
    ".KDDDBBBBBBDDDDCCCCCCCCK.....",
    ".KDDBBBBBBDDDDDDDCCCCCCK.....",
    ".KDBBBBBDDDDDDDDDDDCCCCDK....",
    ".KDBBDDDDDDDDDDDDDDDCCCCKK...",
    ".KDBDDDDDDDDDDDDDDDDCCCKKKK..",
    "KDDBDDDDDDDDDDDDDDDDDCKAAKKK.",
    "KDDDDDDDDDDDDDDDDDDCCKKKKKKKK",
    ".KDDBDDDDDDDDDDDDDDCCCKKKKKK.",
    "..KDBDDDppppDDDDDDCCCCCKKKDK.",
    ".KDDDBDDDDDDDDDDDACCCCCCCDK..",
    "KDDDDDDDDDAAADCCCCDCCCDCCDK..",
    ".KKDDDDBDDDAAAACCCCDDDCCDK...",
    "...KKDDDBDDDAAAACCCCCCDDK....",
    ".....KKKDDDBDAAAAAAADDKK.....",
    "........KKKDDDDAAADDDK.......",
    "...........KKKKKKKKKK........"
  ] };

  const eye = { x: 39, y: 23, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KIIJK",
    ".KKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 15, 1, 1);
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
    const t = frame % 64;
    const spread = pulse(t, 3, 23, 29, 52);
    const eyeClose = pulse(t, 23, 25, 26, 28) + pulse(t, 48, 50, 51, 53);
    const sway = Math.sin(t * Math.PI / 32);
    stretch(brush, 20, 32, 1 + spread * .1, 1 + spread * .11, Math.round(sway));
    paint(body);
    paint(head);
    if (eyeClose === 1) stroke(39, 26, 43, 26, 2, "K");
    else stretch(eye, 41, 26, 1, 1 - eyeClose);
    return canvas;
  };
})();
return skunk_16bit;
},
function(){
const hermitcrab_16bit = (() => {
  // ヤドカリ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#453049", W: "#fffefd", M: "#91162a",
    E: "#ca1e31", R: "#ff4234", P: "#ff8862", H: "#703422",
    J: "#9c4926", O: "#c36b32", T: "#e99147", I: "#ffc779",
    F: "#ffe6a9"
  };

  const far = { x: 29, y: 12, rows: [
    ".................KK...",
    "............KKKKKRRKK.",
    "...........KRRRIRRRRRK",
    "..........KRRRIRRRRRK.",
    ".........KRRRIRRRRRRK.",
    "........KRRRRRRRRRMMMK",
    "........KRRRRRRRMMMMMK",
    "........KRRRRRRRMMMRRK",
    "........KERRRRRRRRRRK.",
    ".....KKKKMERRRRRRRRRK.",
    ".KKKKMMMMMEERRRRRRRK..",
    "KMMMMMMMMMMEEEERREK...",
    "KMMMMMMMMMMMMEEEKK....",
    "KMMMMMMMMMMMMMMK......",
    ".KMMMMMMMMMMMMK.......",
    ".KMMMMMMMMMMMK........",
    ".KMMMMMMMMMKK.........",
    ".KMMMMMMMMK...........",
    "..KKKMMMMK............",
    ".....KKKK............."
  ] };

  const legs = { x: 10, y: 23, rows: [
    "....KK.....................",
    "...KMMKKK..................",
    "...KMMMMMKKKKKK............",
    "...KMMMMMMMMMMMKKKK........",
    "...KMMMMMMMMMMMMMMMK.......",
    "..KMMMEEMMMMMMMMMMMMK......",
    "..KMMEEEEEMMMMMMMMMMK......",
    "..KMMEEEEEMMRRMMMMMMMK.....",
    "..KMEEEEEEMMRRRRRRRMMMK....",
    ".KMMEEEEEMMMRRRRMRRRRMMK...",
    ".KMEEEEEEMMRRRRRMRRRRRMK...",
    ".KMEEEEEMMMRRRRMMMRRRRRMK..",
    "KMMEEEEMMMMRRRRKKKMRRRRMMK.",
    "KMEEEEMMKMMRRRMK..KMMRRRMK.",
    "KMEEMMKKKMRRRMK....KKMRRRMK",
    "KMEMMK..KMRRMMK......KMMMMK",
    ".KMMMK..KMRMMK.......KMMMMK",
    ".KMMK....KMMMK........KMMK.",
    ".KMMK....KMMK.........KMMK.",
    ".KMK.....KMMK..........KMK.",
    "..K......KMK............K..",
    "..........K................"
  ] };

  const shell = { x: -1, y: 2, rows: [
    ".................KKKKKKKKK...........",
    "................KHHOOOOOHHKK.........",
    "..............KKOOTTTTTOOOOHK........",
    ".............KHTTIIIIIIIIIOOHKK......",
    "..........KKKOTTIIFFIIIIIIIOOOHK.....",
    ".......KKKHHHTTIFFFFIIIIIIIIOOHHK....",
    "......KHHHHHTIFWWWFJJJJJIIIIIOOHHK...",
    ".....KHHTTTTIFFWWWJJJJJJJJIIIIOOHK...",
    ".....KHTTTTIIFFIJJJJITTJJJJTTIIOHHK..",
    "....KHHTTHIIIIIJJJITTTTTTJJJTTTOOHK..",
    "...KHHTTIHIIIIJJJTTTTTTTTTJJJTTOOHHK.",
    "...KHTTIITIIIIJJTTTTHHTTTTTJIIITOHHK.",
    "...KHTTIITTIIJJJTTTHHHHHHTTIIIIIOOHK.",
    "....KTTTHTTIIJJTTTHHHHHHHHIIIIHIIOHK.",
    "....KTTTHTTIIJJTTTHHHHHHHJIIHHHHHJHK.",
    "....KTTTHTTITJHTTTTHHHTHHIIIHHHDHIHK.",
    "...KKTTTHOTTTJHHTTTHHHTTJIIHHHDDDHJK.",
    ".KKHHTTTHHTTTTTHHTTTTTTTJIIHHDDDDDJK.",
    "KHHHHHTTTHTTTTTHHHHTTTHHIIIHHDDDDDIK.",
    "KHHHJJTTTHOTTTTHHHHHHHHJIIHHHDDDDDHJK",
    ".KJJJJJTTHHOTTTTTHHHHHHJIIHHDDDDDDDJK",
    ".KHJJJJTTHHOOTTTTJJHHHJJIIHHDDDDDDDJK",
    ".KHHJJJJTJHHOOTTTTTJJJIJIIHHDDDDDDDJK",
    "..KKKHJJJJJHHOOTTTTTTTIJJIHHDDDDDDDJK",
    ".....KKJJJJHHOOOOOTTTTTOJIIHDDDDDDDK.",
    ".......KKJJJHHHOOOOOOOOOJIIHHDDDDDJK.",
    "........KHHHJHHHOOOOOOOOJJIHHDDDDDJK.",
    ".........KHHHHHHHHHOOOOOHJIIHDDDDDK..",
    ".........KHHHHHHHHHHHHHHHJJIHHDDDJK..",
    "..........KKHHHHHHHHHHHHHHJJIIHDJK...",
    "............KKKKHHHHKKKKKKKKJJJKK....",
    "................KKKK........KKK......"
  ] };

  const crab = { x: 23, y: 6, rows: [
    ".................KKK....",
    "................KRRRK...",
    ".......KKK.....KRRRRRK..",
    "......KRRRK...KRRKKKKRK.",
    ".....KRRRRRK..KRKKKWWKK.",
    "....KRRKKKKRKKRRKKKWWKRK",
    "....KRKKKWWKKKRRKKKKKKRK",
    "...KRRKKKWWKRKRRKKKKKKRK",
    "...KRRKKKKKKRKKRKJJJJKK.",
    "...KRRKKKKKKRKKRRKKKKRK.",
    "....KRKJJJJKK..KRRRRRK..",
    "....KRRKKKKRK..KRRRRK...",
    ".....KRRRRRK...KRIRRK...",
    "......KRRREKK..KRIRRK...",
    ".....KKEPPEPPKKKRIRRK...",
    "...KKRREPPEPPPPPRIRRK...",
    "..KRRRPEPPEPPPPPRRRRK...",
    ".KRRRPPEEEEPPPPPRRRRK...",
    ".KRRRPPEEEEPPPPPPPRK....",
    "KRRRRPPPPPPPPPPIIPRRK...",
    "KRRRRRPPPPPPPPIIIIIIK...",
    "KRRRRRRPPPPPIIIIIHIRK...",
    "KMRRRRRRRRPIIHIIHIIMK...",
    ".KRRRRRRRRRRIIHHIIRK....",
    ".KMRRRRRRRRRIIIIIRMK....",
    "..KMMRRRRRRRRRRRMMK.....",
    "...KMMMMRRRRRMMMMK......",
    "....KMMMMMMMMMMMK.......",
    ".....KKKMMMMMKKK........",
    "........KKKKK..........."
  ] };

  const arm = { x: 28, y: 28, rows: [
    ".KKKKK...................",
    "KMMMMMK......KKK.........",
    ".KMRRRMK..KKKMMMKKK......",
    ".KMMRRRMKKMMMMMMMMMKK....",
    "..KMMRRRMMMMMMRRMMMMMK...",
    "...KMMRRMMRRRRRRRRMMMMK..",
    "....KMRRRRRRRIIIIRRMMMMK.",
    "....KMMRRRIIIIIIIRRRRMMK.",
    ".....KMMRRIIIIRRRRRRRRMMK",
    "......KMMRRRRRRRRRRMMMKK.",
    ".......KKMMMMMMMMMMMKK...",
    ".........KKKKMMMMMKK.....",
    ".............KKKKK......."
  ] };

  const claw0 = { x: 35, y: 23, rows: [
    "..........KKK....",
    "........KKMMMKKK.",
    "......KKMMRRMMMMK",
    "....KKMMRRPPRRRK.",
    "...KMMRRIIIPRRMK.",
    "..KMMRPPPPPRRMK..",
    "..KMMPPPPRRMMK...",
    ".KMMRPPRRMMMK....",
    ".KMMRRRMMMKK.....",
    ".KMRRMMMKK.......",
    "KMMMMMKK.........",
    "KMMKKK...........",
    ".KK.............."
  ] };

  const claw1 = { x: 35, y: 22, rows: [
    "..........KKK....",
    "........KKMMMKKK.",
    ".......KMMRRMMMMK",
    "......KMMRPPRRRK.",
    "....KKMRRPPPRRMK.",
    "...KMMRPPPPRRMK..",
    "..KMMRPPPPRMMK...",
    "..KMMPPPRRMMK....",
    ".KMMRPPRMMMK.....",
    ".KMMRRMMMKK......",
    ".KMRMMMMK........",
    "KMMMMMKK.........",
    "KMMKKK...........",
    ".KK.............."
  ] };

  const claw2 = { x: 35, y: 22, rows: [
    "..........KKKKKK.",
    "........KKMMMMMMK",
    ".......KMMRRRRRK.",
    "......KMMRPPRRMK.",
    "....KKMRIIIPRMK..",
    "...KMMRPPPPRMK...",
    "..KMMRPPPPRMK....",
    "..KMMPPPRRMK.....",
    ".KMMRPPRMKK......",
    ".KMMRRMMK........",
    ".KMRMMMK.........",
    "KMMMMKK..........",
    "KMMKK............",
    ".KK.............."
  ] };

  const claw3 = { x: 35, y: 21, rows: [
    "..........KKKKKK.",
    ".........KMMMMMMK",
    "........KMRRRRRK.",
    "......KKMRPPRRMK.",
    ".....KMRRPPPRMK..",
    "....KMRPPPPRMMK..",
    "...KMRPPPPRMMK...",
    "..KMMPPPRRMMK....",
    "..KMRPPRMMMK.....",
    ".KMMRRRMMKK......",
    ".KMRRRMMK........",
    ".KMRMMMK.........",
    ".KMMMKK..........",
    "KMMMK............",
    "KMKK.............",
    ".K..............."
  ] };

  const claw4 = { x: 35, y: 20, rows: [
    "..........KKKKKK.",
    ".........KMMMMMMK",
    "........KMRRRRRK.",
    ".......KMRPPRRMK.",
    "......KMRPPPRMK..",
    ".....KMRPPPRMMK..",
    "....KMRPPPRMMK...",
    "...KMRPPPRMMK....",
    "..KMMPPPRMMK.....",
    "..KMRPPRMMK......",
    ".KMMRRMMMK.......",
    ".KMRRMMMK........",
    ".KMRMMMK.........",
    ".KMMMKK..........",
    "KMMMK............",
    "KMKK.............",
    ".K..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 11, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const stride = Math.sin(t * Math.PI / 8);
    const pinch = pulse(t, 9, 15, 20, 28);
    const bob = Math.round(Math.cos(t * Math.PI / 4));
    paint(far, 0, bob);
    bend(legs, (j, y) => (y - 29) * stride * .16);
    paint(shell, 0, bob);
    paint(crab, 0, bob);
    paint(arm, 0, bob);
    paint([claw0, claw1, claw2, claw3, claw4][Math.round(4 * pinch)], 0, bob);
    return canvas;
  };
})();
return hermitcrab_16bit;
},
function(){
const seaurchin_16bit = (() => {
  // ウニ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#190f2c", D: "#2f1c48", B: "#513479", S: "#8557ac",
    h: "#ab78e1", i: "#e8c8ff"
  };

  const shell = { x: 9, y: 9, rows: [
    "............KKKKKKK..............",
    ".........KKKBBBBBDDKKK...........",
    "........KBBBBBBBBBBBDDKK.........",
    ".......KBBBSSSBBBBBBBDDDKK.......",
    "......KBBSSSSSSSBBBBBBDDDDK......",
    ".....KBBSSSSSSSSSBBBBBBDDDDK.....",
    "....KBBSSSSSSSSSSSBBBBBBDDDDK....",
    "...KBBBSSSSSSSSSSSBBBBBBBDDDKK...",
    "...KBBBSSSSSSSSSSSBBBBBBBDDDDK...",
    "..KKBBSSSSSSSSSSSSSBBBBBBDDDDKK..",
    ".KKBBBSSSSSSSSSSSSSBBBBBBBDDDDKK.",
    ".KKBBBSSSSSSSSDDDKSBBBBBBBDDDDKK.",
    ".KKBBBBSSSSSDDBBBDDKBBBBBBDDDDKK.",
    ".KDBDDBSSSSDDBBKBBDDKBBBBBDDDDDK.",
    "KKDBBDDDDDSDBBKKKBBDKKBBBBDDDDDKK",
    "KKDDBDDDDDDDBKKKKKBDDKBBBDDDDDDKK",
    "KKDDBBDDDDDDBBKKKBBDDKKDDDDDDDDKK",
    "KKDDBBBDDDDDDBBKBBDDDKKDDDDDDDDKK",
    "KKKDDBBDDDKDDDBBBDDDKKKDDDDDDDKKK",
    ".KKDDDBBDDDDDDDDDDDDKKDDDDDDDDKK.",
    ".KKDDDDBDDDKDDDDDDDKKKDDDDDDDDKK.",
    ".KKKDDDDBDDDKKDDDKKKKDDDDDDDDKKK.",
    ".KKKDDDDDBDDDKKKKKKKDDDDDDDDDKKK.",
    "..KKKDDDDDDDDDDKKKDDDDDDDDDDKKK..",
    "...KKDDDDDDDDDDDDDDDDDDDDDDDKK...",
    "...KKKDDDDDDDDDDDDDDDDDDDDDKKK...",
    "....KKKDDDDDDDDDDDDDDDDDDDKKK....",
    ".....KKKKDDDDDDDDDDDDDDDKKKK.....",
    "......KKKKKDDDDDDDDDDDKKKKK......",
    ".......KKKKKKKDDDDDKKKKKKK.......",
    ".........KKKKKKKKKKKKKKK.........",
    "...........KKKKKKKKKKK...........",
    "..............KKKKK.............."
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
    const t = frame % 72;
    const phase = t * Math.PI / 36;
    disk(25, 25, 20, "K");
    for (let band = 0; band < 3; band++) {
      const count = [28, 16, 9][band];
      if (band === 1) paint(shell);
      for (let i = 0; i < count; i++) {
        const angle = 2 * Math.PI * i / count + band * .28;
        const tilt = Math.sin(phase - angle * 3 + band) * .115;
        const start = [11, 8, 4][band], length = [15, 10, 7][band] - (i % 2) * (band === 0 ? 4 : 2);
        const a = angle + tilt;
        const x = 25 + Math.round(start * Math.cos(angle));
        const y = 25 + Math.round(start * Math.sin(angle));
        const point = s => [x + Math.round(length * Math.cos(a) * s), y + Math.round(length * Math.sin(a) * s)];
        const [u,v] = point(1);
        const [mx,my] = point(.58);
        const flick = Math.cos(phase - i * 2 * Math.PI / count) > .82;
        stroke(x, y, mx, my, 4, "K");
        stroke(mx, my, u, v, 2, "K");
        stroke(x, y, mx, my, 2, band === 2 ? "B" : "D");
        stroke(x - 1, y - 1, mx - 1, my - 1, 1, y > 29 ? "D" : "B");
        if (flick || y < 20) stroke(mx, my, ...point(.82), 1, flick ? "h" : "S");
        if (band !== 0 && y < 27) dot(x - 1, y - 1, flick ? "i" : "S");
      }
    }
    return canvas;
  };
})();
return seaurchin_16bit;
},
function(){
const lobster_plain_16bit = (() => {
  // ロブスター　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", W: "#fffef8", R: "#dd4127", P: "#fe8754",
    H: "#671d27", J: "#9c2721", O: "#d34925", T: "#ffab63",
    I: "#fdd590"
  };

  const feelers = { x: 35, y: 5, rows: [
    ".............HHHH..",
    "...........HH......",
    ".........HH........",
    ".......HH..........",
    "......H............",
    "......H............",
    ".....H.............",
    "....H....HOTTTTHHHH",
    "....H..HOOHHHHHHHHH",
    "...H..HOHH.........",
    "..H.HOOH...........",
    ".H.OOHH............",
    ".HOHH..............",
    "HHHH...............",
    "HH................."
  ] };

  const farArm = { x: 20, y: 6, rows: [
    "...........KKKKK.....",
    ".........KKKKKKKKKK..",
    "........KKKKHHHKKKKK.",
    "......KKKKHHTJHHHHKK.",
    ".....KKKKHJTJJJJJHKKK",
    "....KKKHHTTJJJJJHHHKK",
    "....KKHJTJJJJJHHHHHKK",
    "...KKKJTJJJJHHHHHHHKK",
    "...KKHJJJJHHHHHHHHKKK",
    "..KKKHJJJJHHHHHHKKKK.",
    "..KKHJJJJJHHHHKKKKK..",
    "..KKHJJJJHHHKKKKK....",
    ".KKKHJJJJHHKKKK......",
    ".KKHHHHJJHHKK........",
    "KKKHHHHHHHKKK........",
    "KKHHHHHHHHKK.........",
    "KKHHHHHHHHKK.........",
    "KKKKKKKKKKKK.........",
    ".KKKKKKKKKK.........."
  ] };

  const tail = { x: -1, y: 18, rows: [
    "....KK..........",
    "..KKHHK.........",
    ".KHHJHHK........",
    ".KHJJJHHKK......",
    ".KHJPJJHHHK.....",
    "KHJJJPJJHHHK....",
    "KHHJJJPJJHHHK...",
    ".KHJJJJJJJHHHK..",
    ".KHHJJJJJJHHHK..",
    "..KHJJJJJJJHHHK.",
    ".KHRRRRJJJJHOOK.",
    "KHHIIIRRROOOOOHK",
    "KHRRRRRRROOOOHHK",
    ".KRRRRRRROOOOHK.",
    ".KHHHHHHHOOOHHK.",
    ".KHHHKKHHOOOHK..",
    "..KKK..KHOOHHK..",
    ".......KHHHHK...",
    ".......KHHKK....",
    "........KK......"
  ] };

  const torso = { x: 5, y: 11, rows: [
    "....................KKKKKK..........",
    ".................KKKOOORRRKKK.......",
    "..............KKKOOOPPPPPPKKKK......",
    ".............KHHOOIIIIPPPKKWWKK.....",
    "............KHHOOPPPPPPOKKKWWKKK....",
    "........KKKKHHOOOOPPPOOOKKKKKKKJK...",
    ".......KHHHHOIOOOOOOOOOOKIIKKKKRK...",
    "......KHHHHOOOJROOOOOOOOOKKKKKRRJKK.",
    "....KKHHHRHOOOJRROOOOOOOOOKKKRRRRRRK",
    "...KHHHRRPRHOOJJRRRROOORRRRRRRRRRHK.",
    "..KHJHRPPRPHOOHJRRRRRRRRRRRRRRRJHK..",
    "..KJRPPPPRRPHOOJJRRRRRRRRRRRRRJJK...",
    ".KHRRPPPRRRRHOOHJJJRRRRRRRIIIJJHK...",
    ".KJRRRHHRRRRHHOHHJJJJIIIIIIIJJHHK...",
    "KHJRRRRHRRRRHHOOHHIIIIIIIIIIJHHK....",
    ".KJJRRRHHRRRRHHOOHHIIIIIIIIHHHK.....",
    ".KHJJRRRHRRRRHHHHHHHHIIIHHHHKK......",
    "..KJJJRRHHHHHHHHHHKKKHHHHHKK........",
    "..KHJJJJJJJHHHHKKK...KKKKK..........",
    "...KKHJJJHHHHKK.....................",
    ".....KKHHHKKK.......................",
    ".......KKK.........................."
  ] };

  const feet = { x: 13, y: 24, rows: [
    "..........KK.......",
    ".........KHRK......",
    ".KK..KK..KHHRK.....",
    "KHRKKHOK..KHHRK....",
    "KHHRKHHOK..KHHRK...",
    ".KHRKKHHOK..KHRK...",
    ".KHHRKKHHOK.KHHRK..",
    "..KHRK.KHOK..KHHRK.",
    "..KHRK.KHHOK..KHHOK",
    "..KHRK..KHHTK..KHOK",
    "..KRHK...KHTK..KHOK",
    ".KHRHK...KHTK.KHOHK",
    ".KHRK...KHTHK.KHOK.",
    ".KHHK...KHTK..KHHK.",
    ".KHHK...KHHK..KHHK.",
    "..KK....KHHK...KK..",
    ".........KK........"
  ] };

  const arm = { x: 23, y: 22, rows: [
    "..KKK.............",
    ".KHHHKKK..........",
    ".KHRRHHHK.........",
    ".KHRRRRHHK........",
    "KHHRRPRRHK........",
    "KHHRRRPRHHKKKKKK..",
    ".KHRRRPRRHHHHHHHK.",
    "..KRRRRPRIIIIRRHK.",
    "..KHRRRRRRRRRRRHK.",
    "...KHRRRRRRRRRRHHK",
    "....KHHRRRRRRRRHHK",
    ".....KKHHHHHHHHHHK",
    ".......KKHHHHHHHK.",
    ".........KKHHHKK..",
    "...........KKK...."
  ] };

  const topClaw0 = { x: 30, y: -1, rows: [
    "...........KKKK.......",
    ".......KKKKHHHHKKKK...",
    ".....KKHHHHHRRRRHHHKK.",
    "....KHHHRIIRRRRHHHHHHK",
    "..KKHHRIIPPRRHHHHHHKK.",
    ".KHHRPPPPPRHHHHHKKK...",
    "KHHRPPPPRRHHHHKK......",
    "KHHRPPRRRRHHKK........",
    "KHHRRRRRRHKK..........",
    "KHRRRRRRHHK...........",
    "KHRRRHHHHHK...........",
    "KHHHHHHHHK............",
    ".KKKKHHHHK............",
    ".....KKKK............."
  ] };

  const topClaw1 = { x: 30, y: -2, rows: [
    "...........KKK........",
    "........KKKHHHKKKK....",
    "......KKHHHHHRRHHHKKK.",
    ".....KHHHHRRRRHHHHHHHK",
    "...KKHHHRIIRRHHHHHHKK.",
    "..KHHHRIIPPRHHHHKKK...",
    ".KHHRPPPPPRHHHKK......",
    "KHHRPPPPRRHHHK........",
    "KHHRPPRRRRHKK.........",
    "KHHRRRRRRHK...........",
    "KHRRRRRRHHK...........",
    "KHRRRHHHHHK...........",
    "KHHHHHHHHK............",
    ".KKKKHHHHK............",
    ".....KKKK............."
  ] };

  const topClaw2 = { x: 30, y: -2, rows: [
    "...........KKKKK.....",
    "........KKKHHHHHKKKK.",
    "......KKHHHHHRRHHHHHK",
    ".....KHHPIRRRRHHHHHK.",
    "...KKHHIIPRRHHHHHKK..",
    "..KHHPIPPRHHHHHKK....",
    ".KHRPPPPRRHHHKK......",
    "KHRPPPRRRHHHK........",
    "KHRPPRRRRHKK.........",
    "KHRRRRRRHHK..........",
    "KHRRRRRRHHK..........",
    "KHRRRHHHHK...........",
    "KHHHHHHHHK...........",
    ".KKKKKKKK............"
  ] };

  const topClaw3 = { x: 29, y: -3, rows: [
    "............KKKK.....",
    "..........KKHHHHKKKK.",
    "........KKHHHRRHHHHHK",
    "......KKHHRRRRHHHHHK.",
    ".....KHHRPIRRHHHHKK..",
    "....KHHRIIPRHHHKK....",
    "...KHRPIPPRHHHK......",
    "..KHRPPPPRRHHK.......",
    ".KHRPPPRRRHHK........",
    "KHHRPPRRRRHK.........",
    "KHHRRRRRRHHK.........",
    "KHHRRRRHHHHK.........",
    ".KHRRHHHHHK..........",
    ".KHHHHHHHHK..........",
    ".KHHHHKKKK...........",
    "..KKKK..............."
  ] };

  const topClaw4 = { x: 29, y: -3, rows: [
    "...........KKKKKKKKK.",
    ".........KKHHRRHHHHHK",
    ".......KKHHRRRHHHHHK.",
    "......KHHRRRRHHHHKK..",
    ".....KHRIIRRRHHHK....",
    "....KHIIPPRRHHKK.....",
    "...KHRPPPRRHHK.......",
    "..KHRPPPRRRHK........",
    ".KHRPPPRRRHK.........",
    "KHHRPPRRRRK..........",
    "KHHRRRRRRHK..........",
    "KHHRRRRRHHK..........",
    ".KHRRRHHHHK..........",
    ".KHRHHHHHHK..........",
    ".KHHHHKKKK...........",
    "..KKKK..............."
  ] };

  const farPalm = { x: 31, y: 4, rows: [
    "................KK.",
    "...KKKK.....KKKKHHK",
    "..KHHHHKKKKKHHHRHHK",
    "..KHHHRRRHHHHRRHHK.",
    ".KHHRRRRRRRRRRHHHK.",
    ".KRRROOOOORRRHHHK..",
    "KHHRRRRRRRRRHHHK...",
    "KHHRRRRRRRHHHKK....",
    ".KHHHRRRHHHKK......",
    ".KHHHHHHHKK........",
    "..KKKKKKK.........."
  ] };

  const lowerClaw0 = { x: 34, y: 23, rows: [
    "........KKKKKKK....",
    "......KKHHHHHHHKK..",
    "....KKHHPIIIIRRRHK.",
    "..KKHHPPPPRRRRHHHHK",
    ".KHHPPPPPRRRHHHHKK.",
    ".KHHPPPRRRHHHKKK...",
    ".KHRRRRRRHHKK......",
    "KHHRRRRRHHK........",
    "KHHHHRRHHK.........",
    "KHHHHHHHK..........",
    ".KKKKKKK..........."
  ] };

  const lowerClaw1 = { x: 34, y: 22, rows: [
    "...........KKK.....",
    "........KKKHHHKK...",
    "......KKHHHIIRRRKK.",
    "....KKHHPIIRRRHHHHK",
    "..KKHHPPPPRRHHHHKK.",
    ".KHHPPPPPRHHHKKK...",
    ".KHHPPPRRHHKK......",
    ".KHRRRRRRHK........",
    "KHHRRRRRHHK........",
    "KHHHHRRHHK.........",
    "KHHHHHHHK..........",
    ".KKKKKKK..........."
  ] };

  const lowerClaw2 = { x: 34, y: 21, rows: [
    "...........KKK....",
    ".......KKKKHHHKK..",
    "......KHHHHHRRRHK.",
    "....KKHPIIIIRRHHHK",
    "...KHHPPPRRRHHHHK.",
    "..KHHPPPRRHHHHKK..",
    ".KHHPPPRRHHHKK....",
    ".KHHPPRRRHHK......",
    ".KHRRRRRHHK.......",
    "KHHRRRRRHK........",
    "KHHHHRRHK.........",
    "KHHHHKKK..........",
    ".KKKK............."
  ] };

  const lowerClaw3 = { x: 34, y: 21, rows: [
    "..........KKKK....",
    "......KKKKHHRRKKK.",
    ".....KHHHHIIRHHHHK",
    "...KKHHPIIRRHHHHK.",
    "..KHHHPPPRHHHHKK..",
    ".KHHPPPPRHHHKK....",
    "KHHPPPPRRHKK......",
    "KHHPPRRRHHK.......",
    "KHHRRRRRHK........",
    ".KHRRRRHHK........",
    ".KHHHHHHK.........",
    ".KHHHKKK..........",
    "..KKK............."
  ] };

  const lowerClaw4 = { x: 34, y: 20, rows: [
    "...........KKK...",
    "........KKKHRRKK.",
    "......KKHIIRRHHHK",
    ".....KHIIRRRHHHK.",
    "...KKHPPRRRHHHK..",
    "..KHHPPPRRHHKK...",
    ".KHHPPPRRHHK.....",
    "KHHPPPRRRHK......",
    "KHHPPRRRHHK......",
    "KHHRRRRRHK.......",
    ".KHRRRRHHK.......",
    ".KHHHHHHK........",
    ".KHHHHKK.........",
    ".KHHKK...........",
    "..KK............."
  ] };

  const palm = { x: 33, y: 28, rows: [
    ".....KK............",
    "....KHHKK..........",
    "..KKHJJHHKKKKKKKKK.",
    ".KHJJRRRJHHHHHHHHHK",
    "KHJPPPPRRRJJJJJJHK.",
    "KHHRRRRRRRRRJJJHK..",
    ".KHRRRRRRRRJJJHK...",
    ".KHHJRRRRJJJHHK....",
    ".KHHHHHHHHHHKK.....",
    "..KKKHHHHKKK.......",
    ".....KKKK.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 19, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const phase = t * Math.PI / 28;
    const high = pulse(t, 3, 10, 13, 22), low = pulse(t, 27, 34, 38, 48);
    bend(farArm, (j, y) => -.42 * (23 - y), -3);
    paint([topClaw0, topClaw1, topClaw2, topClaw3, topClaw4][Math.round(4 * high)], -6, -5);
    paint(farPalm, -6, -5);
    paint(tail);


    bend(feelers, (j,y) => Math.sin(phase * 2) * Math.max(0, 18 - y) * .19);
    paint(torso);
    paint(feet);
    paint(arm);
    paint([lowerClaw0, lowerClaw1, lowerClaw2, lowerClaw3, lowerClaw4][Math.round(4 * low)]);
    paint(palm);
    return canvas;
  };
})();
return lobster_plain_16bit;
},
function(){
const flounder_16bit = (() => {
  // ヒラメ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", H: "#5f2f26", J: "#8c4c26",
    O: "#ac6934", T: "#db934e", I: "#ffd88e"
  };

  const tail = { x: -2, y: 8, rows: [
    ".KKKK.............",
    "KKKKKKKK..........",
    "KKHHKKKKKK........",
    "KKHHHHHKKKK.......",
    "KKHOHHHHHKKKK.....",
    "KKKOOOHHHHKKKK....",
    ".KKOOOOOHHHHKKK...",
    ".KKHTOOOOOHHHKKK..",
    ".KKJOTTOOOOOHHKK..",
    ".KKHJJOTTOOOOHKKK.",
    ".KKHOOJJOTTOOHHKK.",
    ".KKKOTTTJOOOOHHKK.",
    "..KKHOOOTTTTOHHKK.",
    "..KKHOOOOOOOOHHKKK",
    "..KKHOOOOTTOOHHHKK",
    "..KKHOOTTOOOOHHHKK",
    "..KKHTTOOOOOHHHHKK",
    "..KKHOOOOOHHHHHKKK",
    ".KKKOOOOOHHHHKKKK.",
    ".KKHOOOHHHHKKKKK..",
    ".KKHOHHHHKKKKK....",
    ".KKHHHHKKKKK......",
    ".KKHHKKKKK........",
    ".KKKKKKK..........",
    "..KKKK............"
  ] };

  const edgeFin = { x: 5, y: -1, rows: [
    ".....................KKKK...................",
    "...................KKHHHHKKKK...............",
    ".................KKHHHHJJJHHHKK.............",
    "...............KKHHJJJTHJJTHJJHKK...........",
    "..............KHHJJJJOTHOOTHJJTHHKK.........",
    ".............KHJJJTHOOTHOOTHOOTHJHHK........",
    "............KHJJJOTTHOTTHTHTOTHTJJHHK.......",
    "...........KJJTHOOOTHOOTHTHOOTHOOJTHHK......",
    ".........KKJJOTHOOOTTHOTHTHOTHTOOTHTHHK.....",
    ".......KKJJOOOTTHOOOTHOTTTTOTHOOTHTJJHHK....",
    ".....KKHJOTHOOOTHOOOTTOOOOOOTTOTHTOOJJHHK...",
    "....KHHOOOTTHOOTTHOOOOOOOOOOOOOTTOOOOTHHK...",
    "...KHHTHOOOTTHOOTHOOOOOOOOOOOOOOOOOOTHTJHK..",
    "..KHHJTTHOOOTTHOTTOOOOOOOOOOOOOOOOOTHTOJHHK.",
    "..KHJOOTTHOOOTTOOOOOOOOOOOOOOOOOOOTHTOOJHHHK",
    ".KHJOOOOTTHOOOOOOOOOOOOOOOOOOOOOOOTTOOOJHHHK",
    "KHJJOOOOOTTHOOOOOOOOOOOOOOOOOOOOOOOOOOOJHHHK",
    "KHJOOOOOOOTTOOOOOOOOOOOOOOOOOOOOOOOOOOOJHHHK",
    "KHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHHHK",
    "KHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHHHK",
    "KHJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHK",
    "KHJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHK",
    ".KJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK.",
    ".KJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK.",
    ".KJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK.",
    ".KJJJOOOOOTHOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK.",
    ".KHJJOOOOTHTOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK.",
    ".KHHJJOOTHTOOOOOOOOOOOOOOOOOOOOOOOTHOOOOHHK.",
    "..KHHJJTHTOOOTHOOOOOOOOOOOOOOOOOOOTTHOOJHHK.",
    "...KHJTHTOOOTHTOTHOOOOOOOOOOOOOOOOOTTHJHHK..",
    "...KHHTTOOOTHTOOTHOOOOOOOOOOOOOOOOOOTTHHK...",
    "....KHHJJOTHTOOTHTOOOOOOOOOOOOOTHOOJJTTK....",
    ".....KHHJJTTOOOTHOOOTHOOOOOOTHOTTHJJHHK.....",
    "......KHHHJJOOTHTOOOTHOTHTHOTHOOTTHHHK......",
    ".......KKHHJJOTHOOOTHTOTHTHOTTHOJTTHK.......",
    ".........KKHJJTTOOOTHOOTHTHOOTHJHHTTK.......",
    "...........KKHJJOOTHTOTHTTTHOTTHHHKK........",
    ".............KHJJJTTOOTHOOTHJHTHKK..........",
    "..............KHHJJJJJTHJJTHHHTTK...........",
    "...............KHHHHHJTTJJTTHKKK............",
    "................KKKKKHHHHHHKK...............",
    ".....................KKKKKK................."
  ] };

  const body = { x: 5, y: 4, rows: [
    "........................KKKKK....................",
    "....................KKKKHHHHHKK..................",
    "..................KKHHHHHHJJJJHKK................",
    "................KKHHHJJOOOOJJJJJHKK..............",
    "..............KKHHHJJOOOOOOOOOOJJJHKK............",
    "............KKHHHJOOOTTOOTOOOOOIIIJJHKK..........",
    "..........KKHHJJOOOTTTTTTTTOOTIIIIITJJHK.........",
    "........KKHHJJOOTIITTTTJJTJJTIIIKKKITJJHK........",
    "......KKHHJJOOTIITTTTTTOJJJOIIIKKWWKIOOJHKK......",
    ".....KHHHJJOTTTTTITTTOOOOJOTIIIKKWWKITOOJHHK.....",
    "....KHHJJJOTTTTTIIITOOOOOOOTIIIKKKKKITOOOJJHK....",
    "..KKHHJJOOTITTTTJIJTOOOOOOOTTIIKKKKKTTOOOOJJHK...",
    ".KHHHJJOOTITTTTTTJTTOOOOOOOHTTIKHHHKTHOOOOOJJHK..",
    "KHHJJOOOTTTTTTTTTTTOJJJOOOOOTTTIKKKTTOOOOOHHJJHK.",
    "KHJJOOOTTTTTTOOTTTJTTTJJJOOOHTTTTIIIHOOOOOOOOJHK.",
    "KHJJJOOOTJTTOOOOOJTTTTTJJJOOOHTIIKKKKITOOOOOOOJHK",
    "KHJJJJOOJJJTTOOOOJJTTTJJJJOOJTIIKKKWWKITOOKKOJJHK",
    ".KHJJJOOOJOTTTOOOJJJJJJJJJOJJIIIKKKWWKIIOOKKKKKKK",
    ".KHJJJJOOOJJTJJOOOJJJJJJJOJJJIIIKKKKKKIITOJKKKKKK",
    ".KHJJJJJOOOJJJOOOOOOJJJOJJIJJIIIKKKKKKIITJJJJJHK.",
    ".KHHJJJJJJOOJOOOOOOOOOOJJIJJTTIIKHHHHKITTJJJJHHK.",
    "..KHHHJJJJJOOOOOOOOOOOJJIJJTHTTIIKKKKITTHJJHHKK..",
    "...KKHHHJJJJJOOOOOOOOJJIJJTJOTTTTIIITTTTHHKKK....",
    ".....KKHHHJJJJJOOOOOJJIJJTJOOHTTTTTTTTTHHK.......",
    ".......KKHHHJJJJJOOJJJJJTOOOOOHHHTTTHHHKK........",
    ".........KKHHHJJJJJOOJJOOOOOOJJJJHHHHHK..........",
    "...........KKHHHJJJJJOOOOJJJJJJJJJHHKK...........",
    ".............KHHHHJJJJJJJJJJJJJJHHKK.............",
    "..............KKHHHHJJJJJJJHHHHHKK...............",
    "................KKHHHHHHHHHHHKKK.................",
    "..................KKKKHHHHHKK....................",
    "......................KKKKK......................"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    for (const layer of [tail, edgeFin]) {
      layer.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = layer.x + i, y = layer.y + j;
          const dy = layer === tail ? Math.sin(phase) * (11 - x) * .28
            : Math.sin(phase * 2 + x * .28) * (y < 20 ? -.95 : .95);
          dot(x, y + Math.round(dy), row[i]);
        }
      });
    }
    paint(body);
    return canvas;
  };
})();
return flounder_16bit;
},
function(){
const eel_16bit = (() => {
  // ウナギ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#322531", B: "#4a4045", S: "#736465",
    A: "#caac83", C: "#ebeefa", W: "#fffefa", J: "#a95c31",
    F: "#fff0ca", p: "#ffbfa5"
  };

  const eel = { x: -2, y: -1, rows: [
    ".....................................KKKKKKK.............",
    ".................................KKKKKKKKKKKKKKKK........",
    "...............................KKKKKKKDDDDDKKKKKKK.......",
    "..............................KKKKDDDDDBBBBBDDDDKKKK.....",
    ".............................KKKDDDBBSSSSSSSBBDDDKKKK....",
    "............................KKKDDDSSSCCSSSSBBBBBDDDKKK...",
    "...........................KKKDDSSSCCSSSSBBBBBBBBBDDKKK..",
    "..........................KKKDDSSCCSSSSBBDDKKKKBBBBDDKK..",
    ".......KKKKK.............KKKDDSSCCCSSDDDDDKKKWWKBBBBDKKK.",
    "....KKKKKKKKKKK..........KKDDSSSCCSDDDDDDDKKKWWKDDKKDDKK.",
    "...KKKKKDDDKKKKK........KKKDSSSCCCDDDDDDDDKKKKKKDDDDBDKKK",
    "..KKKDDBBSSDDDKKK.......KKDDSSCCCDDDDDDDDDKKKKKKDDDAADDKK",
    "..KKDDSSSSSSBDDKKK.....KKKDSSSCCDDKKDDDDDDKJJJJKAAAAAKKKK",
    ".KKKBBBBSSSSSSDDKKK....KKDDSSSSDDKBBKKDDAAAKKKKKKAAKKKKKK",
    "KKKBBBDDBBSSSSSDDKK...KKKDDSSSSDKBBSBBKKpppAAAAKKKKKKKKKK",
    "KKBBDKKDDBBBSSSSDKKKKKKKDDSSSSDKKBSBBBKFFFFFFFFFKKKKADKK.",
    "KKKKKKKKKDBBDSSSDDKKKKKKDDSSSSKKBSBBBKKFFFFFFFFFFFFFDKKK.",
    ".KKKKKKKKKDBDDSSSDDDKKDDDDSSSSKKSBBBBKAAAFFFFFFFFAADKKK..",
    "........KKDBBDBSSDDDDDDDDSSSSDKBBBBBKKDDDAAAAAAADDKKKK...",
    "........KKKDBDDBSSDDDDDDDSSSSDKBBBKKKKKKKKDDDDDDKKKKK....",
    ".........KKDBBDDBSDDDDDDDDBBDDKKKKADDKKKKKKKKKKKKKK......",
    ".........KKKDBDDBBSDDDDDDDBBDDAFFFDDKKK..KKKKKKKK........",
    "..........KKDBBDDBBDDDDDDBBDDDAFFDDKKK...................",
    "..........KKKABDDBBBDDDDDBBDDAFFFDKKK....................",
    "...........KKAADDDBBBBBBBDDDDAFFDDKK.....................",
    "...........KKKAAADDDBBBDDDDDAFFFDKKK.....................",
    "............KKAAAADDDDDDDDDDAFFDKKK......................",
    "............KKKAAFFADDDDDDDFFFADKK.......................",
    ".............KKAAAFFFFADDFFFFADKKK.......................",
    ".............KKKAAAFFFFFFFFAADKKK........................",
    "..............KKKAAAFFFFFFAADKKK.........................",
    "...............KKKKAAAAAAAAKKKK..........................",
    "................KKKKKKKKKKKKKK...........................",
    "..................KKKKKKKKKK............................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 19, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    eel.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = eel.x + i;
        const wave = Math.max(0, 36 - x);
        const dy = Math.round(Math.sin(phase - wave * .138) * (.8 + wave * .119));
        dot(x, eel.y + j + dy, row[i]);
      }
    });
    return canvas;
  };
})();
return eel_16bit;
}
]);
