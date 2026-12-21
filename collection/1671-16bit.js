window.pixelBatch("1671-16bit",[
function(){
const moose_16bit = (() => {
  // ヘラジカ　12fps・76コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#443047", W: "#fffef6", j: "#422031",
    H: "#692e25", J: "#98462b", O: "#c86e37", T: "#e5964e",
    I: "#ffda94", F: "#fff2cf", y: "#9c6143", w: "#db945f"
  };

  const body = { x: -27, y: -13, rows: [
    "........................KKKKKKK...........",
    "......................KKKKKKKKKKKKKK......",
    "....................KKKKKjjjjjKKKKKKK.....",
    "..................KKKKKjjjjjjjjjjjjKKK....",
    "................KKKKKjjHHHHHHHHjjjjjKK....",
    "............KKKKKKKjjHHJJJJJJHHHjjjjKKK...",
    "........KKKKKKKKKjjjHJJOJJJJHHHHHjjjjKKK..",
    ".......KKKKKKjjjjjHJJOOOJJJHHHHHHjjjjjKK..",
    ".KKK..KKKjjjjjHHHJJOOOOJJJJHHHHHHHjjjjKKK.",
    "KKKKKKKKjHHHHJJOOOOOOOOJJJJJJJHHHHHjjjjKK.",
    "KKHKKKKjJJOOTTOOOOOOOOJJJJJJJHHHHHHjjjjKK.",
    "KKTTHKjJJTTTOOOOOOOOJJJJJJJJJHHHHHHjjjjKK.",
    "KKTTHHjJOOOOOOOOOOJJJJJJJJJJHHHHHHHjjjjKKK",
    "KKHHHHJOOOOOOOOOJJJJJJJJJJJJHHHHHHHjjjjjKK",
    "KKKHHHHJJJJJJJJJJJJJJJJJJJJHHHHHHHHHjjjjKK",
    ".KKHHHHJJJJJJJJJJJJJJJJJJJJHHHHHHHHHjjjjKK",
    ".KKjHHJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHjjjjKK",
    ".KKjjHJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHjjjjKK",
    ".KKjjHJJJJJJJJHHJJJJJJJJJJJHHHHHHHHHjjjKKK",
    ".KKjjHJJJJHHHJHHHHJJJJJJJJJHHHHHHHHHjjKKK.",
    ".KKKjHJJJJHHHHHHHHHHJJJJJJJHHHHHHHjjjjKK..",
    "..KKjHHJJJHHHHHHHHHHHHJJJJjjHHHHjjjjjKKK..",
    "..KKjjHHJJHHHHHjHHHHHHHHJJjjjjjjjjjjDKK...",
    "..KKKjHHJJJHHjjjjjHHHHHHJjjjjjjjDDDDDKK...",
    "...KKjjHHJJHHjjjjjjjjjjjjjjjKKDDDyyyDKK...",
    "...KKKjHHJJHjjjjjjjjjwwwwwjjKKDDDyyyKKK...",
    "....KKKjHJJJjjjjjjjjjwwwwwjKKKKDDyyyKK....",
    ".....KKjjwwwjjjyyyjjjwIIwwjKKKKKKyyyKK....",
    ".....KKKjIwwjjjyyyK.KwIIwwKKK..KKyyyKK....",
    "......KKjIwwj.KyyyK.KjIIwwKKK..KKyyyKK....",
    ".....KKKjIwwj.KyyyK.KjIIwwKKK..KKyyyKKK...",
    ".....KKjwIwwK.KyyyK.KjIIwwjKK..KKywyDKKK..",
    ".....KKjwIwwK.KyyyK.KjwwwwjKK..KKDDDDDKKK.",
    ".....KKjwwwwK.KKjjK.KjwwwwjKK..KKDDDDDDKK.",
    ".....KKjwwjjK.KKjjK.KjjjjjjKK..KKDDDDDDKK.",
    ".....KKjjHjjK..KKKK.jjjHjjjjK..KKDDDDDDKK.",
    ".....KKjjjHjK.......KKjjHHjjj..KKKKKKKKKK.",
    ".....KKjjjjjK.......KKjjjjjjj...KKKKKKKK..",
    ".....KKjjjjKK.......KKjjjjjjK.............",
    ".....KKKKKKKK.......KKKKKKKKKK............",
    "......KKKKKKKK.......KKKKKKKK............."
  ] };

  const farHorn = { x: 8, y: -25, rows: [
    ".........K.......",
    "...K....KHK......",
    "..KHKK..KHHK.....",
    "..KHHHKKHTHHK..K.",
    "...KHHHKHIHHK.KHK",
    "...KHHHHTIHHKKHHK",
    "...KHHHHTITHHHTHK",
    "...KHTHTTITHHITHK",
    "..KHTTTTTTTTITHHK",
    "..KHTTTTTTTITTHK.",
    ".KHTTTTTTTTTTHK..",
    ".KHTTTTTTTTHHK...",
    "KHTTTTTTTHHHK....",
    "KHHHHHHHHHHK.....",
    ".KHHHHHHHKK......",
    "..KKHHHKK........",
    "....KKK.........."
  ] };

  const face = { x: -6, y: -17, rows: [
    "............KKKKK.................",
    "........KKKKKKKKKKKK..............",
    "......KKKKKKKjjjKKKKKK............",
    ".....KKKKjjjjjjjjjjKKKK...........",
    "....KKKjjjHHJJJJHHHjjKKK..........",
    "...KKKjjHHHJOOOOOOJJjjKK..........",
    "...KKjjHHHJJOOOOOOOJJjKKK.........",
    "..KKKHHHJJJOOOOOTTOOJHjKKK........",
    ".KKKHHHJJJJOOTTTJJOOOOHjKK........",
    ".KKjHHJJJJOOOJJJJJJJJOOHKKKK......",
    ".KKjHHHJJJOJJJJJJJJJOOOOjKKKKK....",
    ".KKjHHHHHJJJJJJJJJJJOOOOOjjKKKK...",
    ".KKjHHHHHHHJJJJJJJJJOOHHHOjjjKKK..",
    ".KKjHHHHHHHJJJJJJJJOHHywwwyHjjKKK.",
    "KKKjHHHHHHJJJJJHHJHHwwwwIIwwwjjKK.",
    "KKjjHjHHHHJJJJJHHHHwwIIIwwwwwwjKKK",
    "KKjjjjHHHJJJJJHHHHwwwwwwwDDDwwwjKK",
    "KKjjjHHHHJJJJHHHHywwwwwwDDDDDKwyKK",
    "KKjjjHHHHHHHTTTHHywwwwwwwDDDwKwyKK",
    "KKjjjjHHHHHHHHHHHyywwwwwwwwwwwyyKK",
    "KKKKKjjjHHHHHHHHHHyjwwwwwwwwwyyKKK",
    ".KKKjjjjHHHHHHjjjHHyjjywwwyyyyHKK.",
    "..KKKjjjHHHHHHjjjjjHyyjjjjjjyjjKK.",
    "...KKKjjjHJJHHjjjjjjjjyyyyyjjjKKK.",
    "....KKKKjHJJHHjjKKjjjjjjjjjjKKKK..",
    ".....KKKjHJJJHjjKKKKKKKKKKKKKKK...",
    "......KKjjjJJHjKKKKKKKKKKKKKK.....",
    "......KKjjjJJjjKK.................",
    "......KKjjjjjjjKK.................",
    "......KKjKKjjjKKK.................",
    "......KKKKKjjKKK..................",
    ".......KKKKjKKK...................",
    ".........KKKKK....................",
    "..........KKK....................."
  ] };

  const ear = { x: -11, y: -13, rows: [
    ".KKKKKKK.........",
    "KHHHHHHHKKK......",
    ".KHTTTTHHHHKK....",
    ".KHJJJJJJJHHHK...",
    "..KHJjjJJJJJHHK..",
    "..KHHjjjjJJJJHHK.",
    "...KKHjjjjjJJHHK.",
    ".....KKHjjjJJJHHK",
    ".......KKHHHHKKK.",
    ".........KKKK...."
  ] };

  const palm = { x: -18, y: -26, rows: [
    "...............K...........",
    ".......KKK....KHKK.........",
    "......KHHHK...KHFHK...K....",
    ".KK...KHTHHK.KHHFHK..KHK...",
    "KHHKK.KHITHHKKHHFTHKKHHK...",
    ".KTHHKKHIITHKKHTFTHKKHIK...",
    ".KHTIHKHIIIHHHHTITHHHITHK..",
    "..KTTITHTIITHHTIIIHHTITHK..",
    "..KHTTIITIIITTTIIITTITHHK..",
    "...KHTTTIIIIIIIIIIITTTHHK..",
    "...KHHHTTTTIIIIIIIITTHHK...",
    "....KHHHHTTTTTTTTTTTHHK....",
    ".....KKHHHHHHTTTTTTTTHHKK..",
    ".......KKHHHHHHHHHTTTTTHHK.",
    ".........KKKKKKKKKKHHHTTHHK",
    "...................KKKKHHK.",
    ".......................KK.."
  ] };

  const eyeOpen = { x: 7, y: -7, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KJJJJK",
    ".KKKK."
  ] };

  const eyeShut = { x: 7, y: -4, rows: [
    "KK..KK",
    "KKKK..",
    ".KKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 34, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 76;
    const nod = pulse(t, 6, 23, 29, 51);
    const twitch = pulse(t, 46, 52, 54, 61) - .45 * pulse(t, 59, 64, 66, 70);
    const lower = Math.round(3 * nod);
    paint(body);
    paint(farHorn, 0, lower);
    paint(face, 0, lower);
    tilt(ear, 2, -6, .46 * twitch, 0, lower);
    paint(palm, 0, lower);
    paint(t >= 22 && t < 25 ? eyeShut : eyeOpen, 0, lower);
    return canvas;
  };
})();
return moose_16bit;
},
function(){
const cockatoo_16bit = (() => {
  // オウム　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#7485b7",
    A: "#8cc1e9", C: "#daefff", W: "#fffefb", O: "#d97a12",
    G: "#ffc523", Y: "#ffed76", F: "#fffbd0", Q: "#104967"
  };

  const feet = { x: -11, y: 14, rows: [
    "...............KKKKK........",
    "....KKKKK.....KBBBBBK.......",
    "...KDDDDDK....KBBBBBK.......",
    "...KDDDDDK....KBBBBBKKKK....",
    "...KSSSDDKK...KBSSSSBBBBK...",
    ".KKDCCSDDDDKKKBCCCCSSAAABK..",
    "KDDBBBABBBDDKBBBBBBDSSSBBBK.",
    "KDDDKDDADDDDKBBBBBBBDBBBBBBK",
    "KDDDKDDDDDDBKBBBBBKKDBBBBBK.",
    ".KKKKKKKKKKKKKBBBK..KKKKKK..",
    "..............KKK..........."
  ] };

  const tail = { x: -26, y: -1, rows: [
    "..............K........",
    ".............KBK.......",
    "............KBBBK......",
    "............KBBBBKK....",
    "...........KBABBBBBK...",
    "..........KBAAAABBBBK..",
    "..........KBAAAAABBBBK.",
    ".........KBAAWWYAABBBBK",
    "........KBAAWWWYYAAABBK",
    "........KBAWWWYYYYAAAK.",
    ".......KBAAWWYYYYYAABK.",
    ".......KAAWWWYYYYYYBBK.",
    "......KBAWWWYYYYYYBBK..",
    ".....KBAWWWYYYYYABBBK..",
    ".....KAWWWYYYYYABBBBK..",
    "....KAAWWAYYYYABBBBK...",
    "...KBAWWWYYYAABBBBBK...",
    "...KAWWWYYYAABBBBBK....",
    "..KAAWWAYYAABBBBKK.....",
    ".KBAAAAYAABBBBKK.......",
    ".KAABAAABBBBKK.........",
    "KBBBAABBBBBK...........",
    ".KKKKBBBBKK............",
    "...KBBBKK..............",
    "...KBKK................",
    "....K.................."
  ] };

  const chest = { x: -18, y: -12, rows: [
    "..............KKKKKKKKKK...........",
    "..........KKKKKKKKKKKKKKKKK........",
    "........KKKKKKKCCCWWWWWKKKKKK......",
    ".......KKKKCCCCWWWWWWWWWWWKKKK.....",
    ".....KKKKCCCCWWWWWWWWWWWWWWWKKK....",
    "....KKKKCCCCWWWWWWWWWWWWWWWWWKKK...",
    "...KKKCCCCCWWWWWWWWWWWWWWWWWWWKKK..",
    "...KKCCCCCWWWWWWWWWWWWWWWWWWWWWKK..",
    "..KKKCCCCCWWWWWWWWWWWWWWWWWWWWWKKK.",
    ".KKKCCCCCWWWWWWWWWWWWWWWWWWWWWWWKK.",
    ".KKCCCCCCWWWWWWWWWWWWWWWWWWWWWWWKK.",
    ".KKCCCCCCWWWWWWWWWWWWWWWWWWWWWWWKKK",
    "KKKCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWKK",
    "KKCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWKK",
    "KKCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWKK",
    "KKCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWKK",
    "KKCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWKK",
    "KKCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWCKK",
    "KKSCCCCCCWWWWCWWWWWWWWWWWWWWWWWWSKK",
    "KKKCCCCCCWWCWWWWWWWWWWWWWWWWWWWWKKK",
    ".KKCCCCCCCCWWWWWWWWWWWWWWWWWWWWCKK.",
    ".KKSCCCCCCCWWWWWWWWWWWWWWWWWWWWSKK.",
    ".KKKSCCCCCWWWWWWWWWWWWWWWWWWWASKKK.",
    "..KKSCCCCCWWWWWWWWWWWWWWWWWWACSKK..",
    "..KKKSCCCCWWWWWWWWWWWWWWWWWACSKKK..",
    "...KKKSSCCCWWWWWWWWWCWWWWWASSKKK...",
    "....KKKSSCCWWWWWWWWWWWWCCASSKKK....",
    ".....KKKSCCCWWWWWWWCCCCCSSSKKK.....",
    "......KKKSCCCCWWWCCCSSSSSSKKK......",
    ".......KKKKCCCCCCCSSSSSSKKKK.......",
    "........KKKKKCCCSSSSKKKKKKK........",
    "..........KKKKKKKKKKKKKKK..........",
    "............KKKKKKKKK.............."
  ] };

  const wing = { x: -22, y: -7, rows: [
    "...............KKKK......",
    "...........KKKKSSSSK.....",
    "..........KSSSSCCSSSKK...",
    ".........KSSSCWWWCCCSSK..",
    "........KSSSCWWWWWWWCCSK.",
    ".......KSSCWWWWWWWWWWCSSK",
    "......KSSCWWWWWWWWWWWCSSK",
    "......KSCWWWWWWWWWWWWWSSK",
    "......KSCWWWWWWWWWWWWWSSK",
    "......KCCWWWWWWWWWWWWWSK.",
    ".....KSCWWWWWWWWWWWWWCSK.",
    ".....KCCWWWWWWWWWWWWWSSK.",
    ".....KCCWWWWWWAWWWWWCSSK.",
    "....KCCCWWWCWAWWCWWCSSK..",
    "...KSCCWWWCAAWWCCWCSSK...",
    "...KCCCWCCAWWWCCACCSSK...",
    "..KSCCSSCAYWCCAACCSSK....",
    ".KSCSSSCCYSCCACCCSSK.....",
    "KSSSSSSYYSCCCCCSSSK......",
    ".KKKKSYSSSCCCSSSSK.......",
    "....KSSSSCCSSSSKK........",
    "...KSSSSSKSSSKK..........",
    "...KSSKKKKSKK............",
    "....KK....K.............."
  ] };

  const crest = { x: -23, y: -25, rows: [
    ".........KKKK...................",
    "........KOOOOKKKKKK.............",
    "...KKKKK.KOGGGOOOOOKK...........",
    "..KOOOOOKKKOGGGFFGOOOKKK........",
    "...KOGGGGGOOOGGGGFFGGOOOKK......",
    "....KOGGGGYYYYGGGGGGGGGOOOK.....",
    ".KKKKKOOGGYYYYYYYGGGGGGGOOOK....",
    "KOOOOKKKOOGGGYYYYGGGGGGGGOOOK...",
    ".KOOGGGGGGGGGGGGGGGGGGGGGGGOOK..",
    "..KKOOGGYYYGGGGGGGGGGGGGGGGGOK..",
    "....KKOOOOGYYYYGGGGGGGGGGOOOOOK.",
    "......KKOOOOOOGGGGGOOOOOOOOOOOOK",
    "........KKKKKOOOOOOOOOOOKKKKKKK.",
    ".............KKKKKKKKKKK........"
  ] };

  const head = { x: -14, y: -21, rows: [
    ".............KKKKKKKK...............",
    "...........KKKKKKKKKKKKKKK..........",
    "........KKKKKKSSSSSSKKKKKKK.........",
    "......KKKKKKSSSCWWWWWSSSSKKK........",
    ".....KKKKSSCWWWWWWWWWWWWWSKKKK......",
    "....KKKSSCWWWWWWWWWWWWWWWWWKKKK.....",
    "....KKSSCWWWWWWWWWWWWWWBBWWWSKKK....",
    "...KKKCCWWWWWWWWWWWWBBBAAWWWWSKKK...",
    "...KKCCWWWWWWWWWWWWWAACCCAAWWWSKK...",
    "..KKKCWWWWWWWWWWWWWACCCCCCCAWWWKKK..",
    "..KKCCWWWWWWWWWWWWACCCCCCCCCAWWSKK..",
    ".KKKCWWWWWWWWWWWWWACCCCCCCCCAWWSKKK.",
    ".KKCCWWWWWWWWWWWWACCCCCCCCCCCAWWSKK.",
    ".KKCCWWWWWWWWWWWWACCCCCCCCCCCAWWSKKK",
    ".KKCCWWWWWWWWWWWWACCCCCCCCCCCAWWSSKK",
    "KKKCCCWWWWWWWWWWWWACCCCCCCCCAWWCSSKK",
    "KKSCCCWWWWWWWWWWWWACCCCCCCCCAWWCSSKK",
    "KKSSCCWWWWWWWWWWWWWACCCCCCCAWWWSSKKK",
    "KKSSCWWWWWWWWWWWWWWWAACCCAAWWWCSSKK.",
    "KKKKKCCCWWWWWWWWYYYWWWAAAWWWWCSSSKK.",
    ".KKKKCCCCWWWWWFFFFFYYWWWWWWWCCSSKKK.",
    "...KKKCCCCWWWYYYYYYYYYWWWWWCCSSSKK..",
    "....KKKKCCCCWWYYYYYYYWWWWCCSSSSKKK..",
    ".....KKKKCCCCCCCYYYWWCCCCCSSSKKKK...",
    ".......KKKKCCCCCCCCCCCCCSSSSKKKK....",
    "........KKKKKKKCCCCCSSSSSSKKKK......",
    "..........KKKKKKKSSSSSKKKKKKK.......",
    "..............KKKKKKKKKKKKK.........",
    "................KKKKKKK............."
  ] };

  const beak = { x: 12, y: -10, rows: [
    "...KKKKKK.....",
    "..KKKKKKKK....",
    "..KDDDBBKKK...",
    ".KKBAAAABKKK..",
    ".KKBBBBBBBDKK.",
    ".KKBBBBBBBBDKK",
    "KKDBBBDDBBBDKK",
    "KKDDDDDDDDBDKK",
    "KKDDDDDDDDDDKK",
    ".KKKKDDDDDDDKK",
    ".KKDDDDKDDDKKK",
    ".KKDDDDKDDDKK.",
    "..KKKKKKDDKK..",
    ".......KDKKK..",
    ".......KKKK...",
    ".......KKK....",
    "........K....."
  ] };

  const watch = { x: 6, y: -12, rows: [
    ".KKKKK.",
    "KKKKWWK",
    "KKKKWWK",
    "KKKKKKK",
    "KKKKKKK",
    "KKKKKKK",
    "KQQQQQK",
    ".KKKKK."
  ] };

  const wink = { x: 6, y: -8, rows: [
    "KKK...KK",
    "KKKKKKKK",
    "..KKKKK."
  ] };

  const fan = { x: -21, y: -28, rows: [
    ".....................KKKK......",
    "....................KOOOOK.....",
    "...............KKKK.KOYYOOKK...",
    "..............KOOOOKKOGGYYOOK..",
    "...............KYYOOKOGGOOOOOK.",
    ".........KKKK..KGGYYOOGGGOOOOOK",
    "........KOOOOK..KGGGOOOGGOOOOOK",
    ".........KYYOOKK.KGGOOOGGOOOOOK",
    ".........KGGYYOOKKGGGOOGGOOOOK.",
    ".....KKKK.KGGGGGOKKGGGOGGOOOOK.",
    "....KOOOOKKKKGGGGGOOGGOGGOOOOK.",
    ".....KYYGGOOKKKGGGGGOGOGGGOOOK.",
    ".....KGGYYGGGGGGKGGGGOOOGGOOK..",
    ".KKKKKKKKGGGGGGGGGGGGOOOGGOOK..",
    "KOOOOOOOOOOOOOOGGGGGGGOOGGOOK..",
    ".KYYGGGGGGGGGGGGGGGGGGGGGGKK...",
    ".KGGYYGGGGGGGGGOOOOOOKKKKK.....",
    "..KKKKKKOOOOOOOOKKKKK..........",
    "........KOOOKKKK...............",
    ".........KKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 35, 1, 1);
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
    const t = frame % 68;
    const alert = pulse(t, 6, 17, 26, 40);
    paint(tail);
    paint(chest);
    paint(wing);
    paint(feet, 0, 1);
    if (alert > .42) stretch(fan, 3, -14, 1, .56 + alert * .55);
    else tilt(crest, 3, -14, .25 * alert);
    paint(head);
    paint(beak);
    paint(t >= 23 && t < 26 ? wink : watch);
    return canvas;
  };
})();
return cockatoo_16bit;
},
function(){
const ricefish_16bit = (() => {
  // メダカ　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", P: "#ff7f7d", H: "#8e3920",
    J: "#b2501e", O: "#ef8129", T: "#ffa541", G: "#ffbb37",
    Y: "#ffe579", I: "#ffd77a", F: "#fff2c8"
  };

  const tail = { x: -26, y: -9, rows: [
    ".KK.............",
    "KHHKK...........",
    "KHTHHKK.........",
    ".KTYTHHKK.......",
    ".KTTYYTHHKK.....",
    ".KTIIYYYTHHKK...",
    ".KHTTIIYYYTTTKK.",
    ".KHFFTYIIIYTTTTK",
    "KHYYYFFYYYIIYTTK",
    "KHHYYYYYYYYYYYTK",
    "KHHTYYYYYYYYTTTK",
    ".KHTTYYYFFTTTTTK",
    ".KHTYFFFTTTTTTHK",
    ".KHFFYTTTTTTHKK.",
    ".KTYTTTTTTHKK...",
    "KHTTTTTHHKK.....",
    "KHTTHHKKK.......",
    "KHHKKK..........",
    ".KK............."
  ] };

  const dorsal = { x: -15, y: -11, rows: [
    "...KK...KK........",
    "..KJJKKKJJK.......",
    "..KJGGGJJJJK......",
    "..KJGYGGIGJJKK....",
    "..KJGGYGGIGJJJK...",
    "..KGGGYGGGIGGJJK..",
    ".KJGGGGGGGGIGGJJK.",
    ".KGGGGGGGGGGGGGJJK",
    "KJJJJJJJJKKKKKKKK.",
    ".KKKKKKKK........."
  ] };

  const fin = { x: -13, y: 1, rows: [
    ".KKKKKKKKK..........",
    "KOOOOOOOOOKKKKKKKKK.",
    "KOIIIIIIIOOOOOOOOOOK",
    ".KIIIIIIIIIIIIIIIOOK",
    ".KOIIFIITIIIGIIIIOOK",
    ".KOIIFIITIIIIGIIIIOK",
    ".KOOIFIIITIIIGIIIIOK",
    "..KOIFIIITIIIIGIIOK.",
    "..KOOOOIITIIIIIOKK..",
    "...KKKKKKKOOOOKK....",
    "..........KOKK......",
    "...........K........"
  ] };

  const body = { x: -17, y: -10, rows: [
    "...........................KKKKKKKK.........",
    "....................KKKKKKKKKKKKKKKKKKK.KKK.",
    "................KKKKKKKKKKKKJJJJJJKKKKKKKKKK",
    "............KKKKKKKKKJJJJJJOOOOFFFJJJJKKKJKK",
    "........KKKKKKKKKJJOOOOOTFFFFFKKKKKFFJJJOJKK",
    "....KKKKKKKKKJOOOOOYYFFFFTTFFKKKKWWKFFTTHJKK",
    ".KKKKKKKKJOOOOOYYYYTTTTTTTTFGKKKKWWKGFTHJKKK",
    "KKKKKJOOOOOTYYYTTTTTTFFFTOFGGKKKKKKKGGFJJKK.",
    "KKJOOOTTTTTTTTTTTTTTTIIIIOFGGKKKKKKKGGFJJKKK",
    "KKJTTTTTTTIIIIIIIIIIIIIIIOFGGKKKKKKKGGFOJJKK",
    "KKJIIIIIIIIIIIWWWWWIIIIIFOFFGKJJJJJKGFIOJKKK",
    "KKJJJIIIIFFFFFFFFFFFFFFFFFOFFGKKKKKGFFTTJKK.",
    "KKJJJJJOIIIFFFFFFFFFFFFFFFFOPPPPGGFFFTJJKKK.",
    "KKKKKJJJJOOIIIFFFFFFFFFFFFFFFFFFFFIIJJJKKK..",
    ".KKKKKKKKJJOOOIIIFFFFFFFFFFFFFFIIIJJJKKKK...",
    "....KKKKKKKJJJJOOOIIFFFFFFIIIIOJJJJKKKKK....",
    "........KKKKKJJJJJJOOOOOOJJJJJJKKKKKKK......",
    "..........KKKKKKKKKJJJJJJJJKKKKKKKKK........",
    "............KKKKKKKKKKKKKKKKKKKK............",
    "..................KKKKKKKKKK................"
  ] };

  const pectoral = { x: -1, y: -2, rows: [
    "......HH...",
    "....HHOOHH.",
    "..HHOOFFGOH",
    ".HOGFFGGOH.",
    "HOGGGGGOOH.",
    "HOGGGGOOH..",
    "HGGGOOOH...",
    "HOOOHHH....",
    ".HHH......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 35, 1, 1);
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
    const t = frame % 42;
    const phase = t * Math.PI / 21;
    const dx = Math.round(1.5 * Math.sin(phase));
    const y = Math.round(Math.sin(phase + .65));
    tilt(tail, -13, 0, .25 * Math.sin(phase * 2), dx, y);
    tilt(dorsal, -5, -4, .18 * Math.sin(phase * 2 - 1), dx, y);
    tilt(fin, 0, 3, -.16 * Math.sin(phase * 2 - 1), dx, y);
    paint(body, dx, y);
    tilt(pectoral, 7, 0, -.35 * Math.sin(phase * 2 - .32), dx, y);
    return canvas;
  };
})();
return ricefish_16bit;
},
function(){
const loach_16bit = (() => {
  // ドジョウ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#443047", W: "#fffef6", j: "#512535",
    H: "#502536", J: "#a64e29", O: "#cb7130", T: "#bc8a4a",
    I: "#ffe29f", F: "#fff2cf", y: "#a16238"
  };

  const fish = { x: -27, y: -12, rows: [
    "..................................KKKKKK..............",
    "...............................KKKKKKKKKKKKK..........",
    "...........................KKKKKKKKDDDDKKKKKKKK.......",
    "................KKKKKKK..KKKKKKKDDDDHHHDDDDKKKKK......",
    "...KKKKKK......KKKKKKKKKKKKKDDDDyyyyHyyyyIIIDDKKKK....",
    "..KKKKKKKKK....KKTTITHKKKKDDHyIITTTHHHTIKKKKIIDKKKK...",
    "..KKDDDDKKKK...KKTTTITTHHHIIIITHHHTTHTIKKKWWKIIDDKKK..",
    ".KKKDHHDDDKKKKKKKTTTTITTIIyHTTHHHHHTTIIKKKWWKIIIDDKKK.",
    ".KKHyyyHHDDKKKKKHTTTTHHHHHHHHTTHHHTTTIIKKKKKKIIIyDDKK.",
    "KKKHyyyyyHDDDKKKHHHHIIIITHHHHHTTTTTTTIIKJJJJKIIITHDKKK",
    "KKDHHHyyHyHHDDDDDHTTjjjTTTHHHTTHHTIIIIIIKKKKIIIHHyDDKK",
    "KKDHyyHHyHHyTTTHHHTjjjjjTTTHTTIIIIIIIIIIIIIIIITTTTHDKK",
    "KKDHyyTTHyyyyyHHHHHTjjjTTTIIIIIIIIIIIIIOOOOIIIIHHTHDKK",
    "KKKHTTyyyyHHHyIHHHIIIIIIHHIIIIIIIFFFFFFFFFFFIHHIIDDKKK",
    ".KKDHyyHHHHHDDDHIIIIIIIIIIIFFFFFFFFFFFFFFFIIIIIDDDKKK.",
    ".KKDDHHHDDDDKKKDDHHIIIIIFFFFFFFFFFFFFFFFIIIDDKKKKKKK..",
    ".KKKKDDDDKKKKKKKKDDHHyIIIIIIFFFFFFFFIIIHHDDKKKKKKKK...",
    "..KKKKKKKKKKK.KKKKKDDDDyyyyyIIIIIIIDDDDDKKKKKK........",
    "....KKKKKK......KKKKKKKKDDDDDDDDDDDDDKKKKKKK..........",
    "..................KKKKKKKKKKKKKKKKKKKKKKK.............",
    ".......................KKKKKKKKKKKKKKK................"
  ] };

  const paddle = { x: 0, y: 0, rows: [
    ".......KKKK.",
    "...KKKKHOOHK",
    "..KHHOOOIOHK",
    "..KHOOIIOOHK",
    ".KHOIIOOOHK.",
    ".KOOOOOOOHK.",
    "KHHOOOOOHK..",
    ".KHHOOHKK...",
    "..KKHKK.....",
    "....K......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 35, 1, 1);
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
    const t = frame % 44;
    const wave = t * Math.PI / 22;
    fish.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = fish.x + i;
        const amount = Math.max(0, 16 - x) / 41;
        const y = Math.round(4.5 * amount * Math.sin(x * .14 + 2.6 + wave));
        dot(x, fish.y + j + y, row[i]);
      }
    });
    tilt(paddle, 8, 1, Math.sin(wave + 2.2) * .33, 0, Math.round(Math.sin(wave + 3.7)));
    const twitch = Math.round(Math.sin(wave));
    stroke(18, 2, 16 + twitch, 6, 1, "K");
    stroke(16 + twitch, 6, 13 + twitch, 8, 1, "K");
    stroke(20, 1, 21, 7, 1, "K");
    stroke(21, 7, 18 - twitch, 10, 1, "K");
    stroke(22, 1, 25, 4, 1, "K");
    stroke(25, 4, 25 + twitch, 8, 1, "K");
    stroke(23, 1, 26, 2 + twitch, 1, "K");
    return canvas;
  };
})();
return loach_16bit;
},
function(){
const cricket_16bit = (() => {
  // コオロギ　12fps・62コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#372536", B: "#634451", S: "#9f7871",
    A: "#b7c7e0", W: "#fffef6", H: "#663335", J: "#a64e29",
    T: "#ba7f55", I: "#ffdf95", k: "#875345"
  };

  const farLegs = { x: -13, y: -7, rows: [
    ".........KKK.........................",
    "........KDDDK........................",
    "........KDDDK........................",
    ".......KDDDDDK.......................",
    ".......KDDDDDK.......................",
    ".......KDDDDDDK......................",
    "......KDDDDDDDK......................",
    "......KDDKKDDDDK.....................",
    ".....KDDDKKDDDDK.....................",
    ".....KDDK..KDDDK.....................",
    ".....KDDK..KDDDDK....................",
    "....KDDDK..KDDDDK....................",
    "....KDDK....KDDDDKKK......KK.........",
    "....KDDK....KDDDDKDDK....KDDK........",
    "...KDDDK.....KDDDDDDK....KDDDK.......",
    "...KDDK......KDDDDDDDK....KDDDK......",
    "..KDDDK.......KDDDKDDK.....KDDDK.....",
    "..KDDK........KDDDKDDK......KDDDK....",
    "..KDDK.........KKKKDDK.......KDDDKKK.",
    ".KDDDK............KDDDKK......KDDDDDK",
    ".KDDKKK...........KDDDDDK.....KDDDDDK",
    "KDDDDDDK..........KDDDDDK......KKKKK.",
    "KDDDDDDK...........KKKKK.............",
    ".KKKKKK.............................."
  ] };

  const abdomen = { x: -26, y: -9, rows: [
    "...............................KKKKK.......",
    "...........................KKKKKKKKKKKK....",
    ".................KKKKKKKKKKKKKKKKKKKKKKK...",
    "...........KKKKKKKKKKKKKKKKKKKKKDDDKKKKKK..",
    ".........KKKKKKKKKKKKKKKKKDDKDDBBBBDDDKKKK.",
    ".......KKKKKKKKKKKKDDDDDDDDKDDDBBBBBBBDKKK.",
    ".KKKKKKKKKKKKDDDDDDDDDDDDDDKDDDDDDBBBBDKKK.",
    "KKKKKKKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKKKKKKKKKDDDDDDDDDDDDDDDDKDDDDDDDDDDDDDKKK",
    "KKKKKKKKDDDDDDDDDDDDDDDDDDKDDDDDDDDDDDDDKKK",
    ".KKKKKKDKKDDDDDDHHHHHHHDDDKKDDDDDDDDDDDKKKK",
    "...KKKKKDDHHHHHHHHHHHHHHHHHKDDDDDDDDDDDKKKK",
    ".KKKKKKKKDDHHHHDHHHHHHHHHHHKKDDDDDDDDDKKKK.",
    "KKKKKKKKKKDDDHHDHHHDHHHHDHHKKKKKDDDKKKKKKK.",
    "KKKKKKKKKKKDDDDHHHHDHHHHDHHHKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKDDDHHDHHHHDHHHHHKKKKKKKKKKKK..",
    ".KKKK.KKKKKKKKKKDDDHHHHDHHHHHHDDKKKKKKKK...",
    ".......KKKKKKKKKKKKDDDDDDHHHKKKKKKKKKKKK...",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "...............KKKKKKKKKKKKKKKKKKKKK.......",
    "......................KKKKKKKKKK..........."
  ] };

  const backWing = { x: -22, y: -11, rows: [
    "................KKKK...........",
    "..............KKDDDDKKKK.......",
    "............KKDDDDBBBDDDKKK....",
    ".........KKKDDDBBBBBBBBBBDDK...",
    ".......KKDDDBBBBBBBBBBBBBBBDK..",
    ".....KKDDDBBBBBBBBBBBBDDDDDDDK.",
    "...KKDDDBBBBBBBDDDDDDDDDDDDDDK.",
    "..KDDDBBBBBDDDDDDDDDDDDDDDDDDDK",
    "..KDBBBDDDDDDDDDDDDDDDDDDDDDDK.",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDKK..",
    ".KDDDDDDDDDDDDDDDDDDDDDDDKK....",
    "KDDDDDDDDDDDDDDDDDDDDDDKK......",
    ".KKKKKKKKKKDDDDDDDDDDKK........",
    "...........KKKKKKKKKK.........."
  ] };

  const wing = { x: -22, y: -8, rows: [
    "................KKKKKKKKKK....",
    ".............KKKDDDDDDDDDDK...",
    ".........KKKKDDDDSSSSSDDDDDK..",
    "......KKKDDDDDTTTkkkkkkkkDDDK.",
    "....KKDDDkTTTTDDkkkkkkkDDDDDDK",
    "...KDDkTTDkkkkkkDDkkDDBBDDDDDK",
    "...KDkkkkkDDkkkkkDBBBBDDDDDDK.",
    "..KDDkkkkkkkDkBBBBDDDDHHHHDDK.",
    "..KDkkkkkkBBBBHHHHHHHHDDDDDK..",
    ".KDkkkBBBHHHHHDDDDDDDDDDDDDK..",
    ".KDDBBDDDDDDDDDDDDDDDDDDDKK...",
    "KDDDDDDDDDDDDDDDDDDDDDDKK.....",
    ".KKKKKKKKKDDDDDDDDDDKKK.......",
    "..........KKKKKKKKKK.........."
  ] };

  const legs = { x: -23, y: -15, rows: [
    ".............KK................................",
    "...........KKKKKK..............................",
    "..........KKKKKKKK.............................",
    ".........KKHHBBKKKK............................",
    ".........KKHHBSBKKKK...........................",
    ".........KKHHHBSBKKKK..........................",
    ".........KHHHHHSBDKKK..........................",
    "........KKHHHHHBSBDKKK.........................",
    "........KKHHHKHDBBBKKKK........................",
    "........KKHHHKKDDBBBKKKK.......................",
    "........KKTHHKKHDDBBKKKK.......................",
    "........KHTHHKKKDDBBBKKKK......................",
    "........KHTHKKKKKDDBBBKKK......................",
    ".......KKTHHK.KKKDDDBBKKK......................",
    ".......KKTHHK..KKKDDDDKKKK.....................",
    ".......KKTHHK..KKKKDDDDKKK.....................",
    ".......KHTHKK...KKKDDDDKKKK....................",
    ".......KHTHKK....KKKDDDDKKK....................",
    ".......KTHHKK.....KKDDDDKKK....................",
    ".....KKKTHKK......KKKDDDDKKKK..................",
    "....KDKKTHKK.......KKKKHHKKDDK......KK.........",
    ".....KDDHHKK........KKKKKKDDDK.....KHHK........",
    "......KHHHKK.........KKKKDDDK......KHHK........",
    "......KHHKKK.........KKDDDDK......KHHHK........",
    "....KKKHHKKK.........KDDDDK.......KHHK.........",
    "...KDDDHHKKK........KDDDKK.......KHHHK.........",
    "....KKHHHKKDK......KDDDK.........KDDK..........",
    ".....KHHKKKK.......KDDDK.........KDDDK.........",
    "....KKHHKKK.........KDDK..........KDBDK........",
    "...KKKKKKK..........KDDDK..........KDBDK.......",
    ".KKKKKKKKK...........KDDKKKK........KDBDK......",
    "KHHBBBBHHK...........KHHHHHHK........KDBDKKKKK.",
    "KHHHHHHHHK...........KHHHHHHK.........KHHHHHHHK",
    ".KKKKKKKK.............KDDKKK..........KHHHHHHHK",
    ".......................KK..............KKKKKKK."
  ] };

  const head = { x: 3, y: -12, rows: [
    "........KKKKKKK........",
    "......KKKKKKKKKKK......",
    "....KKKKKDDDDDKKKKK....",
    "...KKKKDDBBBBBDDKKKK...",
    "..KKKDDBBAABIIIBDDKKK..",
    "..KKDBBAAAAKKKKKIBDKK..",
    ".KKKBBAIIAKKKKWWKIBKKK.",
    ".KKDBBAABIKKKKWWKIDDKK.",
    "KKKBBBBBIIKKKKKKKIIDKKK",
    "KKDBBBBBIIKKKKKKKIIDDKK",
    "KKDBBBBBIIKKKKKKKIIDDKK",
    "KKDDBBBBDIKHHHHHKIDDDKK",
    "KKDDBBBBDIIKKKKKIIDDDKK",
    "KKDDDBBHkkIIIIIIIHDDDKK",
    "KKKDDDHkkkkkIIIkkkHDKKK",
    ".KKDDHkkkkkkkkkkkkkJKK.",
    ".KKKDHHkkkkkkkkkkJJHKK.",
    "..KKDHHHkkkkkkkKKHHHKK.",
    "..KKKDHHHHkkkkkHHKKKKK.",
    "...KKKKHHHHHHHHHHHKKK..",
    "....KKKKKDHHHHHKKKKK...",
    "......KKKKKKKKKKKKK....",
    "........KKKKKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 36, 1, 1);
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
    const t = frame % 62;
    const twinge = Math.sin(2 * Math.PI * t / 62);
    const sing = pulse(t, 4, 10, 28, 35);
    const brush = sing * Math.sin(t * Math.PI / 2);
    paint(farLegs);
    tilt(backWing, 4, -2, .34 * sing - brush * .06);
    paint(abdomen);
    tilt(wing, 4, -2, .22 * sing + .08 * brush);
    paint(legs);
    const twitch = Math.round(3 * twinge);
    stroke(15, -7, 11 + twitch, -15, 2, "K");
    stroke(11 + twitch, -15, 4 + twitch, -20 - twitch, 1, "K");
    stroke(4 + twitch, -20 - twitch, -5, -20 - twitch, 1, "K");
    stroke(-5, -20 - twitch, -9, -18 - twitch, 1, "K");
    stroke(18, -7, 20 - twitch, -15, 2, "K");
    stroke(20 - twitch, -15, 24 - twitch, -19, 1, "K");
    stroke(24 - twitch, -19, 26 - twitch, -19, 1, "K");
    paint(head);
    return canvas;
  };
})();
return cricket_16bit;
},
function(){
const slug_16bit = (() => {
  // ナメクジ　12fps・58コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#443047", W: "#fffef6", P: "#ff7f7d",
    H: "#783b28", J: "#9f492c", O: "#d57a31", T: "#ffa749",
    Y: "#ffe673", I: "#ffda94", F: "#fff2cf"
  };

  const slugBody = { x: -26, y: -6, rows: [
    "........................................KKKKKK.....",
    "....................................KKKKKKKKKKK....",
    "...................................KKKKKKHHHHKKK...",
    "..................................KKKHHHHHJJJHKKK..",
    ".....................KKKKKKKKKK..KKKHHHJJJTTTJHKKK.",
    "....................KKKKKKKKKKKKKKKHHHJTTTTTTTHHKK.",
    "..................KKKKHHHHHHHHKKKKKHHJTTTTITTTJHKK.",
    "................KKKKKHJJJJJJJJJHKKHHHTTTIITIITTHKK.",
    "..............KKKKKHJJTTIIIITJJJHHHHOTIITTTIITTJKKK",
    "............KKKKKHJJTITTTTTTTTTOOJHOTTTTTTTTTTTJHKK",
    "...........KKKKHHJJIITTTTTTTTTTTTHOTTTTTTTTTTTTHHKK",
    "..........KKKHHHJTITTTTTTHHHHOOOHDHOOTTTTTTTTHHJHKK",
    ".........KKKHHHJIITTTHHHHHHHHHHHDDDHOPPPPTTTTTOHHKK",
    ".........KKHHHTITTHHHHHHHHHHHHHHHDHHHPPPPTTTHHJHHKK",
    ".......KKKKHHTTTHHHHHHHOOOOOHHHHHHHHOOOOTTOHHOHHKKK",
    "...KKKKKKKHTTTHHHHOOOOOOOOOOOJHHHJJJJOOOOOOOOJJHKK.",
    ".KKKKKKKJOTTHHHHOOOOOJJIIIIIIJJJJJJJJJJOOOOJJJHKKK.",
    "KKKKHJJOOOHHHOOFFFFFIIIIIIIIFFFFIIJJJJJJJIIIIHHKKK.",
    "KKHJJOOOIIFFFFFIIIIIIIIIIIIIIIIIFFFFIIIIIIIIIIHHKK.",
    "KKHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIHKKK",
    "KKHHHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIHHHKK",
    "KKKKHHHHHIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIIHHHKKKK",
    ".KKKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKK.",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const leftEye = { x: -2, y: -18, rows: [
    ".....KKK.......",
    "...KKOOOKK.....",
    "..KOOKKKKKK....",
    ".KOOKKKKWWKK...",
    ".KOOKKKKWWKK...",
    "KOOIKKKKKKKIK..",
    "KOOIKKKKKKKIK..",
    "KOOIKKKKKKKIK..",
    ".KOOKJJJJJKK...",
    ".KOOOKKKKKOK...",
    "..KOOOIIIOK....",
    "...KKOOOTHK....",
    ".....KHTTHK....",
    "......KTTTHK...",
    "......KHTTHK...",
    ".......KTTTHK..",
    ".......KHTTHK..",
    "........KTTTHK.",
    "........KHTTHK.",
    ".........KTTTHK",
    ".........KHTTHK",
    "..........KTTHK",
    "..........KHHHK",
    "...........KKK."
  ] };

  const rightEye = { x: 16, y: -19, rows: [
    "....KKK....",
    "...KOOOK...",
    "..KOKKKKK..",
    ".KOKKKWWKK.",
    ".KYKKKWWKK.",
    "KYYKKKKKKYK",
    "KYYKKKKKKYK",
    "KYYKKKKKKYK",
    ".KYKJJJJKK.",
    ".KOYKKKKOK.",
    "..KOYYYOK..",
    "..KTOOOK...",
    "..KTTJK....",
    "..KTTJK....",
    ".KTTTJK....",
    ".KTTJJK....",
    ".KTTJK.....",
    "KTTTJK.....",
    "KTTJJK.....",
    "KTTJK......",
    "KJJJK......",
    ".KKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 35, 1, 1);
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
    const t = frame % 58;
    const reach = Math.sin(t * Math.PI / 29);
    const tuck = pulse(t, 9, 16, 18, 23);
    const x = Math.round(1.6 * reach);
    paint(rightEye, x, Math.round(5 * tuck));
    tilt(leftEye, 10, 1, .15 * reach, x, Math.round(6 * tuck));
    stretch(slugBody, -7, 13, 1 + .05 * reach, 1 - .055 * reach);
    const tip = Math.round(Math.sin(t * Math.PI / 14.5));
    stroke(20 + x, 4, 25 + x, 2 + tip, 1, "K");
    stroke(19 + x, 7, 24 + x, 8 - tip, 1, "K");
    for (let i = 0; i < 6; i++) {
      const j = -16 + 6 * i;
      span(j + Math.round(Math.sin(t * Math.PI / 14.5 - i)), 14, 3, "T");
    }
    return canvas;
  };
})();
return slug_16bit;
},
function(){
const stomach_16bit = (() => {
  // 胃　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", W: "#fffefa", M: "#8b1d47", r: "#dc415f",
    p: "#ff7b85", u: "#ffc3b0"
  };

  const organ = { x: -24, y: -26, rows: [
    "...............KKKKKKK...........................",
    ".............KKKKKKKKKKK.........................",
    "............KKKKprrrpKKKK........................",
    "............KKpprrrrrppKK........................",
    "............KKMMprrrpMMKK........................",
    "............KKrMMMMMMMMKK........................",
    "............KKrpuMMMrrMKK........................",
    "............KKrpuupprrMKK........................",
    "............KKrpuupprrMKK........................",
    "............KKrpuupprrMKK.........KKKKK..........",
    "............KKrpuupprrMKK.....KKKKKKKKKKK........",
    "............KKrpuupprrMKK...KKKKKKKMMMKKKKK......",
    "............KKrpuupprrMKKK.KKKKMMMMMMMMMKKKK.....",
    "............KKMpuupprrrMKKKKKMMMrrrppprrMMKKK....",
    "............KKMrppppprrMMKKKMMrppppppppprMMKKK...",
    "............KKKMppppprrrMKMMrrpppuuuuuupppMMKKK..",
    ".............KKMrppppprrMMrrpppuuuWWWWuupppMMKKK.",
    ".............KKKMpppppprrrrpruuuWWWWWWuuupprMMKK.",
    "..............KKMrppppprrppruuWWWWWuuuuuuuprrMKK.",
    "..............KKKMMrpppprpruuuWWWuupppppppprrMKK.",
    "...............KKKKMMppprrpuuuuuuupppppppppprMKKK",
    "................KKKKKMMprppuuuuuuppppppppppprMMKK",
    "..................KKKKKrppppuuuuuppppppppppprrMKK",
    "....................KKKKrrppuuuupppppppppppprrMKK",
    "......................KKKrrruuuupppppppppppprrMKK",
    ".......................KKMrrruuuppppppppppprrrMKK",
    ".......................KKKrrruuupppppppppuurrrMKK",
    "........................KKMrrruppppppppppuurrrMKK",
    "........................KKMrrrupppppppppuuurrMKKK",
    "........................KKMrrrppppppppppuurrrMKK.",
    ".........KKKKK.........KKKMrrrpppppppppuuurrrMKK.",
    ".....KKKKKKKKKKK.......KKMMrrppppppppppuurrrMMKK.",
    "....KKKKKKMMMKKKK......KKMMrrpppppppppppprrrMKKK.",
    "...KKKMMMMrrrrMKKKK..KKKKMrrrppppppppppprrrrMKK..",
    "..KKKMrpppppprrMKKKKKKKKMrrrrpppppppppprrrrMMKK..",
    "..KKMrppppppprrrrMKKKKMMMrrppppppppppprrrrrMKKK..",
    ".KKKMppppppprrrMrrMMMMMMrrpppppppppprrrrrrMMKK...",
    "KKKMppppprrrrrMpprrrrrrrppppppppppprrrrrrMMKKK...",
    "KKMpppprrrMrrrMrpppppppppppppppppprrprrrMMMKK....",
    "KKMppprrrMMrrMMrrppppppppppppppprrpprrrMMMKKK....",
    "KKMppprrMMMrrMMMMrrpppppppppppprpprrrrMMMKKK.....",
    "KKMppprrMMKKKMMMMMrrrpppppppprpprrrrrMMMKKK......",
    "KKMppprrMMKKKKKMMMMrrrrrrrrrrrrrrrrMMMMKKK.......",
    "KKKppprrMMKKKKKKMMMMMrrrrrrrrrrrrMMMMMKKK........",
    ".KKrrrrrMMKK..KKKKMMMMMMMrrrrrMMMMMMKKKK.........",
    ".KKrrrrrMMKK...KKKKKMMMMMMMMMMMMMMKKKKK..........",
    ".KKrrrrrMMKK.....KKKKKMMMMMMMMMMKKKKK............",
    ".KKrMMMMrrKK.......KKKKKKKKKKKKKKKK..............",
    ".KKKKrrrKKKK.........KKKKKKKKKKKK................",
    "..KKKKKKKKK......................................",
    "....KKKKK........................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 33, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const squeeze = pulse(t, 3, 18, 25, 43);
    organ.rows.forEach((row, j) => {
      const y = organ.y + j;
      const wave = Math.exp(-(((y + 13 - (t - 5) * .92) / 8) ** 2));
      const tight = squeeze * wave;
      const offset = Math.round(3 * tight);
      const w = row.length - 2 * offset;
      const first = organ.x + offset;
      for (let i = 0; i < w; i++) dot(first + i, y, row[Math.round(i * (row.length - 1) / (w - 1))]);
    });
    return canvas;
  };
})();
return stomach_16bit;
},
function(){
const heartorgan_16bit = (() => {
  // 心臓　12fps・30コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", D: "#502743", C: "#deeeff", W: "#fffefa",
    M: "#751735", E: "#bb1634", R: "#f63d49", P: "#ff806b",
    Q: "#104967", b: "#1a54b2", c: "#198be8", d: "#55cdff"
  };

  const vessels = { x: -16, y: -26, rows: [
    "...........KKKKK..KKKKK..............",
    "..........KKKKKKKKKKKKKK.............",
    "...KKKKKKKKKMEMKKKKMEMKKK............",
    "..KKKKKKKKKMPPPMKKMPPPMKKKKKKK.......",
    ".KKKbbbbKKKMRREMKKMRREMKKKKKKKK......",
    "KKKbCCCCbKKMRREMKKMRREMKKKMEMKKK.....",
    "KKQcCCCCbQKMRREMMMMRREMKKMPPPMKK.....",
    "KKQcddccbQKMEEEMRRMEEEMMKMRREMKK.....",
    "KKQcddccbQKMMEMMRRMMEMMMMMRREMKKK....",
    "KKQcddccbQKMMMPPRRRMMMRRMMRREMKKKK...",
    "KKQcddccbQMMRPPPRRRRRRRRRMEEEQQQKKK..",
    "KKQcddccbMMPPPPRRRRRRRRQQQQQcccQQKK..",
    "KKQcddccMMPPPPRREEEEQQQQcccddDDcQKKK.",
    "KKQcddccMMPPRRREEEEQCccddddddDDDQQKK.",
    "KKQcddccMMRRRREEEQCCddddddddccDDcQKKK",
    "KKQcccccMMRRREEECCccddddccccccDDDQQKK",
    "KKQcccccbMMRREECccccccccQQQQQQQDDQQKK",
    "KKQcccccbQbbbbbbbbcccQQQQQQQQKKKKKKKK",
    "KKQbcccbbQbbbbbbbbccQQRRMMKKKKKKKKKK.",
    "KKKQbbbbQKbbbbbbbbcQQRRMMKKKKK.......",
    ".KKKQQQQKKbbbbbbbbQQRRMMKKK..........",
    "..KKKKKKKKbbbbbbbbMMMMMKKK...........",
    "...KKKKKKKbbbbbbbbKKKKKKK............",
    "........KKKKKKKQKKKKKKKK.............",
    ".........KKKKKKKKKK..................",
    "..............KKK...................."
  ] };

  const atria = { x: -21, y: -14, rows: [
    ".........KKKKK................KKK........",
    "......KKKMMMMMKKK..........KKKMMMKKK.....",
    ".....KMMMEEEEEMMMK........KMMMMMMMMMK....",
    "....KMEERRREEEEEEMK..K...KMMMMMEEEMMMK...",
    "...KMRRPPPRRRREEEEMKKQKKKMMMEERRREEEEMK..",
    "..KMRPWWWPPPRRREEEEQQQQQMMMERRRPRRREEEMK.",
    ".KMEPPPPPPPPPRREEQQQQcQQQMERRRRRPPRREEEK.",
    ".KMRRPPPPPPPRRRRQQQcccccQQQRRRRQQQPPREEK.",
    ".KERRRRPPPRRRRRRQcccccccccQQQQcccQQQREEEK",
    "KMERRRRRRRRRRRRQQcccccccccccccccQQQQQEEEK",
    "KMEERRRRRRRRRRRQcddddccccccccccQQQQQEEEEK",
    "KMMERRRRRRRRRRRQcddddccccccccQQQQQREEEEK.",
    ".KMEERRRRRRRRREQQQQQQQccccccQQQQQEEEEEEK.",
    ".KMMEEEERRREEEQQQQQQQQQQQQQQQQQEEEEEEEMK.",
    ".KMMMEEEEEEEEEQQQQQQQQQQQQQQQEEEEEEEEMK..",
    "..KMMMEEEEEEEEQQQQQQQQQQQKMMMMMEEEMMMK...",
    "...KMMMMMEEEEEQQQQQQQQKKK.KMMMMMMMMMK....",
    "....KMMMMMMMMQQQQQQKKK.....KKKMMMKKK.....",
    ".....KMMMMMMMQQMMKK...........KKK........",
    "......KKKMMMMMKKK........................",
    ".........KKKKK..........................."
  ] };

  const muscle = { x: -21, y: -8, rows: [
    "...........KKKK............................",
    ".......KKKKKKKKKK..........KKKKKKKKKK......",
    "....KKKKKKKKMMKKKKKK.....KKKKKKKKKKKKK.....",
    "...KKKKKMMMMMMMMKKKKKK.KKKKKMMMMMMMMKKK....",
    "..KKKMMEEEEEEMMMMMMKKKKKKKMMEEEEMMMMMKKK...",
    "..KKMMEERRRRREEMMMMMMKKKMMEEEEEEEEEEMMKK...",
    ".KKKMEERPPRRRRREEMMMMMMMEEERRRRPPPREEMKKK..",
    ".KKMERRPPPPPPRRREEEMMQQERRRRPPPPPPRREEMKKK.",
    "KKKERRRWWWPPPPRRRREMMdQRRRPPPPPPRRRREEMMKK.",
    "KKERRRPWWWPPPPRRRRRRMdbbRRPPPRRRRRRRREEMKK.",
    "KKMERPPPPRRRPPPRRRRRMQdbbRRRRRRRRRRRREEMKK.",
    "KKMERRPPPRRRRRRRRRRRMMdbbbbRRRRRRRRRREEMKK.",
    "KKKMERRPRRRRRRRRRRMMRMdQbbccccccRRRRREEMKKK",
    ".KKMMRRRRRRRRRRRRMRRRMQQRRbQbRRRRRRRREEMMKK",
    ".KKMMERRRRRRRRRMMRRRRMQQQRRbQRRRRRRRREEMMKK",
    ".KKMMMEERRRRRMMMRRRRRMMcQRRRRQRRRRPRREEMMKK",
    ".KKKMMEEEERRMRRMRRRRRRMQcRERRRQRRRPRREEMMKK",
    "..KKKMMEEEEERRRMRRRRRRMQcRRERRRQRPRREEEMMKK",
    "...KKKMMEEEEEERMRRREEERRMcRRERRRRPRREEEMMKK",
    "....KKMMMMEEEEEEEEEEEERRMRcRRERRPRRREEEMKKK",
    "....KKKMMMMEEEEEEEEEEEERRMcRRRERPRREEEMMKK.",
    ".....KKKMMMMEEEEEEEEEEEERRMcRRRRRRREEEMMKK.",
    "......KKKMMMMMEEEEEEEEEEERRMRRRRRREEEEMMKK.",
    ".......KKKKMMMMMEEEEEEEEERRMRRRRRREEEMMKKK.",
    "........KKKKKMMMMMEEEEEEEERRMRRRRREEEMMKK..",
    "..........KKKKKMMMMMEEEEEEEERMRRREEEMMMKK..",
    "............KKKKKMMMMMEEEEEEEEERREEEMMKKK..",
    "..............KKKKKMMMMMMEEEEEEEEEEMMMKK...",
    "................KKKKKMMMMMMEEEEEEEMMMKKK...",
    "..................KKKKKKMMMMMMEEMMMMKKK....",
    "....................KKKKKKMMMMMMMMMKKK.....",
    ".......................KKKKKKKMMMMKKK......",
    ".........................KKKKKKKKKKK.......",
    ".............................KKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 33, 1, 1);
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
    const t = frame % 30;
    const upper = pulse(t, 1, 4, 5, 9);
    const lower = pulse(t, 5, 9, 10, 14) + .62 * pulse(t, 13, 16, 17, 23);
    paint(vessels);
    stretch(atria, 0, 0, 1 - .11 * upper, 1 - .12 * upper);
    stretch(muscle, 0, -3, 1 - .09 * lower, 1 - .12 * lower);
    return canvas;
  };
})();
return heartorgan_16bit;
},
function(){
const inhaler_16bit = (() => {
  // 吸入器　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", Q: "#104a64",
    a: "#15295e", b: "#1552af", c: "#148cef", d: "#4dcfff",
    n: "#a6f2ff"
  };

  const canister = { x: -14, y: -24, rows: [
    "...KKKKKKKKKKKKK...",
    "..KBBBBBBBBBBBBBK..",
    ".KBCCCCCCAAAAAAABK.",
    "KDSWWCCCSSSSSSBBBDK",
    "KDSWWCCCSSSSSSBBBDK",
    "KDSWWCCCSSSSSSBBBDK",
    "KDSWWCCCSSSSSSBBBDK",
    "KDSSSSSSSSSSSSSSSDK",
    "KDSSSSSSSSSSSSSSSDK",
    "KDSWWCCCSSSSSSBBBDK",
    "KDSWWCCCSSSSSSBBBDK",
    "KDSWWCCCSSSSSSBBBDK",
    "KDBCCCCCSSSSSSSBBDK",
    ".KDCCCCCBBBBBBBBDK.",
    "..KCCCCCDDDDDDDDK..",
    "...KKKKKKKKKKKKK..."
  ] };

  const puffer = { x: -19, y: -16, rows: [
    "....KKKKKKKKKKKKKKKKKKKKK.................",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "KKKKKbcccccccccccccccbbbKKKK..............",
    "KKQQbccddddddcccccccccbbbQKK..............",
    "KKQbccnnndddddcccccccccbbbKK..............",
    "KKQQQQQQQQQQQQQQQQQQQQQQQbKK..............",
    "KKQQQQQQQQQQQQQQQQQQQQQQQbKK..............",
    "KKQbcdWWnddddddccccccccbbbKK..............",
    "KKQbcdWWnddddddddccccccbbbKK..............",
    "KKQbcdWWnddddddddccccccbbbKK..............",
    "KKQbcdnnnddddddddccccccbbbKK..............",
    "KKKbcdnnnddddddddccccccbbbKK..............",
    ".KKbcdnncccccccccccccccbbbKK..............",
    ".KKbcdnncccccccccccccccbbbKK..............",
    ".KKbcdnnnddddddddccccccbbbKK..............",
    ".KKbcdnnnddddddddccccccbbbKK..............",
    ".KKbcdnncccccccccccccccbbbKK..............",
    ".KKbcdnncccccccccccccccbbbKK..............",
    ".KKbcdnnnddddddddccccccbbbKK..............",
    ".KKbcdnnnddddddddccccccbbbKK..............",
    ".KKbcdnnnddddddddccccccbbbKKKKKKKKKKKKKK..",
    ".KKbcdnnnddddddccccccccbbbKKKKKKKKKKKKKKK.",
    ".KKbcdnnnddddddccccccccbbbQQBSSSSSSSSSBKKK",
    ".KKbcdnnnddddddccccccccbbbQBWWWWWWWWWWWBKK",
    ".KKbcdnbcccccccccccccccccccBACCCCCCCCBBBKK",
    ".KKbcdbddddddddddddddddddddBAWWWWWWWWBBBKK",
    ".KKbcbcddddddddddddddddddddBAWWWWWWWWBBBKK",
    ".KKbabcccccccccccccccccccccBACCCCCCCCBBBKK",
    ".KKbabbccccccccccccccccccccBACCCCCCCCBBBKK",
    ".KKbabbbcccccccccccccccccccBACCCCCCCCBBBKK",
    ".KKKabbbbbbbbbbbbbbbbbbbbbbBACCCCCCCCBBBKK",
    "..KKabbbbbbbbbbbbbbbbbbbbbbBAWAAAAAAABBBKK",
    "..KKabbbbbbbbbbbbbbbbbbbbbbBAWAAAAAAABBBKK",
    "..KKaabbbbbbbbbbbbbbbbbbbbbBSAAQQQQQQQQBKK",
    "..KKKaabbbbbbbbbbbbbbbbbbbbBBSSSSSSSSBBBKK",
    "...KKKaaaaaaaaaaaaaaaaaaaaaaBBBBBBBBBBBKKK",
    "....KKKaaaaaaaaaaaaaaaaaaaaaaaaQQQQKKKKKK.",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 25, y + 31, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const press = pulse(t, 7, 13, 21, 28);
    paint(canister, 0, Math.round(4 * press));
    paint(puffer);
    for (let i = 0; i < 4; i++) {
      const age = t - 11 - i * 2;
      if (age < 0 || age > 8) continue;
      const x = 22 + age;
      const y = 13 + Math.round((i % 3 - 1) * age * .64);
      disk(x, y, age < 7 ? 2 : 1, "A");
      disk(x, y, age < 7 ? 1 : 0, "W");
    }
    return canvas;
  };
})();
return inhaler_16bit;
},
function(){
const stretcher_16bit = (() => {
  // ストレッチャー　12fps・58コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", O: "#d97a12",
    G: "#ffc523", Q: "#104967", Z: "#098d9d", d: "#55cdff",
    n: "#bdffff"
  };

  const cot = { x: -25, y: -24, rows: [
    "...........................................KKK.....",
    ".........................................KKKKKKK...",
    ".......................................KKKKKQKKKKK.",
    "......................................KKKKQQnnQKKKK",
    "....................................KKKKQQnnnndQQKK",
    "..................................KKKKKQnnnnndddQKK",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKQnnnnnddddQQKK",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKQnnnnnddddddQQKK",
    "..KKKnWWWWWWWWWWnnnnnnnnnnnnnnnnnQQnnnndddddddQQQKK",
    ".KKKdnnnnnnnnnnnnnnnnnnnnnnnnnnnQQdnnddddddddQQQQKK",
    ".KKdddddddddddddddddddddddddddddddQQQQdddddQQQQQKKK",
    ".KKZddddddddddddddddddddddddddddddddddQQQQQQQQdZKK.",
    ".KKQZdddddddddddddddddddddddddddddddddddddQQddZQKK.",
    ".KKQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQKK.",
    ".KKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKK.",
    "KKKDBQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQDKKK.",
    "KKDWWWWWWWWWWWWWWWWAAAAAAAAAAAAAAAAAAAAAAAAAAAADKK.",
    "KKDSSSSSSSSSGGGGSSSSSSSSSSSSSSSSSSSSGGGGGSSSSSBDKK.",
    "KKDBSSSSSSSSGGGGSSSSSSSSSSSSSSSSSSSSGGGGGSSSSBBDKK.",
    "KKDDBBBBBBBBGGGGBBBBBBBBBBBBBBBBBBBBGGGGGBBBBBDDKK.",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const fence = { x: -18, y: -20, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKK...",
    "..KBBBBBBBBBBBBBBBBBBBBBBBK..",
    ".KSSCCCCCCCCCCCCCCCCCCCSSSSK.",
    "KBSSSSSSSSSSSSSSSAAASSSSSSSBK",
    "KBCKKKKKKSSSKKKKKAAAKKKKKABBK",
    "KBCK....KSSSK...KAAAK...KABBK",
    "KBCK....KSSSK...KAAAK...KABBK",
    "KBCKKKKKKSSSKKKKKAAAKKKKKABBK",
    "KBCBBBBBBBBBBBBBBBBBBBBBBABBK",
    "KBCBBBBBBBBBBBBBBBBBBBBBBABBK",
    "KBBKKKKKKSSSKKKKKAAAKKKKKKBBK",
    "KBBBBBBBBSSSBBBBBAAABBBBBBBBK",
    ".KBSSSSSSSSSSSSSSSSSSSSSSSBK.",
    "..KBBBBBBBBBBBBBBBBBBBBBBBK..",
    "...KKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const caster = { x: -6, y: -4, rows: [
    "....KKKKK....",
    "...KDBBBDK...",
    "..KDAKKKADK..",
    "..KKKBBBKKK..",
    ".KKKBBBBBKKK.",
    ".KKBBBABBBKK.",
    "KKBBBWWABBBKK",
    "KKBBAWDAABBKK",
    "KKBBBDDDBBBKK",
    ".KKBBBDBBBKK.",
    ".KKKBBBBBKKK.",
    "..KKKBBBKKK..",
    "...KKKKKKK...",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 32, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 58;
    const fold = pulse(t, 2, 17, 23, 42);
    const w = 14 + Math.round(4 * fold);
    const y = -5 + Math.round(9 * fold);
    stroke(-w, 14, w, 14, 4, "D");
    stroke(-w, 13, w, 13, 2, "S");
    for (const side of [-1, 1]) {
      stroke(-w * side, y, w * side, 14, 6, "K");
      stroke(-w * side, y, w * side, 14, 4, "O");
      stroke(-w * side, y - 1, w * side, 13, 2, "G");
      paint(caster, side * w, 15);
    }
    const mid = Math.round((14 + y) / 2);
    disk(0, mid, 3, "D");
    disk(0, mid, 2, "A");
    dot(-1, mid - 1, "W");
    paint(cot, 0, y + 5);
    paint(fence, 0, y + 5);
    return canvas;
  };
})();
return stretcher_16bit;
}
]);
