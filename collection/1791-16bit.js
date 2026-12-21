window.pixelBatch("1791-16bit",[
function(){
const analogstick_16bit = (() => {
  // アナログスティック　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    A: "#accafa", C: "#def3ff", W: "#ffffff", a: "#12286e",
    b: "#1252ba", c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };

  const socket = { x: -25, y: -12, rows: [
    "...................KKKKKKKKKKK.....................",
    "..............KKKKKKKKKKKKKKKKKKKKK................",
    "...........KKKKKKKKKCCCCCCCCCKKKKKKKKK.............",
    ".........KKKKKKCCCCCCCCCCCCCCCCCCCKKKKKK...........",
    ".......KKKKKCCCCCCCCCCCCCCCCCCCCCCCCCKKKKK.........",
    "......KKKKCCCCCCCCCCCCBBBBBBBCCCCCCCCCCKKKKK.......",
    ".....KKKCCCCCCCCBBBBBBDDDDDDDBBBBBBCCCCCCKKKK......",
    "....KKKCCWWCCBBBDDDDDDDDDDDDDDDDDDDBBBCCCCAKKK.....",
    "...KKKCCWWWBBBDDDDDDDDKKKKKKKDDDDDDDDBBBCCCAKKK....",
    "..KKKCCWWWBDDDDDDKKKKKKKKKKKKKKKKKDDDDDDBCCCAKKK...",
    ".KKKCCWWWBDDDDDKKKKKKKKKKKKKKKKKKKKKDDDDDBBCCAKKK..",
    ".KKCCWWWBDDDDKKKKKKKKKKKKKKKKKKKKKKKKKDDDDBBCCAKKK.",
    ".KKCWWWBDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDBCCAAKK.",
    "KKKWWWBDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDBCAAKK.",
    "KKCWWCBDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDBCCAKKK",
    "KKCCCBDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDBCAAKK",
    "KKCCCBDDDKKKKKKKKKKKKKBBBBBBBKKKKKKKKKKKKKDDDBCAAKK",
    "KKACCBDDDKKKKKKKKBBBBBBBBBBBBBBBBBKKKKKKKKDDDBAAAKK",
    "KKSCCCBDDKKKKKKBBBBBBBBBBBBBBBBBBBBBKKKKKKDDBCAASKK",
    "KKSCWWBDDDKKKBBBBBBBBBBBBBBBBBBBBBBBBBKKKDDDBCAASKK",
    "KKBAWWWWDDKKKBBBBBBBBBBBBBBBBBBBBBBBBBKKKDDBCAAABKK",
    "KKDSAWWWWWDKBBBBBBBBBBBBBBBBBBBBBBBBBBBKDDBBAAASDKK",
    "KKDBSACWWWWDKBBBBBBBBBBBBBBBBBBBBBBBBBKDDBBAAASBDKK",
    "KKKDSSACCWWDDBBBBBBBBBBBBBBBBBBBBBBBBBDDBCAAASSDKKK",
    ".KKDBSSACCCBBBDBBBBBBBBBBBBBBBBBBBBBDBBBCAAASSBDKK.",
    ".KKKDBSSAACCWWWWWWBBBBBBBBBBBBBBBBDBBBCAAAASSBDKKK.",
    "..KKDDBBSSAAWWWWWWBBBBBBBBBBBBBBBBBCCAAAASSBBDDKK..",
    "..KKKDDBBSSSSAACCCCCCCBBBBBBBCCCCCAAAAASSSBBDDKKK..",
    "...KKKDDBBBSSSSSAAAACCCCCCCCCAAAAAASSSSSBBBDDKKK...",
    "....KKKDDBBBBSSSSSSSSAAAAAAAAASSSSSSSSBBBBDDKKK....",
    ".....KKKDDDBBBBBSSSSSSSSSSSSSSSSSSSBBBBBDDDKKK.....",
    "......KKKDDDDBBBBBBBBSSSSSSSSSBBBBBBBBDDDDKKK......",
    ".......KKKKDDDDDBBBBBBBBBBBBBBBBBBBDDDDDKKKK.......",
    "........KKKKKDDDDDDDDDBBBBBBBDDDDDDDDDKKKKK........",
    "..........KKKKKKDDDDDDDDDDDDDDDDDDDKKKKKK..........",
    "............KKKKKKKKKKDDDDDDDKKKKKKKKKK............",
    "...............KKKKKKKKKKKKKKKKKKKKK...............",
    ".....................KKKKKKKKK....................."
  ] };

  const pad = { x: -18, y: -19, rows: [
    ".............KKKKKKKKKK..............",
    ".........KKKKKKKKKKKKKKKKKK..........",
    ".......KKKKKKKnnnnnnndKKKKKKKK.......",
    ".....KKKKKnWWWWWnnnnnnnnndKKKKK......",
    "....KKKKnnnWWWWWnnnnnnnnnnnddKKKK....",
    "...KKKnnnWWnnnnbbbbbbbnnnnnnndKKKK...",
    "..KKKnnnWWWbbbbbbbbbbbbbbbnnnnddKKK..",
    ".KKKnnWWWWbbbbbcccccccbbbbbbnnnddKK..",
    ".KKnnWWWWbbcccccccccccccccbbbbnndKKK.",
    "KKKnWWWbbcccccccdddddcccccccbbbnddKK.",
    "KKnnWWbbccccdddddddddddddccccbbnndKKK",
    "KKnnnbbcccddbbddbbddbbddbbdcccbbnddKK",
    "KKnnnbcccdddnnddnnddnnddnnddcccbnddKK",
    "KKdnnbccdddddddddddddddddddddccbdddKK",
    "KKcnnnccdddddddddddddddddddddccnddbKK",
    "KKcdnnbcddddbbddbbddbbddbbdddcbdddbKK",
    "KKbcdnnbcdddnnddnnddnnddnnddcbdddbbKK",
    "KKbcddnnncdddddddddddddddddcnddddbbKK",
    "KKabcccccnncdddddddddddddcndddddbbaKK",
    "KKKabccccdnnnnncdddddcnnndddddbbbaKKK",
    "KKKabbccddddddnnnnnnnddddddddbbbbaKKK",
    "KKKKabbbcccdddddddddddddddcbbbbbaKKKK",
    ".KKKaaabbbcccccdddddddcccbbbbbaaaKKK.",
    ".KKKKaaabbbbbbcccccccbbbbbbbbaaaKKKK.",
    "..KKKKKaaaabbbbbbbbbbbbbbbaaaaKKKKK..",
    "..KKKKKKaaaaaaabbbbbbbaaaaaaaKKKKKK..",
    "...KKKKKKKKaaaaaaaaaaaaaaaKKKKKKKK...",
    "....KKKKKKKKKKKaaaaaaaKKKKKKKKKKK....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKK.......",
    "..........KKKKKKKKKKKKKKKKK..........",
    "..............KKKKKKKKK.............."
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
    const t = frame % 64;
    const radius = pulse(t, 3, 14, 48, 59);
    const angle = 2 * Math.PI * Math.max(0, Math.min(1, (t - 14) / 34));
    const x = Math.round(7 * radius * Math.cos(angle));
    const y = -6 + Math.round(5 * radius * Math.sin(angle));
    paint(socket);
    for (const [radius, color] of [[7, "K"], [5, "D"]]) {
      for (let j = 0; j <= 12; j++) {
        disk(Math.round(x * j / 12), 5 + Math.round((y - 5) * j / 12), radius, color);
      }
    }
    stroke(-3, 5, x - 3, y, 2, "B");
    paint(pad, x, y);
    return canvas;
  };
})();
return analogstick_16bit;
},
function(){
const leaderboard_16bit = (() => {
  // ランキング　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", j: "#512131",
    H: "#883b20", J: "#ad531d", O: "#d97a12", T: "#f79f2a",
    G: "#ffc523", Y: "#ffed76", I: "#ffe1ab", F: "#fffbd0"
  };

  const silver = { x: -26, y: -2, rows: [
    "...KKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKK..",
    ".KKKBBBBBBBBBBBBBBKKK.",
    "KKKBCCCCCCAAAAAAAABKKK",
    "KKDSSAAAAAAAAAAASSBDKK",
    "KKDSAWWWWWWWWAAAASBDKK",
    "KKDSAWWWWWWWWAAAASBDKK",
    "KKDSACCCCAAAAAAAASBDKK",
    "KKDSACCCCAAAAAAAASBDKK",
    "KKDSACCCCAAAAAAABBBDKK",
    "KKDSACCCCAAAAAAABBBDKK",
    "KKDSACCCCAAAAAAABBBDKK",
    "KKDSACCCCAAAAAAABBBDKK",
    "KKDSACCCCAAAAAAABBBDKK",
    "KKDSACCCCAAAAAAABBBDKK",
    "KKDSACCCCAAAAAAABBBDKK",
    "KKDSACCCCAAAAAAABBBDKK",
    "KKDSACCCCAAAAAAABBBDKK",
    "KKDSACCCCAAAAAAABBBDKK",
    "KKDSAAAAAAAAAAAABBBDKK",
    "KKDSSAAAAAAAAAAABBBDKK",
    "KKDSSSSSSSSSSSSSBBBDKK",
    "KKDSSSSSSSSSSSSSSSBDKK",
    "KKDBSSSSSSSSSSSSSBBDKK",
    "KKKDBBBBBBBBBBBBBBDKKK",
    ".KKKDDDDDDDDDDDDDDKKK.",
    "..KKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKK..."
  ] };

  const gold = { x: -11, y: -9, rows: [
    "...KKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKK..",
    ".KKKOOOOOOOOOOOOOOOKKK.",
    "KKKOIIIIIIIYYYYYYYYOKKK",
    "KKHGFFFFFFFFFFFGGGGOHKK",
    "KKHGFFFFFFFFFFFGGOOOHKK",
    "KKHGYIIGGGGGGGGGGOOOHKK",
    "KKHGYIIGGGGGGGGGGOOOHKK",
    "KKHGYIIGGGGGGGGGGOOOHKK",
    "KKHGYIIGGGGGGGGGGOOOHKK",
    "KKHGYIIGGGGGGGGGGOOOHKK",
    "KKHGYIIGGGGGGGGGGOOOHKK",
    "KKHGYIIGGGGGGGGGGOOOHKK",
    "KKHGYIIGGGGGGGGGGOOOHKK",
    "KKHGYYYGGGGGGGGGGOOOHKK",
    "KKHGYYYGGGGGGGGGGOOOHKK",
    "KKHGYYYGGGGGGGGGGOOOHKK",
    "KKHGYYYGGGGGGGGGGOOOHKK",
    "KKHGYYYGGGGGGGGGGOOOHKK",
    "KKHGYYYGGGGGGGGGGOOOHKK",
    "KKHGYYYGGGGGGGGGGOOOHKK",
    "KKHGYYYGGGGGGGGGGOOOHKK",
    "KKHGYYYGGGGGGGGGGOOOHKK",
    "KKHGYYYGGGGGGGGGGOOOHKK",
    "KKHGYYYGGGGGGGGGGOOOHKK",
    "KKHGYYYGGGGGGGGGGOOOHKK",
    "KKHGYYYGGGGGGGGGGOOOHKK",
    "KKHGGGGGGGGGGGGGGOOOHKK",
    "KKHGGGGGTTTTTTTTGOOOHKK",
    "KKHGGGGGTTTTTTTTGOOOHKK",
    "KKHOGGGGTTTTTTTTGGOOHKK",
    "KKKHOOOOOOOOOOOOOOOHKKK",
    ".KKKHHHHHHHHHHHHHHHKKK.",
    "..KKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKK..."
  ] };

  const bronze = { x: 5, y: 4, rows: [
    "...KKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKK..",
    ".KKKHHHHHHHHHHHHHHKKK.",
    "KKKHTTTTTTOOOOOOOOHKKK",
    "KKjJJJTIIIIIIIIIJJHjKK",
    "KKjJJOTIIIIIIIIIOJHjKK",
    "KKjJJOTTTTOOOOOOOHHjKK",
    "KKjJJOTTTTOOOOOOOHHjKK",
    "KKjJJOTTTTOOOOOOOHHjKK",
    "KKjJJOTTTTOOOOOOOHHjKK",
    "KKjJJOTTTTOOOOOOOHHjKK",
    "KKjJJOTTTTOOOOOOOHHjKK",
    "KKjJJOTTTTOOOOOOOHHjKK",
    "KKjJJOTTTTOOOOOOOHHjKK",
    "KKjJJOTTTTOOOOOOOHHjKK",
    "KKjJJJOOOOOOOOOOJHHjKK",
    "KKjJJJJJJJJJJJJJJHHjKK",
    "KKjHJJJJJJJJJJJJJHHjKK",
    "KKKjHHHHHHHHHHHHHHjKKK",
    ".KKKjjjjjjjjjjjjjjKKK.",
    "..KKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKK..."
  ] };

  const star = { x: -12, y: -10, rows: [
    "............K...........",
    "...........KOK..........",
    "..........KHYOK.........",
    "..........KOYGK.........",
    ".........KHYYGOK........",
    "........KHOWWGGK........",
    ".....KKKKHWWWYGOKKK.....",
    ".KKKKHOOOOWWYYGGOOOKKKK.",
    "KHOYYFFFYWWWYYGGGYYYGOOK",
    ".KHOYFFFYWWYYYYYYYYGOOK.",
    "..KHOOYYYYYYYYYYYGGOHK..",
    "...KHHOOYYYYYYYGGOOHK...",
    "....KHHOYYYYYGGGOHHK....",
    ".....KHYYYYGGGGGOHK.....",
    ".....KHYYYGGGGGGGHK.....",
    ".....KYYYGGOOGGGGOK.....",
    ".....KYGGOOOHOOGGOK.....",
    "....KHOOOOHHHHHOOOHK....",
    "....KHOOHHHKKHHHHOHK....",
    "....KHHHHKK..KKHHHHK....",
    "....KHHKK......KKHHK....",
    ".....KK..........KK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 39, 1, 1);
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
    const grow = pulse(t, 0, 11, 35, 53);
    const central = pulse(t, 4, 16, 36, 55);
    stretch(silver, 0, 24, 1, .73 + .27 * grow);
    stretch(bronze, 0, 24, 1, .74 + .26 * grow);
    stretch(gold, 0, 24, 1, .72 + .28 * central);
    const y = -13 - Math.round(6 * central + 4 * pulse(t, 10, 16, 17, 22) + 2 * pulse(t, 21, 25, 26, 30));
    paint(star, 0, y);
    if (t > 12 && t < 21) shine(-3, y - 3, Math.min(t - 12, 21 - t, 2));
    return canvas;
  };
})();
return leaderboard_16bit;
},
function(){
const crouch_16bit = (() => {
  // しゃがむ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", W: "#ffffff", a: "#12286e",
    b: "#1252ba", c: "#108cf1", d: "#40cdff"
  };

  const head = { x: -10, y: -10, rows: [
    "......KKKKKKKK.......",
    "....KKKKKKKKKKKK.....",
    "...KKKKcccccbKKKK....",
    "..KKKccdddccccbKKK...",
    ".KKKcdddddddcccbKKK..",
    ".KKccdddddddccccbKKK.",
    ".KKcddWWWWdddcccbbKK.",
    "KKKccdWWWWddccccbbKK.",
    "KKcccdddddddcccccbKKK",
    "KKaccccdddccccccbbaKK",
    "KKacccccccccccccbbaKK",
    "KKacccccccccccccbbaKK",
    "KKKbcccccccccccbbbKKK",
    ".KKabcccccccccbbbaKK.",
    ".KKaabbcccccbbbbaaKK.",
    ".KKKaabbbbbbbbbaaKKK.",
    "..KKKaaabbbbbaaaKKK..",
    "...KKKaaaaaaaaaKKK...",
    "....KKKKKaaaKKKKK....",
    ".....KKKKKKKKKKK.....",
    "........KKKKK........"
  ] };

  const foot = { x: -6, y: -5, rows: [
    "...KKKKKKKKKK...",
    "..KKKKKKKKKKKK..",
    ".KKKabbbbbbaKKK.",
    "KKKabccccccbaKKK",
    "KKabbccccccbbaKK",
    "KKDabbbbbbbbaDKK",
    "KKKDabbbbbbaDKKK",
    ".KKKDDDDDDDDKKK.",
    "..KKKKKKKKKKKK..",
    "...KKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 36, 1, 1);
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
    const squat = pulse(t, 3, 18, 31, 47);
    const hipX = -4 - Math.round(8 * squat);
    const hipY = 3 + Math.round(10 * squat);
    const shoulderX = -1 + Math.round(squat * 1);
    const shoulderY = -10 + Math.round(15 * squat);
    const hx = 2 + Math.round(6 * squat);
    const hy = -19 + Math.round(14 * squat);
    function limb(x, y, u, v, size, core, rim) {
      const steps = Math.max(Math.abs(u - x), Math.abs(v - y), 1);
      for (const [radius, color] of [[size + 2, "K"], [size, core]]) {
        for (let i = 0; i <= steps; i++) {
          disk(x + Math.round((u - x) * i / steps), y + Math.round((v - y) * i / steps), radius, color);
        }
      }
      stroke(x - 1, y - 1, u - 1, v - 1, 2, rim);
    }
    for (const side of [1, -1]) {
      const footX = side === 1 ? 8 : -10;
      const kneeX = (side === 1 ? 4 : -7) + Math.round(10 * squat);
      const kneeY = 12 + Math.round(squat);
      const core = side > 0 ? "b" : "c";
      const light = side > 0 ? "c" : "d";
      limb(kneeX, kneeY, footX, 21, 3, core, light);
      limb(hipX, hipY, kneeX, kneeY, 4, core, light);
      disk(kneeX, kneeY + 2, 3, core);
      paint(foot, footX, 23);
    }
    limb(hipX, hipY, shoulderX, shoulderY, 5, "c", "d");
    disk(hipX, hipY, 4, "c");
    paint(head, hx, hy);
    const elbowX = -6 + Math.round(squat * 11);
    const elbowY = -4 + Math.round(squat * 14);
    limb(shoulderX, shoulderY, elbowX, elbowY, 3, "b", "c");
    limb(elbowX, elbowY, elbowX + 10, elbowY + 3, 3, "c", "d");
    disk(elbowX + 1, elbowY, 3, "c");
    span(elbowX, elbowY - 1, 4, "d");
    return canvas;
  };
})();
return crouch_16bit;
},
function(){
const sleepstatus_16bit = (() => {
  // 睡眠状態　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", C: "#def3ff", W: "#ffffff", P: "#ff8a79",
    j: "#492134", H: "#773520", O: "#ec8215", G: "#ffb91e",
    Y: "#ffe55c", I: "#fff49d", a: "#12286e", b: "#1252ba",
    c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };

  const face = { x: -24, y: -24, rows: [
    "...................KKKKKKKKKK....................",
    "...............KKKKKKKKKKKKKKKKKK................",
    ".............KKKKKKKGGGGGGGOKKKKKKK..............",
    "...........KKKKKGGYYYYYYYGGGGGGOKKKKK............",
    ".........KKKKKYYYYYYYYYYYYYYYGGGGOKKKKK..........",
    "........KKKKYYYYYYYYYYYYYYYYYYYGGGGOKKKK.........",
    ".......KKKYYYYYYYYYYYYYYYYYYYYYYYGGGOOKKK........",
    "......KKKYYYYYIIYYYYYYYYYYYYYYYYYYGGGGOKKK.......",
    ".....KKKYYYIIIWWYYYYYYYYYYYYYYYYYYYGGGGOKKK......",
    "....KKKYYIIIIWWWYYYYYYYYYYYYYYYYYYYYGGGGOKKK.....",
    "...KKKYYIIIIWWWYYYYYYYYYYYYYYYYYYYYYYGGGGOKKK....",
    "...KKYYIIIIWWWYYYYYYYYYYYYYYYYYYYYYYYYGGGOOKKK...",
    "..KKKYYIIIWWWYYYYYYYYYYYYYYYYYYYYYYYYYGGGGOOKK...",
    "..KKYYYIIWWWYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGOKKK..",
    "..KKYYYYIWWYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGOOKK..",
    ".KKKYYYYYIYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGOOKK..",
    ".KKYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGOKKK.",
    ".KKYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGOOKK.",
    "KKKYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGOOKK.",
    "KKGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGOKKK",
    "KKGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGOOKK",
    "KKGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGOOKK",
    "KKGGYYYYYYYKKYYYYYYYKKYYYYYYKKYYYYYYYKKGGGGGGOOKK",
    "KKGGYYYYYYYKKKYYYYYKKKYYYYYYKKKYYYYYKKKGGGGGGOOKK",
    "KKGGGYYYYYYYKKKKKKKKKYYYYYYYYKKKKKKKKKGGGGGGGOOKK",
    "KKGGGYYYYYYYYKKKKKKKYYYYYYYYYYKKKKKKKYGGGGGGGOOKK",
    "KKOGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGOOOKK",
    "KKHGGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGOOHKK",
    "KKKGGGGGYPPPPPYYYYYYYYYOOYYYYYYYYYYPPPPPGGGGOOKKK",
    ".KKOGGGGPPPPPPPYYYYYYYYOOHHYYYYYYYPPPPPPPGGOOOKK.",
    ".KKHGGGGGPPPPPYYYYYYYYYYOOYYYYYYYGGPPPPPGGGOOHKK.",
    ".KKHGGGGGGGGYYYYYYYYYYYYYYYYYYYGGGGGGGGGGGGOOHKK.",
    ".KKKOGGGGGGGGGYYYYYYYYYYYYYYYGGGGGGGGGGGGGOOOKKK.",
    "..KKHOGGGGGGGGGGGGYYYYYHjHGGGGGGGGGGGGGGGOOOHKK..",
    "..KKKOGGGGGGGGGGGGGGGGHjjjHGGGGGGGGGGGGGGOOOKKK..",
    "...KKHOGGGGGGGGGGGGGGHjjjjjHGGGGGGGGGGGGOOOHKK...",
    "...KKKHOGGGGGGGGGGGGGHHjjjHHGGGGGGGGGGGOOOHKKK...",
    "....KKHHOGGGGGGGGGGGGHHPPPHHGGGGGGGGGGOOOHHKK....",
    "....KKKHHOOGGGGGGGGGGGHHHHHGGGGGGGGGOOOOHHKKK....",
    ".....KKKHHOOGGGGGGGGGGGHHHGGGGGGGGGOOOOHHKKK.....",
    "......KKKHHOOOGGGGGGGGGGGGGGGGGGGOOOOOHHKKK......",
    ".......KKKHHHOOOGGGGGGGGGGGGGGGOOOOOHHHKKK.......",
    "........KKKHHHHOOOOOGGGGGGGOOOOOOOHHHHKKK........",
    ".........KKKKHHHHOOOOOOOOOOOOOOOHHHHKKKK.........",
    "..........KKKKKHHHHHHOOOOOOOHHHHHHKKKKK..........",
    "............KKKKKHHHHHHHHHHHHHHHKKKKK............",
    "..............KKKKKKKHHHHHHHKKKKKKK..............",
    "................KKKKKKKKKKKKKKKKK................",
    "....................KKKKKKKKK...................."
  ] };

  const bubble = { x: 0, y: -10, rows: [
    "............KKKKK........",
    "........KKKKbcccbKK......",
    ".......KaaccdddccccKK....",
    "......KabddnnnddddccbK...",
    "......KbdnnWnnnndddccbK..",
    ".....KadnnWWWnnnndddccK..",
    "....KabdnWWWWWnnndddccbK.",
    "....KabnnnWWWnnnnnddccbK.",
    "....KbdnnnnWnnnnnndddccbK",
    "....KbdnnnnnnnnnnndddccbK",
    "....KbddnnnnnnnnnddddccbK",
    "....KbbdnnnnnnnnndddccbbK",
    "...KabdddnnnnnnnddddccbbK",
    "..KadddddddnnnddddddCCbaK",
    "..KddddddddddddddddCCCbK.",
    ".KdddddddddddddddCCCCbK..",
    "KaaadddddddddddcCCCCbbK..",
    ".KKaaaaabbbbbcccCCbbbK...",
    "...KKKKaaabbbbbbbbbaK....",
    ".......KKKKKbbbbbKKK.....",
    "............KKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 30, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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
    paint(face);
    const breathe = pulse(t, 0, 15, 19, 39);
    const swell = .44 + .35 * breathe;
    stretch(bubble, 1, 6, swell, swell, 1 + Math.round(4 * breathe), 3 + Math.round(breathe * 2));
    stroke(2, 5, 6 + Math.round(3 * breathe), 8, 3, "b");
    stroke(2, 5, 6 + Math.round(3 * breathe), 8, 1, "n");
    if (breathe > .56) {
      const y = 12 + Math.round(breathe);
      span(-1, y, 3, "P");
    }
    return canvas;
  };
})();
return sleepstatus_16bit;
},
function(){
const vibrate_16bit = (() => {
  // バイブレーション　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    A: "#accafa", C: "#def3ff", W: "#ffffff", a: "#12286e",
    b: "#1252ba", c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };

  const phone = { x: -14, y: -23, rows: [
    ".....KKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKK....",
    "...KKKDDDDDDDDDDDDDDDDDKKK...",
    "..KKKDAAAAAAAAASSSSSSSSDKKK..",
    ".KKKDBBBBBAAAAAAAABBABBDDKKK.",
    "KKKDBBKKKKKKKKKKKKKKKKKBDDKKK",
    "KKKBBKaaaaaaaaaaaaaaaaaKBDKKK",
    "KKKBKnnnnWnnnddddddddccaKDKKK",
    "KKKBKnnnWnnnddddddddcccaKDKKK",
    "KKKBKnnWnnnddddddddccccaKDKKK",
    "KKKBKnWnnnnddddddddccccaKDKKK",
    "KKKBKnnnnnddddddddcccccaKDKKK",
    "KKKBKnnnnddddddddccccccaKDKKK",
    "KKKBKnnnddddddddcccccccaKDKKK",
    "KKKBKnnndddddddccccccccaKDKKK",
    "KKKBKnnddddddddccccccccaKDKKK",
    "KKKBKnddddddddcccccccccaKDKKK",
    "KKKBKddddddddccccccccccaKDKKK",
    "KKKBKdddddddcccccccccccaKDKKK",
    "KKKBKdddddddccccccccccbaKDKKK",
    "KKKBKddddddccccccccccbbaKDKKK",
    "KKKBKdddddcccccccccccbbaKDKKK",
    "KKKBKddddcccccccccccbbbaKDKKK",
    "KKKBKdddcccccccccccbbbbaKDKKK",
    "KKKBKdddccccccccccbbbccaKDKKK",
    "KKKBKddcccccccccccbbcccaKDKKK",
    "KKKBKdcccccccccccbbbccbaKDKKK",
    "KKKBKcccccccccccbbbcccbaKDKKK",
    "KKKBKccccccccccbbbcccbbaKDKKK",
    "KKKBKcccccccccbbbcccbbbaKDKKK",
    "KKKBKcccccccccbbbccbbbbaKDKKK",
    "KKKBKccccccccbbbcccbbbbaKDKKK",
    "KKKBKcccccccbbbcccbbbbbaKDKKK",
    "KKKBKccccccbbbcccbbbbbbaKDKKK",
    "KKKBKccccccbbbccbbbbbbbaKDKKK",
    "KKKBKcccccbbbcccbbbbbbbaKDKKK",
    "KKKBKccccbbbcccbbbbbbbaaKDKKK",
    "KKKBKKaaaaaaccaaaaaaaaaKKDKKK",
    "KKKBBKKKKKKKKKKKKKKKKKKKBDKKK",
    "KKKBBBKKKKKKKKSKKKKKKKKBBDKKK",
    "KKKDBBBBBBBBBCCCBBBBBBBBDDKKK",
    "KKKKDBBBBBBBSCCCSBBBBBBDDKKKK",
    ".KKKKDBBBBBBBSSSBBBBBBDDKKKK.",
    "..KKKKDDDDDDDDSDDDDDDDDKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKK....."
  ] };

  const pulseOne = { x: 14, y: -8, rows: [
    ".KKKK..",
    "KbbbbK.",
    "KbddbK.",
    "KbbdbK.",
    ".KbdbbK",
    ".KbddbK",
    ".KbbdbK",
    "..KbdbK",
    "..KbdbK",
    "..KbdbK",
    ".KbbdbK",
    ".KbddbK",
    ".KbdbbK",
    "KbbdbK.",
    "KbddbK.",
    "KbbbbK.",
    ".KKKK.."
  ] };

  const pulseTwo = { x: 21, y: -14, rows: [
    ".KKK....",
    "KbbbK...",
    "KbnbK...",
    "KbnbbK..",
    "KbnnbK..",
    "KbbnbbK.",
    ".KbnnbK.",
    ".KbbnbK.",
    "..KbnbK.",
    "..KbnbbK",
    "..KbbnbK",
    "...KbnbK",
    "...KbnbK",
    "...KbnbK",
    "...KbnbK",
    "...KbnbK",
    "...KbnbK",
    "...KbnbK",
    "..KbbnbK",
    "..KbnbbK",
    "..KbnbK.",
    ".KbbnbK.",
    ".KbnnbK.",
    "KbbnbbK.",
    "KbnnbK..",
    "KbnbbK..",
    "KbnbK...",
    "KbbbK...",
    ".KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 35, 1, 1);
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
    const t = frame % 40;
    const level = pulse(t, 0, 5, 7, 12) + pulse(t, 14, 19, 22, 27);
    const shake = Math.round(1.1 * level * Math.sin(t * Math.PI * .75));
    for (const [wave, offset] of [[pulseOne, 1], [pulseTwo, 1]]) {
      wave.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = wave.x + i + Math.round(level * offset);
          const c = row[i];
          for (const side of [-1, 1]) dot(side * x, j + wave.y, c);
        }
      });
    }
    stretch(phone, 0, 0, .86, 1, shake);
    return canvas;
  };
})();
return vibrate_16bit;
},
function(){
const notificationsoff_16bit = (() => {
  // 通知オフ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    A: "#accafa", C: "#def3ff", W: "#ffffff", M: "#871742",
    E: "#c31838", R: "#fa3447", P: "#ff8a79"
  };

  const bell = { x: -23, y: -25, rows: [
    ".....................KKKKK.....................",
    "...................KKKKKKKKK...................",
    "..................KKKKSSSKKKK..................",
    ".................KKKSSWWSSSKKK.................",
    ".................KKSWW...SSSKK.................",
    "................KKKWW.....SSKKK................",
    "................KKSWK.....KSSKK................",
    "...............KKKSSKK...KKSSKKK...............",
    "..............KKKKDDKKKKKKKDDKKKK..............",
    "............KKKKDDDBBKKKKKBBDDDKKKK............",
    "...........KKKKDDBSSSAKKKSSSSBDDKKKK...........",
    "..........KKKDDBBSACCCCCCCSSSSBBDDKKK..........",
    "..........KKDBBSACCCCCCCCCCASSSBBBDKKK.........",
    ".........KKKDBSACCWWWCCCCCCASSSSBBBDKK.........",
    ".........KKDBSSACWWWWCCCCCAAASSSSBBDKKK........",
    "........KKKDBSACCWWWWCCCCCAAASSSSSBBDKK........",
    "........KKDBSSCCWWWWCCCCCCAAASSSSSBBDKKK.......",
    ".......KKKDBSACWWWWWCCCCCAAAASSSSSBBDDKK.......",
    ".......KKDBSSCCWWWWCCCCCCAAAAASSSSBBBDKK.......",
    ".......KKDBSACWWWWCCCCCCAAAAAASSSSBBBDKK.......",
    ".......KKDBSACWWWWCCCCCCAAAAAASSSSBBBDKK.......",
    ".......KKDBSACWWWCCCCCCCAAAAAASSSSBBBDKK.......",
    ".......KKDBSACCCCCCCCCCCAAAAAASSSSBBBDKK.......",
    "......KKKDBSACCCCCCCCCCAAAAAAASSSSBBBDKKK......",
    "......KKDBBSAWWWCCCCCCCAAAAAAASSSSBBBDDKK......",
    "......KKDBBSAWWWCCCCCCCAAAAAAASSSSSBBBDKK......",
    "......KKDBBSAWWWCCCCCCCAAAAAAASSSSSBBBDKK......",
    "......KKDBBSAWWWCCCCCCCAAAAAAASSSSSBBBDKK......",
    "......KKDBBSCCCCCCCCCCAAAAAAAASSSSSBBBDKK......",
    ".....KKKDBBACCCCCCCCCCAAAAAAAASSSSSBBBDKKK.....",
    ".....KKDBBACCCCCCCCCCCAAAAAAAASSSSSSBBDDKK.....",
    "...KKKKDBSACCCCCCCCAAAAAAAAAAAASSSSSBBBDKKKK...",
    "..KKKKDBBACCCAAAAAAAAAAAAAAAAAAASSSSSBBBDKKKK..",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    "KKKBWWWWWWWWWWWWWWWAAAAAAAAAAAAAAAAAAAAAAAABKKK",
    "KKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDKK",
    "KKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDKK",
    "KKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKK",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK",
    ".KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    ".KKKKKKKKKKKKKKKDSSSSSSSSSSSBBDKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKDSSSSSSSSSSSBBDKKKKKKKKKKKKKK..",
    "..............KKDBSSSSSSSSSBBBDKK..............",
    "..............KKKDBSSSSSSSBBBDKKK..............",
    "...............KKDDBSSSSSBBBDDKK...............",
    "...............KKKDDBBBBBBBDDKKK...............",
    "................KKKDDBBBBBDDKKK................",
    ".................KKKDDDDDDDKKK.................",
    "..................KKKKDDDKKKK..................",
    "...................KKKKKKKKK...................",
    ".....................KKKKK....................."
  ] };

  const line = { x: -22, y: -22, rows: [
    ".KKKKKKK.....................................",
    "KKKKKKKKK....................................",
    "KKEWWWMKKK...................................",
    "KKEWWWPMKKK..................................",
    "KKERRPPPMKKK.................................",
    "KKEERRPPPMKKK................................",
    "KKMEERRPPPMKKK...............................",
    "KKKMEERRPPPMKKK..............................",
    ".KKKMEERRPPPMKKK.............................",
    "..KKKMEERRPPPMKKK............................",
    "...KKKMEERRPPPMKKK...........................",
    "....KKKMEERRPPPMKKK..........................",
    ".....KKKMEERRPPPMKKK.........................",
    "......KKKMEERRPPPMKKK........................",
    ".......KKKMEERRPPPMKKK.......................",
    "........KKKMEERRPPPMKKK......................",
    ".........KKKMEERRPPPMKKK.....................",
    "..........KKKMEERRPPPMKKK....................",
    "...........KKKMEERRPPPMKKK...................",
    "............KKKMEERRPPPMKKK..................",
    ".............KKKMEERRPPPMKKK.................",
    "..............KKKMEERRPPPMKKK................",
    "...............KKKMEERRPPPMKKK...............",
    "................KKKMEERRPPPMKKK..............",
    ".................KKKMEERRPPPMKKK.............",
    "..................KKKMEERRPPPMKKK............",
    "...................KKKMEERRPPPMKKK...........",
    "....................KKKMEERRPPPMKKK..........",
    ".....................KKKMEERRPPPMKKK.........",
    "......................KKKMEERRPPPMKKK........",
    ".......................KKKMEERRPPPMKKK.......",
    "........................KKKMEERRPPPMKKK......",
    ".........................KKKMEERRPPPMKKK.....",
    "..........................KKKMEERRPPPMKKK....",
    "...........................KKKMEERRPPPMKKK...",
    "............................KKKMEERRPPPMKKK..",
    ".............................KKKMEERRPPPMKKK.",
    "..............................KKKMEERRPPPMKKK",
    "...............................KKKMEERRPPPMKK",
    "................................KKKMEERRPPMKK",
    ".................................KKKMEERRRMKK",
    "..................................KKKMEEEEMKK",
    "...................................KKKMMMMMKK",
    "....................................KKKKKKKKK",
    ".....................................KKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 32, 1, 1);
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
    const t = frame % 44;
    const ring = t < 12 ? Math.sin(t * Math.PI / 5) * (1 - t / 13) : 0;
    tilt(bell, 0, -16, .11 * ring);
    const block = pulse(t, 2, 13, 31, 42);
    const scale = .77 + .23 * block;
    stretch(line, 0, 0, scale, scale, 0, 1);
    return canvas;
  };
})();
return notificationsoff_16bit;
},
function(){
const unlink_16bit = (() => {
  // リンク解除　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    A: "#accafa", C: "#def3ff", W: "#ffffff", H: "#773520",
    O: "#e67926", Y: "#fff18b"
  };

  const link = { x: -5, y: -26, rows: [
    "...............KKKKK............",
    ".............KKDDDDDKKK.........",
    "...........KKDDAAAAADDDK........",
    "..........KDDAAAWWWAAAADK.......",
    ".........KDAAAWWAAAWWWAADK......",
    "........KDAAWWAAAAAAAAWAADK.....",
    ".......KDAAWAAAAAAAAAAAWAADK....",
    "......KDAAWAAAAAABAAAAAAWAADK...",
    ".....KDAAWAAAAABBBBBBAAAAAAADK..",
    "....KDAAWAAAABBBBDBBBBAAAAAABDK.",
    "...KDAAWAAAABBBDDKDDDBBAAAAABDK.",
    "..KDBBBAAAABBDDKK.KKKDBAAAAAADK.",
    ".KDBBSBBAABBDKK.....KDBAAAAAABDK",
    "KDBBSSSBBBBDK.......KDBCCCAAABDK",
    "KDBSSSSSBBDK.........KDCCCAAABDK",
    "KDBBSSSBBDK..........KDCCCAAABDK",
    ".KDBBSBBDK..........KDCCCCAAABDK",
    "..KDBBBDK...........KDCCCCAABBDK",
    "...KDDDK...........KDCCCCAAABDK.",
    "....KKK...........KDCCCCCAABBDK.",
    ".................KDCCCCCAABBDK..",
    "................KDACCCCAABBDK...",
    "...............KDACCCCAABBDK....",
    "..............KDACCCCCABBDK.....",
    ".............KDBBBCCCABBDK......",
    "............KDBBSBBCABBDK.......",
    "...........KDBBSSSBBBBDK........",
    "...........KDBSSSSSBBDK.........",
    "...........KDBBSSSBBDK..........",
    "............KDBBSBBDK...........",
    ".............KDBBBDK............",
    "..............KDDDK.............",
    "...............KKK.............."
  ] };

  const partner = { x: -26, y: -6, rows: [
    "..............KKK...............",
    ".............KDDDK..............",
    "............KDBBBDK.............",
    "...........KDBBCBBDK............",
    "..........KDBBCCCBBDK...........",
    ".........KDWBCCCCCBDK...........",
    "........KDWWBBCCCBBDK...........",
    ".......KDWWWWBBCBBDK............",
    "......KDWWWWWABBBDK.............",
    ".....KDWWWWWAABBDK..............",
    "....KDWWWWWAABBDK...............",
    "...KDWWWWWAABBDK................",
    "..KDWWWWWAABBDK.................",
    ".KDWWWWWAABBDK...........KKK....",
    ".KDWWWWAABBDK...........KDDDK...",
    "KDBWWWAAABDK...........KDBBBDK..",
    "KDWWWWAABBDK..........KDBBCBBDK.",
    "KDWWWWAABDK..........KDBBCCCBBDK",
    "KDWWWAAAADK.........KDABCCCCCBDK",
    "KDWWWAAAABDK.......KDAABBCCCBBDK",
    "KDWWWAAAABDK.....KKDAAACBBCBBDK.",
    ".KDBAAAAAADKKK.KKDDAAACAABBBDK..",
    ".KDBAAACAAADDDKDDAAAACAAABBDK...",
    ".KDBBAAACAAAAADAAAAACAAABBDK....",
    "..KDBBAAACAAAAAAAACCAAABBDK.....",
    "...KDBBAAACCCAAACCAAAABBDK......",
    "....KDBBAAAAACCCAAAAABBDK.......",
    ".....KDBBAAAAAAAAAABBBDK........",
    "......KDBBBBAAAAABBBBDK.........",
    ".......KDBBBBBBBBBBDDK..........",
    "........KDDDBBBBBDDKK...........",
    ".........KKKDDDDDKK.............",
    "............KKKKK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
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
    const t = frame % 48;
    const release = pulse(t, 3, 11, 20, 37);
    const gap = Math.round(2 * release) - 1;
    paint(link, gap, -gap);
    paint(partner, -gap, gap);
    const burst = pulse(t, 6, 10, 14, 21);
    if (burst) {
      for (const [x, y] of [[-8, -6], [-5, 5], [6, 8]]) {
        const length = Math.round(1 + burst);
        const ox = Math.round(x * .59), oy = Math.round(y * .59);
        const ex = Math.round(x * (burst * .72 + .6)), ey = Math.round(y * (burst * .72 + .6));
        stroke(ox, oy, ex, ey, length + 2, "H");
        stroke(ox, oy, ex, ey, length, "O");
        stroke(ox, oy, ex, ey, 1, "Y");
      }
    }
    return canvas;
  };
})();
return unlink_16bit;
},
function(){
const lasso_16bit = (() => {
  // 投げなわ選択　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", B: "#4b5b91", A: "#accafa", W: "#ffffff",
    a: "#12286e", b: "#1252ba", c: "#108cf1", d: "#40cdff"
  };

  const loop = { x: -26, y: -22, rows: [
    "....................KKKKKKK...........................",
    "...............KKKKKbbbbbbbKK.........................",
    ".............KKbbbbbcdddddcbbKK.......................",
    "...........KKbbcdddddcccccddcbbKKK....................",
    ".........KKbbcddccccccccccccddcbbbKKKK................",
    ".......KKbbcddccccccccbbbcccccdddcbbbbKKKKK...........",
    "......KbbcddcccccbbbbbaaabbccccccddddcbbbbbKKKK.......",
    ".....KbcddcccccbbaaaaaaaaaabbccccccccdddddcbbbbK......",
    "....KbcdcccccbbaaaaaaaKKKaaaabbbccccccccccddddcbK.....",
    "...KabcdcccbbaaaaKKKKK...KKaaaaabbbbccccccccccdcbK....",
    "...KbcdccbbaaaaKK..........KKaaaaaaabbbbbccccccdcbK...",
    "..KabcdccbaaaKK..............KKKaaaaaaaaabbbbcccdcbK..",
    "..KbcdccbaaKK...................KKKKaaaaaaaaabccdcbaK.",
    ".KabcdccbaK.........................KKKKKaaaaabcdcbaK.",
    ".KbcdccbaaK..............................KKKKabccdcbK.",
    "KabcdccbaK..................................KabccdcbaK",
    "KabcdcbaaK..................................KaabcdcbaK",
    "KabcdcbaK....................................KabcdcbaK",
    "KabcdcbaK....................................KbcdccbaK",
    "KabcdcbaK...................................KabcdccbaK",
    "KabcdcbaK...................................KabcdcbaaK",
    "KabcdcbaK...................................KbcdccbaK.",
    "KabccdcbK..................................KbbcdccbaK.",
    "KabcccdcbK...............................KKbcddccbaaK.",
    "KaabccdcbaK.......................KKKKKKKbbcdccccbaK..",
    ".KaabccdcbbKK....................KbbbbbbbcddccccbaaK..",
    "..KabcccddcbbKKK................KbcdddddddccccbbaaK...",
    "..KaabccccddcbbbKK.............KbcdccccccccccbaaaK....",
    "...KaabcccccdddcbbK...........KbcdcccccccccbbaaaK.....",
    "....KaabbccccccddcbK.........KbcdcccbbbbbbbaaaKK......",
    ".....KaaabbcccccccbaK.......KbcdcccbaaaaaaaaaK........",
    "......KaaaabbbccccbaK......KabcdccbaaaaaaaaKK.KKK.....",
    ".......KKaaaaabbbbaaK......KabccdcbaKKKKKKK..KbbbK....",
    ".........KKaaaaaaaaK.......KabccdcbaK......KKbcdcbK...",
    "...........KKKaaaaK........KaabcdcbbKK..KKKbbcdccbaK..",
    "..............KKKK..........KabccddcbbKKbbbcddcccbaK..",
    "............................KabccccddcbbcdddccccbaaK..",
    "............................KaabcccccddddccccccbaaK...",
    ".............................KaabbcccccccccccbbaaK....",
    "..............................KaaabbccccccbbbaaaK.....",
    "...............................KaaaabbbbbbaaaaaK......",
    "................................KKaaaaaaaaaaaKK.......",
    "..................................KKaaaaaaKKK.........",
    "....................................KKKKKK............"
  ] };

  const knot = { x: -16, y: 1, rows: [
    "....................KKKK......",
    "..................KKaaaaK.....",
    "...............KKKaaddddaK....",
    ".............KKaaadddWWddaK...",
    "...KKKKK...KKaabdddWWWWddbaK..",
    "..KaaaaaKKKaabdddWWWWWddddbaK.",
    ".KabdddddaabdddddWWWbbddddbbaK",
    "KabbddddddddddddddbbbbbdddbbaK",
    "KabbddddddddddddbbbbaaadddbbaK",
    "KabbbbbdddddddddbaaaKKadddbbaK",
    ".KabbbbbbbbddddddddddKddddbbaK",
    "..KaaabbbbbdddddddddddddddbbaK",
    "...KKKaaaabbbbdddddddddddbbbaK",
    "......KKKKabbbbbbbbdddddbbbaK.",
    "..........KaabbbbbbbbbbbbbaK..",
    "...........KKaabbbbbbbbbbaK...",
    ".............KKaaaabbbbbaK....",
    "...............KKKKaaaaaK.....",
    "...................KKKKK......"
  ] };

  const end = { x: 17, y: 9, rows: [
    "...KKK...",
    "..KAABK..",
    ".KWWWABK.",
    "KAWWWAABK",
    "KBAAAABBK",
    "KBBAABBBK",
    ".KBBBBBK.",
    "..KBBBK..",
    "...KKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 34, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(loop);
    paint(knot);
    paint(end);
    const points = [[-14, 0], [-15, -4], [-12, -8], [-7, -10], [-2, -10], [6, -7], [13, -6], [15, -3], [10, -1], [4, 0], [-3, 2], [-9, 2], [-14, 0]];
    const reveal = pulse(t, 0, 12, 35, 47);
    for (let i = 0; i < points.length - 1; i++) {
      if (reveal * 12 < i + 1) break;
      const [x, y] = points[i], [u, v] = points[i + 1];
      const start = (t % 8) / 8;
      const a = Math.round(x + (u - x) * start);
      const b = Math.round(y + (v - y) * start);
      stroke(a, b, a + 1, b, 3, "b");
      span(a, b, 2, "W");
    }
    return canvas;
  };
})();
return lasso_16bit;
},
function(){
const indent_16bit = (() => {
  // インデント　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    A: "#accafa", C: "#def3ff", W: "#ffffff", a: "#12286e",
    b: "#1252ba", c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };

  const bounds = { x: -25, y: -24, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    "KKKBCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAABKKK",
    "KKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDKK",
    "KKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKK",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const row = { x: -5, y: -4, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBDKKK",
    "KKDCCCCCCCCCAAAAAAAAAAAAAAAADKK",
    "KKDBSSSSSSSSSSSSSSSSSSSSSSBBDKK",
    "KKDDBBBBBBBBBBBBBBBBBBBBBBBDDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const marker = { x: -25, y: -12, rows: [
    "...KKK...............",
    "..KKKKKK.............",
    ".KKKaKKKK............",
    "KKKbaaaKKKK..........",
    "KKacnnaaKKKK.........",
    "KKacWWnnaaKKKK.......",
    "KKacWWnnnnaKKKKK.....",
    "KKacdddnnnnaaKKKK....",
    "KKaccddddnncbaaKKKK..",
    "KKaccddddddddcbaKKKK.",
    "KKaccdddddddddccbaKKK",
    "KKaccdddddddcccccbaKK",
    "KKaccdddccccccccbbaKK",
    "KKacccccccccccbbbbaKK",
    "KKaccccccccccbbbbaKKK",
    "KKaccccccccbbbbaKKKK.",
    "KKaccccccbbbbaaKKKK..",
    "KKaccccbbbbaaKKKK....",
    "KKaccbbbbaaaKKKK.....",
    "KKabbbbaaaKKKK.......",
    "KKabbaaaKKKKK........",
    "KKKaaaaKKKK..........",
    ".KKKaKKKK............",
    "..KKKKKK.............",
    "...KKK..............."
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
    const t = frame % 44;
    paint(bounds);
    paint(bounds, 0, 39);
    const push = pulse(t, 4, 15, 19, 34);
    const shift = pulse(t, 6, 17, 23, 36);
    const ratio = 1 - .3 * shift;
    stretch(row, 24, 0, ratio, 1, 0, -6);
    stretch(row, 24, 0, ratio, 1, 0, 6);
    stretch(marker, -23, 0, .94, .88, Math.round(7 * push));
    return canvas;
  };
})();
return indent_16bit;
},
function(){
const tableview_16bit = (() => {
  // 表形式　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    A: "#accafa", C: "#def3ff", W: "#ffffff", Q: "#08583e",
    Z: "#079865", X: "#20df88", z: "#98ffbb", a: "#12286e",
    b: "#1252ba", c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };

  const table = { x: -26, y: -22, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    ".KKKBCbccccccccccccccccccccccccccccccccccccccbaABKKK.",
    "KKKBSbcnWWWWWWnnnnnnddddddddddddddddddddddddccbaBBKKK",
    "KKDSbccnnnnnnnnnnnnnddddddddddddddddddddddddcccbaBDKK",
    "KKDSbccccccccccccccccccccccccccccccccccccccccccbaBDKK",
    "KKDSbbccccccccccccccccccccccccccccccccccccccccbbaBDKK",
    "KKDSbbbccccccccccccccccccccccccccccccccccccccbbbaBDKK",
    "KKDSabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaBDKK",
    "KKDSaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaBDKK",
    "KKDSDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDBDKK",
    "KKDSDDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDDBDKK",
    "KKDSDWWWWWWWWWWWWADDWWWWWWWWWWWWADDWWWWWWWWWWWWADBDKK",
    "KKDSDWWWWWWWWWWWWADDWWWWWWWWWWWWADDWWWWWWWWWWWWADBDKK",
    "KKDSDCCCCCCCCCCCCADDCCCCCCCCCCCCADDCCCCCCCCCCCCADBDKK",
    "KKDSDCCCCCCCCCCCCADDCCCCCCCCCCCCADDCCCCCCCCCCCCADBDKK",
    "KKDSDCCCCCCCCCCCCADDCCCCCCCCCCCCADDCCCCCCCCCCCCADBDKK",
    "KKDSDCCCCCCCCCCCCADDCCCCCCCCCCCCADDCCCCCCCCCCCCADBDKK",
    "KKDSDCCCCCCCCCCCCADDCCCCCCCCCCCCADDCCCCCCCCCCCCADBDKK",
    "KKDSDAAAAAAAAAAAAADDAAAAAAAAAAAAADDAAAAAAAAAAAAADBDKK",
    "KKDSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDKK",
    "KKDSDWWWWWWWWWWWWADDWWWWWWWWWWWWADDWWWWWWWWWWWWADBDKK",
    "KKDSDWWWWWWWWWWWWADDWWWWWWWWWWWWADDWWWWWWWWWWWWADBDKK",
    "KKDSDAAAAAAAAAAAAADDAAAAAAAAAAAAADDAAAAAAAAAAAAADBDKK",
    "KKDSDAAAAAAAAAAAAADDAAAAAAAAAAAAADDAAAAAAAAAAAAADBDKK",
    "KKDSDAAAAAAAAAAAAADDAAAAAAAAAAAAADDAAAAAAAAAAAAADBDKK",
    "KKDSDAAAAAAAAAAAAADDAAAAAAAAAAAAADDAAAAAAAAAAAAADBDKK",
    "KKDSDAAAAAAAAAAAAADDAAAAAAAAAAAAADDAAAAAAAAAAAAADBDKK",
    "KKDSDAAAAAAAAAAAAADDAAAAAAAAAAAAADDAAAAAAAAAAAAADBDKK",
    "KKDSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDKK",
    "KKDSDWWWWWWWWWWWWADDWWWWWWWWWWWWADDWWWWWWWWWWWWADBDKK",
    "KKDSDWWWWWWWWWWWWADDWWWWWWWWWWWWADDWWWWWWWWWWWWADBDKK",
    "KKDSDCCCCCCCCCCCCADDCCCCCCCCCCCCADDCCCCCCCCCCCCADBDKK",
    "KKDSDCCCCCCCCCCCCADDCCCCCCCCCCCCADDCCCCCCCCCCCCADBDKK",
    "KKDSDCCCCCCCCCCCCADDCCCCCCCCCCCCADDCCCCCCCCCCCCADBDKK",
    "KKDSDCCCCCCCCCCCCADDCCCCCCCCCCCCADDCCCCCCCCCCCCADBDKK",
    "KKDSDCCCCCCCCCCCCADDCCCCCCCCCCCCADDCCCCCCCCCCCCADBDKK",
    "KKDSDAAAAAAAAAAAAADDAAAAAAAAAAAAADDAAAAAAAAAAAAADBDKK",
    "KKDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDKK",
    "KKKDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDKKK",
    ".KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const cursor = { x: -2, y: -2, rows: [
    "..KKKKKKKKKKKKK..",
    ".KQQQQQQQQQQQQQK.",
    "KQQXXXXXXXXXXXQQK",
    "KQZWWWWWWWWWWWZQK",
    "KQZzzzzzzzzzzzZQK",
    "KQZzzzzzzzzzzzZQK",
    "KQZzzzzzzzzzzzZQK",
    "KQZzzzzzzzzzXXXXK",
    "KQZzzzzzzzzzXXXXK",
    "KQQXXXXXXXXXXXQQK",
    ".KQQQQQQQQQQXXQQK",
    "..KKKKKKKKKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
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
    const t = frame % 54;
    paint(table);
    const index = Math.floor(t / 6);
    const i = index % 3, j = Math.floor(index / 3);
    const x = -21 + 15 * (j === 1 ? 2 - i : i);
    const y = -9 + 9 * j;
    paint(cursor, x, y);
    if (t % 6 < 3) {
      span(x + 1, y + 2, 4, "W");
      span(x + 1, y + 3, 2, "W");
    }
    return canvas;
  };
})();
return tableview_16bit;
}
]);
