window.pixelBatch("1551-16bit",[
function(){
const banjo_16bit = (() => {
  // バンジョー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    A: "#acbfdf", C: "#deeeff", W: "#fffefa", H: "#7e3823",
    J: "#ab4e27", O: "#cd702f", T: "#ec9345", I: "#ffd588",
    F: "#fff1c0", y: "#a07253"
  };

  const body = { x: -27, y: -29, rows: [
    "........................................KKKKK...........",
    ".......................................KKKKKKK..........",
    "...................................KKKKKKSSSKKKK........",
    "..................................KKKKKKWWWAKKKKK.......",
    ".................................KKKSSSKBAAABOOKKK......",
    ".................................KKWWWAKKAAAOOOOKKK.....",
    ".................................KKBAAABKOBOOOOOOKKK....",
    ".................................KKKAAAKOOOOHOOOOOKKK...",
    "..................................KKKBKKOOHHHHOOOOOKKK..",
    "...................................KKKKOOHHHHHHOOOOOKK..",
    "....................................KKOOHHHHHHHHOOOOKK..",
    "...................................KKKHHHHHHHHHHHOOKKKK.",
    "..................................KKKHHHHHHHHHHHOOSSSKK.",
    ".................................KKKHHHHHHHHHHHOOWWWAKKK",
    "........................KKKKK....KKHHDDOHHHHHHHOOBAAABKK",
    ".......................KKKKKKK..KKKHDDDDOOHHHHOOOKAAAKKK",
    "......................KKKSSSKK.KKKHHDDDDDDOOHOOOKKKBKKK.",
    "......................KKWWWAKKKKKHHDDDDDDDDOOOHSSSKKKK..",
    "......................KKBAAABKKKHHDDDDDDDDDDOHWWWAKKK...",
    "......................KKKAAABKKHHDDHDDDDDDDHHKBAAABKK...",
    ".......................KKKBBBBHHDDDDHDDDDDHHKKKAAAKKK...",
    "...............KKKKK....KKKKBBBDDDDDDHDDDHHKKKKKBKKK....",
    "..............KKKKKKK....KKKHBBBHDDDDDHDHHKKK.KKKKK.....",
    "........KKKKKKKKCCBKKKKKKKKHHDBBBHDDDDDHHKKK...KKK......",
    ".......KKKKKKKKCBBBCKKKKKKHHDDDBBDHDDDHHHKK.............",
    ".......KKCCBCCCHBBBHCCCCCBHDDHDDDDDHDHHKKKK.............",
    "......KKKBBBHHHTTTTTHHHBBHHDDDHDDDDDHHHKKK..............",
    ".....KKKCBBBTTWWWWWFTTTBHHDDDDDHDDDDHHKKK...............",
    "...KKKKCCHTTWWWWWWWWWFFHHDHDDDDDHDDHHKKK................",
    "..KKKKCCHTWWWWWWWWWWWWHHDDDHDDDDDHHHKKK.................",
    "..KKCCBHTWWWWWWWWWWWWHHDDDDDHDDDDHHKKK..................",
    "..KKBBBTWWWWWWWWWWWWWWDHDDDDDHDDHHKKK...................",
    ".KKKBBBTWWWWWWWWWWWWWWWDHDDDDDHHHKKK....................",
    ".KKSCHTWWWWWWWWWWWWWWWWWDHDDDDHHKKK.....................",
    ".KKSCHTWWWWWWWWWWWWWWWWWWWHDDHHSKK......................",
    ".KKSCHWWWWWWWWWWWWWWWWWWWWWHHHCSKK......................",
    "KKKCHTWWWWWWWWWWWWWWWWWWWWWFHTHCKKK.....................",
    "KKCCBTWWWWWJJWWWWWWWWWWWWWWFFTCCBKK.....................",
    "KKBBBTWWWWWJJJWWWWWWWWWWWWWFFTBBBKK.....................",
    "KKBBBTWWWWWWJJJWWWWWWWWWWWWFFTBBBKK.....................",
    "KKSCHTFWWWWWWJJJWWWWWWWWWWFFFTHCSKK.....................",
    "KKSSCHJJWDDWWWJJJWWWWWWWWWFFTHCSSKK.....................",
    "KKDSCHJJJDDDWWWJJJWWWWWWWFFFTHCSDKK.....................",
    "KKKSCHTJJJDDDWWWJJJWWWWWWFFFTHCSKKK.....................",
    ".KKSCCBTJJJDDDWWWJJJWWWWFFFTCCBSKK......................",
    ".KKSBBBTTJJJDDDWWWJJWWWFFFTTBBBSKK......................",
    ".KKDBBBHTTJJJDDDWWWWWFFFFTTHBBBDKK......................",
    ".KKKDSCCHTTJJJDDWWWFFFFFTTHCCSDKKK......................",
    "..KKKSSCCHTTJJJFFFFFFFFTTHCCSSKKK.......................",
    "...KKDSSCCCBTJJJFFFFTTTCCBCSSDKK........................",
    "...KKKDSSBBBHHJJTTTTHHHBBBSSDKKK........................",
    "....KKKDSBBBCCCHCCBHCCCBBBSDKKK.........................",
    ".....KKKDDSSSSSCBBBCSSSSSDDKKK..........................",
    "......KKKKDDSSSSBBBSSSSDDKKKK...........................",
    ".......KKKKKDDDSSSSSDDDKKKKK............................",
    ".........KKKKKKDDDDDKKKKKK..............................",
    "...........KKKKKKKKKKKKK................................",
    "..............KKKKKKK..................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 37, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(body);
    for (let i = 0; i < 3; i++) {
      const slide = t - 4 * i - 2;
      const strum = slide >= 0 && slide < 15 ? Math.round((1 - slide / 15) * 1.6 * Math.sin(slide * 2)) : 0;
      const shade = i % 2 ? "B" : "y";
      const u = -10 + i + strum, v = 7 + i + strum;
      stroke(-17 + i, 14 + i, u, v, 1, shade);
      stroke(u, v, 14 + i, -17 + i, 1, i % 2 ? "T" : "I");
    }
    const bounce = t >= 4 && t < 25 && t % 4 < 2 ? 1 : 0;
    stroke(-17, 9 + bounce, -10, 16 + bounce, 2, "H");
    stroke(-17, 9 + bounce, -10, 16 + bounce, 1, "T");
    return canvas;
  };
})();
return banjo_16bit;
},
function(){
const frenchhorn_16bit = (() => {
  // ホルン　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", B: "#505478", W: "#fffefb", j: "#602323",
    H: "#883b20", J: "#b45214", O: "#e27b14", G: "#ffb51d",
    Y: "#ffe469", I: "#ffe1ab", F: "#fffdd2"
  };

  const pipes = { x: -28, y: -26, rows: [
    "...............................KKKKKKKKK................",
    "..............................KKKKKKKKKKKK..............",
    "..............................KKHHHHHHHKKKKK............",
    "..............................KKHGGGGGGHHKKKKK..........",
    ".............................KKKHGFFJGGGGHHKKKK.........",
    ".............................KKHGFFFJJJGGGGHHKKK........",
    ".............................KKHGFFJJJJJJGGGGHKKK.......",
    ".............................KKHGGGHHHHHHJJGGGHKKK......",
    ".............................KKHHGGJHHHHHHJJGGGHKKK.....",
    ".............................KKKOGGGJHHHHHHJJGGGHKK.....",
    "..............................KKHHGGGJHHHHHHHJJGGKKK....",
    "...KKKK.......................KKHOGGGJHHHHHHHHJJGHKKK...",
    "..KKKKKK......................KKHOGGGGJHHHHHHHHJJGHKKK..",
    ".KKKJJKKK....KKKKKKKKKKKKKKKKKKKKOGYGGGJHHHHHHHHJGGHKK..",
    "KKKJFFJKKKKKKKKKKKKKKKKKKKKKKKKKKOGYYGGJJHHHHHHHJJGHKKK.",
    "KKHGGGJHKKKKKKjjjjjjjjjjjjjjjjKKKOGGYHGGJJHHHHHHHJGGHKK.",
    "KKHGGGJHGGGGHHGGGGGGjGGGGGGGGGjjjHOGYYHGIJJHHHHHHJJGHKK.",
    "KKHGGGJHGGGGGGGGGGHHOjYYYYYYGGGGGHOGYYYHGIGJJHHHHHJGHKKK",
    "KKHGGGJHHHHGGGGGGGHHOjGGGGGYYYYGGGOGYYYGHGIIJJHHHHJGGHKK",
    "KKHJGJJHHHHHHHHHHHHHOjOOOOOGGGGYYGGGYYYGGHGGIJJJJJJGGHKK",
    "KKKHJJHKKjOHHHHHHHHHjjjjjjjjjjOGGYGYYYYGGGOHGIGJJJJGGHKK",
    ".KKKHHKKKjGYGGGOOjjjGGGGGGGGGGjjOGGYYYGGGOOOHGGGGGGGHHKK",
    "..KKKKKKjOYGGGOOjGGGYYYYYYYYGGGGjGYYYGGGOOOOOHHGGGGGHKKK",
    "...KKKKjjOYGGOOjGYYYGGGGGGGYYYGGGGYYGGOOOOOOOOHHHHHHHKK.",
    "....KKjOjOYGGOjYYGGGGGOOOOOGGYYYGYYGOOOOHHHHHHHHHHHKKKK.",
    "...KKKjGjOYGGOjYGGGOOOOOOOOOOGGGGYGOOOHHHHHHHKKKKKKKKK..",
    "...KKjOYjOYGGGjGGOOOOOOOOOOjjjjGYGOOHHHYGGOjKKKKKKKK....",
    "...KKjOYjOGYGGGjOOOOOOOOOOOOGGGGOOHHHHjYGGOjKK..........",
    "...KKjOYjOOYYGGOOOOOOOOOOOOOOGGOOHHHHGjYGGGjKKK.........",
    "...KKjOGGjOGYYHOOOOOOOOOOOOOOHOHHHHHGGOjYGGOjKK.........",
    "...KKjOOOjOOGYHOOOOOOOOOOOOOOHHHHHHjGGOjYGGOjKK.........",
    "...KKKjOOjjOOGHOOOOOOOOOOOOOOHGYGGGjGGOjYGGOjKK.........",
    "....KKKjjjOjOOHOOOOOOOOOOOOOOHOYYGGOjGOjYGGOjKK.........",
    ".....KKKKjOYjOOHOOOOOOOOOOOOHjOGYGGOjGOjYGGOjKK.........",
    "......KKKjOYGjjOHGGGGGGGGGGGKjOOYGGOjGOjYGGOjKK.........",
    ".......KKjOYYGGjjHHHHHHHHHHKKKjGYGGOjGOjYGGOjKK.........",
    ".......KKjOGYGGOjOYYGGOjKKKKKjOYYGGOjGOjGGGOjKK.........",
    ".......KKjOOYGGOjOGYGGGjjKKKjjGYGGGOjOOjGIIOjKK.........",
    ".......KKKjOGGGOjOOYYGGGGjjjGGYYGGOOjOjYIIIjKKK.........",
    ".......KKKjOOOOOjjOGYYYGGGGGYYGGGGOjOOjGIIOjKK..........",
    ".......KKFFjOOOjKjOOGGYYYGGYYGGGOOOjOjGIIIOjKK..........",
    ".......KKFFFjjjKKKjOOOGGGGGGGGGOOOjOjYGIIOjKKK..........",
    ".......KKKFFFGGjKKKjOOOOOOOOOOOOjjOjYGIIIjKKK...........",
    ".......KKjOFFFGGjjKKjjOOOOOOOOOjOOjYGGIIOjKK............",
    ".......KKjOGFFGGGGjjjjjjjjjjjjjOjjYGGGOOjKKK............",
    ".......KKjOOOGYYGGGGGjjOOOOOOjjjYGGGGOOjKKK.............",
    ".......KKKjOOOGGYYYGGGGjjjjjjYYGGGGOOOjKKK..............",
    "........KKKjjOOOGGGYYYYYYYYYGGGGGOOOOjKKK...............",
    ".........KKKKjOOOOOGGGGGGGGGGGOOOOOjjKKK................",
    "..........KKKKjjOOOOOOOOOOOOOOOOOjjKKKK.................",
    "............KKKKjjjOOOOOOOOOOOjjjKKKKK..................",
    ".............KKKKKKjjjjjjjjjjjKKKKKK....................",
    "...............KKKKKKKKKKKKKKKKKKK......................",
    "..................KKKKKKKKKKKKK........................."
  ] };

  const keyPart = { x: -3, y: -6, rows: [
    "..KKK..",
    ".KWWWK.",
    "KBWWWBK",
    "KBBBBBK",
    ".KBBBHK",
    ".KGGHHK",
    ".KGGHHK",
    ".KYYYHK",
    ".KYYYHK",
    "KHYYYHK",
    ".KHHHHK",
    ".KGHHHK",
    ".KGGHHK",
    ".KHHHHK",
    "..KKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 34, 1, 1);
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
    paint(pipes);
    for (let i = 0; i < 3; i++) {
      const push = pulse(t, i * 7 + 3, i * 7 + 8, i * 7 + 13, i * 7 + 18);
      paint(keyPart, -12 + 5 * i, 1 + Math.round(3 * push));
    }
    if (t >= 23 && t < 47) {
      const a = (t - 23) * Math.PI / 24;
      shine(-4 + Math.round(17 * Math.cos(a)), 6 + Math.round(15 * Math.sin(a)), 1 + (t % 4 === 0 ? 1 : 0), "F");
    }
    return canvas;
  };
})();
return frenchhorn_16bit;
},
function(){
const castanets_16bit = (() => {
  // カスタネット　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", D: "#502743", B: "#575677", W: "#fffefa",
    M: "#781935", E: "#bb1531", R: "#fa3a48", P: "#ff827e",
    H: "#773520", a: "#1b2b61", b: "#1a54b2", c: "#198be8",
    d: "#55cdff", n: "#bdffff"
  };

  const lower = { x: -24, y: -8, rows: [
    ".KKKKKKKKK........................................",
    "KKKKKKKKKKK.......................................",
    "KKDDDDDDDKK.......................................",
    "KKDDDDDDDKKK......................................",
    "KKDDDDDDDDKK......................................",
    "KKDDDDDDDDKK......KKKKKKKKKKKKK...................",
    "KKDDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "KKDDDDDDDDDKKKKKKKKaaaaaaaaaaaKKKKKKKKKKKK........",
    "KKDDDDDDDDDDaaaaaaaaaaaaaaaaaaaaaaaaaDDKKKKK......",
    "KKDDDDDDaaaaaaaaaaaDDDDDDDDDDDaaaaaaaaaaaKKKKK....",
    "KKDDDDaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDaaaaaaaKKKK...",
    "KKDDaaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDaaaaaaKKK..",
    "KKDaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDaaaaaKKK.",
    "KKaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDaaaaaKKK",
    "KKaaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDaaaaDKK",
    "KKaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDaaaaaaKK",
    "KKaaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDaaaaadaKK",
    "KKbbaaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDaaaaaaddaKK",
    "KKbbcdaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDaaaaaaadddcaKK",
    "KKbbccddaaaaaaaaaaaDDDDDDDDDDDaaaaaaaaaaaddddccKKK",
    "KKDbbcccddddaaaaaaaaaaaaaaaaaaaaaaaaaddddddcccDKK.",
    "KKKbbcccccdddddddddaaaaaaaaaaaddddddddddWWWcccDKK.",
    ".KKKbbccccccccdddddddddddddddddddddddcWWWWWccDDKK.",
    "..KKKbbbccccccccccccdddddddddddcccccWWWWWccbDDKKK.",
    "...KKDbbbcccccnnnnnnnnccccccccccccccWWWcccbDDKKK..",
    "...KKKDbbbbbccccccccccnnnnnnnncccccccccbbbDDKKK...",
    "....KKKDDbbbbbbcccccccccccccccccccccbbbbDDDKKK....",
    ".....KKKKDDbbbbbbbbbbcccccccccbbbbbbbbDDDDKKK.....",
    "......KKKKKDDDbbbbbbbbbbbbbbbbbbbbbDDDDDKKKK......",
    "........KKKKKKDDDDDDbbbbbbbbbDDDDDDDDKKKKKK.......",
    "..........KKKKKKDDDDDDDDDDDDDDDDDDKKKKKKK.........",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKK............",
    "...............KKKKKKKKKKKKKKKKKKKK..............."
  ] };

  const upper = { x: -24, y: -17, rows: [
    ".........KKKKKK......",
    ".......KKKKKKKKKK....",
    "......KKKKWWWBKKKK...",
    ".....KKKWWWWWWWBKKK..",
    "....KKKWWWBBBWWWBKKK.",
    "....KKWWWBBKKKWWWBKK.",
    "....KKWWBBKKKKKWWBKK.",
    "...KKKWWBBKK.KKWWBKKK",
    "...KKWWBBKKK.KKKWWBKK",
    "...KKWWBBKK...KKWWBKK",
    "...KKWWBBKK...KKWWBKK",
    "...KKWWBBKK...KKWWBKK",
    "...KKWWBBKKK.KKKWWBKK",
    "..KKKKWWBBKK.KKWWBKKK",
    ".KKKHHHWBBKKKKKWWBKK.",
    "KKKHHHHHWBBKKKWWWBKK.",
    "KKHHHHHHHWBBBWWWBKKK.",
    "KKHHHHHHHWWWWWWBKKK..",
    "KKHHHHHHHKWWWBKKKK...",
    "KKHHHHHHHKKKKKKKK....",
    "KKHHHHHHHKKKKKK......",
    "KKHHHHHHHKK..........",
    "KKHHHHHHHKK..........",
    "KKHHHHHHHKK..........",
    "KKKHHHHHKKK..........",
    ".KKKHHHKKK...........",
    "..KKKKKKK............",
    "...KKKKK............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 30, 1, 1);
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
    const t = frame % 40;
    const snap = pulse(t, 5, 9, 11, 15) + pulse(t, 18, 21, 23, 29);
    paint(lower);
    paint(upper, 0, -3);
    const rise = (1 - snap) * .32;
    for (let x = -25; x <= 25; x++) {
      const z = -1 - (x + 21) * rise;
      const height = Math.sqrt(1 - (x / 25.5) ** 2);
      const top = Math.round(z - height * 11), bottom = Math.round(z + height * 14);
      for (let y = top; y <= bottom; y++) {
        const v = y - top;
        let color = "R";
        if (v < 2 || y > bottom - 2 || Math.abs(x) > 23) color = "K";
        else if (y > z + 8 * height) color = "M";
        else if (y > z + 5 * height) color = "E";
        else if (v <= 4 && x < 10) color = x > -17 && x < -9 ? "W" : "P";
        dot(x, y, color);
      }
    }
    disk(-17, -2, 3, "M");
    stroke(-19, -6, -17, -2, 2, "W");
    return canvas;
  };
})();
return castanets_16bit;
},
function(){
const maraca_16bit = (() => {
  // マラカス　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", W: "#fffefa", M: "#7a1536", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f", T: "#ec9345", G: "#ffbf55", Y: "#fff393",
    I: "#ffd588", V: "#124135", U: "#43b746", L: "#b1ed58"
  };

  const maraca = { x: -26, y: -26, rows: [
    "...............................KKKKKKK..............",
    "............................KKKKKKKKKKKKK...........",
    "..........................KKKKKKRRRRRKKKKKKK........",
    "........................KKKKKRRRRRRRRRRRKKKKK.......",
    ".......................KKKKRRPPPPPRRRRRRRRMKKK......",
    "......................KKKRPPPPPPPPPPPRRRRRRRKKK.....",
    ".....................KKKRPPPPPWWWWRRRRRRRRRRRKKK....",
    "....................KKKPPPPPPPWWWWRRRRRRRRRRRRKKK...",
    "...................KKKPPPPPWWRRRRRRRRRRRRRRRRRRKK...",
    "..................KKKEPPPPWWWRRRRRRRRRRRRRRRRRRKKK..",
    ".................KKKEPPPPWWWRRRRRRRRRRRRRRRRRRRRKKK.",
    ".................KKERPPPWWWRRRRRRRRRRRRRRRRRRRRRRKKK",
    "................KKKEPJPWWWRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "................KKEEGJJWWRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "................KKEEYGJJJRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "................KKEGYYGGJJRRRRRRRRRRRRRRRRRRRRRRRRKK",
    "...............KKKEYYYYGGJJRRRRRRRRRRRRRRRRRRRRRRRKK",
    "...............KKEVYYYYYGGJJRRRRRRRRRRRRRRRRRRRRRRKK",
    "...............KKEUVYYYYYYGGJJRRRRRRRRRRRRRRRRRRRRKK",
    "...............KKVLLVGYYYYYGGJJRRRRRRRRRRRRRRRRRRRKK",
    "..............KKKVLLLVVYYYYYGGJJRRRRRRRRRRRRRRRRREKK",
    "..............KKVUULLLLVGYYYYGGGJRRRRRRRRRRRRRRRREKK",
    "..............KKVUUULLLLVGGYYYGGGJRRRRRRRRRRRRRRRMKK",
    "..............KKMVUUUULLLVGGYYGGGGGJRRRRRRRRRRRRRKKK",
    ".............KKKMVVUUUULLUVGGGYGGGGGJRRRRRRRRRRREKK.",
    "............KKKKMMVVUUUUUUUVVGGGGGGGGGRRRRRRRRREEKK.",
    "...........KKKHYYMVVVUUUUUUUVVGGGGGGGGGRRRRRRRREKKK.",
    "..........KKKHHYYYMVVVUUUUUUUUVGGGGGGGGGGRRRRREEKK..",
    "..........KKHOHHYYYVVVUUUUUUUUUVVGGGGGGGGGGRREEKKK..",
    ".........KKKHOTHHYYYVVVUUUUUUUUUVVGGGGGGGGGGGJKKK...",
    ".........KKHOTTTHHYYYVVVUUUUUUUUUUVVGGGGGGGGJKKK....",
    "........KKKOTTTTTHHYYYVVVUUUUUUUUUUUVVVVGGGJKKK.....",
    ".......KKKHTTTTTTTHHYYGVVVUUUUUUUUUUUUUVVVEKKK......",
    ".......KKHOTTTTTTOOHHGGGVVVVVUUUUUUUUUUUUEKKK.......",
    "......KKKOTTTTTTOOOOHHGGGVVVVVVVVUUUUUVJKKKK........",
    ".....KKKHTTTIITTOOOOOHHGGGVVVVVVVVVVVJKKKKK.........",
    ".....KKHTTTIIITOOOOOOOHHGGGMVVVVVKKKKKKKK...........",
    "....KKKOTTIIITOOOOOOOOHHHGGGMKKKKKKKKKK.............",
    "....KKOTTIIITTOOOOOOOHHHHHGGKKKKKK..................",
    "...KKKTTTIITTOOOOOOOHHHHHHHHKK......................",
    "..KKKTTTIIITOOOOOOOHHHHKKKKKKK......................",
    ".KKKOTTIIITTOOOOOHHHHHKKKKKKK.......................",
    "KKKOTTIIITTOOOOOHHHHHKKK............................",
    "KKOOOTIITTOOOOOHHHHKKKK.............................",
    "KKOOOTTTTOOOOOHHHHKKKK..............................",
    "KKOOOHTOOOOOOHHHHKKK................................",
    "KKHOOOHOOOOHHHHKKKK.................................",
    "KKKHOOOOHOHHHHKKKK..................................",
    ".KKHHOOOHHHHHKKK....................................",
    ".KKKHHHHHHHKKKK.....................................",
    "..KKKKHHHKKKKK......................................",
    "...KKKKKKKKK........................................",
    ".....KKKKK.........................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 36, 1, 1);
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
    const t = frame % 46;
    const swing = pulse(t, 1, 8, 17, 28);
    const turn = .164 * swing * Math.sin((t - 8) * Math.PI / 4.5);
    tilt(maraca, -18, 18, turn, 0, Math.round(2 * turn));
    return canvas;
  };
})();
return maraca_16bit;
},
function(){
const ocarina_16bit = (() => {
  // オカリナ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", W: "#ffffff", Q: "#143769", Z: "#065ab0",
    X: "#039fd9", z: "#53e4ff"
  };

  const flute = { x: -27, y: -19, rows: [
    ".................KKKKKKKKKK.............................",
    ".............KKKKKKKKKKKKKKKKKK.........................",
    "..........KKKKKKKKZZZZZZZQKKKKKKKK......................",
    ".........KKKKKZZZXXXXXXXZZZZZQKKKKKK....................",
    ".......KKKKZXXzzzzzzzXXXXXXXXZZZQKKKKK..................",
    "......KKKKzzzzzWWWWWzzzzzXXXXXXZZQQKKKKK................",
    "....KKKKzzzzzzzzzzzzzzzzzzzXXXXXXZZQQKKKKK..............",
    "...KKKKzzzzzWWzzzzXXXXXzzzzzXXXXXXZZQQQKKKKK............",
    "...KKXzzzzWWWWXXXXXXXXXQQQQQzXXXXXXXZZQQQKKKKK..........",
    "..KKKXzzWWWWWXXXXXXXXXXKKKKKzXXXXXXXXXZZQQQKKKK.........",
    "..KKXXzzWWWzXXXQQQXXXXQKKKKKQXXXXXXXXXXXZZQQQKKK........",
    ".KKKXXXzzzzXXXKKKKKXXXzKKKKKzXXXQQQXXXXXXXZZQQKKK.......",
    ".KKXXXXXzzXXXQKKKKKQXXzQQQQQzXXQKKKQXXXXXXXZZZQKKKK.....",
    ".KKXXXXXXXXXXzKKKKKzXXXXzzzXXXXKKKKKXXXXXXXXXZZQKKKK....",
    "KKKXXXXXQQQXXzzQQQzzXXXXXXXXXXzQKKKQzXXXXXXXXXXZQQKKK...",
    "KKZZXXXQKKKQXXXzzzXXXXXXXXXXXXXzQQQzXXXXXXXXXXXXZQQKKK..",
    "KKZZXXXKKKKKXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZQQKKK.",
    "KKZZZXzQKKKQzXXXXXXXXXXXXXXXXQQQXXXXQKKKQXXXXXXXXXZQQKK.",
    "KKZZZXXzQQQzXXXXXXXXQQQXXXXXQKKKQXXXQKKKQXXXQQQXXXXZQKK.",
    "KKZZZZZXzzzXXXXXXXXQKKKQXXXXKKKKKXXzQKKKQzXXKKKXXXXXZKKK",
    "KKQZZZZZXXXXQQQXXXXKKKKKXXXzQKKKQzXXzzzzzZZzQQQzXXXXXQKK",
    "KKKZZZZZZZXQKKKQXXzQKKKQzXXXzQQQzXZZZZZZZZZZzzzZZZZZZQKK",
    ".KKZZZZZZZZKKKKKXXXzQQQzXXXXXZZZZZZZZZZZZZZZXXZZZZZZZQKK",
    ".KKQZZZZZZzQKKKQzXXXXXXXZZZZZZZZZZZZZZZZZZXXZZZZZZQQQQKK",
    ".KKQZZZZZZZzQQQzZZZZZZZZZZZZZZZZZZZZZZZZXXZZQQQQQQQKKKKK",
    ".KKKQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZXXQQQQQQKKKKKKKKK.",
    "..KKQQZZZZZZZZQQQZZZZZZZZZZZZQQZZZZZZQQQQQQKKKKKKKKK....",
    "..KKKQQZZZZZZZQXXXZZQZZZZQQZZQQZZZZZQQQQQKKKKKK.........",
    "...KKKQQZZZZZQQXXXXXXXZZZZZZZQZZZZZQQQQKKKKK............",
    "....KKKQQQZZZQXXXXXXXXZZZZZZQQZZZQQQQQKKKK..............",
    ".....KKQQQQZZQWXXXXXXZZZZZZZQZZZQQQQKKKK................",
    ".....KKKQQQQQXWXXXXXXZZZZZZQQQQQQQQKKKK.................",
    "......KKKKQQQXWXXXXQQQZZZZZQQQQQQKKKK...................",
    ".......KKKKKXWXXXXXQQQQQQZQQQQKKKKKK....................",
    ".........KKQXWXXXXXZZQQQQQQKKKKKKK......................",
    ".........KKXXXXXXXXXXZZZQQQKKKK.........................",
    "........KKKQQQXXXXZZZZZQQQKKK...........................",
    "........KKQQQQQQXXZZZZQQQKKK............................",
    "........KKQQQQQQQQQZZQQQKKK.............................",
    "........KKKKQQQQQQQQQQKKKK..............................",
    ".........KKKKKKQQZQQQKKKK...............................",
    "...........KKKKKKKQQKKK.................................",
    "..............KKKKKKKK..................................",
    ".................KKKK..................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 32, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const a = Math.sin(t * Math.PI / 28) * .079;
    tilt(flute, 0, 0, a);
    const holes = [[-18,-3], [-11,-7], [-2,-9], [6,-6], [11,-1], [3,0], [-6,1], [-14,3]];
    const i = Math.floor(t / 5);
    if (i < holes.length) {
      const [x, y] = holes[i];
      const u = Math.round(x - a * y);
      const v = Math.round(y + a * x);
      span(u - 1, v + 2, 2, t % 5 < 3 ? "W" : "z");
    }
    return canvas;
  };
})();
return ocarina_16bit;
},
function(){
const trombone_16bit = (() => {
  // トロンボーン　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", H: "#883b20", J: "#ad531d",
    O: "#d97a12", G: "#ffc523", Y: "#ffed76", F: "#fffbd0"
  };

  const horn = { x: -26, y: -22, rows: [
    "........................................KKKKKK.....",
    ".......................................KKKKKKKK....",
    "......................................KKKHGGGKKK...",
    ".....................................KKKHGGGJGKKK..",
    "....................................KKKHGGJJJJJKK..",
    "..................................KKKKHHGFFJJJJKKK.",
    "................................KKKKKHOGGFFJHJJJKK.",
    "...........................KKKKKKKKHHGGGGFFHHHJJKK.",
    "......................KKKKKKKKKKKHHGGGFGGFFHHHHJKKK",
    ".........KKKKKKKKKKKKKKKKKKKHHHHHGGGFFGGJFFHHHHJJKK",
    ".......KKKKKKKKKKKKKKKKHHHHGGGGGGGFFGGGGJFFHHHHJJKK",
    ".....KKKKKHGGGGGGGGGGGGGGYYYYYYYYYYGGGGGJFFHHHHHJKK",
    "....KKKKHGGYYYYYYYYYYYYYYYYYYYYYYYYGGGGGJHHHHHHHJKK",
    "...KKKHGGYYGGGGGYYYYYYYYYYGGGGOOOOOGGGGGJHHHHHHHJKK",
    "..KKKHGYYGGGGGGGGGGGGGGGGHOOOOOOOOOOOOGGJHHHHHHHJKK",
    "..KKHGGYGGGGGGGGGGHHGGGGGGHOOOOOOOOOOOGGJHHHHHHHJKK",
    ".KKKHGYGGGGHHHHHHHFFHHHHHHHHHHHHHHOOOOOGGJHHHHHJKKK",
    ".KKHGGYGGHHHHHHHHHGJHHHHHHHHHHHHHHHHOOOGGJHHHHHJKK.",
    "KKKHGYGGGHHHKKKKKHGJHKKKKKKKKKKKKKHHHHOGGJHHHHHJKK.",
    "KKHGGYGGHHKKKKKKBSBJHKKKKKKKKKKKKKKKHHHHGGJHHHJKKK.",
    "KKHGGYGGHHKKKKKBWWWBHKKKKKKKKKKKKKKKKKHHGGJJHJJKK..",
    "KKHGGYGGHKKKKGGHAASBYYYYYYYYYYYOKK.KKKKKHGGGJGKKK..",
    "KKHGGYGGHKKKKGGHSSSBOOOOOOOOOOOOKK...KKKKHGGGKKK...",
    "KKHGGGYGHKKKKHHHBSBBOOOOOOOOOOOOKK.....KKKKHKKK....",
    "KKHHGGYGGHKKKKKKBBBJHKKKKKKKKKKKKK......KKKKKK.....",
    "KKHHGGGYGHKKKKKKKHGJHKKKKKKKKKKKK.........KKK......",
    "KKKHHGGYGGHKKKKKKHGJJJJJKKKKKK.....................",
    ".KKHHGGGYYGGGGGGGHGJJGGJGGGHKKK....................",
    ".KKKHHGGGGYYYYYYYHGJJGGJYYYGHKKK...................",
    "..KKHHHGGGGGGGGGGHGJJGGJGGGGGHKK...................",
    "..KKKHHHGGGGGGGGGHJJJGGJGGGGHHKK...................",
    "...KKKHHHHGGGGGGGHHHJGGJGGGHHHKK...................",
    "....KKKHHHHHHHHHHHHHJGGJHHHHHKKK...................",
    ".....KKKKHHHHHHHHHHHJGGJHHHHKKK....................",
    "......KKKKKKKKKKKKKKJGGJKKKKKK.....................",
    "........KKKKKKKKKKKKJGGJKKKKK......................",
    "..................KKJGGJKK.........................",
    "..................KKKKKKKK.........................",
    "...................KKKKKK.........................."
  ] };

  const slide = { x: -5, y: 2, rows: [
    ".........KKKK........KKK......",
    "........KHHHHK......KHHHKK....",
    ".KKKKKKKKHYGHKKKKKKKGGGGGHK...",
    "KCCCCCCCCHYGHCCCCCCHGGGYGGGK..",
    "KBBBBBBBBHYGHBBBBBBBGGGYYYGGK.",
    ".KKKKKKKKHYGHKKKKKKKKHHGGYYGHK",
    "........KHYGHK.......KKKGGYGHK",
    "........KHYGHK.........KHGYGHK",
    "........KHYGHK.......KKKGGYGHK",
    "........KHYGHK......KHHGGYYGHK",
    ".KKKKKKKKHYGHKKKKKKKGGGYYYGGK.",
    "KWWWWWWWWHGGHWWWWWWHGGGYGGGK..",
    "KBBBBBBBBHGGHBBBBBBBGGGGGHK...",
    ".KKKKKKKKHHHHKKKKKKKKHHHKK....",
    ".........KKKK........KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 37, 1, 1);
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
    const t = frame % 50;
    const extension = pulse(t, 3, 14, 17, 28) + .52 * pulse(t, 26, 33, 35, 44);
    const shift = Math.round(5 * extension);
    paint(horn, -Math.round(shift * .4));
    for (const y of [5, 13]) {
      stroke(-5 - Math.round(shift * .4), y, 5, y, 5, "K");
      stroke(-5 - Math.round(shift * .4), y, 5, y, 3, "G");
    }
    paint(slide, shift - Math.round(shift * .4));
    for (const y of [5, 13]) span(-4 - Math.round(shift * .4), y, 7, "Y");
    return canvas;
  };
})();
return trombone_16bit;
},
function(){
const koto_16bit = (() => {
  // 琴　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", W: "#fffefa", H: "#7e3823",
    J: "#ab4e27", O: "#cd702f", T: "#ec9345", G: "#ffbf55",
    I: "#ffd588", F: "#fff1c0"
  };

  const board = { x: -27, y: -23, rows: [
    "............................................KKKK.......",
    "..........................................KKKKKKK......",
    "........................................KKKKKDDKKK.....",
    "......................................KKKKKDDDDDKK.....",
    "....................................KKKKKIIDGGDDKKK....",
    "..................................KKKKKIITHHGGGDDKK....",
    "................................KKKKKIITTTHHDGGDDKKK...",
    "..............................KKKKKIITTTTOOHHGGGDDKKK..",
    "............................KKKKKIITTTTOOOOHHDGGDDDKK..",
    "..........................KKKKKIITTTTOOOOOOOHHGGGDDKKK.",
    "........................KKKKKIITTTTOOOOOOOOOOHDGGDDDKK.",
    "......................KKKKKIITTTTOOOOOOOOOOOOHHGGGDDKKK",
    "....................KKKKKIITTTTOOOOOOOOOOOOOOOHDGGDDDKK",
    "..................KKKKKIITTTTOOOOOOOOOOOOOOOOOOHGGGDDKK",
    "................KKKKKIITTTTOOOOOOOOOOOOOOOOOOOOHDGGDDKK",
    "..............KKKKKIITTTTOOOOOOOOOOOOOOOOOOOOOOOHDDDDKK",
    "............KKKKKIITTTTOOOOOOOOOOOOOOOOOOOOOOOTHHDDDDKK",
    "..........KKKKKIITTTTOOOOOOOOOOOOOOOOOOOOOOOTHHHHHDDDKK",
    "........KKKKKIITTTTOOOOOOOOOOOOOOOOOOOOOOOTHHHHHJJJDDKK",
    "......KKKKKIITTTTOOOOOOOOOOOOOOOOOOOOOOOTHHHHHJJJJJHDKK",
    "....KKKKKIITTTTOOOOOOOOOOOOOOOOOOOOOOOTHHHHHJJJJJHHHHKK",
    "..KKKKKIITTTTOOOOOOOOOOOOOOOOOOOOOOOOHHHHHJJJJJHHHHHKKK",
    ".KKKKIITTTTOOOOOOOOOOOOOOOOOOOOOOOOHHHHHJJJJJHHHHHKKKK.",
    "KKKIDDTTTOOOOOOOOOOOOOOOOOOOOOOOOHHHHHJJJJJHHHHHKKKKK..",
    "KKDDDDDOOOOOOOOOOOOOOOOOOOOOOOOHHHHHJJJJJHHHHHKKKKK....",
    "KKDITDDOOOOOOOOOOOOOOOOOOOOOOTHHHHJJJJJJHHHHKKKKK......",
    "KKDTIDDDOOOOOOOOOOOOOOOOOOOTHHHHJJJJJJHHHHKKKKK........",
    "KKDTITDDOOOOOOOOOOOOOOOOOTHHHHHJJJJJHHHHKKKKK..........",
    "KKDDTIDDDOOOOOOOOOOOOOOTHHHHHJJJJJHHHHKKKKK............",
    "KKDDTITDDOOOOOOOOOOOOOHHHHHJJJJJHHHHHKKKK..............",
    "KKDDDTIDDDOOOOOOOOOOHHHHHJJJJJJHHHHKKKK................",
    "KKDDDTTTDDOOOOOOOOHHHHHJJJJJJHHHHKKKKK.................",
    "KKDDDDTTDDDOOOOOHHHHHJJJJJJHHHHKKKKK...................",
    "KKDDDDTTTDDOOOHHHHHJJJJJJHHHHKKKKK.....................",
    "KKDDDDDTTDDDHHHHHJJJJJJHHHHKKKKK.......................",
    "KKDDDDDTTTDDHHHJJJJJJHHHHKKKKK.........................",
    "KKDDDDDDTTDDDJJJJJJJHHHHKKKK...........................",
    "KKDDDDDDTTDDDJJJJJHHHHKKKK.............................",
    "KKHDDDDDDDDDJJJJHHHHKKKKK..............................",
    "KKKHHDDDDDDDJJHHHHKKKKK................................",
    ".KKKKHHDDDDJHHHHKKKKK..................................",
    "..KKKKHHHDHHHHKKKKK....................................",
    "....KKKHHHHHKKKKK......................................",
    ".....KKKKHKKKKK........................................",
    "......KKKKKKK..........................................",
    "........KKK............................................"
  ] };

  const bridges = { x: -11, y: -16, rows: [
    "..................H....",
    ".................HWH...",
    ".................HFWH..",
    "................HFJWJH.",
    "................HFJJJJH",
    "..............H..HHHHH.",
    ".............HWH.......",
    ".............HFWH......",
    "............HFJWJH.....",
    "..........H.HFJJJJH....",
    ".........HWH.HHHHH.....",
    ".........HFWH..........",
    "........HFJWJH.........",
    "........HFJJJJH........",
    "......H..HHHHH.........",
    ".....HWH...............",
    ".....HFWH..............",
    "....HFJWJH.............",
    "..H.HFJJJJH............",
    ".HWH.HHHHH.............",
    ".HFWH..................",
    "HFJWJH.................",
    "HFJJJJH................",
    ".HHHHH................."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(board);
    for (let i = 0; i < 5; i++) {
      const x = -21 + i, y = 1 + i * 2;
      const step = t - i * 5;
      const move = step > 0 && step < 11 ? Math.round(1.4 * Math.sin(step * 2) * (1 - step / 12)) : 0;
      const middle = x + 19;
      const v = y - 10 + move;
      stroke(x, y, middle, v, 1, i % 2 ? "I" : "W");
      stroke(middle, v, x + 38, y - 19, 1, i % 2 ? "I" : "W");
      if (step > 0 && step < 10) {
        const u = 4 * step;
        shine(x + u, y - 2 * step, 1, "W");
      }
    }
    paint(bridges);
    return canvas;
  };
})();
return koto_16bit;
},
function(){
const shamisen_16bit = (() => {
  // 三味線　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    W: "#fffefa", H: "#7e3823", J: "#ab4e27", O: "#cd702f",
    T: "#ec9345", G: "#ffbf55", I: "#ffd588"
  };

  const instrument = { x: -27, y: -28, rows: [
    ".................................KKKKK..................",
    "................................KKKKKKK...KKKKKK........",
    "...............................KKKBBBKKKKKKKKKKKK.......",
    "...............................KKBBBBBKKKKKJJJJKKK......",
    "...............................KKBBBBBDJJJJTTTTJKKK.....",
    "...............................KKDBBBDDJTTTTTTTDJKKK....",
    "..............................KKKKDDDDDDTTTTDDDDJJKKK...",
    ".............................KKKDDDDDKDDDDDDDDDDDJJKK...",
    ".............................KKDSSDDKKJDDDDDDDDDJJKKK...",
    ".............................KKDSSDDKKJDDDDDDDDJJKKK....",
    ".............................KKDDDDDDJDDGGGDDDDJKKK.....",
    ".............................KKDDDDDDDJGGGGGDDJJKKKKKK..",
    ".............................KKKDDDDDDDGGGGGDDJDKKKKKKK.",
    "..............................KKKKDDBDDDGGGJDDDKKKDDDKKK",
    "..............................KKKDDBDHDDDHDJJDDDKDDDDDKK",
    ".............................KKKDDBDHHHDDDDDDKDDDDSSDDKK",
    ".............................KKDDBDHHHHHDDDDKKKDDDSSDDKK",
    "............................KKKDBDHHHHHDDDDKKKKKDDDDDDKK",
    "...........................KKKDBDHHHHHDDDDKKK.KKKDDDDKKK",
    "..........................KKKDBDHHHHHDDDDKKK...KKKKKKKK.",
    ".........................KKKDBDHHHHHDDDDKKK.....KKKKKK..",
    "........................KKKDBDHHHHHDDDDKKK..............",
    "..............KKKKKKKKKKKKDBDHHHHHDDDDKKK...............",
    ".............KKKKKKKKKKKKDBDHHHHHDDDDKKK................",
    "............KKKIIIHHHHKKDBDHHHHHDDDDKKK.................",
    "...........KKKIIWWIIIHHDBDHHHHHDDDDKKK..................",
    "..........KKKIIWWWWWIIDBDHHHHHDDDDKKK...................",
    ".........KKKIIWWWWWWWDBDHHHHHDDDDKKK....................",
    "........KKKIIWWWWWWWDBDHHHHHDDDDKKK.....................",
    ".......KKKIIWWWWWWWWWDHHHHHDDDDKKK......................",
    ".......KKIIWWWWWWWWWWHHHHHDDDDKKK.......................",
    "......KKKIWWWWWWWWWWWHHHHDDDDKKK........................",
    ".....KKKIWWWWWWWWWWWWHHHWDDDHHKKK.......................",
    "....KKKIWWWWWWWWWWWWWWWWWWDIIHHKK.......................",
    "...KKKIWWWWWWWWWWWWWWWWWWWWWIIHKK.......................",
    "..KKKIWWWWWWWWWWWWWWWWWWWWWWIIOKKK......................",
    ".KKKIWWWWWWWWWWWWWWWWWWWWWWWIIOHKK......................",
    ".KKIWWWWWWWWWWWWWWWWWWWWWWWWIOHHKK......................",
    ".KKIWHHWWWWWWWWWWWWWWWWWWWWWIOHHKK......................",
    ".KKIWHHHWWWWWWWWWWWWWWWWWWWIIHHHKK......................",
    ".KKIWWHHHWWWWWWWWWWWWWWWWWIIOHHKKK......................",
    ".KKIWWWHHHWWWWWWWWWWWWWWWIIOHHKKK.......................",
    ".KKIIWWWHHHWWWWWWWWWWWWIIIOHHKKK........................",
    "KKKOIIWWWHHHWWWWWWWWWWIIOOHHKKK.........................",
    "KKTTOIIWWWHHHWWWWWWWWIIOOHHKKK..........................",
    "KKTTTOIIIWWHHHWWWWWWIIOOHHKKK...........................",
    "KKKTTTOIIIWWHHHWWWWIIOOHHKKK............................",
    ".KKKTTTOOIIWWHHHWIIIOHHHKKK.............................",
    "..KKDDTHHOIIWWHHHIOOHHHKKK..............................",
    "..KKDDDTHHOIIIWHHOOHHHKKK...............................",
    "..KKKDDDTHHOIIIIOOHHHKKK................................",
    "...KKKDDDTHHOOOOOHHHKKK.................................",
    "....KKKDDTKHHHOOHHHKKK..................................",
    ".....KKKKKKKHHHHHHKKK...................................",
    "......KKKKKKKKKKKKKK....................................",
    "...........KKKKKKKK....................................."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(instrument);
    for (let i = 0; i < 3; i++) {
      const t0 = t - 3 - i * 8;
      const sway = t0 > 0 && t0 <= 15 ? Math.round((1 - t0 / 16) * 1.75 * Math.sin(t0 * 1.85)) : 0;
      const x = -18 + i;
      stroke(x, 14 + i, -5 + i, 1 + i + sway, 1, i === 1 ? "T" : "J");
      stroke(-5 + i, 1 + i + sway, 13 + i, -17 + i, 1, i === 1 ? "O" : "I");
      dot(x, 14 + i, "G");
      if (t0 >= 1 && t0 <= 8) shine(-5 + 2 * t0 + i, 1 + i - 2 * t0, 1, "W");
    }
    stroke(-20, 10, -13, 17, 2, "H");
    stroke(-20, 10, -13, 17, 1, "T");
    return canvas;
  };
})();
return shamisen_16bit;
},
function(){
const cymbal_16bit = (() => {
  // シンバル　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", W: "#fffefb", H: "#883b20", J: "#ad531d",
    O: "#dc7c15", T: "#f59925", G: "#ffbe20", Y: "#ffe672",
    I: "#fff494", F: "#fffbd0"
  };

  const brass = { x: -27, y: -16, rows: [
    "......................KKKKKKKKKKK......................",
    "...............KKKKKKKKKKKKKKKKKKKKKKKK................",
    "............KKKKKKKKKKKGGGGGGGGGKKKKKKKKKK.............",
    "..........KKKKKKFFFFFYYYYYYYYYYYYYGGGGKKKKKK...........",
    "........KKKKKFFFFGYYYOOOGGGGGYGGGGYYYYYGGKKKKK.........",
    "......KKKKKFFFGGOOOOOYGYYYYYGGGGGGGGGGYYYYGKKKKK.......",
    ".....KKKKFFFGGOOOGGGYYYYYYHHHYYGGGGGGGOOOYYYGKKKK......",
    "....KKKFFFTGOOGGGGGYYWWYHHKKKHHYGGGGGGGOOOOYYYGKKK.....",
    "...KKKFFGTOOTGGGGGYYWWWHKKKKKKKHYGOGOOOOOOOOOYYGKKK....",
    "...KKFFTTOOTTTTGOOYYWWGGHHKKKHHGGGGOOOOOOOOOOOOOGKKK...",
    "..KKKFTTOTTTTTOOTGYWWWGGGGHHHGGGGGGOOOOOOOOOOOOOOGKKK..",
    ".KKKFTTOYTTTTOTTTOGWWYGGGGGGGGGGGGGOOOOOOOOOOOOOOGGKKK.",
    ".KKGFTOYTTTOYTTTTOOGYYYGGGGGGGGGGGOOOOOOOOOOOOOOOOGGKK.",
    ".KKGTTYYTTTYYTTTOOOGGGGYGGGGGGGGGGOOOOOOOOOOOOOOOGGGKK.",
    "KKKGTYYTTTOYTTTOYJOOGGGGGGGGGGGGGOOOOJOOOOOOOGGGGOGGKKK",
    "KKGTTYTTTTYYTTTYYJJOOOGGGGGGGGGOOOOOJJOOOOGGOGGGGOGGGKK",
    "KKGTTYTTTTYTTTTYTTJJOOOOGGGGGOOOOOOJJOGOGGGGOGGGGOGGGKK",
    "KKGGTYTTTTYTTTTYTTTJJOOOOOOOOOOOOOJJGGGOGGGGOGGGGOGGGKK",
    "KKOGTYTTTTYOTTTYOTTGJJJJJOOOOOJJJJJGGGOOGGGOOGGGGOGGOKK",
    "KKHGGYOTTTYYTTGYYOGTTJJJJJJJJJJJJJYYYOOGGGGOGGGGOGGGHKK",
    "KKKGGYYOGGGYOGGGYYOOTTTTTJJJJJYIIIIOOOYYGGOGGGGGOGGGKKK",
    ".KKOGGIIGGGYYOTTTYYYOOOTTGGGGGYYOOOOIYYYYOOGGGGOGGGOKK.",
    ".KKHOGGYIIGTYYOOTTTYYYOOOOOOOOOOIIIIIIYOOYYYYGOGGGOHKK.",
    ".KKKHOGYYOOTTTYYOOTTTTTTGGGGGGGGYIIIIOOOYYYYOOYGGOHKKK.",
    "..KKKHOGGYYOTTTYYYYOOOTGGGGGGGGGYOOOOIIIIIYOOYGGOHKKK..",
    "...KKKHOGGYYOOTTTTYYTTOOOOOOOOOOOYYIIIIIIOOYYGGOHKKK...",
    "....KKKHOOGGYYOOOTTTTTGGGGGGGGGGGGYYIIOOOIYGGOOHKKK....",
    ".....KKKHHOOGGYYYOOOOTGGGGGGGGGGGOOOOOIIYGGOOHHKKK.....",
    "......KKKKHHOOGGGGGTTOOOOOOOOOOOOGGYYGGGGOOHHKKKK......",
    ".......KKKKKHHOOOGGGGGGGGGGGGGGGGGGGGGOOOHHKKKKK.......",
    ".........KKKKKHHHOOOOOOGGGGGGGGGOOOOOOHHHKKKKK.........",
    "...........KKKKKKHHHHHHOOOOOOOOOHHHHHHKKKKKK...........",
    ".............KKKKKKKKKKHHHHHHHHHKKKKKKKKKK.............",
    "................KKKKKKKKKKKKKKKKKKKKKKK................",
    "......................KKKKKKKKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 33, 1, 1);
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
    const t = frame % 44;
    const ring = pulse(t, 1, 5, 8, 37);
    const a = ring * Math.sin(t * Math.PI / 4 + 1.5);
    brass.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = brass.x + i;
        const shift = Math.round(3 * a * (x / 25) ** 3);
        dot(x, brass.y + j + shift, row[i]);
      }
    });
    if (ring > 0) {
      const x = Math.round(Math.cos(t * .31) * 21);
      const y = Math.round(Math.sin(t * .31) * 11 + 3 * a * (x / 25) ** 3);
      shine(x, y, Math.round(1.5 * ring), "F");
    }
    return canvas;
  };
})();
return cymbal_16bit;
},
function(){
const trebleclef_16bit = (() => {
  // ト音記号　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", W: "#fffefb", H: "#883b20", J: "#ad531d",
    O: "#d97a12", G: "#ffc523", Y: "#ffed76", I: "#ffe1ab",
    F: "#fffbd0"
  };

  const clef = { x: -17, y: -28, rows: [
    "...............KKKKK.............",
    "..............KKKKKKKK...........",
    ".............KKKHHHKKKK..........",
    "............KKKHGGGHHKKK.........",
    "............KKHGGYGGGHKKK........",
    "...........KKKHGIIIYGGHKK........",
    "..........KKKHGGIIIGYGHKKK.......",
    "..........KKHGGYGGHGYGGHKK.......",
    "..........KKHGYGGHHGGYGHKK.......",
    ".........KKKHGYGHKKHGYGHKK.......",
    ".........KKHGGYGHKKHGYGHKK.......",
    ".........KKHGYGGHKKHGYGHKK.......",
    ".........KKHGYGHKKKHGYGHKK.......",
    ".........KKHGYGHKKHGGYGHKK.......",
    ".........KKHGYGHKKHGYGGHKK.......",
    ".........KKHGYGGHHGGYGHKKK.......",
    ".........KKHGGYGHHGYGGHKK........",
    ".........KKKHGYGHGGYGHKKK........",
    "..........KKHGYGGGYGGHKK.........",
    "..........KKHGYGGYGGHKKK.........",
    ".........KKKHGGYYGGHKKK..........",
    "........KKKHGGYYGGHKKK...........",
    "......KKKKHGGYGYGHKKK............",
    ".....KKKKHGGYGJJJHKKKKKK.........",
    "....KKKHHGGYGJJGJJHKKKKKKKK......",
    "...KKKHGGGYGGJJGJJHHHHHKKKKK.....",
    "..KKKHGGYYGGHKJJGJJGGGGHHHKKK....",
    "..KKHGGYGGGHKHJJGJJGYYGGGGHKKK...",
    ".KKKHGYWWHHHHGJJGJJGGGYYYGGHKKK..",
    ".KKHGGGWWKHGGGJFGJJGHGGYGYGGHKKK.",
    "KKKHGGWWWKHGOGFJJGJJKHHHYGYGGHKK.",
    "KKHGGGWWKHGGOFGJJGJJKKKKHYGYGHKKK",
    "KKHGGWWWKHGOGGHJJGJJKKKKKHYYGGHKK",
    "KKHGGWWKKHGOGGHJJGJJKKKKKHGGYGHKK",
    "KKHGGGHKKHGGOGHKJJGJJKKKKKHGYGHKK",
    "KKHGGGHKKKHGOGGHJJGJJKKKKKHGYGHKK",
    "KKHGGGGHKKHGGOGHJJGJJKKKKHGGYGHKK",
    "KKHGGGGHKKKHGGGHKJJGJJKKKHGYGGHKK",
    "KKKHGGGGHKKKHHHKKJJGJJKHHGGYGHKKK",
    ".KKHGGGGGHHHHHKKKJJGJJHGGGYGGHKK.",
    ".KKKHGGGGGGGGGHHHJJGJJGGYYGGHKKK.",
    "..KKHGGGGGYYYGGGGGJJGJJYGGGHKKK..",
    "..KKKHHGGGGGGYYYYYJJGJJGGHHKKK...",
    "...KKKKHHHHHGGGGGGJJGJJHHKKKK....",
    "....KKKKKKKKHHHHHHJJGJJKKKKK.....",
    ".....KKKKKKKKKKKKKKJJGJJKK.......",
    "....KKKKKKKKKKKKKKKJJGJJKK.......",
    "....KKGGGGGKK....KKJJGJJKK.......",
    "...KKKFFFGGKKK...KKJJGJJKK.......",
    "...KKGFFFGGGKK...KKJJGJJKK.......",
    "...KKHYYYGGHKKK.KKKJJGJJKK.......",
    "...KKHGGGGGHKKKKKKKJJGJJKK.......",
    "...KKKHHHHHJJJKKKJJJGJJKKK.......",
    "....KKKHHHJGGJJJJJGGJJKKK........",
    ".....KKKKKJJJGGGGGJJJKKK.........",
    "......KKKKKKJJJJJJJKKKK..........",
    ".........KKKKKKKKKKKKK...........",
    "...........KKKKKKKKK............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 37, 1, 1);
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
    const t = frame % 54;
    const swing = pulse(t, 3, 11, 13, 20) - .42 * pulse(t, 20, 25, 27, 33);
    const k = 1 + swing * .065;
    stretch(clef, 0, 0, 1 - .055 * swing, k, 0, -Math.round(swing));
    const path = [[-8,20], [-2,25], [4,22], [3,16], [1,8], [0,2], [-2,-7], [-3,-14], [-2,-21], [1,-23], [4,-17], [1,-10], [-6,-4], [-12,3], [-12,9], [-7,13], [0,14], [7,13], [11,6], [9,3], [3,-1], [-3,3], [-4,8]];
    if (t >= 9 && t < 9 + path.length) {
      const [x, y] = path[t - 9];
      shine(x, Math.round(y * k - swing), t % 4 < 2 ? 1 : 2, "F");
    }
    return canvas;
  };
})();
return trebleclef_16bit;
}
]);
