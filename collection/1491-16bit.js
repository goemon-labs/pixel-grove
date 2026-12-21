window.pixelBatch("1491-16bit",[
function(){
const logout_16bit = (() => {
  // ログアウト　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", H: "#78311a", J: "#b44b15",
    O: "#db7510", T: "#ff8a14", G: "#ffb72a", Y: "#ffeb67",
    a: "#143478", b: "#1959be", c: "#1f91f4", d: "#5dcaff",
    n: "#abefff"
  };

  const exitFrame = { x: -2, y: -2, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKaaaaaaaaaaaaaaaaaaaaaaaKKK..",
    ".KKKaWWWWWWWnnnnnnnnnccccccaaKKK.",
    "KKKaccccccccccccccccccccccccbaKKK",
    "KKaccccccccccccccccccccccccccbaKK",
    "KKacccbbbbbbbbbbbbbbbbbbbbcccbaKK",
    "KKadccbbbbbbbbbbbbbbbbbbbbbbcbaKK",
    "KKadccbbaaaaaaaaaaaaaaaaabbbbbaKK",
    "KKadccbbaKKKKKKKKKKKKKKKabbbbbaKK",
    "KKadccbbaKKKKKKKKKKKKKKKabbbbbaKK",
    "KKadccbbaKK...........KKaaaaaaaKK",
    "KKadccbbaKK...........KKaaaaaaaKK",
    "KKadccbbaKK...........KKKKKKKKKKK",
    "KKadccbbaKK............KKKKKKKKK.",
    "KKadccbbaKK......................",
    "KKadccbbaKK......................",
    "KKadccbbaKK......................",
    "KKadccbbaKK......................",
    "KKadccbbaKK......................",
    "KKadccbbaKK......................",
    "KKadccbbaKK......................",
    "KKadccbbaKK......................",
    "KKadccbbaKK......................",
    "KKadccbbaKK......................",
    "KKadccbbaKK......................",
    "KKadccbbaKK......................",
    "KKadccbbaKK......................",
    "KKadccbbaKK......................",
    "KKadccbbaKK......................",
    "KKadccbbaKK......................",
    "KKadccbbaKK......................",
    "KKadccbbaKK......................",
    "KKadccbbaKK......................",
    "KKadccbbaKK............KKKKKKKKK.",
    "KKacccbbaKK...........KKKKKKKKKKK",
    "KKacccbbaKKKKKKKKKKKKKKKaaaaaaaKK",
    "KKacccbbaKKKKKKKKKKKKKKKaabbbbaKK",
    "KKacccbbaaaaaaaaaaaaaaaaaabbbbaKK",
    "KKacccbbaaaaaaaaaaaaaaaaaabbbbaKK",
    "KKacccbbbbbbbbbbbbbbbbbbbbbbbbaKK",
    "KKaccccccccccccccccccccccccbbbaKK",
    "KKabccccccccccccccccccccccccbbaKK",
    "KKKabbbbbbbbbbbbbbbbbbbbbbbbbaKKK",
    ".KKaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.",
    ".KKKaaaaaaaaaaaaaaaaaaaaaaaaKKK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const door = { x: 0, y: 1, rows: [
    "..............KK...",
    "..........KKKKaaKK.",
    ".......KKKaaaabbaaK",
    "...KKKKaaaabddcbaaK",
    ".KKaaaabbcnnndcbaaK",
    "KaaabccdnWnnndcbaaK",
    "KabccdnWWnndddcbaaK",
    "KabdnWWnndddddcbaaK",
    "KabdnnndddddddcbaaK",
    "KabdddddddddddcbaaK",
    "KabddddddddddccbaaK",
    "KabddddddddddccbaaK",
    "KabdddddddddcccbaaK",
    "KabddddddddccccbaaK",
    "KabdddddddcccccbaaK",
    "KabdddddddcccccbaaK",
    "KabddddddccccccbaaK",
    "KabdddddcccccccbaaK",
    "KabdddddcccccccbaaK",
    "KabddddccccccccbaaK",
    "KabdddcJJJcccccbaaK",
    "KabddcYYYGcccccbaaK",
    "KabddcHGGGHccccbaaK",
    "KabdcccGGGcccccbaaK",
    "KabcccccHccccccbaaK",
    "KabccccccccccccbaaK",
    "KabccccccccccccbaaK",
    "KabccccccccccccbaaK",
    "KabccccccccccccbaaK",
    "KabccccccccccccbaaK",
    "KabccccccccccccbaaK",
    "KabccccccccccccbaaK",
    "KabccccccccccccbaaK",
    "KabccccccccccccbaaK",
    "KabccccccccccccbaaK",
    "KabccccccccccccbaaK",
    "KabccccccccccccbaaK",
    "KabccccccccccccbaaK",
    "KabbbbcccccccccbaaK",
    "KaaabbbbbbbbcccbaaK",
    ".KKaaaabbbbbbbbbaaK",
    "...KKKaaaaabbbbbaaK",
    "......KKKKaaaabbaaK",
    "..........KKKaaaKK.",
    ".............KKK..."
  ] };

  const arrow = { x: 13, y: 7, rows: [
    ".....................K...............",
    "...................KKHK..............",
    "..................KHHJHK.............",
    ".................KHJOJJHK............",
    ".................KHJYYJJHK...........",
    ".................KHJYWWJJHK..........",
    ".................KHJTWWWOJHK.........",
    ".................KHJTGWWWOJHKK.......",
    ".................KHJTGGWWWOJJHK......",
    "...KKKKKKKKKKKKKKKHJTGGGWWYOJJHK.....",
    "..KHHHHHHHHHHHHHHHHJTGGGGYYYOJJHK....",
    ".KGYWWWWWWWWYYYYYYYYGGGGGGYYYOOJHK...",
    "KHGYWWWWWWWWYYYYYYYYGGGGGGGYYYOOJHK..",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGGYYYOOJHK.",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGGGYYTOOJHK",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTOJHK",
    "KHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJHK",
    "KHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJHHK",
    "KHOOOOOOOOOOOOOOOOOOTTTTTTTTTOOOJHHK.",
    "KHOOOOOOOOOOOOOOOOOOTTTTTTTTOOJJHHK..",
    ".KJJJJJJJJJJJJJJJJJJTTTTTTTOOJHHHK...",
    "..KHHHHHHHHHHHHHHHHJTTTTTOOOJHHHK....",
    "...KKKKKKKKKKKKKKKHJTTTTOOJJHHHK.....",
    ".................KHJTTTOOJJHHHK......",
    ".................KHJTOOOJJHHHK.......",
    ".................KHJOOJJJHHKK........",
    ".................KHJOJJHHHK..........",
    ".................KHJJJHHHK...........",
    ".................KHHJHHHK............",
    "..................KHHHHK.............",
    "...................KKHK..............",
    ".....................K..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 12, 1, 1);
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
    const t = frame % 48;
    const away = pulse(t, 4, 16, 24, 39);
    paint(exitFrame);
    stretch(door, 1, 22, .94 + .26 * away, 1);
    paint(arrow, Math.round(4 * away));
    return canvas;
  };
})();
return logout_16bit;
},
function(){
const fullscreenexit_16bit = (() => {
  // 全画面を解除　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const topLeft = { x: -2, y: -2, rows: [
    "...........KKKKKKKKK.",
    "..........KKKKKKKKKKK",
    ".........KKKWWWWnnnKK",
    ".........KKWdddddddKK",
    ".........KKddccccbaKK",
    ".........KKddccccbaKK",
    ".........KKddccccbaKK",
    ".........KKddccccbaKK",
    ".........KKddccccbaKK",
    "..KKKKKKKKKddccccbaKK",
    ".KKKKKKKKKKddccccbaKK",
    "KKKWWWWnnnnccccccbaKK",
    "KKWddddddddccccccbaKK",
    "KKddcccccccccccccbaKK",
    "KKddcccccccccccccbaKK",
    "KKddcccccccccccccbaKK",
    "KKddbbbbbbbbbbbbbbaKK",
    "KKddbbbbbbbbbbbbbbaKK",
    "KKddaaaaaaaaaaaaaaKKK",
    "KKKKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKKKKKKK.."
  ] };

  const topRight = { x: 28, y: -2, rows: [
    ".KKKKKKKKK...........",
    "KKKKKKKKKKK..........",
    "KKWWWWnnnKKK.........",
    "KKdddddddnKK.........",
    "KKddccccbdKK.........",
    "KKddccccbaKK.........",
    "KKddccccbaKK.........",
    "KKddccccbaKK.........",
    "KKddccccbaKK.........",
    "KKddccccbaKKKKKKKKK..",
    "KKddccccbaKKKKKKKKKK.",
    "KKddccccccnnnnnnnnKKK",
    "KKddccccccddddddddnKK",
    "KKddcccccccccccccbdKK",
    "KKddcccccccccccccbaKK",
    "KKddcccccccccccccbaKK",
    "KKddbbbbbbbbbbbbbbaKK",
    "KKddbbbbbbbbbbbbbbaKK",
    "KKKddaaaaaaaaaaaaaaKK",
    ".KKKKKKKKKKKKKKKKKKKK",
    "..KKKKKKKKKKKKKKKKKK."
  ] };

  const bottomLeft = { x: -2, y: 28, rows: [
    ".KKKKKKKKKKKKKKKKKK..",
    "KKKKKKKKKKKKKKKKKKKK.",
    "KKWWWWnnnnnnnnnnnnKKK",
    "KKddddddddddddddddnKK",
    "KKddcccccccccccccbdKK",
    "KKddcccccccccccccbaKK",
    "KKddcccccccccccccbaKK",
    "KKddbbbbbbbccccccbaKK",
    "KKddbbbbbbbccccccbaKK",
    "KKKddaaaaaaccccccbaKK",
    ".KKKKKKKKKKddccccbaKK",
    "..KKKKKKKKKddccccbaKK",
    ".........KKddccccbaKK",
    ".........KKddccccbaKK",
    ".........KKddccccbaKK",
    ".........KKddccccbaKK",
    ".........KKddbbbbbaKK",
    ".........KKddbbbbbaKK",
    ".........KKKddaaaaaKK",
    "..........KKKKKKKKKKK",
    "...........KKKKKKKKK."
  ] };

  const bottomRight = { x: 28, y: 28, rows: [
    "..KKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKKKKKKKKK",
    "KKKWWWWnnnnnnnnnnnnKK",
    "KKWddddddddddddddddKK",
    "KKddcccccccccccccbaKK",
    "KKddcccccccccccccbaKK",
    "KKddcccccccccccccbaKK",
    "KKddccccccbbbbbbbbaKK",
    "KKddccccccbbbbbbbbaKK",
    "KKddccccccaaaaaaaaKKK",
    "KKddccccbaKKKKKKKKKK.",
    "KKddccccbaKKKKKKKKK..",
    "KKddccccbaKK.........",
    "KKddccccbaKK.........",
    "KKddccccbaKK.........",
    "KKddccccbaKK.........",
    "KKddbbbbbaKK.........",
    "KKddbbbbbaKK.........",
    "KKddaaaaaKKK.........",
    "KKKKKKKKKKK..........",
    ".KKKKKKKKK..........."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const inward = pulse(t, 5, 15, 22, 35);
    const offset = Math.round(3 * inward - pulse(t, 35, 37, 38, 42));
    paint(topLeft, offset, offset);
    paint(topRight, -offset, offset);
    paint(bottomLeft, offset, -offset);
    paint(bottomRight, -offset, -offset);
    return canvas;
  };
})();
return fullscreenexit_16bit;
},
function(){
const hidden_16bit = (() => {
  // 非表示　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", D: "#453049", B: "#59587b", S: "#7182ad",
    A: "#9dbae5", C: "#deefff", W: "#fffffb", M: "#9b1136",
    E: "#cd1737", R: "#fa3745", P: "#ff7371", I: "#ffada0",
    a: "#143478", b: "#1959be", c: "#1f91f4", n: "#abefff"
  };

  const eye = { x: -2, y: 4, rows: [
    "....................KKKKKKKKKKKKKK.....................",
    "..................KKKKKKKKKKKKKKKKKKK..................",
    "...............KKKKKKDDDDDDDDDDDDKKKKKKK...............",
    ".............KKKKKKDDDDDDBBBBBBBDDDDKKKKKK.............",
    "............KKKKDDDBSSAAAAAAAAAAABBDDDDKKKK............",
    "...........KKKDDDBSSAAAAAAAAAAAAAAABBBBDDKKK...........",
    ".........KKKKDDBSSCCAAAAAAAAAAAAAAAAASBBBDKKKK.........",
    "........KKKKDBBSCCCCAAAAAAAAAAAAAAAAAAASBBDKKKK........",
    ".......KKKDBBSCCCCCAADDDDDDDDDDDDAAAAAAAASBDDKKK.......",
    "......KKKDBSCCCCCAADDDCCCCCCCCCCCDDAAAAAAAABDDKKK......",
    ".....KKKDBSCCCCAADDDCCCCCCCWWWCCCCCDDAAAAAAABBDKKK.....",
    "....KKKDBSACCAADDDCCCWWWWWWWWWWWCCCCCDDAAAAAABBDKKK....",
    "...KKKDBSAAAAADDCCWWWWWWWWWWWWWWWWCCCCCDDAAAAABBDKKK...",
    "...KKDBSAAAAADDCCWWWWWWWWWWWWWWWWWWWCCCCCDDAAASBBDKKK..",
    "..KKKDBAAAASDDCCWWWWWWWWWWWWWWWWWWWWWWCCCCDDAAABBBDKK..",
    ".KKKDBAAASSDDCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCDDAAABBDKKK.",
    "KKKDBAASSSDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCDDSAABBDKKK",
    "KKDBSSSSSDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCDSSSSBDDKK",
    "KKBSSSSSDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCDSSSSBDKK",
    "KKDBSSSDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCDSSBBDKK",
    "KKDDBSSSDCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCDSSBBDDKK",
    "KKKDDBSSSDCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCDSSSBBDKKK",
    ".KKKDDSSSSDCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWCCCDSSSBBDKKK.",
    "..KKDDBSSSSDDCCCWWWWWWWWWWWWWWWWWWWWWWWCCCDDSSSBBDKKK..",
    "..KKKDDBSSSSDDCCCCWWWWWWWWWWWWWWWWWWWCCCCDSSSSBBDDKK...",
    "...KKKDDBSSSSDDCCCCCWWWWWWWWWWWWWWWCCCCCDSSSSBBDDKKK...",
    "....KKKDDBSSSSSDDCCCCCCCCCWWWWWWWCCCCCDDSSSBBBDDKKK....",
    ".....KKKDDBBSSSSSDDCCCCCCCCCCCCCCCCCDDSSSSBBDDDKKK.....",
    "......KKKKDBBBSSSSSDDCCCCCCCCCCCCCDDSSSSBBBDDDKKK......",
    ".......KKKKDDBBBSSSSSDDDDDCCCCCCDSSSSSSBBBDDDKKK.......",
    ".........KKKDDDBBBSSSSSSSDDDDDDSSSSSSBBBBDDKKKK........",
    "..........KKKDDDBBBBSSSSSSSSSBBBBBBBBBBDDDKKKK.........",
    "...........KKKKDDDBBBBBBBBBBBBBBBBBBDDDDKKKK...........",
    "............KKKKKDDDBBBBBBBBBBBBBBDDDDKKKKK............",
    "..............KKKKKDDDDDDBBBBBBDDDDDKKKKK..............",
    "................KKKKKKKKKDDDDDDDKKKKKKK................",
    "..................KKKKKKKKKKKKKKKKKKK..................",
    "........................KKKKKKKKK......................"
  ] };

  const iris = { x: 13, y: 10, rows: [
    "..........aaaaa..........",
    ".......abbbbbbbaaa.......",
    ".....abbbbbbbbbbbaaa.....",
    "....bbccccaaaaabbbbaa....",
    "...bbccWWWaaaaaaabbbaa...",
    "..DbccWWWWWKKKaaaaabaaD..",
    "..bbcWWWWWWWKKKKKaaabaa..",
    ".DbccWWWWWWWKKKKKKaabaaD.",
    ".bbbaWWWWWWWKKKKKKKaabaa.",
    ".bbbaaWWWWWKKKKKKKKaabaa.",
    "DbbaaaKWWWKKKKKKKKKaaaaaD",
    "DbbaaKKKKKKKKKKKKKKKaaaaD",
    "DbbaaKKKKKKKKKKKKKKKaaaaD",
    "DabaaKKKKKKKKKKKKKKKabaaD",
    "DabaaaKKKKKKKKKKnnnabbaaD",
    ".DababKKKKKKKKKKnnnbbbaD.",
    ".DabaabKKKKKKKKKnnnbbaaD.",
    ".DDabaabbKKKKKKKKbbbbaDD.",
    "..DaaaabbbbbKKKKbbbbbaD..",
    "..DDaaaabbbbbbbbbbbbaDD..",
    "...DDaaaabbbbbbbbbaaDD...",
    "....DDDaaaaabbbbaaDDD....",
    ".....DDDDDaaaaaDDDDD.....",
    ".......DDDDDDDDDDD.......",
    "..........DDDDD.........."
  ] };

  const slash = { x: 3, y: 0, rows: [
    "......................................KKKKK....",
    ".....................................KMMMMMK...",
    "....................................KMMRRRRMK..",
    "...................................KMMRWWRREMK.",
    "..................................KMMRWWWRRRMMK",
    ".................................KMMRWWWRRRREMK",
    "................................KMMRWWWRRRREEMK",
    "...............................KMMRWWWRRRREEMMK",
    "..............................KMMRWWWRRRREEEMK.",
    ".............................KMMRWWWRRRREEEMK..",
    "............................KMMRPWWRRRREEEMK...",
    "...........................KMMRPPPRRRREEEMK....",
    "..........................KMMRPPPRRRREEEMK.....",
    ".........................KMMRPPPRRRREEEMK......",
    "........................KMMRPPPRRRREEEMK.......",
    ".......................KMMRPPPRRRREEEMK........",
    "......................KMMRPPPRRRREEEMK.........",
    ".....................KMMRPPPRRRREEEMK..........",
    "....................KMMRPPPRRRREEEMK...........",
    "...................KMMRPPPRRRREEEMK............",
    "...................KMRPPPRRRREEEMK.............",
    "..................KMRPPPRRRREEEMK..............",
    ".................KMRPPPRRRREEEMK...............",
    "................KMRPPPRRRREEEMK................",
    "...............KMRPPPRRRREEEMK.................",
    "..............KMRPPPRRRREEEMK..................",
    ".............KMRPPPRRRREEEMK...................",
    "............KMRPPPRRRREEEMK....................",
    "...........KMRPPPRRRREEEMK.....................",
    "..........KMRPPPRRRREEEMK......................",
    ".........KMRPPPRRRREEEMK.......................",
    "........KMRIPPRRRREEEMK........................",
    ".......KMRIPPRRRREEEMK.........................",
    "......KMRIPPRRRREEEMK..........................",
    ".....KMRIPPRRRREEEMK...........................",
    "....KMRIPPRRRREEEMK............................",
    "...KMRPPPRRRREEEMK.............................",
    "..KMRPPPRRRREEEMK..............................",
    ".KMRPPPRRRREEEMK...............................",
    "KMRPPPRRRREEEMK................................",
    "KMRPPRRRREEEMK.................................",
    "KMRRRRRREEEMK..................................",
    "KMMRRRREEEMK...................................",
    ".KMEEREEEMK....................................",
    "..KMMEEEMK.....................................",
    "...KMMMMK......................................",
    "....KKKK......................................."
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
    paint(eye);
    const cover = pulse(t, 6, 19, 33, 46);
    const shadow = {a:"D", b:"B", c:"S", n:"A", W:"S"};
    iris.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const color = row[i];
        dot(iris.x + i, iris.y + j, cover > .51 && shadow[color] ? shadow[color] : color);
      }
    });
    const scale = .76 + .24 * cover;
    stretch(slash, 26, 23, scale, scale);
    return canvas;
  };
})();
return hidden_16bit;
},
function(){
const paste_16bit = (() => {
  // 貼り付け　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", D: "#35314b", B: "#5a5886", S: "#8189b7",
    A: "#afbde0", C: "#d8e3ff", W: "#fffeff", H: "#78311a",
    J: "#b44b15", O: "#db7510", T: "#ef9516", G: "#ffbd19",
    I: "#fff0a1", b: "#2340a2", c: "#336ad7", d: "#6f9fff",
    n: "#9cdbff"
  };

  const board = { x: -2, y: -2, rows: [
    "................KKKKKKKK................",
    "...............KKKKKKKKKK...............",
    "..............KKKSSSSSSKKK..............",
    ".............KKKSCCCCCCSKKK.............",
    "....KKKKKKKKKKKBAAADAAASBKKKKKKKKKKK....",
    "...KKKKKKKKKKKKBAAWWWAASBKKKKKKKKKKKK...",
    "..KKKJJJJJJBSSSBADWWWDASBSSSBJJJJJJKKK..",
    ".KKKJIIIIIBWWWWBAADDDAASBWWWWBTTTTTJKKK.",
    "KKKJOOOOOKBAAAABSAADAASSBAAASBKOOOOJJKKK",
    "KKHOIIOOOKBAAAAABSSSSSSBAAAASBKOOOOOJHKK",
    "KKHOIIOOOKBAWWWWWWCCCCCCCCCCSBKOOOOOJHKK",
    "KKHOIIOOOKBACCCCCCCCCCCCCCCCSBKOOOOOJHKK",
    "KKHOIIOOJKBSAAAAAAAAAAAAAAASSBKJOOOOJHKK",
    "KKHOIIOHGKBBSBBBBBBBBBBBBBBBBBKJHOOOJHKK",
    "KKHOIIOHTTKBBBBBBBBBBBBBBBBBBKTJHOOOJHKK",
    "KKHOIIOHOOOKKKKKKKKKKKKKKKKKKOOJHOOOJHKK",
    "KKHOIIOHOOOOOOOOOOOOOOOOOOOOOOOJHOOOJHKK",
    "KKHOIIOHOOOOOOOOOOOOOOOOOOOOOOOJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHTTTTTTTTTTTTTTTTTTTTTTTJHOOOJHKK",
    "KKHOIIOHJTTTTTTTTTTTTTTTTTTTTTJJHOOOJHKK",
    "KKHOIIOOHJJJJJJJJJJJJJJJJJJJJJJHOOOOJHKK",
    "KKHOOOOOOHHHHHHHHHHHHHHHHHHHHHHOOOOOJHKK",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHKK",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHKK",
    "KKHJOOJJJJJJJJJJJJJJJJJJJJJJJJJJOOOJJHKK",
    "KKKHJOJJJJJJJJJJJJJJJJJJJJJJJJJJOOJJHKKK",
    ".KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK.",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const paper = { x: 12, y: 15, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKK...........",
    "KBBBBBBBBBBBBBBBBBBBBBSbSK..........",
    "KBCWWWWWWWWWWWWWWWWWWWSbbSK.........",
    "KBCWWWWWWWWWWWWWWWWWWWSbnbSK........",
    "KBCWWWWWWWWWWWWWWWWWWWSbdnbSK.......",
    "KBCWWWWWWWWWWWWWWWWWWWSbddnbSK......",
    "KBCWWWWWWWWWWWWWWWWWWWSbdddnbSK.....",
    "KBCWWWWWWWWWWWWWWWWWWWSSddddndSK....",
    "KBCWWWWWWWWWWWWWWWWWWWSSdddddndSK...",
    "KBCWWWWWWWWWWWWWWWWWWWSSddddddddSK..",
    "KBCWWWWWWWWWWWWWWWWWWWSSdddddddddSK.",
    "KBCWWWWWWWWWWWWWWWWWWWSSbbbbbbbbbbSK",
    "KBCWWWWWWWWWWWWWWWWWWWSSbbbbbbbbbbbK",
    "KBCWWWWWWWWWWWWWWWWWWWSSSSSSSSSSSSSK",
    "KBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAABK",
    "KBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAABK",
    "KBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAABK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAABK",
    "KBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAABK",
    "KBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAABK",
    "KBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAABK",
    "KBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAABK",
    "KBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAABK",
    "KBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAABK",
    "KBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAABK",
    "KBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAABK",
    "KBBWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAABK",
    "KBBWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAABK",
    "KBBWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAABK",
    "KBBWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAABK",
    "KBBWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAABK",
    "KBBWWWWWWWWWWWWWWWWWCCCCCCCCCCCCAABK",
    "KBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABK",
    "KBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABK",
    ".KBAAAAAAAAAAAAAAAABBBBBBBBBBBBBBBK.",
    "..KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 8, 1, 1);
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
    paint(board);
    const insert = pulse(t, 5, 17, 35, 44);
    const dy = -Math.round(5 * (1 - insert));
    paint(paper, 0, dy);
    for (let i = 0; i < 4; i++) {
      const width = Math.round([12,20,20,15][i] * pulse(t, 12 + i * 3, 19 + i * 3, 34 + i, 40 + i));
      if (!width) continue;
      const y = 25 + i * 5 + dy;
      span(19, y, width, "c");
      span(19, y + 1, width, "b");
    }
    return canvas;
  };
})();
return paste_16bit;
},
function(){
const zoomin_16bit = (() => {
  // 拡大　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#453049", B: "#59587b", S: "#7182ad",
    A: "#9dbae5", C: "#deefff", W: "#fffefd", a: "#143478",
    b: "#1959be", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const handle = { x: 23, y: 23, rows: [
    ".......KKK.................",
    "......KKKKK................",
    ".....KKKDKKK...............",
    "....KKKDBDKKK..............",
    "...KKKDBBBDKKK.............",
    "..KKKDBBBBBDKKK............",
    ".KKKDDBBBBSSDKKK...........",
    "KKKDDBBBBWSSBDKKK..........",
    "KKDDBBBBWSSBaBDKKK.........",
    "KKKDDBBWSSBabaBDKKK........",
    ".KKKDDSSSBabbbaBDKKK.......",
    "..KKKDSSBabbbddaBDKKK......",
    "...KKKDDabbbbdddaBDKKK.....",
    "....KKKDDabbbbdddaaDKKK....",
    ".....KKKDDabbbbdddaaDKKK...",
    "......KKKDDabbbbdddaaDKKK..",
    ".......KKKDDabbbbdddaaDKKK.",
    "........KKDDDabbbbdddaaDKK.",
    "........KKKDDDabbbbdddaaKKK",
    ".........KKKDDDabbbbdddaDKK",
    "..........KKKDDDabbbbddaDKK",
    "...........KKKDDDabbbaaaDKK",
    "............KKKDDDabaaaDKKK",
    ".............KKKDDDaaDDKKK.",
    "..............KKKDDDDDKKK..",
    "...............KKKKKKKKK...",
    "................KKKKKKK...."
  ] };

  const lens = { x: -2, y: -3, rows: [
    "................KKKKKKK................",
    "............KKKKKKKKKKKKKKK............",
    "..........KKKKKKKcccccKKKKKKK..........",
    "........KKKKKccccccdddccccKKKKK........",
    ".......KKKKccccccdddddddccccKKKK.......",
    "......KKKbccccdWWWWWddddddcccbKKK......",
    ".....KKKbcccdWWddaaaaaddddddccbKKK.....",
    "....KKKbcccWWWWaCCCCCnaaaddddccbKKK....",
    "...KKKbccWWWWWCCCCCWWCCCnaadddccbKKK...",
    "...KKbcccWWWCCCCCWWWCCCCCnnaaddccbKK...",
    "..KKKcccdaaCCCWWWWWCCCCCCCnnaadcccKKK..",
    "..KKbccdaaCCWWWWWWCCCCCCCCCnnaadccbKK..",
    ".KKKccddaCCWWWWWWCCCCCCCCCCCnnaddccKKK.",
    ".KKbccdaCCCWWWWWCCCCCCCCCCCCCnAacccbKK.",
    ".KKbccdaCCWWWWWCCCCCCCCCCCCCCnnacccbKK.",
    ".KKbcdaACWWWWWWCCCCCCCCCCCCCCnnAaccbKK.",
    "KKKccdaCCWWWWWCCCCCCCCCCCCCCCCnAacccKKK",
    "KKbccdaCWWWWWWCCCCCCCCCCCCCCCCnnacccbKK",
    "KKbccaACCWWWWCCCCCCCCCCCCCCCCCnnAaccbKK",
    "KKbcdaACCCWWWCCCCCCCCCCCCCCCCCnnAaccbKK",
    "KKbcdaACCCCWCCCCCCCCCCCCCCCCCCnnAaccbKK",
    "KKbbcaAnCCCCCCCCCCCCCCCCCCCCCnnnAacbbKK",
    "KKabcaAACCCCCCCCCCCCCCCCCCCCCnnAAacbaKK",
    "KKKbccaACCCCCCCCCCCCCCCCCCCCCnnAaccbKKK",
    ".KKbccaAnCCCCCCCCCCCCCCCCCCCnnnAaccbKK.",
    ".KKbbcaAAnCCCCCCCCCCCCCCCCCnnnAAacbbKK.",
    ".KKabccaAnnCCCCCCCCCCCCCCCnnWWAaccbaKK.",
    ".KKKbbcaAAnnCCCCCCCCCCCCCnnWWWAacbbKKK.",
    "..KKabbcaAAnnCCCCCCCCCCCnWWWWAacbbaKK..",
    "..KKKbbbaaAAnnnnCCCCCnnnWWWWAaabbbKKK..",
    "...KKabbbaaAAAnnnnnnnnnWWWAAaabbbaKK...",
    "...KKKabbbaaAAAAAnnnnnAWWAAaabbbaKKK...",
    "....KKKabbbcaaAAAAAAAAAAAaacbbbaKKK....",
    ".....KKKabbbbcaaaAAAAAaaacbbbbaKKK.....",
    "......KKKaabbbbbbaaaaabbbbbbaaKKK......",
    ".......KKKKaabbbbbbbbbbbbbaaKKKK.......",
    "........KKKKKaaaabbbbbaaaaKKKKK........",
    "..........KKKKKKKaaaaaKKKKKKK..........",
    "............KKKKKKKKKKKKKKK............",
    "................KKKKKKK................"
  ] };

  const plus = { x: 8, y: 8, rows: [
    ".......KKKKK.......",
    "......KaaaaaK......",
    ".....KaccccbaK.....",
    ".....KacddcbaK.....",
    ".....KacddcbaK.....",
    "..KKKKacddcbaKKKK..",
    ".KaaaaaccccbaaaaaK.",
    "KabccccccccccccbbaK",
    "KabccccccccccccbbaK",
    "KabbbbbccccbbbbbbaK",
    "KabbbbbbbbbbbbbbbaK",
    "KaaaaaabbbbbaaaaaaK",
    ".KaaaaabbbbbaaaaaK.",
    "..KKKKabbbbbaKKKK..",
    ".....KabbbbbaK.....",
    ".....KabbbbbaK.....",
    ".....KabbbbbaK.....",
    "......KaaaaaK......",
    ".......KKKKK......."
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
    const pop = pulse(t, 3, 10, 12, 19) - .26 * pulse(t, 19, 22, 23, 27);
    const zoom = pulse(t, 9, 18, 24, 34);
    const center = -Math.round(zoom);
    paint(handle);
    const scale = 1 + .105 * zoom;
    stretch(lens, 17, 17, scale, scale, center, center);
    stretch(plus, 17, 17, 1 + pop * .18, 1 + pop * .18, center, center - Math.round(pop * 2));
    return canvas;
  };
})();
return zoomin_16bit;
},
function(){
const barcodescan_16bit = (() => {
  // バーコード読み取り　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", S: "#7182ad", W: "#fffffb", M: "#9b1136",
    E: "#cd1737", P: "#ff7371", V: "#0a4533", N: "#0b753c",
    U: "#0faf4a", L: "#80f36b", X: "#31d65c", a: "#143478",
    b: "#1959be", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const corners = { x: -2, y: -2, rows: [
    "..KKKKKKKKKKKKKKK...................KKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKK.................KKKKKKKKKKKKKKKKK.",
    "KKKabbabbbbbbbbaKKK...............KKKabbbbbbbbabbaKKK",
    "KKaWnnnnnnndddddaKK...............KKaWWnnnnnnnnnddaKK",
    "KKaWddddddddcccbaKK...............KKacccddddddddcbaKK",
    "KKaWddddddddccbbaKK...............KKabccddddddddcbaKK",
    "KKaWccbabbbbbbbaaKK...............KKaabbbbbbbacccbaKK",
    "KKaWccbaaaaaaaaaKKK...............KKKaaaaaaaaacccbaKK",
    "KKaWccbaKKKKKKKKKK.................KKKKKKKKKKacccbaKK",
    "KKacccbaKKKKKKKKK...................KKKKKKKKKacccbaKK",
    "KKacccbaKK.................................KKacccbaKK",
    "KKacccbaKK.................................KKacccbaKK",
    "KKacccbaKK.................................KKacccbaKK",
    "KKabcbbaKK.................................KKabcbbaKK",
    "KKaabbaaKK.................................KKaabbaaKK",
    "KKKaaaaKKK.................................KKKaaaaKKK",
    ".KKKKKKKK...................................KKKKKKKK.",
    "..KKKKKK.....................................KKKKKK..",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    "..KKKKKK.....................................KKKKKK..",
    ".KKKKKKKK...................................KKKKKKKK.",
    "KKKabbaKKK.................................KKKabbaKKK",
    "KKaWWddaKK.................................KKaWWddaKK",
    "KKacccbaKK.................................KKacccbaKK",
    "KKaWccbaKK.................................KKacccbaKK",
    "KKaWccbaKK.................................KKacccbaKK",
    "KKaWccbaKK.................................KKacccbaKK",
    "KKaWcccaKKKKKKKKK...................KKKKKKKKKacccbaKK",
    "KKaWcccaKKKKKKKKKK.................KKKKKKKKKKacccbaKK",
    "KKaccccbbbbbbbbaKKK...............KKKabbbbbbbbcccaaKK",
    "KKaccccWddddddddaKK...............KKaWWWWWddddddddaKK",
    "KKaccccccccccccbaKK...............KKaccccccccccccbaKK",
    "KKabccccccccccbbaKK...............KKabccccccccccbbaKK",
    "KKaabbbbbbbbbbbaaKK...............KKaabbbbbbbbbbbaaKK",
    "KKKaaaaaaaaaaaaaKKK...............KKKaaaaaaaaaaaaaKKK",
    ".KKKKKKKKKKKKKKKKK.................KKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKK...................KKKKKKKKKKKKKKK.."
  ] };

  const beam = { x: -1, y: 18, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEK..",
    ".KEWWWWWWWWWWWWWWWWWPPPPPPPPPPPPPPPPPPPPPPPPPPPPEK.",
    "KMEPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPEMK",
    ".KMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMK.",
    "..KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const bars = { x: 10, y: 10, rows: [
    "aK..K..SSK..aK..SSK..K..aK..aK",
    "aK..K..SSK..aK..SSK..K..aK..aK",
    "aK..K..SSK..aK..SSK..K..aK..aK",
    "aK..K..aaK..aK..aaK..K..aK..aK",
    "aK..K..aaK..aK..aaK..K..aK..aK",
    "aK..K..aaK..aK..aaK..K..aK..aK",
    "aK..K..aaK..aK..aaK..K..aK..aK",
    "aK..K..aaK..aK..aaK..K..aK..aK",
    "aK..K..aaK..aK..aaK..K..aK..aK",
    "aK..K..aaK..aK..aaK..K..aK..aK",
    "aK..K..aaK..aK..aaK..K..aK..aK",
    "aK..K..aaK..aK..aaK..K..aK..aK",
    "aK..K..aaK..aK..aaK..K..aK..aK",
    "aK..K..aaK..aK..aaK..K..aK..aK",
    "aK..K..aaK..aK..aaK..K..aK..aK",
    "aK..K..aaK..aK..aaK..K..aK..aK",
    "aK..K..aaK..aK..aaK..K..aK..aK",
    "aK..K..aaK..aK..aaK..K..aK..aK",
    "aK..K..aaK..aK..aaK..K..aK..aK",
    "aK..K..aaK..aK..aaK..K..aK..aK",
    "KK..K..KKK..KK..KKK..K..KK..KK",
    "KK..K..KKK..KK..KKK..K..KK..KK",
    "KK..K..KKK..KK..KKK..K..KK..KK"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const done = t >= 31 && t < 44;
    const green = {a:"V", b:"N", c:"U", d:"X", n:"L"};
    corners.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        dot(corners.x + i, corners.y + j, done && green[c] ? green[c] : c);
      }
    });
    paint(bars);
    if (t <= 30 || t >= 47) {
      const sweep = Math.min(t, 30) / 30;
      const y = t >= 47 ? 10 : Math.round(10 + 22 * sweep);
      paint(beam, 0, y - 21);
    }
    return canvas;
  };
})();
return barcodescan_16bit;
},
function(){
const navigation_16bit = (() => {
  // 方角ナビ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const needle0 = { x: -2, y: -6, rows: [
    ".........................................KKK...",
    ".......................................KKKKKKK.",
    "......................................KKKKaKKKK",
    ".....................................KKKaabaaKK",
    "...................................KKKKabcbaaKK",
    "..................................KKKKaccbbaaKK",
    "................................KKKKaaccdcbaKKK",
    "...............................KKKKabnddccbaKK.",
    ".............................KKKKaannddbcbaaKK.",
    "............................KKKKabndddcccbaaKK.",
    "...........................KKKaacnddddbccbaaKK.",
    ".........................KKKKaannddddbcccbaaKK.",
    "........................KKKKacnddddcdcccbaaKKK.",
    "......................KKKKaannddddndbcccbaaKK..",
    ".....................KKKKabndddddndbccccbaaKK..",
    "...................KKKKaacndddddcndccccbbaaKK..",
    "..................KKKKaannddddddndbccccbbaaKK..",
    ".................KKKaacWWddddddndbcccccbaaKKK..",
    "...............KKKKaaWWWWdddddcndbccccbbaaKK...",
    "..............KKKKacWWWWdddddcndbcccccbbaaKK...",
    "............KKKKaaWWWWddddddcncdccccccbbaaKK...",
    "...........KKKKaaWWWWddddddccndbccccccbbaaKK...",
    ".........KKKKaaWWWWdddddddccndbccccccbbaaKKK...",
    "........KKKKaaWWWWdddddddccncdbccccccbbaaKK....",
    ".......KKKaaWWWWddddddddcccndbcccccccbbaaKK....",
    ".....KKKKaaWWWWddddddddcccndbcccccccbbbaaKK....",
    "....KKKKaWWWWdddddddddcccncdbcccccccbbbaaKK....",
    "..KKKKaaWWWWddddddddcccccndbccccccccbbbaaKK....",
    ".KKKKaanWWddddddddccccccndbccccccccbbbaaKKK....",
    "KKKaacnddddddddccccccccncdbccccccccbbbaaKK.....",
    "KKaacdddddcccccccccccccndbcccccccccbbbaaKK.....",
    "KKabbbbbbbbbbbccccccccncbbcccccccccbbbaaKK.....",
    "KKaaaaaabbbbbbbbbbbbbbbbbcccccccccbbbbaaKK.....",
    "KKaaaaaaaaaaaaaaaabbbbbbbbccccccccbbbaaKKK.....",
    "KKKKKKKKKKKKaaaaaaaaaaaabbccccccccbbbaaKK......",
    ".KKKKKKKKKKKKKKKKKKKKKKabddccccccbbbbaaKK......",
    "...........KKKKKKKKKKKKaadddcccccbbbbaaKK......",
    ".....................KKKabddccccbbbbbaaKK......",
    "......................KKaadddccbbbbbaaKKK......",
    "......................KKKabdddbbbbbbaaKK.......",
    ".......................KKaabddbbbbbbaaKK.......",
    ".......................KKKabdddbbbbbaaKK.......",
    "........................KKaabddbbbbbaaKK.......",
    "........................KKKaadddbbbbaaKK.......",
    ".........................KKKabddbbbaaKKK.......",
    "..........................KKaabbbbbaaKK........",
    "..........................KKKabbbbbaaKK........",
    "...........................KKaabbbbaaKK........",
    "...........................KKKabbbbaaKK........",
    "............................KKaabbaaKKK........",
    "............................KKKabbaaKK.........",
    ".............................KKaabaaKK.........",
    ".............................KKKaaKKKK.........",
    "..............................KKKKKKK..........",
    "...............................KKKK............"
  ] };

  const needle1 = { x: -2, y: -5, rows: [
    "...........................................KKK...",
    ".........................................KKKKKKK.",
    ".......................................KKKKKaKKKK",
    "......................................KKKKaabaaKK",
    "....................................KKKKaabcbaaKK",
    "..................................KKKKKabccbaaKKK",
    ".................................KKKKaaccdcbaaKK.",
    "...............................KKKKaabnddccbaaKK.",
    ".............................KKKKKabnnddccbbaaKK.",
    "............................KKKKaabndddcccbaaKKK.",
    "..........................KKKKaabnndddcdcbbaaKK..",
    "........................KKKKKaannddddcdccbbaaKK..",
    ".......................KKKKaabnddddccdcccbbaaKK..",
    ".....................KKKKaabnnddddcncdccbbaaKKK..",
    "...................KKKKKaacndddddcncdcccbbaaKK...",
    ".................KKKKKaabnndddddcncdccccbbaaKK...",
    "................KKKKaabWWddddddccndccccbbaaKKK...",
    "..............KKKKaaaWWWWdddddccndcccccbbaaKK....",
    "............KKKKKaaWWWWWdddddccncdccccbbbaaKK....",
    "...........KKKKaabWWWWddddddccncdcccccbbbaaKK....",
    ".........KKKKaaaWWWWdddddddccncdccccccbbaaKKK....",
    ".......KKKKKaaWWWWWddddddccccndccccccbbbaaKK.....",
    "......KKKKaaaWWWWdddddddccccncdccccccbbbaaKK.....",
    "....KKKKaaaWWWWddddddddccccncdcccccccbbaaaKK.....",
    "..KKKKKaaWWWWWddddddddccccncdcccccccbbbaaKKK.....",
    ".KKKKaaaWWWWdddddddddccccncdccccccccbbbaaKK......",
    "KKKaaabnWWdddddddddcccccncdbcccccccbbbbaaKK......",
    "KKaabcnddddddddddcccccccncdccccccccbbbaaaKK......",
    "KKabcddddddddddccccccccncdcccccccccbbbaaKKK......",
    "KKaaaaabbcccccccccccccncdcccccccccbbbbaaKK.......",
    "KKaaaaaaaaaaabbbbbbcccccbcccccccccbbbbaaKK.......",
    "KKKKKKaaaaaaaaaaaaabbbbbccccccccccbbbaaKKK.......",
    ".KKKKKKKKKKKaaaaaaaaaabbbccccccccbbbbaaKK........",
    ".....KKKKKKKKKKKKKKaaaabbccccccccbbbbaaKK........",
    "...........KKKKKKKKKKKabbddcccccbbbbaaaKK........",
    "..................KKKKKabddcccccbbbbaaKKK........",
    ".....................KKabdddcccbbbbbaaKK.........",
    ".....................KKKabddcccbbbbbaaKK.........",
    "......................KKabdddcbbbbbaaaKK.........",
    "......................KKKabddbbbbbbaaKKK.........",
    ".......................KKabdddbbbbbaaKK..........",
    ".......................KKaabddbbbbaaaKK..........",
    ".......................KKKabdddbbbaaKKK..........",
    "........................KKaabddbbbaaKK...........",
    "........................KKKabddbbbaaKK...........",
    ".........................KKaabbbbaaaKK...........",
    ".........................KKaabbbbaaKKK...........",
    ".........................KKKaabbbaaKK............",
    "..........................KKaabbbaaKK............",
    "..........................KKKaabaaaKK............",
    "...........................KKaabaaKKK............",
    "...........................KKKaaaaKK.............",
    "............................KKaaKKKK.............",
    "............................KKKKKKK..............",
    ".............................KKKK................"
  ] };

  const needle2 = { x: -2, y: -3, rows: [
    "............................................KKKKK.",
    "..........................................KKKKKKKK",
    "........................................KKKKKaaaKK",
    "......................................KKKKKaabaaKK",
    "....................................KKKKKaabccaKKK",
    "..................................KKKKKaabcdcbaKK.",
    "................................KKKKKaabnddccbaKK.",
    "..............................KKKKKaabnnddcccaKKK.",
    "............................KKKKKaabnnddccccbaKK..",
    "..........................KKKKKaabnndddcdcccaaKK..",
    "........................KKKKKaabnnddddcdbccbaaKK..",
    "......................KKKKKaabnnddddncdccccbaKKK..",
    "....................KKKKKaabnndddddncdccccbaaKK...",
    "..................KKKKKaabnnddddddncdcccccbaaKK...",
    "................KKKKKaaaWWdddddddnccdccccbaaKKK...",
    "..............KKKKKaaaWWWWddddddcncdcccccbaaKK....",
    "............KKKKKaaaWWWWWddddddcncdcccccbbaaKK....",
    "..........KKKKKaaaWWWWWddddddccncdccccccbaaKKK....",
    "........KKKKKaaaWWWWWdddddddccncdbcccccbbaaKK.....",
    "......KKKKKaaaWWWWWddddddddccncdbccccccbbaaKK.....",
    "....KKKKKaaaWWWWWdddddddddccncdbcccccccbaaKKK.....",
    "..KKKKKaaaWWWWWdddddddddcccncdbcccccccbbaaKK......",
    ".KKKKaaanWWWWddddddddddcccncdbccccccccbbaaKK......",
    "KKKaaanndWWddddddddddcccccncdccccccccbbaaKKK......",
    "KKaacdddddddddddddcccccccncdcccccccccbbaaKK.......",
    "KKabbbbccddddddcccccccccncdcccccccccbbbaaKK.......",
    "KKaaaabbbbbbcccccccccccncdbcccccccccbbbaaKK.......",
    "KKaaaaaaaaabbbbbccccccncdbcccccccccbbbaaKKK.......",
    "KKKKKKaaaaaaaaabbbbbbcccbccccccccccbbbaaKK........",
    ".KKKKKKKKKKKaaaaaaaabbbbccccccccccbbbbaaKK........",
    ".....KKKKKKKKKKKKKaaaabbbcccccccccbbbaaKKK........",
    "...........KKKKKKKKKKaabbccccccccbbbbaaKK.........",
    ".................KKKKKabddcccccccbbbbaaKK.........",
    "....................KKaaddccccccbbbbaaKKK.........",
    "....................KKKadddcccccbbbbaaKK..........",
    ".....................KKabddccccbbbbbaaKK..........",
    ".....................KKaadddccbbbbbaaKKK..........",
    ".....................KKKabddcbbbbbbaaKK...........",
    "......................KKaadddbbbbbbaaKK...........",
    "......................KKKabddbbbbbaaKKK...........",
    ".......................KKabdddbbbbaaKK............",
    ".......................KKaabddbbbbaaKK............",
    ".......................KKKabddbbbaaaKK............",
    "........................KKaabbbbbaaKKK............",
    "........................KKKabbbbbaaKK.............",
    ".........................KKabbbbaaaKK.............",
    ".........................KKaabbbaaKKK.............",
    ".........................KKKabbbaaKK..............",
    "..........................KKaabaaaKK..............",
    "..........................KKKabaaKKK..............",
    "...........................KKaaaaKK...............",
    "...........................KKKKKKKK...............",
    "............................KKKKKK................"
  ] };

  const needle3 = { x: -2, y: -2, rows: [
    ".............................................KKKK...",
    "...........................................KKKKKKKK.",
    ".........................................KKKKKaaKKKK",
    "......................................KKKKKKaabbaaKK",
    "....................................KKKKKKaabccbaaKK",
    ".................................KKKKKKaaabddcbaaKKK",
    "...............................KKKKKKaabnnddccbaaKK.",
    ".............................KKKKKaaabnnddcccbaaKKK.",
    "..........................KKKKKKaaabnndddccccbaaKK..",
    "........................KKKKKKaabnnnddddcdccbaaaKK..",
    "......................KKKKKaaabnndddddccdcccbaaKKK..",
    "...................KKKKKKaaabnnddddddncdcccbbaaKK...",
    ".................KKKKKKaaannndddddddncdccccbaaKKK...",
    "...............KKKKKaaabWWWdddddddcncdccccbbaaKK....",
    "............KKKKKKaaabWWWWWddddddcncdcccccbaaKKK....",
    "..........KKKKKKaaanWWWWWddddddccncdcccccbbaaKK.....",
    ".......KKKKKKaaabnWWWWWdddddddccncdcccccbbbaaKK.....",
    ".....KKKKKKaaabWWWWWWddddddddccncdbcccccbbaaKKK.....",
    "...KKKKKaaaanWWWWWWddddddddcccncdbcccccbbbaaKK......",
    ".KKKKKaaabnWWWWWddddddddddcccncdbccccccbbaaKKK......",
    "KKKKaaabnWWWWWdddddddddddcccncdbccccccbbbaaKK.......",
    "KKaaabnndWWWdddddddddddccccncdbcccccccbbaaaKK.......",
    "KKabcdddddddddddddddccccccncdbcccccccbbbaaKKK.......",
    "KKaaabcccdddddddcccccccccncdbccccccccbbbaaKK........",
    "KKaaaaaabbccccccccccccccncdbccccccccbbbaaKKK........",
    "KKKKaaaaaaabbbcccccccccncdbccccccccbbbbaaKK.........",
    ".KKKKKKKaaaaaaabbbccccncdbcccccccccbbbaaaKK.........",
    "...KKKKKKKKKaaaaaabbbbccbcccccccccbbbbaaKKK.........",
    ".......KKKKKKKKKaaaaabbbccccccccccbbbaaaKK..........",
    "...........KKKKKKKKKaabbcccccccccbbbbaaKKK..........",
    "...............KKKKKKaabbccccccccbbbbaaKK...........",
    "...................KKKabddccccccbbbbaaKKK...........",
    "....................KKabddccccccbbbbaaKK............",
    "....................KKaadddccccbbbbaaaKK............",
    "....................KKKabddcccbbbbbaaKKK............",
    ".....................KKabddccbbbbbaaaKK.............",
    ".....................KKabdddbbbbbbaaKKK.............",
    ".....................KKaabddbbbbbbaaKK..............",
    ".....................KKKabddbbbbbaaaKK..............",
    "......................KKabdddbbbbaaKKK..............",
    "......................KKaabddbbbaaaKK...............",
    "......................KKKabddbbbaaKKK...............",
    ".......................KKabbbbbbaaKK................",
    ".......................KKaabbbbaaKKK................",
    ".......................KKKabbbbaaKK.................",
    "........................KKabbbaaaKK.................",
    "........................KKabbbaaKKK.................",
    "........................KKaabaaaKK..................",
    "........................KKKabaaKKK..................",
    ".........................KKaaaaKK...................",
    ".........................KKKKKKKK...................",
    "..........................KKKKKK...................."
  ] };

  const needle4 = { x: -2, y: 0, rows: [
    "...............................................KKKK..",
    "............................................KKKKKKKK.",
    ".........................................KKKKKKKaaKKK",
    "......................................KKKKKKKaccbaaKK",
    "..................................KKKKKKKKacddcbaaaKK",
    "...............................KKKKKKKKaannddccbaaKKK",
    "............................KKKKKKKaaannnddcccbaaaKK.",
    ".........................KKKKKKKaaacnnddddccccbaaKKK.",
    "......................KKKKKKKaaaannnddddccdccbaaaKK..",
    "...................KKKKKKKaaaannnddddddccdccbbaaKKK..",
    "................KKKKKKKaaaannndddddddcncdcccbaaaKK...",
    "............KKKKKKKKaaaaaWWWddddddddcncdcccbbaaKKK...",
    ".........KKKKKKKKaaaaaWWWWWWddddddccnddcccbbaaaKK....",
    "......KKKKKKKaaaaaaWWWWWWWddddddcccndbccccbbaaKKK....",
    "...KKKKKKKaaaaaanWWWWWWddddddddccnndbccccbbaaaKK.....",
    ".KKKKKKaaaaaanWWWWWWdddddddddcccncdbccccbbbaaKKK.....",
    "KKKKaaaaaaaWWWWWWWddddddddddcccncdccccccbbaaaKK......",
    "KKaaaaaanWWWWWWdddddddddddccccncdccccccbbbaaKKK......",
    "KKaaabnndWWWdddddddddddddccccncdcccccccbbaaaKK.......",
    "KKabcddddddddddddddddddcccccncdcccccccbbbaaKKK.......",
    "KKaaabcccdddddddddcccccccccnddcccccccbbbaaaKK........",
    "KKKKaaaabccccccccccccccccnndbccccccccbbbaaKKK........",
    ".KKKKKKaaabbccccccccccccncdbccccccccbbbaaaKK.........",
    "...KKKKKKaaaabbbcccccccncdbccccccccbbbbaaKKK.........",
    "......KKKKKKaaaabbbcccncdbcccccccccbbbaaaKK..........",
    "........KKKKKKKaaabbbbccbcccccccccbbbbaaKKK..........",
    "...........KKKKKKaaaabbbcccccccccbbbbaaaKK...........",
    "..............KKKKKKaabbcccccccccbbbbaaKKK...........",
    "................KKKKKabbbcccccccbbbbaaaKK............",
    "...................KKaabddcccccbbbbbaaKKK............",
    "...................KKKabddcccccbbbbaaaKK.............",
    "....................KKabddccccbbbbbaaKKK.............",
    "....................KKabdddccbbbbbaaaKK..............",
    "....................KKabbddcbbbbbbaaKKK..............",
    "....................KKaabddbbbbbbaaaKK...............",
    "....................KKKabddbbbbbbaaKKK...............",
    ".....................KKabdddbbbbaaaKK................",
    ".....................KKabbddbbbbaaKKK................",
    ".....................KKabbddbbbaaaKK.................",
    ".....................KKaabddbbbaaKKK.................",
    ".....................KKKabbbbbaaaKK..................",
    "......................KKabbbbbaaKKK..................",
    "......................KKabbbbaaaKK...................",
    "......................KKabbbbaaKKK...................",
    "......................KKaabbaaaKK....................",
    "......................KKKabbaaKKK....................",
    ".......................KKabaaaKK.....................",
    ".......................KKaaaaKKK.....................",
    ".......................KKKKKKKK......................",
    "........................KKKKKK......................."
  ] };

  const needle5 = { x: -2, y: 1, rows: [
    "................................................KKKK...",
    "............................................KKKKKKKKKK.",
    "........................................KKKKKKKKKaaKKKK",
    ".....................................KKKKKKKKaaaabbaaKK",
    ".................................KKKKKKKKaaaabbbccaaKKK",
    "..............................KKKKKKKKaaaannccddcbaaKK.",
    "..........................KKKKKKKKaaaannnndddddcbaaKKK.",
    "......................KKKKKKKKKaaaannndddddddccbbaaKK..",
    "...................KKKKKKKKaaaannnndddddddddcccbaaKKK..",
    "...............KKKKKKKKaaaannnnddddddddddcdcccbaaaKK...",
    "............KKKKKKKKaaaannWWWddddddddddnddcccbbaaKKK...",
    "........KKKKKKKKaaaannWWWWWWWddddddddcndccccbbaaKKK....",
    "....KKKKKKKKKaaaannWWWWWWWWdddddddddnndcccccbbaaKK.....",
    "..KKKKKKKaaaannnWWWWWWWdddddddddddcncdcccccbbaaKKK.....",
    ".KKKKaaaannnWWWWWWWWddddddddddddccnddcccccbbaaaKK......",
    ".KKaaabnndWWWWWWWdddddddddddddccnndcccccccbbaaKKK......",
    "KKKabcddddWWWdddddddddddddddcccncdcccccccbbaaKKK.......",
    "KKaaabbcddddddddddddddddddccccnddbccccccbbbaaKK........",
    "KKaaaaabbcccddddddddddddccccnndccccccccbbbaaKKK........",
    "KKKKaaaaabbccccccccccccccccncdcccccccccbbaaaKK.........",
    ".KKKKKaaaaabbcccccccccccccncdbccccccccbbbaaKKK.........",
    "...KKKKKKaaaabbbccccccccnnddbccccccccbbbaaaKK..........",
    ".....KKKKKKaaaabbbcccccncdcbccccccccbbbbaaKKK..........",
    "........KKKKKKaaabbbccncdbccccccccccbbbaaKKK...........",
    "..........KKKKKKKaabbbccbccccccccccbbbbaaKK............",
    ".............KKKKKKaabbbccccccccccbbbbaaKKK............",
    "................KKKKaabbccccccccccbbbaaaKK.............",
    "..................KKaabbcccccccccbbbbaaKKK.............",
    "..................KKKabddcccccccbbbbaaKKK..............",
    "...................KKaaddccccccbbbbbaaKK...............",
    "...................KKaaddccccccbbbbaaKKK...............",
    "...................KKaadddccccbbbbaaaKK................",
    "...................KKaabddcccbbbbbaaKKK................",
    "...................KKKabddcbbbbbbaaaKK.................",
    "....................KKabddbbbbbbbaaKKK.................",
    "....................KKaadddbbbbbaaKKK..................",
    "....................KKaabddbbbbaaaKK...................",
    "....................KKaabddbbbbaaKKK...................",
    "....................KKaabddbbbaaaKK....................",
    "....................KKKabbbbbbaaKKK....................",
    ".....................KKabbbbbaaKKK.....................",
    ".....................KKabbbbaaaKK......................",
    ".....................KKaabbbaaKKK......................",
    ".....................KKaabbaaaKK.......................",
    ".....................KKKabbaaKKK.......................",
    "......................KKabaaaKK........................",
    "......................KKaaaaKKK........................",
    "......................KKKKKKKK.........................",
    ".......................KKKKKK.........................."
  ] };

  const needle6 = { x: -1, y: 3, rows: [
    "...............................................KKKKK...",
    "..........................................KKKKKKKKKKKK.",
    "....................................KKKKKKKKKKKKaaaKKKK",
    "...............................KKKKKKKKKKKKaaaaabbbaaKK",
    "..........................KKKKKKKKKKKaaaaaabbdddccaaKKK",
    "....................KKKKKKKKKKKKaaaaaaabbdnnndcccbaaKK.",
    "...............KKKKKKKKKKKKaaaaaaabbnnnnnnddcccbbaaKKK.",
    "..........KKKKKKKKKKKaaaaaaaabbnnnnnddddddccccbbbaKKK..",
    "....KKKKKKKKKKKKaaaaaaaaWWWWnnndddddddddcccdccbbaaKK...",
    ".KKKKKKKKKKaaaaaaaaaWWWWWWWWdddddddddccncddccbbaaKKK...",
    "KKKKKaaaaaaaaaanWWWWWWWWWddddddddddccnncdcccbbaaKKK....",
    "KKaaaaaaannnWWWWWWWWWddddddddddddccnncddcccbbbaaKK.....",
    "KKaaaannnWWWWWWWWdddddddddddddccccnccdccccbbbaaKKK.....",
    "KKabcddddWWWWdddddddddddddddccccnncddccccbbbaaKKK......",
    "KKaabccdddddddddddddddddddcccccnccdccccccbbaaaKK.......",
    "KKKaaabccdddddddddddddddcccccnncddccccccbbbaaKKK.......",
    ".KKKKaaabcccddddddcccccccccnncddcccccccbbbaaKKK........",
    "..KKKKKaaabcccccccccccccccnccdccccccccbbbaaaKK.........",
    "....KKKKKaaabcccccccccccnncddccccccccbbbbaaKKK.........",
    "......KKKKKaaabcccccccnnccdcccccccccbbbbaaKKK..........",
    "........KKKKKaaabccccnccddccccccccccbbbaaaKK...........",
    "..........KKKKKaaabccccdbccccccccccbbbaaaKKK...........",
    "............KKKKKaaabcbcccccccccccbbbbaaKKK............",
    "..............KKKKKabbcccccccccccbbbbaaaKK.............",
    "................KKKabbccccccccccbbbbaaaKKK.............",
    ".................KKabbbccccccccbbbbbaaKKK..............",
    ".................KKabbddcccccccbbbbaaaKK...............",
    ".................KKabbddccccccbbbbaaaKKK...............",
    ".................KKaabddcccccbbbbbaaKKK................",
    ".................KKKabddccccbbbbbaaaKK.................",
    "..................KKabddcccbbbbbaaaKKK.................",
    "..................KKabdddbbbbbbaaaKKK..................",
    "..................KKabbddbbbbbbaaaKK...................",
    "..................KKabbddbbbbbaaaKKK...................",
    "..................KKabbddbbbbaaaKKK....................",
    "..................KKabbddbbbbaaaKK.....................",
    "..................KKabbddbbbaaaKKK.....................",
    "..................KKabbbbbbaaaKKK......................",
    "..................KKaabbbbbaaaKK.......................",
    "..................KKKabbbbaaaKKK.......................",
    "...................KKabbbaaaKKK........................",
    "...................KKabbaaaaKK.........................",
    "...................KKabbaaaKKK.........................",
    "...................KKabaaaKKK..........................",
    "...................KKaaaaaKK...........................",
    "...................KKKKaaKKK...........................",
    "....................KKKKKKK............................",
    "......................KKKK............................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 12, 1, 1);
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
    const t = frame % 64;
    const turn = 3 * pulse(t, 3, 12, 14, 23) - 3 * pulse(t, 23, 29, 30, 38) + 1.4 * pulse(t, 38, 44, 45, 51);
    const pose = 3 + Math.round(turn);
    paint([needle0, needle1, needle2, needle3, needle4, needle5, needle6][pose]);
    const gleam = Math.round(3 * pulse(t, 50, 54, 55, 60));
    if (gleam) shine(42, 5, gleam);
    return canvas;
  };
})();
return navigation_16bit;
},
function(){
const draghandle_16bit = (() => {
  // ドラッグハンドル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#453049", B: "#59587b", S: "#7182ad",
    A: "#9dbae5", C: "#deefff", W: "#fffefd", a: "#143478",
    b: "#1959be", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const stud = { x: -7, y: -7, rows: [
    "......KKK......",
    "...KKKSSSKKK...",
    "..KBSACCSSSBK..",
    ".KBAWWWCAASSBK.",
    ".KAAWWWAAAASBK.",
    "KBACCCAAAAASSBK",
    "KBACCAAAAAASSBK",
    "KBSAAAAAAASSSBK",
    "KDBSSAAASSSSBDK",
    ".KBSSSSSSSSSBK.",
    ".KDBSSSSBBBBDK.",
    "..KDDDSSSDDDK..",
    "...KDDDDDDDK...",
    "....KKDDDKK....",
    "......KKK......"
  ] };

  const lit = { x: -7, y: -7, rows: [
    "......KKK......",
    "...KKKcccKKK...",
    "..KbcdnncccbK..",
    ".KbdWWWWddccbK.",
    ".KddWWWWdddcbK.",
    "KbdWWndddddccbK",
    "KbdWWddddddccbK",
    "KbcdddddddcdcbK",
    "KabccdddccdcbaK",
    ".KbccccccdccbK.",
    ".KabcccccccbaK.",
    "..KaaacccaaaK..",
    "...KaaaaaaaK...",
    "....KKaaaKK....",
    "......KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 16, 1, 1);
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
    const t = frame % 48;
    const drag = pulse(t, 13, 22, 28, 39);
    for (let i = 0; i < 6; i++) {
      const x = 17 * (i % 2) + Math.round(4 * drag);
      const y = Math.floor(i / 2) * 17 - Math.round(3 * drag);
      const focus = pulse(t, i * 2 + 1, i * 2 + 5, 29 + i, 34 + i);
      paint(focus > .42 ? lit : stud, x, y);
      if (focus > 0 && focus <= .74) shine(x - 2, y - 3, 2);
    }
    return canvas;
  };
})();
return draghandle_16bit;
},
function(){
const codebrackets_16bit = (() => {
  // コード　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192d", W: "#fffefd", V: "#0a4533", N: "#0b753c",
    U: "#0faf4a", L: "#80f36b", X: "#31d65c", a: "#143478",
    b: "#1959be", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const less = { x: -1, y: 6, rows: [
    ".............KKKK....",
    "............KabbaK...",
    "...........KabddbbK..",
    "..........KabdWWddaK.",
    ".........KabdWWWdcbaK",
    "........KabdWWWdccbaK",
    ".......KabdWWWdccbbaK",
    "......KabdnWWdccbbaaK",
    ".....KabdnnndccbbaaK.",
    "....KabdnnndccbbaaK..",
    "...KabdnnndccbbaaK...",
    "..KabdnnndccbbaaK....",
    ".KabdnnndccbbaaK.....",
    "KabdnnndccbbaaK......",
    "KbdnnndccbbaaK.......",
    "KbdnndccbbaaK........",
    "KadddccbbaaK.........",
    "KaddddccbbaaK........",
    "KadddddcdbbaaK.......",
    "KaaddddccdbbaaK......",
    ".KaaddddccdbbaaK.....",
    "..KaabdddccdbbaaK....",
    "...KaabdddccdbbaaK...",
    "....KaabdddccdbbaaK..",
    ".....KaabddcccdbbaaK.",
    "......KaabcdcccdbbaaK",
    ".......KaabcdcccdbbaK",
    "........KaabcccccbbaK",
    ".........KaabbccbbaaK",
    "..........KaabbbbbaK.",
    "...........KaaabbaK..",
    "............KaaaaK...",
    ".............KKKK...."
  ] };

  const greater = { x: 29, y: 6, rows: [
    "...KKKK..............",
    "..KaaaaK.............",
    ".KabddcaK............",
    ".KadWWWdaK...........",
    "KaannnnndaK..........",
    "KadnnnnnddaK.........",
    "KabddddddddaKK.......",
    "KaabddddddddaaK......",
    ".KaabddddddddaaK.....",
    "..KaabcddddddbaaK....",
    "...KaabcddddddbaaK...",
    "....KaabcddddddbaaK..",
    ".....KaabcddddddbaaK.",
    "......KaabcddddddbaaK",
    ".......KaabccdddccbaK",
    "........KaabccdcccbaK",
    ".........KaaddccccbaK",
    "........KaadddccccbaK",
    ".......KaadddccccbbaK",
    "......KaadddccccbbaaK",
    ".....KaadddccccbbaaK.",
    "....KaadddccccbbaaK..",
    "...KaadddccccbbaaK...",
    "..KaadddccccbbaaK....",
    ".KaadddccccbbaaK.....",
    "KaadddccccbbaaK......",
    "KacddccccbbaaK.......",
    "KabcccccbbaaK........",
    "KabbcccbbaaK.........",
    ".KabbcbbaaK..........",
    "..KaabbaaK...........",
    "...KaaaaK............",
    "....KKKK............."
  ] };

  const bar = { x: 13, y: -1, rows: [
    "...............KK......",
    ".............KKVVKK....",
    "............KVUUNNNKK..",
    "............KVLLXUNNVK.",
    "...........KVUWWWUUNVVK",
    "...........KVLLLUUUNNVK",
    "...........KVLLXUUUNNVK",
    "...........KVLLXUUNNVK.",
    "..........KVULLXUUNNVK.",
    "..........KVLLLUUUNNVK.",
    "..........KVLLXUUUNVVK.",
    ".........KVNLLXUUNNVK..",
    ".........KVXXXUUUNNVK..",
    ".........KVXXXUUUNNVK..",
    "........KVNXXXUUNNVK...",
    "........KVUXXXUUNNVK...",
    "........KVXXXUUUNNVK...",
    "........KVXXXUUUNVK....",
    ".......KVNXXXUUNNVK....",
    ".......KVXXXUUUNNVK....",
    ".......KVXXXUUUNVVK....",
    "......KVNXXXUUNNVK.....",
    "......KVNXXXUUNNVK.....",
    "......KVXXXUUUNVVK.....",
    ".....KVVXXXUUUNVK......",
    ".....KVNXXXUUNNVK......",
    ".....KVXXXUUUNNVK......",
    ".....KVXXXUUUNVK.......",
    "....KVNXXXUUNNVK.......",
    "....KVXXXUUUNNVK.......",
    "....KVXXXUUUNVVK.......",
    "...KVVXXXUUNNVK........",
    "...KVNXXXUUNNVK........",
    "...KVXXXUUUNVVK........",
    "..KVVXXXUUUNVK.........",
    "..KVNXXXUUNNVK.........",
    "..KVXXXUUUNVVK.........",
    "..KVXXXUUUNVK..........",
    ".KVNXXXUUNNVK..........",
    ".KVNXXXUUNNVK..........",
    ".KVXXXUUUNVVK..........",
    "KVVXXXUUUNVK...........",
    "KVNUUUUUNNVK...........",
    "KVNNUUUUNVVK...........",
    ".KVNNUUNNVK............",
    ".KVVVNNVVVK............",
    "..KKVVVVKK.............",
    "....KKKK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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
    const spread = pulse(t, 5, 16, 25, 38);
    const gap = Math.round(2 * spread);
    stretch(less, 0, 22, .79, 1, -gap);
    stretch(greater, 48, 22, .79, 1, gap);
    stretch(bar, 24, 22, .69 + .11 * spread, .82 + .18 * spread);
    return canvas;
  };
})();
return codebrackets_16bit;
},
function(){
const signaloffline_16bit = (() => {
  // 通信切断　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffffb", M: "#9b1136",
    E: "#cd1737", R: "#fa3745", P: "#ff7371", I: "#ffada0"
  };

  const hub = { x: 18, y: 33, rows: [
    ".....KKK.....",
    "..KKKBBBKK...",
    ".KSSSSSSSBK..",
    ".KSAWWWASBBK.",
    "KSSAWWWASSBK.",
    "KSSAAAAASSBDK",
    "KSSSSSSSSSBDK",
    "KDSSSSSSSBBDK",
    ".KSSSSSSSBDK.",
    ".KDDDBBBDDDK.",
    "..KDDDDDDDK..",
    "...KKDDDKK...",
    ".....KKK....."
  ] };

  const slash = { x: 2, y: -1, rows: [
    "........................................KKKK....",
    ".......................................KMMMMK...",
    "......................................KMMRRRMK..",
    ".....................................KMMWWPRRMK.",
    "....................................KMMWWWPRREMK",
    "...................................KMMWWWPRRREMK",
    "..................................KMMWWWPRRRREMK",
    ".................................KMMWWWPRRRREMMK",
    "................................KMMWWWPRRRREMMK.",
    "...............................KMMIWWPRRRREMMK..",
    "..............................KMMIIIPRRRREMMK...",
    ".............................KMMIIIPRRRREMMK....",
    "............................KMMIIIPRRRREMMK.....",
    "...........................KMMIIIPRRRREMMK......",
    "..........................KMMIIIPRRRREMMK.......",
    ".........................KMMIIIPRRRREMMK........",
    "........................KMMRIIPRRRREMMK.........",
    ".......................KMMRPPPRRRREMMK..........",
    "......................KMMRPPPRRRREMMK...........",
    ".....................KMMRPPPRRRREMMK............",
    "....................KMMRPPPRRRREMMK.............",
    "...................KMRRPPPRRRREMMK..............",
    "..................KMRPPPPRRRREMMK...............",
    ".................KMRPPPPRRRREMMK................",
    "................KMRPPPRRRRREMMK.................",
    "...............KMRPPPRRRRREMMK..................",
    "..............KMRPPPRRRREEMMK...................",
    ".............KMRPPPRRRREEMMK....................",
    "............KMRPPPRRRREEMMK.....................",
    "...........KMRPPPRRRREEMMK......................",
    "..........KMRPPPRRRREEMMK.......................",
    ".........KMRPPPRRRREEMMK........................",
    "........KMRPPPRRRREEMMK.........................",
    ".......KMRPPPRRRREEMMK..........................",
    "......KMRPPPRRRREEMMK...........................",
    ".....KMRPPPRRRREEMMK............................",
    "....KMRPPPRRRREEMMK.............................",
    "...KMRPPPRRRREEMMK..............................",
    "..KMRPPPRRRREEMMK...............................",
    ".KMRPPPRRRREEMMK................................",
    "KMRPPPRRRREEMMK.................................",
    "KMRPPPPRREEMMK..................................",
    "KMMRPPPREEMMK...................................",
    "KMMRRRREEMMK....................................",
    ".KMEEEEEMMK.....................................",
    "..KMMEEMMK......................................",
    "...KMMMMK.......................................",
    "....KKKK........................................"
  ] };

  const outer = { x: -3, y: 1, rows: [
    "........................KKKKKKK........................",
    "..................KKKKKKWCCAAAAKKKKKK..................",
    "...............KKKWWWWWWWCCAAAAAAAAAAKKK...............",
    "............KKKWWWWCCCCCSSSSSSSSSSAAAAAAKKK............",
    "..........KKWWWWCCSSSSSSSSSSSSSSSSSSSSAAAAAKK..........",
    ".........KCWWCCSSSSSSSSSSSSBSSSSSSSSSSSSSAAAAK.........",
    ".......KKCCCCSSSSSSBBBBBBBBBBBBBBBBBSSSSSSSAAAKK.......",
    "......KCCCCSSSSSBBBBBDDDDDDDDDDDDDBBBBBSSSSSSAAAK......",
    "....KKCCCSSSSSBBBDDDDKKKKKKKKKKKKKDDDDBBBSSSSSSAAKK....",
    "...KCCCCSSSSBBBDDKKKK.............KKKKDDBBBSSSSSAAAK...",
    "..KCCCSSSSBBBDDKK.....................KKDDBBBSSSSAAAK..",
    ".KCCCSSSSBBDDKK.........................KKDDBBSSSSSAAK.",
    "KCCCSSSBBDDKK.............................KKDDBBSSSSAAK",
    ".KCSSSBBDDK.................................KDDBBSSSSK.",
    "..KSSBBDKK...................................KKDBBSSK..",
    "...KBBDK.......................................KDBBK...",
    "....KDK.........................................KDK....",
    ".....K...........................................K....."
  ] };

  const middle = { x: 5, y: 12, rows: [
    "................KKKKKKK................",
    "............KKKKWCCAAAAKKKK............",
    ".........KKKWWWWWCCAAAAAAAAKKK.........",
    ".......KKWWWCCCCSSSSSSSSSAAAAAKK.......",
    ".....KKCWWCCSSSSSSSSSSSSSSSSAAAAKK.....",
    "....KCCCCSSSSSSSSSSBSSSSSSSSSSSAAAK....",
    "...KCCCSSSSSSBBBBBBBBBBBBBSSSSSSAAAK...",
    ".KKCCCSSSSBBBBDDDDDDDDDDDBBBBSSSSSAAKK.",
    "KCCCCSSSBBBDDDKKKKKKKKKKKDDDBBBSSSSAAAK",
    "KCCSSSSBBDDKKK...........KKKDDBBSSSSAAK",
    ".KSSSSBBDKK.................KKDBBSSSSK.",
    "..KSBBDDK.....................KDDBBSK..",
    "...KBDDK.......................KDDBK...",
    "....KDK.........................KDK....",
    ".....K...........................K....."
  ] };

  const inner = { x: 13, y: 23, rows: [
    ".........KKKKK.........",
    "......KKKCCAAAKKK......",
    "....KKWWWCCAAAAAAKK....",
    "..KKCWCCCSSSSSSAAAAKK..",
    ".KCCCCSSSSSSSSSSSSAAAK.",
    "KCCCSSSSSSSBSSSSSSSAAAK",
    "KCCSSSSBBBBBBBBBSSSSSAK",
    ".KSSSBBBDDDDDDDBBBSSSK.",
    "..KSBBDDKKKKKKKDDBBSK..",
    "...KBDKK.......KKDBK...",
    "....KK...........KK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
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
    const disconnect = pulse(t, 5, 24, 35, 49);
    const dim = {B:"D", S:"B", A:"B", C:"S", W:"A"};
    for (const [i, wave] of [outer, middle, inner, hub].entries()) {
      const shade = disconnect > .14 + i * .23;
      wave.rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          const c = row[k];
          dot(wave.x + k, wave.y + j, shade && dim[c] ? dim[c] : c);
        }
      });
    }
    const extent = .68 + .32 * disconnect;
    stretch(slash, 25, 22, extent, extent);
    if (t >= 22 && t <= 33) {
      const x = 10 + 3 * (t - 22);
      shine(x, 45 - x, 2, "I");
      shine(x, 45 - x, 1, "W");
    }
    return canvas;
  };
})();
return signaloffline_16bit;
}
]);
