window.pixelBatch("1731-16bit",[
function(){
const bullwhip_16bit = (() => {
  // 鞭　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", j: "#541f25", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f", T: "#ec9345", G: "#ffbf55", Y: "#fff393",
    F: "#fff1c0"
  };

  const strand = { x: -26, y: -22, rows: [
    ".................KKKKKKKKKKK.................",
    "..............KKKOOOOOOOOOOOKKK..............",
    "............KKOOOOHTTTOOHOOOOOOKK............",
    "..........KKOOOTTTTHOOOOOHOOOOOOOKK..........",
    ".........KOOHTTOOOOJHJJJJOHOOOHOOOOK.........",
    "........KOOTTHOOOJJJJJJJJJJJJOOHOOOOK........",
    ".......KOOTTOOHJJJJjjjjjjjJJJJJOHOOOOK.......",
    "......KOOTTOOJJJjjjjjjjjjjjjjJJJOOOOOOK......",
    ".....KOHTTOOJJJjjjOOOOOOOOOjjjjJJOOHOOOK.....",
    "....KjOTHOOJJjjOOOOHTTTOOOOOOOjjJJOOHOOJK....",
    "....KOTTOHJJjjOOTTTOHOOOOOHOOOOjjjJOOHOOJK...",
    "...KJOTOOJJjjOHTTOOOOHJJJOOHOOOOjjJJOOOOOjK..",
    "..KjOTTOJJjjOOTHOOJJJJJJJJJOHOOOOjjJJOOOOjK..",
    "..KJHTOOJjjOOTTOHJJJjjjjjJJJOOOOOOjjJOHOOJK..",
    ".KjOOHOJJjJOTTOJJJjjjjjjjjjJJOHOOOJjJJOHOJjK.",
    ".KJOTTHJjjOOTOOJJjjjKKKKKjjjJJOHOOJjjJJJHJJK.",
    "KjJOTOOJjJHTTOJJjjKK.....KKjjJJOHOJJjJJJJJJjK",
    "KjJOTOJjjJOHOOJjjK.........KjjJOOOJJjJJJJJJjK",
    "KjJOOOJjjJOTHJJjK...........KjJJJJJJjjJJJJJjK",
    "KjJHOOJjjJOOOJjjK...........KjjJHJJJjjJHJJJjK",
    "KjJOHOJjjJOOOJjK.............KjJJHJJjjJJHJJjK",
    "KjJOOHJjjJOOOOjK.............KjJJJHJjjJJJHJjK",
    "KjJOOOOjjJHOOOJK.............KJJJJJJjjJJJJJjK",
    "KjJOOOOJjJOHOOJjK...........KjJJJJJJjjJJJJJjK",
    "KjJOOOOJjJJOHOJJK...........KJHJJJJJjJJJJJJjK",
    "KjjJHOOOjjJJJJJJJK.........KjJJHJJJjjJHJJJJjK",
    ".KjJOHOOJjJJJJJJJJKK.....KKJJJJJHJJjJJJHJJjjK",
    ".KjJOOHOJjjJJJHJJJJJKKKKKJJJJJJJJJjjJJJJHJjK.",
    ".KjjJJJJJJjjJJJHJJJJJJJJJJHJJJJJJjjJJJJJJjjK.",
    "..KjJJJJJJJjjJJJHJJHJJJJJJJHJJJJjjJJJJJJJjK..",
    "..KjjJJHJJJJjjJJJJJJHJJJJJJJHJJjjJJHJJJJjjK..",
    "...KjJJJHJJJJjjjJJJJJHJJJJJJJJjjJJJJHJJJjK...",
    "...KjjJJJHJJJJjjjjJJJJJJJJJjjjjJJJJJJHJjjK...",
    "....KjjJJJJJJJJJjjjjjjjjjjjjjjJJJJJJJJjjK....",
    ".....KjjJJJJHJJJJJjjjjjjjjjJJJHJJJJJJjjK.....",
    "......KjjJJJJHJJJJJJJJJJJJJJJJJHJJJJjjK......",
    ".......KjjJJJJHJJJHJJJJJHJJJJJJJHJJjjK.......",
    "........KjjjJJJJJJJHJJJJJHJJJJJJJjjjK........",
    ".........KjjjjJJJJJJHJJJJJHJJJJjjjjK.........",
    "..........KKjjjjjJJJJJJJJJJJjjjjjKK..........",
    "............KKjjjjjjjjjjjjjjjjjKK............",
    "..............KKKjjjjjjjjjjjKKK..............",
    ".................KKKKKKKKKKK................."
  ] };

  const grip = { x: -5, y: 2, rows: [
    "....KKKKKKKKK..................",
    "...KKKKKKKKKKK.................",
    "..KKKJJJGYYGKKKK...............",
    "..KKJJJGYYYGHKKKK..............",
    ".KKKJJGYYYGGJJHKKK.............",
    ".KKJJGYYYGGGOHHHKKKK...........",
    "KKKJGYYYGGGOHHHJHKKKK..........",
    "KKJJGYYGGGOHHTOOJJHKKK.........",
    "KKHJGGGGGOHHHOTOOJJHKKKK.......",
    "KKKHGGGGOHHHOOOTTOHHHKKKK......",
    ".KKKHHJJHHHOOOOOOTHHJJHKKK.....",
    "..KKKKHHHHJOOOOOHHTOOJJHKKKKKK.",
    "...KKKKHHJJJOOOHHHOTTOJJHKKKKKK",
    ".....KKKHHHJJOHHHOOOOTOHHGGGGKK",
    "......KKKKHHJHHHOOOOOOTHGFFGGKK",
    ".......KKKKHHHHJOOOOOHHGFFFGGKK",
    ".........KKKHHHJJJOHHHGFFFGGGKK",
    "..........KKKKHHJJHHHGFFFGGGHKK",
    "...........KKKKHHHHHGGFFGGGHHKK",
    ".............KKKHHHJGGGGGGJHHKK",
    "..............KKKKHHGGGGGHHHKKK",
    "...............KKKKHGGGGHHHKKK.",
    ".................KKKKKHHHKKKK..",
    "..................KKKKKKKKKK...",
    ".....................KKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 30, 1, 1);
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
    const t = frame % 44;
    paint(strand);
    const flick = pulse(t, 0, 14, 16, 32);
    for (const [width, color] of [[5, "K"], [3, "J"], [1, "T"]]) {
      let x = 5, y = 0;
      for (let i = 1; i <= 23; i++) {
        const u = i / 23;
        const sway = 5 * Math.sin(i * .24 + t * Math.PI / 22) * flick;
        const px = Math.round(5 + u * 18 + sway * u);
        const py = Math.round(-i + Math.sin(u * 6) * 3 + u * 4);
        stroke(x, y, px, py, Math.max(1, width - (i > 14 ? 2 : 0)), color);
        x = px;
        y = py;
      }
    }
    paint(grip);
    return canvas;
  };
})();
return bullwhip_16bit;
},
function(){
const nunchaku_16bit = (() => {
  // ヌンチャク　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#302137", B: "#51405d", S: "#8b849f",
    A: "#acbfdf", C: "#deeeff", W: "#fffefa", j: "#541f25",
    H: "#7e3823", J: "#ab4e27", O: "#cd702f", T: "#ec9345",
    I: "#ffd588"
  };

  const fixed = { x: -23, y: -26, rows: [
    ".............KKK........",
    "............KKKKKKKK....",
    "..........KKKKBKKKKKKK..",
    ".........KKKKBWBBBBKKKK.",
    ".........KKDSWWWWCCBBKK.",
    ".........KKDSWWSSSSCBKKK",
    ".........KKDSWWSSSSSBDKK",
    "........KKKDSWWSSSSSBDKK",
    "........KKDSWWWSSSSSBDKK",
    "........KKDBSSSSSSSBDKKK",
    "........KKKDBBSSSSSBDKK.",
    "........KKKjHHBBBBBBDKK.",
    ".......KKKjITTHHHHBDKKK.",
    ".......KKjJTTOOOOOHjKK..",
    ".......KKjJTTOOOOJOjKK..",
    ".......KKjJTTOOOOJHjKK..",
    "......KKKjJTTOOOOJHjKK..",
    "......KKjJTTTOOOOJHjKK..",
    "......KKjJTTOOOOJHjKKK..",
    "......KKjJTTOOOOJHjKK...",
    "......KKjJTTOOOOJHjKK...",
    ".....KKKjJTTOOOOJHjKK...",
    ".....KKjJJJOOOOJJHjKK...",
    ".....KKjJJJOOOOJHjKKK...",
    ".....KKDBBBBOOOJHjKK....",
    "....KKKDBBSBDDDDKjKK....",
    "....KKKSSKKKDKKKDKKK....",
    "....KKDKBBBDDDDDDKKK....",
    "....KKDBBBBDDDDDDKK.....",
    "...KKKDBBSBDDDDKDKK.....",
    "...KKKKSSKKKKKKDKKK.....",
    "...KKDBBBBDDDDDDDKK.....",
    "...KKDBBBBDDDDDDKKK.....",
    "...KKDSBSBDDDDKKKK......",
    "..KKKKKSKKKKKKDDKK......",
    "..KKDBBBBBDDDDDDKK......",
    "..KKDBBBBDDDDDDKKK......",
    "..KKDSBSBDKDDKKKK.......",
    ".KKKKKSKKKDKKDDKK.......",
    ".KKDDBBBBDDDDDDKK.......",
    ".KKjBBBBDDDDDDDKK.......",
    ".KKjDBBBDDDDDDKKK.......",
    ".KKDWWBBBBDDDjKK........",
    "KKKDSSWWAABBDjKK........",
    "KKDBSSSSSSAAADKK........",
    "KKDDBSSSSSSBDKKK........",
    "KKKDDBBBBBBBDKK.........",
    ".KKKKDDDDDBDDKK.........",
    "..KKKKKKKKDDKKK.........",
    "....KKKKKKKKKK..........",
    ".........KKKK..........."
  ] };

  const loose = { x: 2, y: -23, rows: [
    "...KKKKKKKKK...",
    "..KKKKKKKKKKK..",
    ".KKKBBBBBBBKKK.",
    "KKKBCCCCAAABKKK",
    "KKDSWWSSSSSBDKK",
    "KKDSWWSSSSSBDKK",
    "KKDSWWSSSSSBDKK",
    "KKDSWWSSSSSBDKK",
    "KKDSWWSSSSSBDKK",
    "KKDBSSSSSSBBDKK",
    "KKKDBBBBBBBDKKK",
    "KKKjHHHHHHHjKKK",
    "KKjTOOOOOTTTjKK",
    "KKjJOIOOOJJHjKK",
    "KKjJOIOOOJJHjKK",
    "KKjJOIOOOJJHjKK",
    "KKjJOIOOOJJHjKK",
    "KKjJOIOOOJJHjKK",
    "KKjJOOOOOJJHjKK",
    "KKjJOOOOOJJHjKK",
    "KKjJOOOOOJJHjKK",
    "KKjJOOOOOJJHjKK",
    "KKjJOOOOOJJHjKK",
    "KKjBBBBDDDDDjKK",
    "KKDBBBBDDDDKKKK",
    "KKDBBSBDKKKDDKK",
    "KKDSSKKKDDDDDKK",
    "KKKKBBBDDDDDDKK",
    "KKDBBBBDDDDKKKK",
    "KKDBBSBDKKKDDKK",
    "KKDSSKKKDDDDDKK",
    "KKKKBBBDDDDDDKK",
    "KKDBBBBDDDDKKKK",
    "KKDBBSBDKKKDDKK",
    "KKDSSKKKDDDDDKK",
    "KKKKBBBDDDDDDKK",
    "KKDBBBBDDDDKKKK",
    "KKDBBSBDKKKDDKK",
    "KKDSSKKKDDDDDKK",
    "KKKKBBBDDDDDDKK",
    "KKDBBBBDDDDDDKK",
    "KKjDBBBBBBBDjKK",
    "KKDWWWWCCCCCDKK",
    "KKDSSSSSSSSBDKK",
    "KKDBSSSSSSBBDKK",
    "KKDDBBBBBBBDDKK",
    "KKKDDDDDDDDDKKK",
    ".KKKKKKKKKKKKK.",
    "..KKKKKKKKKKK.."
  ] };

  const link = { x: -4, y: -3, rows: [
    "..KKKKK..",
    ".KCCCCSK.",
    "KSDDDDDSK",
    "KSDDDDDSK",
    "KSDDDDDSK",
    ".KAAAASK.",
    "..KKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 28, y + 35, 1, 1);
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
    const t = frame % 54;
    const swing = pulse(t, 3, 16, 18, 36) - .22 * pulse(t, 34, 41, 44, 51);
    const pull = Math.round(swing * 2);
    paint(fixed);
    tilt(loose, 9, -18, -.07 - .26 * swing, pull, -pull);
    paint(link, -5, -23);
    paint(link, 7 + pull, -23 - pull);
    paint(link, 1, -21 - pull);
    stroke(-4, -22, -1, -21 - pull, 2, "A");
    stroke(3, -21 - pull, 7, -22 - pull, 2, "A");
    return canvas;
  };
})();
return nunchaku_16bit;
},
function(){
const witchhat_16bit = (() => {
  // 魔女の帽子　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", j: "#492134", H: "#773520", O: "#e67926",
    G: "#ffbf24", Y: "#fff18b", F: "#fff4d0", f: "#381c53",
    g: "#65348c", h: "#8952c1", i: "#bf8afe"
  };

  const hat = { x: -26, y: -22, rows: [
    "..........................KKKK.......................",
    "........................KKKKKKKKK....................",
    ".......................KKKKffKKKKKKK.................",
    ".....................KKKKfffffffKKKKKK...............",
    "...................KKKKKfffffggffffKKKK..............",
    "..................KKKKfffffggggggffffKK..............",
    ".................KKKfffffggggggggggffKKK.............",
    ".................KKffffgggggghhggggfffKK.............",
    ".................KKffggggghhhhhgggggffKK.............",
    ".................KKggggggghhhhhhggggffKK.............",
    "................KKKffggggghhhhhhggggffKKK............",
    "...............KKKKffffgghhhhhhhhgggfffKK............",
    "...............KKfffggghhhhhhhhhhggggffKK............",
    "..............KKKffgghhhhhhhhhhhhhgggffKK............",
    "..............KKfgghhhhiihhhhhhhhhgggffKKK...........",
    ".............KKKgghhhhiiihhhhhhhhhgggfffKK...........",
    ".............KKfgghhiiiihhhhhhhhhggggfffKK...........",
    "............KKKgghhiiiihhhhhhhhhhgggggffKK...........",
    "...........KKKKgghhiihhhhhhhhhhhggggggffKKK..........",
    "...........KKjjghhhhhhhhhhhhhhhhggggggjjfKK..........",
    "...........KKjHHjhhhhhhhhhhhhhggggggjjjjfKK..........",
    "..........KKKjHHHHjhhhhhhhhhggggggjjjHHjjKK..........",
    "........KKKKjHHOOOHHHjjjOOOOOOOOjjHHHHHjjKKK.........",
    "......KKKKKfjHHOOOOOHHHOFFFFYYYYOHHHHHHHjfKKK........",
    "....KKKKKfghjHHHHOOOOOHGGGGGGGGGOHHHHHHHjjKKKKK......",
    "..KKKKKfghiijHHHHHHOOOHGGjjjjjjGOHHHHHHHHjggKKKKK....",
    ".KKKKfghiiijHHHHHHHHHHHGGjjjGGGGOHHHHHHHHjggggKKKKK..",
    "KKKfghiiiiijHHHHHHHHHHHGGjjjGGGGOHHHHHHjjjjgggggKKKK.",
    "KKggiiiiiiijjjHHHHHHHHHGGjjjjjjGOHHHHjjjjjjgggghhgKK.",
    "KKfggiiiiiiiijjjjjHHHHHOGGGGGGGOOHjjjjjjjfhhhhhhggKKK",
    "KKfgghhiiiiiiiffjjjjjjjHOOOOOOOOHjjjjjjfhhhhhhhhggfKK",
    "KKffgghhhiiiiiiffffjjjjjHHHHHHHHjjjjfffhhhhhhhhgggfKK",
    "KKfffggghhhhhhhhfffffffffffffffffffffhhhhhhhhhgggffKK",
    "KKKffggggghhhhhhhhhfffffffffffffffhhhhhhhhgggggfffKKK",
    ".KKKffggggggghhhhhhhhhhhfffffhhhhhhggggggggggffffKKK.",
    "..KKKfffgggggggggggggggggggggggggggggggggggffffKKKK..",
    "...KKKfffffggggggggggggggggggggggggggggfffffffKKKK...",
    "....KKKffffffffggggggggggggggggggggfffffffffKKKK.....",
    ".....KKKKfffffffffffffgggggggggffffffffffKKKKKK......",
    "......KKKKKKKfffffffffffffffffffffffffKKKKKKK........",
    "........KKKKKKKKKffffffffffffffffffKKKKKKK...........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "................KKKKKKKKKKKKKKKKKKKK................."
  ] };

  const point = { x: -9, y: -26, rows: [
    ".............KKKKKK..............",
    "...........KKKKKKKKKKKK..........",
    "..........KKKKggffKKKKKK.........",
    "........KKKKgghhhgggffKKK........",
    ".......KKKKghhiihhhhhgfKKK.......",
    ".....KKKKfghiiiihhhhhhgfKKKK.....",
    "....KKKKggiiiiihhhhhhhhgfKKKK....",
    "...KKKfghiiiihhhgggghhhhgffKKK...",
    "..KKKfghhiihhhhgggggggggggffKKK..",
    "..KKfghhhhhhhhgggggggggggggffKKK.",
    ".KKKhhhhhhhhgggggggfffggggggffKK.",
    "KKKhhhhhhhhhhhggggffffffffgggfKKK",
    "KKggggghhhhhhhggggffKKfffffffffKK",
    "KKKKghhhhhhhhgggggfKKKKKKffffffKK",
    ".KKKgghhhhhhhggggKKKKKKKKKKKKffKK",
    "...KKgghhhhhgggggKKK....KKKKKKKKK",
    ".....ggghhgfffKKKK..........KKKK.",
    "........KKKKKKKKK................",
    "..........KKKKK.................."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const droop = pulse(t, 2, 18, 22, 39) - .22 * pulse(t, 37, 43, 45, 51);
    paint(hat);
    point.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = point.x + i;
        dot(x, point.y + j + Math.round(droop * Math.max(0, x - 4) ** 2 / 43), row[i]);
      }
    });
    return canvas;
  };
})();
return witchhat_16bit;
},
function(){
const saddle_16bit = (() => {
  // 馬の鞍　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", A: "#acbfdf",
    C: "#deeeff", W: "#fffefa", j: "#541f25", H: "#7e3823",
    J: "#ab4e27", O: "#cd702f", T: "#ec9345", G: "#ffbf55",
    Y: "#fff393", I: "#ffd588"
  };

  const seat = { x: -26, y: -23, rows: [
    ".......................................KKKKKKKK......",
    "......................................KKKKKKKKKK.....",
    "......................................KKIIIIITKKK....",
    ".....................................KKKIIIIITTKK....",
    ".....KKKKKKKKK.......................KKHTTTTTTTKK....",
    "....KKKKKKKKKKK......................KKHHTTTTTHKK....",
    "...KKKHJJJJJJKKKK....................KKKHHHHHHKKK....",
    "...KKHJJJOOJJJKKKK...................KKKJjjjjjKK.....",
    "..KKKJJJOOTTTOJJKKK.................KKKJJHjjjjKK.....",
    ".KKKHJOTTTTTTOOJJKKKK.............KKKKJJJHHjjjKK.....",
    ".KKjJOOTTTTOOOOOJJKKKKKKKK....KKKKKKKJJJJHHHjjKK.....",
    ".KKJJJOOOOOOOOOOOJJJKKKKKKKKKKKKKKKJJJJJJHHITjKKK....",
    "KKKHHJJJOOOOOOOOOOOOJJJJJKKKKKKJJJJJJJJJJIITOOjKKK...",
    "KKHHHHHJJJOOOOOOOOOOOOOJJJJJJJJJJJJJJJJJITHHOOOjKKK..",
    "KKjHHHHHHJJJJJJOOOOOOJJJJJJJJJJJJJJJJJHTHHHHHOOOjKK..",
    "KKjHHHHHHHHJGJJJJJJJJJJJJJJJJJJJJJJGHHHHHHHHHHOOjKKK.",
    "KKjHOOHHHHHGGGJJJJJJJJJJJJJJJJJJJJGGGHHHHHHHHHOOOjKKK",
    "KKKHOOOOJHHHGHHHHHHHHHHHHHHHHHHHHHHGHHHHHHHHHHHOOOjKK",
    ".KKjHOOOOOJJJHHHHHHHHHHHHHHHHHHHHHHHHJHHHHHHHHHHOOjKK",
    ".KKKHHHOOOOOJJJJJTTTTTTTTTTTTTTHHHHHJJHHHHHHHHHHHjjKK",
    "..KKjHHHHOOOOOJJOHHHHHHHHHHHHHHHHHHHJjjHHHHHHHHHjjKKK",
    "..KKKHHHHJJOOOJJOOHHHHHHHHHHHHHHHHHJJjjjjjjHHHjjjjKK.",
    "...KKjjHHHHJJJJJJOOOOOOOOOOOOOOOOOJJJjjjjjjjjjjjjjKK.",
    "...KKKKjjjjHHJJJJOOOOOOOOOOOOOOOOOJJJjjjKKjjjjjKKKKK.",
    "....KKKKKKKjjHHJJOOOOOOOOOOOOOOOOJJJjjjjKKKKKKKKKKK..",
    "......KKKKKKjHHHJJOOOOOOOOOOOOOOOJJJjjjKKKKKKKKK.....",
    "..........KKjjHHJJOOOOOOOOOOOOOOOJJJjjjKK............",
    "..........KKKjHHJJOOOOOOOOOOOOOOOJJjjjjKK............",
    "...........KKjHHJJJOOOOOOOOOOOOOJJJjjjjKK............",
    "...........KKjHHJJJOOOOOOOOOOOOOJJJjjjjKK............",
    "...........KKjHHJJJJOOOOOOOOOOOJJJjjjjKKK............",
    "...........KKjjHJJJJJJOOOOOOOJJJJJjjjjKK.............",
    "...........KKjjHHJJJJJJOOOOOJJJJJJjjjjKK.............",
    "...........KKKjHHHJJJJJJJOJJJJJJJjjjjjKK.............",
    "............KKjjHHHHJJJJJJJJJJJJJjjjjKKK.............",
    "............KKjjjHHHHJJJJJJJJJJJjjjjjKK..............",
    "............KKjjjjjHHHHHHJJJJJHHjjjjjKK..............",
    "............KKKjjjjjHHHHHHHHHHHjjjjjKKK..............",
    ".............KKKKjjjjjjjjjjjjjjjjjjKKK...............",
    "..............KKKKKjjjjjjjjjjjjjjjKKK................",
    "................KKKKKjjjjjjjjjjjjKKK.................",
    "..................KKKKKKKKKKKKKKKKK..................",
    "....................KKKKKKKKKKKKKK..................."
  ] };

  const stirrup = { x: -9, y: -6, rows: [
    "......KKKKKK.......",
    ".....KKKKKKKK......",
    "....KKKKKKKKKK.....",
    "...KKKHJJJHHKKK....",
    "...KKKHJJJHHKKK....",
    "...KKKHJJJHHKKK....",
    "...KKKHOOOOHKKK....",
    "...KKHYjjjjYHKK....",
    "...KKHOjjjjOHKK....",
    "...KKHHOOOOHHKK....",
    "...KKKHHHHHHKKK....",
    "...KKKHJJJHHKKK....",
    "...KKKHJJJHHKKK....",
    "...KKKHJJJHHKKK....",
    "...KKKHJJJHHKKK....",
    "...KKKHJJJHHKKK....",
    "...KKKDAAAAADKKK...",
    "..KKKDABBBBBADKKK..",
    ".KKKDABBKKKBBADKKK.",
    "KKKDABBKKKKKBBADKKK",
    "KKDABBKKK.KKKBBADKK",
    "KKDABKKK...KKKBADKK",
    "KKDABKKK...KKKBADKK",
    "KKDABBKKK.KKKBBADKK",
    "KKDAABBKKKKKBBAADKK",
    "KKDDAABBKKKBBAADDKK",
    "KKKDCWWWWWWCCCCDKKK",
    ".KKKAWWWWWAAAAAKKK.",
    ".KKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKK..",
    ".....KKKKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 32, 1, 1);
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
    const t = frame % 56;
    paint(seat);
    const angle = Math.sin(t * Math.PI / 28) * .26;
    bend(stirrup, (_, y) => -(4 + y) * angle);
    return canvas;
  };
})();
return saddle_16bit;
},
function(){
const kunai_16bit = (() => {
  // クナイ　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };

  const handle = { x: -26, y: -4, rows: [
    "..................KKKKK.......",
    ".................KKKKKKKKKKKK.",
    ".................KKADDKKKKKKKK",
    ".................KKDADDCCCBBKK",
    ".................KKDDADDCCBBKK",
    ".................KKKDDADDCBBKK",
    "................KKKWWDDADDBBKK",
    "...............KKKWWWCDDADDBKK",
    "..............KKKSWWCCCDDADDKK",
    ".............KKKWWSCCCCBDDDDKK",
    "............KKKWWWCSCCBBBDDDKK",
    "...........KKKSWWCCCSBBBBKKKKK",
    "..........KKKWWSCCCCBSBBKKKKK.",
    ".........KKKWWWCSCCBBBBKKK....",
    "......KKKKKSWWCCCSBBBBKKK.....",
    "....KKKKKKCWSCCCCBSBBKKK......",
    "...KKKKBBBCCCSCCBBBBKKK.......",
    "..KKKBBAABCCCCSBBBBKKK........",
    ".KKKBBAKKKCCCCBSBBKKK.........",
    ".KKBBAK...KBBBBBBKKK..........",
    "KKKBAK.....KBBBBKKK...........",
    "KKBAK.......KBBKKK............",
    "KKBAK.......KBBKK.............",
    "KKBBK.......KBBKK.............",
    "KKKBBK.....KBBKKK.............",
    ".KKBBDK...KDBBKK..............",
    ".KKKBBBKKKSSBKKK..............",
    "..KKKBBSSSBBKKK...............",
    "...KKKKBBBKKKK................",
    "....KKKKKKKKK.................",
    "......KKKKK..................."
  ] };

  const blade = { x: -8, y: -25, rows: [
    "...........................K.KKKKK",
    "........................KKKKKKKKKK",
    ".....................KKKKKKKAAASKK",
    "...................KKKKKKAAAASBBKK",
    "................KKKKKKAAAAASAABDKK",
    ".............KKKKKKKAAAAASSAAABKKK",
    "..........KKKKKKKAAAAAASSSAAABDKK.",
    ".......KKKKKKKAWWWAAASSSBAAABBDKK.",
    ".....KKKKKKAAWWWWWASSSSBAAABBDKKK.",
    "....KKKKAAWWWWWWASSSSBCAAABBDDKK..",
    "....KKAAWWWWWWASSSSSBCAAABBBDDKK..",
    "...KKKAAWWWAASSSSSBBCAAABBBDDKKK..",
    "...KKSAAAAASSSSSSBBCAAABBBBDDKK...",
    "...KKAAAASSSSSSBBBCAAADBBBDDKKK...",
    "..KKKAAASSSSSSBBBCAAADBBBBSDKK....",
    "..KKSASSSSSSBBBBCAAADBBBBDSDKK....",
    ".KKKSSSSSSSBBBBCAAADBBBBDSDKKK....",
    ".KKSSSSSSBBBBBCAAADBBBBBDSDKK.....",
    ".KKSSSSSBBBBBCAAADDBBBBDSDKKK.....",
    "KKKSSSBBBBBBCAAADDBBBBBDSDKK......",
    "KKSSSBBBBBBCAAADDBBBBBDSSDKK......",
    "KKSBBBBBBBCAAADDDBBBBDDSDKKK......",
    "KKKBBBBBBCAAADDDBBBBBDSSDKK.......",
    ".KKKDBBBCAAADDDDBBBBDDSSDKK.......",
    "..KKKDBCAAADDDDBBBBBDSSDKKK.......",
    "...KKKDDAADDDDBBBBBSSSSDKK........",
    "....KKKDDDDDDDBBBSSSSSDKKK........",
    ".....KKKDDDDDBBSSSSSSSDKK.........",
    "......KKKDDDBSSSSSSDDKKKK.........",
    ".......KKKDDSSSDDDDKKKKK..........",
    "........KKKBDDDDKKKKKK............",
    ".........KKKDDKKKKKK..............",
    "..........KKKKKKK.................",
    "...........KKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 32, 1, 1);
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
    const t = frame % 46;
    paint(handle);
    const roll = pulse(t, 0, 16, 20, 40);
    for (let y = -27; y <= 10; y++) {
      for (let x = -10; x <= 27; x++) {
        const d = Math.round((x + y) * .15 * roll);
        const color = blade.rows[y + d - blade.y]?.[x + d - blade.x];
        if (color) dot(x, y, color);
      }
    }
    if (t < 26) {
      const x = Math.round(22 * t / 26);
      stroke(x, -x, x + 3, -x - 3, 2, "W");
    }
    return canvas;
  };
})();
return kunai_16bit;
},
function(){
const revolver_16bit = (() => {
  // リボルバー　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", H: "#883b20",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", Y: "#ffed76"
  };

  const pistol = { x: -26, y: -19, rows: [
    "...KKKKKKK...........................................",
    "..KKKKKKKKK..........................................",
    "..KKBBBBBKKK.........................................",
    "..KKKBSSBBKKKKKKKKKKK................................",
    "...KKBSSSBBKKKKKKKKKKKKKKKKKK.............KKKKK......",
    "...KKKBSSSSBDDDDDDDDKKKKKKKKKKK..........KKKKKKK.....",
    "....KKBBSSSSBDDDDDDDDDDDDDDDKKKKKK......KKKBBBKKKKK..",
    "....KKDBBBSSBBDDDDDDDDDDDDDDDDKKKKKKKKKKKKDBBBDKKKKK.",
    "....KKDBBBBBBBBBDDDDDDDDDDDDDDDDDKKKKKKKKKDDDDDSSDKKK",
    "....KKDDBBCCCCAABBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDSSDDKK",
    "....KKDDDSSSSSSSBDBBBBBBBBBBBBBBSAAAAAAAAAAASSSSSDDKK",
    "....KKDDDSSSSSSSBDBBBBBBBBBBBBBBSSSSSSSSSSSSSSSDDDDKK",
    "....KKKDDSSSSDSSBDBBBBBBBBBBBBBBSSSSSSSSSSSSSSSDDDDKK",
    ".....KKDDSSSAADSBDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDKK",
    ".....KKDDSSDDDDDBDBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDKK",
    ".....KKDDSSSDDDSBDBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDKK",
    ".....KKDDSSSSDSSBDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDKK",
    ".....KKKDBSSSSSBBDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDKK",
    "......KKBDBBHBBBDBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDKK",
    "......KKKBDHJHHDBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDKKKK",
    "......KKKDHOJJJHHBDDBBDDDDDBBBBBBDKKKKKKKKKKKKKKKKKK.",
    "......KKDHOOOOJJJHHDBBBDDDDDBBBBDKKKKKKKKKKKKKKKKK...",
    ".....KKKHOTOOOOJJJHHKKBKKKDDDDDDKKK..................",
    "....KKKHHTOOOOJJJHH.KK....KDDDDKKK...................",
    "....KKDHTOOOOJJJJH.KKK.....KDDDKK....................",
    "...KKKHOTOOOJJJJH..KK.......DDDKK....................",
    "...KKDHTOOOJJJJHH..KKKK.....DDDKK....................",
    "..KKKHTOOOJJJJHHDD.........DDDKKK....................",
    "..KKDHOOOHJJJJHHDDD.......DDDKKK.....................",
    "..KKHOOOYYHJJHHHKDDDDDDDDDDDKKK......................",
    ".KKKHOOHYYHHJHHDKKDDDDDDDDDKKK.......................",
    ".KKHOOOOHHHJJHHKKKKKKKKKKKKKK........................",
    "KKKHJOOOJHJJJHHKKKKKKKKKKKKK.........................",
    "KKDHJJJOJJJJHHHKK....................................",
    "KKHHJJJJJJJJHHKKK....................................",
    "KKHHJJJJJJJJHHKK.....................................",
    "KKHHHHHHJJJJHHKK.....................................",
    "KKKKHHHHHHHHHKKK.....................................",
    ".KKKDDDDHHHDDKK......................................",
    "..KKKKKKKKKKKKK......................................",
    "...KKKKKKKKKKK......................................."
  ] };

  const cylinder = { x: -11, y: -14, rows: [
    "...KKKKKKKKKKKKKK...",
    "..KBBBBBBBBBBBBBBK..",
    ".KBCCWWWWAAAAABBBBK.",
    "KDSCCSSSSSSSSSBBBBDK",
    "KDSCCAAAAAAAAABSSBDK",
    "KDSCCAAAAAAAAABSSBDK",
    "KDSCCAAAAAAAAABSSBDK",
    "KDSCCAAAAAAAAABSSBDK",
    "KDSCCAAAAAAAAABSSBDK",
    "KDSCCAAAAAAAAABSSBDK",
    "KDSCCAAAAAAAAABBBBDK",
    "KDSCCSSSSSSSSSBBBBDK",
    "KDSCCSSSSSSSSSBBBBDK",
    "KDSCCSSSSSSSSSBBBBDK",
    "KDBSSSSSSSSSSSBBBBDK",
    ".KDBBBBBBBBBBBBBBDK.",
    "..KDDDDDDDDDDDDDDK..",
    "...KKKKKKKKKKKKKK..."
  ] };

  const grooves = { x: -5, y: -10, rows: [
    ".BBBBBB.",
    "BDDDDDDB",
    ".BBBBBB.",
    "........",
    "........",
    "........",
    ".BBBBBB.",
    "BDDDDDDB",
    ".BBBBBB."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 32, 1, 1);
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
    const t = frame % 40;
    paint(pistol);
    paint(cylinder);
    const step = pulse(t, 4, 19, 23, 34);
    const rotate = Math.round(step * 6);
    grooves.rows.forEach((row, j) => {
      const y = -11 + ((j + 1 + rotate) % 12);
      for (let i = 0; i < row.length; i++) dot(i + grooves.x, y, row[i]);
    });
    if (t >= 10 && t <= 22) span(-8 + (t - 10), -12, 3, "W");
    return canvas;
  };
})();
return revolver_16bit;
},
function(){
const chessking_16bit = (() => {
  // チェスのキング　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffdee", H: "#835045", O: "#b17b59",
    I: "#ecbc86", F: "#ffe8b8"
  };

  const king = { x: -19, y: -28, rows: [
    "................KKKKKKK................",
    "...............KKKKKKKKK...............",
    "...............KKWWFFOKK...............",
    "............KKKKKWWFFOKKKKK............",
    "...........KKKKKKWWFFOKKKKKK...........",
    "...........KKFWWWWWWFFFFFOKK...........",
    "...........KKFWWWWWWFFFFFOKK...........",
    "...........KKFFFFWWFFFFFFOKK...........",
    "...........KKFFFFFFFFFFFFOKK...........",
    "...........KKOOOOFFFFOOOOOKK...........",
    "........KKKKKKKKKFFFFOKKKKKKKKK........",
    ".......KKKKKKKKKKFFFFOKKKKKKKKKK.......",
    "......KKKOOOOOOOOFFFFOOOOOOOOOKKK......",
    ".....KKKOWWWWWWWWOOOOOFFFFFFFFOKKK.....",
    "....KKKHOIIIIIIIIIIIIIIIIIIIIOOHKKK....",
    "....KKHOHOOOOOOOOOOOOOOOOOOOOOHHHKK....",
    "....KKKHOHHHHHHHHHHHHHHHHHHHHHHHKKK....",
    ".....KKHHOIFWWWWWFFFFFFIIIIOOOHHKK.....",
    ".....KKKHOOIWWWWWFFFFFFIIIOOOHHKKK.....",
    "......KKHHOOFWWWWWFFFFFIIIOOHHHKK......",
    "......KKKHHOOWWWWWFFFFIIIOOOHHKKK......",
    ".......KKHHHOIWWWWFFFFIIOOOHHHKK.......",
    ".......KKKHHOOWWWWFFFFIIOOHHHKKK.......",
    "........KKHOOOOOOOOOOOOOOOOOHKK........",
    ".......KKKOWWWWWWWFFFFFFFFFFOKKK.......",
    ".......KKHOIIIIIIIIIIIIIIIIOOHKK.......",
    ".......KKKHOOOOOOOOOOOOOOOOOHKKK.......",
    "........KKKHHHHHHHHHHHHHHHHHKKK........",
    ".........KKKKHOFFFFFIIIOOHKKKK.........",
    "..........KKKHIFFFFFIIIOOHKKK..........",
    "..........KKKHIFFFFFIIIOOHHKK..........",
    "..........KKHHIFFFFFIIIOOHHKK..........",
    "..........KKHHIFFFFFIIIOOOHKK..........",
    "..........KKHOFFFFFFFIIOOOHKK..........",
    "..........KKHIFWWFFFFIIIOOOKK..........",
    ".........KKKOIFWWFFFFFIIOOOKKK.........",
    "........KKKHIFWWWFFFFFIIIOOOKKK........",
    ".......KKKHIIFWWFFFFFFFIIOOOOKKK.......",
    "......KKKHOIFWWWFFFFFFFIIIOOOHKKK......",
    ".....KKKHHIIFWWFFFIIIIIIIIOOOOHKKK.....",
    ".....KKHOOOOOOOOOOOOOOOOOOOOOOOHKK.....",
    "....KKKOWWWWWWWWWFFFFFFFFFFFFFFOKKK....",
    "....KKHOIIIIIIIIIIIIIIIIIIIIIIOOHKK....",
    "...KKKKHOOOOOOOOOOOOOOOOOOOOOOOHKKKK...",
    "..KKKKKHHHHHHHHHHHHHHHHHHHHHHHHHKKKKK..",
    ".KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKK.",
    "KKKOWWWWWWWWWWWWFFFFFFFFFFFFFFFFFFFOKKK",
    "KKHIIIWWWWWWWIIIIIIIIIIIIIIIIIIIIIIOHKK",
    "KKHIIIWWWWWWWIIIIIIIIIIIIIIIIIIIIIIOHKK",
    "KKHOIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOHKK",
    "KKKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 35, 1, 1);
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
    const t = frame % 60;
    const bow = pulse(t, 1, 13, 16, 30) - .27 * pulse(t, 26, 33, 36, 44);
    bend(king, (_, y) => Math.max(0, 16 - y) * .14 * bow);
    if (t > 28 && t < 40) shine(-2, -23, Math.min(3, 40 - t, t - 28));
    return canvas;
  };
})();
return chessking_16bit;
},
function(){
const chessqueen_16bit = (() => {
  // チェスのクイーン　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#150f27", D: "#271c3b", B: "#422c59", S: "#69528b",
    A: "#ab92d3", C: "#ead8f9", W: "#fffefa", i: "#c8a2ff"
  };

  const queen = { x: -18, y: -26, rows: [
    "................KKKKK................",
    "...............KKKKKKK...............",
    "..............KKKSSSKKK..............",
    "...........KKKKKAAASSKKKKK...........",
    "..........KKKKKAWWAASSKKKKK..........",
    "..KKK.....KKDKDSAAASSSDKDKK.....KKK..",
    ".KKKKKK..KKKDDDSSSSSSSDDDKKK..KKKKKK.",
    ".KKDKKKKKKKDSSDKKKSKKKDDSSKK.KKKKDKK.",
    ".KKDDDKKKKKDSSSKKKSKKKDDSSKKKKKDDDKK.",
    ".KKKDBAKKKKABSSKKKDKKKDSSSKKKKABDKKK.",
    "..KKDDBKKKKBASSKKKDKKKDSSBKKKDABDKK..",
    "..KKKDBADDDBABBDDDDDDDBABBDDDABDKKK..",
    "...KKDDAADDBSABBDDKDDBBABBDDDBBDKK...",
    "...KKKDSADDBSABBBDDDBBBASBDDBBDKKK...",
    "....KKDDSABSSSBBBBDDBBASSBBBBBDKK....",
    "....KKKDSABSSSSBBBDBBSASBBBBBDKKK....",
    ".....KKDDSASSSSSBBBSSSSSBBBBBDKK.....",
    ".....KKKDSSSSSSSBSSSSSSSBBBBDKKK.....",
    "......KKDDSSSSSSSSSSSSSSBBBBDKK......",
    "......KKKDSSSSSSSSSSSSSBBBBDKKK......",
    ".......KKDBBBBBBBBBBBBBBBBBDKK.......",
    "......KKKBACCCCAAAAAAAAAAAABKKK......",
    "......KKDBSSSSSSSSSSSSSSSSBBDKK......",
    "......KKKDBBBBBBBBBBBBBBBBBDKKK......",
    ".......KKKDDDDDDDDDDDDDDDDDKKK.......",
    "........KKKKKDBSSSSBDDDDKKKKK........",
    ".........KKKKDDSSSSBDDDDKKKK.........",
    "...........KKKDSSSSBBDDDKK...........",
    "............KKSSSSSBBDDKKK...........",
    "............KKSSASSBBDDKK............",
    "............KKSSASSBBDDKK............",
    "............KKSASSSBBDDKKK...........",
    "...........KKKSASSSBBBDDKK...........",
    "...........KKSSASSBBBBDDKKK..........",
    "..........KKKSASSSBBBBBDDKK..........",
    "..........KKSSASSBBBBBBDDKKK.........",
    ".........KKKSSSSSBBBBBBBDDKK.........",
    ".......KKKKSSSSSBBBBBBBBDDKKKK.......",
    "......KKKKBSSSSSBBBBBBBBBDDKKKK......",
    ".....KKKBBBBBBBBBBBBBBBBBBBBBKKK.....",
    "....KKKBAAAAAAAAAAAAAAAAAAAAABKKK....",
    "....KKDBSSSSSSSSSSSSSSSSSSSSBBDKKK...",
    "...KKKDDBBBBBBBBBBBBBBBBBBBBBDDDKK...",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    ".KKKBAACCCCAAAAAAAAAAAAAAAAAAAAABKKK.",
    "KKKBSSSCCCCSSSSSSSSSSSSSSSSBBBBBBBKKK",
    "KKDBSSSSSSSSSSSSSSSSSSSSSSSBBBBBBBDKK",
    "KKKDSSSSSSSSSSSSSSSSSSSSSSSBBBBBBDKKK",
    ".KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const up = -Math.round(4 * pulse(t, 1, 17, 21, 39));
    paint(queen, 0, up);
    for (let i = 0; i < 5; i++) {
      const flash = pulse(t - i * 4, 5, 8, 9, 12);
      const x = [-14, -6, 0, 6, 14][i], y = [-18, -20, -22, -20, -18][i];
      if (flash > 0) shine(x, y + up, Math.round(flash * 2), i === 2 ? "W" : "i");
    }
    return canvas;
  };
})();
return chessqueen_16bit;
},
function(){
const chessrook_16bit = (() => {
  // チェスのルーク　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffdee", H: "#835045", O: "#b17b59",
    I: "#ecbc86", F: "#ffe8b8"
  };

  const rook = { x: -20, y: -23, rows: [
    "...KKKKKKKKK....KKKKKKKKK....KKKKKKKKK...",
    "..KKKKKKKKKKK..KKKKKKKKKKK..KKKKKKKKKKK..",
    "..KKHHIFWWWKK..KKFFFFFFFKK..KKFFFFFFIKK..",
    "..KKHOIFWWWKK..KKFFFFFFFKK..KKFFFFFFIKK..",
    "..KKHOIFWWWKK..KKFFFFFFFKK..KKIIIIIIIKK..",
    "..KKHOIFWWWKK..KKFFFFFFFKK..KKIIIIIIIKK..",
    "..KKHOIFWWWKK..KKFFFFFFFKK..KKIIIIIIIKK..",
    "..KKHOIFWWWKK..KKFFFFFFFKK..KKIIIIIIIKK..",
    "..KKHOIFWWWKKKKKKFFFFFFFKKKKKKIIIIIIIKK..",
    "..KKHOIFWWWKKKKKKFFFFFFFKKKKKKIIIIIIIKK..",
    "..KKHOIFWWWHHHHHHFFFFFFFHHHHHHIIIIIIIKK..",
    "..KKHOIFWWWHHHHHHFFFFFFFHHHHHHIOOOOHHKK..",
    "..KKHOIFWWWWFFFFFFFFFFFFFFIIIIIOOOOHHKK..",
    "..KKHOIIFFFFFFFFFFFFFFFFFIIIIIIOOOOHHKK..",
    "..KKHOHOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHKK..",
    "..KKKHWWWWWWWWWWWFFFFFFFFFFFFFFFFFFHKKK..",
    "...KKHIIIIIIIIIIIIIIIIIIIIIIIIIIIIOHKK...",
    "...KKHOIIIIIIIIIIIIIIIIIIIIIIIIIIOOHKK...",
    "...KKHHOOOOOOOOOOOOOOOOOOOOOOOOOOOHHKK...",
    "...KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK...",
    "....KKKKKHOIFFFFFFFFFIIIIIOIIOHHKKKKK....",
    ".....KKKKHOIFFWWWFFFFIIIIIOIIOHHKKKK.....",
    ".......KKHOIFFWWWFFFFIIIIIOIIOHHKK.......",
    ".......KKHOIFFWWWFFFFIIIIIOIIOHHKK.......",
    ".......KKHOIFFWWWFFFFIIIIIOIIOHHKK.......",
    ".......KKHOIFFWWWFFFFIIIIIOIIOHHKK.......",
    ".......KKHOIFFWWWFFFFIIIIIOIIOHHKK.......",
    ".......KKHOIFFWWWFFFFIIIIIOIIOHHKK.......",
    ".......KKHOIFFWWWFFFFIIIIIOIIOHHKK.......",
    ".......KKHOIFFWWWFFFFIIIIIOIIOHHKK.......",
    ".......KKHOIFFWWWFFFFIIIIIOIIOHHKK.......",
    ".......KKHOIFFFFFFFFFIIIIIOIIOHHKK.......",
    "......KKKOOOOOOOOOOOOOOOOOOOOOOOKKK......",
    ".....KKKOWWWWWWWWWFFFFFFFFFFFFFFOKKK.....",
    "....KKKHIIIIIIIIIIIIIIIIIIIIIIIIOHKKK....",
    "....KKHHOIIIIIIIIIIIIIIIIIIIIIIOOHHKK....",
    "...KKKHHHOOOOOOOOOOOOOOOOOOOOOOOHHHKKK...",
    "..KKKHHOOHHHHHHHHHHHHHHHHHHHHHHHOOHHKKK..",
    ".KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKK.",
    "KKKOWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFOKKK",
    "KKHIIWWWWWWIIIIIIIIIIIIIIIIIIFFFFIIIIOHKK",
    "KKHIIWWWWWWIIIIIIIIIIIIIIIIIIFFFFIIIIOHKK",
    "KKHOIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOHKK",
    "KKKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 30, 1, 1);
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
    const t = frame % 48;
    const slide = pulse(t, 6, 15, 21, 33);
    const x = Math.round(8 * slide * (2 - slide));
    paint(rook, x);
    if (t >= 12 && t < 24) span(x - 10 + (t - 12), -8, 6, "W");
    return canvas;
  };
})();
return chessrook_16bit;
},
function(){
const chessbishop_16bit = (() => {
  // チェスのビショップ　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#151329", D: "#201b35", B: "#313359", S: "#485785",
    A: "#859bc8", C: "#ccfaff", W: "#fffefa", n: "#bdffff"
  };

  const bishop = { x: -18, y: -27, rows: [
    "................KKKKK................",
    "...............KKKKKKK...............",
    "..............KKKSSSKKK..............",
    ".............KKKAWWSSKKK.............",
    ".............KKDAWWSSDKK.............",
    ".............KKDAAASSDKK.............",
    "............KKKDDSSSDDKKK............",
    "...........KKKKDDDDDDDKKKK...........",
    ".........KKKKDDBBDDDBDDDKKKK.........",
    "........KKKKDBBBSSSSBBDDDKK..........",
    ".......KKKDDBBBASSSSSBBDKK...K.......",
    ".......KKDDBBBAAASSSSSBKK...KK.......",
    "......KKKDDBBAAAAASSSSKK...KKKK......",
    "......KKDDBBBACCASSSSKK...SDDKK......",
    ".....KKKDDBBACCCASSSKK...SDDDKKK.....",
    ".....KKDDBBACCCASSSSKK..SBDDDDKK.....",
    ".....KKDDBAACCASSSSKKKKSBBBDDDKK.....",
    ".....KKDBSSAAAASSSKKKKSBBBBDDDKK.....",
    ".....KKDDBSAAASSSSKKKSBBBBBDDDKK.....",
    ".....KKDDDSSSSSSSSKKSBBBBBBDDDKK.....",
    ".....KKKDDDSSSSSSSBBBBBBBBDDDKKK.....",
    "......KKDDDSSSSSBBBBBBBBBDDDDKK......",
    "......KKKDDDBBBBBBBBBBBDDDDDKKK......",
    ".......KKDDDDBBBBBBBBBDDDDDDKK.......",
    ".......KKKBBBBBBBBBBBBBBBBBKKK.......",
    "......KKKBAAAAAAAAAAAAAAAAABKKK......",
    "......KKDBSSSSSSSSSSSSSSSSBBDKK......",
    "......KKKDBBBBBBBBBBBBBBBBBDKKK......",
    ".......KKKDDDDDDDDDDDDDDDDDKKK.......",
    "........KKKKKDBSSSSSBDDDKKKKK........",
    ".........KKKDDBSSSSBBDDDKKKK.........",
    "..........KKDDSASSSBBDDDDKK..........",
    ".........KKKDBSASSSBBBDDDKKK.........",
    ".........KKDDBASSSBBBBDDDDKK.........",
    "........KKKDBBASSSBBBBBDDDKKK........",
    "........KKDDBASSSSBBBBBBDDDKK........",
    ".......KKKDBBASSSBBBBBBBDDDKKK.......",
    "......KKKDBBSSSSSBBBBBBBBDDDKK.......",
    ".....KKKDDBBSSSSBBBBBBBBBDDDKKK......",
    ".....KKDBBBBBBBBBBBBBBBBBBBBBKKK.....",
    "....KKKBAAAAAAAAAAAAAAAAAAAAABKKK....",
    "...KKKDBSSSSSSSSSSSSSSSSSSSSBBDKKK...",
    "..KKKDDDBBBBBBBBBBBBBBBBBBBBBDDDKKK..",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK..",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    "KKKBAAACCCCCAAAAAAAAAAAAAAAAAAAAABKKK",
    "KKDSSSSCCCCCSSSSSSSSSSSSSSSSSSSSSBDKK",
    "KKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDKK",
    "KKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKK",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 38, 1, 1);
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
    const t = frame % 52;
    const shift = pulse(t, 3, 14, 22, 40);
    const step = Math.round(6 * shift);
    paint(bishop, step, -step);
    if (t >= 13 && t <= 19) {
      const p = t - 13;
      stroke(2 + p + step, -8 - p - step, 3 + p + step, -9 - p - step, 2, "n");
    }
    return canvas;
  };
})();
return chessbishop_16bit;
}
]);
