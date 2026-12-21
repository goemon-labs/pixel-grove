window.pixelBatch("2111-16bit",[
function(){
const templehall_16bit = (() => {
  // 寺の本堂　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    A: "#acbfdf", C: "#deeeff", W: "#fffefa", j: "#541f25",
    H: "#7e3823", J: "#ab4e27", O: "#cd702f", T: "#ec9345",
    G: "#ffbf55", Y: "#fff393", I: "#ffd588", F: "#fff1c0"
  };

  const hall = { x: -27, y: -25, rows: [
    "..............KKKK...................KKKK..............",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "............KKKBBKKKKKKKKKKKKKKKKKKKKKBBKKK............",
    "............KKBBBBBBBBBBBBBBBBBBBBBBBBBBBKK............",
    "............KKBBBBCCCCCCCAAAAAAAAAAAABBBBKK............",
    "............KKBBBBSSSSSSSSSSSSSSSSSSBBBBBKK............",
    "............KKBBBBBBBBBBBBBBBBBBBBBBBBBBBKK............",
    "............KKKBBDDDDDDDDDDDDDDDDDDDDDBBKKK............",
    ".............KKKDBBSADADDADADSDDSDSDBBDKKK.............",
    "............KKKDBBSADDADADDADDSDSDDSDBBDKKK............",
    "..........KKKKBBSSSADADDADSADSSDDSDSDBBBBKKKK..........",
    ".KKKKKK..KKKKBBSSSADDADSADSADSSDSSDDSDBBBBKKKK..KKKKKK.",
    "KKKKKKKKKKKDBBSSSADDADDSADSADSSDSDSDDSDBBBBDKKKKKKKKKKK",
    "KKBAABKKKKDBBSSSADDSADSADDSADSDSDSSDSDSDBBBBDKKKKBBSSKK",
    "KKDAAAASSSSSSSSADDSADDSADSSADSSSDSDSDSDSDBBBBBBBBSSSSKK",
    "KKKDAAAAASSSSSADDSSADSSADSSADSSSDSSSDSSDSDBBBBBSSSSSDKK",
    ".KKDDBAAABSSSSADSSADDSSADSSADSSSDSSDSDSSSDSSBBBSSSDDKKK",
    ".KKKDDDSSCCCCCCCCCCCCCCSSSSSSSSSSSSSSSSSSSSSSSSSDDDDKK.",
    "..KKDDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDKKK.",
    "..KKKDKKKKKKKKKKKKKKKKKKjHHHHHjKKKKKKKKKKKKKKKKKKDDKK..",
    "...KKDDDDDDDDDDDDDDDDDDjYYYGGGGjDDDDDDDDDDDDDDDDDDKKK..",
    "...KKjTTTDDDDDDDDDDDDDDjOjjjjjHjDDDDDDDDDDDDDDTTTjKK...",
    "...KKjHHHHHHHHHHHHHHHHHjOjjjjjHjHHHHHHHHHHHHHHHHHjKK...",
    "...KKjHHHHHHHHHHHHHHHHHjHjjjjjHjHHHHHHHHHHHHHHHHHjKK...",
    "...KKKjOOJjOOOOOjOOJjKKjjHHHHHjjKKjOOJjOOOOOjOOJjKKK...",
    "....KKHHHHHOOHOOHHHHHHHHjjjjjjjHHHHHHHHOOHOOHHHHHKK....",
    "....KKHHHHHOOHOOHHHHHHHHHHHHHHHHHHHHHHHOOHOOHHHHHKK....",
    "....KKjOOJjIIHIIjOOJjHGGGGGGGGGGGHjOOJjIIHIIjOOJjKK....",
    "....KKjOOJjIIHIIjOOJjHGGGGGGGGGGGHjOOJjIIHIIjOOJjKK....",
    "....KKjOOJjHHHHHjOOJjHGGYYYYYYYGGHjOOJjHHHHHjOOJjKK....",
    "....KKjOOJjIIHIIjOOJjHGGYYYYYYYGGHjOOJjIIHIIjOOJjKK....",
    "....KKjOOJjIIHIIjOOJjHGGYYYYYYYGGHjOOJjIIHIIjOOJjKK....",
    "....KKjOOJjIIHIIjOOJjHGGYYYYYYYGGHjOOJjIIHIIjOOJjKK....",
    "....KKjOOJjIIHIIjOOJjHGGYYYYYYYGGHjOOJjIIHIIjOOJjKK....",
    "....KKjOOJjjjHjjjOOJjHGGYFFFFFYGGHjOOJjjjHjjjOOJjKK....",
    "...KKKJJJJJjjjjjJJJJJHGGYFFFFFYGGHJJJJJjjjjjJJJJJKKK...",
    "...KKJJJJJJJHHHJJJJJJJGGYFFFFFYGGJJJJJJJHHHJJJJJJJKK...",
    "...KKjJJJJJIIIIIJJJJJHGGYFFFFFYGGHJJJJJTTTTTJJJJJjKK...",
    "...KKjJJJJJJJJJJJJJKKKKKKKKKKKKKKKKKJJJJJJJJJJJJHjKK...",
    "...KKjHJJJJJJJJJJJDDBBBBBBBBBBBBBBBDDJJJJJJJJJJHHjKK...",
    "...KKjjHHHHHHHHHHHCCCCCCCAAAAAAAAAAAAHHHHHHHHHHHjjKK...",
    "...KKDjjjjjjjjjjjjDBSSSSSSSSSSSSSSBBDjjjjjjjjjjjjDKK...",
    "...KKDDSSSSSSSSSSSDDBBBBBBBBBBBBBBBDDSSSSSSSSSSSDDKK...",
    "...KKDDDDDDDDDDDDBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDKK...",
    "...KKKDDDDDDDDDDWWWWWWWWWAAAAAAAAAAAAAADDDDDDDDDDKKK...",
    "....KKKKKKKKKKKDBSSSSSSSSSSSSSSSSSSSSBBDKKKKKKKKKKK....",
    ".....KKKKKKKKKKDDBBBBBBBBBBBBBBBBBBBBBDDKKKKKKKKKK.....",
    ".............KKKDDDDDDDDDDDDDDDDDDDDDDDKKK.............",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKK..............."
  ] };

  const door = { x: -7, y: 0, rows: [
    "jjjjjjj",
    "jJOJHJj",
    "jjjjjjj",
    "jJOJHJj",
    "jJOJHJj",
    "jJOJHJj",
    "jJOJYYj",
    "jJOJYYj",
    "jJOJHJj",
    "jJOJHJj",
    "jjjjjjj",
    "jJOJHJj",
    "jJOJHJj",
    "jjjjjjj"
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
    const t = frame % 52;
    const open = Math.round(5 * pulse(t, 6, 19, 29, 45));
    paint(hall);
    stretch(door, -7, 0, 1 - open / 7, 1);
    stretch(door, -7, 0, 1 - open / 7, 1, 15 - (7 - open));
    if (open) span(-open, 14, 1 + open * 2, open > 3 ? "Y" : "I");
    return canvas;
  };
})();
return templehall_16bit;
},
function(){
const restaurant_16bit = (() => {
  // レストラン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    C: "#deeeff", W: "#fffefa", M: "#7a1536", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d", j: "#541f25", H: "#7e3823",
    J: "#ab4e27", O: "#cd702f", T: "#ec9345", G: "#ffbf55",
    Y: "#fff393", I: "#ffd588", F: "#fff1c0", Q: "#104967",
    b: "#1a54b2", c: "#198be8", d: "#55cdff", n: "#bdffff"
  };

  const shop = { x: -24, y: -13, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKK...",
    "..KKKJIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTTTJKKK..",
    "..KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHKK..",
    "..KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHKK..",
    ".KKKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHKKK.",
    "KKKHJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHJHKKK",
    "KKHFFFHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIIIHKK",
    "KKHTIIIIIIIIIIIIIIIIIIIIIIIIIIjHHHHHHHHHHHjITJHKK",
    "KKHTIIIIIIIIIIIIIIIIIIIIIIIIIjIIIIITTTTTTTTjTJHKK",
    "KKHTIIIIIIIIIIIIIIIIIIIIIIIIIjJJJJJJJJJJJJHjTJHKK",
    "KKHTIIHHHHHHHHHHHHHHHHHHHHHIIjJJJJJJJJJJJJHjTJHKK",
    "KKHTIHQQQQQQQQQQQQQQQQQQQQQHIjJJJJJJJJJJJJHjTJHKK",
    "KKHTIHQQQQQQQQQQQQQQQQQQQQQHIjJDDDDDDDDDDDHjTJHKK",
    "KKHTIHQQQQQQQQQQQQQQQQQQQQQHIjJDnnnnnnnddDHjTJHKK",
    "KKHTIHQQQQQQQQQQQQQQQQQQQQQHIjJDnWWWnndddDHjTJHKK",
    "KKHTIHQQQQQQQQQQQQQQQQQQQQQHIjJDnWWWnddddDHjTJHKK",
    "KKHTIHQQQQQQQQQQQQQQQQQQQQQHIjJDnnnndddddDHjTJHKK",
    "KKHTIHQQQQQQQQQQQQQQQQQQQQQHIjJDnnnndddddDHjTJHKK",
    "KKHTIHQQQQQQQQQQQQQQQQQQQQQHIjJDnnnddddddDHjTJHKK",
    "KKHTIHQQQQQQQQQQQQQQQQQQQQQHIjJDnndddddddDHjTJHKK",
    "KKHTIHQQQQQQQQQQQQQQQQQQQQQHIjJDnddddddddDHjTJHKK",
    "KKHTIHQQQQQQQQQQQQQQQQQQQQQHIjJDdddddddddDHjTJHKK",
    "KKHTIHQQQQQQQQQQQQQQQQQQQQQHIjJDdddddddddDHjTJHKK",
    "KKHTIjHHHHHHHHHHHHHHHHHHHHHjIjJDDDDDDDDDDDHjTJHKK",
    "KKHTjTTTTTTTTTOOOOOOOOOOOOOOjjJYYJJHHHHHHJHjTJHKK",
    "KKHTjjHHHHHHHHHHHHHHHHHHHHHjjjJYYJJHHHHHHJHjTJHKK",
    "KKHTIjjjjjjjjjjjjjjjjjjjjjjjIjJJJJJHHHHHHJHjTJHKK",
    "KKHHOOOOOJOOOOOOOJOOOOOOOOOOOjJJJJJHHHHHHJHjHHHKK",
    "KKHHOOOOOJOOOOOOOJOOOOOOOOOOOjHJJJJJJJJJJHHjHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHDBBBBBBBBBBBBBDHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHDWWWWWWCCCCCCCCCDHHKK",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHDDBBBBBBBBBBBBBDDHKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDDDDDDDDKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "............................KKKKKKKKKKKKKKKKK...."
  ] };

  const glass = { x: -17, y: 1, rows: [
    "ddddddddddccccccbbb",
    "dddddddddcccccccbdb",
    "ddddddddccccccccddb",
    "dddddddccccccccdddb",
    "ddddddccccccccddddb",
    "dddddccccccccdddddb",
    "ddddccccccccddddddb",
    "dddccccccccddddddbb",
    "ddccccccccddddddbbb",
    "dbbbbbbbbddddddbbbb",
    "bbbbbbbbddddddbbbbb"
  ] };

  const lit = { x: -17, y: 1, rows: [
    "OOOOOOOOOOOOOOOOOOO",
    "YYYYYYYYYYGGGGGGGIO",
    "YYYYYYYYYGGGGGGGIIO",
    "YYYYYYYYGGGGGGGIIIO",
    "YYYYYYYGGGGGGGIIIIO",
    "YYYYYYGGGGGGGIIIIIO",
    "YYYYGGGGGGGGIIIIIIO",
    "YYYGGGGGGGGIIIIIIGO",
    "YYGGGGGGGGIIIIIIGGO",
    "YGGGGGGGGIIIIIIGGGO",
    "OOOOOOOOIIIIIIOOOOO"
  ] };

  const trim = { x: -18, y: 0, rows: [
    "........HH...........",
    "........HH...........",
    "..CCC...HH.FFF.......",
    "..CCC...HH.FFF.......",
    "HHHHHHHHHHHHHHHHHHHHH",
    "HHHHHHHHHHHHHHHHHHHHH",
    "........HH...........",
    "........HH...........",
    "........HH...........",
    "........HH...........",
    "........HH...........",
    "........HH..........."
  ] };

  const awning = { x: -25, y: -12, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKEERRREWWWERRREWWWERRREWWWERRREWWWERRREEKKK...",
    "...KKEERPRRWCWWEPRRECWWEPRRECWWEPRRRCWWWPRRREEKK...",
    "..KKKERPRRECWWERPRRWCWWEPRRECWWWPRRRECWWEPRRREKKK..",
    "..KKEEPRRRWCWWEPRRRWCWWEPRRRCWWWEPRRRCWWWEPRRREKK..",
    ".KKKERPRRWCWWWRPRRECWWWRPRRRWCWWEPRRRWCWWWPRRREKKK.",
    ".KKERPRRRWCWWEPRRRWCWWWRPRRRWCWWWRPRRRCWWWEPRRREKK.",
    "KKKRPRRRWCWWWRPRRRWCWWWRPRRRWCWWWRPRRRWCWWWRPRRRKKK",
    "KKEERRREEWWWEERRREEWWWEERRREEWWWEERRREEWWWEERRREEKK",
    "KKERRRRRWWWWWRRRRRWWWWWRRRRRWWWWWRRRRRWWWWWRRRRREKK",
    "KKEMRRRMSWWWSMRRRMSWWWSMRRRMSWWWSMRRRMSWWWSMRRRMEKK",
    "KKKMMMMMSSSSSMMMMMSSSSSMMMMMSSSSSMMMMMSSSSSMMMMMKKK",
    ".KKKMMMKKSSSKKMMMKKSSSKKMMMKKSSSKKMMMKKSSSKKMMMKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const sign = { x: -12, y: -28, rows: [
    "..........KKKKK..........",
    ".......KKKYYYYYKKK.......",
    "......KYYYYYYYYYYYK......",
    "....KKYYYRRRRREYYYYKK....",
    "...KGYYRRRRRRRRREYYYGK...",
    "..KGYYRRRRRRRRRRREEYYGK..",
    "..KYYRRERRERRRRRWWEEYYK..",
    ".KGYRRFEFFEFRRRRWWREEYGK.",
    ".KGYRRFEFFEFRRRWWWREEYGK.",
    "KGYRRRFEFFEFRRRWWWRREYYGK",
    "KGYRRRFFFFFFRRWWWWRREEYGK",
    "KGYRRRFFFFFFRRWWWWRREEYGK",
    "KGGERRRRWWRRRRWWWWREEEGGK",
    "KGGYRRRRWWRRRRRRWWREEYGGK",
    "KHGYERRRWWRRRRRRWWEEEYGHK",
    ".KGGEERRWWRRRRRRWWEEEGGK.",
    ".KHGGEERWWRRRRRRWWEEGGHK.",
    "..KGGGEEWWRRRREEWWEGGGK..",
    "..KHGGGYEEEEEEEEEYGGGHK..",
    "...KHHGGGGEEEEEGGGGHHK...",
    "....KKHGGGGGGGGGGGHKK....",
    "......KHHHGGGGGHHHK......",
    ".......KKKHHHHHKKK.......",
    "..........KKKKK.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 35, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const breeze = Math.sin(t * Math.PI / 12);
    paint(shop);
    paint(t >= 11 && t < 37 ? lit : glass);
    paint(trim);
    stretch(awning, 0, -10, 1, 1 + .1 * breeze);
    paint(sign);
    return canvas;
  };
})();
return restaurant_16bit;
},
function(){
const barberpole_16bit = (() => {
  // 理髪店のサインポール　12fps・16コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", a: "#15295e",
    b: "#1552af", c: "#148cef", d: "#4dcfff"
  };

  const casing = { x: -16, y: -27, rows: [
    "...........KKKKKKKKKKK...........",
    "........KKKKKKKKKKKKKKKKK........",
    "......KKKKKKBBBBBBBBBKKKKKK......",
    "....KKKKKBSSSSSSSSSSSBBBKKKKK....",
    "...KKKKSSAAAAAAAAASSSSSSBBKKKK...",
    "..KKKBSAAACCCCCAAAAASSSSSBBBKKK..",
    "..KKBSSAAACCCCCAAAAASSSSSSBBBKK..",
    ".KKKSSSAAAAAAAAAAAAASSSSSSSBBKKK.",
    ".KKDSSSSSAAAAAAAAASSSSSSSSSBBDKK.",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBBBDKKK",
    "KKDWWWWWWWWWWAAAAAAAAAAAAAAAAADKK",
    "KKDBSSSSSSSSSSSSSSSSSSSSSSSSBBDKK",
    "KKDDBBBBBBBBBBBBBBBBBBBBBBBBBDDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".KKKKDCDDDDDBBBBBBBBBDDDDDDDKKKK.",
    "..KKKDCDBDDDDDDDDDDDDDDDBDDDKKK..",
    "...KKDCDBBBBBDDDDDDDBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBBBBBBBBBBBBBBBBDDDKK...",
    "...KKDCDBBSSSSSSSSSSSBBBBDDDKK...",
    "..KKKDCSSAAAAAAAAASSSSSSBBDDKKK..",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBBBDKKK",
    "KKDWWWWWWWWWWAAAAAAAAAAAAAAAAADKK",
    "KKDBSSSSSSSSSSSSSSSSSSSSSSSSBBDKK",
    "KKDDBBBBBBBBBBBBBBBBBBBBBBBBBDDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".KKKDBSSSSSSSSSSSSSSSSSSSBBBDKKK.",
    "..KKDDDSSSSSSSSSSSSSSSSSBBDDDKK..",
    "..KKKDDDDBSSSSSSSSSSSBBBDDDDKKK..",
    "...KKKKDDDDDBBBBBBBBBDDDDDKKKK...",
    "....KKKKKDDDDDDDDDDDDDDDKKKKK....",
    "......KKKKKKKDDDDDDDKKKKKKK......",
    "........KKKKKKKKKKKKKKKKK........",
    "............KKKKKKKKK............"
  ] };

  const glaze = { x: -7, y: -12, rows: [
    "...............A",
    "WW.............A",
    "WW.............A",
    "WW.............A",
    "WW.............A",
    "WW.............A",
    "WW.............A",
    "WW.............A",
    "WW.............A",
    "...............A",
    "WW.............A",
    "WW.............A",
    "WW.............A",
    "WW.............A",
    "...............A",
    "...............A",
    "...............A",
    "...............A",
    "CC..........W..A",
    "CC..........W..A",
    "CC..........W..A",
    "CC..........W..A",
    "CC..........W..A",
    "CC.............A",
    "CC.............A",
    "...............A"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 16;
    paint(casing);
    const stripes = [["R", "P", "E", "M"], ["W", "W", "C", "A"], ["c", "d", "b", "a"], ["W", "W", "C", "A"]];
    for (let y = -13; y <= 13; y++) {
      for (let x = -8; x <= 8; x++) {
        const k = (y + Math.round(.7 * x) + t + 32) % 16;
        const tone = x > 5 ? 3 : x > 2 || x === -8 ? 2 : x <= -4 ? 1 : 0;
        dot(x, y, stripes[Math.floor(k / 4)][tone]);
      }
    }
    paint(glaze);
    return canvas;
  };
})();
return barberpole_16bit;
},
function(){
const clawmachine_16bit = (() => {
  // クレーンゲーム機　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", M: "#7a1536",
    R: "#f33743", P: "#ff7f7d", H: "#773520", J: "#af5126",
    G: "#ffbf24", Y: "#fff18b", F: "#fff4d0", b: "#1552af",
    c: "#148cef", d: "#4dcfff", n: "#a6f2ff", m: "#991647",
    r: "#da3973", p: "#ff84a9", u: "#ffced5"
  };

  const cabinet = { x: -21, y: -27, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrKKK.",
    "KKKrWWWWWWWWWWWWWuuuuuuuuuuuuuuuuuuuuuurKKK",
    "KKmpppWWWWppppppGYYYYYYYYYGpppppppppppprmKK",
    "KKmpppWWWWppppppGGGGGGGGGGGpppppppppppprmKK",
    "KKmrppppppppppppGGGGGGGGGGGppppppppppprrmKK",
    "KKmmrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrmmKK",
    "KKmpmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmrmKK",
    "KKmpDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDrmKK",
    "KKmpDDDAACCCCCCCCAAAAAAAAAAAAAAAAAAADDDrmKK",
    "KKmpDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDrmKK",
    "KKmpDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDrmKK",
    "KKmpDDccccccccccccccccccccccccccccccbDDrmKK",
    "KKmpDDccddddddddnnnnnnnnnndddddddddcbDDrmKK",
    "KKmpDDccdddddddnnnnnnnnnnddddddddddcbDDrmKK",
    "KKmpDDccdddddddnnnnnnnnnnddddddddddcbDDrmKK",
    "KKmpDDccddddddnnnnnnnnnndddddddddddcbDDrmKK",
    "KKmpDDccddddddnnnnnnnnnndddddddddddcbDDrmKK",
    "KKmpDDccdddddnnnnnnnnnnddddddddddddcbDDrmKK",
    "KKmpDDccdddddnnnnnnnnndddddddddddddcbDDrmKK",
    "KKmpDDccddddnnnnnnnnnndddddddddddddcbDDrmKK",
    "KKmpDDccdddnnnnnnnnnnddddddddddddddcbDDrmKK",
    "KKmpDDccdddnnnnnnnnnnddddddddddddddcbDDrmKK",
    "KKmpDDccddnnnnnnnnnndddddddddddddddcbDDrmKK",
    "KKmpDDccddnnnnnnnnnndddddddddddddddcbDDrmKK",
    "KKmpDDccdnnnnnnnnnnddddddddddddddddcbDDrmKK",
    "KKmpDDccdnnnnnnnnndddddddddddddddddcbDDrmKK",
    "KKmpDDccnnnnnnnnnndddddddddddddddddcbDDrmKK",
    "KKmpDDccnnnnnnnnnddddddddddddddddddcbDDrmKK",
    "KKmpDDccnnnnnnnnnddddddddddddddddddcbDDrmKK",
    "KKmpDDccnnnnnnnnccccccccccccccccccccbDDrmKK",
    "KKmpDDbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbDDrmKK",
    "KKmpDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDrmKK",
    "KKmpDMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMDrmKK",
    "KKmpMPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMrmKK",
    "KKmMMPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMmKK",
    "KKmMRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMmKK",
    "KKmMRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMmKK",
    "KKmMRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMmKK",
    "KKmMRPPPRRRRDDDDDDDDDDDDDRRRRRRRRRRRRRMMmKK",
    "KKmMRPPPRRRDBAAAAABBBBBBBDRRRRDAAADRRRMMmKK",
    "KKmMRPPPRRDKBBBBBBBBBBBBBKDRRDWWKWWDRRMMmKK",
    "KKmMRPPPRRDKKKKKKKKKKKKKKKDRRDSSKSADRRMMmKK",
    "KKmMRPPPRRDKKKKKKKKKKKKKKKDRRDSSKSADRRMMmKK",
    "KKmMRPPPRRDKKKKKKKKKKKKKKKDRRDASKAADRRMMmKK",
    "KKmMRPPPRRDKKKKKKKKKKKKKKKDRRDDAAADDRRMMmKK",
    "KKmMRPPPRRRDKKKKKKKKKKKKKDRRRRDDDDDRRRMMmKK",
    "KKKMMPPPRRRRDDDDDDDDDDDDDRRRRRRRRRRRRMMMKKK",
    ".KKMMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMMKK.",
    ".KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.",
    "..KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const panel = { x: -20, y: -15, rows: [
    ".....K...........................KKK.....",
    "....KWK.........................KSSCK....",
    "....KWK.........................KSSCK....",
    "....KWK...W.....................KSSCK....",
    "....KWK...W.....................KSSCK....",
    "....KWK..W......................KSSCK....",
    "....KWK..W......................KSSCK....",
    "....KWK.W.......................KSSCK....",
    "....KWK.W.......................KSSCK....",
    "....KWKW........................KSSCK....",
    "....KWK.........................KSSCK....",
    "....KWK.........................KSSCK....",
    "....KWK.........................KSSCK....",
    "....KWK.........................KSSCK....",
    "....KWK...KKK...................WSSCK....",
    "....KWK..KRRRK.................WKSSCK....",
    "....KWK.KPWWRRK................WKSSCK....",
    "....KWKKMPWWRRMK..............W.KSSCK....",
    "....KWKKMPPPRRMK................KSSCK....",
    ".....K.KMMRRRMMK................KSSCK....",
    "..KKKKKKKMMMMMKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KmrrrrrrrMMMrrrrrrrrrrrrJJJJJrrrrrrrrmK.",
    "KmWWWWWWDBKKKBDuuuuuuuuuYFFYYGGuuuuuuuumK",
    "KmpppppDWWWCCCCDpppppppHGGGGGGGHpppppprmK",
    "KmpppppDDBBBBBDDppppppppGGGGGGGppppppprmK",
    "KmrpppppDDDDDDDpppppppppppHHHpppppppprrmK",
    "KmmrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrmmK",
    ".KmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const hub = { x: -5, y: -19, rows: [
    "..KKKKKKK..",
    ".KDBBBBBDK.",
    "KDWWWAAAADK",
    "KDDBBBBBDDK",
    ".KDDDDDDDK.",
    "..KKKKKKK.."
  ] };

  const motor = { x: -5, y: -4, rows: [
    "...KKKKK...",
    "..KAAAAAK..",
    ".KAWWCAAAK.",
    "KDCWRRRAADK",
    "KDACRRRAADK",
    "KDDAAAAADDK",
    ".KDDDDDDDK.",
    "..KKDDDKK..",
    "....KKK...."
  ] };

  const left = { x: -8, y: -1, rows: [
    ".....KKK.",
    "....KCDDK",
    "...KCDDDK",
    "..KCDDDK.",
    ".KCDDDK..",
    "KCDDDK...",
    ".KCDDK...",
    ".KCDDK...",
    "..KCDDK..",
    "...KDDK..",
    "....KK..."
  ] };

  const right = { x: 1, y: -1, rows: [
    ".KK.....",
    "KWDK....",
    "KDWDK...",
    ".KDWDK..",
    "..KDWDK.",
    "...KDADK",
    "...KADDK",
    "...KADK.",
    "..KADDK.",
    "..KDDK..",
    "...KK..."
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
    const x = -6 + Math.round(11 * pulse(t, 2, 12, 42, 55));
    const y = -10 + Math.round(7 * pulse(t, 11, 19, 26, 39));
    const pinch = pulse(t, 20, 26, 36, 45);
    paint(cabinet);
    paint(hub, x);
    stroke(x, -15, x, y, 3, "D");
    stroke(x, -15, x, y, 1, "S");
    stroke(x, y, x, y + 6, 2, "B");
    tilt(left, 0, 0, -.48 * pinch, x, y);
    tilt(right, 0, 0, .48 * pinch, x, y);
    paint(motor, x, y);
    paint(panel);
    return canvas;
  };
})();
return clawmachine_16bit;
},
function(){
const capsulemachine_16bit = (() => {
  // カプセルトイ販売機　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", G: "#ffbf24",
    U: "#43b746", L: "#b1ed58", Q: "#104a64", X: "#1adac3",
    c: "#148cef", n: "#a6f2ff", h: "#9556e7", r: "#da3973"
  };

  const machine = { x: -22, y: -26, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKEEEEEEEEEEEEEEEEEEEEEEEEEEEKKK......",
    ".....KKKEWWWWWWWWWWWRRRRRRRRRRRRRRRREKKK.....",
    ".....KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK.....",
    ".....KKKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRKKK.....",
    ".....KKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMKKKK.....",
    "....KKKBCCnnnnnnnnnnDDDnnnnnnnnnnnnCCBKKK....",
    "...KKKBCCnnnDDDnnnDDUUUDDnnnnnnDDDnnCCBKKK...",
    "...KKBCCnnDDEEEDDDDWWWCCDDnnnDDhhhDDnCCBKK...",
    "..KKKCCnWWWWWWCCDDUWWWCCUDnnDDWWWCCDDnCCKKK..",
    ".KKKCCCnWWWWWWCCDBBBBBBBBBDnDhWWWCChDnCCCKKK.",
    ".KKBCCWWWWWBBBBBDUUUUUUUDDDDBBBBBBBBBDnCCBKK.",
    ".KKBCCWWDDEEEEEDDDUUUUDDRRRDDhhhhhhDDDnCCBKK.",
    "KKKCCDWWGGDDEDDcccDDUDDWWWCCDDhhhDDXXXDDCCKKK",
    "KKBCDDWWWCCDDDWWWCCDDDRWWWCCRDhhDDWWWCCCDCBKK",
    "KKBCDGWWWCCGDcWWWCCcDBBBBBBBBBDhDXWWWCCCDCBKK",
    "KKBDBBWWBBBDBBBBBBBBDDDDRRRRRRDDDBBBBBCCBDBKK",
    "KKBDGGGGGGGDDDDccccDDGGGDDRRDDLLLDDXXXCCXDBKK",
    "KKBDGGWWGGDDrrrDDcDDWWWCCDDDDWWWCCDDXXCCXDBKK",
    "KKKBDGWWGDDWWWCCDDDGWWWCCGDDLWWWCCLDXXXXDBKKK",
    ".KKBDDGGGDrWWWCCrDBBBBBBBBBDBBBBBBBBDXXDDBKK.",
    ".KKBBDDGDBBBBBBBBDGGGGGGGGGDLLLLLLLLDXDDBBKK.",
    ".KKKBBCDDrrrrrrrrDGGGGGGGGGDLLLLLLLLDDCBBKKK.",
    "..KKKBBCDrrrrrrrrrDGGGGGGGDDLLLLLLLDCCBBKKK..",
    "...KKBBBCDrrrrrrrDDDGGGGGDDDDLLLLLDDCBBBKK...",
    "...KKKBMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMBKKK...",
    "....KKMWWWWWWWWWWWPPPPPPPPPPPPPPPPPPPPMKK....",
    "....KKMERRRRRRRRRRRRMWWWMRRRRRRRRRRREEMKK....",
    "....KKMMEEEEEEEEEMWWWWWWWWWMEEEEEEEEEMMKK....",
    "....KKKMMMMMMMMMMWWWWWCCCWWWMMMMMMMMMMKKK....",
    ".....KKMRRRRRRRMWWWCCCCCCCCCWMRRREEEEMKK.....",
    ".....KKMRGGGRRMDWWCCCCCCCCCCCDMRRDDEEMKK.....",
    ".....KKMRGGGRRMWWWCCCCCCCCCCCWMRRDDEEMKK.....",
    ".....KKMRRRRRMDWWCCCCCCCCCCCCCDMRDDEEMKK.....",
    ".....KKMRRRRRMDWWCCCCCCCCCCCCCDMRDDEEMKK.....",
    ".....KKMRRRRRMDDWCCCCCCCCCCCCCDMREEEEMKK.....",
    ".....KKMRRRRRRMDWWCCCCCCCCCCCDMRREEEEMKK.....",
    ".....KKMRRRRRRMDDWCCCCCCCCCCCDMRREEEEMKK.....",
    ".....KKMRRRRRRRMDDWCCCCCCCCCDMRRREEEEMKK.....",
    ".....KKMRRRRRRRRMMDDDWCCCDDMMRRRREEEEMKK.....",
    ".....KKMRRRRRRRMMMMMMMMMMMMMMMRRREEEEMKK.....",
    ".....KKMRRRRRRMMDDDDDDDDDDDDDMMRREEEEMKK.....",
    ".....KKMRRRRRMMDDKKKKKKKKKKKDDMMREEEEMKK.....",
    ".....KKMRRRRRMDDKKKKKKKKKKKKKDDMREEEEMKK.....",
    ".....KKMRRRRRMDDKKKKKKKKKKKKKDDMREEEEMKK.....",
    ".....KKMRRRRRMDDKKKKKKKKKKKKKDDMREEEEMKK.....",
    ".....KKMERRRRMMDDKKKKKKKKKKKDDMMREEEEMKK.....",
    ".....KKKMEEEEEMMDDDDDDDDDDDDDMMEEEEEMKKK.....",
    "......KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK......",
    ".......KKKMMMMMMMMMMMMMMMMMMMMMMMMMKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  const handle = { x: -7, y: 5, rows: [
    "...KKKKKKKKK...",
    "..KBBBBBBBBBK..",
    ".KBWWWWWAAAABK.",
    "KDSSSSSSSSSSBDK",
    "KDBSSSSSSSSBBDK",
    ".KDBBBBBBBBBDK.",
    "..KDDDDDDDDDK..",
    "...KKKKKKKKK..."
  ] };

  const toy = { x: -5, y: -5, rows: [
    "....KKK....",
    "...KBBBK...",
    "..KBCCCBK..",
    ".KCWWWWCCK.",
    "KCCCCCCCCCK",
    "KXQQQQQQQXK",
    "KXXXCCCXXXK",
    ".KXXXXXXXK.",
    "..KBXXXBK..",
    "...KBBBK...",
    "....KKK...."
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
    const t = frame % 52;
    const spin = Math.PI * pulse(t, 2, 20, 35, 48);
    paint(machine);
    if (t > 17 && t < 42) {
      const bounce = Math.round(2 * pulse(t, 23, 25, 26, 29));
      const amount = pulse(t, 17, 23, 36, 42);
      stretch(toy, 0, 4, amount, amount, Math.round((1 - amount) * 4), 19 - bounce);
    }
    tilt(handle, 0, 8, spin);
    return canvas;
  };
})();
return capsulemachine_16bit;
},
function(){
const noren_16bit = (() => {
  // のれん　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", S: "#818db3", j: "#541f25",
    H: "#7e3823", T: "#ec9345", I: "#ffd588", a: "#171e4d",
    b: "#234191", c: "#355bc0", d: "#779fed"
  };

  const rod = { x: -27, y: -22, rows: [
    ".....KKKKK...KKKKK...KKKKK...KKKKK...KKKKK...KKKKK.....",
    "....KKKKKKK.KKKKKKK.KKKKKKK.KKKKKKK.KKKKKKK.KKKKKKK....",
    "..KKKKabaKKKKKabaKKKKKabaKKKKKabaKKKKKabaKKKKKabaKKKK..",
    ".KKKKadddaKKKadddaKKKadddaKKKadddaKKKadddaKKKadddaKKKK.",
    "KKKjHaccbaHHHaccbaHHHaccbaHHHaccbaHHHaccbaHHHaccbaHjKKK",
    "KKjIIaccbaIIIaccbaIITaccbaTTTaccbaTTTaccbaTTTaccbaTTjKK",
    "KKjjHaccbaHHHaccbaHHHaccbaHHHaccbaHHHaccbaHHHaccbaHjjKK",
    "KKKjjaccbajjjaccbajjjaccbajjjaccbajjjaccbajjjaccbajjKKK",
    ".KKKKabbbaKKKabbbaKKKabbbaKKKabbbaKKKabbbaKKKabbbaKKKK.",
    "..KKKDbbbcccbbbbbaaaaabbbbbbbbbbbcccbbbaaaabbbbbbDKKK..",
    "...KKDbbbcccbbbbbaaaaabbbbbbbbbbbcccbbbaaaabbbbbbDKK...",
    "...KKDbbbcccbbbbbaaaaabbbbbbbbbbbcccbbbaaaabbbbbbDKK...",
    "...KKDbbbcccbbbbbaaaaabbbbbbbbbbbcccbbbaaaabbbbbbDKK...",
    "...KKDbbbcccbbbbbaaaaabbbbbbbbbbbcccbbbaaaabbbbbbDKK...",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const left = { x: -23, y: -13, rows: [
    ".KKKKKKKKKKKKKK.",
    "KabddcbbbbbbbbaK",
    "KabddcSbbbbbbbaK",
    "KabddcSbbbbbbbaK",
    "KabddcSbbbbaabaK",
    "KabddcSbbbbaabaK",
    "KabddcSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabcccSbbbbaabaK",
    "KabSSSbbbbbaabaK",
    "KabSSSbbbbbaabaK",
    "KaaaaaaaaaaaaaaK",
    "KaaaaaaaaaaaaaaK",
    ".KKKKKKKKKKKKKK."
  ] };

  const center = { x: -8, y: -13, rows: [
    ".KKKKKKKKKKKKKKK.",
    "KabbccccbbbaabaaK",
    "KabbcddcbbbaabaaK",
    "KabbcddcbbbaabaaK",
    "KabbcddcbbbaabaaK",
    "KabbcddcbbbaabaaK",
    "KabbcddcbbbaabaaK",
    "KabbcddcbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbccccbbbaabaaK",
    "KabbSSSSbbbaabaaK",
    "KabbSSSSbbbaabaaK",
    "KaaaaaaaaaaaaaaaK",
    "KaaaaaaaaaaaaaaaK",
    ".KKKKKKKKKKKKKKK."
  ] };

  const right = { x: 8, y: -13, rows: [
    ".KKKKKKKKKKKKKK.",
    "KabcccbbbbbbbaaK",
    "KabddcbbbbbbbaaK",
    "KabddcbbbaaabaaK",
    "KabddcbbbaaabaaK",
    "KabddcbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabcccbbbaaabaaK",
    "KabSSSbbbaaabaaK",
    "KabSSSbbbaaabaaK",
    "KaaaaaaaaaaaaaaK",
    "KaaaaaaaaaaaaaaK",
    ".KKKKKKKKKKKKKK."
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
    paint(rod);
    const gust = pulse(t, 3, 14, 17, 35);
    const sway = Math.sin(t * Math.PI / 24);
    bend(left, (j, y) => j / 32 * (sway - gust * 4));
    bend(right, (j, y) => j / 32 * (sway + gust * 4));
    bend(center, j => j / 32 * Math.sin(t * Math.PI / 12) * 2, -Math.round(gust));
    return canvas;
  };
})();
return noren_16bit;
},
function(){
const paperlantern_16bit = (() => {
  // ちょうちん　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", D: "#502743", B: "#575677", S: "#818db3",
    A: "#acbfdf", W: "#fffefa", M: "#781935", E: "#bb1531",
    R: "#fa3a48", P: "#ff827e", G: "#ffbf24", Y: "#fff18b",
    o: "#ee623a"
  };

  const bail = { x: -12, y: -27, rows: [
    "........KKKKKKKKK........",
    "......KKBBBBBBBBBKK......",
    ".....KBBBBBBBBBBBBBK.....",
    "....KBBBBBBBBBBBBBBBK....",
    "...KBBBBBBBKKKBBBBBBBK...",
    "..KBBBBBBKK...KKBBBBBBK..",
    "..KBBBBBK.......KBBBBBK..",
    ".KBBBBBK.........KBBBBBK.",
    ".KBBBBK...........KBBBBK.",
    "KBBBBK.............KBBBBK",
    "KBBBBK.............KBBBBK",
    "KBBBBK.............KBBBBK",
    "KBBBK...............KBBBK",
    "KBBBK...............KBBBK",
    "KBBBK...............KBBBK",
    "KBBBK...............KBBBK",
    ".KKK.................KKK."
  ] };

  const silk = { x: -19, y: -18, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKK.........",
    "........KKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKDDDDDDDDDDDDDDDDDDDKKK.......",
    "......KKKDAAAAAAAASSSSSSSSSSSDKKK......",
    "......KKKDBBBBBBBBBBBBBBBBBBDDKKK......",
    "......KKKKDDDDDDDDDDDDDDDDDDDKKKK......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".....KKKRRRRPPPRRRRRRRRRRRREEEKKK......",
    "....KKKRRRPPEEEEEEEEEEEEEEEREEEKKK.....",
    "...KKKRRMMEEPPPPPPRRRRRRRRREEMMEKKK....",
    "...KKRRRPWWWWPPPPPPRRRRRRRRRRREEEKKK...",
    "..KKKRRPPWWWWPPPPPPPRRRRRRRRRREEEEKK...",
    ".KKKRRRPPPEEEEEEEEEEEEEEEEEEERREEEKKK..",
    ".KKRRMMPPPPPPPPPPPPPPRRRRRRRRMMMMMEKK..",
    ".KKRRRPPPPPPPPPPPPPPPRRRRRRRRRRREEEKKK.",
    ".KKRRRPPPPPPPPPPPPPPPRRRRRRRRRRREEEEKK.",
    "KKKRRRPMMMEEEEEEEEEEEEEEEEEEEMMMEEEEKK.",
    "KKRRMMMPPPPPPPPPPPPPPRRRRRRRRRRRMMMEKK.",
    "KKRRRRPPPPPPPPPPPPPPRRRRRRRRRRRRREEEKKK",
    "KKRRRRPPPPPPPPPPPPPPRRRRRRRRRRRRREEEEKK",
    "KKRMMMMMMMEEEEEEEEEEEEEEEEEEEMMMMMMMEKK",
    "KKRRRRRRRPPPPPPPPPRRRRRRRRRRRRRRREEEEKK",
    "KKERRRRRRRPPPPPPPRRRRRRRRRRRRRRREEEEEKK",
    "KKEMRRRRRRRRPPPRRRRRRRRRRRRRRRRREEEMEKK",
    "KKMRMMMMMMEEEEEEEEEEEEEEEEEEEMMMMMMEMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMKK",
    "KKKERRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEKKK",
    ".KKEMMMMMRRRRRRRRRRRRRRRRRRRRRMMMMMEKK.",
    ".KKMERRRRMEEEEEEEEEEEEEEEEEEEMEEEEEMKK.",
    ".KKKEERRRRRRRRRRRRRRRRRRRRRRREEEEEEKKK.",
    "..KKMEERRRRRRRRRRRRRRRRRRRRREEEEEEMKK..",
    "..KKKEMMMMERRRRRRRRRRRRRRRREEMMMMEKKK..",
    "...KKMEEEEREEEEEEEEEEEEEEEEEEEEEEMKK...",
    "...KKKMEEEEERRRRRRRRRRREEEEEEEEEMKKK...",
    "....KKKMEEEEEEERRRRREEEEEEEEEEEMKKK....",
    ".....KKMMEEEEEEEEEEEEEEEEEEEEEMMKK.....",
    ".....KKKMMMEEEEEEEEEEEEEEEEEMMMKKK.....",
    "......KKKKKDDDDDDDDDDDDDDDDDKKKKK......",
    ".......KKKAAAAAAASSSSSSSSSSSSKKK.......",
    ".......KKKDBBBBBBBBBBBBBBBBDDKKK.......",
    ".......KKKKDDDDDDDDDDDDDDDDDKKKK.......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKK........",
    ".........KKKKKKKKKKKKKKKKKKKKK........."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(bail);
    const sway = Math.sin(t * Math.PI / 24);
    const glow = pulse(t, 2, 12, 17, 33);
    silk.rows.forEach((row, j) => {
      const y = j + silk.y;
      const dx = Math.round((y + 14) * .1 * sway);
      for (let i = 0; i < row.length; i++) {
        const x = i + silk.x;
        let c = row[i];
        const d = x * x + .75 * (y - 3) ** 2;
        if (d < glow * 205 && "REP".includes(c)) c = c === "E" ? "o" : d < glow * 68 ? "Y" : "G";
        dot(x + dx, y, c);
      }
    });
    return canvas;
  };
})();
return paperlantern_16bit;
},
function(){
const tatami_16bit = (() => {
  // 畳　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    H: "#7e3823", J: "#ab4e27", T: "#ec9345", Y: "#dcec82",
    F: "#eefa9a", N: "#72822e", U: "#94af3c", L: "#c7d85d",
    a: "#1d2646", b: "#2e4773", c: "#4e729c"
  };

  const mat = { x: -27, y: -18, rows: [
    "..................................KKK..................",
    "................................KKKKKKK................",
    "..............................KKKKKaKKKKK..............",
    "............................KKKKKaacbaKKKKK............",
    "..........................KKKKKaaccbbaaNKKKKK..........",
    "........................KKKKKaaccbbbaaUUNNKKKKK........",
    ".......................KKKKaaccbbbaaUYYUUUNNKKKKK......",
    ".....................KKKKaaccbbbaaUFFUUYYUUUNNKKKKK....",
    "...................KKKKKaccbbbaaUYYUUFFUULUUUUNNKKKKK..",
    ".................KKKKKabcbbbaaUYYUUYYUULUULLUUUUNaKKKK.",
    "...............KKKKKabccbbaaUFFUUYYUULUULLUUNLUaacbaKKK",
    ".............KKKKKaaccbbaaaYYUUFFUULUULLUUNLUaaccbbaaKK",
    "............KKKKaaccbbaaaYYUUYYUULUULLUUNLUaaccbbbaaBKK",
    "..........KKKKaaccbbbaaFFUUYYUULUULLUUNLUNaccbbbaaBBBKK",
    "........KKKKKabcbbbaaYYUUFFUULUULLUUNLUNaccbbbaaBBBSBKK",
    "......KKKKKabccbbaaUUUUYYUULUULLUUNLUNaccbbbaaBBBSSBBKK",
    "....KKKKKabccbbaaUUYYUUUULUULLUUNLUNabcbbbaaaBBSSBBBBKK",
    "..KKKKKabccbbaaaUFFUUYYUUULLUUNLUNNbccbbaaaBBSSBBBBBDKK",
    ".KKKKabccbbaaaUYYUUFFUULUUUUNLUNNaccbbaaaBBSSBBBBBDDKKK",
    "KKKabccbbaaaUYYUUYYUULUULLUUUNNaccbbaaaBBBSBBBBBDDKKKK.",
    "KKabcbbaaaUFFUUYYUULUULLUUNLUUccbbbaaaBBSSBBBBDDKKKKK..",
    "KKabbaaaUYYUUFFUULUULLUUNLUNbcbbbaaaBBSSBBBBDDKKKKK....",
    "KKaaaaUUUUUYYUULUULLUUNLUNbccbbaaaBBSSBBBBDDKKKKK......",
    "KKaaaaHNUUUUULUULLUUNLUNbccbbaaaaBSSBBBBBDKKKKK........",
    "KKaaaaTTHNUUUULLUUNLUNbccbbaaaaBSSBBBBBDDKKKK..........",
    "KKaaaaTTTTHNUUUUNLUNbccbbaaaaBBSBBBBBDDKKKK............",
    "KKaaaaTTTTTTHNUUUNbccbbaaaaBBSSBBBBDDKKKKK.............",
    "KKKDaaJJJTTTTTHNUbcbbaaaaaBSSBBBBDDKKKKK...............",
    ".KKKKDJJJJJTTTTTabbaaaaaBSSBBBBDDKKKKK.................",
    "..KKKKKDJJJJJTTTaaaaaaBSSBBBBBDKKKKK...................",
    "....KKKKKDJJJJJJaaaaBBSBBBBBDDKKKK.....................",
    "......KKKKKDJJJJaaaaBBBBBBDDKKKK.......................",
    "........KKKKKDJJaaaaBBBBDDKKKKK........................",
    "..........KKKKKDJaaaBBDDKKKKK..........................",
    "............KKKKKDJaDDKKKKK............................",
    "..............KKKKKDKKKKK..............................",
    "................KKKKKKK................................",
    "..................KKK.................................."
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
    const t = frame % 40;
    paint(mat);
    if (t < 32) {
      const x = -18 + t;
      const y = 4 - Math.round((x + 23) * .54);
      stroke(x, y, x + 9, y + 5, 1, "Y");
      const i = t % 7;
      stroke(x + i, y + Math.round(i / 2), x + i + 3, y + 2 + Math.round(i / 2), 1, "F");
    }
    return canvas;
  };
})();
return tatami_16bit;
},
function(){
const hibachi_16bit = (() => {
  // 火鉢　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", M: "#7a1536",
    E: "#bd1734", R: "#f33743", O: "#e67926", G: "#ffbf24",
    Y: "#fff18b", a: "#15295e", b: "#1552af", c: "#148cef",
    d: "#4dcfff", n: "#a6f2ff", o: "#ec5632"
  };

  const pot = { x: -25, y: -18, rows: [
    "....................KKKKKKKKKKK....................",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "..........KKKKKKKKKKKdddddddddKKKKKKKKKKK..........",
    "........KKKKKKddddddWWWWWWWWWddddddddKKKKKK........",
    "......KKKKKdddWWWWWWWaaaaaaaaaWWWWWdddddKKKKK......",
    "....KKKKKddWWWWaaaaaaaaaaaaaaaaaaaaaWWddddKKKKK....",
    "...KKKKdWWWWaaaaaaaaaBBBBBBBBBaaaaaaaaaWWdddKKKK...",
    "..KKKddWWWaaaaaBBBBBBBMRRRRRMBBBBBBBaaaaaWddddKKK..",
    "..KKddWWWaaaBBBBBBMRRRRRRRRRRRRRMBBBBBBaaaWddddKK..",
    ".KKKdWWWaaBBBBAAMRRRRRRRRRRRRRRRRRMBBBBBBaaWdddKKK.",
    ".KKdWWWaaBBAACCMMRRRRRRRRRRRRRRRRRMMAABBBBaaWdddKK.",
    ".KKdWWWaBAACCCMMRRRRRRRRRRRRRRRRRRRMMAAABBBaWdddKK.",
    ".KKdWWWaBAWWWWMMMRRRRRRRRRRRRRRRRRMMMAAABBBaWdddKK.",
    ".KKCdWWWACWWWWMMMRRRRRRRRRRRRRRRRRMMMAAAABBWdddCKK.",
    ".KKKddWWWACCCCCMMMMRRRRRRRRRRRRRMMMMAAAABBWddddKKK.",
    ".KKKCddWWAACCCCCMMMMMMMRRRRRMMMMMMMAAAAABWddddCKKK.",
    ".KKbdCCdWWWAACCCCCMMMMMMMMMMMMMMMAAAAABWWdddCCbbKK.",
    "KKKbddCCCddWWWAAAACCCCMMMMMMMAAAAAABWWddddCCCbbbKKK",
    "KKbcdddCCCCdddWWWWWWAAAAAAAAABWWWWWdddddCCCCbbbbbKK",
    "KKbcddCCCCCCCCddddddWWWWWWWWWddddddddCCCCCccbbbbbKK",
    "KKbccdCCCCddCCCCCCCCCdddddddddCCCCCCCCCcccccbbbbbKK",
    "KKbccdCCCCdddddCCCCCCCCCCCCCCCCCCCCCccccccccbbbbbKK",
    "KKbcccCCCCdddddddddddCCCCCCCCCdcccccccccccccbbbbbKK",
    "KKabccCCCCdddddddddddddddddddddccccccccccccbbbbbaKK",
    "KKKbcccdnnnnddddddddddddddddddcccccccccccccbbbbbKKK",
    ".KKabcccnnnndddddddddddddddddcccccccccccccbbbbbaKK.",
    ".KKabcccnnnnddddddddddddddddccccccccccccccbbbbbaKK.",
    ".KKKabccccdddddddddddddddddccccccccccccccbbbbbaKKK.",
    "..KKKabcccccdddddddddddddcccccccccccccccbbbbbaKKK..",
    "...KKaabccccccccdddddccccccccccccccccccbbbbbaaKK...",
    "...KKKaabcccccccccccccccccccccccccccccbbbbbaaKKK...",
    "....KKKaabbcccccccccccccccccccccccccbbbbbbaaKKK....",
    ".....KKKaaabbcccccccccccccccccccccbbbbbbaaaKKK.....",
    "......KKKKaaabbcccccccccccccccccbbbbbbaaaKKKK......",
    ".......KKKKDaaaabbbbcccccccbbbbbbbbaaaaDKKKK.......",
    ".........KKDDDaaaaaaaabbbbbbbaaaaaaaaDDDKK.........",
    ".........KKKDDbbbaaaaaaaaaaaaaaaaabbDDDKKK.........",
    "..........KKKDDDDDDDDDaaaaaaaDDDDDDDDDKKK..........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKK............"
  ] };

  const ember = { x: -12, y: -11, rows: [
    "........RGGGGGR........",
    "....RGGGGGGGGGGGGGR....",
    "..RGGGGYYYYYGGGGGGGGR..",
    ".RRGGYYYYYYYYYGGGGGGRR.",
    "RRGGYYYYYYYYYYYGGGGGGRR",
    "RRRYYYYYYYYYYYYYGGGGRRR",
    "RRRGYYYYYYYYYYYGGGGGRRR",
    ".RRRRYYYYYYYYYGGGGRRRR.",
    "..RRRRRYYYYYGGRRRRRRR..",
    "....RRRRRRRRRRRRRRR....",
    "........RRRRRRR........"
  ] };

  const coals = { x: -11, y: -14, rows: [
    "....KK..................",
    "...KBBKKKK.......KK.....",
    "...KSSSBBKKKKK..KDDKK...",
    "..KBSSSBBBBBBKKKKDBBDKK.",
    "..KBBBBBBBBBBBBKDBBBBBBK",
    "..KKKKBBBBBBBBKKDBBBBBDK",
    ".KKDDDDDDDDDDKKEBBBBBBK.",
    ".KKDDDDDDDDDDRREDDBBBDK.",
    "KKDDOODDEEEEKRRDDDDDDK..",
    "KKKKOODDDDKKKKDDDDDDDK..",
    ".KKKKKDDDDKKKDDDDDDDK...",
    "....KKKKKKKKKKKKEEKK....",
    "...KKKKKKKKKKKKKEEK.....",
    "....KKKKKKKKKKKKKK......",
    ".........KKKKKK........."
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
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    paint(pot);
    const heat = pulse(t, 2, 11, 17, 31);
    if (heat > .25) stretch(ember, 0, -6, .7 + .34 * heat, heat);
    paint(coals);
    if (heat > .25) {
      span(-4, -6, 6, heat > .7 ? "G" : "o");
      stroke(1, -6, 3, -9, 1, heat > .75 ? "Y" : "R");
      if (heat > .8) span(-1, -6, 3, "Y");
    }
    if (t > 7 && t < 21) {
      const h = t - 7;
      const x = 2 + Math.round(Math.sin(h * .65));
      disk(x, -10 - h, h > 10 ? 0 : 1, "o");
      dot(x, -11 - h, "Y");
    }
    return canvas;
  };
})();
return hibachi_16bit;
},
function(){
const stonelantern_16bit = (() => {
  // 石灯籠　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#443047", B: "#5c5b7a", S: "#8496b8",
    A: "#b7c7e0", C: "#dfeefa", W: "#fffef6", R: "#f33743",
    H: "#783b28", J: "#a64e29", O: "#cb7130", G: "#ffb735",
    F: "#fff2cf"
  };

  const stone = { x: -23, y: -29, rows: [
    "......................KKK......................",
    "....................KKKKKKK....................",
    "..................KKKKKSKKKK...................",
    ".................KKKKSSSSBKKK..................",
    "................KKKSACCCSSBKKK.................",
    "................KKSSSCCCSSSBKKK................",
    "................KKSSAAAAASSBDKK................",
    "...............KKKSSSSSSSSSBDKKK...............",
    "..............KKKKDSSSSSSSBDDKKKK..............",
    ".............KKKDBBDDSSSBBDDBBDKKK.............",
    ".............KKDCCCCDDDDDDDAAAADKK.............",
    "............KKKDDBBBBBDDDBBBBBDDKKK............",
    "...........KKKKSDDDDDDDDDDDDDDDBKKKK...........",
    ".........KKKKBAAAAAAASSSSSSSSBBBBDKKKK.........",
    "......KKKKKKSAAAAAAASSSSSSSSSSBBBBBKKKKK.......",
    "....KKKKKKSAAAAAAAASSSSSSSSSSSSBBBBBDKKKKK.....",
    ".KKKKKKSSAAAAAAAASSSSSSSSSSSSSSSBBBBBBDKKKKKKK.",
    "KKKKKSSSAAAAASSSSSSSSSSSSSSSSSSSSBBBBBBBBKKKKKK",
    "KKBSSSCCCCCCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKK",
    "KKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKKKKKKKKKKKDAABKHJJJJJJJJJJHHKBSSDKKKKKKKKKKKK",
    ".KKKKKKKKKKKDAABKHJJOOOOOOOJHHKBSSDKKKKKKKKKKK.",
    "..........KKDAABKHJJOOOOOOOJHHKBSSDKK..........",
    "..........KKDAABKHJJOOOOOOOJHHKBSSDKK..........",
    "..........KKDAABKHJJOOOOOOOJHHKBSSDKK..........",
    "..........KKDAABKHJJOOOOOOOJHHKBSSDKK..........",
    "..........KKDAABKHJJOOOOOOOJHHKBSSDKK..........",
    "........KKKKDAABKHJJOOOOOOOJHHKBSSDKKKK........",
    ".......KKKKKDAABKHJJJJJJJJJJHHKBSSDKKKKK.......",
    "......KKKDBBDDDDKKKKKKKKKKKKKKKDDDDBBDKKK......",
    "......KKDWWWWWWWWWWWAAAAAAAAAAAAAAAAAADKK......",
    "......KKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDKK......",
    "......KKDBSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKK......",
    "......KKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKK......",
    "......KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK......",
    ".......KKKKKKKKKKKBSSSSSSSBBBKKKKKKKKKKK.......",
    "........KKKKKKKKKKBAAASSSSBBBKKKKKKKKKK........",
    "...............KKBBAAASSSSSBBBKK...............",
    "...............KKBSAAASSSSSBBBKK...............",
    "...............KKBSAAASSSSSBBBKK...............",
    "..............KKKBSAAASSSSSBBBKKK..............",
    "............KKKKBSAAAASSSSSSBBBKKKK............",
    "...........KKKKBSAAAAAASSSSSSBBBKKKK...........",
    "..........KKKBBSAAAAAAAASSSSSSBBBBKKK..........",
    ".........KKKBBSAAAAAAAAAASSSSSSBBBBKKK.........",
    "........KKKBBSSSSSSSSSSSSSSSSSSSBBBBKKK........",
    ".......KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.......",
    "......KKKBWWWWWWWWWWWAAAAAAAAAAAAAAAABKKK......",
    "......KKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDKK......",
    "......KKDBSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKK......",
    "......KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK......",
    ".......KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  const fire = { x: -5, y: -8, rows: [
    "......R....",
    ".....RRR...",
    ".....RGRR..",
    "....RGGGR..",
    ".R..RFGGRR.",
    ".RGRGFFGGR.",
    ".RGGFFFGGRR",
    "RGGGFFFFGGR",
    "RGGFFFFFGGR"
  ] };

  const bars = { x: -6, y: -8, rows: [
    ".....DD......",
    ".....DD......",
    ".....DD......",
    "DDDDDDDDDDDDD",
    ".....DD......",
    ".....DD......",
    ".....DD......",
    ".....DD......",
    ".....DD......",
    ".....DD......"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const heat = .72 - .22 * Math.cos(t * Math.PI / 12) - .1 * Math.sin(t * Math.PI / 4);
    paint(stone);
    stretch(fire, 0, 0, 1, heat);
    if (heat > .74) {
      span(-6, 2, 13, "O");
      span(-4, -8, 9, "J");
    }
    paint(bars);
    return canvas;
  };
})();
return stonelantern_16bit;
}
]);
